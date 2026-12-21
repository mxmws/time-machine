T = 'build/'
p = 'time-and-place.html'
s = open(p, encoding='utf-8').read()

def rep(old, new):
    global s
    assert old in s, 'not found: ' + old[:80]
    s = s.replace(old, new)

# --- new slot: famous people as gilt cameos (bottom-left); ticket moves to the top; book gets a typed label
rep('''  book:     { label: "the book",     x: 5,  y: 41, w: 15, h: 38, r: -7,  z: 5, style: "object", scrawl: [-2, 104], fan: "right" },''',
    '''  book:     { label: "the book",     x: 5,  y: 41, w: 15, h: 38, r: -7,  z: 5, style: "object", typed: true, fan: "right" },
  famous:   { label: "the famous",   x: 2,  y: 71, w: 13, h: 26, r: -3,  z: 8, style: "cameo", typed: true, fan: "right" },''')
rep('ticket: { x: 3, y: 86 }', 'ticket: { x: 51, y: 1 }')

rep('  .bw .paper img { filter: grayscale(1) contrast(1.1); }',
    '''  .bw .paper img { filter: grayscale(1) contrast(1.1); }
  .cameo .paper { clip-path: none; border-radius: 50%; padding: .55cqw;
    background: radial-gradient(circle at 30% 25%, #f6e39a, #b8902e 45%, #6e531b 75%, #d8b85a); box-shadow: inset 0 0 0 .2cqw rgba(0,0,0,.25); }
  .cameo .paper img { border-radius: 50%; filter: sepia(.3) contrast(1.05); object-position: var(--pos, 50% 20%); }
  .cameo .typed { left: 50%; translate: -50% 0; white-space: nowrap; }''')

# --- Wikipedia-backed items: data + merge into PERIODS
rep('// where the cities are, for the corner arrows',
    open(T + 'wikidata.js', encoding='utf-8').read() + '\n// where the cities are, for the corner arrows')
rep('const slug = p => (p.place + "-" + p.year).toLowerCase().replace(/[^a-z0-9]+/g, "-");',
    '''const slug = p => (p.place + "-" + p.year).toLowerCase().replace(/[^a-z0-9]+/g, "-");
const label = t => t.replace(/\\s*\\(.*?\\)\\s*/g, " ").trim();
// every period's Wikipedia list becomes its slots (hand-picked Commons files, like Paris 1925's, are kept)
PERIODS.forEach(p => {
  const w = WIKI[slug(p)]; if (!w) return;
  p.slots = p.slots || {};
  for (const k in w) p.slots[k] = p.slots[k] || w[k].map(t => ({ wiki: t, caption: label(t) }));
});
// lead images from Wikipedia, one batched request per period, cached
const wikiCache = {};
async function wikiImages(titles) {
  const need = titles.filter(t => !(t in wikiCache));
  for (let i = 0; i < need.length; i += 50) {
    const batch = need.slice(i, i + 50);
    const url = "https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=1000&redirects=1&format=json&origin=*&titles=" + encodeURIComponent(batch.join("|"));
    const q = (await (await fetch(url)).json()).query || {}, alias = {}, pages = {};
    [...(q.normalized || []), ...(q.redirects || [])].forEach(n => alias[n.from] = n.to);
    Object.values(q.pages || {}).forEach(pg => pages[pg.title] = pg);
    batch.forEach(t => { const pg = pages[alias[alias[t]] || alias[t] || t]; wikiCache[t] = pg && pg.thumbnail ? pg.thumbnail.source : null; });
  }
  return wikiCache;
}''')

# --- cards: wiki items get their src after the lookup
rep('<div class="paper"><img src="${img(it.file, 900)}" alt="${esc(L.label + ": " + it.caption)}"></div>${label}</div>`;',
    '<div class="paper"><img ${it.file ? `src="${img(it.file, 900)}"` : `data-wiki="${esc(it.wiki)}"`} alt="${esc(L.label + ": " + it.caption)}"></div>${label}</div>`;')
rep('''  $board.querySelectorAll(".piece img").forEach(im => im.onerror = () => {
    const piece = im.closest(".piece"), pile = piece.parentElement; piece.remove();
    if (!pile.querySelector(".piece")) pile.remove();
    else { pile.querySelector(".piece").classList.add("top"); const c = pile.querySelector(".count"); if (c) c.textContent = pile.querySelectorAll(".piece").length; }
  });''',
'''  const drop = im => {
    const piece = im.closest(".piece"); if (!piece) return; const pile = piece.parentElement; piece.remove();
    if (!pile.querySelector(".piece")) pile.remove();
    else { pile.querySelector(".piece").classList.add("top"); const c = pile.querySelector(".count"); if (c) c.textContent = pile.querySelectorAll(".piece").length; }
  };
  $board.querySelectorAll(".piece img").forEach(im => im.onerror = () => drop(im));
  const wikiImgs = [...$board.querySelectorAll("img[data-wiki]")];
  if (wikiImgs.length) wikiImages(wikiImgs.map(im => im.dataset.wiki)).then(found => {
    if (current !== p) return;
    wikiImgs.forEach(im => found[im.dataset.wiki] ? im.src = found[im.dataset.wiki] : drop(im));
  }).catch(() => wikiImgs.forEach(drop));''')

# --- lightbox works for both kinds
rep('''  $lbImg.src = img(it.file, 1600);
  $lbCap.innerHTML = `<small>${SLOTS[key].label}</small>${esc(it.caption)}<a href="${page(it.file)}" target="_blank" rel="noopener">source ↗</a>`;''',
'''  $lbImg.src = it.file ? img(it.file, 1600) : piece.querySelector("img").src;
  const src = it.file ? page(it.file) : "https://en.wikipedia.org/wiki/" + encodeURIComponent(it.wiki.replace(/ /g, "_"));
  $lbCap.innerHTML = `<small>${SLOTS[key].label}</small>${esc(it.caption)}<a href="${src}" target="_blank" rel="noopener">${it.file ? "source" : "Wikipedia"} ↗</a>`;''')

open(p, 'w', encoding='utf-8').write(s)
print('patched')
