// Shared by the Wall layouts (wall-edges, wall-split, wall-sheet): the picture wall, stepping through time and place,
// wheel / keys / swipes, the map, the timeline, the four signs, edge labels, the enlarged picture and the place search.
// Up / down = time (later is down, like reading on), left / right = place (west / east along the sign network).
(function () {
const W = window.W = {}, I = window.I;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
W.phone = () => matchMedia("(max-width: 760px)").matches;

/* ---------- pictures: shapes are known before a wall slides in ---------- */
const shape = new Map(), fit = r => Math.max(.45, Math.min(2.4, r)), WAIT = 300, asked = new Set();
// the wall shows a selection, as large as the screen allows: one picture of each kind first, then a second of each …
// (about 5 on a phone, 6–12 on larger screens). The enlarged view steps through all of the board's pictures.
function howMany() {
  if (W.phone()) return 5;
  const r = stage ? stage.getBoundingClientRect() : { width: innerWidth * .6, height: innerHeight * .7 };
  return Math.max(6, Math.min(12, Math.round(r.width * r.height / 90000)));
}
function choose(all, n) {
  const byKind = new Map(); all.forEach(p => { if (!byKind.has(p.kind)) byKind.set(p.kind, []); byKind.get(p.kind).push(p); });
  const first = TM.order || ["street", "people", "building", "famous", "canvas", "book", "interior"];   // the city first, then its people
  const lists = [...byKind.entries()].sort((x, y) => first.indexOf(x[0]) - first.indexOf(y[0])).map(e => e[1]), keep = new Set();
  for (let round = 0; keep.size < Math.min(n, all.length); round++) for (const l of lists) if (l[round] && keep.size < n) keep.add(l[round]);
  return all.filter(p => keep.has(p));   // in the board's own order (kind by kind)
}
function load(b, wait = 1500) {
  const all = picturesOf(b.id), pics = choose(all, howMany());
  return Promise.race([
    Promise.all(pics.map(p => shape.has(p.hash) ? null : new Promise(res => { const im = new Image();
      im.onload = () => { shape.set(p.hash, fit(im.naturalWidth / im.naturalHeight)); res(); };
      im.onerror = () => { shape.set(p.hash, 1.3); res(); }; im.src = img(p.hash); }))),
    new Promise(res => setTimeout(res, wait))]).then(() => ({ all, pics }));
}
const prefetch = b => { if (b && !asked.has(b.id)) { asked.add(b.id); load(b); } };

// balanced justified rows, as large as the area allows
function layout(wall) {
  const items = [...wall.children], n = items.length; if (!n) return;
  items.forEach(el => el.dataset.known = shape.has(el.dataset.h) ? 1 : 0);
  const ratio = items.map(el => shape.get(el.dataset.h) || 1.3);
  const Wd = wall.clientWidth, H = wall.clientHeight, gap = W.phone() ? 4 : 8, pre = [0];
  if (!Wd || !H) return;
  ratio.forEach(r => pre.push(pre[pre.length - 1] + r));
  function partition(k) {
    const cost = Array.from({ length: k + 1 }, () => Array(n + 1).fill(Infinity)), cut = Array.from({ length: k + 1 }, () => Array(n + 1).fill(0));
    cost[0][0] = 0;
    for (let r = 1; r <= k; r++) for (let j = r; j <= n; j++) for (let i = r - 1; i < j; i++) {
      const c = cost[r - 1][i] + (pre[j] - pre[i]) ** 2; if (c < cost[r][j]) { cost[r][j] = c; cut[r][j] = i; } }
    const rows = []; for (let r = k, j = n; r > 0; r--) { const i = cut[r][j]; rows.unshift([...Array(j - i).keys()].map(x => x + i)); j = i; }
    return rows;
  }
  const rowH = row => (Wd - gap * (row.length - 1)) / row.reduce((s, i) => s + ratio[i], 0);
  let best = null;
  for (let k = 1; k <= n; k++) { const rows = partition(k), tot = rows.reduce((s, r) => s + rowH(r) + gap, -gap), sc = Math.min(1, H / tot);
    if (!best || tot * sc * sc > best.score) best = { rows, tot, sc, score: tot * sc * sc }; }
  const { rows, sc } = best, ox = (Wd - Wd * sc) / 2, oy = (H - best.tot * sc) / 2;
  let y = 0;
  rows.forEach(row => { const rh = rowH(row); let x = 0;
    row.forEach(i => { const w = ratio[i] * rh; Object.assign(items[i].style, { left: ox + x * sc + "px", top: oy + y * sc + "px", width: w * sc + "px", height: rh * sc + "px" }); x += w + gap; });
    y += rh + gap; });
}

/* ---------- the stage: the old wall leaves in the direction of travel, the new one comes from the other side ---------- */
let stage = null, pics = [], shown = null;
const AWAY = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, OPP = { up: "down", down: "up", left: "right", right: "left" };
const shift = (dir, el, k = 1) => { const v = AWAY[dir]; if (!v) return "scale(.97)"; const d = (v[0] ? el.clientWidth * .32 : 90) * k; return `translate(${v[0] * d}px, ${v[1] * d}px)`; };
const live = () => stage.querySelector(".wall:not(.leaving)");
function makeWall(list, all) {
  const wall = document.createElement("div"); wall.className = "wall";
  wall.innerHTML = list.map(p => `<button data-i="${all.indexOf(p)}" data-h="${p.hash}" aria-label="${esc(p.caption)}"><img src="${img(p.hash)}" alt="" draggable="false"></button>`).join("");
  wall.querySelectorAll("button").forEach(el => { const i = +el.dataset.i;
    el.onclick = () => { if (!W.dragged) focus(i); };
    el.onmouseenter = () => W.onHover && W.onHover(pics[i]);
    el.onmouseleave = () => W.onHover && W.onHover(null);
    el.querySelector("img").onload = e => { if (el.dataset.known === "1") return;
      shape.set(el.dataset.h, fit(e.target.naturalWidth / e.target.naturalHeight)); el.dataset.known = 1;
      if (wall.isConnected && !wall.classList.contains("leaving")) { cancelAnimationFrame(wall.fix); wall.fix = requestAnimationFrame(() => layout(wall)); } };
  });
  return wall;
}
async function show(b, dir) {
  stage.querySelectorAll(".wall:not(.leaving)").forEach(o => { o.classList.add("leaving"); o.style.transition = "";
    o.style.transform = calm.matches ? "" : shift(dir, o); o.style.opacity = 0; setTimeout(() => o.remove(), 480); });
  const { all, pics: list } = await load(b, shown ? WAIT : 1500);
  if (current() !== b) return;   // the reader has moved on meanwhile
  pics = all; closeFocus(); W.onHover && W.onHover(null);
  const wall = makeWall(list, all);
  wall.style.transition = "none"; wall.style.opacity = 0;
  stage.prepend(wall); layout(wall);
  wall.style.transform = calm.matches || !shown ? "" : shift(OPP[dir] || dir, wall, .7);
  wall.getBoundingClientRect();
  wall.style.transition = ""; wall.style.transform = ""; wall.style.opacity = "";
  shown = b;
}
addEventListener("resize", () => { const w = stage && live(); if (w) layout(w); });
W.relayout = () => { const w = stage && live(); if (w) layout(w); };

/* ---------- moving through time and place ---------- */
let nextDir = null, byTravel = false;
W.near = {};
W.goTime = t => { if (!t) return false; nextDir = t.y > current().y ? "up" : "down"; go(t); return true; };
W.later = d => W.goTime(step(current(), d));
// east (+1) / west (-1): along one line round the earth through the major cities (eastward order).
// Smaller cities are reached on the map; from there, left / right joins the line at its nearest leg.
const ROUTE = W.ROUTE = (window.ROUTE_AT || ["San Francisco", "Los Angeles", "Mexico City", "Chicago", "Havana", "New York", "Lima", "Buenos Aires", "Rio de Janeiro",
  "Lisbon", "Madrid", "London", "Paris", "Amsterdam", "Berlin", "Prague", "Vienna", "Venice", "Rome", "Athens", "Cairo", "Jerusalem", "Istanbul",
  "Moscow", "Tbilisi", "Tehran", "Samarkand", "Mumbai", "Delhi", "Kolkata", "Bangkok", "Singapore", "Jakarta",
  "Hong Kong", "Beijing", "Shanghai", "Seoul", "Tokyo", "Sydney"]).filter(c => TM.cities[c] && BY_PLACE[c]);
const lonGap = (a, b) => ((b - a + 540) % 360) - 180;
function routeSides(place) {
  const n = ROUTE.length, i = ROUTE.indexOf(place), at = k => ROUTE[(k + n) % n];
  if (i >= 0) return { west: at(i - 1), east: at(i + 1) };
  const [la, lo] = TM.cities[place], k = Math.cos(la * Math.PI / 180);
  let best = null;
  for (let j = 0; j < n; j++) {   // nearest leg A→B (flat projection, longitudes scaled by latitude)
    const A = TM.cities[at(j)], B = TM.cities[at(j + 1)];
    const ax = lonGap(lo, A[1]) * k, ay = A[0] - la, bx = ax + lonGap(A[1], B[1]) * k, by = B[0] - la;
    const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, -(ax * vx + ay * vy) / (vx * vx + vy * vy || 1)));
    const d = Math.hypot(ax + vx * t, ay + vy * t);
    if (!best || d < best.d) best = { d, j, t };
  }
  const { j, t } = best;
  if (best.d > 14) {   // far from the line (e.g. Cape Town): the nearest major city that really lies west / east
    const side = deg => ROUTE.map(c => ({ c, d: km(TM.cities[place], TM.cities[c]), b: mapBearing(TM.cities[place], TM.cities[c]) }))
      .filter(o => angDiff(o.b, deg) <= 60).sort((a, z) => a.d - z.d)[0];
    const w = side(270), e = side(90);
    if (w && e) return { west: w.c, east: e.c };
  }
  if (t > 0 && t < 1) return { west: at(j), east: at(j + 1) };
  const e = t <= 0 ? j : j + 1, east = lonGap(TM.cities[at(e)][1], lo) > 0;   // beside one stop: is the city east or west of it?
  return east ? { west: at(e), east: at(e + 1) } : { west: at(e - 1), east: at(e) };
}
let trail = null;   // the last sideways move, so the opposite swipe always leads back
W.sideTarget = s => {
  const b = current();
  if (trail && trail.to === b && trail.dir === -s) return { city: trail.from.place, period: trail.from };
  const city = routeSides(b.place)[s > 0 ? "east" : "west"];
  return city && city !== b.place ? { city, period: mapTarget(city, b) } : null;
};
W.side = s => { const o = W.sideTarget(s); if (!o) return false; trail = { from: current(), to: o.period, dir: s }; W.travel(o.period, s > 0 ? "left" : "right"); return true; };
W.travel = (to, dir = "fade") => { if (!to) return; byTravel = true; cameFrom = current(); nextDir = dir; go(to); };
W.jump = to => { nextDir = "fade"; go(to); };

