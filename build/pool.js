// usage: node pool.js <outdir> <filterRegex|-> <source> [source...]
// source = "wiki:Article title" (images used in an English Wikipedia article) or "cat:Category name" (files in a Commons category)
// writes <outdir>/list.json with [localThumb, "File:name"] for review sheets
const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = { headers: { 'User-Agent': 'time-and-place-check/1.0 (personal project)' } };
const [out, filter, ...sources] = process.argv.slice(2);
const re = filter === '-' ? null : new RegExp(filter, 'i');
const SKIP = /(\.svg|\.gif|\.ogg|\.webm|\.pdf|\.djvu|icon|logo|flag|map|commons-logo|wiki|symbol|signature|stamp)/i;
async function api(host, params) {
  const u = `https://${host}/w/api.php?format=json&` + new URLSearchParams(params);
  for (let t = 0; t < 5; t++) { const tx = await (await fetch(u, UA)).text(); try { return JSON.parse(tx); } catch { await sleep(10000); } }
  return {};
}
(async () => {
  let files = [];
  for (const s of sources) {
    if (s.startsWith('wiki:')) {
      const j = await api('en.wikipedia.org', { action: 'query', prop: 'images', imlimit: 'max', titles: s.slice(5), redirects: 1 });
      Object.values(j.query?.pages || {}).forEach(p => (p.images || []).forEach(i => files.push(i.title)));
    } else if (s.startsWith('cat:')) {
      const j = await api('commons.wikimedia.org', { action: 'query', list: 'categorymembers', cmtitle: 'Category:' + s.slice(4), cmtype: 'file', cmlimit: 200 });
      (j.query?.categorymembers || []).forEach(m => files.push(m.title));
    }
    await sleep(1200);
  }
  files = [...new Set(files)].filter(f => !SKIP.test(f) && (!re || re.test(f)));
  const list = [];
  for (let i = 0; i < files.length; i += 40) {
    const b = files.slice(i, i + 40);
    const j = await api('commons.wikimedia.org', { action: 'query', prop: 'imageinfo', iiprop: 'url', iiurlwidth: 200, titles: b.join('|') });
    for (const p of Object.values(j.query?.pages || {})) {
      const th = p.imageinfo && p.imageinfo[0] && p.imageinfo[0].thumburl; if (!th) continue;
      const f = `${out}/${String(list.length).padStart(3, '0')}.jpg`;
      try { const r = await fetch(th, UA); if (r.ok) fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); } catch {}
      list.push([f, p.title]); await sleep(+process.env.SLOW||350);
    }
    await sleep(1000);
  }
  fs.writeFileSync(out + '/list.json', JSON.stringify(list));
  console.log(files.length, 'files,', list.length, 'thumbs');
})();
