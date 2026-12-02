"use strict";
/* REST AREA · 18z5-raid.js
   the arcade's seventeenth cabinet (12c): Rust Belt Raid
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   18z5 · RUST BELT RAID
   Played the way 18g's are (the cabinet's own screen, the stick under your
   hand, N to start again, Esc or E to step away), registered into 18g's
   _CBG as cabinet 21, on the front wall past Ridge Rambler.

   A side-scrolling run-and-gun game of its own. The old Erie Forge mill
   has woken up and built itself an army out of scrap: the Scrap Brigade,
   tin-can runners, rifle bots, wall turrets, pillboxes and drones. You are
   Warden Dee Mazur of the Game Commission, in her blaze-orange cap, with
   a carbine, going in on foot. Three stages, each ending at something big:
     THE RIVER WOODS  the trail along the creek, a trestle that blows out
                      under you as you cross it; at its end THE GATE, the
                      mill's fence wall, two turrets and a reactor core.
     THE RAIL YARD    boxcars to climb, pillboxes, turrets in the cars; at
                      its end THE ENGINE, an armoured switcher with a mortar
                      on its back and a gun in its pilot.
     THE MILL         catwalks over molten iron, drones; at the top of it
                      THE LADLE, the crane walking its rail, pouring.
   One touch of anything kills you. Supply pods fly over now and then:
   shoot one down for a gun (W the wide five-way, R rapid fire, H the heavy
   round that goes through things); dying loses it. A life every 20,000.

   Arrows or A/D run, W or UP aims up, with a direction aims up the
   diagonal; S or DOWN on the ground lies you flat, with a direction aims
   down the diagonal, in the air aims straight down; SPACE or K jumps
   (DOWN and SPACE drops you through a ledge); J or F fires (hold it).

   Each stage is put together from hand-made pieces of its own, chosen by
   a seed so it is the same every time; its tiles are drawn once onto a
   canvas of the whole stage, the backdrops once, and Dee's frames once as
   they are first wanted. Its people, its stages and its pictures are its
   own, drawn here; nothing comes from an image file.
   ---------------------------------------------------------------------- */
