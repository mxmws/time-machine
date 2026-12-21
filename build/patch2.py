import re
T = 'build/'
part = lambda name: open(T + name, encoding='utf-8').read()
p = 'time-and-place.html'
s = open(p, encoding='utf-8').read()

def must_replace(old, new):
    global s
    assert old in s, 'not found: ' + old[:70]
    s = s.replace(old, new)

# 1) fonts for every period + arrow styles
s = re.sub(r'<link href="https://fonts.googleapis.com/css2\?[^"]*" rel="stylesheet">', lambda m:
  '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Poiret+One&family=Special+Elite&family=Caveat:wght@500&family=Abril+Fatface&family=Bebas+Neue&family=Playfair+Display:ital,wght@0,400;1,700&family=Limelight&family=Archivo+Black&family=IM+Fell+English:ital@0;1&family=Shrikhand&family=DM+Serif+Display&family=Permanent+Marker&family=Cinzel:wght@500;700&family=Italiana&family=Marcellus&family=Josefin+Sans:wght@300;600&family=Righteous&display=swap" rel="stylesheet">', s)

# 2) header CSS -> time machine + corner arrows
a = s.index('  /* ---- the one control ---- */'); b = s.index('  /* ---- the collage board')
s = s[:a] + part('chrome.css') + s[b:]

# 3) header markup
s = re.sub(r'<header>.*?</header>', lambda m: part('header.html').strip(), s, flags=re.S)

# 4) sample gets an arrow style; the other periods are appended as sketches
must_replace('place: "Paris", era: "the 1920s", year: "1925", title: "Les Années Folles",',
             'place: "Paris", year: "1925", title: "Les Années Folles", arrow: "deco",')
a = s.index('\n];\n\n/* ====')
b = s.index('const $lb = ')
s = s[:a] + '\n' + part('periods.js') + '\n/* ===================================================================== */\nconst $board = document.getElementById("board");\n' + s[b:]

# 5) ghost cards for periods still waiting for images
must_replace('''    const items = p.slots[key]; if (!items || !items.length) return "";
    const fan = FAN[L.fan] || FAN.x;
    const pileVars = `--x:${L.x}%;--y:${L.y}%;--w:${L.w}%;--h:${L.h}%;--r:${(L.r + (rand() * 2 - 1) * .8).toFixed(2)}deg;--z:${L.z};--d:${order++ * 110}ms`;''',
'''    const items = (p.slots || {})[key], fan = FAN[L.fan] || FAN.x;
    const pileVars = `--x:${L.x}%;--y:${L.y}%;--w:${L.w}%;--h:${L.h}%;--r:${(L.r + (rand() * 2 - 1) * .8).toFixed(2)}deg;--z:${L.z};--d:${order++ * 110}ms`;
    if (!items || !items.length) return key === "map" ? "" :
      `<div class="pile ${L.style}" style="${pileVars}"><div class="piece top ghost" style="--k:3;--sx:0%;--sy:0%;--sr:0deg;--fx:0%;--fy:0%;--fr:0deg;--torn:none"><div class="paper"><span>${L.label}</span></div></div></div>`;''')
must_replace('${stampSVG(p)}', '${stampSVG(p)}\n    ${p.slots ? "" : `<div class="wip">collage in progress</div>`}')
must_replace('const fills = [["var(--ink)", "var(--paper)"], ["#f7f2e8", "var(--ink)"], ["var(--accent)", "#fff"], ["var(--gold)", "var(--ink)"], ["#e9e2cf", "var(--accent2)"]];',
             'const fills = [["var(--ink)", "var(--paper)"], ["#f7f2e8", "#1d1a17"], ["var(--accent)", "#fff"], ["var(--gold)", "#1d1a17"], ["#e9e2cf", "var(--accent2)"]];')
must_replace('document.title = `${p.place}, ${p.era} — Elsewhere, Elsewhen`;', 'current = p; document.title = `${p.place} ${p.year} — Elsewhere, Elsewhen`;')
must_replace('  $board.querySelectorAll(".piece img").forEach(im => im.onerror', '  updateChrome(p);\n  $board.querySelectorAll(".piece img").forEach(im => im.onerror')

# 6) navigation replaces the old dropdown selector
a = s.index('// selector (one sample'); b = s.index('// lightbox')
s = s[:a] + part('nav.js') + '\n' + s[b:]
must_replace('const key = piece.dataset.key, it = PERIODS[$era.value].slots[key][piece.dataset.i];',
             'if (piece.dataset.i === undefined) return;\n  const key = piece.dataset.key, it = current.slots[key][piece.dataset.i];')
must_replace('fillEras(); render(PERIODS[0]);',
             'buildChrome();\nrender(PERIODS.find(p => slug(p) === location.hash.slice(1)) || PERIODS.find(p => p.slots));')
must_replace('font-family: var(--hand); font-size: 2.3cqw; color: var(--ink);', 'font-family: var(--hand); font-size: 2.3cqw; color: #2a2520;')
open(p, 'w', encoding='utf-8').write(s)
print('patched')
