// usage: node rev.js <outdir> <period,period,...>  — downloads small lead-image thumbnails for review
const fs = require('fs');
const WIKI = new Function(fs.readFileSync(__dirname + '/wikidata.js', 'utf8') + ';return WIKI')();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const out = process.argv[2], want = process.argv[3].split(',');
const UA = { headers: { 'User-Agent': 'time-and-place-check/1.0 (personal project)' } };
(async () => {
  const rows = [];
  for (const per of want) for (const k in WIKI[per]) WIKI[per][k].forEach(t => rows.push([per, k, t]));
  const titles = [...new Set(rows.map(r => r[2]))], src = {};
  for (let i = 0; i < titles.length; i += 50) {
    const b = titles.slice(i, i + 50);
    const u = 'https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=220&redirects=1&format=json&titles=' + encodeURIComponent(b.join('|'));
    const j = await (await fetch(u, UA)).json();
    const al = {}; [...(j.query.normalized || []), ...(j.query.redirects || [])].forEach(n => al[n.from] = n.to);
    const pg = {}; Object.values(j.query.pages).forEach(p => pg[p.title] = p);
    b.forEach(t => { const p = pg[al[al[t]] || al[t] || t]; src[t] = p && p.thumbnail && p.thumbnail.source; });
    await sleep(1200);
  }
  const list = []; let n = 0;
  for (const [per, k, t] of rows) {
    const f = out + '/' + String(n++).padStart(3, '0') + '.jpg';
    try { const r = await fetch(src[t], UA); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); } catch (e) {}
    list.push([f, per + ' ' + k + ': ' + t]); await sleep(250);
  }
  fs.writeFileSync(out + '/list.json', JSON.stringify(list));
})();
