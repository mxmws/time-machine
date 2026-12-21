const scenes = [...document.querySelectorAll(".scene")];
// The translated target years can be much wider than the digits. Measure the
// two ends, including the handles, again when the fonts or viewport change.
function fitMachine() {
  const bar = document.querySelector(".machine");
  bar.style.fontSize = "";
  const room = document.documentElement.clientWidth - 14;
  for (let i=0; i<3; i++) {
    const width = $later.getBoundingClientRect().right - $earlier.getBoundingClientRect().left;
    if (width <= room) break;
    const fs = parseFloat(getComputedStyle(bar).fontSize);
    bar.style.fontSize = (fs * room / width * .99) + "px";
  }
}
for (const link of scenes) {
  if (link.dataset.name === scene) link.setAttribute("aria-current", "page");
}
function decorate(p) {
  if (scene === "atlas") Atlas.enter(p);
  for (const link of scenes) {
    link.href = link.dataset.name + ".html?lang=" + LNG + "#" + slug(p);
  }
  $odo.setAttribute("role", "img");
  $odo.setAttribute("aria-label", eraText(p));
  $content.querySelector(".title").setAttribute("aria-live", "polite");
  for (const pile of $content.querySelectorAll(".pile")) {
    const count = pile.childElementCount;
    if (count < 2) continue;
    const badge = document.createElement("span");
    badge.className = "stack";
    badge.setAttribute("aria-hidden", "true");
    badge.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="5.5" y="1.5" width="9" height="10" rx="1.4"/><path d="M3 4H2a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h8v-1.5"/></svg>' + count;
    pile.firstElementChild.append(badge);
  }
}
// A few distant glints. Only opacity and transform animate.
if (scene === "nocturne" || scene === "pinewood") {
  const sky = document.querySelector(".scenery"), rand = rng(scene);
  for (let i=0; i<26; i++) {
    const point = document.createElement("i");
    const x = rand()*100;
    point.style.left = x + "%";
    point.style.top = (scene === "nocturne" ? rand()*65 : 52+rand()*48) + "%";
    point.style.animationDelay = -rand()*7 + "s";
    point.style.animationDuration = (3+rand()*5) + "s";
    sky.append(point);
  }
}