/* ---------- wheel / trackpad: each gesture is one step; a held scroll keeps stepping; momentum never adds a step ---------- */
function wheelAxis(onStep) {
  let acc = 0, armed = true, last = 0, lastStep = 0, lastMag = 0, peak = 0;
  return (delta, now) => {
    const mag = Math.abs(delta);
    if (now - last > 140 || (acc && Math.sign(delta) !== Math.sign(acc)) || (mag > lastMag * 2.5 && mag > 12 && now - lastStep > 220)) { acc = 0; armed = true; peak = 0; }
    peak = Math.max(peak, mag);
    const fading = mag < peak * .75;
    last = now; lastMag = mag;
    if (armed) { acc += delta; if (Math.abs(acc) >= 24) { onStep(Math.sign(acc)); armed = false; acc = 0; lastStep = now; } }
    else if (!fading) { acc += delta; if (Math.abs(acc) >= 400 && now - lastStep > 400) { onStep(Math.sign(acc)); acc = 0; lastStep = now; } }
  };
}
const vWheel = wheelAxis(d => W.later(d)), hWheel = wheelAxis(d => W.side(d));
addEventListener("wheel", e => {
  if (document.querySelector("dialog[open]")) return;
  if (e.target.closest && e.target.closest(".nowheel")) return;   // e.g. an open map: no time travel underneath
  const sc = e.target.closest && e.target.closest(".scrolls");
  if (sc && sc.scrollHeight > sc.clientHeight + 1) return;   // a panel with its own scrolling
  e.preventDefault();
  if (focusEl.classList.contains("open")) return;
  const k = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 600 : 1, now = performance.now();
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) hWheel(e.deltaX * k, now); else if (e.deltaY) vWheel(e.deltaY * k, now);
}, { passive: false });

