// node kit/wait.js <prefetch|gaps> <slug>  — waits (max 9 min) until the board's candidates are READY; prints READY or NOT YET
const fs = require('fs'), p = require('path').join(__dirname, '..', 'work', process.argv[2], process.argv[3], 'READY'), t0 = Date.now();
(function w() { if (fs.existsSync(p)) return console.log('READY'); if (Date.now() - t0 > 540000) return console.log('NOT YET'); setTimeout(w, 15000); })();
