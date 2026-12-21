// Prefetch candidates for boards, so agents only have to look and pick.
//   node kit/prefetch.js            (run from v2/)
// For each board in PLAN that has no v2/fill/<slug>.json yet: collects up to ~90 candidate images from Commons
// (decade/year categories, a few subcategories, full-text searches), downloads 250px thumbnails, and writes
// contact sheets to work/prefetch/<slug>/ (sheet0.png …, index.json, list.txt). Writes READY when a board is done.
// One request at a time with pauses — gentle on Wikimedia's rate limit.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const UA = { headers: { 'User-Agent': 'time-and-place-build/1.0 (personal project)' } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const IMG = /\.(jpe?g|png|tiff?)$/i, SKIP = /(\.svg|logo|icon|flag|map\b|karte|plan\b|signature|stamp|coat of arms|wappen|\.pdf|\.djvu|diagram|banknote)/i;

const dec = (city, d) => ({                       // generic plan for a modern decade
  cats: [`${city} in the ${d}s`, ...Array.from({ length: 10 }, (_, i) => `${d + i} in ${city}`)],
  search: [`${city} ${d}s street`, `${city} ${d}s people`, `${city} ${d}s interior`, `${city} ${d}s building`, `${city} ${d}s art`],
});
const PLAN = {
  'chisinau-1990s': { cats: ['Chișinău in the 1990s', '1991 in Chișinău', '1992 in Chișinău', 'History of Chișinău'], search: ['Chișinău 1991', 'Chisinau 1990s', 'Kishinev 1990', 'Moldova independence 1991 Chisinau'] },
  'cairo-2500-bc': { cats: ['Meidum geese', 'Seated Scribe (Louvre)', 'Pyramid of Djoser', 'Great Sphinx of Giza', 'Mastaba of Ti', 'Pyramid Texts'], search: ['Old Kingdom servant statue', 'Old Kingdom relief daily life', 'Giza pyramids 19th century photograph', 'mastaba chapel relief', 'Old Kingdom statue Egyptian Museum'] },
  'luxor-1350-bc': { cats: ['Tomb of Nebamun', 'Tomb of Sennedjem', 'TT69 (Tomb of Menna)', 'Amarna art', 'Book of the Dead of Hunefer', 'Luxor Temple'], search: ['Theban tomb painting banquet', 'Nebamun fowling', 'Karnak hypostyle', 'Amarna relief', 'Book of the Dead papyrus'] },
  'alexandria-50-bc': { cats: ['Tanagra figurines', 'Pompey\'s Pillar (Alexandria)', 'Catacombs of Kom El Shoqafa', 'Dendera Temple complex', 'Coins of Cleopatra VII'], search: ['Hellenistic figurine woman', 'Ptolemaic papyrus', 'Kom el-Dikka', 'Edfu temple', 'Cleopatra coin'] },
  'rome-1920s': dec('Rome', 1920), 'rome-1950s': dec('Rome', 1950), 'rome-1970s': dec('Rome', 1970), 'rome-1990s': dec('Rome', 1990),
  'madrid-1990s': dec('Madrid', 1990), 'moscow-1970s': dec('Moscow', 1970), 'moscow-1990s': dec('Moscow', 1990),
  'vienna-1930s': dec('Vienna', 1930), 'vienna-1940s': dec('Vienna', 1940), 'vienna-1950s': dec('Vienna', 1950), 'vienna-1970s': dec('Vienna', 1970),
  'vienna-2000s': dec('Vienna', 2000), 'vienna-2010s': dec('Vienna', 2010), 'vienna-2020s': { cats: ['Vienna in the 2020s', '2020 in Vienna', '2021 in Vienna', '2022 in Vienna', '2023 in Vienna', '2024 in Vienna'], search: ['Wien 2022 Straße', 'Vienna 2023 street', 'Vienna 2021 interior'] },
  'vienna-1800': { cats: ['Vienna in the 18th century', 'Vienna in the 1800s', 'Biedermeier interiors', 'Carl Schütz', 'Bernardo Bellotto views of Vienna'], search: ['Wien 1800 Kupferstich', 'Biedermeier Zimmer', 'Wiener Mode 1810', 'Vienna 1790 street'] },
  ...Object.fromEntries([1940, 1950, 1970, 1980, 1990, 2000, 2010, 2020].map(d => [`buenos-aires-${d}s`, dec('Buenos Aires', d)])),
};

async function api(host, params) {
  const u = `https://${host}/w/api.php?format=json&` + new URLSearchParams(params);
  for (let t = 0; t < 6; t++) {
    try { const r = await fetch(u, UA); if (r.status === 429) { await sleep(20000 * (t + 1)); continue; } const j = JSON.parse(await r.text()); await sleep(1500); return j; }
    catch { await sleep(10000 * (t + 1)); }
  }
  return {};
}
async function catFiles(name, limit = 60) {
  const j = await api('commons.wikimedia.org', { action: 'query', list: 'categorymembers', cmtitle: 'Category:' + name, cmlimit: limit, cmtype: 'file|subcat' });
  const m = j.query?.categorymembers || [];
  return { files: m.map(x => x.title).filter(t => IMG.test(t) && !SKIP.test(t)), subs: m.map(x => x.title).filter(t => t.startsWith('Category:')).map(t => t.slice(9)) };
}
async function search(q) {
  const j = await api('commons.wikimedia.org', { action: 'query', list: 'search', srnamespace: 6, srlimit: 15, srsearch: q });
  return (j.query?.search || []).map(x => x.title).filter(t => IMG.test(t) && !SKIP.test(t));
}

(async () => {
  const root = process.cwd();
  for (const [slug, plan] of Object.entries(PLAN)) {
    const out = path.join(root, 'work', 'prefetch', slug);
    if (fs.existsSync(path.join(root, 'fill', slug + '.json')) || fs.existsSync(path.join(out, 'READY'))) continue;
    fs.mkdirSync(out, { recursive: true });
    const pick = new Set(), add = (src, list, n) => { for (const f of list.slice(0, n)) if (pick.size < 90) pick.add(`${src}\t${f}`); };
    for (const c of plan.cats) {
      const { files, subs } = await catFiles(c);
      add('cat', files, 12);
      for (const s of subs.slice(0, 3)) { const r = await catFiles(s, 30); add('sub', r.files, 4); }
      if (pick.size >= 70) break;
    }
    for (const q of plan.search) { add('search', await search(q), 8); if (pick.size >= 90) break; }
    // de-duplicate on file name, keep the first source tag
    const seen = new Set(), lines = [...pick].filter(l => { const f = l.split('\t')[1]; if (seen.has(f)) return false; seen.add(f); return true; });
    fs.writeFileSync(path.join(out, 'list.txt'), lines.join('\n'));
    console.log(`${new Date().toTimeString().slice(0, 5)} ${slug}: ${lines.length} candidates, downloading`);
    try { execFileSync('node', [path.join(__dirname, 'sheet.js'), out, path.join(out, 'list.txt')], { stdio: 'inherit' }); } catch (e) { console.log(slug, 'sheet failed'); continue; }
    fs.writeFileSync(path.join(out, 'READY'), new Date().toISOString());
    console.log(`${new Date().toTimeString().slice(0, 5)} ${slug}: READY`);
  }
  console.log('prefetch done');
})();
