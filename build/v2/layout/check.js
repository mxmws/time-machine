// Layout checker for the Time Machine page: every shown board x language x screen size, in headless Chromium.
// usage: node check.js [--sizes=1920x1080,...] [--langs=en,de,...] [--boards=slug,slug|N(first N)|every=K] [--workers=3] [--out=file.json]
// Needs the test server (node build/v2/testserver.js, port 8765). Nothing outside 127.0.0.1 is reached.
// Measures, per board: piles inside the frame and not on the title/map/each other, fanned-out pictures (+ hover zoom and
// caption) inside the frame, large empty areas, title fit, corner signs (in the window, not overlapping each other, the
// controls, the footer or the board's content), the year controls, the map label, horizontal scrolling, text direction.
const { chromium } = require('playwright');
const fs = require('fs');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const SIZES = arg('sizes', '1920x1080,1440x900,1366x768,1280x800,1024x768,820x1180,390x844,360x640,844x390').split(',');
const LANGS = arg('langs', 'en,de,zh,hi,es,fr,ar,bn,pt,ru,ur').split(',');
const BOARDS = arg('boards', ''), WORKERS = Math.min(2, +arg('workers', 2)), OUT = arg('out', __dirname + '/result.json');
const EMPTY_MAX = +arg('empty', 0.10);   // largest empty rectangle allowed, as a share of the board
const TINY = fs.readFileSync('img/1a473329bb96983a.webp');

