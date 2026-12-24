/* REST AREA · 14mk-north.js
   ----------------------------------------------------------------------
   Hollow Road past the apartments (round 59). At its old end (EAST.beer.end,
   z -1914 now) the road bends east round a 15 m curve and runs along the
   foot of the mountain (EAST.north.run) to the shore north of the Lakeside
   Dive. 14md paves it in its union (EAST.north.path, 04); this file lays
   its lines, carries the pole line on round the bend, walls and plants the
   clearing, and builds the two places on it:

   Hollow Road Bait & Tackle (EAST.north.bait), on the lake side at the
   road's end: a green board shop under a shingled gable with a porch, its
   lot the road's own paving. Inside: the minnow tanks bubbling along the
   west wall, the crawler cooler and the frozen-bait chest, the rod rack and
   the lure wall, two gondolas of tackle, the life jackets, the counter with
   the coffee, a canoe hung from the rafters, the muskie over it all. Out
   back the lawn runs to its dock (LAKESIDE.docks), with a kayak rack, the
   fish-cleaning table and a picnic table by the water.

   The Cosmic Owl (EAST.north.head), a head shop south of the road: a plum
   storefront with a false front and a mural down its west side. Inside:
   glass showcases of hand pipes, dab rigs and vaporizers, tall cases of
   water pipes and bongs, papers, grinders, lighters, stash jars, rolling
   trays and scales at the counter, incense burning on its table, the CBD,
   hemp and botanicals shelf, shirts, hats and hoodies, posters, zines and
   records, lava lamps in the windows, tapestries overhead, and a black-light
   room through the beads. Round 60 added the vinyl: every LP in the crate
   is a sleeve with a cover on each face (cells 39..58 covers, 59..62 the
   backs), a wall of records face-out, a listening station, crystals,
   macramé, a neon owl and strings of bulbs.

   The Saffron Lantern (EAST.north.curry, round 60), up a lane that turns
   north off the run short of the bait shop and round a curve into its lot:
   an Indian kitchen and all-you-can-eat buffet for the college crowd. A
   brick gable (shed() takes its buckets: brick and plaster here). Inside,
   the buffet island of steam pans both sides under a sneeze guard, the
   chai, lassi and sweets counter, the chalkboard and the board games, the
   kitchen through its pass with two tandoors, booths, communal tables and
   four-tops under brass lanterns, marigolds and strung lights; the patio
   with picnic tables and the lawn with cornhole down to the water.

   Its pictures are one atlas (`ATL`, 8 × 8 cells), mapped onto planes in
   one textured detail mesh. Routes are NORTHRD.routes, radios
   NORTHRD.radios (20), `updateNorth` (from 14's updateLife) its lamps and
   the incense.
   ---------------------------------------------------------------------- */
