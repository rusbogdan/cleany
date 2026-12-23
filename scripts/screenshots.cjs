// Browser review set only. Use the same scenes when capturing signed builds.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const listings=require('../store/listings.json');
const profiles={phone:[640,360,3],tablet7:[960,540,2],tablet10:[1280,720,2],
  iphone:[956,440,3],ipad:[1376,1032,2]};
async function capture(){
 const browser=await chromium.launch();
 try{
  for(const [profile,[width,height,deviceScaleFactor]] of Object.entries(profiles)){
   if(process.argv[2] && process.argv[2]!==profile)continue;
   const p=await browser.newPage({viewport:{width,height},deviceScaleFactor,locale:'en-US',
     reducedMotion:'reduce',isMobile:true,hasTouch:true,offline:true});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(pathToFileURL('out/mobile/index.html').href);
   await p.evaluate(()=>document.fonts.ready);
   for(const [index,scene] of scenes.entries()){
     await p.evaluate(()=>Language.select('en'));
     await play(p,scene,index);
     await p.waitForTimeout(500);
     for(const locale of Object.keys(listings)){
       const lang=locale.split('-')[0];
       const dir='out/world-previews/'+locale+'/'+profile;
       fs.mkdirSync(dir,{recursive:true});
       await p.evaluate(async lang=>{
         Language.select(lang);
         await document.fonts.ready;
         await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
       },lang);
       assert.equal(await p.getAttribute('html','lang'),lang);
       assert.deepEqual(errors,[]);
       await p.screenshot({path:dir+'/0'+(index+1)+'.jpg',type:'jpeg',quality:90});
     }
     console.log(profile,index+1,'of',scenes.length);
   }
   await p.close();
  }
 }finally{await browser.close()}
}
capture().catch(error=>{console.error(error);process.exitCode=1});
const scenes=[0,12,25,43,67,81,92,115];
async function play(p,n,index){
 await p.waitForSelector('.tool');
 await p.evaluate(n=>{
   const tap=s=>document.querySelector(s).click();
   tap('#home');
   if(document.querySelector('.arrows'))tap('.bookbar .primary');
   if(n>=2)tap('[data-world="'+Book.scenes[n].world+'"]');
   tap('[data-job="'+n+'"]');
 },n);
 await p.waitForSelector('#play:not([hidden])');
 const r=await p.locator('#scene').boundingBox();
 const move=(x,y)=>p.mouse.move(r.x+r.width*x/1536,r.y+r.height*y/1024);
 for(let i=0;i<=index%3;i++){
   await p.locator('.tool').nth(i).evaluate(b=>b.click());
   await move(305,310);await p.mouse.down();
   for(let y=180,j=0;y<=(i===index%3?540:850);y+=80,j++){
     await move(j%2?1482:54,y);
     await move(j%2?54:1482,y);
   }
   await p.mouse.up();
 }
 assert(parseInt(await p.textContent('#percent'))>0);
}
