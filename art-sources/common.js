// Shared helpers for the art collection (runs on the VPS only — never fetch Wikimedia from a home PC).
const fs = require('fs');
const UA = { 'User-Agent': 'time-and-place-build/1.0 (personal project)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(0, 19).replace('T', ' '), ...a);
// image servers want long pauses; metadata APIs (Wikidata, Commons API, query service) recover in minutes
const MIN = 15 * 60e3, MAX = 6 * 3600e3, AMIN = 60e3;
let backoff = MIN, abackoff = AMIN;

// fetch that waits out refusals (429/5xx/network) for as long as it takes; any other status is returned
async function patient(url, opts = {}, quick = false) {
  for (let tries = 0; ; tries++) {
    let r = null;
    try { r = await fetch(url, { ...opts, headers: { ...UA, ...(opts.headers || {}) }, signal: AbortSignal.timeout(opts.timeout || 90000) }); } catch { r = null; }
    const up = url.includes('upload.wikimedia.org');
    if (r && r.status !== 429 && r.status < 500) { if (up) backoff = MIN; else abackoff = AMIN; return r; }
    if (quick && tries < 3 && (!r || r.status >= 500)) { await sleep(20000 * (tries + 1)); continue; }  // brief hiccup
    if (quick && r && r.status >= 500) return r;   // a query that keeps failing (timeouts come as 500/502): let the caller split it
    const ra = r && +r.headers.get('retry-after');
    const wait = Math.max(up ? backoff : abackoff, (ra || 0) * 1000) * (0.9 + Math.random() * 0.2);
    log(`refused (${r ? r.status : 'network error'}) ${url.slice(8, 40)} — waiting ${Math.round(wait / 6e3) / 10} min`);
    await sleep(wait); if (up) backoff = Math.min(backoff * 2, MAX); else abackoff = Math.min(abackoff * 2, MAX);
  }
}

// Wikidata query service; returns rows or null when the query timed out (caller splits it)
async function sparql(q) {
  for (let t = 0; t < 3; t++) {
    const r = await patient('https://query.wikidata.org/sparql', {
      method: 'POST', timeout: 75000,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/sparql-results+json' },
      body: new URLSearchParams({ query: q }).toString()
    }, true);
    let text; try { text = await r.text(); } catch (e) { log('sparql reply broke off:', e.message); await sleep(30000); continue; }   // connection dropped mid-reply
    await sleep(2500);
    if (r.ok) { try { return JSON.parse(text).results.bindings; } catch { return null; } }  // truncated = timeout
    if (/TimeoutException|timeout/i.test(text)) return null;
    log('sparql', r.status, text.slice(0, 200));
  }
  return null;
}
// Same, streamed as TSV: calls onRow({var: {value}}) per result row, so huge results never sit in memory at once.
// Returns false when the query failed or timed out (rows delivered so far stay delivered).
const cell = c => {
  if (!c) return undefined;
  if (c[0] === '<') return { value: c.slice(1, -1) };
  if (c[0] === '"') {
    const end = c.lastIndexOf('"');
    return { value: c.slice(1, end).replace(/\\(["\\tnr])/g, (m, x) => ({ t: '\t', n: '\n', r: '\r' })[x] || x) };
  }
  return { value: c };
};
async function sparqlStream(q, onRow) {
  for (let t = 0; t < 3; t++) {
    const r = await patient('https://query.wikidata.org/sparql', {
      method: 'POST', timeout: 300000,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'text/tab-separated-values' },
      body: new URLSearchParams({ query: q }).toString()
    }, true);
    if (!r.ok) {
      let text = ''; try { text = await r.text(); } catch {} await sleep(2500);
      if (/TimeoutException|timeout/i.test(text)) return false;
      log('sparql', r.status, text.slice(0, 200)); continue;
    }
    const dec = new TextDecoder(); let rest = '', vars = null, ok = true, n = 0;
    const line = l => {
      if (!l) return;
      if (/^(SPARQL-QUERY|java\.|\tat |Caused by|com\.bigdata)/.test(l) || /TimeoutException/.test(l)) { ok = false; return; }
      if (!vars) { vars = l.split('\t').map(v => v.replace(/^\?/, '')); return; }
      const cs = l.split('\t'), row = {};
      vars.forEach((v, i) => { const c = cell(cs[i]); if (c) row[v] = c; });
      n++; onRow(row);
    };
    try {
      for await (const chunk of r.body) {
        rest += dec.decode(chunk, { stream: true });
        const ls = rest.split('\n'); rest = ls.pop(); ls.forEach(line);
      }
      line(rest);
    } catch (e) { log('stream broke after', n, 'rows:', e.message); ok = false; }
    await sleep(2500);
    return ok;
  }
  return false;
}
const qid = u => u && u.value.replace(/^.*\//, '');
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const writeJSON = (f, v) => { fs.writeFileSync(f + '.tmp', JSON.stringify(v)); fs.renameSync(f + '.tmp', f); };
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
module.exports = { UA, sleep, log, patient, sparql, sparqlStream, qid, readJSON, writeJSON, slug };
