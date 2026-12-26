/* REST AREA · 18z9-fireworks.js (round 67, phase 9)
   Fireworks over the lake. You buy them at the fireworks store's counter (paid from the slots' wallet,
   SLOTS.credits), carry them (FW.bag, listed bottom left), set the next one down with V (Shift+V in zombie mode,
   where V is the knife) at night, out of doors, on a dock or on ground by the water, and light it with E. Every
   Saturday at 22:00 the town puts on a show from a barge moored off Lakeside Park's dock.
   Nothing here is a light. The stars are one Points (FW_STARS, 4,096) whose places are worked out on the card from
   when and where each was thrown, so a frame uploads only the stars of a new burst; the smoke is a second Points.
   A burst lights the water and the sky through 03's FW_U (the brightest of the last second, fading), read by 14n's
   water and added to hemi and amb by FW.light (from 19, after the weather; nothing underground); two LAMPS entries
   (fire lamps, as 21's BOOM) flash the ground close to. In zombie mode every lift-off and burst draws the dead
   (FW_LURES, read by 21's lureFor), and a salute knocks the near ones down (ZOMBIE.knock).
   Hooks: FW.key in 17's keydown chain (after LDARTS), updateFireworks from 18e's updateGames, FW.light from 19,
   FW.on in 21's atGame while the box is open. FW.debug.show() starts the show now. */
