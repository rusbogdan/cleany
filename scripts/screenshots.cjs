// Browser review set only. Use the same scenes when capturing signed builds.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const sharp=require('sharp');
const profiles={phone:[640,360,3],tablet7:[960,540,2],tablet10:[1280,720,2],
  iphone:[956,440,3],ipad:[1376,1032,2]};
async function capture(){
 const browser=await chromium.launch();
 try{
  for(const [profile,[width,height,deviceScaleFactor]] of Object.entries(profiles)){
   for(const locale of ['en-US','ro-RO']){
    const dir='store/browser-previews/'+locale+'/'+profile;
    fs.mkdirSync(dir,{recursive:true});
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor,locale,
      reducedMotion:'reduce',isMobile:true,hasTouch:true,offline:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL('out/mobile/index.html').href);
    await p.evaluate(()=>document.fonts.ready);
    for(const [index,scene] of scenes.entries()){
      await play(p,scene,index);
      await p.waitForTimeout(450);
      assert.equal(await p.getAttribute('html','lang'),locale.slice(0,2));
      assert.deepEqual(errors,[]);
      const photo=await p.screenshot();
      await sharp(photo).removeAlpha().jpeg({quality:92,chromaSubsampling:'4:4:4'})
        .toFile(dir+'/0'+(index+1)+'.jpg');
    }
    await p.close();console.log(dir);
   }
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
