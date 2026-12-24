"use strict";
/* REST AREA · 14w2-weighyard.js
   the weigh station's inspection yard, east of the apron (04's WEIGH.yard,
   .garage, .oos): the inspection garage with its pit, the out-of-service
   lot, the drivers' shelter, the trooper's cruiser and the flag, and the
   weigh-in-motion gantry over the off-ramp
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   14w2 · THE INSPECTION YARD
   Past the apron the paving runs on east to a steel building of two
   drive-through bays, a block wainscot under ribbed panels, roll-up doors
   at both ends of each bay. In the west bay a box truck stands over the
   pit: a concrete trench a metre wide and a metre and a half deep, steps
   down at its south end, a strip light along its wall, and a mechanic
   down in it under the frame. The pit is open to the bay, lit with it and
   inside its indoor zone, so it is not BURIED (04 holes RING_WEIGH under
   it; a VOID lets you down into it). In the east bay a rig in for a full
   inspection, the inspector going round it with his clipboard. Along the
   east side the annex: the office (two desks, the files, the map, a
   chair or two by the door for the drivers), the parts room, and the
   break room behind.
   South of the garage the out-of-service lot: gravel, three rigs held
   there with a sawhorse and a placard in front of each, and in the corner
   the drivers' shelter, a roof on posts over a picnic table, two vending
   machines and a bin. A cruiser stands on the yard by the flagpole, its
   trooper beside it with a coffee. Up the off-ramp, the gantry that reads
   a truck's transponder and weighs it as it rolls under.
   ---------------------------------------------------------------------- */
