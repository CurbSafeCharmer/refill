describe( 'Homepage', () => {
	it( 'loads the Vue app in English', async () => {
		// add the date as a param to prevent caching issues
		await browser.url( '/?_=' + Date.now() );
		const tagline = await $( 'h2.tagline' );
		await tagline.waitForExist();
		await expect( tagline ).toHaveText( expect.stringContaining( 'Expand bare references with ease' ) );
	} );

	it( 'loads the Vue app in Spanish', async () => {
		await browser.setCookies( { name: 'TsIntuition_userlang', value: 'es' } );
		await browser.url( '/?_=' + Date.now() );
		const tagline = await $( 'h2.tagline' );
		await tagline.waitForExist();
		await expect( tagline ).toHaveText( expect.stringContaining( 'Ampliar las referencias sencillas con facilidad' ) );
	} );

	it( 'no Webpack runtime errors', async () => {
		await browser.url( '/?_=' + Date.now() );
		const runtimeError = await $( '#webpack-dev-server-client-overlay' );
		await expect( runtimeError ).not.toBeExisting();
	} );

	it( 'saves preferences', async () => {
		await browser.url( '/?_=' + Date.now() );
		const openButton = await $( '#preferences-btn' );
		await openButton.waitForExist();
		await openButton.click();

		const saveButton = await $( '#save-preferences-btn' );
		await saveButton.waitForClickable();
		await saveButton.click();

		// this is a regression test. the dialog only closes if the preferences were stored without an error
		await saveButton.waitForDisplayed( { reverse: true } );
	} );
} );
