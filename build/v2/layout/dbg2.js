// prints the cheapest wide packing options of one board with their costs (debug helper): node dbg2.js WxH slug
const { chromium } = require('playwright');
const [size, sl] = process.argv.slice(2), [W, H] = size.split('x').map(Number);
(async () => {
  const br = await chromium.launch(), page = await br.newPage({ viewport: { width: W, height: H } });
  await page.route(/^(?!http:\/\/127)/, r => r.abort());
  await page.goto('http://127.0.0.1:8765/?lang=' + (process.env.L || 'en') + '#' + sl); await page.waitForFunction(() => document.querySelector('#board .pile'));
  console.log(await page.evaluate(() => {
    const src = arrange.toString().replace('const best = options.sort((a, b) => a.cost - b.cost)[0];', 'const best = options.sort((a, b) => a.cost - b.cost)[0]; window.OPTS = options;')
      .replace('options.push({ box, map, cost: dist + 8 * Math.max(0, 1 - covered / usable) + 25 * Math.max(0, hole - .05) });', 'options.push({ box, map, cost: dist + 8 * Math.max(0, 1 - covered / usable) + 25 * Math.max(0, hole - .05), parts: [dist, 5 * Math.max(0, 1 - covered / usable), 25 * Math.max(0, hole - .05)] });');
    window.arrange = eval('(' + src + ')'); arrange();
    const f = b => [b.x, b.y, b.w, b.h].map(v => v.toFixed(0)).join(',');
    return JSON.stringify(signCuts($board.getBoundingClientRect())) + '\n' + OPTS.slice(0, 8).map(o => o.cost.toFixed(2) + ' [' + o.parts.map(v => v.toFixed(2)) + '] map ' + f(o.map) + ' ' + Object.entries(o.box).map(([k, b]) => k + ' ' + f(b)).join(' ')).join('\n');
  }));
  await br.close();
})();
