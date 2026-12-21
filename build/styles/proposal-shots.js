// Screenshots of the three design proposals at desktop and phone size. Usage: node proposal-shots.js <base-url> <out-dir>
const {chromium}=require("playwright");
(async()=>{const [base,out]=process.argv.slice(2);const b=await chromium.launch();const errs=[];
for(const page of ["catalogue","atlas","gallery"])for(const [w,h,tag] of [[1440,900,"desk"],[390,844,"phone"]]){
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});p.on("pageerror",e=>errs.push(page+": "+e.message));
  await p.goto(`${base}/styles/proposals/${page}.html#paris-1920s`);await p.waitForLoadState("networkidle");await p.waitForTimeout(800);
  await p.screenshot({path:`${out}/${page}-${tag}.png`,fullPage:page!=="gallery"&&tag==="desk"?false:false});
  if(page==="catalogue"&&tag==="desk"){await p.evaluate(()=>scrollTo(0,700));await p.waitForTimeout(500);await p.screenshot({path:`${out}/${page}-${tag}-2.png`});}
  if(page==="atlas"&&tag==="phone"){await p.evaluate(()=>scrollTo(0,560));await p.waitForTimeout(500);await p.screenshot({path:`${out}/${page}-${tag}-2.png`});}
  await p.close();}
console.log("errors:",errs.length?errs:"none");await b.close();})();