const FW_LURES=[];
const FW={on:false, bag:[], spark:0, items:[], show:null, debug:{}};
(function fireworks(){
  const NS=4096, NM=512, G=9.8;
  const frand=Math.random;
  /* ---- the stars ---- */
  const VS=`
uniform float uTime, uScale, uMax, uFogN, uFogF, uSmoke;
attribute vec3 aV; attribute vec4 aT; attribute vec3 aC;
varying vec3 vC; varying float vA;
void main(){
  float age=uTime-aT.x, life=aT.y;
  if(age<0.0 || age>life){ gl_Position=vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize=0.0; vA=0.0; vC=vec3(0.0); return; }
  float k=max(abs(aT.z), 0.05), e=(1.0-exp(-k*age))/k;
  vec3 g=vec3(0.0, -${G.toFixed(1)}*(1.0-1.12*uSmoke), 0.0);
  vec3 p=position+g*age/k+(aV-g/k)*e;
  vec4 mv=modelViewMatrix*vec4(p, 1.0);
  gl_Position=projectionMatrix*mv;
  float f=1.0-age/life, d=-mv.z;
  float sz=aT.w*(1.0+uSmoke*age*0.8);
  gl_PointSize=clamp(sz*uScale/max(d, 1.0), 1.0, uMax);
  float tw=1.0;
  if(aT.z<0.0) tw=step(0.45, fract(sin(dot(position.xz, vec2(12.9898, 78.233))+floor(age*14.0)*3.17)*43758.5));
  float fog=smoothstep(uFogN, uFogF, d);
  vA=(uSmoke>0.5 ? f*0.30 : pow(f, 1.3)*tw)*(1.0-fog);
  vC=uSmoke>0.5 ? aC : mix(aC, vec3(1.0, 0.94, 0.82), exp(-age*7.0));
}`;
  const FS=`
varying vec3 vC; varying float vA;
void main(){ float r=length(gl_PointCoord-0.5); float a=smoothstep(0.5, 0.12, r)*vA; if(a<0.004) discard; gl_FragColor=vec4(vC, a); }`;
  const mk=(n, smoke, max)=>{
    const g=new T.BufferGeometry(), P=new Float32Array(n*3), V=new Float32Array(n*3), A=new Float32Array(n*4), C=new Float32Array(n*3);
    for(let i=0;i<n;i++) A[i*4]=-1e6;
    const at=(a, s)=>{ const b=new T.BufferAttribute(a, s); b.setUsage(T.DynamicDrawUsage); return b; };
    g.setAttribute("position", at(P, 3)); g.setAttribute("aV", at(V, 3)); g.setAttribute("aT", at(A, 4)); g.setAttribute("aC", at(C, 3));
    g.boundingSphere=new T.Sphere(new T.Vector3(), 1e5);
    const m=new T.ShaderMaterial({vertexShader:VS, fragmentShader:FS, transparent:true, depthWrite:false,
      blending:smoke ? T.NormalBlending : T.AdditiveBlending,
      uniforms:{uTime:{value:0}, uScale:{value:600}, uMax:{value:max}, uFogN:{value:60}, uFogF:{value:1500}, uSmoke:{value:smoke ? 1 : 0}}});
    const pts=new T.Points(g, m); pts.frustumCulled=false; pts.visible=false; pts.renderOrder=smoke ? 5 : 6; pts.name=smoke ? "fw-smoke" : "fw-stars";
    pts.userData.noCull=true; pts.userData.warmShow=true; pts.matrixAutoUpdate=false;
    scene.add(pts);
    return {pts:pts, g:g, m:m, P:P, V:V, A:A, C:C, n:n, i:0, lo:1e9, hi:-1, wrap:false, last:-1e6};
  };
  const ST=mk(NS, false, 6), SM=mk(NM, true, 24);
  let now=0;
  // one star: from (x, y, z) at v, for life seconds, drag k (negative twinkles), size in metres-ish, colour
  function put(B, x, y, z, vx, vy, vz, life, k, sz, r, g, b){
    const i=B.i; B.i=(B.i+1)%B.n; if(B.i===0) B.wrap=true;
    B.P[i*3]=x; B.P[i*3+1]=y; B.P[i*3+2]=z; B.V[i*3]=vx; B.V[i*3+1]=vy; B.V[i*3+2]=vz;
    B.A[i*4]=now; B.A[i*4+1]=life; B.A[i*4+2]=k; B.A[i*4+3]=sz; B.C[i*3]=r; B.C[i*3+1]=g; B.C[i*3+2]=b;
    if(i<B.lo) B.lo=i; if(i>B.hi) B.hi=i; B.last=Math.max(B.last, now+life);
  }
  const star=(x, y, z, vx, vy, vz, life, k, sz, c)=>put(ST, x, y, z, vx, vy, vz, life, k, sz, c[0], c[1], c[2]);
  const puff=(x, y, z, sz)=>{ const s=0.16+frand()*0.06; put(SM, x, y, z, (frand()-0.5)*0.8, 0.3+frand()*0.4, (frand()-0.5)*0.8, 6+frand()*4, 0.6, sz, s, s, s*1.05); };
  function flush(B){
    if(B.hi<0){ B.wrap=false; return; }
    const lo=B.wrap ? 0 : B.lo, hi=B.wrap ? B.n-1 : B.hi;
    for(const [nm, s] of [["position", 3], ["aV", 3], ["aT", 4], ["aC", 3]]){ const a=B.g.attributes[nm]; a.updateRange.offset=lo*s; a.updateRange.count=(hi-lo+1)*s; a.needsUpdate=true; }
    B.lo=1e9; B.hi=-1; B.wrap=false;
  }
  /* ---- colours and bursts ---- */
  const FWC={red:[1, 0.22, 0.14], green:[0.3, 1, 0.38], blue:[0.36, 0.5, 1], gold:[1, 0.72, 0.28], silver:[0.86, 0.88, 1],
             purple:[0.78, 0.36, 1], white:[1, 0.96, 0.9], amber:[1, 0.5, 0.12]};
  const PAL=["red", "green", "blue", "gold", "silver", "purple"];
  const sph=()=>{ const u=frand()*2-1, a=frand()*Math.PI*2, s=Math.sqrt(1-u*u); return [s*Math.cos(a), u, s*Math.sin(a)]; };
  const later=[];
  const LIT={p:FW_U.uFwP.value, c:FW_U.uFwC.value, s:0, col:[0, 0, 0]};
  function glow(x, y, z, s, c){ if(s>LIT.s){ LIT.s=s; LIT.p.set(x, y, z, s); LIT.col=c; } }
  function burst(kind, x, y, z, s, c){
    const C=FWC[c]||FWC.gold, n=(m)=>Math.round(m*(0.5+0.5*s));
    const ball=(N, sp, life, k, sz, cc)=>{ for(let i=0;i<N;i++){ const d=sph(), v=sp*(0.88+frand()*0.24); star(x, y, z, d[0]*v, d[1]*v, d[2]*v, life*(0.85+frand()*0.3), k, sz, cc); } };
    if(kind==="peony") ball(n(130), 13*s, 2.0, 1.0, 0.55, C);
    else if(kind==="chrys"){ ball(n(160), 15*s, 2.6, 1.3, 0.5, C); ball(n(50), 15*s, 1.6, 1.3, 0.35, FWC.gold); }
    else if(kind==="willow") ball(n(130), 11*s, 4.6, 0.55, 0.45, [0.95, 0.62, 0.24]);
    else if(kind==="crackle") ball(n(70), 9*s, 1.5, -1.2, 0.4, FWC.silver);
    else if(kind==="ring"){ const ax=sph(), u=new T.Vector3(...ax), a=new T.Vector3(1, 0, 0).cross(u).normalize(), b=u.clone().cross(a);
      for(let i=0;i<n(70);i++){ const t=i/n(70)*Math.PI*2, d=a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)), v=12*s;
        star(x, y, z, d.x*v, d.y*v, d.z*v, 2.0, 1.0, 0.55, C); } }
    else if(kind==="palm"){ for(let a=0;a<7;a++){ const t=a/7*Math.PI*2+frand()*0.3, up=0.25+frand()*0.35, dx=Math.cos(t)*(1-up), dz=Math.sin(t)*(1-up);
        for(let i=0;i<12;i++){ const v=(7+i*0.8)*s; star(x, y, z, dx*v, up*v+2, dz*v, 2.4, 0.9, 0.6, FWC.gold); } } }
    else if(kind==="crossette"){ const N=16, T0=now;
      for(let i=0;i<N;i++){ const d=sph(), v=14*s, vx=d[0]*v, vy=d[1]*v, vz=d[2]*v; star(x, y, z, vx, vy, vz, 0.8, 1.0, 0.6, C);
        later.push({t:T0+0.78, fn:()=>{ const k=1.0, age=0.78, e=(1-Math.exp(-k*age))/k, gy=-G;
          const px=x+vx*e, pz=z+vz*e, py=y+gy*age/k+(vy-gy/k)*e;
          for(let j=0;j<4;j++){ const q=sph(), w=7*s; star(px, py, pz, vx*0.3+q[0]*w, vy*0.3+q[1]*w, vz*0.3+q[2]*w, 1.4, 1.1, 0.45, C); } }}); } }
    else if(kind==="salute"){ ball(40, 18, 0.35, 2.0, 0.6, FWC.white); }
    else ball(n(60), 9*s, 1.6, 1.0, 0.45, C);                                   // (a small one: a rocket's, a cake's)
    for(let i=0;i<Math.round(6*s);i++) puff(x+(frand()-0.5)*6*s, y+(frand()-0.5)*4*s, z+(frand()-0.5)*6*s, 7+frand()*5);
    const L=kind==="salute" ? 1.6 : kind==="small" || kind==="crackle" ? 0.45 : 1.0*s;
    glow(x, y, z, L, kind==="salute" ? FWC.white : C);
    const gy=standY(x, z, 0.4); if(y-gy<40){ const LP=FW.lamp[1]; LP.x=x; LP.y=y; LP.z=z; LP.color=new T.Color(...C).getHex(); LP.mod.v=Math.max(LP.mod.v, L); }
    snd.burst(x, y, z, kind, s);
    if(typeof ZOMBIE!=="undefined" && ZOMBIE.on){ FW_LURES.push({x:x, y:gy, z:z, left:6, r:60});
      if(kind==="salute" && y-gy<6 && ZOMBIE.knock) ZOMBIE.knock(x, gy, z); }
  }
  /* ---- shells in flight (a few; worked out here, each drawing its own trail of sparks) ---- */
  const SHELLS=[];
  function shell(x, y, z, v, tilt, fuse, kind, s, c, trail){
    const a=frand()*Math.PI*2, t=tilt*frand();
    SHELLS.push({x:x, y:y, z:z, vx:Math.sin(t)*Math.cos(a)*v, vy:Math.cos(t)*v, vz:Math.sin(t)*Math.sin(a)*v, t:0, fuse:fuse, kind:kind, s:s, c:c, trail:trail||"gold"});
    snd.launch(x, y, z, s); const LP=FW.lamp[0]; LP.x=x; LP.y=y+0.6; LP.z=z; LP.mod.v=Math.max(LP.mod.v, 0.6);
    puff(x, y+1, z, 3);
    if(typeof ZOMBIE!=="undefined" && ZOMBIE.on) FW_LURES.push({x:x, y:y, z:z, left:6, r:60});
  }
  function stepShells(dt){
    for(let i=SHELLS.length-1;i>=0;i--){ const S=SHELLS[i]; S.t+=dt;
      S.vy-=G*dt*0.9; S.x+=S.vx*dt; S.y+=S.vy*dt; S.z+=S.vz*dt;
      const tc=FWC[S.trail]||FWC.gold;
      if(S.kind==="ball"){ star(S.x, S.y, S.z, 0, 0, 0, 0.22, 2, 0.55, FWC[S.c]||FWC.gold); if(frand()<0.6) star(S.x, S.y, S.z, (frand()-0.5)*2, -1, (frand()-0.5)*2, 0.5, 1.5, 0.15, tc); }
      else { star(S.x, S.y, S.z, (frand()-0.5)*1.5, -2-frand()*2, (frand()-0.5)*1.5, 0.45+frand()*0.3, 1.6, 0.18, tc); }
      if(S.t>=S.fuse){ if(S.kind!=="ball") burst(S.kind, S.x, S.y, S.z, S.s, S.c); SHELLS.splice(i, 1); } }
  }
  /* ---- the catalogue: what each does once its fuse has burnt ---- */
  const CAT=[
    {id:"spark",    name:"SPARKLERS, A BOX OF EIGHT", price:0},
    {id:"fountain", name:"FOUNTAIN",                  price:10},
    {id:"candle",   name:"ROMAN CANDLE",              price:15},
    {id:"rocket",   name:"BOTTLE ROCKETS, A 3-PACK",  price:20},
    {id:"cake",     name:"25-SHOT CAKE",              price:60},
    {id:"rack",     name:"MORTAR RACK, 6 SHELLS",     price:120}];
  const NAME={}; for(const c of CAT) NAME[c.id]=c.name;
  const FWRUN={
    fountain:{len:30, step(I, t, dt){ const n=Math.floor(70*dt+frand());
      for(let i=0;i<n;i++){ const a=frand()*Math.PI*2, r=frand()*0.22, v=6+frand()*3.5; star(I.x, I.y+0.32, I.z, Math.cos(a)*r*v, v, Math.sin(a)*r*v, 1.1+frand()*0.6, 0.8, 0.12, frand()<0.3 ? FWC.white : FWC.gold); }
      if(frand()<dt*3) puff(I.x, I.y+0.8, I.z, 2.5);
      const LP=FW.lamp[0]; LP.x=I.x; LP.y=I.y+0.8; LP.z=I.z; LP.color=0xffb050; LP.mod.v=0.45+frand()*0.15; glow(I.x, I.y+2, I.z, 0.25, FWC.gold); }},
    candle:{len:11, at:[0.5, 1.8, 3.1, 4.4, 5.7, 7.0, 8.3, 9.6], fire(I, k){ shell(I.x, I.y+0.6, I.z, 20+frand()*3, 0.12, 1.7, "ball", 0.5, PAL[k%6], "amber"); }},
    rocket:{len:6, at:[0.3, 1.9, 3.5], fire(I){ shell(I.x, I.y+0.4, I.z, 36+frand()*4, 0.18, 1.6, "small", 0.8, PAL[(frand()*6)|0], "amber"); }},
    cake:{len:17, at:Array.from({length:25}, (_, k)=>0.4+k*0.62), fire(I, k){ shell(I.x+(frand()-0.5)*0.3, I.y+0.4, I.z+(frand()-0.5)*0.3, 28+frand()*4, 0.32, 1.4, k%5===4 ? "crackle" : "small", 0.7, PAL[(k*7)%6], "gold"); }},
    rack:{len:22, at:[0.4, 3.9, 7.4, 10.9, 14.4, 17.9], fire(I, k){ shell(I.x, I.y+0.5, I.z, 41+frand()*3, 0.06, 2.6, ["chrys", "peony", "willow", "crossette", "palm", "salute"][k], 1.0, PAL[(frand()*6)|0], "gold"); }}};
  /* ---- what you set down: a small pool of meshes (one each, its geometry swapped by kind), with the use to light it ---- */
  const GEO={}, mtl=new T.MeshStandardMaterial({vertexColors:true, roughness:0.7, metalness:0.05});
  { const E=(list, geo, x, y, z, c)=>list.push({geo:geo, matrix:new T.Matrix4().makeTranslation(x, y, z), color:new T.Color(c)});
    let L=[]; E(L, new T.CylinderGeometry(0.06, 0.11, 0.30, 10), 0, 0.15, 0, "#b8281e"); E(L, new T.CylinderGeometry(0.14, 0.14, 0.02, 12), 0, 0.01, 0, "#2a4a8a"); GEO.fountain=mergeEntries(L);
    L=[]; E(L, new T.CylinderGeometry(0.025, 0.025, 0.6, 8), 0, 0.42, 0, "#2a5a9a"); E(L, new T.CylinderGeometry(0.12, 0.14, 0.12, 10), 0, 0.06, 0, "#6a5a44"); GEO.candle=mergeEntries(L);
    L=[]; for(let k=0;k<3;k++) E(L, new T.CylinderGeometry(0.03, 0.03, 0.34, 8), (k-1)*0.08, 0.27, 0, ["#c42a1a", "#d8b02a", "#2a7a3a"][k]); E(L, new T.BoxGeometry(0.30, 0.10, 0.12), 0, 0.05, 0, "#4a3c2c"); GEO.rocket=mergeEntries(L);
    L=[]; E(L, new T.BoxGeometry(0.34, 0.22, 0.34), 0, 0.11, 0, "#8a1e1a"); E(L, new T.BoxGeometry(0.30, 0.01, 0.30), 0, 0.225, 0, "#1a1a1a"); GEO.cake=mergeEntries(L);
    L=[]; E(L, new T.BoxGeometry(0.62, 0.06, 0.42), 0, 0.03, 0, "#5a4a36"); for(let k=0;k<6;k++) E(L, new T.CylinderGeometry(0.075, 0.075, 0.42, 10), ((k%3)-1)*0.2, 0.27, ((k/3|0)-0.5)*0.2, "#3a3c3a"); GEO.rack=mergeEntries(L); }
  for(let k=0;k<6;k++){ const m=new T.Mesh(GEO.cake, mtl); m.visible=false; m.castShadow=false; m.userData.noCull=true; m.name="fw-item"; scene.add(m);
    const I={m:m, kind:null, st:"off", x:0, y:-1e4, z:0, t:0, k:0};
    I.use=addUse(0, 0, -1e4, "LIGHT THE FUSE", ()=>{ if(I.st!=="set") return; I.st="fuse"; I.t=0; snd.fizz(I.x, I.z); toast("THE FUSE TAKES. STAND BACK", "#ffd27a"); }, 1.4, ()=>I.st==="set");
    FW.items.push(I); }
  /* ---- the barge for the town's show, moored off Lakeside Park's dock ---- */
  const BG={x:1300, z:-1392, yaw:0.15};
  { const WY=LAKESIDE.WY!==undefined ? LAKESIDE.WY : EAST.wy, L=[], c=Math.cos(BG.yaw), s=Math.sin(BG.yaw);
    const E=(geo, lx, ly, lz, col)=>L.push({geo:geo, matrix:new T.Matrix4().makeRotationY(BG.yaw).setPosition(BG.x+lx*c+lz*s, WY+ly, BG.z-lx*s+lz*c), color:new T.Color(col)});
    E(new T.BoxGeometry(12.0, 1.1, 5.0), 0, 0.15, 0, "#3a3e40"); E(new T.BoxGeometry(11.8, 0.04, 4.8), 0, 0.72, 0, "#5a5446");
    for(let r=0;r<4;r++) for(let q=0;q<6;q++) E(new T.CylinderGeometry(0.09, 0.09, 0.6, 8), -3.6+r*2.4, 1.04, -1.25+q*0.5, "#2e302e");
    for(let r=0;r<4;r++) E(new T.BoxGeometry(0.9, 0.06, 3.2), -3.6+r*2.4, 0.77, 0, "#6a5a40");
    E(new T.BoxGeometry(1.6, 1.2, 1.4), 4.8, 1.34, 1.4, "#4a5a5c");
    for(const sx of [-5.9, 5.9]) for(const sz of [-2.4, 2.4]) E(new T.CylinderGeometry(0.12, 0.12, 0.5, 8), sx, 0.96, sz, "#c8a020");
    const m=new T.Mesh(mergeEntries(L), mtl); m.castShadow=false; m.receiveShadow=true; m.name="fw-barge"; m.matrixAutoUpdate=false; scene.add(m);
    addColOB(BG.x, BG.z, BG.yaw, 6.1, 2.6, WY-1.0, WY+1.9);
    BG.tubes=[]; for(let r=0;r<4;r++) BG.tubes.push([BG.x+(-3.6+r*2.4)*c, WY+1.35, BG.z-(-3.6+r*2.4)*s]); }
  FW.barge=BG;
  /* ---- the light: two fire lamps in 16's pool, and FW_U ---- */
  FW.lamp=[0, 1].map(()=>{ const L={x:0, y:-1e4, z:0, color:0xffb050, intensity:7, dist:45, decay:1.2, fire:true, mod:{v:0}, under:false, noPool:true}; LAMPS.push(L); return L; });
  /* ---- the sounds, on 20's context (nothing made per star) ---- */
  const snd=(()=>{ let NB=null;
    const ok=()=>typeof AUDIO!=="undefined" && AUDIO.on() && AUDIO.ctx();
    const pan=(x, z)=>{ const dx=x-camera.position.x, dz=z-camera.position.z, d=Math.hypot(dx, dz)||1, yw=player.yaw;
      return clamp((dx*Math.cos(yw)-dz*Math.sin(yw))/d, -1, 1)*0.8; };
    function noiseHit(at, dur, f, q, peak, p, type){ const C=AUDIO.ctx(); if(!NB) NB=AUDIO.noise(2.0, "white");
      const s=C.createBufferSource(); s.buffer=NB; const bf=C.createBiquadFilter(); bf.type=type||"lowpass"; bf.frequency.value=f; bf.Q.value=q;
      const g=C.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), at+0.006); g.gain.exponentialRampToValueAtTime(0.0001, at+dur);
      const sp=C.createStereoPanner ? C.createStereoPanner() : null; s.connect(bf); bf.connect(g);
      if(sp){ sp.pan.value=p; g.connect(sp); sp.connect(AUDIO.master()); } else g.connect(AUDIO.master());
      s.start(at, frand()*1.5, dur+0.05); }
    function thump(at, f0, dur, peak){ const C=AUDIO.ctx(), o=C.createOscillator(), g=C.createGain(); o.type="sine";
      o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f0*0.45, at+dur);
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), at+0.01); g.gain.exponentialRampToValueAtTime(0.0001, at+dur);
      o.connect(g); g.connect(AUDIO.master()); o.start(at); o.stop(at+dur+0.05); }
    const far=(x, y, z)=>Math.hypot(x-camera.position.x, y-camera.position.y, z-camera.position.z);
    return {
      launch(x, y, z, s){ if(!ok()) return; const d=far(x, y, z); if(d>2500) return; const v=1/(1+d*d/3000), at=AUDIO.ctx().currentTime+0.02+d/343;
        thump(at, 120, 0.25, 0.30*v*s); noiseHit(at+0.02, 0.9, 2600, 0.7, 0.06*v, pan(x, z), "bandpass"); },
      burst(x, y, z, kind, s){ if(!ok()) return; const d=far(x, y, z); if(d>3500) return;
        const v=1/(1+d/90), at=AUDIO.ctx().currentTime+0.02+d/343, lp=9000/(1+d/120), P=pan(x, z), big=kind==="salute" ? 2.2 : 1;
        noiseHit(at, 0.35*big, lp, 0.6, 0.5*v*s*big, P); thump(at, 70, 1.2*big, 0.45*v*s*big);
        if(kind==="crackle" || kind==="chrys" || kind==="willow") for(let i=0;i<14;i++) noiseHit(at+0.5+frand()*1.3, 0.03, Math.min(lp, 6000), 1, 0.08*v, P+(frand()-0.5)*0.3); },
      fizz(x, z){ if(!ok()) return; noiseHit(AUDIO.ctx().currentTime+0.02, 3.8, 4500, 1.5, 0.05, pan(x, z), "highpass"); } };
  })();
  /* ---- the HUD: what you carry; the box at the counter ---- */
  const bagEl=document.createElement("div");
  bagEl.style.cssText="position:fixed;left:22px;bottom:96px;z-index:11;font-family:Oswald,sans-serif;font-size:15px;letter-spacing:.12em;color:#ffd9a0;text-shadow:0 1px 3px #000;pointer-events:none;display:none;white-space:pre";
  const box=document.createElement("div");
  box.style.cssText="position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:20;background:rgba(18,14,12,.88);border:2px solid #b8241a;padding:18px 26px;font-family:Oswald,sans-serif;font-size:18px;letter-spacing:.1em;color:#efe6d6;display:none;white-space:pre;min-width:420px";
  document.body.appendChild(bagEl); document.body.appendChild(box);
  let sel=1;
  const credits=()=>SLOTS.credits;
  function drawHud(){
    const n={}; for(const k of FW.bag) n[k]=(n[k]||0)+1;
    const lines=Object.keys(n).map(k=>n[k]+" × "+NAME[k]); if(FW.spark) lines.push(FW.spark+" × SPARKLER");
    bagEl.style.display=lines.length ? "block" : "none";
    const vk=(typeof ZOMBIE!=="undefined" && ZOMBIE.on) ? "SHIFT+V" : "V";
    bagEl.textContent=lines.length ? "FIREWORKS  ·  "+vk+" SETS ONE DOWN\n"+lines.join("\n") : "";
  }
  function drawBox(){
    const z=typeof ZOMBIE!=="undefined" && ZOMBIE.on;
    box.textContent=(z ? "THE COUNTER. NOBODY AT THE REGISTER.\n\n" : "KAREN AT THE REGISTER\n\n")+
      CAT.map((c, i)=>(i===sel ? "▸ " : "  ")+c.name.padEnd(30, " ")+(c.price ? String(c.price).padStart(4, " ")+" CR" : "  FREE")).join("\n")+
      "\n\nYOU HAVE "+credits()+" CREDITS   ·   CARRYING "+FW.bag.length+" OF 6\n↑ ↓ CHOOSE   ·   ENTER BUY   ·   ESC DONE"; }
  function openBox(){ FW.on=true; sel=Math.max(1, Math.min(sel, CAT.length-1)); drawBox(); box.style.display="block"; }
  function closeBox(){ FW.on=false; box.style.display="none"; }
  function buy(){
    const c=CAT[sel], z=typeof ZOMBIE!=="undefined" && ZOMBIE.on;
    if(c.id==="spark"){ FW.spark+=8; toast(z ? "YOU TAKE A BOX OF SPARKLERS" : "KAREN: “SPARKLERS ARE ON THE HOUSE, HON”", "#ffd27a"); drawHud(); drawBox(); return; }
    if(FW.bag.length>=6){ toast("YOUR ARMS ARE FULL", "#ffb0a0"); return; }
    if(credits()<c.price){ toast(credits()<10 ? "KAREN: “TELL YOU WHAT. HAVE A BOX OF SPARKLERS”" : "NOT ENOUGH CREDITS", "#ffb0a0");
      if(credits()<10){ FW.spark+=8; drawHud(); } drawBox(); return; }
    SLOTS.add(-c.price); FW.bag.push(c.id);
    toast(z ? "YOU LEAVE "+c.price+" CREDITS BY THE REGISTER" : "KAREN: “"+["HAVE FUN, BE SAFE","DOWN BY THE WATER, OK?","THAT ONE'S A GOOD ONE"][(frand()*3)|0]+"”", "#ffd27a");
    drawHud(); drawBox(); }
  /* ---- the counter's use and the board on it (14m's counter) ---- */
  if(typeof FIREWORKS!=="undefined" && FIREWORKS.counter && FIREWORKS.store){
    const C=FIREWORKS.counter, FL=FIREWORKS.store.floor;
    addUse(920.6, C.z+0.95, FL, "BUY FIREWORKS", openBox);
    const bx=922.2, by=FL+0.995+0.17, bz=C.z-0.05;
    const bd=new T.Mesh(new T.BoxGeometry(0.46, 0.34, 0.025), new T.MeshStandardMaterial({color:0x3a2a20, roughness:0.8}));
    bd.position.set(bx, by, bz); bd.rotation.x=-0.12; scene.add(bd);
    const ft=new T.Mesh(new T.BoxGeometry(0.30, 0.03, 0.12), bd.material); ft.position.set(bx, FL+0.995+0.015, bz-0.03); scene.add(ft);
    const tex=signTex(512, 380, (c, W, H)=>{ c.fillStyle="#1d2a4a"; c.fillRect(0, 0, W, H); c.strokeStyle="#d8b02a"; c.lineWidth=8; c.strokeRect(10, 10, W-20, H-20);
      const L=["TOWN SHOW", "SATURDAY 10 PM", "OVER THE LAKE"], cols=["#d8b02a", "#e8dcc8", "#c8c0b0"];
      L.forEach((t, k)=>{ c.fillStyle=cols[k]; fitText(c, t, W*0.78, k ? H*0.13 : H*0.2, W/2, H*(0.3+k*0.22), "700"); }); });
    const f=signPanel(0.42, 0.30, tex, bx, by, bz+0.0125+0.012, 0, false, -0.12); f.position.y+=0.0015; }
  /* ---- setting down and lighting ---- */
  function placeOk(x, z, y){
    const D=DayNight.state.dark;
    if(D<0.55) return "WAIT TILL DARK";
    if(indoorsAt(x, z, y+0.5) || buriedAt(x, z, y+0.5)) return "NOT IN HERE";
    for(const r of ROOF_EXTRA) if(x>r[0] && x<r[2] && z>r[1] && z<r[3] && r[4]>y) return "NOT UNDER A ROOF";
    for(const d of LAKESIDE.docks) if(x>d.x0 && x<d.x1 && z>d.z0 && z<d.z1 && Math.abs(d.y-y)<0.4) return "";
    const sd=Terrain.lakeSD(x, z); if(sd<-0.5 || sd>8) return "TAKE IT DOWN TO THE WATER";
    return ""; }
  function setDown(){
    if(driving || seated || player.ladder || (typeof BOAT!=="undefined" && BOAT.on)) return false;
    if(!FW.bag.length){ if(!FW.spark) return false;
      if(FW.held>0){ toast("YOU HAVE ONE GOING", "#ffd27a"); return true; }
      if(DayNight.state.dark<0.4){ toast("WAIT TILL DARK", "#ffb0a0"); return true; }
      FW.spark--; FW.held=40; snd.fizz(player.pos.x, player.pos.z); toast("THE SPARKLER CATCHES", "#ffd27a"); drawHud(); return true; }
    const fx=-Math.sin(player.yaw), fz=-Math.cos(player.yaw), x=player.pos.x+fx*1.1, z=player.pos.z+fz*1.1, y=surfaceY(x, z, player.feetY+0.3);
    if(Math.abs(y-player.feetY)>0.5){ toast("NOT THERE", "#ffb0a0"); return true; }
    const why=placeOk(x, z, y); if(why){ toast(why, "#ffb0a0"); return true; }
    const I=FW.items.find(i=>i.st==="off"); if(!I){ toast("LIGHT WHAT YOU HAVE SET DOWN FIRST", "#ffb0a0"); return true; }
    const kind=FW.bag.shift(); I.kind=kind; I.st="set"; I.x=x; I.y=y; I.z=z; I.t=0; I.k=0;
    I.m.geometry=GEO[kind]; I.m.position.set(x, y+0.005, z); I.m.rotation.y=player.yaw; I.m.visible=true;
    I.use.x=x; I.use.z=z; I.use.y=y; toast(NAME[kind]+" SET DOWN · E TO LIGHT IT", "#ffd27a"); drawHud(); return true; }
  FW.key=(e)=>{
    if(FW.on){ if(e.type!=="keydown") return true;
      if(e.code==="ArrowUp"){ sel=(sel+CAT.length-1)%CAT.length; drawBox(); }
      else if(e.code==="ArrowDown"){ sel=(sel+1)%CAT.length; drawBox(); }
      else if((e.code==="Enter" || e.code==="NumpadEnter" || e.code==="Space") && !e.repeat) buy();
      else if(e.code==="Escape" || e.code==="KeyE" || e.code==="Tab") closeBox();
      return true; }
    if(e.code!=="KeyV" || e.repeat) return false;
    const z=typeof ZOMBIE!=="undefined" && ZOMBIE.on; if(z && !e.shiftKey) return false;
    if(!FW.bag.length && !FW.spark) return false;
    return setDown(); };
  /* ---- the town's show: Saturdays at 22:00, eight minutes, from the barge ---- */
  FW.weekday=()=>DayNight.weekday();
  function makeShow(seed){
    const r=_trng(seed), ev=[]; let t=2;
    const K=["peony", "chrys", "willow", "ring", "palm", "crossette", "peony", "chrys"];
    while(t<430){ ev.push({t:t, k:K[(r()*K.length)|0], c:PAL[(r()*6)|0], tube:(r()*4)|0, s:0.85+r()*0.3}); if(r()<0.25) ev.push({t:t+0.3, k:"peony", c:PAL[(r()*6)|0], tube:(r()*4)|0, s:0.8}); t+=2.0+r()*2.4; }
    for(t=430;t<468;t+=0.22+r()*0.2) ev.push({t:t, k:K[(r()*K.length)|0], c:PAL[(r()*6)|0], tube:(r()*4)|0, s:0.8+r()*0.3});
    for(let k=0;k<4;k++) ev.push({t:469+k*0.5, k:"salute", c:"white", tube:k, s:1});
    return {t:0, i:0, ev:ev, len:480}; }
  FW.debug.show=()=>{ FW.show=makeShow(7+((frand()*1000)|0)); return true; };
  let lastShowDay=-1;
  /* ---- every frame ---- */
  FW.update=(dt)=>{
    now+=dt;
    const dn=DayNight.state;
    // the show
    if(!FW.show && dn.day!==lastShowDay && DayNight.weekday()===6 && dn.hour>=22 && dn.hour<22.1 && WEATHER.rain<0.3 && !(typeof ZOMBIE!=="undefined" && ZOMBIE.on)){
      lastShowDay=dn.day; FW.show=makeShow(100+dn.day); }
    if(FW.show){ const S=FW.show; S.t+=dt;
      while(S.i<S.ev.length && S.ev[S.i].t<=S.t){ const E=S.ev[S.i++], p=BG.tubes[E.tube];
        shell(p[0], p[1], p[2], 44+E.s*4, 0.10, 2.6+E.s*0.3, E.k, E.s*1.25, E.c, "gold"); }
      if(S.t>S.len || (typeof ZOMBIE!=="undefined" && ZOMBIE.on)) FW.show=null; }
    // what is set down
    for(const I of FW.items){
      if(I.st==="fuse"){ I.t+=dt; if(frand()<0.8) star(I.x, I.y+0.25, I.z, (frand()-0.5)*1.2, 1+frand(), (frand()-0.5)*1.2, 0.3, 2, 0.06, FWC.gold);
        if(I.t>=4){ I.st="go"; I.t=0; I.k=0; const d=Math.hypot(player.pos.x-I.x, player.pos.z-I.z);
          if(d<2 && Math.abs(player.feetY-I.y)<1.5){ toast("TOO CLOSE", "#ff8a6a"); const k=4/(d||1); player.vx=(player.pos.x-I.x)*k; player.vz=(player.pos.z-I.z)*k; } } }
      else if(I.st==="go"){ const R=FWRUN[I.kind]; I.t+=dt;
        if(R.step) R.step(I, I.t, dt);
        if(R.at) while(I.k<R.at.length && R.at[I.k]<=I.t){ R.fire(I, I.k); I.k++; }
        if(I.t>R.len){ I.st="spent"; I.t=0; } }
      else if(I.st==="spent"){ I.t+=dt; if(I.t>20){ I.st="off"; I.m.visible=false; I.use.y=-1e4; } } }
    // a sparkler in your hand
    if(FW.held>0){ FW.held-=dt; const fx=-Math.sin(player.yaw), fz=-Math.cos(player.yaw);
      const x=player.pos.x+fx*0.45-fz*0.25, z=player.pos.z+fz*0.45+fx*0.25, y=player.feetY+1.12;
      const n=Math.floor(40*dt+frand()); for(let i=0;i<n;i++){ const d=sph(); star(x, y, z, d[0]*2.2, d[1]*2.2+0.4, d[2]*2.2, 0.25+frand()*0.35, 1.5, 0.04, frand()<0.4 ? FWC.white : FWC.gold); }
      const LP=FW.lamp[0]; LP.x=x; LP.y=y; LP.z=z; LP.color=0xffc070; LP.mod.v=Math.max(LP.mod.v, 0.18+frand()*0.06); }
    stepShells(dt);
    for(let i=later.length-1;i>=0;i--) if(later[i].t<=now){ const f=later[i].fn; later.splice(i, 1); f(); }
    for(let i=FW_LURES.length-1;i>=0;i--){ FW_LURES[i].left-=dt; if(FW_LURES[i].left<=0) FW_LURES.splice(i, 1); }
    // the light fades
    LIT.s*=Math.exp(-dt/0.6); if(LIT.s<0.01) LIT.s=0; LIT.p.w=LIT.s;
    for(const L of FW.lamp) L.mod.v=Math.max(0, L.mod.v-dt*4);
    // the draw: only while anything is in the air
    for(const B of [ST, SM]){ flush(B); const live=B.last>now; B.pts.visible=live;
      if(live){ const u=B.m.uniforms; u.uTime.value=now; u.uScale.value=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360));
        if(scene.fog){ u.uFogN.value=scene.fog.near; u.uFogF.value=scene.fog.far*1.6; } } }
  };
  // 19, after the weather: the sky and the water take the brightest burst of the last second; never underground
  FW.light=(bv)=>{
    const S=LIT.s;
    if(bv || S<=0){ FW_U.uFwP.value.w=0; FW_U.uFwT.value.set(0, 0, 0); return; }
    const p=LIT.p, d=Math.hypot(p.x-camera.position.x, p.y-camera.position.y, p.z-camera.position.z), D=DayNight.state.dark, f=S*D/(1+d/150);
    hemi.intensity+=f*0.35; amb.intensity+=f*0.12;
    FW_U.uFwC.value.set(LIT.col[0], LIT.col[1], LIT.col[2]);
    const t=0.05*f; FW_U.uFwT.value.set(LIT.col[0]*t, LIT.col[1]*t, LIT.col[2]*t); };
  FW.drawHud=drawHud; FW.cat=CAT; FW.buy=(id)=>{ const i=CAT.findIndex(c=>c.id===id); if(i<0) return false; sel=i; buy(); return true; };
  FW.setDown=setDown; FW.box=()=>FW.on;
})();
function updateFireworks(dt){ FW.update(dt); }
