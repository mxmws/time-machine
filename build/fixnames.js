// restore full file names for pools whose labels were truncated, by matching against the category listing
const fs=require('fs');const UA={headers:{'User-Agent':'time-and-place-build/1.0 (personal project)'}};
(async()=>{for(const [d,cat] of [['c-ba-1900','1900 in Buenos Aires'],['c-cairo-1900','1900 in Cairo']]){
 const j=await (await fetch('https://commons.wikimedia.org/w/api.php?format=json&action=query&list=categorymembers&cmtype=file&cmlimit=200&cmtitle='+encodeURIComponent('Category:'+cat),UA)).json();
 const names=j.query.categorymembers.map(m=>m.title);
 const L=JSON.parse(fs.readFileSync(d+'/list.json'));
 L.forEach(x=>{const pre=x[1].replace(/^\d+ /,'');const hit=names.find(n=>n.slice(5,42)===pre);x[1]=hit||('?'+pre)});
 fs.writeFileSync(d+'/list.json',JSON.stringify(L));console.log(d,L.filter(x=>x[1][0]=='?').length,'unmatched');}})();
