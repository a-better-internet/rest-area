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
   bullwhip. Six stages, two parts each, a keeper at the end of each:
     1  THE GROUNDS, THE GREAT HALL       the Giant Moth
     2  THE CELLARS, THE CISTERN          Old Hound
     3  THE CLOCKWORKS, THE BELFRY        the Grandfather Clock
     4  THE CONSERVATORY, THE CRYPT       the Crypt Warden
     5  THE LEADS, THE OBSERVATORY        the Orrery
     6  THE GALLERY, THE CHAPEL           Judge Van Horne, and what he is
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
   part (with its shade baked in under every overhang), the backdrops once
   per kind in three layers that slide at their own pace (far, middle,
   near; whatever stands in them stands on the ground drawn with it: the
   house on its hill is drawn sunk into the hill, flat under it), the
   weather and the motes once per kind as a sheet that scrolls, and Tessa
   and everything else drawn once as each frame is first wanted. Its people, its places and its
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
       V a creeper in its pot (spits seeds)   X a crypt skeleton (keeps its distance, throws bones)
       Z ghouls  Q wisps  Y bog men: they keep coming while you are in the piece
       L lightning: out on the roofs, a strike comes down near her now and then, a flicker first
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
    lBells:pc(16, {1:"Z...............", 3:"...B......B.....", 11:"..i....b....P..."}, true),
    // ---- the conservatory, under glass
    nStart:pc(16, {11:"...i.........i.."}),
    nVine: pc(16, {11:"......i.........", 12:"....V.......V..."}),
    nPond: pc(20, {3:".........C..........", 11:"..i.......i......i..", 13:"####~~###~~###~~####", 14:"####~~###~~###~~####"}),
    nBench:pc(16, {9:"........i.V.....", 10:"......####......", 11:".....######.....", 12:"....########...."}),
    nThorn:pc(16, {10:".....i...i......", 12:"...^^##^^##^^..."}),
    nPanes:pc(16, Object.assign(rowsOf(16, 1, 10, "..........#....."), {11:"....i.....P.....", 12:"..........%....V"})),
    nVine2:pc(16, {3:"...B............", 7:"..........V.....", 8:"........######..", 11:"...i.......e....", 12:"....V..........."}),
    // ---- the crypt
    xStart:pc(16, Object.assign(rowsOf(16, 8, 12, "################"), {6:"....i.......i..."}), true),
    xDown: pc(16, {8:"###\\............", 9:"###.\\...........", 10:"###..\\..........", 11:"###...\\...i.....", 12:"###....\\....X..."}, true),
    xBones:pc(16, {1:"Z...............", 11:"..i.......i.....", 12:"....X.......R..."}, true),
    xNiche:pc(18, {7:".........v........", 9:"...../#######.....", 10:"..../.............", 11:".../..............", 12:"../...........X...",
                   13:"########....######", 14:"########....######"}, true),
    xSpike:pc(16, {11:"..i..........i..", 12:".......^^.....X."}, true),
    xCoffin:pc(16, {11:"..i......u......", 12:"...#M....##..X.."}, true),
    // ---- the leads: the roofs, open to the storm
    rStart:pc(16, {11:"...i.........i.."}),
    rChim: pc(16, {0:"L...............", 10:"......i....i....", 11:".....##....##...", 12:"....###....###.."}),
    rGap:  pc(16, {0:"L...............", 11:"..........i.....", 12:"........##......", 13:"#####..###..####", 14:"#####..###..####"}),
    rRidge:pc(20, {0:"L...................", 6:"......C.......C.....", 7:".......k....i.......", 9:".../##########\\.....", 10:"../............\\....",
                   11:"./..............\\...", 12:"/................\\.."}),
    rGarg: pc(16, {0:"L...............", 10:"............J...", 11:"........G#######", 12:"........########"}),
    rWind: pc(16, {0:"L...............", 3:"....C.....B.....", 11:"..i.....$...i..."}),
    // ---- the observatory
    oStart:pc(16, {11:"...i.........i.."}, true, [7]),
    oStair:pc(16, {2:"..........B.....", 6:".............o..", 8:"......./########", 9:"....../.........", 10:"...../..........", 11:"..../.......i...", 12:".../............"}, true),
    oBalc: pc(16, {2:"....B...........", 6:"...i.......i....", 7:"......X.........", 8:"################", 11:"...i.......i....", 12:"..........A....."}, true),
    oDown: pc(16, {8:"####\\...........", 9:".....\\..........", 10:"......\\.........", 11:".......\\....i...", 12:"........\\......."}, true),
    oPlat: pc(18, {10:".........i........", 12:"...m..............", 13:"###............###", 14:"###............###"}, true),
    oImps: pc(16, {1:"Q...............", 11:"......e.........", 12:"..J.........J...", 13:"######..########", 14:"######..########"}, true)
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
    {n:"THE GARDENS", secs:[
      {n:"THE CONSERVATORY", kind:"glass", parts:["nStart", "nVine", "nPond", "nBench", "nThorn", "nPanes", "nVine2", "END"]},
      {n:"THE CRYPT", kind:"crypt", parts:["xStart", "xDown", "xBones", "xNiche", "xSpike", "xCoffin", "ARG"], boss:"warden"}]},
    {n:"THE ROOFS", secs:[
      {n:"THE LEADS", kind:"roof", parts:["rStart", "rChim", "rGap", "rRidge", "rGarg", "rWind", "rGap", "END"]},
      {n:"THE OBSERVATORY", kind:"observ", parts:["oStart", "oStair", "oBalc", "oDown", "oPlat", "oImps", "ARG"], boss:"orrery"}]},
    {n:"THE KEEP", secs:[
      {n:"THE GALLERY", kind:"gallery", parts:["kStart", "kHang", "kMine", "kBreak", "kUp", "kBalc", "hDown", "END"]},
      {n:"THE CHAPEL", kind:"chapel", parts:["lStart", "lWisp", "lSpike", "lGarg", "lBells", "lWisp", "ARG"], boss:"judge"}]}];
  const BOSSN={moth:"THE GIANT MOTH", hound:"OLD HOUND", clock:"THE GRANDFATHER CLOCK", warden:"THE CRYPT WARDEN", orrery:"THE ORRERY", judge:"JUDGE VAN HORNE"};

  // a part: its tiles, its stairs, its platforms, what is in it
  const CANDS="ikhoswu2bv$e", FOES="BCJKARVX";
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
        else if(ch==="Z" || ch==="Q" || ch==="Y" || ch==="L") zones.push({k:ch, x0:ox*TS, x1:(ox+w)*TS});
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
    chapel: {blk:"#5a5a6a", blkL:"#7a7a8a", blkD:"#383844", mort:"#26262e", top:"#4a3a6a", topL:"#6a5a8a", pil:"#16121e", water:"#1a2a3a", waterL:"#4a6a8a", cand:"cand"},
    glass:  {blk:"#5a6658", blkL:"#7a8a76", blkD:"#38443a", mort:"#26302a", top:"#3a6a32", topL:"#5a9a44", pil:"#16201a", water:"#1a3a3a", waterL:"#5a9a8a", cand:"lamp", grass:true},
    crypt:  {blk:"#5e564a", blkL:"#7e766a", blkD:"#3c362e", mort:"#28241e", top:"#4a443a", topL:"#6a6456", pil:"#1a1612", water:"#1a2a2a", waterL:"#4a7a6a", cand:"torch"},
    roof:   {blk:"#4a4e5c", blkL:"#6a6e7e", blkD:"#30333e", mort:"#22242c", top:"#5a6070", topL:"#8a90a0", pil:"#1a1c24", water:"#1a2a3a", waterL:"#4a6a8a", cand:"lamp"},
    observ: {blk:"#4e4a62", blkL:"#6e6a84", blkD:"#322e42", mort:"#22202e", top:"#7a5e2a", topL:"#a8822a", pil:"#16141e", water:"#1a2a3a", waterL:"#4a6a8a", cand:"cand"}};
  PAL.grounds.grass=true;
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
    // the shade in the open under a block and beside one, and tufts on a grassy top: in the air over the backdrop
    const sh=x.createLinearGradient(0, 0, 0, 7); sh.addColorStop(0, "rgba(0,0,0,0.42)"); sh.addColorStop(1, "rgba(0,0,0,0)");
    for(let r=1;r<NR;r++) for(let col=0;col<S.cols;col++){ const k=S.g[r*S.cols+col], up=S.g[(r-1)*S.cols+col]; if(k!==0 && k!==5) continue;
      if(up===1 || up===2){ x.save(); x.translate(col*TS, r*TS); x.fillStyle=sh; x.fillRect(0, 0, TS, 7); x.restore(); }
      x.fillStyle="rgba(0,0,0,0.18)"; if(col>0 && solid(S.g[r*S.cols+col-1])) x.fillRect(col*TS, r*TS, 3, TS); if(col<S.cols-1 && solid(S.g[r*S.cols+col+1])) x.fillRect(col*TS+TS-3, r*TS, 3, TS); }
    if(S.P.grass) for(let r=1;r<NR;r++) for(let col=0;col<S.cols;col++){ const k=S.g[r*S.cols+col], up=S.g[(r-1)*S.cols+col]; if(k!==1 || up!==0) continue;
      for(let q=0;q<5;q++){ const tx=col*TS+((col*7+q*5+r*3)%15), th=1+((col*3+q*7)%3); x.fillStyle=(q+col)%2 ? S.P.topL : S.P.top; x.fillRect(tx, r*TS-th, 1, th); } }
  }
  const BDC={};
  function gear(x, cx, cy, R, n, col, hole){
    x.fillStyle=col; x.beginPath();
    for(let k=0;k<n*2;k++){ const a0=k/(n*2)*Math.PI*2, a1=(k+1)/(n*2)*Math.PI*2, rr=k%2 ? R : R*0.84;
      x.lineTo(cx+Math.cos(a0)*rr, cy+Math.sin(a0)*rr); x.lineTo(cx+Math.cos(a1)*rr, cy+Math.sin(a1)*rr); }
    x.fill(); x.fillStyle=hole; x.beginPath(); x.arc(cx, cy, R*0.25, 0, 7); x.fill();
    for(let k=0;k<4;k++){ const a=k*Math.PI/2+0.4; x.beginPath(); x.arc(cx+Math.cos(a)*R*0.55, cy+Math.sin(a)*R*0.55, R*0.14, 0, 7); x.fill(); } }
  /* The backdrops: three layers a kind of place (far, middle, near), each seamless across the width, made the first time
     it is wanted. Whatever stands in them stands on something: a house on its hill is drawn with its foot sunk below the
     hill's line and the hill drawn over it, flat under the house; trees stand on the line of the ground they grow from;
     what stands in a room stands below the floor's top, which hides its foot. */
  function bdFor(kind){
    if(BDC[kind]) return BDC[kind];
    const H=NR*TS, [a, ax]=mk(W, H), [m, mx]=mk(W, H), [b, bx]=mk(W, H); let R=rng(kind.length*977+kind.charCodeAt(0)*13+kind.charCodeAt(1));
    const FLY=FL*TS+3;                                                         // (a little below the floor's top: a foot there is hidden)
    const sky=(c, st)=>{ const gr=c.createLinearGradient(0, 0, 0, H); st.forEach((s, k)=>gr.addColorStop(k/(st.length-1), s)); c.fillStyle=gr; c.fillRect(0, 0, W, H); };
    const stars=(c, n, ymax)=>{ for(let k=0;k<n;k++){ const sx=(R()*W)|0, sy=(R()*ymax)|0, br=R(); c.fillStyle=br<0.15 ? "#f0e8ff" : br<0.5 ? "#a8a0c8" : "#6a6488"; c.fillRect(sx, sy, 1, 1);
      if(br<0.05){ c.fillStyle="rgba(240,232,255,0.35)"; c.fillRect(sx-1, sy, 3, 1); c.fillRect(sx, sy-1, 1, 3); } } };
    const glow=(c, gx, gy, r, rgb, al)=>{ const g=c.createRadialGradient(gx, gy, 0, gx, gy, r); g.addColorStop(0, "rgba("+rgb+","+al+")"); g.addColorStop(1, "rgba("+rgb+",0)"); c.fillStyle=g; c.fillRect(gx-r, gy-r, r*2, r*2); };
    const moon=(c, x0, y0, r)=>{ glow(c, x0, y0, r*4.5, "230,220,190", 0.3); c.fillStyle="#e0d8b8"; c.beginPath(); c.arc(x0, y0, r, 0, 7); c.fill();
      c.fillStyle="rgba(150,140,110,0.45)"; for(const [dx, dy, rr] of [[-5, -4, 4], [6, 5, 3], [-2, 7, 2.5], [5, -6, 2]]){ c.beginPath(); c.arc(x0+dx*r/17, y0+dy*r/17, rr*r/17, 0, 7); c.fill(); } };
    // a line of ground that meets itself across the width: whole waves on a base line
    const prof=(base, amps)=>{ const ph=amps.map(()=>R()*6.283); return (x)=>base+amps.reduce((s, A, k)=>s+A*Math.sin(x/W*Math.PI*2*(k+1)+ph[k]), 0); };
    const fillProf=(c, f, col)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(-2, H); for(let i=-2;i<=W+2;i+=2) c.lineTo(i, f(i)); c.lineTo(W+2, H); c.fill(); };
    // drawn again a width over wherever it crosses an edge, each copy from the same draw of chances so the halves match
    const wrap=(x0, w, fn)=>{ const sd=(R()*4294967296)>>>0, keep=R, go=(xx)=>{ R=rng(sd); fn(xx); }; go(x0); if(x0-w<0) go(x0+W); if(x0+w>W) go(x0-W); R=keep; };
    const band=(c, y0, y1, rgb, al)=>{ const g=c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "rgba("+rgb+",0)"); g.addColorStop(0.5, "rgba("+rgb+","+al+")"); g.addColorStop(1, "rgba("+rgb+",0)"); c.fillStyle=g; c.fillRect(0, y0, W, y1-y0); };
    const pine=(c, x0, y0, h, col)=>{ c.fillStyle=col; c.fillRect(x0-1, y0-h*0.25, 2, h*0.25+4);
      for(let k=0;k<4;k++){ const top=y0-h+k*h*0.2, bot=y0-h*0.15-(3-k)*h*0.18, ww=h*(0.12+k*0.07); c.beginPath(); c.moveTo(x0, top); c.lineTo(x0+ww, bot); c.lineTo(x0-ww, bot); c.fill(); } };
    const oak=(c, x0, y0, h, col)=>{ c.fillStyle=col; c.fillRect(x0-1.5, y0-h*0.5, 3, h*0.5+4);
      for(let k=0;k<8;k++){ const an=k/8*Math.PI*2; c.beginPath(); c.arc(x0+Math.cos(an)*h*0.2, y0-h*0.66+Math.sin(an)*h*0.15, h*0.17*(0.75+R()*0.5), 0, 7); c.fill(); } };
    const bare=(c, x0, y0, len, col, w0)=>{ c.strokeStyle=col; c.lineCap="round";
      const br=(x1, y1, an, L, d)=>{ if(d>5 || L<3) return; const x2=x1+Math.sin(an)*L, y2=y1-Math.cos(an)*L; c.lineWidth=Math.max(1, w0-d*1.2); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
        br(x2, y2, an-0.45-R()*0.35, L*0.72, d+1); br(x2, y2, an+0.35+R()*0.35, L*0.68, d+1); if(R()<0.3) br(x2, y2, an+(R()-0.5)*0.3, L*0.6, d+2); };
      c.lineWidth=w0; c.beginPath(); c.moveTo(x0, y0+4); c.lineTo(x0, y0-len*0.5); c.stroke(); br(x0, y0-len*0.5, (R()-0.5)*0.3, len*0.5, 0); };
    const arch=(c, x0, y0, w, h, col)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(x0, y0+h); c.lineTo(x0, y0+w/2); c.arc(x0+w/2, y0+w/2, w/2, Math.PI, 0); c.lineTo(x0+w, y0+h); c.fill(); };
    const gothic=(c, x0, y0, w, h, col)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(x0, y0+h); c.lineTo(x0, y0+w*0.7); c.quadraticCurveTo(x0, y0+w*0.1, x0+w/2, y0); c.quadraticCurveTo(x0+w, y0+w*0.1, x0+w, y0+w*0.7); c.lineTo(x0+w, y0+h); c.fill(); };
    const courses=(c, y0, y1, base, hi, lo, ch, cw)=>{ c.fillStyle=base; c.fillRect(0, y0, W, y1-y0);
      for(let y=y0, r=0;y<y1;y+=ch, r++) for(let x=r%2 ? -cw/2 : 0;x<W;x+=cw){ c.fillStyle=R()<0.5 ? hi : lo; c.fillRect(x+1, y+1, cw-2, ch-2); } };
    // a house of the hill's: a long block, towers at each end, a steep roof and gables, chimneys, windows (some lit); its foot
    // at `base` and sunk a way below it, so whatever ground is drawn over it there is what it stands on
    const house=(c, cx, base, s, body, lit, dark)=>{ const P=(pts)=>{ c.beginPath(); pts.forEach(([px, py], k)=>k ? c.lineTo(cx+px*s, base-py*s) : c.moveTo(cx+px*s, base-py*s)); c.fill(); };
      const rc=(x0, y0, w, h)=>c.fillRect(cx+x0*s, base-y0*s, w*s, h*s);
      c.fillStyle=body; rc(-36, 30, 72, 40); P([[-39, 30], [-30, 44], [30, 44], [39, 30]]); P([[-10, 43], [0, 56], [10, 43]]);
      rc(-50, 54, 12, 64); P([[-52, 54], [-44, 72], [-36, 54]]); rc(38, 46, 11, 56); P([[36, 46], [43.5, 62], [51, 46]]);
      rc(-25, 52, 4, 10); rc(19, 52, 4, 10); rc(-1, 62, 2, 7);
      for(const [wx, wy] of [[-47, 44], [-47, 34], [-47, 22], [41, 36], [41, 24]]){ c.fillStyle=R()<0.55 ? lit : dark; rc(wx, wy, 3, 5); }
      for(let wx=-32;wx<=30;wx+=7) for(const wy of [24, 12]){ c.fillStyle=R()<0.4 ? lit : dark; rc(wx, wy, 3, 5); }
      c.fillStyle=lit; rc(-3, 8, 6, 8); c.fillStyle=body; rc(-0.5, 8, 1, 8);
      for(let wx=-32;wx<=30;wx+=7) for(const wy of [24, 12]) if(R()<0.25) glow(c, cx+(wx+1.5)*s, base-(wy-2.5)*s, 6*s, "230,170,80", 0.25); };

    if(kind==="grounds"){
      sky(ax, ["#0a0820", "#1e1638", "#4a2e52", "#7a4a4a"]); stars(ax, 90, 120); moon(ax, 270, 44, 15);
      for(let k=0;k<5;k++){ const cy=30+R()*60, cx0=R()*W, w=60+R()*70; wrap(cx0, w, (xx)=>{ ax.fillStyle="rgba(60,48,90,0.55)"; ax.beginPath(); ax.ellipse(xx, cy, w/2, 5+R()*4, 0, 0, 7); ax.fill();
        ax.fillStyle="rgba(200,180,170,0.10)"; ax.beginPath(); ax.ellipse(xx, cy-3, w/2-6, 2, 0, 0, 7); ax.fill(); }); }
      const far=prof(150, [6, 4, 2]); fillProf(ax, far, "#2e2440"); for(let k=0;k<46;k++){ const tx=R()*W; wrap(tx, 4, (xx)=>pine(ax, xx, far(tx)+1, 6+R()*5, "#262036")); }
      band(ax, 140, 175, "120,100,140", 0.22);
      // the house, flat under it: the hill comes up to its foot and no further
      const cx=104, py=128, f1=prof(150, [10, 5, 3]), hill=(x)=>{ const d=Math.abs(((x-cx)%W+W*1.5)%W-W/2), w=Math.min(1, Math.max(0, (d-58)/46)), u=w*w*(3-2*w); return py*(1-u)+f1(x)*u; };
      house(ax, cx, py, 1, "#140e1e", "#e0a848", "#2a2238"); glow(ax, cx, py-30, 70, "220,150,70", 0.08);
      fillProf(ax, hill, "#1c1628"); ax.fillStyle="#2a2234"; for(let i=0;i<W;i+=2) ax.fillRect(i, hill(i), 2, 1);
      // the lane up to the door, the trees along the hill
      ax.strokeStyle="#3a3044"; ax.lineWidth=2; ax.beginPath(); ax.moveTo(cx, py+1); ax.quadraticCurveTo(cx+30, py+16, cx+8, py+36); ax.quadraticCurveTo(cx-20, py+56, cx+20, H); ax.stroke();
      for(let k=0;k<24;k++){ const tx=R()*W; if(Math.abs(((tx-cx)%W+W*1.5)%W-W/2)<62) continue; wrap(tx, 10, (xx)=>(R()<0.5 ? pine : oak)(ax, xx, hill(tx)+1, 12+R()*10, "#120c1a")); }
      // the middle: a nearer slope, dark trees on it, the mist over its foot
      band(mx, 150, 196, "110,96,130", 0.35);
      const f2=prof(188, [7, 4, 2]); fillProf(mx, f2, "#100c16");
      for(let k=0;k<20;k++){ const tx=R()*W; wrap(tx, 16, (xx)=>(R()<0.4 ? oak : pine)(mx, xx, f2(tx)+2, 26+R()*24, "#0c0812")); }
      for(let k=0;k<5;k++){ const tx=R()*W; wrap(tx, 20, (xx)=>bare(mx, xx, f2(tx)+2, 34+R()*16, "#0c0812", 3)); }
      // the near: a dead tree or two, the graves, the iron fence; their feet behind the floor
      for(let k=0;k<3;k++){ const tx=30+k*110+R()*30; wrap(tx, 70, (xx)=>bare(bx, xx, FLY+6, 120+R()*30, "#0a0810", 5)); }
      for(let k=0;k<7;k++){ const gx=R()*W, gh=12+R()*10, gw=8+R()*5; wrap(gx, 10, (xx)=>{ bx.fillStyle="#1e1a24"; if(R()<0.4){ bx.fillRect(xx-1.5, FLY-gh-4, 3, gh+8); bx.fillRect(xx-5, FLY-gh+2, 10, 3); }
        else { bx.beginPath(); bx.moveTo(xx-gw/2, FLY+4); bx.lineTo(xx-gw/2, FLY-gh+gw/2); bx.arc(xx, FLY-gh+gw/2, gw/2, Math.PI, 0); bx.lineTo(xx+gw/2, FLY+4); bx.fill(); bx.fillStyle="#2c2834"; bx.fillRect(xx-gw/2+1, FLY-gh+gw/2, 1, gh-gw/2); } }); }
      bx.fillStyle="#14101a"; bx.fillRect(0, 186, W, 3); bx.fillRect(0, 200, W, 2);
      for(let i=2;i<W;i+=7){ bx.fillRect(i, 180, 2, 32); bx.beginPath(); bx.moveTo(i-1, 181); bx.lineTo(i+1, 175); bx.lineTo(i+3, 181); bx.fill(); } }

    else if(kind==="hall"){
      // the far wall: dressed stone, lit from the windows, three tall windows onto the night and the hills
      courses(ax, 0, H, "#2a1416", "#34191b", "#2e1618", 12, 26); band(ax, 0, 60, "10,4,6", 0.6);
      for(const wx of [26, 138, 250]){ gothic(ax, wx-6, 18, 60, 150, "#1e0c0e");
        ax.save(); gothic(ax, wx, 24, 48, 138, "#000"); ax.globalCompositeOperation="source-atop";
        const g=ax.createLinearGradient(0, 24, 0, 162); g.addColorStop(0, "#141a36"); g.addColorStop(1, "#3a3050"); ax.fillStyle=g; ax.fillRect(wx, 24, 48, 140);
        for(let k=0;k<14;k++){ ax.fillStyle="#b8b0d0"; ax.fillRect(wx+R()*48, 26+R()*60, 1, 1); }
        ax.fillStyle="#1a1428"; ax.beginPath(); ax.moveTo(wx, 162); for(let i=0;i<=48;i+=4) ax.lineTo(wx+i, 132+Math.sin((wx+i)*0.05)*8); ax.lineTo(wx+48, 162); ax.fill();
        ax.restore(); ax.fillStyle="#1e0c0e"; ax.fillRect(wx+23, 24, 2, 140); for(let y=60;y<160;y+=34) ax.fillRect(wx, y, 48, 2);
        ax.fillStyle="#4a2a26"; ax.fillRect(wx-8, 166, 64, 6);
        ax.fillStyle="rgba(150,160,220,0.10)"; ax.beginPath(); ax.moveTo(wx+4, 70); ax.lineTo(wx+44, 70); ax.lineTo(wx+86, H); ax.lineTo(wx+34, H); ax.fill(); }
      ax.fillStyle="#24100e"; ax.fillRect(0, 176, W, H-176); ax.fillStyle="#3a1e18"; ax.fillRect(0, 176, W, 3); for(let x=6;x<W;x+=28){ ax.fillStyle="#2c1612"; ax.fillRect(x, 184, 22, 22); ax.fillStyle="#1c0a08"; ax.fillRect(x+2, 186, 18, 18); }
      // the middle: a colonnade, arch on arch, banners hung between
      for(const px of [0, 112, 224]){ wrap(px, 12, (xx)=>{ mx.fillStyle="#3a2420"; mx.fillRect(xx-10, 34, 20, H); mx.fillStyle="#4a3028"; mx.fillRect(xx-8, 34, 4, H); mx.fillStyle="#26140e"; mx.fillRect(xx+5, 34, 5, H);
        mx.fillStyle="#4e3228"; mx.fillRect(xx-13, 30, 26, 8); mx.fillRect(xx-13, FLY-8, 26, 12); }); }
      mx.fillStyle="#3a2420"; for(let px=0;px<W;px+=112){ mx.beginPath(); mx.moveTo(px+10, 34); mx.quadraticCurveTo(px+56, -6, px+102, 34); mx.lineTo(px+102, 24); mx.quadraticCurveTo(px+56, -18, px+10, 24); mx.fill(); }
      mx.fillStyle="#2a1814"; mx.fillRect(0, 0, W, 8);
      for(const bxp of [56, 168, 280]){ mx.fillStyle="#6a1418"; mx.beginPath(); mx.moveTo(bxp-12, 40); mx.lineTo(bxp+12, 40); mx.lineTo(bxp+12, 104); mx.lineTo(bxp, 96); mx.lineTo(bxp-12, 104); mx.fill();
        mx.fillStyle="#8a2228"; mx.fillRect(bxp-12, 40, 3, 60); mx.fillStyle="#c8a040"; mx.fillRect(bxp-14, 38, 28, 3); mx.beginPath(); mx.arc(bxp, 64, 6, 0, 7); mx.fill(); mx.fillStyle="#6a1418"; mx.beginPath(); mx.arc(bxp, 64, 3, 0, 7); mx.fill(); }
      // the near: the great pillars and their drapes, a chandelier from the dark
      for(const px0 of [104, 216, 328]) wrap(px0, 32, (px)=>{ bx.fillStyle="#1e0c10"; bx.fillRect(px-9, 0, 18, H); bx.fillStyle="#2a1418"; bx.fillRect(px-11, 20, 22, 6); bx.fillRect(px-11, 200, 22, 8);
        bx.fillStyle="#4a0e14"; bx.beginPath(); bx.moveTo(px+9, 10); bx.quadraticCurveTo(px+30, 80, px+14, 180); bx.lineTo(px+9, 180); bx.fill();
        bx.beginPath(); bx.moveTo(px-9, 10); bx.quadraticCurveTo(px-30, 80, px-14, 180); bx.lineTo(px-9, 180); bx.fill(); });
      bx.fillStyle="#1a1210"; bx.fillRect(159, 0, 2, 34); bx.fillRect(140, 34, 40, 3); bx.fillRect(146, 37, 28, 2);
      for(const cxp of [142, 152, 168, 178]){ bx.fillStyle="#d8c8a0"; bx.fillRect(cxp, 28, 2, 6); glow(bx, cxp+1, 26, 12, "255,190,90", 0.35); bx.fillStyle="#ffd070"; bx.fillRect(cxp, 25, 2, 3); } }

    else if(kind==="cellar"){
      courses(ax, 0, H, "#1c0e08", "#2c180e", "#22120a", 8, 16);
      for(const wx of [10, 122, 234]){ arch(ax, wx, 60, 92, 180, "#120804"); const g=ax.createLinearGradient(0, 90, 0, H); g.addColorStop(0, "rgba(0,0,0,0.9)"); g.addColorStop(1, "rgba(0,0,0,0.5)");
        ax.fillStyle=g; arch(ax, wx+10, 74, 72, 166, "#0a0402"); ax.fillStyle="rgba(60,30,14,0.5)"; for(let y=96;y<H;y+=18) ax.fillRect(wx+14+(y-96)*0.05, y, 64-(y-96)*0.1, 1); glow(ax, wx+46, 150, 22, "200,110,40", 0.12); }
      band(ax, 0, 40, "0,0,0", 0.7);
      // the middle: racks of casks, bottles in their bins, a crate or two, all on the floor
      for(let k=0;k<6;k++){ const bxp=8+k*56; mx.fillStyle="#1a100a"; mx.fillRect(bxp+2, 154, 40, 56); for(let j=0;j<2;j++){ const cy=196-j*26;
        mx.fillStyle="#4a2c18"; mx.beginPath(); mx.ellipse(bxp+22, cy, 20, 12, 0, 0, 7); mx.fill(); mx.fillStyle="#5a3820"; mx.beginPath(); mx.ellipse(bxp+22, cy-3, 16, 6, 0, 0, 7); mx.fill();
        mx.fillStyle="#2a1a0e"; mx.beginPath(); mx.ellipse(bxp+22, cy, 7, 10, 0, 0, 7); mx.fill(); mx.fillStyle="#1a120a"; mx.fillRect(bxp+8, cy-11, 2, 22); mx.fillRect(bxp+34, cy-11, 2, 22); } }
      for(const rx of [28, 196]){ mx.fillStyle="#24140a"; mx.fillRect(rx, 96, 44, 50); for(let y=100;y<142;y+=8) for(let x=rx+3;x<rx+42;x+=6){ mx.fillStyle=R()<0.7 ? "#1a3a24" : "#3a1420"; mx.beginPath(); mx.arc(x+2, y+3, 2, 0, 7); mx.fill(); } }
      // the near: chains and hooks down out of the dark, the cobwebs in the vault's corners, a pipe along the top
      bx.fillStyle="#2a1e16"; bx.fillRect(0, 6, W, 5); bx.fillStyle="#3a2a1e"; bx.fillRect(0, 6, W, 1); for(let x=20;x<W;x+=60){ bx.fillStyle="#1e140c"; bx.fillRect(x, 4, 4, 9); }
      for(const cxp of [60, 190, 300]){ const L=40+R()*60; for(let y=11;y<L;y+=4){ bx.fillStyle=(y/4)%2 ? "#3a3430" : "#2a2420"; bx.fillRect(cxp-1, y, 3, 3); } bx.strokeStyle="#3a3430"; bx.lineWidth=2; bx.beginPath(); bx.arc(cxp+3, L+4, 4, Math.PI, Math.PI*2.6); bx.stroke(); }
      bx.strokeStyle="rgba(200,190,170,0.18)"; bx.lineWidth=1; for(const cx0 of [0, W]){ for(let k=0;k<6;k++){ bx.beginPath(); bx.moveTo(cx0, 12); bx.lineTo(cx0+(cx0 ? -1 : 1)*(40-k*4), 12+k*8); bx.stroke(); }
        for(let k=1;k<5;k++){ bx.beginPath(); bx.arc(cx0, 12, k*9, cx0 ? Math.PI/2 : 0, cx0 ? Math.PI : Math.PI/2); bx.stroke(); } } }

    else if(kind==="cistern"){
      sky(ax, ["#04090a", "#0a1a1c", "#0c2224"]);
      for(let k=-1;k<=6;k++){ const vx=k*W/6+28; ax.strokeStyle="#12282a"; ax.lineWidth=6; ax.beginPath(); ax.moveTo(vx-56, 0); ax.quadraticCurveTo(vx, 70, vx+56, 0); ax.stroke(); }
      for(const wx of [0, 112, 224]){ ax.fillStyle="#0e2426"; ax.fillRect(wx, 30, 14, 180); arch(ax, wx+14, 50, 98, 160, "#061010"); for(let y=70;y<206;y+=12){ ax.fillStyle="rgba(30,60,60,0.25)"; ax.fillRect(wx+20, y, 86, 1); } }
      ax.fillStyle="#0a1c1e"; ax.fillRect(0, 198, W, H-198); for(let y=200;y<H;y+=3){ ax.fillStyle="rgba(80,140,140,"+(0.05+0.05*((y/3)%2))+")"; ax.fillRect(0, y, W, 1); }
      // the middle: thick pillars standing in the water, their reflections under them
      for(const px of [40, 152, 264]){ wrap(px, 16, (xx)=>{ mx.fillStyle="#183032"; mx.fillRect(xx-13, 0, 26, 204); mx.fillStyle="#22403e"; mx.fillRect(xx-11, 0, 5, 204); mx.fillStyle="#0e1e20"; mx.fillRect(xx+8, 0, 5, 204);
        mx.fillStyle="#1e3a38"; mx.fillRect(xx-15, 60, 30, 6); mx.fillStyle="#2e5a4a"; for(let y=150;y<204;y+=3) mx.fillRect(xx-13+R()*4, y, 2+R()*5, 2);
        for(let y=206;y<H;y+=2){ mx.fillStyle="rgba(24,48,50,"+(0.6-(y-206)*0.016)+")"; mx.fillRect(xx-13+Math.sin(y*0.8)*2, y, 26, 1); } }); }
      mx.fillStyle="rgba(90,160,150,0.35)"; for(let k=0;k<30;k++) mx.fillRect(R()*W, 206+R()*30, 4+R()*8, 1);
      // the near: roots and chains down out of the vault
      for(let k=0;k<5;k++){ const px=30+k*66; bx.strokeStyle="#0a1416"; bx.lineWidth=3; bx.beginPath(); bx.moveTo(px, 0); bx.bezierCurveTo(px+8, 30, px-6, 50, px+4, 50+R()*50); bx.stroke(); bx.lineWidth=1; bx.beginPath(); bx.moveTo(px+2, 20); bx.lineTo(px+12, 44); bx.stroke(); }
      bx.fillStyle="#0c1a1c"; bx.fillRect(0, 22, W, 5); for(let k=0;k<W;k+=40) bx.fillRect(k, 22, 4, 12); }

    else if(kind==="tower"){
      sky(ax, ["#1a1228", "#2e1e30", "#4a2a2a"]); courses(ax, 150, H, "#20160e", "#2a1e14", "#241a10", 10, 22);
      // the great dial from behind: glass lit by the moon, its numerals backward, the hands' arbor
      const dx=168, dy=96; glow(ax, dx, dy, 110, "220,200,150", 0.18); ax.fillStyle="#2a2016"; ax.beginPath(); ax.arc(dx, dy, 74, 0, 7); ax.fill();
      ax.fillStyle="#c8b88a"; ax.beginPath(); ax.arc(dx, dy, 68, 0, 7); ax.fill(); ax.fillStyle="rgba(250,240,200,0.5)"; ax.beginPath(); ax.arc(dx-14, dy-14, 40, 0, 7); ax.fill();
      ax.strokeStyle="#2a2016"; ax.lineWidth=3; for(let k=0;k<12;k++){ const an=k/12*Math.PI*2; ax.beginPath(); ax.moveTo(dx+Math.cos(an)*20, dy+Math.sin(an)*20); ax.lineTo(dx+Math.cos(an)*68, dy+Math.sin(an)*68); ax.stroke(); }
      ax.beginPath(); ax.arc(dx, dy, 44, 0, 7); ax.stroke(); ax.fillStyle="#2a2016"; for(let k=0;k<12;k++){ const an=k/12*Math.PI*2; ax.fillRect(dx-Math.cos(an)*56-3, dy+Math.sin(an)*56-4, 6, 8); }
      ax.beginPath(); ax.arc(dx, dy, 8, 0, 7); ax.fill(); ax.fillRect(dx-2, dy-50, 4, 50); ax.fillRect(dx, dy-2, 36, 4);
      ax.fillStyle="#140e0a"; ax.fillRect(0, 168, W, 4);
      // the middle: the trains of wheels, their shafts, the weights on their chains
      gear(mx, 60, 96, 52, 14, "#1a120c", "#2a1c14"); gear(mx, 150, 176, 42, 11, "#1e140e", "#2c2016"); gear(mx, 288, 70, 36, 10, "#1a120c", "#2a1c14"); gear(mx, 224, 150, 22, 8, "#22180e", "#30221a");
      mx.fillStyle="#120c08"; mx.fillRect(0, 94, W, 4); mx.fillRect(148, 0, 4, 176);
      for(const wx of [100, 250]){ mx.fillStyle="#2a2420"; for(let y=0;y<120;y+=4) mx.fillRect(wx, y, 2, 3); mx.fillStyle="#3a3028"; mx.fillRect(wx-6, 120, 14, 30); mx.fillStyle="#4a3e32"; mx.fillRect(wx-6, 120, 3, 30); }
      // the near: the timbers of the tower, a rope, two small wheels on the beam
      bx.strokeStyle="#1a120c"; bx.lineWidth=7; bx.beginPath(); bx.moveTo(-10, 124); bx.lineTo(W*0.5, 24); bx.lineTo(W+10, 124); bx.moveTo(W*0.38, 0); bx.lineTo(W*0.38, H); bx.stroke(); bx.lineWidth=5; bx.beginPath(); bx.moveTo(0, 12); bx.lineTo(W, 12); bx.stroke();
      gear(bx, 140, 70, 18, 8, "#2a2018", "#3a2a1e"); gear(bx, 300, 160, 14, 7, "#2a2018", "#3a2a1e");
      bx.strokeStyle="#3a3024"; bx.lineWidth=2; for(const cx0 of [40, 250]){ bx.beginPath(); bx.moveTo(cx0, 0); bx.lineTo(cx0, 150); bx.stroke(); } }

    else if(kind==="belfry"){
      sky(ax, ["#060a1a", "#121a36", "#2a2a4a", "#3a3048"]); stars(ax, 80, 120); moon(ax, 60, 50, 13);
      for(let k=0;k<6;k++){ const cy=30+R()*70, cx0=R()*W, w=70+R()*60; wrap(cx0, w, (xx)=>{ ax.fillStyle="rgba(34,36,62,0.8)"; ax.beginPath(); ax.ellipse(xx, cy, w/2, 7+R()*5, 0, 0, 7); ax.fill(); ax.fillStyle="rgba(170,170,200,0.10)"; ax.beginPath(); ax.ellipse(xx, cy-4, w/2-8, 2, 0, 0, 7); ax.fill(); }); }
      // far below: the valley, the village in it, its church
      const v1=prof(196, [6, 3]); fillProf(ax, v1, "#1a1a2c"); band(ax, 180, 214, "90,90,130", 0.3); const v2=prof(212, [4, 3]); fillProf(ax, v2, "#121220");
      for(let k=0;k<7;k++){ const vx=40+k*40+R()*20; wrap(vx, 8, (xx)=>{ ax.fillStyle="#0e0e1a"; ax.fillRect(xx-4, v2(vx)-6, 8, 8); ax.beginPath(); ax.moveTo(xx-5, v2(vx)-6); ax.lineTo(xx, v2(vx)-10); ax.lineTo(xx+5, v2(vx)-6); ax.fill(); ax.fillStyle="#e0a040"; ax.fillRect(xx-2, v2(vx)-3, 1, 1); }); }
      ax.fillStyle="#0e0e1a"; ax.fillRect(206, v2(206)-14, 6, 16); ax.beginPath(); ax.moveTo(205, v2(206)-14); ax.lineTo(209, v2(206)-28); ax.lineTo(213, v2(206)-14); ax.fill();
      // the middle: the bells in their frame, the stone arches of the belfry under them
      mx.fillStyle="#16141e"; mx.fillRect(0, 14, W, 6);
      for(const [cxp, s] of [[70, 1], [180, 0.8], [282, 0.9]]){ mx.fillStyle="#16141e"; mx.fillRect(cxp-2, 20, 4, 34*s);
        mx.fillStyle="#3a3220"; mx.beginPath(); mx.moveTo(cxp-10*s, 52*s+4); mx.quadraticCurveTo(cxp-14*s, 80*s, cxp-30*s, 98*s); mx.lineTo(cxp+30*s, 98*s); mx.quadraticCurveTo(cxp+14*s, 80*s, cxp+10*s, 52*s+4); mx.fill();
        mx.fillStyle="#5a4a2a"; mx.fillRect(cxp-10*s, 56*s, 4*s, 36*s); mx.fillStyle="#2a2418"; mx.fillRect(cxp-30*s, 94*s, 60*s, 4*s); }
      for(let x=0;x<W;x+=56){ mx.fillStyle="#1e1c26"; mx.fillRect(x, 150, 10, H); arch(mx, x+10, 150, 46, 10, "#1e1c26"); } mx.fillStyle="#26242e"; mx.fillRect(0, 176, W, 40);
      for(let x=0;x<W;x+=8){ mx.fillStyle="#1e1c26"; mx.fillRect(x+2, 160, 4, 16); }
      // the near: the trusses of the roof over it
      bx.fillStyle="#14121a"; bx.fillRect(0, 6, W, 8); for(let k=0;k<W;k+=84){ bx.beginPath(); bx.moveTo(k, 14); bx.lineTo(k+42, 58); bx.lineTo(k+84, 14); bx.lineTo(k+76, 14); bx.lineTo(k+42, 48); bx.lineTo(k+8, 14); bx.fill(); } }

    else if(kind==="gallery"){
      // the far wall: damask paper, the portraits in their gilt, a sconce between, the panelling under
      ax.fillStyle="#1e1828"; ax.fillRect(0, 0, W, H); for(let y=0;y<150;y+=14) for(let x=(y/14)%2 ? 7 : 0;x<W;x+=14){ ax.fillStyle="#262034"; ax.beginPath(); ax.moveTo(x, y+2); ax.lineTo(x+4, y+7); ax.lineTo(x, y+12); ax.lineTo(x-4, y+7); ax.fill(); }
      ax.fillStyle="#2a2034"; ax.fillRect(0, 150, W, 90); ax.fillStyle="#3a2e46"; ax.fillRect(0, 150, W, 3); ax.fillRect(0, 160, W, 2);
      for(let x=4;x<W;x+=42){ ax.fillStyle="#241a2e"; ax.fillRect(x, 168, 36, 36); ax.fillStyle="#30243c"; ax.fillRect(x, 168, 36, 1); }
      for(const [fx, fy, fw, fh] of [[20, 36, 52, 70], [126, 26, 74, 90], [256, 42, 52, 62]]){ glow(ax, fx+fw/2, fy-6, 40, "240,200,120", 0.08);
        ax.fillStyle="#8a6a2a"; ax.fillRect(fx-5, fy-5, fw+10, fh+10); ax.fillStyle="#c8a040"; ax.fillRect(fx-5, fy-5, fw+10, 1); ax.fillStyle="#5a4218"; ax.fillRect(fx-2, fy-2, fw+4, fh+4);
        const g=ax.createLinearGradient(fx, fy, fx+fw, fy+fh); g.addColorStop(0, "#3a2a22"); g.addColorStop(1, "#140e0c"); ax.fillStyle=g; ax.fillRect(fx, fy, fw, fh);
        ax.fillStyle="#5a4434"; ax.beginPath(); ax.ellipse(fx+fw/2, fy+fh*0.36, fw*0.17, fh*0.16, 0, 0, 7); ax.fill(); ax.fillStyle="#1a1414"; ax.fillRect(fx+fw*0.22, fy+fh*0.56, fw*0.56, fh*0.44);
        ax.fillStyle="#d8d0c0"; ax.fillRect(fx+fw*0.45, fy+fh*0.56, fw*0.1, fh*0.08); ax.fillStyle="#8a7a6a"; ax.fillRect(fx+fw/2-4, fy+fh*0.34, 2, 1); ax.fillRect(fx+fw/2+2, fy+fh*0.34, 2, 1); }
      for(const sx of [100, 230]){ ax.fillStyle="#8a6a2a"; ax.fillRect(sx-1, 64, 3, 14); ax.fillRect(sx-5, 62, 11, 3); glow(ax, sx, 58, 22, "255,190,90", 0.25); ax.fillStyle="#ffd070"; ax.fillRect(sx-4, 56, 2, 4); ax.fillRect(sx+3, 56, 2, 4); }
      // the middle: busts on their pedestals and a suit of armour, standing on the floor
      for(const px of [60, 300]){ mx.fillStyle="#3a3646"; mx.fillRect(px-8, 160, 16, 56); mx.fillStyle="#4a4656"; mx.fillRect(px-10, 158, 20, 4); mx.fillRect(px-8, 160, 3, 56);
        mx.fillStyle="#6a6676"; mx.beginPath(); mx.arc(px, 144, 8, 0, 7); mx.fill(); mx.fillRect(px-9, 150, 18, 8); mx.fillStyle="#7e7a8a"; mx.fillRect(px-5, 140, 3, 6); }
      { const px=180; mx.fillStyle="#4a4a56"; mx.fillRect(px-6, 140, 12, 22); mx.fillRect(px-9, 142, 18, 6); mx.fillRect(px-5, 162, 4, 52); mx.fillRect(px+1, 162, 4, 52); mx.beginPath(); mx.arc(px, 134, 6, 0, 7); mx.fill();
        mx.fillStyle="#6a6a78"; mx.fillRect(px-3, 132, 6, 2); mx.fillStyle="#2a2a32"; mx.fillRect(px+12, 116, 2, 100); mx.fillStyle="#8a8a96"; mx.beginPath(); mx.moveTo(px+13, 104); mx.lineTo(px+18, 118); mx.lineTo(px+8, 118); mx.fill(); }
      // the near: drapes hung over the bays
      for(const px of [100, 230]){ bx.fillStyle="#2a1438"; bx.beginPath(); bx.moveTo(px-14, 0); bx.quadraticCurveTo(px-4, 90, px-16, 200); bx.lineTo(px+16, 200); bx.quadraticCurveTo(px+4, 90, px+14, 0); bx.fill();
        bx.fillStyle="#3a1e4a"; bx.fillRect(px-8, 0, 3, 190); bx.fillStyle="#1a0e24"; bx.fillRect(px-1, 0, 2, 200); bx.fillStyle="#c8a040"; bx.fillRect(px-16, 110, 32, 3); }
      bx.fillStyle="#1a1222"; bx.fillRect(0, 0, W, 8); bx.fillStyle="#3a2e46"; bx.fillRect(0, 8, W, 2); }

    else if(kind==="chapel"){
      courses(ax, 0, H, "#141022", "#1a1628", "#161224", 12, 24);
      const PANE=["#8a1e2e", "#1e4288", "#b88e2e", "#2e7a42", "#6a2e7a", "#c8602a"];
      for(const wx of [36, 144, 252]){ gothic(ax, wx-6, 20, 56, 146, "#0a0810"); glow(ax, wx+22, 90, 60, "200,150,200", 0.10);
        ax.save(); gothic(ax, wx, 26, 44, 136, "#000"); ax.globalCompositeOperation="source-atop";
        for(let y=26;y<164;y+=8) for(let x=wx;x<wx+44;x+=8){ ax.fillStyle=PANE[((x*7+y*3+((x+y)>>4))/8|0)%6]; ax.fillRect(x+1, y+1, 7, 7); }
        ax.fillStyle="rgba(255,240,200,0.18)"; ax.beginPath(); ax.arc(wx+22, 50, 12, 0, 7); ax.fill(); ax.restore();
        ax.fillStyle="#0a0810"; ax.fillRect(wx+21, 26, 2, 138); ax.fillRect(wx, 92, 44, 2); ax.beginPath(); ax.arc(wx+22, 50, 12, 0, 7); ax.lineWidth=2; ax.strokeStyle="#0a0810"; ax.stroke();
        ax.fillStyle="rgba(220,170,140,0.07)"; ax.beginPath(); ax.moveTo(wx, 90); ax.lineTo(wx+44, 90); ax.lineTo(wx+70, H); ax.lineTo(wx-26, H); ax.fill(); }
      // the middle: the pews in their rows, candle stands between, the rail
      for(let k=0;k<W;k+=48){ mx.fillStyle="#1e140e"; mx.fillRect(k+4, 178, 36, 4); mx.fillRect(k+6, 182, 3, 30); mx.fillRect(k+35, 182, 3, 30); mx.fillStyle="#2a1c14"; mx.fillRect(k+4, 164, 36, 14); mx.fillStyle="#3a281c"; mx.fillRect(k+4, 164, 36, 2); }
      for(const cxp of [26, 170, 314]){ mx.fillStyle="#6a5420"; mx.fillRect(cxp-1, 140, 3, 76); mx.fillRect(cxp-8, 138, 17, 3); mx.fillRect(cxp-5, 212, 11, 3);
        for(const dx of [-7, 0, 7]){ mx.fillStyle="#d8ccb0"; mx.fillRect(cxp+dx, 130, 2, 8); glow(mx, cxp+dx+1, 128, 10, "255,190,90", 0.35); mx.fillStyle="#ffd070"; mx.fillRect(cxp+dx, 127, 2, 3); } }
      // the near: the pillars of the nave
      for(const px of [112, 224]){ bx.fillStyle="#100c18"; bx.fillRect(px-9, 0, 18, H); bx.fillStyle="#1a1424"; bx.fillRect(px-7, 0, 3, H); bx.fillRect(px-12, 0, 24, 10); bx.fillRect(px-12, 196, 24, 12); } }

    else if(kind==="glass"){
      // the far: the night through the glasshouse roof, its iron ribs, the dark trees outside
      sky(ax, ["#06101a", "#0e2028", "#16302c", "#1e3a2c"]); stars(ax, 70, 110); moon(ax, 230, 40, 12);
      const tr=prof(170, [8, 5, 3]); fillProf(ax, tr, "#0c1a14"); for(let k=0;k<30;k++){ const tx=R()*W; wrap(tx, 10, (xx)=>(R()<0.5 ? oak : pine)(ax, xx, tr(tx)+2, 20+R()*16, "#081410")); }
      ax.fillStyle="rgba(120,180,160,0.08)"; ax.fillRect(0, 0, W, H);
      for(let x=0;x<W;x+=56){ ax.strokeStyle="#1a2420"; ax.lineWidth=3; ax.beginPath(); ax.moveTo(x, H); ax.lineTo(x, 70); ax.quadraticCurveTo(x+28, -10, x+56, 70); ax.stroke(); ax.lineWidth=1;
        for(let y=80;y<H;y+=24){ ax.beginPath(); ax.moveTo(x, y); ax.lineTo(x+56, y); ax.stroke(); } ax.beginPath(); ax.moveTo(x+28, 30); ax.lineTo(x+28, H); ax.stroke(); }
      // the middle: palms, the great ferns, the plants on their stands, the hanging baskets; all on the floor or hung from the iron
      const palm=(c, x0, y0, h)=>{ for(let y=y0;y>y0-h;y-=4){ c.fillStyle=((y0-y)/4)%2 ? "#2a2416" : "#3a3220"; c.fillRect(x0-2+Math.sin((y0-y)*0.03)*3, y-4, 5, 4); }
        const tx=x0+Math.sin(h*0.03)*3, ty=y0-h; c.strokeStyle="#1e3a22"; c.lineWidth=3; for(let k=0;k<7;k++){ const an=-Math.PI*0.95+k*Math.PI*0.32; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx+Math.cos(an)*22, ty+Math.sin(an)*22-6, tx+Math.cos(an)*38, ty+Math.sin(an)*20+12); c.stroke(); }
        c.strokeStyle="#2a4e2c"; c.lineWidth=1; for(let k=0;k<7;k++){ const an=-Math.PI*0.95+k*Math.PI*0.32; c.beginPath(); c.moveTo(tx, ty-1); c.quadraticCurveTo(tx+Math.cos(an)*22, ty+Math.sin(an)*22-7, tx+Math.cos(an)*36, ty+Math.sin(an)*20+10); c.stroke(); } };
      const fern=(c, x0, y0, s)=>{ c.strokeStyle="#1e3a24"; c.lineWidth=2; for(let k=0;k<9;k++){ const an=-Math.PI+0.2+k*(Math.PI-0.4)/8; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0+Math.cos(an)*14*s, y0+Math.sin(an)*20*s, x0+Math.cos(an)*26*s, y0+Math.sin(an)*10*s+4); c.stroke(); } };
      palm(mx, 50, FLY+4, 120); palm(mx, 250, FLY+4, 96);
      for(const [px, s] of [[120, 1.2], [190, 0.9], [320, 1.1]]){ mx.fillStyle="#5a3a2a"; mx.beginPath(); mx.moveTo(px-12, FLY-14); mx.lineTo(px+12, FLY-14); mx.lineTo(px+9, FLY+4); mx.lineTo(px-9, FLY+4); mx.fill(); mx.fillStyle="#6a4a34"; mx.fillRect(px-13, FLY-16, 26, 3); fern(mx, px, FLY-16, s); }
      for(const hx of [96, 214, 300]){ mx.strokeStyle="#2a2a22"; mx.lineWidth=1; mx.beginPath(); mx.moveTo(hx, 0); mx.lineTo(hx, 50); mx.stroke(); mx.fillStyle="#3a2a1e"; mx.beginPath(); mx.arc(hx, 54, 8, 0, Math.PI); mx.fill();
        mx.strokeStyle="#2a5a30"; for(let k=0;k<5;k++){ mx.beginPath(); mx.moveTo(hx-6+k*3, 56); mx.quadraticCurveTo(hx-8+k*4, 76, hx-4+k*2, 80+R()*16); mx.stroke(); } }
      // the near: iron columns, a vine wound up each, leaves along the top
      for(const px of [0, 168]){ wrap(px, 8, (xx)=>{ bx.fillStyle="#141c18"; bx.fillRect(xx-4, 0, 8, H); bx.fillStyle="#22302a"; bx.fillRect(xx-3, 0, 2, H);
        bx.strokeStyle="#1e4a26"; bx.lineWidth=2; bx.beginPath(); for(let y=0;y<H;y+=2) bx.lineTo(xx+Math.sin(y*0.12)*7, y); bx.stroke();
        for(let y=8;y<H;y+=14){ bx.fillStyle="#2a5a2e"; bx.beginPath(); bx.ellipse(xx+Math.sin(y*0.12)*7+4, y, 4, 2, 0.6, 0, 7); bx.fill(); } }); }
      for(let x=0;x<W;x+=6){ bx.fillStyle=R()<0.5 ? "#1e4024" : "#2a5a2e"; bx.beginPath(); bx.ellipse(x, 4+R()*6, 5, 3, R(), 0, 7); bx.fill(); } }

    else if(kind==="crypt"){
      // the far: the ossuary, niche over niche, a skull in each; the vault's ribs over it
      courses(ax, 0, H, "#16120e", "#1e1812", "#1a1510", 10, 20);
      for(let y=40;y<170;y+=26) for(let x=(y/26)%2 ? 14 : 0;x<W;x+=28){ arch(ax, x+3, y, 20, 20, "#0a0806"); ax.fillStyle="#6a6250"; ax.beginPath(); ax.arc(x+13, y+12, 5, 0, 7); ax.fill(); ax.fillRect(x+10, y+15, 7, 3);
        ax.fillStyle="#0a0806"; ax.fillRect(x+10, y+11, 2, 2); ax.fillRect(x+14, y+11, 2, 2); }
      for(let x=0;x<W;x+=84){ ax.strokeStyle="#0e0c0a"; ax.lineWidth=5; ax.beginPath(); ax.moveTo(x, 40); ax.quadraticCurveTo(x+42, -10, x+84, 40); ax.stroke(); }
      band(ax, 0, 46, "0,0,0", 0.7); band(ax, 150, H, "0,0,0", 0.5);
      // the middle: tombs with their effigies, on plinths on the floor; a lamp on its stand
      for(const tx of [20, 140, 252]){ mx.fillStyle="#2a261e"; mx.fillRect(tx, 178, 64, 38); mx.fillStyle="#3a3428"; mx.fillRect(tx-3, 174, 70, 6); mx.fillStyle="#22201a"; for(let k=0;k<3;k++) mx.fillRect(tx+6+k*20, 186, 12, 22);
        mx.fillStyle="#4a4434"; mx.beginPath(); mx.ellipse(tx+32, 170, 28, 5, 0, 0, 7); mx.fill(); mx.beginPath(); mx.arc(tx+8, 166, 5, 0, 7); mx.fill(); mx.fillStyle="#3a3428"; mx.fillRect(tx+26, 162, 6, 6); }
      for(const lx of [110, 230]){ mx.fillStyle="#2a2418"; mx.fillRect(lx-1, 150, 3, 66); mx.fillRect(lx-6, 212, 13, 3); mx.fillStyle="#4a3a20"; mx.fillRect(lx-4, 142, 9, 8); glow(mx, lx+0.5, 144, 18, "230,150,60", 0.3); mx.fillStyle="#ffb040"; mx.fillRect(lx-1, 143, 3, 4); }
      // the near: low ribs of the vault, roots through them, cobwebs
      for(let x=0;x<W;x+=112){ bx.fillStyle="#0c0a08"; bx.beginPath(); bx.moveTo(x, 0); bx.lineTo(x, 30); bx.quadraticCurveTo(x+56, -4, x+112, 30); bx.lineTo(x+112, 0); bx.fill(); }
      for(let k=0;k<6;k++){ const px=R()*W; bx.strokeStyle="#1a140c"; bx.lineWidth=2; bx.beginPath(); bx.moveTo(px, 10); bx.bezierCurveTo(px+6, 24, px-6, 34, px+2, 40+R()*30); bx.stroke(); }
      bx.strokeStyle="rgba(200,190,170,0.16)"; bx.lineWidth=1; for(const cx0 of [56, 168, 280]){ for(let k=0;k<5;k++){ bx.beginPath(); bx.moveTo(cx0, 14); bx.lineTo(cx0-20+k*10, 40); bx.stroke(); } for(let k=1;k<4;k++){ bx.beginPath(); bx.arc(cx0, 14, k*8, Math.PI*0.2, Math.PI*0.8); bx.stroke(); } } }

    else if(kind==="roof"){
      // the far: the storm coming over, a fork of lightning far off, the valley under the cloud
      sky(ax, ["#06080e", "#121826", "#1e2232", "#2a2638"]);
      for(let k=0;k<9;k++){ const cy=10+R()*110, cx0=R()*W, w=80+R()*90; wrap(cx0, w, (xx)=>{ ax.fillStyle="rgba(20,24,36,0.85)"; ax.beginPath(); ax.ellipse(xx, cy, w/2, 10+R()*10, 0, 0, 7); ax.fill();
        ax.fillStyle="rgba(140,150,180,0.10)"; ax.beginPath(); ax.ellipse(xx, cy-6, w/2-10, 3, 0, 0, 7); ax.fill(); }); }
      ax.strokeStyle="rgba(200,210,255,0.35)"; ax.lineWidth=1; ax.beginPath(); let lx=250, ly=40; ax.moveTo(lx, ly); while(ly<180){ lx+=(R()-0.5)*16; ly+=8+R()*8; ax.lineTo(lx, ly); } ax.stroke(); glow(ax, 250, 60, 50, "180,190,255", 0.12);
      const vl=prof(198, [6, 4]); fillProf(ax, vl, "#10121c"); for(let k=0;k<5;k++){ const vx=R()*W; ax.fillStyle="#c89040"; ax.fillRect(vx, vl(vx)+4, 1, 1); }
      // the middle: the house's other roofs, slate on slate, gables, chimney stacks, a lit dormer, the tower's spire; all of
      // it down past the bottom of the picture, on the house itself
      const roofP=(c, x0, w, top, col, line)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(x0, H); c.lineTo(x0, top+w*0.45); c.lineTo(x0+w/2, top); c.lineTo(x0+w, top+w*0.45); c.lineTo(x0+w, H); c.fill();
        c.strokeStyle=line; c.lineWidth=1; for(let y=top+6;y<H;y+=5){ c.beginPath(); c.moveTo(Math.max(x0, x0+w/2-(y-top)/0.9), y); c.lineTo(Math.min(x0+w, x0+w/2+(y-top)/0.9), y); c.stroke(); } };
      for(const o of [-W, 0, W]){ roofP(mx, o-20, 120, 120, "#1a1c26", "#22242e"); roofP(mx, o+180, 100, 130, "#1a1c26", "#22242e"); roofP(mx, o+270, 110, 100, "#16181f", "#1e2028"); }
      mx.fillStyle="#141018"; mx.fillRect(120, 40, 36, H); mx.beginPath(); mx.moveTo(116, 40); mx.lineTo(138, -8); mx.lineTo(160, 40); mx.fill(); mx.fillStyle="#e0a040"; mx.fillRect(132, 70, 6, 10); glow(mx, 135, 75, 20, "230,160,70", 0.25);
      for(const [cxp, top] of [[30, 120], [220, 112], [300, 88]]){ mx.fillStyle="#2a1e1a"; mx.fillRect(cxp, top-30, 14, 40); mx.fillStyle="#3a2a22"; mx.fillRect(cxp-2, top-32, 18, 4); mx.fillStyle="#1a1210"; mx.fillRect(cxp+3, top-36, 3, 4); mx.fillRect(cxp+8, top-36, 3, 4); }
      for(const dx of [60, 200]){ mx.fillStyle="#1a1c26"; mx.fillRect(dx, 170, 18, 20); mx.beginPath(); mx.moveTo(dx-2, 170); mx.lineTo(dx+9, 160); mx.lineTo(dx+20, 170); mx.fill(); mx.fillStyle=dx===60 ? "#d89840" : "#2a2a3a"; mx.fillRect(dx+5, 174, 8, 10); }
      // the near: chimney pots, a weathervane on its rod, the gutter's rail
      for(const px of [80, 260]){ bx.fillStyle="#2a1e18"; bx.fillRect(px, 150, 24, 70); bx.fillStyle="#3a2a20"; bx.fillRect(px-3, 146, 30, 6); for(let y=156;y<220;y+=8){ bx.fillStyle="#22180e"; bx.fillRect(px, y, 24, 1); }
        bx.fillStyle="#4a3428"; bx.fillRect(px+3, 136, 7, 10); bx.fillRect(px+14, 132, 7, 14); }
      bx.fillStyle="#1a1a22"; bx.fillRect(184, 60, 2, 152); bx.fillRect(176, 66, 18, 2); bx.beginPath(); bx.moveTo(172, 56); bx.lineTo(196, 56); bx.lineTo(200, 52); bx.lineTo(188, 52); bx.lineTo(184, 46); bx.lineTo(180, 52); bx.fill();
      bx.fillStyle="#22222c"; bx.fillRect(0, 196, W, 3); for(let x=4;x<W;x+=12) bx.fillRect(x, 196, 2, 16); }

    else { // the observatory: under the dome, its slit open on the stars
      sky(ax, ["#04060e", "#0a1020", "#101830"]);
      ax.save(); ax.beginPath(); ax.rect(118, 0, 100, 170); ax.clip(); sky(ax, ["#02040c", "#0a1430", "#1a1a40"]); stars(ax, 120, 170);
      const neb=ax.createRadialGradient(170, 70, 0, 170, 70, 60); neb.addColorStop(0, "rgba(140,90,180,0.35)"); neb.addColorStop(1, "rgba(60,40,120,0)"); ax.fillStyle=neb; ax.fillRect(110, 10, 120, 120);
      ax.strokeStyle="rgba(220,230,255,0.6)"; ax.lineWidth=1; ax.beginPath(); ax.moveTo(190, 40); ax.lineTo(150, 74); ax.stroke(); glow(ax, 190, 40, 8, "240,240,255", 0.9); ax.restore();
      for(let k=-6;k<=6;k++){ const x0=168+k*28; ax.strokeStyle=Math.abs(k)===2 ? "#1e2a44" : "#121a2c"; ax.lineWidth=Math.abs(k)===2 ? 6 : 3; ax.beginPath(); ax.moveTo(x0, H); ax.quadraticCurveTo(x0+k*10, 60, 168, -40); ax.stroke(); }
      ax.fillStyle="#141a2a"; ax.fillRect(0, 170, W, H-170); ax.fillStyle="#1e2638"; ax.fillRect(0, 170, W, 3);
      // the middle: the great telescope on its mount, the charts pinned to the wall, a globe
      mx.fillStyle="#2a2418"; mx.fillRect(160, 150, 20, 66); mx.fillRect(150, 206, 40, 10); mx.fillStyle="#3a3020"; mx.fillRect(162, 150, 4, 66);
      mx.save(); mx.translate(170, 146); mx.rotate(-0.62); mx.fillStyle="#6a5228"; mx.fillRect(-40, -9, 130, 18); mx.fillStyle="#8a6a34"; mx.fillRect(-40, -9, 130, 4); mx.fillStyle="#4a3818"; mx.fillRect(88, -11, 8, 22); mx.fillRect(-46, -6, 8, 12); mx.restore();
      for(const [cxp, cyp] of [[40, 70], [280, 60]]){ mx.fillStyle="#6e6450"; mx.fillRect(cxp-22, cyp-28, 44, 56); mx.fillStyle="#5a5240"; mx.fillRect(cxp-22, cyp-28, 44, 3);
        mx.strokeStyle="#3a2e20"; mx.lineWidth=1; mx.beginPath(); mx.arc(cxp, cyp, 16, 0, 7); mx.stroke(); for(let k=0;k<7;k++){ mx.fillStyle="#d8d0a8"; mx.fillRect(cxp-14+R()*28, cyp-14+R()*28, 2, 2); }
        mx.beginPath(); mx.moveTo(cxp-16, cyp); mx.lineTo(cxp+16, cyp); mx.moveTo(cxp, cyp-16); mx.lineTo(cxp, cyp+16); mx.stroke(); mx.fillStyle="#8a2a22"; mx.fillRect(cxp-1, cyp-30, 3, 3); }
      { const gx=80, gy=182; mx.fillStyle="#3a2a18"; mx.fillRect(gx-2, gy+8, 4, 26); mx.fillRect(gx-10, gy+30, 20, 4); mx.fillStyle="#2a4a5a"; mx.beginPath(); mx.arc(gx, gy, 12, 0, 7); mx.fill();
        mx.fillStyle="#4a6a3a"; mx.beginPath(); mx.ellipse(gx-3, gy-2, 5, 7, 0.3, 0, 7); mx.fill(); mx.strokeStyle="#a8822a"; mx.lineWidth=2; mx.beginPath(); mx.arc(gx, gy, 14, Math.PI*0.6, Math.PI*2.4); mx.stroke(); }
      // the near: the brass rings of the dome's track, lamps hung on chains
      bx.strokeStyle="#5a4420"; bx.lineWidth=4; bx.beginPath(); bx.moveTo(0, 14); bx.lineTo(W, 14); bx.stroke(); bx.strokeStyle="#7a5e2a"; bx.lineWidth=1; bx.beginPath(); bx.moveTo(0, 12); bx.lineTo(W, 12); bx.stroke();
      for(const lx of [60, 276]){ bx.fillStyle="#2a2418"; bx.fillRect(lx, 16, 1, 40); bx.fillStyle="#5a4420"; bx.fillRect(lx-5, 56, 11, 9); glow(bx, lx+0.5, 62, 16, "255,190,100", 0.35); bx.fillStyle="#ffd890"; bx.fillRect(lx-2, 58, 5, 5); } }
    return (BDC[kind]=[a, m, b]); }

  // the weather and the motes: a sheet or two a kind of place, drawn once, that scrolls as it goes (each wraps both ways)
  const AMB={};
  function ambFor(kind){
    if(AMB[kind]) return AMB[kind];
    const H=NR*TS, R=rng(kind.length*31+kind.charCodeAt(0)), out=[];
    const sheet=(n, fn, vx, vy, par, al, pulse)=>{ const [c, x]=mk(W, H); for(let k=0;k<n;k++) fn(x, R()*W, R()*H, k); out.push({c:c, vx:vx, vy:vy, par:par, al:al, pulse:pulse||0}); };
    const dot=(rgb, r0)=>(x, px, py)=>{ const r=r0*(0.6+R()*0.8), g=x.createRadialGradient(px, py, 0, px, py, r*2.5); g.addColorStop(0, "rgba("+rgb+",0.9)"); g.addColorStop(1, "rgba("+rgb+",0)"); x.fillStyle=g; x.fillRect(px-r*3, py-r*3, r*6, r*6); };
    const mote=(col)=>(x, px, py)=>{ x.fillStyle=col; x.fillRect(px|0, py|0, 1, 1); };
    const streak=(col, dx, len)=>(x, px, py)=>{ x.strokeStyle=col; x.lineWidth=1; x.beginPath(); x.moveTo(px, py); x.lineTo(px+dx*len, py+len); x.stroke(); };
    const leaf=(x, px, py)=>{ x.save(); x.translate(px, py); x.rotate(R()*6.28); x.fillStyle=["#8a4a1e", "#a8642a", "#6a3a1a", "#9a7a2a"][(R()*4)|0]; x.beginPath(); x.ellipse(0, 0, 2.5, 1.2, 0, 0, 7); x.fill(); x.restore(); };
    if(kind==="grounds"){ sheet(14, leaf, 0.25, 0.32, 0.6, 0.9); sheet(9, dot("200,230,110", 1.2), -0.05, -0.04, 0.4, 1, 0.05); }
    else if(kind==="glass"){ sheet(14, dot("190,240,120", 1.1), 0.06, -0.05, 0.4, 1, 0.07); sheet(10, (x, px, py)=>{ x.fillStyle=R()<0.5 ? "#d88aa8" : "#e8c0d0"; x.fillRect(px|0, py|0, 2, 1); }, 0.12, 0.22, 0.6, 0.8); }
    else if(kind==="roof"){ sheet(70, streak("rgba(160,170,200,0.45)", -0.35, 9), -1.4, 4.2, 1, 1); sheet(30, streak("rgba(190,200,230,0.3)", -0.35, 14), -2, 6.4, 1.2, 1); }
    else if(kind==="belfry"){ sheet(16, streak("rgba(170,170,200,0.22)", -3, 1.4), -1.6, 0.25, 0.8, 1); }
    else if(kind==="cellar" || kind==="cistern" || kind==="crypt"){ sheet(5, streak("rgba(150,200,210,0.55)", 0, 3), 0, 1.6, 0.5, 1); sheet(26, mote("rgba(210,190,160,0.5)"), 0.04, 0.03, 0.3, 1); }
    else if(kind==="chapel"){ sheet(14, (x, px, py)=>{ x.fillStyle=R()<0.5 ? "#ffb050" : "#ff7a2a"; x.fillRect(px|0, py|0, 1, 1); }, 0.03, -0.25, 0.3, 0.85, 0.04); }
    else if(kind==="observ"){ sheet(24, mote("rgba(180,200,255,0.6)"), 0.03, 0.02, 0.3, 1, 0.03); }
    else sheet(28, mote("rgba(230,210,170,0.45)"), 0.05, 0.03, 0.3, 1);
    return (AMB[kind]=out); }
  // the lamps' and candles' glow, the screen's corners in shadow: drawn once
  const LAMPGLOW=(()=>{ const [c, x]=mk(48, 48), g=x.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, "rgba(255,190,100,0.45)"); g.addColorStop(0.4, "rgba(255,150,60,0.16)"); g.addColorStop(1, "rgba(255,120,40,0)"); x.fillStyle=g; x.fillRect(0, 0, 48, 48); return c; })();
  const VIG=(()=>{ const H=NR*TS, [c, x]=mk(W, H), g=x.createRadialGradient(W/2, H*0.55, H*0.35, W/2, H*0.55, W*0.72); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.42)"); x.fillStyle=g; x.fillRect(0, 0, W, H); return c; })();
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
  // creeper: a clay pot, a knot of leaves round a mouth that opens to spit
  SPR.vine=[0, 1].map(ph=>both(16, 18, x=>{ R_(x, "#7a4a2e", 3, 12, 10, 6); R_(x, "#9a5e3a", 2, 11, 12, 2); R_(x, "#5a321e", 4, 16, 8, 2);
    x.fillStyle="#2a5a2a"; for(const [lx, ly, a] of [[2, 8, -0.6], [12, 7, 0.6], [4, 3, -1.1], [11, 2, 1.0]]){ x.beginPath(); x.ellipse(lx, ly, 4, 1.8, a, 0, 7); x.fill(); }
    R_(x, "#2a4a22", 7, 6, 2, 6); x.fillStyle="#4a7a32"; x.beginPath(); x.arc(9, 5, 4.5, 0, 7); x.fill(); R_(x, "#6a9a42", 7, 2, 3, 2);
    if(ph){ R_(x, "#3a0e0e", 10, 4, 4, 3); R_(x, "#d8d0b0", 10, 4, 1, 1); R_(x, "#d8d0b0", 13, 6, 1, 1); } else R_(x, "#1e3a18", 10, 5, 4, 1);
    R_(x, "#e8c040", 8, 3, 1, 1); }));
  // crypt skeleton: a grave's own, in the rags it was buried in
  SPR.skel=[0, 1, 2].map(ph=>both(16, 26, x=>{ const B="#d0c8b0", D="#7a7262", s=ph===1 ? 2 : 0;
    R_(x, B, 5+s, 16, 2, 9); R_(x, B, 9-s, 16, 2, 9); R_(x, D, 4+s, 24, 3, 2); R_(x, D, 8-s, 24, 4, 2); R_(x, B, 5, 14, 6, 2);
    R_(x, "#3a3428", 4, 10, 8, 5); R_(x, "#2a261e", 4, 14, 2, 3); R_(x, "#2a261e", 9, 14, 3, 2);
    R_(x, B, 7, 7, 2, 7); for(let k=0;k<3;k++) R_(x, B, 5, 8+k*2, 6, 1);
    if(ph===2){ R_(x, B, 9, 2, 2, 6); R_(x, B, 10, 0, 3, 2); } else { R_(x, B, 9, 8, 4, 2); R_(x, B, 12, 9, 2, 3); }
    R_(x, B, 4, 8, 2, 6); R_(x, B, 5, 1, 6, 6); R_(x, "#1a1612", 8, 3, 2, 2); R_(x, "#ff6a2a", 8, 3, 1, 1); R_(x, "#1a1612", 7, 5, 3, 1); R_(x, D, 5, 1, 6, 1); }));
  // the crypt warden: a great skeleton in a jailer's hood and coat, its ring of keys at its belt
  SPR.warden=[0, 1, 2, 3].map(ph=>both(44, 62, x=>{ const B="#d0c8b0", D="#7a7262", C1="#2a2430", C2="#3a3444", s=ph===1 ? 3 : 0;
    R_(x, B, 14+s, 42, 4, 16); R_(x, B, 24-s, 42, 4, 16); R_(x, D, 12+s, 58, 8, 4); R_(x, D, 22-s, 58, 8, 4);
    x.fillStyle=C1; x.beginPath(); x.moveTo(10, 16); x.lineTo(32, 16); x.lineTo(36, 50); x.lineTo(28, 46); x.lineTo(22, 52); x.lineTo(16, 46); x.lineTo(6, 50); x.fill();
    R_(x, C2, 12, 18, 3, 28); R_(x, "#4a3a22", 10, 34, 24, 3); R_(x, "#a8822a", 20, 34, 3, 3);
    x.strokeStyle="#a8822a"; x.lineWidth=1; x.beginPath(); x.arc(28, 40, 4, 0, 7); x.stroke(); R_(x, "#c8a040", 30, 42, 1, 4); R_(x, "#c8a040", 27, 43, 1, 4);
    R_(x, B, 18, 18, 6, 14); for(let k=0;k<4;k++) R_(x, B, 15, 19+k*3, 12, 1);
    x.fillStyle=C1; x.beginPath(); x.moveTo(13, 14); x.quadraticCurveTo(21, -2, 31, 14); x.lineTo(28, 18); x.lineTo(16, 18); x.fill();
    R_(x, B, 17, 6, 10, 10); R_(x, "#141018", 19, 9, 3, 3); R_(x, "#141018", 24, 9, 3, 3); R_(x, "#ffb040", 20, 10, 1, 1); R_(x, "#ffb040", 25, 10, 1, 1); R_(x, "#141018", 20, 13, 6, 1); for(let k=0;k<3;k++) R_(x, B, 20+k*2, 14, 1, 2);
    if(ph===2){ R_(x, B, 30, 2, 3, 16); R_(x, B, 29, 0, 5, 3); R_(x, B, 8, 20, 3, 12); }
    else if(ph===3){ R_(x, B, 30, 24, 3, 14); R_(x, B, 30, 36, 6, 4); R_(x, B, 8, 24, 3, 14); R_(x, B, 6, 36, 6, 4); }
    else { R_(x, B, 30, 20, 3, 12); R_(x, B, 31, 30, 3, 4); R_(x, B, 9, 20, 3, 12); R_(x, B, 8, 30, 3, 4); } }));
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
    G.freeze=0; G.flash=0; G.shake=0; G.zoneT={Z:60, Q:90, Y:80, L:150}; G.candN=0; G.bolts=[];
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
    addScore(G, {gh:100, bat:200, crow:200, imp:300, bone:300, kn:400, wisp:300, bog:300, garg:400, rat:100, mini:100, vine:200, skel:300}[f.k]||100); snd(i, "kill");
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
    if(k==="V") return F({k:"vine", x:x-6, y:y-16, w:12, h:16, hp:2, dmg:2, t:(x*3)%60});
    if(k==="X") return F({k:"skel", x:x-5, y:y-26, w:10, h:26, hp:3, dmg:2, thr:0});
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
    // a strike: the flicker on the spot, then the bolt down to whatever stands under it
    for(let k=G.bolts.length-1;k>=0;k--){ const L=G.bolts[k]; L.t++;
      if(L.t===1){ const c=Math.floor(L.x/TS); let r=0; while(r<NR-1 && !solid(tAt(S, c, r)) && tAt(S, c, r)!==4 && tAt(S, c, r)!==3) r++; L.y=r*TS; }
      if(L.t===46){ G.flash=Math.max(G.flash, 9); G.shake=Math.max(G.shake, 6); snd(i, "boom");
        if(p.x+p.w>L.x-7 && p.x<L.x+7 && p.y<L.y) hurtP(G, DMG(G, 3), i);
        for(const f of G.foes) if(!f.dead && f.x+f.w>L.x-7 && f.x<L.x+7) killFoe(G, f, i);
        for(let q=0;q<5;q++) G.fx.push({k:"chip", x:L.x, y:L.y-2, vx:(q-2)*0.7, vy:-1.6-q%2, t:0, col:"#e8e0ff"}); }
      if(L.t>58) G.bolts.splice(k, 1); }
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
      else if(z.k==="L"){ G.zoneT.L=130+((R()*90)|0); if(G.bolts.length) continue;
        const bx0=Math.max(G.camX+12, Math.min(G.camX+W-12, fx+(R()<0.5 ? -1 : 1)*(R()*70)));
        G.bolts.push({x:bx0, t:0}); }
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
      case "vine": f.dir=pc<fc ? -1 : 1; f.op=(f.t%110)>96; fall();
        if(f.t%110===104 && Math.abs(pc-fc)<W*0.7){ const sx=fc+f.dir*5, sy=f.y+5, T=48; G.eb.push({k:"seed", x:sx, y:sy, vx:Math.max(-1.9, Math.min(1.9, (pc-sx)/T)), vy:-3.0, g:0.125, r:3, dmg:2, t:0, fragile:true}); snd(i, "thr"); } break;
      case "skel": { f.dir=pc<fc ? -1 : 1; const d=Math.abs(pc-fc); if(f.thr>0) f.thr--;
        if(f.ground){ f.vx=d>84 ? f.dir*0.45 : d<44 ? -f.dir*0.6 : 0;
          if(d<34 && f.t%70===0){ f.vy=-2.6; f.vx=-f.dir*1.2; f.ground=false; }
          if(f.vx && edge()) f.vx=0; }
        move(S, f, f.vx, 0); fall();
        if(f.t%96===60 && d<W*0.8){ G.eb.push({k:"bonez", x:fc, y:f.y+4, vx:f.dir*(0.8+Math.min(1.2, d/110)), vy:-3.8, g:0.15, r:4, dmg:2, t:0, fragile:true, through:true}); f.thr=14; snd(i, "thr"); } } break;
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
    if(k==="warden") return {k:k, x:ax+250, y:FL*TS-58, w:34, h:58, hp:36, max:36, t:0, st:0, k2:0, cyc:0, dir:-1, iv:0, flash:0, fr:0};
    if(k==="orrery") return {k:k, cx:ax+W/2, cy:104, x:ax+W/2-30, y:74, w:60, h:60, hp:30, max:30, t:0, st:"shut", k2:0, op:0, ang:[0.4, 2.5, 4.4], iv:0, flash:0};
    return {k:k, form:1, x:ax+240, y:FL*TS-46, w:20, h:46, hp:24, max:24, t:0, st:"hide", k2:0, iv:0, flash:0, vis:0}; }
  function bossBoxes(B){
    if(B.k==="moth") return [{x:B.x+6, y:B.y, w:B.w-12, h:B.h}];
    if(B.k==="hound") return [{x:B.x+2, y:B.y+2, w:B.w-4, h:B.h-4}];
    if(B.k==="clock") return [{x:B.fcx-B.fr, y:B.fcy-B.fr, w:B.fr*2, h:B.fr*2}];
    if(B.k==="warden") return [{x:B.x+4, y:B.y+4, w:B.w-8, h:B.h-8}];
    if(B.k==="orrery") return B.op>0.6 ? [{x:B.cx-15, y:B.cy-15, w:30, h:30}] : [];
    if(B.form===1) return (B.st==="cast" || (B.st==="in" && B.k2>12)) ? [{x:B.x+2, y:B.y, w:B.w-4, h:28}] : [];
    if(B.form===2) return B.st==="turn" ? [] : [{x:B.x+(B.dir>0 ? 34 : 4), y:B.y, w:26, h:26}];
    return []; }
  // the orrery's worlds: where each is now, how big, and whether it is behind the sun
  const ORB=[[44, 0.42, 6, "#7a8aa8"], [70, 0.42, 8, "#a85a3a"], [100, 0.36, 7, "#5a8a6a"]];
  function orbits(B){ return ORB.map(([rx, f, r, col], k)=>({x:B.cx+Math.cos(B.ang[k])*rx, y:B.cy+Math.sin(B.ang[k])*rx*f, r:r, col:col, back:Math.sin(B.ang[k])<0, rx:rx, ry:rx*f})); }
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
    else if(B.k==="warden"){ const two=B.hp<=B.max/2, sp=two ? 0.55 : 0.4, mid=B.x+B.w/2; B.k2++;
      if(B.st===0){ B.dir=pc<mid ? -1 : 1; if(Math.abs(pc-mid)>26) B.x+=B.dir*sp; B.fr=(B.t>>4)%2;
        if(B.k2>(two ? 70 : 90)){ B.k2=0; B.cyc++; B.st=B.cyc%3===0 ? 2 : 1; } }
      else if(B.st===1){ B.fr=2;
        if([20, 34, 48, two ? 62 : -1].includes(B.k2)){ const sx=mid+B.dir*12, sy=B.y+6, T=46; G.eb.push({k:"bonez", x:sx, y:sy, vx:Math.max(-3, Math.min(3, (pc-sx)/T+(R()-0.5)*0.6)), vy:-3.4, g:0.15, r:4, dmg:3, t:0, fragile:true, through:true}); snd(i, "thr"); }
        if(B.k2>(two ? 80 : 66)){ B.st=0; B.k2=0; } }
      else { B.fr=B.k2<30 ? 2 : 3;
        if(B.k2===30){ G.shake=14; snd(i, "thud"); for(const d of [-1, 1]) G.eb.push({k:"wave", x:mid+d*14, y:FL*TS-6, vx:d*2.1, vy:0, r:6, dmg:3, t:0, through:true});
          if(two) for(let k=0;k<3;k++) G.eb.push({k:"rock", x:ax+24+R()*(W-48), y:-10-k*26, vx:0, vy:0, g:0.12, r:5, dmg:3, t:0, through:true}); }
        if(B.k2>62){ B.st=0; B.k2=0; } }
      B.x=Math.max(ax+4, Math.min(ax+W-4-B.w, B.x));
      hitMe({x:B.x+5, y:B.y+6, w:B.w-10, h:B.h-6}, 4); }
    else if(B.k==="orrery"){ const two=B.hp<=B.max/2, sp=two ? 1.4 : 1; B.k2++;
      // shut: up high, its shutters closed, the worlds quick round it; open: down on its column, the sun bare and the worlds slow
      if(B.st==="shut"){ B.op=Math.max(0, B.op-0.05); if(B.k2%Math.round(70/sp)===40){ const a=Math.atan2(p.y+14-B.cy, pc-B.cx); G.eb.push({k:"comet", x:B.cx, y:B.cy+10, vx:Math.cos(a)*1.7*sp, vy:Math.sin(a)*1.7*sp, r:4, dmg:3, t:0, fragile:true, through:true}); snd(i, "fire"); }
        if(B.k2>Math.round(150/sp)){ B.st="open"; B.k2=0; snd(i, "clock"); } }
      else { B.op=Math.min(1, B.op+0.05);
        if(B.k2===40) for(const o of [-0.5, 0, 0.5]){ const a=Math.atan2(p.y+14-B.cy, pc-B.cx)+o; G.eb.push({k:"comet", x:B.cx, y:B.cy, vx:Math.cos(a)*1.6*sp, vy:Math.sin(a)*1.6*sp, r:4, dmg:3, t:0, fragile:true, through:true}); }
        if(B.k2>Math.round(120/sp)){ B.st="shut"; B.k2=0; } }
      B.cy=104+46*B.op*B.op*(3-2*B.op); B.x=B.cx-30; B.y=B.cy-30;
      const w=(0.035-0.018*B.op)*sp; B.ang[0]+=w*1.6; B.ang[1]-=w*1.15; B.ang[2]+=w;
      for(const q of orbits(B)) hitMe({x:q.x-q.r+1, y:q.y-q.r+1, w:q.r*2-2, h:q.r*2-2}, 3);
      hitMe({x:B.cx-13, y:B.cy-13, w:26, h:26}, 3); }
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
    const S=G.S, P=S.P, cam=Math.round(G.camX), p=G.p, BD=bdFor(S.kind), sh=G.shake>0 ? ((G.t>>1)%2 ? 2 : -2) : 0;
    x.save(); x.beginPath(); x.rect(0, Y0, W, NR*TS); x.clip(); x.translate(0, sh);
    // the three layers, far to near, each at its own pace
    [0.12, 0.28, 0.5].forEach((k, n)=>{ const f=Math.round(cam*k)%W; x.drawImage(BD[n], -f, Y0); x.drawImage(BD[n], W-f, Y0); });
    // far lightning out on the roofs: the sky flickers now and then
    if(S.kind==="roof" && (G.t%430<5 || (G.t%430>9 && G.t%430<12))){ x.fillStyle="rgba(200,210,255,0.10)"; x.fillRect(0, Y0, W, NR*TS); }
    // a strike's warning: a flicker on the spot, the air over it charged
    for(const L of G.bolts||[]) if(L.t<46 && L.y!==undefined && (L.t>>2)%2){ x.fillStyle="rgba(200,210,255,0.16)"; x.fillRect(Math.round(L.x-cam)-6, Y0, 12, L.y); x.fillStyle="#e8e0ff"; x.fillRect(Math.round(L.x-cam)-4, Y0+L.y-2, 8, 2); }
    x.drawImage(S.can, cam, 0, W, NR*TS, 0, Y0, W, NR*TS);
    const X=(v)=>Math.round(v-cam), Y=(v)=>Math.round(v+Y0);
    // the water moves
    for(const c of S.wcols){ if(c*TS<cam-TS || c*TS>cam+W) continue; x.fillStyle=P.waterL; x.fillRect(X(c*TS), Y(FL*TS+4), TS, 1);
      x.fillRect(X(c*TS+((G.t/6+c*5)|0)%12), Y(FL*TS+8+((c+(G.t>>4))%3)), 4, 1); }
    for(const th of S.things) if(th.k==="cand" && !th.dead && th.x>cam-16 && th.x<cam+W+16) x.drawImage(SPR[P.cand][((G.t>>3)+th.x)%2], X(th.x-6), Y(th.y));
    // the light round each one, added over what is behind it
    x.globalCompositeOperation="lighter";
    for(const th of S.things) if(th.k==="cand" && !th.dead && th.x>cam-30 && th.x<cam+W+30){ x.globalAlpha=0.8+0.2*Math.sin(G.t*0.21+th.x); x.drawImage(LAMPGLOW, X(th.x)-24, Y(th.y+5)-24); }
    x.globalAlpha=1; x.globalCompositeOperation="source-over";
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
      else if(f.k==="rat") x.drawImage(SPR.rat[(f.t>>2)%2][L], X(f.x-2), Y(f.y));
      else if(f.k==="vine") x.drawImage(SPR.vine[f.op ? 1 : 0][L], X(f.x-2), Y(f.y-2));
      else if(f.k==="skel") x.drawImage(SPR.skel[f.thr>0 ? 2 : f.vx ? (f.t>>4)%2 : 0][L], X(f.x-3), Y(f.y)); }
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
      else if(b2.k==="seed"){ x.fillStyle="#5a8a32"; x.beginPath(); x.arc(bx, by, 3, 0, 7); x.fill(); x.fillStyle="#a8d860"; x.fillRect(bx-1, by-2, 2, 1); }
      else if(b2.k==="bonez"){ x.save(); x.translate(bx, by); x.rotate(b2.t*0.32); x.fillStyle="#d8d0b8"; x.fillRect(-6, -1, 12, 2); x.fillRect(-7, -2, 2, 4); x.fillRect(5, -2, 2, 4); x.restore(); }
      else if(b2.k==="wave"){ const k=(b2.t>>2)%2; x.fillStyle="rgba(190,170,140,0.85)"; x.beginPath(); x.moveTo(bx-9, by+6); x.quadraticCurveTo(bx-3*Math.sign(b2.vx), by-10-k*3, bx+9, by+6); x.fill();
        x.fillStyle="#6a5e4e"; for(let q=0;q<3;q++) x.fillRect(bx-6+q*5, by-4-((q+k)%2)*4, 2, 2); }
      else if(b2.k==="comet"){ for(let q=4;q>=1;q--){ x.fillStyle="rgba(255,"+(150+q*20)+",80,"+(0.12*(5-q)).toFixed(2)+")"; x.beginPath(); x.arc(bx-b2.vx*q*2.2, by-b2.vy*q*2.2, 4-q*0.5, 0, 7); x.fill(); }
        x.fillStyle="#fff0c0"; x.beginPath(); x.arc(bx, by, 3.5, 0, 7); x.fill(); x.fillStyle="#ffb040"; x.fillRect(bx-1, by-1, 2, 2); }
      else if(b2.k==="rock"){ x.fillStyle="#4a4450"; x.beginPath(); x.arc(bx, by, b2.r, 0, 7); x.fill(); x.fillStyle="#6a6470"; x.fillRect(bx-2, by-3, 3, 2); }
      else { x.fillStyle=(b2.t>>2)%2 ? "#ffd060" : "#ff6a2a"; x.beginPath(); x.arc(bx, by, b2.r, 0, 7); x.fill(); x.fillStyle="#fff0c0"; x.fillRect(bx-1, by-1, 2, 2); } }
    for(const o of G.fx){ if(o.t<0) continue; const fx=X(o.x), fy=Y(o.y);
      if(o.k==="puff"){ const k=o.t/20, r=(o.big ? 12 : 7)*(0.5+k); for(let q=0;q<3;q++){ x.fillStyle=q===0 ? "rgba(255,120,40,"+(1-k).toFixed(2)+")" : q===1 ? "rgba(255,210,90,"+(1-k).toFixed(2)+")" : "rgba(255,250,210,"+(1-k).toFixed(2)+")";
          x.beginPath(); x.moveTo(fx-r*(1-q*0.3), fy+r*0.5); x.lineTo(fx, fy-r*(1.4-q*0.3)); x.lineTo(fx+r*(1-q*0.3), fy+r*0.5); x.fill(); } }
      else if(o.k==="chip"){ x.fillStyle=o.col; x.fillRect(fx-2, fy-2, 4, 4); }
      else if(o.k==="spark"){ x.fillStyle="#fff0c0"; const r=2+o.t*0.3; x.fillRect(fx-r, fy, r*2, 1); x.fillRect(fx, fy-r, 1, r*2); }
      else if(o.k==="splash"){ x.fillStyle="rgba(160,210,230,0.8)"; for(let q=-2;q<=2;q++) x.fillRect(fx+q*3, fy-o.t*1.2+Math.abs(q)*o.t*0.5, 2, 2); }
      else if(o.k==="txt"){ _cbFont(x, 9); x.textAlign="center"; x.fillStyle="#e8d878"; x.fillText(o.txt, fx, fy-o.t*0.4); } }
    // the bolt itself, for the few frames it is down
    for(const L of G.bolts||[]) if(L.t>=46 && L.y!==undefined){ const lx=X(L.x); let px=lx, py=Y0; x.strokeStyle=(L.t>>1)%2 ? "#ffffff" : "#c8d0ff"; x.lineWidth=2; x.beginPath(); x.moveTo(px, py);
      for(let q=1;q<=8;q++){ py=Y0+L.y*q/8; px=lx+(q<8 ? (((q*37+L.x)%13)-6) : 0); x.lineTo(px, py); } x.stroke(); x.fillStyle="rgba(220,225,255,0.25)"; x.fillRect(lx-10, Y0, 20, L.y); }
    // the weather and the motes, then the corners in shadow
    for(const A of ambFor(S.kind)){ const ox=((Math.round(G.t*A.vx-cam*A.par)%W)+W)%W, oy=((Math.round(G.t*A.vy)%(NR*TS))+NR*TS)%(NR*TS);
      x.globalAlpha=A.pulse ? A.al*(0.55+0.45*Math.sin(G.t*A.pulse)) : A.al;
      x.drawImage(A.c, -ox, Y0-oy); x.drawImage(A.c, W-ox, Y0-oy); x.drawImage(A.c, -ox, Y0+NR*TS-oy); x.drawImage(A.c, W-ox, Y0+NR*TS-oy); }
    x.globalAlpha=1; x.drawImage(VIG, 0, Y0);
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
    if(B.dead){ if(B.k==="orrery" && B.k2<60){ x.globalAlpha=1-B.k2/60; x.fillStyle="#3a2c16"; x.fillRect(X(B.cx-30), Y(FL*TS-14), 60, 14); x.globalAlpha=1; } if(B.k==="clock" && B.k2<60){ x.globalAlpha=1-B.k2/60; x.fillStyle="#3a2414"; x.fillRect(X(B.x), Y(B.y), B.w, B.h); x.globalAlpha=1; } return; }
    if(fl) x.globalAlpha=0.5;
    if(B.k==="moth") x.drawImage(SPR.moth[[0, 1, 2, 1][(B.t>>2)%4]], X(B.x-8), Y(B.y-6));
    else if(B.k==="warden") x.drawImage(SPR.warden[B.fr][B.dir<0 ? 1 : 0], X(B.x-5), Y(B.y-4));
    else if(B.k==="orrery"){ const cx=X(B.cx), cy=Y(B.cy), fy=Y(FL*TS), Q=orbits(B);
      const world=(q)=>{ x.fillStyle=q.col; x.beginPath(); x.arc(X(q.x), Y(q.y), q.r, 0, 7); x.fill(); x.fillStyle="rgba(255,255,255,0.3)"; x.beginPath(); x.arc(X(q.x)-q.r*0.35, Y(q.y)-q.r*0.35, q.r*0.4, 0, 7); x.fill();
        x.fillStyle="rgba(0,0,0,0.35)"; x.beginPath(); x.arc(X(q.x)+q.r*0.2, Y(q.y)+q.r*0.2, q.r*0.8, 0.1, 2.6); x.fill(); x.strokeStyle="#a8822a"; x.lineWidth=1; x.beginPath(); x.moveTo(cx, cy); x.lineTo(X(q.x), Y(q.y)); x.stroke(); };
      // the plinth and the column, the tracks of the worlds, the worlds behind the sun
      x.fillStyle="#3a2c16"; x.fillRect(cx-30, fy-14, 60, 14); x.fillStyle="#5a4420"; x.fillRect(cx-30, fy-14, 60, 3); x.fillStyle="#a8822a"; x.fillRect(cx-26, fy-8, 52, 2);
      x.fillStyle="#6a5228"; x.fillRect(cx-4, cy, 8, fy-14-cy); x.fillStyle="#8a6a34"; x.fillRect(cx-3, cy, 2, fy-14-cy); for(let y=cy+10;y<fy-14;y+=12){ x.fillStyle="#a8822a"; x.fillRect(cx-6, y, 12, 2); }
      x.strokeStyle="rgba(168,130,42,0.35)"; x.lineWidth=1; for(const q of Q){ x.beginPath(); x.ellipse(cx, cy, q.rx, q.ry, 0, 0, 7); x.stroke(); }
      for(const q of Q) if(q.back) world(q);
      const gl=x.createRadialGradient(cx, cy, 2, cx, cy, 15); gl.addColorStop(0, fl ? "#ffffff" : "#fff0c0"); gl.addColorStop(0.6, "#ffb040"); gl.addColorStop(1, "#c8601a"); x.fillStyle=gl; x.beginPath(); x.arc(cx, cy, 14, 0, 7); x.fill();
      if(B.op>0.5){ x.globalCompositeOperation="lighter"; x.globalAlpha=B.op-0.4; x.drawImage(LAMPGLOW, cx-24, cy-24); x.globalAlpha=1; x.globalCompositeOperation="source-over"; }
      // the shutters: eight brass petals, folded over the sun or turned back from it
      for(let k=0;k<8;k++){ const a=k/8*Math.PI*2+B.t*0.004, sp=(1-B.op)*0.36+0.03, r0=4+B.op*10, r1=17+B.op*4;
        x.fillStyle=k%2 ? "#8a6a2a" : "#a8822a"; x.beginPath(); x.moveTo(cx+Math.cos(a-sp)*r0, cy+Math.sin(a-sp)*r0); x.lineTo(cx+Math.cos(a)*r1, cy+Math.sin(a)*r1); x.lineTo(cx+Math.cos(a+sp)*r0, cy+Math.sin(a+sp)*r0); x.fill(); }
      x.fillStyle="#5a4420"; x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill();
      for(const q of Q) if(!q.back) world(q); }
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
  function demo(){ if(!D){ const s=((Date.now()/40000)|0)%(STAGES.length*2); D={score:0, lives:99, over:false, won:false, t:0, acc:0, nextUp:1e9, whip:2, sub:"h", mult:2, silver:30, vial:0, killN:0, rnd:rng(7), god:true, p:{hp:16, f:0}};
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
    _debug:{build:build, frame:frame, enter:enter, pilot:pilot, hero:hero, SPR:SPR, paint:paint, STAGES:STAGES, PC:PC, bossBoxes:bossBoxes, whipBox:whipBox, bdFor:bdFor, orbits:orbits}
  };
})();
/* ---- into 18g's cabinets: cabinet 22 (12c's eighteenth) ---- */
_CBG[22]=_HHL;
{ const L=_cbTop("hollowhall"); if(L.length) CABS.hi[22]=L[0].s;
  const R=ARCADE.cabs && ARCADE.cabs[22]; if(R){ _HHL.attract(R.x, 0, 22); R.tex.needsUpdate=true; } }
