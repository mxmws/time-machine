// usage: node mixsheet.js list.txt outdir   — each line "File:xxx" or a Wikipedia title; downloads a small preview of each
const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = { headers: { 'User-Agent': 'time-and-place-check/1.0 (personal project)' } };
const items = fs.readFileSync(process.argv[2], 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
const out = process.argv[3];
(async () => {
  const wiki = items.filter(t => !t.startsWith('File:')), src = {};
  for (let i = 0; i < wiki.length; i += 50) {
    const b = wiki.slice(i, i + 50);
    const u = 'https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=220&redirects=1&format=json&titles=' + encodeURIComponent(b.join('|'));
    const j = await (await fetch(u, UA)).json();
    const al = {}; [...(j.query.normalized || []), ...(j.query.redirects || [])].forEach(n => al[n.from] = n.to);
    const pg = {}; Object.values(j.query.pages).forEach(p => pg[p.title] = p);
    b.forEach(t => { const p = pg[al[al[t]] || al[t] || t]; src[t] = p && p.thumbnail && p.thumbnail.source; });
  }
  const list = [];
  for (let n = 0; n < items.length; n++) {
    const t = items[n], f = out + '/' + String(n).padStart(3, '0') + '.jpg';
    const url = t.startsWith('File:') ? 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(t.slice(5)) + '?width=220' : src[t];
    try { if (url) { const r = await fetch(url, UA); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); } } catch (e) {}
    list.push([f, t.replace(/^File:/, 'F:')]); await sleep(+process.env.SLOW||700);
  }
  fs.writeFileSync(out + '/list.json', JSON.stringify(list));
})();
