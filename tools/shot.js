/* REST AREA · tools/shot.js
   Headless screenshots, rendered by the game itself.

     node tools/shot.js shots.json [outDir] [width] [height]

   shots.json is a list of
     {name, go:[x,z,yaw,y,pitch], hour, autumn, drone:[x,y,z,yaw,pitch],
      showDrone, view:"plan", frames, eval:"js to run first", weather:"clear"}
   A drone shot is the drone's chase view: the camera sits about 4 m behind
   the drone and above it by the pitch, looking at it, and the drone itself
   is left out of the picture unless showDrone is set.
   three.js is loaded from THREE_JS (a local r128 three.min.js) instead of the
   CDN, and the web fonts are skipped; everything else is the page as shipped.
   Console errors and page errors are printed, and fail the run.

   For pairs of shots taken before and after a change (round 67):
     WEATHER=clear   holds the weather (16b) at that kind from the start, at
                     its full strength, for every shot; a shot's own `weather`
                     wins. Without it the weather is whatever 16b drew.
     STILL=1         the same world every run: Math.random is seeded; the
                     page's frames run only when the tool asks for them, and
                     its clock (performance.now) moves exactly 1/60 s a frame
                     and stands still between them; the traffic is held where
                     it was put and the wind at an even breeze. Crowds and the
                     clouds still move, but by the same amount every run.
     SCREEN=1        the old way: page.screenshot after the frames. Without
                     it, after the frames the scene is drawn once more by the
                     tool itself and the picture is read straight back from
                     the card (gl.readPixels), so what is saved is exactly the
                     frame just drawn.
     HUD=1           keeps the HUD (and the CONTROLS button) in a SCREEN shot.
     GFXS='{...}'    the graphics settings to start with, as 18c saves them
                     (as perf.js takes them), e.g. HIGH's
                     '{"res":1,"shadows":3,"draw":2,"lights":12,"aa":false,"fx":2}'.
   On foot, when the shot's `eval` or `go` has put you somewhere, the eye is put
   10 cm on along the way it looks (not with `exact`): see the note where it is
   done. A shot after a drone shot leaves the drone
   before its own `eval` and `go`, and the camera's ease down from the chase
   view (19's `_handT`) is ended, so it is taken from where it says.
   Every DOM panel (the mast, the CONTROLS button, the gauges, the map, the
   toasts) is hidden unless HUD is set. */
