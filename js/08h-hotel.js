"use strict";
/* REST AREA · 08h-hotel.js
   exit 168: its ramps and the signs on the interstate that bring you to it
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. (Before 08b, which lays the interstate's
   edge lines once every ramp has said where it joins.) */
/* ----------------------------------------------------------------------
   08h · EXIT 168: THE ROAD
   HOTEL (04) sets it out. The weigh station's on-ramp merges into a lane
   that runs on beside the road to this exit's off-ramp (08w lays that
   auxiliary lane), so the off-ramp has no taper of its own. It climbs a
   little and swings east into the hotel's lot at its south-west corner;
   the on-ramp leaves the lot's north end and climbs on the road's rising
   grade to merge on a taper. Both go down through rampPave (08), and their
   lines stop at the lot's edge (the lot is 14w3's).
   ---------------------------------------------------------------------- */
(function hotelRoad(){
  const H=HOTEL, RW=2.45;
  const lotEnd=(zEdge, side)=>{ const f=()=>false; f.mouth={z:zEdge-side*3.835, e:3.7, meet:[], linesOnly:true}; return f; };   // (lines a centimetre short of the lot's edge)
  H.offM=rampPave(H.off, RW, NB_X1, 1, "start", 0, "#9a9a98", lotEnd(-3630, 1));
  H.onM=rampPave(H.on, RW, NB_X1, 1, "end", 110, "#9a9a98", lotEnd(-3784, -1));

  /* ---- the signs on the interstate: a mile out, the services board, and NEXT RIGHT along the auxiliary lane ---- */
  const X=NB_X1+5.0;
  guideSign(X, -2150, 6.0, 3.2, 0, ["EXIT 168", "Elk Creek Rd", "1 MILE"]);
  guideSign(X, -2960, 4.6, 3.0, 0, ["LODGING", "EXIT 168", "ELK CREEK SUITES"], {bg:"#1f4a86"});
  guideSign(X+0.5, -3410, 6.0, 3.2, 0, ["EXIT 168", "Elk Creek Rd", "NEXT RIGHT"]);
  // at the gore: where to go, small, just past the nose, in the grass between the road and the ramp
  { const q=H.offM.nose || H.off.find(p=>p.x-RW-NB_X1>3.0), z=q.z-3.0, xin=q.x-RW;
    guideSign((NB_X1+xin)/2, z, 1.6, 1.4, 0, ["EXIT", "168", "↗"], {clear:1.3, posts:1, y:roadY(z)}); }
  // speed on the ramp, on its right: posted for the turn into the lot
  { const p=H.off[Math.floor(H.off.length*0.55)], tex=signTex(120, 160, (c, Wd, Ht)=>{ c.fillStyle="#d8d4c8"; c.fillRect(0, 0, Wd, Ht);
      c.strokeStyle="#1a1a1a"; c.lineWidth=5; rrect(c, 7, 7, Wd-14, Ht-14, 8); c.stroke(); c.fillStyle="#1a1a1a";
      fitHwy(c, "SPEED", Wd*0.74, Ht*0.13, Wd/2, Ht*0.20); fitHwy(c, "LIMIT", Wd*0.74, Ht*0.13, Wd/2, Ht*0.36); fitHwy(c, "25", Wd*0.74, Ht*0.38, Wd/2, Ht*0.68); });
    // (on the ramp's right, -n, its face back toward whoever comes up the ramp)
    const i=H.off.indexOf(p), n=pathSide(H.off, i), q=H.off[i-2], x=p.x-n.x*(RW+1.6), z=p.z-n.z*(RW+1.6), y=Terrain.groundAt(x, z), ry=Math.atan2(q.x-p.x, q.z-p.z);
    bx("metal", 0.07, 2.4, 0.07, x, y+1.2, z, 0.5, 0, "#a3a8aa");
    { const fx=Math.sin(ry), fz=Math.cos(ry); bx("metal", 0.62, 0.82, 0.03, x+fx*0.05, y+2.0, z+fz*0.05, 0.5, ry, "#8d9294");
      signPanel(0.60, 0.80, tex, x+fx*0.085, y+2.0, z+fz*0.085, ry); }
    addCol(x-0.06, x+0.06, z-0.06, z+0.06, y-1, y+2.4); }
})();
