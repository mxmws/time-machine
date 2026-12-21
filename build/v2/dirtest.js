const h = require('fs').readFileSync('time-and-place.html', 'utf8');
const js = h.slice(h.lastIndexOf('<script>') + 8, h.lastIndexOf('</script>'));
// a do-anything stand-in for the DOM, so the page script can run in node
const fake = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 1 : k === 'matches' ? false : fake(), apply: () => fake(), set: () => true });
const env = { document: fake(), location: { hash: '', search: '' }, history: fake(), localStorage: fake(), navigator: { language: 'en' }, matchMedia: fake(), addEventListener: () => {}, innerWidth: 1400, setTimeout: () => 0, clearTimeout: () => {}, MutationObserver: function () { return { observe() {} }; } };
const { PERIODS, neighbours, slug } = new Function(...Object.keys(env), js + ';return {PERIODS,neighbours,slug};')(...Object.values(env));
for (const s of process.argv.slice(2)) {
  const p = PERIODS.find(x => slug(x) === s); if (!p) { console.log(s, 'missing'); continue; }
  const n = neighbours(p);
  console.log(s.padEnd(20), ['nw', 'ne', 'sw', 'se'].map(q => q + ':' + (n[q] ? n[q].city + (n[q].jump ? '('+n[q].period.year+')' : '') : '-')).join('  '));
}
