// ---------- moving around: corner arrows (place) and the time machine (time) ----------
let current, busy = false;
const slug = p => (p.place + "-" + p.year).toLowerCase().replace(/[^a-z0-9]+/g, "-");
const $navs = document.getElementById("navs"), $odo = document.getElementById("odo"), $where = document.getElementById("where");
const $earlier = document.getElementById("earlier"), $later = document.getElementById("later"), $ruler = document.getElementById("ruler");
const YEARS = [...new Set(PERIODS.map(p => p.y))].sort((a, b) => a - b), Y0 = YEARS[0] - 10, Y1 = YEARS[YEARS.length - 1] + 10;
const atYear = y => ((y - Y0) / (Y1 - Y0) * 100).toFixed(2) + "%";

function km(a, b) {
  const r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
// nearest city in each of the four diagonal directions, at the closest available year
function neighbours(p) {
  const here = CITIES[p.place], best = {};
  for (const [city, pos] of Object.entries(CITIES)) {
    if (city === p.place) continue;
    const dLon = ((pos[1] - here[1] + 540) % 360) - 180, q = (pos[0] >= here[0] ? "n" : "s") + (dLon >= 0 ? "e" : "w"), d = km(here, pos);
    if (!best[q] || d < best[q].d) best[q] = { city, d };
  }
  for (const q in best)
    best[q].period = PERIODS.filter(x => x.place === best[q].city).sort((a, b) => Math.abs(a.y - p.y) - Math.abs(b.y - p.y))[0];
  return best;
}
// earlier / later: stay in the same city if it has another period that way, otherwise hop to the nearest one in time
function timeStep(p, dir) {
  const way = PERIODS.filter(x => dir > 0 ? x.y > p.y : x.y < p.y);
  const pick = list => list.sort((a, b) => Math.abs(a.y - p.y) - Math.abs(b.y - p.y) || km(CITIES[p.place], CITIES[a.place]) - km(CITIES[p.place], CITIES[b.place]))[0];
  return pick(way.filter(x => x.place === p.place)) || pick(way);
}

function buildChrome() {
  $odo.innerHTML = [0, 1, 2, 3].map(i => `<div class="d"><div class="strip" style="--dd:${i * .08}s">${"0123456789".split("").map(n => `<span>${n}</span>`).join("")}</div></div>`).join("");
  $ruler.insertAdjacentHTML("beforeend", YEARS.map(y => `<i class="tick" data-y="${y}" style="left:${atYear(y)}"></i><span class="lbl" style="left:${atYear(y)}">${y}</span>`).join(""));
}
function updateChrome(p) {
  const digits = String(p.y).padStart(4, "0");
  [...digits].forEach((n, i) => {
    const d = $odo.children[i]; d.querySelector(".strip").style.setProperty("--n", n);
    d.style.opacity = /[1-9]/.test(digits.slice(0, i + 1)) ? 1 : .35;   // dim leading zeros
  });
  $where.textContent = p.place;
  $ruler.style.setProperty("--at", atYear(p.y));
  $ruler.querySelectorAll(".tick").forEach(t => t.classList.toggle("here", +t.dataset.y === p.y));
  for (const [btn, dir] of [[$earlier, -1], [$later, 1]]) {
    const t = timeStep(p, dir); btn.disabled = !t; btn._to = t;
    btn.querySelector("b").textContent = t ? (t.place === p.place ? t.year : `${t.place} ${t.year}`) : "—";
  }
  const nb = neighbours(p);
  $navs.innerHTML = Object.entries(nb).map(([q, n], i) => `
    <a class="nav ${q} a-${p.arrow || "sign"}" href="#${slug(n.period)}" data-q="${q}" style="--bd:${-i * .8}s" title="${n.period.place} ${n.period.year}">
      <span class="body"><span class="t">${n.city}<small>${n.period.year} · ${Math.round(n.d).toLocaleString("en")} km</small></span></span>
    </a>`).join("");
  $navs.querySelectorAll(".nav").forEach(a => a._to = nb[a.dataset.q].period);
  history.replaceState(null, "", "#" + slug(p));
}

// the board slides away opposite to the direction of travel; time travel adds a sepia blur
async function go(to, dx, dy, time) {
  if (!to || busy || to === current) return; busy = true;
  const fx = time ? " sepia(1) blur(5px)" : "";
  await $board.animate([{ transform: "none", opacity: 1, filter: "none" },
    { transform: `translate(${-dx * 7}%, ${-dy * 7}%) rotate(${-dx * 1.5}deg)`, opacity: 0, filter: "brightness(1.1)" + fx }],
    { duration: 300, easing: "ease-in" }).finished;
  render(to); window.scrollTo({ top: 0, behavior: "smooth" });
  await $board.animate([{ transform: `translate(${dx * 7}%, ${dy * 7}%) rotate(${dx * 1.5}deg)`, opacity: 0, filter: "brightness(1.1)" + fx },
    { transform: "none", opacity: 1, filter: "none" }], { duration: 450, easing: "cubic-bezier(.2,.8,.3,1)" }).finished;
  busy = false;
}
const DIRS = { nw: [-1, -1], ne: [1, -1], sw: [-1, 1], se: [1, 1] };
$navs.addEventListener("click", e => { const a = e.target.closest(".nav"); if (!a) return; e.preventDefault(); go(a._to, ...DIRS[a.dataset.q]); });
function travel(dir) {
  const btn = dir > 0 ? $later : $earlier; if (btn.disabled || busy) return;
  btn.classList.add("pull"); setTimeout(() => btn.classList.remove("pull"), 260);
  go(btn._to, 0, dir > 0 ? -1 : 1, true);   // later = up, earlier = down
}
$earlier.onclick = () => travel(-1);
$later.onclick = () => travel(1);
let wheelLock = 0;
document.getElementById("dial").addEventListener("wheel", e => { e.preventDefault(); if (Date.now() < wheelLock) return; wheelLock = Date.now() + 900; travel(e.deltaY < 0 ? 1 : -1); }, { passive: false });
document.addEventListener("keydown", e => {
  if ($lb.classList.contains("on")) return;
  if (e.key === "ArrowUp") { e.preventDefault(); travel(1); }
  if (e.key === "ArrowDown") { e.preventDefault(); travel(-1); }
});