/* ---------- swipes: the wall follows the finger; let go far or fast enough and it moves on ---------- */
function swipes(el) {
  let t = null;
  const target = (axis, s) => axis === "y" ? step(current(), s) : W.sideTarget(s);
  const snapBack = () => { const w = live(); if (w) { w.style.transition = ""; w.style.transform = ""; w.style.opacity = ""; } W.onDrag && W.onDrag(null); };
  el.addEventListener("touchstart", e => { if (e.touches.length > 1) { if (t && t.axis) snapBack(); t = null; return; }
    const p = e.touches[0]; t = { x: p.clientX, y: p.clientY, t: performance.now(), axis: null, d: 0 }; }, { passive: true });
  el.addEventListener("touchmove", e => {
    if (!t) return;
    const p = e.touches[0], dx = p.clientX - t.x, dy = p.clientY - t.y;
    if (!t.axis) { if (Math.hypot(dx, dy) < 10) return; t.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y"; }
    e.preventDefault();
    const d = t.axis === "x" ? dx : dy, s = d < 0 ? 1 : -1, ok = !!target(t.axis, s), k = ok ? 1 : .25, w = live();
    t.d = d;
    if (w) { w.style.transition = "none"; w.style.transform = t.axis === "x" ? `translateX(${d * k}px)` : `translateY(${d * k}px)`; w.style.opacity = 1 - Math.min(.45, Math.abs(d * k) / 500); }
    W.onDrag && W.onDrag(t.axis, s, ok ? Math.min(1, Math.abs(d) / 80) : 0);
  }, { passive: false });
  const end = e => {
    if (!t || !t.axis) { t = null; return; }
    const d = t.d, v = Math.abs(d) / (performance.now() - t.t), s = d < 0 ? 1 : -1, axis = t.axis;
    t = null; W.dragged = true; setTimeout(() => W.dragged = false, 60);
    const go = e.type === "touchend" && (Math.abs(d) > 80 || (Math.abs(d) > 30 && v > .5));
    W.onDrag && W.onDrag(null);
    if (!(go && (axis === "y" ? W.later(s) : W.side(s)))) snapBack();
  };
  el.addEventListener("touchend", end); el.addEventListener("touchcancel", end);
}

/* ---------- enlarged picture: ← → or swipe sideways for the next one, swipe down or Esc to close ---------- */
const focusEl = document.createElement("div"); let at = -1;
focusEl.className = "wfocus";
focusEl.innerHTML = `<button class="back" aria-label="Previous">‹</button><a class="pic" target="_blank" rel="noopener"><img alt=""></a><button class="fwd" aria-label="Next">›</button><div class="cap"></div><button class="x" aria-label="Close">×</button>`;
function focus(i) {
  if (!pics.length) return;
  at = (i + pics.length) % pics.length; const p = pics[at];
  // the picture itself leads to the Wikipedia article that fits it best (I.link), else to its source (Commons page with author
  // and licence); the source link under it always stays
  const src = commons(p.file) + (I.lang === "en" ? "" : "?uselang=" + I.lang), link = focusEl.querySelector(".pic");
  const wp = I.link && I.link(p), wait = I.links && I.links();
  if (wait) wait.then(() => { if (pics[at] === p) focus(at); });   // the English link file arrives: show the link it holds
  focusEl.querySelector("img").src = img(p.hash); focusEl.querySelector("img").alt = p.caption;
  link.href = wp || src; link.title = (wp ? I.wiki() : I.t("source")) + " ↗";
  focusEl.querySelector(".cap").innerHTML = `<span class="k">${esc(I.kind(p.kind))} · ${esc(I.t("of")(at + 1, pics.length))}</span><br><bdi>${esc(p.caption)}</bdi>` +
    (wp ? `<a href="${esc(wp)}" target="_blank" rel="noopener">${esc(I.wiki())}</a>` : "") + `<a href="${src}" target="_blank" rel="noopener">${esc(I.t("source"))}</a>`;
  focusEl.querySelector(".cap").dir = I.dir();
  focusEl.classList.add("open");
}
function closeFocus() { focusEl.classList.remove("open"); at = -1; }
// another language: the same pictures with captions in it
W.refresh = () => { if (!shown) return; pics = picturesOf(shown.id); const w = live();
  if (w) w.querySelectorAll("button").forEach(el => el.setAttribute("aria-label", pics[+el.dataset.i]?.caption || ""));
  if (at >= 0) focus(at); };
focusEl.querySelector(".back").onclick = () => focus(at - 1);
focusEl.querySelector(".fwd").onclick = () => focus(at + 1);
focusEl.querySelector(".x").onclick = closeFocus;
focusEl.onclick = e => { if (e.target === focusEl) closeFocus(); };
{ let f = null;
  focusEl.addEventListener("touchstart", e => { f = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
  focusEl.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
  focusEl.addEventListener("touchend", e => { if (!f) return; const dx = e.changedTouches[0].clientX - f.x, dy = e.changedTouches[0].clientY - f.y; f = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) focus(at + (dx < 0 ? 1 : -1)); else if (dy > 80) closeFocus(); }); }

/* ---------- place search ---------- */
let dlg = null;
W.search = () => {
  if (!dlg) {
    dlg = document.createElement("dialog"); dlg.className = "wsearch";
    dlg.innerHTML = `<div class="pick"><input placeholder="Search a place…" autocomplete="off" aria-label="Search a place"><ul class="scrolls"></ul></div>`;
    document.body.append(dlg);
    const q = dlg.querySelector("input"), ul = dlg.querySelector("ul");
    dlg.list = () => { const n = q.value.trim().toLowerCase();
      ul.innerHTML = PLACES.filter(p => !n || p.toLowerCase().includes(n)).map(p => { const l = BY_PLACE[p];
        return `<li><button data-p="${esc(p)}">${esc(p)}<small>${esc(l[0].year)} – ${esc(l[l.length - 1].year)}</small></button></li>`; }).join("");
      ul.querySelectorAll("button").forEach(x => x.onclick = () => { dlg.close(); W.jump(nearest(x.dataset.p, current().y)); }); };
    q.oninput = dlg.list;
    q.onkeydown = e => { if (e.key === "Enter") ul.querySelector("button")?.click(); };
    dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  }
  dlg.querySelector("input").value = ""; dlg.list(); dlg.showModal();
  if (!W.phone()) dlg.querySelector("input").focus();
};

/* ---------- map: glides to each new place; optionally draggable, with the route line and hints toward the next major city ---------- */
let maps = 0;
W.map = (el, opt = {}) => {
  const id = "mt" + ++maps, span = opt.span || 40, all = opt.labels === "all", off = opt.offset || [0, 0], route = !!opt.route, signsOn = opt.signs !== false,
    drawLine = route && opt.line !== false;
  const line = () => { let px = null; return [...ROUTE, ROUTE[0]].map((c, i) => { let x = TM.cities[c][1] + 180; if (px !== null) { while (x - px > 180) x -= 360; while (px - x > 180) x += 360; }
    px = x; return (i ? "L" : "M") + x.toFixed(2) + " " + (90 - TM.cities[c][0]).toFixed(2); }).join(""); };
  el.classList.add("wmap"); if (opt.drag) el.classList.add("drag", "nowheel");
  el.insertAdjacentHTML("afterbegin", `<svg aria-label="Map"><g id="${id}"><path style="fill: var(--land); stroke: var(--coast); stroke-width: .6px; vector-effect: non-scaling-stroke; stroke-linejoin: round" d="${TM.land}"/></g>
    <use href="#${id}" x="-360"/><use href="#${id}" x="360"/>` +
    (drawLine ? `<g id="${id}r"><path style="fill: none; stroke: var(--accent); stroke-opacity: .32; stroke-width: 1.3px; vector-effect: non-scaling-stroke; stroke-linejoin: round" d="${line()}"/></g>
    <use href="#${id}r" x="-360"/><use href="#${id}r" x="360"/>` : "") +
    `<g class="dots"></g><g class="labels"></g></svg><div class="tip"></div><div class="sugg"></div>` + (opt.drag ? `<button class="recentre" hidden></button>` : ""));
  const svg = el.querySelector("svg"), $dots = el.querySelector(".dots"), $labels = el.querySelector(".labels"), tip = el.querySelector(".tip"),
    sugg = el.querySelector(".sugg"), recentre = el.querySelector(".recentre");
  let view = null, anim = 0, cx0 = 180, last = null, follow = true, place = null, labAt = null;
  const posAt = (c, cx) => { let x = TM.cities[c][1] + 180; while (x - cx > 180) x -= 360; while (cx - x > 180) x += 360; return [x, 90 - TM.cities[c][0]]; };
  const pos = c => posAt(c, cx0);
  const unit = () => span / Math.max(80, Math.min(el.clientWidth, el.clientHeight));   // degrees per screen pixel
  const clampY = v => { v[1] = Math.max(-8, Math.min(172 - v[3], v[1])); return v; };
  const frame = ([x, y]) => { const u = unit(), w = el.clientWidth * u, h = el.clientHeight * u; return clampY([x - w * (.5 + off[0]), y - h * (.5 + off[1]), w, h]); };
  const setView = v => { view = v; svg.setAttribute("viewBox", v.join(" ")); };
  const centre = () => [view[0] + view[2] / 2, view[1] + view[3] / 2];
  function glide(to, done) {
    cancelAnimationFrame(anim);
    if (!view || calm.matches) { setView(to); return done && done(); }
    const from = view.slice(), t0 = performance.now(), ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    const tick = now => { const t = Math.min(1, (now - t0) / 650), e = ease(t); setView(from.map((v, i) => v + (to[i] - v) * e));
      if (t < 1) anim = requestAnimationFrame(tick); else done && done(); };
    anim = requestAnimationFrame(tick);
  }

  // dots for every city (each with a hover area up to halfway to its neighbour), names where there is room
  function render(rect) {
    const { b, near } = last, u = unit(), here = pos(b.place), now = new Set(members(b));
    const signs = signsOn ? new Set(Object.values(near).map(n => n.city)) : new Set(), big = new Set(route ? ROUTE : []);
    // what a dot is does not depend on the time (so changing the time never redraws the map); only "dim" does: no pictures at this time
    const kindOf = c => signs.has(c) ? "sign" : big.has(c) ? "big" : "city", rank = { city: 0, big: 1, sign: 2 };
    const dim = c => !signs.has(c) && !now.has(c) ? " dim" : "";
    const pts = Object.keys(TM.cities).filter(c => c !== b.place && BY_PLACE[c]).map(c => ({ c, xy: pos(c), kind: kindOf(c) })).sort((p, q) => rank[p.kind] - rank[q.kind]);
    const xys = [here, ...pts.map(p => p.xy)];
    pts.forEach(p => p.half = Math.min(...xys.filter(o => o !== p.xy).map(o => Math.hypot(o[0] - p.xy[0], o[1] - p.xy[1]) / 2)));
    const R = { sign: 4.2, big: 4, city: 2.8 };
    $dots.innerHTML = `<circle class="halo" cx="${here[0]}" cy="${here[1]}" r="${12 * u}"/><circle class="cd here" cx="${here[0]}" cy="${here[1]}" r="${5.5 * u}"/>` +
      pts.map(p => `<g class="pt ${p.kind}${dim(p.c)}" data-c="${esc(p.c)}"><circle class="hit" cx="${p.xy[0]}" cy="${p.xy[1]}" r="${Math.min(16 * u, p.half)}"/>` +
        `<circle class="cd" cx="${p.xy[0]}" cy="${p.xy[1]}" r="${R[p.kind] * u}"/></g>`).join("");
    // names: one set for the whole world at this zoom, so the map names the same places at rest and while dragged.
    // Here first, then the signs, the major cities and the others, most boards first; each keeps clear space around it
    // and never covers a dot — wherever there is room, a place is named
    const byBoards = (p, q) => BY_PLACE[q.c].length - BY_PLACE[p.c].length, phone = W.phone();
    const named = [[b.place, "here", 13.5], ...pts.filter(p => p.kind === "sign").map(p => [p.c, "sign", 12.5]),
      ...pts.filter(p => p.kind === "big").sort(byBoards).map(p => [p.c, "big", 12.5]),
      ...(all ? pts.filter(p => p.kind === "city").sort(byBoards).map(p => [p.c, "", 11]) : [])];
    $labels.innerHTML = named.map(([c, k, fs]) => `<text class="${k}${k === "here" ? "" : dim(c)}" font-size="${fs * u}" style="stroke-width:${3 * u}px" data-c="${esc(c)}">${esc(I.name(c))}</text>`).join("");
    const placed = [[here[0] - 6 * u, here[1] - 6 * u, here[0] + 6 * u, here[1] + 6 * u]], padX = (phone ? 8 : 6) * u, padY = (phone ? 4 : 3) * u;
    const [asc, desc] = { ar: [1, .5], ur: [1.25, .8], bn: [1, .45], hi: [1, .45] }[I.lang] || [.8, .25];   // Arabic, Bengali and Devanagari reach higher and lower
    const dotBox = pts.map(p => { const r = (R[p.kind] + 2) * u; return [p.xy[0] - r, p.xy[1] - r, p.xy[0] + r, p.xy[1] + r]; });
    $labels.querySelectorAll("text").forEach(t => {
      const [x0, y0] = pos(t.dataset.c), fs = +t.getAttribute("font-size"), w = t.getComputedTextLength() || fs * 4, g = 7 * u;
      const tries = [[x0 + g, y0 + fs * .35, "start"], [x0 - g, y0 + fs * .35, "end"], [x0 - w / 2, y0 + g + fs * asc, "start"], [x0 - w / 2, y0 - g - fs * desc, "start"]];
      const box = ([x, y, a]) => a === "end" ? [x - w, y - fs * asc, x, y + fs * desc] : [x, y - fs * asc, x + w, y + fs * desc];
      const hits = (q, o, px = 0, py = 0) => q[0] - px < o[2] && q[2] + px > o[0] && q[1] - py < o[3] && q[3] + py > o[1];
      const free = c => { const q = box(c); return !placed.some(o => hits(q, o, padX, padY)) && !dotBox.some(o => hits(q, o)); };
      const forced = t.classList.contains("here") || t.classList.contains("sign");
      const pick = tries.find(free) || (forced ? tries[0] : null);
      if (!pick) return t.remove();
      t.setAttribute("x", pick[0]); t.setAttribute("y", pick[1]); t.setAttribute("text-anchor", pick[2]); placed.push(box(pick));
    });
    $dots.querySelectorAll(".pt").forEach(d => {
      const c = d.dataset.c, target = () => mapTarget(c, last.b);
      d.onclick = () => { if (el.dragged) return; tip.style.display = "none"; W.travel(target()); };
      d.onmouseenter = () => { if (el.classList.contains("dragging")) return; const r = d.querySelector(".cd").getBoundingClientRect(), m = el.getBoundingClientRect(), t = target();
        tip.textContent = I.name(t.alias || c) + (t.year !== last.b.year ? " · " + I.year(t) : ""); tip.dir = "auto";
        Object.assign(tip.style, { left: r.left - m.left + r.width / 2 + "px", top: r.top - m.top + "px", display: "block" }); };
      d.onmouseleave = () => tip.style.display = "none";
    });
  }

  // where one side of the view holds no major city (an ocean, a desert), a button names the next one that way.
  // It sits where the line from the middle of the map toward that city meets the edge, its arrow pointing at the city.
  function suggest() {
    sugg.innerHTML = "";
    if (recentre) { recentre.hidden = follow || !last; if (last) { recentre.innerHTML = `◎ <bdi>${esc(I.place(last.b))}</bdi>`; recentre.title = I.t("back", I.place(last.b)); } }
    if (!route || opt.hints === false || !last || !view) return;
    const [cx, cy] = centre(), u = unit(), Wd = el.clientWidth, Ht = el.clientHeight, used = new Set();
    const others = ROUTE.filter(c => c !== last.b.place).map(c => { const [x, y] = posAt(c, cx); return { c, dx: x - cx, dy: y - cy }; });
    const visible = o => Math.abs(o.dx) < view[2] / 2 && Math.abs(o.dy) < view[3] / 2;
    for (const [vx, vy] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) {
      if (others.some(o => visible(o) && o.dx * vx + o.dy * vy > 0)) continue;
      const cand = others.filter(o => !visible(o) && !used.has(o.c) && (o.dx * vx + o.dy * vy) / Math.hypot(o.dx, o.dy) > Math.cos(50 * Math.PI / 180))
        .sort((p, q) => Math.hypot(p.dx, p.dy) - Math.hypot(q.dx, q.dy))[0];
      if (!cand) continue;
      used.add(cand.c);
      const px = cand.dx / u, py = cand.dy / u, ang = Math.atan2(px, -py) * 180 / Math.PI;
      const bt = document.createElement("button"); bt.className = "hint";
      bt.innerHTML = `<i style="rotate:${ang.toFixed(0)}deg">↑</i><span dir="auto">${esc(I.name(cand.c))}</span><small>${W.kmText(km(TM.cities[last.b.place], TM.cities[cand.c]))}</small>`;
      bt.title = I.t("show", I.name(cand.c));
      bt.onclick = () => { follow = false; sugg.innerHTML = ""; glide(clampY([cx + cand.dx - view[2] / 2, cy + cand.dy - view[3] / 2, view[2], view[3]]), settle); };
      sugg.append(bt);
      const bw = bt.offsetWidth, bh = bt.offsetHeight, top = (opt.insetTop || 12) + bh / 2, bottom = Ht - (opt.insetBottom || 12) - bh / 2,
        left = 12 + bw / 2, right = Wd - 12 - bw / 2;
      let t = Infinity;
      if (px > 0) t = Math.min(t, (right - Wd / 2) / px); if (px < 0) t = Math.min(t, (left - Wd / 2) / px);
      if (py > 0) t = Math.min(t, (bottom - Ht / 2) / py); if (py < 0) t = Math.min(t, (top - Ht / 2) / py);
      bt.style.left = Math.max(left, Math.min(right, Wd / 2 + px * t)) + "px";
      bt.style.top = Math.max(top, Math.min(bottom, Ht / 2 + py * t)) + "px";
    }
  }
  // after the view stopped moving: redraw around its centre (names for what is now in view), refresh the hints
  function settle() {
    let [cx] = centre();
    if (cx < -90 || cx > 450) { const k = Math.floor(cx / 360) * 360; view[0] -= k; setView(view); cx -= k; }
    cx0 = cx; labAt = null; if (last) render(view); suggest();
  }

  // a new time at the same place: only the brightness of dots and names changes — nothing is redrawn or moved
  function restyle() {
    const now = new Set(members(last.b));
    el.querySelectorAll(".pt[data-c], .labels text[data-c]:not(.here)").forEach(x => x.classList.toggle("dim", !now.has(x.dataset.c)));
  }
  function draw(b, near, animate = true) {
    last = { b, near };
    if (!el.clientWidth || !el.clientHeight) return;
    const moved = place !== b.place; place = b.place;
    if (!moved && view && animate && !signsOn) return restyle();
    if (!moved && !follow && view && animate) { cx0 = centre()[0]; render(view); suggest(); return; }   // same place, new time: keep the reader's view
    follow = true;
    let tx = TM.cities[b.place][1] + 180;
    if (view) { const [vc] = centre(); while (tx - vc > 180) tx -= 360; while (vc - tx > 180) tx += 360; if (!animate || Math.abs(tx - vc) > 120) view = null; }
    cx0 = tx;
    const to = frame(pos(b.place));
    render(to); sugg.innerHTML = "";
    if (moved || !view) glide(to, suggest); else { cancelAnimationFrame(anim); setView(to); suggest(); }
  }

  if (opt.drag) {
    // drag (mouse or finger) with a little momentum; two-finger trackpad scroll pans too
    let d = null, coast = 0, wheelEnd = 0;
    // the names are the same wherever the map is; redraw only when the view has gone a quarter round the globe
    const relabel = force => { const c = centre();
      if (force || !labAt || Math.abs(c[0] - labAt[0]) > 90) { cx0 = c[0]; render(view); labAt = c; } };
    const panBy = (dx, dy) => { const u = unit(); view[0] -= dx * u; view[1] -= dy * u; setView(clampY(view)); relabel(); };
    el.addEventListener("pointerdown", e => {
      if (e.button || e.target.closest("button") || !view) return;
      cancelAnimationFrame(anim); cancelAnimationFrame(coast);
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, lt: performance.now(), vx: 0, vy: 0, moved: false };
    });
    el.addEventListener("pointermove", e => {
      if (!d || e.pointerId !== d.id) return;
      if (!d.moved) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
        d.moved = true; follow = false; el.setPointerCapture(e.pointerId); el.classList.add("dragging"); tip.style.display = "none"; sugg.innerHTML = ""; if (recentre) recentre.hidden = true; if (!labAt) labAt = [cx0, centre()[1]]; }
      const now = performance.now(), dt = Math.max(1, now - d.lt), dx = e.clientX - d.lx, dy = e.clientY - d.ly;
      d.vx = .7 * d.vx + .3 * dx / dt; d.vy = .7 * d.vy + .3 * dy / dt; d.lx = e.clientX; d.ly = e.clientY; d.lt = now;
      panBy(dx, dy);
    });
    const up = e => {
      if (!d || e.pointerId !== d.id) return;
      const was = d; d = null; el.classList.remove("dragging");
      if (!was.moved) return;
      el.dragged = true; setTimeout(() => el.dragged = false, 0);
      let vx = was.vx, vy = was.vy, t = performance.now();
      if (performance.now() - was.lt > 80 || calm.matches) { vx = vy = 0; }
      const step = now => { const dt = Math.min(32, now - t); t = now; panBy(vx * dt, vy * dt); vx *= .9; vy *= .9;
        if (Math.hypot(vx, vy) > .03) coast = requestAnimationFrame(step); else settle(); };
      coast = requestAnimationFrame(step);
    };
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", e => { e.preventDefault(); e.stopPropagation(); if (!view) return;
      cancelAnimationFrame(anim); follow = false; sugg.innerHTML = ""; tip.style.display = "none";
      const k = e.deltaMode === 1 ? 33 : 1; panBy(-e.deltaX * k, -e.deltaY * k);
      clearTimeout(wheelEnd); wheelEnd = setTimeout(settle, 160); }, { passive: false });
    recentre.onclick = () => { if (last) { place = null; draw(last.b, last.near); } };
  }
  new ResizeObserver(() => { if (!last) return; cancelAnimationFrame(anim);
    if (follow || !view) draw(last.b, last.near, false);
    else { const [cx, cy] = centre(), u = unit(), w = el.clientWidth * u, h = el.clientHeight * u; setView(clampY([cx - w / 2, cy - h / 2, w, h])); settle(); } }).observe(el);
  // another language (or its fonts arrived): the same view, names redrawn
  const refresh = () => { if (!last || !view) return; cx0 = centre()[0]; labAt = null; render(view); suggest(); };
  return { draw, refresh };
};

