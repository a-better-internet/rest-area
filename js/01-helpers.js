"use strict";
/* REST AREA · 01-helpers.js
   rng, geometry makers, merge buckets, push(), local frames, doors
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   1 · HELPERS
   ---------------------------------------------------------------------- */
const T = THREE;
/* ?zsrc (checkers only): every entry pushed into a list (a bucket's, a place's ME) notes the file and line that put it
   there, the first frame outside this file, as `_src` (and the five calls before it, inner first); ZDBG carries it, so a checker can say where a piece is built. */
if(typeof location!=="undefined" && /zsrc/.test(location.search)){ const ap=Array.prototype.push; Error.stackTraceLimit=30;
  Array.prototype.push=function(){ for(let i=0;i<arguments.length;i++){ const o=arguments[i];
      if(o && typeof o==="object" && o.geo && o.matrix && o._src===undefined && o.bucket===undefined){
        const st=(new Error().stack||"").split("\n"); let src="";
        for(let k=2;k<st.length;k++){ const m=/js\/([0-9a-z-]+)\.js:(\d+)/.exec(st[k]); if(m && !/^01-helpers$/.test(m[1])){ src+=(src ? "<" : "")+m[1].split("-")[0]+":"+m[2]; if(src.split("<").length>=6) break; } }
        try{ o._src=src; }catch(e){} } }
    return ap.apply(this, arguments); }; }
/* A MATRIX IS WORKED OUT WHEN IT CHANGES, NOT EVERY FRAME. three rebuilds the matrix of every object that has
   matrixAutoUpdate (most of them) from its position, rotation and scale every frame, and with it the world matrix of
   it and of everything under it: ten thousand of them here, a sign, a chair and a door the same as a car at speed.
   Here each keeps the position, quaternion and scale its matrix was last made from, and is made again only when one
   of the ten numbers is not what it was. Anything that moves still moves (setting a position or a rotation changes
   them); a parent that moves still carries its children (force). Nothing else is different. */
{ const P=T.Object3D.prototype;
  P.updateMatrixWorld=function(force){
    if(this.matrixAutoUpdate){ const p=this.position, q=this.quaternion, s=this.scale; let c=this._trs;
      if(c===undefined || c[0]!==p.x || c[1]!==p.y || c[2]!==p.z || c[3]!==q._x || c[4]!==q._y || c[5]!==q._z || c[6]!==q._w || c[7]!==s.x || c[8]!==s.y || c[9]!==s.z){
        if(c===undefined) c=this._trs=[0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        c[0]=p.x; c[1]=p.y; c[2]=p.z; c[3]=q._x; c[4]=q._y; c[5]=q._z; c[6]=q._w; c[7]=s.x; c[8]=s.y; c[9]=s.z;
        this.matrix.compose(p, q, s); this.matrixWorldNeedsUpdate=true; } }
    if(this.matrixWorldNeedsUpdate || force){
      if(this.parent===null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
      this.matrixWorldNeedsUpdate=false; force=true; }
    const ch=this.children; for(let i=0, l=ch.length;i<l;i++) ch[i].updateMatrixWorld(force);
  };
  // (and whatever makes the matrix by itself, updateMatrix() called by hand, leaves the record behind it out of date)
  const um=P.updateMatrix; P.updateMatrix=function(){ um.call(this); this._trs=undefined; };
  // (a thing handed to a new parent with the same place in it, a prop into a hand or a hull swapped, has a new world
  //  matrix all the same: three does not say so, since it used to make every one again every frame anyway)
  const add=P.add; P.add=function(o){ for(let i=0;i<arguments.length;i++){ const c=arguments[i]; if(c && c.isObject3D) c.matrixWorldNeedsUpdate=true; } return add.apply(this, arguments); };
}
const V3 = (x,y,z)=>new T.Vector3(x||0,y||0,z||0);
const clamp = (v,a,b)=>v<a?a:v>b?b:v;
const lerp  = (a,b,t)=>a+(b-a)*t;
const smoothstep=(e0,e1,x)=>{const t=clamp((x-e0)/(e1-e0),0,1);return t*t*(3-2*t);};

function mat(color, opts){
  return new T.MeshStandardMaterial(Object.assign({color:color, roughness:0.92, metalness:0.0}, opts||{}));
}
function cvs(w,h){ const c=document.createElement("canvas"); c.width=w; c.height=h; return c; }
/* A cabinet's screen as a picture tube (12c): the game's canvas drawn through a curved face with a black bezel round it, its
   bright parts blooming into their neighbours (eight taps out a pixel and a half and three), scanlines and a slot mask that
   fade out as they get finer than the pixels showing them (fwidth, so a far screen does not crawl), the corners dimmed, a soft
   glint of the room on the glass. The canvas is sampled as it is painted and written as it is (like the plain material it
   replaces, which decoded and re-encoded the same sRGB). */
function crtMaterial(tex, w, h){
  if(tex.image) tex.image._crt=true;                          // (18g's _cbTube leaves a canvas the tube shades alone)
  return new T.ShaderMaterial({ uniforms:{map:{value:tex}, res:{value:new T.Vector2(w, h)}}, extensions:{derivatives:true}, toneMapped:false,
    vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader:[
      "uniform sampler2D map; uniform vec2 res; varying vec2 vUv;",
      "void main(){",
      "  vec2 c=vUv*2.0-1.0; c*=1.0+vec2(0.045,0.06)*(c.yx*c.yx); vec2 uv=c*0.5+0.5;",
      "  float inside=step(0.0,uv.x)*step(uv.x,1.0)*step(0.0,uv.y)*step(uv.y,1.0);",
      "  vec2 px=1.0/res; vec3 col=texture2D(map,uv).rgb;",
      "  vec3 b=vec3(0.0);",
      "  b+=texture2D(map,uv+vec2( 1.5, 0.0)*px).rgb; b+=texture2D(map,uv+vec2(-1.5, 0.0)*px).rgb; b+=texture2D(map,uv+vec2(0.0, 1.5)*px).rgb; b+=texture2D(map,uv+vec2(0.0,-1.5)*px).rgb;",
      "  b+=texture2D(map,uv+vec2( 2.2, 2.2)*px).rgb; b+=texture2D(map,uv+vec2(-2.2, 2.2)*px).rgb; b+=texture2D(map,uv+vec2(2.2,-2.2)*px).rgb; b+=texture2D(map,uv+vec2(-2.2,-2.2)*px).rgb;",
      "  b/=8.0; col+=max(b-0.18,0.0)*0.55;",
      "  float ly=uv.y*res.y, fy=clamp(1.2-fwidth(ly)*1.6,0.0,1.0), scan=1.0-fy*0.28*(0.5-0.5*cos(ly*6.2831853));",
      "  float lx=uv.x*res.x*3.0, fx=clamp(1.2-fwidth(lx)*1.6,0.0,1.0), m=mod(floor(lx),3.0);",
      "  vec3 mask=mix(vec3(1.0), vec3(m==0.0?1.12:0.9, m==1.0?1.12:0.9, m==2.0?1.12:0.9), fx*0.6);",
      "  col*=scan*mask*1.12;",
      "  vec2 v=uv*(1.0-uv.yx); float vig=pow(clamp(v.x*v.y*16.0,0.0,1.0),0.22); col*=vig;",
      "  col+=vec3(0.035,0.04,0.05)*smoothstep(0.55,0.0,length(vUv-vec2(0.28,0.82)));",
      "  gl_FragColor=vec4(col*inside,1.0);",
      "}"].join("\n") }); }
function setSRGB(t){ try{ t.colorSpace=T.SRGBColorSpace; }catch(e){ t.encoding=T.sRGBEncoding; } return t; }
function rep(t,x,y){ t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set(x,y); return t; }

/* Registries that several files push into. They are declared here, before
   any of them, because a registry declared in a later file throws the
   moment an earlier one reaches for it (the GLOW lesson, paid for once). */
const ANIM=[];           // textures redrawn on a timer
const GLOW=[];           // materials that ramp with the clock (see 19-loop)
const DOORS=[];          // swinging leaves (see makeDoor)
const LAMPS=[];          // fixtures the light pool may drive (see 16-lighting)
const NEON=[];           // lit sign faces that brighten after dark
const IMG_STATUS={};

// draw a slot's fallback art at exactly the slot's aspect ratio
function artTex(key, long, draw){
  const a=SLOT[key.split(":")[0]], W=a[0]>=a[1]?long:Math.round(long*a[0]/a[1]),
        H=a[1]>=a[0]?long:Math.round(long*a[1]/a[0]);
  const c=cvs(W,H), x=c.getContext("2d");
  x.fillStyle="#ffffff"; x.fillRect(0,0,W,H);
  draw(x,W,H);
  return hosted(key, setSRGB(new T.CanvasTexture(c)), {aspect:a[0]/a[1]});
}
// swap in the hosted picture for this slot, if one has been named; the
// canvas art stays up until it arrives, and for good if it never does
function hosted(key, tex, opt){
  opt=opt||{};
  const url=IMAGES[key];
  if(!url) return tex;
  new T.TextureLoader().load(IMAGE_PROXY ? IMAGE_PROXY+encodeURIComponent(url) : url, t=>{
    IMG_STATUS[key]="loaded";
    tex.image=t.image; setSRGB(tex);
    const iw=t.image.naturalWidth||t.image.width, ih=t.image.naturalHeight||t.image.height;
    if(opt.aspect && iw && ih){
      const want=opt.aspect, have=iw/ih;
      if(have>want){ const r=want/have; tex.repeat.set(r,1); tex.offset.set((1-r)/2,0); }
      else         { const r=have/want; tex.repeat.set(1,r); tex.offset.set(0,(1-r)/2); }
    }
    tex.needsUpdate=true;
  }, undefined, ()=>{ IMG_STATUS[key]="failed"; });
  return tex;
}
function tickAnim(now){
  for(let i=0;i<ANIM.length;i++){ const a=ANIM[i]; a.draw(a.c, now); a.tex.needsUpdate=true; }
}

// deterministic little PRNG so the scene is identical every load
let _seed = 1979;
function rnd(){ _seed = (_seed*1664525 + 1013904223) & 0x7fffffff; return _seed/0x7fffffff; }
function rr(a,b){ return a + rnd()*(b-a); }
function pick(a){ return a[(rnd()*a.length)|0]; }
// a hash of a position, for things that must not change when the order of
// construction does (which tree is which species, which stall is taken)
function hash2(x,z){ const s=Math.sin(x*127.1+z*311.7)*43758.5453; return s-Math.floor(s); }

/* --- box geometry with world-scaled UVs -------------------------------
   BoxGeometry lays its 24 verts out as +X,-X,+Y,-Y,+Z,-Z (4 verts each), so
   each face's 0..1 UV can be rescaled by that face's real dimensions. This is
   what lets many differently-sized boxes merge into one mesh and still share a
   tiling texture at a consistent scale.                                  */
function boxGeo(w,h,d,uvScale){
  const g=new T.BoxGeometry(w,h,d);
  if(uvScale){
    const a=g.attributes.uv, s=uvScale;
    const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
    for(let f=0;f<6;f++) for(let i=0;i<4;i++){
      const k=f*4+i;
      a.setXY(k, a.getX(k)*dims[f][0]*s, a.getY(k)*dims[f][1]*s);
    }
    a.needsUpdate=true;
  }
  return g;
}
// A box with its edges and corners rounded off, r in metres (seg steps round each
// edge), its normals bent round them so it shades soft. UVs are box-projected in
// metres, so a tiling map (grain, cloth) lies on it at a steady scale. Cached by size.
const _RBOX=new Map();
function rboxGeo(w,h,d,r,seg){
  seg=seg||2; r=Math.min(r, w/2-1e-4, h/2-1e-4, d/2-1e-4);
  const key=[w,h,d,r,seg].map(v=>+v.toFixed(4)).join(",");
  let g=_RBOX.get(key); if(g) return g;
  const n=seg*2+1;
  g=new T.BoxGeometry(1,1,1,n,n,n).toNonIndexed();
  const P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv, half=0.5/n;
  const bx=w/2-r, by=h/2-r, bz=d/2-r, nv=new T.Vector3();
  for(let i=0;i<P.count;i++){
    const x=P.getX(i), y=P.getY(i), z=P.getZ(i);
    nv.set(x-Math.sign(x)*half, y-Math.sign(y)*half, z-Math.sign(z)*half).normalize();
    const px=bx*Math.sign(x)+nv.x*r, py=by*Math.sign(y)+nv.y*r, pz=bz*Math.sign(z)+nv.z*r;
    P.setXYZ(i, px, py, pz); N.setXYZ(i, nv.x, nv.y, nv.z);
    const ax=Math.abs(nv.x), ay=Math.abs(nv.y), az=Math.abs(nv.z);
    if(ay>=ax && ay>=az) U.setXY(i, px, pz); else if(ax>=az) U.setXY(i, pz, py); else U.setXY(i, px, py);
  }
  P.needsUpdate=N.needsUpdate=U.needsUpdate=true;
  _RBOX.set(key, g); return g;
}
// An icosahedron with every normal pointed straight out from its centre:
// twenty triangles that shade as a soft ball. Cached by radius.
const _BLOBS=new Map();
function blobGeo(r){
  const k=r.toFixed(3);
  let g=_BLOBS.get(k);
  if(g) return g;
  g=new T.IcosahedronGeometry(r,0);
  const pos=g.attributes.position, nrm=new Float32Array(pos.count*3);
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i), L=Math.hypot(x,y,z)||1;
    nrm[i*3]=x/L; nrm[i*3+1]=y/L; nrm[i*3+2]=z/L;
  }
  g.setAttribute("normal", new T.BufferAttribute(nrm,3));
  _BLOBS.set(k,g);
  return g;
}
// A rock: an icosahedron with every corner pushed in or out. The radial
// factor is shared per corner or the rock comes apart into shards.
// a rock: a subdivided ball pushed in and out by a few smooth lumps, squashed, its vertices shared so
// it shades round, not in facets (the big ones finer: you sit against those)
function rockGeo(s, seed){
  const det=s>=0.9 ? 3 : s>=0.45 ? 2 : 1;
  const src=new T.IcosahedronGeometry(1, det), sp=src.attributes.position;
  let sd2=seed*9301+4;
  const r3=()=>{ sd2=(sd2*9301+49297)%233280; return sd2/233280; };
  const squash=0.55+r3()*0.34;
  // lumps: a handful of waves through the ball at random headings, long and short
  const L=[]; for(let k=0;k<6;k++){ const th=r3()*6.283, ph=Math.acos(2*r3()-1), f=k<2?1.3+r3()*0.8 : k<4?2.6+r3()*1.6 : 5+r3()*3;
    L.push({x:Math.sin(ph)*Math.cos(th)*f, y:Math.cos(ph)*f, z:Math.sin(ph)*Math.sin(th)*f, p:r3()*6.283, a:k<2?0.11:k<4?0.06:0.025}); }
  const pos=[], idx=[], seen=new Map();
  for(let i=0;i<sp.count;i++){
    const x=sp.getX(i), y=sp.getY(i), z=sp.getZ(i), key=x.toFixed(4)+","+y.toFixed(4)+","+z.toFixed(4);
    let v=seen.get(key);
    if(v===undefined){ let f=0.86; for(const w of L) f+=w.a*Math.sin(w.x*x+w.y*y+w.z*z+w.p);
      v=pos.length/3; seen.set(key,v); pos.push(x*f*s, y*f*s*squash, z*f*s); }
    idx.push(v);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos,3)); g.setIndex(idx);
  // (spherical UVs, for the maps that want them)
  const uv=[]; for(let i=0;i<pos.length;i+=3){ const x=pos[i], y=pos[i+1], z=pos[i+2], r=Math.hypot(x,y,z)||1; uv.push(0.5+Math.atan2(z,x)/6.283, 0.5+Math.asin(y/r)/3.1416); }
  g.setAttribute("uv", new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  return g;
}
// flat panel with world-scaled UVs
function planeGeo(w,h,uvScale){
  const g=new T.PlaneGeometry(w,h);
  if(uvScale){ const a=g.attributes.uv;
    for(let i=0;i<a.count;i++) a.setXY(i, a.getX(i)*w*uvScale, a.getY(i)*h*uvScale);
    a.needsUpdate=true; }
  return g;
}
/* A decal is one whole cell of a 2x2 sheet, never a free crop: a crop out of
   the middle of a map has a hard edge where the window cuts it. */
