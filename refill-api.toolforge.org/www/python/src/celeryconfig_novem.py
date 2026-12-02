import os
from urllib.parse import quote

from celeryconfig import imports, max_concurrency, min_concurrency, task_annotations

_password = os.environ.get('REDIS_PASSWORD')
if not _password:
    raise RuntimeError('REDIS_PASSWORD is required for the novem-test Redis service')

broker_url = 'redis://:{}@redis:6379/0'.format(quote(_password, safe=''))
result_backend = broker_url
task_default_queue = 'refill-novem-test'
