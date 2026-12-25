"use strict";
/* REST AREA · 18c-settings.js
   the graphics menu (G): resolution, a frame-rate cap, shadows, draw
   distance, how many real lights; a frame meter
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. The settings themselves (GFX) are read in
   03-scene, before the renderer is made. */
/* ----------------------------------------------------------------------
   18c · GRAPHICS SETTINGS
   ---------------------------------------------------------------------- */

/* --- the baked tiles past the draw distance are not drawn ----------------
   Four times a second is plenty: the haze has already closed over a tile by
   the time it goes. The back woods' tiles also answer to updateDeep. */
let _cullT=1e9, _cullSH=false, _cullIN=false;
const BAKE_FAR=150, SHEET_FAR=200;
/* (indoors, on every level, the far world is not drawn: baked tiles and loose things past INDOOR_FAR, a place's detail
    tiles past INDOOR_DETAIL. Through a window they are a few pixels in the haze, and walls hide them from anywhere else;
    on FAR and MAX, which draw everything to the horizon, a room drew the whole valley behind its walls: the library's
    reading room made 1,792 draws on HIGH against 790 on MEDIUM. Round 67, phase 4. Coming in or going out is a cull
    at once, on that frame, so nothing pops at the door. A zone marked `open` (06's addZone: a shelter, the tunnel,
    the drive-through) is not enclosed, and the cull leaves it alone; tools/enclosed.js lists any that should be) */
const INDOOR_FAR=300, INDOOR_DETAIL=150;
const _cullAt=new T.Vector3(1e9, 0, 0);
function cullBaked(cam, dt, force){
  _cullT+=dt||0;
  if(_looseBuilt) cullFaded();
  // (at once after a jump, a warp or a seat in the drone: nothing near you waits a quarter second to be drawn)
  const iz=SURFACE_HIDDEN ? null : _indoorZone(cam.x, cam.z, cam.y), inn=!!iz && !iz.open;
  if(force || _cullT>=0.25 || Math.abs(cam.x-_cullAt.x)+Math.abs(cam.z-_cullAt.z)>=30 || SURFACE_HIDDEN!==_cullSH || inn!==_cullIN){ _cullIN=inn; _cullBake(cam); }
  _bakeSupers();
}
function _cullBake(cam){
  _cullT=0; _cullAt.copy(cam); _cullSH=SURFACE_HIDDEN;
  const lim=_cullIN ? Math.min(INDOOR_FAR, DRAW_LEVELS[GFX.draw].cull) : DRAW_LEVELS[GFX.draw].cull;
  for(const m of BAKED){
    const g=m.geometry;
    if(!g.boundingSphere) g.computeBoundingSphere();
    const bs=g.boundingSphere;
    const d=Math.hypot(bs.center.x-cam.x, bs.center.y-cam.y, bs.center.z-cam.z)-bs.radius;
    if(m.userData.bakeSuper){ m.userData.far=d>BAKE_FAR; continue; }
    const on=d<lim && (!m.userData.deep || _deepShown);
    m.userData.on=on; if(!m.userData.sup) m.visible=on;
  }
  const dl=Math.min(lim, _cullIN ? INDOOR_DETAIL : DRAW_LEVELS[GFX.draw].detail*(cam.y-Terrain.heightAt(cam.x, cam.z)>40 ? 1.4 : 1));
  for(const m of DETAIL){
    const bs=m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere);
    m.visible = Math.hypot(bs.center.x-cam.x, bs.center.y-cam.y, bs.center.z-cam.z)-bs.radius<dl;
  }
  cullLoose(cam, lim, cam.y-Terrain.heightAt(cam.x, cam.z)>40 ? 1.4 : 1);
  /* and the ground's and the canopy's own tiles (04, 07) while you are down in a room under the ground (06's
     SURFACE_HIDDEN). Never by distance: the haze never closes all the way (03 keeps a third of a far hill's own light
     and shade), so the far ridges are the horizon from anywhere high. Layer 1, as the loose things are. */
  if(!_sheets){ _sheets=[]; for(const o of scene.children) if(o.isMesh && /^(ground-|canopy)/.test(o.name||"")) _sheets.push(o); }
  for(const m of _sheets){ const off=SURFACE_HIDDEN;
    if(off!==!!m._cd){ m._cd=off; m.layers.set(off ? 1 : 0); } }
}
let _sheets=null;
/* (a square of a bucket's tiles is drawn as one, 01's bakeBuckets, once the nearest of it is BAKE_FAR off, every tile
    in it is being drawn, and nearly all of it is in view: the same triangles from the same buffer, one draw. Looked
    at every frame, against the frustum the camera was last drawn with; never past the draw distance, so nothing
    shows that the tiles on their own would not, and the tiles out of view it draws as well are held to a fifth of it) */
