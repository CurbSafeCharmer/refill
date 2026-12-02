#!/bin/bash

kubectl exec $(kubectl get pods --output=jsonpath={.items..metadata.name}) -c celery -- $HOME/probe.sh