/* ---------- timeline ---------- */
W.ruler = (el, opt = {}) => {
  el.classList.add("wruler");
  el.innerHTML = (opt.arrows === false ? "" : `<button class="ar prev" aria-label="Earlier"><span>‹</span></button>`) + `<div class="track"></div>` +
    (opt.arrows === false ? "" : `<button class="ar next" aria-label="Later"><span>›</span></button>`);
  const track = el.querySelector(".track"), prev = el.querySelector(".prev"), next = el.querySelector(".next");
  if (prev) { prev.onclick = () => W.later(-1); next.onclick = () => W.later(1); }
  return { draw(b) {
    const times = BY_PLACE[b.place], n = times.length, top = i => n === 1 ? 50 : i * 100 / (n - 1);
    if (track.dataset.place !== b.place) {
      track.dataset.place = b.place;
      track.innerHTML = times.map((t, i) => `<button class="t" data-id="${t.id}" style="top:${top(i)}%"><span>${esc(I.year(t))}</span></button>`).join("") + `<span class="dot"></span>`;
      track.querySelectorAll(".t").forEach(x => x.onclick = () => W.goTime(BOARD[x.dataset.id]));
    }
    track.querySelectorAll(".t").forEach(x => { const on = x.dataset.id === b.id; x.classList.toggle("on", on); x.toggleAttribute("aria-current", on); });
    track.querySelector(".dot").style.top = top(times.indexOf(b)) + "%";
    if (prev) { const p = step(b, -1), nx = step(b, 1); prev.disabled = !p; prev.title = p ? I.t("earlier") + ": " + I.year(p) : ""; next.disabled = !nx; next.title = nx ? I.t("later") + ": " + I.year(nx) : ""; }
  } };
};

