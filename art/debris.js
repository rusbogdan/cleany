// World-specific litter and spills for the workshop and room plates.
function debris(id){
  const wet=id>=6,el=document.createElement('canvas');
  const w=el.width=wet?216:180,h=el.height=132;
  const g=el.getContext('2d');g.translate(w/2,h/2);
  let seed=id*74+1;
  const ran=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function shape(d,fill,line,width=2){
    let p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke(p)}
  }
  function dot(x,y,r,color,s=r){
    g.beginPath();g.ellipse(x,y,r,s,0,0,Math.PI*2);g.fillStyle=color;g.fill();
  }
  const gradient=(top,base,y=46)=>{
    const fill=g.createLinearGradient(0,-y,0,y);fill.addColorStop(0,top);fill.addColorStop(1,base);return fill;
  };
  if(!wet){
    const hues=[['#ffb537','#d54d1b'],['#e1dded','#756282'],['#efd085','#a3512b'],['#bde6ec','#667698'],['#ffe276','#eb7065'],['#8db7ce','#555070']][id];
    dot(0,23,77,'#38101d44',17);
    for(let i=0;i<42;i++)dot(ran()*157-78,ran()*84-42,ran()*4+1,hues[i%2]);
    for(let i=0;i<9;i++){
      g.save();g.translate((i%3-1)*41+ran()*15-9,Math.floor(i/3)*21+ran()*15-30);g.rotate(ran()*2-1);
      const color=gradient(...hues,20);
      if(id===0){
        shape('M-28 15L-20-3-26-17-10-14 3-27 6-14 23-19 18-3 28 1 11 10 5 18Z',color,'#883f22');
        shape('M-32 19L13-9M-14 7L-15-9M-7 3L7 5',null,'#8e491a');
      }else if(id===1){
        dot(0,0,21,color,17);
        shape('M-19 0Q-26-19-4-10T12-6Q32-4 18 2M-18 10Q-4-21 7 11T20 10',null,'#fff1cdaa',3);
      }else if(id===2){
        shape('M-26 8Q-15-24 13-21Q34-5 18 3Q8 7 12-10Q-8-4-1 16Z',color,'#774a30');
        shape('M-19 7Q-9-17 11-17',null,'#ffec96',3);
      }else if(id===3){
        shape('M-17 2L5-4 8-11 20-8 22 5 13 9 6 3-16 9-21 14-24 0Z',color,'#354064');
        shape('M11-4L17 2M-12 0L-9 7M-6-2L-3 5',null,'#f5fff7');
      }else if(id===4){
        shape('M-19 17Q-30-10-9-10Q-20-31 6-21Q35-7-19 17',color,'#ae4957');
        shape('M-15 11L4-12',null,'#fff09f');
      }else{
        shape('M-25 7L-11-18 9-22 26-4 14 12-9 16Z',color,'#483b5d');
        shape('M-25 7L-7-1 9-22 9 3 14 12Z','#f0ffff7d');
      }
      g.restore();
    }
  }else{
    const [rim,light,dark]=[
      ['#8a4018','#ffce46','#ce5a11'],['#532051','#cc58a4','#702352'],
      ['#423139','#766466','#282236'],['#22433d','#9bc952','#245944'],
      ['#403270','#9b6deb','#4d2a93'],['#225778','#9ddcfc','#4283b4']
    ][id-6];
    for(let j=0;j<20;j++)dot(ran()*194-97,ran()*108-54,ran()*6+1,dark);
    shape('M-88 5Q-98-17-65-17Q-51-45-24-33Q3-61 24-31Q62-43 66-19Q102-12 82 11L69 16Q57 15 56 41C55 58 38 55 40 39Q43 10 21 24C7 38-15 17-28 22Q-39 24-39 43C-40 63-56 58-54 42Q-52 20-66 16Z',gradient(light,dark),rim,3);
    for(let j=0;j<14;j++)dot(ran()*131-66,ran()*26-15,ran()*7+2,j%2?dark+'79':light+'ac',3);
    shape('M-52-16Q-43-28-30-24M-7-29Q1-36 13-28M45 23L45 38',null,'#fff6b8bf',4);
  }
  return {c:g,width:w,height:h,x:0,y:0,type:wet?'spill':'litter',tool:wet?1:0};
}
