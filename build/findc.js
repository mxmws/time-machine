// usage: node findc.js queries.txt out.json
// each line: id|query1;query2;...|minYear|maxYear  → up to 4 Commons images whose file name has a year in range
const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = { headers: { 'User-Agent': 'time-and-place-check/1.0 (personal project)' } };
const lines = fs.readFileSync(process.argv[2], 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
const out = fs.existsSync(process.argv[3]) ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : {};
const BAD = /(stamp|briefmarke|coin|map|plan|karte|logo|signature|grave|grab|nude|nackt|akt\b|poster|cover|sheet music|letter|lettre|scan|\.pdf|\.djvu|diagram|chart)/i;
(async () => {
  for (const line of lines) {
    const [id, qs, lo, hi] = line.split('|');
    if (out[id] && out[id].length >= 3) continue;
    const picks = [];
    for (const q of qs.split(';')) {
      const u = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=50&format=json&srsearch=' + encodeURIComponent(q);
      let j;
      for (let t = 0; t < 4; t++) { const tx = await (await fetch(u, UA)).text(); try { j = JSON.parse(tx); break; } catch { await sleep(12000); } }
      for (const t of (j && j.query ? j.query.search : []).map(s => s.title)) {
        if (!/\.(jpe?g|png|tiff?)$/i.test(t) || BAD.test(t) || picks.includes(t)) continue;
        const ys = (t.match(/(?<!\d)(1[89]\d\d|20\d\d)(?!\d)/g) || []).map(Number);
        if (ys.length && ys.every(y => y >= +lo && y <= +hi)) picks.push(t);
        if (picks.length >= 4) break;
      }
      await sleep(1800);
      if (picks.length >= 4) break;
    }
    out[id] = picks;
    console.log(id.padEnd(24), picks.length, picks[0] || '');
    fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
  }
})();
