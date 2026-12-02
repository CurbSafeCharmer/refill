'use strict';

const { defineConfig, globalIgnores } = require( 'eslint/config' );
const wikimedia = require( 'eslint-config-wikimedia/flat' );

const rootDirs = {
	src: [ 'src/**' ],
	srcJs: [ 'src/**/*.js' ],
	srcVue: [ 'src/**/*.vue' ],
	scripts: [ 'scripts/**' ]
};

const universalRules = {
	'max-len': 'off',
	'no-console': 'off',
	'no-undef': 'off'
};

module.exports = defineConfig( [
	globalIgnores( [
		'libs/wdiff.js',
		'package-lock.json'
	] ),

	{
		files: rootDirs.src,
		extends: [ wikimedia( 'client' ) ],
		rules: {
			...universalRules
		}
	},

	{
		files: rootDirs.srcJs,
		languageOptions: {
			sourceType: 'module'
		}
	},

	{
		files: rootDirs.srcVue,
		rules: {
			'vue/multi-word-component-names': 'off',
			// Vuetify and vue-router components are registered globally
			'vue/no-undef-components': [ 'error', {
				ignorePatterns: [ '^v-', '^router-' ]
			} ],
			// msg and api are added globally in main.js / created(); task is a plain data object
			'vue/no-undef-properties': [ 'error', {
				ignores: [ '/^\\$/', 'msg', 'api', '/^task\\./' ]
			} ]
		}
	},

	{
		files: rootDirs.scripts,
		extends: [ wikimedia( 'server' ) ],
		rules: {
			...universalRules
		}
	}
] );
