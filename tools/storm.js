/* REST AREA · tools/storm.js
   The storm night's checks (round 67, phase 11), headless:
     - a close stroke forced with the radio mast in view puts the bolt's foot within 2 m of the mast's top, and the
       thunder is queued at that distance / 343 (and the same for the water tower)
     - a stroke near the hotel dips GRID.hotel, and the hotel's night pools with it; a cut puts the hotel out and its
       own set brings it back at 0.85 after eight seconds; the rest area's supply does not trip for it
     - in the velvet room (BURIED) hemi, amb and key are the same before and during a stroke
     - in zombie mode no storm can be set (the key, WEATHER.set and the scheduler), with the sound on and off, and
       zombie mode starts and stops in a storm without a page error
     - with clear weather, every area's circuit is 1
     - a cut on Lake Street takes a window and a porch light there down, and Hollow Road's cobra head, the hotel's
       and Hollow Road's pools stay; a cut on Hollow Road takes its cobra head down and leaves Lake Street's; every
       bake square wears its tiles' material or is marked never to be shown for them; every Lake Street window's
       material is in ENV_OUT_MATS; STORMS OFF rolls again a storm already forecast
     NODE_PATH=/opt/node22/lib/node_modules node tools/storm.js
   It fails on a page error or on any check that does not hold. */
