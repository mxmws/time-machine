// Assemble the 10-board review preview or the complete styled atlas.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const {atmosphereFor,assertCoverage}=require("./desk-atmosphere.js");
const {writeLegacyUI}=require("./legacy-ui.js");
const styles=path.resolve(__dirname,"../../../styles");
const options=require("./desk-options.json");
const periods=require("./desk-periods.json");
const demos=require("./demo.json");
const sizeBands=require("./prop-size-bands.json");
const sizes=require("./refined-size.json");
const accessorySizes=require("./accessory-size.json");
const accessories=require("./accessory-geometry.json");
const appearances=require("./refined-style.json");
const cities=require("./refined-cities.json");
const bounds=require("./prop-bounds.json");
const full=process.argv.includes("--all");
const collection=full?"world-desk":"prop-demo";
const catalog=require(path.join(styles,"board-assets/first-1614/manifest.json"));
const items=new Map(catalog.map(board=>[board.id,board]));
const approved=require(path.join(styles,"voyage/plates.js"));
const pilots=require("../pilot-specific/plates.json");
const objects=vm.runInNewContext(fs.readFileSync(path.join(styles,"voyage/objects.js"),"utf8")+";VoyageObjects;");
const readSvg=id=>fs.readFileSync(path.join(styles,"board-assets/first-1614/svg",id+".svg"),"utf8");
const idToPref=full?require("./styled.json"):{};
const knownFonts=fs.readFileSync(path.join(styles,"../fonts/fonts.css"),"utf8");
const modernKits=new Set(["D","E","F","G","H"]);
const keys={palettes:0,fabrics:1,type:2,light:3,placement:4,kits:5};
const defaultDemo=["N4CaRA","W2CaLA","N4GcRJ","T6RaRB","W8MaLC","N4GbLD","W8PbRA","T9FbLH","S5JdRF","T7BdLF"];
const yearNumber=year=>Number(year.match(/\d+/)[0])*(/BC/i.test(year)?-1:1);
const foliage=new Set(["blossom","ivy","jasmine","laurel","gum","nile","sakura","tropical"]);
// These shape ranges describe the existing art. Keep period props in plausible settings.
const accessoryEras={
  baren:[1680,2030], "bicycle-bell":[1880,2030], "brass-dividers":[1450,2030],
  "cassette-player":[1980,2009], cezve:[1550,2030], "composing-stick":[1500,1970],
  "film-canister":[1935,2010], "flip-phone":[1995,2012], "floppy-disk":[1980,2005],
  "folding-camera":[1880,1959], "glass-plate":[1850,1935], "lacquer-inro":[1600,1930],
  "luggage-key":[1850,1970], "lunch-tin":[1900,1985], matchbox:[1850,2029],
  "mp3-player":[1998,2015], "opera-glasses":[1810,1975], "railway-whistle":[1840,1970],
  "thread-card":[1750,2029], "wrapped-bento":[1700,2030]
};
const periodPools={
  mineral:["basket","terracotta","shells","coins","reed"],
  manuscript:["basket","reed","terracotta","lapisInk","shells"],
  cabinet:["brass-dividers","thread-card","umberBook","reed","basket","composing-stick","tea"],
  bookcloth:["thread-card","matchbox","glass-plate","folding-camera","tea","pen","opera-glasses"],
  printed:["lunch-tin","glass-plate","folding-camera","bicycle-bell","matchbox","opera-glasses","pen"],
  deco:["opera-glasses","folding-camera","matchbox","lunch-tin","composing-stick","bicycle-bell"],
  utility:["lunch-tin","railway-whistle","thread-card","film-canister","pencil","matchbox"],
  enamel:["film-canister","lunch-tin","bicycle-bell","tea","folding-camera","matchbox"],
  analogue:["film-canister","cassette-player","floppy-disk","headphones","pencil","bicycle-bell"],
  laminate:["floppy-disk","flip-phone","mp3-player","film-canister","headphones","pencil"],
  linen:["phone","headphones","flatWhite","bicycle-bell","pencil","shades","thread-card"]
};
const activityProps=[
  [/rail|tram|transport/i,"railway-whistle"],
  [/opera|theat|concert/i,"opera-glasses"],
  [/photo|cinema|film/i,"folding-camera","glass-plate","film-canister"],
  [/type|print|press|publishing/i,"composing-stick"],
  [/bicycl|cycling|bikeshare/i,"bicycle-bell"],
  [/sew|tailor|textile|embroider/i,"thread-card"],
  [/broadcast|radio|cassette|hip.hop/i,"cassette-player"],
  [/comput|software|internet/i,"floppy-disk"]
];
const periodFonts={
  mineral:"CRM", manuscript:"RCGM", cabinet:"RGMPC", bookcloth:"RPGM",
  printed:"PGF", deco:"FBQ", utility:"EFR", enamel:"QFJ", analogue:"BJQD", laminate:"JBQ", linen:"JQBD"
};
function tint(color,undertone,weight){
  const bytes=hex=>hex.slice(1).match(/../g).map(part=>parseInt(part,16));
  const base=bytes(undertone);
  return "#"+bytes(color).map((value,index)=>Math.round(value*(1-weight)+base[index]*weight).toString(16).padStart(2,"0")).join("");
}
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
function physicalSpan(key){
  const code=key.startsWith("accessory/")?accessorySizes[key.slice(10)]:sizes[key];
  const range=sizeBands[code];
  assert(range&&bounds[key]>0,key+" has no size data");
  const cm=Math.sqrt(range[0]*range[1]);
  // Use one display scale, with a gentler falloff for pocket objects and a rail cap for large pieces.
  return Math.round(151*Math.pow(cm/20,.53)/bounds[key]);
}
function calibratedLayer(row){
  const [name,x,y,angle]=row;
  const [w,h]=accessories[name]||objects[name];
  const span=physicalSpan((accessories[name]?"accessory/":"shared/")+name);
  const size=clamp(Math.round(span/Math.max(w,h)*100),10,135);
  if(foliage.has(name)){
    const nearRight=x>720;
    return [name,nearRight?1440:0,nearRight?900:0,nearRight?180:0,Math.max(size,64)];
  }
  const offset=x<720?clamp(x,20,129):clamp(x,1311,1420);
  return [name,offset,clamp(y,138,796),angle,size,...row.slice(5)];
}
// The last two places of each arrangement hold the extra objects; the runtime moves them to free desk.
const arrangements={
  "1":[[1,35,221,14],[1,102,655,-22],[0,62,754,17],[1,118,763,26],[0,88,160,-12],[1,70,430,9]],
  "2":[[1,66,280,-18],[1,108,556,22],[0,26,231,15],[1,48,702,-11],[0,92,780,13],[1,30,160,-8]],
  "3":[[1,30,236,14],[0,41,741,-21],[1,105,601,20],[1,45,748,-15],[0,96,170,11],[1,80,420,-10]],
  "4":[[1,57,191,-11],[1,101,699,-14],[0,76,741,23],[1,28,778,-31],[0,40,175,-14],[1,92,440,12]]
};
const deskObjects=6;
// Keep the dominant asset at the front of the desk. Other objects cluster around the opposite edge.
function layers(kit,side,era,period,board,composition,daylight){
  if((era<1500&&modernKits.has(kit))||(era<700&&["C","J"].includes(kit)))kit="A";
  if((kit==="F"&&era<1970)||(kit==="H"&&era<1920))kit="E";
  const japanese=/^(Tokyo|Kyoto|Osaka|Nagoya|Kobe|Nagasaki|Yokohama|Hiroshima|Sapporo|Kanazawa|Fukuoka)$/;
  const nile=/^(Cairo|Alexandria|Luxor|Aswan)$/;
  const settings=board.title+" "+board.name;
  const context=activityProps.flatMap(([cue,...props])=>cue.test(settings)?props:[]);
  if(japanese.test(board.place))context.push("baren","lacquer-inro","wrapped-bento");
  if(/^(Istanbul|Izmir|Athens|Thessaloniki|Cairo|Alexandria)$/.test(board.place))context.push("cezve");
  if(nile.test(board.place))context.push("nile","blueLotus");
  const allowed=name=>{
    const time=accessoryEras[name];
    if(time&&(era<time[0]||era>time[1]))return false;
    if(["blueLotus","lotusBud","nile","blueCollar"].includes(name))return nile.test(board.place);
    if(["paperFan","sakura"].includes(name))return japanese.test(board.place);
    if(name==="tropical")return /^(Rio de Janeiro|Singapore|Bangkok|Havana|Jakarta|Manila|Honolulu|Recife|Salvador)$/.test(board.place);
    if(name==="tablet")return board.place==="Rome"&&era<650;
    if(name==="coins")return era<650;
    if(name==="reed")return era<1750||nile.test(board.place)&&era<1940;
    if(name==="tealBowl")return nile.test(board.place)||board.place==="Baghdad"&&era<1500;
    if(name==="tealBook"||name==="umberBook")return era>=800&&era<1940;
    if(name==="phone")return era>=2010;
    return true;
  };
  const shuffle=arr=>{
    const seed=Array.from(board.id).reduce((hash,c)=>Math.imul(hash^c.charCodeAt(0),16777619)>>>0,2166136261);
    const index=seed%arr.length;
    return arr.slice(index).concat(arr.slice(0,index));
  };
  const kitObjects=options.kits[kit].filter(allowed);
  const contemporary=era>=1800?shuffle(periodPools[period.key]):periodPools[period.key];
  const candidates=[...new Set([...context.filter(allowed),...contemporary.filter(allowed),...kitObjects])];
  const isSameObject=name=>board.name.toLowerCase().includes(name.replace(/-/g," "));
  const choices=candidates.filter(name=>!isSameObject(name));
  const accent=kitObjects.find(name=>!choices.slice(0,2).includes(name)&&!isSameObject(name));
  const chosen=[...new Set([...choices.slice(0,2),accent,...choices])].filter(Boolean).slice(0,deskObjects);
  assert(chosen.length>=3,board.id);
  const placed=chosen.map((name,index)=>{
    const [opposite,offset,y,r]=arrangements[composition][index];
    const right=opposite?side==="left":side==="right";
    return [name,right?1440-offset:offset,y,right?-r:r,100];
  });
  if(daylight&&!chosen.some(name=>foliage.has(name))){
    const foliageName=japanese.test(board.place)?"sakura":nile.test(board.place)?"nile":
      allowed("tropical")?"tropical":/Sydney|Melbourne|Brisbane|Adelaide|Perth/.test(board.place)?"gum":"ivy";
    const left=composition==="1"||composition==="4";
    placed.unshift([foliageName,left?0:1440,left?0:900,left?0:180,80]);
  }
  return placed;
}

