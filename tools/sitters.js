/* REST AREA · tools/sitters.js
   Every seated person in the world (14q's crowd, mode "sit") must face the
   way their seat faces. A person turned by yaw faces (sin yaw, cos yaw); a
   seat (06's addSeat) faces (−sin yaw, −cos yaw). For each seated person it
   finds the nearest seat within 0.7 m and lists anyone turned more than 60°
   from it (backwards on a bench, sideways on a stool), and anyone sitting
   where there is no seat at all (on air, or on a seat with no addSeat).
   A driver (job "drive") and anyone on a lying seat are left out.
   Run: NODE_PATH=/opt/node22/lib/node_modules node tools/sitters.js
   Every seat is also tested for a back (or anything) close in front of it
   at chest height with nothing behind: a chair put down back to front.
   It fails if anyone is turned the wrong way.                                */
const path=require("path"), { chromium } = require("playwright"); const ROOT=path.resolve(__dirname, "..");
(async()=>{ const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]}); const p=await b.newPage();
  p.on("pageerror", e=>console.log("[pageerror]", e.message));
  await p.route("**/three.min.js", r=>r.fulfill({path:path.join(ROOT,"tools","three.min.js")})); await p.route(/fonts\./, r=>r.fulfill({status:200, body:""}));
  await p.goto("file://"+path.join(ROOT,"index.html"), {timeout:240000}); await p.waitForFunction(()=>window.REST,null,{timeout:240000});
  const out=await p.evaluate(()=>{ const wrong=[], lone=[], backTo=[]; let n=0; const T=THREE;
    // (the world's meshes, less the people: a ray from a sitter at table height, forward and back, finds a table behind)
    const skip=new Set(); for(const G of CROWD.groups) for(const q of G.people) if(q.P && q.P.g) q.P.g.traverse(o=>skip.add(o));
    const ms=[]; scene.updateMatrixWorld(true); scene.traverse(o=>{ if(o.isMesh && !o.isInstancedMesh && !(o.geometry && o.geometry.isInstancedBufferGeometry) && !o.isSkinnedMesh && !skip.has(o) && o.geometry && !/terrain|ground|canopy|tree|forest/i.test(o.name||"")){ if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); ms.push(o); } });
    const rc=new T.Raycaster(); rc.far=1.0; const hit=(o, d)=>{ rc.set(o, d); const h=rc.intersectObjects(ms, false); return h.length ? h[0].distance : 9; };
    for(const G of CROWD.groups) for(const q of G.people){ if(q.mode!=="sit" || q.job==="drive" || q.x===undefined) continue; n++;
      const fx=Math.sin(q.yaw||0), fz=Math.cos(q.yaw||0); let best=null, bd=0.7;
      for(const s of SEATS){ if(s.lie) continue; const d=Math.hypot(s.x-q.x, s.z-q.z); if(d<bd && Math.abs((s.y||0)-(q.y||0))<1.2){ bd=d; best=s; } }
      const tag=[G.name, +q.x.toFixed(2), +q.z.toFixed(2), +(q.yaw||0).toFixed(2)];
      { const fy=q.y!==undefined ? q.y : Terrain.groundAt(q.x, q.z), f=new T.Vector3(fx, 0, fz), o=new T.Vector3(q.x, fy+0.74, q.z);
        const F=hit(o, f), Bk=hit(o.clone().addScaledVector(f, -0.5), f.clone().negate());
        const Bw=hit(o.clone().addScaledVector(f, -0.5).add(new T.Vector3(0, 0.6, 0)), f.clone().negate());      // (a wall reaches on up past a table's top: that is not a table)
        if(Bk>0.2 && Bk<0.45 && F>0.8 && Bw>Bk+0.25 && q.job!=="recline" && q.job!=="lounge") backTo.push(tag.concat(["a table behind, nothing in front", +Bk.toFixed(2)])); }
      if(!best){ lone.push(tag); continue; }
      const dot=fx*(-Math.sin(best.yaw))+fz*(-Math.cos(best.yaw)); if(dot<0.5) wrong.push(tag.concat([best.label, +best.yaw.toFixed(2), +dot.toFixed(2)])); }
    // (round 62) every seat: a chair's back (or anything else) close in front of where you sit, at chest height above any table's top,
    // and nothing behind, is a seat put down the wrong way round. The triangles near the seats are binned on a 1 m grid once.
    const facing=[]; { const C=1, key=(i, j)=>i*100003+j, cell=new Map(), A=new T.Vector3(), Bv=new T.Vector3(), Cv=new T.Vector3();
      const ss=SEATS.filter(s=>!s.lie); for(const s of ss) for(let di=-1;di<=1;di++) for(let dj=-1;dj<=1;dj++) cell.set(key(Math.floor(s.x/C)+di, Math.floor(s.z/C)+dj), []);
      for(const o of ms){ const g=o.geometry, P=g.attributes.position; if(!P) continue; const I=g.index, m=o.matrixWorld, cnt=I ? I.count : P.count;
        for(let t=0;t<cnt;t+=3){ A.fromBufferAttribute(P, I ? I.getX(t) : t).applyMatrix4(m); Bv.fromBufferAttribute(P, I ? I.getX(t+1) : t+1).applyMatrix4(m); Cv.fromBufferAttribute(P, I ? I.getX(t+2) : t+2).applyMatrix4(m);
          const x0=Math.floor(Math.min(A.x, Bv.x, Cv.x)/C), x1=Math.floor(Math.max(A.x, Bv.x, Cv.x)/C), z0=Math.floor(Math.min(A.z, Bv.z, Cv.z)/C), z1=Math.floor(Math.max(A.z, Bv.z, Cv.z)/C);
          if((x1-x0+1)*(z1-z0+1)>400) continue; let tri=null;
          for(let i=x0;i<=x1;i++) for(let j=z0;j<=z1;j++){ const L=cell.get(key(i, j)); if(L){ if(!tri) tri=[A.x, A.y, A.z, Bv.x, Bv.y, Bv.z, Cv.x, Cv.y, Cv.z]; L.push(tri); } } } }
      const ray=(ox, oy, oz, dx, dz, far)=>{ let best=far; const seen=new Set();
        for(let st=0;st<=far+0.01;st+=0.5){ const L=cell.get(key(Math.floor((ox+dx*st)/C), Math.floor((oz+dz*st)/C))); if(!L) continue;
          for(const t of L){ if(seen.has(t)) continue; seen.add(t);
            const e1x=t[3]-t[0], e1y=t[4]-t[1], e1z=t[5]-t[2], e2x=t[6]-t[0], e2y=t[7]-t[1], e2z=t[8]-t[2], px=-dz*e2y, py=dz*e2x-dx*e2z, pz=dx*e2y, det=e1x*px+e1y*py+e1z*pz;
            if(Math.abs(det)<1e-9) continue; const inv=1/det, sx=ox-t[0], sy=oy-t[1], sz=oz-t[2], u=(sx*px+sy*py+sz*pz)*inv; if(u<0 || u>1) continue;
            const qx=sy*e1z-sz*e1y, qy=sz*e1x-sx*e1z, qz=sx*e1y-sy*e1x, v=(dx*qx+dz*qz)*inv; if(v<0 || u+v>1) continue;
            const d=(e2x*qx+e2y*qy+e2z*qz)*inv; if(d>0.02 && d<best) best=d; } }
        return best; };
      // (straight down from above a point: the height of the first thing under it, or -1e9)
      const down=(x, y, z)=>{ let best=-1e9; const L=cell.get(key(Math.floor(x/C), Math.floor(z/C))); if(!L) return best;
        for(const t of L){ const ax=t[0], az=t[2], bx=t[3], bz=t[5], cx=t[6], cz=t[8], d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz); if(Math.abs(d)<1e-12) continue;
          const l1=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d, l2=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d, l3=1-l1-l2; if(l1<0 || l2<0 || l3<0) continue;
          const h=l1*t[1]+l2*t[4]+l3*t[7]; if(h<y && h>best) best=h; } return best; };
      for(const s of ss){ const top=(s.y||0)+1.12-(s.drop!==undefined ? s.drop : 0.66), fx=-Math.sin(s.yaw), fz=-Math.cos(s.yaw); let F=9, Bk=9;
        for(const h of [0.35, 0.5]){ F=Math.min(F, ray(s.x, top+h, s.z, fx, fz, 0.9)); Bk=Math.min(Bk, ray(s.x, top+h, s.z, -fx, -fz, 0.9)); }
        // (what is in front is a table, a bar or a counter if a little further on there is a top just under the ray: a chair's back is thin)
        if(F<0.35 && Bk>0.6){ const fx2=s.x+fx*(F+0.14), fz2=s.z+fz*(F+0.14), y2=down(fx2, top+0.7, fz2); if(y2>top+0.05 && y2<top+0.5) continue; }
        if(F<0.35 && Bk>0.6) facing.push([s.label, +s.x.toFixed(2), +s.z.toFixed(2), +s.yaw.toFixed(2), "something "+F.toFixed(2)+" m in front, nothing behind"]); } }
    return {n:n, wrong:wrong, lone:lone, backTo:backTo, facing:facing}; });
  console.log(out.n+" seated · "+out.wrong.length+" turned the wrong way on their seat · "+out.lone.length+" with no seat under them");
  for(const r of out.wrong) console.log("  WRONG WAY  ", JSON.stringify(r));
  for(const r of out.backTo) console.log("  BACK TO IT ", JSON.stringify(r));
  for(const r of out.lone) console.log("  no seat    ", JSON.stringify(r));
  for(const r of out.facing) console.log("  SEAT FACES ITS BACK", JSON.stringify(r));
  console.log(out.backTo.length+" with a table behind them and nothing in front · "+out.facing.length+" seats with their back in front of them");
  if(out.wrong.length || out.backTo.length || out.facing.length) process.exitCode=1;
  await b.close(); })();
