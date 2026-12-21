// resolves picks.js + other.js into the PICTURES object and writes the final page
const fs = require('fs');
// every request gets a time limit (a stalled connection otherwise blocks the build forever); callers already retry
// ... and waits out Wikimedia rate limits (429/5xx: Retry-After or 30 s doubling to 15 min, up to 3 h) instead of failing,
// so a rate-limit burst can never end up in the licence/caption caches as "file missing"
{ const f0 = globalThis.fetch; globalThis.fetch = async (u, o = {}) => { let wait = 30000, waited = 0; for (let t = 0; ; t++) { let r; try { r = await f0(u, { ...o, signal: AbortSignal.timeout(60000) }); } catch (e) { if (t >= 4) throw e; await new Promise(r => setTimeout(r, 10000 * (t + 1))); continue; } if (r.status !== 429 && r.status < 500) return r; if (waited > 3 * 3600e3) throw new Error('rate limited for 3 h: ' + u); const w = Math.max(wait, (+r.headers.get('retry-after') || 0) * 1000); console.error(new Date().toISOString().slice(11, 19), 'HTTP', r.status, '- waiting', Math.round(w / 1000), 's'); await new Promise(r => setTimeout(r, w)); waited += w; wait = Math.min(wait * 2, 900000); } }; }
const T = __dirname + '/';
const P = require(T + 'picks.js');
const OTHER = Object.assign(new Function(fs.readFileSync(T + 'other.js', 'utf8') + ';return OTHER')(), new Function(fs.readFileSync(T + 'other2.js', 'utf8') + ';return OTHER2')());
const cnew = JSON.parse(fs.readFileSync(T + 'cnew.json', 'utf8'));
const rn = Object.keys(cnew).flatMap(k => cnew[k].slice(0, 4));
const call = JSON.parse(fs.readFileSync(T + 'call.json', 'utf8'));
const gap = Object.values(JSON.parse(fs.readFileSync(T + 'cgap.json', 'utf8'))).flat();
const pools = {};
const pool = name => pools[name] || (pools[name] = JSON.parse(fs.readFileSync(T + name + '/list.json', 'utf8')));
function resolve(ref) {
  if (ref.startsWith('File:')) return ref;
  const m = ref.match(/^([\w-]+):(.+)$/);
  if (!m) return ref;                                         // Wikipedia title
  const [, src, rest] = m;
  if (src === 'call') { const i = rest.lastIndexOf('.'); const f = (call[rest.slice(0, i)] || [])[+rest.slice(i + 1)]; if (!f) throw ref; return f; }
  if (src === 'rn') { const f = rn[+rest]; if (!f) throw ref; return f; }
  if (src === 'gap') { const f = gap[+rest]; if (!f) throw ref; return f; }
  if (src === 'sall') {
    // sall labels were rewritten; rebuild from the street pools in the same order
    const order = ['s-paris-1966','s-london-1900','s-london-1925','s-london-1966','s-new-york-1925','s-new-york-1966','s-berlin-1900','s-berlin-1966','s-vienna-1900','s-vienna-1925','s-vienna-1966'];
    const all = order.flatMap(d => pool(d).map(x => x[1]));
    const f = all[+rest]; if (!f) throw ref; return f;
  }
  const f = (pool(src)[+rest] || [])[1]; if (!f) throw ref; return f;
}
const out = {};
for (const per of new Set([...Object.keys(P), ...Object.keys(OTHER)])) {
  out[per] = {};
  for (const [k, list] of Object.entries(OTHER[per] || {})) out[per][k] = list;
  for (const [k, list] of Object.entries(P[per] || {})) out[per][k] = list.map(resolve);
}
require(T + 'v2/overrides.js')(out);
// keep only the slots the template knows about
const SLOTS = ['people', 'street', 'building', 'canvas', 'interior', 'book', 'famous'];
for (const per in out) for (const k in out[per]) if (!SLOTS.includes(k) || !out[per][k].length) delete out[per][k];
// bake Wikipedia lead images in as file names ("File:name|Article title"), so the page needs no API calls
(async () => {
const titles = [...new Set(Object.values(out).flatMap(o => Object.values(o).flat()).filter(t => !t.startsWith('File:')))];
const UA = { headers: { 'User-Agent': 'time-and-place-build/1.0 (personal project)' } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const LC = T + 'v2/lead-cache.json', lead = fs.existsSync(LC) ? JSON.parse(fs.readFileSync(LC, 'utf8')) : {};
const todo = titles.filter(t => !lead[t]);
for (let i = 0; i < todo.length; i += 50) {
  const b = todo.slice(i, i + 50);
  const u = 'https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=name&redirects=1&format=json&titles=' + encodeURIComponent(b.join('|'));
  let j; for (let t = 0; t < 6; t++) { const tx = await (await fetch(u, UA)).text(); try { j = JSON.parse(tx); break; } catch { await sleep(15000); } }
  const al = {}; [...(j.query.normalized || []), ...(j.query.redirects || [])].forEach(n => al[n.from] = n.to);
  const pg = {}; Object.values(j.query.pages).forEach(p => pg[p.title] = p);
  b.forEach(t => { const p = pg[al[al[t]] || al[t] || t]; lead[t] = p && p.pageimage; });
  await sleep(1500);
}
fs.writeFileSync(LC, JSON.stringify(lead));
const missing = titles.filter(t => !lead[t]); if (missing.length) console.log('NO IMAGE:', missing.join(', '));
for (const per in out) for (const k in out[per]) out[per][k] = out[per][k].map(t => t.startsWith('File:') ? t : lead[t] ? 'File:' + lead[t].replace(/_/g, ' ') + '|' + t : null).filter(Boolean);
for (const per in out) for (const k in out[per]) if (k !== 'famous') out[per][k] = out[per][k].filter(f => !require(T + 'v2/overrides.js').DROP.test(f));
for (const per in out) for (const k in out[per]) if (!out[per][k].length) delete out[per][k];
fs.writeFileSync(T + 'pictures.json', JSON.stringify(out, null, 1));
// boards: decade slugs (paris-1925 -> paris-1920s), hand-made styles, and only boards that have enough to show
const REN = { '1900': '1900s', '1925': '1920s', '1966': '1960s' };
for (const k of Object.keys(out)) { const m = k.match(/^(.*)-(1900|1925|1966)$/); if (m) { out[m[1] + '-' + REN[m[2]]] = out[k]; delete out[k]; } }
// pictures chosen by the fill agents (v2/fill/<slug>.json) — they replace whole piles
const SL = ['people', 'street', 'building', 'canvas', 'interior', 'book', 'famous'];
for (const f of fs.readdirSync(T + 'v2/fill').filter(f => f.endsWith('.json'))) {
  let j; try { j = JSON.parse(fs.readFileSync(T + 'v2/fill/' + f, 'utf8')); } catch (e) { console.log('BAD JSON', f); continue; }
  const k = f.slice(0, -5); out[k] = out[k] || {};
  for (const sl of SL) if (Array.isArray(j[sl]) && j[sl].length) out[k][sl] = [...new Set(j[sl].filter(x => typeof x === 'string' && x.startsWith('File:')))].slice(0, 3);
}
// the same file never appears in two piles of one board (design rule): keep it in its first pile only
for (const k in out) {
  const seen = new Set();
  for (const sl of SL) if (Array.isArray(out[k][sl])) {
    out[k][sl] = out[k][sl].filter(x => { if (typeof x !== 'string') return true; const f = x.split('|')[0]; if (seen.has(f)) return false; seen.add(f); return true; });
    if (!out[k][sl].length) delete out[k][sl];
  }
}
// licences: keep only pictures we may reuse; the rest is listed in v2/removed.txt
const LIC = await require(T + 'v2/license.js').check(out, T);
for (const [r, l] of Object.entries(LIC.dropped)) console.log('removed (' + r + '):', l.length);
fs.writeFileSync(T + 'v2/removed.txt', Object.entries(LIC.dropped).map(([r, l]) => '## ' + r + '\n' + l.join('\n')).join('\n\n'));
fs.writeFileSync(T + 'v2/coverage.json', JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, o]) => [k, Object.fromEntries(Object.entries(o).map(([s2, l]) => [s2, Math.min(3, l.length)]))]))));
const bslug = b => (b.place + '-' + b.year).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const hand = JSON.parse(fs.readFileSync(T + 'v2/hand.json', 'utf8'));
const MIN = 5;
const boards = require(T + 'v2/boards.js').map(b => Object.assign({}, b, hand[b.place + '|' + b.year] || {}))
  .filter(b => Object.values(out[bslug(b)] || {}).flat().length >= MIN);
