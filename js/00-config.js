"use strict";
/* REST AREA · 00-config.js
   scene config, the site plan, image slots
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* =========================================================================
   REST AREA — a first-person walkable Pennsylvania highway rest stop.
   Built on the Low Desert engine (hand-rolled, three.js r128, canvas-drawn
   textures, layered lighting, AABB colliders, fixed 1/60 timestep). The
   engine is the motel's; the content — the woods, the interstate, the
   brick pavilion, the substation in the trees — is this world's own.
   ========================================================================= */

/* ----------------------------------------------------------------------
   0 · SCENE CONFIG
   World: metres; +y up; +x east; +z SOUTH (yaw 0 looks down -z, which the
   compass calls north). I-79 runs north-south along z, west of the site.
   ---------------------------------------------------------------------- */
const NEXT_SCENE_URL = null;
// on the walk by the car lot, out of the cars' way, the lot on your left
// and the pavilion ahead with the woods behind it
const SPAWN   = { x: -25.2, z: 36.0, yaw: -0.55 };
const EYE     = 1.66;
const PLAYER_R= 0.34;

/* ----------------------------------------------------------------------
   THE SITE PLAN, taken off the overhead at about 5.3 px a metre.
   Read west to east: the northbound carriageway, a mown strip, the truck
   lot with its angled stalls, a planted island, the car lot, the walk, the
   plaza and the pavilion, then lawn and the picnic grove running back to
   the trees. Everything is flat at y = 0 inside the pad; the woods rise
   away from it on every side.
   ---------------------------------------------------------------------- */
const HWY = {
  nb:-112,          // northbound centre line (traffic runs toward -z)
  sb:-158,          // southbound centre line, beyond a wooded median
  lane:3.65,        // two lanes each way
  shR:3.0,          // right (outside) shoulder
  shL:1.2,          // left (median) shoulder
  len:3600,         // (the old drawn length, ±1800: the road now runs from zN to zS)
  zN:-4200,         // the drawn road's north end: past Edinboro, past the weigh station (14w), on into the haze
  zS:1800,          // and its south end
  wrap:1560,        // traffic runs a loop this far either side of you (clamped to the road's ends) and wraps round it
  flat:560,         // the road is level at y = 0 for |z| < flat
  endN:-4060,       // where you can go no further north (past exit 168, 14w3), and south (07's walls across the corridor)
  endS:1720,
};
// emergency crossovers: a paved cut through the median, level with the road, where a trooper or a
// plow turns round (and anybody else, if nobody is looking). All inside the level stretch. 04
// grades the berm across the swale, 07 leaves the treelines and the median walls open there,
// 08 lays the paving and the signs
const CROSSOVERS=[{z:-250, hw:4.5}, {z:-520, hw:4.5}, {z:470, hw:4.5}];
const SITE = {
  truck: {x0:-90, x1:-60,  z0:-150, z1:108},   // the truck lot
  island:{x0:-60, x1:-46,  z0:-128, z1:84},    // planted median between the lots
  car:   {x0:-46, x1:-26,  z0:-150, z1:108},   // the car lot (stalls -104..60)
  walk:  {x0:-26, x1:-21.5,z0:-108, z1:74},    // raised walk along the car lot
  plaza: {x0:-21.5,x1:-6.0,z0:-19,  z1:19},    // in front of the pavilion
  pad:   {x0:-98, x1:34,   z0:-162, z1:118},   // graded flat at y = 0
  sub:   {x0:60,  x1:90,   z0:-184, z1:-154, y:2.6},   // the substation compound
  // everything inside here is real, walkable, instanced woods; outside it
  // the forest is a canopy seen from the road and the air
  // (east, behind the building, it runs a long way back: there is a path
  // out there, and a camp at the end of it — 04-terrain, 14d)
  zone:  {x0:-240, x1:416, z0:-328, z1:342},   // (south to 342: the service track runs on past the plant to its own end;
                                                 //  2 m short of the fine ground's edge at 344, so the curtain is not hung in it)
  walkInset: 22,       // how far inside the zone's edge the walk stops: the curtain is always seen through trees
  walkInsetE: 58,      // and on the east, a little past the posted line, where the woods are open and you can see further
};
// the car-lot aisle, and the stall rows either side of it
const CARLOT = { aisle0:-40.5, aisle1:-32.0, stallZ0:-104, stallZ1:60, stallW:2.75,
  // east-row stalls by the walk, by index from stallZ0: three accessible
  // stalls (the middle one van-accessible) with a hatched aisle between each
  ada:{35:"ada", 36:"aisle", 37:"van", 38:"aisle", 39:"ada"} };
// the truck lot: an aisle down the east side, stalls angled off it
const TRUCKLOT = { aisle0:-70, aisle1:-60, stallZ0:-138, stallZ1:94, angle:0.52, pitch:8.4 };
// under the generator house (12, 12b): the stairwell cut through its floor,
// and the hole in the near ground ring it needs, on that ring's 2 m lattice
// and bare (no apron hung round it: that would hang through the room below)
const GEN_PIT  = { x0:83.0, x1:86.75, z0:-177.35, z1:-176.25 };
const GEN_HOLE = { x0:82, x1:88, z0:-178, z1:-176, bare:true };
// round the chapel at Edinboro (14l): a patch of the 2 m lattice let into the 8 m ground, holed where the fellowship
// hall is under the chapel and where the stair down to it is dug out behind; both bare, the walls hide their edges
const KIRK_RING = { x0:80, x1:96, z0:-1248, z1:-1216 };
// the ground's own edge (04 draws its last, 32 m ring out to it; 03's haze takes the world wholly into the sky against it)
const GROUND_EDGE={x0:-2400, x1:4096, z0:-4608, z1:2400};
const KIRK_HOLES= [{ x0:84, x1:94, z0:-1238, z1:-1222, bare:true }, { x0:84, x1:88, z0:-1244, z1:-1238, bare:true }];
// the vending room on the island, by the truck lot (13b), and its walk round it
const VENDHUT  = { x0:-55.4, x1:-50.6, z0:-3.6, z1:4.6, apron:{z0:-6.6, z1:7.6} };

/* ----------------------------------------------------------------------
   0b · IMAGE SLOTS
   Printed surfaces are drawn on canvases at build time. Any slot can be
   replaced by a hosted picture: put a URL against the key and it is loaded
   at run time, if the host allows cross-origin reads, with the canvas art
   as the fallback. Each slot has a FIXED aspect ratio (w:h).
     brochure  4:9   the rack in the lobby
     poster    3:4   the bulletin board's notices
     map       3:2   the framed state map
     vend      1:2   vending machine fronts
   ---------------------------------------------------------------------- */
const SLOT = { brochure:[4,9], poster:[3,4], map:[3,2], vend:[1,2], tv:[4,3] };
const IMAGE_PROXY="";
const IMAGES = {};
