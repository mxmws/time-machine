const fs=require('fs');
const titles=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').flatMap(l=>l.split('|'));
(async()=>{
 const missing=[];
 for(let i=0;i<titles.length;i+=50){
  const b=titles.slice(i,i+50);
  const u='https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=600&redirects=1&format=json&titles='+encodeURIComponent(b.join('|'));
  const j=await (await fetch(u,{headers:{'User-Agent':'time-and-place-check/1.0'}})).json();
  const norm={};(j.query.normalized||[]).forEach(n=>norm[n.from]=n.to);(j.query.redirects||[]).forEach(n=>norm[n.from]=n.to);
  const pages={};Object.values(j.query.pages).forEach(p=>pages[p.title]=p);
  for(const t of b){let k=norm[t]||t;k=norm[k]||k;const p=pages[k];if(!p||p.missing!==undefined||!p.thumbnail)missing.push(t+(p&&p.missing!==undefined?'  [NO PAGE]':p?'  [no image]':'  [?]'));}
 }
 console.log(titles.length,'titles;',missing.length,'missing');console.log(missing.join('\n'));
})();
