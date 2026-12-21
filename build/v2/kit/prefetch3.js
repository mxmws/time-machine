// Prefetch free "book" candidates (printed matter of the time) for boards whose book pile is empty.
//   node kit/prefetch3.js plan-books.json          (run from v2/)
// Writes work/books/<slug>/ (list.txt, sheets, READY). Only free files: Wikidata images (Commons) and en.wikipedia lead images with pilicense=free.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const UA = { headers: { 'User-Agent': 'time-and-place-build/1.0 (personal project)', Accept: 'application/sparql-results+json, application/json' } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const IMG = /\.(jpe?g|png|tiff?)$/i, SKIP = /(\.svg|logo|icon|flag|map\b|karte|signature|stamp|coat of arms|wappen|\.pdf|\.djvu|banknote)/i;
async function get(url) {
  for (let t = 0; t < 6; t++) {
    try { const r = await fetch(url, UA); if (r.status === 429 || r.status >= 500) { await sleep(20000 * (t + 1)); continue; } const j = JSON.parse(await r.text()); await sleep(1500); return j; }
    catch { await sleep(10000 * (t + 1)); }
  }
  return null;
}
const sparql = q => get('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q));
const fileOfUrl = u => 'File:' + decodeURIComponent(u.split('/Special:FilePath/')[1] || '').replace(/_/g, ' ');
async function wdWorks(qid, d0, d1) {
  // printed works tied to the city in the period: published there, set there, or by an author born there — with a Commons image
  const q = `SELECT DISTINCT ?img ?title WHERE { VALUES ?t { wd:Q7725634 wd:Q47461344 wd:Q571 wd:Q1002697 wd:Q41298 wd:Q11032 wd:Q5633421 wd:Q1980247 }
    ?item wdt:P31 ?t; wdt:P577 ?date. { ?item wdt:P291 wd:${qid} } UNION { ?item wdt:P840 wd:${qid} } UNION { ?item wdt:P50 ?a. ?a wdt:P19 wd:${qid} }
    OPTIONAL { ?item wdt:P18 ?img } OPTIONAL { ?art schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?title }
    FILTER(YEAR(?date) >= ${d0} && YEAR(?date) <= ${d1}) FILTER(BOUND(?img) || BOUND(?title)) } LIMIT 60`;
  const j = await sparql(q), rows = j?.results?.bindings || [];
  const files = rows.filter(b => b.img).map(b => fileOfUrl(b.img.value) + (b.title ? '|' + b.title.value : ''));
  const titles = [...new Set(rows.filter(b => !b.img && b.title).map(b => b.title.value))].slice(0, 50);
  if (titles.length) {
    const p = await get('https://en.wikipedia.org/w/api.php?format=json&' + new URLSearchParams({ action: 'query', prop: 'pageimages', piprop: 'name', pilicense: 'free', redirects: 1, titles: titles.join('|') }));
    const al = {}; [...(p?.query?.normalized || []), ...(p?.query?.redirects || [])].forEach(n => al[n.from] = n.to);
    const pg = {}; Object.values(p?.query?.pages || {}).forEach(x => pg[x.title] = x);
    titles.forEach(t => { const x = pg[al[al[t]] || al[t] || t]; if (x && x.pageimage && IMG.test(x.pageimage)) files.push(`File:${x.pageimage.replace(/_/g, ' ')}|${t}`); });
  }
  return files.filter(f => IMG.test(f.split('|')[0]) && !SKIP.test(f.split('|')[0]));
}
async function search(q, n = 10) {
  const j = await get('https://commons.wikimedia.org/w/api.php?format=json&' + new URLSearchParams({ action: 'query', list: 'search', srnamespace: 6, srlimit: n, srsearch: q }));
  return (j?.query?.search || []).map(x => x.title).filter(t => IMG.test(t) && !SKIP.test(t));
}
(async () => {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), root = process.cwd();
  for (const b of plan) {
    const out = path.join(root, 'work', 'books', b.slug);
    if (fs.existsSync(path.join(out, 'READY'))) continue;
    fs.mkdirSync(out, { recursive: true });
    const d = b.decade, lines = [], seen = new Set(), add = (src, list, n) => { for (const f of list.slice(0, n)) { const k = f.split('|')[0]; if (!seen.has(k)) { seen.add(k); lines.push(`${src}\t${f}`); } } };
    add('wd', await wdWorks(b.qid, d - 3, d + 9), 18);
    for (const q of [`${b.city} ${d}s book cover`, `${b.city} ${d}s magazine cover`, `${b.city} ${d}s newspaper`, `${b.city} ${d}s poster`, `${b.city} bookshop ${d}s`, `${b.city} book fair ${d + 5}`]) {
      if (lines.length >= 54) break; add('search', await search(q), 8);
    }
    fs.writeFileSync(path.join(out, 'list.txt'), lines.join('\n'));
    console.log(`${new Date().toTimeString().slice(0, 5)} ${b.slug}: ${lines.length} candidates`);
    if (lines.length) { try { execFileSync('node', [path.join(__dirname, 'sheet.js'), out, path.join(out, 'list.txt')], { stdio: 'inherit' }); } catch { console.log(b.slug, 'sheet failed'); continue; } }
    fs.writeFileSync(path.join(out, 'READY'), new Date().toISOString());
  }
  console.log('prefetch3 done');
})();
