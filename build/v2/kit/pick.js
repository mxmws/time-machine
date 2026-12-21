// Write picks into fill/<slug>.json, replacing only the piles you name (other piles stay as they are).
//   node kit/pick.js <prefetch|gaps> <slug> "notes" people=1,2,5 famous=7:Article,5:Article book=10 canvas="File:Exact name.jpg"
// Numbers are the tile numbers on the contact sheets of work/<prefetch|gaps>/<slug>/. Use ';' as separator if a title has commas.
const fs = require('fs'), path = require('path');
const [kind, slug, notes, ...specs] = process.argv.slice(2);
const base = path.join(__dirname, '..'), F = path.join(base, 'fill', slug + '.json');
const idx = JSON.parse(fs.readFileSync(path.join(base, 'work', kind, slug, 'index.json'), 'utf8'));
const SL = ['people', 'street', 'building', 'canvas', 'interior', 'book', 'famous'];
const out = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
for (const s of specs) {
  const [k, v] = s.split(/=(.*)/s); if (!SL.includes(k)) throw new Error('bad pile ' + k);
  out[k] = [];
  for (const it of (v || '').split(v && v.includes(';') ? ';' : ',').map(x => x.trim()).filter(Boolean)) {
    if (it.startsWith('File:')) { out[k].push(it); continue; }
    const [n, t] = it.split(/:(.*)/s), e = idx.find(x => x.n == +n); if (!e) throw new Error('no tile ' + n);
    out[k].push(t ? e.f.split('|')[0] + '|' + t : e.f);
  }
  if (out[k].length > 3) throw new Error('more than 3 in ' + k);
}
out.notes = [out.notes, notes].filter(Boolean).join(' / ');
fs.writeFileSync(F, JSON.stringify(out, null, 2));
console.log(slug, SL.map(k => k + ':' + (out[k] || []).length).join(' '));
