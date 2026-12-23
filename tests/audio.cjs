// Render the live score and a gesture for each tool with an offline audio clock.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch();
  try{
    for(const room of [0,1]){
      const page=await browser.newPage();
      await page.evaluate(()=>{
        const context=window.offline=new OfflineAudioContext(1,12*24000,24000);
        // Use the offline render position for the scheduling loop.
        window.AudioContext=function(){
          return new Proxy(context,{get(ctx,prop){
            if(prop==='state')return 'running';
            const value=ctx[prop];
            return typeof value==='function'?value.bind(ctx):value;
          }});
        };
        window.setInterval=fn=>{window.advance=fn;return 1};
      });
      await page.addScriptTag({path:'web/book.js'});
      await page.addScriptTag({path:'web/audio.js'});
      const data=await page.evaluate(async room=>{
        AudioGarden.configure(room,true,true,room===1);
        AudioGarden.start();
        // Register every stop before the offline clock can run ahead under load.
        const stops=Array.from({length:119},(_,i)=>offline.suspend((i+1)/10));
        const render=offline.startRendering();
        for(let i=1;i<120;i++){
          await stops[i-1];
          advance();
          if(i>=30&&i<110&&(i-30)%20<12)AudioGarden.touch(room*4+Math.floor((i-30)/20),1);
          if(i===110)AudioGarden.chime(true);
          await offline.resume();
        }
        const samples=(await render).getChannelData(0);
        const pcm=new Int16Array(samples.length);
        for(let i=0;i<samples.length;i++)pcm[i]=samples[i]*32767;
        const db=v=>Math.round(20*Math.log10(v)*10)/10;
        function level(a,b){
          const s=samples.subarray(a*24000,b*24000);
          return db(Math.sqrt(s.reduce((acc,x)=>acc+x*x,0)/s.length));
        }
        let bytes='';
        for(const v of new Uint8Array(pcm.buffer))bytes+=String.fromCharCode(v);
        return {peak:db(samples.reduce((m,x)=>Math.max(m,Math.abs(x)),0)),
          music:level(0,3),tools:[3,5,7,9].map(t=>level(t,t+1)),audio:btoa(bytes)};
      },room);
      const {audio,...metrics}=data;
      console.log(room,metrics);
      assert(metrics.peak< -12&&metrics.music> -60&&metrics.music< -30);
      for(const level of metrics.tools)assert(level> -60&&level< -25);
      const pcm=Buffer.from(audio,'base64');
      const header=Buffer.alloc(44);
      header.write('RIFF');header.writeUInt32LE(pcm.length+36,4);header.write('WAVEfmt ',8);
      header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(1,22);
      header.writeUInt32LE(24000,24);header.writeUInt32LE(48000,28);header.writeUInt16LE(2,32);
      header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(pcm.length,40);
      fs.mkdirSync('out',{recursive:true});
      fs.writeFileSync('out/room'+room+'.wav',Buffer.concat([header,pcm]));
      await page.close();
    }
    // Disable the score and replay every tool with the same noise seed.
    // Distinct buffers should come from the tool, not random fluctuations.
    const page=await browser.newPage();
    await page.addScriptTag({path:'web/book.js'});
    const profiles=await page.evaluate(async src=>{
      const render=Function('window','Math',src+'; return AudioGarden');
      const hashes=new Set(),rms=[];
      for(const {id} of Book.tools){
        const ctx=new OfflineAudioContext(1,24000,24000);
        const math=Object.create(Math);
        let seed=812;
        math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        const voice=render({AudioContext:function(){return new Proxy(ctx,{get(t,k){
          if(k==='state')return 'running';
          return typeof t[k]==='function'?t[k].bind(t):t[k];
        }})}},math);
        voice.configure(0,false,true,true);
        voice.start();voice.touch(id,1);
        const samples=(await ctx.startRendering()).getChannelData(0);
        let sum=0,hash=1;
        for(const x of samples){
          sum+=x*x;
          hash=Math.imul(hash^(x*32768|0),16777619);
        }
        rms.push(10*Math.log10(sum/samples.length));hashes.add(hash);
      }
      return {unique:hashes.size,min:Math.min(...rms),max:Math.max(...rms)};
    },fs.readFileSync('web/audio.js','utf8'));
    console.log(profiles);
    assert.equal(profiles.unique,48);
    assert(profiles.min> -85&&profiles.max< -25);
  }finally{await browser.close()}
})();
