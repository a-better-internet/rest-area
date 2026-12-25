"use strict";
/* REST AREA · 14q-townsfolk.js
   people out of doors on Lake Street and in its park (14n), and the way
   any crowd of them is kept and moved (the brewery's, 14r, too)
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   14q · TOWNSFOLK
   A crowd is a group of people (14b's, one skinned mesh each) round a
   centre: shown and moved only while you are within its reach, hidden
   past it. Each person has a part to play:
     sit, stand     where they are put, looking about; with a glass, a
                    drink now and then (`drink`); phone, read as 14b's
     walk           round a path (`loop`) or back and forth along it,
                    stopping where a point says so, at their own pace
                    (a jogger's is a run); a dog may come along
     job            stand and do something with their hands, by its kind:
                    wash (a car), water (the flowers), fish, pour, tray,
                    mow (walking, the mower in front), kneel (weeding),
                    talk, watch, toss (cornhole)
   On Lake Street on a fine day: a man mowing his front lawn in stripes,
   a woman watering her beds and another on her knees weeding, two
   neighbours talking over the property line, one washing his car in the
   drive, somebody fetching the mail, a jogger up and down the street and
   a woman walking her dog the other way, a man in a lawn chair with a
   radio; in the park an old couple along the shore path, a man on a bench
   with the paper, a fisherman at the end of the dock, a kid round and
   round the slide while his mother watches. After dark the yards empty;
   the walkers and the fisherman stay out a while, under the lights.
   ---------------------------------------------------------------------- */
const CROWD={groups:[], t:0};
function crowdGroup(name, cx, cz, reach){ const g={name:name, cx:cx, cz:cz, r:reach||170, people:[], shown:true, day:true}; CROWD.groups.push(g); return g; }
// a glass, a can, a cup, a rod, a tray: something held, on a forearm's bone, the way 14b holds a cigarette
const _HELD={}, _HELD_UP={pint:1, can:1, cup:1, rocks:1, coupe:1, plate:1};                       // (_HELD_UP: drinks, kept standing in the hand)
function _heldMat(c){ return _HELD[c]||(_HELD[c]=new T.MeshStandardMaterial({color:c, roughness:0.4, metalness:0.1})); }
function crowdHold(P, kind, right){
  const h=P.h, g=new T.Group(), bone=P.B[right===false ? P.j.elL : P.j.elR];
  const add=(geo, c, x, y, z, rx)=>{ const m=new T.Mesh(geo, _heldMat(c)); m.position.set(x,y,z); if(rx) m.rotation.x=rx; g.add(m); return m; };
  if(kind==="pint"){ add(new T.CylinderGeometry(0.036, 0.030, 0.15, 12), "#c88a2a", 0, 0.03, 0.02); add(new T.CylinderGeometry(0.037, 0.037, 0.025, 12), "#f4efe0", 0, 0.115, 0.02); }
  else if(kind==="can") add(new T.CylinderGeometry(0.033, 0.033, 0.12, 10), "#3a6aa8", 0, 0.03, 0.02);
  else if(kind==="cup") add(new T.CylinderGeometry(0.04, 0.032, 0.10, 10), "#f2efe6", 0, 0.03, 0.02);
  else if(kind==="book"){ add(new T.BoxGeometry(0.15, 0.022, 0.21), "#6a2a22", 0, 0.0, 0.07, 0.3); add(new T.BoxGeometry(0.14, 0.024, 0.20), "#d8ccae", 0.004, 0.0, 0.07, 0.3); }   // (a book open in the hand, read)
  else if(kind==="rocks"){ add(new T.CylinderGeometry(0.038, 0.034, 0.085, 14), "#e8eef0", 0, 0.02, 0.02); add(new T.CylinderGeometry(0.0378, 0.0362, 0.04, 14), "#b8742a", 0, 0.008, 0.02); }   // (a short glass of scotch: the whisky a band 1.5 mm proud of the glass, low in it)
  else if(kind==="coupe"){ add(new T.CylinderGeometry(0.03, 0.03, 0.004, 12), "#e8eef0", 0, -0.02, 0.02); add(new T.CylinderGeometry(0.0035, 0.0035, 0.08, 6), "#e8eef0", 0, 0.02, 0.02);
    add(new T.CylinderGeometry(0.052, 0.014, 0.032, 16, 1, true), "#e8eef0", 0, 0.076, 0.02); add(new T.CylinderGeometry(0.048, 0.03, 0.018, 16), "#e8d48a", 0, 0.07, 0.02); }   // (a coupe of champagne)
  else if(kind==="tray"){
    // level on the flat of the hand: a frame turned back by the arm's own pose (the "tray" job's shoulder and elbow,
    // below), so up in it is up in the world whatever the forearm is doing
    const lv=new T.Group(); lv.quaternion.copy(new T.Quaternion().setFromEuler(new T.Euler(-0.35, 0, -0.25)).multiply(new T.Quaternion().setFromEuler(new T.Euler(-1.5, 0, 0))).invert());
    g.add(lv); const add2=(geo, c, x, y, z)=>{ const m=new T.Mesh(geo, _heldMat(c)); m.position.set(x,y,z); lv.add(m); };
    add2(new T.CylinderGeometry(0.20, 0.20, 0.015, 18), "#2a2a2c", 0, 0.03, 0.04);
    for(const [dx,dz] of [[-0.07,-0.04],[0.07,0.02],[0,0.10]]) add2(new T.CylinderGeometry(0.035, 0.030, 0.14, 10), "#d89a2e", dx, 0.03+0.0075+0.07, 0.04+dz); }
  else if(kind==="rod"){
    /* a spinning rod, laid along +y with its reel hung on the +z side (the tick turns it out over the water, the reel
       under it): the hand round the reel's seat at the origin, the cork grip back toward the body, the blank tapering
       away to the tip, its guides under it; g.tip is the tip, for the line */
    add(new T.CylinderGeometry(0.015, 0.017, 0.38, 10), "#b48a58", 0, -0.21, 0); add(new T.CylinderGeometry(0.019, 0.019, 0.03, 10), "#1d1d1e", 0, -0.415, 0);
    add(new T.CylinderGeometry(0.013, 0.014, 0.10, 10), "#b48a58", 0, 0.08, 0); add(new T.CylinderGeometry(0.010, 0.012, 0.06, 8), "#4a4c50", 0, 0.0, 0);
    add(new T.CylinderGeometry(0.0035, 0.009, 2.10, 6), "#2a1e1a", 0, 1.18, 0);
    add(new T.BoxGeometry(0.008, 0.012, 0.055), "#8a8d90", 0, 0.0, 0.032);                           // (the reel's stem, between the fingers)
    add(new T.CylinderGeometry(0.030, 0.026, 0.05, 14), "#2a2a2e", 0, -0.005, 0.075); add(new T.CylinderGeometry(0.024, 0.024, 0.018, 14), "#c8ccd0", 0, 0.028, 0.075);
    add(new T.BoxGeometry(0.06, 0.006, 0.008), "#8a8d90", 0.035, -0.01, 0.075); add(new T.CylinderGeometry(0.007, 0.007, 0.02, 6), "#1d1d1e", 0.066, -0.01, 0.075, Math.PI/2);
    for(const [y, s] of [[0.42, 0.016],[0.78, 0.012],[1.14, 0.010],[1.50, 0.008],[1.86, 0.007],[2.20, 0.006]])
      add(new T.TorusGeometry(s, 0.0018, 4, 10), "#c8ccd0", 0, y, 0.008+s, Math.PI/2);
    g.tip=new T.Object3D(); g.tip.position.set(0, 2.235, 0.004); g.add(g.tip); }
  else if(kind==="can_w"){ add(new T.CylinderGeometry(0.09, 0.10, 0.22, 12), "#3a8a4a", 0, -0.12, 0.05); add(new T.CylinderGeometry(0.015, 0.015, 0.30, 6), "#3a8a4a", 0, -0.02, 0.22, 1.0); }
  else if(kind==="sponge") add(new T.BoxGeometry(0.12, 0.06, 0.08), "#e6c21c", 0, 0, 0.03);
  else if(kind==="clip"){ add(new T.BoxGeometry(0.23, 0.31, 0.008), "#8a6a48", -0.06, 0.04, 0.10, -0.6); add(new T.BoxGeometry(0.20, 0.25, 0.004), "#f2efe6", -0.06, 0.03, 0.104, -0.6);
    add(new T.BoxGeometry(0.08, 0.025, 0.014), "#b8bcc0", -0.06, 0.18, 0.08, -0.6); }
  else if(kind==="paper") add(new T.BoxGeometry(0.30, 0.40, 0.01), "#e8e4d8", -0.12, 0.05, 0.12, -0.3);
  else if(kind==="nozzle"){ add(new T.BoxGeometry(0.05, 0.12, 0.10), "#1d1d1e", 0, 0.0, 0.03); add(new T.CylinderGeometry(0.012, 0.012, 0.22, 6), "#8a8d90", 0, 0.03, 0.15, Math.PI/2+0.4); }
  else if(kind==="flowers"){ add(new T.CylinderGeometry(0.035, 0.02, 0.26, 6), "#4a7a3a", 0, 0.02, 0.05);
    for(let k=0;k<7;k++){ const a=k*0.9; add(new T.SphereGeometry(0.035, 6, 4), ["#d83a5a","#f2d24a","#f4f2ec","#c86ab8"][k%4], Math.cos(a)*0.05, 0.16+(k%3)*0.02, 0.05+Math.sin(a)*0.05); } }
  else if(kind==="shirt") add(new T.BoxGeometry(0.42, 0.50, 0.01), "#e8e2c8", 0, 0.12, 0.10);
  else if(kind==="fork"){
    /* a fork laid along its own +y, the hand round its handle at the origin and the tines out past the fingers (the
       eat job turns it, _eatFork): g.bite is what is on it, shown on the way up to the mouth */
    add(new T.BoxGeometry(0.016, 0.13, 0.006), "#c8ccd0", 0, -0.02, 0); add(new T.BoxGeometry(0.012, 0.04, 0.005), "#c8ccd0", 0, 0.065, 0);
    add(new T.BoxGeometry(0.03, 0.008, 0.005), "#c8ccd0", 0, 0.088, 0);
    for(let k=0;k<4;k++) add(new T.BoxGeometry(0.005, 0.045, 0.004), "#c8ccd0", -0.0128+k*0.00853, 0.113, 0);
    g.bite=add(new T.SphereGeometry(0.022, 8, 5), "#c0642a", 0, 0.12, 0.008); g.bite.scale.set(1.1, 0.8, 0.8); }
  else if(kind==="plate"){
    // a plate from the buffet, piled: kept level in the hand (_HELD_UP), held out from under its rim
    add(new T.CylinderGeometry(0.125, 0.10, 0.014, 20), "#d8ccb0", 0, 0.0, 0.11); add(new T.SphereGeometry(0.06, 10, 6, 0, 6.283, 0, 1.3), "#d8cca0", -0.03, 0.002, 0.13).scale.set(1, 0.55, 1);
    add(new T.CylinderGeometry(0.05, 0.05, 0.018, 14), "#c0642a", 0.05, 0.006, 0.08); add(new T.CylinderGeometry(0.045, 0.045, 0.018, 14), "#3e5a24", 0.02, 0.006, 0.18);
    add(new T.BoxGeometry(0.12, 0.012, 0.07), "#d8a860", -0.02, 0.02, 0.06, 0.2); }
  _heldMerge(g); g.position.set(0, -0.29*h, 0.02); bone.add(g); return g; }
