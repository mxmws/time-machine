// Build the candidate list of artworks per city from Wikidata (resumable: one file per city in lists/).
//   tier 1 = made in the city (P1071 location of creation within the city)
//   tier 2 = by an artist who worked in the city (P937) and whose stay there is dated and covers the work's date
//   tier 3 = by an artist whose ONLY recorded work location is this city (undated stay)
// Only visual art (subclasses of visual artwork, photographs, illuminated manuscripts; no buildings) with an image.
//   node collect.js [slug ...]   → types.json, lists/<slug>.json, summary.json  (cities from cities.json, see curate.js)
const fs = require('fs');
const { sparql, sparqlStream, qid, log, readJSON, writeJSON } = require('./common');
const D = __dirname + '/', L = D + 'lists/';
fs.mkdirSync(L, { recursive: true });
const year = v => { const m = /^(-?)0*(\d+)-/.exec(v || ''); return m ? (m[1] ? -1 : 1) * +m[2] : null; };

// curated art classes and their subclasses two levels down (the full closure of "visual artwork" has ~200,000 classes)
const ROOTS = ['Q3305213', 'Q93184', 'Q11060274', 'Q860861', 'Q179700', 'Q245117', 'Q219423', 'Q18761202', 'Q125191',
  'Q48498', 'Q282129', 'Q184296', 'Q133067', 'Q132137', 'Q429785', 'Q134194', 'Q22669139', 'Q15711026', 'Q1278452',
  'Q1473346', 'Q2293362', 'Q18573970'];   // painting, drawing, print, sculpture, statue, relief, mural, watercolour,
  // photograph, illuminated manuscript, miniature, tapestry, mosaic, icon, poster, fresco (2), altarpiece, polyptych,
  // stained glass, group of sculptures, group of paintings
async function artTypes() {
  let t = readJSON(D + 'types.json', null); if (t) return new Set(t);
  const keep = new Set([...ROOTS, 'Q4502142', 'Q838948']);   // + visual artwork / work of art used directly
  for (const root of ROOTS) {
    const r = await sparql(`SELECT DISTINCT ?t WHERE { { ?t wdt:P279 wd:${root} } UNION { ?t wdt:P279/wdt:P279 wd:${root} } }`);
    if (!r) throw Error('type query failed: ' + root);
    r.forEach(x => keep.add(qid(x.t)));
  }
  t = [...keep]; writeJSON(D + 'types.json', t); log('art types:', t.length);
  return new Set(t);
}

const head = 'SELECT ?w ?t ?img ?d ?a ?b ?death ?sl ?made ?s ?e ?wl ?col ?bp WHERE {';
const tail = `?w wdt:P18 ?img ; wdt:P31 ?t .
  OPTIONAL { ?w wdt:P571 ?d } OPTIONAL { ?w wikibase:sitelinks ?sl } OPTIONAL { ?w wdt:P1071 ?made }
  OPTIONAL { ?w wdt:P170 ?a . OPTIONAL { ?a wdt:P569 ?b } OPTIONAL { ?a wdt:P570 ?death } }`;
const q1 = (c, f) => `${head} ?loc wdt:P131* wd:${c} . ?w wdt:P1071 ?loc . ${tail} ${f} }`;
const q2 = (c, f) => `${head} ?ar p:P937 ?st . ?st ps:P937 wd:${c} . OPTIONAL { ?st pq:P580 ?s } OPTIONAL { ?st pq:P582 ?e }
  ?w wdt:P170 ?ar . OPTIONAL { ?ar wdt:P19 ?bp } OPTIONAL { ?w wdt:P276 ?wl } OPTIONAL { ?w wdt:P195 ?col } ${tail} ${f} }`;
const range = (a, b) => `FILTER(BOUND(?d) && YEAR(?d) >= ${a} && YEAR(?d) < ${b})`;

// stream a query into onRow; on timeout split the date range in halves (down to 5 years), plus undated works alone.
// Rows delivered before a timeout are kept (merging is idempotent), so splitting only adds what was missing.
async function rows(make, onRow, a = -5000, b = 2100, depth = 0) {
  if (await sparqlStream(make(depth ? range(a, b) : ''), onRow)) return;
  if (!depth) {
    await sparqlStream(make('FILTER(!BOUND(?d))'), onRow);
    const parts = [[-5000, 0], [0, 1000], [1000, 1400], [1400, 1600], [1600, 1800], [1800, 1900], [1900, 1950], [1950, 2100]];
    for (const [x, y] of parts) await rows(make, onRow, x, y, 1);
    return;
  }
  if (b - a <= 5) { log('  gave up on', a, b); return; }
  const m = Math.floor((a + b) / 2);
  await rows(make, onRow, a, m, depth + 1); await rows(make, onRow, m, b, depth + 1);
}

