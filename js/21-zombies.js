"use strict";
/* REST AREA · 21-zombies.js
   zombie mode: the dead walking the whole map, and you with a gun
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   21 · ZOMBIE MODE
   A mode of its own: the start card's second button, or Z at any time (Z
   again leaves it). The world empties of the living: nobody in it but the
   dead, no traffic on the road, the birds and the dogs gone quiet. The sky
   comes down grey and the fog in close, green-grey by day and all but black
   by night, and the colour goes out of everything (a filter on the canvas,
   the gloom in 19's light by atmos, the "dread" weather held, 16b). It
   starts late in the afternoon, and the night comes on as it goes.
   THE DEAD are the townsfolk (14q's looks), green and bloodied, built on
   14b's people (buildPerson's mat, eyes and extra). They shamble with their
   arms up after you, heads lolling, some dragging a leg or an arm; they
   wander till they see you or hear a shot, then come; in reach they claw.
   Runners come later, and brutes. They come from where you have been (the
   trail of your steps, so they follow you down a stair and through the door
   you used) or out of the woods round you, never in front of your eyes. The
   longer you last the more there are and the faster they come: THREAT goes
   up a level every seventy-five seconds.
   THE GUNS: a pistol to start; a pump shotgun, a carbine and a hunting rifle
   to find. A shot is a ray along the view (with the gun's spread), stopped
   by the colliders and the ground; a head shot is worth three, and the rifle
   goes through three of them. The gun is drawn over the view in its own
   scene with its own light (19 hands it the frame): it bobs, sways, kicks,
   is racked, reloaded, lowered to change, and shoved with (V). The flash
   lights the world through 16's lamp pool (FLASH, a lamp at the gun).
   PICKUPS turn on the spot over a glow and are taken by walking into them:
   ammunition by calibre, first aid, the guns themselves. Caches at places
   you know (CACHES) come back a while after you take them; more turns up
   round you as you go; the dead drop some.
   BLOOD: a spray of drops and a mist on every hit, a pool where they fall
   (soft decals on the ground); a head shot takes the head. You take damage
   too: the edges of the screen go red, from the side it came; at nothing you
   are down. ENTER to go again, Z to leave.
   THE LAUNCHER and THE CODES: a rocket launcher to find (ROCKETS, blast);
   / for a code box, NINELIVES endless health, BOTTOMLESS endless ammo, ARSENAL every weapon.
   THE CROSSBOW (7) and THE SAW (8): bolts that fly, drop, go through one
   into the next and stand where they stop (walk over one to have it back),
   and quiet; a chainsaw that cuts what is in front of you while you hold it,
   on its own mix (GAS), and loud.
   Keys in the mode: click to fire (hold it for the carbine); X brings the
   sights up and X again lowers them (or hold the right button); + and -
   zoom in and out, and + brings the sights up if they are down; the wheel
   zooms (up brings the sights up and closes in, down opens out and at the
   widest lowers them); 1-8, or [ and ] in turn, for the guns, R to reload,
   V to shove.
   ---------------------------------------------------------------------- */