/* ---------- the four signs as a 2 × 2 grid ---------- */
const TURN = { ne: 45, se: 135, sw: 225, nw: 315 }, WORD = { nw: "north-west", ne: "north-east", sw: "south-west", se: "south-east" };
const kmText = d => I.num(d < 1000 ? Math.round(d / 10) * 10 : Math.round(d / 100) * 100) + " km";
W.kmText = kmText;
W.compass = el => {
  el.classList.add("wcompass");
  return { draw(near) {
    el.innerHTML = ["nw", "ne", "sw", "se"].map(q => { const n = near[q], arrow = `<i style="transform:rotate(${TURN[q]}deg)">↑</i>`;
      if (!n) return `<button disabled><span class="city">—</span></button>`;
      const left = q[1] === "w";
      return `<button data-q="${q}" title="Travel ${WORD[q]} to ${esc(n.city)}"><span class="city">${left ? arrow + " " : ""}<bdi>${esc(I.name(n.period.alias || n.city))}</bdi>${left ? "" : " " + arrow}</span>
        <span class="meta">${kmText(n.d)}${n.jump ? ` · <span class="jump">${esc(I.year(n.period))}</span>` : ""}</span></button>`; }).join("");
    el.querySelectorAll("button[data-q]").forEach(x => x.onclick = () => W.travel(near[x.dataset.q].period, x.dataset.q[1] === "e" ? "left" : "right"));
  } };
};

