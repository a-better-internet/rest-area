"use strict";
/* REST AREA · 10-cars.js
   the car constants, the parked cars you can drive, the trucks you cannot
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   10 · PARKED CARS
   Every car in the lot is drivable: a group of its own (body, glass, four
   wheels that steer and roll) with a collider that moves with it. The
   trucks in the truck lot are scenery with colliders — nobody leaves a
   tractor-trailer unlocked with the engine idling, and anyway they are 23 m.
   ---------------------------------------------------------------------- */
const CARS=[];
let driving=null;
/* Tuning. The suspension's numbers are the engine's own, and the parked cars stand at exactly the height the springs
   will hold them at, so nothing jumps when you get in: do not change mass, springK, restLength or wheelRadius
   without looking at CAR_SAG and CAR_RIDE below. The rest is 11-driving's handling model:
     driveForce / power   the push at the wheels: all of driveForce up to about 35 mph, then as much as the engine's
                          power gives at that speed (force = power / speed), so it pulls hard off the line and runs
                          out of breath toward a hundred
     revForce / revSpeed  reverse, and how fast it will go backwards
     engineBrake          what holds it back with your foot off (N, plus a little with speed)
     brakeG               the brakes, as a share of what the tyres can hold
     drag / roll / rollK  air (N per (m/s)^2), and the tyres' own resistance (N, and N per m/s)
     mu                   what a tyre holds on dry paving, as a share of the weight on it; GRIP is the same on
                          gravel and on grass, and what a wet road takes off each
     stiff / shape        the tyre's curve: grip builds at `stiff` per radian of slip, peaks, and falls a little
                          once it lets go (shape 1.35 leaves 85% of the peak in a full slide)
     rearBias             the rear tyres hold this much more than the front: it is what makes the car straighten
     maxSteer             full lock, at walking pace; faster, full lock is whatever asks the tyres for about their
                          limit at that speed (steerOver times it), so the wheel never does nothing and never
                          throws the car off the road
     cgH                  the height of the centre of mass: how far it leans in a bend and dips under the brakes */
const CARC={ mass:1200, gravity:9.81,
             driveForce:6400, power:104000, revForce:3400, revSpeed:9, engineBrake:260, brakeG:0.96,
             drag:0.9, roll:160, rollK:4,
             mu:1.02, stiff:13, shape:1.35, rearBias:1.07, maxSteer:0.56, steerOver:1.6, cgH:0.52,
             restLength:0.34, springK:34000, damping:4200, wheelRadius:0.36 };
// what is under the wheels (15's GROUND_KIND: 0 grass, 1 paving, 2 gravel): grip, how much a wet day takes off it,
// how hard it is to roll on, how much drag it adds with speed, and how rough it is
const GRIP=[{mu:0.66, wet:0.30, roll:3.2, k:36, rough:0.030},
            {mu:1.00, wet:0.24, roll:1.0, k:0,  rough:0},
            {mu:0.80, wet:0.12, roll:2.2, k:12, rough:0.010}];
const CAR_WHEEL_Y=-0.35;
const CAR_SAG=CARC.mass*CARC.gravity/(4*CARC.springK);
const CAR_RIDE=(CARC.restLength-CAR_SAG+CARC.wheelRadius)-CAR_WHEEL_Y;
const LOT_TAKEN=new Set();            // stall keys a parked car occupies

