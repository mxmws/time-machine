// Prefetch v4: candidates without agent tokens, for (a) new boards of any era and (b) empty piles of existing boards.
//   node kit/prefetch4.js plan-new.json   → work/prefetch/<slug>/   (full boards; entries have decade or year)
//   node kit/prefetch4.js plan-gaps.json  → work/gaps/<slug>/       (entries have miss: [slots])
// Each folder gets list.txt, contact sheets (kit/sheet.js) and READY.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const UA = { headers: { 'User-Agent': 'time-and-place-build/1.0 (personal project)', Accept: 'application/sparql-results+json, application/json' } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const IMG = /\.(jpe?g|png|tiff?)$/i, SKIP = /(\.svg|logo|icon|flag|map\b|karte|plan\b|signature|stamp|coat of arms|wappen|\.pdf|\.djvu|diagram|banknote)/i;
async function get(url) {
  for (let t = 0; t < 6; t++) {
    try { const r = await fetch(url, UA); if (r.status === 429 || r.status >= 500) { await sleep(30000 * (t + 1)); continue; } const j = JSON.parse(await r.text()); await sleep(1500); return j; }
    catch { await sleep(10000 * (t + 1)); }
  }
  return null;
}
const commons = p => get('https://commons.wikimedia.org/w/api.php?format=json&' + new URLSearchParams(p));
const sparql = q => get('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q));
const fileOfUrl = u => 'File:' + decodeURIComponent(u.split('/Special:FilePath/')[1] || '').replace(/_/g, ' ');
const ok = f => IMG.test(f.split('|')[0]) && !SKIP.test(f.split('|')[0]);
async function cat(name, limit = 50) {
  const j = await commons({ action: 'query', list: 'categorymembers', cmtitle: 'Category:' + name, cmlimit: limit, cmtype: 'file|subcat' });
  const m = j?.query?.categorymembers || [];
  return { files: m.map(x => x.title).filter(ok), subs: m.map(x => x.title).filter(t => t.startsWith('Category:')).map(t => t.slice(9)) };
}
async function search(q, n = 12) {
  const j = await commons({ action: 'query', list: 'search', srnamespace: 6, srlimit: n, srsearch: q });
  return (j?.query?.search || []).map(x => x.title).filter(ok);
}
async function famous(qid, y0, y1) {
  const q = `SELECT ?img ?title (MAX(?sl) AS ?s) WHERE { ?item wdt:P31 wd:Q5; wdt:P18 ?img; wdt:P569 ?b; wikibase:sitelinks ?sl.
    { ?item wdt:P19 wd:${qid} } UNION { ?item wdt:P551 wd:${qid} } UNION { ?item wdt:P937 wd:${qid} }
    OPTIONAL { ?art schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?title }
    FILTER(YEAR(?b) >= ${y0 - 55} && YEAR(?b) <= ${y1 - 15}) } GROUP BY ?img ?title ORDER BY DESC(?s) LIMIT 14`;
  const j = await sparql(q); return (j?.results?.bindings || []).map(b => fileOfUrl(b.img.value) + (b.title ? '|' + b.title.value : ''));
}
async function art(qid, y0, y1) {
  // paintings, prints, posters, sculpture, murals, public art: depicting / located in the city, made in the period
  const q = `SELECT DISTINCT ?img WHERE { VALUES ?t { wd:Q3305213 wd:Q11060274 wd:Q429785 wd:Q93184 wd:Q125191 wd:Q860861 wd:Q219423 wd:Q179700 wd:Q17514 wd:Q15123870 }
    ?item wdt:P31 ?t; wdt:P18 ?img; wdt:P571 ?date.
    { ?item wdt:P180 wd:${qid} } UNION { ?item wdt:P276 wd:${qid} } UNION { ?item wdt:P1071 wd:${qid} } UNION { ?item wdt:P131 wd:${qid} }
    FILTER(YEAR(?date) >= ${y0} && YEAR(?date) <= ${y1}) } LIMIT 18`;
  const j = await sparql(q); return (j?.results?.bindings || []).map(b => fileOfUrl(b.img.value));
}
async function books(qid, y0, y1) {
  // printed works published in / set in the city / by an author born there, with a free image (Commons P18 or a free en.wikipedia lead image)
  const q = `SELECT DISTINCT ?img ?title WHERE { VALUES ?t { wd:Q7725634 wd:Q47461344 wd:Q571 wd:Q1002697 wd:Q41298 wd:Q11032 wd:Q5633421 wd:Q1980247 }
    ?item wdt:P31 ?t; wdt:P577 ?date. { ?item wdt:P291 wd:${qid} } UNION { ?item wdt:P840 wd:${qid} } UNION { ?item wdt:P50 ?a. ?a wdt:P19 wd:${qid} }
    OPTIONAL { ?item wdt:P18 ?img } OPTIONAL { ?art schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?title }
    FILTER(YEAR(?date) >= ${y0} && YEAR(?date) <= ${y1}) FILTER(BOUND(?img) || BOUND(?title)) } LIMIT 60`;
  const j = await sparql(q), rows = j?.results?.bindings || [];
  const files = rows.filter(b => b.img).map(b => fileOfUrl(b.img.value) + (b.title ? '|' + b.title.value : ''));
  const titles = [...new Set(rows.filter(b => !b.img && b.title).map(b => b.title.value))].slice(0, 50);
  if (titles.length) {
    const p = await get('https://en.wikipedia.org/w/api.php?format=json&' + new URLSearchParams({ action: 'query', prop: 'pageimages', piprop: 'name', pilicense: 'free', redirects: 1, titles: titles.join('|') }));
    const al = {}; [...(p?.query?.normalized || []), ...(p?.query?.redirects || [])].forEach(n => al[n.from] = n.to);
    const pg = {}; Object.values(p?.query?.pages || {}).forEach(x => pg[x.title] = x);
    titles.forEach(t => { const x = pg[al[al[t]] || al[t] || t]; if (x && x.pageimage) files.push(`File:${x.pageimage.replace(/_/g, ' ')}|${t}`); });
  }
  return files.filter(ok);
}
const ord = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

// hand-written sources for boards before photography / antiquity
const OLD = {
  'athens-400-bc': { cats: ['Acropolis of Athens', 'Parthenon', 'Erechtheion', 'Ancient Agora of Athens', 'Attic red-figure pottery', 'Parthenon Frieze', 'Kerameikos', 'Ancient Greek clothing in art', 'Attic grave reliefs'],
    q: ['Attic red-figure woman', 'Attic vase daily life', 'Athenian papyrus', 'ancient Greek inscription Athens', 'Pericles bust', 'Socrates bust', 'Sophocles bust'] },
  'baghdad-800': { cats: ['Maqamat al-Hariri', 'Abbasid art', 'Abbasid architecture', 'Samarra', 'Kufic script', 'Blue Quran', 'Abbasid coins', 'Ukhaidir Fortress'],
    q: ['Abbasid Baghdad', 'Harun al-Rashid', 'Abbasid manuscript', 'Abbasid lustreware', 'House of Wisdom Baghdad', 'Abbasid palace', 'al-Wasiti maqamat'] },
  'mexico-city-1500': { cats: ['Tenochtitlan', 'Codex Mendoza', 'Florentine Codex', 'Templo Mayor', 'Aztec sculpture', 'Codex Borbonicus', 'Aztec featherwork', 'Aztec calendar stone'],
    q: ['Tenochtitlan market', 'Aztec clothing codex', 'Moctezuma', 'Tlatelolco', 'Aztec temple model', 'Codex Tovar'] },
  'madrid-1650': { cats: ['Madrid in the 17th century', 'Plaza Mayor (Madrid)', 'Buen Retiro Palace', 'Paintings by Diego Velázquez', 'Royal Alcázar of Madrid', 'Juan Bautista Martínez del Mazo', '17th-century fashion in Spain'],
    q: ['Madrid 1650', 'Velázquez Las Meninas', 'Plaza Mayor Madrid 17th century', 'Calderón de la Barca', 'Spanish Golden Age book 1650'] },
  'prague-1600': { cats: ['Prague in the 17th century', 'Prague in the 16th century', 'Giuseppe Arcimboldo', 'Prague Castle in art', 'Aegidius Sadeler', 'Rudolf II', 'Charles Bridge in art'],
    q: ['Prague 1600 engraving', 'Rudolfine Prague', 'Vladislav Hall Sadeler', 'Tycho Brahe Prague', 'Kepler Prague', 'Bohemian costume 1600'] },
  'moscow-1800': { cats: ['Moscow in the 18th century', 'Moscow in the 1800s', 'Fyodor Alekseyev', 'Moscow Kremlin in art', 'Russian costumes in art', 'Moscow fire of 1812'],
    q: ['Moscow 1800 painting', 'Red Square 1801', 'Moscow 1810s street', 'Russian merchant 1800', 'Karamzin', 'Moscow Kremlin Alekseyev'] },
  'berlin-1800': { cats: ['Berlin in the 18th century', 'Berlin in the 1800s', 'Brandenburg Gate in art', 'Daniel Chodowiecki', 'Unter den Linden in art', 'Fashion in the 1800s'],
    q: ['Berlin 1800 Kupferstich', 'Berlin 1790s street', 'Chodowiecki Berlin', 'Berlin Salon 1800', 'Brandenburger Tor 1800', 'Gendarmenmarkt 1800'] },
  'new-york-1850': { cats: ['New York City in the 1850s', 'New York City in the 1840s', 'Crystal Palace (New York)', 'Five Points, Manhattan', 'Broadway in the 19th century', 'Fashion in the 1850s'],
    q: ['New York 1850 lithograph', 'Broadway 1850', 'New York 1855 street', 'Currier Ives New York 1850', 'daguerreotype New York 1850', 'Brady New York 1850s'] },
  'buenos-aires-1850': { cats: ['Buenos Aires in the 19th century', 'Buenos Aires in the 1850s', 'Carlos Morel', 'Charles Henri Pellegrini', 'Gauchos in art', 'Juan Manuel de Rosas'],
    q: ['Buenos Aires 1850', 'Buenos Aires 1840s painting', 'Pellegrini Buenos Aires', 'Buenos Aires Rosas era', 'Mazorca', 'Buenos Aires tertulia'] },
  'athens-1850': { cats: ['Athens in the 19th century', 'Athens in the 1850s', 'Old Royal Palace (Athens)', 'Photographs by James Robertson', 'Greek costumes', 'Athens in the 1860s'],
    q: ['Athens 1850', 'Athens 1850s photograph', 'Ermou street 19th century', 'Athens Otto', 'Greek fustanella 1850', 'Athens daguerreotype'] },
  'st-petersburg-1800': { cats: ['Saint Petersburg in the 18th century', 'Saint Petersburg in the 1800s', 'Benjamin Patersen', 'Fyodor Alekseyev', 'Saint Petersburg in the 1810s', 'Mikhailovsky Castle'],
    q: ['Saint Petersburg 1800', 'Paterssen Saint Petersburg', 'Nevsky Prospect 1800', 'Saint Petersburg 1799', 'Russian fashion 1800', 'Winter Palace 1800'] },
  'shanghai-1850': { cats: ['Shanghai in the 19th century', 'The Bund in the 19th century', 'Chinese export paintings', 'Qing dynasty clothing', 'Old City of Shanghai', 'Yu Garden'],
    q: ['Shanghai 1850', 'Shanghai 1860s photograph', 'Shanghai Bund 1860', 'Shanghai Taiping', 'Qing dynasty Shanghai street', 'Shanghai tea house 19th century'] },
  'mumbai-1850': { cats: ['Mumbai in the 19th century', 'Bombay in the 1850s', 'Company painting', 'Parsis in the 19th century', 'Photographs of Bombay', 'Bombay Castle'],
    q: ['Bombay 1850', 'Bombay 1855 photograph', 'Bombay 1860 street', 'Bombay Parsi 1850', 'Bombay harbour 1850', 'Bombay Company painting'] },
  'rio-de-janeiro-1850': { cats: ['Rio de Janeiro in the 19th century', 'Rio de Janeiro in the 1850s', 'Jean-Baptiste Debret', 'Johann Moritz Rugendas', 'Victor Frond', 'Paço Imperial'],
    q: ['Rio de Janeiro 1850', 'Rio de Janeiro 1850s', 'Victor Frond Rio', 'Rio Imperial 1850', 'Rua do Ouvidor 19th century', 'Pedro II Rio 1850'] },
};

(async () => {
  const planFile = process.argv[2], plan = JSON.parse(fs.readFileSync(planFile, 'utf8')), root = process.cwd();
  for (const b of plan) {
    const gap = !!b.miss, out = path.join(root, 'work', gap ? 'gaps' : 'prefetch', b.slug);
    if (!gap && fs.existsSync(path.join(root, 'fill', b.slug + '.json'))) continue;
    if (fs.existsSync(path.join(out, 'READY'))) continue;
    fs.mkdirSync(out, { recursive: true });
    const lines = [], seen = new Set(), add = (slot, list, n) => { for (const f of list.slice(0, n)) { const k = f.split('|')[0]; if (!seen.has(k)) { seen.add(k); lines.push(`${slot}\t${f}`); } } };
    const y0 = b.decade || b.year - 25, y1 = b.decade ? b.decade + 9 : b.year + 25, want = s => !gap || b.miss.includes(s);
    const names = [b.city, b.alias].filter(Boolean), d = b.decade;
    if (want('famous')) add('famous', await famous(b.qid, y0, y1), 10);
    if (want('book')) add('book', await books(b.qid, d ? y0 - 2 : y0, y1), 14);
    if (want('canvas')) add('canvas', await art(b.qid, y0, y1), 14);
    if (OLD[b.slug]) {
      for (const c of OLD[b.slug].cats) { const r = await cat(c, 40); add('cat', r.files, 10); for (const s of r.subs.slice(0, 2)) add('sub', (await cat(s, 20)).files, 4); }
      for (const q of OLD[b.slug].q) add('search', await search(q, 10), 6);
    } else if (!gap) {
      const C = b.decade ? names.flatMap(n => [`${n} in the ${d}s`, ...Array.from({ length: 10 }, (_, i) => `${d + i} in ${n}`)]) : names.flatMap(n => [`${n} in the ${ord(Math.floor(b.year / 100) + 1)} century`, `${n} in the ${Math.floor(b.year / 10) * 10}s`]);
      for (const c of C) { const r = await cat(c); add('cat', r.files, 10); for (const s of r.subs.slice(0, 3)) add('sub', (await cat(s, 30)).files, 4); if (lines.length >= 90) break; }
      for (const q of [`${b.city} ${d || b.year}s street`, `${b.city} ${d || b.year}s people`, `${b.city} ${d || b.year}s interior`]) { if (lines.length >= 100) break; add('search', await search(q), 8); }
    }
    if (gap) {
      const n = names[0], m = n.replace(/ /g, ' ');
      const Q = {
        canvas: [`${n} ${d}s painting`, `${n} ${d}s poster`, `${n} mural ${d}s`, `${n} sculpture ${d + 5}`, `${n} ${d}s exhibition poster`, `${n} street art ${d + 5}`],
        interior: [`${n} interior ${d}s`, `${n} café interior ${d}s`, `${n} ${d}s shop interior`, `${n} station interior ${d + 5}`, `${n} apartment interior ${d}s`, `${n} restaurant interior ${d + 5}`],
        book: [`${n} ${d}s book cover`, `${n} ${d}s magazine cover`, `${n} ${d}s newspaper`, `${n} bookshop ${d}s`, `${n} book fair ${d + 5}`, `${n} ${d}s comic`],
        famous: [], people: [`${n} ${d}s people`, `${n} ${d}s fashion`, `${n} ${d}s crowd`], building: [`${n} ${d}s building`, `${n} built ${d + 5}`, `${n} architecture ${d}s`],
        street: [`${n} ${d}s street`],
      };
      for (const s of b.miss) {
        if (s === 'interior') { const r = await cat(`Interiors in ${n}`, 40); add('interior', r.files, 6); }
        for (const q of Q[s] || []) add(s, await search(q, 10), 6);
      }
    }
    fs.writeFileSync(path.join(out, 'list.txt'), lines.join('\n'));
    console.log(`${new Date().toTimeString().slice(0, 5)} ${b.slug}: ${lines.length} candidates`);
    if (lines.length) { try { execFileSync('node', [path.join(__dirname, 'sheet.js'), out, path.join(out, 'list.txt')], { stdio: 'inherit', timeout: 20 * 60000, env: { ...process.env, UV_USE_IO_URING: '0' } }); } catch { console.log(b.slug, 'sheet failed'); continue; } }
    fs.writeFileSync(path.join(out, 'READY'), new Date().toISOString());
    console.log(`${new Date().toTimeString().slice(0, 5)} ${b.slug}: READY`);
  }
  console.log('prefetch4 done', planFile);
})();