const _bkF=new T.Frustum(), _bkM=new T.Matrix4(); let _bkS=null;
function _bakeSupers(){
  _bkM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _bkF.setFromProjectionMatrix(_bkM);
  if(!_bkS) _bkS=BAKED.filter(m=>m.userData.bakeSuper);
  for(let i=0;i<_bkS.length;i++){ const m=_bkS[i];
    const F=m.userData.fines; let one=!!m.userData.far && !m.userData.split;
    if(one){ let tot=0, out=0;
      for(let k=0;k<F.length;k++){ const f=F[k]; if(!f.userData.on){ one=false; break; } const n=f.geometry.drawRange.count; tot+=n;
        if(!_bkF.intersectsSphere(f.geometry.boundingSphere)) out+=n; }
      if(one && out>tot*0.2) one=false; }
    m.visible=one; for(let k=0;k<F.length;k++) F[k].visible=one ? false : !!F[k].userData.on; }
  // (and the ground's and the canopy's squares, 01's tileSheet: never cut by distance, so only how far and how much in view)
  const c=camera.position;
  for(let i=0;i<SHEET_SUPERS.length;i++){ const m=SHEET_SUPERS[i], bs=m.geometry.boundingSphere, F=m.userData.fines;
    let one=Math.hypot(bs.center.x-c.x, bs.center.y-c.y, bs.center.z-c.z)-bs.radius>SHEET_FAR;
    if(one){ let tot=0, out=0;
      for(let k=0;k<F.length;k++){ const g=F[k].geometry, n=g.drawRange.count; tot+=n; if(!_bkF.intersectsSphere(g.boundingSphere)) out+=n; }
      if(out>tot*0.2) one=false; }
    if(one!==m.visible){ m.visible=one; for(let k=0;k<F.length;k++) F[k].visible=!one; } }
}

/* --- and the loose things: doors, cars, signs, people, props ---------------
   Whatever is not baked into a tile is a mesh of its own in the scene, several thousand of them, and the camera's
   frustum is all that ever stopped one being drawn: from the car lot, looking north, the doors of Lake Street a mile
   off, the arcade's cabinets under the hill and every sign in Edinboro were each a draw. So each of them is given a
   distance by its size (LOOSE_K metres for each metre of its radius, never less than 70 m, never more than the draw
   distance's own limit) and past it is not drawn: a door is gone at three hundred metres on MEDIUM, a squirrel
   (twenty meshes of its own) at eighty.
   Not by `visible`, which a hundred other things switch for their own reasons: a culled mesh is moved to layer 1,
   which no camera here looks at, and back to 0. Neither the view nor the shadow maps draw it, and whatever else
   shows and hides it goes on doing so undisturbed. A sprite on its own is left alone (a lamp's glow is meant to be
   seen from a long way off) but for its fading (below), and so is anything instanced, anything bigger than 45 m (the
   lake, the sky, a run of wire) and anything with userData.noCull. What glows has a longer reach (below). Things
   that move are measured where they are now. Only what is in the scene when
   the world is first drawn is on the list: what a mode builds later is its own affair. */
