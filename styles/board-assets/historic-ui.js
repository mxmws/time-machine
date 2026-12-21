// Tie the room and the instrument to the board without changing the route or photos.
const HistoricUI=(()=>{
  // Curated finishes extend the original city signs where the original used an era default.
  const keyFinishes={
    "cairo-2500-bc":"faience","rome-100":"marble","baghdad-800":"bistre",
    "timbuktu-1350":"leather","mexico-city-1500":"codex","tokyo-1700":"woodblock",
    "kyoto-1700":"woodblock","cairo-1910s":"copper-enamel","paris-1900s":"metro-iron",
    "paris-1920s":"lacquer","paris-1940s":"letterpress","paris-1960s":"screenprint",
    "london-1920s":"blue-enamel","berlin-1920s":"modernist","berlin-1930s":"rail-enamel",
    "milan-1910s":"typeset","milan-1940s":"letterpress","baghdad-1950s":"jade-enamel",
    "tokyo-1930s":"ink-enamel","rio-de-janeiro-1960s":"rio-print",
    "new-york-1980s":"led","cape-town-2000s":"translucent","singapore-2000s":"wayfinding"
  };
  const fullMotif=new Set([
    "paris-1900s","paris-1920s","paris-1960s","london-1900s","london-1920s","london-1960s",
    "new-york-1900s","new-york-1960s","berlin-1900s","berlin-1920s","berlin-1960s",
    "vienna-1900s","vienna-1920s","vienna-1960s","tokyo-1900s","tokyo-1920s","tokyo-1960s",
    "buenos-aires-1900s","buenos-aires-1920s","buenos-aires-1960s","cairo-1900s"
  ]);
  const kinds={
    egypt:"faience",classical:"marble",byzantine:"mosaic",medieval:"vellum",
    renaissance:"typecase",baroque:"engraved",georgian:"ledger",victorian:"lettered",
    "1900s":"enamel","1910s":"typeset","1920s":"lacquer","1930s":"rail-enamel",
    "1940s":"letterpress","1950s":"jade-enamel","1960s":"screenprint","1970s":"split-flap",
    "1980s":"led","1990s":"lcd","2000s":"translucent","2010s":"vector","2020s":"flat"
  };
  function finish(p){
    const local=keyFinishes[slug(p)];
    if(local)return local;
    if(p.y<1800){
      const country=COUNTRY[p.place];
      if(["JP","CN","KR","TW"].includes(country))return "woodblock";
      if(["IQ","IR","SY","TR","UZ","AE","OM"].includes(country))return "bistre";
      if(["IN","BD","LK","PK","NP"].includes(country))return "rubric";
      if(p.place==="Cusco"&&p.y<1550)return "woven-band";
    }
    return kinds[p.theme]||"flat";
  }

  function chrome(p,board){
    const type=finish(p);
    document.documentElement.dataset.historic=type;
    board.dataset.finish=type;
  }

  function table(p,node){
    node.dataset.finish=finish(p);
    node.classList.add("sk-"+p.theme,"ct-"+citySlug(p.place));
    const material=node.querySelector(".material");
    const finishLayer=document.createElement("div");
    finishLayer.className="historic-finish";
    finishLayer.setAttribute("aria-hidden","true");
    if(fullMotif.has(slug(p)))finishLayer.innerHTML=motif(p);
    material.append(finishLayer);
  }
  return {chrome,table};
})();
