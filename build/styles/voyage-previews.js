// Capture the real board for every button in the index, then the index itself.
const fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url");
const {chromium}=require("playwright");
const styles=path.resolve(__dirname,"../../styles");
const specific=process.argv.includes("--specific");
const demo=process.argv.includes("--props");
const pilot=specific||demo||process.argv.includes("--pilot"),collection=demo?"prop-demo":specific?"pilot-specific":pilot?"pilot":"voyage";
const boardIDs=demo?require("./board-assets/demo.json"):pilot?require("./pilot/sample.json").boards.map(b=>b.id):Object.keys(require(path.join(styles,"voyage/plates.js")));
const thumbDir=path.join(styles,collection,"thumbs");
const previews=path.join(styles,"previews",collection);
const url=pathToFileURL(path.join(styles,collection+".html")).href;
fs.mkdirSync(thumbDir,{recursive:true});
fs.mkdirSync(previews,{recursive:true});
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce"});
  page.on("pageerror",err=>console.error(err.message));
  page.on("requestfailed",r=>console.error(r.url().slice(0,120),r.failure().errorText));
  if(!pilot){
  const grain=await page.evaluate(()=>{
    const canvas=document.createElement("canvas");canvas.width=canvas.height=300;
    const c=canvas.getContext("2d"),im=c.createImageData(300,300);
    let s=329;const rand=()=> (s=Math.imul(s,1664525)+1013904223>>>0)/4294967296;
    for(let i=0;i<90000;i++){
      const n=125+55*(rand()-.5)+25*Math.sin(i*2*Math.PI/3)+18*Math.cos(Math.floor(i/300)*2*Math.PI/3);
      im.data.set([n,n,n,255],i*4);
    }
    c.putImageData(im,0,0);
    return canvas.toDataURL("image/webp",.9).split(",")[1];
  });
  fs.writeFileSync(path.join(styles,"voyage/patterns/grain.webp"),Buffer.from(grain,"base64"));
  }
  await page.goto(url+"?lang=en#"+boardIDs[0]);
  await page.waitForFunction(()=>document.querySelector(".pile"),null,{timeout:5500});
  for(const id of boardIDs){
    await page.evaluate(async id=>{
      render(PERIODS.find(p=>slug(p)===id));
      await document.fonts.ready;
      await Promise.all([...document.querySelectorAll(".piece img,.decor img,#featured-prop img")].map(im=>im.decode()));
      placeSigns();fitTitle();arrange();
    },id);
    await page.waitForTimeout(140);
    console.log(id,await page.evaluate(()=>[document.querySelectorAll(".piece img.ok").length,document.querySelectorAll(".nav").length,document.title]));
    const jpg=await page.screenshot({path:path.join(previews,id+".jpg"),quality:92});
    const result=await page.evaluate(async data=>{
      const im=new Image();im.src="data:image/jpeg;base64,"+data;await im.decode();
      const canvas=document.createElement("canvas");canvas.width=512;canvas.height=320;const ctx=canvas.getContext("2d");
      ctx.imageSmoothingQuality="high";ctx.drawImage(im,0,0,512,320);
      return canvas.toDataURL("image/jpeg",.92).split(",")[1];
    },jpg.toString("base64"));
    fs.writeFileSync(path.join(thumbDir,id+".jpg"),Buffer.from(result,"base64"));
  }
  await page.locator("#index").click();
  await page.evaluate(()=>Promise.all(Array.from(document.querySelectorAll("#gallery img"),im=>im.decode())));
  await page.waitForTimeout(200);
  await page.screenshot({path:path.join(styles,"previews",collection+".jpg"),quality:94});
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
