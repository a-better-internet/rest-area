/* REST AREA · tools/grounded.js
   Things floating, sunk or missing (round 67, phases 5 and 7). Six passes in one
   load of the world (with ?zdebug, so every baked and detail piece is known
   one by one), each a sweep of the whole world by kind of fault:

     people   every person shown (14q's crowds and 14b's people, at noon and
              at 22:00, each posed by the game's own updateLife with the camera
              brought to them, on a fixed clock, everyone's own clock at 0 and
              a seeded random, so every run poses them the same): the lowest point of each foot as drawn (the
              skinned mesh, bone by bone) against the highest surface drawn
              under it, and for anyone seated the bottom of the seat of their
              trousers against the seat under it (five columns 4 cm apart).
              Fails a foot more than 4 cm over what is under it or sunk more
              than 4.5 cm into it (1.5 cm into a walk, a trail or gravel: the
              buckets of 06's WALK_SRC, stood on as drawn), a seat with nothing under it from 6 cm
              below, or sunk more than 10 cm into the seat's top (everyone
              sinks a few centimetres: the median is printed). Moving people
              (a walk, a path, any speed) are judged by the planted foot only.
              Excused, and counted: a foot at a machine's pedals (job drive) or
              on a recliner's footrest; a sitter's foot off the floor when the
              seat is 0.62 h or more over it (a bar stool, a deck's edge), or a
              child's hanging under 20 cm from an adult's seat. Every person is
              posed on both frames (CROWD.poseAll: 14q poses one 70 m or more
              from its group's middle a third of the frames).
     props    every hand-built piece (ZDBG's entries, after the bake's growth)
              and every loose mesh, joined into clusters of pieces whose boxes
              come within 3 cm (a table's top, seats and legs; a sign and its
              posts). Big flat pieces (floors, paving, roofs, ceilings), glass,
              water and paint are what things stand on, not part of any
              cluster; decals and glows that write no depth are left out. A
              cluster stands if one of its lowest pieces rests, within 5 cm, on
              anything that is not itself (the ground as drawn, a floor,
              another thing), hangs if something is over its top or a wire runs
              through it, and is held if its box, 4 cm wider, meets something
              upright (a wall, a post). Fails a cluster that does none of these
              and stands 5 cm to 1.2 m over what is under it, and lists one
              sunk more than 10 cm into the ground on one side while it stands
              on another. A piece's foot set into the ground or a floor under
              30 cm deep rests on it. Instances (each of an InstancedMesh or an
              instanced geometry, the woods and crops left out) are stood on and
              hold things; a THREE.Line or a WIRES tube is a wire; a box within
              3 cm of a big thin piece is held by it; a sign's face alone is
              left to round 36's check. It cannot see a thing held by a piece
              more than 3 cm off: read its list by place, with shots.
              EXCUSED (phase 6), by kind, each counted and listed with its
              reason, never by a looser limit:
                a speck         the whole cluster under 1.5 cm each way (salt on
                                a belt): nobody sees what holds it.
                a screen        a ShaderMaterial plane (01's crtMaterial) by a
                                .game use: the cabinet's own box is loose too.
                a vehicle       every piece under one of WHEEL_POOL's vehicles,
                                whose wheels are instances on the floor.
                held:case       tagged where built (gndTag, or userData.gnd up
                                a loose mesh's parents): on or against a display
                                case's glass, which the tool does not stand on.
                held:door       a door's leaf and what is on it (01's makeDoor
                                tags every door): held by its hinges; a stall's
                                leaf stands 30 cm off the floor. A door's pull
                                on its standoffs to the glass.
                held:shelf      on a glass shelf, a showcase's glass top, or a
                                jar's or a lamp's glass (a lid, a cap).
                held:tank       in an aquarium's or a bait tank's water.
                held:pane       a poster taped to the inside of a shop window.
                air:hop         an animal in the air between hops on purpose: 14c's
                                squirrels hop 6 cm working the grass and bound
                                13 cm running, and the pass may catch one mid-hop.
                round a trunk   a band round a tree's trunk (07's FOREST.inst,
                                which the tool does not read), within 6 m of its
                                foot.
                hung on a trunk under 0.8 m across, within 4 cm of a trunk's
                                bark, under 4 m over its foot (a life ring).
                on a long       a box over 40 m long (a plinth, a long wall),
                piece's face    left out of the box grid: the cluster's box, in
                                that piece's own frame, within 1.5 cm of it.
     floors   every walkable surface (SURF's flats and ramps, VOIDS' floors
              where a surface is laid too, the warp list's places), less any
              point inside a collider or under another surface at head
              height: from a camera standing on it, with the game's own
              culling run from there (18c's cullBaked: the baked and detail
              tiles, the loose things, the ground's tiles, SURFACE_HIDDEN, the
              indoor cull, 14d's deep woods), is anything drawn, facing up,
              within 10 cm (20 cm on a ramp, for a stair's treads) at any of
              five columns 7 cm apart (a deck's boards have gaps)? In a room
              under the ground (BURIED, not graded) it also looks up, to 12 m,
              for a ceiling. Fails a floor or a ceiling with nothing drawn.
              Run at the draw distances of LOW and MEDIUM. Inside the water
              tower's drum (its catwalk's flat is a square) is left out.
     dark     every flat, opaque piece lying within 3 cm of a floor whose colour
              draws nearly black (luminance under 0.05, metal with nothing to
              reflect counted as dark): it reads as a hole, not a puddle or a mat.
     bounds   every mesh three culls by its bounding sphere: the sphere must
              hold, within 3 cm, every vertex the mesh draws (not one parked
              under the world), or it vanishes as you turn.
     walks    (phase 7) every paving bucket (any whose name reads as one: a
              walk, a trail, gravel, a drive, a lot, a plaza, brick, a pad; the
              interstate's road bucket left out), its up-facing triangles about
              once a square metre: where feet are put there (surfaceY from 30 cm
              over the top) is held to 1 cm of the top as drawn. A bucket people
              walk on left out of 06's WALK_SRC, or a lot whose rect is off its
              drawn top, shows as a run of points 1.5 to 4.5 cm sunk. Prints each
              bucket's median. An entry with a side (a curb, a box) is no walk.
              EXCUSED, counted, by kind: something else drawn over the point
              within 95 cm (you stand on that); inside a collider; on the
              interstate or a ramp (08's onPave, or an entry tagged road by
              rampPave: a road for wheels, graded by 04); within 10 cm of the
              edge of a step's flat (SURF) that holds the foot there, whose box
              is drawn a few centimetres short of it: the walker is a square
              68 cm across, on the step either way.

   Run:  NODE_PATH=/opt/node22/lib/node_modules node tools/grounded.js
   ONLY=people|props|floors|dark|bounds|walks   one pass (or a regex over the six)
   BOX='{"x0":..,"x1":..,"z0":..,"z1":..}'   only what is in this box
   WHO=1                      (props) also prints each floating cluster's pieces (geometry,
                              colour, size, and with ?zsrc the file:line that built each,
                              inner first) and the nearest piece not its own within 20 cm
   SHOTS=file.json            also writes a tools/shot.js list, one view of each
                              flagged spot (people and props first)
   ALL=1                      prints every flagged item, not the first 60 a pass
   Surfaces are found by a vertical ray through every triangle drawn (each
   mesh's drawRange; the squares of tiles drawn as one far off are skipped,
   since their tiles are there), not three's raycaster, so one pass over the
   world's triangles answers every point at once.                           */
const fs=require("fs"), path=require("path"), { chromium } = require("playwright");
const ROOT=path.resolve(__dirname, "..");
const ONLY=new RegExp(process.env.ONLY||"people|props|floors|dark|bounds|walks"), BOX=process.env.BOX ? JSON.parse(process.env.BOX) : null;
const LIM=process.env.ALL ? 1e9 : 60;

