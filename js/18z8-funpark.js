"use strict";
/* REST AREA · 18z8-funpark.js
   the rides at Lakeshore Fun Park (14ml): go-karts, bumper boats, batting
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   18z8 · THE RIDES
   `E` at the pit's gate, the boats' dock or a cage's door. While you ride,
   `FUN.on`: 17's keydown hands it E, Space, the mouse and the odd keys it
   must keep (and lets the movement keys through to `keys`), 17's
   fixedUpdate runs `FUN.step` in place of walking you, 19 runs
   `FUN.applyCam` (the chase view behind a kart or a boat) and 18e's
   updateGames runs `updateFun` every frame, ridden or not, for the karts
   and boats going round without you.

   GO-KARTS. Five laps from the third box on the grid against three others,
   after a count of three. W / S (or the arrows) the pedals, A / D the wheel.
   The track's walls are its own centre line: past 0.55 m inside its edge you
   are pushed back and scrubbed. The best lap is kept (localStorage
   `restarea.fun.lap`). Out of a race, the other three run laps on their own.
   BUMPER BOATS. Three minutes in the pool with four others: W / S the
   throttle, A / D the wheel, Space (or the mouse) the squirt gun on the bow.
   Every drop that lands in another boat counts; theirs on you count against.
   BATTING. Twenty pitches at the cage's speed. Look where it comes in (the
   bat's height follows your eyes) and swing with Space or the mouse. The
   timing sends it to left or right, the height under or over it; how far it
   would have gone is worked out as if the net were not there.
   ---------------------------------------------------------------------- */
const FUN={on:false, mode:null, ride:false, cam:false, karts:[], boats:[], me:null, panel:null, t:0, camYaw:0, camPitch:0.22,
           race:null, bout:null, bat:null, best:{lap:0, drive:0}};
