// opens the homepage, submits the given wikicode, and waits for the result page to load
async function submitWikicode( wikicode ) {
	await browser.url( '/?_=' + Date.now() );

	// open the custom wikicode textarea
	const toggle = await $( '#toggle-wikicode' );
	await toggle.waitForExist();
	await toggle.click();

	// wait for the textarea produced by v-textarea (Vuetify may render it asynchronously)
	const ta = await $( 'textarea' );
	await ta.waitForExist();
	// ensure it's focused and set the value
	await ta.click();
	await ta.setValue( wikicode );

	// submit
	const submit = await $( '#submit-btn' );
	await submit.waitForExist();
	await submit.click();

	// wait for navigation to result page
	await browser.waitUntil( async () => ( await browser.getUrl() ).includes( '/result/' ), { timeoutMsg: 'expected to navigate to result page' } );
}

describe( 'Results page with a citation that was expanded (green pencil icon)', () => {
	beforeEach( async () => {
		const sample =
`Testing 123.<ref>https://apnews.com/article/iran-us-israel-war-ap-visit-daily-life-712a964141a72724971765850ca675ca</ref>

== References ==
{{Reflist}}
`;
		await submitWikicode( sample );
	} );

	it( 'no Webpack runtime errors', async () => {
		const runtimeError = await $( '#webpack-dev-server-client-overlay' );
		await expect( runtimeError ).not.toBeExisting();
	} );

	it( 'shows success message', async () => {
		const progress = await $( '.progress-wrapper' );
		await progress.waitForExist();
		await expect( progress ).toHaveText( expect.stringContaining( 'Success' ) );
	} );

	it( 'produces a diff with WikEdDiff', async () => {
		const diffInsert = await $( '.wikEdDiffInsert' );
		await expect( diffInsert ).toBeExisting();
	} );

	it( "make sure there's a target URL", async () => {
		// this is a regression test. the absence of a target URL will cause the "Preview / Save" button to be gray and disabled
		$( '#show-task-info-btn' ).click();
		const targetUrl = await $( '#target-url' );
		await targetUrl.waitForExist();
		await expect( targetUrl ).toHaveText( expect.stringContaining( 'http' ) );
	} );

	it( 'clicking the pencil icon opens ChangeDetails.vue modal', async () => {
		const pencilIcon = await $( '.wikEdRefillChange' );
		await pencilIcon.waitForExist();
		await pencilIcon.click();

		const modal = await $( '#change-details' );
		await modal.waitForExist();
		await expect( modal ).toBeExisting();
	} );
} );

describe( 'Results page with a citation that couldn\'t be expanded (red pencil icon)', () => {
	beforeEach( async () => {
		await submitWikicode( '<ref>https://apnews.com/article/schumer-van-hollen-senate-democrats-cd7901af20eab71fd9a282c3a7d665c4</ref>' );
	} );

	it( 'clicking the red pencil icon opens ErrorDetails.vue modal', async () => {
		// the pencil only appears once the API has responded
		const pencilIcon = await $( '.wikEdRefillError' );
		await pencilIcon.waitForExist( { timeout: 30000 } );
		await pencilIcon.click();

		const modal = await $( '#error-details' );
		await modal.waitForExist();
		await expect( modal ).toBeDisplayed();
	} );
} );