/* ---- in the page ---------------------------------------------------------------------------------------------- */
function pageKit(){
  const T=THREE, G={};
  const inBox=(x, z, B)=>!B || (x>=B.x0 && x<=B.x1 && z>=B.z0 && z<=B.z1);
  G.inBox=inBox;
  /* the column pass. Q: {x, z, lo, hi} each. S: sources {geo, m (world matrix or null), id, side}.
     Returns, for each query, a flat list [y, id, ny, ...] of every triangle crossing its column between lo and hi
     (ny: the triangle's normal's y as drawn: + faces up). */
  G.columns=function(Q, S, cell){
    cell=cell||1; const H=new Map(), key=(i, j)=>i*100003+j;
    let ylo=1e9, yhi=-1e9;
    Q.forEach((q, k)=>{ const h=key(Math.floor(q.x/cell), Math.floor(q.z/cell)); let L=H.get(h); if(!L) H.set(h, L=[]); L.push(k);
      if(q.lo<ylo) ylo=q.lo; if(q.hi>yhi) yhi=q.hi; });
    const out=Q.map(()=>[]), bb=new T.Box3(), a=new T.Vector3(), b=new T.Vector3(), c=new T.Vector3(); let W=new Float32Array(3*65536);
    const anyIn=(x0, x1, z0, z1)=>{ const i0=Math.floor(x0/cell), i1=Math.floor(x1/cell), j0=Math.floor(z0/cell), j1=Math.floor(z1/cell);
      if((i1-i0+1)*(j1-j0+1)>H.size){ for(const q of Q) if(q.x>=x0 && q.x<=x1 && q.z>=z0 && q.z<=z1) return true; return false; }
      for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++) if(H.has(key(i, j))) return true; return false; };
    for(const s of S){
      const g=s.geo, P=g.attributes.position; if(!P) continue;
      if(!g.boundingBox) g.computeBoundingBox(); bb.copy(g.boundingBox); if(s.m) bb.applyMatrix4(s.m);
      if(bb.max.y<ylo || bb.min.y>yhi || !anyIn(bb.min.x, bb.max.x, bb.min.z, bb.max.z)) continue;
      const I=g.index, dr=g.drawRange, n=I ? I.count : P.count, k0=dr.start, k1=Math.min(n, k0+dr.count);
      // (world positions of the vertices the run uses; a shared buffer under an identity matrix is read as it is)
      const ident=!s.m || s.m.elements.every((v, i)=>v===(i%5===0 ? 1 : 0));
      let V=P.array, st=P.itemSize, off=0; if(P.isInterleavedBufferAttribute){ V=P.data.array; st=P.data.stride; off=P.offset; }
      let WV=null;
      if(!ident){ if(W.length<P.count*3) W=new Float32Array(P.count*3*1.5|0); WV=W;
        for(let v=0;v<P.count;v++){ a.set(V[v*st+off], V[v*st+off+1], V[v*st+off+2]).applyMatrix4(s.m); WV[v*3]=a.x; WV[v*3+1]=a.y; WV[v*3+2]=a.z; } }
      const X=(v)=>WV ? WV[v*3] : V[v*st+off], Y=(v)=>WV ? WV[v*3+1] : V[v*st+off+1], Z=(v)=>WV ? WV[v*3+2] : V[v*st+off+2];
      const IA=I ? I.array : null;
      for(let k=k0;k+2<k1;k+=3){
        const i0=IA ? IA[k] : k, i1=IA ? IA[k+1] : k+1, i2=IA ? IA[k+2] : k+2;
        const ax=X(i0), az=Z(i0), bx=X(i1), bz=Z(i1), cx=X(i2), cz=Z(i2);
        const x0=Math.min(ax, bx, cx), x1=Math.max(ax, bx, cx), z0=Math.min(az, bz, cz), z1=Math.max(az, bz, cz);
        const ay=Y(i0), by=Y(i1), cy=Y(i2);
        if(Math.max(ay, by, cy)<ylo || Math.min(ay, by, cy)>yhi) continue;
        const d=(bx-ax)*(cz-az)-(bz-az)*(cx-ax); if(Math.abs(d)<1e-9) continue;          // (on edge: a wall has no column)
        const ci0=Math.floor(x0/cell), ci1=Math.floor(x1/cell), cj0=Math.floor(z0/cell), cj1=Math.floor(z1/cell);
        for(let i=ci0;i<=ci1;i++) for(let j=cj0;j<=cj1;j++){ const L=H.get(key(i, j)); if(!L) continue;
          for(const qk of L){ const q=Q[qk]; if(q.x<x0 || q.x>x1 || q.z<z0 || q.z>z1) continue;
            const u=((q.x-ax)*(cz-az)-(q.z-az)*(cx-ax))/d, w=((bx-ax)*(q.z-az)-(bz-az)*(q.x-ax))/d;
            if(u<-1e-6 || w<-1e-6 || u+w>1+1e-6) continue;
            const y=ay+u*(by-ay)+w*(cy-ay); if(y<q.lo || y>q.hi) continue;
            // normal's y, as wound in the world: (b-a)x(c-a), y = dz1*dx2 - dx1*dz2 = -d
            const e1x=bx-ax, e1y=by-ay, e1z=bz-az, e2x=cx-ax, e2y=cy-ay, e2z=cz-az;
            const nx=e1y*e2z-e1z*e2y, ny=e1z*e2x-e1x*e2z, nz=e1x*e2y-e1y*e2x, nl=Math.hypot(nx, ny, nz)||1;
            let fy=ny/nl; if(s.side===T.BackSide) fy=-fy;
            out[qk].push(y, s.id, s.side===T.DoubleSide ? 2 : fy); } } } }
    return out; };
  /* (phase 6) the same along any axis: ax 0, 1 or 2 is the ray's axis, Q's {u, v} the other two in order (x before y before
     z), lo..hi along the ray. Returns for each query [t, id, n, ...]: where along the ray, the source, and the triangle's
     normal's component along the ray as drawn (double-sided: 2). Every triangle is read; keep Q's reach small. */
  G.cast=function(Q, S, ax, cell){
    cell=cell||1; const P1=ax===0 ? 1 : 0, P2=ax===2 ? 1 : 2, H=new Map(), key=(i, j)=>i*100003+j;
    let lo0=1e9, hi0=-1e9, u0=1e9, u1=-1e9, v0=1e9, v1=-1e9;
    Q.forEach((q, k)=>{ const h=key(Math.floor(q.u/cell), Math.floor(q.v/cell)); let L=H.get(h); if(!L) H.set(h, L=[]); L.push(k);
      lo0=Math.min(lo0, q.lo); hi0=Math.max(hi0, q.hi); u0=Math.min(u0, q.u); u1=Math.max(u1, q.u); v0=Math.min(v0, q.v); v1=Math.max(v1, q.v); });
    const out=Q.map(()=>[]), bb=new T.Box3(), a=new T.Vector3(); let W=new Float32Array(3*65536);
    const lo=[0, 0, 0], hi=[0, 0, 0]; lo[ax]=lo0; hi[ax]=hi0; lo[P1]=u0; hi[P1]=u1; lo[P2]=v0; hi[P2]=v1;
    for(const s of S){
      const g=s.geo, P=g.attributes.position; if(!P) continue;
      if(!g.boundingBox) g.computeBoundingBox(); bb.copy(g.boundingBox); if(s.m) bb.applyMatrix4(s.m);
      const bmin=[bb.min.x, bb.min.y, bb.min.z], bmax=[bb.max.x, bb.max.y, bb.max.z]; let skip=false;
      for(let d=0;d<3;d++) if(bmax[d]<lo[d]-0.01 || bmin[d]>hi[d]+0.01) skip=true; if(skip) continue;
      const I=g.index, dr=g.drawRange, n=I ? I.count : P.count, k0=dr.start, k1=Math.min(n, k0+dr.count);
      let V=P.array, st=P.itemSize, off=0; if(P.isInterleavedBufferAttribute){ V=P.data.array; st=P.data.stride; off=P.offset; }
      if(W.length<P.count*3) W=new Float32Array(P.count*3*1.5|0);
      for(let q=0;q<P.count;q++){ a.set(V[q*st+off], V[q*st+off+1], V[q*st+off+2]); if(s.m) a.applyMatrix4(s.m); W[q*3]=a.x; W[q*3+1]=a.y; W[q*3+2]=a.z; }
      const IA=I ? I.array : null, c=(q, d)=>W[q*3+d];
      for(let k=k0;k+2<k1;k+=3){
        const i0=IA ? IA[k] : k, i1=IA ? IA[k+1] : k+1, i2=IA ? IA[k+2] : k+2;
        const ar=c(i0, ax), br=c(i1, ax), cr=c(i2, ax); if(Math.max(ar, br, cr)<lo0 || Math.min(ar, br, cr)>hi0) continue;
        const au=c(i0, P1), bu=c(i1, P1), cu=c(i2, P1), av=c(i0, P2), bv=c(i1, P2), cv=c(i2, P2);
        const d=(bu-au)*(cv-av)-(bv-av)*(cu-au); if(Math.abs(d)<1e-9) continue;
        const x0=Math.min(au, bu, cu), x1=Math.max(au, bu, cu), z0=Math.min(av, bv, cv), z1=Math.max(av, bv, cv);
        if(x1<u0 || x0>u1 || z1<v0 || z0>v1) continue;
        // (the true normal, in world axes, then its part along the ray)
        const e1=[c(i1, 0)-c(i0, 0), c(i1, 1)-c(i0, 1), c(i1, 2)-c(i0, 2)], e2=[c(i2, 0)-c(i0, 0), c(i2, 1)-c(i0, 1), c(i2, 2)-c(i0, 2)];
        const N=[e1[1]*e2[2]-e1[2]*e2[1], e1[2]*e2[0]-e1[0]*e2[2], e1[0]*e2[1]-e1[1]*e2[0]], nl=Math.hypot(N[0], N[1], N[2])||1;
        let fn=N[ax]/nl; if(s.side===T.BackSide) fn=-fn;
        for(let i=Math.floor(x0/cell);i<=Math.floor(x1/cell);i++) for(let j=Math.floor(z0/cell);j<=Math.floor(z1/cell);j++){ const L=H.get(key(i, j)); if(!L) continue;
          for(const qk of L){ const q=Q[qk]; if(q.u<x0 || q.u>x1 || q.v<z0 || q.v>z1) continue;
            const uu=((q.u-au)*(cv-av)-(q.v-av)*(cu-au))/d, ww=((bu-au)*(q.v-av)-(bv-av)*(q.u-au))/d;
            if(uu<-1e-6 || ww<-1e-6 || uu+ww>1+1e-6) continue;
            const t=ar+uu*(br-ar)+ww*(cr-ar); if(t<q.lo || t>q.hi) continue;
            out[qk].push(t, s.id, s.side===T.DoubleSide ? 2 : fn); } } } }
    return out; };
  // is a mesh drawn, from where the camera is now (after the game's culling has run)?
  G.drawn=function(o){ if(!o.layers.test(camera.layers)) return false; const mt=o.material;
    if(mt && (Array.isArray(mt) ? !mt.some(x=>x.visible) : !mt.visible)) return false;
    for(let q=o; q; q=q.parent) if(!q.visible) return false; return true; };
  G.skip=function(o){ return o.isSkinnedMesh || o.isInstancedMesh || (o.geometry && o.geometry.isInstancedBufferGeometry) || o.isPoints || o.isLine || o.isSprite
    || o.userData.bakeSuper || o.userData.sheetSuper || /^canopy|^wires:|sky/i.test(o.name||"") || o===skyDome; };
  G.decal=(mt)=>{ const one=x=>x.transparent && (x.depthWrite===false || x.opacity<0.05 || x.blending===THREE.AdditiveBlending); return Array.isArray(mt) ? mt.every(one) : !!(mt && one(mt)); };
  // (every vehicle in the scene: WHEEL_POOL's, and any top-level group drawn with VEH_MAT, 14e's standing ones)
  G.vehicles=function(){ const out=new Set(typeof WHEEL_POOL!=="undefined" ? WHEEL_POOL.slots.map(v=>v.g).filter(Boolean) : []);
    if(typeof VEH_MAT!=="undefined") for(const o of scene.children){ if(!o.isGroup || out.has(o)) continue; let v=false; o.traverse(q=>{ if(q.isMesh && q.material===VEH_MAT) v=true; }); if(v) out.add(o); }
    // (and what a crowd driver rides: 14q's crowdProp, a forklift or a tractor, when its job is drive)
    if(typeof CROWD!=="undefined") for(const gr of CROWD.groups) for(const p of gr.people) if(p.job==="drive" && p.prop && p.prop.isObject3D) out.add(p.prop);
    return [...out]; };
  G.onBone=(o)=>{ for(let q=o.parent; q; q=q.parent) if(q.isBone) return true; return false; };
  G.transparent=(mt)=>Array.isArray(mt) ? mt.every(x=>x.transparent && x.opacity<0.9) : !!(mt && mt.transparent && (mt.opacity<0.9 || mt.alphaTest>0 || mt.map));
  G.personRoot=function(o){ for(let q=o; q && q!==scene; q=q.parent){ if(q.userData.__person) return q; } return null; };
  G.markPeople=function(){ scene.traverse(o=>{ if(o.isSkinnedMesh){ let r=o; while(r.parent && r.parent!==scene) r=r.parent; r.userData.__person=true; } }); };
  G.place=function(x, z, y){
    const zn=zoneAt(x, z, y); if(zn) return typeof zn==="string" ? zn : (zn.name||"");
    let best="", bd=1e9; for(const p of WARP.places){ if(typeof p[1]!=="number") continue; const d=Math.hypot(p[1]-x, p[2]-z); if(d<bd){ bd=d; best=p[0]; } }
    return best+" ("+Math.round(bd)+" m)"; };
  // the game's own culling, from a camera standing at (x, y, z)
  G.cullFrom=function(x, y, z){
    camera.position.set(x, y, z); camera.updateMatrixWorld(true);
    const bv=buriedVolAt(x, z, y); SURFACE_HIDDEN=!!bv && surfaceHiddenAt(x, z, y);
    if(typeof updateDeep==="function") updateDeep(camera.position);           // (19 runs it every frame: the back woods' tiles)
    if(typeof WHEEL_POOL!=="undefined") WHEEL_POOL.update(camera.position);    // (and the vehicles' shells, what hangs on them with them:
    if(typeof updateParkedLOD==="function") updateParkedLOD(camera.position);  //  the walk-in trailer's floor is on its rig's group,
    if(typeof updateTrailer==="function") updateTrailer(0, 0, 0);              //  and 10b shows its inside within 85 m)
    cullBaked(camera.position, 0, true); };
  window.__G=G;
}

