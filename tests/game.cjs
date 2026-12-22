const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const runExport=process.argv.includes('--export');
const pageURL=pathToFileURL(runExport?'out/Cleany.html':'web/index.html').href;
fs.mkdirSync('out',{recursive:true});

async function play(engine,small){
  const browser=await engine.launch();
  try{
    const p=await browser.newPage({viewport:small?{width:742,height:348}:{width:1152,height:720},hasTouch:true,locale:'en-US',offline:true});
    const errors=[];
    p.on('pageerror',err=>errors.push(err.message));
    p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
    if(small)await p.addInitScript(()=>Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>2}));
    await p.goto(pageURL);
    await p.locator('.tool').first().waitFor({timeout:5000});
    const percent=async()=>{
      await p.waitForSelector('#play:not([hidden])');
      return parseInt(await p.textContent('#percent'));
    };
    const photo=async name=>p.screenshot({path:'out/'+engine.name()+'-'+name+'.jpg',quality:90});
    const active=()=>p.locator('.tool[aria-pressed=true]').getAttribute('title');
    const tool=i=>p.locator('.tool').nth(i);
    const pos=async(x,y)=>{
      const r=await p.locator('#scene').boundingBox();
      return [r.x+x*r.width/1536,r.y+y*r.height/1024];
    };
    assert.equal(await percent(),0);
    await p.touchscreen.tap(...await pos(796,563));
    assert.equal(await percent(),0,'wrong tool');
    await p.tap('#hint');
    await p.touchscreen.tap(...await pos(476,570));
    const first=await percent();
    assert(first>0,'dust removal');
    await tool(2).tap();
    assert.equal(await active(),'Bubble potion','blocked scrubbing');
    const box=await tool(1).boundingBox();
    await p.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await p.mouse.down();
    await p.mouse.move(...await pos(1264,507),{steps:8});
    await p.mouse.up();
    const foamed=await percent();
    assert(foamed>first,'drag from tray');
    await p.reload();
    await p.locator('.tool').first().waitFor();
    assert.equal(await percent(),foamed,'restored wet patches');
    await p.tap('#home');await photo('rooms');
    await p.locator('.card').last().tap();
    assert.equal(await percent(),0);
    await p.tap('#home');await p.locator('.card').first().tap();
    assert.equal(await percent(),foamed);
    await p.tap('#tune');
    assert.equal(await p.getAttribute('#tune','aria-pressed'),'false');
    await p.tap('#settings');
    await p.locator('.row button').nth(1).tap();await p.locator('.row button').last().tap();
    assert.equal(await p.getAttribute('html','lang'),'ro');
    await photo('settings');await p.locator('.row button').last().tap();
    await p.locator('.row button').nth(1).tap();await p.tap('#close');await p.tap('#tune');

    // Keep input on the visible board, including on extra-wide phones.
    async function clean(i){
      if(await tool(i).evaluate(b=>b.classList.contains('done')))return;
      await tool(i).tap();
      for(const y of [195,292,389,486,583,680,763]){
        if(await tool(i).evaluate(b=>b.classList.contains('done')))break;
        const [x0,yy]=await pos(65,y),[x1]=await pos(1480,y);
        await p.mouse.move(x0,yy);await p.mouse.down();
        await p.mouse.move(x1,yy,{steps:6});await p.mouse.up();
      }
      await p.waitForTimeout(380);
      assert(await tool(i).evaluate(b=>b.classList.contains('done')),'unfinished tool '+i+' at '+await percent());
    }
    for(let n=0;n<2;n++){
      for(let i=0;i<4;i++){
        const before=await percent();
        await clean(i);
        const after=await percent();
        console.log(engine.name(),{n,i,before,after});
        assert(after>before);
        if(i===1)await photo('foam'+n);
      }
      assert.equal(await percent(),100);
      assert.equal(await p.locator('#layers canvas:visible').count(),0);
      await photo('clean'+n);
      await p.waitForSelector('#shade:not([hidden])',{timeout:3500});
      if(!n)await p.locator('#content .primary').tap();
    }
    await p.locator('#content button').first().tap();
    assert.equal(await percent(),0);
    await p.setViewportSize({width:320,height:568});
    await p.tap('#settings');await p.tap('#content .pair button');await p.tap('#content .primary');
    assert.equal(await percent(),0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
(async()=>{await play(chromium,false);if(process.env.CHROMIUM_ONLY!=='1')await play(webkit,true)})().catch(err=>{console.error(err);process.exitCode=1});
