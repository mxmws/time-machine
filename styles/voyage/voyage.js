const Voyage=(()=>{
  const root=document.documentElement;
  const get=id=>document.getElementById(id);
  const scenery=document.querySelector(".scenery");
  const gallery=get("boards"),panel=get("panel"),layer=get("layer");
  const featured=get("featured-prop");
  const propLayout=typeof DeskProps==="undefined"?null:DeskProps;
  const edits={},preloads=new Map();
  let active,desk,deskId,queued,travelTarget,lastGutter,deskWidth,wheelMotion,delayDesk,propFrame;
  function recipe(id){return edits[id]??=structuredClone(VoyagePlates[id]);}
  const named=p=>cityName(p.alias||p.place);
  const title=p=>named(p)+" · "+eraText(p);
  const collection=document.currentScript.dataset.collection||"voyage";
  const objects=typeof DeskVariants==="undefined"?{}:DeskVariants;
  const accessories=typeof DeskAccessories==="undefined"?{}:DeskAccessories;
  const path=(name,id)=>objects[id+"/"+name]
    ?collection+"/objects/"+id+"-"+name+".webp"
    :accessories[name]?"opus-assets/webp/"+name+".webp":"voyage/objects/"+name+".webp";
  const featuredPath=id=>"board-assets/first-1614/svg/"+id+".svg";
  function placeDeskProps(){
    if(!propLayout||!featured||!desk||propFrame)return;
    propFrame=requestAnimationFrame(()=>{
      propFrame=0;
      propLayout.layout(desk,featured,$board);
    });
  }
  // A board's title font can arrive after its photographs are arranged; the title then changes size.
  document.fonts?.addEventListener("loadingdone",()=>placeDeskProps());
  function showProp(id,b){
    if(!featured)return;
    placeDeskProps();
    featured.hidden=!b.prop||Boolean(b.prop.hidden);
    if(!b.prop)return;
    if(propLayout)featured.dataset.flat=String(propLayout.flatProp(b.prop.name));
    featured.dataset.side=b.prop.side;
    featured.style.setProperty("--prop-height",b.prop.height+"%");
    featured.style.setProperty("--prop-turn",b.prop.angle+"deg");
    featured.style.setProperty("--prop-size",b.prop.scale/100);
    featured.style.setProperty("--prop-span",b.prop.span??120);
    featured.querySelector("img").src=featuredPath(id);
  }
  const label=s=>s.replace(/([a-z])([A-Z])/g,"$1 $2").replace(/^./,v=>v.toUpperCase());
  const byTime=(p,vertical=false)=>{
    const dir=Math.sign(PERIODS.indexOf(p)-PERIODS.indexOf(current));
    go(p,vertical?0:dir,vertical?-dir:0,true);
  };
  function matchDeskWidth(entries){
    if(entries)deskWidth=entries[0].contentRect.width;
    placeDeskProps();
    if(!deskWidth)return;
    const gutter=Math.max(0,(innerWidth-deskWidth)/2);
    if(gutter===lastGutter)return;
    lastGutter=gutter;
    root.style.setProperty("--desk-gutter",gutter+"px");
  }
  function position(img,row,id=active){
    const [name,x,y,angle,size,hue=0,hidden=false]=row;
    const [w,h,ox,oy]=objects[id+"/"+name]||accessories[name]||VoyageObjects[name], X=100*ox/w,Y=100*oy/h;
    img.hidden=hidden;
    img.style.width="calc(var(--u) * "+w+" * var(--object-fit,1))";
    img.style.aspectRatio=w+" / "+h;
    img.style.left="calc("+(x<720?"0%":"100%")+" + var(--layout-u,var(--u)) * "+(x<720?x:x-1440)+")";
    img.style.top=y/9+"%";
    img.style.transformOrigin=X+"% "+Y+"%";
    img.style.transform="translate(-"+X+"%,-"+Y+"%) rotate("+angle+"deg) scale("+size/100+")";
    const hueFilter=hue?"hue-rotate("+hue+"deg)":"";
    img.style.filter=propLayout?hueFilter+" var(--desk-object-tone,brightness(1))":hueFilter||"none";
  }
  function dress(b,node){
    node.style.setProperty("--surface",b.surface);
    node.style.setProperty("--sun",b.sun);
    node.style.setProperty("--at",b.at+"%");
    node.style.setProperty("--relief",(b.relief??32)*.01);
    node.style.setProperty("--light",(b.light??78)*.01);
    if(b.material){
      node.dataset.material=b.material;
      node.dataset.era=b.period;
      const motifSource=new URL("voyage/patterns/"+b.cityFabric+".svg",document.baseURI);
      node.style.setProperty("--city-pattern",'url("'+motifSource.href+'")');
      node.style.setProperty("--city-tone",b.cityTone);
    }
    if(b.atmosphere){
      node.dataset.lighting=b.atmosphere.mode;
      node.dataset.arrangement=b.atmosphere.arrangement;
      node.style.setProperty("--light-y",b.atmosphere.pool+"%");
      node.style.setProperty("--beam-angle",b.atmosphere.angle+"deg");
      node.style.setProperty("--ambient-ink",b.ink);
    }
  }
  function makeDesk(id,p=current){
    const b=recipe(id),node=document.createElement("div");
    node.className="setting";node.dataset.fabric=b.fabric;
    node.innerHTML='<div class="material"><div class="pattern"></div><div class="sunlight"></div></div><div class="runner"></div><div class="rules"></div><div class="decor"></div><div class="shade"></div>';
    dress(b,node);
    if(typeof HistoricUI!=="undefined")HistoricUI.table(p,node);
    const objects=node.querySelector(".decor");
    for(const row of b.layers){
      const img=new Image();
      img.src=path(row[0],id);img.alt="";img.draggable=false;img.dataset.object=row[0];
      position(img,row,id);objects.append(img);
    }
    return node;
  }
  // An entry retains decoded artwork and the first visible photograph in each stack.
  // Limit it to a few destinations. A cold jump still works directly from the file system.
  function warm(p){
    if(!p||p===current)return Promise.resolve();
    const id=slug(p);
    if(preloads.has(id))return preloads.get(id).ready;
    const b=recipe(id),images=[...(b.prop?[featuredPath(id)]:[]),
      ...Object.values(p.slots).filter(s=>s.length).map(s=>imgUrl(s[0],960))]
      .map(src=>{const im=new Image();im.src=src;return im;});
    const ready=Promise.allSettled([document.fonts.load('36px "' +b.font+ '"'),...images.map(im=>im.decode())]);
    if(preloads.size>=4)preloads.delete(preloads.keys().next().value);
    preloads.set(id,{ready,images});return ready;
  }
  function anticipate(){
    const origin=current;
    setTimeout(()=>{
      if(origin!==current||busy)return;
      warm(timeStep(origin,-1));warm(timeStep(origin,1));
    },300);
  }
  function showDesk(p,id=slug(p)){
    if(id===deskId)return;
    desk=makeDesk(id,p);scenery.append(desk);deskId=id;
    for(const old of scenery.children)if(old!==desk&&!old.classList.contains("leaving"))old.remove();
    placeDeskProps();
  }
  function enter(p){
    const id=slug(p),b=recipe(id);
    if(!delayDesk)showDesk(p,id);
    active=id;
    root.dataset.year=p.y;root.dataset.stop=id;
    root.style.setProperty("--local-ink",b.ink);
    root.style.setProperty("--rim",b.gold);
    root.style.setProperty("--round",p.y<1800?".21em":p.y>1999?".95em":".52em");
    if(b.period){
      root.dataset.deskEra=b.period;
      root.style.setProperty("--trim",b.trim);
      $board.dataset.era=b.period;
      $board.style.setProperty("--print-stock",b.stock);
      $board.style.setProperty("--trim",b.trim);
    }
    if(b.atmosphere){
      root.dataset.atmosphere=b.atmosphere.daylight?"day":"night";
      $board.dataset.daylight=b.atmosphere.daylight?"true":"false";
      $board.style.setProperty("--title-ink",b.atmosphere.titleInk);
    }
    $board.style.setProperty("--heading",'"'+b.font+'",Georgia,serif');
    $board.style.setProperty("--title-gold",b.atmosphere?.titleAccent||b.gold);
    if(typeof HistoricUI!=="undefined")HistoricUI.chrome(p,$board);
    $board.dataset.stop=id;
    showProp(id,b);
    const counter=get("counter");
    if(counter)counter.textContent=String(PERIODS.indexOf(p)+1).padStart(2,"0")+" / "+PERIODS.length;
    const stops=get("stops");stops.replaceChildren();
    if(PERIODS.length<=20)PERIODS.forEach(dest=>{
      const btn=document.createElement("button");
      btn.title=title(dest);btn.setAttribute("aria-label",btn.title);
      if(dest===p)btn.setAttribute("aria-current","step");
      btn.onclick=()=>byTime(dest);
      btn.onpointerenter=btn.onfocus=()=>warm(dest);
      stops.append(btn);
    });
    if(panel&&!panel.hidden)inspect(true);
    document.title=title(p)+" — "+UI2[LNG][2];
  }

  function oldBoard(){
    const copy=$board.cloneNode(false),content=$content.cloneNode(false);
    content.removeAttribute("id");
    for(const node of $content.children){
      const front=node.classList.contains("pile");
      const clone=node.cloneNode(!front);
      if(front){
        const face=node.firstElementChild.cloneNode(true);
        const photo=face.querySelector("img"),shown=node.firstElementChild.querySelector("img");
        photo.removeAttribute("srcset");
        photo.src=shown.currentSrc||shown.src;
        clone.append(face);
      }
      content.append(clone);
    }
    copy.append(content);
    const box=$board.getBoundingClientRect(),wrap=$wrap.getBoundingClientRect();
    copy.classList.add("leaving");copy.inert=true;copy.setAttribute("aria-hidden","true");
    copy.removeAttribute("id");
    Object.assign(copy.style,{position:"absolute",left:box.left-wrap.left+"px",top:box.top-wrap.top+"px",width:box.width+"px",height:box.height+"px"});
    return copy;
  }
  async function go(to,dx,dy,time=false,wheel=false){
    if(!to||gallery.open||(!busy&&to===current))return;
    if(busy){
      queued=[to,dx,dy,time,wheel];
      if(wheel&&wheelMotion)for(const motion of wheelMotion)motion.updatePlaybackRate(2);
      return;
    }
    if(wheel){
      dx=0;
      dy=Math.sign(current.y-to.y)||Math.sign(PERIODS.indexOf(current)-PERIODS.indexOf(to));
    }
    travelTarget=to;busy=true;
    let previous,copy;
    const transitions=[];
    try{
      if(panel&&!panel.hidden)togglePanel(false);
      if(!calm.matches){
        await Promise.race([warm(to),new Promise(resolve=>setTimeout(resolve,wheel?36:85))]);
        // Avoid retaining a second full-screen texture on large or low-power displays.
        if(!wheel&&navigator.hardwareConcurrency>4&&innerWidth*innerHeight*devicePixelRatio**2<2200000){
          previous=desk;previous.classList.add("leaving");
        }
        copy=oldBoard();
        root.classList.add("sailing");
        delayDesk=wheel;
      }
      cameFrom=current;render(to);
      preloads.delete(slug(to));
      if(!copy)return;
      $wrap.append(copy);
      const duration=wheel?210:time?350:420;
      const distance=Math.min(wheel?88:140,Math.min(innerWidth,innerHeight)*(wheel?.12:.17));
      const scale=distance/Math.max(.001,Math.hypot(dx,dy));
      const x=Math.round(dx*scale),y=Math.round(dy*scale);
      const shift=(x,y)=>"translate3d("+x+"px,"+y+"px,0)";
      const options={duration,easing:"cubic-bezier(.22,.62,.27,1)",fill:"both"};
      transitions.push(
        copy.firstElementChild.animate([{transform:shift(0,0),opacity:1},{transform:shift(-x,-y),opacity:0}],options),
        $content.animate([{transform:shift(x,y),opacity:.1},{transform:shift(0,0),opacity:1}],options)
      );
      if(previous){
        transitions.push(previous.animate([{opacity:1},{opacity:0}],{...options,duration:Math.min(260,duration)}));
      }
      if(wheel)wheelMotion=transitions;
      await Promise.allSettled(transitions.map(a=>a.finished));
    }finally{
      for(const motion of transitions)motion.cancel();
      copy?.remove();previous?.remove();root.classList.remove("sailing");
      delayDesk=false;
      wheelMotion=travelTarget=undefined;busy=false;
      if(queued){const next=queued;queued=undefined;go(...next);}
      else { showDesk(current);anticipate(); }
    }
  }

  function enableWheelTravel(){
    let distance=0,frame=0,lastInput=0;
    const threshold=80;
    function advance(){
      frame=0;
      const steps=Math.min(5,Math.trunc(Math.abs(distance)/threshold));
      if(!steps)return;
      const dir=-Math.sign(distance);
      distance=0;
      const origin=queued?.[4]?queued[0]:travelTarget||current;
      if(!origin)return;
      let destination=origin;
      for(let i=0;i<steps;i++){
        const next=timeStep(destination,dir);
        if(!next)break;
        destination=next;
      }
      if(destination!==origin)go(destination,0,-dir,true,true);
    }
    document.addEventListener("wheel",event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||!current||gallery.open||
         (panel&&!panel.hidden)||$lb.classList.contains("on")||
         event.target.closest("dialog, input, select, textarea")||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
      event.preventDefault();
      const now=performance.now();
      const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1);
      if(now-lastInput>180||Math.sign(distance)!==Math.sign(delta))distance=0;
      lastInput=now;
      distance+=delta;
      if(!frame)frame=requestAnimationFrame(advance);
    },{passive:false});
  }

  function showBoards(){
    if(gallery.open||busy)return;
    togglePanel(false);
    const list=get("gallery");
    const search=get("board-search"),more=get("board-more");
    const searchable=Boolean(search);
    function boardButton(p){
      const btn=document.createElement("button");
      const img=new Image();
      img.src=searchable?featuredPath(slug(p)):collection+"/thumbs/"+slug(p)+".jpg";
      img.alt="";img.loading="lazy";
      const name=document.createElement("b"),year=document.createElement("span");
      name.textContent=named(p);year.textContent=eraText(p);
      btn.append(img,name,year);
      if(p===current)btn.setAttribute("aria-current","page");
      btn.onfocus=btn.onpointerenter=()=>warm(p);
      btn.onclick=()=>{
        gallery.close();
        if(!searchable){byTime(p);return;}
        if(p.place===current.place){go(p,0,-Math.sign(p.y-current.y),true);return;}
        const bearing=mapBearing(CITIES[current.place],CITIES[p.place])*Math.PI/180;
        go(p,Math.sin(bearing),-Math.cos(bearing));
      };
      return btn;
    }
    if(searchable){
      let shown=0,matches=[];
      const normalize=text=>text.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
      function next(){
        const page=matches.slice(shown,shown+40);
        list.append(...page.map(boardButton));
        shown+=page.length;
        more.hidden=shown>=matches.length;
        get("board-results").textContent=matches.length+" boards";
      }
      function filter(){
        const words=normalize(search.value.trim()).split(/\s+/).filter(Boolean);
        matches=PERIODS.filter(p=>{
          const text=normalize([named(p),p.place,p.year,titleOf(p)].join(" "));
          return words.every(word=>text.includes(word));
        });
        shown=0;list.replaceChildren();next();
        get("boards").scrollTop=0;
      }
      search.oninput=filter;search.value="";more.onclick=next;filter();
    }else{
      list.replaceChildren(...PERIODS.map(boardButton));
    }
    gallery.showModal();
    (search||list.querySelector('[aria-current]'))?.focus({preventScroll:true});
  }
  function start(){
    if(featured){
      enableWheelTravel();
      new ResizeObserver(matchDeskWidth).observe($board);
      window.addEventListener("resize",()=>matchDeskWidth(),{passive:true});
    }
    const index=get("index");   // the published World Desk has no Boards button; "B" still opens the finder
    if(index)index.onclick=showBoards;
    get("dismiss").onclick=()=>gallery.close();
    gallery.onclick=e=>{if(e.target===gallery)gallery.close();};
    if(panel){
      get("tune").onclick=()=>{if(!busy)togglePanel(panel.hidden);};
      get("close").onclick=()=>togglePanel(false);
      layer.onchange=()=>inspect(false);
      get("restore").onclick=()=>{
        delete edits[active];const next=makeDesk(active);desk.replaceWith(next);desk=next;
        showProp(active,recipe(active));inspect(true);
      };
      get("copy").onclick=async e=>{
        const btn=e.currentTarget, json=JSON.stringify({[active]:recipe(active)},null,2);
        try{
          await navigator.clipboard.writeText(json);
          btn.textContent="Copied";setTimeout(()=>btn.textContent="Copy settings",1600);
        }catch{
          const field=document.createElement("textarea");field.readOnly=true;field.value=json;
          get("settings").replaceChildren(field);field.select();field.onblur=()=>inspect(false);
        }
      };
    }
    document.addEventListener("keydown",e=>{
      if(gallery.open||(panel&&!panel.hidden)){
        if(panel&&!panel.hidden&&e.key==="Escape")togglePanel(false);
        e.stopImmediatePropagation();return;
      }
      if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest("select,input,textarea")||$lb.classList.contains("on"))return;
      if(e.key.toLowerCase()==="b")showBoards();
      if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
        e.preventDefault();byTime(timeStep(current,e.key==="ArrowLeft"?-1:1));
      }
      if(PERIODS.length===10&&/^[0-9]$/.test(e.key))byTime(PERIODS[(Number(e.key)+9)%10]);
    },true);
    for(const type of ["pointerover","focusin"]){
      document.addEventListener(type,e=>{const btn=e.target.closest(".nav,.lever,.cm");if(btn)warm(btn._to);});
    }
    let down=null;
    $wrap.addEventListener("touchstart",e=>{down=e.touches.length===1?e.touches[0]:null;},{passive:true});
    $wrap.addEventListener("touchend",e=>{
      if(!down)return;
      const dx=down.clientX-e.changedTouches[0].clientX,dy=down.clientY-e.changedTouches[0].clientY;
      down=null;
      if(Math.max(Math.abs(dx),Math.abs(dy))<52)return;
      const vertical=Math.abs(dy)>Math.abs(dx);
      const target=timeStep(current,vertical?-Math.sign(dy):Math.sign(dx));
      if(target)byTime(target,vertical);
    },{passive:true});
    anticipate();
  }
  function togglePanel(show){
    if(!panel)return;
    if(!show&&panel.contains(document.activeElement))get("tune").focus({preventScroll:true});
    panel.hidden=!show;get("tune").setAttribute("aria-expanded",show);
    if(show){inspect(true);layer.focus();}
  }
  function inspect(reset){
    const b=recipe(active);
    if(reset){
      layer.replaceChildren(new Option("Surface and light","desk"));
      if(b.prop)layer.append(new Option("Featured object","featured"));
      for(const [i,row] of b.layers.entries())layer.append(new Option(label(row[0]),i));
    }
    const surface=layer.value==="desk",hero=layer.value==="featured",row=b.layers[layer.value];
    panel.dataset.side=(hero?b.prop.side==="right":!surface&&row[1]>720)?"left":"right";
    const list=get("settings");list.replaceChildren();
    function control(name,key,type,lo,hi){
      const holder=document.createElement("label"),span=document.createElement("span");
      span.textContent=name;holder.append(span);
      const field=document.createElement("input"),obj=surface?b:hero?b.prop:row;
      field.type=type;field.setAttribute("aria-label",name);
      let out;
      holder.append(field);
      if(type==="checkbox")field.checked=!obj[key];
      else if(type==="range"){
        field.min=lo;field.max=hi;
        field.value=obj[key]??(key==="light"?78:key==="relief"?32:0);
        out=document.createElement("output");out.value=field.value;holder.append(out);
      }else field.value=obj[key];
      field.oninput=()=>{
        obj[key]=type==="checkbox"?!field.checked:type==="range"?field.valueAsNumber:field.value;
        if(out)out.value=field.value;
        if(surface)dress(b,desk);
        else if(hero)showProp(active,b);
        else {
          position(desk.querySelector(".decor").children[layer.value],row);
          placeDeskProps();
        }
      };
      list.append(holder);
    }
    if(surface){
      control("Desk","surface","color");control("Light color","sun","color");
      control("Light","light","range",0,100);control("Position","at","range",0,100);
      control("Pattern","relief","range",0,100);
    }else if(hero){
      control("Show item","hidden","checkbox");
      control("Scale","scale","range",70,108);
      control("Rotation","angle","range",-12,12);
      control("Height","height","range",32,68);
      const holder=document.createElement("label"),select=document.createElement("select");
      holder.textContent="Side";
      select.setAttribute("aria-label","Side");
      select.append(new Option("Left","left"),new Option("Right","right"));
      select.value=b.prop.side;
      select.onchange=()=>{
        b.prop.side=select.value;
        panel.dataset.side=select.value==="right"?"left":"right";
        showProp(active,b);
      };
      holder.append(select);list.append(holder);
    }else{
      const [,x,y]=VoyagePlates[active].layers[layer.value];
      control("Show item",6,"checkbox");control("Scale",4,"range",30,180);
      control("Rotation",3,"range",-180,270);control("Across",1,"range",x-300,x+300);
      control("Down",2,"range",y-300,y+300);control("Hue",5,"range",-180,180);
    }
  }
  return {start,go,enter,placeProps:placeDeskProps};
})();
