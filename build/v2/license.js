// Licence check + credits for every picture on the page.
// check(out, T): looks up licence, author and description page of every file (cached in v2/license-cache.json),
//   removes files we may not reuse, and returns { info, dropped }.
// credits(boards, out, info, file, slug): writes the credits page.
const fs = require('fs');
const UA = { headers: { 'User-Agent': 'time-and-place-build/1.0 (personal project)' } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url) {
  for (let t = 0; t < 6; t++) {
    try { const r = await fetch(url, UA); if (r.status === 429 || r.status >= 500) { await sleep(15000 * (t + 1)); continue; } return JSON.parse(await r.text()); }
    catch { await sleep(8000 * (t + 1)); }
  }
  throw new Error('request failed 6 times: ' + url.slice(0, 120));   // never cache a failed lookup as "missing"
}
const strip = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim().slice(0, 160);

// licences that allow reuse on a public website (with credit where required)
const FREE = /^(public domain|pd\b|pdm|cc0|cc[- ]?zero|cc[- ]by(-sa)?([- ]\d|$)|cc by(-sa)? \d|attribution|no restrictions|copyrighted free use|free art|fal\b|kopimi)/i;
// public domain only in the USA (e.g. published before 1930) — may still be protected in the EU
const US_ONLY = /PD[ -]US[ -]?(expired|no[ -]notice|not[ -]renewed|unpublished|1923|1926|1927|1928|1929|1930)|^Public domain in the United States/i;
const EU_OK = /PD[ -]old|PD[ -]Art|author died|Anonymous|PD[ -]EU|Public domain due to age|PD[ -]self|CC[- ]zero|PD[ -]USGov|PD[ -]ineligible|PD[ -]textlogo|PD[ -]shape|PD[ -]author|PD[ -]70|PD[ -]100|PD[ -]Russia|PD[ -]Japan|PD[ -]Egypt|PD[ -]Argentina|PD[ -]Austria|PD[ -]Germany|PD[ -]France|PD[ -]Italy|PD[ -]Spain|PD[ -]Netherlands|PD[ -]Turkey|PD[ -]Czech|PD[ -]Moldova|PD[ -]Romania|PD[ -]UK|Bundesarchiv|Nationaal Archief|PD[ -]Rijksmuseum/i;