/* ---- people ---------------------------------------------------------------------------------------------------- */
function peoplePass(B){
  // (the same poses every run: a fixed clock, everyone's own clock back to 0, and a seeded random, put back at the end;
  //  posed from performance.now(), with p.t however many frames had run, a foot came out a few cm different each time)
  const T=THREE, G=window.__G, now=1000, out=[];
  const R0=Math.random; let sd=12345; Math.random=()=>{ sd=(sd*1103515245+12345)&0x7fffffff; return sd/0x80000000; };
  for(const g of CROWD.groups) for(const p of g.people) if(typeof p.t==="number") p.t=0;
  for(const p of PEOPLE) if(typeof p.t==="number") p.t=0;
  try{ return peopleRun(B, T, G, now, out); } finally { Math.random=R0; }
}
function peopleRun(B, T, G, now, out){
  G.markPeople();
  const spots=[]; for(const g of CROWD.groups){ for(const p of g.people) if(p.x!==undefined && G.inBox(p.x, p.z, B)) spots.push([p.x, p.z, p.y||0]); }
  for(const p of PEOPLE) if(p.x!==undefined && G.inBox(p.x, p.z, B)) spots.push([p.x, p.z, p.y||0]);
  // (a spot for each 25 m cell that has anyone in it)
  const cells=new Map(); for(const s of spots){ const k=Math.floor(s[0]/25)+":"+Math.floor(s[1]/25)+":"+Math.floor(s[2]/6); if(!cells.has(k)) cells.set(k, s); }
  const seen=new Map(), v=new T.Vector3(), rp=new T.Vector3();
  const you=(typeof YOU!=="undefined" && YOU.body) ? YOU.body : null;
  const PPB=(P, j)=>P.B[P.j[j]].rotation.x;
  const owner=new Map(); for(const g of CROWD.groups) for(const p of g.people) owner.set(p.P.g, [g.name, p]); for(const p of PEOPLE) owner.set(p.P.g, [p.kind||"14b", p]);
  // (every crowd person is posed on every frame the pass runs: 14q poses those 70 m or more from their group's middle only a
  //  third of the frames, and a pose from before the camera came would be measured)
  if(typeof CROWD!=="undefined") CROWD.poseAll=true;
  for(const [hour] of [[12], [22]]){
    REST.hour(hour); const dn=DayNight.tick(0);
    for(const s of cells.values()){
      camera.position.set(s[0], s[2]+1.6, s[1]+3); camera.updateMatrixWorld(true);
      for(let k=0;k<2;k++){ try{ updateLife(0.02, now+k*0.02, dn.dark, dn); }catch(e){} }
      for(const [g, info] of owner){ const p=info[1];
        if(Math.hypot(p.x-s[0], p.z-s[1])>40 || !g.visible || g===you) continue;
        let ok=true; for(let q=g.parent; q; q=q.parent) if(!q.visible) ok=false; if(!ok) continue;
        const key=g.uuid+":"+hour; if(seen.has(key)) continue;
        g.updateMatrixWorld(true);
        let sk=null; g.traverse(o=>{ if(o.isSkinnedMesh && !sk) sk=o; }); if(!sk) continue;
        sk.skeleton.update();
        const P=sk.geometry.attributes.position, n=P.count, W=new Float32Array(n*3);
        let y0=1e9, iy=-1;
        for(let i=0;i<n;i++){ sk.boneTransform(i, v); v.applyMatrix4(sk.matrixWorld); W[i*3]=v.x; W[i*3+1]=v.y; W[i*3+2]=v.z; if(v.y<y0){ y0=v.y; iy=i; } }
        // two feet: the lowest vertex, and the lowest one at least 12 cm from it across
        let iy2=-1, y2=1e9; for(let i=0;i<n;i++){ const dx=W[i*3]-W[iy*3], dz=W[i*3+2]-W[iy*3+2]; if(dx*dx+dz*dz>0.0144 && W[i*3+1]<y2){ y2=W[i*3+1]; iy2=i; } }
        const PP=info[1].P, root=PP.B[PP.j.root]; root.getWorldPosition(rp);
        const mode=p.mode||p.kind||"", sitting=/sit|recline|lounge|lie/.test(mode) || p.job==="recline" || p.job==="lounge"
          || (PPB(info[1].P, "hpL")<-1.0 && PPB(info[1].P, "hpR")<-1.0);            // (a custom figure posed seated: both thighs forward)
        // (someone on the move has one foot in the air half the time: only the planted one, the lowest, is tested)
        const moving=!sitting && (mode==="walk" || !!p.path || (p.wspd||0)>0.05);
        const rec={who:info[0], mode:mode, job:p.job||"", h:PP.h, x:+p.x.toFixed(2), z:+p.z.toFixed(2), py:p.y, hour:hour, sit:sitting, inside:!!p.inside, moving:moving,
          feet:[[W[iy*3], W[iy*3+1], W[iy*3+2]]]};
        if(iy2>=0 && y2<y0+0.25 && !moving) rec.feet.push([W[iy2*3], W[iy2*3+1], W[iy2*3+2]]);
        // (the seat of the trousers: never a shin or a shoe, which a sitter with the feet drawn back under a stool has there too)
        if(sitting){ let yb=1e9, ib=-1; const SI=sk.geometry.attributes.skinIndex, LEG=new Set([PP.j.knL, PP.j.knR, PP.j.anL, PP.j.anR].filter(b=>b>=0));
          for(let i=0;i<n;i++){ const dx=W[i*3]-rp.x, dz=W[i*3+2]-rp.z, y=W[i*3+1];
            if(SI && LEG.has(SI.getX(i))) continue;
            if(dx*dx+dz*dz<0.16*0.16 && y<rp.y+0.05 && y>rp.y-0.35 && y<yb){ yb=y; ib=i; } }
          if(ib>=0) rec.seat=[W[ib*3], yb, W[ib*3+2]]; }
        seen.set(key, 1); out.push(rec); } } }
  REST.hour(12);
  return out;
}
/* the surfaces under each person's feet and seat (pass A: the meshes as drawn, people left out) */
function sourcesA(B){
  const G=window.__G, S=[], objs=[]; G.markPeople();
  scene.traverse(o=>{ if(!o.isMesh || G.skip(o) || !o.geometry || !o.geometry.attributes.position) return;
    if(G.onBone(o) || G.decal(o.material)) return;                                 // (a person's own body and what is in their hands; decals and glows)
    if(B){ if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const sp=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);
      if(sp.center.x+sp.radius<B.x0-2 || sp.center.x-sp.radius>B.x1+2 || sp.center.z+sp.radius<B.z0-2 || sp.center.z-sp.radius>B.z1+2) return; }
    o.updateMatrixWorld(true); S.push({geo:o.geometry, m:o.matrixWorld, id:objs.length, side:Array.isArray(o.material) ? o.material[0].side : o.material.side}); objs.push(o); });
  window.__A=objs; return S;
}
function judgePeople(recs, B){
  const G=window.__G, S=sourcesA(B), Q=[], back=[], A=window.__A;
  const J=[[0, 0],[0.04, 0],[-0.04, 0],[0, 0.04],[0, -0.04]];
  recs.forEach((r, i)=>{ r.feet.forEach(f=>{ Q.push({x:f[0], z:f[2], lo:f[1]-1.2, hi:f[1]+1.5}); back.push([i, "foot", f[1], f[0], f[2]]); });
    if(r.seat) for(const [dx, dz] of J){ Q.push({x:r.seat[0]+dx, z:r.seat[2]+dz, lo:r.seat[1]-1.0, hi:r.seat[1]+0.25}); back.push([i, "seat", r.seat[1], r.seat[0], r.seat[2]]); } });
  const H=G.columns(Q, S, 1), bad=[], sinks=[], hang=[], excused={drive:0, high:0};
  // (a seat's five columns are read together)
  const seat=new Map();
  let nf=0, ns=0;
  const row=(r, what, x, z, y, o)=>Object.assign({who:r.who, mode:r.mode, job:r.job, h:+r.h.toFixed(2), hour:r.hour, what:what, x:+x.toFixed(2), z:+z.toFixed(2), y:+y.toFixed(3),
    place:G.place(x, z, y+0.5), inside:r.inside, sitting:r.sit}, o);
  Q.forEach((q, k)=>{ const [i, what, y, x0, z0]=back[k], r=recs[i], L=H[k];
    if(what==="seat"){ let e=seat.get(i); if(!e) seat.set(i, e={top:-1e9, tid:-1, below:-1e9, bid:-1, y:y, x:x0, z:z0});
      for(let t=0;t<L.length;t+=3){ const hy=L[t], fy=L[t+2]; if(fy<0.3) continue;
        if(hy>=y-0.06){ if(hy>e.top){ e.top=hy; e.tid=L[t+1]; } } else if(hy>e.below){ e.below=hy; e.bid=L[t+1]; } }
      return; }
    let below=-1e9, over=-1e9, bid=-1, oid=-1;
    for(let t=0;t<L.length;t+=3){ const hy=L[t], fy=L[t+2]; if(fy<0.3) continue;                  // (up-facing only, or double-sided)
      if(hy<=y+0.04){ if(hy>below){ below=hy; bid=L[t+1]; } } else if(over<-1e8 || hy<over){ over=hy; oid=L[t+1]; } }
    if(over<-1e8) over=-1e9;
    // (sunk: into the nearest surface over the foot. Under 30 cm it is anything (a rug, a step); deeper, only the ground or a
    //  flat floor or paving counts, since a table's top or a shelf over a foot is not something it is sunk in)
    const gap=y-below, sunk=over>-1e9 ? over-y : 0; nf++;
    const deep=oid>=0 && /^ground|:flat|floor|SURF/i.test(A[oid].name||A[oid].type||"");
    // (phase 7: a foot under a walk's top is held to 1.5 cm: 06's walkTopAt puts feet on it as drawn)
    const onWalk=oid>=0 && new RegExp("^bucket:("+WALK_SRC.join("|")+"):").test(A[oid].name||""), lim=onWalk ? 0.015 : 0.045;
    if(gap>0.04 || (sunk>lim && (sunk<0.3 || deep))){
      // (excused, by kind, with the reason: at the wheel of a machine, the feet are on its pedals, which ride with the driver)
      if(r.job==="drive"){ excused.drive++; return; }
      // (in a recliner the feet are on its footrest, which is part of the chair)
      if(r.job==="recline"){ excused.drive++; return; }
      const b=row(r, "foot", q.x, q.z, y, {gap:below>-1e9 ? +gap.toFixed(3) : null, sunk:+sunk.toFixed(3),
        under:bid>=0 ? (A[bid].name||A[bid].type) : "nothing", over:oid>=0 && sunk>lim ? (A[oid].name||"") : ""});
      if(r.sit && gap>0.04){ b._i=i; b._fl=below; hang.push(b); } else bad.push(b); } });
  // a seat: the top of what is under the seat of their trousers, from 6 cm below it to 25 cm above (into it). Everyone sinks
  // a few centimetres into a seat (sitY is the seat's top and 5.5 cm, and the body's underside is lower than its hip bone);
  // more than 10 cm is sitting in it, and nothing at all is sitting on air
  for(const [i, e] of seat){ const r=recs[i]; ns++;
    if(e.top>-1e9){ const sink=e.top-e.y; sinks.push(sink); if(sink>0.10) bad.push(row(r, "seat", e.x, e.z, e.y, {gap:null, sunk:+sink.toFixed(3), under:A[e.tid].name||A[e.tid].type, over:"into the seat"})); }
    else bad.push(row(r, "seat", e.x, e.z, e.y, {gap:e.below>-1e9 ? +(e.y-e.below).toFixed(3) : null, sunk:0, under:e.bid>=0 ? (A[e.bid].name||A[e.bid].type) : "nothing", over:""})); }
  // (a sitter's foot off what is under it is excused when the seat is 62 cm or more over that (a child's, by its height:
  //  0.62 times h, or a child's feet hanging under 20 cm from an
  //  adult's seat): a bar stool, a high bench,
  //  the edge of a deck or a dock with the legs over it. Nobody's feet reach the floor from there)
  for(const b of hang){ const e=seat.get(b._i); if(e && e.top>-1e9 && b._fl>-1e9 && (e.top-b._fl>=0.62*b.h || b.h<0.85 && b.gap<0.2)){ excused.high++; continue; } delete b._i; delete b._fl; bad.push(b); }
  sinks.sort((a, b)=>a-b);
  // (phase 6, S7.7) a foot over a gap between a dock's planks: looked at again under a square the size of the gap (1.6 cm a
  //  side, the boards 14.5 cm on 16), and stood if any corner of it is on something within 4 cm
  const ex=[]; excused.dock=0; excused.vehicle=0; excused.cushion=0;
  { const cand=bad.filter(b=>b.what==="foot" && b.gap!==null && b.gap>0.04 && /lake|water|nothing/i.test(b.under)), Q2=[], K=[-0.008, 0, 0.008];
    for(const b of cand) for(const dx of K) for(const dz of K) Q2.push({x:b.x+dx, z:b.z+dz, lo:b.y-0.3, hi:b.y+0.04});
    const H2=G.columns(Q2, S, 1);
    cand.forEach((b, k)=>{ for(let j=0;j<9;j++){ const L=H2[k*9+j]; for(let t=0;t<L.length;t+=3) if(L[t+2]>0.3 && L[t]>=b.y-0.04){ b._ex="dock planks"; return; } } }); }
  // (S7.8) a seated person, or one at a machine's wheel, inside a vehicle's turned box (WHEEL_POOL's vehicles, their group's
  //  own frame): the seat and the floor under them are the vehicle's, not read
  { const VB=[], inv=new THREE.Matrix4(), bb=new THREE.Box3(), v=new THREE.Vector3();
    for(const g of G.vehicles()){ if(!g.visible) continue; g.updateMatrixWorld(true); inv.copy(g.matrixWorld).invert(); bb.makeEmpty();
      g.traverse(o=>{ if(!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; if(!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const b2=o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); bb.union(b2); });
      if(!bb.isEmpty()) VB.push({inv:inv.clone(), b:bb.clone().expandByScalar(0.05)}); }
    for(const b of bad){ if(b._ex || !(b.sitting || b.job==="drive")) continue;
      for(const V of VB){ v.set(b.x, b.y+0.02, b.z).applyMatrix4(V.inv); if(V.b.containsPoint(v)){ b._ex="in a vehicle"; break; } } } }
  // (S7.11) on a chaise (job lounge), the feet up to 6 cm into the cushion they lie along
  for(const b of bad) if(!b._ex && b.job==="lounge" && b.what==="foot" && b.sunk>0 && b.sunk<=0.06) b._ex="a cushion";
  const keep=[]; for(const b of bad){ if(b._ex){ ex.push(b); excused[b._ex==="dock planks" ? "dock" : b._ex==="in a vehicle" ? "vehicle" : "cushion"]++; } else keep.push(b); }
  return {people:recs.length, feet:nf, seats:ns, sinkMed:sinks.length ? +sinks[sinks.length>>1].toFixed(3) : 0, bad:keep, excused:excused, ex:ex};
}

/* ---- props ----------------------------------------------------------------------------------------------------- */
function propsPass(B){
  const T=THREE, G=window.__G; G.markPeople();
  const IT=[], v=new T.Vector3(), mats=new Map();
  const DS=new Set(DETAIL);
  for(const o of scene.children){ if(/^bucket:/.test(o.name||"")) mats.set(o.name.split(":")[1], o.material); else if(DS.has(o)) mats.set("detail:"+o.name.replace(/:-?\d+:-?\d+$/, ""), o.material); }
  const add=(geo, m, label, src, col)=>{ const P=geo.attributes.position; if(!P || !P.count) return;
    let x0=1e9, x1=-1e9, y0=1e9, y1=-1e9, z0=1e9, z1=-1e9; const W=new Float32Array(P.count*3);
    for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P, i); if(m) v.applyMatrix4(m); W[i*3]=v.x; W[i*3+1]=v.y; W[i*3+2]=v.z;
      if(v.x<x0) x0=v.x; if(v.x>x1) x1=v.x; if(v.y<y0) y0=v.y; if(v.y>y1) y1=v.y; if(v.z<z0) z0=v.z; if(v.z>z1) z1=v.z; }
    if(B && (x1<B.x0 || x0>B.x1 || z1<B.z0 || z0>B.z1)) return;
    const big=(y1-y0<0.25 && Math.max(x1-x0, z1-z0)>2.5) || Math.max(x1-x0, z1-z0)>40;
    // (its lowest points: the lowest vertex, and the furthest out each way among those within a centimetre of it)
    let feet=null, tops=null;
    if(!big){ const lo=[]; let ex=[null, null, null, null];
      for(let i=0;i<P.count;i++) if(W[i*3+1]<y0+0.01){ const p=[W[i*3], W[i*3+1], W[i*3+2]];
        if(!ex[0] || p[0]<ex[0][0]) ex[0]=p; if(!ex[1] || p[0]>ex[1][0]) ex[1]=p; if(!ex[2] || p[2]<ex[2][2]) ex[2]=p; if(!ex[3] || p[2]>ex[3][2]) ex[3]=p; }
      feet=[]; for(const p of ex) if(p && !feet.some(q=>Math.hypot(q[0]-p[0], q[2]-p[2])<0.02)) feet.push(p);
      // and its highest: whatever hangs from a ceiling
      let hi=null; for(let i=0;i<P.count;i++) if(!hi || W[i*3+1]>hi[1]) hi=[W[i*3], W[i*3+1], W[i*3+2]]; tops=[hi]; }
    const it={geo:geo, m:m, label:label, src:src, x0, x1, y0, y1, z0, z1, big, feet, tops, col:col}; IT.push(it); return it; };
  // (what is see-through is stood on, never part of anything: water, glass)
  // (phase 6: every pane of glass and every see-through plane, decals or not, for S7.1's test; they hold nothing else)
  const GL=[], GLB=/^(glass|tint|detail:hollow-north-glass|cafe_case|stainglass)$/;
  for(const e of (window.ZDBG||[])){ const mt=mats.get(e.bucket); if(!(GLB.test(e.bucket) || (mt && mt.transparent && mt.opacity<0.6 && !/water|leaf|fence|wire|net/i.test(e.bucket)))) continue;
    const g=e.geo; if(!g.boundingBox) g.computeBoundingBox(); const b=g.boundingBox.clone().applyMatrix4(e.matrix); GL.push({b:b, bucket:e.bucket, col:e.color}); }
  for(const e of (window.ZDBG||[])){ const mt=mats.get(e.bucket); if(mt && G.decal(mt)) continue; if(mt && G.transparent(mt)){ const it=add(e.geo, e.matrix, e.bucket, "z"); if(it) it.big=true; continue; } if(/^(paint|verge|smudge|oilspot|puddle|lightpool|glass|tint)$/.test(e.bucket)){ const it=add(e.geo, e.matrix, e.bucket, "z"); if(it) it.big=true; continue; }
    const it=add(e.geo, e.matrix, e.bucket, "z", e.color); if(it && e.gnd) it.gnd=e.gnd; if(it && e.src) it.at=e.src; }
  // loose meshes: not baked, not detail, not people, not the ground or the canopy
  const skipSet=new Set(BAKED); for(const m of DETAIL) skipSet.add(m);
  const SF=new Set((typeof SIGN_FACES!=="undefined" ? SIGN_FACES : []).map(f=>f.m));
  const VG=new Set(G.vehicles());
  scene.traverse(o=>{ if(!o.isMesh || G.skip(o) || skipSet.has(o) || !o.geometry) return; if(G.onBone(o) || G.decal(o.material)) return;
    if(/^ground-/.test(o.name||"")) return;
    for(let q=o; q; q=q.parent) if(!q.visible) return;
    o.updateMatrixWorld(true); const it=add(o.geometry, o.matrixWorld.clone(), "mesh:"+(o.name||(o.parent&&o.parent.name)||o.material.type), "m");
    if(it && G.transparent(o.material)) it.big=true; if(it && SF.has(o)) it.sign=true;
    if(it){ for(let q=o; q; q=q.parent) if(q.userData && q.userData.gnd){ it.gnd=q.userData.gnd; break; } }
    if(it && o.material && o.material.isShaderMaterial) it.shader=true;
    if(it){ for(let q=o; q; q=q.parent) if(VG.has(q)){ it.veh=true; break; } } });
  // (and the wires 01's detailMesh took out of the places' own meshes: what hangs on a cord hangs from them)
  if(typeof WIRES!=="undefined") for(const e of WIRES) add(e.geo, e.matrix, "wire:"+(e.from||""), "w");
  // (a THREE.Line is a wire too: a leash, a cord)
  scene.traverse(o=>{ if(!o.isLine || !o.geometry || !o.geometry.attributes.position) return; for(let q=o; q; q=q.parent) if(!q.visible) return;
    o.updateMatrixWorld(true); add(o.geometry, o.matrixWorld.clone(), "line:"+(o.name||(o.parent&&o.parent.name)||""), "w"); });
  // (instanced things, each instance a piece of its own, are stood on and held by, never a cluster of their own: a stack of
  //  crates, the hotel's doors, the pretzels on a belt. The woods and the crops are left out: nothing is set on a crown)
  const instSkip=[]; let instN=0;
  scene.traverse(o=>{ const g=o.geometry; if(!o.isMesh || o.isSkinnedMesh || !g || !g.attributes.position || !(o.isInstancedMesh || g.isInstancedBufferGeometry)) return;
    if(G.onBone(o) || G.decal(o.material)) return; for(let q=o; q; q=q.parent) if(!q.visible) return;
    const c=[0, 1, 2, 3].map(j=>g.attributes["iM"+j]);
    const n=o.isInstancedMesh ? o.count : (c[0] ? Math.min(c[0].count, g.instanceCount===undefined || g.instanceCount===Infinity ? 1e9 : g.instanceCount) : 0);
    if(!n) return;
    if(n*g.attributes.position.count>2e6 || /tree|forest|crop|leaf|puff|grass|canop|woods|chunk/i.test(o.name||"")){ instSkip.push((o.name||"?")+"×"+n); return; }
    o.updateMatrixWorld(true); const I=new T.Matrix4(), M=new T.Matrix4();
    for(let k=0;k<n;k++){
      if(o.isInstancedMesh) o.getMatrixAt(k, I);
      else I.fromArray([].concat(...c.map(a=>[a.getX(k), a.getY(k), a.getZ(k), a.getW(k)])));
      if(Math.abs(I.elements[13])>5000) continue;                                          // (an instance parked out of the way)
      M.multiplyMatrices(o.matrixWorld, I); const it=add(g, M.clone(), "inst:"+(o.name||o.material.type), "i"); if(it){ it.big=true; it.inst=true; instN++; } } });
  const ground=[]; for(const o of scene.children) if(/^ground-/.test(o.name||"") && !o.userData.sheetSuper) ground.push(o);
  // clusters: small pieces whose boxes touch (3 cm: a sign stands a centimetre or two off its post), by a 2 m grid
  const N=IT.length, par=new Int32Array(N); for(let i=0;i<N;i++) par[i]=i;
  const find=i=>{ while(par[i]!==i){ par[i]=par[par[i]]; i=par[i]; } return i; };
  const grid=new Map(), C=2, e=0.03;
  IT.forEach((t, i)=>{ if(t.big) return; for(let a=Math.floor((t.x0-e)/C); a<=Math.floor((t.x1+e)/C); a++) for(let b=Math.floor((t.z0-e)/C); b<=Math.floor((t.z1+e)/C); b++){
    const k=a*100003+b; let L=grid.get(k); if(!L) grid.set(k, L=[]);
    for(const j of L){ const u=IT[j]; if(u.x0<=t.x1+e && u.x1>=t.x0-e && u.z0<=t.z1+e && u.z1>=t.z0-e && u.y0<=t.y1+e && u.y1>=t.y0-e){ const ra=find(i), rb=find(j); if(ra!==rb) par[ra]=rb; } }
    L.push(i); } });
  const CL=new Map(); IT.forEach((t, i)=>{ if(t.big) return; const r=find(i); let c=CL.get(r); if(!c) CL.set(r, c={m:[], y0:1e9, y1:-1e9, x0:1e9, x1:-1e9, z0:1e9, z1:-1e9}); c.m.push(i);
    c.y0=Math.min(c.y0, t.y0); c.y1=Math.max(c.y1, t.y1); c.x0=Math.min(c.x0, t.x0); c.x1=Math.max(c.x1, t.x1); c.z0=Math.min(c.z0, t.z0); c.z1=Math.max(c.z1, t.z1); });
  // the queries: the feet of each cluster's lowest pieces, the tops of its highest
  const Q=[], back=[]; let ci=0; const clusters=[];
  for(const c of CL.values()){ c.id=ci++; clusters.push(c);
    const low=c.m.filter(i=>IT[i].y0<c.y0+0.3).slice(0, 30), high=c.m.filter(i=>IT[i].y1>c.y1-0.05).slice(0, 8);
    for(const i of low) for(const f of IT[i].feet){ Q.push({x:f[0], z:f[2], lo:f[1]-1.2, hi:f[1]+0.5}); back.push([c.id, 0, f[1], i]); }
    for(const i of high) for(const f of IT[i].tops){ Q.push({x:f[0], z:f[2], lo:f[1]-0.03, hi:f[1]+0.08}); back.push([c.id, 1, f[1], i]); } }
  const cid=new Int32Array(N+ground.length).fill(-1); IT.forEach((t, i)=>{ if(!t.big) cid[i]=CL.get(find(i)).id; });
  const S=IT.map((t, i)=>({geo:t.geo, m:t.m, id:i, side:THREE.DoubleSide}));
  ground.forEach((o, k)=>S.push({geo:o.geometry, m:null, id:N+k, side:o.material.side}));
  const H=G.columns(Q, S, 1);
  for(const c of clusters){ c.gap=1e9; c.sunk=0; c.stand=false; c.hang=false; c.under=""; }
  Q.forEach((q, k)=>{ const [id, kind, y, i]=back[k], c=clusters[id], L=H[k];
    if(kind===1){ for(let t=0;t<L.length;t+=3) if(cid[L[t+1]]!==id) c.hang=true; return; }
    let below=-1e9, over=-1e9, bid=-1;
    for(let t=0;t<L.length;t+=3){ const sid=L[t+1]; if(sid<N && cid[sid]===id) continue; const hy=L[t];
      if(hy<=y+0.02){ if(hy>below){ below=hy; bid=sid; } }
      else if(L[t+2]>0.3 && (sid>=N || (IT[sid].big && !IT[sid].inst)) && hy>over) over=hy; }
    const gap=y-below; if(gap<c.gap){ c.gap=gap; c.under=bid<0 ? "nothing" : bid>=N ? "ground" : IT[bid].label; }
    if(gap<0.05) c.stand=true;
    // (a foot set into the ground or a floor, under 30 cm deep, rests on it: a stone's base sunk in the grass is not
    //  floating over whatever lies under the ground)
    if(over>-1e9 && over-y<0.3) c.stand=true;
    if(over>-1e9 && over-y>c.sunk) c.sunk=over-y; });
  // (what is fixed to a wall: a floating cluster whose box, 4 cm wider, meets the box of something upright that is
  //  not its own, a wall, a liner, a post, a case's side, is held by it: a picture, a sconce, a shelf on its brackets)
  { const SG=new Map(), C2=2, w=0.04;
    IT.forEach((t, i)=>{ if(Math.max(t.x1-t.x0, t.z1-t.z0)>40 || t.y1-t.y0<0.3) return;
      for(let a=Math.floor(t.x0/C2); a<=Math.floor(t.x1/C2); a++) for(let b=Math.floor(t.z0/C2); b<=Math.floor(t.z1/C2); b++){ const k=a*100003+b; let L=SG.get(k); if(!L) SG.set(k, L=[]); L.push(i); } });
    for(const c of clusters){ if(c.stand || c.hang || !(c.gap>0.05 && c.gap<=1.2)) continue;
      out: for(let a=Math.floor((c.x0-w)/C2); a<=Math.floor((c.x1+w)/C2); a++) for(let b=Math.floor((c.z0-w)/C2); b<=Math.floor((c.z1+w)/C2); b++){
        const L=SG.get(a*100003+b); if(!L) continue;
        for(const j of L){ if(cid[j]===c.id) continue; const u=IT[j];
          if(u.x0<=c.x1+w && u.x1>=c.x0-w && u.z0<=c.z1+w && u.z1>=c.z0-w && u.y0<=c.y1 && u.y1>=c.y0){ c.hang=true; c.wall=u.label; break out; } } } }
    // (a wire among its pieces: it hangs from it. And a box within 3 cm of a big piece, thin one way (a slab, a long board,
    //  a ceiling, a soffit), is held by it: a strip along a shelf's edge, a fixture on the underside of a canopy)
    const BG=IT.filter(t=>t.big && Math.min(t.x1-t.x0, t.y1-t.y0, t.z1-t.z0)<0.5), e3=0.03;
    for(const c of clusters){ if(c.stand || c.hang || !(c.gap>0.05 && c.gap<=1.2)) continue;
      if(c.m.some(i=>IT[i].src==="w")){ c.hang=true; c.wall="a wire"; continue; }
      // (a sign's face alone, signPanel's: what holds it up is round 36's check of SIGN_FACES, a board on a fence's wire or a
      //  post a few centimetres behind it)
      if(c.m.every(i=>IT[i].sign)){ c.hang=true; c.wall="a sign"; continue; }
      for(const u of BG) if(u.x0<=c.x1+e3 && u.x1>=c.x0-e3 && u.z0<=c.z1+e3 && u.z1>=c.z0-e3 && u.y0<=c.y1+e3 && u.y1>=c.y0-e3){ c.hang=true; c.wall=u.label; break; } } }
  /* ---- phase 6 (S7): what the tool cannot see, excused by kind, each with its reason; every one is counted and listed ---- */
  const cand=clusters.filter(c=>!c.stand && !c.hang && c.gap>0.05 && c.gap<=1.2), ovl=(a0, a1, b0, b1)=>Math.max(0, Math.min(a1, b1)-Math.max(a0, b0));
  const near=(c, b, e)=>c.x0<=b.max.x+e && c.x1>=b.min.x-e && c.y0<=b.max.y+e && c.y1>=b.min.y-e && c.z0<=b.max.z+e && c.z1>=b.min.z-e;
  // (a speck: the whole cluster under 1.5 cm each way, salt on a belt, a crumb: nobody sees what holds it)
  for(const c of cand) if(c.x1-c.x0<0.015 && c.y1-c.y0<0.015 && c.z1-c.z0<0.015) c.exc="a speck";
  // (a screen in its cabinet: a ShaderMaterial plane, 01's crtMaterial, by a .game use; the cabinet's own box is loose too)
  { const GU=USES.filter(u=>u.game);
    for(const c of cand){ if(c.exc || !c.m.every(i=>IT[i].shader)) continue; const cx=(c.x0+c.x1)/2, cz=(c.z0+c.z1)/2; if(GU.some(u=>Math.hypot(u.x-cx, u.z-cz)<1.8)) c.exc="a screen in its cabinet"; } }
  // (a vehicle on its wheels: every piece is under one of WHEEL_POOL's vehicles, whose wheels are instances and stand on the floor)
  for(const c of cand) if(!c.exc && c.m.every(i=>IT[i].veh)) c.exc="a vehicle on its wheels";
  // (held, by a tag set where it is built (an entry's gnd, or userData.gnd up a loose mesh's parents), never by a guess at the
  //  geometry: "held:case" what stands on or against a display case's glass; "held:door" a door's leaf and what is on it, held
  //  by its hinges (01's makeDoor tags every door); "held:shelf" what stands on a glass shelf or in a glass jar; "held:tank" what
  //  swims or lies in an aquarium's or a bait tank's water)
  { const KIND={"held:case":"held by a display case's glass", "held:door":"a door's leaf, on its hinges", "held:shelf":"on a glass shelf or in a glass jar", "held:tank":"in a tank's water", "held:pane":"taped to a window's glass", "air:hop":"an animal in mid-hop"};
    for(const c of cand){ if(c.exc) continue; for(const i of c.m){ const k=KIND[IT[i].gnd]; if(k){ c.exc=k; break; } } } }
  // (on a tree: a band or a ring round a trunk (07's FOREST.inst, which the tool does not read): the trunk's axis passes inside
  //  the band's box, which is no more than 0.6 m from it each way, and the band is within 6 m over the trunk's foot)
  if(typeof FOREST!=="undefined" && FOREST.inst){ const TG=new Map(); for(const t of FOREST.inst){ const k=Math.floor(t.x/4)*100003+Math.floor(t.z/4); let L=TG.get(k); if(!L) TG.set(k, L=[]); L.push(t); }
    for(const c of cand){ if(c.exc) continue; const cx=(c.x0+c.x1)/2, cz=(c.z0+c.z1)/2; if(c.x1-c.x0>1.2 || c.z1-c.z0>1.2) continue;
      out: for(let a=Math.floor(cx/4)-1;a<=Math.floor(cx/4)+1;a++) for(let b=Math.floor(cz/4)-1;b<=Math.floor(cz/4)+1;b++){ const L=TG.get(a*100003+b); if(!L) continue;
        for(const t of L) if(t.x>c.x0 && t.x<c.x1 && t.z>c.z0 && t.z<c.z1 && c.y0>t.y-0.2 && c.y1<t.y+6){ c.exc="round a tree's trunk"; break out; } } }
    // (hung on a trunk: a piece no more than 0.6 m across whose nearest side is within 4 cm of a trunk's bark (its radius, 07's
    //  trunkR times the tree's scale, from its axis), below 4 m over its foot: a life ring on a nail, a sign tacked to an oak)
    for(const c of cand){ if(c.exc) continue; if(c.x1-c.x0>0.8 || c.z1-c.z0>0.8) continue; const cx=(c.x0+c.x1)/2, cz=(c.z0+c.z1)/2;
      out2: for(let a=Math.floor(cx/4)-1;a<=Math.floor(cx/4)+1;a++) for(let b=Math.floor(cz/4)-1;b<=Math.floor(cz/4)+1;b++){ const L=TG.get(a*100003+b); if(!L) continue;
        for(const t of L){ const R=(t.v && t.v.trunkR || 0)*(t.s||1); if(R<0.08 || c.y1>t.y+4 || c.y0<t.y-0.2) continue;
          const dx=Math.max(c.x0-t.x, 0, t.x-c.x1), dz=Math.max(c.z0-t.z, 0, t.z-c.z1);
          if(Math.hypot(dx, dz)<R+0.04){ c.exc="hung on a tree's trunk"; break out2; } } } } }
  // (on a long piece's face: a box over 40 m long, a building's plinth or a long wall, is left out of the box grid above;
  //  a cluster whose box, turned into that piece's own frame, comes within 1.5 cm of the piece's own box (or into it) is on its
  //  face: the dock bumpers on the pretzel works' plinth)
  { const HG=IT.filter(t=>Math.max(t.x1-t.x0, t.z1-t.z0)>40 && t.y1-t.y0>=0.3 && t.geo.attributes.position.count<=24 && t.m);
    const inv=new THREE.Matrix4(), p=new THREE.Vector3(), lb=new THREE.Box3();
    for(const u of HG){ if(!u.geo.boundingBox) u.geo.computeBoundingBox(); inv.copy(u.m).invert(); const gb=u.geo.boundingBox.clone().expandByScalar(0.015);
      for(const c of cand){ if(c.exc || c.x0>u.x1+0.02 || c.x1<u.x0-0.02 || c.z0>u.z1+0.02 || c.z1<u.z0-0.02 || c.y0>u.y1+0.02 || c.y1<u.y0-0.02) continue;
        lb.makeEmpty(); for(const X of [c.x0, c.x1]) for(const Y of [c.y0, c.y1]) for(const Z of [c.z0, c.z1]) lb.expandByPoint(p.set(X, Y, Z).applyMatrix4(inv));
        if(lb.intersectsBox(gb)) c.exc="on a long piece's face"; } } }
  const EXC=[]; for(const c of cand) if(c.exc) EXC.push(c);
  const lab=c=>{ const m=new Map(); for(const i of c.m){ const l=IT[i].label; m.set(l, (m.get(l)||0)+1); } return [...m].sort((a, b)=>b[1]-a[1]).slice(0, 3).map(a=>a[0]+(a[1]>1?"×"+a[1]:"")).join(", "); };
  // (WHO=1, reporting only: what each floating cluster's pieces are, and the nearest piece not its own within 20 cm)
  const geoS=g=>{ const pr=g.parameters||{}; return (g.type||"geo").replace(/(Buffer)?Geometry$/, "")+(pr.width!==undefined ? " "+[pr.width, pr.height, pr.depth].filter(v=>v!==undefined).map(v=>+(+v).toFixed(3)).join("x") : pr.radiusTop!==undefined ? " r"+(+pr.radiusTop).toFixed(3)+" h"+(+pr.height).toFixed(3) : pr.radius!==undefined ? " r"+(+pr.radius).toFixed(3) : ""); };
  const who=c=>{ const ps=c.m.slice(0, 3).map(i=>{ const t=IT[i]; return t.label+(t.at ? " @"+t.at : "")+" "+geoS(t.geo)+(t.col ? " #"+t.col.getHexString() : "")+" ["+(t.x1-t.x0).toFixed(2)+","+(t.y1-t.y0).toFixed(2)+","+(t.z1-t.z0).toFixed(2)+"]"; }).join(" + ");
    let best=null, bd=0.2; for(let j=0;j<IT.length;j++){ if(cid[j]===c.id) continue; const u=IT[j]; if(Math.max(u.x1-u.x0, u.z1-u.z0)>20) continue;
      const dx=Math.max(u.x0-c.x1, c.x0-u.x1, 0), dy=Math.max(u.y0-c.y1, c.y0-u.y1, 0), dz=Math.max(u.z0-c.z1, c.z0-u.z1, 0), d=Math.hypot(dx, dy, dz);
      if(d<bd){ bd=d; best=u; } }
    return ps+(best ? "  | nearest "+best.label+" "+geoS(best.geo)+" ["+(best.x1-best.x0).toFixed(2)+","+(best.y1-best.y0).toFixed(2)+","+(best.z1-best.z0).toFixed(2)+"] "+(bd*100).toFixed(1)+" cm off" : "  | nothing within 20 cm"); };
  const flo=[], snk=[], exl=[];
  for(const c of clusters){ const cx=(c.x0+c.x1)/2, cz=(c.z0+c.z1)/2;
    const row={x:+cx.toFixed(2), z:+cz.toFixed(2), y0:+c.y0.toFixed(3), h:+(c.y1-c.y0).toFixed(2), w:+Math.max(c.x1-c.x0, c.z1-c.z0).toFixed(2), n:c.m.length, what:lab(c)};
    if(!c.stand && !c.hang && c.gap>0.05 && c.gap<=1.2 && c.exc){ exl.push(Object.assign(row, {gap:+c.gap.toFixed(3), kind:c.exc, place:G.place(cx, cz, c.y0+0.5)})); if(window.__WHO) row.who=who(c); }
    else if(!c.stand && !c.hang && c.gap>0.05 && c.gap<=1.2){ flo.push(Object.assign(row, {gap:+c.gap.toFixed(3), under:c.under, place:G.place(cx, cz, c.y0+0.5)})); if(window.__WHO) row.who=who(c); }
    else if(c.stand && c.sunk>0.10 && c.h<2.5 && Math.max(c.x1-c.x0, c.z1-c.z0)>0.35) snk.push(Object.assign(row, {sunk:+c.sunk.toFixed(3), place:G.place(cx, cz, c.y0+0.5)})); }
  const dropped=clusters.filter(c=>!c.stand && !c.hang && c.gap>1.2).length;
  return {items:N, clusters:clusters.length, floating:flo, sunk:snk, dropped:dropped, inst:instN, instSkip:instSkip, excused:exl};
}

