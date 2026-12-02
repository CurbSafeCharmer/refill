## Back end (https://refill-api.toolforge.org/)

The "scheduler": The ReFill API is a REST API running in Flask, a Python framework. It creates workers (see below).

The "worker": Python code that uses [Celery](https://github.com/celery/celery) and Redis to store and execute asynchronous jobs. The jobs get information about how to parse each URL from Wikimedia's Citoid API (https://en.wikipedia.org/api/rest_v1/data/citation), which uses Zotero.

Kubernetes is used in production to spawn multiple processes: one for the scheduler and one for the worker. See worker-deployment.yml.

### Entry points

The Python webservice image uses /www/python/src/app.py as the web entry point, and loads libraries from /www/python/venv/. Unlike a PHP webservice, there is not a 1:1 mapping between files on the server and the URL. [More info.](https://wikitech.wikimedia.org/wiki/Help:Toolforge/Web/Python)

### How to get it running on localhost

TODO - probably need to ask AI to set up Docker for this repo so we can pin it to a specific Python version

### How to deploy

Copy `refill-api.toolforge.org/scripts/credentials.example.txt` to
`refill-api.toolforge.org/scripts/credentials.txt` and fill it in. Then run:

```
cd refill-api.toolforge.org
node scripts/deploy.js
```

TODO - probably need to do the python equivalent of `npm install` and `npm build`. and in docker too so we get the python version right.

CURRENT SSH & COPY FILE CODE

TODO - need to run restart.sh

TODO - restart the webserver?

### How to set up ToolForge from scratch again

- Copy over the folder structure and settings files located in this repo's /refill-api.toolforge.org/ directory.
- Follow the "How to deploy" directions above.
- SSH into ToolForge and run the following commands to start the webserver:

```
ssh login.toolforge.org
become refill-api
webservice python3.7 start
./restart.sh
```

### How to restart if it gets stuck

```
ssh login.toolforge.org
become refill-api
webservice restart
./restart.sh
```

### Dependencies

* TODO
