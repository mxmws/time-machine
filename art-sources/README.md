# Art sources (work in progress)

Collects freely licensed artworks per city and era from Wikidata and Wikimedia Commons, for an art edition of the
Time Machine. Run it on a server, not a home connection: it is deliberately slow and waits out every rate limit.

1. `places.js` resolves each candidate city (the Time Machine's cities plus historic art centres) to its Wikidata item,
   by name and coordinates → `places.json`.
2. `curate.js` turns that into the curated list `cities.json` (which cities, and a per-city cap so the large art
   capitals cannot crowd out everyone else).
3. `collect.js` lists the artworks of each city → `lists/<city>.json`, in three tiers:
   - **1 made here**: the work's *location of creation* (P1071) is in the city;
   - **2 artist worked here then**: the artist's *work location* (P937) is the city and the dated stay covers the work's date;
   - **3 artist of this city**: the artist's only recorded work location is the city (undated) and the work is in the
     city today or the artist was born there.
   Only visual art (paintings, drawings, prints, sculpture, murals, mosaics, icons, tapestries, illuminated
   manuscripts, photographs, posters …) that has an image.
4. `download.js` downloads round-robin over cities and eras, best-known works first (Wikipedia sitelinks), at most
   1600 px, as WebP (`towebp-art.py`) → `site/img/<md5(file)[0:16]>.webp` with one line per work in `catalog.jsonl`
   (title, artists, year, tier, licence, author, credit). Files that fail the licence check go to `rejected.jsonl`.

Licences: public domain, CC0, CC BY and CC BY-SA only, and the artwork itself must be free in countries with a
70-year term (artist died more than 70 years ago, or a public-domain work from before 1900 by an unknown artist).
A free licence on a photo does not free the artwork in it.

`run-art.sh` runs collect and download in sequence; both resume where they stopped.
Settings (environment): `BUDGET_GB` (default 9), `MIN_FREE_GB` (pause while less disk is free, default 4), `PACE_MS`
(pause between downloads, default 5000).
