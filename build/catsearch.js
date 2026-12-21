const sleep=ms=>new Promise(r=>setTimeout(r,ms));const UA={headers:{'User-Agent':'time-and-place-check/1.0 (personal project)'}};
(async()=>{for(const q of process.argv.slice(2)){
 const u='https://commons.wikimedia.org/w/api.php?format=json&action=query&list=search&srnamespace=14&srlimit=8&srsearch='+encodeURIComponent(q);
 const t=await (await fetch(u,UA)).text();let j;try{j=JSON.parse(t)}catch{console.log(q,'ERR');await sleep(8000);continue}
 console.log('## '+q+' :: '+j.query.search.map(s=>s.title.replace('Category:','')).join(' | '));await sleep(2000);}})();
