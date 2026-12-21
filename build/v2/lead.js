// node lead.js <in.js> <outdir> : resolves titles to lead images (any license), downloads 160px thumbs, writes list.json [thumb, label, File:name]
const fs = require('fs'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = { headers: { 'User-Agent': 'time-and-place-check/1.0 (personal project)' } };
const data = require(require('path').resolve(process.argv[2])), out = process.argv[3];
(async () => {
  const titles = [...new Set(Object.values(data).flat().filter(t => !t.startsWith('File:')))], lead = {};
  for (let i = 0; i < titles.length; i += 50) {
    const b = titles.slice(i, i + 50);
    const u = 'https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=name&pilicense=any&redirects=1&format=json&titles=' + encodeURIComponent(b.join('|'));
    let j; for (let t = 0; t < 6; t++) { const tx = await (await fetch(u, UA)).text(); try { j = JSON.parse(tx); break; } catch { await sleep(15000); } }
    const al = {}; [...(j.query.normalized || []), ...(j.query.redirects || [])].forEach(n => al[n.from] = n.to);
    const pg = {}; Object.values(j.query.pages).forEach(p => pg[p.title] = p);
    b.forEach(t => { const p = pg[al[al[t]] || al[t] || t]; lead[t] = p && p.pageimage; });
    await sleep(1500);
  }
  const list = []; let n = 0;
  for (const [per, items] of Object.entries(data)) for (const t of items) {
    const file = t.startsWith('File:') ? t.slice(5) : lead[t] && lead[t].replace(/_/g, ' ');
    const f = `${out}/${String(n++).padStart(3, '0')}.jpg`;
    if (file) { for (let k = 0; k < 3; k++) { try { const r = await fetch('https://en.wikipedia.org/wiki/Special:FilePath/' + encodeURIComponent(file) + '?width=160', UA); if (r.ok) { fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); break; } } catch {} await sleep(4000); } }
    list.push([f, per.replace(/-\d+$/, s => s) + ': ' + (file ? t.replace(/^File:/, '') : 'NONE ' + t), file ? 'File:' + file + (t.startsWith('File:') ? '' : '|' + t) : null]);
    await sleep(500);
  }
  fs.writeFileSync(out + '/list.json', JSON.stringify(list));
  console.log(list.filter(x => !x[2]).map(x => x[1]).join('\n'));
})();