/* ---- floors ---------------------------------------------------------------------------------------------------- */
function floorsPass(B){
  const T=THREE, G=window.__G; G.markPeople();
  const P=[];   // probes: {x, z, y, src}
  const surfAt=(x, z)=>{ const r=[]; for(const s of SURF){ if(x<=s.x0||x>=s.x1||z<=s.z0||z>=s.z1) continue; if(s.ob && !obIn(s.ob, x, z)) continue;
      r.push(s.flat ? s.y : lerp(s.y0, s.y1, clamp(((s.axis==="x"?x:z)-s.a0)/(s.a1-s.a0), 0, 1))); } return r; };
  const pts=(x0, x1, z0, z1)=>{ const w=x1-x0, d=z1-z0, out=[[(x0+x1)/2, (z0+z1)/2]];
    if(w>0.8 && d>0.8) for(const [u, v] of [[0.2,0.2],[0.8,0.2],[0.2,0.8],[0.8,0.8]]) out.push([x0+w*u, z0+d*v]);
    const nx=Math.min(5, Math.floor(w/6)), nz=Math.min(5, Math.floor(d/6));
    for(let i=1;i<nx;i++) for(let j=1;j<nz;j++) out.push([x0+w*i/nx, z0+d*j/nz]); return out; };
  SURF.forEach((s, si)=>{ if(s.x1-s.x0<0.05 || s.z1-s.z0<0.05) return;
    for(const [x, z] of pts(s.x0, s.x1, s.z0, s.z1)){ if(!G.inBox(x, z, B) || (s.ob && !obIn(s.ob, x, z))) continue;
      const y=s.flat ? s.y : lerp(s.y0, s.y1, clamp(((s.axis==="x"?x:z)-s.a0)/(s.a1-s.a0), 0, 1));
      P.push({x, z, y, src:"surf "+si+(s.flat ? "" : " ramp")}); } });
  // (a VOID's floor only where a surface is laid at it too: a void runs on through the rock round the rooms it is dug for)
  VOIDS.forEach((v, vi)=>{ if(v.floor===undefined || v.floor===null) return;
    for(const [x, z] of pts(v.x0, v.x1, v.z0, v.z1)) if(G.inBox(x, z, B) && surfAt(x, z).some(y=>Math.abs(y-v.floor)<0.05)) P.push({x, z, y:v.floor, src:"void "+vi}); });
  for(const w of WARP.places){ if(typeof w[1]!=="number" || !w[4]) continue; let y; try{ y=w[4](w); }catch(e){ continue; } if(typeof y!=="number" || !isFinite(y)) continue;
    if(G.inBox(w[1], w[2], B)) P.push({x:w[1], z:w[2], y:surfaceY(w[1], w[2], y+0.3), src:"warp "+w[0]}); }
  // (a point you would not stand on: a higher surface over it within head height, or the ground over it)
  const inCol=(x, z, y)=>{ for(const c of COL){ if(c.y1-c.y0>200) continue; if(x>c.x0 && x<c.x1 && z>c.z0 && z<c.z1 && y+1.5>c.y0 && y+0.3<c.y1 && (!c.ob || obIn(c.ob, x, z))) return true; } return false; };
  // (the water tower's catwalk is a ring, its walkable flat a square round it: inside the tank's drum nobody can stand)
  const inTank=(x, z)=>typeof WATERTOWER!=="undefined" && WATERTOWER.x!==undefined && Math.hypot(x-WATERTOWER.x, z-WATERTOWER.z)<WATERTOWER.r-1.6;
  const keep=P.filter(p=>{ if(inTank(p.x, p.z)) return false; const s=surfAt(p.x, p.z); if(s.some(y=>y>p.y+0.05 && y<p.y+2.2)) return false;
    if(inCol(p.x, p.z, p.y)) return false;                                          // (inside something solid: nobody stands there)
    const vd=voidAt(p.x, p.z, p.y+0.3); if(vd && vd.floor!==undefined && Math.abs(vd.floor-p.y)>0.05 && vd.floor>p.y) return false;
    if(Math.abs(surfaceY(p.x, p.z, p.y+0.3)-p.y)>0.05) return false;               // (the game would put you somewhere else)
    return true; });
  // (five columns a point, 7 cm apart: a deck of boards has its gaps, and one point between two boards sees the water)
  const J=[[0, 0],[0.07, 0],[-0.07, 0],[0, 0.07],[0, -0.07]];
  const S=sourcesA(null), A=window.__A, Q=[]; keep.forEach(p=>{ const tol=/ramp/.test(p.src) ? 0.22 : 0.12; p.tol=tol;
    for(const [dx, dz] of J) Q.push({x:p.x+dx, z:p.z+dz, lo:p.y-tol, hi:p.y+12}); });
  const H0=G.columns(Q, S, 1), H=keep.map((p, k)=>[].concat(...J.map((j, i)=>H0[k*J.length+i])));
  // the game's culling, once per 8 m cell and state, from a camera standing at the first probe in it
  const groups=new Map();
  keep.forEach((p, k)=>{ const bv=buriedVolAt(p.x, p.z, p.y+1.6), sh=!!bv && surfaceHiddenAt(p.x, p.z, p.y+1.6), iz=sh ? null : _indoorZone(p.x, p.z, p.y+1.6);
    const key=Math.floor(p.x/8)+":"+Math.floor(p.z/8)+":"+Math.floor(p.y/2)+":"+(bv ? BURIED.indexOf(bv) : -1)+":"+sh+":"+(iz ? ZONES.indexOf(iz) : -1);
    let g=groups.get(key); if(!g) groups.set(key, g={p:p, ks:[]}); g.ks.push(k); p.bv=bv; p.sh=sh; });
  const bad=[]; let nf=0, nc=0; const d0=GFX.draw, seenBad=new Set();
  // (at the menu's LOW draw distance as well as MEDIUM's: what LOW culls nearer must still leave the floor under you)
  for(const lv of [0, 1]){ GFX.draw=lv;
  for(const g of groups.values()){ G.cullFrom(g.p.x, g.p.y+1.6, g.p.z);
    for(const k of g.ks){ const p=keep[k], L=H[k]; let floor=false, floorAny=false, ceil=false, ceilAny=false, fl="";
      for(let t=0;t<L.length;t+=3){ const hy=L[t], o=A[L[t+1]], fy=L[t+2];
        if(hy<=p.y+p.tol-0.02){ if(fy>0.3){ floorAny=true; if(G.drawn(o)){ floor=true; } else fl=o.name||o.type; } }
        else if(hy>p.y+1.9 && fy<-0.3 || fy===2 && hy>p.y+1.9){ ceilAny=true; if(G.drawn(o)) ceil=true; } }
      if(lv) nf++; const lvn=lv ? "MEDIUM" : "LOW";
      if(!floor && !seenBad.has("f"+k)){ seenBad.add("f"+k); bad.push({what:"floor", x:+p.x.toFixed(2), z:+p.z.toFixed(2), y:+p.y.toFixed(3), src:p.src+" "+lvn, why:floorAny ? "culled ("+fl+")" : "nothing there", place:G.place(p.x, p.z, p.y+0.5), sh:p.sh}); }
      if(p.bv && !p.bv.grad){ if(lv) nc++; if(!ceil && !seenBad.has("c"+k)){ seenBad.add("c"+k); bad.push({what:"ceiling", x:+p.x.toFixed(2), z:+p.z.toFixed(2), y:+p.y.toFixed(3), src:p.src+" "+lvn, why:ceilAny ? "culled" : "nothing there", place:G.place(p.x, p.z, p.y+0.5), sh:p.sh}); } } } } }
  GFX.draw=d0;
  return {probes:P.length, kept:keep.length, groups:groups.size, floors:nf, ceilings:nc, bad:bad};
}

