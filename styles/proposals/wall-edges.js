// W1 Edges: the page around the wall — header, language, map panel with search, edge labels.
const $ = id => document.getElementById(id);
const edges = W.edges($("frame"));
const T = I.t;
const map = W.map($("map"), { span: 30, labels: "all", drag: true, route: true, hints: false, line: false, signs: false, insetTop: 12, insetBottom: 56 });
const isOpen = () => document.body.classList.contains("map-open");
const mapOpen = open => { document.body.classList.toggle("map-open", open); $("mapBtn").setAttribute("aria-pressed", open); if (!open) $("q").blur(); };
$("mapBtn").onclick = () => mapOpen(!isOpen()); $("mapX").onclick = () => mapOpen(false);

/* search: type in the field on the map; ↑ ↓ choose, Enter goes, Esc clears */
let sel = 0;
// every place under its name in the reader's language and in English, and the historic names (Edo, Constantinople …)
let index = null;
function makeIndex() {
  const span = l => `${I.year(l[0])} – ${I.year(l[l.length - 1])}`, out = [];
  for (const p of PLACES) out.push({ name: I.name(p), alt: I.name(p) !== p ? p : "", keys: [I.fold(I.name(p)), I.fold(p)], to: () => nearest(p, current().y), span: span(BY_PLACE[p]) });
  const old = {}; TM.boards.filter(b => b.alias).forEach(b => (old[b.alias] = old[b.alias] || []).push(b));
  for (const [a, l] of Object.entries(old)) if (I.name(a) !== I.name(l[0].place)) out.push({ name: I.name(a), alt: I.name(l[0].place), keys: [I.fold(I.name(a)), I.fold(a)],
    to: () => l.reduce((x, b) => Math.abs(b.y - current().y) < Math.abs(x.y - current().y) ? b : x), span: span(l) });
  return out.sort((a, b) => a.name.localeCompare(b.name, I.lang));
}
function results() {
  const n = I.fold($("q").value.trim()), ul = $("results");
  if (!n) { ul.hidden = true; return; }
  index = index || makeIndex();
  const at = o => Math.min(...o.keys.map(k => { const i = k.indexOf(n); return i < 0 ? Infinity : i; }));
  const hits = index.filter(o => at(o) < Infinity).sort((a, b) => at(a) - at(b)).slice(0, 30);
  sel = 0; ul.hidden = false;
  ul.innerHTML = hits.length ? hits.map((o, i) => `<li><button data-i="${index.indexOf(o)}"${i ? "" : ' class="sel"'}><span dir="auto">${esc(o.name)}${o.alt ? ` <em>${esc(o.alt)}</em>` : ""}</span><small>${esc(o.span)}</small></button></li>`).join("")
    : `<li class="none" dir="auto">${esc(T("none", $("q").value.trim()))}</li>`;
  ul.querySelectorAll("button").forEach(x => x.onclick = () => pick(+x.dataset.i));
}
function pick(i) { const o = index[i]; $("q").value = ""; $("results").hidden = true; $("q").blur(); W.travel(o.to()); }
$("q").oninput = results;
$("results").onmousedown = e => e.preventDefault();   // keep the field focused while a result is clicked
$("q").onkeydown = e => {
  const bs = [...$("results").querySelectorAll("button")];
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!bs.length) return;
    sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length; bs.forEach((b, i) => b.classList.toggle("sel", i === sel)); bs[sel].scrollIntoView({ block: "nearest" }); }
  if (e.key === "Enter" && bs[sel]) pick(+bs[sel].dataset.i);
  if (e.key === "Escape") { e.stopPropagation(); if ($("q").value) { $("q").value = ""; results(); } else $("q").blur(); }
};
$("q").onblur = () => setTimeout(() => { if (document.activeElement !== $("q")) $("results").hidden = true; }, 150);
$("q").onfocus = results;

