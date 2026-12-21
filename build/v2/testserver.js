// local test server for the time machine: serves the site folder; /where answers from v2/where.json (mock of the Cloudflare function)
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = '.', TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.txt': 'text/plain' };
http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u.endsWith('/where')) { r.writeHead(200, { 'content-type': 'application/json' }); return r.end(fs.readFileSync(__dirname + '/where.json')); }
  const f = path.join(ROOT, u === '/' ? 'time-and-place.html' : u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(8765, () => console.log('listening 8765'));
