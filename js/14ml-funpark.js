"use strict";
/* REST AREA · 14ml-funpark.js
   Lakeshore Fun Park, past the Saffron Lantern (round 61)
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   14ml · LAKESHORE FUN PARK
   The lane past the Saffron Lantern runs on north along the restaurant's
   west lawn and turns east round an 18 m curve behind its kitchen, into a
   lot on the low ground by the water (EAST.north.fun, 04). Round the lot:
   the clubhouse (tickets, the snack hatch, the fastest laps on the wall),
   the go-kart track (a kidney with a hairpin, tyre walls with a belt along
   both sides, the pit apron and its gate, the start line and grid, the
   flood lights), the bumper-boat pool (let into the ground on RING_PRETZ's
   4 m lattice, FUN_HOLES; the coping, the deck, the dock, the island with
   its lighthouse spout, the fence), and four batting cages under one net
   (turf, plates, the pitching machines behind their screens, each cage its
   own speed on the board over its door). Picnic tables look out to the
   lake.

   This file only defines `funParkBuild(K)`: 14mk calls it with its own kit
   (`shed`, `floor`, `B`, `C`, `sign` and the rest) before it merges its
   detail, so the park's pieces are 14mk's. The rides are 18z8's (`FUN`):
   the karts, the boats and the bats. FUNPARK holds what they need.
   ---------------------------------------------------------------------- */
const FUNPARK={routes:{}, lamps:[], cages:[], flow:new T.Vector4(), water:null, karts:[], seats:[]};
// (round 63) a hill on a mini-golf green: its height over the felt at (x, z), 0 outside its rect. "bump" rises and falls across it
// (sin² of the way along), "up" climbs over the first `r` of the way and stays up to its far end (a tier). 18z8 rolls the ball on it.
function golfHill(HL, x, z){ if(x<HL.x0 || x>HL.x1 || z<HL.z0 || z>HL.z1) return 0;
  const c=HL.ax==="z" ? z : x, t=clamp((c-HL.a0)/(HL.a1-HL.a0), 0, 1);
  if(HL.prof==="up") return HL.H*smoothstep(0, HL.r, t);
  const s=Math.sin(Math.PI*t); return HL.H*s*s; }