const LOOSE=[], LOOSE_K=[200, 260, 340, 480];
/* WHAT CANNOT BE SEEN IS NOT DRAWN, glowing or not. A glowing part (a lamp's lens, a lit screen, an LED) used to be
   left out of the list altogether, so every one in the world was drawn from everywhere: from the car lot, two hundred
   lenses and screens in the office park two kilometres off, and the arcade's machines, lit up under the hill. Now:
   * a glowing part has a reach of its own, three times a plain one's and never under 200 m (a lamp across a valley
     is still seen; its halo is a sprite, and sprites go on as they were, but for the next);
   * a sprite or a mesh whose material has faded to nothing (a halo by day, a brake light off, a lamp between blinks)
     is not drawn while it is nothing: that one is looked at every frame (FADED), so nothing blinks late;
   * whatever stands in a buried volume (06's BURIED: the hangout, the arcade, the Pine Knot) is drawn only while you
     are underground yourself or within 25 m of that volume (where a stair down may look into it);
   * whatever stands in an indoor zone is drawn from outside it only within LOOSE_IN of the zone (half as far again
     for what glows): through a window at that distance it is a few pixels, and walls hide it from anywhere else.
   Each thing is placed in its zone where it stands, and placed again if it moves more than two metres. */
const LOOSE_IN=[45, 60, 90, 140], FADED=[];
let _looseBuilt=false;
const _lv=new T.Vector3();
function _indoorZone(x, z, y){
  const ix=_rgAt(_ZONE_G, x, z);
  for(let k=0;k<ix.length;k++){ const q=ZONES[ix[k]];
    if(q.indoor && x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1&&y>=q.y0&&y<q.y1 && (!q.ob || obIn(q.ob,x,z))) return q; }
  return null;
}
const _rectD=(q, x, z)=>Math.hypot(Math.max(q.x0-x, 0, x-q.x1), Math.max(q.z0-z, 0, z-q.z1));
// (only what is wholly inside: a door leaf or a window hung in a wall has its middle on the zone's very edge, and
//  dropped from across the car park it would leave a hole in the front of the building. So a thing counts as indoors
//  only with its whole sphere half a metre inside the zone's walls, and as underground only in a room, never in a
//  stair graded up to the day, whose top is above the ground)
function _place(L){ _lv.copy(L.c).applyMatrix4(L.o.matrixWorld); const x=_lv.x, y=_lv.y, z=_lv.z, m=L.r+0.5; L.px=x; L.pz=z; L.py=y;
  if(L.o.userData.inZone){ L.bur=null; L.zone=L.o.userData.inZone; return; }      // (pieces merged from things that each stood wholly in it: 14md's floors)
  let b=buriedVolAt(x, z, y); if(b && b.grad) b=null;
  let q=b ? null : _indoorZone(x, z, y); if(q && (q.ob || x<q.x0+m || x>q.x1-m || z<q.z0+m || z>q.z1-m)) q=null;
  L.bur=b; L.zone=q; }
