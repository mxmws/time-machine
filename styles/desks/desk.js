// Material is chosen by the visitor. The inks and angle of light follow the city and decade.
const Desk = (() => {
  const root=document.documentElement, room=document.querySelector(".scenery");
  const start=root.dataset.desk, tabs=[...document.querySelectorAll(".swatch")];
  const surfaces=new Map();
  // ink, light, position of light. All three desks use the same local variations.
  const places={
    Paris:["#345952","#ffe2a5",32],
    London:["#474d5c","#d0e6ea",16],
    Berlin:["#375165","#c5d9de",65],
    Madrid:["#864128","#ffbb78",48],
    Rome:["#694536","#ffcd8b",72]
  };
  function material(id) {
    if(!surfaces.has(id)) {
      const surface=document.createElement("div");
      surface.className="surface "+id;
      const grain=deskMaterial(id);
      if(id==="walnut") surface.append(grain);
      else surface.style.backgroundImage="url("+grain.toDataURL()+")";
      surface.insertAdjacentHTML("beforeend",'<div class="light"></div>'+deskObjects(id));
      surfaces.set(id,surface);
    }
    room.replaceChildren(surfaces.get(id));
    root.dataset.desk=id;
    for(const a of tabs) {
      if(a.dataset.material===id) a.setAttribute("aria-current","true");
      else a.removeAttribute("aria-current");
    }
  }
  function enter(p) {
    const [ink,light,position]=places[p.place], t=(p.y-1910)/20;
    root.style.setProperty("--local-ink",ink);
    root.style.setProperty("--local-light",light);
    root.style.setProperty("--window-x", (position+t*18)+"%");
    root.style.setProperty("--fade",(12-t*12)+"%");
    root.style.setProperty("--round", (1-t)*.65+.14+"em");
    root.dataset.year=p.y;
    for(const a of tabs) a.href=a.dataset.material+".html?lang="+LNG+"#"+slug(p);
    document.title+=" · "+tabs.find(a=>a.hasAttribute("aria-current")).ariaLabel;
  }
  const suffix=() => start===root.dataset.desk ? "" : "~"+root.dataset.desk;
  function address(p) {
    history.replaceState(null,"","#"+slug(p)+suffix());
  }
  function change(id) {
    if(!current || busy || root.dataset.desk===id) return;
    const swap=()=>{
      material(id);
      // Refit the type and the map without taking the photos off the table.
      document.title=document.title.split(" · ")[0]+" · "+tabs.find(a=>a.hasAttribute("aria-current")).ariaLabel;
      updateChrome(current);
      fitTitle();
      arrange();
      document.fonts.ready.then(()=>{ placeSigns(); fitTitle(); arrange(); });
    };
    if (document.startViewTransition && !calm.matches) document.startViewTransition(swap);
    else swap();
  }
  tabs.forEach(a=>a.addEventListener("click", e=>{
    if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey) return;
    e.preventDefault(); change(a.dataset.material);
  }));
  document.addEventListener("keydown",e=>{
    if(e.altKey||e.shiftKey||e.metaKey||e.ctrlKey||e.repeat||e.target.closest("select")||document.querySelector(".lb.on")) return;
    if(/^[123]$/.test(e.key)) change(tabs[Number(e.key)-1].dataset.material);
  });
  const selected=location.hash.split("~")[1];
  material(tabs.some(t=>t.dataset.material===selected) ? selected : start);
  return {enter,suffix,address};
})();