async function onlyHere(creators, c) {   // creators whose only P937 is this city
  const one = new Set(), list = [...creators];
  for (let i = 0; i < list.length; i += 300) {
    const r = await sparql(`SELECT ?a (COUNT(DISTINCT ?l) AS ?n) WHERE { VALUES ?a { ${list.slice(i, i + 300).map(x => 'wd:' + x).join(' ')} } ?a wdt:P937 ?l } GROUP BY ?a`);
    (r || []).forEach(x => { if (+x.n.value === 1) one.add(qid(x.a)); });
  }
  return one;
}

const merger = (tier, art, works) => x => {
  {
    const w = qid(x.w), t = qid(x.t);
    if (!art.has(t) && !works[w]) return;   // keep memory small: a work enters through one of its art types
    const o = works[w] || (works[w] = { q: w, img: decodeURIComponent(x.img.value.replace(/^.*\/Special:FilePath\//, '')).replace(/_/g, ' '), y: null, a: [], dd: null, b: null, sl: 0, tier, types: [], made: null, stay: [], near: new Set() });
    for (const k of ['wl', 'col', 'bp']) if (x[k]) o.near.add(qid(x[k]));   // where it is now / its collection / artist's birthplace
    if (tier < o.tier) o.tier = tier;
    if (t && art.has(t) && !o.types.includes(t)) o.types.push(t);
    const y = year(x.d?.value); if (y !== null && (o.y === null || y < o.y)) o.y = y;
    const a = qid(x.a); if (a && !o.a.includes(a)) o.a.push(a);
    const dd = year(x.death?.value); if (dd !== null) o.dd = Math.max(o.dd ?? dd, dd);
    const b = year(x.b?.value); if (b !== null && (o.b === null || b < o.b)) o.b = b;
    if (x.sl) o.sl = Math.max(o.sl, +x.sl.value);
    if (x.made) o.made = qid(x.made);
    if (x.s || x.e) { const st = [year(x.s?.value), year(x.e?.value)]; if (!o.stay.some(z => z[0] === st[0] && z[1] === st[1])) o.stay.push(st); }
  }
};

(async () => {
  const art = await artTypes();
  // the curated list (cities.json) when it exists, else every resolved place; optional slugs on the command line
  const places = (readJSON(D + 'cities.json', null) || readJSON(D + 'places.json', [])).filter(p => p.qid && (process.argv.length < 3 || process.argv.includes(p.slug)));
  const summary = readJSON(D + 'summary.json', {});
  for (const p of places) {
    const f = L + p.slug + '.json'; if (fs.existsSync(f)) continue;
    log(p.name, p.qid);
    const t1 = {}, t2 = {};
    await rows(f => q1(p.qid, f), merger(1, art, t1));
    await rows(f => q2(p.qid, f), merger(2, art, t2));
    // tier 2 keeps a work only if not made elsewhere and its date falls in a dated stay; undated stays → tier 3 if the artist has no other place
    const undated = new Set(), out = { ...t1 };
    for (const o of Object.values(t2)) {
      if (out[o.q] || o.made) continue;
      const dated = o.stay.filter(([s, e]) => s !== null || e !== null);
      if (dated.length) { if (o.y !== null && dated.some(([s, e]) => (s ?? -9999) - 1 <= o.y && o.y <= (e ?? 9999) + 1)) out[o.q] = o; }
      else { o.tier = 3; o.a.forEach(a => undated.add(a)); out[o.q] = o; }
    }
    const one = await onlyHere(undated, p.qid);
    // tier 3 also needs a tie to the city: the work is there now (location or collection) or the artist was born there
    const inCity = new Set([p.qid]); await sparqlStream(`SELECT ?x WHERE { ?x wdt:P131* wd:${p.qid} }`, x => inCity.add(qid(x.x)));
    const list = Object.values(out).filter(o => o.types.some(t => art.has(t)) && (o.tier < 3 || o.a.some(a => one.has(a)) && [...o.near].some(n => inCity.has(n))))
      .map(({ stay, made, near, ...o }) => { if (o.y === null && o.b !== null) { o.y = o.b + 35; o.ya = 1; } return o; });
    writeJSON(f, list);
    const s = { t1: 0, t2: 0, t3: 0, dated: 0, c: {} };
    list.forEach(o => { s['t' + o.tier]++; if (o.y !== null) { s.dated++; const c = Math.floor(o.y / 100); s.c[c] = (s.c[c] || 0) + 1; } });
    summary[p.slug] = s; writeJSON(D + 'summary.json', summary);
    log(' ', list.length, 'works', JSON.stringify(s));
  }
  log('collect done');
})().catch(e => { log('crash', e); process.exit(1); });