const _RBR=(function(){
  const W=_CB.W, H=_CB.H, TS=16, NR=16, Y0=24;
  const GRAV=0.28, FALLMAX=6, RUNV=1.6, JUMP=5.7;
  const rng=(s)=>()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
  const SND={shot:"zap", hit:"knock", boom:"boom", die:"die", jump:"hop", pick:"jingle", kill:"invkill", boss:"ding", win:"jingle", tick:"tick", pod:"pop", brk:"brick"};
  const snd=(i, k)=>{ if(i>=0) window._cbSnd(i, SND[k]||k); };
  const mk=(w, h)=>{ const c=cvs(w, h); return [c, c.getContext("2d")]; };

  /* ======================================================================
     THE STAGES
     ====================================================================== */
  const STAGES=[
    {n:"THE RIVER WOODS", sky:["#5a8ac0","#d8e4d8"], far:"#6a8a8a", mid:"#2e5a32", top:"#4a8a2a", topL:"#7ab04a", dirt:"#6a4a2a", dirtD:"#4a321c", steel:"#6a6a62", pit:"#2a5a8a", pitL:"#7ab0d8", boss:"gate"},
    {n:"THE RAIL YARD",   sky:["#b8704a","#f0c890"], far:"#8a6a5a", mid:"#4a3a34", top:"#7a7268", topL:"#9a9288", dirt:"#55504a", dirtD:"#3a3632", steel:"#8a3a2a", pit:"#1a1410", pitL:"#3a2a20", boss:"engine"},
    {n:"THE MILL",        sky:["#140a08","#3a160c"], far:"#2e221e", mid:"#221816", top:"#6a6a70", topL:"#8e8e96", dirt:"#45454c", dirtD:"#2e2e34", steel:"#55555c", pit:"#c8401a", pitL:"#ffc050", boss:"ladle", roof:true}];
  /* THE PIECES: twelve rows each, the screen's rows 4 to 15 (the ground the last two); each starts and ends on ground. A jump is
     about three and a half tiles up and four across, so no gap is wider than three without something to land on in it.
       #  ground   S  steel (boxcars, walls)   -  a ledge you jump up through   =  trestle planks (they go when you are on them)
       g  rifle bot   r  runner   t  turret (in a wall)   p  pillbox   d  drone   c  a supply pod flies over here */
  const ANY=[
    ["................","................","................","................","................","................",
     "................","................","................","..........g.....","################","################"],
    ["..................","..................","..................","..................","............g.....","..........-----...",
     "..................","....-----.........","..................","..................","##################","##################"],
    ["................","................","................","................","................","................",
     "................","......---.......","................","................","#####......#####","#####......#####"],
    ["....................","....................","....................",".........c..........","....................","....................",
     "....................","....................","....................","....r.........r.....","####################","####################"]];
  const OWN=[
    // the river woods: logs, the creek in its cuts, the trestle
    [["......................","......................","......................","......................","......................","......................",
      "......................","......................","......................","......................","###==============#####","###..............#####"],
     ["..................","..................","..................","..................","..................","...........d......",
      "..................","..................","...----...........","..................","######....########","######....########"],
     ["....................","....................","....................","....................","....................","...........g........",
      "..........----......","....................","....---.............","....................","####################","####################"],
     ["..................","..................","..................","..................","..................","..................",
      "..................","..................","..................","....p.......g.....","##################","##################"]],
    // the rail yard: boxcars on their trucks, towers with a gun in them, pillboxes
    [["......................","......................","......................","......................","......................","......................",
      "......................","....SSSSSSSS..........","....SSSSSSSS......p...","....S.SS..SS..........","######################","######################"],
     ["..................","..................","..................","..................","..................","...........SSS....",
      "...........StS....","...........SSS....","........--.SSS....","...........SSS....","##################","##################"],
     ["....................","....................","....................","....................","....................","....................",
      "..............g.....","...SSSSSS...SSSSSS..","...SSSSSS...SSSSSS..","...S.SS.S...S.SS.S..","####################","####################"],
     ["..................","..................","..................","..................","..................","..........d.......",
      "..................","..................","..................","..p.........r.....","######...#########","######...#########"]],
    // the mill: catwalks over the melt, drones, turrets in its walls
    [["....................","....................","....................","....................","....................","..........d.........",
      "....................","......------........","....................","....................","####..........######","####..........######"],
     ["..................","..................","..................","..................","..........g.......","........------....",
      "..................","...------.........","..................","..................","####........######","####........######"],
     ["..................","..................","..................","..................","..................","..............SSS.",
      "..............StS.","..............SSS.","..........--..SSS.","...d..........SSS.","##################","##################"],
     ["......................","......................","......................","......................","......................","......................",
      "......................","..........p...........","....----.SSSS.---.....","..........SS..........","####......SS......####","####......SS......####"]]];
  const START=["............","............","............","............","............","............","............","............","............","............","############","############"];
  const ARENA=["......................","......................","......................","......................","......................","......................",
               "......................","......................","......................","......................","######################","######################"];

  // a stage: its tiles and things, painted once onto its own canvas
  function build(si){
    const St=STAGES[si], R=rng(si*4111+77), parts=[START], pool=ANY.concat(OWN[si]), n=14+si*2;
    for(let k=0;k<n;k++){ let c=pool[(R()*pool.length)|0]; if(k<OWN[si].length && k%3===1) c=OWN[si][(k/3)|0]; parts.push(c); }
    parts.push(ARENA);
    const cols=parts.reduce((a, p)=>a+p[0].length, 0), g=new Uint8Array(cols*NR), things=[];
    // tile codes: 0 air 1 ground 2 steel 3 ledge 4 trestle 5 the pit's floor (water, cinders, melt: never stood on) 6 a gun's port
    let ox=0;
    for(const p of parts){ const w=p[0].length;
      for(let r=0;r<12;r++) for(let c=0;c<w;c++){ const ch=p[r][c], x=ox+c, y=r+4, i=y*cols+x;
        if(ch==="#") g[i]=1; else if(ch==="S") g[i]=2; else if(ch==="-") g[i]=3; else if(ch==="=") g[i]=4;
        else if(ch==="t"){ g[i]=6; things.push({k:"turret", x:x*TS+8, y:y*TS+8}); }
        else if(ch==="g" || ch==="r" || ch==="p" || ch==="d") things.push({k:ch, x:x*TS, y:y*TS});
        else if(ch==="c") things.push({k:"pod", x:x*TS, y:y*TS}); }
      ox+=w; }
    if(St.roof) for(let x=0;x<cols;x++){ g[x]=2; if(x%5!==2) g[cols+x]=2; }
    for(let x=0;x<cols;x++) if(!g[15*cols+x] && !g[14*cols+x]) g[15*cols+x]=5; else if(g[14*cols+x]===4) g[15*cols+x]=5;
    const ax=cols-ARENA[0].length;
    return {si:si, St:St, cols:cols, g:g, things:things, ax:ax};
  }

  /* ======================================================================
     PICTURES
     ====================================================================== */
  function tile(x, St, k, px, py, up, c, r){
    if(k===1){ x.fillStyle=St.dirt; x.fillRect(px, py, TS, TS); x.fillStyle=St.dirtD;
      for(let i=0;i<5;i++) x.fillRect(px+((c*7+i*5+r*3)%14), py+((c*3+i*11+r*7)%14), 2, 2);
      if(!up || up>=3){ x.fillStyle=St.top; x.fillRect(px, py, TS, 5); x.fillStyle=St.topL; x.fillRect(px, py, TS, 2); } }
    else if(k===2 || k===6){ x.fillStyle=St.steel; x.fillRect(px, py, TS, TS); x.fillStyle="rgba(255,255,255,0.14)"; x.fillRect(px, py, TS, 1);
      x.fillStyle="rgba(0,0,0,0.32)"; x.fillRect(px, py+TS-1, TS, 1); x.fillRect(px+TS-1, py, 1, TS);
      x.fillStyle="rgba(0,0,0,0.25)"; x.fillRect(px+2, py+3, 2, 2); x.fillRect(px+12, py+3, 2, 2); x.fillRect(px+2, py+11, 2, 2); x.fillRect(px+12, py+11, 2, 2);
      if(k===6){ x.fillStyle="#141416"; x.beginPath(); x.arc(px+8, py+8, 7, 0, 7); x.fill(); } }
    else if(k===3){ x.fillStyle="#5a5a62"; x.fillRect(px, py, TS, 4); x.fillStyle="#8a8a92"; x.fillRect(px, py, TS, 1); x.fillStyle="#3a3a40"; for(let i=0;i<TS;i+=4) x.fillRect(px+i, py+4, 1, 4); x.fillRect(px, py+7, TS, 1); }
    else if(k===4){ x.fillStyle="#7a5430"; x.fillRect(px, py, TS, 5); x.fillStyle="#9a7448"; x.fillRect(px, py, TS, 1); x.fillStyle="#4a3018"; x.fillRect(px+7, py, 1, 5);
      x.fillStyle="#5a3e22"; x.fillRect(px+2, py+5, 2, 11); x.fillRect(px+12, py+5, 2, 11); x.fillRect(px+2, py+9, 12, 1); }
    else if(k===5){ x.fillStyle=St.pit; x.fillRect(px, py+4, TS, TS-4); x.fillStyle=St.pitL; x.fillRect(px, py+4, TS, 1); x.fillRect(px+((c*5)%12), py+8, 4, 1); }
  }
  function paintStage(S){
    const [c, x]=mk(S.cols*TS, NR*TS); S.can=c;
    for(let r=0;r<NR;r++) for(let col=0;col<S.cols;col++){ const k=S.g[r*S.cols+col]; if(k) tile(x, S.St, k, col*TS, r*TS, r>0 ? S.g[(r-1)*S.cols+col] : 0, col, r); }
    S.cx=x;
  }
  // two layers of backdrop per stage, seamless across the width
  const BD=STAGES.map((St, si)=>{ const R=rng(si*131+9), [a, ax]=mk(W, NR*TS), [b, bx]=mk(W, NR*TS);
    const gr=ax.createLinearGradient(0, 0, 0, NR*TS); gr.addColorStop(0, St.sky[0]); gr.addColorStop(1, St.sky[1]); ax.fillStyle=gr; ax.fillRect(0, 0, W, NR*TS);
    if(si===0){ ax.fillStyle=St.far; ax.beginPath(); ax.moveTo(0, NR*TS); for(let i=0;i<=W;i+=4) ax.lineTo(i, 130+Math.sin(i/W*Math.PI*4)*22+Math.sin(i/W*Math.PI*10)*8); ax.lineTo(W, NR*TS); ax.fill();
      bx.fillStyle=St.mid; for(let i=0;i<10;i++){ const px=(i+0.5*R())*W/10, h=90+R()*60; bx.fillRect(px-2, NR*TS-30-h*0.35, 4, h*0.35+30);
        for(let k=0;k<4;k++){ bx.beginPath(); bx.moveTo(px-13+k*2, NR*TS-30-h*0.25-k*h*0.18); bx.lineTo(px, NR*TS-30-h-k*3+k*h*0.05); bx.lineTo(px+13-k*2, NR*TS-30-h*0.25-k*h*0.18); bx.fill(); } } }
    else if(si===1){ // the mill's stacks far off against a sunset, the yard's cranes and lamp towers nearer
      ax.fillStyle=St.far; for(let i=0;i<6;i++){ const px=i*W/6+R()*20; ax.fillRect(px, 70+R()*30, 10, 200); ax.fillRect(px-4, 140, 40+R()*30, 120); }
      ax.fillStyle="rgba(80,60,60,0.35)"; for(let i=0;i<6;i++){ ax.beginPath(); ax.arc(i*W/6+18, 60, 14+R()*6, 0, 7); ax.fill(); }
      bx.fillStyle=St.mid; for(let i=0;i<3;i++){ const px=i*W/3+30; bx.fillRect(px, 60, 4, 200); bx.fillRect(px-20, 60, 50, 4); bx.fillRect(px+26, 64, 2, 30); }
      bx.fillStyle="#ffe0a0"; for(let i=0;i<3;i++){ bx.fillRect(i*W/3+28, 56, 8, 3); } }
    else { // inside the mill: the furnace glow far off, girders and chains nearer
      const g2=ax.createRadialGradient(W*0.5, NR*TS, 10, W*0.5, NR*TS, W*0.8); g2.addColorStop(0, "rgba(255,110,30,0.45)"); g2.addColorStop(1, "rgba(0,0,0,0)"); ax.fillStyle=g2; ax.fillRect(0, 0, W, NR*TS);
      ax.fillStyle=St.far; for(let i=0;i<5;i++){ const px=i*W/5; ax.fillRect(px, 0, 18, NR*TS); ax.fillRect(px, 90, W/5, 6); }
      bx.strokeStyle=St.mid; bx.lineWidth=3; for(let i=0;i<4;i++){ const px=i*W/4+20; bx.beginPath(); bx.moveTo(px, 30); bx.lineTo(px, 120+R()*50); bx.stroke(); }
      bx.fillStyle=St.mid; for(let i=0;i<4;i++){ const px=i*W/4; bx.fillRect(px, 30, W/4, 6); for(let k=0;k<W/4;k+=12){ bx.beginPath(); bx.moveTo(px+k, 36); bx.lineTo(px+k+6, 44); bx.lineTo(px+k+12, 36); bx.fill(); } } }
    return [a, b]; });

  /* DEE: drawn limb by limb as each pose is first wanted, and kept. A pose is what she is doing (stand, run with its frame,
     prone, the spin of a jump, down), where she aims (0 ahead, -1 up the diagonal, -2 up, 1 down the diagonal, 2 down), and
     she faces right; its mirror faces left. 24 px tall standing, 16 across. */
  const DEE={}, DP={cap:"#e8641a", capD:"#b8481a", skin:"#d8a07a", hair:"#3a2418", vest:"#d8641a", shirt:"#5a6a3a", shirtD:"#3a4a28", pants:"#4a5a32", pantsD:"#2e3a20", boot:"#2a1e14", gun:"#1a1a1e", gunL:"#6a6a72"};
  function deeDraw(pose, aim, f){
    const [c, x]=mk(24, 24); x.translate(4, 0);
    const seg=(x0, y0, ang, len, col, w)=>{ let px=x0, py=y0; x.fillStyle=col; for(let t=0;t<=len;t++){ px=x0+Math.sin(ang)*t; py=y0+Math.cos(ang)*t; x.fillRect(Math.round(px), Math.round(py), w||2, w||2); } return [px, py]; };
    const AIM=[-Math.PI/2+0.001, -Math.PI/4, 0, Math.PI/4, Math.PI/2][aim+2];     // (the gun's angle from straight ahead, down positive)
    const gunAt=(sx, sy)=>{ const dx=Math.cos(AIM), dy=Math.sin(AIM); x.strokeStyle=DP.gun; x.lineWidth=3; x.beginPath(); x.moveTo(sx-dx*2, sy-dy*2); x.lineTo(sx+dx*9, sy+dy*9); x.stroke();
      x.strokeStyle=DP.gunL; x.lineWidth=1; x.beginPath(); x.moveTo(sx+dx*3, sy+dy*3-1); x.lineTo(sx+dx*9, sy+dy*9-1); x.stroke();
      x.fillStyle=DP.skin; x.fillRect(Math.round(sx+dx*4)-1, Math.round(sy+dy*4), 2, 2); };
    if(pose==="spin"){ // the somersault: a ball of her, turning
      x.save(); x.translate(4, 14); x.rotate(f*Math.PI/2); x.fillStyle=DP.pants; x.fillRect(-5, -5, 10, 10); x.fillStyle=DP.vest; x.fillRect(-5, -5, 10, 4);
      x.fillStyle=DP.cap; x.fillRect(-2, -7, 5, 3); x.fillStyle=DP.skin; x.fillRect(3, -4, 3, 3); x.fillStyle=DP.boot; x.fillRect(-6, 3, 3, 3); x.fillRect(3, 4, 3, 2); x.restore(); return c; }
    if(pose==="prone"){ // flat on the ground, the gun ahead
      x.fillStyle=DP.pantsD; x.fillRect(-4, 20, 10, 3); x.fillStyle=DP.boot; x.fillRect(-5, 19, 2, 4); x.fillStyle=DP.vest; x.fillRect(5, 19, 6, 4); x.fillStyle=DP.shirtD; x.fillRect(6, 22, 5, 1);
      x.fillStyle=DP.skin; x.fillRect(11, 18, 4, 4); x.fillStyle=DP.cap; x.fillRect(11, 17, 5, 2); x.fillStyle=DP.capD; x.fillRect(15, 18, 2, 1); gunAt(11, 21); return c; }
    if(pose==="dead"){ x.save(); x.translate(4, 18); x.rotate(-Math.PI/2*Math.min(1, f/2)); x.fillStyle=DP.pants; x.fillRect(-2, 0, 5, 9); x.fillStyle=DP.vest; x.fillRect(-3, -8, 7, 8); x.fillStyle=DP.skin; x.fillRect(-2, -13, 5, 5); x.fillStyle=DP.cap; x.fillRect(-2, -14, 6, 2); x.restore(); return c; }
    // standing or running
    let tA=0, kA=0.05, tB=0, kB=0.05, bob=0, lean=0;
    if(pose==="run"){ const ph=f/6*Math.PI*2; tA=0.9*Math.sin(ph); kA=1.5*Math.max(0, Math.cos(ph)); tB=-tA; kB=1.5*Math.max(0, -Math.cos(ph)); bob=Math.abs(Math.sin(ph))<0.6 ? -1 : 0; lean=1; }
    const cx=3+lean, hy=13+bob, sy=6+bob;
    const leg=(t, k, col)=>{ const kn=seg(cx, hy, t, 4, col), ft=seg(kn[0], kn[1], t-k, 5, col); x.fillStyle=DP.boot; x.fillRect(Math.round(ft[0]), Math.round(ft[1])+1, 4, 2); };
    leg(tB, kB, DP.pantsD);
    // the back arm, and the body: the shirt, the blaze vest over it
    seg(cx, sy+1, 0.6+(pose==="run" ? 0.3 : 0), 5, DP.shirtD);
    x.fillStyle=DP.shirt; x.fillRect(cx-2, sy, 6, hy-sy+1); x.fillStyle=DP.vest; x.fillRect(cx-2, sy, 6, 5); x.fillStyle=DP.shirtD; x.fillRect(cx-2, hy, 6, 1);
    // the head: the blaze cap and its bill, the hair under it, an eye
    const hd=sy-6; x.fillStyle=DP.skin; x.fillRect(cx-1, hd+2, 5, 4); x.fillStyle=DP.hair; x.fillRect(cx-2, hd+2, 2, 4); x.fillRect(cx-3, hd+5, 2, 2);
    x.fillStyle=DP.cap; x.fillRect(cx-2, hd, 6, 2); x.fillStyle=DP.capD; x.fillRect(cx+3, hd+1, 3, 1); x.fillStyle="#141010"; x.fillRect(cx+2, hd+3, 1, 1);
    leg(tA, kA, DP.pants);
    // the gun at the shoulder, laid the way she aims, the front arm on it
    gunAt(cx+2, sy+3+(aim>0 ? 1 : 0));
    return c; }
  function dee(pose, aim, f, left){ const k=pose+aim+"_"+f; let e=DEE[k]; if(!e){ const c=deeDraw(pose, aim, f), [m, mx]=mk(24, 24); mx.translate(24, 0); mx.scale(-1, 1); mx.drawImage(c, 0, 0); e=DEE[k]=[c, m]; } return e[left ? 1 : 0]; }

  // the Scrap Brigade, drawn once: rust and tin, a red eye
  const SPR={};
  const draw=(w, h, f)=>{ const [c, x]=mk(w, h); f(x); return c; };
  const both=(w, h, f)=>{ const a=draw(w, h, f), [b, bx]=mk(w, h); bx.translate(w, 0); bx.scale(-1, 1); bx.drawImage(a, 0, 0); return [a, b]; };
  const bot=(x, ph, arm)=>{ x.fillStyle="#7a6a5a"; x.fillRect(4, 8, 9, 9); x.fillStyle="#a85a2a"; x.fillRect(4, 8, 9, 2); x.fillRect(5, 13, 7, 1);
    x.fillStyle="#8a8a90"; x.fillRect(5, 1, 8, 7); x.fillStyle="#5a5a62"; x.fillRect(5, 6, 8, 2); x.fillStyle="#ff3a1a"; x.fillRect(9, 3, 4, 2); x.fillStyle="#ffd060"; x.fillRect(11, 3, 1, 1);
    x.fillStyle="#4a4a52"; const s=ph%2 ? 2 : -2; x.fillRect(5+(ph ? s : 0), 17, 3, 6); x.fillRect(10-(ph ? s : 0), 17, 3, 6); x.fillStyle="#2a2a30"; x.fillRect(4+(ph ? s : 0), 22, 4, 2); x.fillRect(9-(ph ? s : 0), 22, 4, 2);
    if(arm==="run"){ x.fillStyle="#6a6a72"; x.fillRect(12, 10, 2, 5+(ph%2)); x.fillRect(2, 10, 2, 5-(ph%2)); }
    else { x.fillStyle="#6a6a72"; x.fillRect(11, 10, 3, 3); x.fillStyle="#1a1a1e"; x.fillRect(12, 10, 6, 2); } };
  for(let ph=0;ph<4;ph++) SPR["run"+ph]=both(18, 24, x=>bot(x, ph, "run"));
  SPR.rifle=both(18, 24, x=>bot(x, 0, "gun"));
  SPR.drone=[0, 1].map(ph=>draw(22, 12, x=>{ x.fillStyle="#5a5a62"; x.fillRect(5, 4, 12, 6); x.fillStyle="#a85a2a"; x.fillRect(5, 4, 12, 2); x.fillStyle="#ff3a1a"; x.fillRect(9, 7, 4, 2);
    x.fillStyle="#2a2a30"; x.fillRect(0, ph ? 2 : 1, 7, 1); x.fillRect(15, ph ? 1 : 2, 7, 1); x.fillRect(3, 2, 1, 3); x.fillRect(18, 2, 1, 3); }));
  SPR.pod=[0, 1].map(ph=>draw(20, 12, x=>{ x.fillStyle="#c8a040"; x.beginPath(); x.ellipse(10, 6, 9, 5, 0, 0, 7); x.fill(); x.fillStyle="#e8d090"; x.fillRect(4, 3, 12, 2);
    x.fillStyle="#3a3a40"; x.fillRect(0, 5, 3, 2); x.fillRect(17, 5, 3, 2); x.fillStyle=ph ? "#ff5a3a" : "#ffe060"; x.fillRect(9, 7, 2, 2); }));
  for(const L of ["W", "R", "H"]) SPR["gun"+L]=draw(16, 14, x=>{ x.fillStyle="#2a2a30"; x.beginPath(); x.moveTo(8, 0); x.lineTo(16, 4); x.lineTo(14, 14); x.lineTo(2, 14); x.lineTo(0, 4); x.closePath(); x.fill();
    x.fillStyle={W:"#3ac0ff", R:"#ffd040", H:"#ff5a3a"}[L]; x.font="bold 10px 'Courier New', monospace"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(L, 8, 8); });
  SPR.pillC=draw(24, 14, x=>{ x.fillStyle="#5a5a5e"; x.beginPath(); x.arc(12, 14, 12, Math.PI, 0); x.fill(); x.fillStyle="#7a7a80"; x.fillRect(2, 11, 20, 3); x.fillStyle="#3a3a40"; x.fillRect(4, 8, 16, 1); });
  SPR.pillO=draw(24, 14, x=>{ x.fillStyle="#5a5a5e"; x.beginPath(); x.arc(12, 14, 12, Math.PI, 0); x.fill(); x.fillStyle="#141416"; x.fillRect(5, 5, 14, 4); x.fillStyle="#ff3a1a"; x.fillRect(10, 6, 4, 2); x.fillStyle="#7a7a80"; x.fillRect(2, 11, 20, 3); });

  /* ======================================================================
     PLAYING
     ====================================================================== */
  const solid=(k)=>k===1 || k===2 || k===6;
  const tAt=(S, c, r)=>(c<0 || c>=S.cols) ? 1 : (r<0 ? 0 : r>=NR ? 0 : S.g[r*S.cols+c]);
  const GUN={N:{cool:10, sp:5, max:4}, R:{cool:5, sp:6.5, max:7}, W:{cool:15, sp:5, max:15}, H:{cool:13, sp:4.6, max:3}};
  function enter(G, si){
    const S=build(si); paintStage(S); G.S=S; G.si=si; G.bd=BD[si];
    G.foes=[]; G.shots=[]; G.eb=[]; G.fx=[]; G.items=[]; G.pods=[]; G.boss=null; G.lock=false; G.spawnT=200; G.clearT=0; G.msgT=150; G.bridge=[];
    for(const t of S.things){
      if(t.k==="pod") G.pods.push({x0:t.x, y:t.y, live:false, done:false});
      else G.foes.push(foe(t.k, t.x, t.y, si)); }
    for(let c=0;c<S.cols;c++) if(S.g[14*S.cols+c]===4) G.bridge.push({c:c, arm:-1});
    const p=G.p; p.x=3*TS; p.y=8*TS; p.vx=0; p.vy=0; p.dir=1; p.ground=false; p.dead=0; p.inv=60; p.cool=0; p.f=0; p.drop=0; p.spin=false;
    G.camX=0;
  }
  function foe(k, x, y, si){
    if(k==="turret") return {k:k, x:x, y:y, hp:6, t:Math.random()*60, ang:Math.PI, w:16, h:16};
    if(k==="g") return {k:"rifle", x:x, y:y+TS-24, w:12, h:24, hp:1, t:Math.random()*80, dir:-1};
    if(k==="r") return {k:"run", x:x, y:y+TS-24, w:12, h:24, hp:1, vx:-1.3, vy:0, t:0};
    if(k==="p") return {k:"pill", x:x-4, y:y+TS-14, w:24, h:14, hp:4, t:Math.random()*100, st:0};
    if(k==="d") return {k:"drone", x:x, y:y, y0:y, w:20, h:10, hp:1, t:Math.random()*100, bombT:60};
    return null; }
  function move(G, b, dx, dy, drop){
    const S=G.S; b.x+=dx; b.hitX=0;
    { const r0=Math.floor(b.y/TS), r1=Math.floor((b.y+b.h-1)/TS);
      if(dx>0){ const c=Math.floor((b.x+b.w)/TS); for(let r=r0;r<=r1;r++) if(solid(tAt(S, c, r))){ b.x=c*TS-b.w; b.hitX=1; break; } }
      else if(dx<0){ const c=Math.floor(b.x/TS); for(let r=r0;r<=r1;r++) if(solid(tAt(S, c, r))){ b.x=(c+1)*TS; b.hitX=-1; break; } } }
    const wasBot=b.y+b.h; b.y+=dy; b.ground=false;
    { const c0=Math.floor(b.x/TS), c1=Math.floor((b.x+b.w-1)/TS);
      if(dy>0){ const r=Math.floor((b.y+b.h)/TS);
        for(let c=c0;c<=c1;c++){ const k=tAt(S, c, r); if(solid(k) || ((k===3 || k===4) && !drop && wasBot<=r*TS+0.5)){ b.y=r*TS-b.h; b.vy=0; b.ground=true; break; } } }
      else if(dy<0){ const r=Math.floor(b.y/TS); for(let c=c0;c<=c1;c++) if(solid(tAt(S, c, r))){ b.y=(r+1)*TS; b.vy=0; break; } } }
  }
  const boom=(G, x, y, big)=>G.fx.push({k:"boom", x:x, y:y, t:0, big:!!big});
  function score(G, n){ const was=G.score; G.score+=n; if(((was/20000)|0)!==((G.score/20000)|0)){ G.lives++; G.fx.push({k:"txt", x:G.p.x, y:G.p.y-8, txt:"1 UP", t:0}); } }
  function killP(G, i){ const p=G.p; if(p.dead || p.inv>0) return; p.dead=1; p.vy=-4; p.vx=-p.dir*1.2; snd(i, "die"); }
  // a shot from the enemy, aimed at you (to sixteen ways), or straight along a heading
  function eShot(G, x, y, sp, ang){ const p=G.p; let a=ang;
    if(a===undefined){ a=Math.atan2(p.y+10-y, p.x+5-x); a=Math.round(a/(Math.PI/8))*(Math.PI/8); }
    G.eb.push({x:x, y:y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, t:0}); }

  function frame(G, K, i){
    const p=G.p, S=G.S; G.t++;
    if(G.msgT>0) G.msgT--;
    if(G.clearT>0){ G.clearT++; for(const o of G.fx) o.t++; G.fx=G.fx.filter(o=>o.t<40);
      if(G.clearT>200){ if(G.si>=2){ G.won=true; G.over=true; _RBR._stage=0; snd(i, "win"); } else { score(G, 10000); _RBR._stage=G.si+1; enter(G, G.si+1); } } return; }
    // down: thrown back, then a fresh start just behind where she fell, the gun she had gone
    if(p.dead){ p.dead++; if(p.dead<40){ p.vy+=0.25; p.x+=p.vx; p.y+=p.vy; if(p.y>NR*TS-24){ p.y=NR*TS-24; p.vx=0; } }
      if(p.dead>110){ G.lives--; if(G.lives<0){ G.lives=0; G.over=true; _RBR._stage=G.si; return; }
        // (back in over the first ground from a little in from the screen's left)
        let c=Math.floor((G.camX+40)/TS); while(c<S.cols-1 && ![4,5,6,7,8,9,10,11,12,13,14].some(r=>solid(tAt(S, c, r+1)) || tAt(S, c, r+1)===3)) c++;
        p.dead=0; p.gun="N"; p.inv=150; p.x=c*TS+3; p.y=2*TS; p.vx=0; p.vy=0; p.spin=false; }
      return; }
    const L=K.ArrowLeft||K.KeyA, Rr=K.ArrowRight||K.KeyD, U=K.ArrowUp||K.KeyW, Dn=K.ArrowDown||K.KeyS, fire=K.KeyJ||K.KeyF;
    const dir=(Rr ? 1 : 0)-(L ? 1 : 0);
    // lying flat: on the ground, down held, not running
    p.prone=p.ground && Dn && !dir;
    if(dir) p.dir=dir;
    p.vx=p.prone ? 0 : dir*RUNV;
    if(G.jump){ G.jump=false;
      if(p.ground){ if(Dn && (tAt(S, Math.floor((p.x+p.w/2)/TS), Math.floor((p.y+p.h+1)/TS))===3 || tAt(S, Math.floor((p.x+p.w/2)/TS), Math.floor((p.y+p.h+1)/TS))===4)){ p.drop=10; p.y+=2; }
        else { p.vy=-JUMP; p.spin=true; snd(i, "jump"); } } }
    p.vy=Math.min(FALLMAX, p.vy+GRAV);
    // her box: standing 10 by 22; flat, 10 high; spinning, a ball 12 across
    const want=p.prone ? 10 : p.spin && !p.ground ? 14 : 22; if(want!==p.h){ p.y+=p.h-want; p.h=want; }
    move(G, p, p.vx, 0); move(G, p, 0, p.vy, p.drop>0); if(p.drop>0) p.drop--;
    if(p.ground){ p.spin=false; }
    if(p.x<G.camX) p.x=G.camX;
    if(G.lock && p.x<S.ax*TS) p.x=S.ax*TS;
    if(p.x>S.cols*TS-p.w) p.x=S.cols*TS-p.w;
    p.f=p.ground && p.vx ? p.f+0.18 : 0;
    if(p.inv>0) p.inv--; if(p.cool>0) p.cool--;
    if(p.y>NR*TS-14){ p.inv=0; killP(G, i); return; }
    // where she aims
    p.aim=U ? (dir ? -1 : -2) : Dn ? (p.ground ? (dir ? 1 : 0) : 2) : 0;
    // firing: held, at the gun's rate
    if(fire && p.cool<=0){ const gn=GUN[p.gun]; if(G.shots.length<gn.max){
        const A=[-Math.PI/2, -Math.PI/4, 0, Math.PI/4, Math.PI/2][p.aim+2], dx=Math.cos(A)*p.dir, dy=Math.sin(A);
        const mx=p.x+p.w/2+(p.prone ? p.dir*12 : dx*12), my=p.prone ? p.y+5 : p.y+(p.spin && !p.ground ? 7 : 8)+dy*10;
        const fan=p.gun==="W" ? [-0.36, -0.18, 0, 0.18, 0.36] : [0];
        for(const o of fan){ const a=Math.atan2(dy, dx)+o; G.shots.push({x:mx, y:my, vx:Math.cos(a)*gn.sp, vy:Math.sin(a)*gn.sp, t:0, big:p.gun==="H", hit:new Set()}); }
        p.cool=gn.cool; snd(i, "shot"); } }
    // the camera: never back; at the end it stops on the arena
    if(!G.lock){ G.camX=Math.max(G.camX, Math.min(p.x-W*0.4, S.cols*TS-W));
      if(p.x>(S.ax+3)*TS){ G.lock=true; G.camX=S.ax*TS; G.boss=bossMake(G); G.msgT=0; snd(i, "boss"); } }
    // the trestle: a plank blows out a moment after you come onto it
    for(const b of G.bridge){ if(b.arm<0 && p.x+p.w>b.c*TS-20 && p.x<b.c*TS+TS) b.arm=0;
      if(b.arm>=0 && b.arm<999){ b.arm++; if(b.arm>34){ b.arm=999; S.g[14*S.cols+b.c]=0; S.cx.clearRect(b.c*TS, 14*TS, TS, TS); tile(S.cx, S.St, 5, b.c*TS, 15*TS, 0, b.c, 15); boom(G, b.c*TS+8, 14*TS+4); snd(i, "brk"); } } }
    // more of them out of the right, now and then, while you are on the move
    if(!G.lock && --G.spawnT<=0){ G.spawnT=110+((G.t*37)%120); const c=Math.floor((G.camX+W+6)/TS);
      for(let r=4;r<15;r++){ if(solid(tAt(S, c, r+1)) && !tAt(S, c, r)){ G.foes.push({k:"run", x:c*TS, y:(r+1)*TS-24, w:12, h:24, hp:1, vx:-1.3, vy:0, t:0}); break; } } }
    // supply pods
    for(const q of G.pods){ if(!q.live && !q.done && G.camX+W>q.x0){ q.live=true; q.x=G.camX-20; q.t=0; snd(i, "pod"); }
      if(q.live){ q.t++; q.x+=1.5; q.yy=q.y+Math.sin(q.t*0.05)*20; if(q.x>G.camX+W+24){ q.live=false; q.done=true; } } }
    // your shots
    for(let k=G.shots.length-1;k>=0;k--){ const s=G.shots[k]; s.t++; s.x+=s.vx; s.y+=s.vy;
      if(s.x<G.camX-8 || s.x>G.camX+W+8 || s.y<-8 || s.y>NR*TS || (!s.big && solid(tAt(S, Math.floor(s.x/TS), Math.floor(s.y/TS))) && tAt(S, Math.floor(s.x/TS), Math.floor(s.y/TS))!==6)){ G.shots.splice(k, 1); continue; }
      const r=s.big ? 5 : 2, dmg=s.big ? 3 : 1; let gone=false;
      for(const q of G.pods) if(q.live && Math.abs(s.x-(q.x+10))<12 && Math.abs(s.y-(q.yy+6))<9){ q.live=false; q.done=true; boom(G, q.x+10, q.yy+6);
        G.items.push({k:"WRH"[(q.x0/16|0)%3], x:q.x+2, y:q.yy, vx:0.8, vy:-3}); gone=true; snd(i, "boom"); }
      for(const f of G.foes){ if(gone || f.dead || s.hit.has(f)) continue;
        if(f.k==="pill" && f.st!==2) { if(s.x>f.x && s.x<f.x+f.w && s.y>f.y && s.y<f.y+f.h){ gone=!s.big; s.hit.add(f); snd(i, "hit"); } continue; }
        const bx=f.k==="turret" ? f.x-8 : f.x, by=f.k==="turret" ? f.y-8 : f.y;
        if(s.x+r>bx && s.x-r<bx+f.w && s.y+r>by && s.y-r<by+f.h){ f.hp-=dmg; s.hit.add(f); if(!s.big) gone=true;
          if(f.hp<=0){ f.dead=1; boom(G, bx+f.w/2, by+f.h/2, f.k==="turret" || f.k==="pill"); score(G, {run:100, rifle:200, drone:300, turret:500, pill:600}[f.k]||100); snd(i, "kill"); } else snd(i, "hit"); } }
      if(!gone && G.boss) gone=bossHit(G, s, r, dmg, i);
      if(gone) G.shots.splice(k, 1); }
    // the Brigade
    const onS=(f)=>f.x>G.camX-30 && f.x<G.camX+W+10;
    for(const f of G.foes){ if(f.dead) continue; f.t++;
      if(f.k==="run"){ if(!onS(f)) { if(f.x<G.camX-30) f.dead=1; continue; }
        f.vy=Math.min(6, f.vy+GRAV); move(G, f, f.vx, 0); if(f.hitX && f.ground){ f.vy=-5; } move(G, f, 0, f.vy);
        if(f.ground && !solid(tAt(S, Math.floor((f.x-2)/TS), Math.floor((f.y+f.h+2)/TS))) && tAt(S, Math.floor((f.x-2)/TS), Math.floor((f.y+f.h+2)/TS))!==3 && (f.t*7)%5===0) f.vy=-5.2;
        if(f.y>NR*TS){ f.dead=1; } }
      else if(f.k==="rifle"){ if(!onS(f)) continue; f.dir=p.x<f.x ? -1 : 1; if(f.t%96===40) eShot(G, f.x+6+f.dir*8, f.y+11, 2.3); }
      else if(f.k==="turret"){ if(!onS(f)) continue; const a=Math.atan2(p.y+10-f.y, p.x+5-f.x); f.ang+=Math.max(-0.04, Math.min(0.04, Math.atan2(Math.sin(a-f.ang), Math.cos(a-f.ang))));
        if(f.t%84===0){ const q=Math.round(f.ang/(Math.PI/8))*(Math.PI/8); eShot(G, f.x+Math.cos(q)*9, f.y+Math.sin(q)*9, 2.4, q); } }
      else if(f.k==="pill"){ if(!onS(f)) continue; const c=f.t%220; f.st=c<110 ? 0 : c<125 ? 1 : c<205 ? 2 : 1;
        if(f.st===2 && (c===140 || c===160 || c===180)) eShot(G, f.x+12, f.y+6, 2.2); }
      else if(f.k==="drone"){ if(!onS(f)) { if(f.x<G.camX-40) f.dead=1; continue; } f.x-=1.1; f.y=f.y0+Math.sin(f.t*0.06)*14;
        if(--f.bombT<=0 && Math.abs(f.x+10-(p.x+5))<30){ f.bombT=70; G.eb.push({x:f.x+10, y:f.y+10, vx:0, vy:0.5, g:0.12, t:0, bomb:true}); } }
      // touching you
      const fx=f.k==="turret" ? f.x-8 : f.x, fy=f.k==="turret" ? f.y-8 : f.y;
      if(f.k!=="turret" && p.x+p.w>fx+2 && p.x<fx+f.w-2 && p.y+p.h>fy+2 && p.y<fy+f.h) killP(G, i); }
    G.foes=G.foes.filter(f=>!f.dead);
    // the boss
    if(G.boss) bossStep(G, i);
    // their shots
    for(let k=G.eb.length-1;k>=0;k--){ const b=G.eb[k]; b.t++; if(b.g) b.vy+=b.g; b.x+=b.vx; b.y+=b.vy;
      if(b.x<G.camX-10 || b.x>G.camX+W+10 || b.y>NR*TS || b.t>400){ G.eb.splice(k, 1); continue; }
      if(solid(tAt(S, Math.floor(b.x/TS), Math.floor(b.y/TS))) && b.t>4){ if(b.bomb || b.shell) boom(G, b.x, b.y); G.eb.splice(k, 1); continue; }
      if(b.x>p.x+1 && b.x<p.x+p.w-1 && b.y>p.y+1 && b.y<p.y+p.h-1){ killP(G, i); G.eb.splice(k, 1); } }
    // the guns that fall
    for(let k=G.items.length-1;k>=0;k--){ const o=G.items[k]; o.vy=Math.min(4, o.vy+0.2); const b={x:o.x, y:o.y, w:14, h:12, vy:o.vy}; move(G, b, o.vx, 0); move(G, b, 0, o.vy); o.x=b.x; o.y=b.y; if(b.ground){ o.vx=0; o.vy=0; }
      if(o.y>NR*TS){ G.items.splice(k, 1); continue; }
      if(p.x+p.w>o.x && p.x<o.x+14 && p.y+p.h>o.y && p.y<o.y+12){ p.gun=o.k; G.items.splice(k, 1); score(G, 1000); snd(i, "pick"); } }
    for(let k=G.fx.length-1;k>=0;k--){ const o=G.fx[k]; o.t++; if(o.t>(o.k==="txt" ? 60 : 24)) G.fx.splice(k, 1); }
  }

  /* THE BIG ONES at each stage's end: each a few parts that can be shot (a hp each) and a core whose end is the stage's */
  function bossMake(G){ const S=G.S, ax=S.ax*TS, gy=14*TS;
    if(S.St.boss==="gate"){ // the fence wall at the arena's right: two turrets on its face, the core at its foot, a door that lets runners out
      for(let r=4;r<14;r++) for(let c=S.ax+18;c<S.ax+22;c++){ S.g[r*S.cols+c]=2; tile(S.cx, S.St, 2, c*TS, r*TS, 2, c, r); }
      return {k:"gate", x:ax+18*TS, core:{x:ax+18*TS-14, y:gy-34, w:14, h:28, hp:40, max:40}, guns:[{x:ax+18*TS-6, y:6*TS+8, hp:10, ang:Math.PI}, {x:ax+18*TS-6, y:9*TS+8, hp:10, ang:Math.PI}], t:0, door:0}; }
    if(S.St.boss==="engine"){ // the armoured switcher: it rolls up and back; a mortar on its back, a gun low in its pilot, the plate over its works to shoot
      return {k:"engine", x:ax+13*TS, x0:ax+13*TS, y:gy-72, w:112, h:72, core:{dx:2, dy:40, w:14, h:26, hp:55, max:55}, t:0}; }
    // the ladle: a crane walking its rail under the roof, a pour of iron, its eye to shoot
    return {k:"ladle", x:ax+10*TS, y:3*TS, cx:ax+10*TS, core:{dx:20, dy:26, w:16, h:12, hp:60, max:60}, t:0, pour:0}; }
  function coreBox(B){ return B.k==="gate" ? B.core : {x:B.x+B.core.dx, y:B.y+B.core.dy, w:B.core.w, h:B.core.h}; }
  function bossHit(G, s, r, dmg, i){ const B=G.boss; if(B.dead) return false;
    if(B.k==="gate") for(const g of B.guns) if(g.hp>0 && Math.abs(s.x-g.x)<9+r && Math.abs(s.y-g.y)<9+r){ g.hp-=dmg; if(g.hp<=0){ boom(G, g.x, g.y, true); score(G, 2000); snd(i, "boom"); } else snd(i, "hit"); return true; }
    const c=coreBox(B);
    if(s.x+r>c.x && s.x-r<c.x+c.w && s.y+r>c.y && s.y-r<c.y+c.h){ B.core.hp-=dmg; B.flash=4; snd(i, "hit");
      if(B.core.hp<=0){ B.dead=1; score(G, 10000); snd(i, "boom"); for(let k=0;k<8;k++) G.fx.push({k:"boom", x:c.x+c.w/2+(k%3-1)*20, y:c.y+c.h/2-(k>>1)*10, t:-k*5, big:true}); G.clearT=1; G.eb.length=0; } return true; }
    // (the engine's armour and the crane's body stop a shot)
    if(B.k==="engine" && s.x>B.x && s.x<B.x+B.w && s.y>B.y && s.y<B.y+B.h){ snd(i, "tick"); return !s.big; }
    return false; }
  function bossStep(G, i){ const B=G.boss, p=G.p; if(B.dead) return; B.t++; if(B.flash>0) B.flash--;
    if(B.k==="gate"){
      for(const g of B.guns){ if(g.hp<=0) continue; const a=Math.atan2(p.y+10-g.y, p.x+5-g.x); g.ang+=Math.max(-0.05, Math.min(0.05, Math.atan2(Math.sin(a-g.ang), Math.cos(a-g.ang))));
        if((B.t+(g.y|0))%70===0) eShot(G, g.x+Math.cos(g.ang)*10, g.y+Math.sin(g.ang)*10, 2.6, Math.round(g.ang/(Math.PI/8))*(Math.PI/8)); }
      if(B.t%130===60){ G.foes.push({k:"run", x:B.x-14, y:14*TS-24, w:12, h:24, hp:1, vx:-1.4, vy:0, t:0}); B.door=20; } if(B.door>0) B.door--; }
    else if(B.k==="engine"){
      B.x=B.x0-Math.max(0, Math.sin(B.t*0.012))*70;
      if(p.x+p.w>B.x+4 && p.y+p.h>B.y+10) killP(G, i);
      if(B.t%90===30){ const tx=p.x+5, ty=p.y, sx=B.x+60, sy=B.y+6, T2=60; G.eb.push({x:sx, y:sy, vx:(tx-sx)/T2, vy:(ty-sy)/T2-0.12*T2/2, g:0.12, t:0, shell:true}); snd(i, "boom"); }
      if(B.t%120>=60 && B.t%120<84 && B.t%8===0) G.eb.push({x:B.x-2, y:14*TS-17, vx:-3, vy:0, t:0}); }
    else { // the crane: along its rail, pouring over you, a fan of shot now and then
      B.x=B.cx+Math.sin(B.t*0.015)*96;
      if(B.t%80===40){ G.eb.push({x:B.x+28, y:B.y+44, vx:0, vy:1, g:0.15, t:0, bomb:true, melt:true}); B.pour=16; } if(B.pour>0) B.pour--;
      if(B.t%120===0) for(const o of [-0.4, 0, 0.4]){ const a=Math.atan2(p.y+10-(B.y+32), p.x+5-(B.x+28))+o; G.eb.push({x:B.x+28, y:B.y+32, vx:Math.cos(a)*2.2, vy:Math.sin(a)*2.2, t:0}); } }
  }

  /* ======================================================================
     DRAWING
     ====================================================================== */
  function paint(x, G, t){
    const S=G.S, cam=Math.round(G.camX), p=G.p, [a, b]=G.bd, fa=Math.round(cam*0.15)%W, fb=Math.round(cam*0.45)%W;
    x.drawImage(a, -fa, Y0); x.drawImage(a, W-fa, Y0); x.drawImage(b, -fb, Y0); x.drawImage(b, W-fb, Y0);
    x.drawImage(S.can, cam, 0, W, NR*TS, 0, Y0, W, NR*TS);
    const X=(v)=>Math.round(v-cam), Y=(v)=>Math.round(v+Y0);
    // the boss
    const B=G.boss;
    if(B){ const fl=B.flash>0 && (B.flash%2);
      if(B.k==="gate"){ x.fillStyle="#3a3a40"; x.fillRect(X(B.x-2), Y(4*TS), 6, 10*TS); x.fillStyle="#a83a1a"; for(let k=0;k<6;k++) x.fillRect(X(B.x-2), Y(4*TS+k*26), 6, 3);
        for(const g of B.guns){ if(g.hp<=0){ x.fillStyle="#1a1a1e"; x.beginPath(); x.arc(X(g.x), Y(g.y), 7, 0, 7); x.fill(); continue; }
          x.fillStyle="#6a6a72"; x.beginPath(); x.arc(X(g.x), Y(g.y), 8, 0, 7); x.fill(); x.strokeStyle="#1a1a1e"; x.lineWidth=4; x.beginPath(); x.moveTo(X(g.x), Y(g.y)); x.lineTo(X(g.x+Math.cos(g.ang)*13), Y(g.y+Math.sin(g.ang)*13)); x.stroke(); }
        if(!B.dead){ const c=B.core; x.fillStyle="#2a2a30"; x.fillRect(X(c.x-3), Y(c.y-3), c.w+6, c.h+6); x.fillStyle=fl ? "#ffffff" : ["#ff3a1a","#ff7a2a","#ffd04a"][((t*8)|0)%3]; x.fillRect(X(c.x), Y(c.y), c.w, c.h);
          x.fillStyle="#1a1a1e"; for(let k=0;k<4;k++) x.fillRect(X(c.x), Y(c.y+3+k*7), c.w, 2); }
        if(B.door>0){ x.fillStyle="#0a0a0c"; x.fillRect(X(B.x), Y(14*TS-26), 14, 26); } }
      else if(B.k==="engine" && !B.dead){ const bx=X(B.x), by=Y(B.y);
        x.fillStyle="#4a3a34"; x.fillRect(bx+10, by+18, 100, 44); x.fillStyle="#8a3a2a"; x.fillRect(bx+10, by+18, 100, 6); x.fillStyle="#2a2a30"; x.fillRect(bx+70, by, 36, 30);
        x.fillStyle="#ffd060"; x.fillRect(bx+76, by+6, 10, 8); x.fillRect(bx+92, by+6, 10, 8);
        x.fillStyle="#3a3a40"; x.fillRect(bx+50, by+2, 18, 16); x.fillStyle="#1a1a1e"; x.fillRect(bx+56, by-6, 6, 10);
        x.fillStyle="#2a2a30"; for(let k=0;k<4;k++){ x.beginPath(); x.arc(bx+24+k*24, by+64, 8, 0, 7); x.fill(); } x.fillStyle="#6a6a72"; for(let k=0;k<4;k++) x.fillRect(bx+21+k*24, by+62, 6, 3);
        x.fillStyle="#5a5a62"; x.beginPath(); x.moveTo(bx+10, by+48); x.lineTo(bx-6, by+70); x.lineTo(bx+10, by+70); x.fill();
        const c=coreBox(B); x.fillStyle=fl ? "#ffffff" : "#c8a040"; x.fillRect(X(c.x), Y(c.y), c.w, c.h); x.fillStyle="#5a4a20"; for(let k=0;k<4;k++) x.fillRect(X(c.x), Y(c.y+3+k*6), c.w, 2); }
      else if(B.k==="ladle" && !B.dead){ const bx=X(B.x), by=Y(B.y);
        x.fillStyle="#3a3a40"; x.fillRect(0, Y(2*TS+4), W, 6); x.fillStyle="#5a5a62"; x.fillRect(bx+8, by-6, 40, 10);
        x.strokeStyle="#2a2a30"; x.lineWidth=2; x.beginPath(); x.moveTo(bx+16, by+4); x.lineTo(bx+16, by+24); x.moveTo(bx+40, by+4); x.lineTo(bx+40, by+24); x.stroke();
        x.fillStyle="#6a5a4a"; x.fillRect(bx+6, by+22, 44, 18); x.fillStyle="#a83a1a"; x.fillRect(bx+6, by+22, 44, 3);
        const c=coreBox(B); x.fillStyle=fl ? "#ffffff" : "#ff3a1a"; x.fillRect(X(c.x), Y(c.y), c.w, c.h); x.fillStyle="#ffd060"; x.fillRect(X(c.x+5), Y(c.y+3), 6, 4);
        x.fillStyle="#3a2a20"; x.beginPath(); x.moveTo(bx+14, by+40); x.lineTo(bx+42, by+40); x.lineTo(bx+36, by+52); x.lineTo(bx+20, by+52); x.fill();
        if(B.pour>0){ x.fillStyle="#ff9a2a"; x.fillRect(bx+26, by+50, 4, 14); } }
      if(!B.dead){ const c=B.core; x.fillStyle="#1a1a1e"; x.fillRect(W/2-60, Y0+4, 120, 6); x.fillStyle="#ff5a3a"; x.fillRect(W/2-59, Y0+5, 118*Math.max(0, c.hp/c.max), 4); } }
    for(const f of G.foes){ const d=p.x<f.x ? 1 : 0;
      if(f.k==="run"){ const s=SPR["run"+(((f.t/6)|0)%4)][f.vx<0 ? 1 : 0]; x.drawImage(s, X(f.x-3), Y(f.y)); }
      else if(f.k==="rifle") x.drawImage(SPR.rifle[f.dir<0 ? 1 : 0], X(f.x-3), Y(f.y));
      else if(f.k==="drone") x.drawImage(SPR.drone[((f.t/3)|0)%2], X(f.x), Y(f.y));
      else if(f.k==="pill") x.drawImage(f.st===2 ? SPR.pillO : SPR.pillC, X(f.x), Y(f.y));
      else if(f.k==="turret"){ x.fillStyle="#6a6a72"; x.beginPath(); x.arc(X(f.x), Y(f.y), 6, 0, 7); x.fill(); x.strokeStyle="#1a1a1e"; x.lineWidth=3; x.beginPath(); x.moveTo(X(f.x), Y(f.y)); x.lineTo(X(f.x+Math.cos(f.ang)*10), Y(f.y+Math.sin(f.ang)*10)); x.stroke();
        x.fillStyle="#ff3a1a"; x.fillRect(X(f.x)-1, Y(f.y)-1, 2, 2); } }
    for(const q of G.pods) if(q.live) x.drawImage(SPR.pod[((q.t/6)|0)%2], X(q.x), Y(q.yy));
    for(const o of G.items) x.drawImage(SPR["gun"+o.k], X(o.x), Y(o.y));
    // Dee
    if(!(p.inv>0 && !p.dead && ((G.t>>2)%2))){ let s;
      if(p.dead) s=dee("dead", 0, Math.min(2, (p.dead/10)|0), p.dir<0);
      else if(p.prone) s=dee("prone", 0, 0, p.dir<0);
      else if(p.spin && !p.ground) s=dee("spin", 0, ((G.t/4)|0)%4, p.dir<0);
      else if(p.vx) s=dee("run", p.aim, ((p.f)|0)%6, p.dir<0);
      else s=dee("stand", p.aim, 0, p.dir<0);
      x.drawImage(s, X(p.x+p.w/2-(p.dir<0 ? 16 : 8)), Y(p.y+p.h-24)); }
    // the shots, theirs and yours
    for(const s of G.shots){ x.fillStyle=s.big ? "#ff7a3a" : p.gun==="R" ? "#ffe060" : "#fff6d0"; const r=s.big ? 4 : 2; x.fillRect(X(s.x)-r, Y(s.y)-r, r*2, r*2); }
    for(const b of G.eb){ if(b.melt){ x.fillStyle="#ff9a2a"; x.beginPath(); x.arc(X(b.x), Y(b.y), 4, 0, 7); x.fill(); continue; }
      x.fillStyle=b.shell ? "#3a3a40" : b.bomb ? "#2a2a30" : "#ff5aa0"; x.beginPath(); x.arc(X(b.x), Y(b.y), b.shell ? 4 : 2.5, 0, 7); x.fill(); }
    for(const o of G.fx){ if(o.t<0) continue;
      if(o.k==="boom"){ const k=o.t/24, r=(o.big ? 18 : 10)*(0.4+k); x.fillStyle="rgba(255,"+(200-k*150|0)+",60,"+(1-k).toFixed(2)+")"; x.beginPath(); x.arc(X(o.x), Y(o.y), r, 0, 7); x.fill();
        x.fillStyle="rgba(60,50,40,"+(0.6*(1-k)).toFixed(2)+")"; x.beginPath(); x.arc(X(o.x)+3, Y(o.y)-r*0.5, r*0.6, 0, 7); x.fill(); }
      else if(o.k==="txt"){ _cbFont(x, 9); x.textAlign="center"; x.fillStyle="#8aff8a"; x.fillText(o.txt, X(o.x), Y(o.y-o.t*0.5)); } }
    // the top line: score, lives, the gun, the stage
    x.fillStyle="#000"; x.fillRect(0, 0, W, Y0); _cbFont(x, 11); x.textBaseline="middle";
    x.textAlign="left"; x.fillStyle="#ff9a3a"; x.fillText(String(G.score).padStart(7, "0"), 12, 14);
    for(let k=0;k<Math.min(5, G.lives);k++){ x.fillStyle="#e8641a"; x.fillRect(80+k*9, 9, 6, 3); x.fillStyle="#d8a07a"; x.fillRect(81+k*9, 12, 4, 4); }
    x.drawImage(SPR["gun"+(p.gun==="N" ? "W" : p.gun)], 0, 0, 16, 14, 132, 7, 13, 11); if(p.gun==="N"){ x.fillStyle="#000"; x.fillRect(132, 7, 13, 11); x.fillStyle="#8a8a92"; x.fillText("·", 136, 13); }
    x.textAlign="right"; x.fillStyle="#d8d0c0"; x.fillText("STAGE "+(G.si+1)+" · "+S.St.n, W-12, 14);
  }

  function newGame(){ const s=Math.max(0, Math.min(2, _RBR._stage||0));
    const G={score:0, lives:3, over:false, won:false, t:0, acc:0, p:{w:10, h:22, gun:"N", dir:1, aim:0}, jump:false};
    enter(G, s); return G; }
  let D=null; const AK={};
  // the attract mode: the river woods, played by itself
  function demo(){ if(!D){ D={score:0, lives:99, over:false, won:false, t:0, acc:0, p:{w:10, h:22, gun:"W", dir:1, aim:0}, jump:false}; enter(D, ((Date.now()/50000)|0)%3); D.msgT=0; } return D; }
  return {
    name:"RUST BELT RAID", col:"#ff9a3a", _stage:0,
    help:"RUST BELT RAID · A/D OR ARROWS RUN · W/S AIM, S LIES FLAT · SPACE OR K JUMPS · J OR F FIRES (HOLD) · N NEW GAME · ESC STEPS AWAY",
    newGame:newGame,
    key(G, e){ if(e.repeat) return; if(e.code==="Space" || e.code==="KeyK") G.jump=true; },
    lean(G, K){ return [(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0), (K.ArrowUp||K.KeyW) ? -1 : (K.ArrowDown||K.KeyS) ? 1 : 0]; },
    step(G, dt, K, i){ if(G.over) return; G.acc+=Math.min(dt, 0.1); while(G.acc>=1/60){ G.acc-=1/60; frame(G, K, i); if(G.over) break; } },
    done(G){ if(!G.saved){ G.saved=true; _cbAddTop("rustbelt", G.score, G.won ? "THE MILL" : "STAGE "+(G.si+1)); } },
    draw(x, G, t){ paint(x, G, t);
      if(G.won) _cbMid(x, "THE MILL IS SILENT", "THE BRIGADE IS SCRAP · SPACE TO PLAY AGAIN");
      else if(G.over) _cbMid(x, "GAME OVER", "SPACE CARRIES ON FROM STAGE "+(G.si+1));
      else if(G.clearT>0) _cbMid(x, "STAGE CLEAR", G.si<2 ? "ON TO "+STAGES[G.si+1].n : "");
      else if(G.msgT>0) _cbMid(x, "STAGE "+(G.si+1), G.S.St.n+" · ×"+G.lives);
      _cbTube(x); },
    attract(x, t, i){ const G=demo(), p=G.p, S=G.S;
      // (a little pilot: run right firing, jump at walls, gaps and anything close)
      AK.ArrowRight=true; AK.KeyJ=true; AK.ArrowUp=((t*0.7)|0)%3===0;
      const c=Math.floor((p.x+p.w+10)/TS), r=Math.floor((p.y+p.h-1)/TS);
      if(solid(tAt(S, c, r)) || !tAt(S, c, r+1) || tAt(S, c, r+1)===5 || G.foes.some(f=>f.x-p.x>0 && f.x-p.x<30 && Math.abs(f.y-p.y)<30)) G.jump=true;
      let n=0; G.acc=(G.acc||0)+1/12; while(G.acc>=1/60 && n++<8){ G.acc-=1/60; frame(G, AK, -1); }
      if(G.over || G.won || G.lives<90 || G.t>60*80 || G.clearT>0) D=null;
      paint(x, G, t);
      if(((t/7)|0)%2===0){ x.fillStyle="rgba(0,0,0,0.62)"; x.fillRect(40, 92, W-80, 76);
        x.textAlign="center"; x.textBaseline="middle"; _cbFont(x, 26); x.fillStyle="#ff9a3a"; x.fillText("RUST BELT", W/2, 114); x.fillStyle="#d8d0c0"; x.fillText("RAID", W/2, 146); }
      else { x.fillStyle="rgba(0,0,0,0.75)"; x.fillRect(40, 70, W-80, 110); _cbTopDraw(x, "rustbelt", 86, "#ff9a3a"); }
      _cbFoot(x, i, t); _cbTube(x); },
    // for tools and testing
    _debug:{build:build, frame:frame, enter:enter, STAGES:STAGES}
  };
})();
/* ---- into 18g's cabinets: cabinet 21 (12c's seventeenth) ---- */
_CBG[21]=_RBR;
{ const L=_cbTop("rustbelt"); if(L.length) CABS.hi[21]=L[0].s;
  const R=ARCADE.cabs && ARCADE.cabs[21]; if(R){ _RBR.attract(R.x, 0, 21); R.tex.needsUpdate=true; } }