function makeDesk(board,index){
  const {id,year,name}=board;
  const era=yearNumber(year);
  const preset=idToPref[id]??defaultDemo[index];
  assert(typeof preset==="string"&&preset.length===6,id);
  for(const [key,ix] of Object.entries(keys))assert(Object.hasOwn(options[key],preset[ix]),id+" "+key+" "+preset);
  const [,surface,ink,gold,sun]=options.palettes[preset[0]];
  const [at,relief,light]=options.light[preset[3]];
  const [side,height,angle,scale]=options.placement[preset[4]];
  const baseline={surface,ink,gold,sun,at,relief,light,
    fabric:options.fabrics[preset[1]],font:options.type[preset[2]],layers:[]};
  // Use the existing colors and set dressing on the ten hand-refined review boards.
  const source=approved[id]||(demos.includes(id)?pilots[id]:null);
  if(source){
    for(const key of ["surface","ink","gold","sun","at","relief","light","fabric","font"]){
      if(source[key]!==undefined)baseline[key]=source[key];
    }
    const kept=source.layers.filter(([asset,x,y])=>{
      const sameSide=(x<720)===(side==="left");
      return Object.hasOwn(objects,asset)&&(id==="paris-1920s"||!["watch","letter"].includes(asset))&&
        (!sameSide||foliage.has(asset)||Math.abs(y-height*9)>206);
    });
    if(kept.length>=3)baseline.layers=kept;
  }
  const look=appearances[id], local=cities[board.place];
  const period=periods.find(p=>era<p.until);
  assert(period&&/^[CPTWBIVLE][0-9][NTHWSOUR]$/.test(look)&&/^[NTHWSOUR][0-9]$/.test(local),id);
  const cityTone=options.palettes[local[0]], accent=options.palettes[look[2]];
  const ageTone=options.palettes[period.palette];
  baseline.surface=tint(tint(tint(baseline.surface,cityTone[1],.29),accent[1],.18),ageTone[1],.30);
  baseline.ink=tint(tint(cityTone[2],accent[2],.24),ageTone[2],.33);
  baseline.gold=tint(tint(period.year,cityTone[3],.24),accent[3],.20);
  baseline.fabric=options.fabrics[look[1]];
  baseline.cityFabric=options.fabrics[local[1]];
  baseline.cityTone=cityTone[3];
  baseline.material=period.materials.includes(look[0])?look[0]:period.fallback;
  baseline.period=period.key;
  baseline.stock=period.paper;
  baseline.trim=tint(period.ink,accent[3],.20);
  const code=preset[2];
  baseline.font=options.type[periodFonts[period.key].includes(code)?code:period.heading];
  atmosphereFor(board,baseline,approved[id],tint);
  if(!baseline.layers.length)baseline.layers=layers(preset[5],side,era,period,board,baseline.atmosphere.arrangement,baseline.atmosphere.daylight);
  baseline.layers=baseline.layers.map(calibratedLayer);
  assert(knownFonts.includes(baseline.font),baseline.font);
  assert(baseline.layers.every(row=>Object.hasOwn(objects,row[0])||Object.hasOwn(accessories,row[0])),id);
  const svg=readSvg(id);
  assert(svg.includes("<svg")&&svg.includes("viewBox"),id);
  const stagingHeight=baseline.atmosphere.arrangement==="4"?52:height;
  baseline.prop={name,side,height:stagingHeight,angle,scale,span:Math.round(physicalSpan(id)*1.13),range:sizeBands[sizes[id]]};
  return baseline;
}

