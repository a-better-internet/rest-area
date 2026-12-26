"use strict";
/* REST AREA · 04-terrain.js
   the height field, the clearings, the LOD rings, groundAt
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   4 · TERRAIN — the Allegheny plateau, cut flat for a rest stop
   Northwestern Pennsylvania is a dissected plateau: long wooded ridges
   trending north-east, broad valleys, nothing sharp. The interstate was
   graded through it in a corridor, and the rest area is a pad cut into the
   east side of the cut, with the woods rising behind it.
   ---------------------------------------------------------------------- */

// the road level along the corridor: dead flat past the rest area, then
// riding the country's grain at a few per cent either way
// the ground's outer edge (the outermost ring below, 32 m): west and south as far as it always went, east well past the
// lake and north up the interstate past the road's drawn end
// (GROUND_EDGE, the ground's own edge, is set in 00: the haze (03) fades into the sky against it)
function roadY(z){
  const w=smoothstep(HWY.flat, HWY.flat+520, Math.abs(z));
  if(w<=0) return 0;
  return w*(9.5*Math.sin(z*0.0024+0.4)+5.2*Math.sin(z*0.0061+1.9)-4.1);
}
function roadSlope(z){ return (roadY(z+1)-roadY(z-1))/2; }
// (round 66) how far a ramp's point keeps to the road's grade, 1 on it to 0 three centimetres off it: there its paving
// (08's rampPave, yf) and the ground under it (below) follow the road's own surface across their width, not one height
function gradeW(p){ return 1-smoothstep(0.002, 0.03, Math.abs(p.y-roadY(p.z))); }
// pavement edges: northbound has its wide shoulder on the east (its right),
// southbound on the west (its right); both have a narrow one on the median
const NB_X0=HWY.nb-HWY.lane-HWY.shL, NB_X1=HWY.nb+HWY.lane+HWY.shR;
const SB_X0=HWY.sb-HWY.lane-HWY.shR, SB_X1=HWY.sb+HWY.lane+HWY.shL;

/* ---- the ramps, the service drive, the power line -------------------
   Centre lines, smoothed. The exit leaves the northbound right lane a long
   way south of the lots, the way a deceleration lane does, and arrives at
   the south end of the truck lot; the entrance leaves the north end and
   merges back in. Both are at y = 0, because the road is.            */
const RAMP_EXIT=smoothPath([
  {x:-107.4,z:500},{x:-106.4,z:430},{x:-104.6,z:360},{x:-100.4,z:292},{x:-93.0,z:232},
  {x:-84.6,z:182},{x:-78.6,z:146},{x:-75.6,z:118},{x:-75.0,z:104}], 2.0);
const RAMP_ENTRY=smoothPath([
  {x:-75.0,z:-146},{x:-75.6,z:-170},{x:-78.6,z:-202},{x:-84.6,z:-240},{x:-93.0,z:-284},
  {x:-100.4,z:-338},{x:-104.6,z:-404},{x:-106.4,z:-470},{x:-107.4,z:-540}], 2.0);
/* ---- Edinboro: exit 166 ---------------------------------------------
   Two thirds of a mile north, US 6N crosses over the interstate on a
   bridge, level with farm country that has been cleared and graded flat on
   both sides (EDIN.plain), I-79 in a cut beneath it. A diamond: the
   northbound off-ramp leaves the right lane, climbs along the cut and
   merges into US 6N eastbound; its mirror on the west side takes you from
   US 6N back down onto southbound. North of the road the other two, on to
   northbound and off southbound. US 6N runs out west to where the fields
   end, and east on past them toward the lake (EAST, below; 08b). */
const EDIN=(function(){
  const z=-1200, y=roadY(z)+7.0;                 // the crossroad, level, 7 m over the interstate
  // (the bridge's ends, bw0 and bw1, are on the 8 m ground's lattice past the top of the cut, where it is level)
  const E={z:z, y:y, hw:5.2, rw:2.45, x0:-1600, x1:1470, bw0:-192, bw1:-80, piers:[-167.0, -135.0, -103.2],     // (x1: on east to the lake, EAST below;
           plain:{x0:-890, x1:610, z0:z-260, z1:z+340}};                                                          //  x0: on west to the trailer park, WEST)
  // the northbound off-ramp's centre line, from the highway to the crossroad (x, z from the crossroad)
  const nb=[[-106.4,560],[-104.2,470],[-100.0,380],[-94.0,290],[-87.5,200],[-81.0,120],[-74.0,60],[-63.0,22],
            [-46.0,7.5],[-26.0,3.0],[-6.0,1.8]];
  // along the highway at its grade until it has parted from it (the gore's nose is 185 m or so out), then up to
  // the crossroad's, level for the last 70; climbing any sooner, it would stand on the shoulder's edge in a step
  const mk=(pts, fromHwy)=>{
    const P=smoothPath(pts.map(p=>({x:p[0], z:z+p[1]})), 2.0), L=P[P.length-1].s;
    for(const p of P){ const d=fromHwy ? p.s : L-p.s; p.y=lerp(roadY(p.z), y, smoothstep(190, L-70, d)); }
    return P; };
  E.off=mk(nb, true);
  E.on=mk(nb.slice().reverse().map(p=>[-270-p[0], p[1]]), false);   // the mirror across the median, crossroad first
  // and the other half, north of the crossroad: on to northbound off US 6N between the bridge and the fuel stop's lot,
  // turning off the westbound lane, down the side of the cut and alongside; its mirror off southbound, up onto US 6N
  // westbound. Built crossroad first, then the northbound one along the road's way
  // (shorter than the south pair, so that it is at the highway's grade, alongside, well before the road's drawn end)
  const nn=[[-36,-1.8],[-47,-1.9],[-56.5,-2.6],[-63,-5.4],[-68.5,-10.5],[-72,-18],[-73.8,-29],[-74.6,-44],[-76.2,-62],
            [-79.5,-100],[-84.5,-160],[-91,-220],[-97.5,-270],[-102.5,-310],[-105.4,-345],[-106.4,-380],[-106.4,-430]];
  E.onN=mk(nn, false);
  E.offS=mk(nn.slice().reverse().map(p=>[-270-p[0], p[1]]), true);
  // the fields either side of US 6N, clear of its right of way and the ramps; hedgerows between (07)
  const F=(x0,x1,z0,z1,crop)=>({x0:x0, x1:x1, z0:z+z0, z1:z+z1, crop:crop});
  // (strips a hundred metres or so wide, corn and beans and hay turn about, the way the county farms them;
  //  north of the road the corner by the bridge is the fuel stop's, south a farmstead sits back off the road
  //  with its own pasture behind it: 14k builds both. Field 3 is the hay field with the oak in it. The first
  //  corn field stands back from the road behind the chapel and its churchyard, 14l.)
  E.fields=[F(48,128,-250,-100,"corn"), F(140,248,-250,-16,"soy"), F(260,368,-250,-16,"hay"),
            F(-30,100,16,330,"hay"), F(262,388,16,330,"corn"), F(400,500,16,330,"soy"),
            F(512,600,16,330,"pasture"), F(380,488,-250,-16,"corn"), F(500,600,-250,-16,"hay"),
            F(-322,-214,-250,-16,"soy"), F(-322,-236,16,330,"hay"), F(112,250,140,330,"pasture"),
            // west of the interchange the county's other farms: a vineyard (this is grape country, toward the lake), a
            // pumpkin patch, sunflowers, a Christmas tree farm, each a different look from the corn and beans east
            F(-470,-342,-250,-16,"grape"), F(-610,-482,-250,-16,"sunflower"), F(-748,-622,-250,-16,"xmas"), F(-882,-760,-250,-16,"pumpkin"),
            F(-468,-336,16,330,"pumpkin"), F(-622,-480,16,200,"grape"), F(-764,-634,16,330,"sunflower"), F(-882,-776,16,330,"xmas")];
  E.stand={x:-474, z:z+E.hw+5.5};                                                  // the farm stand by the road, between the pumpkins and the grapes
  E.station={x0:-56, x1:32, z0:z-66, z1:z-E.hw+0.05};                  // the fuel stop's lot, north of the road by the bridge
  E.farm={x0:104, x1:258, z0:z+E.hw+1, z1:z+130};                      // the farmstead, south of it
  E.chapel={x0:50, x1:128, z0:z-96, z1:z-E.hw};                        // the chapel, its lot and its graveyard, north of it
  return E;
})();
/* ---- east along US 6N ---------------------------------------------------
   Past the last field the road goes on east through the woods, past a
   fireworks outlet in its own clearing on the north side (14m), and out into
   the lake country: a street of houses either side of the road, the
   township's park on the shore, and Edinboro Lake opening out north of it,
   most of a mile across to the far woods (14n). Every clearing is graded
   level with the road; the lake's south shore runs straight along the
   street's back lots and wanders everywhere else (Terrain.lakeSD). The
   ground here is its own 4 m ring (RING_EAST), and the canopy its own 8 m
   shell (EAST.can, 07); both land on the coarser lattices round them. */
