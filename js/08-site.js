"use strict";
/* REST AREA · 08-site.js
   the interstate, the ramps, the lots, curbs, walks and the plaza, the
   signs, the lights, the planting round it all
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   8 · SITE
   ---------------------------------------------------------------------- */
// Paving is a skin a few centimetres over graded ground, and it has to win
// the depth test against that ground at every range — so every surface laid
// flat on another carries a polygon offset, each a step stronger than the
// thing it lies on: terrain, road, lots and ramps, paint.
const _po=(f)=>({polygonOffset:true, polygonOffsetFactor:f, polygonOffsetUnits:f*2});
/* (round 67: the asphalt's texture repeats every few metres, and down a long lot or a road the repeat showed as a
    lattice. Over it go two broad patches in world space, at about 7 and 26 m, a few per cent lighter and darker: the
    wear and the patching any real lot has, which breaks the repeat up. A cheap value noise, its cell wrapped first
    (mod 289) so a kilometre out it does not ring. Only with SURFACE DETAIL on (03's FX_U); off, it is the mean, 1) */
const PAVE_WEAR_V="#include <common>\nvarying vec3 vWWear;", PAVE_WEAR_F=`#include <common>
uniform float uFx; varying vec3 vWWear;
float pwH(vec2 c){ c=mod(c, 289.0); return fract(sin(dot(c, vec2(127.1, 311.7)))*43758.5453); }
float pwN(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(pwH(i), pwH(i+vec2(1.0,0.0)), f.x), mix(pwH(i+vec2(0.0,1.0)), pwH(i+vec2(1.0,1.0)), f.x), f.y); }`;
function paveWear(m, key){
  m.onBeforeCompile=(sh)=>{ sh.uniforms.uFx=FX_U;
    sh.vertexShader=sh.vertexShader.replace("#include <common>", PAVE_WEAR_V)
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n  vWWear=(modelMatrix*vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>", PAVE_WEAR_F)
      .replace("#include <map_fragment>", "#include <map_fragment>\n  if( uFx > 0.5 ){ float w=pwN(vWWear.xz*0.14)*0.6+pwN(vWWear.xz*0.038+7.3)*0.4;\n    diffuseColor.rgb*=0.91+0.18*w; }"); };
  m.customProgramCacheKey=()=>key; return m; }
bucketOf("road",     ()=>paveWear(new T.MeshStandardMaterial(Object.assign({map:TEX.road, roughness:0.96}, _po(-1))), "pave-road"));
bucketOf("asphalt",  ()=>paveWear(new T.MeshStandardMaterial(Object.assign({map:TEX.asphalt, roughness:0.97}, _po(-2))), "pave-asphalt"));
// the lots: a step over the ramps they run into, so the overlap shows the lot
bucketOf("lotpave",  ()=>paveWear(new T.MeshStandardMaterial(Object.assign({map:TEX.asphalt, roughness:0.97}, _po(-3))), "pave-lot"));
/* (round 67: a stripe ten centimetres wide is under a pixel across from a few dozen metres off, and a row of stall
    lines far down a lot drew as rows of dots. So the paint eases toward the asphalt's own colour as the ground a pixel
    covers grows past what a line can be drawn across, staying opaque: from 35 cm a pixel (the geometric mean of its
    two sides on the ground), all but gone by 1.4 m. It is worked out only with SURFACE DETAIL on, 03's FX_U; off, the paint is as it was) */
bucketOf("paint",    ()=>{ const m=new T.MeshStandardMaterial(Object.assign({map:TEX.enamel,  roughness:0.68}, _po(-4)));
  m.extensions={derivatives:true};
  /* (and on FINE, worn: two patches of noise in world space, at about 60 cm and 2 m, and where they run high the paint
      is worn through toward the asphalt under it, the way a stall line is scuffed where the wheels go. About ten ALU a
      paint pixel, FINE only (uFx > 1.5): MEDIUM's paint is as it was. Round 67, phase 4) */
  m.onBeforeCompile=(sh)=>{ sh.uniforms.uFx=FX_U;
    sh.vertexShader=sh.vertexShader.replace("#include <common>", PAVE_WEAR_V)
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n  vWWear=(modelMatrix*vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>", PAVE_WEAR_F)
      .replace("#include <color_fragment>", "#include <color_fragment>\n  if( uFx > 1.5 ){ float wn = pwN( vWWear.xz*1.7 )*0.55 + pwN( vWWear.xz*0.45 + 3.1 )*0.45;\n    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.17, 0.17, 0.165 ), 0.6 * smoothstep( 0.56, 0.78, wn ) ); }\n  if( uFx > 0.5 ){ float pw = sqrt( length( dFdx( vViewPosition ) ) * length( dFdy( vViewPosition ) ) );\n    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.17, 0.17, 0.165 ), 0.85 * smoothstep( 0.35, 1.4, pw ) ); }"); };
  m.customProgramCacheKey=()=>"paint-far"; return m; });
bucketOf("walkflat", ()=>new T.MeshStandardMaterial(Object.assign({map:TEX.concrete,roughness:0.95}, _po(-2))));
bucketOf("bed",      ()=>new T.MeshStandardMaterial(Object.assign({map:TEX.riverRock,roughness:1.0}, _po(-3))));
bucketOf("mulchbed", ()=>new T.MeshStandardMaterial(Object.assign({map:TEX.mulch,   roughness:1.0}, _po(-3))));
// a trail through the woods: the same bark as a bed, but its own bucket, so 15 wears its edges into the ground (a bed keeps its hard edge)
bucketOf("trailbed", ()=>new T.MeshStandardMaterial(Object.assign({map:TEX.mulch,   roughness:1.0}, _po(-3))));
bucketOf("gravelbed",()=>new T.MeshStandardMaterial(Object.assign({map:TEX.crushed, roughness:1.0}, _po(-2))));
bucketOf("concrete", ()=>new T.MeshStandardMaterial({map:TEX.concrete, roughness:0.94}));
bucketOf("metal",    ()=>new T.MeshStandardMaterial({map:TEX.galv,     roughness:0.42, metalness:0.55}));
bucketOf("paintm",   ()=>new T.MeshStandardMaterial({map:TEX.enamel,   roughness:0.62, metalness:0.15}));
bucketOf("rock",     ()=>new T.MeshStandardMaterial({map:TEX.rock, roughness:0.96}));          // (shaded round: rockGeo shares its vertices)
bucketOf("wood",     ()=>new T.MeshStandardMaterial({map:TEX.wood, roughness:0.86}));
bucketOf("rubber",   ()=>new T.MeshStandardMaterial({map:TEX.rubber, roughness:0.95}));
bucketOf("soot",     ()=>new T.MeshBasicMaterial(Object.assign({color:0xffffff, transparent:true, opacity:0.18,
                          map:TEX.soot, depthWrite:false}, _po(-5))));

// (white paint is a warm off-white under round 38's cap: #e6e4dc, and the #eceae2 13b, 14k, 14m, 14n and 14r had laid by
//  hand, was the brightest thing in a lot at night and clipped at noon. Round 67, phase 4: every lot's paint takes this)
const WHITE_LINE="#d2cec4", YELLOW_LINE="#d9a925", HWY_GREEN="#0f6a43";

// a ribbon, built in world space and then re-centred, so the bake can tile
// it by where it actually is rather than lumping it in at the origin
function layRibbon(bk, P, o0, o1, yOff, uv, color){
  const g=ribbonGeo(P, o0, o1, yOff, uv);
  g.computeBoundingBox();
  const c=new T.Vector3(); g.boundingBox.getCenter(c);
  g.translate(-c.x, -c.y, -c.z);
  push(bk, g, c.x, c.y, c.z, 0, color);
}
// a ribbon whose edges are worked out at each point: f0(i,p,n) and f1(i,p,n) are its two offsets
// (left positive, as ribbonGeo's); it faces up whichever way they run, and a point can pinch to nothing
function ribbonGeoVar(P, f0, f1, yOff, uv){
  const pos=[], uvs=[], idx=[], s=uv||0.35;
  for(let i=0;i<P.length;i++){
    const n=pathSide(P,i), p=P[i], o0=f0(i,p,n), o1=f1(i,p,n), xa=p.x+n.x*o0, za=p.z+n.z*o0, xb=p.x+n.x*o1, zb=p.z+n.z*o1;
    pos.push(xa, ribbonY(p, xa, za)+yOff, za,  xb, ribbonY(p, xb, zb)+yOff, zb);
    uvs.push(o0*s, p.s*s,  o1*s, p.s*s);
    if(i){ const a=(i-1)*2, b=a+1, c=a+2, d=a+3; idx.push(a,c,b, b,c,d); }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos,3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uvs,2));
  g.setIndex(idx); g.computeVertexNormals();
  let up=0; const nr=g.attributes.normal; for(let k=0;k<nr.count;k++) up+=nr.getY(k);
  if(up<0){ const ix=g.index.array; for(let k=0;k<ix.length;k+=3){ const t=ix[k+1]; ix[k+1]=ix[k+2]; ix[k+2]=t; } g.computeVertexNormals(); }
  return g;
}
function layRibbonVar(bk, P, f0, f1, yOff, uv, color){
  const g=ribbonGeoVar(P, f0, f1, yOff, uv);
  g.computeBoundingBox(); const c=new T.Vector3(); g.boundingBox.getCenter(c); g.translate(-c.x, -c.y, -c.z);
  push(bk, g, c.x, c.y, c.z, 0, color);
}
/* A RAMP WHERE IT MEETS THE INTERSTATE. P is its centre line, RW its half
   width; X is the interstate's pavement edge on the ramp's side and s which
   side of it the ramp is (+1 east of it, -1 west). Where the ramp runs
   alongside, it is a speed-change lane right beside the through lane: it is
   paved from the through lane's edge (XL, over the shoulder) out to its own
   far side, never over the lanes. It widens out of nothing along a taper of
   `taper` metres, before its first point (an exit, at="start") or after its
   last (an entrance, at="end"), its outer edge running in to the through
   lane's. Where it parts from the road the gore between them is paved to its
   nose (G past the shoulder); past the nose it is grass.
   The markings are an interstate's. The speed-change lane's outer line runs
   along the taper into the through lane's solid edge line, and from the
   taper's point to the gore the edge line is a wide dotted one between the
   two lanes. The gore begins where the ramp's paving leaves that line: the
   edge line carries on solid, the ramp's left line leaves it white out to
   the nose (the channelizing line), and the neutral area between the two is
   chevroned. The ramp's left line is yellow from the nose on, its right
   line white the whole way. The interstate's own edge lines and rumble
   strips are laid after every ramp is (interstateEdges, called from 08b),
   with these stretches left out of them (MERGE_ZONES). `stop(p)` says where
   the ramp's lines give out (at the far end's crossroad). Returns the whole
   line, taper and all, and the gore's points. */
const MERGE_ZONES=[];
// every ramp's paving as laid, taper and all ({Q, RW}): what a sign or a post beside the road must keep off (onPave)
const RAMP_PAVE=[];
// whether (x, z) is on the interstate's paving or a ramp's, with m metres to spare
function onPave(x, z, m){
  m=m||0;
  if((x>NB_X0-m && x<NB_X1+m) || (x>SB_X0-m && x<SB_X1+m)) return true;
  for(const R of RAMP_PAVE){ const Q=R.Q, lim=R.RW+m;
    if(x<R.x0-lim || x>R.x1+lim || z<R.z0-lim || z>R.z1+lim) continue;
    for(let i=1;i<Q.length;i++){ const a=Q[i-1], b=Q[i], ex=b.x-a.x, ez=b.z-a.z, L2=ex*ex+ez*ez;
      const t=L2>0 ? clamp(((x-a.x)*ex+(z-a.z)*ez)/L2, 0, 1) : 0;
      if(Math.hypot(x-a.x-ex*t, z-a.z-ez*t)<lim) return true; } }
  return false;
}
// a painted line through points on the road, w wide, at the road's grade
function paintLine(pts, w, color){
  const P=pts.map(q=>({x:q[0], z:q[1], y:roadSurfY(q[1])}));
  P.forEach((q,i)=>{ q.s=i ? P[i-1].s+Math.hypot(q.x-P[i-1].x, q.z-P[i-1].z) : 0; });
  if(P.length>1) layRibbon("paint", P, -w/2, w/2, PAVE_T+0.002, 1, color);
}
// a straight run of it, cut into points a few metres apart so it follows the grade
function paintRun(x0, z0, x1, z1, w, color){
  const L=Math.hypot(x1-x0, z1-z0), n=Math.max(1, Math.ceil(L/4)), pts=[];
  for(let k=0;k<=n;k++) pts.push([lerp(x0,x1,k/n), lerp(z0,z1,k/n)]);
  paintLine(pts, w, color);
}
// (round 67, phase 7: a ramp's paving is a road, for wheels: tagged so tools/grounded.js's walks pass leaves it to the road's own grading)
function rampPave(P0, RW, X, s, at, taper, color, stop){ let r; gndTag("road", [bucketOf("asphalt")], ()=>{ r=_rampPave(P0, RW, X, s, at, taper, color, stop); }); return r; }
function _rampPave(P0, RW, X, s, at, taper, color, stop){
  const G=3.6, XL=X-s*HWY.shR, GL=G+HWY.shR;                               // XL: the through lane's edge
  const end=at==="start" ? P0[0] : P0[P0.length-1], nb=at==="start" ? P0[1] : P0[P0.length-2];
  const dir=Math.sign(end.z-nb.z)||1;                                      // along the road, out into the taper
  // the taper: the outer edge runs in until the ramp's right line lies on the through lane's edge line. Or,
  // where the next ramp leaves close by, no taper but the lane carried on to it ({to: z, xo: its outer edge
  // there}), an auxiliary lane between the two; and that next ramp then has none (taper 0)
  const ext=typeof taper==="object" ? taper : null, TL=ext ? Math.abs(ext.to-end.z) : taper;
  const nT=TL>0.5 ? Math.max(2, Math.round(TL/6)) : 0;
  const xo0=end.x+s*RW, xo1=ext ? ext.xo : XL+s*0.25, tp=[];
  for(let k=1;k<=nT;k++){ const t=k/nT, z=end.z+dir*TL*t, xo=lerp(xo0, xo1, t);
    tp.push({x:xo-s*RW, z:z, y:roadY(z)}); }
  const Q=(at==="start" ? tp.reverse().concat(P0) : P0.concat(tp)).map(p=>({x:p.x, z:p.z, y:p.y}));   // (copies: the path is the traffic's too)
  Q.forEach((q,i)=>{ q.s=i ? Q[i-1].s+Math.hypot(q.x-Q[i-1].x, q.z-Q[i-1].z) : 0; });
  // how far left the paving may come at each point before it would be over the line at x = L (offsets + to the left)
  const room=(L, e)=>(p,n)=>{ const k=-s*n.x; return k>0.2 ? (s*(p.x-L)+e)/k : 1e9; };
  const roomL=room(XL, 0.03), roomX=room(X, 0.03), roomP=room(XL, -0.10);
  // where the ramp's paving lies over the shoulder it is a layer on the road, so it sits a centimetre and a
  // bit above it (and one polygon-offset step over it), easing up and down over fifteen metres either side;
  // it stops just outside the edge line, which stays on the road's own surface
  // (and the same where a ramp's far end laps a crossroad's shoulder, stop.mouth below)
  const M0=stop && stop.mouth;
  { const over=Q.map((p,i)=>roomX(p, pathSide(Q,i))<RW || (M0 && Math.abs(p.z-M0.z)<M0.hw+RW) ? 1 : 0), lift=Q.map(()=>0);
    for(let i=0;i<Q.length;i++) if(over[i]) for(let j=0;j<Q.length;j++){ const d=Math.abs(Q[j].s-Q[i].s); if(d<15) lift[j]=Math.max(lift[j], 1-smoothstep(5, 15, d)); }
    // (round 66: where it keeps to the road's grade its paving and lines follow the road's own surface under every edge
    //  (yf, 01's ribbonY), not one height a point: a ramp crossing a 5% grade on the slant stood 9 cm off it at its far side)
    //  (eased off as it leaves the grade, 04's gradeW, which grades the ground under it the same way)
    const atG=Q.map(q=>gradeW(q));
    Q.forEach((q,i)=>{ q.y+=0.012*lift[i]; const w=atG[i]; if(w>0){ const y0=q.y, r0=roadY(q.z); q.yf=(x, z)=>y0+w*(roadSurfY(z)-r0); } }); }
  /* Where its far end runs into a crossroad along x (US 6N: stop.mouth = {z, e, meet}, 08b) the ramp joins the
     road the way a slip road does, along it. It is paved only out to the crossroad's edge line (the road's own lanes
     keep their own surface), its lines run on until they meet that line, the one that never does is carried on
     along the road and eased onto it, and where each meets it goes into mouth.meet, for 08b to dot the crossroad's
     edge line between them and run it solid everywhere else. */
  const M=stop && stop.mouth, msg=M ? (Math.sign(Q[Q.length>>1].z-M.z)||1) : 0; if(M) M.side=msg;
  const mlim=(p,n,lo)=>{ if(!M || M.linesOnly) return lo ? -1e9 : 1e9; const E=M.e+0.10;
    if(Math.abs(n.z)<1e-4) return msg*(p.z-M.z)>=E ? (lo ? -1e9 : 1e9) : (lo ? 1e9 : -1e9);
    const b=(M.z+msg*E-p.z)/n.z; return (msg*n.z>0)===lo ? b : (lo ? -1e9 : 1e9); };
  layRibbonVar("asphalt", Q, (i,p,n)=>Math.max(-RW, mlim(p,n,true)),
    (i,p,n)=>{ const a=Math.max(-RW, mlim(p,n,true)); return Math.max(a, Math.min(clamp(roomP(p,n), -RW, RW), mlim(p,n,false))); }, PAVE_T, 0.40, color);
  addPaveRibbon(Q, -RW, RW);
  RAMP_PAVE.push({Q:Q, RW:RW, x0:Math.min(...Q.map(q=>q.x)), x1:Math.max(...Q.map(q=>q.x)), z0:Math.min(...Q.map(q=>q.z)), z1:Math.max(...Q.map(q=>q.z))});
  // the gore: the run of points where the ramp has parted from the lane but not by GL yet
  const gap=Q.map((p,i)=>roomL(p, pathSide(Q,i))-RW);                      // > 0: shoulder, gore or grass between them
  // (a run of points between nothing and GL apart, with the shared paving at one end of it: after it for an
  //  exit, which parts from the road, before it for an entrance, which closes on it; the last shared point included)
  let g0=-1, g1=-1;
  for(let i=0;i<Q.length;){
    if(!(gap[i]>0.02 && gap[i]<GL)){ i++; continue; }
    let j=i; while(j+1<Q.length && gap[j+1]>0.02 && gap[j+1]<GL) j++;
    const before=i>0 && gap[i-1]<=0.02, after=j+1<Q.length && gap[j+1]<=0.02;
    if((at==="start" && before) || (at==="end" && after)){ g0=before ? i-1 : i; g1=after ? j+1 : j; break; }
    i=j+1; }
  const gore=g0>=0 ? Q.slice(g0, g1+1) : [];
  // paved out past the shoulder's edge to the nose; a layer over the shoulder's edge and the ramp's, so a
  // little higher than either (the ramp's own paving sits up to 12 mm over the road)
  if(gore.length>1)
    layRibbonVar("asphalt", gore, ()=>RW-0.01, (i,p,n)=>clamp(roomX(p,n), RW-0.01, RW+G), PAVE_T+0.018, 0.40, color);
  // the ramp's own lines: white on the right all the way; on the left, white from the gore's point to its nose
  // (the channelizing line), yellow from the nose on
  const live=(p)=>!(stop && stop(p));
  // a line's run along the ramp: where it may go (ok) and, at a crossroad, outside its edge line, cut exactly where
  // it meets that line; and if it reaches the crossroad end of the ramp without meeting it, on along the road and
  // onto it (a separate run that starts where this one ends, the same way, so their ends match)
  const ce=at==="start" ? Q.length-1 : 0;
  function lineRun(off, ok, o0, o1, col){
    const sd=Q.map((p,i)=>!ok(i) ? -1 : !M ? 1 : msg*(p.z+pathSide(Q,i).z*off-M.z)-(M.e+0.145));
    const out=[];
    for(let i=0;i<Q.length;i++){
      if(sd[i]>=0) out.push(Q[i]);
      if(M && i+1<Q.length && ok(i) && ok(i+1) && (sd[i]>=0)!==(sd[i+1]>=0)){ const t=sd[i]/(sd[i]-sd[i+1]), a=Q[i], b=Q[i+1];
        const q={x:lerp(a.x,b.x,t), z:lerp(a.z,b.z,t), y:lerp(a.y,b.y,t), s:lerp(a.s,b.s,t)}; out.push(q);
        if(a.yf || b.yf) q.yf=(x, z)=>lerp(ribbonY(a, x, z), ribbonY(b, x, z), t);
        M.meet.push(q.x+pathSide(Q, t<0.5 ? i : i+1).x*off); } }
    if(out.length>2) layRibbon("paint", out, o0, o1, PAVE_T+0.008, 1, col);
    if(M && sd[ce]>=0){
      // (the one that comes in along the road: where it is first within a metre of the edge line, the dots stop)
      const ord=ce===0 ? Q.map((_,i)=>Q.length-1-i) : Q.map((_,i)=>i);
      for(const i of ord){ const zl=Q[i].z+pathSide(Q,i).z*off; if(sd[i]>=0 && Math.abs(zl-(M.z+msg*M.e))<1.0){ M.near=Q[i].x+pathSide(Q,i).x*off; break; } }
      const e=Q[ce], nb2=Q[ce===0 ? 1 : ce-1], L=Math.hypot(e.x-nb2.x, e.z-nb2.z)||1, tx=(e.x-nb2.x)/L, tz=(e.z-nb2.z)/L;
      // (from the ramp's end along its own heading, blended onto the edge line over 30 m: it leaves the ramp tangent to
      // it and lands on the edge line exactly, tangent to that, so the solid line carries straight on from its end)
      const nE=pathSide(Q, ce), zt=(M.z+msg*M.e)-nE.z*off, T=[], NT=15, sx=Math.sign(tx)||1;
      for(let k=1;k<=NT;k++){ const u=k/NT, w=u*u*u*(u*(u*6-15)+10);
        T.push({x:e.x+sx*Math.max(Math.abs(tx), 0.6)*2*k, z:lerp(e.z+tz*2*k*(1-u), zt, w), y:e.y}); }
      const tail=ce===0 ? T.reverse().concat([e]) : [e].concat(T);
      tail.forEach((q,i)=>{ q.s=i ? tail[i-1].s+Math.hypot(q.x-tail[i-1].x, q.z-tail[i-1].z) : 0; });
      layRibbon("paint", tail, o0, o1, PAVE_T+0.008, 1, col);
      M.tail=T[ce===0 ? 0 : T.length-1].x; M.meet.push(M.tail); }
  }
  lineRun(-RW+0.25, i=>M ? true : live(Q[i]), -RW+0.18, -RW+0.32, WHITE_LINE);
  const nose=gore.length ? (at==="start" ? gore[gore.length-1] : gore[0]) : null;
  const tip=gore.length ? (at==="start" ? gore[0] : gore[gore.length-1]) : null;
  const past=(p)=>at==="start" ? p.s>=nose.s : p.s<=nose.s;
  // (round 66: on to the nose's own point, where the channelizing line starts: it stopped a point short, and the left edge
  //  of every ramp had a gap of a metre or two in it at the grass's end)
  lineRun(RW-0.25, i=>(M ? true : live(Q[i])) && (gap[i]>=GL-0.05 || Q[i]===nose) && (!nose || past(Q[i])), RW-0.32, RW-0.18, YELLOW_LINE);
  if(nose){
    const chan=Q.filter((p,i)=>i>=g0 && i<=g1 && gap[i]>=0 && live(p));
    if(chan.length>1) layRibbon("paint", chan, RW-0.32, RW-0.18, PAVE_T+0.008, 1, WHITE_LINE);
    const zA=(at==="start" ? Q[0] : Q[Q.length-1]).z, zT=tip.z, zN=nose.z, da=Math.sign(zA-zT)||1;   // da: from the gore toward the taper
    // the dotted line from the taper's point, once the ramp's right line is clear of it, to the gore's
    const zD=(ext || !nT) ? zA : zA-da*Math.min(12, 0.24*TL/Math.max(0.5, Math.abs(xo0-xo1)), 0.5*Math.abs(zA-zT));
    // the neutral area chevroned every six metres between the edge line and the channelizing line, the ramp's end
    // of each downstream; that line's x at z, from the gore's points
    const cl=chan.map(p=>{ const i=Q.indexOf(p), n=pathSide(Q,i); return {x:p.x+n.x*(RW-0.25), z:p.z+n.z*(RW-0.25)}; })
                 .sort((a,b)=>a.z-b.z);
    const xc=z=>{ if(z<=cl[0].z) return cl[0].x; for(let i=1;i<cl.length;i++) if(z<=cl[i].z)
                    return lerp(cl[i-1].x, cl[i].x, (z-cl[i-1].z)/((cl[i].z-cl[i-1].z)||1)); return cl[cl.length-1].x; };
    // (each laid on what is under it, the road's shoulder or the gore's paving at the ramp's own height, a few points
    //  along it: one flat chevron on a ramp that has left the road's grade floated off the one at one end and sank into
    //  the other at the other. None where the gore is still too narrow for one: those were stubs at its point)
    // (round 66: on the top one of whatever is laid there: the shoulder, the ramp's own paving where it lies over the shoulder
    //  a centimetre up, and the gore's, which reaches 3 cm in over the shoulder's edge. Stepped at the gore's edge, not the
    //  road's: on the road's, the last 3 cm of every chevron went under the gore's paving, and at a distance showed in bits)
    const near=(x, z, i0, i1)=>{ let by=null, bd=1e9; for(let i=Math.max(0, i0); i<Math.min(Q.length-1, i1); i++){ const a=Q[i], b=Q[i+1], ex=b.x-a.x, ez=b.z-a.z, L2=ex*ex+ez*ez;
        const t=L2>0 ? clamp(((x-a.x)*ex+(z-a.z)*ez)/L2, 0, 1) : 0, d=Math.hypot(x-a.x-ex*t, z-a.z-ez*t); if(d<bd){ bd=d; by=lerp(ribbonY(a, x, z), ribbonY(b, x, z), t); } }
      return {d:bd, y:by}; };
    const GE=-0.03;                                                          // the gore's paving's edge, s*(x-X)
    const surf=(x, z)=>{ const f=s*(x-X); let y=f<=0 ? roadSurfY(z)+PAVE_T : -1e9;
      const r=near(x, z, g0-12, g1+12); if(r.d<=RW+0.005) y=Math.max(y, r.y+PAVE_T);
      if(f>=GE){ const g=near(x, z, g0-1, g1+1); y=Math.max(y, g.y+PAVE_T+0.018); }
      return y>-1e8 ? y : roadSurfY(z)+PAVE_T; };
    const chevron=(xa, za, xb, zb)=>{ const P=[], L=Math.hypot(xb-xa, zb-za), n=Math.max(2, Math.ceil(L/0.8));
      for(let k=0;k<=n;k++){ const t=k/n, x=lerp(xa, xb, t), z=lerp(za, zb, t); P.push({x:x, z:z, y:surf(x, z), s:t*L}); }
      // (where it steps from the gore onto the shoulder, the step's two sides as their own points, 2 mm either side of its edge)
      for(let k=0;k<P.length-1;k++){ const a=P[k], b=P[k+1], fa=s*(a.x-X)-GE, fb=s*(b.x-X)-GE; if((fa>=0)!==(fb>=0)){ const t=fa/(fa-fb), x=lerp(a.x, b.x, t), z=lerp(a.z, b.z, t), sm=lerp(a.s, b.s, t);
        const o=fa>=0 ? 1 : -1;
        P.splice(k+1, 0, {x:x+o*s*0.002, z:z, y:surf(x+o*s*0.002, z), s:sm-0.001}, {x:x-o*s*0.002, z:z, y:surf(x-o*s*0.002, z), s:sm+0.001}); k+=2; } }
      layRibbon("paint", P, -0.15, 0.15, 0.006, 1, WHITE_LINE); };
    if(cl.length>1) for(let z=zT-da*3; Math.sign(zN-z)===Math.sign(zN-zT) && Math.abs(zN-z)>1.0; z-=da*6){
      const back=-da*Math.min(2.2, s*(xc(z)-XL)*0.6), w=s*(xc(z+back)-XL); if(w<2.2) continue;
      chevron(xc(z+back)-s*0.35, z+back, XL+s*0.35, z); }
    // (the edge line gives way from the taper's point to the gore's; dotted from where the ramp's line is clear of it)
    MERGE_ZONES.push({outer:XL, open:[Math.min(zA,zT), Math.max(zA,zT)], dot:[Math.min(zD,zT), Math.max(zD,zT)],
                      quiet:[Math.min(zA,zN), Math.max(zA,zN)]});
  }
  return {line:Q, gore:gore, nose:nose, tip:tip};
}
// THE INTERSTATE AS IT IS LAID: straight between points 8 m apart from HWY.zN (roadRun below). Anything painted along it takes
// its height from this and has a point at every one of those it passes, never roadY at its own two ends: on a sag a dash or
// a line run from an odd place cut under the road's straight pieces by a millimetre or two, and showed in bits
function roadSurfY(z){ const k=Math.floor((z-HWY.zN)/8+1e-9), a=HWY.zN+k*8, b=Math.min(a+8, HWY.zS); return b<=a+1e-6 ? roadY(z) : lerp(roadY(a), roadY(b), (z-a)/(b-a)); }
// the points of a run along the road at x from za to zb: its ends and every 8 m point between (s along it from za's z)
function roadPts(x, za, zb){ const P=[{x:x, z:za, y:roadSurfY(za), s:za}];
  for(let g=HWY.zN+8*(Math.floor((za-HWY.zN)/8+1e-9)+1); g<zb-0.01; g+=8) if(g>za+0.01) P.push({x:x, z:g, y:roadY(g), s:g});
  P.push({x:x, z:zb, y:roadSurfY(zb), s:zb}); return P; }
// a straight run along z at x, following the road's grade, in pieces of about S metres, each on the road's own points
function roadRun(bk, x, z0, z1, o0, o1, yOff, uv, color, step){
  const S=step||192, Q=roadPts(x, z0, z1);
  for(let i=0;i<Q.length-1;){ let j=i+1; while(j<Q.length-1 && Q[j+1].z-Q[i].z<=S+0.01) j++;
    layRibbon(bk, Q.slice(i, j+1), o0, o1, yOff, uv, color); i=j; }
}
// an asphalt rectangle laid as 7.4 m tiles, each with its own UV offset and
// a quarter turn: one map over a hundred metres reads as a pattern otherwise
function paveRect(bk, x0,x1,z0,z1, color){
  const TL=7.4, UVS=0.62;
  let sd=(Math.round(Math.abs(x0)*131+Math.abs(z0)*77)|0)*7919 % 2147483647;
  const r2=()=>{ sd=(sd*1103515245+12345)&0x7fffffff; return sd/0x7fffffff; };
  for(let x=x0; x<x1-0.02; x+=TL) for(let z=z0; z<z1-0.02; z+=TL){
    const w=Math.min(TL, x1-x), d=Math.min(TL, z1-z);
    if(w<0.06||d<0.06) continue;
    const g=new T.PlaneGeometry(w,d), a=g.attributes.uv;
    const ou=r2()*97, ov=r2()*97, rot=(r2()*4)|0;
    for(let i=0;i<a.count;i++){
      let u=a.getX(i)*w*UVS, v=a.getY(i)*d*UVS;
      for(let k=0;k<rot;k++){ const t=u; u=v; v=-t; }
      a.setXY(i, u+ou, v+ov);
    }
    a.needsUpdate=true;
    push(bk, g, x+w/2, PAVE_T, z+d/2, 0, color||"#ffffff", -Math.PI/2, 0);
  }
  addPaveRect(x0,x1,z0,z1,0);
}
/* the rounded corner where a road meets a lot's edge: (xe, ze) the corner, the road's side running along z and the
   lot's edge along x; sx the way out from the road along x, sz the way out from the lot along z; a quarter-round of
   radius r cut out of the square between them, paved a few centimetres over the road's own paving (a layer under the
   lot's) and to the lot's edge exactly, so no two faces of the lot's layer lie over one another */
function filletPave(xe, ze, sx, sz, r, color){
  const o=0.12, pts=[new T.Vector2(xe-sx*o, -ze)];                 // (over the road's paving, a layer under it; to the lot's edge exactly)
  for(let k=0;k<=10;k++){ const t=k/10*Math.PI/2, x=xe+sx*r-sx*r*Math.cos(t), z=ze+sz*r-sz*r*Math.sin(t);
    pts.push(new T.Vector2(k===0 ? x-sx*o : x, -z)); }
  const sh=new T.Shape(sx*sz>0 ? pts.reverse() : pts), g=new T.ShapeGeometry(sh), U=g.attributes.uv;
  for(let i=0;i<U.count;i++) U.setXY(i, U.getX(i)*0.62, U.getY(i)*0.62);
  push("lotpave", g, 0, PAVE_T, 0, 0, color, -Math.PI/2, 0); walkOn("lotpave");      // (round 67: the rounding is past the lot's rects: stood on as drawn, 06)
}
// the same where the road runs along x out of a lot's side along z (the lot's edge at x = xe): sz the way out from the
// road along z; the lot lies to the west (smaller x)
function filletPaveX(xe, ze, sz, r, color){
  const o=0.12, pts=[new T.Vector2(xe, -(ze-sz*o))];
  for(let k=0;k<=10;k++){ const t=k/10*Math.PI/2, x=xe+r-r*Math.sin(t), z=ze+sz*r-sz*r*Math.cos(t);
    pts.push(new T.Vector2(x, -(k===0 ? z-sz*o : z))); }
  const sh=new T.Shape(sz>0 ? pts : pts.reverse()), g=new T.ShapeGeometry(sh), U=g.attributes.uv;
  for(let i=0;i<U.count;i++) U.setXY(i, U.getX(i)*0.62, U.getY(i)*0.62);
  push("lotpave", g, 0, PAVE_T, 0, 0, color, -Math.PI/2, 0); walkOn("lotpave");      // (round 67: the rounding is past the lot's rects: stood on as drawn, 06)
}
// a painted line from (x0,z0) to (x1,z1) on flat paving
function stripe(x0,z0,x1,z1,w,color,y){
  const L=Math.hypot(x1-x0,z1-z0);
  push("paint", planeGeo(w, L, 0), (x0+x1)/2, (y===undefined?PAVE_T:y)+0.002, (z0+z1)/2,
       Math.atan2(x1-x0, z1-z0), color||WHITE_LINE, -Math.PI/2, 0);
}

/* ---- the interstate ---------------------------------------------------- */
(function interstate(){
  for(const [cx, x0, x1, dir] of [[HWY.nb, NB_X0, NB_X1, -1], [HWY.sb, SB_X0, SB_X1, 1]]){
    // the shoulders, and between them the travel lanes a shade darker: that
    // is where the binder is still on the stone. Side by side, not stacked:
    // a millimetre between layers is nothing to the depth buffer at 200 m
    roadRun("road", cx, HWY.zN, HWY.zS, x0-cx, -HWY.lane+0.2, PAVE_T, 0.40, "#9c9c9a");
    roadRun("road", cx, HWY.zN, HWY.zS, HWY.lane-0.2, x1-cx, PAVE_T, 0.40, "#9c9c9a");
    roadRun("road", cx, HWY.zN, HWY.zS, -HWY.lane+0.2, HWY.lane-0.2, PAVE_T, 0.40, "#8a8a88");
    // edge lines: yellow along the median; the white on the outside, and the rumble strips, wait for the
    // ramps (interstateEdges), which break them where they join
    const inner = dir<0 ? cx-HWY.lane : cx+HWY.lane;
    roadRun("paint", inner, HWY.zN, HWY.zS, -0.075, 0.075, PAVE_T+0.002, 1, YELLOW_LINE);
    // the lane line: ten-foot dashes on forty-foot centres
    for(let z=HWY.zN; z<HWY.zS-3.05; z+=12.2) layRibbon("paint", roadPts(cx, z, z+3.05), -0.075, 0.075, PAVE_T+0.002, 1, WHITE_LINE);
  }
})();

/* Mile markers every tenth of a mile, both sides. The rest area is at
   milepost 154; northbound counts up as you go north (toward -z). Placed
   once every ramp is laid (08b calls this after interstateEdges): one that
   would stand on a ramp, its taper or its speed-change lane is left out,
   the way a real one is moved off a ramp's paving. */
// any guide sign whose post stands on paving, or whose face hangs over a ramp, is a mistake: say so (run once, after
// every ramp is laid, from 08b)
function checkRoadSigns(){
  for(const S of GUIDE_SIGNS){ if(S.z<HWY.zN || S.z>HWY.zS) continue;
    const bad=S.posts.some(px=>onPave(px, S.z, 0.5)) || [-0.5, 0, 0.5].some(t=>onPave(S.x+t*S.w, S.z, -0.2));
    if(bad) console.warn("[sign on the road]", S.lines.join(" / "), S.x.toFixed(1), S.z.toFixed(1)); }
}
function mileMarkers(){
  const mm=(x, z, ry)=>{
    const mile=154+(-z)/1609.34;
    const tex=signTex(64,192,(c,W,H)=>{
      c.fillStyle=HWY_GREEN; c.fillRect(0,0,W,H);
      c.strokeStyle="#eceae2"; c.lineWidth=3; rrect(c,3,3,W-6,H-6,6); c.stroke();
      c.fillStyle="#eceae2";
      fitHwy(c,"79",W*0.7,34,W/2,34);
      fitHwy(c,ry===0?"N":"S",W*0.6,28,W/2,72);
      fitHwy(c,String(Math.floor(mile)),W*0.8,36,W/2,118);
      fitHwy(c,"."+String(Math.round((mile%1)*10)%10),W*0.7,30,W/2,156);
    });
    const y=roadY(z);
    bx("metal", 0.06,1.4,0.06, x, y+0.55, z+(ry===0?-0.06:0.06), 0.5, 0, "#9aa0a2");   // behind the plate
    bx("metal", 0.28,0.84,0.02, x, y+1.22, z+(ry===0?-0.02:0.02), 0.5, 0, "#7e8486");
    signPanel(0.26,0.80,tex, x, y+1.22, z+(ry===0?0.002:-0.002), ry);
  };
  for(let z=HWY.zN+60; z<1450; z+=160.9){
    if(Math.abs(z)<6) continue;
    for(const [x, zz, ry] of [[NB_X1+1.6, z, 0], [SB_X0-1.6, z+40, Math.PI]])
      if(!onPave(x-0.2, zz, 1.0) && !onPave(x+0.2, zz, 1.0)) mm(x, zz, ry);
  }
}

/* ---- the crossovers --------------------------------------------------------
   A paved cut through the median every so often (CROSSOVERS), level with
   the road on its berm across the swale, for the troopers and the plows.
   Each way in is signed for them and nobody else, on the median shoulder
   just before it: NO U TURN over AUTHORIZED VEHICLES ONLY, black on white.
   You can walk it or drive it all the same. */
(function crossovers(){
  const W=240, H=420;
  const tex=signTex(W, H, (c)=>{
    c.fillStyle="#f2f0ea"; rrect(c,0,0,W,H,14); c.fill();
    c.strokeStyle="#1a1a1a"; c.lineWidth=6; rrect(c,9,9,W-18,H-18,10); c.stroke();
    // the U-turn arrow: up the right, over the top, down the left to the head; the red ring and bar over it
    const cx=W/2, cy=W*0.52, r=W*0.13;
    c.strokeStyle="#1a1a1a"; c.lineWidth=W*0.07; c.lineCap="butt";
    c.beginPath(); c.moveTo(cx+r, cy+W*0.20); c.lineTo(cx+r, cy-W*0.02); c.arc(cx, cy-W*0.02, r, 0, Math.PI, true); c.lineTo(cx-r, cy+W*0.08); c.stroke();
    c.fillStyle="#1a1a1a"; c.beginPath(); c.moveTo(cx-r-W*0.09, cy+W*0.07); c.lineTo(cx-r+W*0.09, cy+W*0.07); c.lineTo(cx-r, cy+W*0.21); c.closePath(); c.fill();
    c.strokeStyle="#b3151b"; c.lineWidth=W*0.065;
    c.beginPath(); c.arc(cx, cy, W*0.33, 0, Math.PI*2); c.stroke();
    c.beginPath(); c.moveTo(cx-W*0.233, cy-W*0.233); c.lineTo(cx+W*0.233, cy+W*0.233); c.stroke();
    c.fillStyle="#1a1a1a";
    const t0=W*0.97;
    for(const [i,L] of ["AUTHORIZED","VEHICLES","ONLY"].entries()) fitHwy(c, L, W*0.80, H*0.085, W/2, t0+i*(H-t0-24)/3+(H-t0-24)/6);
  });
  const sign=(x, z, ry)=>{
    const y=roadY(z), f=ry===0?1:-1, sw=0.72, sh=1.26, cy=y+1.55+sh/2;
    bx("metal", 0.07, cy+sh/2-y-0.06, 0.07, x, (y+cy+sh/2-0.06)/2, z-f*0.07, 0.5, 0, "#a3a8aa");   // behind the plate
    bx("metal", sw, sh, 0.03, x, cy, z-f*0.018, 0.4, 0, "#8d9294");
    signPanel(sw, sh, tex, x, cy, z+f*0.002, ry);
    addCol(x-0.06, x+0.06, z-f*0.07-0.06, z-f*0.07+0.06, y-1, cy+sh/2);
  };
  for(const c of CROSSOVERS){
    paveRect("asphalt", SB_X1-0.05, NB_X0+0.05, c.z-c.hw, c.z+c.hw, "#9a9a98");
    sign(NB_X0-1.4, c.z+c.hw+4, 0);          // read by northbound traffic, coming from +z
    sign(SB_X1+1.4, c.z-c.hw-4, Math.PI);    // and southbound, from -z
  }
})();

/* ---- guide signs --------------------------------------------------------
   Green, white legend, a white border inset from the edge, on two
   galvanised posts with breakaway bases. Lettering is the plainest wide
   face the browser has. A sign that faces +z is read by northbound
   traffic, which comes from the south. */
const GUIDE_SIGNS=[];                         // (each one's posts and face, for checkRoadSigns once the ramps are all laid)
function guideSign(x, z, w, h, ry, lines, opts){
  opts=opts||{};
  const y0=(opts.y===undefined ? roadY(z) : opts.y);
  const clear=opts.clear||2.2;
  const tex=signTex(Math.round(w*80), Math.round(h*80), (c,W,H)=>{
    c.fillStyle=opts.bg||HWY_GREEN; rrect(c,0,0,W,H,Math.min(W,H)*0.06); c.fill();
    c.strokeStyle=opts.fg||"#eeece4"; c.lineWidth=Math.max(3,H*0.03);
    rrect(c,H*0.04,H*0.04,W-H*0.08,H-H*0.08,Math.min(W,H)*0.05); c.stroke();
    c.fillStyle=opts.fg||"#eeece4";
    if(opts.draw) opts.draw(c, W, H); else hwyLegend(c, W, H, lines, opts);
  });
  const f=ry===0?1:-1, cz=z;
  const top=y0+clear+h;
  const posts=opts.posts===undefined ? (w>2.4?2:1) : opts.posts;
  GUIDE_SIGNS.push({lines:lines, x:x, z:z, w:w, ry:ry, posts:Array.from({length:posts}, (_, k)=>posts===1 ? x : x+(k?1:-1)*w*0.32)});
  for(let k=0;k<posts;k++){
    const px= posts===1 ? x : x+(k?1:-1)*w*0.32;
    bx("metal", 0.12, top-y0-0.03, 0.12, px, (y0+top-0.03)/2, cz-f*0.115, 0.6, 0, "#a3a8aa");   // behind the plate, not through its face
    bx("concrete", 0.36, 0.20, 0.36, px, y0+0.06, cz-f*0.06, 0.4, 0, "#9a978f");
    addCol(px-0.1, px+0.1, cz-f*0.06-0.1, cz-f*0.06+0.1, y0-1, top);
  }
  bx("metal", w, h, 0.05, x, y0+clear+h/2, cz-f*0.03, 0.4, 0, "#8d9294");
  signPanel(w, h, tex, x, y0+clear+h/2, cz+f*0.002, ry);
}
(function highwaySigns(){
  const east=NB_X1+5.0, west=SB_X0-5.0;
  guideSign(east, 1250, 5.6, 2.6, 0, ["REST AREA","1/2 MILE"]);
  guideSign(east, 800, 5.2, 2.6, 0, ["REST AREA","NEXT RIGHT"]);
  // the blue services panel the state hangs under a rest area sign
  guideSign(east+0.1, 760, 3.0, 1.9, 0, ["RESTROOMS","VENDING · INFO"], {bg:"#1f4fa0", clear:1.6});
  guideSign(east, -1540, 4.4, 2.2, 0, ["Erie   37","N.Y. Line   54"]);     // past Edinboro's interchange (08b)
  guideSign(west, -380, 4.6, 2.2, Math.PI, ["Meadville   6","Pittsburgh   89"]);
  // speed limits, black on white
  const limit=(x,z,ry)=>guideSign(x, z, 0.92, 1.18, ry, ["SPEED","LIMIT","70"],
                                  {bg:"#ecebe4", fg:"#1a1a1a", clear:1.6, posts:1,
                                   draw:(c, W, H)=>{ fitHwy(c, "SPEED", W*0.72, H*0.12, W/2, H*0.21); fitHwy(c, "LIMIT", W*0.72, H*0.12, W/2, H*0.35); fitHwy(c, "70", W*0.72, H*0.36, W/2, H*0.66); }});
  limit(east, -1880, 0); limit(west, 640, Math.PI);          // (northbound: past Edinboro's on-ramp and its taper, not beside it)
  // on the ramp: where the trucks go and where the cars go
  guideSign(-85.2, 140, 2.4, 1.5, 0, ["TRUCKS","↑"], {y:0, clear:1.5, posts:1});
  guideSign(-68.6, 140, 2.4, 1.5, 0, ["CARS","↗"], {y:0, clear:1.5, posts:1});
  guideSign(-85.0, -168, 3.2, 2.2, 0, ["I-79 NORTH","Erie"], {y:0, clear:1.6});
  // and the one nobody reads until they need to
  const dne=signTex(240,240,(c,W,H)=>{
    c.fillStyle="#f2f0ea"; c.fillRect(0,0,W,H);
    c.fillStyle="#b3151b"; c.beginPath(); c.arc(W/2,H/2,W*0.46,0,7); c.fill();
    c.fillStyle="#f2f0ea"; c.fillRect(W*0.16,H*0.43,W*0.68,H*0.14);
    fitHwy(c,"DO NOT",W*0.6,H*0.13,W/2,H*0.30); fitHwy(c,"ENTER",W*0.6,H*0.13,W/2,H*0.71);
  });
  bx("metal",0.08,2.6,0.08, -82.2, 1.3, 112, 0.5, 0, "#a3a8aa");
  addCol(-82.3,-82.1,111.9,112.1,-1,2.6);
  signPanel(0.9,0.9,dne, -82.2, 2.2, 111.95, Math.PI);
})();

// the outside edge lines and their rumble strips, once the ramps have said where they join: the line
// dotted across each speed-change lane's mouth to its gore, the strips left off the whole junction
function interstateEdges(){
  for(const [cx, dir] of [[HWY.nb, -1], [HWY.sb, 1]]){
    const outer = dir<0 ? cx+HWY.lane : cx-HWY.lane, Z=MERGE_ZONES.filter(m=>Math.abs(m.outer-outer)<0.05);
    let z=HWY.zN;
    for(const m of Z.slice().sort((p,q)=>p.open[0]-q.open[0])){
      const [a,b]=m.open, [d0,d1]=m.dot;
      if(a>z+0.5) roadRun("paint", outer, z, a, -0.075, 0.075, PAVE_T+0.002, 1, WHITE_LINE);
      // the wide dotted line between the through lane and the speed-change lane: three feet on, nine off
      const n=Math.max(1, Math.round((d1-d0-0.9)/3.6)), st=(d1-d0-0.9)/n;
      for(let k=0;k<=n;k++){ const q=d0+k*st; paintRun(outer, q, outer, q+0.9, 0.20, WHITE_LINE); }
      z=Math.max(z, b); }
    if(z<HWY.zS-0.5) roadRun("paint", outer, z, HWY.zS, -0.075, 0.075, PAVE_T+0.002, 1, WHITE_LINE);
    // rumble strips cut into the outside shoulder, ghosted, but not where traffic crosses it to a ramp
    for(let q=HWY.zN; q<HWY.zS; q+=24){
      if(Z.some(m=>q+16>m.quiet[0]-6 && q<m.quiet[1]+6)) continue;
      const xs = dir<0 ? outer+1.0 : outer-1.0;
      layRibbon("soot", roadPts(xs, q, Math.min(q+16, HWY.zS)), -0.20, 0.20, PAVE_T+0.003, 1, "#30302e");
    }
  }
}

/* ---- the ramps ----------------------------------------------------------- */
// each widens out of the northbound shoulder along a taper, or narrows back into it, and is never laid over the lanes
(function ramps(){
  // (each ramp's far end is the truck lot's edge: paved two hand-breadths into the lot, which is laid over it, and its
  //  lines cut square where they reach that edge; rampPave's crossroad mouth does both, along x at the lot's end)
  // (round 66: its lines to a centimetre short of the edge; its paving on under the lot. They ran 15 cm in under the lot's paving,
  //  which hid them close to and let them flicker through it far off)
  const lotEnd=(zEdge, side)=>{ const f=()=>false; f.mouth={z:zEdge-side*3.835, e:3.7, meet:[], linesOnly:true}; return f; };
  RAMP_EXIT.meet =rampPave(RAMP_EXIT,  4.2, NB_X1, 1, "start", 110, "#9a9a98", lotEnd(SITE.truck.z1, 1));
  // REST AREA and the arrow, just past the gore's nose, in the grass between the road and the ramp (as 08b's EXIT 166)
  { const q=RAMP_EXIT.meet.nose || RAMP_EXIT.find(p=>p.x-4.2-NB_X1>3.0), z=q.z-3.0, xin=q.x-4.2;
    guideSign((NB_X1+xin)/2, z, 2.0, 1.5, 0, ["REST AREA","↗"], {clear:1.4, posts:1}); }
  // (the entrance's lane carries on to Edinboro's exit a hundred metres on: one auxiliary lane, no weave)
  RAMP_ENTRY.meet=rampPave(RAMP_ENTRY, 4.2, NB_X1, 1, "end", {to:EDIN.off[0].z, xo:EDIN.off[0].x+EDIN.rw}, "#9a9a98", lotEnd(SITE.truck.z0, -1));
})();

/* ---- the lots ----------------------------------------------------------- */
const ADA_SIGNS=[], ADA_TEX={};
(function lots(){
  const Tk=SITE.truck, Cr=SITE.car, Is=SITE.island;
  paveRect("lotpave", Tk.x0, Tk.x1, Tk.z0, Tk.z1, "#a8a8a6");
  paveRect("lotpave", Cr.x0, Cr.x1, Cr.z0, Cr.z1, "#b2b2b0");
  paveRect("lotpave", Is.x0, Is.x1, Is.z1, Tk.z1, "#acacaa");      // south link
  paveRect("lotpave", Is.x0, Is.x1, Tk.z0, Is.z0, "#acacaa");      // north link
  addZone(Tk.x0, Tk.x1, Tk.z0, Tk.z1, -1, 6, "TRUCK PARKING");
  addZone(Cr.x0, Cr.x1, Cr.z0, Cr.z1, -1, 4, "CAR PARKING");

  // ---- car stalls: two rows of ninety-degree stalls on a two-way aisle
  const C=CARLOT;
  for(let z=C.stallZ0; z<=C.stallZ1+0.01; z+=C.stallW){
    stripe(Cr.x0+0.3, z, C.aisle0, z, 0.11, WHITE_LINE);
    stripe(C.aisle1, z, Cr.x1-0.3, z, 0.11, WHITE_LINE);
  }
  /* accessible stalls by the walk (CARLOT.ada), each inside its own pair of
     lines: a blue field with the symbol on it, a hatched access aisle
     between each pair with NO PARKING across it, a sign at the head of
     every stall, and the curb painted blue the length of them */
  const zLine=k=>C.stallZ0+k*C.stallW, xa=C.aisle1, xb=Cr.x1-0.3;
  const isa=signTex(256,256,(c,W,H)=>{ c.clearRect(0,0,W,H); drawISA(c,W/2,H/2+8,150,"#f2f0ea"); });
  const noPark=signTex(512,128,(c,W,H)=>{ c.clearRect(0,0,W,H); c.fillStyle="#f2f0ea"; fitText(c,"NO PARKING",W*0.92,H*0.7,W/2,H/2,"700"); });
  const deco=(tex)=>new T.MeshStandardMaterial({map:tex, transparent:true, roughness:0.7, depthWrite:false,
                     polygonOffset:true, polygonOffsetFactor:-6, polygonOffsetUnits:-12});
  const isaMat=deco(isa), npMat=deco(noPark);
  const flat=(mat,w,h,x,z)=>{ const m=new T.Mesh(new T.PlaneGeometry(w,h), mat);
    m.rotation.order="YXZ"; m.rotation.set(-Math.PI/2, -Math.PI/2, 0); m.position.set(x, PAVE_T+0.004, z); scene.add(m); };
  const sign=signTex(240,360,(c,W,H)=>{ c.fillStyle="#f4f3ee"; c.fillRect(0,0,W,H); c.strokeStyle="#1f4fa0"; c.lineWidth=8; c.strokeRect(6,6,W-12,H-12);
    c.fillStyle="#1f4fa0"; c.fillRect(W*0.22,H*0.07,W*0.56,W*0.56); drawISA(c,W/2,H*0.07+W*0.29,W*0.44,"#f4f3ee");
    c.fillStyle="#1f4fa0"; fitText(c,"RESERVED",W*0.82,H*0.10,W/2,H*0.56,"700"); fitText(c,"PARKING",W*0.82,H*0.10,W/2,H*0.67,"700");
    c.fillStyle="#b3151b"; fitText(c,"PENALTY $50 – $200",W*0.84,H*0.065,W/2,H*0.80,"600");
    c.fillStyle="#222"; fitText(c,"Violators towed",W*0.7,H*0.05,W/2,H*0.89,"500"); });
  const van=signTex(240,90,(c,W,H)=>{ c.fillStyle="#1f4fa0"; c.fillRect(0,0,W,H); c.fillStyle="#f4f3ee";
    fitText(c,"VAN",W*0.6,H*0.38,W/2,H*0.30,"700"); fitText(c,"ACCESSIBLE",W*0.86,H*0.34,W/2,H*0.72,"700"); });
  for(const ky in C.ada){
    const k=+ky, kind=C.ada[k], za=zLine(k)+0.07, zb=zLine(k+1)-0.07, zc=(za+zb)/2;
    if(kind==="aisle"){
      // diagonal hatching clipped to the aisle, and the words across it
      // (held 4 cm inside the stall lines and the end bar, so the 45-degree
      // ends of the stripes never lie over another line)
      const za2=za+0.04, h=zb-za-0.08;
      for(let x0=xa-h; x0<xb; x0+=0.62){
        const t0=Math.max(0, xa+0.15-x0), t1=Math.min(h, xb-0.20-x0);
        if(t1-t0>0.15) stripe(x0+t0, za2+t0, x0+t1, za2+t1, 0.10, WHITE_LINE);
      }
      stripe(xb-0.06, za, xb-0.06, zb, 0.10, WHITE_LINE);
      flat(npMat, 2.4, 0.6, -30.6, zc);
      continue;
    }
    push("paint", planeGeo(xb-xa-0.05, zb-za, 0), (xa+xb)/2, PAVE_T+0.0015, zc, 0, "#2c56a8", -Math.PI/2, 0);
    flat(isaMat, 1.5, 1.5, -28.6, zc);
    ADA_SIGNS.push({z:zc, van:kind==="van"});
  }
  ADA_TEX.sign=sign; ADA_TEX.van=van;
  // crosswalks over the aisle to the walk, zebra
  for(const zc of [-14.5, 14.5]) for(let k=0;k<8;k++)
    push("paint", planeGeo(0.42, 2.8, 0), C.aisle0+0.6+k*1.05, PAVE_T+0.002, zc, 0, WHITE_LINE, -Math.PI/2, 0);
  // and an arrow down the aisle every so often: the lot runs north
  const arrow=(x,z,len)=>{
    stripe(x, z+len*0.5, x, z-len*0.2, 0.16, WHITE_LINE);
    const g=new T.ShapeGeometry(new T.Shape([new T.Vector2(-0.45,0), new T.Vector2(0.45,0), new T.Vector2(0,0.9)]));
    push("paint", g, x, PAVE_T+0.002, z-len*0.2, 0, WHITE_LINE, -Math.PI/2, 0);
  };
  for(const z of [-90,-45,25,70]) arrow((C.aisle0+C.aisle1)/2, z, 3.6);
  for(const z of [-120,-60,0,60]) arrow((TRUCKLOT.aisle0+TRUCKLOT.aisle1)/2, z, 4.6);

  // ---- truck stalls, angled off the aisle to the north-west
  const TL=TRUCKLOT, sa=Math.sin(TL.angle), ca=Math.cos(TL.angle);
  for(let z=TL.stallZ1; z>=TL.stallZ0; z-=TL.pitch){
    // to the lot's west edge, or its north curb, whichever it reaches first
    const L=Math.min((TL.aisle0-Tk.x0-0.6)/sa, (z-Tk.z0-6)/ca);         // (clear of the way in from the ramp, as the aisle's line is)
    if(L<2) continue;
    stripe(TL.aisle0, z, TL.aisle0-sa*L, z-ca*L, 0.14, WHITE_LINE);
  }
  stripe(TL.aisle0, Tk.z0+6, TL.aisle0, Tk.z1-6, 0.14, WHITE_LINE);
  // the lane they drive in, worn dark down the wheel paths
  for(const dx of [-1.0,1.0]){
    push("soot", planeGeo(1.1, Tk.z1-Tk.z0-12, 0), (TL.aisle0+TL.aisle1)/2+dx, PAVE_T+0.004,
         (Tk.z0+Tk.z1)/2, 0, "#3a3936", -Math.PI/2, 0);
  }
  // oil under where the trucks stand
  for(let z=TL.stallZ1-3; z>=TL.stallZ0; z-=TL.pitch){
    push("soot", planeGeo(2.0, 4.2, 0), TL.aisle0-sa*10, PAVE_T+0.005+((z|0)%5)*0.0005, z-ca*10, TL.angle,
         "#262522", -Math.PI/2, 0);
  }
  // ---- the island: curbed, grassed, planted
  const curb=(x0,x1,z0,z1)=>{ bx("concrete", x1-x0, 0.30, z1-z0, (x0+x1)/2, 0.0, (z0+z1)/2, 0.6, 0, "#a9a69e"); };
  curb(Is.x0, Is.x0+0.18, Is.z0+0.18, Is.z1-0.18); curb(Is.x1-0.18, Is.x1, Is.z0+0.18, Is.z1-0.18);   // between the ends
  curb(Is.x0, Is.x1, Is.z0, Is.z0+0.18); curb(Is.x0, Is.x1, Is.z1-0.18, Is.z1);
  addZone(Is.x0, Is.x1, Is.z0, Is.z1, -1, 4, "THE ISLAND");
  for(let z=Is.z0+8; z<Is.z1-6; z+=14.5){
    if(z>VENDHUT.apron.z0-3 && z<VENDHUT.apron.z1+3) continue;      // where the vending room stands (13b)
    FOREST.plant("lawn", -53+(hash2(z,1)-0.5)*3.0, z+(hash2(1,z)-0.5)*3, {scale:0.72+hash2(z,2)*0.25});
  }
  // curbs at the lot edges, broken where traffic goes in and out
  curb(Tk.x0-0.18, Tk.x0, Tk.z0+2, Tk.z1-2);
  curb(Cr.x1, Cr.x1+0.18, SITE.walk.z1, Cr.z1-2);
  /* Where a road meets a lot's edge its corners are rounded off in paving (filletPave), so there is no square notch of
     grass either side of it, and the curb runs on from where the rounding ends. The ramps meet the truck lot's two ends;
     the substation's drive leaves the car lot's east side. */
  const rampX=(P, z)=>{ for(let i=1;i<P.length;i++){ const a=P[i-1], b=P[i]; if((a.z-z)*(b.z-z)<=0) return lerp(a.x, b.x, (z-a.z)/((b.z-a.z)||1)); } return P[0].x; };
  const FR=2.8, RWr=4.2;
  for(const [P, ze, sz] of [[RAMP_EXIT, Tk.z1, 1], [RAMP_ENTRY, Tk.z0, -1]]){
    const xc=rampX(P, ze), xw=xc-RWr, xe=xc+RWr;
    filletPave(xw, ze, -1, sz, FR, "#a8a8a6"); filletPave(xe, ze, 1, sz, FR, "#a8a8a6");
    if(sz>0){ curb(Tk.x0, xw-FR, Tk.z1, Tk.z1+0.18); curb(xe+FR, Cr.x1, Tk.z1, Tk.z1+0.18); }
    else { curb(Tk.x0, xw-FR, Tk.z0-0.18, Tk.z0); curb(xe+FR, Cr.x1, Tk.z0-0.18, Tk.z0); } }
  { const zc=rampX(DRIVE.map(p=>({x:p.z, z:p.x})), Cr.x1), zn=zc-2.6, zs=zc+2.6;           // (the drive's z where it crosses x = Cr.x1)
    filletPaveX(Cr.x1, zn, -1, FR*0.8, "#b2b2b0"); filletPaveX(Cr.x1, zs, 1, FR*0.8, "#b2b2b0");
    curb(Cr.x1, Cr.x1+0.18, Cr.z0+0.18, zn-FR*0.8); curb(Cr.x1, Cr.x1+0.18, zs+FR*0.8, SITE.walk.z0); }
})();

/* ---- the walk, the plaza, the paths ------------------------------------- */
const PLAZA_Y=0.15;
(function walks(){
  const W=SITE.walk, P=SITE.plaza;
  // raised slabs: a 30 cm box whose top is the walking surface
  const slab=(x0,x1,z0,z1,c)=>{
    bx("concrete", x1-x0, 0.30, z1-z0, (x0+x1)/2, PLAZA_Y-0.15, (z0+z1)/2, 0.66, 0, c||"#c6c3bb");
    addFlat(x0-0.05, x1+0.05, z0-0.05, z1+0.05, PLAZA_Y);
  };
  slab(W.x0, W.x1, W.z0, -16.0);
  slab(W.x0, W.x1, 16.0, W.z1);
  // the curb cuts where the crosswalks land: a ramp down to the lot
  for(const [za,zb] of [[-16,-13],[13,16]]){
    const g=new FaceGeo().slab([V3(W.x0,PAVE_T+0.01,za),V3(W.x0,PAVE_T+0.01,zb),V3(W.x0+1.2,PLAZA_Y,zb),V3(W.x0+1.2,PLAZA_Y,za)],0.2,0.66).geo();
    push("concrete", g, 0,0,0, 0, "#bdb9b0");
    addRamp(W.x0, W.x0+1.25, za, zb, "x", W.x0, W.x0+1.2, PAVE_T, PLAZA_Y);
    slab(W.x0+1.2, W.x1, za, zb);
  }
  slab(W.x0, W.x1, -13, 13);
  slab(P.x0, P.x1, P.z0, P.z1, "#c9c6be");
  slab(P.x1, -5.0, P.z0, -5.65, "#c9c6be");            // to the lobby's side walls, not into them
  slab(P.x1, -5.0, 5.65, P.z1, "#c9c6be");
  // blue curb in front of the accessible stalls (photo 2)
  { const z0=CARLOT.stallZ0+35*CARLOT.stallW, z1=CARLOT.stallZ0+40*CARLOT.stallW;
    // (round 66: a painted box in a plain bucket, over the curb's face and 6 cm of its top, the top a few millimetres up. In the
    //  paint bucket its polygon offset brought its sides forward through the walk at a glance; its top lay in the walk's)
    bx("concrete", 0.10, 0.166, z1-z0, W.x0+0.025, PLAZA_Y-0.077, (z0+z1)/2, 0, 0, "#2b5fb8"); }
  // the sign at the head of each accessible stall, on a post at the walk's edge
  for(const s of ADA_SIGNS){
    const sx=W.x0+0.30;
    bx("paintm", 0.06, 2.20, 0.06, sx, PLAZA_Y+1.10-0.15, s.z, 0, 0, "#8d9194");
    signPanel(0.30, 0.45, ADA_TEX.sign, sx-0.04, PLAZA_Y+1.65, s.z, -Math.PI/2);
    if(s.van) signPanel(0.30, 0.11, ADA_TEX.van, sx-0.04, PLAZA_Y+1.31, s.z, -Math.PI/2);
    addCol(sx-0.05, sx+0.05, s.z-0.05, s.z+0.05, PLAZA_Y-0.3, PLAZA_Y+2.1);
  }
  for(const [ze,dir] of [[W.z0,-1],[W.z1,1]]){
    // (4 mm narrower than the walk, so its sides do not lie in the walk's where the two lap)
    const z2=ze+dir*1.6, g=new FaceGeo().slab([V3(W.x0+0.004,PLAZA_Y,ze),V3(W.x1-0.004,PLAZA_Y,ze),V3(W.x1-0.004,0.012,z2),V3(W.x0+0.004,0.012,z2)],0.3,0.66).geo();
    push("concrete", g, 0,0,0, 0, "#c3c0b8");
    addRamp(W.x0, W.x1, Math.min(ze,z2), Math.max(ze,z2), "z", ze, z2, PLAZA_Y, 0.012); }
  addZone(W.x0, W.x1, W.z0, W.z1, -1, 4, "THE WALK");
  addZone(P.x0, -5, P.z0, P.z1, -1, 5, "THE PLAZA");
  // paths across the lawn, flush with it: north to the picnic grove,
  // south round to the pet area, and the long way round the back
  const path=(pts, w)=>{
    const S=smoothPath(pts, 1.5);
    layRibbon("walkflat", S, -w/2, w/2, 0.035, 0.66, "#c3c0b8");
  };
  /* where a flush path meets a raised slab (the plaza, the walk's ends, the shelter's floor) it comes up a
     ramp, not against a 12 cm step: a sloped slab from the slab's edge (x,z), out along (dx,dz), its top
     buried a centimetre in the slab and its foot just over the path, the path starting under its foot */
  const curbRamp=(x, z, dx, dz, w, top, len)=>{
    const nx=-dz, nz=dx, a=V3(x-dx*0.01+nx*w/2, top, z-dz*0.01+nz*w/2), b=V3(x-dx*0.01-nx*w/2, top, z-dz*0.01-nz*w/2);
    const c=V3(x+dx*len-nx*w/2, 0.040, z+dz*len-nz*w/2), d=V3(x+dx*len+nx*w/2, 0.040, z+dz*len+nz*w/2);
    push("concrete", new FaceGeo().slab([a,b,c,d], 0.30, 0.66).geo(), 0,0,0, 0, "#c3c0b8");
    if(Math.abs(dx)>0.5) addRamp(Math.min(x, x+dx*len)-0.02, Math.max(x, x+dx*len)+0.02, z-w/2, z+w/2, "x", x, x+dx*len, top, 0.035);
    else addRamp(x-w/2, x+w/2, Math.min(z, z+dz*len)-0.02, Math.max(z, z+dz*len)+0.02, "z", z, z+dz*len, top, 0.035); };
  // (each ends somewhere: the grove's at the shelter's slab, the pet area's in
  // a round pad by the bag dispenser, the loop back at the plaza; and each
  // end of the walk by the lot runs on, the north to the shelter through the
  // grove, the south to the pet area)
  // (each path leaves a ramp square to its foot and as wide as it, a metre or so straight before it bends: a path
  // that set off already turning met the ramp's foot askew, a wedge and a notch at each side)
  curbRamp(-14, P.z0, 0, -1, 2.2, PLAZA_Y, 1.3);  path([{x:-14,z:-20.1},{x:-14,z:-21.5},{x:-13,z:-26},{x:-9,z:-36},{x:-1,z:-46},{x:7,z:-54},{x:10.0,z:-57.0},{x:11.3,z:-57.0}], 2.2);
  curbRamp(12.6, -57.0, -1, 0, 2.2, 0.15, 1.3);
  curbRamp(-14, P.z1, 0, 1, 2.0, PLAZA_Y, 1.3);   path([{x:-14,z:20.1},{x:-14,z:21.5},{x:-12,z:28},{x:-6,z:40},{x:2,z:52},{x:7.5,z:62},{x:10.8,z:65.4}], 2.0);
  push("walkflat", discGeo(1.45, 32, 0.66), 12.6, 0.041, 66.6, 0, "#c3c0b8");
  curbRamp(-5.0, -17.8, 1, 0, 1.8, PLAZA_Y, 1.3); curbRamp(-5.0, 17.8, 1, 0, 1.8, PLAZA_Y, 1.3);
  path([{x:-3.9,z:-17.8},{x:-2.7,z:-17.8},{x:4,z:-20.6},{x:12,z:-20},{x:16,z:-10},{x:17,z:0},{x:16,z:10},{x:12,z:20},{x:4,z:20.6},{x:-2.7,z:17.8},{x:-3.9,z:17.8}], 1.8);
  path([{x:-23.75,z:W.z0-1.55},{x:-23.75,z:W.z0-2.15},{x:-22.6,z:-111.6},{x:-18,z:-112.6},{x:-11,z:-109.5},{x:-4,z:-104},{x:6,z:-98.5},{x:13.5,z:-90},{x:18.6,z:-79},{x:19.2,z:-70},{x:15.4,z:-64.6},{x:15.4,z:-63.3}], 2.0);
  curbRamp(15.4, -62.1, 0, -1, 2.0, 0.15, 1.3);
  path([{x:-23.75,z:W.z1+1.55},{x:-23.75,z:W.z1+2.15},{x:-21,z:78.5},{x:-12,z:79.5},{x:-1,z:76},{x:7,z:70.5},{x:11.2,z:67.9}], 2.0);
})();

/* ---- lights: the mushroom posts round the walks, taller poles in the lots --
   A grey pole, a flat round hat, a lit drum under it. The lens glows from
   the clock; the light itself is a pool lamp when it is near enough to
   matter, and a faint disc on the ground when it is not. */
bucketOf("lamplens", ()=>emitMat(0xffd7a0, 0.9, "warm", "site"));
bucketOf("lightpool",()=>{ const m=new T.MeshBasicMaterial({color:0xffd9a8, map:TEX.soot, transparent:true,
                          opacity:0, depthWrite:false, blending:T.AdditiveBlending,
                          polygonOffset:true, polygonOffsetFactor:-6, polygonOffsetUnits:-12});
                          GLOW.push({m:m, basic:true, max:0.30, circ:"site"}); return m; });
function lampPost(x, z, h, y0){
  const y=y0===undefined ? 0 : y0;
  const big=h>6;
  if(big){ cyl("concrete", 0.32,0.36,0.6,12, x, y+0.25, z, "#a6a39b"); }
  cyl("paintm", big?0.075:0.06, big?0.11:0.08, h, 10, x, y+h/2, z, "#8a8f91");
  cyl("paintm", 0.10,0.10,0.10,10, x, y+h+0.02, z, "#7c8183");
  cyl("lamplens", 0.17,0.17,0.24,14, x, y+h+0.19, z, "#ffffff");
  cyl("paintm", 0.40,0.24,0.08,18, x, y+h+0.35, z, "#8d9294");          // the hat
  cyl("paintm", 0.10,0.22,0.06,14, x, y+h+0.42, z, "#868b8d");
  addCol(x-0.12, x+0.12, z-0.12, z+0.12, y-0.5, y+h);
  LAMPS.push({x:x, y:y+h+0.1, z:z, color: big?0xffc98a:0xffdcb0, intensity: big?1.25:0.95,
              dist: big?26:18, decay:1.5, mothy:true, circ:"site", noPool:true});      // (noPool: it has its own disc, below; 16's LAMP_POOLS leaves it)
  push("lightpool", discGeo(big?8.5:5.5, 24, 0), x, y+0.045, z, 0, big?"#ffc98a":"#ffe2b8");
}
(function lights(){
  for(let z=-96; z<=72; z+=24) if(Math.abs(z)>18) lampPost(-22.2, z, 4.6, PLAZA_Y);
  for(const [x,z] of [[-18.5,-17.5],[-18.5,17.5],[-9,-18],[-9,18],[10,-26],[14,22]])
    lampPost(x, z, 4.6, x<-6?PLAZA_Y:0);
  for(let z=-118; z<=78; z+=33) lampPost(-53, z+6, 8.6, 0);
  for(let z=-140; z<=100; z+=40) lampPost(-91.2, z, 8.6, 0);
})();

/* ---- the planting round the lots ---------------------------------------- */
(function planting(){
  // the mown strip between the road and the truck lot
  for(const z of [-132,-84,-30,22,74]) FOREST.plant("lawn", -96+(hash2(z,3)-0.5)*4, z, {scale:0.8+hash2(z,4)*0.2});
  // south lawn, east of the walk: a pin oak, two spruce, a crabapple or two
  FOREST.plant("lawn", 2, 44, {scale:0.95});
  FOREST.plant("lawn", 22, 76, {scale:1.05});
  FOREST.plant("spruce", -7.0, 27.5, {scale:0.9});              // beside the path to the pet area, not on it
  FOREST.plant("spruce", 21, 34, {scale:1.0});
  FOREST.plant("sapling", -16, 58, {scale:0.8, color:"#627e3e", autumn:"#c8342a"});
  FOREST.plant("sapling", -2, 30, {scale:0.7, color:"#688242", autumn:"#d9a62c"});
  // by the building: a maple each side of the plaza, the one with the flag
  FOREST.plant("lawn", -18, -29, {scale:0.85});
  FOREST.plant("lawn", 24, -6, {scale:1.1});
  FOREST.plant("spruce", 24, 16, {scale:0.8});
})();

/* ---- the beds in front of the pavilion --------------------------------
   River rock, a few boulders the size of a sheep, clipped shrubs in round
   lumps, the way every rest area in the state is landscaped (photos 1, 2). */
(function beds(){
  const bed=(x0,x1,z0,z1,y)=>{
    push("bed", planeGeo(x1-x0, z1-z0, 0.95), (x0+x1)/2, y+0.012, (z0+z1)/2, 0, "#a89f92", -Math.PI/2, 0);
    KEEP_OFF.push({x0:x0, x1:x1, z0:z0, z1:z1});
    // a steel edging strip round it
    // the long runs past the corners, the short ones between them
    for(const [a,b,c2,d] of [[x0-0.022,x1+0.022,z0,z0],[x0-0.022,x1+0.022,z1,z1],[x0,x0,z0+0.015,z1-0.015],[x1,x1,z0+0.015,z1-0.015]])
      bx("paintm", Math.max(0.03,b-a), a===b?0.054:0.06, Math.max(0.03,d-c2), (a+b)/2, y+(a===b?0.027:0.03), (c2+d)/2, 0, 0, "#3a3a36");
  };
  const boulder=(x,z,s,y,seed)=>{
    push("rock", rockGeo(s, seed), x, y+s*0.32, z, seed, "#aaa498");
    addCol(x-s*0.8, x+s*0.8, z-s*0.8, z+s*0.8, y, y+s*0.8);
  };
  const Y=PLAZA_Y;
  bed(-20.6,-15.0, -15.5,-4.5, Y); bed(-20.6,-15.0, 4.5,15.5, Y);
  bed(-12.5,-7.5, -16.5,-11.0, Y); bed(-12.5,-7.5, 11.0,16.5, Y);
  boulder(-19.0,-12.5,0.9,Y,3); boulder(-16.4,-7.0,0.7,Y,5); boulder(-18.8,9.6,1.0,Y,7);
  boulder(-16.0,13.2,0.65,Y,9); boulder(-10.6,-14.8,0.75,Y,11); boulder(-9.4,13.4,0.85,Y,13);
  for(const [x,z] of [[-17.6,-10.4],[-19.4,-6.4],[-15.8,-13.8],[-17.4,6.8],[-19.6,12.6],[-15.6,10.4],
                      [-11.2,-12.4],[-8.6,-15.4],[-11.4,12.6],[-8.4,15.2]])
    FOREST.plant("bush", x, z, {y:Y, scale:0.85+hash2(x,z)*0.4, solid:false, lean:false});
  // a boulder or two out on the lawn, because a glacier left them there
  boulder(26,-34,1.4,0,21); boulder(-4,62,1.2,0,23); boulder(-97,-44,1.6,0,25); boulder(30,48,1.1,0,27);
})();
