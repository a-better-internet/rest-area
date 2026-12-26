/* REST AREA · 14mn-cabins.js
   Maple Cove Cabins (round 63): on along the shore past Lakeshore Fun Park, a row of eight small gabled cabins facing
   the water over a falling lawn, a concrete walk on a stone shore wall in front of them, the guest dock, three larger
   lodges in a second row, the office, and the lot at the west end.

   Everything is set out by EAST.north.cove (04): the site, the level ground (level), the stretch of shore with the wall
   (front: x0..x1, wz the wall's lake face), and the lane in from the fun park's road (lane.w down its west side, lane.s
   along behind it; 14md paves those to x 969 in its union, this file the rest as one surface). The ground is RING_COVE
   (4 m) under its own 8 m shell (EAST.ccan); 04 dredges the bed out in front of the wall and eases it back into the
   natural shore past either end.

   A cabin (cabin()) is built gable to the lake: siding walls round their openings (14mk's run), a pine liner, a pine
   ceiling vaulted to the ridge, a red roof; inside, the front room (sofa, slate table, TV, a kitchen corner, a pine table
   with benches), and behind a partition the bunk room and the bath. A deck across the front with a picnic table and
   two Adirondacks, steps down to the lawn. Between the cabins, columnar arborvitae. The lodges are shut up (their glass
   dark) and the office has its clerk at the counter.

   It is built with 14mk's kit (cabinsBuild(K), called from 14mk like 14ml's funParkBuild), so its pieces merge with
   that file's detail meshes. CABINS holds its routes (tools/walk.js), lamps (updateCabins, from 14's updateLife),
   seats and the dock. */
