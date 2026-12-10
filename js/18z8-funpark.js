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
   BATTING (round 62). Seen from behind and over your own shoulder, you in
   the box with the bat. The light on the machine goes red, amber, green as
   the pitch comes. Move the ring over the plate with the mouse (or W A S D)
   to where the ball will cross, and swing with Space or a click. The ring
   off the ball's middle lifts it (under) or beats it into the ground (over);
   early pulls it to left, late pushes it to right. Each hit is put on the
   chart where it would have landed if the net were not there: a single 1,
   a double 2, a triple 3, a home run 4, and three hits running double what
   the next one is worth. The best round is kept (`restarea.fun.score`).
   MINI GOLF (round 62). Lakeshore Links' nine holes (14ml's `FP.golf`), from
   the board on the walk. Seen from behind the ball down the line: aim with
   the mouse or A / D, hold Space or the button and let go to putt.
   (Round 63) Shift aims finely, Q aims at the cup, R looks straight down on
   the hole, and a dotted line shows where the putt will roll at the power on
   the meter (the same `roll` the ball uses, run ahead, to its third bank).
   The holes have hills (14ml's `golfHill`: the ball rolls down them), sand,
   bumpers that throw it back, the gate on the 7th and the windmill on the
   2nd, whose sails close its tunnel as they come round.
   GO-KARTS (round 63). The others drive like people: each its own hand,
   temper and form, its own line, misjudged bends, lifts, passes, and spins.
   ---------------------------------------------------------------------- */
const FUN={on:false, mode:null, ride:false, cam:false, karts:[], boats:[], me:null, panel:null, t:0, camYaw:0, camPitch:0.22,
           race:null, bout:null, bat:null, best:{lap:0, drive:0, score:0}};
(function funRides(){
  if(typeof FUNPARK==="undefined" || !FUNPARK.track) return;
  const FP=FUNPARK, U=FUN, Y=FP.Y, n=FP.track.length, L=FP.len;
  try{ U.best.lap=+(localStorage.getItem("restarea.fun.lap")||0); U.best.drive=+(localStorage.getItem("restarea.fun.drive")||0); U.best.score=+(localStorage.getItem("restarea.fun.score")||0); }catch(e){}
  const kmat=new T.MeshStandardMaterial({vertexColors:true, roughness:0.55, metalness:0.15});
  const E=(list, geo, x, y, z, c, rx, ry, rz)=>list.push({geo:geo, matrix:new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx||0, ry||0, rz||0, "YXZ")), V3(1,1,1)), color:new T.Color(c)});
  const LOOKS=[{shirt:"#b8281e", h:0.82},{shirt:"#2a6a8a", h:0.96, female:true, long:true, hairStyle:"pony"},{shirt:"#d8a82a", h:0.76},{shirt:"#5a8a3a", h:1.0, beard:"#4a3020", beardStyle:"short"},
                 {shirt:"#8a3a6a", h:0.74, female:true, long:true},{shirt:"#3a3a5a", h:0.8}];
  const riderLook=(i)=>Object.assign({skin:SKINS[(i*3)%5], hair:HAIRS[(i*2+1)%6], pants:"#2a2e3a", shoes:"#2a2a2a", shorts:true}, LOOKS[i%LOOKS.length]);

  /* ---- a kart (round 63): a rental kart, the wheels inside a wrap-round rubber bumper; the floor pan, side pods and a nose
     fairing in its colour with its number on the nose, the bucket seat, the column and the wheel, the engine and its fins,
     air box and silencer behind on the right; the wheels are their own meshes (they roll, and the front pair steer); +z forward ---- */
  const PERS=[{skill:0.92, aggr:0.75, name:"BRANDON"},{skill:0.7, aggr:0.35, name:"KAYLA"},{skill:0.55, aggr:0.9, name:"TYLER"}];
  const KCOL=["#c8281e","#2a5ab8","#d8a82a","#2a8a4a","#7a2a8a","#d8682a"];
  const kRRect=(P, hx, z0, z1, r)=>{ const N=5, pts=[]; for(const [cx, cz, a0] of [[hx-r, z1-r, 0],[-hx+r, z1-r, Math.PI/2],[-hx+r, z0+r, Math.PI],[hx-r, z0+r, Math.PI*1.5]])
      for(let i=0;i<=N;i++){ const a=a0+i/N*Math.PI/2; pts.push([cx+Math.cos(a)*r, cz+Math.sin(a)*r]); }
    pts.forEach((p, i)=>i ? P.lineTo(p[0], -p[1]) : P.moveTo(p[0], -p[1])); P.closePath(); };
  const ringGeo=(ox, oz0, oz1, ix, iz0, iz1, r, y0, h)=>{ const sh=new T.Shape(); kRRect(sh, ox, oz0, oz1, r); const hp=new T.Path(); kRRect(hp, ix, iz0, iz1, r*0.7); sh.holes.push(hp);
    const g=new T.ExtrudeGeometry(sh, {depth:h, bevelEnabled:true, bevelThickness:0.02, bevelSize:0.02, bevelSegments:2, curveSegments:6}); g.rotateX(-Math.PI/2); g.translate(0, y0, 0); return g; };
  const tyreGeo=(R, w, rimR)=>{ const p=[[rimR, -w/2],[R-0.03, -w/2],[R-0.008, -w/2+0.012],[R, -w/2+0.035],[R, w/2-0.035],[R-0.008, w/2-0.012],[R-0.03, w/2],[rimR, w/2]].map(a=>new T.Vector2(a[0], a[1]));
    const g=new T.LatheGeometry(p, 22); g.rotateZ(Math.PI/2); return g; };
  const kWheelGeo=(R, w, rim)=>{ const M=[], rimR=R*0.62;
    E(M, tyreGeo(R, w, rimR), 0, 0, 0, "#1c1c1e");
    E(M, new T.CylinderGeometry(rimR, rimR, w*0.86, 18), 0, 0, 0, rim, 0, 0, Math.PI/2);
    for(const s of [-1, 1]) E(M, new T.CylinderGeometry(rimR*0.42, rimR*0.42, 0.012, 12), s*w*0.44, 0, 0, "#3a3a3e", 0, 0, Math.PI/2);
    for(let i=0;i<5;i++){ const a=i/5*Math.PI*2; E(M, new T.BoxGeometry(0.012, rimR*0.62, 0.03), w*0.44, Math.cos(a)*rimR*0.55, Math.sin(a)*rimR*0.55, "#8a8e92", a, 0, 0); }
    return mergeEntries(M); };
  const WF={R:0.128, w:0.13, x:0.55, z:0.6}, WR={R:0.14, w:0.19, x:0.575, z:-0.58};
  const WGEO=[kWheelGeo(WF.R, WF.w, "#b8bcc0"), kWheelGeo(WR.R, WR.w, "#b8bcc0")];
  const numTex=(k, col)=>{ const cv=document.createElement("canvas"); cv.width=128; cv.height=96; const c=cv.getContext("2d");
    c.fillStyle="#e8dcc0"; c.fillRect(0, 0, 128, 96); c.strokeStyle=col; c.lineWidth=10; c.strokeRect(5, 5, 118, 86);
    c.fillStyle="#1a1a1e"; c.textAlign="center"; c.textBaseline="middle"; c.font="900 60px Arial"; c.fillText(String(k), 64, 52);
    const t2=new T.CanvasTexture(cv); t2.anisotropy=4; return t2; };
  const kartGeo=(col)=>{ const M=[];
    // the frame under it all: the floor pan, the rails and the axles
    E(M, rboxGeo(0.84, 0.035, 1.72, 0.015, 2), 0, 0.085, -0.02, "#3a3a3e");
    for(const s of [-1, 1]) E(M, new T.CylinderGeometry(0.018, 0.018, 1.66, 8), s*0.3, 0.1, -0.02, "#8a8e92", Math.PI/2, 0, 0);
    E(M, new T.CylinderGeometry(0.022, 0.022, 1.12, 10), 0, WR.R, WR.z, "#9a9ea2", 0, 0, Math.PI/2);
    E(M, new T.CylinderGeometry(0.016, 0.016, 0.98, 8), 0, WF.R, WF.z, "#8a8e92", 0, 0, Math.PI/2);
    // the wrap-round bumper, black rubber, the wheels inside it
    M.push({geo:ringGeo(0.78, -1.0, 1.06, 0.7, -0.92, 0.98, 0.26, 0.08, 0.1), matrix:new T.Matrix4(), color:new T.Color("#1e1e22")});
    // side pods, the nose fairing and the scuttle up to the column, in the kart's colour
    for(const s of [-1, 1]){ E(M, rboxGeo(0.21, 0.15, 0.74, 0.05, 2), s*0.56, 0.3, 0.0, col); E(M, rboxGeo(0.07, 0.028, 0.62, 0.012, 1), s*0.625, 0.38, 0.0, "#c8bca0"); }
    E(M, rboxGeo(0.98, 0.16, 0.3, 0.06, 2), 0, 0.26, 0.86, col);
    E(M, rboxGeo(0.56, 0.06, 0.5, 0.03, 2), 0, 0.33, 0.57, col, -0.34, 0, 0);
    E(M, rboxGeo(0.4, 0.07, 0.26, 0.03, 2), 0, 0.27, 0.32, "#2a2a2e");
    // the bucket seat, its sides and back raked back
    E(M, rboxGeo(0.42, 0.06, 0.4, 0.03, 2), 0, 0.18, -0.27, "#202024"); E(M, rboxGeo(0.46, 0.52, 0.07, 0.035, 2), 0, 0.42, -0.5, "#202024", -0.28, 0, 0);
    for(const s of [-1, 1]) E(M, rboxGeo(0.05, 0.26, 0.42, 0.02, 2), s*0.225, 0.3, -0.33, "#202024", -0.1, 0, 0);
    // pedals, the column and the wheel with its pad
    for(const s of [-1, 1]) E(M, new T.BoxGeometry(0.07, 0.11, 0.02), s*0.11, 0.17, 0.7, "#8a8e92", -0.4, 0, 0);
    E(M, new T.CylinderGeometry(0.016, 0.016, 0.46, 8), 0, 0.36, 0.33, "#3a3a3e", -1.0, 0, 0);
    E(M, new T.TorusGeometry(0.145, 0.019, 8, 22), 0, 0.52, 0.18, "#1a1a1e", -0.95, 0, 0);
    E(M, new T.CylinderGeometry(0.05, 0.05, 0.03, 12), 0, 0.515, 0.185, col, Math.PI/2-0.95, 0, 0);
    for(const a of [0, 2.1, -2.1]) E(M, new T.BoxGeometry(0.02, 0.13, 0.012), Math.sin(a)*0.065, 0.52+Math.cos(a)*0.065*Math.cos(0.95), 0.18-Math.cos(a)*0.065*Math.sin(0.95), "#2a2a2e", -0.95, 0, a);
    // the engine on the right behind the seat: block, finned head, air box, the chain guard, the silencer and its pipe
    E(M, rboxGeo(0.24, 0.2, 0.26, 0.03, 2), -0.36, 0.25, -0.68, "#55555a");
    for(let i=0;i<5;i++) E(M, new T.BoxGeometry(0.26, 0.012, 0.2), -0.36, 0.37+i*0.022, -0.68, "#6a6a6e");
    E(M, new T.CylinderGeometry(0.075, 0.075, 0.14, 14), -0.18, 0.36, -0.78, "#b8281e", 0, 0, Math.PI/2);
    E(M, rboxGeo(0.06, 0.16, 0.34, 0.02, 1), -0.5, 0.2, -0.6, "#2a2a2e");
    E(M, new T.CylinderGeometry(0.045, 0.045, 0.24, 12), -0.3, 0.27, -0.86, "#7a7e82", 0, 0, Math.PI/2);
    E(M, new T.CylinderGeometry(0.02, 0.02, 0.16, 8), -0.44, 0.3, -0.78, "#6a6e72", 0.5, 0, 0);
    // the fuel tank between the knees, its cap
    E(M, rboxGeo(0.2, 0.14, 0.22, 0.05, 2), 0, 0.2, 0.46, "#d8d0b8"); E(M, new T.CylinderGeometry(0.03, 0.03, 0.03, 10), 0, 0.285, 0.46, "#b8281e");
    return mergeEntries(M); };
  // the number board on the nose: its own small texture
  const numPlate=(k, col)=>{ const m=new T.Mesh(new T.PlaneGeometry(0.24, 0.12), new T.MeshStandardMaterial({map:numTex(k, col), roughness:0.6}));
    m.position.set(0, 0.285, 1.018); return m; };
  const wheelsFor=(g)=>{ const W=[]; for(const [k, D] of [[0, WF],[1, WR]]) for(const s of [-1, 1]){ const w=new T.Mesh(WGEO[k], kmat); w.position.set(s*D.x, D.R, D.z); w.rotation.order="YXZ"; w.castShadow=true; g.add(w); W.push({m:w, front:k===0, R:D.R}); } return W; };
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
  U.me=buildYou(); U.me.seed=0.4; U.me.g.visible=false; U.me.g.userData.noCull=true; U.helm=helmet(U.me, "#2a5ab8"); U.helm.visible=false;
  // (round 63) the batting helmet: a glossy shell, a short brim, the flap over the ear that faces the pitcher (the left), its vents
  U.bhelm=(()=>{ const P=U.me, h=P.h, M=[], m=new T.MeshStandardMaterial({vertexColors:true, roughness:0.22, metalness:0.12});
    E(M, new T.SphereGeometry(0.143*h, 22, 14, 0, 6.283, 0, 1.72), 0, 0.125*h, -0.008, "#1e2a48");
    E(M, new T.CylinderGeometry(0.152*h, 0.152*h, 0.014, 22, 1, false, -1.05, 2.1), 0, 0.083*h, 0.03*h, "#1e2a48", 0.22, 0, 0);
    E(M, new T.SphereGeometry(0.146*h, 14, 10, 2.65, 0.95, 1.5, 0.75), 0, 0.125*h, -0.008, "#1e2a48");
    E(M, rboxGeo(0.035, 0.11*h, 0.12*h, 0.015, 2), 0.128*h, 0.05*h, 0.0, "#1e2a48", 0, 0, -0.12);
    for(const sx of [-0.05, 0.05]) E(M, new T.CylinderGeometry(0.012, 0.012, 0.01, 10), sx*h, 0.262*h, 0.0, "#0e1424");
    E(M, rboxGeo(0.05*h, 0.022*h, 0.006, 0.003, 1), 0, 0.22*h, 0.11*h, "#c8b070", -0.73, 0, 0);
    const g=new T.Mesh(mergeEntries(M), m); g.castShadow=true; g.visible=false; P.B[P.j.head].add(g); return g; })();

  /* ---- the karts: four on the track (one is yours when you race) and four waiting in the pit ---- */
  const near=(K, hint)=>{ let best=1e9, bi=0, bt=0, lo=hint===undefined ? 0 : hint-10, hi=hint===undefined ? n : hint+10;
    for(let k=lo;k<hi;k++){ const i=((k%n)+n)%n, a=FP.track[i], b=FP.track[(i+1)%n], ex=b.x-a.x, ez=b.z-a.z, L2=ex*ex+ez*ez||1e-6, t=clamp(((K.x-a.x)*ex+(K.z-a.z)*ez)/L2, 0, 1), d=Math.hypot(K.x-a.x-ex*t, K.z-a.z-ez*t);
      if(d<best){ best=d; bi=i; bt=t; } }
    const a=FP.track[bi], b=FP.track[(bi+1)%n], ex=b.x-a.x, ez=b.z-a.z, Lg=Math.hypot(ex, ez)||1e-6, rx=-ez/Lg, rz=ex/Lg, px=a.x+ex*bt, pz=a.z+ez*bt;
    const sb=(bi+1<n) ? b.s : L; return {i:bi, s:a.s+(sb-a.s)*bt, lat:(K.x-px)*rx+(K.z-pz)*rz, rx:rx, rz:rz}; };
  const S0=FP.track[FP.si].s, relS=(s2)=>((s2-S0)%L+L)%L;
  const mkKart=(k, col, ai)=>{ const g=new T.Group(), m=new T.Mesh(kartGeo(col), kmat); m.castShadow=true; g.add(m); g.add(numPlate([7, 22, 41, 3][k], col)); g.rotation.order="YXZ"; g.userData.noCull=true; scene.add(g);
    const pr=PERS[k%PERS.length];
    const K={g:g, x:0, z:0, h:0, v:0, steer:0, ai:ai, idx:0, s:0, lap:0, hi:0, prog:0, k:k, P:null, vmax:ai ? 9.7+pr.skill*1.6 : 11.6, col:col, wob:k*1.7+0.4, bump:0,
             skill:pr.skill, aggr:pr.aggr, line:0, hands:0, lat:0, form:1, spin:null, recover:0, pass:0, judge:1};
    K.wheels=wheelsFor(g);
    if(ai){ K.P=rider(k, ["#d8d0c0","#2a2a2e","#b8281e","#2a5ab8"][k%4]); K.P.g.position.set(0, 0, -0.3); g.add(K.P.g); }
    return K; };
  for(let k=0;k<3;k++){ const K=mkKart(k, KCOL[k], true), p=FP.at(FP.track[FP.si].s+20+k*55); K.x=p.x; K.z=p.z; K.h=p.h; Object.assign(K, near(K)); K.idx=K.i; K.rs=relS(K.s); U.karts.push(K); }
  U.myKart=mkKart(3, KCOL[3], false); U.myKart.g.visible=false; U.myKart.P=U.me;
  // the waiting ones, nose out in the pit
  { const M=[]; for(let k=0;k<4;k++){ const g=mergeEntries([{geo:kartGeo(KCOL[(k+3)%6]), matrix:new T.Matrix4(), color:new T.Color("#ffffff")}].concat([[0, WF],[1, WR]].flatMap(([i, D])=>[-1, 1].map(sd=>({geo:WGEO[i], matrix:new T.Matrix4().makeTranslation(sd*D.x, D.R, D.z), color:new T.Color("#ffffff")}))))); g.applyMatrix4(new T.Matrix4().compose(V3(946.5+k*2.0, FP.TY, -2094.2+(k%2)*0.2), new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI, 0)), V3(1,1,1))); M.push({geo:g, matrix:new T.Matrix4(), color:new T.Color("#ffffff")}); addCol(946.5+k*2.0-0.6, 946.5+k*2.0+0.6, -2095.1, -2093.3, FP.TY-0.5, FP.TY+0.5); }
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
    E(M, new T.CylinderGeometry(0.025, 0.025, 0.02, 12), 0, -0.005, 0, "#1a1a1e"); for(let i=0;i<7;i++) E(M, new T.CylinderGeometry(0.0158, 0.0158, 0.022, 10), 0, 0.03+i*0.03, 0, "#2a2a30", 0.18, 0, 0); E(M, new T.CylinderGeometry(0.0352, 0.0352, 0.05, 14), 0, 0.72, 0, "#1e2a48");
    U.batM=new T.Mesh(mergeEntries(M), kmat); U.batM.visible=false; U.batM.userData.noCull=true; scene.add(U.batM); }
  // where you mean to meet it: a ring and a dot in the plane over the plate, moved with the mouse; the strike zone's frame; the machine's light
  { const gm=new T.MeshBasicMaterial({color:0xf4c430, transparent:true, opacity:0.8, depthWrite:false, toneMapped:false});
    U.aim=new T.Group(); U.aim.add(new T.Mesh(new T.TorusGeometry(0.1, 0.007, 6, 28), gm)); U.aim.add(new T.Mesh(new T.CircleGeometry(0.014, 12), gm)); U.aimM=gm;
    U.aim.visible=false; U.aim.userData.noCull=true; scene.add(U.aim);
    const zg=new T.BufferGeometry().setFromPoints([V3(-0.22, 0, 0), V3(0.22, 0, 0), V3(0.22, 0.6, 0), V3(-0.22, 0.6, 0), V3(-0.22, 0, 0)]);
    U.zone=new T.Line(zg, new T.LineBasicMaterial({color:0xd8d0c0, transparent:true, opacity:0.35, depthWrite:false, toneMapped:false})); U.zone.visible=false; U.zone.userData.noCull=true; scene.add(U.zone);
    U.lightM=new T.MeshBasicMaterial({color:0x5a1a14, toneMapped:false}); U.light=new T.Mesh(new T.SphereGeometry(0.07, 14, 10), U.lightM); U.light.visible=false; U.light.userData.noCull=true; scene.add(U.light);
    U.shadow=new T.Mesh(new T.CircleGeometry(0.045, 14), new T.MeshBasicMaterial({color:0x0a140c, transparent:true, opacity:0.45, depthWrite:false})); U.shadow.rotation.x=-Math.PI/2; U.shadow.visible=false; U.shadow.userData.noCull=true; scene.add(U.shadow); }
  U.balls=[]; for(let k=0;k<3;k++){ const m=new T.Mesh(new T.SphereGeometry(0.037, 14, 10), new T.MeshStandardMaterial({color:0xd8d2c4, roughness:0.6})); m.visible=false; m.castShadow=true; m.userData.noCull=true; scene.add(m);
    U.balls.push({m:m, p:new T.Vector3(), v:new T.Vector3(), st:"idle", t:0}); }

  /* ---- the panel ---- */
  const st=document.createElement("style");
  st.textContent="#funp{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:14;display:none;min-width:min(440px,92vw);"+
    "background:rgba(14,18,22,0.86);border:1px solid #3a4a5a;border-radius:6px;padding:9px 14px;font-family:'JetBrains Mono',monospace;color:#e8ece6;box-shadow:0 6px 24px rgba(0,0,0,0.5)}"+
    "#funp.show{display:block}#funp .hd{display:flex;justify-content:space-between;gap:12px;align-items:baseline}#funp .t{font-family:'Oswald',sans-serif;font-size:17px;letter-spacing:.12em;color:#f4c430}"+
    "#funp .sc{font-size:14px}#funp .row{margin-top:6px;font-size:13px;color:#cfe0d4;min-height:18px}#funp .row b{color:#f4c430;font-weight:500}#funp .big{font-family:'Oswald',sans-serif;font-size:30px;text-align:center;color:#f4c430;letter-spacing:.1em}"+
    "#funp .keys{margin-top:6px;font-size:10px;color:#9aa1ab}#funp .keys b{color:#f4c430;font-weight:500}"+
    "#funp.side{left:14px;top:auto;bottom:14px;transform:none;min-width:0;width:min(330px,46vw);padding:7px 11px}#funp.side .t{font-size:14px}#funp.side .big{font-size:22px}#funp.side .hd{flex-wrap:wrap}";
  document.head.appendChild(st);
  const el=document.createElement("div"); el.id="funp"; el.innerHTML='<div class="hd"><span class="t"></span><span class="sc"></span></div><div class="row r1"></div><div class="big"></div><div class="row r2"></div><div class="keys"></div>';
  document.body.appendChild(el); U.panel=el;
  const Q=(s)=>el.querySelector(s);
  U.show=(title, keysHtml)=>{ el.classList.toggle("side", U.mode==="bat" || U.mode==="golf"); Q(".t").textContent=title; Q(".keys").innerHTML=keysHtml; Q(".sc").textContent=""; Q(".r1").innerHTML=""; Q(".r2").innerHTML=""; Q(".big").textContent=""; el.classList.add("show"); };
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
      all.forEach((k2, i)=>{ const g=FP.grid[order[i]]; k2.x=g.x; k2.z=g.z; k2.h=g.h; k2.v=0; k2.steer=0; Object.assign(k2, near(k2)); k2.idx=k2.i; k2.rs=relS(k2.s); k2.lap=-1; k2.hi=-1; k2.prog=k2.rs-L; k2.fin=0; k2.lapT=0; k2.best=0; k2.lapDone=false; k2.spin=null; k2.recover=0; k2.line=0; k2.hands=0; k2.goT=0; k2.inBend=false; k2.lift=0; k2.pass=0; });
      U.race={state:"count", t:3.4, time:0, lapStart:0, place:0, fin:[]};
      U.show("GO-KARTS", "<b>W</b> / <b>S</b> or the arrows: gas and brake · <b>A</b> / <b>D</b> steer · <b>MOUSE</b> look round · <b>E</b> climb out"); }
    else if(mode==="boat"){ U.ride=U.cam=true; const B=U.myBoat; B.g.visible=true; B.g.add(U.me.g); U.me.g.position.set(0, 0.12, -0.1); U.me.g.rotation.set(0, 0, 0); U.me.g.visible=true; U.helm.visible=false;
      B.x=(PO.dock.x0+PO.dock.x1)/2; B.z=PO.dock.z0-1.5; B.h=Math.PI; B.vx=B.vz=B.w=0; B.soaked=0; U.boats.forEach(b=>b.soaked=0);
      U.bout={t:180, hit:0, got:0, msg:""};
      U.show("BUMPER BOATS", "<b>W</b> / <b>S</b> throttle · <b>A</b> / <b>D</b> steer · hold <b>SPACE</b> or the <b>MOUSE</b> to squirt · <b>E</b> climb out"); }
    else if(mode==="golf"){ U.ride=U.cam=true; U.golfStart(); }
    else { U.ride=U.cam=true; U.bat={c:cage, n:0, hits:0, hr:0, best:0, pts:0, run:0, wait:2.6, sw:-1, last:"", lastC:"#cfe0d4", ball:null, ax:cage.plate.x, ay:Y+0.82, marks:[], pop:0, popT:"", popC:"#f4c430"};
      player.pos.set(cage.plate.x-0.68, 0, cage.plate.z+0.05); player.feetY=Y+0.03; player.yaw=-Math.PI/2; U.batM.visible=true; U.aim.visible=U.zone.visible=U.light.visible=true;
      scene.add(U.me.g); U.me.g.visible=true; U.helm.visible=false; U.bhelm.visible=true; U.me.B[U.me.j.spine].add(U.batM); U.batM.position.set(0, 0, 0);
      U.zone.position.set(cage.plate.x, Y+0.5, cage.plate.z); U.light.position.set(cage.mach.x+0.28, Y+1.32, cage.mach.z+0.1);
      U.show("BATTING · CAGE "+(cage.i+1)+" · "+cage.mph+" MPH", "<b>MOUSE</b> or <b>W A S D</b> move the ring to the pitch · <b>SPACE</b> or <b>CLICK</b> swing · watch the light: red, amber, <b>GREEN</b> · twenty pitches · <b>E</b> step out");
      chartDraw(U.bat); }
    toast(mode==="kart" ? "STRAP IN" : mode==="boat" ? "CAST OFF" : "STEP IN", "#f4c430");
  };
  U.stop=function(msg){
    if(!U.on) return; const mode=U.mode;
    if(mode==="kart"){ U.myKart.g.visible=false; scene.add(U.me.g); U.me.g.visible=false; U.helm.visible=false; player.pos.set(FP.pit.x, 0, FP.pit.z); player.feetY=FP.TY; player.yaw=0;
      U.karts.forEach(k2=>{ k2.v*=0.5; }); }
    else if(mode==="boat"){ U.myBoat.g.visible=false; scene.add(U.me.g); U.me.g.visible=false; player.pos.set(PO.gate.x, 0, PO.dock.z1+0.5); player.feetY=PO.DK+0.012; player.yaw=Math.PI; }
    else if(mode==="golf") U.golfStop();
    else { U.batM.visible=false; U.aim.visible=U.zone.visible=U.light.visible=U.shadow.visible=false; for(const b of U.balls){ b.m.visible=false; b.st="idle"; } const c=U.bat.c; player.pos.set(c.door.x, 0, c.door.z+0.6); player.feetY=Y+0.04; player.yaw=0;
      U.me.g.visible=false; U.helm.visible=false; U.bhelm.visible=false; chartEl.style.display="none"; }
    U.on=false; U.ride=false; U.cam=false; U.mode=null; U.race=U.bout=U.bat=U.golf=null; el.classList.remove("show");
    if(msg) toast(msg, "#cfe0d4");
  };
  U.key=function(e){
    if(!U.on) return false; const c=e.code;
    if(c==="KeyE" || c==="Escape"){ if(!e.repeat) U.stop(U.mode==="kart" ? "YOU CLIMB OUT IN THE PIT" : U.mode==="boat" ? "YOU STEP UP ONTO THE DOCK" : U.mode==="golf" ? "YOU HAND THE PUTTER BACK" : "YOU HANG THE BAT BACK UP"); return true; }
    if(c==="Space"){ if(!e.repeat){ if(U.mode==="bat") U.swing(); else if(U.mode==="golf") U.golfPress(); } if(U.mode==="boat") U.firing=true; return true; }
    if(U.mode==="golf" && U.golf && !e.repeat){ const G=U.golf;
      if(c==="KeyQ"){ if(!G.moving && !G.sunk) G.a=Math.atan2(G.H.cup[0]-G.bx, G.H.cup[1]-G.bz); return true; }
      if(c==="KeyR"){ G.top=!G.top; U._camInit=false; return true; } }
    if(["KeyC","KeyF","KeyK","KeyJ","KeyO","KeyI","KeyL","Enter","NumpadEnter"].includes(c)) return true;
    return false; };
  U.keyup=function(e){ if(e.code==="Space"){ U.firing=false; if(U.mode==="golf") U.golfRelease(); } };
  U.mouse=function(dx, dy){ if(U.mode==="golf" && U.golf){ const G=U.golf; if(!G.moving && !G.sunk) G.a-=dx*0.0011*(keys.ShiftLeft || keys.ShiftRight ? 0.22 : 1); return; }
    if(U.mode==="bat" && U.bat){ const b=U.bat, c=b.c; b.ax=clamp(b.ax+dx*0.0011, c.plate.x-0.36, c.plate.x+0.36); b.ay=clamp(b.ay-dy*0.0011, Y+0.38, Y+1.3); return; }
    U.camYaw-=dx*0.0042; U.camPitch=clamp(U.camPitch-dy*0.003, 0.02, 0.9); };
  U.prompt=()=>"E  ·  "+(U.mode==="kart" ? "CLIMB OUT" : U.mode==="boat" ? "STEP OFF" : U.mode==="golf" ? "WALK OFF THE COURSE" : "STEP OUT");
  renderer.domElement.addEventListener("mousedown", (e)=>{ if(!U.on || e.button!==0) return; if(U.mode==="bat") U.swing(); else if(U.mode==="golf") U.golfPress(); else if(U.mode==="boat") U.firing=true; });
  addEventListener("mouseup", ()=>{ U.firing=false; if(U.on && U.mode==="golf") U.golfRelease(); });

  /* ================================================================ the karts ================================================================ */
  // the walls and the laps, after any move: pushed back off the tyres past (tw − 0.6) and slowed by how square it hit them
  const wallsLaps=(K, dt)=>{
    const N=near(K, K.idx); K.idx=N.i; K.lat=N.lat; const lim=FP.tw-0.6;
    if(Math.abs(N.lat)>lim){ const o=(Math.abs(N.lat)-lim)*Math.sign(N.lat); K.x-=N.rx*o; K.z-=N.rz*o;
      if(K.spin){ const vn=K.svx*N.rx+K.svz*N.rz; if(vn*Math.sign(N.lat)>0){ K.svx-=N.rx*vn*1.4; K.svz-=N.rz*vn*1.4; } K.svx*=0.8; K.svz*=0.8; }
      else {
        // (it slides along the tyres: the speed into them is lost, and it is turned along the wall)
        const into=Math.abs(Math.sin(K.h)*N.rx+Math.cos(K.h)*N.rz); K.v*=Math.max(0.35, Math.sqrt(1-into*into)-0.08*into)*(1-dt*0.5);
        const th=FP.at(N.s).h; let dh=Math.atan2(Math.sin(th-K.h), Math.cos(th-K.h)); if(Math.abs(dh)>Math.PI/2) dh=Math.atan2(Math.sin(th+Math.PI-K.h), Math.cos(th+Math.PI-K.h)); K.h+=dh*0.85;
        if(K.bump<=0 && Math.abs(K.v)>2.5 && into>0.12){ K.bump=0.4; K.hitWall=(K.hitWall||0)+1; if(typeof AUDIO!=="undefined") AUDIO.blip("thump", K.x, K.z); } } }
    K.bump-=dt;
    // the laps: across the line forward is one, back across it takes it off
    const rs=relS(N.s), ds=rs-K.rs; if(ds<-L/2){ K.lap++; if(K.lap>K.hi){ K.hi=K.lap; K.lapDone=true; } } else if(ds>L/2) K.lap--;
    K.s=N.s; K.rs=rs; K.prog=K.lap*L+rs; };
  const kartStep=(K, dt, thr, brk, st)=>{
    const steerT=st*0.42/(1+Math.abs(K.v)*0.06); K.steer+=(steerT-K.steer)*Math.min(1, dt*8);
    // the brake stops it; only your own, held at a standstill, backs it up
    K.revT=brk && K.v<0.3 && !K.ai && !K.hold ? (K.revT||0)+dt : 0;
    let a=thr*4.2-K.v*0.05-Math.sign(K.v)*0.25;
    if(brk && K.v>0.3) a-=9.5*Math.min(1, brk); else if(K.revT>0.35) a=-3.0; else if(!thr && Math.abs(K.v)<0.3){ a=0; K.v*=0.85; }
    K.v=clamp(K.v+a*dt, K.revT>0.35 ? -2.5 : Math.min(K.v, 0), K.vmax*(K.form||1));
    let w=K.v*Math.tan(K.steer)/1.05; const wl=8.5/Math.max(1, Math.abs(K.v)); w=clamp(w, -wl, wl); K.h+=w*dt;
    K.x+=Math.sin(K.h)*K.v*dt; K.z+=Math.cos(K.h)*K.v*dt; K.w=w;
    wallsLaps(K, dt); };
  const kartsTouch=(all)=>{ for(let i=0;i<all.length;i++) for(let j=i+1;j<all.length;j++){ const a=all[i], b=all[j]; if(!a.live || !b.live) continue; const dx=b.x-a.x, dz=b.z-a.z, d=Math.hypot(dx, dz);
    if(d<1.5 && d>1e-4){ const o=(1.5-d)/2, ux=dx/d, uz=dz/d; a.x-=ux*o; a.z-=uz*o; b.x+=ux*o; b.z+=uz*o;
      // (only the closing speed along the line between them is traded, once, as the boats do)
      const ca=Math.sin(a.h)*ux+Math.cos(a.h)*uz, cb=Math.sin(b.h)*ux+Math.cos(b.h)*uz, rv=b.v*cb-a.v*ca;
      if(rv<0){ const J=-rv*0.8/2; a.v-=J*ca; b.v+=J*cb; }
      // a good knock on the side of a kart in a bend can turn it round
      if(rv<-3.2){ for(const [k2, sg] of [[a, 1],[b, -1]]) if(k2.ai && !k2.spin && Math.random()<0.35) spinOut(k2, sg*(Math.random()<0.5 ? 1 : -1)); }
      if((a.bump<=0 || b.bump<=0) && rv<-1.5){ a.bump=b.bump=0.4; if(typeof AUDIO!=="undefined") AUDIO.blip("clunk", a.x, a.z); } } } };
  /* The others drive like people (round 63). Each has a hand (`skill`: how close to the line and the limit, how quick the
     hands are, how often it goes wrong), a temper (`aggr`: how late it brakes, how keen it is to pass) and its form on the
     day (`form`, drawn again every lap). Its line is its own: in from the outside to the apex and out again, as well as it
     can judge the bend, with a slow wander of its own on top. It judges each bend's speed afresh (`judge`), now and then
     badly, and then runs wide into the tyres; it lifts for no reason, gets the start wrong, gets held up and dives for the
     inside of the kart in front, or sits behind it; and once in a while, pushed too hard in a bend or knocked, it spins,
     sits there a moment and turns round to rejoin. */
  const kr=(a, b)=>a+Math.random()*(b-a);
  const spinOut=(K, dir)=>{ if(K.spin) return; K.spin={t:0, dur:kr(0.9, 1.6), r:dir*kr(4.5, 6.5)}; K.svx=Math.sin(K.h)*K.v; K.svz=Math.cos(K.h)*K.v; K.v=0; K.steer=0;
    if(typeof AUDIO!=="undefined") AUDIO.blip("hiss", K.x, K.z); };
  const curve=(s, a, b)=>{ const p=FP.at(s+a), q=FP.at(s+b); return Math.atan2(Math.sin(q.h-p.h), Math.cos(q.h-p.h)); };
  const wav=(K, f)=>Math.sin(U.t*f+K.wob)*0.6+Math.sin(U.t*f*2.37+K.wob*1.9)*0.4;
  const aiDrive=(K, dt, go)=>{
    // spun: the kart slides on as it turns and stops; then it sits, and turns back the right way to rejoin
    if(K.spin){ const S=K.spin; S.t+=dt; K.h+=S.r*dt; S.r*=Math.exp(-dt*2.4); const f=Math.exp(-dt*2.2); K.svx*=f; K.svz*=f;
      K.x+=K.svx*dt; K.z+=K.svz*dt; K.w=S.r; wallsLaps(K, dt); if(S.t>S.dur+kr(0.2, 0.9)*(1.2-K.skill)){ K.spin=null; K.v=0; K.recover=2.5; } return; }
    if(!go){ K.goT=0; K.startT=kr(0.12, 0.35)+(1-K.skill)*kr(0, 0.9); kartStep(K, dt, 0, 1, 0); return; }
    K.goT=(K.goT||0)+dt; if(K.lapSeen!==K.lap){ K.lapSeen=K.lap; K.form=1+kr(-0.035, 0.02)*(1.3-K.skill); }
    const c=FP.at(K.s), now=curve(K.s, -2, 5), soon=curve(K.s, 4, 16);
    // a new bend: how fast it can go through it, guessed; once in a while badly
    const sign=Math.sign(soon)||1, big=Math.abs(soon)>0.25;
    if(big && !K.inBend){ K.inBend=true; K.judge=1+kr(-0.08, 0.1)*(1.25-K.skill)+K.aggr*0.04; if(Math.random()<0.13*(1.15-K.skill)) K.judge=kr(1.2, 1.38); }
    if(!big && Math.abs(now)<0.12) K.inBend=false;
    // the line: outside before the bend, the apex in it, its own wander and any pass on top
    const into=Math.min(1, Math.abs(now)*1.6), before=Math.min(1, Math.abs(soon)*1.4)*(1-into), lim=FP.tw-1.05;
    let lane=Math.sign(now||soon)*into*(0.9+K.skill*0.9)-sign*before*(0.7+K.skill*0.7);
    lane+=wav(K, 0.23)*(0.35+(1-K.skill)*0.9)+(K.pass||0);
    K.line+=(clamp(lane, -lim, lim)-K.line)*Math.min(1, dt*(0.9+K.skill*1.2));
    // the kart in front, if any: sit behind it, or pick a side and go
    K.pass=(K.pass||0)*Math.exp(-dt*0.5); let vcap=1e9;
    for(const o of U.karts.concat(U.mode==="kart" ? [U.myKart] : [])){ if(o===K || !o.live) continue; let gap=relS(o.s)-K.rs; if(gap<-L/2) gap+=L; if(gap>L/2) gap-=L;
      if(gap>0.5 && gap<7.5){ const side=(o.lat||0)-(K.lat||0); if(Math.abs(side)>1.5) continue;
        if(K.v>(o.spin ? 0 : o.v)+0.4 && K.aggr>0.5 && gap<5) K.pass=clamp(((o.lat||0)>0 ? 1 : -1)*1.6, -2, 2);
        else if(gap<3.2) vcap=Math.min(vcap, (o.spin ? 0 : o.v)-0.3+gap*0.25); } }
    // where it points: a point down its line, steered for with its own hands (slow to react, a little unsteady)
    const ahead=FP.at(K.s+3.2+K.v*0.32), tx=ahead.x+Math.cos(ahead.h)*K.line, tz=ahead.z-Math.sin(ahead.h)*K.line;
    const want=Math.atan2(tx-K.x, tz-K.z), e=Math.atan2(Math.sin(want-K.h), Math.cos(want-K.h));
    const cmd=clamp(e*(1.7+K.skill*0.9)+wav(K, 3.1)*0.07*(1.2-K.skill), -1, 1); K.hands+=(cmd-K.hands)*Math.min(1, dt*(3.5+K.skill*6));
    // how fast: the bend as it judged it, its form, now and then a lift
    let vt=K.vmax*clamp(1-Math.max(Math.abs(soon)*0.44, Math.abs(now)*0.52)/(K.judge||1), 0.5, 1);
    vt=Math.min(vt, vcap); if(K.recover>0){ K.recover-=dt; vt=Math.min(vt, 3+(2.5-K.recover)*2.5); }
    if(K.lift>0){ K.lift-=dt; vt*=0.72; } else if(Math.random()<dt*0.02*(1.2-K.skill)) K.lift=kr(0.3, 0.9);
    const thr=K.goT<K.startT ? 0 : clamp((vt-K.v)*0.9+0.15, 0, 1), brk=K.v>vt+0.5+K.aggr*0.6 ? clamp((K.v-vt)*0.5, 0.3, 1) : 0;
    // held at the tyres' limit (turning as hard as the grip allows), a poor hand loses the back and round it goes
    if(Math.abs(K.w)*K.v>7.6 && K.v>6 && Math.random()<dt*0.14*(1.25-K.skill)*(K.judge>1.15 ? 2.5 : 1)) { spinOut(K, Math.sign(K.w)||1); return; }
    kartStep(K, dt, thr, brk, K.hands); };
  const placeKart=(K, t, dt)=>{ K.g.position.set(K.x, FP.TY+0.005, K.z); K.g.rotation.set(0, K.h, -clamp(K.w*Math.abs(K.spin ? 3 : K.v)*0.0045, -0.06, 0.06));
    if(K.wheels){ K.roll=(K.roll||0)+(K.spin ? Math.hypot(K.svx, K.svz)*0.3 : K.v)*Math.min(0.05, dt)/0.135;
      for(const W of K.wheels){ W.m.rotation.x=K.roll*0.135/W.R; W.m.rotation.y=W.front ? K.steer*1.6 : 0; } }
    if(K.P && K.g.visible) seatPose(K.P, t, "kart", K.spin ? 0.9*Math.sign(K.spin.r) : K.steer*2.2); };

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
  const G=9.8;
  // the spray chart: a field drawn small in the panel, each hit put where it would have landed
  const chartEl=document.createElement("canvas"); chartEl.width=440; chartEl.height=250; chartEl.style.cssText="display:none;width:220px;height:125px;margin:6px auto 0;";
  el.insertBefore(chartEl, Q(".keys"));
  const FENCE=300, CS=0.62;                                                       // (the fence at 300 ft; feet to chart pixels)
  const chartDraw=(b)=>{ chartEl.style.display="block"; const g=chartEl.getContext("2d"), W=chartEl.width, H=chartEl.height, hx=W/2, hy=H-12;
    g.clearRect(0, 0, W, H); const P=(ft, a)=>[hx+Math.sin(a)*ft*CS, hy-Math.cos(a)*ft*CS];
    g.fillStyle="#2a5a32"; g.beginPath(); g.moveTo(hx, hy); for(let a=-0.785;a<=0.786;a+=0.05){ const p=P(FENCE, a); g.lineTo(p[0], p[1]); } g.closePath(); g.fill();
    g.fillStyle="#7a6040"; g.beginPath(); g.moveTo(hx, hy); for(let a=-0.785;a<=0.786;a+=0.1){ const p=P(125, a); g.lineTo(p[0], p[1]); } g.closePath(); g.fill();
    g.fillStyle="#3a7a40"; g.beginPath(); const d=90*CS/Math.SQRT2; g.moveTo(hx, hy-9); g.lineTo(hx+d-8, hy-d); g.lineTo(hx, hy-2*d+9); g.lineTo(hx-d+8, hy-d); g.closePath(); g.fill();
    g.strokeStyle="#d8d0c0"; g.lineWidth=2; g.beginPath(); { const a=P(FENCE+6, -0.785), c2=P(FENCE+6, 0.785); g.moveTo(a[0], a[1]); g.lineTo(hx, hy); g.lineTo(c2[0], c2[1]); } g.stroke();
    g.strokeStyle="#c8a040"; g.lineWidth=4; g.beginPath(); for(let a=-0.785;a<=0.786;a+=0.05){ const p=P(FENCE, a); if(a<-0.78) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]); } g.stroke();
    g.fillStyle="rgba(216,208,192,0.55)"; g.font="600 15px 'JetBrains Mono',monospace"; g.textAlign="center"; g.fillText(FENCE+" FT", hx, hy-FENCE*CS-6);
    for(const m of b.marks){ const p=P(m.ft, m.a); g.fillStyle=m.c; g.beginPath(); g.arc(p[0], p[1], m.last ? 7 : 5, 0, 7); g.fill(); if(m.last){ g.strokeStyle="#ffffff"; g.lineWidth=2; g.stroke(); } } };
  // the swing in the spine's frame (the body faces +z, its right is −x; the pitch comes from +x): the grip and the way the bat points, by phase
  // (round 65: the hands set off the chest in front of the back shoulder, a little under it, the knob down at the catcher, the bat
  //  near upright over the shoulder; and each key its own elbows (pr the front, left arm's; pl the back, right arm's): in the
  //  stance the front elbow down and in front of the chest, the back one up and out; through the zone both down; in the finish
  //  the back arm across the chest, its elbow down and forward, the front one out. A pole that pointed back put the left
  //  elbow inside the chest, and the arm read as cut off at the shoulder)
  const SWK=[{u:-1, g:[-0.12, 0.40, 0.25], d:[-0.30, 0.86, -0.42], tw:-0.32, pr:[0.25, -1, 0.65], pl:[-0.9, -0.35, -0.2]},
             {u:0, g:[-0.15, 0.42, 0.21], d:[-0.36, 0.80, -0.48], tw:-0.42, pr:[0.2, -1, 0.6], pl:[-0.9, -0.3, -0.25]},
             {u:0.45, g:[0.04, 0.2, 0.42], d:[0.02, -0.08, 1], tw:0.25, pr:[0.35, -1, 0.1], pl:[-0.25, -1, 0.15]},
             {u:0.75, g:[0.22, 0.34, 0.30], d:[0.3, 0.35, -0.6], tw:0.62, pr:[0.7, -0.6, -0.1], pl:[-0.2, -1, 0.5]},
             {u:1, g:[0.20, 0.44, 0.22], d:[-0.25, 0.4, -0.88], tw:0.7, pr:[0.9, -0.3, -0.25], pl:[-0.15, -1, 0.6]},
             {u:1.6, g:[-0.12, 0.40, 0.25], d:[-0.30, 0.86, -0.42], tw:-0.32, pr:[0.25, -1, 0.65], pl:[-0.9, -0.35, -0.2]}];
  const _bg=new T.Vector3(), _bd=new T.Vector3(), _ba=new T.Vector3(), _bb=new T.Vector3(), _hl=new T.Vector3(), _hr=new T.Vector3(), _pL=new T.Vector3(), _pR=new T.Vector3();
  const swingAt=(u)=>{ let i=0; while(i<SWK.length-2 && u>SWK[i+1].u) i++; const A=SWK[i], Bk=SWK[i+1], f=smoothstep(0, 1, clamp((u-A.u)/(Bk.u-A.u), 0, 1));
    _bg.set(A.g[0]+(Bk.g[0]-A.g[0])*f, A.g[1]+(Bk.g[1]-A.g[1])*f, A.g[2]+(Bk.g[2]-A.g[2])*f);
    _pL.set(A.pl[0]+(Bk.pl[0]-A.pl[0])*f, A.pl[1]+(Bk.pl[1]-A.pl[1])*f, A.pl[2]+(Bk.pl[2]-A.pl[2])*f).normalize();
    _pR.set(A.pr[0]+(Bk.pr[0]-A.pr[0])*f, A.pr[1]+(Bk.pr[1]-A.pr[1])*f, A.pr[2]+(Bk.pr[2]-A.pr[2])*f).normalize();
    _ba.set(A.d[0], A.d[1], A.d[2]).normalize(); _bb.set(Bk.d[0], Bk.d[1], Bk.d[2]).normalize(); _bd.copy(_ba).lerp(_bb, f).normalize(); return A.tw+(Bk.tw-A.tw)*f; };
  const poseBatter=(b, t)=>{ const P=U.me, Bn=P.B, J=P.j, c=b.c, u=b.sw>=0 ? Math.min(1.6, b.sw) : -1;
    P.g.position.set(c.plate.x-0.7, Y+0.03, c.plate.z+0.04); P.g.rotation.set(0, Math.PI/2, 0);
    poseP(P, "stand", 0, t);
    const tw=swingAt(u), low=clamp((Y+0.82-b.ay)*0.55, -0.12, 0.25);             // (a low pitch: the knees give and the hands come down)
    // (round 63: an athletic stance, the feet wider than the shoulders, knees well bent, the weight back, the chest over the plate)
    const sq=u<0 ? 1 : 1-0.45*smoothstep(0.3, 0.9, u);
    Bn[J.root].position.y-=low*0.35+0.075*sq; Bn[J.root].rotation.y=tw*0.45; Bn[J.spine].rotation.set(0.22+low*0.4, tw*0.55, 0);
    Bn[J.hpL].rotation.set(-0.5*sq-low, 0, -0.3); Bn[J.hpR].rotation.set(-0.38*sq-low, 0, 0.3+(u>0.3 ? 0.12 : 0)); Bn[J.knL].rotation.x=0.72*sq+low*1.6; Bn[J.knR].rotation.x=0.6*sq+low*1.6+(u>0.3 ? 0.3 : 0);
    if(u>=0 && u<0.4){ const k=Math.sin(u/0.4*Math.PI); Bn[J.hpR].rotation.x-=0.12*k; }                 // (the front foot strides)
    Bn[J.head].rotation.set(0.05, clamp(1.35-tw, 0.5, 1.6), 0);                                          // (eyes on the machine)
    // (through the zone the barrel comes down or up to the ring's height: the ring's height in the spine's frame)
    { const w=u<0 ? 0 : smoothstep(0.08, 0.45, u)*(1-smoothstep(0.45, 0.8, u));
      if(w>0){ const tl=b.ay-(Y+0.03)-Bn[J.root].position.y-Bn[J.spine].position.y, want=clamp((tl-_bg.y)/0.62, -0.85, 0.35); _bd.y+=(want-_bd.y)*w; _bd.normalize(); } }
    U.batM.position.copy(_bg).addScaledVector(_bd, -0.07); U.batM.quaternion.setFromUnitVectors(V3(0, 1, 0), _bd);
    _hl.copy(_bg); _hr.copy(_bg).addScaledVector(_bd, 0.1);
    _armTo(P, J.shR, J.elR, _hl, _pR); _armTo(P, J.shL, J.elL, _hr, _pL); };
  U.swing=function(){ const b=U.bat; if(!b || b.sw>=0) return; b.sw=0; if(typeof AUDIO!=="undefined") AUDIO.blip("whoosh", player.pos.x, player.pos.z); };
  const pitch=(b)=>{ const c=b.c, ball=U.balls.find(x=>x.st==="idle")||U.balls[0], m=c.mach, inZ=Math.random()<0.78;
    const tx=c.plate.x+(Math.random()-0.5)*(inZ ? 0.38 : 0.8), ty=inZ ? Y+0.55+Math.random()*0.5 : (Math.random()<0.5 ? Y+0.3+Math.random()*0.2 : Y+1.12+Math.random()*0.22), tz=c.plate.z;
    const sp=c.mph*0.447*(0.96+Math.random()*0.06), dx=tx-m.x, dy0=ty-m.y, dz=tz-m.z, dist=Math.hypot(dx, dz), T2=dist/sp;
    ball.p.set(m.x, m.y, m.z); ball.v.set(dx/T2, dy0/T2+0.5*G*T2, dz/T2); ball.st="pitch"; ball.t=0; ball.m.visible=true; b.ball=ball; b.n++; b.inZone=Math.abs(tx-c.plate.x)<0.24 && ty>Y+0.48 && ty<Y+1.12;
    if(typeof AUDIO!=="undefined") AUDIO.blip("thump", m.x, m.z); };
  const carry=(v0, ang)=>{ let x=0, y=1.0, vx=v0*Math.cos(ang), vy=v0*Math.sin(ang); const k=0.0052, dt=0.01;
    for(let i=0;i<4000 && y>0;i++){ const s2=Math.hypot(vx, vy); vx-=k*s2*vx*dt; vy-=(G+k*s2*vy)*dt; x+=vx*dt; y+=vy*dt; } return x*3.281; };
  // what a ball off the bat comes to: [what it is, bases, colour]
  const judge=(ft, launch, spray, ev)=>{
    if(Math.abs(spray)>0.785) return ["FOUL BALL", 0, "#9aa1ab"];
    if(launch<0.16) return ev>33 && Math.abs(spray)>0.12 ? ["A GROUNDER THROUGH THE HOLE · SINGLE", 1, "#cfe0d4"] : ["A GROUNDER · OUT", 0, "#9aa1ab"];
    if(launch>0.9) return ["A POP UP · OUT", 0, "#9aa1ab"];
    if(ft>=FENCE) return ["HOME RUN! · "+Math.round(ft)+" FT", 4, "#f4c430"];
    if(launch<0.45){ if(ft<200) return ["A LINE DRIVE SINGLE · "+Math.round(ft)+" FT", 1, "#cfe0d4"]; if(ft<268 || Math.abs(spray)<0.25) return ["A DOUBLE IN THE GAP · "+Math.round(ft)+" FT", 2, "#e8d8a0"]; return ["A TRIPLE IN THE CORNER · "+Math.round(ft)+" FT", 3, "#f0c878"]; }
    if(ft<255) return ["A FLY BALL · CAUGHT · "+Math.round(ft)+" FT", 0, "#9aa1ab"];
    return ["OFF THE WALL · DOUBLE · "+Math.round(ft)+" FT", 2, "#e8d8a0"]; };
  const batStep=(dt)=>{ const b=U.bat, c=b.c, W=0.24-(c.mph-40)*0.002;   // (the window either side of the sweet moment, in swing phase: wider at the slow cages)
    if(b.sw>=0){ b.sw+=dt/0.26; if(b.sw>=1.6) b.sw=-1; }
    // the reticle: the keys nudge it as well
    { const kx=(keys.KeyD||keys.ArrowRight ? 1 : 0)-(keys.KeyA||keys.ArrowLeft ? 1 : 0), ky=(keys.KeyW||keys.ArrowUp ? 1 : 0)-(keys.KeyS||keys.ArrowDown ? 1 : 0);
      b.ax=clamp(b.ax+kx*dt*0.9, c.plate.x-0.36, c.plate.x+0.36); b.ay=clamp(b.ay+ky*dt*0.9, Y+0.38, Y+1.3); }
    let lc=0x5a1a14;
    if(!b.ball || b.ball.st==="idle" || b.ball.st==="dead" || b.ball.st==="net"){ b.wait-=dt;
      if(b.n<20 && b.wait<1.3) lc=b.wait<0.5 ? 0xf0b030 : 0xd8381e;
      if(b.wait<=0){ if(b.n>=20){ b.wait=99; U.set(".big", "ROUND OVER");
          const rec=b.pts>U.best.score; if(rec){ U.best.score=b.pts; try{ localStorage.setItem("restarea.fun.score", String(b.pts)); }catch(e){} }
          toast("TWENTY PITCHES · "+b.pts+" POINTS · "+b.hits+" HIT"+(b.hits===1 ? "" : "S")+(b.hr ? " · "+b.hr+" HOME RUN"+(b.hr>1 ? "S" : "") : "")+(rec ? " · A NEW BEST" : ""), "#f4c430");
          setTimeout(()=>{ if(U.bat===b) U.stop(); }, 4000); }
        else { pitch(b); b.wait=1.9; } } }
    else if(b.ball.st==="pitch" && b.ball.t<0.12) lc=0x4ad86a;
    U.lightM.color.setHex(lc);
    const ball=b.ball;
    if(ball && ball.st!=="idle"){ ball.t+=dt; const prevZ=ball.p.z; ball.v.y-=G*dt; ball.p.addScaledVector(ball.v, dt);
      if(ball.st==="pitch" && prevZ<c.plate.z && ball.p.z>=c.plate.z){ // at the plate: was the bat there, and where on it?
        const f=(c.plate.z-prevZ)/(ball.p.z-prevZ), bx=ball.p.x-ball.v.x*dt*(1-f), by=ball.p.y-ball.v.y*dt*(1-f), u=b.sw, dx=bx-b.ax, dy=by-b.ay, dd=Math.hypot(dx, dy);
        if(u>=0 && Math.abs(u-0.45)<W && dd<0.15){ const qt=1-Math.abs(u-0.45)/W, qh=1-dd/0.15, qq=qt*0.5+qh*0.5;
          const spray=(u-0.45)/W*0.72+dx*0.8+(Math.random()-0.5)*0.08, launch=0.2+dy/0.15*0.7+(Math.random()-0.5)*0.08, ev=(0.5+0.5*qq)*(30+c.mph*0.2);
          ball.v.set(Math.sin(spray)*Math.cos(launch)*ev, Math.sin(launch)*ev, -Math.cos(spray)*Math.cos(launch)*ev); ball.st="hit";
          const ft=carry(ev, Math.max(launch, 0.02)), J2=judge(ft, launch, spray, ev);
          let pts=J2[1]; if(pts){ b.run++; b.hits++; if(b.run>3){ pts*=2; } if(J2[1]===4) b.hr++; b.pts+=pts; } else if(J2[0]!=="FOUL BALL") b.run=0;
          if(J2[1]===4 && typeof AUDIO!=="undefined") AUDIO.blip("bell", ball.p.x, ball.p.z);
          if(Math.abs(spray)<=0.785){ for(const m of b.marks) m.last=false; b.marks.push({ft:launch<0.16 ? Math.min(ft*0.5, 140) : Math.min(ft, FENCE+40), a:spray, c:J2[2], last:true});
            b.best=Math.max(b.best, ft); if(J2[1] && ft>U.best.drive){ U.best.drive=ft; try{ localStorage.setItem("restarea.fun.drive", String(Math.round(ft))); }catch(e){} } chartDraw(b); }
          b.last=J2[0]+(pts>J2[1] ? " · HOT STREAK, DOUBLED" : ""); b.lastC=J2[2]; b.pop=1.6; b.popT=["","SINGLE","DOUBLE","TRIPLE","HOME RUN!"][J2[1]]||(J2[0]==="FOUL BALL" ? "FOUL" : "OUT"); b.popC=J2[2];
          if(typeof AUDIO!=="undefined") AUDIO.blip("rim", ball.p.x, ball.p.z); }
        else if(u>=0){ b.run=0; const early=u<0.45-W, late=u>0.45+W; b.last="SWING AND A MISS"+(dd>=0.15 ? (dy>0 ? " · IT WAS OVER THE RING" : " · IT WAS UNDER THE RING") : early ? " · TOO EARLY" : late ? " · TOO LATE" : ""); b.lastC="#ff8a6a"; b.pop=1.0; b.popT="STRIKE"; b.popC="#ff8a6a"; }
        else { b.last=b.inZone ? "A STRIKE · YOU TOOK IT" : "BALL · GOOD EYE"; b.lastC="#9aa1ab"; if(b.inZone) b.run=0; } }
      // the net: the cage's sides, back and roof soak it up; the ground
      if(ball.st!=="dead"){ const inX=ball.p.x<c.x0+0.06 || ball.p.x>c.x1-0.06, back=ball.p.z<c.z0+0.06, front=ball.p.z>c.z1-0.06, roof=ball.p.y>c.top-0.05;
        if(inX || back || front || roof){ ball.p.x=clamp(ball.p.x, c.x0+0.07, c.x1-0.07); ball.p.z=clamp(ball.p.z, c.z0+0.07, c.z1-0.07); ball.p.y=Math.min(ball.p.y, c.top-0.06); ball.v.multiplyScalar(0.08); if(ball.st==="hit") ball.st="net"; }
        if(ball.p.y<Y+0.07){ ball.p.y=Y+0.07; ball.v.y=Math.abs(ball.v.y)*0.35; ball.v.x*=0.7; ball.v.z*=0.7; if(Math.hypot(ball.v.x, ball.v.z)<0.4 && ball.v.y<0.4){ ball.st="dead"; } }
        if(ball.p.z>c.plate.z+1.2 && ball.st==="pitch") ball.st="net"; }
      ball.m.position.copy(ball.p); U.shadow.visible=true; U.shadow.position.set(ball.p.x, Y+0.045, ball.p.z);
      if(ball.t>5){ ball.st="idle"; ball.m.visible=false; U.shadow.visible=false; } }
    if(b.pop>0){ b.pop-=dt; U.set(".big", '<span style="color:'+b.popC+'">'+b.popT+"</span>"); } else if(b.n<20) U.set(".big", "");
    U.set(".sc", "PITCH "+Math.min(20, b.n)+" / 20 · "+b.pts+" PTS");
    U.set(".r1", "HITS <b>"+b.hits+"</b> · HOME RUNS <b>"+b.hr+"</b> · STREAK <b>"+b.run+"</b> · LONGEST <b>"+Math.round(b.best)+" FT</b>"+(U.best.score ? " · YOUR BEST ROUND <b>"+U.best.score+"</b>" : ""));
    U.set(".r2", '<span style="color:'+b.lastC+'">'+b.last+"</span>"); };
  const placeBat=(t)=>{ const b=U.bat; poseBatter(b, t);
    U.aim.position.set(b.ax, b.ay, b.c.plate.z); U.aimM.opacity=b.sw>=0 ? 0.35 : 0.85; };


  /* ================================================================ the mini golf (round 62) ================================================================ */
  // nine holes in a row: aim with the mouse (or A / D), hold Space or the button to draw the putter back (the meter swings up and down),
  // let go to putt. The ball rolls on the felt with a rolling drag, banks off the walls and posts, is knocked by the gate on the 7th,
  // drops if it comes over the cup slow enough and lips past if not; the pond on the 8th costs a stroke and puts it back where it
  // was struck from. Six strokes and it is picked up. The best round is the fewest strokes (`restarea.fun.golf`).
  const GF=FP.golf;
  if(GF){
    try{ U.best.golf=+(localStorage.getItem("restarea.fun.golf")||0); }catch(e){}
    const RB=0.0213, GY=GF.y;
    U.gball=new T.Mesh(new T.SphereGeometry(RB, 16, 12), new T.MeshStandardMaterial({color:0xd8a020, roughness:0.45})); U.gball.castShadow=true; U.gball.visible=false; U.gball.userData.noCull=true; scene.add(U.gball);
    const pm=new T.MeshStandardMaterial({color:0x9a9ea2, roughness:0.35, metalness:0.7}), gm2=new T.MeshStandardMaterial({color:0x1a1a1a, roughness:0.8});
    U.putter=new T.Group(); U.putShaft=new T.Mesh(new T.CylinderGeometry(0.0055, 0.0055, 1, 8), pm); U.putGrip=new T.Mesh(new T.CylinderGeometry(0.012, 0.01, 0.24, 10), gm2);
    U.putHead=new T.Mesh(new T.BoxGeometry(0.11, 0.028, 0.03), pm); U.putter.add(U.putShaft, U.putGrip, U.putHead); U.putter.visible=false; U.putter.userData.noCull=true; scene.add(U.putter);
    addUse(GF.use[0], GF.use[1], Y, "PLAY LAKESHORE LINKS · NINE HOLES", ()=>U.start("golf"), 1.8, free);

    const holeAt=(G, k)=>{ const H=GF.holes[k]; G.k=k; G.H=H; G.strokes=0; G.bx=H.tee[0]; G.bz=H.tee[1]; G.vx=G.vz=0; G.moving=false; G.sunk=0; G.from=[G.bx, G.bz];
      G.a=Math.atan2(H.cup[0]-G.bx, H.cup[1]-G.bz); G.pw=0; G.charging=false; G.swing=0; G.msg="";
      U._camInit=false; };
    U.golfStart=()=>{ const G={card:[], t:0}; U.golf=G; holeAt(G, 0); U.gball.visible=U.putter.visible=true; scene.add(U.me.g); U.me.g.visible=true; U.helm.visible=false;
      U.show("LAKESHORE LINKS", "<b>MOUSE</b> or <b>A</b> / <b>D</b> aim (hold <b>SHIFT</b> to aim finely) · <b>Q</b> aim at the cup · <b>R</b> look down on the hole · hold <b>SPACE</b> or the <b>BUTTON</b> and let go to putt · the dotted line is where it will roll · <b>E</b> walk off the course"); golfPanel(); };
    U.golfStop=()=>{ U.gball.visible=U.putter.visible=U.pline.visible=U.pend.visible=false; U.me.g.visible=false; const H=U.golf.H; player.pos.set(H.tee[0], 0, H.tee[1]+0.6); player.feetY=GY; U.golf=null; };
    const golfPanel=()=>{ const G=U.golf; if(!G) return; let tot=0, par=0; G.card.forEach((s, i)=>{ tot+=s; par+=GF.holes[i].par; });
      U.set(".sc", "HOLE "+(G.k+1)+" · PAR "+G.H.par);
      U.set(".r1", "STROKES <b>"+G.strokes+"</b> · ROUND <b>"+tot+"</b>"+(G.card.length ? " ("+(tot-par>0 ? "+" : "")+(tot-par===0 ? "E" : tot-par)+")" : "")+(U.best.golf ? " · BEST <b>"+U.best.golf+"</b>" : ""));
      U.set(".r2", G.card.map((s, i)=>'<span style="color:'+(s<GF.holes[i].par ? "#8ad88a" : s>GF.holes[i].par ? "#e89a7a" : "#cfe0d4")+'">'+s+"</span>").join(" · ")); };
    U.golfPress=()=>{ const G=U.golf; if(!G || G.moving || G.sunk || G.done) return; G.charging=true; G.pw=0; G.pd=1; };
    U.golfRelease=()=>{ const G=U.golf; if(!G || !G.charging) return; G.charging=false; if(G.pw<0.03){ G.pw=0; return; }
      const v=0.35+G.pw*G.pw*5.2+G.pw*0.9; G.vx=Math.sin(G.a)*v; G.vz=Math.cos(G.a)*v; G.moving=true; G.from=[G.bx, G.bz]; G.strokes++; G.swing=1; G.shotPw=G.pw; G.lastPw=G.pw;
      if(typeof AUDIO!=="undefined") AUDIO.blip("tick", G.bx, G.bz); golfPanel(); };
    const moverAt=(M, t)=>({x:M.x+Math.sin(t*M.sp+M.ph)*M.amp, vx:Math.cos(t*M.sp+M.ph)*M.amp*M.sp});
    // (round 63) the windmill's sails: four, turning at 1.1 rad/s; the tunnel is shut while one hangs within 0.32 rad of straight down
    const MILL_W=1.1, millAng=(t)=>t*MILL_W, millShut=(t)=>{ const a=millAng(t); for(let i=0;i<4;i++){ let d=((a+i*Math.PI/2)%(2*Math.PI)+2*Math.PI)%(2*Math.PI); d=Math.min(d, 2*Math.PI-d); if(d<0.32) return true; } return false; };
    const hAt=(H, x, z)=>{ let h=0; for(const hl of H.hills) h+=golfHill(hl, x, z); return h; };
    const inSand=(H, x, z)=>{ for(const r of H.sand) if(x>r.x0 && x<r.x1 && z>r.z0 && z<r.z1) return true; return false; };
    const bounce=(S, nx, nz, pen, vx0, damp, kick)=>{ S.bx+=nx*pen; S.bz+=nz*pen; const rvx=S.vx-(vx0||0), vn=rvx*nx+S.vz*nz;
      if(vn<0){ S.vx-=(1+damp)*vn*nx; S.vz-=(1+damp)*vn*nz; if(kick){ S.vx+=nx*kick; S.vz+=nz*kick; } S.hits=(S.hits||0)+1; if(-vn>0.4) S.tick=(S.tick||0)+1; } };
    const inPoly=(poly, x, z)=>{ let c=false; for(let i=0, j=poly.length-1;i<poly.length;j=i++){ const a=poly[i], b=poly[j]; if((a[1]>z)!==(b[1]>z) && x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) c=!c; } return c; };
    const GRV=9.81*5/7;
    // the ball over one tick: the same for the putt and for the line that shows where it will go. S = {bx, bz, vx, vz, t};
    // returns "roll", "stop", "sunk" or "water"
    const roll=(S, H, dt)=>{
      const sp0=Math.hypot(S.vx, S.vz), n=Math.max(1, Math.ceil(sp0*dt/0.012)), h=dt/n, shut=H.mill && millShut(S.t);
      for(let s=0;s<n;s++){ const px=S.bx, pz=S.bz;
        if(H.hills.length){ const e=0.02, gx=(hAt(H, S.bx+e, S.bz)-hAt(H, S.bx-e, S.bz))/(2*e), gz=(hAt(H, S.bx, S.bz+e)-hAt(H, S.bx, S.bz-e))/(2*e); S.vx-=GRV*gx*h; S.vz-=GRV*gz*h; }
        S.bx+=S.vx*h; S.bz+=S.vz*h;
        for(const sg of H.segs){ const ax=sg[0], az=sg[1], ex=sg[2]-ax, ez=sg[3]-az, L2=ex*ex+ez*ez, tt=clamp(((S.bx-ax)*ex+(S.bz-az)*ez)/L2, 0, 1), cx=ax+ex*tt, cz=az+ez*tt;
          const dx=S.bx-cx, dz=S.bz-cz, d=Math.hypot(dx, dz), R=RB+sg[4]; if(d<R && d>1e-6) bounce(S, dx/d, dz/d, R-d, 0, 0.72); }
        for(const p of H.posts){ const dx=S.bx-p[0], dz=S.bz-p[1], d=Math.hypot(dx, dz), R=RB+p[2]+0.005; if(d<R && d>1e-6) bounce(S, dx/d, dz/d, R-d, 0, p[3] ? 0.92 : 0.7, p[3] ? 0.55 : 0); }
        if(H.mover){ const M=H.mover, m=moverAt(M, S.t), hx=M.w/2, hz=M.d/2, cx=clamp(S.bx, m.x-hx, m.x+hx), cz=clamp(S.bz, M.z-hz, M.z+hz);
          let dx=S.bx-cx, dz=S.bz-cz, d=Math.hypot(dx, dz); if(d<RB){ if(d<1e-6){ dx=0; dz=S.bz<M.z ? -1 : 1; d=1; } else { dx/=d; dz/=d; } bounce(S, dx, dz, RB-Math.min(d, RB), m.vx, 0.6); } }
        if(shut){ const Mi=H.mill, g=Mi.gap/2+0.02; if(Math.abs(S.bx-Mi.x)<g && S.bz<Mi.z+RB && S.bz>Mi.z-0.25 && pz>=Mi.z-0.02){ S.bz=Mi.z+RB; if(S.vz<0){ S.vz=-S.vz*0.6; S.hits=(S.hits||0)+1; S.tick=(S.tick||0)+1; } } }
        if(!inPoly(H.poly, S.bx, S.bz)){ S.bx=px; S.bz=pz; S.vx=-S.vx*0.6; S.vz=-S.vz*0.6; }
        // the cup: slow enough over it and it drops, quicker and it lips past bent a little
        { const dx=H.cup[0]-S.bx, dz=H.cup[1]-S.bz, d=Math.hypot(dx, dz), v=Math.hypot(S.vx, S.vz);
          if(d<0.05){ if(v<1.35){ S.bx=H.cup[0]; S.bz=H.cup[1]; S.vx=S.vz=0; return "sunk"; } S.vx+=dx/d*v*0.9*h*6; S.vz+=dz/d*v*0.9*h*6; } }
        if(H.water){ const w=H.water; if(Math.hypot(S.bx-w[0], S.bz-w[1])<w[2]-0.02) return "water"; } }
      S.t+=dt;
      // the felt's drag (a metre a second every second, a little more when quick); sand a great deal more. On a slope it only
      // stops where the slope is gentle enough to hold it
      const v=Math.hypot(S.vx, S.vz), nv=Math.max(0, v-(0.78+v*0.12+(H.sand.length && inSand(H, S.bx, S.bz) ? 3.4 : 0))*dt);
      if(nv<0.03){ let steep=0; if(H.hills.length){ const e=0.02; steep=Math.hypot(hAt(H, S.bx+e, S.bz)-hAt(H, S.bx-e, S.bz), hAt(H, S.bx, S.bz+e)-hAt(H, S.bx, S.bz-e))/(2*e); }
        if(steep*GRV<0.45){ S.vx=S.vz=0; return "stop"; } if(v>1e-6){ S.vx*=nv/v; S.vz*=nv/v; } return "roll"; }
      S.vx*=nv/v; S.vz*=nv/v; return "roll"; };
    const golfStep=U.golfStep=(dt)=>{ const G=U.golf, H=G.H, k=(a, b2)=>(keys[a] || keys[b2]) ? 1 : 0;
      if(!G.moving){ G.t+=dt; if(!G.sunk){ const fine=keys.ShiftLeft || keys.ShiftRight ? 0.22 : 1; G.a+=(k("KeyA", "ArrowLeft")-k("KeyD", "ArrowRight"))*dt*0.42*fine; } }
      if(G.charging){ G.pw+=G.pd*dt*0.6; if(G.pw>=1){ G.pw=1; G.pd=-1; } if(G.pw<=0){ G.pw=0; G.pd=1; } }
      if(G.swing>0) G.swing=Math.max(0, G.swing-dt*2.2);
      if(!G.moving) return;
      G.tick=0; const r=roll(G, H, dt); if(G.tick && typeof AUDIO!=="undefined") AUDIO.blip("tick", G.bx, G.bz);
      if(r==="sunk"){ G.moving=false; G.sunk=1; sink(G); }
      else if(r==="water"){ G.strokes++; G.bx=G.from[0]; G.bz=G.from[1]; G.vx=G.vz=0; G.moving=false;
        toast("IN THE POND · ONE STROKE, AND IT GOES BACK", "#8ad8f2"); if(typeof AUDIO!=="undefined") AUDIO.blip("drip", G.bx, G.bz); golfPanel(); afterPutt(G); }
      else if(r==="stop"){ G.moving=false; afterPutt(G); } };
    // where this putt will go, at the power on the meter (or the last one used, before you draw back): the same roll, run ahead,
    // drawn as a dotted line to where it stops or to its second bank, with a ring where it comes to rest
    const PV_N=260, _pv={bx:0, bz:0, vx:0, vz:0, t:0, hits:0};
    const preview=(G, pw)=>{ const H=G.H, v0=0.35+pw*pw*5.2+pw*0.9, P=U.pline.geometry.attributes.position; Object.assign(_pv, {bx:G.bx, bz:G.bz, vx:Math.sin(G.a)*v0, vz:Math.cos(G.a)*v0, t:G.t, hits:0});
      let n=0, r="roll"; const put=()=>{ if(n<PV_N){ P.setXYZ(n, _pv.bx, GY+0.008+hAt(H, _pv.bx, _pv.bz), _pv.bz); n++; } };
      put(); for(let i=0;i<60*9 && r==="roll" && _pv.hits<3;i++){ r=roll(_pv, H, 1/60); if(i%3===2) put(); }
      put(); P.needsUpdate=true; U.pline.geometry.setDrawRange(0, n); U.pline.computeLineDistances(); U.pline.geometry.computeBoundingSphere();
      U.pend.visible=r==="stop" || r==="sunk"; U.pend.position.set(_pv.bx, GY+0.01+hAt(H, _pv.bx, _pv.bz), _pv.bz); U.pendM.color.set(r==="sunk" ? 0x8ad88a : 0xf0e0a0); return r; };
    { const g=new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(PV_N*3), 3));
      U.pline=new T.Line(g, new T.LineDashedMaterial({color:0xf0e0a0, dashSize:0.05, gapSize:0.05, transparent:true, opacity:0.75, toneMapped:false, depthWrite:false})); U.pline.visible=false; U.pline.frustumCulled=false; U.pline.userData.noCull=true; scene.add(U.pline);
      U.pendM=new T.MeshBasicMaterial({color:0xf0e0a0, transparent:true, opacity:0.8, depthWrite:false, toneMapped:false}); U.pend=new T.Mesh(new T.RingGeometry(0.035, 0.05, 20), U.pendM); U.pend.rotation.x=-Math.PI/2; U.pend.visible=false; U.pend.userData.noCull=true; scene.add(U.pend); }
    // the sliding gate on the 7th and the windmill's sails on the 2nd: drawn here, always (in play they keep the putt's own clock)
    const DECO=[]; GF.holes.forEach((H, k)=>{
      if(H.mover){ const M=H.mover, m=new T.Mesh(new T.BoxGeometry(M.w, 0.12, M.d), new T.MeshStandardMaterial({color:0xb8281e, roughness:0.5})); m.castShadow=true; m.userData.noCull=true; scene.add(m);
        const st=new T.Mesh(new T.BoxGeometry(M.w*0.3, 0.122, M.d+0.004), new T.MeshStandardMaterial({color:0xd8c8a0, roughness:0.5})); m.add(st); DECO.push({k:k, f:(t)=>m.position.set(moverAt(M, t).x, GY+0.055, M.z)}); }
      if(H.mill){ const Mi=H.mill, g=new T.Group(), sm=new T.MeshStandardMaterial({color:0xd8c8a8, roughness:0.8, side:T.DoubleSide}), fm=new T.MeshStandardMaterial({color:0x5a4030, roughness:0.7});
        for(let i=0;i<4;i++){ const arm=new T.Group(); arm.rotation.z=i*Math.PI/2; g.add(arm);
          const spar=new T.Mesh(new T.BoxGeometry(0.03, 0.56, 0.025), fm); spar.position.y=-0.3; arm.add(spar);
          const sail=new T.Mesh(new T.BoxGeometry(0.16, 0.42, 0.008), sm); sail.position.set(0.09, -0.35, 0.006); arm.add(sail);
          for(let j=0;j<4;j++){ const r2=new T.Mesh(new T.BoxGeometry(0.17, 0.012, 0.012), fm); r2.position.set(0.09, -0.16-j*0.12, 0.016); arm.add(r2); } }
        const hub=new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.05, 14), fm); hub.rotation.x=Math.PI/2; g.add(hub);
        g.position.set(Mi.x, Mi.hy, Mi.z+0.12); g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); g.userData.noCull=true; scene.add(g); DECO.push({k:k, f:(t)=>{ g.rotation.z=millAng(t); }}); } });
    U.golfSim=(H, S, dt)=>roll(S, H, dt);                                                  // (for tests: one tick of the ball)
    U.golfDecor=()=>{ const G=U.golf; for(const D of DECO) D.f(G && G.k===D.k ? G.t : U.t); };
    const afterPutt=(G)=>{ if(G.sunk) return; if(G.strokes>=6){ G.sunk=2; G.msg="PICKED UP"; toast("SIX · PICKED UP", "#e89a7a"); finishHole(G); return; }
      G.a=Math.atan2(G.H.cup[0]-G.bx, G.H.cup[1]-G.bz); };
    const NAMESC={"-3":"ALBATROSS", "-2":"EAGLE", "-1":"BIRDIE", "0":"PAR", "1":"BOGEY", "2":"DOUBLE BOGEY"};
    const sink=(G)=>{ const s=G.strokes, d=s-G.H.par; G.msg=s===1 ? "HOLE IN ONE!" : (NAMESC[d]||("+"+d));
      toast(G.msg+" · "+s+(s===1 ? " STROKE" : " STROKES"), s===1 ? "#f4c430" : d<0 ? "#8ad88a" : d===0 ? "#cfe0d4" : "#e89a7a"); if(typeof AUDIO!=="undefined") AUDIO.blip(s===1 ? "jingle" : "coin", G.bx, G.bz); finishHole(G); };
    const finishHole=(G)=>{ G.card.push(G.strokes); golfPanel(); U.set(".big", G.msg);
      setTimeout(()=>{ if(U.golf!==G) return; U.set(".big", "");
        if(G.k<GF.holes.length-1){ holeAt(G, G.k+1); golfPanel(); return; }
        const tot=G.card.reduce((a, b2)=>a+b2, 0), par=GF.holes.reduce((a, H)=>a+H.par, 0); G.done=true;
        U.set(".big", "ROUND "+tot+" · "+(tot-par>0 ? "+"+(tot-par) : tot===par ? "EVEN" : tot-par)+" "+(tot-par<=0 ? "UNDER PAR" : "OVER PAR").replace("EVEN UNDER PAR", "EVEN PAR"));
        if(!U.best.golf || tot<U.best.golf){ U.best.golf=tot; try{ localStorage.setItem("restarea.fun.golf", ""+tot); }catch(e){} toast("YOUR BEST ROUND · "+tot, "#f4c430"); }
        golfPanel(); setTimeout(()=>{ if(U.golf===G) U.stop("YOU HAND THE PUTTER BACK"); }, 6000); }, 2600); };
    // the golfer: side-on to the line, the ball off the front foot, bent over the putter; the putter drawn back as the meter fills
    const _gdir=new T.Vector3(), _ghead=new T.Vector3(), _gg=new T.Vector3(), _gl=new T.Vector3(), _gr=new T.Vector3(), _gp=new T.Vector3(-0.4, -1, 0.5).normalize(), _gq=new T.Vector3(0.4, -1, 0.5).normalize();
    const golfPose=(t)=>{ const G=U.golf, P=U.me, Bn=P.B, J=P.j, dx=Math.sin(G.a), dz=Math.cos(G.a), yaw=G.a-Math.PI/2, fx=Math.sin(yaw), fz=Math.cos(yaw);
      const bx=G.moving||G.sunk ? G.from[0] : G.bx, bz=G.moving||G.sunk ? G.from[1] : G.bz;
      { const px=bx-fx*0.5-dx*0.06, pz=bz-fz*0.5-dz*0.06; P.g.position.set(px, GY+hAt(G.H, px, pz), pz); } P.g.rotation.set(0, yaw, 0); poseP(P, "stand", 0, t);
      Bn[J.spine].rotation.x=0.42; Bn[J.head].rotation.set(0.45, 0, 0); Bn[J.knL].rotation.x=0.18; Bn[J.knR].rotation.x=0.18; Bn[J.hpL].rotation.x=-0.18; Bn[J.hpR].rotation.x=-0.18; Bn[J.hpL].rotation.z=-0.12; Bn[J.hpR].rotation.z=0.12;
      const back=G.charging ? G.pw*0.32 : G.swing>0 ? -(1-G.swing)*G.shotPw*0.3*(G.swing>0.5 ? 1 : 2*G.swing) : 0;
      const hb=hAt(G.H, bx, bz); _ghead.set(bx-dx*(0.05+back), GY+0.016+hb, bz-dz*(0.05+back));
      _gg.set(bx-fx*0.27-dx*back*0.35, GY+0.8+hb, bz-fz*0.27-dz*back*0.35);
      const L=_gdir.copy(_gg).sub(_ghead).length(); _gdir.normalize();
      U.putter.position.set(0, 0, 0); U.putShaft.position.copy(_ghead).addScaledVector(_gdir, L/2); U.putShaft.scale.set(1, L, 1); U.putShaft.quaternion.setFromUnitVectors(V3(0, 1, 0), _gdir);
      U.putGrip.position.copy(_gg).addScaledVector(_gdir, -0.1); U.putGrip.quaternion.copy(U.putShaft.quaternion);
      U.putHead.position.copy(_ghead).addScaledVector(V3(fx, 0, fz), 0.0); U.putHead.position.y=GY+0.016+hb; U.putHead.rotation.set(0, yaw, 0);
      P.g.updateMatrixWorld(true); const sp=Bn[J.spine];
      _gl.copy(_gg).addScaledVector(_gdir, -0.05); _gr.copy(_gg).addScaledVector(_gdir, -0.15); sp.worldToLocal(_gl); sp.worldToLocal(_gr);
      _armTo(P, J.shL, J.elL, _gr, _gp); _armTo(P, J.shR, J.elR, _gl, _gq); };
    U.golfFrame=(t)=>{ const G=U.golf; if(!G) return; const yb=GY+RB+hAt(G.H, G.bx, G.bz); U.gball.position.set(G.bx, G.sunk===1 ? yb-0.05 : yb, G.bz);
      if(G.moving){ const v=Math.hypot(G.vx, G.vz); U.gball.rotation.x+=v*0.016/RB*Math.cos(Math.atan2(G.vx, G.vz)); U.gball.rotation.z-=v*0.016/RB*Math.sin(Math.atan2(G.vx, G.vz)); }
      golfPose(t);
      const show=!G.moving && !G.sunk && !G.done; U.pline.visible=show; if(!show) U.pend.visible=false;
      if(show){ preview(G, G.charging ? Math.max(0.03, G.pw) : (G.lastPw||0.4)); U.pline.material.opacity=G.charging ? 0.9 : 0.45; U.pendM.opacity=G.charging ? 0.85 : 0.4; }
      if(!G.sunk && !G.done) U.set(".big", G.charging ? '<span style="display:inline-block;width:200px;height:12px;border:1px solid #cfe0d4;border-radius:6px;overflow:hidden;vertical-align:middle"><span style="display:block;height:100%;width:'+Math.round(G.pw*100)+'%;background:linear-gradient(90deg,#8ad88a,#f4c430,#e8603a)"></span></span>' : ""); };
    // the view: behind the ball, high enough to read the hole (round 63), or with R straight down over the whole hole
    U.golfCam=(delta)=>{ const G=U.golf; let ox=G.bx, oz=G.bz; const a=G.a;
      if(G.top){ const P=G.H.poly; let x0=1e9, x1=-1e9, z0=1e9, z1=-1e9; for(const p of P){ x0=Math.min(x0, p[0]); x1=Math.max(x1, p[0]); z0=Math.min(z0, p[1]); z1=Math.max(z1, p[1]); }
        const cx=(x0+x1)/2, cz=(z0+z1)/2, ht=Math.max(x1-x0, (z1-z0)*0.6)*1.05+2.5; _fcp.set(cx, GY+ht, cz+ht*0.18); _cl.set(cx, GY, cz-0.2); }
      else { const dist=G.moving ? 3.4 : 2.7, h=G.moving ? 2.2 : 1.85; _fcp.set(ox-Math.sin(a)*dist, GY+h, oz-Math.cos(a)*dist); _cl.set(ox+Math.sin(a)*2.6, GY, oz+Math.cos(a)*2.6); }
      if(!U._camInit){ camera.position.copy(_fcp); U._camInit=true; } else camera.position.lerp(_fcp, 1-Math.exp(-(G.moving ? 3 : 7)*delta));
      camera.up.set(0, 1, 0); camera.lookAt(_cl); };
  }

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
    else if(U.mode==="golf"){ U.golfStep(dt); const P=U.me.g.position; player.pos.set(P.x, 0, P.z); player.feetY=GF.y; }
    else if(U.mode==="bat"){ const c=U.bat.c; player.pos.set(c.plate.x-0.7, 0, c.plate.z+0.04); player.feetY=Y+0.03; }
  };

  /* ================================================================ every frame ================================================================ */
  const _fcp=new T.Vector3(), _cl=new T.Vector3();
  U.applyCam=function(delta){ _wasChase=true;
    if(U.mode==="golf" && U.golf){ U.golfCam(delta); return; }
    if(U.mode==="bat" && U.bat){ const c=U.bat.c; _fcp.set(c.plate.x+0.42, Y+1.72, c.plate.z+2.35);                // (behind the plate and over your shoulder, down the cage at the machine)
      if(!U._camInit){ camera.position.copy(_fcp); U._camInit=true; } else camera.position.lerp(_fcp, 1-Math.exp(-6*delta));
      _cl.set(c.plate.x-0.05, Y+0.95, c.plate.z-8); camera.up.set(0, 1, 0); camera.lookAt(_cl); return; }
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
        for(const K of all) placeKart(K, t, dt); } }
    // the boats
    { const all=U.boats.concat(U.mode==="boat" ? [U.myBoat] : []);
      for(const B of U.boats){ B.live=!away && nearB; B.g.visible=B.live; }
      if(nearB && !away){ for(const B of U.boats) aiBoat(B, dt); boatsTouch(all); dropsStep(dt, all); for(const B of all) placeBoat(B, t);
        if(U.bout){ const bo=U.bout; bo.t-=dt; U.set(".sc", fmt(Math.max(0, bo.t)).replace(/\.\d+$/, "")+" LEFT");
          U.set(".r1", "YOU SOAKED THEM <b>"+bo.hit+"</b> · THEY SOAKED YOU <b>"+bo.got+"</b>");
          if(bo.t<=0 && !bo.over){ bo.over=true; U.set(".big", "TIME'S UP"); toast(bo.hit>=bo.got ? "THE DRIEST BOAT IN THE POOL · "+bo.hit+" TO "+bo.got : "SOAKED · "+bo.got+" TO "+bo.hit, "#8ad8f2");
            setTimeout(()=>{ if(U.bout===bo) U.stop("BACK ON THE DOCK"); }, 3500); } } } }
    // the bat
    if(U.mode==="bat" && U.bat){ batStep(dt); placeBat(t); }
    if(U.mode==="golf" && U.golf) U.golfFrame(t);
    if(U.golfDecor && (U.mode==="golf" || Math.hypot(c.x-1030, c.z+2128)<110)) U.golfDecor();
  };
})();
function updateFun(dt){ if(typeof FUN!=="undefined" && FUN.update) FUN.update(dt); }
