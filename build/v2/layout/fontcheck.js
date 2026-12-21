// Which fonts really render the page's text, per language (DevTools: CSS.getPlatformFontsForNode).
// usage: node fontcheck.js [--langs=..] [--size=1440x900]   — one board per period style + boards with a local or historic name
// Fails when: Chinese text uses a Japanese font; Devanagari/Bengali/Arabic-script text has no font of that script;
// Arabic/Urdu text is not set in Amiri (or a Nastaliq font for Urdu); any text falls back to a last-resort font (Unifont).
const { chromium } = require('playwright');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const LANGS = arg('langs', 'en,de,zh,hi,es,fr,ar,bn,pt,ru,ur').split(','), [W, H] = arg('size', '1440x900').split('x').map(Number);
const SCRIPTS = { han: /[㐀-鿿]/, deva: /[ऀ-ॿ]/, beng: /[ঀ-৿]/, arab: /[؀-ۿ]/, cyrl: /[Ѐ-ӿ]/ };
const JP = /Shippori|Zen Antique|Dela Gothic|Unifont-JP/i;
// any real font of the script (city names in other scripts may use the visitor's system fonts)
const ANY = { han: /WenQuanYi|Noto|Source Han|PingFang|YaHei|Hiragino|Droid|Shippori|Zen Antique|Dela Gothic|Unifont-JP|Song|Hei|Ming|Gothic|Mincho/i,
  deva: /Devanagari|Nirmala|Mangal|Kohinoor|FreeSerif|FreeSans|Lohit|Noto/i, beng: /Bengali|Bangla|Nirmala|Vrinda|Kohinoor|FreeSerif|FreeSans|Lohit|Noto/i,
  arab: /Amiri|Nastaliq|Nastaleeq|Urdu Typesetting|DejaVu|Arial|Tahoma|Noto|Lalezar|FreeSerif|FreeSans/i, cyrl: /./ };
// the page language's own script must be set in the page's chosen font (on this server: the fonts installed here)
const OWN = { zh: ['han', /WenQuanYi|Noto Sans (CJK )?SC|Source Han Sans SC|PingFang|YaHei|Hiragino Sans GB|Droid Sans Fallback/i],
  hi: ['deva', /Noto Sans Devanagari|Nirmala|Kohinoor|Devanagari Sangam|Mangal|Lohit|FreeSerif/i], bn: ['beng', /Noto Sans Bengali|Nirmala|Kohinoor|Bangla Sangam|Vrinda|Lohit|FreeSerif/i],
  ar: ['arab', /Amiri/i], ur: ['arab', /Nastaliq|Nastaleeq|Urdu Typesetting|Amiri/i] };
const env = new Set();
(async () => {
  const br = await chromium.launch(), fails = [], seen = {};
  for (const lang of LANGS) {
    const ctx = await br.newContext({ viewport: { width: W, height: H } });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1:8765)/, r => r.abort());
    await ctx.route(/\.webp$/, r => r.abort());
    const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
    await page.goto(`http://127.0.0.1:8765/?lang=${lang}`);
    await page.waitForFunction(() => document.querySelector('#board .pile'));
    const slugs = await page.evaluate(() => { const by = {}; for (const p of PERIODS) { const k = p.theme + (p.alias ? 'a' : '') + (SELF[p.place] ? 's' : ''); by[k] = by[k] || slug(p); }
      for (const p of PERIODS) if (/^(tokyo|beijing|delhi|dhaka|cairo|lahore|karachi|moscow)-19[02]0s$/.test(slug(p))) by[slug(p)] = slug(p); return Object.values(by); });
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    for (const s of slugs) {
      await page.evaluate(async s => { render(PERIODS.find(p => slug(p) === s)); await document.fonts.ready; await new Promise(r => setTimeout(r, 60)); await document.fonts.ready; }, s);
      const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
      for (const sel of ['.title .place', '.title .local', '.title .year', '.title .sub', '#navs .nav .t', '#navs .nav .t small', '.lever .lt b', '.map .cm.here .mlb']) {
        const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: sel });
        for (const id of nodeIds.slice(0, 2)) {
          const text = await page.evaluate(([sel, i]) => (document.querySelectorAll(sel)[i] || {}).textContent || '', [sel, nodeIds.indexOf(id)]);
          if (!text.trim()) continue;
          const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId: id });
          const names = fonts.filter(f => f.glyphCount).map(f => f.familyName + (f.isCustomFont ? '*' : ''));
          const own = OWN[lang], pureCJK = !/[A-Za-z0-9]/.test(text);
          for (const [sc, re] of Object.entries(SCRIPTS)) if (re.test(text)) {
            const key = lang + ' ' + sc; seen[key] = seen[key] || new Set(); names.forEach(n => seen[key].add(n));
            const last = names.some(n => /Unifont|Last ?Resort/i.test(n) && !/Unifont-JP/.test(n));
            if (own && own[0] === sc) {
              if (!names.some(n => own[1].test(n))) fails.push([lang, s, sel, sc, 'own script not in the chosen font', names.join(', '), text.slice(0, 30)]);
              if (sc === 'han' && pureCJK && names.some(n => JP.test(n))) fails.push([lang, s, sel, sc, 'Japanese font for Chinese text', names.join(', '), text.slice(0, 30)]);
              if (last) fails.push([lang, s, sel, sc, 'last-resort font for the page language', names.join(', '), text.slice(0, 30)]);
            } else if (!names.some(n => ANY[sc].test(n))) fails.push([lang, s, sel, sc, 'no font of this script', names.join(', '), text.slice(0, 30)]);
          }
          // scripts this server has no font for (only Unifont): visitors' systems have them — noted, not a failure
          if (names.some(n => /^Unifont$/i.test(n))) env.add(text.slice(0, 20));
        }
      }
    }
    console.log(lang, slugs.length, 'boards');
    await ctx.close();
  }
  for (const [k, v] of Object.entries(seen)) console.log('  fonts used for', k + ':', [...v].join(', '));
  console.log('only a last-resort font on this server (no failure):', [...env].join(' · '));
  console.log('failures:', fails.length); for (const f of fails.slice(0, 40)) console.log('  ' + f.join(' | '));
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
