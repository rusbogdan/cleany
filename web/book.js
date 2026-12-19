// Immutable scene positions preserve the first two preview saves.
const Book=(()=>{
  const worlds=[{"name":["Sunrise House","Casa zorilor"],"magic":true,"cast":"AABAAAABAA","rooms":[["Aru’s Daybed","Patul lui Aru",1],["Sun Mirror","Oglinda solară",5]],"objects":[["Sun harp","Harfa solară",0],["Dawn slippers","Papucii zorilor",1],["Cloud coach","Caleașca norilor",2],["Sun dial","Cadran solar",3],["Winged crown","Coroana cu aripi",4],["Rose lamp","Lampa trandafir",5],["Sun fan","Evantai solar",1],["Pearl lyre","Lira de sidef",0]]},
    {"name":["Moon Palace","Palatul lunii"],"magic":true,"cast":"NNVNNAANNN","rooms":[["Observatory","Observatorul",5],["Nox’s Room","Camera lui Nox",0]],"objects":[["Moon bell","Clopot lunar",4],["Star cloak","Pelerina cu stele",1],["Night globe","Globul nopții",2],["Moon gate","Poarta lunii",3],["Star compass","Busola stelară",0],["Moon bottle","Sticla lunară",5],["Comet drum","Toba cometei",2],["Sky mobile","Carusel stelar",4]]},
    {"name":["Verdis","Verdis"],"magic":true,"cast":"BBAZBBVBBA","rooms":[["Greenhouse","Sera",3],["Tree Library","Biblioteca din copac",2]],"objects":[["Leaf cradle","Leagăn de frunze",2],["Bamboo flute","Flaut de bambus",0],["Berry satchel","Geanta cu fructe",1],["Tree fountain","Fântâna copac",3],["Acorn kettle","Ceainic ghindă",4],["Firefly jar","Borcan luminos",5],["Bamboo swing","Leagăn de bambus",2],["Lotus cushion","Perna lotus",1]]},
    {"name":["Feather School","Școala penelor"],"magic":true,"cast":"MVMMVVMVBM","rooms":[["Classroom","Sala de clasă",2],["Potion Lab","Laboratorul",3]],"objects":[["Magic quill","Pana magică",0],["School hat","Pălăria școlii",1],["Spellbook","Cartea vrăjită",2],["Owl statue","Statuia bufniță",3],["Brass scale","Cântarul de alamă",4],["Bubble globe","Glob cu bule",5],["Feather chest","Cufărul cu pene",2],["Secret scroll","Pergamentul",0]]},
    {"name":["Miorava","Miorava"],"magic":false,"cast":"ZTZZTZZTTR","rooms":[["Kite Studio","Atelier de zmeie",1],["Clock Shop","Ceasornicăria",0]],"objects":[["Fish kite","Zmeul pește",2],["Cat boots","Cizmele pisicii",1],["Cuckoo clock","Ceas cu cuc",0],["Roof chimney","Hornul casei",3],["Weather vane","Girueta",4],["Pocket watch","Ceas de buzunar",5],["Toy windmill","Moara de jucărie",2],["Yarn basket","Coșul cu ață",1]]},
    {"name":["Slipper Inn","Hanul în Papuci"],"magic":true,"cast":"BTZBBTZMBZ","rooms":[["Reception","Recepția",2],["Fireside","La gura sobei",1]],"objects":[["Inn bell","Soneria hanului",4],["Felt slippers","Papuci de pâslă",1],["Key cabinet","Dulapul cu chei",2],["Hearth tiles","Cahle de sobă",3],["Coffee grinder","Râșnița",0],["Candy bowl","Bolul cu bomboane",5],["Rocking chair","Balansoarul",2],["Tea cozy","Husa de ceainic",1]]},
    {"name":["Tarsa","Tarsa"],"magic":false,"cast":"MRMRRMMRRM","rooms":[["Captain’s Cabin","Cabina căpitanului",0],["Dock Store","Magazia din port",4]],"objects":[["Ship wheel","Cârma",0],["Life jacket","Vesta de salvare",1],["Tugboat","Remorcherul",2],["Beacon tower","Farul",3],["Diving helmet","Casca de scafandru",4],["Spyglass","Ocheanul",5],["Treasure map","Harta comorii",2],["Capstan","Cabestanul",4]]},
    {"name":["Tovela","Tovela"],"magic":false,"cast":"RZRRZRRBBR","rooms":[["Pie Kitchen","Bucătăria",5],["Cider Mill","Presa de mere",2]],"objects":[["Apple barrel","Butoi de mere",0],["Market apron","Șorț de piață",1],["Farm tractor","Tractorul",2],["Garden gnome","Piticul din grădină",3],["Watering can","Stropitoarea",4],["Jam jars","Borcane cu gem",5],["Pie safe","Dulapul de plăcinte",2],["Harvest cart","Căruța cu dovleci",0]]},
    {"name":["Cloud Express","Trenul norilor"],"magic":false,"cast":"MRTMRMRZMR","rooms":[["First Class","Clasa întâi",1],["Engine Cab","Locomotiva",4]],"objects":[["Station bench","Banca din gară",0],["Ticket bag","Geanta cu bilete",1],["Cloud engine","Locomotiva",2],["Rail bridge","Podul feroviar",3],["Rail signal","Semafor de cale",4],["Signal lamp","Felinar de gară",5],["Luggage cart","Cărucior de bagaje",4],["Snow plow","Plugul de zăpadă",2]]},
    {"name":["Ventara","Ventara"],"magic":true,"cast":"NAVANNVNAN","rooms":[["Wind Terrace","Terasa vântului",3],["Sky Organ","Orga din nori",0]],"objects":[["Wind harp","Harfa vântului",0],["Storm kite","Zmeul furtunii",1],["Ribbon loom","Război de țesut",2],["Rain basin","Vas de ploaie",3],["Wind chimes","Clopoței de vânt",4],["Prism lamp","Lampa cu prismă",5],["Cloud balloon","Balonul norilor",1],["Rain drum","Toba ploii",4]]},
    {"name":["Sun Castle","Castelul solar"],"magic":true,"cast":"BAMBANMBAA","rooms":[["Throne Hall","Sala tronului",0],["Royal Feast","Sala de banchet",5]],"objects":[["Royal scepter","Sceptrul regal",0],["Prince’s cape","Mantia prințului",1],["Castle shield","Scutul regal",2],["Stone turret","Foișorul",3],["Knight helmet","Coif de cavaler",4],["Royal goblet","Cupa regală",5],["Royal saddle","Șaua regală",1],["Castle gate","Poarta castelului",2]]},
    {"name":["Cube Valley","Valea cubică"],"magic":false,"cast":"RRTZRRTZRR","rooms":[["Block Cabin","Cabana cubică",2],["Crystal Mine","Mina de cristale",4]],"objects":[["Block cottage","Căsuța cubică",0],["Block sheep","Oița cubică",1],["Crystal cart","Vagonet de cristale",2],["Block temple","Templul cubic",3],["Gear wheel","Roata dințată",4],["Crystal tree","Copacul de cristal",5],["Brick rocket","Racheta din cuburi",2],["Block bridge","Podul din cuburi",0]]}];
  const tools=[
    ["Feather duster","Pămătuf fermecat","fluff","sweep",730,"#9a7ef4"],
    ["Bubble potion","Poțiune cu spumă","bubble","mist",4420,"#48e6ff"],
    ["Ruby brush","Perie cu rubin","gem","rub",1290,"#ff7298"],
    ["Star wand","Baghetă magică","star","bell",880,"#ffda47"],
    ["Hand broom","Măturică","straw","sweep",1030,"#e3a342"],
    ["Soap spray","Pulverizator","droplet","mist",3820,"#40c9eb"],
    ["Sponge","Burete","foam","rub",930,"#ffdc57"],
    ["Scraper","Racletă","chip","scrape",2300,"#e5683e"],
    ["Wind fan","Evantai de vânt","curl","wind",530,"#75f9e4"],
    ["Petal whisk","Pămătuf floral","petal","sweep",1260,"#ff91c9"],
    ["Moon magnet","Magnet lunar","moon","hum",330,"#afadff"],
    ["Breeze bell","Clopoțel de vânt","note","bell",1175,"#ffc954"],
    ["Leaf blower","Suflă frunze","leaf","wind",667,"#ade745"],
    ["Dew dropper","Pipetă de rouă","tear","drop",722,"#7ae3ff"],
    ["Rain cloud","Nor de ploaie","rain","mist",2680,"#83a7ff"],
    ["Sun flask","Flacon solar","sun","drop",986,"#ffbf36"],
    ["Frost atomizer","Spray de gheață","flake","mist",5180,"#b1faff"],
    ["Pearl shell","Scoică cu perlă","pearl","drop",523,"#ffc6e0"],
    ["Moss mitten","Mănușă de mușchi","sprout","rub",643,"#98ce50"],
    ["Cloud sponge","Burete de nor","puff","rub",1450,"#d9eeff"],
    ["Tide comb","Pieptene marin","wave","wind",854,"#5bddd0"],
    ["Comet pad","Discul cometei","comet","scrape",1900,"#ffa24c"],
    ["Ribbon mop","Mop cu panglici","ribbon","sweep",1550,"#ea85e8"],
    ["Silk spindle","Fus de mătase","thread","pluck",698,"#fc8fbc"],
    ["Color quill","Pană de culoare","splash","pluck",1047,"#e971fd"],
    ["Stone rune","Rună de piatră","rune","hum",247,"#59e4c4"],
    ["Forge hammer","Ciocan magic","spark","strike",392,"#ffad4d"],
    ["Prism cloth","Lavetă prismă","prism","bell",1320,"#b695ff"],
    ["Vacuum","Aspirator","lint","hum",183,"#d6b69e"],
    ["Air pump","Pompă de aer","gust","wind",485,"#ffe0a6"],
    ["Lint roller","Rolă de scame","roll","rub",819,"#efe6d0"],
    ["Detail brush","Pensulă fină","bristle","sweep",1890,"#dfa76b"],
    ["Tongs","Clește","grit","strike",910,"#a8917b"],
    ["Wash hose","Furtun","jet","mist",3240,"#7edaff"],
    ["Soap bar","Săpun","soap","rub",1096,"#ff9aca"],
    ["Foam gun","Pistol cu spumă","cluster","mist",2070,"#fff3bd"],
    ["Steam jet","Jet de abur","steam","wind",3100,"#dcdff7"],
    ["Pipette","Pipetă","bead","drop",604,"#92efbd"],
    ["Dish brush","Perie de vase","suds","rub",1540,"#8de998"],
    ["Squeegee","Ștergător","streak","scrape",2630,"#6ad0ff"],
    ["Microfiber mitt","Mănușă moale","tuft","sweep",690,"#ffb765"],
    ["Rotary brush","Perie rotativă","coil","hum",286,"#91bcfa"],
    ["Copper pad","Burete de sârmă","filing","scrape",3410,"#e08443"],
    ["Sewing kit","Ac și ață","stitch","pluck",510,"#ff5d70"],
    ["Paint roller","Trafalet","paint","rub",570,"#359fff"],
    ["Mason trowel","Mistrie","stone","scrape",940,"#aab6c0"],
    ["Brass mallet","Ciocan de alamă","shard","strike",274,"#ffc26a"],
    ["Buffing wheel","Disc de lustruit","shine","hum",411,"#f6f7ff"]
  ].map(([en,ro,icon,voice,hz,color],id)=>({name:[en,ro],icon,voice,hz,color,id}));
  // The numeric columns select debris, wash, scrub and finishing tools.
  const sets=[
    [[4,28,29,30,31,32],[5,33,34,35,36,37],[6,38,39,40,41,42],[7,43,44,45,46,47]],
    [[0,8,9,10,11,12],[1,13,14,15,16,17],[2,18,19,20,21,22],[3,23,24,25,26,27]]
  ];
  const scenes=[
    {name:['Bambus’s Room','Camera lui Bambus'],bg:'bambus',magic:true,kit:[0,1,2,3],world:-1},
    {name:['Tarsa Workshop','Atelierul din Tarsa'],bg:'tarsa',magic:false,kit:[4,5,6,7],world:-1}
  ];
  worlds.forEach(({rooms,objects,cast,magic},world)=>{
    const groups=sets[+magic];
    rooms.concat(objects).forEach(([en,ro,finish],slot)=>{
      const job=slot-2, item=job<0?null:'o'+(world*8+job);
      const bg='r'+(world*2+slot%2);
      const kit=[groups[0][(world+slot)%6],groups[1][(world*3+slot*5+1)%6],
        groups[2][(world*2+slot+Math.floor(slot/6))%6],groups[3][finish]];
      scenes.push({name:[en,ro],kit,bg,world,magic,slot,item,finish,who:cast[slot]});
    });
  });
  const names={A:'Aru',N:'Nox',M:'Mac',B:'Bambus',T:'Tăciune',Z:'Azura',V:'Vela',R:'Bip'};
  return {scenes,worlds,tools,names};
})();