/* (round 67: whatever is held is one mesh, not a mesh a part: a fork was seven draws and a diner nine, and a full
   dining room three hundred. Every part hung straight on the hand's group goes into one geometry in its own colours,
   on one material of the same finish; the bite on a fork, which shows and hides, and the tray's level frame stay
   as they are) */
const _HELD_VC=new T.MeshStandardMaterial({vertexColors:true, roughness:0.4, metalness:0.1});
function _heldMerge(g){
  const E=[], parts=[];
  for(const m of g.children){ if(!m.isMesh || m===g.bite || m.material.transparent) continue;
    m.updateMatrix(); E.push({geo:m.geometry, matrix:m.matrix.clone(), color:m.material.color}); parts.push(m); }
  if(parts.length<2) return;
  for(const m of parts){ g.remove(m); m.geometry.dispose(); }
  const mm=new T.Mesh(mergeEntries(E), _HELD_VC); g.add(mm); }
// add a person to a group: o.look (buildPerson's options) or o.seed (one at random); o.x, o.z, o.y, o.yaw where; o.mode
// the part; o.path [[x,z,y?,pause?],...] for a walker, o.loop round it or else back and forth, o.speed; o.held a thing in hand
function crowdAdd(G, o){
  const P=o.look ? buildPerson(o.look) : randomPerson(_trng(o.seed||((Math.random()*1e6)|0)));
  P.seed=o.seed ? (o.seed%97)/97*6.28 : Math.random()*6.28;
  const p=Object.assign({P:P, ph:Math.random(), i:0, dir:1, wait:0, yawS:o.yaw||0, t:Math.random()*10}, o);
  // (round 67: on the walkable surface laid over the ground there, a pad, a walk or a step, when there is one within 40 cm
  //  of it (06's standY); on the ground alone the fuel stop's people stood 18 cm down in its concrete)
  const onGround=(x, z)=>standY(x, z);
  if(p.path){ const q=p.path[0]; p.x=q[0]; p.z=q[1]; p.y=p.yAt ? p.yAt(p.x, p.z) : q[2]!==undefined ? q[2] : onGround(q[0], q[1]); }
  // (yAuto: the height was worked out here, so 15 puts it through standY again once every walk is laid, phase 7)
  if(p.y===undefined){ p.yAuto=!p.yAt && !p.path; p.y=p.yAt ? p.yAt(p.x, p.z) : onGround(p.x, p.z); }
  if(p.held) p.heldG=crowdHold(P, p.held, p.heldL ? false : true);
  if(p.dog){ p.D=buildDog(p.dog); p.dx=p.x; p.dz=p.z; }
  if(p.prop){ p.prop.position.set(0,0,0); P.g.add(p.prop); }
  P.g.position.set(p.x, p.y, p.z); P.g.rotation.y=p.yaw||0;
  G.people.push(p); return p; }
/* one step of a walker along its path; true while it is moving. A walker goes as 14b's do: it stops for you, bends
   its line round anything solid in its way (14b's _hitAt: a table, a post, a parked car, one of 14b's people) and round
   the rest of its crowd, never sets foot in the lake or out of its group's bounds, and stands on whatever floor is
   under it. Held up too long short of a point, it gives the point up and makes for the next. (Something that drives,
   the baler, keeps its own: it yields, and its rig is its own collider.) */
function _crowdHit(p, G, x, z, k){
  const r=BODY_R*(k||1), y=p.y;
  if(G.bounds && (x<G.bounds.x0 || x>G.bounds.x1 || z<G.bounds.z0 || z>G.bounds.z1)) return true;
  if(typeof EAST!=="undefined" && Terrain.lakeSD(x, z)<0.8 && (p.yAt ? p.yAt(x, z) : surfaceY(x, z, y+0.45))<EAST.wy+0.15) return true;
  if(_hitAt(x, z, y, r, null)) return true;
  for(const o of G.people) if(o!==p && o.P.g.visible && Math.abs(o.y-y)<1.2 && (o.x-x)*(o.x-x)+(o.z-z)*(o.z-z)<(r+BODY_R*0.8)*(r+BODY_R*0.8)) return true;
  return false; }
function _crowdNext(p){ const P=p.path, n=P.length, q=P[p.i];
  if(q[3]) p.wait=q[3];
  if(p.loop) p.i=(p.i+1)%n;
  else { if(p.i+p.dir<0 || p.i+p.dir>=n) p.dir=-p.dir; p.i+=p.dir; }
  p.stuck=0; p.wpT=0; }
function _crowdWalk(p, dt, G){
  if(p.wait>0){ p.wait-=dt; p.v=Math.max(0, (p.v||0)-dt*2.6); return false; }
  const q=p.path[p.i], dx=q[0]-p.x, dz=q[1]-p.z, d=Math.hypot(dx,dz);
  let sp=p.speed||1.25;
  const floor=(x, z)=>p.yAt ? p.yAt(x, z) : q[2]!==undefined ? q[2] : surfaceY(x, z, p.y+0.45);
  if(p.job==="drive"){                                           // (the baler: straight on its line, as it always went)
    if(d<0.05){ _crowdNext(p); return false; }
    const s=Math.min(d, sp*dt); p.x+=dx/d*s; p.z+=dz/d*s; p.y=floor(p.x, p.z);
    let dy=Math.atan2(dx, dz)-p.yawS; while(dy>Math.PI) dy-=Math.PI*2; while(dy<-Math.PI) dy+=Math.PI*2; p.yawS+=dy*Math.min(1, dt*6);
    p.ph=(p.ph+dt*sp/(p.run ? 2.2 : 1.35))%1; return true; }
  p.wpT=(p.wpT||0)+dt;
  if(d<0.08 || (d<0.9 && (p.stuck||0)>0.8) || (d<2.5 && p.wpT>14)){ _crowdNext(p); return false; }
  // you, in the way: they stop for you
  if(!driving && !droneMode){ const px=player.pos.x-p.x, pz=player.pos.z-p.z;
    if(px*px+pz*pz<1.25*1.25 && px*dx+pz*dz>0 && Math.abs(player.feetY-p.y)<1.2) sp=0; }
  // look a stride ahead; if that is blocked, bend toward the side already chosen, then the other
  let want=Math.atan2(dx, dz); const look=Math.min(0.7, d);
  const free=a=>!_crowdHit(p, G, p.x+Math.sin(a)*look, p.z+Math.cos(a)*look) && !_crowdHit(p, G, p.x+Math.sin(a)*look*0.5, p.z+Math.cos(a)*look*0.5);
  const loose=(p.stuck||0)>1.5 || _crowdHit(p, G, p.x, p.z, 0.8);
  if(sp>0 && !loose && !free(want)){ const side=p.side||1; let found=false;
    bend: for(const k of [1,2,3,4,5,6]) for(const sd of [side,-side]){ const a=want+sd*k*0.28; if(free(a)){ want=a; p.side=sd; found=true; break bend; } }
    if(!found){ sp=0; p.stuck=(p.stuck||0)+dt; } }
  else if(p.side && Math.random()<dt*0.5) p.side=0;
  let dy=want-p.yawS; while(dy>Math.PI) dy-=Math.PI*2; while(dy<-Math.PI) dy+=Math.PI*2; p.yawS+=dy*Math.min(1, dt*6);
  // (round 60) speed eased up and down, and a sharp turn taken slower, so nobody starts or stops dead or wheels on the spot
  const vt=sp*clamp(0.35+0.65*Math.cos(Math.min(Math.abs(dy), 1.4)), 0.3, 1); p.v=p.v===undefined ? vt : p.v+clamp(vt-p.v, -dt*(sp>0 ? 3.2 : 7), dt*1.8);
  const s=Math.min(d, p.v*dt); if(s<=0) return false;
  const nx=p.x+Math.sin(want)*s, nz=p.z+Math.cos(want)*s;
  if(!loose && _crowdHit(p, G, nx, nz, 0.9)){ p.stuck=(p.stuck||0)+dt; p.v=Math.max(0, p.v-dt*7); return false; }          // (never into anything: wait instead)
  p.stuck=Math.max(0, (p.stuck||0)-dt*0.5);
  p.x=nx; p.z=nz; p.y=floor(p.x, p.z);
  p.ph=(p.ph+dt*p.v/(p.run ? 2.2 : 1.35))%1;
  return true; }