addEventListener("keydown", e => {
  if (document.querySelector("dialog[open]") || (e.target.closest && e.target.closest("input"))) return;
  if (e.key === "m" || e.key === "M") mapOpen(!isOpen());
  if (e.key === "/") { e.preventDefault(); mapOpen(true); setTimeout(() => $("q").focus(), 60); }
  if (e.key === "Escape" && isOpen() && !document.querySelector(".wfocus.open")) mapOpen(false);
});
W.onHover = p => { $("status").innerHTML = p ? `<span class="k">${esc(I.kind(p.kind))}</span><bdi>${esc(short(p.caption))}</bdi>` : ""; $("status").dir = I.dir(); };

/* the title: place and time as large as the header allows — longer names (Ho-Chi-Minh-Stadt 1920er) get smaller type, never cut */
function fitTitle() {
  const h = document.querySelector("header"), cs = getComputedStyle(h), phone = W.phone(), compact = getComputedStyle($("tools")).display === "contents";
  const side = compact ? 40 : Math.max(document.querySelector(".brand").offsetWidth, $("tools").offsetWidth);
  const room = h.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2 * side - 2 * parseFloat(cs.columnGap);
  $("title").style.maxWidth = Math.max(120, room) + "px";
  const l1 = $("l1"); let fs = phone ? 28 : 36; l1.style.fontSize = fs + "px";
  while (l1.scrollWidth > l1.clientWidth + 1 && fs > 15) l1.style.fontSize = --fs + "px";
}
addEventListener("resize", fitTitle);
function header(b) {
  $("place").textContent = I.place(b); $("year").textContent = I.year(b);
  $("sub").textContent = I.title(b) + (b.alias ? " · " + I.today() + " " + I.name(b.place) : "");
  $("title").dir = I.dir(); fitTitle();
}
// words that change with the language
function chrome() {
  const sel = $("langsel");
  sel.innerHTML = Object.keys(I.langs).map(k => `<option value="${k}">${esc(I.langName(k))}</option>`).join("");
  sel.value = I.lang; sel.setAttribute("aria-label", T("language")); $("lang").title = T("language");
  $("lname").textContent = I.langName(I.lang);
  $("credits").textContent = I.credits(); $("mapword").textContent = T("map");
  $("mapBtn").title = T("map") + " (M)"; $("mappanel").setAttribute("aria-label", T("map"));
  $("q").placeholder = T("search"); $("q").setAttribute("aria-label", T("search"));
  $("mapX").setAttribute("aria-label", T("close")); $("mapX").title = T("close") + " (Esc)";
  index = null;
}
$("langsel").onchange = e => I.set(e.target.value);
const start = () => { chrome();
  W.start({ stage: $("stage"), render(b, near) { header(b); edges.draw(b); map.draw(b, near); } });
  I.onChange(() => { const b = current(); chrome(); header(b); edges.draw(b); W.refresh(); map.refresh(); if ($("q").value) results();
    document.title = `${I.place(b)}, ${I.year(b)} — Time Machine`; });
  // the script fonts arrive later than the text: measure the names again
  let ft = 0; document.fonts && document.fonts.addEventListener("loadingdone", () => { clearTimeout(ft); ft = setTimeout(() => { fitTitle(); map.refresh(); }, 60); });
};

/* first visit: a wordless demonstration over the pictures that never hides them — on touch screens a translucent fingertip
   swipes up and sideways; with a mouse, a mouse rolls its wheel and the ← → keys press in turn. It goes away after
   the first trip in time or place and never comes back (?intro=1 shows it again, for testing). */
function intro() {
  const forced = new URLSearchParams(location.search).has("intro");
  if (!forced && I.seen("intro-seen")) return;
  const touch = matchMedia("(pointer: coarse)").matches, g = document.createElement("div");
  g.className = "ghost " + (touch ? "touch" : "mouse"); g.setAttribute("aria-hidden", "true");
  g.innerHTML = touch ? "<i></i>" : `<div class="m"><b></b></div><div class="k"><kbd>←</kbd><kbd>→</kbd></div>`;
  $("stage").append(g);
  const done = () => { removeEventListener("hashchange", done); if (!forced) I.seen("intro-seen", true);
    g.classList.add("gone"); setTimeout(() => g.remove(), 500); };
  addEventListener("hashchange", done);
}
I.init().then(() => { start(); intro(); });
