"use strict";
/* REST AREA · 14w3-hotel.js
   Elk Creek Suites at exit 168, past the weigh station (04's HOTEL: its pad, the ramps 08h lays):
   the lot, the building and every room in it, the lobby, the pool court
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   14w3 · ELK CREEK SUITES
   An extended-stay hotel of four storeys, a long bar of rooms either side
   of a corridor, red brick with soldier courses at each floor, the top
   floor cream between brick piers under a grey hip roof with cream gables.
   In front of the middle of it the lobby: a double-height room with a gas
   fire in a striped tile surround under a tall taupe chimney breast, tall
   windows either side at two levels, a wire chandelier, light-blue chairs,
   the front desk at the south end; a porte-cochère on columns over the
   drive. Behind, the pool court inside an iron fence.
   Every room is a studio suite you can walk into: a door off the corridor
   (E opens it, it falls shut behind you), the bath on the corridor side,
   the kitchenette, the closet, the bed against the party wall, the desk,
   the table, a chair by the window. 166 of them, numbered by floor.
   Two elevators (14md's own, OFFICE.elevator, borrowed with a kit of this
   building's) and a stair at each end.
   The room doors are one InstancedMesh (HOTELB.doors: each a DOORS entry
   whose g is a stand-in never added to the scene; updateHotel copies a
   door's swing into its instance when it moves), so all of them are one
   draw. The rooms' furniture is a detail mesh that casts no shadow.
   ---------------------------------------------------------------------- */
