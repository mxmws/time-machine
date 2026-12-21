import urllib.parse
p = 'build/template.html'
s = open(p, encoding='utf-8').read()


def rep(a, b):
    global s
    assert a in s, a[:90]
    s = s.replace(a, b, 1)


# ---- fonts
rep('&display=swap" rel="stylesheet">', '&family=VT323&family=Stardos+Stencil:wght@400;700&display=swap" rel="stylesheet">')

# ---- board: sliding content + a map that stays on the desk
rep('<div class="board-wrap"><div class="board" id="board"></div></div>',
    '<div class="board-wrap"><div class="board" id="board"><div class="content" id="content"></div><div class="map" id="map" aria-hidden="true"></div></div></div>')
rep('const $board = document.getElementById("board"),', 'const $content = document.getElementById("content"), $board = document.getElementById("board"),')
rep('  $board.innerHTML = `${motif(p)}', '  $content.innerHTML = `${motif(p)}')
s = s.replace('await $board.animate(', 'await $content.animate(')

# ---- layout: room for the map at the lower right (wide) / bottom right (tall)
rep('  book:     { x: 69, y: 40, w: 16, h: 40, r: -1.5, z: 5, fan: "left", style: "cover" },',
    '  book:     { x: 69, y: 34, w: 15, h: 38, r: -1.5, z: 5, fan: "left", style: "cover" },')
rep('  famous:   { x: 86, y: 52, w: 11, h: 30, r: 0,    z: 6, fan: "left", style: "cameo" },',
    '  famous:   { x: 85, y: 44, w: 12, h: 28, r: 0,    z: 6, fan: "left", style: "cameo" },')
rep('if (!has("book") && has("famous")) Object.assign(L.famous, { x: 74, y: 40, w: 15, h: 40 });',
    'if (!has("book") && has("famous")) Object.assign(L.famous, { x: 74, y: 36, w: 15, h: 36 });')
rep('Object.assign(L.book, { y: 57, h: 32, w: 26 });', 'Object.assign(L.book, { y: 56, h: 23, w: 26 });')

# ---- body classes per period and city
rep('function render(p) {\n  current = p; zTop = 40;', '''const citySlug = c => c.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
function render(p) {
  current = p; zTop = 40;
  document.body.className = document.body.className.replace(/\\b(sk|ct)-\\S+/g, "").trim();
  document.body.classList.add("sk-" + p.theme, "ct-" + citySlug(p.place));''')

