// Patient art downloader (VPS only). Reads the curated cities.json and lists/<slug>.json, then downloads the works
// round-robin over cities and eras (best known first), checks every file's licence on Commons, converts to WebP and
// records everything in catalog.jsonl. Resumable; waits out rate limits; stops at the disk budget.
//   node download.js            (env: BUDGET_GB=9, MIN_FREE_GB=4, PACE_MS=5000)
const fs = require('fs'), crypto = require('crypto'), { execFileSync } = require('child_process');
const { patient, sleep, log, readJSON, writeJSON } = require('./common');
const D = __dirname + '/', RAW = D + 'imgraw/', IMG = D + 'site/img/';
fs.mkdirSync(RAW, { recursive: true }); fs.mkdirSync(IMG, { recursive: true });
const BUDGET = (+process.env.BUDGET_GB || 9) * 1e9, MIN_FREE = (+process.env.MIN_FREE_GB || 4) * 1e9;
const PACE = +process.env.PACE_MS || 5000, WIDTH = 1280;
const hash = f => crypto.createHash('md5').update(f).digest('hex').slice(0, 16);

// ---- what to fetch: curated cities, each list sorted best first, interleaved by era ----
const cities = readJSON(D + 'cities.json', []).filter(c => c.on !== false);
const era = y => y === null ? 'undated' : y < 0 ? 'bc' + Math.floor(-y / 500) : y < 1400 ? 'c' + Math.floor(y / 100)
  : y < 1700 ? 'h' + Math.floor(y / 50) * 50 : y < 1900 ? 'q' + Math.floor(y / 25) * 25 : 'd' + Math.floor(y / 10) * 10;
const seen = new Set(), done = new Set(), refused = new Set();
const readLines = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean) : [];
const catalog = readLines(D + 'catalog.jsonl'); catalog.forEach(x => done.add(x.city + '|' + x.q));
readLines(D + 'rejected.jsonl').forEach(x => refused.add(x.file));
const perCity = {}; catalog.forEach(x => perCity[x.city] = (perCity[x.city] || 0) + 1);
let bytes = fs.readdirSync(IMG).reduce((s, f) => s + fs.statSync(IMG + f).size, 0);

const queues = cities.map(c => {
  const list = readJSON(D + 'lists/' + c.slug + '.json', []).filter(o => (c.from == null || (o.y ?? -1e9) >= c.from) && (c.to == null || (o.y ?? 1e9) < c.to));
  const byEra = {};
  for (const o of list) (byEra[era(o.y)] = byEra[era(o.y)] || []).push(o);
  for (const k in byEra) byEra[k].sort((a, b) => a.tier - b.tier || b.sl - a.sl || (a.ya || 0) - (b.ya || 0));
  return { c, eras: Object.values(byEra).filter(l => l.length), i: 0, cap: c.cap || 2000 };
});
function* order() {   // one work per city per turn, rotating through that city's eras
  for (;;) {
    let any = false;
    for (const q of queues) {
      if ((perCity[q.c.slug] || 0) + (q.given || 0) >= q.cap) continue;
      for (let tries = 0; tries < q.eras.length; tries++) {
        const l = q.eras[q.i++ % q.eras.length];
        const o = l.shift(); if (!o) continue;
        any = true;
        if (done.has(q.c.slug + '|' + o.q) || refused.has(o.img)) break;
        q.given = (q.given || 0) + 1; yield { ...o, city: q.c.slug }; break;
      }
      q.eras = q.eras.filter(l => l.length);
    }
    if (!any) return;
  }
}

