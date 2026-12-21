// Preview candidates: node sheet.js <workdir> <list.txt>
// list.txt: one candidate per line: "slot<TAB>File:name" or "slot<TAB>File:name|Article". Lines starting with # are ignored.
// Downloads 250px thumbnails into <workdir>/th/ (cached between runs), writes <workdir>/index.json and contact sheets
// <workdir>/sheetN.png (30 per sheet, each labelled "index slot filename"). Prints files that do not exist.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const UA = { headers: { 'User-Agent': 'time-and-place-build/1.0 (personal project)' } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [dir, listFile] = process.argv.slice(2);
const items = fs.readFileSync(listFile, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#'))
  .map(s => { const [slot, f] = s.split('\t'); return { slot, f }; }).filter(x => x.f && x.f.startsWith('File:'));
fs.mkdirSync(dir + '/th', { recursive: true });
// thumbnail name: readable part + a short hash of the full name, so non-Latin names never collide
const crypto = require('crypto');
const key = f => { const n = f.split('|')[0].slice(5); return n.replace(/[^\w.-]+/g, '_').slice(0, 80) + '-' + crypto.createHash('md5').update(n).digest('hex').slice(0, 8); };
async function api(params) {
  const u = 'https://en.wikipedia.org/w/api.php?format=json&' + new URLSearchParams(params);
  for (let t = 0; t < 6; t++) {
    try { const r = await fetch(u, UA); if (r.status === 429) { await sleep(15000 * (t + 1)); continue; } return JSON.parse(await r.text()); }
    catch { await sleep(8000); }
  }
  return {};
}
(async () => {
  const files = [...new Set(items.map(i => i.f.split('|')[0]))];
  const need = files.filter(f => !fs.existsSync(`${dir}/th/${key(f)}.jpg`));
  const thumb = {}, missing = [];
  for (let i = 0; i < need.length; i += 40) {
    const b = need.slice(i, i + 40);
    const j = await api({ action: 'query', prop: 'imageinfo', iiprop: 'url', iiurlwidth: 250, titles: b.join('|') });
    const norm = {}; (j.query?.normalized || []).forEach(n => norm[n.to] = n.from);
    for (const p of Object.values(j.query?.pages || {})) {
      const orig = norm[p.title] || p.title;
      if (!p.imageinfo) { missing.push(orig); continue; }
      thumb[orig] = p.imageinfo[0].thumburl || p.imageinfo[0].url;
    }
    await sleep(1500);
  }
  for (const [f, url] of Object.entries(thumb)) {
    for (let t = 0; t < 5; t++) {
      try {
        const r = await fetch(url, UA);
        if (r.status === 429) { await sleep(10000 * (t + 1)); continue; }
        if (r.ok) fs.writeFileSync(`${dir}/th/${key(f)}.jpg`, Buffer.from(await r.arrayBuffer()));
        break;
      } catch { await sleep(5000); }
    }
    await sleep(900);
  }
  const index = items.map((it, n) => ({ n, slot: it.slot, f: it.f, thumb: `${dir}/th/${key(it.f)}.jpg` }));
  fs.writeFileSync(dir + '/index.json', JSON.stringify(index, null, 1));
  execFileSync(process.env.PYTHON || 'python3', ['-I', path.join(__dirname, 'sheet.py'), dir], { stdio: 'inherit' });
  if (missing.length) console.log('MISSING (no such file):\n' + missing.join('\n'));
})();