let _cellN=0;
function cellGeo(w,h,cols,rows,seed){
  const g=new T.PlaneGeometry(w,h), a=g.attributes.uv;
  let sd=((seed===undefined||seed===0) ? (++_cellN)*2654435761 : seed*9781)&0x7fffffff;
  const r=()=>{ sd=(sd*1103515245+12345)&0x7fffffff; return sd/0x7fffffff; };
  const ci=Math.min(cols-1, Math.floor(r()*cols)), ri=Math.min(rows-1, Math.floor(r()*rows));
  const su=1/cols, sv=1/rows, ins=0.004, flip=r()<0.5;
  for(let i=0;i<a.count;i++){
    let u=a.getX(i); if(flip) u=1-u;
    a.setXY(i, (ci+ins)*su+u*su*(1-ins*2), (ri+ins)*sv+a.getY(i)*sv*(1-ins*2));
  }
  a.needsUpdate=true;
  return g;
}
function streakGeo(w,h,seed){ return cellGeo(w,h,2,2,seed); }
function puddleGeo(rx, rz, seed){
  const N=30, g=new T.CircleGeometry(1, N), p=g.attributes.position;
  const ph=[1,2,3].map(k=>(((Math.sin((seed||1)*12.9898+k*78.233)*43758.5)%1+1)%1)*6.283);
  for(let i=1;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), t=Math.atan2(y,x);
    const k=1+0.20*Math.sin(2*t+ph[0])+0.11*Math.sin(3*t+ph[1])+0.06*Math.sin(5*t+ph[2]);
    p.setXY(i, x*k*rx, y*k*rz);
  }
  g.rotateX(-Math.PI/2);
  return g;
}
// a disc lying flat in xz with world-scaled UVs (picnic pads, manhole lids)
function discGeo(r, seg, uvScale){
  const g=new T.CircleGeometry(r, seg||28), a=g.attributes.uv, p=g.attributes.position;
  for(let i=0;i<a.count;i++) a.setXY(i, p.getX(i)*(uvScale||0.5), p.getY(i)*(uvScale||0.5));
  a.needsUpdate=true;
  g.rotateX(-Math.PI/2);
  return g;
}

/* --- polylines --------------------------------------------------------
   Ramps, the service drive, the paths across the lawn: anything that
   curves is a centre line, smoothed, and a ribbon laid along it.        */
// Catmull-Rom through the control points, resampled every `step` metres;
// carries y if the points have it
/* chord: tangents scaled by the neighbouring chords, so a short leg next to
   a long one does not overshoot and double back (uniform Catmull-Rom does:
   six metres then a hundred and ten, and the curve starts out backwards) */