const fs=require("fs"), path=require("path");
const { chromium } = require("playwright");
const ROOT=path.resolve(__dirname, "..");
const list=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
const OUT=path.resolve(process.argv[3]||"shots");
const W=+(process.argv[4]||1280), H=+(process.argv[5]||720);
const THREE_JS=process.env.THREE_JS || path.join(ROOT, "tools", "three.min.js");
const STILL=!!process.env.STILL, SCREEN=!!process.env.SCREEN, WX=process.env.WEATHER||"";
fs.mkdirSync(OUT,{recursive:true});
(async()=>{
  const browser=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader",
    "--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
  const page=await browser.newPage({viewport:{width:W,height:H}});
  if(process.env.GFXS) await page.addInitScript((g)=>{ try{ localStorage.setItem("restarea.gfx", g); }catch(e){} }, process.env.GFXS);
  let errors=0;
  page.on("console", m=>{ if(m.type()==="error"||m.type()==="warning"){ console.log("[console."+m.type()+"]", m.text()); if(m.type()==="error") errors++; } });
  page.on("pageerror", e=>{ console.log("[pageerror]", e.message, (e.stack||"").split("\n").slice(1, 4).join(" · ")); errors++; });
  // (with STILL, three's object ids come from a counter, not Math.random: every geometry, material and object made
  //  takes four draws of it for its uuid, so a change that makes one mesh more or fewer used to shift every seeded
  //  thing after it, and the people's looks and idle poses with it, between a before shot and an after)
  const T3=()=>{ const src=fs.readFileSync(THREE_JS, "utf8"), m=src.match(/function (\w+)\(\)\{const t=4294967295\*Math\.random\(\)/);
    if(!m){ console.log("[shot] three's uuid maker not found: ids stay random"); return src; }
    return src.replace(m[0], "let __uid=0;function "+m[1]+"(){__uid++;return '00000000-0000-4000-8000-'+('000000000000'+__uid.toString(16)).slice(-12);const t=4294967295*Math.random()"); };
  await page.route("**/three.min.js", r=>STILL ? r.fulfill({body:T3(), contentType:"application/javascript"})
                                               : r.fulfill({path:THREE_JS, contentType:"application/javascript"}));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.fulfill({status:200, contentType:"text/css", body:""}));
  // (a seeded Math.random and a counted clock, before any of the page's scripts run)
  if(STILL) await page.addInitScript(()=>{
    let s=0x2f6b1d3; Math.random=function(){ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15, 1|s); t=t+Math.imul(t^t>>>7, 61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
    window.__vt=1000; performance.now=()=>window.__vt;
    // (the page's frames wait in a queue; __pump(n) runs n of them, each 1/60 s on from the last)
    const raf=window.requestAnimationFrame.bind(window); let q=[];
    window.requestAnimationFrame=(cb)=>{ q.push(cb); return q.length; };
    window.__pump=(n)=>new Promise(res=>{ let k=0; const step=()=>{ window.__vt+=1000/60; const c=q; q=[];
      for(const f of c){ try{ f(window.__vt); }catch(e){ setTimeout(()=>{ throw e; }); } }
      if(++k>=n) res(); else raf(step); }; raf(step); });
  });
  const t0=Date.now();
  await page.goto("file://"+path.join(ROOT,"index.html"), {timeout:240000});
  await page.waitForFunction(()=>window.REST, null, {timeout:240000});
  console.log("built in", ((Date.now()-t0)/1000).toFixed(1)+"s");
  const info=await page.evaluate(()=>{
    const r=REST.renderer.info;
    return {meshes:(()=>{ let n=0; REST.scene.traverse(o=>{ if(o.isMesh) n++; }); return n; })(),
            inst:REST.forest.inst.length, chunks:REST.forest.chunks.length, cols:REST.cols.length};
  });
  console.log(JSON.stringify(info));
  // (with STILL a few frames first, as the page would have run while it loaded: the traffic is set going in them)
  if(STILL) await page.evaluate(()=>window.__pump(5));
  await page.evaluate((still)=>{ REST.start(); REST.pause(true);
    if(still){ Wind.hold=true; Wind.gust=0.3; } }, STILL);
  // (the boot card fades over 0.8 s)
  const frames=(n)=>page.evaluate((n)=>window.__pump ? window.__pump(n)
    : new Promise(res=>{ let k=0; const f=()=>{ if(++k>=n) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }), n);
  if(STILL) await frames(10); else await page.waitForTimeout(1200);
  // (the traffic is held once it has been placed: before its first step a car has no speed)
  if(STILL) await page.evaluate(()=>{ window.updateTraffic=function(){}; });
  // the HUD is for players; a shot is for looking at the world
  if(!process.env.HUD) await page.addStyleTag({content:"body > *:not(#app):not(#vig){display:none!important}"});
  for(const s of list){
    const t1=Date.now();
    await page.evaluate(([s, wx])=>{
      // (off the drone first: setDrone(false) turns you to the drone's heading, and the next frame would start the
      //  camera's half-second ease down from the chase view, so a warp done before it was taken from the drone)
      if(!s.drone && document.__drone){ REST.drone(false); document.__drone=0; _wasChase=false; _handT=0; }
      const p0=[player.pos.x, player.pos.z, player.feetY];      // (where you stood: the nudge is only for a place just set)
      if(s.eval) (0,eval)(s.eval);
      REST.season(!!s.autumn);
      if(s.hour!==undefined) REST.hour(s.hour);
      const k=s.weather||wx;
      if(k && WKINDS[k]){ if(WEATHER.kind!==k) WEATHER.set(k, false); WEATHER.hold=1e9; WEATHER.next=1e9;
        const K=WKINDS[k]; WEATHER.cover=K.cover; WEATHER.rain=K.rain; WEATHER.fog=K.fog; WEATHER.storm=K.storm; if(!K.rain) WEATHER.wet=0; }
      if(s.drone){ if(!document.__drone){ REST.drone(true); document.__drone=1; }
        REST.droneSet(...s.drone);
        if(!s.showDrone) drone.visible=false; }           // (the chase view looks at the drone: leave it out of the picture)
      if(s.go) REST.go(...s.go);
      // (10 cm on along the view: a warp's round numbers can put a corner of a near triangle in the plane through the eye
      //  square to the view (w = 0), and SwiftShader then draws that triangle with one flat colour: round 67's band.
      //  A step along x and z leaves that plane on the corner whenever the view runs along the lattice, and 3 mm, 5 mm
      //  and 2 cm along the view all still left the band at French Creek Pines; 10 cm clears it. `nudge` sets it,
      //  and only when the view's eval or go has just put you somewhere: a view that leaves you where the last one did
      //  must not drift 10 cm further with every shot)
      const moved=player.pos.x!==p0[0] || player.pos.z!==p0[1] || player.feetY!==p0[2];
      if(!s.drone && !s.exact && moved){ const cp=Math.cos(player.pitch), d=s.nudge||0.1;
        player.pos.x-=Math.sin(player.yaw)*cp*d; player.pos.z-=Math.cos(player.yaw)*cp*d; player.feetY+=Math.sin(player.pitch)*d;
        player.ox=undefined; _wasChase=false; _handT=0; }
      REST.view(s.view||"fp");
    }, [s, WX]);
    // let a few frames draw: LOD, lights, the camera follow
    await frames(s.frames||4);
    const stats=await page.evaluate((dr)=>{ const i=REST.renderer.info, c=REST.camera.position, p=player.pos;
      // (on foot the camera must be at your eyes, not still on its way down from a chase view)
      const off=dr || (typeof YOU!=="undefined" && YOU.camOn()) ? 0 : Math.hypot(c.x-p.x, c.z-p.z);
      return i.render.calls+" calls, "+(i.render.triangles/1000|0)+"k tris"+(off>0.5 ? " · CAMERA "+off.toFixed(1)+" m FROM YOUR EYES" : ""); }, !!s.drone);
    const file=path.join(OUT, s.name+".png");
    if(SCREEN) await page.screenshot({path:file, timeout:600000});
    else {
      // the scene drawn once more, and read back from the card at once (rows bottom up)
      const px=await page.evaluate(()=>{ const r=REST.renderer, gl=r.getContext(); r.render(REST.scene, REST.camera);
        const w=gl.drawingBufferWidth, h=gl.drawingBufferHeight, a=new Uint8Array(w*h*4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a);
        const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"), img=x.createImageData(w, h);
        for(let j=0;j<h;j++) img.data.set(a.subarray((h-1-j)*w*4, (h-j)*w*4), j*w*4);
        for(let i=3;i<img.data.length;i+=4) img.data[i]=255;
        x.putImageData(img, 0, 0); return c.toDataURL("image/png"); });
      fs.writeFileSync(file, Buffer.from(px.split(",")[1], "base64"));
    }
    console.log(s.name, stats, ((Date.now()-t1)/1000).toFixed(1)+"s");
  }
  await browser.close();
  if(errors){ console.log(errors+" error(s)"); process.exit(1); }
})().catch(e=>{ console.error(e); process.exit(1); });
