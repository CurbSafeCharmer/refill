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

### Third party libraries

* [wikEd diff](https://en.wikipedia.org/wiki/User:Cacycle/diff) - Last updated upstream in 2014. ReFill's copy is lightly modified.
