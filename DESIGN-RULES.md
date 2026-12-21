# Time Machine — design rules

Rules the owner has set for the Time Machine (`time-and-place.html`, published at maximilianmews.com/time-machine),
either directly or by correcting something. Anyone changing the page, the boards or the pipeline should follow them.
Where a rule came from a correction, the reason is noted.

## Content: boards and piles

- A board is one city at one time (a decade from 1900s on; single years or centuries before that).
- Every board has 7 piles, up to 3 pictures each, best on top:
  - **people**: ordinary, typical people of that time and place and what they wore — not famous people; women and men.
    Before photography: genre paintings, vase paintings, manuscript figures, tomb paintings.
  - **street**: what the city's streets looked like then. Period photos or period paintings/engravings. No maps, no modern photos.
  - **building**: a landmark of that era, ideally depicted at that time. A modern photo only if the building looks exactly as it did.
  - **canvas**: art of that time and place (paintings, prints, posters, sculpture, design). No portraits — a person must not be the subject.
  - **interior**: rooms of that time (homes, cafés, shops, stations, palaces). People not as the subject.
  - **book**: a book, magazine, newspaper or manuscript of that time and place, title readable. No author portraits.
  - **famous**: people who were famous **in that city during that decade** (small oval portraits). Prefer photos from that
    time; never reuse present-day celebrities for older decades.
- Outside the people and famous piles, people only appear incidentally.
- An empty pile is better than a wrong or ugly picture. Never pick a picture nobody has looked at.
- The same file never appears in two piles of one board.
- A board is only shown with at least 5 good pictures; weaker boards stay hidden until they can be filled.
- Every board has a short, evocative English title, and the same title in German and the other languages.
- The city name is also shown in its own language/script where that differs (e.g. दिल्ली, 東京); historic names
  (Calcutta, Peking, Tiflis …) are shown with "today: …".

## Licences and privacy

- **No licence violations.** Only freely licensed pictures: public domain (worldwide, not only in the US), CC0, CC BY, CC BY-SA.
  Non-free covers, fair-use files and freedom-of-panorama problems (buildings and street art in countries without it) are
  removed automatically by the build. Credits list every picture with author and licence.
- Pictures come from Wikimedia Commons / Wikipedia; requests identify as `time-and-place-build/1.0 (personal project)`.
- Never publish or send private data. The only email allowed on the site is `max@maximilianmews.com`; the only name is the
  owner's. No work email anywhere, including git history.
- No Impressum or privacy page for now (the owner will decide later).

## Start-up

- **Language**: the visitor's browser language, if it is one of the 11 supported (English, German, Chinese, Hindi, Spanish,
  French, Arabic, Bengali, Portuguese, Russian, Urdu); otherwise English. Switchable on the page.
- **City**: the city nearest to the visitor, preferring cities in the visitor's own country.
- **Year**: always the 1920s, or the board closest to the 1920s for that city.

## Year counter (odometer)

- The way the digits change must match the technology the counter imitates, era by era:
  carved stone (antiquity, Byzantium), ink (Middle Ages), metal type (Renaissance, Baroque), rolling number wheels (1800s–1960s),
  split-flap (1970s), LED (1980s), LCD (1990s), sliding digital (2000s–2010s), fading digital (2020s).
- No split line across the digits unless the digits really flip (split-flap only). Rolling wheels have no line.
- Very early periods must make sense too: no wheels or electronics before such things existed.
- Changing the year never changes the place.

## Navigation between cities (corner signs)

- The four corner signs (NE, SE, SW, NW) lead to other cities in that direction, as on a map.
- **Short jumps**: a sign goes to the nearest city on that side. A far city only when nothing nearer lies that way
  (e.g. across an ocean). No city may be skipped.
- **One network per time**, built from all cities that have a board at that time: shortest links first,
  all cities treated alike (similar reachability), cut-off groups joined by their shortest possible link.
- **Every link works both ways**: if A's sign leads to B, B has a sign back to A.
  The city you just came from always has a sign back, even after a jump in time.
- A sign that also changes the time says so (with the target time).
- Prefer cities of the current time; another time only if no city of this time lies on that side.

## Map

- Only the dots are clickable, never the city names.
- Jumps between cities, even big ones, must be smooth, never laggy.
- The map style changes with the era.

## Layout and behaviour

- Works well on all screens, including phones (portrait and landscape); fast and responsive.
- On phones the year controls show "◂ earlier" and "later ▸" with the target decade, just like on desktop.
- The page must never reload, flicker or re-render by itself. A window near the portrait/landscape threshold must not
  flip between layouts.
- Each city has its own subtle background pattern.

## Board layout (owner, 2026-12-09: layout quality)

- **No fixed slots.** The piles a board has share the board's free space, packed generically (no per-board fixes):
  columns on wide boards, rows on tall boards. Each kind of pile has a preferred shape; the arrangement that keeps the
  shapes close, covers the space evenly and keeps piles of **similar size** wins (no giant pile next to a dwarf).
- **No large empty areas**, also on boards with only 2–3 piles: spare room is spread evenly between and around the piles;
  the largest empty rectangle stays at most 10% of the board.
