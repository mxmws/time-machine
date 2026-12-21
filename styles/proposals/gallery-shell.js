// Shared frame of the gallery variants. A variant calls galleryShell(render), where render(board, pictures, $area)
// fills the picture area. The frame provides: header (place ‹ time ›), map with corner signs, times, place search.
function galleryShell(render) {
  const $ = id => document.getElementById(id);
  document.body.insertAdjacentHTML("afterbegin", `
<header class="top">
  <div class="brand">Time Machine</div>
  <div class="title">
    <div class="line1"><button class="place" id="place" title="Search a place"></button>
      <span class="time"><button id="prev" aria-label="Earlier">‹</button><span id="year"></span><button id="next" aria-label="Later">›</button></span></div>
    <div class="sub" id="sub"></div>
  </div>
  <div class="right"><a href="../../credits.html">Credits</a></div>
</header>
<aside class="side">
  <div class="mapbox" id="mapbox"><div class="tip" id="tip"></div>
    <div class="zoom"><button id="zin" aria-label="Zoom in">+</button><button id="zout" aria-label="Zoom out">−</button><button id="zworld" aria-label="Whole world" title="Whole world">◯</button></div></div>
  <div class="legend"><span><b style="background:var(--accent)"></b>here</span><span><b style="background:#bdb8ae"></b>same time</span><span><b style="background:#55524d"></b>other times</span></div>
  <div class="times"><h3 id="timesh"></h3><div id="times"></div></div>
</aside>
<main id="pictures"></main>
<dialog class="pick" id="dlg"><div><input id="q" placeholder="Search a place…" autocomplete="off"><ul id="list"></ul></div></dialog>`);

  // ---- travelling: by sign or map keeps the way back; other changes do not ----
  let byMap = false;
  const travel = to => { byMap = true; cameFrom = current(); go(to); };

  // ---- map: x = lon + 180, y = 90 - lat; the view follows the current city ----
  const $box = $("mapbox"), $tip = $("tip");
  let grat = ""; for (let x = 0; x <= 360; x += 15) grat += `M${x} 0V180`; for (let y = 0; y <= 180; y += 15) grat += `M0 ${y}H360`;
  $box.insertAdjacentHTML("afterbegin", `<svg id="svg" aria-label="Map"><path class="grat" d="${grat}"/><g id="mt"><path class="land" style="fill: var(--land); stroke: var(--coast); stroke-width: .6px; vector-effect: non-scaling-stroke; stroke-linejoin: round" d="${TM.land}"/></g><use href="#mt" x="-360"/><use href="#mt" x="360"/>
    <g id="links"></g><g id="dots"></g><g id="labels"></g></svg>`);
  const svg = $("svg");
  const pos = c => [TM.cities[c][1] + 180, 90 - TM.cities[c][0]];
  let view = null, span = 48, anim = 0;   // span: degrees of longitude shown
  const fit = (cx, cy, s) => { const r = $box.clientHeight / $box.clientWidth || 1, h = s * r;
    return [cx - s / 2, Math.max(-10, Math.min(190 - h, cy - h / 2)), s, h]; };
  function setView(v) {
    view = v; svg.setAttribute("viewBox", v.join(" "));
    const k = v[2] / 48;   // dots and labels keep their size on screen
    svg.querySelectorAll(".cd").forEach(d => d.setAttribute("r", (d.classList.contains("here") ? .62 : d.classList.contains("now") ? .42 : .3) * k));
    svg.querySelectorAll(".ring").forEach(d => { d.setAttribute("r", 1.35 * k); d.style.strokeWidth = .22 * k; });
    // labels: right of the dot; if that hits an earlier label, try below, above, then left
    const placed = [];
    svg.querySelectorAll("#labels text").forEach(t => { const fs = 1.6 * k; t.setAttribute("font-size", fs); t.style.strokeWidth = .45 * k;
      const x0 = +t.dataset.x, y0 = +t.dataset.y, w = t.getComputedTextLength ? t.getComputedTextLength() : fs * 4;
      const tries = [[x0 + 1.1 * k, y0 + .55 * k, "start"], [x0 + .8 * k, y0 + 2.2 * k, "start"], [x0 + .8 * k, y0 - 1.2 * k, "start"], [x0 - 1.1 * k, y0 + .55 * k, "end"]];
      const box = ([x, y, a]) => a === "end" ? [x - w, y - fs * .8, x, y + fs * .2] : [x, y - fs * .8, x + w, y + fs * .2];
      const hit = b => placed.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
      const pick = tries.find(c => !hit(box(c))) || tries[0];
      t.setAttribute("x", pick[0]); t.setAttribute("y", pick[1]); t.setAttribute("text-anchor", pick[2]); placed.push(box(pick)); });
    svg.querySelectorAll(".link").forEach(l => { l.style.strokeWidth = .25 * k; l.style.strokeDasharray = `${.8 * k} ${.6 * k}`; });
  }
  function glide(to, ms = 650) {
    cancelAnimationFrame(anim);
    if (!view || matchMedia("(prefers-reduced-motion: reduce)").matches) return setView(to);
    const from = view.slice(), t0 = performance.now();
    const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    const tick = now => { const t = Math.min(1, (now - t0) / ms), e = ease(t);
      setView(from.map((v, i) => i === 2 || i === 3 ? Math.exp(Math.log(v) + (Math.log(to[i]) - Math.log(v)) * e) : v + (to[i] - v) * e));
      if (t < 1) anim = requestAnimationFrame(tick); };
    anim = requestAnimationFrame(tick);
  }
  const centre = b => { const [x, y] = pos(b.place); return fit(x, y, span); };
  $("zin").onclick = () => { span = Math.max(12, span / 1.6); glide(centre(current()), 350); };
  $("zout").onclick = () => { span = Math.min(360, span * 1.6); glide(centre(current()), 350); };
  $("zworld").onclick = () => { span = 360; glide(fit(180, 95, 360), 450); };
  // drag to look around (the next board re-centres)
  let drag = null;
  svg.addEventListener("pointerdown", e => { if (e.target.closest(".cd")) return; drag = { x: e.clientX, y: e.clientY, v: view.slice() }; svg.setPointerCapture(e.pointerId); svg.classList.add("drag"); });
  svg.addEventListener("pointermove", e => { if (!drag) return; const k = view[2] / $box.clientWidth;
    setView([drag.v[0] - (e.clientX - drag.x) * k, drag.v[1] - (e.clientY - drag.y) * k, view[2], view[3]]); });
  svg.addEventListener("pointerup", () => { drag = null; svg.classList.remove("drag"); });
  svg.addEventListener("wheel", e => { e.preventDefault(); span = Math.max(12, Math.min(360, span * (e.deltaY > 0 ? 1.25 : .8)));
    const cx = view[0] + view[2] / 2, cy = view[1] + view[3] / 2; setView(fit(cx, cy, span)); }, { passive: false });
  new ResizeObserver(() => { if (view) setView(fit(view[0] + view[2] / 2, view[1] + view[3] / 2, view[2])); }).observe($box);

  function drawMap(b, near) {
    const now = new Set(PLACES.filter(p => BY_PLACE[p].some(x => x.year === b.year)));
    $("dots").innerHTML = PLACES.map(p => { const [x, y] = pos(p);
      return `<circle class="cd${p === b.place ? " here" : now.has(p) ? " now" : ""}" data-p="${esc(p)}" cx="${x}" cy="${y}"/>`; }).join("") +
      `<circle class="ring" cx="${pos(b.place)[0]}" cy="${pos(b.place)[1]}"/>`;
    svg.querySelector("#dots").append(svg.querySelector(".cd.here"));
    const [hx, hy] = pos(b.place);
    $("links").innerHTML = Object.values(near).map(n => { let [x, y] = pos(n.city); if (x - hx > 180) x -= 360; if (hx - x > 180) x += 360;
      return `<path class="link" d="M${hx} ${hy}L${x} ${y}"/>`; }).join("");
    $("labels").innerHTML = [b.place, ...Object.values(near).map(n => n.city)].map(c => { const [x, y] = pos(c);
      return `<text class="${c === b.place ? "here" : ""}" data-x="${x}" data-y="${y}">${esc(c)}</text>`; }).join("");
    svg.querySelectorAll(".cd").forEach(d => {
      d.onclick = () => travel(nearest(d.dataset.p, current().y));
      d.onmouseenter = () => { const r = d.getBoundingClientRect(), m = $box.getBoundingClientRect(), t = nearest(d.dataset.p, b.y);
        $tip.textContent = d.dataset.p + (t.year !== b.year ? " · " + t.year : ""); $tip.style.left = r.left - m.left + r.width / 2 + "px";
        $tip.style.top = r.top - m.top + "px"; $tip.style.display = "block"; };
      d.onmouseleave = () => $tip.style.display = "none";
    });
    if (span >= 360) span = 48;
    glide(centre(b));
  }

  // ---- corner signs on the map (same network as the live page) ----
  const TURN = { ne: 45, se: 135, sw: 225, nw: 315 }, WORD = { nw: "north-west", ne: "north-east", sw: "south-west", se: "south-east" };
  const km = d => (d < 1000 ? Math.round(d / 10) * 10 : Math.round(d / 100) * 100).toLocaleString("en") + " km";
  function drawSigns(near) {
    $box.querySelectorAll(".sign").forEach(s => s.remove());
    for (const q of ["nw", "ne", "sw", "se"]) { const n = near[q]; if (!n) continue;
      $box.insertAdjacentHTML("beforeend", `<button class="sign" data-q="${q}" title="Travel ${WORD[q]} to ${esc(n.city)}">
        <span class="city">${q[1] === "w" ? `<i style="transform:rotate(${TURN[q]}deg)">↑</i> ` : ""}${esc(n.city)}${q[1] === "e" ? ` <i style="transform:rotate(${TURN[q]}deg)">↑</i>` : ""}</span>
        <span class="meta">${km(n.d)}${n.jump ? ` · <span class="jump">${esc(n.period.year)}</span>` : ""}</span></button>`);
      $box.querySelector(`.sign[data-q="${q}"]`).onclick = () => travel(n.period);
    }
  }

  // ---- place search ----
  function list(q) {
    const n = q.trim().toLowerCase();
    $("list").innerHTML = PLACES.filter(p => !n || p.toLowerCase().includes(n)).map(p => { const l = BY_PLACE[p];
      return `<li><button data-p="${esc(p)}">${esc(p)}<small>${esc(l[0].year)} – ${esc(l[l.length - 1].year)}</small></button></li>`; }).join("");
    $("list").querySelectorAll("button").forEach(x => x.onclick = () => { $("dlg").close(); go(nearest(x.dataset.p, current().y)); });
  }
  $("place").onclick = () => { $("q").value = ""; list(""); $("dlg").showModal(); $("q").focus(); };
  $("q").oninput = () => list($("q").value);
  $("q").onkeydown = e => { if (e.key === "Enter") $("list").querySelector("button")?.click(); };
  $("dlg").onclick = e => { if (e.target === $("dlg")) $("dlg").close(); };
  addEventListener("keydown", e => {
    if (document.querySelector("dialog[open]") || e.target.closest("input")) return;
    if (e.key === "ArrowUp") { e.preventDefault(); go(step(current(), 1)); }
    if (e.key === "ArrowDown") { e.preventDefault(); go(step(current(), -1)); }
  });

  onBoard(b => {
    if (!byMap) cameFrom = null; byMap = false;
    const near = neighbours(b);
    $("place").textContent = b.place; $("year").textContent = b.year; $("sub").textContent = b.title;
    const p = step(b, -1), n = step(b, 1);
    $("prev").disabled = !p; $("prev").title = p ? p.year : ""; $("prev").onclick = () => go(p);
    $("next").disabled = !n; $("next").title = n ? n.year : ""; $("next").onclick = () => go(n);
    document.title = `${b.place}, ${b.year} — Time Machine`;
    $("timesh").textContent = `Times in ${b.place}`;
    $("times").innerHTML = BY_PLACE[b.place].map(t => `<button data-id="${t.id}"${t === b ? ' aria-current="true"' : ""}>${esc(t.year)}</button>`).join("");
    $("times").querySelectorAll("button").forEach(x => x.onclick = () => go(BOARD[x.dataset.id]));
    $("times").querySelector("[aria-current]").scrollIntoView({ block: "nearest", inline: "center" });
    drawMap(b, near); drawSigns(near);
    render(b, picturesOf(b.id), $("pictures"));
  });
}