function funParkBuild(K){
  if(typeof EAST==="undefined" || !EAST.north || !EAST.north.fun) return;
  const F=EAST.north.fun, Y=EDIN.y, LY=K.LY, FP=FUNPARK, q=_trng(6161), WKY=Y+0.042;   // (WKY: the walks' top, as drawn)
  const {B, RB, C, CN, S, ent, tubeE, say, sign, gy, shed, floor, ME, CH, GL, GLW}=K;
  FP.Y=Y; FP.F=F;

  /* ================================================================ the track ================================================================ */
  const TRK=F.track.concat([F.track[0]]), tw=F.tw, TY=Y+0.05;
  const trackSD=(x, z)=>distToPath(TRK, x, z).d-tw;
  FP.track=F.track; FP.TRK=TRK; FP.tw=tw; FP.len=F.track.len; FP.TY=TY+0.012; FP.trackSD=trackSD;
  // the start line: the point on the straight nearest x 958, and the grid behind it, two by two
  let si=0; F.track.forEach((p, i)=>{ if(Math.abs(p.z+2104)<0.5 && Math.abs(p.x-958)<Math.abs(F.track[si].x-958)) si=i; });
  FP.si=si;
  const at=(s)=>{ const T2=F.track, n=T2.length, L=F.track.len; s=((s%L)+L)%L; let i=0; while(i<n-1 && T2[i+1].s<=s) i++;
    const a=T2[i], b=T2[(i+1)%n], sb=i+1<n ? b.s : L, t=(s-a.s)/Math.max(1e-6, sb-a.s); return {x:a.x+(b.x-a.x)*t, z:a.z+(b.z-a.z)*t, h:Math.atan2(b.x-a.x, b.z-a.z)}; };
  FP.at=at;
  FP.grid=[]; for(let k=0;k<4;k++){ const p=at(F.track[si].s-4-k*3.4), side=(k%2 ? -1 : 1)*1.3; FP.grid.push({x:p.x+Math.cos(p.h)*side, z:p.z-Math.sin(p.h)*side, h:p.h}); }
  // the paving: the track and the pit apron beside the straight, one surface
  const AP={x0:944, x1:966, z0:-2099.9, z1:-2090.3};
  push("asphalt", sdPaveGeo(sdUnion([trackSD, SD_rect(AP.x0, AP.x1, AP.z0, AP.z1)], 1.2), 924, 992, -2154, -2089, 0.25, 4), 0, TY, 0, 0, "#5a5a58");
  addPaveRect(924, 992, -2154, -2096, Y+0.02); addPaveRect(AP.x0, AP.x1, AP.z0, AP.z1, Y+0.02);
  // the start line: a band of squares across the track; the grid's boxes
  { const p=F.track[si], h=at(p.s).h, cs=Math.cos(h), sn=Math.sin(h);
    for(let i=-6;i<6;i++) for(let j=0;j<2;j++){ const o=(i+0.5)*0.6, a=j*0.6-0.3;
      push("paint", planeGeo(0.6, 0.6, 0), p.x+cs*o+Math.sin(h)*a, TY+0.008, p.z-sn*o+Math.cos(h)*a, h, (i+j)%2 ? "#1a1a1a" : WHITE_LINE, -Math.PI/2, 0); }
    for(const g of FP.grid){ const c2=Math.cos(g.h), s2=Math.sin(g.h);
      // (round 66: the sides stop at the front line's edge, not under it: one paint over another at a corner flickers)
      for(const [u, v, w, l] of [[0, 1.0, 1.3, 0.1],[-0.65, 0.15, 0.1, 1.6],[0.65, 0.15, 0.1, 1.6]]){ const x=g.x+c2*u+s2*v, z=g.z-s2*u+c2*v;
        push("paint", planeGeo(w, l, 0), x, TY+0.008, z, g.h, WHITE_LINE, -Math.PI/2, 0); } } }
  // the tyre walls: two tyres a stack, each stack 0.62 m on, a belt along the track side in red and pale; none where the
  // pit apron opens onto the straight (a chain across it there instead), none where the wall would cross the track
  { const off=tw+0.42, n=F.track.length, belts=[["#b8281e"],["#d0c8b4"]];
    for(const sd of [1, -1]){ const P=[];
      for(let i=0;i<n;i++){ const a=F.track[(i-1+n)%n], b=F.track[(i+1)%n], h=Math.atan2(b.x-a.x, b.z-a.z), c2=Math.cos(h), s2=Math.sin(h), p=F.track[i];
        const x=p.x+c2*off*sd, z=p.z-s2*off*sd; P.push({x:x, z:z, ok:distToPath(TRK, x, z).d>tw+0.3 && !(sd>0 && z>-2101.5 && x>AP.x0+1 && x<AP.x1-1)}); }
      // (side +1 is the track's right as it runs: seen from above, the straight is run east, so +1 is the south side, where the pit is)
      let acc=0, belt=0;
      for(let i=0;i<n;i++){ const a=P[i], b=P[(i+1)%n]; if(!a.ok || !b.ok) continue; const L=Math.hypot(b.x-a.x, b.z-a.z); if(L<0.05 || L>3) continue;
        const h=Math.atan2(b.x-a.x, b.z-a.z), mx=(a.x+b.x)/2, mz=(a.z+b.z)/2, c2=Math.cos(h), s2=Math.sin(h);
        // the belt on the track's side of the tyres, its face toward the track
        // (round 66: every other piece 6 mm thicker and taller, so where two lap at a joint no face of one lies in the other's)
        const bo=-sd*0.32, bk=(belt%2)*0.006; B(0.035+bk, 0.60+bk, L+0.02, mx+c2*bo, TY+0.24, mz-s2*bo, belts[(belt>>1)%2][0], h); belt++;   // (round 67: down into the ground; a short piece with no tyre under it stood in the air)
        for(let d=acc; d<L; d+=0.62){ const t=d/L, x=a.x+(b.x-a.x)*t, z=a.z+(b.z-a.z)*t; for(let k=0;k<2;k++) C(0.29, 0.21, x, TY+0.115+k*0.215, z, k ? "#1c1c1e" : "#222224", 12); }
        acc=((acc-L)%0.62+0.62)%0.62;
        addColOB(mx, mz, h, 0.36, L/2+0.02, TY-0.5, TY+0.62); }
    }
    // the pit gate: a chain on two posts across the apron's mouth (solid on foot; the karts go round it)
    for(const x of [AP.x0+1, AP.x1-1]){ C(0.05, 1.0, x, TY+0.5, -2101.0, "#d8a82a", 12); C(0.065, 0.04, x, TY+1.02, -2101.0, "#d8a82a", 12); }
    // (round 67: a run of links end to end, yellow and black; it was beads a quarter of a metre apart, dots in the air)
    { const n=36, P=k=>{ const t=k/n; return V3(AP.x0+1+(AP.x1-AP.x0-2)*t, TY+0.8-Math.sin(t*Math.PI)*0.18, -2101.0); };
      for(let k=0;k<n;k++) tubeE(P(k), P(k+1), 0.014, k%2 ? "#c8a42a" : "#2a2a2a"); }
    addCol(AP.x0+1, AP.x1-1, -2101.1, -2100.9, TY-0.5, TY+1.0); }
  // the pit: the starter's stand, a rack of helmets, a flag on a pole, the board of rules
  { const sx=AP.x1-2.2, sz=-2093.2;
    B(1.6, 1.05, 1.0, sx, TY+0.525, sz, "#d8a82a"); B(1.7, 0.05, 1.1, sx, TY+1.08, sz, "#3a3a3a"); addCol(sx-0.8, sx+0.8, sz-0.5, sz+0.5, TY-0.5, TY+1.1);
    B(0.4, 0.06, 0.3, sx-0.3, TY+1.135, sz, "#2a2a2e"); C(0.008, 0.9, sx+0.6, TY+1.55, sz, "#8a8a8a"); B(0.42, 0.3, 0.004, sx+0.81, TY+1.85, sz, "#1a1a1a");
    for(let i=0;i<3;i++) for(let j=0;j<2;j++) B(0.13, 0.13, 0.006, sx+0.67+i*0.14, TY+1.78+j*0.14, sz+0.004, (i+j)%2 ? "#d8d4c8" : "#1a1a1a");
    // helmets on a rack
    B(2.4, 0.06, 0.4, AP.x0+4, TY+1.0, -2091.0, "#6a6a6e"); for(const x of [AP.x0+2.85, AP.x0+5.15]) B(0.06, 1.0, 0.4, x, TY+0.5, -2091.0, "#6a6a6e");
    addCol(AP.x0+2.8, AP.x0+5.2, -2091.2, -2090.8, TY-0.5, TY+1.1);
    ["#c8281e","#2a5ab8","#d8a82a","#2a8a4a","#7a2a8a"].forEach((c, i)=>{ const x=AP.x0+3.05+i*0.48; ent(new T.SphereGeometry(0.15, 14, 10, 0, 6.283, 0, 1.9), x, TY+1.04, -2091.0, c);
      B(0.2, 0.06, 0.02, x, TY+1.12, -2090.86, "#1a1a1e"); });
    sign(1.6, 1.1, (c, W, H)=>{ c.fillStyle="#1e3a5a"; c.fillRect(0, 0, W, H); c.strokeStyle="#d8a82a"; c.lineWidth=W*0.03; c.strokeRect(W*0.04, H*0.05, W*0.92, H*0.9);
      say(c, "KART RULES", W/2, H*0.17, W*0.7, H*0.14, "#d8a82a");
      ["HELMETS ON · BELTS FASTENED","NO BUMPING","HANDS INSIDE THE KART","STOP AT THE CHECKERED FLAG","54 IN. TO DRIVE ALONE"].forEach((s, i)=>say(c, s, W/2, H*(0.36+i*0.12), W*0.78, H*0.085, "#e0d8c4", "700", "Arial"));
    }, AP.x0+1.2, TY+1.25, -2090.66, Math.PI);
    for(const x of [AP.x0+0.45, AP.x0+1.95]) C(0.04, 2.0, x, TY+1.0, -2090.5, "#6a6a6e", 10);
    addCol(AP.x0+0.35, AP.x0+2.05, -2090.6, -2090.4, TY-0.5, TY+2.0); }
  FP.pit={x:AP.x0+8, z:-2096, yaw:0};

  /* ================================================================ the lot and the ways about ================================================================ */
  // stalls along the lot's north side and the south side east of the way in, nose to the edge
  { const L=F.lot;
    for(let i=0;i<=13;i++){ const x=L.x0+1.4+i*2.7; stripe(x, L.z0+0.6, x, L.z0+5.6, 0.1, WHITE_LINE, LY); }
    for(let i=0;i<=9;i++){ const x=L.x0+10.4+i*2.7; stripe(x, L.z1-0.6, x, L.z1-5.6, 0.1, WHITE_LINE, LY); }
    if(typeof parked==="function"){ const P=[[0, "#8a2a2a", 1],[2, "#2a4a6a", 3],[1, "#6a6a62", 4],[0, "#3a5a3a", 7],[2, "#a88a4a", 9],[1, "#2a2a2e", 11]];
      for(const [k, c, i] of P) parked(k, c, L.x0+2.75+i*2.7, L.z0+3.1, Math.PI, Y);
      for(const [k, c, i] of [[1, "#5a6a7a", 1],[0, "#7a3a2a", 4],[2, "#4a4a3a", 6]]) parked(k, c, L.x0+11.75+i*2.7, L.z1-3.1, 0, Y); } }
  // the walks: from the lot round the clubhouse to the pool's deck, the cages' front and the picnic lawn, one surface
  { const out=(x, z)=>-(trackSD(x, z)-0.3);
    const sd=sdUnion([SD_rect(961.5, 966.3, -2093.2, -2075.5), SD_rect(966.0, 989.8, -2099.6, -2091.7), SD_rect(981.7, 989.8, -2092.2, -2076.2),
                      SD_rect(961.5, 1032, -2078.2, -2074.0), SD_rect(986, 1017.5, -2110.4, -2102.3), SD_rect(986.5, 989.8, -2104, -2096),
                      SD_rect(1017, 1041.2, -2112.4, -2102.3), SD_rect(1016.5, 1045, -2153.5, -2112), SD_rect(1014.7, 1016.9, -2140, -2110), SD_rect(1004, 1016.9, -2139.2, -2137.3)], 1.4);       // (round 62: on to the Dipper, the mini golf's pad, the path down to the playground)
    push("walkflat", sdPaveGeo((x, z)=>Math.max(sd(x, z), out(x, z)), 960, 1046, -2155, -2073, 0.25, 0.66), 0, Y+0.042, 0, 0, "#b8b4a8");
    for(const b of [[961.5, 966.3, -2093.2, -2075.5],[966.0, 989.8, -2099.6, -2091.7],[981.7, 989.8, -2092.2, -2076.2],[961.5, 1032, -2078.2, -2074.0],[986, 1017.5, -2110.4, -2102.3],
                    [1017, 1041.2, -2112.4, -2102.3],[1016.5, 1045, -2153.5, -2112],[1014.7, 1016.9, -2140, -2110],[1004, 1016.9, -2139.2, -2137.3]]) addPaveRect(b[0], b[1], b[2], b[3], Y+0.012); }

  /* ================================================================ the clubhouse ================================================================ */
  const X0=966, X1=982, Z0=-2092, Z1=-2080, FL=Y+0.17, EH=FL+3.2, WT=0.2;
  { const OPF={w:[[-2090.8, -2088.0, FL+0.9, FL+2.2, "win"],[-2086.6, -2085.6, FL, FL+2.12, "door"],[-2084.2, -2081.4, FL+0.9, FL+2.2, "win"]],
               e:[[-2088.6, -2083.4, FL+1.0, FL+2.2, "hatch"]],
               n:[[968.6, 972.4, FL+0.9, FL+2.2, "win"],[975.6, 979.4, FL+0.9, FL+2.2, "win"]],
               s:[[969.6, 978.4, FL+0.9, FL+2.2, "win"]]};
    const IN=shed(X0, X1, Z0, Z1, FL, EH, 1.5, OPF, "#4e7c9a", "#d8c890", "#c8b48a", "#8a3a2a", "LAKESHORE FUN PARK · THE CLUBHOUSE", "#b8a888", "siding", "plaster");
    floor(IN, FL, (c, W, H)=>{ for(let i=0;i<8;i++) for(let j=0;j<8;j++){ c.fillStyle=(i+j)%2 ? "#2a2a2e" : "#b8b0a0"; c.fillRect(i*32, j*32, 32, 32); } }, 2.4);
    makeDoor(XF(X0+WT/2, -2085.62, Math.PI/2), 0, FL+0.01, 0, "LAKESHORE FUN PARK · THE CLUBHOUSE", true, 0, "store", 0x2a4a6a); addFlat(X0-0.02, X0+WT+0.02, -2086.6, -2085.6, FL);
    // the stoop at the door, a step down to the walk
    B(1.4, FL-Y-0.02, 1.8, X0-0.72, (FL+Y-0.02)/2+0.01, -2086.1, "#a8a49a"); addFlat(X0-1.42, X0, -2087.0, -2085.2, FL);
    // the counter under the hatch, the register, the popcorn machine, the drinks case; the snack board over the hatch inside
    { const cx=IN.x1-0.4; B(0.6, 0.98, 5.4, cx, FL+0.49, -2086.0, "#8a3a2a"); B(0.66, 0.04, 5.5, cx, FL+1.0, -2086.0, "#d8c890");
      addCol(cx-0.3, cx+0.3, -2088.7, -2083.3, FL-0.5, FL+1.02);
      RB(0.36, 0.22, 0.3, cx-0.05, FL+1.13, -2087.8, "#2a2a2e"); B(0.3, 0.16, 0.012, cx-0.24, FL+1.24, -2087.8, "#1a3a2a", Math.PI/2);
      // popcorn: a red cart with a glass case, kernels inside
      { const px=IN.x0+3.2, pz=IN.z1-0.6; B(0.8, 0.8, 0.6, px, FL+0.4, pz, "#b8281e"); B(0.78, 0.7, 0.56, px, FL+1.17, pz, "#e8d8a0", 0, GL);
        B(0.84, 0.08, 0.62, px, FL+1.56, pz, "#b8281e"); B(0.72, 0.14, 0.5, px, FL+0.89, pz, "#e8c860"); addCol(px-0.42, px+0.42, pz-0.32, pz+0.32, FL-0.5, FL+1.6);
        sign(0.7, 0.16, (c, W, H)=>{ c.fillStyle="#b8281e"; c.fillRect(0, 0, W, H); say(c, "POPCORN", W/2, H/2, W*0.8, H*0.6, "#e8d8a0"); }, px, FL+1.72, pz+0.32, 0); }
      // the drinks case against the north wall
      { const dx=IN.x1-1.6, dz=IN.z0+0.45; B(1.2, 2.0, 0.7, dx, FL+1.0, dz, "#3a3a3e"); B(1.06, 1.7, 0.02, dx, FL+1.05, dz+0.355, "#a8c8d0", 0, GL);
        for(let r=0;r<4;r++) for(let k=0;k<8;k++) C(0.032, 0.2, dx-0.45+k*0.13, FL+0.42+r*0.42, dz+0.1, ["#b8281e","#2a6a3a","#d8a82a","#2a4a8a"][(r+k)%4], 8);
        B(1.04, 0.012, 0.56, dx, FL+0.3, dz, "#8a8a8a"); B(1.04, 0.012, 0.56, dx, FL+0.72, dz, "#8a8a8a"); B(1.04, 0.012, 0.56, dx, FL+1.14, dz, "#8a8a8a"); B(1.04, 0.012, 0.56, dx, FL+1.56, dz, "#8a8a8a");
        B(1.06, 0.06, 0.02, dx, FL+1.96, dz+0.356, "#f0e8c0", 0, GLW); addCol(dx-0.6, dx+0.6, dz-0.35, dz+0.36, FL-0.5, FL+2.0); }
      sign(2.6, 0.9, (c, W, H)=>{ c.fillStyle="#2a1e16"; c.fillRect(0, 0, W, H); c.strokeStyle="#d8a82a"; c.lineWidth=W*0.012; c.strokeRect(W*0.03, H*0.06, W*0.94, H*0.88);
        say(c, "SNACK SHACK", W/2, H*0.2, W*0.5, H*0.18, "#d8a82a");
        const L=[["HOT DOG","3.00"],["NACHOS","4.50"],["SOFT PRETZEL","3.50"],["POPCORN","2.50"],["SNOW CONE","2.00"],["FOUNTAIN DRINK","2.00"]];
        L.forEach(([a, p], i)=>{ const col=i%2, row=(i/2)|0, x=W*(0.27+col*0.46), y=H*(0.45+row*0.17); say(c, a+"  "+p, x, y, W*0.4, H*0.12, "#e0d8c4", "700", "Arial"); }); },
        IN.x1-0.03, FL+2.75, -2086.0, -Math.PI/2); }
    // the ticket window's side: the prices and the fastest laps on the west wall inside
    sign(1.8, 1.2, (c, W, H)=>{ c.fillStyle="#1e3a5a"; c.fillRect(0, 0, W, H); c.strokeStyle="#d8c890"; c.lineWidth=W*0.02; c.strokeRect(W*0.04, H*0.05, W*0.92, H*0.9);
      say(c, "RIDES", W/2, H*0.17, W*0.5, H*0.15, "#d8a82a");
      [["GO-KARTS · 5 LAPS","6.00"],["BUMPER BOATS · 5 MIN","5.00"],["BATTING · 20 PITCHES","2.00"],["FUN PASS · ALL DAY","22.00"]].forEach(([a, p], i)=>
        say(c, a+"   "+p, W/2, H*(0.38+i*0.15), W*0.8, H*0.1, "#e0d8c4", "700", "Arial")); }, IN.x0+0.03, FL+1.8, -2082.6, Math.PI/2);
    FP.lapBoard=sign(1.4, 1.0, (c, W, H)=>{ c.fillStyle="#1a1a1a"; c.fillRect(0, 0, W, H); for(let i=0;i<10;i++){ c.fillStyle=i%2 ? "#d8d4c8" : "#1a1a1a"; c.fillRect(i*W/10, 0, W/10, H*0.1); }
      say(c, "FASTEST LAPS", W/2, H*0.24, W*0.7, H*0.12, "#d8a82a");
      [["T. KOVAC","31.84"],["D. MARSH","32.10"],["J. ESPOSITO","32.77"],["R. LINDQVIST","33.02"],["K. PATEL","33.40"]].forEach(([a, t], i)=>say(c, (i+1)+". "+a+"  "+t, W/2, H*(0.42+i*0.12), W*0.78, H*0.09, "#e0d8c4", "700", "Arial")); },
      IN.x0+0.03, FL+1.8, -2089.6, Math.PI/2);
    // two tables and their chairs, the prize shelf, a gumball machine by the door
    const chair=(x, z, yaw)=>{ const c2=Math.sin(yaw), s2=Math.cos(yaw); RB(0.42, 0.04, 0.42, x, FL+0.46, z, "#b8281e", yaw); for(const [u, v] of [[-0.17,-0.17],[0.17,-0.17],[-0.17,0.17],[0.17,0.17]]) C(0.014, 0.46, x+u, FL+0.23, z+v, "#9a9a9e", 8);
      B(0.42, 0.4, 0.03, x+c2*0.2, FL+0.68, z+s2*0.2, "#b8281e", yaw); addSeat(x, z, FL, yaw, "A CHAIR IN THE CLUBHOUSE"); FP.seats.push([x, z, yaw, FL]); };
    for(const [tx, tz] of [[IN.x0+1.6, -2089.6],[IN.x0+1.6, -2083.6]]){ C(0.45, 0.04, tx, FL+0.74, tz, "#d8c890", 24); C(0.04, 0.72, tx, FL+0.36, tz, "#3a3a3e", 10); C(0.25, 0.03, tx, FL+0.015, tz, "#3a3a3e", 16);
      addCol(tx-0.3, tx+0.3, tz-0.3, tz+0.3, FL-0.5, FL+0.76);
      chair(tx, tz-0.78, Math.PI); chair(tx, tz+0.78, 0); }
    { const gx=IN.x0+0.4, gz=-2087.3; C(0.06, 0.7, gx, FL+0.35, gz, "#b8281e", 12); S(0.2, gx, FL+0.92, gz, "#c8d8e0", GL); C(0.12, 0.1, gx, FL+0.73, gz, "#b8281e", 14);
      for(let k=0;k<14;k++) S(0.03, gx+(q()-0.5)*0.2, FL+0.84+q()*0.12, gz+(q()-0.5)*0.2, ["#c8281e","#2a6ab8","#d8a82a","#2a8a4a"][k%4]); addCol(gx-0.18, gx+0.18, gz-0.18, gz+0.18, FL-0.5, FL+1.1); }
    // (round 66) the prize shelf is an open case: a back, sides, a top and a plinth, its shelves set a centimetre in, the prizes
    //  standing on them. It was a solid block with the shelves' edges in its face and every prize inside it
    { const sx2=(IN.x0+IN.x1)/2+1.8, sz2=IN.z1-0.3;
      B(2.33, 1.9, 0.03, sx2, FL+0.95, sz2+0.175, "#6a4a2a"); for(const s of [-1, 1]) B(0.04, 1.9, 0.4, sx2+s*1.18, FL+0.95, sz2, "#6a4a2a");
      B(2.44, 0.04, 0.41, sx2, FL+1.92, sz2-0.015, "#5a3a20"); B(2.33, 0.1, 0.38, sx2, FL+0.05, sz2-0.005, "#5a3a20");
      for(let r=0;r<4;r++) B(2.33, 0.03, 0.36, sx2, FL+0.18+r*0.45, sz2-0.01, "#8a6a4a");
      for(let r=0;r<4;r++) for(let k=0;k<7;k++){ const x=sx2-1.0+k*0.33, y=FL+0.195+r*0.45; if(q()<0.5) S(0.09, x, y+0.095, sz2-0.05, ["#e85a8a","#5ac8e8","#e8d85a","#8ae85a","#c85ae8"][(r*7+k)%5]); else RB(0.18, 0.2, 0.14, x, y+0.105, sz2-0.05, ["#b8281e","#2a4a8a","#d8a82a"][(k+r)%3]); }
      addCol(sx2-1.2, sx2+1.2, sz2-0.2, sz2+0.2, FL-0.5, FL+1.9); }
    // the hatch outside: an awning on two posts, a ledge (the stripes under it a centimetre short of its ends, not in their plane)
    { const ax=X1+1.4; B(2.9, 0.08, 6.4, X1+1.4, EH-0.62, -2086.0, "#b8281e"); for(let k=0;k<6;k++) B(0.012, 0.3, 6.38, X1+0.2+k*0.5, EH-0.79, -2086.0, k%2 ? "#d8c890" : "#b8281e");
      for(const z of [-2089.0, -2083.0]){ C(0.05, EH-0.62-Y, ax+1.25, (EH-0.62+Y)/2, z, "#6a6a6e", 10); addCol(ax+1.2, ax+1.3, z-0.05, z+0.05, Y-0.5, EH-0.6); }
      B(0.36, 0.05, 5.6, X1+0.18, FL+1.0, -2086.0, "#d8c890"); addRoof(X1, X1+2.85, -2089.2, -2082.8, EH-0.58); }
  }
    // two fixtures in the ceiling, lit from the start (inside, by day and night alike)
    for(const x of [970.5, 977.5]){ B(1.2, 0.06, 0.3, x, EH-0.1, -2086.0, "#d8d0c0"); B(1.14, 0.012, 0.24, x, EH-0.136, -2086.0, "#fff4d8", 0, GLW);
      LAMPS.push({x:x, y:EH-0.4, z:-2086.0, color:0xfff0d8, intensity:0.85, dist:9, decay:1.5}); }
  FP.club={x0:X0, x1:X1, z0:Z0, z1:Z1, FL:FL};

  /* ================================================================ the bumper boats ================================================================ */
  const PL=F.pool, DK=Y+0.10, WY=DK-0.32, PF=DK-1.15, DOCK={x0:1007.5, x1:1019.5, z0:-2083.4, z1:-2080.0}, ISL={x:1014, z:-2091, r:1.9};
  FP.pool={x0:PL.x0, x1:PL.x1, z0:PL.z0, z1:PL.z1, WY:WY, DK:DK, dock:DOCK, isl:ISL, gate:{x:1013.25, z:-2076.6}};
  { // the deck: a slab round the hole, its top in cells round it
    const DX={x0:989.5, x1:1038.5, z0:-2102.5, z1:-2077.5};
    const cells=[[DX.x0, PL.x0-0.3, DX.z0, DX.z1],[PL.x1+0.3, DX.x1, DX.z0, DX.z1],[PL.x0-0.3, PL.x1+0.3, DX.z0, PL.z0-0.3],[PL.x0-0.3, PL.x1+0.3, PL.z1+0.3, DX.z1]];
    for(const [x0, x1, z0, z1] of cells) bx("concrete", x1-x0, DK-0.02-(Y-0.5), z1-z0, (x0+x1)/2, (DK-0.02+Y-0.5)/2, (z0+z1)/2, 0.5, 0, "#aca89c");
    for(const [x0, x1, z0, z1] of cells) addFlat(x0, x1, z0, z1, DK-0.02);
    // the coping round the hole, the basin's walls and floor, a dark band at the waterline
    // (round 66: the two along z run 8 mm past the others' outer faces and stand 8 mm over their tops: the test that was
    //  to make them taller caught all four, and the bake's growth put the corners back in one plane)
    for(const [x0, x1, z0, z1] of [[PL.x0-0.3, PL.x0+0.02, PL.z0-0.308, PL.z1+0.308],[PL.x1-0.02, PL.x1+0.3, PL.z0-0.308, PL.z1+0.308],[PL.x0+0.02, PL.x1-0.02, PL.z0-0.3, PL.z0+0.02],[PL.x0+0.02, PL.x1-0.02, PL.z1-0.02, PL.z1+0.3]])
      bx("concrete", x1-x0, 0.12+(x1-x0<0.4 ? 0.016 : 0), z1-z0, (x0+x1)/2, DK-0.03, (z0+z1)/2, 0.5, 0, "#c0b8a4");
    for(const [x0, x1, z0, z1] of [[PL.x0, PL.x0+0.25, PL.z0, PL.z1],[PL.x1-0.25, PL.x1, PL.z0, PL.z1],[PL.x0+0.25, PL.x1-0.25, PL.z0, PL.z0+0.25],[PL.x0+0.25, PL.x1-0.25, PL.z1-0.25, PL.z1]])
      bx("concrete", x1-x0, DK-0.095-(PF-0.2), z1-z0, (x0+x1)/2, (DK-0.095+PF-0.2)/2, (z0+z1)/2, 0.5, 0, "#4a8a9a");
    bx("concrete", PL.x1-PL.x0-0.5, 0.2, PL.z1-PL.z0-0.5, (PL.x0+PL.x1)/2, PF-0.1, (PL.z0+PL.z1)/2, 0.5, 0, "#3a7a8a");
    // the water: the lake's ripples drifting, over the painted basin
    const lakeN=(typeof LAKESIDE!=="undefined" && LAKESIDE.water) ? LAKESIDE.water.material.normalMap : null;
    let nrm=null; if(lakeN){ nrm=lakeN.clone(); nrm.needsUpdate=true; nrm.wrapS=nrm.wrapT=T.RepeatWrapping; nrm.repeat.set(9, 4); }
    const wm=envOut(new T.MeshStandardMaterial({color:0x2a7c9a, roughness:0.05, metalness:0.2, transparent:true, opacity:0.72, depthWrite:false, normalMap:nrm, normalScale:new T.Vector2(0.28, 0.28)}), 1.2);
    if(nrm) wm.onBeforeCompile=(sh)=>{ sh.uniforms.uFlow={value:FP.flow};
      sh.fragmentShader=sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec4 uFlow;")
        .replace("#include <normal_fragment_maps>", `{ vec3 nA=texture2D(normalMap, vUv+uFlow.xy).xyz*2.0-1.0, nB=texture2D(normalMap, vUv*0.47+uFlow.zw).xyz*2.0-1.0;
  vec3 mapN=normalize(vec3(nA.xy+nB.xy, nA.z*nB.z)); mapN.xy*=normalScale;
  normal=perturbNormal2Arb(-vViewPosition, normal, mapN, faceDirection); }`); };
    const w=new T.Mesh(new T.PlaneGeometry(PL.x1-PL.x0-0.5, PL.z1-PL.z0-0.5), wm); w.rotation.x=-Math.PI/2; w.position.set((PL.x0+PL.x1)/2, WY, (PL.z0+PL.z1)/2); w.renderOrder=3; w.receiveShadow=true;
    w.name="funpark-pool"; w.matrixAutoUpdate=false; w.updateMatrix(); scene.add(w); FP.water=w;
    // the island in the middle: a ring of stones, a bed, the lighthouse spout
    C(ISL.r, DK-PF+0.1, ISL.x, (DK+PF)/2-0.05, ISL.z, "#6a665e", 28); C(ISL.r-0.15, 0.06, ISL.x, DK+0.03, ISL.z, "#3a2a1e", 24);
    for(let k=0;k<16;k++){ const a=k/16*Math.PI*2; S(0.22+q()*0.08, ISL.x+Math.cos(a)*(ISL.r-0.05), DK-0.02, ISL.z+Math.sin(a)*(ISL.r-0.05), ["#5a564e","#68635a","#4e4a44"][k%3]); }
    CN(0.32, 0.46, 2.2, ISL.x, DK+1.15, ISL.z, "#d8d0c0", 16); for(const y of [DK+0.5, DK+1.3]) CN(0.4, 0.43, 0.3, ISL.x, y, ISL.z, "#b8281e", 16);
    C(0.36, 0.06, ISL.x, DK+2.28, ISL.z, "#3a3a3e", 16); C(0.24, 0.42, ISL.x, DK+2.52, ISL.z, "#e8d8a0", 12, 0, 0, 0, GL); CN(0.0, 0.34, 0.3, ISL.x, DK+2.88, ISL.z, "#b8281e", 16);
    C(0.03, 0.44, ISL.x, DK+2.52, ISL.z, "#3a3a3e", 8);         // (round 67: the cap on a post up through the lamp's glass)
    FP.spout={x:ISL.x, y:DK+2.95, z:ISL.z};
    // the dock: boards on the coping and out over the water, a rail along its sides, the loading steps
    B(DOCK.x1-DOCK.x0, 0.08, DOCK.z1-DOCK.z0+0.3, (DOCK.x0+DOCK.x1)/2, DK+0.012-0.04, (DOCK.z0+DOCK.z1+0.3)/2, "#6a5038");
    for(let k=0;k<Math.floor((DOCK.x1-DOCK.x0)/0.15);k++) B(0.012, 0.004, DOCK.z1-DOCK.z0+0.3, DOCK.x0+0.07+k*0.15, DK+0.015, (DOCK.z0+DOCK.z1+0.3)/2, "#3a2c1e");
    for(const x of [DOCK.x0+0.12, DOCK.x1-0.12]){ for(const z of [DOCK.z0+0.12, DOCK.z1-0.2]) C(0.06, DK-PF, x, (DK+PF)/2-0.04, z, "#6a5a42", 10); }
    addFlat(DOCK.x0, DOCK.x1, DOCK.z0, DOCK.z1+0.3, DK+0.012);
    // the pool's walls are solid but over the dock
    for(const [x0, x1, z0, z1] of [[PL.x0+0.05, DOCK.x0, PL.z0+0.05, PL.z1-0.05],[DOCK.x1, PL.x1-0.05, PL.z0+0.05, PL.z1-0.05],[DOCK.x0, DOCK.x1, PL.z0+0.05, DOCK.z0]]) addCol(x0, x1, z0, z1, PF-1, DK+1.2);
    addVoid(PL.x0, PL.x1, PL.z0, PL.z1, PF-2, DK+0.5, PF);
    // the fence round the deck: a galvanised top and bottom rail, pickets, the gate by the dock
    const FX0=DX.x0+0.15, FX1=DX.x1-0.15, FZ0=DX.z0+0.15, FZ1=DX.z1-0.15, GA=[1012.5, 1014.0];
    const rail=(x0, z0, x1, z1)=>{ const L=Math.hypot(x1-x0, z1-z0), h=Math.atan2(x1-x0, z1-z0), mx=(x0+x1)/2, mz=(z0+z1)/2;
      for(const y of [DK+0.1, DK+1.12]) B(0.04, 0.04, L, mx, y, mz, "#8a9094", h);
      for(let d=0.06; d<L; d+=0.12){ const t=d/L; B(0.018, 1.0, 0.018, x0+(x1-x0)*t, DK+0.6, z0+(z1-z0)*t, "#8a9094", h); }
      addColOB(mx, mz, h, 0.05, L/2, DK-0.5, DK+1.2); };
    rail(FX0, FZ0, FX1, FZ0); rail(FX0, FZ0, FX0, FZ1); rail(FX1, FZ0, FX1, FZ1); rail(FX0, FZ1, GA[0], FZ1); rail(GA[1], FZ1, FX1, FZ1);
    for(const x of [FX0, FX1]) for(const z of [FZ0, FZ1]) C(0.04, 1.25, x, DK+0.6, z, "#8a9094", 10);
    for(const x of GA) C(0.045, 1.3, x, DK+0.62, FZ1, "#8a9094", 10);
    // the gate's chain, and the booth by it
    { const n=12, P=k=>{ const t=k/n; return V3(GA[0]+(GA[1]-GA[0])*t, DK+0.9-Math.sin(t*Math.PI)*0.12, FZ1); };
      for(let k=0;k<n;k++) tubeE(P(k), P(k+1), 0.013, k%2 ? "#c8a42a" : "#2a2a2a"); }
    addCol(GA[0], GA[1], FZ1-0.05, FZ1+0.05, DK-0.5, DK+1.2);
    { const bx2=1016.3, bz=-2076.4; B(1.4, 1.1, 1.0, bx2, Y+0.55, bz, "#2a6a8a"); B(1.5, 0.05, 1.1, bx2, Y+1.12, bz, "#d8c890"); C(0.03, 1.2, bx2+0.6, Y+1.7, bz, "#8a8a8a", 8);
      B(1.6, 0.05, 1.2, bx2, Y+2.3, bz, "#b8281e"); for(const x of [bx2-0.7, bx2+0.7]) C(0.03, 1.15, x, Y+1.72, bz-0.5, "#8a8a8a", 8); addCol(bx2-0.7, bx2+0.7, bz-0.5, bz+0.5, Y-0.5, Y+1.15); }
    sign(2.4, 0.7, (c, W, H)=>{ c.fillStyle="#2a6a8a"; c.fillRect(0, 0, W, H); c.strokeStyle="#d8c890"; c.lineWidth=H*0.06; c.strokeRect(W*0.03, H*0.08, W*0.94, H*0.84);
      say(c, "BUMPER BOATS", W/2, H*0.4, W*0.8, H*0.36, "#e8d8a0"); say(c, "SQUIRT · BUMP · GET SOAKED", W/2, H*0.72, W*0.7, H*0.16, "#d8c890", "700", "Arial"); }, 1010.0, DK+1.6, FZ1+0.06, 0);
    for(const x of [1008.9, 1011.1]) C(0.04, 1.95, x, DK+0.98, FZ1, "#8a9094", 10);
    addCol(1008.8, 1011.2, FZ1-0.06, FZ1+0.06, DK-0.5, DK+1.95);
    FP.lamps.push({x:ISL.x, y:DK+2.6, z:ISL.z, color:0xffe8b0, intensity:0, dist:14, decay:1.4}); LAMPS.push(FP.lamps[FP.lamps.length-1]);
    LAMPS.push({x:1014, y:WY-0.5, z:-2091, color:0x6ad0ff, intensity:0.7, dist:14, decay:1.4});
    FP.deck=DX; }

  /* ================================================================ the batting cages ================================================================ */
  { const CG=F.cages, NW=4, cw=(CG.x1-CG.x0)/NW, TOP=Y+3.9, MPH=[40, 50, 60, 70], KIND=["SOFTBALL","BASEBALL","BASEBALL","BASEBALL"];
    // the net: a canvas of knotted mesh, cut out; one plane for each wall, shared by the cages either side of it
    const nt=(()=>{ const cv=cvs(64, 64), g=cv.getContext("2d"); g.clearRect(0, 0, 64, 64); g.strokeStyle="rgba(26,26,28,1)"; g.lineWidth=3.5;
      g.beginPath(); g.moveTo(0, 32); g.lineTo(32, 0); g.lineTo(64, 32); g.lineTo(32, 64); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(-32, 32); g.lineTo(0, 0); g.moveTo(64, 0); g.lineTo(96, 32); g.stroke();
      const t=new T.CanvasTexture(cv); t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=2; t.soft=true; return t; })();
    const NETS=[], net=(w, h, x, y, z, ry, rx)=>{ const g=new T.PlaneGeometry(w, h), U=g.attributes.uv; for(let k=0;k<U.count;k++) U.setXY(k, U.getX(k)*w/0.11, U.getY(k)*h/0.11);
      NETS.push({geo:g, matrix:new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx||0, ry||0, 0, "YXZ")), V3(1,1,1)), color:new T.Color("#ffffff")}); };
    const zc=(CG.z0+CG.z1)/2, L=CG.z1-CG.z0;
    for(let i=0;i<=NW;i++){ const x=CG.x0+i*cw; net(L, TOP-Y-0.05, x, (TOP+Y)/2+0.02, zc, Math.PI/2); addCol(x-0.05, x+0.05, CG.z0, CG.z1, Y-0.5, TOP); }
    net(CG.x1-CG.x0, TOP-Y-0.05, (CG.x0+CG.x1)/2, (TOP+Y)/2+0.02, CG.z0, 0); addCol(CG.x0, CG.x1, CG.z0-0.05, CG.z0+0.05, Y-0.5, TOP);
    net(CG.x1-CG.x0, L, (CG.x0+CG.x1)/2, TOP, zc, 0, -Math.PI/2);
    // the front: netting either side of each door
    const DW=1.0; FP.cages=[];
    for(let i=0;i<NW;i++){ const x0=CG.x0+i*cw, x1=x0+cw, cx=(x0+x1)/2, d0=x1-0.35-DW, d1=x1-0.35;
      net(d0-x0, TOP-Y-0.05, (x0+d0)/2, (TOP+Y)/2+0.02, CG.z1, 0); net(x1-d1, TOP-Y-0.05, (d1+x1)/2, (TOP+Y)/2+0.02, CG.z1, 0); net(DW, TOP-Y-2.25, (d0+d1)/2, (TOP+Y+2.2)/2+0.02, CG.z1, 0);
      addCol(x0, d0, CG.z1-0.05, CG.z1+0.05, Y-0.5, TOP); addCol(d1, x1, CG.z1-0.05, CG.z1+0.05, Y-0.5, TOP);
      for(const x of [d0, d1]) C(0.03, 2.2, x, Y+1.1, CG.z1, "#6a6a6e", 8);
      B(DW, 0.05, 0.05, (d0+d1)/2, Y+2.2, CG.z1, "#6a6a6e");
      // the turf, the plate, the box's lines; the machine behind its L-screen
      const tz=CG.z1-0.12-(L-0.24)/2, PZ=CG.z1-3.2, MZ=CG.z0+5.0;
      FP.cages.push({i:i, x0:x0, x1:x1, cx:cx, z0:CG.z0, z1:CG.z1, top:TOP, plate:{x:cx, z:PZ}, bat:{x:cx-0.82, z:PZ+0.12}, mach:{x:cx+0.12, y:Y+1.02, z:MZ+0.25}, mph:MPH[i], kind:KIND[i], door:{x:(d0+d1)/2, z:CG.z1+0.7}});
      const pp=new T.Shape(); pp.moveTo(-0.216, 0); pp.lineTo(0.216, 0); pp.lineTo(0.216, -0.216); pp.lineTo(0, -0.43); pp.lineTo(-0.216, -0.216); pp.lineTo(-0.216, 0);
      const pg=new T.ExtrudeGeometry(pp, {depth:0.012, bevelEnabled:false}); pg.rotateX(Math.PI/2); ent(pg, cx, Y+0.042, PZ-0.215, "#d8d2c4");
      for(const sx of [-1, 1]){ const bx2=cx+sx*0.66; for(const [w, d, ox, oz] of [[0.05, 1.8, -0.4, 0],[0.05, 1.8, 0.4, 0],[0.85, 0.05, 0, -0.9],[0.85, 0.05, 0, 0.9]]) B(w, 0.008, d, bx2+ox, Y+0.033, PZ+oz, "#d8d2c4"); }
      { const mx=cx+0.12; for(const a of [0.3, 2.4, 4.4]) tubeE(V3(mx+Math.sin(a)*0.45, Y+0.03, MZ+Math.cos(a)*0.45), V3(mx, Y+0.75, MZ), 0.022, "#3a3a3e", CH);
        RB(0.36, 0.3, 0.46, mx, Y+0.85, MZ, "#2a5a8a"); for(const s of [-1, 1]){ C(0.19, 0.08, mx+s*0.13, Y+1.0, MZ+0.18, "#1c1c1e", 18, 0, 0, Math.PI/2); C(0.06, 0.12, mx+s*0.13, Y+1.0, MZ+0.18, "#a8acb0", 10, 0, 0, Math.PI/2); }   // (the hubs a centimetre proud of the body's sides)
        tubeE(V3(mx, Y+1.05, MZ+0.05), V3(mx-0.1, Y+1.55, MZ-0.5), 0.05, "#8a8a8e", CH);
        C(0.22, 0.42, mx-0.12, Y+1.72, MZ-0.62, "#d8a82a", 14); for(let k=0;k<7;k++) S(0.037, mx-0.12+(q()-0.5)*0.26, Y+1.95+q()*0.04, MZ-0.62+(q()-0.5)*0.26, "#d8d2c4");
        addCol(mx-0.55, mx+0.55, MZ-0.9, MZ+0.55, Y-0.5, Y+2.0);
        // the L-screen in front: a frame of pipe, net on it, padded at the top
        const sz=MZ+1.3, sx0=mx-0.9, sx1=mx+0.6;
        for(const [a, b] of [[[sx0, Y, sz],[sx0, Y+2.1, sz]],[[sx1, Y, sz],[sx1, Y+1.2, sz]],[[sx0, Y+2.1, sz],[mx-0.15, Y+2.1, sz]],[[mx-0.15, Y+2.1, sz],[mx-0.15, Y+1.2, sz]],[[mx-0.15, Y+1.2, sz],[sx1, Y+1.2, sz]],[[sx0, Y+0.03, sz],[sx1, Y+0.03, sz]]])
          tubeE(V3(a[0], a[1], a[2]), V3(b[0], b[1], b[2]), 0.022, "#3a3a3e", CH);
        net(mx-0.15-sx0, 2.06, (sx0+mx-0.15)/2, Y+1.06, sz, 0); net(sx1-mx+0.15, 1.16, (mx-0.15+sx1)/2, Y+0.61, sz, 0);
        B(mx-0.15-sx0+0.02, 0.1, 0.1, (sx0+mx-0.15)/2, Y+2.16, sz, "#b8281e");   // (a centimetre past the rail's cut ends, not flush with them)
        addCol(sx0-0.05, sx1+0.05, sz-0.06, sz+0.06, Y-0.5, Y+2.1); }
      // the board over the door, in front of the net's top rail from the walk
      sign(1.9, 0.6, (c, W, H)=>{ c.fillStyle=["#2a8a4a","#2a5ab8","#d8a82a","#b8281e"][i]; c.fillRect(0, 0, W, H); c.strokeStyle="#e0d8c4"; c.lineWidth=H*0.06; c.strokeRect(W*0.04, H*0.08, W*0.92, H*0.84);
        const ink=i===2 ? "#2a1e10" : "#e0d8c4"; c.strokeStyle=ink; c.strokeRect(W*0.04, H*0.08, W*0.92, H*0.84);
        say(c, "CAGE "+(i+1), W*0.3, H/2, W*0.32, H*0.42, ink); say(c, KIND[i], W*0.68, H*0.34, W*0.4, H*0.22, ink, "700", "Arial");
        say(c, MPH[i]+" MPH", W*0.68, H*0.66, W*0.4, H*0.26, ink); }, cx, Y+2.75, CG.z1+0.09, 0);
    }
    // the turf: one strip a cage, a canvas of short pile with the base paths worn in
    { const tt=signTex(128, 512, (c, W, H)=>{ c.fillStyle="#2a6a32"; c.fillRect(0, 0, W, H); for(let k=0;k<4000;k++){ c.fillStyle=k%3 ? "rgba(20,60,26,0.5)" : "rgba(70,130,70,0.35)"; c.fillRect((k*37)%W, (k*91)%H, 1, 2); }
        c.fillStyle="rgba(120,96,64,0.55)"; c.beginPath(); c.ellipse(W/2, H*0.88, W*0.4, H*0.07, 0, 0, Math.PI*2); c.fill(); c.beginPath(); c.ellipse(W/2, H*0.12, W*0.18, H*0.035, 0, 0, Math.PI*2); c.fill(); });
      const tm=new T.MeshStandardMaterial({map:tt, roughness:0.95, polygonOffset:true, polygonOffsetFactor:-3, polygonOffsetUnits:-3});
      const E2=[]; for(const c of FP.cages){ const g=new T.PlaneGeometry(cw-0.14, L-0.14); E2.push({geo:g, matrix:new T.Matrix4().compose(V3(c.cx, Y+0.028, zc), new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2, 0, 0)), V3(1,1,1)), color:new T.Color("#ffffff")}); }
      const tmesh=new T.Mesh(mergeEntries(E2), tm); tmesh.receiveShadow=true; tmesh.name="funpark-turf"; tmesh.matrixAutoUpdate=false; scene.add(tmesh);
      for(const c of FP.cages) addFlat(c.x0+0.06, c.x1-0.06, CG.z0+0.06, CG.z1-0.06, Y+0.03); }
    const nm=new T.Mesh(mergeEntries(NETS), new T.MeshStandardMaterial({map:nt, alphaTest:0.4, side:T.DoubleSide, roughness:0.9, color:0x2a2a2c}));
    nm.name="funpark-nets"; nm.matrixAutoUpdate=false; nm.castShadow=true; scene.add(nm);
    // the frame: posts along every wall line, a rail along the top, cross wires
    for(let i=0;i<=NW;i++){ const x=CG.x0+i*cw; for(let k=0;k<=6;k++){ const z=CG.z0+k*L/6; C(0.045, TOP-Y+0.05, x, (TOP+Y)/2, z, "#6a6a6e", 10); }
      B(0.06, 0.06, L+0.1, x, TOP+0.02, zc, "#6a6a6e"); }
    for(let k=0;k<=6;k++){ const z=CG.z0+k*L/6; B(CG.x1-CG.x0+0.1, 0.05, 0.05, (CG.x0+CG.x1)/2, TOP+0.02-0.055, z, "#6a6a6e"); }
    // lights on the frame, two a cage, and the bench along the front for whoever is waiting (its legs a centimetre back of the
    // seat's front, not in its plane)
    for(const c of FP.cages){ const Lm={x:c.cx, y:TOP-0.3, z:c.plate.z-4, color:0xfff0d0, intensity:0, dist:16, decay:1.3}; LAMPS.push(Lm); FP.lamps.push(Lm);
      B(0.5, 0.12, 0.3, c.cx, TOP-0.1, c.plate.z-4, "#3a3a3e"); B(0.44, 0.015, 0.24, c.cx, TOP-0.165, c.plate.z-4, "#fff0c0", 0, GLW); }
    // (round 67: the benches stand on the walk, drawn at WKY over the park's level; at Y their legs were 4 cm down in it)
    { const bz=CG.z1+3.8, BY=WKY; for(const bx3 of [999.0, 1006.0, 1013.0]){ B(2.4, 0.05, 0.36, bx3, BY+0.46, bz, "#3a6a8a"); B(2.4, 0.4, 0.05, bx3, BY+0.7, bz+0.2, "#3a6a8a");
        for(const dx of [-1.0, 1.0]) B(0.06, 0.46, 0.39, bx3+dx, BY+0.225, bz+0.025, "#5a5a5e");
        addCol(bx3-1.2, bx3+1.2, bz-0.18, bz+0.23, BY-0.5, BY+0.48); for(const dx of [-0.6, 0.6]){ addSeat(bx3+dx, bz, BY, 0, "A BENCH BY THE CAGES"); FP.seats.push([bx3+dx, bz, 0, BY]); } } }
    FP.cagesBox={x0:CG.x0, x1:CG.x1, z0:CG.z0, z1:CG.z1}; }

  /* ================================================================ the lake lawn: picnic tables under the trees ================================================================ */
  const PICNICS=[];
  { const table=(x, z, col)=>{ B(1.9, 0.05, 0.8, x, Y+0.74, z, col); for(const s of [-1, 1]){ B(1.9, 0.045, 0.28, x, Y+0.45, z+s*0.62, col);
        for(const dx of [-0.75, 0.75]){ tubeE(V3(x+dx, Y, z+s*0.85), V3(x+dx, Y+0.72, z-s*0.1), 0.03, "#5a5a5e"); } }
      addCol(x-0.95, x+0.95, z-0.4, z+0.4, Y-0.5, Y+0.76);
      for(const s of [-1, 1]) for(const dx of [-0.5, 0.5]){ const yaw=s>0 ? 0 : Math.PI; addSeat(x+dx, z+s*0.62, Y, yaw, "A PICNIC TABLE BY THE LAKE"); FP.seats.push([x+dx, z+s*0.62, yaw, Y]); PICNICS.push({x:x+dx, z:z+s*0.62, yaw:yaw, tz:z}); } };
    [[999.0, -2070.6, "#b8281e"],[1006.5, -2069.6, "#2a5ab8"],[1014.0, -2070.6, "#d8a82a"],[1021.5, -2069.8, "#2a8a4a"],[1028.6, -2071.0, "#b8281e"]].forEach(([x, z, c])=>table(x, z, c)); }

  /* ================================================================ round 62: the mini golf, the ice cream, the playground ================================================================ */
  // nine holes east of the cages, three rows of three, played north to south in a snake; each hole a felt green raised on the
  // course's pad, walled round with timber or brick, its tee mat and its cup with a flag; what is on it (blocks, posts, a wall
  // to bank off, the sliding gate, a pond) is in FP.golf for 18z8's putts
  { const GT=Y+0.1, CX=[1017.5, 1026.5, 1035.5], RZ=[-2115, -2128, -2141];
    // (round 63) each hole has a thing of its own: hills (a hump across it, or a tier up to the back, `[u0, v0, u1, v1, axis, height, "bump" | "up"]`),
    // sand (slow), bumpers (rubber posts that throw it back harder), a windmill whose sails close its tunnel as they come round
    const HOLES=[
      {par:2, poly:[[2.6,0.5],[5.4,0.5],[5.4,11],[2.6,11]], tee:[4,1.4], cup:[4,10.1], hills:[[2.6,4.2,5.4,6.4,"v",0.06,"bump"]]},
      {par:3, poly:[[2,0.5],[6,0.5],[6,11],[2,11]], tee:[4,1.4], cup:[4,10.1], walls:[[2,5.6,3.38,5.6],[4.62,5.6,6,5.6]], mill:{u:4, v:5.6, w:1.2, d:0.8, gap:0.3}},
      {par:3, poly:[[1,0.5],[4,0.5],[4,7.5],[7.3,7.5],[7.3,11],[1,11]], tee:[2.5,1.4], cup:[6.2,9.3], hills:[[1,3.0,4,4.6,"v",0.055,"bump"]], sand:[[1.15,9.7,2.5,10.85]]},
      {par:3, poly:[[1.4,0.5],[6.6,0.5],[6.6,11],[1.4,11]], tee:[4,1.4], cup:[4,10.1], bumps:[[2.8,4,0.22],[5.2,4,0.22],[4,6,0.24],[2.6,8.2,0.22],[5.4,8.2,0.22]]},
      {par:3, poly:[[1,0.5],[7,0.5],[7,11],[1,11]], tee:[6,1.4], cup:[2,10.1], walls:[[1,6.2,5.4,4.6]], hills:[[1,8.0,7,11,"v",0.05,"up",0.5]]},
      {par:3, poly:[[0.8,0.5],[7.2,0.5],[7.2,11],[0.8,11]], tee:[2.4,1.4], cup:[5.6,1.6], walls:[[4,0.5,4,8]], hills:[[4,3.4,7.2,5.0,"v",0.055,"bump"]], sand:[[0.95,9.8,2.2,10.85]]},
      {par:3, poly:[[2,0.5],[6,0.5],[6,11],[2,11]], tee:[4,1.4], cup:[4,10.1], walls:[[2,6,3.55,6],[4.45,6,6,6]], mover:{u:4, v:6.27, w:0.9, d:0.16, amp:1.15, sp:1.25}, hills:[[2,2.8,6,4.4,"v",0.05,"bump"]]},
      {par:3, poly:[[1,0.5],[7,0.5],[7,11],[1,11]], tee:[4,1.4], cup:[4,10.1], water:[4,6,1.3], bumps:[[1.85,6,0.2],[6.15,6,0.2]], sand:[[3.0,10.55,5.0,10.88]]},
      {par:3, poly:[[2,0.5],[6,0.5],[6,11],[2,11]], tee:[4,1.4], cup:[4,10.5], walls:[[2,8.2,3.55,10.2],[6,8.2,4.45,10.2]], posts:[[3.2,4.5,0.22],[4.8,4.5,0.22],[4,3,0.22]], hills:[[2,5.6,6,7.4,"v",0.055,"bump"]]}];
    const ORDER=[[0,0],[1,0],[2,0],[2,1],[1,1],[0,1],[0,2],[1,2],[2,2]], WC=["#7a5034","#8a3e30"], FELT="#2a5a32";
    FP.golf={y:GT, holes:[], use:null};
    HOLES.forEach((H, k)=>{ const [ci, ri]=ORDER[k], x0=CX[ci], z0=RZ[ri], W=(u, v)=>[x0+u, z0-v];
      const poly=H.poly.map(p=>W(p[0], p[1])), segs=[], hole={n:k+1, par:H.par, poly:poly, tee:W(...H.tee), cup:W(...H.cup), segs:segs, posts:[], water:null, mover:null, hills:[], sand:[], mill:null};
      // the green: the outline extruded, its top the felt
      { const sh=new T.Shape(); poly.forEach((p, i)=>i ? sh.lineTo(p[0], -p[1]) : sh.moveTo(p[0], -p[1]));
        const g=new T.ExtrudeGeometry(sh, {depth:GT-Y-0.03, bevelEnabled:false}); g.rotateX(-Math.PI/2); ent(g, 0, Y+0.03, 0, FELT); }
      // the walls round it: a box an edge, its inner face on the edge, alternate edges a little taller so no two tops share a plane
      const n=poly.length; for(let i=0;i<n;i++){ const a=poly[i], b=poly[(i+1)%n], L=Math.hypot(b[0]-a[0], b[1]-a[1]), ux=(b[0]-a[0])/L, uz=(b[1]-a[1])/L;
        let nx=uz, nz=-ux; const mx=(a[0]+b[0])/2, mz=(a[1]+b[1])/2; { const px=mx+nx*0.02, pz=mz+nz*0.02; let ins=false; for(let j=0, m=n-1;j<n;m=j++){ const P=poly[j], Q=poly[m]; if((P[1]>pz)!==(Q[1]>pz) && px<(Q[0]-P[0])*(pz-P[1])/(Q[1]-P[1])+P[0]) ins=!ins; } if(ins){ nx=-nx; nz=-nz; } }
        const hh=0.13+(i%2)*0.004+(i===n-1 && n%2 ? 0.008 : 0);
        B(L+0.2, hh, 0.1, mx+nx*0.05, GT+hh/2-0.03, mz+nz*0.05, WC[k%2], Math.atan2(-uz, ux)); segs.push([a[0], a[1], b[0], b[1], 0]); }
      for(const w of H.walls||[]){ const a=W(w[0], w[1]), b=W(w[2], w[3]), L=Math.hypot(b[0]-a[0], b[1]-a[1]), ux=(b[0]-a[0])/L, uz=(b[1]-a[1])/L;
        B(L+0.1, 0.142, 0.1, (a[0]+b[0])/2, GT+0.071-0.03, (a[1]+b[1])/2, WC[(k+1)%2], Math.atan2(-uz, ux)); segs.push([a[0], a[1], b[0], b[1], 0.05]); }
      for(const bk of H.blocks||[]){ const a=W(bk[0], bk[1]), b=W(bk[2], bk[3]), xa=Math.min(a[0], b[0]), xb=Math.max(a[0], b[0]), za=Math.min(a[1], b[1]), zb=Math.max(a[1], b[1]);
        B(xb-xa, 0.24, zb-za, (xa+xb)/2, GT+0.09, (za+zb)/2, "#b8a070"); B(xb-xa+0.06, 0.05, zb-za+0.06, (xa+xb)/2, GT+0.235, (za+zb)/2, "#8a3e30");
        segs.push([xa, za, xb, za, 0],[xb, za, xb, zb, 0],[xb, zb, xa, zb, 0],[xa, zb, xa, za, 0]); }
      for(const p of H.posts||[]){ const [x, z]=W(p[0], p[1]); C(p[2], 0.34, x, GT+0.14, z, "#6a6a62", 16); C(p[2]+0.03, 0.05, x, GT+0.33, z, "#b8281e", 16); hole.posts.push([x, z, p[2]]); }
      // (round 63) bumpers: red rubber round a post, a lit cap; they throw a ball back harder than it came
      for(const p of H.bumps||[]){ const [x, z]=W(p[0], p[1]); C(p[2]*0.55, 0.2, x, GT+0.07, z, "#6a6a62", 14); C(p[2], 0.09, x, GT+0.045, z, "#c8281e", 20); C(p[2]*0.94, 0.03, x, GT+0.104, z, "#e8b830", 18, 0, 0, 0, GLW); hole.posts.push([x, z, p[2], 1]); }
      // hills: a sheet of felt over the green, raised by the profile, its flat edges 6 mm over the felt (wall to wall across it)
      hole.hills=[]; for(const hl of H.hills||[]){ const a=W(hl[0], hl[1]), b=W(hl[2], hl[3]), X0=Math.min(a[0], b[0]), X1=Math.max(a[0], b[0]), Z0=Math.min(a[1], b[1]), Z1=Math.max(a[1], b[1]);
        const HL={x0:X0, x1:X1, z0:Z0, z1:Z1, ax:hl[4]==="v" ? "z" : "x", a0:hl[4]==="v" ? a[1] : a[0], a1:hl[4]==="v" ? b[1] : b[0], H:hl[5], prof:hl[6], r:hl[7]||0.4}; hole.hills.push(HL);
        const NA=28, pos=[], idx=[]; for(let i=0;i<=NA;i++) for(let j=0;j<=1;j++){ const t=i/NA, c=HL.a0+(HL.a1-HL.a0)*t, x=HL.ax==="z" ? (j ? X1 : X0) : c, z=HL.ax==="z" ? c : (j ? Z1 : Z0);
          pos.push(x, GT+0.006+golfHill(HL, x, z), z); }
        for(let i=0;i<NA;i++){ const q=i*2; idx.push(q, q+1, q+2, q+1, q+3, q+2); }
        const g=new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        { const nm=g.attributes.normal; let up=0; for(let i=0;i<nm.count;i++) up+=nm.getY(i); if(up<0){ for(let i=0;i<idx.length;i+=3){ const t2=idx[i]; idx[i]=idx[i+1]; idx[i+1]=t2; } g.setIndex(idx); g.computeVertexNormals(); } }
        g.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array(pos.length/3*2), 2)); ent(g, 0, 0, 0, FELT); }
      // sand: slows a ball to a stop quickly
      hole.sand=[]; for(const sd of H.sand||[]){ const a=W(sd[0], sd[1]), b=W(sd[2], sd[3]), X0=Math.min(a[0], b[0]), X1=Math.max(a[0], b[0]), Z0=Math.min(a[1], b[1]), Z1=Math.max(a[1], b[1]);
        hole.sand.push({x0:X0, x1:X1, z0:Z0, z1:Z1}); B(X1-X0, 0.012, Z1-Z0, (X0+X1)/2, GT+0.004, (Z0+Z1)/2, "#c8b07a"); }
      // the windmill: a little house across the hole with a tunnel through its middle, its sails turning over the tunnel's mouth (18z8 turns them)
      if(H.mill){ const M=H.mill, [mx, mz]=W(M.u, M.v), hw=M.w/2, hd=M.d/2, gp=M.gap/2, HT=0.62;
        for(const s2 of [-1, 1]){ const cx=mx+s2*(gp+hw)/2, w2=hw-gp; B(w2, HT, M.d, cx, GT+HT/2-0.02, mz, "#b8a888");
          const xa=cx-w2/2, xb=cx+w2/2, za=mz-hd, zb=mz+hd; segs.push([xa, za, xb, za, 0],[xb, za, xb, zb, 0],[xb, zb, xa, zb, 0],[xa, zb, xa, za, 0]); }
        B(M.gap+0.02, HT-0.2, M.d-0.02, mx, GT+0.2+(HT-0.2)/2-0.01, mz, "#a89878");
        B(M.w+0.08, 0.05, M.d+0.08, mx, GT+HT-0.005, mz, "#6a4a30");
        ent(new T.ConeGeometry(Math.hypot(M.w, M.d)*0.5, 0.5, 4), mx, GT+HT+0.27, mz, "#8a3e30", 0, Math.PI/4, 0);
        for(const s2 of [-1, 1]) B(0.16, 0.2, 0.012, mx+s2*0.36, GT+0.36, mz+hd+0.004, "#4a6a8a");
        C(0.05, 0.1, mx, GT+0.6, mz+hd+0.05, "#3a3a3e", 12, Math.PI/2, 0, 0);
        hole.mill={x:mx, z:mz+hd, hy:GT+0.6, gap:M.gap, w:M.w}; }
      if(H.water){ const [x, z]=W(H.water[0], H.water[1]), r=H.water[2];
        ent(new T.CircleGeometry(r, 36), x, GT+0.006, z, "#2a5a72", -Math.PI/2, 0, 0); for(let i=0;i<22;i++){ const a=i/22*Math.PI*2; S(0.09+0.03*q(), x+Math.cos(a)*(r+0.05), GT+0.03, z+Math.sin(a)*(r+0.05), i%3 ? "#8a8478" : "#6a665e"); }
        hole.water=[x, z, r]; }
      if(H.mover){ const M=H.mover, [x, z]=W(M.u, M.v); hole.mover={x:x, z:z, w:M.w, d:M.d, amp:M.amp, sp:M.sp, ph:k};
        // the gate's frame over the gap: two posts and a beam it runs under, a lighthouse on top
        for(const s of [-1, 1]){ C(0.06, 0.9, x+s*(M.amp+M.w/2+0.15), GT+0.42, z+0.2, "#d8d0c0", 12); }
        B(2*(M.amp+M.w/2+0.15)+0.12, 0.1, 0.1, x, GT+0.9, z+0.2, "#b8281e");
        CN(0.18, 0.24, 0.9, x, GT+1.4, z+0.2, "#d8d0c0", 16); for(let i=0;i<3;i++) CN(0.18+i*0.02+0.012, 0.18+(i+0.5)*0.02+0.012, 0.12, x, GT+1.05+i*0.3, z+0.2, "#b8281e", 16);
        CN(0.12, 0.14, 0.2, x, GT+1.95, z+0.2, "#e8d8a0", 14, GLW); CN(0.0, 0.17, 0.18, x, GT+2.14, z+0.2, "#2a2a2e", 14);
        C(0.025, 0.24, x, GT+1.95, z+0.2, "#2a2a2e", 8); }     // (round 67: the lamp's post inside the glass, which the cap stands on)
      // the tee's mat, the cup (a dark disc let into the felt) and its flag
      { const [tx, tz]=hole.tee; B(0.5, 0.012, 0.36, tx, GT+0.006, tz, "#1e4a2a"); const [cx, cz]=hole.cup;
        ent(new T.CircleGeometry(0.054, 20), cx, GT+0.005, cz, "#141414", -Math.PI/2, 0, 0);
        C(0.006, 0.7, cx, GT+0.35, cz, "#d8d0c0", 6); ent(new T.ExtrudeGeometry((()=>{ const s2=new T.Shape(); s2.moveTo(0, 0); s2.lineTo(0.22, -0.07); s2.lineTo(0, -0.14); s2.lineTo(0, 0); return s2; })(), {depth:0.004, bevelEnabled:false}), cx+0.006, GT+0.69, cz, ["#b8281e","#d8a82a","#2a5ab8"][k%3]); }
      // the hole's board at the tee end, outside the wall, read from the walk: its stake behind it
      { const [bx, bz]=W((H.poly[0][0]+H.poly[1][0])/2, 0.12); B(0.05, 0.62, 0.05, bx, Y+0.31, bz-0.06, "#5a4030"); addCol(bx-0.06, bx+0.06, bz-0.12, bz, Y-0.5, Y+0.62);
        sign(0.56, 0.3, (c, Wd, Hh)=>{ c.fillStyle="#1e4a2a"; c.fillRect(0, 0, Wd, Hh); c.strokeStyle="#d8c890"; c.lineWidth=Hh*0.06; c.strokeRect(Wd*0.05, Hh*0.08, Wd*0.9, Hh*0.84);
          say(c, "HOLE "+(k+1), Wd/2, Hh*0.4, Wd*0.7, Hh*0.3, "#d8c890"); say(c, "PAR "+H.par, Wd/2, Hh*0.7, Wd*0.5, Hh*0.2, "#e0d8c4", "700", "Arial"); }, bx, Y+0.55, bz-0.02, 0); }
      // (round 67: the felt is walkable where it is, in strips 10 cm deep across its outline; its box stood a step of air over
      //  the walk round its corners)
      { const zs=poly.map(p=>p[1]), za=Math.min(...zs), zb=Math.max(...zs);
        for(let z=za; z<zb-1e-6; z+=0.1){ const zm=Math.min(z+0.05, zb), X=[];
          for(let i=0;i<poly.length;i++){ const a=poly[i], b=poly[(i+1)%poly.length]; if((a[1]<=zm)!==(b[1]<=zm)) X.push(a[0]+(zm-a[1])/(b[1]-a[1])*(b[0]-a[0])); }
          X.sort((p, q)=>p-q); for(let i=0;i+1<X.length;i+=2) if(X[i+1]-X[i]>0.02) addFlat(X[i], X[i+1], z, Math.min(z+0.1, zb), GT); } }
      FP.golf.holes.push(hole); });
    // the course's board on the walk, two posts beyond its ends; the rack of putters and the bucket of balls
    { const x=1021.0, z=-2112.6; for(const dx of [-1.25, 1.25]){ C(0.05, 2.5, x+dx, Y+1.25, z, "#3a3a3e", 10); addCol(x+dx-0.06, x+dx+0.06, z-0.06, z+0.06, Y-0.5, Y+2.5); }
      sign(2.3, 0.75, (c, W, H)=>{ c.fillStyle="#1e4a2a"; c.fillRect(0, 0, W, H); c.strokeStyle="#d8a82a"; c.lineWidth=H*0.05; c.strokeRect(W*0.03, H*0.08, W*0.94, H*0.84);
        say(c, "LAKESHORE LINKS", W/2, H*0.42, W*0.7, H*0.34, "#d8c890"); say(c, "NINE HOLES OF MINI GOLF", W/2, H*0.74, W*0.6, H*0.14, "#e0d8c4", "700", "Arial"); }, x, Y+2.0, z+0.02, 0);
      const rx=1023.8, rz=-2112.3; B(0.9, 0.06, 0.3, rx, Y+0.9, rz, "#5a4030"); for(const s of [-1, 1]) B(0.05, 0.9, 0.05, rx+s*0.42, Y+0.45, rz, "#5a4030");
      for(let i=0;i<6;i++){ const px=rx-0.32+i*0.13; tubeE(V3(px, Y+0.93, rz), V3(px, Y+0.08, rz+0.02), 0.008, "#8a8e92"); B(0.1, 0.035, 0.03, px+0.03, Y+0.08, rz+0.03, ["#b8281e","#2a5ab8","#d8a82a","#2a8a4a","#7a2a8a","#d8682a"][i]); }
      addCol(rx-0.48, rx+0.48, rz-0.18, rz+0.18, Y-0.5, Y+0.95);
      C(0.14, 0.3, rx+0.75, Y+0.15, rz, "#2a5ab8", 14); for(let i=0;i<7;i++) S(0.021, rx+0.75+(q()-0.5)*0.16, Y+0.31+q()*0.02, rz+(q()-0.5)*0.16, ["#d8d2c4","#d8a82a","#b8281e"][i%3]);
      FP.golf.use=[x, z-0.6]; }
    FP.golfBox={x0:1016.5, x1:1045, z0:-2153.5, z1:-2112};

    // ---- the ice cream stand at the walk's east end: a little shed with a striped awning, its window onto the walk, a cone on the roof ----
    { const X0=1041.0, X1=1045.0, Z0=-2113.2, Z1=-2108.4, F0=Y+0.05, EH=F0+2.7, cz=(Z0+Z1)/2;
      B(X1-X0, EH-F0, Z1-Z0, (X0+X1)/2, (F0+EH)/2, cz, "#d8c8a8"); addCol(X0, X1, Z0, Z1, Y-0.5, EH);
      for(let i=0;i<6;i++) B(0.012, 2.6, (Z1-Z0)/6-0.02, X0-0.006, F0+1.3, Z0+(i+0.5)*(Z1-Z0)/6, i%2 ? "#e0b8c0" : "#d8c8a8");
      B(0.03, 0.9, 2.6, X0-0.03, F0+1.55, cz, "#2a2a2e"); B(0.04, 0.06, 2.86, X0-0.06, F0+1.06, cz, "#8a6a4a"); B(0.47, 0.05, 2.8, X0-0.265, F0+1.02, cz, "#e0d0b0");
      for(let i=0;i<8;i++){ const z=Z0+0.25+i*0.6; ent(new T.PlaneGeometry(0.6, 1.3), X0-0.65, EH+0.2, z, i%2 ? "#d8c0c8" : "#c8404a", -Math.PI/2+0.55, Math.PI/2, 0); }
      B(X1-X0+0.4, 0.14, Z1-Z0+0.4, (X0+X1)/2, EH+0.07, cz, "#8a3e4a");
      CN(0.0, 0.42, 1.3, (X0+X1)/2, EH+0.82, cz, "#c8945a", 18); S(0.5, (X0+X1)/2, EH+1.55, cz, "#e0c0c8"); S(0.36, (X0+X1)/2+0.05, EH+1.95, cz, "#8a5a3a"); S(0.09, (X0+X1)/2+0.05, EH+2.33, cz, "#b8281e");
      sign(2.4, 0.5, (c, W, H)=>{ c.fillStyle="#8a3e4a"; c.fillRect(0, 0, W, H); say(c, "THE DIPPER", W/2, H*0.5, W*0.75, H*0.6, "#f0e0c8"); }, X0-0.03, EH-0.4, cz, -Math.PI/2);
      sign(1.0, 1.1, (c, W, H)=>{ c.fillStyle="#2a1e16"; c.fillRect(0, 0, W, H); say(c, "FLAVORS", W/2, H*0.12, W*0.7, H*0.12, "#e0c0c8");
        ["VANILLA","CHOCOLATE","STRAWBERRY","BLACK RASPBERRY","MOOSE TRACKS","BUTTER PECAN","TWIST · SOFT SERVE"].forEach((f, i)=>say(c, f, W/2, H*(0.27+i*0.105), W*0.8, H*0.07, "#e0d8c4", "700", "Arial")); }, X0-0.03, F0+1.55, Z0+0.45, -Math.PI/2);
      // a bench across the walk for eating them on, facing the stand
      { const bx=1036.4, bz=-2106.0, BY=WKY; B(0.42, 0.05, 1.6, bx, BY+0.46, bz, "#3a6a8a"); B(0.05, 0.4, 1.6, bx-0.23, BY+0.72, bz, "#3a6a8a");
        for(const dz of [-0.65, 0.65]) B(0.38, 0.46, 0.06, bx, BY+0.225, bz+dz, "#5a5a5e"); addCol(bx-0.26, bx+0.21, bz-0.8, bz+0.8, BY-0.5, BY+0.48);
        for(const dz of [-0.4, 0.4]){ addSeat(bx, bz+dz, BY, -Math.PI/2, "A BENCH BY THE DIPPER"); FP.seats.push([bx, bz+dz, -Math.PI/2, BY]); } }
      FP.dipper={x:X0-0.7, z:cz}; addZone(X0, X1, Z0, Z1, Y-1, EH, "LAKESHORE FUN PARK · THE DIPPER", true); }

    // ---- the playground south of the cages, on its bark: the swings, the slide off its deck, two spring riders, the sandbox, the parents' bench ----
    { const PX0=994.5, PX1=1013.5, PZ0=-2152.5, PZ1=-2139.0, PG=Y+0.035;
      push("mulchbed", planeGeo(PX1-PX0, PZ1-PZ0, 0.5), (PX0+PX1)/2, PG, (PZ0+PZ1)/2, 0, "#ffffff", -Math.PI/2, 0);
      // the timber border round it
      for(const [a, b, c2, d] of [[PX0, PX1, PZ0-0.08, PZ0],[PX0, PX1, PZ1, PZ1+0.08],[PX0-0.08, PX0, PZ0-0.084, PZ1+0.084],[PX1, PX1+0.08, PZ0-0.084, PZ1+0.084]]) B(b-a, 0.16+(a===PX0-0.08||a===PX1 ? 0.004 : 0), d-c2, (a+b)/2, Y+0.08, (c2+d)/2, "#6a4a30");
      // the swings: an A-frame each end, the beam, three seats on chains
      { const sx=999.0, sz=-2146.0, bw=5.2;
        for(const s of [-1, 1]){ for(const d of [-1, 1]) tubeE(V3(sx+s*bw/2, PG, sz+d*0.9), V3(sx+s*bw/2, Y+2.45, sz), 0.045, "#2a5ab8"); addCol(sx+s*bw/2-0.08, sx+s*bw/2+0.08, sz-1.0, sz+1.0, Y-0.5, Y+2.45); }
        tubeE(V3(sx-bw/2-0.08, Y+2.45, sz), V3(sx+bw/2+0.08, Y+2.45, sz), 0.05, "#d8a82a");
        for(const dx of [-1.6, 0, 1.6]){ for(const e of [-0.22, 0.22]) tubeE(V3(sx+dx+e, Y+2.42, sz), V3(sx+dx+e, Y+0.5, sz), 0.006, "#8a8e92");
          B(0.5, 0.03, 0.2, sx+dx, Y+0.48, sz, "#1a1a1a"); } }
      // the deck and its slide: four posts, a deck, a ladder up the back, a roof, the slide down the front
      { const dx=1007.5, dz=-2147.5, DH=Y+1.4;
        for(const [a, b] of [[-0.75,-0.75],[0.75,-0.75],[-0.75,0.75],[0.75,0.75]]) B(0.12, 2.9, 0.12, dx+a, Y+1.45, dz+b, "#d8a82a");
        B(1.58, 0.08, 1.58, dx, DH, dz, "#8a5a3a"); addCol(dx-0.82, dx+0.82, dz-0.82, dz+0.82, Y-0.5, DH);
        for(const s of [-1, 1]) B(0.05, 0.6, 1.5, dx+s*0.78, DH+0.34, dz, "#2a8a4a");
        ent(new T.ConeGeometry(1.25, 0.8, 4), dx, Y+3.3, dz, "#b8281e", 0, Math.PI/4, 0);
        for(let i=0;i<5;i++) B(0.6, 0.04, 0.06, dx, Y+0.28+i*0.27, dz-0.88, "#2a2a2e"); for(const s of [-1, 1]) B(0.05, 1.5, 0.05, dx+s*0.32, Y+0.75, dz-0.88, "#2a5ab8");
        const L=2.4, a=Math.atan2(DH-Y-0.25, L); { const g=new T.BoxGeometry(0.62, 0.04, Math.hypot(L, DH-Y-0.25)); ent(g, dx, (DH+Y+0.25)/2, dz+0.8+L/2, "#c8281e", a, 0, 0);
          for(const s of [-1, 1]) ent(new T.BoxGeometry(0.05, 0.16, Math.hypot(L, DH-Y-0.25)), dx+s*0.33, (DH+Y+0.25)/2+0.08, dz+0.8+L/2, "#c8281e", a, 0, 0); }
        addCol(dx-0.36, dx+0.36, dz+0.8, dz+0.8+L, Y-0.5, Y+0.6); }
      // two spring riders: a horse and a duck
      for(const [x, z, c] of [[1003.0, -2141.4, "#b8281e"],[1011.0, -2141.4, "#d8a82a"]]){ 
        // (round 67: the coils close wound, coil on coil, from a plate on the bark up to a plate under the seat; six spaced out stood apart in the air)
        C(0.13, 0.03, x, Y+0.03, z, "#6a6e72", 16); for(let i=0;i<11;i++) ent(new T.TorusGeometry(0.1, 0.018, 6, 14), x, Y+0.063+i*0.036, z, "#8a8e92", Math.PI/2, 0, 0);
        C(0.12, 0.03, x, Y+0.44, z, "#6a6e72", 16);
        RB(0.26, 0.3, 0.7, x, Y+0.6, z, c, 0, 0.1); S(0.16, x, Y+0.86, z+0.32, c); B(0.3, 0.03, 0.03, x, Y+0.86, z+0.2, "#2a2a2e"); addCol(x-0.2, x+0.2, z-0.38, z+0.42, Y-0.5, Y+0.9); }
      // the sandbox, a pail and a spade in it
      { const x=996.8, z=-2141.2; for(const [w, d, ox, oz] of [[2.0, 0.12, 0, -0.94],[2.0, 0.12, 0, 0.94],[0.12, 1.76, -0.94, 0],[0.12, 1.76, 0.94, 0]]) B(w, 0.26+(d>1 ? 0.006 : 0), d, x+ox, Y+0.13, z+oz, "#8a5a3a");
        B(1.76, 0.02, 1.76, x, Y+0.12, z, "#c8b48a"); CN(0.08, 0.1, 0.14, x+0.3, Y+0.2, z-0.2, "#2a8ad8", 12); B(0.06, 0.012, 0.3, x-0.3, Y+0.136, z+0.2, "#d8a82a", 0.6); addFlat(x-1.0, x+1.0, z-1.0, z+1.0, Y+0.13); }
      // the parents' bench on the north edge, facing in
      { const bx=1005.0, bz=-2138.2, BY=WKY; B(1.8, 0.05, 0.42, bx, BY+0.46, bz, "#3a6a8a"); B(1.8, 0.4, 0.05, bx, BY+0.72, bz+0.23, "#3a6a8a");
        for(const dx of [-0.75, 0.75]) B(0.06, 0.46, 0.38, bx+dx, BY+0.225, bz, "#5a5a5e"); addCol(bx-0.9, bx+0.9, bz-0.21, bz+0.26, BY-0.5, BY+0.48);
        for(const dx of [-0.45, 0.45]){ addSeat(bx+dx, bz, BY, 0, "A BENCH BY THE PLAYGROUND"); FP.seats.push([bx+dx, bz, 0, BY]); } }
      FP.play={x0:PX0, x1:PX1, z0:PZ0, z1:PZ1, swing:[999.0, -2146.0], slide:[1007.5, -2147.5]};
      addZone(PX0, PX1, PZ0, PZ1, Y-4, Y+20, "LAKESHORE FUN PARK · THE PLAYGROUND"); }

    // ---- string lights along the walk past the cages to the Dipper: posts either side, bulbs on a sagging line between ----
    { const pts=[[995.0, -2102.7],[1003.0, -2102.7],[1011.0, -2102.7],[1019.0, -2102.7],[1027.0, -2102.7],[1035.0, -2102.7]];
      for(const [x, z] of pts){ C(0.05, 3.0, x, Y+1.5, z, "#3a3a3e", 10); addCol(x-0.06, x+0.06, z-0.06, z+0.06, Y-0.5, Y+3.0); }
      for(let i=0;i<pts.length-1;i++){ const [ax, az]=pts[i], [bx2, bz]=pts[i+1];
        for(let k=0;k<=16;k++){ const t=k/16, x=ax+(bx2-ax)*t, z=az+(bz-az)*t, y=Y+2.95-Math.sin(t*Math.PI)*0.45;
          if(k<16){ const t2=(k+1)/16; tubeE(V3(x, y, z), V3(ax+(bx2-ax)*t2, Y+2.95-Math.sin(t2*Math.PI)*0.45, az+(bz-az)*t2), 0.004, "#1a1a1a"); }
          // (each bulb on a socket that hangs from the line: round 67, it was 1.5 cm clear of it)
          if(k%2){ C(0.011, 0.03, x, y-0.016, z, "#1a1a1a", 6); S(0.035, x, y-0.05, z, ["#f0c878","#f0a868","#e8d8a0"][k%3], GLW); } } } }
  }

  /* ================================================================ the signs ================================================================ */
  // where the lane goes on past the restaurant's lot: the park's arrow
  { const x=874.6, z=-2001.5, g=K.post(x-0.7, z+0.05, 2.7, "#3a3a3e"); K.post(x+0.7, z+0.05, 2.7, "#3a3a3e");
    sign(2.0, 1.1, (c, W, H)=>{ c.fillStyle="#1e3a5a"; c.fillRect(0, 0, W, H); c.strokeStyle="#d8a82a"; c.lineWidth=W*0.025; c.strokeRect(W*0.04, H*0.06, W*0.92, H*0.88);
      say(c, "LAKESHORE", W/2, H*0.24, W*0.7, H*0.17, "#d8a82a"); say(c, "FUN PARK", W/2, H*0.43, W*0.7, H*0.17, "#d8a82a");
      say(c, "GO-KARTS · BOATS · CAGES", W/2, H*0.64, W*0.78, H*0.11, "#e0d8c4", "700", "Arial");
      c.fillStyle="#e0d8c4"; c.beginPath(); c.moveTo(W*0.5, H*0.74); c.lineTo(W*0.58, H*0.82); c.lineTo(W*0.53, H*0.82); c.lineTo(W*0.53, H*0.88); c.lineTo(W*0.47, H*0.88); c.lineTo(W*0.47, H*0.82); c.lineTo(W*0.42, H*0.82); c.closePath(); c.fill(); },
      x, g+2.1, z-0.02, Math.PI); }
  // at the lot: the park's own board on two tall posts, beyond its ends
  { const x=941.0, z=-2061.0, g=gy(x, z); for(const dx of [-2.35, 2.35]){ C(0.12, 5.2, x+dx, g+2.6, z, "#2a4a6a", 14); addCol(x+dx-0.12, x+dx+0.12, z-0.12, z+0.12, g-0.5, g+5.2); }
    B(4.5, 1.9, 0.18, x, g+4.0, z, "#2a4a6a");
    for(const [ry, dz] of [[0, 0.1],[Math.PI, -0.1]]) sign(4.2, 1.65, (c, W, H)=>{ const gr=c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#2a6a9a"); gr.addColorStop(1, "#1e3a5a"); c.fillStyle=gr; c.fillRect(0, 0, W, H);
        c.strokeStyle="#d8a82a"; c.lineWidth=H*0.04; c.strokeRect(W*0.03, H*0.06, W*0.94, H*0.88);
        for(let k=0;k<14;k++){ c.fillStyle=k%2 ? "#d8a82a" : "#b8281e"; c.beginPath(); c.arc(W*(0.08+k*0.064), H*0.16, H*0.03, 0, 6.283); c.fill(); }
        say(c, "LAKESHORE FUN PARK", W/2, H*0.43, W*0.8, H*0.26, "#e8d8a0"); say(c, "GO-KARTS  ·  BUMPER BOATS  ·  BATTING CAGES", W/2, H*0.7, W*0.78, H*0.12, "#e0d8c4", "700", "Arial"); },
      x, g+4.0, z+dz, ry, true); }
  // the kart track's board, on the walk by the pit
  { const x=969.0, z=-2100.2, g=Y; for(const dx of [-1.15, 1.15]){ C(0.05, 2.9, x+dx, g+1.45, z-0.1, "#3a3a3e", 10); addCol(x+dx-0.06, x+dx+0.06, z-0.16, z-0.04, g-0.5, g+2.9); }
    sign(2.1, 0.7, (c, W, H)=>{ for(let i=0;i<14;i++) for(let j=0;j<2;j++){ c.fillStyle=(i+j)%2 ? "#d8d4c8" : "#1a1a1a"; c.fillRect(i*W/14, j*H*0.12, W/14, H*0.12); }
      c.fillStyle="#b8281e"; c.fillRect(0, H*0.24, W, H*0.76); say(c, "GO-KARTS", W/2, H*0.55, W*0.7, H*0.42, "#e8d8a0"); say(c, "THE PIT IS THIS WAY", W/2, H*0.86, W*0.6, H*0.12, "#e8d8a0", "700", "Arial"); },
      x, g+2.4, z+0.02, 0); }

  /* ================================================================ the flood lights ================================================================ */
  { const pole=(x, z, ry, h)=>{ const g=gy(x, z); C(0.11, h, x, g+h/2, z, "#6a6a6e", 12); addCol(x-0.12, x+0.12, z-0.12, z+0.12, g-0.5, g+h);
      for(const s of [-0.45, 0.45]){ const hx=x+Math.cos(ry)*s, hz=z-Math.sin(ry)*s; B(0.5, 0.36, 0.22, hx, g+h+0.1, hz, "#3a3a3e", ry); B(0.44, 0.3, 0.012, hx+Math.sin(ry)*0.112, g+h+0.1, hz+Math.cos(ry)*0.112, "#fff0c8", ry, GLW); }
      B(1.2, 0.08, 0.08, x, g+h-0.12, z, "#6a6a6e", ry);
      const Lm={x:x+Math.sin(ry)*2, y:g+h-0.5, z:z+Math.cos(ry)*2, color:0xfff0d8, intensity:0, dist:34, decay:1.1}; LAMPS.push(Lm); FP.lamps.push(Lm); };
    pole(927.0, -2099.0, 2.4, 9); pole(990.0, -2100.6, -2.4, 9); pole(991.5, -2142.0, -0.8, 9); pole(924.5, -2152.0, 0.8, 9); pole(948.0, -2124.0, 1.57, 9);
    pole(960.0, -2064.6, 3.14, 8); pole(1038.8, -2104.0, -1.2, 8); }

  /* ================================================================ the walls of the world, the bank, the trees ================================================================ */
  const BANK="THE BANK DROPS STRAIGHT INTO THE LAKE HERE";
  const W=(x0, x1, z0, z1)=>addCol(x0, x1, z0, z1, -40, 300);
  const WL=(ax, az, bx2, bz)=>{ const L=Math.hypot(bx2-ax, bz-az), n=Math.max(1, Math.ceil(L/1.5)); for(let k=0;k<n;k++){ const t0=k/n, t1=(k+1)/n, x0=ax+(bx2-ax)*t0, z0=az+(bz-az)*t0, x1=ax+(bx2-ax)*t1, z1=az+(bz-az)*t1;
    W(Math.min(x0, x1)-0.4, Math.max(x0, x1)+0.4, Math.min(z0, z1)-0.4, Math.max(z0, z1)+0.4); } };
  // round the outside of the lane's curve, then along behind the lot, up the hill's foot, across the north end, down the east side
  { const R=26, cx=F.turn.x, cz=F.turn.z; let px=cx-R, pz=cz; for(let k=1;k<=12;k++){ const a=Math.PI-k/12*Math.PI/2, x=cx+Math.cos(a)*R, z=cz-Math.sin(a)*R; WL(px, pz, x, z); px=x; pz=z; }
    // (round 63: out past Maple Cove's lane, which runs down the west side and along behind; the east side is open onto
    // the cabins, whose own walls carry on from the back corner, 14mn)
    WL(px, pz, 905, cz-R); WL(905, cz-R, 905, -2176); WL(905, -2176, 1046, -2176); }
  { const shoreX=(z)=>{ let x=990; while(x<1200 && Terrain.lakeSD(x, z)>1.5) x+=0.25; return x; };
    for(let z=-2070; z<-2050-0.01; z+=2){ const z2=Math.min(-2050, z+2), a=shoreX(z), b=shoreX(z2); W(Math.min(a, b)-0.4, Math.max(a, b)+0.4, z, z2).msg=BANK; } }
  addZone(F.road[0].x0, F.road[0].x1, F.road[0].z0, F.road[0].z1, Y-4, Y+20, "THE ROAD TO LAKESHORE FUN PARK");
  addZone(F.road[1].x0, F.road[1].x1, F.road[1].z0, F.road[1].z1, Y-4, Y+20, "THE ROAD TO LAKESHORE FUN PARK");
  addZone(F.site.x0, F.site.x1, F.site.z0, F.site.z1, Y-4, Y+24, "LAKESHORE FUN PARK");
  addZone(924, 992, -2154, -2096, Y-4, Y+20, "LAKESHORE FUN PARK · THE GO-KART TRACK");
  addZone(F.pool.x0-2.5, F.pool.x1+2.5, F.pool.z0-2.5, F.pool.z1+2.5, Y-4, Y+20, "LAKESHORE FUN PARK · THE BUMPER BOATS");
  addZone(F.cages.x0, F.cages.x1, F.cages.z0, F.cages.z1, Y-4, Y+20, "LAKESHORE FUN PARK · THE BATTING CAGES");
  if(typeof FOREST!=="undefined"){ const rq=_trng(6262);
    const tree=(sp, x, z, s)=>{ if(Terrain.lakeSD(x, z)<3.5) return; if(FOREST.plant(sp, x, z, {scale:s})===false) return; const r0=0.24*s, g=gy(x, z); addCol(x-r0, x+r0, z-r0, z+r0, g-0.5, g+6); };
    const row=(x0, z0, x1, z1, nx, nz)=>{ const L=Math.hypot(x1-x0, z1-z0), n=Math.max(1, Math.round(L/6.4));
      for(let k=0;k<=n;k++) for(const [dep, sp] of [[1.8, "edge"],[6.5, null],[11.5, null],[16.5, null]]){ if(rq()<0.15) continue;
        const t=(k+rq()*0.6)/n, x=x0+(x1-x0)*t+nx*(dep+rq()*2.2), z=z0+(z1-z0)*t+nz*(dep+rq()*2.2);
        tree(sp || (rq()<0.3 ? "hemlock" : rq()<0.45 ? "pine" : "hard"), x, z, 0.85+rq()*0.4); } };
    { const R=26, cx=F.turn.x, cz=F.turn.z; for(let k=0;k<=8;k++){ const a=Math.PI-k/8*Math.PI/2; for(const dep of [2.2, 7.5, 13]){ if(rq()<0.2) continue; tree(rq()<0.4 ? "hemlock" : "hard", cx+Math.cos(a)*(R+dep), cz-Math.sin(a)*(R+dep), 0.85+rq()*0.35); } } }
    row(898, F.turn.z-26, 905, F.turn.z-26, 0, -1); row(905, F.turn.z-26, 905, -2176, -1, 0); row(905, -2176, 1046, -2176, 0, -1);
    // shade over the picnic lawn and by the cages' benches; a few by the lot
    for(const [x, z] of [[995.0, -2067.4],[1010.5, -2066.8],[1025.0, -2067.6],[1040.5, -2084.0],[1048.6, -2124.0],[1048.6, -2140.0],[992.0, -2156.0],[1016.0, -2156.4],[920.5, -2080.0],[920.5, -2100.0]]) tree(rq()<0.6 ? "lawn" : "edge", x, z, 0.9+rq()*0.25);
    for(const [x, z] of [[963.6, -2079.2],[963.6, -2089.6],[984.5, -2078.4]]) FOREST.plant("shrub", x, z, {scale:0.85, solid:false}); }

  /* ================================================================ the people ================================================================ */
  if(typeof crowdGroup==="function"){ const G=crowdGroup("lakeshore fun park", 990, -2100, 120), rr=_trng(6363);
    const L=(o)=>Object.assign({h:1.0, skin:SKINS[(rr()*5)|0], hair:HAIRS[(rr()*6)|0], shirt:"#5a5a5a", pants:"#2a2e3a", shoes:"#2a2a2a"}, o);
    const IN={x0:X0+WT, x1:X1-WT};
    // the clubhouse: at the hatch, and a kid choosing at the prize shelf
    crowdAdd(G, {look:L({shirt:"#b8281e", cap:"#b8281e", female:true, long:true, hairStyle:"pony"}), x:IN.x1-1.05, z:-2086.4, y:FL, yaw:-Math.PI/2, mode:"stand", sway:0.4});
    crowdAdd(G, {look:L({shirt:"#2a8a4a", shorts:true, h:0.72}), x:(IN.x0+IN.x1)/2+1.6, z:Z1-WT-1.05, y:FL, yaw:0, mode:"stand", sway:0.6});
    // at the hatch outside, a dad with a tray
    crowdAdd(G, {look:L({shirt:"#3a5a7a", shorts:true, cap:"#2a2a2e"}), x:X1+0.75, z:-2085.2, y:Y, yaw:Math.PI/2, mode:"stand", sway:0.4, held:"cup"});
    // the pit's starter, and two watching the karts at the wall
    crowdAdd(G, {look:L({shirt:"#d8a82a", cap:"#1a1a1a", beard:"#4a3020", beardStyle:"short"}), x:AP.x1-2.2, z:-2092.2, y:Y, yaw:Math.PI, mode:"stand", sway:0.5});
    crowdAdd(G, {look:L({shirt:"#7a3a8a", shorts:true, h:0.78}), x:978.5, z:-2098.7, y:Y, yaw:Math.PI, mode:"stand", sway:0.5});
    crowdAdd(G, {look:L({shirt:"#5a6a3a", female:true, long:true}), x:979.2, z:-2099.2, y:Y, yaw:Math.PI+0.2, mode:"stand", sway:0.4, held:"cup", drink:true});
    // the boats' attendant at the gate, a mother at the fence
    crowdAdd(G, {look:L({shirt:"#2a6a8a", cap:"#d8c890", female:true, hairStyle:"pony", long:true}), x:1015.4, z:-2077.9, y:Y+0.08, yaw:Math.PI, mode:"stand", sway:0.4});   // (round 67: on the deck, not on its edge 10 cm down)
    crowdAdd(G, {look:L({shirt:"#c8784a", female:true, long:true, hairStyle:"bun"}), x:1000.0, z:-2077.0, y:Y, yaw:Math.PI, mode:"stand", sway:0.4, job:"phone"});
    // by the cages: one waiting on a bench, a dad watching through the net
    crowdAdd(G, {look:L({shirt:"#2a4a8a", shorts:true, h:0.8, cap:"#2a4a8a"}), x:1006.6, z:-2106.2, y:WKY, yaw:Math.PI, mode:"sit", sitY:0.515, sway:0.3});
    crowdAdd(G, {look:L({shirt:"#6a6a62", cap:"#b8281e", beard:"#6b4a2b"}), x:1011.2, z:-2109.0, y:Y, yaw:Math.PI, mode:"stand", sway:0.4});
    // a family at the picnic tables, eating
    const eat=[0, 1, 5, 9, 12, 14];
    eat.forEach((k, j)=>{ const s=PICNICS[k]; if(!s) return; const kid=j%3===2, side=s.yaw===0 ? -1 : 1, pz=s.z+side*0.4;
      // a paper plate: a hot dog in its bun, or a slice
      C(0.12, 0.008, s.x, Y+0.77, pz, "#d8d0bc", 18);
      if(j%2){ ent(new T.CylinderGeometry(0.024, 0.024, 0.15, 10), s.x, Y+0.79, pz, "#c8945a", 0, 0, Math.PI/2); ent(new T.CylinderGeometry(0.014, 0.014, 0.17, 8), s.x, Y+0.80, pz, "#9a4a32", 0, 0, Math.PI/2); }
      else { const sh=new T.Shape(); sh.moveTo(0, -0.08); sh.lineTo(0.06, 0.06); sh.lineTo(-0.06, 0.06); sh.lineTo(0, -0.08); const g2=new T.ExtrudeGeometry(sh, {depth:0.01, bevelEnabled:false}); g2.rotateX(-Math.PI/2); ent(g2, s.x, Y+0.776, pz, "#d8a040"); }
      C(0.03, 0.11, s.x+0.18, Y+0.825, pz, ["#b8281e","#2a5ab8","#d8a82a"][j%3], 10);
      crowdAdd(G, {look:L({shirt:["#b8281e","#2a6a8a","#d8a82a","#5a8a3a","#8a3a6a","#3a3a5a"][j], shorts:true, h:kid ? 0.74 : 1.0, female:j%2===1, long:j%2===1}),
        x:s.x, z:s.z, y:Y, yaw:s.yaw+Math.PI, mode:"sit", sitY:0.505, held:"fork", job:"eat", plate:{x:s.x, y:Y+0.78, z:pz}, sway:0.12}); });
    // (round 62) the Dipper: the girl at the window, two waiting, one on the bench with a cup of it
    { const D=FP.dipper; crowdAdd(G, {look:L({shirt:"#8a3e4a", cap:"#d8c0c8", female:true, long:true, hairStyle:"pony"}), x:D.x+1.2, z:D.z, y:Y, yaw:-Math.PI/2, mode:"stand", sway:0.4, inside:true});
      crowdAdd(G, {look:L({shirt:"#2a6a8a", shorts:true}), x:D.x-0.25, z:D.z+0.3, y:Y, yaw:Math.PI/2, mode:"stand", sway:0.4});
      crowdAdd(G, {look:L({shirt:"#d8a82a", shorts:true, h:0.72}), x:D.x-0.35, z:D.z-0.45, y:Y, yaw:Math.PI/2+0.3, mode:"stand", sway:0.6});
      crowdAdd(G, {look:L({shirt:"#5a8a3a", female:true, long:true, hairStyle:"bun"}), x:1036.4, z:-2105.6, y:WKY, yaw:Math.PI/2, mode:"sit", sitY:0.515, held:"cup", drink:true, sway:0.2}); }
    // the playground: a mother on the bench watching, a kid at the sandbox, two at the swings, one at the slide's ladder
    { const PG=Y+0.035; crowdAdd(G, {look:L({shirt:"#c86a8a", female:true, long:true}), x:1005.45, z:-2138.2, y:WKY, yaw:Math.PI, mode:"sit", sitY:0.515, sway:0.2, job:"phone"});
      crowdAdd(G, {look:L({shirt:"#2a8ad8", shorts:true, h:0.62}), x:996.8, z:-2142.75, y:PG, yaw:0, mode:"stand", sway:0.5});
      crowdAdd(G, {look:L({shirt:"#b8281e", shorts:true, h:0.7}), x:999.0, z:-2144.9, y:PG, yaw:Math.PI, mode:"stand", sway:0.7});
      crowdAdd(G, {look:L({shirt:"#7a3a8a", shorts:true, h:0.74, female:true, long:true, hairStyle:"pony"}), x:1000.6, z:-2144.9, y:PG, yaw:Math.PI+0.3, mode:"stand", sway:0.7});
      crowdAdd(G, {look:L({shirt:"#d8682a", shorts:true, h:0.68}), x:1007.5, z:-2149.0, y:PG, yaw:0, mode:"stand", sway:0.6}); }
    // the mini golf: a father and his boy waiting by the fourth hole's tee, a couple off the first (on the paving: never on a green you putt on)
    { const H4=FP.golf.holes[3], H1=FP.golf.holes[0];
      crowdAdd(G, {look:L({shirt:"#3a5a7a", cap:"#2a2a2e", beard:"#4a3020", beardStyle:"short"}), x:1042.95, z:H4.tee[1]+0.3, y:Y+0.02, yaw:-Math.PI/2, mode:"stand", sway:0.4});
      crowdAdd(G, {look:L({shirt:"#d8a82a", shorts:true, h:0.72}), x:1043.55, z:H4.tee[1]-0.5, y:Y+0.02, yaw:-Math.PI/2-0.3, mode:"stand", sway:0.6});
      crowdAdd(G, {look:L({shirt:"#8a5a3a", female:true, long:true}), x:H1.cup[0]+1.95, z:H1.cup[1]-0.3, y:Y+0.02, yaw:-Math.PI/2+0.4, mode:"stand", sway:0.4});
      crowdAdd(G, {look:L({shirt:"#4a6a3a"}), x:H1.cup[0]+2.6, z:H1.cup[1]+0.3, y:Y+0.02, yaw:-Math.PI/2-0.3, mode:"stand", sway:0.4}); }
    // (round 67: whoever stands about the park on the walks stands on them as drawn, not at the park's level under them)
    for(const pp of G.people) if(pp.mode==="stand" && !pp.inside && pp.y>=Y-1e-6 && pp.y<Y+0.03){ const sy=standY(pp.x, pp.z, 0.3); if(sy>pp.y && sy<Y+0.3){ pp.y=sy; pp.P.g.position.y=sy; } }
    FP.crowd=G; }

  /* ================================================================ the ways round it, for tools/walk.js ================================================================ */
  FP.routes={
    "fun park: up the lane past the restaurant and round to the lot":[[880, -2008],[880, -2030],[882, -2050],[890, -2058],[900, -2062],[920, -2062],[935, -2070],[950, -2078]],
    "fun park: from the lot into the clubhouse and up to the hatch":[[958, -2084],[963, -2086.1],[965.0, -2086.1],[966.1, -2086.1],[967.4, -2086.1],[970.0, -2086.1],[979.6, -2086.0]],
    "fun park: round the clubhouse's tables and the prize shelf":[[967.4, -2086.1],[968.0, -2088.4],[972.0, -2088.4],[973.0, -2084.6],[968.6, -2084.6]],
    "fun park: from the lot to the pit and along the walk to the cages":[[958, -2084],[958, -2090],[960, -2095],[970, -2096],[985, -2096],[988, -2103],[995, -2104.5],[1015, -2104.5]],
    "fun park: along the pool's fence to its gate (a chain the attendant minds: E takes the boats)":[[995.0, -2074.5],[1013.25, -2074.5],[1013.25, -2076.6],[1013.25, -2074.5],[1030.0, -2074.5]],
    "fun park: from the hatch to the picnic tables":[[986.2, -2085],[986.2, -2076],[996.0, -2075.6],[1010.0, -2073.0],[1018.0, -2073.0]]};
  for(const c of FP.cages) FP.routes["fun park: into cage "+(c.i+1)+" to the plate"]=[[c.door.x, c.z1+2.6],[c.door.x, c.z1+0.6],[c.door.x, c.z1-0.6],[c.bat.x+0.1, c.plate.z+0.6]];
  FP.routes["fun park: down the walk to the Dipper"]=[[1015.0, -2104.5],[1030.0, -2106.0],[1038.5, -2108.6]];
  FP.routes["fun park: to the mini golf's board"]=[[1015.0, -2106.0],[1021.0, -2106.0],[1021.0, -2111.6]];
  FP.routes["fun park: down the path to the playground"]=[[1015.0, -2104.5],[1015.8, -2111.0],[1015.8, -2138.2],[1009.0, -2138.2],[1009.0, -2143.0],[1004.5, -2143.0]];
}
/* the water drifts, the flood lights come on after dark */
function updateFunPark(dt, dark){
  if(!FUNPARK.water) return;
  const t=performance.now()*0.001; FUNPARK.flow.set(t*0.009, t*0.005, -t*0.007, t*0.004);
  for(const L of FUNPARK.lamps) L.intensity=(L.dist>20 ? 1.3 : 0.9)*smoothstep(0.3, 0.6, dark);
}
