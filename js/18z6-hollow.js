"use strict";
/* REST AREA · 18z6-hollow.js
   the arcade's eighteenth cabinet (12c): Hollow Hall
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   18z6 · HOLLOW HALL
   Played the way 18g's are (the cabinet's own screen, the stick under your
   hand, N to start again, Esc or E to step away), registered into 18g's
   _CBG as cabinet 22, on the front wall past Rust Belt Raid.

   A side-scrolling whip-and-stairs game of its own. Up on Hollow Ridge the
   old Van Horne place has its lamps lit again after ninety years dark, and
   the things in it have come down the hill into the orchards. Tessa Kovac,
   who drove mules for the lumber camps, goes up with her granddad's
   bullwhip. Four stages, two parts each, a keeper at the end of each:
     1  THE GROUNDS, THE GREAT HALL     the Giant Moth
     2  THE CELLARS, THE CISTERN        Old Hound
     3  THE CLOCKWORKS, THE BELFRY      the Grandfather Clock
     4  THE GALLERY, THE CHAPEL         Judge Van Horne, and what he is
   The whip winds up behind her and cracks out in front; on the ground she
   stands to swing. It grows twice (a coil from a lamp or a candle): the
   braided whip, longer and twice as hard, then the steel cracker, longer
   again. Lamps and candles hold silver, the coin her side-arms cost:
     SPIKE    a railroad spike, straight and fast           1
     HATCHET  thrown high, comes down through anything     1
     LAMP OIL breaks on the floor and burns there           1
     SICKLE   flies out and comes back to her hand          1
     WATCH    stops everything but the clock               5
   II and III let two or three be out at once. A pasty in a cracked wall
   mends her, a purse is worth points, the chapel bell clears the screen,
   the mist vial makes her untouchable a while. A jump is a jump: once off
   the ground there is no steering it, and walking off an edge drops her
   straight down. A hit throws her back (never on the stairs); sixteen
   hits of health, three lives, three hundred on the clock a stage.

   Arrows or A/D walk; UP at the foot of a stair or DOWN at its head takes
   it, and UP / DOWN climb; DOWN crouches; SPACE or K jumps; J or F cracks
   the whip, and with UP held throws the side-arm.

   Each part is laid from hand-made pieces (`PC`, fifteen rows each: the
   floor the last two), its tiles drawn once onto a canvas of the whole
   part, the backdrops once per kind, and Tessa and everything else drawn
   once as each frame is first wanted. Its people, its places and its
   pictures are its own, drawn here; nothing comes from an image file.
   ---------------------------------------------------------------------- */