/* ---- dark: the puddle class -------------------------------------------------------------------------------------
   A flat, opaque piece lying within 3 cm of a floor in a colour that draws nearly black (its colour times its vertex
   colour, times what metal with nothing to reflect leaves of it: luminance under 0.05) reads as a hole in the floor,
   not as something on it: 12d's old puddles. A stain, damp or water is a soft-edged transparent decal (CLAUDE.md). */
function darkPass(B){
  const T=THREE, G=window.__G; G.markPeople();
  const mats=new Map(), DS=new Set(DETAIL);
  for(const o of scene.children){ if(/^bucket:/.test(o.name||"")) mats.set(o.name.split(":")[1], o.material); else if(DS.has(o)) mats.set("detail:"+o.name.replace(/:-?\d+:-?\d+$/, ""), o.material); }
  const lum=(c)=>0.2126*c.r+0.7152*c.g+0.0722*c.b, cand=[], col=new T.Color(), bb=new T.Box3();
  const look=(geo, m, mt, vc, label)=>{
    if(!mt || Array.isArray(mt) || !mt.color || G.decal(mt) || G.transparent(mt)) return;
    if(mt.emissive && lum(mt.emissive)>0.02) return;                                          // (a glow is lit, never dark)
    col.copy(mt.color); if(vc) col.multiply(vc);
    const L=lum(col)*(1-(mt.metalness||0)*(mt.envMap ? 0.3 : 1)); if(L>=0.05) return;
    if(!geo.attributes.position) return; if(!geo.boundingBox) geo.computeBoundingBox(); bb.copy(geo.boundingBox); if(m) bb.applyMatrix4(m);
    if(bb.max.y-bb.min.y>0.012 || Math.min(bb.max.x-bb.min.x, bb.max.z-bb.min.z)<0.08) return;
    const cx=(bb.min.x+bb.max.x)/2, cz=(bb.min.z+bb.max.z)/2; if(!G.inBox(cx, cz, B)) return;
    cand.push({x:cx, z:cz, y0:bb.min.y, y1:bb.max.y, w:+Math.max(bb.max.x-bb.min.x, bb.max.z-bb.min.z).toFixed(2), label:label, L:+L.toFixed(3)}); };
  // (an entry marked gnd "dark" in the game is meant: a record on its turntable. Counted, not judged)
  let meant=0; for(const e of (window.ZDBG||[])){ if(e.gnd==="dark"){ meant++; continue; } look(e.geo, e.matrix, mats.get(e.bucket), e.color, e.bucket); }
  const skipSet=new Set(BAKED); for(const m of DETAIL) skipSet.add(m);
  scene.traverse(o=>{ if(!o.isMesh || G.skip(o) || skipSet.has(o) || !o.geometry || G.onBone(o)) return; for(let q=o; q; q=q.parent) if(!q.visible) return;
    if(/^ground-/.test(o.name||"")) return; if(o.userData.gnd==="dark"){ meant++; return; } o.updateMatrixWorld(true); look(o.geometry, o.matrixWorld, o.material, null, "mesh:"+(o.name||(o.parent&&o.parent.name)||o.material.type)); });
  const S=sourcesA(B), A=window.__A, Q=cand.map(c=>({x:c.x, z:c.z, lo:c.y0-0.2, hi:c.y0-0.001})), H=G.columns(Q, S, 1), bad=[];
  cand.forEach((c, k)=>{ const L=H[k]; let below=-1e9, bid=-1; for(let t=0;t<L.length;t+=3){ if(L[t+2]<0.3) continue; if(L[t]>below){ below=L[t]; bid=L[t+1]; } }
    const gap=c.y0-below; if(gap>=-0.002 && gap<=0.03) bad.push({x:+c.x.toFixed(2), z:+c.z.toFixed(2), y:+c.y0.toFixed(3), gap:+gap.toFixed(3), w:c.w, L:c.L, what:c.label, on:A[bid].name||A[bid].type, place:G.place(c.x, c.z, c.y0+0.5)}); });
  return {flats:cand.length, bad:bad, meant:meant};
}

