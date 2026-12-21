// All Wikipedia articles that use each picture shown on the Time Machine (pictures without an article of their own).
// Like v2/articles.js, but keeps EVERY usage (main namespace, every language's Wikipedia), so v2/links-score.js can pick
// the article that fits the picture instead of the first one. Commons prop=globalusage, 50 files per request, 1 request/s,
// waits out refusals; resumable (saved after every batch).
// Output: v2/articles-all.json  { "<File:name>": [["fr", "Title"], ["en", "Title"], ...] }   (at most 300 usages per picture)
//   node v2/articles-all.js ~/timeline/time-and-place.html
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'articles-all.json');
const UA = { headers: { 'User-Agent': 'time-and-place-build/1.0 (personal project)' } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(0, 19).replace('T', ' '), ...a);
const h = fs.readFileSync(process.argv[2], 'utf8'), i = h.indexOf('const PICTURES = ') + 17;
const P = JSON.parse(h.slice(i, h.indexOf(';\n', i)));
const has = new Map();
for (const b in P) for (const k in P[b]) for (const s of P[b][k]) { const [f, a] = s.split('|'); if (!has.has(f) || a) has.set(f, !!a); }
const out = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const todo = [...has].filter(([f, a]) => !a && !(f in out)).map(([f]) => f);
log('pictures:', has.size, '| with an article of their own:', [...has.values()].filter(Boolean).length, '| to look up:', todo.length);
let backoff = 60e3;
async function get(u) {
  for (;;) {
    let r = null; try { r = await fetch(u, { ...UA, signal: AbortSignal.timeout(60000) }); } catch { r = null; }
    if (r && r.ok) { backoff = 60e3; try { return await r.json(); } catch {} }
    else if (r && r.status < 500 && r.status !== 429) { log('HTTP', r.status, 'skipping batch'); return null; }
    const ra = r && +r.headers.get('retry-after'); const wait = Math.max(backoff, (ra || 0) * 1000);
    log(`refused (${r ? r.status : 'network'}) — waiting ${Math.round(wait / 60e3)} min`); await sleep(wait); backoff = Math.min(backoff * 2, 3600e3);
  }
}
(async () => {
  for (let k = 0; k < todo.length; k += 50) {
    const batch = todo.slice(k, k + 50), use = {}; batch.forEach(f => use[f] = []);
    let cont = {}, ok = true;
    for (;;) {
      const q = new URLSearchParams({ action: 'query', format: 'json', prop: 'globalusage', gunamespace: '0', gulimit: 'max', titles: batch.join('|'), ...cont });
      const j = await get('https://commons.wikimedia.org/w/api.php?' + q); if (!j) { ok = false; break; }
      const norm = {}; (j.query?.normalized || []).forEach(n => norm[n.to] = n.from);
      for (const p of Object.values(j.query?.pages || {})) {
        const f = norm[p.title] || p.title; if (!use[f]) continue;
        for (const g of p.globalusage || []) if (/^[a-z-]+\.wikipedia\.org$/.test(g.wiki) && use[f].length < 300) use[f].push([g.wiki.split('.')[0], g.title.replace(/_/g, ' ')]);
      }
      if (!j.continue) break; cont = j.continue; await sleep(1000);
    }
    if (ok) for (const f of batch) out[f] = use[f];
    fs.writeFileSync(OUT, JSON.stringify(out));
    if ((k / 50) % 20 === 0) log(`${Math.min(k + 50, todo.length)}/${todo.length} looked up; pictures with usages: ${Object.values(out).filter(v => v.length).length}`);
    await sleep(1000);
  }
  const v = Object.values(out);
  log(`ALL DONE: ${v.filter(x => x.length).length} of ${v.length} pictures are used in Wikipedia articles (${v.reduce((s, x) => s + x.length, 0)} usages)`);
})().catch(e => { log('crash', e); process.exit(1); });