const _dZ=new T.Vector3();
/* a hand to a point: a two-bone arm turned so the hand is at T (in the spine's frame, where anything a job holds on the
   spine is too), the elbow toward pole. sh/el are the arm's bones; the upper arm is 0.28 h, the forearm to the middle
   of the hand 0.275 h. (Mind the rig: the bones named R are at +x, which on a body facing +z is its left.) */
const _ikT=new T.Vector3(), _ikE=new T.Vector3(), _ikP=new T.Vector3(), _ikX=new T.Vector3(), _ikY=new T.Vector3(), _ikZ=new T.Vector3(), _ikM=new T.Matrix4();
function _armTo(P, sh, el, T3, pole){
  const B=P.B, L1=0.28*P.h, L2=0.275*P.h;
  _ikT.copy(T3).sub(B[sh].position); let d=_ikT.length(); _ikT.divideScalar(d||1);
  d=clamp(d, Math.abs(L1-L2)+1e-3, L1+L2-1e-3);
  const a=(L1*L1-L2*L2+d*d)/(2*d), hh=Math.sqrt(Math.max(0, L1*L1-a*a));
  _ikP.copy(pole).addScaledVector(_ikT, -pole.dot(_ikT)).normalize();
  _ikE.copy(_ikT).multiplyScalar(a).addScaledVector(_ikP, hh);                       // the elbow, from the shoulder
  const bend=Math.PI-Math.acos(clamp((L1*L1+L2*L2-d*d)/(2*L1*L2), -1, 1));
  _ikY.copy(_ikE).normalize().negate();                                              // the upper arm hangs down its own −y
  _ikZ.copy(_ikT).multiplyScalar(d).sub(_ikE); _ikZ.addScaledVector(_ikY, -_ikZ.dot(_ikY)).normalize();   // and its +z is where the forearm bends
  _ikX.crossVectors(_ikY, _ikZ);
  B[sh].quaternion.setFromRotationMatrix(_ikM.makeBasis(_ikX, _ikY, _ikZ));
  B[el].rotation.set(-bend, 0, 0); }