function parkCar(x, z, yaw, kind, paint, y0){
  const parts=vehicleParts(kind, paint), far=vehicleParts(kind, paint, null, 0, true), S=parts.spec;
  const base=(y0||PAVE_T);
  const g=new T.Group();
  const shift=new T.Matrix4().makeTranslation(0, -CAR_RIDE, 0);
  const sh=L=>L.map(e=>({geo:e.geo, matrix:shift.clone().multiply(e.matrix), color:e.color}));
  // near: the full shell; far: the coarse one. updateParkedLOD swaps them
  const near=new T.Group(), farG=new T.Group();
  const body=new T.Mesh(mergeEntries(sh(parts.OP)), VEH_MAT); body.castShadow=true; body.receiveShadow=true;
  near.add(body); near.add(new T.Mesh(mergeEntries(sh(parts.GL)), parts.glassMat||VEH_GLASS));
  /* Far off a parked car is one draw, not six (its dark glass merged in, 04b's farShell): its plain wheels are part of the coarse shell, standing as they stood
     when it was parked, and the four that steer and roll are only shown with the full shell. */
  const wheels=[], wg=wheelGeoCached(S.wr, S.tw, false), wf=wheelFarGeo(S.wr, S.tw, false);
  const REST_DROP=S.wr-CAR_RIDE, WP=[[-S.track, S.axles[0]],[S.track, S.axles[0]],[-S.track, S.axles[1]],[S.track, S.axles[1]]];
  const fb=new T.Mesh(farShell(sh(far.OP).concat(WP.map(w=>({geo:wf, matrix:new T.Matrix4().makeTranslation(w[0], REST_DROP, w[1])}))), sh(far.GL)), VEH_MAT);
  fb.castShadow=true; fb.customDepthMaterial=VEH_FAR_DEPTH; farG.add(fb);
  farG.visible=false; farG.userData.warmShow=true;
  g.add(near); g.add(farG);
  for(const w of WP){
    const wm=new T.Mesh(wg, VEH_MAT);
    wm.rotation.order="YXZ";
    wm.position.set(w[0], REST_DROP, w[1]);
    g.add(wm); wheels.push(wm);
  }
  g.position.set(x, base+CAR_RIDE, z);
  g.rotation.y=yaw;
  scene.add(g);
  const hx=Math.abs(Math.cos(yaw))*(S.hw+0.08)+Math.abs(Math.sin(yaw))*(S.len/2);
  const hz=Math.abs(Math.sin(yaw))*(S.hw+0.08)+Math.abs(Math.cos(yaw))*(S.len/2);
  const cc={x0:x-hx, x1:x+hx, z0:z-hz, z1:z+hz, y0:base, y1:base+S.ht};
  COL_DYN.push(cc);
  const car={g:g, wheels:wheels, kind:kind, spec:S, col:cc, home:{x:x, z:z, yaw:yaw}, veh:null, spin:0,
             lod:{near:near, far:farG, isNear:true, shown:true}};
  CARS.push(car);
  return car;
}
// the lot's cars past PARKED_NEAR are drawn coarse, wheels and all; and a car too far off to make out is not drawn
// (half a mile and more, or the draw distance's own limit if that is nearer)
// (the whole car, its glass, cabin and four wheels, is six draws and more, and a lot full of them was a hundred draws:
//  the coarse shell takes over by the draw distance's setting, 32 m on MEDIUM, where a car is a hand's width on the screen)
const PARKED_NEAR=[26, 32, 42, 54];
function updateParkedLOD(cam){
  const lim=Math.min(900, DRAW_LEVELS[GFX.draw].cull), nd=PARKED_NEAR[GFX.draw];
  for(const c of CARS){
    const L=c.lod, dx=c.g.position.x-cam.x, dz=c.g.position.z-cam.z, d2=dx*dx+dz*dz;
    const nr = c===driving || d2 < (L.isNear?(nd+6)*(nd+6):nd*nd), shown = nr || d2<lim*lim;
    if(nr===L.isNear && shown===L.shown) continue;
    L.isNear=nr; L.shown=shown; L.near.visible=nr; L.far.visible=!nr && shown;
    for(const w of c.wheels) w.visible=nr;
  }
}

(function lot(){
  const C=CARLOT, n=Math.floor((C.stallZ1-C.stallZ0)/C.stallW);
  // a weekday afternoon: thick by the building, thinning out both ways
  const kinds=[1,0,1,3,0,2,1,0,1,1,0,3,2,0,1];
  let i=0;
  for(let k=0;k<n;k++){
    const zc=C.stallZ0+(k+0.5)*C.stallW;
    for(const side of [1,-1]){
      const near=Math.exp(-Math.abs(zc)/34);
      const h=hash2(zc*1.7, side*3.1);
      if(h>0.10+near*0.62) continue;
      // the accessible stalls stay empty unless someone has a placard
      const ak=side>0 && C.ada[k];
      if(ak==="aisle" || (ak && h>0.2)) continue;
      const x = side>0 ? -29.2 : -43.15;
      const yaw=(side>0 ? Math.PI/2 : -Math.PI/2)+(hash2(zc,side)-0.5)*0.06;
      const kind=kinds[i%kinds.length];
      parkCar(x+(hash2(zc*3,side)-0.5)*0.4, zc+(hash2(side,zc*2)-0.5)*0.3, yaw, kind,
              CAR_PAINTS[(i*5+2)%CAR_PAINTS.length]);
      LOT_TAKEN.add((side>0?"E":"W")+k);
      i++;
    }
  }
})();

