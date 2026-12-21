// Berlin, complete: all art that was influential in Berlin, through all its epochs (VPS only — never on a home PC).
//
// What counts (relations, best first):
//   made        the work was made in Berlin (P1071 location of creation within Berlin)
//   worked      by an artist who worked in Berlin (P937) while the dated stay covers the work's date
//               (undated stays: only if the work is in Berlin today or the artist was born there)
//   public      public art in the city (P131 within Berlin: monuments, sculpture, murals, the Wall)
//   collection  famous works kept in Berlin's museums (P195 / P276 within Berlin, with a Wikipedia article) —
//               made elsewhere, so they form their own track ("Berlin's museums"), not the city's timeline
// Each work also gets its movements (P135) and its artists' movements and groups (P135, P463: Berlin Secession,
// Die Brücke, Der Sturm, Dada, Novembergruppe …), used to tell overlapping styles apart.
//
// Steps (all resumable): collect → works.json; enrich → movements.json; then download (best known first,
// round-robin over epochs) → site/img/<hash>.webp + catalog.jsonl; build → epochs.json (rebuilt as downloads arrive).
// Licences as in ../download.js: PD, CC0, CC BY, CC BY-SA, and the artwork itself free in 70-year countries.
//   node berlin.js            (env: BUDGET_GB=4, MIN_FREE_GB=4, PACE_MS=5000)
const fs = require('fs'), crypto = require('crypto'), { execFileSync } = require('child_process');
const { patient, sleep, log, sparql, sparqlStream, qid, readJSON, writeJSON } = require('../common');
const D = __dirname + '/', RAW = D + 'imgraw/', IMG = D + 'site/img/', MAIN_IMG = D + '../site/img/';
fs.mkdirSync(RAW, { recursive: true }); fs.mkdirSync(IMG, { recursive: true });
const BERLIN = 'Q64';
const BUDGET = (+process.env.BUDGET_GB || 4) * 1e9, MIN_FREE = (+process.env.MIN_FREE_GB || 4) * 1e9;
const PACE = +process.env.PACE_MS || 5000, WIDTH = 1280;
const year = v => { const m = /^(-?)0*(\d+)-/.exec(v || ''); return m ? (m[1] ? -1 : 1) * +m[2] : null; };
const hash = f => crypto.createHash('md5').update(f).digest('hex').slice(0, 16);
const RANK = { made: 1, worked: 2, public: 2, collection: 4 };
let SIDE = {};   // work → 'east' | 'west' (1946–1989)

/* ---------------- the epochs of Berlin ----------------
   periods: one after another, every dated work has one. styles: overlap the periods and each other; a work joins a
   style when its own or its artist's movements / groups match and its date fits. Boards are ordered by the median
   year of their works, so overlapping styles come in the order they actually happened in Berlin. */
