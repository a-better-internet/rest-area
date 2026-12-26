"use strict";
/* REST AREA · 19-loop.js
   fixed-timestep loop, cameras, day/night, wind, the REST debug handle
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   19 · FIXED-TIMESTEP LOOP
   ---------------------------------------------------------------------- */
/* Every texture in the world gets the card's anisotropic filtering, not only
   the shared set 03 makes: boards, paving, siding and decks that each file
   draws for itself smear into streaks at a grazing angle without it. Once,
   now that everything is built. Not normal maps: the lake's ripples (14n)
   tile hundreds of times across it, and they should fade to a calm, even
   sheen toward the far shore, not stay sharp all the way out. */
{ const seen=new Set();
  scene.traverse(o=>{ if(!o.material) return;
    for(const m of (Array.isArray(o.material) ? o.material : [o.material]))
      for(const k of ["map", "roughnessMap", "bumpMap", "emissiveMap", "alphaMap"]){
        const t=m[k]; if(!t || !t.isTexture || seen.has(t)) continue; seen.add(t);
        if(t.soft) continue;                                        // (a texture that asks to go soft with distance: a field's rows, 08b)
        if(t.anisotropy<MAXANISO){ t.anisotropy=MAXANISO; t.needsUpdate=true; } } }); }

/* THE WARM-UP. The first time three draws with a material it compiles a shader program for it, and the first time it
   draws a mesh or a texture it sends it to the card. On a Mac each program is a stall of its own (Chrome turns it into
   Metal), and done in the middle of play, in front of you, that is the freeze: the first look into a room, the first
   of the dead, a crowd coming into view. So it is done here, once, while the sign is still up: every material in the
   scene compiled against the lights it will be drawn with (hidden things too: renderer.compile walks everything), and
   with `draw` one draw of everything shown, in the frustum or not, into a small target the shaders cannot tell from
   the screen (the same output encoding), which sends the meshes and textures and builds the shadow map's own
   programs. 21 calls it again when zombie mode is first built, for the dead and the guns. */
function gfxWarm(sc, cam, draw){
  const t0=Date.now();
  try{ renderer.compile(sc, cam); }catch(e){ console.warn("warm-up: compile", e); }
  if(draw){
    const off=[], was=renderer.getRenderTarget(), rt=new T.WebGLRenderTarget(64, 64);
    rt.texture.encoding=renderer.outputEncoding;
    // (and what starts hidden but is shown in play without a new program, userData.warmShow: a far vehicle's coarse
    //  shell, whose shadow is drawn with its own depth material, 04b's VEH_FAR_DEPTH, which nothing else compiles)
    const shown=[];
    sc.traverse(o=>{ if(o.frustumCulled){ o.frustumCulled=false; off.push(o); } if(o.userData.warmShow && !o.visible){ o.visible=true; shown.push(o); } });
    renderer.shadowMap.needsUpdate=true; for(const l of [key, keyNear]) if(l.castShadow) l.shadow.needsUpdate=true;
    try{ renderer.setRenderTarget(rt); renderer.render(sc, cam); }
    catch(e){ console.warn("warm-up: draw", e); }
    finally{ renderer.setRenderTarget(was); for(const o of off) o.frustumCulled=true; for(const o of shown) o.visible=false; rt.dispose(); }
  }
  return Date.now()-t0;
}
gridAreas();                                               // (16b: the areas' circuits, before the night pools are keyed by them)
buildLampPools();
buildWires();
GFX.warmMs=gfxWarm(scene, camera, true);

const bootEl=document.getElementById("boot");
function begin(){
  if(started) return;
  started=true; bootEl.classList.add("hidden");
  if(typeof AUDIO!=="undefined") AUDIO.start();
  setTimeout(()=>toast("Y FOR OCTOBER  ·  N FOR NIGHTFALL","#cfe0d4"), 2400);
}
bootEl.addEventListener("click", begin);
addEventListener("keydown",e=>{ if(!started && !e.defaultPrevented && (e.code==="Space"||e.code==="Enter")) begin(); });

/* --- the wind ------------------------------------------------------------
   Three slow beats multiplied together: mostly a breeze, and every couple of
   minutes a gust comes through the woods for half a minute and the crowns
   all lean the same way at once. */
const Wind={gust:0, hold:false};
function updateWind(t, dt){
  if(Wind.hold) return;
  const a=Math.sin(t*0.055+1.7)*0.5+0.5, b=Math.sin(t*0.021+4.2)*0.5+0.5, c=Math.sin(t*0.013)*0.5+0.5;
  const raw=Math.max(0,(a*b*c-0.12)/0.88);
  Wind.gust += (Math.pow(raw,0.8)-Wind.gust)*Math.min(1, dt*0.55);
}

