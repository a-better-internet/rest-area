/* REST AREA · tools/enclosed.js
   Which indoor zones are not enclosed. From a 3 x 3 grid of points across each
   indoor zone, at eye height over its floor, a level ray is cast in each of 8
   directions and marched in 0.2 m steps until it is past the zone's rect plus
   1 m and out of every indoor zone (another room of the same house is still
   indoors), or 60 m out. A ray that gets out without meeting a collider (the grid's, the big
   ones, the doors' while shut) or a pane of glass (01's GLASS_PANES) has
   escaped, unless it then meets anything drawn on the way (a roof's slope, a
   wall with no collider at that height): a window is a wall here, since the
   cull is meant to hold behind glass, and an open side or an open doorway to
   the outside is not. A zone
   whose share of escaped rays is over OPEN (default 0.3) is listed as open, and should carry `open:true`
   (18c's indoor cull then leaves it alone). Zones already marked open are
   listed apart. ALL=1 prints every zone's share.
   Run: NODE_PATH=/opt/node22/lib/node_modules node tools/enclosed.js       */
const path=require("path"), { chromium } = require("playwright"); const ROOT=path.resolve(__dirname, "..");
const OPEN=+(process.env.OPEN||0.3), ALL=!!process.env.ALL, WHY=process.env.WHY||"";
(async()=>{ const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]}); const p=await b.newPage();
  p.on("pageerror", e=>console.log("[pageerror]", e.message)); if(WHY) p.on("console", m=>{ if(m.text().startsWith("  out")) console.log(m.text()); });
  await p.route("**/three.min.js", r=>r.fulfill({path:path.join(ROOT,"tools","three.min.js")})); await p.route(/fonts\./, r=>r.fulfill({status:200, body:""}));
  await p.goto("file://"+path.join(ROOT,"index.html"), {timeout:240000}); await p.waitForFunction(()=>window.REST,null,{timeout:240000});
  const out=await p.evaluate((WHY)=>{ const res=[], why=WHY ? new RegExp(WHY) : null;
    const hit=(x, z, y)=>hitsAny(colsNear(x, z), x, z, 0.02, y-0.05, y+0.05) || hitsAny(COL_BIG, x, z, 0.02, y-0.05, y+0.05) || hitsAny(COL_DYN, x, z, 0.02, y-0.05, y+0.05);
    const P=new T.Vector3();
    const pane=(G, x0, z0, x1, z1, y)=>{ for(const g of G){ const d0=(x0-g.c.x)*g.n.x+(y-g.c.y)*g.n.y+(z0-g.c.z)*g.n.z, d1=(x1-g.c.x)*g.n.x+(y-g.c.y)*g.n.y+(z1-g.c.z)*g.n.z;
        if((d0>0)===(d1>0) || d0===d1) continue; const t=d0/(d0-d1); P.set(x0+(x1-x0)*t-g.c.x, y-g.c.y, z0+(z1-z0)*t-g.c.z);
        if(Math.abs(P.dot(g.u))<=g.hu+0.02 && Math.abs(P.dot(g.v))<=g.hv+0.02) return true; } return false; };
    // (a ray the colliders let out is cast again against what is drawn, since a roof's slope over a room upstairs,
    //  a ceiling or a wall with no collider at eye height still closes it: every mesh but glows, decals, the trees
    //  and the far tiles' squares)
    const RC=new T.Raycaster(); RC.layers.enableAll(); const MS=[];
    scene.traverse(o=>{ if(!o.isMesh || o.isInstancedMesh || o.userData.bakeSuper || (o.geometry && o.geometry.isInstancedBufferGeometry)) return;
      const ms=Array.isArray(o.material) ? o.material : [o.material]; if(ms.every(m=>m.blending===T.AdditiveBlending || m.isShaderMaterial)) return;
      if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); MS.push(o); });
    const V=new T.Vector3(), D=new T.Vector3(), SP=new T.Sphere();
    const drawn=(L, x, z, y, dx, dz, far)=>{ V.set(x, y, z); D.set(dx, 0, dz); RC.set(V, D); RC.near=0.05; RC.far=far;
      for(const o of L){ const h=[]; o.raycast(RC, h); if(h.length) return true; } return false; };
    for(const q of ZONES){ if(!q.indoor) continue; let n=0, esc=0;
      const L=MS.filter(o=>{ SP.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
        return SP.center.x+SP.radius>q.x0-62 && SP.center.x-SP.radius<q.x1+62 && SP.center.z+SP.radius>q.z0-62 && SP.center.z-SP.radius<q.z1+62 && SP.center.y-SP.radius<q.y1 && SP.center.y+SP.radius>q.y0; });
      const G=GLASS_PANES.filter(g=>g.c.x>q.x0-3 && g.c.x<q.x1+3 && g.c.z>q.z0-3 && g.c.z<q.z1+3 && g.c.y>q.y0-1 && g.c.y<q.y1+1);
      for(const fx of [0.2, 0.5, 0.8]) for(const fz of [0.2, 0.5, 0.8]){
        const x=q.x0+(q.x1-q.x0)*fx, z=q.z0+(q.z1-q.z0)*fz; if(q.ob && !obIn(q.ob, x, z)) continue;
        let fy=NaN; for(let c=q.y0+1.5; c<q.y1+0.5 && !(fy>q.y0-0.6 && fy<q.y1); c+=1.5) fy=surfaceY(x, z, c); if(!(fy>q.y0-0.6 && fy<q.y1)) fy=q.y0+0.1; const y=fy+1.6;
        if(y>=q.y1 || hit(x, z, y)) continue;
        for(let k=0;k<8;k++){ const a=k*Math.PI/4, dx=Math.cos(a), dz=Math.sin(a); n++; let out=true;
          let s=0.2; for(;s<400;s+=0.2){ const px=x+dx*s, pz=z+dz*s;
            if((px<q.x0-1 || px>q.x1+1 || pz<q.z0-1 || pz>q.z1+1) && (s>60 || !indoorsAt(px, pz, y))) break;
            if(hit(px, pz, y) || pane(G, px-dx*0.2, pz-dz*0.2, px, pz, y)){ out=false; break; } }
          if(out && drawn(L, x, z, y, dx, dz, s)) out=false;
          if(out){ esc++; if(why && why.test(q.name)) console.log("  out  "+q.name+" from "+x.toFixed(1)+","+y.toFixed(2)+","+z.toFixed(1)+" dir "+k*45); } } }
      if(n) res.push({name:q.name, open:!!q.open, share:esc/n, rays:n, x:Math.round((q.x0+q.x1)/2), z:Math.round((q.z0+q.z1)/2)}); }
    return res; }, WHY);
  out.sort((a, b)=>b.share-a.share);
  const flag=out.filter(r=>!r.open && r.share>OPEN), marked=out.filter(r=>r.open);
  for(const r of (ALL ? out : flag)) console.log((r.open ? "  open   " : r.share>OPEN ? "  OPEN?  " : "         ")+r.share.toFixed(2)+"  "+JSON.stringify(r.name)+" at "+r.x+","+r.z);
  if(marked.length) console.log("marked open: "+marked.map(r=>r.name+" ("+r.share.toFixed(2)+")").join(", "));
  console.log(out.length+" indoor zones · "+flag.length+" not marked open with over "+OPEN+" of their rays out");
  if(flag.length) process.exitCode=1;
  await b.close(); })();
