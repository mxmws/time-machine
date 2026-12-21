// Render idea-01 … idea-10 to PNG (1600 × 1200) and put all ten on one sheet (sheet.png). Needs Playwright.
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"), url = require("url");
(async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1600, height: 1200 } });
  const files = fs.readdirSync(__dirname).filter(f => /^idea-\d+\.html$/.test(f)).sort();
  for (const f of files) {
    await p.goto(url.pathToFileURL(path.join(__dirname, f)).href, { waitUntil: "networkidle" });
    const broken = await p.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src));
    await p.screenshot({ path: path.join(__dirname, f.replace(".html", ".png")) });
    console.log(f, await p.title(), broken.length ? "BROKEN " + broken.join(" ") : "");
  }
  const titles = []; for (const f of files) { await p.goto(url.pathToFileURL(path.join(__dirname, f)).href); titles.push(await p.title()); }
  const sheet = `<body style="margin:0;background:#e9e6de;font:22px 'Courier New',monospace;color:#1d1c1a">
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:36px;padding:40px">${files.map((f, i) => `<figure style="margin:0">
      <img src="${f.replace(".html", ".png")}" style="width:100%;display:block;box-shadow:0 2px 10px #0002"><figcaption style="margin-top:12px">${titles[i]}</figcaption></figure>`).join("")}</div></body>`;
  fs.writeFileSync(path.join(__dirname, "sheet.html"), sheet);
  await p.setViewportSize({ width: 1600, height: 800 });
  await p.goto(url.pathToFileURL(path.join(__dirname, "sheet.html")).href, { waitUntil: "load" });
  await p.screenshot({ path: path.join(__dirname, "sheet.png"), fullPage: true });
  await br.close();
})();