- The **map** takes part: on tall boards it closes the last row, on wide boards it grows into spare room under the title.
  It is at most twice the size of the biggest pile (boards with one or two piles get a bigger map rather than empty space);
  a map alone in a row spans the full width (its view adapts to any shape).
- **Famous faces stay small ovals** (at most 19% of the board's width, 24% on tall boards); book covers at most 30% / 40%.
- **Corner signs** float over the board's corners: nothing on the board (pictures, title, map) lies under a sign; the
  content moves inward instead (a sign reaching only a little into the board pushes the piles sideways, not a whole strip).
  Signs never touch the year controls, each other or the footer; they stay in the window. Two signs on one edge that would
  touch get smaller text until they fit (wide all-caps sign styles on small phones).
- **Expanding pictures never leave the frame**: hover/tap fan-out, keyboard focus, hover zoom and captions stay fully inside
  the board at every screen size and for piles at every edge. The fan direction is chosen per pile where there is room, then
  clamped to the board. A caption is never wider than the room to the board's edge; at the bottom edge it sits inside the
  picture's lower edge.
- The current place's **name on the map** always fits inside the map (beside or below its point, smaller if needed).
- **Titles fit** (long names shrink). When a font arrives late, signs, title and piles are placed again.
- **Scripts get proper fonts**: on Chinese pages Chinese text uses Chinese letterforms (never a Japanese display font);
  Hindi and Bengali use a real Devanagari/Bengali font of the device; Arabic uses Amiri (served with the page); Urdu uses a
  Nastaliq font if the device has one, otherwise Amiri. City self-names and era names carry their language (ja, zh-Hans,
  zh-Hant, ko) so devices choose the right letterforms.
- **Tall scripts get room**: Urdu (Nastaliq) and Arabic city names have a larger line height, so the next title line
  never runs into them.
- **Right-to-left**: Arabic and Urdu titles run right to left; mixed texts on signs are isolated so numbers and words stay
  in reading order. The layout itself never mirrors: the corner signs are geographic.
- **Tested before every release**: `build/v2/layout/check.js` (every shown board × 11 languages × 9 screen sizes:
  1920x1080, 1440x900, 1366x768, 1280x800, 1024x768, 820x1180, 390x844, 360x640, 844x390) and `build/v2/layout/fontcheck.js`
  must report 0 failures; screenshots of samples are looked at, not only measured (the checker measures boxes, not ink:
  overlapping letters were found by eye). Memory: one Playwright worker, a fresh browser every 100 boards (check.js does
  this; results per size/language are saved, so a run resumes).

## Picture links (owner, 2026-12-13)

- **Every picture leads to Wikipedia** when clicked (or Enter): its own article if it has one (in the reader's language
  where Wikipedia has it), otherwise an article that uses the picture AND fits it; pictures without a fitting article
  open their Commons file page.
- **Only fitting articles (owner, Task 5)**: an article merely using a picture is often unrelated (a Paris street photo in a
  football club's article). `build/v2/links-score.js` scores every article that uses the picture (all usages, from
  `build/v2/articles-all.json`) against the boards showing it: city names (all languages), words shared with the file
  name / Commons caption, history pages, the decade's years; minus lists, galleries, disambiguation pages, sports clubs,
  companies/publishers/photographers (unless the picture is about them), other countries/cities. Kept only at score >= 3
  (`v2/links.json`). Order: reader's language, else English, else the best-scoring other language, else Commons.
  Review sample: `build/v2/layout/links-sample.txt`. Never fall back to an unscored "first usage".
- The link data lives in the per-language caption files (`captions/<lang>.json`, keys = start of the picture's
  self-hosted name), not in the page's inline script. Test: `build/v2/layout/linkcheck.js` (0 failures).
- No global function may be called `open` (or another `window` method): it would replace the browser's own.

## Publishing

- Published at maximilianmews.com/time-machine as the first project on the home page. Since 2026-12-20 the page is the
  picture wall (W1 "Edges", `styles/proposals/wall-edges.html`), released with `node build/styles/proposals-data.js` then
  `node build/styles/publish-wall.js <empty dir>`.
- Project card and link preview (2026-12-21, third version): only a photograph — the Place de l'Opéra, Paris, 1920s, black
  and white, filling the card. No words, no numbers. Source `build/styles/preview/card.html` (`?og` for 1200 × 630,
  rendered by `render-card.js`); public-domain / CC0 pictures only, so the image needs no attribution.
- The page's title is just "Time Machine" (no subtitle), on the page, in link previews and on the home page card.
- Publish only when the owner asks. Check the page's scripts for errors after every build, before calling it done.

## Downloads (data pipeline)

- Downloads run natively on Windows (not WSL), detached from any terminal window, with normal CPU use, and resume
  after interruptions.
- Never download the same picture twice (thumbnails are reused across boards).
- Downloads must not cost AI tokens; only the picking does.

- Map: only places that have at least one shown board get a point — every point must lead somewhere (no dead, unclickable points).
- Map: when only the year changes (same place), the map shifts/fades together with the board, same direction and timing; a change of place keeps the map's own zoom-out trip.
- Map (owner, 2026-12-21): no boxes naming far-away cities over the map; the reader drags the map to look around.
  The map button shows a magnifier (the panel holds the place search).
