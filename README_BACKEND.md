## Back end (https://refill-api.toolforge.org/)

The "scheduler": The ReFill API is a REST API running in Flask, a Python framework. It creates workers (see below).

The "worker": Python code that uses [Celery](https://github.com/celery/celery) and Redis to store and execute asynchronous jobs. The jobs get information about how to parse each URL from Wikimedia's Citoid API (https://en.wikipedia.org/api/rest_v1/data/citation), which uses Zotero.

Kubernetes is used in production to spawn multiple processes: one for the scheduler and one for the worker. See worker-deployment.yml.

### Entry points

The Python webservice image uses /www/python/src/app.py as the web entry point, and loads libraries from /www/python/venv/. Unlike a PHP webservice, there is not a 1:1 mapping between files on the server and the URL. [More info.](https://wikitech.wikimedia.org/wiki/Help:Toolforge/Web/Python)

### Build Python dependencies for deployment

The local Docker image uses the Toolforge Python 3.7 webservice image. The
repository is mounted at the same path as the tool's production home, so
Python writes the virtual environment directly to `www/python/venv` and its
libraries to `www/python/venv/lib/python3.7/site-packages`.

From the repository root, run:

```powershell
cd refill-api.toolforge.org
docker compose build refill-api
docker compose run --rm refill-api bash -c 'set -eu; venv=/data/project/refill-api/www/python/venv; if [ -e "$venv" ]; then echo "Remove or move the existing www/python/venv before rebuilding." >&2; exit 1; fi; python3.7 -m venv --copies "$venv"; rm "$venv/lib64"; "$venv/bin/python" -m pip install -r /data/project/refill-api/www/python/src/requirements.txt; "$venv/bin/python" -m pip check; "$venv/bin/celery" --version'
```

The requirements file was exported from `Pipfile.lock`, with additional Python
3.7-only dependency pins matching the production snapshot. The `Pipfile`
itself specifies Python 3.8, so do not run `pipenv sync` against it for this
Python 3.7 build. The root `requirements.txt` is an older, different set of
versions. Preserve the Python 3.7 pins when regenerating the requirements.

The environment uses copied interpreters and omits the redundant `lib64`
symlink so it can be archived on Windows. The deploy script restores executable
permissions on its commands after upload. The environment is ignored by Git
but included in deployment. To rebuild after a successful or failed build,
first move or remove the existing `www/python/venv`.

### How to deploy

Copy `refill-api.toolforge.org/scripts/credentials.example.txt` to
`refill-api.toolforge.org/scripts/credentials.txt` and fill it in. Then run:

```
cd refill-api.toolforge.org
node scripts/deploy.js
```

The deployment script replaces the tool's unprotected home-directory files,
including the Python environment. Docker is only needed locally; Toolforge
starts the uploaded application with its Python 3.7 webservice.

TODO - build dependencies using docker automatically (without the user having to manually do it before running the deploy script)

TODO - need to run restart.sh, which restarts the celery workers

TODO - restart the webserver using `webserver restart`

### Isolated novem-test worker

The test tool uses its own password-protected Redis service and the
`refill-novem-test` queue. These commands are only for `novem-test`; do not
run them as `refill-api`. As `tools.novem-test`, create Redis once:

```bash
toolforge envvars create REDIS_PASSWORD
toolforge jobs run --image tool-containers/redis:latest --command server --continuous --emails none --port 6379 redis
```

Choose a strong password when prompted and do not share it. After deploying
the application, select the test Celery configuration and start its worker:

```bash
toolforge envvars create CELERY_CONFIG_MODULE celeryconfig_novem
webservice python3.7 restart
toolforge jobs run --image python3.7 --command '/data/project/novem-test/www/python/venv/bin/python -m celery --workdir /data/project/novem-test/www/python/src --config celeryconfig_novem -A refill.tasks worker -Q refill-novem-test --loglevel=INFO' --continuous --emails none refill-worker
```

The environment variables and jobs persist between deployments. After a later
deployment, restart the webservice and worker:

```bash
webservice python3.7 restart
toolforge jobs restart refill-worker
```

Do not run `restart.sh` on the test tool: its Kubernetes configuration targets
production.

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
