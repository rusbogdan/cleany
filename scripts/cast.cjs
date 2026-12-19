const sharp=require('sharp');
const fs=require('node:fs');
const rig=Function(fs.readFileSync('art/unicorn.js','utf8')+'\n'+fs.readFileSync('art/friends.js','utf8')+'\nreturn Friends;')();
(async()=>{
 const parts=[];
 for(const [j,key] of [...'ANBMVZTR'].entries())for(let i=0;i<4;i++){
   const svg=rig.companion(key,i);
   const name='web/art/c'+key+i+'.webp';
   const crop=await sharp(Buffer.from(svg)).trim({threshold:3}).png().toBuffer();
   await sharp(crop).resize(382,382,{fit:'contain',position:'bottom',background:'#0000'}).webp({quality:92}).toFile(name);
   parts.push({input:await sharp(name).resize(145).png().toBuffer(),left:j*150,top:i*150});
 }
 fs.mkdirSync('out',{recursive:true});
 await sharp({create:{width:1200,height:600,channels:3,background:'#cff4ee'}}).composite(parts).jpeg({quality:92}).toFile('out/cast.jpg');
})();
