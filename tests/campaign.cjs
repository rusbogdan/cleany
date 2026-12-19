// Exercise all tool paths through the normal controls, offline. Synthetic
// events have no browser pointer to capture. The separate device test uses real touch.
const {chromium,webkit}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const portable=process.argv.includes('--export');
 const engine=process.argv.includes('--webkit')?webkit:chromium;
 const browser=await engine.launch();
 try{
  const page=await browser.newPage({offline:true,viewport:{width:812,height:375},locale:'en-US',reducedMotion:'reduce'});
  const faults=[];
  page.on('pageerror',e=>faults.push(e.message));
  page.on('requestfailed',r=>faults.push(r.url().slice(0,100)));
  await page.addInitScript(()=>Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>2}));
  await page.goto(pathToFileURL(portable?'out/Cleany.html':'web/index.html').href);
  await page.waitForSelector('.tool');
  const audit=await page.evaluate(()=>{
    document.querySelector('#scene').setPointerCapture=()=>{};
    const {scenes,tools}=Book;
    const all=new Set(scenes.flatMap(s=>s.kit));
    const unique=set=>new Set(set).size;
    return [scenes.length,unique(scenes.map(s=>s.item||s.bg)),all.size,unique(tools.map(t=>t.name[0])),
      unique(tools.map(t=>ToolFX.sprite(t).toDataURL())),unique(tools.map(t=>t.voice+t.hz))];
  });
  assert.deepEqual(audit,[122,122,48,48,48,48]);
  for(let n=0;n<122;n++){
   const result=await page.evaluate(async n=>{
    const el=s=>document.querySelector(s),tap=s=>el(s).click();
    const {world,name,kit,item}=Book.scenes[n];
    if(!el('#shade').hidden)tap('#close');
    tap('#home');
    if(el('.arrows'))tap('.bookbar .primary');
    if(world>=0)tap('[data-world="'+world+'"]');
    tap('[data-job="'+n+'"]');
    for(let i=0;i<1000&&el('#play').hidden;i++)await new Promise(r=>setTimeout(r,5));
    if(el('#play').hidden||el('#title').textContent!==name[0])throw Error('load failed '+n);
    const stage=el('#scene'),r=stage.getBoundingClientRect();
    const send=(type,x,y)=>stage.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:51,
      clientX:r.x+r.width*x/1536,clientY:r.y+r.height*y/1024,button:0}));
    const levels=[];
    for(const [i,t] of kit.entries()){
      const btn=el('#tray').children[i];
      if(btn.title!==Book.tools[t].name[0])throw Error('Wrong tool '+n);
      btn.click();
      send('pointerdown',115,184);
      for(let y=180,j=0;y<=850;y+=80,j++){
        send('pointermove',j%2?1482:54,y);
        send('pointermove',j%2?54:1482,y);
      }
      send('pointerup',100,760);
      if(!btn.classList.contains('done'))throw Error('tool '+i+' unfinished at '+n);
      levels.push(parseInt(el('#percent').textContent));
    }
    const save=JSON.parse(localStorage['cleany-v1']).saves[n];
    if(!save.star||save.percent!==100||el('#layers canvas:not([hidden])'))throw Error('unclean '+n);
    return levels;
   },n);
   assert.equal(result[3],100);
   for(let i=1;i<4;i++)assert(result[i]>result[i-1],'Missing stage in '+n);
   if(n%10===1)console.log(engine.name(),n+1,'jobs complete');
  }
  await page.reload();await page.waitForSelector('#shade:not([hidden])');
  const stars=await page.evaluate(()=>JSON.parse(localStorage['cleany-v1']).saves.filter(s=>s.star).length);
  assert.equal(stars,122);
  assert.deepEqual(faults,[]);
  console.log({stars,audit,portable});
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
