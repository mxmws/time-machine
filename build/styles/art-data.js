// Art edition of the Wall (styles/proposals/art-edges.html): a few hand-picked boards built from the art collection
// on the VPS (art-sources, catalog copied to build/styles/art/catalog.json — metadata only).
// Writes styles/proposals/art-data.js (same shape as data.js: kinds, boards, pics, cities, land)
// and build/styles/art/needed.txt (the picture hashes to copy from the VPS into styles/proposals/art-img/).
//   node build/styles/art-data.js
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const CAT = JSON.parse(fs.readFileSync(path.join(__dirname, "art", "catalog.json"), "utf8"));
const MAIN = fs.readFileSync(path.join(ROOT, "styles", "proposals", "data.js"), "utf8");
const land = JSON.parse(MAIN.match(/"land":("(?:[^"\\]|\\.)*")/)[1]);

// places west → east (also the left / right line), [lat, lon]
const CITIES = {
  "Pont-Aven": [47.86, -3.75], "Haarlem": [52.38, 4.64], "Bruges": [51.21, 3.22], "Arles": [43.68, 4.63],
  "Siena": [43.32, 11.33], "Ferrara": [44.84, 11.62], "Venice": [45.44, 12.34], "Istanbul": [41.01, 28.98],
  "Tabriz": [38.08, 46.29], "Isfahan": [32.65, 51.67], "Kolkata": [22.57, 88.36], "Suzhou": [31.3, 120.62],
  "Tokyo": [35.68, 139.69],
};
const SLUG = c => c.toLowerCase().replace(/[^a-z]+/g, "-");

// the boards. c: a century ("1400s" = the 15th century), otherwise a decade. tiers: 1 made here, 2 artist worked here
// (dated), 3 artist of the city — the looser tiers only where they were checked to be right for the place and time.
const BOARDS = [
  { place: "Pont-Aven", year: "1880s", from: 1880, to: 1889, tiers: [1], title: "The Pont-Aven School" },
  { place: "Haarlem", year: "1600s", c: 1, from: 1600, to: 1699, tiers: [1], title: "Frans Hals and Ruisdael" },
  { place: "Bruges", year: "1400s", c: 1, from: 1400, to: 1499, tiers: [1], title: "The Flemish Primitives" },
  { place: "Bruges", year: "1700s", c: 1, from: 1700, to: 1799, tiers: [1, 2], title: "Canal, Hospital and Academy" },
  { place: "Arles", year: "1880s", from: 1880, to: 1889, tiers: [1], title: "Van Gogh in the South", cap: 18 },
  { place: "Siena", year: "1300s", c: 1, from: 1300, to: 1399, tiers: [1], title: "Duccio and the Lorenzetti" },
  { place: "Siena", year: "1400s", c: 1, from: 1400, to: 1499, tiers: [1], title: "Saints on Gold" },
  { place: "Ferrara", year: "1400s", c: 1, from: 1400, to: 1499, tiers: [1, 2, 3], title: "The Este Court" },
  { place: "Venice", year: "1500s", c: 1, from: 1500, to: 1599, tiers: [1], title: "Titian and Tintoretto" },
  { place: "Venice", year: "1700s", c: 1, from: 1700, to: 1799, tiers: [1, 2], title: "Canaletto and Tiepolo" },
  { place: "Venice", year: "1900s", c: 1, from: 1900, to: 1949, tiers: [1, 2], title: "Fortuny and the Lagoon" },
  { place: "Istanbul", year: "1500s", c: 1, from: 1500, to: 1599, tiers: [1, 3], title: "Süleyman's Painters", alias: "Constantinople" },
  { place: "Istanbul", year: "1700s", c: 1, from: 1700, to: 1799, tiers: [1, 3], title: "The Tulip Era", alias: "Constantinople" },
  { place: "Istanbul", year: "1800s", c: 1, from: 1800, to: 1899, tiers: [1, 3], title: "Osman Hamdi Bey", alias: "Constantinople", cap: 18 },
  { place: "Tabriz", year: "1300s", c: 1, from: 1300, to: 1399, tiers: [1], title: "The Great Mongol Shahnameh" },
  { place: "Tabriz", year: "1500s", c: 1, from: 1500, to: 1599, tiers: [1], title: "Shah Tahmasp's Book of Kings" },
  { place: "Isfahan", year: "1600s", c: 1, from: 1600, to: 1699, tiers: [1], title: "Reza Abbasi's Isfahan" },
  { place: "Kolkata", year: "1800s", c: 1, from: 1800, to: 1899, tiers: [1], title: "Kalighat Painting", alias: "Calcutta" },
  { place: "Suzhou", year: "1500s", c: 1, from: 1500, to: 1599, tiers: [1, 3], title: "Wen Zhengming's Gardens", cap: 18 },
  { place: "Tokyo", year: "1800s", c: 1, from: 1800, to: 1899, tiers: [1, 3], title: "Edo in Ink and Colour", alias: "Edo" },
];

// kinds of work (Wikidata "instance of"), most specific first
const KINDS = ["painting", "book", "paper", "sculpture", "object"];
const TYPE = {
  book: ["Q48498", "Q8362", "Q678664", "Q727715", "Q4307822", "Q1190781", "Q87167"],
  paper: ["Q93184", "Q11060274", "Q11835431", "Q18219090", "Q18218093", "Q18887969", "Q15123870", "Q5078274", "Q12043905"],
  sculpture: ["Q860861", "Q179700", "Q245117", "Q2293362", "Q241045", "Q928357", "Q837249", "Q1779653", "Q2793709", "Q1066288", "Q107892627"],
  painting: ["Q3305213", "Q18761202", "Q15727816", "Q22669139", "Q219423", "Q79218", "Q1278452", "Q15711026", "Q16905563", "Q46686",
    "Q3714446", "Q132137", "Q475476", "Q60325248", "Q134194"],
  skip: ["Q125191", "Q1757923", "Q89443946", "Q47597", "Q20437094", "Q41207"],   // photographs, cartes de visite, plans, installations, coins
};
const kindOf = types => {
  if (types.some(t => TYPE.skip.includes(t)) && !types.some(t => TYPE.painting.includes(t))) return null;
  for (const k of ["book", "paper", "sculpture", "painting"]) if (types.some(t => TYPE[k].includes(t))) return k;
  return "object";
};

const MAX = 18, PER_ARTIST = 7;
const boards = [], pics = {}, needed = new Set();
for (const s of BOARDS) {
  const id = `${SLUG(s.place)}-${s.year}`, city = SLUG(s.place);
  const seen = new Set(), artists = {}, out = [];
  const list = CAT.filter(r => r.city === city && r.y >= s.from && r.y <= s.to && s.tiers.includes(r.tier))
    .filter(r => { const q = r.w / r.h; return q > .38 && q < 2.8; })            // scrolls and long friezes do not fit a wall
    .filter(r => !/^[A-Z]{2,}\.[\d.]+$/.test(r.title))                          // titles that are inventory numbers
    .sort((a, b) => a.tier - b.tier || (b.sl || 0) - (a.sl || 0) || a.y - b.y);
  for (const r of list) {
    const kind = kindOf(r.types || []); if (!kind) continue;
    const who = r.artists.map(a => a.name).join(", "), key = r.title.toLowerCase().replace(/\W+/g, "") + "|" + who;
    if (seen.has(key)) continue;
    const a = r.artists[0] ? r.artists[0].q : null;   // anonymous works are not capped
    if (a && (artists[a] || 0) >= (s.cap || PER_ARTIST)) continue;
    seen.add(key); artists[a] = (artists[a] || 0) + 1;
    out.push({ kind, r, who });
    if (out.length >= MAX) break;
  }
  if (out.length < 5) { console.warn("too few for", id, out.length); continue; }
  const byKind = KINDS.map(k => out.filter(o => o.kind === k).map(({ r, who }) => {
    needed.add(r.hash);
    const title = r.title.replace(/\s+/g, " ").trim();
    return [r.hash, `${title} — ${who ? who + ", " : ""}${r.y}`, r.file];
  }));
  pics[id] = byKind;
  const b = { id, place: s.place, year: s.year, y: s.from, title: s.title };
  if (s.c) b.c = 1;
  if (s.alias) b.alias = s.alias;
  boards.push(b);
  console.log(id.padEnd(18), String(out.length).padStart(2), KINDS.map((k, i) => byKind[i].length ? k + " " + byKind[i].length : "").filter(Boolean).join(", "));
}

const TM = { kinds: KINDS, order: KINDS, boards, pics, cities: CITIES, land };
fs.writeFileSync(path.join(ROOT, "styles", "proposals", "art-data.js"),
  "// generated by build/styles/art-data.js — the art edition's boards (pictures from the art collection on the VPS)\n" +
  "const TM = " + JSON.stringify(TM) + ";\n" +
  "window.IMG_AT = \"art-img/\";\n" +
  "window.ROUTE_AT = " + JSON.stringify(Object.keys(CITIES).sort((a, b) => CITIES[a][1] - CITIES[b][1])) + ";\n");
fs.writeFileSync(path.join(__dirname, "art", "needed.txt"), [...needed].join("\n") + "\n");
console.log(boards.length, "boards,", needed.size, "pictures");
