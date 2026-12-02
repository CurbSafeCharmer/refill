#!/usr/bin/env node
/*
 * Deploys the ReFill back end to Toolforge:
 *   1. SSH into login.toolforge.org and `become` the tool account
 *   2. Delete the contents of the home directory except the protected paths
 *   3. Upload the local refill-api.toolforge.org directory into the home directory
 *
 * Usage: node scripts/deploy.js [--dry-run]
 *
 * Requires Node 18+, Git, the OpenSSH client (ssh), and tar on your PATH.
 * Credentials are read from scripts/credentials.txt (copy scripts/credentials.example.txt).
 * See https://wikitech.wikimedia.org/wiki/Help:Toolforge/Quickstart#Log_in_to_Toolforge
 */
/* eslint-disable n/no-process-exit, security/detect-non-literal-fs-filename */
'use strict';

const fs = require( 'fs' );
const os = require( 'os' );
const path = require( 'path' );
const { spawn, spawnSync } = require( 'child_process' );

const args = new Set( process.argv.slice( 2 ) );

// ssh runs this script as its SSH_ASKPASS helper (see makeAskpass) to get the key passphrase.
if ( args.has( '--askpass' ) ) {
	process.stdout.write( ( process.env.REFILL_SSH_PASSPHRASE || '' ) + '\n' );
	process.exit( 0 );
}

const dryRun = args.has( '--dry-run' );

const apiDir = path.resolve( __dirname, '..' );
const credentialsPath = path.join( __dirname, 'credentials.txt' );
const protectedDirectories = [ '.kube', '.toolskube', 'logs' ];
const protectedFiles = [ '.bash_history', '.bash_logout', '.bashrc', '.profile', 'replica.my.cnf' ];

function fail( message ) {
	throw new Error( message );
}

