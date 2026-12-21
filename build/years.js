const fs=require('fs');const src=fs.readFileSync('wikidata.js','utf8');
const WIKI=new Function(src+';return WIKI')();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const rows=[];for(const t of Object.keys(WIKI)){for(const k in WIKI[t])for(const x of WIKI[t][k])rows.push([t,k,x]);}
 const titles=[...new Set(rows.map(r=>r[2]))],name={};
 for(let i=0;i<titles.length;i+=50){const b=titles.slice(i,i+50);
  const u='https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=name&redirects=1&format=json&titles='+encodeURIComponent(b.join('|'));
  let j;for(let t=0;t<4;t++){const tx=await (await fetch(u,{headers:{'User-Agent':'time-and-place-check/1.0 (personal project)'}})).text();try{j=JSON.parse(tx);break}catch{await sleep(8000)}}
  const al={};[...(j.query.normalized||[]),...(j.query.redirects||[])].forEach(n=>al[n.from]=n.to);const pg={};Object.values(j.query.pages).forEach(p=>pg[p.title]=p);
  b.forEach(t=>{const p=pg[al[al[t]]||al[t]||t];name[t]=p&&p.pageimage||''});await sleep(1500);}
 for(const [per,k,t] of rows){const y=+per.slice(-4);const ys=(name[t].match(/(?<!\d)(1[89]\d\d|20[0-2]\d)(?!\d)/g)||[]).map(Number);
  if(ys.some(v=>v>y+20))console.log(per.padEnd(14),k.padEnd(9),t.padEnd(32),name[t]);}
})();
