const fs=require('fs');const src=fs.readFileSync(process.argv[2],'utf8');
const WIKI=new Function(src+';return WIKI')();
const titles=[...new Set(Object.values(WIKI).flatMap(o=>Object.values(o).flat()))];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const bad=[],nonfree=[];
 for(let i=0;i<titles.length;i+=50){const b=titles.slice(i,i+50);
  const u='https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail|name&pithumbsize=600&redirects=1&format=json&titles='+encodeURIComponent(b.join('|'));
  let j;for(let t=0;t<4;t++){const tx=await (await fetch(u,{headers:{'User-Agent':'time-and-place-check/1.0 (personal project)'}})).text();try{j=JSON.parse(tx);break}catch{await sleep(8000)}}
  const al={};[...(j.query.normalized||[]),...(j.query.redirects||[])].forEach(n=>al[n.from]=n.to);
  const pg={};Object.values(j.query.pages).forEach(p=>pg[p.title]=p);
  for(const t of b){const p=pg[al[al[t]]||al[t]||t];
   if(!p||p.missing!==undefined)bad.push(t+' [NO PAGE]');else if(!p.thumbnail)bad.push(t+' [no image]');else if(p.thumbnail.source.includes('/wikipedia/en/'))nonfree.push(t);}
  await sleep(1500);}
 console.log(titles.length+' titles');console.log('BAD:\n'+bad.join('\n'));console.log('LOCAL/NONFREE:\n'+nonfree.join('\n'));})();
