// node findany.js q.txt out.json : id|q1;q2 -> up to 3 image results per query (no year filter, reviewed by eye)
const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const UA={headers:{'User-Agent':'time-and-place-check/1.0 (personal project)'}};
const BAD=/(stamp|briefmarke|coin|map|plan|karte|logo|signature|poster|\.pdf|\.djvu|\.svg|\.tif|diagram|banknote)/i;
const lines=fs.readFileSync(process.argv[2],'utf8').split('\n').map(l=>l.trim()).filter(Boolean);const out={};
(async()=>{for(const line of lines){const[id,qs]=line.split('|');const picks=[];
 for(const q of qs.split(';')){const u='https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=20&format=json&srsearch='+encodeURIComponent(q);
  let j;for(let t=0;t<4;t++){const tx=await(await fetch(u,UA)).text();try{j=JSON.parse(tx);break}catch{await sleep(12000)}}
  let n=0;for(const t of(j&&j.query?j.query.search:[]).map(s=>s.title)){if(!/\.(jpe?g|png)$/i.test(t)||BAD.test(t)||picks.includes(t))continue;picks.push(t);if(++n>=(+process.env.PER||3))break}
  await sleep(1500)}
 out[id]=picks;fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1))}
 const L=[];let n=0;fs.mkdirSync(process.env.OUT||'bld2',{recursive:true});for(const k in out)out[k].forEach(f=>L.push([(process.env.OUT||'bld2')+'/'+String(n++).padStart(3,'0')+'.jpg',n-1+' '+k+': '+f.slice(5,30),f]));
 fs.writeFileSync((process.env.OUT||'bld2')+'/list.json',JSON.stringify(L));console.log(L.length)})();
