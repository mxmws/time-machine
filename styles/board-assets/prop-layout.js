// Background objects on the desk. Each one takes the free patch of tabletop nearest its authored spot where
// enough of it shows. Objects may tuck under the photographs, signs and controls, never under each other
// (flat paper may touch a solid object's corner) and never behind the board's title, whose letters must stay legible.
const DeskProps=(()=>{
  const flatAccessories=new Set([
    "blueCollar","reed","laurel","tablet","coins","stylus","jasmine","tealBook","umberBook",
    "sunFeather","redFeather","sakura","paperFan","brush","letter","ivy","blossom","pen",
    "tropical","lp","pencil","pinkLp","gum","phone","nile","brass-dividers","floppy-disk",
    "glass-plate","luggage-key","thread-card"
  ]);
  const cornerPlants=new Set(["blossom","ivy","jasmine","laurel","gum","nile","sakura","tropical"]);
  const flatProp=name=>/\b(?:postcard|broadsheet|newspaper|leaflet|handbill|playbill|poster|photograph|map sheet|paper fan|race bib|banknote|sheet music|envelope|textile swatch)\b/i.test(name.split(/\s+with\s+/i,1)[0]);
  const covering="#board :is(.pile,.map,.title,.content>.piece), #navs .nav, header.machine>*, footer.tools>*";
  const area=b=>(b.right-b.left)*(b.bottom-b.top);
  const shared=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*
    Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
  const box=(left,top,w,h)=>({left,top,right:left+w,bottom:top+h});
  // Where an element comes to rest: layout offsets ignore the slide and drop-in animations.
  function resting(el){
    let x=0,y=0;
    for(let n=el;n;n=n.offsetParent){x+=n.offsetLeft;y+=n.offsetTop;}
    return box(x,y,el.offsetWidth,el.offsetHeight);
  }

  // The window as a grid of small cells, marking where bare desk shows (not under the photographs, signs or
  // controls). Summed-area tables answer "how much of this box shows" in constant time for any box.
  function deskMap(covers,frame){
    const cell=Math.max(4,Math.round(Math.min(innerWidth,innerHeight)/110));
    const W=Math.ceil(innerWidth/cell),H=Math.ceil(innerHeight/cell);
    const first=v=>Math.ceil(v/cell-.5),last=v=>Math.floor(v/cell-.5);   // cells whose centres lie in [v0,v1]
    const open=new Uint8Array(W*H).fill(1);
    for(const c of covers){
      const x0=Math.max(0,first(c.left)),x1=Math.min(W-1,last(c.right));
      if(x1<x0)continue;
      for(let y=Math.max(0,first(c.top)),y1=Math.min(H-1,last(c.bottom));y<=y1;y++)open.fill(0,y*W+x0,y*W+x1+1);
    }
    const fx0=first(frame.left),fx1=last(frame.right),fy0=first(frame.top),fy1=last(frame.bottom);
    const seenT=new Int32Array((W+1)*(H+1)),frameT=new Int32Array((W+1)*(H+1));
    for(let y=0;y<H;y++){
      let rowSeen=0,rowFrame=0;
      for(let x=0;x<W;x++){
        const v=open[y*W+x];
        rowSeen+=v;rowFrame+=v&&x>=fx0&&x<=fx1&&y>=fy0&&y<=fy1?1:0;
        const i=(y+1)*(W+1)+x+1;
        seenT[i]=seenT[i-W-1]+rowSeen;frameT[i]=frameT[i-W-1]+rowFrame;
      }
    }
    const count=(t,x0,x1,y0,y1)=>t[(y1+1)*(W+1)+x1+1]-t[y0*(W+1)+x1+1]-t[(y1+1)*(W+1)+x0]+t[y0*(W+1)+x0];
    // Share of the box a reader sees, and share that shows inside the board's frame. Off-screen parts count as unseen.
    return b=>{
      const x0=Math.max(0,first(b.left)),x1=Math.min(W-1,last(b.right)),y0=Math.max(0,first(b.top)),y1=Math.min(H-1,last(b.bottom));
      if(x1<x0||y1<y0)return {seen:0,inFrame:0};
      const cells=area(b)/(cell*cell);
      return {seen:count(seenT,x0,x1,y0,y1)/cells,inFrame:count(frameT,x0,x1,y0,y1)/cells};
    };
  }

  function layout(desk,featured,board){
    const decor=desk.querySelector(".decor");
    const images=[...decor.querySelectorAll("img:not([hidden])")];
    for(const img of images){
      img.style.removeProperty("--object-fit");
      img.style.removeProperty("--object-x");
      img.style.removeProperty("--object-y");
    }

    // Measure the resting scene in one pass. Apply all placement writes after that.
    const surface=decor.getBoundingClientRect(),frame=resting(board);
    // The map eases into its new place: read its destination from the percentages arrange() set.
    const pct=(el,key,size)=>el.style[key].endsWith("%")?parseFloat(el.style[key])/100*size:null;
    const target=el=>{
      if(!el.classList.contains("map"))return resting(el);
      const w=board.clientWidth,h=board.clientHeight,at=[pct(el,"left",w),pct(el,"top",h),pct(el,"width",w),pct(el,"height",h)];
      return at.includes(null)?resting(el):box(frame.left+board.clientLeft+at[0],frame.top+board.clientTop+at[1],at[2],at[3]);
    };
    const covers=[...document.querySelectorAll(covering)].map(target).filter(b=>area(b)>0);
    const title=board.querySelector(".title");
    const exposure=deskMap(covers,frame);
    const keepClear=title?[resting(title)].map(t=>box(t.left-8,t.top-8,t.right-t.left+16,t.bottom-t.top+16)):[];
    const pieces=images.map(img=>({
      img,rect:img.getBoundingClientRect(),
      x:surface.left+img.offsetLeft,y:surface.top+img.offsetTop,
      flat:flatAccessories.has(img.dataset.object),plant:cornerPlants.has(img.dataset.object)
    })).filter(({rect})=>rect.width>0&&rect.height>0);
    const hero=featured.hidden?null:featured.querySelector("img").getBoundingClientRect();
    const solids=hero?[box(hero.left,hero.top,hero.width,hero.height)]:[],flats=[],placedAll=[];
    // Portrait screens are narrow for their height: objects there shrink with the photographs.
    const fit=Math.min(1,Math.max(.5,.3+.44*innerWidth/innerHeight));
    const diag=Math.hypot(innerWidth,innerHeight);
    const rank=p=>(p.plant?2:p.flat?1:0)*1e9-p.rect.width*p.rect.height;
    for(const p of pieces.sort((a,b)=>rank(a)-rank(b))){
      const {img,rect,x,y,flat,plant}=p;
      const scale=(flat?(plant?.68:.87):.93)*fit;
      const w=rect.width*scale,h=rect.height*scale,cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
      const out=plant?.5:flat?.4:.3, need=plant?.22:flat?.3:.4;
      const rate=(left,top)=>{
        const b=box(left,top,w,h),own=w*h;
        if(solids.some(s=>shared(b,s)>.06*Math.min(own,area(s))))return;
        if(flats.some(s=>shared(b,s)>.2*Math.min(own,area(s))))return;
        if(keepClear.some(s=>shared(b,s)>.03*own))return;
        const {seen,inFrame}=exposure(b);
        if(seen<need)return;
        const crowd=placedAll.reduce((sum,o)=>sum+Math.exp(-Math.hypot((o.left+o.right)/2-left-w/2,(o.top+o.bottom)/2-top-h/2)/(.12*diag)),0);
        return {...b,cost:Math.hypot(left+w/2-cx,top+h/2-cy)/diag+.9*(1-seen)+.5*inFrame+.2*crowd};
      };
      // A coarse sweep of the desk, then a closer look within half a step of the three most promising spots.
      const step=Math.max(24,Math.min(72,Math.min(w,h)/2));
      const coarse=[rate(cx-w/2,cy-h/2)];
      for(let left=-w*out;left<=innerWidth-w*(1-out);left+=step)
        for(let top=-h*out;top<=innerHeight-h*(1-out);top+=step)coarse.push(rate(left,top));
      let best;
      for(const c of coarse.filter(Boolean).sort((a,b)=>a.cost-b.cost).slice(0,3))
        for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
          const left=Math.min(innerWidth-w*(1-out),Math.max(-w*out,c.left+i*step/4));
          const top=Math.min(innerHeight-h*(1-out),Math.max(-h*out,c.top+j*step/4));
          const r=rate(left,top);
          if(r&&(!best||r.cost<best.cost))best=r;
        }
      img.dataset.flat=String(flat);
      img.dataset.placed=String(Boolean(best));
      if(!best)continue;
      (flat?flats:solids).push(best);placedAll.push(best);
      img.style.setProperty("--object-fit",scale);
      img.style.setProperty("--object-x",(best.left-x-(rect.left-x)*scale)+"px");
      img.style.setProperty("--object-y",(best.top-y-(rect.top-y)*scale)+"px");
    }
    // A new desk shows its objects only once they are in place.
    decor.dataset.placed="";
  }
  return {layout,flatProp};
})();
