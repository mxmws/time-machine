// Run the project's layout measurements on Windows. The Playwright browser
// serves these local files via routing, with no server or network traffic.
const fs = require('node:fs'), path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '../..');
const arg = (key, def) => (process.argv.find(s => s.startsWith('--'+key+'=')) || '').split('=').slice(1).join('=') || def;
const scenes = arg('scenes','sunroom,nocturne,pinewood').split(',');
const languages = arg('langs','en,de,zh,hi,es,fr,ar,bn,pt,ru,ur').split(',');
const sizes = arg('sizes','1920x1080,1440x900,1366x768,1280x800,1024x768,820x1180,390x844,360x640,844x390').split(',');
const script = fs.readFileSync(path.join(root,'build/v2/layout/check.js'),'utf8');
const measure = script.slice(script.indexOf('function measure('),script.indexOf('// a fresh page every'));
const base = 'http://127.0.0.1:8765/';
const tiny = Buffer.from('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA','base64');
const cache = new Map();
async function local(ctx) {
  await ctx.route('**/*', route => {
    const url = new URL(route.request().url());
    const rel = url.pathname.substring(1);
    if (rel.endsWith('.webp')) return route.fulfill({ contentType:'image/webp',body:tiny });
    if (url.origin+'/'!==base || !/^(styles|fonts|captions)\//.test(rel)) return route.abort();
    if (!cache.has(rel)) cache.set(rel, fs.readFileSync(path.join(root,rel)));
    const contentType = {html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',woff2:'font/woff2'}[rel.split('.').pop()];
    return route.fulfill({contentType, body:cache.get(rel)});
  });
}
async function check(){
  let count=0, failed=[];
  const now=Date.now();
  const boards = arg('boards','berlin-1920s,paris-1900s,alexandria-50-bc,seattle-1920s,shanghai-1930s,tokyo-1920s,cairo-1920s,st-petersburg-1900s,new-york-1960s,london-1980s');
  for(const scene of scenes) {
    const br = await chromium.launch();
    try {
      for (const size of sizes) {
        const [width,height] = size.split('x').map(Number);
        const ctx = await br.newContext({viewport:{width,height},hasTouch:width<900,reducedMotion:'reduce'});
        await local(ctx);
        // The layout checker only measures frames. A constant image avoids
        // queuing thousands of network requests during a synchronous batch.
        await ctx.route('**/engine.js',r=>r.fulfill({ contentType:'application/javascript',
          body:fs.readFileSync(path.join(root,'styles/engine.js'),'utf8').replace(/^const imgUrl = .+$/m,'const imgUrl = () => "data:image/webp;base64,'+tiny.toString('base64')+'";') }));
        let page, viewed=0;
        const fresh = async () => {
          if(page) await page.close();
          page=await ctx.newPage();
          page.on('pageerror',e=>console.error('Page error',e.message));
          await page.goto(base+'styles/'+scene+'.html?lang=en#berlin-1920s');
          await page.waitForFunction(()=>!!document.querySelector('.pile'));
          await page.addStyleTag({content:'*, *::before, *::after {animation:none!important;transition:none!important}'});
          viewed=0;
        };
        await fresh();
        const keys=await page.evaluate(boards=> {
          if(boards==='all') return PERIODS.map(slug);
          if(boards.startsWith('every=')) return PERIODS.filter((_,i)=>!(i % Number(boards.slice(6)))).map(slug);
          return boards.split(',');
        },boards);
        for (const lang of languages) {
          for (let i=0;i<keys.length;i+=40) {
            const list=keys.slice(i,i+40);
            if(viewed+list.length>100) await fresh();
            const r=await page.evaluate(async ({lang,measure,list})=>{
              const result=[],inspect=eval('('+measure+')');
              LNG=lang; await loadCaps(LNG); applyLang();
              for(const s of list){
                const p=PERIODS.find(o=>slug(o)===s);
                if(!p) { result.push([s,[['no-board']]]); continue; }
                render(p);
                await document.fonts.ready;
                fitMapLabels();
                const fails=inspect(.10);
                const rect=el=>el.getBoundingClientRect();
                const tools=rect(document.querySelector('.tools'));
                const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
                for (const el of document.querySelectorAll('.nav .body')) {
                  if(overlap(rect(el),tools)) fails.push(['sign-on-toolbar']);
                }
                if(tools.left < -1 || tools.right>innerWidth+1) fails.push(['tools-outside']);
                if(fails.length) result.push([s,fails]);
              }
              return result;
            },{lang,measure,list});
            count+=list.length; viewed+=list.length;
            for (const [slug,errors] of r) failed.push({scene,size,lang,slug,errors});
          }
        }
        await ctx.close();
        console.log(scene, size, count, 'checked',failed.length,'failures so far');
        fs.writeFileSync(path.join(__dirname,arg('out','layout.json')), JSON.stringify({count,failed},null,2));
      }
    } finally {await br.close()}
  }
  console.log(count, 'views in',Math.round((Date.now()-now)/1000),'seconds.',failed.length,'failures');
  if(failed.length) process.exitCode=1;
}
module.exports={base,local};
if(require.main===module)check().catch(e=>{console.error(e);process.exit(1)});
