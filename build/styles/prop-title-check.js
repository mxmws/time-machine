// Do desk objects overlap the letters of the board title? Usage: node prop-title-check.js [shots-dir]  (URL= to test a served bundle)
const {chromium}=require("playwright"),path=require("node:path"),fs=require("node:fs"),vm=require("node:vm"),{pathToFileURL}=require("node:url");
const url=process.env.URL||pathToFileURL(path.resolve(__dirname,"../../styles/world-desk.html")).href;
const plates=vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../../styles/world-desk/plates.js"),"utf8")+";VoyagePlates");
const all=Object.keys(plates),count=Number(process.env.COUNT||40);
const boards=Array.from({length:count},(_,i)=>all[Math.floor(i*all.length/count)]);
const sizes=(process.env.SIZES||"390x844,360x740,768x1024,1440x900,1280x720").split(",").map(s=>s.split("x").map(Number));
const shots=process.argv[2];
(async()=>{
  const browser=await chromium.launch();let hits=0,heroHits=0,views=0;
  for(const [w,h] of sizes){
    const page=await browser.newPage({viewport:{width:w,height:h}});
    for(const id of boards){
      await page.goto("about:blank");await page.goto(url+"?lang=en#"+id);
      await page.waitForFunction(()=>document.querySelector(".setting:not(.leaving) .decor img"),null,{timeout:20000}).catch(()=>{});
      await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(700);
      const r=await page.evaluate(()=>{
        const t=document.querySelector("#board .title");if(!t)return null;
        const range=document.createRange(),glyphs=[];
        const walk=document.createTreeWalker(t,NodeFilter.SHOW_TEXT);
        for(let n;(n=walk.nextNode());){if(!n.textContent.trim())continue;range.selectNodeContents(n);glyphs.push(...range.getClientRects())}
        const m=10,hit=b=>glyphs.some(g=>b.left<g.right+m&&b.right>g.left-m&&b.top<g.bottom+m&&b.bottom>g.top-m);
        // Use the painted part of each object: shrink the box by 12% per side (transparent margins in the artwork).
        const inner=r=>({left:r.left+r.width*.12,right:r.right-r.width*.12,top:r.top+r.height*.12,bottom:r.bottom-r.height*.12});
        const props=[...document.querySelectorAll(".setting:not(.leaving) .decor img")].filter(i=>i.dataset.placed!=="false").filter(i=>hit(inner(i.getBoundingClientRect()))).map(i=>i.dataset.object);
        const f=document.getElementById("featured-prop");
        const hero=!f.hidden&&hit(inner(f.querySelector("img").getBoundingClientRect()));
        return {props,hero};
      });
      views++;
      if(!r)continue;
      if(r.props.length)hits++;if(r.hero)heroHits++;
      if(r.props.length||r.hero){
        console.log(" ",w+"x"+h,id,r.props.length?"objects: "+r.props.join(","):"",r.hero?"FEATURED object":"");
        if(shots)await page.screenshot({path:path.join(shots,w+"x"+h+"-"+id+".png")});
      }
    }
    await page.close();
  }
  await browser.close();
  console.log(views+" views: desk objects over title letters in "+hits+", featured object in "+heroHits);
})();
