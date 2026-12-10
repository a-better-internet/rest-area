/* REST AREA · 14mo-library.js
   The Ainsworth Free Library (round 64): an 1880s brick mansion in the clearing past the Lake Ridge Tunnel, left to the
   township as a library. Red brick on a sandstone base, tall windows under stone lintels, a steep slate roof with a cross
   gable over the door, an octagonal turret at the south-east corner with its spire, two chimneys, and a deep porch along
   the front on turned posts.

   Inside, after the old Carnegie libraries of the Mon Valley: oak everywhere, coffered ceilings, green-shaded lamps on
   long tables, iron galleries of books. The hall runs from the front door to the grand stair; west of it the reading
   room goes up both storeys, its gallery of shelves round the west and north walls on iron columns, a fire on the west
   wall; east of it the fireside room (wingbacks, a sofa, the clock) and the stacks behind it; upstairs over those the
   quiet room, carrels and a long table. The circulation desk and the card catalogue are in the hall.

   Everything is in world coordinates. The house stands on the north side of the clearing (EAST.tun.clear, 04), level
   with the road, its walk running down to the road's edge. LIBRARY holds its routes (tools/walk.js), lamps and seats. */
const LIBRARY={routes:{}, lamps:[], seats:[], FL:0};
(function(){
  if(typeof EAST==="undefined" || !EAST.tun) return;
  const Y=EDIN.y, RZ=EDIN.z, q=_trng(6464);
  const X0=1786, X1=1814, ZB=-1240, ZF=-1218, WT=0.3, XH0=1796, XH1=1804, ZST=-1229;
  const FL=Y+0.9, C1=FL+4.2, F2=FL+4.5, C2=F2+3.4, EH=C2+0.25, RISE=8.2, ZM=(ZF+ZB)/2, RG=EH+RISE;
  const IN={x0:X0+WT, x1:X1-WT, z0:ZB+WT, z1:ZF-WT};
  LIBRARY.FL=FL; LIBRARY.F2=F2;
  const BRK="#9a5a48", STONE="#a8987a", TRIM="#c0b08a", SLATE="#3a3e44", OAK="#6a4626", OAKd="#4a301a", WAL="#3e2816", PLAS="#b0a284", GREEN="#2a5a3a", BRASS="#b89a4a", IRON="#2a2a2a";
  const NAME="THE AINSWORTH FREE LIBRARY";
  const ME=[], CH=[], BE=[], BW=new T.Color("#ffffff");
  const ent=(geo, x, y, z, c, rx, ry, rz, list)=>(list||ME).push({geo:geo, matrix:new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx||0, ry||0, rz||0, "YXZ")), V3(1,1,1)), color:new T.Color(c)});
  const B=(w, h, d, x, y, z, c, ry, list)=>ent(boxGeo(w, h, d), x, y, z, c, 0, ry||0, 0, list);
  const RB=(w, h, d, x, y, z, c, ry, rad, list)=>ent(rboxGeo(w, h, d, Math.min(rad||0.03, Math.min(w, h, d)*0.32), 2), x, y, z, c, 0, ry||0, 0, list);
  const C=(r0, h, x, y, z, c, seg, rx, ry, rz, list)=>ent(new T.CylinderGeometry(r0, r0, h, seg||12), x, y, z, c, rx, ry, rz, list);
  const CN=(r0, r1, h, x, y, z, c, seg, list)=>ent(new T.CylinderGeometry(r0, r1, h, seg||12), x, y, z, c, 0, 0, 0, list);
  const S=(r0, x, y, z, c, list)=>ent(new T.SphereGeometry(r0, 10, 8), x, y, z, c, 0, 0, 0, list);
  const say=(c, s, cx, cy, w, h, col, weight, family)=>{ c.fillStyle=col; fitText(c, s, w, h, cx, cy, weight||"700", family||"Georgia, serif"); };
  // a local frame: (lx, lz) in a thing turned by ry about (x, z); local -z is the way it faces
  const L=(x, z, ry)=>{ const c=Math.cos(ry), s=Math.sin(ry); return (lx, lz)=>[x+lx*c+lz*s, z-lx*s+lz*c]; };
  const LB=(f, ry, w, h, d, lx, y, lz, col, list)=>{ const p=f(lx, lz); B(w, h, d, p[0], y, p[1], col, ry, list); };

  // one wall run (14mk's): pieces of `bk` round the openings along a (x or z), across c0..c1, colliders with them
  const run=(bk, ax, c0, c1, a, b, y0, y1, ops, col, solid, inn, fy)=>{ let u=a;
    const piece=(p, qq, h0, h1, deep)=>{ if(qq-p<0.005 || h1-h0<0.005) return; let d0=c0, d1=c1; if(deep && inn){ if(inn===2){ d0-=0.01; d1+=0.01; } else if(inn>0) d1+=0.01; else d0-=0.01; }
      if(ax==="x") wallBox(bk, p, qq, d0, d1, h0, h1, col, 0.6, fy); else wallBox(bk, d0, d1, p, qq, h0, h1, col, 0.6, fy);
      if(!solid) COL.pop(); };
    // openings that cross this band, the ones stacked over each other (same span) taken together, bottom to top
    const grp=[]; for(const o of ops.slice().sort((m, n)=>m[0]-n[0]||m[2]-n[2])){ if(o[1]<=a || o[0]>=b || o[2]>=y1 || o[3]<=y0) continue;
      const g=grp.length ? grp[grp.length-1] : null; if(g && Math.abs(g.a-o[0])<0.01 && Math.abs(g.b-o[1])<0.01) g.os.push(o); else grp.push({a:o[0], b:o[1], os:[o]}); }
    for(const g of grp){ const o0=Math.max(g.a, a), o1=Math.min(g.b, b); piece(u, o0, y0, y1); let h=inn===2 ? y0-0.012 : y0;
      for(const o of g.os){ piece(o0, o1, h, Math.min(o[2], y1), true); h=Math.max(o[3], y0); }
      piece(o0, o1, h, inn===2 ? y1+0.012 : y1-0.002, true); u=o1; }
    piece(u, b, y0, y1); };

  /* ================================================================ the openings ================================================================ */
  const W1=[FL+0.75, FL+3.45], W2=[F2+0.6, F2+2.7];
  const xs=[[1788.4, 1789.6],[1792.4, 1793.6],[1806.6, 1807.8],[1810.2, 1811.4]];
  const zw=[[-1222.8, -1221.6],[-1226.2, -1225.0],[-1233.0, -1231.8],[-1236.4, -1235.2]];
  const ze=[[-1221.2, -1220.0],[-1228.0, -1226.8],[-1232.6, -1231.4],[-1237.0, -1235.8]];
  const win=(a, b, w)=>[a, b, w[0], w[1], "win"];
  const OP={
    s1:xs.map(p=>win(p[0], p[1], W1)).concat([[1799.08, 1800.92, FL, FL+2.95, "door"]]),
    s2:xs.map(p=>win(p[0], p[1], W2)).concat([win(1799.2, 1800.8, W2)]),
    n1:xs.map(p=>win(p[0], p[1], W1)).concat([win(1799.4, 1800.6, [FL+0.9, FL+3.3])]),
    n2:xs.map(p=>win(p[0], p[1], W2)).concat([win(1799.2, 1800.8, W2)]),
    w1:zw.map(p=>win(p[0], p[1], W1)), w2:zw.map(p=>win(p[0], p[1], W2)),
    e1:ze.map(p=>win(p[0], p[1], W1)), e2:ze.map(p=>win(p[0], p[1], W2))};

  /* ================================================================ the shell ================================================================ */
  // the base: sandstone to the floor, a water table at its top
  wallBox("concrete", X0-0.06, X1+0.06, ZB-0.06, ZF+0.06, Y-0.4, FL-0.15, STONE, 0.6, FL);
  B(X1-X0+0.28, 0.12, ZF-ZB+0.28, (X0+X1)/2, FL-0.12, ZM, TRIM);
  // the walls, a band a storey, each with only its own storey's openings
  run("brick", "x", ZF-WT, ZF, X0, X1, FL-0.15, F2, OP.s1, BRK, true, 0, FL); run("brick", "x", ZF-WT, ZF, X0, X1, F2, EH, OP.s2, BRK, true, 0, F2);
  run("brick", "x", ZB, ZB+WT, X0, X1, FL-0.15, F2, OP.n1, BRK, true, 0, FL); run("brick", "x", ZB, ZB+WT, X0, X1, F2, EH, OP.n2, BRK, true, 0, F2);
  run("brick", "z", X1-WT, X1, ZB+WT, ZF-WT, FL-0.15, F2, OP.e1, BRK, true, 0, FL); run("brick", "z", X1-WT, X1, ZB+WT, ZF-WT, F2, EH+0.002, OP.e2, BRK, true, 0, F2);
  run("brick", "z", X0, X0+WT, ZB+WT, ZF-WT, FL-0.15, F2, OP.w1, BRK, true, 0, FL); run("brick", "z", X0, X0+WT, ZB+WT, ZF-WT, F2, EH+0.002, OP.w2, BRK, true, 0, F2);
  // a stone belt course between the storeys, the cornice under the eaves, the quoins at the corners
  for(const [y, h, o] of [[F2-0.15, 0.16, 0.05],[EH-0.12, 0.24, 0.08]]){
    B(X1-X0+2*o, h, 0.04+o, (X0+X1)/2, y, ZF+o/2, TRIM); B(X1-X0+2*o+0.006, h-0.004, 0.04+o, (X0+X1)/2, y, ZB-o/2, TRIM);
    B(0.04+o, h-0.008, ZF-ZB, X1+o/2, y, ZM, TRIM); B(0.04+o, h-0.008, ZF-ZB, X0-o/2, y, ZM, TRIM); }
  for(const [x, z] of [[X0, ZF],[X0, ZB],[X1, ZB]]) for(let y=FL+0.05; y<EH-0.4; y+=0.6){ const k=Math.round((y-FL)/0.6)%2;
    B(k ? 0.36 : 0.24, 0.26, 0.04, x+(x<1800 ? 1 : -1)*(k ? 0.14 : 0.08), y+0.13, z+(z>-1230 ? 0.02 : -0.02), STONE); }
  // the trim round each window: a stone lintel with its keystone, a sill, the glass set back, an oak sash bar across
  const OPall={s:OP.s1.concat(OP.s2), n:OP.n1.concat(OP.n2), e:OP.e1.concat(OP.e2), w:OP.w1.concat(OP.w2)};
  for(const [k, ops] of Object.entries(OPall)) for(const o of ops){ const xw=(k==="s" || k==="n"), sg=(k==="s" || k==="e") ? 1 : -1, F=k==="s" ? ZF : k==="n" ? ZB : k==="e" ? X1 : X0;
    const at=(w, h, d, a, y, off, col)=>xw ? B(w, h, d, a, y, F+sg*off, col) : B(d, h, w, F+sg*off, y, a, col), am=(o[0]+o[1])/2, ow=o[1]-o[0];
    at(ow+0.3, 0.3, 0.05, am, o[3]+0.16, 0.025, STONE); at(0.18, 0.36, 0.08, am, o[3]+0.16, 0.04, TRIM);
    if(o[4]!=="win") continue;
    at(ow+0.2, 0.08, 0.16, am, o[2]-0.04, 0.06, STONE);
    const gy0=F-sg*0.12; xw ? push("glass", planeGeo(ow-0.02, o[3]-o[2]-0.02, 0), am, (o[2]+o[3])/2, gy0, k==="s" ? 0 : Math.PI, "#ffffff")
                           : push("glass", planeGeo(ow-0.02, o[3]-o[2]-0.02, 0), gy0, (o[2]+o[3])/2, am, k==="e" ? Math.PI/2 : -Math.PI/2, "#ffffff");
    const by=o[2]+(o[3]-o[2])*0.62, bo=0.12-0.02;
    xw ? B(ow-0.01, 0.06, 0.04, am, by, F-sg*bo, OAKd) : B(0.04, 0.06, ow-0.01, F-sg*bo, by, am, OAKd);
    xw ? B(0.04, o[3]-o[2]-0.01, 0.04, am, (o[2]+o[3])/2, F-sg*(bo+0.045), OAKd) : B(0.04, o[3]-o[2]-0.01, 0.04, F-sg*(bo+0.045), (o[2]+o[3])/2, am, OAKd);
    // inside: an oak stool and the casing's head
    xw ? B(ow+0.16, 0.04, 0.2, am, o[2]-0.02, F-sg*(WT+0.06), OAK) : B(0.2, 0.04, ow+0.16, F-sg*(WT+0.06), o[2]-0.02, am, OAK);
    xw ? B(ow+0.2, 0.14, 0.04, am, o[3]+0.07, F-sg*(WT+0.025), OAK) : B(0.04, 0.14, ow+0.2, F-sg*(WT+0.025), o[3]+0.07, am, OAK); }
  // the front door's transom: a bar across the opening and a fan of glass over it
  B(1.84, 0.1, 0.12, 1800, FL+2.19, ZF-0.15, OAKd); push("glass", planeGeo(1.8, 0.68, 0), 1800, FL+2.59, ZF-0.14, 0, "#ffffff");
  for(const x of [1799.7, 1800.3]) B(0.04, 0.7, 0.04, x, FL+2.59, ZF-0.12, OAKd);
  B(2.4, 0.4, 0.08, 1800, FL+3.15, ZF+0.04, STONE);
  // the doors: a pair of oak leaves, both swinging in (the second hung turned half round, so it opens the other way)
  makeDoor(XF(1799.08, ZF-WT/2, 0), 0, FL+0.01, 0, NAME, true, 0, "vision", 0x5a3a22);
  makeDoor(XF(1800.92, ZF-WT/2-0.012, Math.PI), 0, FL+0.01, 0, NAME, false, 0, "vision", 0x5a3a22);
  addFlat(1799.08, 1800.92, ZF-WT-0.02, ZF+0.02, FL);

  // the partitions: the hall's two walls up both storeys, the wall between the fireside room and the stacks
  const P1=[[-1223.2, -1221.2, FL, FL+3.0],[-1233.2, -1231.2, FL, FL+3.0]], P1u=[[-1239.8, -1237.9, F2, C2+1]];
  const P2=[[-1223.6, -1221.8, FL, FL+2.6],[-1233.6, -1231.8, FL, FL+2.6]], P2u=[[-1238.9, -1237.3, F2, F2+2.3]];
  run("plaster", "z", XH0-0.1, XH0+0.1, IN.z0-0.01, IN.z1+0.01, FL, F2, P1, PLAS, true, 2, FL); run("plaster", "z", XH0-0.1, XH0+0.1, IN.z0-0.01, IN.z1+0.01, F2, C2, P1u, PLAS, true, 2, F2);
  run("plaster", "z", XH1-0.1, XH1+0.1, IN.z0-0.01, IN.z1+0.01, FL, F2, P2, PLAS, true, 2, FL); run("plaster", "z", XH1-0.1, XH1+0.1, IN.z0-0.01, IN.z1+0.01, F2, C2, P2u, PLAS, true, 2, F2);
  run("plaster", "x", ZST-0.1, ZST+0.1, XH1+0.1, IN.x1+0.01, FL, C1, [[1808.0, 1809.8, FL, FL+2.5]], PLAS, true, 2, FL);
  for(const o of P1) addFlat(XH0-0.12, XH0+0.12, o[0], o[1], FL); for(const o of P2) addFlat(XH1-0.12, XH1+0.12, o[0], o[1], FL);
  addFlat(1808.0, 1809.8, ZST-0.12, ZST+0.12, FL); addFlat(XH1-0.12, XH1+0.12, P2u[0][0], P2u[0][1], F2);
  // oak casings round the inner openings, on both faces
  const casing=(ax, c, a, b, y0, y1)=>{ for(const s of [-1, 1]){ const f=c+s*0.13;
    if(ax==="z"){ B(0.03, y1-y0+0.12, 0.12, f, (y0+y1+0.12)/2, a-0.066, OAK); B(0.03, y1-y0+0.12, 0.12, f, (y0+y1+0.12)/2, b+0.066, OAK); B(0.03, 0.14, b-a+0.36, f, y1+0.07, (a+b)/2, OAK); }
    else { B(0.12, y1-y0+0.12, 0.03, a-0.066, (y0+y1+0.12)/2, f, OAK); B(0.12, y1-y0+0.12, 0.03, b+0.066, (y0+y1+0.12)/2, f, OAK); B(b-a+0.36, 0.14, 0.03, (a+b)/2, y1+0.07, f, OAK); } } };
  for(const o of P1) casing("z", XH0, o[0], o[1], o[2], o[3]); for(const o of P2) casing("z", XH1, o[0], o[1], o[2], o[3]); casing("z", XH1, P2u[0][0], P2u[0][1], F2, F2+2.3); casing("x", ZST, 1808.0, 1809.8, FL, FL+2.5);

  // the liners: oak wainscot to 1.1 m, plaster above, each room its own colour
  const line=(x0, x1, z0, z1, y0, y1, ops, col, wains)=>{ const sides=[["x", z1-0.02, z1, x0, x1, ops.s||[], -1],["x", z0, z0+0.02, x0, x1, ops.n||[], 1],["z", x1-0.02, x1, z0+0.02, z1-0.02, ops.e||[], -1],["z", x0, x0+0.02, z0+0.02, z1-0.02, ops.w||[], 1]];
    for(const [ax, c0, c1, a, b, op, inn] of sides){ if(op===null) continue; const pad=ax==="z" ? 0.012 : 0;
      if(wains){ run("wood", ax, c0, c1, a, b, y0, y0+1.1, op, OAK, false, inn, y0); B(ax==="x" ? b-a : 0.05, 0.06, ax==="x" ? 0.05 : b-a-0.01, ax==="x" ? (a+b)/2 : (c0+c1)/2+inn*0.02, y0+1.13, ax==="x" ? (c0+c1)/2+inn*0.02 : (a+b)/2, OAKd); }
      run("plaster", ax, c0, c1, a, b, y0+(wains ? 1.1 : 0), y1-pad, op, col, false, inn, y0); } };
  const RRops={s:OP.s1.concat(OP.s2), n:OP.n1.concat(OP.n2), w:OP.w1.concat(OP.w2), e:null};
  line(IN.x0, XH0-0.1, IN.z0, IN.z1, FL, C2, RRops, "#5a6a52", true);
  line(XH0+0.1, XH1-0.1, IN.z0, IN.z1, FL, C2, {s:OP.s1.concat(OP.s2).filter(o=>o[0]>XH0 && o[1]<XH1), n:OP.n1.concat(OP.n2).filter(o=>o[0]>XH0 && o[1]<XH1), e:null, w:null}, "#a88a5a", true);
  line(XH1+0.1, IN.x1, ZST+0.1, IN.z1, FL, C1, {s:OP.s1.filter(o=>o[0]>XH1), e:OP.e1.filter(o=>o[0]>ZST), n:null, w:null}, "#6a3a32", true);
  line(XH1+0.1, IN.x1, IN.z0, ZST-0.1, FL, C1, {n:OP.n1.filter(o=>o[0]>XH1), e:OP.e1.filter(o=>o[1]<ZST), s:null, w:null}, "#7a6a4e", true);
  line(XH1+0.1, IN.x1, IN.z0, IN.z1, F2, C2, {s:OP.s2.filter(o=>o[0]>XH1), n:OP.n2.filter(o=>o[0]>XH1), e:OP.e2, w:null}, "#4a5a5e", true);

  // the floors: the upper east slab, the landing, the galleries; the ceiling over everything at C2, a slab between for the east rooms
  wallBox("plaster", XH1+0.09, IN.x1+0.01, IN.z0-0.01, IN.z1+0.01, C1, F2, PLAS, 0.6, F2);
  wallBox("wood", XH0+0.09, XH1-0.09, IN.z0-0.01, -1235.7, F2-0.3, F2, OAK, 0.6, F2); COL.pop();
  wallBox("wood", IN.x0-0.01, 1788.1, -1237.91, IN.z1+0.01, F2-0.25, F2, OAK, 0.6, F2);
  wallBox("wood", IN.x0-0.01, XH0-0.09, IN.z0-0.01, -1237.9, F2-0.262, F2, OAK, 0.6, F2);
  for(const c of COL.slice(-3)){ c.y0=c.y1-0.3; }
  wallBox("plaster", IN.x0-0.01, IN.x1+0.01, IN.z0-0.01, IN.z1+0.01, C2, C2+0.2, PLAS, 0.6, C2); COL.pop();
  addFlat(IN.x0, IN.x1, IN.z0, IN.z1, FL);
  addFlat(XH1+0.1, IN.x1, IN.z0, IN.z1, F2); addFlat(XH0+0.1, XH1-0.1, IN.z0, -1235.7, F2);
  addFlat(IN.x0, 1788.1, -1237.9, IN.z1, F2); addFlat(IN.x0, XH0-0.1, IN.z0, -1237.9, F2); addFlat(XH0-0.12, XH0+0.12, -1239.7, -1237.9, F2);
  // the coffers: walnut beams under the reading room's and the hall's ceiling, and under the east rooms'
  const coffers=(x0, x1, z0, z1, y, n, m)=>{ for(let i=1;i<n;i++) B(0.2, 0.26, z1-z0-0.01, x0+(x1-x0)*i/n, y-0.13, (z0+z1)/2, WAL);
    for(let j=1;j<m;j++) B(x1-x0-0.01, 0.2, 0.18, (x0+x1)/2, y-0.1, z0+(z1-z0)*j/m, WAL);
    B(x1-x0-0.01, 0.3, 0.12, (x0+x1)/2, y-0.15, z0+0.08, WAL); B(x1-x0-0.012, 0.3, 0.12, (x0+x1)/2, y-0.15, z1-0.08, WAL);
    B(0.12, 0.294, z1-z0-0.17, x0+0.08, y-0.147, (z0+z1)/2, WAL); B(0.12, 0.294, z1-z0-0.17, x1-0.08, y-0.147, (z0+z1)/2, WAL); };
  coffers(IN.x0+0.02, XH0-0.12, IN.z0+0.02, IN.z1-0.02, C2, 4, 8); coffers(XH0+0.12, XH1-0.12, -1235.7, IN.z1-0.02, C2, 3, 6);
  coffers(XH1+0.12, IN.x1-0.02, ZST+0.12, IN.z1-0.02, C1, 4, 4); coffers(XH1+0.12, IN.x1-0.02, IN.z0+0.02, ZST-0.12, C1, 4, 4); coffers(XH1+0.12, IN.x1-0.02, IN.z0+0.02, IN.z1-0.02, C2, 4, 8);

  // the floors' faces: oak parquet in the rooms, a marble check in the hall, a green carpet in the quiet room
  const floorMat=(draw, rep, po)=>{ const t=signTex(256, 256, draw); t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=4; return {t, rep, po}; };
  const parq=floorMat((c, W, H)=>{ for(let i=0;i<8;i++) for(let j=0;j<8;j++){ const x=i*32, y=j*32, a=(i+j)%2; c.fillStyle=["#6a4a2a","#5e4024","#73502e","#684628"][(i*3+j*5)%4]; c.fillRect(x, y, 32, 32);
      c.strokeStyle="rgba(30,15,5,0.45)"; c.lineWidth=1.2; for(let k=1;k<4;k++){ c.beginPath(); a ? (c.moveTo(x+k*8, y), c.lineTo(x+k*8, y+32)) : (c.moveTo(x, y+k*8), c.lineTo(x+32, y+k*8)); c.stroke(); } c.strokeRect(x, y, 32, 32); } }, 1.6);
  const marble=floorMat((c, W, H)=>{ for(let i=0;i<4;i++) for(let j=0;j<4;j++){ c.fillStyle=(i+j)%2 ? "#2a2826" : "#b8b0a0"; c.fillRect(i*64, j*64, 64, 64);
      c.strokeStyle=(i+j)%2 ? "rgba(200,190,170,0.12)" : "rgba(90,80,70,0.2)"; for(let k=0;k<3;k++){ c.beginPath(); c.moveTo(i*64+((k*37+i*11)%64), j*64); c.bezierCurveTo(i*64+20, j*64+30, i*64+50, j*64+20, i*64+((k*23+j*7)%64), j*64+64); c.stroke(); } } }, 1.2);
  const carpet=floorMat((c, W, H)=>{ c.fillStyle="#2a4a36"; c.fillRect(0, 0, W, H); for(let k=0;k<900;k++){ c.fillStyle="rgba("+(k%2 ? "0,0,0" : "120,140,90")+",0.08)"; c.fillRect((k*53)%W, (k*97)%H, 2, 2); }
      c.strokeStyle="rgba(180,150,80,0.25)"; c.lineWidth=2; for(let i=0;i<4;i++) for(let j=0;j<4;j++){ c.beginPath(); c.arc(i*64+32, j*64+32, 10, 0, 6.283); c.stroke(); } }, 1.0);
  const FLOORS=[[parq, IN.x0, XH0-0.1, IN.z0, IN.z1, FL],[marble, XH0+0.1, XH1-0.1, IN.z0, IN.z1, FL],[parq, XH1+0.1, IN.x1, IN.z0, IN.z1, FL],
    [carpet, XH1+0.1, IN.x1, IN.z0, IN.z1, F2],[parq, XH0+0.1, XH1-0.1, IN.z0, -1235.7, F2],[parq, IN.x0, 1788.1, -1237.9, IN.z1, F2],[parq, IN.x0, XH0-0.1, IN.z0, -1237.9, F2]];
  for(const [m, x0, x1, z0, z1, y] of FLOORS){ const t=m.t.clone(); t.needsUpdate=true; t.repeat.set((x1-x0)/m.rep, (z1-z0)/m.rep);
    const ms=new T.Mesh(new T.PlaneGeometry(x1-x0-0.02, z1-z0-0.02), new T.MeshStandardMaterial({map:t, roughness:0.55, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1}));
    ms.rotation.x=-Math.PI/2; ms.position.set((x0+x1)/2, y+0.008, (z0+z1)/2); ms.receiveShadow=true; ms.matrixAutoUpdate=false; ms.updateMatrix(); scene.add(ms); }

  /* ================================================================ the roof ================================================================ */
  { const th=Math.atan(RISE/((ZF-ZB)/2)), OV=0.5, run2=(ZF-ZB)/2+OV, Lr=run2/Math.cos(th);
    for(const s of [1, -1]){ const ez=ZM+s*run2, ey=RG-run2*Math.tan(th), mz=(ZM+ez)/2, my=(RG+ey)/2, nz=s*Math.sin(th), ny=Math.cos(th);
      push("shingle", boxGeo(X1-X0+1.0+(s<0 ? 0.014 : 0), 0.14, Lr), (X0+X1)/2, my-ny*0.07, mz-nz*0.07, 0, SLATE, s*th);
      B(X1-X0+1.04, 0.24, 0.05, (X0+X1)/2, ey-0.14, ez+s*0.03, OAKd); }
    B(X1-X0+1.06, 0.14, 0.4, (X0+X1)/2, RG+0.04, ZM, "#2a2a2c");
    for(let x=X0+1; x<X1; x+=1.2) ent(new T.ConeGeometry(0.05, 0.4, 6), x, RG+0.3, ZM, IRON);
    // the gables at each end, brick, a round window in each
    for(const [x1, s] of [[X0+WT, 1],[X1, -1]]){ const sh=new T.Shape(); sh.moveTo(ZB, EH+0.002); sh.lineTo(ZF, EH+0.002); sh.lineTo(ZM, RG-0.12); sh.lineTo(ZB, EH+0.002);
      const g=new T.ExtrudeGeometry(sh, {depth:WT, bevelEnabled:false}); g.applyMatrix4(new T.Matrix4().set(0,0,-1,x1, 0,1,0,0, 1,0,0,0, 0,0,0,1)); push("brick", g, 0, 0, 0, 0, BRK);
      const fx=s>0 ? X0 : X1; C(0.62, 0.06, fx-s*0.02, EH+RISE*0.42, ZM, STONE, 20, 0, 0, Math.PI/2); C(0.5, 0.04, fx-s*0.05, EH+RISE*0.42, ZM, "#2a3036", 20, 0, 0, Math.PI/2);
      // the barge boards with their gingerbread
      for(const sz of [1, -1]){ const a=V3(fx-s*0.04, EH-OV*Math.tan(th)-0.02, ZM+sz*run2), b=V3(fx-s*0.04, RG+0.02, ZM), d=b.clone().sub(a), Lb=d.length();
        ME.push({geo:boxGeo(0.05, Lb, 0.26), matrix:new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(V3(0,1,0), d.normalize()), V3(1,1,1)), color:new T.Color(TRIM)}); } } }
  // the cross gable over the door: a brick triangle on the front wall, its own little roof running back into the main one
  { const GX0=1795.4, GX1=1804.6, GR=EH+4.4, gm=(GX0+GX1)/2, sh=new T.Shape(); sh.moveTo(GX0, EH-0.05); sh.lineTo(GX1, EH-0.05); sh.lineTo(gm, GR); sh.lineTo(GX0, EH-0.05);
    push("brick", new T.ExtrudeGeometry(sh, {depth:WT+0.015, bevelEnabled:false}), 0, 0, ZF-WT, 0, BRK);
    const th=Math.atan((GR-EH)/((GX1-GX0)/2)), hl=(GX1-GX0)/2+0.4, Lc=hl/Math.cos(th), Lz=7.2;
    for(const s of [1, -1]){ const ex=gm+s*hl, ey=GR-hl*Math.tan(th); push("shingle", boxGeo(Lc, 0.12, Lz+(s<0 ? 0.014 : 0)), (gm+ex)/2-s*Math.sin(th)*0.06, (GR+ey)/2-Math.cos(th)*0.06, ZF+0.4-Lz/2, 0, SLATE, 0, -s*th);
      const a=V3(ex, ey-0.02, ZF+0.43), b=V3(gm, GR+0.02, ZF+0.43), d=b.clone().sub(a), Lb=d.length();
      ME.push({geo:boxGeo(0.26, Lb, 0.05), matrix:new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(V3(0,1,0), d.normalize()), V3(1,1,1)), color:new T.Color(TRIM)}); }
    // its window: an arched pair with a stone hood; the fishscale shingles in its peak
    for(const x of [gm-0.55, gm+0.55]){ B(0.8, 1.6, 0.05, x, EH+1.4, ZF+0.02, STONE); B(0.66, 1.46, 0.04, x, EH+1.4, ZF+0.045, "#2a3036"); }
    for(let r=0;r<4;r++){ const y=EH+2.6+r*0.32, hw=(GR-y)/Math.tan(th)-0.15; if(hw<0.2) break; for(let x=gm-hw; x<gm+hw; x+=0.24) C(0.12, 0.02, x, y, ZF+0.02, TRIM, 8, Math.PI/2, 0, 0); } }
  // the chimneys: one on the west wall, one on the east, corbelled caps and pots
  for(const [x, z, s] of [[X0-0.45, ZST, -1],[X1+0.45, -1224, 1]]){ const top=RG+1.4;
    wallBox("brick", x-0.45, x+0.45, z-0.9, z+0.9, Y-0.4, top, BRK, 0.6, Y); B(1.1, 0.14, 2.0, x, top+0.02, z, STONE); B(1.0, 0.1, 1.9, x, top-0.4, z, STONE);
    for(const o of [-0.4, 0.4]) CN(0.11, 0.14, 0.5, x, top+0.33, z+o, "#8a4a36", 10); }

  /* ================================================================ the turret ================================================================ */
  { const TX=1815.49, TZ=-1216.51, AP=2.0, FW=2*AP*Math.tan(Math.PI/8)+0.03, TT=EH+2.6;
    for(let k=0;k<8;k++){ const a=(225+45*k)*Math.PI/180, nx=Math.cos(a), nz=Math.sin(a), ry=Math.atan2(nx, nz);
      push("brick", boxGeo(FW, TT-Y+0.4, 0.26), TX+nx*(AP-0.13), (TT+Y-0.4)/2, TZ+nz*(AP-0.13), ry, BRK);
      addColOB(TX+nx*(AP-0.13), TZ+nz*(AP-0.13), ry, FW/2, 0.13, Y-0.5, TT);
      { const bt=FL-0.15+(k%2)*0.006; push("concrete", boxGeo(FW+0.1, bt-Y+0.4, 0.1), TX+nx*(AP+0.03), (bt+Y-0.4)/2, TZ+nz*(AP+0.03), ry, STONE); }
      if(k===0) continue;
      for(const [y0, y1] of [[FL+0.9, FL+3.1],[F2+0.6, F2+2.6]]){ const px=TX+nx*(AP+0.01), pz=TZ+nz*(AP+0.01);
        push("tint", planeGeo(0.7, y1-y0, 0), px+nx*0.012, (y0+y1)/2, pz+nz*0.012, ry, "#ffffff");
        B(0.9, 0.24, 0.06, px+nx*0.03, y1+0.12, pz+nz*0.03, STONE, ry); B(0.86, 0.07, 0.12, px+nx*0.06, y0-0.04, pz+nz*0.06, STONE, ry);
        B(0.05, y1-y0, 0.05, px+nx*0.025, (y0+y1)/2, pz+nz*0.025, OAKd, ry); } }
    for(const y of [F2-0.15, TT-0.1]) C(AP/Math.cos(Math.PI/8)+0.08, y===TT-0.1 ? 0.24 : 0.16, TX, y, TZ, TRIM, 8, 0, Math.PI/8, 0);
    ent(new T.ConeGeometry(AP/Math.cos(Math.PI/8)+0.25, 7.4, 8), TX, TT+3.7, TZ, SLATE, 0, Math.PI/8, 0);
    C(0.05, 1.4, TX, TT+7.9, TZ, "#4a7a6a", 8); S(0.16, TX, TT+7.7, TZ, "#4a7a6a");
    // the neck that joins it to the corner of the house
    push("brick", boxGeo(1.6, TT-Y-0.6, 0.34), 1814.04, (TT+Y-0.4)/2-0.3, -1217.96, Math.PI*0.75, BRK); }

  /* ================================================================ the porch ================================================================ */
  { const PX0=1786.0, PX1=1812.4, PZ0=ZF+0.04, PZ1=ZF+2.7, PF=FL-0.03, PT=FL+3.55, PL=FL+3.05, SX0=1798.4, SX1=1801.6;
    LIBRARY.PF=PF;
    for(let x=PX0, k=0; x<PX1-0.01; x+=0.14, k++) B(0.13, 0.05, PZ1-PZ0, x+0.07, PF-0.025, (PZ0+PZ1)/2, k%5 ? "#6a5a48" : "#5e5040");
    B(PX1-PX0, PF-Y+0.25, 0.05, (PX0+PX1)/2, (PF-0.05+Y-0.3)/2, PZ1-0.03, "#3a4a3a"); B(0.05, PF-Y+0.25, PZ1-PZ0, PX0+0.03, (PF-0.05+Y-0.3)/2, (PZ0+PZ1)/2, "#3a4a3a");
    B(0.05, PF-Y+0.25, PZ1-PZ0, PX1-0.03, (PF-0.05+Y-0.3)/2, (PZ0+PZ1)/2, "#3a4a3a");
    addFlat(PX0, PX1, ZF, PZ1, PF);
    // the steps down to the walk: four risers
    { const n=4, rs=(PF-Y)/n; for(let k=0;k<n;k++) push("concrete", boxGeo(SX1-SX0+0.3, PF-k*rs-Y+0.3-0.012, 0.32+0.004), (SX0+SX1)/2, (PF-k*rs-0.012+Y-0.3)/2, PZ1+0.16+k*0.32, 0, STONE);
      addRamp(SX0-0.15, SX1+0.15, PZ1, PZ1+n*0.32, "z", PZ1, PZ1+n*0.32, PF, Y);
      for(const x of [SX0-0.2, SX1+0.2]){ B(0.06, 0.06, n*0.36, x, (PF+Y)/2+0.85, PZ1+n*0.16, IRON, 0); } }
    // the posts, turned; the rail between them; the frieze of spindles under the beam; brackets
    const posts=[PX0+0.12, 1789.6, 1793.4, 1797.6, SX0-0.1, SX1+0.1, 1802.4, 1806.6, 1810.0, PX1-0.12];
    for(const x of posts){ const z=PZ1-0.14; B(0.2, 0.2, 0.2, x, PF+0.1, z, TRIM); C(0.07, PL-PF-0.5, x, (PF+PL)/2, z, TRIM, 10); S(0.1, x, PF+0.9, z, TRIM); S(0.09, x, PL-0.45, z, TRIM);
      B(0.18, 0.2, 0.18, x, PL-0.12, z, TRIM); addCol(x-0.1, x+0.1, z-0.1, z+0.1, PF, PL);
      for(const s of [-1, 1]) if((s<0 && x>PX0+0.2) || (s>0 && x<PX1-0.2)) ent(boxGeo(0.04, 0.5, 0.04), x+s*0.22, PL-0.28, z, TRIM, 0, 0, s*0.75); }
    for(let i=0;i<posts.length-1;i++){ const a=posts[i]+0.11, b=posts[i+1]-0.11, z=PZ1-0.14; if(a>=SX0-0.2 && b<=SX1+0.2) continue;
      B(b-a, 0.07, 0.08, (a+b)/2, PF+0.92, z, TRIM); B(b-a, 0.05, 0.06, (a+b)/2, PF+0.1, z, TRIM); for(let x=a+0.09; x<b-0.05; x+=0.13) C(0.018, 0.76, x, PF+0.505, z, TRIM, 6);
      B(b-a, 0.05, 0.06, (a+b)/2, PL-0.6, z, TRIM); for(let x=a+0.06; x<b-0.03; x+=0.09) C(0.012, 0.3, x, PL-0.43, z, TRIM, 5);
      addCol(a, b, z-0.06, z+0.06, PF, PF+1.0); }
    for(const x of [PX0+0.04, PX1-0.04]){ B(0.06, 0.07, PZ1-PZ0-0.3, x, PF+0.92, (PZ0+PZ1)/2-0.1, TRIM); for(let z=PZ0+0.15; z<PZ1-0.25; z+=0.13) C(0.018, 0.76, x, PF+0.505, z, TRIM, 6); addCol(x-0.05, x+0.05, PZ0, PZ1, PF, PF+1.0); }
    B(PX1-PX0+0.3, 0.3, 0.22, (PX0+PX1)/2, PL+0.15, PZ1-0.14, "#3a4a3a");
    { const th=Math.atan2(PT-PL, PZ1-PZ0), Lr=Math.hypot(PT-PL, PZ1-PZ0+0.4); push("shingle", boxGeo(PX1-PX0+0.5, 0.1, Lr), (PX0+PX1)/2, (PT+PL)/2+0.32, (PZ0+PZ1)/2+0.2, 0, SLATE, th);
      B(PX1-PX0+0.3, 0.03, PZ1-PZ0-0.2, (PX0+PX1)/2, PL+0.32, (PZ0+PZ1)/2-0.08, "#5a6a6a"); }
    addRoof(PX0-0.3, PX1+0.3, ZF, PZ1+0.3, PT+0.3);
    // the porch's furniture: two rockers looking out at the road, a table between, a fern in a pot at each end
    for(const x of [1790.6, 1792.2]){ const z=ZF+1.4, f=L(x, z, Math.PI);
      LB(f, Math.PI, 0.5, 0.05, 0.48, 0, PF+0.42, 0, "#2a3a2a"); LB(f, Math.PI, 0.5, 0.62, 0.05, 0, PF+0.78, 0.23, "#2a3a2a");
      for(const sx of [-0.23, 0.23]){ LB(f, Math.PI, 0.04, 0.05, 0.62, sx, PF+0.62, 0.0, "#2a3a2a"); const p=f(sx, 0); ent(boxGeo(0.04, 0.04, 0.7), p[0], PF+0.04, p[1], "#2a3a2a", 0.0, Math.PI, 0); }
      addCol(x-0.28, x+0.28, z-0.3, z+0.3, PF, PF+0.45); LIBRARY.seats.push(addSeat(x, z+0.02, PF, Math.PI, "A ROCKER ON THE PORCH")); }
    C(0.25, 0.04, 1791.4, PF+0.5, ZF+1.1, "#2a3a2a", 14); C(0.03, 0.48, 1791.4, PF+0.25, ZF+1.1, "#2a3a2a", 6); addCol(1791.2, 1791.6, ZF+0.9, ZF+1.3, PF, PF+0.5);
    for(const x of [PX0+0.6, PX1-0.6]){ CN(0.22, 0.16, 0.42, x, PF+0.21, ZF+0.5, "#7a4a3a", 12); S(0.36, x, PF+0.62, ZF+0.5, "#3a5a2a"); addCol(x-0.25, x+0.25, ZF+0.25, ZF+0.75, PF, PF+0.9); }
    // a lamp either side of the door, and the brass plate
    for(const x of [1798.6, 1801.4]){ B(0.12, 0.12, 0.06, x, FL+2.3, ZF+0.04, BRASS); CN(0.1, 0.07, 0.3, x, FL+2.45, ZF+0.16, "#2a2a28", 8); push("winwarm", new T.CylinderGeometry(0.075, 0.055, 0.24, 8), x, FL+2.45, ZF+0.16, 0, "#ffffff"); }
    signPanel(0.46, 0.3, signTex(276, 180, (c, W, H)=>{ c.fillStyle="#b89a4a"; c.fillRect(0, 0, W, H); c.strokeStyle="#5a4a2a"; c.lineWidth=5; c.strokeRect(9, 9, W-18, H-18);
      say(c, "FREE TO ALL", W/2, H*0.36, W*0.76, H*0.2, "#3a2a12"); say(c, "OPEN DAILY", W/2, H*0.64, W*0.76, H*0.17, "#3a2a12"); }), 1801.65, FL+1.45, ZF+0.025, 0);
    const PL0={x:1800, y:PL-0.2, z:ZF+1.35, color:0xffd8a0, intensity:0, dist:9, decay:1.5}; LAMPS.push(PL0); LIBRARY.lamps.push(PL0); }

  /* ================================================================ the grounds ================================================================ */
  { const gy=(x, z)=>Terrain.groundAt(x, z), EZ=RZ-5.6;
    // the walk from the road's edge to the steps; an iron fence along the front with a gate at the walk
    const sd=sdUnion([SD_rect(1798.9, 1801.1, -1214.0, EZ+0.3), SD_rect(1796.0, 1804.0, -1214.2, -1212.6)], 0.8);
    const g=sdPaveGeo(sd, 1795, 1805, -1215, EZ+0.6, 0.2, 0.66), P=g.attributes.position;
    for(let k=0;k<P.count;k++) P.setY(k, gy(P.getX(k), P.getZ(k))-Y+0.042);
    push("walkflat", g, 0, Y, 0, 0, "#a8a498");
    const FZ=-1208.8;
    for(const [a, b] of [[1772, 1798.6],[1801.4, 1819]]){ for(let x=a; x<=b+0.01; x+=0.14) C(0.012, 1.1, x, gy(x, FZ)+0.55, FZ, IRON, 5);
      for(const y of [0.12, 1.0]) B(b-a, 0.04, 0.03, (a+b)/2, Y+y, FZ, IRON);
      for(let x=a; x<=b+0.01; x+=2.6){ B(0.08, 1.3, 0.08, x, Y+0.65, FZ, IRON); S(0.06, x, Y+1.34, FZ, IRON); }
      for(const x of [a, b]){ B(0.34, 1.5, 0.34, x, Y+0.75, FZ, "#8a4a3a"); B(0.42, 0.08, 0.42, x, Y+1.54, FZ, STONE); }
      addCol(a, b, FZ-0.05, FZ+0.05, Y-0.5, Y+1.2); }
    for(const [x0, z0, x1, z1] of [[1772, FZ, 1772, -1246],[1826, -1216, 1826, -1246],[1772, -1246, 1826, -1246]]){ const Lf=Math.hypot(x1-x0, z1-z0), ax=x0===x1;
      for(let t=0;t<=Lf;t+=0.14){ const x=ax ? x0 : x0+t, z=ax ? z0-t : z0; C(0.012, 1.1, x, gy(x, z)+0.55, z, IRON, 5); }
      for(const y of [0.12, 1.0]) B(ax ? 0.03 : Lf, 0.04, ax ? Lf : 0.03, (x0+x1)/2, gy((x0+x1)/2, (z0+z1)/2)+y, (z0+z1)/2, IRON);
      ax ? addCol(x0-0.05, x0+0.05, Math.min(z0, z1), Math.max(z0, z1), Y-0.5, Y+1.2) : addCol(x0, x1, z0-0.05, z0+0.05, Y-0.5, Y+1.2); }
    // the gate, standing open
    for(const s of [-1, 1]){ const hx=1800+s*1.4; ent(boxGeo(1.2, 1.1, 0.04), hx-s*0.1, Y+0.6, FZ+0.55, IRON, 0, s*1.35, 0); }
    // the sign on its stone plinth, in front of its posts, facing the road
    { const sx=1806.6, sz=-1207.6; B(2.6, 0.5, 0.5, sx, Y+0.25, sz-0.1, STONE); for(const o of [-1.1, 1.1]) B(0.16, 1.4, 0.16, sx+o, Y+1.15, sz-0.24, "#3a2a1a");
      B(2.5, 1.08, 0.06, sx, Y+1.25, sz-0.14, "#3a2a1a"); addCol(sx-1.3, sx+1.3, sz-0.36, sz+0.16, Y-0.5, Y+1.8);
      const T3=["THE AINSWORTH", "FREE LIBRARY", "EST. 1889 · READING ROOM OPEN DAILY"];
      signPanel(2.36, 0.96, signTex(708, 288, (c, W, H)=>{ c.fillStyle="#1e3a2a"; c.fillRect(0, 0, W, H); c.strokeStyle="#c8a850"; c.lineWidth=H*0.025; c.strokeRect(H*0.06, H*0.06, W-H*0.12, H*0.88);
        say(c, T3[0], W/2, H*0.27, W*0.78, H*0.2, "#d8c070", "700", "Georgia, serif"); say(c, T3[1], W/2, H*0.5, W*0.78, H*0.2, "#d8c070", "700", "Georgia, serif");
        say(c, T3[2], W/2, H*0.74, W*0.72, H*0.1, "#c8b890", "600", "Georgia, serif"); }), sx, Y+1.25, sz-0.1, 0); }
    // lamps along the walk: iron posts with globes
    for(const z of [-1210.6, -1213.6]) for(const x of [1798.2, 1801.8]){ const gg=gy(x, z); C(0.05, 2.6, x, gg+1.3, z, IRON, 8); C(0.09, 0.2, x, gg+0.1, z, IRON, 8);
      push("chapel_globe", new T.SphereGeometry(0.16, 12, 10), x, gg+2.72, z, 0, "#ffffff"); addCol(x-0.06, x+0.06, z-0.06, z+0.06, gg-0.5, gg+2.6);
      if(x<1800){ const Lm={x:x, y:gg+2.7, z:z, color:0xffe0b0, intensity:0, dist:12, decay:1.4}; LAMPS.push(Lm); LIBRARY.lamps.push(Lm); } }
    // beds of boxwood along the front of the porch, a bench under the oak on the lawn, two benches facing the road
    for(const [a, b] of [[1786.4, 1797.8],[1802.2, 1812.0]]){ B(b-a, 0.16, 0.9, (a+b)/2, Y+0.08, ZF+3.3, "#4a3a2a"); for(let x=a+0.4; x<b-0.2; x+=0.8) S(0.4, x, Y+0.45, ZF+3.3, "#2e4a2a"); addCol(a, b, ZF+2.85, ZF+3.75, Y-0.5, Y+0.8); }
    for(const [x, z] of [[1782.0, -1213.0],[1818.0, -1213.0]]){ const f=L(x, z, Math.PI);
      for(let i=0;i<4;i++) LB(f, Math.PI, 1.6, 0.04, 0.09, 0, Y+0.44, -0.18+i*0.11, "#5a4a32");
      for(let i=0;i<3;i++) LB(f, Math.PI, 1.6, 0.09, 0.03, 0, Y+0.6+i*0.13, 0.2, "#5a4a32");
      for(const sx of [-0.7, 0.7]){ LB(f, Math.PI, 0.06, 0.44, 0.44, sx, Y+0.22, 0, IRON); LB(f, Math.PI, 0.05, 0.45, 0.05, sx, Y+0.66, 0.2, IRON); }
      addCol(x-0.82, x+0.82, z-0.25, z+0.25, Y-0.5, Y+0.46); LIBRARY.seats.push(addSeat(x, z, Y, Math.PI, "A BENCH ON THE LIBRARY'S LAWN")); }
    // trees on the lawn: two old oaks and maples, kept off the walk and the house
    const tree=(sp, x, z, s)=>{ if(FOREST.plant(sp, x, z, {scale:s})===false) return; const r0=0.26*s, g0=gy(x, z); addCol(x-r0, x+r0, z-r0, z+r0, g0-0.5, g0+6); };
    tree("lawn", 1779.0, -1218.0, 1.15); tree("lawn", 1823.5, -1226.0, 1.05); tree("lawn", 1777.5, -1236.0, 1.0); tree("edge", 1824.0, -1240.0, 0.95);
    addZone(1772, 1826, -1246, FZ, Y-2, Y+30, "THE AINSWORTH FREE LIBRARY · THE GROUNDS"); }

  /* ================================================================ the hall ================================================================ */
  addZone(IN.x0, IN.x1, IN.z0, IN.z1, FL-0.5, C2+0.2, NAME, true);
  addZone(XH0+0.1, XH1-0.1, IN.z0, IN.z1, FL-0.5, C2, NAME+" · THE HALL", true);
  // the grand stair: 24 risers up the middle of the hall to the landing at the back, a red runner, a turned balustrade each side
  { const SX0=1798.8, SX1=1801.2, Z0=-1228.5, n=24, rs=(F2-FL)/n, tr=0.3, Z1=Z0-n*tr;
    for(let k=0;k<n;k++){ const zt=Z0-k*tr, yt=FL+(k+1)*rs;
      B(SX1-SX0, yt-FL-0.04, tr+0.004, (SX0+SX1)/2, FL+(yt-FL-0.04)/2, zt-tr/2, OAKd);
      B(SX1-SX0+0.04, 0.04, tr+0.03, (SX0+SX1)/2, yt-0.02, zt-tr/2+0.015, OAK);
      B(1.3, 0.012, tr+0.032, (SX0+SX1)/2, yt+0.006, zt-tr/2+0.015, "#6a1e1e"); B(1.3, rs-0.05, 0.012, (SX0+SX1)/2, yt-rs/2-0.02, zt+0.024, "#6a1e1e"); }
    addRamp(SX0, SX1, Z1, Z0, "z", Z0, Z1, FL, F2);
    for(const x of [SX0-0.05, SX1+0.05]){ const a=V3(x, FL+0.95, Z0+0.1), b=V3(x, F2+0.95, Z1), d=b.clone().sub(a), Lh=d.length();
      ME.push({geo:boxGeo(0.09, Lh, 0.1), matrix:new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(V3(0,1,0), d.normalize()), V3(1,1,1)), color:new T.Color(WAL)});
      for(let k=0;k<n;k++){ const zt=Z0-k*tr-tr/2, yt=FL+(k+1)*rs; C(0.02, 0.9, x, yt+0.45, zt, OAK, 6); }
      B(0.2, 1.3, 0.2, x, FL+0.65, Z0+0.12, WAL); S(0.13, x, FL+1.38, Z0+0.12, WAL);
      addCol(x-0.05, x+0.05, Z1, Z0+0.22, FL-0.5, F2+1.0); }
    // under the stair: panelled oak, a door to the closet
    for(const x of [SX0-0.02, SX1+0.02]) for(let k=0;k<n;k+=3){ const zt=Z0-k*tr-tr*1.5, yt=FL+(k+1)*rs; B(0.02, yt-FL-0.2, 0.7, x+(x<1800 ? -0.01 : 0.01), FL+(yt-FL-0.2)/2+0.05, zt, WAL); }
    addCol(SX0, SX1, Z1, Z0, FL-0.5, FL+0.05);
    // the landing's rail, either side of the stair's head; the landing's window seat
    for(const [a, b] of [[XH0+0.1, SX0-0.05],[SX1+0.05, XH1-0.1]]){ const z=Z1-0.05; B(b-a, 0.08, 0.1, (a+b)/2, F2+0.96, z, WAL); for(let x=a+0.08; x<b-0.04; x+=0.12) C(0.02, 0.9, x, F2+0.47, z, OAK, 6);
      addCol(a, b, z-0.05, z+0.05, F2-0.3, F2+1.0); }
    B(1.8, 0.45, 0.5, 1800, F2+0.225, IN.z0+0.27, OAK); RB(1.7, 0.1, 0.46, 1800, F2+0.5, IN.z0+0.27, "#5a2a2a"); addCol(1799.1, 1800.9, IN.z0, IN.z0+0.52, F2-0.3, F2+0.5);
    for(const x of [1799.6, 1800.4]) LIBRARY.seats.push(addSeat(x, IN.z0+0.3, F2, Math.PI, "THE WINDOW SEAT ON THE LANDING", false, 0.62));
    addZone(XH0+0.1, XH1-0.1, IN.z0, Z1, F2-0.3, C2, NAME+" · THE LANDING", true);
    LIBRARY.stair={x:1800, z0:Z0, z1:Z1}; }
  // the circulation desk, east of the door: a curved oak counter, its brass rail, the date stamp and the card file, a green lamp
  { const dx=1802.6, dz=-1226.3; B(0.5, 1.05, 3.0, dx-0.55, FL+0.525, dz, OAK); B(1.4, 1.05, 0.5, dx+0.1, FL+0.525, dz+1.25, OAK); B(1.4, 1.05, 0.5, dx+0.1, FL+0.525, dz-1.25, OAK);
    B(0.62, 0.05, 3.1, dx-0.55, FL+1.075, dz, WAL); B(1.5, 0.05, 0.62, dx+0.1, FL+1.075, dz+1.25, WAL); B(1.5, 0.05, 0.62, dx+0.1, FL+1.075, dz-1.25, WAL);
    for(let k=0;k<6;k++) B(0.02, 0.6, 0.36, dx-0.81, FL+0.5, dz-1.25+k*0.5, OAKd);
    C(0.015, 3.0, dx-0.84, FL+0.25, dz, BRASS, 6, Math.PI/2, 0, 0);
    addCol(dx-0.8, dx-0.3, dz-1.5, dz+1.5, FL-0.5, FL+1.1); addCol(dx-0.6, dx+0.8, dz+1.0, dz+1.5, FL-0.5, FL+1.1); addCol(dx-0.6, dx+0.8, dz-1.5, dz-1.0, FL-0.5, FL+1.1);
    B(0.3, 0.12, 0.2, dx-0.55, FL+1.16, dz+0.4, "#3a3a3a"); B(0.26, 0.16, 0.4, dx-0.55, FL+1.18, dz-0.5, OAKd);
    C(0.012, 0.3, dx-0.5, FL+1.25, dz+0.9, BRASS, 6); ent(new T.CylinderGeometry(0.08, 0.13, 0.1, 12, 1, true), dx-0.5, FL+1.42, dz+0.9, GREEN); push("rn_glow", new T.SphereGeometry(0.04, 8, 6), dx-0.5, FL+1.38, dz+0.9, 0, "#ffffff");
    // the librarian's chair behind it
    const f=L(dx+0.1, dz, -Math.PI/2); LB(f, -Math.PI/2, 0.46, 0.05, 0.46, 0, FL+0.46, 0, OAK); LB(f, -Math.PI/2, 0.46, 0.5, 0.04, 0, FL+0.75, 0.22, OAK); }
  // the card catalogue west of the door: two oak cabinets of little drawers, brass pulls
  for(const z of [-1225.0, -1227.0]){ const x=XH0+0.42; B(0.6, 1.3, 1.6, x, FL+0.65, z, OAK); B(0.66, 0.05, 1.66, x, FL+1.325, z, WAL);
    for(let i=0;i<6;i++) for(let j=0;j<4;j++){ const yy=FL+0.2+j*0.28, zz=z-0.6+i*0.24; B(0.02, 0.24, 0.21, x+0.31, yy, zz, OAKd); B(0.02, 0.04, 0.07, x+0.325, yy+0.06, zz, BRASS); }
    addCol(x-0.3, x+0.33, z-0.8, z+0.8, FL-0.5, FL+1.35); }
  // the hall's things: a long runner, the bust on its plinth, the umbrella stand, a portrait of the founder over the desk
  push("den_rug", new T.PlaneGeometry(1.4, 8.6), 1800, FL+0.016, -1223.0, 0, "#ffffff", -Math.PI/2, 0);
  { const bx2=1797.0, bz=-1220.0; B(0.5, 1.1, 0.5, bx2, FL+0.55, bz, "#5a5a54"); S(0.18, bx2, FL+1.42, bz, "#7a7468"); B(0.34, 0.16, 0.2, bx2, FL+1.2, bz, "#7a7468"); addCol(bx2-0.27, bx2+0.27, bz-0.27, bz+0.27, FL-0.5, FL+1.6); }
  CN(0.14, 0.12, 0.6, 1803.3, FL+0.3, -1218.9, "#3a3a34", 10);
  { const px=XH1-0.12, pz=-1226.3; B(0.04, 1.2, 0.95, px, FL+2.6, pz, "#8a6a2a");
    signPanel(0.84, 1.08, signTex(336, 432, (c, W, H)=>{ const g=c.createRadialGradient(W/2, H*0.4, 10, W/2, H*0.5, W); g.addColorStop(0, "#4a3a2a"); g.addColorStop(1, "#1a1410"); c.fillStyle=g; c.fillRect(0, 0, W, H);
      c.fillStyle="#1a1a1e"; c.beginPath(); c.moveTo(W*0.2, H); c.quadraticCurveTo(W*0.5, H*0.52, W*0.8, H); c.fill(); c.fillStyle="#b8906a"; c.beginPath(); c.ellipse(W/2, H*0.4, W*0.14, H*0.13, 0, 0, 6.283); c.fill();
      c.fillStyle="#8a8a84"; c.beginPath(); c.ellipse(W/2, H*0.5, W*0.12, H*0.07, 0, 0, Math.PI); c.fill(); c.fillStyle="#d8d0c0"; c.fillRect(W*0.44, H*0.62, W*0.12, H*0.08); }), px-0.03, FL+2.6, pz, -Math.PI/2);
    signPanel(0.6, 0.12, signTex(300, 60, (c, W, H)=>{ c.fillStyle="#b89a4a"; c.fillRect(0, 0, W, H); say(c, "JOSIAH AINSWORTH 1821–1897", W/2, H/2, W*0.84, H*0.6, "#3a2a12", "600"); }), px-0.03, FL+1.95, pz, -Math.PI/2); }

  /* ================================================================ books: shelves along a wall ================================================================ */
  const books=(w, h, d, x, y, z, ry, band)=>{ const g=new T.BoxGeometry(w, h, d), uv=g.attributes.uv, u0=q()*4;
    for(let i=0;i<uv.count;i++){ const f=(i/4)|0;
      if(f===4){ const lu=uv.getX(i), lv=uv.getY(i); uv.setXY(i, u0+lu*w/0.62, (3-band)/5+0.2*(0.03+lv*0.94)+0.2); }
      else uv.setXY(i, 0.5+uv.getX(i)*0.01, 0.06+uv.getY(i)*0.02); }
    BE.push({geo:g, matrix:new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), V3(1,1,1)), color:BW}); };
  // a case along ax from a0 to a1, its back at c, open toward n; from y0, h tall, d deep
  const shelves=(ax, a0, a1, c, n, y0, h, d, solid)=>{ const L2=a1-a0; if(L2<0.3) return;
    const put=(w, hh, dd, a, y, cc, col)=>ax==="x" ? B(w, hh, dd, a, y, cc, col) : B(dd, hh, w, cc, y, a, col);
    const ryF=ax==="x" ? (n>0 ? 0 : Math.PI) : (n>0 ? Math.PI/2 : -Math.PI/2), am=(a0+a1)/2, nb=Math.max(1, Math.round(L2/0.9));
    put(L2, h-0.02, 0.02, am, y0+(h-0.02)/2, c+n*0.011, OAKd);
    for(let i=0;i<=nb;i++){ const e=a0+0.014+(L2-0.028)*i/nb; put(0.028, h-0.03, d, e, y0+(h-0.03)/2, c+n*d/2, OAK); }
    put(L2+0.06, 0.06, d+0.05, am, y0+h-0.01, c+n*(d/2+0.025), WAL); put(L2-0.05, 0.1, 0.02, am, y0+0.05, c+n*(d-0.01), OAKd);
    for(let y=0.12; y<h-0.3; y+=0.33){ put(L2-0.06, 0.022, d-0.03, am, y0+y, c+n*(0.02+(d-0.03)/2), OAK);
      const bh=Math.min(0.27, h-y-0.08); if(bh<0.12) continue;
      for(let i=0;i<nb;i++){ const s0=a0+0.03+(L2-0.06)*i/nb, s1=a0+0.03+(L2-0.06)*(i+1)/nb-0.03, ww=s1-s0-0.01, bc=c+n*(0.03+(d-0.09)/2), bm=(s0+s1)/2;
        ax==="x" ? books(ww, bh, d-0.09, bm, y0+y+0.011+bh/2, bc, ryF, (q()*4)|0) : books(ww, bh, d-0.09, bc, y0+y+0.011+bh/2, bm, ryF, (q()*4)|0); } }
    if(solid!==false) ax==="x" ? addCol(a0, a1, Math.min(c, c+n*d), Math.max(c, c+n*d), y0-0.05, y0+h) : addCol(Math.min(c, c+n*d), Math.max(c, c+n*d), a0, a1, y0-0.05, y0+h); };
  // between a wall's openings: runs [a, b] along it clear of ops by m
  const between=(a, b, ops, m)=>{ const out=[]; let u=a; for(const o of ops.slice().sort((x, y)=>x[0]-y[0])){ if(o[0]-m>u+0.3) out.push([u, o[0]-m]); u=Math.max(u, o[1]+m); } if(b-u>0.3) out.push([u, b]); return out; };

  /* ================================================================ the reading room ================================================================ */
  addZone(IN.x0, XH0-0.1, IN.z0, IN.z1, FL-0.5, C2, NAME+" · THE READING ROOM", true);
  // shelves on the west wall either side of the fire and between the windows, and on the north wall; up on the gallery the same
  for(const [a, b] of between(IN.z0+0.02, IN.z1-0.02, OP.w1.concat([[-1230.2, -1227.8]]), 0.12)) shelves("z", a, b, IN.x0+0.02, 1, FL, 2.6, 0.36);
  for(const [a, b] of between(IN.x0+0.4, XH0-0.12, OP.n1, 0.12)) shelves("x", a, b, IN.z0+0.02, 1, FL, 2.6, 0.36);
  for(const [a, b] of between(IN.z0+2.0, IN.z1-0.02, OP.w2, 0.12)) shelves("z", a, b, IN.x0+0.02, 1, F2, 2.3, 0.34);
  for(const [a, b] of between(IN.x0+0.4, XH0-0.12, OP.n2, 0.12)) shelves("x", a, b, IN.z0+0.02, 1, F2, 2.3, 0.34);
  // the gallery: iron columns down to the floor, a cast rail along its edge, brackets under it
  { const GE=1788.1, GN=-1237.9;
    for(let z=IN.z1-0.5; z>GN; z-=3.0){ C(0.07, F2-0.25-FL, GE-0.1, (FL+F2-0.25)/2, z, IRON, 10); B(0.2, 0.08, 0.2, GE-0.1, FL+0.04, z, IRON); addCol(GE-0.18, GE-0.02, z-0.08, z+0.08, FL-0.5, F2-0.25); }
    for(let x=1790.6; x<XH0-0.5; x+=2.6){ C(0.07, F2-0.25-FL, x, (FL+F2-0.25)/2, GN+0.1, IRON, 10); B(0.2, 0.08, 0.2, x, FL+0.04, GN+0.1, IRON); addCol(x-0.08, x+0.08, GN+0.02, GN+0.18, FL-0.5, F2-0.25); }
    B(0.12, 0.3, IN.z1-GN-0.01, GE-0.04, F2-0.4, (IN.z1+GN)/2, WAL); B(XH0-0.1-GE, 0.3, 0.12, (GE+XH0-0.1)/2, F2-0.4, GN+0.04, WAL);
    const rail=(ax, a, b, c)=>{ const am=(a+b)/2; ax==="z" ? B(0.07, 0.07, b-a, c, F2+0.98, am, WAL) : B(b-a, 0.07, 0.07, am, F2+0.98, c, WAL);
      for(let t=a+0.06; t<b-0.03; t+=0.12) ax==="z" ? C(0.012, 0.9, c, F2+0.47, t, IRON, 5) : C(0.012, 0.9, t, F2+0.47, c, IRON, 5);
      ax==="z" ? B(0.04, 0.04, b-a, c, F2+0.1, am, IRON) : B(b-a, 0.04, 0.04, am, F2+0.1, c, IRON);
      ax==="z" ? addCol(c-0.05, c+0.05, a, b, F2-0.3, F2+1.0) : addCol(a, b, c-0.05, c+0.05, F2-0.3, F2+1.0); };
    rail("z", GN+0.05, IN.z1, GE); rail("x", GE-0.02, XH0-0.12, GN);
    addZone(IN.x0, GE, GN, IN.z1, F2-0.1, C2, NAME+" · THE GALLERY", true); addZone(IN.x0, XH0-0.1, IN.z0, GN, F2-0.1, C2, NAME+" · THE GALLERY", true); }
  // the fire on the west wall: a stone surround, a carved oak mantel and overmantel, the firebox and its glow
  { const fx=IN.x0+0.02, fz=ZST; B(0.5, 1.4, 2.2, fx+0.25, FL+0.7, fz, "#7a7064"); B(0.62, 0.12, 2.5, fx+0.3, FL+1.46, fz, WAL);
    B(0.06, 0.8, 1.0, fx+0.52, FL+0.52, fz, "#1a1410"); push("den_fire", planeGeo(0.9, 0.5, 0), fx+0.555, FL+0.4, fz, Math.PI/2, "#ffffff");
    for(let k=0;k<3;k++) C(0.05, 0.6, fx+0.62, FL+0.17+(k%2)*0.06, fz-0.22+k*0.22, "#3a2414", 8, Math.PI/2, 0, 0);
    B(0.1, 1.3, 1.8, fx+0.05, FL+2.2, fz, WAL); B(0.03, 1.0, 1.4, fx+0.115, FL+2.2, fz, "#5a6870"); B(0.14, 0.14, 2.0, fx+0.07, FL+2.92, fz, WAL);
    for(const s of [-1, 1]) B(0.14, 1.36, 0.16, fx+0.38, FL+0.68, fz+s*1.02, "#6a6054");
    addCol(fx, fx+0.62, fz-1.25, fz+1.25, FL-0.5, FL+1.5);
    const Lf={x:fx+0.9, y:FL+0.6, z:fz, color:0xff9a4a, intensity:0.55, dist:6, decay:1.6, indoor:true, fire:true, vol:[IN.x0, XH0, IN.z0, IN.z1, FL-0.5, C2]}; LAMPS.push(Lf); LIBRARY.lamps.push(Lf);
    push("den_rug", new T.PlaneGeometry(2.4, 3.2), fx+1.9, FL+0.016, fz, 0, "#ffffff", -Math.PI/2, 0);
    // two wingbacks facing the fire, a low table between them
    for(const s of [-1, 1]){ const x=fx+2.4, z=fz+s*0.9, ry=Math.PI/2+s*0.35, f=L(x, z, ry);
      RB(0.78, 0.44, 0.78, ...f(0, 0.04), "#5a2a22", ry, 0.06); const g0=f(0, 0); ME[ME.length-1].matrix.setPosition(g0[0], FL+0.22, g0[1]);
      LB(f, ry, 0.8, 0.8, 0.2, 0, FL+0.84, 0.32, "#5a2a22"); for(const sx of [-0.36, 0.36]) LB(f, ry, 0.14, 0.3, 0.74, sx, FL+0.58, 0.02, "#5a2a22");
      for(const sx of [-0.38, 0.38]){ LB(f, ry, 0.16, 0.38, 0.2, sx, FL+1.08, 0.3, "#5a2a22"); }
      addColOB(x, z, ry, 0.4, 0.4, FL-0.5, FL+0.46); LIBRARY.seats.push(addSeat(x, z, FL, ry, "A WINGBACK BY THE FIRE")); }
    B(0.5, 0.42, 0.5, fx+2.1, FL+0.21, fz, WAL); addCol(fx+1.85, fx+2.35, fz-0.25, fz+0.25, FL-0.5, FL+0.42); }
  // the long tables: green-shaded lamps down their middles, chairs either side facing in
  const GLAMP=[];
  for(const [z0, z1] of [[-1225.6, -1220.4],[-1237.0, -1231.8]]){ const tx=1791.9, zm=(z0+z1)/2, Lt=z1-z0;
    B(1.2, 0.06, Lt, tx, FL+0.75, zm, OAK); B(1.1, 0.12, Lt-0.1, tx, FL+0.66, zm, OAKd);
    for(const s of [-1, 1]) for(const t of [z0+0.15, z1-0.15]) B(0.1, 0.66, 0.1, tx+s*0.5, FL+0.33, t, OAKd);
    B(0.12, 0.06, Lt-0.4, tx, FL+0.1, zm, OAKd); addCol(tx-0.6, tx+0.6, z0, z1, FL-0.5, FL+0.78);
    for(let k=0;k<3;k++){ const lz=z0+Lt*(k+0.5)/3; C(0.07, 0.03, tx, FL+0.795, lz, BRASS, 10); C(0.012, 0.36, tx, FL+0.98, lz, BRASS, 6);
      for(const s of [-1, 1]){ ent(new T.CylinderGeometry(0.06, 0.12, 0.09, 12, 1, true), tx+s*0.13, FL+1.12, lz, GREEN, 0, 0, Math.PI/2*0); GLAMP.push([tx+s*0.13, lz]); push("rn_glow", new T.SphereGeometry(0.035, 8, 6), tx+s*0.13, FL+1.09, lz, 0, "#ffffff"); }
      B(0.3, 0.012, 0.012, tx, FL+1.16, lz, BRASS); }
    // open books and a stack here and there
    for(let k=0;k<4;k++){ const bz=z0+0.6+k*(Lt-1.2)/3, s=k%2 ? 1 : -1; B(0.32, 0.03, 0.24, tx+s*0.32, FL+0.795, bz, "#d0c4a4"); B(0.34, 0.012, 0.26, tx+s*0.32, FL+0.785, bz, "#6a2a22"); }
    for(const s of [-1, 1]) for(let k=0;k<4;k++){ const cz=z0+0.65+k*(Lt-1.3)/3, cx=tx+s*0.82, ry=s<0 ? -Math.PI/2 : Math.PI/2, f=L(cx, cz, ry);
      LB(f, ry, 0.46, 0.05, 0.44, 0, FL+0.46, 0, OAK); LB(f, ry, 0.44, 0.04, 0.4, 0, FL+0.49, 0, "#5a2a22"); LB(f, ry, 0.44, 0.5, 0.05, 0, FL+0.78, 0.2, OAK);
      for(const [sx, sz] of [[-0.2, -0.18],[0.2, -0.18],[-0.2, 0.19],[0.2, 0.19]]) LB(f, ry, 0.04, 0.44, 0.04, sx, FL+0.22, sz, OAKd);
      addColOB(cx, cz, ry, 0.23, 0.22, FL-0.5, FL+0.44); LIBRARY.seats.push(addSeat(cx, cz, FL, ry, "A CHAIR AT THE READING TABLE")); } }
  // the chandeliers: brass rings of shaded lights hung on chains from the coffers, a lamp each
  for(const z of [-1223.0, -1234.4]){ const x=1791.6, y=C2-2.2; C(0.012, C2-y-0.3, x, (C2+y)/2, z, BRASS, 6); ent(new T.TorusGeometry(0.6, 0.025, 6, 24), x, y, z, BRASS, Math.PI/2, 0, 0);
    for(let k=0;k<8;k++){ const a=k*Math.PI/4, px=x+Math.cos(a)*0.6, pz=z+Math.sin(a)*0.6; C(0.012, 0.16, px, y+0.08, pz, BRASS, 5); push("rn_glow", new T.CylinderGeometry(0.045, 0.06, 0.12, 8), px, y+0.2, pz, 0, "#ffffff"); }
    const Lc={x:x, y:y, z:z, color:0xffe2b0, intensity:0.85, dist:13, decay:1.3, indoor:true, vol:[IN.x0, XH0, IN.z0, IN.z1, FL-0.5, C2]}; LAMPS.push(Lc); LIBRARY.lamps.push(Lc); }
  // a globe on its stand by the south windows, a reading stand with the great dictionary open
  { const gx=1794.6, gz=-1219.6; for(let k=0;k<3;k++){ const a=k*2.09; ent(boxGeo(0.04, 0.8, 0.04), gx+Math.cos(a)*0.18, FL+0.4, gz+Math.sin(a)*0.18, WAL, Math.sin(a)*0.18, 0, -Math.cos(a)*0.18); }
    ent(new T.TorusGeometry(0.3, 0.012, 6, 24), gx, FL+1.12, gz, BRASS, 0, 0.6, 0); S(0.27, gx, FL+1.12, gz, "#8a7a52"); addCol(gx-0.3, gx+0.3, gz-0.3, gz+0.3, FL-0.5, FL+1.4);
    const dx=1788.9, dz=-1229.0; B(0.5, 1.0, 0.4, dx, FL+0.5, dz, OAK); ent(boxGeo(0.6, 0.04, 0.5), dx, FL+1.05, dz, OAKd, 0, Math.PI/2, 0.3); ent(boxGeo(0.56, 0.06, 0.44), dx-0.02, FL+1.1, dz, "#d0c4a4", 0, Math.PI/2, 0.3);
    addCol(dx-0.25, dx+0.25, dz-0.3, dz+0.3, FL-0.5, FL+1.2); }

  /* ================================================================ the fireside room ================================================================ */
  addZone(XH1+0.1, IN.x1, ZST+0.1, IN.z1, FL-0.5, C1, NAME+" · THE FIRESIDE ROOM", true);
  { const fx=IN.x1-0.02, fz=-1224.0; B(0.5, 1.4, 2.0, fx-0.25, FL+0.7, fz, "#6a5a4e"); B(0.62, 0.12, 2.3, fx-0.3, FL+1.46, fz, WAL);
    B(0.06, 0.75, 0.9, fx-0.52, FL+0.5, fz, "#1a1410"); push("den_fire", planeGeo(0.8, 0.45, 0), fx-0.555, FL+0.38, fz, -Math.PI/2, "#ffffff");
    for(let k=0;k<3;k++) C(0.05, 0.55, fx-0.62, FL+0.16+(k%2)*0.06, fz-0.2+k*0.2, "#3a2414", 8, Math.PI/2, 0, 0);
    B(0.04, 0.9, 1.2, fx-0.04, FL+2.2, fz, "#8a6a2a"); signPanel(1.1, 0.8, signTex(440, 320, (c, W, H)=>{ const g=c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#8a9aa0"); g.addColorStop(0.55, "#c8b890"); g.addColorStop(0.56, "#4a5a3a"); g.addColorStop(1, "#2a3a2a"); c.fillStyle=g; c.fillRect(0, 0, W, H);
      c.fillStyle="#3a4a3a"; c.beginPath(); c.moveTo(0, H*0.6); for(let x=0;x<=W;x+=20) c.lineTo(x, H*0.55-Math.sin(x*0.02)*H*0.08); c.lineTo(W, H); c.lineTo(0, H); c.fill(); c.fillStyle="#6a8a9a"; c.fillRect(W*0.1, H*0.78, W*0.8, H*0.06); }), fx-0.07, FL+2.2, fz, -Math.PI/2);
    addCol(fx-0.62, fx, fz-1.15, fz+1.15, FL-0.5, FL+1.5);
    const Lf={x:fx-0.9, y:FL+0.6, z:fz, color:0xff9a4a, intensity:0.5, dist:6, decay:1.6, indoor:true, fire:true, vol:[XH1, IN.x1, ZST, IN.z1, FL-0.5, C1]}; LAMPS.push(Lf); LIBRARY.lamps.push(Lf);
    push("den_rug", new T.PlaneGeometry(3.2, 3.6), fx-2.6, FL+0.016, fz, 0, "#ffffff", -Math.PI/2, 0);
    // a Chesterfield facing the fire, wingbacks either side turned in, a low table, a floor lamp, the tall clock
    { const sx=fx-3.9, f=L(sx, fz, -Math.PI/2); RB(0.9, 0.42, 2.1, sx, FL+0.21, fz, "#4a1e1a", 0, 0.08); LB(f, -Math.PI/2, 2.1, 0.42, 0.24, 0, FL+0.62, 0.34, "#4a1e1a"); for(const sx2 of [-1.0, 1.0]) LB(f, -Math.PI/2, 0.22, 0.6, 0.9, sx2, FL+0.42, 0, "#4a1e1a");
      addColOB(sx, fz, -Math.PI/2, 1.08, 0.45, FL-0.5, FL+0.44); for(const o of [-0.5, 0.5]) LIBRARY.seats.push(addSeat(sx-0.04, fz+o, FL, -Math.PI/2, "THE CHESTERFIELD BY THE FIRE")); }
    for(const s of [-1, 1]){ const x=fx-2.4, z=fz+s*1.6, ry=-Math.PI/2+(s<0 ? -0.5 : 0.5)+Math.PI, f=L(x, z, ry);
      RB(0.78, 0.44, 0.78, x, FL+0.22, z, "#2a4a3a", ry, 0.06); LB(f, ry, 0.8, 0.8, 0.2, 0, FL+0.84, 0.32, "#2a4a3a"); for(const sx of [-0.36, 0.36]) LB(f, ry, 0.14, 0.3, 0.74, sx, FL+0.58, 0.02, "#2a4a3a");
      for(const sx of [-0.38, 0.38]) LB(f, ry, 0.16, 0.38, 0.2, sx, FL+1.08, 0.3, "#2a4a3a");
      addColOB(x, z, ry, 0.4, 0.4, FL-0.5, FL+0.46); LIBRARY.seats.push(addSeat(x, z, FL, ry, "A WINGBACK IN THE FIRESIDE ROOM")); }
    B(1.0, 0.4, 0.55, fx-3.0, FL+0.2, fz, WAL); addCol(fx-3.5, fx-2.5, fz-0.28, fz+0.28, FL-0.5, FL+0.4); B(0.24, 0.05, 0.18, fx-3.0, FL+0.425, fz+0.1, "#3a5a6a");
    { const lx=fx-4.6, lz=fz+1.5; C(0.012, 1.45, lx, FL+0.72, lz, BRASS, 6); C(0.14, 0.03, lx, FL+0.015, lz, BRASS, 12); ent(new T.CylinderGeometry(0.16, 0.24, 0.26, 14, 1, true), lx, FL+1.5, lz, "#a8946a"); push("rn_glow", new T.SphereGeometry(0.05, 8, 6), lx, FL+1.42, lz, 0, "#ffffff"); }
    { const cx=XH1+0.45, cz=-1219.4; B(0.5, 2.1, 0.32, cx, FL+1.05, cz, WAL); C(0.17, 0.02, cx+0.165, FL+1.75, cz, "#d0c4a4", 18, 0, 0, Math.PI/2); B(0.02, 0.6, 0.2, cx+0.17, FL+1.05, cz, "#3a3a2a"); C(0.07, 0.012, cx+0.172, FL+0.95, cz, BRASS, 12, 0, 0, Math.PI/2);
      addCol(cx-0.25, cx+0.25, cz-0.16, cz+0.16, FL-0.5, FL+2.1); }
    // shelves on the south wall between the windows, and on the partition to the stacks
    for(const [a, b] of between(XH1+1.0, IN.x1-0.02, OP.s1, 0.12)) shelves("x", a, b, IN.z1-0.02, -1, FL, 2.2, 0.32);
    for(const [a, b] of between(XH1+0.12, IN.x1-0.02, [[1808.0, 1809.8]], 0.2)) shelves("x", a, b, ZST+0.1, 1, FL, 2.2, 0.32);
    const Lr={x:1809, y:C1-0.4, z:-1223.6, color:0xffd8a8, intensity:0.6, dist:9, decay:1.5, indoor:true, vol:[XH1, IN.x1, ZST, IN.z1, FL-0.5, C1]}; LAMPS.push(Lr); LIBRARY.lamps.push(Lr);
    ent(new T.TorusGeometry(0.4, 0.02, 6, 20), 1809, C1-0.75, -1223.6, BRASS, Math.PI/2, 0, 0); C(0.01, 0.42, 1809, C1-0.5, -1223.6, BRASS, 5);
    for(let k=0;k<5;k++){ const a=k*Math.PI*0.4; push("rn_glow", new T.CylinderGeometry(0.04, 0.055, 0.1, 8), 1809+Math.cos(a)*0.4, C1-0.66, -1223.6+Math.sin(a)*0.4, 0, "#ffffff"); } }

  /* ================================================================ the stacks ================================================================ */
  addZone(XH1+0.1, IN.x1, IN.z0, ZST-0.1, FL-0.5, C1, NAME+" · THE STACKS", true);
  // rows of double-faced cases across the room, an aisle down the west side; the north wall lined between its windows
  for(const z of [-1231.3, -1233.5, -1235.7]) for(const s of [1, -1]) shelves("x", XH1+1.6, IN.x1-0.9, z, s, FL, 2.1, 0.3, s>0);
  for(const [a, b] of between(XH1+0.12, IN.x1-0.02, OP.n1, 0.12)) shelves("x", a, b, IN.z0+0.02, 1, FL, 2.1, 0.32);
  // a step stool, a book truck in the aisle
  { const tx=XH1+0.8, tz=-1235.0; B(0.4, 0.04, 0.8, tx, FL+0.75, tz, OAK); B(0.4, 0.04, 0.8, tx, FL+0.35, tz, OAK); for(const [sx, sz] of [[-0.18, -0.38],[0.18, -0.38],[-0.18, 0.38],[0.18, 0.38]]) B(0.03, 0.75, 0.03, tx+sx, FL+0.4, tz+sz, OAKd);
    for(let k=0;k<6;k++) books(0.12, 0.24, 0.3, tx, FL+0.9, tz-0.32+k*0.13, Math.PI/2, k%4);
    addCol(tx-0.22, tx+0.22, tz-0.42, tz+0.42, FL-0.5, FL+0.8); }
  for(const z of [-1232.4, -1236.8]){ const Ls={x:1809.5, y:C1-0.3, z:z, color:0xfff0d0, intensity:0.45, dist:6, decay:1.6, indoor:true, vol:[XH1, IN.x1, IN.z0, ZST, FL-0.5, C1]}; LAMPS.push(Ls); LIBRARY.lamps.push(Ls);
    for(const x of [1807.0, 1812.0]) push("rn_glow", new T.CylinderGeometry(0.12, 0.12, 0.05, 12), x, C1-0.05, z, 0, "#ffffff"); }

  /* ================================================================ the quiet room, upstairs ================================================================ */
  addZone(XH1+0.1, IN.x1, IN.z0, IN.z1, F2-0.3, C2, NAME+" · THE QUIET ROOM", true);
  // carrels along the east wall between the windows: a desk with its sides and a shelf, a green lamp, a chair facing the wall
  { const cxw=IN.x1-0.02;
    for(const [a, b] of between(IN.z0+0.3, IN.z1-0.3, OP.e2, 0.15)){ const n=Math.floor((b-a)/1.0); for(let i=0;i<n;i++){ const z=a+(b-a)*(i+0.5)/n, x=cxw-0.32;
      B(0.6, 0.04, 0.94, x, F2+0.74, z, OAK); for(const s of [-1, 1]) B(0.6, 0.5, 0.02, x, F2+0.99, z+s*0.46, OAKd); B(0.2, 0.02, 0.9, cxw-0.12, F2+1.12, z, OAK);
      for(const s of [-1, 1]) B(0.04, 0.72, 0.04, x-0.27, F2+0.36, z+s*0.43, OAKd); addCol(cxw-0.62, cxw, z-0.48, z+0.48, F2-0.3, F2+0.76);
      ent(new T.CylinderGeometry(0.05, 0.1, 0.08, 12, 1, true), cxw-0.2, F2+1.0, z, GREEN); push("rn_glow", new T.SphereGeometry(0.03, 8, 6), cxw-0.2, F2+0.97, z, 0, "#ffffff"); C(0.01, 0.2, cxw-0.2, F2+0.86, z, BRASS, 5);
      const ccx=cxw-0.95, f=L(ccx, z, Math.PI/2); LB(f, Math.PI/2, 0.46, 0.05, 0.44, 0, F2+0.46, 0, OAK); LB(f, Math.PI/2, 0.44, 0.5, 0.05, 0, F2+0.78, 0.2, OAK);
      for(const [sx, sz] of [[-0.2, -0.18],[0.2, -0.18],[-0.2, 0.19],[0.2, 0.19]]) LB(f, Math.PI/2, 0.04, 0.44, 0.04, sx, F2+0.22, sz, OAKd);
      addColOB(ccx, z, Math.PI/2, 0.23, 0.22, F2-0.3, F2+0.44); LIBRARY.seats.push(addSeat(ccx, z, F2, Math.PI/2, "A CARREL IN THE QUIET ROOM")); } } }
  // the long table down the middle, its chairs; shelves along the west partition and the north wall
  { const tx=1808.4, z0=-1234.0, z1=-1224.0, zm=(z0+z1)/2, Lt=z1-z0;
    B(1.1, 0.06, Lt, tx, F2+0.75, zm, OAK); B(1.0, 0.12, Lt-0.1, tx, F2+0.66, zm, OAKd); for(const s of [-1, 1]) for(const t of [z0+0.15, z1-0.15]) B(0.1, 0.66, 0.1, tx+s*0.45, F2+0.33, t, OAKd);
    addCol(tx-0.55, tx+0.55, z0, z1, F2-0.3, F2+0.78);
    for(let k=0;k<4;k++){ const lz=z0+Lt*(k+0.5)/4; C(0.06, 0.03, tx, F2+0.795, lz, BRASS, 10); C(0.012, 0.3, tx, F2+0.95, lz, BRASS, 6); ent(new T.CylinderGeometry(0.06, 0.12, 0.09, 12, 1, true), tx, F2+1.1, lz, GREEN); push("rn_glow", new T.SphereGeometry(0.035, 8, 6), tx, F2+1.07, lz, 0, "#ffffff"); }
    for(const s of [-1, 1]) for(let k=0;k<5;k++){ const cz=z0+0.8+k*(Lt-1.6)/4, cx=tx+s*0.78, ry=s<0 ? -Math.PI/2 : Math.PI/2, f=L(cx, cz, ry);
      LB(f, ry, 0.46, 0.05, 0.44, 0, F2+0.46, 0, OAK); LB(f, ry, 0.44, 0.5, 0.05, 0, F2+0.78, 0.2, OAK); for(const [sx, sz] of [[-0.2, -0.18],[0.2, -0.18],[-0.2, 0.19],[0.2, 0.19]]) LB(f, ry, 0.04, 0.44, 0.04, sx, F2+0.22, sz, OAKd);
      addColOB(cx, cz, ry, 0.23, 0.22, F2-0.3, F2+0.44); LIBRARY.seats.push(addSeat(cx, cz, F2, ry, "A CHAIR AT THE QUIET ROOM'S TABLE")); }
    for(const [a, b] of between(IN.z0+0.02, IN.z1-0.02, P2u, 0.15)) shelves("z", a, b, XH1+0.1, 1, F2, 2.3, 0.32);
    for(const [a, b] of between(XH1+0.6, IN.x1-0.7, OP.n2, 0.12)) shelves("x", a, b, IN.z0+0.02, 1, F2, 2.3, 0.32);
    for(const z of [-1222.0, -1236.0]){ const Lq={x:1808.6, y:C2-0.4, z:z, color:0xffe6c0, intensity:0.55, dist:8, decay:1.5, indoor:true, vol:[XH1, IN.x1, IN.z0, IN.z1, F2-0.3, C2]}; LAMPS.push(Lq); LIBRARY.lamps.push(Lq);
      C(0.01, 0.4, 1808.6, C2-0.2, z, BRASS, 5); ent(new T.CylinderGeometry(0.22, 0.3, 0.2, 14, 1, true), 1808.6, C2-0.5, z, "#c8b890"); push("rn_glow", new T.SphereGeometry(0.06, 8, 6), 1808.6, C2-0.55, z, 0, "#ffffff"); }
    // two armchairs and a reading lamp in the front window's bay
    for(const s of [-1, 1]){ const x=1808.9+s*1.0, z=-1219.6, ry=Math.PI+s*0.4, f=L(x, z, ry);
      RB(0.74, 0.42, 0.74, x, F2+0.21, z, "#5a4a2a", ry, 0.06); LB(f, ry, 0.74, 0.5, 0.18, 0, F2+0.66, 0.3, "#5a4a2a"); for(const sx of [-0.34, 0.34]) LB(f, ry, 0.12, 0.24, 0.7, sx, F2+0.54, 0.02, "#5a4a2a");
      addColOB(x, z, ry, 0.38, 0.38, F2-0.3, F2+0.44); LIBRARY.seats.push(addSeat(x, z, F2, ry, "AN ARMCHAIR IN THE QUIET ROOM")); } }
  // the hall's chandelier, from the high ceiling down over the stair's foot
  { const x=1800, z=-1224.5, y=C2-3.0; C(0.012, 2.7, x, C2-1.5, z, BRASS, 6); ent(new T.TorusGeometry(0.5, 0.025, 6, 20), x, y, z, BRASS, Math.PI/2, 0, 0);
    for(let k=0;k<6;k++){ const a=k*Math.PI/3; push("rn_glow", new T.CylinderGeometry(0.04, 0.055, 0.12, 8), x+Math.cos(a)*0.5, y+0.12, z+Math.sin(a)*0.5, 0, "#ffffff"); }
    const Lh={x:x, y:y, z:z, color:0xffe2b0, intensity:0.75, dist:11, decay:1.4, indoor:true, vol:[XH0, XH1, IN.z0, IN.z1, FL-0.5, C2]}; LAMPS.push(Lh); LIBRARY.lamps.push(Lh);
    const Ll={x:1800, y:C2-0.5, z:-1237.6, color:0xffe2b0, intensity:0.45, dist:6, decay:1.5, indoor:true, vol:[XH0, XH1, IN.z0, -1235.6, F2-0.3, C2]}; LAMPS.push(Ll); LIBRARY.lamps.push(Ll); }

  /* ================================================================ the people ================================================================ */
  if(typeof crowdGroup==="function"){ const G=crowdGroup("ainsworth library", 1800, -1228, 90), rr=_trng(6468);
    const Lk=(o)=>Object.assign({h:1.0, skin:SKINS[(rr()*5)|0], hair:HAIRS[(rr()*6)|0], shirt:"#5a5a5a", pants:"#2a2e3a", shoes:"#2a2a2a"}, o);
    const sitAt=(label, i, o)=>{ const s=LIBRARY.seats.filter(e=>e.label===label)[i]; if(!s) return; crowdAdd(G, Object.assign({x:s.x, z:s.z, y:s.y, yaw:s.yaw+Math.PI, mode:"sit", sitY:0.515, sway:0.2}, o)); };
    // the librarian at the desk
    crowdAdd(G, {look:Lk({female:true, long:true, hairStyle:"bun", hair:HAIRS[3], shirt:"#4a3a5a", pants:"#2a2a32"}), x:1802.75, z:-1226.3, y:FL, yaw:Math.PI/2, mode:"stand", inside:true});
    // readers at the long tables, a student at a carrel, the man by the fire with the paper, a woman upstairs in the bay
    sitAt("A CHAIR AT THE READING TABLE", 1, {look:Lk({shirt:"#6a3a2a"}), held:"book"});
    sitAt("A CHAIR AT THE READING TABLE", 6, {look:Lk({female:true, long:true, hairStyle:"pony", shirt:"#3a5a6a"}), held:"book"});
    sitAt("A CHAIR AT THE READING TABLE", 10, {look:Lk({shirt:"#8a7a5a", hairStyle:"recede", hair:HAIRS[4]}), held:"book"});
    sitAt("A CHAIR AT THE READING TABLE", 13, {look:Lk({h:0.92, shirt:"#2a3a5a", cap:"#6a2a2a"}), held:"book"});
    sitAt("A WINGBACK BY THE FIRE", 0, {look:Lk({shirt:"#4a4a3a", beard:"#8a8a84", hair:"#9a9a94", hairStyle:"recede"}), held:"book", sitY:0.495});
    sitAt("A CARREL IN THE QUIET ROOM", 1, {look:Lk({female:true, long:true, hairStyle:"long", shirt:"#7a2a3a"}), held:"book"});
    sitAt("AN ARMCHAIR IN THE QUIET ROOM", 0, {look:Lk({female:true, long:true, hairStyle:"bun", hair:"#c8c0b0", shirt:"#5a6a4a"}), held:"book", sitY:0.475});
    sitAt("THE CHESTERFIELD BY THE FIRE", 1, {look:Lk({shirt:"#3a3a4a"}), held:"book", sitY:0.475}); }

  /* ================================================================ the meshes, the routes ================================================================ */
  detailMesh(ME, new T.MeshStandardMaterial({vertexColors:true, roughness:0.72, metalness:0.03}), "ainsworth-library", true);
  if(CH.length) detailMesh(CH, new T.MeshStandardMaterial({vertexColors:true, roughness:0.35, metalness:0.7}), "ainsworth-library-metal", true);
  { const m=new T.Mesh(mergeEntries(BE), new T.MeshStandardMaterial({map:BOOKS.tex, vertexColors:true, roughness:0.85})); m.name="ainsworth-library-books"; m.castShadow=false; m.receiveShadow=true;
    m.matrixAutoUpdate=false; m.updateMatrix(); scene.add(m); }
  const SW=[1800, -1206.6], ST=[1800, -1214.6], DR=[1800, -1219.2];
  LIBRARY.routes["library: the walk, the porch and in at the door"]=[SW, ST, [1800, -1216.6], DR, [1800, -1222.0]];
  LIBRARY.routes["library: the reading room and its fire"]=[SW, ST, DR, [1799.6, -1222.2], [1797.0, -1222.2], [1794.8, -1222.2], [1794.8, -1228.6], [1790.6, -1228.6], [1794.8, -1228.6], [1794.8, -1232.2], [1797.2, -1232.2], [1797.3, -1227.0], [1799.0, -1226.8]];
  LIBRARY.routes["library: the fireside room and the stacks"]=[SW, ST, DR, [1800.6, -1222.6], [1803.2, -1222.6], [1805.4, -1222.6], [1806.4, -1226.6], [1808.9, -1227.4], [1808.9, -1230.6], [1808.9, -1232.6], [1806.6, -1232.6], [1805.2, -1232.6], [1803.0, -1232.6], [1800.0, -1227.8]];
  LIBRARY.routes["library: up the grand stair to the gallery"]=[SW, ST, DR, [1800, -1226.0], [1800, -1228.2], [1800, -1236.2], [1800, -1238.4], [1797.4, -1238.8], [1794.0, -1238.8], [1787.2, -1238.8], [1787.2, -1230.0], [1787.2, -1220.0]];
  LIBRARY.routes["library: up the stair to the quiet room"]=[SW, ST, DR, [1800, -1226.0], [1800, -1228.2], [1800, -1236.2], [1802.4, -1238.1], [1805.0, -1238.1], [1806.6, -1236.6], [1806.6, -1226.0], [1806.6, -1220.4]];
  LIBRARY.stairs={up:[DR, [1800, -1226.0], [1800, -1228.2], [1800, -1236.4], [1800, -1238.2]], top:F2};
})();
// the porch light and the lamps along the walk come on at dusk; the rooms' lamps are indoor ones and burn all day
function updateLibrary(dt, dark){ const v=smoothstep(0.3, 0.6, dark); for(const L of LIBRARY.lamps) if(!L.indoor) L.intensity=v*1.1; }