/* ---- bounds: what three culls by ---------------------------------------------------------------------------------
   three leaves a mesh out of the view when its geometry's bounding sphere is out of the frustum. A sphere set by hand
   (01's baked tiles and tileSheet's, which draw a run of a shared buffer, 14b's people) that does not hold what the
   mesh draws makes it vanish in some views and not others: a floor gone as you turn. Every frustum-culled mesh's
   sphere is checked against every vertex its drawRange uses. */
function boundsPass(B){
  const T=THREE, G=window.__G, bad=[], v=new T.Vector3(); let n=0;
  scene.traverse(o=>{ if(!(o.isMesh || o.isPoints || o.isLine) || !o.frustumCulled || o.isSkinnedMesh || o.isInstancedMesh || !o.geometry || !o.geometry.attributes.position) return;
    const g=o.geometry; if(g.isInstancedBufferGeometry) return; if(!g.boundingSphere) return;            // (none yet: three makes it from the whole buffer)
    const S=g.boundingSphere, P=g.attributes.position, I=g.index, dr=g.drawRange, cnt=I ? I.count : P.count, k0=dr.start, k1=Math.min(cnt, k0+dr.count);
    if(B){ v.copy(S.center).applyMatrix4(o.matrixWorld); if(!G.inBox(v.x, v.z, B)) return; }
    n++; let worst=0, wv=null;
    // (a vertex parked far under the world, a drop or a spark not in use, is never seen: left out)
    for(let k=k0;k<k1;k++){ const i=I ? I.getX(k) : k; v.fromBufferAttribute(P, i); if(v.y<-500) continue; const d=v.distanceTo(S.center)-S.radius; if(d>worst){ worst=d; wv=v.clone(); } }
    if(worst>0.03){ const c=S.center.clone().applyMatrix4(o.matrixWorld), w=wv.applyMatrix4(o.matrixWorld);
      bad.push({name:o.name||o.type, out:+worst.toFixed(3), r:+S.radius.toFixed(2), at:[+w.x.toFixed(1), +w.y.toFixed(2), +w.z.toFixed(1)], c:[+c.x.toFixed(1), +c.z.toFixed(1)], place:G.place(w.x, w.z, w.y+0.5)}); } });
  return {meshes:n, bad:bad};
}