const PERIODS = [
  ['medieval', 'Medieval Berlin', 'Mittelalterliches Berlin', -9999, 1499],
  ['renaissance', 'Renaissance', 'Renaissance', 1500, 1639],
  ['baroque', 'Baroque', 'Barock', 1640, 1739],
  ['rococo', 'Frederician Rococo', 'Friderizianisches Rokoko', 1740, 1785],
  ['neoclassicism', 'Neoclassicism', 'Klassizismus', 1786, 1839],
  ['realism', 'Realism and Gründerzeit', 'Realismus und Gründerzeit', 1840, 1891],
  ['secession', 'Secession and Impressionism', 'Secession und Impressionismus', 1892, 1909],
  ['expressionism', 'Expressionism', 'Expressionismus', 1910, 1918],
  ['weimar-republic', 'Weimar Republic', 'Weimarer Republik', 1919, 1932],
  ['nazi-era', 'Nazi era and exile', 'NS-Zeit und Exil', 1933, 1945],
  ['divided-city', 'Divided city', 'Geteilte Stadt', 1946, 1989],   // when neither side is known
  ['east-berlin', 'East Berlin', 'Ost-Berlin', 1946, 1989],         // by the artist's citizenship (GDR) or where the work stands
  ['west-berlin', 'West Berlin', 'West-Berlin', 1946, 1989],
  ['reunified', 'Reunified Berlin', 'Wiedervereinigtes Berlin', 1990, 9999],
];
const STYLES = [   // [key, en, de, from, to, movement / group label pattern]
  ['romanticism', 'Romanticism', 'Romantik', 1795, 1850, /romantic|romantik/i],
  ['biedermeier', 'Biedermeier', 'Biedermeier', 1815, 1850, /biedermeier/i],
  ['berlin-secession', 'Berlin Secession', 'Berliner Secession', 1892, 1914, /secession|sezession|impressionis/i],
  ['die-brucke', 'Die Brücke', 'Die Brücke', 1905, 1914, /br(ü|u|ue)cke/i],
  ['der-sturm', 'Der Sturm', 'Der Sturm', 1910, 1932, /sturm|blaue reiter|blue rider|futuris|cubis/i],
  ['dada', 'Berlin Dada', 'Berliner Dada', 1916, 1924, /dada/i],
  ['new-objectivity', 'New Objectivity', 'Neue Sachlichkeit', 1919, 1933, /new objectivity|neue sachlichkeit|verism|magic realism|magischer realismus|novembergruppe/i],
  ['bauhaus', 'Bauhaus and Constructivism', 'Bauhaus und Konstruktivismus', 1919, 1933, /bauhaus|constructiv|konstruktiv|de stijl|suprematis/i],
  ['socialist-realism', 'East: Socialist Realism', 'Ost: Sozialistischer Realismus', 1945, 1990, /socialist realism|sozialistischer realismus/i],
  ['west-abstraction', 'West: Abstraction', 'West: Abstraktion', 1945, 1976, /informel|abstract|abstrakt|tachis|zero/i],
  ['neue-wilde', 'Neue Wilde', 'Neue Wilde', 1977, 1995, /neue wilde|junge wilde|neo-expressionis|neoexpressionis/i],
  ['street-art', 'Street art and the Wall', 'Street-Art und Mauerkunst', 1984, 9999, /street art|graffiti|urban art|mural/i],
];
// Berlin's museums: works made elsewhere, by when they were made
const MUSEUM = [
  ['m-antiquity', 'Museums: Antiquity', 'Museen: Antike', -9999, 499],
  ['m-middle-ages', 'Museums: Middle Ages', 'Museen: Mittelalter', 500, 1399],
  ['m-renaissance', 'Museums: Renaissance', 'Museen: Renaissance', 1400, 1599],
  ['m-baroque', 'Museums: Baroque', 'Museen: Barock', 1600, 1749],
  ['m-1750', 'Museums: 1750–1850', 'Museen: 1750–1850', 1750, 1850],
  ['m-1850', 'Museums: 1850–1914', 'Museen: 1850–1914', 1851, 1914],
  ['m-modern', 'Museums: Modern', 'Museen: Moderne', 1915, 9999],
];

/* ---------------- collect ---------------- */
const tail = `?w wdt:P18 ?img ; wdt:P31 ?t .
  OPTIONAL { ?w wdt:P571 ?d } OPTIONAL { ?w wikibase:sitelinks ?sl }
  OPTIONAL { ?w wdt:P170 ?a . OPTIONAL { ?a wdt:P569 ?b } OPTIONAL { ?a wdt:P570 ?death } }`;
