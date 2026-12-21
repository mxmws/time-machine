// Share the actual display list with the scene validator. The pictures index
// also contains hidden boards, so it is deliberately not the list of IDs.
const fs=require("node:fs"),path=require("node:path");
const atlas=require("../../styles/atlas/settings.js");
const root=path.resolve(__dirname,"../..");
const read=file=>fs.readFileSync(path.resolve(root,file),"utf8");
const samples=[
  "paris-1900s","paris-1920s","berlin-1920s","london-1900s",
  "tokyo-1850","tokyo-1980s","cairo-2500-bc","new-york-1930s"
];
function catalog(source,patches) {
  function data(name) {
    return JSON.parse(source.split("const "+name+" = ")[1].split(/;\s*\r?\n/)[0]);
  }
  const countries=data("COUNTRY"),cities=data("CITIES");
  const boards=data("PERIODS").map(p=>{
    const alias=p.alias,place=p.place,when=p.year,title=p.title;
    const id=(place+"-"+when).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-");
    const [,year,bc]=String(when).match(/(\d+)\s*(BC)?/);
    const base=atlas.defaults(place,bc?-year:+year,countries[place],cities[place]?.[0]??35);
    const settings=atlas.validate({...base,...patches[id]});
    return {id,place,alias,when,title,settings};
  });
  const ids=new Set(boards.map(b=>b.id));
  for (const id of [...samples,...Object.keys(patches)]) {
    if(!ids.has(id))throw Error("Board is not visible: "+id);
  }
  if(ids.size!==boards.length)throw Error("Duplicate board ID");
  return boards;
}
function checked(patches) {
  if(!patches || Array.isArray(patches) || typeof patches!=="object")throw Error("Expected an object keyed by board ID");
  for(const [id,p] of Object.entries(patches)){
    try { atlas.validate(p) } catch(e) { throw Error(id+" — "+e.message) }
  }
  return catalog(read("time-and-place.html"),patches);
}
if(require.main===module){
  const [action="check",file,limit]=process.argv.slice(2);
  const patches=JSON.parse(read(action==="check" && file?path.resolve(file):"styles/atlas/boards.json"));
  const rows=checked(patches);
  if(action==="check")console.log(rows.length+" boards resolved, "+Object.keys(patches).length+" overrides validated.");
  else if(action==="batch") {
    const start=Number(file || 0),size=Number(limit || 20);
    const batch=rows.slice(start,start+size);
    console.log(JSON.stringify({instruction:"Suggest scene adjustments for each board from its city, era and title. Return one JSON object keyed by the exact id. Use only fields that should change, with the allowed values. An empty object leaves a board unchanged. Keep adjacent periods coherent and keep imagery period appropriate.",fields:atlas.fields,boards:batch},null,2));
  } else throw Error("Use check [boards.json] or batch [offset] [count]");
}
module.exports={checked,samples};