/* ---- walks: is every walk walkable where it is drawn? (phase 7) ----------------------------------------------------
   Every up-facing triangle of the paving buckets (any bucket whose name reads as paving: a walk, a trail, gravel, a
   drive, a lot, a road, a plaza, brick; a box with sides, a curb, is not a walk) is sampled about once a square metre,
   at most 400 times an entry, and where feet are put there (06's surfaceY from 30 cm over the top, which is what you,
   the walkers, the standers and a car's wheels use) is held to within 1 cm of the top as drawn. Excused, and counted:
   a point with anything else drawn over it within 95 cm (another paving laid over it, a floor, a step: you stand on
   that), and a point inside a collider. Prints each bucket's median, and the faults by place. A walk bucket left out
   of 06's WALK_SRC shows here as its whole run of samples 3 or 4 cm high. */
function walksPass(B){
  const T=THREE, G=window.__G, RE=/walk|trail|gravel|drive|pave|road|asphalt|brick|lot|pad/, NOT=/^(verge|paint|lotlid|drainlid|padlid|road)$/;
  const ents=(window.ZDBG||[]).filter(e=>RE.test(e.bucket) && !NOT.test(e.bucket));
  const Q=[], meta=[], rnd=(()=>{ let s=12345; return ()=>((s=(s*1103515245+12345)>>>0)/4294967296); })();
  const a=new T.Vector3(), b=new T.Vector3(), c=new T.Vector3();
  for(const e of ents){ const g=e.geo, P=g.attributes.position, I=g.index, n=I ? I.count : P.count; const pts=[]; let side=false, acc=0;
    for(let k=0;k+2<n && !side;k+=3){
      a.fromBufferAttribute(P, I ? I.getX(k) : k).applyMatrix4(e.matrix); b.fromBufferAttribute(P, I ? I.getX(k+1) : k+1).applyMatrix4(e.matrix); c.fromBufferAttribute(P, I ? I.getX(k+2) : k+2).applyMatrix4(e.matrix);
      const ux=b.x-a.x, uy=b.y-a.y, uz=b.z-a.z, vx=c.x-a.x, vy=c.y-a.y, vz=c.z-a.z, nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx, nl=Math.hypot(nx, ny, nz);
      if(nl<1e-10) continue; if(Math.abs(ny)/nl<0.7){ side=true; break; }
      acc+=nl/2;
      while(acc>=1 || (acc>0.25 && rnd()<0.02)){ acc=Math.max(0, acc-1); let r1=rnd(), r2=rnd(); if(r1+r2>1){ r1=1-r1; r2=1-r2; }
        pts.push([a.x+ux*r1+vx*r2, a.y+uy*r1+vy*r2, a.z+uz*r1+vz*r2]); } }
    if(side) continue;
    for(let i=0;i<pts.length;i+=Math.max(1, Math.ceil(pts.length/400))){ const p=pts[i]; if(!G.inBox(p[0], p[2], B)) continue;
      Q.push({x:p[0], z:p[2], lo:p[1]+0.004, hi:p[1]+0.95}); meta.push([e.bucket, p[1], e.src||"", e.gnd||""]); } }
  // (what else is drawn over each point: everything in the scene, the people left out)
  const S=[], objs=[]; G.markPeople();
  scene.traverse(o=>{ if(!o.isMesh || G.skip(o) || !o.geometry || !o.geometry.attributes.position || G.onBone(o) || G.decal(o.material)) return;
    if(/^bucket:verge|^bucket:paint|lid/.test(o.name||"")) return;
    o.updateMatrixWorld(true); S.push({geo:o.geometry, m:o.matrixWorld, id:objs.length, side:Array.isArray(o.material) ? o.material[0].side : o.material.side}); objs.push(o); });
  const H=G.columns(Q, S, 1), per={}, bad=[], ex={covered:0, inside:0, road:0, edge:0};
  Q.forEach((q, k)=>{ const [bk, y, src, gnd]=meta[k], L=H[k];
    let cov=false; for(let t=0;t<L.length;t+=3) if(L[t+2]>0.3 || L[t+2]===2){ cov=true; break; }
    if(cov){ ex.covered++; return; }
    if(hitsAny(colsNear(q.x, q.z), q.x, q.z, 0.05, y+0.12, y+1.6)){ ex.inside++; return; }
    if(gnd==="road" || onPave(q.x, q.z, 0.3)){ ex.road++; return; }
    const f=surfaceY(q.x, q.z, y+0.3), d=f-y;
    // (a step's edge: the flat that holds the foot here ends within 10 cm of the point, past the step's drawn edge by a
    //  few centimetres; the walker is a square 68 cm across, so it is on the step either way)
    const edge=sf=>{ if(!sf.ob) return Math.min(q.x-sf.x0, sf.x1-q.x, q.z-sf.z0, sf.z1-q.z); const o=sf.ob, dx=q.x-o.cx, dz=q.z-o.cz; return Math.min(o.hx-Math.abs(dx*o.c-dz*o.s), o.hz-Math.abs(dx*o.s+dz*o.c)); };
    if(d>0.01 && SURF.some(sf=>sf.flat && Math.abs(sf.y-f)<0.002 && q.x>sf.x0 && q.x<sf.x1 && q.z>sf.z0 && q.z<sf.z1 && (!sf.ob || obIn(sf.ob, q.x, q.z)) && edge(sf)<0.10)){ ex.edge++; return; }
    (per[bk]=per[bk]||[]).push(d);
    if(Math.abs(d)>0.01) bad.push({bucket:bk, x:+q.x.toFixed(2), z:+q.z.toFixed(2), y:+y.toFixed(3), d:+d.toFixed(3), src:src, place:G.place(q.x, q.z, y+0.5)}); });
  const med={}; for(const k in per){ const s=per[k].sort((p, q)=>p-q); med[k]=[s.length, +(s[s.length>>1]*100).toFixed(2), +(s[0]*100).toFixed(1), +(s[s.length-1]*100).toFixed(1)]; }
  return {entries:ents.length, samples:Q.length, med:med, ex:ex, bad:bad};
}