function loadCredentials() {
	if ( !fs.existsSync( credentialsPath ) ) {
		fail( 'scripts/credentials.txt not found. Copy scripts/credentials.example.txt to scripts/credentials.txt and fill it in.' );
	}
	const creds = {};
	for ( const rawLine of fs.readFileSync( credentialsPath, 'utf8' ).split( /\r?\n/ ) ) {
		const line = rawLine.trim();
		if ( !line || line.startsWith( '#' ) ) {
			continue;
		}
		const eq = line.indexOf( '=' );
		if ( eq === -1 ) {
			continue;
		}
		creds[ line.slice( 0, eq ).trim() ] = line.slice( eq + 1 ).trim().replace( /^(["'])(.*)\1$/, '$2' );
	}
	for ( const key of [ 'TOOLFORGE_USERNAME', 'TOOLFORGE_SSH_KEY_PATH', 'TOOLFORGE_TOOL_NAME' ] ) {
		if ( !creds[ key ] ) {
			fail( `${ key } is missing from scripts/credentials.txt.` );
		}
	}
	creds.TOOLFORGE_SSH_KEY_PATH = creds.TOOLFORGE_SSH_KEY_PATH.replace( /^~(?=[\\/])/, os.homedir() );
	if ( !fs.existsSync( creds.TOOLFORGE_SSH_KEY_PATH ) ) {
		fail( `SSH key not found: ${ creds.TOOLFORGE_SSH_KEY_PATH }` );
	}
	// These values end up in a remote shell command, so keep them strict.
	if ( !/^[a-z0-9][a-z0-9-]*$/.test( creds.TOOLFORGE_TOOL_NAME ) ) {
		fail( 'TOOLFORGE_TOOL_NAME must contain only lowercase letters, digits and hyphens.' );
	}
	if ( !/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test( creds.TOOLFORGE_USERNAME ) ) {
		fail( 'TOOLFORGE_USERNAME contains invalid characters.' );
	}
	return creds;
}

// Reads a line from the terminal without echoing it.
function promptHidden( question ) {
	return new Promise( ( resolve ) => {
		if ( !process.stdin.isTTY ) {
			fail( 'A passphrase is needed but there is no terminal to prompt on.' );
		}
		process.stdout.write( question );
		let input = '';
		process.stdin.setRawMode( true );
		process.stdin.resume();
		process.stdin.setEncoding( 'utf8' );
		const onData = ( chunk ) => {
			for ( const ch of chunk ) {
				if ( ch === '\r' || ch === '\n' || ch === '\u0004' ) {
					process.stdin.setRawMode( false );
					process.stdin.pause();
					process.stdin.removeListener( 'data', onData );
					process.stdout.write( '\n' );
					resolve( input );
					return;
				} else if ( ch === '\u0003' ) {
					process.stdout.write( '\n' );
					process.exit( 130 );
				} else if ( ch === '\u007f' || ch === '\b' ) {
					input = input.slice( 0, -1 );
				} else {
					input += ch;
				}
			}
		};
		process.stdin.on( 'data', onData );
	} );
}

// Creates a tiny executable that ssh uses (via SSH_ASKPASS) to obtain the passphrase non-interactively.
// The passphrase itself is only passed through an environment variable, never written to disk.
function makeAskpass() {
	const dir = fs.mkdtempSync( path.join( os.tmpdir(), 'refill-askpass-' ) );
	const isWindows = process.platform === 'win32';
	const file = path.join( dir, isWindows ? 'askpass.cmd' : 'askpass.sh' );
	const body = isWindows ?
		`@"${ process.execPath }" "${ __filename }" --askpass\r\n` :
		`#!/bin/sh\nexec "${ process.execPath }" "${ __filename }" --askpass\n`;
	fs.writeFileSync( file, body, { mode: 0o700 } );
	return { file, cleanup: () => fs.rmSync( dir, { recursive: true, force: true } ) };
}

// Prompts for the key passphrase once and sets up the environment so every ssh call can read it via SSH_ASKPASS.
let sshEnv = process.env;
let askpass = null;

async function setupPassphrase() {
	const passphrase = await promptHidden( 'SSH key passphrase: ' );
	askpass = makeAskpass();
	sshEnv = {
		...process.env,
		REFILL_SSH_PASSPHRASE: passphrase,
		SSH_ASKPASS: askpass.file,
		SSH_ASKPASS_REQUIRE: 'force',
		// Older OpenSSH only uses SSH_ASKPASS when DISPLAY is set
		DISPLAY: process.env.DISPLAY || 'refill-deploy'
	};
}

// OpenSSH on Windows rejects keys with loose permissions, which is always the case for keys on a WSL (\\wsl.localhost\...)
// or other network path. Copy such a key to a temp file readable only by the current user.
let keyCopyDir = null;

function secureKeyIfNeeded( creds ) {
	if ( process.platform !== 'win32' || !creds.TOOLFORGE_SSH_KEY_PATH.startsWith( '\\\\' ) ) {
		return;
	}
	keyCopyDir = fs.mkdtempSync( path.join( os.tmpdir(), 'refill-key-' ) );
	const copy = path.join( keyCopyDir, 'key' );
	fs.copyFileSync( creds.TOOLFORGE_SSH_KEY_PATH, copy );
	const user = `${ process.env.USERDOMAIN }\\${ process.env.USERNAME }`;
	for ( const aclArgs of [ [ copy, '/inheritance:r' ], [ copy, '/grant:r', `${ user }:(R,D)` ] ] ) {
		const result = spawnSync( 'icacls', aclArgs, { stdio: 'ignore' } );
		if ( result.status !== 0 ) {
			fail( 'Could not restrict permissions on the temporary copy of the SSH key.' );
		}
	}
	creds.TOOLFORGE_SSH_KEY_PATH = copy;
}

function remote( creds, remoteCommand, stdinSource ) {
	return new Promise( ( resolve, reject ) => {
		const sshArgs = [
			'-i', creds.TOOLFORGE_SSH_KEY_PATH,
			'-o', 'IdentitiesOnly=yes',
			'-o', 'StrictHostKeyChecking=accept-new',
			`${ creds.TOOLFORGE_USERNAME }@login.toolforge.org`,
			`become ${ creds.TOOLFORGE_TOOL_NAME } bash -c '${ remoteCommand }'`
		];
		console.log( `> ssh ${ sshArgs.join( ' ' ) }` );
		const ssh = spawn( 'ssh', sshArgs, { env: sshEnv, stdio: [ 'pipe', 'inherit', 'inherit' ] } );
		stdinSource.on( 'error', ( error ) => {
			ssh.kill();
			reject( error );
		} );
		ssh.stdin.on( 'error', reject );
		stdinSource.pipe( ssh.stdin );
		ssh.on( 'error', reject );
		ssh.on( 'close', ( code ) => code === 0 ? resolve() : reject( new Error( `ssh exited with code ${ code }` ) ) );
	} );
}

function trackedFiles( directory ) {
	const result = spawnSync( 'git', [ 'ls-files', '--cached', '-z', '--', '.' ], { cwd: directory } );
	if ( result.error || result.status !== 0 ) {
		fail( `Could not list tracked files: ${ result.error ? result.error.message : result.stderr.toString().trim() }` );
	}
	return new Set( result.stdout.toString( 'utf8' ).split( '\0' ).filter( Boolean ) );
}

function archiveEntries( directory, tracked ) {
	const entries = [];
	function visit( relative ) {
		for ( const entry of fs.readdirSync( path.join( directory, relative ), { withFileTypes: true } ) ) {
			const name = relative ? `${ relative }/${ entry.name }` : entry.name;
			const root = name.split( '/' )[ 0 ];
			const protectedPath = protectedDirectories.includes( root ) || protectedFiles.includes( root );
			const trackedPath = tracked.has( name );
			const trackedDescendant = protectedPath && entry.isDirectory() &&
				[ ...tracked ].some( ( file ) => file.startsWith( `${ name }/` ) );
			if ( !protectedPath || trackedPath ) {
				entries.push( name );
			}
			if ( entry.isDirectory() && ( !protectedPath || trackedDescendant ) ) {
				visit( name );
			}
		}
	}
	visit( '' );
	return entries;
}

function createArchive( directory, archivePath ) {
	const entries = archiveEntries( directory, trackedFiles( directory ) );
	const input = Buffer.from( entries.map( ( entry ) => `${ entry }\0` ).join( '' ), 'utf8' );
	const result = spawnSync( 'tar', [ '-C', directory, '-cf', archivePath, '--no-recursion', '--null', '-T', '-' ], {
		input,
		stdio: [ 'pipe', 'inherit', 'inherit' ]
	} );
	if ( result.error || result.status !== 0 ) {
		fail( `Could not create deployment archive${ result.error ? `: ${ result.error.message }` : '.' }` );
	}
}

function deploymentCommand() {
	const exclusions = [ ...protectedDirectories, ...protectedFiles ].map( ( name ) => `! -name "${ name }"` ).join( ' ' );
	return [
		'cd ~',
		'[ "$PWD" != / ]',
		`find . -mindepth 1 -maxdepth 1 ${ exclusions } -exec rm -rf -- {} +`,
		'tar -xf -',
		// Windows tar loses executable permissions; restore them for virtualenv commands after upload.
		'if [ -d www/python/venv/bin ]; then find www/python/venv/bin -maxdepth 1 -type f ! -name "activate*" -exec chmod a+x -- {} +; fi'
	].join( ' && ' );
}

async function main() {
	const creds = loadCredentials();
	const archiveDir = fs.mkdtempSync( path.join( os.tmpdir(), 'refill-deploy-' ) );
	try {
		const archivePath = path.join( archiveDir, 'deploy.tar' );
		createArchive( apiDir, archivePath );
		console.warn( 'Warning: the upload includes ignored files, including scripts/credentials.txt. Toolforge files may be publicly readable.' );
		if ( dryRun ) {
			console.log( `Dry run: would replace the home directory contents for tool "${ creds.TOOLFORGE_TOOL_NAME }" with ${ apiDir }, preserving protected paths unless tracked locally.` );
			return;
		}
		await setupPassphrase();
		secureKeyIfNeeded( creds );
		await remote( creds, deploymentCommand(), fs.createReadStream( archivePath ) );
		console.log( '\nBack-end files uploaded.' );
	} finally {
		if ( askpass ) {
			askpass.cleanup();
		}
		if ( keyCopyDir ) {
			fs.rmSync( keyCopyDir, { recursive: true, force: true } );
		}
		fs.rmSync( archiveDir, { recursive: true, force: true } );
	}
}

if ( require.main === module ) {
	main().catch( ( e ) => {
		console.error( `Error: ${ e.message }` );
		process.exitCode = 1;
	} );
}

module.exports = { archiveEntries, createArchive, deploymentCommand };
