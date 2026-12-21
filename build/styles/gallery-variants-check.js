// Screenshots + smoke test of the gallery variants (wall, stage, rooms). Usage: node gallery-variants-check.js <base-url> <out-dir>
const {chromium}=require("playwright");
(async()=>{const [base,out]=process.argv.slice(2);const b=await chromium.launch();const errs=[];
for(const v of ["stage","rooms"])for(const [w,h,tag] of [[1440,900,"desk"],[1024,700,"small"],[390,844,"phone"]]){
  const p=await b.newPage({viewport:{width:w,height:h}});p.on("pageerror",e=>errs.push(v+" "+tag+": "+e.message));
  await p.goto(`${base}/styles/proposals/gallery-${v}.html#paris-1920s`);await p.waitForLoadState("networkidle");await p.waitForTimeout(900);
  await p.screenshot({path:`${out}/v-${v}-${tag}.png`});
  if(tag==="desk"){
    if(v==="wall"){await p.click('.wall button[data-i="5"]');await p.waitForTimeout(300);await p.screenshot({path:`${out}/v-${v}-${tag}-focus.png`});await p.keyboard.press("Escape");}
    if(v==="stage"){await p.hover('.tiles button[data-i="8"]');await p.waitForTimeout(400);await p.screenshot({path:`${out}/v-${v}-${tag}-hover.png`});}
    if(v==="rooms"){await p.keyboard.press("2");await p.waitForTimeout(500);await p.screenshot({path:`${out}/v-${v}-${tag}-2.png`});}
    // travel via map sign and map dot
    await p.click('.sign[data-q="ne"]');await p.waitForTimeout(900);const a=await p.evaluate(()=>location.hash);
    await p.dispatchEvent('.cd[data-p="Vienna"]',"click");await p.waitForTimeout(900);const c=await p.evaluate(()=>location.hash);
    await p.screenshot({path:`${out}/v-${v}-${tag}-vienna.png`});
    // anything outside the picture area?
    const over=await p.evaluate(()=>{const r=document.getElementById("pictures").getBoundingClientRect();return [...document.querySelectorAll("#pictures img")].filter(i=>{const q=i.getBoundingClientRect();return q.width&&(q.right>r.right+1||q.bottom>r.bottom+1||q.left<r.left-1||q.top<r.top-1)&&getComputedStyle(i.closest(".focus,.full")||document.body).display!=="none"}).length});
    console.log(v,"sign NE →",a,"| map Vienna →",c,"| pictures outside area:",over);}
  await p.close();}
console.log("errors:",errs.length?errs:"none");await b.close();})();
