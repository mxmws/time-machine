import re
p=r'time-and-place.html'
s=open(p,encoding='utf-8').read()

# 1) fonts for every period + arrow styles
s=re.sub(r'<link href="https://fonts.googleapis.com/css2\?[^"]*" rel="stylesheet">',
 '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Poiret+One&family=Special+Elite&family=Caveat:wght@500&family=Abril+Fatface&family=Bebas+Neue&family=Playfair+Display:ital,wght@0,400;1,700&family=Limelight&family=Archivo+Black&family=IM+Fell+English:ital@0;1&family=Shrikhand&family=DM+Serif+Display&family=Permanent+Marker&family=Cinzel:wght@500;700&family=Italiana&family=Shippori+Mincho:wght@500&family=Amiri&family=Marcellus&family=Alfa+Slab+One&family=Josefin+Sans:wght@300;600&family=Righteous&display=swap" rel="stylesheet">',s)

# 2) header CSS -> time machine + corner arrows
a=s.index('  /* ---- the one control ---- */'); b=s.index('  /* ---- the collage board')
s=s[:a]+open(r'build/chrome.css',encoding='utf-8').read()+s[b:]

# 3) header markup
s=re.sub(r'<header>.*?</header>', open(r'build/header.html',encoding='utf-8').read().strip(), s, flags=re.S)

# 4) sample gets arrow style; other periods appended as sketches
s=s.replace('place: "Paris", era: "the 1920s", year: "1925", title: "Les Années Folles",',
            'place: "Paris", year: "1925", title: "Les Années Folles", arrow: "deco",')
s=re.sub(r'\n\];\n\n/\* =+ \*/\nconst \$board[^\n]*\n',
 '\n'+open(r'build/periods.js',encoding='utf-8').read()+'\n/* ===================================================================== */\nconst $board = document.getElementById("board");\n', s)

# 5) ghost cards for periods still waiting for images
s=s.replace('''    const items = p.slots[key]; if (!items || !items.length) return "";
    const fan = FAN[L.fan] || FAN.x;
    const pileVars = `--x:${L.x}%;--y:${L.y}%;--w:${L.w}%;--h:${L.h}%;--r:${(L.r + (rand() * 2 - 1) * .8).toFixed(2)}deg;--z:${L.z};--d:${order++ * 110}ms`;''',
'''    const items = (p.slots || {})[key], fan = FAN[L.fan] || FAN.x;
    const pileVars = `--x:${L.x}%;--y:${L.y}%;--w:${L.w}%;--h:${L.h}%;--r:${(L.r + (rand() * 2 - 1) * .8).toFixed(2)}deg;--z:${L.z};--d:${order++ * 110}ms`;
    if (!items || !items.length) return key === "map" ? "" :
      `<div class="pile ${L.style}" style="${pileVars}"><div class="piece top ghost" style="--k:3;--sx:0%;--sy:0%;--sr:0deg;--fx:0%;--fy:0%;--fr:0deg;--torn:none"><div class="paper"><span>${L.label}</span></div></div></div>`;''')
s=s.replace('${stampSVG(p)}','${stampSVG(p)}\n    ${p.slots ? "" : `<div class="wip">collage in progress</div>`}')
s=s.replace('const fills = [["var(--ink)", "var(--paper)"], ["#f7f2e8", "var(--ink)"], ["var(--accent)", "#fff"], ["var(--gold)", "var(--ink)"], ["#e9e2cf", "var(--accent2)"]];',
            'const fills = [["var(--ink)", "var(--paper)"], ["#f7f2e8", "#1d1a17"], ["var(--accent)", "#fff"], ["var(--gold)", "#1d1a17"], ["#e9e2cf", "var(--accent2)"]];')
s=s.replace('document.title = `${p.place}, ${p.era} — Elsewhere, Elsewhen`;','current = p; document.title = `${p.place} ${p.year} — Elsewhere, Elsewhen`;')
s=s.replace('  $board.querySelectorAll(".piece img").forEach(im => im.onerror','  updateChrome(p);\n  $board.querySelectorAll(".piece img").forEach(im => im.onerror')

# 6) navigation logic replaces the old selector
a=s.index('// selector (one sample'); b=s.index('// lightbox')
s=s[:a]+open(r'build/nav.js',encoding='utf-8').read()+'\n'+s[b:]
s=s.replace('const key = piece.dataset.key, it = PERIODS[$era.value].slots[key][piece.dataset.i];',
            'if (piece.dataset.i === undefined) return;\n  const key = piece.dataset.key, it = current.slots[key][piece.dataset.i];')
s=s.replace('fillEras(); render(PERIODS[0]);','buildChrome();\nrender(PERIODS.find(p => slug(p) === location.hash.slice(1)) || PERIODS.find(p => p.slots));')
s=s.replace('.hand { position: absolute; left: 0; right: 0; bottom: .6cqw; z-index: 3; text-align: center; font-family: var(--hand); font-size: 2.3cqw; color: var(--ink);',
            '.hand { position: absolute; left: 0; right: 0; bottom: .6cqw; z-index: 3; text-align: center; font-family: var(--hand); font-size: 2.3cqw; color: #2a2520;')
open(p,'w',encoding='utf-8').write(s)
print('ok')