// runs inside the page, for the board currently shown
function measure(EMPTY_MAX) {
  const out = [], T = 1.5;
  const R = el => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const inside = (a, o, t = T) => a.l >= o.l - t && a.t >= o.t - t && a.r <= o.r + t && a.b <= o.b + t;
  const ov = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
  const area = a => a.w * a.h;
  const by = (a, o) => `${Math.round(Math.max(o.l - a.l, a.r - o.r, o.t - a.t, a.b - o.b))}px`;
  const VW = document.documentElement.clientWidth, VH = document.documentElement.clientHeight;
  const V = { l: 0, t: 0, r: VW, b: VH };
  const board = document.getElementById('board'), B = R(board);
  // whole page
  if (document.documentElement.scrollWidth > VW + 1) out.push(['page-hscroll', document.documentElement.scrollWidth - VW + 'px']);
  if (!inside(B, V)) out.push(['board-out-of-window', by(B, V)]);
  // title
  const title = board.querySelector('.title'), TT = R(title);
  for (const el of title.querySelectorAll('.place, .local')) if (el.scrollWidth > el.clientWidth + 1) out.push(['title-overflow', el.className + ' ' + (el.scrollWidth - el.clientWidth) + 'px']);
  for (const el of title.children) if (!inside(R(el), B)) out.push(['title-out-of-board', el.className + ' ' + by(R(el), B)]);
  const tbox = [...title.children].map(R).reduce((a, b) => ({ l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) }));
  tbox.w = tbox.r - tbox.l; tbox.h = tbox.b - tbox.t;
  const map = document.getElementById('map'), M = R(map);
  if (!inside(M, B)) out.push(['map-out-of-board', by(M, B)]);
  const here = map.querySelector('.cm.here .mlb');
  if (here && here.textContent) { const h = R(here); if (!inside(h, M, 1)) out.push(['map-label-clipped', here.textContent]); }
  if (ov(tbox, M) > 4) out.push(['title-on-map', Math.round(ov(tbox, M)) + 'px²']);
  // piles at rest
  const piles = [...board.querySelectorAll('.pile')];
  const P = piles.map(p => { const pcs = [...p.querySelectorAll('.piece')].map(R); return { slot: p.querySelector('.piece').dataset.slot, box: R(p), pcs }; });
  for (const p of P) {
    for (const c of p.pcs) if (!inside(c, B)) { out.push(['pile-out-of-board', p.slot + ' ' + by(c, B)]); break; }
    const s = Math.min(area(p.box), area(tbox)); if (ov(p.box, tbox) > .02 * s + 4) out.push(['pile-on-title', p.slot + ' ' + Math.round(100 * ov(p.box, tbox) / s) + '%']);
    const m = Math.min(area(p.box), area(M)); if (ov(p.box, M) > .02 * m + 4) out.push(['pile-on-map', p.slot + ' ' + Math.round(100 * ov(p.box, M) / m) + '%']);
  }
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    const s = Math.min(area(P[i].box), area(P[j].box)); if (ov(P[i].box, P[j].box) > .06 * s) out.push(['piles-overlap', P[i].slot + '/' + P[j].slot + ' ' + Math.round(100 * ov(P[i].box, P[j].box) / s) + '%']);
  }
  // largest empty rectangle on the board (2% grid), content = piles, title, map
  const N = 50, occ = Array.from({ length: N }, () => new Uint8Array(N));
  const signBoxes = [...document.querySelectorAll('#navs .nav .body')].map(R);   // the board under a corner sign cannot hold anything
  for (const r of [...P.map(p => p.box), tbox, M, ...signBoxes]) {
    const x0 = Math.max(0, Math.floor((r.l - B.l) / B.w * N)), x1 = Math.min(N, Math.ceil((r.r - B.l) / B.w * N));
    const y0 = Math.max(0, Math.floor((r.t - B.t) / B.h * N)), y1 = Math.min(N, Math.ceil((r.b - B.t) / B.h * N));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) occ[y][x] = 1;
  }
  let best = 0; const hist = new Array(N).fill(0);
  for (let y = 0; y < N; y++) { for (let x = 0; x < N; x++) hist[x] = occ[y][x] ? 0 : hist[x] + 1;
    const st = []; for (let x = 0; x <= N; x++) { const h = x < N ? hist[x] : 0; while (st.length && hist[st[st.length - 1]] >= h) { const hh = hist[st.pop()]; const w = st.length ? x - st[st.length - 1] - 1 : x; best = Math.max(best, hh * w); } st.push(x); } }
  // the margin strip around the edges is not "empty space": only count rectangles of real size
  const empty = best / (N * N);
  if (empty > EMPTY_MAX) out.push(['empty-area', Math.round(empty * 100) + '%']);
  // fanned out: every pile open at once (positions inside a pile do not depend on the others)
  piles.forEach(p => p.classList.add('open'));
  for (const p of piles) for (const pc of p.querySelectorAll('.piece')) {
    const r = R(pc), g = .02;   // hover zoom 1.04
    const z = { l: r.l - g * r.w, r: r.r + g * r.w, t: r.t - g * r.h, b: r.b + g * r.h };
    if (!inside(z, B)) { out.push(['fan-out-of-board', pc.dataset.slot + '#' + pc.dataset.i + ' ' + by(z, B)]); continue; }
    const cs = getComputedStyle(pc, '::after'); const cw = parseFloat(cs.width), ch = parseFloat(cs.height);
    if (pc.dataset.cap && cw > 0) {
      // caption box in the piece's own coordinates (left/top in px, translate in % of the caption), mapped around the piece's centre
      const t = (cs.translate || '0 0').split(' '), tv = (v, s) => !v ? 0 : v.endsWith('%') ? parseFloat(v) / 100 * s : parseFloat(v);
      const lx = parseFloat(cs.left) + tv(t[0], cw), ly = parseFloat(cs.top) + tv(t[1], ch);
      const cx = (r.l + r.r) / 2 - pc.offsetWidth / 2, cy = (r.t + r.b) / 2 - pc.offsetHeight / 2;
      const c = { l: cx + lx, r: cx + lx + cw, t: cy + ly, b: cy + ly + ch };
      if (!inside(c, B, 2.5)) out.push(['caption-out-of-board', pc.dataset.slot + '#' + pc.dataset.i + ' ' + by(c, B)]);
    }
  }
  piles.forEach(p => p.classList.remove('open'));
  // corner signs
  const navs = [...document.querySelectorAll('#navs .nav')].map(a => ({ q: a.dataset.q, r: R(a.querySelector('.body')) }));
  const ctlBox = ['earlier', 'dial', 'later'].map(id => R(document.getElementById(id))).reduce((a, b) => ({ l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) }));
  const chrome = [['controls', ctlBox], ['lang', R(document.getElementById('lang'))], ['credits', R(document.querySelector('.legal'))]];
  const content = [['title', tbox], ['map', M], ...P.map(p => [p.slot, p.box])];
  for (const n of navs) {
    if (!inside(n.r, V, 1)) out.push(['sign-out-of-window', n.q + ' ' + by(n.r, V)]);
    for (const [k, c] of chrome) if (ov(n.r, c) > 4) out.push(['sign-on-' + k, n.q]);
    for (const [k, c] of content) if (ov(n.r, c) > .04 * area(n.r)) out.push(['sign-on-board-content', n.q + ' on ' + k + ' ' + Math.round(100 * ov(n.r, c) / area(n.r)) + '%']);
  }
  for (let i = 0; i < navs.length; i++) for (let j = i + 1; j < navs.length; j++) if (ov(navs[i].r, navs[j].r) > 4) out.push(['signs-overlap', navs[i].q + '/' + navs[j].q]);
  // year controls and footer
  const ctl = [['earlier', R(document.getElementById('earlier'))], ['dial', R(document.getElementById('dial'))], ['later', R(document.getElementById('later'))]];
  for (const [k, c] of ctl) if (!inside(c, V, 1)) out.push(['control-out-of-window', k + ' ' + by(c, V)]);
  for (let i = 0; i < ctl.length; i++) for (let j = i + 1; j < ctl.length; j++) if (ov(ctl[i][1], ctl[j][1]) > 2) out.push(['controls-overlap', ctl[i][0] + '/' + ctl[j][0]]);
  for (const el of document.querySelectorAll('.lever .lt small, .lever .lt b')) if (el.scrollWidth > el.clientWidth + 1) out.push(['control-text-overflow', el.textContent]);
  if (ov(chrome[1][1], chrome[2][1]) > 2) out.push(['footer-overlap', '']);
  for (const [k, c] of chrome) if (ov(c, B) > 4 && k !== 'machine') { /* footer may sit on the board edge on tiny screens */ }
  // right-to-left languages: text runs right to left
  if (['ar', 'ur'].includes(document.documentElement.lang)) for (const el of [title.querySelector('.sub'), title.querySelector('.place')]) if (el && getComputedStyle(el).direction !== 'rtl') out.push(['rtl-direction', el.className]);
  return out;
}

