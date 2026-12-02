import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


SOURCE_DIR = Path(__file__).resolve().parents[1] / 'www' / 'python' / 'src'


class TestNovemCeleryConfig(unittest.TestCase):
    def run_config(self, password):
        env = os.environ.copy()
        env.pop('REDIS_PASSWORD', None)
        if password is not None:
            env['REDIS_PASSWORD'] = password
        env['CELERY_CONFIG_MODULE'] = 'celeryconfig_novem'
        env['PYTHONPATH'] = str(SOURCE_DIR)
        env['PYWIKIBOT_NO_USER_CONFIG'] = '2'
        env['PYTHONDONTWRITEBYTECODE'] = '1'
        with tempfile.TemporaryDirectory() as workdir:
            return subprocess.run(
                [
                    sys.executable,
                    '-c',
                    'import json; from refill.tasks import app; '
                    'print(json.dumps([app.conf.broker_url, '
                    'app.conf.result_backend, app.conf.task_default_queue]))',
                ],
                cwd=workdir,
                env=env,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                universal_newlines=True,
            )

    def test_isolated_config_is_loaded_by_task_app(self):
        result = self.run_config('test:@/% password')
        self.assertEqual(result.returncode, 0, result.stderr)
        url = 'redis://:test%3A%40%2F%25%20password@redis:6379/0'
        self.assertEqual(json.loads(result.stdout), [url, url, 'refill-novem-test'])

    def test_missing_password_fails(self):
        result = self.run_config(None)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('REDIS_PASSWORD is required', result.stderr)


if __name__ == '__main__':
    unittest.main()