const boardIds=full?catalog.map(board=>board.id):demos;
assertCoverage(catalog);
writeLegacyUI(styles);
assert.equal(Object.keys(sizes).length,catalog.length+Object.keys(objects).length);
assert.deepEqual(new Set(Object.keys(accessories)),new Set(Object.keys(accessorySizes)));
assert.equal(Object.keys(appearances).length,catalog.length);
assert.equal(Object.keys(cities).length,new Set(catalog.map(board=>board.place)).size);
if(full){
  assert.deepEqual(new Set(Object.keys(idToPref)),new Set(boardIds.filter(id=>!demos.includes(id))),"Styles missing boards");
}
const plates=Object.fromEntries(boardIds.map((id,i)=>[id,makeDesk(items.get(id),demos.includes(id)?demos.indexOf(id):i)]));
const target=path.join(styles,collection);
fs.mkdirSync(target,{recursive:true});
fs.writeFileSync(path.join(target,"plates.js"),"const DeskAccessories = "+JSON.stringify(accessories)+
  ";\nconst VoyagePlates = "+JSON.stringify(plates)+";\n");
let html=fs.readFileSync(path.join(styles,"voyage.html"),"utf8")
  .replace("Time Machine · Ten desks",full?"Time Machine · The world desk":"Time Machine · Props through time")
  .replace("Ten desks through time",full?"Find a board":"Ten desks with original props")
  .replace('aria-label="Explore the ten boards"','aria-label="Explore the boards"')
  .replace('href="voyage/voyage.css">','href="voyage/voyage.css">\n<link rel="stylesheet" href="board-assets/desk-props.css">')
  .replace('href="board-assets/desk-props.css">',
    'href="board-assets/desk-props.css">\n<link rel="stylesheet" href="board-assets/historic-original.css">\n<link rel="stylesheet" href="board-assets/historic-ui.css">')
  .replace('<div class="board-wrap">','<div class="board-wrap"><div id="featured-prop" aria-hidden="true" hidden><img alt=""></div>')
  .replace('src="voyage/voyage.js"','src="voyage/voyage.js" data-collection="'+collection+'"')
  .replace('<script src="voyage/objects.js"></script>',
    '<script src="voyage/objects.js"></script>\n<script src="board-assets/historic-ui.js"></script>\n<script src="board-assets/prop-layout.js"></script>')
  .replace("voyage/plates.js",collection+"/plates.js")
  .replace("voyage/engine.js",collection+"/engine.js");
if(full){
  html=html.replace('<div id="gallery"></div>',
    '<div class="board-finder"><input id="board-search" type="search" aria-label="Search boards" placeholder="Search city or period"><output id="board-results" aria-live="polite"></output></div><div id="gallery"></div><button id="board-more" type="button">Show more boards</button>');
}
fs.writeFileSync(path.join(styles,collection+".html"),html,"utf8");
console.log("Prepared",boardIds.length,"desks for",collection);
