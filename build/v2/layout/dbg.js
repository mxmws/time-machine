// prints the packing candidates for one board (debug helper): node dbg.js WxH slug
const { chromium } = require('playwright');
const [size, sl] = process.argv.slice(2), [W, H] = size.split('x').map(Number);
(async () => {
  const br = await chromium.launch(), page = await br.newPage({ viewport: { width: W, height: H } });
  await page.route(/^(?!http:\/\/127)/, r => r.abort());
  await page.goto('http://127.0.0.1:8765/?lang=en#' + sl); await page.waitForFunction(() => document.querySelector('#board .pile'));
  console.log(await page.evaluate(() => {
    const bd = $board.getBoundingClientRect(), K = bd.width / bd.height, out = [];
    const t = $content.querySelector('.title').getBoundingClientRect();
    out.push('K ' + K.toFixed(3) + ' tall ' + tall + ' titleBottom% ' + ((t.bottom - bd.top) / bd.height * 100).toFixed(1));
    $content.querySelectorAll('.pile').forEach(p => out.push(p.dataset.slot + ' ' + ['--x', '--y', '--w', '--h'].map(v => p.style.getPropertyValue(v)).join(' ')));
    out.push('map ' + ['left', 'top', 'width', 'height'].map(v => $map.style[v]).join(' '));
    return out.join('\n');
  }));
  await br.close();
})();
