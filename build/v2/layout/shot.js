// Screenshots of boards for layout review.
// usage: node shot.js <outdir> <WxH> <lang> <slug>[,<slug>...] [open|hover=<pileIndex>]
//   open: every pile fanned out (class .open), to see where expanded pictures go
// Needs the test server: node build/v2/testserver.js (port 8765). Only localhost is reached; everything else is blocked.
const { chromium } = require('playwright');
const fs = require('fs'), PAGE = process.env.PAGE || '/';   // PAGE=/review-before.html: the page before the layout work
const [out, size, lang, slugs, mode = ''] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: W < 900, timezoneId: 'Europe/Paris' });
  // the published copy loads pictures from the picture site: serve them from the local folder instead
  await ctx.route(/^(?!http:\/\/127\.0\.0\.1:8765)/, r => { const m = /pages\.dev\/([0-9a-f]+\.webp)$/.exec(r.request().url());
    if (m && fs.existsSync('img/' + m[1])) return r.fulfill({ contentType: 'image/webp', body: fs.readFileSync('img/' + m[1]) }); return r.abort(); });
  const page = await ctx.newPage();
  let n = 0; for (const slug of slugs.split(",")) {
    await page.goto(`http://127.0.0.1:8765${PAGE}?lang=${lang}&n=${n++}#${slug}`);
    await page.waitForFunction(() => document.querySelector('#board .pile'));
    await page.waitForTimeout(400); await page.waitForFunction(() => [...document.querySelectorAll('#board .piece img')].every(i => i.complete), null, { timeout: 15000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1800);   // drop-in animation, pictures
    if (mode === 'open') await page.evaluate(() => document.querySelectorAll('#board .pile').forEach(p => p.classList.add('open')));
    if (mode.startsWith('hover=')) { const p = (await page.$$('#board .pile'))[+mode.slice(6)]; if (p) { const b = await p.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); } }
    if (mode) await page.waitForTimeout(900);
    await page.screenshot({ path: `${out}/${slug}_${lang}_${size}${mode ? '_' + mode.replace('=', '') : ''}.png` });
  }
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
