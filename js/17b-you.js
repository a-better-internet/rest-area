"use strict";
/* REST AREA · 17b-you.js
   you, seen: the third-person view (K) and the body it shows
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   17b · YOU, SEEN
   K puts the view behind you, over your right shoulder, and K again puts it back at your eyes (kept between visits).
   The body is 14b's buildYou(): the look of the one at the boat's helm (14p), on its own material, so zombie mode,
   which hides the living, never hides you.
   * THE VIEW. The mouse turns it as it turns your head; W goes the way it looks. It sits a few metres back of your head
     and a little to the right, and is drawn in at once to anything solid between (the colliders, but not a post or a
     trunk, or the woods would jolt it every few steps; the floor and the ground behind), and eased back out. Indoors,
     and under a porch or a canopy, it keeps under the ceiling. Too close in, the body is not drawn. At any game, in a
     car, at the boat's helm, from the drone and down a scope it is your own eyes as before.
   * THE BODY (14b's finer build: smooth surfaces bent at the joints, ankles) walks and runs by how fast you actually
     go (pushing against a wall is standing still), turns to the way it goes, and its head turns to where you look; standing, if you look right round, its feet follow. It sits in a
     seat facing the way the seat does, lies on a bed, climbs a ladder hand over hand, stands holding the drone's
     controller while you fly it. In zombie mode, with the gun up, it faces where you aim and the legs strafe and
     back-pedal under it (21 puts the gun in its hands, YOU.P); a hit makes it flinch from the side it came from; down,
     it falls, and the view goes up over it.
   ---------------------------------------------------------------------- */
