(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const scene=$('scene'),fx=$('effects'),ctx=fx.getContext('2d');
  const lean=(navigator.hardwareConcurrency||6)<=4||(navigator.deviceMemory||6)<=4;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const names=['bambus','tarsa'];
  const words={
    rooms:['Choose a room','Alege o cameră'],settings:['Settings','Setări'],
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
  let data={room:0,lang:navigator.language.startsWith('ro')?1:0,sound:true,music:true,saves:[null,null]};
  try{Object.assign(data,JSON.parse(localStorage.getItem(key)))}catch(e){}
  const tr=k=>words[k][data.lang];
  const img=i=>'art/'+i+'.webp';
  let room=data.room,tool=0,patches=[],total,left,percent=0,pointer=null,prev,mode=null;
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
    clearTimeout(saveTimer);
    data.room=room;
    data.saves[room]={percent,tool,marks:patches.map(p=>p.cells.map(v=>v.state).join(''))};
    try{localStorage.setItem(key,JSON.stringify(data))}catch(e){}
  }
  function scheduleSave(){clearTimeout(saveTimer);saveTimer=setTimeout(save,400)}
  function setAudio(){
    AudioGarden.configure(room,data.music,data.sound,lean);
    $('tune').classList.toggle('off',!data.music);
    $('tune').setAttribute('aria-pressed',String(data.music));
  }
  function labels(){
    document.documentElement.lang=data.lang?'ro':'en';
    $('title').firstChild.textContent=tr('title'+room);
    $('story').textContent=tr('story'+room);
    for(const [id,k] of Object.entries({home:'rooms',tune:'music',settings:'settings',hint:'hint',close:'close',meter:'progress'})){
      $(id).setAttribute('aria-label',tr(k));
    }
    [...$('tray').children].forEach((b,i)=>{
      b.title=tr('tool'+(room*4+i));b.setAttribute('aria-label',b.title);
    });
    action();
  }
  function action(){
    $('action').textContent=percent===100?tr('done'):tr(tool===3&&room?'scrape':'action'+tool);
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
    el.style.cssText='left:'+x/15.36+'%;top:'+y/10.24+'%;width:'+w/15.36+'%;height:'+h/10.24+'%';
    const bits=atob(p.mask);
    let bit=0;
    p.cells=[];p.el=el;
    for(let cy=0;cy<h;cy+=12)for(let cx=0;cx<w;cx+=12,bit++){
      if(!(bits.charCodeAt(bit>>3)&(1<<(bit%8))))continue;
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
  function load(n,reset=false){
    stop();clearTimeout(winTimer);clearTimeout(advanceTimer);clearTimeout(promptTimer);
    room=n;if(reset)data.saves[n]=null;
    const url=img(names[room]);
    $('room').src=url;$('backdrop').style.backgroundImage='url("'+url+'")';
    $('layers').replaceChildren();$('tray').replaceChildren();
    left=[0,0,0,0];total=0;
    patches=grids[room].map(layer);
    for(let i=0;i<4;i++){
      const b=document.createElement('button');b.className='tool';
      b.innerHTML='<img draggable="false" alt="" src="'+img(room*4+i)+'"><svg><use href="#check"/></svg>';
      b.addEventListener('pointerdown',e=>pickUp(e,i));
      b.onclick=e=>{if(e.detail===0)select(i,true)};$('tray').append(b);
    }
    const saved=data.saves[room]?.tool||0;
    tool=left[saved]?saved:Math.max(0,left.findIndex(Boolean));
    pool.length=0;hints=[];misses=0;resize();setAudio();summary();labels();save();
    if(percent===100)show('win');
  }
  function select(i,guide=false){
    stop();clearTimeout(advanceTimer);clearTimeout(promptTimer);
    if(percent===100){show('win');return}
    if(!left[i]){hint();return}
    if(i===2&&!patches.some(p=>p.tool===1&&p.cells.some(v=>v.state===1))){
      i=1;$('action').textContent=tr('need');promptTimer=setTimeout(action,1700);
    }else promptTimer=null;
    tool=i;summary();if(!promptTimer)action();
    if(guide)hint();
    scheduleSave();
  }

  // Bounded sprite pool, shared by every tool. Stop requesting frames when still.
  const pool=[],cap=reduced?22:lean?80:210;
  let frame=0,last=0,hints=[];
  function resize(){
    fx.width=Math.min(lean?896:1728,Math.ceil(scene.clientWidth*Math.min(devicePixelRatio,lean?1.25:2)));
    fx.height=Math.round(fx.width/1.5);
    ctx.setTransform(fx.width/1536,0,0,fx.height/1024,0,0);
  }
  function request(){
    if(!frame){last=performance.now();frame=requestAnimationFrame(animate)}
  }
  function burst(x,y,kind,count=6,power=1){
    const float=kind==='bubble'||kind==='glint'||kind==='star';
    for(let i=0;i<count&&pool.length<cap;i++){
      const r=Math.random,spin=r()*5-2.5;
      pool.push({x:x+r()*44-22,y:y+r()*34-17,vx:spin*76*power,vy:-(60+r()*242)*power,
        gravity:float?104:720,angle:0,spin,age:0,life:(.42+r()*.45)*(reduced?.5:1),
        size:(kind==='fluff'||kind==='bubble'?24:10)+r()*25,sprite:sprites[kind]});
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
      const [a,b]=room&&tool===3?[kind,'glint']:scatter[tool];
      burst(x,y,a,lean?3:6);burst(x,y,b,lean?1:3);
      if(!room)burst(x,y,'glint',2);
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
    $('held').src=img(room*4+tool);
  }
  function stroke(e){
    const x=(e.clientX-rect.left)/rect.width*1536,y=(e.clientY-rect.top)/rect.height*1024;
    const dist=prev?Math.hypot(x-prev.x,y-prev.y):0;
    const held=$('held');
    held.style.left=x/15.36+'%';held.style.top=y/10.24+'%';
    held.style.transform='translate('+['-30%,-30%','-14%,-19%','-48%,-53%','-25%,-25%'][tool]+') rotate('+(Math.sin((x+y)/42)*11)+'deg)';
    const radius=Math.min(110,Math.max(72,40*1536/rect.width));
    let hit=false;
    const steps=Math.max(1,Math.min(48,Math.ceil(dist/33)));
    for(let j=1;j<=steps;j++){
      const f=j/steps;
      if(erase(prev?prev.x+(x-prev.x)*f:x,prev?prev.y+(y-prev.y)*f:y,radius))hit=true;
    }
    prev={x,y};
    if(hit||dist>5)AudioGarden.touch(tool,hit?1:.18);
    if(!hit){
      if(dist>12||!hitStroke)burst(x,y,tool===0?'fluff':tool===3?'glint':'bubble',2,.45);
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
    $('held').src=img(room*4+tool);$('held').hidden=false;
    stroke(e);
  });
  document.addEventListener('pointermove',e=>{
    if(pointer!==e.pointerId)return;
    if(fromTray&&e.clientY>$('tray').getBoundingClientRect().top)return;
    fromTray=false;$('held').hidden=false;stroke(e);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,end);
  window.addEventListener('resize',()=>{stop();resize()});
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
  $('home').onclick=()=>show('rooms');
  function toggle(k){
    data[k]=!data[k];setAudio();AudioGarden.start();save();if(mode)show(mode);
  }
  function close(){
    mode=null;$('shade').hidden=true;
  }
  function show(which){
    stop();clearTimeout(winTimer);mode=which;
    $('shade').hidden=false;
    $('heading').textContent=tr(which);
    const panel=$('content');panel.replaceChildren();
    function add(tag,css='',parent=panel){
      const el=document.createElement(tag);el.className=css;parent.append(el);return el;
    }
    function button(parent,text,onClick,css){
      const b=add('button',css,parent);b.textContent=text;b.onclick=onClick;return b;
    }
    function openRoom(i,reset){close();load(i,reset)}
    if(which==='rooms'){
      const pair=add('div','pair');
      names.forEach((name,i)=>{
        const pc=data.saves[i]?.percent||0;
        const b=button(pair,'',()=>openRoom(i,pc===100),'card');
        b.innerHTML='<img alt="" src="'+img(name)+'"><b>'+tr('title'+i)+'</b><span>'+
          (pc===100?'★ '+tr('replay'):pc+'%')+'</span>';
      });
      add('p').textContent=tr('story'+room);
    }else if(which==='settings'){
      for(const k of ['music','sound','language']){
        const row=add('div','row');add('span','',row).textContent=tr(k);
        if(k==='language')button(row,data.lang?'Română':'English',()=>{data.lang=1-data.lang;labels();save();show(which)});
        else button(row,tr(data[k]?'on':'off'),()=>toggle(k),data[k]?'on':'');
      }
      add('p').textContent=tr('help');
      button(add('div','pair'),tr('restart'),()=>show('confirm'));
    }else if(which==='confirm'){
      add('p').textContent=tr('details');
      const pair=add('div','pair');
      button(pair,tr('cancel'),close);button(pair,tr('restart'),()=>openRoom(room,true),'primary');
    }else{
      add('div').innerHTML='<svg class="trophy"><use href="#star"/></svg>';
      add('p').textContent=tr('win'+room);
      const pair=add('div','pair');
      button(pair,tr('replay'),()=>openRoom(room,true));
      button(pair,tr('next'),()=>openRoom(1-room,data.saves[1-room]?.percent===100),'primary');
    }
    $('close').focus({preventScroll:true});
  }
  $('close').onclick=close;
  $('shade').onclick=e=>{if(e.target===$('shade'))close()};
  window.cleanyBack=()=>{if(mode){close();return true}return false};
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')window.cleanyBack();
    if(!mode&&/^[1-4]$/.test(e.key))select(+e.key-1,true);
  });
  // Give the shell a first paint and load the selected room before showing controls.
  const firstRoom=names[room],initial=[firstRoom,0,1,2,3].map((n,i)=>{
    const asset=new Image();asset.src=img(i?n+room*4:n);return asset;
  });
  Promise.all([atlas,...initial].map(asset=>asset.decode())).then(()=>{
    for(const [name,info] of Object.entries(icons))sprites[name]=tile(info);
    $('play').hidden=false;load(room);$('loading').hidden=true;
  }).catch(()=>{
    $('loading').textContent=data.lang?'Nu se poate încărca jocul.':'Could not load the game art.';
  });
})();
