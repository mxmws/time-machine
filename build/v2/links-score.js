// Which Wikipedia article fits a picture? Scores every article that uses the picture (v2/articles-all.json) against the
// boards that show it, and keeps per language the best one above a threshold; the rest lead to the Commons file page.
// Pictures that carry an article of their own (File:x|Article) are not touched here.
//   node v2/links-score.js ~/timeline/time-and-place.html   -> v2/links.json { "<File:x>": { lang: [title, score] } }
//                                                              + layout/links-sample.txt (for review)
// Score of an article title (all names and words compared without accents and case):
//   +3 contains the board's city (English, German, historic, local/self name, the site's 11-language names)
//   +3 the first specific word (>= 4 letters) shared with the picture's file name or Commons caption, +1.5 each further
//      one (max +6); generic words (street, church, woman, ...) count only +1
//   +2 the whole title (without a bracketed part) consists of the picture's words (not one generic word)
//   +2 a history page of the city ("History of Paris", "Geschichte Wiens", "1920s in Paris", ...)
//   +1 a year of the board's decade; -1 a year far from it
//   -4 lists, galleries, disambiguation pages, sports clubs and events, companies/publishers/photographers/agencies
//      (unless the title shares a word with the picture: then the picture is about it)
//   -3 another country or another of the site's cities is named and the board's city is not
const fs = require('fs'), path = require('path');
const T = __dirname + '/', THRESHOLD = 3;
const LANGS = ['en', 'de', 'zh', 'hi', 'es', 'fr', 'ar', 'bn', 'pt', 'ru', 'ur'];

const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[_\-–—]/g, ' ');
const words = s => new Set((norm(s).match(/[\p{L}\p{N}]+/gu) || []).filter(w => w.length >= 4 && !/^\d+$/.test(w) && !STOP.has(w)));
// words that say nothing about what a picture shows
const STOP = new Set(('photo photograph photographs photography fotografie fotografia photographie postcard postkarte carte postale postal ' +
  'view vista ansicht image picture bild circa about from with this that their the and und der die das des les una uno del della ' +
  'with year years jahr century jahrhundert siecle siglo early late jpeg file original crop cropped edit edited colour color colorized ' +
  'scan scanned page front cover back detail left right part city town stadt ville ciudad cidade город').split(' '));
const GENERIC = new Set(('street streets strasse road avenue square plaza platz place station church kirche eglise iglesia house haus ' +
  'building gebaude market markt bridge brucke park river harbour harbor port hafen beach strand women woman frau femme children child kinder ' +
  'people menschen girl girls family portrait market garden palace palast palais castle tower turm grand great main central centre center ' +
  'north south east west nord sud ost west national museum musee hotel theatre theater cinema school university hospital').split(' '));
const CLUB = /(^|\s)(f\.?\s?c\.?|s\.?\s?c\.?|a\.?\s?c\.?|c\.?\s?f\.?)(\s|$)|football|futbol|futebol|fussball|fußball|soccer|\bclub\b|\bklub\b|клуб|calcio|athletic|rugby|cricket|olympi|олимпи|championship|world cup|weltmeisterschaft|grand prix|tour de france|giro d|regatta|\bracing\b/;
const LISTY = /^(list|lists|liste|listes|lista|listado|список|lijst)\b|\bgallery\b|\bgalerie\b|\bgaleria\b|disambiguation|homonymie|begriffsklarung|desambiguacion|desambiguacao|неоднозначн|^index of|^portal|^outline of/;
const ORG = /photograph|fotograf|photographe|publisher|verlag|editeur|editorial|editora|company|companie|compagnie|gmbh|\binc\b|\bltd\b|corporation|agency|agentur|agence|studio|photoglob|magazine|zeitschrift|newspaper|zeitung|journal|record label|brand/;
const HISTORY = /history|geschichte|histoire|historia|historia|storia|история|istoria|tarih|تاريخ|इतिहास|ইতিহাস|تاریخ|历史|歷史|chronolog|timeline|zeittafel/;