(function funRides(){
  if(typeof FUNPARK==="undefined" || !FUNPARK.track) return;
  const FP=FUNPARK, U=FUN, Y=FP.Y, n=FP.track.length, L=FP.len;
  try{ U.best.lap=+(localStorage.getItem("restarea.fun.lap")||0); U.best.drive=+(localStorage.getItem("restarea.fun.drive")||0); }catch(e){}
  const kmat=new T.MeshStandardMaterial({vertexColors:true, roughness:0.55, metalness:0.15});
  const E=(list, geo, x, y, z, c, rx, ry, rz)=>list.push({geo:geo, matrix:new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx||0, ry||0, rz||0, "YXZ")), V3(1,1,1)), color:new T.Color(c)});
  const LOOKS=[{shirt:"#b8281e", h:0.82},{shirt:"#2a6a8a", h:0.96, female:true, long:true, hairStyle:"pony"},{shirt:"#d8a82a", h:0.76},{shirt:"#5a8a3a", h:1.0, beard:"#4a3020", beardStyle:"short"},
                 {shirt:"#8a3a6a", h:0.74, female:true, long:true},{shirt:"#3a3a5a", h:0.8}];
  const riderLook=(i)=>Object.assign({skin:SKINS[(i*3)%5], hair:HAIRS[(i*2+1)%6], pants:"#2a2e3a", shoes:"#2a2a2a", shorts:true}, LOOKS[i%LOOKS.length]);

  /* ---- a kart: a low tray on four wheels, the seat, the wheel, the engine behind on the right; +z forward ---- */
  const KCOL=["#c8281e","#2a5ab8","#d8a82a","#2a8a4a","#7a2a8a","#d8682a"];
  const kartGeo=(col)=>{ const M=[];
    E(M, rboxGeo(1.08, 0.07, 1.7, 0.02, 2), 0, 0.11, -0.02, "#2a2a2e");
    E(M, rboxGeo(0.86, 0.16, 0.5, 0.05, 2), 0, 0.2, 0.62, col); E(M, rboxGeo(0.5, 0.12, 0.34, 0.04, 2), 0, 0.27, 0.36, col);
    for(const s of [-1, 1]){ E(M, rboxGeo(0.2, 0.18, 0.9, 0.06, 2), s*0.52, 0.18, -0.02, col); E(M, new T.CylinderGeometry(0.025, 0.025, 1.2, 8), s*0.5, 0.15, 0.9, "#a8acb0", 0, 0, Math.PI/2);
      E(M, new T.CylinderGeometry(0.14, 0.14, 0.13, 16), s*0.56, 0.14, 0.58, "#1a1a1c", 0, 0, Math.PI/2); E(M, new T.CylinderGeometry(0.155, 0.155, 0.2, 16), s*0.6, 0.155, -0.6, "#1a1a1c", 0, 0, Math.PI/2);
      E(M, new T.CylinderGeometry(0.07, 0.07, 0.14, 10), s*0.565, 0.14, 0.58, "#a8acb0", 0, 0, Math.PI/2); E(M, new T.CylinderGeometry(0.08, 0.08, 0.21, 10), s*0.605, 0.155, -0.6, "#a8acb0", 0, 0, Math.PI/2); }
    E(M, new T.CylinderGeometry(0.03, 0.03, 1.3, 8), 0, 0.17, -0.96, "#a8acb0", 0, 0, Math.PI/2);
    E(M, rboxGeo(0.44, 0.08, 0.42, 0.04, 2), 0, 0.2, -0.28, "#1a1a1e"); E(M, rboxGeo(0.44, 0.48, 0.08, 0.04, 2), 0, 0.44, -0.5, "#1a1a1e", -0.25);
    E(M, new T.CylinderGeometry(0.018, 0.018, 0.5, 8), 0, 0.38, 0.28, "#3a3a3e", -1.0);
    E(M, new T.TorusGeometry(0.15, 0.02, 6, 18), 0, 0.53, 0.18, "#1a1a1e", -0.95);
    E(M, rboxGeo(0.3, 0.3, 0.32, 0.03, 2), 0.32, 0.32, -0.66, "#6a6a6e"); E(M, new T.CylinderGeometry(0.03, 0.03, 0.26, 8), 0.42, 0.36, -0.86, "#8a8a8e", 1.57);
    E(M, rboxGeo(0.24, 0.16, 0.012, 0.004, 1), 0, 0.3, 0.875, "#d8d0c0");
    const g=mergeEntries(M); return g; };
  const helmet=(P, col)=>{ const h=P.h, m=new T.Mesh(new T.SphereGeometry(0.135*h, 16, 12, 0, 6.283, 0, 1.95), new T.MeshStandardMaterial({color:col, roughness:0.3, metalness:0.1}));
    m.position.set(0, 0.13*h, 0.005); const v=new T.Mesh(new T.BoxGeometry(0.2*h, 0.06*h, 0.02), new T.MeshStandardMaterial({color:0x1a2a3a, roughness:0.1, metalness:0.4})); v.position.set(0, 0.11*h, 0.125*h); m.add(v);
    P.B[P.j.head].add(m); return m; };
  const seatPose=(P, t, kind, steer)=>{ poseP(P, "sit", 0, t); const B=P.B, J=P.j;
    if(kind==="kart"){ B[J.root].position.y=0.2; B[J.hpL].rotation.x=B[J.hpR].rotation.x=-1.42; B[J.knL].rotation.x=B[J.knR].rotation.x=0.38;
      B[J.spine].rotation.x=-0.18; B[J.shL].rotation.x=B[J.shR].rotation.x=-1.05; B[J.elL].rotation.x=B[J.elR].rotation.x=-0.62;
      B[J.shL].rotation.z=0.12-steer*0.2; B[J.shR].rotation.z=-0.12-steer*0.2; B[J.head].rotation.y=steer*0.3; }
    else { B[J.root].position.y=0.3; B[J.hpL].rotation.x=B[J.hpR].rotation.x=-1.25; B[J.knL].rotation.x=B[J.knR].rotation.x=0.9;
      B[J.shL].rotation.x=B[J.shR].rotation.x=-0.85; B[J.elL].rotation.x=B[J.elR].rotation.x=-0.7; B[J.shL].rotation.z=0.2-steer*0.15; B[J.shR].rotation.z=-0.2-steer*0.15; B[J.head].rotation.y=steer*0.25; } };
  const rider=(i, col)=>{ const P=buildPerson(riderLook(i)); P.seed=0.17*i; helmet(P, col); return P; };
  U.me=buildYou(); U.me.seed=0.4; U.me.g.visible=false; U.me.g.userData.noCull=true; U.helm=helmet(U.me, "#e8d8a0"); U.helm.visible=false;

  /* ---- the karts: four on the track (one is yours when you race) and four waiting in the pit ---- */
  const near=(K, hint)=>{ let best=1e9, bi=0, bt=0, lo=hint===undefined ? 0 : hint-10, hi=hint===undefined ? n : hint+10;
    for(let k=lo;k<hi;k++){ const i=((k%n)+n)%n, a=FP.track[i], b=FP.track[(i+1)%n], ex=b.x-a.x, ez=b.z-a.z, L2=ex*ex+ez*ez||1e-6, t=clamp(((K.x-a.x)*ex+(K.z-a.z)*ez)/L2, 0, 1), d=Math.hypot(K.x-a.x-ex*t, K.z-a.z-ez*t);
      if(d<best){ best=d; bi=i; bt=t; } }
    const a=FP.track[bi], b=FP.track[(bi+1)%n], ex=b.x-a.x, ez=b.z-a.z, Lg=Math.hypot(ex, ez)||1e-6, rx=-ez/Lg, rz=ex/Lg, px=a.x+ex*bt, pz=a.z+ez*bt;
    const sb=(bi+1<n) ? b.s : L; return {i:bi, s:a.s+(sb-a.s)*bt, lat:(K.x-px)*rx+(K.z-pz)*rz, rx:rx, rz:rz}; };
  const S0=FP.track[FP.si].s, relS=(s2)=>((s2-S0)%L+L)%L;
  const mkKart=(k, col, ai)=>{ const g=new T.Group(), m=new T.Mesh(kartGeo(col), kmat); m.castShadow=true; g.add(m); g.rotation.order="YXZ"; g.userData.noCull=true; scene.add(g);
    const K={g:g, x:0, z:0, h:0, v:0, steer:0, ai:ai, idx:0, s:0, lap:0, hi:0, prog:0, k:k, P:null, vmax:ai ? 10.0+k*0.45 : 11.6, lane:(k%2 ? -0.9 : 0.9), col:col, wob:k*1.7, bump:0};
    if(ai){ K.P=rider(k, ["#d8d0c0","#2a2a2e","#b8281e","#2a5ab8"][k%4]); K.P.g.position.set(0, 0, -0.3); g.add(K.P.g); }
    return K; };
  for(let k=0;k<3;k++){ const K=mkKart(k, KCOL[k], true), p=FP.at(FP.track[FP.si].s+20+k*55); K.x=p.x; K.z=p.z; K.h=p.h; Object.assign(K, near(K)); K.idx=K.i; K.rs=relS(K.s); U.karts.push(K); }
  U.myKart=mkKart(3, KCOL[3], false); U.myKart.g.visible=false; U.myKart.P=U.me;
  // the waiting ones, nose out in the pit
  { const M=[]; for(let k=0;k<4;k++){ const g=kartGeo(KCOL[(k+3)%6]); g.applyMatrix4(new T.Matrix4().compose(V3(946.5+k*2.0, FP.TY, -2094.2+(k%2)*0.2), new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI, 0)), V3(1,1,1))); M.push({geo:g, matrix:new T.Matrix4(), color:new T.Color("#ffffff")}); addCol(946.5+k*2.0-0.6, 946.5+k*2.0+0.6, -2095.1, -2093.3, FP.TY-0.5, FP.TY+0.5); }
    const pm=new T.Mesh(mergeEntries(M), kmat); pm.castShadow=true; pm.name="funpark-pit-karts"; pm.matrixAutoUpdate=false; scene.add(pm); }

  /* ---- a bumper boat: a fat ring of tube round a tub, the seat, the motor's housing behind, the gun on the bow; +z forward ---- */
  const BCOL=["#c8281e","#2a5ab8","#d8a82a","#2a8a4a","#d8682a","#7a2a8a"];
  const boatGeo=(col)=>{ const M=[]; E(M, new T.TorusGeometry(0.88, 0.3, 12, 32), 0, 0.12, 0, col, Math.PI/2);
    E(M, new T.CylinderGeometry(0.66, 0.6, 0.42, 24), 0, 0.02, 0, "#d8d0c0"); E(M, new T.CylinderGeometry(0.6, 0.6, 0.02, 24), 0, 0.2, 0, "#3a3a3e");
    E(M, rboxGeo(0.46, 0.22, 0.4, 0.06, 2), 0, 0.32, -0.12, "#1a1a1e"); E(M, rboxGeo(0.46, 0.42, 0.08, 0.04, 2), 0, 0.5, -0.36, "#1a1a1e", -0.2);
    E(M, rboxGeo(0.5, 0.34, 0.36, 0.08, 2), 0, 0.42, -0.86, "#d8d0c0"); E(M, rboxGeo(0.3, 0.06, 0.2, 0.02, 1), 0, 0.6, -0.86, col);
    E(M, new T.CylinderGeometry(0.02, 0.02, 0.36, 8), 0, 0.38, 0.32, "#3a3a3e", -0.6); E(M, new T.TorusGeometry(0.12, 0.018, 6, 16), 0, 0.53, 0.25, "#1a1a1e", -0.7);
    E(M, new T.CylinderGeometry(0.06, 0.07, 0.18, 10), 0, 0.5, 0.74, "#3a3a3e"); E(M, new T.CylinderGeometry(0.025, 0.03, 0.34, 10), 0, 0.6, 0.9, "#d8a82a", 1.35);
    E(M, new T.CylinderGeometry(0.035, 0.035, 0.12, 10), -0.08, 0.5, 0.66, "#3a3a3e", 0, 0, 0.6);
    return mergeEntries(M); };
  const mkBoat=(k, col, ai)=>{ const g=new T.Group(), m=new T.Mesh(boatGeo(col), kmat); m.castShadow=true; g.add(m); g.rotation.order="YXZ"; g.userData.noCull=true; scene.add(g);
    const B={g:g, x:0, z:0, h:0, vx:0, vz:0, w:0, ai:ai, k:k, P:null, tx:0, tz:0, tt:0, gun:0, gunT:0, soaked:0, col:col, bob:k*1.3};
    if(ai){ B.P=rider(k+2, col); B.P.g.position.set(0, 0.12, -0.1); g.add(B.P.g); }
    return B; };
  const PO=FP.pool, R=1.15;
  for(let k=0;k<4;k++){ const B=mkBoat(k, BCOL[k], true); B.x=PO.x0+6+k*9; B.z=-2094+(k%2)*6; B.h=k*1.6; U.boats.push(B); }
  U.myBoat=mkBoat(4, BCOL[4], false); U.myBoat.g.visible=false; U.myBoat.P=U.me;
  // the two tied up at the dock, waiting
  { const M=[]; for(let k=0;k<2;k++){ const g=boatGeo(BCOL[(k+4)%6]); g.applyMatrix4(new T.Matrix4().compose(V3(PO.dock.x0+3+k*6, PO.WY-0.1, PO.dock.z0-1.25), new T.Quaternion(), V3(1,1,1))); M.push({geo:g, matrix:new T.Matrix4(), color:new T.Color("#ffffff")}); }
    const pm=new T.Mesh(mergeEntries(M), kmat); pm.castShadow=true; pm.name="funpark-dock-boats"; pm.matrixAutoUpdate=false; scene.add(pm); U.dockBoats=pm; }
  // the water from the guns: a pool of drops
  { const N=260, g=new T.BufferGeometry(), pos=new Float32Array(N*3).fill(-999); g.setAttribute("position", new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage));
    const pts=new T.Points(g, new T.PointsMaterial({color:0xa8d8f0, size:0.09, transparent:true, opacity:0.75, depthWrite:false})); pts.frustumCulled=false; pts.userData.noCull=true; scene.add(pts);
    U.drops={pts:pts, pos:pos, v:new Float32Array(N*3), own:new Int8Array(N).fill(-1), life:new Float32Array(N), next:0, N:N, cool:{}}; }

  /* ---- batting: the bat, the balls ---- */
  { const M=[]; E(M, new T.CylinderGeometry(0.034, 0.013, 0.62, 14), 0, 0.53, 0, "#a8acb4"); E(M, new T.CylinderGeometry(0.034, 0.034, 0.14, 14), 0, 0.9, 0, "#a8acb4");
    E(M, new T.SphereGeometry(0.034, 12, 8, 0, 6.283, 0, 1.57), 0, 0.97, 0, "#a8acb4"); E(M, new T.CylinderGeometry(0.0145, 0.0145, 0.24, 10), 0, 0.12, 0, "#1a1a1e");
    E(M, new T.CylinderGeometry(0.025, 0.025, 0.02, 12), 0, -0.005, 0, "#1a1a1e"); E(M, new T.SphereGeometry(0.045, 10, 8), 0, 0.08, 0.01, "#b8281e"); E(M, new T.SphereGeometry(0.045, 10, 8), 0, 0.17, 0.01, "#b8281e");
    U.batM=new T.Mesh(mergeEntries(M), kmat); U.batM.visible=false; U.batM.userData.noCull=true; scene.add(U.batM); }
  // where the bat will meet it: a ring over the plate at the bat's height (the bat follows your eyes up and down)
  U.aim=new T.Mesh(new T.TorusGeometry(0.11, 0.008, 6, 24), new T.MeshBasicMaterial({color:0xf4c430, transparent:true, opacity:0.55, depthWrite:false, toneMapped:false}));
  U.aim.visible=false; U.aim.userData.noCull=true; scene.add(U.aim);
  U.balls=[]; for(let k=0;k<3;k++){ const m=new T.Mesh(new T.SphereGeometry(0.037, 14, 10), new T.MeshStandardMaterial({color:0xd8d2c4, roughness:0.6})); m.visible=false; m.castShadow=true; m.userData.noCull=true; scene.add(m);
    U.balls.push({m:m, p:new T.Vector3(), v:new T.Vector3(), st:"idle", t:0}); }

  /* ---- the panel ---- */
  const st=document.createElement("style");
  st.textContent="#funp{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:14;display:none;min-width:min(440px,92vw);"+
    "background:rgba(14,18,22,0.86);border:1px solid #3a4a5a;border-radius:6px;padding:9px 14px;font-family:'JetBrains Mono',monospace;color:#e8ece6;box-shadow:0 6px 24px rgba(0,0,0,0.5)}"+
    "#funp.show{display:block}#funp .hd{display:flex;justify-content:space-between;gap:12px;align-items:baseline}#funp .t{font-family:'Oswald',sans-serif;font-size:17px;letter-spacing:.12em;color:#f4c430}"+
    "#funp .sc{font-size:14px}#funp .row{margin-top:6px;font-size:13px;color:#cfe0d4;min-height:18px}#funp .row b{color:#f4c430;font-weight:500}#funp .big{font-family:'Oswald',sans-serif;font-size:30px;text-align:center;color:#f4c430;letter-spacing:.1em}"+
    "#funp .keys{margin-top:6px;font-size:10px;color:#9aa1ab}#funp .keys b{color:#f4c430;font-weight:500}";
  document.head.appendChild(st);
  const el=document.createElement("div"); el.id="funp"; el.innerHTML='<div class="hd"><span class="t"></span><span class="sc"></span></div><div class="row r1"></div><div class="big"></div><div class="row r2"></div><div class="keys"></div>';
  document.body.appendChild(el); U.panel=el;
  const Q=(s)=>el.querySelector(s);
  U.show=(title, keysHtml)=>{ Q(".t").textContent=title; Q(".keys").innerHTML=keysHtml; Q(".sc").textContent=""; Q(".r1").innerHTML=""; Q(".r2").innerHTML=""; Q(".big").textContent=""; el.classList.add("show"); };
  U.set=(sel, html)=>{ const e=Q(sel); if(e.innerHTML!==html) e.innerHTML=html; };
  const fmt=(t)=>{ const m=Math.floor(t/60), s=t-m*60; return (m ? m+":"+(s<10 ? "0" : "") : "")+s.toFixed(2); };
  U.fmt=fmt;

  /* ---- the uses: at the pit's gate, the dock, each cage's door ---- */
  const free=()=>!U.on && !(typeof ZOMBIE!=="undefined" && ZOMBIE.on) && !driving && !droneMode;
  addUse(FP.pit.x+2, -2099.6, Y, "RACE THE GO-KARTS · 5 LAPS", ()=>U.start("kart"), 2.2, free);
  addUse(PO.gate.x, PO.gate.z-2.6, PO.DK, "RIDE THE BUMPER BOATS · 3 MINUTES", ()=>U.start("boat"), 2.0, free);
  for(const c of FP.cages) addUse(c.door.x, c.door.z, Y, "BAT IN CAGE "+(c.i+1)+" · "+c.mph+" MPH "+c.kind, ()=>U.start("bat", c), 1.3, free);
  addUse(FP.pit.x+2, -2099.6, Y, "THE KARTS' BEST LAP", ()=>toast(U.best.lap ? "YOUR BEST LAP · "+fmt(U.best.lap) : "NO LAP OF YOURS ON THE BOARD YET", "#f4c430"), 2.2, ()=>false);

  /* ---- starting and stopping ---- */
  U.start=function(mode, cage){
    if(U.on) return; if(seated) standUp();
    U.on=true; U.mode=mode; U.t=0; U.camYaw=0; U.camPitch=mode==="boat" ? 0.32 : 0.22; U.from={x:player.pos.x, z:player.pos.z, y:player.feetY, yaw:player.yaw};
    if(typeof AUDIO!=="undefined") AUDIO.blip("jingle", player.pos.x, player.pos.z);
    if(mode==="kart"){ U.ride=U.cam=true; const K=U.myKart; K.g.visible=true; K.g.add(U.me.g); U.me.g.position.set(0, 0, -0.3); U.me.g.rotation.set(0, 0, 0); U.me.g.visible=true; U.helm.visible=true;
      // everyone to the grid: you in the third box
      const order=[0, 1, 3, 2]; const all=U.karts.concat([K]);
      all.forEach((k2, i)=>{ const g=FP.grid[order[i]]; k2.x=g.x; k2.z=g.z; k2.h=g.h; k2.v=0; k2.steer=0; Object.assign(k2, near(k2)); k2.idx=k2.i; k2.rs=relS(k2.s); k2.lap=-1; k2.hi=-1; k2.prog=k2.rs-L; k2.fin=0; k2.lapT=0; k2.best=0; k2.lapDone=false; });
      U.race={state:"count", t:3.4, time:0, lapStart:0, place:0, fin:[]};
      U.show("GO-KARTS", "<b>W</b> / <b>S</b> or the arrows: gas and brake · <b>A</b> / <b>D</b> steer · <b>MOUSE</b> look round · <b>E</b> climb out"); }
    else if(mode==="boat"){ U.ride=U.cam=true; const B=U.myBoat; B.g.visible=true; B.g.add(U.me.g); U.me.g.position.set(0, 0.12, -0.1); U.me.g.rotation.set(0, 0, 0); U.me.g.visible=true; U.helm.visible=false;
      B.x=(PO.dock.x0+PO.dock.x1)/2; B.z=PO.dock.z0-1.5; B.h=Math.PI; B.vx=B.vz=B.w=0; B.soaked=0; U.boats.forEach(b=>b.soaked=0);
      U.bout={t:180, hit:0, got:0, msg:""};
      U.show("BUMPER BOATS", "<b>W</b> / <b>S</b> throttle · <b>A</b> / <b>D</b> steer · hold <b>SPACE</b> or the <b>MOUSE</b> to squirt · <b>E</b> climb out"); }
    else { U.ride=true; U.cam=false; U.bat={c:cage, n:0, hits:0, hr:0, best:0, wait:2.2, sw:-1, last:"", lastC:"#cfe0d4", ball:null};
      player.pos.set(cage.plate.x-0.62, 0, cage.plate.z+1.55); player.feetY=Y+0.03; player.yaw=0.06; player.pitch=-0.1; U.batM.visible=true; U.aim.visible=true;
      U.show("BATTING · CAGE "+(cage.i+1)+" · "+cage.mph+" MPH", "<b>LOOK</b> where the pitch comes in · <b>SPACE</b> or the <b>MOUSE</b> to swing · twenty pitches · <b>E</b> step out"); }
    toast(mode==="kart" ? "STRAP IN" : mode==="boat" ? "CAST OFF" : "STEP IN", "#f4c430");
  };
  U.stop=function(msg){
    if(!U.on) return; const mode=U.mode;
    if(mode==="kart"){ U.myKart.g.visible=false; scene.add(U.me.g); U.me.g.visible=false; U.helm.visible=false; player.pos.set(FP.pit.x, 0, FP.pit.z); player.feetY=FP.TY; player.yaw=0;
      U.karts.forEach(k2=>{ k2.v*=0.5; }); }
    else if(mode==="boat"){ U.myBoat.g.visible=false; scene.add(U.me.g); U.me.g.visible=false; player.pos.set(PO.gate.x, 0, PO.dock.z1+0.5); player.feetY=PO.DK+0.012; player.yaw=Math.PI; }
    else { U.batM.visible=false; U.aim.visible=false; for(const b of U.balls){ b.m.visible=false; b.st="idle"; } const c=U.bat.c; player.pos.set(c.door.x, 0, c.door.z+0.6); player.feetY=Y+0.04; player.yaw=0; }
    U.on=false; U.ride=false; U.cam=false; U.mode=null; U.race=U.bout=U.bat=null; el.classList.remove("show");
    if(msg) toast(msg, "#cfe0d4");
  };
  U.key=function(e){
    if(!U.on) return false; const c=e.code;
    if(c==="KeyE" || c==="Escape"){ if(!e.repeat) U.stop(U.mode==="kart" ? "YOU CLIMB OUT IN THE PIT" : U.mode==="boat" ? "YOU STEP UP ONTO THE DOCK" : "YOU HANG THE BAT BACK UP"); return true; }
    if(c==="Space"){ if(!e.repeat){ if(U.mode==="bat") U.swing(); } if(U.mode==="boat") U.firing=true; return true; }
    if(["KeyC","KeyF","KeyK","KeyJ","KeyO","KeyI","KeyL","Enter","NumpadEnter"].includes(c)) return true;
    return false; };
  U.keyup=function(e){ if(e.code==="Space") U.firing=false; };
  U.mouse=function(dx, dy){ U.camYaw-=dx*0.0042; U.camPitch=clamp(U.camPitch-dy*0.003, 0.02, 0.9); };
  U.prompt=()=>"E  ·  "+(U.mode==="kart" ? "CLIMB OUT" : U.mode==="boat" ? "STEP OFF" : "STEP OUT");
  renderer.domElement.addEventListener("mousedown", (e)=>{ if(!U.on || e.button!==0) return; if(U.mode==="bat") U.swing(); else if(U.mode==="boat") U.firing=true; });
  addEventListener("mouseup", ()=>{ U.firing=false; });

  /* ================================================================ the karts ================================================================ */
  const kartStep=(K, dt, thr, brk, st)=>{
    const steerT=st*0.42/(1+Math.abs(K.v)*0.06); K.steer+=(steerT-K.steer)*Math.min(1, dt*8);
    // the brake stops it; only your own, held at a standstill, backs it up
    K.revT=brk && K.v<0.3 && !K.ai && !K.hold ? (K.revT||0)+dt : 0;
    let a=thr*4.2-K.v*0.05-Math.sign(K.v)*0.25;
    if(brk && K.v>0.3) a-=9.5; else if(K.revT>0.35) a=-3.0; else if(!thr && Math.abs(K.v)<0.3){ a=0; K.v*=0.85; }
    K.v=clamp(K.v+a*dt, K.revT>0.35 ? -2.5 : Math.min(K.v, 0), K.vmax);
    let w=K.v*Math.tan(K.steer)/1.05; const wl=8.5/Math.max(1, Math.abs(K.v)); w=clamp(w, -wl, wl); K.h+=w*dt;
    K.x+=Math.sin(K.h)*K.v*dt; K.z+=Math.cos(K.h)*K.v*dt; K.w=w;
    // the walls: the centre line's offset
    const N=near(K, K.idx); K.idx=N.i; const lim=FP.tw-0.6;
    if(Math.abs(N.lat)>lim){ const o=(Math.abs(N.lat)-lim)*Math.sign(N.lat); K.x-=N.rx*o; K.z-=N.rz*o;
      // (it slides along the tyres: the speed into them is lost, and it is turned along the wall)
      const into=Math.abs(Math.sin(K.h)*N.rx+Math.cos(K.h)*N.rz); K.v*=Math.max(0.35, Math.sqrt(1-into*into)-0.08*into)*(1-dt*0.5);
      const th=FP.at(N.s).h; let dh=Math.atan2(Math.sin(th-K.h), Math.cos(th-K.h)); if(Math.abs(dh)>Math.PI/2) dh=Math.atan2(Math.sin(th+Math.PI-K.h), Math.cos(th+Math.PI-K.h)); K.h+=dh*0.85;
      if(K.bump<=0 && Math.abs(K.v)>2.5 && into>0.12){ K.bump=0.4; if(typeof AUDIO!=="undefined") AUDIO.blip("thump", K.x, K.z); } }
    K.bump-=dt;
    // the laps: across the line forward is one, back across it takes it off
    const rs=relS(N.s), ds=rs-K.rs; if(ds<-L/2){ K.lap++; if(K.lap>K.hi){ K.hi=K.lap; K.lapDone=true; } } else if(ds>L/2) K.lap--;
    K.s=N.s; K.rs=rs; K.prog=K.lap*L+rs;
  };
  const kartsTouch=(all)=>{ for(let i=0;i<all.length;i++) for(let j=i+1;j<all.length;j++){ const a=all[i], b=all[j]; if(!a.live || !b.live) continue; const dx=b.x-a.x, dz=b.z-a.z, d=Math.hypot(dx, dz);
    if(d<1.5 && d>1e-4){ const o=(1.5-d)/2, ux=dx/d, uz=dz/d; a.x-=ux*o; a.z-=uz*o; b.x+=ux*o; b.z+=uz*o;
      // (only the closing speed along the line between them is traded, once, as the boats do)
      const ca=Math.sin(a.h)*ux+Math.cos(a.h)*uz, cb=Math.sin(b.h)*ux+Math.cos(b.h)*uz, rv=b.v*cb-a.v*ca;
      if(rv<0){ const J=-rv*0.8/2; a.v-=J*ca; b.v+=J*cb; }
      if((a.bump<=0 || b.bump<=0) && rv<-1.5){ a.bump=b.bump=0.4; if(typeof AUDIO!=="undefined") AUDIO.blip("clunk", a.x, a.z); } } } };
  const aiDrive=(K, dt, go)=>{ const ahead=FP.at(K.s+4.5+K.v*0.35), c=FP.at(K.s), far=FP.at(K.s+11);
    let dh=Math.atan2(Math.sin(far.h-c.h), Math.cos(far.h-c.h)); const lane=K.lane*(1-Math.min(1, Math.abs(dh)*1.5)), tx=ahead.x+Math.cos(ahead.h)*lane, tz=ahead.z-Math.sin(ahead.h)*lane;
    const want=Math.atan2(tx-K.x, tz-K.z), e=Math.atan2(Math.sin(want-K.h), Math.cos(want-K.h));
    const vt=K.vmax*clamp(1-Math.abs(dh)*0.62, 0.5, 1)*(0.97+0.03*Math.sin(U.t*0.3+K.wob));
    const thr=go && K.v<vt ? 1 : 0, brk=go ? (K.v>vt+0.8 ? 1 : 0) : 1;
    kartStep(K, dt, thr, brk, clamp(e*2.4, -1, 1)); };
  const placeKart=(K, t)=>{ K.g.position.set(K.x, FP.TY+0.005, K.z); K.g.rotation.set(0, K.h, -clamp(K.w*Math.abs(K.v)*0.004, -0.05, 0.05));
    if(K.P && K.g.visible) seatPose(K.P, t, "kart", K.steer*2.2); };

  /* ================================================================ the boats ================================================================ */
  const boatStep=(B, dt, thr, st)=>{ const f=thr*1.9; B.vx+=Math.sin(B.h)*f*dt; B.vz+=Math.cos(B.h)*f*dt; const dr=Math.exp(-0.9*dt); B.vx*=dr; B.vz*=dr;
    B.w+=(st*1.6-B.w)*Math.min(1, dt*3); B.h+=B.w*dt; B.x+=B.vx*dt; B.z+=B.vz*dt;
    // the pool's walls, the dock, the island
    const x0=PO.x0+0.3+R, x1=PO.x1-0.3-R, z0=PO.z0+0.3+R, z1=PO.z1-0.3-R; let hit=0;
    if(B.x<x0){ B.x=x0; B.vx=Math.abs(B.vx)*0.6; hit=1; } if(B.x>x1){ B.x=x1; B.vx=-Math.abs(B.vx)*0.6; hit=1; }
    if(B.z<z0){ B.z=z0; B.vz=Math.abs(B.vz)*0.6; hit=1; } if(B.z>z1){ B.z=z1; B.vz=-Math.abs(B.vz)*0.6; hit=1; }
    { const D=PO.dock, cx=clamp(B.x, D.x0, D.x1), cz=clamp(B.z, D.z0, D.z1), dx=B.x-cx, dz=B.z-cz, d=Math.hypot(dx, dz); if(d<R && d>1e-4){ const ux=dx/d, uz=dz/d, o=R-d; B.x+=ux*o; B.z+=uz*o; const vn=B.vx*ux+B.vz*uz; if(vn<0){ B.vx-=1.6*vn*ux; B.vz-=1.6*vn*uz; } hit=1; } }
    { const I=PO.isl, dx=B.x-I.x, dz=B.z-I.z, d=Math.hypot(dx, dz), m=I.r+R-0.15; if(d<m && d>1e-4){ const ux=dx/d, uz=dz/d; B.x=I.x+ux*m; B.z=I.z+uz*m; const vn=B.vx*ux+B.vz*uz; if(vn<0){ B.vx-=1.6*vn*ux; B.vz-=1.6*vn*uz; } hit=1; } }
    if(hit && B.bumpT<=0 && Math.hypot(B.vx, B.vz)>0.5){ B.bumpT=0.5; if(typeof AUDIO!=="undefined") AUDIO.blip("thump", B.x, B.z); }
    B.bumpT=(B.bumpT||0)-dt; };
  const boatsTouch=(all)=>{ for(let i=0;i<all.length;i++) for(let j=i+1;j<all.length;j++){ const a=all[i], b=all[j]; if(!a.live || !b.live) continue; const dx=b.x-a.x, dz=b.z-a.z, d=Math.hypot(dx, dz);
    if(d<2*R && d>1e-4){ const ux=dx/d, uz=dz/d, o=(2*R-d)/2; a.x-=ux*o; a.z-=uz*o; b.x+=ux*o; b.z+=uz*o; const rv=(b.vx-a.vx)*ux+(b.vz-a.vz)*uz;
      if(rv<0){ const J=-1.8*rv/2; a.vx-=J*ux; a.vz-=J*uz; b.vx+=J*ux; b.vz+=J*uz; a.w+=(Math.random()-0.5)*J*1.4; b.w+=(Math.random()-0.5)*J*1.4;
        if(-rv>0.6 && typeof AUDIO!=="undefined") AUDIO.blip("clunk", a.x, a.z); } } } };
  const squirt=(B, owner)=>{ const D=U.drops; for(let k=0;k<2;k++){ const i=D.next; D.next=(D.next+1)%D.N; const s=Math.sin(B.h+(Math.random()-0.5)*0.06), c=Math.cos(B.h+(Math.random()-0.5)*0.06), sp=7.2+Math.random()*0.8;
    D.pos[i*3]=B.x+s*1.05; D.pos[i*3+1]=PO.WY+0.62; D.pos[i*3+2]=B.z+c*1.05; D.v[i*3]=s*sp+B.vx; D.v[i*3+1]=2.3+Math.random()*0.4; D.v[i*3+2]=c*sp+B.vz; D.own[i]=owner; D.life[i]=2.0; } };
  const dropsStep=(dt, all)=>{ const D=U.drops; let any=false;
    for(let i=0;i<D.N;i++){ if(D.life[i]<=0) continue; any=true; D.life[i]-=dt; D.v[i*3+1]-=9.8*dt; D.pos[i*3]+=D.v[i*3]*dt; D.pos[i*3+1]+=D.v[i*3+1]*dt; D.pos[i*3+2]+=D.v[i*3+2]*dt;
      const x=D.pos[i*3], y=D.pos[i*3+1], z=D.pos[i*3+2];
      if(y<PO.WY){ D.life[i]=0; D.pos[i*3+1]=-999; continue; }
      for(const B of all){ if(!B.live || B.k===D.own[i]) continue; if(y<PO.WY+1.5 && Math.hypot(x-B.x, z-B.z)<R){ D.life[i]=0; D.pos[i*3+1]=-999;
        // (a soaking is a run of drops landing: one from each gun on each boat in any 0.7 s)
        const ky=D.own[i]*8+B.k; if((D.cool[ky]||0)<U.t){ D.cool[ky]=U.t+0.7; B.soaked++;
          if(U.bout){ if(D.own[i]===4) U.bout.hit++; if(B===U.myBoat) U.bout.got++; if(typeof AUDIO!=="undefined" && (D.own[i]===4 || B===U.myBoat)) AUDIO.blip("drip", B.x, B.z); } } break; } } }
    if(any || D.dirty){ D.pts.geometry.attributes.position.needsUpdate=true; D.dirty=any; } };
  const aiBoat=(B, dt)=>{ B.tt-=dt;
    const me=U.on && U.mode==="boat" ? U.myBoat : null;
    if(B.tt<=0){ B.tt=2.5+Math.random()*3; if(me && Math.random()<0.3){ B.tx=me.x; B.tz=me.z; B.chase=true; } else { B.tx=PO.x0+3+Math.random()*(PO.x1-PO.x0-6); B.tz=PO.z0+3+Math.random()*(PO.z1-PO.z0-8); B.chase=false; } }
    if(B.chase && me){ B.tx=me.x; B.tz=me.z; }
    const want=Math.atan2(B.tx-B.x, B.tz-B.z), e=Math.atan2(Math.sin(want-B.h), Math.cos(want-B.h)), d=Math.hypot(B.tx-B.x, B.tz-B.z);
    boatStep(B, dt, d>2 ? (Math.abs(e)<1.2 ? 1 : 0.3) : 0, clamp(e*1.5, -1, 1));
    // a squirt at whoever is in front of it and near
    B.gunT-=dt; if(B.gunT<=0){ B.gunT=0.06; B.gun=0;
      for(const o of [me].concat(U.boats)){ if(!o || o===B || !o.live) continue; const dx=o.x-B.x, dz=o.z-B.z, dd=Math.hypot(dx, dz), a=Math.atan2(Math.sin(Math.atan2(dx, dz)-B.h), Math.cos(Math.atan2(dx, dz)-B.h));
        if(dd<7.5 && Math.abs(a)<0.3 && Math.sin(U.t*0.9+B.bob*3)>0.35){ B.gun=1; squirt(B, B.k); break; } } } };
  const placeBoat=(B, t)=>{ B.g.position.set(B.x, PO.WY-0.1+Math.sin(t*1.7+B.bob)*0.025, B.z); B.g.rotation.set(Math.sin(t*1.3+B.bob)*0.025, B.h, Math.sin(t*1.1+B.bob*2)*0.03-B.w*0.04);
    if(B.P && B.g.visible) seatPose(B.P, t, "boat", B.w*0.5); };

  /* ================================================================ batting ================================================================ */
  const G=9.8, PZ0=(c)=>c.plate.z;
  const batY=()=>clamp(Y+1.02+(player.pitch+0.12)*1.5, Y+0.45, Y+1.28);
  const batPose=(b, u)=>{ // the bat in the world for swing phase u (−1 at rest), at the height the eyes set
    const c=b.c, by=batY(), hx=c.bat.x+0.32, hz=c.plate.z+0.05;
    let th, el, px=hx, pz=hz+0.18, py=by+0.25;
    if(u<0){ th=0.25; el=1.15; }
    else { const k=u; th=0.25+k*3.0; el=k<0.45 ? 1.15*(1-k/0.45) : (k-0.45)*1.1; px=hx+Math.sin(k*Math.PI)*0.12; pz=hz+0.18-k*0.36; py=by+0.25*(1-Math.min(1, k/0.45))+(k>0.45 ? (k-0.45)*0.5 : 0); }
    const d=V3(Math.sin(th)*Math.cos(el), Math.sin(el), Math.cos(th)*Math.cos(el));
    return {p:V3(px, py, pz), d:d, by:by}; };
  U.swing=function(){ const b=U.bat; if(!b || b.sw>=0) return; b.sw=0; if(typeof AUDIO!=="undefined") AUDIO.blip("whoosh", player.pos.x, player.pos.z); };
  const pitch=(b)=>{ const c=b.c, ball=U.balls.find(x=>x.st==="idle")||U.balls[0], m=c.mach;
    const tx=c.plate.x+(Math.random()-0.5)*0.3, ty=Y+0.55+Math.random()*0.5, tz=c.plate.z, sp=c.mph*0.447*(0.96+Math.random()*0.06);
    const dx=tx-m.x, dy0=ty-m.y, dz=tz-m.z, dist=Math.hypot(dx, dz), T2=dist/sp;
    ball.p.set(m.x, m.y, m.z); ball.v.set(dx/T2, dy0/T2+0.5*G*T2, dz/T2); ball.st="pitch"; ball.t=0; ball.m.visible=true; b.ball=ball; b.n++;
    if(typeof AUDIO!=="undefined") AUDIO.blip("thump", m.x, m.z); };
  const carry=(v0, ang)=>{ let x=0, y=1.0, vx=v0*Math.cos(ang), vy=v0*Math.sin(ang); const k=0.0052, dt=0.01;
    for(let i=0;i<4000 && y>0;i++){ const s2=Math.hypot(vx, vy); vx-=k*s2*vx*dt; vy-=(G+k*s2*vy)*dt; x+=vx*dt; y+=vy*dt; } return x*3.281; };
  const batStep=(dt)=>{ const b=U.bat, c=b.c;
    if(b.sw>=0){ b.sw+=dt/0.26; if(b.sw>=1.25) b.sw=-1; }
    if(!b.ball || b.ball.st==="idle" || b.ball.st==="dead"){ b.wait-=dt; if(b.wait<=0){ if(b.n>=20){ b.wait=99; U.set(".big", "ROUND OVER");
          const line="TWENTY PITCHES · "+b.hits+" HIT"+(b.hits===1 ? "" : "S")+(b.hr ? " · "+b.hr+" HOME RUN"+(b.hr>1 ? "S" : "") : "")+(b.best ? " · LONGEST "+Math.round(b.best)+" FT" : "");
          toast(line, "#f4c430"); setTimeout(()=>{ if(U.bat===b) U.stop(); }, 3500); }
        else { pitch(b); b.wait=1.4; } } }
    const ball=b.ball;
    if(ball && ball.st!=="idle"){ ball.t+=dt; const prevZ=ball.p.z; ball.v.y-=G*dt; ball.p.addScaledVector(ball.v, dt);
      if(ball.st==="pitch" && prevZ<c.plate.z && ball.p.z>=c.plate.z){ // at the plate: did the bat meet it?
        const u=b.sw, P=batPose(b, u>=0 ? Math.min(u, 1) : -1), dy=ball.p.y-P.by;
        if(u>=0 && Math.abs(u-0.45)<0.14 && Math.abs(dy)<0.2){ const qt=1-Math.abs(u-0.45)/0.14, qh=1-Math.abs(dy)/0.2, qq=qt*0.6+qh*0.4;
          const spray=(u-0.45)/0.14*0.72, launch=(0.26+dy/0.2*0.42)+(Math.random()-0.5)*0.1, ev=(0.45+0.55*qq)*(31+c.mph*0.25);
          ball.v.set(-Math.sin(spray)*Math.cos(launch)*ev, Math.sin(launch)*ev, -Math.cos(spray)*Math.cos(launch)*ev); ball.st="hit";
          const ft=carry(ev, launch), foul=Math.abs(spray)>0.78; let what, col="#cfe0d4";
          if(foul){ what="FOUL BALL"; col="#9aa1ab"; }
          else if(launch<0.02){ what="A GROUNDER · "+Math.round(ft*0.45)+" FT"; b.hits++; }
          else if(launch>0.9){ what="A POP UP · "+Math.round(ft)+" FT"; b.hits++; }
          else if(ft>265 && launch>0.3){ what="HOME RUN! · "+Math.round(ft)+" FT"; col="#f4c430"; b.hits++; b.hr++; if(typeof AUDIO!=="undefined") AUDIO.blip("bell", ball.p.x, ball.p.z); }
          else { what=(launch<0.28 ? "A LINE DRIVE · " : "A FLY BALL · ")+Math.round(ft)+" FT"; b.hits++; col="#e8d8a0"; }
          if(!foul && launch>=0.02){ b.best=Math.max(b.best, ft); if(ft>U.best.drive){ U.best.drive=ft; try{ localStorage.setItem("restarea.fun.drive", String(Math.round(ft))); }catch(e){} } }
          b.last=what; b.lastC=col; if(typeof AUDIO!=="undefined") AUDIO.blip("rim", ball.p.x, ball.p.z); }
        else if(u>=0){ b.last="SWING AND A MISS"; b.lastC="#ff8a6a"; } else { b.last=dy>0.35 ? "HIGH · YOU TOOK IT" : dy<-0.35 ? "LOW · YOU TOOK IT" : "A STRIKE · YOU TOOK IT"; b.lastC="#9aa1ab"; } }
      // the net: the cage's sides, back and roof soak it up; the ground
      if(ball.st!=="dead"){ const inX=ball.p.x<c.x0+0.06 || ball.p.x>c.x1-0.06, back=ball.p.z<c.z0+0.06, front=ball.p.z>c.z1-0.06, roof=ball.p.y>c.top-0.05;
        if(inX || back || front || roof){ ball.p.x=clamp(ball.p.x, c.x0+0.07, c.x1-0.07); ball.p.z=clamp(ball.p.z, c.z0+0.07, c.z1-0.07); ball.p.y=Math.min(ball.p.y, c.top-0.06); ball.v.multiplyScalar(0.08); if(ball.st==="hit") ball.st="net"; }
        if(ball.p.y<Y+0.07){ ball.p.y=Y+0.07; ball.v.y=Math.abs(ball.v.y)*0.35; ball.v.x*=0.7; ball.v.z*=0.7; if(Math.hypot(ball.v.x, ball.v.z)<0.4 && ball.v.y<0.4){ ball.st="dead"; } }
        if(ball.p.z>c.plate.z+1.2 && ball.st==="pitch") ball.st="net"; }
      ball.m.position.copy(ball.p);
      if(ball.t>5){ ball.st="idle"; ball.m.visible=false; } }
    U.set(".sc", "PITCH "+Math.min(20, b.n)+" / 20"); U.set(".r1", "HITS <b>"+b.hits+"</b> · HOME RUNS <b>"+b.hr+"</b> · LONGEST <b>"+Math.round(b.best)+" FT</b>"+(U.best.drive ? " · YOUR BEST <b>"+Math.round(U.best.drive)+" FT</b>" : ""));
    U.set(".r2", '<span style="color:'+b.lastC+'">'+b.last+"</span>"); };
  const placeBat=()=>{ const b=U.bat, P=batPose(b, b.sw>=0 ? Math.min(1, b.sw) : -1); U.batM.position.copy(P.p); U.batM.quaternion.setFromUnitVectors(V3(0, 1, 0), P.d);
    U.aim.position.set(b.c.plate.x, P.by, b.c.plate.z); U.aim.rotation.set(0, 0, 0); U.aim.material.opacity=b.sw>=0 ? 0.15 : 0.55; };

  /* ================================================================ the step: on the physics tick while you ride ================================================================ */
  U.step=function(dt){ player.sit+=(0-player.sit)*Math.min(1, dt*6); player.bob+=(0-player.bob)*Math.min(1, dt*6);
    const k=(a, b2)=>(keys[a] || keys[b2]) ? 1 : 0;
    if(U.mode==="kart"){ const K=U.myKart, R2=U.race; K.live=true;
      const go=R2.state==="race" || R2.state==="done";
      K.hold=!go || R2.state==="done"; if(R2.state==="done") kartStep(K, dt, 0, 1, 0); else kartStep(K, dt, go ? k("KeyW", "ArrowUp") : 0, go ? k("KeyS", "ArrowDown") : 1, k("KeyA", "ArrowLeft")-k("KeyD", "ArrowRight"));
      player.pos.set(K.x, 0, K.z); player.feetY=FP.TY; player.yaw=K.h+Math.PI; }
    else if(U.mode==="boat"){ const B=U.myBoat; B.live=true; boatStep(B, dt, k("KeyW", "ArrowUp")-k("KeyS", "ArrowDown")*0.6, k("KeyA", "ArrowLeft")-k("KeyD", "ArrowRight"));
      if(U.firing && U.bout && U.bout.t>0){ B.gunT-=dt; if(B.gunT<=0){ B.gunT=0.05; squirt(B, 4); } }
      player.pos.set(B.x, 0, B.z); player.feetY=PO.WY+0.2; player.yaw=B.h+Math.PI; }
    else if(U.mode==="bat"){ const c=U.bat.c; player.pos.set(c.plate.x-0.62, 0, c.plate.z+1.55); player.feetY=Y+0.03; }
  };

  /* ================================================================ every frame ================================================================ */
  const _fcp=new T.Vector3(), _cl=new T.Vector3();
  U.applyCam=function(delta){ _wasChase=true;
    const o=U.mode==="kart" ? U.myKart : U.myBoat, base=U.mode==="kart" ? 4.6 : 6.2, hgt=U.mode==="kart" ? 1.2 : 1.6, a=o.h+Math.PI+U.camYaw, hz=base*Math.cos(U.camPitch);
    const oy=U.mode==="kart" ? FP.TY : PO.WY;
    _fcp.set(o.x+Math.sin(a)*hz, oy+hgt+base*Math.sin(U.camPitch), o.z+Math.cos(a)*hz);
    if(!U._camInit){ camera.position.copy(_fcp); U._camInit=true; } else camera.position.lerp(_fcp, 1-Math.exp(-10*delta));
    _cl.set(o.x+Math.sin(o.h)*1.6, oy+0.7, o.z+Math.cos(o.h)*1.6); camera.up.set(0, 1, 0); camera.lookAt(_cl); };
  U.update=function(dt){ if(dt>0.1) dt=0.1; U.t+=dt; const t=performance.now()*0.001, c=camera.position;
    const away=typeof LIVING_AWAY!=="undefined" && LIVING_AWAY, nearK=Math.hypot(c.x-958, c.z+2125)<170 || U.mode==="kart", nearB=Math.hypot(c.x-1014, c.z+2090)<140 || U.mode==="boat";
    // the karts: in a race, or round on their own
    { const all=U.karts.concat(U.mode==="kart" ? [U.myKart] : []), R2=U.race;
      for(const K of U.karts){ K.live=!away && (nearK); K.g.visible=K.live; }
      if(nearK && !away){
        if(R2){ if(R2.state==="count"){ const before=Math.ceil(R2.t); R2.t-=dt; const now=Math.ceil(R2.t); if(now!==before && now>=1 && typeof AUDIO!=="undefined") AUDIO.blip("ding", c.x, c.z);
            U.set(".big", R2.t>0.5 ? String(Math.max(1, Math.ceil(R2.t-0.5))) : "GO!"); if(R2.t<=0){ R2.state="race"; R2.time=0; R2.lapStart=0; if(typeof AUDIO!=="undefined") AUDIO.blip("bell", c.x, c.z); } }
          else if(R2.state==="race" || R2.state==="done"){ R2.time+=dt; if(R2.state==="race" && R2.time>1.2) U.set(".big", ""); } }
        for(const K of U.karts) aiDrive(K, dt, !R2 || R2.state!=="count");
        kartsTouch(all);
        if(R2){ const me=U.myKart;
          for(const K of all){ if(K.lapDone){ K.lapDone=false; if(K.lap===0) K.lapT=R2.time; if(R2.state!=="count" && K.lap>=1 && K.lap<=5){ const lt=R2.time-(K.lapT||0); K.lapT=R2.time;
                if(K===me){ if(!me.best || lt<me.best) me.best=lt; if(!U.best.lap || lt<U.best.lap){ U.best.lap=lt; try{ localStorage.setItem("restarea.fun.lap", lt.toFixed(2)); }catch(e){} toast("A NEW BEST LAP · "+fmt(lt), "#f4c430"); } } }
              if(K.lap>=5 && !K.fin){ K.fin=R2.time; R2.fin.push(K); if(K===me){ R2.state="done"; const pl=R2.fin.length; U.set(".big", ["","1ST!","2ND","3RD","4TH"][pl]||"");
                  toast("THE CHECKERED FLAG · "+["","FIRST","SECOND","THIRD","LAST"][pl]+" · "+fmt(R2.time), pl===1 ? "#f4c430" : "#cfe0d4"); if(pl===1 && typeof AUDIO!=="undefined") AUDIO.blip("jingle", c.x, c.z);
                  setTimeout(()=>{ if(U.race===R2) U.stop("BACK IN THE PIT"); }, 6000); } } } }
          const ahead=all.filter(K=>K!==me && (K.fin ? !me.fin || K.fin<me.fin : !me.fin && K.prog>me.prog)).length+1;
          U.set(".sc", "LAP "+clamp(me.lap+1, 1, 5)+" / 5 · "+["","1ST","2ND","3RD","4TH"][Math.min(4, ahead)]);
          U.set(".r1", "TIME <b>"+fmt(R2.state==="count" ? 0 : (me.fin||R2.time))+"</b> · THIS LAP <b>"+fmt(Math.max(0, (me.fin||R2.time)-(me.lapT||0)))+"</b>");
          U.set(".r2", "BEST <b>"+(me.best ? fmt(me.best) : "—")+"</b>"+(U.best.lap ? " · YOUR RECORD <b>"+fmt(U.best.lap)+"</b>" : "")+" · "+Math.round(Math.abs(me.v)*2.237)+" MPH"); }
        for(const K of all) placeKart(K, t); } }
    // the boats
    { const all=U.boats.concat(U.mode==="boat" ? [U.myBoat] : []);
      for(const B of U.boats){ B.live=!away && nearB; B.g.visible=B.live; }
      if(nearB && !away){ for(const B of U.boats) aiBoat(B, dt); boatsTouch(all); dropsStep(dt, all); for(const B of all) placeBoat(B, t);
        if(U.bout){ const bo=U.bout; bo.t-=dt; U.set(".sc", fmt(Math.max(0, bo.t)).replace(/\.\d+$/, "")+" LEFT");
          U.set(".r1", "YOU SOAKED THEM <b>"+bo.hit+"</b> · THEY SOAKED YOU <b>"+bo.got+"</b>");
          if(bo.t<=0 && !bo.over){ bo.over=true; U.set(".big", "TIME'S UP"); toast(bo.hit>=bo.got ? "THE DRIEST BOAT IN THE POOL · "+bo.hit+" TO "+bo.got : "SOAKED · "+bo.got+" TO "+bo.hit, "#8ad8f2");
            setTimeout(()=>{ if(U.bout===bo) U.stop("BACK ON THE DOCK"); }, 3500); } } } }
    // the bat
    if(U.mode==="bat" && U.bat){ batStep(dt); placeBat(); }
  };
})();
function updateFun(dt){ if(typeof FUN!=="undefined" && FUN.update) FUN.update(dt); }
