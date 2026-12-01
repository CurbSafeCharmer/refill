const wikimedia = require( 'eslint-config-wikimedia/flat' );

// scripts/ run in Node (the 'server' ruleset); everything else is browser code (the 'client' ruleset).
const serverFiles = [ 'scripts/**/*.js' ];
const scope = ( configs, scoped ) => configs.flatMap( ( config ) => {
	if ( Object.keys( config ).every( ( key ) => key === 'ignores' || key === 'name' ) ) {
		// Global ignores entry; leave as is
		return [ config ];
	}
	if ( !scoped ) {
		return [ { ...config, ignores: [ ...( config.ignores || [] ), ...serverFiles ] } ];
	}
	// Only JS rules apply to the Node scripts; drop entries meant for other file types (JSON, YAML, etc.)
	if ( config.files && !config.files.includes( '**/*.js' ) ) {
		return [];
	}
	return [ { ...config, files: serverFiles } ];
} );

module.exports = [
	{
		ignores: [ 'libs/wdiff.js', 'package-lock.json' ]
	},
	...scope( wikimedia( 'client' ), false ),
	...scope( wikimedia( 'server' ), true ),
	{
		files: [ 'src/**/*.js' ],
		languageOptions: {
			sourceType: 'module'
		}
	},
	{
		files: [ '**/*.vue' ],
		rules: {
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
		rules: {
			'max-len': 'off',
			'no-console': 'off',
			'no-undef': 'off',
			'vue/multi-word-component-names': 'off'
		}
	}
];
