// Finish-specific damage. The first six tiles are used on objects and the
// wider variants on furniture. Each tile is baked with its own progress mask.
function wear(kind,wide){
  const c=document.createElement('canvas'),w=c.width=wide?312:204,h=c.height=wide?168:132;
  const g=c.getContext('2d');g.translate(w/2,h/2);g.scale((w-10)/200,(h-10)/130);
  const draw=(d,color,line,width=2)=>{
    const p=new Path2D(d);
    if(color){g.fillStyle=color;g.fill(p)}
    if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke(p)}
  };
  const oval=(x,y,r,s,color)=>{
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,r,s,0,0,Math.PI*2);g.fill();
  };
  const grad=(a,b)=>{const p=g.createLinearGradient(-18,-45,10,42);p.addColorStop(0,a);p.addColorStop(1,b);return p};
  let seed=kind+771;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  g.lineJoin=g.lineCap='round';
  if(kind===1){
    const seam='M-81 17L-41 -12 -18 3 35 -27 52 -8 91 -27 50 14 29 -3 -12 29 -43 11Z';
    draw(seam,'#321b31','#814058',8);draw(seam,null,'#ffb977',3);
    for(let i=0;i<6;i++)draw('M'+(-57+i*22)+' '+(i%2?7:-13)+'q-4 10 5 18t8 16',null,'#ffd4a5',2.4);
  }else if(kind===3||kind===5){
    if(kind===5)oval(0,0,92,51,grad('#aeccf9d6','#66839eb0'));
    const cracks='M-90 -42L-46 -7 -12 -18 14 11 42 -6 92 21M14 11L-3 39 -33 46 -46 60M-12 -18L-21 -48 -40 -56M42 -6L49 -31 79 -53M-46 -7L-71 17 -90 19M-3 39L22 52';
    g.translate(1,3);draw(cracks,null,'#fff6d8',kind===5?4:8);
    g.translate(-1,-3);draw(cracks,null,kind===5?'#414b87':'#4b2d26',kind===5?3:6);
    draw('M-25 -23L-6 -19 6 -1 -11 -12 -21 -7Z',kind===5?'#e2ffff':'#76504a');
    if(kind===5)draw('M-69 -20L-48 -31M24 28L42 15',null,'#fff',5);
  }else if(kind===4){
    for(const [x,y,r] of [[-43,-6,39],[39,17,28],[35,-26,15]]){
      oval(x,y+5,r,r*.79,'#fff0c8');oval(x,y,r,r*.8,grad('#4f3751','#9394b7'));
      oval(x-2,y-5,r*.74,r*.52,grad('#463045','#988095'));
      for(let j=0;j<5;j++)draw('M'+x+' '+y+'l'+(rnd()*34-17)+' '+(rnd()*24-12),null,'#efd5c580');
    }
  }else{
    const paint=kind===2;
    const d='M-94 4L-78 -17 -82 -32 -55 -26 -37 -50 -17 -36 2 -45 15 -31 47 -48 60 -27 89 -25 73 -4 96 10 66 23 48 46 12 38 -9 55 -27 33 -64 41 -61 14Z';
    draw(d,paint?grad('#efe0b3','#ae714c'):grad('#ae5a31','#553329'),paint?'#8c5042':'#4d3025',4);
    for(let i=0;i<110;i++){
      const x=rnd()*142-71,y=rnd()*55-28;
      oval(x,y,rnd()*6,rnd()*3,i%2?'#fcca766d':'#64282166');
    }
    if(paint)draw('M-57 -25L-19 -3 9 -34 -2 -1 -24 7Z','#fff2c9','#ad7856');
    else draw('M-57 2L-30 -16M3 19L25 7M-22 8L22 -18',null,'#ef995ca6',4);
  }
  return {c:g,width:w,height:h,x:0,y:0,type:['tarnish','tear','worn','crack','dent','haze'][kind],tool:3};
}
