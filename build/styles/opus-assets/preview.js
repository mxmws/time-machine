// Render transparent WebP props for the site and a labeled review image.
const {chromium}=require("playwright");
const fs=require("node:fs");
const path=require("node:path");
const {pathToFileURL}=require("node:url");

const styles=path.resolve(__dirname,"../../../styles");
const folder=path.join(styles,"opus-assets");
const assets=require("./catalog.json").flat();
const escape=text=>text.replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
fs.mkdirSync(path.join(folder,"webp"),{recursive:true});

async function render(){
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage({viewport:{width:1600,height:890}});
    await page.goto(pathToFileURL(path.join(styles,"pilot-specific.html")).href);
    for(const {id} of assets){
      const svg=fs.readFileSync(path.join(folder,"svg",id+".svg"),"utf8");
      const [,,width,height]=svg.match(/viewBox="([^"]+)"/)[1].trim().split(/[ ,]+/).map(Number);
      const data=await page.evaluate(async ({svg,width,height})=>{
        const url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));
        try{
          const img=new Image();
          img.src=url;
          await img.decode();
          const scale=760/Math.max(width,height), margin=24;
          const canvas=document.createElement("canvas");
          canvas.width=Math.ceil(width*scale+margin*2);
          canvas.height=Math.ceil(height*scale+margin*2);
          const ctx=canvas.getContext("2d");
          ctx.shadowColor="#02061077";
          ctx.shadowBlur=10;
          ctx.shadowOffsetY=6;
          ctx.drawImage(img,margin,margin,width*scale,height*scale);
          const alpha=ctx.getImageData(0,0,canvas.width,canvas.height).data;
          if(!alpha.some((value,i)=>i%4===3&&value>200))throw Error("Empty artwork");
          return canvas.toDataURL("image/webp",.96).split(",")[1];
        }finally{URL.revokeObjectURL(url)}
      },{svg,width,height}).catch(error=>{throw Error(id+": "+error.message)});
      fs.writeFileSync(path.join(folder,"webp",id+".webp"),Buffer.from(data,"base64"));
    }

    const groups=["Writing and making","Everyday rituals","Travel and keepsakes","Pocket technology"];
    const gallery=groups.map((label,i)=>{
      const cards=assets.slice(i*5,i*5+5).map(({id,name})=>
        '<figure><img alt="'+escape(name)+'" src="opus-assets/webp/'+id+'.webp"><figcaption>'+escape(name)+'</figcaption></figure>');
      return "<section><h2>"+label+"</h2><div class='row'>"+cards.join("")+"</div></section>";
    }).join("");

    await page.setContent(`<!doctype html><meta charset="utf-8"><title>Time Machine props by Opus 5.5</title>
<link rel="stylesheet" href="../fonts/fonts.css">
<style>
html{background:#101a29;color:#f5e6ca;font:18px/1.35 Jost,Arial,sans-serif}
body{margin:0;padding:38px 44px 44px}
h1,h2{font:400 44px/1.2 Marcellus,Georgia,serif;margin:0}
header p{font-size:20px;margin:6px 0 0;color:#d9bd8f}
section{margin-top:24px;padding-top:14px;border-top:1px solid #9b835780}
h2{font-size:27px;margin-bottom:12px}
.row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}
figure{margin:0;overflow:hidden;border:1px solid #91866360;border-radius:8px;background:#152234}
img{display:block;width:100%;height:174px;object-fit:contain;box-sizing:border-box;padding:9px 16px;
  background:radial-gradient(ellipse at 42% 34%,#455361,#263442 75%)}
figcaption{padding:9px;text-align:center}
</style>
<header><h1>20 new tabletop props</h1><p>Original vector illustrations drawn by Opus 5.5</p></header>${gallery}`);
    await page.evaluate(async ()=>{
      await document.fonts.ready;
      await Promise.all([...document.images].map(img=>img.decode()));
      if(document.images.length!==20)throw Error("Missing illustrations");
    });
    const output=path.join(styles,"previews","opus-assets.jpg");
    await page.screenshot({path:output,fullPage:true,quality:94});
    console.log("Rendered",assets.length,"props and saved",output);
  }finally{await browser.close()}
}
render().catch(error=>{console.error(error);process.exitCode=1;});