function smoothPath(pts, step, chord){
  const out=[], P=pts;
  const at=(i)=>P[Math.max(0, Math.min(P.length-1, i))];
  const len=(a,b)=>Math.hypot(b.x-a.x, b.z-a.z);
  for(let i=0;i<P.length-1;i++){
    const p0=at(i-1), p1=at(i), p2=at(i+1), p3=at(i+2);
    const L=Math.hypot(p2.x-p1.x, p2.z-p1.z), n=Math.max(1, Math.ceil(L/(step||2)));
    const k1=chord ? L/Math.max(1e-6, len(p0,p1)+L) : 0.5, k2=chord ? L/Math.max(1e-6, L+len(p2,p3)) : 0.5;
    for(let k=0;k<n;k++){
      const t=k/n, t2=t*t, t3=t2*t;
      const he=(a,b,c,d,f)=>(2*t3-3*t2+1)*b+(t3-2*t2+t)*(c-a)*k1+(-2*t3+3*t2)*c+(t3-t2)*(d-b)*k2;
      out.push({x:he(p0.x,p1.x,p2.x,p3.x), z:he(p0.z,p1.z,p2.z,p3.z),
                y:he(p0.y||0,p1.y||0,p2.y||0,p3.y||0)});
    }
  }
  const e=P[P.length-1]; out.push({x:e.x, z:e.z, y:e.y||0});
  let s=0; out[0].s=0;
  for(let i=1;i<out.length;i++){ s+=Math.hypot(out[i].x-out[i-1].x, out[i].z-out[i-1].z); out[i].s=s; }
  return out;
}
// unit left-hand normal of the path at i (x right, z south: left of travel)
function pathSide(P,i){
  const a=P[Math.max(0,i-1)], b=P[Math.min(P.length-1,i+1)];
  const dx=b.x-a.x, dz=b.z-a.z, L=Math.hypot(dx,dz)||1;
  return {x:dz/L, z:-dx/L};
}
// a flat strip along a path, from offset o0 to o1 across it (left positive),
// at the path's own y plus yOff; u across, v along, both in metres*uv
// (a point may carry yf(x, z), the height of the surface under it at each of its two edges, where it is flat across:
//  08's ramps where they keep to the road's grade, which crosses them on the slant)
function ribbonY(p, x, z){ return p.yf ? p.yf(x, z) : (p.y||0); }
function ribbonGeo(P, o0, o1, yOff, uv){
  const pos=[], uvs=[], idx=[], s=uv||0.35;
  for(let i=0;i<P.length;i++){
    const n=pathSide(P,i), p=P[i], xa=p.x+n.x*o0, za=p.z+n.z*o0, xb=p.x+n.x*o1, zb=p.z+n.z*o1;
    pos.push(xa, ribbonY(p, xa, za)+yOff, za,  xb, ribbonY(p, xb, zb)+yOff, zb);
    uvs.push(o0*s, p.s*s,  o1*s, p.s*s);
    if(i){ const a=(i-1)*2, b=a+1, c=a+2, d=a+3;
      // both windings tested against +y: whichever faces up is kept
      idx.push(a,c,b, b,c,d); }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos,3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uvs,2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // make sure it faces up whichever way the offsets ran
  const nr=g.attributes.normal;
  if(nr.count && nr.getY(0)<0){
    const ix=g.index.array;
    for(let k=0;k<ix.length;k+=3){ const t=ix[k+1]; ix[k+1]=ix[k+2]; ix[k+2]=t; }
    g.computeVertexNormals();
  }
  return g;
}
// dashes along a path: [start, length] pairs every `period` metres
function dashesAlong(P, off, w, dash, period, cb){
  const total=P[P.length-1].s;
  for(let s=period*0.5; s+dash<total; s+=period){
    const seg=[]; for(const q of P) if(q.s>=s && q.s<=s+dash) seg.push(q);
    if(seg.length<2) continue;
    cb(seg);
  }
}
function pathAt(P, s){                      // position and heading at distance s
  if(s<=0) s=0;
  let i=1; while(i<P.length-1 && P[i].s<s) i++;
  const a=P[i-1], b=P[i], L=(b.s-a.s)||1, t=clamp((s-a.s)/L,0,1);
  return {x:lerp(a.x,b.x,t), z:lerp(a.z,b.z,t), y:lerp(a.y||0,b.y||0,t),
          hx:(b.x-a.x)/L, hz:(b.z-a.z)/L};
}
function distToPath(P, x, z){
  let best=1e9, bi=0, bt=0;
  for(let i=1;i<P.length;i++){
    const a=P[i-1], b=P[i];
    const ex=b.x-a.x, ez=b.z-a.z, L2=ex*ex+ez*ez;
    const t=L2>0 ? clamp(((x-a.x)*ex+(z-a.z)*ez)/L2,0,1) : 0;
    const d=Math.hypot(x-(a.x+ex*t), z-(a.z+ez*t));
    if(d<best){ best=d; bi=i; bt=t; }
  }
  const a=P[bi-1]||P[0], b=P[bi]||P[0];
  // (over: how far the point lies along the path's line past either end, 0 alongside it)
  let over=0;
  if(P.length>1 && ((bi===1 && bt===0) || (bi===P.length-1 && bt===1))){ const e0=bt===0, p=e0 ? P[0] : P[P.length-1], q=e0 ? P[1] : P[P.length-2];
    const ex=p.x-q.x, ez=p.z-q.z, L=Math.hypot(ex, ez); if(L>0) over=Math.max(0, ((x-p.x)*ex+(z-p.z)*ez)/L); }
  return {d:best, y:lerp(a.y||0,b.y||0,bt), s:lerp(a.s||0,b.s||0,bt), x:lerp(a.x,b.x,bt), z:lerp(a.z,b.z,bt), over:over};
}

/* --- faces built by hand: roofs, gables, anything that is not a box ----
   A quad is four corners in order; its normal is worked out from them and
   then checked against a point known to be INSIDE the solid, so it always
   faces out whichever way the corners were listed. UVs are planar in the
   face's own plane, in metres. */
class FaceGeo{
  constructor(){ this.P=[]; this.N=[]; this.U=[]; }
  _push(p,n,u){ this.P.push(p.x,p.y,p.z); this.N.push(n.x,n.y,n.z); this.U.push(u[0],u[1]); }
  poly(pts, inside, uv, uaxis){
    const a=pts[0], b=pts[1], c=pts[2];
    const n=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)).normalize();
    let P=pts;
    if(inside){
      const ctr=new T.Vector3(); for(const q of pts) ctr.add(q); ctr.multiplyScalar(1/pts.length);
      if(n.dot(ctr.sub(inside))<0){ n.negate(); P=pts.slice().reverse(); }
    }
    const ua=(uaxis ? uaxis.clone() : new T.Vector3().subVectors(P[1],P[0])).normalize();
    // keep u horizontal where the face allows it, so bricks and siding run level
    if(!uaxis && Math.abs(n.y)<0.98){ ua.set(-n.z,0,n.x).normalize(); }
    const va=new T.Vector3().crossVectors(n,ua).normalize();
    const s=uv||0.35;
    const u0=P[0];
    const uvOf=(p)=>[ (p.x-u0.x)*ua.x*s+(p.y-u0.y)*ua.y*s+(p.z-u0.z)*ua.z*s,
                      (p.x-u0.x)*va.x*s+(p.y-u0.y)*va.y*s+(p.z-u0.z)*va.z*s ];
    for(let i=1;i<P.length-1;i++){
      this._push(P[0],n,uvOf(P[0])); this._push(P[i],n,uvOf(P[i])); this._push(P[i+1],n,uvOf(P[i+1]));
    }
    return this;
  }
  // a slab under a quad (or triangle) of top corners, `t` thick
  slab(top, t, uv){
    const a=top[0], b=top[1], c=top[2];
    const n=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)).normalize();
    if(n.y<0) n.negate();
    const bot=top.map(p=>p.clone().addScaledVector(n,-t));
    const ctr=new T.Vector3(); for(const q of top) ctr.add(q); ctr.multiplyScalar(1/top.length);
    ctr.addScaledVector(n,-t/2);
    this.poly(top, ctr, uv);
    this.poly(bot, ctr, uv);
    for(let i=0;i<top.length;i++){
      const j=(i+1)%top.length;
      this.poly([top[i], top[j], bot[j], bot[i]], ctr, uv);
    }
    return this;
  }
  geo(){
    const g=new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.P,3));
    g.setAttribute("normal",   new T.Float32BufferAttribute(this.N,3));
    g.setAttribute("uv",       new T.Float32BufferAttribute(this.U,2));
    return g;
  }
}
// an extruded 2-D outline: pts in a vertical plane (x along, y up), depth
// along +z, UVs in metres. A gable end is one of these.
function prismGeo(pts, depth, uv){
  const sh=new T.Shape(); sh.moveTo(pts[0][0], pts[0][1]);
  for(let i=1;i<pts.length;i++) sh.lineTo(pts[i][0], pts[i][1]);
  const g=new T.ExtrudeGeometry(sh, {depth:depth, bevelEnabled:false});
  const a=g.attributes.uv, s=uv||0.35;
  for(let i=0;i<a.count;i++) a.setXY(i, a.getX(i)*s, a.getY(i)*s);
  a.needsUpdate=true;
  g.translate(0,0,-depth/2);
  return g;
}

/* --- geometry merging: position + normal + uv + vertex colour ---------- */
/* mergeEntries(entries, bevelUV): with bevelUV (detailMesh's pieces, whose materials draw no texture), the uv channel
   carries each box face's own size and place on it instead: x = the face's width in cm + how far across it (0..0.999),
   y the same for its height; anything that is not a plain box gets -1, -1. surfaceGrain's shader reads it to light a
   thin rim along every edge of every box, as a rounded edge catches the light, at no cost in vertices. */
const _bvS=new T.Vector3();
function mergeEntries(entries, bevelUV){
  let vtot=0, itot=0;
  for(const e of entries){
    const p=e.geo.attributes.position;
    vtot+=p.count; itot += e.geo.index ? e.geo.index.count : p.count;
    if(e.ctSplit){ vtot+=8; itot+=24; }
  }
  const P=new Float32Array(vtot*3), N=new Float32Array(vtot*3),
        U=new Float32Array(vtot*2), C=new Float32Array(vtot*3);
  const IDX = vtot>65535 ? new Uint32Array(itot) : new Uint16Array(itot);
  const v=new T.Vector3(), n=new T.Vector3(), nm=new T.Matrix3();
  const white=new T.Color(0xffffff);
  let vo=0, io=0;
  for(const e of entries){
    const g=e.geo, pos=g.attributes.position, nor=g.attributes.normal, uv=g.attributes.uv;
    const col=e.color||white, vc=g.attributes.color;
    nm.getNormalMatrix(e.matrix);
    let bx=null; if(bevelUV && g.type==="BoxGeometry" && pos.count===24 && uv){ const p=g.parameters; _bvS.setFromMatrixScale(e.matrix); bx=[p.width*_bvS.x, p.height*_bvS.y, p.depth*_bvS.z]; }
    for(let i=0;i<pos.count;i++){
      v.set(pos.getX(i),pos.getY(i),pos.getZ(i)).applyMatrix4(e.matrix);
      P[(vo+i)*3]=v.x; P[(vo+i)*3+1]=v.y; P[(vo+i)*3+2]=v.z;
      if(nor){ n.set(nor.getX(i),nor.getY(i),nor.getZ(i)).applyMatrix3(nm).normalize(); }
      else n.set(0,1,0);
      N[(vo+i)*3]=n.x; N[(vo+i)*3+1]=n.y; N[(vo+i)*3+2]=n.z;
      if(bevelUV){ if(bx){ const f=(i/4)|0, fw=f<2 ? bx[2] : bx[0], fh=f<2 ? bx[1] : f<4 ? bx[2] : bx[1];
          U[(vo+i)*2]=Math.max(1, Math.round(fw*100))+clamp(uv.getX(i), 0, 1)*0.999; U[(vo+i)*2+1]=Math.max(1, Math.round(fh*100))+clamp(uv.getY(i), 0, 1)*0.999; }
        else { U[(vo+i)*2]=-1; U[(vo+i)*2+1]=-1; } }
      else if(uv){ U[(vo+i)*2]=uv.getX(i); U[(vo+i)*2+1]=uv.getY(i); }
      if(vc){ C[(vo+i)*3]=vc.getX(i)*col.r; C[(vo+i)*3+1]=vc.getY(i)*col.g; C[(vo+i)*3+2]=vc.getZ(i)*col.b; }
      else  { C[(vo+i)*3]=col.r; C[(vo+i)*3+1]=col.g; C[(vo+i)*3+2]=col.b; }
      if(typeof e.contact==="number"){ const k=CONTACT_K+(1-CONTACT_K)*smoothstep(0, CONTACT_H, v.y-e.contact), o=(vo+i)*3; C[o]*=k; C[o+1]*=k; C[o+2]*=k; }
      if(e.upCap && n.y>0.35){ const o=(vo+i)*3, mx=Math.max(C[o], C[o+1], C[o+2]), mn=Math.min(C[o], C[o+1], C[o+2]);
        if(mx>e.upCap && mx-mn<0.16){ const k=1+((e.upCap+(mx-e.upCap)/3)/mx-1)*smoothstep(0.35, 0.8, n.y); C[o]*=k; C[o+1]*=k; C[o+2]*=k; } }
    }
    if(e.ctSplit){ io=_ctSplitFaces(g, vo, io, P, N, U, C, IDX, e.contact+CONTACT_H); vo+=pos.count+8; continue; }
    if(g.index){ for(let k=0;k<g.index.count;k++) IDX[io++]=vo+g.index.getX(k); }
    else       { for(let k=0;k<pos.count;k++)    IDX[io++]=vo+k; }
    vo+=pos.count;
  }
  const bg=new T.BufferGeometry();
  bg.setAttribute("position", new T.BufferAttribute(P,3));
  bg.setAttribute("normal",   new T.BufferAttribute(N,3));
  bg.setAttribute("uv",       new T.BufferAttribute(U,2));
  bg.setAttribute("color",    new T.BufferAttribute(C,3));
  bg.setIndex(new T.BufferAttribute(IDX,1));
  bg.computeBoundingSphere();
  return bg;
}

/* --- named merge buckets ---------------------------------------------
   Everything static is pushed into a bucket keyed by material; at the end
   each bucket bakes down to one mesh — per region, here, because this
   world is a kilometre across and one mesh per material would never be
   frustum-culled. A bucket is split into 96 m tiles at bake time. */
const BUCKETS = new Map();
const NO_SHADOW_IN = new Set([]);
function bucketOf(name, makeMat){
  let b=BUCKETS.get(name);
  if(!b){ b={entries:[], makeMat:makeMat, mat:null}; BUCKETS.set(name,b); }
  if(makeMat && !b.makeMat) b.makeMat=makeMat;
  return b;
}
const _q=new T.Quaternion(), _s=new T.Vector3(1,1,1), _e=new T.Euler();
// Euler order YXZ so a local tilt (rx) is applied *before* the turn (ry)
function push(name, geo, x,y,z, ry, color, rx, rz){
  if(typeof ry==="string"){ color=ry; ry=0; }
  _e.set(rx||0, ry||0, rz||0, "YXZ");
  _q.setFromEuler(_e);
  const m=new T.Matrix4().compose(new T.Vector3(x,y,z), _q, _s);
  bucketOf(name).entries.push({geo:geo, matrix:m, color:color?new T.Color(color):null});
}
// (round 67: tag what fn adds to each list (an ME list, or a bucket's entries) with what holds it, for tools/grounded.js:
//  "held:case", "held:door", "held:shelf", "held:tank". A tag says what the tool cannot see: glass it does not stand on)
function gndTag(tag, lists, fn){ const L=Array.isArray(lists) && (Array.isArray(lists[0]) || (lists[0] && Array.isArray(lists[0].entries))) ? lists : [lists];
  const A=L.map(l=>Array.isArray(l) ? l : l.entries), n=A.map(a=>a.length); fn(); A.forEach((a, k)=>{ for(let i=n[k];i<a.length;i++) a[i].gnd=tag; }); }
