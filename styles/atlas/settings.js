// Pure scene resolver shared by the browser and the offline batch checker.
(function (root) {
  // daylight sky, after-dark sky, sunset, distant architecture, enamel, brass, highlight
  const palettes = {
    linden: ["#abd8ce","#183952","#f5af64","#638779","#1e483c","#e7c37a","#ab472c"],
    plum:   ["#d9b8b2","#261936","#ed7d6a","#76506a","#492440","#f2c583","#bd5747"],
    lapis:  ["#9ecade","#051b42","#8478ad","#365079","#102d50","#edc680","#9d4b28"],
    river:  ["#9bbed0","#112d41","#d49d76","#51717d","#163b46","#e4bf87","#913f2d"],
    ochre:  ["#e6be83","#282e51","#ee903e","#a87144","#144952","#f7c764","#984329"],
    sakura: ["#a0c8ce","#302d58","#ff9695","#726d88","#812f37","#f3d9ac","#b43b3b"],
    iris:   ["#d3b5da","#211347","#d95398","#4e4187","#281a50","#79e7f5","#ff669c"],
    copper: ["#8cc6be","#102d43","#ff9f61","#52757b","#17434a","#f2c384","#9b4a2d"],
    pine:   ["#b2c7af","#0b3038","#e79e65","#416860","#1f4238","#edcf95","#9c4929"],
    tile:   ["#94cfd1","#143356","#f69978","#4b8297","#124968","#efce87","#953e35"]
  };
  const enums={
    palette:Object.keys(palettes),
    design:["stone","ink","print","nouveau","deco","metro","neon","glass"],
    skyline:["dunes","oldtown","domes","eaves","roofs","towers"],
    edges:["clear","ivy","roses","blossom","palms","lamps","wires"]
  };
  const ranges=["night","warmth","haze","city","water","foliage"];
  const fields={...enums,...Object.fromEntries(ranges.map(k=>[k,"integer 0–100"]))};
  const clamp=(v,max=100)=>Math.min(max,Math.max(0,v));
  const mix=(a,b,t)=>{
    t=clamp(t,1);
    const channel=i=>parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t;
    return "#"+[1,3,5].map(i=>Math.round(channel(i)).toString(16).padStart(2,"0")).join("");
  };
  const hash=s=>Array.from(s).reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
  function defaults(place,y,country,lat) {
    const k=hash(place), j=hash(place+"-"+y), east=["JP","CN","KR","TW","HK","MO"].includes(country);
    const dry=["EG","IQ","IR","UZ","SY","TN","MA","DZ","JO","SD","ML"].includes(country);
    const warm=Math.abs(lat)<28;
    const downtown=y>=1960 || y>=1920 && ["New York","Chicago"].includes(place);
    const design=y<600?"stone":y<1800 || east && y<1900?"ink":y<1890?"print":
      y<1910?"nouveau":y<1940?"deco":y<1980?"metro":y<2000?"neon":"glass";
    const nightBase={stone:21,ink:31,print:45,nouveau:24,deco:74,metro:34,neon:83,glass:49}[design];
    const skyline=downtown?"towers":dry && y<600?"dunes":east?"eaves":
      dry || ["TR","IN","PK","LB"].includes(country)?"domes":y<1780?"oldtown":"roofs";
    const palette=design==="neon" && k%3!==0?"iris":dry?"ochre":east && y<1940?"sakura":
      ["ES","PT","IT","GR","TR"].includes(country)?"tile":
      ["linden","lapis","plum","river","copper","pine"][k%6];
    const edges=east && y<1970?"blossom":warm || dry?"palms":design==="neon"?"wires":
      y>=1850 && y<1950 && k%2===0?"lamps":k%3===0?"roses":"ivy";
    const water=["Amsterdam","Venice","London","New York","Istanbul","Hong Kong","Sydney","Shanghai","Lisbon","Singapore","Tokyo","Chicago","Hamburg","Paris","Buenos Aires","Copenhagen"].includes(place);
    return {design,palette,skyline,edges,night:clamp(nightBase+(j%37)-18),
      warmth:clamp(Math.round(75-Math.abs(lat)*.82)+(k%31)-10+(j%13)),
      haze:10+(j>>>8)%37,city:clamp(Math.round(22+clamp((y-1550)/8,52))+(k%17)-8+(j%9)),
      water:water?48+k%44:0,foliage:30+(k>>>8)%45+(j%13)};
  }
  function validate(patch) {
    if(!patch || typeof patch!=="object" || Array.isArray(patch)) throw Error("Expected an object");
    for(const [key,value] of Object.entries(patch)){
      if(!Object.hasOwn(fields,key))throw Error("Unknown field "+key);
      if(ranges.includes(key) ? !Number.isInteger(value)||value<0||value>100 : !enums[key].includes(value))
        throw Error("Invalid "+key+" = "+JSON.stringify(value));
    }
    return patch;
  }
  function colors(v) {
    const [day,deep,sunset,stone,enamel,metal,accent]=palettes[v.palette];
    const n=v.night/100, w=v.warmth/100, fog=v.haze/100, dusk=Math.sin(Math.PI*n);
    const electric=v.design==="neon";
    const top=mix(mix(day,"#ffe1a3",w*.38),deep,n);
    const mid=mix(mix("#fff3d4",day,.4-w*.29),mix(deep,stone,.42),n);
    const glow=mix(mix("#ffe4b2",sunset,.35+dusk*.65),stone,n*n*(.6-w*.28));
    const ink=mix(enamel,"#11182b",.14+n*.22);
    const trim=mix(metal,"#fff3c9",w*.2);
    const paper=mix("#fff9eb","#f4d296",w*.4);
    return {day,deep,stone,enamel,accent,sunset,top,mid,glow,ink,trim,paper,n,w,fog,dusk,electric,
      dark:n>=.55,light:mix("#fff4d3",electric?accent:"#ffb857",.48+n*.39),
      near:mix(stone,deep,.28+n*.49), far:mix(stone,glow,.52+fog*.3)};
  }
  const api={fields,enums,ranges,palettes,defaults,colors,validate,mix,hash};
  if(typeof module!=="undefined" && module.exports)module.exports=api;
  else root.Atlas=api;
})(globalThis);
