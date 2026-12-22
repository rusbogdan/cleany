const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {pathToFileURL}=require('node:url');
// CSS pixels, in both orientations. Include the transitions between layouts.
const sizes=[[280,653],[320,480],[320,568],[360,640],[360,720],[360,800],[375,667],
  [375,812],[390,844],[393,852],[412,915],[430,932],[480,800],[540,960],[600,1024],
  [768,1024],[800,1280],[820,1180],[912,1368],[1024,1280],[1024,1366],[320,320],
  [360,410],[440,460],[540,540],[720,720],[717,835],[673,841],[853,1024],
  [720,1280],[1080,1920],[1080,2520],[900,1440],[720,2560],[1080,2400]];
const views=sizes.flatMap(([w,h])=>w===h?[[w,h]]:[[w,h],[h,w]]);
const entry=pathToFileURL(process.argv[2]||'web/index.html').href;

async function check(engine,dpr){
  const browser=await engine.launch();
  try{
    const p=await browser.newPage({deviceScaleFactor:dpr,hasTouch:true,offline:true,
      locale:dpr===1?'en-US':'ro-RO',reducedMotion:'reduce'});
    const faults=[];
    p.on('pageerror',err=>faults.push(err.message));
    await p.goto(entry);
    await p.evaluate(()=>document.fonts.ready);
    await p.waitForSelector('.tool');
    // Prove the protected frame encloses every active cell, including irregular
    // object masks. Saved progress can only remove cells from this union.
    await p.evaluate(()=>{
      for(const [n] of Book.scenes.entries())for(const patch of Placement.layout(n)){
        const bits=atob(patch.mask);
        let k=0;
        for(let j=0;j<patch.height;j+=12)for(let i=0;i<patch.width;i+=12,k++){
          if(!(bits.charCodeAt(k>>3)&(1<<(k%8))))continue;
          const x=patch.x+i,y=patch.y+j;
          if(patch.silhouette&&!Placement.onSurface(patch.silhouette,x+6,y+6))continue;
          if(x<0||x+12>1536||y<120||y+12>870)throw Error('Target outside frame '+[n,x,y]);
        }
      }
    });
    if(dpr===3)await p.addStyleTag({content:'@media(orientation:portrait){#play{inset:47px 0 34px}} @media(orientation:landscape){#play{inset:0 44px 21px}}'});
    for(const job of [0,2,4]){
      if(job){
        await p.evaluate(n=>{
          const tap=s=>document.querySelector(s).click();
          tap('#home');
          if(document.querySelector('.arrows'))tap('.bookbar .primary');
          tap('[data-world="'+Book.scenes[n].world+'"]');
          tap('[data-job="'+n+'"]');
        },job);
        await p.waitForSelector('#play:not([hidden])');
      }
      // Exercise live rotation, split view and cutouts without restarting.
      const matrix=dpr===3?[[390,844],[844,390],[360,800],[800,360],[412,915],[915,412]]:views;
      for(const [width,height] of matrix){
        await p.setViewportSize({width,height});
        const errors=await p.evaluate(async()=>{
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
          const errors=[];
          const rect=s=>document.querySelector(s).getBoundingClientRect();
          function inside(box,outer){
            return box.left>=outer.left-.2&&box.right<=outer.right+.2&&box.top>=outer.top-.2&&box.bottom<=outer.bottom+.2;
          }
          function overlap(a,b){
            return Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.5&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>.5;
          }
          const screenBox={left:0,top:0,right:innerWidth,bottom:innerHeight};
          function controls(selector,area,limit=screenBox){
            const seen=[];
            for(const el of document.querySelectorAll(selector)){
              const box=el.getBoundingClientRect(),key=el.id||el.className;
              if(!box.width||!box.height){errors.push(key+' empty');continue}
              if(!inside(box,limit)||overlap(area,box))errors.push(key+' outside or occluding artwork');
              if(el.matches('button')&&!el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)))errors.push(key+' blocked');
              for(const [name,other] of seen)if(overlap(box,other))errors.push(key+' overlaps '+name);
              seen.push([key,box]);
            }
          }
          const play=rect('#play'),scene=rect('#scene');
          const area={left:scene.left,right:scene.right,top:scene.y+scene.height*120/1024,bottom:scene.y+scene.height*870/1024};
          if(!inside(area,play)||!inside(area,screenBox))errors.push('targets clipped');
          if(Math.abs(scene.width-1.5*scene.height)>.05)errors.push('distortion');
          for(const id of ['#room','#effects','#layers']){
            const box=rect(id);
            if(!inside(box,scene)||!inside(scene,box))errors.push(id+' drift');
          }
          if(!document.querySelector('#bench').hidden){
            const box=rect('#object');
            if(!inside(box,area)||Math.abs(box.width-box.height)>.1)errors.push('object');
          }
          if(!document.querySelector('#friend').hidden&&!inside(rect('#friend'),area))errors.push('companion');
          controls('#play button,#meter,#task,#title span',area,play);
          return errors;
        });
        if(errors.length)faults.push([job,width,height,...errors]);
      }
    }
    assert.deepEqual(faults.slice(0,12),[]);
    console.log('PASS',engine.name(),'DPR',dpr,dpr===3?6:views.length,'viewports per case');
  }finally{await browser.close()}
}
(async()=>{
  await check(chromium,1);
  if(process.env.CHROMIUM_ONLY!=='1')await check(webkit,2);
  await check(chromium,3);
})().catch(err=>{console.error(err);process.exitCode=1});
