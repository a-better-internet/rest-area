"use strict";
/* REST AREA · 16-lighting.js
   the pool of twelve real lights that follows the camera
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   16 · NIGHT LIGHTING — twelve point lights moved every frame onto the
   twelve registered lamps nearest the camera; everything else glows.
   ---------------------------------------------------------------------- */
const LIGHT_POOL=[];
/* How many there are is a graphics setting. Every pixel of every lit
   surface pays for every light in the pool, lit or not, so fewer is
   cheaper; changing the number rebuilds the shaders once. */
function setLightCount(n){
  n=Math.max(2, Math.min(32, n|0));
  while(LIGHT_POOL.length<n){
    const L=new T.PointLight(0xffe9c4, 0, 10, 1.4); L.castShadow=false;
    scene.add(L); LIGHT_POOL.push(L);
  }
  while(LIGHT_POOL.length>n){ const L=LIGHT_POOL.pop(); scene.remove(L); if(L.dispose) L.dispose(); }
}
setLightCount(GFX.lights);
const _lampSort=[];
// one tube in the men's room has a bad ballast, as one always does
const FLICKER={v:1, t:0};
function tickFlicker(dt){
  FLICKER.t+=dt;
  const n=Math.sin(FLICKER.t*37.1)*Math.sin(FLICKER.t*11.3)*Math.sin(FLICKER.t*2.7);
  FLICKER.v = n>0.34 ? 0.18+Math.random()*0.25 : (n>0.18 ? 0.72 : 1.0);
}
function updateLights(dark, camPos){
  _lampSort.length=0;
  // underground only the lamps down there count, and they are on as they are
  // at any hour; above ground those lamps are behind rock (19-loop, 06 BURIED)
  // (in a graded stairwell, the lamps below take over a third of the way down: 06's buriedShare)
  const _bq=buriedVolAt(camPos.x, camPos.z, camPos.y), down=!!_bq && buriedShare(_bq, camPos.y)>0.33;
  for(const l of LAMPS){
    if(!!l.under!==down) continue;
    // on a circuit that is off (a power cut) it is not a light at all
    if(l.circ && GRID[l.circ]<0.02) continue;
    if(l.mod && l.mod.v<0.02) continue;
    // (and one inside a turned box, 10b's trailer, only when you are in that)
    if(l.ob && !(obIn(l.ob, camPos.x, camPos.z) && camPos.y<l.y+0.5)) continue;
    // a lamp with a volume is behind a wall unless you are inside that volume
    if(l.vol && !(camPos.x>l.vol[0] && camPos.x<l.vol[1] &&
                  camPos.z>l.vol[2] && camPos.z<l.vol[3] &&
                  camPos.y>l.vol[4] && camPos.y<l.vol[5])) continue;
    const d2=(l.x-camPos.x)*(l.x-camPos.x)+(l.y-camPos.y)*(l.y-camPos.y)+(l.z-camPos.z)*(l.z-camPos.z);
    if(d2 < 52*52) _lampSort.push({l:l, d2:d2*(l.indoor?0.5:1)});
  }
  _lampSort.sort((a,b)=>a.d2-b.d2);
  for(let i=0;i<LIGHT_POOL.length;i++){
    const L=LIGHT_POOL[i], e=_lampSort[i];
    // indoors the tubes are on all day; the lot lights only after dusk
    // and a fire is a fire by day too, if a weak one
    // (a lamp with a mod, a TV that is on, 14o, is as bright as its mod's v says)
    const mult=e ? (e.l.under ? 1 : e.l.indoor ? Math.max(dark,0.80) : e.l.fire ? Math.max(dark,0.30) : dark)*(e.l.circ ? GRID[e.l.circ] : 1)*(e.l.mod ? e.l.mod.v : 1) : 0;
    if(!e || mult<0.02){ L.intensity=0; continue; }
    L.position.set(e.l.x, e.l.y, e.l.z);
    L.color.setHex(e.l.color);
    L.distance=e.l.dist;
    L.decay=e.l.decay||1.5;
    L.intensity=e.l.intensity*mult;
    L.userData.mothy=!!e.l.mothy;
    if(e.l.flicker) L.intensity *= FLICKER.v;
  }
}

