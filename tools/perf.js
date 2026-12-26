/* REST AREA · tools/perf.js
   What a frame costs, place by place: the draws in the view and in the sun's shadow passes, the triangles in the
   view, and the script's time a frame (the update and three's own work to draw, with the card's draws themselves
   made no-ops, so a software card's slowness is out of it). Run it before and after a change that adds or moves a
   lot of things, and compare; the numbers are this machine's, so only compare them with each other.
     NODE_PATH=/opt/node22/lib/node_modules node tools/perf.js
   SPOTS="THE CAR LOT|LAKE STREET" picks warp places (18l) by name; GFX='{"shadows":1,"draw":1,...}' the settings
   (the default is what a first run on a chip built into the processor gets). It fails on a page error.
   By default it measures both lists (round 67's budget holds both): the first eight (BASE, SET=base, to compare
   with the rounds before) and the places added since round 59 (EXTRA, SET=extra, the ones that went over).
   HOUR=22 measures at that hour (13 by default); PRESET=low is the menu's LOW (no shadows, the short draw distance,
   six lights, SURFACE DETAIL off) at resolution 1, as GFX would be; WEATHER=storm (or any 16b kind) holds that weather at
   its full strength from the start, its strokes held off so every run counts the same frames (round 67); PRESET=high is HIGH (SURFACE DETAIL FINE) at 1. TOP=40 also lists, for each place, the 40
   objects with the most draws in the view (by name, its parents' names and its material's type). */
const path=require("path"), { chromium }=require("playwright"); const ROOT=path.resolve(__dirname, "..");
const BASE="THE CAR LOT|LAKE STREET|HOLLOW ROAD CORPORATE PARK|FRENCH CREEK PINES|HOLLOW RIDGE TRAILHEAD|THE ARCADE|I-79 CROSSOVER|EDINBORO BEER";
const EXTRA="LAKESHORE FUN PARK|THE COSMIC OWL, INSIDE|MAPLE COVE CABINS|THE VELVET ROOM|HOLLOW RIDGE OVERLOOK|ELK CREEK SUITES|THE LAKESIDE DIVE|THE AINSWORTH FREE LIBRARY|THE SUB-BASEMENT|THE SHELTER|LOON POINT";
const SET=process.env.SET||"all";
const SPOTS=(process.env.SPOTS||(SET==="extra" ? EXTRA : SET==="base" ? BASE : BASE+"|"+EXTRA)).split("|");
const PRESETS={low:'{"res":1,"fps":60,"shadows":0,"draw":0,"lights":6,"aa":false,"fx":0}',
               high:'{"res":1,"fps":60,"shadows":3,"draw":2,"lights":12,"aa":false,"fx":2}'};
