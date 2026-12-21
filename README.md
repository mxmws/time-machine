# Time Machine

**Live: <https://maximilianmews.com/time-machine/>**

[![Using the Time Machine: scrolling through Paris from the 1920s to the 1940s, a step east to Amsterdam, a picture enlarged, the map](docs/demo.gif)](docs/demo.mp4)

A picture wall you can travel with: scroll or swipe up and down to move through time, left and right to move to the
neighbouring city. Each board shows one city at one time (from ancient Babylon to the 2020s) in period photographs,
paintings, books, interiors, street scenes and the famous people of that place and decade — more than 1,600 boards
for about 150 cities, in 11 languages. Every picture leads to the Wikipedia article that fits it best.

All pictures are freely licensed works from Wikimedia Commons, picked board by board. The rules for what may
appear on a board (and what may not) are in [DESIGN-RULES.md](DESIGN-RULES.md).

## Try it locally

Node 20 or newer. Build the static release and serve it with any static file server:

```sh
node build/styles/proposals-data.js        # board data, languages and start-up tables → styles/proposals/
node build/styles/publish-wall.js out/      # static release → out/time-machine/ (+ CSP headers file)
cd out/time-machine && python -m http.server 8000
# open http://localhost:8000/
```

Pictures are loaded from the project's picture mirror (`maximilianmews-img.pages.dev`), falling back to Wikimedia.
They are not part of this repository.

## What is where

| Path | What it is |
|---|---|
| `styles/proposals/wall-edges.html`, `wall-*.js`, `wall-core.css` | The published page (the Wall, "Edges" layout): wall, map with place search, languages |
| `styles/proposals/` (other pages) | Design proposals for the page that were not chosen (gallery, atlas, catalogue, split and sheet walls) |
| `styles/world-desk.html`, `styles/world-desk/` | The previous page (World Desk) and its engine, which still holds the board data the Wall is built from |
| `styles/voyage/`, `styles/board-assets/`, `styles/desks/`, `styles/study/` | Travel, map, desk objects (props), year dial and the shared styles |
| `styles/engine.js` | The board engine (boards, pictures, captions, map network), generated from `time-and-place.html` |
| `time-and-place.html` | The earlier single-file Time Machine; source of the board data |
| `credits.html`, `captions/` | Author and licence for every picture; per-language picture captions |
| `fonts/` | Self-hosted web fonts (SIL OFL 1.1 / Apache 2.0, see `build/v2/dl/FONTS-LICENSE.txt`) |
| `build/build.js`, `build/template.html` | Builds `time-and-place.html` from the board picks and caches |
| `build/v2/` | Board pipeline: city/board plans, picks per board (`fill/`), licence filter, translations, map data, layout checks |
| `build/styles/` | Wall data and release (`proposals-data.js`, `publish-wall.js`); the World Desk builders (`voyage.js`, `board-assets/`) and checks |
| `art-sources/`, `build/styles/art-*.js`, `styles/proposals/art-i18n.js` | Work in progress: an art edition — artworks per city and epoch from Wikidata/Commons (collector, Berlin collector, board generators by century and by epoch) |

## Building

The checks use [Playwright](https://playwright.dev/). Run the scripts from the repository root.

```sh
node build/styles/voyage.js --live --out=styles/world-desk/engine.js  # engine with all boards (--all: local img/ preview)
node build/styles/proposals-data.js                   # the Wall's data from the engine → styles/proposals/
node build/styles/publish-wall.js out/                # static release of the Wall → out/time-machine/
node build/styles/publish-world-desk.js out2/         # the previous page (World Desk), still buildable
```

Checks (need Playwright): `build/styles/voyage-check.js`, `prop-travel.js`, `prop-probe.js`, `map-glide-check.js`,
and the layout checker in `build/v2/layout/`.

Many scripts in `build/` and `build/v2/` are one-off tools from the project's history (patches, picking aids,
research queries). They are kept because they document how the boards were made; not all of them still run
against the current data.

## Licences

- **Code** (JavaScript, CSS, HTML templates, Python and shell scripts): MIT, see [LICENSE](LICENSE).
- **Pictures** are not included. Each one is a Wikimedia Commons file under its own free licence (public domain,
  CC0, CC BY or CC BY-SA); author and licence for every picture are listed in [credits.html](credits.html).
- **Demo recording** (`docs/demo.gif`, `docs/demo.mp4`): shows pictures from Wikimedia Commons under their own licences;
  authors and licences are in [credits.html](credits.html).
- **Fonts** in `fonts/`: SIL Open Font License 1.1 or Apache License 2.0, unmodified from Google Fonts.
- **Map data** derives from Natural Earth (public domain).

## Contact

max@maximilianmews.com