console.log('boards shown:', boards.length, 'of', require(T + 'v2/boards.js').length);
// captions in English and German (cached): article → German article title via langlinks; plain files → Commons captions
const CC = T + 'v2/caption-cache.json', cap = fs.existsSync(CC) ? JSON.parse(fs.readFileSync(CC, 'utf8')) : {};
{
  const all = [...new Set(Object.values(out).flatMap(o => Object.values(o).flat()))].filter(x => typeof x === 'string');
  const arts = [...new Set(all.map(x => x.split('|')[1]).filter(Boolean))].filter(t => !(('a:' + t) in cap));
  for (let i = 0; i < arts.length; i += 50) {
    const b = arts.slice(i, i + 50);
    const u = 'https://en.wikipedia.org/w/api.php?format=json&action=query&prop=langlinks&lllang=de&lllimit=max&redirects=1&titles=' + encodeURIComponent(b.join('|'));
    let j; for (let t = 0; t < 6; t++) { const r = await fetch(u, UA); if (r.status === 429) { await sleep(15000); continue; } try { j = JSON.parse(await r.text()); break; } catch { await sleep(10000); } }
    const al = {}; [...(j?.query?.normalized || []), ...(j?.query?.redirects || [])].forEach(n => al[n.from] = n.to);
    const pg = {}; Object.values(j?.query?.pages || {}).forEach(x => pg[x.title] = x);
    b.forEach(t => { const x = pg[al[al[t]] || al[t] || t]; cap['a:' + t] = (x && x.langlinks && x.langlinks[0] && x.langlinks[0]['*']) || ''; });
    await sleep(1200);
  }
  const files = [...new Set(all.filter(x => !x.includes('|')).map(x => x.slice(5)))].filter(f => !(('f:' + f) in cap));
  for (let i = 0; i < files.length; i += 50) {
    const b = files.slice(i, i + 50);
    const u = 'https://commons.wikimedia.org/w/api.php?format=json&action=query&prop=info&titles=' + encodeURIComponent(b.map(f => 'File:' + f).join('|'));
    let j; for (let t = 0; t < 6; t++) { const r = await fetch(u, UA); if (r.status === 429) { await sleep(15000); continue; } try { j = JSON.parse(await r.text()); break; } catch { await sleep(10000); } }
    const norm = {}; (j?.query?.normalized || []).forEach(n => norm[n.to] = n.from);
    const ids = {}; Object.values(j?.query?.pages || {}).forEach(x => { if (x.pageid) ids['M' + x.pageid] = (norm[x.title] || x.title).slice(5); });
    b.forEach(f => cap['f:' + f] = {});
    const mids = Object.keys(ids);
    if (mids.length) {
      const u2 = 'https://commons.wikimedia.org/w/api.php?format=json&action=wbgetentities&props=labels&languages=en|de&ids=' + mids.join('|');
      let k; for (let t = 0; t < 6; t++) { const r = await fetch(u2, UA); if (r.status === 429) { await sleep(15000); continue; } try { k = JSON.parse(await r.text()); break; } catch { await sleep(10000); } }
      for (const [m, e] of Object.entries(k?.entities || {})) { const L = e.labels || {}; cap['f:' + ids[m]] = { en: L.en ? L.en.value : '', de: L.de ? L.de.value : '' }; }
    }
    await sleep(1200);
  }
  fs.writeFileSync(CC, JSON.stringify(cap));
}
const CAPS = {};
for (const x of new Set(Object.values(out).flatMap(o => Object.values(o).flat()))) {
  if (typeof x !== 'string') continue;
  const [f, a] = [x.split('|')[0].slice(5), x.split('|')[1]];
  if (a) { if (cap['a:' + a]) CAPS[f] = { deA: cap['a:' + a] }; }
  else { const c = cap['f:' + f] || {}; if (c.en || c.de) CAPS[f] = { en: c.en || undefined, de: c.de || undefined }; }
}
console.log('captions: German articles', Object.values(CAPS).filter(c => c.deA).length, '· Commons captions', Object.values(CAPS).filter(c => c.en || c.de).length);
// pictures served from the site's own img/ folder when downloaded (v2/localimg.js), Wikimedia otherwise
const crypto = require('crypto'), SITE = require('path').dirname(process.argv[2]);
const used = [...new Set(boards.flatMap(b => Object.values(out[bslug(b)] || {}).flatMap(l => l.slice(0, 3))).map(x => x.split('|')[0].slice(5)))];
fs.writeFileSync(T + 'v2/used-files.json', JSON.stringify(used));
const LOCAL = {}; let nLocal = 0;
for (const f of used) { const h = crypto.createHash('md5').update(f).digest('hex').slice(0, 16); if (fs.existsSync(SITE + '/img/' + h + '.webp')) { LOCAL[f] = h; nLocal++; } }
console.log('local pictures:', nLocal, 'of', used.length);
// languages: translated titles and city names, captions per language (site/captions/), Wikimedia thumbnail addresses
const I18 = require(T + 'v2/i18n-build.js'), I18N = I18.i18n(boards);
console.log('captions per language:', JSON.stringify(await I18.captions(out, SITE, LOCAL)));
const THUMBS = await I18.thumbs(used.filter(f => !LOCAL[f]));
console.log('thumbnail addresses:', Object.keys(THUMBS).length);
const html = fs.readFileSync(T + 'template.html', 'utf8').replace('__PICTURES__', JSON.stringify(out, null, 1))
  .replace('__CAPTIONS__', '{}').replace('__I18N__', JSON.stringify(I18N)).replace('__THUMBS__', JSON.stringify(THUMBS)).replace('__LOCAL__', JSON.stringify(LOCAL)).replace('__TZ__', fs.readFileSync(T + 'v2/tz.json', 'utf8')).replace('__LAND__', fs.readFileSync(T + 'v2/land-50m-s.path', 'utf8')).replace('__PERIODS__', JSON.stringify(boards, null, 1).replace(/"colors": \{\s*"paper"/g, '"colors": { "paper"'));
fs.writeFileSync(process.argv[2], html);
console.log('credits page:', require(T + 'v2/license.js').credits(boards, out, LIC.info, require('path').dirname(process.argv[2]) + '/credits.html', bslug), 'pictures');
for (const per in out) console.log(per.padEnd(20), SLOTS.map(k => (out[per][k] || []).length).join(' '));
})();
