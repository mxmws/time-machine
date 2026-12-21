// Find candidate images. Prints one "File:..." per line (images only).
//   node search.js cat "Paris in the 1930s" [limit]      files in a Commons category (subcategories are listed as "Category:...")
//   node search.js search "Paris 1935 street" [limit]    Commons full-text file search
//   node search.js wiki "Article title"                  images used in an English Wikipedia article
//   node search.js lead "Article title" ["Title 2" ...]  each article's lead image (any license, e.g. book covers) as "File:x|Article"
// The machine's IP is shared with other agents: run one request at a time; the script retries on rate limits.
const UA = { headers: { 'User-Agent': 'time-and-place-build/1.0 (personal project)' } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const IMG = /\.(jpe?g|png|tiff?)$/i, SKIP = /(\.svg|logo|icon|flag|map\b|karte|signature|stamp|coat of arms|wappen|\.pdf|\.djvu)/i;
async function api(host, params) {
  const u = `https://${host}/w/api.php?format=json&` + new URLSearchParams(params);
  for (let t = 0; t < 6; t++) {
    try {
      const r = await fetch(u, UA);
      if (r.status === 429) { await sleep(15000 * (t + 1)); continue; }
      return JSON.parse(await r.text());
    } catch { await sleep(8000 * (t + 1)); }
  }
  return {};
}
(async () => {
  const [mode, ...args] = process.argv.slice(2), out = [];
  if (mode === 'cat') {
    const j = await api('commons.wikimedia.org', { action: 'query', list: 'categorymembers', cmtitle: 'Category:' + args[0].replace(/^Category:/, ''), cmlimit: args[1] || 200, cmtype: 'file|subcat' });
    for (const m of j.query?.categorymembers || []) if (m.title.startsWith('Category:') || (IMG.test(m.title) && !SKIP.test(m.title))) out.push(m.title);
  } else if (mode === 'search') {
    const j = await api('commons.wikimedia.org', { action: 'query', list: 'search', srnamespace: 6, srlimit: args[1] || 40, srsearch: args[0] });
    for (const m of j.query?.search || []) if (IMG.test(m.title) && !SKIP.test(m.title)) out.push(m.title);
  } else if (mode === 'wiki') {
    const j = await api('en.wikipedia.org', { action: 'query', prop: 'images', imlimit: 'max', titles: args[0], redirects: 1 });
    Object.values(j.query?.pages || {}).forEach(p => (p.images || []).forEach(i => IMG.test(i.title) && !SKIP.test(i.title) && out.push(i.title)));
  } else if (mode === 'lead') {
    for (let i = 0; i < args.length; i += 50) {
      const b = args.slice(i, i + 50);
      const j = await api('en.wikipedia.org', { action: 'query', prop: 'pageimages', piprop: 'name', pilicense: 'any', redirects: 1, titles: b.join('|') });
      const al = {}; [...(j.query?.normalized || []), ...(j.query?.redirects || [])].forEach(n => al[n.from] = n.to);
      const pg = {}; Object.values(j.query?.pages || {}).forEach(p => pg[p.title] = p);
      b.forEach(t => { const p = pg[al[al[t]] || al[t] || t]; out.push(p && p.pageimage ? `File:${p.pageimage.replace(/_/g, ' ')}|${t}` : `NONE|${t}`); });
      await sleep(1200);
    }
  } else {
    console.error('modes: cat | search | wiki | lead'); process.exit(1);
  }
  console.log(out.join('\n'));
  await sleep(1200);
})();
