// Each tool owns a small, cached sprite. Motion, weight and cadence are
// determined by its material. No paths or gradients are built during a drag.
const ToolFX=(()=>{
 const paths={
  fluff:'M-24 6Q-30-10-14-12Q-12-29 5-18Q26-21 22-4Q34 16 11 15Q-10 29-19 9Z',
  bubble:'M-23 0A23 23 0 1 1 23 0A23 23 0 1 1-23 0Z',
  gem:'M-26-6L-14-19H14L26-6 0 23Z',
  star:'M0-29Q5-3 26 0Q4 4 0 29Q-4 4-26 0Q-5-4 0-29Z',
  straw:'M-22 13L16-21 22-17-16 21Z M-1 18L25 1 23 8Z',
  droplet:'M-5-28Q30 12 9 23Q-27 34-5-28Z',
  foam:'M-25 4Q-27-15-13-14Q-2-29 10-12Q28-14 23 7Q20 22 3 19Q-20 27-25 4Z',
  chip:'M-26-10L-7-26 25-18 17 2 28 17-11 24Z',
  petal:'M-13 22Q-29-28 1-19Q19-32 19-4Q17 15-13 22Z',
  moon:'M18-23A26 26 0 1 0 22 19Q-20 6 18-23Z',
  note:'M-4-17L22-24 23-12 3-8V15C-1 32-27 26-21 10Q-18 2-4 5Z',
  leaf:'M-25 21Q-28-25 27-21Q25 23-25 21Z',
  tear:'M0-26C-4-12-29 8-12 20Q0 29 12 20C29 8 4-12 0-26Z',
  rain:'M-16 23L-6-14Q-7-23 1-19Z M5 23L16-23Q23-28 20-16Z',
  sun:'M-21-19L-5-13 0-28 7-14 22-21 14-4 28 2 14 7 20 24 4 15-4 28-8 12-25 18-15 1-27-9-13-9Z',
  pearl:'M-18 2A18 18 0 1 1 18 2A18 18 0 1 1-18 2Z',
  sprout:'M0 22Q-4-10-25-10Q-1-24 2 5Q2-27 27-19Q9-6 0 22Z',
  puff:'M-22 9Q-32-3-15-6Q-9-28 10-13Q25-16 21 0Q32 17 15 16H-13Z',
  wave:'M-26 11Q-14-26 13-21Q-3-5 25 0Q7 24-26 11Z',
  comet:'M28-28L13 12Q-1 32-18 17Q-30 4-9-11L21-23 0-1Z',
  ribbon:'M-19-24Q22-9 10 5Q-4 17 24 15L13 26Q-20 20-8 1Q4-11-25-11Z',
  splash:'M-8-10Q-6-30 0-22Q7-6 20-16Q27-13 13 0Q30 16 10 12Q-6 33-11 11Q-30 8-15 0Q-30-21-8-10Z',
  rune:'M0-26L21 0 0 26-20 0Z M0-12L-9 0 0 12 9 0Z',
  spark:'M-26-6L-2-3 20-24 4-1 26 7 2 4-17 24-5 1Z',
  prism:'M0-26L26 19H-26Z',
  lint:'M-22-9Q-12-21-3-8Q8-28 13-8Q29-6 14 8Q1 23-11 11Z',
  roll:'M-23-4Q-8-25 17-14Q33 1 13 14Q-9 28-23-4Z',
  bristle:'M-23 18L-12-20-4-23-15 17Z M-3 21L11-20 18-21 5 21Z',
  grit:'M-14-14L16-19 23 4 2 23-24 8Z',
  jet:'M-24 20Q-11-9 24-20Q-8 16-24 20Z',
  soap:'M-20-13Q-30 0-14 15L5 19Q23 19 24 0Q20-18-20-13Z',
  bead:'M-16 0A16 22 0 1 0 16 0A16 22 0 1 0-16 0Z',
  streak:'M-27 2L22-8 29 2-18 8Z',
  tuft:'M-24 5L-17-17-10-4-3-24 5-8 16-21 15-6 27-12 18 15-7 23Z',
  filing:'M-24 6L23-14 16-4-20 16Z',
  paint:'M-24-10L12-23 25 0 5 10 6 23-2 17-16 19Z',
  stone:'M-23-4L-10-19 14-16 24 6 9 17-18 15Z',
  shard:'M-25-15L22-24 7 4 16 21-4 11Z',
  shine:'M0-29L6-5 27 0 5 6 0 29-5 5-28 0-6-4Z'
 };
 const lines={
  curl:'M-26 10Q8 23 19 1C34-29-16-26-9-5Q-6 5 5-4',
  flake:'M0-25V25M-23-13L23 13M-23 13L23-13M-7-20L0-14 7-20M-7 20L0 14 7 20',
  thread:'M-24 14C-8-26 18-10 6 1S-7 4 24-17',
  gust:'M-27-5H11C32-14 5-27 4-13M-23 5H17Q35 16 15 20',
  steam:'M-16 23Q-26 12-12 0Q-2-11-15-21M7 17Q-3 6 11-6Q21-15 10-24',
  coil:'M-22 4C-22-25 25-30 22 3C18 27-16 23-12 1C-10-13 12-8 5 3',
  stitch:'M-22 7L-10-9 3 9 22-10M-19 16L-11 10M12 14L21 6'
 };
 const cache={};
 function sprite({id,icon,color}){
   if(cache[id])return cache[id];
   const el=document.createElement('canvas');el.width=el.height=64;
   const c=el.getContext('2d');c.translate(32,32);c.lineJoin=c.lineCap='round';
   const g=c.createLinearGradient(-7,-22,8,21);
   g.addColorStop(0,'white');g.addColorStop(.44,color);g.addColorStop(1,color+'aa');
   c.fillStyle=g;c.strokeStyle='#ffffffed';c.lineWidth=2;
   function bead(x,y,r){
     c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke();
   }
   if(lines[icon]){
     const p=new Path2D(lines[icon]);
     c.lineWidth=8;c.stroke(p);c.lineWidth=4;c.strokeStyle=color;c.stroke(p);
   }else if(icon==='cluster'){bead(-10,-5,13);bead(10,6,16);bead(8,-16,8);bead(-16,14,7)}
   else if(icon==='suds'){bead(-6,4,19);bead(14,-15,11);bead(18,16,6)}
   else{
     const p=new Path2D(paths[icon]);c.fill(p);c.stroke(p);
     c.clip(p);c.fillStyle='#fffc';bead(-7,-9,4);
     if(icon==='prism'||icon==='gem'||icon==='stone')c.stroke(new Path2D('M-25-6H25M-12-14L0 23 12-14'));
     if(icon==='leaf')c.stroke(new Path2D('M-25 20L15-12'));
   }
   return cache[id]=el;
 }
 function motion({voice,id}){
   const [gravity,speed,spin]={
    wind:[70,1.18,1],bell:[-96,.45,.32],sweep:[335,.94,2],mist:[410,1.14,.35],
    strike:[1080,1.7,3],hum:[185,.84,3],scrape:[880,1.25,2],rub:[250,.69,.8],
    drop:[640,.89,.45],pluck:[110,1.16,1.75]
   }[voice];
   return {gravity,speed,spin,size:18+id%7*2};
 }
 return {sprite,motion};
})();