// ---- licence: freely licensed worldwide only (like the city boards) ----
const strip = h => (h || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
function licence(o, m) {
  const code = (m.License?.value || '').toLowerCase(), short = strip(m.LicenseShortName?.value);
  if (m.NonFree?.value === 'true' || /fair use|non-free/i.test(short)) return [false, 'non-free'];
  const pd = code === 'pd' || /^public domain/i.test(short), cc0 = code === 'cc0' || /^cc0/i.test(short);
  const cc = /^cc-by(-sa)?-\d/.test(code) || /^cc by(-sa)? \d/i.test(short);
  if (!pd && !cc0 && !cc) return [false, 'licence ' + (code || short || 'unknown')];
  // the artwork itself must be out of copyright in 70-year countries too (a photo's CC licence does not free the artwork)
  if (o.dd !== null && o.dd > new Date().getFullYear() - 71) return [false, 'artist died ' + o.dd];
  if (pd && o.dd === null && !(o.y !== null && o.y <= 1900)) return [false, 'pd, artist death unknown, ' + (o.y ?? 'undated')];
  return [true, short || code];
}

// ---- helpers ----
const free = () => { try { const o = execFileSync('df', ['-B1', '--output=avail', D]).toString().trim().split('\n').pop(); return +o; } catch { return Infinity; } };
const convert = () => { try { execFileSync('python3', ['-I', D + 'towebp-art.py', RAW, IMG], { stdio: 'inherit' }); } catch (e) { log('convert failed', e.message); } };
const append = (f, x) => fs.appendFileSync(D + f, JSON.stringify(x) + '\n');
const api = async (host, p) => { for (;;) { const r = await patient(`https://${host}/w/api.php?format=json&formatversion=2&` + new URLSearchParams(p)); try { return JSON.parse(await r.text()); } catch { await sleep(60e3); } } };
async function labels(ids) {
  const out = {};
  for (let i = 0; i < ids.length; i += 50) {
    const j = await api('www.wikidata.org', { action: 'wbgetentities', ids: ids.slice(i, i + 50).join('|'), props: 'labels', languages: 'en|de|fr|es|it|nl|ja|zh|ru' });
    if (j.error) log('labels:', j.error.code, j.error.info);
    for (const [k, e] of Object.entries(j.entities || {})) { const l = e.labels || {}; out[k] = (l.en || l.de || l.fr || l.es || l.it || l.nl || Object.values(l)[0] || {}).value || ''; }
    await sleep(1000);
  }
  return out;
}
const thumbOf = ii => ii.thumburl && (ii.thumburl.includes('/thumb/') || ii.width <= WIDTH) ? ii.thumburl : ii.url;
function status(extra) {
  const s = { at: new Date().toISOString(), works: catalog.length + got, gb: +(bytes / 1e9).toFixed(2), freeGb: +(free() / 1e9).toFixed(1), perCity, ...extra };
  writeJSON(D + 'status.json', s);
}

let got = 0;
(async () => {
  log('cities:', cities.length, '| already downloaded:', catalog.length, '|', (bytes / 1e9).toFixed(2), 'GB');
  const it = order();
  for (;;) {
    if (bytes >= BUDGET) { log('budget reached'); break; }
    if (free() < MIN_FREE) { log('disk nearly full — waiting 1 h'); status({ paused: 'disk' }); await sleep(3600e3); continue; }
    const batch = []; for (let n = it.next(); !n.done; n = batch.length < 25 ? it.next() : { done: true }) batch.push(n.value);
    if (!batch.length) { log('ALL DONE — every curated list is downloaded or capped'); break; }
    const files = [...new Set(batch.map(o => o.img))];
    const j = await api('commons.wikimedia.org', { action: 'query', prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: WIDTH,
      iiextmetadatafilter: 'License|LicenseShortName|LicenseUrl|Artist|Credit|NonFree|ObjectName', titles: files.map(f => 'File:' + f).join('|') });
    const info = {}; const norm = {}; (j.query?.normalized || []).forEach(n => norm[n.to] = n.from);
    for (const p of j.query?.pages || []) info[(norm[p.title] || p.title).slice(5)] = p.imageinfo?.[0];
    const names = await labels([...new Set(batch.flatMap(o => [o.q, ...o.a]))].filter(x => /^Q\d+$/.test(x)));   // 'unknown value' creators are blank nodes
    for (const o of batch) {
      queues.find(x => x.c.slug === o.city).given--;   // handed out → now decided
      const ii = info[o.img];
      if (!ii) { append('rejected.jsonl', { file: o.img, q: o.q, why: 'missing on Commons' }); refused.add(o.img); continue; }
      const m = ii.extmetadata || {}, [ok, lic] = licence(o, m);
      if (!ok) { append('rejected.jsonl', { file: o.img, q: o.q, why: lic }); refused.add(o.img); continue; }
      if (!/^image\/(jpeg|png|tiff|webp|gif)/.test(ii.mime || '')) { append('rejected.jsonl', { file: o.img, q: o.q, why: 'mime ' + ii.mime }); refused.add(o.img); continue; }
      const h = hash(o.img);
      if (!fs.existsSync(IMG + h + '.webp')) {
        const r = await patient(thumbOf(ii));
        if (!r.ok) { log('failed', r.status, o.img); await sleep(PACE); continue; }   // stays in queue for the next run
        fs.writeFileSync(RAW + h, Buffer.from(await r.arrayBuffer()));
        await sleep(PACE);
      }
      append('catalog.jsonl', { q: o.q, city: o.city, file: o.img, hash: h, y: o.y, ya: o.ya || 0, tier: o.tier, types: o.types,
        title: names[o.q] || strip(m.ObjectName?.value).replace(/\s*(title|label) QS:.*$/, ''), artists: o.a.filter(a => /^Q\d+$/.test(a)).map(a => ({ q: a, name: names[a] || '' })), died: o.dd,
        lic, licUrl: m.LicenseUrl?.value || '', author: strip(m.Artist?.value).slice(0, 300), credit: strip(m.Credit?.value).slice(0, 300),
        w: ii.width, h: ii.height, sl: o.sl });
      done.add(o.city + '|' + o.q); perCity[o.city] = (perCity[o.city] || 0) + 1; got++;
    }
    convert();
    // count converted bytes; drop raw files once converted
    for (const f of fs.readdirSync(RAW)) {
      if (fs.existsSync(IMG + f + '.webp')) bytes += fs.statSync(IMG + f + '.webp').size;
      else log('could not convert', f);   // catalog keeps the entry; its picture is simply missing
      fs.unlinkSync(RAW + f);
    }
    status({});
    log('downloaded', catalog.length + got, '|', (bytes / 1e9).toFixed(2), 'GB');
  }
  convert(); status({ finished: true }); log('stopped');
})().catch(e => { log('crash', e); process.exit(1); });
