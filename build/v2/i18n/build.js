const fs=require('fs');const L=['zh','hi','es','fr','ar','bn','pt','ru','ur'];
const src=require('./to-translate.json');
const parse=f=>{const o={};for(const line of fs.readFileSync(f,'utf8').split(/\r?\n/)){if(!line.trim())continue;const p=line.split('|');if(p.length!==10)console.log('BAD',f,line);const v={};L.forEach((l,i)=>v[l]=p[i+1].trim());o[p[0]]=v;}return o;};
const T={};for(const f of ['c1','c2','c3','c4','c5','c6'])Object.assign(T,parse(f+'.txt'));
const C=parse('c7.txt');
const titles={},cities={};
for(const k of Object.keys(src.titles)){if(!T[k])console.log('MISSING',k);else titles[k]=T[k];}
for(const k of Object.keys(T))if(!src.titles[k])console.log('EXTRA',k);
for(const k of src.cities){if(!C[k])console.log('MISSING CITY',k);else cities[k]=C[k];}
fs.writeFileSync('titles.json',JSON.stringify({titles,cities},null,1));
