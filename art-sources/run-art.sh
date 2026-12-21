#!/bin/sh
# tm-art service: collect the curated cities' artworks from Wikidata, then download them (both resumable).
# download.js exits when everything is downloaded or the disk budget is reached.
cd art-sources
node collect.js >> collect.log 2>&1 && exec node download.js >> download.log 2>&1
