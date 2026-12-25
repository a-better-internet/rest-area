"use strict";
/* REST AREA · 14b-people.js
   the people: drivers out of the cars that pull in, someone at a picnic
   table, a dog being walked and a smoker by the post
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   14b · PEOPLE
   Each person is one SkinnedMesh — one draw — rigidly skinned to eleven
   bones: hips, spine, head, shoulders and elbows, hips and knees. The parts
   are plain shapes (tapered cylinders, ellipsoids, a box for each shoe)
   merged with a bone index per vertex; poses are bone rotations. A walk is
   a stride cycle (thigh swing, a knee that folds on the way forward, the
   opposite arm, a little bob); sitting folds the hips and knees square.
   Your own body (buildYou, o.fine) is built finer: smooth lofted surfaces,
   each vertex weighted between the bones either side of its joint, and
   ankles; see _fineBody.
   Every car that pulls in lets somebody out: they walk to the door by the
   way people do (between the cars, over the crosswalk, along the walk),
   go in, are a while, come out and walk back, and the car waits for them.
   ---------------------------------------------------------------------- */
const PEOPLE=[];
/* ZOMBIE MODE'S WORLD HAS NOBODY LIVING IN IT (21 sets this while the mode is on). Hiding their bodies was not enough:
   everyone went on with their day unseen, so the smoker's smoke still curled up from nobody by the post, Terry's cart
   went round the building pushed by nobody and his mower cut the lawn by itself, and doors opened for no one. So while
   it is set, 14b's people (updatePeople) and 14q's crowds (updateCrowd) are put away whole, body, dog, lead and
   whatever they carry or ride, and stand where they were, doing nothing, until it is over; npcNearDoor answers no. */
let LIVING_AWAY=false;
const PEOPLE_MAT=new T.MeshStandardMaterial({vertexColors:true, roughness:0.84, skinning:true});
// a merged geometry from parts {geo, matrix, color, bone}, each vertex bound to one bone
function rigidSkin(parts){
  let n=0; for(const p of parts) n+=p.geo.attributes.position.count;
  const P=new Float32Array(n*3), N=new Float32Array(n*3), C=new Float32Array(n*3),
        SI=new Uint16Array(n*4), SW=new Float32Array(n*4), idx=[];
  let o=0;
  const v=new T.Vector3(), nm=new T.Matrix3();
  for(const p of parts){
    const g=p.geo, pos=g.attributes.position, nor=g.attributes.normal, vc=g.attributes.color, c=new T.Color(p.color);
    nm.getNormalMatrix(p.matrix);
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(p.matrix); P[(o+i)*3]=v.x; P[(o+i)*3+1]=v.y; P[(o+i)*3+2]=v.z;
      // (a part with wf is weighted vertex by vertex between bones, [bone, weight, ...] up to four, from where it is)
      if(p.wf){ const w=p.wf(v.x, v.y, v.z); for(let k=0;k<4 && k*2<w.length;k++){ SI[(o+i)*4+k]=w[k*2]; SW[(o+i)*4+k]=w[k*2+1]; } }
      else { SI[(o+i)*4]=p.bone; SW[(o+i)*4]=1; }
      v.fromBufferAttribute(nor,i).applyMatrix3(nm).normalize(); N[(o+i)*3]=v.x; N[(o+i)*3+1]=v.y; N[(o+i)*3+2]=v.z;
      if(vc){ C[(o+i)*3]=vc.getX(i)*c.r; C[(o+i)*3+1]=vc.getY(i)*c.g; C[(o+i)*3+2]=vc.getZ(i)*c.b; }
      else { C[(o+i)*3]=c.r; C[(o+i)*3+1]=c.g; C[(o+i)*3+2]=c.b; }
    }
    if(g.index) for(let k=0;k<g.index.count;k++) idx.push(o+g.index.getX(k));
    else for(let k=0;k<pos.count;k++) idx.push(o+k);
    o+=pos.count;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(P,3));
  geo.setAttribute("normal", new T.BufferAttribute(N,3));
  geo.setAttribute("color", new T.BufferAttribute(C,3));
  geo.setAttribute("skinIndex", new T.Uint16BufferAttribute(SI,4));
  geo.setAttribute("skinWeight", new T.Float32BufferAttribute(SW,4));
  geo.setIndex(idx);
  return geo;
}
const _pm=(x,y,z,sx,sy,sz,rx)=>new T.Matrix4().compose(V3(x,y,z), new T.Quaternion().setFromEuler(new T.Euler(rx||0,0,0)), V3(sx||1,sy||1,sz||1));
function skinned(parts, bones, mat){
  const mesh=new T.SkinnedMesh(rigidSkin(parts), mat||PEOPLE_MAT);
  mesh.add(bones[0]); mesh.updateMatrixWorld(true);
  mesh.bind(new T.Skeleton(bones));
  /* (culled by a sphere that holds the body in any pose, not left out of culling: round 67, every person in the world
      was drawn in the view and in both shadow maps from wherever you stood, a hundred people's worth of shadow draws
      at the Lakeside Dive from the rest area two kilometres off. poseP keeps the root by the hip, and the group,
      not the bones, carries a person about, so 2.2 m round a point at hip height holds them standing, sat or lying) */
  mesh.castShadow=true; mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0, 0.9, 0), 2.2); mesh.frustumCulled=true;
  return mesh;
}
/* ---- a person ------------------------------------------------------------- */
const SKINS=["#f1c9a5","#e2b48c","#c68e62","#9a6440","#6b4428"], HAIRS=["#2b1e14","#4a3020","#6b4a2b","#b89b6a","#8d8a86","#1a1716"];
const SHIRTS=["#2f5f8f","#b33a3a","#e8e4d8","#3d6e44","#1d1f22","#c99a2a","#7a4f8a","#5d6a73","#d77a3a","#2b3d63"];
const PANTS=["#3b4a66","#2c3446","#b9a27a","#1d1f22","#5c5a52","#6f7b86"];
/* ---- the head --------------------------------------------------------------
   One surface, shaped and coloured vertex by vertex: a sphere drawn out to a head (the skull fuller behind, the jaw
   narrowing under the cheekbones, the chin forward, the brow ridge over the sockets), its skin shaded where light
   would not reach (the sockets, under the jaw) and warmer at the cheeks and lips. The hair is the same surface
   thickened and coloured above its hairline, by style; a beard is the same surface thickened down the jaw and over
   the upper lip, clear of the mouth, its edge feathered into the skin, so it follows the face as a real one does.
   Nothing is laid over the face, so nothing can fight it, and the whole head is fewer vertices than the old
   skull, cap and blobs. */
const _HC=new T.Color(), _HB=new T.Color();
function _shade(c, r, g, b){ const k=new T.Color(c); k.r=Math.min(1, k.r*r); k.g=Math.min(1, k.g*g); k.b=Math.min(1, k.b*b); return k; }
const _pmR=(x,y,z,sx,sy,sz,rx,ry,rz)=>new T.Matrix4().compose(V3(x,y,z), new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0)), V3(sx||1,sy||1,sz||1));
// a number that stays the same for the same look (so a person's style does not change between builds)
function _lookHash(o, salt){ const k=(o.hair||"")+(o.skin||"")+(o.shirt||"")+(o.pants||"")+(o.beard||"")+(salt||0); let x=2166136261;
  for(let i=0;i<k.length;i++){ x^=k.charCodeAt(i); x=Math.imul(x, 16777619); } return x>>>0; }
// the hair's style, if the look does not say: women long, in a bun or a ponytail; men short, cropped, or (grey) going bald
function _hairStyle(o){ if(o.hairStyle) return o.hairStyle; const k=_lookHash(o, 3)%10;
  if(o.female) return k<5 ? "long" : k<8 ? "pony" : "bun";
  const grey=/^#(8d8a86|9a958e|8f8a84|b8b4ac|a8a49c)/i.test(o.hair||"");
  return grey && k<4 ? "bald" : grey && k<7 ? "recede" : k<6 ? "short" : "crop"; }
function _beardStyle(o){ if(o.beardStyle) return o.beardStyle; const k=_lookHash(o, 5)%10; return k<5 ? "full" : k<8 ? "short" : "goatee"; }
const _sst=(a,b,x)=>{ const t=clamp((x-a)/(b-a), 0, 1); return t*t*(3-2*t); }, _gs=(x,m,w)=>Math.exp(-(x-m)*(x-m)/(2*w*w));
function _headGeo(o, h){
  const g=new T.SphereGeometry(1, 26, 20), P=g.attributes.position, n=P.count, C=new Float32Array(n*3);
  const rx=0.0966*h, ry=0.1134*h, rz=0.105*h, skin=new T.Color(o.skin), hair=new T.Color(o.hair||"#2b1e14");
  const lip=_shade(o.skin, 0.84, 0.62, 0.62), warm=_shade(o.skin, 1.04, 0.90, 0.88);
  const capped=!!(o.cap||o.beanie||o.hoodUp), st=_hairStyle(o), bs=o.beard ? _beardStyle(o) : null, bc=o.beard ? new T.Color(o.beard) : null, stub=o.stubble ? new T.Color(o.stubble) : null;
  // where the hair starts: up the forehead (front), above the ears (sides), down to the nape (back); by style
  const HL={short:[0.44, 0.22, -0.48], crop:[0.50, 0.30, -0.42], recede:[0.62, 0.22, -0.46], bald:[2, 0.18, -0.44],
            long:[0.40, -0.10, -0.95], pony:[0.40, 0.10, -0.70], bun:[0.40, 0.12, -0.70]}[st]||[0.44, 0.22, -0.48];
  const TH={short:0.011, crop:0.006, recede:0.009, bald:0.006, long:0.014, pony:0.012, bun:0.012}[st]||0.011;
  for(let i=0;i<n;i++){
    const dx=P.getX(i), dy=P.getY(i), dz=P.getZ(i), ax=Math.abs(dx), front=_sst(0.25, 0.65, dz), nz=((i*9301+49297)%233280)/233280;
    let x=dx*rx, y=dy*ry, z=dz*rz;
    // the shape: fuller behind, the jaw in under the cheekbones, the chin forward and down, the brow ridge, the sockets, the cheekbones
    const low=_sst(-0.05, -0.85, dy);
    x*=1-0.16*low*(0.5+0.5*_sst(-0.6, 0.2, dz));
    if(dz<-0.1 && dy>-0.4) z*=1+0.05*_sst(-0.1, -0.6, dz)*_sst(-0.4, 0.2, dy);
    z+=0.011*h*front*_gs(dy, -0.80, 0.13)*_gs(dx, 0, 0.32); y-=0.004*h*front*_gs(dy, -0.85, 0.12)*_gs(dx, 0, 0.35);
    z+=0.0045*h*front*_gs(dy, 0.28, 0.07)*_gs(ax, 0.32, 0.22);
    z-=0.0055*h*front*_gs(dy, 0.13, 0.075)*_gs(ax, 0.36, 0.11);
    { const k=0.0035*h*_gs(dy, -0.04, 0.12)*_gs(ax, 0.62, 0.12)*_sst(0.2, 0.6, dz); x+=Math.sign(dx)*k*0.8; z+=k*0.6; }
    z-=0.004*h*front*_gs(dy, -0.20, 0.10)*_gs(ax, 0.42, 0.12);                          // (the hollow under the cheekbone)
    z+=0.003*h*front*_gs(dy, -0.42, 0.06)*_gs(dx, 0, 0.18);                             // (the lips)
    // the skin's colour: shaded in the sockets and under the jaw, warmer at the cheeks, the lips
    _HC.copy(skin);
    _HC.multiplyScalar(1-0.10*front*_gs(dy, 0.13, 0.08)*_gs(ax, 0.36, 0.13)-0.16*_sst(-0.72, -0.98, dy)*_sst(-0.6, 0.2, dz));
    _HC.lerp(warm, 0.55*front*_gs(dy, -0.12, 0.13)*_gs(ax, 0.55, 0.16)); _HC.lerp(lip, 0.85*front*_gs(dy, -0.42, 0.05)*_gs(dx, 0, 0.15));
    // the hair: above its line (front, side, back, worked round by where the vertex is facing)
    const hl=dz>=0 ? HL[1]+(HL[0]-HL[1])*_sst(0.15, 0.8, dz)+0.10*ax*front : HL[1]+(HL[2]-HL[1])*_sst(-0.15, -0.8, dz);
    let wh=_sst(hl-0.06, hl+0.05, dy);
    if(st==="bald") wh*=_sst(0.62, 0.48, dy);
    if(st==="recede") wh*=1-0.85*front*_gs(ax, 0.42, 0.14)*_sst(0.45, 0.62, dy)*_sst(0.85, 0.7, dy);
    // the beard: down the jaw from the sideburns, over the upper lip and the chin, under the chin; clear of the mouth
    let wb=0;
    if(bc){ const top=0.20+(-0.30-0.20)*_sst(0.2, 0.85, dz);                                // (from the sideburns, down to the upper lip; under the chin to the neck)
      wb=_sst(top+0.05, top-0.05, dy)*_sst(-0.42, -0.22, dz);
      if(bs==="goatee") wb*=_gs(dx, 0, 0.26)*_sst(0.35, 0.7, dz);
      wb*=1-_gs(dy, -0.43, 0.05)*_gs(dx, 0, 0.16)*(bs==="goatee" ? 1 : 0.92);               // (the mouth, open in it)
      wb=Math.min(1, wb); }
    // thickness: the hair fuller on top, the beard fuller at the chin; out along the surface's own direction
    const thH=wh*(TH+0.006*Math.max(0, dy))*(capped ? 1-0.75*_sst(0.2, 0.4, dy) : 1)*h, thB=bc ? wb*(bs==="full" ? 0.007+0.016*_sst(-0.45, -0.85, dy) : bs==="short" ? 0.005+0.006*_sst(-0.45, -0.85, dy) : 0.005+0.011*_sst(-0.5, -0.85, dy)+0.004*_gs(dy, -0.36, 0.05))*h : 0;
    const t=Math.max(thH, thB); x+=dx*t; y+=dy*t; z+=dz*t;
    if(bc && bs==="full") y-=0.008*h*wb*_sst(-0.6, -0.95, dy)*front;
    // and their colour, a little uneven, feathered into the skin at the edge
    if(stub && !bc) _HC.lerp(stub, 0.32*_sst(0.0, -0.30, dy)*_sst(-0.3, 0.1, dz)*(1-_gs(dy, -0.43, 0.05)*_gs(dx, 0, 0.16)));
    if(bc){ _HB.copy(bc).multiplyScalar(0.86+0.24*nz); _HC.lerp(_HB, Math.min(1, wb*1.15)); }
    _HB.copy(hair).multiplyScalar(0.88+0.22*nz*(1-dy*0.3)); _HC.lerp(_HB, Math.min(1, wh*1.2));
    P.setXYZ(i, x, y, z); C[i*3]=_HC.r; C[i*3+1]=_HC.g; C[i*3+2]=_HC.b; }
  g.setAttribute("color", new T.BufferAttribute(C, 3)); g.computeVertexNormals(); g.deleteAttribute("uv");
  return g; }