const path=require("path"), { chromium }=require("playwright"); const ROOT=path.resolve(__dirname, "..");
(async()=>{ const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"]});
  const p=await b.newPage({viewport:{width:480,height:270}}); const errs=[]; p.on("pageerror", e=>{ errs.push(e.message); console.log("[pageerror]", e.message); });
  await p.route("**/three.min.js", r=>r.fulfill({path:path.join(ROOT,"tools","three.min.js")})); await p.route(/fonts\./, r=>r.fulfill({status:200, body:""}));
  await p.goto("file://"+path.join(ROOT,"index.html"), {timeout:400000}); await p.waitForFunction(()=>window.REST,null,{timeout:400000});
  let fails=0; const ok=(c, msg)=>{ console.log((c ? "ok   " : "FAIL ")+msg); if(!c) fails++; };
  const frames=(n)=>p.evaluate((n)=>new Promise(r=>{ let k=0; const f=()=>{ if(++k>=n) r(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }), n);
  await p.evaluate(()=>{ begin(); REST.hour(23); REST.pause(true);
    window._pin=(k)=>{ WEATHER.set(k, false); WEATHER.hold=1e9; WEATHER.next=1e9; const K=WKINDS[WEATHER.kind]; WEATHER.cover=K.cover; WEATHER.rain=K.rain; WEATHER.fog=K.fog; WEATHER.storm=K.storm;
      WEATHER.strikeT=1e9; }; _pin("clear"); });
  await frames(4);
  ok(await p.evaluate(()=>["hotel","apts","lake","hollow","cove"].every(k=>GRID[k]===1)), "clear weather: every area's circuit is 1");
  const tag=await p.evaluate(()=>GRID_TAGGED); console.log("     tagged:", JSON.stringify(tag), "targets:", await p.evaluate(()=>STRIKE_AT.map(t=>t.o===RADIO ? "RADIO" : t.o===WATERTOWER ? "WATERTOWER" : "?").join(",")));
  // the mast, from Edinboro's fields
  await p.evaluate(()=>{ _pin("storm"); REST.go(100, -1290, 0, 0, 0.3); }); await frames(4);
  for(const [nm, x, z, yaw] of [["RADIO", 100, -1290, 0], ["WATERTOWER", -26, -1232, 0.08]]){
    const r=await p.evaluate(([nm, x, z, yaw])=>{ REST.go(x, z, yaw, 0, 0.3); return null; }, [nm, x, z, yaw]); void r; await frames(3);
    const q=await p.evaluate((nm)=>{ const o=nm==="RADIO" ? RADIO : WATERTOWER; let picked=false;
      for(let i=0;i<40;i++){ const tg=strikePick(); if(tg && tg.o===o) picked=true; } const n0=WEATHER.thunders.length; strikeTarget(STRIKE_AT.find(t=>t.o===o));
      const th=WEATHER.thunders[WEATHER.thunders.length-1], d=camera.position.distanceTo(o.strikeTop);
      return {picked:picked, foot:BOLT.s.position.distanceTo(o.strikeTop), vis:BOLT.s.visible, dt:th.at-WEATHER.clock, want:d/343, n:WEATHER.thunders.length-n0}; }, nm);
    ok(q.picked, nm+" is among the targets picked in view");
    ok(q.vis && q.foot<2, nm+": the bolt's foot "+q.foot.toFixed(2)+" m from its top");
    ok(q.n===1 && Math.abs(q.dt-q.want)<0.02, nm+": thunder queued at "+q.dt.toFixed(2)+" s (distance/343 = "+q.want.toFixed(2)+")");
    await frames(3);
    ok(await p.evaluate((nm)=>{ const t=STRIKE_AT.find(t=>t.o===(nm==="RADIO" ? RADIO : WATERTOWER)); return t.corona.material.opacity>0.02; }, nm), nm+": its corona takes the flash");
  }
  ok(await p.evaluate(()=>{ const r=RADIO_ST; updateRadioStation(0.016, 1); return r.bmat.color.getHex()!==0xff2a1a; }), "the mast's beacons are out after the flare");
  // the hotel: a dip, a cut, the set
  await p.evaluate(()=>{ STORM.reset(); WARP.go(WARP.places.findIndex(q=>q[0]==="ELK CREEK SUITES")); REST.hour(22); }); await frames(6);
  const h0=await p.evaluate(()=>({g:GRID.hotel, pool:LAMP_POOLS.mats.get("hotel") ? LAMP_POOLS.mats.get("hotel").opacity : -1, phase:GRID.phase}));
  ok(h0.g===1 && h0.pool>0, "hotel at night: GRID.hotel 1, its pools at "+h0.pool.toFixed(3));
  await p.evaluate(()=>{ const r0=Math.random; Math.random=()=>0.5; gridStrike(-20, -3700, false); Math.random=r0; GRID_AREA.hotel.dur=5; });
  await frames(6);
  const h1=await p.evaluate(()=>({g:GRID.hotel, pool:LAMP_POOLS.mats.get("hotel").opacity, phase:GRID.phase, mode:GRID_AREA.hotel.mode}));
  ok(h1.mode==="dip" && h1.g<0.95 && h1.pool<h0.pool, "a stroke near the hotel dips it: GRID.hotel "+h1.g.toFixed(2)+", pools "+h1.pool.toFixed(3));
  ok(h1.phase==="normal", "the rest area's supply did not trip for it");
  await p.evaluate(()=>{ STORM.area("hotel", true); GRID_AREA.hotel.dur=30; }); await frames(4);
  ok(await p.evaluate(()=>GRID.hotel<0.65), "a cut puts the hotel out");
  await p.evaluate(()=>{ GRID_AREA.hotel.t=9; }); await frames(4);
  ok(await p.evaluate(()=>Math.abs(GRID.hotel-0.85)<0.05), "its own set takes it back at 0.85 after eight seconds");
  await p.evaluate(()=>STORM.reset());
  // a cut takes an area's glows down (a Lake Street window, a Hollow Road cobra head), and nothing outside the area
  await p.evaluate(()=>{ WARP.go(WARP.places.findIndex(q=>q[0]==="THE CAR LOT")); REST.hour(22);
    const V=new T.Vector3(), find=(bk, area)=>{ let m=null; scene.traverse(o=>{ if(m || !o.isMesh || o.userData.bakeSuper || !o.name.startsWith("bucket:"+bk+":")) return;
      if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); V.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);
      if(gridAreaAt(V.x, V.z)===area) m=o.material; }); return m; };
    window._gm={win:find("lk_win", "lake"), porchL:find("lk_porch", "lake"), porchH:find("lk_porch", "hollow")};
    window._gv=()=>{ const v=(m)=>m ? m.emissive.r*m.emissiveIntensity : -1, pl=(k)=>LAMP_POOLS.mats.get(k) ? LAMP_POOLS.mats.get(k).opacity : -1;
      return {win:v(_gm.win), porchL:v(_gm.porchL), porchH:v(_gm.porchH), poolHotel:pl("hotel"), poolLake:pl("lake"), poolHollow:pl("hollow")}; }; });
  await frames(6);
  const g0=await p.evaluate(()=>_gv()); console.log("     glows:", JSON.stringify(g0));
  ok(g0.win>0 && g0.porchL>0 && g0.porchH>0, "a lit Lake Street window and porch, and a Hollow Road cobra head, found by where they stand");
  await p.evaluate(()=>{ STORM.area("lake", true); GRID_AREA.lake.dur=30; }); await frames(6);
  const g1=await p.evaluate(()=>_gv());
  ok(g1.win<g0.win*0.7 && g1.porchL<g0.porchL*0.7, "a cut on Lake Street takes its window ("+g0.win.toFixed(3)+" to "+g1.win.toFixed(3)+") and its porch lights down");
  ok(Math.abs(g1.porchH-g0.porchH)<1e-6 && Math.abs(g1.poolHotel-g0.poolHotel)<1e-6 && Math.abs(g1.poolHollow-g0.poolHollow)<1e-6,
     "outside it the cobra head, the hotel's pools and Hollow Road's are unchanged");
  await p.evaluate(()=>{ STORM.reset(); STORM.area("hollow", true); GRID_AREA.hollow.dur=30; }); await frames(6);
  const g2=await p.evaluate(()=>_gv());
  ok(g2.porchH<g0.porchH*0.7 && Math.abs(g2.porchL-g0.porchL)<1e-6 && Math.abs(g2.poolLake-g0.poolLake)<1e-6,
     "a cut on Hollow Road takes its cobra head down ("+g0.porchH.toFixed(3)+" to "+g2.porchH.toFixed(3)+"), Lake Street's porch and pools unchanged");
  ok(await p.evaluate(()=>BAKED.every(o=>!o.userData.bakeSuper || o.userData.split || o.userData.fines.every(f=>f.material===o.material))),
     "every bake square wears its tiles' material, or is never shown for them");
  ok(await p.evaluate(()=>{ const ws=new Set(ENV_OUT_MATS.map(e=>e.m)); let n=0, bad=0;
      scene.traverse(o=>{ if(o.isMesh && o.name.startsWith("bucket:lk_win:")){ n++; if(!ws.has(o.material)) bad++; } }); return n>0 && !bad; }),
     "every Lake Street window's material, split or not, sees the sky through ENV_OUT_MATS");
  ok(await p.evaluate(()=>{ const row=GFX_ROWS.find(r=>r.k==="storms"), s0=WEATHER.storms, a0=WEATHER.after; let okk=true;
      for(let i=0;i<20;i++){ WEATHER.after="storm"; row.set(0); if(WEATHER.after==="storm") okk=false; }
      row.set(s0); WEATHER.after=a0; try{ localStorage.setItem("restarea.storms", String(s0)); }catch(e){} return okk; }),
     "STORMS set to OFF rolls again a storm already forecast");
  await p.evaluate(()=>STORM.reset());
  // the velvet room: nothing of the stroke reaches it
  await p.evaluate(()=>{ WARP.go(WARP.places.findIndex(q=>q[0]==="THE VELVET ROOM")); }); await frames(10);
  await p.evaluate(()=>{ const c=camera.position; _buriedMix=buriedShare(buriedVolAt(c.x, c.z, c.y), c.y); _buriedDim=(buriedVolAt(c.x, c.z, c.y)||{}).amb||1; }); await frames(20);
  const samp=()=>p.evaluate(()=>new Promise(r=>{ const out=[]; let k=0; const f=()=>{ out.push([hemi.intensity, amb.intensity, key.intensity, WEATHER.flash]); if(++k>=12) r(out); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  const a0=await samp(); await p.evaluate(()=>{ STORM.hit(null); STORM.hit(RADIO); }); const a1=await samp();
  const dev=Math.max(...a0.concat(a1).map(v=>Math.max(Math.abs(v[0]-a0[0][0]), Math.abs(v[1]-a0[0][1]), Math.abs(v[2]-a0[0][2]))));
  const fl=Math.max(...a1.map(v=>v[3])), same=dev<1e-6; console.log("     largest change in the light: "+dev.toExponential(2));
  ok(fl>0.05 && same, "the velvet room: hemi "+a0[0][0].toFixed(4)+", amb "+a0[0][1].toFixed(4)+", key "+a0[0][2].toFixed(4)+" the same through a flash of "+fl.toFixed(2));
  // zombie mode, sound on and off
  for(const snd of [true, false]){
    await p.evaluate((snd)=>{ if(AUDIO.on()!==snd) AUDIO.toggle(); WARP.go(WARP.places.findIndex(q=>q[0]==="THE CAR LOT")); _pin("storm"); WEATHER.strikeT=0.2; }, snd); await frames(6);
    await p.evaluate(()=>ZOMBIE.start()); await frames(30);
    const z=await p.evaluate(()=>{ const set=WEATHER.set("storm", true); let picks=0; for(let i=0;i<400;i++) if(_nextWeather("clear")==="storm") picks++;
      window.dispatchEvent(new KeyboardEvent("keydown", {code:"KeyT"})); return {on:ZOMBIE.on, kind:WEATHER.kind, set:set, picks:picks}; });
    await frames(10);
    const k2=await p.evaluate(()=>WEATHER.kind);
    ok(z.on && z.kind==="dread" && z.set===false && z.picks===0 && k2==="dread", "zombie mode (sound "+(snd?"on":"off")+"): dread holds, no storm can be set (kind "+k2+")");
    await p.evaluate(()=>ZOMBIE.stop()); await frames(10);
    ok(await p.evaluate(()=>!ZOMBIE.on && WEATHER.set("storm", true)), "zombie mode off (sound "+(snd?"on":"off")+"): a storm can be set again");
  }
  await frames(20);
  ok(!errs.length, "no page errors ("+errs.length+")");
  await b.close();
  console.log(fails ? fails+" check(s) failed" : "all storm checks pass"); process.exit(fails ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
