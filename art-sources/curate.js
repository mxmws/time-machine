// The curated city list for the art collection: places.json (resolved cities) → cities.json {slug,name,qid,cap,from,to}.
// Every Time Machine city plus historic art centres. Downloads rotate over cities and eras, so small cities finish
// early and big ones keep going until their cap (big art capitals get a larger cap).
//   node curate.js
const { readJSON, writeJSON, log } = require('./common');
const D = __dirname + '/';
const places = readJSON(D + 'places.json', []);
// cities with a long, dense art history get more room
const big = new Set(['paris', 'rome', 'florence', 'venice', 'london', 'amsterdam', 'antwerp', 'vienna', 'madrid', 'kyoto',
  'tokyo', 'beijing', 'munich', 'berlin', 'new-york', 'st-petersburg', 'haarlem', 'siena', 'naples', 'bologna', 'dresden',
  'nuremberg', 'prague', 'ghent', 'bruges', 'seville', 'isfahan', 'delhi', 'istanbul', 'cairo', 'osaka', 'hangzhou',
  'suzhou', 'nanjing', 'milan', 'genoa', 'toledo', 'barcelona', 'brussels', 'cologne', 'utrecht', 'leiden', 'the-hague',
  'delft', 'copenhagen', 'stockholm', 'moscow', 'philadelphia', 'boston', 'mexico-city', 'agra', 'jaipur', 'lahore',
  'herat', 'tabriz', 'shiraz', 'bukhara', 'samarkand', 'nara', 'kraków', 'krakow', 'lyon', 'rouen', 'padua', 'verona',
  'mantua', 'ferrara', 'urbino', 'ravenna', 'palermo', 'augsburg', 'basel', 'edinburgh', 'dublin', 'lisbon', 'granada',
  'cordoba', 'chicago', 'budapest', 'weimar', 'leipzig', 'dusseldorf', 'lubeck', 'norwich', 'bath', 'arles', 'barbizon',
  'giverny', 'pont-aven', 'skagen', 'worpswede', 'st-ives', 'santa-fe', 'taos', 'cusco', 'puebla', 'oaxaca', 'kyiv',
  'veliky-novgorod', 'jerusalem', 'baghdad', 'damascus', 'kolkata', 'mumbai', 'shanghai', 'lucknow', 'thanjavur',
  'udaipur', 'kaifeng', 'yangzhou', 'benin-city', 'xi-an', 'athens', 'alexandria', 'luxor']);
const skip = new Set([]);   // add slugs here to leave a place out
// name search matched the surrounding district/state instead of the city
const fix = { norwich: 'Q130191', thanjavur: 'Q41496', oaxaca: 'Q131429', puebla: 'Q125293' };
const out = [];
for (const p of places) {
  if (!p.qid) { log('unresolved, left out:', p.name); continue; }
  if (skip.has(p.slug)) continue;
  out.push({ slug: p.slug, name: p.name, qid: fix[p.slug] || p.qid, cap: big.has(p.slug) ? 2500 : 900, from: null, to: null, tm: p.tm });
}
writeJSON(D + 'cities.json', out);
log('curated', out.length, 'cities,', out.filter(c => c.cap > 900).length, 'with the larger cap');
