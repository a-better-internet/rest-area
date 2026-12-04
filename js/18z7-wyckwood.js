"use strict";
/* REST AREA · 18z7-wyckwood.js
   the arcade's nineteenth cabinet (12c): Wyckwood
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   18z7 · WYCKWOOD
   Played the way 18g's are (the cabinet's own screen, the stick under your
   hand, Esc or E to step away), registered into 18g's _CBG as cabinet 23,
   on the arcade's east wall between the coin dozer and the back corner.

   A top-down adventure of its own. The Cinder Baron has lit his furnace up
   on Cinder Peak; the Kiln Stone that kept the valley's hearths is broken
   in eight, and each ember of it lies at the bottom of a barrow with
   something bad asleep on it. Wren Halloway, the forester's girl, takes her
   father's hatchet down off the wall.

   The valley is sixteen screens by eight, eight countries each its own:
   Orchard Downs, Fernbrake, the Kettle Crags, Frostback, Mirrormere, the
   Gravel Barrens, the Saltmarsh and the Burnt Acres. Nine barrows, each a
   grid of rooms behind locked doors, shutters and thin walls, with its own
   keeper and the thing it keeps:
     1  THE ROOT CELLAR     the Burrow King      the throwing stick
     2  THE OLD MILL        the Twin Ravens      firecrackers
     3  THE FLOODED MINE    the Mine Eel         the canoe
     4  HORNET SPIRE        the Hornet Queen     the sling
     5  THE FROZEN FALLS    the Ice Hydra        the lantern
     6  THE BOG CHAPEL      the Bog Witch        the plank
     7  THE QUARRY          the Quarry Golem     the iron gloves
     8  THE CLOCKTOWER      the Clockwork Owl    the silver hatchet
     9  THE FURNACE         the Cinder Baron
   Each barrow's door is kept by the one before's prize: a mine mouth
   blasted shut, a spire out in the mere, a rope bridge hauled up, a chapel
   lost in thorns, a quarry inside its ditch, a clocktower behind a stone,
   and the furnace sealed until all eight embers are home. Thirty-odd caves
   hold shops, gifts, hints, heart containers, a better hatchet and a bigger
   satchel; some stand open, some are behind cracked rock, under a thorn
   bush or a boulder.

   The country and its barrows are laid out by rule from fixed seeds, the
   same every time: each screen's border, clutter, the buildings stamped
   into it (`STAMPS`) and paths carved from each way in to its middle; each
   barrow a tree of rooms grown on an 8 × 8 grid, its locks on the way to
   the keeper with each key in the stretch before its lock, a side lock's
   key beside it and never behind it, shutters, thin walls and ditches.
   `_debug.solve()` plays the quest through by rule (every barrow entered
   with what the ones before gave, every lock opened in many orders) and
   says what cannot be reached. Tiles are painted once per screen and room;
   every figure is drawn once as it is first wanted. Its people, places and
   pictures are its own, drawn here; nothing comes from an image file.

   Arrows or WASD walk; J or Space swings the hatchet (at full health its
   edge flies too); K uses the item in the B box, L changes it; Enter or I
   opens the satchel. The quest is kept in localStorage
   (`restarea.wyckwood`), read and written in try/catch.
   ---------------------------------------------------------------------- */
