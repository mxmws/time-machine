// Count the background props a reader actually sees per board and screen size. Usage: node prop-probe.js [shots-dir]
const {chromium}=require("playwright"),path=require("node:path"),{pathToFileURL}=require("node:url");
const url=pathToFileURL(path.resolve(__dirname,"../../styles/world-desk.html")).href;
const boards=(process.env.BOARDS||"paris-1900s,berlin-1920s,tokyo-1960s,cairo-1920s,new-york-1980s,rio-de-janeiro-1960s,london-2010s,rome-100,istanbul-1950s,sydney-2000s").split(",");
const sizes=(process.env.SIZES||"1440x900,390x844,360x740,844x390,768x1024").split(",").map(s=>s.split("x").map(Number));
const shots=process.argv[2];
(async()=>{
  const browser=await chromium.launch(),errors=[];
  for(const [w,h] of sizes){
    const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
    page.on("pageerror",e=>errors.push(e.message));
    const tot={all:0,placed:0,seen:0};
    for(const id of boards){
      await page.goto("about:blank");await page.goto(url+"?lang=en#"+id);
      await page.waitForFunction(()=>document.querySelector(".setting:not(.leaving) .decor img"),null,{timeout:15000}).catch(()=>{});
      await page.waitForTimeout(900);
      const r=await page.evaluate(()=>{
        const imgs=[...document.querySelectorAll(".setting:not(.leaving) .decor img:not([hidden])")];
        const board=document.querySelector("#board").getBoundingClientRect();
        const vis=imgs.filter(i=>i.dataset.placed!=="false").map(i=>{const b=i.getBoundingClientRect();
          const vw=Math.max(0,Math.min(b.right,innerWidth)-Math.max(b.left,0)),vh=Math.max(0,Math.min(b.bottom,innerHeight)-Math.max(b.top,0));
          return vw*vh/Math.max(1,b.width*b.height)});
        const fp=document.querySelector("#featured-prop");
        return {all:imgs.length,placed:vis.length,seen:vis.filter(v=>v>.25).length,names:imgs.map(i=>i.dataset.object+(i.dataset.placed==="false"?"(x)":"")).join(","),featured:!fp.hidden};
      });
      tot.all+=r.all;tot.placed+=r.placed;tot.seen+=r.seen;
      if(process.argv.includes("-v"))console.log(" ",w+"x"+h,id,r.seen+"/"+r.all,r.names,r.featured?"":"(no featured)");
      if(shots)await page.screenshot({path:path.join(shots,w+"x"+h+"-"+id+".png")});
    }
    console.log(w+"x"+h,"props:",tot.all,"placed:",tot.placed,"visible:",tot.seen);
    await page.close();
  }
  await browser.close();
  if(errors.length)console.log("ERRORS",[...new Set(errors)].slice(0,5));
})();