const _HHL=(function(){
  const W=_CB.W, TS=16, NR=15, Y0=40, FL=13;
  const GRAV=0.2, FALLMAX=4, WALKV=1, JUMPV=4.25, ATK=26, STAIRV=0.75;
  const WHIPL=[0, 26, 31, 44], WHIPD=[0, 1, 2, 2];
  const COST={k:1, h:1, o:1, s:1, w:5};
  const rng=(s)=>()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
  const SND={whip:"swish", hit:"knock", cand:"pop", coin:"coin", item:"jingle", hurt:"invhit", die:"die", kill:"invkill", boss:"bell", thr:"whoosh",
    fire:"zap", boom:"boom", brk:"brick", tone:"tone", splash:"drip", stop:"ding", bell:"bell", thud:"thump", clock:"chains", howl:"wheel"};
  const snd=(i, k)=>{ if(i>=0) window._cbSnd(i, SND[k]||k); };
  const mk=(w, h)=>{ const c=cvs(w, h); return [c, c.getContext("2d")]; };
  const sgn=(v)=>v<0 ? -1 : 1;

  /* ======================================================================
     THE PIECES
     Fifteen rows each; a piece lists only the rows that are not open air
     (rows 13 and 14, the floor, default to blocks; `ceil` puts a ceiling
     in row 0; `pil` stands pillars in the given columns). Every piece
     starts and ends on floor. A jump climbs two blocks and crosses two.
       #  block    %  cracked block (whip it)   P  one with a pasty in it   M  one with a purse
       /  a stair rising to the right   \  one rising to the left   ^  spikes   ~  deep water
       m  a moving platform: it runs over the open floor beneath it
       i  a lamp or candle (silver)   e  a lamp with a silver dollar   u  a whip coil   $ a purse
       k h o s w  a lamp holding SPIKE, HATCHET, LAMP OIL, SICKLE, WATCH   2  II / III   b  bell   v  vial
       B bat  C crow  J imp  K bone miner  A iron sentry  R rat  G a gargoyle's head in the wall
       Z ghouls  Q wisps  Y bog men: they keep coming while you are in the piece
     ====================================================================== */
  function pc(w, o, ceil, pil){
    const rows=[];
    for(let r=0;r<NR;r++){ let s=o[r]!==undefined ? o[r] : (r>=FL || (r===0 && ceil)) ? "#".repeat(w) : ".".repeat(w);
      if(s.length!==w) throw new Error("hollow: piece row "+r+" is "+s.length+" wide, not "+w+": "+s);
      if(pil && r>0 && r<FL) s=s.split("").map((ch, c)=>ch==="." && pil.includes(c) ? "|" : ch).join("");
      rows.push(s); }
    return rows; }
  const rowsOf=(w, from, to, s)=>{ const o={}; for(let r=from;r<=to;r++) o[r]=s; return o; };
  const PC={
    // ---- the grounds, out of doors
    gStart:pc(16, {11:"......i.......u."}),
    gLane: pc(16, {0:"Z...............", 11:"...i.......i...."}),
    gGap:  pc(16, {11:"..........i.....", 12:"........##......", 13:"#####..###..####", 14:"#####..###..####"}),
    gWall: pc(16, {3:"........B.......", 8:"....i.....i.....", 10:"..../######\\....", 11:".../.######.\\...", 12:"../..######..\\.."}),
    gYard: pc(16, {0:"Z...............", 3:"..........B.....", 11:"..i.........i...", 12:"............P..."}),
    gBats: pc(16, {2:"...B......B.....", 11:".....i......$..."}),
    gFount:pc(20, {9:".........k..........", 11:"......########......", 12:"......########......"}),
    // ---- the great hall
    hStart:pc(16, {11:"...i.........i.."}, true, [8]),
    hUp:   pc(16, {2:"..........B.....", 6:".............h..", 8:"......./########", 9:"....../.........", 10:"...../..........", 11:"..../.......i...", 12:".../............"}, true),
    hBalc: pc(16, {2:"....B...........", 6:"...i.......i....", 7:"......A.........", 8:"################", 11:"...i.......i....", 12:"..........A....."}, true),
    hDown: pc(16, {8:"####\\...........", 9:".....\\..........", 10:"......\\.........", 11:".......\\....i...", 12:"........\\......."}, true),
    hBreak:pc(16, Object.assign(rowsOf(16, 1, 10, "..........#....."), {11:"....i.....P.....", 12:"..........%....."}), true),
    hSent: pc(16, {3:"......B.........", 11:"...i........i...", 12:"......A........."}, true, [2, 13]),
    // ---- the cellars
    cStart:pc(16, Object.assign(rowsOf(16, 8, 12, "################"), {6:"....i.......i..."}), true),
    cDown: pc(16, {8:"###\\............", 9:"###.\\...........", 10:"###..\\..........", 11:"###...\\...i.....", 12:"###....\\....K..."}, true),
    cSpike:pc(16, {11:"..i..........i..", 12:".......^^.....R."}, true),
    cShelf:pc(18, {7:".........o........", 9:"...../#######.....", 10:"..../.............", 11:".../..............", 12:"../...........J...",
                   13:"########....######", 14:"########....######"}, true),
    cRats: pc(16, {11:"...i.......e....", 12:"....R.....R....."}, true),
    cMine: pc(16, {9:".....i.....MK...", 10:"...........##...", 11:".....#....###...", 12:"....###..####..."}, true),
    // ---- the cistern
    dStart:pc(16, {11:"....i.......i..."}, true),
    dPier: pc(16, {1:"Y...............", 11:"..i.......i.....", 13:"####~~####~~####", 14:"####~~####~~####"}, true),
    dPlat: pc(18, {1:"Y.................", 9:"........i.........", 12:"...m..............", 13:"###~~~~~~~~~~~~###", 14:"###~~~~~~~~~~~~###"}, true),
    dBog:  pc(16, {1:"Y...............", 11:"...i.......s....", 12:".......#........", 13:"####~~####~~####", 14:"####~~####~~####"}, true),
    dWalk: pc(20, {1:"Q...................", 7:".......2....i.......", 9:".../##########\\.....", 10:"../............\\....", 11:"./..............\\...",
                   12:"/................\\..", 13:"####~~~~~~~~~~######", 14:"####~~~~~~~~~~######"}, true),
    // ---- the clockworks
    eStart:pc(16, {11:"...i........i..."}, true),
    ePit:  pc(18, {10:".........i........", 12:"...m..............", 13:"###............###", 14:"###............###"}, true),
    eGarg: pc(16, {10:"............J...", 11:"........G#######", 12:"........########"}, true),
    eShaft:pc(22, {5:"..........i.i.........", 6:"........C....C........", 7:"....../########\\......", 8:"...../..........\\.....",
                   9:"..../............\\....", 10:".../..............\\...", 11:"../................\\..", 12:"./..................\\.",
                   13:"##..................##", 14:"##..................##"}, true),
    eImps: pc(16, {11:"......w.........", 12:"..J.........J...", 13:"######..########", 14:"######..########"}, true),
    // ---- the belfry, open to the sky
    fStart:pc(16, {11:"...i.........i.."}),
    fSpike:pc(16, {10:".....i...i......", 12:"...^^##^^##^^..."}),
    fLevel:pc(16, {3:"..........B.....", 8:".....v..........", 9:".......A........", 10:".../########....", 11:"../.............", 12:"./......A......."}),
    fBells:pc(16, {0:"Q...............", 3:"...B......B.....", 11:"..i....b....i..."}),
    // ---- the gallery
    kStart:pc(16, {11:"...i.........i.."}, true, [7]),
    kHang: pc(16, Object.assign(rowsOf(16, 1, 8, "..........##...."), {9:"..........G#....", 11:"....i.......i...", 12:"..R............."}), true),
    kMine: pc(16, {9:".....i.....%K...", 10:"...........##...", 11:".....#....###...", 12:"....###..####..."}, true),
    kBreak:pc(16, Object.assign(rowsOf(16, 1, 10, ".........#......"), {11:"...i.....M......", 12:".........P...A.."}), true),
    kUp:   pc(16, {2:"..........B.....", 6:".............u..", 8:"......./########", 9:"....../.........", 10:"...../..........", 11:"..../.......i...", 12:".../.......K...."}, true),
    kBalc: pc(16, {6:"...i.......h....", 7:"......A.........", 8:"################", 11:"...i.......i....", 12:".......K........"}, true),
    // ---- the chapel
    lStart:pc(16, {11:"...i.........i.."}, true, [5, 11]),
    lWisp: pc(16, {1:"Q...............", 11:"...i.......v....", 12:"........R......."}, true),
    lSpike:pc(16, {10:".....i...i......", 12:"...^^##^^##^^...", 3:"......B........."}, true),
    lGarg: pc(16, {10:"............A...", 11:"........G#######", 12:"........########"}, true),
    lBells:pc(16, {1:"Z...............", 3:"...B......B.....", 11:"..i....b....P..."}, true)
  };
  // the way on: a doorway in a wall at a part's end
  PC.END=pc(8, Object.assign(rowsOf(8, 0, 10, "......##"), {11:"........", 12:"........"}));
  // the keeper's room: the camera stops on it
  PC.ARG=pc(21, {}, true); PC.ARO=pc(21, {});

  const STAGES=[
    {n:"THE GROUNDS", secs:[
      {n:"THE GROUNDS", kind:"grounds", parts:["gStart", "gLane", "gGap", "gWall", "gYard", "gBats", "gLane", "gFount", "END"]},
      {n:"THE GREAT HALL", kind:"hall", parts:["hStart", "hUp", "hBalc", "hDown", "hBreak", "hSent", "ARG"], boss:"moth"}]},
    {n:"THE CELLARS", secs:[
      {n:"THE CELLARS", kind:"cellar", parts:["cStart", "cDown", "cSpike", "cShelf", "cRats", "cMine", "cSpike", "END"]},
      {n:"THE CISTERN", kind:"cistern", parts:["dStart", "dPier", "dPlat", "dBog", "dWalk", "ARG"], boss:"hound"}]},
    {n:"THE CLOCK TOWER", secs:[
      {n:"THE CLOCKWORKS", kind:"tower", parts:["eStart", "ePit", "eGarg", "eShaft", "eImps", "ePit", "END"]},
      {n:"THE BELFRY", kind:"belfry", parts:["fStart", "fSpike", "fLevel", "fBells", "fSpike", "ARO"], boss:"clock"}]},
    {n:"THE KEEP", secs:[
      {n:"THE GALLERY", kind:"gallery", parts:["kStart", "kHang", "kMine", "kBreak", "kUp", "kBalc", "hDown", "END"]},
      {n:"THE CHAPEL", kind:"chapel", parts:["lStart", "lWisp", "lSpike", "lGarg", "lBells", "lWisp", "ARG"], boss:"judge"}]}];
  const BOSSN={moth:"THE GIANT MOTH", hound:"OLD HOUND", clock:"THE GRANDFATHER CLOCK", judge:"JUDGE VAN HORNE"};

  // a part: its tiles, its stairs, its platforms, what is in it
  const CANDS="ikhoswu2bv$e", FOES="BCJKAR";
  function build(si, sec){
    const Sc=STAGES[si].secs[sec], parts=Sc.parts.map(n=>[n, PC[n]]);
    const cols=parts.reduce((a, p)=>a+p[1][0].length, 0), g=new Uint8Array(cols*NR), brk={}, things=[], zones=[], plats=[], stairs=[];
    // tile codes: 0 air 1 block 2 cracked 3 spikes 4 water 5 pillar (behind) 7 stair / 8 stair \
    let ox=0, ax=-1;
    for(const [nm, p] of parts){ const w=p[0].length; if(nm.startsWith("AR")) ax=ox;
      for(let r=0;r<NR;r++) for(let c=0;c<w;c++){ const ch=p[r][c], x=ox+c, i=r*cols+x;
        if(ch==="#") g[i]=1; else if(ch==="%") g[i]=2; else if(ch==="P" || ch==="M"){ g[i]=2; brk[i]=ch; }
        else if(ch==="^") g[i]=3; else if(ch==="~") g[i]=4; else if(ch==="|") g[i]=5; else if(ch==="/") g[i]=7; else if(ch==="\\") g[i]=8;
        else if(ch==="G"){ g[i]=1; things.push({k:"G", x:x*TS, y:r*TS}); }
        else if(ch==="m") plats.push({c:x, r:r});
        else if(ch==="Z" || ch==="Q" || ch==="Y") zones.push({k:ch, x0:ox*TS, x1:(ox+w)*TS});
        else if(CANDS.includes(ch)) things.push({k:"cand", it:ch, x:x*TS+8, y:r*TS});
        else if(FOES.includes(ch)) things.push({k:ch, x:x*TS+8, y:(r+1)*TS}); }
      ox+=w; }
    // the stairs: a run of / from its foot up to the right, of \ up to the left
    for(let r=0;r<NR;r++) for(let c=0;c<cols;c++){ const k=g[r*cols+c];
      if(k===7 && !(c>0 && r<NR-1 && g[(r+1)*cols+c-1]===7)){ let n=0; while(c+n<cols && r-n>=0 && g[(r-n)*cols+c+n]===7) n++; stairs.push({d:1, fx:c*TS, fy:(r+1)*TS, L:n*TS}); }
      if(k===8 && !(c<cols-1 && r<NR-1 && g[(r+1)*cols+c+1]===8)){ let n=0; while(c-n>=0 && r-n>=0 && g[(r-n)*cols+c-n]===8) n++; stairs.push({d:-1, fx:(c+1)*TS, fy:(r+1)*TS, L:n*TS}); } }
    const sol=(k)=>k===1 || k===2;
    // a platform runs over the open floor beneath it
    const pl=plats.map(q=>{ let lo=q.c, hi=q.c; while(lo>0 && !sol(g[FL*cols+lo-1])) lo--; while(hi<cols-1 && !sol(g[FL*cols+hi+1])) hi++;
      const x0=lo*TS, x1=Math.max(x0, (hi+1)*TS-48); return {x:x0, y:q.r*TS, x0:x0, x1:x1, v:0.6}; });
    const wcols=[]; for(let c=0;c<cols;c++) if(g[FL*cols+c]===4) wcols.push(c);
    return {si:si, sec:sec, Sc:Sc, kind:Sc.kind, P:PAL[Sc.kind], cols:cols, g:g, brk:brk, things:things, zones:zones, plats:pl, stairs:stairs, ax:ax, wcols:wcols};
  }

  /* ======================================================================
     PICTURES
     ====================================================================== */
  const PAL={
    grounds:{blk:"#5a5a66", blkL:"#7a7a86", blkD:"#3a3a46", mort:"#2e2e38", top:"#4a6a3a", topL:"#6a8a4a", pil:"#24242e", water:"#1a3a5a", waterL:"#5a8ab0", cand:"lamp"},
    hall:   {blk:"#7a5a42", blkL:"#9a7a5a", blkD:"#4a3426", mort:"#3a2618", top:"#7a2a2a", topL:"#a04a3a", pil:"#2a1416", water:"#1a2a4a", waterL:"#4a6aa0", cand:"cand"},
    cellar: {blk:"#6a3a2a", blkL:"#8a5a42", blkD:"#3e2218", mort:"#2a160e", top:"#5a4a3a", topL:"#7a6a52", pil:"#1e100a", water:"#1a2a2a", waterL:"#4a7a6a", cand:"torch"},
    cistern:{blk:"#4a5a52", blkL:"#6a7a6e", blkD:"#2a3632", mort:"#1e2826", top:"#3a6a3a", topL:"#5a8a4a", pil:"#142020", water:"#123a3a", waterL:"#4a9a8a", cand:"torch"},
    tower:  {blk:"#5a4a3a", blkL:"#7a6a52", blkD:"#3a2e22", mort:"#2a2018", top:"#6a5a40", topL:"#8a7a58", pil:"#1e1610", water:"#1a2a3a", waterL:"#4a6a8a", cand:"torch"},
    belfry: {blk:"#6a6a72", blkL:"#8a8a94", blkD:"#44444c", mort:"#30303a", top:"#5a5a62", topL:"#7a7a84", pil:"#202028", water:"#1a2a3a", waterL:"#4a6a8a", cand:"cand"},
    gallery:{blk:"#4a3a5a", blkL:"#6a5a7a", blkD:"#2e2438", mort:"#1e1828", top:"#6a2a3a", topL:"#8a4a52", pil:"#1a1222", water:"#1a2a3a", waterL:"#4a6a8a", cand:"cand"},
    chapel: {blk:"#5a5a6a", blkL:"#7a7a8a", blkD:"#383844", mort:"#26262e", top:"#4a3a6a", topL:"#6a5a8a", pil:"#16121e", water:"#1a2a3a", waterL:"#4a6a8a", cand:"cand"}};
  function tile(x, P, k, px, py, up, c, r){
    if(k===1 || k===2){ x.fillStyle=P.blk; x.fillRect(px, py, TS, TS);
      // two courses of stone a block, the joints staggered
      x.fillStyle=P.blkL; x.fillRect(px, py, TS, 1); x.fillRect(px, py+8, TS, 1);
      x.fillStyle=P.mort; x.fillRect(px, py+7, TS, 1); x.fillRect(px, py+15, TS, 1);
      const j=(r+c)%2 ? 5 : 11; x.fillRect(px+j, py, 1, 7); x.fillRect(px+(j+8)%16, py+8, 1, 7);
      x.fillStyle=P.blkD; x.fillRect(px+((c*5+r*3)%12)+2, py+3, 2, 1); x.fillRect(px+((c*7+r)%11)+3, py+11, 3, 1);
      if(up!==1 && up!==2){ x.fillStyle=P.top; x.fillRect(px, py, TS, 3); x.fillStyle=P.topL; x.fillRect(px, py, TS, 1); }
      if(k===2){ x.fillStyle="#1a1214"; x.fillRect(px+4, py+3, 1, 4); x.fillRect(px+5, py+6, 1, 3); x.fillRect(px+6, py+8, 3, 1); x.fillRect(px+9, py+9, 1, 4); x.fillRect(px+10, py+12, 2, 1);
        x.fillRect(px+11, py+2, 1, 3); x.fillRect(px+12, py+4, 2, 1); } }
    else if(k===3){ x.fillStyle="#3a3a42"; x.fillRect(px, py+14, TS, 2);
      for(let s=0;s<4;s++){ x.fillStyle="#8a8a94"; x.beginPath(); x.moveTo(px+s*4, py+14); x.lineTo(px+s*4+2, py+5); x.lineTo(px+s*4+4, py+14); x.fill(); x.fillStyle="#c8c8d0"; x.fillRect(px+s*4+2, py+6, 1, 3); } }
    else if(k===4){ x.fillStyle=P.water; x.fillRect(px, py+(up===4 ? 0 : 4), TS, TS-(up===4 ? 0 : 4)); }
    else if(k===5){ x.fillStyle=P.pil; x.fillRect(px+2, py, 12, TS); x.fillStyle="rgba(255,255,255,0.06)"; x.fillRect(px+4, py, 2, TS); x.fillStyle="rgba(0,0,0,0.25)"; x.fillRect(px+10, py, 2, TS);
      if(up!==5){ x.fillStyle=P.pil; x.fillRect(px, py, TS, 4); } }
    else if(k===7 || k===8){ // two treads a cell, on the line from its low corner to its high one
      const a=k===7 ? 0 : 8, b=k===7 ? 8 : 0;
      for(const [sx, sy] of [[px+a, py+12], [px+b, py+4]]){ x.fillStyle=P.blk; x.fillRect(sx, sy, 8, 4); x.fillStyle=P.blkL; x.fillRect(sx, sy, 8, 1); x.fillStyle=P.mort; x.fillRect(sx, sy+3, 8, 1); }
      x.fillStyle=P.blkD; x.fillRect(px+(k===7 ? 0 : 12), py+12+3, 4, 1); }
  }
  function paintStage(S){
    const [c, x]=mk(S.cols*TS, NR*TS); S.can=c; S.cx=x;
    for(let r=0;r<NR;r++) for(let col=0;col<S.cols;col++){ const k=S.g[r*S.cols+col]; if(k) tile(x, S.P, k, col*TS, r*TS, r>0 ? S.g[(r-1)*S.cols+col] : 1, col, r); }
  }
  // the backdrops: two layers a kind of place, seamless across the width, made the first time each is wanted
  const BDC={};
  function gear(x, cx, cy, R, n, col, hole){
    x.fillStyle=col; x.beginPath();
    for(let k=0;k<n*2;k++){ const a0=k/(n*2)*Math.PI*2, a1=(k+1)/(n*2)*Math.PI*2, rr=k%2 ? R : R*0.84;
      x.lineTo(cx+Math.cos(a0)*rr, cy+Math.sin(a0)*rr); x.lineTo(cx+Math.cos(a1)*rr, cy+Math.sin(a1)*rr); }
    x.fill(); x.fillStyle=hole; x.beginPath(); x.arc(cx, cy, R*0.25, 0, 7); x.fill();
    for(let k=0;k<4;k++){ const a=k*Math.PI/2+0.4; x.beginPath(); x.arc(cx+Math.cos(a)*R*0.55, cy+Math.sin(a)*R*0.55, R*0.14, 0, 7); x.fill(); } }
  function bdFor(kind){
    if(BDC[kind]) return BDC[kind];
    const H=NR*TS, [a, ax]=mk(W, H), [b, bx]=mk(W, H), R=rng(kind.length*977+kind.charCodeAt(0));
    const grad=(c0, c1)=>{ const gr=ax.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, c0); gr.addColorStop(1, c1); ax.fillStyle=gr; ax.fillRect(0, 0, W, H); };
    const stars=(n)=>{ for(let k=0;k<n;k++){ ax.fillStyle=R()<0.3 ? "#d8d0e8" : "#8a84a8"; ax.fillRect((R()*W)|0, (R()*H*0.6)|0, 1, 1); } };
    const arch=(c, x0, y0, w, h, col)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(x0, y0+h); c.lineTo(x0, y0+w/2); c.arc(x0+w/2, y0+w/2, w/2, Math.PI, 0); c.lineTo(x0+w, y0+h); c.fill(); };
    if(kind==="grounds"){ grad("#0c0a20", "#3a2a4e"); stars(70);
      ax.fillStyle="#d8d0b0"; ax.beginPath(); ax.arc(262, 46, 17, 0, 7); ax.fill(); ax.fillStyle="#c0b898"; ax.beginPath(); ax.arc(256, 42, 4, 0, 7); ax.arc(268, 52, 3, 0, 7); ax.fill();
      ax.fillStyle="#1a1628"; ax.beginPath(); ax.moveTo(0, H); for(let i=0;i<=W;i+=6) ax.lineTo(i, 150+Math.sin(i/W*Math.PI*2)*16+Math.sin(i/W*Math.PI*6)*5); ax.lineTo(W, H); ax.fill();
      // the house on its hill, far off, a few windows lit
      ax.fillStyle="#120e1c"; ax.fillRect(70, 98, 80, 50); ax.fillRect(64, 74, 14, 74); ax.fillRect(132, 84, 12, 64); ax.fillRect(98, 82, 22, 20);
      for(const [tx, ty, tw] of [[64, 74, 14], [132, 84, 12], [98, 82, 22]]){ ax.beginPath(); ax.moveTo(tx-2, ty); ax.lineTo(tx+tw/2, ty-14); ax.lineTo(tx+tw+2, ty); ax.fill(); }
      ax.fillStyle="#d8a040"; for(const [wx, wy] of [[68, 86], [80, 112], [104, 110], [120, 124], [136, 96], [92, 128]]) ax.fillRect(wx, wy, 3, 4);
      bx.fillStyle="#0e0c16"; for(let k=0;k<3;k++){ const tx=30+k*110+R()*30; bx.fillRect(tx, 110, 5, 130);
        const br=(x0, y0, ang, len, d)=>{ if(d>4 || len<4) return; const x1=x0+Math.sin(ang)*len, y1=y0-Math.cos(ang)*len; bx.strokeStyle="#0e0c16"; bx.lineWidth=Math.max(1, 4-d); bx.beginPath(); bx.moveTo(x0, y0); bx.lineTo(x1, y1); bx.stroke();
          br(x1, y1, ang-0.5-R()*0.3, len*0.7, d+1); br(x1, y1, ang+0.4+R()*0.3, len*0.66, d+1); };
        br(tx+2, 112, -0.1, 30, 0); }
      bx.fillStyle="#18141e"; bx.fillRect(0, 186, W, 3); bx.fillRect(0, 200, W, 2);
      for(let i=2;i<W;i+=7){ bx.fillRect(i, 180, 2, 30); bx.beginPath(); bx.moveTo(i-1, 181); bx.lineTo(i+1, 175); bx.lineTo(i+3, 181); bx.fill(); } }
    else if(kind==="hall"){ grad("#2a1014", "#140608");
      for(const wx of [30, 142, 254]){ arch(ax, wx, 30, 52, 120, "#3a1a1e"); arch(ax, wx+5, 35, 42, 112, "#22304e");
        ax.fillStyle="rgba(140,160,210,0.16)"; ax.beginPath(); ax.moveTo(wx+10, 60); ax.lineTo(wx+38, 60); ax.lineTo(wx+70, 220); ax.lineTo(wx+30, 220); ax.fill();
        ax.fillStyle="#3a1a1e"; ax.fillRect(wx+25, 35, 2, 112); ax.fillRect(wx+5, 92, 42, 2); }
      for(const px of [104, 216, 328]){ bx.fillStyle="#1e0c10"; bx.fillRect(px-9, 0, 18, H); bx.fillStyle="#2a1418"; bx.fillRect(px-11, 20, 22, 6); bx.fillRect(px-11, 200, 22, 8);
        bx.fillStyle="#5a1218"; bx.beginPath(); bx.moveTo(px+9, 10); bx.quadraticCurveTo(px+30, 80, px+14, 180); bx.lineTo(px+9, 180); bx.fill();
        bx.beginPath(); bx.moveTo(px-9, 10); bx.quadraticCurveTo(px-30, 80, px-14, 180); bx.lineTo(px-9, 180); bx.fill(); } }
    else if(kind==="cellar"){ grad("#24140c", "#140a06");
      for(let y=0;y<H;y+=8) for(let x=(y/8)%2 ? 0 : 8;x<W;x+=16){ ax.fillStyle=R()<0.5 ? "#2c180e" : "#20120a"; ax.fillRect(x, y, 15, 7); }
      for(const wx of [20, 132, 244]) arch(ax, wx, 70, 72, 170, "#0e0604");
      for(let k=0;k<6;k++){ const bxp=8+k*56; for(let j=0;j<2;j++){ const cy=196-j*26;
        bx.fillStyle="#3a2414"; bx.beginPath(); bx.ellipse(bxp+20, cy, 22, 13, 0, 0, 7); bx.fill(); bx.fillStyle="#2a1a0e"; bx.beginPath(); bx.ellipse(bxp+20, cy, 9, 12, 0, 0, 7); bx.fill();
        bx.fillStyle="#1a120a"; bx.fillRect(bxp+4, cy-12, 2, 24); bx.fillRect(bxp+34, cy-12, 2, 24); } } }
    else if(kind==="cistern"){ grad("#0a1e22", "#061012");
      for(const wx of [0, 112, 224]){ ax.fillStyle="#0e2a2c"; ax.fillRect(wx, 0, 16, H); arch(ax, wx+16, 40, 96, 200, "#081618"); ax.fillStyle="#123234"; ax.fillRect(wx, 30, 112, 6); }
      for(let k=0;k<5;k++){ const px=30+k*66; bx.strokeStyle="#0a1618"; bx.lineWidth=3; bx.beginPath(); bx.moveTo(px, 0); bx.lineTo(px, 40+R()*60); bx.stroke(); }
      bx.fillStyle="#0c1a1c"; bx.fillRect(0, 22, W, 5); for(let k=0;k<W;k+=40) bx.fillRect(k, 22, 4, 12); }
    else if(kind==="tower"){ grad("#1e1430", "#6a3a3a");
      gear(ax, 70, 90, 56, 14, "#140e16", "#2a1c28"); gear(ax, 190, 170, 44, 11, "#140e16", "#2a1c28"); gear(ax, 290, 60, 38, 10, "#140e16", "#2a1c28");
      bx.strokeStyle="#1e1610"; bx.lineWidth=6; bx.beginPath(); bx.moveTo(0, 30); bx.lineTo(W, 120); bx.moveTo(W*0.4, 0); bx.lineTo(W*0.4, H); bx.stroke();
      gear(bx, 140, 70, 18, 8, "#2a2018", "#3a2a1e"); gear(bx, 300, 160, 14, 7, "#2a2018", "#3a2a1e");
      bx.strokeStyle="#2a2420"; bx.lineWidth=2; for(const cx of [40, 250]){ bx.beginPath(); bx.moveTo(cx, 0); bx.lineTo(cx, 150); bx.stroke(); } }
    else if(kind==="belfry"){ grad("#0a1022", "#2a2a4a"); stars(40);
      ax.fillStyle="#22223a"; for(let k=0;k<5;k++){ ax.beginPath(); ax.ellipse(R()*W, 30+R()*60, 40+R()*30, 8+R()*6, 0, 0, 7); ax.fill(); }
      for(const [cx, cy, s] of [[80, 60, 1], [250, 80, 0.8]]){ ax.fillStyle="#16141e"; ax.fillRect(cx-2, 0, 4, cy-20*s);
        ax.beginPath(); ax.moveTo(cx-10*s, cy-20*s); ax.quadraticCurveTo(cx-14*s, cy+10*s, cx-30*s, cy+28*s); ax.lineTo(cx+30*s, cy+28*s); ax.quadraticCurveTo(cx+14*s, cy+10*s, cx+10*s, cy-20*s); ax.fill(); }
      bx.fillStyle="#14121a"; bx.fillRect(0, 10, W, 8); for(let k=0;k<W;k+=84){ bx.beginPath(); bx.moveTo(k, 18); bx.lineTo(k+42, 60); bx.lineTo(k+84, 18); bx.lineTo(k+76, 18); bx.lineTo(k+42, 50); bx.lineTo(k+8, 18); bx.fill(); } }
    else if(kind==="gallery"){ grad("#1e1828", "#120e18");
      ax.fillStyle="#2a2034"; ax.fillRect(0, 150, W, 90); ax.fillStyle="#3a2e46"; ax.fillRect(0, 150, W, 3);
      for(const [fx, fy, fw, fh] of [[24, 40, 50, 66], [130, 30, 70, 86], [256, 46, 50, 60]]){ ax.fillStyle="#8a6a2a"; ax.fillRect(fx-4, fy-4, fw+8, fh+8); ax.fillStyle="#5a4218"; ax.fillRect(fx-2, fy-2, fw+4, fh+4);
        ax.fillStyle="#241a16"; ax.fillRect(fx, fy, fw, fh); ax.fillStyle="#4a3a30"; ax.beginPath(); ax.ellipse(fx+fw/2, fy+fh*0.38, fw*0.18, fh*0.17, 0, 0, 7); ax.fill();
        ax.fillStyle="#1a1414"; ax.fillRect(fx+fw*0.25, fy+fh*0.58, fw*0.5, fh*0.42); ax.fillStyle="#6a5a4a"; ax.fillRect(fx+fw/2-3, fy+fh*0.36, 1, 1); ax.fillRect(fx+fw/2+2, fy+fh*0.36, 1, 1); }
      for(const px of [100, 230]){ bx.fillStyle="#2a1438"; bx.beginPath(); bx.moveTo(px-12, 0); bx.quadraticCurveTo(px-4, 90, px-14, 200); bx.lineTo(px+14, 200); bx.quadraticCurveTo(px+4, 90, px+12, 0); bx.fill();
        bx.fillStyle="#1a0e24"; bx.fillRect(px-1, 0, 2, 200); }
      for(const px of [40, 300]){ bx.fillStyle="#3a3646"; bx.fillRect(px-7, 168, 14, 40); bx.fillRect(px-10, 166, 20, 4); bx.beginPath(); bx.arc(px, 156, 8, 0, 7); bx.fill(); bx.fillRect(px-9, 160, 18, 6); } }
    else { // the chapel: glass in the windows, red, blue and gold
      grad("#141022", "#0a0812");
      const PANE=["#7a1a2a", "#1a3a7a", "#a8822a", "#2a6a3a", "#5a2a6a"];
      for(const wx of [40, 148, 256]){ arch(ax, wx-4, 26, 48, 134, "#0a0810");
        for(let y=36;y<156;y+=10) for(let x=wx;x<wx+40;x+=10){ if(y<46 && (x<wx+10 || x>=wx+30)) continue; ax.fillStyle=PANE[((x*7+y*3)/10|0)%5]; ax.fillRect(x+1, y+1, 8, 8); }
        ax.fillStyle="rgba(200,160,120,0.06)"; ax.beginPath(); ax.moveTo(wx, 80); ax.lineTo(wx+40, 80); ax.lineTo(wx+60, 240); ax.lineTo(wx-20, 240); ax.fill(); }
      for(const px of [112, 224]){ bx.fillStyle="#100c18"; bx.fillRect(px-8, 0, 16, H); bx.fillRect(px-11, 0, 22, 10); }
      bx.fillStyle="#0c0a12"; for(let k=0;k<W;k+=42){ bx.fillRect(k+4, 186, 30, 4); bx.fillRect(k+6, 172, 3, 30); bx.fillRect(k+30, 178, 3, 24); } }
    return (BDC[kind]=[a, b]); }

  /* TESSA: drawn limb by limb as each pose is first wanted, and kept, with its mirror. A pose is what she is doing (stand,
     walk and its four frames, crouch, jump, hurt, a step up or down a stair, dead) and, swinging, the swing's three
     moments over each of five stances (standing, crouched, in the air, a step up, a step down). She faces right; her
     feet are at (13, 31) of a 32 by 32 picture; the hand that holds the whip is kept for each pose. */
  const HP={hat:"#5a3a22", hatD:"#3a2414", band:"#a8783a", skin:"#d8a07a", hair:"#8a3a1a", coat:"#3a5a3a", coatD:"#24402a", coatL:"#4e7250",
    shirt:"#c8b48a", pants:"#5a4a3a", pantsD:"#3e3226", boot:"#2a1a10", belt:"#2a1a10", buckle:"#d8c060"};
  const HERO={};
  function heroDraw(pose, f){
    const [c, x]=mk(32, 32);
    if(pose==="dead" && f===1){ x.save(); x.translate(31, 25); x.rotate(-Math.PI/2); x.drawImage(hero("hurt", 0).c, -13, -31); x.restore(); return {c:c, hand:[0, -10]}; }
    const seg=(x0, y0, ang, len, col, w)=>{ x.fillStyle=col; const ww=w||2;
      for(let t=0;t<=len;t+=0.5) x.fillRect(Math.round(x0+Math.sin(ang)*t-ww/2), Math.round(y0+Math.cos(ang)*t-ww/2), ww, ww);
      return [x0+Math.sin(ang)*len, y0+Math.cos(ang)*len]; };
    let hip=[13, 18], lean=0.05, LA=[0.15, 0], LB=[-0.12, 0], AF=[0.25, 0.45], AB=[-0.2, 0.1], tail=1, ph=-1;
    const stance=(b, k)=>{
      if(b==="crouch"){ hip=[12, 23]; lean=0.3; LA=[1.35, 1.95]; LB=[1.0, 1.7]; AF=[0.6, 0.9]; AB=[0.3, 0.6]; tail=0; }
      else if(b==="jump"){ hip=[13, 22]; lean=0.1; LA=[1.4, 2.5]; LB=[1.0, 2.3]; AF=[0.9, 0.3]; AB=[-0.6, -0.2]; tail=3; }
      else if(b==="stairU"){ if(k){ LA=[0.4, 0.5]; LB=[0.2, 0.6]; } else { LA=[0.9, 1.3]; LB=[-0.15, 0.05]; } }
      else if(b==="stairD"){ if(k){ LA=[0.2, 0.3]; LB=[0.0, 0.4]; } else { LA=[0.45, 0]; LB=[0.1, 0.9]; } }
      else if(b==="walk"){ const a=k*Math.PI/2; LA=[0.45*Math.sin(a), 0.7*Math.max(0, Math.cos(a))]; LB=[-0.45*Math.sin(a), 0.7*Math.max(0, -Math.cos(a))];
        AF=[-0.4*Math.sin(a)+0.1, 0.35]; AB=[0.4*Math.sin(a)-0.1, 0.35]; hip=[13, k%2 ? 18 : 17.5]; tail=2; }
      else if(b==="hurt"){ lean=-0.35; LA=[0.5, 0.4]; LB=[-0.2, 0.1]; AF=[-2.3, -2.6]; AB=[-2.0, -2.2]; tail=2; }
      else if(b==="dead"){ hip=[12, 24]; lean=0.7; LA=[1.5, 2.0]; LB=[0.4, 1.9]; AF=[0.3, 0.1]; AB=[0.1, 0]; } };
    if(pose==="atk"){ ph=(f/5)|0; const bi=f%5; stance(["stand", "crouch", "jump", "stairU", "stairD"][bi], 0);
      if(bi===0){ LA=[0.35, 0]; LB=[-0.3, 0]; }
      if(ph===0){ AF=[-2.6, -2.9]; AB=[0.5, 0.8]; lean-=0.12; } else if(ph===1){ AF=[3.0, 2.6]; AB=[0.2, 0.4]; } else { AF=[1.6, 1.5]; AB=[-0.6, -0.3]; lean+=0.18; } }
    else stance(pose, f);
    const leg=(L, col)=>{ const kn=seg(hip[0], hip[1], L[0], 6, col, 3), ft=seg(kn[0], kn[1], L[0]-L[1], 6, col, 3);
      x.fillStyle=HP.boot; x.fillRect(Math.round(ft[0])-1, Math.round(ft[1])-1, 4, 2); x.fillRect(Math.round(ft[0])-1, Math.round(ft[1])-2, 3, 1); };
    const sh=[hip[0]+Math.sin(lean)*10, hip[1]-Math.cos(lean)*10];
    const arm=(A, col)=>{ const el=seg(sh[0], sh[1]+1, A[0], 5, col, 2), hd=seg(el[0], el[1], A[1], 4, col, 2); x.fillStyle=HP.skin; x.fillRect(Math.round(hd[0])-1, Math.round(hd[1])-1, 2, 2); return hd; };
    leg(LB, HP.pantsD);
    arm(AB, HP.coatD);
    // the duster's tails, flaring as she moves
    x.fillStyle=HP.coatD; x.beginPath(); x.moveTo(hip[0]-3, hip[1]-1); x.lineTo(hip[0]+3, hip[1]-1); x.lineTo(hip[0]+2+tail*0.5, hip[1]+7); x.lineTo(hip[0]-4-tail, hip[1]+7+(tail>2 ? -2 : 0)); x.fill();
    seg(hip[0], hip[1], Math.PI+lean, 10, HP.coat, 6);
    x.fillStyle=HP.coatL; x.fillRect(Math.round(sh[0])+1, Math.round(sh[1])+1, 1, 6);
    x.fillStyle=HP.shirt; x.fillRect(Math.round(sh[0])+2, Math.round(sh[1])+1, 1, 4);
    x.fillStyle=HP.belt; x.fillRect(Math.round(hip[0]+Math.sin(lean)*2)-3, Math.round(hip[1]-2), 7, 2); x.fillStyle=HP.buckle; x.fillRect(Math.round(hip[0]+Math.sin(lean)*2)+1, Math.round(hip[1]-2), 1, 2);
    // her head: the braid down her back, the slouch hat
    const hx=Math.round(sh[0]+Math.sin(lean)*3+1), hy=Math.round(sh[1]-4);
    x.fillStyle=HP.hair; x.fillRect(hx-3, hy-2, 2, 5); x.fillRect(hx-4, hy+3, 2, 3); x.fillRect(hx-5, hy+6, 2, 3);
    x.fillStyle=HP.skin; x.fillRect(hx-1, hy-2, 4, 5); x.fillRect(hx+3, hy, 1, 1); x.fillStyle="#2a1810"; x.fillRect(hx+1, hy-1, 1, 1);
    x.fillStyle=HP.hatD; x.fillRect(hx-5, hy-3, 11, 1); x.fillStyle=HP.hat; x.fillRect(hx-3, hy-6, 7, 3); x.fillStyle=HP.band; x.fillRect(hx-3, hy-4, 7, 1);
    leg(LA, HP.pants);
    const hd=arm(AF, HP.coat);
    if(ph>=0){ x.fillStyle="#3a2414"; const a=AF[1]; x.fillRect(Math.round(hd[0]+Math.sin(a)*2)-1, Math.round(hd[1]+Math.cos(a)*2)-1, 2, 2); }
    return {c:c, hand:[hd[0]-13, hd[1]-31]}; }
  function hero(pose, f){ const k=pose+"_"+f; let e=HERO[k];
    if(!e){ e=heroDraw(pose, f); const [m, mx]=mk(32, 32); mx.translate(32, 0); mx.scale(-1, 1); mx.drawImage(e.c, 0, 0); e.m=m; HERO[k]=e; } return e; }

  // the rest, drawn once: each a canvas facing right and its mirror
  const SPR={};
  const draw=(w, h, f)=>{ const [c, x]=mk(w, h); f(x); return c; };
  const both=(w, h, f)=>{ const a=draw(w, h, f), [b, bx]=mk(w, h); bx.translate(w, 0); bx.scale(-1, 1); bx.drawImage(a, 0, 0); return [a, b]; };
  const R_=(x, c, a, b2, w, h)=>{ x.fillStyle=c; x.fillRect(a, b2, w, h); };
  // ghoul: grey-green, in rags, arms out
  SPR.gh=[0, 1].map(ph=>both(14, 26, x=>{ const s=ph ? 2 : 0;
    R_(x, "#2e2430", 3+s, 16, 3, 9); R_(x, "#3a2e3e", 8-s, 16, 3, 9); R_(x, "#1e181e", 2+s, 24, 4, 2); R_(x, "#1e181e", 7-s, 24, 4, 2);
    R_(x, "#4a3a4a", 3, 7, 8, 10); R_(x, "#3a2e3a", 3, 15, 2, 3); R_(x, "#3a2e3a", 7, 15, 2, 2); R_(x, "#3a2e3a", 9, 15, 2, 3);
    R_(x, "#7a8a6a", 9, 9, 5, 2); R_(x, "#6a7a5a", 9, 12, 4, 2);
    R_(x, "#7a8a6a", 5, 1, 6, 6); R_(x, "#5a6a50", 5, 5, 6, 2); R_(x, "#2a2a2a", 4, 0, 6, 2); R_(x, "#e8c040", 9, 3, 1, 1); }));
  // bat: hanging folded, wings up, wings down
  SPR.bat=[0, 1, 2].map(ph=>both(16, 12, x=>{ x.fillStyle="#3a2a3e";
    if(ph===0){ x.fillRect(6, 2, 4, 9); x.fillRect(5, 3, 6, 6); R_(x, "#ff4a2a", 6, 8, 1, 1); R_(x, "#ff4a2a", 9, 8, 1, 1); R_(x, "#2a1e2e", 7, 0, 2, 2); return; }
    x.fillRect(6, 4, 4, 5); R_(x, "#ff4a2a", 6, 5, 1, 1); R_(x, "#ff4a2a", 9, 5, 1, 1); R_(x, "#3a2a3e", 6, 3, 1, 1); R_(x, "#3a2a3e", 9, 3, 1, 1);
    x.beginPath(); if(ph===1){ x.moveTo(6, 6); x.lineTo(0, 0); x.lineTo(2, 5); x.lineTo(0, 7); x.lineTo(6, 8); x.moveTo(10, 6); x.lineTo(16, 0); x.lineTo(14, 5); x.lineTo(16, 7); x.lineTo(10, 8); }
    else { x.moveTo(6, 5); x.lineTo(0, 9); x.lineTo(3, 9); x.lineTo(2, 12); x.lineTo(6, 8); x.moveTo(10, 5); x.lineTo(16, 9); x.lineTo(13, 9); x.lineTo(14, 12); x.lineTo(10, 8); } x.fill(); }));
  // crow: black, a yellow beak
  SPR.crow=[0, 1, 2].map(ph=>both(16, 12, x=>{ x.fillStyle="#16141c";
    if(ph===0){ x.fillRect(4, 3, 8, 6); x.fillRect(10, 1, 4, 4); x.fillRect(1, 5, 4, 2); R_(x, "#d8a83a", 14, 2, 2, 1); R_(x, "#c8c0b0", 12, 2, 1, 1); R_(x, "#3a3020", 6, 9, 1, 3); R_(x, "#3a3020", 9, 9, 1, 3); return; }
    x.fillRect(3, 5, 9, 4); x.fillRect(11, 4, 3, 3); x.fillRect(0, 6, 4, 2); R_(x, "#d8a83a", 14, 5, 2, 1); R_(x, "#c8c0b0", 12, 4, 1, 1);
    x.beginPath(); if(ph===1){ x.moveTo(5, 5); x.lineTo(7, 0); x.lineTo(10, 1); x.lineTo(9, 5); } else { x.moveTo(5, 8); x.lineTo(7, 12); x.lineTo(10, 11); x.lineTo(9, 8); } x.fill(); }));
  // imp: a squat red-brown thing with horns, sitting, then in the air
  SPR.imp=[0, 1].map(ph=>both(12, 12, x=>{ const y=ph ? 0 : 2;
    R_(x, "#7a2a1a", 2, 3+y, 8, 7-y); R_(x, "#9a3a22", 3, 3+y, 6, 2); R_(x, "#d8c040", 7, 5+y, 2, 2); R_(x, "#1a0a06", 8, 6+y, 1, 1);
    R_(x, "#c8b8a0", 3, 1+y, 1, 2); R_(x, "#c8b8a0", 8, 1+y, 1, 2); R_(x, "#5a1a10", 2, 10, 3, 2); R_(x, "#5a1a10", 7, 10, 3, 2); if(ph){ R_(x, "#5a1a10", 0, 7, 2, 2); R_(x, "#5a1a10", 10, 6, 2, 2); } }));
  // bone miner: a skeleton in a miner's cap, its lamp lit
  SPR.bone=[0, 1].map(ph=>both(16, 26, x=>{ const B="#d8d0b8", D="#8a8270";
    R_(x, B, 5, 16, 2, 9); R_(x, B, 9, 16, 2, 9); R_(x, D, 4, 24, 3, 2); R_(x, D, 9, 24, 3, 2); R_(x, B, 5, 14, 6, 2);
    R_(x, B, 7, 7, 2, 7); for(let k=0;k<3;k++) R_(x, B, 5, 8+k*2, 6, 1);
    if(ph){ R_(x, B, 9, 2, 2, 6); R_(x, "#7a7a82", 9, 0, 6, 2); } else { R_(x, B, 9, 8, 5, 2); R_(x, B, 13, 9, 2, 3); }
    R_(x, B, 4, 8, 2, 6); R_(x, B, 5, 1, 6, 6); R_(x, "#1a1612", 8, 3, 2, 2); R_(x, "#1a1612", 7, 5, 3, 1);
    R_(x, "#c8a040", 4, 0, 8, 2); R_(x, "#ffe080", 10, 0, 3, 2); }));
  // iron sentry: an old suit of armour walking, its halberd up
  SPR.kn=[0, 1].map(ph=>both(18, 28, x=>{ const A="#7a7a86", L="#a8a8b4", D="#4a4a56", s=ph ? 1 : 0;
    R_(x, D, 4+s, 18, 4, 9); R_(x, A, 9-s, 18, 4, 9); R_(x, D, 3+s, 26, 5, 2); R_(x, D, 8-s, 26, 6, 2);
    R_(x, A, 3, 8, 10, 11); R_(x, L, 4, 8, 2, 10); R_(x, D, 3, 13, 10, 1); R_(x, D, 3, 17, 10, 2);
    R_(x, A, 5, 1, 7, 7); R_(x, L, 6, 1, 2, 6); R_(x, "#1a1a20", 7, 4, 5, 1); R_(x, "#ff4a2a", 10, 4, 1, 1); R_(x, "#7a1a1a", 7, 0, 4, 1);
    R_(x, "#5a4a3a", 14, 0, 1, 26); R_(x, L, 13, 0, 4, 4); R_(x, D, 16, 1, 2, 2); R_(x, A, 11, 11, 4, 3); }));
  // wisp: a cold flame with a face
  SPR.wisp=[0, 1].map(ph=>draw(12, 14, x=>{ x.fillStyle="rgba(90,140,255,0.55)"; x.beginPath(); x.moveTo(6, 0+ph); x.quadraticCurveTo(12, 8, 6, 14); x.quadraticCurveTo(0, 8, 6, 0+ph); x.fill();
    x.fillStyle="#b8d8ff"; x.beginPath(); x.moveTo(6, 4); x.quadraticCurveTo(10, 9, 6, 13); x.quadraticCurveTo(2, 9, 6, 4); x.fill(); R_(x, "#1a2a5a", 4, 8, 1, 2); R_(x, "#1a2a5a", 7, 8, 1, 2); R_(x, "#1a2a5a", 5, 11, 2, 1); }));
  // bog man: green and scaled, finned, out of the water
  SPR.bog=[0, 1, 2].map(ph=>both(16, 26, x=>{ const G1="#3a6a4a", G2="#2a4a36", s=ph===1 ? 2 : 0;
    R_(x, G2, 4+s, 16, 3, 9); R_(x, G1, 9-s, 16, 3, 9); R_(x, G2, 3+s, 24, 5, 2); R_(x, G2, 9-s, 24, 5, 2);
    R_(x, G1, 4, 7, 8, 10); R_(x, "#5a8a5a", 5, 9, 6, 6); for(let k=0;k<3;k++) R_(x, G2, 5, 10+k*2, 6, 1);
    R_(x, G1, 5, 0, 7, 7); R_(x, "#e8d040", 10, 2, 1, 1); R_(x, G2, 3, 0, 2, 7); R_(x, G2, 2, 2, 1, 3);
    R_(x, ph===2 ? "#c83a2a" : G2, 9, 5, 3, ph===2 ? 2 : 1); R_(x, G1, 10, 10, ph===2 ? 5 : 3, 2); }));
  // gargoyle: a stone head set in the wall, its mouth shut, then open
  SPR.garg=[0, 1].map(ph=>both(16, 16, x=>{ R_(x, "#6a6a62", 1, 2, 14, 13); R_(x, "#8a8a80", 1, 2, 14, 2); R_(x, "#4a4a44", 0, 6, 3, 6);
    R_(x, "#4a4a44", 3, 0, 3, 4); R_(x, "#4a4a44", 10, 0, 3, 4); R_(x, "#ff6a2a", 3, 6, 2, 2); R_(x, "#ff6a2a", 9, 6, 2, 2);
    R_(x, "#2a1a14", 4, ph ? 10 : 11, 8, ph ? 4 : 2); if(ph) R_(x, "#ff9a3a", 6, 11, 4, 2); R_(x, "#d8d0b8", 5, 10, 1, 1); R_(x, "#d8d0b8", 10, 10, 1, 1); }));
  // rat
  SPR.rat=[0, 1].map(ph=>both(14, 8, x=>{ R_(x, "#5a4434", 3, 2, 8, 5); R_(x, "#6a5444", 9, 3, 4, 3); R_(x, "#1a1210", 11, 3, 1, 1); R_(x, "#c89a8a", 13, 4, 1, 1);
    R_(x, "#c89a8a", 0, ph ? 3 : 5, 3, 1); R_(x, "#3a2a20", 4+(ph ? 1 : 0), 7, 2, 1); R_(x, "#3a2a20", 8-(ph ? 1 : 0), 7, 2, 1); R_(x, "#8a6a5a", 9, 1, 2, 2); }));
  // the moth's young
  SPR.mini=[0, 1].map(ph=>draw(12, 10, x=>{ R_(x, "#8a7a5a", 5, 2, 2, 7); x.fillStyle=ph ? "#c8b88a" : "#a8987a";
    x.beginPath(); x.ellipse(3, ph ? 3 : 6, 3, 3, 0, 0, 7); x.ellipse(9, ph ? 3 : 6, 3, 3, 0, 0, 7); x.fill(); R_(x, "#3a2a1a", 2, ph ? 3 : 6, 1, 1); R_(x, "#3a2a1a", 9, ph ? 3 : 6, 1, 1); }));
  // lamps and candles: a lantern on a bracket out of doors, a candelabrum indoors, a torch underground
  SPR.lamp=[0, 1].map(ph=>draw(12, 16, x=>{ R_(x, "#2a2a30", 5, 0, 2, 3); R_(x, "#2a2a30", 2, 3, 8, 2); R_(x, "#2a2a30", 2, 13, 8, 2);
    R_(x, ph ? "#ffd87a" : "#f0b850", 3, 5, 6, 8); R_(x, "#2a2a30", 2, 5, 1, 8); R_(x, "#2a2a30", 9, 5, 1, 8); R_(x, "#fff0c0", 5, 7+ph, 2, 3); }));
  SPR.cand=[0, 1].map(ph=>draw(12, 16, x=>{ R_(x, "#8a6a2a", 5, 8, 2, 8); R_(x, "#8a6a2a", 1, 9, 10, 1); R_(x, "#8a6a2a", 3, 15, 6, 1);
    for(const cx of [1, 5, 9]){ R_(x, "#d8ccb0", cx, 5, 2, 4); x.fillStyle=(cx+ph)%2 ? "#ffd060" : "#ff9a3a"; x.fillRect(cx, 2+((cx+ph)%2), 2, 3); } }));
  SPR.torch=[0, 1].map(ph=>draw(12, 16, x=>{ R_(x, "#3a2a1a", 5, 7, 2, 9); R_(x, "#2a2a30", 3, 6, 6, 2);
    x.fillStyle="#ff7a2a"; x.beginPath(); x.moveTo(3, 6); x.quadraticCurveTo(6, -2+ph, 9, 6); x.fill(); x.fillStyle="#ffd060"; x.beginPath(); x.moveTo(5, 6); x.quadraticCurveTo(6, 1+ph, 7, 6); x.fill(); }));
  // things to pick up
  SPR.it={};
  SPR.it.c=draw(8, 8, x=>{ x.fillStyle="#a8acb8"; x.beginPath(); x.arc(4, 4, 3.5, 0, 7); x.fill(); R_(x, "#d8dce4", 2, 2, 2, 2); R_(x, "#6a6e78", 4, 6, 3, 1); });
  SPR.it.C=draw(12, 12, x=>{ x.fillStyle="#9a9eaa"; x.beginPath(); x.arc(6, 6, 5.5, 0, 7); x.fill(); x.fillStyle="#c8ccd6"; x.beginPath(); x.arc(6, 6, 4, 0, 7); x.fill();
    R_(x, "#6a6e78", 5, 3, 2, 6); R_(x, "#6a6e78", 4, 4, 4, 1); R_(x, "#6a6e78", 4, 7, 4, 1); R_(x, "#e8ecf2", 3, 2, 2, 1); });
  SPR.it.u=draw(14, 14, x=>{ x.strokeStyle="#7a4a26"; x.lineWidth=2; for(let k=0;k<3;k++){ x.beginPath(); x.ellipse(7, 7, 6-k*1.6, 5-k*1.4, 0, 0, 7); x.stroke(); } R_(x, "#3a2414", 10, 9, 4, 3); R_(x, "#c8c8d0", 6, 6, 2, 2); });
  SPR.it.k=draw(14, 6, x=>{ R_(x, "#6a6a72", 0, 2, 11, 2); R_(x, "#8a8a92", 0, 2, 11, 1); x.fillStyle="#6a6a72"; x.beginPath(); x.moveTo(10, 1); x.lineTo(14, 3); x.lineTo(10, 5); x.fill(); R_(x, "#4a4a52", 0, 0, 3, 6); });
  SPR.it.h=draw(12, 12, x=>{ R_(x, "#7a5a32", 2, 2, 2, 10); x.fillStyle="#9a9aa6"; x.beginPath(); x.moveTo(1, 1); x.lineTo(10, 0); x.lineTo(11, 6); x.lineTo(4, 5); x.fill(); R_(x, "#d0d0d8", 9, 1, 2, 5); });
  SPR.it.o=draw(10, 12, x=>{ R_(x, "#3a6a4a", 2, 4, 6, 8); R_(x, "#5a9a6a", 3, 5, 2, 5); R_(x, "#c8a040", 4, 1, 2, 3); R_(x, "#ff9a3a", 4, 0, 2, 1); });
  SPR.it.s=draw(12, 12, x=>{ x.strokeStyle="#b8bcc8"; x.lineWidth=2; x.beginPath(); x.arc(6, 7, 4.5, Math.PI*1.1, Math.PI*2.2); x.stroke(); R_(x, "#7a5a32", 1, 7, 2, 5); });
  SPR.it.w=draw(10, 12, x=>{ R_(x, "#a8822a", 4, 0, 2, 2); x.fillStyle="#c8a040"; x.beginPath(); x.arc(5, 7, 4.5, 0, 7); x.fill(); x.fillStyle="#e8e0c8"; x.beginPath(); x.arc(5, 7, 3.2, 0, 7); x.fill(); R_(x, "#2a2018", 5, 5, 1, 3); R_(x, "#2a2018", 5, 7, 2, 1); });
  SPR.it.b=draw(12, 12, x=>{ x.fillStyle="#c8982a"; x.beginPath(); x.moveTo(3, 3); x.quadraticCurveTo(6, -1, 9, 3); x.lineTo(11, 10); x.lineTo(1, 10); x.fill(); R_(x, "#e8c86a", 4, 3, 2, 5); R_(x, "#7a5a1a", 5, 10, 2, 2); });
  SPR.it.v=draw(10, 12, x=>{ R_(x, "#6a3a8a", 2, 4, 6, 8); R_(x, "#a87ac8", 3, 5, 2, 5); R_(x, "#8a8a92", 3, 1, 4, 3); });
  SPR.it.$=draw(12, 12, x=>{ x.fillStyle="#8a6a3a"; x.beginPath(); x.ellipse(6, 8, 5, 4, 0, 0, 7); x.fill(); R_(x, "#6a4a2a", 4, 2, 4, 3); R_(x, "#3a2a1a", 4, 4, 4, 1); R_(x, "#d8c060", 5, 6, 2, 4); });
  SPR.it.P=draw(12, 8, x=>{ x.fillStyle="#c8903a"; x.beginPath(); x.arc(6, 8, 6, Math.PI, 0); x.fill(); R_(x, "#a86a2a", 1, 7, 10, 1); for(let k=0;k<4;k++) R_(x, "#e8b860", 3+k*2, 3, 1, 1); });
  SPR.it.orb=[0, 1].map(ph=>draw(14, 14, x=>{ const gr=x.createRadialGradient(6, 6, 1, 7, 7, 7); gr.addColorStop(0, "#f8f0c8"); gr.addColorStop(0.5, ph ? "#d8a83a" : "#c87a2a"); gr.addColorStop(1, "rgba(120,40,20,0)");
    x.fillStyle=gr; x.fillRect(0, 0, 14, 14); }));
  const multPic=(n)=>draw(12, 10, x=>{ R_(x, "#5a1a1a", 0, 0, 12, 10); R_(x, "#d8c060", 1, 1, 10, 8); R_(x, "#5a1a1a", 2, 2, 8, 6); x.fillStyle="#d8c060";
    for(let k=0;k<n;k++) x.fillRect(n===2 ? 4+k*3 : 3+k*3, 3, 1, 4); });
  SPR.it.m2=multPic(2); SPR.it.m3=multPic(3);
  // the keepers
  SPR.moth=[0, 1, 2].map(ph=>draw(56, 36, x=>{ const wy=[0, 6, 12][ph];
    for(const s of [-1, 1]){ x.fillStyle="#7a6a48"; x.beginPath(); x.moveTo(28, 14); x.lineTo(28+s*26, 2+wy); x.lineTo(28+s*28, 16+wy*0.5); x.lineTo(28+s*14, 22); x.fill();
      x.fillStyle="#5a4a32"; x.beginPath(); x.moveTo(28, 18); x.lineTo(28+s*20, 24+wy*0.4); x.lineTo(28+s*12, 32); x.fill();
      x.fillStyle="#2a1e14"; x.beginPath(); x.arc(28+s*17, 10+wy*0.6, 4, 0, 7); x.fill(); x.fillStyle="#c89a3a"; x.beginPath(); x.arc(28+s*17, 10+wy*0.6, 2, 0, 7); x.fill(); }
    R_(x, "#4a3a28", 25, 8, 6, 22); R_(x, "#6a5a3a", 26, 10, 4, 2); R_(x, "#6a5a3a", 26, 16, 4, 2); R_(x, "#6a5a3a", 26, 22, 4, 2);
    R_(x, "#ff4a2a", 25, 8, 2, 2); R_(x, "#ff4a2a", 29, 8, 2, 2); x.strokeStyle="#4a3a28"; x.lineWidth=1; x.beginPath(); x.moveTo(27, 8); x.lineTo(22, 1); x.moveTo(29, 8); x.lineTo(34, 1); x.stroke(); }));
  SPR.hound=[0, 1, 2].map(ph=>both(52, 30, x=>{ const C1="#4a3e36", C2="#2e2620", s=ph===1 ? 3 : 0;
    if(ph===2){ R_(x, C2, 6, 18, 6, 6); R_(x, C2, 36, 18, 6, 6); } else { R_(x, C2, 8+s, 20, 4, 10); R_(x, C1, 14-s, 20, 4, 10); R_(x, C2, 34+s, 20, 4, 10); R_(x, C1, 40-s, 20, 4, 10); }
    x.fillStyle=C1; x.beginPath(); x.ellipse(26, 15, 20, 8, 0, 0, 7); x.fill(); R_(x, "#5a4e44", 12, 9, 26, 3);
    x.beginPath(); x.moveTo(6, 12); x.lineTo(0, 4+ph); x.lineTo(3, 12); x.fill();
    R_(x, C1, 40, 4, 10, 10); R_(x, C1, 46, 9, 6, 5); R_(x, C2, 41, 1, 3, 5); R_(x, "#ffd040", 46, 7, 2, 2); R_(x, "#e8e0d0", 47, 13, 1, 2); R_(x, "#e8e0d0", 50, 13, 1, 2); R_(x, "#1a1210", 51, 9, 1, 2); }));
  SPR.judge=[0, 1].map(ph=>both(24, 46, x=>{ x.fillStyle="#141018"; x.beginPath(); x.moveTo(12, 8); x.lineTo(ph ? 0 : 4, 46); x.lineTo(ph ? 24 : 20, 46); x.fill();
    R_(x, "#5a121a", 10, 12, 4, 30); R_(x, "#d8d0c0", 10, 10, 4, 3); R_(x, "#c8b8a0", 8, 1, 8, 9); R_(x, "#d8d0c8", 7, 0, 10, 3); R_(x, "#7a1a1a", 13, 4, 2, 1); R_(x, "#7a1a1a", 9, 4, 2, 1); R_(x, "#3a2a2a", 10, 7, 4, 1);
    if(ph){ R_(x, "#c8b8a0", 0, 18, 4, 3); R_(x, "#c8b8a0", 20, 18, 4, 3); } }));
  SPR.beast=[0, 1].map(ph=>both(64, 60, x=>{ const C1="#3a2a4a", C2="#221830";
    R_(x, C2, 12, 40, 10, 20); R_(x, C2, 40, 40, 10, 20); R_(x, "#140e1c", 9, 56, 15, 4); R_(x, "#140e1c", 38, 56, 15, 4);
    x.fillStyle=C2; x.beginPath(); x.moveTo(20, 10); x.lineTo(-2, ph ? 0 : 14); x.lineTo(6, 30); x.fill();
    x.fillStyle=C1; x.beginPath(); x.ellipse(30, 32, 22, 16, 0, 0, 7); x.fill(); R_(x, "#5a4a6a", 18, 24, 22, 3);
    R_(x, C1, 40, 6, 20, 18); R_(x, "#4a3a5a", 42, 6, 16, 4); R_(x, "#d8c8a0", 44, 0, 3, 7); R_(x, "#d8c8a0", 54, 0, 3, 7);
    R_(x, "#ff3a1a", 50, 11, 4, 3); R_(x, "#1a0e14", 48, 19, 12, 4); for(let k=0;k<4;k++) R_(x, "#d8d0c0", 49+k*3, 19, 1, 2); if(ph) R_(x, "#ff9a2a", 52, 21, 7, 2);
    R_(x, C1, 44, 30, 8, 14); R_(x, "#d8c8a0", 50, 42, 4, 3); }));

  /* ======================================================================
     PLAYING
     ====================================================================== */
  const solid=(k)=>k===1 || k===2;
  const tAt=(S, c, r)=>(c<0 || c>=S.cols) ? 1 : (r<0 || r>=NR) ? 0 : S.g[r*S.cols+c];
  function move(S, b, dx, dy){
    b.x+=dx; b.hitX=0;
    { const r0=Math.floor(b.y/TS), r1=Math.floor((b.y+b.h-1)/TS);
      if(dx>0){ const c=Math.floor((b.x+b.w)/TS); for(let r=r0;r<=r1;r++) if(solid(tAt(S, c, r))){ b.x=c*TS-b.w; b.hitX=1; break; } }
      else if(dx<0){ const c=Math.floor(b.x/TS); for(let r=r0;r<=r1;r++) if(solid(tAt(S, c, r))){ b.x=(c+1)*TS; b.hitX=-1; break; } } }
    b.y+=dy; b.ground=false;
    { const c0=Math.floor(b.x/TS), c1=Math.floor((b.x+b.w-1)/TS);
      if(dy>0){ const r=Math.floor((b.y+b.h)/TS); for(let c=c0;c<=c1;c++) if(solid(tAt(S, c, r))){ b.y=r*TS-b.h; b.vy=0; b.ground=true; break; } }
      else if(dy<0){ const r=Math.floor(b.y/TS); for(let c=c0;c<=c1;c++) if(solid(tAt(S, c, r))){ b.y=(r+1)*TS; b.vy=0; break; } } }
  }
  const over=(a, b)=>a.x<b.x+b.w && a.x+a.w>b.x && a.y<b.y+b.h && a.y+a.h>b.y;
  const pbox=(p)=>({x:p.x+1, y:p.y+2, w:p.w-2, h:p.h-2});

  function enter(G, si, sec){
    const S=build(si, sec); paintStage(S); G.S=S; G.si=si; G.sec=sec;
    G.foes=[]; G.subs=[]; G.eb=[]; G.fx=[]; G.items=[]; G.boss=null; G.lock=false; G.clearT=0; G.msgT=sec===0 ? 150 : 90; G.fade=0;
    G.freeze=0; G.flash=0; G.shake=0; G.zoneT={Z:60, Q:90, Y:80}; G.candN=0;
    for(const t of S.things){ t.vis=false; t.on=false; t.dead=false; }
    const p=G.p; p.w=12; p.h=28; p.x=2*TS+2; p.vx=0; p.vy=0; p.jvx=0; p.dir=1; p.dead=0; p.inv=60; p.atk=-1; p.stair=null; p.auto=null; p.hurt=false; p.land=0; p.plat=null; p.crouch=false;
    // down onto the first floor from the top of the second column
    let r=1; while(r<NR-1 && !(solid(tAt(S, 2, r+1)) && !solid(tAt(S, 2, r)) && !solid(tAt(S, 2, r-1)))) r++;
    p.y=(r+1)*TS-p.h; p.ground=true;
    G.time=300; G.tq=0; G.camX=0; G.jq=0; G.aq=0;
  }
  function addScore(G, n){ const was=G.score; G.score+=n;
    if(G.score>=G.nextUp && was<G.nextUp){ G.lives++; G.nextUp+=30000; G.fx.push({k:"txt", x:G.p.x, y:G.p.y-8, txt:"1 UP", t:0}); } }
  function hurtP(G, dmg, i){ const p=G.p; if(p.inv>0 || p.dead || G.god || G.vial>0) return;
    p.hp-=dmg; snd(i, "hurt"); p.atk=-1;
    if(p.hp<=0){ p.hp=0; killP(G, i); return; }
    p.inv=80;
    if(!p.stair){ p.hurt=true; p.ground=false; p.vy=-2.6; p.jvx=-p.dir*1.0; p.crouch=false; p.auto=null; if(p.h!==28){ p.y+=p.h-28; p.h=28; } } }
  function killP(G, i){ const p=G.p; if(p.dead) return; p.dead=1; p.hp=0; p.stair=null; p.atk=-1; snd(i, "die"); }
  const DMG=(G, base)=>base+(G.si>=2 ? 1 : 0);
  // a lamp broken: what comes out of it
  function dropOf(G, it){ if(it==="i"){ G.candN++; return G.candN%5===0 ? "C" : "c"; } if(it==="e") return "C";
    if(it==="u") return G.whip<3 ? "u" : "C"; if(it==="2") return G.mult<3 ? "2" : "C"; return it; }
  function spawnItem(G, k, x, y){ G.items.push({k:k, x:x-5, y:y, x0:x-5, w:10, h:10, vy:k==="c" ? 0.5 : -1.5, t:0, life:k==="c" || k==="C" || k==="$" || k==="P" ? 480 : 900}); }
  function breakCand(G, t, i){ t.dead=true; G.fx.push({k:"puff", x:t.x, y:t.y+8, t:0}); spawnItem(G, dropOf(G, t.it), t.x, t.y+4); snd(i, "cand"); }
  function killFoe(G, f, i){ if(f.dead) return; f.dead=1; G.fx.push({k:"puff", x:f.x+f.w/2, y:f.y+f.h/2, t:0, big:f.w>14});
    addScore(G, {gh:100, bat:200, crow:200, imp:300, bone:300, kn:400, wisp:300, bog:300, garg:400, rat:100, mini:100}[f.k]||100); snd(i, "kill");
    G.killN++; if(G.killN%6===0 && f.k!=="garg") spawnItem(G, "c", f.x+f.w/2, f.y);
    if(f.th) f.th.on=false; }
  function hurtFoe(G, f, dmg, i){ if(f.dead) return; f.hp-=dmg; f.flash=6; if(f.hp<=0) killFoe(G, f, i); else snd(i, "hit"); }
  function breakTile(G, c, r, i){ const S=G.S, k=r*S.cols+c; if(S.g[k]!==2) return; S.g[k]=0; S.cx.clearRect(c*TS, r*TS, TS, TS);
    for(let q=0;q<4;q++) G.fx.push({k:"chip", x:c*TS+8, y:r*TS+8, vx:(q%2 ? 1 : -1)*(0.6+q*0.3), vy:-2-q*0.4, t:0, col:S.P.blk});
    if(S.brk[k]) spawnItem(G, S.brk[k]==="P" ? "P" : "$", c*TS+8, r*TS+4);
    // the block below loses its shadow: its top is a floor now
    if(r<NR-1 && solid(S.g[k+S.cols])) tile(S.cx, S.P, S.g[k+S.cols], c*TS, (r+1)*TS, 0, c, r+1);
    snd(i, "brk"); addScore(G, 50); }

  // what each kind of thing is when it comes out
  function foe(G, k, x, y, th){ const p=G.p, d=p.x+p.w/2<x ? -1 : 1;
    const F=(o)=>Object.assign({t:0, vx:0, vy:0, dir:d, st:0, th:th, flash:0, stun:0}, o);
    if(k==="B") return F({k:"bat", x:x-6, y:y-12, w:12, h:8, hp:1, dmg:2});
    if(k==="C") return F({k:"crow", x:x-6, y:y-10, w:12, h:8, hp:1, dmg:2});
    if(k==="J") return F({k:"imp", x:x-5, y:y-10, w:10, h:10, hp:1, dmg:2, wait:20});
    if(k==="K") return F({k:"bone", x:x-5, y:y-26, w:10, h:26, hp:2, dmg:2, hx:x-5, thr:0});
    if(k==="A") return F({k:"kn", x:x-6, y:y-28, w:12, h:28, hp:5, dmg:3});
    if(k==="R") return F({k:"rat", x:x-5, y:y-8, w:10, h:8, hp:1, dmg:1, vx:d*1.5});
    if(k==="G") return F({k:"garg", x:x, y:y, w:16, h:16, hp:4, dmg:2, dir:tAt(G.S, Math.floor(x/TS)-1, Math.floor(y/TS)) ? 1 : -1, t:(x*7)%100});
    return null; }

  function frame(G, K, i){
    const p=G.p, S=G.S; G.t++;
    if(G.msgT>0) G.msgT--; if(G.flash>0) G.flash--; if(G.shake>0) G.shake--;
    for(const o of G.fx){ o.t++; if(o.k==="chip"){ o.vy+=0.2; o.x+=o.vx; o.y+=o.vy; } } G.fx=G.fx.filter(o=>o.t<(o.k==="txt" ? 60 : o.k==="chip" ? 40 : 20));
    // the keeper is down and its light taken: the clock counts into the score, then on
    if(G.clearT>0){ G.clearT++;
      if(G.clearT>50){ if(G.time>0){ const n=Math.min(G.time, 3); G.time-=n; addScore(G, n*20); if(G.clearT%4===0) snd(i, "coin"); }
        else if(++G.clearW>100){ if(G.si>=STAGES.length-1){ G.won=true; G.over=true; _HHL._stage=0; snd(i, "item"); } else { _HHL._stage=G.si+1; enter(G, G.si+1, 0); } } }
      return; }
    // between the parts of a stage: dark, then the next
    if(G.fade>0){ if(++G.fade>36) enter(G, G.si, G.sec+1); return; }
    // down: the fall, then back to the start of the part
    if(p.dead){ p.dead++; if(p.dead<50 && p.y<NR*TS){ p.vy=Math.min(FALLMAX, p.vy+GRAV); const b={x:p.x, y:p.y, w:p.w, h:p.h}; move(S, b, 0, p.vy); p.y=b.y; }
      if(p.dead>130){ G.lives--; if(G.lives<0){ G.lives=0; G.over=true; _HHL._stage=G.si; return; }
        G.whip=1; G.sub=null; G.mult=1; G.silver=5; p.hp=16; enter(G, G.si, G.sec); }
      return; }
    if(G.vial>0) G.vial--;
    const L=K.ArrowLeft||K.KeyA, Rr=K.ArrowRight||K.KeyD, U=K.ArrowUp||K.KeyW, Dn=K.ArrowDown||K.KeyS;
    const dir=(Rr ? 1 : 0)-(L ? 1 : 0);
    const jq=G.jq>0, aq=G.aq>0; if(G.jq>0) G.jq--; if(G.aq>0) G.aq--;
    const feet=()=>p.x+p.w/2;
    // the swing (or the throw) starts
    if(aq && p.atk<0 && !p.hurt && p.land<=0 && !p.auto){
      const sub=U && G.sub && G.silver>=COST[G.sub] && (G.sub==="w" ? G.freeze<=0 : G.subs.length<G.mult);
      p.atk=0; p.atkSub=!!sub; p.hits=new Set(); G.aq=0;
      if(sub){ G.silver-=COST[G.sub]; snd(i, "thr"); } else snd(i, "whip"); }
    if(p.stair){ const st=p.stair;
      if(p.atk<0){ let mv=0;
        if(U || (st.d>0 ? Rr : L)) mv=1; else if(Dn || (st.d>0 ? L : Rr)) mv=-1;
        if(mv){ p.ss+=mv*STAIRV; p.dir=mv>0 ? st.d : -st.d; p.sup=mv>0; }
        if(p.ss<=0){ p.ss=0; p.stair=null; } else if(p.ss>=st.L){ p.ss=st.L; p.stair=null; } }
      p.x=st.fx+st.d*p.ss-p.w/2; p.y=st.fy-p.ss-p.h; p.vy=0; p.ground=!p.stair; p.jvx=0; }
    else if(p.auto){ // walking to the foot or the head of a stair, then onto it
      const A=p.auto, dx=A.tx-feet();
      if(Math.abs(dx)<=1){ p.x=A.tx-p.w/2; p.stair=A.st; p.ss=A.s; p.auto=null; p.dir=A.s===0 ? A.st.d : -A.st.d; p.sup=A.s===0; }
      else { p.dir=sgn(dx); const b={x:p.x, y:p.y, w:p.w, h:p.h}; move(S, b, sgn(dx)*Math.min(1, Math.abs(dx)), 0); p.x=b.x; p.f+=0.12; if(b.hitX) p.auto=null; } }
    else {
      // a stair to take?
      if(p.ground && !p.hurt && p.atk<0 && p.land<=0 && (U || Dn)){ const fy=p.y+p.h;
        for(const st of S.stairs){
          if(U && Math.abs(fy-st.fy)<2 && Math.abs(feet()-st.fx)<=10){ p.auto={st:st, s:0, tx:st.fx}; break; }
          if(Dn && Math.abs(fy-(st.fy-st.L))<2 && Math.abs(feet()-(st.fx+st.d*st.L))<=10){ p.auto={st:st, s:st.L, tx:st.fx+st.d*st.L}; break; } }
        if(p.auto && p.crouch){ p.crouch=false; p.y-=28-p.h; p.h=28; } }
      if(!p.auto){
        const wasG=p.ground;
        if(p.land>0) p.land--;
        // crouching: on the ground with down held, or a swing begun crouched
        const wantC=p.ground && !p.hurt && ((p.atk>=0 ? p.crouch : Dn) || p.land>0);
        if(wantC!==p.crouch){ const nh=wantC ? 18 : 28;
          if(!wantC){ const c0=Math.floor((p.x+1)/TS), c1=Math.floor((p.x+p.w-2)/TS), r=Math.floor((p.y+p.h-28)/TS); let roof=false; for(let c=c0;c<=c1;c++) if(solid(tAt(S, c, r))) roof=true; if(!roof){ p.y+=p.h-nh; p.h=nh; p.crouch=false; } }
          else { p.y+=p.h-nh; p.h=nh; p.crouch=true; } }
        if(p.ground){
          if(p.atk>=0 || p.crouch || p.land>0) p.vx=0;
          else { p.vx=dir*WALKV; if(dir) p.dir=dir; }
          if(jq && p.atk<0 && !p.crouch && p.land<=0 && !p.hurt){ p.vy=-JUMPV; p.jvx=dir*WALKV; p.ground=false; p.jump=true; p.plat=null; G.jq=0; } }
        else p.vx=p.jvx;
        if(p.plat && p.ground){ const b={x:p.x, y:p.y, w:p.w, h:p.h}; move(S, b, p.plat.v, 0); p.x=b.x; }
        p.vy=Math.min(FALLMAX, p.vy+GRAV);
        const prevB=p.y+p.h, b={x:p.x, y:p.y, w:p.w, h:p.h, vy:p.vy};
        move(S, b, p.vx, 0); move(S, b, 0, p.vy); p.x=b.x; p.y=b.y; p.vy=b.vy; p.ground=b.ground;
        // the platforms: stood on from above
        p.plat=null;
        if(p.vy>=0) for(const q of S.plats) if(p.x+p.w>q.x+1 && p.x<q.x+47 && prevB<=q.y+0.6 && p.y+p.h>=q.y){ p.y=q.y-p.h; p.vy=0; p.ground=true; p.plat=q; }
        if(p.ground && !wasG){ p.jump=false; if(p.hurt){ p.hurt=false; p.land=12; } }
        // walked off an edge: straight down
        if(wasG && !p.ground && p.vy>=0){ p.jvx=0; }
        p.f=p.ground && p.vx ? p.f+0.12 : 0; } }
    if(p.x<0) p.x=0; if(p.x>S.cols*TS-p.w) p.x=S.cols*TS-p.w;
    if(G.lock && p.x<G.camX) p.x=G.camX;
    if(G.boss && G.boss.k==="clock" && !G.boss.dead && p.x+p.w>G.boss.x) p.x=G.boss.x-p.w;
    if(p.inv>0) p.inv--;
    // the swing: wind-up, over, out; the whip bites only while it is out
    if(p.atk>=0){ p.atk++;
      if(p.atkSub && p.atk===9) throwSub(G, i);
      if(!p.atkSub && p.atk>=12 && p.atk<=18) whipHit(G, i);
      if(p.atk>=ATK){ p.atk=-1; } }
    // falling out of the world, into the water, onto the spikes
    if(p.y>NR*TS){ killP(G, i); return; }
    { const c0=Math.floor((p.x+2)/TS), c1=Math.floor((p.x+p.w-3)/TS), rB=Math.floor((p.y+p.h-4)/TS);
      for(let c=c0;c<=c1;c++){ const k=tAt(S, c, rB); if(k===4 && !p.stair){ G.fx.push({k:"splash", x:p.x+6, y:FL*TS, t:0}); snd(i, "splash"); killP(G, i); return; }
        if(k===3) hurtP(G, DMG(G, 3), i); } }
    // the way on
    if(S.ax<0 && p.x+p.w>=S.cols*TS-2){ G.fade=1; snd(i, "door"); return; }
    // the camera follows; at the keeper's room it stops on it
    if(!G.lock){ G.camX=Math.max(0, Math.min(feet()-W/2, S.cols*TS-W));
      if(S.ax>=0 && p.x>(S.ax+2)*TS){ G.lock=true; G.camX=S.ax*TS; G.boss=bossMake(G); snd(i, "boss"); } }
    // the clock
    if(++G.tq>=48){ G.tq=0; if(G.time>0){ G.time--; if(G.time<=30) snd(i, "tone"); if(G.time===0) killP(G, i); } }
    // the platforms run
    for(const q of S.plats){ q.x+=q.v; if(q.x>=q.x1){ q.x=q.x1; q.v=-Math.abs(q.v); } if(q.x<=q.x0){ q.x=q.x0; q.v=Math.abs(q.v); } }
    // things placed come out as they come into view; gone off it, they can come again
    for(const t of S.things){ if(t.k==="cand") continue; const v=t.x>G.camX-12 && t.x<G.camX+W+12;
      if(v && !t.vis && !t.on && !G.lock){ const f=foe(G, t.k, t.x, t.y, t); if(f){ G.foes.push(f); t.on=true; } }
      t.vis=v; }
    if(!G.lock) zones(G, i);
    if(G.freeze>0) G.freeze--;
    // them
    for(const f of G.foes){ if(f.dead) continue; if(f.flash>0) f.flash--;
      if(G.freeze<=0) stepFoe(G, f, i);
      if(f.x<G.camX-64 || f.x>G.camX+W+64 || f.y>NR*TS+20){ f.dead=1; if(f.th) f.th.on=false; continue; }
      if(f.k!=="garg" && over(pbox(p), {x:f.x+1, y:f.y+1, w:f.w-2, h:f.h-2})) hurtP(G, DMG(G, f.dmg), i); }
    G.foes=G.foes.filter(f=>!f.dead);
    // her side-arms in flight
    stepSubs(G, i);
    // their shots
    for(let k=G.eb.length-1;k>=0;k--){ const b=G.eb[k];
      if(G.freeze<=0 || b.k==="cog" || b.k==="hand" || b.clock){ b.t++; if(b.g) b.vy+=b.g; b.x+=b.vx; b.y+=b.vy; if(b.roll && b.y>=FL*TS-b.r){ b.y=FL*TS-b.r; b.vy=0; } }
      if(b.x<G.camX-24 || b.x>G.camX+W+24 || b.y>NR*TS+10 || b.y<-40 || b.t>600){ G.eb.splice(k, 1); continue; }
      if(!b.through && solid(tAt(S, Math.floor(b.x/TS), Math.floor(b.y/TS)))){ G.fx.push({k:"spark", x:b.x, y:b.y, t:0}); G.eb.splice(k, 1); continue; }
      if(b.x+b.r>p.x+2 && b.x-b.r<p.x+p.w-2 && b.y+b.r>p.y+2 && b.y-b.r<p.y+p.h){ hurtP(G, DMG(G, b.dmg), i); if(!b.stay) G.eb.splice(k, 1); } }
    // what falls out of things
    for(let k=G.items.length-1;k>=0;k--){ const o=G.items[k]; o.t++;
      if(!o.rest){ if(o.k==="c"){ o.y+=0.55; o.x=o.x0+Math.sin(o.t*0.09)*6; } else { o.vy=Math.min(3, o.vy+0.15); o.y+=o.vy; }
        const c=Math.floor((o.x+5)/TS), r=Math.floor((o.y+o.h)/TS); if(solid(tAt(S, c, r)) && o.vy>=0){ o.y=r*TS-o.h; o.rest=true; }
        else for(const q of S.plats) if(o.x+5>q.x && o.x+5<q.x+48 && Math.abs(o.y+o.h-q.y)<3){ o.y=q.y-o.h; } }
      if(o.y>NR*TS || (o.t>o.life && o.k!=="orb")){ G.items.splice(k, 1); continue; }
      if(over(o, p)){ G.items.splice(k, 1); takeIt(G, o.k, i); } }
    if(G.boss) bossStep(G, i);
  }

  // ghouls out of the edges of the screen, wisps across it, bog men out of the water, while you are in their piece
  function zones(G, i){ const p=G.p, S=G.S, fx=p.x+p.w/2;
    for(const z of S.zones){ if(fx<z.x0 || fx>=z.x1) continue;
      if(--G.zoneT[z.k]>0) continue;
      const n=(kk)=>G.foes.filter(f=>f.k===kk).length, R=G.rnd;
      if(z.k==="Z"){ G.zoneT.Z=70+((R()*60)|0); if(n("gh")>=3) continue;
        const side=R()<0.6 ? p.dir : -p.dir, x=side>0 ? G.camX+W+2 : G.camX-12, c=Math.floor((x+5)/TS), pr=Math.floor((p.y+p.h)/TS);
        let best=-1; for(let r=2;r<NR-1;r++) if(!solid(tAt(S, c, r)) && !solid(tAt(S, c, r-1)) && solid(tAt(S, c, r+1)) && tAt(S, c, r+1)!==4 && (best<0 || Math.abs(r+1-pr)<Math.abs(best+1-pr))) best=r;
        if(best>=0) G.foes.push({k:"gh", x:x, y:(best+1)*TS-26, w:10, h:26, hp:1, dmg:2, vx:-side*0.55, vy:0, t:0, dir:-side, flash:0, stun:0}); }
      else if(z.k==="Q"){ G.zoneT.Q=100+((R()*50)|0); if(n("wisp")>=3) continue;
        const side=R()<0.5 ? 1 : -1, y0=p.y+4+(R()-0.5)*30;
        G.foes.push({k:"wisp", x:side>0 ? G.camX+W+4 : G.camX-16, y:y0, y0:y0, w:12, h:12, hp:1, dmg:2, vx:-side*1.2, t:(R()*60)|0, dir:-side, flash:0, stun:0}); }
      else if(z.k==="Y"){ G.zoneT.Y=110+((R()*60)|0); if(n("bog")>=2) continue;
        const cand=S.wcols.filter(c=>{ const d=Math.abs(c*TS+8-fx); return d>28 && d<120 && c*TS>G.camX && c*TS<G.camX+W-16; });
        if(!cand.length) continue; const c=cand[(R()*cand.length)|0];
        let gl=c, gr=c; while(gl>0 && S.g[FL*S.cols+gl]===4) gl--; while(gr<S.cols-1 && S.g[FL*S.cols+gr]===4) gr++;
        const toward=(c-gl<=gr-c) ? -1 : 1;
        G.foes.push({k:"bog", x:c*TS+2, y:FL*TS, w:12, h:26, hp:2, dmg:3, vx:toward*0.8, vy:-6.6, t:0, st:0, dir:toward, flash:0, stun:0});
        G.fx.push({k:"splash", x:c*TS+8, y:FL*TS, t:0}); snd(i, "splash"); } } }

  function stepFoe(G, f, i){ const p=G.p, S=G.S, pc=p.x+p.w/2, fc=f.x+f.w/2, R=G.rnd; f.t++;
    if(f.stun>0){ f.stun--; return; }
    const fall=()=>{ f.vy=Math.min(FALLMAX, f.vy+GRAV); move(S, f, 0, f.vy); };
    const edge=()=>{ const c=Math.floor((f.vx>0 ? f.x+f.w+1 : f.x-1)/TS), r=Math.floor((f.y+f.h+1)/TS); return !solid(tAt(S, c, r)); };
    switch(f.k){
      case "gh": move(S, f, f.vx, 0); if(f.hitX){ f.vx=-f.vx; f.dir=-f.dir; } fall(); break;
      case "rat": if(f.ground && edge()){ f.vx=-f.vx; } move(S, f, f.vx, 0); if(f.hitX) f.vx=-f.vx; f.dir=sgn(f.vx); fall(); break;
      case "kn": f.vx=f.dir*0.45; if(f.ground && edge()) f.dir=-f.dir; else { move(S, f, f.vx, 0); if(f.hitX) f.dir=-f.dir; } fall(); break;
      case "bat": case "mini":
        if(f.st===0){ if(f.k==="mini" || (Math.abs(pc-fc)<100 && p.y+p.h>f.y)){ f.st=1; f.dir=pc<fc ? -1 : 1; f.y0=f.y; } }
        else { f.y0+=(p.y+8-f.y0)*0.025; f.x+=f.dir*(f.k==="mini" ? 0.9 : 1.15); f.y=f.y0+Math.sin(f.t*0.1)*10; } break;
      case "crow":
        if(f.st===0){ if(Math.abs(pc-fc)<130){ f.st=1; f.k2=0; } }
        else if(f.st===1){ const tx=pc-f.dir*30, ty=p.y-30, d=Math.hypot(tx-fc, ty-f.y)||1; f.x+=(tx-fc)/d*1.4; f.y+=(ty-f.y)/d*1.4; f.dir=sgn(pc-fc);
          if(++f.k2>50 || d<6){ f.st=2; f.k2=0; const dd=Math.hypot(pc-fc, p.y+14-f.y)||1; f.vx=(pc-fc)/dd*2.3; f.vy=(p.y+14-f.y)/dd*2.3; } }
        else { f.x+=f.vx; f.y+=f.vy; if(++f.k2>70){ f.vy*=0.9; f.vx=sgn(f.vx)*Math.min(2.4, Math.abs(f.vx)+0.05); } } break;
      case "imp":
        if(f.st===0){ if(Math.abs(pc-fc)<150) f.st=1; fall(); break; }
        if(f.ground){ f.vx=0; if(--f.wait<=0){ const big=R()<0.4; f.vy=big ? -4.2 : -2.2; f.vx=(pc<fc ? -1 : 1)*(big ? 1.4 : 1.1); f.dir=sgn(f.vx); f.wait=10+((R()*24)|0); } }
        move(S, f, f.vx, 0); fall(); break;
      case "bone": f.dir=pc<fc ? -1 : 1; { const want=f.hx+Math.sin(f.t*0.025)*14; move(S, f, Math.max(-0.4, Math.min(0.4, want-f.x)), 0); } fall();
        if(f.thr>0) f.thr--;
        if(f.t%100===50 && Math.abs(pc-fc)<W){ G.eb.push({k:"pick", x:fc, y:f.y+4, vx:f.dir*(0.9+R()*1.0), vy:-4.4, g:0.16, r:4, dmg:2, t:0, fragile:true, through:true}); f.thr=14; } break;
      case "wisp": f.x+=f.vx; f.y=f.y0+Math.sin(f.t*0.075)*30; break;
      case "bog":
        if(f.st===0){ f.vy+=0.2; f.x+=f.vx; f.y+=f.vy; if(f.vy>0) f.st=1; break; }
        if(f.st===1){ move(S, f, f.vx, 0); fall(); if(f.ground){ f.st=2; f.k2=0; } if(f.y+f.h>FL*TS+6){ f.dead=1; G.fx.push({k:"splash", x:fc, y:FL*TS, t:0}); } break; }
        f.dir=pc<fc ? -1 : 1;
        if(f.st===2){ f.vx=f.dir*0.4; if(edge()) f.vx=0; move(S, f, f.vx, 0); fall(); if(++f.k2>130){ f.st=3; f.k2=0; } }
        else { fall(); if(++f.k2===12) G.eb.push({k:"fire", x:fc+f.dir*8, y:f.y+6, vx:f.dir*1.6, vy:0, r:3, dmg:2, t:0, fragile:true}); if(f.k2>26){ f.st=2; f.k2=0; } }
        if(f.y+f.h>FL*TS+6){ f.dead=1; } break;
      case "garg": f.op=(f.t%120)>92;
        if(f.t%120===104 && f.x>G.camX && f.x<G.camX+W && (f.dir<0 ? pc<f.x : pc>f.x+16)){ const sx=f.x+8+f.dir*8, sy=f.y+11;
          let a=Math.atan2(p.y+12-sy, pc-sx); a=Math.round(a/(Math.PI/8))*(Math.PI/8);
          G.eb.push({k:"fire", x:sx, y:sy, vx:Math.cos(a)*1.5, vy:Math.sin(a)*1.5, r:3, dmg:2, t:0, fragile:true}); snd(i, "fire"); } break; } }

  // the whip's reach while it is out: from her hand, the length of the whip, a hand's breadth high
  function whipBox(G){ const p=G.p, fx=p.x+p.w/2, fy=p.y+p.h, hy=fy-(p.crouch ? 12 : 20), L=WHIPL[G.whip], hx=fx+p.dir*6;
    return {x:p.dir>0 ? hx : hx-L, y:hy-6, w:L, h:12}; }
  function whipHit(G, i){ const p=G.p, S=G.S, B=whipBox(G), dmg=WHIPD[G.whip];
    for(const t of S.things) if(t.k==="cand" && !t.dead && over(B, {x:t.x-5, y:t.y+2, w:10, h:12})) breakCand(G, t, i);
    for(const f of G.foes) if(!f.dead && !p.hits.has(f) && over(B, f)){ p.hits.add(f); hurtFoe(G, f, dmg, i); }
    for(let r=Math.floor(B.y/TS);r<=Math.floor((B.y+B.h-1)/TS);r++) for(let c=Math.floor(B.x/TS);c<=Math.floor((B.x+B.w-1)/TS);c++) if(tAt(S, c, r)===2) breakTile(G, c, r, i);
    for(let k=G.eb.length-1;k>=0;k--){ const b=G.eb[k]; if(b.fragile && over(B, {x:b.x-b.r, y:b.y-b.r, w:b.r*2, h:b.r*2})){ G.fx.push({k:"spark", x:b.x, y:b.y, t:0}); G.eb.splice(k, 1); addScore(G, 10); } }
    if(G.boss && !p.hits.has(G.boss)) if(bossHit(G, B, dmg, i)) p.hits.add(G.boss); }

  function throwSub(G, i){ const p=G.p, d=p.dir, hx=p.x+p.w/2+d*8, hy=p.y+p.h-(p.crouch ? 12 : 21), k=G.sub;
    if(k==="w"){ G.freeze=150; snd(i, "stop"); return; }
    const o={k:k, x:hx, y:hy, vx:0, vy:0, t:0, hit:new Set(), d:d};
    if(k==="k"){ o.vx=d*4.5; }
    else if(k==="h"){ o.vx=d*1.8; o.vy=-5.3; o.y-=4; }
    else if(k==="o"){ o.vx=d*2.0; o.vy=-2.4; }
    else if(k==="s"){ o.vx=d*4.2; }
    G.subs.push(o); }
  function stepSubs(G, i){ const p=G.p, S=G.S;
    for(let k=G.subs.length-1;k>=0;k--){ const s=G.subs[k]; s.t++; let gone=false, box;
      if(s.k==="k"){ s.x+=s.vx; box={x:s.x-6, y:s.y-2, w:12, h:4}; if(solid(tAt(S, Math.floor((s.x+s.d*6)/TS), Math.floor(s.y/TS)))) gone=true; }
      else if(s.k==="h"){ s.vy+=0.2; s.x+=s.vx; s.y+=s.vy; box={x:s.x-6, y:s.y-6, w:12, h:12}; }
      else if(s.k==="s"){ s.vx-=s.d*0.11; s.x+=s.vx; box={x:s.x-6, y:s.y-6, w:12, h:12};
        if(!s.back && sgn(s.vx)!==s.d){ s.back=true; s.hit.clear(); }
        if(s.back && s.t>20 && over(box, p)) gone=true; }
      else if(s.k==="o"){ s.vy+=0.25; s.x+=s.vx; s.y+=s.vy; box={x:s.x-4, y:s.y-4, w:8, h:8};
        const c=Math.floor(s.x/TS), r=Math.floor((s.y+4)/TS);
        if(solid(tAt(S, c, r)) || G.foes.some(f=>over(box, f))){ let fy=r*TS; if(!solid(tAt(S, c, r))){ fy=s.y+4; }
          s.k="fl"; s.t=0; s.y=fy; snd(i, "fire"); } }
      else if(s.k==="fl"){ box={x:s.x-10, y:s.y-16, w:20, h:16}; if(s.t>72) gone=true; if(s.t%10===1) s.hit.clear(); }
      if(s.x<G.camX-30 || s.x>G.camX+W+30 || s.y>NR*TS+10){ gone=true; }
      if(box && !gone){ const dmg={k:2, h:3, s:2, fl:1, o:0}[s.k];
        for(const t of S.things) if(t.k==="cand" && !t.dead && over(box, {x:t.x-5, y:t.y+2, w:10, h:12})){ breakCand(G, t, i); if(s.k==="k") gone=true; }
        if(dmg) for(const f of G.foes) if(!f.dead && !s.hit.has(f) && over(box, f)){ s.hit.add(f); hurtFoe(G, f, dmg, i); if(s.k==="fl") f.stun=12; if(s.k==="k"){ gone=true; break; } }
        if(dmg && G.boss && !s.hit.has(G.boss) && bossHit(G, box, dmg, i)){ s.hit.add(G.boss); if(s.k==="k") gone=true; } }
      if(gone) G.subs.splice(k, 1); } }

  function takeIt(G, k, i){ const p=G.p;
    if(k==="c"){ G.silver=Math.min(99, G.silver+1); snd(i, "coin"); }
    else if(k==="C"){ G.silver=Math.min(99, G.silver+5); snd(i, "coin"); }
    else if(k==="u"){ if(G.whip<3){ G.whip++; G.flash=10; } snd(i, "item"); }
    else if("khosw".includes(k)){ if(G.sub!==k) G.mult=1; G.sub=k; snd(i, "item"); }
    else if(k==="2"){ G.mult=Math.min(3, G.mult+1); snd(i, "item"); }
    else if(k==="b"){ for(const f of G.foes) if(f.x>G.camX-16 && f.x<G.camX+W+16) killFoe(G, f, i); G.eb.length=0; G.flash=24; snd(i, "bell"); }
    else if(k==="v"){ G.vial=360; snd(i, "item"); }
    else if(k==="$"){ const n=[400, 700, 1000][G.t%3]; addScore(G, n); G.fx.push({k:"txt", x:p.x, y:p.y-6, txt:String(n), t:0}); snd(i, "coins"); }
    else if(k==="P"){ p.hp=Math.min(16, p.hp+6); snd(i, "item"); }
    else if(k==="orb"){ p.hp=16; G.clearT=1; G.clearW=0; G.subs.length=0; G.eb.length=0; snd(i, "item"); } }

  /* THE KEEPERS, one at the end of each stage, each in its own room: its own way of moving, its own shots, a bar of health */
  function bossMake(G){ const ax=G.S.ax*TS, k=G.S.Sc.boss;
    if(k==="moth") return {k:k, x:ax+220, y:90, w:40, h:24, hp:20, max:20, t:0, st:0, cx:ax+W/2, iv:0, flash:0};
    if(k==="hound") return {k:k, x:ax+270, y:FL*TS-26, w:46, h:26, hp:30, max:30, t:0, st:0, k2:0, vx:0, vy:0, dir:-1, ground:true, cyc:0, iv:0, flash:0};
    if(k==="clock") return {k:k, x:ax+272, y:FL*TS-96, w:56, h:96, hp:32, max:32, t:0, door:0, pend:-1, iv:0, flash:0, fcx:ax+300, fcy:150, fr:18};
    return {k:k, form:1, x:ax+240, y:FL*TS-46, w:20, h:46, hp:24, max:24, t:0, st:"hide", k2:0, iv:0, flash:0, vis:0}; }
  function bossBoxes(B){
    if(B.k==="moth") return [{x:B.x+6, y:B.y, w:B.w-12, h:B.h}];
    if(B.k==="hound") return [{x:B.x+2, y:B.y+2, w:B.w-4, h:B.h-4}];
    if(B.k==="clock") return [{x:B.fcx-B.fr, y:B.fcy-B.fr, w:B.fr*2, h:B.fr*2}];
    if(B.form===1) return (B.st==="cast" || (B.st==="in" && B.k2>12)) ? [{x:B.x+2, y:B.y, w:B.w-4, h:28}] : [];
    if(B.form===2) return B.st==="turn" ? [] : [{x:B.x+(B.dir>0 ? 34 : 4), y:B.y, w:26, h:26}];
    return []; }
  function bossHit(G, box, dmg, i){ const B=G.boss; if(B.dead || B.iv>0) return false;
    for(const b of bossBoxes(B)) if(over(box, b)){ B.hp-=dmg; B.iv=14; B.flash=8; snd(i, "hit");
      if(B.hp<=0){ if(B.k==="judge" && B.form===1){ B.form=1.5; B.st="turn"; B.k2=0; B.hp=0; snd(i, "boom"); } else bossDie(G, i); } return true; }
    return false; }
  function bossDie(G, i){ const B=G.boss; B.dead=1; B.hp=0; B.k2=0; G.eb.length=0; addScore(G, 3000*(G.si+1)); snd(i, "boom");
    for(const f of G.foes) killFoe(G, f, i);
    const bb={x:B.x, y:B.y, w:B.w, h:B.h}; for(let k=0;k<8;k++) G.fx.push({k:"puff", x:bb.x+bb.w*(0.2+0.6*((k*37)%10)/10), y:bb.y+bb.h*(0.2+0.6*((k*53)%10)/10), t:-k*4, big:true}); }
  function bossStep(G, i){ const B=G.boss, p=G.p, pc=p.x+p.w/2, ax=G.S.ax*TS, R=G.rnd;
    if(B.iv>0) B.iv--; if(B.flash>0) B.flash--;
    if(B.dead){ if(++B.k2===70) spawnItem(G, "orb", ax+W/2, 60); return; }
    const frozen=G.freeze>0 && B.k!=="clock"; if(frozen) return;
    B.t++;
    const hitMe=(bx, dmg)=>{ if(over(pbox(p), bx)) hurtP(G, DMG(G, dmg), i); };
    if(B.k==="moth"){ const hx=B.cx+Math.sin(B.t*0.012)*120-B.w/2, hy=92+Math.sin(B.t*0.031)*30;
      if(B.st===0){ B.x=hx; B.y=hy;
        if(B.t%45===0) G.eb.push({k:"dust", x:B.x+B.w/2, y:B.y+B.h, vx:(R()-0.5)*0.5, vy:0.6, r:3, dmg:2, t:0, through:true});
        if(B.t%400===300) for(const s of [-1, 1]) G.foes.push({k:"mini", x:B.x+B.w/2+s*10, y:B.y+8, w:10, h:8, hp:1, dmg:2, t:0, st:0, dir:s, flash:0, stun:0});
        if(B.t%210===150){ B.st=1; B.tx=pc; B.ty=p.y+10; B.k2=0; snd(i, "thr"); } }
      else { const tx=B.st===1 ? B.tx : hx+B.w/2, ty=B.st===1 ? B.ty : hy+B.h/2, cx=B.x+B.w/2, cy=B.y+B.h/2, d=Math.hypot(tx-cx, ty-cy)||1, v=B.st===1 ? 2.4 : 1.6;
        B.x+=(tx-cx)/d*Math.min(v, d); B.y+=(ty-cy)/d*Math.min(v, d);
        if(B.st===1 && (++B.k2>70 || d<3)) B.st=2; else if(B.st===2 && d<3) B.st=0; }
      hitMe({x:B.x+8, y:B.y+4, w:B.w-16, h:B.h-6}, 3); }
    else if(B.k==="hound"){ B.k2++;
      if(B.st===0){ B.dir=pc<B.x+B.w/2 ? -1 : 1; B.vx=B.dir*0.7;
        if(B.k2>70){ B.k2=0; B.cyc++; if(B.cyc%3===2){ B.st=3; } else if(Math.abs(pc-(B.x+B.w/2))<110){ B.st=2; B.vy=-5.2; B.vx=B.dir*2.3; B.ground=false; snd(i, "thr"); } else { B.st=1; } } }
      else if(B.st===1){ if(B.k2<24) B.vx=0; else { B.vx=B.dir*3.0; if(B.x<=ax+4 || B.x+B.w>=ax+W-4){ B.st=0; B.k2=0; G.shake=10; snd(i, "thud"); } } }
      else if(B.st===2){ if(B.ground){ B.st=0; B.k2=0; G.shake=8; snd(i, "thud"); } }
      else if(B.st===3){ B.vx=0; if(B.k2===20){ snd(i, "howl"); for(const s of [-1, 1]) G.foes.push({k:"rat", x:s<0 ? ax+4 : ax+W-14, y:FL*TS-8, w:10, h:8, hp:1, dmg:1, vx:-s*1.5, vy:0, t:0, dir:-s, flash:0, stun:0}); } if(B.k2>56){ B.st=0; B.k2=0; } }
      B.x+=B.vx; if(B.x<ax+2){ B.x=ax+2; } if(B.x+B.w>ax+W-2){ B.x=ax+W-2-B.w; }
      if(!B.ground){ B.vy+=0.22; B.y+=B.vy; if(B.y+B.h>=FL*TS){ B.y=FL*TS-B.h; B.vy=0; B.ground=true; } }
      hitMe({x:B.x+3, y:B.y+3, w:B.w-6, h:B.h-3}, 4); }
    else if(B.k==="clock"){ const two=B.hp<=B.max/2, per=two ? 0.7 : 1;
      // the pendulum: the case door opens, the weight sweeps the floor out and back
      if(B.pend<0 && B.t%Math.round(260*per)===Math.round(200*per)){ B.door=1; snd(i, "clock"); }
      if(B.door>0){ B.door++; if(B.door>34){ B.door=0; B.pend=0; } }
      if(B.pend>=0){ B.pend++; const u=Math.sin(Math.min(1, B.pend/120)*Math.PI); B.bob=B.x-8-u*176; hitMe({x:B.bob-10, y:FL*TS-22, w:20, h:20}, 3); if(B.pend>120){ B.pend=-1; } }
      if(B.t%Math.round(110*per)===40){ G.eb.push({k:"cog", x:B.x-6, y:FL*TS-7, vx:-1.5, vy:0, r:6, dmg:2, t:0, fragile:true, roll:true, through:true}); }
      if(B.t%Math.round(170*per)===90){ const a=Math.atan2(p.y+12-B.fcy, pc-B.fcx); G.eb.push({k:"hand", x:B.fcx, y:B.fcy, vx:Math.cos(a)*2, vy:Math.sin(a)*2, r:5, dmg:3, t:0, through:true}); snd(i, "thr"); }
      if(two && B.t%300===150){ for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; G.eb.push({k:"cog", x:B.fcx, y:B.fcy, vx:Math.cos(a)*1.4, vy:Math.sin(a)*1.4, r:4, dmg:2, t:0, fragile:true, through:true, clock:true}); } snd(i, "bell"); } }
    else if(B.form===1){ B.k2++;
      if(B.st==="hide"){ B.vis=0; if(B.k2>45){ // (he comes up a few paces off, on one side of her or the other, never on her)
          let side=R()<0.5 ? -1 : 1, cx=pc+side*(52+R()*22); if(cx<ax+24 || cx>ax+W-24){ side=-side; cx=pc+side*(52+R()*22); }
          B.x=Math.max(ax+14, Math.min(ax+W-14, cx))-B.w/2; B.st="in"; B.k2=0; B.dir=pc<B.x ? -1 : 1; } }
      else if(B.st==="in"){ B.vis=B.k2/30; if(B.k2>=30){ B.st="cast"; B.k2=0; } }
      else if(B.st==="cast"){ B.vis=1; B.dir=pc<B.x+B.w/2 ? -1 : 1;
        if(B.k2===26){ const sx=B.x+B.w/2+B.dir*10, sy=B.y+20, a=Math.atan2(p.y+14-sy, pc-sx); for(const o of [-0.26, 0, 0.26]) G.eb.push({k:"fire", x:sx, y:sy, vx:Math.cos(a+o)*2, vy:Math.sin(a+o)*2, r:4, dmg:3, t:0, fragile:true, through:true}); snd(i, "fire"); }
        if(B.k2>64){ B.st="out"; B.k2=0; } }
      else if(B.st==="out"){ B.vis=1-B.k2/20; if(B.k2>=20){ B.st="hide"; B.k2=0; } }
      if(B.vis>0.6) hitMe({x:B.x+3, y:B.y+4, w:B.w-6, h:B.h-4}, 3); }
    else if(B.form===1.5){ B.k2++; B.vis=1; G.shake=B.k2%30<4 ? 4 : G.shake;
      if(B.k2>100){ Object.assign(B, {form:2, x:Math.max(ax+4, Math.min(ax+W-64, B.x-22)), y:FL*TS-60, w:60, h:60, hp:32, max:32, st:"wait", k2:0, vx:0, vy:0, ground:true, dir:pc<B.x ? -1 : 1}); snd(i, "boss"); } }
    else { B.k2++;
      if(B.st==="wait"){ B.dir=pc<B.x+B.w/2 ? -1 : 1;
        if(B.k2===30){ const sx=B.x+B.w/2+B.dir*28, sy=B.y+20; for(const v of [1.4, 2.2, 3.0]) G.eb.push({k:"fire", x:sx, y:sy, vx:B.dir*v, vy:-2.4, g:0.12, r:4, dmg:3, t:0, through:true}); snd(i, "fire"); }
        if(B.k2>70){ B.st="jump"; B.k2=0; const tx=Math.max(ax+4, Math.min(ax+W-B.w-4, pc-B.w/2+(R()-0.5)*40)); B.vy=-6; B.vx=(tx-B.x)/60; B.ground=false; } }
      else if(B.st==="jump"){ B.vy+=0.2; B.x+=B.vx; B.y+=B.vy; if(B.y+B.h>=FL*TS){ B.y=FL*TS-B.h; B.vy=0; B.ground=true; B.st="wait"; B.k2=0; G.shake=16; snd(i, "thud");
          for(let k=0;k<3;k++) G.eb.push({k:"rock", x:ax+20+R()*(W-40), y:-10-k*30, vx:0, vy:0, g:0.12, r:5, dmg:3, t:0, through:true}); } }
      hitMe({x:B.x+6, y:B.y+8, w:B.w-12, h:B.h-8}, 4); } }

  /* ======================================================================
     DRAWING
     ====================================================================== */
  const HUDC="#d8d0c0";
  function bars(x, px, py, v, col){ for(let k=0;k<16;k++){ x.fillStyle=k<v ? col : "#3a3434"; x.fillRect(px+k*4, py, 3, 6); } }
  function paint(x, G, t){
    const S=G.S, P=S.P, cam=Math.round(G.camX), p=G.p, [a, b]=bdFor(S.kind), fa=Math.round(cam*0.2)%W, fb=Math.round(cam*0.5)%W, sh=G.shake>0 ? ((G.t>>1)%2 ? 2 : -2) : 0;
    x.save(); x.beginPath(); x.rect(0, Y0, W, NR*TS); x.clip(); x.translate(0, sh);
    x.drawImage(a, -fa, Y0); x.drawImage(a, W-fa, Y0); x.drawImage(b, -fb, Y0); x.drawImage(b, W-fb, Y0);
    x.drawImage(S.can, cam, 0, W, NR*TS, 0, Y0, W, NR*TS);
    const X=(v)=>Math.round(v-cam), Y=(v)=>Math.round(v+Y0);
    // the water moves
    for(const c of S.wcols){ if(c*TS<cam-TS || c*TS>cam+W) continue; x.fillStyle=P.waterL; x.fillRect(X(c*TS), Y(FL*TS+4), TS, 1);
      x.fillRect(X(c*TS+((G.t/6+c*5)|0)%12), Y(FL*TS+8+((c+(G.t>>4))%3)), 4, 1); }
    for(const th of S.things) if(th.k==="cand" && !th.dead && th.x>cam-16 && th.x<cam+W+16) x.drawImage(SPR[P.cand][((G.t>>3)+th.x)%2], X(th.x-6), Y(th.y));
    for(const q of S.plats){ x.fillStyle=P.blkD; x.fillRect(X(q.x), Y(q.y), 48, 8); x.fillStyle=P.blkL; x.fillRect(X(q.x), Y(q.y), 48, 2);
      x.fillStyle=P.mort; for(let k=0;k<48;k+=12) x.fillRect(X(q.x+k), Y(q.y+2), 1, 6); x.fillStyle="#2a2018"; x.fillRect(X(q.x+22), Y(q.y+8), 4, 3); }
    for(const o of G.items){ if(o.t>o.life-90 && o.k!=="orb" && (G.t>>2)%2) continue;
      const s=o.k==="orb" ? SPR.it.orb[(G.t>>3)%2] : o.k==="2" ? (G.mult>=2 ? SPR.it.m3 : SPR.it.m2) : SPR.it[o.k]; if(s) x.drawImage(s, X(o.x+5-s.width/2), Y(o.y+o.h-s.height)); }
    // the keeper
    const B=G.boss; if(B) paintBoss(x, G, B, X, Y);
    for(const f of G.foes){ if(f.flash>0 && (f.flash%2)) continue; const L=f.dir<0 ? 1 : 0;
      if(f.k==="gh") x.drawImage(SPR.gh[(f.t>>4)%2][L], X(f.x-2), Y(f.y));
      else if(f.k==="bat") x.drawImage(SPR.bat[f.st===0 ? 0 : 1+((f.t>>3)%2)][L], X(f.x-2), Y(f.y-2));
      else if(f.k==="mini") x.drawImage(SPR.mini[(f.t>>2)%2], X(f.x-1), Y(f.y-1));
      else if(f.k==="crow") x.drawImage(SPR.crow[f.st===0 ? 0 : 1+((f.t>>2)%2)][L], X(f.x-2), Y(f.y-2));
      else if(f.k==="imp") x.drawImage(SPR.imp[f.ground ? 0 : 1][L], X(f.x-1), Y(f.y-2));
      else if(f.k==="bone") x.drawImage(SPR.bone[f.thr>0 ? 1 : 0][L], X(f.x-3), Y(f.y));
      else if(f.k==="kn") x.drawImage(SPR.kn[(f.t>>4)%2][L], X(f.x-3), Y(f.y));
      else if(f.k==="wisp") x.drawImage(SPR.wisp[(f.t>>2)%2], X(f.x), Y(f.y-1));
      else if(f.k==="bog") x.drawImage(SPR.bog[f.st===3 ? 2 : (f.t>>4)%2][L], X(f.x-2), Y(f.y));
      else if(f.k==="garg") x.drawImage(SPR.garg[f.op ? 1 : 0][f.dir<0 ? 0 : 1], X(f.x), Y(f.y));
      else if(f.k==="rat") x.drawImage(SPR.rat[(f.t>>2)%2][L], X(f.x-2), Y(f.y)); }
    // Tessa, and the whip
    paintHero(x, G, X, Y);
    for(const s of G.subs){ const sx=X(s.x), sy=Y(s.y);
      if(s.k==="k"){ x.save(); x.translate(sx, sy); if(s.d<0) x.scale(-1, 1); x.drawImage(SPR.it.k, -7, -3); x.restore(); }
      else if(s.k==="h" || s.k==="s"){ x.save(); x.translate(sx, sy); x.rotate(s.t*(s.k==="h" ? 0.3 : 0.45)*s.d); x.drawImage(SPR.it[s.k], -6, -6); x.restore(); }
      else if(s.k==="o") x.drawImage(SPR.it.o, sx-5, sy-6);
      else { const h=10+Math.sin(s.t*0.5)*3+Math.min(6, s.t*0.4); for(let k=-2;k<=2;k++){ x.fillStyle=(k+((s.t>>2)))%2 ? "#ffd060" : "#ff6a2a"; x.beginPath(); x.moveTo(sx+k*4-3, sy); x.lineTo(sx+k*4, sy-h+Math.abs(k)*3); x.lineTo(sx+k*4+3, sy); x.fill(); } } }
    for(const b2 of G.eb){ const bx=X(b2.x), by=Y(b2.y);
      if(b2.k==="pick"){ x.save(); x.translate(bx, by); x.rotate(b2.t*0.3); x.fillStyle="#6a6a72"; x.fillRect(-5, -1, 10, 2); x.fillStyle="#5a3a22"; x.fillRect(-1, -1, 2, 6); x.restore(); }
      else if(b2.k==="cog" || b2.k==="hand"){ x.save(); x.translate(bx, by); x.rotate(b2.t*(b2.k==="hand" ? 0.35 : -0.25));
        if(b2.k==="hand"){ x.fillStyle="#1a1612"; x.fillRect(-8, -1, 16, 3); x.beginPath(); x.moveTo(8, -3); x.lineTo(12, 0); x.lineTo(8, 3); x.fill(); } else gear(x, 0, 0, b2.r, 6, "#a8822a", "#3a2a14"); x.restore(); }
      else if(b2.k==="dust"){ x.fillStyle="rgba(216,200,150,0.75)"; x.fillRect(bx-2, by-2, 4, 4); x.fillRect(bx-3, by, 1, 1); x.fillRect(bx+2, by-3, 1, 1); }
      else if(b2.k==="rock"){ x.fillStyle="#4a4450"; x.beginPath(); x.arc(bx, by, b2.r, 0, 7); x.fill(); x.fillStyle="#6a6470"; x.fillRect(bx-2, by-3, 3, 2); }
      else { x.fillStyle=(b2.t>>2)%2 ? "#ffd060" : "#ff6a2a"; x.beginPath(); x.arc(bx, by, b2.r, 0, 7); x.fill(); x.fillStyle="#fff0c0"; x.fillRect(bx-1, by-1, 2, 2); } }
    for(const o of G.fx){ if(o.t<0) continue; const fx=X(o.x), fy=Y(o.y);
      if(o.k==="puff"){ const k=o.t/20, r=(o.big ? 12 : 7)*(0.5+k); for(let q=0;q<3;q++){ x.fillStyle=q===0 ? "rgba(255,120,40,"+(1-k).toFixed(2)+")" : q===1 ? "rgba(255,210,90,"+(1-k).toFixed(2)+")" : "rgba(255,250,210,"+(1-k).toFixed(2)+")";
          x.beginPath(); x.moveTo(fx-r*(1-q*0.3), fy+r*0.5); x.lineTo(fx, fy-r*(1.4-q*0.3)); x.lineTo(fx+r*(1-q*0.3), fy+r*0.5); x.fill(); } }
      else if(o.k==="chip"){ x.fillStyle=o.col; x.fillRect(fx-2, fy-2, 4, 4); }
      else if(o.k==="spark"){ x.fillStyle="#fff0c0"; const r=2+o.t*0.3; x.fillRect(fx-r, fy, r*2, 1); x.fillRect(fx, fy-r, 1, r*2); }
      else if(o.k==="splash"){ x.fillStyle="rgba(160,210,230,0.8)"; for(let q=-2;q<=2;q++) x.fillRect(fx+q*3, fy-o.t*1.2+Math.abs(q)*o.t*0.5, 2, 2); }
      else if(o.k==="txt"){ _cbFont(x, 9); x.textAlign="center"; x.fillStyle="#e8d878"; x.fillText(o.txt, fx, fy-o.t*0.4); } }
    x.restore();
    if(G.freeze>0){ x.fillStyle="rgba(120,140,220,0.14)"; x.fillRect(0, Y0, W, NR*TS); }
    if(G.flash>0){ x.fillStyle="rgba(240,232,220,"+(G.flash/40).toFixed(2)+")"; x.fillRect(0, Y0, W, NR*TS); }
    if(G.fade>0){ x.fillStyle="rgba(0,0,0,"+Math.min(1, G.fade/24).toFixed(2)+")"; x.fillRect(0, Y0, W, NR*TS); }
    // the top: score, the clock, the stage; her health and the keeper's; the side-arm, the silver, the lives
    x.fillStyle="#000"; x.fillRect(0, 0, W, Y0); _cbFont(x, 9); x.textBaseline="middle"; x.textAlign="left";
    x.fillStyle=HUDC; x.fillText("SCORE-"+String(G.score).padStart(6, "0"), 8, 8); x.fillStyle=G.time<=30 && (G.t>>4)%2 ? "#ff6a4a" : HUDC; x.fillText("TIME "+String(G.time).padStart(4, "0"), 128, 8);
    x.fillStyle=HUDC; x.fillText("STAGE "+String(G.si*2+G.sec+1).padStart(2, "0"), 232, 8);
    x.fillText("PLAYER", 8, 20); bars(x, 52, 17, p.hp, "#d84a3a"); x.fillText("ENEMY", 8, 31); bars(x, 52, 28, G.boss ? Math.ceil(16*Math.max(0, G.boss.hp)/G.boss.max) : 16, "#e8a03a");
    x.strokeStyle="#b83a2a"; x.lineWidth=2; x.strokeRect(124, 14, 26, 22);
    if(G.sub){ const s=SPR.it[G.sub]; x.drawImage(s, 137-s.width/2, 25-s.height/2); }
    x.drawImage(SPR.it.c, 160, 16); x.fillStyle=HUDC; x.fillText("-"+String(G.silver).padStart(2, "0"), 170, 20); x.fillText("P-"+String(G.lives).padStart(2, "0"), 160, 31);
    if(G.mult>1) x.drawImage(G.mult>2 ? SPR.it.m3 : SPR.it.m2, 196, 15);
    // the whip's grade, three links
    for(let k=0;k<3;k++){ x.fillStyle=k<G.whip ? ["#7a4a26", "#b88a4a", "#b8bcc8"][G.whip-1] : "#2a2424"; x.fillRect(214+k*6, 17, 5, 5); }
    x.textAlign="right"; x.fillStyle="#a89a88"; x.fillText(S.Sc.n, W-8, 31);
  }
  function paintBoss(x, G, B, X, Y){ const fl=B.flash>0 && (B.flash%2);
    if(B.dead){ if(B.k==="clock" && B.k2<60){ x.globalAlpha=1-B.k2/60; x.fillStyle="#3a2414"; x.fillRect(X(B.x), Y(B.y), B.w, B.h); x.globalAlpha=1; } return; }
    if(fl) x.globalAlpha=0.5;
    if(B.k==="moth") x.drawImage(SPR.moth[[0, 1, 2, 1][(B.t>>2)%4]], X(B.x-8), Y(B.y-6));
    else if(B.k==="hound") x.drawImage(SPR.hound[!B.ground || (B.st===1 && B.k2<24) ? 2 : B.vx ? (B.t>>3)%2 : 0][B.dir<0 ? 1 : 0], X(B.x-3), Y(B.y-4));
    else if(B.k==="clock"){ const bx=X(B.x), by=Y(B.y);
      // the case: dark wood, a hood, the dial, the door with the weight behind it
      x.fillStyle="#3a2414"; x.fillRect(bx, by+14, B.w, B.h-14); x.fillStyle="#4e3220"; x.fillRect(bx+4, by+14, 6, B.h-14); x.fillStyle="#2a180c"; x.fillRect(bx+B.w-8, by+14, 8, B.h-14);
      x.fillStyle="#4e3220"; x.beginPath(); x.moveTo(bx-4, by+16); x.lineTo(bx+B.w/2, by); x.lineTo(bx+B.w+4, by+16); x.fill(); x.fillStyle="#a8822a"; x.fillRect(bx+B.w/2-2, by-4, 4, 6);
      const fx=X(B.fcx), fy=Y(B.fcy); x.fillStyle="#a8822a"; x.beginPath(); x.arc(fx, fy, B.fr+3, 0, 7); x.fill(); x.fillStyle=fl ? "#f0e0c0" : "#d8ccb0"; x.beginPath(); x.arc(fx, fy, B.fr, 0, 7); x.fill();
      x.fillStyle="#3a2a1a"; for(let k=0;k<12;k++){ const a=k/12*Math.PI*2; x.fillRect(Math.round(fx+Math.cos(a)*(B.fr-3))-1, Math.round(fy+Math.sin(a)*(B.fr-3))-1, 2, 2); }
      x.strokeStyle="#1a1210"; x.lineWidth=2; x.beginPath(); x.moveTo(fx, fy); const am=B.t*0.05, ah=B.t*0.004; x.lineTo(fx+Math.cos(am)*14, fy+Math.sin(am)*14); x.moveTo(fx, fy); x.lineTo(fx+Math.cos(ah)*9, fy+Math.sin(ah)*9); x.stroke();
      x.fillStyle="#ff3a1a"; x.fillRect(fx-8, fy-4, 3, 2); x.fillRect(fx+5, fy-4, 3, 2);
      const dy=by+52; x.fillStyle=B.door>0 || B.pend>=0 ? "#120a06" : "#2a180c"; x.fillRect(bx+10, dy, 36, 36); x.strokeStyle="#a8822a"; x.lineWidth=1; x.strokeRect(bx+10.5, dy+0.5, 35, 35);
      if(B.pend>=0){ const bb=X(B.bob); x.strokeStyle="#a8822a"; x.lineWidth=3; x.beginPath(); x.moveTo(bx+28, dy+8); x.lineTo(bb, Y(FL*TS-12)); x.stroke();
        x.fillStyle="#c8a040"; x.beginPath(); x.arc(bb, Y(FL*TS-12), 10, 0, 7); x.fill(); x.fillStyle="#f0d880"; x.beginPath(); x.arc(bb-3, Y(FL*TS-15), 3, 0, 7); x.fill(); }
      else { x.fillStyle="#a8822a"; x.fillRect(bx+27, dy+4, 2, 18); x.beginPath(); x.arc(bx+28, dy+24, 6, 0, 7); x.fill(); } }
    else if(B.form===1 || B.form===1.5){ if(B.vis>0){ x.globalAlpha=Math.max(0, Math.min(1, B.vis))*(fl ? 0.5 : 1); x.drawImage(SPR.judge[B.st==="cast" && B.k2>14 && B.k2<40 ? 1 : 0][B.dir<0 ? 1 : 0], X(B.x-2), Y(B.y));
        if(B.form===1.5){ const k=B.k2/100; x.fillStyle="rgba(120,40,160,"+(k*0.6).toFixed(2)+")"; x.beginPath(); x.arc(X(B.x+10), Y(B.y+22), 10+k*30, 0, 7); x.fill(); } } }
    else x.drawImage(SPR.beast[B.st==="wait" && B.k2>20 && B.k2<40 ? 1 : 0][B.dir<0 ? 1 : 0], X(B.x-2), Y(B.y));
    x.globalAlpha=1; }
  function paintHero(x, G, X, Y){ const p=G.p;
    if(p.inv>0 && !p.dead && (G.t>>2)%2) return;
    const fx=p.x+p.w/2, fy=p.y+p.h, L=p.dir<0;
    let e, bi=-1;
    if(p.dead) e=hero("dead", p.dead<30 ? 0 : 1);
    else if(p.hurt) e=hero("hurt", 0);
    else if(p.atk>=0){ const ph=p.atk<8 ? 0 : p.atk<12 ? 1 : 2; bi=p.stair ? (p.sup ? 3 : 4) : !p.ground ? 2 : p.crouch ? 1 : 0; e=hero("atk", ph*5+bi); }
    else if(p.stair) e=hero(p.sup ? "stairU" : "stairD", ((p.ss/8)|0)%2);
    else if(!p.ground && p.jump && p.vy<2) e=hero("jump", 0);
    else if(p.crouch) e=hero("crouch", 0);
    else if(p.auto || (p.ground && p.vx)) e=hero("walk", ((p.f)|0)%4);
    else e=hero("stand", 0);
    if(G.vial>0) x.globalAlpha=0.45+0.2*Math.sin(G.t*0.3);
    x.drawImage(L ? e.m : e.c, X(fx)-(L ? 19 : 13), Y(fy)-31);
    x.globalAlpha=1;
    // the whip: behind her, over her, then out along the line it bites on
    if(p.atk>=0 && !p.atkSub && !p.dead){ const ph=p.atk<8 ? 0 : p.atk<12 ? 1 : 2, d=p.dir, hx=fx+(L ? -e.hand[0] : e.hand[0]), hy=fy+e.hand[1], Lw=WHIPL[G.whip], n=Math.round(Lw/3);
      const B=whipBox(G), ex=d>0 ? B.x+B.w : B.x, ey=B.y+B.h/2;
      const lc=G.whip===3 ? ["#a8acb8", "#6a6e7a"] : G.whip===2 ? ["#8a5a30", "#c89a5a"] : ["#7a4a26", "#6a3e1e"];
      let lx=hx, ly=hy;
      for(let k=1;k<=n;k++){ const t=k/n; let px, py;
        if(ph===0){ px=hx-d*t*Lw*0.55; py=hy-t*4+t*t*Lw*0.32; }
        else if(ph===1){ px=hx-d*Math.sin(t*1.6)*Lw*0.25; py=hy-t*Lw*0.34; }
        else { px=hx+(ex-hx)*t; py=hy+(ey-hy)*t-Math.sin(t*Math.PI)*2; }
        x.fillStyle=lc[k%2]; x.fillRect(X(px)-1, Y(py)-1, 2, 2); if(G.whip>1 && k%2) x.fillRect(X((px+lx)/2)-1, Y((py+ly)/2)-1, 2, 2); lx=px; ly=py; }
      if(ph===2 && G.whip===3){ x.fillStyle=(G.t>>1)%2 ? "#fff0c0" : "#ffd060"; x.fillRect(X(ex)-2, Y(ey)-2, 4, 4); x.fillRect(X(ex)-4, Y(ey), 8, 1); x.fillRect(X(ex), Y(ey)-4, 1, 8); }
      else if(ph===2){ x.fillStyle=lc[0]; x.fillRect(X(ex)-2, Y(ey)-1, 3, 3); } } }

  function newGame(){ const s=Math.max(0, Math.min(STAGES.length-1, _HHL._stage||0));
    const G={score:0, lives:3, over:false, won:false, t:0, acc:0, nextUp:20000, whip:1, sub:null, mult:1, silver:5, vial:0, killN:0, rnd:rng(4242+s), p:{hp:16, f:0}};
    enter(G, s, 0); return G; }
  let D=null; const AK={};
  // the attract mode: one part or another, played by itself, nothing able to hurt her
  function demo(){ if(!D){ const s=((Date.now()/40000)|0)%8; D={score:0, lives:99, over:false, won:false, t:0, acc:0, nextUp:1e9, whip:2, sub:"h", mult:2, silver:30, vial:0, killN:0, rnd:rng(7), god:true, p:{hp:16, f:0}};
      enter(D, s>>1, s&1); D.msgT=0; } return D; }
  // a little pilot: on to the right, up the stairs that go that way, over walls and gaps, the whip at whatever is near
  function pilot(G, K){ const p=G.p, S=G.S, fx=p.x+p.w/2, fy=p.y+p.h;
    for(const k in K) K[k]=false;
    K.ArrowRight=true;
    if(p.stair){ K.ArrowRight=false; if(p.stair.d>0) K.ArrowUp=true; else K.ArrowDown=true; }
    else { for(const st of S.stairs){ if(st.d>0 && Math.abs(fx-st.fx)<10 && Math.abs(fy-st.fy)<2){ K.ArrowUp=true; }
        if(st.d<0 && Math.abs(fx-(st.fx-st.L))<10 && Math.abs(fy-(st.fy-st.L))<2) K.ArrowDown=true; }
      const c=Math.floor((fx+12)/TS), r=Math.floor((fy-1)/TS);
      const pit=!solid(tAt(S, c, r+1)) && !S.stairs.some(st=>Math.abs(c*TS+8-st.fx)<24) && !S.plats.some(q=>Math.abs(q.y-fy)<20 && q.x<fx+40 && q.x+48>fx);
      if(p.ground && !K.ArrowUp && !K.ArrowDown && !p.auto && (solid(tAt(S, c, r)) || solid(tAt(S, c, r-1)) || pit || tAt(S, c, r)===3)) G.jq=2; }
    const near=G.foes.some(f=>Math.abs(f.x-fx)<60 && Math.abs(f.y-p.y)<40) || S.things.some(t=>t.k==="cand" && !t.dead && Math.abs(t.x-fx)<40 && Math.abs(t.y-p.y)<34)
      || (G.boss && !G.boss.dead) || solid(tAt(S, Math.floor((fx+p.dir*20)/TS), Math.floor((fy-10)/TS))) && tAt(S, Math.floor((fx+p.dir*20)/TS), Math.floor((fy-10)/TS))===2;
    if(near && p.atk<0 && (G.t%6)===0) G.aq=2;
    if(G.boss && !G.boss.dead && G.t%50===0) K.ArrowUp=true; }
  return {
    name:"HOLLOW HALL", col:"#c84a3a", _stage:0,
    help:"HOLLOW HALL · A/D OR ARROWS WALK · UP/DOWN TAKE STAIRS, DOWN CROUCHES · SPACE OR K JUMPS · J OR F WHIP · UP + WHIP THROWS · N NEW GAME · ESC STEPS AWAY",
    newGame:newGame,
    key(G, e){ if(e.repeat) return; if(e.code==="Space" || e.code==="KeyK") G.jq=6; if(e.code==="KeyJ" || e.code==="KeyF") G.aq=6; },
    lean(G, K){ return [(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0), (K.ArrowUp||K.KeyW) ? -1 : (K.ArrowDown||K.KeyS) ? 1 : 0]; },
    step(G, dt, K, i){ if(G.over) return; G.acc+=Math.min(dt, 0.1); while(G.acc>=1/60){ G.acc-=1/60; frame(G, K, i); if(G.over) break; } },
    done(G){ if(!G.saved){ G.saved=true; _cbAddTop("hollowhall", G.score, G.won ? "AT REST" : "STAGE "+(G.si*2+G.sec+1)); } },
    draw(x, G, t){ paint(x, G, t);
      if(G.won) _cbMid(x, "THE HALL IS DARK", "VAN HORNE IS AT REST · SPACE TO PLAY AGAIN");
      else if(G.over) _cbMid(x, "GAME OVER", "SPACE CARRIES ON FROM "+STAGES[G.si].n);
      else if(G.clearT>0) _cbMid(x, "STAGE CLEAR", G.si<STAGES.length-1 ? "ON TO "+STAGES[G.si+1].n : "");
      else if(G.lock && G.boss && G.boss.t<90 && !G.boss.dead) _cbMid(x, BOSSN[G.S.Sc.boss]);
      else if(G.msgT>0) _cbMid(x, G.S.Sc.n, "STAGE "+(G.si*2+G.sec+1)+" · LIVES "+G.lives);
      _cbTube(x); },
    attract(x, t, i){ const G=demo();
      let n=0; G.acc=(G.acc||0)+1/12; while(G.acc>=1/60 && n++<8){ G.acc-=1/60; pilot(G, AK); frame(G, AK, -1); }
      if(G.over || G.won || G.lives<95 || G.t>60*90 || G.clearT>0 || G.fade>0) D=null;
      paint(x, G, t);
      if(((t/7)|0)%2===0){ x.fillStyle="rgba(0,0,0,0.66)"; x.fillRect(30, 88, W-60, 80);
        x.textAlign="center"; x.textBaseline="middle"; _cbFont(x, 30); x.fillStyle="#c84a3a"; x.fillText("HOLLOW HALL", W/2, 116);
        _cbFont(x, 11); x.fillStyle="#c8b8a0"; x.fillText("THE VAN HORNE PLACE · HOLLOW RIDGE", W/2, 146); }
      else { x.fillStyle="rgba(0,0,0,0.75)"; x.fillRect(40, 70, W-80, 110); _cbTopDraw(x, "hollowhall", 86, "#c84a3a"); }
      _cbFoot(x, i, t); _cbTube(x); },
    // for tools and testing
    _debug:{build:build, frame:frame, enter:enter, pilot:pilot, hero:hero, SPR:SPR, paint:paint, STAGES:STAGES, PC:PC, bossBoxes:bossBoxes, whipBox:whipBox}
  };
})();
/* ---- into 18g's cabinets: cabinet 22 (12c's eighteenth) ---- */
_CBG[22]=_HHL;
{ const L=_cbTop("hollowhall"); if(L.length) CABS.hi[22]=L[0].s;
  const R=ARCADE.cabs && ARCADE.cabs[22]; if(R){ _HHL.attract(R.x, 0, 22); R.tex.needsUpdate=true; } }
