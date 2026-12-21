/* =====================================================================
   LOCAL DETAILS — every period speaks its own language on the board:
   city names on the arrows, units, numerals, how the year is written,
   and a faint background motif drawn from the art of that time and place.
   ===================================================================== */
const LANG = { "Paris": "fr", "London": "en", "New York": "en", "Berlin": "de", "Vienna": "de", "Tokyo": "ja", "Buenos Aires": "es", "Cairo": "ar" };
const NAMES = {
  fr: { "London": "Londres", "Vienna": "Vienne", "Cairo": "Le Caire", "Berlin": "Berlin", "New York": "New York", "Tokyo": "Tokyo", "Buenos Aires": "Buenos Aires" },
  de: { "Vienna": "Wien", "Cairo": "Kairo", "Tokyo": "Tokio", "Paris": "Paris", "London": "London", "Berlin": "Berlin", "New York": "New York", "Buenos Aires": "Buenos Aires" },
  es: { "Paris": "París", "London": "Londres", "New York": "Nueva York", "Berlin": "Berlín", "Vienna": "Viena", "Tokyo": "Tokio", "Cairo": "El Cairo" },
  ja: { "Paris": "巴里", "London": "倫敦", "New York": "紐育", "Berlin": "伯林", "Vienna": "維納", "Tokyo": "東京", "Buenos Aires": "ブエノスアイレス", "Cairo": "カイロ" },
  ja66: { "Paris": "パリ", "London": "ロンドン", "New York": "ニューヨーク", "Berlin": "ベルリン", "Vienna": "ウィーン", "Tokyo": "東京", "Buenos Aires": "ブエノスアイレス", "Cairo": "カイロ" },
  ar: { "Paris": "باريس", "London": "لندن", "New York": "نيويورك", "Berlin": "برلين", "Vienna": "فيينا", "Tokyo": "طوكيو", "Buenos Aires": "بوينس آيرس", "Cairo": "القاهرة" },
};
const ERA = { 1900: "明治三十三年", 1925: "大正十四年", 1966: "昭和四十一年" }, ERA_SHORT = { 1900: "明治33年", 1925: "大正14年", 1966: "昭和41年" };
const arabicDigits = s => String(s).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
// how the year is written in the title: [big, small]
function yearLabel(p) {
  const k = slug(p), L = LANG[p.place];
  if (L === "ja") return [ERA[p.y], p.year];
  if (L === "ar") return [arabicDigits(p.year), p.year];
  if (k === "vienna-1900") return ["MCM", p.year];
  if (k === "paris-1900") return ["Exposition " + p.year, ""];
  if (k === "london-1966" || k === "new-york-1966") return ["’66", p.year];
  if (k === "berlin-1925") return [p.year, ""];
  return [p.year, ""];
}
// the city's own name for itself, shown under the title where the script differs
const SELF = { "Vienna": "Wien", "Tokyo": "東京", "Cairo": "القاهرة" };
// an arrow label in the language of the place you're standing in
function arrowLabel(p, n) {
  const L = LANG[p.place], to = n.period, units = L === "en" ? "mi" : "km";
  const dist = Math.round(units === "mi" ? n.d * 0.6214 : n.d).toLocaleString("en");
  let name = n.city, alt = "", meta = `${to.year} · ${dist} ${units}`;
  if (L === "fr" || L === "de" || L === "es") name = NAMES[L][n.city] || n.city;
  if (L === "ja") { alt = (p.y >= 1960 ? NAMES.ja66 : NAMES.ja)[n.city]; meta = `${ERA_SHORT[to.y] || to.year} · ${dist} km`; }
  if (L === "ar") { alt = NAMES.ar[n.city]; meta = `${arabicDigits(to.year)} · ${arabicDigits(dist.replace(/,/g, ""))} كم`; }
  return { name, alt, meta };
}
const GLYPH_ARROWS = new Set(["london-1900"]);   // printer's pointing hand instead of an arrow
const HEADS = { "paris-1925": "hp-chev", "paris-1966": "", "london-1900": "", "new-york-1925": "hp-tri", "new-york-1966": "hp-tri", "berlin-1900": "hp-iron",
  "vienna-1900": "hp-tri", "vienna-1966": "hp-thin", "tokyo-1900": "hp-tri", "tokyo-1925": "hp-thin", "buenos-aires-1925": "hp-tri", "cairo-1900": "hp-tri", "cairo-1925": "hp-chev", "paris-1900": "hp-thin", "new-york-1900": "hp-iron" };

