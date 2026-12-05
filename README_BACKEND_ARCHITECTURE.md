### Backend architecture

#### Entry points

The Python webservice image uses /www/python/src/app.py as the web entry point, and loads libraries from /www/python/venv/. Unlike a PHP webservice, there is not a 1:1 mapping between files on the server and the URL. [More info.](https://wikitech.wikimedia.org/wiki/Help:Toolforge/Web/Python)

The Flask routes are defined in `www/python/src/app.py` for the deployed
service (the development copy is `refill/backend/app.py`). The REST API routes
are:

| Method | URI | Purpose |
| --- | --- | --- |
| `POST` | `/fixWikipage` | Submit a page-fixing job; returns its task name and ID. |
| `GET` | `/status/<taskName>/<taskId>` | Get the current state and result information for a job. |
| `GET` | `/statusStream/<taskName>/<taskId>` | Stream job state updates as a JSON response. |

`taskName` is a task key understood by `refill.tasks.TASK_MAPPING`; `taskId`
is the ID returned when submitting a job. The generated `statusUrl` and
`statusStreamUrl` currently use `fixWikicode`, which is not a key in that
mapping, so those returned URLs do not pass the endpoint's task-name check.

Flask-RESTPlus also serves its Swagger UI at `/`, its API specification at
`/swagger.json`, and the UI's assets below `/swaggerui/`. These are generated
documentation routes, not application REST operations. `GET /sandbox` is an
additional, non-API route that serves a small HTML page for testing the
streaming response.

#### File structure

There are two copies of the Python backend package:

* `refill/backend/` is used by local development (the `flask` Make target runs
  `app.py` from there) and by the production Celery worker and scheduler.
  `worker.sh` and `scheduler.sh` change into `$HOME/refill/backend` before
  starting Celery.
* `www/python/src/` is the webservice runtime layout used on Toolforge.
  Toolforge starts `app.py` there, which imports its adjacent `refill`
  package. This directory also contains the deployment dependency files and
  Celery configuration.

The package files (and the two `app.py` entry points) are currently identical,
but these are separate checked-in copies, not a generated link: the deploy
script uploads the directory as it is. Keep changes to shared backend code in
both copies in sync. The separate `refill/web/` directory contains the Vue.js
frontend source; it is not the Python webservice entry point.

##### Files

See [README_BACKEND_FILES.md](README_BACKEND_FILES.md)

#### Dependencies

The `Pipfile` declares the direct dependencies below; `requirements.txt` also
pins their transitive dependencies for deployment.

| Dependency | Purpose |
| --- | --- |
| Flask | Provides the web application and request/response handling. |
| Flask-RESTPlus | Defines the REST resources, request/response models, and Swagger documentation. |
| Flask-Cors | Adds Cross-Origin Resource Sharing headers to API responses. |
| Werkzeug (`0.16.1`) | Provides WSGI utilities, including the `ProxyFix` used behind Toolforge's proxy. |
| Celery | Runs page-fixing work asynchronously and reports task state and progress. |
| Redis | Acts as Celery's production message broker and result backend. |
| `mwparserfromhell` | Parses and edits MediaWiki wikitext, including citation templates and `<ref>` tags. |
| Pywikibot | Resolves the wiki from its family and language code and fetches the target page. |
| Requests | Makes outbound HTTP requests through a shared session with configured timeouts. |
| Beautiful Soup 4 | Parses downloaded HTML for citation metadata. |
| `furl` | Parses and normalizes URLs used by citation parsers. |
| `dateparser` | Converts textual citation dates into date values. |
| Babel | Formats dates for the target wiki's language and locale. |
| PyMongo | Provides a MongoDB client; it is declared in the `Pipfile`, but no direct use appears in this service source. |

The deployed environment is installed from `requirements.txt`, not directly
from the `Pipfile`; see the Python-version note below.

#### Foreign API calls

The data-parser chain makes these fixed external API requests:

| Service | URL pattern | Use |
| --- | --- | --- |
| Wikimedia Citoid | `https://en.wikipedia.org/api/rest_v1/data/citation/mediawiki/{URL-encoded citation URL}` | Looks up citation metadata for a URL; JSTOR domains are skipped because they have a dedicated parser. |
| DOI content negotiation | `https://doi.org/{DOI}` | Requests the DOI record as RIS using the `Accept: application/x-research-info-systems` header. |
| JSTOR | `https://www.jstor.org/citation/ris/{stable ID}` | Retrieves an RIS record for a JSTOR `/stable/{ID}` URL. |
| NCBI | `https://api.ncbi.nlm.nih.gov/lit/ctxp/v1/{id_type}?format=ris&id={identifier}&download=true` | Retrieves an RIS record using an original PMID or PMC identifier; `id_type` is `pmid` or `pmc`. |

There are also external requests that do not use a fixed API endpoint:
`Download` fetches the citation's own URL (`{citation.url}`) to inspect its
HTML, and Pywikibot uses the supplied wiki family and language code to resolve
the wiki API endpoint before fetching the requested page.