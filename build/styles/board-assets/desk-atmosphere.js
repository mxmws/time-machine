// The art direction pairs one city signature with a period-specific room light.
const assert=require("node:assert/strict");
const cityProfiles=require("./atmosphere-city.json");
const scenes=require("./atmosphere-scene.json");
const references=require("./atmosphere-anchor.json");
const motifs="canvas grid mosaic lotus stars mudcloth steps waves damask copacabana fan-arcs vine-curls inlay-dots step-diamonds scallop-stitch woven-checks book-ribs woven-ribbons".split(" ");
const moods={
  A:{tint:"#ebb37d",pool:10,light:84,daylight:false,ground:"#211c29"},
  B:{tint:"#b2d8ea",pool:3,light:76,daylight:false,ground:"#102b49"},
  C:{tint:"#fff0cb",pool:16,light:91,daylight:true,ground:"#e5d6b7"},
  D:{tint:"#ffdb96",pool:20,light:91,daylight:true,ground:"#d2ac70"},
  E:{tint:"#c9e6da",pool:14,light:69,daylight:false,ground:"#405c60"},
  F:{tint:"#f4b4ae",pool:10,light:78,daylight:false,ground:"#49253c"}
};
const oldRooms={
  "cairo-2500-bc":"B", "rome-100":"A", "baghdad-800":"B", "timbuktu-1350":"D",
  "mexico-city-1500":"A", "tokyo-1700":"F", "paris-1920s":"A", "rio-de-janeiro-1960s":"C",
  "new-york-1980s":"B", "sydney-2020s":"C"
};
const directions={L:[22,115],M:[46,144],R:[78,66]};
const color=value=>"#"+value.toLowerCase();
const motif=value=>motifs[parseInt(value,36)];
function luminance(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(part=>{
    const srgb=parseInt(part,16)/255;
    return srgb<=.04045?srgb/12.92:((srgb+.055)/1.055)**2.4;
  });
  return r*.2126+g*.7152+b*.0722;
}

function atmosphereFor(board,desk,legacy,tint){
  const city=cityProfiles[board.place], scene=scenes[board.id], anchor=references[board.id];
  assert(/^[0-9a-f]{12}[0-9A-H][A-F]$/i.test(city)&&/^[A-F][LRM][1-4]$/.test(scene),board.id);
  if(anchor)assert(/^[0-9a-f]{12}[0-9A-H][A-F][LRM][1-4]$/i.test(anchor),board.id);
  const local=color(city.slice(0,6));
  const localLamp=tint(color(city.slice(6,12)),moods[city[13]].tint,.12);
  const mode=oldRooms[board.id]||(anchor?anchor[13]:scene[0]);
  const mood=moods[mode];
  const direct=anchor?color(anchor.slice(0,6)):tint(local,desk.surface,.34);
  const canvas=legacy?tint(legacy.surface,direct,.22):direct;
  const light=anchor?color(anchor.slice(6,12)):tint(localLamp,mood.tint,.40);
  const position=anchor?anchor[14]:scene[1];
  const arrangement=anchor?anchor[15]:scene[2];
  const [at,angle]=directions[position];

  desk.surface=mood.daylight?tint(canvas,mood.ground,mode==="C"?.73:.66):tint(canvas,mood.ground,mode==="E"?.35:.23);
  if(!mood.daylight){
    while(luminance(desk.surface)>.17)desk.surface=tint(desk.surface,"#172438",.20);
  }
  desk.sun=tint(light,mood.tint,.22);
  desk.light=mood.light;
  desk.at=at;
  desk.relief=Math.max(26,desk.relief??32);
  desk.fabric=legacy?.fabric||(anchor?motif(anchor[12]):desk.fabric);
  desk.cityFabric=motif(city[12]);
  desk.cityTone=tint(localLamp,desk.gold,.30);
  desk.ink=tint(desk.ink,local,.16);
  desk.atmosphere={
    mode,daylight:mood.daylight,pool:mood.pool,angle,arrangement,
    titleInk:tint(desk.ink,"#181816",.55),
    titleAccent:mood.daylight?(mode==="D"?"#633b22":"#60422e"):desk.gold
  };
  return desk;
}
function assertCoverage(catalog){
  assert.deepEqual(new Set(Object.keys(scenes)),new Set(catalog.map(board=>board.id)));
  assert.deepEqual(new Set(Object.keys(cityProfiles)),new Set(catalog.map(board=>board.place)));
  assert.equal(Object.keys(references).length,32);
}

module.exports={atmosphereFor,assertCoverage};