/* ---- YOUR body (o.fine): smooth, and bent at its joints -----------------------------------------------------------
   The crowd is plain shapes, each turned whole by one bone. Seen from behind you at three metres that is a box for a
   pelvis under a tube for a chest, and every joint a hinge between blocks. Your body is surfaces lofted through rings
   (each ring a rounded section, a superellipse), one for the shirt, the shorts, each leg, each arm, and a sneaker
   lofted heel to toe on its sole. Every vertex is weighted between the bones either side of the joint it is near
   (the waist between the hips and the spine, the seat and the top of the thigh, the knee, the elbow, the top of the
   shoulder with the arm), so they bend as one surface. A hem is a ring doubled (a hard edge) stepping in under itself.
   Ankle bones carry the shoes, so a foot can stay flat on the ground through a stride (17b). */
// a ring round the vertical: its middle, half widths across (a) and front and back (bf, bb), rounded by n (2 an ellipse)
function _bodyRing(cx, y, cz, a, bf, bb, n, seg){ const R=[];
  for(let i=0;i<seg;i++){ const t=i/seg*Math.PI*2, c=Math.cos(t), s=Math.sin(t), e=2/n;
    R.push([cx+a*Math.sign(c)*Math.pow(Math.abs(c), e), y, cz+(s>0 ? bf : bb)*Math.sign(s)*Math.pow(Math.abs(s), e)]); }
  return R; }