const EAST=(function(){
  const z=EDIN.z, y=EDIN.y, hw=EDIN.hw;
  return { x0:EDIN.plain.x1, x1:EDIN.x1,
    corr:{x0:EDIN.plain.x1-24, x1:EDIN.x1, z0:z-13, z1:z+13},       // the road's clearing through the woods
    store:{x0:872, x1:966, z0:z-84, z1:z-hw},                         // the fireworks outlet's: its lot and the building, north of the road
    town:{x0:1062, x1:EDIN.x1, z0:z-98, z1:z+66},                     // the street: its houses either side, the park, down to the shore
    woods:{x0:1062, x1:EDIN.x1, z0:z+66, z1:z+136},                   // the woods behind the south side's back yards (14v), walled at z1
    park:{x0:1238, x1:1372, z0:z-98, z1:z-hw},                        // the lake park, north of the road
    shore:z-96,                                                       // the lake's edge behind the street
    wy:y-2.6,                                                         // the water
    lake:{x0:980, x1:2260, z0:-2090, z1:z-96, r:190},                 // a rounded oblong, wandering off the street
    can:{x0:640, x1:1984, z0:-1504, z1:-896},                         // the 8 m canopy over it all (on the 32 m lattice; round 67: to 1984, past the woods behind the library)
    noPole:[[716, 748]],                                              // where the wires along the road keep out (14m, 14n; 14y): the road north's mouth
    // Hollow Road, north off US 6N into the woods between the farms and the fireworks outlet, and Edinboro Beer's drive-thru
    // on it (14mb): the road's clearing, the distributor's lot's, the road's centre line and where it runs off the map
    beer:{rx:732, end:-1914, road:{x0:721, x1:743, z0:-1940, z1:z-13}, lot:{x0:733, x1:812, z0:-1316, z1:-1250}},
    // (round 59) and on past the apartments: the road bends east at its old end (round a 15 m curve from z -1914) and runs along
    // the foot of the mountain (run, its clearing) to Hollow Road Bait & Tackle on the shore north of the Dive (bait), with the
    // head shop's lot off its south side (head). path: the road's centre line from the bend on; each place's mouth on the run
    north:{run:{x0:721, x1:912, z0:-1940, z1:-1918}, cz:-1929, bend:{x:747, z:-1914, r:15},
           bait:{site:{x0:905, x1:990, z0:-1986, z1:-1922}, mouth:{x0:905, x1:912}, level:{x0:905, x1:951, z0:-1966, z1:-1922}},
           head:{site:{x0:760, x1:815, z0:-1918, z1:-1886}, mouth:{x0:776, x1:790}}},
    // and a third of a kilometre on up it, east of the road, the Edinboro Pretzel Company's works (14mc): its clearing, graded
    // level, and the 8 m canopy over the woods round it (on the 32 m lattice)
    pretz:{site:{x0:743, x1:892, z0:-1652, z1:-1496}, mouth:{z0:-1552, z1:-1536},
           // the trail from the works' back fence east through the woods to a clearing on the shore, and that clearing
           trail:smoothPath([{x:884,z:-1544.4},{x:886,z:-1560},{x:888.5,z:-1575},{x:890.5,z:-1588},{x:892,z:-1600},{x:899,z:-1596},{x:906,z:-1599},{x:913,z:-1605},{x:919,z:-1604},{x:925,z:-1600}], 1.5),
           woods:{x0:892, x1:924, z0:-1622, z1:-1580}, lake:{x0:922, x1:972, z0:-1628, z1:-1576}},
    // and up the road past the works, the office park (14md): its clearing, graded, out to the shore so the lake opens behind it
    office:{site:{x0:743, x1:990, z0:-1862, z1:-1690}, mouth:{z0:-1782, z1:-1766},
            level:{x0:743, x1:938, z0:-1862, z1:-1690}},                   // (the lot, the buildings and the plaza: held level, clear of the bank's slope down to the lake)
    // and past it on the shore, the Lakeside Dive (14mf): its clearing, graded, joined to the park's north edge
    dive:{site:{x0:905, x1:990, z0:-1922, z1:-1862}},
    // and down the coast, between the pretzel works and the beer distributor, Hollow Run Marina (14mg): the marina on the shore, and its drive in
    // through the woods off Hollow Road (where the road's east wall and edge line open)
    marina:{site:{x0:858, x1:975, z0:-1474, z1:-1350}, drive:{x0:743, x1:860, z0:-1390, z1:-1376}, mouth:{z0:-1390, z1:-1376}},      // (south of the guardrail where the road crosses Hollow Run)
    // and on the west side of the road across from the office park, Hollow Road Books (14mh): its clearing, graded, and the drive's mouth
    books:{site:{x0:668, x1:721, z0:-1852, z1:-1806}, mouth:{z0:-1832, z1:-1820}},
    apts:{site:{x0:668, x1:721, z0:-1879.5, z1:-1852}, mouth:{z0:-1869, z1:-1861}},
    // (round 55) and Laurel Court (14mi's second building), back down the road toward the way in, past Ridge Lane's mouth: it
    // meets the lane along its south side, the road along its east
    apts2:{site:{x0:668, x1:721, z0:-1792, z1:-1754}, mouth:{z0:-1776, z1:-1768}},
    pcan:{x0:640, x1:1056, z0:-2224, z1:-1504},
    ccan:{x0:1056, x1:1472, z0:-2224, z1:-2016},                     // (round 63: the 8 m canopy over Maple Cove's woods)
    // Ridge Lane (14mj): in off Hollow Road south of the bookstore, west along its south side (ew), then north behind the
    // bookstore and the apartments (ns) to the trailhead lot; Hollow Ridge Trail from the lot's west edge (head) up through
    // its woods (woods, walled round) to the overlook (look). The trail itself is laid out below, once the ground's grading is
    // known (EAST.lane.trail), and the ground and the canopy round it are their own finer patches (RING_TRAIL, tcan)
    lane:{mouth:{z0:-1803, z1:-1793}, ew:{x0:648, x1:722, z0:-1804, z1:-1792}, ns:{x0:644, x1:668, z0:-1881, z1:-1792},
          lot:{x0:646, x1:666, z0:-1879, z1:-1864}, head:{x:645.5, z:-1871.5}, woods:{x0:320, x1:646, z0:-2192, z1:-1792}, look:{x:515, z:-1915}, summit:{x:400, z:-2112}},
    tcan:{x0:288, x1:640, z0:-2224, z1:-1760} };
})();
// (round 59) the road's centre line from the old end round the bend and east along the run (14md paves it, 14mk lines and walls it)
{ const N=EAST.north, b=N.bend, P=[{x:732, z:-1880}]; for(let k=0;k<=12;k++){ const a=Math.PI+k/12*Math.PI/2; P.push({x:b.x+Math.cos(a)*b.r, z:b.z+Math.sin(a)*b.r}); }
  P.push({x:N.bait.mouth.x1, z:N.cz}); N.path=P;
  // (round 60) and a second turn north off the run, short of the bait shop: a lane up past the bait shop's woods that turns
  // east round a 12 m curve into the Saffron Lantern's lot (14ml), its site north of the bait shop's out to the shore.
  // road: the lane's clearing; site: the restaurant's ground; level: its lot, building and patio, held level with the road
  const C={road:{x0:872, x1:888, z0:-1990, z1:-1940}, site:{x0:872, x1:990, z0:-2050, z1:-1986}, level:{x0:872, x1:966, z0:-2048, z1:-1988},
           mouth:{x0:872, x1:888}, cx:880, turn:{x:892, z:-1990, r:12}}, Q=[{x:C.cx, z:N.cz}, {x:C.cx, z:-1960}];
  for(let k=0;k<=10;k++){ const a=Math.PI+k/10*Math.PI/2; Q.push({x:C.turn.x+Math.cos(a)*C.turn.r, z:C.turn.z+Math.sin(a)*C.turn.r}); }
  Q.push({x:906, z:C.turn.z-C.turn.r}); C.path=Q; N.curry=C;
  /* (round 61) and on north past the Saffron Lantern: the lane runs on straight where it turned into the restaurant's lot,
     along the restaurant's west lawn, and turns east round an 18 m curve behind its kitchen to Lakeshore Fun Park, on the
     low ground by the water (14ml). road: the lane's two strips; site: the park's ground (its west edge short of the hill,
     which stays a wooded backdrop); level: what is held level with the road; lot, shack, pool (the bumper boats' basin,
     holed on RING_PRETZ's 4 m lattice: FUN_HOLES), cages (the batting cages), track (the go-karts' centre line, closed) */
  const F={road:[{x0:872, x1:888, z0:-2050, z1:-1990},{x0:880, x1:930, z0:-2070, z1:-2054}], site:{x0:915, x1:1052, z0:-2158, z1:-2050},
           level:{x0:922, x1:1046, z0:-2154, z1:-2074}, lot:{x0:924, x1:962, z0:-2090, z1:-2064}, shack:{x0:966, x1:984, z0:-2094, z1:-2078},
           pool:{x0:992, x1:1036, z0:-2100, z1:-2080}, cages:{x0:996, x1:1014.6, z0:-2136, z1:-2110}, turn:{x:898, z:-2044, r:18},
           picnic:{x0:996, x1:1032, z0:-2076, z1:-2068}},
        R=[{x:C.cx, z:-1990}, {x:C.cx, z:-2044}];
  for(let k=0;k<=12;k++){ const a=Math.PI-k/12*Math.PI/2; R.push({x:F.turn.x+Math.cos(a)*F.turn.r, z:F.turn.z-Math.sin(a)*F.turn.r}); }
  R.push({x:930, z:-2062}); F.path=R;
  // the track: a kidney with a hairpin, run anticlockwise seen from above, its corners eased (closed Catmull-Rom, a point every metre)
  { const K=[[936,-2104],[958,-2104],[980,-2104],[986,-2112],[985,-2125],[976,-2130],[966,-2127],[958,-2132],[958,-2141],[952,-2147],[938,-2147],[930,-2140],[930,-2112]], n=K.length, out=[];
    const cr=(a, b, c, d, t)=>0.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
    for(let i=0;i<n;i++){ const a=K[(i-1+n)%n], b=K[i], c=K[(i+1)%n], d=K[(i+2)%n], L=Math.hypot(c[0]-b[0], c[1]-b[1]), m=Math.max(2, Math.round(L));
      for(let j=0;j<m;j++){ const t=j/m; out.push({x:cr(a[0], b[0], c[0], d[0], t), z:cr(a[1], b[1], c[1], d[1], t)}); } }
    let s=0; out.forEach((p, i)=>{ if(i) s+=Math.hypot(p.x-out[i-1].x, p.z-out[i-1].z); p.s=s; }); out.len=s+Math.hypot(out[0].x-out[out.length-1].x, out[0].z-out[out.length-1].z);
    F.track=out; F.tw=3.6; }
  N.fun=F;
  /* (round 63) and on east along the shore past the fun park, Maple Cove Cabins (14mn): a row of small cabins facing the
     water over a lawn, a concrete walk on a shore wall in front of them (wz: the wall's lake face), a dock, larger lodges in
     a second row, the office and its lot at the west end. lane: the drive in, off the fun park's road, south along its west
     side (w) and east along behind it (s) to the cabins' own drive (drive) and lot (lot). The cabins and the lot are held
     level with the road; the lawn falls to the walk (wy, over the water by a metre and a bit) in front of them. */
  N.cove={site:{x0:1046, x1:1300, z0:-2200, z1:-2068}, level:{x0:1052, x1:1294, z0:-2194, z1:-2116},
          front:{x0:1100, x1:1292}, wz:-2104.6, wk:-1.3,
          lane:{c:{x0:909, x1:915, z0:-2072, z1:-2064}, w:{x0:909, x1:915, z0:-2172, z1:-2064}, s:{x0:909, x1:1060, z0:-2172, z1:-2165}},
          drive:{x0:1052, x1:1290, z0:-2172, z1:-2165}, lot:{x0:1054, x1:1094, z0:-2192, z1:-2172}};
}
/* (round 67, phase 12) Loon Point, east of Maple Cove: a capsule of land from the shore out to a rounded tip, its ground held at
   `y` (a low granite shelf over the water). lakeSD takes it out of the lake (`sd`, negative on the point), so the bed, the
   shore band and the bank all follow it. The keeper's cottage stands on `pad` at the root, the meadow round it and the point is
   clear (siteDist), and the woods behind (`woods`) are real trees (14mp), the shell held low over them (07) */
EAST.point={a:{x:1347, z:-2098}, b:{x:1382, z:-2043}, r:11, y:EAST.wy+2.4,
  pad:{x0:1336, x1:1356, z0:-2124, z1:-2104}, meadow:{x0:1294, x1:1370, z0:-2130, z1:-2090}, woods:{x0:1294, x1:1462, z0:-2192, z1:-2088},
  tower:{x:1378.5, z:-2049.0}};
EAST.point.sd=(x, z)=>{ const P=EAST.point, ax=P.b.x-P.a.x, az=P.b.z-P.a.z, t=Math.max(0, Math.min(1, ((x-P.a.x)*ax+(z-P.a.z)*az)/(ax*ax+az*az)));
  return Math.hypot(x-P.a.x-ax*t, z-P.a.z-az*t)-P.r; };
// the bumper boats' basin, let into the 4 m ground (14ml's coping covers the hole's edges)
const FUN_HOLES=[Object.assign({bare:true}, EAST.north.fun.pool)];
// (round 61) Lake Street on east past its old end at x 1470: through a cut, under a ridge in a tunnel (the bore p0..p1,
// its band z0..z1, the roof's top at top), and out into a clearing graded level with the road, kept for building on
// later. box: the whole of it, walled round its outside; ridge: the hill brought up over the bore; appW / appE: the
// cuts down to the road at either portal; clear: the clearing; xr: where the road ends, at a turnaround; lib: the middle
// of the Ainsworth Free Library (14mo), at the street's end past the turnaround, facing west down it
// (round 67, phase 8: the library was moved from the north side of the street to its end, square to the bore's line, so
//  it faces you as you come out of the east portal. The road still ends at 1820; the clearing, the box and its walls,
//  the 4 m ground and the 8 m canopy were taken further east for its grounds, a walk round the back of them, and
//  woods five rows deep between that walk and the world's wall at box.x1)
EAST.tun={p0:1632, p1:1740, z0:-1212, z1:-1188, hw:6.2, H:5.6, xr:1820, top:EDIN.y+6.25,
  box:{x0:1470, x1:1938, z0:-1262, z1:-1142}, ridge:{x0:1644, x1:1728, z0:-1262, z1:-1140},
  appW:{x0:1440, x1:1628, z0:-1207, z1:-1193}, appE:{x0:1744, x1:1756, z0:-1207, z1:-1193},
  clear:{x0:1756, x1:1900, z0:-1252, z1:-1148}, lib:{x:1870, z:-1200}};
// (round 63: the whole of it a hundred metres further east than round 61 put it, so the cut runs a good way through the
//  woods past the brewery and the coffee house before the portal)
// the tunnel's ground: a 4 m ring east of RING_EAST's, holed at each portal (the headwalls fill the holes); its border is
// stitched to the 16 m ground round it, so no sliver of sky opens along the seam on the slopes
const RING_TUN={x0:1472, x1:1952, z0:-1296, z1:-1136};             // (round 67: to 1952, past the wall at box.x1 1938 and the woods inside it)
const TUN_HOLES=[{x0:1628, x1:1632, z0:-1212, z1:-1188, bare:true}, {x0:1740, x1:1744, z0:-1212, z1:-1188, bare:true}];

/* ---- west along US 6N -----------------------------------------------------
   Past the west fields the road goes on into the woods and comes to French Creek Pines, a campground and trailer
   park in a clearing on the south side: a gravel lane through it with the trailers on their lots either side, and the
   community hall by the way in, with its lounge in the basement. The clearing is graded level with the road, and the
   ground here is its own 4 m ring (RING_WEST), holed under the hall; the canopy its own 8 m shell (WEST.can, 07). 14z
   builds the park. */
const WEST=(function(){
  const z=EDIN.z, hw=EDIN.hw;
  return { x0:EDIN.x0, x1:EDIN.plain.x0,
    corr:{x0:EDIN.x0, x1:EDIN.plain.x0+24, z0:z-13, z1:z+13},         // the road's clearing through the woods
    park:{x0:-1240, x1:-960, z0:z+hw+3, z1:z+150},                     // the park, south of the road
    hall:{x0:-1132, x1:-1112, z0:-1184, z1:-1172},                     // the community hall, by the way in (on RING_WEST's 4 m lattice)
    lane:z+50, gate:-1100,                                             // the park's lane, and the drive in from the road
    ranch:{x0:-1484, x1:-1392, z0:z+hw+3, z1:-1100},                   // the stone ranch house's lot, further on, in the woods (14z2)
    can:{x0:-1632, x1:-512, z0:-1504, z1:-896} };                      // the 8 m canopy over it all (on the 32 m lattice)
})();
/* ---- the weigh station ----------------------------------------------------
   A mile north of the US 6N bridge, on the northbound side, where the road
   runs level along the bottom of a long valley: the off-ramp parts from the
   right lane and swings east to two lanes alongside, the scale lane past the
   scale house and the bypass lane beside it; past the scale the two come
   together and the on-ramp swings back to merge. East of the scale lane an
   apron where trucks are pulled over for a look. All of it at the road's own
   grade (roadY), level across. 08w paves it and signs it; 14w builds the
   scale house and runs it. */
const WEIGH=(function(){
  const mk=(pts)=>{ const P=smoothPath(pts.map(p=>({x:p[0], z:p[1]})), 2.0); for(const p of P) p.y=roadY(p.z); return P; };
  const W={lx:-71.25, lw:4.5,                                             // the lanes' middle; each lane's width
           z0:-2900, z1:-3008,                                            // where the lanes begin and end
           scale:{x:-69.0, z0:-2950, z1:-2928, w:3.6},                    // the scale deck in the scale lane
           house:{x0:-64.2, x1:-54.2, z0:-2946, z1:-2934},                // the scale house beside it
           shed:{x0:-60, x1:-56, z0:-2918, z1:-2914},                     // the utility shed well out back (on RING_WEIGH's 2 m lattice: the ground is holed under it)
           den:{x0:-65.0, x1:-50.4, z0:-2922.8, z1:-2908.4},              // the room under it, down the stair inside it (half a lot out under the yard round it)
           apron:{x0:-66.5, x1:-38, z0:-3004, z1:-2962},                  // the inspection apron east of the lane
           yard:{x0:-38, x1:-4, z0:-3012, z1:-2958},                      // the inspection garage's yard east of the apron (14w2), and its building
           garage:{x0:-33.25, x1:-10.0, z0:-3002, z1:-2974},
           oos:{x0:-34, x1:-10, z0:-2958, z1:-2922},                      // the out-of-service lot south of it: gravel, rigs held there
           pad:{x0:-76.5, x1:-2, z0:-3012, z1:-2894}};                    // everything paved, for the ground and the woods
  // (round 66: each straight along the lanes' middle where the station's paving takes it over, so its lines meet the
  //  station's own there. The off-ramp came in at a slant and its lines ran half a metre off the station's)
  W.off=mk([[-106.4,-2560],[-106.0,-2620],[-104.6,-2680],[-101.8,-2735],[-97.2,-2780],[-90.6,-2816],[-83.4,-2843],[-77.2,-2865],[-73.2,-2884],
            [-71.5,-2893],[-71.25,-2899],[-71.25,-2904]]);
  W.on=mk([[-71.25,-3004],[-71.25,-3014],[-71.9,-3038],[-74.6,-3072],[-80.2,-3104],[-87.4,-3132],[-94.6,-3160],[-100.2,-3192],[-103.8,-3228],[-105.8,-3268],[-106.4,-3310],[-106.4,-3352]]);
  return W;
})();
/* ---- exit 168: the hotel ---------------------------------------------
   Half a mile on past the weigh station, the last exit on the map. The lane
   the weigh station's on-ramp merges into runs on as an auxiliary lane to
   the off-ramp, which parts from the road and swings east up onto a pad cut
   level into the hills (the valley's floor is low there, so the pad stands
   a few metres over the road at its south end). On it an extended-stay
   hotel in red brick, four storeys under a hipped roof with cream gables, a
   porte-cochere over the drive at its lobby, its lots round it and the
   pool behind (14w3). The on-ramp climbs from the pad's north end on the
   road's rising grade and merges before the crest. 08h paves and signs it.
   (bar: the main block, 24 bays of 4.2 m along z; lobby: the double-height
   block on its front; pool: the courtyard behind) */
