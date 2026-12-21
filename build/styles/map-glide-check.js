// During a board switch the map view should pass through intermediate positions and end on the new place.
const {chromium}=require("playwright");
(async()=>{const b=await chromium.launch();const errs=[];
 for(const [w,h] of [[1440,900],[390,844]]){
  const p=await b.newPage({viewport:{width:w,height:h}});p.on("pageerror",e=>errs.push(e.message));
  await p.goto(process.argv[2]+"?lang=en#paris-1920s");await p.waitForTimeout(2500);
  await p.evaluate(()=>{window.__tr=[];const g=document.querySelector("#map .world");const tick=()=>{window.__tr.push(g.getAttribute("transform"));if(window.__tr.length<120)requestAnimationFrame(tick)};requestAnimationFrame(tick)});
  await p.click("#navs .nav.ne");await p.waitForTimeout(2500);
  const r=await p.evaluate(()=>{const t=[...new Set(window.__tr)];
    const here=document.querySelector("#map .cm.here"),m=document.getElementById("map").getBoundingClientRect(),d=here.querySelector(".dot").getBoundingClientRect();
    return {distinct:t.length,place:location.hash,dotFromCentre:[Math.round(d.left+d.width/2-m.left-m.width/2),Math.round(d.top+d.height/2-m.top-m.height/2)],mapSize:[Math.round(m.width),Math.round(m.height)]}});
  console.log(w+"x"+h,JSON.stringify(r));}
 console.log("errors:",errs.length?errs:"none");await b.close()})();
