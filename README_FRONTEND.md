## Front end (https://refill.toolforge.org/)

[![Screenshot of ReFill homepage](screenshot.png)](screenshot.png)

Our front end is written in the Vue.js JavaScript framework. It is fairly simple. The first screen asks for a wiki page or wikicode, then the second page loads that wikicode and sends it to the back end (https://refill-api.toolforge.org/) via an API query, then streams the response. The user can then click a button that takes them to Wikipedia to preview an edit containing ReFill's suggested changes.

### Entry points

The PHP webservice image uses /public_html/ as the entry point.

The entire website uses a URL rewrite rule in a .lighttpd.conf config file to redirect all traffic regardless of path to /index.html, which loads the Vue app, which has been minified by Webpack.

### How to get it running on localhost

```
nvm use 26
cd refill.toolforge.org/public_html
npm install
npm run dev
```

Then visit http://localhost:8087/

You will need to cancel (Ctrl-C) and then re-run `npm run dev` when modifying certain files (such as config.development.js).

### How to deploy

Locally...

```
cd refill.toolforge.org/public_html
npm install
npm run build
```

Then...

- log into ToolForge
- delete all the files in the /public_html/ directory
- copy paste the contents of your local /dist/ directory into the /public_html/ directory

You may need to hard refresh your browser (Ctrl+F5) when visiting the front end right after a deploy.

There are efforts to write a deploy.sh script at [T422570: create a deploy.sh script for the front end](https://phabricator.wikimedia.org/T422570).

### How to set up ToolForge from scratch

- Copy over the folder structure and settings files located in this repo's /refill.toolforge.org/ directory.
- Follow the "How to deploy" directions above.
- SSH into ToolForge and run the following commands to start the webserver:

```
ssh login.toolforge.org
become refill
webservice php8.4 start
```

Keep in mind that anytime you add/modify/delete the .lighttpd.conf file, you'll need to restart the webservice for the changes to take effect.

### How to restart if it gets stuck

```
ssh login.toolforge.org
become refill
webservice restart
```

### Dependencies

* package.json
	* dependencies
		* axios - HTTP client used to call the reFill API.
		* banana-i18n - Message localization library for the interface strings.
		* core-js - Polyfills for newer JavaScript features.
		* js-cookie - Simple cookie reading/writing helper.
		* localforage - Async browser storage (IndexedDB) wrapper, used for saved preferences.
		* oboe - Streaming JSON parser for incremental API responses.
		* urijs - URI parsing and manipulation library.
		* vue-router - Client-side page routing for Vue.
		* vue - The frontend UI framework.
		* vuetify - Vue component library providing the Material Design UI.
	* devDependencies
		* @babel/core - Babel compiler core, required as a peer by the preset below.
		* @babel/preset-env - Babel preset that transpiles modern JavaScript for target browsers.
		* @eslint/js - ESLint's recommended rule set, used by `eslint.config.js`.
		* @wdio/cli - WebdriverIO command line runner for Selenium-style tests.
		* @wdio/local-runner - Runs WebdriverIO tests in local processes.
		* @wdio/mocha-framework - Mocha test framework adapter for WebdriverIO.
		* @wdio/spec-reporter - Prints readable test results in the terminal.
		* cross-env - Sets environment variables consistently across operating systems.
		* css-loader - Webpack loader that resolves CSS imports.
		* eslint-plugin-vue - ESLint rules for Vue files.
		* eslint - JavaScript linter run by `npm test`.
		* expect-webdriverio - Assertion helpers for WebdriverIO tests.
		* globals - Lists of global variable names, used to configure ESLint for the browser.
		* html-webpack-plugin - Generates the HTML entry page during the build.
		* sass-loader - Webpack loader for Sass/SCSS files.
		* sass - Sass compiler.
		* style-loader - Injects CSS into the page at runtime.
		* vue-eslint-parser - Lets ESLint parse `.vue` files, required as a peer by eslint-plugin-vue.
		* vue-loader - Webpack loader for Vue single-file components.
		* wait-on - Waits for the dev server to be ready before tests run.
		* webdriverio - Browser automation library used by the tests.
		* webpack-cli - Command line interface for webpack.
		* webpack-dev-server - Hot-reloading development server.
		* webpack - Module bundler for the frontend.
* /libs/*
	* [wikEd diff](https://en.wikipedia.org/wiki/User:Cacycle/diff) - Last updated upstream in 2014. ReFill's copy is lightly modified.