const HOTEL=(function(){
  const y=-14.0;
  const H={y:y, pad:{x0:-82, x1:32, z0:-3796, z1:-3608},
           bar:{x0:-30.0, x1:-10.8, z0:-3752.0, z1:-3651.2},
           lobby:{x0:-40.0, x1:-30.0, z0:-3714.2, z1:-3689.0},
           pool:{x0:-8.0, x1:14.0, z0:-3726.0, z1:-3677.0},
           // (round 64) the utility's substation in a clearing in the woods behind the hotel, and the gravel lane out to it
           sub:{x0:42.0, x1:62.0, z0:-3758.0, z1:-3732.0}, lane:{x0:30.0, x1:43.0, z0:-3746.6, z1:-3742.6},
           cut:{x0:60.0, x1:128.0, z0:-3749.0, z1:-3741.0}};          // (the line's cut, east from the yard through the woods)
  // the ramps' profiles: at the road's grade while alongside it, level once on the pad, and between them a curve with no
  // kink at either end (where it leaves the road its slope is the road's own along it)
  // (round 66: at the road's grade until its near edge is past the gore's nose, 3.6 m out from the road's paving. It used to
  //  climb as soon as its middle was off the shoulder, and the off-ramp's gore stood a metre and more over the road as a ledge)
  const mk=(pts, fromHwy)=>{
    const P=smoothPath(pts.map(p=>({x:p[0], z:p[1]})), 2.0), Q=fromHwy ? P : P.slice().reverse();
    let s=0; Q.forEach((p,i)=>{ if(i) s+=Math.hypot(p.x-Q[i-1].x, p.z-Q[i-1].z); p.d=s; });
    let iA=0; while(iA+1<Q.length && Q[iA+1].x<HWY.nb+6.6+6.3) iA++;
    let iB=Q.findIndex(p=>p.x>H.pad.x0+1 && p.z>H.pad.z0+1 && p.z<H.pad.z1-1); if(iB<0) iB=Q.length-1;
    const A=Q[iA], yA=roadY(A.z), mA=iA>0 ? (roadY(A.z)-roadY(Q[iA-1].z))/Math.max(0.1, A.d-Q[iA-1].d) : 0, L=Math.max(1, Q[iB].d-A.d);
    Q.forEach((p,i)=>{ if(i<=iA){ p.y=roadY(p.z); return; } if(i>=iB){ p.y=y; return; }
      const t=(p.d-A.d)/L, t2=t*t, t3=t2*t;
      p.y=(2*t3-3*t2+1)*yA+(t3-2*t2+t)*L*mA+(-2*t3+3*t2)*y; });
    return P; };
  // (round 66: it parts from the road sooner and more steadily, so its gore is laid out at the road's grade and it still has
  //  seventy metres to climb to the pad)
  H.off=mk([[-106.4,-3462],[-106.0,-3476],[-104.9,-3492],[-103.3,-3508],[-101.4,-3524],[-99.3,-3540],[-96.9,-3556],[-94.0,-3572],
            [-90.3,-3587],[-86.6,-3598],[-82.4,-3605.4],[-78.0,-3610.8],[-73.6,-3616],[-69.0,-3622],[-66.6,-3628],[-66.0,-3636]], true);
  H.on=mk([[-66.0,-3778],[-66.0,-3788],[-66.8,-3798],[-69.0,-3807],[-72.8,-3815],[-78.0,-3823],[-84.2,-3832],[-90.4,-3843],
           [-96.0,-3855],[-100.6,-3867],[-103.8,-3880],[-105.7,-3893],[-106.4,-3906],[-106.4,-3920]], false);
  return H;
})();
// the drive up to the substation: off the north end of the car lot, east
// through the trees, climbing a couple of metres to the compound's gate
const DRIVE=smoothPath([
  {x:-26.3,z:-141.6,y:0},{x:-22,z:-142.2,y:0},{x:-12,z:-145.4,y:0},{x:4,z:-151,y:0.35},{x:22,z:-154,y:1.05},
  {x:38,z:-159,y:1.85},{x:52,z:-166,y:2.45},{x:60.5,z:-169,y:SITE.sub.y}], 2.0);
// a cleared right-of-way north from the compound, poles every ninety metres
// (H: the height of its poles, the 0.8 m set in the ground included: 12 builds them, 14s taps the line off one)
const POWER={x0:84, z0:-184, x1:136, z1:-1500, H:18.5};
// the radio station (14s2): its pad cut into the foot of the rise north of the substation, and its tower on the hill behind,
// a level ring round the tower's base; the feed line between them a cut through the trees
const RADIO={pad:{x0:-6, x1:48, z0:-1500, z1:-1458}, tower:{x:100, z:-1522}, ty:undefined,
             feed:{x0:27, z0:-1483, x1:85, z1:-1511.6},
             walk:{x0:-30, x1:178, z0:-1602},
             guys:[Math.PI/3, Math.PI, Math.PI*5/3], gr:66,
             hut:{x0:79.5, x1:94.5, z0:-1520.5, z1:-1508.5}};                      // (the tuning house and the shelter under the ground west of it, 14s3: level)                       // (the tower's guys: bearings from north, clockwise, and how far out)                     // (the ground you may walk: 07 opens the fields' north wall round it)
/* ---- the back woods: a path, and a camp at the end of it ---------------
   Behind the building a path the kids have worn runs east off the loop walk,
   a quarter of a kilometre through the trees to a clearing where somebody
   keeps a fire ring. Nobody graded either: the path rides the ground as it
   lies, and only the clearing is a little levelled, the way feet and fires
   level a place. 14d puts the camp in it. */
const CAMP={x:286, z:52, r:9.5, y:0};
/* and further in, north-east of the fire and past where anybody goes, a
   house nobody has lived in for thirty-odd years, in what is left of its
   yard: a slight clearing the woods are taking back. 14f builds it. The
   house box is its footprint and porch; its floor is levelled, the yard
   is not. The old two-track to it comes in from the north. */
const HOMESTEAD={x:312, z:160, r:17, y:0, box:{x0:312-7.2, x1:312+7.2, z0:160-8.0, z1:160+5.8}};
/* east of the building, past the loop walk and the two spruces on the lawn,
   the maintenance garage: a block building on a gravel yard, graded level
   with the pad, and a gravel track out of the back corner of the yard,
   through a pipe gate and away south-east through the woods to the township
   road. Well clear of the pet area, which is south of it across the lawn.
   14g builds it; 14h is the custodian who works out of it. The track rides
   the ground as it lies, smoothed along its length and level across it. */
const GARAGE={x0:32.5, x1:41.5, z0:24.0, z1:38.0, y:0, yard:{x0:23.5, x1:42.5, z0:18.5, z1:45.0}};
const SERVICE=smoothPath([
  {x:40.5,z:43.5},{x:48,z:47.5},{x:57,z:54},{x:65,z:64},{x:72,z:78},{x:79,z:97},{x:86,z:122},
  {x:93,z:152},{x:99,z:184},{x:104,z:218},{x:108,z:252},{x:110.5,z:276},{x:110.5,z:298}], 2.0);
// where it ends: a gravel turnaround in the woods, a gate across the old track on, the game lands past it (13c)
const TURN={x:110.5, z:304.5, r:7.5};
const TRAIL=smoothPath([
  {x:18.5,z:1.5},{x:24,z:3.5},{x:34,z:5.2},{x:48,z:8.5},{x:62,z:7.2},{x:78,z:4.6},{x:94,z:7.2},
  {x:110,z:12.4},{x:126,z:13.2},{x:142,z:10.2},{x:158,z:12.2},{x:174,z:18.2},{x:190,z:24},
  {x:206,z:27.2},{x:222,z:31.4},{x:238,z:36.2},{x:254,z:41.2},{x:267,z:46},{x:278,z:49.6}], 2.0, true);
/* ---- water in, water out -------------------------------------------
   No city water or sewer comes out this far. The water comes up a well
   into a pressure tank in a little block well house (WELLH) west of the
   service track. From there it is pumped up into a steel tank on a short
   tower on the rise above (WTOWER), which gives the building its pressure.
   What goes down the drains runs by gravity under the lawn to a small
   treatment plant in a fenced compound (WWTP) downhill from everything,
   east of the track. The cleaned water goes out a pipe into the creek in
   the bottom of the woods (CREEK, upstream to down: off the hills to the
   south, past the plant and away east). 13c builds them. The tracks to
   all three ride the ground smoothed along their length and level across
   it, as the service track does. */
const WWTP={x0:118, x1:160, z0:90, z1:128, y:0.3, gate:{x:118, z0:105.0, z1:107.9}};
const WELLH={x0:65.6, x1:68.8, z0:97.6, z1:101.2, y:4.15};
const WTOWER={x:70, z:140, y:5.7};
const PLANT_TRACKS=[
  smoothPath([{x:86.4,z:121.6},{x:96,z:116},{x:106,z:110.6},{x:113.5,z:107.2},{x:120.5,z:106.45}], 2.0),   // the spur down to the gate
  smoothPath([{x:79.6,z:97.4},{x:74.5,z:98.4},{x:69.6,z:99.4}], 1.5),                                       // a path to the well house
  smoothPath([{x:88.4,z:129.0},{x:81,z:133.5},{x:74.6,z:138.2}], 1.5)];                                     // and to the tower
const CREEK=smoothPath([{x:175,z:380},{x:173,z:330},{x:171,z:296},{x:170,z:262},{x:168,z:232},{x:167,z:204},{x:171,z:176},{x:178,z:148},{x:182,z:120},{x:190,z:96},
  {x:210,z:84},{x:240,z:92},{x:272,z:104},{x:306,z:114},{x:340,z:120},{x:376,z:124},{x:412,z:128},{x:450,z:134}], 3.0);

