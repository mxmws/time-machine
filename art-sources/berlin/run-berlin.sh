#!/bin/sh
# tm-art-berlin service: Berlin, complete (collect → movements → download → epochs.json), resumable.
cd art-sources/berlin
exec node berlin.js >> berlin.log 2>&1
