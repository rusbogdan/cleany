const fs=require('node:fs');
const assert=require('node:assert/strict');
const sharp=require('sharp');
const {createHash}=require('node:crypto');
const listing=require('../store/listings.json');
const name=listing['en-US'].title;
async function image(path,w,h,alpha=false,limit=8*1024**2){
 const data=fs.readFileSync(path);
 const info=await sharp(data).metadata();
 assert(info.width===w&&info.height===h&&(alpha||!info.hasAlpha)&&data.length<=limit,path);
 await sharp(data).resize(8,8).raw().toBuffer();
 return createHash('sha256').update(data).digest('hex');
}
(async()=>{
 await image('store/media/icon-512.png',512,512,true,1024**2);
 await image('store/media/feature-1024x500.png',1024,500);
 await image('ios/Assets.xcassets/AppIcon.appiconset/'+name+'.png',1024,1024);
 const all=process.argv.includes('--all');
 const root=all?'out/world-previews/':'store/browser-previews/';
 let count=0;
 assert.equal(Object.keys(listing).length,31);
 for(const lang of Object.keys(listing)){
   for(const [key,max] of Object.entries({title:30,subtitle:30,short:80,full:4000,keywords:100,review:4000,'release-notes':500})){
     const value=listing[lang][key];
     assert(value&&value.length<=max&&(key!=='keywords'||Buffer.byteLength(value)<=100),lang+' '+key);
   }
   for(const [profile,[w,h]] of Object.entries({phone:[1920,1080],tablet7:[1920,1080],
     tablet10:[2560,1440],iphone:[2868,1320],ipad:[2752,2064]})){
     const sample=!all&&!['en-US','ro-RO'].includes(lang);
     if(sample&&profile!=='phone')continue;
     const hashes=new Set();
     for(let i=1;i<=(sample?1:8);i++){
       count++;
       const path=root+lang+'/'+profile+'/0'+i+'.jpg';
       const hash=await image(path,w,h);
       assert(!hashes.has(hash),'Duplicate '+path);hashes.add(hash);
     }
   }
 }
 for(const page of ['support','privacy']){
   const text=fs.readFileSync('store/'+page+'.html','utf8');
   for(const term of ['office@timel.es','TIMEL.ES SRL','lang="ro"'])assert(text.includes(term),page+' '+term);
 }
 console.log('PASS',count,'browser previews, 3 brand assets, 31 listings and bilingual policy/support');
})().catch(e=>{console.error(e);process.exitCode=1});
