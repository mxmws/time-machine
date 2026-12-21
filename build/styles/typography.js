// Use the original CDP font checks with a local Playwright installation.
const fs=require('node:fs'),path=require('node:path');
const {local,base}=require('./layout.js');
const original=fs.readFileSync(path.join(__dirname,'../v2/layout/fontcheck.js'),'utf8');
async function run(){
  for (const scene of ['sunroom','nocturne','pinewood']) {
    console.log(scene);
    let code=original.replace('playwright','playwright')
      .replace(/await ctx.route[\s\S]*?const page =/, 'await local(ctx); const page =')
      .replace('http://127.0.0.1:8765/?', base+'styles/'+scene+'.html?')
      .replace('(async () => {','return (async () => {')
      .replace("await br.close();","await br.close(); if (fails.length) process.exitCode = 1;");
    if(!process.argv.includes('--full'))code=code.replace('return Object.values(by);', 'return ["berlin-1920s","shanghai-1930s","cairo-1920s","tokyo-1920s","dhaka-1910s"];');
    await new Function('local','require',code)(local,require);
  }
}
run().catch(e=>{ console.error(e);process.exit(1) });