// (a mesh is off while either says so: too far or hidden away, or faded to nothing)
const _setL=(m)=>{ const off=!!(m._cd || m._co); if(off!==!!m._cl){ m._cl=off; m.layers.set(off ? 1 : 0); } };
function _looseBuild(){
  _looseBuilt=true;
  const skip=new Set(BAKED); for(const m of DETAIL) skip.add(m);
  const glow=new Set(); for(const g of GLOW) glow.add(g.m); for(const n of NEON) if(n.material) glow.add(n.material);
  const lit=(mt)=>glow.has(mt) || mt.toneMapped===false || (mt.emissive && mt.emissiveIntensity>0 && mt.emissive.r+mt.emissive.g+mt.emissive.b>0.05);
  const fades=(mt)=>!Array.isArray(mt) && mt.transparent && !mt.isShaderMaterial && !mt.isRawShaderMaterial;
  const box=new T.Box3(), sp=new T.Sphere(), inv=new T.Matrix4();
  for(const o of scene.children){
    if(skip.has(o) || o.isLight || o.isInstancedMesh || o.isPoints || o.isLine || o.userData.noCull) continue;
    if(o.isSprite){ if(o.material && fades(o.material)) FADED.push(o); continue; }        // (a sprite alone: only its fading)
    const list=[], glist=[]; box.makeEmpty();
    o.traverse(m=>{
      if(!(m.isMesh || m.isSprite) || m.isInstancedMesh || m.frustumCulled===false || !m.geometry || !m.geometry.attributes.position || !m.material) return;
      if(m.geometry.isInstancedBufferGeometry) return;
      const g=m.geometry; if(!g.boundingSphere) g.computeBoundingSphere();
      sp.copy(g.boundingSphere).applyMatrix4(m.matrixWorld);
      if(!(sp.radius>=0) || !isFinite(sp.center.x+sp.center.y+sp.center.z)) return;
      box.expandByPoint(_lv.copy(sp.center).addScalar(sp.radius)); box.expandByPoint(_lv.copy(sp.center).addScalar(-sp.radius));
      if(fades(m.material)) FADED.push(m);
      ((m.isSprite || (Array.isArray(m.material) ? m.material.some(lit) : lit(m.material))) ? glist : list).push(m); });
    if(!list.length && !glist.length) continue;
    const r=box.min.distanceTo(box.max)/2/Math.sqrt(3)*1.2;            // (the box of spheres is roomy: about the things' own reach)
    if(r>45) continue;
    const c=box.getCenter(new T.Vector3()).applyMatrix4(inv.copy(o.matrixWorld).invert());
    const L={o:o, list:list, glist:glist, c:c, r:r, off:false, goff:false};
    _place(L); LOOSE.push(L);
  }
}
function cullLoose(cam, lim, air){
  if(!_looseBuilt) _looseBuild();
  const K=LOOSE_K[GFX.draw]*air, IN=LOOSE_IN[GFX.draw]*air;
  const cb=buriedVolAt(cam.x, cam.z, cam.y), cz=cb ? null : _indoorZone(cam.x, cam.z, cam.y);
  for(let i=0;i<LOOSE.length;i++){
    const L=LOOSE[i];
    _lv.copy(L.c).applyMatrix4(L.o.matrixWorld);
    if(Math.abs(_lv.x-L.px)+Math.abs(_lv.z-L.pz)+Math.abs(_lv.y-L.py)>2) _place(L);
    const d=Math.hypot(_lv.x-cam.x, _lv.y-cam.y, _lv.z-cam.z)-L.r;
    let reach=Math.min(lim, Math.max(70, L.r*K)), greach=Math.min(lim, Math.max(200, L.r*K*3));
    if(L.bur){ if(!cb && _rectD(L.bur, cam.x, cam.z)>25) reach=greach=-1; }
    else if(SURFACE_HIDDEN && d>25) reach=greach=-1;
    else if(L.zone && L.zone!==cz){ const zd=_rectD(L.zone, cam.x, cam.z); if(zd>IN) reach=-1; if(zd>IN*1.5) greach=-1; }
    const off=d>reach, goff=d>greach;
    if(off!==L.off){ L.off=off; for(let k=0;k<L.list.length;k++){ const m=L.list[k]; m._cd=off; _setL(m); } }
    if(goff!==L.goff){ L.goff=goff; for(let k=0;k<L.glist.length;k++){ const m=L.glist[k]; m._cd=goff; _setL(m); } }
  }
}
// every frame (cullBaked, from 19): a material faded to nothing is not drawn
function cullFaded(){
  for(let i=0;i<FADED.length;i++){ const m=FADED[i], o=m.material.opacity<0.004;
    if(o!==!!m._co){ m._co=o; _setL(m); } }
}

const GFX_PRESETS=[
  {name:"LOW",    res:-1,   shadows:0, draw:0, lights:6,  fx:0},
  {name:"MEDIUM", res:-1,   shadows:1, draw:1, lights:8,  fx:1},
  {name:"HIGH",   res:0,    shadows:3, draw:2, lights:12, fx:2},
  {name:"ULTRA",  res:0,    shadows:4, draw:3, lights:16, fx:2}];
