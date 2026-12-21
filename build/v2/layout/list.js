// prints shown boards with their pile counts (from the page itself): slug piles pictures counts
const { chromium } = require('playwright');
(async () => {
  const br = await chromium.launch(), page = await br.newPage();
  await page.route(/\.(webp|woff2)$|^(?!http:\/\/127\.0\.0\.1)/, r => r.abort());
  await page.goto('http://127.0.0.1:8765/?lang=en');
  await page.waitForFunction(() => document.querySelector('#board .pile'));
  const rows = await page.evaluate(() => PERIODS.map(p => { const K = ['people','street','building','canvas','interior','book','famous']; const c = K.map(k => Math.min(3, (p.slots[k] || []).length)); return [slug(p), c.filter(Boolean).length, c.reduce((a, b) => a + b, 0), c.join('')]; }));
  console.log(rows.map(r => r.join(' ')).join('\n'));
  await br.close();
})();