let acc=0, last=performance.now()/1000, _lastDraw=0, _keyTurn=0;
let _wasChase=false, _handT=0, _driveFov=0; const _handFrom=new T.Vector3();
const _sunDir=new T.Vector3(), _shX=new T.Vector3(), _shY=new T.Vector3();
function frame(){
  requestAnimationFrame(frame);
  /* THE CAP. A 120 Hz screen asks for a frame every 8 ms; with a cap of 60
     every other request is let go before anything is simulated or drawn.
     A little slack so a 60 Hz screen's jitter never drops a frame it meant
     to draw. */
  { const tms=performance.now();
    if(GFX.fps>0 && tms-_lastDraw < 1000/GFX.fps-1.6) return;
    _lastDraw=tms; _meter.c0=tms; }
  const now=performance.now()/1000;
  let delta=now-last; last=now;
  if(delta>0.1) delta=0.1;

  if(started){
    acc+=delta*(typeof ZOMBIE!=="undefined" && ZOMBIE.on ? ZOMBIE.ts : 1); const STEP=1/60; let guard=0;   // (a hit's moment of stillness, 21)
    while(acc>=STEP && guard++<6){
      if(droneMode){ dronePrev.copy(dronePos); droneUpdate(STEP); }
      else{
        if(driving) driving.veh.savePrev();
        fixedUpdate(STEP);
      }
      acc-=STEP;
    }
    stepAlpha=clamp(acc/STEP, 0, 1);
    updateDoors(delta);
  }
  updateWind(now, delta);
  WIND_U.uTime.value=now;
  WIND_U.uGust.value=0.25+Wind.gust*0.9;

  /* ---- camera ---- */
  if(droneMode || driving || (typeof BOAT!=="undefined" && BOAT.on)) _wasChase=true;
  if(droneMode){
    droneShown.lerpVectors(dronePrev, dronePos, stepAlpha);
    drone.position.copy(droneShown);
    drone.rotation.set(droneTiltX, droneYaw, droneTiltZ);
    for(const r of drone.userData.rotors) r.rotation.y += delta*55;
    const sp2=Math.min(1, Math.hypot(droneVel.x,droneVel.z)/26);
    const horiz=(3.6+sp2*2.9)*Math.cos(dronePitch), camY=0.7+(3.2+sp2*1.4)*Math.sin(dronePitch);
    _dtmp.set(droneShown.x-Math.sin(droneYaw)*horiz, droneShown.y+camY,
              droneShown.z-Math.cos(droneYaw)*horiz);
    camera.position.lerp(_dtmp, 1-Math.exp(-11*delta));
    if(droneLook.lengthSq()===0) droneLook.copy(droneShown);
    droneLook.lerp(droneShown, 1-Math.exp(-16*delta));
    camera.up.set(0,1,0);
    if(typeof ZOMBIE!=="undefined" && ZOMBIE.on){
      // (armed, it sits low in the view: the camera looks on past it and a little over it, so the crosshair in the middle is clear of it)
      _dtmp.set(droneLook.x-camera.position.x, droneLook.y+0.25-camera.position.y, droneLook.z-camera.position.z).normalize();
      camera.lookAt(droneLook.x+_dtmp.x*8, droneLook.y+0.25+_dtmp.y*8+2.6, droneLook.z+_dtmp.z*8);
    }else camera.lookAt(droneLook.x, droneLook.y+0.25, droneLook.z);
  }else if(typeof BOAT!=="undefined" && BOAT.on){
    boatCamera(delta);
  }else if(driving){
    showCar(driving);
    const cp=driving.g.position;
    const a2=carYaw(driving.g.quaternion)+Math.PI+carCamYaw;
    const sp3=Math.min(1, Math.abs(driving.veh.speed)/28);
    const horiz=(7.6+sp3*3.0)*Math.cos(carCamPitch);
    _carTmp.set(cp.x+Math.sin(a2)*horiz,
                cp.y+2.20+(3.4+sp3*1.3)*Math.sin(carCamPitch),
                cp.z+Math.cos(a2)*horiz);
    const gy=surfaceY(_carTmp.x, _carTmp.z, _carTmp.y)+0.9;
    if(_carTmp.y<gy) _carTmp.y=gy;
    camera.position.lerp(_carTmp, 1-Math.exp(-10*delta));
    if(_carLook.lengthSq()===0) _carLook.copy(cp);
    _carLook.lerp(cp, 1-Math.exp(-15*delta));
    camera.up.set(0,1,0);
    camera.lookAt(_carLook.x, _carLook.y+0.85, _carLook.z);
    // and the view opens a little as the speed builds, which is most of what seventy feels like from behind a car
    _driveFov+=(sp3*sp3*8-_driveFov)*Math.min(1, delta*2.5);
    camera.fov=fov+_driveFov; camera.updateProjectionMatrix();
  }else{
    // just out of a car, off the boat or down from the drone: the camera comes down from the chase view to your eyes over
    // half a second, instead of jumping there (a jump from four metres up reads as having shrunk). Your eyes are where
    // they always are, EYE over what you stand on; only the camera's way there is eased
    if(_wasChase){ _handT=0.5; _handFrom.copy(camera.position); }
    _wasChase=false;
    droneLook.set(0,0,0);
    _carLook.set(0,0,0);
    if(typeof _boatLook!=="undefined") _boatLook.set(0,0,0);
    // where you are drawn: between where the last physics step began and where it ended, by how far into the next one this
    // frame falls, so a 60 Hz step under a frame that is not quite 60 Hz never shows as a stutter (a seat, a ladder, a warp:
    // where you are)
    const ia=(player.ox===undefined || seated || player.ladder || Math.hypot(player.pos.x-player.ox, player.pos.z-player.oz)>1) ? 1 : stepAlpha;
    PREND.x=lerp(player.ox, player.pos.x, ia); PREND.z=lerp(player.oz, player.pos.z, ia); PREND.y=ia>=1 ? player.feetY : lerp(player.oy, player.feetY, ia);
    const eyeY=PREND.y+EYE+player.bob-player.sit*sitDrop;
    // (behind you, over your shoulder, 17b's YOU: K. Eased there, as to your eyes, from a chase view)
    if(typeof YOU!=="undefined" && YOU.camOn()){
      YOU.place(camera, eyeY, delta);
      if(_handT>0){ _handT=Math.max(0, _handT-delta); const k=smoothstep(0, 1, 1-_handT/0.5); camera.position.lerpVectors(_handFrom, camera.position, k); }
    }else{
    camera.position.set(PREND.x, eyeY, PREND.z);
    if(_handT>0){ _handT=Math.max(0, _handT-delta); const k=smoothstep(0, 1, 1-_handT/0.5); camera.position.lerpVectors(_handFrom, camera.position, k); }
    const cp=Math.cos(player.pitch);
    camera.lookAt(PREND.x - Math.sin(player.yaw)*cp,
                  eyeY + Math.sin(player.pitch),
                  PREND.z - Math.cos(player.yaw)*cp);
    }
    // a disc in the air (18i): the view goes after it, and comes back
    if(typeof DGOLF!=="undefined" && DGOLF.cam.k>0) DGOLF.applyCam(delta);
    // behind a kart or a bumper boat (18z8)
    if(typeof FUN!=="undefined" && FUN.cam) FUN.applyCam(delta);
    else if(typeof FUN!=="undefined") FUN._camInit=false;
    // shoving a vending machine shakes you as much as it
    if(VEND.shake>0){ const k=VEND.shake*VEND.shake;
      camera.position.x+=(Math.random()-0.5)*0.05*k; camera.position.y+=(Math.random()-0.5)*0.03*k; camera.position.z+=(Math.random()-0.5)*0.05*k; }
  }

  if(!driving && _driveFov!==0){ _driveFov=0; applyFov(); }      // (out of the car: the view as it was)

  /* ---- the flashlight follows the eye ---- */
  {
    torchLvl += ((torchOn?1:0)-torchLvl)*Math.min(1, delta*9);
    const lit=torchLvl>0.003;
    if(!lit){ torch.intensity=0; torchSpill.intensity=0; }                // (never hidden: see 03's torch)
    else {
      // (from your chest when the view is behind you, 17b: from the camera it would throw your own shadow ahead of you)
      const tp=typeof YOU!=="undefined" && YOU.shown && YOU.camOn();
      if(tp) YOU.torchAt(torch.position); else torch.position.copy(camera.position);
      camera.getWorldDirection(_torchDir);
      torchSpill.position.copy(torch.position).addScaledVector(_torchDir, 0.5);
      torchTarget.position.copy(torch.position).addScaledVector(_torchDir, 12);
      torch.intensity      = 2.45*torchLvl;
      torchSpill.intensity = 0.26*torchLvl;
    }
  }

  /* ---- day / night ---- */
  const dn=DayNight.tick(started?delta:delta*0.25);
  const dark=dn.dark;
  updateWeather(delta, now, dn);
  DayNight.paint();
  skyDome.position.copy(camera.position);
  starPivot.position.copy(camera.position);
  const ang=dn.t*Math.PI*2, R=190;
  /* WHERE THE SUN'S MAPS ARE CENTRED. On whatever you are looking at: yourself on foot, and from behind a car or the
     boat the car or the boat, not the camera eight metres back of it. Centred on the camera, the car stood in the
     band where the near map hands over to the wide one, drawn half from each; and the chase camera rises and falls
     with the speed, which slid both maps a fraction of a texel every frame. */
  const _shF=driving ? driving.g.position : (typeof BOAT!=="undefined" && BOAT.on && BOAT.g) ? BOAT.g.position : camera.position;
  const kty=_shF.y*0.3;
  _sunDir.set(Math.cos(ang)*R, Math.max(14, Math.sin(ang)*R+6), 70).normalize();
  /* And they move in whole texels of their own: each map's middle is put on that map's own grid, measured across
     the sun's line (its right and its up), not along the world's x and z, which are at a slant to it. So a
     shadow's edge falls on the same texels from one frame to the next however you move, and does not crawl. */
  _shX.set(_sunDir.z, 0, -_sunDir.x).normalize(); _shY.crossVectors(_sunDir, _shX);
  const snap=(out, texel)=>{ out.set(_shF.x, kty, _shF.z); const a=out.dot(_shX), b=out.dot(_shY);
    return out.addScaledVector(_shX, Math.round(a/texel)*texel-a).addScaledVector(_shY, Math.round(b/texel)*texel-b); };
  /* THE WIDE MAP TAKES TURNS (03's SHADOW_LEVELS.every), but only while nothing in it is moving fast. On a frame
     that is not its turn it is not drawn, and the key is left exactly where it stood when it last was: the map and
     the matrix the shaders read it through stay a pair, so nothing swims. What a stale map cannot do is keep up
     with something quick: a car at seventy is most of a metre on by the next frame, and its shadow, a frame old
     every other frame, flashes back and forth under it. So with you at the wheel, or any traffic at speed within
     the map's reach, it is drawn every frame like the near one. */
  { let quick=!!driving || (typeof BOAT!=="undefined" && BOAT.on) || (typeof FUN!=="undefined" && FUN.cam);
    if(!quick && SHADOW_EVERY>1){ const reach=(ksc.right-ksc.left)/2+16, r2=reach*reach;
      for(let i=0;i<TRAFFIC.length;i++){ const v=TRAFFIC[i]; if(!v.g.visible || v.speed<5) continue;
        const dx=v.g.position.x-_shF.x, dz=v.g.position.z-_shF.z; if(dx*dx+dz*dz<r2){ quick=true; break; } } }
    const turn=_keyFresh || quick || SHADOW_EVERY<=1 || !key.shadow.map || (++_keyTurn)%SHADOW_EVERY===0;
    key.shadow.autoUpdate=false; key.shadow.needsUpdate=turn; _keyFresh=false;
    if(turn){ snap(key.target.position, (ksc.right-ksc.left)/key.shadow.mapSize.x);
      key.position.copy(key.target.position).addScaledVector(_sunDir, KEY_D); } }
  snap(keyNear.target.position, (nsc.right-nsc.left)/keyNear.shadow.mapSize.x);        // (the near cascade, on its own texels)
  keyNear.position.copy(keyNear.target.position).addScaledVector(_sunDir, KEY_D);
  // at night the light is the moon's, as much of it as there is
  key.intensity=dn.sunIntensity-dn.nightAmount*0.30*(1-(0.25+0.75*MOON.bright));
  /* (down in a room under the ground, 06's SURFACE_HIDDEN, the sun's shade is drawn in too: its maps cannot be seen
     from there, and drawing them was the velvet room's three hundred shadow draws a frame. Worked out here, before
     the shade is asked for, not a frame late; the light still casts, so nothing compiles again: 03's keyShadow) */
  const _bv=buriedVolAt(camera.position.x, camera.position.z, camera.position.y);
  SURFACE_HIDDEN=!!_bv && surfaceHiddenAt(camera.position.x, camera.position.z, camera.position.y);
  // (and in any room under the ground that the sun's light has all but left, below: last frame's share of it, so
  //  coming up a stair the shade is back while the light is still under a twentieth of its strength. The velvet room
  //  is too near the stair down from the yard to count as SURFACE_HIDDEN)
  keyShadeWant = dn.sunHeight > 0.04 && !SURFACE_HIDDEN && !(_bv && !_bv.grad && _buriedMix>0.98);   // (16b clears it in heavy cloud; keyShadow, 03)
  key.color.copy(DayNight.P.dayLight)
    .lerp(DayNight.P.setLight, Math.min(1,dn.sunsetAmount*1.2))
    .lerp(DayNight.P.nightLight, dn.nightAmount);
  const discY=placeCelestial(sunDisc, ang, 1, 70/R);
  _sunCel.copy(_celDir);
  const lowW=1-clamp((dn.sunHeight+0.06)/0.45,0,1);
  sunDisc.material.color.copy(SUN_HIGH).lerp(SUN_LOW, lowW);
  const clear=1-WEATHER.cover*0.96, see=clear*(1-WEATHER.fog*0.9);
  sunDisc.material.opacity=clamp((discY+0.10)/0.10,0,1)*(0.15+0.85*see);
  const ss=320+lowW*260; sunDisc.scale.set(ss,ss,1);
  // the moon: behind the sun by its phase, lit on the side toward it
  MOON.phase=MOON.phaseAt(DayNight.state.day+dn.t);
  MOON.frac=(1-Math.cos(MOON.phase*Math.PI*2))/2;
  const moonY=placeCelestial(moonDisc, ang-MOON.phase*Math.PI*2, 1, 70/R);
  _camX.setFromMatrixColumn(camera.matrixWorld,0); _camY.setFromMatrixColumn(camera.matrixWorld,1);
  _sunCel.addScaledVector(_celDir, -_sunCel.dot(_celDir));
  if(MOON.draw(MOON.frac, Math.atan2(_sunCel.dot(_camY), _sunCel.dot(_camX)))) moonDisc.material.map.needsUpdate=true;
  MOON.up=smoothstep(-0.03,0.05,moonY);
  MOON.bright=MOON.frac*MOON.up*clear;
  moonDisc.material.opacity=MOON.up*(0.22+0.78*dn.nightAmount)*Math.min(1,0.15+MOON.frac*3)*Math.pow(see,1.5);
  starPivot.visible=dn.nightAmount>0.01 && see>0.02;
  starSky.rotation.y=DayNight.state.hour*(Math.PI/12);
  const starSee=Math.pow(see,1.6)*(1-0.30*MOON.bright);
  for(const L of STAR_LAYERS)
    L.p.material.opacity=dn.nightAmount*L.base*(0.88+0.12*Math.sin(now*L.sp+L.ph))*starSee;
  if(MILKY) MILKY.material.opacity=Math.pow(dn.nightAmount,2.2)*Math.pow(see,2)*(1-0.7*MOON.bright)*0.75;
  hemi.intensity=dn.hemiIntensity;
  hemi.color.copy(DayNight.P.dayHemi).lerp(DayNight.P.nightHemi, dn.nightAmount);
  hemi.groundColor.copy(DayNight.P.dayGround).lerp(DayNight.P.nightGround, dn.nightAmount);
  amb.intensity=0.13+dn.nightAmount*0.06;
  // indoors the sky still lights the room through the glass, but less of it
  const inside=indoorsAt(camera.position.x, camera.position.z, camera.position.y);
  _indoorMix += ((inside?1:0)-_indoorMix)*Math.min(1, delta*3);
  if(_indoorMix>0.002){
    hemi.intensity *= 1-_indoorMix*0.35;
    hemi.groundColor.lerp(_INDOOR_BOUNCE, _indoorMix*0.8);   // indoors the light comes up off a pale floor, not the grass
    key.intensity  *= 1-_indoorMix*0.25;
    amb.intensity  += _indoorMix*0.10;
  }
  // haze: by day the horizon's own colour, at night darker than the sky
  scene.fog.color.copy(skyImg.hz).lerp(NIGHT_HAZE, dn.nightAmount*0.72);
  // (from sixty metres, not a hundred and fifty: the middle distance is where a view gets its depth, and with clear
  //  air out to a hundred and fifty metres everything this side of the hills was equally sharp)
  scene.fog.near=60+dn.nightAmount*90;
  scene.fog.far =1150+dn.nightAmount*400;
  scene.background=skyImg.hz;
  applyWeather(delta, now, dn, dark);
  if(typeof FW!=="undefined") FW.light(_bv);                              // (round 67: a firework's flash on the sky and the water; never underground)
  // (the dome's colour level with the eye: half way down 05's gradient, between its 0.42 and 0.58 stops; in fog the
  //  fog's own, and at night darkened as the haze is. 03's SKY_EDGE: the world's edge goes into it)
  _skyEdgeC.copy(skyImg.mid).lerp(skyImg.low, 0.17).lerp(NIGHT_HAZE, dn.nightAmount*0.72).lerp(scene.fog.color, clamp(WEATHER.fog*1.2, 0, 1));
  SKY_EDGE.x=_skyEdgeC.r; SKY_EDGE.y=_skyEdgeC.g; SKY_EDGE.z=_skyEdgeC.b;
  WIRE_U.value=2*Math.tan(camera.fov*Math.PI/360)/Math.max(1, renderer.domElement.height);      // (a pixel's width a metre out: 01's WIRES)
  keyShadow(keyShadeWant);
  // (the blue of distance is a clear day's: weather fog and the night have their own colour, 03)
  HAZE_U.w=(1-WEATHER.fog)*(1-WEATHER.cover*0.6)*(1-dn.nightAmount);
  /* UNDERGROUND HAS NO CLOCK. Anywhere addBuried() marks (12b's cellar and
     the arcade past it, and anything dug later) is lit the same at noon as
     at midnight: the sky's light is swapped for a fixed dim fill, the sun
     and the lightning are gone, every emissive is held at its night level,
     and the pool lights take only the lamps that are down there (16). */
  // (a volume given a share, addBuried's last argument, holds the fill at that fraction of it: 12d's
  // sub-basement is all but dark between its bulbs)
  _buriedMix += (buriedShare(_bv, camera.position.y)-_buriedMix)*Math.min(1, delta*(_bv && _bv.grad ? 6 : 2.5));
  _buriedDim += (((_bv && _bv.amb) || 1)-_buriedDim)*Math.min(1, delta*1.2);
  // (and one given a colour, its eighth, has its fill that colour: 12e's boiler hall is red)
  _buriedTint += ((_bv && _bv.tint ? 1 : 0)-_buriedTint)*Math.min(1, delta*1.2);
  if(_bv && _bv.tint){ _tintSky.copy(_bv.tint); _tintGnd.copy(_bv.tint).multiplyScalar(0.4); }
  const under=_buriedMix>0.002 ? _buriedMix : 0;
  if(under){
    hemi.intensity=lerp(hemi.intensity, UNDER_LIGHT.hemi*_buriedDim, under);
    hemi.color.lerp(UNDER_LIGHT.sky, under); hemi.groundColor.lerp(UNDER_LIGHT.ground, under);
    key.intensity*=1-under; amb.intensity=lerp(amb.intensity, UNDER_LIGHT.amb*_buriedDim, under);
    if(_buriedTint>0.002){ hemi.color.lerp(_tintSky, _buriedTint*under); hemi.groundColor.lerp(_tintGnd, _buriedTint*under); }
  }
  const darkL=dark+(1-dark)*under;
  // a short draw distance brings the haze in to meet it
  { const D=DRAW_LEVELS[GFX.draw];
    if(scene.fog.far>D.fog){ scene.fog.far=D.fog; scene.fog.near=Math.min(scene.fog.near, D.fog*0.25); } }
  // zombie mode's gloom (21): the fog in close and grey-green, the light flat and dim; never underground
  GLOOM_U.x=0;                                             // (03's gloom is zombie mode's alone: off unless atmos sets it)
  if(typeof ZOMBIE!=="undefined" && ZOMBIE.on) ZOMBIE.atmos(delta, dn, under);

  /* ---- artificial light: emissives ramp, real lights follow the player -- */
  for(const g of GLOW){
    const pw=g.circ ? GRID[g.circ] : 1;          // on the rest area's supply: off in a power cut
    if(g.basic){
      let a=(g.always?1:(g.day?(1-darkL):darkL))*(g.max===undefined?1:g.max)*pw;
      if(g.blink){
        const u=(now/g.blink)%1, d2=g.duty===undefined?0.16:g.duty;
        a *= u<d2 ? Math.sin(Math.PI*(u/d2)) : 0;
      }
      g.m.opacity=a;
      continue;
    }
    const k=g.kind==="indoor" ? 1.25+darkL*0.6
          : g.kind==="always" ? 2.0
          : 0.10+darkL*3.0;
    if(g.base) g.m.emissive.copy(g.base);
    // NOTHING CLIPS TO WHITE: the intensity goes through a soft knee
    const want=g.baseInt*k*pw;
    const pk=Math.max(g.base?g.base.r:1, g.base?g.base.g:1, g.base?g.base.b:1)*want;
    const cap=pk<=0.55 ? pk : 0.55+0.37*(1-Math.exp(-(pk-0.55)/0.42));
    g.m.emissiveIntensity = pk>1e-5 ? want*(cap/pk) : want;
  }
  for(const n of NEON) n.material.color.setScalar(0.42+0.58*dark*GRID.site);
  for(const h of EMERG_HALO) h.material.opacity=GRID.emerg*0.8;
  EMERG_LENS.color.setScalar(0.16+0.84*GRID.emerg);
  tickFlicker(delta);
  updateLights(darkL, camera.position);
  updateLampPools(dark, camera.position);
  FOREST.update(camera.position);
  updateCrops(camera.position);
  if(typeof updateWear==="function") updateWear();
  if(typeof updateDeep==="function") updateDeep(camera.position);
  cullBaked(camera.position, delta);

  // clouds drift downwind and are tinted by whatever the sky is doing
  for(let i=0;i<CLOUDS.length;i++){
    const c=CLOUDS[i];
    c.ox += c.sp*delta;
    if(c.ox>2100) c.ox=-2100;
    c.s.position.set(camera.position.x+c.ox, c.s.position.y, camera.position.z+c.oz);
    const far=clamp((Math.abs(c.oz)-380)/1700, 0, 1);
    c.s.material.opacity = (0.22+0.74*(1-dn.nightAmount))*(0.80+0.20*Math.sin(i*1.7))*(1-far*0.30)*(1-WEATHER.cover*0.45)*(1-WEATHER.fog*0.8);
    c.s.material.color.copy(skyImg.mid).lerp(WHITE_C, (0.74-dn.nightAmount*0.62)*(1-WEATHER.cover*0.7))
       .lerp(scene.fog.color, far*0.46*(1-dn.nightAmount*0.7));
  }
  for(let i=0;i<ALTO.length;i++){
    const c=ALTO[i];
    c.ox += c.sp*delta; if(c.ox>2200) c.ox=-2200;
    c.s.position.set(camera.position.x+c.ox, c.s.position.y, camera.position.z+c.oz);
    c.s.material.opacity = 0.40*(1-dn.nightAmount*0.88)*(0.62+0.38*Math.sin(i*1.9))*Math.max(0,1-WEATHER.cover*1.4);
    c.s.material.color.copy(skyImg.mid).lerp(WHITE_C, 0.80-dn.nightAmount*0.6);
  }
  for(let i=0;i<CIRRUS.length;i++){
    const c=CIRRUS[i];
    c.ox += c.sp*delta; if(c.ox>2200) c.ox=-2200;
    c.s.position.set(camera.position.x+c.ox, c.s.position.y, camera.position.z+c.oz);
    c.s.material.opacity = 0.26*(1-dn.nightAmount*0.85)*(0.6+0.4*Math.sin(i*2.3))*Math.max(0,1-WEATHER.cover*1.6);
    c.s.material.color.copy(skyImg.low).lerp(WHITE_C, 0.74-dn.nightAmount*0.6);
  }
  if(!(typeof ZOMBIE!=="undefined" && ZOMBIE.on)) updateTraffic(delta, dark);       // (in zombie mode the road is empty, 21)
  WHEEL_POOL.update(camera.position);
  updateParkedLOD(camera.position);
  // paint, glass and chrome see the sky: it goes out with the light; so
  // does the painted inside of the wood at the zone's edge, which is unlit
  { const day=1-dark, k=0.05+0.95*day*Math.sqrt(day);
    for(const e of ENV_OUT_MATS) e.m.envMapIntensity=e.k*k;
    if(FOREST.canopy && FOREST.canopy.curtainLight) FOREST.canopy.curtainLight(0.035+0.715*Math.pow(day,1.4)); }   // the inside of a wood is never lit as the open is
  for(const b of BIRDS){
    b.a += b.sp*delta;
    b.s.position.set(camera.position.x+b.cx+Math.cos(b.a)*b.r, b.y+Math.sin(b.a*2.3)*3.0,
                     camera.position.z+b.cz+Math.sin(b.a)*b.r);
    b.s.material.opacity = 0.75*(1-dn.nightAmount);
    b.s.visible = dn.nightAmount<0.85;
  }
  // the turkey vulture: on a thermal for a couple of minutes, then gone
  if(VULTURE){
    const V=VULTURE, day=1-dn.nightAmount;
    V.t-=delta;
    if(V.t<=0){
      V.on=!V.on;
      if(V.on){
        V.t=70+Math.random()*90; V.r=80+Math.random()*70; V.y=110+Math.random()*70;
        V.sp=(0.055+Math.random()*0.045)*(Math.random()<0.5?-1:1);
        V.a=Math.random()*6.28;
        V.cx=camera.position.x+(Math.random()-0.5)*260;
        V.cz=camera.position.z+(Math.random()-0.5)*260;
        V.drift=Math.random()*6.28;
      } else V.t=90+Math.random()*160;
    }
    const want=(V.on && day>0.35) ? 1 : 0;
    V.fade += (want-V.fade)*Math.min(1, delta*0.45);
    if(V.fade>0.004){
      V.a += V.sp*delta; V.drift += delta*0.11;
      const rr2=V.r*(1+Math.sin(V.drift*0.7)*0.16);
      const vx=V.cx+Math.cos(V.drift*0.3)*40+Math.cos(V.a)*rr2;
      const vz=V.cz+Math.sin(V.drift*0.4)*40+Math.sin(V.a)*rr2;
      const vy=V.y+Math.sin(V.drift*0.5)*18;
      V.s.position.set(vx, vy, vz);
      const view2=Math.atan2(vx-camera.position.x, vz-camera.position.z);
      const head2=V.a+(V.sp>0?Math.PI/2:-Math.PI/2);
      const side=Math.abs(Math.sin(head2-view2));
      const teeter=1+Math.sin(V.drift*2.3)*0.10;
      V.s.scale.set(16*(0.22+0.78*side)*teeter, 16*0.5/(teeter*0.6+0.5), 1);
      V.s.material.opacity=0.80*V.fade*day;
      V.s.visible=true;
    } else V.s.visible=false;
  }
  // moths orbit whichever outdoor fixtures the light pool is driving
  for(let i=0;i<MOTHS.length;i++){
    const m=MOTHS[i], L=LIGHT_POOL[i%LIGHT_POOL.length];
    if(!L || !L.userData.mothy || L.intensity<0.02 || dark<0.25){ m.s.material.opacity=0; continue; }
    m.a += m.sp*delta;
    m.s.position.set(L.position.x + Math.cos(m.a)*m.r,
                     L.position.y - 0.18 + Math.sin(m.a*2.7+m.ph)*0.16,
                     L.position.z + Math.sin(m.a)*m.r);
    m.s.material.opacity = 0.75*Math.min(1,(dark-0.25)*3);
  }
  if(typeof updateGrounds==="function") updateGrounds(delta, now, dark);
  if(typeof updateLife==="function") updateLife(delta, now, dark, dn);
  updateVending(delta);
  if(typeof updateDarts==="function") updateDarts(delta);
  if(typeof updateGames==="function") updateGames(delta);
  if(typeof updateMap==="function") updateMap();
  if(typeof updateEdinboro==="function") updateEdinboro(delta);
  updateScreens(delta, now);
  if(typeof AUDIO!=="undefined") AUDIO.update(delta, dark);
  if(ANIM.length) tickAnim(now);

  if(typeof YOU!=="undefined") YOU.update(delta, now);                               // (your body, where the view shows it, 17b)
  if(typeof ZOMBIE!=="undefined" && ZOMBIE.on) ZOMBIE.frame(delta, now, dark);   // (the dead, the guns, the blood, 21)
  if(driving && (droneMode || view==="plan")) showCar(driving);
  updateCarLights(dark, delta);
  updateHUD();
  drawPlan();
  updateSettings(delta);

  if(view==="plan"){
    const half=70, aspect=innerWidth/innerHeight;
    ortho.left=-half*aspect; ortho.right=half*aspect; ortho.top=half; ortho.bottom=-half;
    ortho.position.set(player.pos.x, 260, player.pos.z+0.01);
    ortho.up.set(0,0,-1); ortho.lookAt(player.pos.x, 0, player.pos.z);
    ortho.updateProjectionMatrix();
    renderer.render(scene, ortho);
  }else{
    renderer.render(scene, camera);
    if(typeof ZOMBIE!=="undefined" && ZOMBIE.on) ZOMBIE.render();                    // (the gun in your hands, over the view, 21)
  }
  _meter.cpu+=performance.now()-_meter.c0;                                        // (this frame's own work, for the meter and AUTO: 18c)
}
let _indoorMix=0, _buriedMix=0, _buriedDim=1, _buriedTint=0;
const _skyEdgeC=new T.Color();
const _tintSky=new T.Color(), _tintGnd=new T.Color();
const UNDER_LIGHT={hemi:0.12, amb:0.09, sky:new T.Color(0xd9d4ca), ground:new T.Color(0x857f74)};
const _sunCel=new T.Vector3(), _camX=new T.Vector3(), _camY=new T.Vector3();
const _INDOOR_BOUNCE=new THREE.Color(0x9c9a94);
requestAnimationFrame(frame);

