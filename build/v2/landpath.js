// topojson land → one SVG path in degrees (x = lon + 180, y = 90 - lat), 2 decimals
const t = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8'));
const [sx, sy] = t.transform.scale, [tx, ty] = t.transform.translate;
const arcs = t.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => { x += dx; y += dy; return [x * sx + tx, y * sy + ty]; }); });
const arc = i => i >= 0 ? arcs[i] : arcs[~i].slice().reverse();
const ring = r => r.flatMap((i, k) => k ? arc(i).slice(1) : arc(i));
const geoms = Object.values(t.objects)[0].geometries || [Object.values(t.objects)[0]];
let d = '';
for (const g of geoms) {
  const polys = g.type === 'Polygon' ? [g.arcs] : g.type === 'MultiPolygon' ? g.arcs : [];
  for (const p of polys) for (const r of p) {
    const min = +(process.argv[5] || 0); const raw = ring(r).map(q => q.slice()); for (let i = 1; i < raw.length; i++) { while (raw[i][0] - raw[i - 1][0] > 180) raw[i][0] -= 360; while (raw[i][0] - raw[i - 1][0] < -180) raw[i][0] += 360; } const pts = []; for (const q of raw) { const l = pts[pts.length - 1]; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) >= min) pts.push(q); } if (pts.length < 4) continue; let prev = '';
    d += 'M' + pts.map(([lon, lat]) => { const s = (lon + 180).toFixed(+(process.argv[4]||2)) + ' ' + (90 - lat).toFixed(+(process.argv[4]||2)); if (s === prev) return null; prev = s; return s; }).filter(Boolean).join('L') + 'Z';
  }
}
require('fs').writeFileSync(process.argv[3], d);
console.log(process.argv[3], (d.length / 1024).toFixed(0) + ' KB');
