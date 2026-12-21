// Build a local review gallery and contact sheets from a frozen VPS snapshot.
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const styles = path.resolve(__dirname, "../../../styles");
const count = Number(process.argv[2] || 150);
if (!Number.isInteger(count) || count < 1) throw Error("Invalid snapshot size");
const base = "board-assets/first-" + count;
const assets = JSON.parse(fs.readFileSync(path.join(styles, base, "manifest.json"), "utf8"));
const year = period => Number(period.match(/\d+/)?.[0] || 0) * (/BC/i.test(period) ? -1 : 1);
const cities = [...new Set(assets.map(asset => asset.place))].sort((a, b) => a.localeCompare(b));
assets.sort((a, b) => a.place.localeCompare(b.place) || year(a.year) - year(b.year));
if (assets.length !== count || new Set(assets.map(asset => asset.id)).size !== assets.length) {
  throw Error("Expected " + count + " unique drawings");
}
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const card = ({ id, place, alias, year, name, title }) => {
  if (!/^[a-z0-9-]+$/.test(id)) throw Error("Invalid board ID");
  const file = base + "/svg/" + id + ".svg";
  fs.accessSync(path.join(styles, file));
  const when = escape((alias || place) + " · " + year);
  return `<article data-city="${escape(place)}" data-search="${escape([place, alias, year, title, name].join(" "))}">
  <a class="drawing" href="${file}" target="_blank" rel="noopener" aria-label="View ${escape(name)} at full size">
    <img src="${file}" alt="${escape(name)}" loading="lazy">
  </a>
  <div class="caption"><div class="name">${escape(name)}</div><div class="when">${when}</div></div>
</article>`;
};
const title = "The first " + count + " board props";
const html = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="../fonts/fonts.css">
<style>
:root { color-scheme:dark; background:#101a29; color:#f5e6ca; font:16px/1.35 "Jost",Arial,sans-serif }
body { margin:auto; padding:clamp(16px,3vw,42px); max-width:1770px }
header { padding-bottom:18px; border-bottom:1px solid #93816574; margin-bottom:18px }
h1 { margin:0; font:400 clamp(29px,4vw,47px)/1.16 "Marcellus",Georgia,serif }
header p { color:#d5b987; margin:7px 0 0 }
.tools { margin:16px 0 0; display:flex; flex-wrap:wrap; gap:9px; align-items:center }
:is(input,select) { border:1px solid #8e7c61; border-radius:6px; color:inherit; background:#1b293c; font:inherit; padding:7px 11px }
input { width:min(270px,100%); box-sizing:border-box }
::placeholder { color:#d4c7b2 }
output { color:#d4bd96; margin-inline-start:5px }
.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(204px,1fr)); gap:12px }
article { background:#152235; border:1px solid #8e7c617a; border-radius:7px; overflow:hidden; min-width:0 }
.drawing { display:grid; place-items:center; height:151px; padding:5px 13px;
  background:radial-gradient(ellipse at 42% 34%,#455361,#263442 75%) }
.drawing img { display:block; width:100%; height:100%; max-height:151px; object-fit:contain; filter:drop-shadow(1px 3px 4px #07111b90) }
a:focus-visible, :is(input,select):focus-visible { outline:2px solid #f6d79e; outline-offset:2px }
.caption { text-align:center; padding:8px 7px }
.name { font-size:16px; overflow-wrap:anywhere }
.when { color:#d7bf96; font-size:13px; margin-top:3px }
[hidden] { display:none !important }
@media (max-width:530px) { .grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px } .drawing{height:110px;padding:4px 8px} .drawing img{max-height:110px} }
.sheet .grid { grid-template-columns:repeat(5,minmax(0,1fr)) }
.sheet .tools { display:none }
</style>
</head>
<body>
<header>
<h1>${title}</h1>
<p>Opus 5.5 · ${cities.length} cities</p>
<div class="tools">
<input id="search" type="search" placeholder="Search city, period, or prop" aria-label="Search props">
<select id="city" aria-label="City"><option value="">All cities</option>${cities.map(city=>`<option value="${escape(city)}">${escape(city)}</option>`).join("")}</select>
<output id="count" aria-live="polite">${count} props</output>
</div>
</header>
<main class="grid">${assets.map(card).join("\n")}</main>
<script>
const cards = [...document.querySelectorAll("article")];
const search = document.getElementById("search");
const city = document.getElementById("city");
const count = document.getElementById("count");
const fold = text => text.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
function filter(){
  const query = fold(search.value.trim());
  let visible = 0;
  for (const card of cards){
    card.hidden = Boolean((city.value && city.value !== card.dataset.city) || !fold(card.dataset.search).includes(query));
    if (!card.hidden) visible++;
  }
  count.textContent = visible === 1 ? "1 prop" : visible + " props";
}
search.addEventListener("input", filter);
city.addEventListener("change", filter);
</script>
</body>
</html>`;
const pagePath = path.join(styles, "board-props-" + count + ".html");
fs.writeFileSync(pagePath, html, "utf8");

async function makePdf(page) {
  await page.addStyleTag({content: `
@page { size:1480px 1046px; margin:0 }
html { print-color-adjust:exact; -webkit-print-color-adjust:exact }
body { padding:0; max-width:none }
.print-sheet { width:1480px; height:1046px; box-sizing:border-box; padding:24px 30px;
  background:#101a29; break-after:page }
.print-sheet:last-child { break-after:auto }
.print-sheet header { margin-bottom:12px; padding-bottom:10px }
.print-sheet h1 { font-size:30px }
.print-sheet header p { font-size:14px; margin-top:3px }
.print-sheet .grid { grid-template-columns:repeat(8,minmax(0,1fr)); gap:8px; grid-auto-rows:145px }
.print-sheet article { display:grid; grid-template-rows:minmax(0,1fr) auto }
.print-sheet .drawing { height:auto; min-height:0; overflow:hidden; padding:3px 8px; background:#29384a }
.print-sheet .drawing img { min-height:0; max-height:100%; filter:none }
.print-sheet .caption { padding:3px 6px }
.print-sheet .name { font-size:12px; line-height:1.04 }
.print-sheet .when { font-size:11px; margin-top:3px }
`});
  const pages = await page.evaluate(async () => {
    const cards = Array.from(document.querySelectorAll("article"));
    const pageSize = 48;
    const sheets = document.createDocumentFragment();
    for (let offset = 0; offset < cards.length; offset += pageSize) {
      const sheet = document.createElement("section");
      sheet.className = "print-sheet";
      const header = document.createElement("header");
      const title = document.createElement("h1");
      const range = document.createElement("p");
      title.textContent = "Time Machine board props";
      range.textContent = "Opus 5.5 · " + (offset + 1) + "–" +
        Math.min(offset + pageSize, cards.length) + " of " + cards.length;
      header.append(title, range);
      const grid = document.createElement("div");
      grid.className = "grid";
      grid.append(...cards.slice(offset, offset + pageSize));
      sheet.append(header, grid);
      sheets.append(sheet);
    }
    document.body.replaceChildren(sheets);
    const imgs = [...document.images];
    for (const img of imgs) img.loading = "eager";
    await document.fonts.ready;
    await Promise.all(imgs.map(img => img.decode()));
    for (const card of cards) {
      if (card.querySelector(".when").getBoundingClientRect().bottom > card.getBoundingClientRect().bottom) {
        throw Error("City caption is clipped");
      }
    }
    return document.querySelectorAll(".print-sheet").length;
  });
  const output = path.join(styles, "previews", "board-props-" + count + ".pdf");
  await page.pdf({path:output, printBackground:true, preferCSSPageSize:true});
  console.log("Rendered", count, "drawings on", pages, "PDF pages");
}

async function makeSheets() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1480, height: 900 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(pathToFileURL(pagePath).href);
    if (await page.locator("article").count() !== count) throw Error("Wrong gallery size");
    await page.locator("#city").selectOption(cities[0]);
    const expected = assets.filter(asset => asset.place === cities[0]).length;
    if (await page.locator("article:visible").count() !== expected) throw Error("City filter failed");
    await page.locator("#city").selectOption("");
    if (process.argv.includes("--gallery-only")) {
      await page.evaluate(async () => {
        const images = Array.from(document.images);
        for (let offset = 0; offset < images.length; offset += 64) {
          const batch = images.slice(offset, offset + 64);
          for (const image of batch) image.loading = "eager";
          await Promise.all(batch.map(image => image.decode()));
        }
      });
      if (errors.length) throw Error(errors.join("\n"));
      console.log("Verified", count, "drawings in the review gallery");
      return;
    }
    if (count !== 150) {
      await makePdf(page);
      if (errors.length) throw Error(errors.join("\n"));
      return;
    }
    for (let sheet = 0; sheet < 3; sheet++) {
      await page.evaluate(async sheet => {
        document.documentElement.classList.add("sheet");
        document.querySelector("h1").textContent = "Board props " + (sheet * 50 + 1) + "–" + ((sheet + 1) * 50) + " of 150";
        document.querySelector("header p").textContent = "Original SVG illustrations by Opus 5.5";
        await document.fonts.ready;
        const drawings = [...document.querySelectorAll("article")].flatMap((card, i) => {
          card.hidden = Math.floor(i / 50) !== sheet;
          if (card.hidden) return [];
          const img = card.querySelector("img");
          img.loading = "eager";
          return [img.decode()];
        });
        if (drawings.length !== 50) throw Error("Wrong sheet size");
        await Promise.all(drawings);
      }, sheet);
      await page.screenshot({path: path.join(styles, "previews", "board-props-150-" + (sheet + 1) + ".jpg"),
        fullPage: true, quality: 94});
    }
    if (errors.length) throw Error(errors.join("\n"));
    console.log("Verified the gallery and rendered three sheets of 50.");
  } finally {
    await browser.close();
  }
}
makeSheets().catch(error => { console.error(error); process.exitCode = 1; });