const _gtS=new T.Vector3(), _gtF=new T.Vector3(), _gtPS=new T.Vector3(-1, 0.45, -0.45).normalize(), _gtPF=new T.Vector3(0.45, -1, -0.3).normalize();
function _crowdPose(p, now, moving){
  const P=p.P, B=P.B, J=P.j, t=p.t, m=p.mode;
  const sp0=p.speed||1.25, going=moving || (m==="walk" && (p.v||0)>0.3 && !(p.wait>0));        // (round 60: a stride carries on through a waypoint)
  P.gaitAmp=clamp((p.v===undefined ? sp0 : p.v)/sp0, 0.35, 1.1);
  if(m==="walk") poseP(P, going ? "walk" : "stand", p.ph, now);
  else if(m==="sit") poseP(P, "sit", 0, now);
  else if(m==="phone" || m==="read") poseP(P, m, 0, now);
  else poseP(P, "stand", 0, now);
  if(m==="walk" && going && p.run){ B[J.spine].rotation.x=0.14; B[J.elL].rotation.x=B[J.elR].rotation.x=-1.4;
    B[J.knL].rotation.x*=1.4; B[J.knR].rotation.x*=1.4; B[J.root].position.y+=Math.abs(Math.cos(p.ph*Math.PI*2))*0.03; }
  if(p.sitY!==undefined && m==="sit") B[J.root].position.y=p.sitY;
  // a drink: up to the mouth for a moment every so often
  p.sip=0;
  if(p.drink){ const c=(t*0.09+P.seed)%1, up=smoothstep(0,0.08,c)*(1-smoothstep(0.16,0.24,c));
    B[J.shR].rotation.set(-0.45-up*0.95, -up*0.55, 0.12-up*0.10); B[J.elR].rotation.set(-1.15-up*0.95, up*0.6, 0);
    B[J.head].rotation.x=-0.12*up; p.sip=up; }
  const k=p.job;
  // (laid back in a recliner, the footrest out: the back leant into the chair's, the legs out along the rest, the eyes still ahead)
  // (on a chaise, at her ease: leant back a little, the left leg crossed over the right, the free arm along the chaise's back)
  if(k==="lounge"){ B[J.spine].rotation.x=-0.16; B[J.hpL].rotation.set(-1.75, 0, -0.22); B[J.knL].rotation.x=1.25;
    B[J.shL].rotation.set(0.05, 0, -0.75); B[J.elL].rotation.x=-0.25; B[J.head].rotation.z=0.08; }
  if(k==="recline"){ B[J.spine].rotation.x=-0.30; B[J.head].rotation.x+=0.24; B[J.hpL].rotation.x=B[J.hpR].rotation.x=-1.40; B[J.knL].rotation.x=B[J.knR].rotation.x=0.30; }
  if(k==="wash"){ const a=t*2.6; B[J.shR].rotation.set(-1.15+Math.sin(a)*0.25, 0, 0.25+Math.cos(a)*0.25); B[J.elR].rotation.x=-0.5; B[J.spine].rotation.x=0.28; B[J.head].rotation.x=0.2; }
  else if(k==="water"){ B[J.shR].rotation.set(-0.85, 0.2, 0); B[J.elR].rotation.x=-0.25+Math.sin(t*0.7)*0.08; B[J.head].rotation.x=0.35; B[J.spine].rotation.y=Math.sin(t*0.4)*0.25; }
  // (kneel: round 67 raised the root from 0.34, which put her shins 20 cm into the lawn; at 0.54 her knees just touch it)
  else if(k==="kneel"){ B[J.root].position.y=0.54; B[J.hpL].rotation.x=B[J.hpR].rotation.x=-0.25; B[J.knL].rotation.x=B[J.knR].rotation.x=2.0;
    B[J.spine].rotation.x=0.55; B[J.shL].rotation.x=-0.9+Math.sin(t*2.1)*0.2; B[J.shR].rotation.x=-0.8+Math.sin(t*1.7+1)*0.25; B[J.elL].rotation.x=B[J.elR].rotation.x=-0.3; B[J.head].rotation.x=0.3; }
  else if(k==="fish"){ const jig=p.jig||0;                                // (the rod hand at his belt, the other resting on the grip by it)
    B[J.shR].rotation.set(-0.42-jig*0.9, 0, 0.10); B[J.elR].rotation.set(-0.95-jig*0.5, 0, 0);
    B[J.shL].rotation.set(-0.48-jig*0.6, 0.35, -0.05); B[J.elL].rotation.set(-1.25-jig*0.4, 0, 0); B[J.head].rotation.y*=0.25; B[J.head].rotation.x=0.18;
    // (on a low seat, a boat's thwart: the knees up and the feet out on the sole, not down through it: round 67)
    if(p.low){ B[J.hpL].rotation.x=B[J.hpR].rotation.x=-1.70; B[J.knL].rotation.x=B[J.knR].rotation.x=0.85; } }
  else if(k==="pour"){ const c=(t*0.12+P.seed)%1, up=smoothstep(0.0,0.1,c)*(1-smoothstep(0.35,0.45,c)); B[J.shR].rotation.set(-0.35-up*0.7, 0, 0.1); B[J.elR].rotation.x=-0.6-up*0.4; B[J.head].rotation.x=0.18*up; B[J.head].rotation.y*=1-up; }
  else if(k==="eat") _eatPose(p, P, B, J, t);
  else if(k==="carry"){ B[J.shR].rotation.set(-0.32, 0, 0.12); B[J.elR].rotation.set(-1.3, 0.2, 0); B[J.head].rotation.x=0.28; }
  else if(k==="tray"){ B[J.shL].rotation.set(-0.35, 0, -0.25); B[J.elL].rotation.set(-1.5, 0, 0); }
  else if(k==="mow"){ B[J.shL].rotation.x=B[J.shR].rotation.x=-0.55; B[J.elL].rotation.x=B[J.elR].rotation.x=-0.55; B[J.spine].rotation.x=0.12; }
  else if(k==="talk"){ B[J.head].rotation.y=Math.sin(t*0.5+P.seed)*0.15; const g=Math.max(0, Math.sin(t*1.3+P.seed*3)); B[J.shR].rotation.set(-0.3-g*0.5, 0, 0.25); B[J.elR].rotation.x=-0.9-g*0.6; }
  else if(k==="toss"){ const c=p.cornSwing!==undefined ? p.cornSwing : (t*0.16+P.seed)%1, sw=smoothstep(0.0,0.25,c)*(1-smoothstep(0.3,0.42,c)); B[J.shR].rotation.set(0.6-sw*1.9, 0, 0.12); B[J.elR].rotation.x=-0.2-sw*0.2; B[J.spine].rotation.x=0.1*sw; B[J.knL].rotation.x=0.25*sw; }
  else if(k==="watch"){ B[J.shL].rotation.set(0.15, 0, -0.35); B[J.shR].rotation.set(0.15, 0, 0.35); B[J.elL].rotation.x=B[J.elR].rotation.x=-1.9; }
  else if(k==="pump"){ B[J.shR].rotation.set(-0.95, 0, 0.18); B[J.elR].rotation.x=-0.35; B[J.head].rotation.x=0.22; B[J.head].rotation.y=Math.sin(t*0.3+P.seed)*0.5;
    B[J.shL].rotation.set(0.05, 0, -0.12); }
  else if(k==="drive"){ const look=smoothstep(0.82, 0.95, Math.sin(t*0.21+P.seed)*0.5+0.5);    // (over the shoulder at the baler, now and then)
    B[J.shL].rotation.set(-1.05, 0, -0.15); B[J.shR].rotation.set(-1.05+look*0.6, 0, 0.15); B[J.elL].rotation.x=-0.75; B[J.elR].rotation.x=-0.75+look*0.5;
    B[J.head].rotation.y=look*1.35; B[J.spine].rotation.y=look*0.35; }
  else if(k==="mourn"){ B[J.head].rotation.x=0.42; B[J.shL].rotation.set(-0.35, 0, 0.35); B[J.shR].rotation.set(-0.35, 0, -0.35); B[J.elL].rotation.x=B[J.elR].rotation.x=-1.05; }
  else if(k==="throw"){                                         // (the dog park's, 14t: throwK through the throw, bendK down for the ball)
    const c=p.throwK, b=p.bendK||0;
    if(c!==undefined){ let sx, el, tw;
      if(c<0.45){ const u=smoothstep(0, 0.45, c); sx=-0.1-2.6*u; el=-0.2-1.3*u; tw=-0.35*u; }
      else if(c<0.6){ const u=smoothstep(0.45, 0.6, c); sx=-2.7+1.8*u; el=-1.5+1.4*u; tw=-0.35+0.65*u; }
      else { const u=smoothstep(0.6, 1.0, c); sx=-0.9+0.8*u; el=-0.1-0.1*u; tw=0.3*(1-u); }
      B[J.shR].rotation.set(sx, 0, 0.15); B[J.elR].rotation.set(el, 0, 0); B[J.spine].rotation.y=tw; B[J.head].rotation.y=0; B[J.head].rotation.x=-0.1; }
    if(b>0){ B[J.spine].rotation.x=0.95*b; B[J.head].rotation.x=0.2*b; B[J.hpL].rotation.x=B[J.hpR].rotation.x=-0.35*b; B[J.knL].rotation.x=B[J.knR].rotation.x=0.45*b;
      B[J.root].position.y-=0.10*b; B[J.shR].rotation.set(-0.9*b, 0, 0.05); B[J.elR].rotation.x=-0.2*b; } }
  else if(k==="strum"){
    /* playing it, right-handed (14r puts the guitar on his spine, across his right thigh, the neck up to his left): the
       right hand sweeps down and up across the strings over the sound hole, two strokes to the beat, harder on the one;
       the left hand holds the neck round the third fret and moves up it and back for the chord changes; he looks down
       at the frets, nodding a little in time */
    const G=p.guitar;
    if(G){ G.updateMatrix();
      const beat=t*1.7+P.seed, ph=beat%1, stroke=Math.cos(ph*Math.PI*2)*(ph<0.5 ? 0.062 : 0.048);
      _gtS.set(-0.02, stroke, 0.11).applyMatrix4(G.matrix); _armTo(P, J.shL, J.elL, _gtS, _gtPS);
      const bar=Math.floor(beat/4), slide=[0, 0.05, -0.03, 0.08][(bar+((P.seed*7)|0))%4], go=smoothstep(0, 0.12, (beat/4)%1);
      const fx=-0.60-[0.08, 0, 0.05, -0.03][(bar+3+((P.seed*7)|0))%4]*(1-go)-slide*go;
      _gtF.set(fx, 0.0, -0.035).applyMatrix4(G.matrix); _armTo(P, J.shR, J.elR, _gtF, _gtPF); }
    B[J.head].rotation.set(0.32+Math.max(0, Math.sin(t*1.7*Math.PI*2+P.seed))*0.05, 0.38+Math.sin(t*0.4+P.seed)*0.06, 0.08); }
  else if(k==="hang"){ const c=(t*0.11+P.seed)%1, up=smoothstep(0.08, 0.22, c)*(1-smoothstep(0.62, 0.78, c)), dn=smoothstep(0.82, 0.9, c)*(1-smoothstep(0.94, 1.0, c));
    B[J.shL].rotation.set(-0.3-up*2.35, 0, -0.1); B[J.shR].rotation.set(-0.3-up*2.35, 0, 0.1); B[J.elL].rotation.x=B[J.elR].rotation.x=-0.4+up*0.25;
    B[J.head].rotation.x=-0.35*up+0.5*dn; B[J.spine].rotation.x=0.7*dn; if(p.heldG) p.heldG.visible=c<0.7; }
  // (round 67: a sitter's feet on the floor under them, 14b's sitFeet; not at a machine's pedals, in a recliner, on a chaise
  //  or knees up on a boat's thwart)
  //  A sitter with `rest` (the top of a stool's foot rest over the floor under it) has the thighs down a little and the shins
  //  drawn back until the heels stand on it, the Dive's stools' disc (round 67).
  //  (drawn back, the toe is the shoe's lowest point: the toe 0.175 h ahead of the shin's line, so the drop is G cos(A + psi))
  //  With `restZ` too (a ring, how far ahead of the hips the toes must come down), the thighs' slope is the one that puts the
  //  toes there, found once and kept (p._rest).
  if(m==="sit" && p.rest!==undefined && P.h>=0.85){ const h=P.h, L1=0.44*h, Ls=0.46*h, tt=0.175*h, G=Math.hypot(Ls, tt), psi=Math.atan2(tt, Ls);
    const hy=B[J.root].position.y-0.03*h, solve=(t1)=>{ const D=hy-L1*Math.cos(t1)-p.rest-0.004, A=-psi-Math.acos(clamp(D/G, -1, 1));
      return [A, -L1*Math.sin(t1)+Ls*Math.sin(A)+tt*Math.cos(A)]; };
    if(!p._rest || Math.abs(p._rest[2]-hy)>0.005){ let t1=-1.25, A=solve(t1)[0];
      if(p.restZ!==undefined){ let best=1e9; for(let t=-1.55; t<=-0.85; t+=0.01){ const [a, z]=solve(t); if(Math.abs(z-p.restZ)<best){ best=Math.abs(z-p.restZ); t1=t; A=a; } } }
      p._rest=[t1, A, hy]; }
    const [t1, A]=p._rest;
    for(const [hp, kn] of [[J.hpL, J.knL],[J.hpR, J.knR]]){ B[hp].rotation.x=t1; B[kn].rotation.x=-A-t1; } }
  else if(m==="sit" && k!=="drive" && k!=="recline" && k!=="lounge" && !(k==="fish" && p.low)) sitFeet(P);
}
/* eating (the Saffron Lantern's diners, 14mk): p.plate is the plate's middle in the world, on the table in front of
   the seat. A bite runs on its own clock: the fork down in the food a while, worked about, then up to the mouth with
   something on it, the head coming down a little to meet it, and back; then chewing, the fork resting over the
   plate. The other forearm lies on the table's edge. The hand is put where it goes with _armTo, in the spine's frame. */
const _eaW=new T.Vector3(), _eaM=new T.Vector3(), _eaPl=new T.Vector3(0.75, -1, -0.15).normalize(), _eaPo=new T.Vector3(-0.75, -1, -0.1).normalize(), _eaI=new T.Matrix4();
function _eatPose(p, P, B, J, t){
  const per=p.eatPer||(p.eatPer=5.2+((P.seed*13.7)%1)*2.6), c=(t/per+P.seed)%1, h=P.h;
  const up=smoothstep(0.34, 0.48, c)*(1-smoothstep(0.56, 0.70, c)), dig=c<0.34 ? 1 : 0;
  p.eatUp=up; p.eatC=c;
  B[J.head].rotation.x=0.34*(1-up)+0.06*up+(c>0.70 ? Math.sin(t*9.5)*0.025 : 0); B[J.head].rotation.y*=0.35;
  B[J.spine].rotation.x+=0.10*(1-up)+0.05;
  if(!p.plate) return;
  P.g.updateMatrixWorld(true); _eaI.copy(B[J.spine].matrixWorld).invert();
  // the plate, in the spine's frame: a little to the fork hand's side, and over it by how far the fork is being worked
  const sx=Math.sin(p.yaw||0), cx=Math.cos(p.yaw||0), off=0.05, wob=dig ? Math.sin(t*3.1+P.seed)*0.025 : 0;
  _eaW.set(p.plate.x+cx*(off+wob), p.plate.y+0.07+(dig ? Math.abs(Math.sin(t*2.3))*0.02 : 0.04), p.plate.z-sx*(off+wob)).applyMatrix4(_eaI);
  _eaM.set(-0.02*h, 0.55*h, 0.2*h);
  _eaW.lerp(_eaM, up); _armTo(P, J.shR, J.elR, _eaW, _eaPl);
  // the other hand on the table by the plate, the forearm along its edge
  _eaW.set(p.plate.x-cx*0.22, p.plate.y+0.05, p.plate.z+sx*0.22).addScaledVector(V3(sx, 0, cx), -0.09).applyMatrix4(_eaI); _armTo(P, J.shL, J.elL, _eaW, _eaPo); }
