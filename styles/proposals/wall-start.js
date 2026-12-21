// Where the Time Machine opens (DESIGN-RULES.md, start-up): the city nearest to the visitor (from the browser's time zone),
// preferring cities in the visitor's own country, at the 1920s or the board closest to them.
// Also reads older links: #paris-1925 → Paris 1920s, #paris → Paris near the 1920s.
(function () {
const placeOf = {};   // place slug → place
for (const p of PLACES) placeOf[p.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-")] = p;
const near1920s = place => nearest(place, 1920);
const rad = d => d * Math.PI / 180;
const dist = (a, b) => { const x = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2; return Math.asin(Math.sqrt(x)); };
let home = null;
function start() {
  if (home) return home;
  let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
  const t = TZ[tz];
  let place = "Paris";
  if (t) {
    const here = [t[1], t[2]], own = PLACES.filter(p => COUNTRY_OF[p] === t[0]);
    place = (own.length ? own : PLACES).reduce((best, p) => dist(here, TM.cities[p]) < dist(here, TM.cities[best]) ? p : best);
  }
  return home = near1920s(place);
}
window.boardFor = h => {
  if (!h) return start();
  const m = decodeURIComponent(h).toLowerCase().match(/^(.*?)(?:-(\d{1,4})s?(-bc)?)?$/);
  const place = m && placeOf[m[1]];
  if (!place) return start();
  return m[2] ? nearest(place, m[3] ? -+m[2] : +m[2]) : near1920s(place);
};
})();