const GFXS=process.env.GFX||PRESETS[process.env.PRESET]||'{"res":1,"fps":60,"shadows":1,"draw":1,"lights":8,"aa":false,"fx":1}';
const HOUR=process.env.HOUR!==undefined ? +process.env.HOUR : 13, TOP=+(process.env.TOP||0);
console.log("spots: "+SET+" · hour "+HOUR+" · gfx "+GFXS+(process.env.WEATHER ? " · weather "+process.env.WEATHER : ""));
(async()=>{ const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  const p=await b.newPage({viewport:{width:640,height:360}}); const errs=[]; p.on("pageerror", e=>{ errs.push(e.message); });
  p.on("console", m=>{ if(m.type()==="error"||m.type()==="warning") console.log("[console."+m.type()+"]", m.text().slice(0,200)); });
  await p.addInitScript((g)=>{ try{ localStorage.setItem("restarea.gfx", g); }catch(e){} }, GFXS);
  await p.route("**/three.min.js", r=>r.fulfill({path:path.join(ROOT,"tools","three.min.js")})); await p.route(/fonts\./, r=>r.fulfill({status:200, body:""}));
  const t0=Date.now();
  await p.goto("file://"+path.join(ROOT,"index.html"), {timeout:400000}); await p.waitForFunction(()=>window.REST,null,{timeout:400000});
  console.log("built in", ((Date.now()-t0)/1000).toFixed(0)+"s");
  // (the map is finished first, so its slices are out of the numbers; every draw is counted as it goes to the card)
  await p.evaluate((wx)=>{ if(!wx || !WKINDS[wx]) return; WEATHER.set(wx, false); WEATHER.hold=1e9; WEATHER.next=1e9; const K=WKINDS[wx];
    WEATHER.cover=K.cover; WEATHER.rain=K.rain; WEATHER.fog=K.fog; WEATHER.storm=K.storm; WEATHER.strikeT=1e9; WEATHER.wet=K.rain ? 1 : 0; }, process.env.WEATHER||"");
  await p.evaluate((h)=>{ begin(); REST.hour(h); REST.pause(true); let n=0; while(!MAP.ready && n<100000){ MAP.pump(); n++; }
    const gl=renderer.getContext(); window._P={noop:false, main:0, sh:0, tri:0, inSh:false, on:false};
    const wrap=(o, n)=>{ const f=o[n]; if(!f) return; o[n]=function(){ if(_P.noop) return; return f.apply(this, arguments); }; };
    for(const n of ["drawElements","drawArrays","drawElementsInstanced","drawArraysInstanced"]) wrap(gl, n);
    const sm=renderer.shadowMap, sr=sm.render.bind(sm); sm.render=function(){ _P.inSh=true; try{ return sr.apply(null, arguments); } finally{ _P.inSh=false; } };
    const rbd=renderer.renderBufferDirect.bind(renderer);
    renderer.renderBufferDirect=function(cam, sc, geo, mat, obj, grp){ if(_P.on){ if(_P.inSh) _P.sh++; else { _P.main++;
        if(_P.top){ let o=obj, nm=[]; while(o && o!==sc && nm.length<3){ nm.push(o.name||o.type); o=o.parent; } const k=nm.join(" < ")+" · "+mat.type; _P.top.set(k, (_P.top.get(k)||0)+1); } }
      const ic=grp ? grp.count : (geo.index ? geo.index.count : geo.attributes.position.count), c=Math.min(ic, geo.drawRange.count);
      if(!_P.inSh) _P.tri+=c/3*(obj.isInstancedMesh ? obj.count : (geo.isInstancedBufferGeometry ? geo.instanceCount : 1)); }
      return rbd(cam, sc, geo, mat, obj, grp); }; }, HOUR);
  const rows=[];
  for(const name of SPOTS){
    const ok=await p.evaluate(([name, fw])=>{ const i=WARP.places.findIndex(q=>q[0]===name); if(i<0) return false; WARP.go(i); cullBaked(camera.position, 1, true);
      if(fw && typeof FW!=="undefined") FW.debug.show(); return true; }, [name, !!process.env.FW]);      // (FW=1: the town's fireworks show going up, 18z9)
    if(!ok){ console.log("no warp place called", name); continue; }
    await p.waitForTimeout(2000);
    // (a room under the ground eases its light in over a second or two of frames, more than a slow headless card
    //  draws in two seconds: settle it where it would come to, as it does in play)
    await p.evaluate(()=>{ const c=camera.position; _buriedMix=buriedShare(buriedVolAt(c.x, c.z, c.y), c.y); });
    // (and what the loop works out a little at a time is worked out whole, from here: which vehicles' lamps are behind
    //  the hill (04b's WHEEL_POOL, a few a frame in play), what is loose and where (18c's cullLoose, placed again),
    //  what has faded, and which squares of tiles are drawn whole (_bakeSupers, against the frustum just drawn). Round
    //  67: without it a place's night count hung on how many frames the slow card had drawn since the warp, and on
    //  what had been decided at the place measured before it)
    await p.evaluate(()=>{ const c=camera.position; WHEEL_POOL.settle(c); for(const L of LOOSE) _place(L); cullBaked(c, 1, true); });
    // one real frame with both shadow maps drawn, counted (19 takes the wide map's turn from _keyFresh: setting the
    // key's needsUpdate here was overwritten by the loop, so the wide map was drawn or not by its turn, and a place's
    // shadow draws came out at either of two numbers from run to run)
    const cnt=await p.evaluate((top)=>new Promise(res=>{ requestAnimationFrame(()=>{ _P.main=0; _P.sh=0; _P.tri=0; _P.on=true; _keyFresh=true; _P.top=top ? new Map() : null;
      requestAnimationFrame(()=>{ _P.on=false; if(_P.top) _P.list=[..._P.top].sort((a,b)=>b[1]-a[1]).slice(0, top);
        res({draws:_P.main, shadow:_P.sh, Mtri:+(_P.tri/1e6).toFixed(2)}); }); }); }), TOP);
    // then frames called by hand with the draws made no-ops: the median of five rounds, and the update alone
    const cpu=await p.evaluate(()=>{ const px=new Uint8Array(4), gl=renderer.getContext(); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
      _P.noop=true; const raf=window.requestAnimationFrame; window.requestAnimationFrame=()=>0; const fps=GFX.fps; GFX.fps=0;
      for(let i=0;i<10;i++) frame(); const r=[]; for(let k=0;k<5;k++){ const t=performance.now(); for(let i=0;i<12;i++) frame(); r.push((performance.now()-t)/12); }
      const rr=renderer.render; renderer.render=function(){}; const u=[]; for(let k=0;k<3;k++){ const t=performance.now(); for(let i=0;i<12;i++) frame(); u.push((performance.now()-t)/12); } renderer.render=rr;
      GFX.fps=fps; window.requestAnimationFrame=raf; _P.noop=false; r.sort((a,b)=>a-b); u.sort((a,b)=>a-b); return {msFrame:+r[2].toFixed(1), msUpdate:+u[1].toFixed(1)}; });
    const row={place:name, ...cnt, ...cpu}; rows.push(row); console.log(JSON.stringify(row));
    if(TOP) console.log((await p.evaluate(()=>_P.list)).map(([k, n])=>"   "+String(n).padStart(4)+"  "+k).join("\n"));
  }
  const s=(k)=>rows.reduce((a,r)=>a+r[k],0);
  console.log("ALL  draws "+s("draws")+" · shadow draws "+s("shadow")+" · "+s("Mtri").toFixed(2)+"M triangles · "+s("msFrame").toFixed(1)+" ms of frames ("+s("msUpdate").toFixed(1)+" of it the update)");
  if(errs.length){ console.log("PAGE ERRORS", errs.length, errs.slice(0,3).join(" | ")); process.exitCode=1; }
  await b.close(); })();
