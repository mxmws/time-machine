// Art direction for each reusable asset. Rebuild with Node and Playwright installed.
const {chromium}=require("playwright"), fs=require("node:fs"),path=require("node:path");
const out=path.resolve(__dirname,"../../styles/voyage");
const plates=require(path.join(out,"plates.js"));
const read=f=>fs.readFileSync(path.resolve(__dirname,f),"utf8");
const drawings={
  blueCollar:["collar"],nile:["greens",{color:"#5a873e",berry:"#e0ad35"}],
  blueLotus:["lotus",{color:"#879be8"}],lotusBud:["lotus",{color:"#e5d8c0"}],
  tealBowl:["dish",{color:"#28b6ae",lotus:true}],reed:["tool",{style:"reed"}],
  laurel:["greens",{color:"#667f3b",berry:"#392934"}],tablet:["tablet"],coins:["coins"],
  terracotta:["dish",{color:"#cb6636"}],stylus:["tool",{style:"brass"}],
  jasmine:["spray",{leaves:"#517153",petals:"#f4e3b1",flowers:51},1605],
  astronomy:["folio",{color:"#522416"}],astrolabe:["instrument"],lapisInk:["well",{color:"#146377"}],
  tealBook:["folio",{color:"#11414e"}],basket:["basket"],amber:["beads",{color:"#3d8285"}],
  shells:["shells"],umberBook:["folio",{color:"#632a19"}],blackInk:["well",{color:"#372b30"}],
  jade:["beads",{color:"#218c76"}],mirror:["mirror",{color:"#309583"}],
  redFeather:["feather",{color:"#b73324"}],sunFeather:["feather",{color:"#ffa420"}],
  quetzal:["feather",{color:"#1eaea1"}],goldBowl:["basket"],
  sakura:["cherry",{color:"#f4a8b7"}],paperFan:["fan",{color:"#c94028"}],brush:["tool",{style:"brush"}],
  letter:["stationery",{style:"Letter",paper:"#e9cc93"},872],
  ivy:["spray",{petals:"#f4ead2",leaves:"#467358",flowers:82},1805],
  blossom:["spray",{petals:"#879ce0",leaves:"#315f57",flowers:90},2116],
  watch:["watch",{hour:10,face:"#f5e1b5"}],tea:["tea",{glaze:"#335883",drink:"Tea"}],pen:["pen",{color:"#803a34"}],
  tropical:["spray",{petals:"#ff6239",leaves:"#317453",flowers:97},2472],
  guitar:["guitar"],orange:["juice"],shades:["glasses"],bossa:["record",{color:"#bf5433",label:"B O S S A"}],
  lp:["record",{color:"#edab37",label:"S T E R E O"}],pinkLp:["record",{color:"#e74378",label:"S T E R E O"}],
  tape:["cassette"],headphones:["cans",{color:"#e75933"}],pencil:["tool",{style:"pencil",color:"#f5ad25"}],
  gum:["greens",{color:"#739480",berry:"#a64834"}],phone:["phone"],flatWhite:["espresso"]
};

async function renderObjects(destination,artwork){
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage();
    const source=read("../../styles/study/illustrations.js")
      .replace("const artists={",read("voyage-art.js")+"\n"+read("ephemera-art.js")+"\n    const artists={...morePaintings(),ephemera,")
      .replace('text("N O C T U R N E",0,-11','text(p.label||"N O C T U R N E",0,-11');
    await page.addScriptTag({content:source+"\nwindow.paintArt=StudyArt.paint;"});
    const manifest={};
    const output=path.join(destination,"objects");
    fs.mkdirSync(output,{recursive:true});
    for(const [name,[kind,p={},seed=807+name.length*159,city,year]] of Object.entries(artwork)){
      const {geometry,data}=await page.evaluate(([k,opts,n,city,year])=>{
        const node=window.paintArt(k,opts,n,city,year);
        // Bake the contact shadow once per transparent item, not once per animation frame.
        const [w,h,x,y]=Object.values(node.dataset).map(Number);
        const scale=node.width/w,pad=30;
        const image=document.createElement("canvas");
        image.width=(w+2*pad)*scale;image.height=(h+2*pad)*scale;
        const ctx=image.getContext("2d");
        for(const [blur,dx,dy,shade] of [[7,4,8,"#02051294"],[1.6,1,2,"#0e090790"]]){
          ctx.shadowColor=shade;ctx.shadowBlur=blur*scale;
          ctx.shadowOffsetX=dx*scale;ctx.shadowOffsetY=dy*scale;
          ctx.drawImage(node,pad*scale,pad*scale);
        }
        return {geometry:[w+2*pad,h+2*pad,x+pad,y+pad],data:image.toDataURL("image/webp",.93).split(",")[1]};
      },[kind,p,seed,city,year]);
      fs.writeFileSync(path.join(output,name+".webp"),Buffer.from(data,"base64"));
      manifest[name]=geometry;
    }
    console.log(Object.keys(manifest).length,"illustrations");
    return manifest;
  }finally{await browser.close()}
}
module.exports={renderObjects,drawings};
if(require.main===module){
  const artwork={};
  for(const name of new Set(Object.values(plates).flatMap(b=>b.layers.map(row=>row[0])))){
    const [kind,p,seed]=drawings[name];
    const isRio=name==="bossa",isNY=kind==="record"&&!isRio;
    artwork[name]=[kind,p,seed,isRio?"RIO":isNY?"NYC":"PARIS",isRio?1960:isNY?1980:1920];
  }
  renderObjects(out,artwork).then(manifest=>{
    fs.writeFileSync(path.join(out,"objects.js"),"const VoyageObjects="+JSON.stringify(manifest,null,1)+";\n");
  }).catch(err=>{console.error(err);process.exitCode=1;});
}
