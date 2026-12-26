"use strict";
/* REST AREA · 14mp-lighthouse.js
   Loon Point Light (round 67, phase 12): a headland east of Maple Cove, its light and its keeper's cottage.
   Loaded as a classic script, in order, sharing one global scope with its siblings — see index.html.
   ----------------------------------------------------------------------
   04 lays the ground: EAST.point is a capsule of land from the shore out into the lake (lakeSD takes it out of the water,
   so the bed, the bank and the shore band follow it), its middle held at `y`, a low shelf a couple of metres over the water;
   the keeper's `pad` at its root, the meadow round both clear (siteDist), the woods behind real trees (planted here, the
   shell held low over them by 07). RING_COVE and EAST.ccan run on east over it.
   The tower is an 1871 cone of whitewashed brick on a granite plinth: 5.4 m across at its foot, 3.7 at the top, a spiral
   stair of cast iron round a centre post (64 risers of 20 cm, twenty to a turn) up to the watch room, the iron gallery
   round the outside at that level (its door from the watch room), a ladder through a hatch to the lantern: a ten-sided
   room of glass panes over an iron parapet, under a copper dome and its ventilator ball, the Fresnel lens on its pedestal.
   The beam is not a light: two long additive cones turned once every 12 s (a flash every 6 s), a flare card at the lens
   that brightens as a beam comes round to you, all faded by dark, the haze and the fog in their own shader. A LAMPS entry
   lights the lantern room only while you are in it. `strikeTop` is what a close stroke takes (16b's STRIKE_AT).
   The keeper's cottage is lived in: a parlour with its stove, a kitchen, a bedroom at the back, the radio on (the ball
   game). Its keeper reads in the parlour after dark and sits out on the bench by day; two anglers fish off the shelf by
   day. A short dock on the point's lee side (LAKESIDE.docks) with a skiff moored at it.
   ---------------------------------------------------------------------- */
