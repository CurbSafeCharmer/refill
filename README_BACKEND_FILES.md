# Backend files

This inventory covers every file under `www/python/src/`, including the nested `refill/` package.

## Service and configuration files

| File | Purpose |
| --- | --- |
| `app.py` | Creates the Flask REST API, defines the page-fixing and task-status routes, and serves the sandbox page. |
| `celeryconfig.docker.py` | Configures Celery to use the local Redis broker and result backend for Docker development. |
| `celeryconfig.example.py` | Provides an example Celery configuration using local Redis. |
| `celeryconfig.py` | Configures the production Celery broker, result backend, queue, concurrency limits, and task rate limit. |
| `celeryconfig_novem.py` | Configures Celery for novem-test's password-protected Redis service and isolated queue. |
| `Pipfile` | Declares the Python package dependencies and the Pipenv Python version requirement. |
| `Pipfile.lock` | Records the Pipenv-resolved dependency versions and hashes. |
| `requirements.txt` | Lists the pinned dependencies used to build the deployed Python 3.7 environment. |

## `refill/` package

| File | Purpose |
| --- | --- |
| `refill/__init__.py` | Marks `refill` as a Python package. |
| `refill/tasks.py` | Defines the Celery page-fixing task, test tasks, and task-name mapping used by the status API. |

### Data parsers

| File | Purpose |
| --- | --- |
| `refill/dataparsers/README.md` | Describes the data-parser chain and how parsers enrich citation metadata. |
| `refill/dataparsers/__init__.py` | Exports parser classes and assembles them into the ordered `DefaultChain`. |
| `refill/dataparsers/archiveis.py` | Extracts the original URL and archive URL from supported Archive.is-family pages. |
| `refill/dataparsers/arxiv.py` | Extracts the identifier from arXiv abstract URLs and removes arXiv journal labels. |
| `refill/dataparsers/badauthors.py` | Removes author or editor lists containing suspicious characters. |
| `refill/dataparsers/baddates.py` | Removes citation dates that are more than one day in the future. |
| `refill/dataparsers/citoid.py` | Fetches citation metadata from Wikimedia's Citoid service and maps it to citation fields. |
| `refill/dataparsers/detectdeadlink.py` | Detects links that redirect from a deep page to a site's homepage. |
| `refill/dataparsers/doi.py` | Retrieves RIS citation data for a DOI from doi.org. |
| `refill/dataparsers/download.py` | Downloads the citation URL and stores the response and parsed HTML. |
| `refill/dataparsers/jstor.py` | Retrieves RIS citation data for supported JSTOR stable URLs. |
| `refill/dataparsers/ncbi.py` | Retrieves RIS citation data from NCBI using an original PMID or PMC identifier. |
| `refill/dataparsers/parsespecial.py` | Applies site-specific rules for extracting citation fields from HTML. |
| `refill/dataparsers/parseurl.py` | Parses a citation URL and stores its structured URL components. |
| `refill/dataparsers/ris.py` | Parses RIS records and maps their tags into citation fields. |
| `refill/dataparsers/title.py` | Extracts a page title from downloaded HTML. |

### Formatters

| File | Purpose |
| --- | --- |
| `refill/formatters/__init__.py` | Exports the citation-template and plain-link formatters. |
| `refill/formatters/formatter.py` | Defines the abstract interface shared by citation formatters. |
| `refill/formatters/citetemplate.py` | Formats citation metadata as a wiki citation template. |
| `refill/formatters/plainlink.py` | Formats a URL and title as a bracketed external link. |

### Models

| File | Purpose |
| --- | --- |
| `refill/models/__init__.py` | Exports the `Citation` and `Context` model classes. |
| `refill/models/citation.py` | Stores typed citation fields and tracks original, derived, and locator fields. |
| `refill/models/context.py` | Holds task/page state, preferences, transforms, progress, changes, errors, and result metadata. |

### Transforms

| File | Purpose |
| --- | --- |
| `refill/transforms/__init__.py` | Exports the reference-merging and citation-filling transforms. |
| `refill/transforms/transform.py` | Defines the abstract interface shared by wiki-text transforms. |
| `refill/transforms/mergeref.py` | Merges duplicate `<ref>` tags and reconciles their names. |
| `refill/transforms/fillref.py` | Fills bare references with citation data and records changes or errors. |
| `refill/transforms/fillexternal.py` | Adds titles to bare external links using the data-parser chain. |

### Utilities

| File | Purpose |
| --- | --- |
| `refill/utils/__init__.py` | Exposes common parser/error helpers and configures the shared HTTP session and timeouts. |
| `refill/utils/errors.py` | Defines the exception types used to report citation-fetching and parsing failures. |
| `refill/utils/parser.py` | Parses bare links, citation templates, and web-archive markup into `Citation` objects. |
| `refill/utils/test_parser.py` | Contains unit tests for the citation parser's supported input formats. |
| `refill/utils/utils.py` | Provides wiki-template normalization, marker handling, and localized date formatting helpers. |