const _efQ=new T.Quaternion(), _efB=new T.Quaternion(), _efT=new T.Quaternion(), _efE=new T.Euler(0, 0, 0, "YXZ");
function _eatFork(p){
  // the fork turned in the world: tines forward and down into the food, then round to point back at the mouth
  const up=p.eatUp||0, g=p.heldG; g.parent.getWorldQuaternion(_efQ); p.P.g.getWorldQuaternion(_efB);
  _efE.set(1.95-up*0.5, -0.35-up*2.45, 0); _efT.setFromEuler(_efE);
  g.quaternion.copy(_efQ.invert().multiply(_efB).multiply(_efT));
  if(g.bite) g.bite.visible=(p.eatC>0.30 && p.eatC<0.56); }
function _crowdDog(p, dt, moving){
  // out ahead on the lead to one side, or the other side, or at heel behind, whichever is clear: a dog goes round a
  // fence or a mailbox, not through it, and never takes a step into anything solid (unless it is a long way behind)
  const D=p.D; let ex=0, ez=0;
  for(const [a, r] of [[0.6, 1.4], [-0.6, 1.4], [Math.PI, 0.9]]){ ex=p.x+Math.sin(p.yawS+a)*r; ez=p.z+Math.cos(p.yawS+a)*r; if(!_hitAt(ex, ez, p.y, 0.3, null)) break; }
  const dx=ex-p.dx, dz=ez-p.dz, d=Math.hypot(dx,dz);
  if(d>0.05){ const s=Math.min(d, Math.max(0.6, d*2.2)*dt), nx=p.dx+dx/d*s, nz=p.dz+dz/d*s;
    if(d>4 || !_hitAt(nx, nz, p.y, 0.25, null)){ p.dx=nx; p.dz=nz; }
    D.g.rotation.y=Math.atan2(dx,dz); }
  const a=CROWD.t*9;
  dogStand(D, p.dx, p.dz, D.g.rotation.y, moving ? Math.abs(Math.sin(a))*0.5 : 0);          // (on a walk or a pad where there is one, its paws each on its own, round 67)
  D.legs.forEach((b,k)=>{ D.B[b].rotation.x=moving ? Math.sin(a+(k===0||k===3 ? 0 : Math.PI))*0.5 : 0; });
  D.B[D.tail].rotation.z=Math.sin(CROWD.t*(moving?10:4))*0.4; }
function updateCrowd(dt, now, dark){
  CROWD.t+=dt; const c=camera.position;
  for(const G of CROWD.groups){
    const d=Math.hypot(c.x-G.cx, c.z-G.cz), show=d<G.r;
    // (zombie mode, 14b's LIVING_AWAY: the whole group put away as if out of reach, its props and their colliders with
    //  it (onShow), and nothing it does goes on; it comes back as any group does when you come in reach of it)
    if(LIVING_AWAY){ if(G.shown){ G.shown=false; for(const p of G.people){ p.P.g.visible=false; if(p.D) p.D.g.visible=false; if(p.onShow) p.onShow(p, false); } } continue; }
    if(show!==G.shown){ G.shown=show; for(const p of G.people){ p.P.g.visible=show && (!p.dayOnly || dark<0.6) && (!p.when || p.when(p)); if(p.D) p.D.g.visible=p.P.g.visible; if(p.onShow) p.onShow(p, p.P.g.visible); } }
    if(!show) continue;
    for(const p of G.people){
      // the yards empty after dark: those who are only out by day go in
      const out=(!p.dayOnly || dark<0.6) && (!p.when || p.when(p)); if(p.P.g.visible!==out){ p.P.g.visible=out; if(p.D) p.D.g.visible=out; if(p.onShow) p.onShow(p, out); }
      if(!out) continue;
      p.t+=dt; let moving=false;
      if(p.path && !(p.yield && p.yield(p))) moving=_crowdWalk(p, dt, G); else if(p.v) p.v=Math.max(0, p.v-dt*2.6);          // (yield: something that drives stops for you)
      if(d<70 || CROWD.poseAll || (CROWD.t*7+p.P.seed)%1<0.34){   // (past seventy metres, a third of the frames; a checker sets poseAll)
        p.P.g.position.set(p.x, p.y, p.z); p.P.g.rotation.y=p.path ? p.yawS : (p.yaw||0);
        _crowdPose(p, now, moving);
        // (sway: they turn to look about from the waist, their feet and their chair staying where they are)
        if(p.sway && !p.path){ const s=Math.sin(p.t*0.3+p.P.seed)*p.sway; p.P.B[p.P.j.spine].rotation.y+=s*0.45; p.P.B[p.P.j.head].rotation.y+=s*0.55; }
        if(p.heldG && _HELD_UP[p.held]) levelHeld(p.heldG, p.P, DRINK_TIP*p.sip);    // (a drink stands up in the hand, 14b)
        else if(p.held==="rod") levelHeld(p.heldG, p.P, 0.86-(p.jig||0));             // (the rod out and up over the water)
        else if(p.held==="fork") _eatFork(p);
        if(p.D) _crowdDog(p, dt, moving); }
      if(p.tick) p.tick(p, dt, moving); } }
}
// a thing to carry about or ride, built of boxes and cylinders as one vertex-coloured mesh: a mower, a chair, a tractor
function crowdProp(build){
  const ME=[], ent=(geo,x,y,z,c,rx,ry,rz)=>ME.push({geo:geo, matrix:new T.Matrix4().compose(V3(x,y,z),
    new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0,"YXZ")), V3(1,1,1)), color:new T.Color(c)});
  build(ent, (w,h,d,x,y,z,c,rx,ry)=>ent(boxGeo(w,h,d),x,y,z,c,rx,ry), (r,h,x,y,z,c,seg,rx,ry,rz)=>ent(new T.CylinderGeometry(r,r,h,seg||12),x,y,z,c,rx,ry,rz));
  const m=new T.Mesh(mergeEntries(ME), new T.MeshStandardMaterial({vertexColors:true, roughness:0.55, metalness:0.2})); m.castShadow=true; return m; }
// a path's corners rounded off at radius R (less where a leg is short), so that whatever drives it turns and does
// not pivot; a point straight on between its neighbours is kept as it is, its pause with it
function crowdRound(pts, R, closed){
  const out=[], n=pts.length;
  for(let i=0;i<n;i++){ const p=pts[i];
    if(!closed && (i===0 || i===n-1)){ out.push(p); continue; }
    const a=pts[(i-1+n)%n], b=pts[(i+1)%n], ax=p[0]-a[0], az=p[1]-a[1], la=Math.hypot(ax,az), bx=b[0]-p[0], bz=b[1]-p[1], lb=Math.hypot(bx,bz);
    if(Math.abs(ax*bz-az*bx)<1e-6*la*lb){ out.push(p); continue; }
    const r=Math.min(R, la/2, lb/2), s0=[p[0]-ax/la*r, p[1]-az/la*r], e=[p[0]+bx/lb*r, p[1]+bz/lb*r];
    for(let k=0;k<=8;k++){ const t=k/8, u=1-t; out.push([u*u*s0[0]+2*u*t*p[0]+t*t*e[0], u*u*s0[1]+2*u*t*p[1]+t*t*e[1]]); } }
  return out; }

