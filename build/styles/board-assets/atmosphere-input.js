// Give the art directors compact local and historical context from the existing collections.
const fs=require("node:fs");
const path=require("node:path");
const catalog=require("../../../styles/board-assets/first-1614/manifest.json");
const demos=require("./demo.json");
const appearances=require("./refined-style.json");
const context=new Map(require("./catalog.json").map(board=>[board.id,board.clues]));
const anchors=new Set([...demos,"timbuktu-1350","paris-1900s","paris-1920s","paris-1940s","paris-1960s",
  "paris-1980s","paris-2000s","berlin-1930s","berlin-1980s","vienna-1900s","baghdad-1950s",
  "bangkok-2020s","new-york-1980s","sydney-2020s","tokyo-1930s","kyoto-1930s","cape-town-1900s",
  "delhi-1650","oslo-1990s","seattle-1920s","marrakesh-1960s","beijing-1420"]);
const byCity=new Map();
for(const board of catalog){
  if(!byCity.has(board.place))byCity.set(board.place,[]);
  byCity.get(board.place).push(board);
}
const city=[...byCity].map(([place,rows])=>[place,[place,
  ...rows.filter((_,idx)=>idx%Math.ceil(rows.length/4)===0).map(b=>b.year+" "+b.title+" ("+b.name+")")]]);
const scene=catalog.map(b=>[b.id,[b.alias||b.place,b.year,b.title,b.name,appearances[b.id]]]);
const anchor=catalog.filter(b=>anchors.has(b.id)).map(b=>
  [b.id,[b.alias||b.place,b.year,b.title,b.name,(context.get(b.id)||[]).slice(0,3)]]);
for(const [kind,rows] of Object.entries({city,scene,anchor})){
  fs.writeFileSync(path.join(__dirname,"atmosphere-"+kind+"-input.json"),JSON.stringify(rows)+"\n");
  console.log(kind,rows.length);
}