/* ----------------------------------------------------------------------
   NIGHT POOLS (round 67). The pool above lights only the nearest few lamps, and a lamp on a pole nine metres up
   barely reaches the ground with its own falloff, so a lit lot or street read as one even dark. Under every outdoor
   lamp that stands over the ground there is now a faint pool of its colour: a disc laid on whatever is under it
   (its rings follow the surface, 06's surfaceY), brightest under the lamp and easing out to nothing, added over what
   is drawn (additive, no depth written, a step past the paint on the polygon-offset ladder, 4 cm up). No light is
   added: the pools are vertex colour on meshes. They are merged by 160 m squares, one mesh to a square and one
   material to a circuit, so a power cut (GRID) puts out the rest area's with its lamps. Their brightness is the
   material's opacity, from `dark`, so by day every one is in 18c's FADED at nothing and not drawn at all; far off they
   fade out (in the vertex, by the eye's distance) before their square is dropped at POOL_FAR, so none pops.
   A lamp is left out with `noPool`, and so is anything indoors, under the ground, a fire, a flicker, one with a mod or
   a volume of its own, and one less than 2.2 m over what is under it (a porch light, a lamp on a post).
   ---------------------------------------------------------------------- */
const LAMP_POOLS={meshes:[], mats:new Map(), K:0.16};
const POOL_FAR=330, POOL_TILE=320;
function buildLampPools(){
  const tiles=new Map(), done=[];
  for(const l of LAMPS){
    if(l.under || l.indoor || l.fire || l.mod || l.vol || l.ob || l.flicker || l.noPool || l.y===undefined) continue;
    if(indoorsAt(l.x, l.z, l.y) || buriedAt(l.x, l.z, l.y)) continue;
    const gy=surfaceY(l.x, l.z, l.y-0.3), h=l.y-gy;
    if(!(h>2.2 && h<18)) continue;
    // (two heads on one pole make one pool)
    if(done.some(q=>Math.abs(q[0]-l.x)<1.6 && Math.abs(q[1]-l.z)<1.6)) continue;
    done.push([l.x, l.z]);
    const R=clamp(h*1.2, 4, Math.min(15, (l.dist||12)*1.1)), c=new T.Color(l.color||0xffe9c4);
    const str=Math.sqrt(clamp(l.intensity||1, 0.4, 2.2));
    const ky=Math.floor(l.x/POOL_TILE)+":"+Math.floor(l.z/POOL_TILE)+":"+(l.circ||"");
    let t=tiles.get(ky); if(!t) tiles.set(ky, t={P:[], C:[], I:[], circ:l.circ||"", x0:1e9, x1:-1e9, z0:1e9, z1:-1e9});
    const NR=6, NS=20, base=t.P.length/3;
    for(let i=0;i<=NR;i++){ const r=R*i/NR, f=Math.pow(1-(i/NR)*(i/NR), 2)*str;
      for(let s=0;s<(i ? NS : 1);s++){ const a=s/NS*Math.PI*2, x=l.x+Math.sin(a)*r, z=l.z+Math.cos(a)*r;
        const y=surfaceY(x, z, gy+0.9);
        // (none of it inside a building it stands by, nor anywhere far off the lamp's own ground: a wall or a drop)
        const k=(Math.abs(y-gy)>2.5 || indoorsAt(x, z, y+0.5)) ? 0 : f;
        t.P.push(x, y+0.04, z); t.C.push(c.r*k, c.g*k, c.b*k);
        t.x0=Math.min(t.x0, x); t.x1=Math.max(t.x1, x); t.z0=Math.min(t.z0, z); t.z1=Math.max(t.z1, z); } }
    // the middle to the first ring, then ring to ring (wound to face up)
    for(let s=0;s<NS;s++) t.I.push(base, base+1+s, base+1+(s+1)%NS);
    for(let i=1;i<NR;i++){ const a0=base+1+(i-1)*NS, b0=base+1+i*NS;
      for(let s=0;s<NS;s++){ const s1=(s+1)%NS; t.I.push(a0+s, b0+s, a0+s1, a0+s1, b0+s, b0+s1); } }
  }
  const matFor=(circ)=>{ let m=LAMP_POOLS.mats.get(circ); if(m) return m;
    m=new T.MeshBasicMaterial({vertexColors:true, transparent:true, opacity:0, blending:T.AdditiveBlending, depthWrite:false, fog:false,
      polygonOffset:true, polygonOffsetFactor:-5, polygonOffsetUnits:-10});
    // (faded out by the eye's distance, so a square is dropped only once there is nothing of it left)
    // (and taken down by the fog as the ground under it is, per vertex: the scene's linear fog from its near to its far,
    //  and zombie mode's gloom, 03's GLOOM_U, as its exponential. Without it a pool glowed through a fog bank)
    m.onBeforeCompile=(sh)=>{ sh.uniforms.uPoolFog=POOL_FOG;
      sh.vertexShader=sh.vertexShader.replace("#include <common>", "#include <common>\nuniform vec4 uPoolFog;").replace("#include <color_vertex>",
      "#include <color_vertex>\n  { float pd=length( ( modelViewMatrix * vec4( position, 1.0 ) ).xyz );\n"+
      "    vColor *= ( 1.0 - smoothstep( 0.55*uPoolFog.w, 0.95*uPoolFog.w, pd ) ) * ( 1.0 - smoothstep( uPoolFog.x, uPoolFog.y, pd ) )\n"+
      "      * mix( 1.0, exp( -pd/max( uGloomW, 1.0 )*1.4 ), uPoolFog.z ); }").replace("uniform vec4 uPoolFog;", "uniform vec4 uPoolFog;\nuniform float uGloomW;");
      sh.uniforms.uGloomW=POOL_GW; };
    m.customProgramCacheKey=()=>"lamp-pool";
    LAMP_POOLS.mats.set(circ, m); return m; };
  for(const t of tiles.values()){
    const g=new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(t.P, 3)); g.setAttribute("color", new T.Float32BufferAttribute(t.C, 3));
    g.setIndex(t.I); g.computeBoundingSphere();
    const m=new T.Mesh(g, matFor(t.circ)); m.name="lamp-pools"; m.matrixAutoUpdate=false; m.renderOrder=2;
    m.userData.pool={cx:(t.x0+t.x1)/2, cz:(t.z0+t.z1)/2, r:Math.hypot(t.x1-t.x0, t.z1-t.z0)/2, circ:t.circ};
    scene.add(m); LAMP_POOLS.meshes.push(m); }
}
const POOL_FOG={value:new T.Vector4(60, 1500, 0, POOL_FAR)}, POOL_GW={value:200};
function updateLampPools(dark, cam){
  // (the fog's reach, the gloom's, and how far a pool is drawn: no further than the draw distance's detail, 03)
  const far=Math.min(POOL_FAR, DRAW_LEVELS[GFX.draw].detail);
  POOL_FOG.value.set(scene.fog.near, Math.max(scene.fog.near+1, scene.fog.far), GLOOM_U.x, far); POOL_GW.value=GLOOM_U.w;
  const k=LAMP_POOLS.K*Math.pow(clamp((dark-0.25)/0.7, 0, 1), 1.5);
  const hid=SURFACE_HIDDEN || (_buriedMix>0.98);
  for(const [circ, m] of LAMP_POOLS.mats) m.opacity=hid ? 0 : k*(circ ? GRID[circ] : 1);
  if(k<0.004) return;
  for(const m of LAMP_POOLS.meshes){ const u=m.userData.pool, near=Math.hypot(u.cx-cam.x, u.cz-cam.z)-u.r<far;
    if(near!==m.visible) m.visible=near; }
}
