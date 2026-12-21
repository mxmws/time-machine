// Where pictures lead. Per language: how many pictures link to a Wikipedia article (and in which language) or to
// Commons, checked against v2/links.json (scored articles, v2/links-score.js); then opens pictures on a few boards with the mouse and checks the address that opens.
//   node linkcheck.js     (one browser; the local test server must run on 127.0.0.1:8765)
const { chromium } = require('playwright');
const LANGS = ['en', 'de', 'zh', 'hi', 'es', 'fr', 'ar', 'bn', 'pt', 'ru', 'ur'];
const ART = require('../links.json');   // { file: { lang: [title, score] } }, only articles above the threshold
const wiki = (l, t) => `https://${l}.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}`;
async function open(br, lang, hash = '') {
  const ctx = await br.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route(/^(?!http:\/\/127\.0\.0\.1:8765)/, r => r.abort());
  const page = await ctx.newPage(); await page.goto(`http://127.0.0.1:8765/?lang=${lang}&n=1${hash}`);
  await page.waitForFunction(() => document.querySelector('#board .pile') && CAPS.en && CAPS[LNG]);
  return { ctx, page };
}
(async () => {
  const br = await chromium.launch(); let fails = 0;
  for (const lang of LANGS) {
    const { ctx, page } = await open(br, lang);
    const r = await page.evaluate(() => {
      const n = { own: 0, here: 0, en: 0, other: 0, commons: 0 }, all = [];
      for (const p of PERIODS) for (const k in p.slots) for (const s of p.slots[k]) {
        const u = sourceUrl(s), h = new URL(u).hostname;
        const kind = articleOf(s) ? 'own' : h === 'commons.wikimedia.org' ? 'commons' : h.startsWith(LNG + '.') ? 'here' : h.startsWith('en.') ? 'en' : 'other';
        n[kind]++; all.push([fileOf(s), !!articleOf(s), u]);
      }
      return { n, all };
    });
    // the rule, from links.json: reader's language, else English, else the best-scoring other language, else Commons
    let bad = 0;
    for (const [f, own, u] of r.all) {
      if (own) continue;
      const a = ART['File:' + f] || {}, other = Object.keys(a).sort((x, y) => a[y][1] - a[x][1] || (LANGS.includes(y) - LANGS.includes(x)))[0];
      const want = a[lang] ? [lang, a[lang][0]] : a.en ? ['en', a.en[0]] : other ? [other, a[other][0]] : null;
      const ok = want ? u === wiki(want[0], want[1]) : u.startsWith('https://commons.wikimedia.org/wiki/File:');
      if (!ok && bad++ < 3) console.log('  WRONG', lang, f, u, JSON.stringify(want));
    }
    fails += bad;
    console.log(lang, JSON.stringify(r.n), bad ? bad + ' wrong' : 'all as expected');
    await ctx.close();
  }
  // clicks: hover a pile, click a picture, see which address opens
  for (const [lang, board] of [['de', 'paris-1900s'], ['fr', 'paris-1900s'], ['ru', 'moscow-1960s'], ['zh', 'shanghai-1930s'], ['ar', 'cairo-1920s'], ['en', 'london-1920s']]) {
    const { ctx, page } = await open(br, lang, '#' + board);
    // the tab a click opens: its first request (outside sites are blocked in this test, so record the address only)
    const opened = []; ctx.on('request', r => { if (r.isNavigationRequest() && !r.url().startsWith('http://127.0.0.1')) opened.push(r.url()); });
    const out = [];
    for (const pc of (await page.$$('#board .piece')).slice(0, 40)) {
      const pile = await pc.evaluateHandle(e => e.closest('.pile'));
      await pile.hover().catch(() => {}); await page.waitForTimeout(150);
      await pc.click({ force: true }).catch(() => {}); await page.waitForTimeout(300);
      // the picture under the pointer (in a stack that hardly fans out, a lower card's centre can be covered by the next card)
      const bb = await pc.boundingBox();
      const [want, cap] = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y)?.closest('.piece'); return e ? [sourceUrl(current.slots[e.dataset.slot][e.dataset.i]), e.dataset.cap] : ['', '']; }, [bb.x + bb.width / 2, bb.y + bb.height / 2]);
      const got = opened.pop(); opened.length = 0;
      for (const p of ctx.pages()) if (p !== page) await p.close();
      if (!got) { fails++; console.log('  NOTHING OPENED', lang, board, cap); }
      if (got && got !== want) { fails++; console.log('  CLICK MISMATCH', lang, board, got, want); }
      if (got) out.push(decodeURIComponent(got).replace('https://', '').slice(0, 90) + '   <- ' + cap.slice(0, 40));
    }
    console.log(`${lang} ${board}: ${out.length} pictures opened`); out.slice(0, 8).forEach(x => console.log('   ' + x));
    await ctx.close();
  }
  await br.close(); console.log('failures:', fails);
})();