const Q = {
  made: f => `SELECT ?w ?t ?img ?d ?a ?b ?death ?sl WHERE { ?loc wdt:P131* wd:${BERLIN} . ?w wdt:P1071 ?loc . ${tail} ${f} }`,
  worked: f => `SELECT ?w ?t ?img ?d ?a ?b ?death ?sl ?s ?e ?made WHERE { ?wl wdt:P131* wd:${BERLIN} . ?ar p:P937 ?st . ?st ps:P937 ?wl .
    OPTIONAL { ?st pq:P580 ?s } OPTIONAL { ?st pq:P582 ?e } ?w wdt:P170 ?ar . OPTIONAL { ?w wdt:P1071 ?made } ${tail} ${f} }`,
  public: f => `SELECT ?w ?t ?img ?d ?a ?b ?death ?sl WHERE { ?loc wdt:P131* wd:${BERLIN} . ?w wdt:P131 ?loc .
    FILTER NOT EXISTS { ?w wdt:P195 ?anyCollection } ${tail} ${f} }`,   // outdoors, not a museum piece
  collection: f => `SELECT ?w ?t ?img ?d ?a ?b ?death ?sl ?arr WHERE { ?col wdt:P131* wd:${BERLIN} .
    { ?w wdt:P195 ?col . OPTIONAL { ?w p:P195 ?cs . ?cs ps:P195 ?col . ?cs pq:P580 ?arr } } UNION { ?w wdt:P276 ?col }
    ?w wikibase:sitelinks ?sl . FILTER(?sl > 0) ${tail} ${f} }`,
};
const range = (a, b) => `FILTER(BOUND(?d) && YEAR(?d) >= ${a} && YEAR(?d) < ${b})`;
async function rows(make, onRow, a = -5000, b = 2100, depth = 0) {   // split by date on timeouts (as in ../collect.js)
  if (await sparqlStream(make(depth ? range(a, b) : ''), onRow)) return;
  if (!depth) {
    await sparqlStream(make('FILTER(!BOUND(?d))'), onRow);
    const parts = [[-5000, 0], [0, 1400], [1400, 1600], [1600, 1700], [1700, 1800], [1800, 1850], [1850, 1900], [1900, 1925], [1925, 1950], [1950, 1990], [1990, 2100]];
    for (const [x, y] of parts) await rows(make, onRow, x, y, 1);
    return;
  }
  if (b - a <= 2) { log('  gave up on', a, b); return; }
  const m = Math.floor((a + b) / 2);
  await rows(make, onRow, a, m, depth + 1); await rows(make, onRow, m, b, depth + 1);
}
async function collect(art) {
  const works = readJSON(D + 'works.json', null); if (works) return works;
  const raw = readJSON(D + 'collect-partial.json', {}), W = raw.works || {}, doneRel = new Set(raw.done || []);
  for (const rel of ['made', 'worked', 'public']) {
    if (doneRel.has(rel)) continue;
    log('collect', rel);
    let n = 0;
    const take = x => {
      const w = qid(x.w), t = qid(x.t);
      if (!art.has(t) && !W[w]) return;
      const o = W[w] || (W[w] = { q: w, img: decodeURIComponent(x.img.value.replace(/^.*\/Special:FilePath\//, '')).replace(/_/g, ' '), y: null, a: [], dd: null, b: null, sl: 0, types: [], rel: {}, stay: [] });
      if (!o.rel[rel]) { o.rel[rel] = 1; n++; }
      if (t && art.has(t) && !o.types.includes(t)) o.types.push(t);
      const y = year(x.d?.value); if (y !== null && (o.y === null || y < o.y)) o.y = y;
      const a = qid(x.a); if (a && /^Q\d+$/.test(a) && !o.a.includes(a)) o.a.push(a);
      const dd = year(x.death?.value); if (dd !== null) o.dd = Math.max(o.dd ?? dd, dd);
      const b = year(x.b?.value); if (b !== null && (o.b === null || b < o.b)) o.b = b;
      if (x.sl) o.sl = Math.max(o.sl, +x.sl.value);
      if (x.made) o.madeElsewhere = 1;
      if (x.arr) { const r = year(x.arr.value); if (r !== null) o.arrive = Math.min(o.arrive ?? r, r); }
      if (rel === 'worked' && (x.s || x.e)) { const st = [year(x.s?.value), year(x.e?.value)]; if (!o.stay.some(z => z[0] === st[0] && z[1] === st[1])) o.stay.push(st); }
    };
    await rows(Q[rel], take);
    doneRel.add(rel); writeJSON(D + 'collect-partial.json', { works: W, done: [...doneRel] });
    log(' ', rel, n, 'works; total', Object.keys(W).length);
  }
  // artists born in Berlin, and whose only work location is Berlin (for undated stays)
  const artists = [...new Set(Object.values(W).flatMap(o => o.a))], born = new Set(), only = new Set();
  for (let i = 0; i < artists.length; i += 250) {
    const v = artists.slice(i, i + 250).map(x => 'wd:' + x).join(' ');
    (await sparql(`SELECT DISTINCT ?a WHERE { VALUES ?a { ${v} } ?a wdt:P19 ?p . ?p wdt:P131* wd:${BERLIN} }`) || []).forEach(x => born.add(qid(x.a)));
    (await sparql(`SELECT ?a (COUNT(DISTINCT ?l) AS ?n) WHERE { VALUES ?a { ${v} } ?a wdt:P937 ?l } GROUP BY ?a`) || []).forEach(x => { if (+x.n.value === 1) only.add(qid(x.a)); });
  }
  // keep: made / public / collection as found; worked only within a dated stay, or undated with a tie to Berlin
  const out = [];
  for (const o of Object.values(W)) {
    if (o.rel.worked && !o.rel.made) {
      const dated = o.stay.filter(([s, e]) => s !== null || e !== null);
      const fits = dated.length ? o.y !== null && !o.madeElsewhere && dated.some(([s, e]) => (s ?? -9999) - 1 <= o.y && o.y <= (e ?? 9999) + 1)
        : !o.madeElsewhere && (o.rel.public || o.rel.collection || o.a.some(a => born.has(a) || only.has(a)));
      if (!fits) delete o.rel.worked;
    }
    if (!Object.keys(o.rel).length) continue;
    if (o.a.some(a => born.has(a))) o.born = 1;
    if (o.y === null && o.b !== null) { o.y = o.b + 35; o.ya = 1; }   // undated: the artist's middle years
    o.track = o.rel.made || o.rel.worked || o.rel.public ? 'city' : 'museum';
    o.tier = Math.min(...Object.keys(o.rel).map(r => RANK[r]));
    delete o.stay; delete o.madeElsewhere;
    out.push(o);
  }
  writeJSON(D + 'works.json', out); fs.rmSync(D + 'collect-partial.json', { force: true });
  log('collected', out.length, 'works:', out.filter(o => o.track === 'city').length, 'city,', out.filter(o => o.track === 'museum').length, 'museum');
  return out;
}

/* ---------------- Berlin's museums (own step: the big collections are found by their direct type only) ---------------- */
async function museums(works, art) {
  if (fs.existsSync(D + 'museums.done')) return works;
  const cols = new Set();
  for (const ct of ['Q33506', 'Q207694', 'Q17431399', 'Q2668072', 'Q1007870'])   // museum, art museum, national museum, collection, art gallery
    await sparqlStream(`SELECT DISTINCT ?col WHERE { ?col wdt:P31 wd:${ct} ; wdt:P131 ?p . ?p wdt:P131* wd:${BERLIN} }`, x => cols.add(qid(x.col)));
  log('museums and collections in Berlin:', cols.size);
  if (!cols.size) { log('no museums found — museum track skipped this time (retried on the next start)'); return works; }
  const byQ = Object.fromEntries(works.map(o => [o.q, o])), list = [...cols]; let added = 0;
  for (let i = 0; i < list.length; i += 6) {
    const v = list.slice(i, i + 6).map(c => 'wd:' + c).join(' ');
    const ok = await sparqlStream(`SELECT ?w ?t ?img ?d ?a ?b ?death ?sl ?arr WHERE { VALUES ?col { ${v} } ?w wdt:P195 ?col ; wikibase:sitelinks ?sl .
      FILTER(?sl > 0) OPTIONAL { ?w p:P195 ?cs . ?cs ps:P195 ?col . ?cs pq:P580 ?arr } ${tail} }`, x => {
      const w = qid(x.w), t = qid(x.t);
      if (!art.has(t) && !byQ[w]) return;
      let o = byQ[w];
      if (!o) { o = byQ[w] = { q: w, img: decodeURIComponent(x.img.value.replace(/^.*\/Special:FilePath\//, '')).replace(/_/g, ' '), y: null, a: [], dd: null, b: null, sl: 0, types: [], rel: {}, track: 'museum', tier: RANK.collection }; works.push(o); added++; }
      o.rel.collection = 1;
      if (t && art.has(t) && !o.types.includes(t)) o.types.push(t);
      const y = year(x.d?.value); if (y !== null && (o.y === null || o.ya || y < o.y)) { o.y = y; delete o.ya; }
      const a = qid(x.a); if (a && /^Q\d+$/.test(a) && !o.a.includes(a)) o.a.push(a);
      const dd = year(x.death?.value); if (dd !== null) o.dd = Math.max(o.dd ?? dd, dd);
      const b = year(x.b?.value); if (b !== null && (o.b === null || b < o.b)) o.b = b;
      if (x.sl) o.sl = Math.max(o.sl, +x.sl.value);
      if (x.arr) { const r = year(x.arr.value); if (r !== null) o.arrive = Math.min(o.arrive ?? r, r); }
    });
    if (!ok) log('  collections', i, '–', i + 6, 'failed');
  }
  for (const o of works) if (o.y === null && o.b !== null) { o.y = o.b + 35; o.ya = 1; }
  writeJSON(D + 'works.json', works); fs.writeFileSync(D + 'museums.done', new Date().toISOString());
  fs.rmSync(D + 'movements.json', { force: true });   // movements again, for the new works too
  log('museum works added:', added, '— total', works.length);
  return works;
}

/* ---------------- movements and groups ---------------- */
async function enrich(works) {
  const have = readJSON(D + 'movements.json', null); if (have) return have;
  const ids = [...new Set(works.flatMap(o => [o.q, ...o.a]))], of = {};
  for (let i = 0; i < ids.length; i += 250) {
    const v = ids.slice(i, i + 250).map(x => 'wd:' + x).join(' ');
    (await sparql(`SELECT ?x ?m WHERE { VALUES ?x { ${v} } { ?x wdt:P135 ?m } UNION { ?x wdt:P463 ?m } }`) || [])
      .forEach(r => { const x = qid(r.x), m = qid(r.m); (of[x] = of[x] || []).includes(m) || of[x].push(m); });
    if (i % 5000 === 0) log('  movements', i, '/', ids.length);
  }
  const mids = [...new Set(Object.values(of).flat())].filter(m => /^Q\d+$/.test(m)), label = {};
  for (let i = 0; i < mids.length; i += 50) {
    const r = await patient('https://www.wikidata.org/w/api.php?' + new URLSearchParams({ action: 'wbgetentities', format: 'json', ids: mids.slice(i, i + 50).join('|'), props: 'labels', languages: 'en|de' }));
    let j = {}; try { j = JSON.parse(await r.text()); } catch {}
    for (const [k, e] of Object.entries(j.entities || {})) label[k] = [e.labels?.en?.value, e.labels?.de?.value].filter(Boolean).join(' / ');
    await sleep(1000);
  }
  const m = { of, label }; writeJSON(D + 'movements.json', m);
  log('movements:', Object.keys(of).length, 'items,', mids.length, 'movements and groups');
  return m;
}

/* ---------------- East or West (1946–1989) ---------------- */
// the artist's citizenship (German Democratic Republic Q16957 / Federal Republic Q713750), else for public art the
// part of the city it stands in (Ortsteile; the district Mitte alone counts as East, its western Ortsteile as West)
const EAST = /^(Berlin-)?(Mitte|Friedrichshain|Prenzlauer Berg|Pankow|Weißensee|Lichtenberg|(Alt-|Neu-)?Hohenschönhausen|Marzahn|Hellersdorf|Marzahn-Hellersdorf|(Alt-)?Treptow|Köpenick|Treptow-Köpenick|Adlershof|Friedrichsfelde|Karlshorst|Rummelsburg|Buch|Niederschönhausen|Heinersdorf|Französisch Buchholz|Rosenthal|Wilhelmsruh|Blankenburg|Karow|Johannisthal|Baumschulenweg|Oberschöneweide|Niederschöneweide|Plänterwald|Grünau|Müggelheim|Rahnsdorf|Friedrichshagen|Biesdorf|Kaulsdorf|Mahlsdorf|Fennpfuhl|Malchow|Wartenberg|Falkenberg|Bohnsdorf|Altglienicke|Schmöckwitz)$/;
const WEST = /^(Berlin-)?(Kreuzberg|Moabit|Wedding|Gesundbrunnen|Tiergarten|Hansaviertel|Charlottenburg|Wilmersdorf|Charlottenburg-Wilmersdorf|Spandau|Steglitz|Zehlendorf|Steglitz-Zehlendorf|Tempelhof|Schöneberg|Tempelhof-Schöneberg|Neukölln|Reinickendorf|Dahlem|Grunewald|Wannsee|Westend|Halensee|Schmargendorf|Friedenau|Lichterfelde|Lankwitz|Mariendorf|Marienfelde|Lichtenrade|Britz|Buckow|Rudow|Gropiusstadt|Tegel|Frohnau|Hermsdorf|Wittenau|Märkisches Viertel|Siemensstadt|Haselhorst|Staaken|Kladow|Gatow|Nikolassee|Schlachtensee|Charlottenburg-Nord)$/;
async function sides(works) {
  const have = readJSON(D + 'sides.json', null); if (have) return have;
  const mid = works.filter(o => o.track === 'city' && o.y >= 1946 && o.y <= 1989), side = {}, citizen = {};
  const artists = [...new Set(mid.flatMap(o => o.a))];
  for (let i = 0; i < artists.length; i += 250) {
    const v = artists.slice(i, i + 250).map(x => 'wd:' + x).join(' ');
    (await sparql(`SELECT ?a ?c WHERE { VALUES ?a { ${v} } ?a wdt:P27 ?c FILTER(?c IN (wd:Q16957, wd:Q713750)) }`) || [])
      .forEach(r => { const a = qid(r.a); citizen[a] = (citizen[a] || '') + (qid(r.c) === 'Q16957' ? 'E' : 'W'); });
  }
  const pub = mid.filter(o => o.rel.public).map(o => o.q), place = {};
  for (let i = 0; i < pub.length; i += 200) {
    const v = pub.slice(i, i + 200).map(x => 'wd:' + x).join(' ');
    (await sparql(`SELECT ?w ?lab WHERE { VALUES ?w { ${v} } ?w wdt:P131 ?l . ?l wdt:P131* ?x . ?x rdfs:label ?lab FILTER(LANG(?lab) = "de") }`) || [])
      .forEach(r => (place[qid(r.w)] = place[qid(r.w)] || []).push(r.lab.value));
  }
  for (const o of mid) {
    const c = o.a.map(a => citizen[a] || '').join('');
    if (c.includes('E') && !c.includes('W')) side[o.q] = 'east';
    else if (c.includes('W') && !c.includes('E')) side[o.q] = 'west';
    else if (place[o.q]) { const l = place[o.q]; side[o.q] = l.some(x => WEST.test(x)) ? 'west' : l.some(x => EAST.test(x)) ? 'east' : undefined; }
    if (!side[o.q]) delete side[o.q];
  }
  writeJSON(D + 'sides.json', side);
  const n = Object.values(side); log('east / west:', n.filter(x => x === 'east').length, '/', n.filter(x => x === 'west').length, 'of', mid.length);
  return side;
}

/* ---------------- epochs: assign every work, order the boards ---------------- */
function assign(o, mv) {
  if (o.y === null) return null;
  if (o.track === 'museum') { const e = MUSEUM.find(e => o.y >= e[3] && o.y <= e[4]); return e && e[0]; }
  const own = (mv.of[o.q] || []).map(m => mv.label[m] || ''), theirs = o.a.flatMap(a => (mv.of[a] || []).map(m => mv.label[m] || ''));
  for (const names of [own, theirs]) {   // the work's own movement first, then its artist's
    const s = STYLES.find(s => o.y >= s[3] - 3 && o.y <= s[4] + 3 && names.some(n => s[5].test(n)));
    if (s) return s[0];
  }
  if (o.y >= 1946 && o.y <= 1989 && SIDE[o.q]) return SIDE[o.q] + '-berlin';
  const p = PERIODS.find(p => o.y >= p[3] && o.y <= p[4]); return p && p[0];
}
function build(works, mv, downloaded) {
  const groups = {};
  for (const o of works) { const k = assign(o, mv); if (k) (groups[k] = groups[k] || []).push(o); }
  const median = l => { const y = l.map(o => o.y).sort((a, b) => a - b); return y[Math.floor(y.length / 2)]; };
  const make = (track, list, kind) => list.filter(e => groups[e[0]]).map(e => {
    const l = groups[e[0]], dl = l.filter(o => downloaded.has(o.q));
    const top = {}; l.forEach(o => o.a.forEach(a => top[a] = (top[a] || 0) + o.sl + 1));
    return { key: e[0], en: e[1], de: e[2], kind, track, from: e[3], to: e[4], median: median(l), works: l.length, downloaded: dl.length,
      artists: Object.entries(top).sort((x, z) => z[1] - x[1]).slice(0, 8).map(x => x[0]),
      best: dl.sort((x, z) => z.sl - x.sl).slice(0, 40).map(o => o.q) };
  });
  const at = k => [...PERIODS, ...STYLES].findIndex(e => e[0] === k);
  const order = l => l.sort((x, z) => x.median - z.median || x.from - z.from || at(x.key) - at(z.key));
  const city = order([...make('city', PERIODS, 'period'), ...make('city', STYLES, 'style')]), museum = order(make('museum', MUSEUM, 'period'));
  writeJSON(D + 'epochs.json', { at: new Date().toISOString(), city, museum });
  return { city, museum, groups };
}

/* ---------------- download (as ../download.js) ---------------- */
const strip = h => (h || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
function licence(o, m) {
  const code = (m.License?.value || '').toLowerCase(), short = strip(m.LicenseShortName?.value);
  if (m.NonFree?.value === 'true' || /fair use|non-free/i.test(short)) return [false, 'non-free'];
  const pd = code === 'pd' || /^public domain/i.test(short), cc0 = code === 'cc0' || /^cc0/i.test(short);
  const cc = /^cc-by(-sa)?-\d/.test(code) || /^cc by(-sa)? \d/i.test(short);
  if (!pd && !cc0 && !cc) return [false, 'licence ' + (code || short || 'unknown')];
  if (o.dd !== null && o.dd > new Date().getFullYear() - 71) return [false, 'artist died ' + o.dd];
  if (pd && o.dd === null && !(o.y !== null && o.y <= 1900)) return [false, 'pd, artist death unknown, ' + (o.y ?? 'undated')];
  return [true, short || code];
}
const free = () => { try { return +execFileSync('df', ['-B1', '--output=avail', D]).toString().trim().split('\n').pop(); } catch { return Infinity; } };
const convert = () => { try { execFileSync('python3', ['-I', D + '../towebp-art.py', RAW, IMG], { stdio: 'inherit' }); } catch (e) { log('convert failed', e.message); } };
const append = (f, x) => fs.appendFileSync(D + f, JSON.stringify(x) + '\n');
const readLines = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean) : [];
const api = async (host, p) => { for (;;) { const r = await patient(`https://${host}/w/api.php?format=json&formatversion=2&` + new URLSearchParams(p)); try { return JSON.parse(await r.text()); } catch { await sleep(60e3); } } };
async function labels(ids) {
  const out = {};
  for (let i = 0; i < ids.length; i += 50) {
    const j = await api('www.wikidata.org', { action: 'wbgetentities', ids: ids.slice(i, i + 50).join('|'), props: 'labels', languages: 'en|de|fr|it|nl' });
    for (const [k, e] of Object.entries(j.entities || {})) { const l = e.labels || {}; out[k] = [(l.en || l.de || l.fr || l.it || l.nl || Object.values(l)[0] || {}).value || '', (l.de || {}).value || '']; }
    await sleep(1000);
  }
  return out;
}
const thumbOf = ii => ii.thumburl && (ii.thumburl.includes('/thumb/') || ii.width <= WIDTH) ? ii.thumburl : ii.url;

(async () => {
  const art = new Set(readJSON(D + '../types.json', []));
  if (!art.size) throw Error('../types.json missing');
  const works = await museums(await collect(art), art), mv = await enrich(works);
  SIDE = await sides(works);
  const catalog = readLines(D + 'catalog.jsonl'), done = new Set(catalog.map(x => x.q)), refused = new Set(readLines(D + 'rejected.jsonl').map(x => x.file));
  let bytes = fs.readdirSync(IMG).reduce((s, f) => s + fs.statSync(IMG + f).size, 0), got = 0;
  let plan = build(works, mv, done);
  log('epochs (city):', plan.city.map(e => `${e.key} ${e.works}`).join(', '));
  log('epochs (museum):', plan.museum.map(e => `${e.key} ${e.works}`).join(', '));
  // queue: round-robin over the city's epochs, best known first; one museum work for every three city works
  const queue = (keys) => keys.map(k => plan.groups[k].filter(o => !done.has(o.q) && !refused.has(o.img)).sort((x, z) => x.tier - z.tier || z.sl - x.sl || (x.ya || 0) - (z.ya || 0)));
  function* order() {
    const city = queue(plan.city.map(e => e.key)), museum = queue(plan.museum.map(e => e.key));
    let i = 0, j = 0;
    for (;;) {
      let any = false;
      for (let n = 0; n < 3; n++) { const l = city.filter(l => l.length); if (l.length) { any = true; yield l[i++ % l.length].shift(); } }
      const m = museum.filter(l => l.length); if (m.length) { any = true; yield m[j++ % m.length].shift(); }
      if (!any) return;
    }
  }
  const status = extra => writeJSON(D + 'status.json', { at: new Date().toISOString(), candidates: works.length, works: catalog.length + got,
    gb: +(bytes / 1e9).toFixed(2), freeGb: +(free() / 1e9).toFixed(1),
    epochs: plan.city.map(e => `${e.key} ${e.downloaded}/${e.works}`), museum: plan.museum.map(e => `${e.key} ${e.downloaded}/${e.works}`), ...extra });
  status({});
  const it = order(); let batches = 0;
  for (;;) {
    if (bytes >= BUDGET) { log('budget reached'); break; }
    if (free() < MIN_FREE) { log('disk nearly full — waiting 1 h'); status({ paused: 'disk' }); await sleep(3600e3); continue; }
    const batch = []; for (let n = it.next(); !n.done; n = batch.length < 25 ? it.next() : { done: true }) if (n.value) batch.push(n.value);
    if (!batch.length) { log('ALL DONE — every Berlin work is downloaded or refused'); break; }
    const files = [...new Set(batch.map(o => o.img))];
    const j = await api('commons.wikimedia.org', { action: 'query', prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: WIDTH,
      iiextmetadatafilter: 'License|LicenseShortName|LicenseUrl|Artist|Credit|NonFree|ObjectName', titles: files.map(f => 'File:' + f).join('|') });
    const info = {}, norm = {}; (j.query?.normalized || []).forEach(n => norm[n.to] = n.from);
    for (const p of j.query?.pages || []) info[(norm[p.title] || p.title).slice(5)] = p.imageinfo?.[0];
    const names = await labels([...new Set(batch.flatMap(o => [o.q, ...o.a]))]);
    for (const o of batch) {
      const ii = info[o.img];
      if (!ii) { append('rejected.jsonl', { file: o.img, q: o.q, why: 'missing on Commons' }); refused.add(o.img); continue; }
      const m = ii.extmetadata || {}, [ok, lic] = licence(o, m);
      if (!ok) { append('rejected.jsonl', { file: o.img, q: o.q, why: lic }); refused.add(o.img); continue; }
      if (!/^image\/(jpeg|png|tiff|webp|gif)/.test(ii.mime || '')) { append('rejected.jsonl', { file: o.img, q: o.q, why: 'mime ' + ii.mime }); refused.add(o.img); continue; }
      const h = hash(o.img);
      if (!fs.existsSync(IMG + h + '.webp')) {
        if (fs.existsSync(MAIN_IMG + h + '.webp')) fs.copyFileSync(MAIN_IMG + h + '.webp', IMG + h + '.webp');   // already in the main collection
        else {
          const r = await patient(thumbOf(ii));
          if (!r.ok) { log('failed', r.status, o.img); await sleep(PACE); continue; }
          fs.writeFileSync(RAW + h, Buffer.from(await r.arrayBuffer()));
          await sleep(PACE);
        }
      }
      const t = names[o.q] || [];
      append('catalog.jsonl', { q: o.q, file: o.img, hash: h, y: o.y, ya: o.ya || 0, track: o.track, rel: Object.keys(o.rel), born: o.born || 0, arrive: o.arrive ?? null,
        epoch: assign(o, mv), types: o.types, mov: [...(mv.of[o.q] || []), ...o.a.flatMap(a => mv.of[a] || [])].map(x => mv.label[x]).filter(Boolean).slice(0, 6),
        title: t[0] || strip(m.ObjectName?.value).replace(/\s*(title|label) QS:.*$/, ''), title_de: t[1] || '',
        artists: o.a.map(a => ({ q: a, name: (names[a] || [])[0] || '' })), died: o.dd,
        lic, licUrl: m.LicenseUrl?.value || '', author: strip(m.Artist?.value).slice(0, 300), credit: strip(m.Credit?.value).slice(0, 300),
        w: ii.width, h: ii.height, sl: o.sl });
      done.add(o.q); got++;
    }
    convert();
    for (const f of fs.readdirSync(RAW)) { if (!fs.existsSync(IMG + f + '.webp')) log('could not convert', f); fs.unlinkSync(RAW + f); }
    bytes = fs.readdirSync(IMG).reduce((s, f) => s + fs.statSync(IMG + f).size, 0);
    if (++batches % 8 === 0) plan = { ...build(works, mv, done), groups: plan.groups };
    status({});
    log('downloaded', catalog.length + got, '|', (bytes / 1e9).toFixed(2), 'GB');
  }
  convert(); plan = { ...build(works, mv, done), groups: plan.groups }; status({ finished: true }); log('stopped');
})().catch(e => { log('crash', e); process.exit(1); });
