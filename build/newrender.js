  let order = 0;
  const pieces = Object.entries(SLOTS).map(([key, L]) => {
    const items = p.slots[key]; if (!items || !items.length) return "";
    const fan = FAN[L.fan] || FAN.x;
    const pileVars = `--x:${L.x}%;--y:${L.y}%;--w:${L.w}%;--h:${L.h}%;--r:${(L.r + (rand() * 2 - 1) * .8).toFixed(2)}deg;--z:${L.z};--d:${order++ * 110}ms`;
    const cards = items.slice(0, 3).map((it, i) => {
      // resting: slightly askew under the top card; fanned: spread out along the slot's fan direction
      const rest = i === 0 ? [0, 0, 0] : [(rand() * 6 - 3), (rand() * 5 - 1), (i === 1 ? 1 : -1) * (3 + rand() * 4)];
      const out = i === 0 ? [0, 0, (rand() * 4 - 2)] : fan[i - 1];
      const vars = `--k:${3 - i};--sx:${rest[0].toFixed(1)}%;--sy:${rest[1].toFixed(1)}%;--sr:${rest[2].toFixed(1)}deg;`
        + `--fx:${out[0]}%;--fy:${out[1]}%;--fr:${(+out[2]).toFixed(1)}deg;`
        + `--torn:${/torn|strip|halftone|map/.test(L.style) ? torn(rand, L.style === "strip" ? 3 : 1.6) : "none"};--pos:${it.pos || "50% 30%"};`
        + `--tr:${(rand() * 10 - 5).toFixed(1)}deg;--lr:${(rand() * 4 - 2).toFixed(1)}deg`;
      const label = L.style.includes("polaroid") ? `<div class="hand">${i === 0 ? L.label : esc(it.caption)}</div>`
        : L.typed ? `<div class="typed">${i === 0 ? `<b>${L.label.toUpperCase()}</b> — ` : ""}${esc(it.caption)}</div>` : "";
      return `<div class="piece ${i === 0 ? "top" : ""}" style="${vars}" data-key="${key}" data-i="${i}" tabindex="0">
        ${L.tape && i === 0 ? `<div class="tape"></div>` : ""}
        <div class="paper"><img src="${img(it.file, 900)}" alt="${esc(L.label + ": " + it.caption)}"></div>${label}</div>`;
    }).join("");
    const scrawl = L.scrawl ? `<div class="scrawl" style="left:${L.scrawl[0]}%;top:${L.scrawl[1]}%">${L.label}</div>` : "";
    const count = items.length > 1 && L.style !== "map" ? `<div class="count">${Math.min(items.length, 3)}</div>` : "";
    return `<div class="pile ${L.style}" style="${pileVars}">${cards}${scrawl}${count}</div>`;
  }).join("");