/* ---- the run --------------------------------------------------------------------------------------------------- */
(async()=>{
  const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  const p=await b.newPage({viewport:{width:320, height:200}});
  p.on("pageerror", e=>console.log("[pageerror]", e.message));
  if(process.env.WHYW) p.on("console", m=>{ const t=m.text(); if(/^WALL\?/.test(t)) console.log(t); });
  // (the same world every run, as shot.js's STILL: three's ids from a counter, a seeded Math.random, and a clock that moves
  //  1/60 s a frame, the page's frames run only when asked for; the people, the dogs and anything moving stand where they
  //  stood the last run)
  const T3=()=>{ const src=fs.readFileSync(path.join(ROOT, "tools", "three.min.js"), "utf8"), m=src.match(/function (\w+)\(\)\{const t=4294967295\*Math\.random\(\)/);
    return m ? src.replace(m[0], "let __uid=0;function "+m[1]+"(){__uid++;return '00000000-0000-4000-8000-'+('000000000000'+__uid.toString(16)).slice(-12);const t=4294967295*Math.random()") : src; };
  await p.route("**/three.min.js", r=>r.fulfill({body:T3(), contentType:"application/javascript"})); await p.route(/fonts\./, r=>r.fulfill({status:200, body:""}));
  await p.addInitScript(()=>{
    let s=0x2f6b1d3; Math.random=function(){ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15, 1|s); t=t+Math.imul(t^t>>>7, 61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
    window.__vt=1000; performance.now=()=>window.__vt;
    const raf=window.requestAnimationFrame.bind(window); let q=[];
    window.requestAnimationFrame=(cb)=>{ q.push(cb); return q.length; };
    window.__pump=(n)=>new Promise(res=>{ let k=0; const step=()=>{ window.__vt+=1000/60; const c=q; q=[];
      for(const f of c){ try{ f(window.__vt); }catch(e){ setTimeout(()=>{ throw e; }); } }
      if(++k>=n) res(); else raf(step); }; raf(step); }); });
  await p.goto("file://"+path.join(ROOT, "index.html")+"?zdebug"+(process.env.WHO ? "&zsrc" : ""), {timeout:300000}); await p.waitForFunction(()=>window.REST, null, {timeout:300000});
  await p.evaluate(()=>window.__pump(5));
  await p.evaluate(()=>{ REST.start(); REST.pause(true); REST.hour(12); });
  await p.evaluate(()=>window.__pump(90));
  // (and 18c's cullLoose placing settled, as perf.js does: it is worked out a few a frame)
  await p.evaluate(()=>{ if(typeof LOOSE!=="undefined" && typeof _place==="function") for(const L of LOOSE) _place(L); });
  await p.evaluate(`(${pageKit.toString()})()`);
  for(const f of [peoplePass, peopleRun, sourcesA, judgePeople, propsPass, floorsPass, darkPass, boundsPass, walksPass]) await p.evaluate(`window.${f.name}=${f.toString()}`);
  let fail=0; const shots=[], exShots=[];
  const show=(rows, fmt)=>{ rows.slice(0, LIM).forEach(r=>console.log("  "+fmt(r))); if(rows.length>LIM) console.log("  ... and "+(rows.length-LIM)+" more (ALL=1)"); };
  const byPlace=(rows)=>{ const m=new Map(); for(const r of rows){ const k=r.place.replace(/ \(\d+ m\)$/, ""); m.set(k, (m.get(k)||0)+1); } return [...m].sort((a, b)=>b[1]-a[1]).map(a=>a[0]+" "+a[1]).join(" · "); };
  if(ONLY.test("people")){ const t0=Date.now();
    const r=await p.evaluate((B)=>judgePeople(peoplePass(B), B), BOX);
    r.bad.sort((a, b)=>(b.gap||b.sunk)-(a.gap||a.sunk));
    { const s=new Set(); r.bad=r.bad.filter(x=>{ const k=x.what+x.x+","+x.z; if(s.has(k)) return false; s.add(k); return true; }); }     // (the same at noon and at night: once)
    console.log("\n== PEOPLE: "+r.people+" posed (noon and 22:00) · "+r.feet+" feet · "+r.seats+" seats (sunk into the seat "+r.sinkMed+" m at the median) · "+r.bad.length+" off what is under them · "+((Date.now()-t0)/1000|0)+" s");
    console.log("  excused: "+r.excused.drive+" feet on a machine's pedals or a recliner's footrest (job drive, recline), "+r.excused.high+" feet of sitters whose seat is 62 cm (times their height) or more over what is under them, "
      +r.excused.dock+" feet over a gap between a dock's planks, "+r.excused.vehicle+" sitters inside a vehicle, "+r.excused.cushion+" feet into a chaise's cushion");
    show(r.ex, x=>"EXCUSED ("+x._ex+")  "+x.what+"  "+x.who+" · "+x.mode+(x.job?" · "+x.job:"")+"  at "+x.x+", "+x.z+" y "+x.y+"  · "+x.place);
    { const k=new Set(); for(const x of r.ex){ const kk=x._ex+"|"+x.place.replace(/ \(\d+ m\)$/, ""); if(k.has(kk)) continue; k.add(kk); exShots.push({name:"ex_pp_"+exShots.length+"_"+x._ex.replace(/\W+/g, "-"), at:[x.x, x.z, x.y], hour:x.hour}); } }
    if(r.bad.length) console.log("  by place: "+byPlace(r.bad));
    show(r.bad, x=>(x.gap!==null && (x.gap>0.04 || !(x.sunk>0)) ? "OVER  "+x.gap.toFixed(3) : x.gap===null && x.sunk===0 ? "ON AIR" : "SUNK  "+x.sunk.toFixed(3))+"  "+x.what+"  "+x.who+" · "+x.mode+(x.job?" · "+x.job:"")+" h"+x.h+" "+x.hour+"h  at "+x.x+", "+x.z+" y "+x.y+"  over "+x.under+(x.over?"  under "+x.over:"")+"  · "+x.place);
    fail+=r.bad.length; for(const x of r.bad.slice(0, 40)) shots.push({name:"pp_"+shots.length, at:[x.x, x.z, x.y], hour:x.hour}); }
  if(ONLY.test("props")){ const t0=Date.now();
    if(process.env.WHO) await p.evaluate(()=>{ window.__WHO=true; });
    if(process.env.WHYW) await p.evaluate(()=>{ window.__WHYW=true; });
    const r=await p.evaluate((B)=>propsPass(B), BOX);
    r.floating.sort((a, b)=>b.gap-a.gap); r.sunk.sort((a, b)=>b.sunk-a.sunk);
    console.log("\n== PROPS: "+r.items+" pieces ("+r.inst+" of them instances) · "+r.clusters+" clusters · "+r.floating.length+" floating · "+r.sunk.length+" sunk on one side · "+r.dropped+" left out, over 1.2 m up with nothing to rest on (hung in the air on purpose, or nothing under at all) · "+((Date.now()-t0)/1000|0)+" s");
    if(r.instSkip.length) console.log("  instanced, not read: "+r.instSkip.slice(0, 12).join(", ")+(r.instSkip.length>12 ? " ..." : ""));
    if(r.floating.length) console.log("  floating by place: "+byPlace(r.floating));
    show(r.floating, x=>"OVER  "+x.gap.toFixed(3)+"  "+x.what+"  ("+x.n+" pieces, "+x.w+" m across, "+x.h+" m high)  at "+x.x+", "+x.z+" y "+x.y0+"  over "+x.under+"  · "+x.place+(x.who ? "\n        "+x.who : ""));
    { const m=new Map(); for(const x of r.excused) m.set(x.kind, (m.get(x.kind)||0)+1);
      console.log("  excused by kind ("+r.excused.length+"): "+[...m].map(a=>a[0]+" "+a[1]).join(" · "));
      show(r.excused, x=>"EXCUSED ("+x.kind+")  "+x.gap.toFixed(3)+"  "+x.what+"  ("+x.n+" pieces, "+x.w+" m across)  at "+x.x+", "+x.z+" y "+x.y0+"  · "+x.place+(x.who ? "\n        "+x.who : ""));
      const k=new Set(); for(const x of r.excused){ const kk=x.kind+"|"+x.place.replace(/ \(\d+ m\)$/, ""); if(k.has(kk)) continue; k.add(kk); exShots.push({name:"ex_pr_"+exShots.length+"_"+x.kind.replace(/\W+/g, "-"), at:[x.x, x.z, x.y0]}); } }
    if(r.sunk.length) console.log("  sunk by place: "+byPlace(r.sunk));
    show(r.sunk, x=>"SUNK  "+x.sunk.toFixed(3)+"  "+x.what+"  ("+x.n+" pieces, "+x.w+" m across)  at "+x.x+", "+x.z+" y "+x.y0+"  · "+x.place);
    fail+=r.floating.length; for(const x of r.floating.slice(0, 40)) shots.push({name:"pr_"+shots.length, at:[x.x, x.z, x.y0]}); }
  if(ONLY.test("floors")){ const t0=Date.now();
    const r=await p.evaluate((B)=>floorsPass(B), BOX);
    console.log("\n== FLOORS: "+r.probes+" points ("+r.kept+" you stand on) · "+r.groups+" camera spots · "+r.floors+" floors, "+r.ceilings+" under the ground · "+r.bad.length+" with nothing drawn · "+((Date.now()-t0)/1000|0)+" s");
    if(r.bad.length) console.log("  by place: "+byPlace(r.bad));
    show(r.bad, x=>(x.what==="floor" ? "NO FLOOR  " : "NO CEILING")+"  "+x.why+"  at "+x.x+", "+x.z+" y "+x.y+"  ("+x.src+(x.sh?", surface hidden":"")+")  · "+x.place);
    fail+=r.bad.length; for(const x of r.bad.slice(0, 40)) shots.push({name:"fl_"+shots.length, at:[x.x, x.z, x.y]}); }
  if(ONLY.test("dark")){ const t0=Date.now();
    const r=await p.evaluate((B)=>darkPass(B), BOX);
    console.log("\n== DARK: "+r.flats+" flat pieces drawn nearly black · "+r.bad.length+" of them lying on a floor (they read as holes) · "+r.meant+" marked as meant (gnd dark) · "+((Date.now()-t0)/1000|0)+" s");
    if(r.bad.length) console.log("  by place: "+byPlace(r.bad));
    show(r.bad, x=>"DARK  "+x.L.toFixed(3)+"  "+x.what+"  ("+x.w+" m across)  at "+x.x+", "+x.z+" y "+x.y+"  "+x.gap.toFixed(3)+" over "+x.on+"  · "+x.place);
    fail+=r.bad.length; for(const x of r.bad.slice(0, 40)) shots.push({name:"dk_"+shots.length, at:[x.x, x.z, x.y]}); }
  if(ONLY.test("bounds")){ const t0=Date.now();
    const r=await p.evaluate((B)=>boundsPass(B), BOX); r.bad.sort((a, b)=>b.out-a.out);
    console.log("\n== BOUNDS: "+r.meshes+" meshes culled by their sphere · "+r.bad.length+" draw past it · "+((Date.now()-t0)/1000|0)+" s");
    show(r.bad, x=>"OUT  "+x.out.toFixed(3)+" m  "+x.name+"  (r "+x.r+", centre "+x.c+")  vertex at "+x.at+"  · "+x.place);
    fail+=r.bad.length; }
  if(ONLY.test("walks")){ const t0=Date.now();
    const r=await p.evaluate((B)=>walksPass(B), BOX); r.bad.sort((a, b)=>Math.abs(b.d)-Math.abs(a.d));
    console.log("\n== WALKS: "+r.entries+" paving entries · "+r.samples+" points · "+r.bad.length+" where feet are put more than 1 cm off the top as drawn · "+((Date.now()-t0)/1000|0)+" s");
    console.log("  excused: "+r.ex.covered+" points with something else drawn over them (you stand on that), "+r.ex.inside+" inside a collider, "+r.ex.road+" on the interstate or a ramp (08's onPave, or tagged road by rampPave: for wheels, graded by 04), "+r.ex.edge+" within 10 cm of the edge of a step's flat");
    console.log("  feet minus top by bucket (n, median cm, lowest, highest): "+Object.entries(r.med).sort().map(([k, v])=>k+" "+v[0]+" "+v[1]+" ["+v[2]+", "+v[3]+"]").join(" · "));
    if(r.bad.length) console.log("  by place: "+byPlace(r.bad));
    show(r.bad, x=>(x.d<0 ? "SUNK  " : "OVER  ")+Math.abs(x.d).toFixed(3)+"  "+x.bucket+"  at "+x.x+", "+x.z+" y "+x.y+"  · "+x.place+(x.src ? "  ("+x.src+")" : ""));
    fail+=r.bad.length; for(const x of r.bad.slice(0, 40)) shots.push({name:"wk_"+shots.length, at:[x.x, x.z, x.y]}); }
  // (SHOTS: the flagged first, then one view of each kind excused at each place, so every exception is looked at by eye)
  if(process.env.SHOTS){ fs.writeFileSync(process.env.SHOTS, JSON.stringify(shots.concat(exShots).map(s=>({name:s.name, hour:s.hour||13,
      eval:"REST.go("+(s.at[0]+2.2)+","+(s.at[1]+2.2)+","+(Math.PI/4)+","+(s.at[2]+0.3)+",-0.45)"})), null, 1)); console.log("\nshots: "+process.env.SHOTS); }
  console.log(fail ? "\n"+fail+" flagged" : "\nall clear"); if(fail) process.exitCode=1;
  await b.close(); })().catch(e=>{ console.error(e); process.exit(1); });
