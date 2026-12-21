const Desk=(()=>{
  const root=document.documentElement;
  const byId=id=>document.getElementById(id);
  const {materials,items,presets,cities}=StudyCatalog;
  const buttons=[...document.querySelectorAll("[data-set]")];
  const panel=byId("panel"),layer=byId("layer"),paper=byId("fabric"),pattern=byId("pattern");
  const art=byId("objects"),canvasById=new Map(),tiles=new Map(),sprays=new Map();
  let active,config,city,year;
  const setups={};

  function recipe(id){
    const preset=presets[id];
    const layout={};
    for(const [key,base] of Object.entries(items)){
      layout[key]={show:true,...base,...preset.items[key]};
    }
    return {seed:preset.seed,light:preset.light,material:preset.material,
      surfaces:structuredClone(materials),items:layout};
  }
  function weave(style) {
    if(tiles.has(style))return tiles.get(style);
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=420;
    const c=canvas.getContext("2d");
    c.scale(2.1,2.1);
    // Repeatable embossed motifs, drawn twice for the tiny highlight along the relief.
    const vine=[
      "M0 50Q-9 13-38 7C-76 0-58-47-33-29C-12-10-47 4-45-14Q-44-22-37-17",
      "M-2 34C-13 9-17-1-35-9C-19-3-15-6-16-18Q-2-2-2 34",
      "M0-51Q-20-24 0 15Q20-24 0-51ZM0-48V15",
      "M-9-24Q-19-35-36-35Q-18-48-9-24M-5 24Q-20 1-41 0Q-25 16-5 24",
      "M-43 7Q-32 24-18 25Q-24 8-43 7M-22 31Q-8 32-4 49Q-21 46-22 31"
    ];
    const fan=["M0 47L-50 0Q-30-43 0-51Q30-43 50 0L0 47Z","M0 38L-42-2Q-22-37 0-43Q22-37 42-2L0 38Z"];
    if(style==="fan")for(let i=-4;i<=4;i++)fan.push("M0 38L"+(i*9)+" "+(-42+Math.abs(i)*8));
    if(style==="leather"){
      const rand=StudyArt.random(910);
      for(let i=0;i<8500;i++){
        c.fillStyle=i%2?"#fbeed929":"#020d1688";
        c.beginPath();c.ellipse(rand()*200,rand()*200,rand()*1.8,.85,rand()*4,0,Math.PI*2);c.fill();
      }
    }else{
      for(let j=0;j<=4;j++)for(let i=-1;i<=2;i++){
        for(const flip of [1,-1]){
          c.save();c.translate(i*100+(j%2)*50,j*50);c.scale(flip*.93,.94);
          for(const d of style==="vine"?vine:fan){
            const mark=new Path2D(d);
            c.lineWidth=1.6;c.strokeStyle="#0007158c";c.stroke(mark);
            c.translate(0,1.3);c.lineWidth=.85;c.strokeStyle="#ede6bd63";c.stroke(mark);c.translate(0,-1.3);
          }
          c.restore();
          if(style==="fan")break;
        }
      }
    }
    const url="url("+canvas.toDataURL()+")";tiles.set(style,url);return url;
  }
  const thread=deskMaterial("midnight").toDataURL();
  const surface=()=>config.surfaces[config.material];
  function backdrop(){
    const b=surface();
    root.dataset.fabric=config.material;
    if(config.material==="leather"&&!byId("grain").firstChild)byId("grain").append(deskMaterial("walnut"));
    paper.style.backgroundColor=b.color;
    paper.style.setProperty("--weave","url("+thread+")");
    paper.style.setProperty("--thread",b.grain/100);
    pattern.style.backgroundImage=weave(b.pattern);
    pattern.style.backgroundSize=b.repeat*2+"px";
    pattern.style.opacity=b.relief/100;
    root.style.setProperty("--lamp",config.light/100);
  }
  function place(id,node,p){
    const left=p.x<=720,top=p.y<=450;
    // Keep objects attached to their own edge, even on wide screens.
    const x=left?p.x:p.x-1440;
    node.style.left="calc("+(left?"0%":"100%")+" + var(--unit) * "+x+")";
    node.style.top=(top?"calc(var(--unit) * "+p.y+")":"calc(100% + var(--unit) * "+(p.y-900)+")");
    if(!["ivy","blossom"].includes(id))node.style.top=(100*p.y/900)+"%";
    const ox=100*node.dataset.ox/node.dataset.width,oy=100*node.dataset.oy/node.dataset.height;
    node.style.width="calc(var(--unit) * "+node.dataset.width+")";
    node.style.transformOrigin=ox+"% "+oy+"%";
    node.style.transform="translate("+(-ox)+"%,"+(-oy)+"%) rotate("+p.angle+"deg) scale("+(p.size/100)+")";
  }
  // Only keep the latest pair of vines for each arrangement. Warm them one at a time
  // after the active board is visible, without blocking the photo and caption loads.
  function vine(set,id,p,seed){
    const key=set+id;
    const variation=[p.leaves,p.petals,p.flowers,seed].join(",");
    if(sprays.get(key)?.variation!==variation){
      sprays.set(key,{variation,canvas:StudyArt.paint("spray",p,seed)});
    }
    return sprays.get(key).canvas;
  }
  function warm(){
    const queue=[];
    for(const set of Object.keys(presets)){
      if(set===active)continue;
      for(const [id,p] of Object.entries(items))if(p.kind==="spray"){
        queue.push(()=>{
          const layout=setups[set]||recipe(set);
          if(layout.items[id].show)vine(set,id,layout.items[id],layout.seed+Object.keys(items).indexOf(id)*311);
        });
      }
    }
    const idle=window.requestIdleCallback||((fn)=>setTimeout(fn,180));
    function run(){queue.shift()();if(queue.length)idle(run);}
    if(queue.length)idle(run);
  }
  window.addEventListener("load",()=>setTimeout(warm,450),{once:true});
  function updateItem(id,index=Object.keys(items).indexOf(id)){
    const p=config.items[id], {kind,x,y,size,angle,label,show,...details}=p;
    const stamped=["stationery","ticket","record","watch"].includes(kind);
    const seed=config.seed+index*311;
    const key=JSON.stringify([kind,details,seed,stamped?city:"",stamped?year:""]);
    let node=canvasById.get(id);
    if(!show){ if(node)node.hidden=true;return; }
    if(!node||node.dataset.key!==key){
      const next=kind==="spray"?vine(active,id,p,seed):StudyArt.paint(kind,p,seed,cities[city][3],year);
      next.dataset.key=key;next.dataset.item=id;
      next.style.zIndex=index+1;
      if(node)node.replaceWith(next);else art.append(next);
      canvasById.set(id,next);node=next;
    }
    node.hidden=false;
    place(id,node,p);
  }
  function draw(){
    backdrop();Object.keys(items).forEach(updateItem);
    for(const btn of buttons)btn.setAttribute("aria-pressed",btn.dataset.set===active);
  }
  function enter(p){
    const [ink,light,x]=cities[p.place],t=(p.y-1910)/20;
    const changed=p.place!==city||p.y!==year;
    city=p.place;year=p.y;
    root.style.setProperty("--local-ink",ink);
    root.style.setProperty("--local-light",light);
    root.style.setProperty("--window-x",(x+t*16)+"%");
    root.style.setProperty("--fade",(12-t*12)+"%");
    root.style.setProperty("--round",(.78-t*.6)+"em");
    root.dataset.year=year;
    document.title+=" · Midnight Studio";
    if(changed)draw();
  }
  const suffix=()=>"~"+active;
  function address(p){ history.replaceState(null,"","#"+slug(p)+suffix()); }
  function choose(id){
    if(id===active)return;
    active=id;config=setups[id]??=recipe(id);
    draw();address(current);
    for(const a of document.querySelectorAll("#navs .nav"))a.href="#"+slug(a._to)+suffix();
    if(!calm.matches)art.animate([{opacity:.42},{opacity:1}],{duration:270,easing:"ease-out"});
    controls();
  }
  for(const btn of buttons)btn.onclick=()=>choose(btn.dataset.set);
  document.addEventListener("keydown",e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.target.closest("select,input,textarea")||document.querySelector(".lb.on"))return;
    if(/^[123]$/.test(e.key))choose(buttons[Number(e.key)-1].dataset.set);
  });

  // The inspector changes the recipe itself. Only a changed drawing is rasterized again.
  const settings=byId("settings");
  let paintTimer;
  const options=(choices,selected)=>Object.entries(choices).map(([v,label])=>
    '<option value="'+v+'"'+(selected===v?' selected':'')+'>'+label+'</option>').join("");
  const names=table=>Object.fromEntries(Object.entries(table).map(([k,v])=>[k,v.label]));
  function controls(){
    const id=layer.value||"desk";
    layer.innerHTML=options({desk:"Surface and light",...names(items)},id);
    const desk=id==="desk",item=desk?surface():config.items[id];
    panel.dataset.side=!desk&&item.x>720?"left":"right";
    settings.replaceChildren();
    function control(obj,key,name,values){
      const row=document.createElement("label"),v=obj[key];
      const check=typeof v==="boolean", number=Array.isArray(values);
      let html;
      if(number)html='<input type="range" min="'+values[0]+'" max="'+values[1]+'" value="'+v+'"><output>'+v+'</output>';
      else if(check)html='<input type="checkbox" '+(v?'checked':'')+'>';
      else if(values)html='<select>'+options(values,v)+'</select>';
      else html='<input type="color" value="'+v+'">';
      row.innerHTML='<span>'+name+'</span>'+html;
      const field=row.querySelector("input,select");
      field.setAttribute("aria-label",name);
      field.oninput=()=>{
        obj[key]=check?field.checked:number?field.valueAsNumber:field.value;
        if(number)row.querySelector("output").value=field.value;
        if(desk)backdrop();
        else if(item.kind==="spray"&&["flowers","petals","leaves"].includes(key)){
          clearTimeout(paintTimer);paintTimer=setTimeout(()=>updateItem(id),85);
        }else updateItem(id);
        if(key==="material"||key==="show")controls();
      };
      settings.append(row);
    }
    if(desk){
      control(config,"material","Surface",names(materials));
      control(item,"color","Cloth color");
      control(item,"grain","Texture",[0,100]);
      control(item,"repeat","Pattern size",[40,190]);
      control(item,"relief","Embossing",[0,100]);
      control(config,"light","Lamplight",[0,100]);
    }else{
      control(item,"show","Show item");
      if(!item.show)return;
      const {x,y}={...items[id],...presets[active].items[id]};
      control(item,"size","Scale",[36,160]);
      control(item,"angle","Rotation",[-180,270]);
      control(item,"x","Across",[x-240,x+240]);
      control(item,"y","Down",[y-300,y+300]);
      for(const [key,label] of Object.entries({leaves:"Foliage",petals:"Blossom",glaze:"Glaze",color:"Color",face:"Dial",paper:"Paper"})){
        if(key in item)control(item,key,label);
      }
      if(item.kind==="spray")control(item,"flowers","Flowers",[0,100]);
      if(item.kind==="tea")control(item,"drink","Drink",{Tea:"Tea",Coffee:"Coffee"});
      if(item.kind==="watch")control(item,"hour","Hour",[1,12]);
      if(item.kind==="stationery")control(item,"style","Design",{Letter:"Letter",Music:"Sheet music",Envelope:"Envelope"});
    }
  }
  function setOpen(open){
    panel.hidden=!open;byId("tune").setAttribute("aria-expanded",open);
    if(open){controls();layer.focus();}else byId("tune").focus();
  }
  layer.onchange=controls;
  byId("tune").onclick=()=>setOpen(panel.hidden);
  byId("close").onclick=()=>setOpen(false);
  document.addEventListener("keydown",e=>{
    if(!panel.hidden&&e.key==="Escape"){setOpen(false);e.stopImmediatePropagation();}
    else if(panel.contains(e.target))e.stopImmediatePropagation();
  });
  byId("restore").onclick=()=>{config=setups[active]=recipe(active);draw();controls();};
  byId("vary").onclick=()=>{
    config.seed=(config.seed+97)%99999;
    const rand=StudyArt.random(config.seed), base=recipe(active);
    for(const [id,p] of Object.entries(config.items)){
      const range=p.kind==="spray"?5:12;
      p.angle=base.items[id].angle+Math.round((rand()-.5)*range*2);
      p.size=base.items[id].size+Math.round((rand()-.5)*15);
    }
    draw();controls();
  };
  byId("copy").onclick=async e=>{
    const button=e.currentTarget, json=JSON.stringify(config,null,2);
    try{
      await navigator.clipboard.writeText(json);
      button.textContent="Copied";setTimeout(()=>button.textContent="Copy settings",1600);
    }catch{
      const field=document.createElement("textarea");
      field.readOnly=true;field.value=json;settings.replaceChildren(field);field.select();
      field.onblur=controls;
    }
  };
  const id=location.hash.split("~")[1];
  active=Object.hasOwn(presets,id)?id:"garden";
  config=setups[active]=recipe(active);
  return {enter,address,suffix};
})();