const _RES=[-1, 0.5, 0.75, 1, 1.5, 2, 0];
const _FPS=[30, 60, 0];
const _LIGHTS=[4, 6, 8, 12, 16, 24];
function _resName(r){
  const nat=Math.min(devicePixelRatio||1, 2);
  return r===0 ? "NATIVE · "+(+nat.toFixed(2))+"×" : r<0 ? "AUTO · "+(+gfxPixelRatio().toFixed(2))+"×" : (r+"×");
}
function _presetIndex(){
  for(let i=0;i<GFX_PRESETS.length;i++){
    const p=GFX_PRESETS[i];
    if(p.res===GFX.res && p.shadows===GFX.shadows && p.draw===GFX.draw && p.lights===GFX.lights && p.fx===GFX.fx) return i;
  }
  return -1;
}
// each row: what it is called, its choices, how to show one, a word on what it costs
const GFX_ROWS=[
  {k:"preset", label:"PRESET",
   get:()=>_presetIndex(), n:()=>GFX_PRESETS.length,
   show:i=>i<0 ? "CUSTOM" : GFX_PRESETS[i].name,
   set:i=>{ const p=GFX_PRESETS[i]; GFX.res=p.res; GFX.shadows=p.shadows; GFX.draw=p.draw; GFX.lights=p.lights; GFX.fx=p.fx; },
   note:()=>"Sets resolution, shadows, draw distance, lights and surface detail at once. The frame cap and antialiasing are left as they are."},
  {k:"res", label:"RESOLUTION",
   get:()=>Math.max(0,_RES.indexOf(GFX.res)), n:()=>_RES.length,
   show:i=>_resName(_RES[i]),
   set:i=>{ GFX.res=_RES[i]; },
   note:()=>{ const pr=gfxPixelRatio(), w=Math.round(innerWidth*pr), h=Math.round(innerHeight*pr);
     return (GFX.res<0 ? "AUTO lowers the resolution when frames run long and raises it again when there is room"+(GFX.tier==="integrated" ? ", never past 1× on this chip, so it is not run flat out. " : ". ") : "")+
       "Pixels drawn: "+w+"×"+h+" now. On a Retina Mac 1× draws a quarter of the pixels that 2× does, and is the single biggest saving."+
       (GFX.gpu ? " Drawing on: "+GFX.gpu.replace(/^ANGLE \(|\)$/g, "").slice(0, 90)+"." : ""); }},
  {k:"fps", label:"FRAME-RATE CAP",
   get:()=>Math.max(0,_FPS.indexOf(GFX.fps)), n:()=>_FPS.length,
   show:i=>_FPS[i] ? _FPS[i]+" FPS" : "OFF",
   set:i=>{ GFX.fps=_FPS[i]; },
   note:()=>"A 120 Hz screen draws twice as many frames with the cap off. 60 is smooth; 30 halves the work again."},
  {k:"shadows", label:"SHADOWS",
   get:()=>GFX.shadows, n:()=>SHADOW_LEVELS.length,
   show:i=>i===0 ? "OFF" : SHADOW_LEVELS[i].name,
   set:i=>{ GFX.shadows=i; },
   note:()=>{ const L=SHADOW_LEVELS[GFX.shadows];
     return L ? "The sun's shadows: a near map "+L.near.map+"×"+L.near.map+" over "+(L.near.half*2)+" m for what is close, sharp to about "+Math.round(L.near.half*2/L.near.map*1000)+" mm, and "+L.map+"×"+L.map+" over "+(L.half*2)+" m beyond it"+(L.every>1 ? ", drawn every other frame while nothing in it is moving fast." : ".")
              : "No shadow maps at all: the scene is drawn once a frame instead of three times."; }},
  {k:"draw", label:"DRAW DISTANCE",
   get:()=>GFX.draw, n:()=>DRAW_LEVELS.length,
   show:i=>DRAW_LEVELS[i].name,
   set:i=>{ GFX.draw=i; },
   note:()=>{ const D=DRAW_LEVELS[GFX.draw];
     return "Whole crowns to "+Math.round(D.tree*0.45)+" m, thinning to a quarter by "+Math.round(D.tree*1.9)+" m"+(D.cull<1e8 ? ", nothing past "+D.cull+" m (the haze closes in to hide the edge)." : ", the whole valley to the horizon."); }},
  {k:"lights", label:"LIGHTS",
   get:()=>Math.max(0,_LIGHTS.indexOf(GFX.lights)), n:()=>_LIGHTS.length,
   show:i=>_LIGHTS[i]+" AT ONCE",
   set:i=>{ GFX.lights=_LIGHTS[i]; },
   note:()=>"Real lights on the nearest lamps; the rest only glow. A pixel pays only for the lamps that reach it, so by day they cost next to nothing."},
  {k:"fx", label:"SURFACE DETAIL",
   get:()=>GFX.fx, n:()=>3,
   show:i=>["PLAIN", "FULL", "FINE"][i],
   set:i=>{ GFX.fx=i; },
   note:()=>GFX.fx===2 ? "FINE adds to FULL the finer touches a faster card can afford: crowns' edges smoothed (with antialiasing on), near crowns shaded more softly, worn lot paint. Takes effect at once."
                       : "FULL works out, for every pixel, the crowns of the far woods' canopy and the lawn's second grain. PLAIN leaves them smooth, which a chip built into the processor draws faster. Takes effect at once."},
  {k:"aa", label:"ANTIALIASING",
   get:()=>GFX.aa?1:0, n:()=>2,
   show:i=>(i ? "ON" : "OFF")+(!!i!==GFX.aa0 ? " · ON RELOAD" : ""),
   set:i=>{ GFX.aa=!!i; },
   note:()=>"Smooths edges by keeping four samples of every pixel. The canvas is made with it or without it, so a change takes effect "+
     "when the page is reloaded. On a chip built into the processor, at a Retina resolution, it costs nearly as much as the resolution does."},
  {k:"storms", label:"STORMS",
   get:()=>WEATHER.storms, n:()=>3,
   show:i=>["OFF", "NOW AND THEN", "OFTEN"][i],
   set:i=>{ WEATHER.storms=i; if(!i && WEATHER.after==="storm") WEATHER.after=_nextWeather(WEATHER.kind); try{ localStorage.setItem("restarea.storms", String(i)); }catch(e){} },
   note:()=>"How often a thunderstorm comes on its own, likeliest on a summer night. Away from the rest area a stroke close by makes the lights flicker, and now and then puts a place out for a while. T still brings one at once. Costs nothing to change."},
  {k:"meter", label:"FRAME METER",
   get:()=>GFX.meter?1:0, n:()=>2,
   show:i=>i ? "ON" : "OFF",
   set:i=>{ GFX.meter=!!i; },
   note:()=>"Frames per second in the corner of the screen."}];

