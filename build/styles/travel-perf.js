// Frame timing while switching boards on an emulated phone. Usage: node travel-perf.js <url> [label]
const {chromium}=require("playwright");
const url=process.argv[2],label=process.argv[3]||url;
const w=Number(process.env.W||390),h=Number(process.env.H||844),rate=Number(process.env.CPU||4);
(async()=>{
  const browser=await chromium.launch();
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:w<800?3:1,isMobile:w<800,hasTouch:w<800});
  const page=await ctx.newPage();
  await page.goto(url+"?lang=en#paris-1900s");if(process.env.CSS)await page.addStyleTag({content:process.env.CSS});await page.waitForTimeout(3000);
  const cdp=await ctx.newCDPSession(page);await cdp.send("Emulation.setCPUThrottlingRate",{rate});
  await page.evaluate(()=>{window.__lt=[];new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push([e.startTime,e.duration])}).observe({type:"longtask",buffered:false})});
  const keys=(process.env.KEYS||"ArrowUp,ArrowUp,ArrowUp,ArrowRight,ArrowDown,ArrowDown").split(",");
  const rows=[];
  for(const key of keys){
    await page.evaluate(()=>{window.__f=[];window.__lt=[];window.__go=true;const tick=t=>{window.__f.push(t);if(window.__go)requestAnimationFrame(tick)};requestAnimationFrame(tick);window.__t0=performance.now()});
    if(key.startsWith("sign:"))await page.click("#navs .nav."+key.slice(5));else await page.keyboard.press(key);
    await page.waitForTimeout(2500);
    rows.push(await page.evaluate(()=>{window.__go=false;const f=window.__f,t0=window.__t0;const gaps=f.slice(1).map((t,i)=>t-f[i]);
      const first=f.find(t=>t>t0);
      return {max:Math.max(...gaps),janky:gaps.filter(g=>g>50).length,long:window.__lt.reduce((s,[,d])=>s+d,0),firstFrame:first-t0}}));
  }
  const avg=k=>(rows.reduce((s,r)=>s+r[k],0)/rows.length).toFixed(0);
  console.log(label.padEnd(8),w+"x"+h,"cpu x"+rate,"| tap to first frame",avg("firstFrame"),"ms | worst frame avg",avg("max"),"ms | frames >50ms",avg("janky"),"| long tasks",avg("long"),"ms per switch");
  await browser.close();
})();
