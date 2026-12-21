// Art edition, test with epochs instead of centuries (styles/proposals/art-epochs.html).
// Each city goes through the epochs and styles of its region (Gothic → Renaissance → … → Contemporary in Europe,
// Ilkhanid → Safavid → Qajar in Persia, Edo → Meiji → Taishō in Japan …); a board is one epoch in one city,
// made where the collection has at least MIN works for it.
// Pictures: the art collection on the VPS (catalog copied to build/styles/art/catalog.json — metadata only).
// Writes styles/proposals/art-epochs-data.js and build/styles/art/needed-epochs.txt (hashes to copy into art-img/).
//   node build/styles/art-epochs.js
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const CAT = JSON.parse(fs.readFileSync(path.join(__dirname, "art", "catalog.json"), "utf8"));
const MAIN = fs.readFileSync(path.join(ROOT, "styles", "proposals", "data.js"), "utf8");
const land = JSON.parse(MAIN.match(/"land":("(?:[^"\\]|\\.)*")/)[1]);
const NOW = 2030;

// epochs of each region: [key, first year, last year] — one after another, no overlaps
// (names in eleven languages: ERA_NAMES in styles/proposals/art-i18n.js)
const MODERN_EU = [["avant-garde", 1905, 1918], ["modernism", 1919, 1944], ["post-war", 1945, 1969], ["contemporary", 1970, NOW]];
const REGION = {
  italy: [["gothic", 1200, 1419], ["early-renaissance", 1420, 1489], ["high-renaissance", 1490, 1529], ["mannerism", 1530, 1599],
    ["baroque", 1600, 1719], ["rococo", 1720, 1789], ["neoclassicism", 1790, 1829], ["romanticism", 1830, 1859], ["realism", 1860, 1889],
    ["belle-epoque", 1890, 1914], ["modernism", 1915, 1944], ["post-war", 1945, 1969], ["contemporary", 1970, NOW]],
  france: [["gothic", 1150, 1499], ["renaissance", 1500, 1599], ["baroque", 1600, 1714], ["rococo", 1715, 1773], ["neoclassicism", 1774, 1819],
    ["romanticism", 1820, 1847], ["realism", 1848, 1869], ["impressionism", 1870, 1885], ["post-impressionism", 1886, 1904], ...MODERN_EU],
  low: [["gothic", 1200, 1419], ["early-netherlandish", 1420, 1519], ["northern-renaissance", 1520, 1584], ["golden-age", 1585, 1702],
    ["rococo", 1703, 1789], ["neoclassicism", 1790, 1829], ["romanticism", 1830, 1859], ["realism", 1860, 1879], ["impressionism", 1880, 1904], ...MODERN_EU],
  central: [["gothic", 1200, 1489], ["northern-renaissance", 1490, 1599], ["baroque", 1600, 1739], ["rococo", 1740, 1779], ["neoclassicism", 1780, 1814],
    ["romanticism", 1815, 1847], ["realism", 1848, 1889], ["art-nouveau", 1890, 1909], ["expressionism", 1910, 1918],
    ["modernism", 1919, 1944], ["post-war", 1945, 1969], ["contemporary", 1970, NOW]],
  russia: [["baroque", 1700, 1761], ["neoclassicism", 1762, 1829], ["romanticism", 1830, 1859], ["peredvizhniki", 1860, 1889],
    ["silver-age", 1890, 1916], ["avant-garde", 1917, 1931], ["socialist-realism", 1932, 1955], ["contemporary", 1956, NOW]],
  ottoman: [["byzantine", 330, 1452], ["ottoman-classical", 1453, 1699], ["tulip-era", 1700, 1774], ["late-ottoman", 1775, 1922], ["modernism", 1923, 1969], ["contemporary", 1970, NOW]],
  persia: [["ilkhanid", 1256, 1352], ["timurid", 1353, 1500], ["safavid", 1501, 1735], ["qajar", 1736, 1924], ["pahlavi", 1925, 1978], ["contemporary", 1979, NOW]],
  bengal: [["mughal", 1576, 1756], ["company", 1757, 1839], ["kalighat", 1840, 1899], ["bengal-school", 1900, 1946], ["contemporary", 1947, NOW]],
  china: [["yuan", 1271, 1367], ["ming", 1368, 1643], ["qing", 1644, 1911], ["modernism", 1912, 1948], ["contemporary", 1949, NOW]],
  suzhou: [["yuan", 1271, 1367], ["ming", 1368, 1459], ["wu-school", 1460, 1643], ["qing", 1644, 1911], ["modernism", 1912, 1948], ["contemporary", 1949, NOW]],
  japan: [["edo", 1603, 1867], ["meiji", 1868, 1911], ["taisho", 1912, 1925], ["showa", 1926, 1988], ["contemporary", 1989, NOW]],
  usa: [["hudson-river", 1825, 1869], ["gilded-age", 1870, 1899], ["modernism", 1900, 1944], ["post-war", 1945, 1969], ["contemporary", 1970, NOW]],
};
// a city's own epoch where its art is known by it
const OWN = { Weimar: { modernism: [["bauhaus", 1919, 1925], ["modernism", 1926, 1944]] } };

// places west → east, [lat, lon], region, tiers used (1 made here, 2 artist worked here, dated, 3 artist of the city),
// most works one artist may have on a board, historic names
const CITIES = {
  "New York": [40.71, -74, "usa", [1, 2]],
  "Pont-Aven": [47.86, -3.75, "france", [1]],
  "Paris": [48.86, 2.35, "france", [1, 2]],
  "Bruges": [51.21, 3.22, "low", [1, 2]],
  "Arles": [43.68, 4.63, "france", [1], 18],
  "Haarlem": [52.38, 4.64, "low", [1, 2]],
  "Amsterdam": [52.37, 4.9, "low", [1, 2]],
  "Siena": [43.32, 11.33, "italy", [1]],
  "Weimar": [50.98, 11.33, "central", [1, 2]],
  "Munich": [48.14, 11.58, "central", [1, 2]],
  "Ferrara": [44.84, 11.62, "italy", [1, 2, 3]],
  "Venice": [45.44, 12.34, "italy", [1, 2]],
  "Berlin": [52.52, 13.4, "central", [1, 2]],
  "Prague": [50.08, 14.44, "central", [1, 2, 3]],
  "Vienna": [48.21, 16.37, "central", [1, 2]],
  "Budapest": [47.5, 19.04, "central", [1, 2, 3]],
  "Istanbul": [41.01, 28.98, "ottoman", [1, 3], 18],
  "St. Petersburg": [59.94, 30.31, "russia", [1, 2]],
  "Moscow": [55.76, 37.62, "russia", [1, 2]],
  "Tabriz": [38.08, 46.29, "persia", [1]],
  "Isfahan": [32.65, 51.67, "persia", [1]],
  "Kolkata": [22.57, 88.36, "bengal", [1]],
  "Suzhou": [31.3, 120.62, "suzhou", [1, 3], 18],
  "Tokyo": [35.68, 139.69, "japan", [1, 3]],
};
const ALIAS = (place, from, to) => ({
  Istanbul: from < 1923 ? "Constantinople" : null,
  Kolkata: from < 2001 ? "Calcutta" : null,
  Tokyo: to < 1868 ? "Edo" : null,
  "St. Petersburg": from >= 1914 && to <= 1924 ? "Petrograd" : from >= 1924 && to <= 1991 ? "Leningrad" : null,
})[place] || null;
// left / right: one line round the earth, eastward overall without long zigzags (north and south of the Alps in turn)
const ROUTE = ["New York", "Pont-Aven", "Arles", "Paris", "Bruges", "Haarlem", "Amsterdam", "Weimar", "Berlin", "Munich", "Siena", "Ferrara",
  "Venice", "Prague", "Vienna", "Budapest", "Istanbul", "St. Petersburg", "Moscow", "Tabriz", "Isfahan", "Kolkata", "Suzhou", "Tokyo"];
const SLUG = c => c.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
const CATSLUG = { "St. Petersburg": "st-petersburg" };

const KINDS = ["painting", "book", "paper", "sculpture", "object"];
const TYPE = {
  book: ["Q48498", "Q8362", "Q678664", "Q727715", "Q4307822", "Q1190781", "Q87167"],
  paper: ["Q93184", "Q11060274", "Q11835431", "Q18219090", "Q18218093", "Q18887969", "Q15123870", "Q5078274", "Q12043905"],
  sculpture: ["Q860861", "Q179700", "Q245117", "Q2293362", "Q241045", "Q928357", "Q837249", "Q1779653", "Q2793709", "Q1066288", "Q107892627", "Q84553090"],
  painting: ["Q3305213", "Q18761202", "Q15727816", "Q22669139", "Q219423", "Q79218", "Q1278452", "Q15711026", "Q16905563", "Q46686",
    "Q3714446", "Q132137", "Q475476", "Q60325248", "Q134194"],
  skip: ["Q125191", "Q1757923", "Q89443946", "Q47597", "Q41207", "Q659396"],   // photographs, cartes de visite, cabinet cards, plans, coins
};
const kindOf = types => {
  if (types.some(t => TYPE.skip.includes(t)) && !types.some(t => TYPE.painting.includes(t))) return null;
  for (const k of ["book", "paper", "sculpture", "painting"]) if (types.some(t => TYPE[k].includes(t))) return k;
  return "object";
};
// works that are not what they claim: a date after the artist's death (placeholder years), inventory numbers as titles,
// works made elsewhere though filed under the city
const doubtful = r => (r.died && r.y > r.died + 2) || /^[A-Z]{2,}\.[\d.]+$/.test(r.title) || /^Category:/.test(r.title) || /Cloud Gate|Celestial Teapot/.test(r.title);

const MIN = 4, MAX = 18, PER_ARTIST = 7;
const boards = [], pics = {}, needed = new Set(), report = [];
for (const [place, [lat, lon, region, tiers, cap]] of Object.entries(CITIES)) {
  const slug = CATSLUG[place] || SLUG(place);
  const eras = REGION[region].flatMap(e => (OWN[place] && OWN[place][e[0]]) || [e]);
  const mine = CAT.filter(r => r.city === slug && r.y && tiers.includes(r.tier) && !doubtful(r))
    .filter(r => { const q = r.w / r.h; return q > .38 && q < 2.8; });
  const row = [];
  for (const [era, from, to] of eras) {
    const seen = new Set(), artists = {}, out = [];
    const list = mine.filter(r => r.y >= from && r.y <= to).sort((a, b) => a.tier - b.tier || (b.sl || 0) - (a.sl || 0) || a.y - b.y);
    for (const r of list) {
      const kind = kindOf(r.types || []); if (!kind) continue;
      const who = r.artists.map(a => a.name).filter(Boolean).join(", "), key = r.title.toLowerCase().replace(/\W+/g, "") + "|" + who;
      if (seen.has(key)) continue;
      const a = r.artists[0] ? r.artists[0].q : null;
      if (a && (artists[a] || 0) >= (cap || PER_ARTIST)) continue;
      seen.add(key); if (a) artists[a] = (artists[a] || 0) + 1;
      out.push({ kind, r, who });
      if (out.length >= MAX) break;
    }
    if (out.length < MIN) { if (out.length) row.push(`(${era} ${out.length})`); continue; }
    const id = `${SLUG(place)}-${era}`;
    pics[id] = KINDS.map(k => out.filter(o => o.kind === k).map(({ r, who }) => {
      needed.add(r.hash);
      return [r.hash, `${r.title.replace(/\s+/g, " ").trim()} — ${who ? who + ", " : ""}${r.y}`, r.file];
    }));
    // the artists most present, for the line under the title
    const count = {}; out.forEach(o => { const n = o.r.artists[0] && o.r.artists[0].name; if (n && !/[\u3040-\u30ff]/.test(n)) count[n] = (count[n] || 0) + 1; });
    const names = Object.entries(count).sort((x, z) => z[1] - x[1]).slice(0, 3).map(e => e[0]);
    const b = { id, place, year: era, era, from, to: to >= NOW ? null : to, y: Math.round((from + Math.min(to, 2025)) / 2), who: names };
    const alias = ALIAS(place, from, to); if (alias) b.alias = alias;
    boards.push(b); row.push(`${era} ${out.length}`);
  }
  report.push(place.padEnd(15) + row.join(" · "));
}
const cities = Object.fromEntries(Object.entries(CITIES).map(([c, v]) => [c, [v[0], v[1]]]));
const TM = { kinds: KINDS, order: KINDS, boards, pics, cities, land };
fs.writeFileSync(path.join(ROOT, "styles", "proposals", "art-epochs-data.js"),
  "// generated by build/styles/art-epochs.js — the art edition by epochs (pictures from the art collection on the VPS)\n" +
  "const TM = " + JSON.stringify(TM) + ";\n" +
  "window.IMG_AT = \"art-img/\";\n" +
  "window.ROUTE_AT = " + JSON.stringify(ROUTE.filter(c => boards.some(b => b.place === c))) + ";\n");
fs.writeFileSync(path.join(__dirname, "art", "needed-epochs.txt"), [...needed].join("\n") + "\n");
console.log(report.join("\n"));
console.log(boards.length, "boards,", needed.size, "pictures");