// a surface through rings of points (all the same count, each closed round), a colour a ring, a fan to a point at
// either end if given; rings in order along the way it runs, each going round so that the faces look out
function _bodyLoft(rings, cols, capA, capB, down){
  // (rings listed from the top down are taken the other way round, so the faces still look out)
  if(down){ rings=rings.slice().reverse(); cols=cols.slice().reverse(); const q=capA; capA=capB; capB=q; }
  const m=rings[0].length, nR=rings.length, pos=[], col=[], idx=[], c=new T.Color();
  for(let r=0;r<nR;r++){ c.set(cols[r]); for(const q of rings[r]){ pos.push(q[0], q[1], q[2]); col.push(c.r, c.g, c.b); } }
  for(let r=0;r<nR-1;r++) for(let i=0;i<m;i++){ const a=r*m+i, b=r*m+(i+1)%m, d=(r+1)*m+i, e=(r+1)*m+(i+1)%m; idx.push(a,d,b, b,d,e); }
  const cap=(r, pt, cc, flip)=>{ const k=pos.length/3; pos.push(pt[0], pt[1], pt[2]); c.set(cc); col.push(c.r, c.g, c.b);
    for(let i=0;i<m;i++){ const a=r*m+i, b=r*m+(i+1)%m; if(flip) idx.push(k,b,a); else idx.push(k,a,b); } };
  if(capA) cap(0, capA, cols[0], false); if(capB) cap(nR-1, capB, cols[nR-1], true);
  const g=new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
// weights [bone, w, ...] scaled to add to one, the bones with none left out
function _bodyW(){ const a=arguments, w=[]; let s=0; for(let i=1;i<a.length;i+=2) s+=a[i];
  for(let i=0;i<a.length;i+=2) if(a[i+1]>1e-4) w.push(a[i], a[i+1]/s); return w; }
function _fineBody(o, h, J, sw, addW, add){
  const A=v=>v*h, WH="#ffffff";
  const shirt=o.shirt, pants=o.pants, skin=o.skin, hem=_shade(o.shirt, 0.8, 0.8, 0.8), cuff=_shade(o.pants, 0.78, 0.78, 0.78);
  const sock=o.socks||"#c8c2b2", sole=o.sole||_shade(o.shoes, 0.55, 0.52, 0.5), lace=_shade(o.shoes, 0.84, 0.84, 0.84);
  const R=(y, a, bf, bb, cz, n, seg, cx)=>_bodyRing(A(cx||0), A(y), A(cz), A(a), A(bf), A(bb), n, seg);
  const sst=(a, b, y)=>_sst(A(a), A(b), y);
  /* the shirt, hem to collar: its hem flared over the shorts' waistband, in at the waist, out over the chest, the
     shoulders sloping up to the neck (the arms' own tops round them off) */
  const wTorso=(x, y, z)=>{ const ax=Math.abs(x), tS=sst(0.95, 1.13, y), tH=0.5*sst(0.93, 0.80, y)*_sst(0.015*h, 0.08*h, ax),
      tA=0.42*_sst(0.115*h, 0.185*h, ax)*sst(1.36, 1.45, y);
    return _bodyW(J.root, (1-tS)*(1-tH), J.spine, tS*(1-tA), x<0 ? J.hpL : J.hpR, tH*(1-tS), x<0 ? J.shL : J.shR, tS*tA); };
  { const T0=[[0.987,0.158,0.100,0.098,-0.004],[0.985,0.170,0.110,0.108,-0.004],[0.985,0.170,0.110,0.108,-0.004],
      [1.06,0.155,0.106,0.103,0.001],[1.14,0.153,0.110,0.103,0.005],[1.24,0.162,0.120,0.106,0.011],
      [1.33,0.169,0.121,0.108,0.010],[1.42,0.174,0.106,0.100,0.000],[1.455,0.166,0.094,0.092,-0.005],
      [1.482,0.140,0.080,0.080,-0.008],[1.508,0.100,0.068,0.068,-0.007],[1.530,0.068,0.058,0.058,-0.003],[1.542,0.058,0.054,0.054,0.000]];
    addW(_bodyLoft(T0.map(r=>R(r[0], r[1], r[2], r[3], r[4], 2.35, 20)), T0.map((r, i)=>i===0 ? hem : shirt)), WH, wTorso); }
  // the shorts' (or the trousers') middle: the waist under the shirt, closing down to the crotch between the legs; the
  // legs' own tops are the hips and the seat (two of them behind, as a seat is), so nothing is laid over anything
  { const T1=[[0.862,0.030,0.024,0.024,-0.008],[0.880,0.070,0.052,0.056,-0.008],[0.920,0.120,0.074,0.078,-0.010],
      [0.970,0.152,0.086,0.088,-0.006],[1.045,0.150,0.097,0.096,0.000]];
    addW(_bodyLoft(T1.map(r=>R(r[0], r[1], r[2], r[3], r[4], 2.3, 20)), T1.map(()=>pants), [0, A(0.852), A(-0.008)], null), WH, wTorso); }
  // the collar of the shirt round the neck, and the neck, its top going with the head
  add(new T.TorusGeometry(A(0.058), A(0.006), 4, 14), _pmR(0, A(1.545), A(-0.002), 1, 0.92, 1, Math.PI/2, 0, 0), hem, J.spine);
  addW(_bodyLoft([R(1.50, 0.047, 0.046, 0.046, -0.004, 2, 14), R(1.56, 0.044, 0.044, 0.044, -0.006, 2, 14), R(1.63, 0.042, 0.040, 0.044, -0.010, 2, 14)],
    [skin, skin, skin]), WH, (x, y, z)=>{ const t=0.6*sst(1.56, 1.63, y); return _bodyW(J.spine, 1-t, J.head, t); });
  for(const s of [-1, 1]){
    const sh=s<0 ? J.shL : J.shR, el=s<0 ? J.elL : J.elR, hp=s<0 ? J.hpL : J.hpR, kn=s<0 ? J.knL : J.knR, an=s<0 ? J.anL : J.anR;
    const ax=s*(sw/h-0.012);                                                           // (the arm's line, in h: a little in from the joint)
    // the arm: the sleeve's rounded top is the shoulder; the arm in it, the elbow bent between the bones, the hand
    const wArm=(x, y, z)=>{ const t=sst(1.25, 1.13, y); return _bodyW(sh, 1-t, el, t); };
    { const SL=[[1.500,0.018,0.018,-0.004],[1.492,0.036,0.036,-0.003],[1.477,0.048,0.048,-0.002],[1.455,0.054,0.053,0],[1.42,0.055,0.053,0],
        [1.38,0.054,0.052,0.002],[1.338,0.052,0.050,0.003],[1.338,0.052,0.050,0.003],[1.341,0.044,0.042,0.003]];
      if(!o.long) addW(_bodyLoft(SL.map(r=>R(r[0], r[1], r[2], r[2], r[3], 2, 12, ax+s*0.004)), SL.map((r, i)=>i===SL.length-1 ? hem : shirt), [A(ax+s*0.004), A(1.505), A(-0.004)], null, true), WH, wArm);
      else addW(_bodyLoft(SL.slice(0, 6).map(r=>R(r[0], r[1], r[2], r[2], r[3], 2, 12, ax+s*0.004)), SL.slice(0, 6).map(()=>shirt), [A(ax+s*0.004), A(1.505), A(-0.004)], null, true), WH, wArm); }
    const armC=o.long ? shirt : skin;
    { const UA=[[1.47,0.046,0.044,0],[1.36,0.045,0.044,0.003],[1.25,0.041,0.040,0.002],[1.19,0.037,0.036,0],[1.165,0.036,0.035,-0.002]];
      addW(_bodyLoft(UA.map(r=>R(r[0], r[1], r[2], r[2], r[3], 2, 10, ax)), UA.map(()=>armC), null, null, true), WH, wArm); }
    { const FA=[[1.215,0.036,0.037,-0.003],[1.14,0.040,0.041,0],[1.03,0.032,0.033,0.003],[0.966,0.026,0.026,0.003],[0.952,0.024,0.024,0.003]];
      const cols=FA.map((r, i)=>o.long && i>=3 ? hem : armC);
      addW(_bodyLoft(FA.map(r=>R(r[0], r[1]*0.92, r[2], r[2], r[3], 2, 10, ax)), cols, null, null, true), WH, wArm); }
    // the hand, its palm to the thigh, the fingers a little curled under it, the thumb at the front
    add(new T.SphereGeometry(1, 7, 5), _pmR(A(ax+s*0.002), A(0.922), A(0.004), A(0.017), A(0.040), A(0.033), 0, 0, -s*0.05), skin, el);
    add(new T.SphereGeometry(1, 7, 4), _pmR(A(ax-s*0.004), A(0.884), A(0.008), A(0.014), A(0.024), A(0.028), 0.2, 0, s*0.2), _shade(skin, 0.96, 0.93, 0.92), el);
    add(new T.SphereGeometry(1, 5, 3), _pmR(A(ax-s*0.010), A(0.922), A(0.030), A(0.009), A(0.020), A(0.010), -0.3, 0, -s*0.25), skin, el);
    // the leg: the shorts' leg to its hem, the thigh, the knee bent between the bones, the calf, the sock into the shoe
    const wLeg=(x, y, z)=>{ const tR=0.62*sst(0.84, 0.99, y), tK=sst(0.535, 0.395, y), tA=sst(0.16, 0.095, y);
      return _bodyW(J.root, tR*(1-tK), hp, (1-tR)*(1-tK), kn, tK*(1-tA), an, tK*tA); };
    const lx=s*0.095;
    if(o.shorts){
      const L=[[1.000,0.066,0.078,0.078,-0.004,pants],[0.960,0.080,0.088,0.096,-0.006,pants],[0.915,0.087,0.090,0.104,-0.008,pants],
        [0.82,0.086,0.087,0.091,-0.001,pants],
        [0.70,0.080,0.084,0.079,0.004,pants],[0.615,0.078,0.082,0.077,0.004,pants],[0.615,0.078,0.082,0.077,0.004,cuff],
        [0.617,0.066,0.069,0.064,0.006,cuff],[0.617,0.066,0.069,0.064,0.006,skin],[0.56,0.063,0.066,0.061,0.006,skin],
        [0.50,0.056,0.059,0.055,0.004,skin],[0.455,0.052,0.054,0.050,0.003,skin],[0.43,0.050,0.052,0.049,0.002,skin]];
      addW(_bodyLoft(L.map(r=>R(r[0], r[1], r[2], r[3], r[4], 2.1, 12, lx)), L.map(r=>r[5]), null, null, true), WH, wLeg);
    }else{
      const L=[[0.955,0.086,0.088,0.084,0],[0.85,0.084,0.087,0.082,0.002],[0.72,0.078,0.081,0.076,0.004],[0.60,0.070,0.073,0.068,0.004],
        [0.50,0.062,0.064,0.060,0.004],[0.43,0.058,0.060,0.056,0.003]];
      addW(_bodyLoft(L.map(r=>R(r[0], r[1], r[2], r[3], r[4], 2.1, 12, lx)), L.map(()=>pants), null, null, true), WH, wLeg); }
    { const lo=o.shorts ? skin : pants;
      const SH=o.shorts ? [[0.50,0.052,0.054,0.052,0.003,lo],[0.45,0.049,0.054,0.048,0.004,lo],[0.40,0.049,0.052,0.056,-0.002,lo],
          [0.33,0.053,0.050,0.064,-0.008,lo],[0.26,0.048,0.046,0.054,-0.006,lo],[0.20,0.040,0.041,0.042,-0.002,lo],
          [0.152,0.035,0.036,0.036,0,lo],[0.152,0.035,0.036,0.036,0,sock],[0.150,0.036,0.037,0.037,0,sock],[0.11,0.033,0.035,0.035,-0.002,sock],[0.07,0.032,0.034,0.034,-0.004,sock]]
        : [[0.50,0.060,0.062,0.060,0.003,lo],[0.40,0.057,0.059,0.058,0,lo],[0.30,0.056,0.057,0.058,-0.003,lo],[0.20,0.054,0.056,0.056,-0.002,lo],
          [0.12,0.055,0.058,0.058,0,lo],[0.105,0.056,0.059,0.059,0,lo],[0.105,0.056,0.059,0.059,0,cuff],[0.107,0.040,0.042,0.042,0,cuff],[0.107,0.040,0.042,0.042,0,sock],[0.07,0.034,0.036,0.036,-0.004,sock]];
      addW(_bodyLoft(SH.map(r=>R(r[0], r[1], r[2], r[3], r[4], 2.1, 12, lx)), SH.map(r=>r[5]), null, null, true), WH, wLeg); }
    // the sneaker: its upper lofted heel to toe, low over the toes and up round the ankle, on a sole a little wider
    { const ST=[[-0.083,0.020,0.052],[-0.077,0.033,0.072],[-0.062,0.042,0.086],[-0.032,0.045,0.093],[0.000,0.046,0.084],
        [0.032,0.048,0.080],[0.066,0.049,0.068],[0.100,0.049,0.055],[0.134,0.045,0.046],[0.158,0.038,0.041],[0.175,0.027,0.036],[0.184,0.012,0.032]];
      const bot=0.020, seg=10, up=[];
      for(const [z, hw, top] of ST){ const yc=(top+bot)/2, hh=(top-bot)/2, r=[];
        for(let i=0;i<seg;i++){ const t=i/seg*Math.PI*2, c=Math.cos(t), sn=-Math.sin(t), e=sn<0 ? 2/5 : 2/2.6;
          r.push([A(lx+hw*Math.sign(c)*Math.pow(Math.abs(c), e)), A(yc+hh*Math.sign(sn)*Math.pow(Math.abs(sn), e)), A(z)]); }
        up.push(r); }
      addW(_bodyLoft(up, ST.map((r, i)=>i>=4 && i<=6 ? lace : o.shoes), [A(lx), A(0.036), A(-0.086)], [A(lx), A(0.026), A(0.187)]), WH, ()=>[an, 1]);
      // the sole: the footprint, a hair wider than the upper, round its edge from the ground to the upper's foot
      const fp=[]; for(let i=1;i<ST.length;i++) fp.push([ST[i][1]+0.005, ST[i][0]]); const out=[];
      for(let i=0;i<fp.length;i++) out.push([fp[i][0], fp[i][1]]); out.push([0.006, 0.191]); for(let i=fp.length-1;i>=0;i--) out.push([-fp[i][0], fp[i][1]]); out.push([0.000, -0.087]);
      const ring=(y, k)=>out.map(q=>[A(lx+q[0]*k), A(y), A(0.05+(q[1]-0.05)*k)]);
      addW(_bodyLoft([ring(0.004, 0.975), ring(0.014, 1.0), ring(0.028, 0.995)], [sole, sole, sole], [A(lx), A(0.004), A(0.05)], [A(lx), A(0.028), A(0.05)]), WH, ()=>[an, 1]); }
  }
}
function buildPerson(o){
  const h=o.h||1, HIP=0.93*h, B=[], parts=[];
  const bone=(par,x,y,z)=>{ const b=new T.Bone(); b.position.set(x,y,z); if(par>=0) B[par].add(b); B.push(b); return B.length-1; };
  const root=bone(-1,0,HIP,0), spine=bone(root,0,0.04*h,0), head=bone(spine,0,0.58*h,0);
  const sw=(o.female?0.18:0.205)*h;
  const shL=bone(spine,-sw,0.50*h,0), elL=bone(shL,0,-0.28*h,0), shR=bone(spine,sw,0.50*h,0), elR=bone(shR,0,-0.28*h,0);
  const hpL=bone(root,-0.095*h,-0.03*h,0), knL=bone(hpL,0,-0.44*h,0), hpR=bone(root,0.095*h,-0.03*h,0), knR=bone(hpR,0,-0.44*h,0);
  // (your body, o.fine, has ankles: the shoes on them; everyone else's shoes are on the shin)
  const anL=o.fine ? bone(knL,0,-0.38*h,-0.01*h) : -1, anR=o.fine ? bone(knR,0,-0.38*h,-0.01*h) : -1;
  const add=(geo,m,c,b)=>parts.push({geo:geo, matrix:m, color:c, bone:b});
  const addW=(geo,c,wf)=>parts.push({geo:geo, matrix:new T.Matrix4(), color:c, bone:0, wf:wf});
  const JJ={root:root,spine:spine,head:head,shL:shL,elL:elL,shR:shR,elR:elR,hpL:hpL,knL:knL,hpR:hpR,knR:knR};
  if(o.fine){ JJ.anL=anL; JJ.anR=anR; }
  const cyl=(rt,rb,len,seg)=>new T.CylinderGeometry(rt,rb,len,Math.max(seg||0,14));       // (round enough not to show its sides)
  const sph=(r,a,b)=>new T.SphereGeometry(r,Math.max(a||0,16),Math.max(b||0,12));
  const Y=y=>HIP+y*h;
  // pelvis and torso (yours is _fineBody's, with your arms and legs)
  if(o.fine) _fineBody(o, h, JJ, sw, addW, add);
  else { add(new T.BoxGeometry(0.30*h,0.20*h,0.19*h), _pm(0,Y(-0.01),0), o.pants, root);
  add(cyl(0.160*h*(o.female?0.92:1), 0.145*h, 0.48*h, 14), _pm(0,Y(0.29),0, 1,1,0.64), o.shirt, spine); }
  // a gut over the belt, and a vest open down the front over it: the hi-vis a driver wears
  // round a lot, two silver bands round it (each piece a size out from the one under it)
  if(o.belly) add(sph(0.5,12,9), _pm(0,Y(0.17),0.045*h, 0.31*h,0.30*h,0.23*h), o.shirt, spine);
  if(o.vest){ const vz=o.belly?1.0:0.66, vo=o.belly?0.02*h:0;           // cut fuller round a gut
    const vt=(r,y,len,c)=>add(new T.CylinderGeometry(r*1.0,r*0.94,len,14,1,true, 0.55, Math.PI*2-1.1), _pm(0,Y(y),vo, 1,1,vz), c, spine);
    vt(0.178*h, 0.31, 0.44*h, o.vest); vt(0.183*h, 0.20, 0.035*h, "#d9dcd8"); vt(0.180*h, 0.40, 0.035*h, "#d9dcd8"); }
  if(!o.fine){ add(sph(0.5,14,9), _pm(0,Y(0.515),0, (sw*2+0.05)*1.0, 0.15*h, 0.215*h), o.shirt, spine);
  if(o.female) add(sph(0.5,12,8), _pm(0,Y(0.395),0.042*h, 0.25*h,0.11*h,0.10*h, 0.35), o.shirt, spine);
  add(cyl(0.048*h,0.052*h,0.10*h,8), _pm(0,Y(0.61),0.005), o.skin, spine); }
  // the head: one shaped surface (the skull, the jaw and chin, the brow and the sockets) that carries its own colour, the
  // hair and any beard as part of it (_headGeo); the nose, the ears, the eyes under their lids, the brows; long hair
  add(_headGeo(o, h), _pm(0,Y(0.73),0.01), "#ffffff", head);
  // the nose: a narrow ridge down from between the eyes to its tip, the wings either side, a little shadow under it
  { const nz=0.103*h, NP=[[0,0.006,-0.002],[-0.0065,-0.006,0.001],[0.0065,-0.006,0.001],[0,-0.022,0.013],[-0.0135,-0.026,0.0],[0.0135,-0.026,0.0],[0,-0.030,0.004]];
    const NI=[0,1,3, 0,3,2, 1,4,3, 2,3,5, 4,6,3, 3,6,5], P=[]; for(const k of NI) P.push(NP[k][0]*h, NP[k][1]*h, nz+NP[k][2]*h);
    const g=new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
    add(g, _pm(0,Y(0.73),0.01), _shade(o.skin, 1.03, 0.97, 0.95), head); }
  // the line of the mouth, between the lips
  add(new T.BoxGeometry(0.030*h, 0.0026*h, 0.004*h), _pm(0, Y(0.73)-0.0480*h, 0.01+0.0985*h), _shade(o.skin, 0.52, 0.36, 0.36), head);
  const ear=new T.SphereGeometry(0.024*h, 8, 6);
  for(const s of [-1,1]) add(ear, _pmR(s*0.099*h,Y(0.725),-0.004*h, 0.42,1,0.78, 0, s*0.25), _shade(o.skin, 0.97, 0.9, 0.88), head);
  { const iris=o.eyes||["#3a2a1e","#4a3424","#3a4e66","#4a5a3a","#2a2420"][_lookHash(o, 7)%5], pale=o.eyes && new T.Color(o.eyes).getHSL({}).l>0.55;
    const scl=new T.SphereGeometry(0.0125*h, 8, 6), irs=new T.SphereGeometry(0.0074*h, 8, 5), lid=new T.SphereGeometry(0.0136*h, 8, 4, 0, Math.PI*2, 0, Math.PI*0.30);
    for(const s of [-1,1]){ const ex=s*0.035*h, ey=Y(0.745), ez=0.01+0.0875*h;
      add(scl, _pm(ex,ey,ez, 1,0.82,0.75), pale ? o.eyes : "#c4b8a8", head);
      add(irs, _pm(ex,ey-0.0008*h,ez+0.0062*h, 1,1,0.55), iris, head);
      add(lid, _pmR(ex,ey+0.0010*h,ez+0.0004*h, 1.05,0.9,0.9, 0.30, 0), _shade(o.skin, 0.9, 0.86, 0.85), head);
      // the brow: a short arched bar of the hair's colour along the brow ridge
      add(new T.BoxGeometry(0.036*h, 0.0068*h, 0.007*h), _pmR(ex+s*0.002*h, ey+0.0195*h, 0.01+0.0985*h, 1,1,1, 0, -s*0.30, -s*0.07), _shade(o.beard||o.hair, 0.85, 0.85, 0.85), head); } }
  // long hair: the mass of it down the back, and a lock either side down past the ears; or a bun, or a ponytail
  { const st=_hairStyle(o), hc=_shade(o.hair, 0.94, 0.94, 0.94);
    if(st==="long"){ add(new T.SphereGeometry(0.5, 12, 8), _pm(0,Y(0.655),-0.058*h, 0.205*h,0.30*h,0.10*h), hc, head);
      for(const s of [-1,1]) add(new T.SphereGeometry(0.5, 8, 6), _pm(s*0.092*h,Y(0.67),-0.018*h, 0.04*h,0.17*h,0.085*h), hc, head); }
    else if(st==="bun") add(new T.SphereGeometry(0.042*h, 10, 7), _pm(0,Y(0.80),-0.098*h), hc, head);
    else if(st==="pony"){ add(new T.SphereGeometry(0.5, 10, 7), _pm(0,Y(0.69),-0.118*h, 0.06*h,0.20*h,0.06*h, 0.25), hc, head);
      add(new T.TorusGeometry(0.018*h, 0.005*h, 4, 10), _pm(0,Y(0.775),-0.108*h, 1,1,1, 1.2), _shade(o.hair, 0.6, 0.6, 0.6), head); } }
  if(o.shades) add(new T.BoxGeometry(0.155*h,0.032*h,0.012*h), _pm(0,Y(0.748),0.106*h), "#121416", head);
  // a trucker's cap is two panels, the foam front a colour of its own and the mesh round the back
  // (the two meet at an edge, they do not lie one over the other)
  if(o.cap){ const f=o.capFront, cs=(a0,a1,c)=>add(new T.SphereGeometry(0.118*h,14,8,a0,a1,0,Math.PI*0.42), _pm(0,Y(0.758),-0.004*h), c, head);
             if(f){ cs(Math.PI/2-0.9, 1.8, f); cs(Math.PI/2+0.9, Math.PI*2-1.8, o.cap); } else cs(0, Math.PI*2, o.cap);
             add(new T.BoxGeometry(0.17*h,0.012*h,0.10*h), _pm(0,Y(0.785),0.10*h), o.cap, head); }
  if(o.beanie){ add(new T.SphereGeometry(0.119*h,14,8,0,Math.PI*2,0,Math.PI*0.46), _pm(0,Y(0.752),-0.006*h, 1,1.12,1), o.beanie, head);
                add(new T.CylinderGeometry(0.121*h,0.121*h,0.04*h,14,1,true), _pm(0,Y(0.785),-0.006*h), o.beanie, head); }
  // a hoodie: the hood up over the head (open at the face) or down on the
  // shoulders, the drawstrings, the pocket across the front
  if(o.hoodie){
    if(o.hoodUp) add(new T.SphereGeometry(0.132*h,16,10, Math.PI/2+0.95, Math.PI*2-1.9, 0, Math.PI*0.66),
                     _pm(0,Y(0.738),-0.02*h, 0.98,1.06,1.10), o.shirt, head);
    else add(new T.SphereGeometry(0.12*h,12,8, Math.PI, Math.PI, Math.PI*0.25, Math.PI*0.55), _pm(0,Y(0.575),-0.05*h, 1.25,0.70,0.95), o.shirt, spine);
    for(const s of [-1,1]) add(new T.CylinderGeometry(0.004*h,0.004*h,0.13*h,4), _pm(s*0.035*h,Y(0.47),0.10*h), "#e8e6df", spine);
    add(new T.BoxGeometry(0.21*h,0.10*h,0.02*h), _pm(0,Y(0.15),0.092*h), o.pocket||o.shirt, spine);
  }
  // arms: a sleeve, the forearm, the hand
  if(!o.fine) for(const [s,sh,el] of [[-1,shL,elL],[1,shR,elR]]){
    add(cyl(0.050*h,0.045*h,0.16*h,8), _pm(s*sw,Y(0.43),0), o.shirt, sh);
    add(cyl(0.042*h,0.038*h,0.13*h,8), _pm(s*sw,Y(0.30),0), o.long?o.shirt:o.skin, sh);
    add(cyl(0.037*h,0.031*h,0.25*h,8), _pm(s*sw,Y(0.135),0), o.long?o.shirt:o.skin, el);
    add(sph(0.042*h,8,6), _pm(s*sw,Y(-0.015),0.005, 0.8,1.1,0.6), o.skin, el);
  }
  // legs: thigh, shin (bare under shorts), the shoe
  if(!o.fine) for(const [s,hp,kn] of [[-1,hpL,knL],[1,hpR,knR]]){
    add(cyl(0.078*h,0.060*h,0.45*h,9), _pm(s*0.095*h,Y(-0.255),0), o.pants, hp);
    add(cyl(0.056*h,0.045*h,0.43*h,8), _pm(s*0.095*h,Y(-0.685),0), o.shorts?o.skin:o.pants, kn);
    if(o.boots) add(new T.BoxGeometry(0.10*h,0.15*h,0.27*h), _pm(s*0.095*h,0.075*h,0.045*h), o.shoes, kn);   // work boots, laced up the shin
    else add(new T.BoxGeometry(0.095*h,0.075*h,0.26*h), _pm(s*0.095*h,0.04,0.045*h), o.shoes, kn);
  }
  // anything more, on the same bones (21's zombies: the blood, the bite, the open mouth)
  if(o.extra) o.extra(add, Y, h, {root:root,spine:spine,head:head,shL:shL,elL:elL,shR:shR,elR:elR,hpL:hpL,knL:knL,hpR:hpR,knR:knR}, sw);
  const mesh=skinned(parts, B, o.mat);
  const g=new T.Group(); g.add(mesh); scene.add(g);
  return {g:g, mesh:mesh, B:B, j:JJ, HIP:HIP, h:h, female:!!o.female};
}
/* YOU: the one body you have, wherever it is seen. At the boat's helm (14p) and on foot from the third-person view
   (17b) it is this look, built on its own material, not PEOPLE_MAT, so zombie mode, which hides the living by theirs,
   never hides you. */
const YOU_LOOK={h:1.0, skin:SKINS[0], hair:HAIRS[2], shirt:"#3a6a8a", pants:"#c8b890", shoes:"#d8d2c4", shorts:true, cap:"#1f3b6e", shades:true, fine:true};
const YOU_MAT=new T.MeshStandardMaterial({vertexColors:true, roughness:0.84, skinning:true});
function buildYou(){ return buildPerson(Object.assign({mat:YOU_MAT}, YOU_LOOK)); }
function randomPerson(r){
  const pick=a=>a[(r()*a.length)|0], female=r()<0.45;
  return buildPerson({female:female, h:female?0.95+r()*0.06:1.0+r()*0.07, skin:pick(SKINS), hair:pick(HAIRS),
                      shirt:pick(SHIRTS), pants:pick(PANTS), shoes:pick(["#f2f0ea","#1d1d1f","#6b4a2b","#8d9196"]),
                      shorts:r()<0.3, long:r()<0.25, cap:r()<0.22?pick(["#b3151b","#1f3b6e","#2f5a35","#1d1d1f"]):null});
}
// the smoker's cycle: the hand comes up (0..0.15), holds at the mouth for
// the drag (to 0.25), and goes down again by 0.4; once every 8 s or so
const _smokeCyc=(t,seed)=>(t*0.12+seed)%1;
const _smokeUp=c=>smoothstep(0,0.15,c)*(1-smoothstep(0.25,0.4,c));
// poses: everything is a bone rotation off the rest pose
// smooth noise in [-1,1] along one axis: a value at each whole step, eased between (for the idle below)
function _noise1(x){ const i=Math.floor(x), f=x-i, u=f*f*(3-2*f), h=n=>{ const q=Math.sin(n*127.1+311.7)*43758.5453; return q-Math.floor(q); };
  return (h(i)*(1-u)+h(i+1)*u)*2-1; }
/* Nobody stands or sits stock still. Over whatever the pose is, as long as they are not walking: breathing in the
   chest and shoulders; the weight going from one foot to the other now and then, the hip and the free knee with
   it; the head looking about and resting, nodding a little; now and then a hand up (to the face, the hair, a
   gesture) and back down. Sitting, they lean in and back, shift their legs, put a hand out to the table. Each on
   their own clock (p.seed). A job (14q) or a task (14b's visitors) that poses an arm or the head after this has
   the last word on it. */
function _idle(p, mode, t){
  const B=p.B, J=p.j, sd=p.seed||0;
  const br=Math.sin(t*1.55+sd*3.1);                                                    // breathing, about 15 a minute
  B[J.spine].rotation.x+=br*0.014; B[J.shL].rotation.z-=br*0.012; B[J.shR].rotation.z+=br*0.012;
  const look=_noise1(t*0.21+sd*7.3), nod=_noise1(t*0.16+sd*4.1);
  B[J.head].rotation.y=B[J.head].rotation.y*0.5+look*0.42; B[J.head].rotation.x+=nod*0.10;
  const g=smoothstep(0.55, 0.85, _noise1(t*0.11+sd*11.7)), hand=_noise1(sd*3.3)>0 ? J.shR : J.shL, el=hand===J.shR ? J.elR : J.elL;
  if(mode==="sit"){
    B[J.spine].rotation.x+=0.07*_noise1(t*0.09+sd*2.2);
    B[J.knL].rotation.x+=0.12*_noise1(t*0.07+sd*5.5); B[J.knR].rotation.x+=0.12*_noise1(t*0.07+sd*6.6);
    B[hand].rotation.x-=g*0.45; B[el].rotation.x-=g*0.55;
  }else if(mode==="stand"){
    const w=_noise1(t*0.08+sd*5.1);                                                   // the weight from foot to foot
    B[J.root].position.x+=w*0.022; B[J.hpL].rotation.z+=w*0.04; B[J.hpR].rotation.z+=w*0.04; B[J.spine].rotation.z-=w*0.03;
    if(w>0) B[J.knR].rotation.x+=w*0.16; else B[J.knL].rotation.x-=w*0.16;
    B[hand].rotation.x-=g*0.9; B[hand].rotation.z+=(hand===J.shR ? 0.1 : -0.1)*g; B[el].rotation.x-=g*1.25;
  }
}
/* A step, as a person takes it (round 60): the left heel strikes at ph 0 and the right at 0.5. The hip swings forward
   further than back; the knee takes the weight at the strike, straightens through the stance and folds well up in
   the swing; the pelvis drops at each strike and rises over the standing foot, carries the weight from side to side,
   turns with the leg that goes forward while the chest turns against it; the arms swing a beat behind the opposite
   leg, the elbow bending more as the arm comes forward, and the head keeps its line. How far is the person's own
   (their seed) and the caller's P.gaitAmp (how fast they are going against how fast they walk). */
const _gw=(x, m, w)=>{ let d=x-m; d-=Math.round(d); return Math.exp(-d*d/(2*w*w)); };
function _gaitLeg(q){ return {hip:-0.04-0.34*Math.cos(q*6.2832)+0.05*Math.sin(q*6.2832),
  knee:0.05+0.22*_gw(q, 0.12, 0.06)+1.02*_gw(q, 0.71, 0.1)}; }
const XF_T=0.34;
function poseP(p, mode, ph, t){
  const sd=p.seed||0;                            // (a person built without a seed, a custom one, still looks round: not NaN)
  const B=p.B, J=p.j, s=Math.sin(ph*Math.PI*2), c=Math.cos(ph*Math.PI*2);
  // a change of pose is eased over XF_T from wherever the body was last frame (only on a new frame: a caller that poses
  // twice in one frame for its own reasons never starts one)
  if(p._pm!==undefined && p._pm!==mode && p._lt!==t && t>=(p._lt||0)){
    const n=B.length; if(!p._xr) p._xr=new Float32Array(n*3+3);
    for(let i=0;i<n;i++){ const r=B[i].rotation; p._xr[i*3]=r.x; p._xr[i*3+1]=r.y; p._xr[i*3+2]=r.z; }
    const rp=B[J.root].position; p._xr[n*3]=rp.x; p._xr[n*3+1]=rp.y; p._xr[n*3+2]=rp.z; p._xt=t; }
  if(p._lt!==t) p._pm=mode; p._lt=t;
  for(const b of B) b.rotation.set(0,0,0);
  B[J.root].position.set(0, p.HIP, 0);           // (all of it, every frame: _idle's weight shift moves it sideways, and must not add up)
  if(mode==="walk"){
    const k=_noise1(sd*9.1)*0.5+0.5, A=(p.gaitAmp===undefined ? 1 : p.gaitAmp)*(0.88+0.24*k), AR=A*(0.75+0.5*(_noise1(sd*4.7)*0.5+0.5));
    const L=_gaitLeg(ph), R=_gaitLeg(ph+0.5);
    B[J.hpL].rotation.x=L.hip*A; B[J.hpR].rotation.x=R.hip*A;
    B[J.knL].rotation.x=L.knee*A; B[J.knR].rotation.x=R.knee*A;
    const bob=0.5-0.5*Math.cos(ph*12.566);                                           // (up over each standing foot, down at each strike)
    B[J.root].position.y=p.HIP-0.016*A+bob*0.03*A;
    B[J.root].position.x=-0.02*A*Math.sin(ph*6.2832);
    B[J.root].rotation.y=0.085*A*c; B[J.root].rotation.z=0.035*A*s;
    B[J.hpL].rotation.z=-0.035*A*s; B[J.hpR].rotation.z=-0.035*A*s;
    B[J.spine].rotation.y=-0.15*A*c; B[J.spine].rotation.z=-0.03*A*s; B[J.spine].rotation.x=0.04+0.05*k+0.015*bob;
    const aL=Math.cos((ph-0.05)*6.2832), aR=-aL;
    B[J.shL].rotation.x=0.32*AR*aL; B[J.shR].rotation.x=0.32*AR*aR;
    B[J.shL].rotation.z=-0.07; B[J.shR].rotation.z=0.07;
    B[J.elL].rotation.x=-0.22-0.32*AR*Math.max(0,-aL); B[J.elR].rotation.x=-0.22-0.32*AR*Math.max(0,-aR);
    B[J.head].rotation.y=0.065*A*c+0.22*_noise1(t*0.23+sd*7.3); B[J.head].rotation.x=-0.02+0.06*_noise1(t*0.17+sd*3.9)-0.01*bob;
  }else if(mode==="sit"){
    B[J.root].position.y=0.50;
    B[J.hpL].rotation.x=B[J.hpR].rotation.x=-1.50;
    B[J.knL].rotation.x=B[J.knR].rotation.x=1.45;
    B[J.shL].rotation.x=B[J.shR].rotation.x=-0.55; B[J.elL].rotation.x=B[J.elR].rotation.x=-0.85;
    B[J.head].rotation.y=Math.sin(t*0.3+sd)*0.5; B[J.head].rotation.x=0.08;
  }else{
    // standing: weight on one leg, a little sway, the head looking about
    B[J.hpL].rotation.z=0.03; B[J.hpR].rotation.z=-0.02; B[J.knL].rotation.x=0.05;
    B[J.shL].rotation.z=-0.06; B[J.shR].rotation.z=0.06; B[J.elL].rotation.x=B[J.elR].rotation.x=-0.12;
    B[J.spine].rotation.y=Math.sin(t*0.4+sd)*0.05;
    B[J.head].rotation.y=Math.sin(t*0.25+sd*2)*0.45;
    if(mode==="phone"){ B[J.shR].rotation.x=-0.35; B[J.shR].rotation.z=0.35; B[J.elR].rotation.x=-2.35; B[J.head].rotation.y*=0.4; B[J.head].rotation.z=-0.12; }
    if(mode==="read"){ B[J.head].rotation.x=0.30; B[J.head].rotation.y*=0.2; B[J.shL].rotation.x=B[J.shR].rotation.x=-0.45; B[J.elL].rotation.x=B[J.elR].rotation.x=-1.1; }
    // the drag: the arm comes forward and in, the elbow folds right up and
    // the forearm turns over, so the fingers end at the lips; the head
    // stops looking about and meets the hand
    if(mode==="smoke"){ const up=_smokeUp(_smokeCyc(t,sd));
      B[J.shR].rotation.set(-0.25-up*1.008, -up*0.817, 0.18-up*0.165);
      B[J.elR].rotation.set(-0.9-up*1.30, up*0.875, 0);
      B[J.head].rotation.y*=1-up; B[J.head].rotation.x=-0.04*up; }
  }
  if(mode==="sit" || mode==="stand") _idle(p, mode, t);
  else if(mode!=="walk"){ const br=Math.sin(t*1.55+(p.seed||0)*3.1); B[J.spine].rotation.x+=br*0.012; }   // (phone, read, smoke: breathing at least)
  if(p._xt!==undefined){ const u=(t-p._xt)/XF_T;
    if(u>=1 || u<0) p._xt=undefined;
    else { const k=u*u*(3-2*u), m=1-k, X=p._xr, n=B.length;
      for(let i=0;i<n;i++){ const r=B[i].rotation; r.set(X[i*3]*m+r.x*k, X[i*3+1]*m+r.y*k, X[i*3+2]*m+r.z*k); }
      const rp=B[J.root].position; rp.set(X[n*3]*m+rp.x*k, X[n*3+1]*m+rp.y*k, X[n*3+2]*m+rp.z*k); } }
}
/* A sitter's feet on the floor (round 67, phase 6). poseP's sit puts the root at 0.50 and folds the knee to 1.45 for
   everyone, so a tall person's soles (the shin's length scales with h, the seat's height does not) went 4 to 6 cm into
   the floor. Called by whoever poses a sitter, once the root's height and the group's place and turn are set (14q's
   crowd, 14b's sitters, 14h's custodian, 14d's camp): for each leg, if the shoe's lowest point (the heel, once the shin
   leans forward) is under the floor below it, the shin is brought forward, by the knee alone, until the heel is on it,
   never past SITF_MAX (1 rad, the legs out before a fire) from upright and never tucked back. Nothing above the hips moves. The floor is surfaceY under
   where the foot is, worked out again only when the group moves; a surface more than 30 cm over the group's own height
   (a step, a footrest; the ground rising under a camp chair on a slope is less) or 60 cm under it is not the floor, and that leg is left as it is. Not for your own body (17b),
   children, or anyone at a machine's pedals, a recliner's footrest, a chaise or a boat's thwart: the callers leave those
   out. A foot that hangs (a stool) is left hanging. */
const SITF_MAX=1.0;
function sitFeet(P){
  if(P.fine || P.h<0.85) return;
  const B=P.B, J=P.j, h=P.h, L1=0.44*h, Ls=0.46*h, a=0.088*h, F=Math.hypot(Ls, a), phi=Math.atan2(a, Ls), g=P.g, gp=g.position, yaw=g.rotation.y;
  const tt=0.175*h, Gt=Math.hypot(Ls, tt), psi=Math.atan2(tt, Ls);              // (the toe: with the shin drawn back it is the lowest)
  let c=P._sf;
  if(!c || Math.abs(c.x-gp.x)+Math.abs(c.z-gp.z)+Math.abs(c.y-gp.y)>0.02 || Math.abs(c.yaw-yaw)>0.02){
    c=P._sf={x:gp.x, y:gp.y, z:gp.z, yaw:yaw, fl:[null, null]};
    const fx=Math.sin(yaw), fz=Math.cos(yaw), rx=Math.cos(yaw), rz=-Math.sin(yaw), d=0.47*h;
    for(let k=0;k<2;k++){ const sd=k ? 1 : -1, px=gp.x+fx*d+rx*sd*0.095*h, pz=gp.z+fz*d+rz*sd*0.095*h, f=surfaceY(px, pz, gp.y+0.05);
      c.fl[k]=f>gp.y+0.30 || f<gp.y-0.6 ? null : f-gp.y; } }
  const hipY=B[J.root].position.y-0.03*h;
  for(let k=0;k<2;k++){ const fl=c.fl[k]; if(fl===null) continue;
    const kn=B[k ? J.knR : J.knL], t1=B[k ? J.hpR : J.hpL].rotation.x, A=-(t1+kn.rotation.x);
    const R=hipY-L1*Math.cos(t1)-fl-0.004;                                      // (how far the foot may drop from the knee)
    if(Math.max(F*Math.cos(A-phi), Gt*Math.cos(A+psi))<=R) continue;             // (heel and toe on the floor or over it)
    const An=Math.min(SITF_MAX, Math.max(phi+Math.acos(clamp(R/F, -1, 1)), -psi+Math.acos(clamp(R/Gt, -1, 1))));
    if(An>A) kn.rotation.x=-An-t1; }
}
/* ---- a lit cigarette, held in the right hand ------------------------------
   Filter, paper, and a coal at the end that brightens on the drag. It
   rides on the forearm's bone, so it goes up to the mouth with the hand,
   and the fingers turn it as a wrist would (see updateCigarette): held low
   it points forward, out and down; at the mouth the filter is between the
   lips and the lit end points out and away from the face. */
const CIG_MAT={paper:new T.MeshStandardMaterial({color:0xf2f0ea, roughness:0.7}),
               filter:new T.MeshStandardMaterial({color:0xc98f52, roughness:0.75}),
               ash:new T.MeshStandardMaterial({color:0x6b6763, roughness:0.95})};
function giveCigarette(P){
  const g=new T.Group(), h=P.h;
  const part=(r0,r1,len,z,mat)=>{ const m=new T.Mesh(new T.CylinderGeometry(r1,r0,len,8), mat); m.rotation.x=Math.PI/2; m.position.z=z; g.add(m); return m; };
  part(0.0044,0.0044,0.024, 0.012, CIG_MAT.filter);
  part(0.0042,0.0042,0.054, 0.051, CIG_MAT.paper);
  part(0.0042,0.0040,0.004, 0.080, CIG_MAT.ash);
  const coal=part(0.0040,0.0034,0.004, 0.084, new T.MeshBasicMaterial({color:0xff5a1a, toneMapped:false}));
  const glow=new T.Sprite(new T.SpriteMaterial({map:GLOW_TEX, color:0xff6420, transparent:true, depthWrite:false,
                                                blending:T.AdditiveBlending, opacity:0.5, toneMapped:false}));
  glow.scale.set(0.05,0.05,1); glow.position.z=0.085; g.add(glow);
  const tip=new T.Object3D(); tip.position.z=0.088; g.add(tip);
  g.position.set(0.014, -0.29*h, 0.022);
  P.B[P.j.elR].add(g);
  return {g:g, coal:coal, glow:glow, tip:tip, wisp:0, puff:0};
}
// where the filter sits on the forearm (in bone space, per metre of height)
// and which way the lit end points (in the body's frame: x out to the
// right, y up, z forward), hand down and hand at the mouth
const CIG_POS0=V3(0.014,-0.290,0.022), CIG_POS1=V3(-0.013,-0.346,0.009);
const CIG_DIR0=V3(0.35,-0.40,0.85).normalize(), CIG_DIR1=V3(0.42,-0.12,0.90).normalize();
const _cq=new T.Quaternion(), _cqB=new T.Quaternion(), _cd=new T.Vector3(), _cZ=V3(0,0,1);
function holdCigarette(C, P, up){
  C.g.position.lerpVectors(CIG_POS0, CIG_POS1, up).multiplyScalar(P.h);
  _cd.lerpVectors(CIG_DIR0, CIG_DIR1, up).normalize();
  P.B[P.j.spine].getWorldQuaternion(_cqB); _cd.applyQuaternion(_cqB);
  P.B[P.j.elR].getWorldQuaternion(_cq); _cd.applyQuaternion(_cq.invert());
  C.g.quaternion.setFromUnitVectors(_cZ, _cd);
}
/* A drink in the hand stands up in it. A glass, a can or a mug rides on the forearm's bone, and a forearm brought
   up level would lay it on its side, so each frame, after the pose, it is turned back to stand as the body stands:
   up in the world, facing the way they face, then turned `ax` radians about the body's own x. A little the
   negative way tips its top back toward the face, for the sip (DRINK_TIP at the lips); a fishing rod is held
   the positive way, out and up over the water. */
const _lvQ=new T.Quaternion(), _lvB=new T.Quaternion(), _lvT=new T.Quaternion(), _lvX=V3(1,0,0), DRINK_TIP=-1.25;
function levelHeld(obj, P, ax){
  obj.parent.getWorldQuaternion(_lvQ);                                   // (brings the bones up to this frame's pose)
  P.g.getWorldQuaternion(_lvB);
  _lvT.setFromAxisAngle(_lvX, ax||0);
  obj.quaternion.copy(_lvQ.invert().multiply(_lvB).multiply(_lvT)); }
const _tipW=new T.Vector3(), _mouthW=new T.Vector3();
function updateCigarette(p, dt, now, dark){
  const C=p.cig, P=p.P, cyc=_smokeCyc(now,P.seed), up=_smokeUp(cyc);
  holdCigarette(C, P, up);
  // the coal: dull red, and bright while it is drawn on
  const drag=up>0.85 && cyc>0.15 && cyc<0.27 ? 1 : 0;
  C.heat=(C.heat||0.3)+((drag?1:0.3)-(C.heat||0.3))*Math.min(1,dt*(drag?5:1.5));
  C.coal.material.color.setRGB(0.55+0.45*C.heat, 0.12+0.30*C.heat*C.heat, 0.03+0.06*C.heat);
  C.glow.material.opacity=(0.18+0.55*dark)*(0.35+0.65*C.heat);
  const s=0.035+0.035*C.heat; C.glow.scale.set(s,s,1);
  if(Math.hypot(p.x-camera.position.x, p.z-camera.position.z)>60) return;
  // a thread of smoke off the end, and the breath out after each drag
  C.tip.getWorldPosition(_tipW);
  C.wisp-=dt;
  if(C.wisp<=0){ C.wisp=0.09+Math.random()*0.06;
    PUFFS.emit(_tipW.x, _tipW.y+0.01, _tipW.z, (Math.random()-0.5)*0.03, 0.16+Math.random()*0.06, (Math.random()-0.5)*0.03,
               0.02, 0.26+Math.random()*0.08, 2.6+Math.random()*0.8, 0.62, 0.92, 0); }
  if(cyc>0.31 && cyc<0.43){
    C.puff-=dt;
    if(C.puff<=0){ C.puff=0.045;
      const hb=P.B[P.j.head]; _mouthW.set(0, 0.08*P.h, 0.11*P.h).applyMatrix4(hb.matrixWorld);
      const fx=Math.sin(p.yaw), fz=Math.cos(p.yaw), k=1-(cyc-0.31)/0.12;
      PUFFS.emit(_mouthW.x, _mouthW.y, _mouthW.z, fx*(0.55*k+0.15)+(Math.random()-0.5)*0.08, 0.05+Math.random()*0.08,
                 fz*(0.55*k+0.15)+(Math.random()-0.5)*0.08, 0.06, 0.55+Math.random()*0.18, 3.0+Math.random()*0.8, 0.55*k+0.10, 0.92, 0);
    }
  }
}

/* ---- a dog: a yellow lab, on the same plan with seven bones ------------- */
// (a dog stood where its paws are: the fore paws 22 cm ahead of its middle and the hind 24 behind, each on standY (06), so
//  one crossing a walk's edge steps up onto it nose first and is never held up in the air over the grass; round 67)
// (sw: how far its legs are swung from straight down just now, in radians; a leg swung that far is shorter by 0.40 s
//  (1 - cos sw) below the hip, so the body comes down by that much and the paws stay on the ground through the trot)
function dogStand(D, x, z, yaw, sw){
  const s=D.s||1, fx=Math.sin(yaw), fz=Math.cos(yaw), f=standY(x+fx*0.22*s, z+fz*0.22*s), b=standY(x-fx*0.24*s, z-fz*0.24*s);
  D.g.rotation.order="YXZ"; D.g.position.set(x, (f*0.24+b*0.22)/0.46-0.40*s*(1-Math.cos(sw||0)), z); D.g.rotation.y=yaw; D.g.rotation.x=-Math.asin(Math.max(-0.5, Math.min(0.5, (f-b)/(0.46*s)))); }
function buildDog(coat){
  const B=[], parts=[];
  const bone=(par,x,y,z)=>{ const b=new T.Bone(); b.position.set(x,y,z); if(par>=0) B[par].add(b); B.push(b); return B.length-1; };
  const root=bone(-1,0,0.44,0), head=bone(root,0,0.10,0.30), tail=bone(root,0,0.06,-0.32);
  const legs=[bone(root,-0.08,-0.04,0.22), bone(root,0.08,-0.04,0.22), bone(root,-0.08,-0.03,-0.24), bone(root,0.08,-0.03,-0.24)];
  const add=(geo,m,c,b)=>parts.push({geo:geo, matrix:m, color:c, bone:b});
  add(new T.SphereGeometry(0.5,12,8), _pm(0,0.44,0, 0.24,0.25,0.66), coat, root);
  add(new T.SphereGeometry(0.5,10,8), _pm(0,0.47,0.20, 0.24,0.27,0.30), coat, root);
  add(new T.CylinderGeometry(0.065,0.08,0.18,8), _pm(0,0.53,0.30, 1,1,1, 0.7), coat, head);
  add(new T.SphereGeometry(0.085,10,8), _pm(0,0.60,0.38), coat, head);
  add(new T.BoxGeometry(0.075,0.065,0.11), _pm(0,0.575,0.47), coat, head);
  add(new T.SphereGeometry(0.018,6,5), _pm(0,0.595,0.53), "#1a1614", head);
  for(const s of [-1,1]){ add(new T.BoxGeometry(0.02,0.10,0.06), _pm(s*0.075,0.57,0.36), "#a07c4c", head);
                          add(new T.SphereGeometry(0.011,6,5), _pm(s*0.04,0.625,0.445), "#1a1614", head); }
  add(new T.TorusGeometry(0.07,0.012,5,12), _pm(0,0.53,0.31, 1,1,1, 1.2), "#b3151b", head);
  add(new T.CylinderGeometry(0.02,0.012,0.30,6), _pm(0,0.58,-0.44, 1,1,1, -0.9), coat, tail);
  legs.forEach((b,k)=>{ const x=(k%2?0.08:-0.08), z=k<2?0.22:-0.24;
    add(new T.CylinderGeometry(0.035,0.026,0.38,7), _pm(x,0.21,z), coat, b);
    add(new T.SphereGeometry(0.03,6,5), _pm(x,0.025,z+0.02, 1,0.7,1.3), coat, b); });
  const mesh=skinned(parts, B);
  const g=new T.Group(); g.add(mesh); scene.add(g);
  return {g:g, B:B, head:head, tail:tail, legs:legs};
}

/* ---- where people walk ---------------------------------------------------- */
const _WALK_X=-23.6, _DOOR={x:-7.0, z:0}, _INSIDE={x:-4.4, z:0.3};
// from a stall to the front door, the way a person would go
function _doorPath(st){
  const pts=[];
  // along the walk to the gap between the flower beds (|z| < 4.5), clear of
  // the bin in the middle of it, then straight across the plaza to the door
  const toPlaza=z=>{ pts.push({x:_WALK_X, z:z});
    let zz=clamp(z,-3.3,3.3); if(Math.abs(zz)<1.25) zz=(z<0?-1.25:1.25);
    pts.push({x:_WALK_X, z:zz}); pts.push({x:-19.5, z:zz*0.85}); pts.push({x:-12, z:zz*0.3});
    pts.push(_DOOR); pts.push(_INSIDE); };
  if(st.E){
    const zl=st.zs-1.375;
    pts.push({x:st.px-0.4, z:st.zs-1.05}); pts.push({x:-27.6, z:zl}); pts.push({x:-25.3, z:zl});
    toPlaza(zl);
  }else{
    const zl=st.zs+1.375, zc=st.zs>0?14.5:-14.5;
    pts.push({x:st.px+0.4, z:st.zs+1.05}); pts.push({x:-40.0, z:zl}); pts.push({x:-38.9, z:zl+(zc>zl?0.6:-0.6)});
    pts.push({x:-38.9, z:zc}); pts.push({x:-27.2, z:zc}); pts.push({x:-24.6, z:zc});
    toPlaza(zc);
  }
  return pts;
}
/* ---- keeping clear ---------------------------------------------------------
   A person is a disc BODY_R across. They do not stand in a collider (a
   planter, a post, a bin, a parked car) or on a flower bed, and nobody walks
   into another person. _hitAt answers whether a disc there would touch any
   of it; a walker probes ahead with it and bends its line round whatever
   is in the way, the side it first chose, until the way is clear. */
const BODY_R=0.28;
function _hitAt(x, z, y, r, self){
  const own=self && self.v ? self.v.col : null;                         // a driver's own car is not in the way
  const lo=y+0.30, hi=y+1.75;                                            // (a curb is stepped over)
  if(_hitList(colsNear(x,z), x, z, r, lo, hi, own) || _hitList(COL_BIG, x, z, r, lo, hi, own) || _hitList(COL_DYN, x, z, r, lo, hi, own)) return true;
  for(let i=0;i<KEEP_OFF.length;i++){ const k=KEEP_OFF[i]; if(x>k.x0-r && x<k.x1+r && z>k.z0-r && z<k.z1+r) return true; }
  const rr=(r+BODY_R)*(r+BODY_R);
  for(let i=0;i<PEOPLE.length;i++){ const q=PEOPLE[i];
    if(q===self || q.sat || !q.P || Math.abs(q.y-y)>=1.2 || (q.x-x)*(q.x-x)+(q.z-z)*(q.z-z)>=rr) continue;     // (sat in a stall, behind its door)
    if(!q.P.g.visible || q.kind==="driver" && q.state!=="out" && q.state!=="back" && q.state!=="inside") continue;
    return true;
  }
  return false;
}
// (the boxes first by their bounds, which throws out nearly all of them, then the turned ones by their turn)
function _hitList(L, x, z, r, lo, hi, own){
  for(let i=0;i<L.length;i++){ const c=L[i];
    if(x<c.x0-r || x>c.x1+r || z<c.z0-r || z>c.z1+r || c.y1<lo || c.y0>hi || c===own) continue;
    if(c.ob){ if(obNear(c.ob,x,z,r)) return true; continue; }
    const qx=x<c.x0 ? c.x0 : x>c.x1 ? c.x1 : x, qz=z<c.z0 ? c.z0 : z>c.z1 ? c.z1 : z, dx=x-qx, dz=z-qz;
    if(dx*dx+dz*dz<r*r) return true; }
  return false;
}
// the nearest place to (x,z) at the same level where a person stands clear
function _clearSpot(x, z, y, self){
  const r=BODY_R+0.10;
  if(!_hitAt(x,z,y,r,self)) return {x:x, z:z};
  for(let d=0.1; d<=2.5; d+=0.1) for(let k=0;k<24;k++){
    const a=k/24*Math.PI*2, cx=x+Math.sin(a)*d, cz=z+Math.cos(a)*d;
    if(Math.abs(surfaceY(cx,cz,y+0.3)-y)<0.08 && !_hitAt(cx,cz,y,r,self)) return {x:cx, z:cz};
  }
  return {x:x, z:z};
}
// a walker: follows its points at its pace, turns smoothly, steps round
// what is in its way, stands on whatever is there
function _stepWalker(p, dt, speed){
  const tgt=p.path[p.pi];
  if(!tgt) return true;
  const dx=tgt.x-p.x, dz=tgt.z-p.z, d=Math.hypot(dx,dz);
  // stop for you, the way people do
  const px=player.pos.x-p.x, pz=player.pos.z-p.z, ahead=(px*dx+pz*dz)/(d||1);
  const pd=Math.hypot(px,pz);
  let sp=speed;
  if(!driving && pd<1.3 && ahead>0) sp=0;
  // there, or as near as it can be got (held up, or a long while circling it)
  p.wpT=(p.wpT||0)+dt;
  if(d<0.25 || (d<0.9 && p.stuck>0.6) || (d<2.5 && p.wpT>9)){ p.pi++; p.stuck=0; p.wpT=0; return p.pi>=p.path.length; }
  let want=Math.atan2(dx,dz);
  // look a stride ahead; if that is blocked, bend the line a little at a
  // time toward the side already chosen, then the other, until it is not.
  // Someone already in a tight spot (or held up for long) just goes on out.
  const y=(p.y===undefined?0:p.y), look=Math.min(0.75, d);
  const free=a=>!_hitAt(p.x+Math.sin(a)*look, p.z+Math.cos(a)*look, y, BODY_R, p) &&
                !_hitAt(p.x+Math.sin(a)*look*0.5, p.z+Math.cos(a)*look*0.5, y, BODY_R, p);
  const loose=(p.stuck||0)>1.5 || _hitAt(p.x, p.z, y, BODY_R*0.8, p);
  if(!loose && !free(want)){
    const side=p.side||1; let found=false;
    bend: for(const k of [1,2,3,4,5,6]) for(const s of [side,-side]){
      const a=want+s*k*0.28;
      if(free(a)){ want=a; p.side=s; found=true; break bend; }
    }
    if(!found){ sp=0; p.stuck=(p.stuck||0)+dt; }
  }else if(p.side && Math.random()<dt*0.5) p.side=0;
  let dy=want-p.yaw; while(dy>Math.PI) dy-=Math.PI*2; while(dy<-Math.PI) dy+=Math.PI*2;
  p.yaw+=dy*Math.min(1,dt*7);
  // (round 60) speed eased, slower through a sharp turn; the stride's size follows it
  const vt=sp*clamp(0.35+0.65*Math.cos(Math.min(Math.abs(dy), 1.4)), 0.3, 1); p.wspd=p.wspd===undefined ? vt : p.wspd+clamp(vt-p.wspd, -dt*(sp>0 ? 3.2 : 7), dt*1.8);
  if(p.P) p.P.gaitAmp=clamp(p.wspd/(speed||1.3), 0.35, 1.1);
  const step=Math.min(d, p.wspd*dt), nx=p.x+Math.sin(p.yaw)*step, nz=p.z+Math.cos(p.yaw)*step;
  // never into anything: hold where you are instead, and after a moment
  // give the point up and make for the next one
  if(step>0 && !loose && _hitAt(nx, nz, y, BODY_R*0.9, p)){ p.stuck=(p.stuck||0)+dt; p.moving=false; p.wspd=Math.max(0, p.wspd-dt*7); return false; }
  if(step>0) p.stuck=Math.max(0,(p.stuck||0)-dt*0.5);
  p.x=nx; p.z=nz;
  p.y=surfaceY(p.x, p.z, y+0.45);
  p.ph=(p.ph+step/1.45)%1;
  p.moving=step>0 && p.wspd>0.12;
  return false;
}
// someone coming or going is at this door: it opens for them (17-player).
// A stall's door opens only for whoever is going in or coming out of it,
// and only as they reach it; with them sat inside it stays shut.
function npcNearDoor(d){
  if(LIVING_AWAY) return false;
  const reach=d.stall ? 0.95 : 2.4;
  for(const p of PEOPLE){
    if(p.cust){ if(p.holdDoor===d) return true;
      if(!p.walking || (d.occ && d.occBy!==p)) continue;
      if(Math.abs(p.y-d.y)<1.8 && Math.hypot(p.x-d.x, p.z-d.z)<reach) return true;
      continue; }
    if(p.kind!=="driver") continue;
    if(p.state!=="out" && p.state!=="back" && !(p.state==="inside" && p.walking)) continue;
    if(d.occ && d.occBy!==p) continue;
    if(Math.abs(p.y-d.y)<1.8 && Math.hypot(p.x-d.x, p.z-d.z)<reach) return true;
  }
  return false;
}

/* ---- inside: what people come in for -------------------------------------
   Nobody pulls off I-79 to stand in the lobby. They use the restroom (a
   urinal or a stall, then a sink, sometimes the dryer), or buy something
   from the machines, or turn the brochure rack a while, or a bit of each;
   then back out to the car. The way between is found on a grid over the
   building's floor round everything solid in it, and pulled straight
   wherever a line is clear. Now and then whoever was in a stall leaves it
   in a state (09-building's MESS): somebody has to clean that up. */
const _IG={x0:-5.65, z0:-14.1, x1:5.65, z1:14.1, cs:0.2, nx:0, nz:0, ok:null};
function _staticHit(x, z, y, r){
  const hit=c=>{ if(c.y1<y+0.30 || c.y0>y+1.75) return false;
    if(c.ob) return obNear(c.ob,x,z,r);
    const qx=clamp(x,c.x0,c.x1), qz=clamp(z,c.z0,c.z1), dx=x-qx, dz=z-qz;
    return dx*dx+dz*dz<r*r; };
  const near=colsNear(x,z);
  for(let i=0;i<near.length;i++) if(hit(near[i])) return true;
  for(let i=0;i<COL_BIG.length;i++) if(hit(COL_BIG[i])) return true;
  return false;
}
function _igBuild(){
  const G=_IG; G.nx=Math.round((G.x1-G.x0)/G.cs)+1; G.nz=Math.round((G.z1-G.z0)/G.cs)+1;
  G.ok=new Uint8Array(G.nx*G.nz);
  for(let j=0;j<G.nz;j++) for(let i=0;i<G.nx;i++){
    const x=G.x0+i*G.cs, z=G.z0+j*G.cs;
    G.ok[j*G.nx+i]=(!_staticHit(x,z,FL,BODY_R+0.04) && Math.abs(surfaceY(x,z,FL+0.4)-FL)<0.06) ? 1 : 0;
  }
}
function _igCell(x,z){ const G=_IG, i=Math.round((x-G.x0)/G.cs), j=Math.round((z-G.z0)/G.cs);
  return (i<0||j<0||i>=G.nx||j>=G.nz) ? -1 : j*G.nx+i; }
function _igNear(x,z){
  const G=_IG, c=_igCell(x,z); if(c>=0 && G.ok[c]) return c;
  let best=-1, bd=1e9;
  const i0=Math.round((x-G.x0)/G.cs), j0=Math.round((z-G.z0)/G.cs);
  for(let dj=-5;dj<=5;dj++) for(let di=-5;di<=5;di++){
    const i=i0+di, j=j0+dj; if(i<0||j<0||i>=G.nx||j>=G.nz || !G.ok[j*G.nx+i]) continue;
    const d=di*di+dj*dj; if(d<bd){ bd=d; best=j*G.nx+i; }
  }
  return best;
}
function _igLOS(ax,az,bx,bz){
  const d=Math.hypot(bx-ax,bz-az), n=Math.max(1,Math.ceil(d/0.07));
  for(let k=0;k<=n;k++){ const t=k/n, c=_igCell(ax+(bx-ax)*t, az+(bz-az)*t); if(c<0 || !_IG.ok[c]) return false; }
  return true;
}
// A* over the grid, 8 ways, no cutting corners; the cells pulled into a few straight legs
function _igPath(ax, az, bx, bz){
  if(!_IG.ok) _igBuild();
  const G=_IG, s=_igNear(ax,az), g=_igNear(bx,bz);
  if(s<0 || g<0) return [{x:bx, z:bz}];
  const N=G.nx*G.nz, gs=new Float32Array(N).fill(1e9), from=new Int32Array(N).fill(-1), shut=new Uint8Array(N);
  const gi=g%G.nx, gj=(g/G.nx)|0, h=c=>{ const i=c%G.nx, j=(c/G.nx)|0, di=Math.abs(i-gi), dj=Math.abs(j-gj); return Math.max(di,dj)+0.414*Math.min(di,dj); };
  // the open set: a binary heap on f
  const hc=[], hf=[];
  const hpush=(c,f)=>{ let i=hc.length; hc.push(c); hf.push(f);
    while(i>0){ const p=(i-1)>>1; if(hf[p]<=hf[i]) break; [hc[p],hc[i]]=[hc[i],hc[p]]; [hf[p],hf[i]]=[hf[i],hf[p]]; i=p; } };
  const hpop=()=>{ const c=hc[0], lc=hc.pop(), lf=hf.pop();
    if(hc.length){ hc[0]=lc; hf[0]=lf; let i=0;
      for(;;){ const l=i*2+1, r=l+1; let m=i;
        if(l<hc.length && hf[l]<hf[m]) m=l; if(r<hc.length && hf[r]<hf[m]) m=r;
        if(m===i) break; [hc[m],hc[i]]=[hc[i],hc[m]]; [hf[m],hf[i]]=[hf[i],hf[m]]; i=m; } }
    return c; };
  gs[s]=0; hpush(s, h(s));
  while(hc.length){
    const c=hpop();
    if(c===g) break;
    if(shut[c]) continue; shut[c]=1;
    const ci=c%G.nx, cj=(c/G.nx)|0;
    for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){
      if(!di && !dj) continue;
      const i=ci+di, j=cj+dj; if(i<0||j<0||i>=G.nx||j>=G.nz) continue;
      const n=j*G.nx+i; if(!G.ok[n] || shut[n]) continue;
      if(di && dj && (!G.ok[cj*G.nx+i] || !G.ok[j*G.nx+ci])) continue;
      const ng=gs[c]+(di&&dj?1.414:1);
      if(ng<gs[n]){ gs[n]=ng; from[n]=c; hpush(n, ng+h(n)); }
    }
  }
  if(from[g]<0 && g!==s) return [{x:bx, z:bz}];
  const cells=[]; for(let c=g; c>=0; c=from[c]){ cells.push(c); if(c===s) break; }
  cells.reverse();
  const pt=c=>({x:G.x0+(c%G.nx)*G.cs, z:G.z0+((c/G.nx)|0)*G.cs});
  const out=[]; let cur={x:ax, z:az}, k=0;
  while(k<cells.length-1){
    let far=k+1;
    for(let m=k+2;m<cells.length;m++){ const q=pt(cells[m]); if(_igLOS(cur.x,cur.z,q.x,q.z)) far=m; else break; }
    cur=pt(cells[far]); out.push(cur); k=far;
  }
  if(out.length) out.pop();
  out.push({x:bx, z:bz});
  return out;
}
const _VEND_SPOTS=[-3.35,-2.25,-1.15].map(z=>({x:LOBBY.x1-1.36, z:z, yaw:Math.PI/2, busy:null}));
const _RACK_SPOT={x:-3.92, z:-3.6, yaw:-Math.PI/2, busy:null};
const _MAP_SPOT={x:-3.2, z:-4.55, yaw:Math.PI, busy:null};          // in front of the state map on the north wall
// is the player standing on it (or about to)? then it is not free
const _youAt=(x,z,r)=>!driving && !droneMode && Math.abs(player.feetY-FL)<1 && Math.hypot(player.pos.x-x, player.pos.z-z)<r;
function _planInside(p){
  const room=p.P.female ? RESTROOMS.women : RESTROOMS.men, plan=[], r=Math.random();
  if(r<0.66){
    plan.push({kind:(!p.P.female && Math.random()<0.62) ? "urinal" : "stall", room:room});
    if(Math.random()<0.85) plan.push({kind:"sink", room:room});
    if(Math.random()<0.45) plan.push({kind:"dryer", room:room});
    if(Math.random()<0.22) plan.push({kind:"vend"});
    else if(Math.random()<0.12) plan.push({kind:"rack"});
    else if(Math.random()<0.16) plan.push({kind:"map"});
  }else if(r<0.86){
    if(Math.random()<0.3) plan.push({kind:"rack"});
    if(Math.random()<0.25) plan.push({kind:"map"});
    plan.push({kind:"vend"});
  }else plan.push({kind:Math.random()<0.5?"rack":"map"});
  return plan;
}
// a free one of the kind wanted (a clean stall over a dirty one)
function _pickSpot(step){
  let list;
  if(step.kind==="urinal") list=step.room.urinals.filter(u=>!u.low || Math.random()<0.2);
  else if(step.kind==="stall"){ list=step.room.stalls; const clean=list.filter(s=>!s.mess && !s.busy); if(clean.length) list=clean; }
  else if(step.kind==="sink") list=step.room.sinks;
  else if(step.kind==="dryer") list=step.room.dryers;
  else if(step.kind==="vend") list=_VEND_SPOTS;
  else if(step.kind==="map") list=[_MAP_SPOT];
  else list=[_RACK_SPOT];
  const free=list.filter(o=>!o.busy && !_youAt(o.sit?o.sit.x:o.x, o.sit?o.sit.z:o.z, 0.8));
  return free.length ? free[(Math.random()*free.length)|0] : null;
}
const _DUR={urinal:[16,32], stall:[40,110], sink:[5,9], dryer:[7,11], vend:[9,13], rack:[9,24], map:[10,26]};
// begin the next thing on the list: find a free one, and the way to it
function _nextStep(p){
  const step=p.plan[p.si];
  if(!step){                                              // done: to the door, then the way back to the car
    p.path=_igPath(p.x, p.z, _INSIDE.x, _INSIDE.z); p.pi=0; p.walking=true; p.leaving=true; p.spot=null; return; }
  if(step.kind==="vend" && GRID.bldg<0.5){ p.si++; _nextStep(p); return; }      // the machines are dark
  const o=_pickSpot(step);
  if(!o){ p.waitT=(p.waitT||0)+1; if(p.waitT>14){ p.waitT=0; p.si++; } p.hold=1; return; }   // all taken: wait, or give it up
  p.waitT=0; o.busy=p; p.spot=o; p.act=step.kind;
  const D=_DUR[step.kind]; p.dur=D[0]+Math.random()*(D[1]-D[0]);
  if(step.kind==="stall") p.path=_igPath(p.x, p.z, o.front.x, o.front.z).concat([o.mouth, o.inside]);
  else p.path=_igPath(p.x, p.z, o.x, o.z);
  p.pi=0; p.wpT=0; p.walking=true; p.doing=0;
}
// let go of whatever they were at
function _freeSpot(p){
  const o=p.spot; if(!o) return;
  if(o.busy===p) o.busy=null;
  if(o.door && o.door.occBy===p){ o.door.occ=false; o.door.occBy=null; }
  if(o.col){ const i=COL_DYN.indexOf(o.col); if(i>=0) COL_DYN.splice(i,1); }
  p.spot=null;
}
function _stepInside(p, dt, now){
  if(p.hold>0){ p.hold-=dt; if(p.hold<=0) _nextStep(p); return; }
  if(p.walking){
    if(_stepWalker(p, dt, 1.1)){
      p.walking=false;
      if(p.leaving){ p.state="back"; p.path=p.out.slice().reverse(); p.pi=1; p.leaving=false; return; }
      if(p.act==="stall-out"){ _freeSpot(p); p.si++; _nextStep(p); return; }
      // there: face the thing, and get on with it
      p.doing=0; p.x0=p.x; p.z0=p.z;
      if(p.act==="stall"){ const o=p.spot; o.door.occ=true; o.door.occBy=p; }
    }
    return;
  }
  const o=p.spot; if(!o){ _nextStep(p); return; }
  p.doing+=dt;
  // the last step or two up to it, square on
  if(!p.sat){ const at=p.act==="stall" ? o.inside : o, k=Math.min(1, dt*3);
    p.x+=(at.x-p.x)*k; p.z+=(at.z-p.z)*k; }
  let dy=o.yaw-p.yaw; while(dy>Math.PI) dy-=Math.PI*2; while(dy<-Math.PI) dy+=Math.PI*2;
  p.yaw+=dy*Math.min(1,dt*5);
  if(p.act==="stall"){
    // the door shuts behind them, then they sit; when they get up, a
    // flush, and once in a while they leave it for somebody else
    if(p.doing>0.8 && !p.sat){ p.sat=true; p.x=o.sit.x; p.z=o.sit.z; }
    if(p.doing>p.dur){
      p.sat=false; p.x=o.inside.x; p.z=o.inside.z;
      if(Math.random()<0.24){ o.mess=true; o.messMesh.visible=true; }
      else if(typeof AUDIO!=="undefined" && AUDIO.flush) AUDIO.flush(o.tx, o.dz);
      if(o.mess && Math.random()<0.5 && typeof AUDIO!=="undefined" && AUDIO.flush) AUDIO.flush(o.tx, o.dz);   // flushed, and it did not go
      p.act="stall-out"; p.walking=true; p.path=[o.mouth, o.front]; p.pi=0;
    }
    return;
  }
  if(p.act==="urinal" && p.doing>p.dur && !p.flushed){ p.flushed=true; if(typeof AUDIO!=="undefined" && AUDIO.flush && Math.random()<0.8) AUDIO.flush(o.x, o.z); }
  if(p.act==="dryer" && !p.dried && p.doing>0.6){ p.dried=true; if(typeof AUDIO!=="undefined") AUDIO.blip("dryer", o.x, o.z); }
  if(p.act==="vend"){
    if(!p.paid && p.doing>2.5){ p.paid=true; if(typeof AUDIO!=="undefined") AUDIO.blip("coin", o.x, o.z); }
    if(!p.got && p.doing>p.dur*0.62){ p.got=true; if(typeof AUDIO!=="undefined") AUDIO.blip("clunk", o.x, o.z); }
  }
  if(p.doing>p.dur){ p.flushed=p.dried=p.paid=p.got=false; _freeSpot(p); p.si++; _nextStep(p); }
}
// how each of those looks, over the standing (or sitting) pose
function _poseInside(p, now){
  const P=p.P, B=P.B, J=P.j, u=p.doing||0, a=p.act;
  if(p.walking || !p.spot){ poseP(P, p.moving?"walk":"stand", p.ph, now); return; }
  if(a==="stall"){
    if(p.sat){ poseP(P, "sit", 0, now); sitFeet(P);
      B[J.head].rotation.set(0.38, 0, 0);                              // on the phone, like everyone
      B[J.shR].rotation.set(-0.62, 0, 0.18); B[J.elR].rotation.x=-1.55; B[J.shL].rotation.x=-0.25; B[J.elL].rotation.x=-0.5; }
    else poseP(P, "stand", 0, now);
    return;
  }
  if(a==="rack"){ poseP(P, "read", 0, now); B[J.head].rotation.y=Math.sin(now*0.4+p.seed)*0.25; return; }
  if(a==="map"){ poseP(P, "stand", 0, now);
    // looking it over, the head going along the interstates; now and then a finger on where we are
    B[J.head].rotation.set(-0.06+Math.sin(now*0.23+p.seed)*0.05, Math.sin(now*0.31+p.seed)*0.3, 0);
    const pt=Math.max(0, Math.sin(u*0.35+p.seed)), up=smoothstep(0.55,0.8,pt);
    B[J.shR].rotation.set(-0.12-up*1.25, 0, -0.06+up*0.2); B[J.elR].rotation.x=-0.12-up*0.35;
    B[J.shL].rotation.set(0.05, 0, 0.12); B[J.elL].rotation.x=-0.6; return; }
  poseP(P, "stand", 0, now);
  B[J.head].rotation.y*=0.2;
  if(a==="urinal"){
    B[J.shL].rotation.set(-0.38, 0, 0.22); B[J.shR].rotation.set(-0.38, 0, -0.22);
    B[J.elL].rotation.x=B[J.elR].rotation.x=-0.45;
    B[J.head].rotation.x=u<3 ? 0.35 : -0.05+Math.sin(now*0.3+p.seed)*0.05; B[J.head].rotation.y=u<3?0:Math.sin(now*0.2+p.seed)*0.3;
  }else if(a==="sink"||a==="dryer"){
    const rub=Math.sin(now*(a==="sink"?9:6))*0.08;
    B[J.shL].rotation.set(a==="sink"?-0.72:-0.95, 0, 0.20); B[J.shR].rotation.set(a==="sink"?-0.72:-0.95, 0, -0.20);
    B[J.elL].rotation.x=-0.55+rub; B[J.elR].rotation.x=-0.55-rub;
    B[J.head].rotation.x=0.30; B[J.spine].rotation.x=a==="sink"?0.12:0.04;
  }else if(a==="vend"){
    const t=u/(p.dur||10);
    if(t<0.55){ B[J.shR].rotation.set(-1.15, 0, -0.05); B[J.elR].rotation.x=-0.45+Math.sin(now*5)*0.04*(t>0.2?1:0); B[J.head].rotation.x=0.05; }
    else if(t<0.62){ B[J.head].rotation.x=0.25; }
    else if(t<0.82){ B[J.spine].rotation.x=0.75; B[J.head].rotation.x=0.15;
      B[J.hpL].rotation.x=B[J.hpR].rotation.x=-0.55; B[J.knL].rotation.x=B[J.knR].rotation.x=0.95;
      B[J.root].position.y=P.HIP-0.20; B[J.shR].rotation.set(-1.0, 0, 0); B[J.elR].rotation.x=-0.2; }
    else { B[J.shR].rotation.set(-0.6, 0, 0); B[J.elR].rotation.x=-1.2; B[J.head].rotation.x=0.2; }   // reading the wrapper
  }
}
const PEOPLE_API=(function(){
  let seedR=_trng ? _trng(9137) : Math.random;
  // a driver gets out of a car that has just parked
  function arrive(v){
    const R=v.route; if(!R || !R.stall) return;
    const P=randomPerson(seedR); P.g.visible=false;
    const p={kind:"driver", P:P, v:v, path:_doorPath(R.stall), pi:0, x:0, z:0, y:0, yaw:0, ph:0, seed:Math.random()*10,
             state:"wait", t:1.6+Math.random()*1.5, done:false};
    p.x=p.path[0].x; p.z=p.path[0].z; p.y=groundY(p.x,p.z);
    R.ped=p; PEOPLE.push(p);
  }
  return {arrive:arrive};
})();
(function ambient(){
  const r=_trng(5521);
  // two at a table in the grove, by day
  const tb=PICNIC[3]||PICNIC[0];
  if(tb){
    const c=Math.cos(tb.ry), s=Math.sin(tb.ry);
    for(const [lx,lz] of [[-0.45,0.62],[0.45,-0.62]]){
      const x=tb.x+lx*c+lz*s, z=tb.z-lx*s+lz*c, P=randomPerson(r);
      // (round 67: on the bench's top, 5.5 cm over it as every sitter is (poseP's sit puts the root 0.50 over the group); at
      //  the ground and 2 cm they sat 10 cm down into the plank)
      const by=(tb.y!==undefined ? tb.y : Terrain.groundAt(tb.x,tb.z))+0.4725+0.005;
      PEOPLE.push({kind:"sit", P:P, x:x, z:z, y:by+0.055-0.50, yaw:Math.atan2(tb.x-x, tb.z-z), seed:r()*10, dayOnly:true});
    }
  }
  // a smoker by the post outside the door, on the paving between the
  // planter and the doors' swing, facing the lot, a cigarette going
  const sm={kind:"stand", mode:"smoke", P:randomPerson(r), x:-7.35, z:-1.95, y:PLAZA_Y, yaw:-Math.PI/2-0.25, seed:r()*10};
  sm.cig=giveCigarette(sm.P); PEOPLE.push(sm);
  // (the truckers, the one on the phone among them, are 14i's)
  // (the state map in the lobby is one of the things visitors stop at: _MAP_SPOT)
  // somebody sat in the grass with their back to the big boulder by the
  // grove, legs out, a paperback; now and then a page, now and then a look round.
  // Their back rests ON the rock: the boulder's own shape (08's boulder at
  // 26,-34) is built again here, and they are slid out from it along the way
  // they face until nothing of them is inside it, a centimetre or so clear.
  { const P=randomPerson(r), bk=new T.Group();
    for(const sd of [-1,1]){ const pg=new T.Mesh(new T.BoxGeometry(0.075,0.008,0.11), new T.MeshStandardMaterial({color:sd<0?0x2a5d9a:0xf2efe6, roughness:0.8}));
      pg.position.set(sd*0.038, 0, 0); pg.rotation.z=-sd*0.25; bk.add(pg); }
    bk.position.set(-0.06, -0.31, 0.06); P.B[P.j.elR].add(bk);
    const sitPose=(p, now, F)=>{ poseP(P, "stand", 0, now); const B=P.B, J=P.j;
      B[J.root].position.y=0.13;
      // one knee up (round 67: the right thigh raised well over level, and the knee folded just so far that the heel is on
      //  the grass, worked out for this person's own height as 14b's sitFeet does; at -1.42 / 0.55 the shin went 0.34 m in)
      //  The other leg lies out along the grass, its thigh a little up and the knee a little bent so the heel rests on it.
      const h=P.h, L=0.46*h, a=0.088*h, FL=Math.hypot(L, a);
      const knee=(t1, d)=>{ const gd=Terrain.groundAt((p.x||0)-d, p.z||0)-(p.y||0), R=0.13-0.03*h-0.44*h*Math.cos(t1)-0.006-gd;
        return -(Math.atan2(a, L)+Math.acos(clamp(R/FL, -1, 1)))-t1; };
      B[J.hpL].rotation.set(-1.75, 0, 0.10); B[J.hpR].rotation.set(-2.35, 0, -0.06);
      B[J.knL].rotation.x=knee(-1.75, 0.85*h); B[J.knR].rotation.x=knee(-2.35, 0.6*h);
      B[J.spine].rotation.x=-0.30;                                               // back to the rock
      const look=F ? F.look : smoothstep(0.85,0.97,Math.sin(now*0.11+p.seed));  // now and then, a look round
      B[J.head].rotation.set(0.55-look*0.6, look*0.7*(F ? F.side : Math.sin(now*0.3)), 0);
      B[J.shR].rotation.set(-0.95, 0, -0.10); B[J.elR].rotation.x=-1.05;
      const turn=F ? F.turn : smoothstep(0.96,1.0,Math.sin(now*0.23+p.seed*3)); // a page
      B[J.shL].rotation.set(-0.85-turn*0.2, 0, 0.12+turn*0.2); B[J.elL].rotation.x=-1.15; };
    const RK={x:26, z:-34, s:1.4, seed:21}, yaw=-Math.PI/2;
    const rock=new T.Mesh(rockGeo(RK.s, RK.seed), new T.MeshBasicMaterial({side:T.DoubleSide}));
    rock.position.set(RK.x, RK.s*0.32, RK.z); rock.rotation.set(0, RK.seed, 0, "YXZ"); rock.updateMatrixWorld(true);
    const rc=new T.Raycaster(), C=rock.position, _v=new T.Vector3(), _d=new T.Vector3();
    // the rock is star-shaped about its middle: a point is inside if the surface is further out along the same line
    const inside=(q, pad)=>{ _d.subVectors(q, C); const L=_d.length(); if(L<1e-6) return true; _d.divideScalar(L);
      rc.set(C, _d); rc.far=RK.s*2; const h=rc.intersectObject(rock, false)[0]; return !!h && h.distance>L-pad; };
    const ps={x:24.48, z:-33.85, y:0, seed:r()*10};
    const fx=Math.sin(yaw), fz=Math.cos(yaw);                                     // the way they face, away from the rock
    // (every way they move: head down on the page, looking round either way, a page turning)
    const POSES=[{look:0,side:0,turn:0},{look:1,side:1,turn:0},{look:1,side:-1,turn:0},{look:0,side:0,turn:1}];
    const clash=()=>{ for(const F of POSES) if(clash1(F)) return true; return false; };
    const clash1=(F)=>{ ps.y=Terrain.groundAt(ps.x, ps.z); sitPose(ps, 0, F); P.g.position.set(ps.x, ps.y, ps.z); P.g.rotation.y=yaw;
      P.g.updateMatrixWorld(true); let hit=false;
      P.g.traverse(o=>{ if(hit || !o.isMesh || o.parent===bk) return; const A=o.geometry.attributes.position;
        for(let i=0;i<A.count;i++){
          if(o.isSkinnedMesh) o.boneTransform(i, _v); else _v.fromBufferAttribute(A, i);
          _v.applyMatrix4(o.matrixWorld);
          if(_v.distanceTo(C)<RK.s*1.25 && inside(_v, 0.018)){ hit=true; return; } } });
      return hit; };
    // in until they touch, then out until they don't
    for(let k=0;k<60 && !clash();k++){ ps.x-=fx*0.01; ps.z-=fz*0.01; }
    for(let k=0;k<120 && clash();k++){ ps.x+=fx*0.01; ps.z+=fz*0.01; }
    rock.geometry.dispose();
    PEOPLE.push({kind:"custom", P:P, x:ps.x, z:ps.z, y:ps.y, yaw:yaw, seed:ps.seed, dayOnly:true,
      upd:(p, dt, now, dark, cd)=>{
        const on=dark<0.55; P.g.visible=on; if(!on) return;
        p.y=standY(p.x,p.z);
        if(cd<80) sitPose(p, now);
        P.g.position.set(p.x, p.y, p.z); P.g.rotation.y=p.yaw; }});
    KEEP_OFF.push({x0:ps.x-0.9, x1:ps.x+0.9, z0:ps.z-0.55, z1:ps.z+0.55}); }
  // and a dog being walked round the pet area
  // (south of the bag dispenser at 15.4, 67.2, not through it)
  // (round 67: and east of the walk's round end at 12.6, 66.6, a disc 4 cm up; it is stood on where it is drawn, 06's walkTopAt)
  const loopPts=[{x:14.6,z:65.2},{x:19,z:65.8},{x:25,z:73},{x:26,z:86},{x:20,z:93},{x:13,z:88},{x:11,z:78},{x:14.3,z:69.6}];
  const w={kind:"dogwalk", P:randomPerson(r), path:loopPts, pi:0, x:14.6, z:65.2, y:0, yaw:0, ph:0, seed:r()*10, dayOnly:true,
           dog:buildDog(r()<0.5?"#c9a066":"#2a2420"), pause:0, dx:14.6, dz:64.4, dyaw:0, dph:0, sniff:0};
  const lm=new T.LineBasicMaterial({color:0x8a1a1a});
  w.leash=new T.Line(new T.BufferGeometry().setFromPoints([V3(),V3()]), lm); w.leash.frustumCulled=false; scene.add(w.leash);
  PEOPLE.push(w);
  // nobody is placed standing in anything: each one standing is moved, if
  // need be, to the nearest spot at the same level that is clear
  for(const p of PEOPLE) if(p.kind==="stand"){ const c=_clearSpot(p.x, p.z, p.y, p); p.x=c.x; p.z=c.z; }
})();
const _hand=new T.Vector3(), _col=new T.Vector3();
let _peopleAway=false;
function updatePeople(dt, now, dark){
  // (zombie mode: everyone put away whole and left as they were; and back as they were after)
  if(LIVING_AWAY!==_peopleAway){ _peopleAway=LIVING_AWAY;
    for(const p of PEOPLE){
      if(LIVING_AWAY){ p._away={g:p.P.g.visible, d:p.dog ? p.dog.g.visible : false, l:p.leash ? p.leash.visible : false};
        p.P.g.visible=false; if(p.dog) p.dog.g.visible=false; if(p.leash) p.leash.visible=false; }
      else if(p._away){ const a=p._away; p._away=null; p.P.g.visible=a.g; if(p.dog) p.dog.g.visible=a.d; if(p.leash) p.leash.visible=a.l; } } }
  if(LIVING_AWAY) return;
  for(let i=PEOPLE.length-1;i>=0;i--){
    const p=PEOPLE[i], P=p.P;
    if(P.seed===undefined) P.seed=p.seed||0;
    if(p.dayOnly){ const on=dark<0.55; P.g.visible=on; if(p.dog){ p.dog.g.visible=on; p.leash.visible=on; } if(!on) continue; }
    const cd=Math.hypot(p.x-camera.position.x, p.z-camera.position.z);
    if(p.kind==="sit"){ P.g.position.set(p.x,p.y,p.z); P.g.rotation.y=p.yaw; if(cd<90){ poseP(P,"sit",0,now); sitFeet(P); } continue; }
    if(p.kind==="teen" || p.kind==="custom"){ p.upd(p, dt, now, dark, cd); continue; }
    if(p.kind==="stand"){ if(cd<90) poseP(P,p.mode,0,now); P.g.position.set(p.x,p.y,p.z); P.g.rotation.y=p.yaw;
      if(p.cig) updateCigarette(p, dt, now, dark);
      continue; }
    if(p.kind==="dogwalk"){
      if(p.pause>0){ p.pause-=dt; p.moving=false; }
      else if(_stepWalker(p, dt, 0.95)){ p.pi=0; }
      if(p.pause<=0 && Math.random()<dt*0.04) p.pause=3+Math.random()*5;
      poseP(P, p.moving?"walk":"stand", p.ph, now);
      P.B[P.j.shL].rotation.x=-0.35; P.B[P.j.elL].rotation.x=-0.6;              // the leash hand
      P.g.position.set(p.x,p.y,p.z); P.g.rotation.y=p.yaw;
      // the dog: trots after the hand, sniffs when the walker stops
      const D=p.dog, lx=p.x+Math.sin(p.yaw-0.9)*1.6, lz=p.z+Math.cos(p.yaw-0.9)*1.6;
      const ddx=lx-p.dx, ddz=lz-p.dz, dd=Math.hypot(ddx,ddz);
      let sp=dd>0.5 ? Math.min(2.2, dd*1.6) : 0;
      if(sp>0){ let want=Math.atan2(ddx,ddz);
        // round a post or a bin, not through it
        const gy=standY(p.dx,p.dz), clear=a=>!_hitAt(p.dx+Math.sin(a)*0.55, p.dz+Math.cos(a)*0.55, gy, 0.26, p);
        if(!clear(want)){ let ok=false; for(const k of [1,2,3,4,5]){ for(const s of [1,-1]) if(clear(want+s*k*0.35)){ want+=s*k*0.35; ok=true; break; } if(ok) break; }
          if(!ok) sp=0; }
        let dy=want-p.dyaw; while(dy>Math.PI) dy-=Math.PI*2; while(dy<-Math.PI) dy+=Math.PI*2;
        p.dyaw+=dy*Math.min(1,dt*5); p.dx+=Math.sin(p.dyaw)*sp*dt; p.dz+=Math.cos(p.dyaw)*sp*dt; p.dph=(p.dph+sp*dt/0.9)%1; }
      for(let k=0;k<4;k++) D.B[D.legs[k]].rotation.x=sp>0 ? Math.sin((p.dph+(k===0||k===3?0:0.5))*Math.PI*2)*0.55 : 0;
      D.B[D.tail].rotation.y=Math.sin(now*11)*0.45;
      D.B[D.head].rotation.x=(sp>0?0.05:0.55+Math.sin(now*3)*0.1);
      dogStand(D, p.dx, p.dz, p.dyaw, sp>0 ? Math.abs(Math.sin(p.dph*Math.PI*2))*0.55 : 0);       // (on the walk where it crosses one, round 67)
      // the leash, hand to collar
      P.mesh.updateMatrixWorld(true);
      _hand.setFromMatrixPosition(P.B[P.j.elL].matrixWorld); _hand.y-=0.24;
      D.g.updateMatrixWorld(true); _col.set(0,0.55,0.31).applyMatrix4(D.g.matrixWorld);
      const a=p.leash.geometry.attributes.position; a.setXYZ(0,_hand.x,_hand.y,_hand.z); a.setXYZ(1,_col.x,_col.y,_col.z); a.needsUpdate=true;
      continue;
    }
    if(p.kind==="driver"){
      const R=p.v.route;
      if(p.state==="wait"){ p.t-=dt; if(p.t<=0){ p.state="out"; P.g.visible=true; if(typeof AUDIO!=="undefined") AUDIO.blip("door",p.x,p.z); } }
      else if(p.state==="out"){ if(_stepWalker(p, dt, 1.3)){ p.state="inside"; p.out=p.path; p.plan=_planInside(p); p.si=0; _nextStep(p); } }
      else if(p.state==="inside"){ _stepInside(p, dt, now); }
      else if(p.state==="back"){ if(_stepWalker(p, dt, 1.25)){ p.state="gone"; P.g.visible=false; p.t=2.5;
        if(typeof AUDIO!=="undefined") AUDIO.blip("door",p.x,p.z); } }
      else if(p.state==="gone"){ p.t-=dt; if(p.t<=0){ p.done=true; scene.remove(P.g); P.mesh.geometry.dispose();
        if(P.mesh.skeleton && P.mesh.skeleton.dispose) P.mesh.skeleton.dispose();                    // (and its bones' texture)
        PEOPLE.splice(i,1); continue; } }
      if(P.g.visible){
        if(p.state==="inside"){ if(cd<60) _poseInside(p, now); }
        else poseP(P, p.moving?"walk":"stand", p.ph, now);
        P.g.position.set(p.x,p.y,p.z); P.g.rotation.y=p.yaw; }
      if(!R){ p.done=true; if(p.spot) _freeSpot(p); }
    }
  }
}
