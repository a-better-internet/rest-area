/* REST AREA · tools/skykey.js
   Finds sky showing through the ground: a crack along a seam between two rings of ground, a canopy shell that stops
   short of the ground, a hole with nothing over it. Round 67.
     NODE_PATH=/opt/node22/lib/node_modules node tools/skykey.js [views.json] [outDir]
   For each view (the default ring of views below, or a shot list in tools/shot.js's format: go, drone, hour) the
   scene is drawn twice into the canvas with the sky dome, the clouds and the haze's tint taken away, the sky a key
   colour (magenta) and the fog another (green, so ground that the fog takes wholly at the world's edge never reads as
   sky):
     1. only the ground's tiles and the canopy shells. A key pixel with ground or shell anywhere above it in its column
        is sky seen through the ground: a candidate.
     2. the same, with the baked buildings and paving and every detail mesh: whatever stands over a hole on purpose
        (a basement under its house) covers its candidates.
   A candidate still key in the second draw is a crack. So is a key pixel (every fourth each way) whose ray from the
   eye goes under the ground's own heights (Terrain.groundAt) before the world's edge: a notch or a V open to the
   sky that the column test cannot see. It prints each view's count and the crack's box, and with an
   outDir saves a picture of each view that has any, the cracks painted yellow. It fails if any view has more than
   MAXPX (default 0) crack pixels. Views from under the ground or the water, or from under or just over a canopy
   shell (in among the crowns, where a near piece of shell overhangs the eye), are skipped. Each draw is read straight back from the card (readPixels). */
const fs=require("fs"), path=require("path"), { chromium }=require("playwright");
const ROOT=path.resolve(__dirname, "..");
const W=+(process.env.W||960), H=+(process.env.H||540), MAXPX=+(process.env.MAXPX||0);
const OUT=process.argv[3] ? path.resolve(process.argv[3]) : null;
// a ring of drone views round the places where seams were seen (round 67's P1-1), and the spots on foot
const RING=[];
for(const [cx, cz, y, r] of [[0, -200, 90, 260], [620, -1700, 140, 280], [930, -2060, 40, 200], [1150, -1100, 80, 300], [60, -3650, 80, 260], [-1400, -1150, 70, 260], [1700, -1230, 60, 220]])
  for(let k=0;k<8;k++){ const a=k*Math.PI/4, x=cx+Math.sin(a)*r, z=cz+Math.cos(a)*r;
    RING.push({name:"ring_"+cx+"_"+cz+"_"+k, hour:13, drone:[x, y, z, Math.atan2(x-cx, z-cz), -0.18]}); }
