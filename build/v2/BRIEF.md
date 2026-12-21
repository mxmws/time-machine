# Filling boards for "Elsewhere, Elsewhen"

The page is an art-collage board per (city, time). Each board has 7 piles of up to 3 pictures. Pictures are Wikimedia files
(Commons, or English-Wikipedia local files such as non-free book covers), hotlinked at runtime.

## Your output

For each board you are given, write `build/v2\fill\<slug>.json`:

```json
{
  "people":   ["File:...", "File:...", "File:..."],
  "street":   [...], "building": [...], "canvas": [...], "interior": [...],
  "book":     ["File:Some cover.jpg|Book article title", ...],
  "famous":   ["File:...|Person article title", ...],
  "notes": "one line: anything weak or missing"
}
```

- Items are `File:<exact file name>` or `File:<exact file name>|<English Wikipedia article title>` (the article becomes the caption).
- Up to 3 per pile, best picture first (the first one lies on top). Aim for 3; 2 is fine; leave a pile empty (`[]`) rather than
  using a bad picture. A board needs at least 5 good pictures in total to be shown at all.
- Write the file as soon as a board is done (don't batch everything to the end).

## What each pile must show (the user's rules — follow them strictly)

- **people**: typical, archetypal ordinary people of that time and place, showing what people wore — street photos, fashion
  plates, everyday scenes, genre paintings for pre-photography eras, tomb paintings / statues / manuscript illuminations for
  antiquity and the Middle Ages. NOT famous people. A mix of women and men.
- **street**: what the city's streets looked like back then — period photos, or period paintings/engravings before photography.
  No maps, no modern photos.
- **building**: a landmark building of that era, ideally in a photo or depiction FROM THAT TIME. A modern photo is only OK if the
  building still looks exactly as it did then. For antiquity, photos of surviving ruins/monuments are fine.
- **canvas**: art of that time and place (paintings, prints, sculpture, posters, design objects, frescoes, reliefs). Show the art,
  not artists. No portraits — a person must not be the subject (figures as part of a scene are fine). Landscapes, cityscapes,
  still lifes, abstract work are ideal.
- **interior**: rooms of that time (homes, cafés, shops, stations, offices, palaces). Period photos or period paintings.
  No people as the subject.
- **book**: a book, magazine, newspaper or manuscript of that time and place — the cover / title page / manuscript page, with the
  title readable. NO author portraits. Use `node kit/search.js lead "<Book article>"` to get English-Wikipedia cover images
  (these are often non-free local files; that's fine). For antiquity: papyri, scrolls, inscriptions, codices.
- **famous**: up to 3 people who were famous in that city at that time (shown as small oval portraits). Prefer photos/portraits from
  around that time, not old-age photos from decades later.

Outside the people and famous piles, never show people (except incidentally, e.g. passers-by in a street scene or a figure on a
book cover).

Prefer recognisable, beautiful, clearly readable images. Avoid scans with heavy margins, tiny details, blank/pale images,
logos, diagrams, stamps, banknotes, maps, and wrongly dated material. Check the date: a "1930s" board needs things from 1930–1939
(street/people/building photos within the decade; books/art published/made in or very near it).

## Tools (in `build/v2\kit\`)

Run everything from `build/v2`. Work in your own folder `work/<your-name>/`.

- `node kit/search.js cat "Paris in the 1930s"`: files and subcategories in a Commons category. Very useful patterns:
  "<City> in the 1930s", "1935 in <City>", "Streets in <City>", "<Building> in the 1930s", "1930s fashion",
  "Interiors in <City>", "Paintings of <City>", "Photographs by <photographer>", "<City> in the 19th century".
- `node kit/search.js search "Ginza 1935"`: Commons full-text search.
- `node kit/search.js wiki "Article"`: images used in an English Wikipedia article (often has period photos).
- `node kit/search.js lead "Article 1" "Article 2" ...`: lead image of each article, any license (book covers, famous people).
- `node kit/sheet.js work/<you>/<slug> work/<you>/<slug>/list.txt`: list.txt has lines `slot<TAB>File:...` (optionally `|Article`).
  It downloads thumbnails and writes contact sheets `sheet0.png`, `sheet1.png`, … labelled "index slot filename", and prints
  files that don't exist. **Look at every sheet with the Read tool and pick by eye.** Never pick a picture you haven't seen:
  titles lie (logos, maps, modern photos, portraits filed as paintings, wrong decade).

Good sources on Commons: Nationaal Archief / Anefo (1945–1990 Europe, dated), Bundesarchiv (Germany, dated), Library of Congress
(US), Agence Rol / Agence Meurisse / Gallica (Paris 1900–1940), Archivo General de la Nación (Argentina), Tekniska museet, ETH-Bibliothek,
Metropolitan Museum and Rijksmuseum (art, pre-modern), Wellcome Collection, British Library (manuscripts). For recent decades
(1990s–2020s) normal Commons photos taken in that decade are period photos.

## Rate limits — important

Several agents share one IP address. Run one search/sheet command at a time (never several in parallel), keep candidate lists
to about 30–60 per board, and don't loop over hundreds of downloads. The scripts already pace and retry; if you see many
"NO THUMBNAIL" tiles, wait a minute and re-run `sheet.js` (it only fetches what's missing).

Do not send any email address or personal data anywhere. Do not edit files outside `v2/fill/` and your own `work/` folder.

## When you finish

Reply with a short table: slug and the number of pictures per pile, plus notable gaps.
