// Opens one picture with the mouse, as a visitor does, and reports page errors and the tab that opens.
//   node clicktest.js <lang> <board-slug>
const { chromium } = require('playwright');
const [lang = 'de', board = 'london-1920s'] = process.argv.slice(2);
(async () => {
  const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route(/^(?!http:\/\/127\.0\.0\.1:8765)/, r => r.abort());
  const page = await ctx.newPage(); page.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await page.goto(`http://127.0.0.1:8765/?lang=${lang}&n=1#${board}`);
  await page.waitForFunction(() => document.querySelector('#board .pile') && CAPS.en);
  console.log('window.open is the page\'s open():', await page.evaluate(() => window.open === window.openPicture));
  const pops = []; ctx.on('page', p => pops.push(p));
  const pc = (await page.$$('#board .piece'))[0];
  await (await pc.evaluateHandle(e => e.closest('.pile'))).hover(); await page.waitForTimeout(200);
  await pc.click({ force: true }); await page.waitForTimeout(1500);
  console.log('expected:', await pc.evaluate(e => sourceUrl(current.slots[e.dataset.slot][e.dataset.i])));
  console.log('opened tabs:', pops.map(p => p.url()));
  await br.close();
})();