const list=process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], "utf8")) : RING;
if(OUT) fs.mkdirSync(OUT, {recursive:true});
(async()=>{
  const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
  const p=await b.newPage({viewport:{width:W, height:H}}); let errs=0;
  p.on("pageerror", e=>{ console.log("[pageerror]", e.message); errs++; });
  await p.route("**/three.min.js", r=>r.fulfill({path:path.join(ROOT, "tools", "three.min.js"), contentType:"application/javascript"}));
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.fulfill({status:200, contentType:"text/css", body:""}));
  await p.goto("file://"+path.join(ROOT, "index.html"), {timeout:400000}); await p.waitForFunction(()=>window.REST, null, {timeout:400000});
  await p.evaluate(()=>{ REST.start(); REST.pause(true); WEATHER.set("clear", false); WEATHER.hold=1e9; WEATHER.next=1e9; WEATHER.cover=0.06; WEATHER.fog=0; WEATHER.rain=0;
    Object.defineProperty(HAZE_U, "w", {get:()=>0, set(){}}); Object.defineProperty(MIST_C, "w", {get:()=>0, set(){}}); });
  const frames=(n)=>p.evaluate((n)=>new Promise(res=>{ let k=0; const f=()=>{ if(++k>=n) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }), n);
  let bad=0, total=0;
  for(const s of list){
    await p.evaluate((s)=>{ if(s.eval) (0,eval)(s.eval); if(s.hour!==undefined) REST.hour(s.hour);
      if(s.drone){ if(!document.__drone){ REST.drone(true); document.__drone=1; } REST.droneSet(...s.drone); drone.visible=false; }
      else { if(document.__drone){ REST.drone(false); document.__drone=0; } if(s.go) REST.go(...s.go); player.pos.x+=0.003; player.pos.z+=0.003; }
      REST.view("fp"); }, s);
    await frames(s.frames||4);
    const r=await p.evaluate(([W, H, save])=>{
      const gl=renderer.getContext(), w=gl.drawingBufferWidth, h=gl.drawingBufferHeight;
      // (a view from under the ground or the water sees the ground's underside: not a crack)
      const cp=camera.position; if(cp.y<Terrain.groundAt(cp.x, cp.z)+0.5 || (Terrain.lakeSD && typeof EAST!=="undefined" && Terrain.lakeSD(cp.x, cp.z)<0 && cp.y<EAST.wy+0.3)) return {n:0, under:true};
      const isG=(o)=>/^(ground|canopy)/.test(o.name||"");
      // (nor does one from under a canopy shell's lid or just over it, in among the crowns: a near piece of the shell
      //  overhangs the eye and the sky beyond shows under it. A ray straight up that meets a shell, either side,
      //  within 80 m, or one straight down that meets it within 4 m, says so; such a view still counts if it is clean)
      { const sh=[]; scene.traverse(o=>{ if(o.isMesh && /^canopy/.test(o.name||"")) sh.push(o); }); const sd=sh.map(o=>o.material.side);
        sh.forEach(o=>{ o.material.side=THREE.DoubleSide; }); const rc=new THREE.Raycaster(cp.clone(), new THREE.Vector3(0, 1, 0), 0, 80);
        let up=rc.intersectObjects(sh, false).length>0; if(!up){ rc.set(cp.clone(), new THREE.Vector3(0, -1, 0)); rc.far=4; up=rc.intersectObjects(sh, false).length>0; }
        sh.forEach((o, i)=>{ o.material.side=sd[i]; }); var inCan=up; }
      const keep2=new Set(BAKED); for(const m of DETAIL) keep2.add(m);
      const was=[], bg=scene.background, fc=scene.fog.color.clone(), dome=skyDome.visible;
      for(const o of scene.children) was.push([o, o.visible]);
      const draw=(pass)=>{ for(const [o] of was) o.visible=isG(o) || (pass===2 && keep2.has(o));
        scene.background=new THREE.Color(1, 0, 1); scene.fog.color.setRGB(0, 1, 0); skyDome.visible=false;
        renderer.setRenderTarget(null); renderer.render(scene, camera);
        const a=new Uint8Array(w*h*4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
      const key=(a, i)=>a[i]>235 && a[i+1]<25 && a[i+2]>235;
      const A=draw(1), B=draw(2);
      for(const [o, v] of was) o.visible=v; scene.background=bg; scene.fog.color.copy(fc); skyDome.visible=dome;
      // (rows come back bottom up: walk each column from the top down)
      let n=0, x0=1e9, x1=-1, y0=1e9, y1=-1; const hit=new Uint8Array(w*h);
      for(let x=0;x<w;x++){ let seen=false;
        for(let y=h-1;y>=0;y--){ const i=(y*w+x)*4;
          if(!key(A, i)){ seen=true; continue; }
          if(seen && key(B, i)){ n++; hit[y*w+x]=1; const sy=h-1-y; if(x<x0) x0=x; if(x>x1) x1=x; if(sy<y0) y0=sy; if(sy>y1) y1=sy; } } }
      // (and a notch or a V open to the sky has no ground above it in its column: so every fourth key pixel each way
      //  is tested against the ground's own heights. Its ray from the eye is walked out to the world's edge, and if it
      //  goes under Terrain.groundAt anywhere, ground should have been drawn there: a crack. Each such pixel counts
      //  for the sixteen it stands for)
      const ro=camera.position, rd=new THREE.Vector3(), E=GROUND_EDGE, far=Math.min(camera.far, 6000);
      for(let y=0;y<h;y+=4) for(let x=0;x<w;x+=4){ const i=(y*w+x)*4; if(!key(B, i) || hit[y*w+x]) continue;
        rd.set((x+0.5)/w*2-1, (y+0.5)/h*2-1, 0.5).unproject(camera).sub(ro).normalize();
        let t=1.5, under=false;
        while(t<far){ const px=ro.x+rd.x*t, pz=ro.z+rd.z*t; if(px<E.x0 || px>E.x1 || pz<E.z0 || pz>E.z1) break;
          if(ro.y+rd.y*t<Terrain.groundAt(px, pz)-0.5){ under=true; break; } t+=Math.max(0.5, t*0.01); }
        if(under){ n+=16; for(let j=0;j<16;j++){ const xx=x+(j&3), yy=y+(j>>2); if(xx<w && yy<h) hit[yy*w+xx]=1; }
          const sy=h-1-y; if(x<x0) x0=x; if(x>x1) x1=x; if(sy<y0) y0=sy; if(sy>y1) y1=sy; } }
      if(n && inCan) return {n:0, under:"canopy"};
      let url=null;
      if(save && n){ const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"), img=x.createImageData(w, h);
        for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const s=((h-1-j)*w+i)*4, d=(j*w+i)*4;
          if(hit[(h-1-j)*w+i]){ img.data[d]=255; img.data[d+1]=230; img.data[d+2]=0; } else { img.data[d]=B[s]; img.data[d+1]=B[s+1]; img.data[d+2]=B[s+2]; } img.data[d+3]=255; }
        x.putImageData(img, 0, 0); url=c.toDataURL("image/png"); }
      return {n, box:n ? [x0, y0, x1, y1] : null, url}; }, [W, H, !!OUT]);
    total+=r.n; if(r.n>MAXPX) bad++;
    console.log(s.name.padEnd(28), r.under ? (r.under==="canopy" ? "under a canopy shell (skipped)" : "under the ground (skipped)") : r.n ? r.n+" px  box "+JSON.stringify(r.box) : "clean");
    if(r.url) fs.writeFileSync(path.join(OUT, s.name+".png"), Buffer.from(r.url.split(",")[1], "base64"));
  }
  await b.close();
  console.log(list.length+" views, "+total+" crack px, "+bad+" over "+MAXPX);
  if(bad || errs) process.exit(1);
})().catch(e=>{ console.error(e); process.exit(1); });