const NORTHRD={routes:{}, lamps:[], radios:[], smoke:[]};
(function hollowNorth(){
  if(typeof EAST==="undefined" || !EAST.north || typeof LAKESIDE==="undefined" || !LAKESIDE.DY) return;
  const E=EDIN, Y=E.y, N=EAST.north, END=EAST.beer.end, LY=Y+PAVE_T+0.015, BD=N.bend, R=N.run, HS=N.head.site, BS=N.bait.site;
  const ME=[], CH=[], GL=[], AT=[], GLW=[], rr=_trng(5959);
  const ent=(geo,x,y,z,c,rx,ry,rz,list)=>(list||ME).push({geo:geo, matrix:new T.Matrix4().compose(V3(x,y,z),
    new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0,"YXZ")), V3(1,1,1)), color:new T.Color(c)});
  const B=(w,h,d,x,y,z,c,ry,list)=>ent(boxGeo(w,h,d),x,y,z,c,0,ry||0,0,list);
  const RB=(w,h,d,x,y,z,c,ry,rad,list)=>ent(rboxGeo(w,h,d,Math.min(rad||0.03,Math.min(w,h,d)*0.32),2),x,y,z,c,0,ry||0,0,list);
  const C=(r0,h,x,y,z,c,seg,rx,ry,rz,list)=>ent(new T.CylinderGeometry(r0,r0,h,seg||12),x,y,z,c,rx,ry,rz,list);
  const CN=(r0,r1,h,x,y,z,c,seg,list)=>ent(new T.CylinderGeometry(r0,r1,h,seg||12),x,y,z,c,0,0,0,list);
  const S=(r0,x,y,z,c,list)=>ent(new T.SphereGeometry(r0,10,8),x,y,z,c,0,0,0,list);
  const tubeE=(a, b, r0, c, list)=>{ const d=b.clone().sub(a), L=d.length(); (list||ME).push({geo:new T.CylinderGeometry(r0, r0, L, 6),
      matrix:new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(V3(0,1,0), d.normalize()), V3(1,1,1)), color:new T.Color(c)}); };
  const say=(c, s, cx, cy, w, h, col, weight, family)=>{ c.fillStyle=col; fitText(c, s, w, h, cx, cy, weight||"800", family||"'Arial Black', Arial"); };
  const sign=(w,h,draw,px,py,pz,ry,lit,cw)=>signPanel(w,h, signTex(cw||Math.round(w*240), Math.round((cw||w*240)*h/w), draw), px,py,pz,ry,lit);
  const gy=(x, z)=>Terrain.groundAt(x, z);
  const shoreX=(z)=>{ let x=930; while(x<BS.x1+40 && Terrain.lakeSD(x, z)>1.5) x+=0.25; return x; };

  /* ---- the atlas: posters, papers, shirts, zines, records, tapestries, lure cards, the lake map ---- */
  const AC=8, AS=128, ATL=(()=>{ const cv=cvs(AC*AS, AC*AS), g=cv.getContext("2d"), q=_trng(4242);
    const PAL=[["#2a0a3a","#f2a03a","#e84a6a","#3ac8a8","#f2e05a"],["#0a1a3a","#3a8ae8","#a84ae8","#e8e05a","#4ae8a8"],["#3a1a0a","#e8783a","#f2c83a","#8a3a1a","#c8e85a"],
               ["#0a2a2a","#2ae8c8","#e83a8a","#f2f05a","#8a5ae8"],["#2a0a1a","#e83a5a","#f28a3a","#5ae8e8","#e8c8f2"],["#101028","#5a5ae8","#e85ac8","#5ae85a","#f2d85a"]];
    const cell=(i, f)=>{ const x0=(i%AC)*AS, y0=((i/AC)|0)*AS; g.save(); g.beginPath(); g.rect(x0, y0, AS, AS); g.clip(); g.translate(x0, y0); f(g, AS, AS); g.restore(); };
    const txt=(c, s, cx, cy, w, h, col, fam)=>{ c.fillStyle=col; c.textAlign="center"; c.textBaseline="middle"; let sz=h; c.font="800 "+sz+"px "+(fam||"Arial");
      while(sz>2 && c.measureText(s).width>w){ sz-=1; c.font="800 "+sz+"px "+(fam||"Arial"); } c.fillText(s, cx, cy); };
    // 0..7 posters: rays, rings, a mushroom, mountains under a moon, waves, the eye, the owl, a mandala
    const WORDS=["FAR OUT","COSMIC","GOOD VIBES","STAY GROOVY","ELK CREEK FREAK FEST","SUNSHINE","DEEP SPACE","PEACE · LOVE · GLASS"];
    for(let i=0;i<8;i++) cell(i, (c, W, H)=>{ const P=PAL[i%PAL.length]; c.fillStyle=P[0]; c.fillRect(0, 0, W, H);
      const k=i%8;
      if(k===0 || k===5){ for(let a=0;a<24;a++){ c.fillStyle=P[1+(a%4)]; c.beginPath(); c.moveTo(W/2, H*0.45); c.arc(W/2, H*0.45, W, a/24*6.283, (a+0.5)/24*6.283); c.fill(); } }
      if(k===1 || k===7){ for(let r=8;r>0;r--){ c.fillStyle=P[r%5]; c.beginPath(); c.arc(W/2, H*0.45, r*7, 0, 6.283); c.fill(); } }
      if(k===2){ c.fillStyle=P[2]; c.beginPath(); c.ellipse(W/2, H*0.38, 40, 26, 0, Math.PI, 0); c.fill(); c.fillStyle=P[4]; c.fillRect(W/2-10, H*0.38, 20, 34);
        c.fillStyle=P[1]; for(let s=0;s<6;s++){ c.beginPath(); c.arc(W/2-28+s*11, H*0.3+(s%2)*6, 4, 0, 6.283); c.fill(); } }
      if(k===3){ c.fillStyle=P[4]; c.beginPath(); c.arc(W*0.7, H*0.25, 14, 0, 6.283); c.fill(); for(let m=0;m<3;m++){ c.fillStyle=P[1+m]; c.beginPath(); c.moveTo(0, H*0.75); c.lineTo(W*(0.2+m*0.3), H*(0.35+m*0.08)); c.lineTo(W*(0.55+m*0.25), H*0.75); c.fill(); } }
      if(k===4){ for(let w=0;w<6;w++){ c.strokeStyle=P[1+w%4]; c.lineWidth=5; c.beginPath(); for(let x=0;x<=W;x+=4) c.lineTo(x, H*0.2+w*13+Math.sin(x*0.08+w)*6); c.stroke(); } }
      if(k===5){ c.fillStyle=P[0]; c.beginPath(); c.ellipse(W/2, H*0.45, 34, 18, 0, 0, 6.283); c.fill(); c.fillStyle=P[3]; c.beginPath(); c.arc(W/2, H*0.45, 12, 0, 6.283); c.fill(); c.fillStyle="#0a0a0a"; c.beginPath(); c.arc(W/2, H*0.45, 5, 0, 6.283); c.fill(); }
      if(k===6){ c.fillStyle=P[2]; c.beginPath(); c.ellipse(W/2, H*0.48, 26, 34, 0, 0, 6.283); c.fill(); for(const s of [-1, 1]){ c.fillStyle=P[4]; c.beginPath(); c.arc(W/2+s*11, H*0.4, 9, 0, 6.283); c.fill();
          c.fillStyle="#1a1a1a"; c.beginPath(); c.arc(W/2+s*11, H*0.4, 4, 0, 6.283); c.fill(); c.fillStyle=P[2]; c.beginPath(); c.moveTo(W/2+s*12, H*0.2); c.lineTo(W/2+s*24, H*0.12); c.lineTo(W/2+s*20, H*0.28); c.fill(); }
        c.fillStyle=P[1]; c.beginPath(); c.moveTo(W/2-4, H*0.47); c.lineTo(W/2+4, H*0.47); c.lineTo(W/2, H*0.54); c.fill(); }
      txt(c, WORDS[i], W/2, H*0.86, W*0.84, 15, P[4], "'Cooper Black', Georgia, serif"); });
    // 8..11 the rolling papers display: rows of booklets, each brand of the house's own
    const PAPERS=[["ZEPHYR","#c83a2a"],["MOTH","#3a3a3a"],["CLOUD 9","#3a6ac8"],["HEMPEN","#5a7a3a"],["ROUNDHOUSE","#a87a2a"],["SLOW BURN","#8a2a6a"],["DRIFT","#2a8a8a"],["OWL","#6a3a8a"]];
    for(let i=8;i<12;i++) cell(i, (c, W, H)=>{ c.fillStyle="#3a2a1a"; c.fillRect(0, 0, W, H);
      for(let row=0;row<4;row++) for(let col=0;col<4;col++){ const p=PAPERS[(row*4+col+i)%PAPERS.length], x=4+col*31, y=4+row*31;
        c.fillStyle=p[1]; c.fillRect(x, y, 27, 27); c.fillStyle="#d8ccb0"; c.fillRect(x+2, y+10, 23, 8); txt(c, p[0], x+13.5, y+14, 22, 6, "#2a2a2a"); } });
    // 12..15 shirts: tie-dye swirls and a printed one
    for(let i=12;i<16;i++) cell(i, (c, W, H)=>{ const P=PAL[(i*3)%PAL.length]; c.fillStyle=P[1]; c.fillRect(0, 0, W, H);
      if(i<15) for(let a=0;a<220;a++){ const t=a*0.11, rad=t*3.2; c.fillStyle=P[1+(a%4)]; c.beginPath(); c.arc(W/2+Math.cos(t)*rad, H/2+Math.sin(t)*rad, 7, 0, 6.283); c.fill(); }
      else { c.fillStyle="#2a2a2e"; c.fillRect(0, 0, W, H); c.fillStyle=P[2]; c.beginPath(); c.arc(W/2, H*0.42, 26, 0, 6.283); c.fill(); txt(c, "HOLLOW RIDGE", W/2, H*0.78, W*0.8, 13, P[4]); } });
    // 16..19 zines
    const ZINES=["THE HOLLOW","FIELD NOTES","WEIRD ERIE","PRESS PLAY"];
    for(let i=16;i<20;i++) cell(i, (c, W, H)=>{ c.fillStyle=["#d8ccb0","#c8b8a0","#b8c8b0","#d0c0c8"][i-16]; c.fillRect(0, 0, W, H);
      for(let k=0;k<30;k++){ c.fillStyle="rgba(20,20,20,"+(0.2+q()*0.5)+")"; c.fillRect(q()*W, 36+q()*(H-50), 6+q()*50, 2+q()*14); }
      txt(c, ZINES[i-16], W/2, 20, W*0.84, 18, "#1a1a1a", "Impact, 'Arial Black', Arial"); txt(c, "NO. "+(3+i), W/2, H-10, W*0.4, 10, "#3a1a1a"); });
    // 20..23 record sleeves
    for(let i=20;i<24;i++) cell(i, (c, W, H)=>{ const P=PAL[(i+1)%PAL.length]; c.fillStyle=P[0]; c.fillRect(0, 0, W, H);
      for(let k=0;k<6;k++){ c.fillStyle=P[1+(k%4)]; c.fillRect(0, k*22+(i%2)*8, W, 10); }
      c.fillStyle="#141414"; c.beginPath(); c.arc(W*0.7, H*0.55, 30, 0, 6.283); c.fill(); txt(c, ["MAPLE SKY","THE LOW TIDES","GRANGE HALL","ORBITAL FARM"][i-20], W/2, 16, W*0.84, 14, P[4]); });
    // 24..27 tapestries: mandalas, sun and moon
    for(let i=24;i<28;i++) cell(i, (c, W, H)=>{ const P=PAL[(i*2)%PAL.length]; c.fillStyle=P[0]; c.fillRect(0, 0, W, H);
      for(let r=9;r>0;r--){ c.strokeStyle=P[1+(r%4)]; c.lineWidth=3; c.beginPath(); for(let a=0;a<=64;a++){ const t=a/64*6.283, rad=r*6+Math.sin(t*(4+r%3)*2)*3; c.lineTo(W/2+Math.cos(t)*rad, H/2+Math.sin(t)*rad); } c.stroke(); }
      c.strokeStyle=P[2]; c.lineWidth=4; c.strokeRect(4, 4, W-8, H-8); });
    // 28..31 the lure wall: cards on pegs, rows of them
    for(let i=28;i<32;i++) cell(i, (c, W, H)=>{ c.fillStyle="#8a7a5a"; c.fillRect(0, 0, W, H); c.fillStyle="rgba(0,0,0,0.35)"; for(let x=4;x<W;x+=8) for(let y=4;y<H;y+=8) c.fillRect(x, y, 2, 2);
      for(let row=0;row<4;row++) for(let col=0;col<5;col++){ const x=3+col*25, y=3+row*31, hue=(q()*360)|0;
        c.fillStyle=["#c8b890","#2a4a7a","#c83a2a","#3a6a3a","#d8a83a"][(row+col+i)%5]; c.fillRect(x, y, 21, 28); c.fillStyle="#1a1a1a"; c.fillRect(x+8, y+1, 5, 3);
        c.fillStyle="hsl("+hue+",70%,50%)"; c.beginPath(); c.ellipse(x+10.5, y+17, 4, 8, 0.3, 0, 6.283); c.fill(); c.strokeStyle="#5a5a5e"; c.lineWidth=1; c.beginPath(); c.moveTo(x+10, y+25); c.lineTo(x+13, y+27); c.stroke(); } });
    // 32 the lake chart; 33 the wall of fame; 34 a fish calendar
    cell(32, (c, W, H)=>{ c.fillStyle="#d8ccaa"; c.fillRect(0, 0, W, H); c.fillStyle="#7aa8b8"; c.beginPath(); c.moveTo(20, 10); c.bezierCurveTo(110, 0, 120, 60, 100, 118); c.lineTo(30, 120); c.bezierCurveTo(50, 80, 0, 50, 20, 10); c.fill();
      c.strokeStyle="#4a7a8a"; c.lineWidth=1; for(let k=1;k<5;k++){ c.beginPath(); c.ellipse(62, 64, 34-k*6, 48-k*8, 0.2, 0, 6.283); c.stroke(); } txt(c, "LAKE CHART", W/2, H-8, W*0.7, 10, "#2a2a2a"); });
    cell(33, (c, W, H)=>{ c.fillStyle="#3a2a1a"; c.fillRect(0, 0, W, H); for(let k=0;k<12;k++){ const x=6+(k%4)*30, y=20+((k/4)|0)*34; c.fillStyle="#d8d0c0"; c.fillRect(x, y, 26, 30);
        c.fillStyle=["#5a7a4a","#4a6a8a","#7a8a5a"][k%3]; c.fillRect(x+2, y+2, 22, 20); c.fillStyle="#6a6a5a"; c.fillRect(x+6, y+12, 14, 4); }
      txt(c, "WALL OF FAME", W/2, 10, W*0.84, 12, "#e8c878"); });
    cell(34, (c, W, H)=>{ c.fillStyle="#d8d0c0"; c.fillRect(0, 0, W, H); txt(c, "SOLUNAR TABLE", W/2, 10, W*0.84, 11, "#2a2a5a");
      for(let k=0;k<35;k++){ const x=6+(k%7)*17, y=24+((k/7)|0)*20; c.strokeStyle="#8a8a8a"; c.strokeRect(x, y, 16, 19); c.fillStyle=k%5===2 ? "#3a6a3a" : "#c8c0b0"; c.beginPath(); c.arc(x+8, y+11, 4, 0, 6.283); c.fill(); } });
    // 35..38 black-light posters: bright line work on black
    for(let i=35;i<39;i++) cell(i, (c, W, H)=>{ c.fillStyle="#08060c"; c.fillRect(0, 0, W, H); const P=PAL[i%PAL.length];
      for(let k=0;k<7;k++){ c.strokeStyle=P[1+k%4]; c.lineWidth=3; c.beginPath(); c.arc(W/2, H/2, 8+k*8, k*0.6, k*0.6+4.5); c.stroke(); } txt(c, ["TRIP OUT","GLW","NEBULA","ZODIAC"][i-35], W/2, H-12, W*0.8, 14, P[3]); });
    // 39..58 record covers, each its own: twenty designs, twenty palettes, the house's own bands; 59..62 the sleeves' backs
    { const CP=[["#e8d8b0","#c83a2a","#1a1a2a","#e8a03a"],["#0a2a3a","#e8c83a","#3ad8c8","#e86a3a"],["#2a1a3a","#f2a8e8","#8a5ae8","#f2e05a"],["#d8c8a0","#2a4a6a","#c85a2a","#3a3a3a"],
        ["#1a1a1a","#e83a3a","#e8e0c8","#3a8ae8"],["#3a5a3a","#e8d890","#c8783a","#1a2a1a"],["#c8a8c8","#3a1a4a","#f2d85a","#5ac8a8"],["#e86a3a","#2a1a1a","#f2d0a0","#3a6a8a"],
        ["#0a0a1a","#5ae8ff","#ff5ad8","#f2f25a"],["#b8c8d0","#2a3a5a","#d84a3a","#e8e0c8"],["#4a2a1a","#e8b85a","#c83a2a","#d8c8a8"],["#1a3a2a","#8ae85a","#e8e05a","#c84a8a"],
        ["#e8e0c8","#1a1a1a","#d83a3a","#3a6ad8"],["#2a2a4a","#e88a5a","#f2c8a0","#5a8ac8"],["#5a1a2a","#f2c8c8","#e8a03a","#1a1a1a"],["#3a3a3a","#c8c8b8","#e8c83a","#6a8a5a"],
        ["#d8b878","#2a2a2a","#8a3a2a","#4a6a4a"],["#0a1a2a","#3a8ae8","#e8e8d0","#e85a3a"],["#6a4a8a","#f2a03a","#3ad8a8","#f2e8d0"],["#c83a2a","#f2e0b0","#1a1a1a","#3a5a9a"]];
      const BANDS=[["SATELLITE FARM","HARVEST STATIC"],["THE LOW TIDES","UNDERTOW"],["VIOLET HOURS","PRISM"],["MAPLE SKY","COUNTY ROADS"],["RED SIGNAL","NO RETURN"],
        ["HOLLOW PINES","CAMPFIRE TAPES"],["MOTH & LANTERN","NIGHT GARDEN"],["SUNDOWN DRIVE","ROUTE 6"],["NEON DEER","AFTERGLOW"],["THE ICE FISHERS","FIRST FREEZE"],
        ["GRANGE HALL","SATURDAY NIGHT"],["GREEN CLOVER","LUCKY"],["STATIC KIDS","VOL. 2"],["LAKE EFFECT","SNOW DAYS"],["VELVET COMET","STARDUST"],
        ["IRON BRIDGE","STEEL TOWN"],["OLD BARN","DUST BOWL"],["DEEP WATER","SONAR"],["ORBITAL FARM","CROP CIRCLES"],["FIREFLY UNION","JUNE"]];
      for(let i=39;i<59;i++) cell(i, (c, W, H)=>{ const k=i-39, P=CP[k], q=_trng(900+k), [band, album]=BANDS[k];
        c.fillStyle=P[0]; c.fillRect(0, 0, W, H); c.lineWidth=3;
        if(k===0){ for(let r=8;r>0;r--){ c.fillStyle=P[r%4]; c.beginPath(); c.arc(W/2, H*0.55, r*7, 0, 6.283); c.fill(); } }
        else if(k===1){ for(let s=-8;s<12;s++){ c.fillStyle=P[1+(s&1)*(1+((s>>1)&1))]; c.beginPath(); c.moveTo(s*14, H); c.lineTo(s*14+H, 0); c.lineTo(s*14+H+7, 0); c.lineTo(s*14+7, H); c.fill(); } }
        else if(k===2){ c.fillStyle=P[1]; c.beginPath(); c.arc(W/2, H*0.62, 34, Math.PI, 0); c.fill(); for(let r=0;r<5;r++){ c.fillStyle=P[3]; c.fillRect(0, H*0.62+r*9, W, 4); } c.fillStyle=P[2]; c.fillRect(0, H*0.62, W, 2); }
        else if(k===3){ for(let a=0;a<4;a++) for(let b=0;b<4;b++){ c.fillStyle=P[(a*3+b*2+1)%4]; c.fillRect(14+a*25, 26+b*24, 22, 21); } c.fillStyle=P[2]; c.beginPath(); c.arc(W*0.7, H*0.45, 18, 0, 6.283); c.fill(); }
        else if(k===4){ c.fillStyle=P[1]; c.beginPath(); c.moveTo(30, H); c.lineTo(34, 70); c.bezierCurveTo(20, 50, 40, 22, 70, 26); c.bezierCurveTo(100, 30, 100, 56, 92, 66); c.lineTo(98, 76); c.lineTo(90, 80); c.lineTo(92, 96); c.lineTo(80, 100); c.lineTo(84, H); c.fill(); }
        else if(k===5){ for(let a=0;a<12;a++) for(let b=0;b<12;b++){ c.fillStyle=P[1+((a+b)%3)]; c.beginPath(); c.arc(6+a*10.5, 22+b*9, 1+a*0.35, 0, 6.283); c.fill(); } }
        else if(k===6){ for(let r=0;r<9;r++){ c.strokeStyle=P[1+r%3]; c.lineWidth=5; c.beginPath(); for(let x=0;x<=W;x+=4) c.lineTo(x, 22+r*12+Math.sin(x*0.06+r)*6); c.stroke(); } }
        else if(k===7){ for(let s=0;s<60;s++){ c.fillStyle=P[3]; c.fillRect(q()*W, q()*H, 1.5, 1.5); } c.fillStyle=P[1]; c.beginPath(); c.arc(W*0.6, H*0.55, 28, 0, 6.283); c.fill(); c.strokeStyle=P[2]; c.lineWidth=4; c.beginPath(); c.ellipse(W*0.6, H*0.55, 48, 10, -0.3, 0, 6.283); c.stroke(); }
        else if(k===8){ for(let r=0;r<10;r++){ c.strokeStyle=P[1+r%2]; c.lineWidth=2; c.beginPath(); for(let x=0;x<=W;x+=6) c.lineTo(x, 50+r*7-Math.abs(Math.sin(x*0.03+r*0.2))*30*(1-r*0.06)); c.stroke(); } }
        else if(k===9){ c.fillStyle=P[1]; c.font="900 104px Georgia, serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(String(k-2), W/2, H*0.58); }
        else if(k===10){ for(let a=0;a<8;a++) for(let b=0;b<8;b++) if((a+b)%2){ c.fillStyle=P[1]; c.fillRect(a*16, 24+b*13, 16, 13); } c.fillStyle=P[2]; c.beginPath(); c.moveTo(W/2, 34); c.lineTo(W*0.8, H*0.62); c.lineTo(W/2, H-10); c.lineTo(W*0.2, H*0.62); c.fill(); }
        else if(k===11){ for(let p=0;p<12;p++){ c.fillStyle=P[1+p%3]; c.save(); c.translate(W/2, H*0.58); c.rotate(p*0.5236); c.beginPath(); c.ellipse(0, -22, 9, 22, 0, 0, 6.283); c.fill(); c.restore(); } c.fillStyle=P[2]; c.beginPath(); c.arc(W/2, H*0.58, 9, 0, 6.283); c.fill(); }
        else if(k===12){ const g2=c.createLinearGradient(0, 24, 0, H); g2.addColorStop(0, P[3]); g2.addColorStop(0.5, P[2]); g2.addColorStop(0.52, P[1]); g2.addColorStop(1, P[0]); c.fillStyle=g2; c.fillRect(0, 24, W, H-24); }
        else if(k===13){ for(let s=0;s<14;s++){ c.fillStyle=P[1+s%3]; c.beginPath(); c.moveTo(q()*W, 24+q()*(H-24)); c.lineTo(q()*W, 24+q()*(H-24)); c.lineTo(q()*W, 24+q()*(H-24)); c.fill(); } }
        else if(k===14){ for(let b=0;b<14;b++){ const h2=20+q()*60; c.fillStyle=P[1+b%2]; c.fillRect(b*9.2, H-h2, 8.5, h2); for(let w2=0;w2<5;w2++) if(q()<0.5){ c.fillStyle=P[3]; c.fillRect(b*9.2+2, H-h2+4+w2*9, 3, 3); } } }
        else if(k===15){ c.strokeStyle=P[1]; c.lineWidth=5; c.beginPath(); for(let t=0;t<30;t+=0.1) c.lineTo(W/2+Math.cos(t)*t*1.6, H*0.58+Math.sin(t)*t*1.6); c.stroke(); }
        else if(k===16){ c.fillStyle=P[1]; c.beginPath(); c.ellipse(W/2, H*0.58, 50, 26, 0, 0, 6.283); c.fill(); c.fillStyle=P[2]; c.beginPath(); c.arc(W/2, H*0.58, 20, 0, 6.283); c.fill(); c.fillStyle=P[0]; c.beginPath(); c.arc(W/2, H*0.58, 8, 0, 6.283); c.fill(); }
        else if(k===17){ for(let b=0;b<8;b++){ c.fillStyle=P[b%4]; c.fillRect(b*16, 24, 16, H-24); } }
        else if(k===18){ c.fillStyle=P[3]; c.beginPath(); c.arc(W/2, H*0.5, 34, 0, 6.283); c.fill(); c.fillStyle=P[1]; c.beginPath(); c.ellipse(W/2, H*0.62, 18, 26, 0, 0, 6.283); c.fill(); c.beginPath(); c.moveTo(W/2-18, H*0.44); c.lineTo(W/2-12, H*0.36); c.lineTo(W/2-4, H*0.44); c.moveTo(W/2+18, H*0.44); c.lineTo(W/2+12, H*0.36); c.lineTo(W/2+4, H*0.44); c.fill(); }
        else { c.fillStyle=P[1]; c.fillRect(10, 30, W-20, H-40); c.fillStyle=P[2]; for(let r=0;r<6;r++) c.fillRect(18, 40+r*13, (W-36)*(0.4+0.6*q()), 6); }
        c.fillStyle="rgba(0,0,0,0.28)"; c.fillRect(0, 0, W, 22); txt(c, band, W/2, 8, W*0.84, 10, P[3]); txt(c, album, W/2, 17, W*0.7, 7, "#e8dcc0"); });
      for(let i=59;i<63;i++) cell(i, (c, W, H)=>{ const P=CP[(i*5)%CP.length]; c.fillStyle=P[0]; c.fillRect(0, 0, W, H); txt(c, "SIDE A", W*0.3, 14, W*0.34, 9, P[1]); txt(c, "SIDE B", W*0.72, 14, W*0.34, 9, P[1]);
        c.fillStyle=P[2]; for(let r=0;r<6;r++){ c.fillRect(14, 26+r*11, 30+((r*37+i)%20), 3); c.fillRect(W/2+8, 26+r*11, 28+((r*23+i)%22), 3); }
        c.fillStyle=P[3]; c.fillRect(14, H-24, W-28, 10); c.fillStyle=P[1]; c.fillRect(W-30, H-40, 16, 12); }); }
    const tex=setSRGB(new T.CanvasTexture(cv)); return tex; })();
  // a plane showing one atlas cell (uvs into the cell, a pixel in from its edges)
  const AP=(w, h, i, x, y, z, ry, rx)=>{ const g=new T.PlaneGeometry(w, h), U=g.attributes.uv, u0=(i%AC)/AC, v0=1-(((i/AC)|0)+1)/AC, e=1/(AC*AS);
    for(let k=0;k<U.count;k++) U.setXY(k, u0+e+U.getX(k)*(1/AC-2*e), v0+e+U.getY(k)*(1/AC-2*e)); U.needsUpdate=true; ent(g, x, y, z, "#ffffff", rx||0, ry||0, 0, AT); };

  /* ================================================================ the road ================================================================ */
  // a line along the road at offset o from its centre (o > 0: the outer side, west up the leg, north along the run), from where 14mb's
  // lines end (END + 0.6) round the bend and east to x1, gaps along the run left out
  const along=(o, w, col, x1, gaps)=>{ const P=[[732-o, END+0.6],[732-o, END]];
    for(let k=1;k<=24;k++){ const a=Math.PI+k/24*Math.PI/2; P.push([BD.x+Math.cos(a)*(BD.r+o), BD.z+Math.sin(a)*(BD.r+o)]); }
    const z=N.cz-o; let x=BD.x; for(const [a, b] of (gaps||[]).concat([[x1, 1e9]])){ if(a>x) P.push([a, z]); x=b; stripeRun(P, w, col); P.length=0; P.push([b, z]); }
    function stripeRun(Q, ww, cc){ for(let k=1;k<Q.length;k++) stripe(Q[k-1][0], Q[k-1][1], Q[k][0], Q[k][1], ww, cc, LY); } };
  const HM=N.head.mouth, XE=BS.x0-4.2;
  for(const o of [-0.12, 0.12]) along(o, 0.1, YELLOW_LINE, XE);
  along(3.15, 0.12, WHITE_LINE, XE, [[N.curry.mouth.x0-4.2, N.curry.mouth.x1+4.2]]);
  along(-3.15, 0.12, WHITE_LINE, XE, [[HM.x0-4.2, HM.x1+4.2]]);
  // a stop bar where the head shop's drive meets the road, across its way out
  stripe((HM.x0+HM.x1)/2+0.3, -1924.4, HM.x1-0.4, -1924.4, 0.45, WHITE_LINE, LY);

  /* ---- the pole line on round the bend and along the north side; a drop to each place; a light over the bend and each mouth ---- */
  { const WOOD="#5e4e3c", WIRE="#2a2a2a", PH=12.5;
    const pole=(x, z, h, az)=>{ const g=gy(x, z); ent(new T.CylinderGeometry(0.12, 0.18, h, 12), x, g+h/2, z, WOOD);
      az ? B(0.12, 0.1, 2.2, x, g+h-0.35, z, WOOD) : B(2.2, 0.1, 0.12, x, g+h-0.35, z, WOOD); for(const dk of [-0.95, 0, 0.95]) C(0.035, 0.12, x+(az ? 0 : dk), g+h-0.24, z+(az ? dk : 0), "#6a7a5e", 10);
      addCol(x-0.17, x+0.17, z-0.17, z+0.17, g-0.5, g+h); return g+h; };
    const wire=(a, b, sag, r0)=>{ const n=10; let p=a.clone(); for(let k=1;k<=n;k++){ const t=k/n, w=new T.Vector3().lerpVectors(a, b, t); w.y-=sag*4*t*(1-t); tubeE(p, w, r0||0.01, WIRE); p=w; } };
    const PP=[[BD.x-21.6*Math.SQRT1_2, BD.z-21.6*Math.SQRT1_2]]; for(const x of [772, 812, 852, 893]) PP.push([x, N.cz-6.6]);
    const tops=PP.map(([x, z], i)=>[x, z, pole(x, z, PH, i>0)]);
    if(typeof HOLLOW!=="undefined" && HOLLOW.tops && HOLLOW.tops.length){ const [z0, t0]=HOLLOW.tops[HOLLOW.tops.length-1], X0=HOLLOW.PX;
      for(const dk of [-0.95, 0, 0.95]) wire(V3(X0+dk, t0-0.18, z0), V3(PP[0][0]+dk, tops[0][2]-0.18, PP[0][1]), 0.7); }
    // (the first pole's arm runs along x, the run's across it: the wires go from one arm's insulators to the other's)
    for(let i=1;i<tops.length;i++){ const [x0, z0, t0]=tops[i-1], [x1, z1, t1]=tops[i];
      for(const dk of [-0.95, 0, 0.95]) wire(V3(x0+(i===1 ? dk : 0), t0-0.18, z0+(i===1 ? 0 : dk)), V3(x1, t1-0.18, z1+dk), 0.7); }
    const drop=(i, to)=>{ const [x, z, t]=tops[i]; C(0.24, 0.7, x, t-2.6, z+0.4, "#7a7d7a", 18); wire(V3(x, t-2.3, z+0.4), to, 1.2, 0.014); S(0.05, to.x, to.y, to.z, "#4a4a4a"); };
    const cobra=(i, dx, dz)=>{ const [x, z, t]=tops[i], L=Math.hypot(dx, dz), ex=x+dx, ez=z+dz;
      tubeE(V3(x, t-4.2, z), V3(ex, t-3.6, ez), 0.045, "#7a7d80"); RB(0.62, 0.16, 0.32, ex+dx/L*0.3, t-3.62, ez+dz/L*0.3, "#6a6d70", Math.atan2(dx, dz)+Math.PI/2, 0.05);
      push("lk_porch", boxGeo(0.44, 0.012, 0.22, 0), ex+dx/L*0.3, t-3.705, ez+dz/L*0.3, Math.atan2(dx, dz)+Math.PI/2, "#ffffff");
      const Lm={x:ex+dx/L*0.3, y:t-3.9, z:ez+dz/L*0.3, color:0xffd8a0, intensity:0, dist:24, decay:1.3, mothy:true}; LAMPS.push(Lm); NORTHRD.lamps.push(Lm); };
    cobra(0, 3.0, 3.0); cobra(1, 0, 4.2); cobra(4, 0, 4.2);
    drop(1, V3(772.1, Math.max(gy(772, -1905), LY)+3.0, -1905.12)); drop(4, V3(927.95, Math.max(gy(928, -1950), LY)+3.1, -1950.12));
    NORTHRD.tops=tops; }

  /* ---- the walls of the world round the clearing, the two places' grounds, the bank a step short of the water ---- */
  const BANK="THE BANK DROPS STRAIGHT INTO THE LAKE HERE", DOCK=[-1957.6, -1955.2];
  { const W=(x0, x1, z0, z1)=>addCol(x0, x1, z0, z1, -40, 300);
    W(R.x0-0.4, R.x0+0.4, R.z0, END);                                       // (the leg's west side, on from 14mb's)
    // (round 60: the lane north to the Saffron Lantern opens the road's north side at its mouth; the woods between the lane and the
    // bait shop, and the bait shop's lawn and the restaurant's, are one walkable ground, walled round the outside)
    { const CU=N.curry, CS=CU.site; W(R.x0, CU.road.x0, R.z0-0.4, R.z0+0.4); W(CU.road.x1, BS.x0, R.z0-0.4, R.z0+0.4);
      W(CS.x0-0.4, CS.x0+0.4, CS.z0, R.z0); if(!N.fun) W(CS.x0, shoreX(CS.z0)+0.4, CS.z0-0.4, CS.z0+0.4);   // (round 61: open north onto the fun park's road, 14ml walls on round it)
      for(let z=CS.z0; z<BS.z0-0.01; z+=2){ const z2=Math.min(BS.z0, z+2), a=shoreX(z), b=shoreX(z2); W(Math.min(a, b)-0.4, Math.max(a, b)+0.4, z, z2).msg=BANK; } }
    W(742.6, 743.4, R.z1, END);                                             // (the inside of the bend, where 14mb's east wall stops)
    W(743, HS.x0, R.z1-0.4, R.z1+0.4); W(HS.x1, BS.x0+0.4, R.z1-0.4, R.z1+0.4);
    W(HS.x0-0.4, HS.x0+0.4, HS.z0, HS.z1); W(HS.x1-0.4, HS.x1+0.4, HS.z0, HS.z1); W(HS.x0, HS.x1, HS.z1-0.4, HS.z1+0.4);
    for(let z=BS.z0; z<BS.z1-0.01; z+=2){ const z2=Math.min(BS.z1, z+2); if(z2>DOCK[0]+0.05 && z<DOCK[1]-0.05) continue; const a=shoreX(z), b=shoreX(z2); W(Math.min(a, b)-0.4, Math.max(a, b)+0.4, z, z2).msg=BANK; }
    { const a=shoreX(DOCK[0]-1), b=shoreX(DOCK[1]+1); W(Math.min(a, b)-0.4, Math.max(a, b)+0.4, DOCK[0]-1.0, DOCK[0]).msg=BANK; W(Math.min(a, b)-0.4, Math.max(a, b)+0.4, DOCK[1], DOCK[1]+1.0).msg=BANK; }
    addZone(R.x0, R.x1, R.z0, R.z1, Y-2, Y+12, "HOLLOW ROAD");
    addZone(N.curry.road.x1, BS.x0, N.curry.site.z1, R.z0, Y-4, Y+20, "HOLLOW ROAD");
    addZone(BS.x0, BS.x1, BS.z0, BS.z1, Y-4, Y+20, "HOLLOW ROAD BAIT & TACKLE");
    addZone(HS.x0, HS.x1, HS.z0, HS.z1, Y-4, Y+20, "THE COSMIC OWL"); }
  // the woods close in all round, real trees several rows deep (07 holds the shell low behind them)
  if(typeof FOREST!=="undefined"){ const q=_trng(1959);
    const tree=(sp, x, z, s)=>{ if(Terrain.lakeSD(x, z)<3.5) return; FOREST.plant(sp, x, z, {scale:s}); const r0=0.24*s, g=gy(x, z); addCol(x-r0, x+r0, z-r0, z+r0, g-0.5, g+6); };
    const row=(x0, z0, x1, z1, nx, nz)=>{ const L=Math.hypot(x1-x0, z1-z0), n=Math.max(1, Math.round(L/6.4));
      for(let k=0;k<=n;k++) for(const [dep, sp] of [[1.8, "edge"],[6.5, null],[11.5, null],[16.5, null]]){ if(q()<0.15) continue;
        const t=(k+q()*0.6)/n, x=x0+(x1-x0)*t+nx*(dep+q()*2.2), z=z0+(z1-z0)*t+nz*(dep+q()*2.2);
        tree(sp || (q()<0.3 ? "hemlock" : q()<0.45 ? "pine" : "hard"), x, z, 0.85+q()*0.4); } };
    { const CS=N.curry.site; row(R.x0-16, R.z0, CS.x0, R.z0, 0, -1); row(R.x0, R.z0, R.x0, END, -1, 0);
      row(CS.x0, R.z0-2, CS.x0, CS.z0, -1, 0); if(!N.fun) row(CS.x0-14, CS.z0, shoreX(CS.z0)-4, CS.z0, 0, -1);
      // (and the woods between the lane and the bait shop, open to walk in: trees scattered clear of the lane and the lot)
      for(let x=891; x<904; x+=4.2) for(let z=-1944; z>-1984; z-=4.4){ const tx=x+(q()-0.5)*1.8, tz=z+(q()-0.5)*1.8; if(distToPath(N.curry.path, tx, tz).d<6.5) continue; tree(q()<0.3 ? "hemlock" : q()<0.5 ? "edge" : "hard", tx, tz, 0.85+q()*0.35); }
      for(const [x, z] of [[958, -2046],[980, -2004],[891, -2014],[976, -2044]]) tree(q()<0.6 ? "lawn" : "edge", x, z, 0.85+q()*0.3); }
    row(745, R.z1, HS.x0-2, R.z1, 0, 1); row(HS.x1+2, R.z1, BS.x0-2, R.z1, 0, 1);
    row(HS.x0, HS.z0+2, HS.x0, HS.z1, -1, 0); row(HS.x1, HS.z0+2, HS.x1, HS.z1, 1, 0); row(HS.x0, HS.z1, HS.x1, HS.z1, 0, 1);
    // a few in the open: on the bait shop's lawn, and by the head shop's lot
    for(const [x, z] of [[956, -1966],[972, -1978],[960, -1930],[912, -1975],[766, -1890],[810, -1890]]) tree(q()<0.6 ? "lawn" : "edge", x, z, 0.85+q()*0.3);
    for(const [x, z] of [[927.4, -1951.0],[927.4, -1961.0],[769.0, -1905.6],[793.0, -1905.6]]) FOREST.plant("shrub", x, z, {scale:0.85, solid:false}); }

  /* ---- the road's signs: the curve ahead on the way up, each place's own at its mouth ---- */
  const post=(x, z, top, c)=>{ const g=gy(x, z); B(0.08, top, 0.08, x, g+top/2, z, c||"#a3a8aa"); addCol(x-0.06, x+0.06, z-0.06, z+0.06, g-0.5, g+top); return g; };
  { const x=EAST.beer.rx+3.4+1.3, z=-1892, g=post(x, z-0.08, 2.5);
    // (a square face turned a quarter round, its arrow drawn turned back, so the board is a diamond with no corners of canvas round it)
    const m=sign(0.54, 0.54, (c, W, H)=>{ c.fillStyle="#e8b828"; c.fillRect(0, 0, W, H); c.strokeStyle="#1a1a1a"; c.lineWidth=7; c.strokeRect(12, 12, W-24, H-24);
      c.translate(W/2, H/2); c.rotate(Math.PI/4); c.translate(-W/2, -H/2);
      c.lineWidth=16; c.beginPath(); c.moveTo(W*0.42, H*0.74); c.lineTo(W*0.42, H*0.5); c.quadraticCurveTo(W*0.42, H*0.36, W*0.58, H*0.36); c.stroke();
      c.fillStyle="#1a1a1a"; c.beginPath(); c.moveTo(W*0.58, H*0.24); c.lineTo(W*0.72, H*0.36); c.lineTo(W*0.58, H*0.48); c.fill(); }, x, g+2.2, z, 0, false, 240);
    m.rotation.z=Math.PI/4;
    ent(boxGeo(0.54, 0.54, 0.02), x, g+2.2, z-0.03, "#8d9294", 0, 0, Math.PI/4); }
  // the bait shop's board on two posts by its lot, read coming east (its posts beyond its ends)
  { const x=903.6, z=-1936.4, g=post(x, z-1.32, 3.2, "#5e4e3c"); post(x, z+1.32, 3.2, "#5e4e3c");
    B(0.08, 1.4, 2.5, x, g+2.35, z, "#2a3a2a");
    sign(2.4, 1.3, (c, W, H)=>{ c.fillStyle="#2a3a2a"; c.fillRect(0, 0, W, H); c.strokeStyle="#c8b878"; c.lineWidth=6; c.strokeRect(10, 10, W-20, H-20);
      say(c, "HOLLOW ROAD", W/2, H*0.24, W*0.78, H*0.16, "#c8b878", "700", "Georgia, serif"); say(c, "BAIT & TACKLE", W/2, H*0.48, W*0.8, H*0.26, "#e8d8a8", "800", "'Cooper Black', Georgia, serif");
      say(c, "LIVE BAIT · ICE · LICENSES", W/2, H*0.77, W*0.78, H*0.14, "#d8ccb0", "700", "Arial"); }, x-0.05, g+2.35, z, -Math.PI/2, false, 560); }
  // the owl's sign by its drive, facing the road (its posts behind it)
  { const x=HM.x0-1.6, z=-1918.4, g=post(x-1.0, z+0.12, 3.4, "#3a2a3a"); post(x+1.0, z+0.12, 3.4, "#3a2a3a");
    B(2.3, 1.3, 0.06, x, g+2.6, z+0.06, "#2a1a3a");
    sign(2.2, 1.2, (c, W, H)=>{ const gr=c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#3a1a5a"); gr.addColorStop(1, "#1a2a5a"); c.fillStyle=gr; c.fillRect(0, 0, W, H);
      c.fillStyle="#f2c83a"; c.beginPath(); c.arc(W*0.5, H*0.3, H*0.14, 0, 6.283); c.fill(); c.fillStyle="#3a1a5a"; c.beginPath(); c.arc(W*0.55, H*0.27, H*0.12, 0, 6.283); c.fill();
      say(c, "THE COSMIC OWL", W/2, H*0.6, W*0.8, H*0.2, "#f2a8e8", "800", "'Cooper Black', Georgia, serif"); say(c, "GLASS · GIFTS · CBD · 21+", W/2, H*0.82, W*0.76, H*0.12, "#a8e8e8", "700", "Arial"); },
      x, g+2.6, z, Math.PI, false, 520); }

  /* ================================================================ Hollow Road Bait & Tackle ================================================================ */
  const BX0=928, BX1=948, BZ0=-1962, BZ1=-1950, WT=0.2, GB=Math.max(gy(938, -1956), LY), FB=GB+0.22, EB=FB+3.2, ZMB=(BZ0+BZ1)/2, RISE=2.0;
  const SID="#4a5a44", TRIM="#c8b890", PINE="#9a7a50", ROOF="#3a3634";
  NORTHRD.FB=FB;
  // one wall run, as the Dive's (14mf): pieces of `bk` round the openings along a (x or z), across c0..c1, colliders with them
  const run=(bk, ax, c0, c1, a, b, y0, y1, ops, col, solid, inn, FL)=>{ let u=a;
    const piece=(p, q, h0, h1, deep)=>{ if(q-p<0.005 || h1-h0<0.005) return; let d0=c0, d1=c1; if(deep && inn){ if(inn===2){ d0-=0.01; d1+=0.01; } else if(inn>0) d1+=0.01; else d0-=0.01; }
      if(ax==="x") wallBox(bk, p, q, d0, d1, h0, h1, col, 0.6, FL); else wallBox(bk, d0, d1, p, q, h0, h1, col, 0.6, FL);
      if(solid) (ax==="x" ? addCol(p, q, c0, c1, h0, h1) : addCol(c0, c1, p, q, h0, h1)); };
    for(const o of ops.slice().sort((m, n)=>m[0]-n[0])){ piece(u, o[0], y0, y1); piece(o[0], o[1], inn===2 ? y0-0.012 : y0, o[2], true); piece(o[0], o[1], o[3], inn===2 ? y1+0.012 : y1-0.002, true); u=o[1]; }
    piece(u, b, y0, y1); };
  // a gabled box: walls of siding round their openings, a liner inside, gables on the x ends, the roof, corner boards, the trim, the glass
  const shed=(X0, X1, Z0, Z1, FL, EH, rise, OP, sid, trim, lin, roofC, zone, ceilC, bo, bi)=>{ const ZM=(Z0+Z1)/2, RG=EH+rise; bo=bo||"siding"; bi=bi||"wood";
    wallBox("concrete", X0-0.06, X1+0.06, Z0-0.06, Z1+0.06, FL-0.6, FL, "#8a867e", 0.6, FL);
    run(bo, "x", Z1-WT, Z1, X0, X1, FL-0.15, EH, OP.s, sid, true, 0, FL);
    run(bo, "x", Z0, Z0+WT, X0, X1, FL-0.15, EH, OP.n, sid, true, 0, FL);
    run(bo, "z", X1-WT, X1, Z0+WT, Z1-WT, FL-0.15, EH+0.002, OP.e, sid, true, 0, FL);
    run(bo, "z", X0, X0+WT, Z0+WT, Z1-WT, FL-0.15, EH+0.002, OP.w, sid, true, 0, FL);
    const IN={x0:X0+WT, x1:X1-WT, z0:Z0+WT, z1:Z1-WT};
    run(bi, "x", IN.z1-0.02, IN.z1, IN.x0, IN.x1, FL, EH-0.06, OP.s, lin, false, -1, FL);
    run(bi, "x", IN.z0, IN.z0+0.02, IN.x0, IN.x1, FL, EH-0.06, OP.n, lin, false, 1, FL);
    run(bi, "z", IN.x1-0.02, IN.x1, IN.z0+0.03, IN.z1-0.03, FL, EH-0.072, OP.e, lin, false, -1, FL);
    run(bi, "z", IN.x0, IN.x0+0.02, IN.z0+0.03, IN.z1-0.03, FL, EH-0.072, OP.w, lin, false, 1, FL);
    // the ceiling: boards across, under the roof
    B(IN.x1-IN.x0-0.06, 0.03, IN.z1-IN.z0-0.06, (IN.x0+IN.x1)/2, EH-0.045, ZM, ceilC);
    for(const [x1, s] of [[X0+WT, 1],[X1, -1]]){ const sh=new T.Shape(); sh.moveTo(Z0, EH+0.002); sh.lineTo(Z1, EH+0.002); sh.lineTo(ZM, RG-0.1); sh.lineTo(Z0, EH+0.002);
      const g=new T.ExtrudeGeometry(sh, {depth:WT, bevelEnabled:false}); g.applyMatrix4(new T.Matrix4().set(0,0,-1,x1, 0,1,0,0, 1,0,0,0, 0,0,0,1)); push(bo, g, 0, 0, 0, 0, sid); }
    const th=Math.atan(rise/((Z1-Z0)/2)), OV=0.45, run2=(Z1-Z0)/2+OV, L=run2/Math.cos(th);
    for(const s of [1, -1]){ const ez=ZM+s*run2, ey=RG-run2*Math.tan(th), mz=(ZM+ez)/2, my=(RG+ey)/2, nz=s*Math.sin(th), ny=Math.cos(th);
      push("shingle", boxGeo(X1-X0+0.9+(s<0 ? 0.014 : 0), 0.12, L), (X0+X1)/2, my-ny*0.06, mz-nz*0.06, 0, roofC, s*th);
      B(X1-X0+0.94, 0.2, 0.04, (X0+X1)/2, ey-0.12, ez+s*0.03, trim);
      C(0.06, X1-X0+0.9, (X0+X1)/2, ey-0.2, ez+s*0.1, "#6a6a62", 10, 0, 0, Math.PI/2); }
    B(X1-X0+0.97, 0.1, 0.36, (X0+X1)/2, RG+0.03, ZM, "#2a2826");
    for(const x0 of [X0-0.03, X1+0.03]) for(const s of [1, -1]){ const x=x0+(s<0 ? Math.sign(x0-(X0+X1)/2)*0.012 : 0), a=V3(x, EH-OV*Math.tan(th)-0.02, ZM+s*run2), b=V3(x, RG+0.02, ZM), d=b.clone().sub(a), Lr=d.length();
      ME.push({geo:boxGeo(0.04, Lr, 0.2), matrix:new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(V3(0,1,0), d.normalize()), V3(1,1,1)), color:new T.Color(trim)}); }
    addZone(X0, X1, Z0, Z1, FL-0.5, EH, zone, true);
    for(const [x, z] of [[X0, Z0],[X1, Z0],[X0, Z1],[X1, Z1]]) B(0.16, EH-FL+0.15-0.014, 0.16, x, (FL-0.15+EH-0.014)/2, z, trim);
    // trim round each opening (proud of the siding) and the glass set back in the wall, a sill under each window
    for(const [k, ops] of Object.entries(OP)) for(const o of ops){ const xw=(k==="s" || k==="n"), sg=(k==="s" || k==="e") ? 1 : -1, F=k==="s" ? Z1 : k==="n" ? Z0 : k==="e" ? X1 : X0;
      for(const [p, q2] of [[o[0]-0.06, o[0]-0.004],[o[1]+0.004, o[1]+0.06]]) xw ? B(q2-p, o[3]-o[2]+0.06, 0.03, (p+q2)/2, (o[2]+o[3]+0.06)/2, F+sg*0.015, trim) : B(0.03, o[3]-o[2]+0.06, q2-p, F+sg*0.015, (o[2]+o[3]+0.06)/2, (p+q2)/2, trim);
      xw ? B(o[1]-o[0]+0.16, 0.08, 0.04, (o[0]+o[1])/2, o[3]+0.044, F+sg*0.02, trim) : B(0.04, 0.08, o[1]-o[0]+0.16, F+sg*0.02, o[3]+0.044, (o[0]+o[1])/2, trim);
      if(o[4]==="win"){ xw ? push("glass", planeGeo(o[1]-o[0]-0.02, o[3]-o[2]-0.02, 0), (o[0]+o[1])/2, (o[2]+o[3])/2, F-sg*0.08, k==="s" ? 0 : Math.PI, "#ffffff")
                                   : push("glass", planeGeo(o[1]-o[0]-0.02, o[3]-o[2]-0.02, 0), F-sg*0.08, (o[2]+o[3])/2, (o[0]+o[1])/2, k==="e" ? Math.PI/2 : -Math.PI/2, "#ffffff");
        xw ? B(o[1]-o[0]+0.12, 0.05, 0.12, (o[0]+o[1])/2, o[2]-0.034, F+sg*0.04, trim) : B(0.12, 0.05, o[1]-o[0]+0.12, F+sg*0.04, o[2]-0.034, (o[0]+o[1])/2, trim); } }
    addFlat(IN.x0, IN.x1, IN.z0, IN.z1, FL);
    return IN; };
  // a floor of boards or squares, a canvas laid over the slab
  const floor=(IN, FL, draw, rep)=>{ const t=signTex(256, 256, draw); t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set((IN.x1-IN.x0)/rep, (IN.z1-IN.z0)/rep);
    const m=new T.Mesh(new T.PlaneGeometry(IN.x1-IN.x0-0.02, IN.z1-IN.z0-0.02), new T.MeshStandardMaterial({map:t, roughness:0.8, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1}));
    m.rotation.x=-Math.PI/2; m.position.set((IN.x0+IN.x1)/2, FL+0.006, (IN.z0+IN.z1)/2); m.receiveShadow=true; scene.add(m); };

  const OPB={s:[[937.0, 938.0, FB, FB+2.12, "door"],[929.6, 934.2, FB+0.9, FB+2.1, "win"],[940.8, 945.4, FB+0.9, FB+2.1, "win"]],
             e:[[-1958.6, -1957.6, FB, FB+2.12, "door"],[-1955.2, -1952.6, FB+1.0, FB+2.0, "win"]], n:[], w:[]};
  const IB=shed(BX0, BX1, BZ0, BZ1, FB, EB, RISE, OPB, SID, TRIM, PINE, ROOF, "HOLLOW ROAD BAIT & TACKLE · THE SHOP", "#8a6a44");
  floor(IB, FB, (c, W, H)=>{ for(let k=0;k<8;k++){ c.fillStyle=["#6a5038","#5e4630","#72563a","#644a32"][k%4]; c.fillRect(0, k*32, W, 32); c.fillStyle="#2a1e14"; c.fillRect(0, k*32, W, 2); c.fillRect(((k*97)%W), k*32, 2, 32); }
    for(let k=0;k<600;k++){ c.fillStyle="rgba(0,0,0,"+(0.04+(k%7)/90)+")"; c.fillRect((k*71)%W, (k*113)%H, 6+(k%9), 1); } }, 1.6);
  makeDoor(XF(937.02, BZ1-WT/2, 0), 0, FB+0.01, 0, "HOLLOW ROAD BAIT & TACKLE", true, 0, "vision", 0x3a4a3a); addFlat(937.0, 938.0, BZ1-WT-0.02, BZ1+0.02, FB);
  makeDoor(XF(BX1-WT/2, -1957.62, Math.PI/2), 0, FB+0.01, 0, "HOLLOW ROAD BAIT & TACKLE", false, 0, "steel", 0x4a5a44); addFlat(BX1-WT-0.02, BX1+0.02, -1958.6, -1957.6, FB);
  // the porch: boards on joists along the front at the floor's height, a step down onto the lot, a shed roof on posts
  { const PZ0=BZ1+0.07, PZ1=BZ1+2.6, n=Math.floor((BX1-BX0+0.4)/0.15);
    for(let k=0;k<n;k++) B(0.14, 0.04, PZ1-PZ0, BX0-0.2+0.075+k*0.15, FB-0.02, (PZ0+PZ1)/2, k%6 ? "#7a6a52" : "#6a5a44");
    B(BX1-BX0+0.4, FB-GB+0.2, 0.06, (BX0+BX1)/2, (FB-0.04+GB-0.2)/2, PZ1-0.02, "#4a3e30");
    B(BX1-BX0+0.388, (FB-LY)/2+0.02, 0.36, (BX0+BX1)/2, LY+(FB-LY)/4-0.01, PZ1+0.17, "#6a5a44");
    addFlat(BX0-0.2, BX1+0.2, BZ1, PZ1, FB); addFlat(BX0-0.2, BX1+0.2, PZ1, PZ1+0.34, (FB+LY)/2);
    const PT=EB-0.35, PL=EB-0.85;
    for(const x of [BX0-0.1, BX0+5, 938.9, BX1-5, BX1+0.1]){ B(0.12, PL-FB, 0.12, x, (FB+PL)/2, PZ1-0.12, "#c8b890"); addCol(x-0.06, x+0.06, PZ1-0.18, PZ1-0.06, FB, PL); }
    B(BX1-BX0+0.5, 0.16, 0.14, (BX0+BX1)/2, PL+0.08, PZ1-0.12, TRIM);
    { const th=Math.atan2(PT-PL, PZ1-BZ1), L=Math.hypot(PT-PL, PZ1-BZ1+0.3); push("shingle", boxGeo(BX1-BX0+0.6, 0.08, L), (BX0+BX1)/2, (PT+PL)/2+0.12, (BZ1+PZ1)/2+0.15, 0, ROOF, th); }
    addRoof(BX0-0.3, BX1+0.3, BZ1, PZ1+0.2, PT+0.1);
    // the bench by the door, and the old-timer's spot on it
    for(const x of [933.2, 934.9]) B(0.06, 0.44, 0.38, x, FB+0.22, BZ1+0.42, "#5a4a36");
    B(1.9, 0.05, 0.42, 934.05, FB+0.46, BZ1+0.42, "#7a5a3a"); for(const h of [0.6, 0.86]) B(1.9, 0.08, 0.04, 934.05, FB+h, BZ1+0.19, "#7a5a3a"); for(const x of [933.2, 934.9]) B(0.05, 0.5, 0.04, x, FB+0.7, BZ1+0.17, "#5a4a36");
    addColOB(934.05, BZ1+0.42, 0, 0.95, 0.21, FB, FB+0.46);
    addSeat(933.5, BZ1+0.42, FB, Math.PI, "THE BENCH ON THE PORCH"); addSeat(934.6, BZ1+0.42, FB, Math.PI, "THE BENCH ON THE PORCH");
    // the ice chest: the old blue merchandiser, ICE across its front
    { const x=940.2, z=BZ1+0.62; RB(1.3, 1.5, 0.8, x, FB+0.75, z, "#2a5a8a", 0, 0.04); B(1.1, 0.04, 0.02, x, FB+1.3, z+0.41, "#c8d0d8", 0, CH);
      sign(1.1, 0.5, (c, W, H)=>{ c.fillStyle="#2a5a8a"; c.fillRect(0, 0, W, H); say(c, "ICE", W/2, H*0.46, W*0.7, H*0.62, "#d8e0e8", "800", "Impact, 'Arial Black', Arial"); say(c, "SELF SERVE · PAY INSIDE", W/2, H*0.86, W*0.74, H*0.12, "#d8e0e8", "700"); }, x, FB+0.85, z+0.415, 0, false, 300);
      addCol(x-0.66, x+0.66, z-0.41, z+0.41, FB-0.05, FB+1.5); }
    // the pop machine, lit
    { const x=945.6, z=BZ1+0.56; RB(1.0, 1.85, 0.75, x, FB+0.925, z, "#9a2a22", 0, 0.03); addCol(x-0.51, x+0.51, z-0.38, z+0.38, FB-0.05, FB+1.85);
      sign(0.62, 1.2, (c, W, H)=>{ c.fillStyle="#1a1a1a"; c.fillRect(0, 0, W, H); for(let k=0;k<6;k++){ c.fillStyle=["#c83a2a","#3a7a3a","#d8a83a","#2a4a8a","#8a2a6a","#c8c0b0"][k]; c.fillRect(W*0.12, H*(0.08+k*0.14), W*0.5, H*0.1); }
        say(c, "COLD POP", W*0.5, H*0.95, W*0.74, H*0.06, "#e8e0c8", "700"); }, x-0.12, FB+1.05, z+0.385, 0, true, 160); }
    // the porch light
    { const L={x:937.5, y:EB-0.5, z:BZ1+1.2, color:0xffd8a0, intensity:0, dist:9, decay:1.6, mothy:true}; LAMPS.push(L); NORTHRD.lamps.push(L);
      C(0.09, 0.12, 937.5, PL-0.1, BZ1+1.2, "#2a2a2a", 10); push("rn_glow", new T.SphereGeometry(0.07, 10, 8), 937.5, PL-0.2, BZ1+1.2, 0, "#ffffff"); }
    // the shop's name, a board standing on the porch roof's front edge
    { B(6.2, 0.9, 0.06, 938, PL+0.6, PZ1+0.4, "#2a3a2a");
      sign(6.0, 0.8, (c, W, H)=>{ c.fillStyle="#2a3a2a"; c.fillRect(0, 0, W, H); say(c, "HOLLOW ROAD BAIT & TACKLE", W/2, H*0.5, W*0.84, H*0.56, "#e8d8a8", "800", "'Cooper Black', Georgia, serif"); }, 938, PL+0.6, PZ1+0.442, 0, false, 1200);
      for(const x of [936.0, 940.0]) B(0.06, 0.06, 0.5, x, PL+0.3, PZ1+0.2, "#2a2a2a"); } }
  // LIVE BAIT on the gable toward the road
  { sign(2.4, 1.0, (c, W, H)=>{ c.fillStyle="#c8b890"; c.fillRect(0, 0, W, H); say(c, "LIVE BAIT", W/2, H*0.42, W*0.8, H*0.46, "#8a2a1a", "800", "Impact, 'Arial Black', Arial"); say(c, "MINNOWS · CRAWLERS", W/2, H*0.8, W*0.76, H*0.16, "#2a3a2a", "700"); },
      BX0-0.035, EB+0.7, ZMB, -Math.PI/2, false, 480); }
  // neon in the windows, facing out
  sign(1.5, 0.6, (c, W, H)=>{ c.fillStyle="#0a0a0a"; c.fillRect(0, 0, W, H); c.shadowColor="#3aff6a"; c.shadowBlur=16; say(c, "LIVE BAIT", W/2, H*0.5, W*0.8, H*0.56, "#8aff9a", "800", "'Brush Script MT', cursive"); c.shadowBlur=0; },
    931.9, FB+1.55, BZ1-WT-0.06, 0, true, 420);
  sign(0.9, 0.4, (c, W, H)=>{ c.fillStyle="#0a0a0a"; c.fillRect(0, 0, W, H); c.shadowColor="#ff3a3a"; c.shadowBlur=14; say(c, "OPEN", W/2, H/2, W*0.7, H*0.6, "#ff6a5a", "800", "Arial"); c.shadowBlur=0; },
    943.1, FB+1.5, BZ1-WT-0.06, 0, true, 260);
  // the back stoop down to the lawn
  push("concrete", boxGeo(1.2, FB-GB+0.3-0.012, 1.6), BX1+0.6, (FB-0.012+GB-0.3)/2, -1958.1, 0, "#8a867e"); addFlat(BX1, BX1+1.2, -1958.9, -1957.3, FB);

  /* ---- inside the bait shop ---- */
  { const F=FB, X=IB, q=_trng(808);
    // the minnow tanks along the west wall: three of them, the water dark green, the minnows in it, the bubblers' lines from the pump
    for(const z of [-1952.3, -1954.1, -1955.9]){ const x=(X.x0+0.05+X.x0+0.83)/2, w=0.78, d=1.6;
      for(const [dx, dz, ww, dd] of [[-w/2+0.02, 0, 0.04, d],[w/2-0.02, 0, 0.04, d],[0, -d/2+0.02, w-0.08, 0.04],[0, d/2-0.02, w-0.08, 0.04]]) B(ww, 0.8, dd, x+dx, F+0.4, z+dz, "#3a5a6a");
      B(w-0.08, 0.06, d-0.08, x, F+0.03, z, "#2a3a44");
      B(w-0.09, 0.012, d-0.09, x, F+0.66, z, "#3a5a48", 0, GL);
      gndTag("held:tank", ME, ()=>{ for(let k=0;k<14;k++) B(0.05, 0.012, 0.012, x+(q()-0.5)*(w-0.2), F+0.45+q()*0.15, z+(q()-0.5)*(d-0.2), "#8a8a80", q()*3); });   // (the minnows, in the tank's water)
      tubeE(V3(X.x0+0.06, F+1.25, z), V3(x, F+0.9, z), 0.006, "#5a6a6a"); tubeE(V3(x, F+0.9, z), V3(x, F+0.5, z+0.3), 0.006, "#5a6a6a");
      B(0.08, 0.04, 0.3, x+w/2+0.02, F+0.82, z, "#c8c0a8"); }
    B(0.14, 0.18, 0.24, X.x0+0.09, F+1.32, -1954.1, "#2a2a2a"); C(0.01, 3.9, X.x0+0.06, F+1.25, -1954.1, "#5a6a6a", 6, Math.PI/2);
    addCol(X.x0, X.x0+0.86, -1956.8, -1951.4, F-0.05, F+0.8);
    { B(0.03, 1.1, 3.6, X.x0+0.035, F+1.95, -1954.1, "#3a2a1a");
      sign(3.4, 1.0, (c, W, H)=>{ c.fillStyle="#2a2a2a"; c.fillRect(0, 0, W, H); say(c, "LIVE BAIT", W/2, H*0.18, W*0.6, H*0.2, "#e8d878", "800", "'Cooper Black', Georgia, serif");
          const L=[["FATHEADS","$4 DOZ"],["SHINERS","$6 DOZ"],["CREEK CHUBS","$7 DOZ"],["NIGHTCRAWLERS","$5 FLAT"],["WAXWORMS","$4 CUP"],["LEECHES","$6 DOZ"]];
          L.forEach((l, i)=>{ const col=i%2, row=(i/2)|0; say(c, l[0], W*(0.27+col*0.46), H*(0.43+row*0.19), W*0.3, H*0.13, "#d8d0c0", "700", "Arial"); say(c, l[1], W*(0.27+col*0.46), H*(0.52+row*0.19), W*0.22, H*0.08, "#a8d8a8", "700", "Arial"); }); },
        X.x0+0.062, F+1.95, -1954.1, Math.PI/2, false, 720); }
    // the crawler cooler: an upright glass door, cups of crawlers and waxies on its shelves, lit inside
    { const x=X.x0+0.4, z=-1958.7, w=0.72, d=1.4;
      B(w, 2.0, 0.04, x, F+1.0, z-d/2+0.02, "#c8c4b8"); B(w, 2.0, 0.04, x, F+1.0, z+d/2-0.02, "#c8c4b8"); B(0.04, 2.0, d-0.08, x-w/2+0.02, F+1.0, z, "#c8c4b8");
      B(w+0.008, 0.08, d+0.008, x, F+0.04, z, "#3a3a3a"); B(w+0.008, 0.208, d+0.008, x, F+1.904, z, "#c8c4b8");
      for(const h of [0.45, 0.85, 1.25, 1.62]){ B(w-0.1, 0.02, d-0.1, x, F+h, z, "#8a8a8a", 0, CH);
        for(let k=0;k<12;k++) CN(0.045, 0.035, 0.08, x-0.2+(k%3)*0.18, F+h+0.05, z-0.5+((k/3)|0)*0.32, "#d8d0c0", 10); }
      push("glass", planeGeo(d-0.12, 1.66, 0), x+w/2-0.02, F+1.02, z, Math.PI/2, "#ffffff");
      B(0.04, 1.74, 0.05, x+w/2-0.01, F+1.02, z-d/2+0.06, "#9a9a9a", 0, CH); B(0.04, 1.74, 0.05, x+w/2-0.01, F+1.02, z+d/2-0.06, "#9a9a9a", 0, CH);
      B(0.04, 0.05, d-0.06, x+w/2-0.01, F+0.17, z, "#9a9a9a", 0, CH); B(0.04, 0.05, d-0.06, x+w/2-0.01, F+1.87, z, "#9a9a9a", 0, CH);
      B(0.03, 0.03, d-0.2, x+w/2-0.04, F+1.78, z, "#e8f0f0", 0, GLW);
      sign(1.3, 0.18, (c, W, H)=>{ c.fillStyle="#2a5a3a"; c.fillRect(0, 0, W, H); say(c, "CRAWLERS · WAXIES · LEECHES", W/2, H/2, W*0.84, H*0.6, "#e8e0c8", "800"); }, x+w/2+0.012, F+1.9, z, Math.PI/2, false, 520);
      addCol(x-w/2, x+w/2, z-d/2, z+d/2, F-0.05, F+2.0); }
    // the chest freezer of frozen bait
    { const x=X.x0+0.86, z=-1960.85; RB(0.86, 0.88, 1.6, x, F+0.44, z, "#c8c4b8", Math.PI/2, 0.04); B(0.9, 0.05, 0.04, x, F+0.8, z+0.45, "#8a8a8a", 0, CH);
      sign(0.9, 0.2, (c, W, H)=>{ c.fillStyle="#2a4a7a"; c.fillRect(0, 0, W, H); say(c, "FROZEN BAIT", W/2, H/2, W*0.8, H*0.6, "#d8e0e8", "800"); }, x, F+0.5, z+0.446, 0, false, 300);
      addCol(x-0.8, x+0.8, z-0.43, z+0.43, F-0.05, F+0.9); }
    // the rod rack along the north wall: a base, a rail, the rods standing in it, their reels
    { const x0=931.0, x1=937.0, z=X.z0+0.34;
      B(x1-x0, 0.12, 0.34, (x0+x1)/2, F+0.06, z, "#5a4a36"); B(x1-x0, 0.06, 0.1, (x0+x1)/2, F+1.1, X.z0+0.1, "#5a4a36");
      for(const x of [x0+0.05, x1-0.05]) B(0.06, 1.1, 0.06, x, F+0.6, X.z0+0.1, "#5a4a36");
      for(let k=0;k<26;k++){ const x=x0+0.14+k*(x1-x0-0.28)/25, L=1.8+q()*0.3, top=V3(x+(q()-0.5)*0.04, F+0.12+L, X.z0+0.06), bot=V3(x, F+0.12, z);
        tubeE(bot, top, 0.006+q()*0.002, ["#1a1a1a","#3a2a1a","#2a3a5a","#5a1a1a"][k%4]);
        const hh=V3().lerpVectors(bot, top, 0.12); tubeE(bot, hh, 0.014, "#a8875a");
        if(k%3!==2){ const rp=V3().lerpVectors(bot, top, 0.15); C(0.035, 0.04, rp.x, rp.y, rp.z+0.06, ["#8a8a8a","#2a2a2a","#c8a84a"][k%3], 12, Math.PI/2, 0, 0, CH); } }
      addCol(x0, x1, X.z0, X.z0+0.52, F-0.05, F+2.0);
      sign(2.2, 0.3, (c, W, H)=>{ c.fillStyle="#3a2a1a"; c.fillRect(0, 0, W, H); say(c, "RODS · COMBOS · REPAIRS", W/2, H/2, W*0.84, H*0.56, "#e8d8a8", "800"); }, (x0+x1)/2, F+2.45, X.z0+0.04, 0, false, 520); }
    // the lure wall: pegboard full of cards, the muskie mounted over it
    { const x0=937.6, x1=943.2, xm=(x0+x1)/2, zb=X.z0+0.045;
      B(x1-x0, 1.7, 0.02, xm, F+1.35, zb, "#8a7a5a");
      for(let k=0;k<4;k++) AP((x1-x0)/4-0.04, 1.62, 28+k, x0+(k+0.5)*(x1-x0)/4, F+1.35, zb+0.025, 0);
      // the muskie: a long body, its fins, the tail, on its plaque
      B(1.6, 0.42, 0.04, xm, F+2.62, zb+0.005, "#5a3a22");
      ent(new T.SphereGeometry(0.5, 16, 10).scale(1.25, 0.16, 0.1), xm, F+2.62, zb+0.09, "#6a7a4a");
      ent(new T.ConeGeometry(0.12, 0.26, 4).scale(1, 1, 0.3), xm+0.7, F+2.62, zb+0.09, "#5a6a3a", 0, 0, -Math.PI/2);
      ent(new T.ConeGeometry(0.05, 0.12, 4).scale(1, 1, 0.3), xm-0.05, F+2.74, zb+0.09, "#5a6a3a", 0, 0, 0.6);
      S(0.02, xm-0.52, F+2.65, zb+0.135, "#1a1a1a"); }
    // two gondolas of tackle across the middle: a spine, shelves both sides, what is on them
    for(const gz of [-1954.0, -1957.2]){ const x0=931.0, x1=939.0, xm=(x0+x1)/2;
      B(x1-x0, 0.12, 0.9, xm, F+0.06, gz, "#3a3a3e"); B(x1-x0, 1.5, 0.04, xm, F+0.85, gz, "#8a7a5a"); B(x1-x0+0.04, 0.04, 0.92, xm, F+1.6, gz, "#3a3a3e");
      for(const x of [x0, x1]) B(0.04, 1.6, 0.92, x, F+0.8, gz, "#3a3a3e");
      for(const s of [-1, 1]) for(const h of [0.3, 0.75, 1.2]){ B(x1-x0-0.1, 0.025, 0.4, xm, F+h, gz+s*0.23, "#5a5a5e", 0, CH);
        for(let x=x0+0.15; x<x1-0.5; ){ const kind=(q()*5)|0, z=gz+s*0.23;        // (round 67: to 0.5 short of the end, so nothing hangs off it)
          if(kind===0){ const w=0.36+q()*0.12; RB(w, 0.12+q()*0.06, 0.24, x+w/2, F+h+0.08, z, ["#3a6a3a","#5a5a5e","#c84a2a","#2a4a7a"][(q()*4)|0], 0, 0.02); x+=w+0.04; }
          else if(kind===1){ for(let k=0;k<4;k++) C(0.04, 0.05, x+0.05+k*0.09, F+h+0.04, z, ["#3a8a8a","#c8c0a8","#5a7a3a","#d8a83a"][k], 12, Math.PI/2, Math.PI/2); x+=0.4; }
          else if(kind===2){ B(0.4, 0.1, 0.3, x+0.2, F+h+0.06, z, "#8a7a5a"); for(let k=0;k<6;k++){ S(0.025, x+0.06+k*0.06, F+h+0.12, z-0.05, "#c83a2a"); S(0.024, x+0.06+k*0.06, F+h+0.135, z+0.05, "#d8d0c0"); } x+=0.44; }
          else if(kind===3){ for(let k=0;k<5;k++) B(0.07, 0.18, 0.015, x+0.04+k*0.08, F+h+0.1, z+s*0.06, ["#c83a8a","#3a8ac8","#c8a83a","#3ac85a","#8a3ac8"][(k+((q()*5)|0))%5]); x+=0.44; }
          else { B(0.34, 0.08, 0.26, x+0.17, F+h+0.05, z, "#4a4a4e"); for(let k=0;k<5;k++) S(0.018, x+0.04+k*0.065, F+h+0.1, z, "#6a6a70", CH); x+=0.38; } } }
      addCol(x0-0.02, x1+0.02, gz-0.46, gz+0.46, F-0.05, F+1.62);
      // an end cap: landing nets standing in a bucket, a sign over them
      { const x=x1+0.32; C(0.18, 0.4, x, F+0.2, gz, "#5a5a5e", 14); for(let k=0;k<3;k++){ const a=k*0.6-0.6, top=V3(x+Math.sin(a)*0.14, F+1.5, gz+Math.cos(a)*0.2-0.2);
          tubeE(V3(x, F+0.3, gz), top, 0.012, "#2a2a2a"); ent(new T.TorusGeometry(0.22, 0.012, 6, 18), top.x, top.y+0.2, top.z, "#3a3a3a", 0, a, 0);
          ent(new T.ConeGeometry(0.21, 0.34, 12, 1, true), top.x, top.y+0.04, top.z, "#3a4a3a", 0, 0, 0, GL); }
        addCol(x-0.2, x+0.25, gz-0.32, gz+0.32, F-0.05, F+1.5); } }
    // the life jackets and waders by the door
    // (round 67: the rail against the wall, the jackets hung from it; they hung under it in the air)
    { B(1.3, 0.04, 0.04, 928.95, F+1.7, X.z1-0.048, "#5a5a5e", 0, CH);
      for(let k=0;k<5;k++) RB(0.3, 0.48, 0.12, 928.47+k*0.24, F+1.437, X.z1-0.09, ["#e86a2a","#c83a2a","#e8a82a","#2a5a8a"][k%4], 0.0, 0.03);
      addCol(928.25, 929.6, X.z1-0.22, X.z1, F+0.9, F+1.75);
      for(const x of [934.55, 934.85]){ B(0.16, 0.9, 0.12, x, F+0.56, X.z1-0.12, "#3a4a3a"); B(0.18, 0.12, 0.28, x, F+0.06, X.z1-0.2, "#2a2a2a"); }
      addCol(934.4, 935.0, X.z1-0.34, X.z1, F-0.05, F+1.0); }
    // the counter, along the east side; the till, a jar of jerky, bobbers in a bowl, the license book; the coffee behind it
    { const x0=943.6, x1=944.4, z0=-1956.4, z1=-1951.6, xm=(x0+x1)/2, zm=(z0+z1)/2;
      B(x1-x0, 0.92, z1-z0, xm, F+0.46, zm, "#6a5038"); RB(x1-x0+0.1, 0.05, z1-z0+0.1, xm, F+0.945, zm, "#8a6a44", 0, 0.015);
      addCol(x0-0.05, x1+0.05, z0-0.05, z1+0.05, F-0.05, F+0.97);
      RB(0.4, 0.14, 0.36, xm, F+1.04, -1952.6, "#3a3a3e", 0, 0.02); B(0.3, 0.2, 0.03, xm+0.05, F+1.2, -1952.6, "#1a2a2a", Math.PI/2);
      CN(0.09, 0.09, 0.22, xm-0.1, F+1.08, -1953.6, "#a8b8b8", 14, GL); B(0.05, 0.12, 0.012, xm-0.1, F+1.03, -1953.6, "#7a3a1a");
      CN(0.14, 0.1, 0.08, xm, F+1.01, -1954.5, "#5a4a36", 14); for(let k=0;k<7;k++) S(0.022, xm+(q()-0.5)*0.14, F+1.06, -1954.5+(q()-0.5)*0.14, k%2 ? "#c83a2a" : "#d8d0c0");
      B(0.3, 0.03, 0.42, xm, F+0.985, -1955.6, "#c8b890");
      sign(0.8, 0.26, (c, W, H)=>{ c.fillStyle="#2a4a2a"; c.fillRect(0, 0, W, H); say(c, "FISHING LICENSES", W/2, H*0.38, W*0.84, H*0.32, "#e8d8a8", "800"); say(c, "SOLD HERE · TROUT STAMPS", W/2, H*0.76, W*0.74, H*0.18, "#c8c0a0", "700"); }, x0-0.012, F+0.72, -1955.2, -Math.PI/2, false, 320);
      // behind it: the coffee pot on a shelf, cups, the radio, the calendar and the wall of fame
      B(0.4, 0.04, 1.2, X.x1-0.23, F+1.0, -1951.85, "#6a5038"); addCol(X.x1-0.43, X.x1, -1952.45, -1951.25, F-0.05, F+1.02);
      for(const z of [-1952.35, -1951.85, -1951.35]) B(0.04, 0.98, 0.04, X.x1-0.39, F+0.49, z, "#5a4a36");
      CN(0.07, 0.08, 0.18, X.x1-0.23, F+1.11, -1952.2, "#2a2a2a", 12); CN(0.06, 0.07, 0.12, X.x1-0.23, F+1.08, -1952.2, "#6a4a3a", 12, GL);
      for(let k=0;k<3;k++) CN(0.035, 0.03, 0.08, X.x1-0.23, F+1.06, -1951.95+k*0.12, "#c8c0b0", 10);
      RB(0.3, 0.18, 0.14, X.x1-0.23, F+1.11, -1951.45, "#5a3a22", Math.PI/2, 0.02);
      NORTHRD.radios.push({x:X.x1-0.23, y:F+1.11, z:-1951.45, station:2, house:"HOLLOW ROAD BAIT & TACKLE", zone:"HOLLOW ROAD BAIT & TACKLE · THE SHOP", vol:0.5, reach:12});
      AP(0.6, 0.74, 33, X.x1-0.035, F+1.8, -1951.6, -Math.PI/2); AP(0.6, 0.6, 34, X.x1-0.035, F+1.5, -1956.4, -Math.PI/2);
      AP(1.0, 1.0, 32, 935.7, F+1.6, X.z1-0.035, Math.PI); }
    // the bench inside by the door, under the window: where the regulars sit with their coffee
    { const x0=938.4, x1=940.4, z=X.z1-0.3; B(x1-x0, 0.05, 0.4, (x0+x1)/2, F+0.46, z, "#6a5038"); for(const x of [x0+0.1, x1-0.1]) B(0.06, 0.44, 0.36, x, F+0.22, z, "#5a4a36");
      addColOB((x0+x1)/2, z, 0, (x1-x0)/2, 0.2, F, F+0.46);
      addSeat(938.9, z, F, 0, "THE BENCH BY THE DOOR"); addSeat(939.9, z, F, 0, "THE BENCH BY THE DOOR"); }
    // the canoe hung upside down from the ceiling over the gondolas, on its straps
    { const cx=935.0, cz=-1955.6, cy=EB-0.62;
      ent(new T.SphereGeometry(0.5, 24, 8, 0, Math.PI*2, 0, Math.PI/2).scale(4.6, 0.7, 0.86), cx, cy, cz, "#3a6a3a");
      B(4.4, 0.03, 0.06, cx, cy-0.01, cz-0.41, "#8a6a44"); B(4.4, 0.03, 0.06, cx, cy-0.01, cz+0.41, "#8a6a44");
      for(const x of [cx-1.4, cx+1.4]){ B(0.05, EB-cy-0.06, 0.03, x, (EB-0.06+cy)/2+0.15, cz-0.45, "#2a2a2a"); B(0.05, EB-cy-0.06, 0.03, x, (EB-0.06+cy)/2+0.15, cz+0.45, "#2a2a2a"); } }
    // the lights: three fixtures down the room, two lamps
    for(const x of [932.0, 938.0, 944.0]){ B(1.3, 0.08, 0.3, x, EB-0.1, ZMB, "#c8c4b8"); B(1.2, 0.02, 0.2, x, EB-0.15, ZMB, "#f2f0e8", 0, GLW); }
    for(const x of [933.0, 943.0]) LAMPS.push({x:x, y:EB-0.4, z:ZMB, color:0xfff0d8, intensity:0.85, dist:9, decay:1.6, indoor:true}); }

  /* ---- out back: the lawn down to the dock, the kayak rack, the fish-cleaning table, a picnic table by the water ---- */
  { const SX=shoreX((DOCK[0]+DOCK[1])/2), ZM=(DOCK[0]+DOCK[1])/2, X0=SX-1.2, X1=SX+10.0, TE=[X1, X1+2.4, ZM-6.0, ZM+6.0], WY=LAKESIDE.WY, DY=LAKESIDE.DY;
    const deck=(x0, x1, z0, z1)=>{ LAKESIDE.docks.push({x0:x0, x1:x1, z0:z0, z1:z1, y:DY}); addFlat(x0, x1, z0, z1, DY);
      const al=(x1-x0)>(z1-z0), n=Math.floor((al ? x1-x0 : z1-z0)/0.16);
      for(let k=0;k<n;k++){ const t=(k+0.5)/n; al ? B(0.145, 0.05, z1-z0, x0+(x1-x0)*t, DY-0.025, (z0+z1)/2, k%5 ? "#8a7a62" : "#7a6a54") : B(x1-x0, 0.05, 0.145, (x0+x1)/2, DY-0.025, z0+(z1-z0)*t, k%5 ? "#8a7a62" : "#7a6a54"); }
      for(const sd of [0, 1]) al ? B(x1-x0, 0.2, 0.08, (x0+x1)/2, DY-0.15, sd ? z1+0.04 : z0-0.04, "#5a4a36") : B(0.08, 0.2, z1-z0, sd ? x1+0.04 : x0-0.04, DY-0.15, (z0+z1)/2, "#5a4a36"); };
    deck(X0, X1, DOCK[0], DOCK[1]); deck(TE[0], TE[1], TE[2], TE[3]);
    const piling=(x, z)=>{ const bed=Math.min(gy(x, z), WY-0.5); C(0.12, DY+0.6-bed, x, (DY+0.6+bed)/2, z, "#5a4a36", 12); C(0.13, 0.04, x, DY+0.62, z, "#4a3a2a", 12); addCol(x-0.13, x+0.13, z-0.13, z+0.13, DY-1.2, DY+0.62); };
    for(let x=X0+2.5; x<X1-0.5; x+=4.0) for(const z of [DOCK[0]-0.16, DOCK[1]+0.16]) piling(x, z);
    for(const z of [TE[2], TE[2]+4.0, TE[3]-4.0, TE[3]]) for(const x of [TE[0]-0.16, TE[1]+0.16]) if(Math.abs(z-ZM)>2) piling(x, z);
    for(let z=TE[2]+1.2; z<TE[3]-1; z+=3.0) for(const x of [TE[1]-0.12, TE[0]+0.12]) if(Math.abs(z-ZM)>1.6) B(0.3, 0.04, 0.06, x, DY+0.06, z, "#8a8d90", Math.PI/2, CH);
    { const Ed=(x0, x1, z0, z1)=>addCol(x0, x1, z0, z1, DY-1.2, DY+0.9);
      Ed(X0+1.4, X1, DOCK[0]-0.07, DOCK[0]+0.07); Ed(X0+1.4, X1, DOCK[1]-0.07, DOCK[1]+0.07);
      Ed(TE[0]-0.07, TE[0]+0.07, TE[2], DOCK[0]); Ed(TE[0]-0.07, TE[0]+0.07, DOCK[1], TE[3]); Ed(TE[1]-0.07, TE[1]+0.07, TE[2], TE[3]);
      Ed(TE[0], TE[1], TE[2]-0.07, TE[2]+0.07); Ed(TE[0], TE[1], TE[3]-0.07, TE[3]+0.07);
      for(const z of [DOCK[0]-0.6, DOCK[1]+0.6]) for(let k=0;k<3;k++){ const s=0.3+rr()*0.2; ent(new T.DodecahedronGeometry(s, 0), SX-1.5+k*0.7, WY+0.1+s*0.3, z+(rr()-0.5)*0.3, ["#8a847a","#7a7468","#6a665e"][k%3], rr()*3, rr()*3); } }
    addZone(X0, TE[1], TE[2], TE[3], WY-1, WY+6, "HOLLOW ROAD BAIT & TACKLE · THE DOCK");
    // the sign at the end for anyone coming in by water, a lamp on a post at the T, and a bucket by a folding stool
    { const x=TE[1]-0.1, z=ZM; B(0.1, 1.6, 0.1, x, DY+0.8, z+0.9, "#5a4a36"); B(0.1, 1.6, 0.1, x, DY+0.8, z-0.9, "#5a4a36"); addCol(x-0.06, x+0.06, z-0.96, z+0.96, DY-0.5, DY+1.6);
      B(0.06, 0.66, 1.86, x-0.07, DY+1.25, z, "#2a3a2a");
      sign(1.8, 0.56, (c, W, H)=>{ c.fillStyle="#2a3a2a"; c.fillRect(0, 0, W, H); say(c, "BAIT & TACKLE", W/2, H*0.38, W*0.8, H*0.34, "#e8d8a8", "800", "Georgia, serif"); say(c, "GAS UP AT THE MARINA · BAIT HERE", W/2, H*0.76, W*0.8, H*0.16, "#d8ccb0", "700"); },
        x, DY+1.25, z, Math.PI/2, false, 520);
      C(0.05, 2.3, TE[0]+0.2, DY+1.15, TE[2]+0.4, "#2a2a2e", 8); S(0.11, TE[0]+0.2, DY+2.35, TE[2]+0.4, "#2a2a2e");
      push("rn_glow", new T.SphereGeometry(0.08, 10, 8), TE[0]+0.2, DY+2.25, TE[2]+0.4, 0, "#ffffff");
      const L={x:TE[0]+0.2, y:DY+2.1, z:TE[2]+0.4, color:0xffd8a0, intensity:0, dist:10, decay:1.6, mothy:true}; LAMPS.push(L); NORTHRD.lamps.push(L);
      addCol(TE[0]+0.13, TE[0]+0.27, TE[2]+0.33, TE[2]+0.47, DY-0.5, DY+2.4);
      CN(0.15, 0.13, 0.36, TE[0]+1.0, DY+0.18, TE[3]-1.0, "#c8c0a8", 14); }
    NORTHRD.dock={x0:X0, x1:X1, tx0:TE[0], tx1:TE[1], z0:TE[2], z1:TE[3], zm:ZM, y:DY};
    // the kayak rack: a frame, three kayaks on it
    { const x=955.0, z=-1962.6, g=gy(x, z);
      for(const dz of [-1.4, 1.4]){ B(0.08, 1.4, 0.08, x-0.5, g+0.7, z+dz, "#5a4a36"); B(0.08, 1.4, 0.08, x+0.5, g+0.7, z+dz, "#5a4a36"); for(const h of [0.45, 0.9, 1.35]) B(1.1, 0.06, 0.08, x, g+h, z+dz, "#5a4a36"); }
      [["#c83a2a", 0.53],["#e8b82a", 0.98],["#2a6aa8", 1.43]].forEach(([col, h])=>ent(new T.SphereGeometry(0.5, 16, 8).scale(0.6, 0.3, 3.6), x, g+h, z, col));
      addCol(x-0.6, x+0.6, z-1.8, z+1.8, g-0.3, g+1.6); }
    // the fish-cleaning table: a steel top on legs, a hose, a bucket under it
    { const x=SX-5.0, z=-1962.0, g=gy(x, z); B(1.6, 0.04, 0.7, x, g+0.9, z, "#9a9ea2", 0, CH); for(const [dx, dz] of [[-0.7, -0.3],[0.7, -0.3],[-0.7, 0.3],[0.7, 0.3]]) B(0.05, 0.9, 0.05, x+dx, g+0.45, z+dz, "#7a7e82", 0, CH);
      B(1.6, 0.3, 0.03, x, g+1.07, z-0.34, "#9a9ea2", 0, CH); B(0.12, 0.012, 0.3, x+0.3, g+0.926, z, "#6a7a4a"); C(0.08, 1.2, x-0.9, g+0.6, z-0.3, "#5a5a5e", 8);
      ent(new T.TorusGeometry(0.18, 0.025, 6, 16), x-0.9, g+0.6, z-0.18, "#2a5a2a", 0, 0, 0); CN(0.16, 0.13, 0.36, x+0.3, g+0.18, z, "#c86a2a", 14);
      addCol(x-0.82, x+0.82, z-0.38, z+0.38, g-0.3, g+1.2); }
    // a picnic table by the water, facing it
    { const x=SX-10.0, z=-1950.5, g=gy(x, z);
      B(1.8, 0.05, 0.8, x, g+0.74, z, "#7a5a3a"); for(const s of [-1, 1]){ B(1.8, 0.05, 0.28, x, g+0.44, z+s*0.62, "#7a5a3a"); B(0.08, 0.74, 1.5, x+s*0.7, g+0.37, z, "#6a4a2e"); }
      addColOB(x, z, 0, 0.9, 0.4, g-0.05, g+0.76); for(const s of [-1, 1]) addColOB(x, z+s*0.62, 0, 0.9, 0.14, g-0.05, g+0.45);
      addSeat(x-0.4, z+0.62, g, Math.PI, "THE PICNIC TABLE BY THE WATER"); addSeat(x+0.4, z-0.62, g, 0, "THE PICNIC TABLE BY THE WATER"); }
    // the propane cage by the west wall
    { const x=BX0-0.9, z=-1958.0, g=gy(x, z); B(1.0, 1.4, 0.04, x, g+0.7, z-0.6, "#7a7e82", 0, CH); B(1.0, 1.4, 0.04, x, g+0.7, z+0.6, "#7a7e82", 0, CH); B(0.04, 1.4, 1.2, x-0.48, g+0.7, z, "#7a7e82", 0, CH);
      B(1.04, 0.04, 1.24, x, g+1.42, z, "#7a7e82", 0, CH); B(0.92, 0.04, 1.16, x, g+0.605, z, "#7a7e82", 0, CH); for(let k=0;k<4;k++) C(0.15, 0.45, x-0.2+(k%2)*0.32, g+0.25+((k/2)|0)*0.6, z-0.3+(k%2)*0.5, "#d8d0c0", 14);
      sign(0.8, 0.22, (c, W, H)=>{ c.fillStyle="#c83a2a"; c.fillRect(0, 0, W, H); say(c, "PROPANE EXCHANGE", W/2, H/2, W*0.84, H*0.6, "#f2e8d8", "800"); }, x+0.53, g+1.15, z, Math.PI/2, false, 320);
      addCol(x-0.52, x+0.52, z-0.64, z+0.64, g-0.3, g+1.45); } }

  /* ================================================================ The Cosmic Owl ================================================================ */
  const HX0=772, HX1=790, HZ0=-1905, HZ1=-1893, GH=Math.max(gy(781, -1899), LY), FH=GH+0.2, EHH=FH+3.1, ZMH=(HZ0+HZ1)/2;
  const PLUM="#4a2a4a", TRH="#c8a85a", TEALW="#2a4a4e";
  NORTHRD.FH=FH;
  const OPH={n:[[780.5, 781.5, FH, FH+2.12, "door"],[773.4, 779.2, FH+0.5, FH+2.3, "win"],[782.8, 788.6, FH+0.5, FH+2.3, "win"]],
             s:[[788.4, 789.4, FH, FH+2.12, "door"]], e:[], w:[]};
  const IH=shed(HX0, HX1, HZ0, HZ1, FH, EHH, 1.6, OPH, PLUM, TRH, TEALW, "#2a2a30", "THE COSMIC OWL · THE SHOP", "#2a2030");
  floor(IH, FH, (c, W, H)=>{ for(let i=0;i<4;i++) for(let j=0;j<4;j++){ c.fillStyle=(i+j)%2 ? "#2a2a30" : "#8a7a68"; c.fillRect(i*64, j*64, 64, 64); }
    for(let k=0;k<500;k++){ c.fillStyle="rgba(0,0,0,"+(0.03+(k%6)/120)+")"; c.fillRect((k*71)%W, (k*113)%H, 4+(k%5), 2); } }, 0.8);
  makeDoor(XF(781.48, HZ0+WT/2, Math.PI), 0, FH+0.01, 0, "THE COSMIC OWL", true, 0, "store", 0x3a2a4a); addFlat(780.5, 781.5, HZ0-0.02, HZ0+WT+0.02, FH);
  makeDoor(XF(788.42, HZ1-WT/2, 0), 0, FH+0.01, 0, "THE COSMIC OWL", false, 0, "steel", 0x3a3a3e); addFlat(788.4, 789.4, HZ1-WT-0.02, HZ1+0.02, FH);
  // the stoop at the front, the back step
  push("concrete", boxGeo(2.4, FH-GH+0.3-0.012, 1.13), 781.0, (FH-0.012+GH-0.3)/2, HZ0-0.635, 0, "#8a867e"); addFlat(779.8, 782.2, HZ0-1.2, HZ0, FH);
  push("concrete", boxGeo(1.4, FH-GH+0.3-0.012, 1.0), 788.9, (FH-0.012+GH-0.3)/2, HZ1+0.58, 0, "#8a867e"); addFlat(788.2, 789.6, HZ1, HZ1+1.08, FH);
  // the false front over the eave, the name on it, its lamps; the awning over the door
  { const FT=EHH+1.5; B(HX1-HX0+0.3, FT-EHH+0.4, 0.14, (HX0+HX1)/2, (EHH-0.4+FT)/2, HZ0-0.1, PLUM); B(HX1-HX0+0.44, 0.14, 0.24, (HX0+HX1)/2, FT+0.07, HZ0-0.12, TRH);
    addCol(HX0-0.15, HX1+0.15, HZ0-0.17, HZ0-0.03, EHH-0.4, FT);
    B(9.0, 1.3, 0.04, 781, EHH+0.55, HZ0-0.2, "#1a1030");
    sign(8.8, 1.2, (c, W, H)=>{ const gr=c.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, "#2a1050"); gr.addColorStop(0.5, "#4a1a5a"); gr.addColorStop(1, "#1a2a5a"); c.fillStyle=gr; c.fillRect(0, 0, W, H);
      for(let k=0;k<60;k++){ c.fillStyle="rgba(255,240,200,"+(0.2+(k%5)/8)+")"; c.fillRect((k*137)%W, (k*61)%H, 2, 2); }
      say(c, "THE COSMIC OWL", W/2, H*0.44, W*0.82, H*0.5, "#f2c83a", "800", "'Cooper Black', Georgia, serif"); say(c, "GLASS  ·  GIFTS  ·  CBD  ·  VINYL  ·  GOOD VIBES", W/2, H*0.82, W*0.76, H*0.15, "#a8e8e8", "700", "Arial"); },
      781, EHH+0.55, HZ0-0.232, Math.PI, false, 1600);
    for(const x of [777.0, 785.0]){ tubeE(V3(x, FT-0.1, HZ0-0.24), V3(x, FT+0.05, HZ0-0.9), 0.02, "#2a2a2a"); CN(0.04, 0.16, 0.12, x, FT-0.02, HZ0-0.92, "#2a2a2a", 12);
      const L={x:x, y:FT-0.3, z:HZ0-0.9, color:0xffc890, intensity:0, dist:8, decay:1.6, mothy:true}; LAMPS.push(L); NORTHRD.lamps.push(L); }
    // the awning: a striped canvas sloped out over the door and the windows
    { const AW=HX1-HX0-0.6, th=0.35, L=1.4; for(let k=0;k<12;k++) ent(boxGeo(AW/12-0.004, 0.02, L), HX0+0.3+(k+0.5)*AW/12, FH+2.75, HZ0-0.62, k%2 ? "#3a6a6a" : "#6a3a6a", -th, 0, 0);
      addRoof(HX0+0.3, HX1-0.3, HZ0-1.3, HZ0, FH+2.95); } }
  // the mural down the west side: mountains, the lake, the owl under a big moon
  sign(10.0, 2.6, (c, W, H)=>{ const gr=c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#1a1a4a"); gr.addColorStop(0.6, "#6a3a7a"); gr.addColorStop(1, "#e88a5a"); c.fillStyle=gr; c.fillRect(0, 0, W, H);
    c.fillStyle="#f2e0a0"; c.beginPath(); c.arc(W*0.72, H*0.32, H*0.2, 0, 6.283); c.fill();
    for(let m=0;m<4;m++){ c.fillStyle=["#2a1a3a","#3a2a5a","#4a2a4a","#1a2a3a"][m]; c.beginPath(); c.moveTo(0, H); for(let x=0;x<=W;x+=W/20) c.lineTo(x, H*(0.55+m*0.1)-Math.abs(Math.sin(x*0.004*(m+1)+m))*H*0.25); c.lineTo(W, H); c.fill(); }
    c.fillStyle="#3a8a9a"; c.fillRect(0, H*0.86, W, H*0.14); for(let k=0;k<30;k++){ c.fillStyle="rgba(242,224,160,0.5)"; c.fillRect((k*97)%W, H*0.88+(k%4)*6, 40, 2); }
    const ox=W*0.2, oy=H*0.48; c.fillStyle="#8a5a3a"; c.beginPath(); c.ellipse(ox, oy, H*0.13, H*0.2, 0, 0, 6.283); c.fill();
    for(const s of [-1, 1]){ c.fillStyle="#f2c83a"; c.beginPath(); c.arc(ox+s*H*0.06, oy-H*0.06, H*0.05, 0, 6.283); c.fill(); c.fillStyle="#1a1a1a"; c.beginPath(); c.arc(ox+s*H*0.06, oy-H*0.06, H*0.02, 0, 6.283); c.fill(); }
    for(let k=0;k<120;k++){ c.fillStyle="rgba(255,255,230,"+(0.3+(k%4)/6)+")"; c.fillRect((k*211)%W, (k*37)%(H*0.4), 2, 2); } }, HX0-0.03, FH+1.6, ZMH, -Math.PI/2, false, 1600);
  // the prayer flags from the false front's corner down to a post by the lot
  { const a=V3(HX0+0.1, EHH+1.2, HZ0-0.3), b=V3(763.2, GH+2.6, -1903.5); B(0.1, 2.7, 0.1, b.x, GH+1.35, b.z, "#5a4a36"); addCol(b.x-0.06, b.x+0.06, b.z-0.06, b.z+0.06, GH-0.5, GH+2.7);
    const n=18; let p=a.clone(); for(let k=1;k<=n;k++){ const t=k/n, w=new T.Vector3().lerpVectors(a, b, t); w.y-=0.5*4*t*(1-t); tubeE(p, w, 0.004, "#3a3a3a"); p=w;
      if(k<n) B(0.18, 0.22, 0.004, w.x, w.y-0.12, w.z, ["#2a4aa8","#d8d0c0","#c83a2a","#3a8a3a","#e8c83a"][k%5], Math.atan2(b.x-a.x, b.z-a.z)+Math.PI/2); } }
  // the windows' displays: a platform in each, lava lamps and a big piece of glass on it; neon facing out
  for(const [x0, x1] of [[773.4, 779.2],[782.8, 788.6]]){ const xm=(x0+x1)/2, z=IH.z0+0.42;
    B(x1-x0+0.2, 0.44, 0.72, xm, FH+0.22, z, "#2a1a2a"); B(x1-x0+0.24, 0.03, 0.76, xm, FH+0.455, z, "#4a2a4a"); addCol(x0-0.1, x1+0.1, IH.z0, z+0.36, FH-0.05, FH+0.47);
    for(let k=0;k<3;k++){ const x=x0+0.7+k*(x1-x0-1.4)/2, col=["#e83a8a","#3ae8c8","#f2a03a"][(k+(x0>780 ? 1 : 0))%3];
      CN(0.08, 0.11, 0.16, x, FH+0.55, z, "#c8a84a", 12, CH); CN(0.06, 0.09, 0.36, x, FH+0.81, z, col, 14, GL); gndTag("held:shelf", CH, ()=>CN(0.04, 0.06, 0.08, x, FH+1.03, z, "#c8a84a", 12, CH));   // (the cap on the lamp's glass)
      S(0.04, x, FH+0.74, z, col, GLW); S(0.03, x+0.01, FH+0.9, z, col, GLW); }
    // the big showpiece: a tall beaker of coloured glass
    { const x=xm, col=x0>780 ? "#3a8ae8" : "#3ae88a"; CN(0.14, 0.14, 0.03, x, FH+0.485, z+0.12, "#3a3a3a", 18); CN(0.05, 0.13, 0.3, x, FH+0.65, z+0.12, col, 18, GL); CN(0.045, 0.05, 0.6, x, FH+1.1, z+0.12, col, 16, GL);
      CN(0.07, 0.045, 0.06, x, FH+1.43, z+0.12, col, 16, GL); tubeE(V3(x+0.04, FH+0.6, z+0.12), V3(x+0.14, FH+0.75, z+0.12), 0.012, "#8a8a9a", GL); } }
  sign(1.4, 0.56, (c, W, H)=>{ c.fillStyle="#0a0a0a"; c.fillRect(0, 0, W, H); c.shadowColor="#e83aff"; c.shadowBlur=18; say(c, "GLASS", W/2, H*0.5, W*0.7, H*0.6, "#f2a8ff", "800", "'Brush Script MT', cursive"); c.shadowBlur=0; },
    776.3, FH+1.8, IH.z0+0.06, Math.PI, true, 380);
  sign(1.0, 0.44, (c, W, H)=>{ c.fillStyle="#0a0a0a"; c.fillRect(0, 0, W, H); c.shadowColor="#3affd8"; c.shadowBlur=16; say(c, "OPEN", W/2, H/2, W*0.7, H*0.6, "#8affe8", "800", "Arial"); c.shadowBlur=0; },
    785.7, FH+1.8, IH.z0+0.06, Math.PI, true, 280);
  // the door's own notices, on its glass, facing out
  sign(0.5, 0.36, (c, W, H)=>{ c.fillStyle="#d8d0c0"; c.fillRect(0, 0, W, H); say(c, "21+", W/2, H*0.36, W*0.6, H*0.42, "#8a1a1a", "800", "Impact, 'Arial Black', Arial"); say(c, "ID REQUIRED", W/2, H*0.78, W*0.76, H*0.18, "#2a2a2a", "800"); },
    782.15, FH+1.45, HZ0-0.02, Math.PI, false, 160);

  /* ---- inside the owl ---- */
  { const F=FH, X=IH, q=_trng(420);
    // a glass showcase: a dark base, a glass top and front, a lit strip under the top, its shelf; fill(x, z, y) puts what is in it
    const showcase=(x0, x1, z0, z1, h, fill, front)=>{ const xm=(x0+x1)/2, zm=(z0+z1)/2, w=x1-x0, d=z1-z0;
      B(w, 0.42, d, xm, F+0.21, zm, "#2a2026"); B(w+0.02, 0.03, d+0.02, xm, F+0.435, zm, "#1a1418");
      for(const [x, z] of [[x0+0.02, z0+0.02],[x1-0.02, z0+0.02],[x0+0.02, z1-0.02],[x1-0.02, z1-0.02]]) B(0.03, h-0.45, 0.03, x, F+0.45+(h-0.45)/2, z, "#8a8a92", 0, CH);
      push("glass", boxGeo(w-0.01, 0.012, d-0.01), xm, F+h-0.006, zm, 0, "#ffffff");
      for(const s of [-1, 1]) push("glass", planeGeo(w-0.08, h-0.5, 0), xm, F+0.45+(h-0.45)/2, zm+s*(d/2-0.01), s>0 ? 0 : Math.PI, "#ffffff");
      for(const s of [-1, 1]) push("glass", planeGeo(d-0.08, h-0.5, 0), xm+s*(w/2-0.01), F+0.45+(h-0.45)/2, zm, s>0 ? Math.PI/2 : -Math.PI/2, "#ffffff");
      B(w-0.1, 0.012, d-0.1, xm, F+0.46, zm, "#3a2a3a"); B(w-0.1, 0.012, d*0.45, xm, F+0.72, zm+(front||0)*d*0.2, "#9aa8b0", 0, GL);
      B(w-0.12, 0.01, 0.02, xm, F+h-0.04, zm, "#f2e8f8", 0, GLW);
      fill(x0, x1, z0, z1);
      addCol(x0, x1, z0, z1, F-0.05, F+h); };
    const pipe=(x, y, z, col, a)=>{ ent(new T.SphereGeometry(0.03, 10, 8), x, y+0.03, z, col, 0, 0, 0, GL); tubeE(V3(x, y+0.03, z), V3(x+Math.cos(a)*0.11, y+0.015, z+Math.sin(a)*0.11), 0.011, col, GL); };
    const bong=(x, y, z, h, col, w)=>{ CN(0.03*w, 0.07*w, 0.08*w, x, y+0.04*w, z, col, 14, GL); CN(0.025*w, 0.03*w, h, x, y+0.08*w+h/2, z, col, 14, GL);
      CN(0.035*w, 0.025*w, 0.04*w, x, y+0.08*w+h+0.02*w, z, col, 14, GL); tubeE(V3(x+0.02*w, y+0.06*w, z), V3(x+0.08*w, y+0.13*w, z), 0.008*w, "#9aa0a8", GL);
      ent(new T.SphereGeometry(0.016*w, 8, 6), x+0.085*w, y+0.14*w, z, "#9aa0a8", 0, 0, 0, GL); };
    const GLASS=["#3a8ae8","#3ae88a","#e83a8a","#f2a03a","#8a5ae8","#3ad8e8","#e8d83a","#9aa8b0"];
    // the two showcases in the middle: hand pipes in rows, chillums, one-hitters, a few small rigs
    showcase(777.6, 780.4, -1900.55, -1899.85, 1.0, (x0, x1, z0, z1)=>{ for(let k=0;k<10;k++) pipe(x0+0.18+k*0.26, F+0.47, z0+0.2, GLASS[k%8], 0.3+q());
      for(let k=0;k<12;k++) tubeE(V3(x0+0.16+k*0.21, F+0.735, z1-0.22), V3(x0+0.24+k*0.21, F+0.735, z1-0.12), 0.01, GLASS[(k+3)%8], GL); }, 1);
    showcase(781.6, 784.4, -1900.55, -1899.85, 1.0, (x0, x1, z0, z1)=>{ for(let k=0;k<5;k++) bong(x0+0.25+k*0.55, F+0.47, z0+0.24, 0.12, GLASS[(k+2)%8], 1.2);
      for(let k=0;k<8;k++) pipe(x0+0.18+k*0.32, F+0.73, z1-0.18, GLASS[(k+5)%8], 2+q()); }, 1);
    // the counter: a showcase of vaporizers, pens, dab tools and grinders; on top the till, lighters, scales, rolling trays, grinders, a tip jar
    showcase(779.0, 788.6, -1897.95, -1897.25, 1.0, (x0, x1, z0, z1)=>{
      for(let k=0;k<9;k++){ const x=x0+0.4+k*0.38; RB(0.07, 0.12, 0.03, x, F+0.53, z0+0.18, ["#2a2a2e","#5a5a62","#3a2a4a","#8a6a3a"][k%4], 0, 0.012); B(0.03, 0.012, 0.004, x, F+0.56, z0+0.162, "#3ad8e8", 0, GLW); }
      for(let k=0;k<14;k++) C(0.008, 0.14, x0+0.3+k*0.2, F+0.48, z0+0.38, ["#1a1a1a","#c8a84a","#8a8a92","#3a5a8a"][k%4], 8, Math.PI/2, 0.3, 0);
      gndTag("held:shelf", [ME, CH], ()=>{ for(let k=0;k<10;k++){ const x=x0+4.2+k*0.42; C(0.04, 0.06, x, F+0.76, z1-0.2, ["#8a8a92","#c8a84a","#3a5a8a","#5a3a6a"][k%4], 16, 0, 0, 0, CH); C(0.041, 0.012, x, F+0.795, z1-0.2, "#2a2a2e", 16, 0, 0, 0, CH); } });   // (tins on the case's glass shelf)
      for(let k=0;k<5;k++){ const x=x0+0.4+k*0.5; CN(0.04, 0.055, 0.05, x, F+0.75, z1-0.18, GLASS[k%8], 12, GL); tubeE(V3(x, F+0.78, z1-0.18), V3(x, F+0.86, z1-0.18), 0.008, GLASS[k%8], GL);
        tubeE(V3(x, F+0.86, z1-0.18), V3(x+0.05, F+0.9, z1-0.18), 0.008, GLASS[k%8], GL); } }, 0);
    { const T0=F+1.0; gndTag("held:shelf", [ME, CH], ()=>{        // (round 67: all of it on the showcase's glass top)
      RB(0.42, 0.16, 0.36, 782.0, T0+0.08, -1897.55, "#2a2a2e", 0, 0.02); B(0.32, 0.22, 0.03, 782.0, T0+0.25, -1897.4, "#1a2a2a", 0.2);
      RB(0.08, 0.04, 0.14, 782.6, T0+0.02, -1897.55, "#1a1a1a", 0, 0.01);
      // the lighters in their tray, the scales, a rolling tray or two, a jar of grinders, the tip jar
      B(0.4, 0.06, 0.26, 783.3, T0+0.03, -1897.55, "#3a2a2a"); for(let k=0;k<24;k++) B(0.022, 0.07, 0.012, 783.14+(k%8)*0.045, T0+0.07, -1897.62+((k/8)|0)*0.06, GLASS[k%8]);
      for(const x of [784.2, 784.7]){ RB(0.16, 0.025, 0.2, x, T0+0.012, -1897.55, "#2a2a2e", 0, 0.008); B(0.06, 0.004, 0.03, x, T0+0.027, -1897.6, "#3ae8c8", 0, GLW); }
      for(const [x, i] of [[785.5, 26],[786.3, 27]]) AP(0.36, 0.26, i, x, T0+0.02, -1897.55, 0, -Math.PI/2);
      for(const x of [785.5, 786.3]) RB(0.38, 0.012, 0.28, x, T0+0.006, -1897.55, "#4a3a4a", 0, 0.004);
      CN(0.07, 0.07, 0.18, 787.1, T0+0.09, -1897.55, "#a8b8c0", 14, GL); for(let k=0;k<5;k++) C(0.025, 0.03, 787.1+(k%2-0.5)*0.05, T0+0.03+k*0.03, -1897.55, ["#8a8a92","#c8a84a","#5a3a6a"][k%3], 12, 0, 0, 0, CH);
      CN(0.06, 0.06, 0.14, 787.8, T0+0.07, -1897.55, "#a8c0b0", 14, GL); });
      sign(0.9, 0.22, (c, W, H)=>{ c.fillStyle="#1a1418"; c.fillRect(0, 0, W, H); say(c, "FOR TOBACCO USE ONLY", W/2, H/2, W*0.84, H*0.56, "#f2c83a", "800"); }, 781.0, F+0.22, -1897.97, Math.PI, false, 300); }
    // behind the counter on the back wall: the papers display, stepped shelves of water pipes, stash jars and incense below the papers
    { const zb=X.z1-0.045;
      const PX0=780.2; B(3.2, 1.0, 0.02, PX0, F+1.75, zb, "#3a2a1a"); for(let k=0;k<4;k++) AP(0.76, 0.92, 8+k, PX0-1.2+k*0.8, F+1.75, zb-0.025, Math.PI);
      for(let t=0;t<3;t++){ B(4.8, 0.025, 0.36-t*0.08, 785.4, F+0.5+t*0.42, X.z1-0.2+t*0.04, "#3a2a2a"); for(let k=0;k<9;k++) bong(783.4+k*0.5, F+0.513+t*0.42, X.z1-0.22+t*0.04, 0.14+t*0.06, GLASS[(k+t*3)%8], 1.0+t*0.25); }
      for(const x of [783.02, 787.78]) B(0.04, 1.4, 0.4, x, F+0.7, X.z1-0.2, "#3a2a2a");
      addCol(783.0, 787.8, X.z1-0.42, X.z1, F-0.05, F+1.5);
      B(3.0, 0.025, 0.3, PX0, F+1.1, X.z1-0.17, "#3a2a2a");
      for(let k=0;k<10;k++){ const x=PX0-1.3+k*0.29; CN(0.06, 0.06, 0.12+(k%3)*0.03, x, F+1.18+(k%3)*0.015, X.z1-0.17, "#9aa8b0", 14, GL); gndTag("held:shelf", ME, ()=>C(0.062, 0.02, x, F+1.25+(k%3)*0.03, X.z1-0.17, ["#2a2a2e","#c8a84a","#5a3a2a"][k%3], 14)); }   // (the jars' lids)
      B(3.0, 0.025, 0.3, PX0, F+0.7, X.z1-0.17, "#3a2a2a");
      for(let k=0;k<12;k++) B(0.2, 0.06, 0.06, PX0-1.35+k*0.25, F+0.745, X.z1-0.17, ["#8a3a2a","#3a5a3a","#5a3a6a","#c8a84a"][k%4]);
      for(const x of [PX0-1.52, PX0+1.52]) B(0.04, 1.0, 0.3, x, F+0.6, X.z1-0.17, "#3a2a2a");
      addCol(PX0-1.55, PX0+1.55, X.z1-0.32, X.z1, F-0.05, F+1.3);
      sign(1.6, 0.3, (c, W, H)=>{ c.fillStyle="#1a1418"; c.fillRect(0, 0, W, H); say(c, "21+ · ID REQUIRED · NO EXCEPTIONS", W/2, H/2, W*0.84, H*0.56, "#f2a8e8", "800"); }, 785.4, F+2.2, zb-0.012, Math.PI, false, 480); }
    // the tall cases on the east wall: water pipes and bubblers on glass shelves behind glass doors, lit from the top
    for(const [z0, z1] of [[-1904.4, -1902.6],[-1902.4, -1900.6]]){ const x0=X.x1-0.5, x1=X.x1-0.02, zm=(z0+z1)/2, h=2.1;
      B(x1-x0+0.008, 0.2, z1-z0+0.008, (x0+x1)/2, F+0.1, zm, "#2a2026"); B(x1-x0+0.008, 0.108, z1-z0+0.008, (x0+x1)/2, F+h-0.05, zm, "#2a2026");
      B(0.02, h, z1-z0, x1-0.01, F+h/2, zm, "#1a1418"); for(const z of [z0+0.02, z1-0.02]) B(x1-x0-0.012, h-0.01, 0.03, (x0+x1)/2-0.006, F+h/2, z, "#2a2026");
      for(const t of [0, 1, 2]){ push("glass", boxGeo(x1-x0-0.06, 0.008, z1-z0-0.06), (x0+x1)/2, F+0.22+t*0.6, zm, 0, "#ffffff");
        for(let k=0;k<3;k++) bong(x0+0.24, F+0.226+t*0.6, z0+0.3+k*0.6, 0.22+t*0.04+(k%2)*0.06, GLASS[(k+t*2+(z0<-1903 ? 0 : 4))%8], 1.5); }
      push("glass", planeGeo(z1-z0-0.08, h-0.34, 0), x0+0.012, F+0.2+(h-0.3)/2, zm, -Math.PI/2, "#ffffff"); B(0.02, h-0.3, 0.025, x0+0.01, F+0.2+(h-0.3)/2, zm, "#8a8a92", 0, CH);
      B(0.02, 0.012, z1-z0-0.1, x0+0.06, F+h-0.12, zm, "#f2e8f8", 0, GLW);
      addCol(x0, x1, z0, z1, F-0.05, F+h); }
    // the wellness shelf: CBD tinctures, hemp lotions, gummies, botanicals in big jars, under its own sign
    { const x0=X.x1-0.46, x1=X.x1-0.02, z0=-1900.2, z1=-1898.4, zm=(z0+z1)/2, xm=(x0+x1)/2;
      for(const z of [z0+0.02, z1-0.02]) B(x1-x0-0.012, 1.8, 0.03, xm-0.006, F+0.9, z, "#6a5a3a"); B(0.02, 1.81, z1-z0, x1-0.01, F+0.905, zm, "#5a4a30");
      for(let t=0;t<4;t++){ const y=F+0.12+t*0.45; B(x1-x0-0.02, 0.025, z1-z0-0.06, xm, y, zm, "#7a6a48");
        for(let k=0;k<8;k++){ const z=z0+0.14+k*0.2;
          // (round 67: what is in a jar and its lid are held by the jar's glass)
          if(t===0) gndTag("held:shelf", ME, ()=>{ CN(0.09, 0.09, 0.26, xm-0.04, y+0.14, z, "#a8b8b0", 14, GL); C(0.07, 0.18, xm-0.04, y+0.11, z, ["#5a6a3a","#6a5a3a","#3a5a3a","#7a6a4a"][k%4], 12); C(0.092, 0.03, xm-0.04, y+0.28, z, "#2a2a2a", 14); });
          else if(t===1) gndTag("held:shelf", ME, ()=>{ C(0.025, 0.09, xm-0.06, y+0.058, z, "#8a4a1a", 10, 0, 0, 0, GL); C(0.012, 0.04, xm-0.06, y+0.12, z, "#1a1a1a", 8); C(0.025, 0.09, xm+0.06, y+0.058, z+0.06, "#6a3a1a", 10, 0, 0, 0, GL); });
          else if(t===2){ CN(0.05, 0.05, 0.12, xm, y+0.075, z, "#c8b8d8", 12, GL); C(0.035, 0.08, xm, y+0.055, z, ["#e83a5a","#3ae88a","#f2a03a","#8a5ae8"][k%4], 10); }
          else { B(0.05, 0.16, 0.08, xm-0.05, y+0.095, z, ["#5a8a5a","#c8b890","#3a6a5a","#d8c8a8"][k%4]); C(0.02, 0.02, xm-0.05, y+0.185, z, "#2a2a2a", 8); } } }
      addCol(x0, x1, z0, z1, F-0.05, F+1.8);
      sign(1.8, 0.4, (c, W, H)=>{ c.fillStyle="#2a3a2a"; c.fillRect(0, 0, W, H); say(c, "CBD · HEMP · BOTANICALS", W/2, H*0.38, W*0.84, H*0.36, "#c8e8a8", "800"); say(c, "TINCTURES · KRATOM · KAVA · BLUE LOTUS · TEAS", W/2, H*0.78, W*0.8, H*0.18, "#e8d8b0", "700"); },
        X.x1-0.04, F+2.15, zm, -Math.PI/2, false, 600); }
    // the incense table: a round top on a pedestal, sticks in cups, cones, a burner with a stick going
    { const x=786.2, z=-1902.0; C(0.42, 0.04, x, F+0.76, z, "#5a3a2a", 24); C(0.05, 0.74, x, F+0.37, z, "#3a2a1a", 10); C(0.25, 0.03, x, F+0.015, z, "#3a2a1a", 18);
      for(let k=0;k<8;k++){ const a=k/8*6.283, cx=x+Math.cos(a)*0.28, cz=z+Math.sin(a)*0.28; CN(0.04, 0.035, 0.1, cx, F+0.83, cz, ["#8a3a2a","#3a5a8a","#c8a84a","#5a3a6a"][k%4], 10);
        for(let s=0;s<5;s++) tubeE(V3(cx+(s-2)*0.008, F+0.86, cz), V3(cx+(s-2)*0.014, F+1.08, cz+(s%2-0.5)*0.02), 0.003, ["#5a2a1a","#3a2a1a","#6a3a2a"][s%3]); }
      B(0.3, 0.02, 0.06, x, F+0.79, z, "#4a2a1a"); tubeE(V3(x-0.1, F+0.8, z), V3(x+0.12, F+0.9, z), 0.002, "#3a2a1a"); S(0.004, x+0.12, F+0.9, z, "#ff6a2a", GLW);
      NORTHRD.smoke.push([x+0.12, F+0.92, z]);
      addCol(x-0.43, x+0.43, z-0.43, z+0.43, F-0.05, F+0.8); }
    // the apparel wall (west): slatwall, shirts face out, hats on hooks; a round rack of hoodies; posters over it all
    { const xs=X.x0+0.04;
      B(0.02, 2.0, 4.4, xs, F+1.1, -1901.3, "#5a4a3a");
      for(let row=0;row<2;row++) for(let k=0;k<5;k++) AP(0.6, 0.66, 12+((k+row*2)%4), xs+0.028, F+0.6+row*0.82, -1903.1+k*0.86, Math.PI/2);
      for(let k=0;k<8;k++){ const z=-1903.2+k*0.5; ent(new T.SphereGeometry(0.1, 12, 6, 0, 6.283, 0, Math.PI/2), xs+0.16, F+2.05, z, ["#2a2a2e","#5a3a6a","#3a5a3a","#c8a84a"][k%4], 0, 0, Math.PI/2);
        B(0.08, 0.012, 0.14, xs+0.12, F+1.98, z, "#2a2a2e"); }
      for(let k=0;k<3;k++) AP(0.7, 0.7, k, xs+0.03, F+2.6, -1902.8+k*1.0, Math.PI/2);
      addCol(X.x0, X.x0+0.28, -1903.6, -1899.1, F+0.25, F+2.2);
      const rx=775.2, rz=-1902.0; C(0.025, 1.5, rx, F+0.75, rz, "#8a8a92", 8, 0, 0, 0, CH); C(0.3, 0.03, rx, F+0.015, rz, "#3a3a3e", 16);
      ent(new T.TorusGeometry(0.45, 0.012, 6, 28), rx, F+1.5, rz, "#8a8a92", Math.PI/2, 0, 0, CH);
      for(let k=0;k<12;k++){ const a=k/12*6.283; RB(0.12, 0.78-(k%3)*0.012, 0.52, rx+Math.cos(a)*0.45, F+1.08+(k%3)*0.012, rz+Math.sin(a)*0.45, ["#3a3a5a","#5a2a3a","#2a4a3a","#6a5a3a","#2a2a2e"][k%5], -a, 0.04); }
      addCol(rx-0.62, rx+0.62, rz-0.62, rz+0.62, F-0.05, F+1.55); }
    // posters along the upper walls, the east above the cases, the front between the windows' heads and the eave
    for(let k=0;k<4;k++) AP(0.8, 0.8, 3+k, X.x1-0.035, F+2.55, -1904.0+k*1.1, -Math.PI/2);
    // the records and zines: a crate of LPs on a stand, the zines on a spinner
    { const x0=783.9, x1=785.6, z=-1903.0; B(x1-x0, 0.6, 0.6, (x0+x1)/2, F+0.3, z, "#5a3a22"); B(x1-x0, 0.3, 0.03, (x0+x1)/2, F+0.75, z-0.29, "#6a4a2a"); B(x1-x0, 0.3, 0.03, (x0+x1)/2, F+0.75, z+0.29, "#6a4a2a");
      for(const x of [x0+0.015, x1-0.015]) B(0.03, 0.3, 0.6, x, F+0.75, z, "#6a4a2a");
      addCol(x0, x1, z-0.31, z+0.31, F-0.05, F+0.92);
      sign(1.0, 0.18, (c, W, H)=>{ c.fillStyle="#1a1418"; c.fillRect(0, 0, W, H); say(c, "USED VINYL $5", W/2, H/2, W*0.8, H*0.6, "#e8c83a", "800"); }, (x0+x1)/2, F+0.75, z+0.31, 0, false, 300);
      const sx=787.6, sz=-1903.6; C(0.02, 1.6, sx, F+0.8, sz, "#3a3a3e", 8); C(0.22, 0.03, sx, F+0.015, sz, "#3a3a3e", 14);
      for(let f=0;f<4;f++){ const a=f*Math.PI/2, cx=sx+Math.sin(a)*0.13, cz=sz+Math.cos(a)*0.13; B(0.22, 1.2, 0.01, cx, F+0.98, cz, "#5a5a62", a, CH);
        for(let row=0;row<3;row++) AP(0.18, 0.26, 16+((f+row)%4), cx+Math.sin(a)*0.015, F+0.6+row*0.36, cz+Math.cos(a)*0.015, a); }
      addCol(sx-0.24, sx+0.24, sz-0.24, sz+0.24, F-0.05, F+1.6); }
    // round 60: the vinyl. Every LP in the crate is a sleeve with a cover on each face, so the bin reads from both sides; a wall of
    // records face-out on the black-light room's partition; a listening station by the crate; crystals, macramé, a neon owl, lights
    { const cov=(k)=>k%6===5 ? 20+(k%4) : 39+(k*7)%20;
      const sleeve=(x, y, z, rx, kf, kb)=>{ ent(boxGeo(0.31, 0.31, 0.006), x, y, z, "#c8b8a0", rx, Math.PI/2, 0);
        const cx=Math.cos(rx), sy=Math.sin(rx);
        AP(0.306, 0.306, cov(kf), x+0.0045*cx, y-0.0045*sy, z, Math.PI/2, rx); AP(0.306, 0.306, 59+kb%4, x-0.0045*cx, y+0.0045*sy, z, -Math.PI/2, -rx); };
      { const x0=783.9, z=-1903.0; for(let k=0;k<22;k++) sleeve(x0+0.08+k*0.07, F+0.78, z, -0.15+(k%3)*0.05, k, k); }
      // the wall of records, face out on little ledges
      { const zw=-1897.85; for(let r=0;r<3;r++){ const y=F+0.95+r*0.42; B(2.0, 0.02, 0.07, 776.55, y-0.17, zw-0.035, "#5a3a22");
          for(let k=0;k<6;k++){ const x=775.72+k*0.335; ent(boxGeo(0.31, 0.31, 0.006), x, y, zw-0.022, "#c8b8a0", 0.06, 0, 0);
            AP(0.306, 0.306, cov(r*6+k+3), x, y, zw-0.0275, Math.PI, -0.06); } }
        sign(1.4, 0.2, (c, W, H)=>{ c.fillStyle="#1a1418"; c.fillRect(0, 0, W, H); say(c, "NEW ARRIVALS · LOCAL PRESSINGS", W/2, H/2, W*0.84, H*0.56, "#e8c83a", "800"); }, 776.55, F+2.3, zw-0.012, Math.PI, false, 420); }
      // the listening station: a cabinet, a turntable with a record on, the arm, headphones on a hook
      { const lx=783.45, lz=-1903.0; RB(0.55, 0.78, 0.55, lx, F+0.39, lz, "#3a2418", 0, 0.03); RB(0.46, 0.08, 0.36, lx, F+0.82, lz, "#2a1c14", 0, 0.015);
        C(0.15, 0.02, lx-0.04, F+0.87, lz, "#8a8a92", 28); C(0.148, 0.004, lx-0.04, F+0.882, lz, "#141414", 28); C(0.05, 0.004, lx-0.04, F+0.886, lz, "#c83a2a", 16);
        C(0.02, 0.03, lx+0.15, F+0.875, lz-0.12, "#a8a8b0", 10); tubeE(V3(lx+0.15, F+0.895, lz-0.12), V3(lx+0.03, F+0.895, lz+0.07), 0.004, "#a8a8b0");
        ent(new T.TorusGeometry(0.08, 0.012, 6, 18, Math.PI), lx-0.29, F+0.62, lz, "#1a1a1a", 0, Math.PI/2, 0); for(const s of [-1, 1]) C(0.04, 0.03, lx-0.29, F+0.55, lz+s*0.08, "#2a2a2e", 14, Math.PI/2, 0, 0);
        addCol(lx-0.28, lx+0.28, lz-0.28, lz+0.28, F-0.05, F+0.9);
        sign(0.5, 0.14, (c, W, H)=>{ c.fillStyle="#2a1a3a"; c.fillRect(0, 0, W, H); say(c, "LISTEN FIRST", W/2, H/2, W*0.8, H*0.6, "#f2a8e8", "800"); }, lx, F+0.6, lz-0.29, Math.PI, false, 200); }
      // a table of crystals and geodes by the hoodies
      { const tx=777.4, tz=-1903.5; C(0.34, 0.04, tx, F+0.72, tz, "#3a2a1a", 22); C(0.04, 0.7, tx, F+0.35, tz, "#2a1a10", 10); C(0.2, 0.03, tx, F+0.015, tz, "#2a1a10", 16);
        for(let k=0;k<7;k++){ const a=k*0.9, r=0.18, x=tx+Math.cos(a)*r, z=tz+Math.sin(a)*r, col=["#9a6ad8","#d8a8c8","#a8c8d8","#c8b8e8"][k%4];
          C(0.05, 0.04, x, F+0.76, z, "#5a4a42", 10); for(let s=0;s<5;s++) ent(new T.ConeGeometry(0.014, 0.08+0.04*(s%2), 6), x+(s-2)*0.012, F+0.8+0.02*(s%2), z+((s*3)%5-2)*0.008, col, (s-2)*0.15, 0, ((s*2)%5-2)*0.12, GL); }
        ent(new T.SphereGeometry(0.09, 14, 8, 0, Math.PI*2, 0, Math.PI/2), tx, F+0.74, tz, "#5a4a42", Math.PI/2, 0, 0); C(0.075, 0.006, tx, F+0.80, tz-0.004, "#8a4ac8", 14, Math.PI/2, 0, 0);
        addCol(tx-0.34, tx+0.34, tz-0.34, tz+0.34, F-0.05, F+0.76); }
      // macramé hangers with trailing plants, high over the windows' displays and the cases
      for(const [hx, hz] of [[773.4, -1904.1],[779.6, -1904.2],[788.0, -1904.15]]){ const top=EHH-0.05, py=F+2.05;
        for(let s=0;s<4;s++){ const a=s*Math.PI/2+0.4; tubeE(V3(hx, top, hz), V3(hx+Math.cos(a)*0.1, py+0.1, hz+Math.sin(a)*0.1), 0.004, "#d8c8a8"); S(0.012, hx+Math.cos(a)*0.06, py+0.5, hz+Math.sin(a)*0.06, "#d8c8a8"); }
        CN(0.1, 0.08, 0.16, hx, py+0.06, hz, "#b86a4a", 14); for(let s=0;s<8;s++){ const a=s*0.785; S(0.05, hx+Math.cos(a)*0.07, py+0.16, hz+Math.sin(a)*0.07, s%2 ? "#3e6a2e" : "#4e7a34"); }
        for(let s=0;s<4;s++){ const a=s*1.57+0.8; for(let d=0;d<5;d++) S(0.03, hx+Math.cos(a)*(0.1+d*0.01), py+0.05-d*0.09, hz+Math.sin(a)*(0.1+d*0.01), d%2 ? "#3e6a2e" : "#5a8a3a"); } }
      // the neon owl over the papers
      sign(0.9, 0.62, (c, W, H)=>{ c.fillStyle="#0a0a0c"; c.fillRect(0, 0, W, H); c.lineCap="round"; c.shadowBlur=14;
          c.shadowColor="#ff5ad8"; c.strokeStyle="#ffb0f0"; c.lineWidth=7; c.beginPath(); c.ellipse(W/2, H*0.56, W*0.2, H*0.34, 0, 0, 6.283); c.stroke();
          c.beginPath(); c.moveTo(W*0.33, H*0.28); c.lineTo(W*0.37, H*0.14); c.lineTo(W*0.43, H*0.25); c.moveTo(W*0.67, H*0.28); c.lineTo(W*0.63, H*0.14); c.lineTo(W*0.57, H*0.25); c.stroke();
          c.shadowColor="#3affd8"; c.strokeStyle="#b0fff0"; for(const s of [-1, 1]){ c.beginPath(); c.arc(W/2+s*W*0.08, H*0.44, W*0.06, 0, 6.283); c.stroke(); }
          c.shadowColor="#f2c83a"; c.strokeStyle="#ffe8a0"; c.beginPath(); c.moveTo(W*0.47, H*0.55); c.lineTo(W/2, H*0.62); c.lineTo(W*0.53, H*0.55); c.stroke(); c.shadowBlur=0; },
        780.2, F+2.62, X.z1-0.06, Math.PI, true, 320);
      // strings of coloured bulbs across under the ceiling
      for(const [za, zb] of [[-1904.4, -1899.6],[-1899.6, -1904.4]]){ let p=null; const n=40;
        for(let k=0;k<=n;k++){ const t=k/n, w=V3(772.8+t*16.4, EHH-0.22-0.12*Math.abs(Math.sin(t*Math.PI*4)), za+(zb-za)*(0.5+0.5*Math.sin(t*Math.PI*2)));
          if(p) tubeE(p, w, 0.003, "#1a1a1a"); p=w; if(k%2===0) S(0.022, w.x, w.y-0.03, w.z, ["#ff6a6a","#6aff8a","#6aa8ff","#ffd86a","#ff8ae8"][(k/2)%5], GLW); } } }
    // the tapestries draped under the ceiling, two of them sagging between hooks
    for(const [x, i] of [[776.5, 24],[784.8, 25]]){ const w=2.6, d=2.4; for(const s of [-1, 1]) AP(w, d/2/Math.cos(0.18), i, x, EHH-0.21, -1901.0+s*d/4, 0, Math.PI/2-s*0.18); }
    AP(1.6, 1.2, 26, 773.2, F+1.55, -1897.87, Math.PI);
    // the black-light room through the beads (south-west corner): its partition, the bead strings, posters that glow, the purple lamp
    { const zP=-1897.8, xP=777.6, BD0=774.2, BD1=775.4;
      for(const [a, b] of [[X.x0, BD0],[BD1, xP+0.1]]){ wallBox("wood", a, b, zP-0.05, zP+0.05, F, EHH-0.06, "#2a1a3a", 0.6, F); }
      wallBox("wood", BD0, BD1, zP-0.05, zP+0.05, F+2.12, EHH-0.06, "#2a1a3a", 0.6, F);
      wallBox("wood", xP, xP+0.1, zP+0.05, X.z1, F, EHH-0.06, "#2a1a3a", 0.6, F);
      addFlat(BD0, BD1, zP-0.06, zP+0.06, F);
      for(let k=0;k<14;k++){ const x=BD0+0.04+k*(BD1-BD0-0.08)/13; for(let s=0;s<10;s++) B(0.014, 0.19, 0.014, x, F+0.25+s*0.2, zP, ["#e83a8a","#3ad8e8","#f2c83a","#8a5ae8"][(k+s)%4]); }
      addZone(X.x0, xP, zP, X.z1, F-0.5, EHH, "THE COSMIC OWL · THE BLACK-LIGHT ROOM", true);
      for(const [x, z, ry, i] of [[X.x0+0.06, -1895.0, Math.PI/2, 35],[X.x0+0.06, -1896.8, Math.PI/2, 36],[774.0, X.z1-0.06, Math.PI, 37],[776.2, X.z1-0.06, Math.PI, 38]]){
        sign(0.9, 0.9, (c, W, H)=>{ c.fillStyle="#08060c"; c.fillRect(0, 0, W, H); const P=["#3affd8","#ff3ae8","#f2ff3a","#8a5aff"][i-35];
          for(let k=0;k<7;k++){ c.strokeStyle=P; c.lineWidth=4; c.beginPath(); c.arc(W/2, H*0.45, 10+k*12, k*0.7, k*0.7+4.4); c.stroke(); }
          say(c, ["TRIP OUT","GLW","NEBULA","ZODIAC"][i-35], W/2, H*0.88, W*0.72, H*0.14, P, "800", "'Cooper Black', Georgia, serif"); }, x, F+1.6, z, ry, true, 240); }
      const L={x:775.0, y:EHH-0.3, z:-1895.5, color:0x8a4aff, intensity:0.9, dist:5, decay:1.6, indoor:true}; LAMPS.push(L);
      B(0.6, 0.06, 0.08, 775.0, EHH-0.1, -1895.5, "#1a1a1a"); B(0.56, 0.02, 0.05, 775.0, EHH-0.14, -1895.5, "#a87aff", 0, GLW);
      // a low couch of cushions along the back, and a lava lamp on a crate
      for(let k=0;k<3;k++) RB(0.7, 0.3, 0.7, 773.0+k*0.75, F+0.15, X.z1-0.42, ["#3a1a5a","#5a1a3a","#1a3a5a"][k], 0, 0.12);
      addCol(772.6, 775.3, X.z1-0.8, X.z1, F-0.05, F+0.3);
      B(0.4, 0.4, 0.4, 776.8, F+0.2, X.z1-0.4, "#5a3a22"); CN(0.06, 0.09, 0.3, 776.8, F+0.6, X.z1-0.4, "#e83a8a", 14, GL); S(0.04, 776.8, F+0.6, X.z1-0.4, "#ff6aa8", GLW);
      addCol(776.6, 777.0, X.z1-0.6, X.z1-0.2, F-0.05, F+0.75); }
    // the lights: track heads on two rails, the room's lamps warm, one teal over the cases
    for(const z of [-1902.6, -1899.0]){ B(15.0, 0.04, 0.05, 781.0, EHH-0.09, z, "#1a1a1a");
      for(let k=0;k<6;k++){ const x=775.0+k*2.4; CN(0.04, 0.06, 0.14, x, EHH-0.2, z, "#2a2a2a", 10); S(0.03, x, EHH-0.27, z, "#fff0d0", GLW); } }
    for(const [x, z, col] of [[777.5, -1901.5, 0xffd8b0],[784.5, -1901.5, 0xffd8b0],[783.5, -1895.5, 0xffc8a0]]) LAMPS.push({x:x, y:EHH-0.5, z:z, color:col, intensity:0.75, dist:8, decay:1.6, indoor:true});
    LAMPS.push({x:788.6, y:EHH-0.6, z:-1902.5, color:0x6ad8d8, intensity:0.5, dist:5, decay:1.6, indoor:true});
    NORTHRD.radios.push({x:788.0, y:F+2.4, z:-1894.0, station:3, house:"THE COSMIC OWL", zone:"THE COSMIC OWL · THE SHOP", vol:0.55, reach:14});
    B(0.3, 0.2, 0.2, 788.0, EHH-0.3, X.z1-0.12, "#1a1a1a"); }

  /* ================================================================ The Saffron Lantern (round 60) ================================================================
     Up the lane north off the run, past the bait shop's woods and round the curve into its lot: an Indian kitchen with an
     all-you-can-eat buffet. Brick under a shingled gable; inside, turmeric plaster under a dark ceiling and its beams,
     brass lanterns over the tables, marigolds and lights strung everywhere. The buffet is one long island of steam pans
     both sides under a sneeze guard, with the chai, lassi and sweets counter beyond it and the kitchen through its pass,
     the tandoors glowing. Booths down the west wall, communal tables, four-tops, the patio and the lawn out east. */
  const CU=N.curry, CS=CU.site, CR=CU.road;
  NORTHRD.curry={};
  { const RX0=900, RX1=936, RZ0=-2044, RZ1=-2020, FR=LY+0.2, ER=FR+3.9, ZK=-2038, ZB=-2034.5;
    NORTHRD.curry.FR=FR;
    const PLc="#c89048", TEAL="#1e4a4a", BRK="#c8a090", WOODc="#5a2e1e", BRASS="#b8883a", PLATE="#d8ccb0";
    addZone(CR.x0, CR.x1, CR.z0, CR.z1, Y-4, Y+20, "THE SAFFRON LANTERN");
    addZone(CS.x0, CS.x1, CS.z0, CS.z1, Y-4, Y+24, "THE SAFFRON LANTERN");
    const OPC={s:[[902.0, 907.0, FR+0.85, FR+2.55, "win"],[909.0, 914.6, FR+0.85, FR+2.55, "win"],[917.0, 919.0, FR, FR+2.16, "door"],[921.4, 927.0, FR+0.85, FR+2.55, "win"],[929.0, 934.0, FR+0.85, FR+2.55, "win"]],
               e:[[-2041.6, -2039.0, FR+1.1, FR+2.3, "win"],[-2031.6, -2030.6, FR, FR+2.12, "door"],[-2028.6, -2022.0, FR+0.85, FR+2.55, "win"]],
               w:[[-2031.8, -2027.2, FR+0.95, FR+2.45, "win"],[-2026.4, -2021.8, FR+0.95, FR+2.45, "win"]], n:[]};
    const IC=shed(RX0, RX1, RZ0, RZ1, FR, ER, 2.4, OPC, BRK, TEAL, PLc, "#3a2a26", "THE SAFFRON LANTERN · THE DINING ROOM", "#4a2a22", "brick", "plaster");
    addZone(IC.x0, IC.x1, IC.z0, ZK, FR-0.5, ER, "THE SAFFRON LANTERN · THE KITCHEN", true);
    // the floors: dark boards in the dining room, red quarry tile in the kitchen (a step up the ladder and a hair higher)
    floor(IC, FR, (c, W, H)=>{ for(let k=0;k<8;k++){ c.fillStyle=["#4a2a1a","#3e2416","#52301c","#462818"][k%4]; c.fillRect(0, k*32, W, 32); c.fillStyle="#1e120a"; c.fillRect(0, k*32, W, 2); c.fillRect(((k*83)%W), k*32, 2, 32); c.fillRect(((k*83+140)%W), k*32, 2, 32); }
      for(let k=0;k<700;k++){ c.fillStyle="rgba(0,0,0,"+(0.03+(k%7)/100)+")"; c.fillRect((k*71)%W, (k*113)%H, 8+(k%11), 1); } }, 1.8);
    { const t=signTex(256, 256, (c, W, H)=>{ c.fillStyle="#3a2a22"; c.fillRect(0, 0, W, H); for(let i=0;i<4;i++) for(let j=0;j<4;j++){ c.fillStyle=["#8a3a26","#7e3422","#92402a"][(i*3+j)%3]; c.fillRect(i*64+2, j*64+2, 60, 60); } });
      t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set((IC.x1-IC.x0)/1.2, (ZK-0.07-IC.z0)/1.2);
      const m=new T.Mesh(new T.PlaneGeometry(IC.x1-IC.x0-0.03, ZK-0.08-IC.z0-0.02), new T.MeshStandardMaterial({map:t, roughness:0.7, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2}));
      m.rotation.x=-Math.PI/2; m.position.set((IC.x0+IC.x1)/2, FR+0.013, (IC.z0+ZK-0.08)/2); m.receiveShadow=true; scene.add(m); }
    // the kitchen's partition: its door at the west end and the pass across the middle, a steel ledge through it, heat lamps over
    // (a partition with no room side: the pieces over and under its openings stand 6 mm proud both ways, so no faces share a plane)
    { const pc=(a, b, y0, y1, e)=>{ wallBox("plaster", a, b, ZK-0.07-e, ZK+0.07+e, y0, y1, PLc, 0.6, FR); addCol(a, b, ZK-0.07, ZK+0.07, y0, y1); };
      pc(IC.x0-0.01, 902.2, FR, ER-0.05, 0); pc(903.2, 910.0, FR, ER-0.05, 0); pc(920.0, IC.x1+0.01, FR, ER-0.05, 0);
      pc(902.2, 903.2, FR+2.12, ER-0.05, 0.006); pc(910.0, 920.0, FR, FR+1.0, 0.006); pc(910.0, 920.0, FR+2.1, ER-0.05, 0.006); }
    makeDoor(XF(902.22, ZK, 0), 0, FR+0.01, 0, "THE SAFFRON LANTERN · THE KITCHEN", true, 0, "vision", 0x6a5a3a);
    B(10.3, 0.04, 0.56, 915.0, FR+1.015, ZK, "#a8acb0", 0, CH);
    for(let k=0;k<5;k++){ const x=911.0+k*2.0; B(0.5, 0.06, 0.16, x, FR+1.98, ZK+0.2, "#2a2a2e"); B(0.44, 0.012, 0.12, x, FR+1.944, ZK+0.2, "#ff9a5a", 0, GLW); }
    B(10.2, 0.08, 0.06, 915.0, FR+2.05, ZK+0.2, "#3a2a22");
    // trim round the pass and the kitchen door (proud of the plaster both sides)
    for(const sg of [1, -1]){ const zf=ZK+sg*0.092;
      B(10.2, 0.08, 0.024, 915.0, FR+2.144, zf, TEAL); for(const x of [909.955, 920.045]) B(0.07, 1.18, 0.024, x, FR+1.55, zf, TEAL);
      B(1.16, 0.08, 0.024, 902.7, FR+2.164, zf, TEAL); for(const x of [902.155, 903.245]) B(0.07, 2.12, 0.024, x, FR+1.06, zf, TEAL); }

    // ---- the kitchen: two tandoors under the hood, the range and its stockpots, the prep island, shelves, the dish pit ----
    for(const tx of [912.0, 915.0]){ const tz=-2042.7; CN(0.46, 0.5, 0.92, tx, FR+0.46, tz, "#a8643a", 20); C(0.44, 0.06, tx, FR+0.95, tz, "#6a3a22", 20);
      C(0.3, 0.02, tx, FR+0.975, tz, "#2a140c", 18); C(0.26, 0.012, tx, FR+0.99, tz, "#ff7a2a", 18, 0, 0, 0, GLW);
      for(let k=0;k<3;k++) tubeE(V3(tx-0.2+k*0.2, FR+0.99, tz-0.1), V3(tx-0.26+k*0.2, FR+1.6, tz-0.34), 0.006, "#9a9aa0", CH);
      addCol(tx-0.5, tx+0.5, tz-0.5, tz+0.5, FR-0.05, FR+1.0); }
    B(4.6, 0.6, 1.4, 913.5, ER-0.6, IC.z0+0.72, "#9a9ea2", 0, CH); B(4.5, 0.04, 1.3, 913.5, ER-0.92, IC.z0+0.72, "#6a6e72", 0, CH);
    { const x0=918.0, x1=928.0, z=IC.z0+0.45; B(x1-x0, 0.86, 0.86, (x0+x1)/2, FR+0.43, z, "#8a8e92", 0, CH); B(x1-x0+0.04, 0.04, 0.9, (x0+x1)/2, FR+0.88, z, "#5a5e62", 0, CH);
      for(let k=0;k<10;k++) for(const dz of [-0.2, 0.2]){ const x=x0+0.5+k*1.0; ent(new T.TorusGeometry(0.11, 0.012, 6, 16), x, FR+0.905, z+dz, "#2a2a2a", Math.PI/2, 0, 0); }
      for(const [x, r, h, c] of [[918.8, 0.2, 0.36, "#a8acb0"],[920.8, 0.24, 0.42, "#a8acb0"],[923.4, 0.16, 0.24, "#8a8e92"],[925.6, 0.2, 0.32, "#a8acb0"],[927.2, 0.14, 0.2, "#3a3a3e"]]){
        C(r, h, x, FR+0.9+h/2+0.012, z+0.05, c, 18, 0, 0, 0, CH); C(r-0.02, 0.012, x, FR+0.9+h+0.012, z+0.05, ["#b8502a","#6a3a1e","#d0a04a","#3e5a24","#c0642a"][Math.round(x)%5], 16); }
      B(x1-x0, 0.7, 1.2, (x0+x1)/2, ER-0.5, z+0.15, "#9a9ea2", 0, CH);
      addCol(x0, x1, IC.z0, z+0.44, FR-0.05, FR+0.95); }
    { const x0=905.5, x1=910.5, z=-2040.9; B(x1-x0, 0.04, 0.8, (x0+x1)/2, FR+0.9, z, "#a8acb0", 0, CH); B(x1-x0-0.1, 0.03, 0.7, (x0+x1)/2, FR+0.2, z, "#8a8e92", 0, CH);
      for(const x of [x0+0.05, x1-0.05]) for(const dz of [-0.35, 0.35]) C(0.02, 0.88, x, FR+0.44, z+dz, "#8a8e92", 8, 0, 0, 0, CH);
      for(let k=0;k<6;k++){ C(0.12, 0.08, x0+0.5+k*0.8, FR+0.96, z-0.15, ["#c0642a","#3e5a24","#d8ccaa","#8a3a26","#d0a04a","#6a3a1e"][k], 14); B(0.4, 0.03, 0.3, x0+0.6+k*0.8, FR+0.935, z+0.2, "#8a6a44"); }
      addCol(x0, x1, z-0.4, z+0.4, FR-0.05, FR+0.95); }
    { const x0=IC.x0, x1=IC.x0+0.55, z0=-2043.5, z1=-2039.2; for(let k=0;k<5;k++) B(x1-x0-0.02, 0.025, z1-z0, (x0+x1)/2+0.01, FR+0.3+k*0.45, (z0+z1)/2, "#8a8e92", 0, CH);
      for(let k=0;k<14;k++){ const r=k%5, x=x0+0.28, z=z0+0.3+((k*0.7)%(z1-z0-0.6)); RB(0.3, 0.26, 0.3, x, FR+0.45+r*0.45, z, ["#c84a2a","#d8b03a","#5a7a3a","#8a6a44","#3a3a3e"][k%5], 0, 0.03); }
      addCol(x0, x1, z0, z1, FR-0.05, FR+2.2); }
    { const x0=929.4, x1=IC.x1, z=IC.z0+0.45; B(x1-x0, 0.86, 0.86, (x0+x1)/2, FR+0.43, z, "#8a8e92", 0, CH); B(x1-x0, 0.04, 0.9, (x0+x1)/2, FR+0.88, z, "#a8acb0", 0, CH);
      B(1.2, 0.03, 0.6, 931.5, FR+0.905, z, "#4a4e52", 0, CH); tubeE(V3(931.5, FR+0.9, z-0.3), V3(931.5, FR+1.5, z-0.1), 0.015, "#a8acb0", CH);
      for(let k=0;k<8;k++) C(0.13, 0.012, 933.6, FR+0.92+k*0.016, z, PLATE, 18);
      addCol(x0, x1, IC.z0, z+0.44, FR-0.05, FR+0.95); }

    // ---- the buffet: one long island, steam pans down both sides, the sneeze guard and its shelf, the labels ----
    const DISH=[["BUTTER CHICKEN","#c0642a"],["CHICKEN TIKKA MASALA","#b8502a"],["SAAG PANEER","#3e5a24"],["CHANA MASALA","#8a5228"],["DAL MAKHANI","#6a3a1e"],["ALOO GOBI","#c8a03a"],
                ["VEG BIRYANI","#d0a04a"],["BASMATI RICE","#d4c8a0"],["LAMB ROGAN JOSH","#7a2a1a"],["MALAI KOFTA","#c8843a"],["VEGETABLE PAKORAS","#a8702a"],["TANDOORI CHICKEN","#a8301e"]];
    { const X0=906.0, X1=924.0, ZM=ZB, L=X1-X0, top=FR+0.9;
      RB(L, 0.86, 1.4, (X0+X1)/2, FR+0.43, ZM, "#6a2a1a", 0, 0.05);
      for(let k=0;k<9;k++) for(const sg of [1, -1]) B(1.6, 0.5, 0.02, X0+1.0+k*2.0, FR+0.42, ZM+sg*0.712, "#7a3a24");
      B(L+0.06, 0.04, 1.46, (X0+X1)/2, top-0.02, ZM, "#8a8e92", 0, CH);
      for(const sg of [1, -1]){ B(L+0.04, 0.04, 0.22, (X0+X1)/2, FR+0.82, ZM+sg*0.82, "#a8acb0", 0, CH); for(let k=0;k<7;k++) C(0.015, 0.1, X0+0.4+k*2.9, FR+0.86, ZM+sg*0.74, "#a8acb0", 6, 0, 0, 0, CH); }
      // the pans: a steel body, the food standing a centimetre proud of its rim, a few garnishes
      DISH.forEach(([nm, col], i)=>{ const x=X0+0.85+i*1.4;
        for(const sg of [1, -1]){ const z=ZM+sg*0.33;
          B(1.22, 0.1, 0.52, x, top+0.05, z, "#a8acb0", 0, CH); B(1.14, 0.03, 0.44, x, top+0.095, z, col);
          B(1.24, 0.012, 0.012, x, top+0.106, z+0.255, "#c8ccd0", 0, CH); B(1.24, 0.012, 0.012, x, top+0.106, z-0.255, "#c8ccd0", 0, CH);
          const q=_trng(i*7+(sg>0 ? 1 : 2));
          if(nm.indexOf("PANEER")>=0 || nm.indexOf("KOFTA")>=0) for(let k=0;k<9;k++) B(0.05, 0.03, 0.05, x-0.44+(k%5)*0.22+q()*0.08, top+0.112+(k%2)*0.004, z-0.12+((k/5)|0)*0.18+q()*0.06, nm.indexOf("KOFTA")>=0 ? "#8a5a2a" : "#d0c4a8", q()*3);
          if(nm.indexOf("TANDOORI")>=0 || nm.indexOf("PAKORA")>=0) for(let k=0;k<8;k++) ent(new T.SphereGeometry(0.06, 7, 5), x-0.42+(k%4)*0.28+q()*0.06, top+0.12+(k%2)*0.006, z-0.1+((k/4)|0)*0.2, nm.indexOf("TANDOORI")>=0 ? "#9a2a18" : "#a8702a", 0, q()*3, 0.3);
          if(nm.indexOf("BIRYANI")>=0 || nm.indexOf("CHANA")>=0 || nm.indexOf("BUTTER")>=0) for(let k=0;k<14;k++) B(0.02, 0.008, 0.02, x-0.48+(k%7)*0.15+q()*0.1, top+0.112+(k%3)*0.002, z-0.12+((k/7)|0)*0.2+q()*0.06, k%3 ? "#3e6a24" : "#e0b848", q()*3);
          tubeE(V3(x+0.35, top+0.11, z), V3(x+0.5, top+0.32, z+sg*0.12), 0.008, "#c8ccd0", CH); } });
      // the sneeze guard: posts down the middle, a pane leaning out over each side, a glass shelf on top, heat strips under it
      for(let k=0;k<=6;k++) C(0.018, 0.62, X0+0.15+k*(L-0.3)/6, top+0.31, ZM, "#c8ccd0", 8, 0, 0, 0, CH);
      for(const sg of [1, -1]){ ent(boxGeo(L-0.1, 0.008, 0.56), (X0+X1)/2, top+0.47, ZM+sg*0.27, "#a8c8c8", -sg*0.42, 0, 0, GL); }
      B(L-0.1, 0.012, 0.5, (X0+X1)/2, top+0.63, ZM, "#a8c8c8", 0, GL);
      for(const sg of [1, -1]) B(L-0.4, 0.015, 0.06, (X0+X1)/2, top+0.61, ZM+sg*0.15, "#ffb070", 0, GLW);
      // the labels: a board along each side standing on the shelf's front edge
      for(const sg of [1, -1]) for(const half of [0, 1]){ const names=DISH.slice(half*6, half*6+6), cx=X0+0.85+(half*6+2.5)*1.4;
        sign(8.3, 0.13, (c, W, H)=>{ c.fillStyle="#2a140c"; c.fillRect(0, 0, W, H); c.fillStyle="#b8883a"; c.fillRect(0, 2, W, 2); c.fillRect(0, H-4, W, 2);
          const cellW=W/6; for(let k=0;k<6;k++){ const j=sg>0 ? k : 5-k; say(c, names[j][0], cellW*(k+0.5), H/2+1, cellW*0.82, H*0.5, "#e8c870", "800", "Georgia, serif"); if(k) { c.fillStyle="#6a4a2a"; c.fillRect(cellW*k-1, 8, 2, H-16); } } },
          cx, top+0.706, ZM+sg*0.2, sg>0 ? 0 : Math.PI, false, 2600); }
      // the plates at the west end, the naan and the chutneys at the east, both on their own small tables
      for(const [x, sg] of [[X0-0.45, 1],[X0-0.45, -1]]){ for(let k=0;k<14;k++) C(0.13, 0.01, x, FR+0.905+k*0.012, ZM+sg*0.3, PLATE, 20); }
      B(0.8, 0.86, 1.2, X0-0.45, FR+0.43, ZM, "#5a2a1a"); B(0.84, 0.04, 1.24, X0-0.45, FR+0.88, ZM, "#8a8e92", 0, CH);
      B(0.8, 0.86, 1.2, X1+0.45, FR+0.43, ZM, "#5a2a1a"); B(0.84, 0.04, 1.24, X1+0.45, FR+0.88, ZM, "#8a8e92", 0, CH);
      CN(0.24, 0.18, 0.14, X1+0.45, FR+0.97, ZM-0.28, "#8a5a2a", 14); for(let k=0;k<6;k++) ent(new T.CylinderGeometry(0.11, 0.11, 0.012, 12), X1+0.45+((k%3)-1)*0.05, FR+1.05+k*0.012, ZM-0.28, "#c89a5a", 0.4, k, 0);
      for(let k=0;k<5;k++){ C(0.065, 0.06, X1+0.27+(k%3)*0.17, FR+0.93, ZM+0.12+((k/3)|0)*0.2, "#8a8e92", 12, 0, 0, 0, CH); C(0.058, 0.012, X1+0.27+(k%3)*0.17, FR+0.962, ZM+0.12+((k/3)|0)*0.2, ["#d0ccb8","#4a8a3a","#6a2a1a","#c8842a","#b83a2a"][k], 12); }
      addCol(X0-0.85, X1+0.85, ZM-0.7, ZM+0.7, FR-0.05, FR+1.5);
      // a banner hung over the island
      for(const x of [X0+3, X1-3]) tubeE(V3(x, ER-0.06, ZM), V3(x, FR+2.62, ZM), 0.004, "#2a2a2a");
      for(const sg of [1, -1]) sign(6.4, 0.6, (c, W, H)=>{ c.fillStyle="#7a1a2a"; c.fillRect(0, 0, W, H); c.strokeStyle="#e8b848"; c.lineWidth=6; c.strokeRect(8, 8, W-16, H-16);
          for(let k=0;k<14;k++){ c.fillStyle=k%2 ? "#e88a2a" : "#e8c83a"; c.beginPath(); c.arc(30+k*(W-60)/13, H-12, 6, 0, 6.283); c.fill(); }
          say(c, "THE BIG BUFFET · ALL YOU CAN EAT", W/2, H*0.46, W*0.8, H*0.5, "#f2d890", "800", "Georgia, serif"); }, (X0+X1)/2, FR+2.92, ZM+sg*0.012, sg>0 ? 0 : Math.PI, false, 1400); }

    // ---- chai, lassi and sweets: a counter against the partition east of the buffet ----
    { const x0=925.6, x1=934.6, z=ZK+0.07+0.36; RB(x1-x0, 0.9, 0.72, (x0+x1)/2, FR+0.45, z, "#1e4a4a", 0, 0.04); B(x1-x0+0.04, 0.04, 0.76, (x0+x1)/2, FR+0.92, z, "#6a4a3a");
      for(let k=0;k<6;k++) B(1.3, 0.6, 0.012, x0+0.75+k*1.5, FR+0.45, z+0.366, "#2a5a5a");
      for(const x of [926.4, 927.5]){ C(0.2, 0.62, x, FR+1.25, z-0.08, "#a8acb0", 18, 0, 0, 0, CH); CN(0.2, 0.08, 0.12, x, FR+1.62, z-0.08, "#a8acb0", 18, CH); B(0.05, 0.05, 0.1, x, FR+1.05, z+0.14, "#2a2a2a"); }
      for(const [x, col] of [[929.0, "#e8a03a"],[929.6, "#d8c8a8"]]){ C(0.14, 0.48, x, FR+1.18, z-0.1, col, 16, 0, 0, 0, GL); gndTag("held:shelf", ME, ()=>C(0.15, 0.06, x, FR+1.45, z-0.1, "#3a3a3e", 16));   /* (the dispenser's lid on its glass) */ B(0.3, 0.2, 0.3, x, FR+1.04, z-0.1, "#3a3a3e"); }
      for(let k=0;k<12;k++) C(0.04, 0.09, 930.3+(k%4)*0.1, FR+0.985+((k/4)|0)*0.1, z+0.15, k%2 ? "#d8ccb0" : "#c8b8a0", 10);
      B(0.7, 0.08, 0.42, 931.6, FR+0.98, z, "#a8acb0", 0, CH); for(let k=0;k<12;k++) S(0.04, 931.33+(k%4)*0.18, FR+1.04, z-0.12+((k/4)|0)*0.12, "#5a2a14");
      B(0.7, 0.08, 0.42, 932.5, FR+0.98, z, "#a8acb0", 0, CH); B(0.64, 0.02, 0.36, 932.5, FR+1.015, z, "#d8c8a0");
      B(0.6, 0.08, 0.42, 933.6, FR+0.98, z, "#a8acb0", 0, CH); B(0.54, 0.02, 0.36, 933.6, FR+1.015, z, "#e8a040");
      for(let k=0;k<5;k++) C(0.045, 0.012, 934.2, FR+0.95+k*0.014, z+0.18, "#3a6a6a", 12);
      addCol(x0, x1, ZK+0.07, z+0.37, FR-0.05, FR+1.7);
      sign(4.2, 0.6, (c, W, H)=>{ c.fillStyle="#1e4a4a"; c.fillRect(0, 0, W, H); c.strokeStyle="#e8b848"; c.lineWidth=5; c.strokeRect(8, 8, W-16, H-16);
        say(c, "CHAI · MANGO LASSI · SWEETS", W/2, H*0.42, W*0.78, H*0.42, "#f2d890", "800", "Georgia, serif"); say(c, "free refills on chai, all night", W/2, H*0.76, W*0.6, H*0.2, "#e8c8a0", "700", "Georgia, serif"); },
        (x0+x1)/2, FR+2.35, ZK+0.087, 0, false, 900); }

    // ---- the chalkboard: today's buffet, over the board games on the partition's west end ----
    { const cx=906.6; B(3.5, 1.7, 0.03, cx, FR+2.15, ZK+0.087, "#5a3a22");
      sign(3.3, 1.5, (c, W, H)=>{ c.fillStyle="#1e2a26"; c.fillRect(0, 0, W, H); for(let k=0;k<300;k++){ c.fillStyle="rgba(220,220,200,0.04)"; c.fillRect((k*97)%W, (k*61)%H, 18, 2); }
        say(c, "TODAY'S BUFFET", W/2, H*0.12, W*0.6, H*0.12, "#f2d890", "800", "Georgia, serif");
        const L1=["Butter Chicken","Tikka Masala","Saag Paneer","Chana Masala","Dal Makhani","Aloo Gobi","Veg Biryani"], L2=["Rogan Josh","Malai Kofta","Pakoras","Tandoori Chicken","Garlic Naan","Raita & Chutneys","Gulab Jamun · Kheer"];
        for(let k=0;k<7;k++){ say(c, L1[k], W*0.27, H*(0.27+k*0.095), W*0.38, H*0.075, "#e8e0c8", "700", "Georgia, serif"); say(c, L2[k], W*0.73, H*(0.27+k*0.095), W*0.38, H*0.075, "#e8e0c8", "700", "Georgia, serif"); }
        c.fillStyle="#e88a3a"; c.fillRect(W*0.49, H*0.24, 3, H*0.64); }, cx, FR+2.15, ZK+0.108, 0, false, 900);
      // the shelf of board games under it
      const x0=904.4, x1=908.8, z=ZK+0.07+0.17; B(x1-x0, 0.03, 0.34, (x0+x1)/2, FR+0.015, z, WOODc); B(x1-x0, 0.03, 0.34, (x0+x1)/2, FR+1.0, z, WOODc);
      for(const y of [FR+0.34, FR+0.67]) B(x1-x0-0.06, 0.025, 0.32, (x0+x1)/2, y, z, WOODc); for(const x of [x0+0.015, x1-0.015, (x0+x1)/2]) B(0.03, 1.0, 0.34, x, FR+0.5, z, WOODc);
      const q=_trng(6060); for(let s=0;s<3;s++){ let x=x0+0.06; while(x<x1-0.4){ const w=0.26+q()*0.18, h=0.05+q()*0.06; let y=FR+0.03+s*0.33+0.0125;
        if(Math.abs(x+w/2-(x0+x1)/2)<w/2+0.03){ x+=0.06; continue; }
        for(let n=0;n<2+((q()*3)|0);n++){ if(y+h>FR+0.33+s*0.33){ break; } B(w, h, 0.28, x+w/2, y+h/2, z, ["#b83a2a","#2a5a8a","#d8a83a","#3a7a3a","#6a2a6a","#d86a2a","#2a2a2e"][(q()*7)|0]); y+=h+0.003; } x+=w+0.04; } }
      addCol(x0, x1, ZK+0.07, z+0.18, FR-0.05, FR+1.02); }

    // ---- the dining room: booths down the west wall, communal tables, four-tops by the patio door ----
    const CSEATS=[];
    const chair=(x, z, yaw, col, pd, top)=>{ const fx=-Math.sin(yaw), fz=-Math.cos(yaw);
      RB(0.42, 0.05, 0.42, x, FR+0.445, z, col, yaw, 0.02);
      for(const [a, b] of [[-0.17, -0.17],[0.17, -0.17],[-0.17, 0.17],[0.17, 0.17]]) C(0.016, 0.42, x+a, FR+0.21, z+b, "#2a1a10", 6);
      RB(0.42, 0.42, 0.04, x-fx*0.2, FR+0.68, z-fz*0.2, col, yaw, 0.02);
      addSeat(x, z, FR, yaw, "THE SAFFRON LANTERN"); CSEATS.push([x, z, yaw, pd, top]); };
    const CHC=["#1e7a7a","#d89a2a","#a82a4a","#3a7a3a","#d86a2a","#6a3a8a"];
    // the communal tables: three long ones, ten chairs a side
    const LONGZ=[-2029.6, -2026.2, -2022.8];
    LONGZ.forEach((tz, r)=>{ const x0=904.4, x1=913.6; RB(x1-x0, 0.05, 0.9, (x0+x1)/2, FR+0.75, tz, "#6a3a22", 0, 0.02);
      for(const x of [x0+0.3, (x0+x1)/2, x1-0.3]) B(0.08, 0.72, 0.7, x, FR+0.36, tz, "#2a1a10");
      for(let k=0;k<10;k++){ const x=x0+0.48+k*0.915; chair(x, tz-0.62, Math.PI, CHC[(k+r)%6], 0.36, FR+0.775); chair(x, tz+0.62, 0, CHC[(k+r+3)%6], 0.36, FR+0.775); }
      addCol(x0, x1, tz-0.45, tz+0.45, FR-0.05, FR+0.77);
      // a lantern over each table's middle and the ends
      for(const x of [x0+1.5, (x0+x1)/2, x1-1.5]){ tubeE(V3(x, ER-0.06, tz), V3(x, FR+2.32, tz), 0.004, "#2a2a2a"); CN(0.09, 0.14, 0.3, x, FR+2.15, tz, BRASS, 8, CH); CN(0.02, 0.09, 0.08, x, FR+2.34, tz, BRASS, 8, CH); C(0.1, 0.18, x, FR+2.13, tz, "#ffb860", 8, 0, 0, 0, GLW); C(0.14, 0.02, x, FR+1.99, tz, BRASS, 8, 0, 0, 0, CH); }
      for(let k=0;k<4;k++){ const x=x0+1.2+k*2.3; C(0.05, 0.08, x, FR+0.815, tz, ["#d89a2a","#a82a4a","#3a6a6a","#6a3a22"][k], 10); C(0.012, 0.05, x+0.015, FR+0.88, tz, "#5a3a22", 6); } });
    // the four-tops: round tables, a chair each way
    for(const tx of [922.6, 926.6, 930.6]) for(const tz of [-2029.2, -2025.7, -2022.4]){ C(0.5, 0.04, tx, FR+0.75, tz, "#6a3a22", 24); C(0.05, 0.7, tx, FR+0.37, tz, "#2a1a10", 10); C(0.26, 0.03, tx, FR+0.015, tz, "#2a1a10", 16);
      for(let k=0;k<4;k++){ const a=k*Math.PI/2+(tz>-2024 ? Math.PI/4 : 0), dx=Math.sin(a)*0.78, dz=Math.cos(a)*0.78; chair(tx+dx, tz+dz, Math.atan2(dx, dz), CHC[(k+Math.round(tx))%6], 0.44, FR+0.77); }
      addCol(tx-0.45, tx+0.45, tz-0.45, tz+0.45, FR-0.05, FR+0.77);
      tubeE(V3(tx, ER-0.06, tz), V3(tx, FR+2.32, tz), 0.004, "#2a2a2a"); CN(0.12, 0.18, 0.34, tx, FR+2.15, tz, "#8a2a3a", 8); C(0.11, 0.2, tx, FR+2.13, tz, "#ffa850", 8, 0, 0, 0, GLW); }
    // the booths: five down the west wall, the backs shared between them, deep red seats
    const BZ=[-2031.0, -2028.9, -2026.8, -2024.7, -2022.6], bx0=IC.x0+0.01, bx1=901.9;
    for(const zb of BZ){ RB(bx1-bx0-0.15, 0.05, 0.76, (bx0+bx1)/2-0.07, FR+0.75, zb, "#6a3a22", 0, 0.02); C(0.05, 0.72, bx1-0.45, FR+0.36, zb, "#2a1a10", 10); C(0.12, 0.02, bx1-0.45, FR+0.012, zb, "#2a1a10", 14);   /* (round 67: a smaller foot, clear of the diners' shoes under the table) */
      for(const sg of [-1, 1]){ RB(bx1-bx0, 0.14, 0.5, (bx0+bx1)/2, FR+0.39, zb+sg*0.71, "#7a1e2a", 0, 0.05); B(bx1-bx0-0.04, 0.32, 0.46, (bx0+bx1)/2, FR+0.16, zb+sg*0.71, "#3a1a12");
        for(const x of [900.62, 901.36]){ addSeat(x, zb+sg*0.71, FR, sg<0 ? Math.PI : 0, "THE SAFFRON LANTERN"); CSEATS.push([x, zb+sg*0.71, sg<0 ? Math.PI : 0, 0.45, FR+0.775]); } }
      addCol(bx0, bx1-0.15, zb-0.38, zb+0.38, FR-0.05, FR+0.77);
      tubeE(V3(901.0, ER-0.06, zb), V3(901.0, FR+2.0, zb), 0.004, "#2a2a2a"); S(0.12, 901.0, FR+1.9, zb, "#ffc070", GLW); ent(new T.SphereGeometry(0.16, 10, 6, 0, 6.283, 0, 1.4), 901.0, FR+1.93, zb, BRASS, 0, 0, 0, CH); }
    for(let k=0;k<=BZ.length;k++){ const z=BZ[0]-1.05+k*2.1; RB(bx1-bx0, 1.15, 0.1, (bx0+bx1)/2, FR+0.575, z, "#5a1a22", 0, 0.04); B(bx1-bx0, 0.05, 0.14, (bx0+bx1)/2, FR+1.17, z, WOODc);
      addCol(bx0, bx1, z-0.05, z+0.05, FR+0.78, FR+1.2); addCol(bx0, bx1, z-0.05, z+0.05, FR-0.05, FR+0.46); }
    // the host's stand by the door, fennel seeds and the menus on it
    { const hx=915.4, hz=-2021.6; RB(0.6, 1.1, 0.46, hx, FR+0.55, hz, "#5a2a1a", 0, 0.03); B(0.66, 0.04, 0.52, hx, FR+1.12, hz, BRASS, 0, CH);
      C(0.07, 0.04, hx-0.15, FR+1.16, hz, "#8a8e92", 14, 0, 0, 0, CH); C(0.062, 0.012, hx-0.15, FR+1.18, hz, "#8aa84a", 14); B(0.24, 0.05, 0.32, hx+0.12, FR+1.165, hz, "#7a1a2a");
      addCol(hx-0.3, hx+0.3, hz-0.23, hz+0.23, FR-0.05, FR+1.15);
      sign(0.44, 0.56, (c, W, H)=>{ c.fillStyle="#1e4a4a"; c.fillRect(0, 0, W, H); c.strokeStyle="#e8b848"; c.lineWidth=4; c.strokeRect(6, 6, W-12, H-12);
        say(c, "PLEASE", W/2, H*0.24, W*0.6, H*0.12, "#f2d890", "800", "Georgia, serif"); say(c, "SEAT", W/2, H*0.4, W*0.6, H*0.14, "#f2d890", "800", "Georgia, serif"); say(c, "YOURSELF", W/2, H*0.56, W*0.66, H*0.12, "#f2d890", "800", "Georgia, serif");
        say(c, "STUDENT ID", W/2, H*0.74, W*0.62, H*0.09, "#f2a8a8", "800"); say(c, "15% OFF", W/2, H*0.86, W*0.62, H*0.09, "#f2a8a8", "800"); }, hx+0.313, FR+0.62, hz, Math.PI/2, false, 200); }
    // the price board over the door inside, the spice challenge, the wall of student photos, the TV on the east wall
    sign(3.2, 0.5, (c, W, H)=>{ c.fillStyle="#2a140c"; c.fillRect(0, 0, W, H); c.strokeStyle="#e8b848"; c.lineWidth=4; c.strokeRect(6, 6, W-12, H-12);
      say(c, "ALL YOU CAN EAT · LUNCH $11.99 · DINNER $13.99", W/2, H/2, W*0.8, H*0.46, "#f2d890", "800", "Georgia, serif"); }, 918.0, FR+2.85, IC.z1-0.036, Math.PI, true, 900);
    { const px=922.8, pz=ZK+0.088;
      sign(2.6, 1.5, (c, W, H)=>{ c.fillStyle="#7a1a1a"; c.fillRect(0, 0, W, H); for(let k=0;k<9;k++){ c.fillStyle="rgba(255,180,40,"+(0.05+k*0.015)+")"; c.beginPath(); c.arc(W*0.18, H*0.55, 60-k*6, 0, 6.283); c.fill(); }
        c.fillStyle="#e83a1a"; c.beginPath(); c.moveTo(W*0.1, H*0.4); c.quadraticCurveTo(W*0.2, H*0.25, W*0.25, H*0.45); c.quadraticCurveTo(W*0.22, H*0.8, W*0.12, H*0.85); c.quadraticCurveTo(W*0.14, H*0.6, W*0.1, H*0.4); c.fill();
        c.fillStyle="#3a7a2a"; c.fillRect(W*0.16, H*0.28, 6, 18);
        say(c, "THE VINDALOO CHALLENGE", W*0.6, H*0.2, W*0.62, H*0.13, "#f2d890", "800", "Georgia, serif");
        say(c, "Finish a plate of Level 10 in 10 minutes", W*0.6, H*0.4, W*0.62, H*0.08, "#f2e8d0", "700", "Georgia, serif");
        say(c, "Win a shirt and your picture on the wall", W*0.6, H*0.52, W*0.62, H*0.08, "#f2e8d0", "700", "Georgia, serif");
        for(let k=0;k<10;k++){ c.fillStyle=["#e8c8a0","#c89a6a","#8a5a3a"][k%3]; c.fillRect(W*0.32+k*W*0.062, H*0.66, W*0.05, H*0.2); c.fillStyle="#2a2a2a"; c.beginPath(); c.arc(W*0.345+k*W*0.062, H*0.74, 6, 0, 6.283); c.fill(); }
        say(c, "SURVIVORS: 23 · TRIED: 412", W*0.6, H*0.92, W*0.5, H*0.06, "#f2a8a8", "800"); }, px, FR+1.9, pz, 0, false, 700); }
    { const tx=IC.x1-0.055, tz=-2029.6; RB(0.06, 0.74, 1.26, tx, FR+2.25, tz, "#141414", 0, 0.015);
      sign(1.18, 0.66, (c, W, H)=>{ const g=c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#5a9a4a"); g.addColorStop(1, "#3a7a2a"); c.fillStyle=g; c.fillRect(0, 0, W, H);
        c.fillStyle="#c8b880"; c.fillRect(W*0.44, H*0.3, W*0.12, H*0.5); c.fillStyle="#e8e0c8"; for(const [x, y] of [[0.5, 0.36],[0.47, 0.75],[0.3, 0.5],[0.72, 0.6],[0.62, 0.3]]){ c.fillRect(W*x-3, H*y-8, 6, 16); }
        c.fillStyle="rgba(10,10,30,0.8)"; c.fillRect(0, H*0.84, W, H*0.16); c.fillStyle="#f2e05a"; c.font="bold 13px Arial"; c.textAlign="left"; c.textBaseline="middle"; c.fillText("LAKERS XI 187/4  ·  18.2 OV", 10, H*0.92); }, tx-0.037, FR+2.25, tz, -Math.PI/2, true, 280); }
    // the murals: an elephant dressed for a festival on the west wall behind the buffet, a peacock on the east
    for(const [mx, ry, kind] of [[IC.x0+0.035, Math.PI/2, 0],[IC.x1-0.035, -Math.PI/2, 1]]){
      sign(5.0, 2.0, (c, W, H)=>{ c.fillStyle=kind ? "#1e4a4a" : "#a85a1a"; c.fillRect(0, 0, W, H);
        for(let k=0;k<26;k++){ c.strokeStyle=kind ? "rgba(232,184,72,0.5)" : "rgba(122,26,42,0.5)"; c.lineWidth=3; c.beginPath(); c.arc(W/2, H*1.25, 40+k*22, Math.PI, 0); c.stroke(); }
        c.strokeStyle="#e8b848"; c.lineWidth=8; c.strokeRect(10, 10, W-20, H-20);
        if(!kind){ c.fillStyle="#6a6a72"; c.beginPath(); c.ellipse(W*0.5, H*0.55, W*0.16, H*0.24, 0, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(W*0.33, H*0.42, W*0.08, H*0.16, 0, 0, 6.283); c.fill();
          c.lineWidth=22; c.strokeStyle="#6a6a72"; c.beginPath(); c.moveTo(W*0.27, H*0.46); c.quadraticCurveTo(W*0.2, H*0.7, W*0.25, H*0.85); c.stroke();
          for(const x of [0.4, 0.46, 0.56, 0.62]) c.fillRect(W*x, H*0.68, 24, H*0.2);
          c.fillStyle="#a82a4a"; c.beginPath(); c.ellipse(W*0.5, H*0.48, W*0.1, H*0.14, 0, 0, 6.283); c.fill(); c.fillStyle="#e8b848"; for(let k=0;k<8;k++){ c.beginPath(); c.arc(W*0.42+k*W*0.022, H*0.6, 5, 0, 6.283); c.fill(); }
          c.fillStyle="#e8c870"; c.beginPath(); c.arc(W*0.32, H*0.35, 10, 0, 6.283); c.fill(); }
        else { c.fillStyle="#1e3a7a"; c.beginPath(); c.ellipse(W*0.42, H*0.6, W*0.04, H*0.2, 0.2, 0, 6.283); c.fill(); c.beginPath(); c.arc(W*0.43, H*0.32, 14, 0, 6.283); c.fill();
          for(let k=0;k<17;k++){ const a=-0.2+k*0.11; c.strokeStyle="#2a7a4a"; c.lineWidth=5; c.beginPath(); c.moveTo(W*0.44, H*0.75); c.lineTo(W*0.44+Math.cos(a)*W*0.4, H*0.75-Math.sin(a)*H*0.6); c.stroke();
            c.fillStyle="#e8b848"; c.beginPath(); c.arc(W*0.44+Math.cos(a)*W*0.38, H*0.75-Math.sin(a)*H*0.57, 10, 0, 6.283); c.fill(); c.fillStyle="#1e3a7a"; c.beginPath(); c.arc(W*0.44+Math.cos(a)*W*0.38, H*0.75-Math.sin(a)*H*0.57, 5, 0, 6.283); c.fill(); } }
        say(c, kind ? "EAT · LAUGH · REPEAT" : "SWAGAT · WELCOME", W*(kind ? 0.22 : 0.8), H*0.18, W*0.3, H*0.1, "#f2d890", "800", "Georgia, serif"); }, mx, FR+2.0, -2034.9, ry, false, 1200); }
    // the ceiling's beams, the strings of lights, the marigolds along the walls and in the door
    for(let k=0;k<6;k++) B(0.18, 0.24, IC.z1-IC.z0+0.02, 903.5+k*5.8, ER-0.06-0.115, (IC.z0+IC.z1)/2, "#2e1a12");
    { const GM=new T.IcosahedronGeometry(0.034, 0), MG=["#e8781a","#e8a01a","#d8501a"];
      const swag=(a, b, sag, n, glow)=>{ for(let k=0;k<=n;k++){ const t=k/n, x=a.x+(b.x-a.x)*t, y=a.y+(b.y-a.y)*t-sag*4*t*(1-t), z=a.z+(b.z-a.z)*t;
          if(glow){ if(k%3===0) S(0.024, x, y-0.03, z, ["#ffd890","#ffb070","#ff9a5a"][(k/3)%3], GLW); } else ent(GM, x, y, z, MG[k%3], k, k*0.7, 0); } };
      for(let k=0;k<7;k++){ const z=IC.z1-0.5-k*1.6; swag(V3(IC.x0+0.6, ER-0.3, z), V3(IC.x1-0.6, ER-0.3, z-0.8), 0.4, 120, true); }
      for(let k=0;k<6;k++){ const x=IC.x0+0.4+k*5.9; swag(V3(x, ER-0.2, IC.z1-0.05), V3(x+5.9, ER-0.2, IC.z1-0.05), 0.35, 60, false); swag(V3(x, ER-0.2, ZK+0.1), V3(x+5.9, ER-0.2, ZK+0.1), 0.35, 60, false); }
      for(const sg of [-1, 1]) for(let s=0;s<3;s++){ const x=918.0+sg*(1.12+s*0.1); for(let k=0;k<16;k++) ent(GM, x, FR+2.25-k*0.06, IC.z1-0.06-s*0.02, MG[(k+s)%3], k, k, 0); } }
    for(const [x, z] of [[912.0, -2030.9],[928.4, -2030.6],[918.0, -2024.3],[907.6, -2024.6],[930.2, -2023.6],[915.0, -2036.0],[930.0, -2036.0]])
      LAMPS.push({x:x, y:ER-0.7, z:z, color:0xffb470, intensity:0.85, dist:9, decay:1.5, indoor:true});
    LAMPS.push({x:914.0, y:ER-1.0, z:-2041.0, color:0xffe0c0, intensity:0.9, dist:8, decay:1.5, indoor:true});
    LAMPS.push({x:913.5, y:FR+1.3, z:-2042.0, color:0xff7a2a, intensity:0.6, dist:4, decay:1.8, indoor:true});
    NORTHRD.radios.push({x:930.0, y:ER-0.3, z:-2022.0, station:0, house:"THE SAFFRON LANTERN", zone:"THE SAFFRON LANTERN · THE DINING ROOM", vol:0.5, reach:16});
    B(0.34, 0.22, 0.22, 930.0, ER-0.2, IC.z1-0.14, "#1a1a1a");
    // plants in brass pots in the corners
    for(const [x, z] of [[IC.x1-0.4, IC.z1-0.4],[916.2, IC.z1-0.4],[920.0, IC.z1-0.4],[IC.x1-0.4, -2037.4]]){ CN(0.22, 0.16, 0.42, x, FR+0.21, z, BRASS, 14, CH);
      for(let k=0;k<9;k++){ const a=k*0.7; ent(new T.ConeGeometry(0.07, 0.7, 5), x+Math.cos(a)*0.1, FR+0.75, z+Math.sin(a)*0.1, k%2 ? "#3e6a2e" : "#4e7a34", Math.cos(a)*0.35, 0, -Math.sin(a)*0.35); }
      addCol(x-0.22, x+0.22, z-0.22, z+0.22, FR-0.05, FR+1.1); }

    // ---- the doors: the pair at the front, one onto the patio ----
    makeDoor(XF(917.02, IC.z1+WT/2, 0), 0, FR+0.01, 0, "THE SAFFRON LANTERN", true, 0, "store", 0x6a2a1a);
    makeDoor(XF(918.98, IC.z1+WT/2, Math.PI), 0, FR+0.01, 0, "THE SAFFRON LANTERN", false, 0, "store", 0x6a2a1a);
    addFlat(917.0, 919.0, IC.z1-0.02, RZ1+0.06, FR);
    makeDoor(XF(RX1-WT/2, -2030.62, Math.PI/2), 0, FR+0.01, 0, "THE SAFFRON LANTERN", false, 0, "vision", 0x6a2a1a); addFlat(IC.x1-0.02, RX1+0.06, -2031.6, -2030.6, FR);

    // ---- outside: the walk along the front, the awnings and the sign, the patio, the lawn ----
    push("concrete", boxGeo(RX1+0.05-899.4, FR-0.01-(LY-0.3), -2015.8-(RZ1+0.05), 0.6), (899.4+RX1+0.05)/2, (FR-0.01+LY-0.3)/2, (RZ1+0.05-2015.8)/2, 0, "#a8a49a"); addFlat(899.4, RX1+0.05, RZ1+0.05, -2015.8, FR-0.01);
    push("concrete", boxGeo(950.0-(RX1+0.05), FR-0.01-(Y-0.4), 24.2, 0.6), (RX1+0.05+950.0)/2, (FR-0.01+Y-0.4)/2, -2027.9, 0, "#a8a49a"); addFlat(RX1+0.05, 950.0, -2040.0, -2015.8, FR-0.01);      // (no collider: a kerb you step up)
    for(const [a, b] of [[902.0, 907.0],[909.0, 914.6],[921.4, 927.0],[929.0, 934.0],[916.4, 919.6]]){ const w=b-a+0.3, d=1.1, th=0.5;
      for(let k=0;k<Math.round(w/0.3);k++) ent(boxGeo(w/Math.round(w/0.3), k%2 ? 0.026 : 0.02, d), a-0.15+(k+0.5)*w/Math.round(w/0.3), FR+2.85-Math.sin(th)*d/2, RZ1+0.08+Math.cos(th)*d/2, k%2 ? "#d8b878" : "#8a1a2a", th, 0, 0);
      B(w, 0.18, 0.02, (a+b)/2, FR+2.85-Math.sin(th)*d-0.07, RZ1+0.08+Math.cos(th)*d+0.012, "#8a1a2a"); }
    sign(9.0, 1.0, (c, W, H)=>{ c.fillStyle="#2a140c"; c.fillRect(0, 0, W, H); c.strokeStyle="#e8b848"; c.lineWidth=6; c.strokeRect(10, 10, W-20, H-20);
      c.fillStyle="#e8a01a"; c.beginPath(); c.moveTo(W*0.08, H*0.2); c.lineTo(W*0.1, H*0.32); c.lineTo(W*0.1, H*0.7); c.lineTo(W*0.08, H*0.82); c.lineTo(W*0.06, H*0.7); c.lineTo(W*0.06, H*0.32); c.fill();
      c.fillStyle="#ffe0a0"; c.beginPath(); c.arc(W*0.08, H*0.52, H*0.1, 0, 6.283); c.fill();
      say(c, "THE SAFFRON LANTERN", W*0.54, H*0.42, W*0.72, H*0.46, "#f2c858", "800", "Georgia, serif"); say(c, "INDIAN KITCHEN · ALL-YOU-CAN-EAT BUFFET", W*0.54, H*0.76, W*0.66, H*0.18, "#e8d8b0", "700", "Georgia, serif"); },
      918.0, FR+3.38, RZ1+0.05, 0, true, 1800);
    for(const x of [913.0, 923.0]){ tubeE(V3(x, ER-0.1, RZ1+0.02), V3(x, ER+0.05, RZ1+0.55), 0.02, "#2a2a2a"); CN(0.04, 0.16, 0.1, x, ER+0.02, RZ1+0.6, "#2a2a2a", 12); }
    for(const x of [916.2, 919.8]){ B(0.14, 0.22, 0.1, x, FR+2.0, RZ1+0.07, "#2a2a2a"); CN(0.09, 0.12, 0.26, x, FR+2.25, RZ1+0.18, BRASS, 8, CH); C(0.08, 0.18, x, FR+2.24, RZ1+0.18, "#ffc070", 8, 0, 0, 0, GLW);
      const Lm={x:x, y:FR+2.1, z:RZ1+0.4, color:0xffb070, intensity:0, dist:7, decay:1.5}; LAMPS.push(Lm); NORTHRD.lamps.push(Lm); }
    // the open sign in the window, the sandwich board out front
    sign(0.9, 0.36, (c, W, H)=>{ c.fillStyle="#0a0a0c"; c.fillRect(0, 0, W, H); c.shadowBlur=12; c.shadowColor="#ff3a5a"; c.strokeStyle="#ff9aa8"; c.lineWidth=5; c.strokeRect(10, 10, W-20, H-20);
      say(c, "OPEN LATE", W/2, H/2, W*0.7, H*0.48, "#ffd0d8", "800"); c.shadowBlur=0; }, 911.8, FR+1.8, IC.z1-0.08, 0, true, 300);
    { const ax=921.2, az=-2017.6, g=FR-0.01;
      for(const sg of [1, -1]){ const m=sign(0.62, 0.9, (c, W, H)=>{ c.fillStyle="#1e2a26"; c.fillRect(0, 0, W, H); c.strokeStyle="#6a4a2a"; c.lineWidth=10; c.strokeRect(0, 0, W, H);
          say(c, "STUDENTS", W/2, H*0.16, W*0.66, H*0.1, "#f2d890", "800", "Georgia, serif"); say(c, "WELCOME", W/2, H*0.28, W*0.66, H*0.1, "#f2d890", "800", "Georgia, serif");
          say(c, "15% OFF", W/2, H*0.46, W*0.62, H*0.14, "#f2a8a8", "800"); say(c, "with your ID", W/2, H*0.58, W*0.6, H*0.07, "#e8e0c8", "700", "Georgia, serif");
          say(c, "free chai refills", W/2, H*0.74, W*0.66, H*0.07, "#a8e8c8", "700", "Georgia, serif"); say(c, "open till midnight", W/2, H*0.86, W*0.66, H*0.07, "#a8e8c8", "700", "Georgia, serif"); },
          ax, g+0.5, az+sg*0.172, sg>0 ? 0 : Math.PI, false, 220); m.rotation.x=-0.18; }
      for(const sg of [1, -1]) ent(boxGeo(0.66, 0.96, 0.02), ax, g+0.5, az+sg*0.15, "#5a3a22", -sg*0.18, 0, 0); addCol(ax-0.33, ax+0.33, az-0.25, az+0.25, g-0.05, g+0.98); }
    // the patio: picnic tables, string lights on posts, planters along its edge, two umbrellas
    { const picnic=(px, pz, c1)=>{ RB(1.8, 0.05, 0.78, px, FR+0.74, pz, c1, 0, 0.015); for(const sg of [1, -1]){ RB(1.8, 0.05, 0.3, px, FR+0.43, pz+sg*0.72, c1, 0, 0.015);
          for(const x of [px-0.7, px+0.7]) ent(boxGeo(0.06, 0.82, 0.06), x, FR+0.38, pz+sg*0.36, "#2a2a2e", sg*0.55, 0, 0);
          for(const x of [px-0.45, px+0.45]){ addSeat(x, pz+sg*0.72, FR, sg<0 ? Math.PI : 0, "THE SAFFRON LANTERN · THE PATIO"); CSEATS.push([x, pz+sg*0.72, sg<0 ? Math.PI : 0, 0.45, FR+0.765]); } }
        addCol(px-0.9, px+0.9, pz-0.39, pz+0.39, FR-0.05, FR+0.76); };
      picnic(941.0, -2037.0, "#1e6a6a"); picnic(941.0, -2024.2, "#c8782a"); picnic(948.0, -2031.0, "#8a2a3a"); picnic(948.0, -2037.4, "#3a6a3a");
      for(const [ux, uz, col] of [[941.0, -2024.2, "#c83a2a"],[948.0, -2031.0, "#e8a01a"]]){ C(0.025, 2.4, ux, FR+1.2, uz, "#8a8e92", 8, 0, 0, 0, CH);
        CN(0.04, 1.3, 0.5, ux, FR+2.3, uz, col, 8); }
      const PO=[[936.6, -2039.6],[949.6, -2039.6],[949.6, -2016.2],[936.6, -2016.2]];
      for(const [x, z] of PO){ C(0.05, 3.1, x, FR+1.55, z, "#3a2a1e", 8); addCol(x-0.06, x+0.06, z-0.06, z+0.06, FR-0.05, FR+3.1); }
      for(let k=0;k<4;k++){ const a=PO[k], b=PO[(k+1)%4], n=Math.round(Math.hypot(b[0]-a[0], b[1]-a[1])/0.16); let p=null;
        for(let j=0;j<=n;j++){ const t=j/n, w=V3(a[0]+(b[0]-a[0])*t, FR+3.0-0.5*4*t*(1-t), a[1]+(b[1]-a[1])*t); if(p) tubeE(p, w, 0.004, "#1a1a1a"); p=w; if(j%4===2) S(0.03, w.x, w.y-0.04, w.z, ["#ffd890","#ff9a5a","#ffb8d8"][(j/4|0)%3], GLW); } }
      for(const [x, z] of [[943.2, -2031.0],[943.2, -2037.0]]){ const Lm={x:x, y:FR+2.6, z:z, color:0xffc080, intensity:0, dist:10, decay:1.4}; LAMPS.push(Lm); NORTHRD.lamps.push(Lm); }
      for(const z of [-2033.4, -2028.6, -2021.4]){ RB(0.5, 0.5, 2.2, 949.7, FR+0.25, z, "#8a4a2a", 0, 0.04); B(0.42, 0.04, 2.1, 949.7, FR+0.51, z, "#3a2a1e");
        for(let k=0;k<7;k++) S(0.13, 949.7+((k%2)-0.5)*0.12, FR+0.6, z-0.9+k*0.3, ["#d86a1a","#e8a01a","#4e7a34"][k%3]); addCol(949.45, 949.95, z-1.1, z+1.1, FR-0.05, FR+0.75); } }
    // the lawn toward the water: a pair of cornhole boards, a giant block tower half played
    { const g=gy(965, -2028); for(const [cx, ry] of [[960.0, Math.PI/2],[972.0, -Math.PI/2]]){ const q=new T.Group(); q.position.set(cx, gy(cx, -2028), -2028); q.rotation.y=ry;
        const m=new T.Mesh(boxGeo(0.61, 0.02, 1.22), new T.MeshStandardMaterial({color:0x8a2a3a, roughness:0.7})); m.position.set(0, 0.2, 0); m.rotation.x=0.24; q.add(m);
        const h=new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.025, 18), new T.MeshStandardMaterial({color:0x1a1a1a})); h.position.set(0, 0.29, -0.36); h.rotation.x=0.24; q.add(h);
        scene.add(q); const r=0.65; addCol(cx-r, cx+r, -2028-r, -2028+r, g-0.05, g+0.35); }
      const jx=966.0, jz=-2036.0, jg=gy(jx, jz); for(let r=0;r<12;r++) for(let k=0;k<3;k++){ if(r>3 && (r*7+k*3)%5===0) continue; const ao=(k-1)*0.16;
        B(r%2 ? 0.14 : 0.48, 0.1, r%2 ? 0.48 : 0.14, jx+(r%2 ? ao : 0), jg+0.05+r*0.102, jz+(r%2 ? 0 : ao), "#c89a5a"); }
      addCol(jx-0.26, jx+0.26, jz-0.26, jz+0.26, jg-0.05, jg+1.25); }
    // the sign at the lane's mouth on Hollow Road, its posts beyond its ends, read from the road
    { const x=874.2, z=-1945.0, g=post(x-1.3, z-0.06, 3.0, "#3a2a1e"); post(x+1.3, z-0.06, 3.0, "#3a2a1e");
      B(2.5, 1.4, 0.06, x, g+2.15, z-0.06, "#2a140c");
      sign(2.4, 1.3, (c, W, H)=>{ c.fillStyle="#7a1a2a"; c.fillRect(0, 0, W, H); c.strokeStyle="#e8b848"; c.lineWidth=7; c.strokeRect(10, 10, W-20, H-20);
        c.fillStyle="#e8a01a"; c.beginPath(); c.arc(W/2, H*0.2, H*0.08, 0, 6.283); c.fill();
        say(c, "THE SAFFRON LANTERN", W/2, H*0.43, W*0.78, H*0.2, "#f2d890", "800", "Georgia, serif"); say(c, "INDIAN BUFFET", W/2, H*0.62, W*0.7, H*0.14, "#e8d8b0", "800", "Georgia, serif");
        say(c, "ALL YOU CAN EAT · STUDENTS 15% OFF  →", W/2, H*0.81, W*0.78, H*0.1, "#f2c8a0", "700", "Georgia, serif"); }, x, g+2.15, z, 0, false, 600); }
    // a light on a pole at the lot's corner
    { const x=943.6, z=-2001.0, g=gy(x, z); C(0.09, 7.0, x, g+3.5, z, "#5a5e62", 10, 0, 0, 0, CH); addCol(x-0.1, x+0.1, z-0.1, z+0.1, g-0.5, g+7);
      tubeE(V3(x, g+6.9, z), V3(x-1.6, g+7.1, z), 0.04, "#5a5e62", CH); RB(0.6, 0.15, 0.3, x-1.9, g+7.06, z, "#5a5e62", 0, 0.05, CH);
      push("lk_porch", boxGeo(0.44, 0.012, 0.22, 0), x-1.9, g+6.98, z, 0, "#ffffff");
      const Lm={x:x-1.9, y:g+6.8, z:z, color:0xffd8a0, intensity:0, dist:26, decay:1.3, mothy:true}; LAMPS.push(Lm); NORTHRD.lamps.push(Lm); }

    /* ---- the places at the tables (round 61): a plate in front of every diner, piled from the buffet, with a glass of
       water or a lassi by it; at the empty seats a place laid ready (a plate, a rolled napkin and its fork and knife),
       or one somebody has left (the plate half eaten, the fork across it, the napkin balled up). Everything stands a
       real gap above what it rests on; the food's undersides sink into the plate. ---- */
    const DINERS=[2, 3, 4, 6, 9, 12, 15, 18, 21, 23, 26, 29, 33, 36, 40, 44, 47, 52, 55, 58, 61, 64, 67, 70, 75, 80, 86, 92, 97, 99, 104, 107, 110, 118, 121, 127], DSET=new Set(DINERS), pq=_trng(7272), PLACES=[];
    const RICE=new T.SphereGeometry(0.052, 10, 5, 0, 6.283, 0, Math.PI/2).scale(1, 0.48, 1), DAB=new T.SphereGeometry(0.03, 8, 4, 0, 6.283, 0, Math.PI/2).scale(1, 0.5, 1);
    CSEATS.forEach((st, i)=>{ const [sx, sz, yaw, pd, top]=st, fx=-Math.sin(yaw), fz=-Math.cos(yaw), rx=Math.cos(yaw), rz=-Math.sin(yaw);
      const kind=DSET.has(i) ? "eat" : pq()<0.42 ? "set" : pq()<0.45 ? "left" : ""; if(!kind) return;
      const px=sx+fx*pd, pz=sz+fz*pd, at=(f, r)=>[px+fx*f+rx*r, pz+fz*f+rz*r];
      // the plate: a shallow dish, its foot a hair over the table
      CN(0.13, 0.095, 0.014, px, top+0.013, pz, PLATE, 22); const pt=top+0.02;
      if(kind==="eat" || kind==="left"){ const amt=kind==="eat" ? 1 : 0.45, d1=DISH[(pq()*12)|0][1], d2=DISH[(pq()*6)|0][1];
        { const [x, z]=at(-0.02, -0.035); ent(RICE, x, pt-0.002, z, "#d8cca0", 0, pq()*3, 0); }
        { const [x, z]=at(0.035, 0.045); C(0.046*Math.sqrt(amt), 0.012, x, pt+0.002, z, d1, 14); }
        if(amt>0.6){ const [x, z]=at(-0.05, 0.055); C(0.036, 0.012, x, pt+0.004, z, d2, 12); }
        if(amt>0.6){ const [x, z]=at(0.055, -0.04); ent(boxGeo(0.10, 0.012, 0.062), x, pt+0.008, z, "#d8a860", 0.12, yaw+0.5, 0.05); for(let k=0;k<3;k++){ const [a, b]=at(0.05+k*0.018, -0.05+k*0.01); C(0.007, 0.003, a, pt+0.0155+k*0.0008, b, "#5a3a1e", 6, 0.12, 0, 0.05); } }
        if(pq()<0.4){ const [x, z]=at(-0.06, -0.06); ent(DAB, x, pt-0.001, z, "#a8301e", 0, 0, 0); }
        if(kind==="left"){ const [x, z]=at(0.0, 0.01); ent(boxGeo(0.011, 0.004, 0.17), x, pt+0.017, z, "#b8bcc0", 0, yaw+0.9, 0); const [nx, nz]=at(0.05, 0.2); S(0.035, nx, top+0.03, nz, "#c8b898"); }
        else { const [kx, kz]=at(0.0, -0.19); ent(boxGeo(0.014, 0.004, 0.19), kx, top+0.009, kz, "#b8bcc0", 0, yaw, 0); } }
      else { const [nx, nz]=at(0.0, -0.2), [fx2, fz2]=at(0.0, 0.18); ent(boxGeo(0.05, 0.03, 0.2), nx, top+0.02, nz, ["#7a1a2a","#1e4a4a","#d89a2a"][i%3], 0, yaw, 0);
        ent(boxGeo(0.018, 0.004, 0.18), fx2, top+0.009, fz2, "#b8bcc0", 0, yaw, 0); }
      // the glass: water, or a mango lassi now and then, ahead and to the right of the plate
      if(kind!=="set" || pq()<0.5){ const [gx, gz]=at(0.17, 0.14), las=pq()<0.3; CN(0.034, 0.029, 0.12, gx, top+0.068, gz, "#b8c8cc", 14, GL); if(las || kind==="eat") C(0.03, las ? 0.08 : 0.06, gx, top+(las ? 0.05 : 0.04), gz, las ? "#e8a03a" : "#9ab8c0", 12); }
      if(kind==="eat") PLACES[i]={x:px, y:pt, z:pz}; });

    // ---- more at the buffet: the cutlery and napkins by the plates, soup in two brass chafers, papads and salad by the naan ----
    { const X0=906.0, X1=924.0, ZM=ZB, t0=FR+0.9;
      for(const sg of [1, -1]){ const z=ZM+sg*0.06; B(0.24, 0.1, 0.12, X0-0.62, t0+0.055, z, "#6a3a22");
        for(let k=0;k<12;k++) ent(boxGeo(0.012, 0.16, 0.004), X0-0.71+(k%6)*0.035, t0+0.13, z-0.03+((k/6)|0)*0.06, "#b8bcc0", 0.1*((k%3)-1), 0, 0.05*((k%2)-0.5)); }
      for(let k=0;k<10;k++) B(0.2, 0.006, 0.2, X0-0.28, t0+0.014+k*0.0075, ZM, k%2 ? "#a83a2a" : "#7a1a2a");
      // the chafers: round brass, the lids tipped back on their hinges, a candle's glow under each
      for(const [x, z, col] of [[X1+0.3, ZM+0.32, "#c8502a"],[X1+0.62, ZM+0.32, "#d8b85a"]]){ C(0.13, 0.1, x, t0+0.07, z, BRASS, 18, 0, 0, 0, CH); C(0.118, 0.012, x, t0+0.118, z, col, 16);
        if(col!=="#c8502a"){ ent(new T.SphereGeometry(0.132, 16, 6, 0, 6.283, 0, Math.PI/2).scale(1, 0.45, 1), x, t0+0.121, z, "#a8783a", 0, 0, 0, CH); S(0.018, x, t0+0.186, z, "#6a4a2a"); }
        C(0.03, 0.02, x, t0+0.025, z, "#ffa850", 8, 0, 0, 0, GLW);
        tubeE(V3(x+0.08, t0+0.12, z), V3(x+0.12, t0+0.3, z+0.06), 0.007, "#c8ccd0", CH); }
      CN(0.15, 0.11, 0.1, X1+0.72, t0+0.07, ZM-0.02, "#6a4a2a", 14); for(let k=0;k<5;k++) ent(new T.CylinderGeometry(0.09, 0.09, 0.006, 16), X1+0.72, t0+0.125+k*0.009, ZM-0.02, "#e0c890", 0.3+k*0.1, k*1.2, 0);
      C(0.12, 0.06, X1+0.18, t0+0.05, ZM-0.12, "#8a8e92", 16, 0, 0, 0, CH); for(let k=0;k<16;k++) S(0.018, X1+0.1+(k%4)*0.05, t0+0.08, ZM-0.2+((k/4)|0)*0.05, k%3 ? "#b84a6a" : "#d8d0b0");
      for(let k=0;k<5;k++) S(0.022, X1+0.6+k*0.04, t0+0.04, ZM+0.02, "#d8d040");
      // a little card at each end, standing clear of the table
      for(const [x, txt] of [[X0-0.45, "PLATES · FORKS · NAPKINS"],[X1+0.45, "SOUPS · NAAN · PAPAD · SALAD"]]) for(const sg of [1, -1])
        sign(0.5, 0.11, (c, W, H)=>{ c.fillStyle="#2a140c"; c.fillRect(0, 0, W, H); say(c, txt, W/2, H/2+1, W*0.8, H*0.5, "#e8c870", "800", "Georgia, serif"); }, x, t0+0.22, ZM+sg*0.58, sg>0 ? 0 : Math.PI, false, 400); }

    // ---- the people: the host, the cooks, a server going round, students at the tables, some at the buffet, a few on the patio ----
    if(typeof crowdGroup==="function"){ const G=crowdGroup("saffron lantern", 920, -2030, 110), q=_trng(6161);
      const L=(o)=>Object.assign({h:0.97+q()*0.06, skin:SKINS[(q()*5)|0], hair:HAIRS[(q()*6)|0], shirt:"#5a5a5a", pants:"#2a2e3a", shoes:"#2a2a2a"}, o);
      const HOOD=["#7a1a2a","#2a3a6a","#3a5a3a","#5a5a62","#c86a2a","#2a2a2e","#6a3a8a","#a8a090","#1e6a6a"];
      crowdAdd(G, {look:L({shirt:"#2a2a2e", pants:"#1a1a1e"}), x:914.75, z:-2021.6, y:FR, yaw:Math.PI/2, mode:"stand", sway:0.4});
      crowdAdd(G, {look:L({shirt:"#d8ccb0", pants:"#2a2a2e", skin:SKINS[3]}), x:913.5, z:-2041.6, y:FR, yaw:Math.PI, mode:"stand", sway:0.6});
      crowdAdd(G, {look:L({shirt:"#d0c4a8", pants:"#2a2a2e", skin:SKINS[4], beardStyle:"short", beard:HAIRS[0]}), x:923.0, z:-2042.2, y:FR, yaw:Math.PI, mode:"stand", sway:0.6});
      crowdAdd(G, {look:L({shirt:"#1e4a4a", pants:"#1a1a1e"}), mode:"walk", path:[[904.4, -2036.6, FR],[925.6, -2036.6, FR, 3],[925.6, -2032.5, FR],[904.4, -2032.5, FR, 2]], loop:true, yAt:()=>FR, speed:0.85});
      // students at the buffet with their plates, and in the seats
      for(const [x, z, yaw] of [[909.8, -2033.35, Math.PI],[916.4, -2033.35, Math.PI],[913.0, -2035.65, 0],[920.6, -2035.65, 0]])
        crowdAdd(G, {look:L({shirt:HOOD[(q()*9)|0], female:q()<0.5, long:q()<0.3}), x:x, z:z, y:FR, yaw:yaw, mode:"stand", job:"carry", held:"plate"});
      // the diners: each with a fork, eating from the plate laid in front of them (14q's eat job); one table in five talking over a chai instead
      for(const i of DINERS){ const s=CSEATS[i]; if(!s) continue; const fem=q()<0.5, chat=q()<0.2;
        crowdAdd(G, {look:L({shirt:HOOD[(q()*9)|0], female:fem, long:fem && q()<0.6, hairStyle:fem ? (q()<0.5 ? "pony" : "long") : (q()<0.5 ? "short" : "crop"), cap:!fem && q()<0.25 ? HOOD[(q()*9)|0] : undefined}),
          x:s[0], z:s[1], y:FR, yaw:s[2]+Math.PI, mode:"sit", sitY:0.515, held:chat ? "cup" : "fork", drink:chat, job:chat ? undefined : "eat", plate:PLACES[i], sway:chat ? 0.35 : 0.12}); } }
    NORTHRD.curry.seats=CSEATS.length; }

  /* ---- the people: the bait shop's man at the counter, the old-timers, a fisherman on the dock; the owl's clerk and two browsing ---- */
  if(typeof crowdGroup==="function"){ const G=crowdGroup("hollow road north", 860, -1935, 130);
    const L=(o)=>Object.assign({h:1.0, skin:SKINS[(rr()*5)|0], hair:HAIRS[(rr()*6)|0], shirt:"#5a5a5a", pants:"#2a2e3a", shoes:"#2a2a2a"}, o);
    crowdAdd(G, {look:L({shirt:"#3a4a3a", cap:"#5a4a2a", beard:"#8d8a86", hair:HAIRS[4], hairStyle:"recede"}), x:945.5, z:-1953.6, y:FB, yaw:-Math.PI/2, mode:"stand", sway:0.4});
    crowdAdd(G, {look:L({shirt:"#6a3a2a", cap:"#2a4a2a", hair:HAIRS[4], beardStyle:"short", beard:"#8d8a86"}), x:938.9, z:IB.z1-0.3, y:FB, yaw:Math.PI, mode:"sit", sitY:0.515, held:"cup", drink:true, sway:0.3});
    crowdAdd(G, {look:L({shirt:"#5a6a7a", cap:"#c84a2a", hair:HAIRS[4]}), x:933.5, z:BZ1+0.42, y:FB, yaw:0, mode:"sit", sitY:0.515, held:"can", drink:true, sway:0.3});
    crowdAdd(G, {look:L({shirt:"#7a6a4a", pants:"#3a3a2a"}), x:934.0, z:-1959.4, y:FB, yaw:Math.PI, mode:"stand", sway:0.5});
    { const D=NORTHRD.dock; crowdAdd(G, {look:L({shirt:"#8a7a5a", pants:"#5c5a52", cap:"#7a6a3a", beard:"#6b4a2b"}), x:(D.tx0+D.tx1)/2, z:D.z0+1.6, y:D.y, yaw:Math.PI/2, mode:"stand", job:"fish", held:"rod"}); }
    crowdAdd(G, {look:L({shirt:"#8a3a8a", long:true, hairStyle:"long", beardStyle:"full", beard:HAIRS[2], hair:HAIRS[2]}), x:783.2, z:-1896.6, y:FH, yaw:Math.PI, mode:"stand", sway:0.5});
    crowdAdd(G, {look:L({female:true, shirt:"#3a8a8a", long:true}), x:779.0, z:-1901.3, y:FH, yaw:0, mode:"stand", sway:0.4});
    crowdAdd(G, {look:L({shirt:"#2a2a2e", cap:"#5a2a3a"}), x:773.4, z:-1900.6, y:FH, yaw:-Math.PI/2, mode:"stand", sway:0.4}); }

  /* ---- Lakeshore Fun Park, on past the restaurant (14ml, round 61), built with this file's kit so its pieces merge with these ---- */
  if(typeof funParkBuild==="function") funParkBuild({LY:LY, B:B, RB:RB, C:C, CN:CN, S:S, ent:ent, tubeE:tubeE, say:say, sign:sign, gy:gy, shed:shed, floor:floor, post:post, ME:ME, CH:CH, GL:GL, GLW:GLW});
  /* ---- Maple Cove Cabins, on along the shore past it (14mn, round 63), with the same kit and its wall runs ---- */
  if(typeof cabinsBuild==="function") cabinsBuild({LY:LY, B:B, RB:RB, C:C, CN:CN, S:S, ent:ent, say:say, sign:sign, gy:gy, run:run, ME:ME, CH:CH, GL:GL, GLW:GLW});

  /* ---- what is built ---- */
  detailMesh(ME, new T.MeshStandardMaterial({vertexColors:true, roughness:0.78, metalness:0.03}), "hollow-north", true);
  detailMesh(CH, new T.MeshStandardMaterial({vertexColors:true, roughness:0.35, metalness:0.7}), "hollow-north-metal", true);
  detailMesh(GL, new T.MeshStandardMaterial({vertexColors:true, roughness:0.08, metalness:0.15, transparent:true, opacity:0.6, depthWrite:false}), "hollow-north-glass", false);
  detailMesh(AT, new T.MeshStandardMaterial({vertexColors:true, map:ATL, roughness:0.82}), "hollow-north-pictures", false);
  if(GLW.length){ const m=new T.Mesh(mergeEntries(GLW), new T.MeshBasicMaterial({vertexColors:true})); m.name="hollow-north-glow"; m.matrixAutoUpdate=false; scene.add(m); }

  /* ---- the ways round it, for tools/walk.js ---- */
  NORTHRD.routes={
    "hollow road north: round the bend and along to the bait shop":[[732, -1880],[732, -1906],[736, -1920],[747, -1929],[800, -1929],[860, -1929],[904, -1929],[920, -1936]],
    "hollow road north: into the bait shop and round its aisles":[[937.5, -1944],[937.5, -1948.6],[937.5, -1950.6],[937.5, -1952.4],[930.2, -1952.4],[930.2, -1955.6],[940.5, -1955.6],[940.5, -1959.6],[930.0, -1959.6]],
    "hollow road north: out the bait shop's back door to the dock":[[940.5, -1955.6],[942.0, -1958.1],[946.6, -1958.1],[947.9, -1958.1],[950.0, -1958.1],[NORTHRD.dock.x0+0.6, NORTHRD.dock.zm],[NORTHRD.dock.x1-0.6, NORTHRD.dock.zm],[NORTHRD.dock.tx0+1.2, NORTHRD.dock.zm],[NORTHRD.dock.tx0+1.2, NORTHRD.dock.z1-1.2]],
    "hollow road north: up the owl's drive and in the door":[[783, -1929],[783, -1918],[781, -1910],[781, -1906.4],[781, -1905.0],[781, -1903.6],[781, -1901.4],[781, -1898.6]],
    "hollow road north: round the owl's floor and into the black-light room":[[781, -1901.4],[776.6, -1901.4],[776.6, -1898.6],[774.8, -1898.6],[774.8, -1897.2],[774.8, -1896.0],[776.4, -1895.8]],
    "saffron lantern: up the lane from hollow road to the lot":[[880, -1929],[880, -1950],[880, -1980],[884, -1996],[892, -2002],[906, -2004],[918, -2010],[918, -2014.5]],
    "saffron lantern: in the front door and round the buffet":[[918, -2014.5],[918, -2018.4],[918, -2020.1],[918, -2021.5],[918, -2026],[918, -2032.4],[904.4, -2032.4],[904.4, -2036.6],[925.6, -2036.6],[925.6, -2032.6]],
    "saffron lantern: across the dining room and out to the patio":[[918, -2026],[918, -2031.1],[935.0, -2031.1],[936.6, -2031.1],[938.5, -2031.1],[943, -2028],[945, -2021]],
    "saffron lantern: through the kitchen door to the tandoors":[[904.4, -2036.6],[902.7, -2036.6],[902.7, -2037.6],[902.7, -2038.6],[902.7, -2039.8],[910, -2039.8],[920, -2040.2]],
    "saffron lantern: round the patio and down onto the lawn":[[945, -2021],[945, -2036],[952, -2036],[960, -2032],[970, -2020],[960, -2000],[930, -2008]],
    "hollow road north: behind the owl's counter and out the back":[[781, -1898.6],[778.3, -1898.6],[778.3, -1896.2],[788.9, -1896.2],[788.9, -1894.0],[788.9, -1892.6]]};
})();
/* the lamps outside come on after dark; the incense on the owl's table smokes while you are near */
function updateNorth(dt, dark){
  for(const L of NORTHRD.lamps) L.intensity=(L.dist>20 ? 1.0 : 0.85)*smoothstep(0.3, 0.6, dark);
  if(!NORTHRD.smoke.length || typeof PUFFS==="undefined" || (typeof LIVING_AWAY!=="undefined" && LIVING_AWAY)) return;
  const c=camera.position, s=NORTHRD.smoke[0]; if(Math.hypot(c.x-s[0], c.z-s[2])>22) return;
  NORTHRD._t=(NORTHRD._t||0)-dt; if(NORTHRD._t>0) return; NORTHRD._t=0.35;
  PUFFS.emit(s[0], s[1], s[2], (Math.random()-0.5)*0.03, 0.14+Math.random()*0.05, (Math.random()-0.5)*0.03, 0.02, 0.22, 3.5, 0.07, 0.62, 0);
}
