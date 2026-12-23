/* REST AREA · 14s4-hotelsub.js
   Elk Creek substation (round 64): the utility's small yard in a clearing in the woods behind Elk Creek Suites, where the
   line in from the east through its cut comes down to the feeders that serve the hotel and the exit. A gravel lane runs
   out to it from the back of the hotel's pad (HOTEL.lane, 04), the yard is HOTEL.sub, the line's cut HOTEL.cut; 04
   grades them level with the pad and keeps the woods off them, 07 holds the canopy low and walls round the outside.

   On crushed stone inside a chain-link fence with the wire on top, the gate on the west side facing the lane (E opens
   it): the dead-end frame at the east end where the line comes in, the air-break switch, the fuses, the transformer
   in its oil curb with its radiators and fans, the low-side frame and bus, two feeder breakers and the risers going
   down into the ground. A light on a pole over the gate, its danger signs and the utility's own. It hums (HUM_POS). */
const HOTEL_SUB={};
(function(){
  if(typeof HOTEL==="undefined" || !HOTEL.sub) return;
  const Y=HOTEL.y, S=HOTEL.sub, ME=[];
  const ent=(geo, x, y, z, c, rx, ry, rz)=>ME.push({geo:geo, matrix:new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx||0, ry||0, rz||0, "YXZ")), V3(1,1,1)), color:new T.Color(c)});
  const B=(w, h, d, x, y, z, c, ry)=>ent(boxGeo(w, h, d), x, y, z, c, 0, ry||0, 0);
  const C=(rad, h, x, y, z, c, seg, rx, ry, rz)=>ent(new T.CylinderGeometry(rad, rad, h, seg||12), x, y, z, c, rx, ry, rz);
  const tubeE=(a, b, rad, c)=>{ const d=new T.Vector3().subVectors(b, a), L=d.length();
    ME.push({geo:new T.CylinderGeometry(rad, rad, L, 8), matrix:new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(V3(0,1,0), d.normalize()), V3(1,1,1)), color:new T.Color(c)}); };
  const wire=(A, Bp, sag, rad, n)=>{ let p=A; const N=n||6;
    for(let k=1;k<=N;k++){ const t=k/N, qq=V3(lerp(A.x, Bp.x, t), lerp(A.y, Bp.y, t)-Math.sin(t*Math.PI)*sag, lerp(A.z, Bp.z, t)); tubeE(p, qq, rad||0.014, "#3a3c3e"); p=qq; } };
  const say=(c, s, cx, cy, w, h, col, weight)=>{ c.fillStyle=col; fitText(c, s, w, h, cx, cy, weight||"800", "Arial"); };
  const GAL="#a7adb0", POR="#6e4a32", GRY="#8f9a9c", DK="#2a2a2c";
  const post=(x, y, z, h, rd)=>{ const R=rd||0.11, n=Math.max(3, Math.round(h/0.11));
    C(R*0.5, h, x, y+h/2, z, POR, 10); for(let k=0;k<n;k++) C(R, 0.035, x, y+0.07+k*(h-0.14)/(n-1), z, POR, 12);
    C(R*0.8, 0.07, x, y+h+0.03, z, "#8a8d90", 10); C(R*0.8, 0.06, x, y+0.03, z, "#8a8d90", 10); };
  const col=(x, z, h)=>{ C(0.18, h, x, Y+h/2, z, GAL, 14); C(0.32, 0.30, x, Y+0.12, z, "#a8a49a", 14); addCol(x-0.22, x+0.22, z-0.22, z+0.22, Y-0.5, Y+h); };
  const F={x0:S.x0+2, x1:S.x1-2, z0:S.z0+2, z1:S.z1-2}, GZ=(HOTEL.lane.z0+HOTEL.lane.z1)/2, GW=1.47, ZC=(F.z0+F.z1)/2;
  const PH=[ZC-2.2, ZC, ZC+2.2];

  /* ---- the stone, the lane, the fence and the gate ---- */
  { const pl=(x0, x1, z0, z1, y, c)=>{ const g=new T.PlaneGeometry(x1-x0, z1-z0), U=g.attributes.uv;
      for(let k=0;k<U.count;k++) U.setXY(k, (x0+U.getX(k)*(x1-x0))*0.5, (z0+U.getY(k)*(z1-z0))*0.5);
      push("gravelbed", g, (x0+x1)/2, y, (z0+z1)/2, 0, c, -Math.PI/2, 0); };
    pl(F.x0-1.5, F.x1+1.5, F.z0-1.5, F.z1+1.5, Y+0.034, "#b2aea4");
    pl(HOTEL.lane.x0, F.x0-1.5+0.02, HOTEL.lane.z0, HOTEL.lane.z1, Y+0.032, "#a29d92"); }
  addZone(S.x0, S.x1, S.z0, S.z1, Y-2, Y+14, "ELK CREEK SUBSTATION");
  const FH=2.1;
  const fenceRun=(x0, z0, x1, z1)=>{ const L=Math.hypot(x1-x0, z1-z0), n=Math.max(1, Math.round(L/3)), ry=Math.atan2(x1-x0, z1-z0);
    const dx=(x1-x0)/L, dz=(z1-z0)/L, ox=dz, oz=-dx;
    for(let k=0;k<n;k++){ const px=x0+(x1-x0)*k/n, pz=z0+(z1-z0)*k/n, corner=k===0;
      cyl("metal", corner ? 0.05 : 0.035, corner ? 0.05 : 0.035, FH+0.4, 8, px, Y+FH/2-0.15, pz, GAL);
      push("metal", boxGeo(0.04, 0.04, 0.55, 0), px+ox*0.18, Y+FH+0.18, pz+oz*0.18, ry+Math.PI/2, GAL, 0.78, 0); }
    push("chainlink", planeGeo(L, FH-0.05, 3.2), (x0+x1)/2, Y+(FH-0.05)/2+0.03, (z0+z1)/2, ry+Math.PI/2, "#ffffff");
    tube("metal", V3(x0, Y+FH, z0), V3(x1, Y+FH, z1), 0.024, 8, GAL);
    for(let s=0;s<3;s++){ const h=Y+FH+0.12+s*0.14, o=0.10+s*0.13; tube("paintm", V3(x0+ox*o, h, z0+oz*o), V3(x1+ox*o, h, z1+oz*o), 0.006, 4, "#5c6062"); }
    addCol(Math.min(x0, x1)-0.06, Math.max(x0, x1)+0.06, Math.min(z0, z1)-0.06, Math.max(z0, z1)+0.06, Y-0.5, Y+FH+0.5); };
  // clockwise from above, so the arms lean out; the west side is two runs either side of the gate
  fenceRun(F.x0, F.z0, F.x1, F.z0); fenceRun(F.x1, F.z0, F.x1, F.z1); fenceRun(F.x1, F.z1, F.x0, F.z1);
  fenceRun(F.x0, F.z1, F.x0, GZ+GW); fenceRun(F.x0, GZ-GW, F.x0, F.z0);
  for(const z of [GZ-GW, GZ+GW]) cyl("metal", 0.06, 0.06, FH+0.5, 10, F.x0, Y+FH/2, z, GAL);
  makeDoor(XF(F.x0, GZ+GW-0.02, Math.PI/2), 0, Y+0.09, 0, "THE GATE", false, 0, "gate");
  makeDoor(XF(F.x0, GZ-GW+0.02, -Math.PI/2), 0, Y+0.09, 0, "THE GATE", true, 0, "gate");
  { const gc={x0:F.x0-0.12, x1:F.x0+0.12, z0:GZ-GW, z1:GZ+GW, y0:Y, y1:Y+2.3}; COL_DYN.push(gc);
    const gA=DOORS[DOORS.length-2], gB=DOORS[DOORS.length-1];
    for(const d of [gA, gB]){ d.manualOnly=true; d.sticky=true; d.blockCol=gc; d.blockTop=Y+2.3; }
    gA.partner=gB; gB.partner=gA; }
  // the danger signs on the fence, the utility's own by the gate (each on the fence's face, the mesh behind it)
  { const warn=signTex(360, 240, (c, W, H)=>{ c.fillStyle="#d8d4c8"; c.fillRect(0, 0, W, H);
      c.fillStyle="#c8102e"; rrect(c, W*0.06, H*0.06, W*0.88, H*0.30, 10); c.fill();
      c.fillStyle="#d8d4c8"; fitHwy(c, "DANGER", W*0.7, H*0.22, W/2, H*0.21);
      c.fillStyle="#1a1a1a"; fitHwy(c, "HIGH VOLTAGE", W*0.84, H*0.16, W/2, H*0.52);
      fitHwy(c, "KEEP OUT", W*0.6, H*0.14, W/2, H*0.74); fitText(c, "Authorized personnel only", W*0.8, H*0.08, W/2, H*0.90, "500"); });
    signPanel(0.54, 0.36, warn, F.x0-0.05, Y+1.35, GZ-GW-1.0, -Math.PI/2);
    for(const z of [F.z0+5, F.z1-5]){ signPanel(0.54, 0.36, warn, F.x1+0.05, Y+1.3, z, Math.PI/2); }
    for(const x of [F.x0+5, F.x1-5]){ signPanel(0.54, 0.36, warn, x, Y+1.3, F.z1+0.05, 0); signPanel(0.54, 0.36, warn, x, Y+1.3, F.z0-0.05, Math.PI); }
    signPanel(1.2, 0.8, signTex(480, 320, (c, W, H)=>{ c.fillStyle="#d8d4c8"; c.fillRect(0, 0, W, H); c.fillStyle="#1f4a7a"; c.fillRect(0, 0, W, H*0.36);
        say(c, "ELK CREEK SUBSTATION", W/2, H*0.18, W*0.80, H*0.17, "#d8d4c8");
        say(c, "NORTHWEST PENN ELECTRIC", W/2, H*0.50, W*0.76, H*0.12, "#1f4a7a");
        say(c, "IN AN EMERGENCY CALL", W/2, H*0.68, W*0.60, H*0.08, "#1a1a1a", "600");
        say(c, "1-800-555-0142", W/2, H*0.82, W*0.60, H*0.12, "#c8102e"); }), F.x0-0.06, Y+1.25, GZ+GW+1.6, -Math.PI/2); }

  /* ---- the line in from the east: two poles down its cut, the dead-end frame ---- */
  const DEX=F.x1-2.0, DEY=Y+8.4;
  { const poles=[F.x1+9, F.x1+27, F.x1+45].map(x=>{ const z=ZC, y=Terrain.groundAt(x, z), H=14.5;
      cyl("pole", 0.15, 0.19, H, 8, x, y+H/2-0.8, z, "#7a6248"); push("pole", boxGeo(0.12, 0.12, 5.6, 0.5), x, y+H-1.4, z, 0, "#6e5840");
      addCol(x-0.22, x+0.22, z-0.22, z+0.22, y-1, y+H);
      return PH.map(pz=>{ cyl("paintm", 0.05, 0.07, 0.28, 8, x, y+H-1.2, pz, "#8fa6a8"); return V3(x, y+H-1.04, pz); }); });
    for(let k=0;k<3;k++){ wire(poles[2][k], poles[1][k], 0.8, 0.012, 8); wire(poles[1][k], poles[0][k], 0.8, 0.012, 8); wire(poles[0][k], V3(DEX+1.4, DEY, PH[k]), 0.5, 0.012, 8); }
    // and on east past the map's edge: one more span going away
    for(let k=0;k<3;k++) wire(V3(F.x1+63, poles[2][k].y+0.2, PH[k]), poles[2][k], 0.8, 0.012, 8); }
  for(const z of [ZC-3.6, ZC+3.6]) col(DEX, z, 8.9);
  B(0.36, 0.36, 7.6, DEX, DEY+0.10, ZC, GAL);
  for(const pz of PH){ for(let k=0;k<6;k++) C(0.12, 0.03, DEX+0.30+k*0.16, DEY, pz, POR, 12, 0, 0, Math.PI/2);
    tubeE(V3(DEX+0.2, DEY, pz), V3(DEX+1.4, DEY, pz), 0.012, "#8a8d90");
    wire(V3(DEX+1.4, DEY-0.05, pz), V3(DEX-0.7, Y+5.9, pz), 0.3, 0.014, 5); }
  // the switch and the fuses on their stands
  const stand=(x, h)=>{ for(const z of [ZC-3.4, ZC+3.4]) col(x, z, h-0.03); B(0.28, 0.28, 7.2, x, Y+h-0.14, ZC, GAL); for(const pz of PH) B(1.5, 0.10, 0.20, x, Y+h+0.045, pz, GAL); };
  stand(DEX-1.2, 4.6);
  for(const pz of PH){ post(DEX-1.8, Y+4.7, pz, 1.1); post(DEX-0.6, Y+4.7, pz, 1.1); B(1.3, 0.05, 0.10, DEX-1.2, Y+5.85, pz, "#c8ccc8"); }
  B(0.30, 0.40, 0.20, DEX-1.2, Y+1.30, ZC+3.65, "#5a5d60"); tubeE(V3(DEX-1.2, Y+1.0, ZC+3.6), V3(DEX-1.2, Y+4.6, ZC+3.6), 0.03, GAL);

  /* ---- the transformer in its curb ---- */
  const TXc=(F.x0+F.x1)/2+0.5, TB=Y+0.30, TT=TB+2.6;
  { for(const [x0, x1, z0, z1] of [[TXc-3.6, TXc+3.6, ZC-3.6, ZC-3.3],[TXc-3.6, TXc+3.6, ZC+3.3, ZC+3.6],[TXc-3.6, TXc-3.3, ZC-3.3, ZC+3.3],[TXc+3.3, TXc+3.6, ZC-3.3, ZC+3.3]])
      bx("concrete", x1-x0, 0.38, z1-z0, (x0+x1)/2, Y+0.15, (z0+z1)/2, 0.5, 0, "#a8a49a");
    bx("concrete", 4.0, 0.36, 3.4, TXc, Y+0.12, ZC, 0.5, 0, "#b4b0a6");
    B(3.2, TT-TB+0.02, 2.2, TXc, (TB-0.02+TT)/2, ZC, GRY); B(3.32, 0.08, 2.32, TXc, TT+0.04, ZC, GRY);
    for(const sd of [-1, 1]){ const zf=ZC+sd*1.1;
      for(let k=0;k<4;k++){ const rx=TXc-1.2+k*0.8; for(let j=0;j<9;j++) B(0.018, 1.9, 0.7, rx-0.3+j*0.075, TB+1.25, zf+sd*0.55, "#8a9496");
        for(const y of [TB+0.25, TB+2.25]){ C(0.06, 0.66, rx, y, zf+sd*0.55, "#7e8888", 8, 0, 0, Math.PI/2); C(0.05, 0.24, rx, y, zf+sd*0.11, "#7e8888", 8, Math.PI/2); } }   // (headers across the fins, and a stub to the tank: round 67)
      C(0.38, 0.18, TXc, TB+0.05, zf+sd*0.55, DK, 18); }
    C(0.36, 2.2, TXc-0.2, TT+0.85, ZC+0.4, GRY, 18, 0, 0, Math.PI/2); for(const x of [TXc-1.0, TXc+0.6]) B(0.08, 0.55, 0.08, x, TT+0.33, ZC+0.4, GRY);
    for(const pz of PH){ const z=ZC+(pz-ZC)*0.35; C(0.13, 0.22, TXc+1.2, TT+0.16, z, GRY, 12); post(TXc+1.2, TT+0.22, z, 1.4, 0.12);
      wire(V3(DEX-1.8, Y+5.85, pz), V3(TXc+1.2, TT+1.62, z), 0.25, 0.014, 6); }
    for(const pz of PH){ const z=ZC+(pz-ZC)*0.35; C(0.1, 0.16, TXc-1.2, TT+0.12, z, GRY, 12); post(TXc-1.2, TT+0.2, z, 0.7, 0.10); }
    B(0.38, 1.1, 0.7, TXc-1.8, TB+1.3, ZC-0.6, "#87918f");
    signPanel(0.46, 0.3, signTex(276, 180, (c, W, H)=>{ c.fillStyle="#d0ccc0"; c.fillRect(0, 0, W, H); c.strokeStyle="#4a4a4a"; c.lineWidth=3; c.strokeRect(6, 6, W-12, H-12);
        say(c, "TRANSFORMER T1", W/2, H*0.28, W*0.76, H*0.16, "#1a1a1a"); say(c, "34.5 kV · 12.47 kV", W/2, H*0.52, W*0.7, H*0.13, "#1a1a1a", "700");
        say(c, "5 / 6.25 MVA", W/2, H*0.74, W*0.6, H*0.12, "#1a1a1a", "600"); }), TXc-1.62, TB+2.0, ZC+0.6, -Math.PI/2);
    addCol(TXc-3.6, TXc+3.6, ZC-3.6, ZC+3.6, Y-0.5, TT+2.0);
    if(typeof HUM_POS!=="undefined") HUM_POS.push({x:TXc, z:ZC}); HOTEL_SUB.xfmr={x:TXc, z:ZC}; }

  /* ---- the low side: a frame and its bus, two feeder breakers, the risers ---- */
  { const LX=F.x0+3.4;
    for(const z of [ZC-3.4, ZC+3.4]) col(LX, z, 5.4); B(0.24, 0.24, 7.2, LX, Y+5.3, ZC, GAL);
    for(const pz of PH){ post(LX, Y+5.42, pz, 0.6, 0.09); tubeE(V3(LX, Y+6.06, ZC-3.0), V3(LX, Y+6.06, ZC+3.0), 0.04, "#c8ccc8");
      const z=ZC+(pz-ZC)*0.35; wire(V3(TXc-1.2, TT+0.9, z), V3(LX, Y+6.06, pz), 0.3, 0.016, 5); }
    for(const [z, s] of [[ZC-1.4, -1],[ZC+1.4, 1]]){ const bx2=LX+1.6;
      B(1.1, 1.6, 0.9, bx2, Y+1.15, z+s*1.6, "#8a9496"); B(1.16, 0.08, 0.96, bx2, Y+1.99, z+s*1.6, "#7e8888");
      for(const dx of [-0.3, 0.3]) post(bx2+dx, Y+2.03, z+s*1.6, 0.8, 0.08);
      B(0.02, 0.24, 0.18, bx2-0.56, Y+1.5, z+s*1.6, "#c8102e");
      addCol(bx2-0.6, bx2+0.6, z+s*1.6-0.5, z+s*1.6+0.5, Y-0.5, Y+2.8);
      for(const dx of [-0.3, 0.3]){ wire(V3(bx2+dx, Y+2.85, z+s*1.6), V3(LX, Y+6.06, z), 0.15, 0.014, 4); }
      tubeE(V3(F.x0+0.7, Y+0.05, z+s*1.6), V3(F.x0+0.7, Y+3.4, z+s*1.6), 0.05, "#5a5d60"); wire(V3(F.x0+0.7, Y+3.4, z+s*1.6), V3(bx2-0.3, Y+2.85, z+s*1.6), 0.2, 0.014, 4); } }

  /* ---- the light over the gate, a cabinet by it ---- */
  { const lx=F.x0+0.8, lz=GZ+GW+2.4; C(0.09, 7.0, lx, Y+3.5, lz, GAL, 10); B(0.06, 0.06, 1.4, lx+0.2, Y+6.9, lz, GAL, Math.PI/2);
    B(0.5, 0.14, 0.3, lx+0.85, Y+6.85, lz, "#5a5d60"); push("lamplens", planeGeo(0.42, 0.24, 0), lx+0.85, Y+6.77, lz, 0, "#ffffff", Math.PI/2, 0); addCol(lx-0.1, lx+0.1, lz-0.1, lz+0.1, Y-0.5, Y+7);
    const L={x:lx+0.85, y:Y+6.6, z:lz, color:0xffe6c0, intensity:0, dist:16, decay:1.4}; LAMPS.push(L); HOTEL_SUB.lamp=L;
    B(0.8, 1.4, 0.5, F.x0+2.0, Y+0.7, F.z1-1.0, "#87918f"); addCol(F.x0+1.6, F.x0+2.4, F.z1-1.25, F.z1-0.75, Y-0.5, Y+1.4); }

  detailMesh(ME, new T.MeshStandardMaterial({vertexColors:true, roughness:0.6, metalness:0.25}), "elk-creek-substation", true);
  HOTEL_SUB.routes={"elk creek substation: out the lane to the gate and in": {gate:true, pts:[[26.0, GZ], [34.0, GZ], [F.x0-1.2, GZ], [F.x0+1.6, GZ], [F.x0+1.8, F.z0+1.0], [F.x1-1.0, F.z0+1.0]]}};
  HOTEL_SUB.gate={x:F.x0, z:GZ}; HOTEL_SUB.fence=F;
})();
function updateHotelSub(dark){ if(HOTEL_SUB.lamp) HOTEL_SUB.lamp.intensity=smoothstep(0.3, 0.6, dark)*1.1; }
