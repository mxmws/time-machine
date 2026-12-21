// After travelling to a board, its desk objects must sit where a fresh load puts them; also time one placement pass.
const {chromium}=require("playwright"),path=require("node:path"),{pathToFileURL}=require("node:url");
// URL=<served release> tests a bundle over HTTP; LATENCY=<ms> delays fonts and pictures like a real network.
const url=process.env.URL||pathToFileURL(path.resolve(__dirname,"../../styles/world-desk.html")).href;
const latency=Number(process.env.LATENCY||0);
const slow=async page=>{if(!latency)return;const c=await page.context().newCDPSession(page);
  await c.send("Network.enable");await c.send("Network.emulateNetworkConditions",{offline:false,latency,downloadThroughput:-1,uploadThroughput:-1});};
const spots=()=>[...document.querySelectorAll(".setting:not(.leaving) .decor img")].map(i=>i.dataset.object+":"+i.dataset.placed+":"+Math.round(i.getBoundingClientRect().left)+","+Math.round(i.getBoundingClientRect().top)).join(" ");
(async()=>{
  const browser=await chromium.launch();let bad=0;
  for(const [w,h] of [[390,844],[1440,900]]){
    const page=await browser.newPage({viewport:{width:w,height:h}});
    const cdp=await page.context().newCDPSession(page);
    const errors=[];page.on("pageerror",e=>errors.push(e.message));await slow(page);
    await page.goto(url+"?lang=en#paris-1900s");await page.waitForTimeout(1500);
    for(const key of ["ArrowUp","ArrowUp","ArrowRight","ArrowDown"]){
      await page.keyboard.press(key);await page.waitForTimeout(1600+8*latency);
      const id=await page.evaluate(()=>location.hash.slice(1)),after=await page.evaluate(spots);
      const fresh=await browser.newPage({viewport:{width:w,height:h}});await slow(fresh);
      await fresh.goto(url+"?lang=en#"+id);await fresh.waitForTimeout(1500+8*latency);
      const ref=await fresh.evaluate(spots);await fresh.close();
      const same=after===ref;if(!same)bad++;
      console.log(w+"x"+h,key,id,same?"same as fresh load":"DIFFERENT\n   travel: "+after+"\n   fresh:  "+ref);
    }
    await cdp.send("Emulation.setCPUThrottlingRate",{rate:6});
    const ms=await page.evaluate(()=>{const d=document.querySelector(".setting:not(.leaving)"),t=performance.now();
      DeskProps.layout(d,document.getElementById("featured-prop"),document.getElementById("board"));return performance.now()-t;});
    console.log(w+"x"+h,"one placement pass at 6x CPU slowdown:",ms.toFixed(0),"ms");
    if(errors.length){bad++;console.log("errors",errors)}
    await page.close();
  }
  await browser.close();console.log(bad?"FAIL "+bad:"OK");
})();
