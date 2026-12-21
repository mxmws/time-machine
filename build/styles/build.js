// Rebuild the three previews from the current, already populated Time Machine.
// The original template, output, pictures, credits and publication scripts stay intact.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.resolve(root, file), 'utf8').replace(/\r\n/g, '\n');
const out = path.resolve(root, 'styles');
fs.mkdirSync(out, {recursive:true});
const save = (name, body) => fs.writeFileSync(path.join(out, name), body);
const original = read('time-and-place.html');
let js = original.match(/<script>([\s\S]+?)<\/script>/)[1];
const css = original.match(/<style>([\s\S]+?)<\/style>/)[1];
const shell = original.match(/<header[\s\S]+?(?=<label class="lang")/)[0];
const footer = read('build/styles/footer.html');
const modes = ['sunroom', 'nocturne', 'pinewood', 'atlas'];
const boards = JSON.parse(read('styles/atlas/boards.json'));
const {checked,samples} = require('./catalog.js');
checked(boards);
function edit(pattern, replacement) {
  const changed = js.replace(pattern, () => replacement);
  if (changed === js) throw new Error('Review preview integration at ' + pattern);
  js = changed;
}

// Keep the full set of caption/article lookups even when double-clicking a file
// in Explorer, where fetch() cannot read a sibling JSON file.
const caps = {};
for (const name of fs.readdirSync(path.join(root, 'captions')).filter(n => n.endsWith('.json'))) {
  caps[path.basename(name, '.json')] = JSON.parse(read('captions/' + name));
}
save('file-captions.js', 'window.previewCaptions = ' + JSON.stringify(caps) + ';\n');
edit('const CAPS = {};', 'const CAPS = window.previewCaptions || {};');
edit('fetch(`captions/', 'fetch(`../captions/');
edit('url(fonts/amiri-', 'url(../fonts/amiri-');
const local = JSON.parse(js.match(/^const LOCAL = (\{.*\});/m)[1]);
const available = new Set(fs.readdirSync(path.join(root, 'img')));
const present = Object.values(local).filter(id => available.has(id + '.webp'));
const host = read('build/v2/publish.js').match(/const IMG_SITE = '([^']+)'/)[1];
edit('const IMG = "img/";', 'const IMG = ' + JSON.stringify(host) + ';\nconst onDisk = new Set(' + JSON.stringify(present) + ');');
edit('`${IMG}${LOCAL[fileOf(s)]}.webp`', '`${onDisk.has(LOCAL[fileOf(s)]) ? "../img/" : IMG}${LOCAL[fileOf(s)]}.webp`');

// Variant-specific placement happens before the original fan and caption bounds
// are computed, so text and maps never need a CSS mirror transform.
edit('const piles = {}; $content', `const west = !tall && scene === "nocturne";
  if (west) {
    [cut.nw, cut.ne] = [cut.ne, cut.nw];
    [cut.sw, cut.se] = [cut.se, cut.sw];
  }
  const piles = {}; $content`);
edit('const b = box[k], el = piles[k];', `const b = box[k], el = piles[k];
    if (b && west) b.x = 100 - b.x - b.w;`);
edit('if (map) { Object.assign($map.style', `if (map && west) map.x = 100 - map.x - map.w;
  if (map) { Object.assign($map.style`);
edit('const ORDER =', 'const scene = document.documentElement.dataset.scene;\nconst ORDER =');
edit('order++ * 90', 'order++ * 27');
edit('i * .08', 'i * .035');
edit('const lag = i * 110;', 'const lag = i * 50;');
edit('if (!from || from === to)', 'if (calm.matches || !from || from === to)');
edit('from ? 500 : 0', 'from && !calm.matches && view && view.span !== MAP_SPAN ? 400 : 0');
edit('span, 800,', 'span, 515,');
edit('MAP_SPAN, 1100,', 'MAP_SPAN, 690,');
edit('}, 250));', '}, 100));');
edit('class="piece" data-slot', 'class="piece" role="link" data-slot');
edit('<img src="${imgUrl', '<img fetchpriority="${i ? "auto" : "high"}" src="${imgUrl');
// Don't let the compositor cache a still-undecoded bitmap in a drop-shadow
// layer at the end of the deal animation on small screens.
edit('im.onload = () => im.classList.add("ok");', `im.onload = async () => {
      try { await im.decode(); } catch { if (!im.naturalWidth) return; }
      im.classList.add("ok");
    };`);
edit('  fitTitle();\n\n  const drop', '  decorate(p);\n  fitTitle();\n\n  const drop');
edit('function placeSigns() {', 'function placeSigns() {\n  fitMachine();');
// The atlas uses custom map colours. Bound the number of decoded world maps.
edit('  rasterFor(group);', `  const mapKey=scene==="atlas" ? group+"."+Atlas.current.v.palette+"."+document.documentElement.dataset.light : group;
  if (scene==="atlas" && !rasterCache[mapKey] && Object.keys(rasterCache).length>=4) {
    const old=Object.keys(rasterCache)[0];
    URL.revokeObjectURL(rasterCache[old].url);delete rasterCache[old];
  }
  rasterFor(mapKey);`);
edit('const r = rasterCache[group] && rasterCache[group].ready ? rasterCache[group]', 'const r = rasterCache[mapKey] && rasterCache[mapKey].ready ? rasterCache[mapKey]');
edit(/async function go\(to,[\s\S]*?\n}\nconst DIRS =/, read('build/styles/travel.js') + '\nconst DIRS =');
edit('if ($lb.classList.contains("on")) return;', 'if ($lb.classList.contains("on") || e.target.closest("select")) return;');
edit('if (t !== tall) { tall = t;', 'if (!current) return; if (t !== tall) { tall = t;');
edit('const wanted =', read('build/styles/decorate.js') + '\nconst wanted =');
new vm.Script(js);
save('engine.js', '// Generated by build/styles/build.js from time-and-place.html.\n' + js);
save('base.css', '/* Generated from time-and-place.html. */\n' + css);
for (const theme of modes) {
  const adaptive = theme === 'atlas';
  const toolbar = adaptive ? footer.replace(/<nav class="chooser"[\s\S]*?<\/nav>/, read('build/styles/tuner.html')) : footer;
  const assets = adaptive ? '<link rel="icon" href="art/needle.svg">' :
    `<link rel="icon" href="art/${theme}.svg">\n<link rel="preload" href="art/${theme}.webp" as="image">`;
  const extras=adaptive?read('build/styles/studio.html')+
    '<script type="application/json" id="atmospheres">'+JSON.stringify({patches:boards,examples:samples})+'</script>\n'+
    ['settings','landmarks','foreground','landscape','runtime'].map(name=>'<script src="atlas/'+name+'.js"></script>').join('\n'):'';
  save(theme + '.html', `<!DOCTYPE html>
<html lang="en" data-scene="${theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Time Machine · ${theme[0].toUpperCase()+theme.slice(1)}</title>
${assets}
<link rel="stylesheet" href="../fonts/fonts.css">
<link rel="stylesheet" href="base.css">
<link rel="stylesheet" href="common.css">
<link rel="stylesheet" href="${theme}.css">
</head>
<body>
<div class="scenery" aria-hidden="true"></div>
${shell}
${toolbar}
${extras}
<div class="lb" id="lb"><figure><img alt=""><figcaption></figcaption></figure></div>
<script>if (location.protocol === 'file:') document.write('<script src="file-captions.js"><\\/script>')</script>
<script src="engine.js"></script>
</body>
</html>\n`);
}
console.log(modes.join(', ') + ' built with ' + Object.keys(caps).length + ' languages and ' + present.length + ' cached images.');