/* ---------- edge labels: earlier above, later below, west on the left, east on the right ---------- */
W.edges = (el, opt = {}) => {
  const box = document.createElement("div"); box.className = "wedges" + (opt.mode === "drag" ? " drag-only" : "");
  box.innerHTML = `<button class="e top"></button><button class="e bottom"></button><button class="e left"></button><button class="e right"></button>`;
  el.append(box);
  const e = { top: box.querySelector(".top"), bottom: box.querySelector(".bottom"), left: box.querySelector(".left"), right: box.querySelector(".right") };
  e.top.onclick = () => W.later(-1); e.bottom.onclick = () => W.later(1); e.left.onclick = () => W.side(-1); e.right.onclick = () => W.side(1);
  const place = (o, b) => o ? `<bdi>${esc(I.name(o.period.alias || o.city))}</bdi>` + (o.period.year !== b.year ? `<small>${esc(I.year(o.period))}</small>` : "") : "";
  W.onDrag = (axis, s, p) => {
    Object.values(e).forEach(x => x.classList.remove("pull", "ready"));
    if (!axis) return;
    const x = axis === "y" ? (s > 0 ? e.bottom : e.top) : (s > 0 ? e.right : e.left);
    x.classList.add("pull"); x.classList.toggle("ready", p >= 1); x.style.setProperty("--p", p);
  };
  return { draw(b) {
    const p = step(b, -1), n = step(b, 1), w = W.sideTarget(-1), east = W.sideTarget(1);
    // the arrow stays on the outer side in every script; the word is isolated so right-to-left text cannot move it
    const cap = (key, arrow, after) => { const w = `<bdi>${esc(I.t(key))}</bdi>`, a = `<i aria-hidden="true">${arrow}</i>`; return after ? w + a : a + w; };
    const lab = (c, nm) => `<span class="cap">${c}</span><span class="nm" dir="auto">${nm}</span>`;
    // earlier / later: only the direction — the year is not the point, the step is
    e.top.hidden = !p; e.top.innerHTML = p ? `<span class="cap">${cap("earlier", "↑")}</span>` : ""; e.top.title = p ? I.t("earlier") + " (↑)" : "";
    e.bottom.hidden = !n; e.bottom.innerHTML = n ? `<span class="cap">${cap("later", "↓", 1)}</span>` : ""; e.bottom.title = n ? I.t("later") + " (↓)" : "";
    e.left.hidden = !w; e.left.innerHTML = w ? lab(cap("west", "←"), place(w, b)) : ""; e.left.title = w ? I.t("west") + " (←)" : "";
    e.right.hidden = !east; e.right.innerHTML = east ? lab(cap("east", "→", 1), place(east, b)) : ""; e.right.title = east ? I.t("east") + " (→)" : "";
    // a long single word (Constantinople, Ho-Chi-Minh-Stadt) gets smaller type rather than running out of its column
    for (const x of [e.left, e.right]) { const nm = x.querySelector(".nm"); if (!nm) continue; nm.style.fontSize = "";
      let fs = parseFloat(getComputedStyle(nm).fontSize); while (nm.scrollWidth > nm.clientWidth + 1 && fs > 12) nm.style.fontSize = --fs + "px"; }
  } };
};