// public domain in the EU too: anonymous / agency / publisher works published 70+ years ago (1954 or earlier),
// or a named author who died in 1954 or earlier
const FOP = /^FoP[- ]|freedom of panorama|FOP[- ](cases|template)/i;
const ANON = /unknown|anonym|not credited|collection|detroit publishing|photochrom|agence|press|news service|studio|brothers|company|\bco\.|ltd|publishing|publications|publisher|graphic arts|union|sociedad|fortepan|forbes|photo service|adam cuerden|associated press|new york times|bobbs-merrill|blackwood/i;
const DIED_EARLY = /talbot|visscher|dreiser/i;
function euSafe(f, c) {
  const a = c.artist || '';
  const life = a.match(/(1[5-9]\d\d)\s*[-–]\s*(1[5-9]\d\d)/); if (life && +life[2] <= 1954) return true;
  if (DIED_EARLY.test(a)) return true;
  const ys = [...(f + ' ' + (c.cats || []).join(' ')).matchAll(/(?<!\d)(1[6-9]\d\d)(?!\d)/g)].map(m => +m[1]), y = ys.length ? Math.min(...ys) : 0;
  return (!a || ANON.test(a)) && y > 0 && y <= 1954;
}
async function check(out, T) {
  const CF = T + 'v2/license-cache.json', cache = fs.existsSync(CF) ? JSON.parse(fs.readFileSync(CF, 'utf8')) : {};
  const files = [...new Set(Object.values(out).flatMap(o => Object.values(o).flat()).filter(x => typeof x === 'string').map(x => x.split('|')[0].slice(5)))];
  const todo = files.filter(f => !(f in cache));
  // 1. licence, author, page (through en.wikipedia: sees Commons and local files alike)
  for (let i = 0; i < todo.length; i += 40) {
    const b = todo.slice(i, i + 40);
    const j = await get('https://en.wikipedia.org/w/api.php?format=json&' + new URLSearchParams({ action: 'query', prop: 'imageinfo', iiprop: 'extmetadata|url',
      iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist|Credit|NonFree', titles: b.map(f => 'File:' + f).join('|') }));
    const norm = {}; (j.query?.normalized || []).forEach(n => norm[n.to] = n.from);
    b.forEach(f => cache[f] = { repo: '' });
    for (const p of Object.values(j.query?.pages || {})) {
      const f = (norm[p.title] || p.title).slice(5), ii = p.imageinfo && p.imageinfo[0]; if (!ii) continue;
      const m = ii.extmetadata || {}, v = k => m[k] ? m[k].value : '';
      cache[f] = { repo: p.imagerepository || '', lic: strip(v('LicenseShortName')), licUrl: v('LicenseUrl'), artist: strip(v('Artist')) || strip(v('Credit')),
        nonfree: v('NonFree'), page: ii.descriptionurl || '' };
    }
    await sleep(1200);
  }
  // 2. Commons categories (to spot "public domain only in the USA")
  // all Commons files: needed both for 'PD in the US only' and for freedom-of-panorama cases
  const needCats = files.filter(f => cache[f].repo === 'shared' && !cache[f].cats);
  for (let i = 0; i < needCats.length; i += 25) {
    const b = needCats.slice(i, i + 25); let cont = {};
    b.forEach(f => cache[f].cats = []);
    do {
      const j = await get('https://commons.wikimedia.org/w/api.php?format=json&' + new URLSearchParams({ action: 'query', prop: 'categories', cllimit: 'max', titles: b.map(f => 'File:' + f).join('|'), ...cont }));
      const norm = {}; (j.query?.normalized || []).forEach(n => norm[n.to] = n.from);
      for (const p of Object.values(j.query?.pages || {})) { const f = (norm[p.title] || p.title).slice(5); if (cache[f]) cache[f].cats.push(...(p.categories || []).map(c => c.title.slice(9))); }
      cont = j.continue || null; await sleep(1000);
    } while (cont);
  }
  fs.writeFileSync(CF, JSON.stringify(cache));
  // 3. decide
  const why = (f, slot) => {
    const c = cache[f];
    if (!c || !c.repo) return 'missing';
    if (c.nonfree === 'true' || /fair use|non-free/i.test(c.lic || '')) return 'non-free';
    if (!FREE.test(c.lic || '')) return 'licence: ' + (c.lic || 'unknown');
    if (/public domain|^pd/i.test(c.lic) && c.cats && c.cats.some(x => US_ONLY.test(x)) && !c.cats.some(x => EU_OK.test(x)) && !euSafe(f, c)) return 'PD in the US only';
    // photos of copyrighted art/architecture that Commons only allows through a country's freedom of panorama: not safe everywhere
    // (buildings and street scenes are fine for a site published from Germany: § 59 UrhG covers works permanently in public places)
    if (!['building', 'street'].includes(slot) && c.cats && c.cats.some(x => FOP.test(x))) return 'freedom of panorama';
    return '';
  };
  const dropped = {};
  for (const per in out) for (const k in out[per]) {
    out[per][k] = out[per][k].filter(x => { const r = why(x.split('|')[0].slice(5), k); if (r) { const key = r.startsWith('licence') ? 'other licence' : r; (dropped[key] = dropped[key] || []).push(per + ' ' + k + ': ' + x.split('|')[0].slice(5)); } return !r; });
    if (!out[per][k].length) delete out[per][k];
  }
  return { info: cache, dropped };
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function credits(boards, out, info, file, slug) {
  const SL = { people: 'People', street: 'Street', building: 'Building', canvas: 'Art', interior: 'Interior', book: 'Book', famous: 'Famous' };
  let rows = '', n = 0;
  for (const b of boards) {
    const o = out[slug(b)] || {}; let body = '';
    for (const k of Object.keys(SL)) for (const x of (o[k] || []).slice(0, 3)) {
      const f = x.split('|')[0].slice(5), c = info[f] || {}; n++;
      body += `<tr><td class="k">${SL[k]}</td><td><a href="${esc(c.page || 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f))}">${esc(f.replace(/\.[a-z]+$/i, ''))}</a></td>` +
        `<td>${esc(String(c.artist || '').replace(/\s*[(<\[]?(mailto:)?[\w.%+-]+@[\w-]+(\.[\w-]+)*\.[a-z]{2,}\b[)>\]]?/gi, '').replace(/[\s,;:]+$/, '') || '—')}</td><td>${c.licUrl ? `<a href="${esc(c.licUrl)}">${esc(c.lic)}</a>` : esc(c.lic || '')}</td></tr>`;
    }
    if (body) rows += `<section><h2>${esc(b.place)} · ${esc(b.year)} <small>${esc(b.title)}</small></h2><table>${body}</table></section>`;
  }
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Credits / Bildnachweise — Elsewhere, Elsewhen</title>
<style>
  body { margin: 0; background: #2a2622; color: #1d1a17; font: 15px/1.45 Georgia, serif; }
  main { max-width: 1100px; margin: 0 auto; padding: 32px 20px 60px; }
  header { color: #efe6d4; margin-bottom: 24px; } header h1 { margin: 0 0 6px; font-weight: normal; letter-spacing: .04em; } header p { margin: 4px 0; opacity: .8; max-width: 760px; }
  header a { color: #e0c27a; }
  section { background: #efe6d4; margin: 0 0 14px; padding: 14px 18px; box-shadow: 0 6px 18px rgba(0,0,0,.35); }
  h2 { margin: 0 0 8px; font-weight: normal; font-size: 19px; } h2 small { font-style: italic; opacity: .6; font-size: 14px; margin-left: 6px; }
  table { width: 100%; border-collapse: collapse; font-size: 13.5px; } td { padding: 3px 8px 3px 0; vertical-align: top; border-top: 1px solid rgba(0,0,0,.08); }
  td.k { width: 80px; opacity: .55; font-style: italic; } td a { color: #6b2737; word-break: break-word; }
</style></head><body><main>
<header><h1>Credits <span style="opacity:.6">/ Bildnachweise</span></h1>
<p>All ${n} pictures come from Wikimedia Commons and are used under their free licences (public domain, CC0, CC BY, CC BY-SA). Each entry links to the picture's page with full author and licence details. Pictures are shown unchanged, only scaled and cropped to fit.</p>
<p>Alle ${n} Bilder stammen von Wikimedia Commons und werden unter ihren freien Lizenzen genutzt (gemeinfrei, CC0, CC BY, CC BY-SA). Jeder Eintrag verlinkt auf die Bildseite mit vollständigen Angaben zu Urheber und Lizenz. Die Bilder werden unverändert gezeigt, nur skaliert und zugeschnitten.</p>
<p>Map: <a href="https://www.naturalearthdata.com/">Natural Earth</a> (public domain). Fonts: <a href="https://fonts.google.com/">Google Fonts</a>, served from this site (SIL Open Font License / Apache License 2.0, <a href="fonts/LICENSE.txt">details</a>). · <a href="time-and-place.html">← back / zurück</a></p></header>
${rows}</main></body></html>`;
  fs.writeFileSync(file, html);
  return n;
}
module.exports = { check, credits };