const WEIGHYARD={routes:{}};
(function weighYard(){
  if(typeof WEIGH==="undefined" || !WEIGH.garage) return;
  const W=WEIGH, G=W.garage, YD=W.yard, OS=W.oos;
  const ME=[];
  const ent=(geo,x,y,z,c,rx,ry,rz)=>ME.push({geo:geo, matrix:new T.Matrix4().compose(V3(x,y,z),
    new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0,"YXZ")), V3(1,1,1)), color:new T.Color(c)});
  const B=(w,h,d,x,y,z,c,ry,rx)=>ent(boxGeo(w,h,d),x,y,z,c,rx||0,ry||0,0);
  const BB=(x0,x1,y0,y1,z0,z1,c)=>B(x1-x0, y1-y0, z1-z0, (x0+x1)/2, (y0+y1)/2, (z0+z1)/2, c);
  const C=(rad,h,x,y,z,c,seg,rx,ry,rz)=>ent(new T.CylinderGeometry(rad,rad,h,seg||12),x,y,z,c,rx,ry,rz);
  const RB=(w,h,d,x,y,z,c,ry,rad)=>ent(rboxGeo(w,h,d,Math.min(rad||0.03, Math.min(w,h,d)*0.32),2),x,y,z,c,0,ry||0,0);
  const tubeE=(a,b,rad,c,seg)=>{ const dv=new T.Vector3().subVectors(b,a), L=dv.length();
    ME.push({geo:new T.CylinderGeometry(rad,rad,L,seg||8), matrix:new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),
      new T.Quaternion().setFromUnitVectors(V3(0,1,0), dv.normalize()), V3(1,1,1)), color:new T.Color(c)}); };
  const say=(x,s,cx,cy,w,h,col,weight,family)=>{ x.fillStyle=col; fitText(x,s,w,h,cx,cy,weight||"700",family); };
  const sign=(w,h,draw,px,py,pz,ry,lit,cw)=>signPanel(w,h, signTex(cw||Math.round(w*240), Math.round((cw||w*240)*h/w), draw), px,py,pz,ry,lit);
  const PV=z=>roadY(z)+PAVE_T+0.015;                                 // the station's paving, a lot layer over the road
  const flat=(geo, y)=>{ const P=geo.attributes.position; for(let i=0;i<P.count;i++) P.setY(i, roadY(P.getZ(i))+y); P.needsUpdate=true; return geo; };

  // ribbed steel siding: the ribs a third of a metre apart at the liners' half-scale uvs
  bucketOf("wy_rib", ()=>{ const t=signTex(96, 32, (c,Wd,Hh)=>{ c.fillStyle="#d0d0cc"; c.fillRect(0,0,Wd,Hh);
      for(let k=0;k<6;k++){ const x=k*16; const g=c.createLinearGradient(x, 0, x+16, 0);
        g.addColorStop(0, "#b8b8b4"); g.addColorStop(0.18, "#e4e4e0"); g.addColorStop(0.34, "#9a9a96"); g.addColorStop(0.5, "#cacac6"); g.addColorStop(1, "#d2d2ce");
        c.fillStyle=g; c.fillRect(x, 0, 16, Hh); } });
    t.wrapS=t.wrapT=T.RepeatWrapping; return new T.MeshStandardMaterial({map:t, roughness:0.48, metalness:0.3}); });

  /* ---- the paving: the yard as one surface out to the apron's edge, the building cut out of it; the lot beside it gravel ---- */
  const LY=PAVE_T+0.015;
  { const sa=SD_rect(YD.x0, YD.x1, YD.z0, YD.z1), sg=SD_rect(G.x0+0.12, G.x1-0.12, G.z0+0.12, G.z1-0.12), sd=(x, z)=>Math.max(sa(x, z), -sg(x, z));
    push("lotpave", flat(sdPaveGeo(sd, YD.x0, YD.x1, YD.z0, YD.z1, 0.5, 3), 0), 0, LY, 0, 0, "#9c9c9a");
    addPaveRibbon([{x:YD.x0, z:YD.z0, y:roadY(YD.z0)}, {x:YD.x0, z:YD.z1, y:roadY(YD.z1)}], 0, YD.x1-YD.x0);
    push("gravelbed", flat(sdPaveGeo(SD_rect(OS.x0, OS.x1, OS.z0, OS.z1), OS.x0, OS.x1, OS.z0, OS.z1, 1.0, 3), 0), 0, PAVE_T+0.006, 0, 0, "#8e877a");
    addPaveRibbon([{x:OS.x0, z:OS.z0, y:roadY(OS.z0)}, {x:OS.x0, z:OS.z1, y:roadY(OS.z1)}], 0, OS.x1-OS.x0);
    // the lines on the yard: a walkway along the garage's south face, yellow; a stop bar in front of each bay
    const PY=LY+0.006, pl=(x0, x1, z0, z1, col)=>{ const g=new T.PlaneGeometry(x1-x0, z1-z0, 1, Math.max(1, Math.round((z1-z0)/2)));
      g.rotateX(-Math.PI/2); g.translate((x0+x1)/2, 0, (z0+z1)/2); push("paint", flat(g, PY), 0, 0, 0, 0, col); };
    pl(-17.2, -10.2, G.z1+1.6, G.z1+1.75, "#d8b21c"); pl(-17.2, -10.2, G.z1+3.3, G.z1+3.45, "#d8b21c");
    for(const xc of [-29, -21]){ pl(xc-2.3, xc+2.3, G.z1+6.0, G.z1+6.4, "#d0ccc0"); pl(xc-2.3, xc+2.3, G.z0-6.4, G.z0-6.0, "#d0ccc0"); } }

  /* ---- the inspection garage ---- */
  const WT=0.25, GX0=G.x0, GX1=G.x1, GZ0=G.z0, GZ1=G.z1, IX0=GX0+WT, IX1=GX1-WT, IZ0=GZ0+WT, IZ1=GZ1-WT;
  const FF=Math.max(PV(GZ0), PV(GZ1))+0.08, TOPW=FF+6.4, SB=Math.min(roadY(GZ0), roadY(GZ1))-0.30;
  const PXA=-17.0, PT=0.14, AX0=PXA+PT/2, CLA=FF+3.0;                       // the annex: its partition, its rooms' ceiling
  const PZB=-2995.0, PZO=-2987.0, RT=0.12;                                  // its two cross partitions: break | parts | office
  const BLK="#a9a395", PANEL="#62717e", TRIM="#2f3a44", PLW="#c9c2b2", DOORC=0x5a6670;
  const RU=xc=>({a:xc-2.3, b:xc+2.3, sill:FF-0.004, head:FF+4.8});
  const MD={a:-14.60, b:-13.64, sill:FF-0.004, head:FF+2.12};              // the annex's door, into the office
  const OW={a:-12.60, b:-11.00, sill:FF+0.90, head:FF+2.20};                // the office's window on the yard
  const BW={a:-14.40, b:-12.40, sill:FF+1.10, head:FF+2.20};                // the break room's on the north
  const SOUTH=[RU(-29), RU(-21), MD, OW], NORTH=[RU(-29), RU(-21), BW];
  const EWIN=[{a:-2985.6, b:-2983.6, sill:FF+0.9, head:FF+2.2}, {a:-2980.4, b:-2978.4, sill:FF+0.9, head:FF+2.2}, {a:-3000.6, b:-2998.6, sill:FF+0.9, head:FF+2.2}];
  const WWIN=[-2997, -2991, -2985, -2979].map(z=>({a:z-1.8, b:z+1.8, sill:FF+3.4, head:FF+4.6}));
  const PDB={a:-2998.90, b:-2997.94, sill:FF-0.004, head:FF+2.12}, PDP={a:-2991.50, b:-2990.54, sill:FF-0.004, head:FF+2.12}, PDO={a:-2983.00, b:-2982.04, sill:FF-0.004, head:FF+2.12};
  const PART=[PDB, PDP, PDO];
  // the pit: its hole in the ground (04's WEIGH_HOLES), the trench inside it, its floor, the steps at its south end
  const HX0=-30, HX1=-28, HZ0=-2996, HZ1=-2978, PX0=-29.55, PX1=-28.45, PZ0=-2995.5, PZ1=-2978.5, PF=FF-1.45, NST=6, RS=(FF-PF)/NST, TR=0.5;
  const PZS=PZ1-(NST-1)*TR;                                                 // (where the steps end and the floor begins)
  { // the slab round the hole; the walls of the pit in it, the floor, the steps; the yellow steel angle along its edges
    const sl=(x0,x1,z0,z1)=>bx("concrete", x1-x0, FF-SB, z1-z0, (x0+x1)/2, (FF+SB)/2, (z0+z1)/2, 0.5, 0, "#97948c");
    sl(GX0-0.01, HX0, GZ0-0.01, GZ1+0.01); sl(HX1, GX1+0.01, GZ0-0.01, GZ1+0.01); sl(HX0, HX1, GZ0-0.01, HZ0); sl(HX0, HX1, HZ1, GZ1+0.01);
    const pw=(x0,x1,z0,z1)=>bx("concrete", x1-x0, FF-0.002-(PF-0.25), z1-z0, (x0+x1)/2, (FF-0.002+PF-0.25)/2, (z0+z1)/2, 0.5, 0, "#8a8780");
    pw(HX0, PX0, HZ0, HZ1); pw(PX1, HX1, HZ0, HZ1); pw(PX0-0.01, PX1+0.01, HZ0, PZ0); pw(PX0-0.01, PX1+0.01, PZ1, HZ1);
    bx("concrete", PX1-PX0+0.02, 0.25, PZ1-PZ0+0.02, (PX0+PX1)/2, PF-0.125, (PZ0+PZ1)/2, 0.5, 0, "#7e7b74");
    for(let k=1;k<NST;k++){ const y=FF-k*RS, z0=PZ1-k*TR, z1=PZ1+0.004*k;
      bx("concrete", PX1-PX0+0.02, y-(PF-0.1), z1-z0, (PX0+PX1)/2, (y+PF-0.1)/2, (z0+z1)/2, 0.5, 0, "#8e8b84");
      B(PX1-PX0-0.02, 0.012, 0.05, (PX0+PX1)/2, y+0.004, z0+0.03, "#d8b21c");                           // (a yellow nosing on each)
      addFlat(PX0, PX1, z0, PZ1-(k-1)*TR, y); }
    addFlat(PX0, PX1, PZ0, PZS, PF);
    addVoid(PX0, PX1, PZ0, PZ1, PF-3, FF+0.8, PF);
    for(const [x0,x1,z0,z1] of [[GX0, PX0, GZ0, GZ1],[PX1, GX1, GZ0, GZ1],[PX0, PX1, GZ0, PZ0],[PX0, PX1, PZ1, GZ1]]) addFlat(x0, x1, z0, z1, FF);
    addCol(HX0-0.3, PX0, HZ0, HZ1, PF-0.5, FF-0.05); addCol(PX1, HX1+0.3, HZ0, HZ1, PF-0.5, FF-0.05); addCol(PX0, PX1, HZ0-0.3, PZ0, PF-0.5, FF-0.05);
    BB(HX0-0.02, PX0+0.02, FF-0.003, FF+0.024, HZ0-0.02, HZ1+0.02, "#d8b21c"); BB(PX1-0.02, HX1+0.02, FF-0.003, FF+0.024, HZ0-0.02, HZ1+0.02, "#d8b21c");
    BB(PX0+0.02, PX1-0.02, FF-0.003, FF+0.022, HZ0-0.02, PZ0+0.02, "#d8b21c"); BB(PX0+0.02, PX1-0.02, FF-0.003, FF+0.022, PZ1-0.02, HZ1+0.02, "#d8b21c");
    // black and yellow hatching on the floor either side, sunk a little, so nobody backs into it
    for(const [x0,x1] of [[HX0-0.62, HX0-0.04],[HX1+0.04, HX1+0.62]]) for(let z=HZ0; z<HZ1-0.2; z+=0.6) BB(x0, x1, FF-0.002, FF+0.005, z, z+0.3, "#d8b21c");
    // the strip light down the west wall in its guard, the drain in the floor, a drop light hung on a hook, the oil pan
    B(0.06, 0.10, PZ1-PZ0-3.2, PX0+0.02, PF+1.05, (PZ0+PZS)/2, "#3a3c3e"); push("tube", boxGeo(0.012, 0.05, PZ1-PZ0-3.4, 0), PX0+0.064, PF+1.05, (PZ0+PZS)/2, 0, "#ffffff");
    B(0.5, 0.010, 0.5, (PX0+PX1)/2, PF+0.005, -2988.0, "#2a2a2a");
    C(0.30, 0.18, -29.0, PF+0.09, -2990.6, "#3a3d42", 18); C(0.27, 0.012, -29.0, PF+0.18, -2990.6, "#141414", 18);
    C(0.03, 0.4, PX1-0.1, PF+1.4, -2986.0, "#c42a1a", 10); tubeE(V3(PX1-0.1, PF+1.6, -2986.0), V3(PX1-0.04, FF-0.1, -2986.0), 0.006, "#1d1d1e");
    LAMPS.push({x:-29.0, y:PF+1.2, z:-2987.0, color:0xf0f4f0, intensity:0.55, dist:9, decay:1.4, indoor:true, vol:[PX0, PX1, PZ0, PZ1, PF-0.5, FF+0.2]}); }
  { // the walls: block, the steel siding outside over the wainscot; inside the bays the block, painted
    runX("block", GZ1-WT/2, WT, GX0, GX1, FF-0.02, TOPW, SOUTH, BLK, 0.5);
    runX("block", GZ0+WT/2, WT, GX0, GX1, FF-0.02, TOPW, NORTH, BLK, 0.5);
    runZ("block", GX0+WT/2, WT, IZ0, IZ1, FF-0.02, TOPW, WWIN, BLK, 0.5);
    runZ("block", GX1-WT/2, WT, IZ0, IZ1, FF-0.02, TOPW, EWIN, BLK, 0.5);
    const WN=FF+1.25;
    lineX("wy_rib", GZ1, 1, GX0, GX1, WN, TOPW, SOUTH, PANEL, 0.5, 0.008); lineX("wy_rib", GZ0, -1, GX0, GX1, WN, TOPW, NORTH, PANEL, 0.5, 0.008);
    lineZ("wy_rib", GX0, -1, GZ0, GZ1, WN, TOPW, WWIN, PANEL, 0.5, 0.008); lineZ("wy_rib", GX1, 1, GZ0, GZ1, WN, TOPW, EWIN, PANEL, 0.5, 0.008);
    // the flashing over the wainscot, stopped at each door; the corners' trim; the fascia round the top
    for(const s of _spans(GX0, GX1, SOUTH)) if(!s.o || s.o.sill>WN) B(s.b-s.a, 0.05, 0.05, (s.a+s.b)/2, WN, GZ1+0.025, TRIM);
    for(const s of _spans(GX0, GX1, NORTH)) if(!s.o || s.o.sill>WN) B(s.b-s.a, 0.05, 0.05, (s.a+s.b)/2, WN, GZ0-0.025, TRIM);
    B(0.05, 0.05, GZ1-GZ0+0.1, GX0-0.025, WN+0.002, (GZ0+GZ1)/2, TRIM); B(0.05, 0.05, GZ1-GZ0+0.1, GX1+0.025, WN+0.002, (GZ0+GZ1)/2, TRIM);
    for(const [x,z] of [[GX0,GZ0],[GX1,GZ0],[GX0,GZ1],[GX1,GZ1]]) B(0.12, TOPW-FF+0.02, 0.12, x, (FF+TOPW)/2, z, TRIM);
    for(const [x0,x1,z0,z1] of [[GX0-0.08, GX1+0.08, GZ1-0.02, GZ1+0.08],[GX0-0.08, GX1+0.08, GZ0-0.08, GZ0+0.02],[GX0-0.08, GX0+0.02, GZ0+0.02, GZ1-0.02],[GX1-0.02, GX1+0.08, GZ0+0.02, GZ1-0.02]])
      BB(x0, x1, TOPW-0.36, TOPW+0.16, z0, z1, TRIM);
    B(GX1-GX0+0.30, 0.14, GZ1-GZ0+0.30, (GX0+GX1)/2, TOPW+0.07, (GZ0+GZ1)/2, "#5e6062");
    // a downspout at each corner, off the fascia to a splash block
    for(const [x,z,sx,sz] of [[GX0,GZ0,-1,-1],[GX1,GZ0,1,-1],[GX0,GZ1,-1,1],[GX1,GZ1,1,1]]){ const dx=x+sx*0.16, dz=z+sz*0.16;
      // (round 67: down to the lot, 3 cm into the paving by the splash block; it stopped at the floor's height, 31 cm over it)
      const yb=Math.min(FF+0.15, PV(dz)-0.03); B(0.09, TOPW-0.2-yb, 0.07, dx, (yb+TOPW-0.2)/2, dz, TRIM); B(0.30, 0.06, 0.5, dx, PV(dz+sz*0.3)+0.03, dz+sz*0.3, "#a4a096"); }
    // inside the bays: the block painted a pale grey-green to head height, the deck overhead; the partition's bay face block too
    for(const [y0,y1,col] of [[FF, FF+2.4, "#a7ad9f"],[FF+2.4, TOPW, "#b9b8ae"]]){
      lineX("block", IZ1, -1, IX0, PXA-PT/2, y0, y1, SOUTH, col, 0.5); lineX("block", IZ0, 1, IX0, PXA-PT/2, y0, y1, NORTH, col, 0.5);
      lineZ("block", IX0, 1, IZ0, IZ1, y0, y1, WWIN, col, 0.5); }
    // the roof's steel deck seen from under it, the purlins, three trusses across on a line of columns between the bays
    ceilAt("metal", IX0, PXA-PT/2, IZ0, IZ1, TOPW-0.004, "#8a9096", 0.5);
    for(let x=IX0+1.1; x<PXA-0.6; x+=1.6) B(0.08, 0.20, IZ1-IZ0+0.08, x, TOPW-0.12, (IZ0+IZ1)/2, "#6c747c");
    for(const z of [-2995, -2988, -2981]){ B(PXA-PT/2-IX0+0.08, 0.06, 0.24, (IX0+PXA)/2, TOPW-0.25, z, "#3a5a7a"); B(PXA-PT/2-IX0+0.08, 0.06, 0.24, (IX0+PXA)/2, TOPW-0.85, z, "#3a5a7a");
      B(PXA-PT/2-IX0+0.06, 0.54, 0.02, (IX0+PXA)/2, TOPW-0.55, z, "#3a5a7a");
      B(0.30, TOPW-0.88-FF, 0.30, -25.0, (FF+TOPW-0.88)/2, z, "#3a5a7a"); B(0.46, 0.03, 0.46, -25.0, FF+0.012, z, "#2a3a4a");
      B(0.32, 1.2, 0.32, -25.0, FF+0.6, z, "#d8b21c");                                                     // (its foot wrapped yellow)
      addCol(-25.2, -24.8, z-0.2, z+0.2, FF-0.5, TOPW); } }
  { // the roll-up doors (01's makeLiftDoor), a track up either side inside, the drum's hood over each; the bollards outside
    const roll=(xc, zc, ry, z0, z1, zIn, label)=>{ const o=RU(xc);
      makeLiftDoor(XF(xc, zc, ry), FF-0.002, o.b-o.a, o.head-FF, "#9eaab4", label, {x0:o.a, x1:o.b, z0:z0, z1:z1, y0:FF-0.5, y1:o.head}, "roll");
      for(const x of [o.a-0.05, o.b+0.05]) B(0.07, o.head-FF+0.3, 0.10, x, (FF+o.head+0.3)/2, zIn, "#8a9096");
      B(o.b-o.a+0.36, 0.46, 0.46, xc, o.head+0.28, zIn+Math.sign(zIn-zc)*0.16, "#a2a8ac");
      addFlat(o.a, o.b, z0-0.01, z1+0.01, FF); };
    roll(-29, GZ1-WT/2, 0, GZ1-WT, GZ1, IZ1-0.06, "THE WWIN BAY'S DOOR"); roll(-21, GZ1-WT/2, 0, GZ1-WT, GZ1, IZ1-0.06, "THE EWIN BAY'S DOOR");
    roll(-29, GZ0+WT/2, Math.PI, GZ0, GZ0+WT, IZ0+0.06, "THE WWIN BAY'S DOOR"); roll(-21, GZ0+WT/2, Math.PI, GZ0, GZ0+WT, IZ0+0.06, "THE EWIN BAY'S DOOR");
    // the concrete aprons down from each door to the paving (a ramp you walk), the bollards either side
    const apron=(x0, x1, zw, sd, L)=>{ const zo=zw+sd*L, yo=PV(zo)-0.005, g=boxGeo(x1-x0, 1, L, 0.5), P=g.attributes.position;
      for(let i=0;i<P.count;i++){ const lz=P.getZ(i)*sd+L/2, top=P.getY(i)>0; P.setY(i, top ? lerp(FF-0.001, yo, lz/L) : SB); } P.needsUpdate=true; g.computeVertexNormals();
      push("concrete", g, (x0+x1)/2, 0, zw+sd*(L/2+0.011), 0, "#a19e96");
      addRamp(x0, x1, Math.min(zw, zo), Math.max(zw, zo), "z", zw, zo, FF, yo+0.005); };
    for(const xc of [-29, -21]){ apron(xc-2.6, xc+2.6, GZ1, 1, 2.2); apron(xc-2.6, xc+2.6, GZ0, -1, 1.6);
      for(const [zw, sd] of [[GZ1, 1],[GZ0, -1]]) for(const x of [xc-2.85, xc+2.85]){ const z=zw+sd*0.5, g=PV(z);
        C(0.11, 1.15, x, g+0.575, z, "#d8b21c", 16); ent(new T.SphereGeometry(0.11, 12, 6, 0, Math.PI*2, 0, Math.PI/2), x, g+1.15, z, "#d8b21c");
        addCol(x-0.12, x+0.12, z-0.12, z+0.12, g-0.5, g+1.2); } }
    apron(MD.a-0.4, MD.b+0.4, GZ1, 1, 1.4); }
  { // the windows: glass in a dark frame, an aluminium stool outside each low one
    const winX=(z, o, out)=>{ push("glass", planeGeo(o.b-o.a-0.04, o.head-o.sill-0.04, 0), (o.a+o.b)/2, (o.sill+o.head)/2, z, 0, "#ffffff");
      frX(z, WT, o.a, o.b, o.sill, o.head, TRIM); B(o.b-o.a+0.14, 0.05, WT+0.14, (o.a+o.b)/2, o.sill-0.02, z+out*0.02, TRIM); addCol(o.a, o.b, z-WT/2, z+WT/2, o.sill, o.head); };
    const winZ=(x, o, out)=>{ push("glass", planeGeo(o.b-o.a-0.04, o.head-o.sill-0.04, 0), x, (o.sill+o.head)/2, (o.a+o.b)/2, Math.PI/2, "#ffffff");
      frZ(x, WT, o.a, o.b, o.sill, o.head, TRIM); B(WT+0.14, 0.05, o.b-o.a+0.14, x+out*0.02, o.sill-0.02, (o.a+o.b)/2, TRIM); addCol(x-WT/2, x+WT/2, o.a, o.b, o.sill, o.head); };
    winX(GZ1-WT/2, OW, 1); winX(GZ0+WT/2, BW, -1);
    for(const o of EWIN) winZ(GX1-WT/2, o, 1);
    for(const o of WWIN) winZ(GX0+WT/2, o, -1); }
  { // the colliders: the outer walls round their openings
    const cX=(z0, z1, a, b, gaps)=>{ let u=a; for(const o of gaps.slice().sort((p,q)=>p.a-q.a)){ if(o.sill>FF+0.5) continue; if(o.a>u) addCol(u, o.a, z0, z1, FF-0.5, TOPW); u=o.b; } if(b>u) addCol(u, b, z0, z1, FF-0.5, TOPW); };
    const cZ=(x0, x1, a, b, gaps)=>{ let u=a; for(const o of gaps.slice().sort((p,q)=>p.a-q.a)){ if(o.sill>FF+0.5) continue; if(o.a>u) addCol(x0, x1, u, o.a, FF-0.5, TOPW); u=o.b; } if(b>u) addCol(x0, x1, u, b, FF-0.5, TOPW); };
    cX(GZ1-WT, GZ1, GX0, GX1, SOUTH); cX(GZ0, GZ0+WT, GX0, GX1, NORTH);
    cZ(GX0, GX0+WT, IZ0, IZ1, []); cZ(GX1-WT, GX1, IZ0, IZ1, []);
 }

  /* ---- the annex: the partition from the bays, block on the bay side; three rooms behind it, plaster, a ceiling ---- */
  { runZ("block", PXA, PT, IZ0-0.02, IZ1+0.02, FF-0.01, TOPW, PART, "#a7ad9f", 0.5);
    for(const o of PART){ frZ(PXA, PT, o.a, o.b, o.sill, o.head, TRIM); addFlat(PXA-PT/2-0.01, PXA+PT/2+0.01, o.a, o.b, FF); }
    makeDoor(XF(PXA, PDB.a+0.02, -Math.PI/2), 0, FF+0.01, 0, "THE BREAK ROOM", true, 0, "steel", DOORC);
    makeDoor(XF(PXA, PDP.a+0.02, -Math.PI/2), 0, FF+0.01, 0, "THE PARTS ROOM", true, 0, "steel", DOORC);
    makeDoor(XF(PXA, PDO.a+0.02, -Math.PI/2), 0, FF+0.01, 0, "THE OFFICE", true, 0, "vision", DOORC);
    frX(GZ1-WT/2, WT, MD.a, MD.b, MD.sill, MD.head, TRIM);
    makeDoor(XF(MD.b-0.02, GZ1-WT/2, Math.PI), 0, FF+0.01, 0, "INSPECTION OFFICE", true, 0, "vision", DOORC);
    { let u=IZ0; for(const o of PART){ addCol(PXA-PT/2, PXA+PT/2, u, o.a, FF-0.5, TOPW); u=o.b; } addCol(PXA-PT/2, PXA+PT/2, u, IZ1, FF-0.5, TOPW); }
    for(const z of [PZB, PZO]){ runX("plaster", z, RT, PXA, IX1+0.04, FF-0.01, CLA+0.02, [], PLW, 0.5); addCol(AX0, IX1, z-RT/2, z+RT/2, FF-0.5, CLA); }
    // each room lined, floored and ceiled; two troffers and a lamp
    const ROOMS=[{n:"THE BREAK ROOM", z0:IZ0, z1:PZB-RT/2, fl:"#9a8a72", wall:"#c6bda8"},
                 {n:"THE PARTS ROOM", z0:PZB+RT/2, z1:PZO-RT/2, fl:"#7e7c76", wall:"#c4c2b6"},
                 {n:"THE INSPECTION OFFICE", z0:PZO+RT/2, z1:IZ1, fl:"#7a8288", wall:"#cbc4b0"}];
    for(const R of ROOMS){
      lineX("plaster", R.z1, -1, AX0, IX1, FF, CLA, R.z1===IZ1 ? SOUTH : [], R.wall, 0.5);
      lineX("plaster", R.z0, 1, AX0, IX1, FF, CLA, R.z0===IZ0 ? NORTH : [], R.wall, 0.5);
      lineZ("plaster", AX0, 1, R.z0, R.z1, FF, CLA, PART, R.wall, 0.5); lineZ("plaster", IX1, -1, R.z0, R.z1, FF, CLA, EWIN, R.wall, 0.5);
      floorAt(R.z0===IZ0 ? "quarry" : "concrete", AX0, IX1, R.z0, R.z1, FF+0.012, R.fl, 0.5);
      ceilAt("plaster", AX0, IX1, R.z0, R.z1, CLA, "#d0ccc0", 0.5);
      // the baseboard, rubber, along the long walls
      for(const [z, d] of [[R.z0, 1],[R.z1, -1]]) for(const s of _spans(AX0, IX1, z===IZ1 ? SOUTH : z===IZ0 ? NORTH : [])) if(!s.o || s.o.sill>FF+0.2) B(s.b-s.a-0.02, 0.10, 0.012, (s.a+s.b)/2, FF+0.062, z+d*0.016, "#3a3632");
      const zc=(R.z0+R.z1)/2;
      for(const z of [zc-(R.z1-R.z0)*0.25, zc+(R.z1-R.z0)*0.25]){ B(0.62, 0.05, 1.22, (AX0+IX1)/2, CLA-0.02, z, "#d4d0c6"); push("tube", boxGeo(0.54, 0.012, 1.12, 0), (AX0+IX1)/2, CLA-0.05, z, 0, "#ffffff"); }
      LAMPS.push({x:(AX0+IX1)/2, y:CLA-0.3, z:zc, color:0xf2f6f2, intensity:0.6, dist:8, decay:1.4, indoor:true, vol:[AX0, IX1, R.z0, R.z1, FF-0.5, CLA+0.2]});
      R.zc=zc; }
    WEIGHYARD.rooms=ROOMS; }
  // the bays' lights: round high-bay fixtures on chains under the trusses
  for(const x of [-29, -21]) for(const z of [-2998, -2991.5, -2984.5, -2977.5]){
    tubeE(V3(x, TOPW-0.01, z), V3(x, FF+4.95, z), 0.008, "#3a3c3e");   // (round 67: the chain up to the deck, between the trusses)
    ent(new T.CylinderGeometry(0.16, 0.30, 0.32, 18), x, FF+4.8, z, "#8e969c"); C(0.12, 0.14, x, FF+5.01, z, "#5a5e62", 14);
    push("tube", new T.CircleGeometry(0.27, 18), x, FF+4.634, z, 0, "#ffffff", Math.PI/2, 0); }
  for(const x of [-29, -21]) for(const z of [-2996, -2988, -2980]) LAMPS.push({x:x, y:FF+4.4, z:z, color:0xf4f2ea, intensity:0.85, dist:14, decay:1.3, indoor:true, vol:[IX0, PXA, IZ0, IZ1, PF-0.5, TOPW]});
  // and outside: a wall pack over each door
  for(const [x, z, sd] of [[-29, GZ1, 1],[-21, GZ1, 1],[-29, GZ0, -1],[-21, GZ0, -1],[-14.1, GZ1, 1]]){ const y=x===-14.1 ? FF+2.9 : FF+5.6;
    B(0.36, 0.24, 0.18, x, y, z+sd*0.10, "#3a3c3e"); push("lamplens", planeGeo(0.30, 0.10, 0), x, y-0.121, z+sd*0.11, 0, "#ffffff", Math.PI/2, 0);
    LAMPS.push({x:x, y:y-0.3, z:z+sd*0.8, color:0xffd9a8, intensity:0.85, dist:16, decay:1.3, mothy:true}); }
  addZone(GX0, GX1, GZ0, GZ1, PF-1, TOPW, "I-79 WEIGH STATION · INSPECTION GARAGE", true);
  for(const R of WEIGHYARD.rooms) addZone(AX0, IX1, R.z0, R.z1, FF-0.5, CLA, "I-79 WEIGH STATION · "+R.n, true);

  /* ---- the bays' fittings ---- */
  { const X0=IX0;
    // along the west wall: the bench and its vise, the pegboard over it, the tool chest, the parts washer, the drums, the compressor
    B(0.72, 0.06, 2.6, X0+0.38, FF+0.90, -2997.7, "#6a4a2a"); for(const z of [-2998.9, -2996.5]) B(0.66, 0.87, 0.06, X0+0.38, FF+0.435, z, "#4a5a6a");
    B(0.60, 0.04, 2.4, X0+0.36, FF+0.25, -2997.7, "#4a5a6a"); B(0.24, 0.16, 0.14, X0+0.62, FF+1.01, -2996.9, "#2a4a8a"); C(0.02, 0.26, X0+0.62, FF+1.03, -2996.9, "#8a8e90", 8, 0, 0, Math.PI/2);
    B(0.02, 1.0, 2.4, X0+0.02, FF+1.65, -2997.7, "#9a8a6a"); for(let k=0;k<10;k++) B(0.04, 0.03+0.2*hash2(k, 3), 0.05, X0+0.05, FF+1.4+0.6*hash2(k, 7), -2998.7+k*0.22, ["#c42a1a","#2a4a8a","#3a3c3e","#8a8e90"][k%4]);
    addCol(X0, X0+0.76, -2999.05, -2996.35, FF-0.5, FF+1.0);
    RB(0.62, 1.10, 1.06, X0+0.36, FF+0.62, -2994.6, "#b8201a", 0, 0.03); for(let k=0;k<7;k++) B(0.012, 0.02, 0.9, X0+0.672, FF+0.25+k*0.13, -2994.6, "#c8ccd0");
    for(const z of [-2995.0, -2994.2]) C(0.05, 0.06, X0+0.5, FF+0.035, z, "#1d1d1e", 10, 0, 0, Math.PI/2); addCol(X0, X0+0.7, -2995.15, -2994.05, FF-0.5, FF+1.2);
    RB(0.7, 0.9, 1.0, X0+0.38, FF+0.45, -2991.0, "#3a6a3a", 0, 0.03); B(0.62, 0.04, 0.9, X0+0.38, FF+0.92, -2991.0, "#2a2c2e"); tubeE(V3(X0+0.5, FF+0.94, -2991.2), V3(X0+0.5, FF+1.3, -2991.0), 0.012, "#8a8e90");
    addCol(X0, X0+0.75, -2991.52, -2990.48, FF-0.5, FF+1.0);
    for(const [z, c] of [[-2986.8, "#1d3a8a"],[-2986.1, "#1d3a8a"],[-2985.4, "#c42a1a"]]){ C(0.29, 0.88, X0+0.4, FF+0.44, z, c, 20); C(0.30, 0.03, X0+0.4, FF+0.30, z, "#5a5e62", 20); C(0.30, 0.03, X0+0.4, FF+0.62, z, "#5a5e62", 20); }
    addCol(X0, X0+0.72, -2987.12, -2985.08, FF-0.5, FF+0.9);
    RB(0.9, 1.0, 1.4, X0+0.52, FF+0.5, -2982.2, "#5a5e62", 0, 0.04); C(0.24, 1.2, X0+0.55, FF+1.1, -2982.6, "#5a5e62", 18, Math.PI/2, 0, 0);
    addCol(X0, X0+1.0, -2983.0, -2981.4, FF-0.5, FF+1.4);
    C(0.38, 1.45, X0+0.48, FF+0.42, -2977.6, "#c42a1a", 20, Math.PI/2, 0, 0); B(0.5, 0.36, 0.42, X0+0.48, FF+0.98, -2977.9, "#3a3c3e"); C(0.12, 0.12, X0+0.48, FF+1.22, -2977.9, "#2a2c2e", 14);   /* (round 67: on the box, not past its end) */
    addCol(X0, X0+0.9, -2978.4, -2976.8, FF-0.5, FF+1.3);
    // the hose reels and an extinguisher on the wall; the eye wash and a first-aid box on the partition
    for(const z of [-2988.4, -2980.2]){ C(0.22, 0.12, X0+0.08, FF+1.9, z, "#d8b21c", 18, 0, 0, Math.PI/2); C(0.18, 0.13, X0+0.08, FF+1.9, z, "#1d1d1e", 18, 0, 0, Math.PI/2); }
    C(0.08, 0.5, X0+0.12, FF+0.95, -2989.4, "#c41a1a", 14); B(0.1, 0.05, 0.05, X0+0.12, FF+1.24, -2989.4, "#1d1d1e");
    B(0.05, 0.5, 0.4, PXA-PT/2-0.04, FF+1.2, -2986.2, "#2e8a3a"); B(0.05, 0.4, 0.3, PXA-PT/2-0.045, FF+1.6, -2993.6, "#d4ccb8"); B(0.012, 0.06, 0.2, PXA-PT/2-0.078, FF+1.6, -2993.6, "#c42a1a");
    // the tire cage in the east bay's south-east corner, a floor jack, a creeper, wheel chocks and cones by the rig
    { const x0=-18.3, x1=-17.25, z0=-2978.6, z1=-2975.6;
      for(const x of [x0, x1]) for(const z of [z0, z1]) B(0.04, 1.9, 0.04, x, FF+0.95, z, "#3a3c3e");
      for(const y of [FF+0.6, FF+1.25]) B(x1-x0, 0.03, z1-z0, (x0+x1)/2, y, (z0+z1)/2, "#4a4c4e");
      for(let k=0;k<4;k++) for(const y of [FF+0.04, FF+0.66]) ent(new T.TorusGeometry(0.40, 0.13, 8, 20), (x0+x1)/2, y+0.40, z0+0.45+k*0.72, "#1d1d1e", 0, Math.PI/2, 0);
      addCol(x0-0.05, x1+0.05, z0-0.05, z1+0.05, FF-0.5, FF+1.9); }
    B(0.36, 0.14, 1.1, -23.4, FF+0.12, -2984.0, "#c42a1a"); tubeE(V3(-23.4, FF+0.2, -2983.5), V3(-23.4, FF+0.95, -2983.1), 0.02, "#c42a1a");
    for(const dx of [-0.15, 0.15]) for(const dz of [-0.45, 0.4]) C(0.045, 0.03, -23.4+dx, FF+0.045, -2984.0+dz, "#2a2a2c", 12, 0, 0, Math.PI/2);   // (round 67: the jack on its wheels)
    B(0.46, 0.06, 1.0, -23.6, FF+0.1, -2993.5, "#2a2c2e"); for(const z of [-2993.9, -2993.1]) for(const x of [-23.8, -23.4]) C(0.035, 0.05, x, FF+0.035, z, "#1d1d1e", 8, 0, 0, Math.PI/2);
    for(const [x, z] of [[-19.4, -2998.6],[-19.4, -2978.0],[-22.6, -2978.0]]){ B(0.36, 0.03, 0.36, x, FF+0.016, z, "#1d1d1e"); ent(new T.ConeGeometry(0.15, 0.56, 12), x, FF+0.31, z, "#ff6a1a"); ent(new T.CylinderGeometry(0.105, 0.12, 0.09, 12), x, FF+0.36, z, "#d8d4c8"); }
    // the bays' lines on the floor: yellow, a lane each side of the trucks, sunk a little
    for(const x of [-32.35, -25.65, -24.35, -17.65]) BB(x-0.05, x+0.05, FF-0.002, FF+0.005, IZ0+0.6, IZ1-0.6, "#d8b21c");
    // signs: WATCH YOUR STEP at the pit's steps, NO SMOKING on the partition, the safety board
    { const x=-29, z=PZ1+0.9;
      B(0.05, 1.0, 0.05, x+1.05, FF+0.5, z, "#3a3c3e"); B(0.32, 0.03, 0.32, x+1.05, FF+0.015, z, "#2a2c2e"); addCol(x+0.9, x+1.2, z-0.15, z+0.15, FF-0.5, FF+1.2);
      sign(0.46, 0.30, (c,Wd,Hh)=>{ c.fillStyle="#e6c21c"; c.fillRect(0,0,Wd,Hh); c.fillStyle="#1d1d1e"; c.fillRect(Wd*0.04, Hh*0.06, Wd*0.92, Hh*0.88); c.fillStyle="#e6c21c"; c.fillRect(Wd*0.08, Hh*0.12, Wd*0.84, Hh*0.76);
          c.fillStyle="#1d1d1e"; fitText(c, "PIT", Wd*0.80, Hh*0.30, Wd/2, Hh*0.34, "900"); fitText(c, "WATCH YOUR STEP", Wd*0.80, Hh*0.22, Wd/2, Hh*0.66, "800"); }, x+1.05, FF+1.05, z+0.035, 0, false); }
    sign(0.6, 0.4, (c,Wd,Hh)=>{ c.fillStyle="#d8d0c0"; c.fillRect(0,0,Wd,Hh); c.strokeStyle="#c41a1a"; c.lineWidth=Hh*0.05; c.strokeRect(Hh*0.04, Hh*0.04, Wd-Hh*0.08, Hh-Hh*0.08);
        c.fillStyle="#c41a1a"; fitText(c, "NO SMOKING", Wd*0.78, Hh*0.30, Wd/2, Hh*0.34, "900"); c.fillStyle="#1d1d1e"; fitText(c, "FUEL · OIL · SOLVENTS", Wd*0.78, Hh*0.18, Wd/2, Hh*0.68, "700"); },
      PXA-PT/2-0.02, FF+2.0, -2988.6, -Math.PI/2, false);
    sign(1.6, 1.0, (c,Wd,Hh)=>{ c.fillStyle="#1d3a5a"; c.fillRect(0,0,Wd,Hh); c.fillStyle="#d8d0c0"; fitText(c, "DAYS WITHOUT A LOST-TIME INJURY", Wd*0.80, Hh*0.14, Wd/2, Hh*0.18, "800");
        c.fillStyle="#d8d0c0"; c.fillRect(Wd*0.3, Hh*0.32, Wd*0.4, Hh*0.42); c.fillStyle="#1d1d1e"; fitText(c, "412", Wd*0.32, Hh*0.34, Wd/2, Hh*0.53, "900", "monospace");
        c.fillStyle="#e6c21c"; fitText(c, "SAFETY IS NO ACCIDENT", Wd*0.76, Hh*0.12, Wd/2, Hh*0.86, "800"); }, PXA-PT/2-0.02, FF+2.6, -2994.6, -Math.PI/2, false); }

  /* ---- the trucks in the bays: a box truck over the pit, a rig in the east bay; solid over the floor, not down in the pit ---- */
  const truck=(kind, paint, tr, liv, x, nz, gy, y0)=>{ const m=buildVehicleMesh(kind, paint, tr, liv), S=m.spec, zc=nz+S.nose, mid=zc-(S.nose+S.tail)/2;
    m.g.position.set(x, gy, zc); m.g.rotation.y=Math.PI; scene.add(m.g); WHEEL_POOL.register({g:m.g, lod:m.lod, spin:0}, S);
    addColOB(x, mid, Math.PI, S.hw+0.03, (S.nose-S.tail)/2, y0===undefined ? gy : y0, gy+S.ht); return {x:x, zc:zc, S:S, nz:nz, tz:zc-S.tail}; };
  const BOX=truck(4, "#d8d2c0", "#c9c9c4", 0, -29, -2993.0, FF, FF+0.5);
  const RIG=truck(6, TRUCK_PAINTS[2], "#c9c9c4", 1, -21, -2999.95, FF);
  for(const sd of [-1,1]) for(const T0 of [BOX, RIG]){ const az=T0.zc-T0.S.axles[T0.S.axles.length-1]+T0.S.wr+0.12;
    B(0.20, 0.14, 0.24, T0.x+sd*(T0.S.hw-0.22), FF+0.075, az, "#d8b21c"); }

  /* ---- the annex's rooms ---- */
  { const R=WEIGHYARD.rooms, FL=FF+0.012, X1=IX1;
    const chair=(x, z, ry, lbl, col)=>{ RB(0.48, 0.07, 0.46, x, FL+0.45, z, col||"#2a2c30", ry, 0.02); RB(0.46, 0.46, 0.06, x+Math.sin(ry)*0.21, FL+0.75, z+Math.cos(ry)*0.21, col||"#2a2c30", ry, 0.02);
      C(0.025, 0.40, x, FL+0.22, z, "#5a5e62", 8); for(let k=0;k<5;k++){ const a=k*Math.PI*0.4; B(0.04, 0.03, 0.26, x+Math.sin(a)*0.12, FL+0.03, z+Math.cos(a)*0.12, "#3a3c3e", a); }
      addCol(x-0.25, x+0.25, z-0.25, z+0.25, FL-0.5, FL+0.5); addSeat(x, z, FL, ry, lbl); };
    const desk=(x, z, w, d, ry, col)=>{ const s=Math.abs(Math.sin(ry))>0.5, hw=s ? d/2 : w/2, hd=s ? w/2 : d/2;
      B(s ? d : w, 0.04, s ? w : d, x, FL+0.74, z, col||"#8a7a62"); for(const [ax, az] of [[-1,-1],[1,-1],[-1,1],[1,1]]) B(0.04, 0.72, 0.04, x+ax*(hw-0.04), FL+0.36, z+az*(hd-0.04), "#3a3c3e");
      addCol(x-hw, x+hw, z-hd, z+hd, FL-0.5, FL+0.78); };
    // (a screen's ry: the way it faces)
    const screen=(x, z, ry)=>{ B(0.20, 0.02, 0.16, x, FL+0.77, z, "#2a2c2e", ry); B(0.04, 0.22, 0.04, x, FL+0.88, z, "#2a2c2e", ry);
      B(0.56, 0.34, 0.03, x, FL+1.08, z, "#1a1c1e", ry);
      sign(0.52, 0.30, (c,Wd,Hh)=>{ c.fillStyle="#0e2236"; c.fillRect(0,0,Wd,Hh); c.fillStyle="#3a6a9a"; c.fillRect(0,0,Wd,Hh*0.1);
          for(let k=0;k<8;k++){ c.fillStyle=k%2 ? "#16304a" : "#1a3a5a"; c.fillRect(Wd*0.04, Hh*(0.16+k*0.09), Wd*0.92, Hh*0.08); c.fillStyle="#8ab4d8"; c.fillRect(Wd*0.06, Hh*(0.18+k*0.09), Wd*(0.2+0.5*hash2(k, ry)), Hh*0.04); } },
        x+Math.sin(ry)*0.022, FL+1.08, z+Math.cos(ry)*0.022, ry, true, 208); };
    // THE OFFICE: two desks, each with its chair and screen; the files; two chairs by the door for the drivers; coffee
    const O=R[2];
    desk(-13.5, O.z0+0.38, 1.6, 0.75, 0); chair(-13.5, O.z0+1.42, 0, "THE DESK CHAIR"); screen(-13.6, O.z0+0.22, 0);
    B(0.32, 0.02, 0.12, -13.4, FL+0.77, O.z0+0.62, "#d8d4c8"); B(0.24, 0.09, 0.30, -12.95, FL+0.80, O.z0+0.3, "#2a2c2e");
    desk(X1-0.38, -2979.4, 1.6, 0.75, Math.PI/2); chair(X1-1.42, -2979.4, -Math.PI/2, "THE DESK CHAIR"); screen(X1-0.22, -2979.3, -Math.PI/2);
    for(let k=0;k<4;k++){ const z=-2980.8+k*0.52; B(0.48, 1.32, 0.48, AX0+0.26, FL+0.66, z, "#6a7078"); for(let d=0;d<4;d++) B(0.012, 0.02, 0.16, AX0+0.505, FL+0.25+d*0.32, z, "#c8ccd0"); }
    addCol(AX0, AX0+0.52, -2981.08, -2978.68, FL-0.5, FL+1.34);
    for(const x of [-16.35, -15.65]){ chair(x, IZ1-0.42, 0, "A CHAIR BY THE DOOR", "#3a4a6a"); }
    B(0.5, 0.86, 0.46, X1-0.27, FL+0.43, O.z0+0.27, "#6a5a48"); B(0.24, 0.34, 0.22, X1-0.27, FL+1.03, O.z0+0.27, "#1d1d1e"); C(0.06, 0.1, X1-0.2, FL+0.91, O.z0+0.2, "#c8c4b8", 10);
    addCol(X1-0.52, X1, O.z0, O.z0+0.52, FL-0.5, FL+1.2);
    // the map of the state's truck routes on the partition, a whiteboard, the clock
    sign(1.5, 1.0, (c,Wd,Hh)=>{ c.fillStyle="#d8d0c0"; c.fillRect(0,0,Wd,Hh); c.fillStyle="#c8d8b0"; c.beginPath(); c.moveTo(Wd*0.06, Hh*0.22); c.lineTo(Wd*0.12, Hh*0.12); c.lineTo(Wd*0.94, Hh*0.14); c.lineTo(Wd*0.95, Hh*0.86); c.lineTo(Wd*0.06, Hh*0.88); c.closePath(); c.fill();
        c.strokeStyle="#c42a1a"; c.lineWidth=4; for(let k=0;k<6;k++){ c.beginPath(); c.moveTo(Wd*(0.08+0.15*k), Hh*0.2); c.bezierCurveTo(Wd*(0.2+0.1*k), Hh*0.4, Wd*(0.1+0.14*k), Hh*0.6, Wd*(0.12+0.13*k), Hh*0.86); c.stroke(); }
        c.strokeStyle="#1d3a8a"; c.lineWidth=3; for(let k=0;k<4;k++){ c.beginPath(); c.moveTo(Wd*0.07, Hh*(0.3+0.15*k)); c.bezierCurveTo(Wd*0.4, Hh*(0.25+0.16*k), Wd*0.6, Hh*(0.38+0.12*k), Wd*0.94, Hh*(0.3+0.14*k)); c.stroke(); }
        c.fillStyle="#1d1d1e"; fitText(c, "TRUCK ROUTES · LIMITS", Wd*0.78, Hh*0.08, Wd/2, Hh*0.07, "800"); }, AX0+0.02, FL+1.6, -2985.4, Math.PI/2, false);
    B(0.03, 1.0, 1.6, AX0+0.024, FL+1.75, -2976.4, "#c8c8c0"); sign(1.5, 0.9, (c,Wd,Hh)=>{ c.fillStyle="#dcdad2"; c.fillRect(0,0,Wd,Hh); c.strokeStyle="#2a4a8a"; c.lineWidth=3;
        for(let k=0;k<6;k++){ c.beginPath(); c.moveTo(Wd*0.08, Hh*(0.16+k*0.12)); for(let i=0;i<10;i++) c.lineTo(Wd*(0.08+i*0.05+0.02*hash2(i,k)), Hh*(0.16+k*0.12)+Hh*0.03*(hash2(k,i)-0.5)); c.stroke(); } }, AX0+0.05, FL+1.75, -2976.4, Math.PI/2, false);
    C(0.16, 0.03, -15.6, FL+2.4, O.z0+0.03, "#2a2c2e", 20, Math.PI/2, 0, 0); C(0.14, 0.032, -15.6, FL+2.4, O.z0+0.034, "#d8d4c8", 20, Math.PI/2, 0, 0);
    // THE PARTS ROOM: shelving along the east wall and the north partition, boxes on them; a counter by the door
    const P=R[1], shelf=(x0, x1, z0, z1)=>{ for(const [x, z] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1]]) B(0.04, 2.1, 0.04, x, FL+1.05, z, "#4a5a6a");
      for(let k=0;k<5;k++){ const y=FL+0.12+k*0.46; B(x1-x0, 0.025, z1-z0, (x0+x1)/2, y, (z0+z1)/2, "#7a848c");
        const L=Math.max(x1-x0, z1-z0), along=x1-x0>z1-z0; let u=0.05;
        while(u<L-0.3){ const bw=0.22+0.3*hash2(u*7, k+x0), bh=0.16+0.2*hash2(k, u*3); if(u+bw>L-0.05) break;
          const c=["#b08a5a","#a07a4a","#c4a070","#2a4a8a","#c42a1a","#8a8e90"][Math.floor(hash2(u, k*3+z0)*6)];
          if(along) B(bw-0.02, bh, (z1-z0)*0.8, x0+u+bw/2, y+0.013+bh/2, (z0+z1)/2, c); else B((x1-x0)*0.8, bh, bw-0.02, (x0+x1)/2, y+0.013+bh/2, z0+u+bw/2, c);
          u+=bw; } }
      addCol(x0-0.03, x1+0.03, z0-0.03, z1+0.03, FL-0.5, FL+2.1); };
    shelf(X1-0.52, X1-0.04, P.z0+0.9, P.z1-0.1); shelf(AX0+1.1, X1-0.9, P.z0+0.04, P.z0+0.5);
    B(0.6, 0.92, 1.4, AX0+0.7, FL+0.46, P.z1-1.0, "#6a6e72"); B(0.64, 0.04, 1.44, AX0+0.7, FL+0.94, P.z1-1.0, "#8a7a62"); addCol(AX0+0.4, AX0+1.0, P.z1-1.7, P.z1-0.3, FL-0.5, FL+0.96);
    // THE BREAK ROOM: the table and four chairs, the lockers, the counter with its sink and microwave, the fridge, the TV
    const Bk=R[0], tx=-13.4, tz=-2998.0;
    B(1.6, 0.04, 0.8, tx, FL+0.74, tz, "#b8a888"); for(const [ax, az] of [[-0.72,-0.32],[0.72,-0.32],[-0.72,0.32],[0.72,0.32]]) B(0.04, 0.72, 0.04, tx+ax, FL+0.36, tz+az, "#3a3c3e");
    addCol(tx-0.8, tx+0.8, tz-0.4, tz+0.4, FL-0.5, FL+0.76);
    for(const dx of [-0.4, 0.4]){ chair(tx+dx, tz-0.68, Math.PI, "A CHAIR AT THE TABLE", "#7a2a1a"); chair(tx+dx, tz+0.68, 0, "A CHAIR AT THE TABLE", "#7a2a1a"); }
    for(let k=0;k<4;k++){ const x=AX0+0.25+k*0.42; B(0.4, 1.8, 0.46, x, FL+0.9, Bk.z0+0.24, "#5a6a7a"); for(let s=0;s<3;s++) B(0.2, 0.02, 0.005, x, FL+1.55+s*0.03, Bk.z0+0.473, "#2a3a4a"); B(0.03, 0.08, 0.02, x+0.14, FL+1.0, Bk.z0+0.476, "#c8ccd0"); }
    addCol(AX0, AX0+1.72, Bk.z0, Bk.z0+0.48, FL-0.5, FL+1.82);
    B(0.62, 0.88, 2.7, X1-0.31, FL+0.44, Bk.z1-1.42, "#8a7a62"); B(0.64, 0.04, 2.72, X1-0.32, FL+0.9, Bk.z1-1.42, "#c8c0a8");
    B(0.42, 0.04, 0.5, X1-0.32, FL+0.905, Bk.z1-1.0, "#9aa0a4"); B(0.44, 0.28, 0.34, X1-0.3, FL+1.06, Bk.z1-2.3, "#2a2c2e"); B(0.02, 0.18, 0.22, X1-0.52, FL+1.06, Bk.z1-2.36, "#1a3a2a");
    tubeE(V3(X1-0.08, FL+0.92, Bk.z1-1.0), V3(X1-0.08, FL+1.2, Bk.z1-1.0), 0.012, "#b8bcbc"); tubeE(V3(X1-0.08, FL+1.2, Bk.z1-1.0), V3(X1-0.22, FL+1.2, Bk.z1-1.0), 0.012, "#b8bcbc");
    addCol(X1-0.64, X1, Bk.z1-2.8, Bk.z1-0.04, FL-0.5, FL+0.92);
    RB(0.7, 1.75, 0.68, X1-0.37, FL+0.875, Bk.z0+0.42, "#c8c2b2", 0, 0.03); B(0.02, 0.5, 0.03, X1-0.74, FL+1.2, Bk.z0+0.7, "#8a8e90"); addCol(X1-0.72, X1, Bk.z0, Bk.z0+0.78, FL-0.5, FL+1.76);
    B(0.06, 0.5, 0.86, AX0+0.03, FL+1.9, Bk.z1-2.2, "#1a1a1c"); B(0.012, 0.44, 0.8, AX0+0.065, FL+1.9, Bk.z1-2.2, "#0e1418"); }

  /* ---- the out-of-service lot: three rigs held, chocked, a sawhorse and a placard in front of each ---- */
  const OOSR=[];
  [[-29.5, 7, 4],[-22.0, 5, 6],[-14.5, 6, 0]].forEach(([x, kind, pi], k)=>{
    const m=buildVehicleMesh(kind, TRUCK_PAINTS[pi], ["#c9c9c4","#d8d0c8","#b8b4aa"][k], k%2), S=m.spec, nz=OS.z0+2.6, zc=nz+S.nose, mid=zc-(S.nose+S.tail)/2, gy=roadY(mid)+PAVE_T;
    m.g.position.set(x, gy, zc); m.g.rotation.y=Math.PI; scene.add(m.g); WHEEL_POOL.register({g:m.g, lod:m.lod, spin:0}, S);
    addColOB(x, mid, Math.PI, S.hw+0.03, (S.nose-S.tail)/2, gy, gy+S.ht);
    OOSR.push({x:x, nz:nz, tz:zc-S.tail, S:S, gy:gy});
    for(const sd of [-1,1]){ const az=zc-S.axles[1]+S.wr+0.12; B(0.20, 0.14, 0.24, x+sd*(S.hw-0.22), roadY(az)+PAVE_T+0.07, az, "#d8b21c"); }
    // the sawhorse across its nose, a placard hung on it
    const sz=nz-1.3, g=roadY(sz)+PAVE_T+0.006;
    B(1.6, 0.10, 0.06, x, g+0.86, sz, "#d8a818"); for(let s=0;s<6;s++) B(0.22, 0.104, 0.065, x-0.6+s*0.24, g+0.86, sz, s%2 ? "#1d1d1e" : "#d8a818");
    for(const sx of [-0.7, 0.7]) for(const sz2 of [-0.2, 0.2]) tubeE(V3(x+sx, g+0.82, sz), V3(x+sx*1.05, g, sz+sz2), 0.025, "#8a7a5a");
    addCol(x-0.8, x+0.8, sz-0.25, sz+0.25, g-0.5, g+0.95);
    sign(0.6, 0.42, (c,Wd,Hh)=>{ c.fillStyle="#d8d0c0"; c.fillRect(0,0,Wd,Hh); c.fillStyle="#c41a1a"; c.fillRect(0,0,Wd,Hh*0.34);
        c.fillStyle="#d8d0c0"; fitText(c, "OUT OF SERVICE", Wd*0.80, Hh*0.22, Wd/2, Hh*0.17, "900");
        c.fillStyle="#1d1d1e"; fitText(c, "DO NOT OPERATE", Wd*0.78, Hh*0.18, Wd/2, Hh*0.52, "800");
        fitText(c, "UNTIL REPAIRED · CVSA", Wd*0.74, Hh*0.13, Wd/2, Hh*0.78, "700"); }, x, g+0.6, sz-0.045, Math.PI, false); });
  WEIGHYARD.oos=OOSR;
  // a sign at the lot's mouth
  { const x=OS.x0+1.0, z=OS.z0+0.8, g=roadY(z)+PAVE_T+0.006;
    for(const dx of [-0.75, 0.75]){ tubeE(V3(x+dx, g-0.1, z+0.05), V3(x+dx, g+2.1, z+0.05), 0.03, "#8a8e90"); }
    B(1.8, 0.9, 0.05, x, g+1.6, z, "#5a5e62");
    sign(1.7, 0.8, (c,Wd,Hh)=>{ c.fillStyle="#d8d0c0"; c.fillRect(0,0,Wd,Hh); c.fillStyle="#1d3a5a"; c.fillRect(Wd*0.03, Hh*0.05, Wd*0.94, Hh*0.9);
        c.fillStyle="#d8d0c0"; fitText(c, "OUT-OF-SERVICE", Wd*0.80, Hh*0.26, Wd/2, Hh*0.32, "900"); fitText(c, "PARKING ONLY", Wd*0.80, Hh*0.26, Wd/2, Hh*0.66, "900"); }, x, g+1.6, z-0.036, Math.PI, false);
    addCol(x-0.9, x+0.9, z-0.06, z+0.1, g-0.5, g+2.1); }

  /* ---- the drivers' shelter: a slab, four posts, a roof sloped to the back, a picnic table, two vending machines, a bin ---- */
  const SHL={x0:-8.8, x1:-4.6, z0:-2956.0, z1:-2948.0};
  { const S=SHL, cx=(S.x0+S.x1)/2, cz=(S.z0+S.z1)/2, g=PV(cz), sy=g+0.10;
    bx("concrete", S.x1-S.x0, 0.30, S.z1-S.z0, cx, sy-0.15, cz, 0.5, 0, "#a6a298"); addFlat(S.x0, S.x1, S.z0, S.z1, sy);
    const hF=sy+2.75, hB=sy+2.35;
    for(const [x,z] of [[S.x0+0.15, S.z0+0.15],[S.x1-0.15, S.z0+0.15],[S.x0+0.15, S.z1-0.15],[S.x1-0.15, S.z1-0.15]]){
      const h=x<cx ? hF : hB; B(0.12, h-sy, 0.12, x, (sy+h)/2, z, "#3a4a5a"); addCol(x-0.08, x+0.08, z-0.08, z+0.08, sy-0.5, h); }
    const run=S.x1-S.x0-0.3, ang=Math.atan2(hF-hB, run), Lb=Math.hypot(run, hF-hB);
    for(const z of [S.z0+0.15, S.z1-0.15]) ent(boxGeo(Lb+0.5, 0.14, 0.10), cx, (hF+hB)/2-0.07, z, "#3a4a5a", 0, 0, -ang);
    ent(boxGeo(Lb+0.56, 0.05, S.z1-S.z0+0.66), cx, (hF+hB)/2+0.03, cz, "#6a2a22", 0, 0, -ang);
    B(0.04, 0.45, S.z1-S.z0-0.3, S.x0+0.08, hF-0.38, cz, "#3a4a5a");
    addRoof(S.x0-0.3, S.x1+0.3, S.z0-0.3, S.z1+0.3, hF+0.2);
    // the picnic table along it, its benches either side
    const tx=cx-0.5, tz=cz-0.8;
    B(0.78, 0.05, 1.9, tx, sy+0.74, tz, "#7a5a3a"); for(const sd of [-1,1]){ B(0.28, 0.045, 1.9, tx+sd*0.62, sy+0.44, tz, "#7a5a3a");
      for(const ez of [-0.7, 0.7]) tubeE(V3(tx+sd*0.7, sy, tz+ez), V3(tx-sd*0.1, sy+0.72, tz+ez), 0.025, "#3a3c3e"); }
    addCol(tx-0.4, tx+0.4, tz-0.95, tz+0.95, sy-0.5, sy+0.76);
    for(const sd of [-1,1]) for(const dz of [-0.45, 0.45]) addSeat(tx+sd*0.62, tz+dz, sy, sd<0 ? -Math.PI/2 : Math.PI/2, "THE PICNIC TABLE", false, 0.70);
    for(const sd of [-1,1]) addCol(tx+sd*0.62-0.15, tx+sd*0.62+0.15, tz-0.95, tz+0.95, sy-0.5, sy+0.46);
    // the vending machines against the back, facing the table; a bin at the front
    for(const [z, col, lbl] of [[cz+1.6, "#1d3a8a", "COLD DRINKS"], [cz+2.6, "#7a1a1a", "SNACKS"]]){
      RB(0.80, 1.82, 0.92, S.x1-0.55, sy+0.91, z, "#2a2c2e", 0, 0.03); B(0.02, 1.5, 0.82, S.x1-0.96, sy+1.0, z, col);
      sign(0.68, 1.1, (c,Wd,Hh)=>{ c.fillStyle="#141618"; c.fillRect(0,0,Wd,Hh); for(let r=0;r<5;r++) for(let q=0;q<4;q++){ c.fillStyle=["#c42a1a","#e6c21c","#2a8a3a","#3a6aba","#d8d0c0"][(r+q*2)%5]; c.fillRect(Wd*(0.08+q*0.22), Hh*(0.2+r*0.15), Wd*0.16, Hh*0.1); }
          c.fillStyle="#d8d0c0"; fitText(c, lbl, Wd*0.80, Hh*0.10, Wd/2, Hh*0.08, "900"); }, S.x1-0.982, sy+1.06, z, -Math.PI/2, true, 160);
      addCol(S.x1-1.0, S.x1-0.1, z-0.47, z+0.47, sy-0.5, sy+1.84); }
    C(0.26, 0.86, S.x0+0.5, sy+0.43, S.z0+0.5, "#3a5a3a", 18); C(0.28, 0.05, S.x0+0.5, sy+0.885, S.z0+0.5, "#2a3a2a", 18); addCol(S.x0+0.22, S.x0+0.78, S.z0+0.22, S.z0+0.78, sy-0.5, sy+0.9);
    sign(1.2, 0.4, (c,Wd,Hh)=>{ c.fillStyle="#1d3a5a"; c.fillRect(0,0,Wd,Hh); c.fillStyle="#d8d0c0"; fitText(c, "DRIVERS WAIT HERE", Wd*0.80, Hh*0.50, Wd/2, Hh/2, "900"); },
      S.x0+0.048, hF-0.38, cz, -Math.PI/2, false);
    LAMPS.push({x:cx, y:hF-0.4, z:cz, color:0xffe2b8, intensity:0.6, dist:9, decay:1.4, mothy:true});
    B(0.56, 0.06, 0.18, cx, (hF+hB)/2-0.06, cz, "#3a3c3e"); push("lamplens", planeGeo(0.5, 0.12, 0), cx, (hF+hB)/2-0.094, cz, 0, "#ffffff", Math.PI/2, 0);
    WEIGHYARD.shelter={x:tx-0.62, z:tz-0.45, y:sy}; }

  /* ---- the cruiser on the yard by the flagpole ---- */
  { const cx=-7.0, cz=-2969.5, gy=PV(cz)-0.004;
    const V=parkCruiser(cx, cz, Math.PI, gy);                                                   // (round 59: you can drive it)
    WEIGHYARD.cruiser={x:cx, z:cz, y:PV(cz), hw:V.spec.hw}; }
  { // the flagpole: a tapered pole on a base, a ball on top, the flag rippled as it hangs out on the wind
    const fx=-6.4, fz=-2977.2, g=PV(fz), H=9.5;
    bx("concrete", 1.0, 0.36, 1.0, fx, g+0.12, fz, 0.5, 0, "#a6a298"); addCol(fx-0.5, fx+0.5, fz-0.5, fz+0.5, g-0.5, g+0.3);
    ent(new T.CylinderGeometry(0.045, 0.075, H, 14), fx, g+0.30+H/2, fz, "#b8bcbc"); ent(new T.SphereGeometry(0.09, 12, 8), fx, g+0.36+H, fz, "#c8a040");
    addCol(fx-0.08, fx+0.08, fz-0.08, fz+0.08, g, g+H);
    const ft=signTex(380, 200, (c,Wd,Hh)=>{ for(let k=0;k<13;k++){ c.fillStyle=k%2 ? "#d8d0c0" : "#a8202a"; c.fillRect(0, k*Hh/13, Wd, Hh/13+1); }
      c.fillStyle="#1d2a5a"; c.fillRect(0, 0, Wd*0.4, Hh*7/13); c.fillStyle="#d8d0c0";
      for(let r=0;r<9;r++) for(let q=0;q<(r%2 ? 5 : 6);q++){ c.beginPath(); c.arc(Wd*(0.033+q*0.066+(r%2)*0.033), Hh*(0.03+r*0.052), 2.6, 0, Math.PI*2); c.fill(); } });
    const fg=new T.PlaneGeometry(1.8, 0.95, 16, 1), P=fg.attributes.position;
    for(let i=0;i<P.count;i++){ const u=(P.getX(i)+0.9)/1.8; P.setZ(i, Math.sin(u*7.5)*0.09*u); P.setY(i, P.getY(i)-u*u*0.14); }
    fg.computeVertexNormals();
    const fm=new T.Mesh(fg, new T.MeshStandardMaterial({map:ft, roughness:0.8, side:T.DoubleSide})); fm.position.set(fx+0.95, g+0.3+H-0.55, fz); fm.rotation.y=0.35;
    fm.castShadow=true; fm.matrixAutoUpdate=false; fm.updateMatrix(); scene.add(fm); }

  /* ---- the gantry over the off-ramp: two posts clear of the paving, a truss across, the readers and a camera over the lane ---- */
  { const P=W.off; let i=P.findIndex(p=>p.z<-2790); if(i<1) i=Math.floor(P.length*0.6);
    const a=P[i-1], b=P[i+1]||P[i], p=P[i], dx=b.x-a.x, dz=b.z-a.z, L=Math.hypot(dx, dz), ux=dx/L, uz=dz/L, nx=-uz, nz=ux, ry=Math.atan2(-nz, nx);   // (ry: a box's own x along n, its z back along the ramp)
    let off=4.6; while(off<9 && (onPave(p.x+nx*off, p.z+nz*off, 0.4) || onPave(p.x-nx*off, p.z-nz*off, 0.4))) off+=0.3;
    const ys=p.y+PAVE_T, top=ys+6.6;
    for(const sd of [-1,1]){ const x=p.x+nx*off*sd, z=p.z+nz*off*sd, g=groundY(x, z);
      bx("concrete", 0.9, 0.6, 0.9, x, g+0.15, z, 0.5, 0, "#a6a298"); B(0.32, top-g-0.3, 0.32, x, (g+0.3+top)/2, z, "#8a9096", ry);
      addCol(x-0.45, x+0.45, z-0.45, z+0.45, g-1, top+0.3);
      if(sd>0){ B(0.6, 1.0, 0.4, x+ux*0.6, g+0.8, z+uz*0.6, "#9aa2a8", ry); addCol(x+ux*0.6-0.35, x+ux*0.6+0.35, z+uz*0.6-0.35, z+uz*0.6+0.35, g-0.5, g+1.3); } }
    const span=off*2+0.4, mx=p.x, mz=p.z;
    for(const y of [top-0.05, top-0.85]) for(const s of [-0.35, 0.35]) B(span, 0.08, 0.08, mx+ux*s, y, mz+uz*s, "#8a9096", ry);
    for(let k=0;k<=Math.round(span/0.8);k++){ const t=-span/2+k*0.8, x=mx+nx*t, z=mz+nz*t;
      for(const s of [-0.35, 0.35]) tubeE(V3(x+ux*s, top-0.85, z+uz*s), V3(x+nx*0.8*(k%2 ? 1 : -1)*0.5+ux*s, top-0.05, z+nz*0.8*(k%2 ? 1 : -1)*0.5+uz*s), 0.02, "#8a9096"); }
    for(const t of [-0.9, 0.9]){ const x=mx+nx*t, z=mz+nz*t; B(0.5, 0.36, 0.3, x, top-1.1, z, "#2a2c2e", ry); B(0.42, 0.28, 0.012, x-ux*0.157, top-1.1, z-uz*0.157, "#1a1a1a", ry); }
    { const x=mx+nx*2.0, z=mz+nz*2.0; B(0.16, 0.16, 0.42, x, top-1.06, z, "#c8c4b8", ry); }
    WEIGHYARD.gantry={x:mx, z:mz, top:top}; }

  detailMesh(ME, new T.MeshStandardMaterial({vertexColors:true, roughness:0.6, metalness:0.2}), "14w2-yard");

  /* ---- the people: the mechanic in the pit, the inspector at the rig, the clerk at her desk, a driver at the shelter,
     the trooper by his cruiser ---- */
  if(typeof crowdGroup==="function"){
    const Gp=crowdGroup("the inspection yard", -20, -2972, 140);
    const look=(o)=>Object.assign({h:1.0, skin:SKINS[1], hair:HAIRS[1], shirt:"#4a6a8a", pants:"#3b4a66", shoes:"#1d1d1e"}, o);
    crowdAdd(Gp, {look:look({skin:SKINS[2], hair:HAIRS[3], shirt:"#2a3a5a", pants:"#2a3a5a", cap:"#1d1d1e", long:true}), x:-29.0, z:-2988.6, y:PF, yaw:Math.PI, mode:"stand", sway:0.3, inside:true});
    crowdAdd(Gp, {look:look({skin:SKINS[0], hair:HAIRS[2], shirt:"#c8b890", pants:"#3b4a66", cap:"#2a3a5a", long:true}), x:RIG.x-RIG.S.hw-1.2, z:-2986.0, y:FF, yaw:Math.PI/2, mode:"stand", held:"clip", sway:0.3});
    { const O=WEIGHYARD.rooms[2]; crowdAdd(Gp, {look:look({skin:SKINS[1], hair:HAIRS[5], shirt:"#8a4a6a", pants:"#2a2c30", long:true}), x:-13.5, z:O.z0+1.42, y:FF+0.012, yaw:Math.PI, mode:"sit", sitY:0.515, sway:0.2}); }
    { const S=WEIGHYARD.shelter; crowdAdd(Gp, {look:look({skin:SKINS[3], hair:HAIRS[0], shirt:"#3a5a2a", pants:"#3b4a66", cap:"#7a1a1a", beard:"#2a1a10"}), x:S.x, z:S.z, y:S.y, yaw:Math.PI/2, mode:"sit", sitY:0.515, held:"cup", drink:true, sway:0.25}); }
    { const Cz=WEIGHYARD.cruiser; crowdAdd(Gp, {look:look({h:1.04, skin:SKINS[1], hair:HAIRS[0], shirt:"#6d7277", pants:"#24272c", long:true}), x:Cz.x-Cz.hw-0.75, z:Cz.z+0.4, y:Cz.y, yaw:-Math.PI/2, mode:"stand", held:"cup", sway:0.3}); }
    // (round 67: on the gravel as drawn, a centimetre over the pad's surface; at the truck's height he stood in it)
    crowdAdd(Gp, {look:look({skin:SKINS[2], hair:HAIRS[1], shirt:"#9a6a2a", pants:"#3b4a66", cap:"#2a5a3a"}), x:OOSR[1].x-OOSR[1].S.hw-1.1, z:OOSR[1].nz+4.0, y:standY(OOSR[1].x-OOSR[1].S.hw-1.1, OOSR[1].nz+4.0)+0.01, yaw:Math.PI/2, mode:"stand", held:"phone", sway:0.4});
    Gp.bounds={x0:YD.x0, x1:YD.x1, z0:YD.z0, z1:OS.z1};
  }

  /* ---- the walk routes (tools/walk.js) ---- */
  WEIGHYARD.routes["the inspection garage: office, bays, down the pit"]=[[-14.1,-2970.8],[-14.1,-2972.6],[-14.1,-2973.5],[-14.1,-2975.2],[-14.3,-2978.0],[-15.2,-2982.5],[-16.4,-2982.5],
    [-17.6,-2982.5],[-18.4,-2982.6],[-18.95,-2981.5],[-18.95,-2975.4],[-23.0,-2975.4],[-27.2,-2975.4],[-29.0,-2976.2],[-29.0,-2978.0],[-29.0,-2979.4],[-29.0,-2980.6],[-29.0,-2982.0],[-29.0,-2986.0],
    [-29.0,-2993.0],[-29.0,-2985.0],[-29.0,-2980.6],[-29.0,-2978.3],[-29.0,-2976.4]];
  WEIGHYARD.routes["the inspection garage: annex rooms"]=[[-18.4,-2982.6],[-17.6,-2982.5],[-16.4,-2982.5],[-14.0,-2983.6],[-14.6,-2983.2],[-16.4,-2982.5],[-17.6,-2982.5],[-18.4,-2984.0],
    [-18.4,-2991.0],[-17.6,-2991.0],[-16.4,-2991.0],[-14.5,-2991.2],[-16.4,-2991.0],[-17.6,-2991.0],[-18.4,-2993.0],[-18.4,-2998.4],[-17.6,-2998.4],[-16.4,-2998.4],[-15.2,-2999.6],[-16.4,-2998.4],[-18.4,-2998.4]];
  WEIGHYARD.routes["the inspection yard: lot and shelter"]=[[-36.5,-2962.0],[-12.0,-2962.0],[-8.0,-2958.5],[-6.6,-2956.6],[-5.6,-2954.5],[-5.6,-2952.5],[-6.4,-2950.2],[-12.2,-2950.2],[-12.2,-2940.0],[-12.2,-2926.0]];
})();
