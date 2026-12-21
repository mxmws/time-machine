// Languages, captions and thumbnail addresses for the page.
//   captions(out, site, local): writes <site>/captions/<lang>.json = { a: { English article: article in that language }, c: { file: Commons caption },
//     w: { picture key: Wikipedia article in that language that uses the picture } } and in en.json also
//     x: { picture key: "xx:Article" } (another language's article, for pictures with none in English; best score)
//     (articles: v2/links.json, made by v2/links-score.js from v2/articles-all.json — only articles that fit the picture)
//   picture key = the first 10 characters of the picture's self-hosted name (md5), or the file name if it is not self-hosted
//   thumbs(files): { file: host + path of a thumbnail, "Wpx-" where the width can be chosen (500 or 960) }
//   i18n(boards): adds board.tr = { lang: title } and returns { cities: { name: { lang: name } } }   (from v2/i18n/titles.json)
const fs = require('fs'), path = require('path');
const T = __dirname + '/', UA = { headers: { 'User-Agent': 'time-and-place-build/1.0 (personal project)' } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const LANGS = ['de', 'zh', 'hi', 'es', 'fr', 'ar', 'bn', 'pt', 'ru', 'ur'];
async function get(u) {
  for (let t = 0; t < 6; t++) {
    try { const r = await fetch(u, UA); if (r.status === 429 || r.status >= 500) { await sleep(15000 * (t + 1)); continue; } return JSON.parse(await r.text()); }
    catch { await sleep(8000); }
  }
  throw new Error('request failed 6 times: ' + u.slice(0, 120));
}
const load = (f, d) => fs.existsSync(T + f) ? JSON.parse(fs.readFileSync(T + f, 'utf8')) : d;

async function captions(out, site, local = {}) {
  const CF = 'caption-cache2.json', cache = load(CF, { a: {}, c: {} });
  const all = [...new Set(Object.values(out).flatMap(o => Object.values(o).flat()))].filter(x => typeof x === 'string');
  const arts = [...new Set(all.map(x => x.split('|')[1]).filter(Boolean))];
  // article titles in every language (one request per language per 50 articles)
  const todo = arts.filter(a => !cache.a[a]);
  for (let i = 0; i < todo.length; i += 50) {
    const b = todo.slice(i, i + 50), got = Object.fromEntries(b.map(a => [a, {}]));
    for (const l of LANGS) {
      const j = await get('https://en.wikipedia.org/w/api.php?format=json&action=query&prop=langlinks&lllimit=max&redirects=1&lllang=' + l + '&titles=' + encodeURIComponent(b.join('|')));
      const al = {}; [...(j.query?.normalized || []), ...(j.query?.redirects || [])].forEach(n => al[n.from] = n.to);
      const pg = {}; Object.values(j.query?.pages || {}).forEach(x => pg[x.title] = x);
      b.forEach(a => { const x = pg[al[al[a]] || al[a] || a]; const ll = x && x.langlinks && x.langlinks[0]; if (ll) got[a][l] = ll['*']; });
      await sleep(700);
    }
    Object.assign(cache.a, got);
    fs.writeFileSync(T + CF, JSON.stringify(cache));
  }
  // Commons captions of plain files (no article) in all languages
  const files = [...new Set(all.filter(x => !x.includes('|')).map(x => x.slice(5)))].filter(f => !cache.c[f]);
  for (let i = 0; i < files.length; i += 50) {
    const b = files.slice(i, i + 50);
    const j = await get('https://commons.wikimedia.org/w/api.php?format=json&action=query&prop=info&titles=' + encodeURIComponent(b.map(f => 'File:' + f).join('|')));
    const norm = {}; (j.query?.normalized || []).forEach(n => norm[n.to] = n.from);
    const ids = {}; Object.values(j.query?.pages || {}).forEach(x => { if (x.pageid) ids['M' + x.pageid] = (norm[x.title] || x.title).slice(5); });
    b.forEach(f => cache.c[f] = {});
    if (Object.keys(ids).length) {
      const k = await get('https://commons.wikimedia.org/w/api.php?format=json&action=wbgetentities&props=labels&languages=en|' + LANGS.join('|') + '&ids=' + Object.keys(ids).join('|'));
      for (const [m, e] of Object.entries(k.entities || {})) { const L = e.labels || {}; cache.c[ids[m]] = Object.fromEntries(Object.entries(L).map(([l, v]) => [l, v.value])); }
    }
    await sleep(700);
    fs.writeFileSync(T + CF, JSON.stringify(cache));
  }
  fs.mkdirSync(site + '/captions', { recursive: true });
  const used = new Set(all.map(x => x.split('|')[0].slice(5))), usedA = new Set(arts);
  // Wikipedia articles that use a picture and fit it (v2/links.json from v2/links-score.js: { file: { lang: [title, score] } },
  // only articles above the threshold), for pictures without an article of their own
  const ART = Object.fromEntries(Object.entries(load('links.json', {})).map(([f, o]) => [f, Object.fromEntries(Object.entries(o).map(([l, v]) => [l, v[0]]))]));
  const SCORE = load('links.json', {}), key = f => local[f] ? local[f].slice(0, 10) : f, plain = [...used].filter(f => ART['File:' + f]);
  const keys = new Map(); for (const f of plain) { const k = key(f); if (keys.has(k) && keys.get(k) !== f) throw new Error('picture key collision: ' + k); keys.set(k, f); }
  const stats = {};
  for (const l of ['en', ...LANGS]) {
    const o = { a: {}, c: {}, w: {} };
    for (const f of plain) { const t = ART['File:' + f][l]; if (t) o.w[key(f)] = t; }
    if (l === 'en') { o.x = {};
      for (const f of plain) { const r = ART['File:' + f]; if (r.en) continue; // another language: the best-scoring one (site languages first on a tie)
        const l2 = Object.keys(r).sort((a, b) => SCORE['File:' + f][b][1] - SCORE['File:' + f][a][1] || (LANGS.includes(b) - LANGS.includes(a)))[0];
        const t = l2 ? [l2, r[l2]] : null; if (t) o.x[key(f)] = t[0] + ':' + t[1]; } }
    if (l !== 'en') for (const a of usedA) if (cache.a[a] && cache.a[a][l]) o.a[a] = cache.a[a][l];
    for (const f of used) if (cache.c[f] && cache.c[f][l]) o.c[f] = String(cache.c[f][l]).replace(/\s*[(<\[]?(mailto:)?[\w.%+-]+@[\w-]+(\.[\w-]+)*\.[a-z]{2,}\b[)>\]]?/gi, '');  // no e-mail addresses on the site
    fs.writeFileSync(`${site}/captions/${l}.json`, JSON.stringify(o));
    stats[l] = Object.keys(o.a).length + Object.keys(o.c).length + Object.keys(o.w).length + Object.keys(o.x || {}).length;
  }
  return stats;
}

async function thumbs(files) {
  const CF = 'thumb-cache.json', cache = load(CF, {});
  const todo = files.filter(f => !(f in cache));
  for (let i = 0; i < todo.length; i += 40) {
    const b = todo.slice(i, i + 40);
    const j = await get('https://en.wikipedia.org/w/api.php?format=json&action=query&prop=imageinfo&iiprop=url|size&iiurlwidth=500&titles=' + encodeURIComponent(b.map(f => 'File:' + f).join('|')));
    const norm = {}; (j.query?.normalized || []).forEach(n => norm[n.to] = n.from);
    b.forEach(f => cache[f] = '');
    for (const p of Object.values(j.query?.pages || {})) {
      const f = (norm[p.title] || p.title).slice(5), ii = p.imageinfo && p.imageinfo[0]; if (!ii) continue;
      const u = (ii.thumburl || ii.url || '').replace(/^https:\/\//, '');   // host + path (thumb.wikimedia.org or upload.wikimedia.org)
      // width choosable only when the original is big enough for the 960 px version
      cache[f] = ii.width >= 960 && u.includes('/500px-') ? u.replace('/500px-', '/Wpx-') : u;
    }
    fs.writeFileSync(T + CF, JSON.stringify(cache));
    await sleep(800);
  }
  return Object.fromEntries(files.filter(f => cache[f]).map(f => [f, cache[f]]));
}

function i18n(boards) {
  const tr = load('i18n/titles.json', { titles: {}, cities: {} });
  for (const b of boards) if (tr.titles[b.title]) b.tr = tr.titles[b.title];
  return { cities: tr.cities || {} };
}
module.exports = { captions, thumbs, i18n };