// a handle for tooling: move the player, step the simulation, set the hour
window.REST={ player:player, doors:DOORS, dayNight:DayNight, keys:keys, renderer:renderer, scene:scene,
              camera:camera, forest:FOREST, terrain:Terrain, traffic:TRAFFIC, cars:CARS,
              go:(x,z,yaw,y,pitch)=>{ player.pos.set(x,0,z); player.vx=0; player.vz=0; if(yaw!==undefined) player.yaw=yaw;
                                 if(pitch!==undefined) player.pitch=pitch;
                                 player.feetY=surfaceY(x,z, y===undefined?0:y); },
              sim:n=>{ for(let i=0;i<n;i++){ fixedUpdate(1/60); updateDoors(1/60); } },
              hour:h=>DayNight.setHour(h), pause:p=>{ DayNight.state.paused=p!==false; },
              start:begin, season:a=>{ const h=DayNight.state.hour; FOREST.setSeason(a); DayNight.setHour(h); }, seats:SEATS, uses:USES,
              cols:COL, colsDyn:COL_DYN, zoneAt:zoneAt, surf:surfaceY, probe:blocked,
              drone:setDrone, droneSet:(x,y,z,yaw,pitch)=>{ dronePos.set(x,y,z); droneVel.set(0,0,0);
                 droneYaw=yaw; if(pitch!==undefined) dronePitch=pitch; dronePrev.copy(dronePos);
                 droneShown.copy(dronePos); droneLook.copy(dronePos);
                 camera.position.set(x-Math.sin(yaw)*4, y+3, z-Math.cos(yaw)*4); },
              enterCar:enterCar, exitCar:exitCar, nearestCar:nearestCar, sit:sitToggle,
              wind:Wind, view:(v)=>{ view=v; }, torch:()=>{ torchOn=!torchOn; },
              stepTraffic:(dt,n)=>{ for(let i=0;i<(n||1);i++) updateTraffic(dt, DayNight.state.dark); } };

addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight; applyFov();
  renderer.setSize(innerWidth,innerHeight);
});
