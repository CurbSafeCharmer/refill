#!/bin/bash
#
# usage: kubectl exec $(kubectl get pods --output=jsonpath={.items..metadata.name}) -c celery -- $(pwd)/probe.sh
#

source $HOME/www/python/venv/bin/activate &&
cd $HOME/www/python/src &&
celery -A refill.tasks report &&
celery -b redis://tools-redis:6379/11 status