const GFXMENU=window.GFXMENU={open:false, sel:0};
const _gfxEl=(function(){
  const d=document.createElement("div"); d.id="gfx";
  d.innerHTML='<div class="hd"><span class="t">GRAPHICS</span><span class="now"></span></div>'+
    '<div class="rows"></div><div class="note"></div>'+
    '<div class="ft"><span><b>↑↓</b> choose · <b>←→</b> change</span><button class="done">DONE · G</button></div>';
  document.body.appendChild(d);
  d.querySelector(".done").addEventListener("click", ()=>GFXMENU.close());
  // the mouse works too: a row's arrows, or the row itself to choose it
  d.querySelector(".rows").addEventListener("click", e=>{
    const r=e.target.closest(".row"); if(!r) return;
    GFXMENU.sel=+r.dataset.i;
    if(e.target.classList.contains("l")) _gfxStep(-1);
    else if(e.target.classList.contains("r")) _gfxStep(1);
    _gfxDraw();
  });
  return d;
})();
const _fpsEl=(function(){ const d=document.createElement("div"); d.id="fps"; document.body.appendChild(d); return d; })();
function _gfxDraw(){
  let h="";
  GFX_ROWS.forEach((r,i)=>{
    h+='<div class="row'+(i===GFXMENU.sel?' on':'')+'" data-i="'+i+'"><span class="k">'+r.label+'</span>'+
       '<span class="v"><span class="l">◀</span><span class="c">'+r.show(r.get())+'</span><span class="r">▶</span></span></div>';
  });
  _gfxEl.querySelector(".rows").innerHTML=h;
  _gfxEl.querySelector(".note").textContent=GFX_ROWS[GFXMENU.sel].note();
}
function _gfxStep(d){
  const r=GFX_ROWS[GFXMENU.sel], n=r.n();
  let i=r.get();
  i = i<0 ? (d>0?0:n-1) : (i+d+n)%n;
  r.set(i);
  applyGraphics();
}
GFXMENU.toggle=()=>GFXMENU.open ? GFXMENU.close() : GFXMENU.show();
GFXMENU.show=function(){
  GFXMENU.open=true;
  for(const k in keys) keys[k]=false;                       // stop walking
  if(document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
  _gfxEl.classList.add("show"); _gfxDraw();
};
GFXMENU.close=function(){ GFXMENU.open=false; _gfxEl.classList.remove("show"); };
GFXMENU.key=function(e){
  const c=e.code;
  if(c==="Escape"||c==="KeyG"||c==="Enter"||c==="Tab"||c==="Backspace"){ GFXMENU.close(); return; }
  if(c==="ArrowDown"||c==="KeyS") GFXMENU.sel=(GFXMENU.sel+1)%GFX_ROWS.length;
  else if(c==="ArrowUp"||c==="KeyW") GFXMENU.sel=(GFXMENU.sel+GFX_ROWS.length-1)%GFX_ROWS.length;
  else if(c==="ArrowRight"||c==="KeyD") _gfxStep(1);
  else if(c==="ArrowLeft"||c==="KeyA") _gfxStep(-1);
  else return;
  _gfxDraw();
};

/* --- putting a setting into effect --------------------------------------
   Resolution and the light count act at once. Shadows switched on or off,
   or between hard and soft, change every shader, so they are all rebuilt
   once: a short hitch, then nothing. */
let _gfxApplied={res:null, shadows:null, lights:null};
function _rebuildMaterials(){
  scene.traverse(o=>{
    if(!o.material) return;
    for(const m of (Array.isArray(o.material)?o.material:[o.material])) m.needsUpdate=true;
  });
}
function applyGraphics(){
  const A=_gfxApplied;
  if(A.res!==GFX.res){ renderer.setPixelRatio(gfxPixelRatio()); renderer.setSize(innerWidth, innerHeight); A.res=GFX.res; }
  if(A.shadows!==GFX.shadows){
    const was=A.shadows===null ? null : SHADOW_LEVELS[A.shadows], now=SHADOW_LEVELS[GFX.shadows];
    renderer.shadowMap.enabled=!!now;
    key.castShadow=!!now; keyNear.castShadow=!!now;
    if(now){ setShadowLevel(GFX.shadows); renderer.shadowMap.type=GFX.shadows>=3 ? T.PCFSoftShadowMap : T.PCFShadowMap; }      // (03: HIGH and ULTRA filter with the box)
    // (on or off changes the shaders, and so does crossing into HIGH or out of it, where the filter is 03's box)
    if(A.shadows!==null && (!was!==!now || (A.shadows>=3)!==(GFX.shadows>=3))) _rebuildMaterials();
    A.shadows=GFX.shadows;
  }
  if(A.lights!==GFX.lights){ setLightCount(GFX.lights); A.lights=GFX.lights; }
  FX_U.value=GFX.fx;
  CROWN_A2C.value=GFX.aa0 && GFX.fx===2 ? 1 : 0; for(const m of CROWN_A2C.mats) m.alphaToCoverage=CROWN_A2C.value>0.5;
  _fpsEl.style.display=GFX.meter ? "block" : "none";
  cullBaked(camera.position, 0, true);
  try{ localStorage.setItem("restarea.gfx", JSON.stringify({res:GFX.res, fps:GFX.fps, shadows:GFX.shadows,
         draw:GFX.draw, lights:GFX.lights, meter:GFX.meter, aa:GFX.aa, fx:GFX.fx})); }catch(e){}
}
// what the renderer was built with is already in effect
_gfxApplied={res:GFX.res, shadows:GFX.shadows, lights:GFX.lights};
_fpsEl.style.display=GFX.meter ? "block" : "none";

/* --- AUTO resolution -------------------------------------------------------
   Every half second the meter has the mean time between frames drawn, and how much of it the page's own work took
   (the simulation and handing the draw to the card). Two in a row well over what the frame cap asks for (a whole
   second of it, not one hitch), with the page's own share well under it so it is the card that is behind, and the
   scale comes down a step: fewer pixels cannot help a frame the script is holding up; sixteen in a row at the cap (eight
   seconds with room to spare) and it goes back up a smaller step, but not to the scale it last had to leave for
   another forty-five seconds, so it settles instead of seesawing. Between half and the screen's own. */
const _autoRes={bad:0, good:0, ceil:9, since:0};
function _autoResStep(ms, cpu){
  if(GFX.res!==-1 || document.hidden || ms>400) return;              // (a stall, or the tab away: not the picture's fault)
  /* (and on a chip built into the processor it never goes past 1x. Raised whenever a frame makes its time, it would
     otherwise climb until the card could not keep up: at the 60 FPS cap that is always, so AUTO ran an Intel chip
     flat out at the Retina screen's 2x, hot and loud, for a picture hardly sharper. It still comes down from 1x
     when frames run long. NATIVE in the menu is there for whoever wants the pixels.) */
  const A=_autoRes, want=GFX.fps>0 ? 1000/GFX.fps : 1000/60, nat=Math.min(devicePixelRatio||1, 2, GFX.tier==="integrated" ? 1 : 2);
  A.since+=0.5;
  if(ms>want*1.22){ if(cpu<ms*0.7){ A.bad++; } else A.bad=0; A.good=0; } else if(ms<want*1.06){ A.good++; A.bad=0; } else { A.bad=0; A.good=0; }
  let to=GFX.auto;
  if(A.bad>=2 && GFX.auto>0.5){ A.ceil=GFX.auto; A.since=0; to=Math.max(0.5, GFX.auto*0.85); }
  else if(A.good>=16 && GFX.auto<nat){ const up=Math.min(nat, GFX.auto*1.07); if(up<A.ceil*0.98 || A.since>45){ to=up; if(up>=A.ceil) A.ceil=9; } A.good=0; }
  if(to!==GFX.auto){ GFX.auto=+to.toFixed(3); A.bad=0; renderer.setPixelRatio(gfxPixelRatio()); renderer.setSize(innerWidth, innerHeight); }
}

/* --- the meter: frames actually drawn, over half a second ---------------- */
const _meter={n:0, t0:performance.now(), fps:0, ms:0, cpu:0, cpuMs:0, c0:0};
function updateSettings(dt){
  const M=_meter, t=performance.now();
  M.n++;
  if(t-M.t0>=500){
    M.fps=M.n*1000/(t-M.t0); M.ms=(t-M.t0)/M.n; M.cpuMs=M.cpu/M.n; M.n=0; M.cpu=0; M.t0=t;
    _autoResStep(M.ms, M.cpuMs);
    const I=renderer.info.render;
    const line=M.fps.toFixed(0)+" FPS · "+M.ms.toFixed(1)+" ms (script "+M.cpuMs.toFixed(1)+")";
    if(GFX.meter) _fpsEl.textContent=line+" · "+I.calls+" draws";
    if(GFXMENU.open){
      const pr=gfxPixelRatio();
      _gfxEl.querySelector(".now").textContent=line+" · "+Math.round(innerWidth*pr)+"×"+Math.round(innerHeight*pr)+" · "+I.calls+" draw calls";
    }
  }
}
