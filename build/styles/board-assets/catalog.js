// Snapshot the visible board list and a few of the existing picture labels.
const fs=require("node:fs");
const path=require("node:path");
const source=fs.readFileSync(path.resolve(__dirname,"../../../time-and-place.html"),"utf8");
const table=name=>JSON.parse(source.split("const "+name+" = ")[1].split(/;\s*\r?\n/)[0]);
const pictures=table("PICTURES");
const periods=table("PERIODS");
const slug=board=>(board.place+"-"+board.year).normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .toLowerCase().replace(/[^a-z0-9]+/g,"-");
const boards=periods.map(({place,alias,year,title,colors})=>{
  const id=slug({place,year});
  const entries=pictures[id];
  if(!entries)throw Error("Missing pictures for "+id);
  const clues=Object.entries(entries).flatMap(([slot,items])=>{
    if(slot==="famous"||!items.length)return [];
    return [[slot,items[0].split("|")[0].replace(/^File:/,"").replace(/\.[a-z0-9]+$/i,"").slice(0,95)]];
  }).slice(0,5);
  return {id,place,alias,year,title,accent:colors?.accent,clues};
});
if(new Set(boards.map(b=>b.id)).size!==boards.length)throw Error("Duplicate board ID");
fs.writeFileSync(path.join(__dirname,"catalog.json"),JSON.stringify(boards,null,1)+"\n");
console.log(boards.length,"visible boards");