# ---- map code
rep('/* corner signs float over the board;', '''/* ---------- the map: it stays on the desk and glides to every new place ---------- */
const LAND = "__LAND__";
const $map = document.getElementById("map");
const MAP_SPAN = 34;                                   // degrees of longitude shown around a city
const MAP_GROUP = { egypt: "ancient", classical: "ancient", byzantine: "ancient", medieval: "old", renaissance: "old", baroque: "old",
  georgian: "atlas", victorian: "atlas", "1900s": "atlas", "1910s": "atlas", "1920s": "deco", "1930s": "deco", "1940s": "war",
  "1950s": "mid", "1960s": "mid", "1970s": "retro", "1980s": "neon", "1990s": "modern", "2000s": "modern", "2010s": "modern", "2020s": "dark" };
const wx = c => CITIES[c][1] + 180, wy = c => 90 - CITIES[c][0];
(function buildMap() {
  let grat = ""; for (let x = 0; x <= 360; x += 10) grat += `M${x} 0V180`; for (let y = 0; y <= 180; y += 10) grat += `M0 ${y}H360`;
  $map.innerHTML = `<svg width="100%" height="100%"><defs><pattern id="hatch" width="1.4" height="1.4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line class="hl" x1="0" y1="0" x2="0" y2="1.4"/></pattern></defs>
    <g class="world"><rect class="sea-h" x="-360" y="-180" width="1080" height="540" fill="url(#hatch)"/><path class="grat" d="${grat}"/><path class="land" d="${LAND}"/>
      <path class="trip" pathLength="1"/><g class="cms">${Object.keys(CITIES).map(c => `<g class="cm" data-c="${esc(c)}" transform="translate(${wx(c)} ${wy(c)})"><circle class="ring"/><circle class="dot"/><text class="lb"></text></g>`).join("")}</g></g>
    <g class="rose" transform="translate(20 20)"><circle r="11"/><path d="M0 -14 L2.6 0 L0 14 L-2.6 0Z M-14 0 L0 -2.6 L14 0 L0 2.6Z"/><text y="-15.5">N</text></g></svg>`;
})();
let mapAt = null, mapTimer;
function viewTo(x, y, span, ms) {
  const w = $map.clientWidth || 1, h = $map.clientHeight || 1, k = span / w;
  $map.style.setProperty("--ms", ms + "ms"); $map.style.setProperty("--k", k.toFixed(5));
  $map.querySelector(".world").style.transform = `translate(${w / 2}px, ${h / 2}px) scale(${1 / k}) translate(${-x}px, ${-y}px)`;
}
function updateMap(p, nb) {
  $map.className = "map mg-" + (MAP_GROUP[p.theme] || "modern");
  const signs = new Set(Object.values(nb).map(n => n.city));
  $map.querySelectorAll(".cm").forEach(g => { const c = g.dataset.c;
    g.classList.toggle("here", c === p.place); g.classList.toggle("sign", signs.has(c));
    g.querySelector(".lb").textContent = cityName(c === p.place ? (p.alias || p.place) : c); });
  const to = p.place, from = mapAt; mapAt = to; clearTimeout(mapTimer);
  if (!from || from === to) return viewTo(wx(to), wy(to), MAP_SPAN, from ? 600 : 0);
  // a change of place: zoom out to show the old and the new place with the route between them, then settle on the new one
  const x1 = wx(from), y1 = wy(from), x2 = wx(to), y2 = wy(to), w = $map.clientWidth || 1, h = $map.clientHeight || 1;
  const span = Math.max(MAP_SPAN, Math.abs(x2 - x1) * 1.6, Math.abs(y2 - y1) * 1.6 * w / h);
  const len = Math.hypot(x2 - x1, y2 - y1), cx = (x1 + x2) / 2 + (y2 - y1) * .18, cy = (y1 + y2) / 2 - (x2 - x1) * .18 - len * .05;
  const trip = $map.querySelector(".trip"); trip.setAttribute("d", `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`);
  trip.classList.remove("go"); void trip.getBoundingClientRect(); trip.classList.add("go");
  viewTo((x1 + x2) / 2, (y1 + y2) / 2, span, 750);
  mapTimer = setTimeout(() => viewTo(x2, y2, MAP_SPAN, 1100), 900);
}

/* corner signs float over the board;''')
rep('  $navs.querySelectorAll(".nav").forEach(a => a._to = nb[a.dataset.q].period);\n  placeSigns();',
    '  $navs.querySelectorAll(".nav").forEach(a => a._to = nb[a.dataset.q].period);\n  placeSigns();\n  updateMap(p, nb);')
rep('else placeSigns(); }, 150); });', 'else { placeSigns(); if (mapAt) viewTo(wx(mapAt), wy(mapAt), MAP_SPAN, 0); } }, 150); });')

css = open('build/v2/skins.css', encoding='utf-8').read()

