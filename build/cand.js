const titles=process.argv[2].split('|');
(async()=>{
 const u='https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail|name&pithumbsize=400&redirects=1&format=json&titles='+encodeURIComponent(titles.join('|'));
 const r=await fetch(u,{headers:{'User-Agent':'time-and-place-check/1.0'}});const tx=await r.text();
 let j;try{j=JSON.parse(tx)}catch{console.log(tx.slice(0,200));return}
 for(const p of Object.values(j.query.pages)){console.log(p.title,'|',p.pageimage||'-',p.thumbnail?p.thumbnail.width+'x'+p.thumbnail.height:'',p.thumbnail?p.thumbnail.source:'');}
})();
