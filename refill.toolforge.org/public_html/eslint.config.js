const wikimedia = require( 'eslint-config-wikimedia/flat' );

module.exports = [
	{
		ignores: [ 'libs/wdiff.js', 'package-lock.json' ]
	},
	...wikimedia( 'client' ),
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
