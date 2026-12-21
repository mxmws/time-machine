// Ten ideas for the Time Machine project card (drafts, not live): idea-01.html … idea-10.html at 1600 × 1200,
// in the home page's manner (cream paper, monospace). Pictures from the picture mirror; public domain / CC0 only.
//   node build/styles/preview/ideas/make.js   → the HTML files; render.js → PNGs and sheet.png
const fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "../../../..");
eval(fs.readFileSync(path.join(root, "styles/proposals/data.js"), "utf8").replace("const TM", "global.TM"));
const I = h => `https://maximilianmews-img.pages.dev/${h}.webp`;

const base = `
  html, body { margin: 0; }
  body { width: 1600px; height: 1200px; background: #f8f5ed; position: relative; overflow: hidden; color: #1d1c1a;
    font-family: "Courier New", Courier, monospace; --muted: #8a857b; --ink: #1d1c1a; }
  .mono { font: 40px/1 "Courier New", Courier, monospace; letter-spacing: .02em; color: var(--muted); }
  img { display: block; }
  .bw { filter: grayscale(1) contrast(1.04); }`;
const page = (n, title, css, body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Idea ${n}: ${title}</title>
<style>${base}${css}</style></head><body>
${body}
</body></html>
`;
const ideas = [];

/* 1 — one street, four times: vertical strips that alternate between four Paris street photographs */
{
  const ph = [["c85f1be8e1dbdb3b", "1850s"], ["128c1feba22e5b56", "1910s"], ["b3c0024c1005bf4e", "1950s"], ["39dc31d62a9ab7b4", "1960s"]];
  const W = 1184, H = 720, N = 12, w = W / N;
  const strips = Array.from({ length: N }, (_, i) => `<div class="s" style="left:${i * w}px;width:${w}px;background-image:url(${I(ph[i % 4][0])});background-position:${-i * w}px 0"></div>`).join("");
  ideas.push(page(1, "One street, four times", `
    .frame { position: absolute; left: 208px; top: 180px; width: ${W}px; height: ${H}px; overflow: hidden; }
    .s { position: absolute; top: 0; height: 100%; background-size: ${W}px ${H}px; filter: grayscale(1) contrast(1.05); }
    .s + .s { box-shadow: -2px 0 0 #f8f5ed; }
    .yrs { position: absolute; left: 208px; width: ${W}px; top: 960px; display: flex; justify-content: space-between; }`,
    `<div class="frame">${strips}</div><div class="yrs mono">${ph.map(p => `<span>${p[1]}</span>`).join("")}</div>`));
}

/* 2 — flip clock: a 1920s street with a split-flap year counter caught between 1910s and 1920s */
{
  const d = (t, b) => `<div class="d"><span style="clip-path:inset(0 0 50% 0)">${t}</span><span style="clip-path:inset(50% 0 0 0)">${b}</span></div>`;
  ideas.push(page(2, "Flip clock", `
    .ph { position: absolute; left: 330px; top: 110px; width: 940px; height: 680px; overflow: hidden; }
    .ph img { width: 100%; height: 100%; object-fit: cover; }
    .clock { position: absolute; left: 50%; top: 850px; translate: -50% 0; display: flex; gap: 14px; }
    .d { position: relative; width: 124px; height: 196px; background: #1d1c1a; border-radius: 10px; box-shadow: 0 6px 18px #0003; }
    .d span { position: absolute; inset: 0; color: #f3eee2; font: 700 150px/196px "Courier New", monospace; text-align: center; }
    .d::after { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 4px; margin-top: -2px; background: #f8f5ed; }`,
    `<div class="ph"><img class="bw" src="${I("b210c2d419594ba3")}" alt=""></div>
    <div class="clock">${d(1, 1)}${d(9, 9)}${d(2, 1)}${d(0, 0)}${d("s", "s")}</div>`));
}

/* 3 — a stack of prints from five eras, each a different medium, fanned out like a pile on a desk */
{
  const prints = [
    ["160b17df7ae4d204", "engraving", 470, 330, -7, "1750s"],
    ["c85f1be8e1dbdb3b", "albumen", 430, 360, 4, "1850s"],
    ["128c1feba22e5b56", "postcard", 400, 300, -3, "1910s"],
    ["a43ac4548166b69f", "deckle", 380, 330, 6, "1950s"],
    ["2baa44fea430f47e", "polaroid", 300, 310, -4, "2000s"]];
  ideas.push(page(3, "A stack of eras", `
    .p { position: absolute; background: #fffdf7; box-shadow: 0 10px 28px #0002, 0 1px 3px #0002; }
    .p img { width: 100%; height: 100%; object-fit: cover; }
    .engraving { padding: 18px; background: #f1e9d6; } .engraving img { filter: sepia(.5) contrast(1.1); }
    .albumen { padding: 26px; background: #e9dcc0; } .albumen img { filter: sepia(.85) contrast(.95) brightness(1.03); }
    .postcard { padding: 16px; } .postcard img { filter: grayscale(1) sepia(.15); }
    .deckle { padding: 22px; clip-path: polygon(0 1%,3% 0,8% 1%,14% 0,20% 1%,27% 0,33% 1%,40% 0,46% 1%,53% 0,60% 1%,67% 0,73% 1%,80% 0,86% 1%,93% 0,100% 1%,99% 8%,100% 15%,99% 23%,100% 31%,99% 39%,100% 47%,99% 55%,100% 63%,99% 71%,100% 79%,99% 87%,100% 95%,99% 100%,92% 99%,85% 100%,78% 99%,71% 100%,64% 99%,57% 100%,50% 99%,43% 100%,36% 99%,29% 100%,22% 99%,15% 100%,8% 99%,1% 100%,0 93%,1% 85%,0 77%,1% 69%,0 61%,1% 53%,0 45%,1% 37%,0 29%,1% 21%,0 13%,1% 6%); }
    .deckle img { filter: grayscale(1) contrast(1.1); }
    .polaroid { padding: 18px 18px 70px; } .polaroid img { filter: saturate(.8) contrast(.95) sepia(.12); }
    .yr { position: absolute; font-size: 30px; color: var(--muted); }`,
    prints.map(([h, k, w, ht, r, y], i) => `<div class="p ${k}" style="left:${170 + i * 230}px;top:${200 + (i % 2) * 120 + i * 40}px;width:${w}px;height:${ht}px;rotate:${r}deg;z-index:${i}"><img src="${I(h)}" alt=""></div>`).join("") +
    `<div class="mono" style="position:absolute;left:0;right:0;top:1060px;text-align:center">1750 &nbsp;·&nbsp; 1850 &nbsp;·&nbsp; 1910 &nbsp;·&nbsp; 1950 &nbsp;·&nbsp; 2000</div>`));
}

/* 4 — the wall, small: one board as the page shows it, with the four ways out in the margins */
{
  const g = ["bfc117a16fc4c78b", "b210c2d419594ba3", "efd4a870571e25eb", "e9539b4e706e8a62", "4b2c87a6aa68124a", "1149eab89a76b979", "578a9fc3d023a34b", "ab2a26f186dfc307", "a45791bc4c9635f8"];
  ideas.push(page(4, "The wall, small", `
    .title { position: absolute; left: 0; right: 0; top: 70px; text-align: center; font: 64px/1 Georgia, "Times New Roman", serif; }
    .title span { color: var(--muted); margin-left: 18px; }
    .grid { position: absolute; left: 410px; top: 180px; width: 780px; height: 840px; display: grid; grid-template: repeat(3, minmax(0, 1fr)) / repeat(3, minmax(0, 1fr)); gap: 14px; }
    .grid img { width: 100%; height: 100%; min-height: 0; object-fit: cover; }
    .m { position: absolute; font-size: 30px; color: var(--muted); letter-spacing: .08em; }`,
    `<div class="title">Paris<span>1920s</span></div>
    <div class="grid">${g.map(h => `<img src="${I(h)}" alt="">`).join("")}</div>
    <div class="m" style="left:0;right:0;top:1070px;text-align:center">LATER ↓</div>
    <div class="m" style="left:80px;top:590px">← LONDON</div>
    <div class="m" style="right:60px;top:590px">AMSTERDAM →</div>`));
}

/* 5 — every place on one map: a dot per city, a few names with the years they reach back to */
{
  const by = {}; for (const b of TM.boards) (by[b.place] = by[b.place] || []).push(b.y);
  const x = lon => (lon + 180), y = lat => (90 - lat);
  const dots = Object.entries(TM.cities).map(([c, [la, lo]]) => `<circle cx="${x(lo)}" cy="${y(la)}" r="1.1"/>`).join("");
  const label = (c, dx, dy, anchor = "start") => { const [la, lo] = TM.cities[c], l = by[c], from = Math.min(...l), f = from < 0 ? -from + " BC" : from;
    return `<circle class="on" cx="${x(lo)}" cy="${y(la)}" r="1.9"/><text x="${x(lo) + dx}" y="${y(la) + dy}" text-anchor="${anchor}">${c}<tspan class="y"> ${f}–</tspan></text>`; };
  ideas.push(page(5, "Every place on one map", `
    svg { position: absolute; left: 40px; top: 120px; width: 1520px; height: 900px; }
    .land { fill: #ebe5d6; stroke: #d6cfbd; stroke-width: .15; }
    circle { fill: #1d1c1a; } circle.on { fill: #1d1c1a; }
    text { font: 5.2px "Courier New", monospace; fill: #1d1c1a; } .y { fill: #8a857b; }`,
    `<svg viewBox="0 22 360 213" preserveAspectRatio="xMidYMid meet"><path class="land" d="${TM.land}"/>${dots}
      ${label("Paris", -3, -3, "end")}${label("New York", -3, 5, "end")}${label("Tokyo", 3, 1.8)}${label("Babylon", 3, 6)}${label("Rio de Janeiro", 3, 1.8)}</svg>
    <div class="mono" style="position:absolute;left:0;right:0;top:1080px;text-align:center">${Object.keys(TM.cities).length} cities · ${TM.boards.length.toLocaleString("en")} boards</div>`));
}

/* 6 — magnifier: a faded street fills the paper, the lens shows it sharp (the page's new magnifier) */
{
  ideas.push(page(6, "Magnifier", `
    .bg { position: absolute; inset: 0; background: url(${I("e9539b4e706e8a62")}) center / cover; filter: grayscale(1) contrast(.6) brightness(1.5); opacity: .22; }
    .lens { position: absolute; left: 520px; top: 230px; width: 560px; height: 560px; border-radius: 50%; overflow: hidden;
      border: 22px solid #1d1c1a; box-shadow: 0 18px 40px #0004, inset 0 0 0 3px #f8f5ed55; }
    .lens div { position: absolute; left: -542px; top: -252px; width: 1600px; height: 1200px; background: url(${I("e9539b4e706e8a62")}) center / cover; filter: grayscale(1) contrast(1.08); transform: scale(1); }
    .handle { position: absolute; left: 1010px; top: 735px; width: 54px; height: 300px; background: #1d1c1a; border-radius: 27px; rotate: -45deg; transform-origin: top center; }`,
    `<div class="bg"></div><div class="handle"></div><div class="lens"><div></div></div>
    <div class="mono" style="position:absolute;left:0;right:0;top:1090px;text-align:center;color:#1d1c1a">Paris, June 1925</div>`));
}

/* 7 — the same street life through time: ordinary people of one city, decade by decade */
{
  const pp = [["6a9908c641ce2543", "1850s"], ["6f9307bc02aa817f", "1900s"], ["3a01b21921d493a4", "1930s"], ["c2c3dadf562f2288", "1950s"], ["fe559d14596b65a0", "1980s"]];
  ideas.push(page(7, "People through time", `
    .row { position: absolute; left: 80px; right: 80px; top: 300px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 28px; }
    .ph { aspect-ratio: 3 / 5.2; overflow: hidden; background: #e8e3d8; } .ph img { width: 100%; height: 100%; object-fit: cover; }
    figure { margin: 0; } figcaption { margin-top: 30px; text-align: center; }
    .city { position: absolute; left: 0; right: 0; top: 170px; text-align: center; font: 56px Georgia, serif; }`,
    `<div class="city">London</div><div class="row">${pp.map(([h, y]) => `<figure><div class="ph"><img class="bw" src="${I(h)}" alt=""></div><figcaption class="mono">${y}</figcaption></figure>`).join("")}</div>`));
}

/* 8 — a ticket: a torn stub from a roll, "Paris — 1920s", with the street on it */
{
  ideas.push(page(8, "Ticket", `
    .tk { position: absolute; left: 260px; top: 250px; width: 1080px; height: 620px; rotate: -4deg; background: #efe2c4; display: grid; grid-template-columns: 1fr 300px;
      box-shadow: 0 16px 40px #0003; -webkit-mask: radial-gradient(circle 22px at 0 50%, #0000 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle 22px at 100% 50%, #0000 98%, #000) right / 51% 100% no-repeat; }
    .tk .ph { margin: 44px 0 44px 60px; overflow: hidden; } .tk .ph img { width: 100%; height: 100%; object-fit: cover; filter: grayscale(1) sepia(.35) contrast(1.05); }
    .tk .stub { border-left: 4px dashed #b9a57c; margin: 24px 0; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 26px; text-align: center; }
    .stub .a { font: 700 30px "Courier New", monospace; letter-spacing: .3em; color: #8b2f22; }
    .stub .c { font: 700 62px Georgia, serif; letter-spacing: .04em; }
    .stub .y { font: 700 54px "Courier New", monospace; }
    .stub .n { font: 24px "Courier New", monospace; color: #8a857b; letter-spacing: .2em; }`,
    `<div class="tk"><div class="ph"><img src="${I("b210c2d419594ba3")}" alt=""></div>
      <div class="stub"><div class="a">ADMIT ONE</div><div class="c">PARIS</div><div class="y">1920s</div><div class="n">Nº 001614</div></div></div>`));
}

/* 9 — a contact sheet: frames from several cities and decades, one circled in grease pencil */
{
  const fr = [["128c1feba22e5b56", "PARIS 1910s"], ["223ab3d6266f4e6e", "NEW YORK 1930s"], ["a9771bccaa42a22a", "TOKYO 1920s"],
    ["3577aaa4d1aca9a5", "LONDON 1940s"], ["77c89fbc8baa060a", "PARIS 1950s"], ["23f1eed1a02e4885", "NEW YORK 1950s"]];
  const strip = (l, top) => `<div class="strip" style="top:${top}px">${l.map(([h, t], i) => `<div class="f"><img class="bw" src="${I(h)}" alt=""><span>${t}</span></div>`).join("")}</div>`;
  ideas.push(page(9, "Contact sheet", `
    body { background: #f3f0e8; }
    .strip { position: absolute; left: 120px; right: 120px; height: 360px; background: #161514; display: flex; gap: 22px; padding: 56px 30px; box-sizing: border-box; }
    .strip::before, .strip::after { content: ""; position: absolute; left: 0; right: 0; height: 18px; background: repeating-linear-gradient(90deg, transparent 0 18px, #e9e4d8 18px 34px, transparent 34px 52px); }
    .strip::before { top: 16px; } .strip::after { bottom: 16px; }
    .f { flex: 1; position: relative; } .f img { width: 100%; height: 100%; object-fit: cover; }
    .f span { position: absolute; left: 0; bottom: -38px; font: 18px "Courier New", monospace; color: #d7a743; letter-spacing: .12em; }
    .mark { position: absolute; left: 112px; top: 132px; width: 520px; height: 420px; }`,
    strip(fr.slice(0, 3), 160) + strip(fr.slice(3), 640) +
    `<svg class="mark" viewBox="0 0 520 420"><path d="M60 210 C 40 90, 200 40, 300 50 C 430 62, 500 140, 480 250 C 462 350, 330 390, 220 378 C 110 366, 50 300, 64 190 C 70 150, 100 120, 130 100" fill="none" stroke="#c0392b" stroke-width="9" stroke-linecap="round" opacity=".88"/></svg>`));
}

/* 10 — two cities, one decade: Paris and Tokyo in the 1920s, side by side */
{
  ideas.push(page(10, "Two cities, one decade", `
    .row { position: absolute; left: 150px; right: 150px; top: 230px; display: grid; grid-template-columns: 1fr 120px 1fr; align-items: center; }
    .ph { aspect-ratio: 4 / 5; overflow: hidden; } .ph img { width: 100%; height: 100%; object-fit: cover; }
    .mid { text-align: center; font: 60px "Courier New", monospace; color: var(--muted); }
    figure { margin: 0; } figcaption { margin-top: 30px; text-align: center; font: 52px Georgia, serif; }
    .y { position: absolute; left: 0; right: 0; top: 120px; text-align: center; }
    .y::after { content: ""; display: block; width: 48px; height: 2px; margin: 18px auto 0; background: #1d1c1a; }`,
    `<div class="y mono" style="color:#1d1c1a">1920s</div>
    <div class="row"><figure><div class="ph"><img class="bw" src="${I("b210c2d419594ba3")}" alt=""></div><figcaption>Paris</figcaption></figure>
      <div class="mid">↔</div>
      <figure><div class="ph"><img class="bw" style="transform:scale(1.12)" src="${I("a9771bccaa42a22a")}" alt=""></div><figcaption>Tokyo</figcaption></figure></div>`));
}

ideas.forEach((h, i) => fs.writeFileSync(path.join(__dirname, `idea-${String(i + 1).padStart(2, "0")}.html`), h));
console.log("wrote", ideas.length, "ideas");
