import shutil
p = 'build/template.html'
shutil.copy(p, p.replace('.html', '.before-odo.html'))
s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert a in s, a[:90]
    s = s.replace(a, b, 1)

rep('''function updateChrome(p) {
  [...String(Math.abs(p.y)).padStart(4, "0")].forEach((n, i) => $odo.children[i].querySelector(".strip").style.setProperty("--n", n));''',
'''/* how the year counter changes, true to the device each period's counter imitates */
const ODO_MODE = { egypt: "carve", classical: "carve", byzantine: "carve", medieval: "ink", "1970s": "flap", "1980s": "led", "1990s": "lcd",
  "2000s": "slide", "2010s": "slide", "2020s": "fade" };                       // everything else: mechanical counter wheels ("roll")
const calm = matchMedia("(prefers-reduced-motion: reduce)");
// a copy of a digit as it looked before the change, laid over the new one (for fades, ghosts and flaps)
function ghostOf(d, n, clip) {
  const g = d.querySelector(".strip").cloneNode(true); g.classList.add("ghost"); g.style.setProperty("--n", n);
  if (clip) g.style.clipPath = clip; d.appendChild(g); return g;
}
function changeDigit(d, from, to, i, mode) {
  const strip = d.querySelector(".strip"), set = n => strip.style.setProperty("--n", n), done = a => a.finished.then(() => a.effect.target.remove(), () => a.effect.target.remove());
  d.querySelectorAll(".ghost").forEach(g => g.remove());
  if (mode === "roll" || mode === "slide" || from === to || from == null || calm.matches) return set(to);
  const lag = i * 110;
  if (mode === "carve") {            // chiselled into stone: dust and blur, then the sharp new figure
    set(to); strip.animate([{ opacity: 0, filter: "blur(3px)", transform: "translateY(calc(var(--n) * var(--dh) * -1)) scale(1.25)" },
      { opacity: 1, filter: "blur(0)", transform: "translateY(calc(var(--n) * var(--dh) * -1)) scale(1)" }], { duration: 650, delay: lag, easing: "ease-out", fill: "backwards" });
  } else if (mode === "ink") {       // written by hand: the old figure is scraped away, the new one drawn left to right
    done(ghostOf(d, from).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, delay: lag, fill: "forwards" }));
    set(to); strip.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 520, delay: lag + 150, easing: "ease-in-out", fill: "backwards" });
  } else if (mode === "led") {       // glowing segments: switch at once, with a short flicker as the new figure lights up
    set(to); strip.animate([{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1, offset: .45 }, { opacity: .35, offset: .6 }, { opacity: 1 }], { duration: 170, delay: i * 30 });
  } else if (mode === "lcd") {       // liquid crystal: the new figure appears instantly, the old one lingers as a fading ghost
    set(to); done(ghostOf(d, from).animate([{ opacity: .55 }, { opacity: 0 }], { duration: 520, easing: "ease-out", fill: "forwards" }));
  } else if (mode === "fade") {      // today: a soft crossfade
    done(ghostOf(d, from).animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, filter: "blur(4px)" }], { duration: 380, delay: lag / 2, fill: "both" }));
    set(to); strip.animate([{ opacity: 0, filter: "blur(4px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 380, delay: lag / 2, fill: "backwards" });
  } else if (mode === "flap") {      // split-flap board: every flap falls one figure at a time until the wanted one shows
    const steps = (to - from + 10) % 10, T = 75;
    for (let k = 1; k <= steps; k++) setTimeout(() => {
      const prev = (from + k - 1) % 10; set((from + k) % 10);
      done(ghostOf(d, prev, `inset(calc(${prev} * var(--dh)) 0 calc(${9 - prev} * var(--dh) + var(--dh) / 2) 0)`).animate([{ transform: `translateY(calc(${prev} * var(--dh) * -1)) rotateX(0deg)` },
        { transform: `translateY(calc(${prev} * var(--dh) * -1)) rotateX(-90deg)` }], { duration: T, easing: "ease-in" }));
    }, i * 40 + (k - 1) * T);
  }
}
let odoShown = null;
function updateChrome(p) {
  const mode = ODO_MODE[p.theme] || "roll", digits = [...String(Math.abs(p.y)).padStart(4, "0")].map(Number);
  $odo.className = $odo.className.replace(/\\bm-\\S+/g, "").trim() + " m-" + mode;
  digits.forEach((n, i) => changeDigit($odo.children[i], odoShown && odoShown[i], n, i, mode));
  odoShown = digits;''')

# CSS: only the wheels move by themselves; other devices switch the strip at once and animate with the effects above
rep('  .odo .sfx:empty { display: none; }',
'''  .odo .sfx:empty { display: none; }
  .odo:not(.m-roll):not(.m-slide) .strip { transition: none; }
  .odo.m-slide .strip { transition: transform .45s cubic-bezier(.2, .8, .2, 1); }
  .odo .ghost { position: absolute; left: 0; right: 0; top: 0; pointer-events: none; }
  .odo.m-flap .d { perspective: 140px; }
  .odo.m-flap .ghost { transform-origin: 50% calc(var(--n) * var(--dh) + var(--dh) / 2); }''')
open(p, 'w', encoding='utf-8').write(s)
print('ok')
