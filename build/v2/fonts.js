// Downloads the Google Fonts used by the page into <site>/fonts/ and writes fonts/fonts.css with local URLs.
const fs = require('fs'), path = require('path');
const [tpl, site] = process.argv.slice(2);
const href = fs.readFileSync(tpl, 'utf8').match(/href="(https:\/\/fonts\.googleapis\.com\/css2\?[^"]+)"/)[1].replace(/&amp;/g, '&');
const UA = { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let css = await (await fetch(href, UA)).text();
  const dir = path.join(site, 'fonts'); fs.mkdirSync(dir, { recursive: true });
  const urls = [...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]))];
  let n = 0, bytes = 0;
  for (const u of urls) {
    const name = u.split('/').slice(-3).join('-').replace(/[^\w.-]/g, '_');
    const f = path.join(dir, name);
    if (!fs.existsSync(f)) { for (let t = 0; t < 4; t++) { try { const r = await fetch(u, UA); if (r.ok) { fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); break; } } catch {} await sleep(2000); } }
    if (fs.existsSync(f)) { bytes += fs.statSync(f).size; n++; }
    css = css.split(u).join(name);
  }
  fs.writeFileSync(path.join(dir, 'fonts.css'), css);
  console.log('fonts:', n, 'of', urls.length, 'files,', (bytes / 1e6).toFixed(1), 'MB');
})();
