// Reuse the illustrated opening room and the original launcher composition.
const sharp=require('sharp');
(async()=>{
 const source='web/art/bambus.webp';
 const icon=await sharp(source).extract({left:19,top:95,width:545,height:545})
   .resize(1024).removeAlpha().png().toBuffer();
 require('node:fs').writeFileSync('ios/Assets.xcassets/AppIcon.appiconset/Cleany.png',icon);
 await sharp(icon).resize(512).toFile('store/media/icon-512.png');
 const logo=Buffer.from(`<svg width="1024" height="500" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fffda0"/><stop offset="1" stop-color="#ffad16"/></linearGradient></defs>
 <g font-family="DejaVu Sans" font-size="122" font-weight="bold" text-anchor="middle" stroke-linejoin="round">
 <text x="670" y="307" stroke="#502518" stroke-width="32">Cleany</text>
 <text x="670" y="295" stroke="#502518" stroke-width="30">Cleany</text>
 <text x="670" y="295" stroke="#fffce3" stroke-width="13">Cleany</text>
 <text x="670" y="295" fill="url(#gold)">Cleany</text></g></svg>`);
 await sharp(source).extract({left:0,top:7,width:1536,height:750}).resize(1024,500)
  .composite([{input:logo}]).removeAlpha().png().toFile('store/media/feature-1024x500.png');
})().catch(e=>{console.error(e);process.exitCode=1});
