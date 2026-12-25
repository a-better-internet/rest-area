/* REST AREA · 14mm-tunnel.js
   Lake Street on east past the town's old end (round 61). The barricade at x 1470 is gone: the road runs on through a
   cut in the hillside, under a ridge in the Lake Ridge Tunnel, and out into a clearing graded level with the road and
   kept for building on later, where it ends at a turnaround.

   Everything is set out by EAST.tun (04): the bore from p0 to p1 along US 6N's centre line, its half width hw (two lanes,
   shoulders and a raised walk each side), its clear height H, the roof slab's top; the ridge 04 brings up over it, the
   cuts down to the road at each portal (appW, appE), the clearing (clear) and where the road ends (xr). 08b lays the road
   on through it, 14n opens Lake Street's east wall across the road's clearing, and RING_TUN (04) is the 4 m ground,
   holed at each portal under the headwall.

   Under the ridge the bore's VOID is the floor (never a paved rect: the hill over it would be the road). Its middle is
   dark by its own depth (03's TUN_U), lit by its lamps day and night; near the portals the daylight comes in. The world's walls go round the outside of the
   whole of it (box), and the ridge and the woods round the clearing are planted with real trees. */
const TUNNEL={routes:{}, lamps:[]};
(function(){
  const U=EAST.tun, Y=EDIN.y, Z=EDIN.z, P0=U.p0, P1=U.p1, HW=U.hw, H=U.H, RT=Y+H, TOP=U.top, BOX=U.box;
  const CON="#9e9a90", CONd="#8a867c", TILE="#c2baa2", MET="#5a5e62";
  const W=(x0, x1, z0, z1)=>addCol(x0, x1, z0, z1, -40, 300);
  const say=(c, t, cx, cy, w, h, col, weight, family)=>{ c.fillStyle=col; fitText(c, t, w, h, cx, cy, weight||"700", family); };
  const sizeAll=(c, Ls, maxW, size, weight, family)=>{ let sz=Math.min(size, c.canvas.height*0.62);
    for(const t of Ls){ for(;;){ c.font=weight+" "+sz+"px "+family; if(c.measureText(t).width<=Math.min(maxW, c.canvas.width*0.84) || sz<=7) break; sz-=1; } }
    return sz; };

  /* ---- the portals: a headwall over each hole in the ground, the opening through it, a coping, the name ---- */
  const nameTex=signTex(512, 96, (c, w, h)=>{ c.fillStyle="#6e6a60"; c.fillRect(0, 0, w, h); c.strokeStyle="#4a463e"; c.lineWidth=6; c.strokeRect(8, 8, w-16, h-16);
    c.fillStyle="#d4ccb4"; fitHwy(c, "LAKE RIDGE TUNNEL  ·  1938", w*0.80, h*0.46, w/2, h/2); });
  for(const [xf, s] of [[P0-4, -1], [P1+4, 1]]){                 // (xf: the outer face; s: which way it faces)
    const xa=Math.min(xf, xf-s*4), xb=Math.max(xf, xf-s*4), cx=(xa+xb)/2, top=Y+9.9;
    // the two sides, full height, and the lintel over the opening a centimetre back and a centimetre lower, so no face of
    // it lies in one of theirs
    for(const [z0, z1] of [[Z-12, Z-HW], [Z+HW, Z+12]]) bx("concrete", 4, top-(Y-1), z1-z0, cx, (top+Y-1)/2, (z0+z1)/2, 0.5, 0, CON);
    bx("concrete", 3.99, top-0.01-RT, 2*HW+0.04, cx-s*0.005, (top-0.01+RT)/2, Z, 0.5, 0, CON);
    // the coping, proud all round; a band of darker stone over the opening (the voussoirs' line)
    bx("concrete", 4.4, 0.3, 24.4, cx, top+0.15, Z, 0.5, 0, CONd);
    bx("concrete", 0.12, 0.5, 2*HW+1.2, xf+s*0.06, RT+0.25, Z, 0.5, 0, CONd);
    for(const sz of [-1, 1]) bx("concrete", 0.1, H+0.05, 0.6, xf+s*0.05, (Y-0.05+RT)/2, Z+sz*(HW+0.3), 0.5, 0, CONd);     // (the jambs stop under the band, and stand less proud)
    // the name, cast in a panel over the opening
    bx("concrete", 0.08, 0.95, 5.2, xf+s*0.04, RT+1.6, Z, 0.5, 0, CONd);
    signPanel(5.0, 0.9, nameTex, xf+s*0.095, RT+1.6, Z, s<0 ? -Math.PI/2 : Math.PI/2);
    addCol(xa, xb, Z-12, Z-HW, Y-1, top+0.3); addCol(xa, xb, Z+HW, Z+12, Y-1, top+0.3); addCol(xa, xb, Z-HW, Z+HW, RT, top+0.3); }

  /* ---- the bore: walls, the roof slab, the walks, the tiles, the lights ---- */
  const X0=P0, X1=P1, L=X1-X0, CX=(X0+X1)/2;
  for(const sz of [-1, 1]){
    bx("concrete", L, RT+0.05-(Y-0.3), 0.5, CX, (RT+0.05+Y-0.3)/2, Z+sz*(HW+0.25), 0.5, 0, CON);
    // a tiled band along each wall, sunk into it so its face stands 3 cm proud
    bx("ytile", L-0.6, 2.6, 0.08, CX, Y+0.2+1.3+0.04, Z+sz*(HW+0.01), 0.5, 0, TILE);
    // the raised walk and its kerb (sunk into the wall, and over the road's edge)
    // (round 66: 6 mm past each headwall's face, not in its plane)
    bx("concrete", L+8.012, 0.3, 1.07, CX, Y+0.05, Z+sz*(HW-0.525+0.02), 0.5, 0, "#8e8a80");
    addFlat(X0-4, X1+4, sz<0 ? Z-HW : Z+HW-1.05, sz<0 ? Z-HW+1.05 : Z+HW, Y+0.2);
    addCol(X0, X1, sz<0 ? Z-HW-0.6 : Z+HW, sz<0 ? Z-HW : Z+HW+0.6, Y-1, TOP);
    // the lights: a fitting every six metres high on each wall, its lens glowing
    for(let x=X0+3; x<X1-1; x+=6){ bx("metal", 1.3, 0.18, 0.2, x, RT-0.42, Z+sz*(HW-0.08), 0.5, 0, MET);
      push("ec_white", boxGeo(1.12, 0.1, 0.02), x, RT-0.42, Z+sz*(HW-0.19), 0, "#e8eee6"); }
    // the emergency phone niches and the reflectors along the kerb
    for(const x of [X0+36, X0+72]){ bx("metal", 0.5, 0.8, 0.06, x, Y+1.5, Z+sz*(HW-0.02), 0.5, 0, "#2a5a3a");
      push("ec_white", boxGeo(0.28, 0.12, 0.02), x, Y+1.82, Z+sz*(HW-0.06), 0, "#e8eee6"); }
    for(let x=X0+2; x<X1; x+=8) push("ec_amber", boxGeo(0.12, 0.05, 0.02), x, Y+0.12, Z+sz*(HW-1.05), 0, "#f0a040"); }
  bx("concrete", L, TOP-RT, 2*HW+1.4, CX, (TOP+RT)/2, Z, 0.5, 0, "#8a8680");
  // the ventilation fans hung from the roof, a pair a third of the way in from each end
  for(const x of [X0+L/3, X1-L/3]) for(const sz of [-1, 1]){ const g=new T.CylinderGeometry(0.55, 0.55, 3.2, 18); g.rotateZ(Math.PI/2);
    push("metal", g, x, RT-0.75, Z+sz*2.6, 0, "#6a6e70"); bx("metal", 0.12, 0.2, 0.12, x-1, RT-0.1, Z+sz*2.6, 0.5, 0, MET); bx("metal", 0.12, 0.2, 0.12, x+1, RT-0.1, Z+sz*2.6, 0.5, 0, MET); }
  // you stand on its floor, not on the hill: the VOID from portal face to portal face
  addVoid(X0-4, X1+4, Z-HW, Z+HW, Y-1, RT-0.2, Y+PAVE_T);
  addZone(BOX.x0, BOX.x1, BOX.z0, BOX.z1, Y-4, Y+60, "LAKE RIDGE");             // (the general one first: zoneAt names the last that holds you)
  addZone(X0-4, X1+4, Z-HW, Z+HW, Y-1, RT, "THE LAKE RIDGE TUNNEL", true, true);
  // (round 63) it is open at both ends, so it is not BURIED: that turned the whole world's light down the moment you
  // crossed a line in it. The bore's own surfaces take less of the day the deeper in they are (03's TUN_U), all of it at
  // the portal's face and a twentieth of it fourteen metres in, so it reads dark from outside and stays dark as you go
  // in; its lamps burn day and night like a room's tubes, and nothing about the light changes with where you stand
  TUN_U.x=X0; TUN_U.y=X1; TUN_U.z=Z; TUN_U.w=HW+0.7; TUN_V.x=Y-1.2; TUN_V.y=RT+0.3; TUN_V.z=0.05; TUN_V.w=14;
  for(let x=X0+9; x<X1-6; x+=15){ const o={x:x, y:RT-0.7, z:Z, color:0xf4f0e0, intensity:0.85, dist:14, decay:1.4, indoor:true}; LAMPS.push(o); TUNNEL.lamps.push(o); }

  /* ---- the approaches: the signs ---- */
  const tsign=(w, h, draw, x, z, ry, y0)=>{ const t=signTex(Math.round(w*200), Math.round(h*200), draw), fx=Math.sin(ry), fz=Math.cos(ry);
    signPanel(w, h, t, x+fx*0.02, y0, z+fz*0.02, ry); bx("metal", w+0.04, h+0.04, 0.03, x-fx*0.015, y0, z-fz*0.015, 0.5, ry, "#a3a8aa");
    for(const o of (w>1.2 ? [-w*0.3, w*0.3] : [0])){ const px=x-fx*0.07+Math.cos(ry)*o, pz=z-fz*0.07-Math.sin(ry)*o;          // (the posts behind the board)
      bx("metal", 0.08, y0+h/2-Y+0.1, 0.08, px, (y0+h/2+Y)/2+0.05, pz, 0.5, ry, "#a3a8aa"); addCol(px-0.05, px+0.05, pz-0.05, pz+0.05, Y-0.5, y0+h/2); } };
  const yellow=(txt)=>(c, w, h)=>{ c.fillStyle="#d8b828"; c.fillRect(0, 0, w, h); c.strokeStyle="#1a1a1a"; c.lineWidth=h*0.05; c.strokeRect(h*0.06, h*0.06, w-h*0.12, h*0.88);
    const s=sizeAll(c, txt, w*0.78, h*0.62/txt.length, "800", "Arial"); txt.forEach((t, k)=>say(c, t, w/2, h*(0.5+(k-(txt.length-1)/2)*0.64/txt.length), w*0.78, s, "#1a1a1a", "800", "Arial")); };
  // westbound and eastbound, on the right-hand side, a little before each portal (the board facing the way you come)
  tsign(1.6, 1.0, yellow(["TUNNEL", "LIGHTS ON"]), P0-30, Z+HW+2.2, -Math.PI/2, Y+2.1);
  tsign(1.6, 1.0, yellow(["TUNNEL", "LIGHTS ON"]), P1+26, Z-HW-2.2, Math.PI/2, Y+2.1);
  tsign(1.2, 0.8, yellow(["NO", "PASSING"]), P0-14, Z+HW+2.2, -Math.PI/2, Y+2.0);
  // the road ends at the turnaround: a dead-end board past it, and the township's sign at the clearing's edge
  tsign(1.2, 0.8, yellow(["DEAD", "END"]), U.xr+31, Z, -Math.PI/2, Y+1.9);
  { const T2=["LAKE RIDGE", "PARCELS FOR BUILDING", "EDINBORO TOWNSHIP"];
    tsign(2.4, 1.3, (c, w, h)=>{ c.fillStyle="#2e4a36"; c.fillRect(0, 0, w, h); c.strokeStyle="#c8bc98"; c.lineWidth=h*0.03; c.strokeRect(h*0.05, h*0.05, w-h*0.1, h*0.9);
      say(c, T2[0], w/2, h*0.3, w*0.78, h*0.22, "#d4c8a4", "800", "Georgia"); const s=sizeAll(c, T2.slice(1), w*0.78, h*0.13, "600", "Arial");
      say(c, T2[1], w/2, h*0.58, w*0.78, s, "#d4c8a4", "600", "Arial"); say(c, T2[2], w/2, h*0.76, w*0.78, s, "#d4c8a4", "600", "Arial"); }, 1852, Z-HW-6, 0, Y+1.6); }
  // the turnaround: one round of paving over the road's end
  push("asphalt", sdPaveGeo(SD_ellipse(U.xr+12, Z, 14, 14), U.xr-4, U.xr+28, Z-16, Z+16, 0.25, 4), 0, Y+PAVE_T+0.02, 0, 0, "#7a7a78"); walkOn("asphalt");     // (to its round edge: 06)
  addPaveRect(U.xr, U.xr+24, Z-12, Z+12, Y+0.02);      // (round 67: at the turnaround's drawn top)
  // survey stakes, their tops flagged, round where the first lots will go
  for(const [x, z] of [[1856, -1236],[1776, -1168],[1816, -1168],[1856, -1168]]){      // (the north side west of 1840 is the library's, 14mo)
    bx("wood", 0.05, 0.9, 0.05, x, Y+0.4, z, 0.5, 0, "#a88a5a"); bx("wood", 0.07, 0.12, 0.012, x+0.04, Y+0.78, z, 0.5, 0, "#e86a2a"); }
  addZone(U.clear.x0, U.clear.x1, U.clear.z0, U.clear.z1, Y-2, Y+20, "THE CLEARING PAST THE TUNNEL");

  /* ---- the world's walls round the outside, and the woods ---- */
  W(BOX.x0, BOX.x1, BOX.z0-0.4, BOX.z0+0.4); W(BOX.x0, BOX.x1, BOX.z1-0.4, BOX.z1+0.4); W(BOX.x1-0.4, BOX.x1+0.4, BOX.z0, BOX.z1);
  { const q=_trng(6161061), gy=(x, z)=>Terrain.groundAt(x, z);
    const tree=(sp, x, z, s)=>{ if(Terrain.lakeSD(x, z)<3.5) return; if(FOREST.plant(sp, x, z, {scale:s})===false) return; const r0=0.24*s, g=gy(x, z); addCol(x-r0, x+r0, z-r0, z+r0, g-0.5, g+6); };
    for(let x=BOX.x0+15; x<BOX.x1-2; x+=6.2) for(let z=BOX.z0+3; z<BOX.z1-2; z+=6.2){
      const tx=x+(q()-0.5)*3.6, tz=z+(q()-0.5)*3.6;
      if(Terrain.clearDist(tx, tz)<3) continue;
      if(tx<BOX.x0+14 && Math.abs(tz-Z)>12) continue;                                                  // (14n's rows at the street's end stand there)
      if(Math.abs(tz-Z)<16 && (Math.abs(tx-(P0-2))<9 || Math.abs(tx-(P1+2))<9)) continue;            // (clear of the headwalls)
      if(Math.abs(tz-Z)<10 && (tx<P0 || tx>P1)) continue;                                              // (and of the road in its cuts)
      const r=q(), cd=Terrain.clearDist(tx, tz);
      tree(cd<9 ? "edge" : r<0.3 ? "hemlock" : r<0.5 ? "pine" : "hard", tx, tz, 0.85+q()*0.4); } }

  /* ---- the routes the walker takes ---- */
  TUNNEL.routes["lake ridge: lake street through the tunnel to the turnaround"]=[[1452, Z+2], [1500, Z+2], [1580, Z+2], [P0-2, Z+2], [CX, Z+2], [P1+2, Z+2], [U.xr, Z+2], [U.xr+12, Z+8]];
  TUNNEL.routes["lake ridge: the walk along the bore"]=[[P0-6, Z-3], [P0-2, Z-HW+0.55], [CX, Z-HW+0.55], [P1+2, Z-HW+0.55], [P1+6, Z-3]];
  TUNNEL.routes["lake ridge: round the clearing"]=[[1762, -1200], [1840, -1200], [1840, -1236], [1870, -1236], [1870, -1168], [1762, -1168], [1762, -1200]];
})();