# city patterns (white line drawings, shown very faintly on the page around the board)
M = {
    'paris': "<path d='M8 44c0-12 14-12 14 0 0 7-9 7-9 0M42 44c0-12 14-12 14 0 0 7-9 7-9 0M0 52h64M32 30v22'/>",
    'london': "<circle cx='32' cy='32' r='12' stroke-width='4'/><path d='M14 32h36' stroke-width='6'/>",
    'new-york': "<path d='M0 16h64M0 48h64M16 0v64M48 0v64M24 22l8 8-8 8 8 8'/>",
    'berlin': "<path d='M0 16h64M0 32h64M0 48h64M16 0v16M48 0v16M0 16v16M32 16v16M16 32v16M48 32v16M0 48v16M32 48v16'/>",
    'vienna': "<rect x='4' y='4' width='10' height='10'/><rect x='36' y='36' width='10' height='10'/><rect x='22' y='22' width='4' height='4' fill='white'/><rect x='54' y='54' width='4' height='4' fill='white'/>",
    'tokyo': "<path d='M0 32a16 16 0 0 1 32 0a16 16 0 0 1 32 0M6 32a10 10 0 0 1 20 0M38 32a10 10 0 0 1 20 0M-16 64a16 16 0 0 1 32 0M16 64a16 16 0 0 1 32 0M48 64a16 16 0 0 1 32 0M-10 64a10 10 0 0 1 20 0M22 64a10 10 0 0 1 20 0M54 64a10 10 0 0 1 20 0'/>",
    'buenos-aires': "<path d='M18 32a14 14 0 1 1 14 14a9 9 0 1 1-9-9a5 5 0 1 1 5 5M4 60q10-8 20 0M40 4q10 8 20 0'/>",
    'cairo': "<path d='M32 12l6 14 14 6-14 6-6 14-6-14-14-6 14-6z'/><rect x='18' y='18' width='28' height='28' transform='rotate(45 32 32)'/>",
    'rome': "<path d='M0 52h10V26h26v18H22V34h-4v18h28V18h18'/>",
    'luxor': "<path d='M32 52c-10-6-12-18-12-28 6 4 10 10 12 16 2-6 6-12 12-16 0 10-2 22-12 28zM32 52v12M8 64V46M56 64V46'/>",
    'alexandria': "<path d='M0 20q8-8 16 0t16 0 16 0 16 0M0 44q8-8 16 0t16 0 16 0 16 0'/>",
    'amsterdam': "<path d='M4 64V34h4v-6h4v-6h8v6h4v6h4v30M36 64V38l10-12 10 12v26M14 46h6v8h-6zM42 46h8v8h-8z'/>",
    'madrid': "<rect x='2' y='2' width='60' height='60'/><circle cx='32' cy='32' r='10'/><path d='M32 2v20M32 42v20M2 32h20M42 32h20'/><circle cx='2' cy='2' r='8'/><circle cx='62' cy='62' r='8'/><circle cx='62' cy='2' r='8'/><circle cx='2' cy='62' r='8'/>",
    'istanbul': "<path d='M32 46c-8-4-10-14-8-24 3 4 5 6 8 6s5-2 8-6c2 10 0 20-8 24zM32 46v14M24 56q8-6 8 0M40 56q-8-6-8 0'/>",
    'prague': "<path d='M8 64V36l8-20 8 20v28M40 64V44l8-24 8 24v20M16 16V8M48 20V10'/>",
    'moscow': "<path d='M20 56V38c-8-4-10-12 0-20 4-3 4-6 4-8 0 2 0 5 4 8 10 8 8 16 0 20v18M46 60V48c-5-3-6-8 0-12 2-2 2-4 2-5 0 1 0 3 2 5 6 4 5 9 0 12v12'/>",
    'chisinau': "<path d='M32 6l20 26-20 26-20-26zM32 18l10 14-10 14-10-14zM0 6l6 6-6 6M64 46l-6 6 6 6'/>",
}
css += '\n  /* faint city patterns around the board */\n'
for k, v in M.items():
    svg = "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' fill='none' stroke='white' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'>" + v + "</svg>"
    css += '  .ct-%s { --motif: url("data:image/svg+xml,%s"); }\n' % (k, urllib.parse.quote(svg, safe="=:/,'-. "))
rep('  /* tall board for portrait screens */', css + '  /* tall board for portrait screens */')
open(p, 'w', encoding='utf-8').write(s)
print('ok', len(s))
