// Scene coordinates refer to the 1536 × 1024 painted plates. The origin of
// each local patch is its center. Only the small dirty surfaces need masks.
const Art = (() => {
  const layouts = [
    [
      ['web',120,280,232,228], ['web',1427,278,215,203,-1],
      ['dust',476,570,165,102], ['dust',687,452,173,110],
      ['dust',1167,379,137,93], ['dust',354,781,183,117],
      ['dust',1152,760,189,101],
      ['mud',213,702,242,108], ['mud',1264,507,238,165],
      ['mud',1404,605,172,99], ['paw',494,766,101,83,-.25],
      ['paw',609,706,94,83,.36], ['paw',703,754,93,76,.47],
      ['paw',862,709,94,79,-.23], ['paw',982,755,92,75,.44],
      ['spell',796,563,446,187]
    ],
    [
      ['web',426,273,238,216,-1], ['web',1134,273,194,208,-1],
      ['dust',522,519,197,122], ['dust',1034,539,177,106],
      ['dust',356,466,138,88], ['dust',1221,736,170,103],
      ['dust',441,751,160,103],
      ['mud',994,684,213,122], ['mud',565,671,229,125],
      ['mud',809,469,220,86], ['mud',772,560,286,80],
      ['paw',566,758,116,76,-.4], ['paw',704,731,106,82,.35],
      ['paw',859,751,106,76,.3],
      ['paint',201,625,300,189], ['rust',1366,311,175,63,.15],
      ['rust',1338,410,70,202,.25], ['rust',1289,523,117,86,.18],
      ['rust',1375,598,116,41,.07], ['rust',1357,698,113,42,.1]
    ]
  ];
  const tau=Math.PI*2;
  function random(seed){
    return () => {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  }
  function disk(c,x,y,r,color,ry=r){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);c.fill();
  }
  function path(c,d,fill,stroke,width=1){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
  }
  function star(c,x,y,r,color){
    c.save();c.translate(x,y);c.scale(r,r);
    path(c,'M0 -1Q.1 -.13 .78 0Q.1 .13 0 1Q-.1 .13 -.78 0Q-.1 -.13 0 -1',color);
    c.restore();
  }
  function web(c,w,h,flip){
    c.scale(flip||1,1);c.translate(-w/2,-h/2);
    c.lineCap='round';
    const spokes=Array.from({length:8},(_,i)=>{
      const a=i/7*Math.PI*.5, l=1-.12*Math.sin(a*2);
      return [Math.sin(a)*w*l,Math.cos(a)*h*l];
    });
    let d='';
    spokes.forEach(([x,y])=>d+='M0 0L'+x+' '+y);
    for(let n=1;n<=6;n++){
      const t=n/6;
      d+='M0 '+h*t;
      for(let i=1;i<spokes.length;i++){
        const [x,y]=spokes[i], [u,v]=spokes[i-1];
        d+='Q'+(u+x)*.425*t+' '+(v+y)*.425*t+' '+x*t+' '+y*t;
      }
    }
    path(c,d,null,'#69424777',5);
    path(c,d,null,'#fffaedf5',2.45);
    for(const [x,y] of spokes.slice(1,6)){
      disk(c,x*.66,y*.66,4,'#fffff8');
    }
  }
  function dust(c,w,h,rand){
    c.scale(w/180,h/110);
    disk(c,0,33,86,'#59292d73',14);
    for(let i=0;i<34;i++){
      const r=rand()*6+.8;
      disk(c,rand()*174-87,rand()*96-50,r,i%2?'#725269ac':'#f6ddcbcc');
    }
    const puffs=[[-63,20,19],[58,19,23],[-36,11,30],[36,10,31],[0,2,43]];
    for(const [x,y,r] of puffs){
      c.save();c.translate(x,y);c.scale(r/42,r/42);
      let d='';
      for(let i=0;i<32;i++){
        const a=tau*i/32,rad=i%2?38:45+rand()*5;
        d+=(i?'L':'M')+Math.sin(a)*rad+' '+Math.cos(a)*rad;
      }
      const g=c.createRadialGradient(-12,-27,2,0,0,49);
      g.addColorStop(0,'#e1d4de');g.addColorStop(.48,'#a294ad');g.addColorStop(1,'#655570');
      path(c,d+'Z',g,'#513650',2.5);
      for(let i=0;i<14;i++){
        const a=rand()*tau;
        disk(c,Math.sin(a)*33,Math.cos(a)*33,rand()*3+1,'#ffebd4ad');
      }
      c.restore();
    }
    for(const x of [-14,14]){
      disk(c,x,1,11,'#fff8dd',14);disk(c,x+2,3,7,'#3b2539',10);disk(c,x,0,2.8,'white');
    }
    path(c,'M-4 18Q0 14 4 18',null,'#463044',3);
    c.rotate(-.27);
    path(c,'M19 -24Q29 -62 62 -41Q50 -17 19 -24Z','#ffd15b','#96552f',2);
    path(c,'M12 -18L50 -38',null,'#ac5b25',2.5);
  }
  function paw(c,w,h,rotation){
    c.rotate(rotation);c.scale(w/100,h/90);
    for(const [x,y,r] of [[-33,-10,10],[-13,-28,11],[13,-28,11],[33,-10,10]]){
      disk(c,x,y,r,'#562e24e0',r*1.25);
      disk(c,x-2,y-4,r*.61,'#9b5335c4',r*.64);
    }
    path(c,'M-27 21Q-19 0 0 0Q20 0 27 20Q31 41 9 36Q0 33 -9 36Q-33 41 -27 21','#74402aee','#522c20',2);
    path(c,'M-19 18Q-13 6 0 6',null,'#be7950',3);
  }
  function stain(c,w,h,type,rotation,rand){
    const spell=type==='spell',rust=type==='rust',paint=type==='paint';
    const [rim,shade,mid,light,shine]={
      spell:['#46204b','#53236a','#893ab3','#c76bea','#ffccff'],
      paint:['#66241a','#932d22','#da4234','#ff8962','#ffdbc0'],
      rust:['#562816','#72321c','#ac4619','#ec7e2a','#ffbd5b'],
      mud:['#50291c','#60321c','#814422','#b76c3e','#f2ac72']
    }[type];
    c.rotate(rotation||0);
    // One scalloped puddle with gravity drips and flecks around the edge.
    const g=c.createLinearGradient(0,-h*.43,0,h*.4);
    g.addColorStop(0,light);g.addColorStop(.35,mid);g.addColorStop(1,shade);
    const p=new Path2D();
    for(let i=0;i<50;i++){
      const a=tau*i/50, r=.29+.13*rand();
      const x=Math.cos(a)*w*r,y=Math.sin(a)*h*r*.82-h*.04;
      p.moveTo(x+w*.08,y);p.ellipse(x,y,w*.08,h*.115,0,0,tau);
    }
    p.moveTo(w*.37,0);p.ellipse(0,-h*.04,w*.37,h*.31,0,0,tau);
    if(!rust)for(let i=0;i<5;i++){
      const x=(i-2)*w*.15,r=4+rand()*w*.02,y=h*(.26+rand()*.19);
      p.rect(x-r,0,r*2,y);p.moveTo(x+r,y);p.arc(x,y,r,0,tau);
    }
    c.strokeStyle=rim;c.lineWidth=5;c.stroke(p);c.fillStyle=g;c.fill(p);
    for(let i=0;i<(rust?190:64);i++){
      const a=rand()*tau, d=rand()*.52;
      const x=Math.cos(a)*d*w,y=Math.sin(a)*d*h;
      disk(c,x,y,rand()*(rust?4:6)+.5,[shade,mid,light,rim][i%4]+(rust?'bc':'91'));
    }
    if(paint||rust){
      c.save();c.clip(p);
      for(let i=0;i<17;i++){
        const x=(rand()-.5)*w,y=(rand()-.5)*h;
        c.save();c.translate(x,y);c.rotate(rand()*tau);
        path(c,'M-16 -23L-6 -4 5 1 11 19 10 -1 -4 -6Z',shade+'d0');
        path(c,'M-5 -4L6 2 9 12',null,light,1.5);
        c.restore();
      }
      c.restore();
    }else{
      for(let i=0;i<7;i++){
        const x=(rand()-.5)*w*.67,y=(rand()-.5)*h*.55;
        disk(c,x,y,5+rand()*6,light,3);disk(c,x-2,y-1,3,shine,1.6);
      }
    }
    if(spell){
      for(const [x,y,r] of [[-.27,.01,19],[.24,-.12,12],[.08,.12,22],[-.06,-.2,12]]){
        star(c,x*w,y*h,r,'#ffe8b1');
      }
    }
  }
  function draw(canvas,room,index){
    const [type,x,y,w,h,angle]=layouts[room][index];
    const c=canvas.getContext('2d'), rand=random(784+index);
    const width=canvas.width=Math.ceil((w+44)/12)*12;
    const height=canvas.height=Math.ceil((h+44)/12)*12;
    c.translate(width/2,height/2);
    if(type==='web')web(c,w,h,angle);
    else if(type==='dust')dust(c,w,h,rand);
    else if(type==='paw')paw(c,w,h,angle);
    else stain(c,w,h,type,angle,rand);
    c.setTransform(1,0,0,1,0,0);
    return {c,x:x-width/2,y:y-height/2,width,height,type,
      tool:['web','dust'].includes(type)?0:['mud','paw'].includes(type)?1:3};
  }
  // Rasterize once. The effects loop only transforms and blits sprites.
  function sprite(kind){
    const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
    canvas.width=canvas.height=64;c.translate(32,32);
    if(kind==='star'||kind==='glint'){
      c.shadowColor=kind==='star'?'#ffbf2c':'#dfffff';c.shadowBlur=7;
      star(c,0,0,26,kind==='star'?'#ffdf42':'#fff');star(c,0,0,15,'#ffffec');
    }else if(kind==='foam'||kind==='bubble'){
      const g=c.createRadialGradient(-7,-12,1,0,0,29);
      g.addColorStop(0,'#ffffff');g.addColorStop(.6,kind==='foam'?'#e1faff':'#8eeeff77');
      g.addColorStop(1,'#65c5f8');disk(c,0,0,29,g);
      c.lineWidth=2;c.strokeStyle='#e7ffff';c.stroke();
      disk(c,-10,-14,7,'white',5);disk(c,13,16,5,'#fffdeb',3);
    }else if(kind==='fluff'){
      disk(c,1,7,23,'#977f9bb5');disk(c,-8,-4,20,'#d7cbdcbd');disk(c,13,-4,15,'#fceddfc6');
    }else if(kind==='leaf'){
      path(c,'M-27 20Q-20 -24 27 -21Q22 25 -27 20Z','#a5d942','#5d7527',3);
      path(c,'M-26 20L14 -13',null,'#f8ff95',3);
    }else{
      const color={paint:'#fb5840',rust:'#d56b27',spell:'#d27bf9',mud:'#8a4c24'}[kind];
      path(c,'M-27 -12L-7 -26 22 -21 12 -5 26 18 -13 26Z',color,'#55233788',3);
      path(c,'M-26 -10L-6 -25 19 -20 -6 -15Z','#fff2c399');
    }
    return canvas;
  }
  return {draw,layouts,sprite};
})();