function load(html) {
  const tpl = fs.readFileSync(T + '../template.html', 'utf8');
  const obj = name => { const i = tpl.indexOf(`const ${name} = {`); const j = tpl.indexOf('};', i); return Function(`return ${tpl.slice(i + name.length + 9, j + 1)}`)(); };
  const i = html.indexOf('const PICTURES = ') + 17, PICTURES = JSON.parse(html.slice(i, html.indexOf(';\n', i)));
  const k = html.indexOf('const PERIODS = ') + 16, PERIODS = JSON.parse(html.slice(k, html.indexOf('\n];', k) + 2));
  return { PICTURES, PERIODS, DE: obj('DE_NAMES'), SELF: obj('SELF'), COUNTRY: obj('COUNTRY'), CITIES: obj('CITIES'),
    I18: JSON.parse(fs.readFileSync(T + 'i18n/titles.json', 'utf8')).cities || {} };
}
const slug = p => (p.place + '-' + p.year).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const decadeOf = y => { const m = String(y).match(/(\d+)\s*(BC)?/); if (!m) return null; const n = m[2] ? -m[1] : +m[1]; return n; };

function build(htmlPath) {
  const D = load(fs.readFileSync(htmlPath, 'utf8'));
  const ALL = JSON.parse(fs.readFileSync(T + 'articles-all.json', 'utf8'));
  const CAP = (JSON.parse(fs.readFileSync(T + 'caption-cache2.json', 'utf8')).c) || {};
  // names of every city (all languages) and of every country, for "is this about the board's place?"
  // a name also without its article ("Le Caire" -> "caire", so "Émeutes du Caire" counts)
  const bare = n => { const m = n.match(/^(le|la|les|l'|el|al|the|il|lo|den|der|die|das) +(.{4,})$/); return m ? [n, m[2]] : [n]; };
  const cityNames = c => [...new Set([c, D.DE[c], D.SELF[c], ...Object.values(D.I18[c] || {})].filter(Boolean).map(norm).flatMap(bare))].filter(n => n.length >= 2);
  const NAMES = {}; for (const c of Object.keys(D.CITIES)) NAMES[c] = cityNames(c);
  const countryNames = code => { const s = new Set(); for (const l of [...LANGS, 'it', 'nl', 'ja', 'pl', 'ca', 'sv']) { try { s.add(norm(new Intl.DisplayNames([l], { type: 'region' }).of(code))); } catch {} } return [...s].filter(n => n.length >= 3); };
  const CODES = [...new Set(Object.values(D.COUNTRY))], CN = {}; for (const c of CODES) CN[c] = countryNames(c);
  const RX = new Map(), rx = n => RX.get(n) || (RX.set(n, new RegExp(`(^|[^\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'u')), RX.get(n));
  const has = (t, n) => /[぀-鿿가-힯]/.test(n) ? t.includes(n) : t.includes(n) && rx(n).test(t);   // cached; cheap substring test first
  // where each picture is shown
  const ctx = {};
  for (const p of D.PERIODS) for (const [pile, list] of Object.entries(D.PICTURES[slug(p)] || {})) for (const s of list) {
    if (s.includes('|')) continue; const f = s.split('|')[0];
    (ctx[f] = ctx[f] || []).push({ p, pile });
  }
  const memo = new Map();
  function score(f, title, c) {
    const mk = f + '\u0001' + title + '\u0001' + c.p.place + c.p.year; if (memo.has(mk)) return memo.get(mk);
    const r = score0(f, title, c); memo.set(mk, r); return r;
  }
  function score0(f, title, c) {
    const t = norm(title), city = c.p.place, d = decadeOf(c.p.year), why = [];
    let s = 0;
    const names = [...NAMES[city] || [], ...(c.p.alias ? [norm(c.p.alias)] : [])], cityHit = names.some(n => has(t, n));
    if (cityHit) { s += 3; why.push('city'); }
    const pw = words([f.slice(5).replace(/\.\w+$/, ''), ...Object.values(CAP[f.slice(5)] || {})].join(' ')), tw = words(title);
    for (const n of names) for (const w of words(n)) pw.delete(w);   // the city's own name is counted above
    let shared = 0, ws = 0;
    for (const w of tw) if ([...pw].some(x => x === w || (w.length >= 6 && x.length >= 6 && x.slice(0, 5) === w.slice(0, 5)))) {
      ws += GENERIC.has(w) ? 1 : shared ? 1.5 : 3; shared++; }
    if (shared) { s += Math.min(6, ws); why.push('words ' + shared); }
    // the whole title is made of the picture's words ("Grand Palais" for "Grand Palais interior ..."): it is what the picture shows
    const core = words(title.replace(/\s*\(.*\)\s*/g, ' '));
    if (shared && core.size && [...core].every(w => [...pw].some(x => x === w)) && (core.size >= 2 || !GENERIC.has([...core][0]))) { s += 2; why.push('title'); }
    if (cityHit && (HISTORY.test(t) || /\b\d{3,4}s?\b/.test(t) && /\bin\b|\ben\b|\bà\b|\bem\b|\bв\b/.test(t))) { s += 2; why.push('history'); }
    const years = (t.match(/\b(1\d{3}|20\d{2})\b/g) || []).map(Number);
    if (d !== null && years.some(y => y >= d - 2 && y <= d + 12)) { s += 1; why.push('year'); }
    else if (d !== null && years.length && years.every(y => Math.abs(y - d) > 30)) { s -= 1; why.push('-year'); }
    const about = shared > 0;
    if (LISTY.test(t)) { s -= 4; why.push('-list'); }
    if (CLUB.test(t) && !about) { s -= 4; why.push('-club'); }
    if (ORG.test(t) && !about) { s -= 4; why.push('-org'); }
    if (!cityHit) {
      const home = D.COUNTRY[city];
      if (Object.entries(CN).some(([code, ns]) => code !== home && ns.some(n => has(t, n)))) { s -= 3; why.push('-country'); }
      else if (Object.entries(NAMES).some(([c2, ns]) => c2 !== city && ns.some(n => n.length >= 4 && has(t, n)))) { s -= 3; why.push('-othercity'); }
    }
    return [s, why.join(',')];
  }
  const links = {}, kept = [], rejected = [];
  let nKept = 0, nRej = 0, nCommons = 0;
  for (const f of Object.keys(ALL)) {
    const cands = ALL[f], cs = ctx[f] || []; if (!cs.length || !cands.length) continue;
    const best = {};
    for (const [l, title] of cands) {
      const [s, why] = cs.map(c => score(f, title, c)).sort((a, b) => b[0] - a[0])[0];
      if (!best[l] || s > best[l][1] || (s === best[l][1] && title.length < best[l][0].length)) best[l] = [title, s, why];
    }
    const out = {};
    for (const [l, [title, s, why]] of Object.entries(best)) {
      const row = { board: slug(cs[0].p), lang: l, file: f.slice(5), article: title, score: s, why };
      if (s >= THRESHOLD) { out[l] = [title, s]; nKept++; kept.push(row); } else { nRej++; rejected.push(row); }
    }
    if (Object.keys(out).length) links[f] = out; else nCommons++;
  }
  const noUse = Object.keys(ctx).filter(f => !(ALL[f] && ALL[f].length)).length;
  return { links, kept, rejected, totals: { pictures: Object.keys(ctx).length, withLink: Object.keys(links).length, toCommons: nCommons + noUse, notUsedAnywhere: noUse, keptPerLanguage: nKept, rejectedPerLanguage: nRej } };
}

if (require.main === module) {
  const r = build(process.argv[2] || 'time-and-place.html');
  fs.writeFileSync(T + 'links.json', JSON.stringify(r.links));
  // review sample: fixed seed, so the same build gives the same sample
  let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const pick = (a, n) => { const c = a.slice(), o = []; while (o.length < n && c.length) o.push(c.splice(Math.floor(rnd() * c.length), 1)[0]); return o; };
  const line = x => `${x.board.padEnd(26)} ${x.lang.padEnd(3)} ${String(x.score).padStart(3)}  ${x.article}   <- ${x.file}   [${x.why}]`;
  const txt = [
    'Picture links: which Wikipedia article a picture leads to (v2/links-score.js; threshold ' + THRESHOLD + ').',
    'Columns: board, article language, score, article  <- picture file  [reasons]',
    'Pictures that carry an article of their own (File:x|Article) keep it and are not listed here.',
    '', 'TOTALS', ...Object.entries(r.totals).map(([k, v]) => `  ${k}: ${v}`),
    '  (a picture leads to an article if at least one language has one above the threshold: the reader\'s language first,',
    '   then English, then any; otherwise to its Commons file page)',
    '', '60 RANDOM KEPT LINKS', ...pick(r.kept, 60).map(line),
    '', '20 RANDOM REJECTED LINKS (these pictures lead to Commons unless another language kept one)', ...pick(r.rejected, 20).map(line), ''].join('\n');
  fs.writeFileSync(T + 'layout/links-sample.txt', txt);
  console.log(JSON.stringify(r.totals));
}
module.exports = { build, THRESHOLD };