/* ---------- start ---------- */
W.start = ({ stage: el, render }) => {
  stage = el; document.body.append(focusEl); swipes(el);
  let fit = 0; new ResizeObserver(() => { cancelAnimationFrame(fit); fit = requestAnimationFrame(W.relayout); }).observe(el);
  addEventListener("keydown", e => {
    if (document.querySelector("dialog[open]")) return;
    const open = focusEl.classList.contains("open");
    if (open) { if (e.key === "ArrowRight") focus(at + 1); if (e.key === "ArrowLeft") focus(at - 1); if (e.key === "Escape") closeFocus(); return; }
    if (e.target.closest && e.target.closest("input")) return;
    const k = { ArrowUp: () => W.later(-1), ArrowDown: () => W.later(1), ArrowLeft: () => W.side(-1), ArrowRight: () => W.side(1) }[e.key];
    if (k) { e.preventDefault(); k(); }
  });
  let prev = null;
  onBoard(b => {
    if (!byTravel) cameFrom = null; byTravel = false;
    W.near = neighbours(b);
    const dir = nextDir || (prev && prev.place === b.place && prev !== b ? (b.y > prev.y ? "up" : "down") : "fade");
    nextDir = null; prev = b;
    document.title = `${I.place(b)}, ${I.year(b)} — Time Machine`;
    render(b, W.near);
    show(b, dir);
    [step(b, 1), step(b, -1), W.sideTarget(1)?.period, W.sideTarget(-1)?.period].forEach(prefetch);
  });
};
})();
