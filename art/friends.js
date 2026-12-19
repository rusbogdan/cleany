// Alidomia • paper theatre
// Paths are in illustration coordinates, not game coordinates. Each drawing
// is a standalone SVG: a tiny brush kit, a cast, and the set for this page.
// Repeated marks are references local to the picture; only used paints ship.
const Friends=(()=>{
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const n=x=>Math.round(x*100)/100;
  const g=(x,y,k,content,r=0,ky=k)=>'<g transform="translate('+n(x)+' '+n(y)+')'+(r?' rotate('+n(r)+')':'')+(k===1&&ky===1?'':' scale('+n(k)+(ky===k?'':' '+n(ky))+')')+'">'+content+'</g>';
  const op=(a,b)=>'<g opacity="'+n(a)+'">'+b+'</g>';
  const flip=content=>g(0,0,-1,content,0,1);
  const pair=fn=>fn(-1)+fn(1);
  const P=(d,c='none',s,w=3)=>'<path d="'+d+'" fill="'+c+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
  const L=(d,s,w=3)=>P(d,'none',s,w);
  const E=(x,y,rx,ry,c,s,w=3)=>'<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(rx)+'" ry="'+n(ry)+'" fill="'+c+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
  const C=(x,y,r,c,s,w)=>E(x,y,r,r,c,s,w);
  const R=(x,y,w,h,r,c,s,t=3)=>'<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'" rx="'+r+'" fill="'+c+'"'+(s?' stroke="'+s+'" stroke-width="'+t+'"':'')+'/>';
  const dots=(c,pts)=>pts.map(a=>C(...a,c)).join('');
  const ink='#332743',wine='#793b50',cream='#fff0c8',snow='#fffbea',peach='#ffb085',yellow='#ffd459',red='#f26452',pine='#135e61',dark='#172343';
  // During a draw, collect exactly the gradient and stamp definitions used
  // on that page. Nothing here outlives the SVG. No external hrefs.
  let defs,seed;
  function reset(v){defs=new Map();seed=v;eyeColor=null;}
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const roll=(a,b)=>Math.round(a+(b-a)*rnd());
  const choose=a=>a[roll(0,a.length-1)];
  function ramp(values,kind='v'){
    const tag=kind==='r'?'radialGradient':'linearGradient';
    const key=kind+values.join();
    if(!defs.has(key)){
      const id='p'+defs.size;
      const coords=kind==='r'?'':kind==='v'?' x2="0" y2="1"':kind==='h'?' x2="1" y2="0"':' x2=".76" y2="1"';
      defs.set(key,[id,'<'+tag+' id="'+id+'"'+coords+'>'+values.map((entry,i)=>{
        const [color,at=i/(values.length-1),opacity=1]=Array.isArray(entry)?entry:[entry];
        return '<stop offset="'+n(at)+'" stop-color="'+color+'"'+(opacity<1?' stop-opacity="'+opacity+'"':'')+'/>';
      }).join('')+'</'+tag+'>']);
    }
    return 'url(#'+defs.get(key)[0]+')';
  }
  const grad=(...a)=>ramp(a);
  const diag=(...a)=>ramp(a,'d');
  const bloom=(x,y,r,c,a=.84,ry=r)=>E(x,y,r,ry,ramp([[c,0,a],[c,.4,a*.54],[c,1,0]],'r'));
  function stamp(name,make,x,y,k=1,r=0,ky=k){
    if(!defs.has(name)){
      const payload=make(),id='o'+defs.size;
      defs.set(name,[id,'<g id="'+id+'">'+payload+'</g>']);
    }
    return '<use xlink:href="#'+defs.get(name)[0]+'" transform="translate('+n(x)+' '+n(y)+')'+(r?' rotate('+n(r)+')':'')+' scale('+n(k)+(k===ky?'':' '+n(ky))+')"/>';
  }
  const glint=(x,y,k=1,c=snow,r=0)=>stamp('glint'+c,()=>P('M0-18C3-5 4-2 14 0C4 3 2 4 0 18C-2 5-4 3-14 0C-4-2-2-4 0-18Z',c),x,y,k,r);
  const star=(x,y,k=1,c=yellow,r=0)=>stamp('star'+c,()=>P('M-3-15Q0-21 4-14L8-7L16-6Q24-5 18 2L12 8L13 16Q14 23 7 20L0 16L-9 20Q-15 22-13 13L-12 8L-19 1Q-22-5-16-6L-7-7Z',c),x,y,k,r);
  const sparks=(x,y,k=1,c=snow)=>g(x,y,k,glint(-7,-3,1,c)+glint(14,-18,.41,c)+dots(c,[[7,11,2],[-16,-24,2.4],[-29,3,1.7]]));
  const shine=(x,y,k=1)=>g(x,y,k,L('M-16 0q1-12 14-14',snow,4)+C(5,-15,2,snow));
  const feath=(x,y,k,r=0,c='#ffdf95')=>g(x,y,k,
    P('M-1 35C-43 28-35-16-16-39Q-14-31-8-28Q-12-47 11-68C25-58 43-34 34-17L20-10L33-11Q29 7 15 13L23 12Q18 32-1 35',diag(snow,c),wine,2.8)+
    P('M-1 33Q18-10 11-55Q28-34 28-20L11-9 23-10Q13 10 5 15L13 15Q10 26-1 33Z','#bd5b542e')+
    L('M-20 54Q7 24 11-48M0 18l-16-22M6-4l-14-22M4 5l15-14','#ba654b',3),r);
  const key=(x,y,k,r=0)=>g(x,y,k,
    P('M-12-19Q-30-13-30-31Q-30-46-16-46Q-18-63-1-63Q16-63 16-46Q32-45 30-28Q27-14 10-18V14H31V30H19V40H31V53H-9V-18Z',diag('#fff6a4','#ffcb40','#d97623'),'#88452f',4)+
    P('M0-49Q9-26 19-33Q3-29 1-24Q-6-33-18-33Q-9-33 0-49',wine)+
    L('M-4-12V45M5 18H22M-23-32q0-9 11-9','#fff497',4)+
    R(-14,-16,28,8,4,cream,'#b85c26',2)+glint(15,-49,.89,snow),r);
  function chart(x,y,k,r=0){
    return g(x,y,k,
      P('M-90-43L-33-60 24-41 84-59 92 44 31 60-29 45-84 61Z',grad('#fff4bd','#ffd68a'),'#79414a',3)+
      P('M-32-56L23-38 30 55-28 41Z','#d5925366')+
      P('M-83 22L-77-7Q-41-34-31-4Q-4 4 6 19Q28 4 41 13Q52-11 84-19L88 39 29 56-30 41-81 56Z','#54b1ae')+
      P('M-3-18Q15-41 34-19L24-2-4-5Z','#b7c668')+
      L('M-70 34C-80 17-28-25-14 2C-6 28 45 38 55-22',snow,4).replace('<path','<path stroke-dasharray="6 8"')+
      L('M39-35l31 25M43-12l25-27',red,7)+dots(cream,[[-57,29,4],[-40,19,3],[41,37,4]]),r);
  }
  // The reflected sky and rim of light are painted inside the iris, even on tiny faces.
  let eyeColor;
  function iris(x,y,k,expression='curious',look=0,edge=ink,tilt=0){
    const dark=edge===snow;
    if(['wink','happy','sleep'].includes(expression)){
      const closed=expression==='sleep';
      return g(x,y,k,
        P(closed?'M-21-3Q0 16 19-4Q1 23-21-3':'M-20 8C-16-13 9-21 20 7Q0-11-20 8',edge)+
        L(closed?'M-12 5l-6 6M-6 8l-1 6':'M-15-1l-6-4M-11-5l-4-6',edge,2.7),tilt);
    }
    const [rim,pool]=eyeColor||['#8d409a','#51edfc'];
    return g(x,y,k,
      E(0,0,20,25,grad('#ddc9f9','#ffffff','#fffef6'))+
      g(look,0,1,E(0,-1,16.9,23.5,grad('#201441','#382567',rim,pool))+
        E(0,-5,13.7,17.1,'#211436')+
        P('M-15 9Q-3 23 14 9Q2 33-15 9',pool)+
        P('M-10 15Q-2 22 10 15Q-1 25-10 15','#ffffdfba')+
        many(5,j=>g(0,0,1,E(0,18,1,1.8,'#ffffe990'),32*j-64))+
        E(-6,-11,6.6,7.7,'white')+C(3,-16,2.6,'white')+C(7,8,3.8,snow)+
        glint(7,-4,.24,'#fff6bb',12)+C(-8,7,1.6,snow))+
      P('M-20 4C-25-37 16-40 20-5C15-30-18-32-20 4',dark?'#211936':edge)+
      P('M-14 17Q-1 30 14 17Q0 34-14 17',dark?'#d992bd':'#722e58'),tilt);
  }
  const cheek=(x,y,k=1,c='#ff7492')=>g(x,y,k,bloom(0,0,30,c,.87,18)+
    L('M-10 3l3-6M-1 4l4-7M8 3l3-6',cream,2.4)+C(15,-3,1.7,snow),-10);
  const grin=(x,y,k,c=ink)=>g(x,y,k,
    P('M-15-3Q1 4 16-4C12 21-10 21-15-3',c)+
    P('M-10 0Q1 4 11-1Q1 8-10 0',snow)+P('M-8 9Q-1 4 8 9Q1 17-8 9','#ff7184'));
  // Aru and Nox. The gait sheets separate front/back legs and mane from
  // the head so a bow, a bank, a trot and a nap have different silhouettes.
  function spire(x,y,k,r,darkness=false,jade=false){
    return g(x,y,k,
      P('M-16 0Q-5-81 4-77C13-74 17-11 16-2Q5 9-16 0',diag(...(jade?['#ecff94','#85ed70','#1baa94']:darkness?['#fffbdc','#dccbff','#9891ea']:['#fffac0','#ffd25c','#e97c2e'])),jade?'#116974':darkness?'#493979':'#aa5932',3)+
      L('M-8-45Q-2-42 9-49M-11-29Q-3-26 12-36M-14-13Q0-9 13-21',jade?'#419977':darkness?'#9779bf':'#df8933',2.7)+
      L('M-10-19L-5-40M-2-53L2-67','#fffcd2',3)+
      glint(6,-72,.56,'#fffada'),r);
  }
  function pony(night,pose){
    const glow=night?'#9dfbff':'#fff7b2',edge=night?'#272150':'#914759',
      coat=night?grad('#5562a3','#394591','#262c63'):grad('#fffde8','#fff8ee','#e8c7d7'),
      shade=night?'#27295a':'#d99fb7',blush=night?'#fa8db4':'#ff8480',
      rim=night?'#e1fdff':'#fff9c1',
      hoof=night?diag('#99feff','#4fd6f3','#5365ba'):diag('#e74d32','#ffd344','#ff9443');
    const nap=false,sit=pose===1,air=false,leap=false,point=pose===3,bow=pose===0,up=pose===2,jig=false;
    const plates=UnicornArt.plates(false,night,nap);
    defs.set(night?'moon':'day',['unicorn',plates.defs]);
    const tail=g(-68,sit?75:33,1,g(-189,-242,.69,plates.tail),[3,-13,15,-18][pose]);
    const leg=(x,y,r,k=1,far=false)=>g(x,y,k,
      P('M-17-10C-27 4-18 17-11 28C-8 39-17 53-12 67Q3 74 19 63C20 44 14 31 19 17Q26 3 19-6',far?shade:coat,edge,3.5)+
      P('M-12 52Q1 55 18 48L22 66Q6 77-15 69Z',hoof,edge,3.3)+L('M-10 55Q4 58 16 51',rim,2.4)+glint(6,61,.38,rim)+P('M-13 9Q-6 28-9 47Q-1 35-13 9',rim),r);
    const tucked=(x,y,k,r,far=false)=>g(x,y,k,
      P('M-13-11C-27-4-23 23-19 31Q-15 42 13 34L40 28Q46 18 40 3L6 4L4-6',far?shade:coat,edge,3.5)+
      P('M27 5L41 2Q49 12 46 27L30 31Z',hoof,edge,3),r);
    const rear=sit?tucked(-37,76,1,6,true)+leg(27,56,-23,.85,true):
      air||leap?leg(-48,47,51,.88,true)+leg(36,29,-43,1,true):
      bow?leg(-45,46,16,1,true)+tucked(20,65,1,12,true):
      leg(-25,58,-12,.94,true)+leg(49,57,-4,.93,true);
    const neck=sit?'M-82 74C-85 28-23 9-25-37L72-32C54-9 77 17 58 66Q46 114-12 110Q-86 115-82 74Z':
      'M-94 36C-89-17-20 1-28-50L72-34C55 2 81 13 66 44Q56 74 12 76Q-23 79-47 83Q-96 87-94 36Z';
    const body=P(neck,coat,edge,4)+
      P('M-27-39Q13-16 61-28L64-9Q29 19 5 48Q26 10-19 10Z',shade)+
      P('M-33 22Q-77 21-74 45Q-92 23-46 6Z',night?'#758dd8':snow)+
      g(-53,sit?49:29,.83,night?P('M-6-16Q-15 8 15 9C-4 30-32-3-6-16',glow)+glint(6,-8,.62,glow):star(0,0,.79,hoof,-15),-11)+
      dots(hoof,[[-71,sit?41:20,2],[-38,sit?47:23,2.4]]);
    const fore=[
      leg(-73,40,20,1.08)+tucked(34,58,1.1,-13),
      tucked(-57,77,1.12,-4)+leg(28,52,-51,.94),
      leg(-68,49,10,1.08)+tucked(31,43,1.04,-97),
      leg(-75,47,-2,1.08)+leg(44,40,-61,1.05)
    ][pose];
    const mane=g(-15,0,1,g(-248,-203,.65,plates.mane),air?13:sit?-10:0);
    const head=g(nap?24:bow?54:24,nap?23:bow?10:-40,1,
      g(-289,-185,.66,plates.head),[31,14,-12,4][pose]);
    return g(17,16,.91,tail+rear+body+fore+mane+head,0);
  }
  // Pose data contains actual limb and face changes, not whole-sprite turns.
  // The four actions are inspecting a speck, carrying suds, catching a
  // sparkle and wiping. The face, shoulders and feet are articulated separately.
  function acting(p){
    return {sit:p===1,bow:p===0,point:p===3,show:p===1,high:p===2,joy:p===2,dance:p===3};
  }
  function panda(pose){
    const {nap,sit,hop,fly,bow,read,wave,point,show,high,joy,dance}=acting(pose);
    const fur=grad('#77558c','#392d59','#221c3e','#433060'), trim='#251934',chin='#e0bbde',milk=diag('#fffac2','#fffef8','#fff5f4','#dbb8e4'),
      leaf=diag('#eaff78','#4df8a7','#0cc796','#046281');
    const toe=(x,y,k,r)=>g(x,y,k,
      P('M-21-26Q-1-45 19-25Q40-3 30 18Q18 32-15 28Q-43 25-32 3Z',fur,trim,4)+
      L('M-26 8Q-28 1-20-6','#89718f',3)+
      L('M7 17l-2 7M19 14l-2 7','#ab90a0',2.4),r);
    const pads=()=>P('M-17 1Q-6-21 7-6Q29 11 8 15Q-22 24-17 1Z','#fa957e')+
      dots('#ffd2af',[[-16,-12,4],[-3,-19,5],[11,-17,4.5],[21,-7,4.4]]);
    const paw=(x,y,r,dex=1,waving=false)=>g(x,y,dex,
      P('M-20 1C-23-23-24-49-33-52Q-42-66-25-74C-21-104 18-100 22-81Q43-70 27-48Q20-13 18 2Q5 26-20 1Z',fur,trim,4)+
      (waving?g(-1,-67,.94,pads(),5):L('M-20-76q5 14 29 9M-6-86v11M5-84l1 11','#8a7696',3))+
      L('M-17-23L-18-39','#766386',3),r);
    const ears=pair(i=>g(63*i,-77,i,
      P('M-29 18C-58-32 19-58 34-14Q47 15 14 33Z',fur,trim,4)+
      E(1,3,23,20,diag('#512c52','#ee758b','#ffb29c'))+C(12,-15,2.1,cream)+
      L('M-10-25Q9-31 22-15','#967d94',4),i*30,1));
    const head=ears+
      P('M-89-34C-82-76-54-100-25-96Q-36-103-36-114Q-19-112-11-108Q-16-114-10-120Q-1-106 17-102Q71-96 87-39L91-24L96-32Q101-20 96-12L102-15C107 18 82 48 53 51Q9 66-37 55C-76 50-102 28-102-11L-93-8Q-102-23-97-36L-90-28Z',milk,trim,4.4)+
      P('M-88 8Q-79 32-37 35Q27 59 87 18Q69 57 7 55Q-74 54-88 8Z',chin)+
      P('M-84-36Q-73-91-22-92Q-64-81-84-36M-21-106Q-6-94 13-98Q-1-90-21-106','#fffac5')+
      P('M-93 2Q-85 28-56 37Q-83 34-93 2M91 4Q81 24 61 36Q88 27 91 4','#ffddbf')+
      pair(i=>g((i<0?-32:53),-10,i,
        P('M-24-19C-10-49 14-37 29-16C56 19 29 38 7 28Q-36 19-24-19Z',fur,trim,2.4)+
        (nap||joy||(dance&&i<0)?iris(-4,-2,1.02,nap?'sleep':'happy',0,snow):iris(-4,-2,1.02,'open',i*2,snow,i*-8))+
        L('M-8-42Q6-52 15-42','#77516a',3.3),0,i===1?.9:1))+
      cheek(-56,14,1.05)+cheek(72,10,.68)+
      E(14,18,31,20,grad('#fffefa','#fff2e4'))+
      P('M1 6Q14 0 25 6Q29 11 15 16Q4 14 1 6Z',grad('#7a405f','#311633'))+
      L('M6 9L11 8','#ac8799',2.4)+
      (nap||read?L('M15 16Q11 28 3 21M15 16Q21 27 26 21',ink,3.3):
        L('M1 20Q16 30 31 18',ink,3.5)+grin(17,21,1))+
      bloom(14,-137,58,'#b3ff4a',.53)+
      g(4,-89,1,P('M-17 1Q-9-67 3-80Q10-86 16-2Q4 6-17 1',ramp(['#019983','#90ff69','#ffffb9','#44efab','#028379'],'h'),'#146159',3)+
        L('M-12-17Q-1-24 14-17M-9-36Q0-42 12-36M-4-53Q4-59 9-54','#057b75',2.6)+
        L('M-9-14Q-1-18 10-15M-7-33Q3-37 9-33M-3-50L7-52',cream,2)+sparks(9,-79,.78),12)+
      g(-13,-89,.81, P('M0 0Q-25-6-37-25Q-4-25 0 0M11 1Q26-22 49-20Q44-2 11 1',leaf,'#13755d',3)+
        star(8,0,.75,yellow,-8)+glint(6,-2,.36,snow));
    const body=P('M-62 19Q-54 1 5 1Q57 5 61 36Q78 96 40 112C-2 128-83 111-72 72Z',milk,trim,4.3)+
      P('M-62 19Q-47 5 3 7L53 15L65 51Q23 77-68 46Z',fur,trim,3.5)+
      E(-27,79,22,17,'#fff9e9')+L('M-47 85Q-35 104-14 102',chin,4);
    const scarf=P('M-43 44Q-114 19-126 64L-104 61L-103 76Q-89 66-59 70Z',leaf,'#1b595a',3.5)+
      P('M-57 14Q16 39 61 10L63 37Q59 52 21 55L1 78-35 55Q-80 46-57 14Z',leaf,'#1b595a',3.4)+
      P('M-116 51Q-94 31-63 46Q-86 43-116 51M-49 36Q-26 50 42 35Q-8 56-49 36','#c9ff80')+
      L('M-54 42Q-4 64 48 43M-12 57L1 65L21 48','#a3f598',2.4)+
      many(5,j=>glint(-43+j*20,44+Math.sin(j*.79)*8,.23,cream));
    const legs=sit||bow?pair(i=>g(i*44,98,.9,E(0,0,31,36,fur,trim,4)+pads(),i*26)):
      hop||fly||dance?toe(-52,92,1,44)+toe(49,fly?68:96,.99,-42):
      toe(-41,110,.97,9)+toe(40,109,.92,-17);
    const arms=paw(-48,41,[-137,-191,-75,-112][pose],.92,joy)+
      paw(46,45,[102,123,55,96][pose],1.05,true);
    const face=g([22,9,-7,12][pose],[-6,-24,-42,-26][pose],.98,head,[21,5,-12,12][pose]);
    const charm=g(4,59,.95,C(0,0,11,'#ea7950',trim,2)+star(0,-1,.44,cream)+
      (read||nap||bow?'':key(14,24,.43,show?-37:-14)));
    return g(0,13,.98,legs+body+arms+scarf+charm+(read?chart(6,84,.82,8):'')+face);
  }
  function mirror(x,y,k,r=0){
    return g(x,y,k,
      R(-7,13,14,43,6,'#eb9540','#8c4840',3)+
      E(0,0,28,34,'#ffd75a','#8f4e31',4)+
      E(0,-1,22,28,diag('#67b9d1','#c6feff','#62acea'),'#da7c3a',2.8)+
      L('M-17 3L3-21M-8 9L6-8','#edffff',5)+star(1,30,.4,cream)+glint(23,-15,.77,snow),r);
  }
  function mac(pose,item){
    const {nap,sit,hop,fly,bow,read,wave,point,show,high,joy,dance}=acting(pose);
    const down=diag('#fffca8','#ffe545','#ffb326','#ef6528'), bill=grad('#ffde56','#ffa321','#ef5237'),rim='#963d38',
      navy='#21355d',blue=diag('#4cc8d8','#2676b9','#3a439b'),leather=grad('#dc7d39','#ae4830');
    const foot=(x,y,k,r)=>g(x,y,k,P('M-14-26Q-3-31 8-24L12-11Q24-16 42 1Q46 15 31 12Q23 24 11 17Q-4 23-22 14Q-31 6-17-9Z',bill,rim,3.5)+
      L('M27 8Q16 1 9 2M8 11Q-2 3-9 4','#c15434',3),r);
    const wing=(x,y,k,r,folded=false)=>g(x,y,k,folded?
      P('M-18 17C-34-4-16-37 22-30Q39-31 35-20Q55-10 38-1Q56 17 32 18Q26 36-4 28Z',down,rim,3.7)+
      L('M17 0Q29 0 38-3M11-16L29-18','#e47a30',3):
      P('M-19 8C-35-32-14-73 1-94Q16-105 18-86Q30-89 33-72Q49-69 41-48Q43-28 26-5Q15 12-4 13Z',down,rim,3.7)+
      L('M11-58Q19-75 18-86M22-43Q34-62 33-71M-12-47Q-2-64 4-70','#de7a33',3.3)+
      L('M0-83l4-7','#ffffc4',4),r);
    const far=wing(42,34,1,[106,127,45,91][pose]);
    const hat=g(-16,-67,1,
      P('M-57-2C-112-30-80-66-56-67Q-47-87-17-84Q12-96 37-77C85-78 93-31 57-12Z',blue,navy,4)+
      P('M-72-45Q-58-73-37-60Q-7-91 26-70Q-10-64-30-43Q-57-50-72-45','#ace8dc')+
      L('M-39-39Q-38-50-21-61M48-36Q48-56 34-65',navy,2.6)+
      P('M-60-15Q0-34 60-27L65-4Q-4-4-61 8Z',navy,navy,4)+
      L('M-56-8Q-7-26 59-20','#ffd957',5)+
      L('M-49-2Q-4-17 59-14','#fefea1',1.8)+
      P('M-78-38Q-77-64-51-60Q-65-57-78-38M-17-72Q14-96 42-69Q16-80-17-72','#fffec3')+
      many(5,j=>C(j*8+23,-21,1.5,cream))+
      P('M-39-2Q60-21 105-9C100 9 44 14-39 3Z',blue,navy,4)+
      L('M27 4Q68 8 96-6','#79d9ff',3)+
      C(8,-30,20,'#feaf47',navy,3)+C(8,-30,15,navy)+
      star(8,-31,.66,diag('#fffe92','#ff9022'),-9)+glint(21,-47,.66)+shine(8,-30,1.06),-10);
    const face=P('M-79-40C-74-126 74-128 76-35Q98-14 77 17C46 68-56 58-87 20Q-76 23-70 18Q-93 10-95-13L-84-7Q-95-18-91-38L-82-29Z',down,rim,4)+
      P('M-64-31Q-59-62-23-57Q31-73 52-45Q81 5 50 24Q-2 56-46 22Q-73 20-67-11Z',grad('#ffce4d','#fff3a7','#ffe86e'))+
      P('M-74-34Q-78 3-49 15Q-83 7-74-34','#fffec4')+
      iris(-7,-17,1.13,nap?'sleep':joy?'happy':'curious',2)+iris(54,-23,.73,nap?'sleep':joy?'wink':'curious',1,ink,-4)+
      L('M-19-49Q-9-54 1-50M44-51Q53-58 61-52',rim,3.3)+
      cheek(-41,5,1.01,'#f78841')+cheek(65,-5,.61,'#fa7639')+
      (nap?P('M3 8Q36-9 76 1Q107 3 95 17Q67 33 32 20Z',bill,rim,3.8):
        P('M16 12Q33 40 63 36C97 36 96 11 83 9Z',bill,rim,3.8)+
        P('M17 9Q41 36 76 27Q85 24 85 13Z','#962b3a')+E(55,23,14,4,'#ff746d')+
        P('M-1 6Q10 10 17 5Q42-13 60-5C68-3 74 1 88 0Q108-1 104 8Q99 19 75 20Q43 24 18 14Q6 16-1 6Z',bill,rim,3.5)+
        E(53,2,4.4,2.7,'#ad4e2a')+L('M28 3Q36-3 43-2','#ffec7a',3))+
      hat;
    const body=P('M-60 39Q-55 6-7 6Q64 2 74 64Q80 108 16 118C-52 125-90 108-111 63Q-104 53-86 60L-98 45Q-80 38-60 39Z',down,rim,4)+
      E(22,76,45,36,'#ffefab');
    const scarf=P('M-30 47C-90 14-99 54-144 5Q-112 66-74 60Q-110 64-131 89Q-95 70-68 80Z',grad('#fa624e','#e13338'),rim,3.5)+
      P('M-52 27Q0 41 59 15Q72 37 40 49L20 72Q-42 65-52 45Z',grad('#fc7660','#df3442'),rim,3.6)+L('M-36 41Q-17 50 25 45','#ffb45c',3.6);
    const bag=g(-44,78,.97,
      L('M83-49C25-31 10-11-7 12','#773431',17)+L('M83-49C25-31 10-11-7 12','#da8340',10)+
      R(-34,-21,73,56,14,leather,'#813932',3.4)+
      feath(-26,-27,.58,-26,'#6fe1d7')+feath(-15,-36,.68,2)+
      P('M-36-16Q6-23 42-15L37 5L3 15L-30 5Z',grad('#ffc05a','#d57432'),'#803e32',3.4)+
      R(-4,1,15,20,4,'#ffcc42',rim,2.5)+C(3,10,3.5,cream),-12);
    const front=wing(-48,42,1.02,[-97,-147,-75,17][pose],pose===3);
    const legs=foot(-37,sit?99:112,.93,sit?30:hop||fly?73:19)+foot(31,sit?96:116,1,sit||hop?-31:fly?52:-10);
    const held=read?chart(50,72,.72,8):item==='mirrors'?mirror(143,-8,1.42,22):'';
    const head=g(bow?22:0,nap?14:bow?7:-24,1,face,[19,7,-15,11][pose]);
    return g(0,6,.99,legs+far+body+scarf+bag+front+held+head);
  }
  function bip(pose,item){
    const {nap,sit,hop,fly,bow,read,wave,point,show,high,joy,dance}=acting(pose);
    const edge='#173b58',metal=diag('#b1ffed','#51e4d0','#1698ac'),brass=diag('#fff091','#ffa842','#ec5b31'),joint='#495571';
    const arm=(x,y,r,k=1,open=false)=>g(x,y,k,
      P('M-15 4V-64H16L14 3Z',joint,edge,4)+
      many(4,i=>R(-16,-59+13*i,32,11,5,metal,edge,2.4))+
      R(-22,-68,44,18,6,brass,edge,4)+
      (open?P('M-20-64Q-49-80-37-91Q-30-96-22-86Q-32-114-21-115Q-14-117-8-94Q-9-128 3-123Q12-119 9-94Q20-119 27-110Q38-101 20-70Z',metal,edge,4):
        P('M-20-64Q-43-91-21-103Q-10-98-18-90Q-6-68 8-89Q-4-112 16-106Q39-86 20-65Z',brass,edge,4))+
      L('M-11-60h18',cream,3),r);
    const boot=(x,y,k,r)=>g(x,y,k,
      R(-18,-35,33,43,8,joint,edge,4)+R(-21,-34,40,9,4,'#6781a1',edge,2.6)+
      P('M-24 10L-22-11Q-12-23 7-18L35-9Q45-3 38 14Z',brass,edge,4)+
      R(-26,7,65,13,6,joint,edge,4)+L('M12-10L24-6',cream,4),r,1);
    const back=pair(i=>boot(i*37,sit||bow?103:119,i,sit?i*-22:fly||hop||dance?i*-42:0))+
      arm(-45,29,[-111,-198,-81,-132][pose],1,wave||joy)+
      arm(48,27,[98,129,53,91][pose],1.11,true);
    const shell=R(-58,9,116,94,34,metal,edge,4)+R(-53,16,104,75,31,grad('#fffde5','#ffd598'),edge,3.1)+
      R(-27,35,52,40,10,joint,edge,3)+
      L('M-19 52L-10 52L-3 43L3 67L10 51H19','#8dffe1',3)+
      pair(i=>C(i*39,54,5,brass,edge,2))+
      many(3,i=>R(i*17-24,82,12,4,2,edge));
    const face=pair(i=>R(i*92-15,-22,27,54,10,brass,edge,4)+C(i*92,2,7,cream,edge,2.7))+
      L('M-15-52L-26-96',edge,10)+L('M-15-52L-26-96',cream,3.6)+
      bloom(-29,-104,40,'#feea7b',.85)+C(-29,-104,15,brass,edge,4)+C(-35,-109,6,cream)+
      P('M-88-29Q-86-72-46-76Q-5-82 48-72Q87-68 89-25L87 22Q86 59 33 61L-42 57Q-88 53-89 15Z',metal,edge,4.8)+
      L('M-78-37Q-75-63-41-66L-22-67','#e5ffeb',6)+C(-11,-68,3,snow)+
      P('M-66-19Q-64-49-26-49L50-45Q75-42 74-11L72 11Q71 42 37 43L-33 42Q-66 37-67 13Z',grad('#18345a','#213e65','#156778'),edge,4.5)+
      P('M-60 0L-60-21Q-55-43-28-43L47-40Q63-36 66-31Q4-40-60 0Z','#467c98')+
      P('M-81 17Q-76 47-49 46L57 49Q77 45 82 24Q84 59 35 56L-46 53Q-82 49-81 17','#146286')+
      L('M-72-23Q-69-54-26-55L42-50M-55 39Q-31 50 40 48','#a4ffef',2.8)+
      many(3,j=>C(-38+8*j,-60,2.35,j?'#1686ac':cream))+
      pair(i=>C(i*77,20,4,brass,edge,1.6)+L('M'+(i*77-1)+' 21l2-2',edge,1))+
      P('M-56 4L-13-41H0L-52 12M-44 17L8-41H14L-43 25','#b8ffff29')+
      pair(i=>g(i*36+9,-5,i<0?1:.86,
        nap||joy?iris(0,1,.75,nap?'sleep':'happy',1,'#8dfff5'):
        bloom(0,0,30,'#49fff4',.6)+E(0,-2,11,18,grad('#e1fff2','#67ffe3'))+C(-3,-8,4,snow)+glint(5,4,.34,snow)))+
      L(nap?'M3 18q6 3 12 0':'M-4 15Q7 32 19 14','#9ffff3',4)+
      pair(i=>g(i*47+7,17,1,L('M-8 3l3-6M0 3l3-6M8 3l3-6','#ff9781',3)))+
      star(54,-56,.6,yellow,4);
    return g(0,2,1,back+shell+(read?chart(2,89,.87,10):'')+
      g(bow?19:3,bow||nap?-13:-43,1,face,[24,11,-11,8][pose]));
  }
  // Vela wears these bronze reading glasses in every light. The pinions
  // spread radially on the gliding poses and tuck in at the nest.
  function vela(pose,item){
    const {nap,sit,fly,read,wave,point,show,high,joy,dance}=acting(pose);
    const bark='#572f48', wing=grad('#bb5f47','#8d4354','#613255'), plum=grad('#f39c54','#c76442','#8f4658');
    const fan=(x,y,k,r)=>g(x,y,k,
      many(5,j=>g(0,0,1,P('M11 5Q-16 38-105 32Q-128 22-112 6Q-75-13-7-13Z',j%2?'#9e4861':wing,bark,3.8)+
        P('M-108 11Q-75 2-21-3Q-69 1-109 23Q-116 19-108 11','#ffb46f')+
        L('M-92 4Q-97 15-88 30','#e87756',3.3),j*16-14,1.08-j*.08))+
      P('M2-18C-8-51-101-75-127-42Q-136-32-115-29Q-128-12-101-6Q-100 10-81 9Q-82 29-63 26Q-49 57-16 44Q6 35 2-18Z',plum,bark,3.7)+
      P('M-114-41Q-86-52-54-43Q-28-39-16-9Q-58-43-114-41','#ffca77')+
      L('M-93-28Q-98-15-72-16Q-72-1-56 1Q-55 16-38 13','#ffe5a7',4),r,Math.abs(k));
    const folded=(x,y,k,r)=>g(x,y,k,
      P('M21 0Q15-32-14-31Q-55-23-44 66Q-34 95-21 73Q-1 86-4 55Q13 63 18 42Q28 19 21 0Z',wing,bark,4)+
      L('M-35-1Q-25 16-13 3Q-10 21 6 12M-29 31Q-16 42-7 29','#f9b168',3.7),r,Math.abs(k));
    const one=fly||joy||wave||dance?fan(-44,29,fly?1.15:.99,30):folded(-51,45,.96,[-32,24,7,-13][pose]);
    const two=fan(47,30,-.85,[16,23,-36,5][pose]);
    const face=P('M-78-47Q-84-50-95-91Q-95-111-76-102L-32-80Q-5-95 34-82L79-108Q104-110 87-70L79-50C116 35 50 61 6 63Q-54 64-77 30Q-101-8-78-47Z',plum,bark,4)+
      P('M-86-95Q-63-86-50-70L-71-64ZM53-72Q61-77 87-97Q78-74 70-65Z',diag('#ffb384','#ff6778'))+
      pair(i=>g(0,0,i,P('M44-60Q66-53 77-75L70-59Q84-60 87-68Q80-48 59-48','#ffe794'),0,1))+
      P('M1-36C-39-89-85-39-74 6Q-68 49 1 57Q68 48 78 8C92-57 29-74 1-36Z',grad('#ffe7ae','#ffe7ca','#ffc982'))+
      pair(i=>g(i*38+3,-2,i,P('M8-21Q22-13 31-27Q29-12 16-10L29-11Q23-5 16-5','#51223d'),0,1))+
      pair(i=>iris(i*38+3,-2,i<0?1.11:1.04,nap?'sleep':joy?'happy':'curious',high?1:0,ink,i*7))+
      pair(i=>cheek(i*54,25,.75,'#fe7260'))+
      many(3,i=>g((i-1)*15,-62+(i%2===0?0:8),.9,P('M-7-11L7-12Q4-1-1 2Z','#ffcf80'),(1-i)*18))+
      L('M-74-7L-89-17M-3-7Q5-15 10-7M77-9L89-18','#5c3448',7)+
      pair(i=>g(i*38+3,0,1,C(0,0,34,'#dae9fa0f','#543045',7)+C(0,-1,34,'none','#ffb642',3.6)+
        L('M-29-11Q-25-24-11-28','#fff7a4',4.7)+
        P('M-32 1L0-32Q10-32 15-28L-27 17Z','#ffffef36')+glint(22,-26,.52)))+
      P('M-9 13Q0-2 17 10Q18 20 4 33Q-10 23-9 13Z',diag('#ffd954','#f08234'),bark,3)+
      L('M-4 13l4-2',cream,3)+
      g(-65,-65,.85,flower(0,0,.68,-3,'#ec4e5e')+leaf(-12,-7,.71,-89,'#6fb051'));
    const body=E(0,42,70,83,plum,bark,4)+E(0,57,51,59,grad('#ffe7ad','#ffb663'))+
      many(3,j=>many(3-j,i=>g((i-1)*24+j*12,56+j*16,1,
        P('M-10-4Q0 3 10-4Q6 7 0 7Q-8 7-10-4',j%2?'#e98b52':'#f6a05a'))))+
      pair(i=>g(i*30,116,1,
        P('M-17 1Q-17-12-4-10C6-17 17-11 19 0Q18 19 11 13Q3 23-5 15Q-15 21-17 1Z','#f99f39',bark,3.5)+
        L('M-6 2l1 11M6 4l1 9','#ae573d',2.7),fly?i*-31:i*7));
    return g(0,6,1,(fly?one+two:'')+body+(!fly?one+two:'')+
      (read?chart(3,78,.86,-4):'')+
      g(nap?-13:3,nap?6:read?-16:-39,1.04,face,[19,6,-14,12][pose]),nap?-6:0);
  }
  function kitten(who,pose){
    const {nap,sit,hop,fly,bow,read,wave,point,show,high,joy,dance}=acting(pose);
    const [rim,light,base,shade,tiger,scarf]={
      C:['#793b4e','#ffcc7b','#f78b38','#d95842','#ad4437','#df3848'],
      Z:['#262b63','#89e8fc','#449bd5','#3a5bb3','#394797','#e85057'],
      T:['#211833','#565071','#373152','#241f41','#201935','#e69d36']
    }[who];
    const coat=diag(light,base,shade,who==='T'?'#674074':'#994988'), stripe=who==='T'?'#ffcdab':rim;
    const paw=(x,y,r,k=1,far=false)=>g(x,y,k,
      P('M-15-11Q-11-24 13-16Q23-9 14 29Q17 35 11 41Q-18 50-16 31Z',far?shade:coat,rim,3.3)+
      L('M-12 3Q2 6 9 2M-11 16Q1 20 10 15',tiger,4.4)+
      P('M-16 26C-3 20 16 26 21 36Q21 50 11 49Q0 56-8 51Q-23 51-16 26Z',cream,rim,3.3)+
      L('M1 43L1 50M11 40L11 48','#c8847d',2.5),r);
    const foot=sit||nap?pair(i=>g(39*i,103,.94,E(0,-7,26,30,cream,rim,3)+
      E(0,0,11,8,'#ed836b')+dots(peach,[[-13,-11,3.5],[-3,-17,4.3],[9,-14,4]]),i*20)):
      hop||fly?paw(-48,65,58,.92,true)+paw(-16,77,22,1.05):
      paw(-41,77,dance?55:11,1)+paw(37,76,dance?-24:-13,1.0,true);
    const long=hop||fly;
    const tail=g(-29,72,1,
      P('M9-15C-92-4-44-138-133-123Q-157-122-149-99Q-147-89-122-89C-78-89-117 32 5 18Z',coat,rim,4)+
      P('M-127-119Q-157-125-146-99Q-132-87-118-92Q-102-106-105-113Q-111-119-127-119Z',cream)+
      L('M-91-102Q-91-89-106-79M-75-77Q-77-68-99-58M-70-51Q-76-45-91-39M-61-32Q-69-22-81-18',tiger,7),
      long?-30:nap?-30:dance?25:-12);
    const body=P('M-53 40Q-35 3 15 4Q52 4 59 59Q60 107 7 114Q-78 115-53 40Z',coat,rim,4)+
      P('M-19 35Q13 14 34 36Q55 94 18 103Q-35 111-19 35Z',cream)+
      P('M-27 21Q-91 19-107-13Q-110 19-93 28L-114 39Q-66 59-38 46Z',scarf,rim,3.3)+
      P('M-40 10Q9 37 51 9L55 32Q41 52-9 48Q-43 45-40 10Z',scarf,rim,3.2)+
      L('M-27 33Q-12 44 31 36','#ffe4a1',3)+
      C(11,54,10,yellow,rim,2.4)+C(8,51,4,snow)+L('M11 56V63',rim,3);
    const arms=paw(-39,42,[44,12,95,16][pose],1.06)+paw(43,39,[-79,-46,-129,-96][pose],1.21,true);
    const head=P('M-81-47C-88-71-89-104-73-112Q-61-120-36-95L-20-77Q-17-83-24-92Q-6-90 3-83L1-91Q15-88 26-75Q50-107 71-109Q89-105 79-43Q94-17 89-3L96-8Q95 35 47 50Q1 67-53 48Q-89 34-96-3L-88 3Q-91-24-81-47Z',coat,rim,4.3)+
      P('M-69-52Q-78-77-70-96Q-54-92-40-71ZM43-70Q57-90 68-93Q74-75 65-52Z','#ff9e9c',rim,2.6)+
      pair(i=>g(0,0,i,P('M43-68L65-88L61-76Q56-75 51-65L67-71L60-58Z','#ffe2b3'),0,1))+
      P('M-33-72Q-28-61-16-48L-13-75M-7-77Q-5-56 4-44Q13-55 12-75M21-74L22-52L38-68',tiger)+
      P('M-81-25L-58-16L-84-14M-85-3L-59 2L-80 12M84-21L68-14L85-12M86-2L69 1L83 9',tiger)+
      P('M-74 16C-31 21-23-12 4-7Q33 15 73 12L65 20L77 21Q62 44 31 48Q-44 58-74 16Z',grad('#fffbdf','#ffd5af'))+
      iris(-29,-14,1.1,nap?'sleep':joy?'happy':'curious',2,who==='T'?snow:ink,4)+
      iris(44,-17,.92,nap?'sleep':joy||wave?'wink':'curious',2,who==='T'?snow:ink,-7)+
      L('M-47-39Q-37-48-27-44M39-45Q48-48 54-41',stripe,3.2)+
      cheek(-52,10,.88)+cheek(61,6,.68)+
      dots(ink+'99',[[-19,15,1.3],[-25,12,1.9],[28,9,1.6],[33,13,1.5]])+P('M-3 6Q3-2 15 3Q19 7 7 15Q0 12-3 6Z','#f87972',rim,2.3)+
      L('M7 14Q1 26-13 17M7 14Q20 25 25 14',ink,3.3)+(!(nap||high||sit)?grin(7,19,.78):'')+
      pair(i=>g(i*61,14,i,L('M0 0L42-14M-1 6L53 5M0 12L33 23',who==='T'?cream:rim,2.6),0,1))+
      (who==='Z'?g(-60,-56,.76,star(0,0,1,yellow,-15)+glint(-5,-5,.56)):who==='T'?g(-46,-55,.65,P('M-9-17Q-10 10 18 4Q8 23-10 14Q-27 4-9-17',cream)):'');
    return g(0,10,1,tail+foot+body+arms+
      g(long?47:nap?8:bow?31:2,nap?29:bow?5:long?-21:-30,1,head,[20,9,-16,11][pose]),long?-7:0);
  }

  const leaf=(x,y,k,r,c='#30a974',line='#cdf27b')=>stamp('leaf'+c+line,()=>
    P('M-3 2Q-8-27 21-26Q34-25 43-37Q39 0 2 4Z',diag(line,c,c))+
    P('M4-9Q12-26 34-28Q16-22 4-9','#fffdbc85')+P('M3 0Q15-18 39-30Q35-7 3 0Z','#512e5b27')+
    L('M-4 5Q15-12 30-22M10-7L10-16M17-12L27-10',line,1.65),x,y,k,r);
  const flower=(x,y,k,r=0,c='#fff6d5')=>stamp('petal'+c,()=>
    many(6,i=>g(0,0,1,P('M0 0C-8-5-23-21-10-30Q-4-34 0-30Q8-36 13-27C22-15 6-1 0 0',
      grad(snow,c,c,'#ea645e'))+P('M-11-18Q-13-30-2-29Q-10-26-11-18M1-9L6-23L0-16L-4-19Z','#fffbc290'),60*i))+
    C(0,2,12,'#ba214744')+many(10,j=>g(0,0,1,C(0,-12.3,1.55,cream),36*j))+
    C(0,0,11,diag('#fff879','#ffbf14','#f16a31'))+C(-3,-4,3.8,snow),x,y,k,r);
  function companion(who,pose){
    reset(97+pose);
    eyeColor=({B:['#8056c6','#47fff0'],M:['#2566c8','#6ff6fc'],V:['#b55836','#ffde57'],
      T:['#008e92','#b7ff93'],Z:['#7536bf','#feadff']})[who];
    const unicorn=who==='A'||who==='N';
    const friend=unicorn?pony(who==='N',pose):who==='B'?panda(pose):who==='M'?mac(pose):
      who==='V'?vela(pose):who==='R'?bip(pose):kitten(who,pose);
    const props=[
      // Wide inspection lens, with a split reflection and striped wood handle.
      g(117,-7,.89,L('M-17 33L-39 77',ink,18)+L('M-17 33L-39 77','#e77138',11)+
        C(0,0,45,'#adffff74',ink,11)+C(0,0,45,'none',yellow,6)+
        L('M-32 1Q-32-24-9-31M-23 13L4-13',snow,5)+glint(27,-32,.75)),
      g(97,116,.87,P('M-54-42L-40 32Q0 49 40 32L54-42Z',diag('#6ae5d8','#108baa'),ink,4)+
        E(0,-42,54,13,'#31618e',ink,4)+many(10,j=>C(roll(-42,42),roll(-64,-41),roll(10,18),grad(snow,'#7ae4ff'),'#497fb7',2))+
        E(0,-34,57,9,'#ffb035',ink,3)+L('M-45-24C-44-127 46-127 46-24',ink,6)+star(0,4,.93,cream)),
      g(138,-54,1.3,bloom(0,0,55,'#ffff74')+star(0,0,1.4,yellow,7)+glint(-5,-6,.62)+sparks(25,-25,.71)+glint(-30,20,.78)),
      g(129,72,1,P('M-41-16L-6-44 51-12 21 24-37 16Z',grad('#ffca8a','#ff8270'),wine,3)+
        L('M-36 7L17 14 42-11',cream,4)+many(5,j=>C(33+j*6,roll(-25,13),roll(4,9),'#bcffffaa',snow,2)),9)
    ];
    const body=friend+g(unicorn?12:0,unicorn?9:0,1,props[pose]);
    return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="640" height="640" viewBox="-270 -290 540 540" stroke-linecap="round" stroke-linejoin="round"><defs>'+
      [...defs.values()].map(d=>d[1]).join('')+'</defs>'+body+'</svg>';
  }
  return {companion};
})();
