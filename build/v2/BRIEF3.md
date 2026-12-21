# Round 3: picking from prefetched contact sheets

Read `BRIEF.md` (pile rules) and `BRIEF2.md` (pick.js, licences) first. Paths in BRIEF.md that point to `AppData\Local\Temp\tp\v2`
are outdated: everything now lives in `build\v2` — run all commands from there.

Your batch is a JSON file `work/batches/<name>.json`: a list of boards `{ slug, kinds, piles }`.

- `kinds`: the candidate folders for this board, e.g. `["prefetch"]` (new board) or `["gaps", "gaps2"]` (empty piles of an
  existing board; two rounds of candidates). Look at every `work/<kind>/<slug>/sheet*.png|jpg` with the Read tool, and
  `list.txt` if a tile label is unclear.
- `piles`: the ONLY piles you may write for this board. For gap boards the other piles are already filled — never touch them.
- Write with `node kit/pick.js <kind> <slug> "notes" pile=tiles ...`. Tile numbers belong to the folder of `<kind>`: if your picks
  for one board come from both `gaps` and `gaps2`, use `File:Exact name.jpg` for the tiles of the other folder (copy the exact
  name from that folder's `list.txt` / `index.json`), or call pick.js once per folder with different piles.
- New boards need at least 5 good pictures in total, otherwise write what is good and say so in your final line.
- No searching this round unless a pile is completely empty on the sheets and one targeted search is very likely to fix it
  (max 2 searches per batch; downloads are running in the background and share the rate limit).
- Read sheets one at a time; don't re-read sheets you've already seen.
- Do not edit any file except `fill/<slug>.json` via pick.js. No personal data anywhere.

Final reply: one line per board: `slug p s b c i bk f` (pile counts), then one line listing boards with notable problems.
