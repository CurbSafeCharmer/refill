describe( 'Legacy page', () => {
	beforeEach( async () => {
		await browser.url( '/result.php?page=Main_Page&defaults=y&nowatch=y&wiki=en&_=' + Date.now() );
	} );

	it( 'redirects to results page and gets success message', async () => {
		// wait for navigation to result page
		await browser.waitUntil( async () => ( await browser.getUrl() ).includes( '/result/' ), { timeoutMsg: 'expected to navigate to result page' } );

		// wait for the progress wrapper to contain Success
		const progress = await $( '.progress-wrapper' );
		await progress.waitForExist();
		await expect( progress ).toHaveText( expect.stringContaining( 'Success' ) );

		// assert that enwiki's Main Page wikitext was read correctly
		const resultWrapper = await $( '[name="wpTextbox1"' );
		await resultWrapper.waitForExist();
		await expect( resultWrapper ).toHaveValue( expect.stringContaining( 'Main page of the English Wikipedia' ) );
	} );

	it( 'no Webpack runtime errors', async () => {
		const runtimeError = await $( '#webpack-dev-server-client-overlay' );
		await expect( runtimeError ).not.toBeExisting();
	} );
} );
