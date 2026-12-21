// find a board that crashes or hangs the page: renders boards one by one, prints each slug before rendering
const { chromium } = require('playwright');
const [size, lang, from, to] = process.argv.slice(2); const [W, H] = size.split('x').map(Number);
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: W, height: H } });
  await ctx.route(/^(?!http:\/\/127\.0\.0\.1:8765)/, r => r.abort());
  const TINY = Buffer.from('UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==', 'base64');
  await ctx.route(/\.webp$/, r => r.fulfill({ status: 200, contentType: 'image/webp', body: TINY }));
  const page = await ctx.newPage(); await page.goto(`http://127.0.0.1:8765/?lang=${lang}`);
  await page.waitForFunction(() => document.querySelector('#board .pile'));
  const slugs = await page.evaluate(() => PERIODS.map(slug));
  const cdp = await ctx.newCDPSession(page);
  for (let i = +from; i < +to; i++) {
    const t = Date.now();
    try { await page.evaluate(async s => { render(PERIODS.find(x => slug(x) === s)); await document.fonts.ready; mapSeq++; cancelAnimationFrame(raf); $map.classList.remove('moving', 'raster'); view = null; const p = PERIODS.find(x => slug(x) === s); viewTo(wx(p.place), wy(p.place), MAP_SPAN, 0); fitMapLabels(); }, slugs[i]); }
    catch (e) { console.log('CRASH', i, slugs[i], e.message.split('\n')[0]); break; }
    const m = await cdp.send('Runtime.getHeapUsage'); const rss = require('child_process').execSync("ps -C chrome-headless-shell -o rss= | sort -n | tail -1").toString().trim(); const dt = Date.now() - t;
    if (dt > 300 || i % 20 === 0) console.log(i, slugs[i], dt + 'ms', Math.round(m.usedSize / 1e6) + 'MB', 'maxrss', Math.round(rss/1024) + 'MB');
  }
  await br.close();
})();