const Terrain=(function(){
  const fract=x=>x-Math.floor(x);
  const hash=(x,y)=>fract(Math.sin(x*127.1+y*311.7)*43758.5453123);
  function vnoise(x,y){
    const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi;
    const a=hash(xi,yi), b=hash(xi+1,yi), c=hash(xi,yi+1), d=hash(xi+1,yi+1);
    const u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);
    return a*(1-u)*(1-v)+b*u*(1-v)+c*(1-u)*v+d*u*v;
  }
  function fbm(x,y,o){ let f=0,a=0.5,fr=1; for(let i=0;i<(o||5);i++){ f+=a*vnoise(x*fr,y*fr); fr*=2; a*=0.5; } return f; }

  // the country before anyone graded it
  function natural0(x,z){
    const d=Math.hypot(x+30, z+20);
    const amp=0.30+0.70*smoothstep(60,900,d);
    let h=(fbm(x*0.0031+11, z*0.0031+5)-0.5)*74
         +(fbm(x*0.011+3,  z*0.011+9)-0.5)*15
         +(fbm(x*0.043,    z*0.043, 3)-0.5)*2.2;
    // the plateau's grain: long ridges trending north-east
    const rq=(x*0.62+z*0.78)*0.0042 + fbm(x*0.0021+4, z*0.0021+2, 3)*2.2;
    h += Math.sin(rq*6.283)*17*smoothstep(160,760,d);
    // and out past a mile or so the plateau's ridges stand up into the hills that close the horizon all round: from
    // the lake, mountains across the water; from Edinboro's fields, hills behind the woods. Ridged noise gives them
    // crests and gullies. The interstate goes out through them in a valley of its own, and none of them comes up
    // within a couple of hundred metres of the lake's shore. At the very edge they come down again, so that the last
    // crests, faded all the way to the horizon's colour, do not stand up pale over the blue ones in front like snow
    // (the last crests come down over the last two hundred metres before the ground's own edge, GROUND_EDGE: out past the
    //  lake to the east and up the interstate to the north it runs on well past the square they used to close)
    const e=Math.max(Math.abs(x+30), Math.abs(z+20)), G=GROUND_EDGE, ge=Math.min(x-G.x0, G.x1-x, z-G.z0, G.z1-z);
    let rim=smoothstep(1300, 2150, e)*(1-0.6*(1-smoothstep(-20, 170, ge)));
    if(rim>0){ rim*=smoothstep(110, 520, Math.abs(x-(HWY.nb+HWY.sb)/2))*smoothstep(10, 240, lakeSD(x,z));
      const rr=1-Math.abs(2*fbm(x*0.0016+31, z*0.0016+17, 4)-1), gl=1-Math.abs(2*fbm(x*0.0062+5, z*0.0062+13, 3)-1), sp=fbm(x*0.013+9, z*0.013+1, 2);
      h+=rim*(55+100*rr*rr+(gl-0.55)*62+(sp-0.5)*18)/Math.max(amp, 0.3); }
    return h*amp;
  }
  const NAT0=natural0(-30,-20);
  const natural=(x,z)=>natural0(x,z)-NAT0*(1-smoothstep(200,700,Math.hypot(x+30,z+20)));
  CAMP.y=natural(CAMP.x, CAMP.z);
  HOMESTEAD.y=natural(HOMESTEAD.x, HOMESTEAD.z);

  function boxDist(B,x,z){
    return Math.hypot(Math.max(B.x0-x, 0, x-B.x1), Math.max(B.z0-z, 0, z-B.z1));
  }
  // a signed distance to a box: negative inside
  function boxSD(B,x,z){
    const dx=Math.max(B.x0-x, x-B.x1), dz=Math.max(B.z0-z, z-B.z1);
    return dx>0||dz>0 ? Math.hypot(Math.max(dx,0),Math.max(dz,0)) : Math.max(dx,dz);
  }
  const pathBox=(P,pad)=>{
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(const p of P){ x0=Math.min(x0,p.x); x1=Math.max(x1,p.x); z0=Math.min(z0,p.z); z1=Math.max(z1,p.z); }
    return {x0:x0-pad, x1:x1+pad, z0:z0-pad, z1:z1+pad};
  };
  const EXIT_B=pathBox(RAMP_EXIT,60), ENTRY_B=pathBox(RAMP_ENTRY,60), DRIVE_B=pathBox(DRIVE,40), TRAIL_B=pathBox(TRAIL,16),
        SERV_B=pathBox(SERVICE,12);
  const SUBPAD={x0:SITE.sub.x0-8, x1:SITE.sub.x1+8, z0:SITE.sub.z0-8, z1:SITE.sub.z1+8};
  const EOFF_B=pathBox(EDIN.off,16), EON_B=pathBox(EDIN.on,16), EONN_B=pathBox(EDIN.onN,16), EOFFS_B=pathBox(EDIN.offS,16);
  const WOFF_B=pathBox(WEIGH.off,16), WON_B=pathBox(WEIGH.on,16);
  const HOFF_B=pathBox(HOTEL.off,16), HON_B=pathBox(HOTEL.on,16);
  const CREEK_B=pathBox(CREEK,12), PT_B=PLANT_TRACKS.map(P=>pathBox(P,8));

  // pull h towards level y with full weight inside `half` and none past half+blend
  const toward=(h,y,d,half,blend)=>{ const t=smoothstep(half, half+blend, d); return y+(h-y)*t; };
  // the lake's edge: a signed distance, negative over the water. Straight along the street's back lots (and round
  // the corner at its west end); further off it wanders by thirty metres either way
  function lakeSD(x,z){
    const L=EAST.lake;
    if(x<L.x0-420 || z>L.z1+420) return 1e9;
    const cx=(L.x0+L.x1)/2, cz=(L.z0+L.z1)/2, hx=(L.x1-L.x0)/2-L.r, hz=(L.z1-L.z0)/2-L.r;
    const qx=Math.abs(x-cx)-hx, qz=Math.abs(z-cz)-hz;
    const d=Math.hypot(Math.max(qx,0), Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-L.r;
    return Math.max(d+(fbm(x*0.005+21, z*0.005+4, 3)-0.5)*110*smoothstep(20, 140, boxDist(EAST.town,x,z)), -EAST.point.sd(x,z));   // (and Loon Point out of it, round 67)
  }

  function baseHeight(x,z){
    let h=natural(x,z);
    // Edinboro's farmland, graded level with the crossroad
    const pd=boxDist(EDIN.plain,x,z);
    if(pd<60) h=toward(h, EDIN.y, pd, 0, 60);
    // east along US 6N: the country lies lower and flatter toward the lake, and every clearing is level with the road
    { const ed=Math.min(boxDist(EAST.corr,x,z), boxDist(EAST.store,x,z), boxDist(EAST.town,x,z), boxDist(EAST.beer.road,x,z), boxDist(EAST.beer.lot,x,z), boxDist(EAST.pretz.site,x,z),
        boxDist(EAST.pretz.lake,x,z), boxDist(EAST.office.site,x,z), boxDist(EAST.dive.site,x,z), boxDist(EAST.marina.site,x,z), boxDist(EAST.marina.drive,x,z), boxDist(EAST.books.site,x,z), boxDist(EAST.apts.site,x,z), boxDist(EAST.apts2.site,x,z),
        boxDist(EAST.lane.ew,x,z), boxDist(EAST.lane.ns,x,z), boxDist(EAST.north.run,x,z), boxDist(EAST.north.bait.site,x,z), boxDist(EAST.north.head.site,x,z), boxDist(EAST.north.curry.road,x,z), boxDist(EAST.north.curry.site,x,z),
        boxDist(EAST.north.fun.road[0],x,z), boxDist(EAST.north.fun.road[1],x,z), boxDist(EAST.north.fun.site,x,z),
        boxDist(EAST.north.cove.lane.w,x,z), boxDist(EAST.north.cove.lane.s,x,z), boxDist(EAST.north.cove.site,x,z));
      if(ed<420) h=EDIN.y+(h-EDIN.y)*(0.3+0.7*smoothstep(30, 420, ed));
      if(ed<50) h=toward(h, EDIN.y, ed, 0, 46);
      // the lake: its bed shelving off the shore to six metres; the banks brought down to the water, and never under it.
      // Behind the street the yards and the park stay level for fifty metres, then run gently down to the water
      const ls=lakeSD(x,z);
      if(ls<0) h=Math.min(h, EAST.wy-0.45-Math.min(-ls*0.10, 5.5));
      else if(ls<260){ const lo=EAST.wy+0.32, run=lerp(50, 70, smoothstep(0, 40, boxDist(EAST.town,x,z)));
        if(h>lo && ls<90) h=lo+(h-lo)*smoothstep(0, run, ls);
        h=Math.max(h, lo+Math.min(ls, 40)*0.02); }                     // (so nowhere off the lake is under its water)
      // the office park's paved heart stays level with the road; the lawn falls away to the water only beyond it
      { const od=boxDist(EAST.office.level,x,z); if(od<14) h=toward(h, EDIN.y, od, 0, 14); }
      // (and the bait shop's lot and its building, round 59: the lawn goes down to the water only past them)
      { const bd=boxDist(EAST.north.bait.level,x,z); if(bd<12) h=toward(h, EDIN.y, bd, 0, 12); }
      { const bd=Math.min(boxDist(EAST.north.curry.level,x,z), boxDist(EAST.north.curry.road,x,z)); if(bd<12) h=toward(h, EDIN.y, bd, 0, 12); }   // (and the Saffron Lantern's, round 60)
      { const F=EAST.north.fun, bd=Math.min(boxDist(F.level,x,z), boxDist(F.lot,x,z), boxDist(F.road[0],x,z), boxDist(F.road[1],x,z)); if(bd<14) h=toward(h, EDIN.y, bd, 0, 14); }   // (and Lakeshore Fun Park's, round 61)
      // (round 67) its picnic row on the lake lawn (14ml): held at the park's level over a box on RING_PRETZ's 4 m lattice, so
      // the corners drawn under every leg and bench are level with them, and eased into the bank over 6 m; the ease is let go
      // near the water (lakeSD under 1.5 m), so it never lifts the shore or the bed
      { const P=EAST.north.fun.picnic, pd=boxDist(P,x,z); if(pd<=0) h=EDIN.y; else if(pd<6) h=h+(EDIN.y-h)*(1-smoothstep(0, 6, pd))*smoothstep(1.5, 6, ls); }
      // (round 63) Maple Cove's: its lane and the cabins' ground level with the road; the lawn in front of the cabins falls to the
      // walk on the shore wall, and past the wall's face the bed is held under the water (the wall stands in it, 14mn)
      { const V=EAST.north.cove, L=V.lane, bd=Math.min(boxDist(V.level,x,z), boxDist(L.w,x,z), boxDist(L.s,x,z), boxDist(L.c,x,z)); if(bd<12) h=toward(h, EDIN.y, bd, 0, 12);
        if(x>V.front.x0 && x<V.front.x1 && z>V.level.z1-4 && z<=V.wz){ const t=smoothstep(V.level.z1+1, V.wz-4, z); h=EDIN.y+V.wk*t; }
        // (the bed is dredged out to the open lake, and eased back into the natural shore past each end of the wall)
        if(z>V.wz && z<V.wz+34 && x>V.front.x0-16 && x<V.front.x1+16){ const wx=smoothstep(V.front.x0-16, V.front.x0, x)*(1-smoothstep(V.front.x1, V.front.x1+16, x));
          const bed=EAST.wy-0.9-Math.min(1.6, (z-V.wz)*0.25), fz=1-smoothstep(V.wz+24, V.wz+34, z); h=h+(Math.min(h, bed)-h)*wx*fz; } }
      // (round 67, phase 12) Loon Point: the point's ground brought up to its shelf from the bank over its outer 4.5 m, and the
      // cottage's pad level with it, eased into the ground round it over 9 m but never out over the water
      { const P=EAST.point, cs=P.sd(x,z); if(cs<0) h=h+(P.y-h)*smoothstep(0, 4.5, -cs);
        const pd=boxDist(P.pad,x,z); if(pd<9) h=h+(P.y-h)*(1-smoothstep(0, 9, pd))*smoothstep(1.5, 5, ls); }
      // (round 61) east of Lake Street's old end: a ridge over the tunnel, cut down to the road at each portal, and the
      // clearing past it level with the road. The bore's band between the portals is held a good three metres over its roof
      { const U=EAST.tun; if(x>U.box.x0-60 && x<U.box.x1+60 && z>U.box.z0-60 && z<U.box.z1+60){ const Y=EDIN.y;
          const rd=boxDist(U.ridge,x,z); if(rd<36) h=Math.max(h, Y+12*(1-smoothstep(0, 36, rd)));
          const cd=Math.min(boxDist(U.appW,x,z), boxDist(U.appE,x,z)); if(cd<16) h=toward(h, Y, cd, 0, 16);
          const kd=boxDist(U.clear,x,z); if(kd<26) h=toward(h, Y, kd, 0, 26);
          if(x>=U.p0-0.01 && x<=U.p1+0.01 && z>=U.z0-0.01 && z<=U.z1+0.01) h=Math.max(h, Y+9.4); } }
      // the hillside behind Ridge Lane cut back to a slope you can climb: no steeper than about a third, rising from the lane
      // (eased onto the cut over its last few metres, so it runs into the hill's own slope without a crease)
      // (and the cut eases off between 170 and 330 m out, so the mountain beyond rises from it without a step: its woods
      //  are walkable to the summit now)
      { const L=EAST.lane, ld=Math.min(boxDist(L.ew,x,z), boxDist(L.ns,x,z)); if(ld>0 && ld<330){ const c=EDIN.y+0.34*ld, k=3;
          if(h>c){ const hc=c+k*(1-Math.exp(-(h-c)/k)), w=1-smoothstep(170, 330, ld); h=h+(hc-h)*w; } } }
      // the overlook at the top of Hollow Ridge Trail: a level shelf cut into the hillside (once the trail has found it)
      { const L=EAST.lane.look; if(L.y!==undefined){ const d=Math.hypot(x-L.x, z-L.z); if(d<16) h=toward(h, L.y, d, 6.5, 9); } }
      // and the summit: a little level top where the trail ends, cut a metre or two into the crown
      { const S=EAST.lane.summit; if(S.y!==undefined){ const d=Math.hypot(x-S.x, z-S.z); if(d<20) h=toward(h, S.y, d, 7, 11); } }
      // and the trail's bench (round 51): level for two metres either side of the path (the 4 m ground must carry it), eased into the slope over four more
      { const TR=EAST.lane.trail; if(TR && TR.ready){ const B=TR.box; if(x>B.x0 && x<B.x1 && z>B.z0 && z<B.z1){ const q=distToPath(TR, x, z); if(q.d<7.5) h=toward(h, q.y, q.d, 2.3, 4.5); } } } }
    // west along US 6N: the same, the road's clearing and the park's level with the road
    { const wd=Math.min(boxDist(WEST.corr,x,z), boxDist(WEST.park,x,z), boxDist(WEST.ranch,x,z));
      if(wd<420) h=EDIN.y+(h-EDIN.y)*(0.3+0.7*smoothstep(30, 420, wd));
      if(wd<50) h=toward(h, EDIN.y, wd, 0, 46); }
    // the radio station's pad, level with the plain, cut back into the rise; the tower's footing level on the hill
    { const rd=boxDist(RADIO.pad,x,z); if(rd<40) h=toward(h, EDIN.y, rd, 0, 34);
      const T=RADIO.tower, td=Math.hypot(x-T.x, z-T.z);
      if(td<30){ if(RADIO.ty===undefined) RADIO.ty=natural(T.x, T.z); h=toward(h, RADIO.ty, td, 11, 16); }
      const hd=boxDist(RADIO.hut,x,z); if(hd<9){ if(RADIO.ty===undefined) RADIO.ty=natural(T.x, T.z); h=toward(h, RADIO.ty, hd, 1.5, 8); } }
    // the interstate corridors, cut and filled to the road's own grade (a steep cut through the plain)
    const ry=roadY(z), wI=pd<40 ? 1-smoothstep(0,40,pd) : 0, hh=19-2*wI, hb=34-24*wI;
    h=toward(h, ry, Math.abs(x-HWY.nb), hh, hb);
    h=toward(h, ry, Math.abs(x-HWY.sb), hh, hb);
    // a shallow swale down the middle of the median, where the water goes
    const mid=(HWY.nb+HWY.sb)/2, md=Math.abs(x-mid);
    if(md<16) h-=1.1*(1-smoothstep(0,16,md))*smoothstep(0,8,Math.abs(x-HWY.nb)-8)*smoothstep(0,8,Math.abs(x-HWY.sb)-8);
    // and a level berm across it at each crossover, wide enough that the coarse ground (8 m) is level under the paving
    if(x>SB_X1-6 && x<NB_X0+6) for(const c of CROSSOVERS){ const dz=Math.abs(z-c.z); if(dz<c.hw+24) h=toward(h, roadY(c.z), dz, c.hw+5, 14); }
    // the pad
    h=toward(h, 0, boxDist(SITE.pad,x,z), 0, 42);
    // ramps and the drive, cut in along their centre lines
    if(x>EXIT_B.x0 && x<EXIT_B.x1 && z>EXIT_B.z0 && z<EXIT_B.z1)
      h=toward(h, 0, distToPath(RAMP_EXIT,x,z).d, 9, 22);
    if(x>ENTRY_B.x0 && x<ENTRY_B.x1 && z>ENTRY_B.z0 && z<ENTRY_B.z1)
      h=toward(h, 0, distToPath(RAMP_ENTRY,x,z).d, 9, 22);
    // Edinboro's ramps, a ledge up the side of the cut; and between a ramp and the interstate, where the ramp
    // has begun to climb, a bank from the one's paving up to the other's, each with a 2 m cell of level ground
    // past its edge, so the ground's grid never comes up through the shoulder in teeth
    // the weigh station's pad, level across at the road's grade (it runs along the valley floor with it), and its ramps
    // with the rest (they keep to the road's grade the whole way)
    if(x>WEIGH.pad.x0-60 && x<WEIGH.pad.x1+60 && z>WEIGH.pad.z0-60 && z<WEIGH.pad.z1+60) h=toward(h, ry, boxDist(WEIGH.pad,x,z), 3.0, 22);
    // the hotel's pad, level, cut and filled into the hills; never over the interstate's own corridor, whose grade stands
    { const P=HOTEL.pad; if(x>P.x0-70 && x<P.x1+70 && z>P.z0-70 && z<P.z1+70){
        const hp=toward(h, HOTEL.y, Math.min(boxDist(P,x,z), boxDist(HOTEL.sub,x,z), boxDist(HOTEL.lane,x,z)), 0, 56); h=lerp(h, hp, smoothstep(HWY.nb+13, HWY.nb+24, x)); } }
    for(const [P,B,X,s] of [[EDIN.off,EOFF_B,NB_X1,1],[EDIN.on,EON_B,SB_X0,-1],[EDIN.onN,EONN_B,NB_X1,1],[EDIN.offS,EOFFS_B,SB_X0,-1],
                            [WEIGH.off,WOFF_B,NB_X1,1],[WEIGH.on,WON_B,NB_X1,1],[HOTEL.off,HOFF_B,NB_X1,1],[HOTEL.on,HON_B,NB_X1,1]])
      if(x>B.x0 && x<B.x1 && z>B.z0 && z<B.z1){ const q=distToPath(P,x,z);
        // (round 66: where it keeps to the road's grade the ground follows the road's own rise across it, as its paving
        //  does; held level across, it stood a centimetre over the paving's low edge where a ramp crosses a 5% grade)
        q.y+=gradeW(q)*(roadY(z)-roadY(q.z));
        // (past a ramp's end it lets go over a few metres: the weigh station's on-ramp ends where its lane runs on down the
        //  grade beside the interstate, and held at its last point's level the ground buried that lane for a hundred metres)
        if(q.over>0){ h=lerp(toward(h, q.y, q.d, 4.4, 10), h, smoothstep(0, 4, q.over)); continue; }
        h=toward(h, q.y, q.d, 4.4, 10);
        const dr=s*(x-X), gp=s*(q.x-X)-EDIN.rw, a=2.2, b=Math.max(a, gp-a);       // past the road's edge; the ramp's near edge
        // (only while the two are close: farther apart, the cut's own slope stands between them as before)
        if(dr>-12 && dr<gp && gp<16){ const hk=dr<=a ? ry : dr>=b ? q.y : ry+(q.y-ry)*smoothstep(a, b, dr);
          h=lerp(hk, h, smoothstep(12, 16, gp)); } }
    // the compound: a level shelf of fill with the woods running up to it
    h=toward(h, SITE.sub.y, boxDist(SUBPAD,x,z), 0, 16);
    // and the drive cut through the edge of that fill, all the way to the gate
    // (after the shelf, or the fill buries the drive's last twenty metres)
    if(x>DRIVE_B.x0 && x<DRIVE_B.x1 && z>DRIVE_B.z0 && z<DRIVE_B.z1){
      const q=distToPath(DRIVE,x,z);
      h=toward(h, q.y, q.d, 4.2, 12);
    }
    // the camp's clearing, trodden level round the fire
    h=toward(h, CAMP.y, Math.hypot(x-CAMP.x, z-CAMP.z), 6.5, 9);
    // the house's ground, graded once and long since settled
    if(Math.abs(x-HOMESTEAD.x)<40 && Math.abs(z-HOMESTEAD.z)<40) h=toward(h, HOMESTEAD.y, boxDist(HOMESTEAD.box,x,z), 0.5, 8);
    // the garage yard, level with the pad
    if(x>GARAGE.yard.x0-30 && x<GARAGE.yard.x1+30 && z>GARAGE.yard.z0-30 && z<GARAGE.yard.z1+30)
      h=toward(h, GARAGE.y, boxDist(GARAGE.yard,x,z), 0, 14);
    // the plant's compound, a shelf cut and filled level; the well house's pad, the tower's
    if(x>WWTP.x0-20 && x<WWTP.x1+20 && z>WWTP.z0-20 && z<WWTP.z1+20) h=toward(h, WWTP.y, boxDist(WWTP,x,z), 0, 9);
    if(Math.abs(x-67)<14 && Math.abs(z-99)<14) h=toward(h, WELLH.y, boxDist(WELLH,x,z), 1.2, 4);
    { const dt=Math.hypot(x-WTOWER.x, z-WTOWER.z); if(dt<14) h=toward(h, WTOWER.y, dt, 4.6, 5); }
    // the creek, cut down into whatever it runs through: a bed half a metre under the water, the banks up from it
    if(CREEK.ready && x>CREEK_B.x0 && x<CREEK_B.x1 && z>CREEK_B.z0 && z<CREEK_B.z1){
      const q=distToPath(CREEK,x,z);
      if(q.d<10) h=Math.min(h, q.y-0.5+0.5*smoothstep(0,1.4,q.d)+Math.max(0,q.d-1.4)*0.55);
    }
    return h;
  }
  function heightAt(x,z){
    let h=baseHeight(x,z);
    // the service track: a level strip across, following its own smoothed grade
    // (its turnaround first, level at the track's end, so the track's own strip, after it, is never under it)
    { const dt=Math.hypot(x-TURN.x, z-TURN.z); if(dt<TURN.r+8) h=toward(h, SERVICE[SERVICE.length-1].y, dt, TURN.r+0.6, 6); }
    if(x>SERV_B.x0 && x<SERV_B.x1 && z>SERV_B.z0 && z<SERV_B.z1){
      const q=distToPath(SERVICE,x,z); h=toward(h, q.y, q.d, 2.6, 5); }
    for(let k=0;k<PLANT_TRACKS.length;k++){ const B=PT_B[k];
      if(x>B.x0 && x<B.x1 && z>B.z0 && z<B.z1){ const q=distToPath(PLANT_TRACKS[k],x,z); h=toward(h, q.y, q.d, k?1.0:2.0, k?2.5:4); } }
    return h;
  }
  { for(const p of SERVICE) p.y=baseHeight(p.x,p.z);
    for(let pass=0;pass<8;pass++){ const y=SERVICE.map(p=>p.y);
      for(let i=1;i<SERVICE.length-1;i++) SERVICE[i].y=y[i-1]*0.25+y[i]*0.5+y[i+1]*0.25; } }
  // the tracks off it: from the service track's own level at one end to the pad's at the other
  { const ends=[WWTP.y, WELLH.y, WTOWER.y];
    PLANT_TRACKS.forEach((P,k)=>{ for(const p of P) p.y=baseHeight(p.x,p.z);
      P[0].y=distToPath(SERVICE,P[0].x,P[0].z).y; P[P.length-1].y=ends[k];
      for(let pass=0;pass<8;pass++){ const y=P.map(p=>p.y); for(let i=1;i<P.length-1;i++) P[i].y=y[i-1]*0.25+y[i]*0.5+y[i+1]*0.25; } }); }
  // the creek's water: a little under the lowest ground beside it, and never running uphill
  { let lo=1e9;
    CREEK.forEach((p,i)=>{ const n=pathSide(CREEK,i); let g=baseHeight(p.x,p.z);
      for(const o of [-1.6,1.6]) g=Math.min(g, baseHeight(p.x+n.x*o, p.z+n.z*o));
      lo=Math.min(lo, g-0.35); p.y=lo; });
    for(let pass=0;pass<4;pass++){ const y=CREEK.map(p=>p.y); for(let i=1;i<CREEK.length-1;i++) CREEK[i].y=y[i-1]*0.25+y[i]*0.5+y[i+1]*0.25; }
    CREEK.ready=true; }
  /* Hollow Ridge Trail (14mj), laid on the ground's own grading (round 51: the whole of it, a few long legs). Each of its
     two halves (the lane's lot to the overlook, the overlook to the summit) is the cheapest way across a 4 m grid of the
     flank, where the search carries the way it is heading as well as where it is: every step costs its length, more for
     each per cent of grade over 12 and far more over 17 (none over 32 at all), and every turn costs by how far it turns, so it holds a line
     across the slope for as long as the grade allows and turns back in a hairpin only when it must, never in a sawtooth.
     The second half keeps 9 m off the first. Each half is then cut to its corners and its corners rounded; the first half
     (the lot to the overlook) is still laid leg by leg, which suits the lane's cut slope better. */
  { const _t0=performance.now(), L=EAST.lane, W=L.woods, T=L.look, S=L.summit, C=4, tH=baseHeight(T.x, T.z), sH=baseHeight(S.x, S.z);
    const DIRS=[]; for(const [a, b] of [[1,0],[2,1],[1,1],[1,2],[0,1],[-1,2],[-1,1],[-2,1],[-1,0],[-2,-1],[-1,-1],[-1,-2],[0,-1],[1,-2],[1,-1],[2,-1]]) DIRS.push([a, b, Math.hypot(a, b)*C, Math.atan2(b, a)]);
    const route=(from, to, B, avoid, gap)=>{
      const nx=Math.floor((B.x1-B.x0)/C)+1, nz=Math.floor((B.z1-B.z0)/C)+1, N=nx*nz, ND=DIRS.length;
      const hgt=new Float32Array(N), bad=new Uint8Array(N);
      for(let jj=0;jj<nz;jj++) for(let ii=0;ii<nx;ii++){ const x=B.x0+ii*C, z=B.z0+jj*C, k=jj*nx+ii; hgt[k]=baseHeight(x, z);
        for(let q=0;q<avoid.length;q++){ const pp=avoid[q]; if(Math.abs(pp.x-x)<gap && Math.abs(pp.z-z)<gap && Math.hypot(pp.x-x, pp.z-z)<gap){ bad[k]=1; break; } } }
      // (the grade is judged on the ground smoothed over a dozen metres: the trail's own bench takes out the bumps and the
      //  lane's cut corner, so the way only has to be long enough for the climb, not dodge every hummock)
      for(let pass=0;pass<3;pass++){ const h0=hgt.slice(); for(let jj=0;jj<nz;jj++) for(let ii=0;ii<nx;ii++){ let sm=0, n=0;
        for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ const i2=ii+di, j2=jj+dj; if(i2<0 || j2<0 || i2>=nx || j2>=nz) continue; sm+=h0[j2*nx+i2]; n++; } hgt[jj*nx+ii]=sm/n; } }
      const cellOf=(x, z)=>[clamp(Math.round((x-B.x0)/C), 0, nx-1), clamp(Math.round((z-B.z0)/C), 0, nz-1)];
      const [si, sj]=cellOf(from.x, from.z), [ei, ej]=cellOf(to.x, to.z), sk=sj*nx+si, ek=ej*nx+ei;
      const g=new Float32Array(N*ND).fill(1e30), back=new Int32Array(N*ND).fill(-1), heap=[];
      const hpush=(st, f)=>{ heap.push([f, st]); let c=heap.length-1; while(c>0){ const p2=(c-1)>>1; if(heap[p2][0]<=heap[c][0]) break; [heap[p2], heap[c]]=[heap[c], heap[p2]]; c=p2; } };
      const hpop=()=>{ const top=heap[0], last=heap.pop(); if(heap.length){ heap[0]=last; let c=0; for(;;){ const l=2*c+1, r=l+1; let m=c; if(l<heap.length && heap[l][0]<heap[m][0]) m=l; if(r<heap.length && heap[r][0]<heap[m][0]) m=r; if(m===c) break; [heap[m], heap[c]]=[heap[c], heap[m]]; c=m; } } return top; };
      for(let d=0;d<ND;d++){ g[sk*ND+d]=0; hpush(sk*ND+d, 0); }
      let endSt=-1;
      while(heap.length){ const [f, st]=hpop(), k=(st/ND)|0, d=st%ND; if(f>g[st]+Math.hypot((ei-k%nx)*C, (ej-((k/nx)|0))*C)+1e-3) continue;
        if(k===ek){ endSt=st; break; }
        const i=k%nx, jj=(k/nx)|0;
        for(let nd=0;nd<ND;nd++){ const [a, b, len, ang]=DIRS[nd], i2=i+a, j2=jj+b; if(i2<1 || j2<1 || i2>=nx-1 || j2>=nz-1) continue; const k2=j2*nx+i2; if(bad[k2] && k2!==ek) continue;
          const gr=Math.abs(hgt[k2]-hgt[k])/len; if(gr>0.32) continue;
          let dt=Math.abs(ang-DIRS[d][3]); if(dt>Math.PI) dt=2*Math.PI-dt;
          const st2=k2*ND+nd, ng=g[st]+len*(1+25*Math.max(0, gr-0.12)+300*Math.max(0, gr-0.17))+12*dt+(dt>2.2 ? 60 : 0);
          if(ng<g[st2]){ g[st2]=ng; back[st2]=st; hpush(st2, ng+Math.hypot((ei-i2)*C, (ej-j2)*C)); } } }
      const out=[]; if(endSt<0){ console.warn("Hollow Ridge Trail: no way found", from, to); return [{x:from.x, z:from.z}, {x:to.x, z:to.z}]; }
      for(let st=endSt; st>=0; st=back[st]){ const k=(st/ND)|0; out.push({x:B.x0+(k%nx)*C, z:B.z0+((k/nx)|0)*C}); if(back[st]<0) break; }
      out.reverse(); out[0]={x:from.x, z:from.z}; out[out.length-1]={x:to.x, z:to.z}; return out; };
    // cut to its corners (Douglas-Peucker), then round them (three passes of corner cutting); its ends stay where they are
    const corners=(P, tol)=>{ if(P.length<3) return P.slice(); const keep=new Uint8Array(P.length); keep[0]=keep[P.length-1]=1;
      const st=[[0, P.length-1]]; while(st.length){ const [a, b]=st.pop(); let bi=-1, bd=tol; const A=P[a], Bq=P[b], ex=Bq.x-A.x, ez=Bq.z-A.z, el=Math.hypot(ex, ez)||1;
        for(let k=a+1;k<b;k++){ const d=Math.abs((P[k].x-A.x)*ez-(P[k].z-A.z)*ex)/el; if(d>bd){ bd=d; bi=k; } }
        if(bi>=0){ keep[bi]=1; st.push([a, bi], [bi, b]); } }
      return P.filter((p, k)=>keep[k]); };
    const round=(P)=>{ let Q=P; for(let it=0;it<3;it++){ const R2=[Q[0]]; for(let k=0;k<Q.length-1;k++){ const a=Q[k], b=Q[k+1];
        if(k>0) R2.push({x:a.x*0.75+b.x*0.25, z:a.z*0.75+b.z*0.25}); if(k<Q.length-2) R2.push({x:a.x*0.25+b.x*0.75, z:a.z*0.25+b.z*0.75}); } R2.push(Q[Q.length-1]); Q=R2; } return Q; };
    // the lower half, the lot to the overlook: legs laid a step at a time, as in round 46 (it starts north along the lane,
    // where the lane's cut lets it climb gently; a search from the lot's corner, where the cut rises every way, tacks)
    const leg1=[]; { const G=0.11, st=2.0; let x=L.head.x, z=L.head.z, h=baseHeight(x, z), sz=1, legs=0; leg1.push({x:x, z:z});
      const W1={x0:404, x1:646, z0:-1934, z1:-1792}, okAt=(nx, nz)=>nx>W1.x0+10 && nx<W1.x1-3 && nz>W1.z0+18 && nz<W1.z1-12;
      for(let i=0;i<1400;i++){ const dT=Math.hypot(T.x-x, T.z-z); if(dT<3) break;
        let best=null, bs=1e9;
        if(h>tH-1.5 || (dT<26 && Math.abs(tH-h)<dT*0.14)){ const ux=(T.x-x)/dT, uz=(T.z-z)/dT; best=[x+ux*st, z+uz*st]; }
        else for(let k=-6;k<=18;k++){ const a=k/18*Math.PI/2, nx=x-Math.sin(a)*st, nz=z+sz*Math.cos(a)*st; if(!okAt(nx, nz)) continue;
          const g=(baseHeight(nx, nz)-h)/st, sc=Math.abs(g-G)*10+Math.max(0, -g)*6; if(sc<bs){ bs=sc; best=[nx, nz]; } }
        if(!best || (h<=tH-1.5 && !okAt(x, z+sz*st*3))){ sz=-sz; legs++; if(legs>40) break;
          for(let k=0;k<2;k++){ x-=st*0.6; leg1.push({x:x, z:z}); } h=baseHeight(x, z); continue; }
        x=best[0]; z=best[1]; h=baseHeight(x, z); leg1.push({x:x, z:z}); }
      leg1.push({x:T.x, z:T.z}); }
    const leg2=route(T, S, {x0:W.x0+10, x1:W.x1-12, z0:W.z0+10, z1:T.z+12}, leg1.slice(0, Math.max(0, leg1.length-4)), 9);
    const half1=round(corners(leg1, 1.6)), half2=round(corners(leg2, 1.6));
    // (smoothed, then laid out again a steady two metres apart along its length: a curve's points bunch in its tight turns)
    { const sm=smoothPath(half1.concat(half2.slice(1)), 2.0, true), R2=[{x:sm[0].x, z:sm[0].z}]; let carry=0;
      for(let k=1;k<sm.length;k++){ const a=sm[k-1], b=sm[k], d=Math.hypot(b.x-a.x, b.z-a.z); let u=2.0-carry;
        while(u<=d){ R2.push({x:a.x+(b.x-a.x)*u/d, z:a.z+(b.z-a.z)*u/d}); u+=2.0; } carry=d-(u-2.0); }
      const e=sm[sm.length-1]; if(Math.hypot(e.x-R2[R2.length-1].x, e.z-R2[R2.length-1].z)>0.6) R2.push({x:e.x, z:e.z}); else R2[R2.length-1]={x:e.x, z:e.z};
      let acc=0; R2.forEach((p, i)=>{ if(i) acc+=Math.hypot(p.x-R2[i-1].x, p.z-R2[i-1].z); p.s=acc; });
      L.trail=R2; }
    L.look.y=tH; S.y=sH;
    // its own level, the way a trail is benched into a hillside: the ground's height along it, smoothed out over
    // fifteen metres or so (the lot, the overlook and the top held where they are); baseHeight then eases the ground
    // to it within a few metres either side, so it climbs evenly however rough the slope it crosses
    // (as near the ground as it can keep, but never climbing more than 16 in 100 from one point to the next: pulled to the
    //  ground, then held to that grade forward and back, again and again with less pull each time; then eased a little)
    { const TR=L.trail, n=TR.length, GM=0.16; let iLk=0, bd=1e9; const gnd=TR.map((p, i)=>{ const d=Math.hypot(p.x-T.x, p.z-T.z); if(d<bd){ bd=d; iLk=i; } return baseHeight(p.x, p.z); });
      const fix=new Map([[0, gnd[0]], [iLk, tH], [n-1, sH]]), y=gnd.slice(), ds=(i)=>Math.hypot(TR[i].x-TR[i-1].x, TR[i].z-TR[i-1].z);
      for(let it=0;it<70;it++){ const pull=Math.max(0, 0.5*(1-it/50));
        for(let i=0;i<n;i++) y[i]=fix.has(i) ? fix.get(i) : y[i]+(gnd[i]-y[i])*pull;
        for(let i=1;i<n;i++) if(!fix.has(i)){ const m=GM*ds(i); y[i]=clamp(y[i], y[i-1]-m, y[i-1]+m); }
        for(let i=n-2;i>=0;i--) if(!fix.has(i)){ const m=GM*ds(i+1); y[i]=clamp(y[i], y[i+1]-m, y[i+1]+m); } }
      for(let pass=0;pass<6;pass++){ const y2=y.slice(); for(let i=1;i<n-1;i++) if(!fix.has(i)) y[i]=y2[i-1]*0.25+y2[i]*0.5+y2[i+1]*0.25; }
      TR.forEach((p, i)=>{ p.y=y[i]; });
      let x0=1e9, x1=-1e9, z0=1e9, z1=-1e9; for(const p of TR){ x0=Math.min(x0, p.x); x1=Math.max(x1, p.x); z0=Math.min(z0, p.z); z1=Math.max(z1, p.z); }
      TR.box={x0:x0-6, x1:x1+6, z0:z0-6, z1:z1+6}; TR.ready=true; }
    L._legs=[leg1.length, leg2.length, Math.round(performance.now()-_t0)]; L._leg1=leg1; }

  /* ---- where the woods are -------------------------------------------
     A signed distance to the nearest clearing: negative inside one,
     positive in the trees. Everything that cares — the ground's colour,
     which trees grow where, the canopy seen from the road — asks this one
     function, so the edge of the woods is the same edge for all of them. */
  const CLEAR_SITE={x0:-101, x1:28, z0:-166, z1:120};
  // siteDist: the clearings the state made (the site, the road, the ramps,
  // the drive, the compound, the power line). pathDist: the path and the
  // camp, which are narrow and must stay open, so their edge is not left
  // to wander the way a mown edge does. clearDist is the nearer of the two.
  function clearDist(x,z){ return Math.min(siteDist(x,z), pathDist(x,z)); }
  function pathDist(x,z){
    let d=1e9;
    if(x>TRAIL_B.x0 && x<TRAIL_B.x1 && z>TRAIL_B.z0 && z<TRAIL_B.z1) d=distToPath(TRAIL,x,z).d-1.3;
    { const L=EAST.lane, W=L.woods; if(L.trail && x>W.x0-12 && x<W.x1+12 && z>W.z0-12 && z<W.z1+12) d=Math.min(d, distToPath(L.trail,x,z).d-1.5); }   // (Hollow Ridge Trail, 14mj)
    const dc=Math.hypot(x-CAMP.x, z-CAMP.z);
    if(dc<CAMP.r+40) d=Math.min(d, dc-CAMP.r+(fbm(x*0.09+2, z*0.09+8, 2)-0.5)*3);
    const dh=Math.hypot(x-HOMESTEAD.x, (z-HOMESTEAD.z)*0.85);
    if(dh<HOMESTEAD.r+40) d=Math.min(d, dh-HOMESTEAD.r+(fbm(x*0.07+5, z*0.07+1, 2)-0.5)*7);
    // the garage yard and its track: no tree within a couple of metres of either
    d=Math.min(d, boxSD(GARAGE.yard,x,z)-2.0);
    if(x>SERV_B.x0 && x<SERV_B.x1 && z>SERV_B.z0 && z<SERV_B.z1) d=Math.min(d, distToPath(SERVICE,x,z).d-2.4);
    d=Math.min(d, Math.hypot(x-TURN.x, z-TURN.z)-TURN.r-1.2);
    // the water and sewage works: round the compound, the well house, the tower, the tracks to them;
    // and no tree in the creek, though they come down to its banks
    d=Math.min(d, boxSD(WWTP,x,z)-3.0, boxSD(WELLH,x,z)-2.5, Math.hypot(x-WTOWER.x, z-WTOWER.z)-6.5);
    for(let k=0;k<PLANT_TRACKS.length;k++){ const B=PT_B[k];
      if(x>B.x0 && x<B.x1 && z>B.z0 && z<B.z1) d=Math.min(d, distToPath(PLANT_TRACKS[k],x,z).d-(k?1.4:2.4)); }
    if(x>CREEK_B.x0 && x<CREEK_B.x1 && z>CREEK_B.z0 && z<CREEK_B.z1) d=Math.min(d, distToPath(CREEK,x,z).d-1.8);
    return d;
  }
  function siteDist(x,z){
    let d=boxSD(CLEAR_SITE,x,z);
    d=Math.min(d, Math.abs(x-HWY.nb)-18.5, Math.abs(x-HWY.sb)-18.5);
    if(x>SB_X1-2 && x<NB_X0+2) for(const c of CROSSOVERS) d=Math.min(d, Math.abs(z-c.z)-c.hw-2.5);
    if(x>EXIT_B.x0 && x<EXIT_B.x1 && z>EXIT_B.z0 && z<EXIT_B.z1) d=Math.min(d, distToPath(RAMP_EXIT,x,z).d-13);
    if(x>ENTRY_B.x0 && x<ENTRY_B.x1 && z>ENTRY_B.z0 && z<ENTRY_B.z1) d=Math.min(d, distToPath(RAMP_ENTRY,x,z).d-13);
    if(x>DRIVE_B.x0 && x<DRIVE_B.x1 && z>DRIVE_B.z0 && z<DRIVE_B.z1) d=Math.min(d, distToPath(DRIVE,x,z).d-4.6);
    d=Math.min(d, boxSD(SUBPAD,x,z)+1);
    d=Math.min(d, boxSD(EDIN.plain,x,z));
    d=Math.min(d, boxSD(EAST.corr,x,z), boxSD(EAST.store,x,z), boxSD(EAST.town,x,z), lakeSD(x,z)+3, boxSD(EAST.beer.road,x,z), boxSD(EAST.beer.lot,x,z), boxSD(EAST.pretz.site,x,z),
      boxSD(EAST.pretz.lake,x,z), boxSD(EAST.office.site,x,z), boxSD(EAST.dive.site,x,z), boxSD(EAST.marina.site,x,z), boxSD(EAST.marina.drive,x,z), boxSD(EAST.books.site,x,z), boxSD(EAST.apts.site,x,z), boxSD(EAST.apts2.site,x,z), boxSD(EAST.lane.ew,x,z), boxSD(EAST.lane.ns,x,z), boxSD(EAST.north.run,x,z), boxSD(EAST.north.bait.site,x,z), boxSD(EAST.north.head.site,x,z), boxSD(EAST.north.curry.road,x,z), boxSD(EAST.north.curry.site,x,z), boxSD(EAST.north.fun.road[0],x,z), boxSD(EAST.north.fun.road[1],x,z), boxSD(EAST.north.fun.site,x,z),
      boxSD(EAST.north.cove.lane.w,x,z), boxSD(EAST.north.cove.lane.s,x,z), boxSD(EAST.north.cove.site,x,z),
      boxSD(EAST.tun.appW,x,z)+1, boxSD(EAST.tun.appE,x,z)+1, boxSD(EAST.tun.clear,x,z), EAST.point.sd(x,z)+1, boxSD(EAST.point.meadow,x,z));
    { const W=EAST.pretz.woods; if(x>W.x0-12 && x<W.x1+12 && z>W.z0-12 && z<W.z1+12) d=Math.min(d, distToPath(EAST.pretz.trail,x,z).d-1.6); }   // (the trail: a clearing a path wide)
    { const L=EAST.lane, W=L.woods; if(L.trail && x>W.x0-12 && x<W.x1+12 && z>W.z0-12 && z<W.z1+12){
        d=Math.min(d, Math.hypot(x-L.look.x, z-L.look.z)-9.5, Math.hypot(x-L.summit.x, z-L.summit.z)-15); } }   // (Hollow Ridge Overlook's shelf and the summit's bald top: the trail itself is in pathDist, woods floor either side of it)
    d=Math.min(d, boxSD(WEST.corr,x,z), boxSD(WEST.park,x,z), boxSD(WEST.ranch,x,z));
    for(const [P,B] of [[EDIN.off,EOFF_B],[EDIN.on,EON_B],[EDIN.onN,EONN_B],[EDIN.offS,EOFFS_B],[WEIGH.off,WOFF_B],[WEIGH.on,WON_B],[HOTEL.off,HOFF_B],[HOTEL.on,HON_B]])
      if(x>B.x0 && x<B.x1 && z>B.z0 && z<B.z1) d=Math.min(d, distToPath(P,x,z).d-9);
    d=Math.min(d, boxSD(WEIGH.pad,x,z)-6, boxSD(HOTEL.pad,x,z)-6, boxSD(HOTEL.sub,x,z)-3.5, boxSD(HOTEL.lane,x,z)-1.2, boxSD(HOTEL.cut,x,z));
    d=Math.min(d, boxSD(GARAGE.yard,x,z)+2);
    // the radio station's pad, the ring round its tower, the feed line's cut between them
    d=Math.min(d, boxSD(RADIO.pad,x,z)-22, Math.hypot(x-RADIO.tower.x, z-RADIO.tower.z)-22, boxSD(RADIO.hut,x,z)-6);          // (a mown bank behind the station, a meadow round the tower)
    { const F=RADIO.feed, ex=F.x1-F.x0, ez=F.z1-F.z0, t=clamp(((x-F.x0)*ex+(z-F.z0)*ez)/(ex*ex+ez*ez), 0, 1);
      d=Math.min(d, Math.hypot(x-(F.x0+ex*t), z-(F.z0+ez*t))-4); }
    // (and each guy's line, cleared as a utility keeps it, and round its anchor)
    { const T=RADIO.tower; for(const a of RADIO.guys){ const ex=Math.sin(a)*RADIO.gr, ez=-Math.cos(a)*RADIO.gr, t=clamp(((x-T.x)*ex+(z-T.z)*ez)/(ex*ex+ez*ez), 0, 1);
        d=Math.min(d, Math.hypot(x-(T.x+ex*t), z-(T.z+ez*t))-3.5-2.5*t); } }
    // the power line's right of way, a straight cut north through everything
    {
      const ex=POWER.x1-POWER.x0, ez=POWER.z1-POWER.z0, L2=ex*ex+ez*ez;
      const t=clamp(((x-POWER.x0)*ex+(z-POWER.z0)*ez)/L2, 0, 1);
      d=Math.min(d, Math.hypot(x-(POWER.x0+ex*t), z-(POWER.z0+ez*t))-8);
    }
    // the edge is never a ruler line: it wanders by a few metres
    return d + (fbm(x*0.045+7, z*0.045+3, 3)-0.5)*9;
  }
  function mask(x,z){ return smoothstep(0, 5, clearDist(x,z)); }
  return {heightAt:heightAt, natural:natural, SERV_B:SERV_B, fbm:fbm, clearDist:clearDist, siteDist:siteDist, pathDist:pathDist,
          mask:mask, boxDist:boxDist, boxSD:boxSD, lakeSD:lakeSD};
})();

