const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{for(const q of process.argv.slice(2)){
 const u='https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=8&format=json&srsearch='+encodeURIComponent(q);
 const t=await (await fetch(u,{headers:{'User-Agent':'time-and-place-check/1.0 (personal project)'}})).text();
 try{const j=JSON.parse(t);console.log('## '+q);j.query.search.forEach(s=>console.log('  '+s.title));}catch{console.log('## '+q+' ERR '+t.slice(0,80))}
 await sleep(2500);}})();