const LIGHTHOUSE={routes:{}, radios:[], lamps:[], seats:[], t:0};
(function(){
  if(typeof EAST==="undefined" || !EAST.point) return;
  const P=EAST.point, Y0=P.y, WY=EAST.wy, TX=P.tower.x, TZ=P.tower.z, ME=[], IRON=[], TBRICK=[];
  const gy=(x, z)=>Terrain.groundAt(x, z);
  const mk=(geo, x, y, z, c, rx, ry, rz)=>({geo:geo, matrix:new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx||0, ry||0, rz||0, "YXZ")), V3(1,1,1)), color:new T.Color(c)});
  const ent=(geo, x, y, z, c, rx, ry, rz)=>ME.push(mk(geo, x, y, z, c, rx, ry, rz));
  const B=(w, h, d, x, y, z, c, ry)=>ent(boxGeo(w, h, d), x, y, z, c, 0, ry||0, 0);
  const C=(rad, h, x, y, z, c, seg, rx, ry, rz)=>ent(new T.CylinderGeometry(rad, rad, h, seg||12), x, y, z, c, rx, ry, rz);
  const tubeE=(L, a, b, rad, c, seg)=>{ const d=new T.Vector3().subVectors(b, a), n=d.length();
    L.push({geo:new T.CylinderGeometry(rad, rad, n, seg||8), matrix:new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(V3(0,1,0), d.normalize()), V3(1,1,1)), color:new T.Color(c)}); };
  const say=(c, s, cx, cy, w, h, col, weight, fam)=>{ c.fillStyle=col; fitText(c, s, w, h, cx, cy, weight||"800", fam||"Georgia, serif"); };
  const inward=g=>{ const ix=g.index.array; for(let i=0;i<ix.length;i+=3){ const t=ix[i]; ix[i]=ix[i+2]; ix[i+2]=t; }
    const n=g.attributes.normal; for(let i=0;i<n.count;i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); return g; };
  // a point at angle a (three's: x = r sin a, z = r cos a) and radius r round the tower
  const at=(a, r)=>[TX+Math.sin(a)*r, TZ+Math.cos(a)*r];
  const IRONC="#26282a", GRAN="#8e8a82", BRASS="#9a7a3a", OAK="#7a5a3c", CREAMW="#c9bfa6";

  /* ================================================================ the tower ================================================================ */
  const BF=Y0+0.45, H1=12.8, YW=BF+H1, YL=YW+2.8, HT=YL-BF;
  const R=(y)=>lerp(2.7, 1.85, clamp((y-BF)/HT, 0, 1)), RI=(y)=>R(y)-lerp(0.5, 0.35, clamp((y-BF)/HT, 0, 1));
  const AD=Math.atan2(1346-TX, -2114-TZ);                 // (the door looks back up the point to the cottage)
  const AG=AD+Math.PI, HD=0.205, HG=0.28;                 // (the gallery's door on the far side, out over the lake)
  LIGHTHOUSE.y={floor:BF, watch:YW, lantern:YL}; LIGHTHOUSE.x=TX; LIGHTHOUSE.z=TZ;
  // the plinth: granite, its top the tower's floor; a step stone at the door
  ent(new T.CylinderGeometry(3.2, 3.3, BF-Y0+0.6, 40), TX, (BF+Y0-0.6)/2, TZ, GRAN);
  addFlatOB(TX, TZ, 0, 3.0, 1.25, BF); addFlatOB(TX, TZ, 0, 1.25, 3.0, BF); addFlatOB(TX, TZ, Math.PI/4, 2.2, 2.2, BF);
  { const [x, z]=at(AD, 3.62); B(1.5, 0.3, 0.7, x, Y0+0.075, z, GRAN, AD); addFlatOB(x, z, AD, 0.75, 0.35, Y0+0.225); }
  // the cone: bands of brick, whole but where a door is cut through (each band's own taper), outside brick and inside
  // whitewashed plaster turned in (rule 1's `inward`); uvs round in whole tiles so the seam never shows
  const band=(y0, y1, gapA, gapH)=>{ const ts=gapA===undefined ? 0 : gapA+gapH, tl=gapA===undefined ? Math.PI*2 : Math.PI*2-2*gapH;
    for(const inner of [false, true]){ const rt=inner ? RI(y1) : R(y1), rb=inner ? RI(y0) : R(y0);
      const g=new T.CylinderGeometry(rt, rb, y1-y0, 48, Math.max(1, Math.round((y1-y0)/1.5)), true, ts, tl), U=g.attributes.uv, Pp=g.attributes.position;
      for(let i=0;i<U.count;i++){ const a=ts+U.getX(i)*tl; U.setXY(i, a/(Math.PI*2)*14, (Pp.getY(i)+(y0+y1)/2)/0.9); }
      if(inner){ inward(g); ME.push(mk(g, TX, (y0+y1)/2, TZ, "#bdb5a2")); } else TBRICK.push(mk(g, TX, (y0+y1)/2, TZ, "#cfc8b8")); } };
  band(BF-0.06, BF+2.25, AD, HD); band(BF+2.25, YW, undefined); band(YW, YW+2.25, AG, HG); band(YW+2.25, YL, undefined);
  // each doorway's jambs and lintel of granite, through the wall's thickness
  for(const [a, hw, y0] of [[AD, HD, BF],[AG, HG, YW]]){ const ri=RI(y0+1.1)-0.03, ro=R(y0+1.1)+0.03, rm=(ri+ro)/2;
    for(const s of [-1, 1]){ const aj=a+s*(hw+0.045/rm), [x, z]=at(aj, rm); B(0.09, 2.25, ro-ri, x, y0+1.125, z, GRAN, aj);
      const ac=a+s*(hw+0.15), [cx, cz]=at(ac, rm); addColOB(cx, cz, ac, 0.3*rm/2, (ro-ri)/2+0.04, y0+0.05, y0+2.25); }
    const [x, z]=at(a, rm); B(2*rm*Math.sin(hw)+0.02, 0.16, ro-ri+0.04, x, y0+2.17, z, GRAN, a); }
  // the wall's colliders: bands a metre and a half high, a ring of turned boxes from the inside face to the outside, none
  // across a doorway
  const EDG=[BF-0.5, BF+2.2]; while(EDG[EDG.length-1]<YW-1.8) EDG.push(EDG[EDG.length-1]+1.5); EDG.push(YW-0.2, YW+2.2, YL+0.3);
  for(let e=0;e<EDG.length-1;e++){ const y=EDG[e], y1=EDG[e+1], ri=RI(Math.min(y1, YL)), ro=R(Math.max(y, BF)), N=26;
    for(let k=0;k<N;k++){ const a=(k+0.5)/N*Math.PI*2, off=(a0, hw)=>Math.abs(Math.atan2(Math.sin(a-a0), Math.cos(a-a0)))<hw+0.3+Math.PI/N*0.6;
      if(y<BF+2.1 && off(AD, HD)) continue; if(y1>YW+0.1 && y<YW+2.1 && off(AG, HG)) continue;
      const [x, z]=at(a, (ri+ro)/2); addColOB(x, z, a, Math.PI*ro/N*1.08, (ro-ri)/2+0.04, y, y1); } }
  // the windows up the cone: small, deep set, dark sash and glass (a frame proud of the brick)
  for(const [a, y] of [[AD+2.2, BF+4.2],[AD-1.0, BF+7.4],[AD+1.4, BF+10.4]]){ const ro=R(y)+0.02, [x, z]=at(a, ro);
    IRON.push(mk(boxGeo(0.62, 1.02, 0.06), x, y, z, "#3a3a36", 0, a, 0)); IRON.push(mk(boxGeo(0.5, 0.9, 0.03), ...at(a, ro+0.03).slice(0, 1), y, at(a, ro+0.03)[1], "#2a3a44", 0, a, 0)); }
  // the threshold through the wall at each door
  { const [x, z]=at(AD, (RI(BF)+R(BF))/2); addFlatOB(x, z, AD, 0.5, (R(BF)-RI(BF))/2+0.1, BF); }

  /* ---- the spiral stair: a centre post, 64 treads of cast iron twenty to a turn, a hand line round the wall ---- */
  const DT=Math.PI*2/20, NR=64, RISE=H1/NR, A0=AD+1.5*DT;
  ent(new T.CylinderGeometry(0.11, 0.13, YW-0.17-BF, 16), TX, (BF+YW-0.17)/2, TZ, IRONC); addCol(TX-0.13, TX+0.13, TZ-0.13, TZ+0.13, BF-0.5, YW);
  const treadAt=(k)=>A0+k*DT;
  for(let k=0;k<NR;k++){ const a=treadAt(k), y=BF+RISE*(k+1), ro=RI(y)-0.04, r0=0.1, rc=(r0+ro)/2, hz=(ro-r0)/2, hx=ro*Math.tan(DT/2)+0.012;
    const [x, z]=at(a, rc), yt=k===NR-1 ? y-0.006 : y; ent(boxGeo(2*hx, 0.045, 2*hz), x, yt-0.0225, z, k%2 ? "#2c2e30" : IRONC, 0, a, 0);   // (the last a little under the floor it meets)
    ent(boxGeo(0.04, 0.12, 2*hz*0.9), ...[at(a+DT*0.35, rc)[0]], y-0.1, at(a+DT*0.35, rc)[1], IRONC, 0, a, 0);       // (a bracket under it, off the post)
    addFlatOB(x, z, a, hx, hz, y);
    // the hand line on brackets out from the wall
    const [ax, az]=at(a-DT/2, ro-0.06), [bx2, bz]=at(a+DT/2, ro-0.06);
    tubeE(ME, V3(ax, y-RISE/2+0.9, az), V3(bx2, y+RISE/2+0.9, bz), 0.02, BRASS, 6); }
  /* ---- the watch room: half a floor (the stair comes up through the other half), its rail at the drop, the ladder to the
     lantern, the keeper's desk and log, a stove ---- */
  const FA0=A0+(NR-0.5)*DT, FA1=FA0+Math.PI;              // (the floor runs on from the last tread, half a turn)
  { const ro=RI(YW)+0.03, sh=new T.Shape(), n=20; sh.moveTo(0, 0);
    for(let k=0;k<=n;k++){ const a=FA0+(FA1-FA0)*k/n; sh.lineTo(Math.sin(a)*ro, -Math.cos(a)*ro); } sh.lineTo(0, 0);
    const g=new T.ExtrudeGeometry(sh, {depth:0.16, bevelEnabled:false}); g.rotateX(-Math.PI/2); ent(g, TX, YW-0.16, TZ, "#6a5a48");
    for(let j=0;j<10;j++){ const a=FA0+(j+0.5)*DT, rc=(0.06+ro)/2, [x, z]=at(a, rc); addFlatOB(x, z, a, ro*Math.tan(DT/2)+0.012, (ro-0.06)/2, YW); }
    // the rail along the far edge, where the floor stops over the stair two metres down
    const [x1, z1]=at(FA1, 0.16), [x2, z2]=at(FA1, ro-0.02);
    for(const h of [0.5, 1.0]) tubeE(ME, V3(x1, YW+h, z1), V3(x2, YW+h, z2), 0.022, IRONC, 6);
    for(const t of [0.2, 0.55, 0.9]){ const xx=lerp(x1, x2, t), zz=lerp(z1, z2, t); tubeE(ME, V3(xx, YW, zz), V3(xx, YW+1.02, zz), 0.016, IRONC, 6); }
    const [cx, cz]=at(FA1, (0.16+ro)/2); addColOB(cx, cz, FA1, 0.06, (ro-0.16)/2+0.02, YW+0.3, YW+1.1); }      // (from 30 cm up: nobody on the stair under it comes to it)
  // the threshold out to the gallery, a sill a little proud of both floors
  { const [x, z]=at(AG, (RI(YW)+R(YW))/2); B(2*R(YW)*Math.sin(HG)+0.02, 0.05, R(YW)-RI(YW)+0.12, x, YW-0.013, z, GRAN, AG); addFlatOB(x, z, AG, R(YW)*Math.sin(HG), (R(YW)-RI(YW))/2+0.08, YW+0.012); }
  // the desk against the wall, its chair, the log open on it, a lamp; the stove and its pipe out through the wall
  const AK=AG+0.95, AS=AG-0.75, AL=AG-1.35;
  LIGHTHOUSE.at=(r)=>at(AL+0.6, r);
  { const ro=RI(YW), [x, z]=at(AK, ro-0.32); B(0.9, 0.04, 0.5, x, YW+0.74, z, OAK, AK); for(const s of [-1, 1]) B(0.04, 0.72, 0.46, ...[at(AK+s*0.27, ro-0.32)[0]], YW+0.36, at(AK+s*0.27, ro-0.32)[1], OAK, AK);
    const [lx, lz]=at(AK, ro-0.3); B(0.36, 0.03, 0.26, lx, YW+0.775, lz, "#d8cfb0", AK+0.1); B(0.02, 0.031, 0.25, lx, YW+0.78, lz, "#5a2a22", AK+0.1);
    const [px, pz]=at(AK-0.18, ro-0.42); C(0.06, 0.02, px, YW+0.77, pz, BRASS, 12); C(0.05, 0.16, px, YW+0.86, pz, "#c8c0a0", 12);
    addColOB(x, z, AK, 0.47, 0.27, YW, YW+0.78);
    const [sx, sz]=at(AK, ro-0.95); ent(boxGeo(0.42, 0.04, 0.42), sx, YW+0.46, sz, OAK, 0, AK, 0); for(const [u, v] of [[-0.18,-0.18],[0.18,-0.18],[-0.18,0.18],[0.18,0.18]]){ const c=Math.cos(AK), s=Math.sin(AK); B(0.035, 0.44, 0.035, sx+u*c+v*s, YW+0.22, sz-u*s+v*c, OAK, AK); }
    B(0.42, 0.42, 0.035, ...[at(AK, ro-1.16)[0]], YW+0.71, at(AK, ro-1.16)[1], OAK, AK);
    // (the chair faces the desk, its back to the room: a seat faces (−sin yaw, −cos yaw), so yaw is AK+π)
    LIGHTHOUSE.seats.push(addSeat(sx, sz, YW, AK+Math.PI, "THE KEEPER'S CHAIR IN THE WATCH ROOM"));
    const [ox, oz]=at(AS, ro-0.3); C(0.2, 0.55, ox, YW+0.3, oz, "#2a2a2a", 16); C(0.23, 0.04, ox, YW+0.6, oz, "#3a3a3a", 16); C(0.05, 0.7, ox, YW+0.95, oz, "#2a2a2a", 10);
    const [qx, qz]=at(AS, ro+0.1); tubeE(ME, V3(ox, YW+1.28, oz), V3(qx, YW+1.36, qz), 0.05, "#2a2a2a", 10);
    addCol(ox-0.24, ox+0.24, oz-0.24, oz+0.24, YW, YW+1.3); }
  // the ladder: iron, on the wall, up through the hatch to the lantern's floor
  { const ro=RI(YW), [lx, lz]=at(AL, ro-0.22), c=Math.cos(AL), s=Math.sin(AL);
    for(const e of [-0.22, 0.22]){ const x=lx+e*c, z=lz-e*s; tubeE(ME, V3(x, YW, z), V3(x, YL+1.0, z), 0.022, IRONC, 6); }
    for(let y=YW+0.3; y<YL+0.05; y+=0.3) tubeE(ME, V3(lx-0.22*c, y, lz+0.22*s), V3(lx+0.22*c, y, lz-0.22*s), 0.016, IRONC, 6);
    const [ox, oz]=at(AL, ro-0.85), [tx, tz]=at(AL, 0.92);
    LIGHTHOUSE.ladder=addLadder(lx, lz, YW, YL, AL+Math.PI, {x:ox, z:oz}, {x:tx, z:tz, y:YL}, "LOON POINT LIGHT · THE LANTERN"); }

  /* ---- the gallery: iron deck round the outside at the watch room, its brackets under, the rail ---- */
  { const sh=new T.Shape(), h=new T.Path(), ro=3.0, ri=R(YW)-0.04, n=48;
    for(let k=0;k<=n;k++){ const a=k/n*Math.PI*2; k ? sh.lineTo(Math.sin(a)*ro, -Math.cos(a)*ro) : sh.moveTo(0, -ro); }
    for(let k=0;k<=n;k++){ const a=-k/n*Math.PI*2; k ? h.lineTo(Math.sin(a)*ri, -Math.cos(a)*ri) : h.moveTo(0, -ri); } sh.holes.push(h);
    const g=new T.ExtrudeGeometry(sh, {depth:0.12, bevelEnabled:false, curveSegments:4}); g.rotateX(-Math.PI/2); IRON.push(mk(g, TX, YW-0.12, TZ, "#34363a"));
    for(let k=0;k<16;k++){ const a=(k+0.5)/16*Math.PI*2, [ax, az]=at(a, R(YW-1.4)-0.02), [bx2, bz]=at(a, 2.9); tubeE(IRON, V3(ax, YW-1.4, az), V3(bx2, YW-0.13, bz), 0.05, IRONC, 6); }
    const N=32; for(let k=0;k<N;k++){ const a=k/N*Math.PI*2, b=(k+1)/N*Math.PI*2, [ax, az]=at(a, 2.94), [bx2, bz]=at(b, 2.94);
      tubeE(IRON, V3(ax, YW, az), V3(ax, YW+1.06, az), 0.022, IRONC, 6);
      for(const y of [0.5, 1.06]) tubeE(IRON, V3(ax, YW+y, az), V3(bx2, YW+y, bz), 0.02, IRONC, 6);
      const m=(a+b)/2, [cx, cz]=at(m, 3.0); addColOB(cx, cz, m, Math.PI*3.0/N*1.1, 0.08, YW, YW+1.1); }
    for(let k=0;k<24;k++){ const a=(k+0.5)/24*Math.PI*2, rc=(R(YW)-0.06+2.96)/2, [x, z]=at(a, rc); addFlatOB(x, z, a, 2.96*Math.tan(Math.PI/24)+0.02, (2.96-R(YW)+0.06)/2, YW); } }

  /* ---- the lantern: its floor over the cone (the hatch cut in it), the parapet, ten panes, the cornice, the dome, the
     ventilator ball and the rod over it ---- */
  { const sh=new T.Shape(), h=new T.Path(), n=40, rS=2.06;
    for(let k=0;k<=n;k++){ const a=k/n*Math.PI*2; k ? sh.lineTo(Math.sin(a)*rS, -Math.cos(a)*rS) : sh.moveTo(0, -rS); }
    { const c=Math.cos(AL), s=Math.sin(AL), q=(u, v)=>[Math.sin(AL)*v+c*u, -(Math.cos(AL)*v-s*u)];       // (u across the ladder, v out along its radius)
      const pts=[q(-0.36, 1.08), q(-0.36, 1.48), q(0.36, 1.48), q(0.36, 1.08)]; h.moveTo(...pts[0]); h.lineTo(...pts[3]); h.lineTo(...pts[2]); h.lineTo(...pts[1]); h.lineTo(...pts[0]); sh.holes.push(h); }
    const g=new T.ExtrudeGeometry(sh, {depth:0.22, bevelEnabled:false}); g.rotateX(-Math.PI/2); IRON.push(mk(g, TX, YL-0.22, TZ, "#3a3c3e"));
    addFlat(TX-1.56, TX+1.56, TZ-1.56, TZ+1.56, YL); }
  const RP=1.6, NP=10, AP=Math.PI*2/NP;
  { const o=new T.CylinderGeometry(RP, RP, 0.95, NP, 1, true, AP/2); IRON.push(mk(o, TX, YL+0.475, TZ, "#2e3032"));
    IRON.push(mk(inward(new T.CylinderGeometry(RP-0.08, RP-0.08, 0.95, NP, 1, true, AP/2)), TX, YL+0.475, TZ, "#3a3c3e"));
    const cap=new T.RingGeometry(RP-0.09, RP+0.03, NP, 1, AP/2-Math.PI/2); cap.rotateX(-Math.PI/2); IRON.push(mk(cap, TX, YL+0.951, TZ, "#2a2c2e"));
    const ap=RP*Math.cos(AP/2), fw=2*RP*Math.sin(AP/2);
    for(let k=0;k<NP;k++){ const a=k*AP, [vx, vz]=at(a+AP/2, RP-0.02);
      IRON.push(mk(boxGeo(0.07, 2.2, 0.07), vx, YL+2.05, vz, IRONC, 0, a+AP/2, 0));
      const [gx, gz]=at(a, ap-0.03); push("glass", boxGeo(fw-0.1, 2.06, 0.02), gx, YL+2.03, gz, a, "#cfe0e4");
      addColOB(...at(a, ap-0.02), a, fw/2+0.02, 0.08, YL, YL+3.3); }
    IRON.push(mk(new T.CylinderGeometry(RP+0.12, RP+0.04, 0.22, NP, 1, false, AP/2), TX, YL+3.26, TZ, "#2a2c2e"));
    const dome=new T.SphereGeometry(RP+0.1, 24, 8, 0, Math.PI*2, 0, Math.PI/2); dome.scale(1, 0.78, 1); IRON.push(mk(dome, TX, YL+3.37, TZ, "#4f7a68"));
    IRON.push(mk(new T.SphereGeometry(0.28, 14, 10), TX, YL+3.37+1.36, TZ, "#3e6a58"));
    tubeE(IRON, V3(TX, YL+4.9, TZ), V3(TX, YL+5.9, TZ), 0.025, "#2a2c2e", 6);
    LIGHTHOUSE.strikeTop=V3(TX, YL+5.92, TZ); }                     // (what a close stroke takes, 16b's STRIKE_AT)
  // the lens: a faceted glass drum on a brass frame on its iron pedestal, its lamp inside
  const LY=YL+1.7;
  { C(0.2, 0.9, TX, YL+0.45, TZ, IRONC, 16); C(0.42, 0.06, TX, YL+0.93, TZ, BRASS, 20);
    push("tint", new T.CylinderGeometry(0.46, 0.46, 1.4, 16), TX, LY, TZ, 0, "#d8e4dc");
    for(const dy of [-0.72, -0.35, 0, 0.35, 0.72]) IRON.push(mk(new T.TorusGeometry(0.47, 0.018, 6, 24), TX, LY+dy, TZ, BRASS, Math.PI/2, 0, 0));
    for(let k=0;k<8;k++){ const [x, z]=at(k/8*Math.PI*2, 0.47); IRON.push(mk(boxGeo(0.03, 1.46, 0.03), x, LY, z, BRASS, 0, k/8*Math.PI*2, 0)); }
    C(0.44, 0.05, TX, LY+0.74, TZ, BRASS, 20); addColOB(TX, TZ, AL, 0.42, 0.42, YL, YL+2.6);
    const L={x:TX, y:YL+2.9, z:TZ, color:0xffe8c0, intensity:0, dist:6, decay:1.6, indoor:true, vol:[TX-1.6, TX+1.6, TZ-1.6, TZ+1.6, YL-0.1, YL+3.4]};
    LAMPS.push(L); LIGHTHOUSE.lampLantern=L;
    const W={x:TX, y:YL-0.5, z:TZ, color:0xffdcae, intensity:0, dist:5, decay:1.6, indoor:true, vol:[TX-1.7, TX+1.7, TZ-1.7, TZ+1.7, YW-0.1, YL-0.1]};
    LAMPS.push(W); LIGHTHOUSE.lampWatch=W; }
  // the core of the lamp: a glow inside the lens after dark (near to: the flare carries it far off)
  { const m=new T.MeshBasicMaterial({color:0xffe2a8, transparent:true, opacity:0, toneMapped:false, depthWrite:false, blending:T.AdditiveBlending});
    const s=new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.5, 12), m); s.position.set(TX, LY, TZ); s.name="lighthouse-core"; scene.add(s); LIGHTHOUSE.core=m; }
  // the tower's meshes: the brick (a landmark, drawn from anywhere), the ironwork and the inside's detail
  { const c=cvs(256, 256), x=c.getContext("2d"), r=_trng(1871);
    x.fillStyle="#b8b0a0"; x.fillRect(0, 0, 256, 256);
    const ch=256/12;
    for(let j=0;j<12;j++){ const off=(j%2)*25.6; for(let i=-1;i<6;i++){ const l=0.94+r()*0.08, X=i*51.2+off;
        x.fillStyle="rgb("+((208*l)|0)+","+((201*l)|0)+","+((186*l)|0)+")"; x.fillRect(X+1.5, j*ch+1.5, 48.2, ch-3); } }
    for(let k=0;k<26;k++){ x.fillStyle="rgba(120,104,84,"+(0.04+r()*0.07).toFixed(3)+")"; x.fillRect(r()*256, 0, 2+r()*5, 256); }
    const tex=rep(setSRGB(new T.CanvasTexture(c)), 1, 1); tex.anisotropy=4;
    const brick=new T.Mesh(mergeEntries(TBRICK), new T.MeshStandardMaterial({map:tex, vertexColors:true, roughness:0.9}));
    brick.castShadow=true; brick.receiveShadow=true; brick.name="loon-point-light"; brick.userData.noCull=true; brick.matrixAutoUpdate=false; scene.add(brick);
    const iron=new T.Mesh(mergeEntries(IRON), new T.MeshStandardMaterial({vertexColors:true, roughness:0.55, metalness:0.35}));
    iron.castShadow=true; iron.receiveShadow=true; iron.name="loon-point-light-iron"; iron.userData.noCull=true; iron.matrixAutoUpdate=false; scene.add(iron); }
  // the doors: the tower's, of oak, opening out; the gallery's doorway stands open
  makeDoor(XF(...at(AD-HD+0.02, (RI(BF)+R(BF))/2), AD), 0, BF+0.01, 0, "LOON POINT LIGHT", false, 0, null, 0x5a4030);
  // the zones: the gallery first (out of doors), the rooms inside it after, each its square inside the round
  addZone(TX-3.1, TX+3.1, TZ-3.1, TZ+3.1, YW-0.4, YW+2.6, "LOON POINT LIGHT · THE GALLERY");
  { const q=RI(BF+1)/Math.SQRT2; addZone(TX-q, TX+q, TZ-q, TZ+q, BF-0.3, YW-0.2, "LOON POINT LIGHT", true); }
  { const q=RI(YW+1)/Math.SQRT2; addZone(TX-q, TX+q, TZ-q, TZ+q, YW-0.2, YL-0.2, "LOON POINT LIGHT · THE WATCH ROOM", true); }
  { const q=(RP-0.1)/Math.SQRT2; addZone(TX-q, TX+q, TZ-q, TZ+q, YL-0.2, YL+3.4, "LOON POINT LIGHT · THE LANTERN", true); }
  addZone(P.meadow.x0, P.meadow.x1+30, P.meadow.z0, -2020, WY-2, YL+8, "LOON POINT");

  /* ---- the beam: two long cones of light turned once in twelve seconds, and the flare at the lens ---- */
  { const LEN=60, bmat=new T.ShaderMaterial({transparent:true, depthWrite:false, blending:T.AdditiveBlending, side:T.DoubleSide, toneMapped:false,
      uniforms:{uOp:{value:0}, uCol:{value:new T.Color(0xfff0c4)}, uFog:{value:new T.Vector3(1e9, 2e9, 0)}},
      vertexShader:"attribute float aA; uniform float uOp; uniform vec3 uFog; varying float vA;\n"+
        "void main(){ vec4 mv=modelViewMatrix*vec4(position, 1.0); float d=length(mv.xyz);\n"+
        "  float f=uFog.z>0.5 ? 1.0-exp(-uFog.y*uFog.y*d*d) : smoothstep(uFog.x, uFog.y, d);\n"+
        "  vA=aA*uOp*(1.0-f); gl_Position=projectionMatrix*mv; }",
      fragmentShader:"uniform vec3 uCol; varying float vA; void main(){ gl_FragColor=vec4(uCol*vA, 1.0); }"});
    const G=new T.Group(); G.position.set(TX, LY, TZ); G.name="lighthouse-beam"; G.userData.noCull=true;
    for(const s of [0, Math.PI]){ const g=new T.CylinderGeometry(LEN*Math.tan(0.07), 0.24, LEN, 24, 8, true); g.translate(0, LEN/2, 0);
      const Pp=g.attributes.position, A=new Float32Array(Pp.count);
      for(let i=0;i<Pp.count;i++){ const t=Pp.getY(i)/LEN; A[i]=smoothstep(0, 0.04, t)*Math.pow(1-t, 1.6)*0.5; }
      g.setAttribute("aA", new T.BufferAttribute(A, 1)); g.rotateZ(-Math.PI/2);
      const m=new T.Mesh(g, bmat); m.rotation.y=s; m.frustumCulled=false; m.renderOrder=4; G.add(m); }
    G.visible=false; scene.add(G); LIGHTHOUSE.beam=G; LIGHTHOUSE.beamMat=bmat;
    const fl=new T.Sprite(new T.SpriteMaterial({map:GLOW_TEX, color:0xffe8b8, transparent:true, opacity:0, depthWrite:false, fog:false, blending:T.AdditiveBlending, toneMapped:false}));
    fl.position.set(TX, LY, TZ); fl.scale.set(3, 3, 1); fl.renderOrder=5; fl.name="lighthouse-flare"; fl.userData.noCull=true; fl.frustumCulled=false; fl.visible=false;
    scene.add(fl); LIGHTHOUSE.flare=fl; }

  /* ================================================================ the keeper's cottage ================================================================ */
  const X0=1340, X1=1348, ZN=-2121, ZS=-2112.5, FL=Y0+0.4, WH=2.7, WT=0.22, ZPm=-2117.84;
  LIGHTHOUSE.cottage={x0:X0, x1:X1, z0:ZN, z1:ZS, fl:FL};
  B(X1-X0+0.1, FL-Y0+0.3, ZS-ZN+0.1, (X0+X1)/2, (FL+Y0-0.3)/2, (ZN+ZS)/2, "#8a857a");          // (the stone footing, the floor on it)
  B(X1-X0-2*WT, 0.02, ZS-ZN-2*WT, (X0+X1)/2, FL+0.0, (ZN+ZS)/2, "#7a5e42");                      // (the boards over it)
  addFlat(X0+WT, X1-WT, ZN+WT, ZS-WT, FL+0.01);
  // a wall run along x at z (its middle) from a to b with openings [o0, o1, y0, y1]; along z the same with x fixed
  const wallRunX=(z, a, b, ops, t, h, c)=>{ let x=a; const cut=ops.slice().sort((p, q)=>p[0]-q[0]);
    for(const o of cut){ if(o[0]>x+0.005){ B(o[0]-x, h, t, (x+o[0])/2, FL+h/2, z, c); addCol(x, o[0], z-t/2, z+t/2, FL-0.3, FL+h); }
      if(o[2]>0.01){ B(o[1]-o[0], o[2], t, (o[0]+o[1])/2, FL+o[2]/2, z, c); addCol(o[0], o[1], z-t/2, z+t/2, FL-0.3, FL+h); }
      if(o[3]<h-0.01) B(o[1]-o[0], h-o[3], t, (o[0]+o[1])/2, FL+(o[3]+h)/2, z, c);
      x=o[1]; }
    if(b>x+0.005){ B(b-x, h, t, (x+b)/2, FL+h/2, z, c); addCol(x, b, z-t/2, z+t/2, FL-0.3, FL+h); } };
  const wallRunZ=(x, a, b, ops, t, h, c)=>{ let z=a; const cut=ops.slice().sort((p, q)=>p[0]-q[0]);
    for(const o of cut){ if(o[0]>z+0.005){ B(t, h, o[0]-z, x, FL+h/2, (z+o[0])/2, c); addCol(x-t/2, x+t/2, z, o[0], FL-0.3, FL+h); }
      if(o[2]>0.01){ B(t, o[2], o[1]-o[0], x, FL+o[2]/2, (o[0]+o[1])/2, c); addCol(x-t/2, x+t/2, o[0], o[1], FL-0.3, FL+h); }
      if(o[3]<h-0.01) B(t, h-o[3], o[1]-o[0], x, FL+(o[3]+h)/2, (o[0]+o[1])/2, c);
      z=o[1]; }
    if(b>z+0.005){ B(t, h, b-z, x, FL+h/2, (z+b)/2, c); addCol(x-t/2, x+t/2, z, b, FL-0.3, FL+h); } };
  const DOORF=[1343.5, 1344.5, 0, 2.1], WS1=[1340.9, 1342.0, 0.9, 2.05], WS2=[1346.0, 1347.1, 0.9, 2.05], WN=[1342.3, 1343.3, 0.95, 2.0];
  const WW=[-2114.2, -2113.2, 0.9, 2.05], WE=[-2114.2, -2113.2, 0.9, 2.05], DB=[1343.55, 1344.51, 0, 2.08];
  wallRunX(ZS-WT/2, X0, X1, [DOORF, WS1, WS2], WT, WH, CREAMW); wallRunX(ZN+WT/2, X0, X1, [WN], WT, WH, CREAMW);
  wallRunZ(X0+WT/2, ZN+WT, ZS-WT, [WW], WT, WH, CREAMW); wallRunZ(X1-WT/2, ZN+WT, ZS-WT, [WE], WT, WH, CREAMW);
  wallRunX(ZPm, X0+WT, X1-WT, [DB], 0.12, WH, "#bfb49a");
  addFlat(DB[0], DB[1], ZPm-0.08, ZPm+0.08, FL+0.01); addFlat(DOORF[0], DOORF[1], ZS-WT-0.02, ZS+0.02, FL+0.01);
  // the glass and the trim at each window: a pane in the middle of the wall, a casing outside and a stool inside, clear of
  // the opening's edges
  const winX=(o, z, out)=>{ const w=o[1]-o[0], cx=(o[0]+o[1])/2; push("glass", boxGeo(w-0.02, o[3]-o[2]-0.02, 0.02), cx, FL+(o[2]+o[3])/2, z, 0, "#cfdcdc");
    B(0.04, o[3]-o[2]-0.02, 0.05, cx, FL+(o[2]+o[3])/2, z, "#e0d8c0"); B(w-0.03, 0.04, 0.05, cx, FL+(o[2]+o[3])/2, z, "#e0d8c0");
    const fz=z+out*(WT/2+0.02); for(const s of [-1, 1]) B(0.09, o[3]-o[2]+0.2, 0.03, cx+s*(w/2+0.05), FL+(o[2]+o[3])/2, fz, "#e0d8c0");
    B(w+0.28, 0.1, 0.03, cx, FL+o[3]+0.055, fz, "#e0d8c0"); B(w+0.2, 0.04, 0.12, cx, FL+o[2]-0.025, z+out*(WT/2+0.05), "#e0d8c0");
    B(w+0.12, 0.03, 0.1, cx, FL+o[2]+0.012, z-out*(WT/2+0.04), "#d8ccb0"); };
  const winZ=(o, x, out)=>{ const w=o[1]-o[0], cz=(o[0]+o[1])/2; push("glass", boxGeo(0.02, o[3]-o[2]-0.02, w-0.02), x, FL+(o[2]+o[3])/2, cz, 0, "#cfdcdc");
    B(0.05, o[3]-o[2]-0.02, 0.04, x, FL+(o[2]+o[3])/2, cz, "#e0d8c0"); B(0.05, 0.04, w-0.03, x, FL+(o[2]+o[3])/2, cz, "#e0d8c0");
    const fx=x+out*(WT/2+0.02); for(const s of [-1, 1]) B(0.03, o[3]-o[2]+0.2, 0.09, fx, FL+(o[2]+o[3])/2, cz+s*(w/2+0.05), "#e0d8c0");
    B(0.03, 0.1, w+0.28, fx, FL+o[3]+0.055, cz, "#e0d8c0"); B(0.12, 0.04, w+0.2, x+out*(WT/2+0.05), FL+o[2]-0.025, cz, "#e0d8c0");
    B(0.1, 0.03, w+0.12, x-out*(WT/2+0.04), FL+o[2]+0.012, cz, "#d8ccb0"); };
  winX(WS1, ZS-WT/2, 1); winX(WS2, ZS-WT/2, 1); winX(WN, ZN+WT/2, -1); winZ(WW, X0+WT/2, -1); winZ(WE, X1-WT/2, 1);
  // the ceiling, the gables east and west (a small window in each, to the half storey under the roof), the roof
  B(X1-X0-2*WT, 0.08, ZS-ZN-2*WT, (X0+X1)/2, FL+WH+0.04, (ZN+ZS)/2, "#c4b9a0");
  const RH=(ZS-ZN)/2, ZC=(ZN+ZS)/2, RY=FL+WH+RH;
  for(const [x, out] of [[X0, -1],[X1-WT, 1]]){ const sh=new T.Shape(); sh.moveTo(-ZN, 0); sh.lineTo(-ZS, 0); sh.lineTo(-ZC, RH); sh.lineTo(-ZN, 0);
    const g=new T.ExtrudeGeometry(sh, {depth:WT, bevelEnabled:false}); g.rotateY(Math.PI/2); ent(g, x, FL+WH, 0, CREAMW);
    const gx=out<0 ? X0-0.02 : X1+0.02; B(0.03, 0.7, 0.55, gx, FL+WH+1.3, ZC, "#e0d8c0"); B(0.035, 0.6, 0.45, gx+out*0.004, FL+WH+1.3, ZC, "#2e3a40"); }
  for(const s of [-1, 1]){ const L=RH*Math.SQRT2+0.55, th=s*Math.PI/4;
    ent(boxGeo(X1-X0+0.6, 0.14, L), (X0+X1)/2, FL+WH+RH/2-0.09, ZC+s*(RH/2+0.19), "#4a4442", th, 0, 0); }
  B(X1-X0+0.62, 0.16, 0.2, (X0+X1)/2, RY+0.16, ZC, "#3e3a38");
  // the chimney through the ridge over the kitchen's stove, the porch out front and its little roof, the step
  B(0.6, 1.6, 0.6, 1347.0, RY-0.1, ZC-0.6, "#7a4a3a"); B(0.7, 0.08, 0.7, 1347.0, RY+0.74, ZC-0.6, "#6a6460");
  B(3.2, FL-Y0, 1.8, 1344.0, (FL+Y0)/2, ZS+0.9, "#8a857a"); B(3.24, 0.03, 1.84, 1344.0, FL-0.005, ZS+0.92, "#7a6a54");
  addFlat(1342.4, 1345.6, ZS, ZS+1.8, FL+0.01); B(1.4, 0.2, 0.4, 1344.0, Y0+0.1, ZS+2.0, GRAN); addFlat(1343.3, 1344.7, ZS+1.8, ZS+2.2, Y0+0.2);
  for(const x of [1342.55, 1345.45]){ B(0.12, 2.4, 0.12, x, FL+1.2, ZS+1.68, "#e0d8c0"); addCol(x-0.07, x+0.07, ZS+1.6, ZS+1.76, FL-0.5, FL+2.4); }
  ent(boxGeo(3.5, 0.08, 2.1), 1344.0, FL+2.5, ZS+1.0, "#4a4442", 0.18, 0, 0); addRoof(1342.25, 1345.75, ZS, ZS+2.0, FL+2.38);
  // the house's colliders' world: the footing stands proud, so the walls' line holds; the zones and the lamps
  addZone(X0+WT, X1-WT, ZPm+0.06, ZS-WT, FL-0.3, FL+WH, "LOON POINT · THE KEEPER'S COTTAGE", true);
  addZone(X0+WT, X1-WT, ZN+WT, ZPm-0.06, FL-0.3, FL+WH, "LOON POINT · THE KEEPER'S COTTAGE · THE BEDROOM", true);
  for(const [x, z, v] of [[1344.0, -2115.2, [X0, X1, ZPm, ZS, FL-0.2, FL+WH]],[1344.0, -2119.3, [X0, X1, ZN, ZPm, FL-0.2, FL+WH]]]){
    C(0.16, 0.12, x, FL+WH-0.06, z, "#c8b890", 14); const L={x:x, y:FL+WH-0.3, z:z, color:0xffdcae, intensity:0, dist:7, decay:1.6, indoor:true, vol:v}; LAMPS.push(L); LIGHTHOUSE.lamps.push(L); }
  makeDoor(XF(DOORF[0]+0.04, ZS-WT/2, 0), 0, FL+0.01, 0, "THE KEEPER'S COTTAGE", true, 0, null, 0x3e5a4a);
  makeDoor(XF(DB[0]+0.04, ZPm, 0), 0, FL+0.01, 0, "THE KEEPER'S COTTAGE · THE BEDROOM", true, 0.95, "closet", 0xb8a888);
  // the porch lamp by the door, lit after dark
  { B(0.16, 0.26, 0.16, 1342.95, FL+2.0, ZS+0.12, "#2a2a2a"); push("lamplens", boxGeo(0.1, 0.16, 0.1), 1342.95, FL+1.98, ZS+0.12, 0, "#ffffff");
    const L={x:1342.95, y:FL+1.9, z:ZS+0.35, color:0xffd8a0, intensity:0, dist:9, decay:1.5}; LAMPS.push(L); LIGHTHOUSE.porch=L; }
  /* ---- inside: the parlour (its stove, the sofa, the keeper's armchair, a shelf of books, the radio), the kitchen (the cook
     stove, a table and two chairs, the counter and its shelf), the bedroom (the bed, a chest, a chair) ---- */
  const chair=(x, z, yaw, c, label)=>{ const cs=Math.cos(yaw), sn=Math.sin(yaw), fx=-sn, fz=-cs;
    B(0.44, 0.05, 0.44, x, FL+0.445, z, c, yaw);
    for(const [u, v] of [[-0.19,-0.19],[0.19,-0.19],[-0.19,0.19],[0.19,0.19]]) B(0.04, 0.44, 0.04, x+u*cs+v*sn, FL+0.22, z-u*sn+v*cs, c, yaw);
    B(0.44, 0.46, 0.04, x-fx*0.21, FL+0.72, z-fz*0.21, c, yaw);
    addColOB(x, z, yaw, 0.22, 0.22, FL-0.3, FL+0.46); LIGHTHOUSE.seats.push(addSeat(x, z, FL, yaw, label)); };
  // parlour
  { B(2.0, 0.012, 1.5, 1341.9, FL+0.022, -2115.0, "#7a3a32");                                     // (the rug, a step clear of the boards)
    const sx=1341.45, sz=-2117.32;                                                                // (the sofa against the partition, facing the room)
    B(1.6, 0.42, 0.78, sx, FL+0.21, sz, "#5a4a3e"); B(1.6, 0.48, 0.18, sx, FL+0.66, sz-0.3, "#5a4a3e"); for(const s of [-1, 1]) B(0.16, 0.6, 0.83, sx+s*0.72, FL+0.306, sz, "#4e4036");
    B(1.3, 0.1, 0.56, sx, FL+0.47, sz+0.08, "#6e5a4a"); addCol(sx-0.8, sx+0.8, sz-0.39, sz+0.39, FL-0.3, FL+0.5);
    for(const dx of [-0.35, 0.35]) LIGHTHOUSE.seats.push(addSeat(sx+dx, sz+0.08, FL, Math.PI, "THE SOFA IN THE KEEPER'S PARLOUR"));
    const ax=1342.55, az=-2114.0;                                                                 // (the armchair, turned to the stove)
    B(0.72, 0.42, 0.72, ax, FL+0.21, az, "#6a3a2e"); B(0.16, 0.6, 0.72, ax+0.28, FL+0.6, az, "#5e3428");
    for(const s of [-1, 1]) B(0.72, 0.58, 0.12, ax, FL+0.296, az+s*0.3, "#5e3428"); addCol(ax-0.36, ax+0.36, az-0.36, az+0.36, FL-0.3, FL+0.45);
    LIGHTHOUSE.armchair={x:ax-0.04, z:az, yaw:Math.PI/2}; LIGHTHOUSE.seats.push(addSeat(ax-0.04, az, FL, Math.PI/2, "THE KEEPER'S ARMCHAIR"));
    const ox=1340.62, oz=-2115.6;                                                                 // (the parlour stove, its pipe up through the ceiling)
    C(0.24, 0.5, ox, FL+0.4, oz, "#262626", 16); C(0.27, 0.05, ox, FL+0.67, oz, "#303030", 16); for(let k=0;k<3;k++){ const a=k/3*Math.PI*2; C(0.025, 0.18, ox+Math.cos(a)*0.18, FL+0.09, oz+Math.sin(a)*0.18, "#262626", 6); }
    C(0.07, WH-0.7, ox, FL+0.7+(WH-0.7)/2, oz, "#262626", 10); B(0.6, 0.02, 0.6, ox+0.05, FL+0.011, oz, "#5a5450"); addCol(ox-0.28, ox+0.28, oz-0.28, oz+0.28, FL-0.3, FL+1.0);
    const tx=1342.55, tz=-2112.98;                                                                 // (the side table by the armchair: the radio and a lamp)
    B(0.46, 0.04, 0.4, tx, FL+0.6, tz, OAK); for(const [u, v] of [[-0.19,-0.16],[0.19,-0.16],[-0.19,0.16],[0.19,0.16]]) B(0.035, 0.58, 0.035, tx+u, FL+0.29, tz+v, OAK);
    B(0.3, 0.2, 0.16, tx-0.06, FL+0.72, tz+0.04, "#6a4a2e"); B(0.2, 0.1, 0.01, tx-0.06, FL+0.73, tz-0.045, "#c8b888");
    C(0.08, 0.02, tx+0.15, FL+0.63, tz-0.08, BRASS, 12); C(0.012, 0.3, tx+0.15, FL+0.79, tz-0.08, BRASS, 6); ent(new T.CylinderGeometry(0.07, 0.13, 0.16, 14, 1, true), tx+0.15, FL+0.98, tz-0.08, "#d8c8a0");
    addCol(tx-0.24, tx+0.24, tz-0.21, tz+0.21, FL-0.3, FL+0.8);
    LIGHTHOUSE.radios.push({x:tx-0.06, y:FL+0.72, z:tz, station:2, house:"THE KEEPER'S COTTAGE", zone:"LOON POINT · THE KEEPER'S COTTAGE", vol:0.45, reach:10});
    // the shelf of books on the west wall by the window, a picture of the light over the sofa
    { const bx2=X0+WT+0.16, bz=-2116.9; B(0.3, 1.8, 0.9, bx2, FL+0.9, bz, OAK); addCol(bx2-0.16, bx2+0.16, bz-0.46, bz+0.46, FL-0.3, FL+1.8);
      const rq=_trng(1872); for(let s=0;s<4;s++){ let z=bz-0.4; while(z<bz+0.38){ const w=0.025+rq()*0.035, h=0.18+rq()*0.1; B(0.2, h, w, bx2+0.09, FL+0.12+s*0.42+h/2, z+w/2, ["#6a2a22","#2a4a3a","#3a3a5a","#8a6a3a","#5a4a3a"][(rq()*5)|0]); z+=w+0.004; } } }
    { const pic=signTex(320, 240, (c, W, H)=>{ c.fillStyle="#2e3e4e"; c.fillRect(0, 0, W, H); c.fillStyle="#6a7e8e"; c.fillRect(0, H*0.6, W, H*0.4);
        c.fillStyle="#cfc8b8"; c.beginPath(); c.moveTo(W*0.46, H*0.22); c.lineTo(W*0.54, H*0.22); c.lineTo(W*0.57, H*0.62); c.lineTo(W*0.43, H*0.62); c.fill();
        c.fillStyle="#2a2a2a"; c.fillRect(W*0.45, H*0.15, W*0.1, H*0.07); c.fillStyle="#e8c070"; c.fillRect(W*0.47, H*0.16, W*0.06, H*0.05);
        say(c, "LOON POINT 1871", W/2, H*0.86, W*0.6, H*0.1, "#d8d0c0", "700"); });
      B(0.66, 0.5, 0.03, sx, FL+1.6, ZPm+0.075, "#4a3422"); signPanel(0.56, 0.42, pic, sx, FL+1.6, ZPm+0.096, 0); } }
  // kitchen
  { const kx=1347.4, kz=-2116.4;                                                                  // (the cook stove against the east wall)
    B(0.62, 0.78, 0.66, kx-0.02, FL+0.39, kz, "#222222"); B(0.66, 0.04, 0.7, kx-0.02, FL+0.8, kz, "#2e2e2e"); B(0.12, 0.5, 0.66, kx+0.22, FL+1.06, kz, "#222222");
    C(0.07, WH-1.3, kx+0.2, FL+1.3+(WH-1.3)/2, kz, "#262626", 10); addCol(kx-0.34, kx+0.33, kz-0.36, kz+0.36, FL-0.3, FL+1.3);
    const tx=1346.0, tz=-2114.6;                                                                  // (the table, a chair either side facing it)
    B(1.0, 0.04, 0.78, tx, FL+0.75, tz, OAK); for(const [u, v] of [[-0.44,-0.33],[0.44,-0.33],[-0.44,0.33],[0.44,0.33]]) B(0.05, 0.73, 0.05, tx+u, FL+0.365, tz+v, OAK);
    B(0.7, 0.006, 0.5, tx, FL+0.773, tz, "#b8a888"); C(0.05, 0.1, tx+0.1, FL+0.82, tz-0.05, "#4a5a6a", 12); C(0.11, 0.015, tx-0.2, FL+0.783, tz+0.1, "#c0b8a8", 16);
    addCol(tx-0.5, tx+0.5, tz-0.39, tz+0.39, FL-0.3, FL+0.77);
    chair(tx, tz-0.68, Math.PI, OAK, "A CHAIR AT THE KEEPER'S TABLE"); chair(tx, tz+0.68, 0, OAK, "A CHAIR AT THE KEEPER'S TABLE");
    const cx=1346.45, cz=ZPm-0.06+0.33;                                                          // (the counter and its dry sink along the partition, a shelf over it)
    B(2.2, 0.86, 0.6, cx, FL+0.43, cz+0.0, "#6e8a7e"); B(2.24, 0.04, 0.64, cx, FL+0.88, cz, "#8a7a5e"); B(0.56, 0.12, 0.4, cx-0.5, FL+0.94, cz, "#c8c0b0");
    addCol(cx-1.12, cx+1.12, cz-0.32, cz+0.32, FL-0.3, FL+0.9);
    B(1.6, 0.03, 0.22, cx, FL+1.6, ZPm+0.17, OAK); for(let k=0;k<6;k++) C(0.05, 0.1+(k%3)*0.03, cx-0.6+k*0.24, FL+1.67+(k%3)*0.015, ZPm+0.17, ["#8a5a3a","#c8b888","#4a6a7a"][k%3], 10); }
  // bedroom
  { const bx2=1346.7, bz=ZN+WT+0.72;                                                              // (the bed, its head to the east wall)
    B(1.98, 0.3, 1.36, bx2, FL+0.27, bz, "#5a4430"); B(1.9, 0.16, 1.3, bx2, FL+0.5, bz, "#d0c4a8"); B(1.4, 0.06, 1.34, bx2-0.25, FL+0.6, bz, "#3a5a7a");
    B(0.06, 1.0, 1.4, X1-WT-0.04, FL+0.5, bz, "#5a4430"); B(0.4, 0.12, 0.6, bx2+0.7, FL+0.64, bz, "#e0d8c4");
    addCol(bx2-1.0, bx2+1.0, bz-0.7, bz+0.7, FL-0.3, FL+0.6);
    B(0.9, 0.9, 0.48, 1341.1, FL+0.45, ZN+WT+0.26, OAK); B(0.5, 0.3, 0.03, 1341.1, FL+1.4, ZN+WT+0.016, "#8a8478");
    addCol(1340.65, 1341.55, ZN+WT, ZN+WT+0.5, FL-0.3, FL+0.9);
    chair(1340.75, ZPm-0.5, -Math.PI/2+0.3, "#6a5a48", "A CHAIR IN THE KEEPER'S BEDROOM"); }
  // the bench out front, facing the water (its back on the far side; slats with a gap at 0.72 m)
  { const x=1344.0, z=ZS+3.6, yaw=Math.PI, y=gy(x, z), fx=-Math.sin(yaw), fz=-Math.cos(yaw), rx=Math.cos(yaw), rz=-Math.sin(yaw);
    for(let k=0;k<4;k++) ent(boxGeo(1.6, 0.035, 0.09), x-fx*(0.14-k*0.1), y+0.45, z-fz*(0.14-k*0.1), "#7a5e40", 0, yaw, 0);
    for(const h of [0.58, 0.86]) ent(boxGeo(1.6, 0.1, 0.03), x-fx*0.25, y+h, z-fz*0.25, "#7a5e40", 0.12, yaw, 0);
    for(const e of [-0.7, 0.7]){ ent(boxGeo(0.05, 0.45, 0.4), x+rx*e, y+0.225, z+rz*e, "#2a2e2a", 0, yaw, 0); ent(boxGeo(0.05, 0.6, 0.05), x+rx*e-fx*0.25, y+0.72, z+rz*e-fz*0.25, "#2a2e2a", 0, yaw, 0); }
    addColOB(x, z, yaw, 0.82, 0.22, y, y+0.46);
    for(const e of [-0.4, 0.4]) LIGHTHOUSE.seats.push(addSeat(x+rx*e, z+rz*e, y, yaw, "THE BENCH BY THE KEEPER'S COTTAGE"));
    LIGHTHOUSE.bench={x:x+rx*0.4, z:z+rz*0.4, y:y, yaw:yaw}; }
  // the sign at the path's head, where it leaves Maple Cove's walk (its posts beyond the board's ends)
  { const tex=signTex(480, 240, (c, W, H)=>{ c.fillStyle="#2e3a44"; c.fillRect(0, 0, W, H); c.strokeStyle="#c8b888"; c.lineWidth=6; c.strokeRect(14, 14, W-28, H-28);
      say(c, "LOON POINT LIGHT", W/2, H*0.38, W*0.78, H*0.24, "#d8d0c0"); say(c, "1871 · KEEPER'S COTTAGE · PRIVATE", W/2, H*0.68, W*0.74, H*0.1, "#c8b888", "700", "Arial"); });
    const x=1297.5, z=-2111.6, g=gy(x, z); B(1.3, 0.68, 0.05, x, g+1.15, z-0.03, "#2a2a2a", 0); signPanel(1.2, 0.6, tex, x, g+1.15, z+0.01, 0);
    for(const e of [-0.72, 0.72]){ B(0.1, 1.55, 0.1, x+e, g+0.75, z-0.03, "#4a3a2a"); addCol(x+e-0.06, x+e+0.06, z-0.09, z+0.03, g-0.5, g+1.55); } }

  /* ================================================================ the path, the dock, the bank, the walls, the woods ================================================================ */
  const PATH=[[1293.0, -2108.6],[1300.0, -2108.0],[1312.0, -2109.6],[1326.0, -2110.0],[1336.0, -2110.0],[1344.0, -2110.3],[1350.0, -2106.0],[1356.0, -2096.0],
              [1362.0, -2086.0],[1368.0, -2073.0],[1373.0, -2062.0],[1376.2, -2053.6]];
  { const pts=[]; for(let i=0;i<PATH.length-1;i++){ const [ax, az]=PATH[i], [bx2, bz]=PATH[i+1], n=Math.max(1, Math.round(Math.hypot(bx2-ax, bz-az)));
      for(let k=0;k<n;k++){ const x=lerp(ax, bx2, k/n), z=lerp(az, bz, k/n); pts.push({x:x, z:z, y:gy(x, z)}); } }
    const e=PATH[PATH.length-1]; pts.push({x:e[0], z:e[1], y:gy(e[0], e[1])});
    layRibbon("gravelbed", pts, -0.65, 0.65, 0.04, 0.5, "#a49c8e");
    if(typeof FOREST!=="undefined") FOREST.trail(pts, 0.65); }
  // the dock on the lee side: a pier out west off the bank, boards on stringers, pilings, cleats, a rail along its south side
  const DY=WY+0.62, PZ0=-2069.0, PZ1=-2067.2;
  const PX0=1340.0; let PX1=PX0+4; while(PX1<1362 && gy(PX1, (PZ0+PZ1)/2)<DY+0.02) PX1+=0.25; PX1+=0.1;      // (out to where the bank comes up to it)
  { LAKESIDE.docks.push({x0:PX0, x1:PX1-0.6, z0:PZ0, z1:PZ1, y:DY}); addFlat(PX0, PX1, PZ0, PZ1, DY);
    const n=Math.floor((PX1-PX0)/0.16);
    for(let k=0;k<n;k++){ const x=PX0+(k+0.5)*(PX1-PX0)/n; B(0.145, 0.05, PZ1-PZ0, x, DY-0.025, (PZ0+PZ1)/2, k%4 ? "#8a7a62" : "#7e6e58"); }
    for(const z of [PZ0-0.04, PZ1+0.04]) B(PX1-PX0, 0.2, 0.08, (PX0+PX1)/2, DY-0.15, z, "#5a4a36");
    for(let x=PX0+0.2; x<PX1-0.8; x+=3.0) for(const z of [PZ0-0.16, PZ1+0.16]){ const bed=Math.min(gy(x, z), WY-0.5); C(0.12, DY+0.5-bed, x, (DY+0.5+bed)/2, z, "#5a4a36", 12); addCol(x-0.13, x+0.13, z-0.13, z+0.13, DY-1.2, DY+0.52); }
    for(let x=PX0+1.4; x<PX1-1.5; x+=3.0){ B(0.3, 0.04, 0.06, x, DY+0.02, PZ1-0.1, "#8a8d90"); }
    // its end and its north side are a rail you cannot walk off; along the south side the skiff lies
    for(let x=PX0+0.04; x<=PX1-0.5; x+=1.9) B(0.08, 0.9, 0.08, x, DY+0.45, PZ0+0.04, "#6a5a44");
    B(PX1-0.5-PX0, 0.04, 0.04, (PX0+PX1-0.5)/2, DY+0.85, PZ0+0.04, "#c8b898");
    addCol(PX0, PX1-0.4, PZ0-0.07, PZ0+0.11, DY-1.2, DY+0.9); addCol(PX0-0.11, PX0+0.07, PZ0, PZ1, DY-1.2, DY+0.9);
    addZone(PX0, PX1, PZ0, PZ1, WY-1, WY+6, "LOON POINT · THE DOCK");
    LIGHTHOUSE.dock={x0:PX0, x1:PX1, z0:PZ0, z1:PZ1, y:DY};
    if(LAKESIDE.skiff){ const Sb=LAKESIDE.skiff(1346.5, PZ1+1.3, Math.PI/2, "#3e5a3e", "#6a5a44"); if(typeof BOAT!=="undefined" && BOAT.moor) BOAT.moor(Sb); } }
  // the bank, a step short of the water, from Maple Cove's end round the point and on east to the woods' wall (open at the dock)
  const BANK="THE BANK DROPS STRAIGHT INTO THE LAKE HERE";
  { const f=(x, z)=>Terrain.lakeSD(x, z)-0.5, gr=(x, z)=>[(f(x+0.25, z)-f(x-0.25, z))*2, (f(x, z+0.25)-f(x, z-0.25))*2];
    const proj=(x, z)=>{ for(let i=0;i<8;i++){ const v=f(x, z), g=gr(x, z), gg=g[0]*g[0]+g[1]*g[1]||1; x-=v*g[0]/gg; z-=v*g[1]/gg; } return [x, z]; };
    // (past Maple Cove's dredged bed the water's edge is where the ground goes under it, as 14mn finds it; on from there by lakeSD)
    const shoreZ=(x)=>{ let z=-2140; while(z<-2040 && gy(x, z)>WY+0.08) z+=0.25; return z-0.6; };
    const out=[]; for(let x=1300.0; x<1308.6; x+=1.5) out.push([x, shoreZ(x)]);
    let z=-2140; const x0=1310.0; while(z<-2050 && f(x0, z)>0) z+=0.25; let p=proj(x0, z), dir=[1, 0];
    out.push(p); for(let i=0;i<400 && p[0]<P.woods.x1+0.5;i++){ const g=gr(p[0], p[1]), gl=Math.hypot(g[0], g[1])||1; let t=[g[1]/gl, -g[0]/gl];
      if(t[0]*dir[0]+t[1]*dir[1]<0) t=[-t[0], -t[1]]; const q=proj(p[0]+t[0]*1.4, p[1]+t[1]*1.4);
      dir=[q[0]-p[0], q[1]-p[1]]; const dl=Math.hypot(dir[0], dir[1])||1; dir=[dir[0]/dl, dir[1]/dl]; out.push(q); p=q; }
    LIGHTHOUSE.shore=out;
    for(let i=0;i<out.length-1;i++){ const [ax, az]=out[i], [bx2, bz]=out[i+1], mx=(ax+bx2)/2, mz=(az+bz)/2, L=Math.hypot(bx2-ax, bz-az);
      if(mz>PZ0-1.2 && mz<PZ1+1.2 && mx>PX0 && mx<PX1+2) continue;
      addColOB(mx, mz, Math.atan2(bx2-ax, bz-az), 0.35, L/2+0.25, -40, 300).msg=BANK; }
    LIGHTHOUSE.shoreEnd=out[out.length-1]; }
  // the woods' walls: north along its back and down its east side to the bank
  { const W=(x0, x1, z0, z1)=>addCol(x0, x1, z0, z1, -40, 300), Wd=P.woods, e=LIGHTHOUSE.shoreEnd;
    W(Wd.x0, Wd.x1+0.4, Wd.z0-0.4, Wd.z0+0.4); W(Wd.x1-0.4, Wd.x1+0.4, Wd.z0, Math.max(e[1], Wd.z0)+0.6); }
  // the trees: several rows deep from the cove's edge to the walls, never on the meadow, the point or the bank
  if(typeof FOREST!=="undefined"){ const rq=_trng(1873), Wd=P.woods;
    const tree=(sp, x, z, s)=>{ if(Terrain.lakeSD(x, z)<3.5 || Terrain.clearDist(x, z)<3) return; if(FOREST.plant(sp, x, z, {scale:s})===false) return;
      const r0=0.24*s, g=gy(x, z); addCol(x-r0, x+r0, z-r0, z+r0, g-0.5, g+6); };
    for(let x=Wd.x0+3; x<Wd.x1-1.5; x+=5.6) for(let z=Wd.z0+2.5; z<Wd.z1; z+=5.6){
      const px=x+(rq()-0.5)*3.0, pz=z+(rq()-0.5)*3.0, cd=Terrain.clearDist(px, pz);
      if(rq()<0.08) continue;
      tree(cd<9 ? (rq()<0.5 ? "edge" : "hemlock") : (rq()<0.35 ? "hemlock" : rq()<0.45 ? "pine" : "hard"), px, pz, 0.85+rq()*0.4); }
    // a pair of shade trees on the meadow behind the cottage
    for(const [x, z] of [[1330.0, -2124.0],[1360.0, -2125.0]]) if(FOREST.plant("lawn", x, z, {scale:1.0})!==false){ const g=gy(x, z); addCol(x-0.24, x+0.24, z-0.24, z+0.24, g-0.5, g+6); } }
  // boulders along the shelf's edge (granite, half sunk)
  { const rq=_trng(1874); for(let k=0;k<18;k++){ const t=rq(), s=rq()<0.5 ? -1 : 1, ax=P.b.x-P.a.x, az=P.b.z-P.a.z, L=Math.hypot(ax, az);
      const nx=az/L*s, nz=-ax/L*s, d=P.r-1.6-rq()*1.5, x=P.a.x+ax*(0.25+t*0.75)+nx*d, z=P.a.z+az*(0.25+t*0.75)+nz*d;
      if(x>PX0-2 && x<PX1+2 && z>PZ0-3 && z<PZ1+3) continue;
      const r=0.4+rq()*0.7, g=new T.DodecahedronGeometry(r, 1); g.scale(1.3, 0.6, 1.0); ent(g, x, gy(x, z)+r*0.12, z, ["#7e7a72","#8a857c","#6e6a64"][k%3], rq(), rq()*6, rq()*0.3);
      addCol(x-r, x+r, z-r, z+r, gy(x, z)-0.5, gy(x, z)+r*0.6); } }
  detailMesh(ME, new T.MeshStandardMaterial({vertexColors:true, roughness:0.75, metalness:0.1}), "loon-point", true);

  /* ================================================================ the people ================================================================ */
  if(typeof crowdGroup==="function"){ const G=crowdGroup("loon point", 1352, -2090, 140);
    const when=(x, z, a, b)=>(p)=>{ const c=camera.position;
      if(p.here===undefined || Math.hypot(c.x-x, c.z-z)>16){ const h=DayNight.state.hour; p.here=a<b ? (h>=a && h<b) : (h>=a || h<b); } return p.here; };
    const KEEP={h:1.0, skin:SKINS[1], hair:"#8d8a86", hairStyle:"recede", beard:"#9a958e", beardStyle:"short", shirt:"#3a4a5a", pants:"#3a3630", shoes:"#2a2018"};
    const A=LIGHTHOUSE.armchair, Bn=LIGHTHOUSE.bench;
    crowdAdd(G, {look:KEEP, x:A.x, z:A.z, y:FL, yaw:A.yaw+Math.PI, mode:"sit", sitY:0.475, held:"book", sway:0.1, when:when(A.x, A.z, 18, 23.5)});
    crowdAdd(G, {look:KEEP, x:Bn.x, z:Bn.z, y:Bn.y, yaw:Bn.yaw+Math.PI, mode:"sit", sitY:0.505, held:"mug", drink:true, sway:0.15, when:when(Bn.x, Bn.z, 8, 18)});
    const ax=P.b.x-P.a.x, az=P.b.z-P.a.z, L=Math.hypot(ax, az), ux=ax/L, uz=az/L;
    { const x=P.a.x+ax*0.8+uz*7.5, z=P.a.z+az*0.8-ux*7.5;
      crowdAdd(G, {look:{h:1.0, skin:SKINS[2], hair:HAIRS[2], shirt:"#7a8a5a", pants:"#5c5a52", shoes:"#3a2a1a", cap:"#7a6a3a"}, x:x, z:z, yaw:Math.atan2(uz, -ux), mode:"stand", job:"fish", held:"rod", sway:0.2, when:when(x, z, 6, 19)}); }
    { const x=P.b.x+ux*7.0, z=P.b.z+uz*7.0;
      crowdAdd(G, {look:{h:0.95, skin:SKINS[0], hair:HAIRS[3], shirt:"#8a3a3a", pants:"#3a3a4a", shoes:"#2a2a2a", female:true, hairStyle:"pony", long:true}, x:x, z:z, yaw:Math.atan2(ux, uz), mode:"stand", job:"fish", held:"rod", sway:0.2, when:when(x, z, 7, 18.5)}); } }

  /* ================================================================ the routes ================================================================ */
  { const R=LIGHTHOUSE.routes, pt=(a, r)=>at(a, r).map(v=>+v.toFixed(3));
    const toDoor=[[1288.0, -2112.0],[1294.0, -2108.6],[1312.0, -2109.6],[1336.0, -2110.0],[1350.0, -2106.0],[1362.0, -2086.0],[1373.0, -2062.0], pt(AD, 4.6), pt(AD, 3.2), pt(AD, 1.6)];
    const up=[]; up.push(pt(AD+0.5*DT, 0.95)); for(let k=0;k<NR;k++) up.push(pt(treadAt(k), 0.95)); up.push(pt(FA0+0.8*DT, 0.95));
    R["loon point: maple cove's walk out to the light and in at its door"]=toDoor;
    R["loon point: the spiral stair up to the watch room"]=toDoor.concat(up, [pt(AD+2.2, 0.6), pt(AG-0.25, 0.6), pt(AG, 1.0)]);
    R["loon point: the watch room out onto the gallery and round it"]={y0:YW+0.3, pts:[pt(AG-0.25, 0.6), pt(AG, 1.0), pt(AG, 1.85), pt(AG, 2.5), ...Array.from({length:22}, (_, k)=>pt(AG+(k+1)/22*Math.PI*1.9, 2.5))]};
    R["loon point: back down the spiral stair"]={y0:YW+0.3, pts:[pt(AG-0.25, 0.6), pt(AD+2.2, 0.6), pt(FA0+0.8*DT, 0.95), ...up.slice().reverse(), pt(AD, 1.6), pt(AD, 3.2), pt(AD, 4.6)]};
    R["loon point: round the lantern"]={y0:YL+0.3, pts:Array.from({length:14}, (_, k)=>pt(AL+0.4+k/13*Math.PI*1.6, 1.02))};
    R["loon point: the cottage, the parlour, the kitchen and the bedroom"]=[[1346.3, -2106.0],[1346.3, -2111.6],[1344.0, -2111.6],[1344.0, -2112.3],[1344.0, -2113.4],
      [1343.6, -2115.2],[1341.8, -2115.2],[1343.6, -2115.2],[1344.6, -2116.2],[1344.0, -2117.2],[1344.0, -2118.5],[1344.4, -2119.4],[1343.2, -2119.6]];
    R["loon point: out along the dock"]=[[1356.0, -2084.0],[1358.0, -2076.0],[PX1+1.2, -2068.1],[PX1-0.5, -2068.1],[PX0+1.2, -2068.1]]; }
})();
// the beam turns, the flare flashes as a beam comes round to you, the lamps after dark (from 14's updateLife)
function updateLighthouse(dt, dark){
  const L=LIGHTHOUSE; if(!L.beam) return;
  L.t=(L.t+dt)%12;
  const nite=smoothstep(0.35, 0.65, dark), wx=typeof WEATHER!=="undefined" ? (WEATHER.fog||0) : 0, cam=camera.position;
  const lowFill=typeof GFX!=="undefined" && !(GFX.fx>0);
  const op=nite*(1-0.6*wx)*(lowFill ? 0.7 : 1);
  L.beam.visible=op>0.004; L.flare.visible=op>0.004;
  const a=L.t/12*Math.PI*2; L.beam.rotation.y=a; L.beam.scale.set(lowFill ? 0.6 : 1, 1, 1);
  L.beamMat.uniforms.uOp.value=op;
  const F=scene.fog, U=L.beamMat.uniforms.uFog.value;
  if(F && F.isFogExp2) U.set(0, F.density, 1); else if(F) U.set(F.near, F.far, 0); else U.set(1e9, 2e9, 0);
  if(op>0.004){ const dx=cam.x-L.x, dz=cam.z-L.z, d=Math.hypot(dx, dz)||1;
    // (the cones run along the group's ±x: at turn a its +x points at (cos a, −sin a))
    const c=Math.abs((dx*Math.cos(a)-dz*Math.sin(a))/d), hit=Math.pow(c, 60);
    let fog=0; if(F && F.isFogExp2) fog=1-Math.exp(-F.density*F.density*d*d); else if(F) fog=smoothstep(F.near, F.far, d);
    L.flare.material.opacity=op*(0.25+0.75*hit)*(1-fog*0.85);
    const s=1.4+d*(0.012+0.03*hit); L.flare.scale.set(s, s, 1); }
  L.core.opacity=nite*0.9;
  L.lampLantern.intensity=nite*0.9; L.lampWatch.intensity=0.35+nite*0.4;
  for(const q of L.lamps) q.intensity=0.25+nite*0.5;
  if(L.porch) L.porch.intensity=nite*1.0;
}