function bx(name, w,h,d, x,y,z, uvScale, ry, color){
  push(name, boxGeo(w,h,d,uvScale===undefined?0.35:uvScale), x,y,z, ry||0, color);
}
// enough sides that a round thing reads round at the size it is: thin ones few, a post or a tank many
function roundSegs(r, seg){ return Math.max(seg||0, r>=0.3?32 : r>=0.12?24 : r>=0.05?16 : r>=0.025?10 : 0) || 8; }
function cyl(name, rt,rb,h,seg, x,y,z, color, rx,ry,rz){
  push(name, new T.CylinderGeometry(rt,rb,h,roundSegs(Math.max(rt,rb), seg||14)), x,y,z, ry||0, color, rx||0, rz||0);
}
// a cylinder from one point to another (posts, pipes, rails, branches)
const _UPV=new T.Vector3(0,1,0);
function tube(name, a, b, r, seg, color, r2){
  const d=new T.Vector3().subVectors(b,a), L=d.length();
  if(L<1e-4) return;
  const q=new T.Quaternion().setFromUnitVectors(_UPV, d.clone().normalize());
  const m=new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, _s);
  bucketOf(name).entries.push({geo:new T.CylinderGeometry(r2===undefined?r:r2, r, L, roundSegs(Math.max(r, r2||0), seg||8)),
    matrix:m, color:color?new T.Color(color):null});
}
/* WHAT IS ALLOWED TO CAST A SHADOW. Anything flat shadows itself (a plane in
   the depth map sits exactly on the surface it shades), and anything
   transparent prints a solid shadow. Entries thinner than FLAT_T go into a
   second mesh that receives but does not cast. */
const FLAT_T=0.012;
const noCast=m=> !!(m.transparent || m.blending===T.AdditiveBlending || m.depthWrite===false);
function isFlat(geo){
  if(!geo.boundingBox) geo.computeBoundingBox();
  const b=geo.boundingBox;
  return Math.min(b.max.x-b.min.x, b.max.y-b.min.y, b.max.z-b.min.z) < FLAT_T;
}
function shadeGeo(rt, rb, h, seg){ return new T.CylinderGeometry(rt, rb, h, seg||14, 1, true); }
function domeGeo(r, drop, seg){
  const g=new T.SphereGeometry(r, seg||18, 7, 0, Math.PI*2, Math.PI/2, Math.PI/2);
  g.scale(1, drop/r, 1);
  return g;
}
const BAKE_TILE=96, BAKE_SUPER=4;
// (every pane of glass in a baked mesh, where its vertices start: 21 breaks one by moving them)
function _bakeGlass(name, ents, mesh, vo){
  if(name!=="glass" && name!=="tint") return;
  for(const e of ents){ const n=e.geo.attributes.position.count, P=_paneOf(e); if(P){ P.mesh=mesh; P.v0=vo; P.nv=n; GLASS_PANES.push(P); } vo+=n; } }
/* NO TWO FACES IN ONE PLANE. Boxes that overlap and share a face plane —
   a wall's end and the next wall's face at a corner, a door post against the
   end of the wall it lines, a mullion on its sill, trim on trim — z-fight,
   worst along edges. Walls and slabs are butted where they meet (09); every
   thinner box — trim, frames, glass, mullions, fittings — is grown by 1 to
   3.5 mm before it is merged, so it always sits proud of any wall face it
   shares a plane with, and a step of an eighth of a millimetre by entry
   keeps two equal pieces from tying. */
function _inflateBox(e, i){
  const P=e.geo.parameters;
  if(!P || P.width===undefined || P.depth===undefined) return;
  const m=e.matrix.elements, sx=Math.hypot(m[0],m[1],m[2]), sy=Math.hypot(m[4],m[5],m[6]), sz=Math.hypot(m[8],m[9],m[10]);
  const w=P.width*sx, h=P.height*sy, d=P.depth*sz, lo=Math.min(w,h,d);
  if(lo<=0) return;
  if(lo>=0.195) return;                    // walls and slabs: their joints are butted, not grown
  let eps=0.0012+0.0022*(1-smoothstep(0.02,0.20,lo));
  eps=Math.min(eps, lo*0.15)+((i*2654435761>>>0)%16)*0.00012;
  e.matrix=e.matrix.clone().multiply(new T.Matrix4().makeScale((w+2*eps)/w, (h+2*eps)/h, (d+2*eps)/d));
}
/* Every pane of glass baked (the "glass" and "tint" buckets): where it is, which way it faces, how big, and which run of
   vertices in which merged mesh it is, so a pane can be broken on its own (21's zombie mode shoots them). A pane is an
   entry thin one way and at least twelve centimetres the other two. */
const GLASS_PANES=[];
function _paneOf(e){
  const g=e.geo; if(!g.boundingBox) g.computeBoundingBox(); const bb=g.boundingBox, el=e.matrix.elements;
  const ax=[[el[0],el[1],el[2]],[el[4],el[5],el[6]],[el[8],el[9],el[10]]], len=ax.map(a=>Math.hypot(a[0],a[1],a[2]));
  const W=[(bb.max.x-bb.min.x)*len[0], (bb.max.y-bb.min.y)*len[1], (bb.max.z-bb.min.z)*len[2]];
  let k=0; for(let i=1;i<3;i++) if(W[i]<W[k]) k=i;
  const o=[0,1,2].filter(i=>i!==k);
  if(W[k]>0.08 || W[o[0]]<0.12 || W[o[1]]<0.12) return null;
  const v3=(a, l)=>new T.Vector3(a[0]/l, a[1]/l, a[2]/l);
  return {c:new T.Vector3((bb.min.x+bb.max.x)/2, (bb.min.y+bb.max.y)/2, (bb.min.z+bb.max.z)/2).applyMatrix4(e.matrix),
          n:v3(ax[k], len[k]), u:v3(ax[o[0]], len[o[0]]), v:v3(ax[o[1]], len[o[1]]), hu:W[o[0]]/2, hv:W[o[1]]/2, hp:3, broke:false, cracks:[]};
}
function bakeBuckets(scene){
  const out=[], _c=new T.Vector3();
  let _ei=0;
  for(const [name,b] of BUCKETS){
    if(!b.entries.length) continue;
    for(const e of b.entries) _inflateBox(e, _ei++);
    const m=b.makeMat ? b.makeMat() : mat(0xffffff);
    m.vertexColors=true; b.mat=m;
    // tile by where each entry sits, so a bucket that spans the site is
    // a handful of meshes the camera can cull, not one it never can
    const tiles=new Map();
    for(const e of b.entries){
      // (by the middle of what it is, not where its matrix stands: paving laid in world coordinates, sdPaveGeo's, has
      //  its matrix at the origin, and every drive and lot in the world was one tile there, drawn from everywhere)
      if(!e.geo.boundingBox) e.geo.computeBoundingBox();
      e.geo.boundingBox.getCenter(_c).applyMatrix4(e.matrix);
      const k=Math.floor(_c.x/BAKE_TILE)+":"+Math.floor(_c.z/BAKE_TILE);
      let t=tiles.get(k); if(!t){ t={solid:[], flat:[]}; tiles.set(k,t); }
      if(noCast(m) || isFlat(e.geo)) t.flat.push(e); else t.solid.push(e);
    }
    /* (round 67: a far tile is not drawn as its own. The tiles of a bucket that lie in one square of BAKE_SUPER a side
        are merged into one buffer, the tiles' meshes each draw their own run of it, and one more mesh draws the whole
        run: 18c's cullBaked shows that one in place of them once all of them are far off and all within the draw
        distance, so the same triangles from the same buffer are one draw, not up to sixteen. Seen from the fun park,
        tiles four hundred metres and more away were three hundred and sixty draws. The back woods' tiles (x past 192,
        14d's updateDeep) are never put in with the others) */
    const supers=new Map();
    for(const [k,t] of tiles){ const [ix, iz]=k.split(":").map(Number), sk=Math.floor(ix/BAKE_SUPER)+":"+Math.floor(iz/BAKE_SUPER)+":"+(ix>=2 ? 1 : 0);
      let S=supers.get(sk); if(!S) supers.set(sk, S=[]); S.push([k, t, ix, iz]); }
    for(const S of supers.values()) for(const [which, cast] of [["solid",true],["flat",false]]){
      const parts=S.filter(q=>q[1][which].length);
      if(!parts.length) continue;
      const all=[], runs=[]; for(const [k, t] of parts){ runs.push([k, all.length, t[which].length]); for(const e of t[which]) all.push(e); }
      // one tile can still outgrow a 16-bit index; mergeEntries copes
      const geo=mergeEntries(all), ix0=geo.index, P=geo.attributes.position;
      const mk=(g, k)=>{ const mesh=new T.Mesh(g, m); mesh.castShadow=cast; mesh.receiveShadow = !NO_SHADOW_IN.has(name);
        mesh.name="bucket:"+name+":"+k+(cast?"":":flat"); mesh.matrixAutoUpdate=false; scene.add(mesh); out.push(mesh); return mesh; };
      if(parts.length===1){ const mesh=mk(geo, parts[0][0]); _bakeGlass(name, all, mesh, 0); continue; }
      // the index of each entry's first triangle, and of each entry's first vertex, in the merged buffers
      const iAt=[0], vAt=[0]; for(const e of all){ iAt.push(iAt[iAt.length-1]+(e.geo.index ? e.geo.index.count : e.geo.attributes.position.count)); vAt.push(vAt[vAt.length-1]+e.geo.attributes.position.count); }
      const fines=[];
      for(const [k, e0, n] of runs){
        const g=new T.BufferGeometry(); for(const a in geo.attributes) g.setAttribute(a, geo.attributes[a]); g.setIndex(ix0);
        g.setDrawRange(iAt[e0], iAt[e0+n]-iAt[e0]);
        const bb=new T.Box3(); for(let v=vAt[e0]; v<vAt[e0+n]; v++) bb.expandByPoint(_c.fromBufferAttribute(P, v));
        g.boundingBox=bb; g.boundingSphere=bb.getBoundingSphere(new T.Sphere());
        const mesh=mk(g, k); _bakeGlass(name, all.slice(e0, e0+n), mesh, vAt[e0]); fines.push(mesh); }
      const sup=mk(geo, parts.reduce((a, q)=>q[2]<a[0] || (q[2]===a[0] && q[3]<a[1]) ? [q[2], q[3]] : a, [1e9, 1e9]).join(":"));
      sup.visible=false; sup.userData.bakeSuper=true; sup.userData.fines=fines; for(const f of fines) f.userData.sup=sup;
    }
    // ?zdebug keeps the entries, named, for tools that hunt coplanar faces
    if(typeof location!=="undefined" && /zdebug/.test(location.search))
      (window.ZDBG=window.ZDBG||[]).push(...b.entries.map(e=>({bucket:name, geo:e.geo, matrix:e.matrix, color:e.color, gnd:e.gnd, src:e._src})));
    b.entries.length=0;
  }
  return out;
}

