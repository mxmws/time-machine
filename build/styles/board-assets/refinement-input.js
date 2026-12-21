// Keep model inputs small and use original caption data only for context.
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const base=__dirname;
const items=require("../../../styles/board-assets/first-1614/manifest.json");
const history=new Map(require("./catalog.json").map(board=>[board.id,board]));
const styled=require("./styled.json");
const shared=vm.runInNewContext(fs.readFileSync(path.resolve(base,"../../../styles/voyage/objects.js"),"utf8")+";VoyageObjects;");
const names={
  amber:"Loop of amber beads",jade:"Loop of jade beads",astronomy:"Large leather astronomical manuscript",
  blueCollar:"Wide Egyptian bead collar",blueLotus:"One blue lotus bloom",lotusBud:"One white lotus bloom",
  bossa:"12-inch vinyl record",lp:"12-inch vinyl record",pinkLp:"12-inch vinyl record",
  blossom:"Single decorative flowering stem",ivy:"Trailing ivy branch",jasmine:"Trailing jasmine stem",
  laurel:"Laurel sprig",gum:"Eucalyptus sprig",nile:"Leafy Nile foliage sprig",sakura:"Flowering cherry branch",
  tropical:"Tropical leafy flower stem",basket:"Round shallow woven basket",goldBowl:"Round woven bowl",
  watch:"Pocket watch with short chain partly laid out",letter:"One unfolded letter sheet",tablet:"Roman wax tablet",
  shell:"Cluster of small cowrie shells",shades:"Pair of sunglasses",phone:"Modern smartphone",
  orange:"Short glass with orange juice",tea:"Teacup on saucer",flatWhite:"Coffee cup on saucer",
  terracotta:"Round terracotta dinner plate",tealBowl:"Round glazed dinner plate",
  tape:"Audio compact cassette",pen:"Fountain pen",brush:"Ink brush",reed:"Reed pen",stylus:"Bronze writing stylus"
};
const size=items.map(({id,name,year})=>[id,[name,year]]);
for(const key of Object.keys(shared))size.push(["shared/"+key,[names[key]||key.replace(/([a-z])([A-Z])/g,"$1 $2"),""]]);
const style=items.map(({id,place,alias,year,title,name})=>{
  const accent=history.get(id)?.accent||"";
  return [id,[alias||place,place,year,title,name,styled[id]||"",accent]];
});
const cities=[...new Set(items.map(item=>item.place))].map(place=>{
  const matching=items.filter(item=>item.place===place);
  const hints=matching.filter((_,index)=>index%Math.max(1,Math.floor(matching.length/4))===0).slice(0,5).map(b=>b.title);
  return [place,[place,...hints]];
});
for(const [kind,rows] of Object.entries({size,style,cities})){
  fs.writeFileSync(path.join(base,"refinement-"+kind+"-input.json"),JSON.stringify(rows)+"\n");
  console.log(kind,rows.length);
}
