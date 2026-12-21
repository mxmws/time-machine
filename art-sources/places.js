// Resolve every candidate city to its Wikidata item (nearest search hit to the known coordinates).
//   node places.js  → places.json  [{name, slug, ll, qid, label, desc, km, tm}]
const { patient, log, sleep, readJSON, writeJSON, slug } = require('./common');
const tm = readJSON(__dirname + '/tm-places.json', []);
// historic art centres that have no Time Machine board yet
const extra = {
  Siena: [43.32, 11.33], Bologna: [44.49, 11.34], Naples: [40.85, 14.27], Genoa: [44.41, 8.93], Padua: [45.41, 11.88],
  Verona: [45.44, 10.99], Mantua: [45.16, 10.79], Ferrara: [44.84, 11.62], Urbino: [43.73, 12.64], Ravenna: [44.42, 12.2],
  Palermo: [38.12, 13.36], Nuremberg: [49.45, 11.08], Augsburg: [48.37, 10.9], Cologne: [50.94, 6.96], Dresden: [51.05, 13.74],
  'Düsseldorf': [51.23, 6.78], Weimar: [50.98, 11.33], Leipzig: [51.34, 12.37], 'Lübeck': [53.87, 10.69], Basel: [47.56, 7.59],
  Haarlem: [52.38, 4.64], Delft: [52.01, 4.36], Leiden: [52.16, 4.49], Utrecht: [52.09, 5.12], 'The Hague': [52.08, 4.3],
  Ghent: [51.05, 3.72], Toledo: [39.86, -4.02], Barcelona: [41.39, 2.17], Valencia: [39.47, -0.38], Lyon: [45.76, 4.84],
  Rouen: [49.44, 1.1], Arles: [43.68, 4.63], Barbizon: [48.44, 2.6], Giverny: [49.08, 1.53], 'Pont-Aven': [47.86, -3.75],
  Skagen: [57.72, 10.58], Worpswede: [53.22, 8.93], 'St Ives': [50.21, -5.48], Norwich: [52.63, 1.3], Bath: [51.38, -2.36],
  Warsaw: [52.23, 21.01], Bergen: [60.39, 5.32], Kyiv: [50.45, 30.52], 'Veliky Novgorod': [58.52, 31.27], Nara: [34.69, 135.8],
  Hangzhou: [30.27, 120.16], Suzhou: [31.3, 120.58], Nanjing: [32.06, 118.8], Kaifeng: [34.8, 114.31], Yangzhou: [32.39, 119.41],
  Agra: [27.18, 78.01], Jaipur: [26.91, 75.79], Udaipur: [24.59, 73.71], Lucknow: [26.85, 80.95], Thanjavur: [10.79, 79.14],
  Herat: [34.35, 62.2], Tabriz: [38.08, 46.29], Shiraz: [29.59, 52.58], Bukhara: [39.77, 64.42], 'Benin City': [6.34, 5.63],
  Kano: [12, 8.52], Oaxaca: [17.07, -96.73], Puebla: [19.04, -98.21], 'Santa Fe': [35.69, -105.94], Taos: [36.41, -105.57]
};
const cands = [...tm.map(p => ({ name: p.place, ll: p.ll, tm: p.years.length })),
  ...Object.entries(extra).map(([name, ll]) => ({ name, ll, tm: 0 }))];
const km = (a, b) => { const R = 6371, r = Math.PI / 180, dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r;
  const h = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const api = async p => JSON.parse(await (await patient('https://www.wikidata.org/w/api.php?format=json&' + new URLSearchParams(p))).text());

(async () => {
  const out = readJSON(__dirname + '/places.json', []), have = new Set(out.map(o => o.name));
  for (const c of cands) {
    if (have.has(c.name)) continue;
    const s = await api({ action: 'wbsearchentities', search: c.name, language: 'en', type: 'item', limit: 10 });
    const ids = (s.search || []).map(x => x.id);
    const e = ids.length ? await api({ action: 'wbgetentities', ids: ids.join('|'), props: 'claims|labels|descriptions', languages: 'en' }) : {};
    let best = null;
    ids.forEach((id, rank) => {
      const it = e.entities?.[id], v = it?.claims?.P625?.[0]?.mainsnak?.datavalue?.value; if (!v) return;
      const d = km(c.ll, [v.latitude, v.longitude]);
      if (d < 40 && (!best || rank < best.rank && d < 40)) best = { rank, id, d, label: it.labels?.en?.value, desc: it.descriptions?.en?.value };
    });
    const row = { name: c.name, slug: slug(c.name), ll: c.ll, tm: c.tm, qid: best?.id || null, label: best?.label, desc: best?.desc, km: best && Math.round(best.d) };
    out.push(row); writeJSON(__dirname + '/places.json', out);
    log(c.name, '→', row.qid, row.label, '|', row.desc, row.km + ' km');
    await sleep(3000);
  }
  log('done', out.length, 'places,', out.filter(o => !o.qid).length, 'unresolved');
})();