const ZOMBIE=(function(){
  const Z={on:false, dead:false, hp:100, t:0, kills:0, level:1, fade:0, freeze:false, ts:1, score:0};
  const MAXZ=48, MAXBUILT=60;
  const GUNS=[
    {id:"pistol",  slot:1, name:"PISTOL",        ammo:"9MM",      mag:15, dmg:34,  head:3.0, pellets:1, spread:0.012, ads:0.004,  rate:0.16, auto:false, reload:1.35, range:150, climb:0.012, kick:1.0, snd:"pistol",
     hip:[0.13,-0.145,-0.33], adsP:[0,-0.060,-0.31]},
    {id:"shotgun", slot:2, name:"PUMP SHOTGUN",  ammo:"12 GAUGE", mag:6,  dmg:16,  head:2.0, pellets:9, glass:0.45, spread:0.065, ads:0.050,  rate:0.95, auto:false, reload:0.55, shells:true, range:60, climb:0.035, kick:2.2, snd:"shotgun",
     hip:[0.14,-0.16,-0.30], adsP:[0,-0.036,-0.30]},
    {id:"carbine", slot:3, name:"CARBINE",       ammo:"5.56",     mag:30, dmg:27,  head:2.6, pellets:1, spread:0.018, ads:0.006,  rate:0.092, auto:true, reload:2.1, range:240, climb:0.009, kick:0.8, snd:"carbine",
     hip:[0.13,-0.15,-0.28], adsP:[0,-0.058,-0.32]},
    {id:"rifle",   slot:4, name:"HUNTING RIFLE", ammo:".30-06",   mag:5,  dmg:150, head:3.0, pellets:1, glass:2, pierce:3, spread:0.004, ads:0.0005, rate:1.2, auto:false, reload:2.6, range:420, climb:0.045, kick:2.6, snd:"rifle",
     hip:[0.14,-0.16,-0.30], adsP:[0,-0.075,-0.16], zoom:0.40},
    {id:"flamer",  slot:5, name:"FLAMETHROWER",  ammo:"FUEL",     mag:100, dmg:0, head:1, pellets:0, flame:true, spread:0, ads:0, rate:0.05, auto:true, reload:2.4, range:10, climb:0, kick:0.12, snd:"flamer",
     hip:[0.16,-0.17,-0.34], adsP:[0.10,-0.15,-0.36]},
    {id:"rocket",  slot:6, name:"ROCKET LAUNCHER", ammo:"ROCKETS", mag:1,  dmg:0, head:1, pellets:0, rocket:true, spread:0.010, ads:0.002, rate:0.9, auto:false, reload:2.3, range:400, climb:0.05, kick:3.0, snd:"rocket",
     hip:[0.17,-0.12,-0.25], adsP:[0.068,-0.066,-0.17]},
    {id:"crossbow", slot:7, name:"CROSSBOW",     ammo:"BOLTS",    mag:1,  dmg:190, head:2.6, pellets:0, bolt:true, pierce:2, glass:1, spread:0.006, ads:0.0012, rate:0.4, auto:false, reload:1.45, range:200, climb:0.018, kick:0.9, snd:"crossbow",
     hip:[0.14,-0.15,-0.30], adsP:[0,-0.071,-0.27]},
    {id:"saw",     slot:8, name:"CHAINSAW",      ammo:"GAS",      mag:100, dmg:0, head:1, pellets:0, saw:true, spread:0, ads:0, rate:0.05, auto:true, reload:2.2, range:1.6, climb:0, kick:0.1, snd:"saw",
     hip:[0.2,-0.27,-0.44], adsP:[0.17,-0.25,-0.46], rot:[0.08,0.22,-0.6]},                 // (turned so you see its side and the bar runs out ahead)
  ];
  const GUN=id=>GUNS.find(g=>g.id===id);
  const AMMO_MAX={"9MM":180, "12 GAUGE":48, "5.56":240, ".30-06":30, "FUEL":400, "ROCKETS":12, "BOLTS":30, "GAS":300};
  const AMMO_BOX={"9MM":24, "12 GAUGE":8, "5.56":30, ".30-06":5, "FUEL":100, "ROCKETS":3, "BOLTS":6, "GAS":100};
  const noSights=g=>g.flame || g.saw;                                      // (the flame gun and the saw: nothing to look down)
  const BOMB_MAX=6;
  const S={have:{}, mag:{}, ammo:{}, cur:"pistol", next:null, cool:0, reloadT:0, reloading:false, switchT:0, fired:false,
           fireHeld:false, aimHeld:false, aimOn:false, ads:0, kick:0, kickR:0, bloom:0, melee:0, meleeHit:false, sprint:0, cycle:0,
           flashT:0, dmgFlash:0, dmgDir:0, dmgDirT:0, shake:0, hitT:0, hitKill:false, bobA:0, swX:0, swY:0, rl:0,
           lastYaw:0, lastPitch:0, spawnT:6, supplyT:20, levelShown:1, deadT:0, heartT:0, groanT:4, rehideT:0, trailAt:null,
           bombs:0, throwT:0, streak:0, streakT:0, splat:0, tsT:0, horde:null, crowdT:0, zoomBy:{}, zoomT:0, cheated:false};
  Z.trail=[];
  const _v1=new T.Vector3(), _v2=new T.Vector3(), _v3=new T.Vector3(), _o=new T.Vector3(), _d=new T.Vector3();
  const wrapA=a=>Math.atan2(Math.sin(a), Math.cos(a));

  /* ======================================================================
     THE WORLD'S GEOMETRY, AS A SHOT OR A ZOMBIE SEES IT
     ====================================================================== */
  // a ray and a box: the distance in, or Infinity (and a box the ray starts inside is not in the way: you, sat in a chair)
  function rayAABB(ox,oy,oz, dx,dy,dz, x0,x1,y0,y1,z0,z1, tmax){
    if(ox>x0 && ox<x1 && oy>y0 && oy<y1 && oz>z0 && oz<z1) return Infinity;
    let t0=0, t1=tmax;
    const ax=(o,d,a,b)=>{ if(Math.abs(d)<1e-9){ if(o<a || o>b){ t0=Infinity; } return; }
      let ta=(a-o)/d, tb=(b-o)/d; if(ta>tb){ const q=ta; ta=tb; tb=q; } if(ta>t0) t0=ta; if(tb<t1) t1=tb; };
    ax(ox,dx,x0,x1); if(t0>t1) return Infinity; ax(oy,dy,y0,y1); if(t0>t1) return Infinity; ax(oz,dz,z0,z1);
    return t0<=t1 ? t0 : Infinity;
  }
  function rayCol(o, d, c, tmax){
    if(c.y1<=c.y0) return Infinity;                                       // (a door's block, open)
    if(c.ob){ const O=c.ob, rx=o.x-O.cx, rz=o.z-O.cz;
      return rayAABB(rx*O.c-rz*O.s, o.y, rx*O.s+rz*O.c, d.x*O.c-d.z*O.s, d.y, d.x*O.s+d.z*O.c, -O.hx, O.hx, c.y0, c.y1, -O.hz, O.hz, tmax); }
    return rayAABB(o.x,o.y,o.z, d.x,d.y,d.z, c.x0,c.x1,c.y0,c.y1,c.z0,c.z1, tmax);
  }
  const _seen=new Set();
  // where a ray first meets something solid: the colliders (not the world's edge, which is woods, not a wall) and the
  // ground, but the ground only for a ray that starts above it (under it, in a basement, the walls are what stop it)
  function rayWorld(o, d, tmax, noGround){
    let best=tmax, what=null; _seen.clear();
    const test=c=>{ if(_seen.has(c)) return; _seen.add(c); if(c.y1>=250) return; const t=rayCol(o,d,c,best); if(t<best){ best=t; what=c; } };
    for(let t=0; t<=best+4; t+=4){ const L=colsNear(o.x+d.x*t, o.z+d.z*t); for(let i=0;i<L.length;i++) test(L[i]); }
    for(let i=0;i<COL_BIG.length;i++) test(COL_BIG[i]);
    for(let i=0;i<COL_DYN.length;i++) test(COL_DYN[i]);
    if(!noGround && o.y>groundY(o.x, o.z)-0.25){
      for(let t=0.6; t<best; t+=0.6){
        if(o.y+d.y*t<groundY(o.x+d.x*t, o.z+d.z*t)){
          let a=t-0.6, b=t; for(let k=0;k<6;k++){ const m=(a+b)/2; if(o.y+d.y*m<groundY(o.x+d.x*m, o.z+d.z*m)) b=m; else a=m; }
          best=b; what="ground"; break; } } }
    return {t:best, what:what};
  }
  function clearLine(ax,ay,az, bx,by,bz){
    _o.set(ax,ay,az); _d.set(bx-ax, by-ay, bz-az); const L=_d.length(); if(L<0.01) return true; _d.multiplyScalar(1/L);
    return rayWorld(_o, _d, L, false).t>=L-0.3;
  }
  // the world's edge between two points (the walls along the woods, y up to 300): nothing comes through those
  function segBox2(ax,az,bx,bz,c){
    let ox=ax, oz=az, dx=bx-ax, dz=bz-az, x0=c.x0, x1=c.x1, z0=c.z0, z1=c.z1;
    if(c.ob){ const O=c.ob, rx=ax-O.cx, rz=az-O.cz; ox=rx*O.c-rz*O.s; oz=rx*O.s+rz*O.c; const qx=dx*O.c-dz*O.s, qz=dx*O.s+dz*O.c; dx=qx; dz=qz; x0=-O.hx; x1=O.hx; z0=-O.hz; z1=O.hz; }
    let t0=0, t1=1;
    for(const [o,dd,a,b] of [[ox,dx,x0,x1],[oz,dz,z0,z1]]){
      if(Math.abs(dd)<1e-9){ if(o<a || o>b) return false; continue; }
      let ta=(a-o)/dd, tb=(b-o)/dd; if(ta>tb){ const q=ta; ta=tb; tb=q; } t0=Math.max(t0,ta); t1=Math.min(t1,tb); if(t0>t1) return false; }
    return true;
  }
  function edgeBetween(ax,az,bx,bz){
    const L=Math.hypot(bx-ax, bz-az), n=Math.ceil(L/4)+1; _seen.clear();
    for(let k=0;k<=n;k++){ const t=k/n, C=colsNear(lerp(ax,bx,t), lerp(az,bz,t));
      for(let i=0;i<C.length;i++){ const c=C[i]; if(c.y1<250 || _seen.has(c)) continue; _seen.add(c); if(segBox2(ax,az,bx,bz,c)) return true; } }
    for(const c of COL_BIG) if(c.y1>=250 && segBox2(ax,az,bx,bz,c)) return true;
    return false;
  }
  // in the way of a zombie: what is in the way of anyone (not the people: there are none), and the lake, which they will not wade
  function zHit(x, z, y, r){
    const lo=y+0.3, hi=y+1.7;
    const t=c=>{ if(c.y1<lo || c.y0>hi) return false; if(c.ob) return obNear(c.ob,x,z,r);
      const qx=clamp(x,c.x0,c.x1), qz=clamp(z,c.z0,c.z1), dx=x-qx, dz=z-qz; return dx*dx+dz*dz<r*r; };
    const L=colsNear(x,z); for(let i=0;i<L.length;i++) if(t(L[i])) return true;
    for(let i=0;i<COL_BIG.length;i++) if(t(COL_BIG[i])) return true;
    for(let i=0;i<COL_DYN.length;i++) if(t(COL_DYN[i])) return true;
    if(x>900 && typeof EAST!=="undefined" && Terrain.lakeSD(x,z)<0.8 && y<EAST.wy+0.6) return true;
    return false;
  }
  // somewhere to stand: the floor under (x,z) near the height given, clear of everything
  function okSpot(x, z, yh){
    const y=surfaceY(x, z, (yh===undefined ? groundY(x,z) : yh)+0.6);
    if(!isFinite(y) || zHit(x, z, y, 0.42)) return null;
    return y;
  }
  function freeSpot(x, z, yh, R){
    for(let r=0; r<=(R||4); r+=0.4) for(let k=0, n=Math.max(1, Math.round(r*10)); k<n; k++){
      const a=k/n*Math.PI*2+r, cx=x+Math.sin(a)*r, cz=z+Math.cos(a)*r, y=okSpot(cx, cz, yh);
      if(y!==null && (yh===undefined || Math.abs(y-yh)<2.5)) return {x:cx, z:cz, y:y}; }
    return null;
  }

  /* ======================================================================
     THE DEAD
     ====================================================================== */
  const ZMAT=new T.MeshStandardMaterial({vertexColors:true, roughness:0.9, skinning:true});
  let LOOKS=null;
  // the people of the place, as they were: every look 14q's crowds were given, and some like 14b's visitors
  function looks(){
    if(LOOKS) return LOOKS; LOOKS=[];
    if(typeof CROWD!=="undefined") for(const G of CROWD.groups) for(const p of G.people) if(p.look && p.look.skin) LOOKS.push(p.look);
    const r=_trng(4040), pick=a=>a[(r()*a.length)|0];
    for(let k=0;k<24;k++){ const female=r()<0.45;
      LOOKS.push({female:female, h:female?0.95+r()*0.06:1.0+r()*0.07, skin:pick(SKINS), hair:pick(HAIRS), shirt:pick(SHIRTS), pants:pick(PANTS),
                  shoes:pick(["#f2f0ea","#1d1d1f","#6b4a2b","#8d9196"]), shorts:r()<0.25, long:r()<0.3, cap:r()<0.2?pick(["#b3151b","#1f3b6e","#2f5a35"]):null,
                  beard:!female && r()<0.3 ? pick(HAIRS) : null, belly:!female && r()<0.2}); }
    return LOOKS;
  }
  const mixC=(a,b,k)=>"#"+new T.Color(a||"#555555").lerp(new T.Color(b),k).getHexString();
  // the same person, dead: the skin gone green (a darker green for a darker skin), the clothes dirtied, the eyes milky
  function zombify(L, r, kind){
    const sk=new T.Color(L.skin||"#d8b090"), lum=(sk.r+sk.g+sk.b)/3;
    const G=["#7f9a5e","#6d8a53","#8ba16a","#627c4a","#76895b","#8a9a6a"];
    const o=Object.assign({}, L);
    o.skin=mixC(G[(r()*G.length)|0], "#1e2a16", clamp((0.72-lum)*0.9, 0, 0.45));
    o.shirt=mixC(L.shirt, "#3a3326", 0.42); o.pants=mixC(L.pants, "#2c281f", 0.38);
    o.hair=mixC(L.hair||"#2b1e14", "#3a3a30", 0.3); o.shoes=mixC(L.shoes||"#1d1d1e", "#241f18", 0.3);
    for(const k of ["cap","capFront","vest","beanie","pocket","beard"]) if(o[k]) o[k]=mixC(o[k], "#2a2a22", 0.4);
    o.shades=false; o.hoodUp=false; o.eyes="#e2dcaa"; o.mat=ZMAT; o.extra=zExtra(r);
    if(kind==="brute"){ o.h=1.12+r()*0.06; o.belly=true; o.female=false; }
    else o.h=(o.h||1)*(0.97+r()*0.05);
    return o;
  }
  // the blood on them: down the front from the mouth, a bite at the neck or an arm, a dark stain on a leg, the mouth open
  function zExtra(r){
    const a=[r(),r(),r(),r(),r(),r()];
    return (add, Y, h, J, sw)=>{
      const RED="#4e0805", DK="#2e0403";
      const blob=(x,y,z,sx,sy,sz,c,b)=>add(new T.SphereGeometry(0.5,10,7), _pm(x,Y(y),z, sx,sy,sz), c, b);
      // down the front from the mouth: a smear across the top of the chest, and runs off it, the longest in the middle
      const dx=(a[0]-0.5)*0.05*h;
      blob(dx, 0.47, 0.091*h, 0.075*h, 0.11*h, 0.03*h, RED, J.spine);
      blob(dx+0.012*h, 0.35, 0.093*h, 0.034*h, 0.17*h, 0.026*h, RED, J.spine);
      blob(dx-0.032*h, 0.39, 0.092*h, 0.024*h, 0.11*h, 0.024*h, DK, J.spine);
      if(a[1]<0.7){ blob((a[1]-0.35)*0.2*h, 0.18, 0.094*h, 0.06*h, 0.045*h, 0.026*h, DK, J.spine);
                    blob((a[1]-0.33)*0.2*h, 0.13, 0.094*h, 0.022*h, 0.06*h, 0.024*h, DK, J.spine); }
      add(new T.BoxGeometry(0.052*h, 0.026*h, 0.022*h), _pm(0, Y(0.693), 0.097*h), "#160302", J.head);
      blob(0, 0.672, 0.090*h, 0.055*h, 0.045*h, 0.03*h, RED, J.head);
      if(a[2]<0.5) blob(sw*0.55, 0.60, 0.05*h, 0.065*h, 0.055*h, 0.06*h, DK, J.spine);
      else { const s=a[3]<0.5?-1:1; blob(s*sw, 0.15, 0.036*h, 0.055*h, 0.075*h, 0.05*h, RED, s<0?J.elL:J.elR); }
      if(a[4]<0.55){ const s=a[5]<0.5?-1:1; blob(s*0.095*h, -0.26, 0.064*h, 0.075*h, 0.13*h, 0.03*h, DK, s<0?J.hpL:J.hpR); }
    };
  }
  const ZS=[]; let _zseed=7001;
  function buildZombie(kind){
    const r=_trng(_zseed++), L=looks(), base=L[(r()*L.length)|0];
    const P=buildPerson(zombify(base, r, kind)); P.seed=r()*10; P.g.rotation.order="YXZ"; P.g.visible=false;
    return {P:P, kind:kind, h:P.h, live:false, limp:r()<0.35, limpArm:r()<0.22, tilt:(r()-0.5)*0.6};
  }
  const KIND={walker:{hp:100, sp:[0.95,1.35], turn:2.3, dmg:[11,17], reach:1.15},
              runner:{hp:70,  sp:[3.7,4.5],   turn:5.0, dmg:[8,12],  reach:1.1},
              brute: {hp:320, sp:[0.85,1.05], turn:1.6, dmg:[26,34], reach:1.5}};
  function spawnZombie(x, z, y, kind, yaw){
    let zb=ZS.find(q=>!q.live && q.kind===kind);
    if(!zb && ZS.length<MAXBUILT){ zb=buildZombie(kind); ZS.push(zb); }
    if(!zb) zb=ZS.find(q=>!q.live);
    if(!zb) return null;
    const K=KIND[zb.kind];
    Object.assign(zb, {live:true, state:"alive", x:x, z:z, y:y, yaw:yaw===undefined ? Math.random()*Math.PI*2 : yaw, hp:K.hp*(1+Z.level*0.03),
      speed:(K.sp[0]+Math.random()*(K.sp[1]-K.sp[0]))*(1+Math.min(0.3, Z.level*0.025)), alert:false, ph:Math.random(), t:Math.random()*10,
      atk:0, hit:false, cd:0, hitT:0, losT:Math.random()*0.4, los:false, ti:-1, tiT:0, wT:0, wA:0, wS:0, stuck:0, side:0, kx:0, kz:0,
      dieT:0, fall:-1, roll:0, pooled:false, corpseT:0, groanT:2+Math.random()*8, down:null, fly:null, flung:false, tumble:0,
      fan:Math.random()*2-1, sf:0.8+Math.random()*0.9, lean:0, jost:0, fl:null, stareT:0});
    const P=zb.P; P.B[P.j.head].scale.set(1,1,1); P.g.rotation.set(0, zb.yaw, 0); P.g.position.set(x, y, z); P.g.visible=true;
    return zb;
  }
  function recycle(zb){ zb.live=false; zb.P.g.visible=false; }
  const alive=()=>ZS.filter(q=>q.live && q.state!=="dead");
  // a handful to start (six at the first level), three more at every level after, coming quicker
  const wantAlive=()=>Math.min(MAXZ, 3+Z.level*3);
  const spawnEvery=()=>Math.max(0.8, 6-Z.level*0.45);
  function pickKind(){ const L=Z.level, r=Math.random(), pb=L<5?0:Math.min(0.10, 0.025*(L-4)),
      pr=(L<3?0:Math.min(0.32, 0.07*(L-2)))+(L>=2 && DayNight.state.dark>0.6 ? 0.08 : 0);       // (and at night they come running sooner)
    return r<pb ? "brute" : r<pb+pr ? "runner" : "walker"; }
  // where the next one comes from: back along the way you came, or out of the woods round you; never in front of your eyes,
  // never the far side of the world's edge from you, never in the lake
  function spawnPoint(){
    const px=player.pos.x, pz=player.pos.z, py=player.feetY;
    camera.getWorldDirection(_v1); const fl=Math.hypot(_v1.x,_v1.z)||1, fx=_v1.x/fl, fz=_v1.z/fl;
    for(let k=0;k<16;k++){
      let x, z, yh=py;
      if(Z.trail.length>8 && k%2===0){
        const q=Z.trail[(Math.random()*Z.trail.length)|0], d=Math.hypot(q[0]-px, q[2]-pz);
        if(d<22 || d>80) continue;
        x=q[0]+(Math.random()-0.5)*2; z=q[2]+(Math.random()-0.5)*2; yh=q[1];
      }else{ const a=Math.random()*Math.PI*2, r=26+Math.random()*38; x=px+Math.sin(a)*r; z=pz+Math.cos(a)*r; }
      const dx=x-px, dz=z-pz, d=Math.hypot(dx,dz);
      if((dx*fx+dz*fz)/d>0.4 && k<12) continue;
      const y=okSpot(x, z, yh); if(y===null || Math.abs(y-py)>14) continue;
      if(edgeBetween(px, pz, x, z)) continue;
      // (never on a roof a ladder goes up to: they cannot climb, and up there is meant to be out of their reach)
      if(ROOF_WALKS.some(r=>x>r.x0-0.5 && x<r.x1+0.5 && z>r.z0-0.5 && z<r.z1+0.5 && y>r.y-0.6)) continue;
      return {x:x, z:z, y:y};
    }
    return null;
  }
  // the newest point of your trail it can see from where it is, to follow on from (the way you went, door and all)
  function findTrail(zb){
    const T_=Z.trail, cand=[];
    for(let i=T_.length-1;i>=0 && cand.length<40;i--){ const q=T_[i], d=Math.hypot(q[0]-zb.x, q[2]-zb.z); if(d<26 && Math.abs(q[1]-zb.y)<4) cand.push([i,d]); }
    cand.sort((a,b)=>b[0]-a[0]);
    let tests=0;
    for(const [i] of cand){ if(tests++>5) break; const q=T_[i]; if(clearLine(zb.x, zb.y+1.2, zb.z, q[0], q[1]+1.2, q[2])) return i; }
    return -1;
  }
  // thrown back by a hit: slid along, never into anything
  function knock(zb, dt){
    if(Math.abs(zb.kx)+Math.abs(zb.kz)<=0.002) return;
    const nx=zb.x+zb.kx*dt*6, nz=zb.z+zb.kz*dt*6;
    if(!zHit(nx, nz, zb.y, 0.28)){ zb.x=nx; zb.z=nz; } const f=Math.max(0, 1-dt*6); zb.kx*=f; zb.kz*=f;
  }
  // a pipe bomb beeping within thirty metres: they go to it, and leave you be
  function lureFor(zb){ for(const b of BOMBS) if(b.live && Math.abs(b.y-zb.y)<5 && Math.hypot(b.x-zb.x, b.z-zb.z)<30) return b;
    if(typeof FW_LURES!=="undefined") for(const L of FW_LURES) if(L.left>0 && Math.abs(L.y-zb.y)<5 && Math.hypot(L.x-zb.x, L.z-zb.z)<L.r) return L;      // (round 67: a firework's lift-off or burst, 18z9)
    return null; }
  /* THE SWARM (looks only: none of it makes them faster, keener or more of them). Once a frame each of them notes its
     neighbours: a push away from any closer than a metre and a half, the heading of those within five, where those
     within six stand, whether one in front is in its way, and the nearest that has seen you. stepZombie then steers
     by it: a crowd that keeps a little apart and flows round itself instead of stacking up in a file, herds that drift
     and pause together while they have not seen you and turn as one to stare when one of them has, a pack that comes
     at you across a broad front from far off and closes straight over the last few metres, and a pace that surges and
     drags about each one's own (the same on average). */
  const _FL=[];
  function flockPass(L){
    for(const a of L){ const f=a.fl||(a.fl={}); f.sx=f.sz=f.ax=f.az=f.cx=f.cz=0; f.n=f.nc=0; f.ahead=false; f.alertNear=null; f.wS=null; f.wd=1e9; }
    for(let i=0;i<L.length;i++){ const a=L[i];
      for(let j=i+1;j<L.length;j++){ const b=L[j]; if(Math.abs(a.y-b.y)>1.5) continue;
        const dx=b.x-a.x, dz=b.z-a.z, d2=dx*dx+dz*dz; if(d2>36 || d2<1e-6) continue; const d=Math.sqrt(d2), ux=dx/d, uz=dz/d;
        for(const [p, q, sg] of [[a, b, 1], [b, a, -1]]){ const f=p.fl;
          if(d<1.6){ const w=(1.6-d)/1.6; f.sx-=sg*ux*w; f.sz-=sg*uz*w;
            if(d<0.95 && (Math.sin(p.yaw)*ux+Math.cos(p.yaw)*uz)*sg>0.65) f.ahead=true; }
          if(d<5){ f.ax+=Math.sin(q.yaw); f.az+=Math.cos(q.yaw); f.n++; }
          f.cx+=q.x; f.cz+=q.z; f.nc++;
          if(d<f.wd){ f.wd=d; f.wS=q.wS; }
          if(q.alert && d<7 && !p.alert) f.alertNear=q; } } }
  }
  function stepZombie(zb, dt){
    zb.t+=dt; zb.cd=Math.max(0, zb.cd-dt); zb.hitT=Math.max(0, zb.hitT-dt);
    // on the ground, knocked flat: slid along by the blow, and up again after a while
    if(zb.down){ zb.down.t+=dt; knock(zb, dt); if(zb.down.t>=zb.down.dur){ zb.down=null; zb.alert=true; } return false; }
    const lure=lureFor(zb); if(lure) zb.alert=true;
    const K=KIND[zb.kind], px=player.pos.x, pz=player.pos.z, py=player.feetY;
    const dx=px-zb.x, dz=pz-zb.z, d=Math.hypot(dx,dz), dy=py-zb.y;
    const inCar=!!driving, onBoat=typeof BOAT!=="undefined" && BOAT.on;
    if(!zb.alert && !Z.dead){ const sense=10+Z.level*2.2+(zb.kind==="runner"?8:0);
      if(d<sense && Math.abs(dy)<4){ zb.alert=true; if(zb.kind==="runner") snd.shriek(zb.x, zb.z); } }
    // reach and claw: the arms go up and come down; if you are still there when they do, it lands
    const reach=K.reach+(inCar?1.2:0);
    if(zb.atk>0){
      zb.atk+=dt/0.85;
      if(zb.atk>=0.52 && !zb.hit){ zb.hit=true;
        if(d<reach+0.5 && Math.abs(dy)<1.4 && !Z.dead && !onBoat){
          const n=K.dmg[0]+Math.random()*(K.dmg[1]-K.dmg[0]); hurtPlayer(inCar ? n*0.4 : n, zb.x, zb.z); } }
      if(zb.atk>=1){ zb.atk=0; zb.cd=0.9+Math.random()*0.5; }
    }else if(zb.alert && !Z.dead && !onBoat && d<reach && Math.abs(dy)<1.4 && zb.cd<=0){ zb.atk=0.001; zb.hit=false; snd.snarl(zb.x, zb.z, zb.kind); }
    let tx=zb.x, tz=zb.z, speed=0;
    if(zb.atk>0){ tx=px; tz=pz; speed=0; }
    else if(lure){ tx=lure.x; tz=lure.z; speed=Math.hypot(lure.x-zb.x, lure.z-zb.z)<0.9 ? 0 : zb.speed; }
    else if(zb.alert && !Z.dead){
      zb.losT-=dt;
      if(zb.losT<=0){ zb.losT=0.35+Math.random()*0.35; zb.los=d<40 && clearLine(zb.x, zb.y+1.5, zb.z, px, py+1.4, pz); if(zb.los) zb.ti=-1; }
      if(zb.los || d<2.5){ tx=px; tz=pz; }
      else{
        zb.tiT-=dt;
        if(zb.ti<0 && zb.tiT<=0){ zb.ti=findTrail(zb); zb.tiT=1.5; }
        if(zb.ti>=0 && zb.ti<Z.trail.length){ const q=Z.trail[zb.ti]; tx=q[0]; tz=q[2]; if(Math.hypot(tx-zb.x, tz-zb.z)<1.3) zb.ti=Math.min(Z.trail.length-1, zb.ti+1); }
        else { tx=px; tz=pz; }
      }
      speed=d<reach*0.9 ? 0 : zb.speed*(zb.hitT>0 ? 0.25 : 1);
      // (the swarm: a surge and a drag about its own pace, the same on average; held back a little by one in front)
      if(speed>0){ speed*=1+0.16*Math.sin(zb.t*zb.sf+zb.P.seed*3); if(zb.fl && zb.fl.ahead) speed*=0.72; }
    }else{
      const F=zb.fl;
      if(F && F.alertNear){ zb.stareT=1.5+Math.random(); }
      if(zb.stareT>0){ zb.stareT-=dt; tx=px; tz=pz; speed=0; }                        // (one of them has seen you: they stop and look)
      else{
        zb.wT-=dt; if(zb.wT<=0){ zb.wA=zb.yaw+(Math.random()-0.5)*2.4; zb.wT=3+Math.random()*5;
          // (a herd pauses and moves off together: most often as the one nearest it is doing)
          zb.wS=F && F.wS!==null && Math.random()<0.7 ? F.wS : (Math.random()<0.35 ? 0 : 0.32); }
        let wx=Math.sin(zb.wA), wz=Math.cos(zb.wA);
        if(F && F.nc>0){ if(F.n>0){ const al=Math.hypot(F.ax, F.az)||1; wx+=F.ax/al*0.7; wz+=F.az/al*0.7; }
          const cx=F.cx/F.nc-zb.x, cz=F.cz/F.nc-zb.z, cd=Math.hypot(cx, cz); if(cd>2.5){ wx+=cx/cd*0.45; wz+=cz/cd*0.45; }
          wx+=F.sx*1.4; wz+=F.sz*1.4; }
        tx=zb.x+wx*5; tz=zb.z+wz*5; speed=zb.wS;
      }
    }
    let moving=false;
    let want=Math.atan2(tx-zb.x, tz-zb.z);
    // the swarm's steering while it comes for you: fanned out across a broad front from far off (each its own side of
    // the line, gone over the last seven metres, so it gets to you when it would have), and kept a little apart
    if(zb.alert && !lure && zb.atk<=0 && speed>0){
      if(zb.los) want+=zb.fan*0.42*smoothstep(7, 30, d);
      const F=zb.fl; if(F && (F.sx || F.sz)){ let ux=Math.sin(want), uz=Math.cos(want); ux+=F.sx*1.1; uz+=F.sz*1.1; want=Math.atan2(ux, uz); zb.jost=clamp((F.sx*Math.cos(zb.yaw)-F.sz*Math.sin(zb.yaw))*0.6, -0.35, 0.35); }
      else zb.jost*=Math.max(0, 1-dt*3);
    }else zb.jost*=Math.max(0, 1-dt*3);
    if(speed>0){
      // a stride ahead: if that is blocked, bend the line a little at a time, the side already taken first
      const look=0.7, free=a=>!zHit(zb.x+Math.sin(a)*look, zb.z+Math.cos(a)*look, zb.y, 0.3);
      if(!free(want)){ let found=false;
        for(let k=1;k<=6 && !found;k++) for(const s of [zb.side||1, -(zb.side||1)]){ const a=want+s*k*0.3; if(free(a)){ want=a; zb.side=s; found=true; break; } }
        if(!found){ speed=0; zb.stuck+=dt; } }
      else if(zb.side && Math.random()<dt*0.3) zb.side=0;
    }
    { const dy2=clamp(wrapA(want-zb.yaw), -K.turn*dt, K.turn*dt); zb.yaw+=dy2;
      zb.lean+=(clamp(dy2/Math.max(dt, 1e-3)*0.07, -0.16, 0.16)-zb.lean)*Math.min(1, dt*5); }     // (leaning into the turn)
    if(speed>0){
      const step=speed*dt, nx=zb.x+Math.sin(zb.yaw)*step, nz=zb.z+Math.cos(zb.yaw)*step;
      if(!zHit(nx, nz, zb.y, 0.28)){ const ny=surfaceY(nx, nz, zb.y+0.45);
        if(ny-zb.y<0.5 && zb.y-ny<3.5){ zb.x=nx; zb.z=nz; moving=true; zb.stuck=Math.max(0, zb.stuck-dt); } else zb.stuck+=dt; }
      else zb.stuck+=dt;
      zb.ph=(zb.ph+step/(zb.kind==="runner" ? 1.9 : 1.2))%1;
    }
    if(zb.stuck>2.5){ zb.stuck=0; zb.side=-(zb.side||1); zb.ti=-1; zb.tiT=0; }
    knock(zb, dt);
    const gy=surfaceY(zb.x, zb.z, zb.y+0.45); zb.y+=(gy-zb.y)*Math.min(1, dt*(gy>zb.y ? 12 : 8));
    // and now and then a groan
    zb.groanT-=dt; if(zb.groanT<=0){ zb.groanT=(zb.alert?3:6)+Math.random()*8; if(d<45) snd.groan(zb.x, zb.z, zb.kind); }
    return moving;
  }
  function poseZombie(zb, moving){
    const P=zb.P, B=P.B, J=P.j, t=zb.t, sd=P.seed;
    if(zb.state==="dead" || zb.down){
      // flat on the ground: falling over (or thrown and tumbling), and a knocked-down one getting up again, arms going
      let e, fall=zb.fall;
      if(zb.down){ const D=zb.down, u=D.t; fall=D.fall; e=u<0.4 ? (u/0.4)*(u/0.4) : u>D.dur-0.7 ? smoothstep(0, 1, (D.dur-u)/0.7) : 1; }
      else { const k=Math.min(1, zb.dieT/0.75); e=k*k; }
      poseP(P, "stand", 0, t);
      const fl=zb.down ? Math.sin(t*9)*0.5 : 0;
      B[J.shL].rotation.set(-0.4*e+fl, 0, -0.9*e); B[J.shR].rotation.set(-0.3*e-fl, 0, 0.9*e);
      B[J.knL].rotation.x=0.5*(1-e)+0.15+(zb.down ? Math.max(0, fl) : 0); B[J.knR].rotation.x=0.3*(1-e)+0.25; B[J.head].rotation.set(0, 0.4*e*(zb.roll>0?1:-1), 0);
      if(zb.flung && zb.fq){ P.g.quaternion.copy(zb.fq); P.g.position.copy(zb.fpos); P.g.position.y-=zb.sink||0; return; }
      P.g.rotation.set(fall*e*Math.PI*0.49, zb.yaw, zb.roll*e);
      P.g.position.set(zb.x, zb.y+0.10*e-(zb.sink||0), zb.z);
      return;
    }
    poseP(P, moving ? "walk" : "stand", zb.ph, t);
    if(zb.kind==="runner" && moving && zb.speed>2){
      const s=Math.sin(zb.ph*Math.PI*2);
      B[J.shL].rotation.x=s*1.0-0.5; B[J.shR].rotation.x=-s*1.0-0.5; B[J.elL].rotation.x=B[J.elR].rotation.x=-1.2;
      B[J.spine].rotation.x=0.42; B[J.head].rotation.x=-0.2; B[J.head].rotation.z=zb.tilt*0.5;
      B[J.hpL].rotation.x*=1.5; B[J.hpR].rotation.x*=1.5; B[J.knL].rotation.x*=1.4; B[J.knR].rotation.x*=1.4;
    }else{
      const lift=zb.alert ? 1 : 0.6;
      B[J.shL].rotation.x=(-1.32+Math.sin(t*1.3+sd)*0.12)*lift; B[J.shL].rotation.z=-0.14;
      if(zb.limpArm){ B[J.shR].rotation.set(0.06+Math.sin(t*2.1+sd)*0.05, 0, 0.1); B[J.elR].rotation.x=-0.05; }
      else { B[J.shR].rotation.x=(-1.22+Math.sin(t*1.1+sd*2)*0.14)*lift; B[J.shR].rotation.z=0.14; B[J.elR].rotation.x=-0.3; }
      B[J.elL].rotation.x=-0.22;
      B[J.spine].rotation.x+=0.24; B[J.spine].rotation.z=Math.sin(t*0.9+sd)*0.07;
      B[J.head].rotation.set(0.22, Math.sin(t*0.5+sd*3)*0.25, zb.tilt+Math.sin(t*0.7+sd)*0.06);
      if(((t*0.31+sd)%1)<0.05) B[J.head].rotation.y+=Math.sin(t*55)*0.22;                   // a twitch
      if(moving && zb.limp){ B[J.hpR].rotation.x*=0.45; B[J.knR].rotation.x=0.1; B[J.root].position.y-=Math.abs(Math.sin(zb.ph*Math.PI*2))*0.035; }
    }
    if(zb.atk>0){ const a=zb.atk, up=smoothstep(0,0.4,a)*(1-smoothstep(0.45,0.7,a)), sw=smoothstep(0.42,0.6,a)*(1-smoothstep(0.8,1,a));
      B[J.shL].rotation.x=B[J.shR].rotation.x=-1.3-up*1.0+sw*1.0; B[J.elL].rotation.x=B[J.elR].rotation.x=-0.2-up*0.6;
      B[J.spine].rotation.x=0.2+sw*0.35; B[J.head].rotation.x=0.1+sw*0.3; }
    if(zb.hitT>0){ B[J.spine].rotation.x-=zb.hitT*1.5; B[J.head].rotation.x-=zb.hitT*1.3; }
    // (the swarm's body language: a shoulder turned away from one pressing beside it, a roll with the stride, a lean into the turn)
    B[J.spine].rotation.y+=zb.jost||0;
    const roll=(moving ? Math.sin(zb.ph*Math.PI*2)*(zb.kind==="runner" ? 0.03 : 0.055)*(zb.limp ? 1.6 : 1) : 0)-(zb.lean||0);
    P.g.rotation.set(0, zb.yaw, roll); P.g.position.set(zb.x, zb.y, zb.z);
  }

  /* ======================================================================
     HITS, DEATHS, AND YOU
     ====================================================================== */
  function raySphere(o, d, cx, cy, cz, r){
    const ox=o.x-cx, oy=o.y-cy, oz=o.z-cz, b=ox*d.x+oy*d.y+oz*d.z, c=ox*ox+oy*oy+oz*oz-r*r, D=b*b-c;
    if(D<0) return Infinity; const t=-b-Math.sqrt(D); return t>0 ? t : Infinity;
  }
  function rayCyl(o, d, cx, cz, r, y0, y1){
    const ox=o.x-cx, oz=o.z-cz, a=d.x*d.x+d.z*d.z; if(a<1e-9) return Infinity;
    const b=ox*d.x+oz*d.z, c=ox*ox+oz*oz-r*r, D=b*b-a*c; if(D<0) return Infinity;
    for(const t of [(-b-Math.sqrt(D))/a, (-b+Math.sqrt(D))/a]){ if(t<=0) continue; const y=o.y+d.y*t; if(y>=y0 && y<=y1) return t; }
    return Infinity;
  }
  function rayZombie(o, d, zb, tmax){
    const h=zb.h, fx=Math.sin(zb.yaw), fz=Math.cos(zb.yaw);
    if(zb.down){ const f=zb.down.fall*0.8*h, t=raySphere(o, d, zb.x+fx*f, zb.y+0.25, zb.z+fz*f, 0.5); return t<tmax ? {t:t, head:false} : null; }
    const th=zb.P.B[zb.P.j.head].scale.x>0.5 ? raySphere(o, d, zb.x+fx*0.13*h, zb.y+1.57*h, zb.z+fz*0.13*h, 0.15*h) : Infinity;
    const tb=rayCyl(o, d, zb.x+fx*0.06, zb.z+fz*0.06, 0.25*h, zb.y+0.05, zb.y+1.42*h);
    if(Math.min(th, tb)>=tmax) return null;
    return th<tb ? {t:th, head:true} : {t:tb, head:false};
  }
  function hurtZombie(zb, dmg, head, at, dir, fire){
    if(zb.state==="dead") return;
    zb.hp-=dmg; zb.alert=true; zb.atk=0;
    if(!fire){ zb.hitT=Math.min(0.3, 0.12+dmg/400); zb.cd=Math.max(zb.cd, 0.25);
      const kb=zb.down ? 0 : Math.min(0.45, dmg/110)*(zb.kind==="brute" ? 0.3 : 1); zb.kx+=dir.x*kb; zb.kz+=dir.z*kb;
      blood.burst(at, dir, head ? 22 : 12, head ? 1.4 : 1); snd.flesh(at.x, at.z); }
    if(zb.hp<=0) killZombie(zb, head, dir, fire ? {bonus:5} : undefined);
  }
  function killZombie(zb, head, dir, how){
    const wasDown=!!zb.down;
    zb.state="dead"; zb.dieT=0; zb.atk=0; zb.corpseT=0; zb.sink=0;
    zb.fall=wasDown ? zb.down.fall : (Math.sin(zb.yaw)*dir.x+Math.cos(zb.yaw)*dir.z)>0 ? 1 : -1;
    if(wasDown) zb.dieT=0.75; zb.down=null;
    zb.roll=(Math.random()-0.5)*0.5;
    // thrown: by a car or a blast, up and over, end over end, the way it was hit
    if(how && how.fly){ const F=zb.fly=how.fly; zb.flung=true; zb.dieT=0; F.hc=0.95*zb.h; F.x=zb.x; F.y=zb.y+F.hc; F.z=zb.z; F.yaw=zb.yaw;
      if(!zb.fq){ zb.fq=new T.Quaternion(); zb.fpos=new T.Vector3(); } flingPose(zb); } else zb.flung=false;
    addScore(zb, head, how);
    if(head){ zb.P.B[zb.P.j.head].scale.setScalar(0.001);
      _v3.set(zb.x, zb.y+1.6*zb.h, zb.z); blood.burst(_v3, dir, 46, 2.2); blood.mist(_v3, 1.6); }
    if(!(how && how.cops)){ Z.kills++; S.hitKill=true; } snd.die(zb.x, zb.z);
    // what they had on them
    const r=Math.random(), owned=GUNS.filter(g=>S.have[g.id] && (g.id!=="rocket" || Math.random()<0.25));      // (a rocket off one of them now and then, not often)
    if(r<0.18){ const g=owned[(Math.random()*owned.length)|0]; dropPickup("ammo:"+g.ammo, zb.x, zb.z, zb.y); }
    else if(r<0.24) dropPickup("health", zb.x, zb.z, zb.y);
  }
  /* ---- thrown ----
     What a car or a blast does to a body: it goes the way it was sent, turning about a level axis across that way, the
     legs swept out from under it and the head going back toward what hit it, about half a turn to a turn and a half
     over the whole flight by how hard it was hit, and a little twist about its own length if it was struck off-centre.
     It turns about its middle, not its feet. It lands, maybe bounces once, and slides to a stop on its back or its
     face. (ux, uz) the way, hs and vy how fast along it and up, k 0..1 how hard, tw the twist.) */
  function fling(ux, uz, hs, vy, k, tw){
    // it comes down near flat: a quarter turn hit slowly, three quarters at road speed, now and then one and a quarter
    const T_=(vy+Math.sqrt(vy*vy+2*9.8*0.8))/9.8, m=clamp(Math.round(k*1.5+Math.random()*0.7-0.35), 0, 2),
          turns=0.25+0.5*m+(Math.random()-0.5)*0.12;
    return {vx:ux*hs, vy:vy, vz:uz*hs, ax:uz, az:-ux, ang:0, w:-turns*Math.PI*2/T_, wy:tw||0, b:0, slide:false, tgt:0};
  }
  const _fqT=new T.Quaternion(), _fqY=new T.Quaternion(), _fAx=new T.Vector3(), _fUp=new T.Vector3(0,1,0);
  function flingPose(zb){
    const F=zb.fly; _fAx.set(F.ax, 0, F.az);
    zb.fq.copy(_fqT.setFromAxisAngle(_fAx, F.ang)).multiply(_fqY.setFromAxisAngle(_fUp, F.yaw));
    zb.fpos.set(0, F.hc, 0).applyQuaternion(zb.fq); zb.fpos.set(F.x-zb.fpos.x, F.y-zb.fpos.y, F.z-zb.fpos.z);
  }
  // how high its middle sits over the ground at this angle: on its feet 0.95 of its height, lying 0.14
  const _lie=(F)=>Math.max(0.14, 0.88*F.hc*Math.abs(Math.cos(F.ang)));
  function flyStep(zb, dt){
    const F=zb.fly;
    if(!F.slide){
      F.vy-=9.8*dt; F.ang+=F.w*dt; F.yaw+=F.wy*dt;
      const nx=F.x+F.vx*dt, nz=F.z+F.vz*dt;
      if(!zHit(nx, nz, F.y-0.5, 0.25)){ F.x=nx; F.z=nz; } else { F.vx*=-0.25; F.vz*=-0.25; }
      F.y+=F.vy*dt;
      const g=surfaceY(F.x, F.z, F.y), lo=g+_lie(F);
      if(F.y<=lo && F.vy<0){ F.y=lo; snd.thud(); _v3.set(F.x, g+0.1, F.z); blood.mist(_v3, 0.8);
        if(F.vy<-3.2 && F.b<1){ F.vy*=-0.22; F.vx*=0.62; F.vz*=0.62; F.w*=0.35; F.wy*=0.5; F.b++; }
        else { F.slide=true; F.vy=0;
          // flat on its back or its face: the next way flat it was turning toward, or back to the one it has only just passed
          const q=Math.PI/2, lo=q*(2*Math.floor((F.ang/q-1)/2)+1), hi=lo+2*q;
          F.tgt=F.w<=0 ? (hi-F.ang<0.9 ? hi : lo) : (F.ang-lo<0.9 ? lo : hi); F.vx*=0.8; F.vz*=0.8;
          blood.decal(F.x, F.z, g, 0.5+Math.random()*0.3); } }
    }else{
      // on the ground: it slides and slows, and comes down flat on its back or its face
      const sp=Math.hypot(F.vx, F.vz), ns=Math.max(0, sp-7.5*dt), f=sp>0 ? ns/sp : 0; F.vx*=f; F.vz*=f;
      const nx=F.x+F.vx*dt, nz=F.z+F.vz*dt; if(!zHit(nx, nz, F.y-0.1, 0.25)){ F.x=nx; F.z=nz; } else { F.vx=F.vz=0; }
      F.ang+=(F.tgt-F.ang)*Math.min(1, dt*7); F.yaw+=F.wy*dt; F.wy*=Math.max(0, 1-dt*4);
      F.y=surfaceY(F.x, F.z, F.y+0.3)+_lie(F);
      if(ns<0.05 && Math.abs(F.tgt-F.ang)<0.02){ F.ang=F.tgt; flingPose(zb); zb.x=F.x; zb.z=F.z; zb.y=F.y-_lie(F);
        zb.fly=null; zb.dieT=0.76; zb.pooled=false; return; }
    }
    zb.x=F.x; zb.z=F.z; zb.dieT+=dt; flingPose(zb);
  }
  /* ---- a car and the dead ----
     Fast, it goes through them: each one struck is thrown, tumbling, the way the car was going, and the car loses a little
     (a brute a lot); the moment holds still for a beat, the view jolts, the screen takes the blood. Slower, under a jog, it
     knocks them flat and they get up again. Slower still they are in the way: every one against the car drags at it, and
     enough of them stop it dead, clawing at the doors. */
  function carVsDead(dt, L){
    const b=driving.veh.body, c=b.position, yaw=carYaw(b.quaternion), fx=Math.sin(yaw), fz=Math.cos(yaw);
    const vx=b.velocity.x, vz=b.velocity.z, sp=Math.hypot(vx, vz), vf=vx*fx+vz*fz;
    let n=0, hit=0;
    for(const zb of L){
      if(zb.state==="dead" || zb.down) continue;
      const dx=zb.x-c.x, dz=zb.z-c.z; if(Math.abs(zb.y-(c.y-0.6))>2) continue;
      const lz=dx*fx+dz*fz, lx=dx*fz-dz*fx;
      if(Math.abs(lx)>1.32 || Math.abs(lz)>2.55) continue;
      const ahead=sp<0.3 || (lz>=0)===(vf>=0);
      if(sp>=5.5 && ahead){
        _v2.set(vx/sp, 0, vz/sp); _v3.set(zb.x, zb.y+1.0, zb.z);
        blood.burst(_v3, _v2, 30, 1.9); blood.mist(_v3, 1.5); snd.flesh(zb.x, zb.z);
        { const k=clamp((sp-5.5)/16, 0, 1), side=(Math.random()-0.5)*0.22+lx*0.06, ux=vx/sp+fz*side, uz=vz/sp-fx*side, ul=Math.hypot(ux, uz);
          killZombie(zb, false, _v2, {bonus:5, fly:fling(ux/ul, uz/ul, sp*(0.72+Math.random()*0.16), 1.1+sp*0.13, k, -lx*0.9+(Math.random()-0.5)*0.6)}); }
        const slow=zb.kind==="brute" ? 0.24 : 0.07; b.velocity.x*=1-slow; b.velocity.z*=1-slow; hit++;
      }else if(sp>=2.2 && ahead){
        _v2.set(vx/sp, 0, vz/sp); _v3.set(zb.x, zb.y+1.0, zb.z);
        const fall=(Math.sin(zb.yaw)*vx+Math.cos(zb.yaw)*vz)>0 ? 1 : -1;
        hurtZombie(zb, 30+sp*4, false, _v3, _v2);
        if(zb.state!=="dead"){ zb.down={t:0, dur:2.0+Math.random()*1.4, fall:fall}; zb.atk=0;
          const side=lx>=0 ? 1 : -1; zb.kx+=fz*side*0.9+vx*0.12; zb.kz+=-fx*side*0.9+vz*0.12; }
        b.velocity.x*=0.93; b.velocity.z*=0.93; S.shake=Math.min(1, S.shake+0.3); snd.thud();
      }else{ n+=zb.kind==="brute" ? 3 : 1;
        if(sp>0.3){ const side=lx>=0 ? 1 : -1; zb.kx+=fz*side*0.06; zb.kz+=-fx*side*0.06; } }   // (shoved along by the bumper)
    }
    if(hit){ Z.ts=0.15; S.tsT=0.08; S.shake=Math.min(1, S.shake+0.5+0.15*hit); S.splat=Math.min(1, S.splat+0.4); snd.crunch(); }
    if(n>0 && sp<5.5){ const k=Math.exp(-dt*(0.75*n+(n>=4 ? 7 : 0))); b.velocity.x*=k; b.velocity.z*=k; S.crowdT=0.4; }
  }

  /* ---- points: by what it was, more for the head, and a streak of kills close together multiplies them ---- */
  function addScore(zb, head, how){
    if(how && how.cops) return;                                                  // (theirs, not yours)
    const base=({walker:10, runner:20, brute:60}[zb.kind]||10)*(head ? 1.5 : 1)+((how && how.bonus)||0);
    S.streak=S.streakT>0 ? S.streak+1 : 1; S.streakT=2.8;
    const mult=Math.min(5, 1+Math.floor((S.streak-1)/3));
    Z.score+=Math.round(base*mult);
    if(mult>1 && (S.streak-1)%3===0) feed("STREAK  ×"+mult, "#e8c860");
  }

  /* ---- pipe bombs: F throws one. It beeps faster and faster for three and a half seconds, a red light winking, and every
     one of them within thirty metres goes to it instead of you; then it goes off. ---- */
  const BOMBS=[];
  let _bombGeo=null, _bombMat=null, _bombLight=null;
  function throwBomb(){
    if(Z.dead || S.throwT>0 || driving || droneMode || player.ladder) return;                  // (not from behind the wheel, or off a ladder)
    if(S.bombs<=0 && !Z.infAmmo){ feed("NO PIPE BOMBS", "#8a8a7a"); return; }
    if(!Z.infAmmo) S.bombs--; S.throwT=0.45;
    if(!_bombGeo){ _bombGeo={pipe:new T.CylinderGeometry(0.035, 0.035, 0.22, 10), cap:new T.CylinderGeometry(0.042, 0.042, 0.03, 10),
        box:new T.BoxGeometry(0.074, 0.06, 0.074), lt:new T.SphereGeometry(0.014, 8, 6)};                 // (once: every throw shares them)
      _bombMat={pipe:new T.MeshStandardMaterial({color:0x5a5e60, metalness:0.4, roughness:0.5}), box:new T.MeshStandardMaterial({color:0x6a6a2a, roughness:0.9})};
      _bombLight=new T.MeshBasicMaterial({color:0xff2010}); }
    const g=new T.Group(); g.add(new T.Mesh(_bombGeo.pipe, _bombMat.pipe));
    for(const y of [-0.115, 0.115]) part(g, _bombGeo.cap, _bombMat.pipe, 0, y, 0);
    part(g, _bombGeo.box, _bombMat.box, 0, 0.02, 0);
    const lt=new T.Mesh(_bombGeo.lt, _bombLight); lt.position.set(0.04, 0.02, 0); g.add(lt);
    scene.add(g);
    camera.getWorldDirection(_v1);
    // (from behind you: out of your right hand, up over your shoulder)
    if(tpOn()){ const r=player.yaw; _v2.set(player.pos.x+Math.cos(r)*0.22+_v1.x*0.3, player.feetY+1.85, player.pos.z-Math.sin(r)*0.22+_v1.z*0.3); }
    else _v2.set(camera.position.x+_v1.x*0.5, camera.position.y+_v1.y*0.5-0.1, camera.position.z+_v1.z*0.5);
    const b={g:g, lt:lt, x:_v2.x, y:_v2.y, z:_v2.z,
             vx:_v1.x*13, vy:_v1.y*13+3.2, vz:_v1.z*13, t:0, fuse:3.5, beepT:0, live:true, rest:false, spin:6};
    BOMBS.push(b); snd.swish();
  }
  function updateBombs(dt){
    S.throwT=Math.max(0, S.throwT-dt);
    for(let i=BOMBS.length-1;i>=0;i--){ const b=BOMBS[i];
      b.t+=dt;
      if(!b.rest){
        b.vy-=9.8*dt; const nx=b.x+b.vx*dt, nz=b.z+b.vz*dt, ny=b.y+b.vy*dt;
        if(zHit(nx, nz, ny-1.0, 0.08)){ b.vx*=-0.35; b.vz*=-0.35; } else { b.x=nx; b.z=nz; }
        b.y=ny; const g=surfaceY(b.x, b.z, b.y+0.3)+0.04;
        if(b.y<g){ b.y=g; if(b.vy<-1.5){ b.vy*=-0.32; b.vx*=0.55; b.vz*=0.55; snd.tink(b.x, b.z); } else { b.vy=0; b.vx*=0.5; b.vz*=0.5; if(Math.hypot(b.vx, b.vz)<0.4) b.rest=true; } }
        b.g.rotation.x+=b.spin*dt; b.spin*=b.rest ? 0 : 0.995; }
      b.g.position.set(b.x, b.y, b.z);
      // the beep, closer and closer together, and the light with it
      const per=Math.max(0.09, 0.55*(1-b.t/b.fuse)); b.beepT-=dt;
      if(b.beepT<=0){ b.beepT=per; snd.beep(b.x, b.z); b.flashT=0.06; }
      b.flashT=(b.flashT||0)-dt; b.lt.visible=b.flashT>0;
      if(b.t>=b.fuse){ explode(b); scene.remove(b.g); BOMBS.splice(i,1); }
    }
  }
  const BOOM={x:0, y:0, z:0, color:0xffa040, intensity:9, dist:45, decay:1.2, fire:true, mod:{v:0}, under:false};
  LAMPS.push(BOOM);
  function explode(b){ b.live=false; blast(b.x, b.y, b.z, 7.5, 40, 320, 6.5, 75); }
  Z.knock=(x, y, z)=>blast(x, y, z, 2, 0, 0, 0, 0);                     // (round 67: a salute bursting low knocks the near ones flat, 18z9)
  /* ---- a blast (a pipe bomb's, a rocket's): R its reach, d0 + d1 the damage at its edge and the more at its heart; anyone
     within pr of it takes up to pd. Everything in reach is thrown or knocked flat, the glass round it goes, and every one
     of them for ninety metres comes to see. ---- */
  function blast(bx, by, bz, R, d0, d1, pr, pd){
    const b={x:bx, y:by, z:bz}, at=new T.Vector3(b.x, b.y+0.5, b.z);
    for(const zb of ZS){ if(!zb.live || zb.state==="dead") continue;
      const dx=zb.x-b.x, dz=zb.z-b.z, d=Math.hypot(dx, dz, (zb.y+0.9)-b.y); if(d>R) continue;
      const k=1-d/R, ux=d>0.01 ? dx/Math.hypot(dx,dz) : 1, uz=d>0.01 ? dz/Math.hypot(dx,dz) : 0, dmg=d0+d1*k;
      _v2.set(ux, 0, uz); _v1.set(zb.x, zb.y+1.0, zb.z);
      if(dmg>=zb.hp){ blood.burst(_v1, _v2, 26, 2.0); blood.mist(_v1, 1.6);
        killZombie(zb, false, _v2, {bonus:5, fly:fling(ux, uz, 2.5+8*k, 3.2+5*k, k, (Math.random()-0.5)*2.5)}); }
      else { hurtZombie(zb, dmg, false, _v1, _v2); if(zb.state!=="dead"){ zb.down={t:0, dur:2.2+Math.random(), fall:(Math.sin(zb.yaw)*ux+Math.cos(zb.yaw)*uz)>0 ? 1 : -1}; zb.kx+=ux*1.4; zb.kz+=uz*1.4; } }
    }
    // you, if you are too close
    const pdist=Math.hypot(player.pos.x-b.x, player.pos.z-b.z, (player.feetY+0.9)-b.y);
    if(pdist<pr) hurtPlayer(pd*(1-pdist/pr), b.x, b.z);
    S.shake=Math.min(1, S.shake+Math.max(0, 1.2*(1-pdist/45)));
    // the windows round it: every pane within most of its reach goes, out from it
    if(typeof GLASS_PANES!=="undefined"){ glassBuild();
      for(const P of GLASS_PANES){ if(P.broke) continue; const qx=P.c.x-b.x, qy=P.c.y-b.y, qz=P.c.z-b.z, q=Math.hypot(qx, qy, qz);
        if(q<R*0.8){ _v2.set(qx, qy, qz).multiplyScalar(1/Math.max(q, 0.01)); shatter(P, _v2); } } }
    for(let k=0;k<5;k++){ _v1.set(b.x+(Math.random()-0.5)*2.5, b.y+Math.random()*1.5, b.z+(Math.random()-0.5)*2.5); dust.puff(_v1, true); }
    fx.fire(at); fx.boomSmoke(at); BOOM.x=b.x; BOOM.y=b.y+1.5; BOOM.z=b.z; BOOM.under=buriedAt(b.x, b.z, b.y+0.5); BOOM.mod.v=1;
    blood.scorch(b.x, b.z, surfaceY(b.x, b.z, b.y+0.3));
    snd.boom(b.x, b.z);
    for(const zb of ZS) if(zb.live && zb.state!=="dead" && Math.hypot(zb.x-b.x, zb.z-b.z)<90) zb.alert=true;
    if(pdist<3) S.splat=Math.min(1, S.splat+0.4);
  }

  /* ---- the rocket launcher: one in the tube, a back-blast of smoke behind you as it goes, and the rocket itself out along
     your aim at sixty metres a second, burning and trailing smoke, its light on what it passes. It goes off at the first
     thing it meets (a wall, the ground, a window, one of them) or after seven seconds in the air, as a pipe bomb's blast
     a little tighter and a lot harder at the heart. It flies straight: it goes where the crosshair is. ---- */
  const ROCKETS=[], RKT={pool:[], smoke:[], si:0, lamp:null};
  function rocketBuild(){
    if(RKT.lamp) return;
    const body=new T.MeshStandardMaterial({color:0x5a6240, roughness:0.6}), tip=new T.MeshStandardMaterial({color:0x2c2e2a, roughness:0.5, metalness:0.3});
    const fin=new T.MeshStandardMaterial({color:0x3a3e32, roughness:0.7});
    const glow=new T.SpriteMaterial({map:GLOW_TEX, color:0xffb060, blending:T.AdditiveBlending, transparent:true, depthWrite:false});
    for(let k=0;k<4;k++){ const g=new T.Group();
      part(g, CYLZ(0.04, 0.04, 0.5, 12), body, 0, 0, 0); part(g, CYLZ(0.04, 0.004, 0.2, 12), tip, 0, 0, 0.35);       // (it flies along its +z)
      for(let f=0;f<4;f++){ const a=f*Math.PI/2; part(g, BOX(0.004, 0.09, 0.12), fin, Math.sin(a)*0.06, Math.cos(a)*0.06, -0.2, 0, 0, -a); }
      const fl=new T.Sprite(glow); fl.position.z=-0.32; fl.scale.set(0.5, 0.5, 1); g.add(fl);
      g.visible=false; scene.add(g); RKT.pool.push({g:g, fl:fl, busy:false}); }
    const stex=signTex(64, 64, (c, W, H)=>{ const gr=c.createRadialGradient(W/2, H/2, 0, W/2, H/2, W/2); gr.addColorStop(0, "rgba(255,255,255,0.75)");
      gr.addColorStop(0.55, "rgba(255,255,255,0.32)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle=gr; c.fillRect(0, 0, W, H); });
    for(let k=0;k<110;k++){ const m=new T.Sprite(new T.SpriteMaterial({map:stex, color:0xa8a49a, transparent:true, depthWrite:false, opacity:0}));
      m.visible=false; scene.add(m); RKT.smoke.push({s:m, v:new T.Vector3(), t:0, life:1, sz:1}); }
    RKT.lamp={x:0, y:-50, z:0, color:0xffa050, intensity:2.6, dist:12, decay:1.4, fire:true, mod:{v:0}, under:false}; LAMPS.push(RKT.lamp);
  }
  function rocketSmoke(x, y, z, vx, vy, vz, sz, life){
    const p=RKT.smoke[RKT.si++%RKT.smoke.length]; p.s.position.set(x, y, z); p.v.set(vx, vy, vz); p.t=0; p.life=life; p.sz=sz;
    p.s.visible=true; p.s.material.rotation=Math.random()*6.28; }
  function launchRocket(g){
    rocketBuild();
    const slot=RKT.pool.find(q=>!q.busy); if(!slot) return;
    aimRay(_o, _v1);
    // where the crosshair is (with the gun's spread), and the rocket from the tube on your shoulder straight at it
    const sp=spreadNow(), ph=Math.random()*Math.PI*2, th=sp*Math.sqrt(Math.random());
    _v2.set(0,1,0).cross(_v1).normalize(); _v3.copy(_v1).cross(_v2).normalize();
    _d.copy(_v1).addScaledVector(_v2, Math.tan(th)*Math.cos(ph)).addScaledVector(_v3, Math.tan(th)*Math.sin(ph)).normalize();
    const aimT=Math.max(4, rayWorld(_o, _d, g.range).t);
    const tx=_o.x+_d.x*aimT, ty=_o.y+_d.y*aimT, tz=_o.z+_d.z*aimT;
    let sx=_o.x+_v1.x*0.7-_v2.x*0.13, sy=_o.y+_v1.y*0.7-0.08, sz=_o.z+_v1.z*0.7-_v2.z*0.13;
    if(TPG.on){ sx=TPG.mw.x+_v1.x*0.2; sy=TPG.mw.y+_v1.y*0.2; sz=TPG.mw.z+_v1.z*0.2; }        // (from behind you: out of the tube on your shoulder)
    let dx=tx-sx, dy=ty-sy, dz=tz-sz; const L=Math.hypot(dx, dy, dz)||1; dx/=L; dy/=L; dz/=L;
    slot.busy=true; slot.g.visible=true;
    ROCKETS.push({q:slot, x:sx, y:sy, z:sz, dx:dx, dy:dy, dz:dz, v:60, t:0, puff:0});
    // the back-blast: a burst of smoke out behind you
    for(let k=0;k<10;k++){ const u=0.2+Math.random()*1.4;
      rocketSmoke(_o.x-_v1.x*(0.6+u)-_v2.x*0.13, _o.y-_v1.y*u-0.1, _o.z-_v1.z*(0.6+u)-_v2.z*0.13,
                  -_v1.x*(2+Math.random()*3)+(Math.random()-0.5), 0.3+Math.random()*0.6, -_v1.z*(2+Math.random()*3)+(Math.random()-0.5), 0.8+Math.random()*0.8, 1.4+Math.random()); }
    for(const zb of ZS) if(zb.live && zb.state!=="dead" && Math.hypot(zb.x-player.pos.x, zb.z-player.pos.z)<90) zb.alert=true;
  }
  const _rq=new T.Quaternion(), _rz=new T.Vector3(0, 0, 1);
  function updateRockets(dt, light){
    let lit=null;
    for(let i=ROCKETS.length-1;i>=0;i--){ const r=ROCKETS[i];
      r.t+=dt; const L=r.v*dt;
      _o.set(r.x, r.y, r.z); _d.set(r.dx, r.dy, r.dz);
      // what it meets on this stretch: the world, a window, one of them
      let hitT=Infinity, pane=null;
      const W=rayWorld(_o, _d, L+0.2); if(W.what) hitT=W.t;
      const GH=glassRay(_o, _d, Math.min(hitT, L+0.2)); if(GH && !GH.P.broke && GH.t<hitT){ hitT=GH.t; pane=GH.P; }
      for(const zb of ZS){ if(!zb.live || zb.state==="dead" || Math.abs(zb.x-r.x)>L+3 || Math.abs(zb.z-r.z)>L+3) continue;
        const h=rayZombie(_o, _d, zb, hitT); if(h && h.t<hitT) hitT=h.t; }
      if(hitT<=L+0.2 || r.t>7){
        const back=hitT<Infinity ? Math.max(0, hitT-0.25) : 0, ex=r.x+r.dx*back, ey=r.y+r.dy*back, ez=r.z+r.dz*back;
        if(pane){ glassBuild(); shatter(pane, _d); }
        blast(ex, ey-0.4, ez, 6.5, 60, 380, 5.5, 70);
        r.q.busy=false; r.q.g.visible=false; ROCKETS.splice(i, 1); continue; }
      r.x+=r.dx*L; r.y+=r.dy*L; r.z+=r.dz*L;
      r.q.g.position.set(r.x, r.y, r.z); _d.set(r.dx, r.dy, r.dz); r.q.g.quaternion.copy(_rq.setFromUnitVectors(_rz, _d));
      r.q.fl.material.opacity=0.75+0.25*Math.random(); const f=0.42+0.2*Math.random(); r.q.fl.scale.set(f, f, 1);
      // its smoke, a puff every few centimetres of the way, left hanging where it was
      r.puff+=L; while(r.puff>0.35){ r.puff-=0.35; const u=Math.random()*L;
        rocketSmoke(r.x-r.dx*(0.3+u), r.y-r.dy*(0.3+u), r.z-r.dz*(0.3+u), (Math.random()-0.5)*0.4, 0.15+Math.random()*0.3, (Math.random()-0.5)*0.4, 0.35+Math.random()*0.25, 1.6+Math.random()*1.2); }
      lit=r;
    }
    if(RKT.lamp){ if(lit){ RKT.lamp.x=lit.x-lit.dx*0.5; RKT.lamp.y=lit.y; RKT.lamp.z=lit.z-lit.dz*0.5; RKT.lamp.under=buriedAt(lit.x, lit.z, lit.y); RKT.lamp.mod.v=1; } else RKT.lamp.mod.v=0; }
    for(const p of RKT.smoke){ if(p.t>=p.life || !p.s.visible) continue; p.t+=dt; const u=p.t/p.life;
      p.s.position.addScaledVector(p.v, dt); p.v.multiplyScalar(Math.max(0, 1-dt*1.6)); p.v.y+=dt*0.25;
      p.s.scale.setScalar(p.sz*(0.5+u*2.4)); p.s.material.opacity=0.55*Math.min(1, u*12)*Math.pow(1-u, 1.4);
      p.s.material.color.setHex(0xa8a49a).multiplyScalar(0.3+0.7*light);
      if(u>=1) p.s.visible=false; }
  }
  function stopRockets(){ for(const r of ROCKETS){ r.q.busy=false; r.q.g.visible=false; } ROCKETS.length=0; if(RKT.lamp) RKT.lamp.mod.v=0;
    for(const p of RKT.smoke){ p.s.visible=false; p.t=p.life; } }

  /* ---- the crossbow: one bolt at a time, spanned again by hand. It is quiet: only the dead within a few metres hear
     it go. The bolt flies at seventy metres a second and falls a little as it goes (so a long shot is aimed a touch
     high), goes through the first of them and on into a second, and stops in whatever it meets: it stands in a wall, a
     post or the ground where it went in, and one that went through the dead lies on the ground by them. Walk over a
     bolt and you have it back. A whole pane stops it (and cracks); a broken one it flies through. ---- */
  const BOLTS=[], BLT={pool:[], built:false};
  const BOLT_V=72, BOLT_G=2.6;
  function boltBuild(){
    if(BLT.built) return; BLT.built=true;
    for(let k=0;k<16;k++){ const g=new T.Group();                                                     // (it flies along its +z)
      part(g, CYLZ(0.0045,0.0045,0.40,6), MAT.bolt, 0,0,0); part(g, CYLZ(0.0006,0.009,0.05,6), MAT.bolt, 0,0,0.225);
      for(const a of [0, 2.1, 4.2]) part(g, BOX(0.002,0.026,0.05), MAT.fletch, Math.sin(a)*0.01,Math.cos(a)*0.01,-0.16, 0,0,-a);
      g.visible=false; scene.add(g); BLT.pool.push({g:g, b:null}); }
  }
  function loose(g){
    boltBuild();
    const slot=BLT.pool.find(q=>!q.b) || BLT.pool.reduce((a, q)=>(!a || (q.b.stuck && q.b.t>a.b.t)) ? q : a, null);
    if(slot.b){ const i=BOLTS.indexOf(slot.b); if(i>=0) BOLTS.splice(i, 1); }
    aimRay(_o, _v1);
    const sp=spreadNow(), ph=Math.random()*Math.PI*2, th=sp*Math.sqrt(Math.random());
    _v2.set(0,1,0).cross(_v1).normalize(); _v3.copy(_v1).cross(_v2).normalize();
    _d.copy(_v1).addScaledVector(_v2, Math.tan(th)*Math.cos(ph)).addScaledVector(_v3, Math.tan(th)*Math.sin(ph)).normalize();
    // from the rail (from behind you, the muzzle in your hands) toward the point under the crosshair, so close in it lands
    // where you look and only the drop takes it low further off
    const aimT=Math.max(3, Math.min(60, rayWorld(_o, _d, g.range).t));
    const tx=_o.x+_d.x*aimT, ty=_o.y+_d.y*aimT, tz=_o.z+_d.z*aimT;
    let sx=_o.x+_v1.x*0.45, sy=_o.y+_v1.y*0.45-0.05, sz=_o.z+_v1.z*0.45;
    if(TPG.on){ sx=TPG.mw.x; sy=TPG.mw.y; sz=TPG.mw.z; }
    let dx=tx-sx, dy=ty-sy, dz=tz-sz; const L=Math.hypot(dx, dy, dz)||1; dx/=L; dy/=L; dz/=L;
    const b={q:slot, x:sx, y:sy, z:sz, vx:dx*BOLT_V, vy:dy*BOLT_V, vz:dz*BOLT_V, t:0, n:0, hit:new Set(), stuck:false, lying:false};
    slot.b=b; slot.g.visible=true; BOLTS.push(b); boltPose(b);
    for(const zb of ZS) if(zb.live && zb.state!=="dead" && Math.hypot(zb.x-player.pos.x, zb.z-player.pos.z)<9) zb.alert=true;
  }
  function boltPose(b){ const v=Math.hypot(b.vx, b.vy, b.vz)||1; _d.set(b.vx/v, b.vy/v, b.vz/v);
    b.q.g.position.set(b.x, b.y, b.z); b.q.g.quaternion.setFromUnitVectors(_rz, _d); }
  function boltDrop(b, x, z, y){
    // a bolt that went through one of them: down on the ground by it, lying along the way it flew
    b.stuck=true; b.lying=true; b.t=0; const fy=surfaceY(x, z, y+0.6);
    b.x=x; b.z=z; b.y=fy+0.012; const h=Math.hypot(b.vx, b.vz)||1; b.vx/=h; b.vz/=h; b.vy=0; boltPose(b);
    b.q.g.rotateZ(Math.random()*6.28);
  }
  function updateBolts(dt){
    const px=player.pos.x, pz=player.pos.z, py=player.feetY;
    for(let i=BOLTS.length-1;i>=0;i--){ const b=BOLTS[i];
      b.t+=dt;
      if(b.stuck){
        // stuck where it went in, or lying: walk over it and it is yours again
        if(!Z.dead && Math.abs(b.x-px)<1.3 && Math.abs(b.z-pz)<1.3 && Math.hypot(b.x-px, b.z-pz)<1.3 && b.y-py<2.0 && py-b.y<1.2 && S.ammo.BOLTS<AMMO_MAX.BOLTS){
          S.ammo.BOLTS++; snd.pick(0); feed("+1 BOLT", "#e8c860"); b.q.b=null; b.q.g.visible=false; BOLTS.splice(i, 1); continue; }
        if(b.t>60 || Math.hypot(b.x-px, b.z-pz)>180){ b.q.b=null; b.q.g.visible=false; BOLTS.splice(i, 1); }
        continue; }
      const v=Math.hypot(b.vx, b.vy, b.vz), L=v*dt;
      _o.set(b.x, b.y, b.z); _d.set(b.vx/v, b.vy/v, b.vz/v);
      const W=rayWorld(_o, _d, L+0.05); let endT=W.what ? W.t : Infinity, pane=null;
      const GH=glassRay(_o, _d, Math.min(endT, L+0.05)); if(GH && !GH.P.broke && GH.t<endT){ endT=GH.t; pane=GH.P; }
      // the dead on this stretch, nearest first: through the first and into the second
      const H=[];
      for(const zb of ZS){ if(!zb.live || zb.state==="dead" || b.hit.has(zb) || Math.abs(zb.x-b.x)>L+2 || Math.abs(zb.z-b.z)>L+2) continue;
        const h=rayZombie(_o, _d, zb, Math.min(endT, L)); if(h) H.push({zb:zb, t:h.t, head:h.head}); }
      H.sort((a, c)=>a.t-c.t);
      let done=false;
      for(const h of H){ const g=GUN("crossbow");
        _v3.copy(_o).addScaledVector(_d, h.t); _v2.copy(_d);
        hurtZombie(h.zb, g.dmg*(h.head ? g.head : 1)*(1-b.n*0.3), h.head, _v3, _v2); b.hit.add(h.zb); b.n++; S.hitT=0.14;
        if(b.n>=(g.pierce||1)){ boltDrop(b, h.zb.x+_d.x*0.4, h.zb.z+_d.z*0.4, h.zb.y); done=true; break; } }
      if(done) continue;
      if(endT<=L+0.05){
        if(pane){ hitGlass(pane, _o, _d, endT, 1); if(pane.broke){ b.x+=_d.x*(endT+0.1); b.y+=_d.y*(endT+0.1); b.z+=_d.z*(endT+0.1); continue; }
          boltDrop(b, b.x+_d.x*(endT-0.3), b.z+_d.z*(endT-0.3), b.y-0.5); continue; }
        // in: a third of it buried in what it met, standing out the way it came
        b.x+=_d.x*(endT+0.12); b.y+=_d.y*(endT+0.12); b.z+=_d.z*(endT+0.12); boltPose(b); b.stuck=true; b.t=0;
        _v1.copy(_o).addScaledVector(_d, endT-0.03); dust.puff(_v1, W.what==="ground"); snd.tink(b.x, b.z); continue; }
      b.x+=b.vx*dt; b.y+=b.vy*dt; b.z+=b.vz*dt; b.vy-=BOLT_G*dt; boltPose(b);
      if(b.t>4){ boltDrop(b, b.x, b.z, b.y); }
    }
  }
  function stopBolts(){ for(const b of BOLTS){ b.q.b=null; b.q.g.visible=false; } BOLTS.length=0; }

  /* ---- the chainsaw: held at the hip, idling while it is in your hands; held down it revs and cuts whatever of them is
     within a long arm's reach in front of you, every twentieth of a second, holding them where they stand while it is in
     them (they reel, and cannot reach you). It burns its mix (the GAS) as it runs flat out, and it is loud: the dead for
     forty metres round come to it. ---- */
  const SAW={rev:0, cut:0, tick:0, run:false, bog:0};
  /* (round 59) What it reaches is the bar itself: a line from a hand's width in front of your chest out along where you
     look, up or down, to the bar's nose (g.range from the chest, cut short by a wall or a car), fat by the chain's own
     reach, against each of them as a body (a capsule from the shins to the crown, or along the ground if it is down).
     The nearest one it touches takes the cut in full; one behind it, the bar's far end, a little. */
  const _sc0=new T.Vector3(), _sc1=new T.Vector3(), _scz0=new T.Vector3(), _scz1=new T.Vector3(), _scd=new T.Vector3(), _sco=new T.Vector3();
  function sawCut(g, use){
    SAW.tick++; SAW.rev=1;
    if(SAW.tick%2===0) S.mag[g.id]=Math.max(0, S.mag[g.id]-use);
    aimRay(_sco, _scd);
    // (from the chest, not the eye: the saw is held at the hip; looking down brings the bar down with you, though never past
    //  the shins, and never up over the head)
    const dy=clamp(_scd.y, -0.85, 0.45), hl=Math.hypot(_scd.x, _scd.z)||1; _scd.set(_scd.x/hl*Math.sqrt(1-dy*dy), dy, _scd.z/hl*Math.sqrt(1-dy*dy));
    _sc0.set(player.pos.x, player.feetY+1.12, player.pos.z).addScaledVector(_scd, 0.30);
    const reach=Math.min(g.range, rayWorld(_sc0, _scd, g.range, true).t);
    _sc1.copy(_sc0).addScaledVector(_scd, Math.max(0.05, reach));
    const hits=[];
    for(const zb of ZS){ if(!zb.live || zb.state==="dead") continue;
      if(Math.hypot(zb.x-player.pos.x, zb.z-player.pos.z)>g.range+1.6) continue;
      const lie=zb.down || zb.fly;
      if(lie){ const fx=Math.sin(zb.yaw), fz=Math.cos(zb.yaw); _scz0.set(zb.x-fx*0.2, zb.y+0.18, zb.z-fz*0.2); _scz1.set(zb.x+fx*1.5, zb.y+0.22, zb.z+fz*1.5); }
      else { _scz0.set(zb.x, zb.y+0.30, zb.z); _scz1.set(zb.x, zb.y+1.70*zb.h, zb.z); }
      const r=segSeg(_sc0, _sc1, _scz0, _scz1);
      if(r.d>(zb.kind==="brute" ? 0.42 : 0.33)+0.07) continue;
      hits.push({zb:zb, s:r.s}); }
    hits.sort((a, b)=>a.s-b.s);
    let any=false;
    for(let k=0;k<hits.length && k<2;k++){ const zb=hits[k].zb, at=reach*hits[k].s;
      _v2.copy(_scd).setY(0).normalize(); _v3.copy(_sc0).addScaledVector(_scd, at);
      if(!clearLine(player.pos.x, player.feetY+1.1, player.pos.z, _v3.x, _v3.y, _v3.z)) continue;
      const dmg=(zb.kind==="brute" ? 6 : 9)*(k ? 0.35 : 1);
      zb.hp-=dmg; zb.alert=true; zb.atk=0; zb.hitT=Math.max(zb.hitT, 0.22); zb.cd=Math.max(zb.cd, 0.3);
      if(!zb.down){ zb.kx+=_v2.x*0.03; zb.kz+=_v2.z*0.03; }
      if(Math.random()<(k ? 0.15 : 0.4)) blood.burst(_v3, _v2, 7, 1.2);
      if(Math.random()<0.12) snd.flesh(zb.x, zb.z);
      if(zb.hp<=0){ blood.burst(_v3, _v2, 30, 1.8); blood.mist(_v3, 1.4); killZombie(zb, false, _v2, {bonus:5}); }
      any=true; }
    if(any){ SAW.cut=0.12; SAW.bog=0.12; S.hitT=0.06; S.shake=Math.min(0.5, S.shake+0.04); }
    else if(reach<g.range-0.05 && SAW.tick%3===0){ SAW.bog=0.08; S.shake=Math.min(0.3, S.shake+0.015); }       // (the bar on a wall or a car: it chatters, and cuts nothing)
    if(SAW.tick%10===0) for(const zb of ZS) if(zb.live && zb.state!=="dead" && Math.hypot(zb.x-player.pos.x, zb.z-player.pos.z)<40) zb.alert=true;
  }
  function updateSaw(dt){
    const g=G(), held=g.saw && S.switchT<=0 && !Z.dead && !atGame() && !droneMode && !driving && !seated && !(typeof BOAT!=="undefined" && BOAT.on);
    SAW.run=held && S.mag.saw>0;
    SAW.rev=Math.max(0, SAW.rev-dt*2.5); SAW.cut=Math.max(0, SAW.cut-dt); SAW.bog=Math.max(0, SAW.bog-dt);
    if(!(S.fireHeld && SAW.run && !S.reloading)) SAW.rev=Math.min(SAW.rev, 0.6);
    snd.saw(SAW.run ? (SAW.cut>0 ? 3 : SAW.rev>0.6 ? 2 : 1) : 0);
    // (the chain runs only on the throttle: the clutch holds it still at idle, and it slows against what it is in)
    if(SAW.run && SAW.rev>0.6){ SAW.ph=((SAW.ph||0)+dt*(SAW.bog>0 ? 26 : 60))%4;
      const k=Math.floor(SAW.ph); if(PMAT.sawTeeth && k!==SAW.shown){ SAW.shown=k; for(const sets of PMAT.sawTeeth) sets.forEach((m, i)=>{ m.visible=i===k; }); } }
  }
  function stopSaw(){ SAW.rev=0; SAW.cut=0; SAW.run=false; snd.saw(0); }

  /* ---- the troopers: now and then a cruiser, or two or three in a line, comes down I-79 flat out with its bar going and
     its siren wailing, both ways, lane to lane round you or your car, through any of them on the road (14e's cruiser:
     standingVehicle, cruiserKit, flashBar, _carLamps). Only while you are within sight of the road. ---- */
  const COPS=[]; let _sir=null;
  const COP_X=(HWY.nb+HWY.sb)/2;
  function buildCops(){
    if(COPS.length || typeof cruiserKit!=="function") return;
    for(let i=0;i<4;i++){
      const V=standingVehicle(0, "#80858a", COP_X, 0, 0, 0), kit=cruiserKit(V);
      V.g.visible=false; const lit=_carLamps(V.g, V.lamps);
      const col={x0:0, x1:0, z0:0, z1:0, y0:-900, y1:-899, ob:{cx:0, cz:0, c:1, s:0, hx:V.S.hw||0.95, hz:2.4}}; COL_DYN.push(col);
      const lamp={x:0, y:-50, z:0, color:0xff2418, intensity:3.0, dist:18, decay:1.8, mod:{v:0}, under:false}; LAMPS.push(lamp);
      COPS.push({V:V, kit:kit, lit:lit, col:col, lamp:lamp, on:false, x:0, z:0, tx:0, dir:1, sp:0, want:0, lane:0, hitT:0, past:false}); }
  }
  function hideCop(c){ c.on=false; c.V.g.visible=false; c.col.y0=-900; c.col.y1=-899; c.lamp.mod.v=0; }
  // a run: one, two or three of them, the same way, the same lane, thirty metres apart, coming up behind where you are
  function copRun(){
    const pz=player.pos.z, free=COPS.filter(c=>!c.on); if(!free.length) return;
    const n=Math.min(free.length, Math.random()<0.5 ? 1 : Math.random()<0.7 ? 2 : 3), dir=Math.random()<0.5 ? -1 : 1, lane=Math.random()<0.6 ? 1 : 0;
    const sp=36+Math.random()*8, z0=clamp(pz-dir*(460+Math.random()*80), HWY.endN+60, HWY.endS-60);
    for(let k=0;k<n;k++){ const c=free[k]; c.on=true; c.dir=dir; c.lane=lane; c.x=c.tx=laneX(dir, lane); c.z=z0-dir*k*(28+Math.random()*10);
      c.sp=c.want=sp-k*0.5; c.hitT=0; c.past=false; c.V.g.visible=true; c.ph=Math.random(); }
    feed("SIRENS ON I-79", "#8fb4ff");
  }
  // the ways across its side of the road it may go: its two lanes, and the right shoulder
  function copXs(dir){ return [laneX(dir, 0), laneX(dir, 1), dir<0 ? NB_X1-HWY.shR*0.5 : SB_X0+HWY.shR*0.5]; }
  function updateCops(dt, now, dark){
    if(!COPS.length) return;
    const px=player.pos.x, pz=player.pos.z;
    // a run every so often, while you are near enough the road to see it
    S.copT=(S.copT===undefined ? 9 : S.copT)-dt;
    if(S.copT<=0){ S.copT=16+Math.random()*22; if(Math.abs(px-COP_X)<520 && !COPS.some(c=>c.on)) copRun(); }
    // what is in the road: you, or the car you are in, and how fast that is going along it
    const you=driving ? driving.veh.body.position : player.pos, yv=driving ? driving.veh.body.velocity.z : 0;
    let near=null, nd=1e9;
    for(const c of COPS){ if(!c.on) continue;
      // keep clear of you: the lane you are in, ahead, is no lane for it; a clear one if there is one, else slow to your pace
      const ahead=c.dir*(you.z-c.z), xs=copXs(c.dir);
      const blocked=(x)=>ahead>-3 && ahead<150 && Math.abs(you.x-x)<2.3;
      if(blocked(c.tx)){ let best=null; for(const x of xs) if(!blocked(x) && (best===null || Math.abs(x-c.x)<Math.abs(best-c.x))) best=x;
        if(best!==null) c.tx=best; }
      c.want=(blocked(c.tx) && ahead<60) ? Math.max(4, yv*c.dir) : 40;
      // and the one ahead of it in a run, it keeps its distance from
      for(const o of COPS){ if(o===c || !o.on || o.dir!==c.dir) continue; const g=c.dir*(o.z-c.z); if(g>0 && g<22 && Math.abs(o.x-c.x)<2) c.want=Math.min(c.want, o.sp*0.95); }
      c.sp+=clamp(c.want-c.sp, -14*dt, 6*dt);
      const vx=clamp(c.tx-c.x, -5, 5); c.x+=clamp(c.tx-c.x, -5*dt, 5*dt);
      c.z+=c.dir*c.sp*dt;
      // gone: well past you, or at the end of the road
      if(c.dir*(c.z-pz)>520 || c.z<HWY.endN+30 || c.z>HWY.endS-30){ hideCop(c); continue; }
      const y=roadY(c.z)+0.02, head=Math.atan2(vx, c.dir*Math.max(c.sp, 4)), fz=Math.cos(head), fx=Math.sin(head);
      const g=c.V.g; g.position.set(c.x, y, c.z); g.rotation.y=head; g.rotation.x=-Math.atan((roadY(c.z+fz)-roadY(c.z-fz))/2);
      // its footprint, for your car (06's turned rectangle)
      const o=c.col.ob; o.cx=c.x; o.cz=c.z; o.c=fz; o.s=fx; const hx=Math.abs(fz)*o.hx+Math.abs(fx)*o.hz, hz=Math.abs(fx)*o.hx+Math.abs(fz)*o.hz;
      c.col.x0=c.x-hx; c.col.x1=c.x+hx; c.col.z0=c.z-hz; c.col.z1=c.z+hz; c.col.y0=y; c.col.y1=y+1.45;
      // the bar, the lamps, and at night red and blue thrown on the road round it
      const f=flashBar(c.kit, now+c.ph, true, dark);
      for(const L of c.lit){ L.s.visible=dark>0.04; if(dark>0.04) L.s.material.opacity=L.soft ? dark*(L.head ? 0.34 : 0.22) : dark*(L.head ? 0.98 : 0.8); }
      c.lamp.x=c.x; c.lamp.y=y+2.2; c.lamp.z=c.z; c.lamp.mod.v=f ? 1 : 0; c.lamp.color=f>0 ? 0xff2418 : 0x2a5cff;
      // through any of them in its way
      for(const zb of ZS){ if(!zb.live || zb.state==="dead" || Math.abs(zb.y-y)>2) continue;
        const dx=zb.x-c.x, dz=zb.z-c.z, lz=dx*fx+dz*fz, lx=dx*fz-dz*fx;
        if(Math.abs(lx)>1.2 || Math.abs(lz)>2.5) continue;
        const sp=c.sp; _v2.set(fx, 0, fz); _v3.set(zb.x, zb.y+1.0, zb.z); blood.burst(_v3, _v2, 30, 1.9); blood.mist(_v3, 1.5); snd.flesh(zb.x, zb.z);
        killZombie(zb, false, _v2, {cops:true, fly:fling(fx, fz, Math.min(24, sp*0.7), Math.min(4.4, 1.1+sp*0.1), 1, (Math.random()-0.5)*2)});
        c.sp*=0.94; }
      // a whoosh going by
      const d=Math.hypot(c.x-camera.position.x, c.z-camera.position.z);
      if(d<18 && !c.past){ c.past=true; const a=AC(); if(a){ const q=pv(c.x, c.z, 300); noiseHit(a, a.currentTime, 0.7, "lowpass", 700, 0.7, 0.35*q.v+0.05, q.pan, true); } }
      if(d<nd){ nd=d; near=c; }
    }
    siren(near, dt);
  }
  // the siren: one voice for the nearest, a long wail far off and a quick yelp close, pitched up coming and down going
  function siren(c, dt){
    const a=AC();
    if(!a){ return; }
    if(!c){ if(_sir){ _sir.g.gain.setTargetAtTime(0, a.currentTime, 0.4); _sir.t+=dt; if(_sir.t>2){ try{ _sir.o.stop(); _sir.o2.stop(); }catch(e){} _sir=null; } } return; }
    if(!_sir){ const o=a.createOscillator(), o2=a.createOscillator(); o.type="square"; o2.type="sawtooth";
      const lp=a.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=2400; const g=a.createGain(); g.gain.value=0;
      const p=a.createStereoPanner ? a.createStereoPanner() : null;
      o.connect(lp); o2.connect(lp); lp.connect(g); if(p){ g.connect(p); p.connect(AUDIO.outLP()); } else g.connect(AUDIO.outLP());
      o.start(); o2.start(); _sir={o:o, o2:o2, g:g, p:p, ph:0, t:0}; }
    _sir.t=0;
    const cx=camera.position.x, cz=camera.position.z, dx=c.x-cx, dz=c.z-cz, d=Math.hypot(dx, dz)+0.01;
    const vr=(c.dir*c.sp*dz)/d, dop=343/(343+vr);                         // (+ going away)
    const yelp=d<140, per=yelp ? 0.32 : 4.2; _sir.ph=(_sir.ph+dt/per)%1;
    const u=yelp ? (_sir.ph<0.5 ? _sir.ph*2 : 2-_sir.ph*2) : 0.5-0.5*Math.cos(_sir.ph*Math.PI*2), fr=(650+620*u)*dop;
    _sir.o.frequency.setTargetAtTime(fr, a.currentTime, 0.02); _sir.o2.frequency.setTargetAtTime(fr*1.005, a.currentTime, 0.02);
    const q=pv(c.x, c.z, 26000); _sir.g.gain.setTargetAtTime(0.05*q.v, a.currentTime, 0.1); if(_sir.p) _sir.p.pan.setTargetAtTime(q.pan, a.currentTime, 0.1);
  }
  function stopCops(){ for(const c of COPS) hideCop(c); const a=AC(); if(_sir && a){ _sir.g.gain.setTargetAtTime(0, a.currentTime, 0.1); try{ _sir.o.stop(a.currentTime+0.5); _sir.o2.stop(a.currentTime+0.5); }catch(e){} } _sir=null; S.copT=9; }

  /* ---- a horde: at each new threat level from the second, a pack of them all from one way, with warning ---- */
  function compass(a){ const h=Math.atan2(Math.sin(a), -Math.cos(a)), k=Math.round(((h+Math.PI*2)%(Math.PI*2))/(Math.PI/4))%8;
    return ["NORTH","NORTH-EAST","EAST","SOUTH-EAST","SOUTH","SOUTH-WEST","WEST","NORTH-WEST"][k]; }
  function startHorde(lv){
    const a=Math.random()*Math.PI*2; S.horde={a:a, n:4+lv*2, t:2.5, tries:0};
    banner("A HORDE", "COMING FROM THE "+compass(a)); snd.horde(a);
  }
  function updateHorde(dt){
    const H=S.horde; if(!H || Z.dead) return;
    H.t-=dt; if(H.t>0) return; H.t=0.45;
    const px=player.pos.x, pz=player.pos.z, py=player.feetY;
    for(let k=0;k<8;k++){ const a=H.a+(Math.random()-0.5)*0.9, r=42+Math.random()*22, x=px+Math.sin(a)*r, z=pz+Math.cos(a)*r, y=okSpot(x, z, py);
      if(y===null || Math.abs(y-py)>8 || edgeBetween(px, pz, x, z)) continue;
      const zb=spawnZombie(x, z, y, pickKind(), a+Math.PI); if(zb) zb.alert=true; H.n--; break; }
    if(H.n<=0 || ++H.tries>80) S.horde=null;
  }

  function hurtPlayer(n, fx, fz){
    if(droneMode && Z.t-DG.warned>4){ DG.warned=Z.t; feed("THEY'RE AT YOU · I BRINGS THE DRONE DOWN", "#e0402a"); }
    if(Z.dead) return;
    if(Z.god){ S.dmgFlash=Math.min(0.3, S.dmgFlash+n/90); S.shake=Math.min(0.35, S.shake+n/70); if(typeof YOU!=="undefined") YOU.hit(fx, fz, n*0.5); return; }     // (NINELIVES: you feel it, it takes nothing)
    Z.hp=Math.max(0, Z.hp-n); S.dmgFlash=Math.min(0.75, S.dmgFlash+n/40); S.shake=Math.min(1, S.shake+n/25);
    // from which side, on the screen
    const a=Math.atan2(fx-player.pos.x, fz-player.pos.z), view=Math.atan2(-Math.sin(player.yaw), -Math.cos(player.yaw));
    S.dmgDir=-wrapA(a-view); S.dmgDirT=1.4;
    _v3.set(player.pos.x, player.feetY+1.2, player.pos.z); _v2.set(player.pos.x-fx, 0, player.pos.z-fz).normalize(); blood.burst(_v3, _v2, 6, 0.6);
    if(typeof YOU!=="undefined") YOU.hit(fx, fz, n);                          // (seen from behind you, the body takes it: 17b)
    snd.hurt();
    if(Z.hp<=0) die();
  }
  function loadBest(){ try{ return JSON.parse(localStorage.getItem("restarea.zombies.best")||"null"); }catch(e){ return null; } }
  function saveBest(b){ try{ localStorage.setItem("restarea.zombies.best", JSON.stringify(b)); }catch(e){} }
  function die(){
    Z.dead=true; S.deadT=0; S.fireHeld=false; S.aimHeld=false; S.aimOn=false; S.horde=null;
    const best=loadBest(); Z.newBest=!S.cheated && (!best || Z.score>best.score); if(Z.newBest) saveBest({score:Z.score, t:Z.t, kills:Z.kills}); Z.best=Z.newBest ? null : best;
    if(driving) exitCar(); if(seated) standUp(); if(droneMode) setDrone(false);
    hud.dead(true); snd.die(player.pos.x, player.pos.z, true);
  }

  /* ======================================================================
     THE GUNS
     ====================================================================== */
  const G=()=>GUN(S.cur);
  // at a game (a cabinet, the tables, the oche, a disc, a bag, a ball) the gun is put away: not drawn, not fired
  const atGame=()=>[typeof CABS!=="undefined" && CABS, typeof RAIDERS!=="undefined" && RAIDERS, typeof HOCKEY!=="undefined" && HOCKEY,
    typeof HOOPS!=="undefined" && HOOPS, typeof DOZER!=="undefined" && DOZER, typeof DARTS!=="undefined" && DARTS, typeof DGOLF!=="undefined" && DGOLF,
    typeof CORN!=="undefined" && CORN, typeof YARDHOOP!=="undefined" && YARDHOOP, typeof LDARTS!=="undefined" && LDARTS, typeof FUN!=="undefined" && FUN,
    typeof WHACK!=="undefined" && WHACK, typeof SKEE!=="undefined" && SKEE, typeof FW!=="undefined" && FW].some(g=>g && g.on) || (typeof DOGBALL!=="undefined" && DOGBALL.held);
  Z.stowed=atGame;
  function spreadNow(){
    const g=G(), mv=player.moving ? (keys.KeyQ ? 0.06 : (keys.ShiftLeft||keys.ShiftRight) ? 0.025 : 0.01) : 0;
    return lerp(g.spread, g.ads, S.ads)+mv*(1-S.ads*0.7)+S.bloom;
  }
  /* ---- glass: a shot into a pane stops there and cracks it, a few more and it goes, in a shower of pieces, and the
     opening is open; shots go on through it. 01's GLASS_PANES is every pane baked (the windows, the doors' lights, the
     cases); broken, a pane's run of vertices in its merged mesh is pulled to a point, and put back when the run ends. ---- */
  let _gGrid=null; const BROKEN=[], _gp=new T.Vector3(), _gq=new T.Vector3();
  function glassGrid(){ if(_gGrid) return _gGrid; _gGrid=new Map();
    for(const P of (typeof GLASS_PANES!=="undefined" ? GLASS_PANES : [])){ const r=Math.max(P.hu, P.hv);
      for(let gx=Math.floor((P.c.x-r)/8); gx<=Math.floor((P.c.x+r)/8); gx++) for(let gz=Math.floor((P.c.z-r)/8); gz<=Math.floor((P.c.z+r)/8); gz++){
        const k=gx+":"+gz; let L=_gGrid.get(k); if(!L) _gGrid.set(k, L=[]); L.push(P); } }
    return _gGrid; }
  function glassRay(o, d, tmax){
    const Gd=glassGrid(); let best=null, bt=tmax; const seen=new Set();
    for(let t=0; t<=bt+8; t+=4){ const L=Gd.get(Math.floor((o.x+d.x*t)/8)+":"+Math.floor((o.z+d.z*t)/8)); if(!L) continue;
      for(const P of L){ if(seen.has(P)) continue; seen.add(P);
        const dn=d.dot(P.n); if(Math.abs(dn)<1e-4) continue;
        const tt=_gp.copy(P.c).sub(o).dot(P.n)/dn; if(tt<0.05 || tt>=bt) continue;
        _gp.copy(o).addScaledVector(d, tt).sub(P.c);
        if(Math.abs(_gp.dot(P.u))>P.hu || Math.abs(_gp.dot(P.v))>P.hv) continue;
        bt=tt; best=P; } }
    return best ? {P:best, t:bt} : null;
  }
  const glassFX={cracks:[], ci:0, shards:[], si:0, mat:null, geo:null};
  function crackTex(seed){
    return signTex(256, 256, (c, W, H)=>{ const r=_trng(seed); c.clearRect(0, 0, W, H); c.strokeStyle="rgba(236,246,250,0.9)"; c.lineCap="round";
      const cx=W/2, cy=H/2, n=9+((r()*6)|0), ang=[];
      for(let k=0;k<n;k++) ang.push(k/n*Math.PI*2+(r()-0.5)*0.5);
      for(const a0 of ang){ let x=cx, y=cy, a=a0; c.lineWidth=1.6; c.beginPath(); c.moveTo(x, y);
        const L=W*(0.30+r()*0.18); for(let s=0;s<L;s+=8){ a+=(r()-0.5)*0.35; x+=Math.cos(a)*8; y+=Math.sin(a)*8; c.lineTo(x, y); } c.stroke(); }
      c.lineWidth=1.1;
      for(const R of [W*0.07, W*0.16, W*0.27]) for(let k=0;k<n;k++){ if(r()<0.35) continue; const a=ang[k], b=ang[(k+1)%n]+(k+1===n ? Math.PI*2 : 0), rr=R*(0.85+r()*0.3);
        c.beginPath(); c.moveTo(cx+Math.cos(a)*rr, cy+Math.sin(a)*rr); c.lineTo(cx+Math.cos((a+b)/2)*rr*1.06, cy+Math.sin((a+b)/2)*rr*1.06); c.lineTo(cx+Math.cos(b)*rr, cy+Math.sin(b)*rr); c.stroke(); }
      c.fillStyle="rgba(240,248,252,0.95)"; c.beginPath(); c.arc(cx, cy, 4, 0, Math.PI*2); c.fill(); });
  }
  function glassBuild(){
    if(glassFX.mat) return;
    const texs=[crackTex(11), crackTex(29), crackTex(47)];
    const mats=texs.map(t=>new T.MeshStandardMaterial({map:t, transparent:true, depthWrite:false, side:T.DoubleSide, roughness:0.25, metalness:0.2,
      polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2}));
    for(let k=0;k<48;k++){ const m=new T.Mesh(new T.PlaneGeometry(1, 1), mats[k%3]); m.visible=false; scene.add(m); glassFX.cracks.push(m); }
    glassFX.mat=new T.MeshStandardMaterial({color:0xd6ecf2, transparent:true, opacity:0.6, roughness:0.05, metalness:0.55, side:T.DoubleSide});
    for(let k=0;k<140;k++){ const g=new T.BufferGeometry(), a=0.03+Math.random()*0.07, b=0.02+Math.random()*0.06;
      g.setAttribute("position", new T.BufferAttribute(new Float32Array([0,0,0, a,0.004,b*0.3, b*0.4,-0.003,a]), 3)); g.computeVertexNormals();
      const m=new T.Mesh(g, glassFX.mat); m.visible=false; scene.add(m); glassFX.shards.push({m:m, vx:0, vy:0, vz:0, w:new T.Vector3(), t:0, rest:false}); }
  }
  function hitGlass(P, o, d, t, dmg){
    glassBuild();
    _gp.copy(o).addScaledVector(d, t);
    P.hp-=dmg;
    if(P.hp<=0){ shatter(P, d); return; }
    snd.glassHit(_gp.x, _gp.z);
    // a crack where it went in, on your side of the pane, bigger as they join
    const side=d.dot(P.n)<0 ? 1 : -1, m=glassFX.cracks[glassFX.ci++%glassFX.cracks.length];
    if(m.userData.pane){ const L=m.userData.pane.cracks, j=L.indexOf(m); if(j>=0) L.splice(j, 1); }
    const sz=clamp(Math.min(P.hu, P.hv)*1.5, 0.22, 0.85)*(1+0.3*P.cracks.length);
    m.position.copy(_gp).addScaledVector(P.n, side*0.007); _gq.copy(m.position).addScaledVector(P.n, side); m.lookAt(_gq);
    m.rotateZ(Math.random()*6.28); m.scale.setScalar(sz); m.visible=true; m.userData.pane=P; P.cracks.push(m);
    for(let k=0;k<3;k++) shard(_gp.x, _gp.y, _gp.z, d.x*1.2+(Math.random()-0.5), 0.6+Math.random(), d.z*1.2+(Math.random()-0.5));
  }
  function shard(x, y, z, vx, vy, vz){
    const s=glassFX.shards[glassFX.si++%glassFX.shards.length]; s.m.position.set(x, y, z); s.vx=vx; s.vy=vy; s.vz=vz;
    s.w.set((Math.random()-0.5)*20, (Math.random()-0.5)*20, (Math.random()-0.5)*20); s.t=0; s.rest=false; s.m.visible=true;
  }
  function shatter(P, d){
    P.broke=true; for(const m of P.cracks){ m.visible=false; m.userData.pane=null; } P.cracks=[];
    const A=P.mesh.geometry.attributes.position;
    if(!P.orig){ P.orig=new Float32Array(P.nv*3); for(let i=0;i<P.nv;i++){ P.orig[i*3]=A.getX(P.v0+i); P.orig[i*3+1]=A.getY(P.v0+i); P.orig[i*3+2]=A.getZ(P.v0+i); } }
    const x0=A.getX(P.v0), y0=A.getY(P.v0), z0=A.getZ(P.v0); for(let i=0;i<P.nv;i++) A.setXYZ(P.v0+i, x0, y0, z0); A.needsUpdate=true;
    BROKEN.push(P);
    // the pieces: most of them on, the way the shot went, the rest falling where they were
    const n=clamp(Math.round(P.hu*P.hv*70), 10, 40);
    for(let k=0;k<n;k++){ const a=(Math.random()*2-1)*P.hu, b=(Math.random()*2-1)*P.hv;
      _gp.copy(P.c).addScaledVector(P.u, a).addScaledVector(P.v, b); const f=Math.random()<0.7 ? 1.5+Math.random()*2.5 : 0.2;
      shard(_gp.x, _gp.y, _gp.z, d.x*f+(Math.random()-0.5)*0.8, d.y*f+Math.random()*0.8, d.z*f+(Math.random()-0.5)*0.8); }
    snd.shatter(P.c.x, P.c.z, Math.min(1, P.hu*P.hv*2.5+0.35));
  }
  function updateGlass(dt){
    for(const s of glassFX.shards){ if(!s.m.visible) continue; s.t+=dt;
      if(!s.rest){ s.vy-=9.8*dt; s.m.position.x+=s.vx*dt; s.m.position.y+=s.vy*dt; s.m.position.z+=s.vz*dt;
        s.m.rotation.x+=s.w.x*dt; s.m.rotation.y+=s.w.y*dt; s.m.rotation.z+=s.w.z*dt;
        const g=surfaceY(s.m.position.x, s.m.position.z, s.m.position.y+0.3);
        if(s.m.position.y<=g+0.004){ s.m.position.y=g+0.004; if(s.vy<-2 && Math.random()<0.5){ s.vy*=-0.2; s.vx*=0.4; s.vz*=0.4; } else { s.rest=true; s.m.rotation.x=0; s.m.rotation.z=0; } } }
      if(s.t>40) s.m.visible=false; }
  }
  function mendGlass(){
    for(const P of BROKEN){ const A=P.mesh.geometry.attributes.position; for(let i=0;i<P.nv;i++) A.setXYZ(P.v0+i, P.orig[i*3], P.orig[i*3+1], P.orig[i*3+2]); A.needsUpdate=true; P.broke=false; }
    BROKEN.length=0;
    for(const P of (typeof GLASS_PANES!=="undefined" ? GLASS_PANES : [])){ P.hp=3; P.cracks=[]; }
    for(const m of glassFX.cracks){ m.visible=false; m.userData.pane=null; }
    for(const s of glassFX.shards) s.m.visible=false;
  }
  /* ---- the flamethrower: a jet of burning fuel ten metres out, stopped by what it meets; what it reaches catches and burns
     on for a few seconds, running about in it; heat cracks glass and then breaks it; its light on everything round you ---- */
  const FL={sp:[], si:0, sm:[], mi:0, lamp:null, lamp2:null, t:0, burnT:0, roarT:0};
  function flameBuild(){
    if(FL.lamp) return;
    const tex=signTex(64, 64, (c, W, H)=>{ const g=c.createRadialGradient(W/2, H/2, 0, W/2, H/2, W/2); g.addColorStop(0, "rgba(255,236,200,0.85)"); g.addColorStop(0.3, "rgba(255,190,120,0.6)");
      g.addColorStop(0.65, "rgba(255,120,40,0.22)"); g.addColorStop(1, "rgba(255,70,10,0)"); c.fillStyle=g; c.fillRect(0, 0, W, H);
      const r=_trng(5); for(let k=0;k<30;k++){ c.fillStyle="rgba(255,255,255,"+(0.1+r()*0.2).toFixed(2)+")"; c.beginPath(); c.arc(W/2+(r()-0.5)*W*0.5, H/2+(r()-0.5)*H*0.5, 2+r()*5, 0, 7); c.fill(); } });
    for(let k=0;k<140;k++){ const m=new T.Sprite(new T.SpriteMaterial({map:tex, color:0xffa040, blending:T.AdditiveBlending, transparent:true, depthWrite:false, opacity:0}));
      m.visible=false; scene.add(m); FL.sp.push({s:m, v:new T.Vector3(), t:0, life:1, go:0, reach:10, big:1}); }
    // and the smoke off it, sooty, drawn over what is behind it (not added to it)
    const stex=signTex(64, 64, (c, W, H)=>{ const g=c.createRadialGradient(W/2, H/2, 0, W/2, H/2, W/2); g.addColorStop(0, "rgba(255,255,255,0.8)"); g.addColorStop(0.5, "rgba(255,255,255,0.4)");
      g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle=g; c.fillRect(0, 0, W, H); });
    for(let k=0;k<80;k++){ const m=new T.Sprite(new T.SpriteMaterial({map:stex, color:0x24201c, transparent:true, depthWrite:false, opacity:0}));
      m.visible=false; scene.add(m); FL.sm.push({s:m, v:new T.Vector3(), t:0, life:2}); }
    FL.lamp={x:0, y:-50, z:0, color:0xff8a3a, intensity:4.2, dist:15, decay:1.4, fire:true, mod:{v:0}, under:false}; LAMPS.push(FL.lamp);
    FL.lamp2={x:0, y:-50, z:0, color:0xff7a2a, intensity:3.0, dist:11, decay:1.5, fire:true, mod:{v:0}, under:false}; LAMPS.push(FL.lamp2);
  }
  function flameParticle(x, y, z, vx, vy, vz, life, reach, big){
    const p=FL.sp[FL.si++%FL.sp.length]; p.s.position.set(x, y, z); p.v.set(vx, vy, vz); p.t=0; p.life=life; p.go=0; p.reach=reach; p.big=big||1;
    p.s.visible=true; p.s.material.rotation=Math.random()*6.28; }
  function smokePuff(x, y, z, sz){
    const p=FL.sm[FL.mi++%FL.sm.length]; p.s.position.set(x, y, z); p.v.set((Math.random()-0.5)*0.5, 0.7+Math.random()*0.6, (Math.random()-0.5)*0.5);
    p.t=0; p.life=1.6+Math.random()*1.2; p.sz=sz||1; p.s.visible=true; p.s.material.rotation=Math.random()*6.28; }
  // the closest two points of segments a0-a1 and b0-b1: their distance, and how far along the first (0..1)
  const _sa=new T.Vector3(), _sb=new T.Vector3(), _sr=new T.Vector3();
  function segSeg(a0, a1, b0, b1){
    _sa.subVectors(a1, a0); _sb.subVectors(b1, b0); _sr.subVectors(a0, b0);
    const A=_sa.dot(_sa), E=_sb.dot(_sb), F=_sb.dot(_sr), C=_sa.dot(_sr), B=_sa.dot(_sb), D=A*E-B*B;
    let s2=D>1e-9 ? clamp((B*F-C*E)/D, 0, 1) : 0, t2=(B*s2+F)/E;
    if(t2<0){ t2=0; s2=clamp(-C/A, 0, 1); } else if(t2>1){ t2=1; s2=clamp((B-C)/A, 0, 1); }
    const dx=_sr.x+_sa.x*s2-_sb.x*t2, dy=_sr.y+_sa.y*s2-_sb.y*t2, dz=_sr.z+_sa.z*s2-_sb.z*t2;
    return {d:Math.hypot(dx, dy, dz), s:s2}; }
  const _fn=new T.Vector3(), _fw=new T.Vector3(), _fa=new T.Vector3(), _fb=new T.Vector3(), _fz0=new T.Vector3(), _fz1=new T.Vector3();
  // a zombie touched by the fire: alight for a while, and hurt (fire marks it: no blood, no knockback)
  function ignite(zb, dmg, dir){ _v3.set(zb.x, zb.y+1.0, zb.z); zb.burn=Math.max(zb.burn||0, 3.5); hurtZombie(zb, dmg, false, _v3, dir, true); }
  function flameOut(g){
    flameBuild();
    aimRay(_o, _v1);
    let reach=rayWorld(_o, _v1, g.range).t;
    // glass: it holds the fire back, and the heat cracks it and then breaks it
    const GH=glassRay(_o, _v1, reach+0.3);
    if(GH && !GH.P.broke){ reach=GH.t; GH.P.heat=(GH.P.heat||0)+1; if(GH.P.heat%8===0) hitGlass(GH.P, _o, _v1, GH.t, 1); }
    /* Where the jet starts: the nozzle as you see it. The gun is drawn in its own scene with its own camera (vm), so its
       tip is put on the screen by that camera and the jet starts on the world camera's ray through the same pixel, as
       far out as the tip is from the eye; and it is aimed at the point under the crosshair, so it leaves the nozzle and
       goes where you point. */
    const gm=vm.guns && vm.guns[g.id];
    let od=0.62;
    if(TPG.on) _fa.copy(TPG.mw);                                                    // (from behind you: the nozzle in your hands)
    else { if(gm && gm.visible){ gm.updateMatrixWorld(true); gm.userData.muzzle.getWorldPosition(_fn); od=Math.max(0.3, _fn.length());
      _fn.project(vm.cam); _fw.set(_fn.x, _fn.y, 0.5).unproject(camera).sub(camera.position).normalize(); }
    else _fw.copy(_v1).addScaledVector(_v2.set(0, 1, 0).cross(_v1).normalize(), -0.16).add(_v3.set(0, -0.2, 0)).normalize();
    _fa.copy(_o).addScaledVector(_fw, od); }                                         // the nozzle, in the world
    _fb.copy(_o).addScaledVector(_v1, reach);                                        // where the crosshair is on what it meets
    _v2.subVectors(_fb, _fa); const jl=Math.max(0.5, _v2.length()); _v2.divideScalar(jl);
    for(let k=0;k<3;k++){ const sp=12+Math.random()*3;
      flameParticle(_fa.x, _fa.y, _fa.z, _v2.x*sp+(Math.random()-0.5)*1.4, _v2.y*sp+(Math.random()-0.5)*1.0+0.3, _v2.z*sp+(Math.random()-0.5)*1.4, 0.55+Math.random()*0.25, jl, 1); }
    const L=Math.min(3.5, jl*0.6); FL.lamp.x=_fa.x+_v2.x*L; FL.lamp.y=_fa.y+_v2.y*L; FL.lamp.z=_fa.z+_v2.z*L; FL.t=0.12; FL.roarT=0.12;
    // what it reaches: the jet's line from the nozzle to what it meets, fattening from a hand wide to a metre and a half
    // across, against each of them as a body (a capsule from the shins to the top of the head, not one point at the chest)
    for(const zb of ZS){ if(!zb.live || zb.state==="dead") continue;
      if(Math.hypot(zb.x-_fa.x, zb.z-_fa.z)>jl+1.5) continue;
      const lie=zb.down || zb.fly;
      _fz0.set(zb.x, zb.y+(lie ? 0.15 : 0.25), zb.z); _fz1.set(zb.x, zb.y+(lie ? 0.45 : 1.75), zb.z);
      const r=segSeg(_fa, _fb, _fz0, _fz1);
      if(r.d<0.32+0.06+r.s*jl*0.11) ignite(zb, 6, _v2); }
    for(const zb of ZS) if(zb.live && zb.state!=="dead" && Math.hypot(zb.x-player.pos.x, zb.z-player.pos.z)<40) zb.alert=true;
  }
  function updateFlame(dt, now){
    if(!FL.lamp) return;
    // the jet and the burning
    for(const p of FL.sp){ if(!p.s.visible) continue; p.t+=dt; const u=p.t/p.life;
      if(u>=1){ p.s.visible=false; continue; }
      const st=p.v.length()*dt; p.go+=st;
      // (the jet's own fire, while it is still going: whatever of them it passes through catches, so what you see reach
      // one of them is what burns it, round a corner of the cone or at the end where it splashes)
      if(p.reach!==99 && u<0.75){ const P=p.s.position, rr=0.4+0.35*u;
        for(const zb of ZS){ if(!zb.live || zb.state==="dead" || (zb.flT||0)>now) continue;
          const lie=zb.down || zb.fly, top=zb.y+(lie ? 0.5 : 1.8);
          if(P.y<zb.y-0.1 || P.y>top+rr || Math.hypot(P.x-zb.x, P.z-zb.z)>0.3+rr) continue;
          zb.flT=now+0.12; ignite(zb, 3, p.v.clone().normalize()); } }
      if(p.go>p.reach && st>0){ p.v.multiplyScalar(0.15); p.v.y+=1.2; p.go=-1e9; }          // (it splashes on what it meets)
      // the fuel drops a little at first, then what burns goes up
      p.s.position.addScaledVector(p.v, dt); p.v.multiplyScalar(Math.max(0, 1-dt*1.2)); p.v.y+=(u<0.35 ? -2.5 : 2.6)*dt;
      const sc=(0.17+u*1.0)*p.big; p.s.scale.set(sc, sc, 1);
      p.s.material.color.setHex(0xffd99a).lerp(_c7.setHex(0xff6a18), Math.min(1, u*2.2));
      if(u>0.5) p.s.material.color.lerp(_c7.setHex(0x8a2208), (u-0.5)*1.6);
      p.s.material.opacity=Math.min(1, u/0.06)*Math.pow(1-u, 1.3)*0.6;
      if(u>0.55 && Math.random()<dt*3*p.big) smokePuff(p.s.position.x, p.s.position.y+0.2, p.s.position.z, p.big); }
    for(const p of FL.sm){ if(!p.s.visible) continue; p.t+=dt; const u=p.t/p.life;
      if(u>=1){ p.s.visible=false; continue; }
      p.s.position.addScaledVector(p.v, dt); p.v.y+=0.25*dt; const sc=(0.45+u*2.2)*p.sz; p.s.scale.set(sc, sc, 1);
      p.s.material.opacity=(u<0.18 ? u/0.18 : (1-u)/0.82)*0.34; }
    FL.t-=dt; FL.lamp.mod.v=FL.t>0 ? 0.75+0.25*Math.random() : Math.max(0, FL.lamp.mod.v-dt*6);
    // the dead burning: flames up off them, the nearest of them lighting what is round it
    let near=null, nd=1e9; FL.burnT-=dt; const emit=FL.burnT<=0; if(emit) FL.burnT=0.05;
    for(const zb of ZS){ if(!zb.live || !(zb.burn>0)) continue;
      zb.burn-=dt;
      if(zb.state!=="dead"){ zb.hp-=30*dt; zb.alert=true; if(zb.hp<=0){ _v3.set(0,0,-1); killZombie(zb, false, _v3, {bonus:5}); zb.burn=Math.min(zb.burn, 2.5); } }
      if(emit){ const lying=zb.state==="dead", by=lying ? 0.15 : 0.3+Math.random()*1.3;
        flameParticle(zb.x+(Math.random()-0.5)*(lying ? 1.2 : 0.4), zb.y+by, zb.z+(Math.random()-0.5)*(lying ? 1.2 : 0.4),
          (Math.random()-0.5)*0.4, 1.2+Math.random(), (Math.random()-0.5)*0.4, 0.45+Math.random()*0.3, 99, 0.55); }
      const d=Math.hypot(zb.x-player.pos.x, zb.z-player.pos.z); if(d<nd){ nd=d; near=zb; } }
    if(near && nd<40){ FL.lamp2.x=near.x; FL.lamp2.y=near.y+1.2; FL.lamp2.z=near.z; FL.lamp2.mod.v=0.7+0.3*Math.random(); } else FL.lamp2.mod.v=0;
    // the roar while it goes
    FL.roarT-=dt; snd.flame(FL.roarT>0);
  }
  function stopFlame(){ if(!FL.lamp) return; for(const p of FL.sp) p.s.visible=false; for(const p of FL.sm) p.s.visible=false; FL.lamp.mod.v=0; FL.lamp2.mod.v=0; FL.roarT=0; snd.flame(false); for(const zb of ZS) zb.burn=0; }
  function fire(){
    const g=G();
    if(Z.infAmmo){ S.mag[g.id]=g.mag; if(S.reloading){ S.reloading=false; S.reloadT=0; } }        // (BOTTOMLESS: always a full one)
    if(S.mag[g.id]<=0){ snd.click(); S.cool=0.25; S.fired=true; if(S.ammo[g.ammo]>0) startReload(); return; }
    if(S.reloading){ if(g.shells && S.mag[g.id]>0){ S.reloading=false; S.reloadT=0; } else return; }
    const use=Z.infAmmo ? 0 : 1;
    if(g.flame){ S.mag[g.id]-=use; S.cool=g.rate; flameOut(g); return; }
    if(g.saw){ S.cool=g.rate; sawCut(g, use); return; }
    if(g.bolt){ S.mag[g.id]-=use; S.cool=g.rate; S.fired=true; S.kick=g.kick; S.kickR=g.kick;
      player.pitch=clamp(player.pitch+g.climb*(1-S.ads*0.4), -1.15, 1.15); snd.gun("crossbow"); loose(g); return; }
    if(g.rocket){ S.mag[g.id]-=use; S.cool=g.rate; S.fired=true; S.flashT=0.09; S.kick=g.kick; S.kickR=g.kick; S.shake=Math.min(1, S.shake+0.35);
      launchRocket(g); player.pitch=clamp(player.pitch+g.climb*(1-S.ads*0.4), -1.15, 1.15); snd.gun("rocket"); return; }
    S.mag[g.id]-=use; S.cool=g.rate; S.cycle=g.rate; S.flashT=0.055; S.kick=g.kick; S.kickR=g.kick;
    if(!g.auto) S.fired=true;
    S.bloom=Math.min(0.05, S.bloom+(g.auto ? 0.004 : g.spread*0.4));
    player.pitch=clamp(player.pitch+g.climb*(0.7+Math.random()*0.6)*(1-S.ads*0.4), -1.15, 1.15);
    player.yaw+=(Math.random()-0.5)*g.climb*0.5;
    snd.gun(g.snd);
    aimRay(_o, _v1); _aimD.copy(_v1);
    const hits=new Map(), sp=spreadNow();
    // a pair of axes across the view, for the spread
    _v2.set(0,1,0).cross(_v1).normalize(); _v3.copy(_v1).cross(_v2).normalize();
    let tracerEnd=null;
    for(let p=0;p<g.pellets;p++){
      const th=sp*Math.sqrt(Math.random()), ph=Math.random()*Math.PI*2, tt=Math.tan(th);
      _d.copy(_v1).addScaledVector(_v2, tt*Math.cos(ph)).addScaledVector(_v3, tt*Math.sin(ph)).normalize();
      let W=rayWorld(_o, _d, g.range);
      // glass in the way: whole, it takes the shot; broken, the shot goes on through where it was
      const GH=glassRay(_o, _d, Math.min(g.range, W.t+0.45));
      if(GH){ if(!GH.P.broke){ hitGlass(GH.P, _o, _d, GH.t, g.glass||1); W={t:GH.t, what:"glass"}; }
        else if(W.t-GH.t<0.7){ const t0=GH.t+0.6; _gq.copy(_o).addScaledVector(_d, t0); const W2=rayWorld(_gq, _d, Math.max(0.1, g.range-t0)); W={t:t0+W2.t, what:W2.what}; } }
      const L=[];
      for(const zb of ZS){ if(!zb.live || zb.state==="dead") continue;
        if(Math.abs(zb.x-_o.x)>g.range+2 || Math.abs(zb.z-_o.z)>g.range+2) continue;
        const h=rayZombie(_o, _d, zb, W.t); if(h) L.push({zb:zb, t:h.t, head:h.head}); }
      L.sort((a,b)=>a.t-b.t);
      let n=0, endT=W.t;
      for(const h of L){ if(n>=(g.pierce||1)) break;
        const e=hits.get(h.zb)||{dmg:0, head:false, at:new T.Vector3(), dir:_d.clone()};
        e.dmg+=g.dmg*(h.head ? g.head : 1)*(1-n*0.25); e.head=e.head||h.head; e.at.copy(_o).addScaledVector(_d, h.t);
        hits.set(h.zb, e); n++; if(n>=(g.pierce||1)) endT=h.t; }
      if(n<(g.pierce||1) && W.what && W.what!=="glass"){ _v1.copy(_o).addScaledVector(_d, W.t-0.04); dust.puff(_v1, W.what==="ground"); }
      if(p===0) tracerEnd=_o.clone().addScaledVector(_d, Math.min(endT, g.range));
      _v1.copy(_aimD);
    }
    for(const [zb, e] of hits) hurtZombie(zb, e.dmg, e.head, e.at, e.dir);
    if(hits.size){ S.hitT=0.14; }
    if(tracerEnd && (g.id==="carbine" || g.id==="rifle")) fx.tracer(tracerEnd);
    // and every one of them for a long way round hears it
    const ear=g.id==="pistol" ? 55 : 85;
    for(const zb of ZS) if(zb.live && zb.state!=="dead" && Math.hypot(zb.x-player.pos.x, zb.z-player.pos.z)<ear) zb.alert=true;
    vm.eject(g.id); if(TPG.on) TPG.eject(g.id);
  }
  function startReload(){
    const g=G(); if(S.reloading || S.switchT>0 || Z.dead || Z.infAmmo) return;
    if(S.mag[g.id]>=g.mag || S.ammo[g.ammo]<=0) return;
    S.reloading=true; S.reloadT=g.reload; snd.reload(g, 0);
  }
  function select(slot){
    const g=GUNS.find(q=>q.slot===slot); if(!g || Z.dead) return;
    if(!S.have[g.id]){ feed("NO "+g.name+" YET", "#8a8a7a"); return; }
    if(g.id===S.cur && !S.next) return;
    S.next=g.id; S.switchT=0.45; S.reloading=false; S.reloadT=0; S.aimOn=false;       // (a new gun comes up from the hip)
  }
  function cycleGun(dir){
    const owned=GUNS.filter(g=>S.have[g.id]); if(owned.length<2) return;
    const i=owned.findIndex(g=>g.id===(S.next||S.cur)); select(owned[(i+dir+owned.length)%owned.length].slot);
  }
  function melee(){
    if(S.melee>0 || Z.dead || S.switchT>0) return;
    S.melee=0.55; S.meleeHit=false; snd.swish();
  }
  function meleeHit(){
    camera.getWorldDirection(_v1); const fl=Math.hypot(_v1.x,_v1.z)||1, fx=_v1.x/fl, fz=_v1.z/fl;
    let any=false;
    for(const zb of ZS){ if(!zb.live || zb.state==="dead") continue;
      const dx=zb.x-player.pos.x, dz=zb.z-player.pos.z, d=Math.hypot(dx,dz);
      if(d>1.9 || Math.abs(zb.y-player.feetY)>1.2 || (dx*fx+dz*fz)/(d||1)<0.55) continue;
      _v2.set(fx, 0, fz); _v3.set(zb.x, zb.y+1.3*zb.h, zb.z);
      hurtZombie(zb, 22, false, _v3, _v2); zb.kx+=fx*1.1; zb.kz+=fz*1.1; zb.hitT=0.6; zb.atk=0; any=true; }
    if(any){ snd.thud(); S.hitT=0.1; }
  }
  function updateGun(dt){
    const g=G();
    S.cool=Math.max(0, S.cool-dt); S.cycle=Math.max(0, S.cycle-dt); S.flashT=Math.max(0, S.flashT-dt);
    S.bloom=Math.max(0, S.bloom-dt*(g.auto ? 0.05 : 0.08));
    if(S.aimOn && (noSights(g) || atGame() || (keys.KeyQ && player.moving))) S.aimOn=false;        // (a sprint lowers the sights, and they stay down)
    S.ads=approach(S.ads, ((S.aimHeld || S.aimOn) && !Z.dead && !atGame() && !droneMode && S.switchT<=0 && !S.reloading && S.sprint<0.5) ? 1 : 0, dt*(g.zoom ? 5 : 8));
    const sprinting=keys.KeyQ && player.moving && !S.aimHeld;
    S.sprint=approach(S.sprint, sprinting ? 1 : 0, dt*6);
    if(S.switchT>0){ const was=S.switchT; S.switchT-=dt;
      if(was>0.225 && S.switchT<=0.225 && S.next){ S.cur=S.next; S.next=null; vm.show(S.cur); hud.gun(); }
      if(S.switchT<=0){ S.switchT=0; } }
    if(S.melee>0){ const was=S.melee; S.melee=Math.max(0, S.melee-dt); if(was>0.37 && S.melee<=0.37 && !S.meleeHit){ S.meleeHit=true; meleeHit(); } }
    if(S.reloading){
      S.reloadT-=dt;
      if(S.reloadT<=0){
        if(g.shells){ if(S.ammo[g.ammo]>0 && S.mag[g.id]<g.mag){ S.mag[g.id]++; S.ammo[g.ammo]--; snd.shell(); }
          if(S.mag[g.id]<g.mag && S.ammo[g.ammo]>0 && !S.fireHeld) S.reloadT=g.reload; else { S.reloading=false; snd.pump(); } }
        else { const take=Math.min(g.mag-S.mag[g.id], S.ammo[g.ammo]); S.mag[g.id]+=take; S.ammo[g.ammo]-=take; S.reloading=false; snd.reload(g, 1); }
      }
    }
    if((g.rocket || g.bolt) && S.mag[g.id]<=0 && S.ammo[g.ammo]>0 && !S.reloading && S.cool<=0 && S.switchT<=0) startReload();     // (a tube or a bow: the next one in as soon as this one is away)
    const canFire=!Z.dead && !atGame() && S.switchT<=0 && S.melee<=0 && S.sprint<0.35 && !droneMode && !driving && !(typeof BOAT!=="undefined" && BOAT.on) && !seated;
    if(S.fireHeld && canFire && S.cool<=0 && (g.auto || !S.fired)) fire();
    if(!S.fireHeld) S.fired=false;
    if(g.shells && S.cycle>0 && S.cycle<g.rate-0.2 && !S.pumped){ S.pumped=true; snd.pump(); }
    if(S.cycle<=0) S.pumped=false;
  }
  const approach=(v,t,r)=>v+clamp(t-v,-r,r);
  /* ---- the zoom ----
     Down the sights the view closes in: 1.6 times for a gun with iron sights, 2.5 for the rifle's scope, and from
     there + and - (or the wheel) take it further in or back out, to six times that. Each gun keeps
     its own. The look slows with it, so the crosshair moves the same distance across what you are aiming at
     whatever the zoom.
     The sights come up three ways, because the right button of a laptop's trackpad is no thing to hold down while
     you scroll: X puts them up and X again lowers them; + puts them up if they are down (so "zoom in" is one key
     from anywhere), and - at the least zoom lowers them; and the right button, held, as it always was. A sprint, a
     change of gun or a game puts them down. ---- */
  const ZOOMS=[1, 1.5, 2, 3, 4, 6];
  const zoomOf=g=>S.zoomBy[g.id]||1;
  const aimFov=g=>(g.zoom ? g.zoom : 0.62)/zoomOf(g);                       // (the view down the sights, as a part of the open one)
  const aiming=()=>S.aimHeld || S.aimOn;
  function aimToggle(on){
    const g=G(); if(noSights(g) || Z.dead) return;
    S.aimOn=on===undefined ? !S.aimOn : on; S.zoomT=1.6; snd.tick();
  }
  function zoomStep(d){
    const g=G(); if(noSights(g) || Z.dead) return;
    if(!aiming()){ if(d>0) aimToggle(true); return; }
    const i=ZOOMS.indexOf(zoomOf(g)), j=clamp((i<0 ? 0 : i)+d, 0, ZOOMS.length-1);
    if(ZOOMS[j]===zoomOf(g)){ if(d<0 && S.aimOn) aimToggle(false); return; }
    S.zoomBy[g.id]=ZOOMS[j]; S.zoomT=1.6; snd.tick();
  }
  /* A wheel is a notch at a time; a trackpad's two fingers are forty little events and then a long tail of them as
     the scroll coasts. Taken one step an event, a single swipe went through every gun twice over. So the scroll is
     added up and a step is taken for each good stretch of it, no sooner than a moment after the last. */
  const _wh={acc:0, at:0, step:0};
  function wheelStep(e){
    const now=performance.now(), dy=e.deltaY*(e.deltaMode===1 ? 32 : e.deltaMode===2 ? 300 : 1);
    if(now-_wh.at>220) _wh.acc=0;
    _wh.at=now; _wh.acc+=dy;
    const notch=Math.abs(dy)>=60;                                           // (a wheel's own click; a trackpad's are a few pixels each)
    if(Math.abs(_wh.acc)<(notch ? 50 : 90) || now-_wh.step<(notch ? 80 : 260)) return 0;
    const d=Math.sign(_wh.acc); _wh.acc=0; _wh.step=now; return d;
  }
  Z.lookScale=()=>1-S.ads*(1-Math.min(1, aimFov(G())*0.92));

  /* ======================================================================
     THE GUN IN YOUR HANDS: its own scene, drawn over the view
     ====================================================================== */
  const MAT={metal:new T.MeshStandardMaterial({color:0x4a4e52, metalness:0.3, roughness:0.4}),
             dark:new T.MeshStandardMaterial({color:0x2e3032, metalness:0.12, roughness:0.62}),
             wood:new T.MeshStandardMaterial({color:0x6b4226, roughness:0.6}),
             glove:new T.MeshStandardMaterial({color:0x2c3125, roughness:0.88}),
             sleeve:new T.MeshStandardMaterial({color:0x3b4233, roughness:0.92}),
             brass:new T.MeshStandardMaterial({color:0xb48c3c, metalness:0.6, roughness:0.35}),
             lens:new T.MeshStandardMaterial({color:0x1a2a3a, metalness:0.4, roughness:0.12}),
             olive:new T.MeshStandardMaterial({color:0x4c5434, roughness:0.72, metalness:0.05}),
             dot:new T.MeshBasicMaterial({color:0xff2a1a, toneMapped:false}),
             bolt:new T.MeshStandardMaterial({color:0x8a8e86, metalness:0.5, roughness:0.35}),
             fletch:new T.MeshStandardMaterial({color:0xc85a1e, roughness:0.8, side:T.DoubleSide}),
             saw:new T.MeshStandardMaterial({color:0xc4641a, roughness:0.5, metalness:0.1}),
             bar:new T.MeshStandardMaterial({color:0x8a8c88, metalness:0.6, roughness:0.3}),
             limb:new T.MeshStandardMaterial({color:0x26282a, roughness:0.4, metalness:0.2}),
             string:new T.MeshStandardMaterial({color:0x2a2622, roughness:0.9})};
  const BOX=(w,h,d)=>new T.BoxGeometry(w,h,d);
  const CYLZ=(r0,r1,L,s)=>{ const g=new T.CylinderGeometry(r0,r1,L,s||14); g.rotateX(Math.PI/2); return g; };
  function part(Gp, geo, mat, x,y,z, rx,ry,rz){ const m=new T.Mesh(geo, mat); m.position.set(x,y,z); m.rotation.set(rx||0,ry||0,rz||0); Gp.add(m); return m; }
  function arm(Gp, h, e, rot){
    const a=V3(h[0],h[1],h[2]), b=V3(e[0],e[1],e[2]), L=a.distanceTo(b);
    const m=new T.Mesh(new T.CylinderGeometry(0.034,0.042,L,12), MAT.sleeve); m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(V3(0,1,0), b.clone().sub(a).normalize()); Gp.add(m);
    part(Gp, BOX(0.052,0.075,0.085), MAT.glove, h[0],h[1],h[2], rot||0.2, 0, 0);
  }
  // each gun points down -z from its grip; hands and forearms for the one in your hands, none for one on the ground
  function makeGun(id, hands){
    const Gp=new T.Group(); Gp.userData.muzzle=new T.Object3D(); Gp.userData.port=new T.Object3D(); Gp.add(Gp.userData.muzzle, Gp.userData.port);
    const M=MAT, mz=(x,y,z)=>Gp.userData.muzzle.position.set(x,y,z), pt=(x,y,z)=>Gp.userData.port.position.set(x,y,z);
    if(id==="pistol"){
      part(Gp, BOX(0.03,0.032,0.19), M.metal, 0,0.036,-0.06); part(Gp, BOX(0.028,0.024,0.16), M.dark, 0,0.009,-0.05);
      part(Gp, BOX(0.03,0.11,0.046), M.dark, 0,-0.048,0.024, 0.24); part(Gp, BOX(0.006,0.005,0.042), M.dark, 0,-0.017,-0.018);
      part(Gp, CYLZ(0.0065,0.0065,0.012,10), M.dark, 0,0.036,-0.152); part(Gp, BOX(0.004,0.008,0.005), M.dark, 0,0.056,-0.14);
      for(const s of [-1,1]) part(Gp, BOX(0.006,0.008,0.006), M.dark, s*0.0075,0.056,0.022);
      mz(0,0.036,-0.165); pt(0.016,0.046,-0.04);
      if(hands){ arm(Gp, [0.004,-0.055,0.034], [0.05,-0.24,0.36], 0.24); arm(Gp, [-0.026,-0.062,0.022], [-0.15,-0.25,0.33], 0.3); }
    }else if(id==="shotgun"){
      part(Gp, BOX(0.042,0.058,0.17), M.metal, 0,0.004,-0.02); part(Gp, CYLZ(0.011,0.011,0.50), M.metal, 0,0.022,-0.34);
      part(Gp, CYLZ(0.010,0.010,0.38), M.metal, 0,-0.004,-0.30);
      const pump=new T.Group(); pump.position.set(0,-0.006,-0.25); Gp.add(pump); Gp.userData.pump=pump;
      part(pump, BOX(0.046,0.042,0.15), M.wood, 0,0,0);
      part(Gp, BOX(0.038,0.07,0.28), M.wood, 0,-0.042,0.21, -0.12).userData.stock=true; part(Gp, BOX(0.034,0.05,0.07), M.wood, 0,-0.03,0.07, 0.3);
      part(Gp, BOX(0.006,0.005,0.05), M.dark, 0,-0.03,-0.01); part(Gp, new T.SphereGeometry(0.0045,8,6), M.brass, 0,0.036,-0.585);
      mz(0,0.022,-0.6); pt(0.022,0.012,-0.04);
      if(hands){ arm(Gp, [0.004,-0.055,0.075], [0.06,-0.22,0.38], 0.3); arm(pump, [-0.006,-0.034,0], [-0.15,-0.22,0.27], 0.1); }
    }else if(id==="carbine"){
      part(Gp, BOX(0.034,0.044,0.21), M.dark, 0,0.012,-0.02); part(Gp, BOX(0.03,0.036,0.14), M.dark, 0,-0.026,-0.01);
      part(Gp, BOX(0.042,0.046,0.19), M.dark, 0,0.008,-0.22); part(Gp, CYLZ(0.0085,0.0085,0.13), M.metal, 0,0.008,-0.38);
      part(Gp, CYLZ(0.011,0.011,0.04), M.metal, 0,0.008,-0.46);
      part(Gp, BOX(0.026,0.13,0.062), M.dark, 0,-0.1,-0.06, 0.18); part(Gp, BOX(0.028,0.085,0.036), M.dark, 0,-0.072,0.07, 0.35);
      part(Gp, BOX(0.032,0.065,0.2), M.dark, 0,-0.004,0.22).userData.stock=true;
      // the rear sight: a ring you look through, on a low block, so down the sights the front post stands in it
      part(Gp, BOX(0.018,0.01,0.03), M.dark, 0,0.039,0.03); part(Gp, new T.TorusGeometry(0.0062,0.0016,8,16), M.dark, 0,0.058,0.03);
      for(const s of [-1,1]) part(Gp, BOX(0.003,0.016,0.006), M.dark, s*0.0078,0.05,0.03);
      part(Gp, BOX(0.012,0.03,0.012), M.dark, 0,0.03,-0.30); part(Gp, BOX(0.003,0.018,0.003), M.dark, 0,0.054,-0.30);
      mz(0,0.008,-0.49); pt(0.02,0.018,-0.03);
      if(hands){ arm(Gp, [0.004,-0.075,0.075], [0.06,-0.25,0.38], 0.35); arm(Gp, [0,-0.035,-0.22], [-0.16,-0.25,0.04], 0.05); }
    }else if(id==="flamer"){
      // a hand flame gun: the fuel bottle under the wand, the wand to the nozzle, two grips, the valve, a pilot burning at the tip
      const red=new T.MeshStandardMaterial({color:0xa8281c, metalness:0.3, roughness:0.45});
      part(Gp, CYLZ(0.05,0.05,0.30,18), red, 0,-0.075,0.03); for(const z of [0.18,-0.12]) part(Gp, CYLZ(0.053,0.053,0.02,18), M.dark, 0,-0.075,z);
      part(Gp, CYLZ(0.015,0.015,0.64,10), M.metal, 0,0.02,-0.22); part(Gp, CYLZ(0.03,0.025,0.12,16), M.dark, 0,0.02,-0.56);
      part(Gp, CYLZ(0.007,0.007,0.20,8), M.brass, 0.028,0.034,-0.45); part(Gp, CYLZ(0.012,0.012,0.05,10), M.brass, 0,-0.022,-0.04);
      part(Gp, BOX(0.012,0.05,0.012), M.dark, 0,-0.0,-0.04); part(Gp, BOX(0.06,0.012,0.012), red, 0,0.025,-0.04);
      part(Gp, BOX(0.03,0.11,0.045), M.dark, 0,-0.04,0.12, 0.25); part(Gp, BOX(0.03,0.10,0.04), M.dark, 0,-0.035,-0.30, 0.12);
      if(hands){ const pl=new T.Sprite(new T.SpriteMaterial({map:GLOW_TEX, color:0x6aa8ff, blending:T.AdditiveBlending, transparent:true, depthWrite:false, opacity:0.85}));
        pl.scale.set(0.03, 0.045, 1); pl.position.set(0, 0.022, -0.63); Gp.add(pl); Gp.userData.pilot=pl; }
      mz(0,0.02,-0.63); pt(0,0.02,-0.1);
      if(hands){ arm(Gp, [0.004,-0.075,0.12], [0.06,-0.25,0.40], 0.3); arm(Gp, [0,-0.075,-0.30], [-0.16,-0.25,0.04], 0.05); }
    }else if(id==="rocket"){
      // a tube on the shoulder: flared at the back, a grip and a fore-grip under it, the sight out on its left, and the
      // rocket's nose standing out of the front while there is one in it
      part(Gp, CYLZ(0.048,0.048,0.86,18), M.olive, 0,0,-0.10); part(Gp, CYLZ(0.066,0.049,0.08,18), M.olive, 0,0,0.37);
      part(Gp, CYLZ(0.052,0.052,0.035,18), M.dark, 0,0,-0.52); part(Gp, CYLZ(0.051,0.051,0.03,18), M.dark, 0,0,0.10);
      part(Gp, CYLZ(0.051,0.051,0.03,18), M.dark, 0,0,-0.26); part(Gp, BOX(0.03,0.05,0.16), M.dark, 0,0.05,-0.02);
      part(Gp, BOX(0.03,0.11,0.045), M.dark, 0,-0.10,0.06, 0.24); part(Gp, BOX(0.03,0.09,0.04), M.dark, 0,-0.092,-0.20, 0.1);
      part(Gp, BOX(0.006,0.005,0.04), M.dark, 0,-0.062,0.025);
      // the sight: a bracket out to the left, and on it an open frame you look through, a red dot at its front
      part(Gp, BOX(0.024,0.02,0.05), M.dark, -0.046,0.028,-0.02); part(Gp, BOX(0.032,0.012,0.06), M.dark, -0.068,0.044,-0.02);
      for(const sx of [-1,1]) part(Gp, BOX(0.003,0.034,0.05), M.dark, -0.068+sx*0.0155,0.067,-0.02);
      part(Gp, BOX(0.034,0.003,0.05), M.dark, -0.068,0.0855,-0.02);
      part(Gp, new T.SphereGeometry(0.0022,8,6), MAT.dot, -0.068,0.066,-0.044);
      const wh=new T.Group(); Gp.add(wh); Gp.userData.warhead=wh;
      part(wh, CYLZ(0.045,0.004,0.17,16), M.olive, 0,0,-0.62); part(wh, CYLZ(0.045,0.045,0.04,16), M.dark, 0,0,-0.52);
      mz(0,0,-0.56); pt(0,0,0.40);
      if(hands){ arm(Gp, [0.004,-0.13,0.075], [0.06,-0.30,0.40], 0.3); arm(Gp, [0,-0.12,-0.20], [-0.16,-0.28,0.02], 0.05); }
    }else if(id==="crossbow"){
      // a hunting crossbow: the stock and its tiller, the pistol grip, the riser at the front and the two limbs swept back
      // from it, the string (spanned back to the latch, or across the limbs' tips when it is loosed), the stirrup, a red-dot
      // sight (two rings and the dot hung between them), and the bolt on the rail while there is one
      part(Gp, BOX(0.04,0.065,0.24), M.wood, 0,-0.012,0.17, -0.06).userData.stock=true;
      part(Gp, BOX(0.036,0.036,0.50), M.wood, 0,0.002,-0.18); part(Gp, BOX(0.012,0.008,0.42), M.dark, 0,0.0225,-0.20);
      part(Gp, BOX(0.03,0.10,0.045), M.dark, 0,-0.06,0.05, 0.25); part(Gp, BOX(0.006,0.005,0.04), M.dark, 0,-0.026,0.0);
      part(Gp, BOX(0.07,0.06,0.06), M.limb, 0,0.004,-0.43);
      for(const sx of [-1,1]){ part(Gp, BOX(0.30,0.016,0.036), M.limb, sx*0.165,0.006,-0.405, 0, sx*0.22, 0);
        part(Gp, new T.CylinderGeometry(0.012,0.012,0.022,10), M.dark, sx*0.31,0.006,-0.372); }
      part(Gp, new T.TorusGeometry(0.05,0.006,6,16,Math.PI), M.dark, 0,0.004,-0.47, -Math.PI/2, 0, 0);
      const st1=new T.Group(), st0=new T.Group(); Gp.add(st1, st0); Gp.userData.strings=[st1, st0];
      for(const sx of [-1,1]){ const a=V3(sx*0.31,0.012,-0.372), b=V3(0,0.012,-0.08), L=a.distanceTo(b), m=new T.Mesh(CYLZ(0.0018,0.0018,L,4), M.string);
        m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b.x, b.y, b.z); st1.add(m); }        // (CYLZ lies along z: turned to b)
      part(st0, new T.CylinderGeometry(0.0018,0.0018,0.62,4), M.string, 0,0.012,-0.372, 0,0,Math.PI/2);
      part(Gp, BOX(0.03,0.02,0.04), M.dark, 0,0.03,-0.08);
      for(const z of [-0.02, -0.11]) part(Gp, new T.TorusGeometry(0.016,0.0028,8,18), M.dark, 0,0.071,z);
      for(const sx of [-1,1]) part(Gp, BOX(0.003,0.006,0.09), M.dark, sx*0.017,0.071,-0.065);
      part(Gp, BOX(0.012,0.032,0.012), M.dark, 0,0.045,-0.02); part(Gp, BOX(0.012,0.032,0.012), M.dark, 0,0.045,-0.11);
      part(Gp, new T.SphereGeometry(0.0022,8,6), M.dot, 0,0.071,-0.11);
      const bt=new T.Group(); Gp.add(bt); Gp.userData.warhead=bt;
      part(bt, CYLZ(0.0042,0.0042,0.40,6), M.bolt, 0,0.031,-0.27); part(bt, CYLZ(0.0006,0.009,0.05,6), M.bolt, 0,0.031,-0.495);
      for(const a of [0, 2.1, 4.2]) part(bt, BOX(0.002,0.022,0.045), M.fletch, Math.sin(a)*0.009,0.031+Math.cos(a)*0.009,-0.10, 0,0,-a);
      mz(0,0.031,-0.52); pt(0,0.02,-0.1);
      if(hands){ arm(Gp, [0.004,-0.06,0.08], [0.06,-0.24,0.40], 0.3); arm(Gp, [0,-0.035,-0.16], [-0.16,-0.25,0.06], 0.05); }
    }else if(id==="saw"){
      /* (round 59) a chainsaw: the engine in its rounded orange housing under a dark top cover with its vents, the recoil
         starter and its grip on the left, the fuel and oil caps behind, the clutch cover with its bar nuts on the right where
         the bar goes in, the muffler at the front; the rear handle a closed loop round the trigger (the right hand), the wrap
         handle arched over the top and down the left side (the left hand), the chain brake's guard in front of it; and the
         bar out the front, tapered to a rounded nose, the chain round its edge and its cutters standing off it, which run
         round the bar while it revs (SAW.ph: four sets, one drawn at a time) */
      const RB=(w,h,d,r)=>rboxGeo(w,h,d,r,2);
      part(Gp, RB(0.13,0.15,0.28,0.028), M.saw, 0.0,0.07,-0.10);
      part(Gp, RB(0.108,0.042,0.215,0.016), M.dark, 0.0,0.150,-0.115);
      for(let k=0;k<5;k++) part(Gp, BOX(0.004,0.05,0.011), M.dark, 0.067,0.085,-0.19+k*0.032);
      part(Gp, new T.CylinderGeometry(0.056,0.056,0.026,20), M.dark, -0.072,0.072,-0.09, 0,0,Math.PI/2);
      part(Gp, new T.CylinderGeometry(0.038,0.038,0.006,16), M.saw, -0.0875,0.072,-0.09, 0,0,Math.PI/2);
      part(Gp, RB(0.022,0.020,0.062,0.008), M.dark, -0.092,0.142,-0.07); part(Gp, new T.CylinderGeometry(0.0022,0.0022,0.05,5), M.dark, -0.09,0.115,-0.08, 0.3,0,0);
      part(Gp, new T.CylinderGeometry(0.018,0.018,0.014,12), M.dark, -0.04,0.152,0.03); part(Gp, new T.CylinderGeometry(0.016,0.016,0.014,12), M.saw, 0.035,0.152,0.03);
      part(Gp, RB(0.036,0.10,0.15,0.014), M.dark, 0.075,0.045,-0.205);
      for(const z of [-0.185,-0.235]) part(Gp, new T.CylinderGeometry(0.009,0.009,0.012,6), M.metal, 0.097,0.045,z, 0,0,Math.PI/2);
      part(Gp, RB(0.05,0.052,0.04,0.01), M.metal, 0.03,0.105,-0.255); for(let k=0;k<3;k++) part(Gp, BOX(0.04,0.004,0.004), M.dark, 0.03,0.09+k*0.014,-0.2765);
      part(Gp, BOX(0.006,0.045,0.018), M.metal, 0.035,0.0,-0.248); part(Gp, BOX(0.006,0.045,0.018), M.metal, -0.035,0.0,-0.248);
      // the rear handle: grip, back post and top rail round the trigger and its lockout
      part(Gp, RB(0.032,0.034,0.17,0.012), M.dark, 0,0.03,0.17); part(Gp, RB(0.032,0.12,0.03,0.012), M.dark, 0,0.08,0.247);
      part(Gp, RB(0.03,0.03,0.15,0.011), M.dark, 0,0.132,0.16); part(Gp, RB(0.03,0.10,0.03,0.011), M.dark, 0,0.07,0.07);
      part(Gp, BOX(0.012,0.024,0.018), M.saw, 0,0.006,0.14); part(Gp, BOX(0.012,0.012,0.03), M.saw, 0,0.152,0.17);
      // the wrap handle: an arch over the top from the right side down round the left
      part(Gp, new T.TorusGeometry(0.085, 0.0125, 8, 24, Math.PI*1.28), M.dark, 0,0.12,-0.02, 0,0,-0.10*Math.PI);
      part(Gp, RB(0.13,0.115,0.009,0.004), M.dark, 0,0.158,-0.085, -0.28,0,0);
      // the bar: a tapered blade with a rounded nose, laid along -z from inside the housing; its rail a little proud of it
      const BL=0.52, H0=0.037, H1=0.031, NB=BL-H1;
      const outline=(g)=>{ const sh=new T.Shape(); sh.moveTo(0, -H0-g); sh.lineTo(NB, -H1-g); sh.absarc(NB, 0, H1+g, -Math.PI/2, Math.PI/2, false); sh.lineTo(0, H0+g); sh.lineTo(0, -H0-g); return sh; };
      const slab=(g, t, mtl)=>{ const eg=new T.ExtrudeGeometry(outline(g), {depth:t, bevelEnabled:false, curveSegments:10}); eg.translate(0, 0, -t/2);
        return part(Gp, eg, mtl, 0.0,0.045,-0.21, 0,Math.PI/2,0); };
      if(!PMAT.chainM) PMAT.chainM=new T.MeshStandardMaterial({color:0x4c4e4c, metalness:0.55, roughness:0.4});
      slab(0.0065, 0.0105, PMAT.chainM); slab(0, 0.0135, M.bar);
      part(Gp, new T.CylinderGeometry(0.010,0.010,0.016,10), M.metal, 0.0,0.045,-0.21-NB, 0,0,Math.PI/2);
      // the cutters: up the top, round the nose and back along the bottom, one every 2.6 cm, alternately left and right
      { const PT=0.026, TOP=NB, NOSE=Math.PI*H1, LEN=TOP+NOSE+NB, R=H1+0.0065, o3=new T.Object3D(), sets=[];
        const at=(d)=>{ let u, v, a;
          if(d<TOP){ u=d; v=lerp(H0, H1, d/NB)+0.0065; a=0; }
          else if(d<TOP+NOSE){ const q=(d-TOP)/H1; u=NB+Math.sin(q)*R; v=Math.cos(q)*R; a=-q; }
          else { u=NB-(d-TOP-NOSE); v=-(lerp(H0, H1, u/NB)+0.0065); a=-Math.PI; }
          return [u, v, a]; };
        for(let ph=0;ph<4;ph++){ const ents=[];
          for(let k=0;k*PT<LEN;k++){ const d=(k+ph/4)*PT; if(d>=LEN) break; const [u, v, a]=at(d); if(u<0.035) continue;
            o3.position.set((k%2 ? 0.0022 : -0.0022), 0.045+v, -0.21-u); o3.rotation.set(a, 0, 0); o3.updateMatrix();
            ents.push({geo:BOX(0.0042,0.0065,0.011), matrix:o3.matrix.clone()}); }
          const m=new T.Mesh(mergeEntries(ents), PMAT.chainM); m.visible=ph===0; Gp.add(m); sets.push(m); }
        (PMAT.sawTeeth=PMAT.sawTeeth||[]).push(sets); }
      mz(0,0.045,-0.70); pt(0,0.08,-0.1);
      if(hands){ arm(Gp, [0,0.03,0.17], [0.07,-0.20,0.42], 0.2); arm(Gp, [0,0.205,-0.02], [-0.17,-0.08,0.22], -0.3); }
    }else{
      part(Gp, BOX(0.04,0.05,0.5), M.wood, 0,-0.012,-0.17); part(Gp, BOX(0.04,0.10,0.24), M.wood, 0,-0.045,0.21, -0.1).userData.stock=true;
      part(Gp, CYLZ(0.016,0.016,0.2), M.metal, 0,0.02,-0.03); part(Gp, CYLZ(0.0095,0.011,0.5), M.metal, 0,0.024,-0.46);
      part(Gp, CYLZ(0.016,0.016,0.28), M.dark, 0,0.075,-0.03); part(Gp, CYLZ(0.017,0.025,0.07), M.dark, 0,0.075,-0.19);
      part(Gp, CYLZ(0.022,0.017,0.06), M.dark, 0,0.075,0.13); part(Gp, new T.CircleGeometry(0.021,16), M.lens, 0,0.075,-0.2251, Math.PI);
      for(const z of [-0.09, 0.03]) part(Gp, BOX(0.012,0.04,0.02), M.metal, 0,0.048,z);
      part(Gp, new T.CylinderGeometry(0.005,0.005,0.05,8), M.metal, 0.03,0.02,0.04, 0,0,Math.PI/2); part(Gp, new T.SphereGeometry(0.009,8,6), M.metal, 0.056,0.02,0.04);
      part(Gp, BOX(0.006,0.005,0.05), M.dark, 0,-0.04,0.0);
      mz(0,0.024,-0.72); pt(0.03,0.03,0.0);
      if(hands){ arm(Gp, [0.004,-0.055,0.10], [0.06,-0.22,0.40], 0.3); arm(Gp, [0,-0.05,-0.26], [-0.16,-0.25,0.0], 0.05); }
    }
    return Gp;
  }
  const vm={};
  const spanned=g=>S.reloading ? S.reloadT<=g.reload*0.5 : S.mag[g.id]>0;          // (the crossbow's string: back at the latch, or loosed)
  function buildVM(){
    vm.scene=new T.Scene(); vm.cam=new T.PerspectiveCamera(54, innerWidth/innerHeight, 0.01, 10);
    vm.amb=new T.AmbientLight(0xffffff, 0.4); vm.dir=new T.DirectionalLight(0xffffff, 0.6); vm.dir.position.set(-0.5, 1, 0.4);
    vm.pt=new T.PointLight(0xffb060, 0, 1.6, 2); vm.scene.add(vm.amb, vm.dir, vm.pt);
    vm.root=new T.Group(); vm.scene.add(vm.root); vm.guns={};
    for(const g of GUNS){ const m=makeGun(g.id, true); m.visible=false; vm.root.add(m); vm.guns[g.id]=m;
      m.userData.stocks=[]; m.traverse(o=>{ if(o.userData.stock) m.userData.stocks.push(o); }); }
    const ft=signTex(64, 64, (c,W,H)=>{ const gr=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2); gr.addColorStop(0,"rgba(255,250,220,1)"); gr.addColorStop(0.25,"rgba(255,200,90,0.9)");
      gr.addColorStop(0.6,"rgba(255,120,30,0.35)"); gr.addColorStop(1,"rgba(255,80,0,0)"); c.fillStyle=gr; c.fillRect(0,0,W,H);
      c.strokeStyle="rgba(255,230,160,0.9)"; c.lineWidth=3; for(let k=0;k<6;k++){ const a=k/6*Math.PI*2; c.beginPath(); c.moveTo(W/2,H/2); c.lineTo(W/2+Math.cos(a)*W*0.48, H/2+Math.sin(a)*H*0.48); c.stroke(); } });
    vm.flash=new T.Sprite(new T.SpriteMaterial({map:ft, blending:T.AdditiveBlending, depthWrite:false, transparent:true})); vm.flash.visible=false; vm.scene.add(vm.flash);
    vm.shells=[]; for(let k=0;k<10;k++){ const m=new T.Mesh(new T.CylinderGeometry(0.0045,0.0045,0.02,8), MAT.brass); m.visible=false; vm.scene.add(m); vm.shells.push({m:m, v:new T.Vector3(), t:0}); }
    vm.show=id=>{ for(const k in vm.guns) vm.guns[k].visible=k===id; };
    vm.eject=id=>{ if(id==="shotgun" || id==="rifle" || id==="rocket" || id==="crossbow") return; const s=vm.shells.find(q=>q.t<=0)||vm.shells[0], g=vm.guns[S.cur];
      g.userData.port.getWorldPosition(s.m.position); s.v.set(0.9+Math.random()*0.4, 0.9+Math.random()*0.5, 0.2); s.t=0.7; s.m.visible=true; s.m.rotation.set(Math.random()*3, 0, Math.random()*3); };
    vm.show(S.cur);
  }
  function updateVM(dt){
    const g=G(), m=vm.guns[S.cur];
    for(const k in vm.guns) if(k!==S.cur && vm.guns[k].visible) vm.guns[k].visible=false;      // (only ever the one in your hands)
    for(const st of m.userData.stocks) st.visible=S.ads<0.4;                                     // (down the sights the stock is at your cheek)
    const mv=player.moving ? 1 : 0, k=1-S.ads*0.85;
    S.bobA+=dt*(mv ? (keys.KeyQ ? 11 : (keys.ShiftLeft||keys.ShiftRight) ? 9 : 7) : 1.2);
    const bx=Math.sin(S.bobA)*(mv ? 0.009 : 0.0015)*k, by=-Math.abs(Math.cos(S.bobA))*(mv ? 0.008 : 0.0012)*k;
    const dyaw=wrapA(player.yaw-S.lastYaw), dp=player.pitch-S.lastPitch; S.lastYaw=player.yaw; S.lastPitch=player.pitch;
    S.swX=clamp(S.swX*Math.exp(-dt*9)+dyaw*0.22*k, -0.05, 0.05); S.swY=clamp(S.swY*Math.exp(-dt*9)-dp*0.22*k, -0.04, 0.04);
    S.kick*=Math.exp(-dt*13); S.kickR*=Math.exp(-dt*11);
    const rl=S.reloading ? (g.shells ? 1 : Math.sin(clamp(1-S.reloadT/g.reload, 0, 1)*Math.PI)) : 0; S.rl=approach(S.rl, rl, dt*7);
    const sw=S.switchT>0 ? Math.sin(clamp(1-S.switchT/0.45, 0, 1)*Math.PI) : 0;
    const ml=S.melee>0 ? Math.sin((1-S.melee/0.55)*Math.PI) : 0, th=S.throwT>0 ? Math.sin((1-S.throwT/0.45)*Math.PI) : 0;
    const H=g.hip, A=g.adsP, a=S.ads;
    m.position.set(lerp(H[0],A[0],a)+bx+S.swX-ml*0.05+S.sprint*0.03+th*0.06, lerp(H[1],A[1],a)+by+S.swY-S.rl*0.06-sw*0.3-S.sprint*0.06+ml*0.02-th*0.16, lerp(H[2],A[2],a)+S.kick*0.035-ml*0.12);
    const RO=g.rot;                                                                             // (a gun held turned: the saw's bar across the view)
    m.rotation.set(S.kickR*0.09-S.rl*0.55-S.sprint*0.35+ml*0.25+(RO ? RO[0] : 0), S.swX*1.4+S.sprint*0.6+ml*0.5+(RO ? RO[1] : 0), S.sprint*0.3-S.rl*0.35+(RO ? RO[2] : 0));
    if(m.userData.warhead) m.userData.warhead.visible=S.reloading ? S.reloadT<=g.reload*0.45 : S.mag[g.id]>0;
    if(m.userData.strings){ const sp=spanned(g); m.userData.strings[0].visible=sp; m.userData.strings[1].visible=!sp; }
    if(g.saw && SAW.run){ const j=SAW.rev>0.6 ? (SAW.cut>0 ? 0.006 : 0.0035) : 0.0012; m.position.x+=(Math.random()-0.5)*j; m.position.y+=(Math.random()-0.5)*j; }
    if(m.userData.pump){ const c=g.rate>0 && S.cycle>0 ? Math.sin(clamp((g.rate-S.cycle-0.2)/0.45, 0, 1)*Math.PI) : 0; m.userData.pump.position.z=-0.25+c*0.075; }
    m.visible=!(g.zoom && S.ads>0.85);
    // the flash, the light it throws, the brass flying out
    if(m.userData.pilot){ const f=0.8+0.4*Math.random(); m.userData.pilot.scale.set(0.028*f, 0.042*f, 1); }
    vm.flash.visible=S.flashT>0 && m.visible;
    if(vm.flash.visible){ m.userData.muzzle.getWorldPosition(vm.flash.position); const s=(g.id==="rocket" ? 0.34 : g.id==="shotgun" ? 0.2 : g.id==="pistol" ? 0.12 : 0.16)*(0.8+Math.random()*0.4);
      vm.flash.scale.set(s, s, s); vm.flash.material.rotation=Math.random()*6.28; }
    vm.pt.intensity=S.flashT>0 ? 2.6 : 0; m.userData.muzzle.getWorldPosition(vm.pt.position);
    for(const s of vm.shells){ if(s.t<=0) continue; s.t-=dt; s.v.y-=9.8*dt*0.5; s.m.position.addScaledVector(s.v, dt); s.m.rotation.x+=dt*14; if(s.t<=0) s.m.visible=false; }
    // lit as you are: the sky's light, the sun's, the flashlight's, a lamp's if you are under one
    let lampI=0; if(LIGHT_POOL[0] && LIGHT_POOL[0].intensity>0){ const L=LIGHT_POOL[0], d=L.position.distanceTo(camera.position); lampI=L.intensity*Math.max(0, 1-d/(L.distance||10))*0.5; }
    vm.amb.intensity=clamp(hemi.intensity*0.75+amb.intensity*1.2+lampI*0.25, 0.5, 1.0); vm.amb.color.copy(hemi.color).lerp(_c3.setHex(0xffffff), 0.6);
    vm.dir.intensity=Math.max(0.7, key.intensity*0.6)+torchLvl*0.6+lampI*0.4; vm.dir.color.copy(key.color).lerp(_c3.setHex(0xffffff), 0.6);
    vm.cam.aspect=camera.aspect; vm.cam.updateProjectionMatrix();
  }
  /* ======================================================================
     THE GUN IN YOUR HANDS, SEEN FROM BEHIND (17b's YOU, the third-person view)
     With the view behind you, the gun in your hands is in the world: each one a copy of the one in your view (makeGun,
     no hands of its own), carried on the spine and laid along the line from where it is held to the point under the
     crosshair, and the body's two hands brought to it (14q's _armTo): the right on the grip, the left on the fore-end,
     as the hands in your view hold it. (buildPerson's shL is the body's own right arm, at its -x: the gun is on the
     right, past the shoulder the view looks over.) From the hip it is held at the chest, down the sights it comes up
     to the cheek and the view closes in over the shoulder; the pistol out in both hands; the tube on the shoulder.
     It kicks when it fires, the shotgun's fore-end works, a reload tips it and the left hand goes to the magazine, a
     change of gun drops it out of the way, a shove drives it forward, a pipe bomb is thrown overhand with the right
     arm while the left holds the gun, and at a sprint it is carried across the chest. The flash, its light, the brass
     and the tracer are at its muzzle; a shot goes where the crosshair is (aimRay), the jet and the rocket leave its
     muzzle for that point, a bomb leaves the right hand. Down the rifle's scope the view is your own eyes again. ---- */
  const tpOn=()=>typeof YOU!=="undefined" && YOU.camOn();
  const TPV=()=>tpOn() && YOU.shown;
  Z.scoped=()=>!!G().zoom && S.ads>0.5;
  Z.tpAim=()=>S.ads;
  Z.tpGun=()=>!Z.dead && !atGame() && !droneMode && !driving && !seated && S.sprint<0.5;
  // the shot's line: from the camera along the crosshair, but begun level with you, so nothing between the view behind
  // you and yourself is hit (or stands in the way)
  const _ch=new T.Vector3(), _aimD=new T.Vector3();
  function aimRay(o, d){
    camera.getWorldDirection(d); o.copy(camera.position);
    if(tpOn()){ _ch.set(player.pos.x, player.feetY+1.35, player.pos.z).sub(o); o.addScaledVector(d, Math.max(0, _ch.dot(d))); }
  }
  // where each gun's hands go (its own frame, as makeGun's arms hold it), and where its grip rides on the body (the body's
  // frame from its feet: -x its right, z forward), from the hip and down the sights; mag: where the left hand goes to reload
  const TPH={pistol: {r:[0.004,-0.055,0.034], l:[-0.022,-0.064,0.03], hip:[-0.15,1.36,0.40], ads:[-0.12,1.52,0.44], mag:[0,-0.13,0.03]},
             shotgun:{r:[0.004,-0.055,0.075], l:[-0.006,-0.040,-0.25], hip:[-0.13,1.34,0.20], ads:[-0.10,1.50,0.20], mag:[0,-0.04,-0.03]},
             carbine:{r:[0.004,-0.075,0.075], l:[0,-0.035,-0.22], hip:[-0.13,1.34,0.20], ads:[-0.10,1.50,0.20], mag:[0,-0.17,-0.06]},
             rifle:  {r:[0.004,-0.055,0.10], l:[0,-0.05,-0.26], hip:[-0.13,1.34,0.20], ads:[-0.10,1.50,0.20], mag:[0.03,0.04,0.0]},
             flamer: {r:[0.004,-0.075,0.12], l:[0,-0.075,-0.30], hip:[-0.15,1.22,0.26], ads:[-0.15,1.22,0.26], mag:[0,-0.13,0.03]},
             rocket: {r:[0.004,-0.13,0.075], l:[0,-0.12,-0.20], hip:[-0.19,1.53,0.05], ads:[-0.17,1.54,0.03], mag:[0,0,-0.58]},
             crossbow:{r:[0.004,-0.06,0.08], l:[0,-0.035,-0.16], hip:[-0.13,1.34,0.20], ads:[-0.10,1.50,0.20], mag:[0,0.02,-0.40]},
             saw:    {r:[0,0.03,0.17], l:[0,0.135,-0.02], hip:[-0.16,1.02,0.30], ads:[-0.16,1.06,0.34], mag:[0.05,0.06,0.05]}};
  const TPG={guns:null, flash:null, shells:[], si:0, mw:new T.Vector3(), aim:new T.Vector3(), on:false, M:new T.Matrix4(), Mi:new T.Matrix4()};
  const _ta=new T.Vector3(), _tb=new T.Vector3(), _tc=new T.Vector3(), _tUp=new T.Vector3(0, 1, 0),
        _tPoleR=new T.Vector3(-1, -0.9, -0.25).normalize(), _tPoleL=new T.Vector3(0.7, -1, -0.15).normalize(), _tE=new T.Euler(), _tR=new T.Matrix4();
  function tpBuild(){
    if(TPG.guns || typeof YOU==="undefined") return;
    TPG.guns={}; const sp=YOU.P.B[YOU.P.j.spine];
    for(const g of GUNS){ const m=makeGun(g.id, false); m.matrixAutoUpdate=false; m.visible=false; m.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); sp.add(m); TPG.guns[g.id]=m; }
    // (the flash is drawn over your own arm: from behind you the muzzle is just past it, and hidden by it the shot had no flash)
    const fm=vm.flash.material.clone(); fm.depthTest=false; TPG.flash=new T.Sprite(fm); TPG.flash.renderOrder=999; TPG.flash.visible=false; scene.add(TPG.flash);
    for(let k=0;k<8;k++){ const m=new T.Mesh(new T.CylinderGeometry(0.0045, 0.0045, 0.02, 8), MAT.brass); m.visible=false; scene.add(m); TPG.shells.push({m:m, v:new T.Vector3(), t:0}); }
  }
  TPG.eject=function(id){ if(id==="shotgun" || id==="rifle" || id==="rocket" || id==="flamer" || id==="crossbow" || id==="saw") return; const gm=TPG.guns && TPG.guns[id]; if(!gm) return;
    const s=TPG.shells[TPG.si++%TPG.shells.length]; gm.userData.port.getWorldPosition(s.m.position);
    _tb.set(1, 0, 0).transformDirection(gm.matrixWorld); s.v.copy(_tb).multiplyScalar(1.6+Math.random()*0.6); s.v.y+=1.4+Math.random()*0.8; s.t=0.9; s.m.visible=true; };
  function tpPass(dt){
    tpBuild(); if(!TPG.guns) return;
    for(const s of TPG.shells){ if(s.t<=0) continue; s.t-=dt; s.v.y-=9.8*dt; s.m.position.addScaledVector(s.v, dt); s.m.rotation.x+=dt*16; s.m.rotation.z+=dt*9;
      const fy=surfaceY(s.m.position.x, s.m.position.z, s.m.position.y+0.3)+0.005; if(s.m.position.y<fy){ s.m.position.y=fy; s.v.set(s.v.x*0.3, Math.abs(s.v.y)*0.25, s.v.z*0.3); } if(s.t<=0) s.m.visible=false; }
    const g=G(), show=TPV() && !Z.dead && !atGame() && !droneMode && !driving && !seated && !(typeof BOAT!=="undefined" && BOAT.on);
    TPG.on=show;
    for(const k in TPG.guns){ const v=show && k===S.cur; if(TPG.guns[k].visible!==v) TPG.guns[k].visible=v; }
    TPG.flash.visible=false;
    if(!show) return;
    const P=YOU.P, Bn=P.B, J=P.j, H=TPH[g.id]||TPH.carbine, gm=TPG.guns[S.cur];
    // the point under the crosshair: what the shot would meet (a wall, the ground, one of them), no further than 40 m
    aimRay(_o, _d); let at=rayWorld(_o, _d, 40, false).t;
    for(const zb of ZS){ if(!zb.live || zb.state==="dead" || Math.abs(zb.x-_o.x)>at+2 || Math.abs(zb.z-_o.z)>at+2) continue; const h=rayZombie(_o, _d, zb, at); if(h) at=h.t; }
    TPG.aim.copy(_o).addScaledVector(_d, at);
    // the stance: turned a little side-on behind a long gun, leaning into the aim, the head down to the sights
    const a=S.ads, long=g.id!=="pistol", sprint=S.sprint, pitch=player.pitch;
    const sw=S.switchT>0 ? Math.sin(clamp(1-S.switchT/0.45, 0, 1)*Math.PI) : 0, ml=S.melee>0 ? Math.sin((1-S.melee/0.55)*Math.PI) : 0;
    const th=S.throwT>0 ? 1-S.throwT/0.45 : -1, rl=S.rl, one=!!player.ladder;
    if(!one){ Bn[J.spine].rotation.y+=(long ? -0.22 : -0.08)*(1-sprint); Bn[J.spine].rotation.x+=-pitch*0.32*(1-sprint)-S.kickR*0.035+ml*0.12;
      Bn[J.head].rotation.y+=(long ? 0.18 : 0.06)*(1-sprint); Bn[J.head].rotation.x=-pitch*0.55+a*0.12; Bn[J.head].rotation.z=-a*0.12*(long ? 1 : 0.3); }
    P.g.updateMatrixWorld(true);
    const sp=Bn[J.spine];
    // where it is held, in the body's frame: hip to sights, lower and back at a sprint, down out of the way changing guns
    _ta.set(lerp(H.hip[0], H.ads[0], a), lerp(H.hip[1], H.ads[1], a)+Math.sin(pitch)*0.14, lerp(H.hip[2], H.ads[2], a)+ml*0.22);
    if(sprint>0) _ta.lerp(_tc.set(-0.06, 1.12, 0.22), sprint);
    _ta.y-=sw*0.32; if(th>=0) _ta.lerp(_tc.set(0.12, 1.12, 0.22), Math.sin(th*Math.PI));
    if(one) _ta.set(-0.26, 1.38, 0.30);
    P.g.localToWorld(_ta);
    // the way it points: at the crosshair's point (never closer than two metres, or a wall at your nose would turn it
    // side on), or across the chest at a sprint, or down while it is changed or held through a throw
    _tb.copy(TPG.aim); if(_tb.distanceTo(_ta)<2){ _tb.copy(_ta).addScaledVector(_d, 2); }
    if(sprint>0 || sw>0 || th>=0){ const k=Math.max(sprint, sw, th>=0 ? Math.sin(th*Math.PI) : 0);
      _tc.set(0.55, -0.7, 1).normalize(); _tc.applyQuaternion(P.g.quaternion); _tc.multiplyScalar(2).add(_ta); _tb.lerp(_tc, k); }
    TPG.M.lookAt(_ta, _tb, _tUp); TPG.M.setPosition(_ta);
    // and what moves it in the hands: the kick back and up, a reload's tip and turn, the shove up
    _tE.set(S.kickR*0.11+ml*0.3-rl*0.28, 0, -rl*0.55); _tR.makeRotationFromEuler(_tE); TPG.M.multiply(_tR);
    _tR.makeTranslation(0, 0, S.kick*0.05); TPG.M.multiply(_tR);
    // into the spine's frame, as its child
    TPG.Mi.copy(sp.matrixWorld).invert(); gm.matrix.multiplyMatrices(TPG.Mi, TPG.M); gm.matrixWorldNeedsUpdate=true;
    // the pump, the warhead, as in your view
    if(gm.userData.warhead) gm.userData.warhead.visible=S.reloading ? S.reloadT<=g.reload*0.45 : S.mag[g.id]>0;
    if(gm.userData.strings){ const sp=spanned(g); gm.userData.strings[0].visible=sp; gm.userData.strings[1].visible=!sp; }
    if(gm.userData.pump){ const c=g.rate>0 && S.cycle>0 ? Math.sin(clamp((g.rate-S.cycle-0.2)/0.45, 0, 1)*Math.PI) : 0; gm.userData.pump.position.z=-0.25+c*0.075; gm.userData.pump.updateMatrix(); }
    gm.updateMatrixWorld(true);
    // the hands: the right on the grip, the left on the fore-end (or at the magazine through a reload); a throw is the
    // right arm's alone, over the top; on a ladder the left stays on the rungs
    const lp=_tc.set(H.l[0], H.l[1], H.l[2]); if(gm.userData.pump && H===TPH.shotgun) lp.z=-0.25+gm.userData.pump.position.z+0.25;
    if(rl>0){ const u=Math.sin(clamp(1-S.reloadT/g.reload, 0, 1)*Math.PI); lp.lerp(_ta.set(H.mag[0], H.mag[1], H.mag[2]), Math.min(1, rl*1.4)); lp.y-=u*0.18*rl; }
    lp.applyMatrix4(gm.matrix);                                              // (the gun's frame into the spine's)
    if(!one) _armTo(P, J.shR, J.elR, lp, _tPoleL);
    if(th>=0){ const u=th, wind=smoothstep(0, 0.35, u), go=smoothstep(0.35, 0.75, u);
      Bn[J.shL].rotation.set(-3.5*wind+2.5*go, 0, -0.25); Bn[J.elL].rotation.set(-1.7*wind+1.45*go, 0, 0); }      // (up and back behind the head, then over)
    else { _tb.set(H.r[0], H.r[1], H.r[2]).applyMatrix4(gm.matrix); _armTo(P, J.shL, J.elL, _tb, _tPoleR); }
    // the muzzle, in the world: the flash there, and its light (Z.frame)
    gm.userData.muzzle.getWorldPosition(TPG.mw);
    if(S.flashT>0){ const f=TPG.flash; f.visible=true; f.position.copy(TPG.mw);
      const s=(g.id==="rocket" ? 0.75 : g.id==="shotgun" ? 0.6 : g.id==="pistol" ? 0.38 : 0.5)*(0.8+Math.random()*0.4); f.scale.set(s, s, s); f.material.rotation=Math.random()*6.28; }
  }
  Z.render=function(){
    if(!vm.scene || Z.dead || atGame() || droneMode || driving || (typeof BOAT!=="undefined" && BOAT.on) || seated) return;
    if(TPV()) return;                                                     // (the view is behind you: the gun is in your hands in the world)
    const ac=renderer.autoClear; renderer.autoClear=false; renderer.clearDepth(); renderer.render(vm.scene, vm.cam); renderer.autoClear=ac;
  };

  /* ======================================================================
     BLOOD, DUST, POOLS
     ====================================================================== */
  function blotTex(seed, soft){
    return signTex(128, 128, (c,W,H)=>{ const r=_trng(seed); c.clearRect(0,0,W,H);
      for(let k=0;k<(soft ? 1 : 9);k++){ const x=W/2+(k ? (r()-0.5)*W*0.45 : 0), y=H/2+(k ? (r()-0.5)*H*0.45 : 0), rr=(k ? 0.12+r()*0.16 : 0.32)*W;
        const g=c.createRadialGradient(x,y,0,x,y,rr); g.addColorStop(0,"rgba(255,255,255,1)"); g.addColorStop(0.55,"rgba(255,255,255,0.85)"); g.addColorStop(1,"rgba(255,255,255,0)");
        c.fillStyle=g; c.beginPath(); c.arc(x,y,rr,0,7); c.fill(); }
      if(!soft) for(let k=0;k<26;k++){ const a=r()*Math.PI*2, d=(0.3+r()*0.18)*W, s=1.5+r()*4; c.fillStyle="rgba(255,255,255,"+(0.5+r()*0.5).toFixed(2)+")";
        c.beginPath(); c.arc(W/2+Math.cos(a)*d, H/2+Math.sin(a)*d, s, 0, 7); c.fill(); } });
  }
  function particles(n, color, size){
    const P={n:0, max:n, pos:new Float32Array(n*3), vel:new Float32Array(n*3), life:new Float32Array(n), gy:new Float32Array(n), pool:new Uint8Array(n)};
    const geo=new T.BufferGeometry(); P.attr=new T.BufferAttribute(P.pos, 3); P.attr.setUsage(T.DynamicDrawUsage); geo.setAttribute("position", P.attr); geo.setDrawRange(0, 0);
    P.mat=new T.PointsMaterial({color:color, size:size, sizeAttenuation:true, transparent:true, opacity:0.95, depthWrite:false});
    P.base=new T.Color(color); P.pts=new T.Points(geo, P.mat); P.pts.frustumCulled=false; P.pts.visible=false; scene.add(P.pts);
    P.add=(x,y,z, vx,vy,vz, life, gy, pool)=>{ if(P.n>=P.max) return; const i=P.n++;
      P.pos[i*3]=x; P.pos[i*3+1]=y; P.pos[i*3+2]=z; P.vel[i*3]=vx; P.vel[i*3+1]=vy; P.vel[i*3+2]=vz; P.life[i]=life; P.gy[i]=gy; P.pool[i]=pool?1:0; };
    P.step=(dt, onLand)=>{
      for(let i=0;i<P.n;i++){
        P.vel[i*3+1]-=9.8*dt; const f=Math.max(0,1-dt*1.2); P.vel[i*3]*=f; P.vel[i*3+2]*=f;
        P.pos[i*3]+=P.vel[i*3]*dt; P.pos[i*3+1]+=P.vel[i*3+1]*dt; P.pos[i*3+2]+=P.vel[i*3+2]*dt; P.life[i]-=dt;
        const landed=P.pos[i*3+1]<P.gy[i];
        if(landed && onLand && P.pool[i]) onLand(P.pos[i*3], P.gy[i], P.pos[i*3+2]);
        if(P.life[i]<=0 || landed){ const j=--P.n;
          for(let k=0;k<3;k++){ P.pos[i*3+k]=P.pos[j*3+k]; P.vel[i*3+k]=P.vel[j*3+k]; } P.life[i]=P.life[j]; P.gy[i]=P.gy[j]; P.pool[i]=P.pool[j]; i--; }
      }
      P.attr.needsUpdate=true; P.pts.geometry.setDrawRange(0, P.n); P.pts.visible=P.n>0;
    };
    return P;
  }
  const blood={}, dust={}, fx={};
  function buildFX(){
    blood.P=particles(900, 0x6a0704, 0.05); dust.P=particles(300, 0x8a8270, 0.04);
    const mistT=blotTex(91, true);
    const sprites=(n, col)=>{ const L=[]; for(let k=0;k<n;k++){ const s=new T.Sprite(new T.SpriteMaterial({map:mistT, color:col, transparent:true, depthWrite:false, opacity:0}));
      s.visible=false; scene.add(s); L.push({s:s, t:0, life:0.5, g:1}); } return L; };
    blood.mists=sprites(24, 0x5a0604); dust.puffs=sprites(16, 0x8a8478);
    const pop=(L, at, size, life, op)=>{ const m=L.find(q=>q.t<=0)||L[0]; m.s.position.copy(at); m.t=life; m.life=life; m.size=size; m.op=op; m.s.visible=true; m.s.material.rotation=Math.random()*6.28; };
    blood.mist=(at, k)=>pop(blood.mists, at, 0.5*(k||1), 0.45, 0.75);
    dust.mist=(at)=>pop(dust.puffs, at, 0.35, 0.5, 0.55);
    // the pools and the spatter on the ground: soft-edged, dark, laid a centimetre and a half over whatever is there
    blood.decMat=new T.MeshStandardMaterial({map:blotTex(77, false), color:0x4a0603, transparent:true, depthWrite:false, roughness:0.35,
      polygonOffset:true, polygonOffsetFactor:-6, polygonOffsetUnits:-6});
    blood.decals=[]; blood.di=0;
    for(let k=0;k<110;k++){ const m=new T.Mesh(new T.PlaneGeometry(1,1), blood.decMat); m.rotation.x=-Math.PI/2; m.visible=false; m.receiveShadow=true; scene.add(m); blood.decals.push(m); }
    blood.decal=(x, z, y, s)=>{ const m=blood.decals[blood.di++%blood.decals.length]; m.position.set(x, y+0.014, z); m.rotation.z=Math.random()*6.28; m.scale.set(s, s*(0.7+Math.random()*0.5), 1); m.visible=true; };
    blood.burst=(at, dir, n, k)=>{
      const gy=surfaceY(at.x, at.z, at.y)+0.01;
      for(let i=0;i<n;i++){ const sp=(1.2+Math.random()*3.2)*(k||1);
        blood.P.add(at.x, at.y, at.z, dir.x*sp*0.8+(Math.random()-0.5)*2.4, (Math.random()*0.9+0.2)*sp*0.7, dir.z*sp*0.8+(Math.random()-0.5)*2.4, 1.6, gy, i<2); }
      blood.mist(at, k);
    };
    dust.puff=(at, ground)=>{ const gy=(ground ? at.y : surfaceY(at.x, at.z, at.y))-0.02;
      for(let i=0;i<8;i++) dust.P.add(at.x, at.y, at.z, (Math.random()-0.5)*2, Math.random()*2.2, (Math.random()-0.5)*2, 0.6, gy, false);
      dust.mist(at); };
    // a tracer: a streak from the gun to where it went, for a frame or two
    const tg=new T.BufferGeometry(); tg.setAttribute("position", new T.BufferAttribute(new Float32Array(6), 3));
    fx.line=new T.Line(tg, new T.LineBasicMaterial({color:0xffe2a0, transparent:true, opacity:0.55, depthWrite:false})); fx.line.visible=false; fx.line.frustumCulled=false; scene.add(fx.line); fx.lt=0;
    // a bomb's fire: a ball of it, gone in a third of a second
    { const ft=blotTex(31, true); fx.ball=new T.Sprite(new T.SpriteMaterial({map:ft, color:0xffa040, blending:T.AdditiveBlending, transparent:true, depthWrite:false, opacity:0}));
      fx.ball.visible=false; scene.add(fx.ball); fx.bt=0; }
    fx.fire=(at)=>{ fx.ball.position.copy(at); fx.bt=0.5; fx.ball.visible=true; };
    // and its smoke: a column of dark lumps that rise and spread and thin over three seconds or so
    { const smTex=blotTex(91, false); fx.smoke=[];
      for(let k=0;k<9;k++){ const s=new T.Sprite(new T.SpriteMaterial({map:smTex, color:0x3c3b36, transparent:true, depthWrite:false, opacity:0}));
        s.visible=false; scene.add(s); fx.smoke.push({s:s, t:0, life:1, vx:0, vy:0, vz:0, sz:1}); } }
    fx.boomSmoke=(at)=>{ for(const m of fx.smoke){ m.s.position.set(at.x+(Math.random()-0.5)*1.8, at.y+Math.random()*1.4, at.z+(Math.random()-0.5)*1.8);
        m.vx=(Math.random()-0.5)*1.4; m.vy=1.4+Math.random()*2.2; m.vz=(Math.random()-0.5)*1.4; m.t=m.life=2.4+Math.random()*1.6; m.sz=2.2+Math.random()*2.4;
        m.s.material.rotation=Math.random()*6.28; m.s.visible=true; }
      // and what it throws: grit and bits of whatever was there, out and up
      const gy=surfaceY(at.x, at.z, at.y)-0.02;
      for(let i=0;i<28;i++){ const a=Math.random()*6.28, sp=3+Math.random()*7; dust.P.add(at.x, at.y, at.z, Math.sin(a)*sp, 2.5+Math.random()*7, Math.cos(a)*sp, 1.4, gy, false); } };
    blood.scMat=new T.MeshStandardMaterial({map:blotTex(78, false), color:0x14110e, transparent:true, depthWrite:false, roughness:0.9,
      polygonOffset:true, polygonOffsetFactor:-6, polygonOffsetUnits:-6});
    blood.scs=[]; blood.si=0; for(let k=0;k<10;k++){ const m=new T.Mesh(new T.PlaneGeometry(1,1), blood.scMat); m.rotation.x=-Math.PI/2; m.visible=false; scene.add(m); blood.scs.push(m); }
    blood.scorch=(x, z, y)=>{ const m=blood.scs[blood.si++%blood.scs.length]; m.position.set(x, y+0.012, z); m.rotation.z=Math.random()*6.28; m.scale.set(4.2, 4.2, 1); m.visible=true; };
    fx.tracer=(end)=>{ const a=fx.line.geometry.attributes.position; camera.getWorldDirection(_v1); _v2.set(0,1,0).cross(_v1).normalize();
      let sx=camera.position.x+_v1.x*0.8-_v2.x*0.12, sy=camera.position.y+_v1.y*0.8-0.1, sz=camera.position.z+_v1.z*0.8-_v2.z*0.12;
      if(TPG.on){ sx=TPG.mw.x; sy=TPG.mw.y; sz=TPG.mw.z; }                    // (from behind you: out of the muzzle you can see)
      a.setXYZ(0, sx, sy, sz); a.setXYZ(1, end.x, end.y, end.z); a.needsUpdate=true; fx.line.visible=true; fx.lt=0.05; };
  }
  function updateFX(dt, light){
    let pooled=0;
    blood.P.step(dt, (x,y,z)=>{ if(pooled++<3) blood.decal(x, z, y-0.01, 0.12+Math.random()*0.22); }); dust.P.step(dt, null);
    blood.P.mat.color.copy(blood.P.base).multiplyScalar(0.35+0.65*light); dust.P.mat.color.copy(dust.P.base).multiplyScalar(0.3+0.7*light);
    for(const L of [blood.mists, dust.puffs]) for(const m of L){ if(m.t<=0) continue; m.t-=dt; const u=1-m.t/m.life;
      m.s.scale.setScalar(m.size*(0.4+u*1.2)); m.s.material.opacity=m.op*(1-u)*(0.4+0.6*light); if(m.t<=0) m.s.visible=false; }
    if(fx.lt>0){ fx.lt-=dt; if(fx.lt<=0) fx.line.visible=false; }
    // the fire: white-hot and small, then a big orange ball going out
    if(fx.bt>0){ fx.bt-=dt; const u=Math.min(1, 1-fx.bt/0.5); fx.ball.scale.setScalar(2.5+u*10); fx.ball.material.opacity=Math.pow(Math.max(0, 1-u), 0.7)*0.95;
      fx.ball.material.color.setHex(0xfff2c8).lerp(_c8.setHex(0xff5a14), Math.min(1, u*1.6)); if(fx.bt<=0) fx.ball.visible=false; }
    for(const m of fx.smoke){ if(m.t<=0) continue; m.t-=dt; const u=1-m.t/m.life;
      m.s.position.x+=m.vx*dt; m.s.position.y+=m.vy*dt; m.s.position.z+=m.vz*dt; m.vy*=1-dt*0.5;
      m.s.scale.setScalar(m.sz*(0.6+u*2.2)); m.s.material.opacity=0.8*Math.min(1, u*10)*Math.pow(1-u, 1.3);
      m.s.material.color.setHex(0x3c3b36).multiplyScalar(0.35+0.65*light); if(m.t<=0) m.s.visible=false; }
    BOOM.mod.v=Math.max(0, BOOM.mod.v-dt*3.5);
  }

  /* ======================================================================
     PICKUPS
     ====================================================================== */
  const PK=[];
  const LABEL={"ROCKETS":["ROCKETS","#4c5434","#e8e4c8"], "FUEL":["FUEL","#c42a1a","#f2e8d0"], "BOLTS":["BOLTS","#5e4428","#eedcbc"], "GAS":["MIX GAS","#d0781a","#1e1408"], "9MM":["9MM","#c8a040","#2a1a0a"], "12 GAUGE":["12 GA","#a8281c","#f2e8d0"], "5.56":["5.56","#4a5a32","#e8e4c8"], ".30-06":[".30-06","#2e4a2e","#e8dca8"]};
  const PMAT={};
  function labelMat(txt, bg, fg){ return new T.MeshStandardMaterial({roughness:0.7, map:signTex(128, 64, (c,W,H)=>{ c.fillStyle=bg; c.fillRect(0,0,W,H);
    c.strokeStyle=fg; c.lineWidth=4; c.strokeRect(6,6,W-12,H-12); c.fillStyle=fg; fitText(c, txt, W*0.8, H*0.6, W/2, H/2, "700", "Oswald, Arial"); })}); }
  function crossMat(bg, fg){ return new T.MeshStandardMaterial({roughness:0.6, map:signTex(64, 64, (c,W,H)=>{ c.fillStyle=bg; c.fillRect(0,0,W,H); c.fillStyle=fg;
    c.fillRect(W*0.38, H*0.16, W*0.24, H*0.68); c.fillRect(W*0.16, H*0.38, W*0.68, H*0.24); })}); }
  const GLOWT={};
  function pickupMesh(kind){
    const g=new T.Group(), item=new T.Group(); g.add(item);
    const [type, sub]=kind.split(":");
    let col=0xe8c050;
    if(type==="ammo" && sub==="BOLTS"){
      // a bundle of bolts in a canvas quiver: the quiver, six shafts standing out of it, their fletching
      col=0xe8c070; const L=LABEL.BOLTS; if(!PMAT.aBOLTS) PMAT.aBOLTS=labelMat(L[0], L[1], L[2]);
      const cv=new T.MeshStandardMaterial({color:0x6a5a3a, roughness:0.9});
      item.add(new T.Mesh(new T.BoxGeometry(0.10, 0.24, 0.07), [cv, cv, cv, cv, PMAT.aBOLTS, cv]));
      for(let k=0;k<6;k++){ const x=-0.03+(k%3)*0.03, z=-0.015+((k/3)|0)*0.03;
        part(item, new T.CylinderGeometry(0.0045, 0.0045, 0.16, 6), MAT.bolt, x, 0.19, z); part(item, BOX(0.002, 0.04, 0.016), MAT.fletch, x, 0.24, z); }
    }else if(type==="ammo" && (sub==="FUEL" || sub==="GAS")){
      // a jerrycan (red, the flame gun's; orange, the saw's mix): its body, the label, the handle, the spout
      col=0xe86a2a; const L=LABEL[sub], ky="a"+sub; if(!PMAT[ky]) PMAT[ky]=labelMat(L[0], L[1], L[2]);
      const rd=new T.MeshStandardMaterial({color:sub==="GAS" ? 0xc06a18 : 0xb02a1c, roughness:0.5, metalness:0.2});
      item.add(new T.Mesh(new T.BoxGeometry(0.11, 0.26, 0.20), [rd, rd, rd, rd, PMAT[ky], rd])); part(item, BOX(0.03, 0.03, 0.13), MAT.dark, 0, 0.145, 0.02);
      part(item, new T.CylinderGeometry(0.014, 0.018, 0.07, 10), rd, 0, 0.15, -0.085, 0.5);
    }else if(type==="ammo" && sub==="ROCKETS"){
      // a wooden case, lid off, three rounds in it nose to tail
      col=0xe8a050; const L=LABEL.ROCKETS; if(!PMAT.aROCKETS) PMAT.aROCKETS=labelMat(L[0], L[1], L[2]);
      const wd=new T.MeshStandardMaterial({color:0x5a5a32, roughness:0.9});
      item.add(new T.Mesh(new T.BoxGeometry(0.62, 0.12, 0.30), [wd, wd, wd, wd, PMAT.aROCKETS, wd]));
      for(let k=0;k<3;k++){ part(item, new T.CylinderGeometry(0.04, 0.04, 0.42, 12), MAT.olive, -0.04, 0.105, -0.09+k*0.09, 0, 0, Math.PI/2);
        part(item, new T.CylinderGeometry(0.004, 0.04, 0.14, 12), MAT.dark, 0.24, 0.105, -0.09+k*0.09, 0, 0, -Math.PI/2); }
    }else if(type==="bombs"){
      // a crate of them, lid off
      col=0xe86a2a; const wd=new T.MeshStandardMaterial({color:0x6a6a3a, roughness:0.9}), mt=new T.MeshStandardMaterial({color:0x5a5e60, metalness:0.4, roughness:0.5});
      part(item, BOX(0.42, 0.16, 0.28), wd, 0, 0, 0);
      for(let k=0;k<3;k++) part(item, new T.CylinderGeometry(0.035, 0.035, 0.24, 10), mt, -0.12+k*0.12, 0.10, 0, 0, 0, Math.PI/2);
    }else if(type==="ammo"){
      const L=LABEL[sub], key="a"+sub; if(!PMAT[key]) PMAT[key]=labelMat(L[0], L[1], L[2]);
      const side=new T.MeshStandardMaterial({color:L[1], roughness:0.7}), mats=[side, side, PMAT[key], side, side, side];
      const w=sub==="5.56" ? 0.28 : 0.22, h=sub==="5.56" ? 0.16 : 0.11, d=sub==="5.56" ? 0.13 : 0.14;
      item.add(new T.Mesh(new T.BoxGeometry(w,h,d), mats));
      if(sub==="5.56") part(item, BOX(0.1,0.02,0.02), MAT.dark, 0, h/2+0.012, 0);
    }else if(type==="roofgun"){
      // a long olive crate, its lid off, the gun lying in it and a belt beside it
      col=0xf0eccc; const wd=new T.MeshStandardMaterial({color:0x4a4e36, roughness:0.85});
      part(item, BOX(0.7, 0.12, 0.26), wd, 0, 0, 0); part(item, BOX(0.5, 0.05, 0.07), MAT.dark, 0, 0.085, 0.03);
      part(item, new T.CylinderGeometry(0.012, 0.012, 0.4, 8), MAT.metal, 0.35, 0.09, 0.03, 0, 0, Math.PI/2); part(item, BOX(0.12, 0.08, 0.08), new T.MeshStandardMaterial({color:0x6a6a3a, roughness:0.7}), -0.2, 0.1, -0.07);
    }else if(type==="bomb"){
      col=0xe86a2a; const mt=new T.MeshStandardMaterial({color:0x5a5e60, metalness:0.4, roughness:0.5});
      for(const dz of [-0.05, 0.05]){ part(item, new T.CylinderGeometry(0.035, 0.035, 0.22, 10), mt, 0, 0.035, dz, 0, 0, Math.PI/2);
        for(const x of [-0.115, 0.115]) part(item, new T.CylinderGeometry(0.042, 0.042, 0.03, 10), mt, x, 0.035, dz, 0, 0, Math.PI/2); }
      part(item, BOX(0.08, 0.085, 0.17), new T.MeshStandardMaterial({color:0x6a6a2a, roughness:0.9}), 0, 0.04, 0);
    }else if(type==="health" || type==="medkit"){
      col=0xe04040;
      if(type==="medkit"){ if(!PMAT.kit) PMAT.kit=crossMat("#c8281c", "#f2efe6"); const s=new T.MeshStandardMaterial({color:0xc8281c, roughness:0.6});
        item.add(new T.Mesh(new T.BoxGeometry(0.32,0.12,0.22), [s,s,PMAT.kit,s,s,s])); part(item, BOX(0.12,0.025,0.025), MAT.dark, 0, 0.075, 0); }
      else { if(!PMAT.aid) PMAT.aid=crossMat("#f2efe6", "#c8281c"); const s=new T.MeshStandardMaterial({color:0xf2efe6, roughness:0.6});
        item.add(new T.Mesh(new T.BoxGeometry(0.16,0.06,0.11), [s,s,PMAT.aid,s,s,s])); }
    }else{
      col=0xf0eccc; const m=makeGun(sub, false); m.rotation.set(0, 0, Math.PI/2); item.add(m);
    }
    if(!GLOWT.t) GLOWT.t=blotTex(55, true);
    const glow=new T.Mesh(new T.PlaneGeometry(1.3,1.3), new T.MeshBasicMaterial({map:GLOWT.t, color:col, transparent:true, opacity:0.35, depthWrite:false,
      blending:T.AdditiveBlending, polygonOffset:true, polygonOffsetFactor:-7, polygonOffsetUnits:-7}));
    glow.rotation.x=-Math.PI/2; glow.scale.setScalar(1.25); g.add(glow); g.userData={item:item, glow:glow};
    item.scale.setScalar(1.6);                                            // (bigger than life, to be seen across a lot in the gloom)
    item.traverse(o=>{ if(o.isMesh) o.castShadow=true; });
    return g;
  }
  // a pickup taken or gone is let go of properly: its own geometry and materials freed (each one built its own), the
  // shared ones (MAT's, the labels in PMAT) kept, and textures never (they are all shared)
  function dropMesh(g){
    scene.remove(g); const keep=new Set(Object.values(MAT).concat(Object.values(PMAT)));
    g.traverse(o=>{ if(!o.isMesh) return; if(o.geometry) o.geometry.dispose();
      for(const m of (Array.isArray(o.material) ? o.material : [o.material])) if(m && !keep.has(m)) m.dispose(); });
  }
  function placePickup(kind, x, z, y, o){
    const g=pickupMesh(kind); g.position.set(x, y, z); g.userData.glow.position.y=0.03; scene.add(g);
    const p=Object.assign({kind:kind, x:x, z:z, y:y, g:g, t:Math.random()*6}, o||{}); PK.push(p); return p;
  }
  function dropPickup(kind, x, z, y){ const s=freeSpot(x, z, y, 1.6); if(s) placePickup(kind, s.x, s.z, s.y, {dyn:true, life:90}); }
  // the caches: at places you know, they come back a while after you have them
  const CACHES=[
    [-3.5, 2.5, 0, "ammo:9MM"], [-72, 30, 0, "health"], [4, -58, 0, "ammo:9MM"], [37, 31, 0, "gun:shotgun"], [30, 42, 0, "ammo:12 GAUGE"],
    [82, -179, 2.7, "ammo:5.56"], [286, 49, undefined, "medkit"], [312, 156, undefined, "ammo:12 GAUGE"], [18, 80, undefined, "health"],
    [139, 109, undefined, "gun:carbine"], [88, -1230, undefined, "medkit"], [150, -1114, undefined, "gun:rifle"], [909, -1250, undefined, "ammo:5.56"],
    [1300, -1250, undefined, "ammo:9MM"], [1445, -1236, undefined, "medkit"], [1437, -1189, undefined, "ammo:12 GAUGE"], [-61.5, -2940, undefined, "ammo:5.56"],
    [-56.2, -2918.4, -8.8, "gun:rifle"], [1200, -1180, undefined, "health"], [-10, -1385, undefined, "ammo:5.56"], [-45, -2975, undefined, "health"],
    // the pipe bombs: the garage's bench, the fireworks outlet (of course), the farm's machine shed, the weigh station's apron
    [34, 34, 0, "bomb"], [912, -1262, undefined, "bomb"], [152, -1112, undefined, "bomb"], [-48, -2968, undefined, "bomb"],
    // up on two of the roofs, for whoever climbs the ladders: shells on the fuel stop's, rifle rounds on the fireworks store's
    [-27, -1258, 4.42, "ammo:12 GAUGE"], [909, -1266, 6.67, "ammo:.30-06"],
    // the roof gun's crates: by the garage, at the fuel stop's pumps, in the weigh station's lot, by the brewery (its belt the second time)
    [27, 22, 0, "roofgun"], [-34, -1236, undefined, "roofgun"], [-52, -2958, undefined, "roofgun"], [1255, -1235, undefined, "roofgun"],
    // and up the water tower, for whoever gets up there
    [WATERTOWER.x+6.5, WATERTOWER.z+1.6, WATERTOWER.catwalk, "ammo:.30-06"],
    // the flamethrower at the fireworks outlet; fuel at the pumps, in the garage and by the farm's tank
    [903, -1268, undefined, "gun:flamer"], [-22, -1232, undefined, "ammo:FUEL"], [36, 29, 0, "ammo:FUEL"], [158, -1118, undefined, "ammo:FUEL"],
    // and the emergency stores in the boiler hall (12e), in front of the locker and the crates: every kind, and pipe bombs by the crate
    ...[["ammo:9MM",87.0,-279.3],["ammo:12 GAUGE",87.8,-279.3],["ammo:5.56",88.6,-279.3],["ammo:.30-06",90.4,-279.3],["ammo:FUEL",91.2,-279.3],
        ["bombs",88.0,-278.2],["bombs",89.4,-278.2],["medkit",90.8,-278.2],["gun:flamer",92.0,-278.4],
        // (and a row more in front: the launcher and its rockets)
        ["gun:rocket",88.6,-277.1],["ammo:ROCKETS",89.9,-277.1],["ammo:ROCKETS",91.2,-277.1],
        // (and the crossbow and the saw, with a quiver and a can each)
        ["gun:crossbow",88.6,-276.0],["ammo:BOLTS",89.9,-276.0],["gun:saw",91.2,-276.0],["ammo:GAS",92.4,-276.0]].map(([k,x,z])=>[x, z, SUBBASE.y-5.0, k]),
    // the crossbow and its bolts in the farm's machine shed by the rifle; the saw in the garage, its mix by it and at the farm
    [146, -1110, undefined, "gun:crossbow"], [154, -1116, undefined, "ammo:BOLTS"], [-50, -2964, undefined, "ammo:BOLTS"],
    [31, 26, 0, "gun:saw"], [33, 38, 0, "ammo:GAS"], [161, -1121, undefined, "ammo:GAS"],
    // a launcher up on the substation's control house, and rockets up on the scale house, for whoever climbs the ladders (06's roofLadder)
    ...ROOF_WALKS.filter(w=>/CONTROL HOUSE|SCALE HOUSE/.test(w.label)).map(w=>[(w.x0+w.x1)/2, (w.z0+w.z1)/2, w.y+0.4, /CONTROL/.test(w.label) ? "gun:rocket" : "ammo:ROCKETS"])];
  let cachesBuilt=false;
  function buildCaches(){
    if(cachesBuilt) return; cachesBuilt=true;
    for(const [x, z, yh, kind] of CACHES){ const s=freeSpot(x, z, yh, 5); if(s) placePickup(kind, s.x, s.z, s.y, {cache:true, kind0:kind}); }
  }
  function take(p){
    const [type, sub]=p.kind.split(":");
    if(type==="roofgun"){ if(S.roofKit && S.belt>=BELT_MAX) return false;
      if(!S.roofKit){ S.roofKit=true; S.belt=300; feed("A ROOF GUN  ·  IT GOES ON WHATEVER YOU DRIVE", "#f2efd8"); banner("ROOF GUN", "GET IN A CAR · CLICK TO FIRE"); }
      else { const n=Math.min(200, BELT_MAX-S.belt); S.belt+=n; feed("+"+n+" ROOF GUN BELT", "#e8c860"); }
      snd.pick(2); return true; }
    if(type==="bomb"){ if(S.bombs>=BOMB_MAX) return false; S.bombs++; feed("+1 PIPE BOMB  ·  F TO THROW", "#e8a060"); snd.pick(0); return true; }
    if(type==="bombs"){ if(S.bombs>=BOMB_MAX) return false; const n=BOMB_MAX-S.bombs; S.bombs=BOMB_MAX; feed("+"+n+" PIPE BOMBS  ·  F TO THROW", "#e8a060"); snd.pick(2); return true; }
    if(type==="ammo"){ if(S.ammo[sub]>=AMMO_MAX[sub]) return false; const n=Math.min(AMMO_BOX[sub], AMMO_MAX[sub]-S.ammo[sub]); S.ammo[sub]+=n; feed("+"+n+" "+sub, "#e8c860"); snd.pick(0); }
    else if(type==="health" || type==="medkit"){ if(Z.hp>=100) return false; const n=type==="medkit" ? 60 : 25; Z.hp=Math.min(100, Z.hp+n); feed(type==="medkit" ? "FIRST AID KIT  +"+n : "BANDAGES  +"+n, "#f08080"); snd.pick(1); }
    else { const g=GUN(sub), had=S.have[sub]; S.have[sub]=true; if(!had) S.mag[sub]=g.mag;
      S.ammo[g.ammo]=Math.min(AMMO_MAX[g.ammo], S.ammo[g.ammo]+AMMO_BOX[g.ammo]*2);
      feed(had ? g.name+" AMMO" : g.name+"  ·  "+g.slot, "#f2efd8"); snd.pick(2);
      if(!had){ select(g.slot); banner(g.name, g.bolt ? "PRESS "+g.slot+" · QUIET · WALK OVER A BOLT TO HAVE IT BACK" : g.saw ? "PRESS "+g.slot+" · HOLD TO CUT · R FILLS IT" : "PRESS "+g.slot+" FOR IT"); } }
    return true;
  }
  function updatePickups(dt){
    const px=player.pos.x, pz=player.pos.z, py=player.feetY;
    for(let i=PK.length-1;i>=0;i--){ const p=PK[i];
      p.t+=dt;
      if(p.gone){ p.respawn-=dt; if(p.respawn<=0){ p.gone=false; p.g.visible=true; } continue; }
      const it=p.g.userData.item; it.position.y=0.38+Math.sin(p.t*2.2)*0.06; it.rotation.y+=dt*1.3;
      p.g.userData.glow.material.opacity=0.34+0.16*Math.sin(p.t*3);
      if(p.dyn){ p.life-=dt; if(p.life<=0 || Math.hypot(p.x-px, p.z-pz)>160){ dropMesh(p.g); PK.splice(i,1); continue; } }
      if(Z.dead) continue;
      if(Math.hypot(p.x-px, p.z-pz)<1.2 && Math.abs(p.y-py)<1.6 && take(p)){
        if(p.cache){ p.gone=true; p.g.visible=false; p.respawn=120+Math.random()*60;
          if(p.kind.startsWith("gun:")){ const g=GUN(p.kind.slice(4)); dropMesh(p.g); p.kind="ammo:"+g.ammo; p.g=pickupMesh(p.kind); p.g.position.set(p.x, p.y, p.z); p.g.userData.glow.position.y=0.03; p.g.visible=false; scene.add(p.g); } }
        else { dropMesh(p.g); PK.splice(i,1); } }
    }
    // more turns up round you as you go: what you are short of most
    S.supplyT-=dt;
    if(S.supplyT<=0){ S.supplyT=22+Math.random()*16;
      const near=PK.filter(p=>!p.gone && Math.hypot(p.x-px, p.z-pz)<45).length;
      if(near<3){ const kind=wantKind();
        for(let k=0;k<10;k++){ const a=Math.random()*Math.PI*2, r=10+Math.random()*24, x=px+Math.sin(a)*r, z=pz+Math.cos(a)*r, y=okSpot(x, z, py);
          if(y===null || Math.abs(y-py)>4 || edgeBetween(px, pz, x, z)) continue; placePickup(kind, x, z, y, {dyn:true, life:150}); break; } } }
  }
  function wantKind(){
    if(Z.hp<50 && Math.random()<0.55) return Math.random()<0.4 ? "medkit" : "health";
    if(!S.have.shotgun && Z.t>70) return "gun:shotgun";
    if(!S.have.carbine && Z.t>190) return "gun:carbine";
    if(!S.have.rifle && Z.t>320) return "gun:rifle";
    if(!S.have.crossbow && Z.t>260) return "gun:crossbow";
    if(!S.have.saw && Z.t>380) return "gun:saw";
    if(!S.have.flamer && Z.t>440) return "gun:flamer";
    if(!S.have.rocket && Z.t>560) return "gun:rocket";
    const owned=GUNS.filter(g=>S.have[g.id]); let best=owned[0], low=1e9;
    for(const g of owned){ const f=S.ammo[g.ammo]/AMMO_MAX[g.ammo]; if(f<low){ low=f; best=g; } }
    if(S.bombs<3 && Math.random()<0.18) return "bomb";
    return Math.random()<0.15 ? "health" : "ammo:"+best.ammo;
  }

  /* ======================================================================
     SOUND: made on 20's context
     ====================================================================== */
  const snd={}; let NB=null, ambSnd=null;
  const AC=()=>(typeof AUDIO!=="undefined" && AUDIO.ctx && AUDIO.on()) ? AUDIO.ctx() : null;
  function nb(){ if(!NB){ NB={white:AUDIO.noise(2,"white"), pink:AUDIO.noise(2,"pink"), brown:AUDIO.noise(3,"brown")}; } return NB; }
  function pv(x, z, k){ const c=camera.position, dx=x-c.x, dz=z-c.z, d=Math.hypot(dx,dz); camera.getWorldDirection(_v1);
    const rx=-_v1.z, rz=_v1.x; return {v:1/(1+d*d/(k||60)), pan:clamp((dx*rx+dz*rz)/(d+1), -0.9, 0.9)}; }
  function out(c, g, pan, outdoor){ let n=g; if(c.createStereoPanner && pan!==undefined){ const p=c.createStereoPanner(); p.pan.value=pan; g.connect(p); n=p; } n.connect(outdoor ? AUDIO.outLP() : AUDIO.master()); }
  function noiseHit(c, t, dur, type, f, q, peak, pan, outdoor, buf){
    const s=c.createBufferSource(); s.buffer=buf||nb().white; const fl=c.createBiquadFilter(); fl.type=type; fl.frequency.value=f; if(q) fl.Q.value=q;
    const g=c.createGain(); g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0008, t+dur);
    s.connect(fl); fl.connect(g); out(c, g, pan, outdoor); s.start(t, Math.random()*1.2, dur+0.05); return fl;
  }
  function osc(c, t, type, f0, f1, dur, peak, pan, outdoor, dest){
    const o=c.createOscillator(); o.type=type; o.frequency.setValueAtTime(f0, t); if(f1) o.frequency.exponentialRampToValueAtTime(f1, t+dur);
    const g=c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t+0.01); g.gain.exponentialRampToValueAtTime(0.0008, t+dur);
    o.connect(g); if(dest) g.connect(dest); else out(c, g, pan, outdoor); o.start(t); o.stop(t+dur+0.05); return o;
  }
  snd.gun=(kind)=>{ const c=AC(); if(!c) return; const t=c.currentTime+0.003;
    if(kind==="rocket"){
      // a hard thump out of the back of the tube, then the motor tearing away from you
      noiseHit(c, t, 0.22, "lowpass", 900, 0.7, 0.55); osc(c, t, "sine", 90, 38, 0.3, 0.5);
      const fl=noiseHit(c, t+0.04, 1.1, "bandpass", 1800, 1.4, 0.32); fl.frequency.exponentialRampToValueAtTime(420, t+1.1);
      const inside=indoorsAt(camera.position.x, camera.position.z, camera.position.y) || buriedAt(camera.position.x, camera.position.z, camera.position.y);
      if(!inside) noiseHit(c, t+0.3, 0.9, "lowpass", 500, 0.5, 0.12, 0, false, nb().brown);
      return; }
    if(kind==="crossbow"){
      // the string slapping home and the limbs' thrum: a short dry crack, a low twang under it, no echo to speak of
      noiseHit(c, t, 0.05, "bandpass", 1400, 1.5, 0.3); osc(c, t, "triangle", 180, 120, 0.22, 0.16); osc(c, t, "sine", 92, 70, 0.3, 0.12);
      noiseHit(c, t+0.02, 0.18, "highpass", 3500, 0.6, 0.05); return; }
    const P={pistol:[0.42,2600,0.14,150], shotgun:[0.62,1700,0.30,95], carbine:[0.36,3000,0.11,170], rifle:[0.7,2100,0.42,85]}[kind];
    const fl=noiseHit(c, t, P[2], "lowpass", P[1]*2, 0.7, P[0]); fl.frequency.exponentialRampToValueAtTime(P[1]*0.25, t+P[2]);
    osc(c, t, "sine", P[3], 34, 0.2, P[0]*0.9);
    const inside=indoorsAt(camera.position.x, camera.position.z, camera.position.y) || buriedAt(camera.position.x, camera.position.z, camera.position.y);
    // the woods give it back: a long low echo outdoors, a short hard ring in a room
    if(!inside){ for(const [dl, a] of [[0.24, 0.16],[0.55, 0.09],[1.1, 0.05]]) noiseHit(c, t+dl, 0.5, "lowpass", 600, 0.5, P[0]*a, (Math.random()-0.5)*1.2, false, nb().brown); }
    else noiseHit(c, t+0.03, 0.18, "bandpass", 900, 1.2, P[0]*0.25);
  };
  snd.tick=()=>{ const c=AC(); if(!c) return; noiseHit(c, c.currentTime, 0.02, "bandpass", 4200, 4, 0.08); };
  snd.click=()=>{ const c=AC(); if(!c) return; const t=c.currentTime; noiseHit(c, t, 0.03, "highpass", 3000, 0.7, 0.12); };
  snd.reload=(g, end)=>{ const c=AC(); if(!c) return; const t=c.currentTime;
    if(!end){ noiseHit(c, t+0.15, 0.05, "bandpass", 1800, 3, 0.16); noiseHit(c, t+g.reload*0.55, 0.06, "bandpass", 1400, 3, 0.18); }
    else { noiseHit(c, t, 0.05, "bandpass", 2200, 3, 0.2); noiseHit(c, t+0.08, 0.04, "bandpass", 2600, 4, 0.14); } };
  // the crossbow spanned: a long creak of the limbs coming back, the latch's click at the end (snd.reload's 'end')
  const _rl=snd.reload; snd.reload=(g, end)=>{ if(g.id==="saw"){ const c=AC(); if(!c) return; const t=c.currentTime;
      if(!end){ noiseHit(c, t+0.1, 0.12, "bandpass", 600, 2, 0.12); noiseHit(c, t+0.6, 0.5, "bandpass", 300, 1.2, 0.08); }
      else { noiseHit(c, t, 0.05, "bandpass", 1600, 3, 0.18); } return; }
    if(g.id!=="crossbow") return _rl(g, end); const c=AC(); if(!c) return; const t=c.currentTime;
    if(!end){ const fl=noiseHit(c, t+0.05, g.reload*0.8, "bandpass", 260, 4, 0.09); fl.frequency.exponentialRampToValueAtTime(520, t+g.reload*0.8); }
    else { noiseHit(c, t, 0.04, "bandpass", 2600, 4, 0.22); osc(c, t, "triangle", 1400, 900, 0.05, 0.05); } };
  snd.shell=()=>{ const c=AC(); if(!c) return; noiseHit(c, c.currentTime, 0.05, "bandpass", 1600, 2.5, 0.14); };
  snd.pump=()=>{ const c=AC(); if(!c) return; const t=c.currentTime; noiseHit(c, t, 0.06, "bandpass", 1100, 2, 0.22); noiseHit(c, t+0.16, 0.06, "bandpass", 1500, 2, 0.2); };
  snd.swish=()=>{ const c=AC(); if(!c) return; const fl=noiseHit(c, c.currentTime, 0.22, "bandpass", 500, 1.2, 0.08); fl.frequency.exponentialRampToValueAtTime(1800, c.currentTime+0.2); };
  snd.thud=()=>{ const c=AC(); if(!c) return; const t=c.currentTime; osc(c, t, "sine", 110, 50, 0.16, 0.3); noiseHit(c, t, 0.08, "lowpass", 500, 0.7, 0.2); };
  snd.flesh=(x,z)=>{ const c=AC(); if(!c) return; const q=pv(x,z,200), t=c.currentTime+0.01; noiseHit(c, t, 0.09, "lowpass", 520, 0.8, 0.28*q.v, q.pan, true); osc(c, t, "sine", 85, 45, 0.12, 0.16*q.v, q.pan, true); };
  // a groan: a rough low voice through two formants, sliding down, with a breath under it
  function voice(x, z, f0, dur, peak, rough, k){
    const c=AC(); if(!c) return; const q=pv(x, z, k||60); if(q.v<0.015) return;
    const t=c.currentTime+0.02, o=c.createOscillator(); o.type="sawtooth"; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0*(0.72+Math.random()*0.15), t+dur);
    const lfo=c.createOscillator(), lg=c.createGain(); lfo.frequency.value=4.5+Math.random()*3; lg.gain.value=f0*0.06; lfo.connect(lg); lg.connect(o.frequency);
    const g=c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak*q.v, t+dur*0.25); g.gain.setValueAtTime(peak*q.v, t+dur*0.6); g.gain.exponentialRampToValueAtTime(0.0008, t+dur);
    for(const [f, Q] of [[420+Math.random()*160, 5],[900+Math.random()*300, 7]]){ const b=c.createBiquadFilter(); b.type="bandpass"; b.frequency.value=f; b.Q.value=Q; o.connect(b); b.connect(g); }
    out(c, g, q.pan, true); o.start(t); lfo.start(t); o.stop(t+dur+0.1); lfo.stop(t+dur+0.1);
    const s=c.createBufferSource(); s.buffer=nb().pink; const bf=c.createBiquadFilter(); bf.type="bandpass"; bf.frequency.value=700; bf.Q.value=1;
    const ng=c.createGain(); ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(peak*q.v*rough, t+dur*0.3); ng.gain.exponentialRampToValueAtTime(0.0008, t+dur);
    s.connect(bf); bf.connect(ng); out(c, ng, q.pan, true); s.start(t, Math.random(), dur+0.1);
  }
  snd.groan=(x,z,kind)=>voice(x, z, kind==="brute" ? 62 : kind==="runner" ? 140 : 88+Math.random()*30, 1.1+Math.random()*1.0, kind==="brute" ? 0.32 : 0.22, 0.6);
  snd.snarl=(x,z,kind)=>voice(x, z, kind==="brute" ? 90 : 160, 0.55, 0.32, 1.4, 30);
  snd.shriek=(x,z)=>voice(x, z, 320, 0.9, 0.3, 1.2, 120);
  snd.die=(x,z,you)=>{ if(you){ const c=AC(); if(!c) return; const t=c.currentTime; osc(c, t, "sawtooth", 160, 70, 0.9, 0.12); osc(c, t+0.1, "sine", 55, 30, 1.6, 0.3); return; }
    voice(x, z, 70, 0.8, 0.22, 1.0, 40); };
  snd.hurt=()=>{ const c=AC(); if(!c) return; const t=c.currentTime; osc(c, t, "sawtooth", 210, 130, 0.22, 0.09); noiseHit(c, t, 0.12, "bandpass", 650, 1.5, 0.12); osc(c, t, "sine", 70, 40, 0.18, 0.25); };
  snd.pick=(k)=>{ const c=AC(); if(!c) return; const t=c.currentTime;
    if(k===0){ noiseHit(c, t, 0.04, "bandpass", 2400, 4, 0.14); noiseHit(c, t+0.07, 0.04, "bandpass", 2000, 4, 0.12); }
    else if(k===1){ osc(c, t, "sine", 520, 780, 0.18, 0.08); osc(c, t+0.1, "sine", 780, 1040, 0.22, 0.07); }
    else { noiseHit(c, t, 0.06, "bandpass", 1300, 2, 0.2); osc(c, t+0.05, "triangle", 330, 330, 0.3, 0.06); } };
  // a car through one: a heavy blow, a crack, the body against the glass
  snd.crunch=()=>{ const c=AC(); if(!c) return; const t=c.currentTime;
    osc(c, t, "sine", 95, 32, 0.32, 0.55); noiseHit(c, t, 0.18, "lowpass", 900, 0.8, 0.45); noiseHit(c, t+0.01, 0.04, "highpass", 2400, 0.7, 0.25);
    noiseHit(c, t+0.09, 0.12, "bandpass", 420, 1.6, 0.22); };
  let _roar=null;
  snd.flame=(on)=>{ const c=AC(); if(!c) return;
    if(on && !_roar){ const s=c.createBufferSource(); s.buffer=nb().brown; s.loop=true; const b=c.createBiquadFilter(); b.type="bandpass"; b.frequency.value=420; b.Q.value=0.6;
      const h=c.createBufferSource(); h.buffer=nb().white; h.loop=true; const hb=c.createBiquadFilter(); hb.type="highpass"; hb.frequency.value=2600; const hg=c.createGain(); hg.gain.value=0.25;
      const g=c.createGain(); g.gain.value=0; s.connect(b); b.connect(g); h.connect(hb); hb.connect(hg); hg.connect(g); g.connect(AUDIO.master()); s.start(); h.start(); _roar={s:s, h:h, g:g, on:false}; }
    if(!_roar) return;
    if(on!==_roar.on){ _roar.on=on; _roar.g.gain.setTargetAtTime(on ? 0.5 : 0, c.currentTime, on ? 0.04 : 0.12); } };
  // the saw's two-stroke: a sawtooth through a low filter, a buzz of noise over it, the pitch and the growl by what it is
  // doing (0 off, 1 idle, 2 flat out, 3 in one of them: lower, rougher, labouring)
  let _saw=null;
  snd.saw=(st)=>{ const c=AC(); if(!c){ return; }
    if(st && !_saw){ const o=c.createOscillator(); o.type="sawtooth"; o.frequency.value=48; const o2=c.createOscillator(); o2.type="square"; o2.frequency.value=96;
      const f=c.createBiquadFilter(); f.type="lowpass"; f.frequency.value=700; f.Q.value=3;
      const n=c.createBufferSource(); n.buffer=nb().white; n.loop=true; const nf=c.createBiquadFilter(); nf.type="bandpass"; nf.frequency.value=2400; nf.Q.value=0.8; const ng=c.createGain(); ng.gain.value=0;
      const g=c.createGain(); g.gain.value=0; const g2=c.createGain(); g2.gain.value=0.35;
      o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); n.connect(nf); nf.connect(ng); ng.connect(g); g.connect(AUDIO.master()); o.start(); o2.start(); n.start();
      _saw={o:o, o2:o2, f:f, ng:ng, g:g, n:n, st:0}; }
    if(!_saw || st===_saw.st) return; _saw.st=st; const t=c.currentTime;
    const F=[0, 46, 190, 150][st], cut=[0, 600, 2600, 1500][st], vol=[0, 0.09, 0.2, 0.24][st], nz=[0, 0.01, 0.05, 0.12][st];
    if(st){ _saw.o.frequency.setTargetAtTime(F, t, st===2 ? 0.09 : 0.14); _saw.o2.frequency.setTargetAtTime(F*2.01, t, 0.12); _saw.f.frequency.setTargetAtTime(cut, t, 0.1); _saw.ng.gain.setTargetAtTime(nz, t, 0.06); }
    _saw.g.gain.setTargetAtTime(vol, t, st ? 0.06 : 0.15);
    if(!st){ const q=_saw; _saw=null; setTimeout(()=>{ try{ q.o.stop(); q.o2.stop(); q.n.stop(); }catch(e){} }, 900); } };
  snd.glassHit=(x,z)=>{ const c=AC(); if(!c) return; const q=pv(x, z, 300), t=c.currentTime;
    noiseHit(c, t, 0.06, "highpass", 3200, 0.8, 0.22*q.v+0.03, q.pan, true); osc(c, t, "triangle", 3100, 2600, 0.12, 0.05*q.v, q.pan, true); };
  snd.shatter=(x,z,k)=>{ const c=AC(); if(!c) return; const q=pv(x, z, 600), t=c.currentTime, v=(0.4*q.v+0.06)*k;
    noiseHit(c, t, 0.45, "highpass", 2400, 0.7, v, q.pan, true); noiseHit(c, t, 0.18, "bandpass", 900, 1.0, v*0.8, q.pan, true);
    for(let i=0;i<9;i++) osc(c, t+0.05+Math.random()*0.7, "triangle", 2600+Math.random()*2600, 0, 0.09, v*0.18, q.pan, true); };
  snd.tink=(x,z)=>{ const c=AC(); if(!c) return; const q=pv(x, z, 80); osc(c, c.currentTime, "triangle", 1900, 1700, 0.08, 0.05*q.v, q.pan, true); };
  snd.beep=(x,z)=>{ const c=AC(); if(!c) return; const q=pv(x, z, 140); osc(c, c.currentTime, "square", 1650, 1650, 0.07, 0.06*q.v+0.01, q.pan, true); };
  snd.boom=(x,z)=>{ const c=AC(); if(!c) return; const q=pv(x, z, 1600), t=c.currentTime+0.01, v=0.35+0.55*q.v;
    osc(c, t, "sine", 58, 22, 1.3, 0.8*v); noiseHit(c, t, 1.3, "lowpass", 1400, 0.6, 0.75*v, q.pan, false, nb().brown);
    noiseHit(c, t, 0.12, "lowpass", 4000, 0.5, 0.6*v, q.pan); for(const [dl, a] of [[0.35, 0.22],[0.8, 0.12],[1.5, 0.06]]) noiseHit(c, t+dl, 0.9, "lowpass", 500, 0.5, v*a, (Math.random()-0.5), false, nb().brown); };
  snd.horde=(a)=>{ const px=player.pos.x, pz=player.pos.z; for(let k=0;k<4;k++){ const b=a+(Math.random()-0.5)*0.6;
      setTimeout(()=>voice(px+Math.sin(b)*70, pz+Math.cos(b)*70, 260+Math.random()*120, 1.0, 0.45, 1.2, 1800), k*350+Math.random()*200); } };
  snd.heart=()=>{ const c=AC(); if(!c) return; const t=c.currentTime; osc(c, t, "sine", 58, 40, 0.14, 0.32); osc(c, t+0.24, "sine", 52, 38, 0.16, 0.24); };
  // under it all: a wind that never lets up, a low drone, and far off, now and then, one of them
  snd.ambience=(on)=>{ const c=AC();
    if(on && c && !ambSnd){ const s=c.createBufferSource(); s.buffer=nb().brown; s.loop=true; const b=c.createBiquadFilter(); b.type="bandpass"; b.frequency.value=170; b.Q.value=0.5;
      const g=c.createGain(); g.gain.value=0; g.gain.setTargetAtTime(0.09, c.currentTime, 2); const o=c.createOscillator(); o.type="sine"; o.frequency.value=41; const og=c.createGain(); og.gain.value=0.025;
      s.connect(b); b.connect(g); g.connect(AUDIO.master()); o.connect(og); og.connect(g); s.start(); o.start(); ambSnd={s:s, o:o, g:g, b:b}; }
    if(!on && ambSnd){ try{ ambSnd.s.stop(); ambSnd.o.stop(); }catch(e){} ambSnd=null; } };

  /* ======================================================================
     THE SCREEN: health, ammunition, threat, the red at the edges
     ====================================================================== */
  const hud={}; let FEED=[];
  function buildHUD(){
    const st=document.createElement("style"); st.textContent=`
      #zhud{position:fixed;inset:0;pointer-events:none;z-index:11;display:none;font-family:"Oswald",Arial,sans-serif;color:#e8e2d0;letter-spacing:.06em}
      #zhud.on{display:block}
      #zcross{position:absolute;left:50%;top:50%;width:0;height:0}
      #zcross i{position:absolute;background:rgba(232,226,208,.85);box-shadow:0 0 3px rgba(0,0,0,.8)}
      #zcross i:nth-child(1),#zcross i:nth-child(2){width:2px;height:9px;left:-1px}
      #zcross i:nth-child(3),#zcross i:nth-child(4){width:9px;height:2px;top:-1px}
      #zhit{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;opacity:0}
      #zhit:before,#zhit:after{content:"";position:absolute;left:10px;top:-2px;width:2px;height:26px;background:#fff;transform:rotate(45deg)}
      #zhit:after{transform:rotate(-45deg)}
      #zhit.kill:before,#zhit.kill:after{background:#e02a1a}
      #zleft{position:absolute;left:26px;bottom:22px;text-shadow:0 2px 6px #000}
      #zleft .k{font-size:11px;letter-spacing:.32em;color:#9fb46a}
      #zhp{font-size:54px;font-weight:700;line-height:1}
      #zbar{width:230px;height:8px;background:rgba(0,0,0,.55);border:1px solid rgba(232,226,208,.35);margin-top:4px}
      #zbar b{display:block;height:100%;background:linear-gradient(90deg,#7a0e08,#c8281c)}
      #zthreat{margin-top:12px;font-size:13px;letter-spacing:.28em;color:#c8b070}
      #zthreat span{color:#e02a1a;letter-spacing:.12em}
      #zstats{margin-top:3px;font-family:"JetBrains Mono",monospace;font-size:11px;color:#a8a294;letter-spacing:.14em}
      #ztop{position:absolute;right:28px;top:22px;text-align:right;text-shadow:0 2px 6px #000}
      #zscore{font-size:30px;font-weight:700;line-height:1;color:#e8e2d0}
      #zscore small{font-size:11px;letter-spacing:.3em;color:#9fb46a;margin-right:8px;font-weight:500}
      #zmult{font-size:15px;letter-spacing:.2em;color:#e8c860;height:18px}
      #zcheat{margin-top:4px;font-family:"JetBrains Mono",monospace;font-size:10px;letter-spacing:.2em;color:#7fd0e8}
      #zbombs{margin-top:6px;font-family:"JetBrains Mono",monospace;font-size:11px;letter-spacing:.16em;color:#e8a060}
      #zsplat{position:absolute;inset:0;opacity:0}
      #zzoom{position:absolute;left:0;right:0;top:calc(50% + 34px);text-align:center;font-family:"JetBrains Mono",monospace;font-size:12px;
        letter-spacing:.24em;color:#e8e2d0;text-shadow:0 1px 4px #000;opacity:0;transition:opacity .25s}
      #zright{position:absolute;right:28px;bottom:22px;text-align:right;text-shadow:0 2px 6px #000}
      #zgun{font-size:15px;letter-spacing:.3em;color:#9fb46a}
      #zammo{font-size:50px;font-weight:700;line-height:1.05}
      #zammo small{font-size:22px;color:#a8a294;font-weight:500}
      #zatype{font-family:"JetBrains Mono",monospace;font-size:11px;letter-spacing:.2em;color:#a8a294}
      #zslots{margin-top:8px;font-family:"JetBrains Mono",monospace;font-size:10px;letter-spacing:.12em;max-width:min(470px,52vw);margin-left:auto;line-height:2}
      #zslots span{display:inline-block;margin-left:8px;padding:2px 6px;border:1px solid rgba(232,226,208,.18);color:rgba(232,226,208,.25)}
      #zslots span.have{color:#cfc9b8;border-color:rgba(232,226,208,.45)}
      #zslots span.cur{color:#14120e;background:#c8b070;border-color:#c8b070}
      #zfeed{position:absolute;right:30px;top:42%;text-align:right;font-size:15px;letter-spacing:.18em;text-shadow:0 2px 5px #000}
      #zfeed div{transition:opacity .6s}
      #zdmg{position:absolute;inset:0;opacity:0;background:radial-gradient(110% 105% at 50% 50%, rgba(120,0,0,0) 62%, rgba(140,10,6,.5) 100%)}
      #zdir{position:absolute;left:50%;top:50%;width:0;height:0;opacity:0}
      #zdir:before{content:"";position:absolute;left:-150px;top:-150px;width:300px;height:300px;border-radius:50%;box-sizing:border-box;
        border:6px solid transparent;border-top-color:rgba(220,30,18,.9);filter:drop-shadow(0 0 6px rgba(0,0,0,.8))}
      #zscope{position:absolute;inset:0;display:none;background:radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 34vh, #000 34.4vh)}
      #zscope:before{content:"";position:absolute;left:50%;top:16vh;bottom:16vh;width:1px;background:rgba(0,0,0,.85)}
      #zscope:after{content:"";position:absolute;top:50%;left:calc(50% - 34vh);right:calc(50% - 34vh);height:1px;background:rgba(0,0,0,.85)}
      #zbanner{position:absolute;left:0;right:0;top:30%;text-align:center;opacity:0;transition:opacity .8s;text-shadow:0 3px 14px #000}
      #zbanner .a{font-size:44px;font-weight:700;letter-spacing:.14em;color:#d8d0b8}
      #zbanner .b{font-size:clamp(10px,1.3vw,14px);letter-spacing:.3em;color:#9fb46a;margin-top:6px;padding:0 16px;line-height:1.8;white-space:pre-line}
      #zdead{position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;
        background:radial-gradient(90% 90% at 50% 50%, rgba(40,0,0,.35), rgba(20,0,0,.85))}
      #zdead h1{font-size:96px;font-weight:700;letter-spacing:.2em;color:#b8180e;text-shadow:0 0 30px #000}
      #zdead p{font-family:"JetBrains Mono",monospace;font-size:13px;letter-spacing:.24em;color:#d8d0b8;margin-top:14px}
      body.zmode #dot{display:none}
      body.zmode #vig{background:radial-gradient(115% 115% at 50% 46%, transparent 42%, rgba(4,10,4,.78) 100%)}`;
    document.head.appendChild(st);
    const d=document.createElement("div"); d.id="zhud";
    d.innerHTML=`<div id="zsplat"></div><div id="zdmg"></div><div id="zdir"></div><div id="zscope"></div>
      <div id="ztop"><div id="zscore"></div><div id="zmult"></div><div id="zcheat"></div></div>
      <div id="zcross"><i></i><i></i><i></i><i></i></div><div id="zhit"></div><div id="zzoom"></div>
      <div id="zleft"><div class="k">HEALTH</div><div id="zhp">100</div><div id="zbar"><b></b></div><div id="zthreat">THREAT <span></span></div><div id="zstats"></div></div>
      <div id="zright"><div id="zgun"></div><div id="zammo"></div><div id="zatype"></div><div id="zslots"></div><div id="zbombs"></div></div>
      <div id="zfeed"></div><div id="zbanner"><div class="a"></div><div class="b"></div></div>
      <div id="zdead"><h1>YOU DIED</h1><p id="zdstats"></p><p>ENTER · TRY AGAIN &nbsp;&nbsp; Z · LEAVE ZOMBIE MODE</p></div>`;
    document.body.appendChild(d);
    const $=id=>document.getElementById(id);
    Object.assign(hud, {el:d, hp:$("zhp"), bar:d.querySelector("#zbar b"), threat:d.querySelector("#zthreat span"), stats:$("zstats"), gunEl:$("zgun"), ammo:$("zammo"),
      atype:$("zatype"), slots:$("zslots"), feed:$("zfeed"), dmg:$("zdmg"), dirEl:$("zdir"), scope:$("zscope"), cross:$("zcross"), hit:$("zhit"),
      banner:$("zbanner"), deadEl:$("zdead"), dstats:$("zdstats"), score:$("zscore"), mult:$("zmult"), bombsEl:$("zbombs"), splatEl:$("zsplat"), zoomEl:$("zzoom"), cheatEl:$("zcheat"), last:{}});
    // blood on the screen: a few blotches, thrown somewhere new each time it starts
    let _sp=0;
    // (a light touch: three or four small flecks out toward the edges, never over the middle of the view, faint and soon gone)
    hud.splat=(v)=>{ if(v>0.3 && _sp<0.05){ const g=[], n=3+(Math.random()*2|0); for(let k=0;k<n;k++){ const a=Math.random()*Math.PI*2, d=34+Math.random()*14;
          const x=(50+Math.cos(a)*d*1.2).toFixed(0), y=(50+Math.sin(a)*d).toFixed(0), r=(3+Math.random()*5).toFixed(1);
          g.push("radial-gradient(circle at "+x+"% "+y+"%, rgba(80,6,4,.55) 0, rgba(60,4,2,.35) "+(r*0.45).toFixed(1)+"vmin, rgba(50,0,0,0) "+r+"vmin)"); }
        hud.splatEl.style.background=g.join(","); }
      _sp=v; hud.splatEl.style.opacity=Math.min(0.42, v*0.5); };
    hud.cross.ch=[...hud.cross.children];
    hud.gun=()=>{ hud.last.g=null; };
    hud.dead=(on)=>{ hud.deadEl.style.display=on ? "flex" : "none";
      if(on) hud.dstats.textContent="SCORE "+Z.score+"  ·  SURVIVED "+clock(Z.t)+"  ·  "+Z.kills+" KILLED  ·  THREAT "+Z.level+
        (S.cheated ? "  ·  CHEATS ON, NOT COUNTED" : Z.newBest ? "  ·  A NEW BEST" : Z.best ? "  ·  BEST "+Z.best.score : ""); };
  }
  const clock=t=>String(Math.floor(t/60)).padStart(2,"0")+":"+String(Math.floor(t%60)).padStart(2,"0");
  function feed(text, col){ const e=document.createElement("div"); e.textContent=text; e.style.color=col||"#e8e2d0"; hud.feed.appendChild(e);
    FEED.push({e:e, t:2.6}); while(FEED.length>5){ FEED.shift().e.remove(); } }
  let bannerT=0;
  function banner(a, b){ hud.banner.querySelector(".a").textContent=a; hud.banner.querySelector(".b").textContent=b||""; hud.banner.style.opacity=1; bannerT=3.2; }
  function updateHUD(dt){
    const g=G(), L=hud.last;
    const hp=Math.ceil(Z.hp); if(L.hp!==hp){ L.hp=hp; hud.hp.textContent=hp; hud.bar.style.width=hp+"%"; hud.hp.style.color=hp<30 ? "#e0402a" : "#e8e2d0"; }
    const ammo=S.mag[g.id]+"|"+S.ammo[g.ammo]+"|"+g.id+"|"+(S.reloading?1:0)+"|"+(Z.infAmmo?1:0);
    if((L.ammo!==ammo || L.g!==g.id) && !(driving && S.roofKit) && !droneMode){ L.ammo=ammo; L.g=g.id; hud.gunEl.textContent=g.name;
      hud.ammo.innerHTML=(S.reloading ? "<small>RELOADING</small>" : S.mag[g.id]+" <small>/ "+(Z.infAmmo ? "∞" : S.ammo[g.ammo])+"</small>");
      hud.atype.textContent=g.ammo;
      hud.slots.innerHTML=GUNS.map(q=>"<span class='"+(q.id===S.cur ? "cur" : S.have[q.id] ? "have" : "")+"'>"+q.slot+" "+q.name.split(" ").pop()+"</span>").join(""); }
    const lv=Z.level; if(L.lv!==lv){ L.lv=lv; hud.threat.textContent="■".repeat(Math.min(lv,12))+"□".repeat(Math.max(0,12-lv)); }
    const st=clock(Z.t)+"  ·  "+Z.kills+" KILLED"; if(L.st!==st){ L.st=st; hud.stats.textContent=st; }
    // behind the wheel with the roof gun: its belt and its barrel in the gun's place
    if(droneMode){ const dt2=(S.dgHot ? 1 : 0)+"|"+Math.round((S.dgHeat||0)*10); if(L.rg!=="d"+dt2){ L.rg="d"+dt2;
        hud.gunEl.textContent="DRONE GUN"; hud.ammo.innerHTML=S.dgHot ? "<small>TOO HOT</small>" : "∞ <small>"+(S.dgHeat>0.55 ? "HOT" : "I LANDS")+"</small>"; hud.atype.textContent="5.56"; } }
    else     if(driving && S.roofKit){ const rt=S.belt+"|"+(S.rgHot ? 1 : 0)+"|"+(Z.infAmmo ? 1 : 0); if(L.rg!==rt){ L.rg=rt;
        hud.gunEl.textContent="ROOF GUN"; hud.ammo.innerHTML=(S.rgHot ? "<small>TOO HOT</small>" : (Z.infAmmo ? "∞" : S.belt)+" <small>BELT</small>"); hud.atype.textContent="7.62"; } }
    else if(L.rg){ L.rg=null; L.ammo=null; }
    if(L.sc!==Z.score){ L.sc=Z.score; hud.score.innerHTML="<small>SCORE</small>"+Z.score; }
    const mult=S.streakT>0 ? Math.min(5, 1+Math.floor((S.streak-1)/3)) : 1, mt=mult>1 ? "STREAK ×"+mult : ""; if(L.mt!==mt){ L.mt=mt; hud.mult.textContent=mt; }
    const bt=Z.infAmmo ? "F · PIPE BOMB ×∞" : S.bombs>0 ? "F · PIPE BOMB ×"+S.bombs : ""; if(L.bt!==bt){ L.bt=bt; hud.bombsEl.textContent=bt; }
    const ct=[Z.god ? "∞ HEALTH" : "", Z.infAmmo ? "∞ AMMO" : ""].filter(Boolean).join("  ·  "); if(L.ct!==ct){ L.ct=ct; hud.cheatEl.textContent=ct; }
    // the crosshair opens with the spread, and goes when you aim down the sights
    { const sd=droneMode ? "none" : ""; if(L.sd!==sd){ L.sd=sd; hud.slots.style.display=sd; } }   // (the guns' slots: not yours to change in the air)
    const gap=droneMode ? 6 : 5+spreadNow()*520, op=droneMode ? 0.9 : atGame() ? 0 : (1-S.ads)*(S.sprint>0.5 ? 0.2 : 1);
    const ch=hud.cross.ch; ch[0].style.top=(-gap-9)+"px"; ch[1].style.top=gap+"px"; ch[2].style.left=(-gap-9)+"px"; ch[3].style.left=gap+"px"; hud.cross.style.opacity=op;
    S.hitT=Math.max(0, S.hitT-dt); hud.hit.style.opacity=S.hitT>0 ? 1 : 0; hud.hit.className=S.hitKill && S.hitT>0 ? "kill" : ""; if(S.hitT<=0) S.hitKill=false;
    S.dmgFlash=Math.max(0, S.dmgFlash-dt*1.2);
    const low=Z.hp<30 && !Z.dead ? (0.18+0.12*Math.sin(Z.t*6))*(1-Z.hp/30) : 0;
    hud.dmg.style.opacity=Math.min(1, S.dmgFlash+low+(Z.dead ? 0.7 : 0));
    S.dmgDirT=Math.max(0, S.dmgDirT-dt); hud.dirEl.style.opacity=Math.min(1, S.dmgDirT); hud.dirEl.style.transform="rotate("+S.dmgDir+"rad)";
    hud.scope.style.display=g.zoom && S.ads>0.85 && !Z.dead ? "block" : "none";
    // the zoom, while you are down the sights (and a moment after you change it)
    S.zoomT=Math.max(0, S.zoomT-dt);
    const zt=noSights(g) ? "" : (S.ads>0.5 || S.zoomT>0) ? (+(1/aimFov(g)).toFixed(1))+"×  ·  WHEEL OR + − ZOOMS  ·  X "+(aiming() ? "LOWERS" : "AIMS") : "";
    if(L.zt!==zt){ L.zt=zt; hud.zoomEl.textContent=zt; } hud.zoomEl.style.opacity=zt ? (S.ads>0.5 ? 0.85 : 0.65) : 0;
    for(let i=FEED.length-1;i>=0;i--){ const f=FEED[i]; f.t-=dt; if(f.t<0.6) f.e.style.opacity=Math.max(0, f.t/0.6); if(f.t<=0){ f.e.remove(); FEED.splice(i,1); } }
    if(bannerT>0){ bannerT-=dt; if(bannerT<=0) hud.banner.style.opacity=0; }
  }

  /* ======================================================================
     THE WORLD WITHOUT THE LIVING
     ====================================================================== */
  let HIDDEN=[];
  function hideLiving(on){
    LIVING_AWAY=on;                                                // (and nobody living goes on unseen: 14b, 14q)
    if(on){ scene.traverse(o=>{ if(o.isSkinnedMesh && o.material===PEOPLE_MAT && o.visible){ o.visible=false; HIDDEN.push(o); } }); }
    else { for(const o of HIDDEN) o.visible=true; HIDDEN=[]; }
  }
  function hideTraffic(on){
    for(const v of TRAFFIC){
      // (and its collider out of the way with it: hidden, it would still stand in the road where it stopped, solid
      // and unseen. Traffic stands still while this lasts, and placeVehicle (05) puts it back when it moves again)
      if(on){ if(!(v.route && v.route.parked) && v.g.visible){ v.g.visible=false; v._zHid=true; v.col.y0=-900; v.col.y1=-899; } }
      else if(v._zHid){ v.g.visible=true; v._zHid=false; }
    }
  }
  let _hudPanels=null;
  Z.atmos=function(dt, dn, under){
    Z.fade=Math.min(1, Z.fade+dt*0.5);
    const k=Z.fade*(1-under), night=dn.nightAmount;
    // (by night the fog goes nearly black, a little green: things far off sink into the dark instead of greying into a
    //  murk the colour of everything near (round 55: it was a mid green-grey, and every lit thing went the same mush))
    _c1.setHex(0x4f5646).lerp(_c2.setHex(0x0b0f0c), Math.min(1, night*1.1));
    scene.fog.color.lerp(_c1, 0.85*k);
    // and the higher you are the further you see: up the water tower (14x) the fog thins to show the country
    const up=Math.max(0, camera.position.y-groundY(camera.position.x, camera.position.z)-4);
    scene.fog.near=lerp(scene.fog.near, 3+up*1.5, k); scene.fog.far=lerp(scene.fog.far, 95+75*(1-night)+115*night+up*9, k);
    _bg.copy(scene.background && scene.background.isColor ? scene.background : _c1).lerp(_c1, 0.8*k); scene.background=_bg;
    HAZE_U.w*=1-k;
    // the gloom's shape (03's GLOOM_U): thinner with height over the ground under you, in drifting banks, graded in
    // colour with distance, and never wholly closed on a far ridge, so nothing off in it is one flat colour
    GLOOM_U.x=k; GLOOM_U.y=groundY(camera.position.x, camera.position.z); GLOOM_U.z+=dt; GLOOM_U.w=scene.fog.far;
    hemi.intensity*=1-0.38*k; hemi.color.lerp(_c3.setHex(0xa9b59a), 0.45*k); hemi.groundColor.lerp(_c4.setHex(0x2a2a1e), 0.4*k);
    key.intensity*=1-0.52*k*(1-0.55*night); key.color.lerp(_c5.setHex(0xb8c0a0), 0.5*k);       // (enough sun through it that a slope still shades; more of the moon, so a night has shape)
    amb.intensity*=1-0.2*k;
    // a fill at night so it is gloom and not blackout: what the moon would give through cloud, cold and green
    hemi.intensity+=0.08*night*k; amb.intensity+=0.03*night*k; hemi.color.lerp(_c3.setHex(0x8fa294), 0.3*night*k);      // (half what it was: a flat fill is what greyed it)
  };
  const _c8=new T.Color();
  const _c1=new T.Color(), _c2=new T.Color(), _c3=new T.Color(), _c4=new T.Color(), _c5=new T.Color(), _bg=new T.Color(), _c6=new T.Color(), _c7=new T.Color();
  // and the sky itself comes down dark green-grey, all but black at night (16b's skyWeather calls this as it paints)
  Z.sky=function(img, day, set, night){
    if(!Z.on) return; const k=Z.fade, n=Math.min(1, night+set*0.5);
    for(const [kk, d, nn] of [["top",0x30352d,0x0e130f],["mid",0x40463b,0x141a15],["low",0x4d5347,0x19201a],["hz",0x565c4e,0x1d251f]]){
      _c6.setHex(d).lerp(_c7.setHex(nn), n); img[kk].lerp(_c6, 0.82*k); } };
  // the gun's flash lights the world: a lamp in 16's pool, at the gun, as bright as its mod says (and only while it is)
  const FLASH={x:0, y:0, z:0, color:0xffc27a, intensity:3.0, dist:16, decay:1.4, indoor:true, mod:{v:0}, under:false};
  LAMPS.push(FLASH);

  /* ======================================================================
     THE RUN
     ====================================================================== */
  function resetRun(){
    Z.hp=100; Z.t=0; Z.kills=0; Z.level=1; Z.dead=false; Z.score=0; Z.ts=1;
    S.roofKit=false; S.belt=0; S.rgHeat=0; S.rgHot=false; S.rgCool=0; S.rgDry=false;
    S.bombs=1; S.throwT=0; S.streak=0; S.streakT=0; S.splat=0; S.tsT=0; S.horde=null; mendGlass(); S.cheated=!!(Z.god || Z.infAmmo || Z.arsenal);
    for(const b of BOMBS) scene.remove(b.g); BOMBS.length=0; BOOM.mod.v=0; stopRockets();
    S.have={pistol:true}; S.mag={pistol:15, shotgun:0, carbine:0, rifle:0, flamer:0, rocket:0, crossbow:0, saw:0};
    S.ammo={"9MM":45, "12 GAUGE":0, "5.56":0, ".30-06":0, "FUEL":0, "ROCKETS":0, "BOLTS":0, "GAS":0}; stopFlame(); stopBolts(); stopSaw();
    S.cur="pistol"; S.next=null; S.reloading=false; S.switchT=0; S.cool=0; S.ads=0; S.aimOn=false; S.aimHeld=false; S.fired=false; S.melee=0; S.dmgFlash=0; S.spawnT=8; S.supplyT=20; S.levelShown=1;
    if(Z.arsenal) giveAll();                                                     // (ARSENAL: every run starts with all of it)
    for(const zb of ZS) recycle(zb);
    for(let i=PK.length-1;i>=0;i--){ const p=PK[i]; if(p.dyn){ dropMesh(p.g); PK.splice(i,1); }
      else if(p.cache){ if(p.kind!==p.kind0){ dropMesh(p.g); p.kind=p.kind0; p.g=pickupMesh(p.kind); p.g.position.set(p.x, p.y, p.z); p.g.userData.glow.position.y=0.03; scene.add(p.g); }
        p.gone=false; p.g.visible=true; } }
    if(blood.decals) for(const m of blood.decals) m.visible=false;
    if(blood.scs) for(const m of blood.scs) m.visible=false;
    Z.trail.length=0; S.trailAt=null;
    if(vm.show){ vm.show("pistol"); }
    if(hud.dead){ hud.dead(false); hud.last={}; }
  }
  let built=false;
  /* ---- THE ROOF GUN: a kit (a crate at a few places) that mounts on whatever you drive. On the car's roof on a pintle, it swivels to
     where the chase view looks (at the point under the middle of the view, the way a gunner would lay it) and fires on the mouse while you
     drive: a belt of its own, a hot barrel after a long burst. Its shots are tested as the guns' are (the world, the glass, the dead). ---- */
  const RG={g:null, sw:null, gun:null, muzzle:null, flash:null, barMat:null, tr:[], ti:0, yaw:0, pit:0, n:0};
  const BELT_MAX=500;
  function rgBuild(){
    const g=new T.Group(); g.visible=false; scene.add(g); RG.g=g;
    const olive=new T.MeshStandardMaterial({color:0x4a4e36, roughness:0.75, metalness:0.2}), steel=MAT.metal, dark=MAT.dark;
    RG.barMat=new T.MeshStandardMaterial({color:0x2a2a2c, roughness:0.45, metalness:0.6, emissive:0x000000});
    const M=(geo, mat, x, y, z, par, rx)=>{ const m=new T.Mesh(geo, mat); m.position.set(x, y, z); if(rx) m.rotation.x=rx; m.castShadow=true; (par||g).add(m); return m; };
    for(const x of [-0.42, 0.42]) M(new T.BoxGeometry(0.04, 0.035, 1.3), steel, x, 0.018, 0);         // (the rack's rails)
    for(const z of [-0.45, 0.45]) M(new T.BoxGeometry(0.9, 0.03, 0.05), steel, 0, 0.045, z);
    M(new T.BoxGeometry(0.46, 0.03, 0.4), olive, 0, 0.075, 0); M(new T.CylinderGeometry(0.035, 0.045, 0.32, 12), steel, 0, 0.24, 0);
    const sw=new T.Group(); sw.position.set(0, 0.42, 0); g.add(sw); RG.sw=sw;
    M(new T.BoxGeometry(0.16, 0.1, 0.12), olive, 0, -0.03, 0, sw);
    const gun=new T.Group(); sw.add(gun); RG.gun=gun;
    M(new T.BoxGeometry(0.12, 0.13, 0.52), dark, 0, 0.05, 0.02, gun);
    M(new T.CylinderGeometry(0.036, 0.036, 0.36, 12), RG.barMat, 0, 0.05, 0.44, gun, Math.PI/2);
    M(new T.CylinderGeometry(0.019, 0.019, 0.72, 10), RG.barMat, 0, 0.05, 0.6, gun, Math.PI/2);
    M(new T.CylinderGeometry(0.03, 0.026, 0.06, 10), dark, 0, 0.05, 0.98, gun, Math.PI/2);
    M(new T.BoxGeometry(0.12, 0.17, 0.24), olive, -0.13, 0.0, 0.02, gun);                                  // (the ammunition can)
    for(const x of [-0.07, 0.07]) M(new T.CylinderGeometry(0.016, 0.016, 0.12, 8), dark, x, 0.03, -0.3, gun);   // (the spade grips)
    M(new T.BoxGeometry(0.5, 0.34, 0.02), olive, 0, 0.1, 0.28, gun);                                       // (the shield)
    const mz=new T.Object3D(); mz.position.set(0, 0.05, 1.02); gun.add(mz); RG.muzzle=mz;
    const fl=new T.Mesh(new T.ConeGeometry(0.09, 0.32, 8, 1, true), new T.MeshBasicMaterial({color:0xffc070, transparent:true, opacity:0.9, blending:T.AdditiveBlending, depthWrite:false, toneMapped:false}));
    fl.rotation.x=Math.PI/2; fl.position.set(0, 0, 0.16); fl.visible=false; mz.add(fl); RG.flash=fl;
    for(let k=0;k<6;k++){ const geo=new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute([0,0,0, 0,0,1], 3));
      const ln=new T.Line(geo, new T.LineBasicMaterial({color:0xffd890, transparent:true, opacity:0, blending:T.AdditiveBlending, depthWrite:false, toneMapped:false}));
      ln.frustumCulled=false; ln.visible=false; scene.add(ln); RG.tr.push({ln:ln, t:0}); }
  }
  // the car's roof, in its own frame, measured once level
  function rgRoof(c){ if(c._rgY!==undefined) return; const q=c.g.quaternion.clone(), p=c.g.position.clone();
    c.g.quaternion.identity(); c.g.position.set(0, 0, 0); c.g.updateMatrixWorld(true); const b=new T.Box3().setFromObject(c.g);
    c._rgY=b.max.y; c._rgZ=(b.min.z+b.max.z)/2; c.g.quaternion.copy(q); c.g.position.copy(p); c.g.updateMatrixWorld(true); }
  const _rgq=new T.Quaternion();
  function updateRoofGun(dt){
    for(const T2 of RG.tr) if(T2.t>0){ T2.t-=dt; T2.ln.material.opacity=Math.max(0, T2.t/0.07)*0.9; if(T2.t<=0) T2.ln.visible=false; }
    S.rgFlash=Math.max(0, (S.rgFlash||0)-dt); RG.flash.visible=S.rgFlash>0;
    S.rgCool=Math.max(0, (S.rgCool||0)-dt); S.rgHeat=Math.max(0, (S.rgHeat||0)-dt*(S.rgHot ? 0.45 : 0.28)); if(S.rgHot && S.rgHeat<0.3){ S.rgHot=false; feed("THE ROOF GUN'S COOLED", "#c8d8a8"); }
    RG.barMat.emissive.setRGB(S.rgHeat*0.85, S.rgHeat*0.28, 0);
    const on=!!(driving && S.roofKit && !Z.dead);
    RG.g.visible=on; if(!on) return;
    const c=driving; rgRoof(c);
    RG.g.position.copy(c.g.position); RG.g.quaternion.copy(c.g.quaternion); RG.g.translateY(c._rgY-0.005); RG.g.translateZ(c._rgZ-0.1); RG.g.updateMatrixWorld(true);
    // (round 55) laid out ahead, level, the way the view looks: the chase view looks down at the car, so the point under its
    // middle was the road a few metres in front and every burst went into the ground. Now it takes the view's heading only,
    // and the chest of the nearest of the dead within about twelve degrees of that line (out to 80 m, in clear sight), or a
    // point at chest height thirty metres out along it
    camera.getWorldDirection(_v1); _v1.y=0; if(_v1.lengthSq()<1e-6) _v1.set(Math.sin(c.g.rotation.y), 0, Math.cos(c.g.rotation.y)); _v1.normalize();
    RG.sw.getWorldPosition(_v3);
    let best=null, bs=0.22;
    for(const zb of ZS){ if(!zb.live || zb.state==="dead" || zb.fly) continue; const dx=zb.x-_v3.x, dz=zb.z-_v3.z, d=Math.hypot(dx, dz); if(d<2.5 || d>80) continue;
      const a=Math.acos(clamp((dx*_v1.x+dz*_v1.z)/d, -1, 1)); if(a>bs) continue;
      const cy=zb.y+(zb.down ? 0.35 : 1.25*zb.h); if(!clearLine(_v3.x, _v3.y, _v3.z, zb.x, cy, zb.z)) continue; bs=a; best=zb; }
    if(best) _v2.set(best.x, best.y+(best.down ? 0.35 : 1.25*best.h), best.z);
    else { _v2.copy(_v3).addScaledVector(_v1, 30); _v2.y=groundY(_v2.x, _v2.z)+1.2; }
    _v2.sub(_v3).normalize();
    _rgq.copy(RG.g.quaternion).invert(); _v2.applyQuaternion(_rgq);
    const ty=Math.atan2(_v2.x, _v2.z), tp=clamp(Math.asin(clamp(_v2.y, -1, 1)), -0.3, 0.75);
    let dy=ty-RG.yaw; dy=Math.atan2(Math.sin(dy), Math.cos(dy)); RG.yaw+=dy*Math.min(1, dt*12); RG.pit+=(tp-RG.pit)*Math.min(1, dt*12);
    RG.sw.rotation.y=RG.yaw; RG.gun.rotation.x=-RG.pit; RG.g.updateMatrixWorld(true);
    if(S.fireHeld && S.rgCool<=0 && !S.rgHot && !atGame()){
      if(S.belt<=0 && !Z.infAmmo){ snd.click(); S.rgCool=0.35; if(!S.rgDry){ S.rgDry=true; feed("THE BELT'S EMPTY · FIND A ROOF GUN CRATE", "#8a8a7a"); } }
      else rgFire(); }
  }
  function rgFire(){
    S.rgCool=0.078; if(!Z.infAmmo) S.belt--; S.rgDry=false; RG.n++;
    S.rgHeat+=0.021; if(S.rgHeat>=1){ S.rgHeat=1; S.rgHot=true; feed("THE BARREL'S TOO HOT · LET IT COOL", "#e8a060"); }
    RG.muzzle.getWorldPosition(_o); RG.muzzle.getWorldDirection(_d);
    _v2.set(0, 1, 0).cross(_d).normalize(); _v3.copy(_d).cross(_v2).normalize();
    const sp=0.012*Math.sqrt(Math.random()), ph=Math.random()*Math.PI*2; _d.addScaledVector(_v2, sp*Math.cos(ph)).addScaledVector(_v3, sp*Math.sin(ph)).normalize();
    let W=rayWorld(_o, _d, 160);
    const GH=glassRay(_o, _d, Math.min(160, W.t+0.45)); if(GH && !GH.P.broke){ hitGlass(GH.P, _o, _d, GH.t, 1); W={t:GH.t, what:"glass"}; }
    const L=[]; for(const zb of ZS){ if(!zb.live || zb.state==="dead") continue; if(Math.abs(zb.x-_o.x)>162 || Math.abs(zb.z-_o.z)>162) continue;
      const h=rayZombie(_o, _d, zb, W.t); if(h) L.push({zb:zb, t:h.t, head:h.head}); }
    L.sort((a, b)=>a.t-b.t); let endT=W.t, n=0;
    for(const h of L){ if(n>=2) break; _v1.copy(_o).addScaledVector(_d, h.t); hurtZombie(h.zb, 30*(h.head ? 2.4 : 1)*(1-n*0.3), h.head, _v1.clone(), _d.clone()); n++; endT=h.t; }
    if(n) S.hitT=0.14;
    if(!n && W.what && W.what!=="glass"){ _v1.copy(_o).addScaledVector(_d, W.t-0.04); dust.puff(_v1, W.what==="ground"); }
    if(RG.n%2===0){ const T2=RG.tr[RG.ti++%RG.tr.length], a=T2.ln.geometry.attributes.position; _v1.copy(_o).addScaledVector(_d, Math.min(endT, 160));
      a.setXYZ(0, _o.x, _o.y, _o.z); a.setXYZ(1, _v1.x, _v1.y, _v1.z); a.needsUpdate=true; T2.ln.visible=true; T2.t=0.07; }
    S.rgFlash=0.045; RG.flash.rotation.y=Math.random()*6;
    snd.gun("carbine");
    for(const zb of ZS) if(zb.live && zb.state!=="dead" && Math.hypot(zb.x-_o.x, zb.z-_o.z)<100) zb.alert=true;
  }
  /* ---- THE DRONE (I): in this mode the drone carries a gun in a pod under its belly. You stay standing where you sent it up, and the
     dead still come for you there; it flies no further than 140 m from you (17's droneUpdate), since they are only kept within 150 m.
     It fires on the mouse at the point under the crosshair, the middle of the chase view, and its shots are tested as the roof gun's
     are. No ammunition, but a barrel that runs hot. ---- */
  const DG={g:null, muzzle:null, flash:null, barMat:null, n:0, warned:0};
  function dgBuild(){
    const g=new T.Group(); g.visible=false; drone.add(g); DG.g=g;
    DG.barMat=new T.MeshStandardMaterial({color:0x2a2a2c, roughness:0.45, metalness:0.6, emissive:0x000000});
    const olive=new T.MeshStandardMaterial({color:0x3e4232, roughness:0.7, metalness:0.25});
    const M=(geo, mat, x, y, z, rx)=>{ const m=new T.Mesh(geo, mat); m.position.set(x, y, z); if(rx) m.rotation.x=rx; m.castShadow=true; g.add(m); return m; };
    M(new T.BoxGeometry(0.1, 0.07, 0.24), olive, 0, -0.1, 0.03);                                           // (the pod, under the body)
    M(new T.CylinderGeometry(0.016, 0.016, 0.26, 10), DG.barMat, 0, -0.11, 0.26, Math.PI/2);
    M(new T.BoxGeometry(0.06, 0.05, 0.08), olive, 0.075, -0.1, -0.02);                                     // (the drum)
    const mz=new T.Object3D(); mz.position.set(0, -0.11, 0.4); g.add(mz); DG.muzzle=mz;
    const fl=new T.Mesh(new T.ConeGeometry(0.05, 0.18, 8, 1, true), new T.MeshBasicMaterial({color:0xffc070, transparent:true, opacity:0.9, blending:T.AdditiveBlending, depthWrite:false, toneMapped:false}));
    fl.rotation.x=Math.PI/2; fl.position.set(0, 0, 0.09); fl.visible=false; mz.add(fl); DG.flash=fl;
  }
  const _dgO=new T.Vector3(), _dgD=new T.Vector3(), _dgA=new T.Vector3();
  function updateDroneGun(dt){
    S.dgFlash=Math.max(0, (S.dgFlash||0)-dt); if(DG.flash) DG.flash.visible=S.dgFlash>0;
    // (it cools slowly while you hold the trigger: a long burst, about seven seconds, cooks it)
    S.dgCool=Math.max(0, (S.dgCool||0)-dt); S.dgHeat=Math.max(0, (S.dgHeat||0)-dt*(S.dgHot ? 0.4 : S.fireHeld ? 0.07 : 0.3)); if(S.dgHot && S.dgHeat<0.3){ S.dgHot=false; feed("THE DRONE'S GUN HAS COOLED", "#c8d8a8"); }
    if(!DG.g) return; DG.barMat.emissive.setRGB(S.dgHeat*0.85, S.dgHeat*0.28, 0);
    const on=!!(droneMode && Z.on && !Z.dead); DG.g.visible=on; if(!on) return;
    if(S.fireHeld && S.dgCool<=0 && !S.dgHot) dgFire();
  }
  function dgFire(){
    S.dgCool=0.085; DG.n++;
    S.dgHeat+=0.018; if(S.dgHeat>=1){ S.dgHeat=1; S.dgHot=true; feed("THE DRONE'S GUN IS TOO HOT · LET IT COOL", "#e8a060"); }
    drone.updateMatrixWorld(true); DG.muzzle.getWorldPosition(_dgO);
    // at the point under the middle of the view, the way the crosshair says
    camera.getWorldDirection(_v1); const W0=rayWorld(camera.position, _v1, 220); _dgA.copy(camera.position).addScaledVector(_v1, Math.max(4, W0.t));
    _dgD.copy(_dgA).sub(_dgO).normalize();
    _v2.set(0, 1, 0).cross(_dgD).normalize(); _v3.copy(_dgD).cross(_v2).normalize();
    const sp=0.009*Math.sqrt(Math.random()), ph=Math.random()*Math.PI*2; _dgD.addScaledVector(_v2, sp*Math.cos(ph)).addScaledVector(_v3, sp*Math.sin(ph)).normalize();
    let W=rayWorld(_dgO, _dgD, 220);
    const GH=glassRay(_dgO, _dgD, Math.min(220, W.t+0.45)); if(GH && !GH.P.broke){ hitGlass(GH.P, _dgO, _dgD, GH.t, 1); W={t:GH.t, what:"glass"}; }
    let best=null; for(const zb of ZS){ if(!zb.live || zb.state==="dead") continue; if(Math.abs(zb.x-_dgO.x)>222 || Math.abs(zb.z-_dgO.z)>222) continue;
      const h=rayZombie(_dgO, _dgD, zb, W.t); if(h && (!best || h.t<best.t)) best={zb:zb, t:h.t, head:h.head}; }
    let endT=W.t;
    if(best){ _v1.copy(_dgO).addScaledVector(_dgD, best.t); hurtZombie(best.zb, 26*(best.head ? 2.4 : 1), best.head, _v1.clone(), _dgD.clone()); endT=best.t; S.hitT=0.14; }
    else if(W.what && W.what!=="glass"){ _v1.copy(_dgO).addScaledVector(_dgD, W.t-0.04); dust.puff(_v1, W.what==="ground"); }
    if(DG.n%2===0){ const T2=RG.tr[RG.ti++%RG.tr.length], a=T2.ln.geometry.attributes.position; _v1.copy(_dgO).addScaledVector(_dgD, Math.min(endT, 220));
      a.setXYZ(0, _dgO.x, _dgO.y, _dgO.z); a.setXYZ(1, _v1.x, _v1.y, _v1.z); a.needsUpdate=true; T2.ln.visible=true; T2.t=0.07; }
    S.dgFlash=0.04; DG.flash.rotation.y=Math.random()*6;
    snd.gun("carbine");
    // (the shots carry: the dead near where they land look up, and the ones near you were coming anyway)
    for(const zb of ZS) if(zb.live && zb.state!=="dead" && Math.hypot(zb.x-_dgA.x, zb.z-_dgA.z)<60) zb.alert=true;
  }
  // I: up and down. Not from behind the wheel, at the helm, on a ladder or once you are down
  function droneKey(){
    if(Z.dead || driving || player.ladder || (typeof BOAT!=="undefined" && BOAT.on)) return;
    if(!droneMode){ S.fireHeld=false; S.aimHeld=false; S.aimOn=false; setDrone(true, "I");
      feed("THE DRONE'S UP · YOU'RE STILL STANDING WHERE YOU WERE · I BRINGS IT DOWN", "#6fe3ff"); }
    else setDrone(false);
  }
  function build(){
    if(built) return; built=true;
    buildVM(); buildFX(); rocketBuild(); rgBuild(); dgBuild(); buildHUD(); buildCaches();
    // a crowd of them made now, while you are looking at the start, not in the middle of a fight (each is a mesh of its own)
    for(const [kind, n] of [["walker", 14], ["runner", 4], ["brute", 2]]) for(let k=0;k<n;k++) ZS.push(buildZombie(kind));
    const dom=renderer.domElement;
    dom.addEventListener("mousedown", e=>{ if(!Z.on || Z.dead) return; if(e.button===0) S.fireHeld=true; else if(e.button===2) S.aimHeld=true; });
    addEventListener("mouseup", e=>{ if(e.button===0){ S.fireHeld=false; } else if(e.button===2) S.aimHeld=false; });
    dom.addEventListener("contextmenu", e=>{ if(Z.on){ e.preventDefault(); e.stopPropagation(); } });
    addEventListener("wheel", e=>{ if(!Z.on || Z.dead || droneMode || atGame() || !e.deltaY) return; const d=wheelStep(e); if(d) zoomStep(-d); }, {passive:true});      // (round 59: the wheel only zooms; up brings the sights up and closes in, down opens out and at the widest lowers them. The guns are 1-8, or [ and ])
  }
  // (for tests: one of the dead at a point, standing still facing yaw)
  Z.aliveN=()=>alive().length;
  Z.dgState=()=>({n:DG.n, heat:+(S.dgHeat||0).toFixed(2), held:!!S.fireHeld, cool:S.dgCool, vis:!!(DG.g && DG.g.visible)});
  Z.spawnAt=(x, z, kind, yaw)=>spawnZombie(x, z, surfaceY(x, z, 50), kind||"walker", yaw);
  Z.start=function(){
    if(Z.on) return;
    if(!started) begin();
    const first=!built;
    build(); buildCops();
    if(first){ gfxWarm(scene, camera); gfxWarm(vm.scene, vm.cam, true); }   // (their shaders now, not at the first one you see: 19's warm-up)
    if(droneMode) setDrone(false);
    if(seated) standUp();
    Z.on=true; Z.fade=0; resetRun();
    hideLiving(true); hideTraffic(true);
    WEATHER.set("dread", true); WEATHER.hold=1e9;
    { const h=DayNight.state.hour; if(h>6.5 && h<17.2) DayNight.setHour(17.4); }
    renderer.domElement.style.filter="saturate(0.52) contrast(1.08) brightness(0.98)";        // (the colour out of it; the green is in the light and the fog)
    document.body.classList.add("zmode"); hud.el.classList.add("on");
    _hudPanels=["mast","keys","keysBtn","cluster","plan"].map(id=>document.getElementById(id)).filter(Boolean);
    for(const el of _hudPanels) el.style.display="none";
    S.lastYaw=player.yaw; S.lastPitch=player.pitch;
    snd.ambience(true);
    const best=loadBest();
    banner("THEY'RE COMING", "CLICK TO SHOOT  ·  R RELOAD  ·  X AIMS  ·  WHEEL ZOOMS  ·  [ ] GUNS  ·  F PIPE BOMB  ·  I DRONE  ·  L LIGHT"+
           (best ? "\nYOUR BEST  "+best.score+"  ·  "+clock(best.t) : ""));
  };
  Z.stop=function(){
    if(!Z.on) return;
    if(droneMode) setDrone(false); if(DG.g) DG.g.visible=false;
    Z.on=false; Z.dead=false; stopCops(); mendGlass(); stopFlame(); stopRockets(); stopBolts(); stopSaw(); if(RG.g){ RG.g.visible=false; for(const T2 of RG.tr){ T2.ln.visible=false; T2.t=0; } }
    for(const zb of ZS) recycle(zb);
    for(let i=PK.length-1;i>=0;i--){ PK[i].g.visible=false; if(PK[i].dyn){ dropMesh(PK[i].g); PK.splice(i,1); } }
    if(blood.decals) for(const m of blood.decals) m.visible=false;
    if(blood.P){ blood.P.n=0; dust.P.n=0; blood.P.pts.visible=false; dust.P.pts.visible=false; }
    FLASH.mod.v=0; BOOM.mod.v=0; Z.ts=1;
    for(const b of BOMBS) scene.remove(b.g); BOMBS.length=0;
    hideLiving(false); hideTraffic(false);
    WEATHER.hold=0; WEATHER.set("cloudy", true); WEATHER.hold=0;
    renderer.domElement.style.filter="";
    document.body.classList.remove("zmode"); hud.el.classList.remove("on"); hud.dead(false);
    if(_hudPanels) for(const el of _hudPanels) el.style.display=hudOn ? "" : "none";
    camera.fov=fov; camera.updateProjectionMatrix();
    snd.ambience(false);
    toast("ZOMBIE MODE OFF", "#cfe0d4");
  };
  Z.key=function(e){
    if(e.code==="KeyZ" && !e.repeat){ if(!started) return false; if(Z.on) Z.stop(); else Z.start(); return true; }
    if(!Z.on) return false;
    if(Z.dead){ if(e.code==="Enter" || e.code==="Space"){ if(S.deadT>1.2){ resetRun(); banner("AGAIN", "THEY'RE STILL OUT THERE"); } } return e.code!=="KeyH" && e.code!=="KeyG"; }
    const k=e.code;
    if(/^Digit[1-8]$/.test(k)){ select(+k.slice(5)); return true; }
    if(k==="BracketLeft" || k==="BracketRight"){ if(!droneMode) cycleGun(k==="BracketRight" ? 1 : -1); return true; }     // (the guns in turn: the wheel only zooms)
    if(k==="KeyR"){ startReload(); return true; }
    if(k==="Equal" || k==="NumpadAdd"){ zoomStep(1); return true; }
    if(k==="Minus" || k==="NumpadSubtract"){ zoomStep(-1); return true; }
    if(k==="KeyV"){ melee(); return true; }
    if(k==="KeyI"){ if(!e.repeat) droneKey(); return true; }                     // (the drone, with its gun: F is the pipe bomb here)
    if(droneMode && (k==="KeyF" || k==="KeyV" || k==="KeyR" || /^Digit/.test(k))) return true;   // (your hands are on the controls)
    if(k==="KeyF"){ throwBomb(); return true; }                                  // (a pipe bomb)
    if(k==="KeyX"){ if(!e.repeat) aimToggle(); return true; }                 // (the sights up, the sights down; no wrecks in this)
    if(k==="KeyP" || k==="KeyT"){ return true; }                             // (no power cuts or storms on top of it)
    return false;
  };

  /* ---- every frame, after the world has moved and before it is drawn (19) ---- */
  let _poseFrame=0;
  Z.frame=function(dt, now, dark){
    dt=Math.min(dt, 0.05);
    // a hit's moment of stillness (19 slows the world by Z.ts while it lasts), timed in real time
    if(S.tsT>0){ S.tsT-=dt; if(S.tsT<=0) Z.ts=1; }
    dt*=Z.ts;
    const light=clamp(1-dark*0.85, 0.12, 1);
    if(!Z.dead){ Z.t+=dt;
      const lv=Math.min(12, 1+Math.floor(Z.t/75));
      if(lv>Z.level){ Z.level=lv;
        if(lv>=2 && !S.horde) startHorde(lv); else banner("THREAT "+lv, lv===3 ? "RUNNERS" : lv===5 ? "BRUTES" : "MORE OF THEM"); }
    }else S.deadT+=dt;
    // your trail, a point every three metres you walk (they come along it)
    if(!driving && !(typeof BOAT!=="undefined" && BOAT.on) && !Z.dead){ const q=S.trailAt;
      if(!q || Math.hypot(player.pos.x-q[0], player.pos.z-q[2])>3 || Math.abs(player.feetY-q[1])>1.2){
        S.trailAt=[player.pos.x, player.feetY, player.pos.z]; Z.trail.push(S.trailAt); if(Z.trail.length>320) Z.trail.shift(); } }
    // more of them, while there are fewer than the threat wants
    if(!Z.freeze){ S.spawnT-=dt;
      if(S.spawnT<=0 && !Z.dead){ S.spawnT=spawnEvery()*(0.7+Math.random()*0.6);
        if(alive().length<wantAlive()){ const q=spawnPoint(); if(q) spawnZombie(q.x, q.z, q.y, pickKind()); } } }
    // the dead: move, pose, and are seen to
    _poseFrame++;
    const px=player.pos.x, pz=player.pos.z;
    _FL.length=0; for(const q of ZS) if(q.live && q.state!=="dead" && !q.down && !q.fly) _FL.push(q); flockPass(_FL);
    for(const zb of ZS){ if(!zb.live) continue;
      const d=Math.hypot(zb.x-px, zb.z-pz);
      if(zb.state==="dead"){
        if(zb.fly){ flyStep(zb, dt); poseZombie(zb, false); continue; }
        zb.dieT+=dt; zb.corpseT+=dt;
        if(zb.dieT>0.75 && !zb.pooled){ zb.pooled=true;
          const f=zb.flung ? 0 : zb.fall*0.85*zb.h, cx=zb.x+Math.sin(zb.yaw)*f, cz=zb.z+Math.cos(zb.yaw)*f; blood.decal(cx, cz, surfaceY(cx, cz, zb.y+0.5), 0.9+Math.random()*0.6); }
        if(zb.corpseT>26){ zb.sink=(zb.sink||0)+dt*0.25; if(zb.sink>0.6) { recycle(zb); continue; } }
        if(d>170){ recycle(zb); continue; }
        poseZombie(zb, false); continue; }
      if(d>150){ recycle(zb); continue; }
      const moving=Z.freeze ? zb.alert && !zb.down : stepZombie(zb, dt);    // (frozen, for a still picture: in their stride)
      if(Z.freeze && moving) zb.ph=(zb.ph+dt*0.8)%1, zb.t+=dt;
      if(d<70 || ((_poseFrame+zb.P.seed*7)|0)%3===0) poseZombie(zb, moving);
    }
    // they keep out of one another, and out of you
    const L=ZS.filter(q=>q.live && q.state!=="dead");
    for(let i=0;i<L.length;i++){ const a=L[i];
      for(let j=i+1;j<L.length;j++){ const b=L[j], dx=b.x-a.x, dz=b.z-a.z, d2=dx*dx+dz*dz;
        if(d2<0.36 && d2>1e-6 && Math.abs(a.y-b.y)<1.2){ const d=Math.sqrt(d2), p=(0.6-d)*0.5, ux=dx/d, uz=dz/d;
          if(!zHit(a.x-ux*p, a.z-uz*p, a.y, 0.28)){ a.x-=ux*p; a.z-=uz*p; } if(!zHit(b.x+ux*p, b.z+uz*p, b.y, 0.28)){ b.x+=ux*p; b.z+=uz*p; } } }
      const dx=a.x-px, dz=a.z-pz, d=Math.hypot(dx,dz);
      if(d<0.6 && d>1e-4 && Math.abs(a.y-player.feetY)<1.2 && !driving){ const p=0.6-d; if(!zHit(a.x+dx/d*p, a.z+dz/d*p, a.y, 0.28)){ a.x+=dx/d*p; a.z+=dz/d*p; } }
    }
    // a car through them
    if(driving) carVsDead(dt, L);
    // the pipe bombs, and a horde when one is coming
    updateBombs(dt); updateRockets(dt, light); updateBolts(dt); updateHorde(dt); updateCops(dt, now, dark); updateGlass(dt); updateFlame(dt, now); updateSaw(dt);
    S.streakT=Math.max(0, S.streakT-dt); if(S.streakT<=0) S.streak=0;
    updateGun(dt); updateRoofGun(dt); updateDroneGun(dt);
    updateVM(dt);
    tpPass(dt);                                                             // (the gun in your hands from behind you, 17b)
    updatePickups(dt);
    updateFX(dt, light);
    updateHUD(dt);
    // the flash lamp at the gun
    camera.getWorldDirection(_v1);
    FLASH.x=camera.position.x+_v1.x*0.7; FLASH.y=camera.position.y+_v1.y*0.7; FLASH.z=camera.position.z+_v1.z*0.7;
    if(TPG.on){ FLASH.x=TPG.mw.x; FLASH.y=TPG.mw.y; FLASH.z=TPG.mw.z; }                 // (from behind you: at the gun in your hands)
    FLASH.under=buriedAt(camera.position.x, camera.position.z, camera.position.y); FLASH.mod.v=S.flashT>0 ? 1 : 0;
    if(S.dgFlash>0 && DG.muzzle){ DG.muzzle.getWorldPosition(_v2); FLASH.x=_v2.x; FLASH.y=_v2.y; FLASH.z=_v2.z; FLASH.mod.v=0.7; }     // (the drone's, under it)
    if(S.rgFlash>0){ RG.muzzle.getWorldPosition(_v2); FLASH.x=_v2.x; FLASH.y=_v2.y; FLASH.z=_v2.z; FLASH.mod.v=1; }     // (the roof gun's, at its muzzle)
    // the ADS view: tighter, a lot tighter through the rifle's scope
    if(!atGame()){ const g=G(), want=fov*(1-S.ads*(1-aimFov(g))); if(Math.abs(camera.fov-want)>0.01){ camera.fov=want; camera.updateProjectionMatrix(); } }   // (at a cabinet the view is the cabinet's, 18g)
    // the blood on the screen from a hit close to, or a car through them
    S.splat=Math.max(0, S.splat-dt*0.9); hud.splat(S.splat);
    // hit: the view jolts; down: the view goes to the ground
    if(S.shake>0){ S.shake=Math.max(0, S.shake-dt*2.5); const k=S.shake*S.shake*0.06; camera.position.x+=(Math.random()-0.5)*k; camera.position.y+=(Math.random()-0.5)*k; camera.position.z+=(Math.random()-0.5)*k; }
    if(Z.dead && !tpOn()){ const k=Math.min(1, S.deadT/0.9); camera.position.y-=k*1.35; camera.rotateZ(k*0.9); camera.rotateX(-k*0.25); }   // (from behind you, 17b looks down on where you fell)
    // no birds in it, nobody walking (anyone new hidden too)
    for(const b of BIRDS) b.s.visible=false; if(VULTURE) VULTURE.s.visible=false;
    S.rehideT-=dt; if(S.rehideT<=0){ S.rehideT=3; hideLiving(true); }
    // the heart, when it is bad; the far-off groans
    if(Z.hp<30 && !Z.dead){ S.heartT-=dt; if(S.heartT<=0){ S.heartT=0.85; snd.heart(); } }
    S.groanT-=dt; if(S.groanT<=0){ S.groanT=4+Math.random()*7; const a=Math.random()*6.28; voice(px+Math.sin(a)*70, pz+Math.cos(a)*70, 80+Math.random()*40, 1.6, 0.5, 0.5, 900); }
  };
  /* ---- CODES. / opens a box at the foot of the screen; type a code and ENTER (ESC to shut it). NINELIVES, BOTTOMLESS and
     ARSENAL each turn one on, and off again: endless health (the hits are felt but take nothing), endless ammunition (every
     magazine always full, no reloading, pipe bombs without end) and every weapon (all of them, loaded and topped up). They hold till you turn them off or reload the page,
     in zombie mode or out of it, and a run played with either on is not kept as your best. ---- */
  // (ARSENAL: every gun, each magazine full and its reserve to the top, the roof gun's kit and a full belt, five pipe bombs;
  //  and so at the start of every run while it is on)
  const CODES={NINELIVES:["god", "INFINITE HEALTH"], BOTTOMLESS:["infAmmo", "INFINITE AMMO"], ARSENAL:["arsenal", "EVERY WEAPON"]};
  Z.god=false; Z.infAmmo=false; Z.arsenal=false;
  function giveAll(){ for(const g of GUNS){ S.have[g.id]=true; S.mag[g.id]=g.mag; S.ammo[g.ammo]=AMMO_MAX[g.ammo]; }
    S.roofKit=true; S.belt=BELT_MAX; S.bombs=Math.max(S.bombs, 5); S.reloading=false; if(hud.last) hud.last.ammo=null; }
  const CB={open:false, txt:"", el:null};
  function codeBox(on){
    if(!CB.el){ CB.el=document.createElement("div"); CB.el.id="zcode";
      CB.el.style.cssText="position:fixed;left:50%;bottom:16%;transform:translateX(-50%);z-index:13;display:none;padding:10px 18px;"+
        "background:rgba(10,12,10,.86);border:1px solid rgba(232,226,208,.35);font-family:'JetBrains Mono',monospace;font-size:15px;"+
        "letter-spacing:.22em;color:#e8e2d0;text-shadow:0 1px 3px #000;white-space:nowrap";
      document.body.appendChild(CB.el); }
    CB.open=on; CB.txt=""; CB.el.style.display=on ? "block" : "none"; if(on){ clearKeys(); drawBox(); }
  }
  function drawBox(){ CB.el.textContent="CODE  ›  "+CB.txt+(((Date.now()/400)|0)%2 ? "_" : " ")+"      ENTER · ESC"; }
  function codeSay(t, col){ if(Z.on && hud.feed) feed(t, col); else toast(t, col); }
  // (everything ARSENAL gives, all there and full)
  function allFull(){ for(const g of GUNS) if(!S.have[g.id] || S.mag[g.id]<g.mag || S.ammo[g.ammo]<AMMO_MAX[g.ammo]) return false;
    return S.roofKit && S.belt>=BELT_MAX && S.bombs>=5; }
  function enterCode(raw){
    const c=CODES[raw.toUpperCase().replace(/[^A-Z]/g, "")];
    if(!c){ if(raw) codeSay("NOTHING HAPPENS", "#8a8a7a"); return; }
    // ARSENAL typed again while it is on tops up whatever has run low and stays on; only when all of it is already
    // full does it go off (typing it a second time to fill up used to turn it off, and the next run had a pistol)
    if(c[0]==="arsenal" && Z.arsenal && !allFull()){ giveAll(); if(Z.on) S.cheated=true;
      codeSay("EVERY WEAPON · TOPPED UP", "#7fd0e8"); if(Z.on && !Z.dead) banner("ARSENAL", "ALL OF IT, FULL  ·  TYPE IT AGAIN TO TURN IT OFF");
      if(AC()) snd.pick(2); if(hud.last) hud.last.ammo=null; return; }
    Z[c[0]]=!Z[c[0]]; if(Z[c[0]] && Z.on) S.cheated=true;
    if(c[0]==="god" && Z.god){ Z.hp=100; }
    if(c[0]==="infAmmo" && Z.infAmmo){ for(const g of GUNS) if(S.have[g.id]) S.mag[g.id]=g.mag; S.reloading=false; }
    if(c[0]==="arsenal" && Z.arsenal){ giveAll(); if(Z.on && !Z.dead) banner("ARSENAL", "EVERY GUN, LOADED  ·  1 TO 8, OR [ AND ]"); }
    codeSay(c[1]+(Z[c[0]] ? " · ON" : " · OFF"), Z[c[0]] ? "#7fd0e8" : "#a8a294"); if(AC()) snd.pick(Z[c[0]] ? 2 : 0);
    if(hud.last) hud.last.ammo=null;
  }
  Z.codeKey=function(e){
    // (/ wherever it is on the keyboard: the key US boards have it on, the character itself on any other layout, the keypad's)
    if(!CB.open){ if((e.code==="Slash" || e.key==="/" || e.code==="NumpadDivide") && !e.repeat && started){ codeBox(true); return true; } return false; }
    if(e.code==="Escape"){ codeBox(false); return true; }
    if(e.code==="Enter" || e.code==="NumpadEnter"){ const t=CB.txt; codeBox(false); enterCode(t); return true; }
    if(e.code==="Backspace"){ CB.txt=CB.txt.slice(0, -1); drawBox(); return true; }
    if(e.key && e.key.length===1 && /[a-z0-9 ]/i.test(e.key) && CB.txt.length<16){ CB.txt+=e.key.toUpperCase(); drawBox(); }
    return true;                                                                // (everything else is swallowed while it is open)
  };
  setInterval(()=>{ if(CB.open) drawBox(); }, 400);
  // for tools and testing: put one down, and see what there is
  Z.debug={ZS:ZS, PK:PK, S:S, RG:RG, roofGun:updateRoofGun, take:take, place:(kind, x, z)=>{ const y=surfaceY(x, z, groundY(x,z)+0.6); return placePickup(kind, x, z, y, {dyn:true, life:600}); }, clear:()=>{ for(const zb of ZS) recycle(zb); if(blood.decals) for(const m of blood.decals) m.visible=false; }, spawnAt:(x, z, kind, yaw, alert)=>{ const y=surfaceY(x, z, groundY(x,z)+0.6), zb=spawnZombie(x, z, y, kind||"walker", yaw); if(zb && alert) zb.alert=true; return zb; },
           gun:GUN, give:(id)=>{ const g=GUN(id); S.have[id]=true; S.mag[id]=g.mag; S.ammo[g.ammo]=AMMO_MAX[g.ammo]; select(g.slot); }, fire:fire, hurt:hurtPlayer, rayWorld:rayWorld, boom:BOOM, BOMBS:BOMBS, cops:COPS, copRun:copRun, glassRay:glassRay, broken:BROKEN,
           code:enterCode, rockets:ROCKETS, bolts:BOLTS, TPG:TPG, zoomStep:zoomStep, bomb:(x, z, fuse)=>{ S.bombs++; S.throwT=0; throwBomb(); const b=BOMBS[BOMBS.length-1]; if(!b) return null; b.x=x; b.z=z; b.y=surfaceY(x, z, groundY(x,z)+0.6)+0.05;
             b.vx=b.vy=b.vz=0; b.fuse=fuse||3.5; return b; }, kill:(zb, head)=>{ _v2.set(0,0,-1); killZombie(zb, !!head, _v2); }};
  return Z;
})();
// from the start card: straight into it
{ const zb=document.getElementById("zgo"); if(zb) zb.addEventListener("click", e=>{ e.stopPropagation(); ZOMBIE.start(); }); }
if(window.REST) REST.zombie=ZOMBIE;