/* ---- the rings ------------------------------------------------------
   Cell sizes are exact multiples of one another and each inner ring's box
   lands on the outer ring's lattice at all four edges, so every coarse cell
   is wholly in a hole or wholly out, and the border nodes are shared.
     far    16 m   ±2400                        the haze and the far ridges
     mid     8 m   x -512..640, z -1760..1600   the corridor and its cuts
     near    2 m   x -256..448, z -336..344     the site and its woods
     hwyN    2 m   x -272..-48, z -1752..-336   the interstate north: the entry ramp's merge, two crossovers, Edinboro
     hwyS    2 m   x -272..-48, z 344..568      the interstate south: the exit ramp's diverge, the third crossover
     kirk    2 m   x 80..96, z -1248..-1216      round the chapel at Edinboro, holed over its hall and the stair down (00)
     east    4 m   x 640..1472, z -1344..-1056  US 6N east of the fields: the outlet, the street, the park, the shore
     west    4 m   x -1616..-512, z -1344..-1040  US 6N west of the fields: its woods and French Creek Pines (WEST)
     outer  32 m   x -2400..4096, z -4608..2400 round the far one, north and east: the hills past the lake and up the road
     midN    8 m   x -448..192, z -4224..-1760  the interstate north of Edinboro, out to the road's end
     weigh   2 m   x -176..32, z -3424..-2496   the weigh station, its ramps and the inspection yard (WEIGH)
     hotel   2 m   x -176..64, z -3936..-3424   exit 168: its ramps and the hotel's pad (HOTEL) */