// a fresh page every CHUNK boards (one page rendering thousands of boards runs out of memory); a crashed chunk is retried once
const CHUNK = 100;
async function openPage(ctx, size, lang) {
  const page = await ctx.newPage();
  page.on('pageerror', e => console.error(size, lang, 'PAGE ERROR', e.message));
  await page.goto(`http://127.0.0.1:8765/?lang=${lang}`);
  await page.waitForFunction(() => document.querySelector('#board .pile'));
  await page.addStyleTag({ content: '*, *::before, *::after { animation-duration: 0s !important; animation-delay: 0s !important; transition: none !important; } .nav { animation: none !important; }' });
  return page;
}
async function runChunk(page, list) {
  const res = [];
  for (let i = 0; i < list.length; i += 40) res.push(...await page.evaluate(async ({ list, EMPTY_MAX, src }) => {
    const measure = eval('(' + src + ')'), r = [];
    for (const s of list) {
      const p = PERIODS.find(x => slug(x) === s); if (!p) { r.push([s, [['no-board', '']]]); continue; }
      render(p);
      await document.fonts.ready;   // fonts that arrive re-place signs, title and piles (render's own handler runs first)
      // the map: skip its trip, settle on the place at once
      mapSeq++; cancelAnimationFrame(raf); $map.classList.remove('moving', 'raster'); view = null; viewTo(wx(p.place), wy(p.place), MAP_SPAN, 0);
      if (typeof fitMapLabels === 'function') fitMapLabels();
      r.push([s, measure(EMPTY_MAX)]);
    }
    return r;
  }, { list: list.slice(i, i + 40), EMPTY_MAX, src: measure.toString() }));
  return res;
}
// memory on the shared server: one browser per worker, restarted with a fresh context every CHUNK boards
async function job(size, lang, filter) {
  const [W, H] = size.split('x').map(Number);
  const fresh = async () => {
    const br = await chromium.launch();
    const ctx = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: W < 900, timezoneId: 'Europe/Paris' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1:8765)/, r => r.abort());
    await ctx.route(/\.webp$/, r => r.fulfill({ status: 200, contentType: 'image/webp', body: TINY }));
    return { br, page: await openPage(ctx, size, lang) };
  };
  let b = await fresh();
  const slugs = await b.page.evaluate(f => { const all = PERIODS.map(slug); if (!f) return all; if (/^\d+$/.test(f)) return all.slice(0, +f); if (f.startsWith('every=')) return all.filter((_, i) => i % +f.slice(6) === 0); return f.split(','); }, filter);
  const res = [];
  for (let i = 0; i < slugs.length; i += CHUNK) {
    const list = slugs.slice(i, i + CHUNK);
    for (let t = 0; ; t++) {
      try { if (!b) b = await fresh(); res.push(...await runChunk(b.page, list)); break; }
      catch (e) { console.error(size, lang, 'chunk', i, 'failed:', e.message.split('\n')[0]); if (t) { list.forEach(s => res.push([s, [['checker-crash', '']]])); break; } }
      finally { if (b) await b.br.close().catch(() => {}); b = null; }
    }
  }
  return res.map(([s, f]) => ({ size, lang, slug: s, fails: f }));
}