/* ---- the truck lot ------------------------------------------------------- */
const TRUCK_STALLS=[], REEFERS=[];
// one dry van, near the middle of the lot, whose back doors open (10b)
const WALKIN={};
// marker lamps on the parked rigs: a lens and a soft glow, both on with the dark
const RIG_MARKER=(function(){
  const lens=new T.MeshBasicMaterial({color:0xffa21c, transparent:true, opacity:0, toneMapped:false, depthWrite:false});
  const glow=new T.SpriteMaterial({map:GLOW_TEX, color:0xffa040, transparent:true, opacity:0, depthWrite:false, blending:T.AdditiveBlending});
  GLOW.push({m:lens, kind:"warm", basic:true, max:0.95}); GLOW.push({m:glow, kind:"warm", basic:true, max:0.55});
  return {lens:lens, glow:glow};
})();
(function trucks(){
  const TL=TRUCKLOT, sa=Math.sin(TL.angle), ca=Math.cos(TL.angle);
  const dx=-sa, dz=-ca, yaw=Math.atan2(dx, dz);
  // which stall: the taken dry van nearest the middle, where you would walk past it
  let pick=-1, pd=1e9;
  { let k2=0; for(let z=TL.stallZ1; z-TL.pitch>=TL.stallZ0; z-=TL.pitch, k2++){
      if(hash2(k2*1.9, 7.3)>0.36 || [5,6,5,7,6,5][k2%6]!==5) continue;
      const d=Math.abs(z-TL.pitch/2-6); if(d<pd){ pd=d; pick=k2; } } }
  let k=0;
  for(let z=TL.stallZ1; z-TL.pitch>=TL.stallZ0; z-=TL.pitch, k++){
    // the stall's centre line, from the aisle edge into the stall
    const z0=z-TL.pitch/2;
    TRUCK_STALLS.push({k:k, x0:TL.aisle0, z0:z0, dx:dx, dz:dz, yaw:yaw});
    const h=hash2(k*1.9, 7.3);
    if(h>0.36) continue;
    const kind=[5,6,5,7,6,5][k%6];
    const walk=k===pick;
    const m=buildVehicleMesh(kind, TRUCK_PAINTS[(k*3+1)%TRUCK_PAINTS.length],
                             ["#d8d0c8","#d0cbc3","#c9c9c4","#d6d1c9"][k%4], walk?1:k%2, walk?{open:true}:undefined);
    const S=m.spec, back=1.2-S.tail;            // tail sits 1.2 m off the aisle edge
    const cx=TL.aisle0+dx*back, cz=z0+dz*back;
    m.g.position.set(cx, PAVE_T, cz);
    m.g.rotation.y=yaw;
    scene.add(m.g);
    WHEEL_POOL.register({g:m.g, lod:m.lod, spin:0}, S);
    if(m.lamps) for(const A of m.lamps.amber){
      const lm=new T.Mesh(new T.PlaneGeometry(0.10,0.06), RIG_MARKER.lens); lm.position.copy(A.p); lm.lookAt(A.p.clone().add(A.n)); m.g.add(lm);
      const sp=new T.Sprite(RIG_MARKER.glow); sp.scale.set(0.5,0.5,1); sp.position.copy(A.p).addScaledVector(A.n,0.05); m.g.add(sp);
    }
    if(kind===6) REEFERS.push({x:cx+dx*2.5, z:cz+dz*2.5});
    TRUCK_STALLS[TRUCK_STALLS.length-1].taken=true;
    if(walk) Object.assign(WALKIN, {g:m.g, S:S, x:cx, z:cz, yaw:yaw, stall:k, row:1});
    // a 23 m rig at an angle is one box turned with it (06), its own width, so the 1.6 m between
    // two rigs is somewhere a driver can walk (the walk-in's trailer is hollow: 10b gives it walls)
    { const t0=walk?3.6:S.tail, mid=(t0+S.nose)/2;
      addColOB(cx+dx*mid, cz+dz*mid, yaw, S.hw+0.03, (S.nose-t0)/2, PAVE_T, PAVE_T+S.ht); }
  }
})();