const RING_FAR ={x0:-2400, x1:2400, z0:-2400, z1:2400};
const RING_MIDN={x0:-448, x1:192, z0:-4224, z1:-1760};
const RING_WEIGH={x0:-176, x1:32, z0:-3424, z1:-2496};
const RING_HOTEL={x0:-176, x1:64, z0:-3936, z1:-3424};
// (holed under the weigh station's shed, where its stair goes down to the room under it: the shed's slab covers it)
// (and under the inspection garage's pit, 14w2: its walls and the slab round it cover the hole's edges)
const WEIGH_HOLES=[Object.assign({bare:true}, WEIGH.shed), {bare:true, x0:-30, x1:-28, z0:-2996, z1:-2978}];
// the hotel's pool, let into its pad (14w3: the basin, its coping over the hole's edge, the deck round it)
const HOTEL_HOLES=[{bare:true, x0:-4, x1:4, z0:-3710, z1:-3696}];
const RING_MID ={x0:-512, x1:640, z0:-1760, z1:1600};
const RING_NEAR={x0:-256, x1:448, z0:-336,  z1:344};
// and two more at 2 m along the interstate, so the ground under every ramp's merge, the crossovers and
// Edinboro's interchange follows the paving instead of an 8 m triangle cutting up through its edge
const RING_HWYN={x0:-272, x1:-48, z0:-1752, z1:-336}, RING_HWYS={x0:-272, x1:-48, z0:344, z1:568};
// and one at 4 m east along US 6N: the outlet, the street, the park and the lake's near shore (EAST)
const RING_EAST={x0:640, x1:1472, z0:-1344, z1:-1056};
// and one at 4 m north of it up Hollow Road, round the pretzel works (EAST.pretz, 14mc)
const RING_PRETZ={x0:640, x1:1056, z0:-2224, z1:-1344};      // (and the office park up the road, out to the shore)
// (round 63) and Maple Cove Cabins' ground east of it along the shore, 4 m, its outer sides stitched to the 16 m ground
const RING_COVE={x0:1056, x1:1472, z0:-2224, z1:-2016};      // (round 67: on east over Loon Point and its woods, 14mp)
// and one at 4 m west of that, over the hillside behind the bookstore and the apartments: Hollow Ridge Trail's woods (14mj)
const RING_TRAIL={x0:288, x1:640, z0:-2208, z1:-1760};      // (the whole of the mountain's walkable woods, to the summit, round 50)
// and one at 4 m west along US 6N past the west fields: the road through the woods and French Creek Pines (WEST), holed
// under the community hall, whose basement lounge is under it (the hall's floor and its skirting cover the hole's edges)
const RING_WEST={x0:-1616, x1:-512, z0:-1344, z1:-1040};
// (holed under the hall's lounge, and under the ranch house's basement and its pool, 14z2)
const WEST_HOLES=[Object.assign({bare:true}, WEST.hall), {bare:true, x0:-1440, x1:-1420, z0:-1164, z1:-1152}, {bare:true, x0:-1440, x1:-1424, z0:-1152, z1:-1140}];
// and let into that, a half-metre patch round the Perky Loon (14u), holed over its roastery under the house and over the
// stair down to it behind (on RING_EAST's 4 m lattice; the holes on its own, so the house and the stair's walls and
// apron cover their edges)
const LOON_RING={x0:1428, x1:1448, z0:-1192, z1:-1168};
const LOON_HOLES=[{x0:1433.5, x1:1441.5, z0:-1186.5, z1:-1179.5, bare:true}, {x0:1438.5, x1:1441.0, z0:-1179.5, z1:-1175.0, bare:true}];
// and a 2 m patch let into the 8 m ground round the tuning house by the tower (14s3), holed over its cellar (on its own 2 m
// lattice; the hut's walls stand over the hole's edges). The shelter further down is under the whole ground and needs no hole.
const TUNE_RING={x0:72, x1:104, z0:-1528, z1:-1504};
const TUNE_HOLES=[{x0:86, x1:94, z0:-1520, z1:-1514, bare:true}];
const TERRAIN_RINGS=[];
let TERRAIN_MAT=null, TERRAIN_TINT=null;      // (the ground's colour at a point, for whatever lies on it: 14y)
(function buildTerrain(){
  const campC=new T.Color(0x5a4a38), yardC=new T.Color(0x6e7440), rutC=new T.Color(0x5e5240);
  // (greens a mown Pennsylvania lawn has in August: olive, not lime; dry patches straw, low spots darker)
  // (round 65: a touch cooler and deeper. A lawn in sun reads as a green between olive and sap, about #4c6b36; the
  //  yellow is in its dry patches and the blue in its shade and its lush hollows, never all over it)
  const lawnC=new T.Color(0x4c6b36), mowC=new T.Color(0x55703a), vergeC=new T.Color(0x62703e),
        dryC=new T.Color(0x7a7646), lushC=new T.Color(0x395a32), farmGC=new T.Color(0x65683f),
        litterC=new T.Color(0x5f4d35), mossC=new T.Color(0x4d5a30), deepC=new T.Color(0x3d3729), leafC=new T.Color(0x76603e), wetC=new T.Color(0x2e281e),
        gravelC=new T.Color(0x8e8a7e), rockC=new T.Color(0x6f6a5c), bedC=new T.Color(0x5a5446), shoreC=new T.Color(0x857a60);
  const _c2=new T.Color();
  // the colour of the ground at (x,z): mown lawn, verge, or the forest floor
  function tint(x,z,y,slope,out){
    // the lawn runs a few metres into the trees before the litter wins
    const sd=Terrain.siteDist(x,z), m=smoothstep(1.5, 10, sd);
    const hd=Math.min(Math.abs(x-HWY.nb), Math.abs(x-HWY.sb));
    // lawn in the pad, verge grass along the road, litter under the trees
    out.copy(lawnC);
    if(Terrain.boxDist(SITE.pad,x,z)>2) out.lerp(mowC, smoothstep(2,30,Terrain.boxDist(SITE.pad,x,z)));
    out.lerp(vergeC, (1-smoothstep(6,22,hd))*0.75);
    // and never one green: clumps at a couple of scales, thinner and drier on the rises, lusher where it is low
    const g1=Terrain.fbm(x*0.045+3.1, z*0.045+7.7, 3), g2=Terrain.fbm(x*0.23+11.0, z*0.23+2.0, 2);
    out.lerp(dryC, smoothstep(0.52,0.74,g1)*0.38);
    out.lerp(lushC, smoothstep(0.44,0.22,g2)*0.28);
    // out in the farm country the grass between the fields and along the road is rank and dull, going to hay in
    // the dry: never the rest area's watered green
    const fd=Terrain.boxDist(EDIN.plain, x, z);
    if(fd<40) out.lerp(farmGC, (1-smoothstep(0, 40, fd))*(0.42+0.18*smoothstep(0.45, 0.7, g1)));
    // a band of gravel at the pavement's edge
    if(hd<7.2) out.lerp(gravelC, smoothstep(7.2,6.1,hd)*(Math.abs(x-HWY.nb)<7.2||Math.abs(x-HWY.sb)<7.2?1:0));
    // the floor of the woods: litter, moss in the damp, darker further in
    const patch=Terrain.fbm(x*0.07+5,z*0.07+1,3);
    _c2.copy(litterC).lerp(mossC, smoothstep(0.42,0.62,patch));
    _c2.lerp(deepC, smoothstep(8,40,sd)*0.7);
    // (round 67: and finer, the floor broken up the way leaf litter is: drifts of this year's paler leaves, dark
    //  hollows of old wet ones and bare earth, at a few metres and at under one, worked out here once for every
    //  vertex of the ground and nothing per pixel. On the 2 and 4 m ground it shows as it is; on the coarse rings
    //  the vertices only catch its average, which is the floor's colour as it was)
    if(m>0.02){ const f1=Terrain.fbm(x*0.31+1.7, z*0.31+9.3, 2), f2=hash2(x*1.37+0.5, z*1.37+3.1);
      _c2.lerp(leafC, smoothstep(0.55, 0.78, f1)*0.42).lerp(wetC, smoothstep(0.42, 0.22, f1)*0.38).multiplyScalar(0.92+0.16*f2); }
    out.lerp(_c2, m);
    // the camp: bare trodden dirt round the fire, going to litter at the edge
    const dc=Math.hypot(x-CAMP.x, z-CAMP.z);
    if(dc<CAMP.r+3) out.lerp(campC, (1-smoothstep(3.0, CAMP.r+1.5, dc))*0.8);
    // the yard: rank grass and goldenrod gone to seed, and the two ruts of the old drive
    const dh=Math.hypot(x-HOMESTEAD.x, (z-HOMESTEAD.z)*0.85);
    if(dh<HOMESTEAD.r+8){ out.lerp(yardC, (1-smoothstep(HOMESTEAD.r-5, HOMESTEAD.r+6, dh))*(0.55+0.3*Terrain.fbm(x*0.3,z*0.3,2)));
      if(z>HOMESTEAD.z+6) for(const rx of [-0.8,0.8]){ const q=Math.abs(x-(HOMESTEAD.x+2.6+rx+Math.sin(z*0.05)*1.2)); if(q<0.45) out.lerp(rutC, (1-q/0.45)*0.55); } }
    else if(z>HOMESTEAD.z+6 && Math.abs(x-HOMESTEAD.x-2.6)<5) for(const rx of [-0.8,0.8]){ const q=Math.abs(x-(HOMESTEAD.x+2.6+rx+Math.sin(z*0.05)*1.2)); if(q<0.45) out.lerp(rutC, (1-q/0.45)*0.35); }
    // the garage yard's gravel, spilling a little past its edge; the track's verges
    const ys=Terrain.boxSD(GARAGE.yard,x,z);
    if(ys<2) out.lerp(gravelC, (1-smoothstep(-0.8,1.6,ys))*0.55);
    const SB=Terrain.SERV_B;
    if(x>SB.x0 && x<SB.x1 && z>SB.z0 && z<SB.z1){ const q=distToPath(SERVICE,x,z).d;
      if(q<3.4) out.lerp(vergeC, (1-smoothstep(1.4,3.4,q))*0.55); }
    // the plant's compound is crushed stone to the fence and a little past it; the creek's bed is stones and silt
    const ws=Terrain.boxSD(WWTP,x,z);
    if(ws<2) out.lerp(gravelC, (1-smoothstep(-0.5,1.8,ws))*0.7);
    if(x>155 && z>70 && z<275){ const cq=distToPath(CREEK,x,z).d; if(cq<3.4) out.lerp(bedC, (1-smoothstep(1.0,3.4,cq))*0.85); }
    // the lake's edge: a band of wet sand and stones at the waterline
    const ls=Terrain.lakeSD(x,z);
    if(ls<4.5) out.lerp(shoreC, (1-smoothstep(0.4, 4.5, ls))*0.85);
    out.lerp(rockC, smoothstep(0.35,0.8,slope)*0.6);
  }
  /* how much of a point is lawn (the fine grain of TEX.lawn, 02, laid over the ground's map by the shader
     below) and how much of that is mown in stripes: the rest area's own lawn is, the farm's yard a little */
  function lawnAt(x,z,slope){
    const sd=Terrain.siteDist(x,z), hd=Math.min(Math.abs(x-HWY.nb), Math.abs(x-HWY.sb));
    let w=1-smoothstep(1.5, 10, sd);
    if(hd<7.2) w*=smoothstep(6.1, 7.2, hd);
    const dc=Math.hypot(x-CAMP.x, z-CAMP.z); if(dc<CAMP.r+3) w*=smoothstep(3.0, CAMP.r+1.5, dc);
    const ys=Terrain.boxSD(GARAGE.yard,x,z); if(ys<2) w*=smoothstep(-0.8, 1.6, ys);
    const ws=Terrain.boxSD(WWTP,x,z); if(ws<2) w*=smoothstep(-0.5, 1.8, ws);
    if(x>155 && z>70 && z<275){ const cq=distToPath(CREEK,x,z).d; if(cq<3.4) w*=smoothstep(1.0, 3.4, cq); }
    w*=1-smoothstep(0.35, 0.8, slope)*0.7;
    const F=EDIN.farm, farm=(x>F.x0+6 && x<F.x0+60 && z>F.z0+12 && z<F.z0+58) ? 0.6 : 0;
    const CH=EDIN.chapel, kirk=(x>CH.x0+2 && x<CH.x1-2 && z>CH.z0+4 && z<CH.z1-2) ? 0.7 : 0;      // (the churchyard is kept)
    const TW=EAST.town, town=(x>TW.x0+2 && x<TW.x1 && z>TW.z0+6 && z<TW.z1-2) ? 0.75 : 0;        // (and the street's yards and the park)
    if(Terrain.lakeSD(x,z)<3) w*=smoothstep(0.5, 3, Terrain.lakeSD(x,z));
    const mown=Math.max(1-smoothstep(0, 8, Terrain.boxDist(SITE.pad,x,z)), farm, kirk, town);
    return [w, w*mown*(hd<22 ? smoothstep(12, 22, hd) : 1)];
  }
  // (stitch: the cell of the coarser ground this patch is let into. Its border then takes that ground's heights, straight
  //  between the coarse corners as the coarse triangles draw them, so on a crest or in a hollow no sliver opens between the
  //  two and no apron is wanted)
  function grid(R,cell,holes,name,skirt,stitch,free){
    const x0=R.x0, x1=R.x1, z0=R.z0, z1=R.z1;
    const nx=Math.round((x1-x0)/cell), nz=Math.round((z1-z0)/cell);
    const RR={x0:x0, x1:x1, z0:z0, z1:z1, cell:cell, holes:holes||[], name:name, stitch:stitch||0, free:free||null};
    TERRAIN_RINGS.push(RR);
    const N=(nx+1)*(nz+1);
    const H=new Float32Array(N);
    for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++) H[j*(nx+1)+i]=_ringH(RR, x0+i*cell, z0+j*cell, Terrain.heightAt);      // (the field's own: the corners' memory comes later)
    const P=[], C=[], U=[], G2=[], IDX=[], c=new T.Color();
    for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++){
      const k=j*(nx+1)+i, x=x0+i*cell, z=z0+j*cell, y=H[k];
      const hx=H[j*(nx+1)+Math.min(nx,i+1)]-H[j*(nx+1)+Math.max(0,i-1)];
      const hz=H[Math.min(nz,j+1)*(nx+1)+i]-H[Math.max(0,j-1)*(nx+1)+i];
      const slope=Math.min(1, Math.hypot(hx,hz)/(cell*2));
      tint(x,z,y,slope,c);
      const micro=(hash2(x*0.37,z*0.37)-0.5)*0.10;
      const g=0.94+micro;
      P.push(x,y,z); U.push(x*0.25, z*0.25); C.push(c.r*g, c.g*g, c.b*g);
      const lw=lawnAt(x,z,slope); G2.push(lw[0], lw[1]);
    }
    const inHole=(cx0,cx1,cz0,cz1)=>{
      for(const h of holes||[]) if(cx0>=h.x0 && cx1<=h.x1 && cz0>=h.z0 && cz1<=h.z1) return true;
      return false;
    };
    for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){
      const cx0=x0+i*cell, cz0=z0+j*cell;
      if(inHole(cx0, cx0+cell, cz0, cz0+cell)) continue;
      const a=j*(nx+1)+i, b=a+1, d=a+nx+1, e=d+1;
      IDX.push(a,d,b, b,d,e);
    }
    // a single-wound apron off every border and round every hole: two
    // windings sum their normals to zero and shade black
    const hangSkirt=(ring,drop)=>{
      const base=P.length/3;
      for(let pass=0;pass<2;pass++) for(const v of ring){
        P.push(P[v*3], P[v*3+1]-(pass?drop:0), P[v*3+2]);
        C.push(C[v*3]*(pass?0.8:1), C[v*3+1]*(pass?0.8:1), C[v*3+2]*(pass?0.8:1));
        U.push(U[v*2], U[v*2+1]+(pass?drop*0.25:0)); G2.push(G2[v*2]*(pass?0:1), 0);
      }
      const n=ring.length;
      for(let k=0;k<n-1;k++){
        const a1=base+k, b1=base+k+1, a2=base+n+k, b2=base+n+k+1;
        IDX.push(a1,a2,b1, b1,a2,b2);
      }
    };
    if(skirt){
      const border=[];
      for(let i=0;i<=nx;i++) border.push(i);
      for(let j=1;j<=nz;j++) border.push(j*(nx+1)+nx);
      for(let i=nx-1;i>=0;i--) border.push(nz*(nx+1)+i);
      for(let j=nz-1;j>=1;j--) border.push(j*(nx+1));
      border.push(0);
      hangSkirt(border, skirt);
      for(const h of holes||[]){
        if(h.bare) continue;
        const i0=Math.round((h.x0-x0)/cell), i1=Math.round((h.x1-x0)/cell);
        const j0=Math.round((h.z0-z0)/cell), j1=Math.round((h.z1-z0)/cell);
        if(i0<0 || j0<0 || i1>nx || j1>nz || i1-i0<1 || j1-j0<1) continue;
        const ring=[];
        for(let i=i0;i<=i1;i++) ring.push(j0*(nx+1)+i);
        for(let j=j0+1;j<=j1;j++) ring.push(j*(nx+1)+i1);
        for(let i=i1-1;i>=i0;i--) ring.push(j1*(nx+1)+i);
        for(let j=j1-1;j>=j0;j--) ring.push(j*(nx+1)+i0);
        hangSkirt(ring, skirt);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P,3));
    g.setAttribute("color",    new T.Float32BufferAttribute(C,3));
    g.setAttribute("uv",       new T.Float32BufferAttribute(U,2));
    g.setAttribute("grass",    new T.Float32BufferAttribute(G2,2));
    g.setIndex(IDX); g.computeVertexNormals();
    if(!TERRAIN_MAT){ TERRAIN_MAT=new T.MeshStandardMaterial({vertexColors:true, map:TEX.ground,
                          roughness:0.97, metalness:0, side:T.DoubleSide});
      /* the lawn: TEX.lawn at 1.6 m, and multiplied with itself at 7.3 m (more of that further off) so no repeat
         shows near or far; and where it is mown, bands down the lawn along z that go light and dark as you look
         along them one way or the other, the way grass laid over by a mower does, and fade side on */
      TERRAIN_MAT.onBeforeCompile=(sh)=>{
        sh.uniforms.lawnMap={value:TEX.lawn}; sh.uniforms.uFx=FX_U;
        // (the ground's own grain, like a field's rows, eases to its average colour with distance: fine speckle a
        //  hundred metres off is finer than the pixels it is drawn with, and crawls as you move)
        sh.uniforms.uGMean={value:(function(){ try{ const c=TEX.ground.image, d=c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let r=0, g=0, b=0;
          for(let i=0;i<d.length;i+=16){ r+=d[i]; g+=d[i+1]; b+=d[i+2]; } const n=d.length/16*255; return new T.Color(r/n, g/n, b/n); }catch(e){ return new T.Color(0.5, 0.5, 0.5); } })()};
        sh.vertexShader=sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 grass;\nvarying vec2 vGrass;\nvarying vec3 vWPos;")
          .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGrass=grass; vWPos=(modelMatrix*vec4(transformed,1.0)).xyz;");
        sh.fragmentShader=sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D lawnMap;\nuniform float uFx;\nuniform vec3 uGMean;\nvarying vec2 vGrass;\nvarying vec3 vWPos;\n"+
            "float lawnH(vec2 p){ return fract(sin(dot(mod(p, 289.0), vec2(127.1, 311.7)))*43758.5453); }\n"+
            "float lawnN(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(lawnH(i), lawnH(i+vec2(1,0)), f.x), mix(lawnH(i+vec2(0,1)), lawnH(i+vec2(1,1)), f.x), f.y); }")
          .replace("#include <map_fragment>", `
            vec4 texelColor = mapTexelToLinear( texture2D( map, vUv ) );
            texelColor.rgb = mix( texelColor.rgb, uGMean, 0.85*smoothstep( 30.0, 220.0, distance( vWPos, cameraPosition ) ) );
            if(vGrass.x > 0.003){
              float fd = smoothstep(6.0, 60.0, distance(vWPos, cameraPosition));
              vec3 l1 = mapTexelToLinear(texture2D(lawnMap, vWPos.xz*0.625)).rgb;
              vec3 lw = l1;
              if(uFx > 0.5){ vec3 l2 = mapTexelToLinear(texture2D(lawnMap, vWPos.xz*0.137 + vec2(0.37, 0.71))).rgb;
                lw = mix(l1, l1*l2*1.32, 0.35 + 0.45*fd); }
              // (round 65: the lawn is never one green. Patches at about 5, 14 and 40 m, worked out per pixel, so even the
              //  16 m and 32 m ground has them: warmer and lighter where it runs dry, cooler and deeper where it is lush,
              //  a value noise on two octaves each, cheap; at SURFACE DETAIL 0 the mean, which is the colour as it was)
              if(uFx > 0.5){ vec2 q = vWPos.xz;
                float n1 = lawnN(q*0.071 + vec2(3.7, 1.9)), n2 = lawnN(q*0.193 + vec2(8.1, 4.4)), n3 = lawnN(q*0.025 + vec2(1.3, 6.2));
                float dry = smoothstep(0.50, 0.80, n3*0.55 + n1*0.45), lush = smoothstep(0.55, 0.20, n1*0.6 + n2*0.4);
                lw *= mix(vec3(1.0), vec3(1.16, 1.08, 0.86), dry*0.7);
                lw *= mix(vec3(1.0), vec3(0.84, 0.94, 0.92), lush*0.75);
                lw *= 0.93 + 0.14*n2; }
              // (round 65: a lawn is not one colour from every side. Looking down into it you see the deep green of the blades
              //  and the shade among them; along it, at a grazing angle, the blades' waxy sides, paler, greyer and a little
              //  blue with the sky. And it was lime: held down a little in brightness and in how green it is)
              { vec3 vv = normalize(vWPos - cameraPosition); float gz = 1.0 - smoothstep(0.08, 0.75, abs(vv.y));
                float lu = dot(lw, vec3(0.299, 0.587, 0.114));
                vec3 deep = mix(vec3(lu), lw, 1.08)*vec3(0.84, 0.88, 0.80);
                vec3 sheen = mix(vec3(lu), lw, 0.62)*vec3(1.04, 1.06, 1.10);
                lw = mix(deep, sheen, gz)*0.9; }
              texelColor.rgb = mix(texelColor.rgb, lw*1.06, vGrass.x);
              float band = smoothstep(0.38, 0.62, abs(fract(vWPos.x/2.6) - 0.5)*2.0) - 0.5;
              vec3 vd = normalize(vWPos - cameraPosition);
              texelColor.rgb *= 1.0 + band*vd.z*0.20*vGrass.y*(1.0 - 0.6*fd);
            }
            diffuseColor *= texelColor;`)
          /* and the ground is never as smooth as its grid: the 16 m and 32 m rings far off are one even slope lit
             one even way. So the normal takes a little roll from a few long, crossing swells (twenty and forty
             metres, in no line with the grid) and finer hummocks; it is fainter on what is walked on close to, and
             fades where a pixel is wider than a hummock so the far fields don't shimmer */
          .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
            if(uFx > 0.5){ vec2 p=vWPos.xz; float fw=length(fwidth(p)); vec2 gr=vec2(0.0);
              const vec2 D0=vec2(0.83, 0.56), D1=vec2(-0.41, 0.91), D2=vec2(0.97, -0.24), D3=vec2(-0.71, -0.70);
              gr+=0.050*cos(dot(p, D0)*0.157+1.3)*D0+0.045*cos(dot(p, D1)*0.149+4.1)*D1;
              gr+=0.060*cos(dot(p, D2)*0.311+2.2)*D2*(1.0-smoothstep(4.0, 10.0, fw));
              gr+=0.055*cos(dot(p, D3)*0.73+0.4)*D3*(1.0-smoothstep(1.5, 4.0, fw));
              gr*=0.35+0.65*smoothstep(25.0, 90.0, distance(vWPos, cameraPosition));
              normal=normalize(normal-mat3(viewMatrix)*vec3(gr.x, 0.0, gr.y)*2.2);
              // (round 65: close to, the lawn's own blades lift and shade it: a bump from the grain's light and dark, gone by 22 m.
              //  Round 67: where the screen gives no slope across a pixel (dFdx and dFdy of the view position both nothing,
              //  as SwiftShader gave for every lawn pixel within about 4.5 m), det is 0 and the normal was normalize of
              //  nothing: NaN, lit as a flat grey band across the foot of the view, day and night. Then it is left alone)
              float bd = distance(vWPos, cameraPosition);
              if(vGrass.x > 0.05 && bd < 22.0){ float hb = dot(texture2D(lawnMap, vWPos.xz*0.625).rgb, vec3(0.33));
                vec2 dh = vec2(dFdx(hb), dFdy(hb))*0.035*vGrass.x*(1.0 - smoothstep(10.0, 22.0, bd));
                vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
                float det = dot(sx, r1); if(abs(det) > 1e-10) normal = normalize(abs(det)*normal - sign(det)*(dh.x*r1 + dh.y*r2)); } }`);
      };
      TERRAIN_MAT.extensions={derivatives:true};
      TERRAIN_MAT.customProgramCacheKey=()=>"terrain-lawn";
    }
    // (cut into tiles sixty-four cells across and never under 256 m, 01's tileSheet: only the ground in view is drawn.
    //  Smaller, the 2 m ground along the interstate was thirty-odd draws from the car lot for very little culled)
    return tileSheet(g, Math.max(cell*64, 256), (tg)=>{ const mesh=new T.Mesh(tg, TERRAIN_MAT); mesh.receiveShadow=true; mesh.name=name; mesh.matrixAutoUpdate=false;
      scene.add(mesh); return mesh; });
  }
  TERRAIN_TINT=tint;
  grid(GROUND_EDGE, 32, [RING_FAR, RING_MIDN], "ground-outer", 60);
  grid(RING_FAR, 16, [RING_MID, RING_EAST, RING_MIDN, RING_WEST, RING_PRETZ, RING_TRAIL, RING_TUN, RING_COVE], "ground-far", 40);      // (16 m: the hills' skylines round, not faceted)
  grid(RING_MIDN, 8, [RING_WEIGH, RING_HOTEL], "ground-midn", 24);
  grid(RING_WEIGH, 2, WEIGH_HOLES, "ground-weigh", 6);
  grid(RING_HOTEL, 2, HOTEL_HOLES, "ground-hotel", 6);
  grid(RING_MID, 8, [RING_NEAR, RING_HWYN, RING_HWYS, KIRK_RING, TUNE_RING], "ground-mid", 24);
  grid(RING_NEAR, 2, [GEN_HOLE], "ground-near", 6);
  grid(RING_HWYN, 2, [], "ground-hwyn", 6);
  grid(RING_HWYS, 2, [], "ground-hwys", 6);
  grid(RING_EAST, 4, [LOON_RING], "ground-east", 6);
  grid(RING_PRETZ, 4, FUN_HOLES, "ground-pretz", 6);
  grid(RING_TRAIL, 4, [], "ground-trail", 6);
  grid(RING_COVE, 4, [], "ground-cove", 6, 16, {x0:true});      // (its west side meets the fun park's 4 m ground, which it is not stitched to)
  grid(RING_TUN, 4, TUN_HOLES, "ground-tun", 6, 16, {x0:true});      // (its west side meets the 4 m ground of Lake Street's, which it is not stitched to)
  grid(RING_WEST, 4, WEST_HOLES, "ground-west", 6);
  grid(LOON_RING, 0.5, LOON_HOLES, "ground-loon", 0);       // (no apron: it meets the 4 m ground on the street's flat)
  grid(KIRK_RING, 2, KIRK_HOLES, "ground-kirk", 0, 8);              // (no apron: its border is stitched to the 8 m ground, and one would hang through the hall)
  grid(TUNE_RING, 2, TUNE_HOLES, "ground-tune", 0, 8);              // (no apron: its border is stitched to the 8 m ground's edges, so no sliver opens on the crest)
  TERRAIN_RINGS.sort((a,b)=>a.cell-b.cell);        // finest ring wins
})();

/* The height of the ground you can SEE: find the finest ring that actually
   draws a triangle here and interpolate it. On a slope the drawn triangle and
   the field it was sampled from differ, and you stand on what is drawn. */
/* The rings' corners, remembered: the field is fixed once the ground is built, and every foot, wheel and walker asks
   after the same few corners frame after frame. Cleared when it grows past a quarter of a million. */
const _GH=new Map();
// the height a ring draws at one of its corners: the field's, or, on a stitched patch's border, the coarse edge's
function _ringH(R, x, z, f){
  const h=f || _gh, s=R.stitch; if(!s) return h(x, z);
  const e=1e-4, F=R.free||{}, onX=(!F.x0 && Math.abs(x-R.x0)<e) || (!F.x1 && Math.abs(x-R.x1)<e), onZ=(!F.z0 && Math.abs(z-R.z0)<e) || (!F.z1 && Math.abs(z-R.z1)<e);
  if(onX && !onZ){ const a=R.z0+Math.floor((z-R.z0)/s+1e-6)*s, t=(z-a)/s; return t<1e-6 ? h(x, a) : h(x, a)+(h(x, a+s)-h(x, a))*t; }
  if(onZ && !onX){ const a=R.x0+Math.floor((x-R.x0)/s+1e-6)*s, t=(x-a)/s; return t<1e-6 ? h(a, z) : h(a, z)+(h(a+s, z)-h(a, z))*t; }
  return h(x, z);
}
function _gh(x, z){
  const k=Math.round(x*16+100000)*400009+Math.round(z*16+100000);       // (to a sixteenth of a metre: no two rings' corners are closer)
  let h=_GH.get(k);
  if(h===undefined){ if(_GH.size>250000) _GH.clear(); h=Terrain.heightAt(x, z); _GH.set(k, h); }
  return h;
}
function groundAt(x,z){
  for(let r=0;r<TERRAIN_RINGS.length;r++){
    const R=TERRAIN_RINGS[r];
    if(x<R.x0 || x>R.x1 || z<R.z0 || z>R.z1) continue;
    const c=R.cell;
    let i=Math.floor((x-R.x0)/c), j=Math.floor((z-R.z0)/c);
    const nx=Math.round((R.x1-R.x0)/c), nz=Math.round((R.z1-R.z0)/c);
    if(i<0) i=0; if(j<0) j=0; if(i>=nx) i=nx-1; if(j>=nz) j=nz-1;
    const cx0=R.x0+i*c, cz0=R.z0+j*c;
    let holed=false;
    for(let k=0;k<R.holes.length;k++){
      const h=R.holes[k];
      if(cx0>=h.x0 && cx0+c<=h.x1 && cz0>=h.z0 && cz0+c<=h.z1){ holed=true; break; }
    }
    if(holed) continue;
    const u=Math.min(1,Math.max(0,(x-cx0)/c)), v=Math.min(1,Math.max(0,(z-cz0)/c));
    const hb=_ringH(R, cx0+c, cz0), hd=_ringH(R, cx0, cz0+c);
    if(u+v<=1){ const ha=_ringH(R, cx0, cz0); return ha + (hb-ha)*u + (hd-ha)*v; }
    const he=_ringH(R, cx0+c, cz0+c);
    return he + (hd-he)*(1-u) + (hb-he)*(1-v);
  }
  return Terrain.heightAt(x,z);
}
Terrain.groundAt=groundAt;