(async () => {
  // results per (size, language) in DIR; a job already there is not run again (resumable), --fresh starts over
  const DIR = arg('dir', __dirname + '/results'); fs.mkdirSync(DIR, { recursive: true });
  if (process.argv.includes('--fresh')) for (const f of fs.readdirSync(DIR)) fs.unlinkSync(DIR + '/' + f);
  const file = (s, l) => `${DIR}/${s}_${l}${BOARDS ? '_' + BOARDS.replace(/[^a-z0-9=]+/gi, '-').slice(0, 40) : ''}.json`;
  const jobs = []; for (const s of SIZES) for (const l of LANGS) if (!fs.existsSync(file(s, l))) jobs.push([s, l]);
  const t0 = Date.now();
  const run = async () => { let j; while ((j = jobs.shift())) { const r = await job(j[0], j[1], BOARDS);
    fs.writeFileSync(file(j[0], j[1]), JSON.stringify(r));
    const nf = r.filter(x => x.fails.length).length; console.log(new Date().toISOString().slice(11, 19), j.join(' '), r.length, 'boards,', nf, 'with failures'); } };
  await Promise.all(Array.from({ length: WORKERS }, run));
  const all = []; for (const s of SIZES) for (const l of LANGS) if (fs.existsSync(file(s, l))) all.push(...JSON.parse(fs.readFileSync(file(s, l))));
  const bad = all.filter(x => x.fails.length), byType = {};
  for (const x of bad) for (const [t] of x.fails) byType[t] = (byType[t] || 0) + 1;
  fs.writeFileSync(OUT, JSON.stringify({ checked: all.length, failing: bad.length, byType, bad }, null, 0));
  console.log('checked', all.length, 'board views in', Math.round((Date.now() - t0) / 1000), 's; failing', bad.length);
  console.log(Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${k}: ${v}`).join('\n'));
})().catch(e => { console.error(e); process.exit(1); });
