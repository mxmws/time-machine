// Prefetch v2: gather candidates for many boards with no agent tokens.
//   node kit/prefetch2.js <plan.json>        (run from v2/)
// plan.json: [{ "slug": "rome-1930s", "city": "Rome", "qid": "Q220", "decade": 1930 }, ...]
// Per board, into work/prefetch/<slug>/:
//   - Commons decade/year categories + full-text searches          → slot "cat"/"search"
//   - Wikidata: famous people born in the city, ranked by fame       → slot "famous"
//   - Wikidata: books published in / set in the city that decade      → slot "book" (en.wikipedia lead image, any license)
//   - Wikidata: paintings / prints / posters depicting the city, dated → slot "canvas"
// then downloads thumbnails and writes contact sheets (faces are flagged by sheet.py). READY marks a finished board.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const UA = { headers: { 'User-Agent': 'time-and-place-build/1.0 (personal project)' } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const IMG = /\.(jpe?g|png|tiff?)$/i, SKIP = /(\.svg|logo|icon|flag|map\b|karte|plan\b|signature|stamp|coat of arms|wappen|\.pdf|\.djvu|diagram|banknote)/i;

async function get(url, json = true) {
  for (let t = 0; t < 6; t++) {
    try {
      const r = await fetch(url, { headers: { ...UA.headers, Accept: 'application/sparql-results+json, application/json' } });
      if (r.status === 429 || r.status >= 500) { await sleep(20000 * (t + 1)); continue; }
      const out = json ? JSON.parse(await r.text()) : await r.text(); await sleep(1500); return out;
    } catch { await sleep(10000 * (t + 1)); }
  }
  return null;
}
const commons = p => get('https://commons.wikimedia.org/w/api.php?format=json&' + new URLSearchParams(p));
const sparql = q => get('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q));
const fileOfUrl = u => 'File:' + decodeURIComponent(u.split('/Special:FilePath/')[1] || '').replace(/_/g, ' ');

async function catFiles(name, limit = 60) {
  const j = await commons({ action: 'query', list: 'categorymembers', cmtitle: 'Category:' + name, cmlimit: limit, cmtype: 'file|subcat' });
  const m = j?.query?.categorymembers || [];
  return { files: m.map(x => x.title).filter(t => IMG.test(t) && !SKIP.test(t)), subs: m.map(x => x.title).filter(t => t.startsWith('Category:')).map(t => t.slice(9)) };
}
async function search(q) {
  const j = await commons({ action: 'query', list: 'search', srnamespace: 6, srlimit: 15, srsearch: q });
  return (j?.query?.search || []).map(x => x.title).filter(t => IMG.test(t) && !SKIP.test(t));
}
async function famous(qid, d) {
  const q = `SELECT ?img (MAX(?sl) AS ?s) WHERE { ?item wdt:P31 wd:Q5; wdt:P18 ?img; wdt:P569 ?b; wikibase:sitelinks ?sl. { ?item wdt:P19 wd:${qid} } UNION { ?item wdt:P551 wd:${qid} } UNION { ?item wdt:P937 wd:${qid} }
    FILTER(YEAR(?b) >= ${d - 55} && YEAR(?b) <= ${d - 15}) } GROUP BY ?img ORDER BY DESC(?s) LIMIT 14`;
  const j = await sparql(q); return (j?.results?.bindings || []).map(b => fileOfUrl(b.img.value));
}
async function art(qid, d) {
  const q = `SELECT DISTINCT ?img WHERE { VALUES ?t { wd:Q3305213 wd:Q11060274 wd:Q429785 wd:Q93184 wd:Q125191 } ?item wdt:P31 ?t; wdt:P18 ?img; wdt:P571 ?date.
    { ?item wdt:P180 wd:${qid} } UNION { ?item wdt:P276 wd:${qid} } UNION { ?item wdt:P1071 wd:${qid} }
    FILTER(YEAR(?date) >= ${d} && YEAR(?date) <= ${d + 9}) } LIMIT 16`;
  const j = await sparql(q); return (j?.results?.bindings || []).map(b => fileOfUrl(b.img.value));
}
async function books(qid, d) {
  const q = `SELECT ?title (MAX(?sl) AS ?s) WHERE { VALUES ?t { wd:Q7725634 wd:Q47461344 wd:Q8261 wd:Q1004 wd:Q41298 } ?item wdt:P31 ?t; wdt:P577 ?date; wikibase:sitelinks ?sl.
    { ?item wdt:P291 wd:${qid} } UNION { ?item wdt:P840 wd:${qid} } UNION { ?item wdt:P50 ?a. ?a wdt:P19 wd:${qid} }
    ?art schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?title.
    FILTER(YEAR(?date) >= ${d} && YEAR(?date) <= ${d + 9}) } GROUP BY ?title ORDER BY DESC(?s) LIMIT 25`;
  const j = await sparql(q); const titles = (j?.results?.bindings || []).map(b => b.title.value);
  if (!titles.length) return [];
  const p = await get('https://en.wikipedia.org/w/api.php?format=json&' + new URLSearchParams({ action: 'query', prop: 'pageimages', piprop: 'name', pilicense: 'any', redirects: 1, titles: titles.slice(0, 50).join('|') }));
  const al = {}; [...(p?.query?.normalized || []), ...(p?.query?.redirects || [])].forEach(n => al[n.from] = n.to);
  const pg = {}; Object.values(p?.query?.pages || {}).forEach(x => pg[x.title] = x);
  return titles.map(t => { const x = pg[al[al[t]] || al[t] || t]; return x && x.pageimage && IMG.test(x.pageimage) ? `File:${x.pageimage.replace(/_/g, ' ')}|${t}` : null; }).filter(Boolean);
}

(async () => {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), root = process.cwd();
  for (const b of plan) {
    const out = path.join(root, 'work', 'prefetch', b.slug);
    if (fs.existsSync(path.join(root, 'fill', b.slug + '.json')) || fs.existsSync(path.join(out, 'READY'))) continue;
    fs.mkdirSync(out, { recursive: true });
    const lines = [], seen = new Set(), add = (slot, list, n) => { for (const f of list.slice(0, n)) { const k = f.split('|')[0]; if (!seen.has(k)) { seen.add(k); lines.push(`${slot}\t${f}`); } } };
    add('famous', await famous(b.qid, b.decade), 10);
    add('book', await books(b.qid, b.decade), 10);
    add('canvas', await art(b.qid, b.decade), 10);
    const cats = [`${b.city} in the ${b.decade}s`, ...Array.from({ length: 10 }, (_, i) => `${b.decade + i} in ${b.city}`)];
    let n = 0;
    for (const c of cats) {
      const { files, subs } = await catFiles(c); add('cat', files, 10); n += files.length;
      for (const s of subs.slice(0, 3)) { const r = await catFiles(s, 30); add('sub', r.files, 4); }
      if (lines.length >= 90) break;
    }
    for (const q of [`${b.city} ${b.decade}s street`, `${b.city} ${b.decade}s people`, `${b.city} ${b.decade}s interior`]) { if (lines.length >= 100) break; add('search', await search(q), 8); }
    fs.writeFileSync(path.join(out, 'list.txt'), lines.join('\n'));
    console.log(`${new Date().toTimeString().slice(0, 5)} ${b.slug}: ${lines.length} candidates`);
    try { execFileSync('node', [path.join(__dirname, 'sheet.js'), out, path.join(out, 'list.txt')], { stdio: 'inherit' }); } catch { console.log(b.slug, 'sheet failed'); continue; }
    fs.writeFileSync(path.join(out, 'READY'), new Date().toISOString());
    console.log(`${new Date().toTimeString().slice(0, 5)} ${b.slug}: READY`);
  }
  console.log('prefetch2 done');
})();
