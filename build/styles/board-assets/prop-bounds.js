// Measure painted bounds once so transparent padding does not set the apparent size.
const fs=require("node:fs");
const path=require("node:path");
const { chromium }=require("playwright");
const styles=path.resolve(__dirname,"../../../styles");
const atlas=require(path.join(styles,"board-assets/first-1614/manifest.json"));
const fileKey=({id})=>[id,path.join(styles,"board-assets/first-1614/svg",id+".svg"),"image/svg+xml"];
const library=path.join(styles,"voyage/objects");
const shared=fs.readdirSync(library).filter(file=>file.endsWith(".webp")).map(file=>
  ["shared/"+file.slice(0,-5),path.join(library,file),"image/webp"]);
const extrasFolder=path.join(styles,"opus-assets/webp");
const extras=fs.readdirSync(extrasFolder).filter(file=>file.endsWith(".webp")).map(file=>
  ["accessory/"+file.slice(0,-5),path.join(extrasFolder,file),"image/webp"]);
const supplemental=process.argv.includes("--supplemental");
const target=path.join(__dirname,"prop-bounds.json");
const entries=supplemental?extras:[...atlas.map(fileKey),...shared,...extras];
(async()=>{
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage();
    const bounds=supplemental?JSON.parse(fs.readFileSync(target,"utf8")):{};
    const extraGeometry={};
    for(let offset=0;offset<entries.length;offset+=80){
      const files=entries.slice(offset,offset+80).map(([id,file,type])=>[id,
        "data:"+type+";base64,"+fs.readFileSync(file).toString("base64")]);
      const measured=await page.evaluate(async files=>{
        const canvas=document.createElement("canvas");
        canvas.width=128;canvas.height=128;
        const ctx=canvas.getContext("2d",{willReadFrequently:true});
        const collected=[];
        for(const [id,url] of files){
          const image=new Image();
          image.src=url;
          await image.decode();
          const scale=128/Math.max(image.naturalWidth,image.naturalHeight);
          ctx.clearRect(0,0,128,128);
          ctx.drawImage(image,0,0,image.naturalWidth*scale,image.naturalHeight*scale);
          const pixels=ctx.getImageData(0,0,128,128).data;
          let x0=128,y0=128,x1=-1,y1=-1;
          for(let offset=3;offset<pixels.length;offset+=4){
            if(pixels[offset]<94)continue;
            const index=(offset-3)/4,x=index%128,y=Math.floor(index/128);
            x0=Math.min(x,x0);x1=Math.max(x,x1);
            y0=Math.min(y,y0);y1=Math.max(y,y1);
          }
          if(x1<0)throw Error(id+" has no painted bounds");
          collected.push([id,Math.max(x1-x0+1,y1-y0+1)/128,image.naturalWidth*scale*3,image.naturalHeight*scale*3]);
        }
        return collected;
      },files);
      for(const [id,fraction,width,height] of measured){
        bounds[id]=Number(fraction.toFixed(3));
        if(id.startsWith("accessory/"))extraGeometry[id.slice(10)]=[width,height,width/2,height/2].map(n=>Math.round(n*10)/10);
      }
    }
    fs.writeFileSync(target,JSON.stringify(bounds)+"\n");
    fs.writeFileSync(path.join(__dirname,"accessory-geometry.json"),JSON.stringify(extraGeometry)+"\n");
    console.log("Measured painted bounds for",entries.length,"props");
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
