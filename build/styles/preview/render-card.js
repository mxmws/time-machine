// card.html → card.png (1600 × 1200) and og.png (1200 × 630); then python makes the jpg/webp sizes. Needs Playwright.
const { chromium } = require("playwright"), path = require("path"), url = require("url");
(async () => {
  const b = await chromium.launch(), u = url.pathToFileURL(path.join(__dirname, "card.html")).href;
  for (const [q, w, h, out] of [["", 1600, 1200, "card.png"], ["?og", 1200, 630, "og.png"]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(u + q, { waitUntil: "load" }); await p.screenshot({ path: path.join(__dirname, out) }); await p.close();
  }
  await b.close();
})();
