/* REST AREA · tools/perf.js
   What a frame costs, place by place: the draws in the view and in the sun's shadow passes, the triangles in the
   view, and the script's time a frame (the update and three's own work to draw, with the card's draws themselves
   made no-ops, so a software card's slowness is out of it). Run it before and after a change that adds or moves a
   lot of things, and compare; the numbers are this machine's, so only compare them with each other.
     NODE_PATH=/opt/node22/lib/node_modules node tools/perf.js
   SPOTS="THE CAR LOT|LAKE STREET" picks warp places (18l) by name; GFX='{"shadows":1,"draw":1,...}' the settings
   (the default is what a first run on a chip built into the processor gets). It fails on a page error. */
const path=require("path"), { chromium }=require("playwright"); const ROOT=path.resolve(__dirname, "..");
const SPOTS=(process.env.SPOTS||"THE CAR LOT|LAKE STREET|HOLLOW ROAD CORPORATE PARK|FRENCH CREEK PINES|HOLLOW RIDGE TRAILHEAD|THE ARCADE|I-79 CROSSOVER|EDINBORO BEER").split("|");
const GFXS=process.env.GFX||'{"res":1,"fps":60,"shadows":1,"draw":1,"lights":8,"aa":false,"fx":true}';
(async()=>{ const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  const p=await b.newPage({viewport:{width:640,height:360}}); const errs=[]; p.on("pageerror", e=>{ errs.push(e.message); });
  p.on("console", m=>{ if(m.type()==="error"||m.type()==="warning") console.log("[console."+m.type()+"]", m.text().slice(0,200)); });
  await p.addInitScript((g)=>{ try{ localStorage.setItem("restarea.gfx", g); }catch(e){} }, GFXS);
  await p.route("**/three.min.js", r=>r.fulfill({path:path.join(ROOT,"tools","three.min.js")})); await p.route(/fonts\./, r=>r.fulfill({status:200, body:""}));
  const t0=Date.now();
  await p.goto("file://"+path.join(ROOT,"index.html"), {timeout:400000}); await p.waitForFunction(()=>window.REST,null,{timeout:400000});
  console.log("built in", ((Date.now()-t0)/1000).toFixed(0)+"s");
  // (the map is finished first, so its slices are out of the numbers; every draw is counted as it goes to the card)
  await p.evaluate(()=>{ begin(); REST.hour(13); REST.pause(true); let n=0; while(!MAP.ready && n<100000){ MAP.pump(); n++; }
    const gl=renderer.getContext(); window._P={noop:false, main:0, sh:0, tri:0, inSh:false, on:false};
    const wrap=(o, n)=>{ const f=o[n]; if(!f) return; o[n]=function(){ if(_P.noop) return; return f.apply(this, arguments); }; };
    for(const n of ["drawElements","drawArrays","drawElementsInstanced","drawArraysInstanced"]) wrap(gl, n);
    const sm=renderer.shadowMap, sr=sm.render.bind(sm); sm.render=function(){ _P.inSh=true; try{ return sr.apply(null, arguments); } finally{ _P.inSh=false; } };
    const rbd=renderer.renderBufferDirect.bind(renderer);
    renderer.renderBufferDirect=function(cam, sc, geo, mat, obj, grp){ if(_P.on){ if(_P.inSh) _P.sh++; else _P.main++;
      const ic=grp ? grp.count : (geo.index ? geo.index.count : geo.attributes.position.count), c=Math.min(ic, geo.drawRange.count);
      if(!_P.inSh) _P.tri+=c/3*(obj.isInstancedMesh ? obj.count : (geo.isInstancedBufferGeometry ? geo.instanceCount : 1)); }
      return rbd(cam, sc, geo, mat, obj, grp); }; });
  const rows=[];
  for(const name of SPOTS){
    const ok=await p.evaluate((name)=>{ const i=WARP.places.findIndex(q=>q[0]===name); if(i<0) return false; WARP.go(i); cullBaked(camera.position, 1, true); return true; }, name);
    if(!ok){ console.log("no warp place called", name); continue; }
    await p.waitForTimeout(2000);
    // one real frame with both shadow maps drawn, counted
    const cnt=await p.evaluate(()=>new Promise(res=>{ requestAnimationFrame(()=>{ _P.main=0; _P.sh=0; _P.tri=0; _P.on=true; key.shadow.needsUpdate=true;
      requestAnimationFrame(()=>{ _P.on=false; res({draws:_P.main, shadow:_P.sh, Mtri:+(_P.tri/1e6).toFixed(2)}); }); }); }));
    // then frames called by hand with the draws made no-ops: the median of five rounds, and the update alone
    const cpu=await p.evaluate(()=>{ const px=new Uint8Array(4), gl=renderer.getContext(); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
      _P.noop=true; const raf=window.requestAnimationFrame; window.requestAnimationFrame=()=>0; const fps=GFX.fps; GFX.fps=0;
      for(let i=0;i<10;i++) frame(); const r=[]; for(let k=0;k<5;k++){ const t=performance.now(); for(let i=0;i<12;i++) frame(); r.push((performance.now()-t)/12); }
      const rr=renderer.render; renderer.render=function(){}; const u=[]; for(let k=0;k<3;k++){ const t=performance.now(); for(let i=0;i<12;i++) frame(); u.push((performance.now()-t)/12); } renderer.render=rr;
      GFX.fps=fps; window.requestAnimationFrame=raf; _P.noop=false; r.sort((a,b)=>a-b); u.sort((a,b)=>a-b); return {msFrame:+r[2].toFixed(1), msUpdate:+u[1].toFixed(1)}; });
    const row={place:name, ...cnt, ...cpu}; rows.push(row); console.log(JSON.stringify(row));
  }
  const s=(k)=>rows.reduce((a,r)=>a+r[k],0);
  console.log("ALL  draws "+s("draws")+" · shadow draws "+s("shadow")+" · "+s("Mtri").toFixed(2)+"M triangles · "+s("msFrame").toFixed(1)+" ms of frames ("+s("msUpdate").toFixed(1)+" of it the update)");
  if(errs.length){ console.log("PAGE ERRORS", errs.length, errs.slice(0,3).join(" | ")); process.exitCode=1; }
  await b.close(); })();