const _WYK=(function(){
  const W=_CB.W, H=_CB.H, TS=16, HUDH=56, NC=21, NR=14, PW=NC*TS, PH=NR*TS;
  const OWW=16, OWH=8, DGW=8, DGH=8;
  const rng=(s)=>()=>{ s=(Math.imul(s, 1664525)+1013904223)>>>0; return s/4294967296; };
  const hsh=(a, b, c)=>{ let h=(Math.imul(a|0, 374761393)+Math.imul(b|0, 668265263)+Math.imul(c|0, 1440662683))>>>0;
    h=Math.imul(h^(h>>>13), 1274126177)>>>0; return (h^(h>>>16))>>>0; };
  const DX=[0, 0, -1, 1], DY=[1, -1, 0, 0];                       // facing: 0 down, 1 up, 2 left, 3 right
  const mk=(w, h)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; return c; };
  const SND={swing:"swish", hit:"knock", kill:"invkill", hurt:"invhit", coin:"coin", item:"jingle", key:"ding", door:"thump", boom:"boom",
    toss:"whoosh", sling:"pop", fire:"zap", secret:"bell", boss:"bell", die:"die", stair:"tone", splash:"drip", push:"brick", shut:"chains", tink:"knock"};
  let CI=-1;                                                       // the cabinet the sounds come out of (-1: the attract screen, silent)
  const snd=k=>{ if(CI>=0) _cbSnd(CI, SND[k]||k); };
  const clampN=(v, a, b)=>v<a ? a : v>b ? b : v;

  /* ==== THE COUNTRY'S TILES ==== */
  const OT={GRASS:0, TREE:1, ROCK:2, WATER:3, SAND:4, PATH:5, BRIDGE:6, BUSH:7, BOULDER:8, CAVE:9, CRACK:10, STAIR:11, GRAVE:12,
    SNOW:13, FLOWER:14, DOCK:15, PINE:16, DEAD:17, ASH:18, MARSH:19, REED:20, CHASM:21, PULLEY:22, DOOR:23, WALLB:24, ROOF:25,
    SEAL:26, FENCE:27, CACTUS:28, TALL:29, ORCH:30, SPRING:31, DIRT:32, FALLS:33, STONE:34};
  const OWALK=new Uint8Array(40); for(const t of [0,4,5,6,9,11,13,14,15,18,19,23,29,31,32,34]) OWALK[t]=1;
  const OSHOT=new Uint8Array(40); for(const t of [0,3,4,5,6,9,11,13,14,15,18,19,21,23,29,31,32,34]) OSHOT[t]=1;   // what a stone flies over
  const GROUNDS=[OT.GRASS, OT.SAND, OT.PATH, OT.SNOW, OT.FLOWER, OT.ASH, OT.MARSH, OT.TALL, OT.DIRT, OT.STONE];

  /* the valley: a letter a screen, and what each country is made of */
  const REG=["BBBKKKKKKKFFFFFF",
             "BBBKKKKKKFFFFFFF",
             "WWBKKKKMMMFFFFFF",
             "WWWWOKMMMMMGGGGG",
             "WWWWOOMMMMMGGGGG",
             "SSWWOOOOMMOGGGGG",
             "SSSWOOOOOOOOGGGG",
             "SSSSOOOOOOOOGGGG"];
  // its ground, its border, its clutter and how many clumps, what grows on its open ground, its paths, its foes and how many
  const BIO={
    O:{n:"ORCHARD DOWNS",  g:0,  b:[1,1,30], c:[1,30,7],     cl:[2,4], d:[14,29], p:5,  f:["spit","adder","hop"],     k:[2,4]},
    W:{n:"FERNBRAKE",      g:0,  b:[1],      c:[1,1,7,1],    cl:[4,7], d:[29],    p:32, f:["poach","spit","adder"],   k:[3,5]},
    K:{n:"KETTLE CRAGS",   g:32, b:[2],      c:[2,2,16],     cl:[3,6], d:[],      p:34, f:["hop","spit","poach"],     k:[3,5]},
    F:{n:"FROSTBACK",      g:13, b:[16,2],   c:[16,2,16],    cl:[3,5], d:[],      p:13, f:["wisp","hop","poach"],     k:[3,5]},
    M:{n:"MIRRORMERE",     g:0,  b:[1],      c:[1,7],        cl:[1,2], d:[14,29], p:5,  f:["eel","spit","adder"],     k:[2,4], lake:1},
    G:{n:"GRAVEL BARRENS", g:4,  b:[2],      c:[28,2,28],    cl:[3,5], d:[],      p:4,  f:["mole","spit","hop"],      k:[3,5]},
    S:{n:"SALTMARSH",      g:19, b:[20,17],  c:[20,3,17,7],  cl:[4,6], d:[29],    p:32, f:["bog","adder","eel"],      k:[3,5], ponds:1},
    B:{n:"THE BURNT ACRES",g:18, b:[17,2],   c:[12,17,12,2], cl:[3,6], d:[],      p:34, f:["ghost","guard","poach"],  k:[3,5]}};
  const PBASE={rk:"#8c7c68", rk2:"#aa9a80", rk3:"#5c4e42", wa:"#2c6ab2", wa2:"#64a2dc", wa3:"#1e4e88", pa:"#c8a86c", pa2:"#a88a54", di:"#8c6c48",
    di2:"#76583a", st:"#9a9488", st2:"#7a756c", tr:"#2e6c28", tr2:"#4c8e36", tr3:"#1c4a1a", tk:"#5a3a1e", g:"#5c9c3c", g2:"#4c8830", g3:"#78b24c"};
  const OPAL={
    O:Object.assign({}, PBASE),
    W:Object.assign({}, PBASE, {g:"#4c8032", g2:"#3e6c28", g3:"#609640", tr:"#204c22", tr2:"#306c2c", tr3:"#133416", pa:"#8c6c48", pa2:"#6e5236"}),
    K:Object.assign({}, PBASE, {g:"#9c8466", g2:"#86704e", g3:"#b09878", rk:"#7c6c5c", rk2:"#9c8c78", rk3:"#4c4036", tr:"#2e5a36", tr2:"#447a4a", tr3:"#1a3a22", di:"#9c8466", di2:"#86704e"}),
    F:Object.assign({}, PBASE, {g:"#c4d0da", g2:"#aab8c8", g3:"#d4dee6", rk:"#7c8c9c", rk2:"#9cacbc", rk3:"#4c5866", tr:"#2a5a4c", tr2:"#3e7a66", tr3:"#1a3a32", wa:"#4a8cc2", wa2:"#9ccaea", wa3:"#2a5a8a"}),
    M:Object.assign({}, PBASE, {g:"#58a040", g2:"#488a32", g3:"#76b850", wa:"#2862b0", wa2:"#5c9ae0", wa3:"#1a4688"}),
    G:Object.assign({}, PBASE, {g:"#d0b070", g2:"#b89858", g3:"#e0c488", rk:"#aa6a3c", rk2:"#ca8a5c", rk3:"#6c4022", tr:"#4c7a3a", tr2:"#6a9a4a", tr3:"#2c4a22"}),
    S:Object.assign({}, PBASE, {g:"#5a6a3a", g2:"#4a5830", g3:"#6c7e48", wa:"#3c5c4c", wa2:"#5c7c66", wa3:"#2a4036", tr:"#3c4c2c", tr2:"#56683e", tr3:"#26301c", pa:"#6c5a3a", pa2:"#56462c"}),
    B:Object.assign({}, PBASE, {g:"#6a625a", g2:"#5a524a", g3:"#7a726a", rk:"#5c544e", rk2:"#7c726c", rk3:"#3c3632", tr:"#3c322c", tr2:"#5a4a40", tr3:"#241e1a", st:"#7a746c", st2:"#5c5850"})};
  // the buildings' looks: wall, its shade, roof, its shade, the door's frame
  const STY=[["#8a5a34","#6a4224","#a83a2a","#7a2a1e","#4a2a14"], ["#7c6c5c","#5c4e42","#6a5a4a","#4a3e32","#3a2a1a"],
    ["#9a7044","#74502c","#5a6470","#3c444e","#4a3018"], ["#b08a3a","#8a6a24","#4a3a2a","#2e2418","#5a3a10"],
    ["#8a8a80","#6a6a60","#4a6a3a","#324a28","#3a3a34"], ["#5a7a78","#3e5a58","#8a6a2a","#6a4c18","#2a3a3a"],
    ["#3a2a28","#241816","#6a2418","#4a140c","#8a2a10"]];

  // the passes between one country and the next; within a country nearly every screen opens into its neighbours
  const PASS=[[4,3,3,3],[4,5,3,5],[3,6,4,6],[4,3,4,2],[5,4,6,4],[7,5,8,5],[11,6,12,6],[10,5,11,5],[3,7,4,7],[1,5,1,4],[2,5,2,6],
    [1,2,1,1],[2,1,3,1],[6,2,7,2],[8,1,9,1],[9,0,10,0],[9,2,10,2],[10,3,11,3],[12,2,12,3],[5,3,5,4]];

  /* the nine barrows */
  const DUNS=[
    {n:"THE ROOT CELLAR",  sx:5,  sy:6, st:"cellar",  item:"stick",    rooms:12, boss:"burrow", bn:"THE BURROW KING",   foes:["bat","tallow","bone"], dark:0},
    {n:"THE OLD MILL",     sx:1,  sy:3, st:"mill",    item:"crackers", rooms:15, boss:"ravens", bn:"THE TWIN RAVENS",   foes:["bat","tallow","bone","adder"], dark:0},
    {n:"THE FLOODED MINE", sx:5,  sy:1, st:"mine",    item:"canoe",    rooms:17, boss:"mineeel",bn:"THE MINE EEL",      foes:["bat","tallowB","bone","grab"], dark:0.35},
    {n:"HORNET SPIRE",     sx:8,  sy:3, st:"spire",   item:"sling",    rooms:19, boss:"queen",  bn:"THE HORNET QUEEN",  foes:["hornet","bone","iron","tallowB"], dark:0},
    {n:"THE FROZEN FALLS", sx:13, sy:0, st:"falls",   item:"lantern",  rooms:21, boss:"hydra",  bn:"THE ICE HYDRA",     foes:["bat","iron","boneT","mage","hex"], dark:0},
    {n:"THE BOG CHAPEL",   sx:0,  sy:6, st:"chapel",  item:"plank",    rooms:23, boss:"witch",  bn:"THE BOG WITCH",     foes:["shroud","grab","bat","mage","tallowB"], dark:0.4},
    {n:"THE QUARRY",       sx:14, sy:5, st:"quarry",  item:"gloves",   rooms:25, boss:"golem",  bn:"THE QUARRY GOLEM",  foes:["iron","mage","gulp","boneT","saw"], dark:0},
    {n:"THE CLOCKTOWER",   sx:1,  sy:0, st:"clock",   item:"silver",   rooms:27, boss:"owl",    bn:"THE CLOCKWORK OWL", foes:["iron","mage","hex","grab","saw","boneT"], dark:0.2},
    {n:"THE FURNACE",      sx:7,  sy:0, st:"furnace", item:null,       rooms:34, boss:"baron",  bn:"THE CINDER BARON",  foes:["mage","iron","gulp","shroud","grab","hex","bat"], dark:0.3}];
  // what the hermit down in each barrow says
  const DHINT=[["A THROWN STICK COMES BACK.","MOST THINGS DON'T."], ["SOME WALLS ONLY LOOK WHOLE.","A FIRECRACKER WILL TELL YOU."],
    ["THE EEL'S TAIL IS IRON.","ITS HEAD IS NOT."], ["THE QUEEN FLIES TOO HIGH","FOR A HATCHET."], ["CUT EVERY HEAD. LUCKILY","IT GROWS NO NEW ONES."],
    ["SHE IS ONLY THERE","WHILE SHE IS CASTING."], ["BLOW THE GOLEM'S ARMOUR","OFF IT FIRST."], ["EIGHT EMBERS OPEN THE FURNACE.","ONLY SILVER PUTS THE BARON OUT."],
    ["WHEN HE FALLS TO ASH,","STRIKE WITH SILVER. QUICKLY."]];
  // the caves: [screen x, y, how it is hidden, what is in it]
  const CAVES=[
    [7,7,"cabin","home"],
    [6,7,"open","shopA"],  [8,6,"open","hint0"],  [9,7,"bush","gift30"],   [11,7,"open","shopB"], [11,6,"bush","heart"], [4,5,"open","tonic"],
    [2,4,"open","hint1"],  [0,4,"bush","gift100"],[3,5,"open","shopC"],   [2,3,"crack","heart"], [0,2,"open","gift10"],
    [3,1,"open","steel"],  [6,1,"crack","gift30"],[4,2,"open","hint2"],   [8,0,"boulder","heart"],[6,2,"crack","shopA"],
    [11,1,"open","hint4"], [14,1,"crack","gift100"],[15,2,"open","shopB"],[12,0,"crack","heart"],
    [7,3,"open","hint3"],  [9,4,"bush","gift10"], [10,4,"open","fee"],
    [12,4,"open","hint7"], [14,3,"boulder","gift100"],[13,6,"open","shopC"],[15,7,"open","heart"],
    [1,6,"open","hint5"],  [0,7,"bush","gift30"], [2,7,"open","fee"],
    [0,1,"open","hint6"],  [2,0,"crack","gift100"],[0,0,"open","shopA"],  [2,2,"bush","satchel"]];
  const SPRINGS=[[9,6],[11,2],[1,4]];
  const HINTS={
    hint0:["THE ROOT CELLAR IS WEST OF HERE,","PAST THE OLD ELMS. IT IS THE FIRST","OF THE NINE BARROWS."],
    hint1:["THE MILL IN FERNBRAKE STILL TURNS,","AND NOBODY HAS GRAIN TO GRIND."],
    hint2:["A MINE MOUTH UP IN THE CRAGS WAS","BLASTED SHUT. IT WILL OPEN THE","SAME WAY IT CLOSED."],
    hint3:["A SPIRE STANDS OUT IN MIRRORMERE.","TOO COLD TO SWIM, BUT THE MINERS","HAD BOATS."],
    hint4:["THE ROPE BRIDGE AT THE FROZEN FALLS","IS HAULED UP. KNOCK THE PULLEY","AND IT COMES DOWN."],
    hint5:["THE BOG CHAPEL IS LOST IN THORNS.","THORNS BURN."],
    hint6:["THE CLOCKTOWER DOOR IS BEHIND A","STONE NO BARE HANDS CAN SHIFT."],
    hint7:["A DITCH RINGS THE QUARRY OUT IN","THE BARRENS. A GOOD PLANK SPANS IT."]};
  const SHOPS={shopA:[["tonic",40],["cr4",20],["buck2",90]], shopB:[["tonic",40],["key",80],["cr4",20]], shopC:[["sat",100],["tonic",40],["buck2",90]]};
  const GIFTS={gift10:10, gift30:30, gift100:100};
  const BITEMS=["stick","crackers","sling","lantern","tonic"];
  const INAME={stick:"THE THROWING STICK", crackers:"FIRECRACKERS", canoe:"THE CANOE", sling:"THE SLING", lantern:"THE LANTERN", plank:"THE PLANK",
    gloves:"THE IRON GLOVES", silver:"THE SILVER HATCHET", steel:"THE STEEL HATCHET", hatchet:"YOUR FATHER'S HATCHET", buck2:"THE OAK BUCKLER",
    tonic:"A TONIC", map:"THE MAP", lode:"THE LODESTONE", key:"A KEY", sat:"A BIGGER SATCHEL", hc:"A HEART CONTAINER", cr4:"FOUR FIRECRACKERS", ember:"AN EMBER"};
  const IUSE={stick:"THROW IT WITH K. IT COMES BACK.", crackers:"K LAYS ONE. STAND BACK.", canoe:"WALK OFF A DOCK INTO THE WATER.", sling:"K SLINGS A STONE.",
    lantern:"K THROWS A FLAME. THORNS BURN.", plank:"IT SPANS ANY DITCH ONE STEP WIDE.", gloves:"PUSH A BOULDER TO SHIFT IT.", silver:"IT CUTS ANYTHING.",
    steel:"IT CUTS TWICE AS DEEP."};

  /* ==== LAYING OUT THE COUNTRY ==== */
  /* A stamp is rows of characters: ',' leaves the cell as it was; 'a' is where it is walked up to (left open, a path
     is carved to it); '.' the country's own ground; k rock, P pine, T tree, w water, R roof, W wall, D dock, F frozen
     falls, h chasm, x chasm the bridge comes down over, p the pulley, S a warm spring, O a boulder, B a thorn bush;
     and what it keeps: d a door, C a cave, c cracked rock over it, b a thorn bush over it, o a boulder over it, s the
     seal. `top` sets it against the top border, `at` where it must go. */
  const STAMPS={
    cabin:  {rows:["kRRRk","RRRRR","WWdWW",",.a.,"], sty:0},
    cellar: {rows:[",kkk,","kkdkk",",.a.,"], sty:1},
    mill:   {rows:["RRRRw","RRRRw","WWdWw",",.a.w"], sty:2},
    mine:   {rows:["kkkkkkk","kkkkkkk","kkkckkk",",,.a.,,"], top:1},
    spire:  {rows:["wwwwwwwww","wwwRRRwww","wwwRRRwww","wwwWdWwww","ww.....ww","ww..D..ww","wwwwwwwww","wwwwwwwww","wwwwDwwww",",,,.a.,,,"], sty:3, at:[6,1]},
    falls:  {rows:["kkkkkkkkkkkkkkkkkkkkk","kkPPkkkkkFFFkkkkPPkkk","kP......FFdFF......Pk","k...........p.......k","k...................k",
                   "hhhhhhhhhhxhhhhhhhhhh","hhhhhhhhhhxhhhhhhhhhh","kk........a........kk"], at:[0,0]},
    chapel: {rows:[",RRR,","RRRRR","WWbWW","B.a.B"], sty:4},
    quarry: {rows:["wwwwwwwww","wkkkkkkkw","wk.kdk.kw","wk.....kw","w.......w","wwwwwwwww",",,,,a,,,,"]},
    clock:  {rows:["kRRRk","kRRRk","kWdWk","k.O.k",",.a.,"], sty:5},
    furnace:{rows:["kkkkkkk","kRRRRRk","kRRRRRk","kWWsWWk",",,.a.,,"], sty:6},
    open:   {rows:["kkk","kCk",".a."], top:1},
    crack:  {rows:["kkk","kck",".a."], top:1},
    bush:   {rows:[".b.",".a."]},
    boulder:{rows:["k.k","kok",".a."]},
    spring: {rows:["kkkkk","kSSSk","kSSSk","..a.."]}};
  const FEATS={};                                                  // by screen: what is laid in it
  DUNS.forEach((D, d)=>{ (FEATS[D.sx+D.sy*OWW]=FEATS[D.sx+D.sy*OWW]||[]).push({st:D.st, k:"dun", d:d}); });
  CAVES.forEach((C, i)=>{ (FEATS[C[0]+C[1]*OWW]=FEATS[C[0]+C[1]*OWW]||[]).push({st:C[2], k:"cave", id:i}); });
  SPRINGS.forEach(S=>{ (FEATS[S[0]+S[1]*OWW]=FEATS[S[0]+S[1]*OWW]||[]).push({st:"spring", k:"spring"}); });

  // which screens open into which, and where along the edge: a tree through each country, more besides, and the passes
  function buildEdges(){
    const E=new Map(), R=rng(9127), same=(a, b, c, d)=>REG[b][a]===REG[d][c];
    const k=(a, b, c, d)=>(a<c || (a===c && b<d)) ? a+","+b+"|"+c+","+d : c+","+d+"|"+a+","+b;
    const add=(a, b, c, d)=>{ const kk=k(a, b, c, d); if(E.has(kk)) return; const len=2+((R()*3)|0);
      E.set(kk, b===d ? {r0:3+((R()*(9-len))|0), len:len} : {c0:4+((R()*(13-len))|0), len:len}); };
    const seen=new Uint8Array(OWW*OWH);
    for(let y=0;y<OWH;y++) for(let x=0;x<OWW;x++){ if(seen[x+y*OWW]) continue;
      const st=[[x, y]]; seen[x+y*OWW]=1;
      while(st.length){ const i=(R()*st.length)|0, cx=st[i][0], cy=st[i][1];
        const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(q=>[cx+q[0], cy+q[1]]).filter(q=>q[0]>=0 && q[1]>=0 && q[0]<OWW && q[1]<OWH && !seen[q[0]+q[1]*OWW] && same(cx, cy, q[0], q[1]));
        if(!nb.length){ st.splice(i, 1); continue; }
        const q=nb[(R()*nb.length)|0]; seen[q[0]+q[1]*OWW]=1; add(cx, cy, q[0], q[1]); st.push(q); } }
    for(let y=0;y<OWH;y++) for(let x=0;x<OWW;x++){
      if(x+1<OWW && same(x, y, x+1, y) && R()<0.55) add(x, y, x+1, y);
      if(y+1<OWH && same(x, y, x, y+1) && R()<0.55) add(x, y, x, y+1); }
    for(const q of PASS) add(q[0], q[1], q[2], q[3]);
    // (the falls' ways in come in under its chasm; the spire's north way keeps clear of the island)
    const fix=(a, b, c, d, o)=>{ const e=E.get(k(a, b, c, d)); if(e) Object.assign(e, o); };
    fix(12,0,13,0, {r0:8, len:3}); fix(13,0,14,0, {r0:8, len:3}); fix(8,2,8,3, {c0:2, len:3});
    return {E:E, k:k};
  }
  let EDGES=null; const OWS=[];
  function owEdge(a, b, c, d){ if(!EDGES) EDGES=buildEdges(); return EDGES.E.get(EDGES.k(a, b, c, d)); }

  // one screen of the valley, as laid out; the live copy (what is burnt, blown, shifted) is made from it on the way in
  function owScreen(sx, sy){
    const id=sx+sy*OWW; if(OWS[id]) return OWS[id];
    const R=rng(hsh(sx+11, sy+7, 4242)), rg=REG[sy][sx], B=BIO[rg], N=NC*NR;
    const g=new Uint8Array(N).fill(B.g), lock=new Uint8Array(N), bord=new Uint8Array(N), sty=new Uint8Array(N), keep=new Uint8Array(N);
    const I=(c, r)=>c+r*NC, inb=(c, r)=>c>=0 && r>=0 && c<NC && r<NR, pk=a=>a[(R()*a.length)|0];
    const S={sx:sx, sy:sy, rg:rg, B:B, g:g, sty:sty, links:new Map(), bridge:[], pulley:-1, hub:0, anim:false, apps:[]};
    // the border: a tree line, a rock face, a reed bed; one to three deep, wandering
    const depth=n=>{ const a=[]; let v=1+((R()*2)|0); for(let i=0;i<n;i++){ if(R()<0.3) v=clampN(v+(R()<0.5?-1:1), 1, 3); a.push(v); } return a; };
    const dT=depth(NC), dB=depth(NC), dL=depth(NR), dR=depth(NR);
    for(let c=0;c<NC;c++){ for(let r=0;r<dT[c];r++) bord[I(c,r)]=1; for(let r=0;r<dB[c];r++) bord[I(c,NR-1-r)]=1; }
    for(let r=0;r<NR;r++){ for(let c=0;c<dL[r];c++) bord[I(c,r)]=1; for(let c=0;c<dR[r];c++) bord[I(NC-1-c,r)]=1; }
    // the ways out, cleared four deep, and the cell each is entered from inside
    const opens=[], way=(c0, r0, c1, r1, tc, tr)=>{ for(let r=r0;r<=r1;r++) for(let c=c0;c<=c1;c++){ bord[I(c,r)]=0; keep[I(c,r)]=1; } opens.push([tc, tr]); };
    let e;
    if(sx+1<OWW && (e=owEdge(sx, sy, sx+1, sy))) way(NC-4, e.r0, NC-1, e.r0+e.len-1, NC-4, e.r0+(e.len>>1));
    if(sx>0 && (e=owEdge(sx-1, sy, sx, sy))) way(0, e.r0, 3, e.r0+e.len-1, 3, e.r0+(e.len>>1));
    if(sy+1<OWH && (e=owEdge(sx, sy, sx, sy+1))) way(e.c0, NR-4, e.c0+e.len-1, NR-1, e.c0+(e.len>>1), NR-4);
    if(sy>0 && (e=owEdge(sx, sy-1, sx, sy))) way(e.c0, 0, e.c0+e.len-1, 3, e.c0+(e.len>>1), 3);
    // the clutter: clumps of the country's own
    const ncl=B.cl[0]+((R()*(B.cl[1]-B.cl[0]+1))|0);
    for(let n=0;n<ncl;n++){ const cx=3+((R()*15)|0), cy=3+((R()*8)|0), rad=0.8+R()*1.5, t=pk(B.c);
      for(let r=cy-2;r<=cy+2;r++) for(let c=cx-2;c<=cx+2;c++) if(inb(c, r) && !keep[I(c,r)] && Math.hypot(c-cx, r-cy)<=rad+R()*0.5) g[I(c,r)]=t; }
    if(B.lake){ const cx=7+R()*6, cy=5+R()*3, rx=4.5+R()*3, ry=2.6+R()*1.6;
      for(let r=1;r<NR-1;r++) for(let c=1;c<NC-1;c++) if(!keep[I(c,r)] && ((c-cx)/rx)*((c-cx)/rx)+((r-cy)/ry)*((r-cy)/ry)<1+R()*0.2) g[I(c,r)]=OT.WATER; }
    if(B.ponds) for(let n=0;n<2+((R()*2)|0);n++){ const cx=3+R()*15, cy=3+R()*8, rad=1+R()*1.4;
      for(let r=1;r<NR-1;r++) for(let c=1;c<NC-1;c++) if(!keep[I(c,r)] && Math.hypot(c-cx, (r-cy)*1.3)<rad) g[I(c,r)]=OT.WATER; }
    if(sx===8 && sy===3) for(let r=1;r<NR-2;r++) for(let c=2;c<NC-2;c++) if(!keep[I(c,r)]) g[I(c,r)]=OT.WATER;
    const bt=B.b[(R()*B.b.length)|0];
    for(let i=0;i<N;i++) if(bord[i]) g[i]=R()<0.75 ? bt : pk(B.b);
    // the stamps: buildings, caves, a spring
    const fits=(st, c0, r0)=>{ const h=st.rows.length, w=st.rows[0].length; if(c0<0 || r0<0 || c0+w>NC || r0+h>NR) return false;
      for(let r=0;r<h;r++) for(let c=0;c<w;c++){ const ch=st.rows[r][c]; if(ch===",") continue; const i=I(c0+c, r0+r);
        if(lock[i] || keep[i]) return false;
        if(ch==="a" && (c0+c<2 || c0+c>NC-3 || r0+r<2 || r0+r>NR-3)) return false; }
      return true; };
    const stampAt=(st, c0, r0, ft)=>{
      for(let r=0;r<st.rows.length;r++) for(let c=0;c<st.rows[r].length;c++){ const ch=st.rows[r][c], i=I(c0+c, r0+r); if(ch===",") continue;
        bord[i]=0;
        if(ch==="a"){ g[i]=B.g; S.apps.push([c0+c, r0+r]); continue; }
        lock[i]=1; sty[i]=st.sty||0;
        const L=(t, rev, hide)=>{ g[i]=t; S.links.set(i, {k:ft.k==="dun" ? "dun" : "cave", d:ft.d, id:ft.id, rev:rev, hide:hide}); };
        const dun=ft.k==="dun";
        switch(ch){
          case ".": g[i]=B.g; break;            case "k": g[i]=OT.ROCK; break;   case "P": g[i]=OT.PINE; break;  case "T": g[i]=OT.TREE; break;
          case "w": g[i]=OT.WATER; break;       case "R": g[i]=OT.ROOF; break;   case "W": g[i]=OT.WALLB; break; case "D": g[i]=OT.DOCK; break;
          case "F": g[i]=OT.FALLS; break;       case "h": g[i]=OT.CHASM; break;  case "x": g[i]=OT.CHASM; S.bridge.push(i); break;
          case "p": g[i]=OT.PULLEY; S.pulley=i; break;   case "S": g[i]=OT.SPRING; break;  case "O": g[i]=OT.BOULDER; break;  case "B": g[i]=OT.BUSH; break;
          case "d": L(OT.DOOR, OT.DOOR, null); break;
          case "C": L(OT.CAVE, OT.CAVE, null); break;
          case "c": L(OT.CRACK, dun ? OT.DOOR : OT.CAVE, "crack"); break;
          case "b": L(OT.BUSH, dun ? OT.DOOR : OT.STAIR, "bush"); break;
          case "o": L(OT.BOULDER, OT.STAIR, "boulder"); break;
          case "s": L(OT.SEAL, OT.DOOR, "seal"); break; } } };
    for(const ft of FEATS[id]||[]){ const st=STAMPS[ft.st]; const h=st.rows.length, w=st.rows[0].length; let at=null;
      if(st.at) at=st.at;
      for(let n=0;n<80 && !at;n++){ const c0=2+((R()*(NC-3-w))|0), r0=st.top ? 1 : 2+((R()*(NR-3-h))|0); if(fits(st, c0, r0)) at=[c0, r0]; }
      for(let r0=1;r0<NR-h && !at;r0++) for(let c0=1;c0<NC-w && !at;c0++) if(fits(st, c0, r0)) at=[c0, r0];
      if(!at) at=[(NC-w)>>1, 3];
      stampAt(st, at[0], at[1], ft); }
    // the middle of the screen, and a way from it to every way out and every door
    let hub=[10, 7]; if(sx===13 && sy===0) hub=[10, 10]; if(sx===8 && sy===3) hub=[10, 11];
    { let best=1e9; for(let r=2;r<NR-2;r++) for(let c=2;c<NC-2;c++){ const i=I(c,r); if(lock[i] || bord[i]) continue;
        const d=Math.hypot(c-hub[0], r-hub[1]); if(d<best){ best=d; S.hub=i; } } }
    const lay=i=>{ if(lock[i]) return; const t=g[i];
      if(t===OT.DOCK || t===OT.BRIDGE || t===OT.SPRING || t===OT.CAVE || t===OT.STAIR || t===OT.DOOR) return;
      g[i]=B.p; bord[i]=0; };
    const carve=(tc, tr)=>{ const t=I(tc, tr), s=S.hub, dist=new Float64Array(N).fill(1e9), prev=new Int16Array(N).fill(-1), done=new Uint8Array(N); dist[s]=0;
      for(;;){ let u=-1, best=1e9; for(let i=0;i<N;i++) if(!done[i] && dist[i]<best){ best=dist[i]; u=i; }
        if(u<0 || u===t) break; done[u]=1; const uc=u%NC, ur=(u/NC)|0;
        for(let k=0;k<4;k++){ const vc=uc+DX[k], vr=ur+DY[k]; if(!inb(vc, vr)) continue; const v=I(vc, vr); if(done[v] || (lock[v] && v!==t)) continue;
          const tt=g[v], w=(OWALK[tt] ? 1 : tt===OT.WATER ? 5 : 3)+(bord[v] ? 40 : 0);
          if(dist[u]+w<dist[v]){ dist[v]=dist[u]+w; prev[v]=u; } } }
      if(dist[t]>=1e9) return;
      for(let v=t; v>=0; v=prev[v]){ lay(v); const p=prev[v]; if(p<0) break;
        const vc=v%NC, vr=(v/NC)|0;                                  // (two wide, beside the step)
        if(Math.abs(v-p)===NC){ if(vc+1<NC-1 && !bord[I(vc+1, vr)]) lay(I(vc+1, vr)); }
        else if(vr+1<NR-1 && !bord[I(vc, vr+1)]) lay(I(vc, vr+1)); } };
    for(const o of opens) carve(o[0], o[1]);
    for(const a of S.apps) carve(a[0], a[1]);
    // and the ways out themselves, all the way to the edge
    for(let i=0;i<N;i++) if(keep[i] && !lock[i] && !OWALK[g[i]]) g[i]=B.p===B.g ? B.g : B.p;
    // flowers and tall grass on the open ground
    for(let i=0;i<N;i++) if(!lock[i] && g[i]===B.g && B.d.length && R()<0.12) g[i]=pk(B.d);
    for(let i=0;i<N;i++) if(g[i]===OT.WATER || g[i]===OT.SPRING || g[i]===OT.FALLS || g[i]===OT.DOCK) S.anim=true;
    OWS[id]=S; return S;
  }

  /* ==== THE BARROWS ==== */
  // a room's floor inside its walls, 17 × 10: . floor, B block, S statue, w water (fire in the furnace), M a block that
  // shifts, F a statue that spits fire, T sand. `k`: open (its middle clear), push, moat (a ditch a plank spans), isle
  const TPL=[
    {k:"open", rows:[".................",".................",".................",".................",".................",".................",".................",".................",".................","................."]},
    {k:"open", rows:[".................",".................","...BB.......BB...","...BB.......BB...",".................",".................","...BB.......BB...","...BB.......BB...",".................","................."]},
    {k:"open", rows:[".................",".B...B.....B...B.",".................",".................",".................",".................",".................",".................",".B...B.....B...B.","................."]},
    {k:"open", rows:[".................",".................",".....BBBBBBB.....",".....B.....B.....",".....B.....B.....",".....B.....B.....",".....B.....B.....",".....BBB.BBB.....",".................","................."]},
    {k:"open", fire:1, rows:[".................",".F.............F.",".................",".................",".................",".................",".................",".................",".F.............F.","................."]},
    {k:"open", rows:[".................",".wwww.......wwww.",".wwww.......wwww.",".................",".................",".................",".................",".wwww.......wwww.",".wwww.......wwww.","................."]},
    {k:"open", rows:[".................","....B.......B....","....B.......B....","....B.......B....",".................",".................","....B.......B....","....B.......B....","....B.......B....","................."]},
    {k:"open", rows:[".................","..B.B.B...B.B.B..",".................","..B.B.B...B.B.B..",".................",".................","..B.B.B...B.B.B..",".................","..B.B.B...B.B.B..","................."]},
    {k:"plain", rows:[".................",".................",".................","......wwwww......","......wwwww......","......wwwww......","......wwwww......",".................",".................","................."]},
    {k:"push", rows:[".................",".................",".................","......B.M.B......",".................",".................","......B...B......",".................",".................","................."]},
    {k:"open", rows:[".................",".................","...B.........B...","...B.........B...","...B.........B...","...B.........B...","...BBBBB.BBBBB...",".................",".................","................."]},
    {k:"open", rows:[".................",".B.............B.","..B...........B..","...B.........B...",".................",".................","...B.........B...","..B...........B..",".B.............B.","................."]},
    {k:"moat", rows:[".....w...........",".....w...........",".....w...........",".....w...........",".....w...........",".....w...........",".....w...........",".....w...........",".....w...........",".....w..........."]},
    {k:"open", rows:[".................",".................","..S..S.....S..S..",".................",".................",".................",".................","..S..S.....S..S..",".................","................."]},
    {k:"open", rows:["........T........","........T........","........T........","........T........","TTTTTTTTTTTTTTTTT","TTTTTTTTTTTTTTTTT","........T........","........T........","........T........","........T........"]},
    {k:"isle", rows:[".................",".................","......wwwww......","......w...w......","......w...w......","......w...w......","......wwwww......",".................",".................","................."]},
    {k:"moat", rows:[".................",".................","wwwwwwwwwwwwwwwww",".................",".................",".................",".................",".................",".................","................."]},
    {k:"moat", rows:[".................",".................",".................",".................",".................",".................",".................","wwwwwwwwwwwwwwwww",".................","................."]},
    {k:"open", fire:1, rows:[".................",".................","....F.......F....",".................","......B...B......","......B...B......",".................","....F.......F....",".................","................."]}];
  const ek=(a, b)=>a<b ? a+"-"+b : b+"-"+a;
  // the door cells of a room (interior coordinates) by facing, and its middle
  const ENTRY=[[[8,9]], [[8,0]], [[0,4],[0,5]], [[16,4],[16,5]]];
  // can every door of a room be reached from every other, with a plank or without?
  function tplJoins(t, flip, dirs, plank, mid){
    const G=new Uint8Array(17*10), rows=TPL[t].rows;
    for(let r=0;r<10;r++) for(let c=0;c<17;c++){ const ch=rows[r][flip ? 16-c : c]; G[c+r*17]=ch==="." || ch==="T" ? 1 : ch==="w" ? 2 : 0; }
    const seen=new Uint8Array(170), st=[], starts=[];
    for(const k of dirs) for(const q of ENTRY[k]) starts.push(q[0]+q[1]*17);
    if(mid) starts.push(8+4*17);
    if(!starts.length) return true;
    for(const s of starts) if(G[s]!==1) return false;
    seen[starts[0]]=1; st.push(starts[0]);
    while(st.length){ const u=st.pop(), uc=u%17, ur=(u/17)|0;
      for(let k=0;k<4;k++){ const vc=uc+DX[k], vr=ur+DY[k]; if(vc<0||vr<0||vc>16||vr>9) continue; const v=vc+vr*17; if(seen[v]) continue;
        if(G[v]===1){ seen[v]=1; st.push(v); }
        else if(G[v]===2 && plank){ const wc=vc+DX[k], wr=vr+DY[k]; if(wc<0||wr<0||wc>16||wr>9) continue; const w=wc+wr*17; if(G[w]===1 && !seen[w]){ seen[w]=1; st.push(w); } } } }
    return starts.every(s=>seen[s]);
  }
  const DUNC=[];
  function dunGet(d){ return DUNC[d]||(DUNC[d]=dunBuild(d)); }
  function dunBuild(d){ for(let n=0;n<600;n++){ const D=dunTry(d, rng(hsh(d+1, n, 777))); if(D) return D; } throw new Error("barrow "+d); }
  function dunTry(d, R){
    const DD=DUNS[d], N=DD.rooms, cell=new Int16Array(DGW*DGH).fill(-1), rooms=[];
    const add=(x, y, p)=>{ const i=rooms.length; rooms.push({i:i, x:x, y:y, par:p, dep:p<0 ? 0 : rooms[p].dep+1, kids:[], foes:[], key:0}); cell[x+y*DGW]=i; if(p>=0) rooms[p].kids.push(i); return i; };
    add(3+((R()*2)|0), DGH-1, -1);
    let guard=0;
    while(rooms.length<N-1){ if(++guard>6000) return null;
      const pi=R()<0.55 ? Math.max(0, rooms.length-1-((R()*3)|0)) : (R()*rooms.length)|0, p=rooms[pi], k=(R()*4)|0, nx=p.x+DX[k], ny=p.y+DY[k];
      if(nx<0 || ny<0 || nx>=DGW || ny>=DGH || cell[nx+ny*DGW]>=0) continue;
      add(nx, ny, pi); }
    // the keeper: the deepest room with space beyond it for the ember's
    let boss=-1, ex=0, ey=0;
    for(const r of rooms){ if(r.i===0) continue;
      for(let k=0;k<4;k++){ const nx=r.x+DX[k], ny=r.y+DY[k]; if(nx<0 || ny<0 || nx>=DGW || ny>=DGH || cell[nx+ny*DGW]>=0) continue;
        if(boss<0 || r.dep>rooms[boss].dep){ boss=r.i; ex=nx; ey=ny; } } }
    if(boss<0 || rooms[boss].dep<Math.min(6, 3+d)) return null;
    const ember=add(ex, ey, boss);
    const P=[]; for(let i=boss;i>=0;i=rooms[i].par) P.unshift(i);
    const onP=new Uint8Array(rooms.length); P.forEach(i=>{ onP[i]=1; }); onP[ember]=1;
    let item=-1;
    if(DD.item){ for(const r of rooms){ if(onP[r.i] || r.i===0) continue; if(item<0 || r.dep>rooms[item].dep) item=r.i; }
      if(item<0 || rooms[item].dep<2) return null; }
    const E=new Map();
    for(const r of rooms) if(r.par>=0) E.set(ek(r.i, r.par), {a:r.par, b:r.i, t:"open", own:r.i, id:ek(r.i, r.par), tree:1});
    // the locks on the way to the keeper, each key in the stretch before its lock
    const cand=[]; for(let j=2;j<=P.length-2;j++) cand.push(j);
    const nL=Math.min([1,1,2,2,3,3,3,4,4][d], cand.length); if(nL<1) return null;
    const LJ=[]; while(LJ.length<nL) LJ.push(cand.splice((R()*cand.length)|0, 1)[0]); LJ.sort((a, b)=>a-b);
    for(const j of LJ) E.get(ek(P[j-1], P[j])).t="lock";
    const reg=new Int8Array(rooms.length); for(const r of rooms) if(r.par>=0) reg[r.i]=reg[r.par]+(E.get(ek(r.i, r.par)).t==="lock" ? 1 : 0);
    for(let i=0;i<nL;i++){ const pool=rooms.filter(r=>reg[r.i]===i && !r.key && r.i!==boss && r.i!==ember && r.i!==item);
      if(!pool.length) return null; const off=pool.filter(r=>!onP[r.i]), pk=off.length && R()<0.7 ? off : pool; pk[(R()*pk.length)|0].key=1; }
    // side doors locked too, each key beside its door and never behind one
    const sub=i=>{ const out=[i]; for(let k=0;k<out.length;k++) for(const c of rooms[out[k]].kids) out.push(c); return out; };
    const inSide=new Uint8Array(rooms.length);
    for(let n=0;n<(d>=6 ? 2 : d>=3 ? 1 : 0);n++){
      const cs=rooms.filter(r=>r.par>=0 && !onP[r.i] && !inSide[r.i] && E.get(ek(r.i, r.par)).t==="open" && sub(r.i).every(q=>!rooms[q].key));
      if(!cs.length) break; const c=cs[(R()*cs.length)|0], S=sub(c.i);
      const pool=rooms.filter(r=>reg[r.i]===reg[c.par] && !r.key && r.i!==boss && r.i!==ember && S.indexOf(r.i)<0 && !inSide[r.i]);
      if(!pool.length) continue;
      E.get(ek(c.i, c.par)).t="lock"; S.forEach(q=>{ inSide[q]=1; }); pool[(R()*pool.length)|0].key=1; }
    // the keeper's doors shut behind you; some walls are thin
    E.get(ek(P[P.length-2], boss)).t="shut"; E.get(ek(P[P.length-2], boss)).own=boss;
    const eb=E.get(ek(boss, ember)); eb.t="shut"; eb.own=boss;
    for(const e of E.values()){ if(e.t!=="open" || e.b===boss || e.b===ember) continue;
      if(d>=2 && R()<0.14) e.t="bomb"; else if(R()<0.32) e.t="shut"; }
    // and the odd way round between two rooms of one stretch
    for(const r of rooms){ if(r.i===boss || r.i===ember || inSide[r.i]) continue;
      for(const k of [0, 3]){ const nx=r.x+DX[k], ny=r.y+DY[k]; if(nx>=DGW || ny>=DGH) continue; const j=cell[nx+ny*DGW];
        if(j<0 || j===boss || j===ember || inSide[j] || reg[j]!==reg[r.i] || E.has(ek(r.i, j))) continue;
        if(R()<0.22) E.set(ek(r.i, j), {a:Math.min(r.i, j), b:Math.max(r.i, j), t:d>=1 && R()<0.55 ? "bomb" : "open", own:-1, id:ek(r.i, j), tree:0}); } }
    const D={d:d, rooms:rooms, cell:cell, E:E, boss:boss, ember:ember, item:item, P:P};
    // what is in each room
    const free=rooms.filter(r=>r.i!==0 && r.i!==boss && r.i!==ember && r.i!==item);
    const pickRoom=(f)=>{ const c=free.filter(f||(()=>true)); return c.length ? c[(R()*c.length)|0] : null; };
    const mr=pickRoom(r=>reg[r.i]<=1 && !r.key); if(mr) mr.map=1;
    const lr=pickRoom(r=>!r.map && !r.key); if(lr) lr.lode=1;
    const hr=pickRoom(r=>!r.kids.length && !onP[r.i] && !r.map && !r.lode && !r.key); if(hr) hr.hint=1;
    for(let n=0;n<1+(d>3 ? 1 : 0);n++){ const pr=pickRoom(r=>!r.map && !r.lode && !r.hint && !r.key && !r.push && r.kids.some(c=>E.get(ek(c, r.i)).t==="open"));
      if(!pr) break; pr.push=1; const c=pr.kids.find(c=>E.get(ek(c, pr.i)).t==="open"); const e=E.get(ek(c, pr.i)); e.t="shut"; e.own=pr.i; }
    if(item>=0) rooms[item].item=DD.item;
    rooms[boss].boss=DD.boss; rooms[ember].ember=1;
    for(const r of rooms){
      if(r.i!==0 && r.i!==ember && !r.hint && r.i!==boss){
        const n=Math.min(6, 2+((R()*3)|0)+(d>>1)); for(let k=0;k<n;k++) r.foes.push(DD.foes[(R()*DD.foes.length)|0]); }
      r.dark=R()<DD.dark && r.i!==boss ? 1 : 0;
      if(r.key && r.foes.length && R()<0.5) r.key=2;                  // (a key that turns up once the room is cleared)
      // its floor: one that joins all its doors (and its middle, where something stands there)
      const dirs=[]; for(let k=0;k<4;k++){ const nx=r.x+DX[k], ny=r.y+DY[k]; if(nx<0||ny<0||nx>=DGW||ny>=DGH) continue; const j=cell[nx+ny*DGW]; if(j>=0 && E.has(ek(r.i, j))) dirs.push(k); }
      if(r.i===0) dirs.push(0);
      const mid=!!(r.item || r.map || r.lode || r.hint || r.key || r.ember || r.boss), plank=d>=7;
      let opts;
      if(r.i===0) opts=[0, 1, 2, 13]; else if(r.ember) opts=[0]; else if(r.boss) opts=[0, 2, 13]; else if(r.push) opts=[9];
      else if(r.item && d>=7) opts=[15, 0, 1];
      else { opts=[0,1,2,3,5,6,7,8,10,11,13,14]; if(d>=3) opts.push(4, 18); if(plank) opts.push(12, 12, 16, 17); }
      for(let k=opts.length-1;k>0;k--){ const j=(R()*(k+1))|0, t=opts[k]; opts[k]=opts[j]; opts[j]=t; }
      r.tpl=-1;
      for(const t of opts){ const fl=R()<0.5 ? 1 : 0; if(mid && TPL[t].k!=="open" && TPL[t].k!=="isle") continue;
        if(tplJoins(t, fl, dirs, plank, mid)){ r.tpl=t; r.flip=fl; break; } }
      if(r.tpl<0){ r.tpl=0; r.flip=0; }
      if(r.push && r.tpl!==9){ r.push=0; for(const c of r.kids){ const e=E.get(ek(c, r.i)); if(e.own===r.i) e.own=c; } } }
    // a shutter only where there is something to clear
    for(const e of E.values()) if(e.t==="shut" && e.own>=0){ const o=rooms[e.own]; if(!o.foes.length && !o.boss && !o.push) e.t="open"; }
    return D;
  }

  /* ==== PICTURES ==== */
  const TC={};                                                     // each tile, once per look
  function otile(t, rg, v, f, st){ const ky=t+"."+rg+"."+v+"."+f+"."+st; let c=TC[ky]; if(c) return c; c=mk(TS, TS); paintOT(c.getContext("2d"), t, rg, v, f, st); TC[ky]=c; return c; }
  const disc=(x, c, cx, cy, r)=>{ x.fillStyle=c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI*2); x.fill(); };
  function paintOT(x, t, rg, v, f, st){
    const P=OPAL[rg], R=rng(hsh(t+1, v+1, rg.charCodeAt(0))), F=(c, a, b, w, h)=>{ x.fillStyle=c; x.fillRect(a, b, w, h); };
    const speck=(b0, c2, c3, n)=>{ F(b0, 0, 0, 16, 16); for(let k=0;k<n;k++){ const a=(R()*15)|0, b=(R()*15)|0; F(R()<0.5 ? c2 : c3, a, b, 1+((R()*2)|0), 1); } };
    const ground=tt=>{ switch(tt){
        case OT.SAND: speck("#d0b070", "#b89858", "#e0c488", 10); break;
        case OT.SNOW: speck("#c4d0da", "#aab8c8", "#d4dee6", 8); F("#e0e8ee", (R()*15)|0, (R()*15)|0, 1, 1); break;
        case OT.ASH: speck("#6a625a", "#5a524a", "#7a726a", 12); break;
        case OT.MARSH: speck("#5a6a3a", "#4a5830", "#6c7e48", 10); if(v&1) F("#3c5c4c", 3+((R()*7)|0), 4+((R()*8)|0), 4, 2); break;
        case OT.DIRT: speck(P.di, P.di2, P.g3, 10); break;
        case OT.PATH: speck(P.pa, P.pa2, P.pa2, 8); break;
        case OT.STONE: F(P.st, 0, 0, 16, 16); F(P.st2, 0, 7, 16, 1); F(P.st2, (v&1) ? 4 : 10, 0, 1, 7); F(P.st2, (v&1) ? 11 : 5, 8, 1, 8); F(P.st2, 0, 15, 16, 1); break;
        default: speck(P.g, P.g2, P.g3, 6); for(let k=0;k<3;k++){ const a=1+((R()*12)|0), b=2+((R()*11)|0); F(P.g2, a, b, 1, 2); F(P.g2, a+2, b, 1, 2); F(P.g3, a+1, b+1, 1, 1); } } };
    const base=BIO[rg].g, S=STY[st]||STY[0];
    const rockT=()=>{ F(P.rk, 0, 0, 16, 16);
      for(let k=0;k<5;k++){ const a=(R()*12)|0, b=(R()*12)|0; F(R()<0.5 ? P.rk2 : P.rk3, a, b, 2+((R()*4)|0), 2+((R()*3)|0)); }
      F(P.rk2, 0, 0, 16, 2); F(P.rk2, 0, 0, 2, 16); F(P.rk3, 0, 14, 16, 2); F(P.rk3, 14, 0, 2, 16); F(P.rk, 2, 2, 1, 1); };
    switch(t){
      case OT.GRASS: case OT.SAND: case OT.SNOW: case OT.ASH: case OT.MARSH: case OT.DIRT: case OT.PATH: case OT.STONE: ground(t); break;
      case OT.FLOWER: ground(base); for(let k=0;k<3;k++){ const a=2+((R()*11)|0), b=2+((R()*11)|0), c=["#e8c840","#d86a8a","#d8ccb0","#8a9ae0"][(R()*4)|0];
          F(c, a-1, b, 3, 1); F(c, a, b-1, 1, 3); F("#c87a20", a, b, 1, 1); } break;
      case OT.TALL: ground(base); for(let k=0;k<6;k++){ const a=1+k*2.4|0, h=6+((R()*5)|0); F(P.g2, a, 15-h, 1, h); F(P.g3, a+1, 16-h, 1, h-2); } break;
      case OT.TREE: case OT.ORCH: ground(base); F(P.tk, 7, 11, 3, 5); F("#3a2410", 9, 11, 1, 5);
        disc(x, P.tr3, 8, 8, 7.6); disc(x, t===OT.ORCH ? P.tr2 : P.tr, 8, 7, 6.6); disc(x, t===OT.ORCH ? P.g3 : P.tr2, 6, 5, 3.4);
        for(let k=0;k<4;k++) F(P.tr3, 3+((R()*10)|0), 5+((R()*7)|0), 2, 1);
        if(t===OT.ORCH) for(let k=0;k<4;k++){ const a=3+((R()*9)|0), b=4+((R()*7)|0); F("#c83a2a", a, b, 2, 2); F("#e8805a", a, b, 1, 1); } break;
      case OT.PINE: ground(base); F(P.tk, 7, 12, 2, 4);
        for(let k=0;k<3;k++){ const y0=1+k*4, w=4+k*2; x.fillStyle=P.tr3; x.beginPath(); x.moveTo(8, y0); x.lineTo(8-w-1, y0+6); x.lineTo(8+w+1, y0+6); x.fill();
          x.fillStyle=P.tr; x.beginPath(); x.moveTo(8, y0+1); x.lineTo(8-w, y0+5); x.lineTo(8+w, y0+5); x.fill();
          x.fillStyle=P.tr2; x.beginPath(); x.moveTo(8, y0+1); x.lineTo(8-w, y0+5); x.lineTo(7, y0+5); x.fill();
          if(rg==="F") F("#d4dee6", 8-w+1, y0+4, w, 1); } break;
      case OT.DEAD: ground(base); F("#3a2e24", 7, 4, 2, 12); F("#2a221a", 8, 4, 1, 12);
        F("#3a2e24", 4, 5, 3, 1); F("#3a2e24", 3, 3, 1, 2); F("#3a2e24", 9, 7, 4, 1); F("#3a2e24", 12, 5, 1, 2); F("#3a2e24", 6, 2, 1, 2); F("#4a3e32", 5, 9, 2, 1); break;
      case OT.ROCK: rockT(); break;
      case OT.CRACK: rockT(); x.strokeStyle="#241c18"; x.lineWidth=1; x.beginPath(); x.moveTo(8, 3); x.lineTo(6, 6); x.lineTo(9, 8); x.lineTo(7, 11); x.lineTo(9, 14);
        x.moveTo(9, 8); x.lineTo(12, 9); x.moveTo(6, 6); x.lineTo(3, 7); x.stroke(); break;
      case OT.CAVE: rockT(); F("#0a0806", 4, 7, 8, 9); disc(x, "#0a0806", 8, 7, 4); F(P.rk3, 3, 7, 1, 9); F(P.rk3, 12, 7, 1, 9); break;
      case OT.STAIR: ground(base); F("#1a1410", 2, 2, 12, 12); for(let k=0;k<4;k++) F(k&1 ? "#3a3028" : "#4a4036", 3, 3+k*3, 10, 2); F("#0a0806", 3, 12, 10, 2); break;
      case OT.BOULDER: ground(base); disc(x, P.rk3, 8, 9, 7.2); disc(x, P.rk, 8, 8, 6.4); disc(x, P.rk2, 6, 6, 3); F(P.rk3, 9, 10, 3, 1); break;
      case OT.WATER: F(P.wa, 0, 0, 16, 16); for(let k=0;k<4;k++){ const a=((k*7+v*5+f*3)%14), b=(k*4+2+(f&1))%15; F(P.wa2, a, b, 3, 1); F(P.wa3, (a+6)%14, (b+2)%15, 2, 1); } break;
      case OT.BRIDGE: F(P.wa, 0, 0, 16, 16); F("#8a6238", 0, 2, 16, 12); for(let k=0;k<4;k++) F("#6a4628", 0, 4+k*3, 16, 1); F("#5a3a1e", 0, 1, 16, 2); F("#5a3a1e", 0, 13, 16, 2); break;
      case OT.DOCK: F(P.wa, 0, 0, 16, 16); F(P.wa2, (f*5)%12, 3, 3, 1); F("#8a6238", 2, 0, 12, 16); for(let k=0;k<3;k++) F("#6a4628", 5+k*3, 0, 1, 16); F("#4a2e14", 1, 0, 2, 16); F("#4a2e14", 13, 0, 2, 16); break;
      case OT.BUSH: ground(base); disc(x, "#1e3a1a", 8, 9, 7); disc(x, "#2e5a26", 8, 8, 6); disc(x, "#447a34", 6, 6, 2.6);
        x.strokeStyle="#16280f"; x.beginPath(); for(let k=0;k<10;k++){ const a=k/10*Math.PI*2; x.moveTo(8+Math.cos(a)*5, 8+Math.sin(a)*5); x.lineTo(8+Math.cos(a)*7.6, 8+Math.sin(a)*7.6); } x.stroke();
        F("#a83a5a", 5, 9, 2, 2); F("#a83a5a", 10, 6, 2, 2); break;
      case OT.GRAVE: ground(base); F("#5a4a3a", 3, 13, 10, 2); F("#7a7a74", 4, 5, 8, 9); disc(x, "#7a7a74", 8, 5, 4); F("#5a5a54", 10, 4, 2, 10); F("#4a4a44", 6, 7, 4, 1); F("#4a4a44", 6, 9, 3, 1); break;
      case OT.REED: ground(OT.MARSH); for(let k=0;k<5;k++){ const a=2+k*3, h=9+((R()*4)|0); F("#6a7a3a", a, 15-h, 1, h); F("#5a3a1e", a, 15-h, 1, 3); } break;
      case OT.CHASM: F("#0a0a0e", 0, 0, 16, 16); F("#16161c", 0, 0, 16, 2); F("#121216", (v*3)%12, 7, 3, 1); F("#121216", (v*7+4)%12, 11, 2, 1); break;
      case OT.PULLEY: ground(base); F("#5a3a1e", 6, 4, 3, 12); disc(x, "#4a4a50", 8, 5, 4.2); disc(x, "#8a8a84", 8, 5, 3.2); disc(x, "#3a3a40", 8, 5, 1);
        F("#c8a86a", 11, 5, 1, 11); F("#c8a86a", 4, 5, 1, 6); break;
      case OT.DOOR: if(st) F(S[0], 0, 0, 16, 16); else rockT(); F(S[4], 2, 3, 12, 13); F("#0c0806", 4, 6, 8, 10); disc(x, "#0c0806", 8, 6, 4); disc(x, S[4], 8, 3, 2); break;
      case OT.WALLB: F(S[0], 0, 0, 16, 16);
        if(st===1 || st===4 || st===6){ for(let k=0;k<4;k++){ F(S[1], 0, k*4+3, 16, 1); F(S[1], (k&1) ? 4 : 11, k*4, 1, 3); } }
        else { for(let k=0;k<4;k++) F(S[1], 0, k*4+3, 16, 1); F(S[1], 0, 0, 1, 16); }
        if(st===5) disc(x, "#d8c890", 8, 7, 3.2), disc(x, "#3a3a34", 8, 7, 0.8); break;
      case OT.ROOF: F(S[2], 0, 0, 16, 16); for(let k=0;k<4;k++){ F(S[3], 0, k*4+3, 16, 1); for(let j=0;j<4;j++) F(S[3], j*4+((k&1)*2), k*4, 1, 3); } break;
      case OT.SEAL: F("#3a2a28", 0, 0, 16, 16); disc(x, "#241816", 8, 8, 7.5); disc(x, "#5a4a44", 8, 8, 6.5);
        for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; F("#8a3a1a", 7+Math.cos(a)*4.5, 7+Math.sin(a)*4.5, 2, 2); } disc(x, "#c84a10", 8, 8, 1.6); break;
      case OT.FENCE: ground(base); F("#7a5a34", 0, 5, 16, 2); F("#7a5a34", 0, 10, 16, 2); F("#5a3e22", 2, 3, 2, 11); F("#5a3e22", 11, 3, 2, 11); break;
      case OT.CACTUS: ground(OT.SAND); F("#2e5a26", 6, 2, 5, 13); F("#4c7a3a", 7, 2, 2, 13); F("#2e5a26", 2, 6, 4, 2); F("#2e5a26", 2, 3, 2, 4);
        F("#2e5a26", 11, 8, 3, 2); F("#2e5a26", 12, 5, 2, 4); F("#e8c840", 8, 1, 1, 1); break;
      case OT.SPRING: F("#2c8aa0", 0, 0, 16, 16); for(let k=0;k<3;k++) F("#6ac4d0", (k*5+f*2)%13, 3+k*4, 4, 1); F("#c8f0e8", (f*7+v*3)%14, (f*5+v)%14, 1, 1); break;
      case OT.FALLS: F("#8abcd6", 0, 0, 16, 16); for(let k=0;k<5;k++) F(k&1 ? "#c8e4f0" : "#6a9ec0", k*3+1, 0, 1, 16); F("#d8ecf4", 0, 14, 16, 2); break;
      default: ground(base);
    }
  }

  /* the barrows' rooms: each painted once for the way its doors stand */
  const DPAL=[ // wall, its light, its dark; floor, floor 2; water, water 2; what glows
    ["#7a5432","#9a7048","#4a3018","#4a3624","#3e2c1c","#2a4a5a","#4a6a7a","#c8a050"],
    ["#8a6440","#a8804e","#54381e","#6a4c2e","#5c4026","#2a5a7a","#4a7a9a","#d8b060"],
    ["#545a64","#707884","#30343c","#33363e","#2a2c33","#1e4a6a","#3a6a8a","#c8a050"],
    ["#b08430","#cca048","#6a4a14","#7a5618","#6a4a12","#2a5a6a","#4a7a8a","#f0c040"],
    ["#6a9ab8","#8ab8d4","#3a6684","#a8c4d4","#98b6c8","#3a7ab0","#6aa0cc","#d0ecf8"],
    ["#4e6040","#6a7c56","#2c3824","#2e3a28","#263022","#2a4a3a","#4a6a54","#a8c870"],
    ["#b08a5a","#cca476","#6e5434","#8a6a44","#7a5c3a","#3a6a8a","#5a8aa8","#e0b070"],
    ["#4a6e6e","#66908e","#284444","#2c3e3e","#243434","#1e4a5a","#3a6a7a","#d8b040"],
    ["#6a2418","#8a3a24","#3a0e08","#2a100c","#220c0a","#c84a10","#f0901a","#ff8a2a"]];
  const RT={FLOOR:0, WALL:1, BLOCK:2, STATUE:3, WATER:4, MBLOCK:5, GAP:6, FIRE:7, SAND:8};
  const RWALK=new Uint8Array(10); RWALK[0]=RWALK[6]=RWALK[8]=1;
  const GAPS=[[[10,12],[10,13]], [[10,0],[10,1]], [[0,6],[1,6],[0,7],[1,7]], [[19,6],[20,6],[19,7],[20,7]]];
  function paintRoom(x, d, g, doors){
    const P=DPAL[d], F=(c, a, b, w, h)=>{ x.fillStyle=c; x.fillRect(a, b, w, h); }, R=rng(hsh(d, 5, 9));
    // the walls: a face of courses all round, darker at the corners, a lip where they meet the floor
    F(P[2], 0, 0, PW, PH); F(P[0], 4, 4, PW-8, PH-8);
    for(let y=6;y<PH-4;y+=6) for(let xx=6+((y/6)&1)*6;xx<PW-6;xx+=12) F(P[2], xx, y, 1, 5);
    for(let y=6;y<PH-4;y+=6) F(P[2], 4, y, PW-8, 1);
    F(P[1], 4, 4, PW-8, 2); F(P[1], 4, 4, 2, PH-8);
    F(P[2], 28, 28, PW-56, PH-56); F(P[1], 30, 30, PW-60, PH-60);
    // the floor, tile by tile
    for(let r=2;r<NR-2;r++) for(let c=2;c<NC-2;c++){ const t=g[c+r*NC], X=c*TS, Y=r*TS;
      F(((c+r)&1) ? P[3] : P[4], X, Y, 16, 16); F(P[4], X, Y, 16, 1); F(P[4], X, Y, 1, 16);
      if(t===RT.BLOCK || t===RT.MBLOCK){ F(P[2], X, Y, 16, 16); F(P[0], X+1, Y+1, 14, 13); F(P[1], X+1, Y+1, 14, 2); F(P[1], X+1, Y+1, 2, 12); F(P[2], X+3, Y+12, 12, 2); }
      else if(t===RT.STATUE || t===RT.FIRE){ F(P[2], X+2, Y+10, 12, 6); disc(x, P[2], X+8, Y+7, 6); disc(x, P[0], X+8, Y+6, 5);
        F(P[1], X+4, Y+3, 3, 2); F(P[1], X+10, Y+3, 3, 2); F(t===RT.FIRE ? "#e84a1a" : P[2], X+5, Y+6, 2, 2); F(t===RT.FIRE ? "#e84a1a" : P[2], X+10, Y+6, 2, 2); F(P[2], X+6, Y+10, 5, 1); }
      else if(t===RT.WATER){ F(P[5], X, Y, 16, 16); F(P[6], X+((c*5)%10), Y+4, 4, 1); F(P[6], X+((c*3+5)%10), Y+11, 3, 1); }
      else if(t===RT.SAND){ F("#9a8456", X, Y, 16, 16); for(let k=0;k<5;k++) F("#7a6a44", X+((R()*15)|0), Y+((R()*15)|0), 1, 1); } }
    // the doors
    for(let k=0;k<4;k++){ const s=doors[k]; if(!s) continue; doorArt(x, P, k, s); }
  }
  // a doorway: open, locked, shuttered, blown through, or a thin wall that looks whole
  const GAPR=[[160,192,16,32],[160,0,16,32],[0,96,32,32],[304,96,32,32]];
  function doorArt(x, P, k, s){ const F=(c, a, b, w, h)=>{ x.fillStyle=c; x.fillRect(a, b, w, h); };
    const q=GAPR[k], X=q[0], Y=q[1], w=q[2], h=q[3], hz=k<2;
    if(s==="wall") return;
    if(s==="bombC"){ x.strokeStyle=P[2]; x.lineWidth=1; x.beginPath(); const cx=X+w/2, cy=Y+h/2;
      x.moveTo(cx-4, cy-9); x.lineTo(cx+1, cy-2); x.lineTo(cx-2, cy+6); x.moveTo(cx+1, cy-2); x.lineTo(cx+6, cy-3); x.stroke(); return; }
    if(hz) F(P[2], X-5, Y, w+10, h); else F(P[2], X, Y-5, w, h+10);
    if(s==="bomb"){ F("#080606", X-2, Y-2, w+4, h+4); F(P[2], hz ? X-3 : X+4, hz ? Y+6 : Y-3, 2, 4); F(P[2], hz ? X+w+1 : X+20, hz ? Y+18 : Y+h-1, 2, 4); return; }
    F("#080606", X, Y, w, h);
    if(hz){ F(P[1], X-4, Y, 2, h); F(P[1], X+w+2, Y, 2, h); } else { F(P[1], X, Y-4, w, 2); F(P[1], X, Y+h+2, w, 2); }
    if(s==="lock"){ F("#6a4a2a", X, Y, w, h); F("#4a2e14", hz ? X+7 : X, hz ? Y : Y+15, hz ? 2 : w, hz ? h : 2);
      disc(x, P[7], X+w/2, Y+h/2, 3.6); F("#1a1008", X+w/2-1, Y+h/2-2, 2, 5); }
    if(s==="shut"){ x.fillStyle="#6a6a74"; if(hz){ x.fillRect(X+1, Y, 3, h); x.fillRect(X+6.5, Y, 3, h); x.fillRect(X+12, Y, 3, h); x.fillRect(X, Y+14, w, 3); }
      else { x.fillRect(X, Y+1, w, 3); x.fillRect(X, Y+6.5+5, w, 3); x.fillRect(X, Y+h-4, w, 3); x.fillRect(X+14, Y, 3, h); }
      x.fillStyle="#9a9aa4"; if(hz) x.fillRect(X+1, Y, 1, h); else x.fillRect(X, Y+1, w, 1); }
  }

  /* Wren: four ways, two steps, drawn pixel by pixel */
  const SPC={};
  function spr(key, w, h, fn){ let c=SPC[key]; if(c) return c; c=mk(w, h); fn(c.getContext("2d"), w, h); SPC[key]=c; return c; }
  const WR={cap:"#d8a830", cap2:"#a87a18", hair:"#8a3a1a", skin:"#e8b890", skin2:"#c89070", coat:"#b83a2a", coat2:"#8a2a1e", coatL:"#d85a3a",
    jean:"#3a5a8a", jean2:"#2a4268", boot:"#5a3a1e", eye:"#2a1a10"};
  function wrenImg(dir, fr, atk){ return spr("wren"+dir+fr+(atk ? "a" : ""), 16, 16, (x)=>{
    if(dir===3){ x.translate(16, 0); x.scale(-1, 1); dir=2; }
    const F=(c, a, b, w, h)=>{ x.fillStyle=c; x.fillRect(a, b, w, h); };
    if(dir===0 || dir===1){
      F(WR.cap2, 7, 0, 2, 1); F(WR.cap, 5, 1, 6, 1); F(WR.cap, 4, 2, 8, 2); F(WR.cap2, 3, 4, 10, 1);
      if(dir===0){ F(WR.hair, 3, 5, 2, 4); F(WR.hair, 11, 5, 2, 4); F(WR.hair, 5, 5, 6, 1); F(WR.skin, 5, 6, 6, 3); F(WR.skin2, 5, 8, 6, 1);
        F(WR.eye, 6, 6, 1, 1); F(WR.eye, 9, 6, 1, 1); }
      else { F(WR.hair, 4, 5, 8, 4); F(WR.hair, 3, 6, 1, 2); F(WR.hair, 12, 6, 1, 2); }
      F(WR.coat, 4, 9, 8, 4); F(WR.coatL, 6, 9, 4, 1); F(WR.coat2, 5, 10, 1, 1); F(WR.coat2, 8, 11, 1, 1); F(WR.coat2, 10, 10, 1, 1); F(WR.coat2, 4, 12, 8, 1);
      if(dir===1) F(WR.hair, 7, 9, 2, 3);
      const ra=atk ? 1 : 0;
      F(WR.coat, 3, 9, 1, 3-ra); F(WR.coat, 12, 9+ra*0, 1, 3); F(WR.skin, 3, 12-ra, 1, 1); F(WR.skin, 12, 12, 1, 1);
      if(fr===0){ F(WR.jean, 5, 13, 2, 2); F(WR.jean, 9, 13, 2, 2); F(WR.boot, 5, 15, 2, 1); F(WR.boot, 9, 15, 2, 1); }
      else { F(WR.jean, 5, 13, 2, 1); F(WR.boot, 5, 14, 2, 1); F(WR.jean, 9, 13, 2, 2); F(WR.boot, 9, 15, 2, 1); }
      F(WR.jean2, 7, 13, 2, 1);
    } else {
      F(WR.cap2, 8, 0, 2, 1); F(WR.cap, 5, 1, 6, 1); F(WR.cap, 4, 2, 8, 2); F(WR.cap2, 2, 4, 10, 1);
      F(WR.hair, 9, 5, 3, 4); F(WR.hair, 11, 8, 2, 3); F(WR.skin, 4, 5, 5, 4); F(WR.skin2, 4, 8, 5, 1); F(WR.eye, 5, 6, 1, 1); F(WR.skin2, 3, 7, 1, 1);
      F(WR.coat, 5, 9, 7, 4); F(WR.coat2, 6, 10, 1, 1); F(WR.coat2, 9, 11, 1, 1); F(WR.coat2, 5, 12, 7, 1);
      if(atk){ F(WR.coatL, 3, 9, 3, 2); F(WR.skin, 2, 9, 1, 2); } else { F(WR.coatL, 5, 10, 2, 2); F(WR.skin, 5, 12, 2, 1); }
      if(fr===0){ F(WR.jean, 5, 13, 2, 2); F(WR.jean, 9, 13, 2, 2); F(WR.boot, 4, 15, 3, 1); F(WR.boot, 8, 15, 3, 1); }
      else { F(WR.jean, 7, 13, 3, 2); F(WR.boot, 6, 15, 4, 1); }
    } }); }
  // the hatchet: its handle and its head, by grade
  const HCOL=["#8a8a90","#9aa0a8","#b8c8d8","#e4e8f0"];
  function hatchetArt(x, lvl){ x.fillStyle="#6a4422"; x.fillRect(-1, -11, 2, 11); x.fillStyle="#4a2e14"; x.fillRect(-1, -2, 2, 2);
    x.fillStyle=HCOL[lvl]||HCOL[1]; x.beginPath(); x.moveTo(0, -12); x.lineTo(6, -13); x.lineTo(7, -7); x.lineTo(0, -8); x.fill();
    x.fillStyle="#5a5a60"; x.fillRect(-1, -12, 2, 4); if(lvl===3){ x.fillStyle="rgba(220,240,255,0.5)"; x.fillRect(5, -13, 2, 6); } }

  /* the foes, two frames each (and a way each faces, where it matters) */
  function foeImg(k, fr, dir){ return spr("f"+k+fr+(dir|0), 16, 16, (x)=>{
    const F=(c, a, b, w, h)=>{ x.fillStyle=c; x.fillRect(a, b, w, h); }, ox=DX[dir|0]*5, oy=DY[dir|0]*5;
    switch(k){
      case "spit": case "spitB": { const c1=k==="spit" ? "#c84a3a" : "#3a6ac8", c2=k==="spit" ? "#8a2a1e" : "#2a4a8a";
        F(c2, 3+fr, 13, 3, 2); F(c2, 10-fr, 13, 3, 2); disc(x, c2, 8, 9, 6.4); disc(x, c1, 8, 8.5, 5.6); disc(x, c2, 8+ox, 9+oy, 2.4); disc(x, "#1a0a08", 8+ox, 9+oy, 1.2);
        disc(x, "#e0dcc8", 5, 5, 2); disc(x, "#e0dcc8", 11, 5, 2); F("#1a1a1a", 5, 5, 1, 1); F("#1a1a1a", 11, 5, 1, 1); break; }
      case "hop": disc(x, "#4a2a5a", 8, 8, 5.6); disc(x, "#7a4a9a", 8, 7.4, 4.8); disc(x, "#e8d040", 8, 7, 2.2); F("#1a1a1a", 8, 7, 1, 1);
        x.strokeStyle="#4a2a5a"; x.beginPath(); const lg=fr ? 3 : 1; x.moveTo(4, 10); x.lineTo(1, 13+lg); x.moveTo(12, 10); x.lineTo(15, 13+lg); x.moveTo(5, 12); x.lineTo(3, 15); x.moveTo(11, 12); x.lineTo(13, 15); x.stroke(); break;
      case "poach": F("#4a3a22", 4, 5, 8, 9); disc(x, "#5a4a2c", 8, 5, 4.4); F("#6a5a3a", 4, 8, 8, 6); F("#2a2018", 6+DX[dir|0], 4+(dir===1 ? -1 : 1), 4, 3);
        if(dir!==1){ F("#e8c040", 6+DX[dir|0], 5, 1, 1); F("#e8c040", 9+DX[dir|0], 5, 1, 1); }
        F("#3a2a18", 5+fr, 14, 2, 2); F("#3a2a18", 9-fr, 14, 2, 2); F("#b8b8c0", dir===2 ? 2 : 12, 9, 2, 4); break;
      case "mole": disc(x, "#4a3020", 8, 9, 6.4); disc(x, "#6a4a30", 8, 8.4, 5.4); disc(x, "#d88a8a", 8+ox*0.6, 9+oy*0.6, 1.6);
        F("#1a1a1a", 6, 6, 1, 1); F("#1a1a1a", 10, 6, 1, 1); F("#d8d0b8", 3, 11+fr, 3, 1); F("#d8d0b8", 10, 11-fr, 3, 1); break;
      case "wisp": { const g=x.createRadialGradient(8, 8, 1, 8, 8, 7); g.addColorStop(0, "rgba(232,250,180,1)"); g.addColorStop(0.4, "rgba(170,230,120,0.8)"); g.addColorStop(1, "rgba(120,200,90,0)");
        x.fillStyle=g; x.fillRect(0, 0, 16, 16); F("#f0f8d8", 7, 7, 2, 2); F("rgba(180,230,140,0.6)", 7, 12+fr, 2, 3); break; }
      case "eel": disc(x, "#2a5a4a", 8, 9, 5.4); disc(x, "#3a7a6a", 8, 8.4, 4.6); F("#c8a040", 6, 4, 4, 2); F("#e84a1a", 6, 8, 1, 1); F("#e84a1a", 10, 8, 1, 1);
        F("#1a3a30", 4, 3+fr, 1, 4); F("#1a3a30", 11, 3+fr, 1, 4); F("#5a9ab0", 2, 13, 12, 1); break;
      case "ghost": x.globalAlpha=0.85; disc(x, "#a8a0c0", 8, 7, 6); F("#a8a0c0", 2, 7, 12, 6); for(let i=0;i<4;i++) F("#a8a0c0", 2+i*3+fr, 13, 2, 2);
        x.globalAlpha=1; F("#2a1a3a", 5, 6, 2, 3); F("#2a1a3a", 9, 6, 2, 3); F("#2a1a3a", 7, 10, 2, 1); break;
      case "guard": F("#2a2a30", 3, 6, 10, 8); F("#4a4a54", 4, 6, 8, 7); disc(x, "#3a3a44", 8, 5, 4.4); F("#ff8a2a", 6+DX[dir|0], 4, 4, 1);
        F("#6a6a74", 2, 6, 3, 3); F("#6a6a74", 11, 6, 3, 3); F("#2a2a30", 5+fr, 13, 2, 3); F("#2a2a30", 9-fr, 13, 2, 3); break;
      case "bog": disc(x, "#3a5a2a", 8, 10, 6.4); disc(x, "#5a8a3a", 8, 9.6+fr*0.4, 5.6); disc(x, "#8aba5a", 6, 7, 1.8); F("#1a2a10", 6, 10, 1, 1); F("#1a2a10", 10, 10, 1, 1); break;
      case "bogS": disc(x, "#3a5a2a", 8, 11, 4); disc(x, "#5a8a3a", 8, 10.6+fr*0.4, 3.4); F("#1a2a10", 7, 11, 1, 1); F("#1a2a10", 9, 11, 1, 1); break;
      case "adder": x.strokeStyle="#2a5a22"; x.lineWidth=4; x.beginPath(); x.arc(8, 10, 4, 0.3+fr*0.5, Math.PI*1.8+fr*0.5); x.stroke(); x.lineWidth=2; x.strokeStyle="#4a8a3a"; x.stroke();
        disc(x, "#4a8a3a", 8+ox*0.8, 8+oy*0.8, 3); F("#c8b040", 7+ox*0.8, 9+oy*0.8, 2, 1); F("#1a1a1a", 7+ox*0.8, 7+oy*0.8, 1, 1); F("#c83a3a", 8+ox*1.3, 8+oy*1.3, 1, 1); x.lineWidth=1; break;
      case "bat": F("#2a1a2a", 6, 6, 4, 4); if(fr){ F("#4a2a4a", 1, 4, 5, 2); F("#4a2a4a", 10, 4, 5, 2); F("#4a2a4a", 0, 6, 2, 2); F("#4a2a4a", 14, 6, 2, 2); }
        else { F("#4a2a4a", 3, 7, 3, 4); F("#4a2a4a", 10, 7, 3, 4); } F("#e84a3a", 6, 7, 1, 1); F("#e84a3a", 9, 7, 1, 1); break;
      case "hornet": F("rgba(220,230,240,0.6)", 3+fr, 3, 4, 3); F("rgba(220,230,240,0.6)", 9-fr, 3, 4, 3); disc(x, "#e8b020", 8, 8, 4);
        F("#2a1a0a", 5, 7, 6, 1); F("#2a1a0a", 5, 9, 6, 1); F("#2a1a0a", 7, 12, 2, 3); F("#1a1a1a", 7, 5, 1, 1); F("#1a1a1a", 9, 5, 1, 1); break;
      case "tallow": disc(x, "#a8945a", 8, 11, 4.4+fr*0.4); disc(x, "#d8c890", 8, 10.6, 3.6+fr*0.4); F("#f0e4b8", 6, 9, 2, 1); F("#3a2a1a", 7, 11, 1, 1); F("#3a2a1a", 9, 11, 1, 1); break;
      case "tallowB": disc(x, "#a8945a", 8, 9, 6.6+fr*0.4); disc(x, "#d8c890", 8, 8.6, 5.8+fr*0.4); F("#f0e4b8", 5, 6, 3, 1); F("#3a2a1a", 6, 9, 1, 2); F("#3a2a1a", 10, 9, 1, 2); break;
      case "bone": case "boneT": disc(x, "#d8d0b8", 8, 4, 3.4); F("#1a1a1a", 6, 3, 1, 2); F("#1a1a1a", 9, 3, 1, 2); F("#d8d0b8", 7, 7, 2, 5);
        for(let i=0;i<3;i++) F("#d8d0b8", 5, 8+i*2, 6, 1); F("#d8d0b8", 4+fr, 9, 1, 4); F("#d8d0b8", 11-fr, 9, 1, 4); F("#d8d0b8", 6, 12, 1, 4-fr); F("#d8d0b8", 9, 12, 1, 3+fr);
        if(k==="boneT") F("#e86a2a", 6, 7, 4, 1); break;
      case "iron": F("#2a3038", 4, 4, 8, 10); disc(x, "#4a5a6a", 8, 5, 4); F("#5a6a7a", 5, 7, 6, 6); F("#1a1a20", 6+DX[dir|0], 4, 4, 1);
        F("#2a3038", 5+fr, 13, 2, 3); F("#2a3038", 9-fr, 13, 2, 3);
        { const sx=dir===2 ? 1 : dir===3 ? 11 : 4, sy=dir===1 ? 2 : dir===0 ? 9 : 6, sw=dir>1 ? 4 : 8, sh=dir>1 ? 8 : 5;
          if(dir!==1){ F("#8a8a94", sx, sy, sw, sh); F("#c8a040", sx+(sw>>1)-1, sy+(sh>>1)-1, 2, 2); } } break;
      case "grab": F("#4a5a3a", 4, 8, 8, 6); for(let i=0;i<4;i++) F("#6a7a5a", 4+i*2, fr ? 6 : 3, 1, fr ? 3 : 6); F("#6a7a5a", 2, 9, 2, 3); F("#2a3420", 4, 13, 8, 1); break;
      case "mage": F("#6a1a10", 4, 6, 8, 10); F("#a83a2a", 5, 6, 6, 9); disc(x, "#8a2a1a", 8, 5, 3.8); F("#1a0a08", 6, 4, 4, 3); F("#f0a030", 7, 5, 1, 1);
        F("#6a4a2a", dir===2 ? 2 : 12, 3, 1, 12); disc(x, fr ? "#ffd060" : "#f0a030", dir===2 ? 2.5 : 12.5, 3, 1.8); break;
      case "gulp": F("#7a4a4a", 2, 3, 12, 12); F("#a86a6a", 3, 4, 10, 10); disc(x, "#3a1a1a", 8, 9, 4+fr*0.6); disc(x, "#1a0a0a", 8, 9, 2.6); break;
      case "saw": { x.save(); x.translate(8, 8); x.rotate(fr*0.4); disc(x, "#5a5a64", 0, 0, 7); x.fillStyle="#9a9aa4"; for(let i=0;i<8;i++){ x.rotate(Math.PI/4); x.fillRect(-1, -8, 2, 3); }
        disc(x, "#8a8a94", 0, 0, 5); disc(x, "#3a3a44", 0, 0, 1.6); x.restore(); break; }
      case "shroud": F("#7a6a5a", 4, 3, 8, 12); F("#a89a7a", 5, 3, 6, 11); for(let i=0;i<5;i++) F("#7a6a5a", 4, 4+i*2+(i&1), 8, 1); F("#2a1a10", 6, 5, 1, 1); F("#2a1a10", 9, 5, 1, 1);
        F("#a89a7a", 3, 7+fr, 2, 3); F("#a89a7a", 11, 7-fr+1, 2, 3); break;
      case "pot": disc(x, "#6a4a2a", 8, 9, 6); disc(x, "#8a6a3a", 8, 8, 5); F("#4a2e14", 5, 3, 6, 2); break;
    } }); }

  /* the things you pick up, and the satchel's pictures */
  function icon(k){ return spr("i"+k, 16, 16, (x)=>{ const F=(c, a, b, w, h)=>{ x.fillStyle=c; x.fillRect(a, b, w, h); };
    const heart=(c, c2, s)=>{ x.save(); x.translate(8, 8); x.scale(s, s); x.fillStyle=c; x.beginPath(); x.moveTo(0, 5); x.bezierCurveTo(-8, -1, -4, -7, 0, -3); x.bezierCurveTo(4, -7, 8, -1, 0, 5); x.fill();
      x.fillStyle=c2; x.fillRect(-4, -3, 2, 2); x.restore(); };
    switch(k){
      case "h": heart("#d83a3a", "#f08a7a", 0.85); break;
      case "hc": heart("#d83a3a", "#f08a7a", 1.25); x.strokeStyle="#e8c040"; x.lineWidth=1; x.save(); x.translate(8, 8); x.scale(1.25, 1.25); x.beginPath(); x.moveTo(0, 5); x.bezierCurveTo(-8, -1, -4, -7, 0, -3); x.bezierCurveTo(4, -7, 8, -1, 0, 5); x.stroke(); x.restore(); break;
      case "c1": disc(x, "#8a6a10", 8, 8, 4.4); disc(x, "#e8c040", 8, 8, 3.6); F("#fff0a0", 7, 6, 1, 2); break;
      case "c5": disc(x, "#1a3a8a", 8, 8, 5); disc(x, "#4a8ae8", 8, 8, 4.2); F("#c8e0ff", 7, 5, 1, 3); break;
      case "key": disc(x, "#c89020", 5, 6, 3.4); disc(x, "#1a1208", 5, 6, 1.4); F("#c89020", 7, 5, 7, 2); F("#c89020", 11, 7, 2, 3); F("#c89020", 13, 7, 1, 2); break;
      case "cr": case "crackers": F("#c83a2a", 4, 6, 8, 8); F("#e86a4a", 4, 6, 2, 8); F("#e8c040", 4, 9, 8, 1); F("#6a4a2a", 7, 2, 2, 4); F("#ffb040", 8, 1, 2, 2); break;
      case "cr4": F("#c83a2a", 2, 6, 5, 8); F("#c83a2a", 9, 6, 5, 8); F("#e8c040", 2, 9, 12, 1); F("#6a4a2a", 4, 2, 1, 4); F("#6a4a2a", 11, 2, 1, 4); break;
      case "jar": F("#8aa0a8", 4, 4, 8, 10); F("#2a3a40", 5, 5, 6, 8); F("#e8f080", 6+((Date.now()>>8)&1), 7, 2, 2); F("#e8f080", 9, 10, 1, 1); F("#6a4a2a", 5, 2, 6, 2); break;
      case "stick": x.strokeStyle="#8a5a2a"; x.lineWidth=3; x.beginPath(); x.moveTo(3, 12); x.quadraticCurveTo(4, 3, 13, 4); x.stroke(); x.strokeStyle="#b07a40"; x.lineWidth=1; x.stroke(); break;
      case "canoe": x.fillStyle="#8a4a1e"; x.beginPath(); x.moveTo(1, 8); x.quadraticCurveTo(8, 15, 15, 8); x.lineTo(15, 7); x.quadraticCurveTo(8, 11, 1, 7); x.fill(); F("#c8a060", 4, 7, 8, 1); F("#5a3a1e", 9, 2, 1, 7); F("#5a3a1e", 8, 2, 3, 2); break;
      case "sling": x.strokeStyle="#6a4a2a"; x.lineWidth=2; x.beginPath(); x.moveTo(8, 15); x.lineTo(8, 9); x.lineTo(3, 3); x.moveTo(8, 9); x.lineTo(13, 3); x.stroke();
        x.strokeStyle="#c8a86a"; x.lineWidth=1; x.beginPath(); x.moveTo(3, 3); x.quadraticCurveTo(8, 8, 13, 3); x.stroke(); break;
      case "lantern": F("#3a3a3a", 6, 1, 4, 2); F("#5a5a5a", 4, 3, 8, 2); F("#e8a030", 5, 5, 6, 7); F("#ffe070", 7, 6, 2, 5); F("#5a5a5a", 4, 12, 8, 2); break;
      case "plank": F("#7a5a34", 1, 6, 14, 5); F("#9a7448", 1, 6, 14, 1); F("#5a3e22", 4, 6, 1, 5); F("#5a3e22", 11, 6, 1, 5); break;
      case "gloves": F("#5a5a64", 3, 6, 10, 8); F("#8a8a94", 3, 6, 10, 2); for(let i=0;i<4;i++) F("#5a5a64", 3+i*3, 3, 2, 4); F("#3a3a44", 3, 12, 10, 2); break;
      case "silver": case "steel": case "hatchet": x.save(); x.translate(6, 14); x.rotate(0.5); hatchetArt(x, k==="silver" ? 3 : k==="steel" ? 2 : 1); x.restore(); break;
      case "tonic": F("#6a8a8a", 6, 1, 4, 3); F("#3a7a3a", 4, 4, 8, 10); F("#6ac85a", 5, 5, 2, 7); F("#2a5a2a", 4, 13, 8, 1); break;
      case "map": F("#c8b088", 2, 3, 12, 10); F("#a89068", 2, 3, 2, 10); F("#7a5a3a", 6, 5, 5, 1); F("#7a5a3a", 6, 8, 3, 1); F("#c83a2a", 10, 9, 2, 2); break;
      case "lode": disc(x, "#4a4a54", 8, 8, 6.4); disc(x, "#8a8a94", 8, 8, 5.4); x.fillStyle="#c83a2a"; x.beginPath(); x.moveTo(8, 3); x.lineTo(10, 8); x.lineTo(6, 8); x.fill(); F("#3a3a44", 7, 8, 2, 4); break;
      case "ember": { const g=x.createRadialGradient(8, 8, 1, 8, 8, 8); g.addColorStop(0, "#fff0a0"); g.addColorStop(0.4, "#ff9a2a"); g.addColorStop(1, "rgba(200,60,10,0)");
        x.fillStyle=g; x.fillRect(0, 0, 16, 16); x.fillStyle="#ffd060"; x.beginPath(); x.moveTo(8, 2); x.lineTo(12, 8); x.lineTo(8, 14); x.lineTo(4, 8); x.fill(); F("#fff8d0", 7, 6, 2, 3); break; }
      case "buck2": case "buck": disc(x, "#4a3018", 8, 8, 7); disc(x, k==="buck2" ? "#8a6a3a" : "#7a7a80", 8, 8, 6); disc(x, k==="buck2" ? "#c8a040" : "#5a5a60", 8, 8, 2); break;
      case "sat": F("#7a5a34", 3, 5, 10, 9); F("#5a3e22", 3, 5, 10, 2); F("#c8a040", 7, 8, 2, 2); F("#5a3e22", 5, 2, 6, 3); break;
      case "stone": disc(x, "#6a6a64", 8, 8, 2.4); break;
    } }); }

  /* ==== THE QUEST, KEPT BETWEEN VISITS ==== */
  const SKEY="restarea.wyckwood";
  function freshSave(){ return {v:1, mh:6, hp:6, coins:0, keys:0, cr:0, crMax:8, hat:0, buck:1, it:{}, b:"", emb:[0,0,0,0,0,0,0,0], maps:{}, lodes:{}, boss:{},
    took:{}, opened:{}, rev:{}, vis:{}, dvis:{}, score:0, deaths:0, at:null, done:0}; }
  function readSave(){ try{ const v=JSON.parse(localStorage.getItem(SKEY)||"null"); if(v && v.v===1) return Object.assign(freshSave(), v); }catch(e){} return null; }
  function writeSave(G){ if(G.demo) return; G.sv.hp=G.p.hp; G.sv.score=G.score; try{ localStorage.setItem(SKEY, JSON.stringify(G.sv)); }catch(e){} }
  const rvk=(G, i)=>G.area.sx+","+G.area.sy+","+i;
  const say=(G, lines, t)=>{ G.msg={lines:lines, n:0, t:t||240}; };

  /* ==== WHERE YOU ARE: a screen of the valley, a room of a barrow, a cave ==== */
  function clearLive(G){ G.msg=null; G.foes=[]; G.shots=[]; G.picks=[]; G.fx=[]; G.npc=null; G.pushed=false; G.lit=false; G.stick=null; G.wave=null; G.spun=0;
    const p=G.p; p.canoe=null; p.atk=-1; p.kbt=0; p.push=0; p.gulp=0; p.hold=0; }
  function enterOW(G, sx, sy, px, py, dir, quiet){
    G.area={k:"ow", sx:sx, sy:sy}; const S=owScreen(sx, sy); G.S=S; G.D=null; G.R=null; G.g=S.g.slice();
    for(const [i, L] of S.links){ const v=G.sv.rev[rvk(G, i)]; if(v===undefined) continue; G.g[i]=L.rev; if(L.hide==="boulder" && v>=0 && v!==i) G.g[v]=OT.BOULDER; }
    if(S.bridge.length && G.sv.rev[rvk(G, -1)]) for(const i of S.bridge) G.g[i]=OT.BRIDGE;
    G.sv.vis[sx+sy*OWW]=1; G.sv.at=null;
    const p=G.p; p.x=px; p.y=py; if(dir!==undefined) p.dir=dir;
    clearLive(G); unstick(G); if(!quiet) spawnOW(G);
  }
  // never set down inside something: the nearest open place to where she was put
  function unstick(G){ const p=G.p; if(pFree(G, p.x, p.y)) return;
    for(let r=1;r<=6;r++) for(let a=0;a<r*8;a++){ const ang=a/(r*8)*Math.PI*2, x=Math.round((p.x+Math.cos(ang)*r*8)/8)*8, y=Math.round((p.y+Math.sin(ang)*r*8)/8)*8;
      if(x>=0 && y>=0 && x<=PW-16 && y<=PH-16 && pFree(G, x, y)){ p.x=x; p.y=y; return; } } }
  function linkCell(S, f){ for(const [i, L] of S.links) if(f(L)) return i; return -1; }
  function goHome(G){ const S=owScreen(7, 7), i=linkCell(S, L=>L.k==="cave" && L.id===0); enterOW(G, 7, 7, (i%NC)*TS, ((i/NC)|0)*TS+TS, 0); }
  function dunDoor(G, d){ const D=DUNS[d], S=owScreen(D.sx, D.sy), i=linkCell(S, L=>L.k==="dun" && L.d===d); enterOW(G, D.sx, D.sy, (i%NC)*TS, ((i/NC)|0)*TS+TS, 0); }
  function roomTiles(G, D, ri){ const r=D.rooms[ri], g=new Uint8Array(NC*NR).fill(RT.WALL), rows=TPL[r.tpl].rows;
    for(let y=0;y<10;y++) for(let x=0;x<17;x++){ const ch=rows[y][r.flip ? 16-x : x];
      g[(x+2)+(y+2)*NC]=ch==="B" ? RT.BLOCK : ch==="S" ? RT.STATUE : ch==="w" ? RT.WATER : ch==="M" ? RT.MBLOCK : ch==="F" ? RT.FIRE : ch==="T" ? RT.SAND : RT.FLOOR; }
    for(let k=0;k<4;k++){ const s=doorState(G, D, ri, k); if(s==="open" || s==="bomb") for(const q of GAPS[k]) g[q[0]+q[1]*NC]=RT.GAP; }
    return g; }
  function doorEdge(D, ri, k){ const r=D.rooms[ri], nx=r.x+DX[k], ny=r.y+DY[k]; if(nx<0 || ny<0 || nx>=DGW || ny>=DGH) return null;
    const j=D.cell[nx+ny*DGW]; return j<0 ? null : D.E.get(ek(ri, j))||null; }
  function roomClear(G, D, ri){ const r=D.rooms[ri]; if(r.boss) return !!G.sv.boss[D.d]; if(G.clr[D.d+":"+ri]) return true; if(r.push) return false;
    return !r.foes.some(k=>!FOE[k].inv); }
  function doorState(G, D, ri, k){
    if(ri===0 && k===0) return "open";
    const e=doorEdge(D, ri, k); if(!e) return "wall";
    const op=G.sv.opened[D.d+":"+e.id];
    if(e.t==="open") return "open";
    if(e.t==="lock") return op ? "open" : "lock";
    if(e.t==="bomb") return op ? "bomb" : "bombC";
    if(e.t==="shut") return e.own===ri && !roomClear(G, D, ri) ? "shut" : "open";
    return "wall"; }
  function refreshRoom(G){ if(G.area.k!=="dun") return; const g=roomTiles(G, G.D, G.area.r);
    for(let i=0;i<g.length;i++) if(g[i]===RT.GAP || G.g[i]===RT.GAP) G.g[i]=g[i]; }
  function enterRoom(G, d, ri, side){
    const D=dunGet(d), first=G.area.k!=="dun"; G.area={k:"dun", d:d, r:ri}; G.D=D; G.R=D.rooms[ri]; G.S=null;
    (G.sv.dvis[d]=G.sv.dvis[d]||{})[ri]=1; G.sv.at={k:"dun", d:d};
    clearLive(G); G.g=roomTiles(G, D, ri);
    const p=G.p; if(side<0) side=0;
    if(side===0){ p.x=160; p.y=176; p.dir=1; } else if(side===1){ p.x=160; p.y=24; p.dir=0; } else if(side===2){ p.x=32; p.y=104; p.dir=3; } else { p.x=288; p.y=104; p.dir=2; }
    spawnRoom(G);
    if(first){ say(G, [D.d===8 ? "THE FURNACE" : DUNS[d].n, "BARROW "+(d+1)+" OF NINE"], 150); writeSave(G); }
  }
  function enterCave(G, id, cell){ const a=G.area; G.area={k:"cave", id:id, sx:a.sx, sy:a.sy, cell:cell}; clearLive(G);
    const g=new Uint8Array(NC*NR).fill(RT.WALL); for(let r=2;r<NR-2;r++) for(let c=2;c<NC-2;c++) g[c+r*NC]=RT.FLOOR;
    g[10+12*NC]=g[10+13*NC]=RT.GAP; g[7+4*NC]=g[13+4*NC]=RT.STATUE; g[10+4*NC]=RT.STATUE; G.g=g;
    G.p.x=160; G.p.y=176; G.p.dir=1; caveStock(G, CAVES[id][3], id); }
  function leaveCave(G){ const a=G.area; enterOW(G, a.sx, a.sy, (a.cell%NC)*TS, ((a.cell/NC)|0)*TS+TS, 0); }

  /* what each cave keeps, and who keeps it */
  function caveStock(G, what, id){ const sv=G.sv, tk="cave"+id, P=(k, x, y, o)=>G.picks.push(Object.assign({k:k, x:x, y:y, t:0}, o||{}));
    G.npc={k:"hermit", x:160, y:64};
    if(what==="home"){ G.npc.k="granny"; G.p.hp=sv.mh;
      if(!sv.hat){ P("hatchet", 160, 132, {id:"hatchet"}); say(G, ["WREN. THE WOODS HAVE GONE WRONG SINCE THE","BARON LIT HIS FURNACE. TAKE YOUR FATHER'S","HATCHET OFF THE WALL. IT IS YOURS NOW."], 600); }
      else say(G, sv.emb.indexOf(0)<0 ? ["ALL EIGHT. GO UP TO CINDER PEAK, WREN,","AND PUT THAT FURNACE OUT."] : ["SIT. EAT. THEN BACK OUT THERE. "+sv.emb.reduce((a, b)=>a+b, 0)+" OF EIGHT","EMBERS HOME. THE BARROWS ARE MARKED","ON YOUR MAP AS YOU FIND THEM."], 360); return; }
    if(SHOPS[what]){ G.npc.k="trader"; say(G, ["BUY SOMETHING, WILL YOU?"], 300);
      SHOPS[what].forEach((s, j)=>{ if(s[0]==="buck2" && sv.buck>=2) return; if(s[0]==="sat" && sv.crMax>=16) return; P(s[0], 96+j*64, 132, {price:s[1]}); }); return; }
    if(HINTS[what]){ say(G, HINTS[what], 900); return; }
    if(GIFTS[what]){ G.npc.k="miner"; if(sv.took[tk]) say(G, ["NOTHING MORE HERE. MIND HOW YOU GO."]);
      else { sv.took[tk]=1; addCoins(G, GIFTS[what]); snd("coin"); say(G, ["THE BARON'S MEN MISSED THIS. TAKE IT.","+"+GIFTS[what]+" COINS"]); writeSave(G); } return; }
    if(what==="heart"){ if(!sv.took[tk]) P("hc", 160, 132, {id:tk}); say(G, sv.took[tk] ? ["COME BACK WHEN YOU'RE HURT."] : ["YOU LOOK LIKE YOU COULD USE THIS."]); return; }
    if(what==="steel"){ G.npc.k="smith";
      if(sv.hat>=2) say(G, ["KEEP IT SHARP."]);
      else if(sv.mh<10) say(G, ["A HEAVIER HEAD WANTS A STRONGER ARM.","COME BACK WITH FIVE HEARTS."]);
      else { P("steel", 160, 132, {id:"steel"}); say(G, ["YOU'VE GROWN. HERE: A STEEL HEAD,","TWICE THE BITE OF THAT OLD ONE."]); } return; }
    if(what==="fee"){ G.npc.k="miner"; if(!sv.took[tk]){ sv.took[tk]=1; sv.coins=Math.max(0, sv.coins-20); say(G, ["THIS IS MY HOUSE, NOT A ROAD.","THAT'S TWENTY COINS FOR THE MUD."]); writeSave(G); }
      else say(G, ["AND DON'T DO IT AGAIN."]); return; }
    if(what==="tonic"){ G.npc.k="herbal"; if(!sv.took[tk]) P("tonic", 160, 132, {id:tk}); say(G, sv.took[tk] ? ["DRINK IT WHEN YOU NEED IT, NOT BEFORE."] : ["HERE, FOR THE ROAD. A TONIC","MENDS EVERY HEART YOU HAVE."]); return; }
    if(what==="satchel"){ G.npc.k="trader"; if(!sv.took[tk]) P("sat", 160, 132, {id:tk}); say(G, ["A SATCHEL FOR YOUR FIRECRACKERS.","HOLDS FOUR MORE."]); return; }
  }
  const addCoins=(G, n)=>{ G.sv.coins=clampN(G.sv.coins+n, 0, 999); };

  /* ==== THE PICTURE OF THE PLACE: painted when it changes ==== */
  const BGC=new Map();
  function areaKey(G){ const a=G.area; let h=2166136261>>>0; const g=G.g; for(let i=0;i<g.length;i++) h=Math.imul(h^g[i], 16777619)>>>0;
    if(a.k==="ow") return "o"+a.sx+","+a.sy+":"+h;
    if(a.k==="dun"){ let s="d"+a.d+","+a.r+":"+h; for(let k=0;k<4;k++) s+=doorState(G, G.D, a.r, k)[0]+doorState(G, G.D, a.r, k).length; return s; }
    return "c"+h; }
  function bgNow(G, fr){ const ky=areaKey(G); let c=BGC.get(ky);
    if(!c){ c=paintArea(G); BGC.set(ky, c); if(BGC.size>16) BGC.delete(BGC.keys().next().value); }
    return c[c.length>1 ? (fr===undefined ? ((G.t>>5)&1) : fr) : 0]; }
  function paintArea(G){
    const a=G.area, out=[];
    if(a.k==="ow"){ const S=G.S, P=OPAL[S.rg], n=S.anim ? 2 : 1;
      for(let f=0;f<n;f++){ const c=mk(PW, PH), x=c.getContext("2d");
        for(let i=0;i<NC*NR;i++){ const t=G.g[i], cc=i%NC, rr=(i/NC)|0; x.drawImage(otile(t, S.rg, hsh(i, a.sx, a.sy)&3, f, S.sty[i]), cc*TS, rr*TS); }
        // the edges of the water, and the shade under what stands up
        for(let i=0;i<NC*NR;i++){ const t=G.g[i], cc=i%NC, rr=(i/NC)|0;
          if(t===OT.WATER && rr>0 && OWALK[G.g[i-NC]] && G.g[i-NC]!==OT.DOCK && G.g[i-NC]!==OT.BRIDGE){ x.fillStyle=P.wa2; x.fillRect(cc*TS, rr*TS, TS, 2); x.fillStyle=P.wa3; x.fillRect(cc*TS, rr*TS+2, TS, 1); }
          if(rr>0 && OWALK[t] && t!==OT.WATER && !OWALK[G.g[i-NC]] && G.g[i-NC]!==OT.WATER && G.g[i-NC]!==OT.CHASM){ x.fillStyle="rgba(0,0,0,0.20)"; x.fillRect(cc*TS, rr*TS, TS, 3); } }
        out.push(c); }
      return out; }
    const c=mk(PW, PH), x=c.getContext("2d");
    if(a.k==="dun"){ const doors=[]; for(let k=0;k<4;k++) doors.push(doorState(G, G.D, a.r, k)); paintRoom(x, a.d, G.g, doors); }
    else { paintRoom(x, 0, G.g, ["open", "wall", "wall", "wall"]);
      x.fillStyle="#2a1e14"; x.fillRect(32, 32, PW-64, PH-64); x.fillStyle="#33251a"; for(let k=0;k<40;k++) x.fillRect((hsh(k, 3, 3)%270)+32, (hsh(k, 4, 4)%150)+32, 6, 2);
      for(const tx of [120, 216]){ const g=x.createRadialGradient(tx, 74, 4, tx, 74, 70); g.addColorStop(0, "rgba(255,160,70,0.30)"); g.addColorStop(1, "rgba(255,140,60,0)"); x.fillStyle=g; x.fillRect(tx-70, 32, 140, 120); } }
    out.push(c); return out; }

  /* ==== WHO IS ABOUT ==== */
  // hp, what a touch costs (in half hearts), pace, how it moves, what it throws, and its odd ways
  const FOE={
    spit:{hp:1, dmg:1, sp:0.55, ai:"walk", shot:"pebble"},   spitB:{hp:2, dmg:1, sp:0.65, ai:"walk", shot:"pebble"},
    hop:{hp:1, dmg:1, ai:"hop"},                              poach:{hp:2, dmg:1, sp:0.65, ai:"walk", shot:"knife"},
    mole:{hp:2, dmg:1, sp:0.5, ai:"mole"},                    wisp:{hp:2, dmg:1, ai:"fly", fast:1},
    eel:{hp:2, dmg:1, ai:"eel"},                              ghost:{hp:3, dmg:2, ai:"ghost"},
    guard:{hp:6, dmg:2, sp:0.6, ai:"walk", shot:"fire"},     bog:{hp:2, dmg:1, sp:0.35, ai:"walk", split:"bogS"},
    bogS:{hp:1, dmg:1, sp:0.6, ai:"walk"},                    adder:{hp:1, dmg:1, sp:0.6, ai:"charge"},
    bat:{hp:1, dmg:1, ai:"fly"},                              hornet:{hp:1, dmg:1, ai:"fly", fast:2},
    tallow:{hp:1, dmg:1, sp:0.8, ai:"skip"},                  tallowB:{hp:2, dmg:1, sp:0.4, ai:"walk", split:"tallow"},
    bone:{hp:2, dmg:1, sp:0.55, ai:"walk"},                   boneT:{hp:3, dmg:2, sp:0.55, ai:"walk", shot:"bone"},
    iron:{hp:4, dmg:2, sp:0.5, ai:"walk", front:1},           grab:{hp:2, dmg:0, ai:"grab"},
    mage:{hp:3, dmg:2, ai:"mage"},                            gulp:{hp:8, dmg:1, sp:0.35, ai:"walk", gulp:1},
    saw:{hp:99, dmg:2, ai:"saw", inv:1},                      shroud:{hp:6, dmg:2, sp:0.35, ai:"walk", burn:1},
    hex:{hp:99, dmg:0, ai:"hex", inv:1}};
  function addFoe(G, k, x, y, o){ const F=FOE[k]||{hp:10, dmg:2, ai:"boss"}; const f=Object.assign({k:k, x:x, y:y, w:16, h:16, hp:F.hp, dir:(Math.random()*4)|0, t:0, st:0, inv:0, born:24, vx:0, vy:0, kbx:0, kby:0, kbt:0, hitBy:-1}, o||{});
    G.foes.push(f); return f; }
  function freeCells(G, minD){ const out=[], p=G.p, pc=(p.x+8)/TS, pr=(p.y+12)/TS;
    for(let r=2;r<NR-2;r++) for(let c=2;c<NC-2;c++){ const t=G.g[c+r*NC]; if(G.area.k==="ow" ? !(OWALK[t] && GROUNDS.indexOf(t)>=0) : t!==RT.FLOOR && t!==RT.SAND) continue;
      if(Math.hypot(c+0.5-pc, r+0.5-pr)<minD) continue; out.push(c+r*NC); }
    return out; }
  function spawnOW(G){ const S=G.S, B=S.B, R=rng((G.t*7919+S.sx*31+S.sy)>>>0);
    if(S.sx===7 && S.sy===7) return;
    const cells=freeCells(G, 5); if(!cells.length) return;
    const n=B.k[0]+((R()*(B.k[1]-B.k[0]+1))|0), hasWater=G.g.some(t=>t===OT.WATER), hard=S.sy<=2 || S.sx>=12;
    for(let i=0;i<n;i++){ let k=B.f[(R()*B.f.length)|0];
      if(k==="eel" && !hasWater) k=B.f[0]==="eel" ? "spit" : B.f[0];
      if(k==="spit" && hard && R()<0.6) k="spitB";
      if(k==="eel"){ addFoe(G, "eel", 0, 0, {st:0, wt:30+((R()*90)|0), hide:1}); continue; }
      const ci=cells[(R()*cells.length)|0]; addFoe(G, k, (ci%NC)*TS, ((ci/NC)|0)*TS); } }
  function spawnRoom(G){ const D=G.D, r=G.R, d=D.d, R=rng((G.t*104729+r.i*977+d)>>>0), sv=G.sv;
    const tk=(s)=>"d"+d+s+r.i;
    if(r.boss){ if(!sv.boss[d]) spawnBoss(G, r.boss); else if(!sv.took["hc"+d] && d<8) G.picks.push({k:"hc", x:160, y:104, t:0, id:"hc"+d}); }
    if(r.ember && !sv.emb[d] && d<8) G.picks.push({k:"ember", x:160, y:104, t:0, id:"emb"+d});
    if(r.ember && d===8) G.picks.push({k:"kiln", x:160, y:96, t:0});
    if(r.hint){ G.npc={k:"hermit", x:160, y:72}; say(G, DHINT[d], 600); }
    const clear=roomClear(G, D, r.i);
    if(!clear) for(const k of r.foes){
      if(k==="grab"){ addFoe(G, k, 0, 0, {hide:1, wt:40+((R()*120)|0)}); continue; }
      if(k==="saw"){ const cs=[[32,32],[288,32],[32,176],[288,176]], q=cs[(R()*4)|0]; if(G.foes.some(f=>f.k==="saw" && f.hx===q[0] && f.hy===q[1])) continue;
        addFoe(G, k, q[0], q[1], {hx:q[0], hy:q[1], born:0}); continue; }
      if(k==="mage"){ addFoe(G, k, 160, 100, {hide:1, wt:30+((R()*60)|0), born:0}); continue; }
      const cells=freeCells(G, 4); if(!cells.length) break; const ci=cells[(R()*cells.length)|0]; addFoe(G, k, (ci%NC)*TS, ((ci/NC)|0)*TS); }
    // what lies in the room, or turns up once it is cleared
    const mid=[160, 104];
    const put=(k, id)=>{ if(sv.took[id]) return; const o={k:k, x:mid[0], y:mid[1], t:0, id:id}; if(!clear && r.foes.length){ o.wait=1; } G.picks.push(o); mid[0]+=24; };
    if(r.item) put(r.item, tk("i"));
    if(r.map) put("map", tk("m"));
    if(r.lode) put("lode", tk("l"));
    if(r.key===1 && !sv.took[tk("k")]) G.picks.push({k:"key", x:mid[0], y:mid[1], t:0, id:tk("k")});
    else if(r.key===2) put("key", tk("k"));
  }

  /* ==== WREN ==== */
  const SPEED=1.3, HATD=[0, 1, 2, 4];
  const ov=(ax, ay, aw, ah, bx, by, bw, bh)=>ax<bx+bw && bx<ax+aw && ay<by+bh && by<ay+ah;
  const wk=G=>G.area.k==="ow" ? OWALK : RWALK;
  function plankOK(G, c, r){ if(!G.sv.it.plank) return false; const k=G.p.dir, a1=c+DX[k], b1=r+DY[k], a0=c-DX[k], b0=r-DY[k];
    if(a1<0 || b1<0 || a1>=NC || b1>=NR || a0<0 || b0<0 || a0>=NC || b0>=NR) return false; const w=wk(G); return !!(w[G.g[a1+b1*NC]] && w[G.g[a0+b0*NC]]); }
  function solidAt(G, px, py, who){ const c=Math.floor(px/TS), r=Math.floor(py/TS);
    if(c<0 || r<0 || c>=NC || r>=NR) return who!=="p";
    const t=G.g[c+r*NC];
    if(G.area.k==="ow"){ if(OWALK[t]) return false; return !(who==="p" && t===OT.WATER && (G.p.canoe || plankOK(G, c, r))); }
    if(RWALK[t]) return who!=="p" && t===RT.GAP;
    return !(who==="p" && t===RT.WATER && plankOK(G, c, r)); }
  const boxFree=(G, x, y, who, l, t, r, b)=>!solidAt(G, x+l, y+t, who) && !solidAt(G, x+r, y+t, who) && !solidAt(G, x+l, y+b, who) && !solidAt(G, x+r, y+b, who);
  const pFree=(G, x, y)=>boxFree(G, x, y, "p", 3, 8, 12, 15);
  const fFree=(G, x, y)=>boxFree(G, x, y, "f", 1, 1, 14, 14);
  function slide(G, sx, sy){ const p=G.p;                            // round a corner: a step aside toward the open side
    for(let o=1;o<=7;o++) for(const s of [-1, 1]){ const ox=sy ? s*o : 0, oy=sx ? s*o : 0;
      if(pFree(G, p.x+ox+sx, p.y+oy+sy) && pFree(G, p.x+Math.sign(ox), p.y+Math.sign(oy))){ p.x+=Math.sign(ox); p.y+=Math.sign(oy); return true; } }
    return false; }
  function pMove(G, dx, dy){ const p=G.p; let moved=false; const n=Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))), sx=dx/n, sy=dy/n;
    for(let i=0;i<n;i++){
      if(sx){ if(pFree(G, p.x+sx, p.y)){ p.x+=sx; moved=true; } else if(!sy && slide(G, sx, 0)) moved=true; }
      if(sy){ if(pFree(G, p.x, p.y+sy)){ p.y+=sy; moved=true; } else if(!sx && slide(G, 0, sy)) moved=true; } }
    return moved; }
  function snap(G, ax){ const p=G.p;                                   // keep to the half-tile across the way you walk
    if(ax==="x"){ const d=Math.round(p.y/8)*8-p.y; if(Math.abs(d)>0.05){ const s=Math.sign(d)*Math.min(1, Math.abs(d)); if(pFree(G, p.x, p.y+s)) p.y+=s; } }
    else { const d=Math.round(p.x/8)*8-p.x; if(Math.abs(d)>0.05){ const s=Math.sign(d)*Math.min(1, Math.abs(d)); if(pFree(G, p.x+s, p.y)) p.x+=s; } } }
  function playerStep(G, K){
    const p=G.p, sv=G.sv;
    if(p.inv>0) p.inv--; if(p.hexT>0) p.hexT--;
    if(p.hold>0){ p.hold--; if(p.hold===0 && p.after){ const f=p.after; p.after=null; f(); } return; }
    if(p.gulp>0){ p.gulp--; const f=p.gulpBy; if(f && !f.dead){ p.x=f.x; p.y=f.y; } if(p.gulp===0){ p.inv=0; hurtP(G, 1, p.x+8-DX[f ? f.dir : 0]*8, p.y+8-DY[f ? f.dir : 0]*8); } return; }
    if(p.kbt>0){ p.kbt--; pMove(G, p.kbx*2.5, 0); pMove(G, 0, p.kby*2.5); edges(G); return; }
    if(p.canoe){ canoeStep(G); return; }
    if(G.lq){ G.lq=0; cycleB(G); }
    if(G.aq>0){ G.aq--; if(p.atk<0 && sv.hat>0 && p.hexT<=0 && !p.useT){ G.aq=0; p.atk=0; p.swing=(p.swing||0)+1; snd("swing"); } }
    if(G.bq>0){ G.bq=0; if(p.atk<0 && !p.useT) useB(G, K); }
    if(p.atk>=0){ p.atk++; if(p.atk===4 && p.hp>=sv.mh && !G.wave) throwWave(G); if(p.atk>=3 && p.atk<=11) swingHits(G); if(p.atk>=15) p.atk=-1; return; }
    if(p.useT>0){ p.useT--; return; }
    let mx=(K.ArrowRight||K.KeyD ? 1 : 0)-(K.ArrowLeft||K.KeyA ? 1 : 0), my=(K.ArrowDown||K.KeyS ? 1 : 0)-(K.ArrowUp||K.KeyW ? 1 : 0);
    if(mx && my){ if(!p.both) p.both=p.lastAx==="x" ? "y" : "x"; if(p.both==="x") my=0; else mx=0; } else p.both=null;
    if(mx || my){ p.dir=my>0 ? 0 : my<0 ? 1 : mx<0 ? 2 : 3; if(!p.both) p.lastAx=mx ? "x" : "y";
      snap(G, mx ? "x" : "y");
      let sp=SPEED; if(G.area.k==="ow"){ const t=G.g[Math.floor((p.x+8)/TS)+Math.floor((p.y+12)/TS)*NC]; if(t===OT.MARSH || t===OT.TALL) sp*=0.8; }
      else if(G.g[Math.floor((p.x+8)/TS)+Math.floor((p.y+12)/TS)*NC]===RT.SAND) sp*=0.65;
      const moved=pMove(G, mx*sp, my*sp); if(moved) p.step++;
      if(!moved){ p.push++; tryDoorKey(G); tryCanoe(G); if(p.push>20){ p.push=0; pushThing(G); } } else p.push=0; }
    else p.push=0;
    edges(G); triggers(G);
  }
  // off the edge: the next screen or room, or out of doors
  function edges(G){ const p=G.p, a=G.area; let k=-1;
    if(p.x<-6) k=2; else if(p.x>PW-10) k=3; else if(p.y<-8) k=1; else if(p.y>PH-12) k=0;
    if(k<0) return;
    const hold=()=>{ p.x=clampN(p.x, 0, PW-16); p.y=clampN(p.y, 0, PH-16); };
    if(a.k==="ow"){ const nx=a.sx+DX[k], ny=a.sy+DY[k]; if(nx<0 || ny<0 || nx>=OWW || ny>=OWH || !owEdge(a.sx, a.sy, nx, ny)){ hold(); return; } scrollTo(G, k); }
    else if(a.k==="dun"){ if(a.r===0 && k===0){ snd("stair"); fadeTo(G, ()=>{ G.clr={}; dunDoor(G, a.d); writeSave(G); }); return; }
      const r=G.R, nx=r.x+DX[k], ny=r.y+DY[k]; if(nx<0 || ny<0 || nx>=DGW || ny>=DGH || G.D.cell[nx+ny*DGW]<0){ hold(); return; } scrollTo(G, k); }
    else { if(k===0) fadeTo(G, ()=>leaveCave(G)); else hold(); }
  }
  function scrollTo(G, k){ const p=G.p, a0=bgNow(G), from={x:p.x, y:p.y};
    if(G.area.k==="ow") enterOW(G, G.area.sx+DX[k], G.area.sy+DY[k], k===2 ? PW-16 : k===3 ? 0 : p.x, k===1 ? PH-16 : k===0 ? 0 : p.y, k, true);
    else { const r=G.R; enterRoom(G, G.area.d, G.D.cell[(r.x+DX[k])+(r.y+DY[k])*DGW], [1, 0, 3, 2][k]); }
    G.scroll={t:0, n:34, k:k, a:a0, b:bgNow(G), from:from, to:{x:p.x, y:p.y}}; if(G.area.k==="ow") writeSave(G); }
  function fadeTo(G, fn){ if(!G.fade) G.fade={t:0, n:30, fn:fn}; }
  // what Wren stands on: a cave mouth, a stair, a door, a warm spring
  function triggers(G){ const p=G.p, c=Math.floor((p.x+8)/TS), r=Math.floor((p.y+12)/TS); if(c<0 || r<0 || c>=NC || r>=NR) return; const i=c+r*NC, t=G.g[i];
    if(G.area.k!=="ow") return;
    if(t===OT.CAVE || t===OT.STAIR || t===OT.DOOR){ const L=G.S.links.get(i); if(!L) return; snd("stair");
      if(L.k==="dun") fadeTo(G, ()=>{ G.clr={}; enterRoom(G, L.d, 0, -1); }); else fadeTo(G, ()=>enterCave(G, L.id, i)); }
    if(t===OT.SPRING && (G.t&7)===0 && p.hp<G.sv.mh){ p.hp++; if((G.t&31)===0) snd("item"); } }
  function frontCell(G){ const p=G.p, k=p.dir, c=Math.floor((p.x+8+DX[k]*10)/TS), r=Math.floor((p.y+12+DY[k]*8)/TS); return (c<0 || r<0 || c>=NC || r>=NR) ? -1 : c+r*NC; }
  function pushThing(G){ const i=frontCell(G); if(i<0) return; const t=G.g[i], k=G.p.dir, c=i%NC, r=(i/NC)|0, jc=c+DX[k], jr=r+DY[k];
    const inb=jc>=0 && jr>=0 && jc<NC && jr<NR, j=jc+jr*NC;
    if(G.area.k==="ow"){
      if(t===OT.BOULDER){ if(!G.sv.it.gloves){ if(!G.said.b){ G.said.b=1; say(G, ["IT WON'T BUDGE. IT WANTS","STRONGER HANDS THAN YOURS."]); } return; }
        if(!inb || GROUNDS.indexOf(G.g[j])<0 || G.S.links.has(j)) return;
        const L=G.S.links.get(i); G.g[j]=OT.BOULDER; G.g[i]=L ? L.rev : G.S.B.g; snd("push");
        if(L){ G.sv.rev[rvk(G, i)]=j; snd("secret"); writeSave(G); } return; }
      if(t===OT.SEAL){ const n=G.sv.emb.reduce((a, b)=>a+b, 0);
        if(n<8){ if(!G.said.s){ G.said.s=1; say(G, ["EIGHT HOLLOWS IN THE STONE.", n+" OF THEM GLOW."]); } return; }
        G.g[i]=OT.DOOR; G.sv.rev[rvk(G, i)]=1; snd("secret"); say(G, ["THE EMBERS BLAZE UP IN THE STONE","AND THE SEAL ROLLS ASIDE."]); writeSave(G); } return; }
    if(G.area.k==="dun" && t===RT.MBLOCK && !G.pushed){ if(!inb || G.g[j]!==RT.FLOOR || G.foes.some(f=>ov(f.x, f.y, 16, 16, jc*TS, jr*TS, 16, 16))) return;
      G.g[j]=RT.BLOCK; G.g[i]=RT.FLOOR; G.pushed=true; snd("push");
      if(G.R.push){ G.clr[G.D.d+":"+G.R.i]=1; refreshRoom(G); snd("shut"); } } }
  function tryDoorKey(G){ if(G.area.k!=="dun") return; const p=G.p, k=p.dir;
    const near=k===1 ? p.y<40 && Math.abs(p.x-160)<6 : k===0 ? p.y>168 && Math.abs(p.x-160)<6 : k===2 ? p.x<40 && Math.abs(p.y-104)<10 : p.x>280 && Math.abs(p.y-104)<10;
    if(!near) return; const e=doorEdge(G.D, G.area.r, k); if(!e || e.t!=="lock" || G.sv.opened[G.D.d+":"+e.id]) return;
    if(G.sv.keys<=0){ if(!G.said.k){ G.said.k=1; say(G, ["LOCKED. A KEY WOULD DO IT."]); } return; }
    G.sv.keys--; G.sv.opened[G.D.d+":"+e.id]=1; refreshRoom(G); snd("door"); writeSave(G); }
  function tryCanoe(G){ if(G.area.k!=="ow" || !G.sv.it.canoe || G.p.canoe) return; const p=G.p, c=Math.floor((p.x+8)/TS), r=Math.floor((p.y+12)/TS);
    if(G.g[c+r*NC]!==OT.DOCK) return; const k=p.dir; let cc=c+DX[k], rr=r+DY[k], n=0;
    while(cc>=0 && rr>=0 && cc<NC && rr<NR && G.g[cc+rr*NC]===OT.WATER){ cc+=DX[k]; rr+=DY[k]; n++; }
    if(!n || cc<0 || rr<0 || cc>=NC || rr>=NR || !OWALK[G.g[cc+rr*NC]]) return;
    p.x=c*TS; p.y=r*TS; p.canoe={k:k, n:(n+1)*TS}; snd("splash"); }
  function canoeStep(G){ const p=G.p, q=p.canoe, s=1.2; p.x+=DX[q.k]*s; p.y+=DY[q.k]*s; q.n-=s;
    if(q.n<=0){ p.x=Math.round(p.x/TS)*TS; p.y=Math.round(p.y/TS)*TS; p.canoe=null; } }

  /* the hatchet, its flying edge, and what it cuts */
  function swingBox(p){ const k=p.dir; return k===0 ? [p.x+3, p.y+12, 10, 14] : k===1 ? [p.x+3, p.y-10, 10, 14] : k===2 ? [p.x-11, p.y+4, 14, 10] : [p.x+13, p.y+4, 14, 10]; }
  function swingHits(G){ const p=G.p, b=swingBox(p), dmg=HATD[G.sv.hat];
    for(const f of G.foes) if(!f.dead && f.hitBy!==p.swing && ov(b[0], b[1], b[2], b[3], f.x+1, f.y+1, f.w-2, f.h-2)){ f.hitBy=p.swing; hurtFoe(G, f, dmg, p.dir, G.sv.hat===3 ? "silver" : "hat"); }
    if(G.area.k==="ow") for(const q of [[b[0]+2, b[1]+2], [b[0]+b[2]-2, b[1]+b[3]-2]]){ const c=Math.floor(q[0]/TS), r=Math.floor(q[1]/TS);
      if(c>=0 && r>=0 && c<NC && r<NR && G.g[c+r*NC]===OT.TALL){ G.g[c+r*NC]=G.S.B.g; puff(G, c*TS, r*TS, "#7ab84a"); if(Math.random()<0.12) dropAt(G, c*TS, r*TS); } } }
  function throwWave(G){ const p=G.p; G.wave={x:p.x+DX[p.dir]*10, y:p.y+DY[p.dir]*10, vx:DX[p.dir]*3.2, vy:DY[p.dir]*3.2, k:p.dir, t:0}; }
  function waveStep(G){ const w=G.wave; if(!w) return; w.t++; w.x+=w.vx; w.y+=w.vy;
    if(w.x<-16 || w.y<-16 || w.x>PW || w.y>PH || (G.area.k!=="ow" && shotWall(G, w.x+8, w.y+8))){ G.wave=null; puff(G, w.x, w.y, "#c8d8f0"); return; }
    for(const f of G.foes) if(!f.dead && ov(w.x+3, w.y+3, 10, 10, f.x, f.y, f.w, f.h)){ hurtFoe(G, f, HATD[G.sv.hat], w.k, G.sv.hat===3 ? "silver" : "hat"); G.wave=null; puff(G, w.x, w.y, "#c8d8f0"); return; } }
  function shotWall(G, x, y){ const c=Math.floor(x/TS), r=Math.floor(y/TS); if(c<0 || r<0 || c>=NC || r>=NR) return true; const t=G.g[c+r*NC];
    return G.area.k==="ow" ? !OSHOT[t] : (t===RT.WALL || t===RT.BLOCK || t===RT.STATUE || t===RT.MBLOCK || t===RT.FIRE); }

  /* the B box */
  function hasB(G, k){ const s=G.sv; return k==="tonic" ? (s.it.tonic||0)>0 : !!s.it[k]; }
  function cycleB(G){ const own=BITEMS.filter(k=>hasB(G, k)); if(!own.length) return; G.sv.b=own[(own.indexOf(G.sv.b)+1)%own.length]; snd("tink"); }
  function useB(G, K){ const s=G.sv, p=G.p, k=s.b; if(!k || !hasB(G, k)) return;
    const ux=DX[p.dir], uy=DY[p.dir];
    if(k==="stick"){ if(G.stick) return; let vx=ux, vy=uy;
      if(K){ const mx=(K.ArrowRight||K.KeyD ? 1 : 0)-(K.ArrowLeft||K.KeyA ? 1 : 0), my=(K.ArrowDown||K.KeyS ? 1 : 0)-(K.ArrowUp||K.KeyW ? 1 : 0); if(mx && my){ vx=mx*0.71; vy=my*0.71; } }
      G.stick={x:p.x+4+ux*8, y:p.y+6+uy*8, vx:vx*3, vy:vy*3, out:30, t:0}; p.useT=6; snd("toss"); }
    else if(k==="crackers"){ if(s.cr<=0){ if(!G.said.c){ G.said.c=1; say(G, ["OUT OF FIRECRACKERS."]); } return; }
      if(G.shots.some(q=>q.k==="cracker")) return; s.cr--; G.shots.push({k:"cracker", x:p.x+ux*14, y:p.y+4+uy*12, t:0, from:"p"}); p.useT=8; snd("tink"); }
    else if(k==="sling"){ if(G.shots.filter(q=>q.k==="stone").length>=2) return;
      G.shots.push({k:"stone", x:p.x+4+ux*6, y:p.y+6+uy*6, vx:ux*3.8, vy:uy*3.8, from:"p", dmg:2, t:0}); p.useT=8; snd("sling"); }
    else if(k==="lantern"){ if(G.shots.some(q=>q.k==="flame")) return;
      G.shots.push({k:"flame", x:p.x+ux*6, y:p.y+uy*6, vx:ux*1.3, vy:uy*1.3, from:"p", dmg:1, t:0}); p.useT=8; snd("fire"); if(G.area.k==="dun" && G.R.dark) G.lit=true; }
    else if(k==="tonic"){ if(p.hp>=s.mh) return; s.it.tonic--; p.hp=s.mh; snd("item"); say(G, ["THE TONIC MENDS EVERY HEART."]); if(!s.it.tonic) s.b=""; writeSave(G); } }
  function stickStep(G){ const s=G.stick; if(!s) return; s.t++; const p=G.p;
    if(s.out>0){ s.out--; s.x+=s.vx; s.y+=s.vy; if(shotWall(G, s.x+4, s.y+4) || s.x<0 || s.y<0 || s.x>PW-8 || s.y>PH-8) s.out=0; }
    else { const dx=p.x+4-s.x, dy=p.y+6-s.y, d=Math.hypot(dx, dy); if(d<6){ G.stick=null; return; } s.x+=dx/d*3.4; s.y+=dy/d*3.4; }
    for(const f of G.foes) if(!f.dead && f.born<=0 && !f.hide && ov(s.x, s.y, 8, 8, f.x, f.y, f.w, f.h)){
      if(f.boss){ s.out=0; continue; }
      if(["bat","tallow","bogS","hornet"].indexOf(f.k)>=0 || (f.k==="wisp" && (f.spd||0)<0.9)) hurtFoe(G, f, 1, p.dir, "stick");
      else if(!FOE[f.k].inv){ f.stun=150; snd("tink"); }
      s.out=0; }
    for(const q of G.picks) if(!q.price && !q.wait && ov(s.x, s.y, 8, 8, q.x, q.y, 16, 16)){ if(takePick(G, q)) q.gone=1; } }

  /* shots in flight: Wren's and everyone else's */
  const SHOTV={pebble:2.2, knife:2.6, fire:1.7, bone:2.0, ice:2.2, clod:2.0, hex:1.5, rock:1.6};
  function foeShoot(G, f, k, aim, ang){ const p=G.p, cx=f.x+f.w/2, cy=f.y+f.h/2, sp=SHOTV[k]||2; let vx, vy;
    if(ang!==undefined){ vx=Math.cos(ang)*sp; vy=Math.sin(ang)*sp; }
    else if(aim){ const dx=p.x+8-cx, dy=p.y+10-cy, d=Math.hypot(dx, dy)||1; vx=dx/d*sp; vy=dy/d*sp; } else { vx=DX[f.dir]*sp; vy=DY[f.dir]*sp; }
    G.shots.push({k:k, x:cx-4, y:cy-4, vx:vx, vy:vy, from:"f", dmg:k==="fire" || k==="ice" || k==="rock" ? 2 : 1, t:0}); }
  const BLOCK1={pebble:1, knife:1, bone:1, clod:1}, BLOCK2={fire:1, ice:1};
  function shotsStep(G){ const p=G.p;
    for(const s of G.shots){ s.t++;
      if(s.k==="cracker"){ if(s.t>=50){ s.gone=1; blast(G, s.x+4, s.y+4); } continue; }
      if(s.k==="blast"){ if(s.t>18) s.gone=1; continue; }
      if(s.k==="gear"){ s.x+=s.vx; s.y+=s.vy; if(s.x<32 || s.x>PW-48) s.vx=-s.vx; if(s.y<32 || s.y>PH-48) s.vy=-s.vy; if(s.t>260) s.gone=1;
        if(ov(s.x+2, s.y+2, 12, 12, p.x+3, p.y+4, 10, 11)) hurtP(G, 2, s.x+8, s.y+8); continue; }
      if(s.k==="flame"){ if(s.t<18){ const nx=s.x+s.vx, ny=s.y+s.vy; if(!shotWall(G, nx+8, ny+8)){ s.x=nx; s.y=ny; } }
        if(s.t===18 || s.t===2) burnAt(G, s.x+8, s.y+8);
        if(s.t>60){ s.gone=1; continue; }
        for(const f of G.foes) if(!f.dead && ov(s.x+2, s.y+2, 12, 12, f.x, f.y, f.w, f.h)) hurtFoe(G, f, FOE[f.k] && FOE[f.k].burn ? 4 : 1, p.dir, "fire");
        continue; }
      s.x+=s.vx; s.y+=s.vy;
      const sz=s.k==="rock" ? 16 : 8, cx=s.x+sz/2, cy=s.y+sz/2;
      if(s.from==="p"){
        if(cx<0 || cy<0 || cx>PW || cy>PH){ s.gone=1; continue; }
        if(shotWall(G, cx, cy)){ s.gone=1;
          if(s.k==="stone" && G.area.k==="ow"){ const i=Math.floor(cx/TS)+Math.floor(cy/TS)*NC; if(G.g[i]===OT.PULLEY && G.S.bridge.length && !G.sv.rev[rvk(G, -1)]){ G.sv.rev[rvk(G, -1)]=1;
              for(const b of G.S.bridge) G.g[b]=OT.BRIDGE; snd("secret"); say(G, ["THE PULLEY GIVES, AND THE ROPE","BRIDGE RATTLES DOWN ACROSS."]); writeSave(G); } }
          puff(G, s.x, s.y, "#9a9a90"); continue; }
        for(const f of G.foes) if(!f.dead && ov(s.x, s.y, sz, sz, f.x, f.y, f.w, f.h) && !f.hide && f.born<=0){ hurtFoe(G, f, s.dmg, dirOf(s.vx, s.vy), s.k); s.gone=1; break; }
        continue; }
      // theirs
      if(s.k==="rock" && (s.t>90 || shotWall(G, cx, cy))){ s.gone=1; for(let a=0;a<4;a++) G.shots.push({k:"pebble", x:cx-4, y:cy-4, vx:Math.cos(a*1.57+0.78)*2, vy:Math.sin(a*1.57+0.78)*2, from:"f", dmg:1, t:0}); puff(G, s.x, s.y, "#8a7a6a"); continue; }
      if(cx<0 || cy<0 || cx>PW || cy>PH || (s.k!=="hex" && s.k!=="fire" && s.k!=="ice" && shotWall(G, cx, cy) && !(G.area.k==="ow" && G.g[Math.floor(cx/TS)+Math.floor(cy/TS)*NC]===OT.WATER))){ s.gone=1; continue; }
      if(ov(s.x+1, s.y+1, sz-2, sz-2, p.x+3, p.y+3, 10, 12) && p.inv<=0){
        const facing=dirOf(-s.vx, -s.vy)===p.dir;
        if(facing && p.atk<0 && ((BLOCK1[s.k] && G.sv.buck>=1) || (BLOCK2[s.k] && G.sv.buck>=2))){ s.gone=1; snd("tink"); puff(G, s.x, s.y, "#c8c8c0"); continue; }
        s.gone=1; hurtP(G, s.dmg, cx-s.vx*4, cy-s.vy*4); } }
    G.shots=G.shots.filter(s=>!s.gone); }
  const dirOf=(vx, vy)=>Math.abs(vx)>Math.abs(vy) ? (vx<0 ? 2 : 3) : (vy<0 ? 1 : 0);
  function blast(G, x, y){ snd("boom"); G.shake=10; G.shots.push({k:"blast", x:x-24, y:y-24, t:0, from:"p"});
    for(const f of G.foes) if(!f.dead && Math.hypot(f.x+f.w/2-x, f.y+f.h/2-y)<30) hurtFoe(G, f, 4, dirOf(f.x+8-x, f.y+8-y), "boom");
    if(G.area.k==="ow"){ for(const [i, L] of G.S.links){ if(L.hide!=="crack" || G.g[i]!==OT.CRACK) continue; const cx=(i%NC)*TS+8, cy=((i/NC)|0)*TS+8;
        if(Math.hypot(cx-x, cy-y)<28){ G.g[i]=L.rev; G.sv.rev[rvk(G, i)]=1; snd("secret"); writeSave(G); } } }
    else if(G.area.k==="dun"){ for(let k=0;k<4;k++){ if(doorState(G, G.D, G.area.r, k)!=="bombC") continue; const q=GAPR[k];
        if(Math.hypot(q[0]+q[2]/2-x, q[1]+q[3]/2-y)<36){ const e=doorEdge(G.D, G.area.r, k); G.sv.opened[G.D.d+":"+e.id]=1; refreshRoom(G); snd("secret"); writeSave(G); } } } }
  function burnAt(G, x, y){ if(G.area.k!=="ow") return; const c=Math.floor(x/TS), r=Math.floor(y/TS); if(c<0 || r<0 || c>=NC || r>=NR) return; const i=c+r*NC;
    if(G.g[i]!==OT.BUSH) return; const L=G.S.links.get(i);
    if(L){ G.g[i]=L.rev; G.sv.rev[rvk(G, i)]=1; snd("secret"); writeSave(G); } else G.g[i]=G.S.B.g;
    puff(G, c*TS, r*TS, "#e87a2a"); }
  const puff=(G, x, y, col)=>{ if(G.fx.length<40) G.fx.push({k:"puff", x:x, y:y, t:0, col:col}); };

  /* things lying about, and taking them */
  function dropAt(G, x, y){ const s=G.sv, r=Math.random(); let k=null;
    if(s.it.crackers && s.cr===0 && r<0.3) k="cr";
    else if(r<0.34) k=null; else if(r<0.58) k="h"; else if(r<0.8) k="c1"; else if(r<0.88) k="c5"; else if(r<0.97) k=s.it.crackers ? "cr" : "c1"; else k="jar";
    if(k) G.picks.push({k:k, x:x, y:y, t:0, life:480}); }
  function hold(G, k, lines, n, after){ const p=G.p; p.hold=n||100; p.holdIt=k; p.after=after||null; p.atk=-1; say(G, lines, (n||100)+120); snd("item"); }
  function takePick(G, q){ const s=G.sv, p=G.p;
    if(q.price){ if(s.coins<q.price){ if(!G.said.p){ G.said.p=1; say(G, ["THAT'S "+q.price+" COINS. COME BACK","WHEN YOU HAVE THEM."]); } return false; } s.coins-=q.price; snd("coin"); }
    switch(q.k){
      case "h": p.hp=Math.min(s.mh, p.hp+2); snd("item"); break;
      case "c1": addCoins(G, 1); snd("coin"); break;
      case "c5": addCoins(G, 5); snd("coin"); break;
      case "cr": s.cr=Math.min(s.crMax, s.cr+2); snd("item"); break;
      case "cr4": s.cr=Math.min(s.crMax, s.cr+4); snd("item"); break;
      case "jar": p.hp=Math.min(s.mh, p.hp+6); snd("item"); break;
      case "key": s.keys++; snd("key"); if(q.price) hold(G, "key", ["A KEY. IT FITS ANY LOCK DOWN","IN THE BARROWS, ONCE."]); break;
      case "hc": s.mh=Math.min(32, s.mh+2); p.hp=s.mh; G.score+=500; hold(G, "hc", ["A HEART CONTAINER!","YOU CAN TAKE MORE NOW."]); break;
      case "tonic": s.it.tonic=(s.it.tonic||0)+1; if(!s.b) s.b="tonic"; hold(G, "tonic", ["A TONIC. K DRINKS IT WHEN IT'S","IN THE B BOX; L CHANGES THE BOX."]); break;
      case "buck2": s.buck=2; hold(G, "buck2", ["THE OAK BUCKLER. FACE A SHOT TO","TURN IT; FIRE AS WELL AS STONES."]); break;
      case "sat": s.crMax=Math.min(16, s.crMax+4); s.cr=s.crMax; hold(G, "sat", ["A BIGGER SATCHEL.","YOU CAN CARRY "+s.crMax+" FIRECRACKERS."]); break;
      case "map": s.maps[G.area.d]=1; hold(G, "map", ["THE MAP OF THIS BARROW."]); break;
      case "lode": s.lodes[G.area.d]=1; hold(G, "lode", ["THE LODESTONE. IT POINTS","TO THE KEEPER'S ROOM."]); break;
      case "hatchet": s.hat=Math.max(s.hat, 1); hold(G, "hatchet", ["YOUR FATHER'S HATCHET.","J OR SPACE TO SWING IT."]); break;
      case "steel": s.hat=Math.max(s.hat, 2); G.score+=300; hold(G, "steel", [INAME.steel+"!", IUSE.steel]); break;
      case "silver": s.hat=3; G.score+=300; hold(G, "silver", [INAME.silver+"!", IUSE.silver]); break;
      case "ember": { const d=G.area.d; s.emb[d]=1; G.score+=2000; const n=s.emb.reduce((a, b)=>a+b, 0);
        hold(G, "ember", ["THE EMBER OF "+DUNS[d].n.replace(/^THE /, "")+".", n<8 ? n+" OF EIGHT. TAKE IT HOME." : "ALL EIGHT. NOW, CINDER PEAK."], 160, ()=>fadeTo(G, ()=>{ G.clr={}; dunDoor(G, d); writeSave(G); })); break; }
      case "kiln": G.mode="end"; G.endT=0; s.done=1; G.score+=5000; snd("boss"); break;
      default: s.it[q.k]=1; if(q.k==="crackers") s.cr=s.crMax; if(BITEMS.indexOf(q.k)>=0) s.b=q.k; G.score+=300; hold(G, q.k, [INAME[q.k]+"!", IUSE[q.k]||""]); }
    if(q.id) s.took[q.id]=1; if(q.price || q.id) writeSave(G);
    return true; }
  function picksStep(G){ const p=G.p;
    for(const q of G.picks){ q.t++; if(q.life && q.t>q.life){ q.gone=1; continue; } if(q.wait || q.gone) continue;
      if(q.t>6 && ov(p.x+2, p.y+2, 12, 13, q.x+2, q.y+2, 12, 12) && !p.hold){ if(takePick(G, q)) q.gone=1; } }
    G.picks=G.picks.filter(q=>!q.gone); }
  function hurtP(G, dmg, sx, sy){ const p=G.p; if(p.inv>0 || p.hold>0 || p.canoe || G.mode!=="play" || G.demo) return;
    p.hp-=dmg; p.inv=60; snd("hurt"); const dx=p.x+8-sx, dy=p.y+8-sy;
    if(Math.abs(dx)>Math.abs(dy)){ p.kbx=Math.sign(dx)||1; p.kby=0; } else { p.kbx=0; p.kby=Math.sign(dy)||1; } p.kbt=8; p.atk=-1;
    if(p.hp<=0){ p.hp=0; G.mode="dead"; G.deadT=0; G.sv.deaths++; snd("die"); } }

  /* ==== THE FOES AT WORK ==== */
  const FLY={fly:1, ghost:1, hex:1, mage:1, grab:1};
  const arena=G=>G.area.k==="ow" ? [0, 0, PW-16, PH-16] : [32, 32, PW-48, PH-48];
  const inA=(G, x, y, w, h)=>{ const a=arena(G); return x>=a[0] && y>=a[1] && x+(w||16)-16<=a[2] && y+(h||16)-16<=a[3]; };
  function canAt(G, f, x, y){ return inA(G, x, y) && (FLY[FOE[f.k] ? FOE[f.k].ai : ""] || fFree(G, x, y)); }
  const fxAdd=(G, o)=>{ if(G.fx.length<48) G.fx.push(o); };
  function hurtFoe(G, f, dmg, dir, by){
    if(f.dead || f.inv>0 || f.born>0 || f.hide || f.under) return;
    if(f.boss){ bossHurt(G, f, dmg, dir, by); return; }
    const F=FOE[f.k];
    if(F.inv){ if(by!=="stick"){ snd("tink"); f.inv=10; } return; }
    if(F.front && dir>=0 && f.dir===(dir^1) && by!=="boom" && by!=="fire" && by!=="silver" && !(f.stun>0)){ snd("tink"); f.inv=8; return; }
    f.hp-=dmg; f.inv=14; f.stun=0; snd("hit");
    if(dir>=0 && !f.dash){ f.kbx=DX[dir]; f.kby=DY[dir]; f.kbt=8; f.go=0; }
    if(f.hp<=0) killFoe(G, f); }
  function killFoe(G, f){ f.dead=1; snd("kill"); const F=FOE[f.k]; G.score+=10+F.hp*10;
    fxAdd(G, {k:"pop", x:f.x, y:f.y, t:0});
    if(F.split){ for(let i=0;i<2;i++) addFoe(G, F.split, f.x, f.y, {born:0, inv:16, dir:i ? 3 : 2, go:0}); }
    else dropAt(G, Math.round(f.x/8)*8, Math.round(f.y/8)*8);
    if(G.p.gulpBy===f){ G.p.gulp=0; G.p.gulpBy=null; } }
  // walking a tile at a time, the way the old ones did: a turn only where the tiles line up
  function gridWalk(G, f, sp, chase){ const p=G.p;
    if(!(f.go>0)){
      const ax=f.x-Math.round(f.x/TS)*TS, ay=f.y-Math.round(f.y/TS)*TS;
      if(Math.abs(ax)>0.01 || Math.abs(ay)>0.01){
        let tx=Math.round(f.x/TS)*TS, ty=Math.round(f.y/TS)*TS;
        if(!fFree(G, tx, ty)){ tx=ax>0 ? Math.floor(f.x/TS)*TS : Math.ceil(f.x/TS)*TS; ty=ay>0 ? Math.floor(f.y/TS)*TS : Math.ceil(f.y/TS)*TS; }
        f.x+=clampN(tx-f.x, -sp, sp); f.y+=clampN(ty-f.y, -sp, sp); return; }
      f.x=Math.round(f.x/TS)*TS; f.y=Math.round(f.y/TS)*TS;
      const opts=[]; for(let k=0;k<4;k++) if(canAt(G, f, f.x+DX[k]*TS, f.y+DY[k]*TS)) opts.push(k);
      if(!opts.length){ f.go=TS; f.stay=1; return; } f.stay=0;
      let k=f.dir;
      if(chase && Math.random()<chase){ const dx=p.x-f.x, dy=p.y-f.y, want=Math.abs(dx)>Math.abs(dy) ? (dx<0 ? 2 : 3) : (dy<0 ? 1 : 0), alt=Math.abs(dx)>Math.abs(dy) ? (dy<0 ? 1 : 0) : (dx<0 ? 2 : 3);
        k=opts.indexOf(want)>=0 ? want : opts.indexOf(alt)>=0 ? alt : opts[(Math.random()*opts.length)|0]; }
      else if(opts.indexOf(k)<0 || Math.random()<0.25) k=opts[(Math.random()*opts.length)|0];
      f.dir=k; f.go=TS; }
    if(f.stay){ f.go-=sp; return; }
    const s=Math.min(sp, f.go); f.x+=DX[f.dir]*s; f.y+=DY[f.dir]*s; f.go-=s; }
  const aligned=f=>Math.abs(f.x-Math.round(f.x/TS)*TS)<0.01 && Math.abs(f.y-Math.round(f.y/TS)*TS)<0.01;
  function freeNear(G, cx, cy, r0, r1){ const out=[]; for(let r=2;r<NR-2;r++) for(let c=2;c<NC-2;c++){ const d=Math.hypot(c*TS-cx, r*TS-cy);
      if(d<r0 || d>r1) continue; if(fFree(G, c*TS, r*TS) && inA(G, c*TS, r*TS) && (G.area.k!=="ow" || GROUNDS.indexOf(G.g[c+r*NC])>=0)) out.push([c*TS, r*TS]); }
    return out.length ? out[(Math.random()*out.length)|0] : null; }
  const CHASE={iron:0.5, gulp:0.45, guard:0.4, bone:0.3, boneT:0.3, shroud:0.5, poach:0.3};
  function foeAI(G, f){ const p=G.p, F=FOE[f.k], R=Math.random;
    switch(F.ai){
      case "walk":
        if(F.shot){ if(f.pause>0){ f.pause--; if(f.pause===12) foeShoot(G, f, F.shot, F.shot==="bone"); return; }
          if(f.cd===undefined) f.cd=60+R()*140;
          if(--f.cd<=0 && aligned(f)){ f.cd=90+R()*160; f.pause=26; return; } }
        if(f.k==="gulp" && f.full>0){ f.full--; return; }
        gridWalk(G, f, F.sp, CHASE[f.k]||0.2); return;
      case "skip":
        if(f.pause>0){ f.pause--; return; }
        { const was=f.go; gridWalk(G, f, F.sp, 0.3); if(was>0 && !(f.go>0) && R()<0.5) f.pause=8+R()*36; } return;
      case "charge":
        if(f.dash){ const nx=f.x+DX[f.dir]*2.6, ny=f.y+DY[f.dir]*2.6; if(canAt(G, f, nx, ny)){ f.x=nx; f.y=ny; } else { f.dash=0; f.go=0; } return; }
        if(aligned(f) && !(f.go>0)){ const dx=p.x-f.x, dy=p.y-f.y;
          if(Math.abs(dy)<8 && Math.abs(dx)<120){ f.dir=dx<0 ? 2 : 3; f.dash=1; return; }
          if(Math.abs(dx)<8 && Math.abs(dy)<120){ f.dir=dy<0 ? 1 : 0; f.dash=1; return; } }
        gridWalk(G, f, F.sp, 0.15); return;
      case "hop":
        if(f.st===1){ f.jt++; const u=f.jt/28; f.x=f.jx+(f.tx-f.jx)*u; f.y=f.jy+(f.ty-f.jy)*u; f.z=Math.sin(u*Math.PI)*14; if(f.jt>=28){ f.st=0; f.z=0; f.rest=18+R()*50; } return; }
        if(--f.rest>0) return;
        for(let n=0;n<8;n++){ let tx, ty; if(R()<0.5){ tx=f.x+clampN(p.x-f.x, -40, 40)+(R()-0.5)*16; ty=f.y+clampN(p.y-f.y, -40, 40)+(R()-0.5)*16; }
          else { tx=f.x+(R()-0.5)*80; ty=f.y+(R()-0.5)*64; }
          tx=Math.round(tx); ty=Math.round(ty);
          if(inA(G, tx, ty) && fFree(G, tx, ty)){ f.st=1; f.jt=0; f.jx=f.x; f.jy=f.y; f.tx=tx; f.ty=ty; return; } }
        f.rest=20; return;
      case "mole":
        if(f.st===0){ f.under=1; const dx=p.x-f.x, dy=p.y-f.y, d=Math.hypot(dx, dy)||1; const nx=f.x+dx/d*0.7, ny=f.y+dy/d*0.7; if(inA(G, nx, ny)){ f.x=nx; f.y=ny; }
          if(++f.t2>100){ const tx=Math.round(f.x/TS)*TS, ty=Math.round(f.y/TS)*TS; if(fFree(G, tx, ty) && inA(G, tx, ty)){ f.x=tx; f.y=ty; f.st=1; f.t2=0; f.under=0; f.go=0; puff(G, f.x, f.y, "#8a6a44"); } } return; }
        if(++f.t2>150 && aligned(f)){ f.st=0; f.t2=0; puff(G, f.x, f.y, "#8a6a44"); return; }
        gridWalk(G, f, F.sp, 0.35); return;
      case "fly": { const fast=F.fast||0, A=arena(G);
        if(f.k==="bat"){ f.ph=(f.ph||0)+1; const c=f.ph%300; f.spd=c<40 ? 0 : c<80 ? (c-40)/40*1.2 : c<250 ? 1.2 : (300-c)/50*1.2; }
        else if(fast===1){ f.ph=(f.ph||0)+1; f.spd=(f.ph%220)<130 ? 0.45 : 1.5; }
        else f.spd=fast===2 ? 1.15 : 0.8;
        if(!(f.turn>0)){ f.turn=24+R()*40; let a; if(R()<(fast===2 ? 0.55 : 0.3)) a=Math.atan2(p.y-f.y, p.x-f.x); else a=R()*Math.PI*2; f.hx=Math.cos(a); f.hy=Math.sin(a); }
        f.turn--; f.vx+=(f.hx*f.spd-f.vx)*0.08; f.vy+=(f.hy*f.spd-f.vy)*0.08;
        f.x+=f.vx; f.y+=f.vy;
        if(f.x<A[0]){ f.x=A[0]; f.hx=Math.abs(f.hx); f.vx=Math.abs(f.vx); } if(f.x>A[2]){ f.x=A[2]; f.hx=-Math.abs(f.hx); f.vx=-Math.abs(f.vx); }
        if(f.y<A[1]){ f.y=A[1]; f.hy=Math.abs(f.hy); f.vy=Math.abs(f.vy); } if(f.y>A[3]){ f.y=A[3]; f.hy=-Math.abs(f.hy); f.vy=-Math.abs(f.vy); }
        f.dir=Math.abs(f.vx)>Math.abs(f.vy) ? (f.vx<0 ? 2 : 3) : (f.vy<0 ? 1 : 0); return; }
      case "hex": { const A=arena(G); if(f.vx===0 && f.vy===0){ f.vx=R()<0.5 ? -0.9 : 0.9; f.vy=R()<0.5 ? -0.9 : 0.9; }
        f.x+=f.vx; f.y+=f.vy; if(f.x<A[0] || f.x>A[2]) f.vx=-f.vx; if(f.y<A[1] || f.y>A[3]) f.vy=-f.vy; f.x=clampN(f.x, A[0], A[2]); f.y=clampN(f.y, A[1], A[3]); return; }
      case "ghost": { f.ph=(f.ph||0)+1; f.under=(f.ph%260)>190 ? 1 : 0;
        const dx=p.x-f.x, dy=p.y-f.y, d=Math.hypot(dx, dy)||1, A=arena(G); f.x=clampN(f.x+dx/d*0.42, A[0], A[2]); f.y=clampN(f.y+dy/d*0.42+Math.sin(f.ph*0.08)*0.3, A[1], A[3]); f.dir=dx<0 ? 2 : 3; return; }
      case "eel": {
        if(f.hide){ if(--f.wt>0) return; const cs=[];
          for(let r=1;r<NR-1;r++) for(let c=1;c<NC-1;c++){ if(G.g[c+r*NC]!==OT.WATER) continue; let land=0; for(let k=0;k<4;k++) if(OWALK[G.g[(c+DX[k])+(r+DY[k])*NC]]) land=1;
            if(land && Math.hypot(c*TS-p.x, r*TS-p.y)<150) cs.push([c*TS, r*TS]); }
          if(!cs.length){ f.wt=120; return; } const q=cs[(R()*cs.length)|0]; f.x=q[0]; f.y=q[1]; f.hide=0; f.t2=0; f.born=10; return; }
        f.t2++; if(f.t2===40) foeShoot(G, f, "pebble", true); if(f.t2>100){ f.hide=1; f.wt=50+R()*90; } return; }
      case "grab": {
        if(f.hide){ if(--f.wt>0) return; const q=freeNear(G, p.x, p.y, 24, 64); if(!q){ f.wt=40; return; } f.x=q[0]; f.y=q[1]; f.hide=0; f.born=20; f.life=220; return; }
        const dx=p.x-f.x, dy=p.y-f.y, d=Math.hypot(dx, dy)||1; f.x+=dx/d*0.5; f.y+=dy/d*0.5; f.dir=Math.abs(dx)>Math.abs(dy) ? (dx<0 ? 2 : 3) : (dy<0 ? 1 : 0);
        if(--f.life<=0){ f.hide=1; f.wt=100+R()*140; } return; }
      case "mage": {
        if(f.hide){ if(--f.wt>0) return; let q=null;
          for(let n=0;n<30 && !q;n++){ const c=2+((R()*17)|0), r=2+((R()*10)|0), x=c*TS, y=r*TS; if((Math.abs(x-p.x)<10 || Math.abs(y-p.y)<10) && Math.hypot(x-p.x, y-p.y)>48 && fFree(G, x, y)) q=[x, y]; }
          if(!q) q=freeNear(G, p.x, p.y, 48, 120); if(!q){ f.wt=30; return; }
          f.x=q[0]; f.y=q[1]; f.hide=0; f.t2=0; f.born=14; const dx=p.x-f.x, dy=p.y-f.y; f.dir=Math.abs(dx)>Math.abs(dy) ? (dx<0 ? 2 : 3) : (dy<0 ? 1 : 0); return; }
        f.t2++; if(f.t2===36) foeShoot(G, f, "fire", Math.abs(p.x-f.x)>=10 && Math.abs(p.y-f.y)>=10);
        if(f.t2>84){ f.hide=1; f.wt=40+R()*70; } return; }
      case "saw": { const sp=f.st===1 ? 3 : 1;
        if(f.st===0){ const cx=p.x, cy=p.y; if(Math.abs(cy-f.y)<10){ f.vx=cx<f.x ? -1 : 1; f.vy=0; f.st=1; } else if(Math.abs(cx-f.x)<10){ f.vx=0; f.vy=cy<f.y ? -1 : 1; f.st=1; } return; }
        if(f.st===1){ const nx=f.x+f.vx*sp, ny=f.y+f.vy*sp; if(inA(G, nx, ny) && fFree(G, nx, ny) && Math.abs(nx-f.hx)<=144 && Math.abs(ny-f.hy)<=80){ f.x=nx; f.y=ny; } else f.st=2; return; }
        const dx=f.hx-f.x, dy=f.hy-f.y; if(Math.abs(dx)+Math.abs(dy)<1){ f.x=f.hx; f.y=f.hy; f.st=0; return; } f.x+=clampN(dx, -1, 1); f.y+=clampN(dy, -1, 1); return; }
    } }
  function touch(G, f){ const p=G.p; if(f.dead || f.hide || f.under || f.born>0 || f.stun>0 || f.ash || p.canoe) return;
    const bx=f.x+2, by=f.y+2+(f.z ? -f.z : 0), bw=f.w-4, bh=f.h-4; if(!ov(p.x+3, p.y+5, 10, 10, bx, by, bw, bh)) return;
    if(f.k==="hex"){ if(p.hexT<=0 && p.inv<=0){ p.hexT=180; snd("wheel"); say(G, ["A HEX! THE HATCHET WON'T","LEAVE YOUR BELT FOR A WHILE."], 120); } return; }
    if(f.k==="grab"){ if(p.inv>0 || G.grab || p.hold) return; G.grab={f:f, t:0}; f.life=999; snd("shut"); return; }
    if(f.boss || !FOE[f.k].gulp){ hurtP(G, f.boss ? (f.dmg||2) : FOE[f.k].dmg, f.x+f.w/2, f.y+f.h/2); return; }
    if(p.inv>0 || p.gulp) return; p.gulp=70; p.gulpBy=f; f.full=70; p.atk=-1; const n=Math.min(10, G.sv.coins); G.sv.coins-=n; snd("die"); if(n) say(G, ["IT ATE "+n+" OF YOUR COINS!"], 100); }
  function foesStep(G){ const p=G.p;
    for(const f of G.foes){ if(f.dead) continue; f.t++; if(f.inv>0) f.inv--; if(f.flash>0) f.flash--;
      if(f.born>0){ f.born--; continue; }
      if(f.boss){ bossStep(G, f); touch(G, f); continue; }
      if(f.kbt>0){ f.kbt--; const nx=f.x+f.kbx*2, ny=f.y+f.kby*2; if(canAt(G, f, nx, ny)){ f.x=nx; f.y=ny; } else f.kbt=0; touch(G, f); continue; }
      if(f.stun>0){ f.stun--; continue; }
      if(G.grab && G.grab.f===f) continue;
      foeAI(G, f); touch(G, f); }
    G.foes=G.foes.filter(f=>!f.dead);
    if(G.grab){ const g=G.grab; g.t++; p.atk=-1; if(g.f && !g.f.dead){ g.f.x+=(p.x-g.f.x)*0.3; g.f.y+=(p.y-g.f.y)*0.3; }
      if(g.t===50){ const d=G.area.d; fadeTo(G, ()=>{ G.grab=null; G.clr={}; enterRoom(G, d, 0, 0); say(G, ["THE HAND DRAGS YOU BACK","TO THE BARROW'S DOOR."], 150); }); } } }
  // a room is clear once nothing that can be killed is left in it: its shutters open, and what it was keeping turns up
  function roomCheck(G){ if(G.area.k!=="dun") return; const r=G.R, ky=G.D.d+":"+r.i;
    if(r.boss || r.push || G.clr[ky]) return;
    if(G.foes.some(f=>!f.dead && !(FOE[f.k] && FOE[f.k].inv))) return;
    const before=[0, 1, 2, 3].map(k=>doorState(G, G.D, r.i, k)).join();
    G.clr[ky]=1; refreshRoom(G);
    let any=false; for(const q of G.picks) if(q.wait){ q.wait=0; q.t=0; any=true; }
    if(any) snd("item"); if(before!==[0, 1, 2, 3].map(k=>doorState(G, G.D, r.i, k)).join()) snd("shut"); }

  /* ==== THE KEEPERS ==== */
  function spawnBoss(G, k){ const B=(x, y, w, h, hp, o)=>addFoe(G, k, x, y, Object.assign({boss:1, w:w, h:h, hp:hp, max:hp, born:30, st:0, dmg:2}, o||{}));
    say(G, [DUNS[G.D.d].bn], 150); snd("boss");
    switch(k){
      case "burrow": B(144, 88, 32, 32, 8, {under:1}); break;
      case "ravens": B(96, 56, 16, 16, 5, {a:0}); B(208, 56, 16, 16, 5, {a:Math.PI, wait:90}); break;
      case "mineeel": { const h=B(64, 48, 16, 16, 10, {dir:3, go:0, trail:[]}); for(let i=1;i<=6;i++) B(64, 48, 16, 16, 99, {seg:i, head:h}); break; }
      case "queen": B(144, 40, 32, 24, 8); break;
      case "hydra": { B(144, 30, 32, 24, 99, {part:"body"}); [[104, 70, 0], [152, 82, 1.7], [200, 70, 3.4]].forEach(q=>B(q[0], q[1], 16, 16, 5, {part:"head", bx:q[0], by:q[1], ph:q[2]})); break; }
      case "witch": B(152, 80, 16, 16, 6, {hide:1}); break;
      case "golem": B(144, 64, 32, 32, 10, {arm:6}); break;
      case "owl": B(144, 48, 32, 32, 10, {tx:144, ty:48}); break;
      case "baron": B(152, 64, 16, 24, 14, {dmg:3}); break; } }
  const owlGlow=f=>(f.t%240)<84;
  function bossHurt(G, f, dmg, dir, by){ if(f.dead || f.inv>0 || f.hide || f.under || f.born>0) return;
    const no=m=>{ snd("tink"); f.inv=8; if(m && !G.said["b"+f.k]){ G.said["b"+f.k]=1; say(G, m, 160); } };
    switch(f.k){
      case "burrow": if(f.st!==1) return; break;
      case "mineeel": if(f.seg) return no(["THE TAIL IS IRON."]); break;
      case "queen": if(by!=="stone") return no(["SHE FLIES TOO HIGH","FOR THE HATCHET."]); break;
      case "hydra": if(f.part==="body") return no(); break;
      case "golem": if(f.arm>0){ if(by==="boom"){ f.arm=0; snd("secret"); for(let i=0;i<6;i++) puff(G, f.x+Math.random()*24, f.y+Math.random()*24, "#8a8a94"); say(G, ["ITS ARMOUR FALLS AWAY!"], 120); }
          else if(by==="hat" || by==="silver"){ f.arm--; f.inv=14; f.flash=8; snd("tink"); puff(G, f.x+8, f.y+8, "#8a8a94"); if(f.arm<=0){ snd("secret"); say(G, ["ITS ARMOUR CRACKS OFF!"], 120); } }
          else no(); return; } break;
      case "owl": if(!owlGlow(f)) return no(["ITS EYES ARE DARK.","WAIT FOR THEM TO SHINE."]); break;
      case "baron": if(f.ash){ if(by==="silver"){ bossDie(G, f); } else no(["ONLY SILVER WILL DO."]); return; } break; }
    f.hp-=dmg; f.inv=24; f.flash=12; snd("hit");
    if(f.k==="witch"){ f.hide=1; f.st=0; f.t2=0; puff(G, f.x, f.y, "#6a8a4a"); }
    if(f.hp<=0){ if(f.k==="baron"){ f.ash=1; f.t2=0; f.hp=0; snd("boom"); G.shake=12; say(G, ["THE BARON FALLS TO ASH...","AND THE ASH STIRS."], 150); return; } bossDie(G, f); } }
  function bossDie(G, f){ f.dead=1; snd("kill"); G.shake=14; for(let i=0;i<5;i++) fxAdd(G, {k:"pop", x:f.x+Math.random()*(f.w-12), y:f.y+Math.random()*(f.h-12), t:-i*4});
    if(f.k==="mineeel" && !f.seg) for(const q of G.foes) if(q.k==="mineeel" && q.seg){ q.dead=1; fxAdd(G, {k:"pop", x:q.x, y:q.y, t:-q.seg*5}); }
    if(f.k==="hydra" && f.part==="head" && !G.foes.some(q=>!q.dead && q.k==="hydra" && q.part==="head")) for(const q of G.foes) if(q.k==="hydra" && !q.dead){ q.dead=1; fxAdd(G, {k:"pop", x:q.x+8, y:q.y+4, t:-10}); }
    if(!G.foes.some(q=>!q.dead && q.boss)) bossDown(G); }
  function bossDown(G){ const d=G.area.d, sv=G.sv; sv.boss[d]=1; G.score+=1000*(d+1); snd("boss");
    for(const q of G.foes) if(!q.dead){ q.dead=1; fxAdd(G, {k:"pop", x:q.x, y:q.y, t:0}); }
    G.shots=G.shots.filter(s=>s.from==="p"); refreshRoom(G);
    if(d<8 && !sv.took["hc"+d]) G.picks.push({k:"hc", x:160, y:104, t:0, id:"hc"+d});
    say(G, [DUNS[d].bn+" IS BEATEN."], 150); writeSave(G); }
  function fanShot(G, f, k, n, spread){ const p=G.p, a=Math.atan2(p.y+8-(f.y+f.h/2), p.x+8-(f.x+f.w/2)); for(let i=0;i<n;i++) foeShoot(G, f, k, false, a+(i-(n-1)/2)*spread); }
  function bossStep(G, f){ const p=G.p, R=Math.random, A=[32, 32, PW-48-(f.w-16), PH-48-(f.h-16)], frac=f.hp/f.max;
    const toward=(sp, tx, ty)=>{ const dx=tx-f.x, dy=ty-f.y, d=Math.hypot(dx, dy); if(d<sp){ f.x=tx; f.y=ty; return true; } f.x+=dx/d*sp; f.y+=dy/d*sp; return false; };
    const keep=()=>{ f.x=clampN(f.x, A[0], A[2]); f.y=clampN(f.y, A[1], A[3]); };
    f.t2=(f.t2||0)+1;
    switch(f.k){
      case "burrow":
        if(f.st===0){ f.under=1; toward(frac<0.5 ? 1.1 : 0.85, p.x-8, p.y-8); keep();
          if(f.t2>(frac<0.5 ? 80 : 110)){ let ok=true; for(const q of [[2, 2], [29, 2], [2, 29], [29, 29], [16, 16]]) if(solidAt(G, f.x+q[0], f.y+q[1], "f")) ok=false;
            if(ok){ f.st=1; f.t2=0; f.under=0; G.shake=8; snd("push"); for(let i=0;i<3;i++) puff(G, f.x+i*8, f.y+18, "#8a6a44"); } } }
        else { if(f.t2===30 || f.t2===60 || (frac<0.5 && f.t2===90)) fanShot(G, f, "pebble", frac<0.5 ? 5 : 3, 0.35);
          if(f.t2>110){ f.st=0; f.t2=0; f.under=1; puff(G, f.x+8, f.y+16, "#8a6a44"); } } return;
      case "ravens": { const mates=G.foes.filter(q=>!q.dead && q.k==="ravens").length, fast=mates<2 ? 1.5 : 1;
        if(f.wait>0){ f.wait--; } f.a+=0.018*fast;
        const ox=152+Math.cos(f.a)*96, oy=96+Math.sin(f.a)*48;
        if(f.st===0){ toward(1.6*fast, ox, oy); if(!(f.wait>0) && f.t2>140/fast+R()*60){ f.st=1; f.t2=0; f.tx=p.x; f.ty=p.y; snd("toss"); } }
        else if(f.st===1){ if(toward(2.8*fast, f.tx, f.ty) || f.t2>80){ f.st=2; f.t2=0; } }
        else if(toward(1.8*fast, ox, oy) || f.t2>120){ f.st=0; f.t2=0; if(R()<0.5) fanShot(G, f, "knife", 1, 0); }
        f.dir=p.x<f.x ? 2 : 3; keep(); return; }
      case "mineeel":
        if(f.seg){ const h=f.head, tr=h.trail, i=tr.length-1-f.seg*9; if(i>=0){ f.x=tr[i][0]; f.y=tr[i][1]; } else { f.x=h.x; f.y=h.y; } return; }
        { const sp=1+(1-frac)*1.3;
          if(!(f.go>0)){ f.x=Math.round(f.x/TS)*TS; f.y=Math.round(f.y/TS)*TS; const opts=[];
            for(let k=0;k<4;k++){ if(k===(f.dir^1)) continue; const nx=f.x+DX[k]*TS, ny=f.y+DY[k]*TS; if(nx>=32 && ny>=32 && nx<=PW-48 && ny<=PH-48 && fFree(G, nx, ny)) opts.push(k); }
            if(!opts.length) f.dir^=1; else { const dx=p.x-f.x, dy=p.y-f.y, want=Math.abs(dx)>Math.abs(dy) ? (dx<0 ? 2 : 3) : (dy<0 ? 1 : 0);
              f.dir=opts.indexOf(want)>=0 && R()<0.4 ? want : opts.indexOf(f.dir)>=0 && R()<0.6 ? f.dir : opts[(R()*opts.length)|0]; }
            f.go=TS; }
          const s=Math.min(sp, f.go); f.x+=DX[f.dir]*s; f.y+=DY[f.dir]*s; f.go-=s;
          f.trail.push([f.x, f.y]); if(f.trail.length>80) f.trail.shift();
          if(f.t2%150===75) foeShoot(G, f, "pebble", true); } return;
      case "queen": f.x=144+Math.sin(f.t*0.013)*100; f.y=40+Math.sin(f.t*0.026)*16;
        if(f.t2%(frac<0.5 ? 70 : 100)===0) fanShot(G, f, "knife", frac<0.5 ? 3 : 1, 0.3);
        if(f.t2%220===0 && G.foes.filter(q=>!q.dead && q.k==="hornet").length<3) addFoe(G, "hornet", f.x+8, f.y+8, {born:12});
        return;
      case "hydra":
        if(f.part==="body") return;
        if(f.st===0){ f.x=f.bx+Math.sin(f.t*0.03+f.ph)*16; f.y=f.by+Math.cos(f.t*0.05+f.ph)*6;
          if(f.t2%130===60) foeShoot(G, f, "ice", true);
          if(f.t2>160+f.ph*30){ f.st=1; f.t2=0; f.tx=clampN(p.x, f.bx-72, f.bx+72); f.ty=clampN(p.y, f.by, f.by+90); } }
        else if(f.st===1){ if(toward(2.2, f.tx, f.ty) || f.t2>45){ f.st=2; f.t2=0; } }
        else if(toward(1.2, f.bx, f.by) || f.t2>90){ f.st=0; f.t2=0; }
        return;
      case "witch":
        if(f.hide){ if(f.t2>(frac<0.5 ? 30 : 45)){ const q=freeNear(G, p.x, p.y, 48, 150); if(q){ f.x=q[0]; f.y=q[1]; f.hide=0; f.t2=0; f.born=12; f.cast=(f.cast||0)+1; } } return; }
        f.dir=p.x<f.x ? 2 : 3;
        if(f.t2===40){ if(f.cast%3===0 && G.foes.filter(q=>!q.dead && q.k==="bogS").length<4){ addFoe(G, "bogS", f.x-16, f.y, {born:10}); addFoe(G, "bogS", f.x+16, f.y, {born:10}); }
          else for(let i=0;i<8;i++) foeShoot(G, f, "clod", false, i*Math.PI/4+(f.cast&1)*0.39); snd("fire"); }
        if(f.t2>(frac<0.5 ? 100 : 130)){ f.hide=1; f.t2=0; puff(G, f.x, f.y, "#6a8a4a"); } return;
      case "golem": { const sp=f.arm>0 ? 0.35 : 0.65, dx=p.x-8-f.x, dy=p.y-8-f.y, d=Math.hypot(dx, dy)||1;
        const okAt=(x, y)=>![[2, 2], [29, 2], [2, 29], [29, 29], [16, 2], [16, 29], [2, 16], [29, 16]].some(q=>solidAt(G, x+q[0], y+q[1], "f"));
        if(f.st===0){ if(okAt(f.x+dx/d*sp, f.y)) f.x+=dx/d*sp; if(okAt(f.x, f.y+dy/d*sp)) f.y+=dy/d*sp; keep();
          if(f.t2>(f.arm>0 ? 200 : 130)){ f.st=1; f.t2=0; } }
        else { if(f.t2===24){ foeShoot(G, f, "rock", true); G.shake=6; snd("push"); } if(f.t2>48){ f.st=0; f.t2=0; } }
        f.dir=Math.abs(dx)>Math.abs(dy) ? (dx<0 ? 2 : 3) : (dy<0 ? 1 : 0); return; }
      case "owl": { const glow=owlGlow(f);
        if(toward(glow ? 0.4 : 1.5, f.tx, f.ty) || f.t2>120){ f.t2=0; f.tx=40+R()*(PW-112); f.ty=36+R()*(PH-104); }
        if(!glow && (f.t%240===130 || f.t%240===190) && G.shots.filter(s=>s.k==="gear").length<4){ const a=Math.atan2(p.y-f.y, p.x-f.x)+(R()-0.5)*0.6;
          G.shots.push({k:"gear", x:f.x+8, y:f.y+8, vx:Math.cos(a)*1.4, vy:Math.sin(a)*1.4, from:"f", dmg:2, t:0}); snd("tink"); }
        keep(); return; }
      case "baron":
        if(f.ash){ if(f.t2>200){ f.ash=0; f.hp=Math.ceil(f.max/2); f.t2=0; snd("fire"); say(G, ["HE RISES OUT OF HIS OWN ASH!"], 120); } return; }
        if(f.fade>0){ f.fade--; if(f.fade===16){ const q=freeNear(G, p.x, p.y, 80, 220); if(q){ f.x=q[0]; f.y=q[1]-8; } } return; }
        { const dx=p.x-f.x, dy=p.y-8-f.y, d=Math.hypot(dx, dy)||1; if(d>24){ f.x+=dx/d*0.55; f.y+=dy/d*0.55; } keep(); f.dir=dx<0 ? 2 : 3; }
        if(f.t2%(frac<0.5 ? 70 : 100)===0) fanShot(G, f, "fire", frac<0.5 ? 5 : 3, 0.3);
        if(f.t2%320===300){ f.fade=32; snd("toss"); }
        return; } }

  /* ==== A FRAME ==== */
  function fxStep(G){ for(const f of G.fx) f.t++; G.fx=G.fx.filter(f=>f.t<(f.k==="pop" ? 20 : 16)); }
  function frame(G, K){ G.t++;
    if(G.mode==="title"){ G.tt++; return; }
    if(G.mode==="dead"){ G.deadT++; return; }
    if(G.mode==="end"){ G.endT++; if(G.endT>60*20) G.won=true; return; }
    if(G.mode==="sub") return;
    if(G.msg){ G.msg.n+=0.8; if(--G.msg.t<=0) G.msg=null; }
    if(G.fade){ const F=G.fade; F.t++; if(F.t===(F.n>>1)) F.fn(); if(F.t>=F.n) G.fade=null; return; }
    if(G.scroll){ if(++G.scroll.t>=G.scroll.n){ G.scroll=null; if(G.area.k==="ow") spawnOW(G); } return; }
    if(G.shake>0) G.shake--;
    const p=G.p;
    if(p.hold>0 && p.holdIt){ playerStep(G, K); if(p.hold<=0) p.holdIt=null; fxStep(G); return; }
    if(!G.grab) playerStep(G, K);
    if(G.fade || G.scroll || G.mode!=="play") return;
    stickStep(G); waveStep(G); shotsStep(G); foesStep(G); if(G.mode!=="play") return; picksStep(G); fxStep(G); roomCheck(G); }
  function newP(){ return {x:160, y:176, dir:1, atk:-1, swing:0, hp:6, inv:0, kbt:0, kbx:0, kby:0, push:0, step:0, hold:0, holdIt:null, after:null,
    gulp:0, gulpBy:null, canoe:null, hexT:0, useT:0, lastAx:"x", both:null}; }
  function newGame(){ const sv=readSave(); return {mode:"title", menu:0, confirm:0, has:!!(sv && (sv.hat || sv.score)), hsv:sv, t:0, tt:0, acc:0, score:0, over:false, won:false,
    p:newP(), sv:null, area:null, foes:[], shots:[], picks:[], fx:[], clr:{}, said:{}, aq:0, bq:0, lq:0, shake:0}; }
  function startQuest(G, fresh){
    if(fresh) try{ localStorage.removeItem(SKEY); }catch(e){}
    const sv=fresh ? freshSave() : (readSave()||freshSave()); G.sv=sv; G.score=sv.score||0; G.p=newP(); G.p.hp=sv.hp>0 ? Math.min(sv.hp, sv.mh) : Math.min(sv.mh, 6);
    if(!fresh) G.p.hp=Math.max(G.p.hp, Math.min(sv.mh, 6));
    G.mode="play"; G.clr={}; G.said={}; G.msg=null; G.fade=null; G.scroll=null; G.grab=null;
    if(!sv.hat){ G.area={k:"ow", sx:7, sy:7}; G.S=owScreen(7, 7); enterCave(G, 0, linkCell(G.S, L=>L.k==="cave" && L.id===0)); }
    else if(sv.at && sv.at.k==="dun"){ const d=sv.at.d; G.area={k:"ow", sx:DUNS[d].sx, sy:DUNS[d].sy}; enterRoom(G, d, 0, 0); }
    else goHome(G);
    writeSave(G); }
  function revive(G){ const p=G.p, sv=G.sv; p.hp=Math.min(sv.mh, 6); p.inv=60; p.hexT=0; G.mode="play"; G.grab=null; G.msg=null;
    if(G.area.k==="dun"){ G.clr={}; enterRoom(G, G.area.d, 0, 0); } else if(G.area.k==="cave") leaveCave(G); else goHome(G);
    writeSave(G); }

  /* ==== DRAWING ==== */
  const F_=(x, c, a, b, w, h)=>{ x.fillStyle=c; x.fillRect(a, b, w, h); };
  function npcImg(k){ return spr("n"+k, 16, 16, (x)=>{ const F=(c, a, b, w, h)=>F_(x, c, a, b, w, h);
    const P={granny:["#6a4a7a","#8a6a9a","#c8c8c0"], trader:["#3a6a3a","#5a8a4a","#6a4a2a"], hermit:["#6a5a44","#857254","#d8d0c0"], miner:["#5a5a64","#7a7a84","#c8a040"],
      smith:["#4a3020","#8a3a2a","#2a1a10"], herbal:["#4a7a4a","#6a9a5a","#c8a040"]}[k]||["#6a5a44","#857254","#d8d0c0"];
    F(P[0], 3, 8, 10, 7); F(P[1], 4, 8, 8, 2); F("#2a1a10", 3, 15, 10, 1); F(P[1], 2, 9, 2, 4); F(P[1], 12, 9, 2, 4); F("#e0b890", 2, 13, 2, 1); F("#e0b890", 12, 13, 2, 1);
    disc(x, "#e0b890", 8, 5, 3.6); F("#2a1a10", 6, 5, 1, 1); F("#2a1a10", 9, 5, 1, 1);
    if(k==="granny"){ F(P[2], 4, 1, 8, 3); disc(x, P[2], 8, 1.5, 2.2); F(P[1], 3, 8, 10, 3); }
    else if(k==="trader"){ F(P[2], 2, 2, 12, 1); F(P[2], 5, 0, 6, 2); }
    else if(k==="hermit"){ F(P[1], 4, 1, 8, 3); F(P[1], 3, 3, 2, 5); F(P[1], 11, 3, 2, 5); F(P[2], 6, 7, 4, 4); }
    else if(k==="miner"){ F(P[2], 4, 1, 8, 3); F("#fff0a0", 7, 1, 2, 2); }
    else if(k==="smith"){ F(P[2], 5, 1, 6, 2); F(P[2], 6, 7, 4, 2); F("#6a5a4a", 5, 10, 6, 5); }
    else if(k==="herbal"){ F(P[2], 4, 1, 8, 3); F(P[2], 3, 3, 2, 3); } }); }
  function torchArt(x, X, Y, t){ F_(x, "#4a4a4a", X+6, Y+10, 4, 6); F_(x, "#6a6a6a", X+5, Y+9, 6, 2); const f=((t*9)|0)%3;
    disc(x, "#c83a1a", X+8, Y+6, 4.4+f*0.4); disc(x, "#f08a2a", X+8, Y+7, 3+(f&1)*0.5); disc(x, "#ffe080", X+8, Y+8, 1.6); }
  function wrenAt(x, G, px, py, walk){ const p=G.p;
    if(p.gulp>0) return;
    if(p.inv>0 && (G.t&2) && !p.hold) return;
    if(p.canoe){ const hz=p.canoe.k>1; x.fillStyle="#6a3a14"; x.beginPath(); if(hz) x.ellipse(px+8, py+12, 13, 5, 0, 0, Math.PI*2); else x.ellipse(px+8, py+10, 5, 13, 0, 0, Math.PI*2); x.fill();
      x.fillStyle="#a86a34"; x.beginPath(); if(hz) x.ellipse(px+8, py+11, 11, 3, 0, 0, Math.PI*2); else x.ellipse(px+8, py+10, 3, 11, 0, 0, Math.PI*2); x.fill(); }
    if(!p.canoe && !G.scroll){ const c=Math.floor((px+8)/TS), r=Math.floor((py+12)/TS), t=G.g[c+r*NC];                 // (the plank, laid over a ditch she is crossing)
      if(c>=0 && r>=0 && c<NC && r<NR && t===(G.area.k==="ow" ? OT.WATER : RT.WATER)){ const v=p.dir<2; F_(x, "#5a3e22", v ? c*TS+2 : c*TS-3, v ? r*TS-3 : r*TS+3, v ? 12 : 22, v ? 22 : 11); F_(x, "#9a7448", v ? c*TS+3 : c*TS-2, v ? r*TS-2 : r*TS+4, v ? 10 : 20, v ? 20 : 9); } }
    if(p.hold>0 && p.holdIt){ x.drawImage(wrenImg(0, 0, true), px, py); F_(x, WR.skin, px+3, py+5, 2, 4); F_(x, WR.skin, px+11, py+5, 2, 4);
      const ic=icon(p.holdIt);
      if(p.holdIt==="ember"){ x.globalAlpha=0.35+0.2*Math.sin(G.t*0.2); disc(x, "#ff9a2a", px+8, py-6, 12); x.globalAlpha=1; }
      x.drawImage(ic, px, py-14); return; }
    const fr=p.atk>=0 ? 0 : walk ? ((p.step>>3)&1) : 0;
    if(p.atk>=0 && p.dir===1) hatchetSwing(x, G, px, py);
    x.drawImage(wrenImg(p.dir, fr, p.atk>=0 || p.useT>0), px, py);
    if(p.atk>=0 && p.dir!==1) hatchetSwing(x, G, px, py);
    if(p.hexT>0 && (G.t&4)){ F_(x, "#c87af0", px+((G.t*3)%14), py+((G.t*7)%12), 2, 2); F_(x, "#e8b8ff", px+((G.t*5+7)%14), py+((G.t*11+3)%12), 1, 1); } }
  function hatchetSwing(x, G, px, py){ const p=G.p, s=clampN((p.atk-1)/9, 0, 1), a0=[Math.PI, 0, -Math.PI/2, Math.PI/2][p.dir], sg=p.dir===2 ? -1 : 1;
    x.save(); x.translate(px+8+DX[p.dir]*3, py+10+DY[p.dir]*2); x.rotate(a0-sg*1.5+sg*2.1*s); if(sg<0) x.scale(-1, 1); hatchetArt(x, Math.max(1, G.sv.hat)); x.restore(); }
  function cloud(x, X, Y, n, of){ const u=1-n/(of||24); x.globalAlpha=Math.max(0, 1-u);
    disc(x, "#e8e4d8", X+8, Y+8, 2+u*6); disc(x, "#d8d4c8", X+3+u*2, Y+5, 1+u*3); disc(x, "#d8d4c8", X+13-u*2, Y+11, 1+u*3); x.globalAlpha=1; }
  function drawFoe(x, G, f){
    if(f.boss){ drawBoss(x, G, f); return; }
    if(f.hide){ if(f.k==="eel" && f.wt<40 && f.wt>0 && (G.t&8)){ x.strokeStyle="rgba(200,230,255,0.6)"; x.beginPath(); x.ellipse(f.x+8, f.y+10, 6, 3, 0, 0, Math.PI*2); x.stroke(); } return; }
    if(f.born>0 && f.k!=="mage" && f.k!=="grab" && f.k!=="eel"){ cloud(x, f.x, f.y, f.born); return; }
    if(f.inv>0 && (G.t&2)) return;
    const fr=(f.t>>3)&1;
    if(f.k==="hex"){ const g=x.createRadialGradient(f.x+8, f.y+8, 1, f.x+8, f.y+8, 8); g.addColorStop(0, "rgba(240,200,255,1)"); g.addColorStop(0.5, "rgba(170,90,220,0.8)"); g.addColorStop(1, "rgba(120,40,180,0)");
      x.fillStyle=g; x.fillRect(f.x, f.y, 16, 16); F_(x, "#fff0ff", f.x+7+fr, f.y+7, 2, 2); return; }
    if(f.k==="mole" && f.under){ x.fillStyle="#5a3e22"; x.beginPath(); x.ellipse(f.x+8, f.y+12, 7, 4, 0, 0, Math.PI*2); x.fill(); x.fillStyle="#7a5a34"; x.beginPath(); x.ellipse(f.x+8, f.y+11, 5, 3, 0, 0, Math.PI*2); x.fill();
      F_(x, "#9a7a54", f.x+3+((f.t>>2)%10), f.y+9, 1, 1); return; }
    let a=1; if(f.k==="ghost" && f.under) a=0.25; if((f.k==="mage" || f.k==="grab" || f.k==="eel") && f.born>0) a=1-f.born/20;
    x.globalAlpha=clampN(a, 0, 1);
    if(f.z){ x.fillStyle="rgba(0,0,0,0.3)"; x.beginPath(); x.ellipse(f.x+8, f.y+14, 6, 2, 0, 0, Math.PI*2); x.fill(); }
    if(f.k==="grab" && f.born>0){ x.save(); x.beginPath(); x.rect(f.x, f.y, 16, 16); x.clip(); x.drawImage(foeImg(f.k, fr, f.dir), f.x, f.y+f.born*0.6); x.restore(); }
    else x.drawImage(foeImg(f.k, f.k==="saw" ? (G.t>>1)&1 : fr, f.dir), f.x, f.y-(f.z||0));
    x.globalAlpha=1;
    if(f.stun>0){ const a2=G.t*0.2; for(let i=0;i<3;i++) F_(x, "#f0e070", f.x+8+Math.cos(a2+i*2.1)*6, f.y-2+Math.sin(a2+i*2.1)*2, 2, 2); } }
  function drawBoss(x, G, f){ const t=G.t, cx=f.x+f.w/2, cy=f.y+f.h/2, fr=(t>>3)&1, E=(c, X, Y, rx, ry)=>{ x.fillStyle=c; x.beginPath(); x.ellipse(X, Y, rx, ry, 0, 0, Math.PI*2); x.fill(); };
    if(f.born>0){ cloud(x, f.x+f.w/2-8, f.y+f.h/2-8, f.born, 30); if(f.k!=="hydra") return; }
    if(f.inv>0 && (t&2) && !f.under) return;
    switch(f.k){
      case "burrow":
        if(f.under){ E("#4a321c", cx, f.y+24, 15, 8); E("#7a5a34", cx, f.y+22, 12, 6); for(let i=0;i<5;i++) F_(x, "#a88a5a", cx-10+((i*7+(t>>2))%20), f.y+18+(i&1)*4, 2, 2); return; }
        E("#3a2414", cx, f.y+20, 15, 12); E("#6a4a30", cx, f.y+18, 13, 11); E("#a8865a", cx, f.y+22, 8, 7);
        F_(x, "#e8c040", cx-7, f.y+2, 14, 4); for(let i=0;i<3;i++) F_(x, "#e8c040", cx-7+i*6, f.y-1, 2, 3); F_(x, "#c83a2a", cx-1, f.y+3, 2, 2);
        E("#d88a8a", cx, f.y+15, 3, 2.4); F_(x, "#1a1a1a", cx-6, f.y+10, 2, 2); F_(x, "#1a1a1a", cx+4, f.y+10, 2, 2);
        for(const s of [-1, 1]) for(let i=0;i<3;i++) F_(x, "#e8e0c8", cx+s*(12+fr)-1+i*s*2, f.y+22+i, 2, 4); return;
      case "ravens": { const s=f.dir===2 ? -1 : 1; E("rgba(0,0,0,0.25)", cx, f.y+20, 7, 2);
        x.fillStyle="#1a1a24"; x.beginPath(); x.moveTo(cx-4, cy); x.lineTo(cx-14, cy+(fr ? -9 : 5)); x.lineTo(cx-2, cy+3); x.moveTo(cx+4, cy); x.lineTo(cx+14, cy+(fr ? -9 : 5)); x.lineTo(cx+2, cy+3); x.fill();
        E("#22222e", cx, cy+1, 6, 5); E("#2a2a38", cx+s*5, cy-3, 4, 4); x.fillStyle="#e8b020"; x.beginPath(); x.moveTo(cx+s*8, cy-4); x.lineTo(cx+s*13, cy-2); x.lineTo(cx+s*8, cy-1); x.fill();
        F_(x, "#e83a2a", cx+s*6-1, cy-5, 2, 2); F_(x, "#1a1a24", cx-s*7-2, cy+3, 4, 3); return; }
      case "mineeel":
        if(f.seg){ E("#3a3a44", cx, cy+1, 8, 7); E("#6a6a74", cx, cy, 7, 6); F_(x, "#9a9aa4", cx-7, cy-1, 14, 2); F_(x, "#c8c8d0", cx-4, cy-4, 2, 2); F_(x, "#c8c8d0", cx+3, cy-4, 2, 2); return; }
        E("#1a3a30", cx, cy+1, 9, 8); E("#2a6a52", cx, cy, 8, 7); E("#c8a040", cx+DX[f.dir]*4, cy+DY[f.dir]*4, 4, 3);
        F_(x, "#ff4a1a", cx-4+DX[f.dir]*2, cy-3+DY[f.dir]*2, 2, 2); F_(x, "#ff4a1a", cx+2+DX[f.dir]*2, cy-3+DY[f.dir]*2, 2, 2); return;
      case "queen": E("rgba(0,0,0,0.25)", cx, f.y+46, 12, 3);
        x.fillStyle="rgba(220,235,245,0.55)"; E("rgba(220,235,245,0.55)", cx-10, f.y+4+fr*2, 9, 5); E("rgba(220,235,245,0.55)", cx+10, f.y+4+fr*2, 9, 5);
        E("#2a1a0a", cx, f.y+17, 8, 8); E("#e8a820", cx, f.y+16, 7, 7); F_(x, "#2a1a0a", cx-7, f.y+14, 14, 2); F_(x, "#2a1a0a", cx-6, f.y+19, 12, 2);
        E("#c88a18", cx, f.y+7, 6, 4); E("#3a2a10", cx, f.y+2, 4, 3.4); F_(x, "#f0d040", cx-4, f.y-3, 8, 2); F_(x, "#f0d040", cx-4, f.y-5, 2, 2); F_(x, "#f0d040", cx+2, f.y-5, 2, 2);
        F_(x, "#e83a2a", cx-3, f.y+1, 2, 2); F_(x, "#e83a2a", cx+1, f.y+1, 2, 2); F_(x, "#2a1a0a", cx-1, f.y+24, 2, 4); return;
      case "hydra":
        if(f.part==="body"){ for(const h of G.foes) if(h.k==="hydra" && h.part==="head" && !h.dead){ for(let i=1;i<=5;i++){ const u=i/6; E("#3a6a8a", cx+(h.x+8-cx)*u, f.y+18+(h.y+8-f.y-18)*u, 4, 4); E("#5a8ab0", cx+(h.x+8-cx)*u, f.y+17+(h.y+8-f.y-18)*u, 3, 3); } }
          E("#2a4a66", cx, f.y+16, 18, 11); E("#6a9ab8", cx, f.y+14, 16, 9); for(let i=0;i<5;i++){ x.fillStyle="#d0ecf8"; x.beginPath(); x.moveTo(cx-12+i*6, f.y+8); x.lineTo(cx-10+i*6, f.y+1); x.lineTo(cx-8+i*6, f.y+8); x.fill(); } return; }
        E("#2a4a66", cx, cy+1, 8, 7); E("#4a7aa8", cx, cy, 7, 6); x.fillStyle="#d0ecf8"; x.beginPath(); x.moveTo(cx-5, cy-4); x.lineTo(cx, cy-11); x.lineTo(cx+5, cy-4); x.fill();
        F_(x, "#e83a2a", cx-4, cy-2, 2, 2); F_(x, "#e83a2a", cx+2, cy-2, 2, 2); F_(x, f.st===1 ? "#1a0a10" : "#2a4a66", cx-3, cy+3, 6, f.st===1 ? 3 : 1); return;
      case "witch": { if(f.hide) return; const a=f.born>0 ? 1-f.born/12 : 1; x.globalAlpha=a; const s=f.dir===2 ? -1 : 1;
        if(f.t2>25 && f.t2<45){ x.globalAlpha=a*0.4; disc(x, "#a8f070", cx, cy, 12); x.globalAlpha=a; }
        x.fillStyle="#2a4a1a"; x.beginPath(); x.moveTo(cx, f.y+3); x.lineTo(cx+8, f.y+16); x.lineTo(cx-8, f.y+16); x.fill(); E("#a8c870", cx, f.y+4, 3.6, 3.6);
        x.fillStyle="#1a1a14"; x.beginPath(); x.moveTo(cx-7, f.y+2); x.lineTo(cx+7, f.y+2); x.lineTo(cx+s*3, f.y-10); x.fill();
        F_(x, "#e8e040", cx-2, f.y+3, 1, 1); F_(x, "#e8e040", cx+1, f.y+3, 1, 1); F_(x, "#6a4a2a", cx+s*9, f.y-2, 1, 18); disc(x, (t>>2)&1 ? "#c8ff8a" : "#8ad04a", cx+s*9.5, f.y-3, 2.2); x.globalAlpha=1; return; }
      case "golem":
        E("rgba(0,0,0,0.3)", cx, f.y+31, 15, 3);
        F_(x, "#4a3e32", f.x+1, f.y+3, 30, 28); F_(x, "#7a6a5a", f.x+2, f.y+3, 28, 26); F_(x, "#9a8a76", f.x+3, f.y+4, 26, 4); F_(x, "#5a7a3a", f.x+4, f.y+8, 6, 3); F_(x, "#5a7a3a", f.x+20, f.y+20, 7, 3);
        F_(x, "#3a2e24", f.x+6+fr, f.y+28, 7, 4); F_(x, "#3a2e24", f.x+19-fr, f.y+28, 7, 4);
        F_(x, "#2a2218", f.x+8, f.y+10, 16, 6); F_(x, f.st===1 ? "#ff6a2a" : "#ffb040", f.x+10, f.y+12, 4, 2); F_(x, f.st===1 ? "#ff6a2a" : "#ffb040", f.x+18, f.y+12, 4, 2);
        if(f.arm>0){ const pl=[[2, 18, 12, 9], [18, 18, 12, 9], [3, 4, 9, 5], [20, 4, 9, 5], [10, 20, 12, 8], [12, 2, 8, 4]];
          for(let i=0;i<Math.min(6, f.arm);i++){ const q=pl[i]; F_(x, "#5a5a64", f.x+q[0], f.y+q[1], q[2], q[3]); F_(x, "#8a8a94", f.x+q[0], f.y+q[1], q[2], 1); F_(x, "#c8c8d0", f.x+q[0]+1, f.y+q[1]+2, 1, 1); F_(x, "#c8c8d0", f.x+q[0]+q[2]-2, f.y+q[1]+2, 1, 1); } }
        return;
      case "owl": { const glow=owlGlow(f);
        E("rgba(0,0,0,0.25)", cx, f.y+40, 10, 3);
        x.fillStyle="#7a5a1e"; x.beginPath(); x.moveTo(cx-10, cy); x.lineTo(cx-18, cy+(fr ? -6 : 8)); x.lineTo(cx-8, cy+10); x.moveTo(cx+10, cy); x.lineTo(cx+18, cy+(fr ? -6 : 8)); x.lineTo(cx+8, cy+10); x.fill();
        E("#6a4a14", cx, cy+2, 13, 14); E("#b08a3a", cx, cy+1, 12, 13); E("#8a6a24", cx, cy+8, 7, 6);
        x.strokeStyle="#5a4010"; x.lineWidth=1; x.beginPath(); x.arc(cx, cy+8, 4, 0, Math.PI*2); x.stroke(); F_(x, "#5a4010", cx-0.5, cy+3, 1, 10);
        x.fillStyle="#6a4a14"; x.beginPath(); x.moveTo(cx-11, f.y+2); x.lineTo(cx-7, f.y-5); x.lineTo(cx-4, f.y+2); x.moveTo(cx+11, f.y+2); x.lineTo(cx+7, f.y-5); x.lineTo(cx+4, f.y+2); x.fill();
        for(const s of [-1, 1]){ disc(x, "#3a2a10", cx+s*5, cy-4, 5); if(glow){ x.globalAlpha=0.35; disc(x, "#fff070", cx+s*5, cy-4, 8); x.globalAlpha=1; } disc(x, glow ? "#fff070" : "#5a4a20", cx+s*5, cy-4, 3.4); disc(x, "#1a1208", cx+s*5, cy-4, 1.4); }
        x.fillStyle="#d8a830"; x.beginPath(); x.moveTo(cx-2, cy); x.lineTo(cx+2, cy); x.lineTo(cx, cy+4); x.fill(); return; }
      case "baron": {
        if(f.ash){ E("#3a3632", cx, f.y+20, 11, 5); E("#6a625a", cx, f.y+19, 9, 4); for(let i=0;i<4;i++) if(((t>>3)+i)&1) F_(x, "#ff8a2a", cx-7+i*4, f.y+17+(i&1)*2, 2, 1); return; }
        const a=f.fade>0 ? Math.abs(f.fade-16)/16 : 1; x.globalAlpha=a; const s=f.dir===2 ? -1 : 1;
        for(let i=0;i<5;i++){ const fl=((t>>2)+i*3)%4; x.fillStyle=i&1 ? "#ff8a2a" : "#e8401a"; x.beginPath(); x.moveTo(cx-10+i*5, f.y+24); x.lineTo(cx-8+i*5, f.y+12-fl*2); x.lineTo(cx-6+i*5, f.y+24); x.fill(); }
        F_(x, "#141418", cx-6, f.y+8, 12, 15); F_(x, "#2a2a32", cx-5, f.y+8, 10, 2); F_(x, "#8a1a10", cx-1, f.y+10, 2, 6);
        E("#d8c8b8", cx, f.y+5, 4, 4); F_(x, "#ff3a1a", cx-2+s, f.y+4, 1, 1); F_(x, "#ff3a1a", cx+1+s, f.y+4, 1, 1);
        F_(x, "#101012", cx-5, f.y, 10, 2); F_(x, "#101012", cx-3, f.y-7, 6, 7); F_(x, "#8a1a10", cx-3, f.y-2, 6, 1);
        F_(x, "#6a4a2a", cx+s*8, f.y+8, 1, 15); disc(x, "#e8c040", cx+s*8.5, f.y+8, 1.6);
        F_(x, "#141418", cx-5, f.y+22, 3, 2); F_(x, "#141418", cx+2, f.y+22, 3, 2); x.globalAlpha=1; return; } } }
  function drawShot(x, G, s){ const t=G.t, X=s.x, Y=s.y;
    switch(s.k){
      case "pebble": disc(x, "#4a4a44", X+4, Y+4, 3.2); disc(x, "#9a9a8e", X+3.5, Y+3.5, 2); break;
      case "knife": { x.save(); x.translate(X+4, Y+4); x.rotate(Math.atan2(s.vy, s.vx)); F_(x, "#c8c8d0", -4, -1, 7, 2); F_(x, "#5a3a1e", -6, -1, 2, 2); x.restore(); break; }
      case "fire": disc(x, "#c83a1a", X+4, Y+4, 4+((t>>1)&1)); disc(x, "#ff9a2a", X+4, Y+4, 2.8); disc(x, "#ffe080", X+4, Y+4, 1.4); break;
      case "bone": { x.save(); x.translate(X+4, Y+4); x.rotate(s.t*0.3); F_(x, "#e8e0c8", -4, -1, 8, 2); F_(x, "#e8e0c8", -5, -2, 2, 4); F_(x, "#e8e0c8", 3, -2, 2, 4); x.restore(); break; }
      case "ice": x.fillStyle="#d0ecf8"; x.beginPath(); x.moveTo(X+4, Y); x.lineTo(X+8, Y+4); x.lineTo(X+4, Y+8); x.lineTo(X, Y+4); x.fill(); F_(x, "#ffffff", X+3, Y+3, 2, 2); break;
      case "clod": disc(x, "#3a4a22", X+4, Y+4, 3.6); disc(x, "#6a8a3a", X+3.5, Y+3.5, 2.2); break;
      case "rock": disc(x, "#3a3028", X+8, Y+9, 7.4); disc(x, "#7a6a5a", X+8, Y+8, 6.6); F_(x, "#a89a86", X+4, Y+4, 4, 2); break;
      case "gear": { x.save(); x.translate(X+8, Y+8); x.rotate(s.t*0.2); x.fillStyle="#8a6a24"; for(let i=0;i<8;i++){ x.rotate(Math.PI/4); x.fillRect(-1.5, -8, 3, 4); } disc(x, "#b08a3a", 0, 0, 5.4); disc(x, "#3a2a10", 0, 0, 1.8); x.restore(); break; }
      case "stone": disc(x, "#3a3a34", X+4, Y+4, 2.8); disc(x, "#8a8a80", X+3.6, Y+3.6, 1.6); break;
      case "flame": { const u=s.t>40 ? 1-(s.t-40)/20 : 1, f=(t>>1)&1; x.globalAlpha=Math.max(0, u);
        x.fillStyle="#c83a1a"; x.beginPath(); x.moveTo(X+2, Y+15); x.quadraticCurveTo(X+1, Y+6, X+8-f, Y); x.quadraticCurveTo(X+15, Y+7, X+14, Y+15); x.fill();
        x.fillStyle="#ff9a2a"; x.beginPath(); x.moveTo(X+4, Y+15); x.quadraticCurveTo(X+4, Y+8, X+8+f, Y+4); x.quadraticCurveTo(X+12, Y+9, X+12, Y+15); x.fill(); disc(x, "#ffe080", X+8, Y+12, 2.4); x.globalAlpha=1; break; }
      case "cracker": x.drawImage(icon("cr"), X-4, Y-4); if((s.t>36 && (t&2)) || (t&4)) F_(x, "#fff0a0", X+4+((t>>1)&1), Y-4, 2, 2); break;
      case "blast": { const u=s.t/18; x.globalAlpha=1-u*0.7; disc(x, "#c83a1a", X+24, Y+24, 10+u*16); disc(x, "#ff9a2a", X+24, Y+24, 7+u*12); disc(x, "#fff0a0", X+24, Y+24, 4+u*6); x.globalAlpha=1; break; }
    } }
  function drawPick(x, G, q){ if(q.wait) return; if(q.life && q.t>q.life-120 && (G.t&4)) return;
    const bob=(q.k==="ember" || q.k==="hc" || q.k==="kiln") ? Math.sin(G.t*0.08)*2 : 0;
    if(q.k==="kiln"){ const g=x.createRadialGradient(q.x+8, q.y+8, 2, q.x+8, q.y+8, 22); g.addColorStop(0, "rgba(255,240,160,0.9)"); g.addColorStop(1, "rgba(255,120,20,0)"); x.fillStyle=g; x.fillRect(q.x-16, q.y-16, 48, 48);
      disc(x, "#5a4a3a", q.x+8, q.y+9+bob, 9); disc(x, "#8a7a64", q.x+8, q.y+8+bob, 8); x.drawImage(icon("ember"), q.x, q.y+bob); return; }
    if(q.k==="ember"){ x.globalAlpha=0.3+0.15*Math.sin(G.t*0.15); disc(x, "#ff9a2a", q.x+8, q.y+8+bob, 12); x.globalAlpha=1; }
    x.drawImage(icon(q.k), q.x, q.y+bob);
    if(q.price){ _cbFont(x, 9); x.textAlign="center"; x.textBaseline="top"; x.fillStyle="#e8d8b0"; x.fillText(String(q.price), q.x+8, q.y+20); } }
  function drawPlay(x, G){ const t=G.t, p=G.p;
    x.drawImage(bgNow(G), 0, 0);
    if(G.area.k==="cave"){ torchArt(x, 112, 64, t/60); torchArt(x, 208, 64, t/60+0.3); }
    if(G.npc) x.drawImage(npcImg(G.npc.k), G.npc.x, G.npc.y);
    for(const q of G.picks) drawPick(x, G, q);
    for(const f of G.foes) drawFoe(x, G, f);
    if(G.stick){ const s=G.stick; x.save(); x.translate(s.x+4, s.y+4); x.rotate(s.t*0.55); x.drawImage(icon("stick"), -8, -8); x.restore(); }
    if(G.wave){ const w=G.wave; x.save(); x.translate(w.x+8, w.y+8); x.rotate([Math.PI, 0, -Math.PI/2, Math.PI/2][w.k]); x.globalAlpha=0.55+0.3*((t>>1)&1);
      x.fillStyle="#c8dcf8"; x.beginPath(); x.moveTo(-7, 3); x.quadraticCurveTo(0, -9, 7, 3); x.quadraticCurveTo(0, -3, -7, 3); x.fill(); x.globalAlpha=1; x.restore(); }
    for(const s of G.shots) if(s.from==="p") drawShot(x, G, s);
    wrenAt(x, G, p.x, p.y, true);
    for(const s of G.shots) if(s.from!=="p") drawShot(x, G, s);
    for(const f of G.fx){ if(f.t<0) continue; const u=f.t/(f.k==="pop" ? 20 : 16);
      if(f.k==="pop"){ for(let i=0;i<6;i++){ const a=i*Math.PI/3+0.3; F_(x, i&1 ? "#f0e0a0" : "#e86a3a", f.x+8+Math.cos(a)*u*12-1, f.y+8+Math.sin(a)*u*12-1, 3-u*2, 3-u*2); } }
      else { x.globalAlpha=1-u; disc(x, f.col, f.x+8, f.y+8-u*4, 3+u*5); x.globalAlpha=1; } }
    if(G.grab){ x.globalAlpha=Math.min(1, G.grab.t/30)*0.5; F_(x, "#000", 0, 0, PW, PH); x.globalAlpha=1; }
    if(G.area.k==="dun" && G.R.dark && !G.lit){ const g=x.createRadialGradient(p.x+8, p.y+10, 18, p.x+8, p.y+10, 66);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.93)"); x.fillStyle=g; x.fillRect(0, 0, PW, PH); }
    if(G.area.k==="dun" && G.R.boss && !G.sv.boss[G.area.d]){ let cur=0, mx=0; for(const f of G.foes) if(f.boss && f.max<99){ cur+=Math.max(0, f.hp); mx+=f.max; }
      if(mx>0){ G.bmax=Math.max(G.bmax||0, mx); _cbFont(x, 9); x.textAlign="center"; x.textBaseline="top"; x.fillStyle="#e8d8b0"; x.fillText(DUNS[G.area.d].bn, PW/2, 4);
        F_(x, "#1a0a08", 98, 16, 140, 6); F_(x, "#c83a2a", 99, 17, 138*cur/G.bmax, 4); F_(x, "#f08a6a", 99, 17, 138*cur/G.bmax, 1); } } }
  function drawScroll(x, G){ const s=G.scroll, u=s.t/s.n, ox=DX[s.k]*PW, oy=DY[s.k]*PH;
    x.drawImage(s.a, -ox*u, -oy*u); x.drawImage(s.b, ox*(1-u), oy*(1-u));
    const ax=s.from.x-ox*u, ay=s.from.y-oy*u, bx=s.to.x+ox*(1-u), by=s.to.y+oy*(1-u); G.p.step+=1;
    wrenAt(x, G, ax+(bx-ax)*u, ay+(by-ay)*u, true); }
  function hudName(G){ const a=G.area; if(!a) return ""; if(a.k==="dun") return a.d===8 ? "THE FURNACE" : "BARROW "+(a.d+1);
    if(a.k==="cave") return a.id===0 ? "HOME" : "A CAVE"; return BIO[REG[a.sy][a.sx]].n; }
  function heartPic(k){ return spr("hrt"+k, 8, 8, (x)=>{ const rows=[" ## ## ","#######","#######"," ##### ","  ###  ","   #   "];
    for(let r=0;r<6;r++) for(let c=0;c<7;c++){ if(rows[r][c]!=="#") continue; F_(x, k===2 || (k===1 && c<4) ? "#d83a3a" : "#3a2420", c, r+1, 1, 1); }
    if(k>0) F_(x, "#f8a090", 1, 2, 1, 1); }); }
  function drawHud(x, G, t){ const sv=G.sv, p=G.p;
    F_(x, "#0c0a08", 0, 0, W, HUDH); F_(x, "#3a2a1a", 0, HUDH-2, W, 2);
    // the little map
    const mx=8, my=8; F_(x, "#2a241c", mx, my, 64, 32);
    if(G.area.k==="dun"){ const D=G.D, d=D.d, vis=sv.dvis[d]||{};
      for(const r of D.rooms){ if(!vis[r.i] && !sv.maps[d]) continue; F_(x, vis[r.i] ? "#9a8a64" : "#4e4434", mx+r.x*8+1, my+r.y*4+1, 6, 2); }
      if(sv.lodes[d] && !sv.boss[d] && (t*2|0)%2) F_(x, "#e84a3a", mx+D.rooms[D.boss].x*8+3, my+D.rooms[D.boss].y*4+1, 2, 2);
      if((t*3|0)%2) F_(x, "#7ad84a", mx+G.R.x*8+2, my+G.R.y*4+1, 4, 2); }
    else { for(let sy=0;sy<OWH;sy++) for(let sx=0;sx<OWW;sx++) if(sv.vis[sx+sy*OWW]) F_(x, OPAL[REG[sy][sx]].g, mx+sx*4, my+sy*4, 4, 4);
      for(let d=0;d<9;d++) if(sv.dvis[d]) F_(x, sv.boss[d] ? "#6a6a6a" : "#ff8a2a", mx+DUNS[d].sx*4+1, my+DUNS[d].sy*4+1, 2, 2);
      if((t*3|0)%2){ x.strokeStyle="#f0e8b0"; x.lineWidth=1; x.strokeRect(mx+G.area.sx*4+0.5, my+G.area.sy*4+0.5, 3, 3); } }
    _cbFont(x, 8); x.textAlign="left"; x.textBaseline="top"; x.fillStyle="#b8a888"; x.fillText(hudName(G), mx, my+36);
    // what is in hand
    const cnt=(k, n, y)=>{ x.drawImage(icon(k), 80, y-3, 12, 12); _cbFont(x, 10); x.fillStyle="#e8dcc0"; x.fillText("×"+n, 93, y-1); };
    cnt("c1", sv.coins, 9); cnt("key", sv.keys, 23); if(sv.it.crackers) cnt("cr", sv.cr+"/"+sv.crMax, 37);
    const box=(X, lab, ic, extra)=>{ F_(x, "#5a4228", X, 14, 24, 30); F_(x, "#0c0a08", X+2, 16, 20, 26); _cbFont(x, 8); x.textAlign="center"; x.fillStyle="#c8a868"; x.fillText(lab, X+12, 5);
      if(ic) x.drawImage(icon(ic), X+4, 21); if(extra){ x.fillStyle="#e8dcc0"; x.fillText(extra, X+12, 36); } x.textAlign="left"; };
    box(140, "K", sv.b && hasB(G, sv.b) ? sv.b : null, sv.b==="tonic" ? "×"+(sv.it.tonic||0) : sv.b==="crackers" ? String(sv.cr) : "");
    box(168, "J", sv.hat ? (sv.hat===3 ? "silver" : sv.hat===2 ? "steel" : "hatchet") : null, p.hexT>0 ? "HEX" : "");
    // life
    _cbFont(x, 8); x.fillStyle="#d84a3a"; x.textAlign="left"; x.fillText("- LIFE -", 206, 5);
    const n=sv.mh>>1; for(let i=0;i<n;i++){ const v=p.hp-i*2; x.drawImage(heartPic(v>=2 ? 2 : v===1 ? 1 : 0), 200+(i%8)*9, 18+(i>>3)*9); }
    // the embers home
    for(let d=0;d<8;d++){ const X=280+(d%4)*13, Y=14+(d>>2)*15; F_(x, "#1e1610", X, Y, 11, 11); if(sv.emb[d]) x.drawImage(icon("ember"), X-1, Y-1, 13, 13); }
    _cbFont(x, 8); x.fillStyle="#c8a868"; x.textAlign="left"; x.fillText("EMBERS", 282, 5); }
  function drawMsg(x, G){ const m=G.msg, L=m.lines, lh=12, h=L.length*lh+10; let top=G.p.y>PH/2 ? HUDH+34 : HUDH+PH-h-30; if(G.area.k==="cave") top=HUDH+82;
    x.fillStyle="rgba(10,8,6,0.88)"; x.fillRect(14, top, W-28, h); x.strokeStyle="#8a6a3a"; x.lineWidth=1; x.strokeRect(14.5, top+0.5, W-29, h-1);
    _cbFont(x, 10); x.textAlign="left"; x.textBaseline="top"; x.fillStyle="#ecdcc0";
    let n=Math.floor(m.n); for(let i=0;i<L.length;i++){ const s=L[i], w=x.measureText(s).width; x.fillText(s.slice(0, Math.max(0, n)), Math.round(W/2-w/2), top+6+i*lh); n-=s.length; } }
  function drawSub(x, G, t){ const sv=G.sv;
    x.fillStyle="rgba(8,6,4,0.94)"; x.fillRect(0, 0, W, H); F_(x, "#5a4228", 6, 6, W-12, 1); F_(x, "#5a4228", 6, H-7, W-12, 1);
    _cbFont(x, 12); x.textAlign="center"; x.textBaseline="top"; x.fillStyle="#e8c070"; x.fillText("THE SATCHEL", W/2, 12);
    _cbFont(x, 8); x.fillStyle="#b8a888"; x.textAlign="left"; x.fillText("K ITEM", 18, 32);
    BITEMS.forEach((k, j)=>{ const X=18+j*28, own=hasB(G, k); F_(x, sv.b===k && own ? "#e8c070" : "#3a2e20", X, 42, 22, 22); F_(x, "#120e0a", X+2, 44, 18, 18); if(own) x.drawImage(icon(k), X+3, 45); });
    x.fillText("TREASURES", 168, 32); let j=0;
    const tr=(k, on)=>{ const X=168+(j%6)*26, Y=42+((j/6)|0)*24; j++; F_(x, "#2a2218", X, Y, 22, 22); if(on) x.drawImage(icon(k), X+3, Y+3); };
    tr(sv.hat===3 ? "silver" : sv.hat===2 ? "steel" : "hatchet", sv.hat>0); tr("canoe", sv.it.canoe); tr("plank", sv.it.plank); tr("gloves", sv.it.gloves); tr(sv.buck>=2 ? "buck2" : "buck", 1); tr("sat", sv.crMax>8);
    x.fillStyle="#b8a888"; x.fillText("EMBERS", 18, 70);
    for(let d=0;d<8;d++){ const X=18+d*18; F_(x, "#1e1610", X, 80, 15, 15); if(sv.emb[d]) x.drawImage(icon("ember"), X, 80, 15, 15); else { x.fillStyle="#5a4a38"; x.textAlign="center"; x.fillText(String(d+1), X+7.5, 84); x.textAlign="left"; } }
    // the map
    const top=104; x.fillStyle="#b8a888";
    if(G.area.k==="dun"){ const D=G.D, d=D.d, vis=sv.dvis[d]||{}; x.fillText((d===8 ? "THE FURNACE" : DUNS[d].n)+(sv.maps[d] ? "" : "  (NO MAP)"), 18, top);
      const ox=W/2-8*20/2, oy=top+14;
      for(const r of D.rooms){ if(!vis[r.i] && !sv.maps[d]) continue; const X=ox+r.x*20, Y=oy+r.y*14; F_(x, vis[r.i] ? "#8a7a58" : "#3e3628", X+2, Y+2, 16, 10);
        for(let k=0;k<4;k++){ const e=doorEdge(D, r.i, k); if(!e) continue; const col=e.t==="lock" && !sv.opened[d+":"+e.id] ? "#c89020" : "#c8b890";
          if(k===0) F_(x, col, X+9, Y+12, 2, 2); else if(k===1) F_(x, col, X+9, Y, 2, 2); else if(k===2) F_(x, col, X, Y+6, 2, 2); else F_(x, col, X+18, Y+6, 2, 2); } }
      if(sv.lodes[d] && !sv.boss[d]){ const b=D.rooms[D.boss]; disc(x, "#e84a3a", ox+b.x*20+10, oy+b.y*14+7, 3); }
      if((t*3|0)%2) F_(x, "#7ad84a", ox+G.R.x*20+7, oy+G.R.y*14+4, 6, 6); }
    else { x.fillText("THE VALLEY", 18, top); const ox=W/2-OWW*18/2, oy=top+14;
      for(let sy=0;sy<OWH;sy++) for(let sx=0;sx<OWW;sx++){ const X=ox+sx*18, Y=oy+sy*16; F_(x, sv.vis[sx+sy*OWW] ? OPAL[REG[sy][sx]].g : "#1e1a14", X, Y, 17, 15); }
      for(let d=0;d<9;d++) if(sv.dvis[d] || sv.vis[DUNS[d].sx+DUNS[d].sy*OWW]){ const X=ox+DUNS[d].sx*18, Y=oy+DUNS[d].sy*16; F_(x, sv.boss[d] ? "#4a4a4a" : "#1a0a08", X+4, Y+3, 10, 10);
        _cbFont(x, 8); x.textAlign="center"; x.fillStyle=sv.emb[d] || sv.boss[d] ? "#a8a8a8" : "#ff9a3a"; x.fillText(d===8 ? "F" : String(d+1), X+9, Y+4); x.textAlign="left"; }
      const ax=G.area.sx, ay=G.area.sy; if((t*3|0)%2){ x.strokeStyle="#f8f0c0"; x.lineWidth=2; x.strokeRect(ox+ax*18+1, oy+ay*16+1, 15, 13); } }
    _cbFont(x, 8); x.textAlign="center"; x.fillStyle="#8a7a5a"; x.fillText("ARROWS PICK THE K ITEM · ENTER OR I CLOSES", W/2, H-18); }
  function drawDead(x, G){ x.fillStyle="rgba(40,0,0,"+Math.min(0.8, G.deadT/60)+")"; x.fillRect(0, 0, W, H);
    x.textAlign="center"; x.textBaseline="middle"; _cbFont(x, 24); x.fillStyle="#e84a3a"; x.fillText("YOU FELL", W/2, H/2-20);
    if(G.deadT>50){ _cbFont(x, 10); x.fillStyle="#e8d8c0"; x.fillText("J OR SPACE TO GET UP AGAIN", W/2, H/2+12); x.fillStyle="#a89878"; x.fillText("FALLEN "+G.sv.deaths+(G.sv.deaths===1 ? " TIME" : " TIMES"), W/2, H/2+30); } }
  const ENDT=["THE LAST EMBER SETTLES INTO THE KILN STONE,","AND THE STONE IS WHOLE AGAIN.","","THE BARON'S FURNACE GOES COLD.","",
    "ACROSS THE VALLEY THE HEARTHS CATCH:","ORCHARD DOWNS AND FERNBRAKE,","THE KETTLE CRAGS AND FROSTBACK,","MIRRORMERE AND THE GRAVEL BARRENS,","THE SALTMARSH, AND EVEN THE BURNT ACRES.","",
    "WREN HALLOWAY WALKS HOME","AND HANGS HER FATHER'S HATCHET","BACK ON THE WALL.","","","THE END"];
  function drawEnd(x, G){ const u=G.endT; F_(x, "#0a0604", 0, 0, W, H);
    const g=x.createRadialGradient(W/2, H+40, 10, W/2, H+40, 260); g.addColorStop(0, "rgba(255,150,50,"+Math.min(0.5, u/600)+")"); g.addColorStop(1, "rgba(255,120,30,0)"); x.fillStyle=g; x.fillRect(0, 0, W, H);
    _cbFont(x, 10); x.textAlign="center"; x.textBaseline="top";
    const y0=H-u*0.42; ENDT.forEach((s, i)=>{ const y=y0+i*16; if(y<-14 || y>H) return; x.fillStyle=i===ENDT.length-1 ? "#ffb050" : "#e8dcc0"; x.fillText(s, W/2, y); });
    const yy=y0+ENDT.length*16+24; if(yy<H-30){ x.fillStyle="#c8a868"; x.fillText("SCORE "+G.score+" · FELL "+G.sv.deaths+(G.sv.deaths===1 ? " TIME" : " TIMES"), W/2, Math.max(H/2+40, yy)); } }
  const TOUR=[[7,7],[6,7],[5,7],[5,6],[4,6],[4,5],[4,4],[4,3],[3,3],[2,3],[2,2],[2,1],[3,1],[4,1],[5,1],[6,1],[7,1],[7,2],[8,2],[9,2],[10,2],[11,2],[12,2],[13,2],[13,1],[13,0],[14,0],[14,1],[14,2],[14,3],[14,4],[13,4],[12,4],[11,4],[10,4],[9,4],[9,5],[9,6],[8,6],[8,7]];
  function owPic(sx, sy){ const S=owScreen(sx, sy); return bgNow({area:{k:"ow", sx:sx, sy:sy}, S:S, g:S.g, t:0}, 0); }
  function panAt(x, t, y0){ const n=TOUR.length, T=t/4, k=Math.floor(T)%n, u=clampN((T-Math.floor(T)-0.72)/0.28, 0, 1), e=u*u*(3-2*u), a=TOUR[k], b=TOUR[(k+1)%n];
    let dx=Math.sign(b[0]-a[0]), dy=Math.sign(b[1]-a[1]); if(dx && dy) dy=0; if(!dx && !dy) dx=1;
    x.drawImage(owPic(a[0], a[1]), -dx*PW*e, y0-dy*PH*e); if(e>0) x.drawImage(owPic(b[0], b[1]), dx*PW*(1-e), y0+dy*PH*(1-e)); }
  function drawTitle(x, G, t){ x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip(); panAt(x, t*0.6, HUDH/2); x.restore();
    x.fillStyle="rgba(8,6,4,0.62)"; x.fillRect(0, 0, W, H);
    logo(x, 70);
    _cbFont(x, 10); x.textAlign="center"; x.textBaseline="middle"; x.fillStyle="#d8c8a8"; x.fillText("WREN HALLOWAY AND THE CINDER BARON", W/2, 106);
    if(G.confirm){ _cbFont(x, 12); x.fillStyle="#e84a3a"; x.fillText("BEGIN AGAIN AND LOSE THE OLD QUEST?", W/2, 160); _cbFont(x, 11); x.fillStyle="#e8dcc0"; x.fillText("J  YES          K  NO", W/2, 184); }
    else if(!G.has){ _cbFont(x, 14); x.fillStyle=(G.tt>>4)&1 ? "#ffb050" : "#e8dcc0"; x.fillText("J OR SPACE TO BEGIN", W/2, 168); }
    else { const s=G.hsv, opts=["CONTINUE", "NEW QUEST"];
      opts.forEach((o, i)=>{ _cbFont(x, 14); x.fillStyle=G.menu===i ? "#ffb050" : "#9a8a6a"; x.fillText((G.menu===i ? "▸ " : "  ")+o, W/2, 150+i*24); });
      if(s){ _cbFont(x, 9); x.fillStyle="#b8a888"; x.fillText("EMBERS "+s.emb.reduce((a, b)=>a+b, 0)+" OF 8 · HEARTS "+(s.mh>>1)+" · FELL "+s.deaths, W/2, 214); } }
    _cbFont(x, 8); x.fillStyle="#8a7a5a"; x.fillText("ARROWS WALK · J SWING · K ITEM · L CHANGE IT · ENTER SATCHEL", W/2, H-24); x.fillText("N TITLE · ESC STEPS AWAY", W/2, H-12); }
  function logo(x, y){ x.textAlign="center"; x.textBaseline="middle"; _cbFont(x, 38);
    x.fillStyle="#1a0a04"; x.fillText("WYCKWOOD", W/2+2, y+3);
    const g=x.createLinearGradient(0, y-18, 0, y+16); g.addColorStop(0, "#ffe080"); g.addColorStop(0.5, "#ff9a2a"); g.addColorStop(1, "#b83a1a"); x.fillStyle=g; x.fillText("WYCKWOOD", W/2, y);
    F_(x, "#8a5a2a", W/2-120, y+20, 240, 2); F_(x, "#c88a3a", W/2-60, y+20, 120, 2); }

  /* ==== PLAYING IT THROUGH BY RULE, for tools ==== */
  // which of the valley's cells Wren can reach with what she carries
  function owReach(caps){ const N=NC*NR, seen=new Uint8Array(OWW*OWH*N), q=[], links=[];
    const pass=(S, i)=>{ const t=S.g[i], L=S.links.get(i);
      if(L){ if(L.hide==="crack") return caps.crackers; if(L.hide==="bush") return caps.lantern; if(L.hide==="boulder") return caps.gloves; if(L.hide==="seal") return caps.emb>=8; return true; }
      if(S.bridge.indexOf(i)>=0) return caps.sling;
      if(t===OT.BUSH) return caps.lantern; if(t===OT.BOULDER) return caps.gloves; return !!OWALK[t]; };
    const visit=(sx, sy, i)=>{ const S=owScreen(sx, sy), id=(sx+sy*OWW)*N+i; if(seen[id] || !pass(S, i)) return; seen[id]=1; q.push([sx, sy, i]); const L=S.links.get(i); if(L) links.push({sx:sx, sy:sy, i:i, L:L}); };
    const H=owScreen(7, 7), hi=linkCell(H, L=>L.k==="cave" && L.id===0); visit(7, 7, hi+NC);
    while(q.length){ const [sx, sy, i]=q.pop(), S=owScreen(sx, sy), c=i%NC, r=(i/NC)|0;
      if(S.links.get(i)) continue;                                     // (a door is the end of a walk: in, not through)
      for(let k=0;k<4;k++){ const nc=c+DX[k], nr=r+DY[k];
        if(nc<0 || nr<0 || nc>=NC || nr>=NR){ const nx=sx+DX[k], ny=sy+DY[k]; if(nx<0 || ny<0 || nx>=OWW || ny>=OWH || !owEdge(sx, sy, nx, ny)) continue;
          visit(nx, ny, (nc<0 ? NC-1 : nc>=NC ? 0 : nc)+(nr<0 ? NR-1 : nr>=NR ? 0 : nr)*NC); continue; }
        const j=nc+nr*NC; visit(sx, sy, j);
        if(S.g[j]===OT.WATER){ const wc=nc+DX[k], wr=nr+DY[k];
          if(caps.plank && wc>=0 && wr>=0 && wc<NC && wr<NR && OWALK[S.g[wc+wr*NC]]) visit(sx, sy, wc+wr*NC);
          if(caps.canoe && S.g[i]===OT.DOCK){ let cc=nc, rr=nr; while(cc>=0 && rr>=0 && cc<NC && rr<NR && S.g[cc+rr*NC]===OT.WATER){ cc+=DX[k]; rr+=DY[k]; }
            if(cc>=0 && rr>=0 && cc<NC && rr<NR && OWALK[S.g[cc+rr*NC]]) visit(sx, sy, cc+rr*NC); } } } }
    return {links:links, seen:seen}; }
  // can a barrow's keeper and prize be reached, every lock tried in many orders?
  function dunSolve(d, caps, trials){ const D=dunGet(d), N=D.rooms.length, bad=[];
    const roomOK=r=>!(d>=7 && !caps.plank && (TPL[r.tpl].k==="moat" || TPL[r.tpl].k==="isle"));
    for(let n=0;n<(trials||60);n++){ const R=rng(n*7919+d+1), open={}, took=new Uint8Array(N); let nk=0, seen;
      for(;;){ seen=new Uint8Array(N); const st=[0]; seen[0]=1;
        while(st.length){ const u=st.pop(); if(D.rooms[u].key && !took[u]){ took[u]=1; nk++; } if(u===D.boss) continue;
          for(let k=0;k<4;k++){ const e=doorEdge(D, u, k); if(!e) continue; const v=e.a===u ? e.b : e.a; if(seen[v] || !roomOK(D.rooms[v])) continue;
            if(e.t==="lock" && !open[e.id]) continue; if(e.t==="bomb" && !caps.crackers) continue; seen[v]=1; st.push(v); } }
        const front=[]; for(const e of D.E.values()) if(e.t==="lock" && !open[e.id] && (seen[e.a] || seen[e.b]) && !(seen[e.a] && seen[e.b])) front.push(e);
        if(!nk || !front.length) break; open[front[(R()*front.length)|0].id]=1; nk--; }
      if(!seen[D.boss] || (D.item>=0 && !seen[D.item])) bad.push(n); }
    return {ok:!bad.length, bad:bad.length, rooms:N}; }
  function solve(){ const caps={crackers:0, lantern:0, gloves:0, sling:0, plank:0, canoe:0, stick:0, silver:0, emb:0, mh:6, won:0}, got={}, log=[];
    for(let round=0;round<60;round++){ const reach=owReach(caps); let changed=false;
      for(const e of reach.links){ const L=e.L, ky=e.sx+","+e.sy+","+e.i; if(got[ky]) continue;
        if(L.k==="dun"){ const r=dunSolve(L.d, caps); if(!r.ok){ log.push("barrow "+(L.d+1)+" reached, "+r.bad+" ky orders stuck"); got[ky]=1; continue; }
          got[ky]=1; changed=true; log.push("barrow "+(L.d+1)+" ("+r.rooms+" rooms) done"); if(DUNS[L.d].item) caps[DUNS[L.d].item]=1; if(L.d<8){ caps.emb++; caps.mh+=2; } else caps.won=1; }
        else { const what=CAVES[L.id][3]; if(what==="steel" && caps.mh<10) continue; got[ky]=1; changed=true; if(what==="heart") caps.mh+=2; } }
      if(!changed) break; }
    const caves=CAVES.map((c, id)=>{ const S=owScreen(c[0], c[1]); return linkCell(S, L=>L.k==="cave" && L.id===id)>=0 ? 0 : 1; }).reduce((a, b)=>a+b, 0);
    return {won:!!caps.won, caps:caps, log:log, caveCount:Object.keys(got).length, missingCaves:caves}; }

  function paint(x, G, t){
    x.save(); x.fillStyle="#000"; x.fillRect(0, 0, W, H);
    if(G.mode==="title"){ drawTitle(x, G, t); x.restore(); return; }
    if(G.mode==="end"){ drawEnd(x, G); x.restore(); return; }
    drawHud(x, G, t);
    x.save(); x.beginPath(); x.rect(0, HUDH, PW, PH); x.clip(); x.translate(0, HUDH);
    if(G.shake>0) x.translate(((G.t*7)%3)-1, ((G.t*5)%3)-1);
    if(G.scroll) drawScroll(x, G); else drawPlay(x, G);
    x.restore();
    if(G.msg && G.mode==="play") drawMsg(x, G);
    if(G.fade){ const F=G.fade, a=1-Math.abs(F.t-F.n/2)/(F.n/2); x.fillStyle="rgba(0,0,0,"+clampN(a*1.2, 0, 1)+")"; x.fillRect(0, HUDH, W, PH); }
    if(G.mode==="sub") drawSub(x, G, t);
    if(G.mode==="dead"){ drawDead(x, G); }
    x.restore(); }

  /* ==== THE CABINET ==== */
  return {
    name:"WYCKWOOD", col:"#ff9a2a",
    help:"WYCKWOOD · ARROWS OR WASD WALK · J OR SPACE SWINGS THE HATCHET · K USES THE ITEM · L CHANGES IT · ENTER OR I OPENS THE SATCHEL · N TITLE · ESC STEPS AWAY",
    newGame:newGame,
    key(G, e){ if(e.repeat) return; const c=e.code; CI=CABS.i;
      if(G.mode==="title"){
        if(G.confirm){ if(c==="KeyJ" || c==="Space" || c==="Enter"){ snd("item"); startQuest(G, true); } else if(c==="KeyK" || c==="KeyL"){ G.confirm=0; snd("tink"); } return; }
        if(G.has && (c==="ArrowUp" || c==="ArrowDown" || c==="KeyW" || c==="KeyS")){ G.menu^=1; snd("tink"); return; }
        if(c==="KeyJ" || c==="Space" || c==="Enter"){ if(!G.has){ snd("item"); startQuest(G, true); } else if(G.menu===0){ snd("item"); startQuest(G, false); } else { G.confirm=1; snd("tink"); } }
        return; }
      if(G.mode==="dead"){ if(G.deadT>50 && (c==="KeyJ" || c==="Space" || c==="Enter")) revive(G); return; }
      if(G.mode==="end"){ if(G.endT>180 && (c==="KeyJ" || c==="Space" || c==="Enter")) G.won=true; return; }
      if(G.mode==="sub"){ if(c==="Enter" || c==="KeyI"){ G.mode="play"; snd("tink"); return; }
        if(c==="ArrowLeft" || c==="KeyA" || c==="ArrowRight" || c==="KeyD"){ const own=BITEMS.filter(k=>hasB(G, k)); if(own.length){ const j=own.indexOf(G.sv.b), dd=c==="ArrowLeft" || c==="KeyA" ? -1 : 1; G.sv.b=own[(Math.max(0, j)+dd+own.length)%own.length]; snd("tink"); } }
        return; }
      if(G.mode==="play"){ if(c==="Space" || c==="KeyJ") G.aq=8; else if(c==="KeyK") G.bq=1; else if(c==="KeyL") G.lq=1;
        else if((c==="Enter" || c==="KeyI") && !G.fade && !G.scroll && !(G.p.hold>0) && !G.grab){ G.mode="sub"; snd("tink"); } } },
    lean(G, K){ return [(K.ArrowRight||K.KeyD ? 1 : 0)-(K.ArrowLeft||K.KeyA ? 1 : 0), (K.ArrowUp||K.KeyW) ? -1 : (K.ArrowDown||K.KeyS) ? 1 : 0]; },
    step(G, dt, K, i){ CI=i; G.acc+=Math.min(dt, 0.1); while(G.acc>=1/60){ G.acc-=1/60; frame(G, K); } },
    done(G){ if(!G.saved && G.won){ G.saved=true; _cbAddTop("wyckwood", G.score, "THE KILN IS WHOLE"); } },
    draw(x, G, t){ paint(x, G, t); if(G.won) _cbMid(x, "THE VALLEY IS WARM AGAIN", "SPACE FOR THE TITLE"); _cbTube(x); },
    attract(x, t, i){ CI=-1; x.fillStyle="#000"; x.fillRect(0, 0, W, H);
      x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip(); panAt(x, t, HUDH/2); x.restore();
      if(((t/7)|0)%2===0){ x.fillStyle="rgba(0,0,0,0.6)"; x.fillRect(24, 50, W-48, 92); logo(x, 84);
        _cbFont(x, 10); x.textAlign="center"; x.fillStyle="#d8c8a8"; x.fillText("NINE BARROWS · EIGHT EMBERS · ONE HATCHET", W/2, 124); }
      else { x.fillStyle="rgba(0,0,0,0.75)"; x.fillRect(40, 60, W-80, 118); _cbTopDraw(x, "wyckwood", 76, "#ff9a2a"); }
      _cbFoot(x, i, t); _cbTube(x); },
    // for tools and testing
    _debug:{solve:solve, dunSolve:dunSolve, owReach:owReach, owScreen:owScreen, dunGet:dunGet, frame:frame, startQuest:startQuest, enterOW:enterOW, enterRoom:enterRoom,
      spawnBoss:spawnBoss, paint:paint, pFree:pFree, solidAt:solidAt, goHome:goHome, enterCave:enterCave, dunDoor:dunDoor, revive:revive, takePick:takePick, BIO:BIO, REG:REG, DUNS:DUNS, CAVES:CAVES, OT:OT, RT:RT, TPL:TPL, freshSave:freshSave, newP:newP, edges:edges, hurtFoe:hurtFoe, FOE:FOE}
  };
})();
/* ---- into 18g's cabinets: cabinet 23 (12c's nineteenth) ---- */
_CBG[23]=_WYK;
{ const L=_cbTop("wyckwood"); if(L.length) CABS.hi[23]=L[0].s;
  const R=ARCADE.cabs && ARCADE.cabs[23]; if(R){ _WYK.attract(R.x, 0, 23); R.tex.needsUpdate=true; } }