/* --- paving as one piece -----------------------------------------------
   A drive, a walk or a pad made of several shapes (a ring of drive, the mouths to the road, an apron, a walk) is
   laid as ONE surface: each shape a signed distance (negative inside; SD_* below), joined with a smooth union of
   radius r, so wherever two meet there is a fillet and never a notch or a sliver of grass between them. The union
   is filled cell by cell (marching squares, `cell` metres) into a flat mesh in world x/z at y 0, its uvs in world
   metres over `uvm`, so a texture's joints run on unbroken across every piece. */
const SD_box=(cx, cz, hx, hz)=>(x, z)=>{ const qx=Math.abs(x-cx)-hx, qz=Math.abs(z-cz)-hz; return Math.hypot(Math.max(qx,0), Math.max(qz,0))+Math.min(Math.max(qx,qz),0); };
const SD_rect=(x0, x1, z0, z1)=>SD_box((x0+x1)/2, (z0+z1)/2, Math.abs(x1-x0)/2, Math.abs(z1-z0)/2);
const SD_ellipse=(cx, cz, a, b)=>(x, z)=>{ const px=x-cx, pz=z-cz, k0=Math.hypot(px/a, pz/b), k1=Math.hypot(px/(a*a), pz/(b*b)); return k1>1e-9 ? k0*(k0-1)/k1 : -Math.min(a,b); };
const SD_ring=(cx, cz, a0, b0, a1, b1)=>{ const o=SD_ellipse(cx, cz, a0, b0), i=SD_ellipse(cx, cz, a1, b1); return (x, z)=>Math.max(o(x, z), -i(x, z)); };
function sdUnion(list, r){ return (x, z)=>{ let d=list[0](x, z);
  for(let k=1;k<list.length;k++){ const e=list[k](x, z), h=Math.max(r-Math.abs(d-e), 0)/r; d=Math.min(d, e)-h*h*r*0.25; } return d; }; }
function sdPaveGeo(sd, x0, x1, z0, z1, cell, uvm){
  cell=cell||0.2; uvm=uvm||3; const nx=Math.ceil((x1-x0)/cell), nz=Math.ceil((z1-z0)/cell), V=new Float32Array((nx+1)*(nz+1));
  for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++) V[j*(nx+1)+i]=sd(x0+i*cell, z0+j*cell);
  const pos=[], uv=[], tri=(a,b,c)=>{ for(const p of [a,c,b]){ pos.push(p[0], 0, p[1]); uv.push(p[0]/uvm, -p[1]/uvm); } };
  for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){
    const C=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[x0+a*cell, z0+b*cell, V[b*(nx+1)+a]]);
    if(C.every(c=>c[2]>=0)) continue;
    const poly=[];
    for(let k=0;k<4;k++){ const a=C[k], b=C[(k+1)%4]; if(a[2]<0) poly.push([a[0], a[1]]);
      if((a[2]<0)!==(b[2]<0)){ const t=a[2]/(a[2]-b[2]); poly.push([a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t]); } }
    for(let k=1;k+1<poly.length;k++) tri(poly[0], poly[k], poly[k+1]); }
  const g=new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setAttribute("normal", new T.Float32BufferAttribute(new Float32Array(pos.length).map((_, i)=>i%3===1 ? 1 : 0), 3));
  return g;
}

/* --- hand-merged detail --------------------------------------------------
   The fittings, furniture and odds and ends each place merges by hand (its `ME`) are cut into 64 m tiles the way the
   buckets are, so the camera can cull what is behind it, and a tile further off than the draw distance's `detail`
   is not drawn (18c's cullBaked). Merged whole, a place's detail was one mesh as wide as the place, drawn from a
   mile off. Returns the meshes. */
const DETAIL=[];
/* --- the grain on hand-built things ----------------------------------------
   A place's own pieces (detailMesh, below) are painted in flat colours. surfaceGrain gives their material a grain in
   world space, the same on every face whichever way it is turned: a fine speckle, a middle mottle and a broad
   unevenness, and a lighter rim along every box's edges (mergeEntries' bevelUV), each a few per cent of the colour, so painted wood, metal and plastic read as made of something rather
   than as flat colour. Each scale fades out once a pixel covers more than a few of its cells (fwidth), so nothing finer
   than a pixel is drawn and nothing crawls; and with SURFACE DETAIL off (FX_U, 03) it is not worked out at all. One
   shader text for every material it is put on, so they share their programs. */
const _GRAIN_VS=["varying vec3 vGW; varying vec2 vBv;", "vGW=(modelMatrix*vec4(transformed, 1.0)).xyz; vBv=uv;"];
const _GRAIN_FS=`varying vec3 vGW; varying vec2 vBv; uniform float uFx;
float gH(vec3 p){ p=mod(p, 289.0); p=fract(p*0.3183099+0.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }      // (the cell wrapped first: a kilometre out, a float has too little left for the hash)
float gN(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(gH(i), gH(i+vec3(1.0,0.0,0.0)), f.x), mix(gH(i+vec3(0.0,1.0,0.0)), gH(i+vec3(1.0,1.0,0.0)), f.x), f.y),
             mix(mix(gH(i+vec3(0.0,0.0,1.0)), gH(i+vec3(1.0,0.0,1.0)), f.x), mix(gH(i+vec3(0.0,1.0,1.0)), gH(i+vec3(1.0,1.0,1.0)), f.x), f.y), f.z); }`;
