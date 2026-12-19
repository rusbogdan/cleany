// Room landmarks in the 1536 by 1024 illustration space. The first pair
// marks the damaged furniture, followed by spills, dust, then the cobweb corner.
const Placement=(()=>{
 const rooms=[
  [793,595, 1316,628,491,692, 1172,736,741,491,1319,431, 196,294],
  [949,363, 668,685,1207,695, 949,737,1127,574,563,592, 1369,295],
  [600,335, 1252,649,489,640, 1026,548,653,592,1393,564, 176,290],
  [778,620, 463,523,1284,678, 578,722,1009,534,1338,548, 1364,291],
  [786,606, 508,620,1297,511, 898,703,1127,443,637,447, 175,290],
  [688,504, 1143,689,896,563, 570,701,1299,567,985,402, 1355,291],
  [766,379, 554,735,985,720, 1169,544,799,604,475,545, 182,290],
  [775,595, 1272,499,517,570, 979,724,657,446,1338,344, 1342,285],
  [754,392, 611,675,1093,615, 1196,419,885,547,1333,756, 145,292],
  [762,436, 1126,706,486,693, 1108,538,1350,544,716,723, 1352,286],
  [986,751, 657,666,1338,716, 1241,514,824,492,1080,403, 180,296],
  [1170,563, 744,661,459,498, 685,539,1011,715,1339,718, 1351,285],
  [761,542, 544,645,1293,661, 635,720,1155,491,328,427, 1362,294],
  [634,620, 1268,697,517,472, 742,495,1165,732,1364,538, 180,292],
  [801,656, 529,720,1091,697, 457,576,996,559,1303,577, 1345,290],
  [794,458, 544,663,1237,575, 609,479,1006,696,1309,425, 179,292],
  [1166,617, 624,630,435,518, 814,577,1198,440,478,740, 1370,293],
  [799,558, 557,492,1142,665, 508,725,1310,535,972,390, 169,294],
  [765,656, 555,735,1015,736, 437,633,818,452,1284,631, 1373,292],
  [800,558, 558,529,1051,502, 644,735,967,705,1301,649, 166,286],
  [771,429, 567,618,943,657, 761,720,1141,496,1302,664, 1380,285],
  [796,643, 546,584,1157,589, 949,527,1233,710,585,745, 172,286],
  [987,589, 725,668,1260,648, 914,701,1215,525,506,599, 1351,289],
  [1123,702, 684,520,1320,542, 555,701,901,599,1137,501, 176,290]
 ];
 function place(base,x,y){return {...base,x:x-base.width/2,y:y-base.height/2}}
 function layout(n){
   // The starter cobweb tiles have transparent margins beyond the artwork.
   // Move the entire tile inside so every saved cell remains reachable.
   if(n<2)return grids[n].map(p=>({...p,x:Math.max(0,Math.min(p.x,1536-p.width))}));
   const {item,bg,finish,magic,world,slot,kit}=Book.scenes[n];
   const [a,b,damage,loose]=grids;
   const dirt=loose[[4,1,0,4,2,1,3,0,3,4,1,5][world]];
   const spill=loose[6+[0,4,3,4,1,0,2,1,2,5,4,3][world]];
   const scraps=loose[({8:0,9:4,10:3,11:1,12:0,28:1,29:2,30:1,31:2,32:5})[kit[0]]??5];
   if(item){
     const [points,encoded]=surfaces[Number(item.slice(1))],bits=atob(encoded);
     const layers=[damage[finish],spill,slot%2?b[4]:scraps,slot%3?a[9]:spill,damage[finish],slot%2?spill:b[11],dirt];
     return points.map(([col,row],k)=>{
       const p=place(layers[k],498+col*12,174+row*12);
       if(p.tool!==0)p.silhouette=bits;
       return p;
     }).sort((p,q)=>q.tool-p.tool);
   }
   const index=Number(bg.slice(1)),coords=rooms[index];
   const layers=[damage[6+finish],spill,b[7+n%4],a[2+n%4],dirt,scraps,a[coords[12]<700?0:1]];
   const patches=layers.map((template,i)=>place(template,coords[i*2],coords[i*2+1]));
   if(index%2===0)patches.push(place(a[10],487,771),place(a[12],635,749));
   else patches.push(place(magic?a[4]:b[5],1340,749));
   return patches;
 }
 function onSurface(bits,x,y){
   const col=Math.floor((x-492)/12),row=Math.floor((y-168)/12),i=row*51+col;
   return col>=0&&col<51&&row>=0&&row<51&&(bits.charCodeAt(i>>3)&(1<<(i%8)));
 }
 return {layout,onSurface};
})();