/* ---- Lake Street, a fine day ------------------------------------------------- */
(function lakeStreetFolk(){
  if(!LAKESIDE.houses || !LAKESIDE.houses.length) return;
  const Y=EDIN.y, Z=EDIN.z, HW=EDIN.hw, SH=EAST.shore, WY=EAST.wy, H=LAKESIDE.houses;
  const W=crowdGroup("Lake Street west", 1150, -1200, 150), Ea=crowdGroup("Lake Street east", 1380, -1200, 150), PK=crowdGroup("the park", 1300, -1260, 140);
  const look=(o)=>Object.assign({h:1.0, skin:SKINS[1], hair:HAIRS[1], shirt:"#4a6a8a", pants:"#3b4a66", shoes:"#f2f0ea"}, o);
  const ME=[], ent=(geo,x,y,z,c)=>ME.push({geo:geo, matrix:new T.Matrix4().makeTranslation(x,y,z), color:new T.Color(c)});
  const propMesh=(build)=>{ ME.length=0; build(); const m=new T.Mesh(mergeEntries(ME), new T.MeshStandardMaterial({vertexColors:true, roughness:0.55, metalness:0.2})); m.castShadow=true; return m; };
  // Walt, by the lawn darts' yellow ring with the darts' crate, waiting on a game (18r)
  if(LAKESIDE.darts){ const A=LAKESIDE.darts.A;
    LAKESIDE.darts.opp=crowdAdd(PK, {look:look({h:0.98, skin:SKINS[0], hair:HAIRS[5], shirt:"#8a3a2a", pants:"#6a6252", cap:"#2a4a3a", long:true}),
      x:A.x-1.4, z:A.z+1.3, yaw:Math.PI/2, mode:"stand", job:"toss"}); LAKESIDE.darts.opp.cornSwing=0.5; }
  // the man mowing his front lawn (No. 2 across the street's, the two-storey), up and back in stripes
  { const h=H[7], x0=h.x0+0.8, x1=h.x1-0.8, zs=[]; for(let z=Z+HW+2.0; z<h.zf-1.0; z+=0.9) zs.push(z);
    const path=[]; zs.forEach((z,k)=>{ path.push(k%2 ? [x1, z] : [x0, z]); path.push(k%2 ? [x0, z] : [x1, z]); });
    const mower=propMesh(()=>{ ent(new T.BoxGeometry(0.52, 0.26, 0.62), 0, 0.22, 0.75, "#c42a1a"); ent(new T.BoxGeometry(0.30, 0.20, 0.30), 0, 0.42, 0.72, "#2a2a2c");
      for(const [dx,dz] of [[-0.26,0.50],[0.26,0.50],[-0.26,1.00],[0.26,1.00]]) ent(new T.CylinderGeometry(0.09, 0.09, 0.05, 12).rotateZ(Math.PI/2), dx, 0.09, dz, "#1a1a1a");
      ent(new T.CylinderGeometry(0.015, 0.015, 1.0, 6).rotateX(-0.95), 0, 0.68, 0.25, "#8a8d90"); ent(new T.CylinderGeometry(0.015, 0.015, 0.5, 6).rotateZ(Math.PI/2), 0, 0.98, -0.06, "#2a2a2c"); });
    crowdAdd(W, {look:look({skin:SKINS[0], shirt:"#d8d4c8", pants:"#5c5a52", cap:"#2f5a35", shorts:true}), mode:"walk", job:"mow", path:path, loop:true, speed:0.85, prop:mower, dayOnly:true}); }
  // watering the beds in front of the bungalow across the way; and weeding in front of No. 3's
  // (a house's yard is on the side of its front face, h.f, toward the street; facing it is facing back the other way)
  const yard=(h, along, out)=>({x:h.x+along, z:h.zf+h.f*out, yaw:h.f>0 ? Math.PI : 0});
  crowdAdd(W, Object.assign({look:look({female:true, h:0.96, skin:SKINS[2], hair:HAIRS[0], shirt:"#c86a8a", pants:"#2c3446"}), mode:"stand", job:"water", held:"can_w", dayOnly:true}, yard(H[6], -1.5, 1.3)));      // (clear of the rocking chair on the porch)
  crowdAdd(W, Object.assign({look:look({female:true, h:0.97, skin:SKINS[0], hair:HAIRS[3], shirt:"#8aa86a", pants:"#5c5a52", cap:"#c8b890"}), mode:"stand", job:"kneel", dayOnly:true}, yard(H[2], 3.2, 0.9)));
  // two neighbours over the line between the first two houses' front yards
  { const x=(H[0].x1+H[1].x0)/2, z=Z-HW-7.0;
    crowdAdd(W, {look:look({skin:SKINS[3], hair:HAIRS[5], shirt:"#2f5f8f", pants:"#b9a27a", long:true}), x:x-0.62, z:z, yaw:Math.PI/2, mode:"stand", job:"talk", held:"cup", dayOnly:true});
    crowdAdd(W, {look:look({female:true, h:0.95, skin:SKINS[1], hair:HAIRS[2], shirt:"#e8e4d8", pants:"#3b4a66"}), x:x+0.62, z:z+0.15, yaw:-Math.PI/2, mode:"stand", job:"talk", dayOnly:true}); }
  // washing his car in the drive of the ranch down from the park (its car, 14n, is in the drive by the house)
  { const cx=1267.0, cz=Z+HW+8.5;                                 // (14n's: the ranch's car in its drive, nose to the house)
    crowdAdd(Ea, {look:look({skin:SKINS[1], hair:HAIRS[4], shirt:"#b33a3a", pants:"#3b4a66", shorts:true}), x:cx+1.4, z:cz+0.4, yaw:-Math.PI/2, mode:"stand", job:"wash", held:"sponge", dayOnly:true});
    const bucket=propMesh(()=>{ ent(new T.CylinderGeometry(0.16, 0.13, 0.30, 14), 0, 0.15, 0, "#e6c21c"); }); bucket.position.set(cx+1.9, Y, cz+1.6); scene.add(bucket); }
  // the mail: from the cape at the end down its walk to the box and back
  { const h=H[4]; crowdAdd(Ea, {look:look({skin:SKINS[2], hair:HAIRS[4], shirt:"#6d7277", pants:"#24272c", long:true}), mode:"walk", path:[[h.x, h.zf+1.2, undefined, 6],[h.x+5.6, Z-HW-1.6, undefined, 4]], speed:1.0, dayOnly:true}); }
  // a jogger along the street's north side, and a woman walking her dog along the south, the other way
  crowdAdd(W, {look:look({h:1.03, skin:SKINS[4], hair:HAIRS[0], shirt:"#e6531c", pants:"#1d1f22", shorts:true, shoes:"#f2f0ea"}), mode:"walk", run:true, path:[[1070, Z-HW-0.9],[1462, Z-HW-0.9]], speed:2.9});
  crowdAdd(Ea, {look:look({female:true, h:0.96, skin:SKINS[0], hair:HAIRS[3], shirt:"#3d6e44", pants:"#2c3446", long:true}), mode:"walk", path:[[1440, Z+HW+0.9],[1080, Z+HW+0.9]], speed:1.15, dog:"#c8a060"});
  // a man in a lawn chair at the side of the ranch, a radio on the grass by him
  { const h=H[3], x=h.x1+2.0, z=h.zf+2.5;
    const chair=propMesh(()=>{ ent(new T.BoxGeometry(0.56, 0.04, 0.50), 0, 0.40, 0, "#3a7a5a"); ent(new T.BoxGeometry(0.56, 0.60, 0.04), 0, 0.70, -0.26, "#3a7a5a");
      for(const dx of [-0.27, 0.27]) for(const dz of [-0.22, 0.22]) ent(new T.CylinderGeometry(0.012, 0.012, 0.40, 5), dx, 0.20, dz, "#b8bcc0");
      ent(new T.BoxGeometry(0.28, 0.16, 0.10), 0.62, 0.08, 0.10, "#2a2a2c"); });
    crowdAdd(W, {look:look({skin:SKINS[1], hair:HAIRS[4], beard:"#8d8a86", shirt:"#e8e4d8", pants:"#6f7b86", cap:"#1f3b6e", belly:true}), x:x, z:z, yaw:Math.PI*0.85, mode:"sit", held:"can", drink:true, prop:chair, dayOnly:true, sway:0.3}); }
  // the park: an old couple along the shore path, a man on a bench with the paper, a fisherman off dock B,
  // a kid round the slide and his mother watching
  { const SPZ=SH+5.5;
    crowdAdd(PK, {look:look({h:0.98, skin:SKINS[0], hair:HAIRS[4], shirt:"#8a7a6a", pants:"#5c5a52", long:true}), mode:"walk", path:[[1246, SPZ+0.35],[1366, SPZ+0.35]], speed:0.8});
    crowdAdd(PK, {look:look({female:true, h:0.92, skin:SKINS[0], hair:HAIRS[4], shirt:"#9a6a8a", pants:"#6f7b86", long:true}), mode:"walk", path:[[1246, SPZ-0.35],[1366, SPZ-0.35]], speed:0.8});
    crowdAdd(PK, {look:look({skin:SKINS[3], hair:HAIRS[5], shirt:"#5d6a73", pants:"#24272c", long:true}), x:1276, z:SPZ-1.9+0.02, y:Terrain.groundAt(1276, SPZ-1.9), yaw:Math.PI, mode:"sit", sitY:0.515, held:"paper", heldL:true});
    /* the fisherman at the end of dock B: his rod out over the water, the line from its tip down to a bobber riding the
       ripples a few metres out. Every half minute or so something has a go at the bait: the bobber dips, dips again,
       goes under, and he strikes, the rod tip up; then he settles again. His bucket, his tackle box and a cooler by him. */
    { const fx=1341.2, fz=SH-16.7, DY=WY+0.55;
      const lineM=new T.Mesh(new T.CylinderGeometry(0.0022, 0.0022, 1, 4), new T.MeshBasicMaterial({color:0xd8d8cc, transparent:true, opacity:0.75}));
      const bob=crowdProp((ent, B, C)=>{ ent(new T.SphereGeometry(0.035, 12, 8, 0, Math.PI*2, 0, Math.PI/2), 0, 0, 0, "#d8261c");
        ent(new T.SphereGeometry(0.035, 12, 8, 0, Math.PI*2, Math.PI/2, Math.PI/2), 0, 0, 0, "#f4f2ec"); C(0.004, 0.05, 0, 0.055, 0, "#1d1d1e", 6); });
      const bx=fx-0.5, bz=fz-7.2, _tw=new T.Vector3();
      lineM.frustumCulled=false; lineM.position.set(bx, WY, bz); bob.position.set(bx, WY, bz); scene.add(lineM); scene.add(bob);
      crowdAdd(PK, {look:look({skin:SKINS[1], hair:HAIRS[2], shirt:"#7a8a5a", pants:"#5c5a52", long:true, cap:"#7a6a3a", beard:"#6b4a2b"}), x:fx, z:fz, y:DY, yaw:Math.PI, mode:"stand", job:"fish", held:"rod",
        onShow:(p, on)=>{ lineM.visible=bob.visible=on; },
        tick:(p, dt)=>{
          // the bite: two dips, under, the strike, and back (on its own clock, every 34 s)
          const c=(p.t/34+0.37)%1, dip=Math.max(0, Math.sin((c-0.70)*Math.PI*80))*(c>0.70 && c<0.75 ? 1 : 0)*0.035+smoothstep(0.76, 0.78, c)*(1-smoothstep(0.80, 0.83, c))*0.09;
          p.jig=0.42*smoothstep(0.79, 0.805, c)*(1-smoothstep(0.86, 0.95, c));
          const by=WY+0.012+Math.sin(p.t*1.9)*0.012+Math.sin(p.t*0.7+1)*0.008-dip, drift=Math.sin(p.t*0.11)*0.35;
          bob.position.set(bx+drift, by, bz-p.jig*1.2); bob.rotation.z=Math.sin(p.t*1.3)*0.12;
          if(dip>0.06 && Math.random()<dt*6) LAKESIDE.wakeDrop(bob.position.x, bob.position.z, 0.25);
          // the line: from the rod's tip to the bobber
          p.heldG.tip.getWorldPosition(_tw); const dx=bob.position.x-_tw.x, dy=bob.position.y+0.03-_tw.y, dz=bob.position.z-_tw.z, L=Math.hypot(dx, dy, dz);
          lineM.position.set(_tw.x+dx/2, _tw.y+dy/2, _tw.z+dz/2); lineM.scale.set(1, L, 1);
          lineM.quaternion.setFromUnitVectors(_UPV, _tw.set(dx/L, dy/L, dz/L)); } });
      // the bucket, the tackle box, the cooler, along the dock's edge by him
      const kit=crowdProp((ent, B, C)=>{
        ent(new T.CylinderGeometry(0.15, 0.12, 0.32, 14), 0.95, 0.165, 0.25, "#f2f0ea"); ent(new T.TorusGeometry(0.14, 0.006, 4, 16, Math.PI), 0.95, 0.33, 0.25, "#8a8d90", 0, 0.4);
        B(0.40, 0.18, 0.22, -1.05, 0.095, 0.35, "#2e6a3a"); B(0.41, 0.04, 0.23, -1.05, 0.205, 0.35, "#245a30"); B(0.16, 0.03, 0.03, -1.05, 0.24, 0.35, "#1d1d1e");
        for(const sd of [-1,1]) B(0.012, 0.02, 0.02, -1.05+sd*0.08, 0.225, 0.35, "#1d1d1e");
        B(0.50, 0.32, 0.32, -1.55, 0.165, 0.62, "#2a5a9a"); B(0.51, 0.06, 0.33, -1.55, 0.35, 0.62, "#f2f0ea"); B(0.18, 0.025, 0.04, -1.55, 0.395, 0.62, "#c8ccd0"); });
      kit.position.set(fx, DY+0.01, fz); scene.add(kit);
      addCol(fx+0.78, fx+1.12, fz+0.08, fz+0.42, DY-0.5, DY+0.34); addCol(fx-1.82, fx-0.83, fz+0.22, fz+0.80, DY-0.5, DY+0.4); }
    const sx=1348+3.2, sz=Z-HW-27, kid={h:0.62, skin:SKINS[2], hair:HAIRS[0], shirt:"#e6c21c", pants:"#2b3d63", shorts:true, shoes:"#c42a1a"};
    crowdAdd(PK, {look:look(kid), mode:"walk", run:true, loop:true, path:[[sx-1.0, sz-1.2],[sx+1.2, sz-1.0],[sx+1.2, sz+3.8],[sx-1.2, sz+3.8, undefined, 1.5],[sx-1.4, sz+0.4]], speed:1.9, dayOnly:true});
    crowdAdd(PK, {look:look({female:true, h:0.96, skin:SKINS[2], hair:HAIRS[0], shirt:"#2f5f8f", pants:"#3b4a66"}), x:sx-4.0, z:sz+5.5, yaw:Math.PI*0.75, mode:"stand", job:"watch", dayOnly:true}); }
})();

