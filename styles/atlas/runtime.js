// Called from the existing board renderer before it measures the title.
(() => {
  const {mix,defaults,colors,fields,ranges,enums,validate}=Atlas;
  const $=id=>document.getElementById(id);
  const {patches,examples}=JSON.parse($("atmospheres").textContent),drafts={};
  const page=document.documentElement;
  const drawer=$("studio"),backdrop=document.querySelector(".scenery");
  const controls={};
  let live=null,frame,resize;
  const names={night:"Night",haze:"Haze",city:"City height",warmth:"Warmth",water:"Water",foliage:"Foliage",
    palette:"Palette",edges:"Foreground",skyline:"Skyline",design:"Interface"};
  for(const key of Object.keys(fields)) {
    const row=document.createElement("label");
    row.append(names[key]);
    const select=Object.hasOwn(enums,key);
    const el=controls[key]=document.createElement(select?"select":"input");
    el.name=key;
    if(select) {
      for(const value of enums[key])el.add(new Option(value[0].toUpperCase()+value.slice(1),value));
    } else {
      el.type="range"; el.min=0; el.max=100;
    }
    row.append(el);
    if(!select)row.append(document.createElement("output"));
    $(select?"options":"sliders").append(row);
    el.addEventListener("input",()=>{
      const next=select?el.value:Number(el.value);
      drafts[live.id]={...drafts[live.id],[key]:next};
      if(!select)el.nextElementSibling.value=next;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>refresh());
      $("message").textContent="Edits stay in this tab until you reload.";
    });
  }
  function populate(){
    $("editing").textContent=cityName(live.p.place)+" · "+eraText(live.p);
    for(const [key,el] of Object.entries(controls)) {
      el.value=live.v[key];
      if(ranges.includes(key))el.nextElementSibling.value=el.value;
    }
  }
  function sync(p){
    const id=slug(p);
    const v={...defaults(p.place,p.y,COUNTRY[p.place],CITIES[p.place]?.[0]??35),...patches[id],...drafts[id]};
    validate(v);
    const c=colors(v);
    const {paper,ink,trim,enamel,stone,accent,deep,n,w,mid,top,dark,electric}=c;
    const tokens={
      "base-color":mid,pen:dark?paper:ink,date:dark?trim:(electric?"#762449":accent),
      accentUI:accent,medium:stone,trim,inkUI:ink,enamel,paperUI:paper,deep,
      "shade-card":ink+"68",edgeLight:mix(enamel,trim,.21),
      wash:dark?deep:paper,shadow:dark?"#071226":"#533224",
      inner:mix(paper,trim,.28),atmos:top,
      counter:dark?ink+"ef":paper+"ed","counter-ink":dark?trim:ink,
      "map-sea":dark?mix(deep,enamel,.5):mix("#a3ced0",stone,.27),
      "map-land":dark?mix(stone,deep,.31):mix(paper,trim,.35),
      "map-coast":dark?mix(trim,stone,.34):mix(ink,stone,.5),
      "map-point":dark?trim:ink,"map-pin":dark?(electric?accent:"#93ffe0"):"#b4432b",
      "map-halo":dark?deep:paper,"map-text":dark?paper:ink
    };
    for(const [key,value] of Object.entries(tokens)) page.style.setProperty("--"+key,value);
    page.dataset.design=v.design;
    page.dataset.light=dark?"night":"day";
    page.dataset.palette=v.palette;
    page.dataset.skyline=v.skyline;
    live={p,id,v,c}; Atlas.current=live;
  }
  function paint(blend=false) {
    const canvas=document.createElement("canvas");
    Atlas.paint(canvas,live.p,live.v,live.c,live.id);
    const last=backdrop.lastElementChild;
    if(last && blend && !calm.matches){
      backdrop.replaceChildren(last,canvas);
      const a=canvas.animate([{opacity:0},{opacity:1}],{duration:540,easing:"ease-in-out"});
      a.finished.then(()=>last.remove()).catch(()=>{});
    } else backdrop.replaceChildren(canvas);
  }
  function refresh(){
    sync(current);paint();
    placeSigns();fitTitle();arrange();
    document.fonts.ready.then(()=>{placeSigns();fitTitle();arrange()});
  }
  Atlas.enter=p=>{
    const change=live?.id!==slug(p);
    sync(p);populate();
    if(change)paint(true);
    const prev=examples.indexOf(live.id);
    const next=examples[(prev+1)%examples.length];
    const before=examples[(prev<0?examples.length-1:prev+examples.length-1)%examples.length];
    for(const [button,target] of [["sampleNext",next],["sampleBack",before]]) {
      const t=PERIODS.find(o=>slug(o)===target);
      $(button).title=cityName(t.place)+" · "+eraText(t);
      $(button).onclick=()=>go(t,button==="sampleNext"?1:-1,0,t.y!==current.y);
    }
    const label={en:"Scenes",de:"Szenen",ar:"مشاهد",fr:"Scènes",hi:"दृश्य",es:"Escenas",bn:"দৃশ্য",pt:"Cenas",zh:"场景",ru:"Сцены",ur:"مناظر"};
    $("examples").textContent=label[LNG] || "Scenes";
    $("examples").href="examples.html?lang="+LNG;
  };
  window.addEventListener("resize",()=>{
    clearTimeout(resize);resize=setTimeout(()=>{if(live)paint()},135);
  });
  function toggle(open){
    drawer.hidden=!open;$("tune").setAttribute("aria-expanded",String(open));
    if(open)populate();else $("tune").focus({preventScroll:true});
  }
  $("tune").onclick=()=>toggle(drawer.hidden);
  $("dismiss").onclick=()=>toggle(false);
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape" && !drawer.hidden)toggle(false);
    if(drawer.contains(e.target))e.stopPropagation();
  },true);
  $("restore").onclick=()=>{delete drafts[live.id];refresh();populate();$("message").textContent="Original settings restored."};
  $("copyScene").onclick=async()=>{
    const text=JSON.stringify({[live.id]:live.v},null,2);
    try {await navigator.clipboard.writeText(text);$("message").textContent="Board JSON copied."}
    catch {
      const area=document.createElement("textarea");area.value=text;drawer.append(area);area.select();
      const ok=document.execCommand("copy");
      if(ok)area.remove();
      $("message").textContent=ok?"Board JSON copied.":"Copy the selected JSON below.";
    }
  };
  $("saveScenes").onclick=()=>{
    const output={...patches};
    for(const [id,draft] of Object.entries(drafts))output[id]={...output[id],...draft};
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([JSON.stringify(output,null,2)+"\n"],{type:"application/json"}));
    a.download="boards.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
    $("message").textContent="Exported examples and edits as boards.json.";
  };
})();
