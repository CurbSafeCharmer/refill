const wikimedia = require( 'eslint-config-wikimedia/flat' );

module.exports = [
	{
		ignores: [ 'libs/wdiff.js', 'package-lock.json' ]
	},
	...wikimedia( 'client' ),
	{
		rules: {
			'no-undef': 'off',
			'vue/multi-word-component-names': 'off'
		}
	}
];