const YOU=(function(){
  const Y={on:false, shown:false, near:false, yaw:0, ph:0, spd:0, vx:0, vz:0, lx:0, lz:0, camD:0.3, hurt:0, hx:0, hz:0,
           deadK:0, orbit:0, gun:false, back:false, legYaw:0, fall:0};
  try{ Y.on=localStorage.getItem("restarea.view3p")==="1"; }catch(e){}
  const P=buildYou(); P.seed=0.3; P.g.visible=false; P.g.rotation.order="YXZ"; P.g.userData.noCull=true; Y.P=P;
  const B=P.B, J=P.j, wrapA=a=>Math.atan2(Math.sin(a), Math.cos(a));
  Y.toggle=function(){ Y.on=!Y.on; Y.camD=0.3; try{ localStorage.setItem("restarea.view3p", Y.on ? "1" : "0"); }catch(e){}
    if(!Y.on) _wasChase=true;                                            // (19 eases the view back down to your eyes)
    toast(Y.on ? "THIRD PERSON  ·  K FOR YOUR OWN EYES" : "FIRST PERSON", "#cfe0d4"); };
  // (any game whose view is its own: the cabinets, the tables, the oche, a disc, a bag, the ball in your hand)
  const atGame=()=>[typeof CABS!=="undefined" && CABS, typeof RAIDERS!=="undefined" && RAIDERS, typeof HOCKEY!=="undefined" && HOCKEY,
    typeof HOOPS!=="undefined" && HOOPS, typeof DOZER!=="undefined" && DOZER, typeof DARTS!=="undefined" && DARTS, typeof DGOLF!=="undefined" && DGOLF,
    typeof CORN!=="undefined" && CORN, typeof YARDHOOP!=="undefined" && YARDHOOP, typeof LDARTS!=="undefined" && LDARTS, typeof FUN!=="undefined" && FUN,
    typeof WHACK!=="undefined" && WHACK, typeof SKEE!=="undefined" && SKEE].some(g=>g && g.on) || (typeof DOGBALL!=="undefined" && DOGBALL.held) ||
    (typeof DGOLF!=="undefined" && DGOLF.cam && DGOLF.cam.k>0);
  const boat=()=>typeof BOAT!=="undefined" && BOAT.on;
  const zon=()=>typeof ZOMBIE!=="undefined" && ZOMBIE.on;
  // the view is behind you: chosen, on foot, at no game, and not down the rifle's scope
  Y.camOn=()=>Y.on && started && view==="fp" && !driving && !droneMode && !boat() && !atGame() && !(zon() && ZOMBIE.scoped());

  /* ---- what is between your head and the view ---- */
  function rayBox(ox,oy,oz, dx,dy,dz, x0,x1,y0,y1,z0,z1, tmax){
    if(ox>x0 && ox<x1 && oy>y0 && oy<y1 && oz>z0 && oz<z1) return Infinity;           // (one you stand in is not in the way)
    let t0=0, t1=tmax;
    const ax=(o,d,a,b)=>{ if(Math.abs(d)<1e-9){ if(o<a || o>b) t0=Infinity; return; }
      let ta=(a-o)/d, tb=(b-o)/d; if(ta>tb){ const q=ta; ta=tb; tb=q; } if(ta>t0) t0=ta; if(tb<t1) t1=tb; };
    ax(ox,dx,x0,x1); if(t0>t1) return Infinity; ax(oy,dy,y0,y1); if(t0>t1) return Infinity; ax(oz,dz,z0,z1);
    return t0<=t1 ? t0 : Infinity; }
  const _seen=new Set();
  function camHit(o, d, tmax){
    let best=tmax; _seen.clear();
    const test=c=>{ if(_seen.has(c)) return; _seen.add(c);
      if(c.y1<=c.y0) return;                                                         // (an open door's block)
      if(c.ob){ const O=c.ob; if(O.hx<0.35 && O.hz<0.35) return; const rx=o.x-O.cx, rz=o.z-O.cz;
        const t=rayBox(rx*O.c-rz*O.s, o.y, rx*O.s+rz*O.c, d.x*O.c-d.z*O.s, d.y, d.x*O.s+d.z*O.c, -O.hx, O.hx, c.y0, c.y1, -O.hz, O.hz, best); if(t<best) best=t; return; }
      if(c.x1-c.x0<0.7 && c.z1-c.z0<0.7) return;                                     // (a post, a trunk, a sign's leg)
      const t=rayBox(o.x,o.y,o.z, d.x,d.y,d.z, c.x0,c.x1,c.y0,c.y1,c.z0,c.z1, best); if(t<best) best=t; };
    for(let t=0; t<=tmax+1; t+=1){ const L=colsNear(o.x+d.x*t, o.z+d.z*t); for(let i=0;i<L.length;i++) test(L[i]); }
    for(let i=0;i<COL_BIG.length;i++) test(COL_BIG[i]);
    for(let i=0;i<COL_DYN.length;i++) test(COL_DYN[i]);
    // the floor or the ground on the way (a step down behind you, the hill you are backing up)
    for(let t=0.25; t<best; t+=0.25){ const x=o.x+d.x*t, z=o.z+d.z*t; if(o.y+d.y*t<surfaceY(x, z, o.y+0.1)+0.22){ best=t; break; } }
    return best;
  }

  /* ---- the view, from 19's frame instead of your eyes ---- */
  const _piv=new T.Vector3(), _cd=new T.Vector3(), _ct=new T.Vector3(), _rt=new T.Vector3(), _dd=new T.Vector3(), _bd=new T.Vector3();
  Y.place=function(cam, eyeY, delta){
    if(!Y.placed){ Y.placed=true; Y.camD=0.3; }                                       // (back behind you: eased out from your head)
    const yaw=player.yaw, pit=player.pitch, cp=Math.cos(pit), zg=zon(), zA=zg ? ZOMBIE.tpAim() : 0;
    _cd.set(-Math.sin(yaw)*cp, Math.sin(pit), -Math.cos(yaw)*cp);
    _rt.set(Math.cos(yaw), 0, -Math.sin(yaw));
    // (well back and up over you walking about; over the right shoulder with a gun, and in close down its sights)
    let dist=zg ? lerp(2.8, 1.85, zA) : 3.6, sh=zg ? lerp(0.82, 0.66, zA) : 0.3, rise=zg ? lerp(0.3, 0.18, zA) : 0.55;
    if(seated){ dist=2.7; sh=0.25; rise=0.5; }
    if(player.ladder){ dist=3.0; sh=0.25; rise=0.3; }
    _piv.set(PREND.x, eyeY, PREND.z);
    // down, in zombie mode: up over where you fell, going slowly round
    if(zg && ZOMBIE.dead){ Y.orbit+=delta*0.18; const k=Math.min(1, Y.deadK*1.4);
      _bd.set(Math.sin(Y.yaw), 0, Math.cos(Y.yaw));                                  // (you fell back: the head is behind where you stood)
      _ct.set(player.pos.x-_bd.x*0.8, player.feetY+0.25, player.pos.z-_bd.z*0.8);
      const a=yaw+Math.PI+Y.orbit, R=lerp(2.6, 3.4, k), H=lerp(1.5, 2.9, k);
      _dd.set(_ct.x+Math.sin(a)*R, _ct.y+H, _ct.z+Math.cos(a)*R);
      const fy=surfaceY(_dd.x, _dd.z, _dd.y)+0.4; if(_dd.y<fy) _dd.y=fy;
      cam.position.lerp(_dd, 1-Math.exp(-4*delta)); cam.up.set(0,1,0); cam.lookAt(_ct); Y.near=false; return; }
    Y.orbit=0;
    _ct.copy(_piv).addScaledVector(_rt, sh); _ct.y+=rise; _ct.addScaledVector(_cd, -dist);
    // indoors and under a roof the view keeps under the ceiling (rooms have no ceilings to test against: their zones)
    let cap=Infinity; if(indoorsAt(_piv.x, _piv.z, _piv.y)) cap=_piv.y+0.3;
    for(let i=0;i<ROOF_EXTRA.length;i++){ const R=ROOF_EXTRA[i]; if(_piv.x>R[0] && _piv.x<R[2] && _piv.z>R[1] && _piv.z<R[3] && _piv.y<R[4]) cap=Math.min(cap, R[4]-0.25); }
    if(_ct.y>cap) _ct.y=cap;
    _dd.subVectors(_ct, _piv); const L=_dd.length()||1; _dd.divideScalar(L);
    const want=Math.max(0.12, Math.min(L, camHit(_piv, _dd, L))-0.3);
    Y.camD=want<Y.camD ? want : Math.min(want, Y.camD+delta*4.5);                   // (in at once; back out over a moment)
    cam.position.copy(_piv).addScaledVector(_dd, Y.camD);
    Y.near=Y.camD<0.7;
    cam.up.set(0,1,0); cam.lookAt(cam.position.x+_cd.x, cam.position.y+_cd.y, cam.position.z+_cd.z);
  };

  /* ---- the body ----
     Every pose is worked out whole each frame and then softened where it would jump: standing and striding are mixed
     by how fast you go, and any change of what the body is doing (sitting down, getting up, the gun coming up, a
     ladder, going down) is crossfaded over a quarter of a second from the pose it last had. A stride is each leg on
     its own cycle: the thigh's swing, the knee folding early in the swing and taking the weight as the foot comes
     down, the foot flat through the stance, the heel coming up to push off and the toe up to meet the ground (the
     ankles, YOUR body's own); the pelvis turns and drops with it, sways over the foot it stands on, and the shoulders
     turn against it; the arms swing a beat behind. The foot it stands on is kept on the ground (the body's height is
     what puts it there), so nothing slides or floats; a run keeps its flight. It leans into a turn, forward as it
     speeds up and back as it stops, and turning on the spot the feet step round. */
  const TAU=Math.PI*2, NB=B.length, gs=(x, w)=>Math.exp(-x*x/(2*w*w));
  const QS=[], QX=[], _q=new T.Quaternion(), PS=new T.Vector3(), PX=new T.Vector3(), XF=0.26;
  for(let i=0;i<NB;i++){ QS.push(new T.Quaternion()); QX.push(new T.Quaternion()); }
  const snap=(Q, pos)=>{ for(let i=0;i<NB;i++) Q[i].copy(B[i].quaternion); pos.copy(B[J.root].position); };
  const mix=(Q, pos, w)=>{ for(let i=0;i<NB;i++){ _q.copy(B[i].quaternion); B[i].quaternion.copy(Q[i]).slerp(_q, w); }   // (from Q to the pose now, by w)
    B[J.root].position.lerpVectors(pos, B[J.root].position, w); };
  const LEGS=[[J.hpL, J.knL, J.anL, 0], [J.hpR, J.knR, J.anR, Math.PI]];
  const H=P.h, LT=0.44*H, LS=0.38*H;
  // a leg at q through its own cycle (sin q > 0 ahead of the body; q π/2 the heel coming down, 3π/2 the toe leaving)
  function leg(hp, kn, an, q, k, sw){
    const hip=-Math.sin(q)*sw;
    const knee=lerp(0.05, 0.14, k)+lerp(0.86, 1.7, k)*Math.pow(Math.max(0, Math.cos(q+0.45)), 1.6)+lerp(0.13, 0.34, k)*gs(wrapA(q-Math.PI/2-0.5), 0.38);
    const pf=lerp(0.5, 0.7, k)*gs(wrapA(q-1.5*Math.PI-0.05), 0.36)-lerp(0.22, 0.08, k)*gs(wrapA(q-Math.PI/2+0.15), 0.4);
    B[hp].rotation.x=hip; B[kn].rotation.x=knee; B[an].rotation.x=pf-hip-knee; }
  // the root's height that puts the lower foot's heel or toe on the ground
  function plantY(){ let low=Infinity;
    for(const [hp, kn, an] of LEGS){ const a=B[hp].rotation.x, b=a+B[kn].rotation.x, f=b+B[an].rotation.x;
      const ya=-0.03*H-LT*Math.cos(a)*Math.cos(B[hp].rotation.z)-LS*Math.cos(b);
      low=Math.min(low, ya+Math.min(-0.076*H*Math.cos(f)-0.195*H*Math.sin(f), -0.076*H*Math.cos(f)+0.075*H*Math.sin(f))); }
    return -low+0.004*H; }
  function gait(ph, k, sprint){
    const q=ph*TAU, s=Math.sin(q), c=Math.cos(q), sw=lerp(0.40, 0.78, k)+sprint*0.12;
    for(const [hp, kn, an, o] of LEGS) leg(hp, kn, an, q+o, k, sw);
    // the pelvis turns with the leg going forward and drops on the side swinging; the chest turns back against it
    const turn=s*lerp(0.07, 0.10, k), roll=c*lerp(0.04, 0.025, k), sway=c*0.016*(1-k);
    B[J.root].rotation.set(0, turn, roll); B[J.root].position.set(sway, P.HIP, 0);
    for(const [hp] of LEGS) B[hp].rotation.z=-roll-sway/(LT+LS);
    B[J.spine].rotation.set(lerp(0.05, 0.18, k)+sprint*0.1, -s*lerp(0.15, 0.21, k), -roll*0.9);
    // the arms a beat behind the legs, the elbow folding as each comes forward
    const sa=Math.sin(q-0.35), amp=lerp(0.30, 0.62, k);
    B[J.shL].rotation.set(sa*amp, 0, -0.07-k*0.07); B[J.shR].rotation.set(-sa*amp, 0, 0.07+k*0.07);
    B[J.elL].rotation.x=-lerp(0.22, 1.3, k)-lerp(0.32, 0.25, k)*Math.max(0, -sa); B[J.elR].rotation.x=-lerp(0.22, 1.3, k)-lerp(0.32, 0.25, k)*Math.max(0, sa);
    B[J.head].rotation.x=-B[J.spine].rotation.x*0.6;
    // its height: a walk on the foot it stands on, a run bounding off it
    const run=P.HIP+Math.abs(c)*0.05-0.045;
    B[J.root].position.y=lerp(plantY(), run, k*0.75);
  }
  function headLook(maxY){                                                    // (the head turned to where you look)
    const rel=clamp(wrapA(player.yaw+Math.PI-Y.yaw), -maxY, maxY);
    B[J.head].rotation.y=rel*0.75-B[J.spine].rotation.y-B[J.root].rotation.y; B[J.head].rotation.x=-player.pitch*0.55+(B[J.head].rotation.x*0.3);
    B[J.spine].rotation.y+=rel*0.25; }
  Y.hit=function(fx, fz, n){ Y.hurt=0.38; const a=Math.atan2(fx-player.pos.x, fz-player.pos.z)-Y.yaw; Y.hx=Math.sin(a); Y.hz=Math.cos(a); Y.hurtN=clamp(n/20, 0.4, 1.2); };
  // where your light comes from in this view: at your chest, not behind your head
  Y.torchAt=function(out){ return out.set(player.pos.x+Math.sin(Y.yaw)*0.25, player.feetY+1.35, player.pos.z+Math.cos(Y.yaw)*0.25); };
  Y.yr=0; Y.acc=0; Y.tph=0; Y.mode=""; Y.xf=0; Y.lean=0;
  Y.update=function(dt, now){
    const camOn=Y.camOn(), dr=droneMode && !driving && started;
    // (the view gone to your eyes for something of its own, a scope or a game: eased down to them, as from a chase view)
    if(Y.placed && !camOn){ Y.placed=false; if(Y.on && !driving && !droneMode && !boat()) _wasChase=true; }
    const show=view==="fp" && started && !driving && !boat() && ((camOn && !Y.near) || dr);
    if(P.g.visible!==show) P.g.visible=show;
    Y.shown=show;
    // how fast you actually go: from where you are now and were (a warp or a seat is not a stride)
    // (17's own velocity on foot, eased there already and steady from step to step; the frame-to-frame change of where you
    //  are only for what moves you otherwise: the elevators)
    const dx=player.pos.x-Y.lx, dz=player.pos.z-Y.lz; Y.lx=player.pos.x; Y.lz=player.pos.z;
    const jump=Math.hypot(dx, dz)>2.5 || seated || player.ladder, idt=1/Math.max(dt, 1e-3);
    const wvx=jump ? 0 : (player.vx||0), wvz=jump ? 0 : (player.vz||0);
    Y.vx+=(wvx-Y.vx)*Math.min(1, dt*14); Y.vz+=(wvz-Y.vz)*Math.min(1, dt*14);
    const sp0=Y.spd; Y.spd=Math.hypot(Y.vx, Y.vz);
    Y.acc+=(clamp((Y.spd-sp0)*idt, -12, 12)-Y.acc)*Math.min(1, dt*6);              // (speeding up, slowing down)
    Y.hurt=Math.max(0, Y.hurt-dt);
    const dead=zon() && ZOMBIE.dead; Y.deadK=dead ? Math.min(1, Y.deadK+dt*1.25) : 0;
    if(!show){ Y.was=false; return; }
    const fresh=!Y.was;
    if(fresh){ Y.was=true; Y.yaw=player.yaw+Math.PI; Y.legYaw=0; Y.mode=""; Y.xf=0; Y.yr=0; Y.lean=0; }   // (shown again: facing the way you look)
    // which way the body faces: the gun's way while it is up (zombie mode), else the way it goes, else as it was; eased
    // into a turn and out of it, never quicker than the rate
    Y.gun=zon() && ZOMBIE.tpGun();
    const aimYaw=player.yaw+Math.PI; let want=Y.yaw, rate=9;
    if(seated){ want=seated.yaw+Math.PI; rate=99; }
    else if(player.ladder){ want=player.ladder.L.yaw+Math.PI; rate=99; }
    else if(dead) rate=0;
    else if(dr) rate=0;
    else if(Y.gun){ want=aimYaw; rate=16; }                                          // (with the gun up the body keeps square to it)
    else if(Y.spd>0.45) want=Math.atan2(Y.vx, Y.vz);
    else if(Math.abs(wrapA(aimYaw-Y.yaw))>1.9){ want=aimYaw; rate=5; }               // (looked right round: the feet come round)
    // a spring on the heading (critically damped, its turning speed carried from frame to frame), so a turn starts
    // softly, sweeps and settles, and a change of mind half way reverses it smoothly instead of kinking
    const d=wrapA(want-Y.yaw);
    if(rate>=99){ Y.yaw+=d; Y.yv=0; }
    else if(rate<=0) Y.yv=0;
    else{ const w=rate*0.95, a=w*w*d-2*w*(Y.yv||0); Y.yv=(Y.yv||0)+a*Math.min(dt, 0.05); Y.yv=clamp(Y.yv, -9, 9); Y.yaw=wrapA(Y.yaw+Y.yv*dt); }
    Y.yr+=((rate>=99 ? 0 : (Y.yv||0))-Y.yr)*Math.min(1, dt*8);
    const g=P.g; g.rotation.set(0, Y.yaw, 0); g.position.set(PREND.x, PREND.y, PREND.z);
    // what it is doing; a change is crossfaded from the pose it had last frame (21's hands on the gun included)
    const mode=seated ? (seated.lie ? "lie" : "sit") : player.ladder ? "ladder" : dead ? "dead" : dr ? "drone" : Y.gun ? "gun" : "foot";
    if(mode!==Y.mode){ if(Y.mode && !fresh){ snap(QX, PX); Y.xf=XF; } Y.mode=mode; }
    pose(dt, now, mode, dr);
    if(Y.xf>0){ Y.xf=Math.max(0, Y.xf-dt); mix(QX, PX, smoothstep(0, 1, 1-Y.xf/XF)); }
    // a hit: thrown back from where it came, and the head with it
    if(Y.hurt>0 && mode!=="dead"){ const h=Math.sin(Y.hurt/0.38*Math.PI)*(Y.hurtN||1);
      B[J.spine].rotation.x-=Y.hz*0.32*h; B[J.spine].rotation.z+=Y.hx*0.28*h; B[J.head].rotation.x-=Y.hz*0.3*h; B[J.head].rotation.z+=Y.hx*0.25*h;
      B[J.shL].rotation.z-=0.25*h; B[J.shR].rotation.z+=0.25*h; }
  };
  function pose(dt, now, mode, dr){
    const g=P.g;
    if(mode==="lie"){ const s=seated; poseP(P, "stand", 0, now); for(const b of [J.shL, J.shR]) B[b].rotation.x=0.05; B[J.elL].rotation.x=B[J.elR].rotation.x=-0.3;
      B[J.head].rotation.set(-0.1, 0, 0); B[J.spine].rotation.y=0;
      // on the back, the head by the seat's point, the feet toward the way it faces (19 puts your eyes a hand over the bed)
      g.rotation.set(-Math.PI/2, s.yaw+Math.PI, 0); const f=1.62, ey=player.feetY+EYE-1.34;
      g.position.set(s.x-Math.sin(s.yaw)*f, ey-0.1, s.z-Math.cos(s.yaw)*f); return; }
    if(mode==="sit"){ const s=seated;
      poseP(P, "sit", 0, now);
      // (on the seat itself: the feet on the floor under it, the seat's top from how far it brings your eyes down, a
      //  chair's 0.46 to a stool's 0.79 and up; an older seat whose y is its top and not the floor says so itself)
      const fl=surfaceY(s.x, s.z, s.y+0.05), up=s.y-fl;
      const top=up>0.25 ? up : 0.46+((s.drop||0.66)-0.66)*-1.03;
      B[J.root].position.y=top+0.055; g.position.set(s.x, up>0.25 ? fl : s.y, s.z);
      for(const [hp, kn, an] of LEGS) B[an].rotation.x=-(B[hp].rotation.x+B[kn].rotation.x)*0.8;   // (the feet flat on the floor)
      headLook(1.2); return; }
    if(mode==="ladder"){
      const C=player.ladder, ph=C.h/0.62, s=Math.sin(ph*TAU), c=Math.cos(ph*TAU);
      for(const b of B) b.rotation.set(0, 0, 0); B[J.root].position.set(0, P.HIP, 0);
      B[J.shL].rotation.set(-2.55-s*0.35, 0, -0.18); B[J.shR].rotation.set(-2.55+s*0.35, 0, 0.18);
      B[J.elL].rotation.x=-0.55-Math.max(0, s)*0.5; B[J.elR].rotation.x=-0.55-Math.max(0, -s)*0.5;
      B[J.hpL].rotation.x=-0.75-s*0.45; B[J.hpR].rotation.x=-0.75+s*0.45;
      B[J.knL].rotation.x=0.95+s*0.35; B[J.knR].rotation.x=0.95-s*0.35;
      for(const [hp, kn, an] of LEGS) B[an].rotation.x=-(B[hp].rotation.x+B[kn].rotation.x);   // (the feet level on the rungs)
      B[J.root].position.y+=c*0.02; B[J.spine].rotation.x=0.06; B[J.head].rotation.x=-0.25-player.pitch*0.3; return; }
    if(mode==="dead"){
      // down: the knees go, and over backward, arms out
      poseP(P, "stand", 0, now); const k=smoothstep(0, 1, Y.deadK);
      B[J.knL].rotation.x=B[J.knR].rotation.x=0.9*Math.sin(k*Math.PI)+0.2*k; B[J.hpL].rotation.x=B[J.hpR].rotation.x=-0.45*Math.sin(k*Math.PI);
      B[J.shL].rotation.set(-0.6*k, 0, -1.1*k); B[J.shR].rotation.set(-0.4*k, 0, 1.3*k); B[J.elL].rotation.x=B[J.elR].rotation.x=-0.4*k;
      B[J.head].rotation.set(-0.35*k, 0.5*k, 0); B[J.spine].rotation.set(0, 0, 0);
      g.rotation.set(-k*Math.PI/2*0.98, Y.yaw, 0); g.position.y=player.feetY+0.12*k; return; }
    if(mode==="drone"){
      // holding the drone's controller, thumbs on the sticks, looking up and out at it
      poseP(P, "stand", 0, now);
      B[J.shL].rotation.set(-0.55, 0, -0.32); B[J.shR].rotation.set(-0.55, 0, 0.32); B[J.elL].rotation.set(-1.25, 0.25, 0); B[J.elR].rotation.set(-1.25, -0.25, 0);
      B[J.head].rotation.set(-0.3, 0, 0); return; }
    // on foot: standing and striding, mixed by how fast you go
    const sprint=keys.KeyQ && Y.spd>6 ? 1 : 0, k=smoothstep(3.4, 6.2, Y.spd), m=smoothstep(0.12, 0.95, Y.spd);
    const rel=Y.spd>0.3 ? wrapA(Math.atan2(Y.vx, Y.vz)-Y.yaw) : 0;
    Y.back=Y.gun && Math.cos(rel)<-0.25;                                              // (back-pedalling, gun up)
    const stride=lerp(1.45, 2.4, k)+sprint*0.8;
    Y.ph=(Y.ph+(Y.back ? -1 : 1)*Y.spd*dt/stride+1)%1;
    // standing: as everyone stands (14b's poseP and its idle), stepping round when it turns on the spot
    poseP(P, "stand", 0, now);
    const tw=smoothstep(0.7, 2.6, Math.abs(Y.yr))*(1-m);
    if(tw>0.01){ Y.tph=(Y.tph+Math.abs(Y.yr)*dt*0.32)%1;
      for(const [hp, kn, an, o] of LEGS){ const lift=Math.max(0, Math.sin(Y.tph*TAU+o));
        B[hp].rotation.x-=lift*0.24*tw; B[kn].rotation.x+=lift*0.5*tw; B[an].rotation.x-=lift*0.22*tw; } }
    if(m<0.999){ for(const [hp, kn, an] of LEGS) B[an].rotation.x-=B[hp].rotation.x+B[kn].rotation.x; B[J.root].position.y=Math.min(B[J.root].position.y, plantY()); }
    if(m>0.001){ snap(QS, PS);
      for(const b of B) b.rotation.set(0, 0, 0);
      gait(Y.ph, k, sprint);
      if(m<0.999) mix(QS, PS, m); }
    // strafing: the hips turn toward the way you go, the chest back round to the gun
    const legs=Y.gun && Y.spd>0.45 ? clamp(Y.back ? wrapA(rel-Math.PI) : rel, -1.0, 1.0)*0.75 : 0;
    Y.legYaw+=(legs-Y.legYaw)*Math.min(1, dt*10);
    B[J.root].rotation.y+=Y.legYaw; B[J.spine].rotation.y-=Y.legYaw;
    // into a turn, forward speeding up and back slowing down (the whole body, about its feet)
    const lean=clamp(-Y.yr*Y.spd*0.028, -0.19, 0.19);
    Y.lean+=(lean-Y.lean)*Math.min(1, dt*6); g.rotation.z=Y.lean;
    B[J.spine].rotation.x+=clamp(Y.acc*0.022, -0.10, 0.12)*m;
    headLook(Y.gun ? 0.4 : 1.1);
  }
  return Y;
})();