const CABINS={routes:{}, lamps:[], cabins:[], seats:[], dock:null};
function cabinsBuild(K){
  if(typeof EAST==="undefined" || !EAST.north || !EAST.north.cove) return;
  const V=EAST.north.cove, Y=EDIN.y, LY=K.LY, q=_trng(6363);
  const {B, RB, C, CN, S, ent, say, sign, gy, run, ME, CH, GL, GLW}=K;
  const WT=0.16, PINE="#c49c6c", PINEd="#b08a5c", TRIM="#d2c6aa", ROOF="#8e3a2c", DARK="#2e2622", BANK="THE SHORE WALL DROPS INTO THE LAKE HERE";
  const WY=LAKESIDE.WY, DY=LAKESIDE.DY, RW=Y-1.3, WALKY=RW+0.15;
  const W=(x0, x1, z0, z1)=>addCol(x0, x1, z0, z1, -40, 300);
  const WL=(ax, az, bx2, bz)=>{ const L=Math.hypot(bx2-ax, bz-az), n=Math.max(1, Math.ceil(L/1.5)); for(let k=0;k<n;k++){ const t0=k/n, t1=(k+1)/n, x0=ax+(bx2-ax)*t0, z0=az+(bz-az)*t0, x1=ax+(bx2-ax)*t1, z1=az+(bz-az)*t1;
    W(Math.min(x0, x1)-0.4, Math.max(x0, x1)+0.4, Math.min(z0, z1)-0.4, Math.max(z0, z1)+0.4); } };
  /* (round 65) the liner: knotty pine, tongue and groove. Boards 10.4 cm a course (sixteen to the 1.67 m the walls' uvs
     repeat over), each its own light or dark, a V groove and its shadow at each joint, the grain drawn along it, a few small
     knots, the butt joints staggered. It is nearly grey: the colour (PINE, a honey tone) is the vertex colour's, so the
     walls read as varnished pine and not the orange of the picnic tables' stain */
  const KNOTTY=(function(){ const N=512, c=cvs(N, N), x=c.getContext("2d"), r=_trng(6564), bh=N/16;
    x.fillStyle="rgb(214,206,192)"; x.fillRect(0, 0, N, N);
    for(let k=0;k<16;k++){ const y=k*bh, joints=[r()*N*0.6, N*0.4+r()*N*0.6];
      for(let j=0;j<=joints.length;j++){ const a=j ? joints[j-1] : 0, b=j<joints.length ? joints[j] : N, t=0.88+r()*0.2;
        x.fillStyle="rgba("+(200*t|0)+","+(186*t|0)+","+(164*t|0)+",0.9)"; x.fillRect(a, y, b-a, bh); }
      for(let g=0;g<11;g++){ const gy=y+2+r()*(bh-4), dk=r()<0.6; x.strokeStyle=dk ? "rgba(110,80,50,"+(0.10+r()*0.14).toFixed(2)+")" : "rgba(250,240,220,0.10)";
        x.lineWidth=0.6+r()*1.0; x.beginPath(); x.moveTo(0, gy); x.bezierCurveTo(N*0.33, gy+(r()-0.5)*5, N*0.66, gy+(r()-0.5)*5, N, gy); x.stroke(); }
      for(let n=0;n<(r()<0.55 ? 1 : 2);n++){ const kx=r()*N, ky=y+bh*(0.3+r()*0.4), kr=3+r()*4;
        const gk=x.createRadialGradient(kx, ky, 0, kx, ky, kr*1.8); gk.addColorStop(0, "rgba(70,40,18,0.75)"); gk.addColorStop(0.45, "rgba(110,70,36,0.45)"); gk.addColorStop(1, "rgba(120,80,40,0)");
        x.fillStyle=gk; x.beginPath(); x.ellipse(kx, ky, kr*1.8, kr*1.1, 0, 0, 7); x.fill(); }
      for(const jx of joints){ x.fillStyle="rgba(60,40,20,0.45)"; x.fillRect(jx, y, 1.5, bh); }
      x.fillStyle="rgba(50,32,16,0.55)"; x.fillRect(0, y+bh-2, N, 2); x.fillStyle="rgba(255,245,225,0.22)"; x.fillRect(0, y, N, 1.2); }
    const t=_tex(c); t.anisotropy=4; return t; })();
  bucketOf("cabinpine", ()=>new T.MeshStandardMaterial({map:KNOTTY, roughness:0.62}));
  // the floors: pine boards and the baths' tile, each one mesh for every cabin
  const FLOORS={pine:[], tile:[]};
  const floorTex=(kind)=>{ const t=signTex(256, 256, (c, w, h)=>{
      if(kind==="pine"){ c.fillStyle="#a2743e"; c.fillRect(0, 0, w, h); const r=_trng(17);
        for(let k=0;k<10;k++){ const y=k*h/10; c.fillStyle=k%3 ? "rgba(60,30,0,0.07)" : "rgba(255,230,190,0.07)"; c.fillRect(0, y, w, h/10); c.fillStyle="rgba(40,20,0,0.35)"; c.fillRect(0, y+h/10-1.4, w, 1.4); c.fillRect((r()*w)|0, y, 1.4, h/10);
          for(let g=0;g<7;g++){ c.fillStyle="rgba(90,50,10,0.13)"; c.fillRect(0, y+2+r()*(h/10-4), w, 0.8); } for(let n=0;n<2;n++){ c.fillStyle="rgba(70,40,10,0.35)"; c.beginPath(); c.ellipse(r()*w, y+h/20, 3, 1.6, 0, 0, 6.3); c.fill(); } } }
      else { c.fillStyle="#9a968a"; c.fillRect(0, 0, w, h); c.strokeStyle="rgba(50,48,44,0.4)"; c.lineWidth=2; for(let i=0;i<=8;i++){ c.beginPath(); c.moveTo(i*32, 0); c.lineTo(i*32, h); c.moveTo(0, i*32); c.lineTo(w, i*32); c.stroke(); } } });
    t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=4; return t; };
  const buildFloors=()=>{ for(const kind in FLOORS){ if(!FLOORS[kind].length) continue; const rpt=kind==="pine" ? 1.6 : 0.45, lift=kind==="tile" ? 1 : 0, P=[], UV=[], I=[];
      for(const [x0, x1, z0, z1, F] of FLOORS[kind]){ const y=F+0.012+0.005*lift, b=P.length/3;
        P.push(x0, y, z0,  x1, y, z0,  x1, y, z1,  x0, y, z1); UV.push(x0/rpt, -z0/rpt,  x1/rpt, -z0/rpt,  x1/rpt, -z1/rpt,  x0/rpt, -z1/rpt); I.push(b, b+2, b+1, b, b+3, b+2); }
      const g=new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
      const m=new T.Mesh(g, new T.MeshStandardMaterial({map:floorTex(kind), roughness:0.6, polygonOffset:true, polygonOffsetFactor:-1-lift, polygonOffsetUnits:-2-2*lift}));
      m.receiveShadow=true; m.matrixAutoUpdate=false; m.updateMatrix(); scene.add(m); } };
  // a gable triangle across x from a to b at the base y0, apex at (xm, y1), extruded from z to z+d
  const gable=(bk, a, b, y0, xm, y1, z, d, col)=>{ const sh=new T.Shape(); sh.moveTo(a, y0); sh.lineTo(b, y0); sh.lineTo(xm, y1); sh.lineTo(a, y0);
    const g=new T.ExtrudeGeometry(sh, {depth:d, bevelEnabled:false});
    // (round 67: its uvs are the shape's metres; the walls' boards repeat over 1.67 m (wallBox's 0.6), so the gable's are scaled to match)
    const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i, uv.getX(i)*0.6, uv.getY(i)*0.6);
    push(bk, g, 0, 0, z, 0, col); };

  /* ================================================================ a cabin ================================================================ */
  // (cx: its middle across; ZF: the front wall's face, toward the lake; Wd across, D deep; kind: "cabin", "lodge", "office")
  const CURT=["#7a3c32", "#4e6448", "#8a7450", "#3e5468", "#6a4a5a"];
  const cabin=(n, cx, ZF, Wd, D, sid, kind)=>{
    const X0=cx-Wd/2, X1=cx+Wd/2, ZB=ZF-D, ZM=(ZF+ZB)/2, FL=Y+0.55, EH=FL+(kind==="lodge" ? 2.7 : 2.5), RISE=Wd*0.29, RG=EH+RISE, th=Math.atan(RISE/(Wd/2)), tn=Math.tan(th);
    const open=kind!=="lodge", IN={x0:X0+WT, x1:X1-WT, z0:ZB+WT, z1:ZF-WT}, name=kind==="office" ? "MAPLE COVE CABINS · THE OFFICE" : kind==="lodge" ? "MAPLE COVE CABINS · LODGE "+n : "MAPLE COVE CABINS · CABIN "+n;
    // the foundation, block to the floor
    wallBox("concrete", X0-0.04, X1+0.04, ZB-0.04, ZF+0.04, Y-0.3, FL, "#7e7a72", 0.6, FL);
    // the openings: the glass door between two windows onto the lake, a window each side, and at the back the bunk room's and the bath's
    const OPF=kind==="lodge" ? [] : [[cx-2.2, cx-1.0, FL+0.95, FL+2.05, "win"],[cx-0.5, cx+0.5, FL, FL+2.12, "door"],[cx+1.0, cx+2.2, FL+0.95, FL+2.05, "win"]];
    const OPB=kind==="cabin" ? [[cx-2.5, cx-1.5, FL+1.05, FL+2.0, "win"],[cx+1.75, cx+2.35, FL+1.5, FL+2.0, "win"]] : [];
    const OPS=open ? [[ZF-2.4, ZF-1.0, FL+0.95, FL+2.05, "win"]] : [];
    run("siding", "x", ZF-WT, ZF, X0-0.012, X1+0.012, FL-0.15, EH, OPF, sid, true, 2, FL);
    run("siding", "x", ZB, ZB+WT, X0-0.012, X1+0.012, FL-0.15, EH, OPB, sid, true, 2, FL);
    run("siding", "z", X1-WT, X1, ZB+WT, ZF-WT, FL-0.15, EH+0.002, OPS, sid, true, 2, FL);
    run("siding", "z", X0, X0+WT, ZB+WT, ZF-WT, FL-0.15, EH+0.002, OPS, sid, true, 2, FL);
    // the gables, front and back, and a louvred vent in each
    gable("siding", X0, X1, EH, cx, RG-0.06, ZF-WT, WT, sid); gable("siding", X0, X1, EH, cx, RG-0.06, ZB, WT, sid);
    for(const [z, s] of [[ZF, 1],[ZB, -1]]){ if(kind!=="office" || s<0){ B(0.5, 0.36, 0.03, cx, EH+RISE*0.5, z+s*0.025, TRIM); for(let k=0;k<4;k++) B(0.42, 0.03, 0.02, cx, EH+RISE*0.5-0.12+k*0.08, z+s*0.045, "#5a4e40"); }
      B(Wd+0.08, 0.14, 0.03, cx, EH, z+s*0.025, TRIM); }
    // the roof: two slabs of red tile, the ridge cap, the fascias along the eaves, the barge boards up the gables
    { const OV=0.4, run2=Wd/2+OV, L=run2/Math.cos(th), Lz=D+0.8;
      for(const s of [1, -1]){ const ex=cx+s*run2, ey=RG-run2*tn, mx=(cx+ex)/2, my=(RG+ey)/2, nx=s*Math.sin(th), ny=Math.cos(th);
        push("shingle", boxGeo(L, 0.12, Lz+(s<0 ? 0.014 : 0)), mx-nx*0.06, my-ny*0.06, ZM, 0, ROOF, 0, -s*th);
        B(0.04, 0.2, Lz+0.04, ex+s*0.03, ey-0.12, ZM, TRIM);
        C(0.06, Lz, ex+s*0.1, ey-0.2, ZM, "#6a6a62", 10, Math.PI/2, 0, 0);
        for(const z of [ZM+Lz/2+0.03, ZM-Lz/2-0.03]){ const a=V3(ex, ey-0.02, z+(s<0 ? 0.012 : 0)*Math.sign(z-ZM)), b=V3(cx, RG+0.02, z), d=b.clone().sub(a), Lr=d.length();
          ME.push({geo:boxGeo(0.2, Lr, 0.04), matrix:new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(V3(0,1,0), d.normalize()), V3(1,1,1)), color:new T.Color(TRIM)}); } }
      B(0.36, 0.1, Lz+0.06, cx, RG+0.03, ZM, "#6a2a20"); }
    // the corner boards, and the trim round every opening (proud of the siding), the glass set back in the wall, a sill under each window
    for(const [x, z] of [[X0, ZB],[X1, ZB],[X0, ZF],[X1, ZF]]) B(0.14, EH-FL+0.15-0.014, 0.14, x, (FL-0.15+EH-0.014)/2, z, TRIM);
    const OPall={s:OPF, n:OPB, e:OPS, w:OPS};
    for(const [k, ops] of Object.entries(OPall)) for(const o of ops){ const xw=(k==="s" || k==="n"), sg=(k==="s" || k==="e") ? 1 : -1, F=k==="s" ? ZF : k==="n" ? ZB : k==="e" ? X1 : X0;
      for(const [p, q2] of [[o[0]-0.06, o[0]-0.004],[o[1]+0.004, o[1]+0.06]]) xw ? B(q2-p, o[3]-o[2]+0.06, 0.03, (p+q2)/2, (o[2]+o[3]+0.06)/2, F+sg*0.015, TRIM) : B(0.03, o[3]-o[2]+0.06, q2-p, F+sg*0.015, (o[2]+o[3]+0.06)/2, (p+q2)/2, TRIM);
      xw ? B(o[1]-o[0]+0.16, 0.08, 0.04, (o[0]+o[1])/2, o[3]+0.044, F+sg*0.02, TRIM) : B(0.04, 0.08, o[1]-o[0]+0.16, F+sg*0.02, o[3]+0.044, (o[0]+o[1])/2, TRIM);
      if(o[4]==="win"){ xw ? push("glass", planeGeo(o[1]-o[0]-0.02, o[3]-o[2]-0.02, 0), (o[0]+o[1])/2, (o[2]+o[3])/2, F-sg*0.08, k==="s" ? 0 : Math.PI, "#ffffff")
                           : push("glass", planeGeo(o[1]-o[0]-0.02, o[3]-o[2]-0.02, 0), F-sg*0.08, (o[2]+o[3])/2, (o[0]+o[1])/2, k==="e" ? Math.PI/2 : -Math.PI/2, "#ffffff");
        xw ? B(o[1]-o[0]+0.12, 0.05, 0.12, (o[0]+o[1])/2, o[2]-0.034, F+sg*0.04, TRIM) : B(0.12, 0.05, o[1]-o[0]+0.12, F+sg*0.04, o[2]-0.034, (o[0]+o[1])/2, TRIM);
        // the curtains: brown panels either side, on a rod, inside the room in front of the stool
        if(open){ const inF=F-sg*(WT+0.165), lw=0.3, h0=o[2]-0.12, h1=o[3]+0.1, cc=CURT[n%CURT.length];
          // (round 65: each panel gathered in three folds, every other one forward, in the cabin's own cloth)
          for(const e of [o[0]-0.1+lw/2, o[1]+0.1-lw/2]) for(let f2=0;f2<3;f2++){ const ee=e+(f2-1)*0.098, dz=(f2%2 ? -0.014 : 0.006)*sg, c2=f2%2 ? cc : _shade(cc, 0.86, 0.86, 0.86);
            xw ? B(0.108, h1-h0-f2*0.002, 0.03, ee, (h0+h1)/2, inF+dz, c2) : B(0.03, h1-h0-f2*0.002, 0.108, inF+dz, (h0+h1)/2, ee, c2); }
          xw ? C(0.012, o[1]-o[0]+0.34, (o[0]+o[1])/2, h1+0.04, inF, "#3a3a36", 6, 0, 0, Math.PI/2) : C(0.012, o[1]-o[0]+0.34, inF, h1+0.04, (o[0]+o[1])/2, "#3a3a36", 6, Math.PI/2, 0, 0); } } }
    // the deck across the front: boards, a band, posts down to the ground, rails either side and across the front past the steps
    const DZ0=ZF+0.04, DZ1=ZF+2.6, DYk=FL-0.03, DX0=X0-0.1, DX1=X1+0.1;
    { const nb=Math.floor((DZ1-DZ0)/0.15); for(let k=0;k<nb;k++) B(DX1-DX0, 0.04, 0.135, cx, DYk-0.02, DZ0+(k+0.5)*(DZ1-DZ0)/nb, k%4 ? "#8a7458" : "#7c684e");
      B(DX1-DX0+0.06, 0.2, 0.05, cx, DYk-0.14, DZ1+0.025, "#6a5840"); for(const x of [DX0-0.03, DX1+0.03]) B(0.05, 0.2, DZ1-DZ0, x, DYk-0.14, (DZ0+DZ1)/2, "#6a5840");
      for(const x of [DX0+0.1, cx-0.75, cx+0.75, DX1-0.1]){ const g=gy(x, DZ1-0.1); B(0.12, DYk-0.04-g+0.1, 0.12, x, (DYk-0.04+g-0.1)/2, DZ1-0.1, "#5e4e3a"); }
      addFlat(DX0, DX1, DZ0, DZ1, DYk);
      const post=(x, z)=>{ B(0.09, 0.95, 0.09, x, DYk+0.475, z, "#7a6650"); B(0.13, 0.04, 0.13, x, DYk+0.97, z, "#6a5840"); };
      for(const x of [DX0+0.057, DX1-0.057]){ post(x, DZ1-0.05); post(x, (DZ0+DZ1)/2); B(0.06, 0.05, DZ1-DZ0-0.1, x, DYk+0.9, (DZ0+DZ1)/2-0.025, "#7a6650"); B(0.04, 0.04, DZ1-DZ0-0.1, x, DYk+0.12, (DZ0+DZ1)/2-0.025, "#7a6650");
        for(let z=DZ0+0.12; z<DZ1-0.1; z+=0.13) B(0.035, 0.74, 0.035, x, DYk+0.5, z, "#86705a");
        addCol(x-0.06, x+0.06, DZ0, DZ1, DYk, DYk+1.0); }
      for(const [a, b] of [[DX0+0.05, cx-0.75],[cx+0.75, DX1-0.05]]){ post(a===DX0+0.05 ? cx-0.75 : cx+0.75, DZ1-0.05); B(b-a-0.06, 0.05, 0.06, (a+b)/2, DYk+0.9, DZ1-0.05, "#7a6650"); B(b-a-0.06, 0.04, 0.04, (a+b)/2, DYk+0.12, DZ1-0.05, "#7a6650");
        for(let x=a+0.13; x<b-0.08; x+=0.13) B(0.035, 0.74, 0.035, x, DYk+0.5, DZ1-0.05, "#86705a");
        addCol(a, b, DZ1-0.11, DZ1+0.01, DYk, DYk+1.0); }
      // the steps down to the lawn, a riser every 18 cm
      const g1=gy(cx, DZ1+1.4), nr=Math.max(2, Math.ceil((DYk-g1)/0.18)), rh=(DYk-g1)/nr, rn=1.4/nr;
      for(let k=1;k<nr;k++){ const top=DYk-k*rh; B(1.4, top-g1+0.1, rn+0.02, cx, (top+g1-0.1)/2, DZ1+(k-0.5)*rn, "#8a7458"); }
      for(const x of [cx-0.72, cx+0.72]) B(0.05, 0.3, 1.5, x, (DYk+g1)/2-0.05, DZ1+0.7, "#6a5840");
      addRamp(cx-0.7, cx+0.7, DZ1, DZ1+1.4, "z", DZ1, DZ1+1.4, DYk, g1); }
    // (round 65) a lantern on the wall by the door, and the stove's pipe up through the roof's east slope with its collar and cap
    { const lx=cx+0.76, ly=FL+1.86; B(0.13, 0.22, 0.03, lx, ly, ZF+0.017, DARK); B(0.03, 0.03, 0.1, lx, ly+0.06, ZF+0.07, DARK);
      B(0.11, 0.025, 0.11, lx, ly-0.09, ZF+0.12, DARK); B(0.13, 0.03, 0.13, lx, ly+0.075, ZF+0.12, DARK); CN(0.02, 0.08, 0.06, lx, ly+0.115, ZF+0.12, DARK);
      for(const [ox, oz] of [[-0.048, -0.048],[0.048, -0.048],[-0.048, 0.048],[0.048, 0.048]]) B(0.012, 0.15, 0.012, lx+ox, ly-0.005, ZF+0.12+oz, DARK);
      S(0.035, lx, ly-0.01, ZF+0.12, "#f4e2b8", GLW);
      const px=cx+Wd*0.24, pz=ZM-D*0.18, ry=RG-(px-cx)*tn;
      C(0.085, 1.0, px, ry+0.44, pz, "#3e3e3a", 14); C(0.15, 0.04, px, ry+0.012, pz, "#4a4a44", 16, 0, 0, -th);
      CN(0.03, 0.17, 0.09, px, ry+1.0, pz, "#34342f", 14); for(const a of [0, 1.57, 3.14, 4.71]) B(0.012, 0.07, 0.012, px+Math.cos(a)*0.1, ry+0.93, pz+Math.sin(a)*0.1, "#34342f"); }
    // inside: the floor, the pine liner, the vaulted pine ceiling to a ridge beam
    if(open){
      const OL=ops=>ops.map(o=>[o[0]-0.008, o[1]+0.008, o[2]-0.008, o[3]+0.008, o[4]]);
      run("cabinpine", "x", IN.z1-0.02, IN.z1, IN.x0, IN.x1, FL, EH-0.06, OL(OPF), PINE, false, -1, FL);
      run("cabinpine", "x", IN.z0, IN.z0+0.02, IN.x0, IN.x1, FL, EH-0.06, OL(OPB), PINE, false, 1, FL);
      run("cabinpine", "z", IN.x1-0.02, IN.x1, IN.z0+0.03, IN.z1-0.03, FL, EH-0.072, OL(OPS), PINE, false, -1, FL);
      run("cabinpine", "z", IN.x0, IN.x0+0.02, IN.z0+0.03, IN.z1-0.03, FL, EH-0.072, OL(OPS), PINE, false, 1, FL);
      gable("cabinpine", IN.x0, IN.x1, EH-0.06, cx, RG-0.15, IN.z1-0.02, 0.02, PINE); gable("cabinpine", IN.x0, IN.x1, EH-0.06, cx, RG-0.15, IN.z0, 0.02, PINE);
      // (the ceiling's top runs 17 cm under the roof's line, so it meets the side liners just under their tops and clears the roof's underside)
      for(const s of [-1, 1]){ const xa=s<0 ? IN.x0+0.005 : cx, xb=s<0 ? cx : IN.x1-0.005, L=Math.abs(xb-xa)/Math.cos(th), xm=(xa+xb)/2, yt=RG-0.172-Math.abs(xm-cx)*tn;
        push("cabinpine", boxGeo(L, 0.025, IN.z1-IN.z0-0.02, 0.6), xm, yt-0.0125/Math.cos(th), ZM, 0, PINEd, 0, -s*th); }
      B(0.14, 0.2, IN.z1-IN.z0-0.01, cx, RG-0.172-0.09, ZM, "#8a6234");
      for(const z of [ZM-D*0.25, ZM+D*0.25]){ const y=RG-0.172-(Wd/2-WT-0.3)*tn; B(Wd-2*WT-0.06, 0.12, 0.1, cx, y-0.12, z, "#8a6234"); }
      /* (round 65) the finish inside: a casing round every opening on the liner's face, 16 mm back from the opening's edge (the bake
         grows the liner's cut edges a few mm), its head 3 mm proud of its legs, the legs sunk into it), a stool and an apron under each window, and a baseboard round the room, stopped at the door's
         casing; an x wall's 2 mm taller than a z wall's, the z walls' ends sunk in the x walls' boards */
      { const CAS="#a88054", BASE="#8a6440";
        const faces={s:[IN.z1-0.02, -1, OPF], n:[IN.z0+0.02, 1, OPB], e:[IN.x1-0.02, -1, OPS], w:[IN.x0+0.02, 1, OPS]};
        for(const k in faces){ const [fc, sg, ops]=faces[k], xw=(k==="s" || k==="n"), at=fc+sg*0.014;
          const bxw=(a, b, y0, y1, d, off)=>{ const m=(a+b)/2, w=b-a; xw ? B(w, y1-y0, d, m, (y0+y1)/2, at+sg*(off||0), CAS) : B(d, y1-y0, w, at+sg*(off||0), (y0+y1)/2, m, CAS); };
          for(const o of ops){ const win=o[4]==="win", lo=win ? o[2]-0.07 : FL+0.004;
            bxw(o[0]-0.086, o[0]-0.016, lo, o[3]+0.06, 0.028); bxw(o[1]+0.016, o[1]+0.086, lo, o[3]+0.06, 0.028);
            bxw(o[0]-0.1, o[1]+0.1, o[3]+0.016, o[3]+0.112, 0.034, 0.003);
            if(win){ const sm=(o[0]+o[1])/2, sw2=o[1]-o[0]+0.2;
              xw ? B(sw2, 0.03, 0.1, sm, o[2]-0.011, fc+sg*0.05, CAS) : B(0.1, 0.03, sw2, fc+sg*0.05, o[2]-0.011, sm, CAS);
              bxw(o[0]-0.06, o[1]+0.06, o[2]-0.12, o[2]-0.028, 0.02); } }
          // the baseboard
          const lo0=xw ? IN.x0+0.02 : IN.z0+0.035, hi0=xw ? IN.x1-0.02 : IN.z1-0.035, hb=xw ? 0.112 : 0.11, segs=[];
          let u=lo0; for(const o of ops.filter(o=>o[4]==="door").sort((m, n2)=>m[0]-n2[0])){ segs.push([u, o[0]-0.08]); u=o[1]+0.08; } segs.push([u, hi0]);
          for(const [a, b] of segs) if(b-a>0.05){ const m=(a+b)/2, bat=fc+sg*0.011;
            xw ? B(b-a, hb, 0.022, m, FL+hb/2+0.003, bat, BASE) : B(0.022, hb, b-a, bat, FL+hb/2+0.003, m, BASE); } } }
      addZone(X0, X1, ZB, ZF, FL-0.5, RG, name, true);
      addFlat(IN.x0, IN.x1, IN.z0, IN.z1, FL);
      addFlat(cx-0.5, cx+0.5, ZF-WT-0.02, ZF+0.06, FL);
      makeDoor(XF(cx-0.48, ZF-WT/2, 0), 0, FL+0.01, 0, name, true, 0, "store", 0x6a4a2a);
      const Lm={x:cx, y:EH+0.3, z:ZM+0.8, color:0xffe2c0, intensity:0.7, dist:9, decay:1.5, indoor:true, vol:[X0, X1, ZB, ZF+3.5, FL-1, RG+1]}; LAMPS.push(Lm);
      // the hanging light under the ridge
      C(0.008, 0.6, cx, RG-0.172-0.5, ZM+0.8, "#2a2a2a", 6); CN(0.07, 0.2, 0.16, cx, RG-0.172-0.85, ZM+0.8, "#3a3228", 14); S(0.06, cx, RG-0.172-0.94, ZM+0.8, "#f4e8c8", GLW);
    }
    else {
      // shut up: the glass is dark behind the trim on every face, a door panel at the front
      const pane=(x, z, w, h, y, ry)=>{ const fx=Math.sin(ry), fz=Math.cos(ry); push("tint", boxGeo(w, h, 0.02), x+fx*0.02, y, z+fz*0.02, ry, "#ffffff");
        B(w+0.12, 0.06, 0.08, x+fx*0.04, y-h/2-0.04, z+fz*0.04, TRIM, ry); B(w+0.1, 0.05, 0.04, x+fx*0.025, y+h/2+0.035, z+fz*0.025, TRIM, ry);
        for(const e of [-1, 1]) B(0.05, h+0.04, 0.04, x+fx*0.025+Math.cos(ry)*e*(w/2+0.035), y, z+fz*0.025-Math.sin(ry)*e*(w/2+0.035), TRIM, ry); };
      for(const x of [cx-2.6, cx+2.6]) pane(x, ZF, 1.4, 1.2, FL+1.5, 0);
      pane(cx, ZF, 1.6, 1.0, EH+RISE*0.3, 0);
      for(const z of [ZF-2.2, ZF-D+2.2]) for(const [x, ry] of [[X1, Math.PI/2],[X0, -Math.PI/2]]) pane(x, z, 1.2, 1.1, FL+1.5, ry);
      for(const x of [cx-2.2, cx+2.2]) pane(x, ZB, 1.0, 1.0, FL+1.55, Math.PI);
      B(1.0, 2.1, 0.05, cx, FL+1.05, ZF+0.035, "#5a3a26"); B(0.06, 0.06, 0.04, cx+0.36, FL+1.0, ZF+0.075, "#b8944a");
      addZone(X0, X1, ZB, ZF, FL-0.5, RG, name);
    }
    return {cx:cx, X0:X0, X1:X1, ZF:ZF, ZB:ZB, ZM:ZM, FL:FL, EH:EH, RG:RG, IN:IN, DYk:DYk, DZ1:DZ1, name:name}; };

  /* ---- the furniture of a cabin's rooms ---- */
  const furnish=(Cb, n)=>{ const {cx, IN, FL, ZF}=Cb, ZP=ZF-4.4, BED="#5a6a7a";
    // the partitions: across behind the front room, with the bunk room's and the bath's doors, and between those two rooms
    run("cabinpine", "x", ZP-0.05, ZP+0.05, IN.x0+0.005, IN.x1-0.005, FL, Cb.EH-0.08, [[cx-2.2, cx-1.28, FL, FL+2.06, "door"],[cx+1.3, cx+2.22, FL, FL+2.06, "door"]], PINE, true, 0, FL);
    run("cabinpine", "z", cx+0.9, cx+1.0, IN.z0+0.005, ZP, FL, Cb.EH-0.08, [], PINE, true, 0, FL);
    for(const [x0, x1] of [[cx-2.2, cx-1.28],[cx+1.3, cx+2.22]]) for(const s of [-1, 1]){
      for(const x of [x0-0.035, x1+0.035]) B(0.06, 2.1, 0.02, x, FL+1.05, ZP+s*0.075, PINEd); B(x1-x0+0.13, 0.07, 0.02, (x0+x1)/2, FL+2.095, ZP+s*0.075, PINEd); }
    makeDoor(XF(cx-2.18, ZP, 0), 0, FL+0.01, 0, "CABIN "+n+" · THE BUNK ROOM", true, 0, "closet", 0xa8743c);
    makeDoor(XF(cx+1.32, ZP, 0), 0, FL+0.01, 0, "CABIN "+n+" · THE BATH", true, 0, "closet", 0xa8743c);
    FLOORS.pine.push([IN.x0, IN.x1, ZP, IN.z1, FL], [IN.x0, cx+0.9, IN.z0, ZP, FL]); FLOORS.tile.push([cx+1.0, IN.x1, IN.z0, ZP, FL]);
    // the front room: the TV on the partition over its stand, the sofa facing it, the slate table between
    B(1.06, 0.62, 0.05, cx, FL+1.4, ZP+0.09, "#141618"); push("lk_tv", planeGeo(0.98, 0.55, 0), cx, FL+1.4, ZP+0.118, 0, "#ffffff");
    RB(1.2, 0.5, 0.4, cx, FL+0.25, ZP+0.26, DARK, 0, 0.02); addCol(cx-0.6, cx+0.6, ZP+0.06, ZP+0.46, FL, FL+0.5);
    { const sx=cx-0.35, sz=ZF-1.6, col=["#5a4a3e","#4a5a4a","#6a4e3a","#4e4a5a"][n%4];
      RB(1.5, 0.42, 0.84, sx, FL+0.21, sz, col, 0, 0.06); RB(1.5, 0.5, 0.22, sx, FL+0.62, sz+0.33, col, 0, 0.07);
      for(const e of [-1, 1]) RB(0.18, 0.6, 0.9, sx+e*0.77, FL+0.3, sz, col, 0, 0.06);
      for(const e of [-0.35, 0.35]) RB(0.68, 0.1, 0.6, sx+e, FL+0.465, sz-0.08, col, 0, 0.04);
      addCol(sx-0.86, sx+0.86, sz-0.45, sz+0.45, FL, FL+0.45); addCol(sx-0.86, sx+0.86, sz+0.2, sz+0.45, FL, FL+0.87);
      for(const e of [-0.35, 0.35]) CABINS.seats.push(addSeat(sx+e, sz-0.05, FL, 0, "THE SOFA"));
      B(1.0, 0.04, 0.5, sx, FL+0.42, ZP+1.35, "#3a3e42"); for(const [a, b] of [[-0.44, -0.2],[0.44, -0.2],[-0.44, 0.2],[0.44, 0.2]]) B(0.05, 0.4, 0.05, sx+a, FL+0.2, ZP+1.35+b, "#2a2420");
      addCol(sx-0.5, sx+0.5, ZP+1.1, ZP+1.6, FL, FL+0.44); }
    // the kitchen corner on the right wall: the fridge by the partition, a counter with a sink and two burners, cupboards over it
    { const xr=IN.x1, x=xr-0.32;
      RB(0.64, 1.6, 0.68, x, FL+0.8, ZP+0.43, "#b4ae9e", 0, 0.03); B(0.03, 0.3, 0.03, x-0.335, FL+1.2, ZP+0.65, "#8a8a84");
      addCol(xr-0.66, xr, ZP+0.06, ZP+0.8, FL, FL+1.6);
      B(0.6, 0.86, 1.2, x+0.02, FL+0.43, ZP+1.45, PINEd); B(0.64, 0.04, 1.24, x, FL+0.88, ZP+1.45, "#4a4640");
      B(0.36, 0.02, 0.4, x, FL+0.905, ZP+1.65, "#8a8d90", 0, CH); C(0.08, 0.02, x, FL+0.91, ZP+1.15, "#2a2a2a", 12);
      B(0.34, 0.6, 1.2, xr-0.18, FL+1.75, ZP+1.45, PINEd);
      addCol(xr-0.64, xr, ZP+0.84, ZP+2.06, FL, FL+0.9); }
    // the pine table by the front window, a bench each side
    { const tx=IN.x1-0.75, tz=ZF-0.95;
      B(0.72, 0.05, 1.1, tx, FL+0.74, tz, PINE); for(const [a, b] of [[-0.3, -0.48],[0.3, -0.48],[-0.3, 0.48],[0.3, 0.48]]) B(0.06, 0.72, 0.06, tx+a, FL+0.36, tz+b, PINEd);
      addCol(tx-0.36, tx+0.36, tz-0.55, tz+0.55, FL, FL+0.76);
      for(const [e, yaw] of [[-0.6, -Math.PI/2],[0.52, Math.PI/2]]){ B(0.28, 0.05, 1.0, tx+e, FL+0.44, tz, PINE); for(const b of [-0.4, 0.4]) B(0.24, 0.42, 0.05, tx+e, FL+0.21, tz+b, PINEd);
        addCol(tx+e-0.14, tx+e+0.14, tz-0.5, tz+0.5, FL, FL+0.44); CABINS.seats.push(addSeat(tx+e, tz, FL, yaw, "THE PINE TABLE")); } }
    // a floor lamp in the corner by the door, a rag rug, a print on the left wall
    C(0.012, 1.5, IN.x0+0.3, FL+0.75, ZF-WT-0.3, "#2a2a2a", 6); CN(0.12, 0.18, 0.24, IN.x0+0.3, FL+1.55, ZF-WT-0.3, "#d8c8a0", 14); addCol(IN.x0+0.18, IN.x0+0.42, ZF-WT-0.42, ZF-WT-0.18, FL, FL+1.7);
    push("rn_rug", boxGeo(1.6, 0.012, 1.0), cx-0.3, FL+0.026, ZP+1.35, 0, ["#7a4a3a","#4a5a6a","#6a6a3a","#5a3a4a"][n%4]);
    // (round 67: it hung at ZP+2.4, square over the side window, and from inside the window read as a pinkish board over its lower half;
    //  now it is clear of the window's casing, behind it, toward the partition)
    { const pz=ZF-2.4-0.06-0.35-0.4; B(0.03, 0.5, 0.7, IN.x0+0.05, FL+1.5, pz, "#3a3a32"); B(0.02, 0.42, 0.62, IN.x0+0.075, FL+1.5, pz, ["#6a8a9a","#8a7a5a","#5a7a5a","#9a7a6a"][n%4]); }
    // the bunk room: the metal bunk along the back wall, its mattresses and blankets, a ladder; a dark dresser by the partition
    { const bx0=IN.x0+0.02, bx1=bx0+2.02, bz=IN.z0+0.47, MET="#3a3e44";
      for(const x of [bx0+0.03, bx1-0.03]) for(const z of [bz-0.44, bz+0.44]) B(0.04, 1.75, 0.04, x, FL+0.875, z, MET, 0, CH);
      for(const y of [0.32, 1.22]){ for(const z of [bz-0.44, bz+0.44]) B(2.0, 0.05, 0.04, (bx0+bx1)/2, FL+y, z, MET, 0, CH);
        RB(1.9, 0.14, 0.84, (bx0+bx1)/2, FL+y+0.1, bz, "#c8bea8", 0, 0.04); RB(1.4, 0.05, 0.86, (bx0+bx1)/2+0.24, FL+y+0.19, bz, y<1 ? BED : "#7a3a2a", 0, 0.02);
        RB(0.36, 0.1, 0.5, bx0+0.26, FL+y+0.22, bz, "#d4ccb8", 0, 0.04); }
      for(const x of [bx0+0.03, bx1-0.03]) B(0.04, 0.3, 0.88, x, FL+1.55, bz, MET, 0, CH);
      for(const x of [bx1-0.47, bx1-0.13]) B(0.03, 1.36, 0.03, x, FL+0.68, bz+0.5, MET, 0, CH); for(let k=0;k<4;k++) B(0.34, 0.03, 0.04, bx1-0.3, FL+0.5+k*0.28, bz+0.5, MET, 0, CH);
      addCol(bx0, bx1, bz-0.47, bz+0.47, FL, FL+0.45); addCol(bx0, bx1, bz-0.47, bz+0.47, FL+1.15, FL+1.75);
      CABINS.seats.push(addSeat(bx0+1.1, bz+0.22, FL, Math.PI, "THE BOTTOM BUNK"));
      const dx=cx+0.62, dz=IN.z0+1.0; RB(0.46, 0.9, 0.9, dx, FL+0.45, dz, "#3a2a20", 0, 0.02);
      for(let k=0;k<3;k++) for(const e of [-0.2, 0.2]){ B(0.02, 0.22, 0.36, dx-0.24, FL+0.2+k*0.27, dz+e, "#2e221a"); B(0.03, 0.03, 0.08, dx-0.26, FL+0.2+k*0.27, dz+e, "#9a8a6a"); }
      addCol(dx-0.24, dx+0.24, dz-0.46, dz+0.46, FL, FL+0.92); }
    // the bath: the shower in the back corner (a curtain), the toilet under the window, the basin, a mirror
    { const x0=cx+1.0, x1=IN.x1, z0=IN.z0;
      B(0.92, 0.06, 0.92, x0+0.52, FL+0.03, z0+0.48, "#b8b2a2"); C(0.01, 1.0, x0+0.48, FL+2.0, z0+0.95, "#8a8d90", 6, 0, 0, Math.PI/2); C(0.01, 0.97, x0+0.98, FL+2.0, z0+0.475, "#8a8d90", 6, Math.PI/2, 0, 0); B(0.9, 1.8, 0.02, x0+0.52, FL+1.08, z0+0.95, "#6a8a8a");   // (round 67: an L of rod into the back wall; it hung in the air)
      addCol(x0, x0+0.98, z0, z0+0.96, FL, FL+2.0);
      RB(0.4, 0.42, 0.56, x1-0.5, FL+0.21, z0+0.3, "#c4beae", 0, 0.08); RB(0.38, 0.4, 0.18, x1-0.5, FL+0.6, z0+0.1, "#c4beae", 0, 0.04); addCol(x1-0.7, x1-0.3, z0, z0+0.58, FL, FL+0.6);
      RB(0.42, 0.14, 0.5, x1-0.26, FL+0.8, ZP-0.6, "#c4beae", 0, 0.05); C(0.05, 0.66, x1-0.26, FL+0.39, ZP-0.6, "#c4beae", 12);
      push("mirror", planeGeo(0.48, 0.6, 0), x1-0.045, FL+1.5, ZP-0.6, -Math.PI/2, "#ffffff"); addCol(x1-0.47, x1, ZP-0.85, ZP-0.35, FL, FL+0.88);
      LAMPS.push({x:(x0+x1)/2, y:Cb.EH-0.3, z:(z0+ZP)/2, color:0xfff0d8, intensity:0.45, dist:4, decay:1.8, indoor:true, vol:[x0, x1, z0, ZP, FL-0.5, Cb.RG]}); }
    // the deck's picnic table, and two Adirondacks looking at the lake
    { const y=Cb.DYk, tx=cx+1.75, tz=Cb.DZ1-1.2;
      B(1.5, 0.05, 0.72, tx, y+0.74, tz, "#8a6a48"); for(const e of [-0.55, 0.55]){ B(0.06, 0.78, 0.06, tx+e, y+0.38, tz-0.25, "#6a5038", 0); B(0.06, 0.78, 0.06, tx+e, y+0.38, tz+0.25, "#6a5038"); }
      addCol(tx-0.75, tx+0.75, tz-0.36, tz+0.36, y, y+0.76);
      for(const [e, yaw] of [[0.6, 0], [-0.6, Math.PI]]){ B(1.5, 0.05, 0.26, tx, y+0.45, tz+e, "#8a6a48"); for(const a of [-0.6, 0.6]) B(0.05, 0.45, 0.22, tx+a, y+0.225, tz+e, "#6a5038");
        addCol(tx-0.75, tx+0.75, tz+e-0.13, tz+e+0.13, y, y+0.45); for(const a of [-0.38, 0.38]) CABINS.seats.push(addSeat(tx+a, tz+e, y, yaw, "THE PICNIC TABLE")); }
      for(const ax of [cx-2.05, cx-1.05]) adirondack(ax, Cb.DZ1-1.0, y, Math.PI, ["#3a6a5a","#8a3a2a","#c8a040","#4a5a7a"][(n+(ax<cx-1.5 ? 0 : 1))%4]); } };

  // an Adirondack chair: the seat sloping back, the tall slatted back leaning away, wide flat arms (yaw: the seat's, so it faces (-sin yaw, -cos yaw))
  const adirondack=(x, z, y, yaw, col)=>{ const fx=-Math.sin(yaw), fz=-Math.cos(yaw), rx=Math.cos(yaw), rz=-Math.sin(yaw);
    const P=(f, r, h)=>[x+fx*f+rx*r, y+h, z+fz*f+rz*r];
    for(let k=0;k<5;k++){ const r=-0.24+k*0.12, [a, b, c]=P(0.02, r, 0.36); ent(boxGeo(0.09, 0.03, 0.5), a, b, c, col, 0.16, yaw, 0); }
    for(let k=0;k<5;k++){ const r=-0.22+k*0.11, [a, b, c]=P(-0.4, r, 0.72); ent(boxGeo(0.09, 0.72, 0.025), a, b, c, col, 0.38, yaw, 0); }
    for(const s of [-1, 1]){ const [a, b, c]=P(0.0, s*0.34, 0.6); ent(boxGeo(0.12, 0.025, 0.72), a, b, c, col, 0, yaw, 0);
      for(const f of [0.26, -0.18]){ const [p, q2, r2]=P(f, s*0.33, 0.29); ent(boxGeo(0.05, 0.58, 0.05), p, q2, r2, col, 0, yaw, 0); } }
    addColOB(x, z, yaw, 0.4, 0.42, y, y+0.4);
    CABINS.seats.push(addSeat(x+fx*0.02, z+fz*0.02, y, yaw, "THE ADIRONDACK CHAIR", false, 0.76)); };
  // a columnar arborvitae, tall and narrow, dark: 07's own tree (round 67: it was a smooth lathe cone), its collider here
  const arbor=(x, z, h)=>{ const g0=gy(x, z); q(); q();                       // (the two draws the cone took, so the stream after is as it was)
    FOREST.plant("arbor", x, z, {scale:h/6, y:g0-0.05, solid:false}); addCol(x-0.32, x+0.32, z-0.32, z+0.32, g0-0.5, g0+h); };

  /* ================================================================ the cabins, the lodges, the office ================================================================ */
  const SID=["#c8a878","#c88a6e","#b89a74","#c4927a"];
  for(let i=0;i<8;i++){ const Cb=cabin(i+1, 1112+i*22, -2118, 6.0, 7.2, SID[i%4], "cabin"); furnish(Cb, i+1); CABINS.cabins.push(Cb); }
  for(let i=0;i<7;i++){ const x=1123+i*22; arbor(x, -2117.6, 5.4+q()*0.8); arbor(x, -2121.8, 5.8+q()*0.8); arbor(x-0.4, -2125.6, 5.2+q()*0.8); }
  for(const x of [1104.4, 1273.6]) for(const z of [-2117.8, -2122.0]) arbor(x, z, 5.2+q()*0.8);
  const LOD=[]; for(const [k, x] of [[1, 1130],[2, 1189],[3, 1248]]) LOD.push(cabin(k, x, -2140, 9.0, 8.0, SID[(k+1)%4], "lodge"));
  const OFF=cabin(0, 1074, -2150, 6.0, 7.2, "#b8946e", "office");
  // the office's counter across the room, the rack of brochures, the bench by the window, the clock
  { const {cx, IN, FL}=OFF, zc=IN.z0+2.6;
    FLOORS.pine.push([IN.x0, IN.x1, IN.z0, IN.z1, FL]);
    B(3.4, 1.05, 0.6, cx-0.6, FL+0.525, zc, PINEd); B(3.5, 0.05, 0.7, cx-0.6, FL+1.07, zc, "#4a3a2e"); addCol(cx-2.3, cx+1.1, zc-0.3, zc+0.3, FL, FL+1.1);
    B(0.4, 0.3, 0.3, cx-1.6, FL+1.25, zc, "#2a2a2e"); B(0.24, 0.05, 0.32, cx+0.4, FL+1.12, zc, "#d4ccb8");
    B(0.6, 1.5, 0.3, IN.x1-0.4, FL+0.75, IN.z1-1.8, PINEd); for(let k=0;k<4;k++) for(let e=0;e<3;e++) B(0.14, 0.22, 0.02, IN.x1-0.58+e*0.18, FL+0.5+k*0.3, IN.z1-1.64, ["#5a8a6a","#c8803a","#3a6a9a","#a84a3a"][(k+e)%4]);
    addCol(IN.x1-0.7, IN.x1-0.1, IN.z1-1.95, IN.z1-1.65, FL, FL+1.5);
    B(0.4, 0.05, 1.3, IN.x0+0.3, FL+0.45, IN.z1-1.7, PINE); B(0.36, 0.44, 1.2, IN.x0+0.3, FL+0.22, IN.z1-1.7, PINEd); addCol(IN.x0, IN.x0+0.5, IN.z1-2.35, IN.z1-1.05, FL, FL+0.46);
    CABINS.seats.push(addSeat(IN.x0+0.3, IN.z1-1.7, FL, -Math.PI/2, "THE OFFICE BENCH"));
    C(0.18, 0.04, cx-0.6, FL+2.0, IN.z0+0.055, "#e0d4b4", 20, Math.PI/2, 0, 0); B(0.02, 0.12, 0.012, cx-0.6, FL+2.04, IN.z0+0.085, "#1a1a1a");
    B(0.03, 0.7, 1.0, IN.x0+0.05, FL+1.55, IN.z0+2.2, "#3a3a32"); B(0.02, 0.62, 0.92, IN.x0+0.075, FL+1.55, IN.z0+2.2, "#5a7a8a");
    // its sign in the gable over the door, on a board proud of it
    B(2.3, 0.62, 0.05, cx, OFF.EH+0.5, OFF.ZF+0.06, "#2e3e30");
    sign(2.2, 0.54, (c, w, h)=>{ c.fillStyle="#2e3e30"; c.fillRect(0, 0, w, h); c.strokeStyle="#c8b880"; c.lineWidth=h*0.05; c.strokeRect(h*0.07, h*0.07, w-h*0.14, h*0.86);
      say(c, "OFFICE · CHECK IN", w/2, h/2, w*0.78, h*0.42, "#e0d4a8", "700", "Georgia, serif"); }, cx, OFF.EH+0.5, OFF.ZF+0.1, 0, false, 520); }

  /* ================================================================ the shore: the walk on its wall, its lamps and benches ================================================================ */
  const FX0=V.front.x0, FX1=V.front.x1, WZ=V.wz, GX0=1188.2, GX1=1189.8;
  bx("concrete", FX1-FX0, WALKY-(WY-0.8), WZ-0.6-(WZ-4.0), (FX0+FX1)/2, (WALKY+WY-0.8)/2, (WZ-0.6+WZ-4.0)/2, 0.5, 0, "#a8a49a");
  for(const [a, b] of [[FX0-0.4, GX0],[GX1, FX1+0.4]]) bx("concrete", b-a, RW+0.38-(WY-1.5), 0.7, (a+b)/2, (RW+0.38+WY-1.5)/2, WZ-0.35, 0.5, 0, "#7e7a70");
  bx("concrete", GX1-GX0, WALKY-0.02-(WY-1.5), 0.62, (GX0+GX1)/2, (WALKY-0.02+WY-1.5)/2, WZ-0.31, 0.5, 0, "#a8a49a");
  for(const x of [FX0-0.2, FX1+0.2]) bx("concrete", 0.4, RW+0.395-(WY-1.5), 4.2, x, (RW+0.395+WY-1.5)/2, WZ-2.1, 0.5, 0, "#7e7a70");
  addFlat(FX0, FX1, WZ-4.0, WZ-0.6, WALKY); addFlat(GX0, GX1, WZ-0.7, WZ+0.05, WALKY-0.02);
  for(const [a, b] of [[FX0-0.4, GX0],[GX1, FX1+0.4]]){ const n=Math.ceil((b-a)/2); for(let k=0;k<n;k++){ const x0=a+(b-a)*k/n, x1=a+(b-a)*(k+1)/n; W(x0, x1, WZ-0.7, WZ+0.1).msg=BANK; } }
  for(const x of [FX0-0.4, FX1+0.4]) W(x-0.25, x+0.25, WZ-4.2, WZ+0.1).msg=BANK;
  // the natural shore beyond either end of the wall, followed where the ground goes under the water
  { const shoreZ=(x)=>{ let z=-2140; while(z<-2040 && gy(x, z)>WY+0.08) z+=0.25; return z; };
    const shoreXf=(z)=>{ let x=990; while(x<1200 && Terrain.lakeSD(x, z)>1.5) x+=0.25; return x; };
    let px=shoreXf(-2070), pz=-2070;
    for(let x=Math.ceil(px)+1.5; x<FX0-1.5; x+=1.5){ const z=shoreZ(x)-0.6; if(z<pz+0.5){ WL(px, pz, x, z); px=x; pz=z; } }
    WL(px, pz, FX0-0.4, WZ-0.3);
    let ex=FX1+0.4, ez=WZ-0.3; for(let x=FX1+1.5; x<=V.site.x1+0.1; x+=1.5){ const z=shoreZ(x)-0.6; WL(ex, ez, x, z); ex=x; ez=z; } }
  // the lamps along the walk's back edge, the benches facing the water between them
  const lamp=(x, z, g, h)=>{ C(0.06, h, x, g+h/2, z, "#2a2e2a", 10); S(0.2, x, g+h+0.1, z, "#e8dcb8", GLW); CN(0.22, 0.05, 0.14, x, g+h+0.3, z, "#2a2e2a", 12);
    addCol(x-0.1, x+0.1, z-0.1, z+0.1, g-0.5, g+h);
    const Lm={x:x, y:g+h-0.1, z:z, color:0xffe0b0, intensity:0, dist:16, decay:1.4}; LAMPS.push(Lm); CABINS.lamps.push(Lm); };
  for(const x of [1106, 1144, 1178, 1200, 1234, 1268]) lamp(x, WZ-3.7, WALKY, 3.2);
  const bench=(x, z, y, yaw, label)=>{ const fx=-Math.sin(yaw), fz=-Math.cos(yaw), rx=Math.cos(yaw), rz=-Math.sin(yaw);
    for(let k=0;k<4;k++) ent(boxGeo(1.6, 0.035, 0.09), x-fx*(0.14-k*0.1), y+0.45, z-fz*(0.14-k*0.1), "#7a5e40", 0, yaw, 0);
    for(const h of [0.58, 0.86]) ent(boxGeo(1.6, 0.1, 0.03), x-fx*0.25, y+h, z-fz*0.25, "#7a5e40", 0.12, yaw, 0);
    for(const e of [-0.7, 0.7]){ ent(boxGeo(0.05, 0.45, 0.4), x+rx*e, y+0.225, z+rz*e, "#2a2e2a", 0, yaw, 0); ent(boxGeo(0.05, 0.6, 0.05), x+rx*e-fx*0.25, y+0.72, z+rz*e-fz*0.25, "#2a2e2a", 0, yaw, 0); }
    addColOB(x, z, yaw, 0.82, 0.22, y, y+0.46);
    for(const e of [-0.4, 0.4]) CABINS.seats.push(addSeat(x+rx*e, z+rz*e, y, yaw, label)); };
  for(const x of [1124, 1160, 1220, 1252]) bench(x, WZ-3.2, WALKY, Math.PI, "THE BENCH ON THE WALK");

  /* ================================================================ the dock: the gangway down off the walk, the pier, the T ================================================================ */
  { const GZ0=WZ+0.05, GZ1=WZ+6.0, PZ1=GZ1+19.0, TZ1=PZ1+2.6, TX0=1183.0, TX1=1195.0, PX0=1187.8, PX1=1190.2;
    // the gangway: one sloped run of boards on two stringers, a handrail each side
    { const L=Math.hypot(GZ1-GZ0, WALKY-DY), a=Math.atan2(WALKY-DY, GZ1-GZ0), zm=(GZ0+GZ1)/2, ym=(WALKY+DY)/2;
      ent(boxGeo(GX1-GX0, 0.05, L), (GX0+GX1)/2, ym-0.03, zm, "#8a7458", a, 0, 0);
      for(const x of [GX0-0.03, GX1+0.03]){ ent(boxGeo(0.06, 0.2, L), x, ym-0.12, zm, "#5a4a36", a, 0, 0); ent(boxGeo(0.05, 0.05, L), x, ym+0.9, zm, "#8a8d90", a, 0, 0, CH);
        for(let k=0;k<=3;k++){ const t=k/3, z=GZ0+(GZ1-GZ0)*t, y=WALKY+(DY-WALKY)*t; B(0.04, 0.9, 0.04, x, y+0.45, z, "#8a8d90", 0, CH); }
        addColOB(x, zm, 0, 0.05, (GZ1-GZ0)/2, Math.min(WALKY, DY)-0.5, Math.max(WALKY, DY)+1.0); }
      addRamp(GX0, GX1, GZ0, GZ1, "z", GZ0, GZ1, WALKY-0.02, DY); }
    const deck=(x0, x1, z0, z1)=>{ LAKESIDE.docks.push({x0:x0, x1:x1, z0:z0, z1:z1, y:DY}); addFlat(x0, x1, z0, z1, DY);
      const al=(x1-x0)>(z1-z0), nb=Math.floor((al ? x1-x0 : z1-z0)/0.16);
      for(let k=0;k<nb;k++){ const t=(k+0.5)/nb; al ? B(0.145, 0.05, z1-z0, x0+(x1-x0)*t, DY-0.025, (z0+z1)/2, k%5 ? "#8a7a62" : "#7a6a54") : B(x1-x0, 0.05, 0.145, (x0+x1)/2, DY-0.025, z0+(z1-z0)*t, k%5 ? "#8a7a62" : "#7a6a54"); }
      for(const sd of [0, 1]) al ? B(x1-x0, 0.2, 0.08, (x0+x1)/2, DY-0.15, sd ? z1+0.04 : z0-0.04, "#5a4a36") : B(0.08, 0.2, z1-z0, sd ? x1+0.04 : x0-0.04, DY-0.15, (z0+z1)/2, "#5a4a36"); };
    deck(PX0, PX1, GZ1, PZ1); deck(TX0, TX1, PZ1, TZ1);
    const piling=(x, z)=>{ const bed=Math.min(gy(x, z), WY-0.5); C(0.12, DY+0.6-bed, x, (DY+0.6+bed)/2, z, "#5a4a36", 12); C(0.13, 0.04, x, DY+0.62, z, "#4a3a2a", 12); addCol(x-0.13, x+0.13, z-0.13, z+0.13, DY-1.2, DY+0.62); };
    for(let z=GZ1+2.0; z<PZ1-0.5; z+=4.0) for(const x of [PX0-0.16, PX1+0.16]) piling(x, z);
    for(const x of [TX0, TX0+4.0, TX1-4.0, TX1]) for(const z of [PZ1-0.16, TZ1+0.16]) if(Math.abs(x-(PX0+PX1)/2)>2) piling(x, z);
    for(let x=TX0+1.2; x<TX1-1; x+=3.0) if(Math.abs(x-(PX0+PX1)/2)>1.6) B(0.3, 0.04, 0.06, x, DY+0.06, TZ1-0.12, "#8a8d90", 0, CH);
    { const Ed=(x0, x1, z0, z1)=>addCol(x0, x1, z0, z1, DY-1.2, DY+0.9);
      Ed(PX0-0.07, PX0+0.07, GZ1, PZ1); Ed(PX1-0.07, PX1+0.07, GZ1, PZ1);
      Ed(TX0, PX0, PZ1-0.07, PZ1+0.07); Ed(PX1, TX1, PZ1-0.07, PZ1+0.07); Ed(TX0, TX1, TZ1-0.07, TZ1+0.07);
      Ed(TX0-0.07, TX0+0.07, PZ1, TZ1); Ed(TX1-0.07, TX1+0.07, PZ1, TZ1); }
    addZone(TX0, TX1, WZ, TZ1, WY-1, WY+6, "MAPLE COVE CABINS · THE DOCK");
    // the sign at the T's end, its posts behind it from the water; a lamp on a post
    { const z=TZ1-0.1, x=(TX0+TX1)/2+3.0; for(const e of [-0.9, 0.9]) B(0.1, 1.6, 0.1, x+e, DY+0.8, z-0.1, "#5a4a36"); addCol(x-0.96, x+0.96, z-0.16, z-0.04, DY-0.5, DY+1.6);
      B(1.86, 0.66, 0.06, x, DY+1.25, z-0.02, "#3a2a22");
      sign(1.8, 0.56, (c, w, h)=>{ c.fillStyle="#3a2a22"; c.fillRect(0, 0, w, h); say(c, "MAPLE COVE CABINS", w/2, h*0.38, w*0.8, h*0.32, "#e0cfa0", "800", "Georgia, serif"); say(c, "GUEST DOCK · NO WAKE", w/2, h*0.75, w*0.78, h*0.16, "#d4c4a4", "700"); },
        x, DY+1.25, z+0.02, 0, false, 520);
      const lx=TX0+0.3, lz=TZ1-0.3; C(0.05, 2.3, lx, DY+1.15, lz, "#2a2a2e", 8); S(0.11, lx, DY+2.35, lz, "#2a2a2e");
      push("rn_glow", new T.SphereGeometry(0.08, 10, 8), lx, DY+2.25, lz, 0, "#ffffff");
      const Lm={x:lx, y:DY+2.1, z:lz, color:0xffd8a0, intensity:0, dist:10, decay:1.6, mothy:true}; LAMPS.push(Lm); CABINS.lamps.push(Lm);
      addCol(lx-0.07, lx+0.07, lz-0.07, lz+0.07, DY-0.5, DY+2.4); }
    CABINS.dock={x0:PX0, x1:PX1, tx0:TX0, tx1:TX1, z0:GZ1, z1:TZ1, tz0:PZ1, y:DY};
    // a canoe and two kayaks on a rack on the walk by the gangway
    { const x=GX0-6.0, z=WZ-3.45, y=WALKY;
      for(const dx of [-1.3, 1.3]){ B(0.08, 1.2, 0.08, x+dx, y+0.6, z-0.45, "#5a4a36"); B(0.08, 1.2, 0.08, x+dx, y+0.6, z+0.45, "#5a4a36"); for(const h of [0.42, 0.82]) B(0.08, 0.06, 1.0, x+dx, y+h, z, "#5a4a36"); }
      [["#3a6a3a", 0.5, 0.42],["#c86a2a", 0.88, 0.3],["#2a6aa8", 0.88, -0.3]].forEach(([col, h, dz], i)=>ent(new T.SphereGeometry(0.5, 16, 8).scale(i ? 3.6 : 4.4, i ? 0.3 : 0.5, i ? 0.55 : 0.8), x, y+h+0.08, z+(i ? dz : 0), col));
      addCol(x-1.5, x+1.5, z-0.5, z+0.5, y, y+1.2); } }

  /* ================================================================ the ground: the drive, the lot, the walks ================================================================ */
  const L=V.lane, DR=V.drive, LT=V.lot, TC={x:1284, z:-2168.5};
  push("lotpave", sdPaveGeo(sdUnion([SD_rect(969, L.s.x1, L.s.z0, L.s.z1), SD_rect(DR.x0, DR.x1, DR.z0, DR.z1), SD_rect(LT.x0, LT.x1, LT.z0, LT.z1), SD_ellipse(TC.x, TC.z, 8.5, 8.5)], 3),
    969, 1294, -2194, -2158, 0.5, 3), 0, LY, 0, 0, "#9a9a96"); walkOn("lotpave");      // (its rounded corners are past the rects: walkable as drawn, 06)
  for(const b of [[L.w.x0, L.w.x1, L.w.z0, L.w.z1],[L.s.x0, L.s.x1, L.s.z0, L.s.z1],[DR.x0, DR.x1, DR.z0, DR.z1],[LT.x0, LT.x1, LT.z0, LT.z1],[TC.x-6, TC.x+6, TC.z-6, TC.z+6]]) addPaveRect(b[0], b[1], b[2], b[3], LY-PAVE_T);  // (round 67: at the lot's drawn top, LY, not 1.5 cm under it)
  for(let i=0;i<=14;i++){ const x=LT.x0+1.4+i*2.7; stripe(x, LT.z0+0.6, x, LT.z0+5.6, 0.1, WHITE_LINE, LY); }
  if(typeof parked==="function"){ for(const [k, c, i] of [[0, "#4a5a6a", 0],[2, "#7a3a2a", 2],[1, "#5a5a52", 3],[0, "#2a4a3a", 6],[2, "#a8a090", 9],[1, "#3a2a2a", 12]]) parked(k, c, LT.x0+2.75+i*2.7, LT.z0+3.1, Math.PI, Y);
    }
  // the walks: from the drive past the office to the cabins, along between the rows, out to each deck's steps, and down to the shore walk
  { const sd=sdUnion([SD_rect(1088.6, 1090.4, -2165.2, -2129.0), SD_rect(1088.6, 1270, -2133.0, -2131.2), SD_rect(1066, 1090.4, -2146.2, -2144.6)]
        .concat([0,1,2,3,4,5,6,7].map(i=>SD_rect(1112+i*22+3.35, 1112+i*22+4.8, -2131.6, -2112.7)))
        .concat([0,1,2,3,4,5,6,7].map(i=>SD_rect(1112+i*22-0.8, 1112+i*22+4.8, -2114.1, -2112.7))).concat([SD_rect(1101.0, 1103.4, -2131.6, -2108.4)]), 1.0);
    const g=sdPaveGeo(sd, 1060, 1272, -2166, -2108, 0.25, 0.66), P=g.attributes.position;
    for(let k=0;k<P.count;k++) P.setY(k, gy(P.getX(k), P.getZ(k))-Y+0.042);
    push("walkflat", g, 0, Y, 0, 0, "#b4b0a4"); }
  // (the walks follow the ground, 4.2 cm over it; you stand on their face as drawn, 06's walkTopAt)

  /* ================================================================ signs ================================================================ */
  const tsign=(w, h, x, z, ry, y0, draw)=>{ const fx=Math.sin(ry), fz=Math.cos(ry), g=gy(x, z);
    B(w+0.1, h+0.1, 0.05, x-fx*0.03, g+y0, z-fz*0.03, "#3a2a22", ry);
    sign(w, h, draw, x+fx*0.01, g+y0, z+fz*0.01, ry, false, Math.round(w*240));
    for(const e of [-w/2-0.12, w/2+0.12]){ const px=x+Math.cos(ry)*e-fx*0.03, pz=z-Math.sin(ry)*e-fz*0.03; B(0.14, y0+h/2+0.2, 0.14, px, g+(y0+h/2+0.2)/2, pz, "#5a4a36", ry); addCol(px-0.08, px+0.08, pz-0.08, pz+0.08, g-0.5, g+y0+h/2+0.2); }
    B(w+0.5, 0.12, 0.18, x-fx*0.03, g+y0+h/2+0.12, z-fz*0.03, "#5a4a36", ry); };
  const face=(c, w, h, sub)=>{ c.fillStyle="#3a2a22"; c.fillRect(0, 0, w, h); c.strokeStyle="#c8a868"; c.lineWidth=h*0.04; c.strokeRect(h*0.07, h*0.07, w-h*0.14, h*0.86);
    c.fillStyle="#7a3a2c"; c.beginPath(); c.moveTo(w*0.5, h*0.12); c.lineTo(w*0.42, h*0.3); c.lineTo(w*0.58, h*0.3); c.fill();
    say(c, "MAPLE COVE CABINS", w/2, h*0.5, w*0.78, h*0.24, "#e8d8a8", "800", "Georgia, serif"); say(c, sub, w/2, h*0.76, w*0.74, h*0.13, "#d8c8a0", "700"); };
  tsign(2.4, 1.0, 918.6, -2068.6, 0, 1.2, (c, w, h)=>face(c, w, h, "CABINS · LODGES · GUEST DOCK"));
  tsign(2.4, 1.0, 1049.5, -2162.0, -Math.PI/2, 1.2, (c, w, h)=>face(c, w, h, "OFFICE · GUEST PARKING"));

  /* ================================================================ the walls of the world, the trees ================================================================ */
  WL(1046, -2176, 1046, V.site.z0); WL(1046, V.site.z0, V.site.x1, V.site.z0); WL(V.site.x1, V.site.z0, V.site.x1, EAST.point.woods.z0);      // (round 67: open south of that onto Loon Point's woods, 14mp)
  addZone(V.site.x0, V.site.x1, V.site.z0, -2100, Y-6, Y+30, "MAPLE COVE CABINS");
  addZone(FX0, FX1, WZ-4.2, WZ+0.1, WY-1, WY+6, "MAPLE COVE CABINS · THE SHORE WALK");
  addZone(L.w.x0, L.w.x1, L.w.z0, L.w.z1-4, Y-4, Y+20, "THE LANE TO MAPLE COVE"); addZone(L.s.x0, L.s.x1, L.s.z0, L.s.z1, Y-4, Y+20, "THE LANE TO MAPLE COVE");
  if(typeof FOREST!=="undefined"){ const rq=_trng(6464);
    const tree=(sp, x, z, s)=>{ if(Terrain.lakeSD(x, z)<3.5) return; if(FOREST.plant(sp, x, z, {scale:s})===false) return; const r0=0.24*s, g=gy(x, z); addCol(x-r0, x+r0, z-r0, z+r0, g-0.5, g+6); };
    const row=(x0, z0, x1, z1, nx, nz, deps)=>{ const Ln=Math.hypot(x1-x0, z1-z0), n=Math.max(1, Math.round(Ln/6.4));
      for(let k=0;k<=n;k++) for(const [dep, sp] of deps){ if(rq()<0.15) continue;
        const t=(k+rq()*0.6)/n, x=x0+(x1-x0)*t+nx*(dep+rq()*2.2), z=z0+(z1-z0)*t+nz*(dep+rq()*2.2);
        tree(sp || (rq()<0.35 ? "hemlock" : rq()<0.45 ? "pine" : "hard"), x, z, 0.85+rq()*0.4); } };
    const D4=[[1.8, "edge"],[6.5, null],[11.5, null],[16.5, null]];
    row(1046, V.site.z0, V.site.x1, V.site.z0, 0, -1, D4); row(1046, -2176, 1046, V.site.z0, -1, 0, D4.slice(0, 3));   // (round 67: no east row, Loon Point's woods carry on from it, 14mp)
    // shade on the lawns between the rows and by the lot; hemlocks behind the lodges
    for(const [x, z] of [[1102.0, -2136.0],[1160.0, -2136.4],[1218.0, -2136.2],[1276.0, -2136.0],[1098.0, -2182.0],[1050.5, -2186.0],[1280.0, -2186.0]]) tree(rq()<0.6 ? "lawn" : "edge", x, z, 0.9+rq()*0.25);
    for(const x of [1112, 1150, 1170, 1208, 1229, 1266]) tree("hemlock", x+rq()*2, -2158.6+rq()*1.2, 0.8+rq()*0.3); }

  /* ================================================================ the people ================================================================ */
  if(typeof crowdGroup==="function"){ const G=crowdGroup("maple cove cabins", 1180, -2130, 150), rr=_trng(6565);
    const Lk=(o)=>Object.assign({h:1.0, skin:SKINS[(rr()*5)|0], hair:HAIRS[(rr()*6)|0], shirt:"#5a5a5a", pants:"#2a2e3a", shoes:"#2a2a2a"}, o);
    // a family at cabin 3's picnic table on the deck
    { const Cb=CABINS.cabins[2], tx=Cb.cx+1.75, tz=Cb.DZ1-1.2, y=Cb.DYk;
      crowdAdd(G, {look:Lk({shirt:"#3a6a8a", pants:"#4a4a3a"}), x:tx-0.38, z:tz+0.6, y:y, yaw:Math.PI, mode:"sit", sitY:0.505, held:"can", drink:true, sway:0.3});
      crowdAdd(G, {look:Lk({female:true, long:true, hairStyle:"pony", shirt:"#a84a4a"}), x:tx+0.38, z:tz+0.6, y:y, yaw:Math.PI, mode:"sit", sitY:0.505, held:"cup", drink:true, sway:0.3});
      crowdAdd(G, {look:Lk({h:0.78, shirt:"#d8a840", pants:"#3a4a6a"}), x:tx, z:tz-0.6, y:y, yaw:0, mode:"sit", sitY:0.505, sway:0.6}); }
    // a man in an Adirondack on cabin 6's deck, looking at the lake
    { const Cb=CABINS.cabins[5]; crowdAdd(G, {look:Lk({shirt:"#6a7a5a", cap:"#2a3a5a", hairStyle:"recede", hair:HAIRS[4]}), x:Cb.cx-2.05, z:Cb.DZ1-1.0, y:Cb.DYk, yaw:0, mode:"sit", sitY:0.42, held:"can", drink:true, sway:0.3}); }
    // the fisherman out on the T
    { const D=CABINS.dock; crowdAdd(G, {look:Lk({shirt:"#8a6a4a", pants:"#5c5a52", cap:"#4a5a3a", beard:"#6b4a2b"}), x:D.tx0+2.0, z:D.z1-0.9, y:D.y, yaw:0, mode:"stand", job:"fish", held:"rod"}); }
    // a woman on a bench on the walk
    crowdAdd(G, {look:Lk({female:true, long:true, hairStyle:"long", shirt:"#4a6a6a"}), x:1160-0.4, z:WZ-3.2, y:WALKY, yaw:0, mode:"sit", sitY:0.52, sway:0.4});
    // a couple walking the shore walk, end to end and back
    for(const [o, fem] of [[0, false],[0.9, true]]) crowdAdd(G, {look:Lk(fem ? {female:true, long:true, shirt:"#c88a6a"} : {shirt:"#3a4a5a"}), mode:"walk",
      path:[[1104+o, WZ-1.5-o*0.4, WALKY],[1186, WZ-1.5-o*0.4, WALKY],[1284-o, WZ-1.5-o*0.4, WALKY, 3],[1186, WZ-2.1+o*0.4, WALKY],[1104+o, WZ-2.1+o*0.4, WALKY, 2]], loop:true, yAt:()=>WALKY, speed:0.8});
    // the clerk behind the office's counter
    crowdAdd(G, {look:Lk({female:true, shirt:"#2e4a3a", hairStyle:"bun", hair:HAIRS[2]}), x:OFF.cx-0.9, z:OFF.IN.z0+1.9, y:OFF.FL, yaw:0, mode:"stand", sway:0.4}); }

  /* ================================================================ the routes, the floors ================================================================ */
  { const Cb=CABINS.cabins[2], cx=Cb.cx, ZF=Cb.ZF, ZP=ZF-4.4, FL=Cb.FL, D=CABINS.dock;
    CABINS.routes["maple cove: the lane from the fun park's road to the office's deck"]=[[912.0, -2066.0],[912.0, -2168.5],[1060.0, -2168.5],[1080.0, -2168.5],[1089.5, -2160.0],[1089.5, -2145.4],[1074.0, -2145.4],[1074.0, -2146.6],[1074.0, -2147.9]];
    CABINS.routes["maple cove: into the office to the counter"]=[[1074.0, -2147.9],[1074.0, -2149.6],[1074.0, -2150.8],[1074.0, -2153.4]];
    CABINS.routes["maple cove: the walk between the rows to cabin 3's steps and up onto its deck"]=[[1089.5, -2132.1],[cx+4.1, -2132.1],[cx+4.1, -2113.4],[cx, -2113.4],[cx, Cb.DZ1+0.4],[cx, Cb.DZ1-0.4]];
    CABINS.routes["maple cove: in cabin 3's door, past the sofa, into the bunk room"]=[[cx, Cb.DZ1-0.6],[cx, ZF+0.5],[cx, ZF-0.5],[cx, ZF-0.75],[cx-1.74, ZF-0.75],[cx-1.74, ZP+0.6],[cx-1.74, ZP-0.6],[cx-1.74, ZP-1.1]];
    CABINS.routes["maple cove: in cabin 3's door to the bath"]=[[cx, ZF+0.5],[cx, ZF-0.5],[cx, ZF-0.75],[cx+0.93, ZF-0.75],[cx+0.93, ZP+1.0],[cx+1.76, ZP+0.6],[cx+1.76, ZP-0.6]];
    CABINS.routes["maple cove: down the lawn to the shore walk and out the dock to the T"]=[[cx+4.1, -2113.4],[1187.5, -2110.0],[1189.0, -2106.0],[1189.0, WZ+0.4],[1189.0, D.z0+1.0],[1189.0, D.tz0+1.2],[D.tx0+1.0, D.tz0+1.2]];
    CABINS.routes["maple cove: along the shore walk end to end"]=[[1101.5, WZ-1.5],[1290.5, WZ-1.5],[1290.5, WZ-2.2],[1101.5, WZ-2.2]]; }
  buildFloors();
}
/* the walk's lamps after dark, the dock's lamp with them */
function updateCabins(dt, dark){ if(!CABINS.lamps.length) return; const v=smoothstep(0.3, 0.6, dark); for(const L of CABINS.lamps) L.intensity=v*(L.mothy ? 0.9 : 1.1); }
