// Smoke-test the ten local boards, travel directions and both responsive layouts.
const {chromium}=require("playwright"),assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url"),path=require("node:path");
const keys=Object.keys(require("../../styles/voyage/plates.js"));
const url=pathToFileURL(path.resolve(__dirname,"../../styles/voyage.html")).href;
(async()=>{
  const browser=await chromium.launch();
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    page.setDefaultTimeout(7500);
    page.on("pageerror",err=>errors.push(err.message));
    page.on("requestfailed",req=>errors.push(req.url().slice(0,120)));
    await page.goto(url+"?lang=en");
    await page.waitForFunction(()=>document.querySelector(".pile"));
    assert.deepEqual(await page.evaluate(()=>PERIODS.map(slug)),keys);
    const settle=async i=>{
      await page.waitForFunction(id=>!busy&&slug(current)===id&&[...document.querySelectorAll(".piece img")].every(im=>im.classList.contains("ok")),keys[i]);
      const state=await page.evaluate(async()=>{
        await document.fonts.ready;
        await Promise.all([...document.querySelectorAll(".decor img")].map(im=>im.decode()));
        const overflow=[...document.querySelectorAll(".title .place,.tools,.machine,.nav")].filter(n=>{
          const b=n.getBoundingClientRect();return b.left < -2||b.right > innerWidth+2;
        });
        return [document.querySelectorAll(".setting").length,document.querySelectorAll(".board").length,
          document.querySelectorAll(".cm").length,document.querySelectorAll(".leaving").length,
          document.querySelectorAll(".piece").length-Object.values(current.slots).flat().length,overflow.length];
      });
      assert.deepEqual(state,[1,1,10,0,0,0],keys[i]);
    };
    await settle(0);
    // A font can finish loading while the incoming contents are still translated.
    // Repacking at that point must produce the same resting layout.
    const layout=await page.evaluate(()=>{
      const positions=()=>[...$content.querySelectorAll(".pile"),$map].map(el=>el.style.cssText);
      arrange();
      const before=positions();
      const slide=$content.animate([{transform:"translateY(-85px)"},{transform:"translateY(0px)"}],{duration:500});
      slide.pause();slide.currentTime=20;
      try{
        arrange();
        return {before,during:positions()};
      }finally{slide.cancel();}
    });
    assert.deepEqual(layout.during,layout.before,"repacking mid-slide changed resting positions");
    await page.evaluate(()=>{
      const animate=Element.prototype.animate;
      window.directions=[];
      Element.prototype.animate=function(frames,options){
        if(this.id==="content")directions.push(frames[0].transform);
        return animate.apply(this,arguments);
      };
    });
    for(const [key,i] of [["ArrowUp",1],["ArrowDown",0],["ArrowRight",1],["ArrowLeft",0]]){
      await page.keyboard.press(key);await settle(i);
    }
    const headings=await page.evaluate(()=>directions.map(row=>row.match(/-?\d+(?=px)/g).slice(0,2).map(Math.sign)));
    assert.deepEqual(headings,[[0,-1],[0,1],[1,0],[-1,0]]);
    await page.locator(".nav.ne").click();await settle(2);
    await page.waitForTimeout(100);
    await page.locator('.cm[data-c="Cairo"] .hit').click({force:true});await settle(0);
    await page.keyboard.press("b");
    assert.equal(await page.locator("#gallery button").count(),10);
    await page.evaluate(()=>Promise.all([...document.querySelectorAll("#gallery img")].map(im=>im.decode())));
    await page.locator("#gallery button").nth(6).click();await settle(6);
    await page.locator("#tune").click();await page.locator("#layer").selectOption("1");
    await page.getByLabel("Scale").fill("111");await page.keyboard.press("Escape");
    await page.keyboard.press("ArrowRight");await settle(7);
    console.log("Directional keys, compass, map, gallery and settings passed.");
    await page.emulateMedia({reducedMotion:"reduce"});
    for(const [width,height] of [[1440,900],[390,844]]){
      await page.setViewportSize({width,height});await page.waitForTimeout(220);
      for(let i=0;i<keys.length;i++){
        await page.keyboard.press(String((i+1)%10));await settle(i);
      }
      console.log(width,height,"all ten boards passed");
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