function _grainOBC(sh){
  sh.uniforms.uFx=(typeof FX_U!=="undefined") ? FX_U : {value:1};
  sh.vertexShader=sh.vertexShader.replace("#include <common>", "#include <common>\n"+_GRAIN_VS[0]).replace("#include <project_vertex>", "#include <project_vertex>\n"+_GRAIN_VS[1]);
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>", "#include <common>\n"+_GRAIN_FS).replace("#include <color_fragment>", `#include <color_fragment>
  if(uFx>0.5){ vec3 dw=fwidth(vGW); float w=max(dw.x, max(dw.y, dw.z));
    float g=(gN(vGW*26.0)-0.5)*0.11*(1.0-smoothstep(0.012, 0.035, w))+(gN(vGW*5.0)-0.5)*0.09*(1.0-smoothstep(0.07, 0.2, w))+(gN(vGW*0.8)-0.5)*0.07;
    // a box's edges catch the light as a rounded edge does: a rim a centimetre or so wide, lighter, fading out once it is under a pixel
    if(vBv.x>=1.0 && vBv.y>=1.0){ float Wm=floor(vBv.x)*0.01, Hm=floor(vBv.y)*0.01, u=fract(vBv.x)/0.999, v=fract(vBv.y)/0.999;
      float d=min(min(u, 1.0-u)*Wm, min(v, 1.0-v)*Hm), r=min(0.013, 0.22*min(Wm, Hm));
      float rim=(1.0-smoothstep(r*0.15, r, d))*(1.0-smoothstep(r*0.5, r*1.6, w));
      g+=0.15*rim; }
    diffuseColor.rgb*=1.0+g; }`); }
function surfaceGrain(mat){ if(!mat || mat.map || mat.userData.grain || !mat.isMeshStandardMaterial) return mat;
  mat.userData.grain=true; mat.onBeforeCompile=_grainOBC; mat.customProgramCacheKey=()=>"grain";
  mat.extensions=Object.assign(mat.extensions||{}, {derivatives:true}); return mat; }
// never plain white (CLAUDE.md, round 38): a pale, nearly grey colour on a lit, untextured, unlit-by-itself detail
// mesh is brought down to about #d8 in its brightest channel, its cast kept. Glowing and textured materials are left alone
const WHITE_CAP=0.85;
function capWhite(c){ if(!c) return c; const C=c.isColor ? c : new T.Color(c), mx=Math.max(C.r, C.g, C.b), mn=Math.min(C.r, C.g, C.b);
  if(mx<=WHITE_CAP || mx-mn>0.16) return c; return C.clone().multiplyScalar(WHITE_CAP/mx); }
/* (round 67: and a pale, nearly grey face turned up to the sky out of doors is held a little lower. The sun and the
    sky together put about 2.4 times a colour's own value on a face looking up at noon, so a pale neutral there came
    out white however it was painted: the overlook's gravel, the pool's loungers and coping, the pretzel works' steps.
    Only a near-neutral colour (its channels within 0.16, as capWhite) is touched, and softly: past UP_CAP it keeps a
    third of what it had over it, its cast kept, easing in as the face turns up from the side. A saturated colour (a
    kayak, a slide, an umbrella, paint) is left alone, and so are walls, and whatever stands in an indoor zone, under
    an addRoof or underground, judged at the middle of the piece's own geometry. An entry may set upCap itself: false
    to keep out, or its own knee) */
const UP_CAP=0.42, _upB=new T.Box3(), _upV=new T.Vector3();
/* CONTACT SHADE (round 67, P2-10). Indoors a piece of furniture stood on the floor under an even light, and nothing said
   where it met the floor. A detail entry wholly in an indoor zone whose foot is on the floor there (within 3 cm of what
   surfaceY gives under its middle), between 8 cm and 2.3 m tall and under 4 m across, has its colour darkened toward its
   foot, per vertex: CONTACT_K at the floor, easing to nothing CONTACT_H up (mergeEntries). It is baked into the vertex
   colour, so it costs nothing at run time; rugs, mats and anything on a table or a shelf are left alone. The shade is
   per vertex, so a piece over CONTACT_TALL (0.5 m) is shaded only if it is a plain box stood upright, its sides cut
   by a ring of vertices at CONTACT_H (_ctSplitFaces); a taller cylinder or rounded box is left alone, since its
   vertices are only at its ends or corners and the shade would run its whole height. */
const CONTACT_K=0.58, CONTACT_H=0.30, CONTACT_TALL=0.5, _ctB=new T.Box3(), _ctV=new T.Vector3();
function _contactOf(e){ const g=e.geo; if(!g || !g.attributes || !g.attributes.position) return;
  if(!g.boundingBox) g.computeBoundingBox(); _ctB.copy(g.boundingBox).applyMatrix4(e.matrix);
  const h=_ctB.max.y-_ctB.min.y, w=Math.max(_ctB.max.x-_ctB.min.x, _ctB.max.z-_ctB.min.z); if(h<0.08 || h>2.3 || w>4) return;
  const box=g.type==="BoxGeometry" && g.index && g.attributes.position.count===24, el=e.matrix.elements,
        up=el[5]/Math.hypot(el[4], el[5], el[6]);
  if(h>CONTACT_TALL && !(box && up>0.999)) return;
  _ctB.getCenter(_ctV); const y0=_ctB.min.y;
  if(typeof indoorsAt!=="function" || !indoorsAt(_ctV.x, _ctV.z, y0+0.05) || !indoorsAt(_ctV.x, _ctV.z, _ctB.max.y-0.01)) return;
  if(typeof surfaceY!=="function") return; const f=surfaceY(_ctV.x, _ctV.z, y0+0.04);
  if(Math.abs(f-y0)<0.03 || (y0<f && y0>f-0.06)){ e.contact=f; if(h>CONTACT_TALL) e.ctSplit=true; } }
/* A plain box has vertices only at its top and its foot, so a shade worked out per vertex would run the whole height of
   a tall one. A tall box stood upright (ctSplit) has each of its four sides cut by one ring of vertices CONTACT_H up:
   the shade runs from its foot to the ring and the rest of the side keeps its own colour. The ring takes the top's
   normal and colour, and its uv (the bevel's encoding: the face's size, then the place across it) is carried between
   the foot's and the top's, so the rim still runs only round the face's own edges. Eight vertices and eight triangles
   a box. Writes its 24 vertices' indices and the 8 more after them; returns the index count. */
function _ctSplitFaces(g, vo, io, P, N, U, C, IDX, yr){
  const ix=g.index, cp=(d, s)=>{ for(let k=0;k<3;k++){ P[d*3+k]=P[s*3+k]; N[d*3+k]=N[s*3+k]; C[d*3+k]=C[s*3+k]; } U[d*2]=U[s*2]; U[d*2+1]=U[s*2+1]; };
  let xo=vo+24;
  for(let f=0;f<6;f++){
    if(f===2 || f===3){ for(let k=0;k<6;k++) IDX[io++]=vo+ix.getX(f*6+k); continue; }
    const q=[0,1,2,3].map(k=>vo+f*4+k).sort((a, b)=>P[a*3+1]-P[b*3+1]), b0=q[0], b1=q[1];
    const tp=[q[2], q[3]], near=(b)=>{ const d=(t)=>(P[t*3]-P[b*3])**2+(P[t*3+2]-P[b*3+2])**2; return d(tp[0])<=d(tp[1]) ? tp[0] : tp[1]; };
    const t0=near(b0), t1=t0===tp[0] ? tp[1] : tp[0], m0=xo++, m1=xo++;
    for(const [m, b, t] of [[m0, b0, t0], [m1, b1, t1]]){
      const yb=P[b*3+1], yt=P[t*3+1], a=clamp((yr-yb)/Math.max(1e-6, yt-yb), 0, 1); cp(m, t);
      for(let k=0;k<3;k+=2) P[m*3+k]=P[b*3+k]+(P[t*3+k]-P[b*3+k])*a; P[m*3+1]=yb+(yt-yb)*a;
      U[m*2]=U[b*2]+(U[t*2]-U[b*2])*a; U[m*2+1]=U[b*2+1]+(U[t*2+1]-U[b*2+1])*a; }
    const ax=P[b1*3]-P[b0*3], az=P[b1*3+2]-P[b0*3+2], ay=P[b1*3+1]-P[b0*3+1], bx=P[m0*3]-P[b0*3], by=P[m0*3+1]-P[b0*3+1], bz=P[m0*3+2]-P[b0*3+2];
    const cx=ay*bz-az*by, cy=az*bx-ax*bz, cz=ax*by-ay*bx, fl=cx*N[b0*3]+cy*N[b0*3+1]+cz*N[b0*3+2] < 0;
    const tri=(a, b, c)=>{ if(fl){ IDX[io++]=a; IDX[io++]=c; IDX[io++]=b; } else { IDX[io++]=a; IDX[io++]=b; IDX[io++]=c; } };
    tri(b0, b1, m0); tri(b1, m1, m0); tri(m0, m1, t0); tri(m1, t1, t0);
  }
  return io; }
function _upOpen(e){ const g=e.geo; if(!g) return false; if(!g.boundingBox) g.computeBoundingBox();
  _upB.copy(g.boundingBox).applyMatrix4(e.matrix); _upB.getCenter(_upV); const x=_upV.x, y=_upV.y, z=_upV.z;
  if(typeof indoorsAt==="function" && indoorsAt(x, z, y)) return false;
  if(typeof buriedAt==="function" && buriedAt(x, z, y)) return false;
  if(typeof ROOF_EXTRA!=="undefined") for(const r of ROOF_EXTRA) if(x>r[0] && x<r[2] && z>r[1] && z<r[3] && y<r[4]) return false;
  return true; }
/* WIRES (round 67). A power line's wire is a tube a centimetre or two across: thinner than a pixel from twenty metres
   off, so drawn plainly it broke up into dashes and dots all down a street. Every thin long tube a place puts in its
   detail (a dark CylinderGeometry, brightest channel 0.3 or less, of radius 2 cm or less, at least thirty times as
   long as it is wide, more than 3 m over the ground and not in an indoor zone) is taken out of
   that place's mesh into WIRES instead, and buildWires (19, before the warm-up) makes them in tiles on one
   material, WIRE_MAT (256 m tiles since the review: 128 m put nine wire draws in the fun park's view): its vertex shader holds each tube at least WIRE_PX (1.2) of a pixel across, so that with no
   antialiasing it always covers a pixel's centre somewhere along its run, (pushing its sides out
   along their normals by what it lacks, from WIRE_U, a pixel's width a metre out, which 19 sets from the camera) and
   lets it be that much fainter (its alpha the share of that width the real wire fills), so far off a wire is a fine,
   faint, unbroken line, and close to it is the tube it was. Its shadow is not drawn (it was a thread). The tiles are
   in DETAIL, so the draw distance takes them as it took the place's own mesh. */
const WIRES=[], WIRE_U={value:0.0012}, WIRE_PX=1.2;
let _wiresBuilt=false;
function _isWire(e){ const g=e.geo; if(!g || g.type!=="CylinderGeometry") return false; const p=g.parameters;
  if(Math.abs(p.radiusTop-p.radiusBottom)>1e-6 || p.radiusTop>0.02) return false;
  // (dark only: a conductor or a cord. A pale rod, a rail, an antenna's whip or a flag halyard keeps its solid tube
  //  and its shadow)
  if(!e.color || Math.max(e.color.r, e.color.g, e.color.b)>0.3) return false;
  const m=e.matrix.elements, sx=Math.hypot(m[0],m[1],m[2]), sy=Math.hypot(m[4],m[5],m[6]);
  if(!(p.height*sy>=30*2*p.radiusTop*sx && Math.abs(sx-1)<1e-3)) return false;
  // (and up in the air out of doors: a handrail, a curtain rod or a towel bar is not a wire)
  const x=m[12], y=m[13], z=m[14];
  return y-Terrain.groundAt(x, z)>3 && !(typeof indoorsAt==="function" && indoorsAt(x, z, y)); }
const WIRE_MAT=new T.MeshStandardMaterial({vertexColors:true, roughness:0.6, metalness:0.2, transparent:true, depthWrite:false});
WIRE_MAT.onBeforeCompile=(sh)=>{ sh.uniforms.uWirePx=WIRE_U;
  sh.vertexShader=sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float aR;\nuniform float uWirePx;\nvarying float vWCov;")
    .replace("#include <begin_vertex>", `#include <begin_vertex>
  { float wd=-(modelViewMatrix*vec4(transformed, 1.0)).z, want=0.5*${WIRE_PX.toFixed(2)}*max(wd, 0.0)*uWirePx;
    transformed+=objectNormal*max(0.0, want-aR); vWCov=aR/max(aR, want); }`);
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vWCov;")
    .replace("#include <alphatest_fragment>", "diffuseColor.a*=vWCov;\n#include <alphatest_fragment>"); };
WIRE_MAT.customProgramCacheKey=()=>"wire";
function buildWires(){
  _wiresBuilt=true; const tiles=new Map(), _c=new T.Vector3();
  for(const e of WIRES){ _c.setFromMatrixPosition(e.matrix); const k=Math.floor(_c.x/256)+":"+Math.floor(_c.z/256);
    let L=tiles.get(k); if(!L) tiles.set(k, L=[]); L.push(e); }
  for(const [k, L] of tiles){ const g=mergeEntries(L), n=g.attributes.position.count, R=new Float32Array(n);
    let o=0; for(const e of L){ const c=e.geo.attributes.position.count, r=e.geo.parameters.radiusTop; R.fill(r, o, o+c); o+=c; }
    g.setAttribute("aR", new T.BufferAttribute(R, 1));
    const m=new T.Mesh(g, WIRE_MAT); m.castShadow=false; m.receiveShadow=true; m.name="wires:"+k; m.matrixAutoUpdate=false;
    scene.add(m); DETAIL.push(m); }
}
function detailMesh(ents, mat, name, cast){
  const tiles=new Map(), _c=new T.Vector3(), out=[];
  if(!_wiresBuilt && !mat.map && !mat.transparent && ents.some(_isWire)){
    const keep=[]; for(const e of ents){ if(_isWire(e)){ e.from=name; WIRES.push(e); } else keep.push(e); } ents=keep; }
  if(!mat.map && mat.toneMapped!==false && !(mat.emissive && mat.emissive.getHex()) && !mat.transparent)
    for(const e of ents){ if(e.color) e.color=capWhite(e.color);
      if(e.upCap===undefined && _upOpen(e)) e.upCap=UP_CAP;
      if(e.contact===undefined && !e.upCap) _contactOf(e); }
  if(typeof location!=="undefined" && /zdebug/.test(location.search))                 // (the checks see a place's own pieces too)
    (window.ZDBG=window.ZDBG||[]).push(...ents.map(e=>({bucket:"detail:"+(name||"detail"), geo:e.geo, matrix:e.matrix, color:e.color, gnd:e.gnd, src:e._src})));
  for(const e of ents){ _c.setFromMatrixPosition(e.matrix); const k=Math.floor(_c.x/64)+":"+Math.floor(_c.z/64);
    let L=tiles.get(k); if(!L){ L=[]; tiles.set(k, L); } L.push(e); }
  surfaceGrain(mat);
  for(const [k, L] of tiles){ const m=new T.Mesh(mergeEntries(L, !mat.map), mat);
    m.castShadow=cast!==false; m.receiveShadow=true; m.name=(name||"detail")+":"+k; m.matrixAutoUpdate=false; if(window.ZDBG) m.userData.zdbg=true; scene.add(m); DETAIL.push(m); out.push(m); }   // (its pieces are in ZDBG already: the checker skips the merged mesh)
  return out;
}

/* --- one big sheet, drawn only where you are looking ----------------------
   A ground ring or a canopy shell is one mesh hundreds of metres across, and a mesh is drawn whole or not at all:
   the lawn behind you was drawn with the lawn in front of you. tileSheet cuts a sheet's triangles into square tiles
   by where each one's middle is, and makes a mesh for each. The tiles share the sheet's own vertex buffers (they are
   sent to the card once) and each has its own index list and its own bounding sphere, so the camera's frustum throws
   out every tile it cannot see. `make(geometry)` builds each tile's mesh; the meshes are returned. */
/* (round 67: and, as the baked tiles do, a square of two by two tiles far off is drawn as one. The tiles' index lists are
    laid end to end in one buffer, square by square, and each tile draws its own run of it; a mesh for each square
    draws the square's whole run, and 18c's _bakeSupers shows it in place of its tiles once it is SHEET_FAR off and
    nearly all of it in view. The same triangles, from the same buffers, in fewer draws) */
const SHEET_SUPERS=[], SHEET_SUPER=2;
function tileSheet(geo, tile, make){
  const pos=geo.attributes.position, ix=geo.index.array, tiles=new Map(), out=[];
  for(let t=0;t<ix.length;t+=3){
    const a=ix[t], b=ix[t+1], c=ix[t+2];
    const k=Math.floor((pos.getX(a)+pos.getX(b)+pos.getX(c))/3/tile)+":"+Math.floor((pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/3/tile);
    let L=tiles.get(k); if(!L) tiles.set(k, L=[]);
    L.push(a, b, c);
  }
  const sq=new Map();
  for(const [k, L] of tiles){ const [i, j]=k.split(":").map(Number), sk=Math.floor(i/SHEET_SUPER)+":"+Math.floor(j/SHEET_SUPER);
    let S=sq.get(sk); if(!S) sq.set(sk, S=[]); S.push(L); }
  const IX=pos.count>65535 ? new Uint32Array(ix.length) : new Uint16Array(ix.length), idx=new T.BufferAttribute(IX, 1);
  const boxOf=(L)=>{ let x0=1e9, x1=-1e9, y0=1e9, y1=-1e9, z0=1e9, z1=-1e9;
    for(let i=0;i<L.length;i++){ const v=L[i], x=pos.getX(v), y=pos.getY(v), z=pos.getZ(v);
      if(x<x0) x0=x; if(x>x1) x1=x; if(y<y0) y0=y; if(y>y1) y1=y; if(z<z0) z0=z; if(z>z1) z1=z; }
    return new T.Box3(new T.Vector3(x0, y0, z0), new T.Vector3(x1, y1, z1)); };
  const part=(start, count, bb)=>{ const g=new T.BufferGeometry();
    for(const n in geo.attributes) g.setAttribute(n, geo.attributes[n]);
    g.setIndex(idx); g.setDrawRange(start, count);
    g.boundingBox=bb; g.boundingSphere=new T.Sphere(bb.getCenter(new T.Vector3()), bb.min.distanceTo(bb.max)/2);
    return g; };
  let at=0; const sups=[];
  for(const S of sq.values()){ const s0=at, sb=new T.Box3(), fines=[];
    for(const L of S){ IX.set(L, at); const bb=boxOf(L); sb.union(bb); const m=make(part(at, L.length, bb)); out.push(m); fines.push(m); at+=L.length; }
    if(S.length>1) sups.push([s0, at-s0, sb, fines]); }
  for(const [s0, n, sb, fines] of sups){ const m=make(part(s0, n, sb)); m.visible=false; m.userData.sheetSuper=true; m.userData.fines=fines; SHEET_SUPERS.push(m); }
  return out;
}

/* --- local frames ------------------------------------------------------
   three.js's rotation.y = t sends a local offset (dx, dz) to
   (dx·cos t + dz·sin t, −dx·sin t + dz·cos t). Written the other way round
   out of habit, every piece is oriented by +t and positioned by −t, which
   at t = 0 passes every test there is. This is the right way round.     */
function XF(ox,oz,ry){
  const c=Math.cos(ry), s=Math.sin(ry);
  return { ry:ry, swap:Math.abs(s)>0.5,
           x:(lx,lz)=>ox+lx*c+lz*s,
           z:(lx,lz)=>oz-lx*s+lz*c };
}
function lbx(xf, name, w,h,d, lx,ly,lz, uv, color){
  push(name, boxGeo(w,h,d,uv===undefined?0.35:uv), xf.x(lx,lz), ly, xf.z(lx,lz), xf.ry, color);
}
function lcol(xf, w,d, lx,lz, y0,y1){
  const wx=xf.x(lx,lz), wz=xf.z(lx,lz);
  const ww=xf.swap?d:w, dd=xf.swap?w:d;
  addCol(wx-ww/2, wx+ww/2, wz-dd/2, wz+dd/2, y0, y1);
}
function lwall(xf, name, w,h,d, lx,ly,lz, uv, color){
  lbx(xf,name,w,h,d,lx,ly,lz,uv,color);
  lcol(xf,w,d,lx,lz, ly-h/2, ly+h/2);
}
/* A wall in world coordinates, by its extents, drawn and made solid in one
   call. A wall that starts on the floor gets a collider sunk half a metre
   under it, so there is no seam to slip under; a wall that starts higher up
   is a lintel, and its collider starts exactly where it does — sunk, a
   2.14 m lintel is a bar across the doorway at head height. Its UVs come
   from world position, face by face, so the courses of brick or block run
   straight on from one piece of a wall to the next, past a door head and
   round a window, instead of starting over at each box. */
function wallBox(bk, x0,x1, z0,z1, y0,y1, color, uv, floorY){
  const s=uv===undefined?0.35:uv, cx=(x0+x1)/2, cy=(y0+y1)/2, cz=(z0+z1)/2;
  const g=new T.BoxGeometry(x1-x0, y1-y0, z1-z0), P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv;
  for(let i=0;i<P.count;i++){
    const x=P.getX(i)+cx, y=P.getY(i)+cy, z=P.getZ(i)+cz, nx=N.getX(i), nz=N.getZ(i);
    if(Math.abs(nx)>0.5)      U.setXY(i, (nx>0?-z:z)*s, y*s);
    else if(Math.abs(nz)>0.5) U.setXY(i, (nz>0?x:-x)*s, y*s);
    else                      U.setXY(i, x*s, z*s);
  }
  U.needsUpdate=true;
  push(bk, g, cx, cy, cz, 0, color);
  const f=floorY===undefined?0:floorY;
  addCol(x0,x1, z0,z1, (y0<=f+0.02 ? y0-0.5 : y0), y1);
}

/* --- door leaves: each its own small merged mesh so it can swing ------- */
const DOOR_GLASS_MAT=new T.MeshStandardMaterial({color:0x6f8a92, transparent:true, opacity:0.38,
  roughness:0.06, metalness:0.3, side:T.DoubleSide, depthWrite:false});
// The leaf hangs from a hinge at local (lx,lz) in frame xf and extends along
// +x. `style` picks the leaf; the sizes come off the style.
//   store   aluminium storefront door, dark bronze, full glass, push bar
//   vision  the brown steel door with the narrow vision lite (photo 11)
//   steel   flush grey slab, foot louvre, warning plate
//   gate    galvanised frame, chain-link, barbed wire, padlock
//   stall   a toilet-partition door, raised off the floor
//   closet  painted flush door, lever, no glass
function makeDoor(xf, lx, ly, lz, label, opensIn, ajar, style, tint){
  const SZ={store:[0.96,2.10,0.05], vision:[0.94,2.06,0.05], steel:[0.96,2.04,0.065],
            gate:[1.42,1.94,0.045], stall:[0.64,1.46,0.026], stallw:[0.90,1.46,0.026],
            closet:[0.88,2.04,0.045]}[style]
            || [0.92,2.04,0.05];
  const leafW=SZ[0], leafH=SZ[1], leafT=SZ[2];
  const ent=[], gl=[];
  const m4=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z);
  const rot=(x,y,z,rx,ry,rz)=>new T.Matrix4().compose(new T.Vector3(x,y,z),
    new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0)), new T.Vector3(1,1,1));
  const C=h=>new T.Color(h);
  const chrome=C(0xb8bcbc);
  if(style==="store"){
    const fr=C(0x3b3029), bar=C(0x9a9a94);
    const stile=0.11, rail=0.12, kick=0.26;
    ent.push({geo:boxGeo(stile,leafH,leafT,0), matrix:m4(stile/2, leafH/2, 0), color:fr});
    ent.push({geo:boxGeo(stile,leafH,leafT,0), matrix:m4(leafW-stile/2, leafH/2, 0), color:fr});
    ent.push({geo:boxGeo(leafW,rail,leafT,0), matrix:m4(leafW/2, leafH-rail/2, 0), color:fr});
    ent.push({geo:boxGeo(leafW,kick,leafT,0), matrix:m4(leafW/2, kick/2, 0), color:fr});
    gl.push({geo:boxGeo(leafW-stile*2+0.02, leafH-rail-kick+0.02, 0.01,0),
             matrix:m4(leafW/2, kick+(leafH-rail-kick)/2, 0), color:C(0xffffff)});
    for(const sd of [1,-1]){
      ent.push({geo:boxGeo(leafW-0.30,0.04,0.04,0), matrix:m4(leafW/2, 1.02, sd*(leafT/2+0.05)), color:bar});
      for(const q of [0.20, leafW-0.20])
        ent.push({geo:boxGeo(0.04,0.04,0.06,0), matrix:m4(q, 1.02, sd*(leafT/2+0.028)), color:bar});
      ent.push({geo:boxGeo(0.22,0.05,0.008,0), matrix:m4(leafW/2, 1.34, sd*(leafT/2+0.0045)),
                color:C(0xd8d4c6)});                               // PUSH / PULL decal
    }
  }else if(style==="vision"){
    const br=C(tint||0x4a3d33), brd=C(0x3d322a), brass=C(0xc9b26a);
    ent.push({geo:boxGeo(leafW,leafH,leafT,0.5), matrix:m4(leafW/2, leafH/2, 0), color:br});
    for(const sd of [1,-1]){
      const f=sd*(leafT/2);
      // the lite's frame, then the glass in it, each at its own depth
      ent.push({geo:boxGeo(0.16,1.06,0.012,0), matrix:m4(0.40, 1.30, f+sd*0.004), color:brd});
      ent.push({geo:boxGeo(0.20,0.30,0.006,0), matrix:m4(0.38, 1.02, f+sd*0.003), color:brass});
      ent.push({geo:boxGeo(0.05,0.05,0.05,0),  matrix:m4(leafW-0.10, 1.02, f+sd*0.025), color:brass});
      ent.push({geo:boxGeo(0.14,0.03,0.03,0),  matrix:m4(leafW-0.16, 1.02, f+sd*0.05), color:brass});
      ent.push({geo:boxGeo(leafW-0.06,0.22,0.006,0), matrix:m4(leafW/2, 0.13, f+sd*0.003), color:brd});
    }
    gl.push({geo:boxGeo(0.10,0.98,0.012,0), matrix:m4(0.40, 1.30, 0), color:C(0xffffff)});
  }else if(style==="steel"){
    const grey=C(tint||0x8d9490), gd=C(0x6a7170), d2=C(0x4a4f4c);
    ent.push({geo:boxGeo(leafW,leafH,leafT,0.5), matrix:m4(leafW/2, leafH/2, 0), color:grey});
    for(const sd of [1,-1]){
      ent.push({geo:boxGeo(leafW-0.06,leafH-0.06,0.012,0.5), matrix:m4(leafW/2, leafH/2, sd*(leafT/2+0.004)), color:gd});
      for(let i=0;i<5;i++)
        ent.push({geo:boxGeo(0.44,0.028,0.022,0.5), matrix:rot(leafW/2, 0.30+i*0.055, sd*(leafT/2+0.012), -0.42*sd), color:d2});
      ent.push({geo:boxGeo(0.24,0.16,0.008,0.5), matrix:m4(leafW/2, 1.46, sd*(leafT/2+0.017)), color:C(0xd9b234)});
      ent.push({geo:boxGeo(0.055,0.19,0.03,0.5), matrix:m4(leafW-0.13, 1.02, sd*(leafT/2+0.021)), color:d2});
      ent.push({geo:boxGeo(0.16,0.034,0.034,0.5), matrix:m4(leafW-0.20, 0.98, sd*(leafT/2+0.048)), color:chrome});
    }
  }else if(style==="gate"){
    const galv=C(0x9aa1a6), wire=C(0xb9c0c2), d3=C(0x6e7478);
    for(const q of [0,1])
      ent.push({geo:boxGeo(0.055,leafH,0.055,0.5), matrix:m4(0.03+q*(leafW-0.06), leafH/2, 0), color:galv});
    for(const yy of [0.03, leafH-0.03, leafH*0.52])
      ent.push({geo:boxGeo(leafW,0.052,0.052,0.5), matrix:m4(leafW/2, yy, 0), color:galv});
    ent.push({geo:boxGeo(Math.hypot(leafW,leafH*0.49)-0.08,0.038,0.038,0.5),
              matrix:rot(leafW/2, leafH*0.27, 0, 0, 0, Math.atan2(leafH*0.49, leafW)), color:d3});
    // the link mesh, as the wire it is: two sets of diagonals, each one
    // clipped to the frame so none of it hangs out past the stiles
    for(let d=0;d<2;d++)
      for(let c=-leafH; c<leafW; c+=0.11){
        let x0,x1,y0,y1;
        if(d===0){ x0=Math.max(0,c); x1=Math.min(leafW,leafH+c); y0=x0-c; y1=x1-c; }
        else     { const k=c+leafH; x0=Math.max(0,k-leafH); x1=Math.min(leafW,k); y0=k-x0; y1=k-x1; }
        const L=Math.hypot(x1-x0,y1-y0); if(L<0.05) continue;
        ent.push({geo:boxGeo(L,0.012,0.012,0.5), matrix:rot((x0+x1)/2, (y0+y1)/2, (d?0.009:-0.009), 0, 0, Math.atan2(y1-y0,x1-x0)), color:wire});
      }
    for(let i=0;i<3;i++)
      ent.push({geo:boxGeo(leafW,0.016,0.016,0.5), matrix:m4(leafW/2, leafH+0.12+i*0.14, -0.08-i*0.08), color:d3});
    for(const q of [0.06, leafW-0.06])
      ent.push({geo:boxGeo(0.034,0.50,0.034,0.5), matrix:rot(q, leafH+0.24, -0.16, -0.5, 0, 0), color:galv});
    ent.push({geo:boxGeo(0.10,0.17,0.05,0.5), matrix:m4(leafW-0.02, leafH*0.52+0.10, 0.045), color:d3});
    ent.push({geo:new T.TorusGeometry(0.038,0.011,5,10), matrix:rot(leafW-0.02, leafH*0.52+0.21, 0.045, 0, 0, 0), color:chrome});
  }else if(style==="stall"||style==="stallw"){
    const bg=C(tint||0xb9ab8c), edge=C(0x9a8e72), chr=C(0xc9cbcc);
    ent.push({geo:boxGeo(leafW,leafH,leafT,0.5), matrix:m4(leafW/2, leafH/2, 0), color:bg});
    // the laminate's edge banding, a shade darker all round
    ent.push({geo:boxGeo(leafW,0.012,leafT+0.002,0), matrix:m4(leafW/2, 0.006, 0), color:edge});
    ent.push({geo:boxGeo(leafW,0.012,leafT+0.002,0), matrix:m4(leafW/2, leafH-0.006, 0), color:edge});
    ent.push({geo:boxGeo(0.012,leafH,leafT+0.002,0), matrix:m4(leafW-0.006, leafH/2, 0), color:edge});
    // wrap-around hinges on the hinge edge, top and bottom
    for(const y of [0.16, leafH-0.16]) ent.push({geo:boxGeo(0.045,0.13,leafT+0.012,0), matrix:m4(0.012, y, 0), color:chr});
    for(const sd of [1,-1]){
      // the slide latch inside, the indicator and the pull outside
      ent.push({geo:boxGeo(0.09,0.045,0.016,0), matrix:m4(leafW-0.07, 0.95, sd*(leafT/2+0.008)), color:chr});
      ent.push({geo:boxGeo(0.11,0.05,0.010,0), matrix:m4(leafW-0.10, 1.10, sd*(leafT/2+0.005)), color:chr});
      ent.push({geo:boxGeo(0.07,0.022,0.006,0), matrix:m4(leafW-0.10, 1.10, sd*(leafT/2+0.012)), color:C(0x2f8a3c)});
    }
    ent.push({geo:boxGeo(0.03,0.13,0.03,0), matrix:m4(leafW-0.13, 0.95, -(leafT/2+0.025)), color:chr});   // pull
    ent.push({geo:boxGeo(0.05,0.05,0.04,0), matrix:m4(leafW/2, 1.32, leafT/2+0.02), color:chr});         // coat hook
    ent.push({geo:boxGeo(0.02,0.07,0.06,0), matrix:m4(leafW/2, 1.36, leafT/2+0.045), color:chr});
    ent.push({geo:new T.CylinderGeometry(0.022,0.022,0.04,10), matrix:new T.Matrix4().makeRotationX(Math.PI/2).setPosition(leafW/2, 1.20, leafT/2+0.02), color:C(0x2a2a2a)});  // bumper
  }else{                                         // closet: painted flush
    const pc=C(tint||0x7f7466), ln=tint ? C(tint).multiplyScalar(0.9) : C(0x6c6256);      // (its panel a shade under the leaf's paint)
    ent.push({geo:boxGeo(leafW,leafH,leafT,0.5), matrix:m4(leafW/2, leafH/2, 0), color:pc});
    for(const sd of [1,-1]){
      ent.push({geo:boxGeo(leafW-0.10,leafH-0.10,0.006,0), matrix:m4(leafW/2, leafH/2, sd*(leafT/2+0.003)), color:ln});
      ent.push({geo:boxGeo(0.05,0.12,0.02,0), matrix:m4(leafW-0.10, 1.02, sd*(leafT/2+0.012)), color:chrome});
      ent.push({geo:boxGeo(0.13,0.026,0.026,0), matrix:m4(leafW-0.15, 0.99, sd*(leafT/2+0.035)), color:chrome});
    }
  }
  const mesh=new T.Mesh(mergeEntries(ent), new T.MeshStandardMaterial({vertexColors:true,
    roughness: style==="gate" ? 0.45 : 0.6, metalness: (style==="gate"||style==="store") ? 0.3 : 0.12}));
  mesh.castShadow=true; mesh.receiveShadow=true;
  const g=new T.Group(); g.userData.gnd="held:door";      // (round 67: a leaf is held by its hinges; a stall's stands 30 cm off the floor)
  g.position.set(xf.x(lx,lz), ly, xf.z(lx,lz));
  g.rotation.y=xf.ry;
  g.add(mesh);
  if(gl.length) g.add(new T.Mesh(mergeEntries(gl), DOOR_GLASS_MAT));
  scene.add(g);
  const wx=xf.x(lx+leafW/2, lz), wz=xf.z(lx+leafW/2, lz);
  // (span: the leaf across its opening, shut, in world terms: the line a lock's block is laid along, 17's toggleLock)
  DOORS.push({g:g, open:0, target:0, x:wx, z:wz, y:ly, base:xf.ry, manual:0,
              ajar:ajar||0, swing:(opensIn?-1:1)*(style==="stall"||style==="stallw"?1.40:1.52), label:label,
              reach: (style==="stall"||style==="stallw") ? 1.1 : 2.5,
              span:(style==="stall"||style==="stallw") ? null : [xf.x(lx,lz), xf.z(lx,lz), xf.x(lx+leafW,lz), xf.z(lx+leafW,lz), ly, ly+leafH]});
  return g;
}
// The door just hung (the last in DOORS) made one you open and shut yourself with E: it stays as you leave it, and
// while it is shut it is solid (col: the box across its opening, in world terms). Returns its DOORS entry
function latchDoor(col){
  const D=DOORS[DOORS.length-1], bc=Object.assign({}, col); COL_DYN.push(bc);
  return Object.assign(D, {manualOnly:true, sticky:true, blockCol:bc, blockTop:bc.y1});
}
/* AN OVERHEAD DOOR, the kind a house's garage has: four sections that run up
   the tracks either side, round the bend under the head and back along the
   ceiling. xf's origin is the middle of the opening's foot, its +z out of the
   building; w and h are the opening's. E raises it and lowers it (a DOORS
   entry, manual and sticky, solid while it is down: col is the box to block,
   in world terms). kind "roll" is a commercial roll-up instead, whose
   curtain winds up into its drum over the head. */
function makeLiftDoor(xf, y0, w, h, col, label, colBox, kind){
  const g=new T.Group(); g.position.set(xf.x(0,0), y0, xf.z(0,0)); g.rotation.y=xf.ry; scene.add(g);
  const mat=new T.MeshStandardMaterial({vertexColors:true, roughness:0.5, metalness:kind==="roll" ? 0.35 : 0.1});
  const D={g:g, open:0, target:0, x:xf.x(0,0), z:xf.z(0,0), y:y0, base:xf.ry, manual:0, ajar:0, swing:0, label:label||"THE GARAGE DOOR",
           reach:2.5, manualOnly:true, sticky:true, rate:0.45, openMsg:kind==="roll" ? "THE MOTOR WINDS IT UP" : "THE OPENER HUMS AND THE DOOR GOES UP"};
  if(kind==="roll"){
    // the curtain: ribbed slats, one box scaled to however much of it is down, the bottom bar under it
    const E2=[], c=new T.Color(col||"#eeeee8"), dk=new T.Color(col||"#eeeee8").multiplyScalar(0.86);
    E2.push({geo:boxGeo(w+0.04, 1, 0.05), matrix:new T.Matrix4().makeTranslation(0, -0.5, 0), color:c});
    const cur=new T.Mesh(mergeEntries(E2), mat); g.add(cur);
    /* (the ribs, both faces, are one mesh laid from the top down, and as the curtain winds up only as many of them
        are drawn as are still below the drum: round 67, they were thirty-odd draws a door, seen from a kilometre) */
    const RE=[], rg=boxGeo(w, 0.018, 0.012), n=Math.round(h/0.19);
    for(let k=0;k<n;k++) for(const sd of [-1,1]) RE.push({geo:rg, matrix:new T.Matrix4().makeTranslation(0, -(k+0.5)*0.19, sd*0.031), color:dk});
    const rib=new T.Mesh(mergeEntries(RE), new T.MeshStandardMaterial({vertexColors:true, roughness:0.5})); g.add(rib);
    const per=2*(rg.index ? rg.index.count : rg.attributes.position.count);
    const bar=new T.Mesh(boxGeo(w+0.02, 0.06, 0.07), new T.MeshStandardMaterial({color:0x3a3a3a, roughness:0.7})); g.add(bar);
    D.lift=(t)=>{ const down=Math.max(0.12, h*(1-t)); cur.position.y=h; cur.scale.y=down; bar.position.y=h-down;
      rib.position.y=h; let nv=0; while(nv<n && (nv+0.5)*0.19<down-0.04) nv++;
      rib.visible=nv>0; rib.geometry.setDrawRange(0, nv*per); };
  }else{
    // four sections, raised panels on their outer faces; the track's bend a quarter circle under the head
    const n=4, sh=h/n, E2=[], c=new T.Color(col||"#f4f2ec"), pc=new T.Color(col||"#f4f2ec").multiplyScalar(0.94);
    E2.push({geo:boxGeo(w, sh-0.006, 0.045), matrix:new T.Matrix4(), color:c});
    for(let i=0;i<4;i++) E2.push({geo:boxGeo(w/4-0.14, sh-0.17, 0.012), matrix:new T.Matrix4().makeTranslation(-w/2+w/8+i*w/4, 0, 0.028), color:pc});
    const geo=mergeEntries(E2), secs=[];
    for(let k=0;k<n;k++){ const m=new T.Mesh(geo, mat); m.castShadow=true; g.add(m); secs.push(m); }
    const R=0.16, u0=h-0.05-R, arc=Math.PI*R/2;
    D.lift=(t)=>{ const s=t*(h+0.04);
      for(let k=0;k<n;k++){ const c2=k*sh+sh/2+s; let y, z, a;
        if(c2<=u0){ y=c2; z=0; a=0; }
        else if(c2<=u0+arc){ a=(c2-u0)/R; y=u0+R*Math.sin(a); z=-(R-R*Math.cos(a)); }
        else { a=Math.PI/2; y=u0+R; z=-(R+(c2-u0-arc)); }
        secs[k].position.set(0, y, z); secs[k].rotation.x=-a; } };
  }
  D.lift(0);
  if(colBox){ const bc=Object.assign({}, colBox); COL_DYN.push(bc); D.blockCol=bc; D.blockTop=bc.y1; }
  D.onUse=(d)=>{ d.manual=d.target>0.5 ? -1 : 1; if(typeof AUDIO!=="undefined") AUDIO.blip("whirr", d.x, d.z);
    if(d.manual>0 && !d.told){ d.told=true; toast(d.openMsg, "#cfe0d4"); } };
  DOORS.push(D);
  return D;
}