/* ---- Edinboro, at the exit ----------------------------------------------------
   At the fuel stop a man filling up at the pumps, a woman back out to her
   pickup with a coffee, another on his phone out front; at the Weir place
   Mrs Weir hanging out the wash. Out in the hay
   field north of the road a tractor and a round baler go up and down the
   windrows, stopping every so often to open the gate and drop a bale. */
(function edinboroFolk(){
  const E=EDIN, Y=E.y, Z=E.z;
  const look=(o)=>Object.assign({h:1.0, skin:SKINS[1], hair:HAIRS[1], shirt:"#4a6a8a", pants:"#3b4a66", shoes:"#2a2622"}, o);
  // the fuel stop: the car at the pumps (14k's), the man with the nozzle in its filler and the hose back to the pump
  { const G=crowdGroup("the fuel stop", -20, Z-35, 170);
    crowdAdd(G, {look:look({skin:SKINS[2], hair:HAIRS[5], shirt:"#6a7a4a", pants:"#3b4a66", cap:"#8a2418", long:true, beard:"#5a4a3a"}), x:-27.4, z:Z-28.45, yaw:Math.PI, mode:"stand", job:"pump", held:"nozzle"});
    const hose=new T.CatmullRomCurve3([V3(-27.78, Y+1.16, Z-26.80), V3(-27.70, Y+0.55, Z-27.30), V3(-27.45, Y+0.62, Z-28.20), V3(-27.22, Y+1.00, Z-28.95)]);
    const hm=new T.Mesh(new T.TubeGeometry(hose, 16, 0.016, 6, false), new T.MeshStandardMaterial({color:0x141414, roughness:0.6})); hm.castShadow=true; scene.add(hm);
    crowdAdd(G, {look:look({female:true, h:0.95, skin:SKINS[0], hair:HAIRS[3], shirt:"#c8a2b8", pants:"#2c3446", long:true}), mode:"walk", held:"cup",
                 path:[[-26.0, Z-48.5, undefined, 6],[-11.6, Z-48.2],[-8.4, Z-56.6, undefined, 12]], speed:1.05});
    crowdAdd(G, {look:look({skin:SKINS[3], hair:HAIRS[4], shirt:"#2a2a2c", pants:"#5c5a52", cap:"#1f3b6e"}), x:-17.6, z:Z-48.7, yaw:0.25, mode:"phone", sway:0.4}); }
  // the wash: at the clothesline behind the farmhouse (14k's), her basket at her feet
  { const G=crowdGroup("the Weir place", 140, Z+50, 170);
    crowdAdd(G, {look:look({female:true, h:0.95, skin:SKINS[0], hair:HAIRS[4], shirt:"#7a9ac8", pants:"#5c5a52", long:true}), x:124.8, z:Z+53.05, yaw:Math.PI, mode:"stand", job:"hang", held:"shirt", dayOnly:true});
    const basket=crowdProp((ent, B, C)=>{ B(0.56, 0.26, 0.40, 0, 0.13, 0, "#c8b08a"); B(0.50, 0.04, 0.34, 0, 0.27, 0, "#f2f0ea"); B(0.20, 0.06, 0.30, 0.08, 0.30, 0.02, "#3a5a8a"); });
    basket.position.set(125.65, Y+0.002, Z+53.45); basket.rotation.y=0.3; scene.add(basket); }

  /* the hay field (EDIN.fields[2]): its windrows run east and west, 5.5 m apart (08b's texture, from the field's south
     edge); the baler takes those clear of the bales already lying in the field, turning on the headlands */
  { const F=E.fields[2], G=crowdGroup("the hay field", (F.x0+F.x1)/2, (F.z0+F.z1)/2, 340), XA=F.x0+8, XB=F.x1-8;
    const rows=[];
    for(let n=1; n<40 && rows.length<14; n++){ const zr=F.z1-2.75-5.5*n; if(zr<F.z0+6) break;
      if(!COL.some(c=>c.x1>XA-6 && c.x0<XB+6 && c.z1>zr-1.9 && c.z0<zr+1.9 && c.y1>Y && c.y0<Y+2)) rows.push(zr); }
    if(rows.length%2) rows.pop();
    const pts=[];
    rows.forEach((zr,i)=>{ const e=i%2 ? -1 : 1, a=e>0 ? XA : XB, b=e>0 ? XB : XA;
      pts.push([a, zr], [a+e*(XB-XA)*0.36, zr, undefined, 7], [a+e*(XB-XA)*0.72, zr, undefined, 7], [b, zr]); });
    pts.push([XA-4, rows[rows.length-1]], [XA-4, rows[0]]);
    const path=crowdRound(pts, 2.75, true);
    // the tractor, its seat over the origin (the driver sits there) and its nose to +z; red, its wheels cream
    const RED="#a8261c", DK="#1d1d1e", CRM="#e8e2d0", GRN="#2f6a2a", YEL="#f2c418";
    const tractor=crowdProp((ent, B, C)=>{
      for(const sd of [-1,1]){ C(0.80, 0.42, sd*0.88, 0.80, 0.15, DK, 22, 0, 0, Math.PI/2); C(0.46, 0.44, sd*0.88, 0.80, 0.15, CRM, 16, 0, 0, Math.PI/2); C(0.12, 0.48, sd*0.88, 0.80, 0.15, "#3a3a3c", 8, 0, 0, Math.PI/2);
        B(0.52, 0.06, 1.25, sd*0.88, 1.66, 0.15, RED); B(0.04, 0.52, 1.25, sd*0.60, 1.38, 0.15, RED);
        C(0.40, 0.24, sd*0.66, 0.40, 2.25, DK, 18, 0, 0, Math.PI/2); C(0.22, 0.26, sd*0.66, 0.40, 2.25, CRM, 12, 0, 0, Math.PI/2);
        C(0.07, 0.06, sd*0.28, 1.45, 2.66, "#f4f2ec", 10, Math.PI/2); B(0.06, 0.06, 0.70, sd*0.40, 0.60, -0.60, DK); }
      C(0.11, 1.50, 0, 0.80, 0.15, DK, 10, 0, 0, Math.PI/2);
      B(0.76, 0.56, 1.10, 0, 0.67, 0.10, RED); B(1.16, 0.05, 1.00, 0, 0.955, -0.05, DK); B(0.12, 0.36, 0.12, 0, 1.14, 0.0, DK);
      B(0.46, 0.10, 0.42, 0, 1.33, 0.0, DK); B(0.46, 0.40, 0.08, 0, 1.58, -0.25, DK);
      B(0.62, 0.45, 1.80, 0, 0.62, 1.60, "#3a3a3c"); B(0.80, 0.78, 2.10, 0, 1.22, 1.55, RED); C(0.40, 2.10, 0, 1.58, 1.55, RED, 14, Math.PI/2);
      B(0.81, 0.06, 2.00, 0, 1.45, 1.55, CRM); B(0.74, 0.70, 0.04, 0, 1.20, 2.62, "#c8c4b8"); B(1.36, 0.12, 0.16, 0, 0.42, 2.25, DK);
      C(0.025, 0.65, 0, 1.535, 0.60, DK, 6, -0.484); ent(new T.TorusGeometry(0.19, 0.018, 6, 18), 0, 1.84, 0.44, DK, -1.086);
      for(const sd of [-1,1]) B(0.08, 1.50, 0.08, sd*0.62, 1.85, -0.42, DK);
      B(1.32, 0.08, 0.08, 0, 2.60, -0.42, DK); B(1.50, 0.05, 1.50, 0, 2.66, 0.20, CRM); C(0.06, 0.10, 0.60, 2.74, -0.40, "#f2a018", 10);
      C(0.05, 1.05, 0.32, 2.05, 2.25, DK, 8); C(0.06, 0.60, -0.30, 1.90, 2.20, DK, 8);
      B(0.12, 0.10, 1.00, 0, 0.52, -0.75, DK);
      // the baler behind, on its tongue: the pickup low at the front, the chamber, the gate (its own, below)
      B(0.14, 0.14, 1.16, 0, 0.71, -1.80, GRN, 0.332);
      B(2.30, 1.85, 1.05, 0, 1.30, -2.85, GRN); B(2.31, 0.10, 1.00, 0, 1.95, -2.85, YEL); B(2.10, 0.30, 0.55, 0, 0.32, -2.10, "#3a3a3c");
      for(let k=0;k<9;k++) B(0.02, 0.16, 0.10, -0.96+k*0.24, 0.16, -1.86, YEL);
      for(const sd of [-1,1]){ C(0.42, 0.30, sd*1.30, 0.42, -3.00, DK, 16, 0, 0, Math.PI/2); C(0.24, 0.32, sd*1.30, 0.42, -3.00, YEL, 10, 0, 0, Math.PI/2); } });
    const gate=new T.Group(); gate.position.set(0, 2.225, -3.375); tractor.add(gate);
    gate.add(crowdProp((ent, B, C)=>{ B(2.30, 1.85, 0.30, 0, -0.925, -0.15, GRN);
      ent(new T.CylinderGeometry(0.925, 0.925, 2.30, 18, 1, false, Math.PI/2, Math.PI), 0, -0.925, -0.30, GRN, 0, 0, Math.PI/2);
      B(2.31, 0.10, 0.28, 0, -0.30, -0.15, YEL);
      ent(new T.CircleGeometry(0.20, 3, Math.PI/2), 0, -0.925, -1.236, "#f26a1a", 0, Math.PI, 0); }));
    // the bales it drops: a few kept, the oldest taken up for the next; each solid where it lies
    const endTex=signTex(128, 128, (c,W,H)=>{ c.fillStyle="#b29a5a"; c.fillRect(0,0,W,H);
      c.strokeStyle="#8a7442"; c.lineWidth=3; for(let r=4;r<62;r+=5){ c.beginPath(); c.arc(W/2,H/2,r,0,7); c.stroke(); } });
    const sideM=new T.MeshStandardMaterial({color:0xb9a463, roughness:0.95}), endM=new T.MeshStandardMaterial({map:endTex, roughness:0.95});
    const BR=0.78, BL=1.25, side=new T.CylinderGeometry(BR, BR, BL, 18, 1, true), cap=new T.CircleGeometry(BR-0.004, 18);
    const bales=[];
    for(let k=0;k<16;k++){ const g=new T.Group(); g.add(new T.Mesh(side, sideM));
      for(const e of [-1,1]){ const m=new T.Mesh(cap, endM); m.position.y=e*BL/2; m.rotation.x=-e*Math.PI/2; g.add(m); }
      g.children.forEach(m=>{ m.castShadow=true; }); g.visible=false; scene.add(g);
      const col={x0:0, x1:0, z0:0, z1:0, y0:Y-0.3, y1:-9999}; COL_DYN.push(col); bales.push({g:g, col:col}); }
    let nb=0;
    const rig=addColOB(0, 0, 0, 1.40, 3.65, Y-0.3, Y+2.8, COL_DYN);
    const placeRig=(p)=>{ const s=Math.sin(p.yawS), c=Math.cos(p.yawS), cx=p.x-s*0.73, cz=p.z-c*0.73, o=_ob(cx, cz, p.yawS, 1.40, 3.65);
      rig.ob=o; rig.x0=cx-o.ex; rig.x1=cx+o.ex; rig.z0=cz-o.ez; rig.z1=cz+o.ez; };
    let smokeT=0;
    crowdAdd(G, {look:look({skin:SKINS[1], hair:HAIRS[4], shirt:"#8a3a2a", pants:"#3b4a66", cap:"#2f5a35", long:true, belly:true}), mode:"sit", job:"drive", sitY:1.40,
      path:path, loop:true, speed:2.8, prop:tractor, dayOnly:true, yAt:()=>Y+0.005,
      // he stops for anybody who walks up to the rig, and goes on when they have stepped back
      yield:(p)=>{ const s=Math.sin(p.yawS), c=Math.cos(p.yawS); return Math.hypot(player.pos.x-(p.x-s*0.73), player.pos.z-(p.z-c*0.73))<7.0; },
      onShow:(p, on)=>{ rig.y1=on ? Y+2.8 : -9999; },
      tick:(p, dt, moving)=>{
        placeRig(p); const s=Math.sin(p.yawS), c=Math.cos(p.yawS);
        // stopped on the row, the gate up and a bale rolled out the back
        const e=p.wait>0 ? 7-p.wait : 99;
        gate.rotation.x=1.25*smoothstep(0.5, 1.8, e)*(1-smoothstep(3.6, 5.0, e));
        if(e<99 && e>=2.0 && !p.bale){ p.bale=bales[nb%bales.length]; nb++; p.bale.g.visible=true; p.bale.col.y1=-9999; }
        if(p.bale){ const u=smoothstep(2.0, 3.0, e), lz=-3.35-1.40*u, ly=lerp(1.30, BR, u)+0.03*Math.sin(Math.PI*u);
          p.bale.g.position.set(p.x+s*lz, Y+ly, p.z+c*lz); p.bale.g.rotation.set(0, p.yawS, Math.PI/2);
          if(e>=3.0 || e>=99){ const ax=Math.abs(c)*BL/2+Math.abs(s)*BR, az=Math.abs(s)*BL/2+Math.abs(c)*BR, bx=p.bale.g.position.x, bz=p.bale.g.position.z;
            Object.assign(p.bale.col, {x0:bx-ax, x1:bx+ax, z0:bz-az, z1:bz+az, y1:Y+2*BR}); p.bale=null; } }
        // the stack's smoke, harder pulling away
        smokeT-=dt;
        if(smokeT<=0 && Math.hypot(camera.position.x-p.x, camera.position.z-p.z)<140){ smokeT=moving ? 0.12 : 0.35;
          const x=p.x+c*0.32+s*2.25, z=p.z-s*0.32+c*2.25;
          PUFFS.emit(x, Y+2.62, z, (Math.random()-0.5)*0.1, 0.55+Math.random()*0.2, (Math.random()-0.5)*0.1, 0.10, 0.8, 2.0, moving ? 0.22 : 0.12, 0.32, 0); } } }); }
})();
// (people built before the crowd was: the velvet room's, 12f)
if(typeof VELVET!=="undefined" && VELVET.people) VELVET.people();
// (and the fireworks store's staff, 14m)
if(typeof FIREWORKS!=="undefined" && FIREWORKS.people) FIREWORKS.people();
