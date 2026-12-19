// Package the same sources and compressed assets in a portable offline file.
const fs=require('node:fs');
const read=file=>fs.readFileSync('web/'+file,'utf8');
const embed=(file,type)=>'data:'+type+';base64,'+fs.readFileSync('web/'+file).toString('base64');
const art={};
for(const file of fs.readdirSync('web/art')){
  art[file.replace('.webp','')]=embed('art/'+file,'image/webp');
}
const css=read('style.css').replace('nunito.woff',embed('nunito.woff','font/woff'));
const html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace(/<script src="(.*?)"><\/script>/g,(_,name)=>{
   let js=read(name);
   if(name==='game.js')js=js.replace("const img=i=>'art/'+i+'.webp';",()=> 'const images='+JSON.stringify(art)+',img=i=>images[i];');
   return '<script>'+js+'</script>';
 });
fs.mkdirSync('out',{recursive:true});
fs.writeFileSync('out/Cleany.html',html+'\n<!-- Nunito\n'+read('OFL.txt')+'\n-->');
