// The original sign and map treatments live in base.css. Reuse those rules
// with scope and specificity that survive the later tabletop styles.
const fs=require("node:fs");
const path=require("node:path");

function writeLegacyUI(styles){
  const source=fs.readFileSync(path.join(styles,"base.css"),"utf8");
  const rules=[...source.matchAll(/^[ \t]*(\.(?:tt-|th-|map\.mg-)[^{}\r\n]+)\{([^{}]+)\}/gm)];
  const scoped=prefix=>rules.filter(([,selector])=>selector.startsWith(prefix)).map(([,selector,body])=>{
    const selectors=selector.split(",").map(part=>{
      const s=part.trim();
      return s.startsWith(".map")?":root[data-historic] .board "+s:":root[data-historic] #navs .nav"+s;
    });
    return selectors.join(",\n")+" {"+body.trim()+"}";
  }).join("\n");
  const output=["/* Original Time Machine sign and map treatments, scoped to the desks. */",
    scoped(".tt-"),scoped(".th-"),scoped(".map.mg-"),
    [...source.matchAll(/^[ \t]*(\.sk-[\w-]+)\s*\{[^{}]*?--pgimg:\s*([^;\n}]+)/gm)]
      .map(([,selector,value])=>`.setting${selector} { --old-patina:${value.trim()} }`).join("\n"),
    [...source.matchAll(/^[ \t]*(\.ct-[\w-]+)\s*\{\s*--motif:\s*(url\("[^"\n]*"\))/gm)]
      .map(([,selector,value])=>`.setting${selector} { --old-city-cloth:${value} }`).join("\n")
  ].join("\n\n");
  fs.writeFileSync(path.join(styles,"board-assets/historic-original.css"),output+"\n");
}
module.exports={writeLegacyUI};
