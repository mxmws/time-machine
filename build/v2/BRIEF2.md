# Round 2: new boards and empty piles

Read `BRIEF.md` first (pile rules, licence notes, rate limits). Differences this round:

- Candidates are already downloaded by a script. For each board look at `work/<kind>/<slug>/sheet*.png` (Read tool, every sheet)
  and `list.txt`. `<kind>` is `prefetch` for new boards and `gaps` for empty piles of existing boards.
- If a board's folder has no `READY` file yet, run `node kit/wait.js <kind> <slug>` (waits up to 9 min). If it says NOT YET,
  skip that board for now and come back to it at the end.
- Write picks with `node kit/pick.js <kind> <slug> "notes" people=3,7,1 famous=12:Article title,4:Article ...` (tile numbers from
  the sheets; `File:Exact name.jpg` also works for files you found yourself). It only replaces the piles you name.
- **Only freely licensed pictures survive** (public domain, CC0, CC BY, CC BY-SA). Non-free book covers and fair-use pictures are
  removed automatically, so don't pick them: books after ~1960 usually only work as photos of a freely licensed object
  (a newspaper kiosk, a book-fair stand, a magazine on Commons with a CC licence) or old public-domain printed matter.
- If the sheets don't have a good picture for a pile, you may do up to 3 targeted searches per board
  (`node kit/search.js cat|search ...`, then `node kit/sheet.js work/<kind>/<slug>/x work/<kind>/<slug>/x/list.txt` to see them).
  Otherwise leave the pile empty — never guess unseen files.
- Gap boards: fill ONLY the piles listed in `plan-gaps.json` under `miss` for that slug; don't touch other piles.
- Old/ancient boards (1850 and earlier): people = genre paintings, vase paintings, codex/manuscript figures of the period;
  street = period views/engravings; book = manuscripts, codices, papyri, early printed title pages.
- Some boards have historical names (`alias` in the plan: Leningrad, Petrograd, Bombay, Tenochtitlan) — search those too.
- Work through your boards in order and write each one as soon as it is done. Don't send any personal data anywhere.
- When finished, reply with one line per board: slug and piles count (e.g. `athens-1930s 3 3 2 1 0 2 3`), plus notable gaps.