/* background motifs, drawn on a 160×100 board */
function motif(p) {
  const { accent: a, accent2: b, gold: g, ink: k } = p.colors, k2 = slug(p);
  const R = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const art = {
    "paris-1900": `<g fill="none" stroke="${b}" stroke-width=".7" opacity=".35">
        ${R(5, i => `<path d="M${100 + i * 9} 100 C ${92 + i * 9} 70, ${150 - i * 6} 55, ${118 + i * 7} 28 S ${150 + i * 2} 2, ${136 + i * 5} -4"/>`)}</g>
      <g fill="${a}" opacity=".18"><circle cx="139" cy="24" r="10"/><circle cx="146" cy="44" r="5"/></g>`,
    "paris-1925": `<g stroke="${g}" stroke-width=".45" opacity=".55">${R(19, i => { const t = Math.PI * (.05 + i * .05); return `<line x1="130" y1="-6" x2="${130 + 90 * Math.cos(t)}" y2="${-6 + 90 * Math.sin(t)}"/>`; })}</g>
      <g fill="none" stroke="${a}" stroke-width=".8" opacity=".35">${R(4, i => `<circle cx="130" cy="-6" r="${16 + i * 9}"/>`)}</g>`,
    "paris-1966": `<g opacity=".2">${R(5, x => R(5, y => `<rect x="${104 + x * 11}" y="${44 + y * 11}" width="10" height="10" fill="${(x + y) % 2 ? a : b}"/><circle cx="${109 + x * 11}" cy="${49 + y * 11}" r="${2 + ((x * 3 + y) % 3)}" fill="${(x + y) % 2 ? b : a}"/>`))}</g>`,
    "london-1900": `<g fill="none" stroke="${k}" opacity=".35"><rect x="2" y="2" width="156" height="96" stroke-width=".5"/><rect x="3.4" y="3.4" width="153.2" height="93.2" stroke-width=".2"/></g>
      <g fill="${a}" opacity=".35">${[[3, 3], [157, 3], [3, 97], [157, 97]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 -2.2 L.7 -.7 L2.2 0 L.7 .7 L0 2.2 L-.7 .7 L-2.2 0 L-.7 -.7Z"/>`).join("")}</g>`,
    "london-1925": `<g opacity=".16"><circle cx="134" cy="20" r="21" fill="none" stroke="${a}" stroke-width="7"/><rect x="104" y="16" width="60" height="8" fill="${b}"/></g>`,
    "london-1966": `<g opacity=".2">${R(5, i => `<circle cx="134" cy="20" r="${34 - i * 7}" fill="${[b, "#fff", a, "#fff", b][i]}"/>`)}</g>`,
    "new-york-1900": `<g fill="none" stroke="${g}" stroke-width=".25" opacity=".6">${R(24, i => `<ellipse cx="132" cy="22" rx="26" ry="9" transform="rotate(${i * 7.5} 132 22)"/>`)}</g>`,
    "new-york-1925": `<g fill="${b}" opacity=".14">${[[104, 30, 8], [112, 12, 9], [121, 22, 7], [128, 4, 10], [138, 18, 8], [146, 8, 9], [155, 26, 6]].map(([x, y, w]) =>
        `<path d="M${x} 100 V${y + 8} h1.5 v-4 h1.5 v-4 h${w - 6} v4 h1.5 v4 h1.5 V100Z"/>`).join("")}</g>
      <g stroke="${g}" stroke-width=".35" opacity=".5">${R(12, i => `<line x1="132" y1="100" x2="${100 + i * 6}" y2="0"/>`)}</g>`,
    "new-york-1966": `<defs><pattern id="dots" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r=".75" fill="${a}"/></pattern></defs>
      <circle cx="134" cy="20" r="30" fill="url(#dots)" opacity=".35"/>`,
    "berlin-1900": `<defs><pattern id="iron" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 3 L3 0 L6 3 L3 6Z" fill="none" stroke="${k}" stroke-width=".25"/><circle cx="3" cy="3" r=".5" fill="${k}"/></pattern></defs>
      <rect x="104" y="0" width="56" height="34" fill="url(#iron)" opacity=".22"/>`,
    "berlin-1925": `<g opacity=".2"><circle cx="124" cy="18" r="15" fill="${a}"/><rect x="138" y="22" width="18" height="18" fill="${b}"/><path d="M106 40 L120 14 L134 40Z" fill="${g}"/><rect x="102" y="44" width="58" height="2" fill="${k}"/></g>`,
    "berlin-1966": `<g opacity=".22">${R(9, i => `<rect x="${103 + i * 6.4}" y="0" width="6" height="12" fill="#8c8a84"/>`)}<rect x="102" y="11.5" width="58" height="2.4" rx="1.2" fill="#6d6b66"/></g>
      <path d="M102 16 ${R(20, i => `l1.5 ${i % 2 ? -1.2 : 1.2}`)}" fill="none" stroke="${k}" stroke-width=".3" opacity=".4"/>`,
    "vienna-1900": `<g opacity=".3">${R(80, i => `<rect x="${i * 2}" y="0" width="1" height="1" fill="${i % 2 ? g : k}"/><rect x="${i * 2 + 1}" y="1" width="1" height="1" fill="${i % 2 ? k : g}"/>`)}</g>
      <g opacity=".25"><circle cx="134" cy="22" r="17" fill="${g}"/>${R(60, i => { const t = i * 2.39996, r = 1.5 * Math.sqrt(i + 1); return `<circle cx="${134 + r * Math.cos(t)}" cy="${22 + r * Math.sin(t)}" r=".7" fill="${k}"/>`; })}</g>`,
    "vienna-1925": `<g fill="${a}" opacity=".16"><rect x="100" y="0" width="60" height="5"/>${R(5, i => `<path d="M${102 + i * 12} 100 V88 a5 5 0 0 1 10 0 V100Z"/>`)}<rect x="100" y="84" width="60" height="1.6"/></g>`,
    "vienna-1966": `<g opacity=".25">${[[118, 14, a], [148, 30, b], [130, 44, g]].map(([x, y, c]) =>
        `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width=".5">${R(8, i => `<line x1="0" y1="0" x2="${6 * Math.cos(i * .785)}" y2="${6 * Math.sin(i * .785)}"/>`)}<circle r="1" fill="${c}"/></g>`).join("")}
      <path d="M104 30 q14 -12 26 0 q-12 -6 -26 0Z" fill="${b}"/><path d="M136 8 q10 8 20 0 q-10 4 -20 0Z" fill="${a}"/></g>`,
    "tokyo-1900": `<defs><pattern id="wave" width="8" height="4" patternUnits="userSpaceOnUse">${[[4, 4], [0, 2], [8, 2]].map(([x, y]) =>
        R(3, i => `<circle cx="${x}" cy="${y}" r="${3.6 - i * 1.1}" fill="${i % 2 ? "none" : "none"}" stroke="${b}" stroke-width=".25"/>`)).join("")}</pattern></defs>
      <rect x="100" y="0" width="60" height="40" fill="url(#wave)" opacity=".35"/>`,
    "tokyo-1925": `<g opacity=".18"><circle cx="136" cy="18" r="15" fill="${a}"/>${R(8, i => `<rect x="${100 + i * 8}" y="38" width="3" height="62" fill="${b}"/>`)}</g>`,
    "tokyo-1966": `<circle cx="134" cy="22" r="24" fill="${a}" opacity=".2"/>`,
    "buenos-aires-1900": `<g opacity=".22">${R(32, i => { const t = i * Math.PI / 16, x = 134 + 13 * Math.cos(t), y = 20 + 13 * Math.sin(t), X = 134 + 22 * Math.cos(t), Y = 20 + 22 * Math.sin(t);
        return i % 2 ? `<path d="M${x} ${y} Q ${(x + X) / 2 + 2 * Math.sin(t)} ${(y + Y) / 2 - 2 * Math.cos(t)} ${X} ${Y}" fill="none" stroke="${g}" stroke-width=".6"/>` : `<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${g}" stroke-width=".8"/>`; })}
      <circle cx="134" cy="20" r="11" fill="${g}"/></g><g opacity=".12">${R(3, i => `<rect x="100" y="${46 + i * 14}" width="60" height="7" fill="${b}"/>`)}</g>`,
    "buenos-aires-1925": `<g fill="none" stroke-width=".8" opacity=".35">${[[118, 14, a], [148, 22, g], [130, 40, b], [154, 52, a]].map(([x, y, c]) =>
        `<path d="M${x} ${y} m-8 0 a8 8 0 1 1 8 8 a6 6 0 1 1 -6 -6 a4 4 0 1 1 4 4 a2 2 0 1 1 -2 -2" stroke="${c}"/>`).join("")}</g>`,
    "buenos-aires-1966": `<g fill="none" stroke="${k}" stroke-width="1.1" opacity=".18">${R(14, i => `<path d="M${102 + i * 4.2} 0 C ${102 + i * 4.2 + (i - 7) * 1.4} 30, ${102 + i * 4.2 - (i - 7) * 1.4} 60, ${102 + i * 4.2} 100"/>`)}</g>`,
    "cairo-1900": `<defs><pattern id="star" width="10" height="10" patternUnits="userSpaceOnUse"><g fill="none" stroke="${g}" stroke-width=".35"><rect x="2.2" y="2.2" width="5.6" height="5.6"/><rect x="2.2" y="2.2" width="5.6" height="5.6" transform="rotate(45 5 5)"/></g></pattern></defs>
      <rect x="102" y="0" width="58" height="44" fill="url(#star)" opacity=".55"/>`,
    "cairo-1925": `<g opacity=".2"><circle cx="134" cy="16" r="9" fill="${g}"/>${R(11, i => `<line x1="134" y1="16" x2="${110 + i * 4.8}" y2="52" stroke="${g}" stroke-width=".5"/>`)}
      <path d="M112 100 L134 72 L156 100Z" fill="${a}"/><path d="M104 22 q15 -10 22 -6 M164 22 q-15 -10 -22 -6" fill="none" stroke="${b}" stroke-width="1.6"/></g>`,
    "cairo-1966": `<g opacity=".16"><rect x="100" y="0" width="60" height="9" fill="${a}"/><rect x="100" y="18" width="60" height="9" fill="${k}"/>
      <path d="M134 11 l1.2 3.4 h3.6 l-2.9 2.1 1.1 3.4 -3 -2.1 -3 2.1 1.1 -3.4 -2.9 -2.1 h3.6z" fill="${g}"/></g>`,
  };
  return `<svg class="motif" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${art[k2] || ""}</svg>`;
}
