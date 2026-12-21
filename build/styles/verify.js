// Compare every board and every localized caption and link with the source,
// then exercise the browser UI including the controls shared by all previews.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {base,local}=require('./layout.js');
const root=path.resolve(__dirname,'../..');
const scenes=['sunroom','nocturne','pinewood'];
async function snapshot(page) {
  return page.evaluate(async () => {
    const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data))))).join('');
    const slots=PERIODS.flatMap(p=>Object.values(p.slots).flat());
    const all={boards:PERIODS.length,slots:slots.length,places:HAS_BOARD.size,
      inventory:await hash([PERIODS,CITIES,LOCAL,LAND,TZ,UI,UI2,SELF])};
    for (LNG of Object.keys(LANGS)) {
      await loadCaps(LNG);
      if (!CAPS[LNG].w) throw new Error('Missing captions '+LNG);
      all[LNG]=await hash([PERIODS.map(p=>[cityName(p.place),titleOf(p),yearLabel(p)]), slots.map(s=>[caption(s),sourceUrl(s)])]);
    }
    return all;
  });
}
async function ready(page) {
  await page.waitForFunction(()=>!!document.querySelector('.pile') && current && !busy);
  await page.evaluate(()=>document.fonts.ready);
}
async function moved(page,slugWanted) {
  await page.waitForFunction(s=>!busy && slug(current)===s,slugWanted);
}
async function run(){
 const browser=await chromium.launch();
 const errors=[];
 try {
  const ctx=await browser.newContext({viewport:{width:1440,height:900},timezoneId:'Europe/Berlin'});
  await local(ctx);
  const page=await ctx.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/time-and-place.html*',route=>route.fulfill({path:path.join(root,'time-and-place.html')}));
  await page.goto(base+'time-and-place.html?lang=en#berlin-1920s');
  await ready(page);
  const source=await snapshot(page);
  console.log('Original',source.boards,'boards,',source.places,'cities,',source.slots,'picture slots.');
  for(const name of scenes){
    const url=base+'styles/'+name+'.html?lang=en#berlin-1920s';
    await page.goto(url); await ready(page);
    assert.deepEqual(await snapshot(page),source);
    console.log(name, 'all localized titles, picture captions, sources and board data identical');
    await page.goto(url); await ready(page);
    await page.locator('#later').click(); await moved(page,'berlin-1930s');
    await page.locator('#earlier').click(); await moved(page,'berlin-1920s');
    await page.keyboard.press('ArrowDown'); await moved(page,'berlin-1910s');
    await page.locator('#dial').hover(); await page.mouse.wheel(0,-95); await moved(page,'berlin-1920s');
    const next=await page.locator('.nav.nw').getAttribute('href');
    await page.locator('.nav.nw').click(); await moved(page,next.slice(1));
    await page.locator('.nav[href="#berlin-1920s"]').click(); await moved(page,'berlin-1920s');
    await page.waitForFunction(()=>!$map.classList.contains('moving'));
    const target=page.locator('.cm[data-c="Paris"] .dot');
    await target.click({force:true}); await moved(page,'paris-1920s');
    await page.selectOption('#langsel','fr');
    await page.waitForFunction(()=>document.documentElement.lang==='fr' && document.querySelector('#credits').textContent===UI2.fr[0]);
    const pc=page.locator('.pile[data-slot="people"] .piece').first();
    await pc.hover(); await page.waitForTimeout(470);
    const want=await pc.evaluate(el=>sourceUrl(current.slots[el.dataset.slot][el.dataset.i]));
    assert.equal(await pc.evaluate(el=>getComputedStyle(el,'::after').opacity),'1');
    const testOpen=async action=>{
      const nav=ctx.waitForEvent('request',{predicate:r=>r.isNavigationRequest()&&!r.url().startsWith(base),timeout:4000});
      await action();
      assert.equal((await nav).url(),want);
      for(const tab of ctx.pages()) if(tab!==page)await tab.close();
    };
    await testOpen(()=>pc.click());
    await testOpen(()=>pc.press('Enter'));
    const newScene=scenes[(scenes.indexOf(name)+1)%3];
    await page.locator('.scene[data-name="'+newScene+'"]').click(); await ready(page);
    assert.equal(page.url(),base+'styles/'+newScene+'.html?lang=fr#paris-1920s');
    assert.equal(await page.evaluate(()=>LNG),'fr');
    console.log(name,'year controls, wheel, arrows, city + return, map dot, language, picture click + Enter and scene switch passed');
  }
  await ctx.close();
  const touch=await browser.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await local(touch);
  const phone=await touch.newPage();
  phone.on('pageerror',e=>errors.push(e.message));
  phone.setDefaultTimeout(6000);
  for (const name of scenes){
    await phone.goto(base+'styles/'+name+'.html?lang=de#paris-1920s'); await ready(phone);
    await phone.locator('#later').tap(); await moved(phone,'paris-1930s');
    const pc=phone.locator('.piece').first();
    await pc.tap(); assert.equal(await phone.locator('.pile.open').count(),1);
    const opened=touch.waitForEvent('request',{predicate:r=>r.isNavigationRequest()&&!r.url().startsWith(base),timeout:4000});
    await pc.tap(); assert.equal((await opened).url(),await pc.evaluate(el=>sourceUrl(current.slots[el.dataset.slot][el.dataset.i])));
    for(const tab of touch.pages()) if(tab!==phone)await tab.close();
    await phone.setViewportSize({width:390,height:844}); await phone.waitForTimeout(200);
    await phone.locator('#earlier').tap(); await moved(phone,'paris-1920s');
    await phone.locator('.nav.sw').tap();
    await phone.waitForFunction(()=>current.place!=='Paris' && !$map.classList.contains('moving'));
    await phone.setViewportSize({width:820,height:1180}); await phone.waitForTimeout(200);
    console.log(name,'touch taps, resize and reduced motion passed');
  }
  await touch.close();
  assert.deepEqual(errors,[]);
  console.log('PASS');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exit(1)});
