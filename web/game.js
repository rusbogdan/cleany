(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const scene=$('scene'),fx=$('effects'),ctx=fx.getContext('2d');
  const lean=(navigator.hardwareConcurrency||6)<=4||(navigator.deviceMemory||6)<=4;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const {scenes,worlds,tools}=Book;
  const finishLabels=[
    ['Remove tarnish','Curăță petele'],['Mend the tears','Coase rupturile'],
    ['Restore the paint','Refă vopseaua'],['Seal the cracks','Repară fisurile'],
    ['Smooth out dents','Îndreaptă tabla'],['Polish the glass','Lustruiește sticla']
  ];
  const words={
    system:['System','Sistem'],unsaved:['Language applies for this session only.','Limba se aplică doar în această sesiune.'],
    privacy:['Privacy','Confidențialitate'],
    policy:['Cleany keeps progress, sound and language settings on this device. It collects and shares no personal data. No ads, accounts or analytics. Uninstall to remove local saves. A parent or guardian can contact TIMEL.ES SRL at office@timel.es.',
      'Cleany păstrează progresul, setările de sunet și limba pe acest dispozitiv. Nu colectează și nu distribuie date personale. Fără reclame, conturi sau analiză de utilizare. Dezinstalează jocul pentru a șterge salvările locale. Un părinte sau tutore poate contacta TIMEL.ES SRL la office@timel.es.'],
    rooms:['Explore Alidomia','Descoperă Alidomia'],settings:['Settings','Setări'],
    all:['All worlds','Toate lumile'],repair:['Restore','Repară'],
    clear:['Clear debris','Adună resturile'],wash:['Lather the dirt','Fă spumă'],scrub:['Clear the foam','Șterge spuma'],
    previous:['Previous world','Lumea precedentă'],forward:['Next world','Lumea următoare'],
    complete:['Restored!','Ca nou!'],nextJob:['Next job','Mai departe'],
    music:['Music','Muzică'],sound:['Tool sounds','Sunete'],language:['Language','Limbă'],
    on:['On','Da'],off:['Off','Nu'],close:['Close','Închide'],hint:['Show me where','Arată-mi unde'],
    title0:['Bambus’s Room','Camera lui Bambus'],title1:['Tarsa Workshop','Atelierul din Tarsa'],
    story0:['Bambus brought half of Verdis home on his paws. Can you find the golden leaves on his chest?',
      'Bambus a adus jumătate din Verdis pe lăbuțe. Găsești frunzele aurii de pe cufăr?'],
    story1:['Bip is fixing a sailboat in Tarsa. Help him clean the workshop before launch!',
      'Bip repară o bărcuță în Tarsa. Ajută-l să curețe atelierul înainte de lansare!'],
    action0:['Sweep away dust','Șterge praful'],action1:['Spray the mud','Stropește noroiul'],
    action2:['Scrub the foam','Freacă spuma'],action3:['Lift the spell','Rupe vraja'],
    scrape:['Scrape off rust & paint','Răzuiește rugina și vopseaua'],
    win:['Sparkling clean!','Lună și bec!'],win0:['Bambus found his golden leaves!','Bambus și-a găsit frunzele aurii!'],
    win1:['Bip’s little boat is ready to sail!','Bărcuța lui Bip e gata de drum!'],
    replay:['Play again','Joacă din nou'],next:['Next room','Următoarea cameră'],
    restart:['Restart room','Reia camera'],confirm:['Start over?','O iei de la început?'],
    cancel:['Cancel','Renunță'],details:['Only this room will reset.','Doar camera aceasta se va reseta.'],
    progress:['Clean','Curat'],need:['Spray the mud first','Întâi stropește noroiul'],
    done:['All clean','Totul e curat'],help:['Drag the selected tool across the mess. Tap the light bulb to find a spot.',
    'Treci cu unealta aleasă peste pete. Apasă pe bec ca să găsești o pată.'],
    tool0:['Feather duster','Pămătuf fermecat'],tool1:['Bubble potion','Poțiune cu spumă'],
    tool2:['Ruby brush','Perie cu rubin'],tool3:['Star wand','Baghetă magică'],
    tool4:['Hand broom','Măturică'],tool5:['Soap spray','Pulverizator'],tool6:['Sponge','Burete'],tool7:['Scraper','Racletă']
  };
  const key='cleany-v1';
  let data={room:0,lang:0,sound:true,music:true,saves:[null,null]};
  try{Object.assign(data,JSON.parse(localStorage.getItem(key)))}catch(e){}
  // Earlier saves mixed device defaults and explicit choices in one numeric field.
  // Keep their progress, resolve the preference separately on every launch.
  let preference,stored;
  Language.onchange=(lang,mode,saved)=>{
    data.lang=Number(lang==='ro'); preference=mode; stored=saved;
  };
  Language.refresh();
  const tr=k=>Language.text(words[k]);
  const img=i=>'art/'+i+'.webp';
  let room=data.room,job=scenes[room],tool=0,patches=[],total,left,percent=0,pointer=null,prev,mode=null;
  let chapter=-1,loading=false;
  const activeTool=()=>tools[job.kit[tool]];
  const story=()=>room<2?tr('story'+room):Book.names[job.who]+' · '+Language.text(worlds[job.world].name);
  let saveTimer,winTimer,promptTimer,advanceTimer,misses=0;
  const sprites={},atlas=new Image();
  atlas.src=img('atlas');
  function tile({u,v,width=64,height=64}){
    const el=document.createElement('canvas');
    el.width=width;el.height=height;
    el.getContext('2d',{willReadFrequently:true}).drawImage(atlas,u,v,width,height,0,0,width,height);
    return el;
  }
  function save(){
    if(!patches.length)return;
    clearTimeout(saveTimer);
    data.room=room;
    data.saves[room]={percent,tool,star:percent===100||!!data.saves[room]?.star,
      marks:patches.map(p=>p.cells.map(v=>v.state).join(''))};
    try{localStorage.setItem(key,JSON.stringify(data))}catch(e){}
  }
  function scheduleSave(){clearTimeout(saveTimer);saveTimer=setTimeout(save,400)}
  function setAudio(){
    AudioGarden.configure(+!job.magic,data.music,data.sound,lean);
    $('tune').classList.toggle('off',!data.music);
    $('tune').setAttribute('aria-pressed',String(data.music));
  }
  function labels(){
    $('title').firstChild.textContent=Language.text(job.name);
    $('story').textContent=story();
    for(const [id,k] of Object.entries({home:'rooms',tune:'music',settings:'settings',hint:'hint',close:'close',meter:'progress'})){
      $(id).setAttribute('aria-label',tr(k));
    }
    [...$('tray').children].forEach((b,i)=>{
      b.title=Language.text(tools[job.kit[i]].name);b.setAttribute('aria-label',b.title);
    });
    action();
  }
  function action(){
    const message=room<2?tr(tool===3&&room?'scrape':'action'+tool):
      tool===3?Language.text(finishLabels[job.finish]):tr(['clear','wash','scrub'][tool]);
    $('action').textContent=percent===100?tr('done'):message;
    $('toolName').textContent=room>=2&&percent!==100?Language.text(activeTool().name):'';
    const friend=$('friend');
    if(room>=2){
      const pose=percent===100?2:[0,1,3,0][tool];
      const src='c'+job.who+pose;
      if(friend.dataset.src!==src){friend.src=img(src);friend.dataset.src=src}
    }
  }
  function summary(){
    percent=left.some(Boolean)?Math.min(99,Math.floor(100*(1-left.reduce((a,b)=>a+b)/total))):100;
    $('percent').textContent=percent+'%';
    $('fill').style.width=percent+'%';
    $('meter').setAttribute('aria-valuenow',percent);
    [...$('tray').children].forEach((b,i)=>{
      b.classList.toggle('done',!left[i]);b.setAttribute('aria-pressed',i===tool);
    });
  }
  // Store one character per occupied 12px cell. State 1 means foamed for
  // muddy cells. State 2 is clean. No bitmap reads in the pointer path.
  function layer(info,index){
    const el=tile(info),p={...info,c:el.getContext('2d')};
    const {x,y,width:w,height:h}=p;
    if(p.silhouette){
      p.c.globalCompositeOperation='destination-in';
      p.c.drawImage($('object'),492-x,168-y,612,612);
      p.c.globalCompositeOperation='source-over';
    }
    el.style.cssText='left:'+x/15.36+'%;top:'+y/10.24+'%;width:'+w/15.36+'%;height:'+h/10.24+'%';
    const bits=atob(p.mask);
    let bit=0;
    p.cells=[];p.el=el;
    for(let cy=0;cy<h;cy+=12)for(let cx=0;cx<w;cx+=12,bit++){
      if(!(bits.charCodeAt(bit>>3)&(1<<(bit%8))))continue;
      if(p.silhouette&&!Placement.onSurface(p.silhouette,x+cx+6,y+cy+6))continue;
      p.cells.push({x:cx+6,y:cy+6,state:0});
    }
    const marks=data.saves[room]?.marks?.[index];
    for(let i=0;i<p.cells.length;i++){
      const v=p.cells[i];
      if(marks?.length===p.cells.length)v.state=Number(marks[i])||0;
      if(v.state!==2)left[p.tool]++;
      if(p.tool===1&&v.state===1)left[1]--;
      if(p.tool===1&&v.state!==2)left[2]++;
      total+=p.tool===1?2:1;
      if(v.state)stamp(p,v);
    }
    $('layers').append(el);
    if(p.cells.every(v=>v.state===2))el.hidden=true;
    return p;
  }
  function stamp(p,v){
    const {c}=p,{x,y,state}=v;
    c.globalCompositeOperation='destination-out';
    c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.fill();
    c.globalCompositeOperation='source-over';
    if(state===1){
      const seed=Math.imul(x*103+y*239,0x45d9f3b)>>>0;
      const size=18+(seed%18);
      c.drawImage(sprites.foam,x-size/2+(seed>>16&7)-3,y-size/2+(seed>>24&7)-3,size,size);
      if(seed%4===0)c.drawImage(sprites.bubble,x-12,y-11,13,13);
    }
  }
  async function load(n,reset=false){
    if(loading)return;
    loading=true;
    stop();clearTimeout(winTimer);clearTimeout(advanceTimer);clearTimeout(promptTimer);
    if(patches.length)save();
    $('play').hidden=true;$('loading').hidden=false;
    const target=scenes[n],url=img((target.item?'soft-':'')+target.bg);
    const assets=[$('room'),atlas];
    $('room').src=url;
    if(target.item){$('object').src=img(target.item);assets.push($('object'))}
    if(n>=2){
      const friend=$('friend');
      friend.dataset.src='c'+target.who+'0';friend.src=img(friend.dataset.src);assets.push(friend);
    }
    for(const id of target.kit){const asset=new Image();asset.src=img(id);assets.push(asset)}
    try{await Promise.all(assets.map(asset=>asset.decode()))}
    catch(e){$('loading').textContent=Language.text(['Could not load the game art.','Nu se poate încărca jocul.']);throw e}
    if(!sprites.star)for(const [name,info] of Object.entries(icons))sprites[name]=tile(info);
    room=n;job=target;
    if(reset)data.saves[n]={star:!!data.saves[n]?.star};
    // Soften the decorative extension once per job. Avoid a full-screen
    // blur pass and its extra GPU surface on high-density phones.
    const bg=$('backdrop').getContext('2d');
    bg.imageSmoothingQuality='high';
    let samples=0;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      bg.globalAlpha=1/++samples;
      bg.drawImage($('room'),i-1,j-1,62,42);
    }
    bg.globalAlpha=1;
    $('bench').hidden=!job.item;$('friend').hidden=$('shadow').hidden=n<2;
    scene.classList.toggle('work',!!job.item);
    scene.classList.toggle('enchanted',job.magic);
    $('play').hidden=false;$('loading').hidden=true;
    $('layers').replaceChildren();$('tray').replaceChildren();
    left=[0,0,0,0];total=0;
    patches=Placement.layout(room).map(layer);
    for(let i=0;i<4;i++){
      const b=document.createElement('button');b.className='tool';
      b.innerHTML='<img draggable="false" alt="" src="'+img(job.kit[i])+'"><svg><use href="#check"/></svg>';
      b.addEventListener('pointerdown',e=>pickUp(e,i));
      b.onclick=e=>{if(e.detail===0)select(i,true)};$('tray').append(b);
    }
    const saved=data.saves[room]?.tool||0;
    tool=left[saved]?saved:Math.max(0,left.findIndex(Boolean));
    pool.length=0;hints=[];misses=0;setAudio();summary();labels();resize();save();
    loading=false;
    if(percent===100)show('win');
  }
  function select(i,guide=false){
    if(loading)return;
    stop();clearTimeout(advanceTimer);clearTimeout(promptTimer);
    if(percent===100){show('win');return}
    if(!left[i]){hint();return}
    if(i===2&&!patches.some(p=>p.tool===1&&p.cells.some(v=>v.state===1))){
      i=1;$('action').textContent=tr('need');promptTimer=setTimeout(action,1700);
    }else promptTimer=null;
    tool=i;summary();action();if(promptTimer)$('action').textContent=room<2?tr('need'):tr('wash');
    if(guide)hint();
    scheduleSave();
  }

  // Bounded sprite pool, shared by every tool. Stop requesting frames when still.
  const pool=[],cap=reduced?22:lean?80:210;
  let frame=0,last=0,hints=[];
  function resize(){
    const play=$('play');
    if(play.hidden)return;
    const {width:w,height:h,top}=play.getBoundingClientRect();
    if(!w||!h)return;
    const compact=w<460||w<=h*1.1;
    const wide=!compact&&w>=1.85*h&&h>=270;
    play.classList.toggle('wide',wide);
    play.classList.toggle('compact',compact);
    const unit=compact?Math.min(w/57,h/78):Math.min(w/100,h/60);
    play.style.setProperty('--scale',unit+'px');
    // The full width and rows 120..870 contain all interactive artwork.
    // Share a single illustration rectangle between layers, FX and input.
    const gap=Math.max(6,unit);
    const start=play.querySelector('header').getBoundingClientRect().bottom-top+gap;
    const end=wide?h-gap:play.querySelector('footer').getBoundingClientRect().top-top-gap;
    const left=wide?21*unit:0,right=wide?15*unit:0;
    const scale=Math.min((w-left-right)/1536,Math.max(1,end-start)/750);
    const y=(start+end)/2-495*scale;
    Object.assign(scene.style,{width:1536*scale+'px',height:1024*scale+'px',
      left:(w+left-right-1536*scale)/2+'px',top:y+'px'});
    const text=$('story');
    text.style.display='block';
    text.style.top=(start+y)/2+'px';
    if(text.offsetHeight+2*gap>y-start)text.style.display='none';
    fx.width=Math.min(lean?896:1728,Math.ceil(scene.clientWidth*Math.min(devicePixelRatio,lean?1.25:2)));
    fx.height=Math.round(fx.width/1.5);
    ctx.setTransform(fx.width/1536,0,0,fx.height/1024,0,0);
  }
  function request(){
    if(!frame){last=performance.now();frame=requestAnimationFrame(animate)}
  }
  function burst(x,y,kind,count=6,power=1){
    const float=kind==='bubble'||kind==='glint'||kind==='star';
    const profile=kind==='tool'?ToolFX.motion(activeTool()):null;
    const pull=profile&&[10,28,30].includes(activeTool().id);
    const sprite=profile?ToolFX.sprite(activeTool()):sprites[kind];
    if(profile)power*=profile.speed;
    for(let i=0;i<count&&pool.length<cap;i++){
      const r=Math.random,spin=r()*5-2.5;
      const angle=r()*2*Math.PI;
      pool.push({x:x+r()*44-22,y:y+r()*34-17,vx:spin*76*power,vy:-(60+r()*242)*power,
        pull,originX:x,originY:y,dx:Math.cos(angle)*119,dy:Math.sin(angle)*88,
        gravity:profile?profile.gravity:float?104:720,angle:0,spin:spin*(profile?profile.spin:1),age:0,life:(.42+r()*.45)*(reduced?.5:1),
        size:(profile?profile.size:kind==='fluff'||kind==='bubble'?24:10)+r()*25,sprite});
    }
    request();
  }
  function animate(now){
    const dt=Math.max(0,Math.min(.045,(now-last)/1000));last=now;
    ctx.clearRect(0,0,1536,1024);
    hints=hints.filter(h=>h.until>now);
    for(const h of hints){
      const wave=(1+Math.sin(now*.009))*.5;
      ctx.globalAlpha=Math.min(1,(h.until-now)/300);
      ctx.beginPath();ctx.ellipse(h.x,h.y,h.rx+wave*11,h.ry+wave*9,0,0,2*Math.PI);
      ctx.lineWidth=10;ctx.strokeStyle='#8c491bb3';ctx.stroke();
      ctx.lineWidth=6;ctx.strokeStyle='#fffb9b';ctx.stroke();
      ctx.drawImage(sprites.star,h.x-29,h.y-h.ry-27-wave*9,58,58);
    }
    for(let i=pool.length-1;i>=0;i--){
      const p=pool[i];p.age+=dt;
      if(p.age>=p.life){pool[i]=pool[pool.length-1];pool.pop();continue}
      p.vy+=p.gravity*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.angle+=p.spin*dt;
      const t=1-p.age/p.life,s=p.size*(.6+t*.55);
      if(p.pull){p.x=p.originX+p.dx*t*t;p.y=p.originY+p.dy*t*t}
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.globalAlpha=Math.min(1,t*2);
      ctx.drawImage(p.sprite,-s/2,-s/2,s,s);ctx.restore();
    }
    ctx.globalAlpha=1;
    frame=(pool.length||hints.length)?requestAnimationFrame(animate):0;
  }
  function accepts(p,v){
    return tool===2?p.tool===1&&v.state===1:p.tool===tool&&v.state===0;
  }
  function hint(){
    if(percent===100){show('win');return}
    hints=[];
    for(const p of patches){
      let x1=9999,y1=9999,x2=0,y2=0;
      for(const v of p.cells)if(accepts(p,v)){
        x1=Math.min(v.x,x1);x2=Math.max(v.x,x2);y1=Math.min(v.y,y1);y2=Math.max(v.y,y2);
      }
      if(x1<9999)hints.push({x:p.x+(x1+x2)/2,y:p.y+(y1+y2)/2,
        rx:(x2-x1)/2+34,ry:(y2-y1)/2+32,until:performance.now()+2400});
    }
    if(!hints.length&&left[1]){select(1,true);return}
    request();
  }
  const scatter=[['fluff','leaf'],['bubble','foam'],['bubble','mud'],['spell','star']];
  function erase(x,y,r){
    let changed=false,kind;
    for(const p of patches){
      if(p.el.hidden||p.tool!==(tool===2?1:tool)||x<p.x-r||y<p.y-r||x>p.x+p.width+r||y>p.y+p.height+r)continue;
      const dirty=[];
      for(const v of p.cells){
        if(!accepts(p,v))continue;
        if((p.x+v.x-x)**2+(p.y+v.y-y)**2<r*r)dirty.push(v);
      }
      if(!dirty.length)continue;
      // Forgive the last thin fringe so a single hidden fleck never blocks play.
      const remaining=p.cells.filter(v=>accepts(p,v));
      const hit=remaining.length-dirty.length<=Math.max(3,p.cells.length*.075)?remaining:dirty;
      for(const v of hit){v.state=tool===1?1:2;stamp(p,v)}
      if(p.cells.every(v=>v.state===2)){
        p.el.hidden=true;
        burst(p.x+p.width/2,p.y+p.height/2,'glint',9);
      }
      changed=true;kind=p.type;left[tool]-=hit.length;
    }
    if(changed){
      const [a,b]=room===1&&tool===3?[kind,'glint']:scatter[tool];
      burst(x,y,'tool',lean?4:7);
      burst(x,y,tool===3&&room>=2?'glint':a,lean?1:3);
      if(room<2)burst(x,y,b,2);
    }
    return changed;
  }
  let hitStroke=false,rect,fromTray=false;
  function pickUp(e,i){
    if(pointer!==null||mode||e.button!==0)return;
    select(i,true);
    if(!left[i]||i!==tool)return;
    fromTray=true;pointer=e.pointerId;hitStroke=false;
    rect=scene.getBoundingClientRect();
    e.currentTarget.setPointerCapture(pointer);
    $('held').src=img(job.kit[tool]);
  }
  function stroke(e){
    const x=(e.clientX-rect.left)/rect.width*1536,y=(e.clientY-rect.top)/rect.height*1024;
    const dist=prev?Math.hypot(x-prev.x,y-prev.y):0;
    const held=$('held');
    held.style.left=x/15.36+'%';held.style.top=y/10.24+'%';
    held.style.transform='translate('+['-30%,-30%','-14%,-19%','-48%,-53%','-25%,-25%'][tool]+') rotate('+(Math.sin((x+y)/42)*11)+'deg)';
    const precision=job.item ? .78 : 1;
    const radius=Math.min(110,Math.max(72,40*1536/rect.width))*precision;
    let hit=false;
    const steps=Math.max(1,Math.min(48,Math.ceil(dist/33)));
    for(let j=1;j<=steps;j++){
      const f=j/steps;
      if(erase(prev?prev.x+(x-prev.x)*f:x,prev?prev.y+(y-prev.y)*f:y,radius))hit=true;
    }
    prev={x,y};
    if(hit||dist>5)AudioGarden.touch(job.kit[tool],hit?1:.18);
    if(!hit){
      if(dist>12||!hitStroke)burst(x,y,'tool',2,.45);
      return;
    }
    hitStroke=true;misses=0;hints=[];summary();scheduleSave();
    if(!left[tool]||(tool===2&&!patches.some(p=>p.tool===1&&p.cells.some(v=>v.state===1)))){
      stop();save();
      AudioGarden.chime(percent===100);
      if(percent===100){
        action();
        for(let i=0;i<10;i++)burst(Math.random()*1400+69,Math.random()*510+380,i%2?'star':'glint',18,1.42);
        winTimer=setTimeout(()=>show('win'),1550);
      }else{
        advanceTimer=setTimeout(()=>select(left.findIndex(Boolean),true),340);
      }
    }
  }
  function stop(){
    pointer=null;prev=null;fromTray=false;$('held').hidden=true;
  }
  function end(e){
    if(pointer!==e.pointerId)return;
    if(!fromTray&&!hitStroke&&++misses>=2){hint();misses=0}
    stop();save();
  }
  scene.addEventListener('pointerdown',e=>{
    if(pointer!==null||mode||e.button!==0||!left[tool])return;
    e.preventDefault();pointer=e.pointerId;hitStroke=false;
    scene.setPointerCapture(pointer);rect=scene.getBoundingClientRect();
    $('held').src=img(job.kit[tool]);$('held').hidden=false;
    stroke(e);
  });
  document.addEventListener('pointermove',e=>{
    if(pointer!==e.pointerId)return;
    if(fromTray){
      const tray=$('tray').getBoundingClientRect();
      if($('play').classList.contains('wide')?e.clientX>=tray.left:e.clientY>=tray.top)return;
    }
    fromTray=false;$('held').hidden=false;stroke(e);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,end);
  window.addEventListener('resize',()=>{stop();resize()});
  const layoutObserver=new ResizeObserver(()=>{if(pointer===null)resize()});
  for(const el of document.querySelectorAll('#play,header,footer'))layoutObserver.observe(el);
  document.addEventListener('pointerdown',AudioGarden.start,true);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stop();if(patches.length)save();AudioGarden.pause()}
    else if(patches.length)AudioGarden.start();
  });
  window.addEventListener('pagehide',()=>{if(patches.length)save()});
  $('title').append(document.createElement('span'));
  $('hint').onclick=hint;
  $('tune').onclick=()=>toggle('music');
  $('settings').onclick=()=>show('settings');
  $('home').onclick=()=>{chapter=job.world;show('rooms')};
  function toggle(k){
    data[k]=!data[k];setAudio();AudioGarden.start();save();if(mode)show(mode);
  }
  function close(){
    mode=null;$('shade').hidden=true;
  }
  function library(add,button,openRoom){
    const earned=i=>!!data.saves[i]?.star||data.saves[i]?.percent===100;
    const go=n=>{chapter=n;show('rooms')};
    const count=(start,len)=>scenes.slice(start,start+len).filter((_,j)=>earned(start+j)).length;
    const top=add('div','bookbar');
    const marks=(start,len)=>'★ '+count(start,len)+' / '+len;
    function entry(parent,i,css){
      const {name,item,bg}=scenes[i],pc=data.saves[i]?.percent||0;
      const b=button(parent,'',()=>openRoom(i,pc===100),css);
      b.dataset.job=i;
      b.innerHTML='<img alt="" src="'+img('thumb-'+(item||bg))+'"><b>'+Language.text(name)+'</b><span>'+
        (earned(i)?'★ ':'')+(pc===100?tr('replay'):pc+'%')+'</span>';
    }
    if(chapter===-1){
      add('b','stars',top).textContent=marks(0,scenes.length);
      const pair=add('div','starter');
      entry(pair,0,'card');entry(pair,1,'card');
      const grid=add('div','worldgrid');
      worlds.forEach((world,i)=>{
        const b=button(grid,'',()=>go(i),'world');
        b.dataset.world=i;
        b.innerHTML='<img alt="" src="'+img('thumb-r'+(i*2))+'"><b>'+Language.text(world.name)+'</b><span>'+marks(i*10+2,10)+'</span>';
      });
    }else{
      const start=chapter*10+2;
      $('heading').textContent=Language.text(worlds[chapter].name);
      button(top,'‹ '+tr('all'),()=>go(-1),'primary');
      add('b','stars',top).textContent=marks(start,10);
      const arrows=add('div','arrows',top);
      button(arrows,'‹',()=>go((chapter+11)%12)).setAttribute('aria-label',tr('previous'));
      button(arrows,'›',()=>go((chapter+1)%12)).setAttribute('aria-label',tr('forward'));
      const grid=add('div','worldgrid jobs');
      for(let i=0;i<10;i++)entry(grid,start+i,'job'+(i>1?' object':''));
    }
    $('shade').querySelector('section').scrollTop=0;
  }
  function show(which){
    stop();clearTimeout(winTimer);mode=which;
    $('shade').hidden=false;
    $('shade').classList.toggle('library',which==='rooms');
    $('heading').textContent=which==='win'&&job.item?tr('complete'):tr(which);
    const panel=$('content');panel.replaceChildren();
    function add(tag,css='',parent=panel){
      const el=document.createElement(tag);el.className=css;parent.append(el);return el;
    }
    function button(parent,text,onClick,css){
      const b=add('button',css,parent);b.textContent=text;b.onclick=onClick;return b;
    }
    function openRoom(i,reset){close();load(i,reset)}
    if(which==='rooms'){
      library(add,button,openRoom);
    }else if(which==='settings'){
      for(const k of ['music','sound','language']){
        const row=add('div','row');add('span','',row).textContent=tr(k);
        if(k==='language'){
          const selector=add('select','language',row);
          selector.setAttribute('aria-label',tr('language'));
          selector.add(new Option(tr('system'),'system'));
          for(const [code,name] of Object.entries(Language.names)){
            const option=new Option(name,code);
            option.lang=code;option.dir='auto';selector.add(option);
          }
          selector.value=preference;
          selector.onchange=()=>Language.select(selector.value);
          if(!stored)add('p').textContent=tr('unsaved');
        }
        else button(row,tr(data[k]?'on':'off'),()=>toggle(k),data[k]?'on':'');
      }
      add('p').textContent=tr('help');
      button(add('div','pair'),tr('restart'),()=>show('confirm'));
      button(add('div','pair'),tr('privacy'),()=>show('privacy'));
    }else if(which==='privacy'){
      add('p').textContent=tr('policy');
      button(add('div','pair'),tr('settings'),()=>show('settings'));
    }else if(which==='confirm'){
      add('p').textContent=tr('details');
      const pair=add('div','pair');
      button(pair,tr('cancel'),close);button(pair,tr('restart'),()=>openRoom(room,true),'primary');
    }else{
      add('div').innerHTML='<svg class="trophy"><use href="#star"/></svg>';
      add('p').textContent=room<2?tr('win'+room):Language.text(job.name)+' · '+story();
      const pair=add('div','pair');
      button(pair,tr('replay'),()=>openRoom(room,true));
      const next=(room+1)%scenes.length;
      button(pair,tr(next>=2?'nextJob':'next'),()=>openRoom(next,data.saves[next]?.percent===100),'primary');
    }
    $('close').focus({preventScroll:true});
  }
  $('close').onclick=close;
  $('shade').onclick=e=>{if(e.target===$('shade'))close()};
  window.cleanyBack=()=>{
    if(mode==='rooms'&&chapter>=0){chapter=-1;show('rooms');return true}
    if(mode){close();return true}return false;
  };
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')window.cleanyBack();
    if(!mode&&/^[1-4]$/.test(e.key))select(+e.key-1,true);
  });
  const applyLanguage=Language.onchange;
  Language.onchange=(...args)=>{
    applyLanguage(...args);
    if(!loading && $('title').firstChild){
      labels();
      if(mode)show(mode);
    }
  };
  load(room);
})();