const HOTELB={drums:[], routes:{}, doors:[], fire:null, flow:new T.Vector4(), pool:null, inst:null, lv:null, rooms:0, centre:[-24, -3701.6]};
(function elkCreek(){
  if(typeof HOTEL==="undefined") return;
  const H=HOTEL, HY=H.y, LOT=HY+PAVE_T+0.015, WK=LOT+0.15, FF=WK+0.02, FH=3.0, CH=2.7, LV=[FF, FF+FH, FF+2*FH, FF+3*FH];
  HOTELB.lv=LV;
  const X0=-30.0, X1=-10.8, Z0=-3752.0, Z1=-3651.2, BAY=4.2, NB=24, WT=0.3, PT=0.15;
  const XI0=X0+WT, XI1=X1-WT, ZI0=Z0+WT, ZI1=Z1-WT;
  const CWW=-21.425, CWE=-19.375, CX0=-21.35, CX1=-19.45, RW0=-21.5, RE0=-19.3;
  const TOP=LV[3]+CH+0.25;
  const NAME="ELK CREEK SUITES";
  const ME=[], RM=[];                                              // (RM: the rooms' furniture, a detail mesh of its own that casts no shadow)
  const entL=(L, geo,x,y,z,c,rx,ry,rz)=>L.push({geo:geo, matrix:new T.Matrix4().compose(V3(x,y,z),
    new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0,"YXZ")), V3(1,1,1)), color:new T.Color(c)});
  const ent=(geo,x,y,z,c,rx,ry,rz)=>entL(ME, geo,x,y,z,c,rx,ry,rz);
  const B=(w,h,d,x,y,z,c,ry,rx)=>ent(boxGeo(w,h,d),x,y,z,c,rx||0,ry||0,0);
  const BB=(x0,x1,y0,y1,z0,z1,c)=>B(x1-x0, y1-y0, z1-z0, (x0+x1)/2, (y0+y1)/2, (z0+z1)/2, c);
  const C=(rad,h,x,y,z,c,seg,rx,ry,rz)=>ent(new T.CylinderGeometry(rad,rad,h,seg||12),x,y,z,c,rx,ry,rz);
  const RB=(w,h,d,x,y,z,c,ry,rad)=>ent(rboxGeo(w,h,d,Math.min(rad||0.03, Math.min(w,h,d)*0.32),2),x,y,z,c,0,ry||0,0);
  const tubeE=(a,b,rad,c,seg,L)=>{ const dv=new T.Vector3().subVectors(b,a), Ln=dv.length();
    (L||ME).push({geo:new T.CylinderGeometry(rad,rad,Ln,seg||8), matrix:new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),
      new T.Quaternion().setFromUnitVectors(V3(0,1,0), dv.normalize()), V3(1,1,1)), color:new T.Color(c)}); };
  const sign=(w,h,draw,px,py,pz,ry,lit,cw)=>signPanel(w,h, signTex(cw||Math.round(w*240), Math.round((cw||w*240)*h/w), draw), px,py,pz,ry,lit);
  const hsh=(a, b)=>hash2(a*1.37+0.11, b*0.71+0.37);
  // a flat of world rects at one height, built in world coordinates so cells that share an edge share its corners exactly
  // (cells: [x0, x1, z0, z1]; s: the texture's scale, a repeat every 1/s metres; down: a ceiling)
  const quads=(cells, y, s, down)=>{ const P=[], N=[], U=[];
    for(const [x0, x1, z0, z1] of cells){ if(x1-x0<0.004 || z1-z0<0.004) continue;
      const v=down ? [[x0,z1],[x1,z0],[x1,z1],[x0,z1],[x0,z0],[x1,z0]] : [[x0,z1],[x1,z1],[x1,z0],[x0,z1],[x1,z0],[x0,z0]];
      for(const [x, z] of v){ P.push(x, y, z); N.push(0, down ? -1 : 1, 0); U.push(x*s, -z*s); } }
    const g=new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); return g; };
  const lay=(bk, cells, y, col, s, down)=>{ const g=quads(cells, y, s||0.5, down); if(g.attributes.position.count) push(bk, g, 0, 0, 0, 0, col); };

  /* ---- the textures: the corridor's carpet, the rooms', the lobby's rug, the fireplace's tile ---- */
  const canv=(w, h, draw, rep)=>{ const c=cvs(w, h), x=c.getContext("2d"); draw(x, w, h); const t=setSRGB(new T.CanvasTexture(c)); if(rep!==false){ t.wrapS=t.wrapT=T.RepeatWrapping; } return t; };
  bucketOf("ec_hall", ()=>new T.MeshStandardMaterial({roughness:0.96, map:canv(256, 256, (c, W, Hh)=>{ const r=_trng(168);
    c.fillStyle="#26344e"; c.fillRect(0, 0, W, Hh); for(let i=0;i<5000;i++){ c.fillStyle=r()<0.5 ? "#2c3c58" : "#202c42"; c.fillRect(r()*W, r()*Hh, 2, 2); }
    c.strokeStyle="#5a7298"; c.lineWidth=5; for(const [ox, oy] of [[0,0],[W/2,Hh/2]]){ c.beginPath(); c.moveTo(ox+W/4, oy); c.lineTo(ox+W/2, oy+Hh/4); c.lineTo(ox+W/4, oy+Hh/2); c.lineTo(ox, oy+Hh/4); c.closePath(); c.stroke(); }
    c.fillStyle="#b89a5a"; for(const [ox, oy] of [[W/4,Hh/4],[W*0.75,Hh*0.75]]){ c.beginPath(); c.arc(ox, oy, 7, 0, 7); c.fill(); }
    c.strokeStyle="#8aa0bc"; c.lineWidth=2; c.strokeRect(W*0.03, Hh*0.03, W*0.94, Hh*0.94); })}));
  bucketOf("ec_room", ()=>new T.MeshStandardMaterial({roughness:0.98, map:canv(128, 128, (c, W, Hh)=>{ const r=_trng(169);
    c.fillStyle="#7d7466"; c.fillRect(0, 0, W, Hh); for(let i=0;i<4200;i++){ const q=r(); c.fillStyle=q<0.33 ? "#8a8070" : q<0.66 ? "#6e665a" : "#857a6a"; c.fillRect(r()*W, r()*Hh, 1+r()*2, 1+r()*2); }
    for(let y=0;y<Hh;y+=8){ c.fillStyle="rgba(40,34,28,0.10)"; c.fillRect(0, y, W, 2); } })}));
  bucketOf("ec_rug", ()=>new T.MeshStandardMaterial({roughness:0.95, map:canv(512, 320, (c, W, Hh)=>{
    c.fillStyle="#2a3c5c"; c.fillRect(0, 0, W, Hh); c.fillStyle="#3c5478"; c.fillRect(W*0.05, Hh*0.08, W*0.9, Hh*0.84);
    c.strokeStyle="#c8b68a"; c.lineWidth=6; c.strokeRect(W*0.07, Hh*0.11, W*0.86, Hh*0.78);
    c.strokeStyle="#7fa0c4"; c.lineWidth=4; for(let i=0;i<7;i++) for(let j=0;j<4;j++){ const cx=W*(0.17+i*0.11), cy=Hh*(0.24+j*0.17);
      c.beginPath(); c.moveTo(cx, cy-18); c.lineTo(cx+22, cy); c.lineTo(cx, cy+18); c.lineTo(cx-22, cy); c.closePath(); c.stroke(); } }, false)}));
  bucketOf("ec_tile", ()=>new T.MeshStandardMaterial({roughness:0.35, map:canv(256, 256, (c, W, Hh)=>{ const r=_trng(170);
    for(let y=0;y<Hh;y+=16){ c.fillStyle=["#c8bca4","#a89880","#6a5a48","#bcae94","#d0c4ac","#8a7a64"][(y/16)%6]; c.fillRect(0, y, W, 16);
      c.strokeStyle="rgba(60,48,36,0.35)"; c.lineWidth=1; c.beginPath(); for(let x=0;x<W;x+=8) c.lineTo(x, y+8+Math.sin(x*0.05+y)*5*r()); c.stroke(); }
    c.fillStyle="rgba(30,24,18,0.5)"; for(let y=0;y<Hh;y+=64) c.fillRect(0, y, W, 1); })}));

  /* ---- the lot: aisles and stalls round the islands, the cross aisles at both ends, the back lot; one surface ---- */
  const AX=-66.0, BXc=-46.2, KX=16.0, ZS0=-3759.7, ZS1=-3643.3;     // (aisle A's line, aisle B's, the back aisle's; the stalls' run)
  const LOTR=[[AX-3.3, AX+3.3, -3784.0, -3630.0], [AX+3.3, AX+8.8, ZS0, ZS1], [BXc-8.8, BXc-3.3, ZS0, ZS1], [BXc-3.3, BXc+3.3, -3766.3, -3636.7],
    [BXc+3.3, BXc+8.8, ZS0, -3716.0], [BXc+3.3, BXc+8.8, -3687.0, ZS1], [AX-3.3, KX+3.3, -3643.3, -3636.7], [AX-3.3, KX+3.3, -3766.3, -3759.7],
    [KX-3.3, KX+3.3, -3766.3, -3636.7], [KX-8.8, KX-3.3, ZS0, ZS1], [KX+3.3, KX+8.8, ZS0, ZS1]];
  { const sd=sdUnion(LOTR.map(r=>SD_rect(r[0], r[1], r[2], r[3])), 1.4), bx0=AX-4, bx1=KX+10, bz0=-3786, bz1=-3628;
    push("lotpave", sdPaveGeo(sd, bx0, bx1, bz0, bz1, 0.75, 3), 0, LOT, 0, 0, "#9a9a98"); walkOn("lotpave");      // (round 67: stood on as drawn, 06: the pad's rect is 1.5 cm under it)
    addPaveRect(H.pad.x0, H.pad.x1, H.pad.z0, H.pad.z1, HY); }
  const PY=LOT+0.006, PAINT="#d4d0c2";
  const pl=(x0, x1, z0, z1, col)=>{ const g=new T.PlaneGeometry(x1-x0, z1-z0); g.rotateX(-Math.PI/2); push("paint", g, (x0+x1)/2, PY, (z0+z1)/2, 0, col||PAINT); };
  const STALLS=[];                                                  // [x of the stall's middle, z, yaw nose in]
  { const rows=[[AX+3.3, AX+8.8, ZS0, ZS1, Math.PI/2], [BXc-8.8, BXc-3.3, ZS0, ZS1, -Math.PI/2], [BXc+3.3, BXc+8.8, ZS0, -3716.0, Math.PI/2], [BXc+3.3, BXc+8.8, -3687.0, ZS1, Math.PI/2],
      [KX-8.8, KX-3.3, ZS0, ZS1, -Math.PI/2], [KX+3.3, KX+8.8, ZS0, ZS1, Math.PI/2]];
    for(const [x0, x1, z0, z1, yaw] of rows){ const n=Math.floor((z1-z0-0.4)/2.75), za=z0+(z1-z0-n*2.75)/2;
      for(let i=0;i<=n;i++) pl(x0+0.15, x1-0.15, za+i*2.75-0.05, za+i*2.75+0.05);
      for(let i=0;i<n;i++){ const z=za+(i+0.5)*2.75; if(x0===BXc-8.8 && z>-3709.0 && z<-3694.2) continue; STALLS.push([(x0+x1)/2, z, yaw]); } }
    // the stalls by the doors held for the disabled: blue, with the symbol
    for(let i=0;i<3;i++){ const z=-3716.0-1.375-i*2.75, x=BXc+6.05; pl(x-2.2, x+2.2, z-1.2, z+1.2, "#2a5a9a"); }
    // arrows down the aisles, a stop bar where each cross aisle meets aisle A
    for(const z of [-3740, -3700, -3660]){ pl(AX-0.1, AX+0.1, z-2.0, z+0.8); pl(BXc-0.1, BXc+0.1, z-2.0, z+0.8); }
    pl(AX-3.1, AX-0.2, -3644.2, -3643.8); pl(AX+0.2, AX+3.1, -3759.2, -3758.8);
    // the porte-cochère's lane: a crosswalk across aisle B to the doors
    for(let k=0;k<7;k++){ const z=-3704.4+k*0.6; pl(BXc-3.2, BXc+3.2, z, z+0.32); } }

  /* ---- the walks and the islands: concrete, a curb high over the lot; the planting strips; the light poles ---- */
  const walk=(x0, x1, z0, z1)=>{ bx("concrete", x1-x0, WK-(LOT-0.25), z1-z0, (x0+x1)/2, (WK+LOT-0.25)/2, (z0+z1)/2, 0.5, 0, "#aca89e"); addFlat(x0, x1, z0, z1, WK); };
  walk(BXc+8.8, BXc+10.8, ZS0, -3716.0); walk(BXc+8.8, BXc+10.8, -3687.0, ZS1);             // the front walk past the B stalls
  walk(BXc+3.3, -41.0, -3716.0, -3687.0);                                                    // the drop-off walk under the porte-cochère
  walk(-41.0, -33.0, -3716.0, -3714.2); walk(-41.0, -33.0, -3689.0, -3687.0);                // round the lobby's ends to the front walk
  walk(-35.4, -33.0, ZS0, -3716.0); walk(-35.4, -33.0, -3687.0, ZS1);
  walk(-33.0, X0, ZS0+1.6, -3714.2); walk(-33.0, X0, -3689.0, ZS1-1.6);                      // (a strip of walk along the building's foot)
  walk(X0-1.6, X1+1.6, ZS0-0.2, Z0); walk(X0-1.6, X1+1.6, Z1, ZS1+0.2);                     // across both ends, to the cross aisles
  walk(X1, -8.8, Z0, -3724.0); walk(X1, -8.8, -3680.0, Z1);                                  // down the back to the pool court
  // the island between the A and B stalls: a curb round grass, trees, the poles
  const ISX0=AX+8.8, ISX1=BXc-8.8;
  for(const [x0, x1, z0, z1] of [[ISX0, ISX0+0.15, ZS0, ZS1],[ISX1-0.15, ISX1, ZS0, ZS1]]) bx("concrete", x1-x0, 0.3, z1-z0, (x0+x1)/2, LOT+0.0, (z0+z1)/2, 0.5, 0, "#a4a096");
  for(const z of [ZS0, ZS1]) bx("concrete", ISX1-ISX0-0.3, 0.3, 0.15, (ISX0+ISX1)/2, LOT+0.0, z+(z===ZS0 ? 0.075 : -0.075), 0.5, 0, "#a4a096");
  const POLES=[];
  for(let z=ZS0+12; z<ZS1-4; z+=26) POLES.push([(ISX0+ISX1)/2, z, 0]);
  for(let z=ZS0+12; z<ZS1-4; z+=26) POLES.push([KX+9.6, z, 0]);
  for(const z of [-3740, -3664]) POLES.push([BXc+11.6, z, 0]);
  for(const [x, z] of POLES){ const g=LOT, h=8.2;
    bx("concrete", 0.6, 0.8, 0.6, x, g+0.2, z, 0.5, 0, "#a4a096"); C(0.08, h, x, g+0.6+h/2, z, "#3a3c3e", 10);
    for(const s of [-1, 1]){ B(1.6, 0.08, 0.1, x+s*0.8, g+0.6+h-0.1, z, "#3a3c3e"); B(0.7, 0.14, 0.42, x+s*1.55, g+0.6+h-0.14, z, "#2a2c2e");
      push("lamplens", planeGeo(0.6, 0.34, 0), x+s*1.55, g+0.6+h-0.214, z, 0, "#ffffff", Math.PI/2, 0);
      LAMPS.push({x:x+s*1.55, y:g+0.6+h-0.4, z:z, color:0xffe0b0, intensity:1.0, dist:26, decay:1.2}); }
    addCol(x-0.3, x+0.3, z-0.3, z+0.3, g-0.5, g+h); }

  /* ---- the building: slabs, floors and ceilings first ---- */
  const bz0=k=>Z0+k*BAY, bz1=k=>Z0+(k+1)*BAY, zi0=k=>k===0 ? ZI0 : bz0(k)+PT/2, zi1=k=>k===NB-1 ? ZI1 : bz1(k)-PT/2;
  const STW={x0:XI0, x1:-24.0, z0:ZI0, z1:zi1(0)}, STE={x0:-16.8, x1:XI1, z0:zi0(NB-1), z1:ZI1};   // (the stairwells' holes in the floors over them)
  const EZ=-3701.6, UC=1.25, SHA=[EZ-UC-0.95, EZ-UC+0.95], SHB=[EZ+UC-0.95, EZ+UC+0.95];         // (the shafts: u -2.2..-0.3 and 0.3..2.2 either side of bay line 12)
  const SHX=[CX1, CX1+1.9];
  const holes=f=>[...(f<3 ? [[STW.x0, STW.x1, STW.z0, STW.z1],[STE.x0, STE.x1, STE.z0, STE.z1]] : []), [SHX[0], SHX[1], SHA[0], SHA[1]], [SHX[0], SHX[1], SHB[0], SHB[1]]];
  // the plate as cells, cut at every hole's edges so no cell overlaps a hole
  const plate=(x0, x1, z0, z1, hs)=>{ const xs=new Set([x0, x1]), zs=new Set([z0, z1]); for(const h of hs){ xs.add(h[0]); xs.add(h[1]); zs.add(h[2]); zs.add(h[3]); }
    const X=[...xs].filter(v=>v>=x0 && v<=x1).sort((a, b)=>a-b), Z=[...zs].filter(v=>v>=z0 && v<=z1).sort((a, b)=>a-b), out=[];
    for(let i=0;i<X.length-1;i++) for(let j=0;j<Z.length-1;j++){ const cx=(X[i]+X[i+1])/2, cz=(Z[j]+Z[j+1])/2;
      if(hs.some(h=>cx>h[0] && cx<h[1] && cz>h[2] && cz<h[3])) continue; out.push([X[i], X[i+1], Z[j], Z[j+1]]); }
    return out; };
  // the ground floor on a slab of its own; each floor over it a slab under its floor and over the ceiling below
  bx("concrete", XI1-XI0, FF-0.02-(LOT-0.5), ZI1-ZI0, (XI0+XI1)/2, (FF-0.02+LOT-0.5)/2, (ZI0+ZI1)/2, 0.5, 0, "#8a867e");
  for(let f=1;f<4;f++) for(const [x0, x1, z0, z1] of plate(XI0, XI1, ZI0, ZI1, holes(f-1).slice(0, 2).concat(holes(f).slice(-2))))
    bx("concrete", x1-x0, 0.28, z1-z0, (x0+x1)/2, LV[f]-0.16, (z0+z1)/2, 0.5, 0, "#8a867e");
  for(let f=0;f<4;f++){ const hs=f ? holes(f-1).slice(0, 2).concat(holes(f).slice(-2)) : holes(0).slice(-2);
    for(const [x0, x1, z0, z1] of plate(XI0, XI1, ZI0, ZI1, hs)) addFlat(x0, x1, z0, z1, LV[f]);
    lay("plaster", plate(XI0, XI1, ZI0, ZI1, holes(f)), LV[f]+CH-0.02, "#cdc7b8", 0.5, true); }

  /* ---- the outside walls: a band a storey, its own windows in it; brick, the top storey cream between brick piers ---- */
  const HBRICK="#c49686", SOLD="#a8786a", HCREAM="#cdbf9e", TRIMC="#d2c8b0", SILLC="#b4ac9c";
  const winOps=[];                                                  // every window, for its trim: {ax, wc, out, a, b, sill, head, glow}
  const WIN=(f, a, b, ax, wc, out, glow, s, h)=>{ const o={a:a, b:b, sill:LV[f]+(s===undefined ? 0.75 : s), head:LV[f]+(h===undefined ? 2.25 : h)}; winOps.push(Object.assign({ax:ax, wc:wc, out:out, glow:glow}, o)); return o; };
  const ROOMW=[], ROOME=[];                                         // [k, f] that are rooms on each side
  const isCore=k=>k===11 || k===12, isMid=k=>k>=9 && k<=14;
  for(let f=0;f<4;f++) for(let k=0;k<NB;k++){
    if(!(k===0) && !(f===0 && isMid(k))) ROOMW.push([k, f]);
    if(!(k===NB-1) && !isCore(k) && !(f===0 && isMid(k))) ROOME.push([k, f]); }
  const roomAt=(side, k, f)=>(side==="w" ? ROOMW : ROOME).some(r=>r[0]===k && r[1]===f);
  const LINK={z0:-3707.0, z1:-3696.0}; LINK.o0=LINK.z0+WT; LINK.o1=LINK.z1-WT;        // (o0..o1: the way through, between the link's own walls)
  for(let f=0;f<4;f++){ const y0=f ? LV[f]-0.3 : WK-0.3, y1=f<3 ? LV[f+1]-0.3 : TOP, bk=f<3 ? "brick" : "plaster", col=f<3 ? HBRICK : HCREAM, uv=f<3 ? 0.83 : 0.5;
    // the long walls: a pair of windows a room; the ground floor's middle: the link to the lobby, the breakfast room's, the pool doors, the gym's
    const W=[], E=[];
    for(let k=0;k<NB;k++){ const zc=(bz0(k)+bz1(k))/2, glow=hsh(k*7+f, 3)<0.45;
      if(f===0 && isMid(k)){ if(k===9 || k===14) W.push(WIN(f, zc-1.05, zc+1.05, "z", X0+WT/2, -1, false)); }
      else if(k>0) W.push(WIN(f, zc-1.05, zc+1.05, "z", X0+WT/2, -1, glow && roomAt("w", k, f)));
      if(k===NB-1) continue;
      if(f===0 && k===13) E.push({a:-3696.30, b:-3694.30, sill:y0-0.01, head:FF+2.2});
      else if(isCore(k)){ if(k===11) E.push(WIN(f, zc-0.6, zc+0.6, "z", X1-WT/2, 1, false)); }
      else E.push(WIN(f, zc-1.05, zc+1.05, "z", X1-WT/2, 1, glow && roomAt("e", k, f))); }
    if(f===0) W.push({a:LINK.o0, b:LINK.o1, sill:y0-0.01, head:LV[0]+CH});
    runZ(bk, X0+WT/2, WT, ZI0, ZI1, y0, y1, W, col, uv); runZ(bk, X1-WT/2, WT, ZI0, ZI1, y0, y1, E, col, uv);
    // the ends: the stair's window, the corridor's (a door out on the ground floor), the corner room's
    const N=[WIN(f, -23.3, -22.3, "x", Z0+WT/2, -1, false, 0.9), WIN(f, -16.2, -14.2, "x", Z0+WT/2, -1, false)];
    const S=[WIN(f, -18.3, -17.3, "x", Z1-WT/2, 1, false, 0.9), WIN(f, -26.6, -24.6, "x", Z1-WT/2, 1, false)];
    if(f===0){ N.push({a:-20.92, b:-19.88, sill:y0-0.01, head:FF+2.17}); S.push({a:-20.92, b:-19.88, sill:y0-0.01, head:FF+2.17}); }
    else { N.push(WIN(f, -20.9, -19.9, "x", Z0+WT/2, -1, false, 0.9)); S.push(WIN(f, -20.9, -19.9, "x", Z1-WT/2, 1, false, 0.9)); }
    runX(bk, Z0+WT/2, WT, X0, X1, y0, y1, N, col, uv); runX(bk, Z1-WT/2, WT, X0, X1, y0, y1, S, col, uv);
    // (runZ / runX make the walls' colliders; the doorways want a floor across the wall)
    if(f===0) addFlat(X0-0.01, X0+WT+0.01, LINK.o0, LINK.o1, FF);
    if(f===0){ addFlat(X1-WT-0.01, X1+0.01, -3696.30, -3694.30, FF); addFlat(-20.92, -19.88, Z0-0.01, Z0+WT+0.01, FF); addFlat(-20.92, -19.88, Z1-WT-0.01, Z1+0.01, FF);
      // (round 67: a stone sill across each of those doorways, its top 4 mm under the floor; the walls start under the floor,
      //  so nothing was drawn across their thickness there)
      for(const [a, b2, c, d] of [[X1-WT, X1, -3696.30, -3694.30],[-20.92, -19.88, Z0, Z0+WT],[-20.92, -19.88, Z1-WT, Z1]]) bx("concrete", b2-a, 0.296, d-c, (a+b2)/2, FF-0.152, (c+d)/2, 0.5, 0, "#a8a49a"); } }
  // the soldier courses at each floor; the cream storey's piers and its cornice; the water table at the foot
  for(let f=1;f<4;f++){ const y0=LV[f]-0.32, y1=LV[f]-0.12, cc=f===3 ? TRIMC : SOLD, bk=f===3 ? "paintm" : "brick";
    const skipW=f===1 ? [[LINK.z0-0.4, LINK.z1+0.4]] : [];
    let u=Z0-0.03; for(const [g0, g1] of skipW.concat([[Z1+0.03, Z1+0.03]])){ if(g0>u) bx(bk, 0.05, y1-y0, g0-u, X0-0.01, (y0+y1)/2, (u+g0)/2, 0.83, 0, cc); u=g1; }
    bx(bk, 0.05, y1-y0, Z1-Z0+0.06, X1+0.01, (y0+y1)/2, (Z0+Z1)/2, 0.83, 0, cc);
    for(const z of [Z0-0.01, Z1+0.01]) bx(bk, X1-X0+0.06, y1-y0+0.004, 0.05, (X0+X1)/2, (y0+y1)/2, z, 0.83, 0, cc); }
  { const y0=LV[3]-0.3, y1=TOP;
    for(let k=0;k<=NB;k++){ const z=Z0+k*BAY, z0=Math.max(Z0-0.06, z-0.25), z1=Math.min(Z1+0.06, z+0.25);
      for(const [xw, s] of [[X0, -1],[X1, 1]]) bx("brick", 0.12, y1-y0-0.004, z1-z0, xw+s*0.03, (y0+y1)/2, (z0+z1)/2, 0.83, 0, HBRICK); }
    for(const [zw, s] of [[Z0, -1],[Z1, 1]]) for(const x of [-21.45, -19.35]) bx("brick", 0.5, y1-y0-0.006, 0.12, x, (y0+y1)/2, zw+s*0.03, 0.83, 0, HBRICK);
    for(const [xw, s] of [[X0, -1],[X1, 1]]) bx("paintm", 0.10, 0.14, Z1-Z0+0.16, xw+s*0.02, LV[3]-0.36, (Z0+Z1)/2, 0.5, 0, TRIMC);
    for(const [zw, s] of [[Z0, -1],[Z1, 1]]) bx("paintm", X1-X0+0.16, 0.144, 0.10, (X0+X1)/2, LV[3]-0.36, zw+s*0.02, 0.5, 0, TRIMC);
    for(const [xw, s] of [[X0, -1],[X1, 1]]) bx("concrete", 0.08, 0.45, Z1-Z0+0.12, xw+s*0.02, WK-0.02+0.05, (Z0+Z1)/2, 0.5, 0, "#9e9a90");
    for(const [zw, s] of [[Z0, -1],[Z1, 1]]) bx("concrete", X1-X0+0.12, 0.454, 0.08, (X0+X1)/2, WK-0.02+0.05, zw+s*0.02, 0.5, 0, "#9e9a90"); }
  // the windows' trim: a cream frame in the opening, a mullion between the pair, the grilles, a stone sill, a soldier lintel, the stool inside
  const glowCells=[];
  // (a function, run over every window as it stands now and again over the lobby's and the link's, which are added after)
  const trimWin=(o)=>{ const al=o.ax==="z", wc=o.wc, out=o.out, a=o.a, b=o.b, m=(a+b)/2, pair=b-a>1.6, top=o.sill>LV[3]-0.5;
    const bxw=(sAl, h, sOff, at, y, off, c, L)=>{ if(al) entL(L||ME, boxGeo(sOff, h, sAl), wc+off, y, at, c); else entL(L||ME, boxGeo(sAl, h, sOff), at, y, wc+off, c); };
    const yc=(o.sill+o.head)/2, hh=o.head-o.sill;
    for(const at of [a+0.037, b-0.037]) bxw(0.066, hh-0.008, 0.10, at, yc, 0, TRIMC);
    bxw(b-a-0.008, 0.066, 0.104, m, o.head-0.037, 0, TRIMC); bxw(b-a-0.008, 0.066, 0.104, m, o.sill+0.037, 0, TRIMC);
    if(pair) bxw(0.10, hh-0.14, 0.096, m, yc, 0, TRIMC);
    const panes=pair ? [[a+0.07, m-0.05],[m+0.05, b-0.07]] : [[a+0.07, b-0.07]];
    for(const [p0, p1] of panes){ const pw=p1-p0+0.02, ph=hh-0.12;
      push("glass", planeGeo(pw, ph, 0), al ? wc : (p0+p1)/2, yc, al ? (p0+p1)/2 : wc, al ? Math.PI/2 : 0, "#ffffff");
      bxw(0.022, ph, 0.016, (p0+p1)/2, yc, 0, TRIMC); for(const t of [1/3, 2/3]) bxw(p1-p0, 0.022, 0.016, (p0+p1)/2, o.sill+0.07+ph*t, 0, TRIMC); }
    bxw(b-a+0.2, 0.08, 0.10, m, o.sill-0.044, out*(WT/2+0.02), SILLC);
    if(!top) bxw(b-a+0.24, 0.22, 0.05, m, o.head+0.114, out*(WT/2+0.015), SOLD);
    bxw(b-a+0.08, 0.03, 0.12, m, o.sill+0.012, -out*(WT/2-0.02), "#b8ae98");
    if(o.glow) glowCells.push(o); };
  for(const o of winOps) trimWin(o); const winDone=winOps.length;
  // (round 65) the wall unit under every room's window: its sleeve in the brick and the louvred grille over it, the way
  // every extended-stay's long walls read from the lot
  for(const o of winOps){ if(o.ax!=="z" || o.b-o.a<1.6) continue;
    const k=Math.floor(((o.a+o.b)/2-Z0)/BAY), f=LV.findIndex(v=>Math.abs(o.sill-(v+0.75))<0.01);
    if(f<0 || !roomAt(o.out<0 ? "w" : "e", k, f)) continue;
    const xf=o.wc+o.out*WT/2, zm=(o.a+o.b)/2, yc=LV[f]+0.46;
    ent(boxGeo(0.05, 0.34, 0.96), xf+o.out*0.02, yc, zm, "#a8a294");
    for(let i=0;i<6;i++) ent(boxGeo(0.02, 0.022, 0.9), xf+o.out*0.052, yc-0.125+i*0.05, zm, "#6e6a60"); }

  /* ---- the roof: a hip over the eaves, the fascia and the soffit round it, a ridge cap; cream gables along both sides ---- */
  { const OH=0.45, EX0=X0-OH, EX1=X1+OH, EZ0=Z0-OH, EZ1=Z1+OH, hw=(EX1-EX0)/2, RS=hw*5/12, YE=TOP+0.05, YR=YE+RS, XC=(X0+X1)/2;
    const face=(pts)=>push("shingle", new FaceGeo().slab(pts.map(p=>V3(p[0], p[1], p[2])), 0.18, 0.5).geo(), 0, 0, 0, 0, "#6a6e70");
    face([[EX0, YE, EZ0],[EX0, YE, EZ1],[XC, YR, EZ1-hw],[XC, YR, EZ0+hw]]); face([[EX1, YE, EZ1],[EX1, YE, EZ0],[XC, YR, EZ0+hw],[XC, YR, EZ1-hw]]);
    face([[EX0, YE, EZ0],[XC, YR, EZ0+hw],[EX1, YE, EZ0]]); face([[EX1, YE, EZ1],[XC, YR, EZ1-hw],[EX0, YE, EZ1]]);
    B(0.3, 0.1, EZ1-EZ0-2*hw+0.3, XC, YR+0.03, (EZ0+EZ1)/2, "#4e5254");
    for(const [x0, x1, z0, z1, d] of [[EX0-0.03, EX0+0.03, EZ0-0.03, EZ1+0.03, 0],[EX1-0.03, EX1+0.03, EZ0-0.03, EZ1+0.03, 0],[EX0-0.03, EX1+0.03, EZ0-0.03, EZ0+0.03, 0.002],[EX0-0.03, EX1+0.03, EZ1-0.03, EZ1+0.03, 0.002]])
      bx("paintm", x1-x0, 0.26+d, z1-z0, (x0+x1)/2, YE+0.01, (z0+z1)/2, 0.5, 0, TRIMC);
    for(const [x0, x1, z0, z1] of [[EX0+0.03, X0+0.02, EZ0+0.03, EZ1-0.03],[X1-0.02, EX1-0.03, EZ0+0.03, EZ1-0.03],[X0+0.02, X1-0.02, EZ0+0.03, Z0+0.02],[X0+0.02, X1-0.02, Z1-0.02, EZ1-0.03]])
      bx("paintm", x1-x0, 0.05, z1-z0, (x0+x1)/2, TOP-0.04, (z0+z1)/2, 0.5, 0, "#c8bea6");
    // (round 65) the gutter along both long eaves, its ends capped, and a downspout off it at four bays a side: down from the
    // gutter, back under the soffit to the wall, and down the brick to a kick at the foot, clear of the piers and the sills
    { const GC="#bcb39c";
      for(const [ex, s] of [[EX0, -1],[EX1, 1]]){ ent(boxGeo(0.12, 0.13, EZ1-EZ0+0.04), ex+s*0.088, YE+0.0, (EZ0+EZ1)/2, GC);
        for(const k of [1, 6, 17, 22]){ const z=Z0+k*BAY+0.55, xw=(s<0 ? X0 : X1)+s*0.16, xg=ex+s*0.088;
          ent(boxGeo(0.075, 0.26, 0.075), xg, YE-0.19, z, GC);
          ent(boxGeo(Math.abs(xg-xw)+0.075, 0.075, 0.075), (xg+xw)/2, YE-0.33, z, GC);
          ent(boxGeo(0.07, YE-0.33-(WK+0.22), 0.1), xw, (YE-0.33+WK+0.22)/2, z, GC);
          ent(boxGeo(0.3, 0.07, 0.1), xw+s*0.11, WK+0.19, z, GC); } } }
    // the gables: a cream face standing on the fascia with a round vent, its own roof back into the main one
    for(const k of [3, 8, 15, 20]) for(const sd of [-1, 1]){ const zc=bz1(k), xe=sd<0 ? EX0-0.05 : EX1+0.05, gy=YE+0.14, ah=1.9, gw=1.9, yr=gy+ah+0.14, xin=xe-sd*((yr-YE)*hw/RS+0.1);
      const tri=sd<0 ? [V3(xe, gy, zc-gw), V3(xe, gy, zc+gw), V3(xe, gy+ah, zc)] : [V3(xe, gy, zc+gw), V3(xe, gy, zc-gw), V3(xe, gy+ah, zc)];
      push("plaster", new FaceGeo().slab(tri, 0.16, 0.5).geo(), 0, 0, 0, 0, HCREAM);
      for(const s2 of [-1, 1]){ const A=V3(xe+sd*0.3, yr, zc), Bp=V3(xin, yr, zc), Cp=V3(xe-sd*0.08, gy-0.04, zc+s2*(gw+0.2)), D=V3(xe+sd*0.3, gy-0.04, zc+s2*(gw+0.2));
        push("shingle", new FaceGeo().slab([A, D, Cp, Bp], 0.14, 0.5).geo(), 0, 0, 0, 0, "#6a6e70"); }
      const vx=xe+sd*0.012, vy=gy+ah*0.42;
      ent(new T.CylinderGeometry(0.30, 0.30, 0.05, 24), vx, vy, zc, TRIMC, 0, 0, Math.PI/2); ent(new T.CylinderGeometry(0.24, 0.24, 0.06, 24), vx+sd*0.004, vy, zc, "#3a3e42", 0, 0, Math.PI/2);
      for(let i=-2;i<=2;i++) B(0.064, 0.03, 0.44-Math.abs(i)*0.08, vx+sd*0.006, vy+i*0.09, zc, "#8a8a84"); } }

  /* ---- inside: the corridor's walls, the rooms' party walls ---- */
  const ROOMC="#c4b8a2", HALLC="#ae9f88", DOORH=2.12;
  const DOORS_W={}, DOORS_E={};                                     // (each floor's openings in each corridor wall)
  const roomU=(k, mir)=>{ const a=zi0(k), b=zi1(k); return {a:a, b:b, W:b-a, Z:u=>mir ? b-u : a+u}; };
  const mirOf=(side, k)=>(k+(side==="e" ? 1 : 0))%2===1;
  const doorSpan=(side, k)=>{ const R=roomU(k, mirOf(side, k)), p=R.Z(0.22), q=R.Z(1.26); return [Math.min(p, q), Math.max(p, q)]; };
  for(let f=0;f<4;f++){ const y=LV[f], y0=y-0.05, y1=y+CH+0.02, OW=[], OE=[];
    for(let k=0;k<NB;k++){
      if(roomAt("w", k, f)){ const [a, b]=doorSpan("w", k); OW.push({a:a, b:b, sill:y0-0.01, head:y+DOORH, door:true}); }
      if(roomAt("e", k, f)){ const [a, b]=doorSpan("e", k); OE.push({a:a, b:b, sill:y0-0.01, head:y+DOORH, door:true}); } }
    OW.push({a:-3749.44, b:-3748.40, sill:y0-0.01, head:y+DOORH, door:true});                  // the north stair's door
    OE.push({a:-3654.44, b:-3653.40, sill:y0-0.01, head:y+DOORH, door:true});                  // the south stair's
    OE.push({a:-3705.55, b:-3704.05, sill:y0-0.01, head:y+DOORH, open:true});                 // the way through to the vending room (the laundry downstairs)
    OE.push({a:SHA[0], b:SHB[1], sill:y0-0.01, head:y1+0.01, shaft:true});                    // (the elevators' fronts are the elevators' own up here, a wall of this file's downstairs)
    if(f===0){ OW.push({a:bz0(9)+PT/2, b:bz1(14)-PT/2, sill:y0-0.01, head:y1+0.01, open:true});
      OE.push({a:bz0(9)+0.6, b:bz1(10)-0.6, sill:y0-0.01, head:y+2.45, open:true});            // the breakfast room, open to the lobby
      OE.push({a:-3696.6, b:-3694.0, sill:y0-0.01, head:y+2.45, open:true});                  // the hall to the pool
      OE.push({a:-3692.42, b:-3691.38, sill:y0-0.01, head:y+DOORH, open:true}); }             // the gym
    DOORS_W[f]=OW; DOORS_E[f]=OE;
    runZ("plaster", CWW, PT, ZI0, ZI1, y0, y1, OW, ROOMC, 0.5);
    runZ("plaster", CWE, PT, ZI0, ZI1, y0, y1, OE, ROOMC, 0.5);
    if(f===0){ const EL=[{a:EZ-UC-0.5, b:EZ-UC+0.5, sill:y0-0.01, head:y+2.2},{a:EZ+UC-0.5, b:EZ+UC+0.5, sill:y0-0.01, head:y+2.2}];
      runZ("plaster", CX1+0.1, 0.2, SHA[0], SHB[1], y0, LV[1]-0.02, EL, ROOMC, 0.5);
      lineZ("plaster", CX1, -1, SHA[0], SHB[1], y, y+CH-0.02, EL, HALLC, 0.5); }
    else { const yt=f<3 ? LV[f+1]-0.02 : y+2.95; B(0.18, yt-(y-0.02), 0.64, CX1+0.1, (yt+y-0.02)/2, EZ, ROOMC); }     // (the filler between the two shafts' fronts)
    // the corridor's own faces: its paint, the liners cut at every opening
    lineZ("plaster", CX0, 1, ZI0, ZI1, y, y+CH-0.02, OW, HALLC, 0.5);
    lineZ("plaster", CX1, -1, ZI0, ZI1, y, y+CH-0.02, OE, HALLC, 0.5);
    // a floor across each doorway (the walls' colliders are runZ's; a room's door is solid while it is shut)
    for(const [c, OPS] of [[CWW, OW],[CWE, OE]]) for(const o of OPS) if(o.door || o.open) addFlat(c-PT/2-0.01, c+PT/2+0.01, o.a, o.b, y);
    if(f>0) addCol(CX1, CX1+0.19, EZ-0.32, EZ+0.32, y-0.05, y+CH);
    // the party walls between the rooms; the north stair's, full height once, below
    for(let k=1;k<NB;k++){ const z=bz0(k);
      const wOK=!(f===0 && k>9 && k<=14) && k!==1, eOK=!(f===0 && (k===10)) && k!==12 && k!==NB-1;
      if(wOK) runX("plaster", z, PT, XI0-0.02, RW0+0.02, y0, y1, [], ROOMC, 0.5);
      else if(k===1) runX("plaster", z, PT, -24.02, RW0+0.02, y0, y1, [], ROOMC, 0.5);
      if(eOK) runX("plaster", z, PT, RE0-0.02, XI1+0.02, y0, y1, [], ROOMC, 0.5);
      else if(k===NB-1) runX("plaster", z, PT, RE0-0.02, -16.78, y0, y1, [], ROOMC, 0.5); }
    // the corridor's carpet, its ceiling lights and their lamps
    const cz0=ZI0, cz1=ZI1, hallCells=f===0 ? [[CX0-0.075, CX1+0.075, cz0, bz0(9)], [CX0-0.075, CX1+0.075, bz1(14), cz1]] : [[CX0-0.075, CX1+0.075, cz0, cz1]];
    lay("ec_hall", hallCells, y, "#ffffff", 0.6);
    for(let k=1;k<NB;k+=2){ const z=bz0(k)+0.6; if(f===0 && k>8 && k<15) continue;
      push("lamplens", new T.CylinderGeometry(0.17, 0.2, 0.05, 16), (CX0+CX1)/2, y+CH-0.045, z, 0, "#ffffff");
      LAMPS.push({x:(CX0+CX1)/2, y:y+CH-0.3, z:z, color:0xffe4c4, intensity:0.5, dist:9, decay:1.6, indoor:true, vol:[CX0, CX1, ZI0, ZI1, y-0.2, y+CH]}); }
    addZone(XI0, XI1, ZI0, ZI1, y-0.3, y+CH, NAME+" · "+["1ST","2ND","3RD","4TH"][f]+" FLOOR", true); }
  // the north stair's party wall and the south's, the whole height of the stairwell
  runX("plaster", bz0(1), PT+0.01, XI0-0.02, -24.0, LV[0]-0.05, LV[3]+CH+0.02, [], ROOMC, 0.5);
  runX("plaster", bz0(NB-1), PT+0.01, -16.8, XI1+0.02, LV[0]-0.05, LV[3]+CH+0.02, [], ROOMC, 0.5);
  // a door's casing in the corridor, the saddle across its sill
  for(let f=0;f<4;f++) for(const [c, OPS] of [[CWW, DOORS_W[f]],[CWE, DOORS_E[f]]]) for(const o of OPS){ if(!o.door && !o.open) continue; const y=LV[f], hd=o.head;
    for(const z of [o.a+0.005, o.b-0.005]){ const z0=z<(o.a+o.b)/2 ? o.a-0.04 : o.b-0.05, z1=z<(o.a+o.b)/2 ? o.a+0.05 : o.b+0.04;
      BB(c-PT/2-0.02, c+PT/2+0.02, y-0.004, hd-0.07, z0, z1, o.door ? "#4a3428" : "#8a7a62"); }
    BB(c-PT/2-0.024, c+PT/2+0.024, hd-0.07, hd+0.04, o.a-0.045, o.b+0.045, o.door ? "#4a3428" : "#8a7a62");
    BB(c-PT/2-0.01, c+PT/2+0.01, y-0.01, y+0.012, o.a+0.05, o.b-0.05, "#6a5a48"); }

  /* ---- the room doors: one InstancedMesh, a DOORS entry each with a stand-in for its g ---- */
  const LW=0.92, LH=2.04, LTH=0.045, DOORG=(function(){ const E=[], m4=(x, y, z)=>new T.Matrix4().makeTranslation(x, y, z), c=h=>new T.Color(h);
    E.push({geo:boxGeo(LW, LH, LTH), matrix:m4(LW/2, LH/2, 0), color:c("#5a4030")});
    for(const sd of [1, -1]){ for(const [py, ph] of [[0.62, 0.9],[1.6, 0.66]]) E.push({geo:boxGeo(LW-0.24, ph, 0.008), matrix:m4(LW/2, py, sd*(LTH/2+0.004)), color:c("#4e3828")});
      E.push({geo:boxGeo(0.05, 0.05, 0.05), matrix:m4(LW-0.09, 1.02, sd*(LTH/2+0.025)), color:c("#a8a49a")});
      E.push({geo:boxGeo(0.14, 0.022, 0.022), matrix:m4(LW-0.15, 1.02, sd*(LTH/2+0.05)), color:c("#a8a49a")}); }
    E.push({geo:boxGeo(0.07, 0.15, 0.03), matrix:m4(LW-0.09, 1.2, LTH/2+0.015), color:c("#2a2c2e")});                // (the card lock, on the corridor's side)
    E.push({geo:boxGeo(0.012, 0.012, 0.006), matrix:m4(LW-0.09, 1.25, LTH/2+0.033), color:c("#2a8a3a")});
    E.push({geo:boxGeo(0.022, 0.022, 0.006), matrix:m4(LW/2, 1.52, LTH/2+0.012), color:c("#a8a49a")});
    E.push({geo:boxGeo(0.022, 0.022, 0.006), matrix:m4(LW/2, 1.52, -LTH/2-0.012), color:c("#a8a49a")});
    E.push({geo:boxGeo(0.03, 0.16, 0.03), matrix:m4(LW-0.06, 1.42, -LTH/2-0.02), color:c("#a8a49a")});              // (the swing bar, inside)
    for(const y of [0.2, 1.0, 1.85]) E.push({geo:boxGeo(0.03, 0.1, LTH+0.01), matrix:m4(0.004, y, 0), color:c("#8a8478")});
    return mergeEntries(E); })();
  const doorList=[];
  // (side, k, f: the room; its door hung on the room's face of the corridor wall, opening into the room)
  const hangDoor=(side, k, f, num)=>{ const mir=mirOf(side, k), R=roomU(k, mir), su=mir ? -1 : 1, sv=side==="w" ? -1 : 1, c=side==="w" ? CWW : CWE, y=LV[f];
    const hz=R.Z(0.27), hx=c+sv*(PT/2-0.035), ry=-su*Math.PI/2, g=new T.Object3D(); g.position.set(hx, y+0.006, hz); g.rotation.y=ry;
    const [a, b]=doorSpan(side, k), bc={x0:c-PT/2, x1:c+PT/2, z0:a, z1:b, y0:y-0.3, y1:y+2.1}; COL_DYN.push(bc);
    const d={g:g, open:0, target:0, x:hx, z:R.Z(0.27+LW/2), y:y+0.006, base:ry, manual:0, ajar:0, swing:1.52*su*sv, label:"ROOM "+num, reach:2.5,
      span:[hx, hz, hx, R.Z(0.27+LW), y, y+LH], manualOnly:true, sticky:false, blockCol:bc, blockTop:y+2.1, hotel:doorList.length};
    DOORS.push(d); doorList.push(d); return d; };
  // the stair doors: steel, they open as you come up
  for(let f=0;f<4;f++){ makeDoor(XF(CWW-PT/2+0.035, -3749.40, -Math.PI/2), 0, LV[f]+0.006, 0, "THE STAIRS", true, 0, "steel", 0x7a6a5a);
    makeDoor(XF(CWE+PT/2-0.035, -3654.40, -Math.PI/2), 0, LV[f]+0.006, 0, "THE STAIRS", false, 0, "steel", 0x7a6a5a); }
  // the ends of the ground floor's corridor: a steel door out at each
  makeDoor(XF(-20.88, Z0+WT/2, 0), 0, FF+0.006, 0, "THE NORTH DOOR", true, 0, "steel", 0x6a5a4a);
  makeDoor(XF(-19.92, Z1-WT/2, Math.PI), 0, FF+0.006, 0, "THE SOUTH DOOR", true, 0, "steel", 0x6a5a4a);
  // the pool doors: a pair, both into the building (rule 5)
  makeDoor(XF(X1-WT/2, -3696.28, -Math.PI/2), 0, FF+0.006, 0, "THE POOL DOORS", false, 0, "store");
  makeDoor(XF(X1-WT/2, -3694.32, Math.PI/2), 0, FF+0.006, 0, "THE POOL DOORS", true, 0, "store");

  /* ---- the rooms ---- */
  const NUMS=[];                                                    // [num, side, k, f]
  for(let f=0;f<4;f++){ let n=1;
    for(let k=0;k<NB;k++){ if(roomAt("w", k, f)) NUMS.push([(f+1)*100+n++, "w", k, f]); }
    for(let k=NB-1;k>=0;k--){ if(roomAt("e", k, f)) NUMS.push([(f+1)*100+n++, "e", k, f]); } }
  HOTELB.rooms=NUMS.length;
  // the number plates: one atlas, a cell a room, each plate a box whose face takes its cell
  const PLC=16, PLR=Math.ceil(NUMS.length/PLC), PCW=128, PCH=64;
  const plateTex=signTex(PLC*PCW, PLR*PCH+PCH, (c, W, Hh)=>{ c.fillStyle="#24262a"; c.fillRect(0, 0, W, Hh);
    NUMS.forEach(([num], i)=>{ const cx=(i%PLC)*PCW, cy=((i/PLC)|0)*PCH; c.fillStyle="#2c2e34"; c.fillRect(cx+2, cy+2, PCW-4, PCH-4);
      c.strokeStyle="#a8987a"; c.lineWidth=3; c.strokeRect(cx+6, cy+6, PCW-12, PCH-12);
      c.fillStyle="#d4cab4"; fitText(c, String(num), PCW*0.6, PCH*0.5, cx+PCW/2, cy+PCH*0.45, "700", "Georgia, serif");
      c.fillStyle="#8a826e"; for(let j=0;j<4;j++){ c.beginPath(); c.arc(cx+PCW*0.36+j*12, cy+PCH*0.78, 2, 0, 7); c.fill(); } }); });
  const PLATES=[];
  const plateBox=(i, x, y, z, ry)=>{ const g=boxGeo(0.20, 0.10, 0.012), U=g.attributes.uv, cu=(i%PLC)*PCW, cv=((i/PLC)|0)*PCH, TW=PLC*PCW, TH=PLR*PCH+PCH;
    for(let v=0;v<U.count;v++){ const face=(v/4)|0;
      if(face===4){ const ux=U.getX(v), uy=U.getY(v); U.setXY(v, (cu+4+ux*(PCW-8))/TW, 1-(cv+4+(1-uy)*(PCH-8))/TH); }
      else U.setXY(v, 1/TW, 1-(TH-2)/TH); }
    U.needsUpdate=true; PLATES.push({geo:g, matrix:new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), V3(1,1,1)), color:new T.Color("#ffffff")}); };

  const BU=1.7;                                                     // (the bath's wall across the room: the way in from the door runs between it and the party wall)
  const room=(num, side, k, f, idx)=>{ const mir=mirOf(side, k), R=roomU(k, mir), W=R.W, su=mir ? -1 : 1, sv=side==="w" ? -1 : 1, y=LV[f];
    const X=v=>(side==="w" ? RW0 : RE0)+sv*v, Z=R.Z, L=RM;
    const rb=(uw, h, vd, u, yy, v, col)=>entL(L, boxGeo(vd, h, uw), X(v), y+yy, Z(u), col);
    const rr=(uw, h, vd, u, yy, v, col, rad)=>entL(L, rboxGeo(vd, h, uw, Math.min(rad||0.03, Math.min(uw, h, vd)*0.32), 2), X(v), y+yy, Z(u), col);
    const rc=(rad, h, u, yy, v, col, seg)=>entL(L, new T.CylinderGeometry(rad, rad, h, seg||12), X(v), y+yy, Z(u), col);
    const rodU=(len, u, yy, v, c)=>entL(L, new T.CylinderGeometry(0.012, 0.012, len, 8), X(v), y+yy, Z(u), c, Math.PI/2, 0, 0);   // (a rail along the room's u: z)
    const col=(u0, u1, v0, v1, h)=>addCol(Math.min(X(v0), X(v1)), Math.max(X(v0), X(v1)), Math.min(Z(u0), Z(u1)), Math.max(Z(u0), Z(u1)), y-0.05, y+h);
    const yawOf=(du, dv)=>Math.atan2(-sv*dv, -su*du);                // (a seat or a person facing (du, dv) in the room's terms)
    const rx0=Math.min(X(0), X(8.2)), rx1=Math.max(X(0), X(8.2)), rz0=Math.min(Z(0), Z(W)), rz1=Math.max(Z(0), Z(W));
    const tone=hsh(num, 1), wood=["#5a3e2a","#6a4a32","#4e3626"][(tone*3)|0], fab=["#3a5470","#5a6a4a","#7a4a3a","#4a4a5e"][(hsh(num, 2)*4)|0];
    // the bath: its two walls, a doorway in the one on the hall; the floor's tile, the carpet everywhere else
    { const za=Z(BU), xa=Math.min(X(-0.02), X(2.5)), xb=Math.max(X(-0.02), X(2.5)), d0=Math.min(X(0.95), X(1.75)), d1=Math.max(X(0.95), X(1.75));
      runX("plaster", za, 0.1, xa, xb, y-0.05, y+CH+0.02, [{a:d0, b:d1, sill:y-0.06, head:y+2.1}], ROOMC, 0.5);
      const ua=Math.min(Z(BU-0.03), Z(W+0.02)), ub=Math.max(Z(BU-0.03), Z(W+0.02));
      runZ("plaster", X(2.5), 0.1, ua, ub, y-0.05, y+CH+0.02, [], ROOMC, 0.5);
      addFlat(d0, d1, za-0.06, za+0.06, y);
      rb(0.1+0.04, 0.06, 0.8+0.1, BU, 2.13, 1.35, "#cfc6b0");                           // (the casing over its doorway, both sides)
      // the floor: a grid of two by two, the bath's quarter tiled (cells that share an edge share its corners)
      const cell=(u0, u1, v0, v1)=>[Math.min(X(v0), X(v1)), Math.max(X(v0), X(v1)), Math.min(Z(u0), Z(u1)), Math.max(Z(u0), Z(u1))];
      lay("ec_room", [cell(0, BU, 0, 2.5), cell(0, BU, 2.5, 8.2), cell(BU, W, 2.5, 8.2)], y, "#ffffff", 0.7); lay("ytile", [cell(BU, W, 0, 2.5)], y, "#b8b0a2", 1.2); }
    // the tub along the hall's wall, its surround and curtain; the toilet; the vanity, its mirror and its light
    { const ta=W-1.55;
      rr(1.53, 0.5, 0.77, ta+0.765, 0.25, 0.395, "#d0ccc2", 0.04); rb(1.3, 0.012, 0.52, ta+0.8, 0.506, 0.4, "#b8c4c8");
      rb(1.55, 1.52, 0.02, ta+0.775, 1.26, 0.017, "#bcb4a6"); rb(0.02, 1.52, 0.78, W-0.017, 1.26, 0.39, "#bcb4a6");
      rodU(1.56, ta+0.78, 1.98, 0.78, "#b8bcbc");
      rb(0.42, 1.42, 0.05, ta+0.24, 1.26, 0.76, fab);
      rb(0.08, 0.08, 0.06, W-0.06, 1.85, 0.4, "#a8aaa8"); rb(0.1, 0.1, 0.04, W-0.04, 1.0, 0.4, "#a8aaa8");
      col(ta, W, 0, 0.8, 0.55);
      rr(0.2, 0.4, 0.42, W-0.11, 0.6, 1.35, "#d0ccc2", 0.03); rr(0.52, 0.4, 0.36, W-0.46, 0.2, 1.35, "#d0ccc2", 0.06); rb(0.44, 0.03, 0.36, W-0.5, 0.42, 1.35, "#c8c4ba");
      col(W-0.74, W, 1.15, 1.55, 0.8);
      const v0=1.95, va=BU+0.17, vu=Math.min(W-0.8, 3.2), vm=(va+vu)/2;
      rb(vu-va, 0.82, 0.48, vm, 0.41, 2.205, wood); rb(vu-va+0.02, 0.035, 0.52, vm, 0.84, 2.2, "#b4ac9e");
      rr(0.42, 0.02, 0.3, vm, 0.872, 2.17, "#d0ccc2", 0.008); rc(0.012, 0.16, vm, 0.94, 2.36, "#b8bcbc", 8);
      push("chrome", boxGeo(0.012, 0.86, vu-va-0.08), X(2.437), y+1.5, Z(vm), 0, "#a8b0b4");
      push("tube", boxGeo(0.05, 0.06, vu-va-0.3), X(2.42), y+2.06, Z(vm), 0, "#ffffff");
      rb(0.5, 0.025, 0.025, BU+0.45, 1.2, 0.08, "#a8aaa8"); rb(0.42, 0.6, 0.03, BU+0.45, 0.92, 0.1, "#cfc8b8");
      for(const du of [-0.235, 0.235]) rb(0.022, 0.035, 0.068, BU+0.45+du, 1.2, 0.04, "#a8aaa8");          // (the towel bar's brackets to the wall: round 67)
      col(va, vu, v0, 2.45, 0.9); }
    // the kitchenette along the other party wall: the fridge, the base cabinets, the counter, sink and cooktop, the uppers, the microwave
    { const KV=0.36;
      rr(0.7, 1.72, 0.72, 0.355, 0.86, KV+3.01, "#8a8c8e", 0.02); rb(0.02, 0.5, 0.03, 0.66, 1.2, KV+3.38, "#5a5c5e");
      rb(0.62, 0.86, 1.62, 0.315, 0.43, KV+4.19, wood); rb(0.66, 0.04, 1.64, 0.33, 0.88, KV+4.19, "#3a3632");
      for(let i=0;i<3;i++){ rb(0.012, 0.7, 0.5, 0.627, 0.42, KV+3.65+i*0.54, "#3e2c20"); rb(0.02, 0.012, 0.14, 0.64, 0.75, KV+3.65+i*0.54, "#8a8478"); }
      rb(0.42, 0.012, 0.38, 0.33, 0.906, KV+3.75, "#8a8e90"); rc(0.012, 0.22, 0.12, 1.01, KV+3.75, "#b8bcbc", 8);
      rb(0.5, 0.014, 0.56, 0.33, 0.907, KV+4.55, "#141416"); for(const dv of [-0.13, 0.13]) rc(0.08, 0.004, 0.33, 0.916, KV+4.55+dv, "#3a2a2a", 16);
      rb(0.02, 0.5, 1.62, 0.012, 1.15, KV+4.19, "#b8ae9a");
      rb(0.34, 0.7, 1.62, 0.17, 1.8, KV+4.19, wood); for(let i=0;i<3;i++) rb(0.012, 0.6, 0.5, 0.346, 1.8, KV+3.65+i*0.54, "#3e2c20");
      rb(0.36, 0.28, 0.5, 0.2, 1.06, KV+3.62, "#2a2c2e"); rb(0.006, 0.18, 0.3, 0.383, 1.06, KV+3.6, "#141618");
      rb(0.16, 0.3, 0.2, 0.2, 1.05, KV+4.9, "#1d1d1e"); rc(0.05, 0.1, 0.24, 0.96, KV+4.9, "#b8b0a2", 10);
      col(0, 0.74, KV+2.64, KV+5.02, 2.2); }
    // the closet on the bath's back wall: open, a shelf and a rod, a few things hung; the luggage rack under it
    { const c0=BU+0.45, c1=W-0.06;
      for(const u of [c0, c1]) rb(0.025, 2.1, 0.58, u, 1.05, 2.84, wood);
      rb(c1-c0-0.03, 0.025, 0.56, (c0+c1)/2, 1.78, 2.84, wood); rodU(c1-c0-0.03, (c0+c1)/2, 1.66, 2.84, "#a8aaa8");
      const n=(hsh(num, 5)*4)|0; for(let i=0;i<n;i++) rb(0.08, 0.9, 0.46, c0+0.3+i*0.22, 1.18, 2.84, ["#2a3a5a","#6a5a4a","#3a3a3e","#7a2a2a"][(i+num)%4]);
      rb(0.9, 0.04, 0.42, c1-0.6, 0.44, 2.86, wood); for(const du of [-0.4, 0.4]) rb(0.03, 0.44, 0.38, c1-0.6+du, 0.22, 2.86, "#3a2a1e");
      if(hsh(num, 6)<0.5) rr(0.7, 0.26, 0.44, c1-0.6, 0.6, 2.86, ["#1d1d1e","#3a4a6a","#6a2a2a"][(num%3)], 0.04);
      col(c0-0.02, W, 2.55, 3.14, 2.1); }
    // the bed against the far party wall: headboard, frame, mattress, duvet, pillows, a runner; a nightstand and a lamp each side; a picture over it
    { const hb=W-0.06;
      rr(0.1, 1.0, 1.9, W-0.055, 0.85, 6.0, "#6a5c4c", 0.03);
      rb(2.0, 0.3, 1.6, W-1.1, 0.15, 6.0, "#3a2c22"); rr(1.98, 0.24, 1.56, W-1.12, 0.42, 6.0, "#c8c2b6", 0.06);
      rr(1.7, 0.08, 1.64, W-1.22, 0.57, 6.0, "#cfc9bc", 0.03); rb(0.38, 0.03, 1.66, W-1.85, 0.58, 6.0, fab);
      for(const dv of [-0.38, 0.38]) rr(0.32, 0.14, 0.62, W-0.3, 0.62, 6.0+dv, "#d0ccc2", 0.05);
      rr(0.22, 0.2, 0.42, W-0.48, 0.64, 6.0, fab, 0.05);
      col(W-2.1, W, 5.2, 6.8, 0.62);
      addSeat(X(6.0), Z(W-1.1), y, yawOf(-1, 0), "THE BED · ROOM "+num, true);
      for(const vv of [4.92, 7.08]){ rb(0.46, 0.58, 0.44, W-0.26, 0.29, vv, wood); rb(0.36, 0.012, 0.34, W-0.26, 0.59, vv, "#3a2a1e");
        rc(0.06, 0.3, W-0.25, 0.75, vv, "#8a7a62", 10); entL(L, new T.CylinderGeometry(0.11, 0.15, 0.2, 14), X(vv), y+1.0, Z(W-0.25), "#d0c4a8"); col(W-0.5, W, vv-0.23, vv+0.23, 0.6); }
      rb(0.03, 0.6, 0.8, W-0.022, 1.82, 6.0, "#3a2a1e"); rb(0.012, 0.5, 0.7, W-0.04, 1.82, 6.0, ["#7a8a6a","#6a7a8a","#8a7a5a"][(num+k)%3]); }
    // the TV on its dresser, facing the bed; the desk and its chair by the window wall; the table and two chairs; the chair in the corner
    { rb(0.5, 0.78, 1.3, 0.25, 0.39, 6.2, wood); rb(0.52, 0.03, 1.32, 0.26, 0.795, 6.2, "#3a2a1e"); for(const dv of [-0.33, 0.33]) rb(0.012, 0.6, 0.6, 0.506, 0.4, 6.2+dv, "#3e2c20");
      rb(0.06, 0.6, 1.08, 0.04, 1.5, 6.2, "#141618"); rb(0.004, 0.54, 1.02, 0.072, 1.5, 6.2, "#1e2228");
      col(0, 0.52, 5.55, 6.85, 0.82);
      rb(0.58, 0.04, 1.1, 0.29, 0.74, 7.62, wood); rb(0.04, 0.72, 0.04, 0.55, 0.36, 7.1, "#3a2a1e"); rb(0.04, 0.72, 0.04, 0.55, 0.36, 8.14, "#3a2a1e"); rb(0.56, 0.72, 0.03, 0.29, 0.36, 8.15, wood);
      rc(0.05, 0.4, 0.15, 0.96, 7.95, "#2a2c2e", 10); rb(0.18, 0.012, 0.24, 0.3, 0.766, 7.4, "#cfc8b4");
      col(0, 0.6, 7.07, 8.2, 0.78);
      const chair=(u, v, du, dv, label, cc)=>{ const yw=yawOf(du, dv), x=X(v), z=Z(u), fx=-Math.sin(yw), fz=-Math.cos(yw);
        entL(L, rboxGeo(0.44, 0.06, 0.44, 0.02, 2), x, y+0.46, z, cc, 0, yw, 0);
        entL(L, rboxGeo(0.42, 0.44, 0.05, 0.02, 2), x-fx*0.2, y+0.74, z-fz*0.2, cc, 0, yw, 0);
        for(const [a, b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const lx=a*0.18, lz=b*0.18, c2=Math.cos(yw), s2=Math.sin(yw); entL(L, boxGeo(0.035, 0.44, 0.035), x+lx*c2+lz*s2, y+0.22, z-lx*s2+lz*c2, "#2e2218"); }
        addCol(x-0.22, x+0.22, z-0.22, z+0.22, y-0.05, y+0.48); addSeat(x, z, y, yw, label); };
      chair(0.98, 7.6, -1, 0, "THE DESK CHAIR · ROOM "+num, fab);
      // (the table beyond the closet, across from the kitchenette, so the way in between them stays clear)
      const tu=W-1.1;
      rc(0.42, 0.03, tu, 0.74, 4.1, wood, 20); rc(0.04, 0.7, tu, 0.37, 4.1, "#2e2218", 8); rc(0.24, 0.03, tu, 0.015, 4.1, "#2e2218", 14);
      col(tu-0.37, tu+0.37, 3.73, 4.47, 0.76);
      chair(tu, 3.45, 0, 1, "A CHAIR AT THE TABLE · ROOM "+num, wood); chair(tu, 4.75, 0, -1, "A CHAIR AT THE TABLE · ROOM "+num, wood);
      // the easy chair by the window, turned to the TV
      const au=W-1.0, av=7.5, yw=yawOf(0.25-au, 6.2-av), ax=X(av), az=Z(au), fx=-Math.sin(yw), fz=-Math.cos(yw);
      entL(L, rboxGeo(0.78, 0.42, 0.76, 0.06, 2), ax, y+0.21, az, fab, 0, yw, 0); entL(L, rboxGeo(0.78, 0.5, 0.18, 0.06, 2), ax-fx*0.29, y+0.66, az-fz*0.29, fab, 0, yw, 0);
      for(const s of [-1, 1]){ const lx=s*0.32, c2=Math.cos(yw), s2=Math.sin(yw); entL(L, rboxGeo(0.14, 0.22, 0.7, 0.05, 2), ax+lx*c2, y+0.53, az-lx*s2, fab, 0, yw, 0); }
      addCol(ax-0.4, ax+0.4, az-0.4, az+0.4, y-0.05, y+0.6); addSeat(ax+fx*0.05, az+fz*0.05, y, yw, "THE EASY CHAIR · ROOM "+num);
      rc(0.14, 0.03, W-0.25, 0.015, 7.9, "#2a2c2e", 12); rc(0.015, 1.5, W-0.25, 0.77, 7.9, "#2a2c2e", 6); entL(L, new T.CylinderGeometry(0.14, 0.19, 0.28, 14), X(7.9), y+1.6, Z(W-0.25), "#d0c4a8"); }
    // the window wall: the heater under the window, the curtains and their rod
    { const m=W/2; rb(1.04, 0.4, 0.24, m, 0.2, 8.07, "#bcb6a8"); for(let i=0;i<6;i++) rb(0.9, 0.012, 0.03, m, 0.33-i*0.035, 7.94, "#8a867c"); col(m-0.52, m+0.52, 7.94, 8.2, 0.42);
      for(const s of [-1, 1]) rb(0.36, 2.3, 0.08, m+s*(1.05+0.13), 1.27, 8.08, fab);
      rodU(2.8, m, 2.43, 8.08, "#3a3c3e"); }
    // the ceiling's lights: the hall, the room; the room's lamp, lit only while you are in it; its zone
    push("lamplens", new T.CylinderGeometry(0.18, 0.21, 0.05, 16), X(5.0), y+CH-0.045, Z(2.0), 0, "#ffffff");
    push("lamplens", new T.CylinderGeometry(0.12, 0.14, 0.05, 14), X(1.3), y+CH-0.045, Z(0.75), 0, "#ffffff");
    LAMPS.push({x:X(5.0), y:y+CH-0.3, z:Z(2.0), color:0xffe6c8, intensity:0.65, dist:8.5, decay:1.5, indoor:true, vol:[rx0, rx1, rz0, rz1, y-0.2, y+CH]});
    addZone(rx0, rx1, rz0, rz1, y-0.3, y+CH, NAME+" · ROOM "+num, true);
    // the door and its plate
    hangDoor(side, k, f, num);
    const cface=(side==="w" ? CX0 : CX1)-sv*0.022; plateBox(idx, cface, y+1.5, Z(1.5), side==="w" ? Math.PI/2 : -Math.PI/2); };
  NUMS.forEach(([num, side, k, f], i)=>room(num, side, k, f, i));

  /* ---- the warm windows: a sheer lit behind some of the glass after dark ---- */
  for(const o of glowCells){ const al=o.ax==="z", inner=o.wc-o.out*(WT/2+0.035), w=o.b-o.a-0.14, h=o.head-o.sill-0.14;
    push("winwarm", planeGeo(w, h, 0), al ? inner : (o.a+o.b)/2, (o.sill+o.head)/2, al ? (o.a+o.b)/2 : inner, al ? (o.out>0 ? Math.PI/2 : -Math.PI/2) : (o.out>0 ? 0 : Math.PI), "#ffffff"); }

  /* ---- the stairs: a U in each end bay, a flight each side of a spine wall, a landing half way ---- */
  const stair=(xf, zN, zS, sx)=>{ // (xf: x at the corridor wall's room face, sx: the way in from it; zN..zS the bay)
    const Xv=v=>xf+sx*v, mid=(zN+zS)/2, hA=[mid+0.05, zS], hB=[zN, mid-0.05], R=FH/18, TR=0.28, V0=2.5, V1=V0+8*TR;
    runX("plaster", mid, 0.1, Math.min(Xv(V0), Xv(V1)), Math.max(Xv(V0), Xv(V1)), LV[0]-0.05, LV[3]+CH+0.02, [], "#b8b0a0", 0.5);
    const stepsZ=(z0, z1, f, up, base)=>{ for(let i=1;i<=8;i++){ const top=base+i*R, va=up ? V0+(i-1)*TR : V1-i*TR, vb=va+TR, lo=f===0 && up ? LV[0]-0.02 : top-0.36;
        BB(Math.min(Xv(va), Xv(vb)), Math.max(Xv(va), Xv(vb)), lo, top, z0+0.004, z1-0.004, "#8a8780");
        BB(Math.min(Xv(up ? va : vb-0.04), Xv(up ? va+0.04 : vb)), Math.max(Xv(up ? va : vb-0.04), Xv(up ? va+0.04 : vb)), top-0.004, top+0.006, z0+0.03, z1-0.03, "#3a3a3a"); }
      if(!(f===0 && up)){ const yA=up ? base : base+FH/2, k=R/TR, ya=yA-0.36+R+0.01-(up ? 0 : 0); const p=(v, yy)=>V3(Xv(v), yy, 0);
        const v0=up ? V0 : V1, v1=up ? V1 : V0, y0=base+(up ? R : R)-0.35, y1=base+8*R-0.35+R*0.0;
        const pts=[V3(Xv(v0), y0, z0+0.01), V3(Xv(v1), y1, z0+0.01), V3(Xv(v1), y1, z1-0.01), V3(Xv(v0), y0, z1-0.01)];
        push("concrete", new FaceGeo().slab(pts, 0.14, 0.5).geo(), 0, 0, 0, 0, "#8a8780"); void p; void ya; void k; void yA; }
      addRamp(Math.min(Xv(V0), Xv(V1)), Math.max(Xv(V0), Xv(V1)), z0, z1, "x", up ? Xv(V0) : Xv(V1), up ? Xv(V1) : Xv(V0), base, base+FH/2); };
    for(let f=0;f<3;f++){ const y=LV[f];
      stepsZ(hA[0], hA[1], f, true, y); stepsZ(hB[0], hB[1], f, false, y+FH/2);
      // the landing half way: a slab across the bay's back
      BB(Math.min(Xv(V1), Xv(8.2)), Math.max(Xv(V1), Xv(8.2)), y+FH/2-0.25, y+FH/2, zN, zS, "#8a8780");
      addFlat(Math.min(Xv(V1), Xv(8.2)), Math.max(Xv(V1), Xv(8.2)), zN, zS, y+FH/2);
      // its handrails, along the spine and the outer walls
      for(const [zz, up] of [[hA[0]+0.06, true],[hA[1]-0.05, true],[hB[0]+0.05, false],[hB[1]-0.06, false]]){ const ya=up ? y : y+FH/2, yb=ya+FH/2;
        tubeE(V3(Xv(V0), (up ? ya : yb)+0.9, zz), V3(Xv(V1), (up ? yb : ya)+0.9, zz), 0.022, "#5a5048"); } }
    // under the first flight up from the ground: solid; under its landing: solid
    // (under the second flight, below the height anyone on it stands at; under the landing, below its slab)
    addCol(Math.min(Xv(V0), Xv(V1)), Math.max(Xv(V0), Xv(V1)), hB[0], hB[1], LV[0]-0.3, LV[0]+1.4);
    addCol(Math.min(Xv(V1), Xv(8.2)), Math.max(Xv(V1), Xv(8.2)), zN, zS, LV[0]-0.3, LV[0]+1.25);
    // the guard round the well at the top, and the floors' vinyl on the landings
    { const y=LV[3], gx=Xv(V0); B(0.05, 0.05, hA[1]-hA[0], gx, y+1.0, (hA[0]+hA[1])/2, "#5a5048");
      for(let z=hA[0]+0.06; z<hA[1]; z+=0.12) B(0.02, 0.98, 0.02, gx, y+0.5, z, "#5a5048");
      addCol(gx-0.06, gx+0.06, hA[0], hA[1], y-0.1, y+1.05); }
    for(let f=0;f<4;f++) lay("concrete", [[Math.min(Xv(0), Xv(f ? V0 : 8.2)), Math.max(Xv(0), Xv(f ? V0 : 8.2)), zN, zS]], LV[f], "#8e8a82", 0.5);
    for(let f=0;f<4;f++){ LAMPS.push({x:Xv(1.2), y:LV[f]+CH-0.3, z:mid, color:0xf0f0e8, intensity:0.6, dist:9, decay:1.5, indoor:true, vol:[Math.min(Xv(0), Xv(8.2)), Math.max(Xv(0), Xv(8.2)), zN, zS, LV[f]-1.6, LV[f]+CH]});
      push("tube", boxGeo(0.3, 0.05, 1.2), Xv(1.2), LV[f]+CH-0.045, mid, 0, "#ffffff"); } };
  stair(RW0, ZI0, zi1(0), -1); stair(RE0, zi0(NB-1), ZI1, 1);
  for(const [x0, x1, z0, z1] of [[XI0, RW0, ZI0, zi1(0)],[RE0, XI1, zi0(NB-1), ZI1]]) addZone(x0, x1, z0, z1, LV[0]-0.3, LV[3]+CH, NAME+" · THE STAIRS", true);

  /* ---- the elevators: 14md's, two of them, opening on the corridor; a kit for this building's frame ---- */
  if(OFFICE && OFFICE.elevator){ const F={P:(u, v)=>[CX1-10+v, EZ+u], swap:true, ry:-Math.PI/2};
    const K={F:F, P:F.P, box:(uw, h, vd, u, yy, v, c)=>{ const [x, z]=F.P(u, v); B(vd, h, uw, x, yy, z, c); },
      rect:(u0, u1, v0, v1)=>{ const a=F.P(u0, v0), b=F.P(u1, v1); return [Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])]; } };
    K.col=(u0, u1, v0, v1, y0, y1)=>{ const R=K.rect(u0, u1, v0, v1); addCol(R[0], R[1], R[2], R[3], y0, y1); };
    K.flat=(u0, u1, v0, v1, yy)=>{ const R=K.rect(u0, u1, v0, v1); addFlat(R[0], R[1], R[2], R[3], yy); };
    HOTELB.elevs=[OFFICE.elevator(K, NAME, LV.slice(), LV[3]+2.95, -UC), OFFICE.elevator(K, NAME, LV.slice(), LV[3]+2.95, UC)]; }

  /* ---- the core behind the elevators: the vending room up the house (an ice machine, two machines), the guest laundry on the ground ---- */
  for(let f=0;f<4;f++){ const y=LV[f], x0=SHX[1]+0.06, x1=XI1, z0=bz0(11)+PT/2, z1=bz1(12)-PT/2;
    lay("concrete", [[RE0, x1, z0, SHA[0]],[x0, x1, SHA[0], SHB[1]],[RE0, x1, SHB[1], z1]], y, "#9a968c", 0.5);
    if(f===0){ addCol(x1-0.72, x1, z0, z0+2.3, y-0.05, y+1.85);
      RB(0.6, 0.9, 1.6, x1-0.3, y+0.45, z1-1.0, "#5a4636", 0, 0.03); RB(0.64, 0.05, 1.64, x1-0.32, y+0.925, z1-1.0, "#bcb4a4", 0, 0.015); for(const s of [-1, 1]) B(0.012, 0.74, 0.76, x1-0.608, y+0.46, z1-1.0+s*0.39, "#4a3828"); addCol(x1-0.62, x1, z1-1.8, z1-0.2, y-0.05, y+0.95);
      sign(0.9, 0.3, (c, Wd, Hh)=>{ c.fillStyle="#2a3a5a"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#d8d0c0"; fitText(c, "GUEST LAUNDRY", Wd*0.8, Hh*0.5, Wd/2, Hh/2, "800"); }, CX1-0.022, y+2.25, -3704.8, -Math.PI/2, false); }
    else { RB(0.8, 1.82, 0.86, x1-0.44, y+0.91, z0+0.6, "#1d3a6a", 0, 0.03); B(0.02, 1.4, 0.7, x1-0.875, y+1.0, z0+0.6, "#2a5aa0");
      RB(0.8, 1.82, 0.86, x1-0.44, y+0.91, z0+1.6, "#6a1a1a", 0, 0.03); B(0.02, 1.4, 0.7, x1-0.875, y+1.0, z0+1.6, "#a83a2a");
      RB(0.8, 1.5, 0.76, x1-0.42, y+0.75, z1-0.6, "#a8aaa8", 0, 0.03); B(0.02, 0.3, 0.4, x1-0.825, y+0.9, z1-0.6, "#3a3c3e");
      addCol(x1-0.9, x1, z0, z0+2.1, y-0.05, y+1.85); addCol(x1-0.82, x1, z1-1.0, z1, y-0.05, y+1.55);
      sign(0.9, 0.3, (c, Wd, Hh)=>{ c.fillStyle="#2a3a5a"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#d8d0c0"; fitText(c, "ICE · VENDING", Wd*0.8, Hh*0.5, Wd/2, Hh/2, "800"); }, CX1-0.022, y+2.25, -3704.8, -Math.PI/2, false); }
    // the shafts' backs face this room: its wall is theirs; its own walls the party walls; a tube overhead, its lamp
    push("tube", boxGeo(0.3, 0.05, 1.2), (x0+x1)/2, y+CH-0.045, (z0+z1)/2, 0, "#ffffff");
    LAMPS.push({x:(x0+x1)/2, y:y+CH-0.3, z:(z0+z1)/2, color:0xf0f2f0, intensity:0.55, dist:9, decay:1.5, indoor:true, vol:[RE0, x1, z0, z1, y-0.2, y+CH]});
    addZone(RE0, x1, z0, z1, y-0.3, y+CH, NAME+" · "+(f ? "ICE & VENDING" : "GUEST LAUNDRY"), true); }

  /* ---- the ground floor's middle: the great room, the market, the breakfast room, the hall to the pool, the gym ---- */
  { const y=FF, ZM0=bz0(9)+PT/2, ZM1=bz1(14)-PT/2;
    lay("wood", [[XI0, RW0, ZM0, ZM1],[RW0, CX1+0.075, ZM0, ZM1],[X0+0.01, XI0, LINK.o0, LINK.o1]], y, "#a08868", 0.6);       // (round 62: and across the wall's depth at the link, where a grey band of the wall's footing showed)
    // the breakfast room (bays 9 and 10, east): the buffet along its north wall, tables and chairs, the coffee; the hall and the gym after it
    const BZ0=ZM0, BZ1=bz1(10)-PT/2, BX0=RE0, BX1=XI1;
    lay("wood", [[BX0, BX1, BZ0, BZ1]], y, "#a08868", 0.6);
    B(3.6, 0.9, 0.7, (BX0+BX1)/2+1.6, y+0.45, BZ0+0.36, "#5a3e2a"); B(3.62, 0.04, 0.72, (BX0+BX1)/2+1.6, y+0.92, BZ0+0.36, "#b4ac9e");
    for(let i=0;i<4;i++){ B(0.5, 0.012, 0.36, (BX0+BX1)/2+0.2+i*0.92, y+0.946, BZ0+0.36, "#a8aaa8"); B(0.46, 0.1, 0.32, (BX0+BX1)/2+0.2+i*0.92, y+1.0, BZ0+0.36, "#8a8c8e"); }
    for(let i=0;i<2;i++){ C(0.12, 0.42, BX1-0.6, y+1.15, BZ0+0.3+i*0.4, "#2a2c2e", 14); }
    addCol((BX0+BX1)/2-0.2, (BX0+BX1)/2+3.4, BZ0, BZ0+0.72, y-0.05, y+0.95);
    const BT=[[-17.2, -3709.2],[-14.6, -3709.2],[-17.2, -3706.9],[-14.6, -3706.9]];
    for(const [tx, tz] of BT){ C(0.4, 0.03, tx, y+0.74, tz, "#4a3626", 20); C(0.04, 0.72, tx, y+0.37, tz, "#2a2c2e", 8); C(0.22, 0.02, tx, y+0.01, tz, "#2a2c2e", 14);
      addCol(tx-0.4, tx+0.4, tz-0.4, tz+0.4, y-0.05, y+0.76);
      for(const [dx, dz] of [[-0.65, 0],[0.65, 0]]){ const x=tx+dx, z=tz+dz, yw=Math.atan2(dx, dz);
        RB(0.44, 0.06, 0.44, x, y+0.46, z, "#6a4a32", yw, 0.02); B(Math.abs(dx)>0 ? 0.05 : 0.42, 0.44, Math.abs(dx)>0 ? 0.42 : 0.05, x+Math.sign(dx)*0.2, y+0.74, z, "#6a4a32");
        for(const [a, b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) B(0.035, 0.44, 0.035, x+a*0.18, y+0.22, z+b*0.18, "#2a2c2e");
        addCol(x-0.22, x+0.22, z-0.22, z+0.22, y-0.05, y+0.48); addSeat(x, z, y, yw, "A TABLE AT BREAKFAST"); } }
    sign(1.6, 0.4, (c, Wd, Hh)=>{ c.fillStyle="#3a2a1e"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#d8c8a0"; fitText(c, "THE MORNING TABLE", Wd*0.8, Hh*0.55, Wd/2, Hh/2, "700", "Georgia, serif"); },
      (BX0+BX1)/2+1.6, y+1.9, BZ0+0.025, 0, false);
    for(const [tx, tz] of BT) HOTELB.drums.push([tx, tz, y+CH, y+2.05, 0.24]);
    LAMPS.push({x:(BX0+BX1)/2, y:y+CH-0.6, z:(BZ0+BZ1)/2, color:0xffd8a8, intensity:0.75, dist:12, decay:1.4, indoor:true, vol:[BX0, BX1, BZ0, BZ1, y-0.2, y+CH]});
    addZone(BX0, BX1, BZ0, BZ1, y-0.3, y+CH, NAME+" · THE MORNING TABLE", true);
    // the hall to the pool doors (bay 13), the gym (bay 14)
    const HZ0=bz0(13)+PT/2, HZ1=bz1(13)-PT/2, GZ0=bz0(14)+PT/2, GZ1=bz1(14)-PT/2;
    lay("ytile", [[RE0, XI1, HZ0, HZ1]], y, "#a8a090", 1.0); lay("concrete", [[RE0, XI1, GZ0, GZ1]], y, "#4a4c50", 0.5);
    push("chrome", boxGeo(3.4, 1.3, 0.012), -16.8, y+1.35, GZ0+0.012, 0, "#a8b0b4");
    for(const [zz0, zz1, nm] of [[HZ0, HZ1, "THE HALL TO THE POOL"],[GZ0, GZ1, "THE FITNESS ROOM"]]){
      push("tube", boxGeo(0.3, 0.05, 1.2), -15.2, y+CH-0.045, (zz0+zz1)/2, 0, "#ffffff");
      LAMPS.push({x:-15.2, y:y+CH-0.3, z:(zz0+zz1)/2, color:0xf0f2f0, intensity:0.6, dist:9, decay:1.5, indoor:true, vol:[RE0, XI1, zz0, zz1, y-0.2, y+CH]});
      addZone(RE0, XI1, zz0, zz1, y-0.3, y+CH, NAME+" · "+nm, true); }
    // (the great room's furniture is round 62's, at the end: the pantry, the lounge, the work table, the business corner, the TV nook)
    for(const [lx, lz] of [[-26.0, -3701.6],[-20.4, -3709.0],[-20.4, -3694.2]]){
      HOTELB.drums.push([lx, lz, y+CH, y+2.2, 0.32]);
      LAMPS.push({x:lx, y:y+2.1, z:lz, color:0xffd2a0, intensity:0.6, dist:11, decay:1.5, indoor:true, vol:[XI0, CX1, ZM0, ZM1, y-0.2, y+CH]}); }
    addZone(XI0, CX1, ZM0, ZM1, y-0.3, y+CH, NAME+" · THE GREAT ROOM", true); }

  /* ---- the lobby: a block of two storeys in front of the middle, a link through to the great room ---- */
  const LB={x0:-41.0, x1:-33.0, z0:bz0(9), z1:bz1(14)}, LH2=6.0, LCE=FF+5.6;
  { const y=FF, {x0, x1, z0, z1}=LB, xi0=x0+WT, xi1=x1-WT, zl0=z0+WT, zl1=z1-WT, top=y+LH2;
    bx("concrete", x1-x0-2*WT, y-0.02-(LOT-0.5), z1-z0-2*WT, (x0+x1)/2, (y-0.02+LOT-0.5)/2, (z0+z1)/2, 0.5, 0, "#8a867e");
    bx("concrete", 3.0, y-0.02-(LOT-0.5), LINK.z1-LINK.z0-2*WT, (x1+X0)/2, (y-0.02+LOT-0.5)/2, (LINK.z0+LINK.z1)/2, 0.5, 0, "#8a867e");
    // its walls: the doors in the middle of its front, windows at two levels either side of the fire on the north, the south's, the clerestory
    const ENT={a:-3702.58, b:-3700.62, sill:y-0.32, head:y+2.4};
    const FW=[{a:-3712.6, b:-3710.6, sill:y+0.5, head:y+2.6},{a:-3692.6, b:-3690.6, sill:y+0.5, head:y+2.6},{a:-3712.6, b:-3710.6, sill:y+3.4, head:y+5.2},{a:-3692.6, b:-3690.6, sill:y+3.4, head:y+5.2}];
    const NW=[{a:-40.4, b:-38.9, sill:y+0.5, head:y+2.6},{a:-35.1, b:-33.6, sill:y+0.5, head:y+2.6},{a:-40.4, b:-38.9, sill:y+3.3, head:y+5.3},{a:-35.1, b:-33.6, sill:y+3.3, head:y+5.3}];
    const SW=[{a:-38.4, b:-35.6, sill:y+0.6, head:y+2.6},{a:-38.4, b:-35.6, sill:y+3.3, head:y+5.3}];
    const EW=[{a:LINK.o0, b:LINK.o1, sill:y-0.32, head:y+CH},{a:-3712.4, b:-3709.4, sill:y+3.8, head:y+5.3},{a:-3693.8, b:-3690.8, sill:y+3.8, head:y+5.3}];
    // (the windows at two levels in one band: each level its own run, so the upper one's wall does not fill the lower)
    const band=(fn, ops, ya, yb)=>fn(ops.filter(o=>o.sill<yb && o.head>ya), ya, yb);
    for(const [ya, yb] of [[WK-0.3, y+3.0],[y+3.0, top]]){
      band((o, a, b)=>runZ("brick", x0+WT/2, WT, zl0, zl1, a, b, o, HBRICK, 0.83), [ENT, ...FW], ya, yb);
      band((o, a, b)=>runZ("brick", x1-WT/2, WT, zl0, zl1, a, b, o, HBRICK, 0.83), EW, ya, yb);
      band((o, a, b)=>runX("brick", z0+WT/2, WT, x0, x1, a, b, o, HBRICK, 0.83), NW, ya, yb);
      band((o, a, b)=>runX("brick", z1-WT/2, WT, x0, x1, a, b, o, HBRICK, 0.83), SW, ya, yb); }
    // (the walls' colliders are runZ's and runX's; the glass of the low windows is solid, or you would step out over the sill)
    for(const o of FW) if(o.sill<y+1) addCol(x0+WT/2-0.03, x0+WT/2+0.03, o.a, o.b, o.sill, o.head);
    for(const o of NW) if(o.sill<y+1) addCol(o.a, o.b, z0+WT/2-0.03, z0+WT/2+0.03, o.sill, o.head);
    for(const o of SW) if(o.sill<y+1) addCol(o.a, o.b, z1-WT/2-0.03, z1-WT/2+0.03, o.sill, o.head);
    addFlat(x0-0.01, x0+WT+0.01, ENT.a, ENT.b, y); addFlat(x1-WT-0.01, X0+0.01, LINK.z0, LINK.z1, y);
    bx("concrete", WT, 0.296, ENT.b-ENT.a, x0+WT/2, y-0.152, (ENT.a+ENT.b)/2, 0.5, 0, "#a8a49a");                 // (and the front door's sill: round 67)
    // the trim of its windows, as the bar's
    for(const o of FW) winOps.push(Object.assign({ax:"z", wc:x0+WT/2, out:-1}, o)); for(const o of EW.slice(1)) winOps.push(Object.assign({ax:"z", wc:x1-WT/2, out:1}, o));
    for(const o of NW) winOps.push(Object.assign({ax:"x", wc:z0+WT/2, out:-1}, o)); for(const o of SW) winOps.push(Object.assign({ax:"x", wc:z1-WT/2, out:1}, o));
    // the soldier course and the water table round it; the eave's fascia
    for(const [xa, xb, za, zb, d] of [[x0-0.03, x0+0.02, z0-0.03, z1+0.03, 0],[x1-0.02, x1+0.03, z0-0.03, LINK.z0, 0],[x1-0.02, x1+0.03, LINK.z1, z1+0.03, 0],[x0-0.03, x1+0.03, z0-0.03, z0+0.02, 0.004],[x0-0.03, x1+0.03, z1-0.02, z1+0.03, 0.004]]){
      bx("brick", xb-xa, 0.2+d, zb-za, (xa+xb)/2, y+2.9, (za+zb)/2, 0.83, 0, SOLD); bx("concrete", xb-xa, 0.45+d, zb-za, (xa+xb)/2, WK+0.03, (za+zb)/2, 0.5, 0, "#9e9a90"); }
    // the inside: wood underfoot, the rug by the fire, the ceiling, the liners painted a warm grey
    lay("wood", [[xi0, xi1, zl0, zl1],[x1-WT-0.01, X0+0.01, LINK.z0+WT, LINK.z1-WT]], y, "#a08868", 0.6);
    push("ec_rug", boxGeo(4.4, 0.016, 3.2), -37.0, y+0.004, -3710.6, 0, "#ffffff");
    lay("plaster", [[xi0, xi1, zl0, zl1]], LCE, "#cdc7b8", 0.5, true);
    const LC="#b2a48c";
    // (round 60: lined a band a level, as the walls are: one liner over both levels took one of each pair of windows and
    // covered the other, and the low windows on three walls were plaster from inside)
    for(const [ya, yb] of [[y, y+3.0],[y+3.0, LCE]]){ const lv=o=>o.filter(q=>q.sill<yb && q.head>ya);
      lineZ("plaster", xi0, 1, zl0, zl1, ya, yb, lv([ENT, ...FW]), LC, 0.5); lineZ("plaster", xi1, -1, zl0, zl1, ya, yb, lv(EW), LC, 0.5);
      lineX("plaster", zl0, 1, xi0, xi1, ya, yb, lv(NW), LC, 0.5); lineX("plaster", zl1, -1, xi0, xi1, ya, yb, lv(SW), LC, 0.5); }
    // the link: its walls, a window each side, its ceiling, its flat roof and parapet low enough to clear the rooms' windows over it
    { const lx0=x1, lx1=X0, WL=[{a:-31.8, b:-30.8, sill:y+0.8, head:y+2.2}];
      for(const [zz, s] of [[LINK.z0+WT/2, -1],[LINK.z1-WT/2, 1]]){ runX("brick", zz, WT, lx0-0.02, lx1+0.02, WK-0.3, y+3.3, WL, HBRICK, 0.83);
        lineX("plaster", zz-s*WT/2, -s, lx0, lx1, y, y+CH-0.02, WL, LC, 0.5);
        winOps.push(Object.assign({ax:"x", wc:zz, out:s}, WL[0])); }
      lay("plaster", [[lx0, lx1, LINK.z0+WT, LINK.z1-WT]], y+CH-0.02, "#cdc7b8", 0.5, true);
      bx("concrete", lx1-lx0+0.04, 0.4, LINK.z1-LINK.z0, (lx0+lx1)/2, y+CH+0.2, (LINK.z0+LINK.z1)/2, 0.5, 0, "#8a867e");
      bx("paintm", lx1-lx0+0.06, 0.22, LINK.z1-LINK.z0+0.08, (lx0+lx1)/2, y+3.2, (LINK.z0+LINK.z1)/2, 0.5, 0, TRIMC);
      LAMPS.push({x:(lx0+lx1)/2, y:y+CH-0.3, z:(LINK.z0+LINK.z1)/2, color:0xffe8cc, intensity:0.5, dist:7, decay:1.5, indoor:true, vol:[lx0, lx1, LINK.z0, LINK.z1, y-0.2, y+CH]});
      HOTELB.drums.push([(lx0+lx1)/2, (LINK.z0+LINK.z1)/2, y+CH, y+2.3, 0.28]); }
    // the roof: a hip over the block, its fascia; the chimney up through the north hip
    { const OH=0.4, EX0=x0-OH, EX1=x1+OH, EZ0=z0-OH, EZ1=z1+OH, hw=(EX1-EX0)/2, RS=hw*6/12, YE=top+0.05, YR=YE+RS, XC=(x0+x1)/2;
      const face=(pts)=>push("shingle", new FaceGeo().slab(pts.map(p=>V3(p[0], p[1], p[2])), 0.18, 0.5).geo(), 0, 0, 0, 0, "#6a6e70");
      face([[EX0, YE, EZ0],[EX0, YE, EZ1],[XC, YR, EZ1-hw],[XC, YR, EZ0+hw]]); face([[EX1, YE, EZ1],[EX1, YE, EZ0],[XC, YR, EZ0+hw],[XC, YR, EZ1-hw]]);
      face([[EX0, YE, EZ0],[XC, YR, EZ0+hw],[EX1, YE, EZ0]]); face([[EX1, YE, EZ1],[XC, YR, EZ1-hw],[EX0, YE, EZ1]]);
      for(const [xa, xb, za, zb, d] of [[EX0-0.03, EX0+0.03, EZ0-0.03, EZ1+0.03, 0],[EX1-0.03, EX1+0.03, EZ0-0.03, EZ1+0.03, 0],[EX0-0.03, EX1+0.03, EZ0-0.03, EZ0+0.03, 0.002],[EX0-0.03, EX1+0.03, EZ1-0.03, EZ1+0.03, 0.002]])
        bx("paintm", xb-xa, 0.26+d, zb-za, (xa+xb)/2, YE+0.01, (za+zb)/2, 0.5, 0, TRIMC);
      for(const [xa, xb, za, zb] of [[EX0+0.03, x0+0.02, EZ0+0.03, EZ1-0.03],[x1-0.02, EX1-0.03, EZ0+0.03, EZ1-0.03],[x0+0.02, x1-0.02, EZ0+0.03, z0+0.02],[x0+0.02, x1-0.02, z1-0.02, EZ1-0.03]])
        bx("paintm", xb-xa, 0.05, zb-za, (xa+xb)/2, top-0.04, (za+zb)/2, 0.5, 0, "#c8bea6");
      bx("brick", 1.6, YR+1.0-(WK-0.3), 0.9, -37.0, (YR+1.0+WK-0.3)/2, z0-0.45, 0.83, 0, HBRICK); B(1.76, 0.12, 1.06, -37.0, YR+1.06, z0-0.45, "#8a8478");
      for(const dx of [-0.35, 0.35]) C(0.11, 0.5, -37.0+dx, YR+1.35, z0-0.45, "#7a5a4a", 12);
      addCol(-37.8, -36.2, z0-0.9, z0, y-0.5, YR+1.0); }
    // the fireplace: the chimney breast in taupe, its panels; the striped tile round the firebox's black glass, the flames in it; the mantel; the hearth
    { const fz=zl0, bz=fz+0.6;
      B(2.4, LCE-y, 0.6, -37.0, (y+LCE)/2, fz+0.3, "#8a7c6c"); addCol(-38.2, -35.8, fz, bz, y-0.05, LCE);
      for(const [py, ph] of [[y+2.9, 1.0],[y+4.4, 1.6]]){ for(const [ax, w, h2] of [[0, 2.0, 0.04],[0, 2.0, 0.04]]) void ax, w, h2;
        BB(-37.95, -36.05, py-ph/2, py-ph/2+0.04, bz, bz+0.02, "#7a6c5e"); BB(-37.95, -36.05, py+ph/2-0.04, py+ph/2, bz, bz+0.02, "#7a6c5e");
        BB(-37.95, -37.91, py-ph/2+0.04, py+ph/2-0.04, bz, bz+0.02, "#7a6c5e"); BB(-36.09, -36.05, py-ph/2+0.04, py+ph/2-0.04, bz, bz+0.02, "#7a6c5e"); }
      for(const [xa, xb, ya, yb] of [[-37.9, -37.55, y+0.25, y+1.7],[-36.45, -36.1, y+0.25, y+1.7],[-37.55, -36.45, y+1.25, y+1.7]]){
        const g=boxGeo(xb-xa, yb-ya, 0.03), U=g.attributes.uv; for(let i=0;i<U.count;i++) U.setXY(i, (xa+(xb-xa)*U.getX(i))*0.9, (ya-y+(yb-ya)*U.getY(i))*0.9); U.needsUpdate=true;
        push("ec_tile", g, (xa+xb)/2, (ya+yb)/2, bz+0.015, 0, "#ffffff"); }
      BB(-37.55, -36.45, y+0.25, y+1.25, bz, bz+0.012, "#0e0e10");
      for(let i=0;i<7;i++) push("ec_glow", boxGeo(0.06+0.04*hsh(i, 9), 0.16+0.14*hsh(i, 3), 0.006), -37.38+i*0.14, y+0.45+0.04*hsh(i, 4), bz+0.02, 0, "#ffb060");
      B(0.9, 0.06, 0.008, -37.0, y+0.33, bz+0.019, "#3a2a20");
      B(2.2, 0.08, 0.26, -37.0, y+1.79, bz+0.1, "#3a2a1e");
      bx("concrete", 2.0, 0.06, 0.55, -37.0, y+0.01, bz+0.29, 0.5, 0, "#4a4844"); addCol(-38.0, -36.0, bz, bz+0.56, y-0.05, y+0.07);
      for(const dx of [-0.6, 0.6]) C(0.08, 0.3, -37.0+dx, y+1.98, bz+0.08, ["#2a3a5a","#c8b890"][dx>0 ? 1 : 0], 12);
      sign(1.5, 1.0, (c, Wd, Hh)=>{ const g=c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, "#9ab0c0"); g.addColorStop(0.55, "#d0c4a0"); g.addColorStop(1, "#5a6a4a"); c.fillStyle=g; c.fillRect(0, 0, Wd, Hh);
          c.fillStyle="#3a4a3a"; c.beginPath(); c.moveTo(0, Hh*0.7); for(let x=0;x<=Wd;x+=Wd/10) c.lineTo(x, Hh*(0.5+0.12*Math.sin(x*0.02)+0.06*Math.sin(x*0.07))); c.lineTo(Wd, Hh); c.lineTo(0, Hh); c.fill();
          c.strokeStyle="#5a4a3a"; c.lineWidth=Wd*0.04; c.strokeRect(0, 0, Wd, Hh); }, -37.0, y+3.0, bz+0.035, 0, false, 300);
      HOTELB.fire={x:-37.0, y:y+0.7, z:bz+0.4, color:0xff9a4a, intensity:0.9, dist:7, decay:1.6, indoor:true, fire:true, vol:[xi0, xi1, zl0, zl1, y-0.2, LCE]}; LAMPS.push(HOTELB.fire); }
    // the roman shades in every window, folded up under the head
    for(const o of NW) for(let i=0;i<3;i++) BB(o.a+0.03, o.b-0.03, o.head-0.12-i*0.1, o.head-0.04-i*0.1, zl0+0.04+i*0.005, zl0+0.1+i*0.005, "#c8bca4");
    for(const o of FW) for(let i=0;i<3;i++) BB(xi0+0.04+i*0.005, xi0+0.1+i*0.005, o.head-0.12-i*0.1, o.head-0.04-i*0.1, o.a+0.03, o.b-0.03, "#c8bca4");
    // the chandelier: rings of wire about a stem, bulbs on them; its lamp
    { const cx=-37.0, cy=y+4.0, cz=-3708.6;
      tubeE(V3(cx, LCE, cz), V3(cx, cy+0.5, cz), 0.012, "#2a2624");
      for(const [r, rx, rz] of [[0.75, 0, 0],[0.7, 1.2, 0],[0.7, 0, 1.2],[0.55, 0.6, 0.6]]) ent(new T.TorusGeometry(r, 0.012, 6, 36), cx, cy, cz, "#2a2624", rx, 0, rz);
      for(let i=0;i<8;i++){ const a=i*Math.PI/4; push("ec_glow", new T.SphereGeometry(0.05, 10, 8), cx+Math.cos(a)*0.62, cy-0.05, cz+Math.sin(a)*0.62, 0, "#ffffff"); }
      LAMPS.push({x:cx, y:cy-0.2, z:cz, color:0xffcf98, intensity:0.95, dist:13, decay:1.4, indoor:true, vol:[xi0, xi1, zl0, zl1, y-0.2, LCE]});
      HOTELB.lobVol=[xi0, xi1, zl0, zl1, y-0.2, LCE]; }
    // by the fire: two light blue chairs with brown seats, the striped table, the sofa behind, a glass table on a gold base
    { const chair=(x, z, yw)=>{ const fx=-Math.sin(yw), fz=-Math.cos(yw);
        RB(0.78, 0.36, 0.76, x, y+0.18, z, "#8aaec4", yw, 0.05); RB(0.66, 0.12, 0.6, x+fx*0.04, y+0.42, z+fz*0.04, "#6a4a32", yw, 0.04);
        RB(0.78, 0.52, 0.16, x-fx*0.3, y+0.62, z-fz*0.3, "#8aaec4", yw, 0.05);
        for(const s of [-1, 1]){ const c2=Math.cos(yw), s2=Math.sin(yw); RB(0.12, 0.26, 0.7, x+s*0.33*c2, y+0.5, z-s*0.33*s2, "#8aaec4", yw, 0.04); }
        addCol(x-0.4, x+0.4, z-0.4, z+0.4, y-0.05, y+0.6); addSeat(x+fx*0.05, z+fz*0.05, y, yw, "A CHAIR BY THE FIRE"); };
      chair(-38.5, -3710.9, 0.25); chair(-35.5, -3710.9, -0.25);
      for(let i=0;i<5;i++) B(1.1, 0.04, 0.12, -37.0, y+0.44, -3712.05+i*0.12, i%2 ? "#d0c4a8" : "#5a3e2a");   // (round 67: the slats over the table, two had run off its back)
      B(1.12, 0.3, 0.62, -37.0, y+0.27, -3711.81, "#4a3626"); for(const a of [-0.5, 0.5]) for(const b of [-0.24, 0.24]) B(0.06, 0.13, 0.06, -37.0+a, y+0.075, -3711.81+b, "#3a2a1e");   /* (round 67: its legs; the box stood 10 cm over the rug) */
      addCol(-37.56, -36.44, -3712.12, -3711.5, y-0.05, y+0.46);
      { const x=-37.0, z=-3708.7, yw=Math.PI*0.0; RB(2.1, 0.42, 0.86, x, y+0.21, z, "#5a6878", 0, 0.06); RB(2.1, 0.5, 0.2, x, y+0.66, z+0.33, "#5a6878", 0, 0.06);
        for(const s of [-1, 1]) RB(0.18, 0.24, 0.8, x+s*0.96, y+0.53, z, "#5a6878", 0, 0.05);
        addCol(x-1.05, x+1.05, z-0.43, z+0.43, y-0.05, y+0.6); for(const o of [-0.5, 0.5]) addSeat(x+o, z-0.05, y, yw, "THE SOFA BY THE FIRE"); }
      C(0.3, 0.012, -39.4, y+0.55, -3709.2, "#9ab0b8", 24); C(0.025, 0.52, -39.4, y+0.28, -3709.2, "#b8944a", 8); C(0.18, 0.02, -39.4, y+0.01, -3709.2, "#b8944a", 16); addCol(-39.7, -39.1, -3709.5, -3708.9, y-0.05, y+0.56); }
    // the front desk at the south end: its counter, the computers, the key encoder; the name on the wall behind; the coffee and the brochure rack
    { const dz=-3694.0, dx0=-39.4, dx1=-35.2;
      B(dx1-dx0, 0.04, 0.4, (dx0+dx1)/2, y+0.76, dz+0.45, "#4a3626");
      for(const x of [-38.4, -36.4]){ B(0.5, 0.32, 0.03, x, y+1.25, dz+0.3, "#1a1c1e"); B(0.46, 0.28, 0.006, x, y+1.25, dz+0.282, "#1e3a5a"); B(0.06, 0.2, 0.06, x, y+0.88, dz+0.34, "#1a1c1e"); }
      B(0.16, 0.08, 0.2, -37.4, y+0.82, dz+0.4, "#2a2c2e");
      addCol(dx0, dx1, dz-0.32, dz+0.68, y-0.05, y+1.1);
      sign(3.2, 0.5, (c, Wd, Hh)=>{ c.fillStyle="#2e2018"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#e0c48a"; fitText(c, NAME, Wd*0.8, Hh*0.5, Wd/2, Hh/2, "700", "Georgia, serif"); }, -37.0, y+2.95, zl1-0.05, Math.PI, true, 640);
      B(3.36, 0.6, 0.04, -37.0, y+2.95, zl1-0.026, "#3a2a1e");
      B(1.2, 0.9, 0.55, -34.0, y+0.45, -3697.5, "#4a3626"); B(1.22, 0.04, 0.57, -34.0, y+0.92, -3697.5, "#b4ac9e"); addCol(-34.6, -33.3, -3697.8, -3697.2, y-0.05, y+0.95);
      C(0.14, 0.5, -34.3, y+1.19, -3697.5, "#a8b8b8", 14); C(0.12, 0.3, -33.8, y+1.09, -3697.5, "#2a2c2e", 14);
      B(0.5, 1.4, 0.3, -40.4, y+0.7, -3696.0, "#3a2a1e"); for(let r=0;r<4;r++) for(let i=0;i<3;i++) B(0.012, 0.22, 0.09, -40.24, y+0.4+r*0.28, -3696.1+i*0.1, ["#2a5a8a","#c86a2a","#3a7a3a"][(r+i)%3]);
      addCol(-40.7, -40.1, -3696.2, -3695.8, y-0.05, y+1.4);
      // the luggage cart by the doors
      { const lx=-39.75, lz=-3705.0; B(1.1, 0.05, 0.6, lx, y+0.25, lz, "#6a1a1a"); for(const s of [-1, 1]){ tubeE(V3(lx+s*0.5, y+0.27, lz), V3(lx+s*0.5, y+1.9, lz), 0.02, "#c8a048"); }
        tubeE(V3(lx-0.5, y+1.9, lz), V3(lx+0.5, y+1.9, lz), 0.02, "#c8a048"); tubeE(V3(lx-0.5, y+1.6, lz), V3(lx+0.5, y+1.6, lz), 0.012, "#c8a048");
        for(const [a, b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ C(0.05, 0.03, lx+a*0.48, y+0.05, lz+b*0.25, "#1d1d1e", 10, 0, 0, Math.PI/2);
          B(0.05, 0.15, 0.04, lx+a*0.48, y+0.155, lz+b*0.25, "#8a8e90"); }   // (round 67: each caster's fork up to the deck)
        addCol(lx-0.56, lx+0.56, lz-0.32, lz+0.32, y-0.05, y+1.9); } }
    addZone(xi0, xi1, zl0, zl1, y-0.3, LCE, NAME+" · THE LOBBY", true);
    addZone(x1-WT, X0, LINK.z0+WT, LINK.z1-WT, y-0.3, y+CH, NAME+" · THE LOBBY", true);
    addFlat(xi0, xi1, zl0, zl1, y); addFlat(x1-WT, X0, LINK.z0+WT, LINK.z1-WT, y);
    // the front doors: a pair of glass doors, both swinging in
    makeDoor(XF(x0+WT/2, ENT.a+0.0, -Math.PI/2), 0, y+0.006, 0, "THE FRONT DOORS", true, 0, "store");
    makeDoor(XF(x0+WT/2, ENT.b-0.0, Math.PI/2), 0, y+0.006, 0, "THE FRONT DOORS", false, 0, "store"); }
  // (round 59: the lobby's and the link's windows were listed after the trim was laid, so they stood open to the weather; glaze them)
  for(const o of winOps.slice(winDone)) trimWin(o);

  /* ---- the porte-cochère: four columns, a beam round, a hip roof; lights under it, the clearance, the name ---- */
  { const px0=-51.6, px1=-41.4, pz0=-3708.6, pz1=-3694.6, y=WK, BT=y+4.0, EV=y+4.5;
    for(const x of [-51.0, -42.0]) for(const z of [-3708.0, -3695.2]){ const g=x<-45 ? LOT : WK;
      bx("brick", 0.8, 0.9, 0.8, x, g+0.45-0.05, z, 0.83, 0, HBRICK); B(0.86, 0.06, 0.86, x, g+0.88, z, SILLC);
      C(0.2, BT-g-0.94, x, (g+0.91+BT)/2, z, "#cfc6b0", 16); B(0.5, 0.12, 0.5, x, BT-0.06, z, "#cfc6b0"); addCol(x-0.4, x+0.4, z-0.4, z+0.4, g-0.5, BT); }
    for(const [xa, xb, za, zb, d] of [[px0+0.3, px1-0.3, pz0+0.3, pz0+0.9, 0.002],[px0+0.3, px1-0.3, pz1-0.9, pz1-0.3, 0.002],[px0+0.3, px0+0.9, pz0+0.3, pz1-0.3, 0],[px1-0.9, px1-0.3, pz0+0.3, pz1-0.3, 0]])
      bx("paintm", xb-xa, 0.5+d, zb-za, (xa+xb)/2, BT+0.25, (za+zb)/2, 0.5, 0, "#cfc6b0");
    /* (round 67) the ceiling under it: by day it was lit only from below, by the hemisphere's green off the grass, a flat olive.
       Its own plaster with a warm glow of its own, as the cans and the pale walk light a real one, gone by dark, when the
       lamps under it light it as they did (updateHotel); and the cans are lit day and night, the indoor kind */
    bucketOf("pc_soffit", ()=>new T.MeshStandardMaterial({map:TEX.drywall, roughness:0.88, emissive:0x40342a, emissiveIntensity:1}));
    lay("pc_soffit", [[px0+0.9, px1-0.9, pz0+0.9, pz1-0.9]], BT+0.3, "#d4c4b0", 0.5, true);
    bx("concrete", px1-px0-1.8, 0.2, pz1-pz0-1.8, (px0+px1)/2, BT+0.42, (pz0+pz1)/2, 0.5, 0, "#8a867e");
    const OH=0.3, EX0=px0-OH, EX1=px1+OH, EZ0=pz0-OH, EZ1=pz1+OH, hw=(EX1-EX0)/2, RS=hw*4/12, YE=EV+0.05, YR=YE+RS, XC=(px0+px1)/2;
    const face=(pts)=>push("shingle", new FaceGeo().slab(pts.map(p=>V3(p[0], p[1], p[2])), 0.16, 0.5).geo(), 0, 0, 0, 0, "#6a6e70");
    face([[EX0, YE, EZ0],[EX0, YE, EZ1],[XC, YR, EZ1-hw],[XC, YR, EZ0+hw]]); face([[EX1, YE, EZ1],[EX1, YE, EZ0],[XC, YR, EZ0+hw],[XC, YR, EZ1-hw]]);
    face([[EX0, YE, EZ0],[XC, YR, EZ0+hw],[EX1, YE, EZ0]]); face([[EX1, YE, EZ1],[XC, YR, EZ1-hw],[EX0, YE, EZ1]]);
    for(const [xa, xb, za, zb, d] of [[EX0-0.03, EX0+0.03, EZ0-0.03, EZ1+0.03, 0],[EX1-0.03, EX1+0.03, EZ0-0.03, EZ1+0.03, 0],[EX0-0.03, EX1+0.03, EZ0-0.03, EZ0+0.03, 0.002],[EX0-0.03, EX1+0.03, EZ1-0.03, EZ1+0.03, 0.002]])
      bx("paintm", xb-xa, 0.24+d, zb-za, (xa+xb)/2, YE+0.0, (za+zb)/2, 0.5, 0, TRIMC);
    bx("paintm", EX1-EX0-0.1, 0.05, EZ1-EZ0-0.1, XC, EV-0.03, (EZ0+EZ1)/2, 0.5, 0, "#c8bea6");
    addRoof(px0, px1, pz0, pz1, BT);
    for(const [lx, lz] of [[-48.4, -3704.4],[-44.6, -3704.4],[-48.4, -3698.8],[-44.6, -3698.8]]){ push("ec_glow", new T.CylinderGeometry(0.12, 0.12, 0.03, 14), lx, BT+0.28, lz, 0, "#ffffff");
      LAMPS.push({x:lx, y:BT, z:lz, color:0xffe4bc, intensity:0.9, dist:10, decay:1.4}); }
    for(const [zf, ry] of [[pz0+0.29, Math.PI],[pz1-0.29, 0]]) sign(2.6, 0.32, (c, Wd, Hh)=>{ c.fillStyle="#1d2a3a"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#d8d0c0"; fitText(c, "CLEARANCE 12 FT 6 IN", Wd*0.8, Hh*0.55, Wd/2, Hh/2, "800"); },
      (px0+px1)/2, BT+0.18, zf+(ry ? -0.02 : 0.02), ry, false);
    sign(6.0, 0.42, (c, Wd, Hh)=>{ c.fillStyle="#cfc6b0"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#3a2a1e"; fitText(c, NAME, Wd*0.8, Hh*0.6, Wd/2, Hh/2, "700", "Georgia, serif"); }, px0+0.28, BT+0.25, (pz0+pz1)/2, -Math.PI/2, false, 1200); }

  /* ---- the signs: the monument at the way in, the pylon for the interstate ---- */
  { const x=-72.6, z=-3624.0, g=Terrain.groundAt(x, z);
    bx("brick", 3.6, 1.6, 0.6, x, g+0.7, z, 0.83, 0, HBRICK); B(3.8, 0.1, 0.7, x, g+1.55, z, SILLC); addCol(x-1.8, x+1.8, z-0.3, z+0.3, g-0.5, g+1.6);
    for(const [s, ry] of [[1, 0],[-1, Math.PI]]) sign(3.0, 1.0, (c, Wd, Hh)=>{ c.fillStyle="#1d2a3a"; c.fillRect(0, 0, Wd, Hh); c.strokeStyle="#c8b890"; c.lineWidth=Hh*0.04; c.strokeRect(Hh*0.06, Hh*0.06, Wd-Hh*0.12, Hh-Hh*0.12);
        c.fillStyle="#d8c8a0"; fitText(c, NAME, Wd*0.78, Hh*0.3, Wd/2, Hh*0.4, "700", "Georgia, serif"); c.fillStyle="#b8c4d0"; fitText(c, "EXTENDED STAY · POOL · BREAKFAST", Wd*0.74, Hh*0.14, Wd/2, Hh*0.7, "700"); },
      x, g+0.8, z+s*0.312, ry, false, 600);
    if(typeof FOREST!=="undefined") for(const dx of [-2.4, 2.4]) FOREST.plant("shrub", x+dx, z, {scale:0.7, solid:false}); }
  { const x=-80.0, z=-3700.0, g=Terrain.groundAt(x, z), H2=9.0, Wd=4.4, Hh=2.4;
    bx("concrete", 1.0, 0.8, 5.6, x, g+0.2, z, 0.5, 0, "#9e9a90");
    for(const s of [-1, 1]){ B(0.3, H2, 0.3, x, g+H2/2, z+s*(Wd/2+0.25), "#3a3c3e"); addCol(x-0.2, x+0.2, z+s*(Wd/2+0.25)-0.2, z+s*(Wd/2+0.25)+0.2, g-0.5, g+H2); }
    B(0.5, Hh+0.2, Wd+0.2, x, g+H2-Hh/2-0.4, z, "#2a2c2e");
    for(const [s, ry] of [[-1, -Math.PI/2],[1, Math.PI/2]]) sign(Wd, Hh, (c, W2, H3)=>{ c.fillStyle="#1d2a3a"; c.fillRect(0, 0, W2, H3); c.fillStyle="#7a1a1a"; c.fillRect(0, H3*0.66, W2, H3*0.34);
        c.fillStyle="#d8c8a0"; fitText(c, "ELK CREEK", W2*0.8, H3*0.28, W2/2, H3*0.22, "700", "Georgia, serif"); fitText(c, "SUITES", W2*0.6, H3*0.2, W2/2, H3*0.48, "700", "Georgia, serif");
        c.fillStyle="#d8d0c0"; fitText(c, "EXTENDED STAY", W2*0.7, H3*0.18, W2/2, H3*0.83, "800"); }, x+s*0.262, g+H2-Hh/2-0.4, z, ry, true, 880); }

  /* ---- the flagpole by the way in ---- */
  { const fx=(ISX0+ISX1)/2, fz=-3720.0, g=LOT, H2=10.5;
    bx("concrete", 1.0, 0.36, 1.0, fx, g+0.12, fz, 0.5, 0, "#a6a298"); ent(new T.CylinderGeometry(0.045, 0.075, H2, 14), fx, g+0.3+H2/2, fz, "#b8bcbc");
    ent(new T.SphereGeometry(0.09, 12, 8), fx, g+0.36+H2, fz, "#c8a040"); addCol(fx-0.5, fx+0.5, fz-0.5, fz+0.5, g-0.5, g+H2);
    const ft=signTex(380, 200, (c, W2, H3)=>{ for(let k=0;k<13;k++){ c.fillStyle=k%2 ? "#d8d0c0" : "#a8202a"; c.fillRect(0, k*H3/13, W2, H3/13+1); }
      c.fillStyle="#1d2a5a"; c.fillRect(0, 0, W2*0.4, H3*7/13); c.fillStyle="#d8d0c0";
      for(let r=0;r<9;r++) for(let q=0;q<(r%2 ? 5 : 6);q++){ c.beginPath(); c.arc(W2*(0.033+q*0.066+(r%2)*0.033), H3*(0.03+r*0.052), 2.6, 0, Math.PI*2); c.fill(); } });
    const fg=new T.PlaneGeometry(1.9, 1.0, 16, 1), P=fg.attributes.position;
    for(let i=0;i<P.count;i++){ const u=(P.getX(i)+0.95)/1.9; P.setZ(i, Math.sin(u*7.5)*0.09*u); P.setY(i, P.getY(i)-u*u*0.14); }
    fg.computeVertexNormals();
    const fm=new T.Mesh(fg, new T.MeshStandardMaterial({map:ft, roughness:0.8, side:T.DoubleSide})); fm.position.set(fx+1.0, g+0.3+H2-0.6, fz); fm.rotation.y=-0.3;
    fm.castShadow=true; fm.matrixAutoUpdate=false; fm.updateMatrix(); scene.add(fm); }

  /* ---- the pool court: its deck, the pool let into the ground, the spa, the iron fence round it all ---- */
  const PC={x0:X1, x1:6.6, z0:-3724.0, z1:-3680.0}, PL={x0:-4, x1:4, z0:-3710, z1:-3696};
  { const y=WK;
    // the deck: a slab, its top in cells round the pool
    for(const [x0, x1, z0, z1] of plate(PC.x0-0.02, PC.x1, PC.z0, PC.z1, [[PL.x0, PL.x1, PL.z0, PL.z1]])) bx("concrete", x1-x0, y-(LOT-0.4), z1-z0, (x0+x1)/2, (y+LOT-0.4)/2, (z0+z1)/2, 0.5, 0, "#b0a898");
    addFlat(PC.x0, PC.x1, PC.z0, PC.z1, y);
    // the coping round the hole, the basin's walls and floor, the tile at the waterline; the water, the lake's own ripples drifting
    const PF=y-1.45, WY=y-0.15;
    for(const [x0, x1, z0, z1, d] of [[PL.x0-0.3, PL.x0+0.02, PL.z0-0.3, PL.z1+0.3, 0],[PL.x1-0.02, PL.x1+0.3, PL.z0-0.3, PL.z1+0.3, 0],[PL.x0+0.02, PL.x1-0.02, PL.z0-0.3, PL.z0+0.02, 0.004],[PL.x0+0.02, PL.x1-0.02, PL.z1-0.02, PL.z1+0.3, 0.004]])
      BB(x0, x1, y-0.08, y+0.03+d, z0, z1, "#c4baa4");
    for(const [x0, x1, z0, z1] of [[PL.x0, PL.x0+0.2, PL.z0, PL.z1],[PL.x1-0.2, PL.x1, PL.z0, PL.z1],[PL.x0+0.2, PL.x1-0.2, PL.z0, PL.z0+0.2],[PL.x0+0.2, PL.x1-0.2, PL.z1-0.2, PL.z1]]){
      BB(x0, x1, PF-0.2, y-0.085, z0, z1, "#54767c"); }
    BB(PL.x0+0.2, PL.x1-0.2, PF-0.2, PF, PL.z0+0.2, PL.z1-0.2, "#50727a");          // (round 67: a deeper, greyer blue than the cyan it was)
    for(const [x0, x1, z0, z1] of [[PL.x0+0.2, PL.x0+0.21, PL.z0+0.2, PL.z1-0.2],[PL.x1-0.21, PL.x1-0.2, PL.z0+0.2, PL.z1-0.2],[PL.x0+0.21, PL.x1-0.21, PL.z0+0.2, PL.z0+0.21],[PL.x0+0.21, PL.x1-0.21, PL.z1-0.21, PL.z1-0.2]])
      BB(x0, x1, WY-0.18, WY+0.06, z0, z1, "#2a4a7a");
    for(let i=0;i<3;i++) BB(-0.08, 0.08, PF-0.001, PF+0.008, PL.z0+2+i*4.5, PL.z0+5.5+i*4.5, "#2a4a7a");
    for(const x of [PL.x1-0.5, PL.x1-1.1]){ tubeE(V3(x, y-0.6, PL.z0+0.22), V3(x, y+0.8, PL.z0+0.22), 0.022, "#b8bcbc"); tubeE(V3(x, y+0.8, PL.z0+0.22), V3(x, y+0.8, PL.z0-0.2), 0.022, "#b8bcbc"); tubeE(V3(x, y+0.8, PL.z0-0.2), V3(x, y+0.03, PL.z0-0.2), 0.022, "#b8bcbc"); }
    const lakeN=(typeof LAKESIDE!=="undefined" && LAKESIDE.water) ? LAKESIDE.water.material.normalMap : null;
    let nrm=null; if(lakeN){ nrm=lakeN.clone(); nrm.needsUpdate=true; nrm.wrapS=nrm.wrapT=T.RepeatWrapping; nrm.repeat.set(2.0, 3.4); }
    const wm=envOut(new T.MeshStandardMaterial({color:0x2e6e7e, roughness:0.10, metalness:0.2, transparent:true, opacity:0.70, depthWrite:false, normalMap:nrm, normalScale:new T.Vector2(0.11, 0.11)}), 1.25);
    if(nrm) wm.onBeforeCompile=(sh)=>{ sh.uniforms.uFlow={value:HOTELB.flow};
      sh.fragmentShader=sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec4 uFlow;")
        .replace("#include <normal_fragment_maps>", `{ vec3 nA=texture2D(normalMap, vUv+uFlow.xy).xyz*2.0-1.0, nB=texture2D(normalMap, vUv*0.47+uFlow.zw).xyz*2.0-1.0;
  vec3 mapN=normalize(vec3(nA.xy+nB.xy, nA.z*nB.z)); mapN.xy*=normalScale;
  normal=perturbNormal2Arb(-vViewPosition, normal, mapN, faceDirection); }`); };
    const w=new T.Mesh(new T.PlaneGeometry(PL.x1-PL.x0-0.4, PL.z1-PL.z0-0.4), wm); w.rotation.x=-Math.PI/2; w.position.set((PL.x0+PL.x1)/2, WY, (PL.z0+PL.z1)/2); w.renderOrder=3; w.receiveShadow=true; w.name="hotel-pool"; scene.add(w); HOTELB.pool=w;
    addCol(PL.x0+0.1, PL.x1-0.1, PL.z0+0.1, PL.z1-0.1, PF-1, y+1.0);
    addVoid(PL.x0, PL.x1, PL.z0, PL.z1, PF-2, y+0.5, PF);
    LAMPS.push({x:0, y:WY-0.6, z:-3703, color:0x6ad0ff, intensity:0.9, dist:10, decay:1.4});                // (the light in the pool's wall: after dark, as the lot's are)
    addUse(PL.x1+0.5, -3703, y, "THE POOL", ()=>toast(["THE WATER IS WARMER THAN THE AIR","NO LIFEGUARD ON DUTY · SWIM AT YOUR OWN RISK","A KICKBOARD BUMPS ALONG THE DEEP END"][(Math.random()*3)|0], "#8ad8f2"), 1.6);
    // the spa, raised, round, at the north end
    { const sx=0.0, sz=-3716.5, r=1.3;
      ent(new T.CylinderGeometry(r+0.25, r+0.25, 0.5, 32), sx, y+0.25, sz, "#b8ae98"); ent(new T.CylinderGeometry(r+0.28, r+0.28, 0.06, 32), sx, y+0.53, sz, "#c4baa4");
      const sw=new T.Mesh(new T.CircleGeometry(r, 32), wm); sw.rotation.x=-Math.PI/2; sw.position.set(sx, y+0.563, sz); sw.renderOrder=3; scene.add(sw);
      addCol(sx-r-0.25, sx+r+0.25, sz-r-0.25, sz+r+0.25, y-0.5, y+0.9);
      sign(0.8, 0.4, (c, Wd, Hh)=>{ c.fillStyle="#d8d0c0"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#7a1a1a"; fitText(c, "SPA · 104°F", Wd*0.78, Hh*0.35, Wd/2, Hh*0.36, "800"); c.fillStyle="#1d1d1e"; fitText(c, "15 MINUTES AT A TIME", Wd*0.76, Hh*0.18, Wd/2, Hh*0.72, "700"); },
        PC.x0+0.02, y+1.6, sz, Math.PI/2, false); }
    // the loungers on the west deck, facing the water; the umbrella tables at the south end; the towel stand
    for(let i=0;i<6;i++){ const lz=PL.z0+0.9+i*2.2, lx=-6.4, yw=-Math.PI/2;
      B(1.9, 0.06, 0.66, lx, y+0.34, lz, "#d0c8b4"); ent(boxGeo(0.7, 0.06, 0.66), lx-0.95, y+0.6, lz, "#d0c8b4", 0, 0, -0.85);
      for(let k=0;k<5;k++) B(0.012, 0.05, 0.6, lx-0.7+k*0.4, y+0.37, lz, "#a89c86");
      for(const [a, b] of [[-0.85,-0.28],[0.85,-0.28],[-0.85,0.28],[0.85,0.28]]) B(0.04, 0.32, 0.04, lx+a, y+0.16, lz+b, "#2a2c2e");
      addCol(lx-1.0, lx+1.0, lz-0.35, lz+0.35, y-0.05, y+0.4); addSeat(lx, lz, y, yw, "A LOUNGER BY THE POOL", true); }
    for(const [tx, tz] of [[-6.4, -3687.0],[-1.0, -3686.0],[3.8, -3687.0]]){ C(0.45, 0.03, tx, y+0.73, tz, "#2a2c2e", 20); C(0.03, 0.72, tx, y+0.36, tz, "#2a2c2e", 8);
      C(0.022, 2.3, tx, y+1.15, tz, "#d0c8b4", 8); ent(new T.ConeGeometry(1.35, 0.5, 8, 1, true), tx, y+2.35, tz, "#1d2a4a"); ent(new T.ConeGeometry(1.32, 0.48, 8), tx, y+2.33, tz, "#1d2a4a");
      addCol(tx-0.45, tx+0.45, tz-0.45, tz+0.45, y-0.05, y+0.76);
      for(let i=0;i<4;i++){ const a=i*Math.PI/2+Math.PI/4, x=tx+Math.sin(a)*0.78, z=tz+Math.cos(a)*0.78, yw=a;
        RB(0.46, 0.05, 0.46, x, y+0.44, z, "#2a2c2e", yw, 0.02); RB(0.44, 0.44, 0.05, x+Math.sin(yw)*0.21, y+0.72, z+Math.cos(yw)*0.21, "#2a2c2e", yw, 0.02);
        for(const [p, q] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const c2=Math.cos(yw), s2=Math.sin(yw), lx=p*0.18, lz=q*0.18; B(0.03, 0.42, 0.03, x+lx*c2+lz*s2, y+0.21, z-lx*s2+lz*c2, "#2a2c2e"); }
        addCol(x-0.22, x+0.22, z-0.22, z+0.22, y-0.05, y+0.48); addSeat(x, z, y, yw, "A TABLE BY THE POOL"); } }
    B(0.6, 1.2, 0.4, PC.x0+0.5, y+0.6, -3683.0, "#5a3e2a"); for(let i=0;i<3;i++) B(0.5, 0.1, 0.36, PC.x0+0.5, y+0.25+i*0.36, -3683.0, ["#c8b890","#2a4a7a","#c8b890"][i]); addCol(PC.x0+0.2, PC.x0+0.8, -3683.2, -3682.8, y-0.05, y+1.2);
    sign(1.4, 0.9, (c, Wd, Hh)=>{ c.fillStyle="#d8d0c0"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#1d3a5a"; c.fillRect(0, 0, Wd, Hh*0.26); c.fillStyle="#d8d0c0"; fitText(c, "POOL RULES", Wd*0.78, Hh*0.18, Wd/2, Hh*0.13, "900");
        c.fillStyle="#1d1d1e"; ["OPEN 7 AM TO 10 PM","NO LIFEGUARD ON DUTY","NO GLASS · NO DIVING","CHILDREN WITH AN ADULT"].forEach((s, i)=>fitText(c, s, Wd*0.76, Hh*0.11, Wd/2, Hh*(0.38+i*0.15), "700")); },
      PC.x0+0.02, y+1.7, -3690.0, Math.PI/2, false);
    // the fence: iron bars between posts on a low curb, the gate's gap toward the back lot
    const fence=(ax, c, a, b, gaps)=>{ const segs=[]; let u=a; for(const [g0, g1] of gaps){ segs.push([u, g0]); u=g1; } segs.push([u, b]);
      for(const [p, q] of segs){ if(q-p<0.05) continue; const m=(p+q)/2, L=q-p, at=(al, off)=>ax==="x" ? [al, c+off] : [c+off, al];
        const [mx, mz]=at(m, 0); bx("concrete", ax==="x" ? L : 0.24, 0.3, ax==="x" ? 0.24 : L, mx, y-0.05, mz, 0.5, 0, "#a49c8c");
        for(const yy of [y+0.2, y+1.42]) B(ax==="x" ? L : 0.03, 0.03, ax==="x" ? 0.03 : L, mx, yy, mz, "#1d1f22");
        for(let t=p+0.06; t<q-0.03; t+=0.12){ const [bx2, bz2]=at(t, 0); B(0.016, 1.38, 0.016, bx2, y+0.79, bz2, "#1d1f22"); }
        for(let t=p; t<=q+0.01; t+=Math.max(1, L/Math.ceil(L/2.4))){ const [px, pz]=at(Math.min(t, q), 0); B(0.06, 1.58, 0.06, px, y+0.84, pz, "#1d1f22"); ent(new T.SphereGeometry(0.045, 8, 6), px, y+1.66, pz, "#1d1f22"); }
        if(ax==="x") addCol(p, q, c-0.1, c+0.1, y-0.5, y+1.6); else addCol(c-0.1, c+0.1, p, q, y-0.5, y+1.6); } };
    fence("x", PC.z0, PC.x0, PC.x1, []); fence("x", PC.z1, PC.x0, PC.x1, []); fence("z", PC.x1, PC.z0, PC.z1, [[-3702.6, -3701.4]]);
    addFlat(PC.x1-0.2, KX-8.8+0.01, -3702.6, -3701.4, y);
    walk(PC.x1, KX-8.8, -3702.6, -3701.4);
    for(const [lx, lz] of [[PC.x0+0.25, -3716.0],[PC.x0+0.25, -3700.0],[PC.x0+0.25, -3684.0]]){ B(0.16, 0.3, 0.1, lx, LV[0]+2.4, lz, "#2a2c2e"); push("lamplens", boxGeo(0.1, 0.2, 0.012), lx+0.08, LV[0]+2.4, lz, 0, "#ffffff");
      LAMPS.push({x:lx+0.6, y:LV[0]+2.3, z:lz, color:0xffe0b8, intensity:0.6, dist:11, decay:1.4}); }
    addZone(PC.x0, PC.x1, PC.z0, PC.z1, y-2, y+6, NAME+" · THE POOL", false); }

  /* ---- the planting along the building, the lawn trees, the woods round the clearing ---- */
  if(typeof FOREST!=="undefined"){
    for(let z=ZS0+3; z<ZS1-2; z+=3.2){ if(z>-3716.5 && z<-3686.5) continue; FOREST.plant("shrub", -32.4+hsh(z, 1)*0.6, z, {scale:0.7+hsh(z, 2)*0.3, solid:false}); }
    for(let z=ZS0+4; z<ZS1-2; z+=13){ const x=(ISX0+ISX1)/2; if(Math.abs(z+3720)<4) continue; if(POLES.some(p=>Math.abs(p[0]-x)<1 && Math.abs(p[1]-z)<4)) continue;
      FOREST.plant("lawn", x, z, {scale:0.75}); addCol(x-0.25, x+0.25, z-0.25, z+0.25, LOT-0.5, LOT+3); }
    const P=H.pad;
    for(let x=P.x0-40; x<P.x1+52; x+=5.4) for(let z=P.z0-110; z<P.z1+110; z+=5.4){
      const jx=x+(hash2(x, z)-0.5)*3.0, jz=z+(hash2(z, x)-0.5)*3.0, d=Terrain.clearDist(jx, jz);
      if(d<0.8 || d>40) continue;
      if(jx<HWY.nb+20) continue;
      const qq=hash2(jx*0.9, jz*1.1), edge=d<6;
      const ok=FOREST.plant(edge ? (qq<0.2 ? "hemlock" : "edge") : (qq<0.25 ? "hemlock" : qq<0.33 ? "pine" : "hard"), jx, jz, {scale:0.85+hash2(jx*3, jz)*0.35});
      if(ok!==false) addCol(jx-0.3, jx+0.3, jz-0.3, jz+0.3, Terrain.groundAt(jx, jz)-1, Terrain.groundAt(jx, jz)+4);
      if(edge && qq<0.5){ const sx=jx+(hash2(jz, jx)-0.5)*2, sz=jz+(hash2(jx, jz*2)-0.5)*2; if(Terrain.clearDist(sx, sz)>0.5) FOREST.plant("shrub", sx, sz, {scale:0.9+qq, solid:false}); } } }

  /* ---- round 59: the house filled out. The lobby dressed for a wet Pennsylvania day (mats, an umbrella stand, boots, a coat
     tree, plants, a game table, a tall clock, the county map, antlers over the desk); the staff's break room partitioned off the
     great room's south-west corner; a snack bar in its north-west corner and gum machines by the market; the guest laundry
     filled out; and every floor's ice and vending room given its machines' faces, the buckets, the bins and a tube that flickers ---- */
  { const y=FF, WD="#5a3e2a", DK="#2a2c2e", ZA=bz0(9)+PT/2, ZB=bz1(14)-PT/2, ZL=LB.z1-WT;
    const chairAt=(x, z, yw, label, cc)=>{ const fx=-Math.sin(yw), fz=-Math.cos(yw);                  // (a plain wooden chair facing (fx, fz))
      RB(0.44, 0.06, 0.44, x, y+0.46, z, cc||"#6a4a32", yw, 0.02); B(0.42, 0.44, 0.05, x-fx*0.2, y+0.74, z-fz*0.2, cc||"#6a4a32", yw);
      for(const [a, b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const c2=Math.cos(yw), s2=Math.sin(yw); B(0.035, 0.44, 0.035, x+(a*c2+b*s2)*0.18, y+0.22, z+(-a*s2+b*c2)*0.18, DK); }
      addCol(x-0.22, x+0.22, z-0.22, z+0.22, y-0.05, y+0.48); addSeat(x, z, y, yw, label); };
    const chairAt0=(x, z, yw, yy, label)=>{ const fx=-Math.sin(yw), fz=-Math.cos(yw), c2=Math.cos(yw), s2=Math.sin(yw);
      RB(0.46, 0.07, 0.46, x, yy+0.455, z, "#3a4a5a", yw, 0.02); RB(0.44, 0.42, 0.06, x-fx*0.2, yy+0.73, z-fz*0.2, "#3a4a5a", yw, 0.02);
      for(const [a, b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) B(0.025, 0.44, 0.025, x+(a*c2+b*s2)*0.19, yy+0.22, z+(-a*s2+b*c2)*0.19, "#8a8e90");
      addCol(x-0.23, x+0.23, z-0.23, z+0.23, yy-0.05, yy+0.49); addSeat(x, z, yy, yw, label); };
    const plant=(x, z, s)=>{ C(0.22*s, 0.42*s, x, y+0.21*s, z, "#6a4a36", 14); C(0.2*s, 0.02, x, y+0.42*s+0.01, z, "#3a2a1e", 14);
      for(let i=0;i<9;i++){ const a=i*2.4, r=0.08+0.1*hsh(i, x), px=x+Math.cos(a)*r*s, py=y+(0.62+0.5*hsh(z, i))*s, pz=z+Math.sin(a)*r*s;
        ent(new T.SphereGeometry(0.16*s, 8, 6), px, py, pz, i%2 ? "#3e5a2e" : "#4a6a34");
        tubeE(V3(x+Math.cos(a)*0.03*s, y+0.42*s, z+Math.sin(a)*0.03*s), V3(px, py, pz), 0.008*s, "#3a5a2a"); }   // (round 67: each clump on its stem from the soil)
      addCol(x-0.24*s, x+0.24*s, z-0.24*s, z+0.24*s, y-0.05, y+1.1*s); };

    // ---- the lobby ----
    // the mats inside the doors, coir in a dark border (a few millimetres up off the boards)
    BB(-39.8, -38.5, y+0.004, y+0.014, -3702.7, -3700.5, "#3a3028"); BB(-39.7, -38.6, y+0.006, y+0.018, -3702.6, -3700.6, "#7a6440");
    // the umbrella stand with two in it, the boot tray and its boots, the coat tree
    { const ux=-40.35, uz=-3703.4; C(0.14, 0.5, ux, y+0.25, uz, "#2a3a2a", 14); C(0.145, 0.02, ux, y+0.5, uz, "#b8944a", 14);
      tubeE(V3(ux-0.04, y+0.1, uz), V3(ux-0.1, y+0.92, uz-0.05), 0.012, "#1a1c1e"); tubeE(V3(ux+0.05, y+0.1, uz+0.02), V3(ux+0.09, y+0.86, uz+0.07), 0.012, "#5a1a1e");
      ent(new T.ConeGeometry(0.06, 0.42, 8), ux-0.085, y+0.66, uz-0.04, "#1d2a44", -0.06, 0, 0.07); ent(new T.ConeGeometry(0.055, 0.38, 8), ux+0.075, y+0.62, uz+0.055, "#6a1e22", 0.06, 0, -0.05);
      addCol(ux-0.16, ux+0.16, uz-0.16, uz+0.16, y-0.05, y+0.95); }
    { const tx=-40.4, tz=-3699.6; BB(tx-0.2, tx+0.2, y+0.004, y+0.03, tz-0.4, tz+0.4, "#2a2a2c");
      for(const [dz, c] of [[-0.22, "#5a3a22"],[-0.08, "#5a3a22"],[0.12, "#2a3036"],[0.26, "#2a3036"]]){ RB(0.24, 0.12, 0.1, tx+0.02, y+0.092, tz+dz, c, 0, 0.03); RB(0.1, 0.2, 0.1, tx-0.06, y+0.23, tz+dz, c, 0, 0.03); }
      addCol(tx-0.2, tx+0.2, tz-0.4, tz+0.4, y-0.05, y+0.34); }
    { const cx=-40.35, cz=-3698.55; C(0.02, 1.8, cx, y+0.92, cz, WD, 8); C(0.2, 0.03, cx, y+0.02, cz, WD, 14);
      for(let i=0;i<4;i++){ const a=i*Math.PI/2+0.4; tubeE(V3(cx, y+1.7, cz), V3(cx+Math.cos(a)*0.16, y+1.78, cz+Math.sin(a)*0.16), 0.01, "#b8944a"); }
      RB(0.4, 0.75, 0.16, cx+0.05, y+1.32, cz+0.02, "#3a4a5a", 0.4, 0.04); RB(0.3, 0.5, 0.12, cx-0.06, y+1.45, cz-0.08, "#6a2a22", -0.5, 0.04);
      addCol(cx-0.2, cx+0.2, cz-0.2, cz+0.2, y-0.05, y+1.85); }
    // the wet floor sign by the mat: a yellow A-frame
    { const sx=-39.6, sz=-3699.15; for(const s of [-1, 1]) B(0.3, 0.62, 0.016, sx, y+0.31, sz+s*0.09, "#d8b020", 0, s*0.28);
      addCol(sx-0.17, sx+0.17, sz-0.2, sz+0.2, y-0.05, y+0.62); }
    // plants in the corners
    plant(-40.25, -3713.35, 1.4); plant(-33.75, -3713.35, 1.4); plant(-33.75, -3689.8, 1.2);
    // a game table by the fire: a checkerboard, the men set out, two chairs
    { const gx=-34.5, gz=-3711.0; B(0.7, 0.04, 0.7, gx, y+0.74, gz, WD); C(0.05, 0.7, gx, y+0.37, gz, DK, 8); C(0.26, 0.03, gx, y+0.015, gz, DK, 14);
      for(let i=0;i<8;i++) for(let j=0;j<8;j++) if((i+j)%2) BB(gx-0.24+i*0.06, gx-0.24+(i+1)*0.06, y+0.76, y+0.766, gz-0.24+j*0.06, gz-0.24+(j+1)*0.06, "#2a1e18");
      BB(gx-0.25, gx+0.25, y+0.757, y+0.762, gz-0.25, gz+0.25, "#c8b890");
      for(let k=0;k<14;k++){ const i=k%4*2+(Math.floor(k/4)%2), j=Math.floor(k/4); if(j>3) continue; const red=k<8;
        C(0.022, 0.012, gx-0.24+(red ? i : 7-i)*0.06+0.03, y+0.773, gz-0.24+(red ? j : 7-j)*0.06+0.03, red ? "#8a1a1a" : "#1a1a1a", 10); }
      addCol(gx-0.36, gx+0.36, gz-0.36, gz+0.36, y-0.05, y+0.78);
      chairAt(gx, gz-0.66, Math.PI, "A CHAIR AT THE GAME TABLE"); chairAt(gx, gz+0.66, 0, "A CHAIR AT THE GAME TABLE"); }
    // the tall clock against the east wall, north of the way through
    { const kx=-33.57, kz=-3707.7; B(0.5, 2.1, 0.4, kx, y+1.05, kz, "#4a2e1e"); B(0.54, 0.1, 0.44, kx, y+2.13, kz, "#3a2418");
      B(0.012, 0.9, 0.3, kx-0.206, y+0.95, kz, "#2a1a12"); C(0.13, 0.012, kx-0.21, y+0.75, kz, "#b8944a", 16, 0, 0, Math.PI/2);
      sign(0.34, 0.34, (c, Wd, Hh)=>{ c.fillStyle="#d8ccb0"; c.beginPath(); c.arc(Wd/2, Hh/2, Wd*0.46, 0, 7); c.fill(); c.strokeStyle="#2a1a12"; c.lineWidth=Wd*0.02;
          for(let i=0;i<12;i++){ const a=i*Math.PI/6; c.beginPath(); c.moveTo(Wd/2+Math.cos(a)*Wd*0.36, Hh/2+Math.sin(a)*Hh*0.36); c.lineTo(Wd/2+Math.cos(a)*Wd*0.42, Hh/2+Math.sin(a)*Hh*0.42); c.stroke(); }
          c.lineWidth=Wd*0.03; c.beginPath(); c.moveTo(Wd/2, Hh/2); c.lineTo(Wd/2+Wd*0.2, Hh/2-Hh*0.1); c.moveTo(Wd/2, Hh/2); c.lineTo(Wd/2-Wd*0.04, Hh/2-Hh*0.3); c.stroke(); },
        kx-0.215, y+1.72, kz, -Math.PI/2, false, 160);
      addCol(kx-0.25, kx+0.23, kz-0.22, kz+0.22, y-0.05, y+2.18); }
    // the county map over the game table, framed
    sign(1.7, 1.15, (c, Wd, Hh)=>{ c.fillStyle="#d2c6a4"; c.fillRect(0, 0, Wd, Hh);
        c.fillStyle="#9ab0a0"; c.beginPath(); c.moveTo(0, 0); c.lineTo(Wd, 0); c.lineTo(Wd, Hh*0.12); c.bezierCurveTo(Wd*0.6, Hh*0.2, Wd*0.3, Hh*0.08, 0, Hh*0.16); c.fill();
        c.strokeStyle="#7a5a3a"; c.lineWidth=3; c.beginPath(); c.moveTo(Wd*0.52, Hh*0.18); c.lineTo(Wd*0.5, Hh*0.5); c.lineTo(Wd*0.55, Hh*0.92); c.stroke();
        c.strokeStyle="#8a4a3a"; c.lineWidth=2; c.beginPath(); c.moveTo(Wd*0.15, Hh*0.55); c.lineTo(Wd*0.88, Hh*0.58); c.stroke();
        c.setLineDash([6, 5]); c.strokeStyle="#6a6a5a"; c.lineWidth=1.5; c.strokeRect(Wd*0.12, Hh*0.3, Wd*0.76, Hh*0.58); c.setLineDash([]);
        c.fillStyle="#6a8aa0"; c.beginPath(); c.ellipse(Wd*0.68, Hh*0.66, Wd*0.06, Hh*0.04, 0.3, 0, 7); c.fill();
        c.fillStyle="#3a2a1e"; fitText(c, "CRAWFORD & ERIE COUNTIES", Wd*0.80, Hh*0.08, Wd/2, Hh*0.27, "700", "Georgia, serif");
        c.fillStyle="#8a2a1e"; c.beginPath(); c.arc(Wd*0.5, Hh*0.42, Wd*0.012, 0, 7); c.fill(); c.fillStyle="#3a2a1e"; fitText(c, "YOU ARE HERE", Wd*0.25, Hh*0.05, Wd*0.62, Hh*0.42, "700");
        c.strokeStyle="#4a2e1e"; c.lineWidth=Wd*0.03; c.strokeRect(0, 0, Wd, Hh); }, -33.33, y+1.75, -3711.0, -Math.PI/2, false, 680);
    // the desk: a bell, a bowl of apples, a lamp with a green shade, the cards in their holder, a cup of pens
    { const dy=y+1.1; C(0.04, 0.012, -38.9, dy+0.012, -3694.15, "#b8944a", 14); ent(new T.SphereGeometry(0.035, 12, 8, 0, 6.3, 0, 1.6), -38.9, dy+0.018, -3694.15, "#c8a048");
      C(0.13, 0.05, -35.8, dy+0.031, -3694.1, "#5a4a3a", 16); for(let i=0;i<5;i++) ent(new T.SphereGeometry(0.04, 10, 8), -35.8+Math.cos(i*1.3)*0.06, dy+0.08+0.02*(i%2), -3694.1+Math.sin(i*1.3)*0.06, i%3 ? "#9a1e1a" : "#7a8a2a");
      C(0.06, 0.02, -37.9, dy+0.016, -3693.9, "#b8944a", 12); C(0.012, 0.32, -37.9, dy+0.18, -3693.9, "#b8944a", 8); BB(-38.08, -37.72, dy+0.3, dy+0.36, -3693.98, -3693.82, "#1e5a3a");
      BB(-36.95, -36.75, dy+0.006, dy+0.1, -3694.2, -3694.1, "#3a2a1e"); C(0.035, 0.1, -36.45, dy+0.056, -3694.05, "#2a2c2e", 10);
      for(let i=0;i<3;i++) tubeE(V3(-36.45+i*0.012, dy+0.08, -3694.05), V3(-36.46+i*0.02, dy+0.17, -3694.04+i*0.01), 0.004, ["#1d3a8a","#1a1a1a","#8a1a1a"][i]);
      LAMPS.push({x:-37.9, y:dy+0.3, z:-3693.9, color:0xffd8a0, intensity:0.25, dist:3, decay:1.6, indoor:true}); }

    // ---- the break room, behind a partition in the great room's south-west corner ----
    { const PX=-27.0, PZ=-3694.2, DA=-3692.9, DB=-3691.9, WC="#c4b8a2", zE=ZB;
      BB(XI0-0.02, PX, y, y+CH+0.02, PZ-0.05, PZ+0.05, WC); addCol(XI0, PX, PZ-0.05, PZ+0.05, y-0.05, y+CH);
      BB(PX-0.05, PX+0.05, y, y+CH+0.02, PZ-0.03, DA, WC); BB(PX-0.05, PX+0.05, y, y+CH+0.02, DB, zE+0.02, WC); BB(PX-0.05, PX+0.05, y+2.12, y+CH+0.02, DA-0.01, DB+0.01, WC);
      addCol(PX-0.05, PX+0.05, PZ, DA, y-0.05, y+CH); addCol(PX-0.05, PX+0.05, DB, zE, y-0.05, y+CH);
      // (the casing round the door, proud of both faces; a baseboard either side)
      BB(PX-0.065, PX+0.065, y, y+2.14, DA-0.06, DA-0.004, "#8a7058"); BB(PX-0.065, PX+0.065, y, y+2.14, DB+0.004, DB+0.06, "#8a7058");
      BB(PX-0.065, PX+0.065, y+2.10, y+2.2, DA-0.06, DB+0.06, "#8a7058");
      makeDoor(XF(PX, DA+0.02, -Math.PI/2), 0, y+0.006, 0, "THE BREAK ROOM", false, 0, "vision", 0x8a7058);
      sign(0.5, 0.18, (c, Wd, Hh)=>{ c.fillStyle="#3a2a1e"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#d8c8a0"; fitText(c, "STAFF ONLY", Wd*0.8, Hh*0.55, Wd/2, Hh/2, "800"); }, PX+0.062, y+1.6, DA-0.4, Math.PI/2, false);
      // the fridge in the corner, the counter down the west wall: the sink, the coffee maker, the microwave; the cupboards over it
      RB(0.66, 1.74, 0.66, XI0+0.36, y+0.87, PZ+0.4, "#9aa0a0", 0, 0.03); B(0.02, 0.5, 0.03, XI0+0.7, y+1.25, PZ+0.62, "#5a5e60");
      addCol(XI0, XI0+0.7, PZ+0.05, PZ+0.74, y-0.05, y+1.76);
      { const z0=-3693.35, z1=-3691.45; B(0.6, 0.86, z1-z0, XI0+0.32, y+0.43, (z0+z1)/2, "#6a5038"); B(0.64, 0.04, z1-z0+0.02, XI0+0.33, y+0.88, (z0+z1)/2, "#8a8478");
        for(let i=0;i<3;i++) B(0.012, 0.74, (z1-z0)/3-0.04, XI0+0.627, y+0.44, z0+(i+0.5)*(z1-z0)/3, "#7a5e44");
        BB(XI0+0.12, XI0+0.5, y+0.84, y+0.905, -3692.95, -3692.45, "#6a6e70"); tubeE(V3(XI0+0.08, y+0.9, -3692.7), V3(XI0+0.08, y+1.15, -3692.7), 0.012, "#a8b0b4"); tubeE(V3(XI0+0.08, y+1.15, -3692.7), V3(XI0+0.26, y+1.12, -3692.7), 0.01, "#a8b0b4");
        RB(0.26, 0.34, 0.2, XI0+0.22, y+1.075, -3692.0, "#1a1c1e", 0, 0.02); C(0.06, 0.1, XI0+0.28, y+0.96, -3692.0, "#3a2a20", 12);
        RB(0.38, 0.24, 0.46, XI0+0.25, y+1.025, -3691.7, "#2a2c2e", 0, 0.02); BB(XI0+0.442, XI0+0.448, y+0.94, y+1.11, -3691.88, -3691.58, "#1a2a2a");
        B(0.34, 0.66, z1-z0, XI0+0.19, y+1.88, (z0+z1)/2, "#6a5038"); for(let i=0;i<3;i++) B(0.012, 0.6, (z1-z0)/3-0.04, XI0+0.367, y+1.88, z0+(i+0.5)*(z1-z0)/3, "#7a5e44");
        addCol(XI0, XI0+0.66, z0, z1, y-0.05, y+0.92); }
      // the lockers along the north partition, a name on each
      for(let i=0;i<5;i++){ const lx=-28.85+i*0.36; B(0.34, 1.8, 0.44, lx, y+0.92, PZ+0.28, ["#4a5a6a","#4a5a6a","#5a6a5a","#4a5a6a","#5a6a5a"][i]);
        for(let k=0;k<4;k++) B(0.2, 0.012, 0.006, lx, y+1.6+k*0.03, PZ+0.504, "#2a3036"); B(0.03, 0.08, 0.02, lx+0.12, y+1.0, PZ+0.508, "#a8aaa8"); }
      B(1.82, 0.08, 0.46, -28.13, y+0.04, PZ+0.28, "#2a2c2e"); addCol(-29.03, -27.05, PZ+0.05, PZ+0.51, y-0.05, y+1.84);
      // the table and three chairs, the time clock and its cards by the door, the board, the hooks with the coats, the clock
      { const tx=-28.15, tz=-3690.35; C(0.42, 0.03, tx, y+0.74, tz, "#8a7a62", 20); C(0.04, 0.72, tx, y+0.37, tz, DK, 8); C(0.22, 0.02, tx, y+0.01, tz, DK, 14); addCol(tx-0.42, tx+0.42, tz-0.42, tz+0.42, y-0.05, y+0.76);
        C(0.045, 0.1, tx-0.12, y+0.805, tz+0.05, "#d8c8a0", 12); C(0.045, 0.1, tx+0.15, y+0.805, tz-0.1, "#5a7a9a", 12); BB(tx-0.05, tx+0.2, y+0.758, y+0.766, tz+0.08, tz+0.26, "#c8c0a8");
        for(const [dx, dz] of [[-0.66, 0],[0.62, 0],[0, 0.66]]) chairAt(tx+dx, tz+dz, Math.atan2(dx, dz), "A CHAIR IN THE BREAK ROOM", "#5a6a7a"); }
      B(0.22, 0.3, 0.12, PX-0.11, y+1.45, -3693.4, "#8a8478"); B(0.006, 0.08, 0.1, PX-0.172, y+1.5, -3693.4, "#1a2a1a");
      B(0.05, 0.5, 0.36, PX-0.08, y+1.4, -3693.85, "#7a6a54"); for(let i=0;i<6;i++) B(0.012, 0.12, 0.07, PX-0.106, y+1.25+(i%3)*0.13, -3693.95+Math.floor(i/3)*0.17, "#c8b890");
      sign(0.9, 0.62, (c, Wd, Hh)=>{ c.fillStyle="#a8885a"; c.fillRect(0, 0, Wd, Hh); c.strokeStyle="#4a2e1e"; c.lineWidth=Wd*0.04; c.strokeRect(0, 0, Wd, Hh);
          const notes=[["SCHEDULE", "#d8d0b0", 0.12, 0.12, 0.38, 0.5],["SAFETY FIRST", "#d8c070", 0.55, 0.12, 0.33, 0.3],["BIRTHDAY CAKE FRIDAY", "#c8a8b0", 0.52, 0.52, 0.38, 0.34],["UNION NOTICE", "#b8c8d0", 0.12, 0.68, 0.34, 0.2]];
          for(const [t, col, x, y2, w, h] of notes){ c.fillStyle=col; c.fillRect(Wd*x, Hh*y2, Wd*w, Hh*h); c.fillStyle="#2a2a2a"; fitText(c, t, Wd*w*0.8, Hh*h*0.25, Wd*(x+w/2), Hh*(y2+h*0.22), "700");
            for(let k=1;k<4;k++) if(h>0.25) c.fillRect(Wd*(x+w*0.12), Hh*(y2+h*(0.32+k*0.15)), Wd*w*0.7, 2); } }, PX-0.058, y+1.55, -3690.45, -Math.PI/2, false, 360);
      for(let i=0;i<3;i++){ const hx=-29.3+i*0.35; B(0.03, 0.03, 0.06, hx, y+1.65, zE-0.05, "#b8944a"); RB(0.32, 0.8, 0.12, hx, y+1.25, zE-0.12, ["#2a3a5a","#5a4a3a","#6a2a2a"][i], 0, 0.04); }
      addCol(-29.5, -28.45, zE-0.2, zE, y+0.8, y+1.7);
      sign(0.3, 0.3, (c, Wd, Hh)=>{ c.fillStyle="#d8d0c0"; c.beginPath(); c.arc(Wd/2, Hh/2, Wd*0.46, 0, 7); c.fill(); c.strokeStyle="#1a1a1a"; c.lineWidth=Wd*0.04; c.stroke();
          c.lineWidth=Wd*0.03; c.beginPath(); c.moveTo(Wd/2, Hh/2); c.lineTo(Wd*0.5, Hh*0.2); c.moveTo(Wd/2, Hh/2); c.lineTo(Wd*0.7, Hh*0.55); c.stroke(); }, -28.1, y+2.25, zE-0.02, Math.PI, false, 128);
      push("tube", boxGeo(0.3, 0.05, 1.2), -28.35, y+CH-0.045, -3691.6, 0, "#ffffff");
      LAMPS.push({x:-28.35, y:y+CH-0.3, z:-3691.6, color:0xf4f2ea, intensity:0.6, dist:8, decay:1.5, indoor:true, vol:[XI0, PX, PZ, zE, y-0.2, y+CH]});
      addZone(XI0, PX-0.05, PZ+0.05, zE, y-0.3, y+CH, NAME+" · THE BREAK ROOM", true); }

    // ---- the snack bar in the great room's north-west corner: coffee, popcorn, a cooler, the microwave; gum by the market ----
    { const z0=ZA, sx0=-28.94, sx1=-27.45;
      B(sx1-sx0, 0.9, 0.6, (sx0+sx1)/2, y+0.45, z0+0.32, "#4a3626"); B(sx1-sx0+0.04, 0.04, 0.64, (sx0+sx1)/2, y+0.92, z0+0.33, "#b4ac9e");
      for(let i=0;i<2;i++) BB(sx0+0.06+i*(sx1-sx0)/2, sx0-0.06+(i+1)*(sx1-sx0)/2, y+0.1, y+0.86, z0+0.625, z0+0.635, "#5a4030");
      addCol(sx0, sx1, z0, z0+0.66, y-0.05, y+0.95);
      for(const dx of [0.22, 0.55]){ C(0.12, 0.4, sx0+dx, y+1.142, z0+0.3, "#a8b0b4", 16); C(0.13, 0.03, sx0+dx, y+1.357, z0+0.3, "#2a2c2e", 16); B(0.04, 0.05, 0.06, sx0+dx, y+1.02, z0+0.44, "#1a1a1a"); }
      for(let i=0;i<5;i++) C(0.04, 0.018, sx0+0.84, y+0.951+i*0.018, z0+0.25, "#d8ccb0", 12);
      // the popcorn machine: a red cabinet with glass, the kettle, the corn
      { const px=sx1-0.27, pz=z0+0.3; B(0.5, 0.08, 0.4, px, y+0.98, pz, "#9a1a1a"); B(0.5, 0.08, 0.4, px, y+1.6, pz, "#9a1a1a");
        for(const [a, b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) B(0.03, 0.54, 0.03, px+a*0.235, y+1.29, pz+b*0.185, "#9a1a1a");
        push("glass", planeGeo(0.44, 0.52, 0), px, y+1.29, pz+0.2, 0, "#ffffff");
        BB(px-0.22, px+0.22, y+1.025, y+1.12, pz-0.17, pz+0.17, "#e0c070"); C(0.08, 0.08, px, y+1.48, pz, "#a8b0b4", 14);
        sign(0.4, 0.1, (c, Wd, Hh)=>{ c.fillStyle="#9a1a1a"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#e8c860"; fitText(c, "POPCORN", Wd*0.8, Hh*0.6, Wd/2, Hh/2, "900"); }, px, y+1.6, pz+0.212, 0, true, 160); }
      // the cooler at the west end: a glass door lit inside, rows of drinks
      { const cx=XI0+0.38, cz=z0+0.36; RB(0.7, 1.9, 0.66, cx, y+0.95, cz, "#2a2c2e", 0, 0.02);
        for(let r=0;r<4;r++) for(let i=0;i<5;i++) C(0.03, 0.18, cx-0.22+i*0.11, y+0.42+r*0.36, cz+0.15, ["#c42a1a","#2a6a3a","#d8a818","#2a4a8a","#c86a2a"][(r+i)%5], 8);
        for(let r=0;r<4;r++) BB(cx-0.3, cx+0.3, y+0.3+r*0.36, y+0.31+r*0.36, cz-0.2, cz+0.27, "#8a8e92");
        push("glass", planeGeo(0.6, 1.5, 0), cx, y+0.95, cz+0.34, 0, "#ffffff"); B(0.03, 0.6, 0.04, cx+0.26, y+1.0, cz+0.37, "#a8b0b4");
        push("tube", boxGeo(0.56, 0.03, 0.06), cx, y+1.78, cz+0.2, 0, "#ffffff");
        sign(0.6, 0.14, (c, Wd, Hh)=>{ c.fillStyle="#1d3a6a"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#d8d0c0"; fitText(c, "ICE COLD", Wd*0.8, Hh*0.6, Wd/2, Hh/2, "900"); }, cx, y+1.82, cz+0.342, 0, true, 200);
        addCol(cx-0.36, cx+0.36, z0, cz+0.36, y-0.05, y+1.92); }
      sign(1.4, 0.3, (c, Wd, Hh)=>{ c.fillStyle="#3a2a1e"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#d8c8a0"; fitText(c, "COFFEE & POPCORN · ALL DAY", Wd*0.8, Hh*0.55, Wd/2, Hh/2, "700", "Georgia, serif"); },
        (sx0+sx1)/2, y+2.1, z0+0.03, 0, false);
      LAMPS.push({x:(sx0+sx1)/2, y:y+2.3, z:z0+0.8, color:0xffe0b8, intensity:0.35, dist:5, decay:1.6, indoor:true});
      // (the gum machines stand in the lobby by the coffee)
      const gz=-3696.3; for(const gx of [-34.45, -33.95]){ C(0.16, 0.06, gx, y+0.03, gz, "#8a1a1a", 14); C(0.035, 0.8, gx, y+0.46, gz, "#8a1a1a", 10); B(0.2, 0.2, 0.18, gx, y+0.96, gz, "#9a1e1a");
        ent(new T.SphereGeometry(0.15, 16, 12), gx, y+1.21, gz, "#c8d4d8"); for(let i=0;i<10;i++) ent(new T.SphereGeometry(0.025, 8, 6), gx+Math.cos(i*2.3)*0.08, y+1.12+(i%3)*0.04, gz+Math.sin(i*2.3)*0.08, ["#c42a1a","#d8a818","#2a6a3a","#2a4a8a"][i%4]);
        C(0.05, 0.05, gx, y+1.38, gz, "#8a1a1a", 12); addCol(gx-0.17, gx+0.17, gz-0.17, gz+0.17, y-0.05, y+1.4); } }

    // ---- the core on every floor: the guest laundry on the ground, the ice and vending room above ----
    const VX0=SHX[1]+0.06, VX1=XI1, VZ0=bz0(11)+PT/2, VZ1=bz1(12)-PT/2;
    const notice=(w, h, lines, x, yy, z, ry, bg)=>sign(w, h, (c, Wd, Hh)=>{ c.fillStyle=bg||"#d8d0b8"; c.fillRect(0, 0, Wd, Hh); c.strokeStyle="#3a3a3a"; c.lineWidth=Wd*0.02; c.strokeRect(0, 0, Wd, Hh);
        c.fillStyle="#2a2a2a"; const n=lines.length; let sz=1e9; for(const t of lines){ c.font="800 100px sans-serif"; sz=Math.min(sz, 100*Wd*0.78/c.measureText(t).width, Hh*0.5/n); }
        for(let i=0;i<n;i++) fitText(c, lines[i], Wd*0.78, sz, Wd/2, Hh*(i+1)/(n+1), "800"); }, x, yy, z, ry, false);
    for(let f=0;f<4;f++){ const yy=LV[f];
      if(f===0){
        // the soap and the change machine on the east wall, the sink after them
        B(0.3, 0.7, 0.5, VX1-0.16, yy+1.3, -3702.7, "#2a4a6a"); B(0.3, 0.6, 0.42, VX1-0.16, yy+1.3, -3701.95, "#5a5e60");
        sign(0.4, 0.5, (c, Wd, Hh)=>{ c.fillStyle="#1d2a44"; c.fillRect(0, 0, Wd, Hh); for(let i=0;i<3;i++){ c.fillStyle=["#3a8ac8","#c8a83a","#8ac83a"][i]; c.fillRect(Wd*0.15, Hh*(0.42+i*0.17), Wd*0.7, Hh*0.11); }
            c.fillStyle="#d8d0c0"; fitText(c, "SOAP", Wd*0.8, Hh*0.16, Wd/2, Hh*0.2, "900"); }, VX1-0.322, yy+1.32, -3702.7, -Math.PI/2, true, 160);
        sign(0.34, 0.24, (c, Wd, Hh)=>{ c.fillStyle="#2a2c2e"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#d8c060"; fitText(c, "CHANGE", Wd*0.8, Hh*0.4, Wd/2, Hh*0.35, "900"); c.fillStyle="#1a1a1a"; c.fillRect(Wd*0.3, Hh*0.62, Wd*0.4, Hh*0.1); }, VX1-0.322, yy+1.42, -3701.95, -Math.PI/2, true, 140);
        addCol(VX1-0.32, VX1, -3702.95, -3701.74, yy+0.95, yy+1.65);
        B(0.55, 0.36, 0.6, VX1-0.3, yy+0.78, -3700.6, "#a8aaa4"); BB(VX1-0.54, VX1-0.08, yy+0.9, yy+0.965, -3700.86, -3700.34, "#7a7e80");
        for(const [a, b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) B(0.035, 0.62, 0.035, VX1-0.3+a*0.24, yy+0.31, -3700.6+b*0.26, "#8a8e90");
        tubeE(V3(VX1-0.06, yy+0.96, -3700.6), V3(VX1-0.06, yy+1.25, -3700.6), 0.014, "#a8b0b4"); tubeE(V3(VX1-0.06, yy+1.25, -3700.6), V3(VX1-0.3, yy+1.2, -3700.6), 0.012, "#a8b0b4");
        addCol(VX1-0.6, VX1, -3700.92, -3700.28, yy-0.05, yy+0.97);
        // the folding table's things: two baskets, a lost and found box with a sock hanging out of it
        for(const [dz, c] of [[-0.5, "#3a6a9a"],[0.15, "#c8a8b8"]]){ B(0.42, 0.24, 0.32, VX1-0.31, yy+1.066, -3698.5+dz, c); B(0.36, 0.05, 0.26, VX1-0.31, yy+1.165, -3698.5+dz, ["#d8ccb4","#5a6a8a"][dz>0 ? 1 : 0]); }
        B(0.34, 0.2, 0.26, VX1-0.31, yy+1.046, -3697.95, "#8a6a44"); B(0.06, 0.16, 0.012, VX1-0.4, yy+1.08, -3697.814, "#c86a2a");
        sign(0.34, 0.08, (c, Wd, Hh)=>{ c.fillStyle="#8a6a44"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#1a1a1a"; fitText(c, "LOST & FOUND", Wd*0.8, Hh*0.6, Wd/2, Hh/2, "800"); }, VX1-0.31, yy+1.06, -3698.093, Math.PI, false, 140);
        // two chairs against the south wall facing the machines' room, a little table between with a magazine; the board over them
        { const cz=VZ1-0.3; chairAt0(-15.45, cz, 0, yy, "A CHAIR IN THE LAUNDRY"); chairAt0(-14.55, cz, 0, yy, "A CHAIR IN THE LAUNDRY");
          C(0.2, 0.02, -15.0, yy+0.55, cz, WD, 16); C(0.025, 0.54, -15.0, yy+0.27, cz, DK, 8); C(0.14, 0.02, -15.0, yy+0.01, cz, DK, 12); BB(-15.1, -14.92, yy+0.562, yy+0.57, cz-0.08, cz+0.06, "#c86a5a");
          addCol(-15.21, -14.79, cz-0.21, cz+0.21, yy-0.05, yy+0.56);
          notice(0.9, 0.5, ["PLEASE REMOVE YOUR", "CLOTHES PROMPTLY", "THANK YOU"], -15.0, yy+1.55, VZ1-0.012, Math.PI); }
        // the rolling cart, the clock, the rule on the north wall
        { const kx=-16.8, kz=-3698.4; B(0.6, 0.03, 0.45, kx, yy+0.18, kz, "#8a8e90"); B(0.58, 0.4, 0.43, kx, yy+0.55, kz, "#a8aaa4");
          BB(kx-0.27, kx+0.27, yy+0.75, yy+0.78, kz-0.19, kz+0.19, "#d8ccb4"); for(const [a, b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ B(0.025, 0.71, 0.025, kx+a*0.28, yy+0.425, kz+b*0.2, "#6a6e70"); C(0.035, 0.03, kx+a*0.27, yy+0.04, kz+b*0.19, "#1a1a1a", 10, 0, 0, Math.PI/2); }
          tubeE(V3(kx-0.3, yy+1.0, kz-0.22), V3(kx-0.3, yy+1.0, kz+0.22), 0.012, "#6a6e70"); for(const b of [-1, 1]) tubeE(V3(kx-0.3, yy+0.77, kz+b*0.21), V3(kx-0.3, yy+1.0, kz+b*0.21), 0.012, "#6a6e70");
          addCol(kx-0.32, kx+0.32, kz-0.24, kz+0.24, yy-0.05, yy+1.02); }
        sign(0.28, 0.28, (c, Wd, Hh)=>{ c.fillStyle="#d8d0c0"; c.beginPath(); c.arc(Wd/2, Hh/2, Wd*0.46, 0, 7); c.fill(); c.strokeStyle="#1a1a1a"; c.lineWidth=Wd*0.04; c.stroke();
            c.lineWidth=Wd*0.03; c.beginPath(); c.moveTo(Wd/2, Hh/2); c.lineTo(Wd*0.35, Hh*0.3); c.moveTo(Wd/2, Hh/2); c.lineTo(Wd*0.5, Hh*0.12); c.stroke(); }, -12.8, yy+2.2, VZ1-0.012, Math.PI, false, 128);
        notice(0.8, 0.4, ["WASH 2.00", "DRY 1.50 · 45 MIN"], -13.2, yy+1.6, VZ0+0.012, 0);
      } else {
        // the machines' faces: the drinks behind their glass, the snacks in their coils; the ice machine's lit sign and its mat
        sign(0.62, 1.22, (c, Wd, Hh)=>{ const g=c.createLinearGradient(0, 0, Wd, Hh); g.addColorStop(0, "#2a5aa0"); g.addColorStop(1, "#14305a"); c.fillStyle=g; c.fillRect(0, 0, Wd, Hh);
            c.fillStyle="#d8d0c0"; fitText(c, "ICE COLD", Wd*0.8, Hh*0.06, Wd/2, Hh*0.1, "900"); fitText(c, "DRINKS", Wd*0.8, Hh*0.06, Wd/2, Hh*0.18, "900");
            for(let i=0;i<6;i++){ c.fillStyle=["#c42a1a","#2a8a3a","#d8a818","#3a6aba","#c86a2a","#8a2a8a"][i]; c.fillRect(Wd*0.12, Hh*(0.28+i*0.1), Wd*0.52, Hh*0.07); c.fillStyle="#1a1a1a"; c.fillRect(Wd*0.7, Hh*(0.28+i*0.1), Wd*0.16, Hh*0.07); }
            c.fillStyle="#0a0a0a"; c.fillRect(Wd*0.3, Hh*0.9, Wd*0.4, Hh*0.06); }, VX1-0.885, yy+1.0, VZ0+0.6, -Math.PI/2, true, 160);
        sign(0.62, 1.22, (c, Wd, Hh)=>{ c.fillStyle="#1a1a1c"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#2a2e32"; c.fillRect(Wd*0.06, Hh*0.05, Wd*0.66, Hh*0.78);
            for(let r=0;r<5;r++) for(let i=0;i<4;i++){ c.fillStyle=["#c42a1a","#d8a818","#2a6a3a","#3a6aba","#c86a2a","#8a5a2a"][(r*2+i)%6]; c.fillRect(Wd*(0.09+i*0.155), Hh*(0.08+r*0.15), Wd*0.13, Hh*0.09);
              c.strokeStyle="#8a8e92"; c.lineWidth=1.5; c.beginPath(); for(let k=0;k<5;k++) c.lineTo(Wd*(0.1+i*0.155+k*0.028), Hh*(0.185+r*0.15)+((k%2)*4)); c.stroke(); }
            c.fillStyle="#3a3c3e"; c.fillRect(Wd*0.76, Hh*0.1, Wd*0.18, Hh*0.4); c.fillStyle="#6a8a6a"; c.fillRect(Wd*0.78, Hh*0.13, Wd*0.14, Hh*0.06);
            for(let k=0;k<9;k++){ c.fillStyle="#a8aaa8"; c.fillRect(Wd*(0.785+(k%3)*0.045), Hh*(0.23+Math.floor(k/3)*0.07), Wd*0.035, Hh*0.05); }
            c.fillStyle="#0a0a0a"; c.fillRect(Wd*0.1, Hh*0.87, Wd*0.58, Hh*0.08); }, VX1-0.885, yy+1.0, VZ0+1.6, -Math.PI/2, true, 160);
        sign(0.46, 0.16, (c, Wd, Hh)=>{ c.fillStyle="#1d4a7a"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#d8e4ec"; fitText(c, "ICE", Wd*0.8, Hh*0.62, Wd/2, Hh/2, "900"); }, VX1-0.935, yy+1.3, VZ1-0.6, -Math.PI/2, true, 160);
        BB(VX1-1.75, VX1-0.95, yy+0.004, yy+0.014, VZ1-1.0, VZ1-0.2, "#1e1e20");
        // the shelf of buckets on the south wall, the bins under it; the microwave on its cart by the door; the notice
        B(0.8, 0.03, 0.22, -13.2, yy+1.45, VZ1-0.13, "#8a7a62"); for(const dx of [-0.24, 0.24]) B(0.03, 0.14, 0.2, -13.2+dx, yy+1.37, VZ1-0.12, "#6a5a48");
        for(let i=0;i<4;i++) ent(new T.CylinderGeometry(0.085, 0.07, 0.15, 14), -13.5+i*0.2, yy+1.541, VZ1-0.13, i%2 ? "#8a6a3a" : "#c8b890");
        for(const [bx2, c] of [[-13.95, "#2a2c2e"],[-14.45, "#2a5a8a"]]){ C(0.19, 0.6, bx2, yy+0.3, VZ1-0.25, c, 14); C(0.2, 0.03, bx2, yy+0.615, VZ1-0.25, c, 14); addCol(bx2-0.2, bx2+0.2, VZ1-0.45, VZ1-0.05, yy-0.05, yy+0.63); }
        { const mx=-18.5, mz=VZ1-0.35; B(0.6, 0.04, 0.45, mx, yy+0.8, mz, "#5a5e60"); B(0.6, 0.04, 0.45, mx, yy+0.3, mz, "#5a5e60");
          for(const [a, b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) B(0.03, 0.8, 0.03, mx+a*0.28, yy+0.42, mz+b*0.2, "#3a3c3e");
          RB(0.48, 0.28, 0.36, mx, yy+0.962, mz, "#2a2c2e", 0, 0.02); BB(mx-0.2, mx+0.08, yy+0.86, yy+1.06, mz-0.187, mz-0.181, "#1a2a2a");
          addCol(mx-0.31, mx+0.31, mz-0.23, mz+0.23, yy-0.05, yy+1.1); }
        notice(0.8, 0.36, ["ICE BUCKETS IN YOUR ROOM", "LINERS AT THE DESK"], -13.6, yy+1.7, VZ0+0.012, 0);
      } }
    // (the second floor's tube is on its way out: updateHotel makes it stutter now and then)
    { const xc=(VX0+VX1)/2, zc=(VZ0+VZ1)/2, ly=LV[2]+CH-0.3; HOTELB.flick=LAMPS.find(L=>Math.abs(L.x-xc)<0.01 && Math.abs(L.z-zc)<0.01 && Math.abs(L.y-ly)<0.01) || null; }
  }

  /* ---- round 60: the lobby made a hotel's (a walnut wainscot, the picture rail, a crown with a warm line of cove light under
     it, brass sconces, a drum over the round table, globes over a new fluted desk, paintings under their lights, the antlers
     over the way through), every drum pendant hung, the pantry where the market was, real washers and dryers, the gym's
     machines, the breakfast room's waffles and juice and the guests' computer's chair and printer ---- */
  // (its own glowing buckets, lit by day as well as by night: 08's lamplens is an outdoor lamp, dim until dusk)
  bucketOf("ec_glow", ()=>emitMat(0xffc888, 0.9, "indoor")); bucketOf("ec_white", ()=>emitMat(0xdce8e4, 0.75, "indoor"));
  bucketOf("ec_cool", ()=>emitMat(0x7ac8e8, 0.8, "indoor")); bucketOf("ec_lcd", ()=>emitMat(0x6ad89a, 0.8, "indoor")); bucketOf("ec_amber", ()=>emitMat(0xf0a040, 0.8, "indoor"));
  { const y=FF, xi0=LB.x0+WT, xi1=LB.x1-WT, zl0=LB.z0+WT, zl1=LB.z1-WT, MZ=bz0(9)+PT/2;
    const BRZ="#8a6a3a", WAL="#4a3222", WDK="#2e1e14", DKG="#26282a", STL="#8a8e92";
    const LVOL=[xi0, xi1, zl0, zl1, y-0.2, LCE];
    // the drum pendants each room listed as it was laid out: a rod, the shade lit from inside, bronze rims, the diffuser under it
    for(const [x, z, cy, hy, r] of HOTELB.drums){
      tubeE(V3(x, cy+0.01, z), V3(x, hy+0.12, z), 0.006, "#2a2624");
      push("ec_glow", new T.CylinderGeometry(r, r, 0.24, 28, 1, true), x, hy, z, 0, "#f2c890");
      for(const s of [-1, 1]) ent(new T.TorusGeometry(r+0.004, 0.008, 6, 32), x, hy+s*0.12, z, BRZ, Math.PI/2, 0, 0);
      push("ec_glow", new T.CircleGeometry(r-0.01, 24), x, hy-0.1, z, 0, "#d8b484", Math.PI/2);
      tubeE(V3(x-r, hy+0.12, z), V3(x+r, hy+0.12, z), 0.004, BRZ); tubeE(V3(x, hy+0.12, z-r), V3(x, hy+0.12, z+r), 0.004, BRZ); }

    // ---- the lobby's walls: what runs along each, cut at its openings ----
    const along=(W, a, b, t0, t1, ya, yb, c, bk)=>{ const p=W.f+W.dir*t0, q=W.f+W.dir*t1, u0=Math.min(p, q), u1=Math.max(p, q);
      const [x0, x1, z0, z1]=W.ax==="x" ? [a, b, u0, u1] : [u0, u1, a, b];
      if(bk) push(bk, boxGeo(x1-x0, yb-ya, z1-z0), (x0+x1)/2, (ya+yb)/2, (z0+z1)/2, 0, c); else BB(x0, x1, ya, yb, z0, z1, c); };
    const segs=(a0, a1, cuts)=>{ const out=[]; let a=a0; for(const [c0, c1] of cuts.slice().sort((u, v)=>u[0]-v[0])){ if(c0>a) out.push([a, c0]); a=Math.max(a, c1); }
      if(a1>a) out.push([a, a1]); return out.filter(s=>s[1]-s[0]>0.05); };
    const BREAST=[-38.18, -35.82];
    const WALLS=[
      {ax:"z", f:xi0, dir:1, a0:zl0+0.02, a1:zl1-0.02, d:0.002, ry:Math.PI/2, cut:[[-3702.68, -3700.52],[-3712.7, -3710.5],[-3692.7, -3690.5]], rail:[], crown:[]},
      {ax:"z", f:xi1, dir:-1, a0:zl0+0.02, a1:zl1-0.02, d:0.002, ry:-Math.PI/2, cut:[[LINK.o0-0.1, LINK.o1+0.1]], rail:[], crown:[]},
      {ax:"x", f:zl0, dir:1, a0:xi0, a1:xi1, d:0, ry:0, cut:[[-40.5, -38.8],[-35.2, -33.5], BREAST], rail:[BREAST], crown:[BREAST]},
      {ax:"x", f:zl1, dir:-1, a0:xi0, a1:xi1, d:0, ry:Math.PI, cut:[[-38.5, -35.5]], rail:[[-38.72, -35.28]], crown:[]}];
    for(const W of WALLS){ const d=W.d;
      // the wainscot: walnut panels to the chair rail, a deep baseboard, a raised frame in every bay (a z wall's run 2 mm lower)
      for(const [a, b] of segs(W.a0, W.a1, W.cut)){
        along(W, a, b, -0.004, 0.022, y, y+0.9-d, WAL); along(W, a, b, -0.004, 0.036, y, y+0.15-d, WDK); along(W, a, b, -0.004, 0.046, y+0.9-d, y+0.96-d, WDK);
        const n=Math.max(1, Math.round((b-a)/0.8)), bw=(b-a)/n; if(bw<0.36) continue;
        for(let i=0;i<n;i++){ const p0=a+i*bw+0.08, p1=a+(i+1)*bw-0.08, f0=y+0.26, f1=y+0.78-d;
          along(W, p0, p1, 0.018, 0.032, f0, f0+0.035, WDK); along(W, p0, p1, 0.018, 0.032, f1-0.035, f1, WDK);
          along(W, p0, p0+0.035, 0.018, 0.032, f0+0.025, f1-0.025, WDK); along(W, p1-0.035, p1, 0.018, 0.032, f0+0.025, f1-0.025, WDK); } }
      // the picture rail over the seam of the two bands
      for(const [a, b] of segs(W.a0, W.a1, W.rail)) along(W, a, b, -0.004, 0.03, y+2.98-d, y+3.03-d, WDK);
      // the crown, and the warm line of the cove light along its underside
      for(const [a, b] of segs(W.a0, W.a1, W.crown)){ along(W, a, b, -0.004, 0.075, LCE-0.09-d, LCE+0.01, "#c4b49a");
        along(W, a, b, 0.004, 0.068, LCE-0.1-d, LCE-0.086-d, "#ffc880", "ec_glow"); } }
    // dark beams across the high ceiling, each set into the crown at both ends
    for(const bz of [-3710.4, -3706.9, -3703.4, -3699.9, -3696.4, -3692.9]){ BB(xi0-0.004, xi1+0.004, LCE-0.28, LCE+0.01, bz-0.11, bz+0.11, WDK);
      BB(xi0-0.004, xi1+0.004, LCE-0.3, LCE-0.27, bz-0.125, bz+0.125, "#3a2818"); }
    // the sconces: a brass plate, an arm, a shade lit warm
    const scon=(W, a)=>{ const yy=y+2.05, P=(k, yv)=>W.ax==="x" ? V3(a, yv, W.f+W.dir*k) : V3(W.f+W.dir*k, yv, a), bp=P(0.012, yy), sh=P(0.18, yy+0.12);
      ent(new T.CylinderGeometry(0.06, 0.06, 0.016, 16), bp.x, bp.y, bp.z, BRZ, W.ax==="x" ? Math.PI/2 : 0, 0, W.ax==="x" ? 0 : Math.PI/2);
      tubeE(P(0.02, yy), P(0.12, yy+0.02), 0.009, BRZ); tubeE(P(0.12, yy+0.02), P(0.18, yy+0.07), 0.009, BRZ);
      ent(new T.CylinderGeometry(0.03, 0.03, 0.03, 12), sh.x, yy+0.065, sh.z, BRZ);
      push("ec_glow", new T.CylinderGeometry(0.075, 0.095, 0.17, 18, 1, true), sh.x, sh.y, sh.z, 0, "#ffd09a");
      LAMPS.push({x:sh.x, y:sh.y, z:sh.z, color:0xffc88a, intensity:0.26, dist:4.5, decay:1.6, indoor:true, vol:LVOL}); };
    scon(WALLS[0], -3708.0); scon(WALLS[0], -3695.0); scon(WALLS[1], -3709.1); scon(WALLS[1], -3692.0); scon(WALLS[2], -38.55); scon(WALLS[2], -35.45);
    // paintings of the county in gilt frames, each under its own light
    const vista=(sd)=>(c, Wd, Hh)=>{ const R=k=>hsh(sd*3.1+k, sd*1.7+k*0.3);
      const SK=[["#7a9ab8","#e0c49a"],["#5a6a8a","#d8a070"],["#8aa0a8","#d0c8a8"],["#6a7a98","#c8907a"]][sd%4];
      const g=c.createLinearGradient(0, 0, 0, Hh*0.7); g.addColorStop(0, SK[0]); g.addColorStop(1, SK[1]); c.fillStyle=g; c.fillRect(0, 0, Wd, Hh);
      c.fillStyle="rgba(255,236,200,0.5)"; c.beginPath(); c.arc(Wd*(0.2+0.6*R(1)), Hh*(0.25+0.15*R(2)), Wd*0.05, 0, 7); c.fill();
      const RG=[["#7a8aa0","#5a6e72","#3e5440"],["#8a8a9a","#6a6a5a","#4a4a32"],["#90a0a8","#6a7e6a","#3a4e2e"],["#8a7a8a","#6a5e52","#3e3a2a"]][sd%4];
      for(let k=0;k<3;k++){ c.fillStyle=RG[k]; c.beginPath(); c.moveTo(0, Hh); const base=Hh*(0.45+k*0.12), am=Hh*(0.08-k*0.015);
        for(let x=0;x<=Wd;x+=Wd/24) c.lineTo(x, base-am*Math.sin(x/Wd*(3+k)+R(k+3)*6)-am*0.5*Math.sin(x/Wd*(9+k*2)+R(k+5)*6)); c.lineTo(Wd, Hh); c.fill(); }
      if(sd%2===0){ c.fillStyle="rgba(150,180,200,0.75)"; c.beginPath(); c.ellipse(Wd*0.55, Hh*0.8, Wd*0.3, Hh*0.06, 0, 0, 7); c.fill(); }
      for(let i=0;i<14;i++){ const x=Wd*R(i+10), h=Hh*(0.12+0.12*R(i+30)), b=Hh*(0.78+0.2*R(i+50)); c.fillStyle=i%3 ? "#26341e" : "#3a4a26";
        c.beginPath(); c.moveTo(x, b-h); c.lineTo(x-h*0.28, b); c.lineTo(x+h*0.28, b); c.fill(); }
      c.globalAlpha=0.08; for(let i=0;i<220;i++){ c.fillStyle=i%2 ? "#fff0d8" : "#201810"; c.fillRect(Wd*R(i+90), Hh*R(i+400), Wd*0.03, Hh*0.006); } c.globalAlpha=1; };
    const art=(W, a, yy, w, h, sd)=>{ along(W, a-w/2-0.08, a+w/2+0.08, -0.004, 0.044, yy-h/2-0.08, yy+h/2+0.08, "#8a6a32");
      along(W, a-w/2-0.02, a+w/2+0.02, -0.004, 0.05, yy-h/2-0.02, yy+h/2+0.02, "#cfc2a2");
      const P=(k, yv)=>W.ax==="x" ? V3(a, yv, W.f+W.dir*k) : V3(W.f+W.dir*k, yv, a), s=P(0.062, yy);
      sign(w, h, vista(sd), s.x, s.y, s.z, W.ry, false, Math.round(Math.min(512, w*220)));
      const top=yy+h/2+0.08; tubeE(P(0.04, top+0.02), P(0.16, top+0.12), 0.008, BRZ);
      along(W, a-w*0.28, a+w*0.28, 0.13, 0.19, top+0.1, top+0.14, BRZ); along(W, a-w*0.26, a+w*0.26, 0.14, 0.18, top+0.092, top+0.1, "#ffd8a0", "ec_glow"); };
    art(WALLS[0], -3701.6, y+4.25, 2.6, 1.4, 0); art(WALLS[1], -3701.6, y+4.5, 2.4, 1.2, 1); art(WALLS[0], -3706.6, y+1.85, 1.2, 0.8, 2);
    art(WALLS[1], -3694.3, y+1.8, 1.0, 0.75, 3); art(WALLS[3], -39.6, y+4.3, 0.9, 1.1, 6); art(WALLS[3], -34.4, y+4.3, 0.9, 1.1, 5);
    // the antlers on a walnut shield over the way through to the great room
    { const ax=xi1, az=-3701.5, ay=y+3.4;
      RB(0.06, 0.5, 0.38, ax-0.034, ay, az, WDK, 0, 0.02); C(0.07, 0.14, ax-0.12, ay+0.04, az, "#7a6a54", 10, 0, 0, Math.PI/2);
      const BM=[[0.14, 0.08, 0.05],[0.22, 0.2, 0.18],[0.28, 0.36, 0.3],[0.27, 0.54, 0.37],[0.2, 0.7, 0.36]];
      for(const s of [-1, 1]){ const Q=(p)=>V3(ax-p[0], ay+p[1], az+s*p[2]);
        for(let i=0;i<BM.length-1;i++) tubeE(Q(BM[i]), Q(BM[i+1]), 0.02-i*0.003, "#c8b89a");
        for(const i of [1, 2, 3]){ const p=BM[i]; tubeE(Q(p), Q([p[0]+0.04, p[1]+0.2, p[2]-0.04]), 0.012, "#c8b89a"); } } }
    // the drum over the round table in the middle, the arrangement on it
    { const cx=-37.0, cz=-3704.4, hy=y+3.4;
      tubeE(V3(cx, LCE+0.01, cz), V3(cx, hy+0.3, cz), 0.008, "#2a2624"); C(0.09, 0.03, cx, LCE-0.012, cz, BRZ, 16);
      for(let i=0;i<4;i++){ const a=i*Math.PI/2+0.785; tubeE(V3(cx, hy+0.3, cz), V3(cx+Math.cos(a)*0.88, hy+0.25, cz+Math.sin(a)*0.88), 0.004, BRZ); }
      push("ec_glow", new T.CylinderGeometry(0.9, 0.9, 0.5, 40, 1, true), cx, hy, cz, 0, "#f0c088");
      for(const s of [-1, 1]) ent(new T.TorusGeometry(0.904, 0.012, 6, 48), cx, hy+s*0.25, cz, BRZ, Math.PI/2, 0, 0);
      push("ec_glow", new T.CircleGeometry(0.88, 32), cx, hy-0.2, cz, 0, "#d8b07c", Math.PI/2);
      LAMPS.push({x:cx, y:hy-0.3, z:cz, color:0xffc890, intensity:0.85, dist:12, decay:1.4, indoor:true, vol:LVOL});
      C(0.56, 0.045, cx, y+0.78, cz, "#3a2618", 40); C(0.57, 0.012, cx, y+0.748, cz, BRZ, 40); C(0.09, 0.66, cx, y+0.41, cz, WDK, 16); C(0.32, 0.08, cx, y+0.04, cz, WDK, 24);
      addCol(cx-0.56, cx+0.56, cz-0.56, cz+0.56, y-0.05, y+0.8);
      C(0.12, 0.34, cx, y+0.97, cz, "#2a3a4a", 18); C(0.125, 0.02, cx, y+1.14, cz, BRZ, 18);
      const FL=["#c8a8c8","#d8b8a0","#b84a5a","#d8c890","#a87ab0","#d89a6a"];
      for(let i=0;i<30;i++){ const a=i*2.39996, r=0.3*Math.sqrt((i+0.5)/30), up=Math.sqrt(Math.max(0, 0.1-r*r*0.9));
        const px=cx+Math.cos(a)*r, pz=cz+Math.sin(a)*r, py=y+1.22+up*1.4;
        if(i%4===0) tubeE(V3(cx+Math.cos(a)*0.04, y+1.12, cz+Math.sin(a)*0.04), V3(px, py, pz), 0.005, "#3e5a2e");
        ent(new T.SphereGeometry(i%3 ? 0.06 : 0.075, 8, 6), px, py, pz, FL[i%FL.length]); }
      for(let i=0;i<10;i++){ const a=i*0.628+0.3; ent(new T.SphereGeometry(0.05, 7, 5), cx+Math.cos(a)*0.15, y+1.17, cz+Math.sin(a)*0.15, i%2 ? "#3e5a2e" : "#4a6a34"); }   // (round 67: the leaves over the vase's lip, not in a ring in the air round it)
      for(let i=0;i<3;i++) RB(0.3-i*0.03, 0.04, 0.22-i*0.02, cx+0.32, y+0.825+i*0.04, cz+0.2, ["#5a2a22","#2a3a4a","#c8b890"][i], 0.3+i*0.2, 0.008); }
    // the desk, made again: walnut fluted down its front on a dark plinth lit along its toe, a stone top with waterfall ends, a brass plate
    { const dz=-3694.0, dcx=-37.3, DW=4.2;
      B(DW-0.2, 0.1, 0.42, dcx, y+0.05, dz-0.03, "#1e1610");
      push("ec_glow", boxGeo(DW-0.3, 0.008, 0.01), dcx, y+0.092, dz-0.24, 0, "#ffc070");
      RB(DW, 0.95, 0.5, dcx, y+0.575, dz-0.05, WAL, 0, 0.03);
      for(let i=0;i<58;i++) C(0.032, 0.86, dcx-DW/2+0.1+i*(DW-0.2)/57, y+0.6, dz-0.3, "#5a3e2a", 10);
      RB(DW+0.1, 0.05, 0.6, dcx, y+1.075, dz-0.05, "#c4bcac", 0, 0.015);
      for(const s of [-1, 1]) RB(0.05, 1.095, 0.59, dcx+s*(DW/2+0.03), y+0.5475, dz-0.05, "#c4bcac", 0, 0.015);
      B(0.64, 0.13, 0.012, dcx, y+0.82, dz-0.342, BRZ);
      sign(0.58, 0.1, (c, Wd, Hh)=>{ c.fillStyle="#9a7a42"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#2e1e14"; fitText(c, "RECEPTION", Wd*0.8, Hh*0.55, Wd/2, Hh/2, "700", "Georgia, serif"); }, dcx, y+0.82, dz-0.36, Math.PI, false, 300);
      for(const gx of [-38.6, -37.3, -36.0]){ tubeE(V3(gx, LCE+0.01, dz), V3(gx, y+2.5, dz), 0.005, "#2a2624"); C(0.05, 0.06, gx, y+2.47, dz, BRZ, 12);
        push("ec_glow", new T.SphereGeometry(0.14, 18, 12), gx, y+2.3, dz, 0, "#ffd8a0"); }
      LAMPS.push({x:-37.3, y:y+2.1, z:dz, color:0xffcf98, intensity:0.6, dist:6, decay:1.5, indoor:true, vol:LVOL}); }
    // by the fire: pillows on the sofa, a console behind it with two lamps, a floor lamp at its end, a tray on the striped table
    { RB(0.42, 0.4, 0.13, -37.7, y+0.63, -3708.5, "#a8763a", 0.12, 0.05); RB(0.42, 0.4, 0.13, -36.3, y+0.63, -3708.5, "#6a7a5a", -0.12, 0.05);
      RB(0.36, 0.34, 0.12, -37.0, y+0.61, -3708.52, "#b8a888", 0, 0.05);
      const kx=-37.0, kz=-3707.85; RB(1.8, 0.04, 0.34, kx, y+0.76, kz, WAL, 0, 0.012); B(1.7, 0.025, 0.3, kx, y+0.2, kz, WAL);
      for(const [a, b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) B(0.04, 0.74, 0.04, kx+a*0.86, y+0.37, kz+b*0.14, WDK);
      addCol(kx-0.9, kx+0.9, kz-0.18, kz+0.18, y-0.05, y+0.78);
      for(const lx of [kx-0.62, kx+0.62]){ C(0.07, 0.3, lx, y+0.93, kz, "#3a4a5a", 14); C(0.012, 0.12, lx, y+1.12, kz, BRZ, 8);
        push("ec_glow", new T.CylinderGeometry(0.12, 0.16, 0.22, 18, 1, true), lx, y+1.27, kz, 0, "#f0d0a0"); }
      for(let i=0;i<3;i++) RB(0.26, 0.045, 0.2, kx+0.05, y+0.802+i*0.045, kz, ["#2a3a4a","#6a2a22","#c8b890"][i], 0.2*i, 0.008);
      LAMPS.push({x:kx, y:y+1.25, z:kz, color:0xffcf98, intensity:0.35, dist:5, decay:1.6, indoor:true, vol:LVOL});
      const fx=-35.7, fz=-3707.9; C(0.15, 0.03, fx, y+0.015, fz, WDK, 18); tubeE(V3(fx, y+0.03, fz), V3(fx, y+1.42, fz), 0.012, BRZ);
      push("ec_glow", new T.CylinderGeometry(0.15, 0.2, 0.28, 18, 1, true), fx, y+1.52, fz, 0, "#f0d0a0"); addCol(fx-0.15, fx+0.15, fz-0.15, fz+0.15, y-0.05, y+1.6);
      LAMPS.push({x:fx, y:y+1.45, z:fz, color:0xffc890, intensity:0.3, dist:4.5, decay:1.6, indoor:true, vol:LVOL});
      B(0.5, 0.02, 0.3, -37.0, y+0.471, -3711.85, WDK); C(0.04, 0.1, -37.12, y+0.53, -3711.85, "#d8c8a8", 12); C(0.1, 0.05, -36.88, y+0.506, -3711.85, "#8a6a42", 16); }

    // ---- the pantry where the market stood: two lit coolers, the wall of shelves, the island, the freezer, the kiosk ----
    { const PR=["#c42a1a","#2a6a3a","#d8a818","#2a4a8a","#c86a2a","#6a2a5a","#3a8a8a","#8a5a2a","#b8b030","#5a5a8a"];
      const cooler=(x, label)=>{ const z0=MZ, zf=MZ+0.72;
        B(0.78, 2.0, 0.04, x, y+1.0, z0+0.02, "#2a2c2e"); for(const s of [-1, 1]) B(0.04, 2.0, 0.72, x+s*0.37, y+1.0, z0+0.36, "#2a2c2e");
        B(0.7, 0.22, 0.72, x, y+1.89, z0+0.36, "#2a2c2e"); B(0.7, 0.2, 0.72, x, y+0.1, z0+0.36, "#2a2c2e");
        push("ec_white", boxGeo(0.68, 1.52, 0.006), x, y+0.98, z0+0.048, 0, "#c8d8d4");
        for(let r=0;r<4;r++){ const sy=y+0.24+r*0.38; B(0.7, 0.012, 0.6, x, sy, z0+0.36, "#8a8e92");
          for(let k=0;k<2;k++) for(let i=0;i<6;i++){ const q=hsh(x*7+r, i+k*6), cc=PR[Math.floor(q*PR.length)];
            if(r%2) C(0.033, 0.19, x-0.27+i*0.108, sy+0.101, z0+0.56-k*0.16, cc, 8); else RB(0.08, 0.2, 0.06, x-0.27+i*0.108, sy+0.106, z0+0.56-k*0.16, cc, 0, 0.012); } }
        push("glass", planeGeo(0.7, 1.56, 0), x, y+0.98, zf, 0, "#ffffff");
        for(const s of [-1, 1]) B(0.03, 1.6, 0.03, x+s*0.355, y+0.98, zf+0.006, "#b8bcc0");
        B(0.68, 0.03, 0.03, x, y+1.775, zf+0.006, "#b8bcc0"); B(0.68, 0.03, 0.03, x, y+0.185, zf+0.006, "#b8bcc0");
        tubeE(V3(x+0.29, y+0.7, zf+0.05), V3(x+0.29, y+1.3, zf+0.05), 0.012, "#b8bcc0");
        for(const dy of [0.7, 1.3]) tubeE(V3(x+0.29, y+dy, zf+0.05), V3(x+0.29, y+dy, zf+0.02), 0.008, "#b8bcc0");
        sign(0.66, 0.16, (c, Wd, Hh)=>{ c.fillStyle="#1d3a5a"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#d8e0e0"; fitText(c, label, Wd*0.8, Hh*0.55, Wd/2, Hh/2, "800"); }, x, y+1.89, zf+0.012, 0, true, 280);
        addCol(x-0.39, x+0.39, z0, zf+0.04, y-0.05, y+2.0); };
      cooler(-26.85, "COLD DRINKS"); cooler(-26.05, "DAIRY · DELI");
      LAMPS.push({x:-26.45, y:y+1.2, z:MZ+0.9, color:0xe8f0f0, intensity:0.25, dist:3.5, decay:1.7, indoor:true});
      // the wall of shelves: cereal, chips, soups, jars, the things you forgot
      { const sx0=-25.4, sx1=-22.95, scx=(sx0+sx1)/2, SW=sx1-sx0;
        B(SW, 1.9, 0.03, scx, y+0.95, MZ+0.015, "#5a3e2a"); for(const s of [-1, 1]) B(0.03, 1.9, 0.38, scx+s*(SW/2-0.015), y+0.95, MZ+0.19, "#4a3222");
        for(let r=0;r<5;r++){ const sy=y+0.12+r*0.4; B(SW-0.06, 0.025, 0.34, scx, sy, MZ+0.19, "#6a4a32"); B(SW-0.06, 0.03, 0.006, scx, sy-0.004, MZ+0.369, "#c8b890");
          let x=sx0+0.08; let i=0; while(x<sx1-0.16){ const q=hsh(r*31+i, 5.3), cc=PR[Math.floor(hsh(i, r+2)*PR.length)], k=Math.floor(q*4);
            if(k===0){ RB(0.18, 0.28, 0.07, x+0.09, sy+0.153, MZ+0.27, cc, 0, 0.01); x+=0.2; }
            else if(k===1){ C(0.04, 0.11, x+0.045, sy+0.068, MZ+0.27, cc, 10); C(0.04, 0.11, x+0.045, sy+0.068, MZ+0.15, cc, 10); x+=0.1; }
            else if(k===2){ RB(0.2, 0.22, 0.09, x+0.1, sy+0.122, MZ+0.26, cc, 0, 0.04); x+=0.22; }
            else { C(0.045, 0.13, x+0.05, sy+0.078, MZ+0.27, cc, 12); C(0.047, 0.02, x+0.05, sy+0.153, MZ+0.27, "#c8b890", 12); x+=0.11; } i++; } }
        addCol(sx0, sx1, MZ, MZ+0.4, y-0.05, y+1.92); }
      // the freezer chest at the east end: tubs of ice cream under a glass lid
      { const fx=-22.35, fz=MZ+0.42; RB(0.9, 0.82, 0.72, fx, y+0.41, fz, "#a8aeae", 0, 0.03); BB(fx-0.4, fx+0.4, y+0.82, y+0.826, fz-0.31, fz+0.31, "#2a3a44");
        for(let i=0;i<10;i++) C(0.07, 0.06, fx-0.3+(i%5)*0.15, y+0.855, fz-0.14+Math.floor(i/5)*0.28, PR[(i*3)%PR.length], 14);
        for(const [w, d, ox, oz] of [[0.86, 0.03, 0, -0.33],[0.86, 0.03, 0, 0.33],[0.03, 0.63, -0.415, 0],[0.03, 0.63, 0.415, 0]]) B(w, 0.06, d, fx+ox, y+0.85, fz+oz, "#8a8e92");
        push("glass", planeGeo(0.8, 0.63, 0), fx, y+0.874, fz, 0, "#ffffff", -Math.PI/2);
        addCol(fx-0.45, fx+0.45, fz-0.36, fz+0.36, y-0.05, y+0.9); }
      // the island: two faces of shelves on a spine, its end caps
      { const gx=-24.7, gz=-3711.1, GL=2.6;
        RB(GL, 0.12, 0.86, gx, y+0.06, gz, "#2a2420", 0, 0.02); B(GL, 1.32, 0.04, gx, y+0.78, gz, "#5a3e2a"); RB(GL+0.04, 0.04, 0.42, gx, y+1.46, gz, "#4a3222", 0, 0.01);
        for(const s of [-1, 1]){ for(let r=0;r<3;r++){ const sy=y+0.3+r*0.38; B(GL-0.04, 0.02, 0.36, gx, sy, gz+s*0.2, "#6a4a32"); B(GL-0.04, 0.03, 0.006, gx, sy-0.004, gz+s*0.383, "#c8b890");
            for(let i=0;i<12;i++){ const cc=PR[Math.floor(hsh(i*s+20, r+7)*PR.length)], px=gx-GL/2+0.13+i*0.213, q=hsh(i+r*12, s+9);
              if(q<0.4) RB(0.16, 0.24, 0.07, px, sy+0.13, gz+s*0.24, cc, 0, 0.01); else if(q<0.7) RB(0.18, 0.2, 0.08, px, sy+0.11, gz+s*0.24, cc, 0, 0.035);
              else { C(0.04, 0.12, px-0.045, sy+0.07, gz+s*0.27, cc, 10); C(0.04, 0.12, px+0.045, sy+0.07, gz+s*0.27, cc, 10); } } } }
        for(const s of [-1, 1]){ B(0.04, 1.44, 0.86, gx+s*(GL/2+0.02), y+0.78, gz, "#6a2a1e");
          sign(0.6, 0.4, (c, Wd, Hh)=>{ c.fillStyle="#6a2a1e"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#e0c48a"; fitText(c, s<0 ? "TRAIL MIX" : "LOCAL HONEY", Wd*0.8, Hh*0.32, Wd/2, Hh*0.35, "800", "Georgia, serif");
              c.fillStyle="#d8d0c0"; fitText(c, s<0 ? "BY THE SCOOP" : "& MAPLE SYRUP", Wd*0.8, Hh*0.24, Wd/2, Hh*0.7, "700"); }, gx+s*(GL/2+0.052), y+1.15, gz, s*Math.PI/2, false, 240); }
        addCol(gx-GL/2-0.05, gx+GL/2+0.05, gz-0.44, gz+0.44, y-0.05, y+1.48); }
      // the kiosk you pay at, and the pantry's name over its shelves
      { const kx=-22.1, kz=-3710.0; C(0.2, 0.03, kx, y+0.015, kz, DKG, 18); C(0.05, 1.0, kx, y+0.53, kz, DKG, 12);
        RB(0.12, 0.46, 0.34, kx, y+1.22, kz, DKG, 0, 0.02);
        sign(0.26, 0.36, (c, Wd, Hh)=>{ c.fillStyle="#1d2a3a"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#6ac0d8"; c.fillRect(Wd*0.1, Hh*0.08, Wd*0.8, Hh*0.18);
            c.fillStyle="#d8e0e0"; fitText(c, "SCAN · TAP · GO", Wd*0.8, Hh*0.12, Wd/2, Hh*0.17, "800"); for(let i=0;i<4;i++){ c.fillStyle=i%2 ? "#2a3a4a" : "#24323e"; c.fillRect(Wd*0.1, Hh*(0.32+i*0.12), Wd*0.8, Hh*0.1); }
            c.fillStyle="#3a8a5a"; c.fillRect(Wd*0.2, Hh*0.82, Wd*0.6, Hh*0.1); }, kx-0.072, y+1.24, kz, -Math.PI/2, true, 160);
        B(0.05, 0.1, 0.08, kx-0.06, y+0.92, kz+0.1, "#3a3c3e"); addCol(kx-0.22, kx+0.2, kz-0.2, kz+0.2, y-0.05, y+1.45); }
      B(2.5, 0.52, 0.04, -25.0, y+2.32, MZ+0.02, "#2e2018");
      sign(2.36, 0.42, (c, Wd, Hh)=>{ c.fillStyle="#2e2018"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#e0c48a"; fitText(c, "THE PANTRY", Wd*0.8, Hh*0.42, Wd/2, Hh*0.4, "700", "Georgia, serif");
          c.fillStyle="#c8b890"; fitText(c, "SNACKS · GROCERIES · ESSENTIALS · OPEN ALL NIGHT", Wd*0.8, Hh*0.16, Wd/2, Hh*0.76, "600"); }, -25.0, y+2.32, MZ+0.052, 0, true, 700); }

    // ---- the guest laundry's machines: washers under dryers, each a rounded cabinet with its own panel and door ----
    { const x1=XI1, z0=bz0(11)+PT/2, xf=x1-0.70, BODY="#b4b2aa", PAN="#8a8c8e", CHR="#b8bcc0", GLS="#2a3238";
      const panel=(Y, zz, drawer)=>{ RB(0.05, 0.13, 0.64, xf-0.01, Y+0.81, zz, PAN, 0, 0.012);
        if(drawer) B(0.012, 0.07, 0.14, xf-0.04, Y+0.81, zz-0.22, "#a8a6a0");
        C(0.032, 0.03, xf-0.05, Y+0.81, zz-0.04, "#c8c4bc", 18, 0, 0, Math.PI/2);
        push(drawer ? "ec_lcd" : "ec_amber", boxGeo(0.006, 0.04, 0.12), xf-0.042, Y+0.82, zz+0.1, 0, drawer ? "#6ad89a" : "#e8a04a");
        B(0.04, 0.1, 0.08, xf-0.05, Y+0.81, zz+0.24, STL); B(0.006, 0.05, 0.012, xf-0.072, Y+0.81, zz+0.24, "#1a1a1a"); };
      for(let i=0;i<3;i++){ const zz=z0+0.5+i*0.72, Y=y+0.915;
        RB(0.68, 0.9, 0.66, x1-0.36, y+0.45, zz, BODY, 0, 0.045); RB(0.68, 0.9, 0.66, x1-0.36, Y+0.45, zz, BODY, 0, 0.045);
        BB(xf+0.02, x1-0.02, y+0.9, Y, zz-0.3, zz+0.3, "#3a3c3e");
        panel(y, zz, true); panel(Y, zz, false);
        // the washer: a chrome ring, its dark glass bowed out, the handle; the kick plate
        ent(new T.TorusGeometry(0.2, 0.028, 10, 32), xf-0.02, y+0.42, zz, CHR, 0, Math.PI/2, 0);
        ent(new T.SphereGeometry(0.3, 20, 8, 0, Math.PI*2, 0, 0.55), xf+0.2456, y+0.42, zz, GLS, 0, 0, Math.PI/2);
        B(0.02, 0.1, 0.03, xf-0.05, y+0.42, zz+0.21, CHR); B(0.012, 0.08, 0.6, xf-0.008, y+0.05, zz, "#5a5c5e");
        // the dryer: a bigger ring, flat glass, the vent under it
        ent(new T.TorusGeometry(0.24, 0.025, 10, 36), xf-0.02, Y+0.42, zz, CHR, 0, Math.PI/2, 0);
        C(0.215, 0.012, xf-0.012, Y+0.42, zz, GLS, 28, 0, 0, Math.PI/2); B(0.02, 0.1, 0.03, xf-0.05, Y+0.42, zz+0.25, CHR);
        for(let k=0;k<3;k++) B(0.006, 0.008, 0.4, xf-0.008, Y+0.1+k*0.03, zz, "#4a4c4e"); }
      sign(0.9, 0.26, (c, Wd, Hh)=>{ c.fillStyle="#2a3a5a"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#d8d0c0"; fitText(c, "WASH $2.00 · DRY $1.50", Wd*0.8, Hh*0.45, Wd/2, Hh/2, "800"); }, x1-0.012, y+2.1, z0+1.22, -Math.PI/2, false, 300); }

    // ---- the gym: two treadmills facing the mirror, an elliptical, a bike, a bench, the dumbbells, a cooler, a ball, the TV ----
    { const GZ0=bz0(14)+PT/2, GZ1=bz1(14)-PT/2, zn=GZ0+0.53, zs=GZ1-0.55;
      const tread=(x, z)=>{ RB(1.9, 0.2, 0.82, x, y+0.1, z, DKG, 0, 0.04); BB(x-0.8, x+0.62, y+0.2, y+0.214, z-0.25, z+0.25, "#141414");
        for(const s of [-1, 1]) RB(1.5, 0.05, 0.12, x-0.08, y+0.224, z+s*0.33, "#3a3c3e", 0, 0.02);
        for(const s of [-1, 1]){ tubeE(V3(x+0.78, y+0.2, z+s*0.34), V3(x+0.66, y+1.2, z+s*0.34), 0.03, STL); tubeE(V3(x+0.66, y+1.05, z+s*0.34), V3(x+0.2, y+1.02, z+s*0.34), 0.018, STL); }
        RB(0.26, 0.3, 0.74, x+0.7, y+1.3, z, DKG, 0, 0.03); push("ec_cool", boxGeo(0.006, 0.14, 0.26), x+0.562, y+1.32, z, 0, "#4ab8e8");
        addCol(x-0.95, x+0.95, z-0.41, z+0.41, y-0.05, y+1.45); };
      tread(-17.65, zn); tread(-15.4, zn);
      { const x=-18.0, z=zs; RB(1.6, 0.12, 0.5, x, y+0.06, z, DKG, 0, 0.03); RB(0.3, 0.5, 0.32, x+0.65, y+0.37, z, "#3a3c3e", 0, 0.06);
        for(const s of [-1, 1]){ B(0.34, 0.03, 0.12, x-0.1, y+0.36, z+s*0.13, "#1a1a1a"); tubeE(V3(x-0.1, y+0.37, z+s*0.13), V3(x+0.5, y+0.42, z+s*0.13), 0.02, STL);
          tubeE(V3(x+0.12, y+0.005, z+s*0.30), V3(x+0.36, y+1.6, z+s*0.30), 0.018, STL); }   // (round 67: the rack's uprights from the floor, clear of the bench)
        tubeE(V3(x+0.65, y+0.6, z), V3(x+0.58, y+1.28, z), 0.03, STL); RB(0.12, 0.2, 0.32, x+0.58, y+1.36, z, DKG, 0, 0.02);
        push("ec_cool", boxGeo(0.006, 0.1, 0.18), x+0.517, y+1.37, z, 0, "#4ab8e8"); addCol(x-0.82, x+0.82, z-0.3, z+0.3, y-0.05, y+1.6); }
      { const x=-16.0, z=zs; B(1.0, 0.06, 0.5, x, y+0.03, z, DKG); tubeE(V3(x-0.35, y+0.06, z), V3(x-0.25, y+0.9, z), 0.03, STL); tubeE(V3(x-0.25, y+0.55, z), V3(x+0.35, y+0.4, z), 0.03, STL);
        tubeE(V3(x+0.35, y+0.06, z), V3(x+0.4, y+1.05, z), 0.03, STL); RB(0.28, 0.07, 0.22, x-0.25, y+0.94, z, "#1a1a1a", 0, 0.03);
        C(0.25, 0.05, x+0.3, y+0.35, z, "#3a3c3e", 24, Math.PI/2, 0, 0); tubeE(V3(x+0.4, y+1.05, z-0.25), V3(x+0.4, y+1.05, z+0.25), 0.016, STL);
        RB(0.1, 0.14, 0.22, x+0.36, y+1.14, z, DKG, 0, 0.02); push("ec_amber", boxGeo(0.006, 0.08, 0.16), x+0.307, y+1.15, z, 0, "#e8a04a");
        addCol(x-0.52, x+0.52, z-0.27, z+0.27, y-0.05, y+1.15); }
      { const x=-14.0, z=zs; RB(1.2, 0.08, 0.3, x, y+0.45, z, "#1a1a1a", 0, 0.03); for(const s of [-1, 1]){ B(0.06, 0.41, 0.06, x+s*0.45, y+0.205, z, STL); B(0.06, 0.04, 0.4, x+s*0.45, y+0.02, z, STL); }
        addCol(x-0.62, x+0.62, z-0.22, z+0.22, y-0.05, y+0.5); }
      // the dumbbells, light to heavy, on a two-tier rack before the mirror
      { const rx=XI1-0.28, za=-3692.35, zb=-3690.45;
        for(const [ty, tx] of [[y+0.48, rx+0.06],[y+0.82, rx-0.06]]){ B(0.34, 0.03, zb-za, tx, ty, (za+zb)/2, "#3a3c3e");
          for(let k=0;k<6;k++){ const zz=za+0.16+k*0.32, hr=0.04+k*0.006; C(0.014, 0.16, tx, ty+0.045, zz, STL, 8, 0, 0, Math.PI/2);
            for(const s of [-1, 1]) C(hr, 0.06, tx+s*0.1, ty+0.015+hr, zz, "#1c1c1c", 6, 0, 0, Math.PI/2); } }
        for(const zz of [za+0.05, zb-0.05]) for(const s of [-1, 1]) B(0.04, 0.84, 0.04, rx+s*0.16, y+0.42, zz, "#3a3c3e");
        addCol(rx-0.24, XI1, za, zb, y-0.05, y+0.95); }
      { const cx=RE0+0.25, cz=GZ1-0.3; RB(0.3, 1.0, 0.3, cx, y+0.5, cz, "#a8a8a2", 0, 0.03); C(0.13, 0.42, cx, y+1.22, cz, "#7aa0c0", 18); B(0.04, 0.04, 0.05, cx+0.16, y+0.88, cz, STL);
        addCol(cx-0.16, cx+0.16, cz-0.16, cz+0.16, y-0.05, y+1.44); }
      ent(new T.SphereGeometry(0.33, 20, 14), -12.4, y+0.33, GZ1-0.45, "#3a6a9a"); addCol(-12.73, -12.07, GZ1-0.78, GZ1-0.12, y-0.05, y+0.66);
      B(0.05, 0.52, 0.9, XI1-0.03, y+1.95, GZ1-0.6, "#141414");
      sign(0.82, 0.46, (c, Wd, Hh)=>{ const g=c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, "#3a6a2a"); g.addColorStop(1, "#2a4a1e"); c.fillStyle=g; c.fillRect(0, 0, Wd, Hh);
          c.strokeStyle="#c8d0b8"; c.lineWidth=2; c.strokeRect(Wd*0.1, Hh*0.15, Wd*0.8, Hh*0.7); c.beginPath(); c.moveTo(Wd/2, Hh*0.15); c.lineTo(Wd/2, Hh*0.85); c.stroke();
          c.fillStyle="#1a1a2a"; c.fillRect(0, Hh*0.84, Wd, Hh*0.16); c.fillStyle="#d8d0c0"; fitText(c, "ERIE 2  ·  MEADVILLE 1  ·  3RD", Wd*0.8, Hh*0.1, Wd/2, Hh*0.92, "700"); }, XI1-0.062, y+1.95, GZ1-0.6, -Math.PI/2, true, 320); }

    // ---- the breakfast room's station along its north wall, west of the buffet: waffle irons, juice, cereal ----
    { const sz=MZ+0.32, sx0=-18.7, sx1=-16.0, scx=(sx0+sx1)/2, T0=y+0.93;
      RB(sx1-sx0, 0.88, 0.6, scx, y+0.44, sz, "#5a3e2a", 0, 0.03); RB(sx1-sx0+0.06, 0.05, 0.66, scx, y+0.905, sz+0.02, "#bcb4a4", 0, 0.015);
      for(const wx of [sx0+0.3, sx0+0.75]){ RB(0.3, 0.1, 0.34, wx, T0+0.05, sz+0.04, "#2a2c2e", 0, 0.02); C(0.13, 0.04, wx, T0+0.12, sz+0.04, "#3a3c3e", 18); B(0.18, 0.03, 0.04, wx, T0+0.11, sz+0.23, "#1a1a1a"); }
      C(0.09, 0.3, sx0+1.12, T0+0.15, sz-0.08, "#d8c8a0", 16); C(0.095, 0.03, sx0+1.12, T0+0.315, sz-0.08, "#8a8e92", 16);
      for(const [jx, jc] of [[scx+0.15, "#d8882a"],[scx+0.45, "#7a2a4a"]]){ RB(0.24, 0.06, 0.26, jx, T0+0.03, sz, STL, 0, 0.015); C(0.1, 0.36, jx, T0+0.24, sz, jc, 18); C(0.105, 0.03, jx, T0+0.435, sz, STL, 18);
        B(0.04, 0.05, 0.04, jx, T0+0.1, sz+0.12, "#1a1a1a"); }
      { const cx2=sx1-0.38; B(0.66, 0.5, 0.2, cx2, T0+0.25, sz-0.12, "#2a2c2e");
        for(let i=0;i<3;i++){ const ex=cx2-0.2+i*0.2; C(0.08, 0.4, ex, T0+0.72, sz-0.12, ["#c8a050","#8a5a2a","#d8b878"][i], 16); C(0.085, 0.04, ex, T0+0.94, sz-0.12, "#2a2c2e", 16);
          B(0.06, 0.06, 0.08, ex, T0+0.47, sz-0.0, "#3a3c3e"); } }
      for(let i=0;i<5;i++) C(0.075-i*0.002, 0.03, sx1-0.35, T0+0.015+i*0.03, sz+0.2, "#c8bca4", 16);
      addCol(sx0, sx1, MZ, MZ+0.66, y-0.05, y+0.95);
      sign(1.6, 0.32, (c, Wd, Hh)=>{ c.fillStyle="#3a2a1e"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#d8c8a0"; fitText(c, "WAFFLES · JUICE · CEREAL", Wd*0.8, Hh*0.5, Wd/2, Hh/2, "700", "Georgia, serif"); },
        scx, y+2.0, MZ+0.025, 0, false); }

  }

  /* ---- round 61: the lobby taken further. A round wool rug under the drum's table and a runner from it to the desk, the
     high ceiling coffered between its beams, the key cubbies and three clocks on the wall behind the desk, an orchid and a
     bowl of apples on the desk's stone, and a family checking in with their cases ---- */
  { const y=FF, xi0=LB.x0+WT, xi1=LB.x1-WT, zl0=LB.z0+WT, zl1=LB.z1-WT, BRZ="#8a6a3a", WDK="#2e1e14";
    const rug=(geo, x, z, lift, po, S, draw)=>{ const c=cvs(S, S), g=c.getContext("2d"); draw(g, S); const t=new T.CanvasTexture(c); t.anisotropy=4;
      const m=new T.Mesh(geo, new T.MeshStandardMaterial({map:t, roughness:0.95, polygonOffset:true, polygonOffsetFactor:po, polygonOffsetUnits:po}));
      m.rotation.x=-Math.PI/2; m.position.set(x, y+lift, z); m.receiveShadow=true; m.matrixAutoUpdate=false; m.updateMatrix(); scene.add(m); };
    // (a medallion in deep blue and rust on cream-tan, a border of two bands)
    rug(new T.CircleGeometry(1.45, 56), -37.0, -3704.4, 0.012, -3, 512, (g, S)=>{ const R=S/2; g.fillStyle="#b8a888"; g.fillRect(0, 0, S, S);
      for(const [r, c] of [[1.0, "#3a2a2a"],[0.95, "#8a3a2a"],[0.9, "#2a3a5a"],[0.86, "#c8b898"],[0.42, "#2a3a5a"],[0.36, "#8a3a2a"],[0.2, "#d8c8a0"]]){ g.fillStyle=c; g.beginPath(); g.arc(R, R, R*r, 0, 7); g.fill(); }
      g.strokeStyle="#7a5a3a"; g.lineWidth=S*0.008; for(let k=0;k<16;k++){ const a=k*Math.PI/8; g.beginPath(); g.ellipse(R+Math.cos(a)*R*0.62, R+Math.sin(a)*R*0.62, R*0.13, R*0.06, a, 0, 7); g.stroke(); }
      g.globalAlpha=0.12; for(let k=0;k<2400;k++){ g.fillStyle=k%2 ? "#000" : "#fff"; g.fillRect((k*73)%S, (k*151)%S, 2, 2); } g.globalAlpha=1; });
    rug(new T.PlaneGeometry(1.2, 7.4), -37.0, -3698.75, 0.016, -4, 256, (g, S)=>{ g.fillStyle="#7a2a22"; g.fillRect(0, 0, S, S);
      g.fillStyle="#2a3a5a"; g.fillRect(S*0.06, 0, S*0.06, S); g.fillRect(S*0.88, 0, S*0.06, S); g.fillStyle="#c8b088"; g.fillRect(S*0.15, 0, S*0.02, S); g.fillRect(S*0.83, 0, S*0.02, S);
      for(let k=0;k<8;k++){ const yy=(k+0.5)*S/8; g.fillStyle="#c8a868"; g.beginPath(); g.moveTo(S/2, yy-S*0.05); g.lineTo(S*0.66, yy); g.lineTo(S/2, yy+S*0.05); g.lineTo(S*0.34, yy); g.fill();
        g.fillStyle="#2a3a5a"; g.beginPath(); g.arc(S/2, yy, S*0.02, 0, 7); g.fill(); } });
    // the coffers: a moulded frame round each bay of the ceiling between the beams, a little lower than the ceiling, and a rosette
    { const BZ=[zl0, -3710.4, -3706.9, -3703.4, -3699.9, -3696.4, -3692.9, zl1];
      for(let i=0;i<BZ.length-1;i++){ const a=BZ[i]+(i ? 0.11 : 0)+0.32, b=BZ[i+1]-(i<BZ.length-2 ? 0.11 : 0)-0.32, x0=xi0+0.42, x1=xi1-0.42; if(b-a<0.6) continue;
        BB(x0, x1, LCE-0.07, LCE+0.004, a, a+0.09, "#b8aa90"); BB(x0, x1, LCE-0.07, LCE+0.004, b-0.09, b, "#b8aa90");
        BB(x0, x0+0.094, LCE-0.074, LCE+0.004, a+0.09, b-0.09, "#b8aa90"); BB(x1-0.094, x1, LCE-0.074, LCE+0.004, a+0.09, b-0.09, "#b8aa90");
        if(i!==3) C(0.16, 0.03, (xi0+xi1)/2, LCE-0.012, (a+b)/2, "#c8baa0", 24); } }
    // the key cubbies behind the desk, west of the window: a walnut case of pigeonholes, a key or a letter in some
    { const xa=-40.55, xb=-38.85, ya=y+1.05, yb=y+2.25, zb=zl1-0.004, zf=zl1-0.3, nx=6, ny=5, cw=(xb-xa)/nx, ch=(yb-ya)/ny;
      BB(xa, xb, ya, yb, zb-0.02, zb, WDK);
      for(let j=0;j<=ny;j++) BB(xa, xb, ya+j*ch-0.01, ya+j*ch+0.01, zf+0.004, zb-0.02, "#4a3222");
      for(let i=0;i<=nx;i++) BB(xa+i*cw-0.01, xa+i*cw+0.01, ya-0.01, yb+0.01, zf, zb-0.02, "#4a3222");
      const q=_trng(6161); for(let i=0;i<nx;i++) for(let j=0;j<ny;j++){ const r=q(), cx=xa+(i+0.5)*cw, cy=ya+j*ch+0.01;
        if(r<0.45){ BB(cx-0.008, cx+0.008, cy+0.06, cy+0.13, zf+0.06, zf+0.064, BRZ); BB(cx-0.022, cx+0.022, cy+0.005, cy+0.06, zf+0.06, zf+0.066, "#7a2a22"); }
        else if(r<0.65) BB(cx-0.1, cx+0.1, cy+0.004, cy+0.12, zf+0.08, zf+0.088, "#d8ccb0"); }
      addCol(xa, xb, zf, zl1, ya, yb); }
    // three clocks east of the window: here, and two far off, a brass plate under each
    { const CL=[["ELK CREEK", 0],["LONDON", 5],["TOKYO", 14]];
      CL.forEach(([nm, off], k)=>{ const x=-34.85+k*0.5, cy=y+2.45, zf=zl1-0.03;
        C(0.15, 0.04, x, cy, zf+0.01, BRZ, 28, Math.PI/2, 0, 0);
        sign(0.26, 0.26, (c, Wd, Hh)=>{ c.fillStyle="#e0d6c0"; c.beginPath(); c.arc(Wd/2, Hh/2, Wd/2, 0, 7); c.fill(); c.fillStyle="#2a2018";
          for(let h=0;h<12;h++){ const a=h*Math.PI/6; c.fillRect(Wd/2+Math.sin(a)*Wd*0.4-2, Hh/2-Math.cos(a)*Hh*0.4-2, 4, 4); }
          const hr=(10+off)%12+0.25, mn=15; c.lineCap="round"; c.strokeStyle="#2a2018";
          c.lineWidth=Wd*0.04; c.beginPath(); c.moveTo(Wd/2, Hh/2); c.lineTo(Wd/2+Math.sin(hr*Math.PI/6)*Wd*0.24, Hh/2-Math.cos(hr*Math.PI/6)*Hh*0.24); c.stroke();
          c.lineWidth=Wd*0.025; c.beginPath(); c.moveTo(Wd/2, Hh/2); c.lineTo(Wd/2+Math.sin(mn*Math.PI/30)*Wd*0.36, Hh/2-Math.cos(mn*Math.PI/30)*Hh*0.36); c.stroke(); },
          x, cy, zf-0.012, Math.PI, false, 160);
        B(0.4, 0.07, 0.012, x, y+2.2, zl1-0.008, BRZ);
        sign(0.36, 0.055, (c, Wd, Hh)=>{ c.fillStyle="#9a7a42"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#2e1e14"; fitText(c, nm, Wd*0.8, Hh*0.6, Wd/2, Hh/2, "700", "Georgia, serif"); }, x, y+2.2, zl1-0.026, Math.PI, false, 260); }); }
    // on the desk's stone: an orchid at the east end, a bowl of apples at the west
    { const dz=-3694.05, top=y+1.1;
      { const x=-35.75; C(0.07, 0.12, x, top+0.065, dz, "#2a3a4a", 16); C(0.064, 0.012, x, top+0.124, dz, "#3a2a1e", 14);
        for(let k=0;k<3;k++) ent(rboxGeo(0.14, 0.012, 0.05, 0.004, 2), x+(k-1)*0.04, top+0.14, dz+(k-1)*0.03, "#3e5a2e", 0, k*1.9, 0.2);
        for(const s of [-1, 1]){ const tip=V3(x+s*0.06, top+0.52, dz+s*0.02); tubeE(V3(x+s*0.01, top+0.13, dz), tip, 0.004, "#4a5a2e");
          for(let k=0;k<5;k++) ent(new T.SphereGeometry(0.028, 8, 5).scale(1, 0.7, 0.45), tip.x+s*0.05*Math.sin(k*0.6), tip.y-0.03-k*0.05, tip.z+s*0.03, k%2 ? "#d8b8d0" : "#c8a0c0", 0, s, 0); } }
      { const x=-39.05; ent(new T.CylinderGeometry(0.16, 0.08, 0.07, 20), x, top+0.04, dz, "#5a4a3a");
        for(let k=0;k<9;k++){ const a=k*2.4, r=k<6 ? 0.09 : 0.03; S2(0.04, x+Math.cos(a)*r, top+0.09+(k<6 ? 0 : 0.045), dz+Math.sin(a)*r, k%3 ? "#9a2a22" : "#7a9a3a"); } } }
    // the family checking in: father at the desk, mother with the boy, their cases on the runner's edge
    { const cases=[[-38.75, -3695.5, "#2a3a4a", 0.42, 0.64],[-38.3, -3695.95, "#8a2a2a", 0.36, 0.52],[-35.65, -3695.5, "#3a3a3a", 0.32, 0.48]];
      for(const [x, z, c, w, h] of cases){ RB(w, h, 0.24, x, y+0.05+h/2, z, c, 0.1, 0.03); for(const s of [-1, 1]) C(0.025, 0.03, x+s*(w/2-0.05), y+0.025, z, "#1a1a1a", 10, 0, 0, Math.PI/2);
        tubeE(V3(x-0.08, y+0.05+h, z), V3(x-0.08, y+0.3+h, z), 0.008, "#2a2a2a"); tubeE(V3(x+0.08, y+0.05+h, z), V3(x+0.08, y+0.3+h, z), 0.008, "#2a2a2a"); tubeE(V3(x-0.08, y+0.3+h, z), V3(x+0.08, y+0.3+h, z), 0.012, "#2a2a2a");
        addCol(x-w/2, x+w/2, z-0.14, z+0.14, y-0.05, y+0.05+h); } }
  }
  /* ---- round 62: the great room laid out as rooms within a room. North to south: the pantry along the north wall (round 60's);
     the lounge on its rug (two sofas face to face over a low table, a chair at each end, lamps); the way through from the link
     to the elevators kept clear on its runner; the work table under its pendants; the business corner against the break room's
     wall; the TV nook in the south-east corner. The long high table and its stools by the staff door are gone. In the lobby,
     a pair of wingbacks wait in the corner by the desk ---- */
  { const y=FF, WAL="#4a3222", WDK="#2e1e14", BRZ="#8a6a3a", DKG="#26282a", STL="#8a8e92", GVOL=[XI0, CX1, bz0(9)+PT/2, bz1(14)-PT/2, y-0.2, y+CH];
    const rug=(w, d, x, z, lift, po, S, draw)=>{ const c=cvs(S, Math.round(S*d/w)), g=c.getContext("2d"); draw(g, c.width, c.height); const t=new T.CanvasTexture(c); t.anisotropy=4;
      const m=new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({map:t, roughness:0.95, polygonOffset:true, polygonOffsetFactor:po, polygonOffsetUnits:po}));
      m.rotation.x=-Math.PI/2; m.position.set(x, y+lift, z); m.receiveShadow=true; m.matrixAutoUpdate=false; m.updateMatrix(); scene.add(m); };
    const border=(g, W, H, ground, bands)=>{ g.fillStyle=ground; g.fillRect(0, 0, W, H); let k=0;
      for(const [c, t] of bands){ g.strokeStyle=c; g.lineWidth=t; g.strokeRect(k+t/2, k+t/2, W-2*k-t, H-2*k-t); k+=t+4; }
      g.globalAlpha=0.1; for(let i=0;i<3000;i++){ g.fillStyle=i%2 ? "#000" : "#fff"; g.fillRect((i*73)%W, (i*151)%H, 2, 2); } g.globalAlpha=1; };
    // a sofa (or an armchair, w 0.9) facing (−sin yw, −cos yw): its seats, the back behind them, the arms
    const sofa=(x, z, yw, w, cc, label)=>{ const fx=-Math.sin(yw), fz=-Math.cos(yw), c2=Math.cos(yw), s2=Math.sin(yw);
      ent(rboxGeo(w, 0.42, 0.86, 0.06, 2), x, y+0.21, z, cc, 0, yw, 0); ent(rboxGeo(w, 0.52, 0.2, 0.06, 2), x-fx*0.33, y+0.67, z-fz*0.33, cc, 0, yw, 0);
      for(const s of [-1, 1]) ent(rboxGeo(0.18, 0.26, 0.82, 0.05, 2), x+s*(w/2-0.09)*c2, y+0.54, z-s*(w/2-0.09)*s2, cc, 0, yw, 0);
      const hx=Math.abs(c2)*w/2+Math.abs(s2)*0.43, hz=Math.abs(s2)*w/2+Math.abs(c2)*0.43; addCol(x-hx, x+hx, z-hz, z+hz, y-0.05, y+0.62);
      const n=Math.max(1, Math.round(w/0.75)); for(let i=0;i<n;i++){ const o=(i-(n-1)/2)*0.62; addSeat(x+o*c2+fx*0.06, z-o*s2+fz*0.06, y, yw, label); } };
    // a wooden chair facing (−sin yw, −cos yw)
    const chair=(x, z, yw, cc, label)=>{ const fx=-Math.sin(yw), fz=-Math.cos(yw), c2=Math.cos(yw), s2=Math.sin(yw);
      RB(0.44, 0.06, 0.44, x, y+0.46, z, cc, yw, 0.02); B(0.42, 0.46, 0.05, x-fx*0.2, y+0.75, z-fz*0.2, cc, yw);
      for(const [a, b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) B(0.035, 0.44, 0.035, x+(a*c2+b*s2)*0.18, y+0.22, z+(-a*s2+b*c2)*0.18, WDK);
      addCol(x-0.22, x+0.22, z-0.22, z+0.22, y-0.05, y+0.48); addSeat(x, z, y, yw, label); };
    const lampT=(x, z, top)=>{ C(0.07, 0.32, x, top+0.16, z, "#3a4a5a", 14); C(0.012, 0.1, x, top+0.37, z, BRZ, 8);
      push("ec_glow", new T.CylinderGeometry(0.12, 0.16, 0.22, 18, 1, true), x, top+0.52, z, 0, "#f0d0a0");
      LAMPS.push({x:x, y:top+0.5, z:z, color:0xffcf98, intensity:0.28, dist:4.5, decay:1.6, indoor:true, vol:GVOL}); };
    const sideT=(x, z)=>{ C(0.24, 0.03, x, y+0.56, z, WAL, 20); C(0.03, 0.54, x, y+0.28, z, WDK, 8); C(0.16, 0.02, x, y+0.01, z, WDK, 14);
      addCol(x-0.25, x+0.25, z-0.25, z+0.25, y-0.05, y+0.6); lampT(x, z, y+0.575); };
    const drum=(x, z, hy, r)=>{ tubeE(V3(x, y+CH+0.01, z), V3(x, hy+0.12, z), 0.006, "#2a2624");
      push("ec_glow", new T.CylinderGeometry(r, r, 0.24, 28, 1, true), x, hy, z, 0, "#f2c890");
      for(const s of [-1, 1]) ent(new T.TorusGeometry(r+0.004, 0.008, 6, 32), x, hy+s*0.12, z, BRZ, Math.PI/2, 0, 0);
      push("ec_glow", new T.CircleGeometry(r-0.01, 24), x, hy-0.1, z, 0, "#d8b484", Math.PI/2);
      LAMPS.push({x:x, y:hy-0.2, z:z, color:0xffd2a0, intensity:0.5, dist:8, decay:1.5, indoor:true, vol:GVOL}); };

    // ---- the lounge: the rug, two sofas face to face, a chair at each end, the low table, lamps either end of the north sofa ----
    const LX=-26.1, LZ=-3706.25;
    rug(5.4, 4.5, LX, LZ, 0.012, -3, 640, (g, W, H)=>{ border(g, W, H, "#8a7a62", [["#3a2a2a", 10],["#7a3a2a", 6],["#c8b898", 3]]);
      g.strokeStyle="#5a4a3a"; g.lineWidth=3; for(let i=1;i<9;i++){ g.beginPath(); g.moveTo(W*i/9, H*0.12); g.lineTo(W*i/9, H*0.88); g.stroke(); }
      g.fillStyle="#2a3a5a"; for(let i=0;i<8;i++) for(let j=0;j<5;j++){ g.beginPath(); g.arc(W*(i+0.5+0.5)/9, H*(0.2+j*0.15), 5, 0, 7); g.fill(); } });
    sofa(LX, LZ-1.9, Math.PI, 2.2, "#4a5a6a", "THE SOFA IN THE GREAT ROOM"); sofa(LX, LZ+1.9, 0, 2.2, "#5a4a3e", "THE SOFA IN THE GREAT ROOM");
    sofa(LX-2.25, LZ, -Math.PI/2, 0.9, "#8aa0b4", "A CHAIR IN THE GREAT ROOM"); sofa(LX+2.25, LZ, Math.PI/2, 0.9, "#8aa0b4", "A CHAIR IN THE GREAT ROOM");
    RB(1.3, 0.4, 0.66, LX, y+0.2, LZ, WAL, 0, 0.03); B(1.2, 0.02, 0.56, LX, y+0.41, LZ, WDK); addCol(LX-0.65, LX+0.65, LZ-0.33, LZ+0.33, y-0.05, y+0.42);
    for(let i=0;i<3;i++) RB(0.28, 0.04, 0.2, LX-0.3, y+0.44+i*0.04, LZ+0.05, ["#2a3a4a","#6a2a22","#c8b890"][i], 0.2*i, 0.008);
    C(0.1, 0.12, LX+0.35, y+0.48, LZ-0.05, "#3a5a6a", 16); for(let i=0;i<6;i++) ent(new T.SphereGeometry(0.06, 8, 6), LX+0.35+Math.cos(i)*0.06, y+0.6+0.03*(i%2), LZ-0.05+Math.sin(i)*0.06, i%2 ? "#3e5a2e" : "#c8a8c8");
    sideT(LX-1.5, LZ-1.95); sideT(LX+1.5, LZ-1.95);
    drum(LX, LZ, y+2.15, 0.45);
    // ---- the way through: a runner from the link's threshold to the corridor, kept clear ----
    rug(7.6, 1.3, -25.45, -3701.6, 0.012, -3, 512, (g, W, H)=>{ border(g, W, H, "#6a2a22", [["#2a3a5a", 8],["#c8b088", 3]]);
      g.fillStyle="#c8a868"; for(let i=0;i<12;i++){ const xx=W*(i+0.5)/12; g.beginPath(); g.moveTo(xx-H*0.18, H/2); g.lineTo(xx, H*0.3); g.lineTo(xx+H*0.18, H/2); g.lineTo(xx, H*0.7); g.fill(); } });
    // ---- the work table: walnut on two trestles, six chairs, a lamp and a power strip down its middle; two pendants over it ----
    { const tx=-26.2, tz=-3697.6, TL=4.4;
      RB(TL, 0.05, 0.95, tx, y+0.75, tz, WAL, 0, 0.012);
      for(const s of [-1, 1]){ B(0.08, 0.7, 0.7, tx+s*(TL/2-0.5), y+0.375, tz, WDK); B(0.1, 0.04, 0.85, tx+s*(TL/2-0.5), y+0.02, tz, WDK); }
      B(TL-1.1, 0.06, 0.06, tx, y+0.3, tz, WDK);
      addCol(tx-TL/2, tx+TL/2, tz-0.48, tz+0.48, y-0.05, y+0.78);
      B(1.6, 0.03, 0.08, tx, y+0.79, tz, "#2a2c2e"); for(let i=0;i<6;i++) B(0.03, 0.006, 0.03, tx-0.6+i*0.24, y+0.808, tz, "#8a8e92");
      for(const cx of [-1.5, 0, 1.5]){ chair(tx+cx, tz-0.74, Math.PI, "#5a4030", "A CHAIR AT THE WORK TABLE"); chair(tx+cx, tz+0.74, 0, "#5a4030", "A CHAIR AT THE WORK TABLE"); }
      // (two laptops open where the guests sit, a mug, a notebook)
      for(const [lx, s] of [[tx-1.5, 1],[tx+1.5, -1]]){ const lz=tz+s*0.28; B(0.32, 0.015, 0.22, lx, y+0.783, lz, "#3a3c3e");
        B(0.32, 0.21, 0.012, lx, y+0.88, lz-s*0.115, "#2a2c2e", 0, -s*0.25); B(0.29, 0.18, 0.004, lx, y+0.88, lz-s*0.108, "#2a4a6a", 0, -s*0.25); }
      C(0.04, 0.09, tx+0.4, y+0.82, tz-0.3, "#c8b890", 12); BB(tx-0.4, tx-0.18, y+0.776, y+0.79, tz+0.2, tz+0.36, "#7a2a22");
      drum(tx-1.1, tz, y+2.0, 0.3); drum(tx+1.1, tz, y+2.0, 0.3); }
    // ---- the business corner: two carrels against the break room's wall, a computer and a lamp in each, a printer between ----
    { const PZ=-3694.2, wz=PZ-0.05;
      for(const [cx, nm] of [[-29.0, "GUEST COMPUTER"],[-27.75, "GUEST COMPUTER"]]){
        RB(1.1, 0.04, 0.6, cx, y+0.75, wz-0.31, WAL, 0, 0.01); for(const s of [-1, 1]) B(0.04, 0.73, 0.58, cx+s*0.52, y+0.365, wz-0.31, WDK);
        B(1.1, 0.5, 0.03, cx, y+1.04, wz-0.035, WDK); for(const s of [-1, 1]) B(0.03, 0.5, 0.36, cx+s*0.535, y+1.04, wz-0.2, WDK);
        addCol(cx-0.56, cx+0.56, wz-0.62, wz, y-0.05, y+0.78);
        B(0.5, 0.32, 0.03, cx, y+1.06, wz-0.14, "#1a1c1e"); B(0.46, 0.28, 0.006, cx, y+1.06, wz-0.157, "#2a4a6a"); B(0.06, 0.18, 0.06, cx, y+0.86, wz-0.13, "#1a1c1e");
        B(0.42, 0.02, 0.14, cx, y+0.78, wz-0.38, "#2a2c2e"); RB(0.06, 0.03, 0.1, cx+0.3, y+0.785, wz-0.38, "#2a2c2e", 0, 0.01);
        chair(cx, wz-0.95, Math.PI, "#3a4a5a", "A GUEST COMPUTER");
        sign(0.4, 0.1, (c, Wd, Hh)=>{ c.fillStyle="#2e2018"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#e0c48a"; fitText(c, nm, Wd*0.8, Hh*0.55, Wd/2, Hh/2, "700", "Georgia, serif"); }, cx, y+1.35, wz-0.045, Math.PI, false, 200); }
      RB(0.42, 0.22, 0.34, -28.37, y+0.88, wz-0.3, "#3a3c3e", 0, 0.02); B(0.16, 0.012, 0.22, -28.37, y+0.996, wz-0.32, "#d8d0c0");
      drum(-28.37, wz-0.6, y+2.1, 0.26);
      sign(1.0, 0.2, (c, Wd, Hh)=>{ c.fillStyle="#2e2018"; c.fillRect(0, 0, Wd, Hh); c.fillStyle="#e0c48a"; fitText(c, "BUSINESS CORNER", Wd*0.8, Hh*0.55, Wd/2, Hh/2, "700", "Georgia, serif"); }, -28.37, y+2.0, wz-0.03, Math.PI, false, 360); }
    // ---- the TV nook in the south-east corner: the set on its console, a sofa facing it, a chair turned to it, a rug ----
    { const tx=-23.9, ZW=bz1(14)-PT/2;
      rug(3.2, 2.6, tx, ZW-2.0, 0.012, -3, 384, (g, W, H)=>{ border(g, W, H, "#5a6a5a", [["#2a2a2a", 8],["#c8b898", 3]]);
        g.strokeStyle="#4a5a4a"; g.lineWidth=2; for(let i=1;i<12;i++){ g.beginPath(); g.moveTo(W*0.08, H*i/12); g.lineTo(W*0.92, H*i/12); g.stroke(); } });
      RB(1.8, 0.5, 0.44, tx, y+0.25, ZW-0.25, WAL, 0, 0.02); for(const s of [-1, 1]) B(0.8, 0.36, 0.012, tx+s*0.43, y+0.27, ZW-0.474, WDK);
      addCol(tx-0.9, tx+0.9, ZW-0.47, ZW, y-0.05, y+0.52);
      B(1.3, 0.76, 0.05, tx, y+1.35, ZW-0.05, "#141414"); B(1.24, 0.7, 0.006, tx, y+1.35, ZW-0.077, "#1e2e3a");
      B(0.6, 0.08, 0.1, tx, y+0.54, ZW-0.25, "#1a1a1a"); RB(0.2, 0.1, 0.2, tx-0.6, y+0.55, ZW-0.25, "#5a7a8a", 0, 0.03);
      sofa(tx, ZW-3.0, Math.PI, 2.2, "#3a5048", "THE SOFA BY THE TV");
      { const ax=-22.0, az=ZW-2.1, yw=Math.atan2(-(tx-ax), -(ZW-az)); sofa(ax, az, yw, 0.9, "#8a6a4a", "A CHAIR BY THE TV"); }
      sideT(tx-1.45, ZW-3.05); }
    LAMPS.push({x:-23.9, y:y+2.3, z:-3691.0, color:0xffd2a0, intensity:0.45, dist:7, decay:1.5, indoor:true, vol:GVOL});

    // ---- the lobby: two wingbacks in the corner east of the desk, a lamp table between ----
    { const wx=LB.x1-WT-0.6;
      const wing=(z, cc)=>{ const yw=Math.PI/2; sofa(wx, z, yw, 0.86, cc, "A CHAIR BY THE DESK");
        ent(rboxGeo(0.12, 0.4, 0.3, 0.04, 2), wx+0.36, y+1.02, z-0.33, cc, 0, yw, 0); ent(rboxGeo(0.12, 0.4, 0.3, 0.04, 2), wx+0.36, y+1.02, z+0.33, cc, 0, yw, 0);
        ent(rboxGeo(0.2, 0.38, 0.84, 0.05, 2), wx+0.33, y+1.08, z, cc, 0, 0, 0); };
      wing(-3694.95, "#6a2a2a"); wing(-3692.45, "#6a2a2a");
      C(0.26, 0.03, wx-0.05, y+0.6, -3693.7, WAL, 20); C(0.03, 0.58, wx-0.05, y+0.3, -3693.7, WDK, 8); C(0.17, 0.02, wx-0.05, y+0.01, -3693.7, WDK, 14);
      addCol(wx-0.32, wx+0.22, -3693.98, -3693.42, y-0.05, y+0.62); lampT(wx-0.05, -3693.7, y+0.615);
    }
  }
  function S2(r, x, yy, z, c){ ent(new T.SphereGeometry(r, 10, 7), x, yy, z, c); }

  /* ---- the cars: guests' cars, fuller by the doors; the shuttle under the porte-cochère ---- */
  if(typeof parked==="function"){ let sd=168168; const rng01=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
    const PAINTS=["#5a1a1e","#2a3a5a","#6a6c70","#4a4c50","#1e2a44","#a89a7a","#3a4a3a","#2a2a2e","#7a6a5a","#8a8e92","#4a2a2a","#9a8a64"];
    let n=0, cop=null; for(const [x, z, yaw] of STALLS){ const near=Math.abs(z-EZ)/40, p=0.42-0.28*near-(x>0 ? 0.12 : 0); if(rng01()>p || n>=44){ if(!cop || Math.abs(z-EZ)<Math.abs(cop[1]-EZ)) cop=[x, z, yaw]; continue; }
      const k=rng01(), kind=k<0.45 ? 0 : k<0.75 ? 1 : k<0.9 ? 3 : 2; parked(kind, PAINTS[(rng01()*PAINTS.length)|0], x+(rng01()-0.5)*0.3, z+(rng01()-0.5)*0.25, yaw+(rng01()-0.5)*0.06, HY+0.015); n++; }
    // (a trooper off shift has a room for the night: the cruiser in the empty stall nearest the doors, round 59)
    if(cop && typeof parkCruiser==="function") parkCruiser(cop[0], cop[1], cop[2], HY+0.015+PAVE_T); }

  detailMesh(ME, new T.MeshStandardMaterial({vertexColors:true, roughness:0.62, metalness:0.12}), "14w3-hotel");
  detailMesh(RM, new T.MeshStandardMaterial({vertexColors:true, roughness:0.7, metalness:0.05}), "14w3-rooms", false);
  detailMesh(PLATES, new T.MeshStandardMaterial({map:plateTex, roughness:0.5, metalness:0.2}), "14w3-plates", false);

  /* ---- the room doors' instances ---- */
  { const im=new T.InstancedMesh(DOORG, new T.MeshStandardMaterial({vertexColors:true, roughness:0.55, metalness:0.1}), doorList.length);
    const m=new T.Matrix4(), q=new T.Quaternion(), s=V3(1,1,1), up=V3(0,1,0);
    doorList.forEach((d, i)=>{ q.setFromAxisAngle(up, d.base); m.compose(d.g.position, q, s); im.setMatrixAt(i, m); d._iv=0; });
    im.instanceMatrix.needsUpdate=true; im.castShadow=true; im.receiveShadow=true; im.name="hotel-doors";
    DOORG.boundingSphere=new T.Sphere(V3((X0+X1)/2, FF+6, (Z0+Z1)/2), 60); im.matrixAutoUpdate=false; scene.add(im);
    HOTELB.inst=im; HOTELB.doors=doorList; }

  /* ---- the people: the clerk, a guest by the fire, two at breakfast, one in the market, housekeeping upstairs, the pool, the porte-cochère ---- */
  if(typeof crowdGroup==="function"){
    const G=crowdGroup("elk creek suites", -30, -3701.6, 170);
    const look=(o)=>Object.assign({h:1.0, skin:SKINS[1], hair:HAIRS[1], shirt:"#4a6a8a", pants:"#3b4a66", shoes:"#1d1d1e"}, o);
    crowdAdd(G, {look:look({female:true, skin:SKINS[2], hair:HAIRS[0], shirt:"#2a3a5a", pants:"#2a2c30", long:true}), x:-37.0, z:-3692.9, y:FF, yaw:Math.PI, mode:"stand", sway:0.3, inside:true});
    crowdAdd(G, {look:look({skin:SKINS[0], hair:HAIRS[3], shirt:"#7a5a3a", pants:"#3b4a66", long:true}), x:-38.5+0.05*Math.sin(0.25)*-1, z:-3710.9-0.05*Math.cos(0.25), y:FF, yaw:0.25+Math.PI, mode:"sit", sitY:0.535, held:"cup", drink:true, sway:0.2});
    crowdAdd(G, {look:look({female:true, skin:SKINS[1], hair:HAIRS[2], shirt:"#c86a5a", pants:"#2a3446"}), x:-17.85, z:-3709.2, y:FF, yaw:-Math.PI/2+Math.PI, mode:"sit", sitY:0.545, held:"cup", drink:true, sway:0.2});
    crowdAdd(G, {look:look({skin:SKINS[3], hair:HAIRS[5], shirt:"#3a5a3a", pants:"#2a2c30", beard:"#1a1716"}), x:-13.95, z:-3709.2, y:FF, yaw:Math.PI/2+Math.PI, mode:"sit", sitY:0.545, sway:0.2});
    crowdAdd(G, {look:look({skin:SKINS[1], hair:HAIRS[4], shirt:"#8a8e92", pants:"#3b4a66", cap:"#2a3a5a"}), x:-25.6, z:-3712.6, y:FF, yaw:Math.PI, mode:"stand", held:"phone", sway:0.3});
    crowdAdd(G, {look:look({female:true, skin:SKINS[4], hair:HAIRS[0], shirt:"#5a6a7a", pants:"#2a2c30", long:true}), x:-20.4, z:-3727.0, y:LV[1], yaw:0, mode:"stand", sway:0.3});
    // (round 61) the family checking in: the father at the desk talking to the clerk, the mother and the boy by their cases
    crowdAdd(G, {look:look({skin:SKINS[1], hair:HAIRS[1], shirt:"#4a6a4a", pants:"#b9a27a"}), x:-37.6, z:-3694.95, y:FF, yaw:0, mode:"stand", job:"talk"});
    crowdAdd(G, {look:look({female:true, skin:SKINS[1], hair:HAIRS[2], shirt:"#8a4a6a", pants:"#2a3446", long:true}), x:-39.45, z:-3696.3, y:FF, yaw:0.6, mode:"stand", held:"phone", sway:0.3});
    crowdAdd(G, {look:look({h:0.66, skin:SKINS[1], hair:HAIRS[2], shirt:"#d8a02a", pants:"#2a3a5a", shorts:true}), x:-35.85, z:-3696.0, y:FF, yaw:-0.4, mode:"stand", sway:0.8});
    crowdAdd(G, {look:look({skin:SKINS[2], hair:HAIRS[1], shirt:"#2a5a7a", pants:"#b9a27a", shorts:true}), x:-1.0+Math.sin(Math.PI/4)*0.78, z:-3686.0+Math.cos(Math.PI/4)*0.78, y:WK, yaw:Math.PI/4+Math.PI, mode:"sit", sitY:0.52, held:"can", drink:true, sway:0.25});
    crowdAdd(G, {look:look({skin:SKINS[1], hair:HAIRS[2], shirt:"#6a2a2a", pants:"#3b4a66"}), x:-41.9, z:-3699.0, y:WK, yaw:-Math.PI/2, mode:"stand", held:"phone", sway:0.35});
    // the housekeeping cart beside her, in the 2nd floor's corridor
    { const x=-20.0, z=-3725.6, y=LV[1]; B(0.5, 0.9, 1.1, x, y+0.5, z, "#5a3e2a"); B(0.52, 0.04, 1.12, x, y+0.97, z, "#3a2a1e");
      for(let i=0;i<3;i++) B(0.44, 0.12, 0.9, x, y+0.25+i*0.26, z, ["#d0c8b4","#cfc9bc","#c8bca4"][i]); C(0.17, 0.5, x, y+0.3, z+0.7, "#2a3a6a", 12);
      addCol(x-0.28, x+0.28, z-0.6, z+0.9, y-0.05, y+1.0); }
    // (round 62) the great room: one reading on the lounge's sofa, two at the work table with laptops, one at a guest computer,
    // one watching the TV; in the lobby, a man waiting in a wingback. Each takes the seat's yaw + π, so faces the way it does
    crowdAdd(G, {look:look({female:true, skin:SKINS[0], hair:HAIRS[3], shirt:"#6a5a7a", pants:"#2a2c30", long:true}), x:-26.1+0.31, z:-3708.15+0.06, y:FF, yaw:0, mode:"sit", sitY:0.475, held:"paper", sway:0.2});
    crowdAdd(G, {look:look({skin:SKINS[2], hair:HAIRS[1], shirt:"#3a4a6a", pants:"#2a2c30"}), x:-27.7, z:-3697.6+0.74, y:FF, yaw:Math.PI, mode:"sit", sitY:0.545, sway:0.15});
    crowdAdd(G, {look:look({female:true, skin:SKINS[1], hair:HAIRS[4], shirt:"#8a6a3a", pants:"#3b4a66", long:true}), x:-24.7, z:-3697.6-0.74, y:FF, yaw:0, mode:"sit", sitY:0.545, held:"cup", drink:true, sway:0.15});
    crowdAdd(G, {look:look({skin:SKINS[3], hair:HAIRS[5], shirt:"#5a6a5a", pants:"#2a2c30", beard:"#1a1716"}), x:-29.0, z:-3694.25-0.95, y:FF, yaw:0, mode:"sit", sitY:0.545, sway:0.1});
    crowdAdd(G, {look:look({skin:SKINS[1], hair:HAIRS[2], shirt:"#c87a2a", pants:"#2a3a5a", shorts:true}), x:-23.9-0.31, z:bz1(14)-PT/2-3.0+0.06, y:FF, yaw:0, mode:"sit", sitY:0.475, held:"can", drink:true, sway:0.2});
    crowdAdd(G, {look:look({skin:SKINS[0], hair:HAIRS[1], shirt:"#4a4a4a", pants:"#5a4a3a"}), x:LB.x1-WT-0.6-0.06, z:-3692.45, y:FF, yaw:-Math.PI/2, mode:"sit", sitY:0.475, held:"phone", sway:0.2});
    // (round 59) the housekeeper on her break, a guest waiting on the dryer, one filling a bucket upstairs
    crowdAdd(G, {look:look({female:true, skin:SKINS[3], hair:HAIRS[2], shirt:"#5a7a8a", pants:"#2a2c30", long:true}), x:-28.81+0.05, z:-3690.35, y:FF, yaw:Math.PI/2, mode:"sit", sitY:0.545, held:"cup", drink:true, sway:0.2});
    crowdAdd(G, {look:look({skin:SKINS[0], hair:HAIRS[1], shirt:"#8a3a2a", pants:"#3b4a66", beard:"#5a4030"}), x:-14.55, z:-3697.775-0.05, y:FF, yaw:Math.PI, mode:"sit", sitY:0.545, held:"phone", sway:0.2});
    crowdAdd(G, {look:look({female:true, skin:SKINS[1], hair:HAIRS[4], shirt:"#3a6a5a", pants:"#2a3446", shorts:true}), x:-12.9, z:-3698.05, y:LV[2], yaw:Math.PI/2, mode:"stand", sway:0.3});
    G.bounds={x0:H.pad.x0, x1:H.pad.x1, z0:H.pad.z0, z1:H.pad.z1};
  }

  /* ---- the walk routes (tools/walk.js) ---- */
  const R=HOTELB.routes;
  const G0=LV[0]+0.3, PT0=(pts)=>({y0:G0, pts:pts});
  R["elk creek suites: the porte-cochere, the lobby, the fire, the desk, the great room"]=PT0([[-46.2,-3728.0],[-46.2,-3712.0],[-46.2,-3701.6],[-43.4,-3701.6],[-41.6,-3701.6],[-40.2,-3701.6],
    [-38.6,-3702.6],[-38.4,-3707.3],[-40.2,-3707.8],[-40.2,-3712.3],[-39.4,-3712.3],[-40.2,-3712.3],[-40.2,-3707.8],[-38.4,-3707.3],[-38.6,-3702.6],[-38.4,-3697.0],[-37.0,-3696.0],[-34.6,-3699.6],[-32.0,-3701.6],[-30.0,-3701.6],[-28.4,-3701.6],
    [-23.0,-3701.6],[-20.4,-3701.6],[-20.4,-3705.0],[-18.4,-3704.9],[-16.0,-3704.9],[-18.4,-3704.9],[-20.4,-3705.0],[-20.4,-3710.0],[-18.6,-3711.6],[-13.0,-3711.6],[-18.6,-3711.6],[-20.4,-3710.0]]);
  R["elk creek suites: the pool"]=PT0([[-20.4,-3701.6],[-20.4,-3695.3],[-17.0,-3695.3],[-13.0,-3695.3],[-11.6,-3695.3],[-9.6,-3695.3],[-8.6,-3700.0],[-8.6,-3712.0],[-5.0,-3712.0],[-4.6,-3720.0],[3.0,-3720.0],
    [5.4,-3712.0],[5.4,-3702.0],[6.2,-3702.0],[6.9,-3702.0],[8.0,-3702.0],[10.0,-3702.0]]);
  // up a stair: in at its door, up the first flight on one side of the spine, round the landing and up the second on the other, three times; out on the top floor
  const climb=(door, xIn, zUp, zDn, xV0, xV1, xL, xOut)=>{ const P=[[-20.4, door],[xOut, door],[xIn, door]];
    for(let f=0;f<3;f++) P.push([xIn, zUp],[xV0, zUp],[xV1, zUp],[xL, zUp],[xL, zDn],[xV1, zDn],[xV0, zDn],[xIn, zDn]);
    P.push([xIn, door],[xOut, door],[-20.4, door]); return P; };
  R["elk creek suites: the north wing and up the north stair to the top"]=PT0([[-20.4,-3701.6],[-20.4,-3730.0]].concat(climb(-3748.92, -22.7, -3748.8, -3750.75, -23.4, -27.0, -28.6, -21.0)));
  R["elk creek suites: the south wing and up the south stair to the top"]=PT0([[-20.4,-3701.6],[-20.4,-3680.0]].concat(climb(-3653.92, -18.1, -3652.43, -3654.37, -17.4, -13.8, -12.2, -19.8)));
  // into a room and round it, on every floor (its door is opened for the walk: gate): the bath, past the kitchenette, the bed, the desk
  const inRoom=(num)=>{ const e=NUMS.find(r=>r[0]===num); if(!e) return null; const [, side, k, f]=e, mir=mirOf(side, k), Rr=roomU(k, mir), sv=side==="w" ? -1 : 1, x0=side==="w" ? RW0 : RE0, X=v=>x0+sv*v, P=(u, v)=>[X(v), Rr.Z(u)];
    const go=[P(0.74, -0.9), P(0.74, -0.05), P(0.74, 0.6), P(0.95, 1.35), P(2.1, 1.35), P(2.45, 1.35), P(2.1, 1.35), P(0.95, 1.35), P(1.3, 2.6), P(1.3, 3.6), P(1.3, 5.0), P(1.3, 6.2), P(1.25, 7.0)];
    return {gate:true, y0:LV[f]+0.3, pts:go.concat(go.slice(0, -1).reverse())}; };
  R["elk creek suites: the break room and the snack bar"]=PT0([[-28.4,-3701.6],[-23.4,-3699.6],[-23.4,-3695.6],[-26.3,-3695.6],[-26.3,-3692.4],[-27.6,-3692.4],[-28.4,-3692.4],[-27.6,-3692.4],
    [-26.3,-3692.4],[-26.3,-3695.6],[-23.4,-3695.6],[-23.4,-3699.6],[-28.4,-3701.6],[-29.25,-3703.2],[-29.25,-3709.3],[-28.6,-3712.6],[-28.0,-3712.6],[-28.6,-3712.6],[-29.25,-3709.3],[-29.25,-3703.2],[-28.4,-3701.6]]);
  R["elk creek suites: the guest laundry"]=PT0([[-20.4,-3704.8],[-18.4,-3704.8],[-15.0,-3704.8],[-13.2,-3702.5],[-13.2,-3699.6],[-14.5,-3699.0],[-13.2,-3699.6],[-13.2,-3702.5],[-15.0,-3704.8],[-18.4,-3704.8],[-20.4,-3704.8]]);
  R["elk creek suites: the lobby's game table and the clock"]=PT0([[-38.6,-3702.6],[-35.8,-3702.8],[-35.0,-3705.6],[-34.35,-3706.4],[-34.3,-3709.4],[-34.35,-3706.4],[-35.0,-3705.6],[-35.8,-3702.8],[-38.6,-3702.6]]);
  R["elk creek suites: the pantry"]=PT0([[-23.0,-3701.6],[-22.9,-3705.0],[-23.0,-3709.6],[-25.0,-3709.9],[-27.0,-3710.0],[-27.0,-3712.6],[-24.0,-3712.6],[-22.9,-3712.6],[-23.0,-3709.6],[-22.9,-3705.0],[-23.0,-3701.6]]);
  R["elk creek suites: the fitness room and the breakfast station"]=PT0([[-20.4,-3691.9],[-19.0,-3691.9],[-18.7,-3691.4],[-13.6,-3691.4],[-18.7,-3691.4],[-19.0,-3691.9],[-20.4,-3691.9],[-20.4,-3710.0],[-18.6,-3711.6],[-17.4,-3712.4],[-16.4,-3712.4],[-18.6,-3711.6],[-20.4,-3710.0]]);
  for(const num of [104, 128, 212, 236, 318, 341, 405, 444]){ const r=inRoom(num); if(r) R["elk creek suites: room "+num]=r; }
})();

/* the doors' instances follow their swings; the fire flickers; the pool's water drifts */
function updateHotel(dt, dark){
  if(!HOTELB.inst) return;
  if(!HOTELB.soffit){ const b=BUCKETS.get("pc_soffit"); if(b && b.mat) HOTELB.soffit=b.mat; }
  if(HOTELB.soffit) HOTELB.soffit.emissiveIntensity=1-(dark||0);
  const c=camera.position, far=Math.hypot(c.x-HOTELB.centre[0], c.z-HOTELB.centre[1])>190;
  HOTELB.inst.visible=!far; if(far) return;
  const im=HOTELB.inst, D=HOTELB.doors, m=_HTL.m, q=_HTL.q, s=_HTL.s; let moved=false;
  for(let i=0;i<D.length;i++){ const d=D[i]; if(d._iv===d.open) continue; d._iv=d.open;
    q.setFromAxisAngle(_HTL.up, d.base+d.swing*d.open); m.compose(d.g.position, q, s); im.setMatrixAt(i, m); moved=true; }
  if(moved) im.instanceMatrix.needsUpdate=true;
  const t=typeof CROWD!=="undefined" ? CROWD.t : performance.now()/1000;
  if(HOTELB.fire) HOTELB.fire.intensity=0.8+0.15*Math.sin(t*7.3)*Math.sin(t*3.1)+0.05*Math.sin(t*17.0);
  if(HOTELB.flick){ const ph=(t*0.23)%1; HOTELB.flick.intensity=ph<0.06 ? (Math.sin(t*71)*Math.sin(t*23)>0 ? 0.55 : 0.06) : 0.55; }
  HOTELB.flow.set(t*0.011, t*0.006, -t*0.008, t*0.0045);
}
const _HTL={m:new T.Matrix4(), q:new T.Quaternion(), s:new T.Vector3(1, 1, 1), up:new T.Vector3(0, 1, 0)};
