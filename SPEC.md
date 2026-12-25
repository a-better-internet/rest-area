# SPEC · Round 67 · A graphics sweep that keeps the frame budget

Status: DRAFT for critique and owner approval. Nothing is built yet.

All screenshots cited below are in
`/tmp/claude-0/s/706888555958/scratchpad/r67/draft-shots/` (1280 × 720, `tools/shot.js`,
SwiftShader, default first-run graphics: MEDIUM, resolution AUTO). The shot lists that made them are
`b1.json`, `b2.json` and `b3.json` in `/tmp/claude-0/s/706888555958/scratchpad/r67/`.
Extra perf numbers are in `/tmp/claude-0/s/706888555958/scratchpad/r67/perf-extra.txt`.

## Goal

Find and fix the graphical shortcomings that show across the whole world, worst first. Each fix
must stay inside a hard performance budget that is measured before and after, because rounds 31
and 52 halved the frame's cost and that work must not be lost. "Comprehensive" means a sweep by
*kind of fault*, run over every place, instead of a pass over each of 114 files. Each fault class
gets one fix in the shared code (03, 04, 07, 01, 15, 16, 19). Hand fixes in a single place are
kept to the few places where the shared fix cannot reach. The round also finds and records a
regression that is already there: the places added since round 59 are over the draw budget that
round 52 set.

## Questioning the idea

- **"Comprehensive" cannot mean every object.** There are about 120 warp places, 19,000 meshes
  and 42,000 tree instances. One sweep that touches everything can't be reviewed or measured, and
  it would land as one huge diff. So: sweep by fault class, fix in shared code, and prove it with
  the same screenshot set before and after.
- **"Don't lose the processor work" needs a number.** Today there is a baseline for 8 places and
  no tolerance. This spec sets tolerances, and it adds the newer places to `tools/perf.js` so that
  a regression there shows up too. Several of those places are already over budget (finding P0-2).
- **Some faults are taste, not bugs.** Leaf edges, shadow softness, how dark night is and how
  much haze there is at dusk are trade-offs against cost or mood. They are listed as open
  questions for the owner. They are not fixed by default.
- **The headless renderer is not the Mac.** SwiftShader draws the same picture but does not
  measure GPU time. So the budget is counted in draws, shadow draws, triangles and script ms. It
  does not use FPS. Anything costly per pixel must also be gated by `FX_U` (SURFACE DETAIL) or by
  a menu level.

## Scope

In scope (the fault classes, each with a shared fix):

1. Faults that are bugs or cost frames: the `p.v` clash, the places over the draw budget, sun
   shadows drawn underground.
2. Sky or pale slivers through hills, and the far ridges' pale "snow" fringe.
3. The canopy shell read close up: a smooth lime "reptile-scale" hill where real trees should
   stand.
4. Thin things that break into dashes far off: power wires, guy wires, lot stripes.
5. Never plain white (round 38/47): car and trailer paints, chaises, and pale slabs that render
   white.
6. Dusk and night look: the dusk haze that whitens trees, and lamps that light nothing.
7. Paving and ground: jagged pave edges, visible asphalt tiling, bare tan dirt under the woods.
8. One-off faults seen in the sweep (listed under P2/P3), fixed where cheap.

Out of scope this round:

- New places, new games, gameplay and audio.
- Replacing the tree model, the puff foliage or the shadow cascade. These are tuned only through
  their existing knobs, if the owner says so.
- Post-processing (SSAO, bloom passes, TAA). Each is a full-screen pass that the UHD 630 can't
  afford at Retina.
- Zombie mode's look (it has its own gloom rules), and the arcade cabinets' own screens.
- Any change to physics, driving figures or walk routes, except where a visual fix moves a
  collider.

## Decisions and reasons

| Decision | Why |
|---|---|
| Sweep by fault class, fix in shared files first | One fix reaches every place, and the review stays small. 114 hand passes would never be checked. |
| A fixed screenshot set (the ~95 shots here), re-shot after each class | Before/after pictures of the same views are the only honest test of a look change. |
| Fix P0 (bugs and budget) before any look change | A look change measured on top of a running leak or an over-budget scene measures the wrong thing. |
| Count draws, shadow draws, triangles and script ms. Never headless FPS | SwiftShader's FPS says nothing about the Intel UHD 630. Round 52 showed that draws are the cost there. |
| No new lights, no light toggling; night pools are decals or emissive | Round 28/31 rule: a change in the light count recompiles every shader (a freeze of a second or more on the Mac). A lamp's `dist` bounds its cost. |
| Per-pixel additions gated by `FX_U` (and SURFACE DETAIL 0 takes the mean) | The rule from round 31. The Intel chip at Retina is the floor. |
| Taste items (leaf edges, shadow softness, night darkness, haze strength) wait for the owner | They trade cost or mood. A builder should not guess them. |
| One builder, then a reviewer subagent | A shared global scope across 114 scripts. Parallel builders collide unless each has its own worktree and the owner says yes. |

## Performance budget (HARD)

### Baseline

From `tools/perf.js` on this machine, before any change, default GFX
(`{"res":1,"fps":60,"shadows":1,"draw":1,"lights":8,"aa":false,"fx":true}`):

| Place | draws | shadow | Mtri | msFrame | msUpdate |
|---|---|---|---|---|---|
| THE CAR LOT | 1164 | 70 | 2.03 | 14.5 | 2.2 |
| LAKE STREET | 895 | 247 | 1.85 | 14.9 | 2.1 |
| HOLLOW ROAD CORPORATE PARK | 814 | 52 | 2.83 | 10.6 | 1.9 |
| FRENCH CREEK PINES | 447 | 71 | 1.24 | 8.9 | 1.9 |
| HOLLOW RIDGE TRAILHEAD | 665 | 222 | 1.47 | 11.3 | 1.4 |
| THE ARCADE | 657 | 57 | 0.48 | 12.1 | 1.8 |
| I-79 CROSSOVER | 917 | 195 | 1.55 | 11.1 | 1.4 |
| EDINBORO BEER | 986 | 201 | 1.60 | 10.1 | 1.2 |
| **ALL** | **6545** | **1115** | **13.05** | **93.5** | **13.9** |

Second set, measured for this draft (`perf-extra.txt`). These places are not in perf.js's default
`SPOTS`:

| Place | draws | shadow | Mtri | msFrame | msUpdate |
|---|---|---|---|---|---|
| LAKESHORE FUN PARK | **1986** | 130 | 4.81 | 23.7 | 2.6 |
| THE COSMIC OWL, INSIDE | **1681** | 95 | 4.01 | 25.5 | 2.8 |
| MAPLE COVE CABINS | **1524** | 208 | 4.40 | 21.0 | 2.6 |
| THE VELVET ROOM (underground) | **1371** | **327** | 1.83 | 24.0 | 2.2 |
| HOLLOW RIDGE OVERLOOK | 1193 | 172 | 4.12 | 11.0 | 1.5 |
| ELK CREEK SUITES | 1105 | 91 | 3.01 | 20.1 | 2.4 |
| THE LAKESIDE DIVE | 617 | 352 | 2.10 | 13.4 | 2.1 |
| THE AINSWORTH FREE LIBRARY | 347 | 65 | 1.15 | 11.5 | 2.1 |

### Tolerances (every commit, against the numbers just before it)

- Per place in either set: view draws up by no more than **max(25, 3%)**, and shadow draws up by
  no more than **max(15, 5%)**.
- Per place: triangles up by no more than **5%**. msFrame up by no more than **10%** (take the
  median of two runs, since this machine is shared). msUpdate up by no more than **0.3 ms**.
- Totals for the first set: draws ≤ **6,740** (+3%), shadow draws ≤ **1,170** (+5%), triangles
  ≤ **13.7 M** (+5%), frames ≤ **98 ms**.
  *Restated in the build (round 67):* the shadow cap above was set from the old way of counting,
  in which the counted frame might not draw the wide map. With `_keyFresh` (perf.js forces it) the
  old code measures **1,691** shadow draws for the first set (1,690 on a second run), so that is the
  cap's basis now: shadow draws for the first set ≤ **1,776** (+5%). Per place the tolerances are
  taken against the new-method numbers in the build log. After C the first set is at 1,240.
- The places over budget (draws > 1,000 on MEDIUM, round 52's guide) may only go **down**. The
  target for this round is each of them ≤ 1,200 draws, and the velvet room ≤ 60 shadow draws.
- Any commit that adds per-pixel work states its cost at FX on and FX off. At FX off the extra
  work must be zero.
- `tools/perf.js`'s default `SPOTS` grows to include the second set, so later rounds are held to
  the same budget.

### Rules every change must keep (from CLAUDE.md, rounds 28–53)

- A place's hand-merged detail goes through `detailMesh` (64 m tiles, `cullBaked` by `DRAW_LEVELS`).
  Never use a plain `new T.Mesh(mergeEntries(...))` for it.
- Big sheets go through `tileSheet`. Anything that never moves sets `matrixAutoUpdate=false`.
- Loose meshes are culled by 18c's `cullLoose` (layer 1, never `visible`). No camera may enable
  layer 1. `userData.noCull` only for things that must be seen from anywhere.
- Never an `InstancedMesh` for something drawn hundreds of times a frame. Trees are a plain Mesh
  over an `InstancedBufferGeometry`. Never `frustumCulled=false` with a world-sized reach.
- Never change which lights are in the scene, or `castShadow`, at run time. Turn a light to
  intensity 0 instead. The sun's shade goes through `keyShadeWant` / `keyShadow()`. Keep a lamp's
  `dist` honest.
- Per-pixel work reads `uFx` (`FX_U`) and takes the mean at 0. Patterns finer than a pixel fade to
  their average with distance (`soft` textures, fade by `fwidth`).
- Nothing grows or shrinks with distance in the woods: it dissolves (`FADE_GLSL`). There is one
  model per tree at every distance.
- The shadow maps are drawn every other frame on LOW/MEDIUM only while nothing quick is in them.
  The key moves only on a frame its map is drawn.
- A matrix is made again only when it changes (01's `updateMatrixWorld`). Do not call
  `updateMatrix()` by hand.
- Anything a mode builds at its start goes through `gfxWarm`.
- The floor is the Intel UHD Graphics 630 Mac at Retina. AUTO resolution never goes past 1× on
  an integrated chip. Anything costly scales with a menu setting.
- No local name hides a global, and no global is made twice (`tools/shadows.js`).

## Findings (prioritised)

Severity: **P0** a bug, or a cost to frames. **P1** shows across the world. **P2** shows in a place
or two. **P3** polish. Cost is the expected change to the budget once fixed.

### P0 — bugs and budget

**P0-1. A walker's eased speed overwrites the person's vehicle record (`p.v`). A string then
grows every frame.**
- Seen: the `shot.js` run for b1 printed `[pageerror] Cannot create property 'col' on string
  '[object Object]NaNNaNNaN…'` twice (after a26 and a29, while the custodian works).
- Cause: round 60's easing (`14b-people.js:656`, `14q-townsfolk.js:119/143/146/292`) writes
  `p.v` as a speed. But `14b-people.js:921` (drivers, `v:v`) and `14h-custodian.js:152`
  (`v:{col:null}`) already use `p.v` for the vehicle and its collider. `p.v + clamp(vt-p.v,…)` turns
  the object into a string that grows by "NaN" every frame. That costs memory and time, and the
  cart or mower collider is lost (`14h:359–368` throws).
- Fix: rename the eased speed (for example `p.spd`) everywhere round 60 added it. Run the crowd
  and custodian for a few game minutes headless and check that no page error appears.
- Cost: negative (a leak removed).

**P0-2. The places added since round 59 are over round 52's draw guide.**
- Seen: the second perf table. The fun park (1,986), Cosmic Owl inside (1,681), Maple Cove
  (1,524), velvet room (1,371), overlook (1,193) and hotel (1,105) are all above the ~1,000 draws
  on MEDIUM. The fun park at night drew 2,404 calls (`b09_funpark_night` log line).
- Likely cause: loose meshes, glass and glow pieces kept as separate meshes, and per-object
  materials in `14ml`, `14mk`, `14mn`, `12f` and `14w3`.
- Fix: one place at a time, list its meshes by draw (a perf.js mode that dumps the top 40 by
  material and object). Then merge statics into `detailMesh`, share materials, and put repeated
  props on atlases. Each place's draws come down with no visual change (before/after shots
  identical).
- Cost: draws −30 to −40% at those places.

**P0-3. Sun shadows are drawn underground.**
- Seen: THE VELVET ROOM does 327 shadow draws, and the Lakeside Dive 352. Both are above any
  baseline place. Under ground, the sun's map can't be seen.
- Fix: while `SURFACE_HIDDEN` holds (06), draw in the key's far planes through `keyShadeWant`
  (never toggle `castShadow`). Check that the near map's casters are limited to what is in the
  room. Look at why the Dive's shadow count is high (its pole lamps? the woods behind it?).
- Cost: shadow draws −250 underground.

**P0-4. A flat grey band (or wedge) across the bottom of the view, within about 3 m of the eye.**
- Seen in about 15 of ~95 first-person shots: a10, a12, a15, a16, a21, a23, a34, b05, b06, b11, b18,
  b19, c02, c22 (bottom 80 px). Also wedges in a18 and a30, and a flat, untextured near road in
  a24 and b17 (within ~6 m).
- It is the canvas (elementFromPoint), not the DOM. It stays the same at night (b05, b06), so it
  is unlit. It persists after 40 frames (c02). A raycast from the camera does not hit it (c01's
  probe hits `lotpave` at 3.59 m). The same spot with pitch −0.3 (c03) is clean.
- This may be a tooling artefact (paused clock, warp straight into place) or a real near-field
  fault (the near shadow cascade, the verge/`FADED` pass, or a transparent sheet near the eye).
  **First reproduce it in a live Chrome session** at HOLLOW ROAD (733.5, −1220, yaw 0, pitch 0).
  Fix it if it is real. If it is only the tool, fix `tools/shot.js` (it also leaves the CONTROLS
  button showing).
- Cost: unknown until found.

### P1 — faults that show across the world

**P1-1. Sky or pale slivers through hills.**
- Seen: hairline white streaks along far ridges and down far slopes in a10, a20, b15
  (650–950, 320–350, very clear at dawn), c07, c23 (left slope). There are white notches inside
  mid-distance hillsides in c25 (240,475 and 845,465) and c27 (700,250). There is also a V of sky
  in the horizon at the I-79 corridor in a35.
- Likely cause: seams between the 16 m and 32 m ground rings or the far canopy shell's edges
  (04's `grid` stitching or `skirt`, 07's shell skirt, round 46/63). The white is the sky through
  a crack, or the fog's sky colour on a skirt.
- Fix: a tool that renders the sky in a key colour (magenta clear colour, no sky dome) from a ring
  of drone views and counts key pixels below the horizon line. Then close each seam with
  stitching or skirts, and keep the tool.
- Cost: negligible (a few skirt triangles).

**P1-2. The far horizon's pale "snow caps".**
- Seen: white fringes on the farthest ridges in a23, b11 (pink at dusk), b30, c11, c24
  (both sides) and a36.
- Likely cause: 03's fog takes far terrain to the sky's colour over the last 200 m before
  `GROUND_EDGE`. That colour is paler than the sky right behind the ridge, so the ridge tops read
  as snow.
- Fix: fade to the sky dome's colour at that pixel's elevation (the same gradient the dome
  uses), not the single horizon colour.
- Cost: a few ALU in the fog chunk, gated by nothing (it is cheap).

**P1-3. The canopy shell is seen close up as a smooth lime hill of "reptile scales".**
- Seen: behind the fun park (a22, c09, c27), the Saffron Lantern (b19), over the Lake Ridge
  Tunnel (a24, b17, c03), the hotel's woods from the air (c25), behind the radio tower (a32) and
  over the lake woods (a36). CLAUDE.md (round 37/46/63) says the shell is only ever to be seen
  behind real trees.
- Likely cause: `canopyY` does not hold the shell low near these places, and too few real tree
  rows stand in front of it. The `canCrown` cell pattern is high-contrast and large, so it reads
  as scales from a drone or a hilltop.
- Fix:
  1. Add these sites to `canopyY`'s lists and plant real trees several rows deep there, as 14n
     does by the shore.
  2. In 07, lower the crown cells' contrast and add a second, larger mottle so a far shell reads
     as forest, not scales (FX-gated, mean at 0).
- Cost: more trees cost draws and shadow draws near these places. That fights P0-2, so it must
  be measured. The shader change is free at FX 0.

**P1-4. Thin lines break into dashes and dots far off.**
- Seen: power wires (a08 top, a17 top, a09, a12), radio guys (c12, a07), and lot stripes as rows
  of dots (a08, a15, a17, b21, a29).
- Cause: 1 cm tubes (`14y-wear.js:212`, `14me-hollow.js:53`) and thin `paint` planes go below a
  pixel. Only `fencewire` fades with distance (round 31).
- Fix: put the wires in a bucket that fades like `fencewire` (or holds a minimum screen width in
  the vertex shader). Give the paint bucket a distance fade toward the asphalt's colour.
- Cost: none in draws (same buckets). It is per-vertex work.

**P1-5. Never plain white is broken.**
- Car paints `#e9e9e6` and `#d6d6d2` (`04b-vehicles.js:90`), truck paints `#e7e5df`
  (`04b:92`), trailer bands `#e9e8e3`–`#efefe9` (`04b:47–48, 658–673`) and the trailer list in
  `10-cars.js:155`. Seen in a01, a02, a29 and c24 (barn roofs).
- The hotel pool's chaises and coping are seen in b27.
- The overlook's gravel shelf is painted `#8e8676` (`14mj-trail.js:129`) but renders near white
  (c06, a19). That points to a lighting or vertex-colour fault on that detail mesh, not only the
  paint, so find out why. The pretzel works' front steps are near white too (a14).
- Fix:
  1. Tone the paints down to the round 38 range.
  2. Find why a mid-grey slab renders white. Candidates: the light the sun puts on an up-facing
     cylinder cap, the `capWhite` / ease-back in 03 not reaching it, or a doubled vertex colour.
  3. Extend `capWhite` or a bake-time check to vehicle and trailer materials.
- Cost: none.

**P1-6. At dusk the haze whitens everything 40 m off.**
- Seen: b01 (rest-area lot, 19.8 h), b04 (Lake Street), b11 (Maple Cove). Trees past 40–60 m turn
  pale lavender-white ghosts, and the street reads as fogged in.
- Likely cause: `HAZE_U` and the fog colour at sunset, possibly with the weather's random fog
  (16b) in the headless run. **Check with weather pinned clear.**
- Fix: at low sun, darken the fog colour toward the shadowed side of the sky, keep `HAZE_U.w` down,
  and add a pinned-weather option to shot.js.
- Cost: none.

**P1-7. At night, lamps light nothing.**
- Seen: the rest-area lot's pole lamps leave the lot uniformly dark (b02). Lake Street at 23 h is
  black, with no street-light pools (b03). The fun park's lot and lamps show only the self-lit sign
  (b09). Office-park lot lamps make one faint pool (b06). The library's globe lamps are grey balls,
  not lit (b10). The interstate and Hollow Road are fine dark.
- Cause: the lamp pool (16) has `lights` 8, which is spent near the camera. Lenses outdoors use
  `lamplens`, which is dim by day but is not obviously on at night here.
- Fix (no new lights):
  1. Lay a soft light-pool decal under each pole lamp: one merged transparent bucket, its opacity
     driven by `dark`, its colour the lamp's.
  2. Make the lenses and globes emissive at night through their glow material.
  3. Only the nearest few lamps keep a real light.
- Cost: about one draw per area (merged decals), plus a small blend fill. FX-gated if it uses
  noise.

**P1-8. Paving and ground.**
- Jagged sawtooth where pave shapes meet: the overlook's shelf against the trail's bark (a19,
  c06 300–460, 520–550) and the Dive's gravel step (a21 850,600). Make these `sdPaveGeo` unions,
  or put fillets on the meshing.
- Asphalt tiling shows: its dark blotches repeat on a visible grid in a07, a11, a13 and a15.
  Fix: a second, larger noise scale or a rotated second sample, FX-gated, mean at 0.
- The forest floor reads as bare tan dirt with hard light: the woods by the rest area (a02 left,
  a04 right slope), the trailhead (a18), the fun park bank (a22, c09) and the tunnel cuts (a24,
  b17). Fix: tint the terrain shader with leaf litter and patchiness under canopy, using
  `clearDist`, FX-gated.
- Cost: per-pixel only, gated.

### P2 — faults in one place or two

- **P2-1.** Maple Cove cabin: the view out of the front window shows a flat pinkish-brown plane
  over the lower half (b22). It is either the neighbouring wall untextured or a stray plane. The
  ceiling boards are drawn at about 3× the wall's board scale (b22). (`14mn-cabins.js`, `KNOTTY`
  uvs.)
- **P2-2.** A pale diagonal sliver on the cut slope east of the I-79 crossover, at about
  (−90, −265), seen by day (a04, 820,345) and still pale at night (b13). Identify it.
- **P2-3.** Far white blocks in the middle distance (c24 530–640,450; a36 600–700,470). These are
  likely far buildings' shells that the haze does not reach. Check that they take the fog.
- **P2-4.** The Lakeside Dive's siding has a blurred horizontal band across every board at about
  1.6 m (a21). Look at its board texture.
- **P2-5.** The office plaza's pavers are huge, saturated orange and cream squares (a16). Scale
  them down to a real paver's size and mute the orange.
- **P2-6.** The summit's two benches are plain boxes with slab legs (a20, b15), far plainer than
  the rest of the world. Rebuild them with slats and `rboxGeo`. Keep the slat gap at 0.72 m
  (round 59).
- **P2-7.** Maple Cove's cypresses are smooth dark cones (a23, b11). Use the puff foliage or a
  textured cone.
- **P2-8.** Pool water is an over-saturated cyan with heavy blotches (b27). The lake's near ripples
  show pale blotches (c11 lower right). Tone the pool, and ease the lake's normal strength near the
  eye.
- **P2-9.** The porte-cochère's underside is flat olive with no light from its cans by day (a27).
  It is fine at night (b08).
- **P2-10.** Interiors are lit flat and even, with no contact shade under furniture (b24 hotel
  room, a03 lobby, a28). Candidate fix: a baked contact-shade decal under each piece, merged into
  each place's detail mesh, as 18t's `finish` does for its stages.

### P3 — polish, or a matter of taste (owner decides)

- **P3-1.** Crown edges are dithered and pixelated (alpha test) at mid distance (a08, a12, a31,
  a34). Near the eye the puffs read as round balls (c22). The trees are 3/4 of GPU time (round 52),
  so any change here is costly.
- **P3-2.** Shadows have visible texel steps under small things (c06's sign, c12's glass block).
  This is the PCF `radius` on MEDIUM.
- **P3-3.** People's faces and hands are simple at 3 m (c05). Round 42 set a vertex limit.
- **P3-4.** The crosswalk and stall paint read very bright (a01). This is fine if the paint stays
  under the round 38 cap.

## Acceptance criteria

Each item is checked by a tool or a pair of screenshots.

1. `node tools/lint.js` prints `clean`. `ALL=1 node tools/shadows.js` prints that no local hides a
   global and no global is made twice.
2. `tools/perf.js` is run over both sets (the default `SPOTS` extended as above) before and after
   each commit. Every number is within the tolerances. The over-budget places did not go up, and
   by the end of the round each is ≤ 1,200 draws and the velvet room ≤ 60 shadow draws.
3. P0-1: a headless run of the rest area for 5 game minutes (custodian and drivers active) has no
   page error. `shot.js` over b1.json reports 0 errors.
4. P0-4: reproduced live and fixed, or shown to be the tool and fixed in `tools/shot.js`. The
   re-shot set has no band.
5. P1-1: the new sky-key tool reports 0 key pixels below the horizon from its ring of views. b15,
   c25 and c27 re-shot show no slivers.
6. Every visual change has a before/after pair from the same shot JSON (same place, yaw, pitch and
   hour), named `NAME_before.png` / `NAME_after.png`, listed in the report.
7. `tools/zfight.js` is clean (with `ALL` unset) over a box around every touched place or
   bucket. Decals and pools sit at least 5 mm clear, on the polygon-offset ladder.
8. `tools/signaudit.js` reports nothing new.
9. `ONLY=<place>` `tools/walk.js` passes for every place whose colliders, floors or furniture
   moved. If people or seats moved, `tools/sitters.js`, `tools/standers.js` and `tools/seats.js`
   pass.
10. Every new per-pixel term reads `uFx`. A shot at SURFACE DETAIL off matches the old look within
    noise.
11. No commit adds or removes a light from the scene, or changes `castShadow`, at run time (a
    grep of the diff for `new T.*Light`, `.castShadow=` and `scene.remove(` on lights).

## The working loop

1. **Draft** (this file): the spec drafter questions the idea, looks at the world, and writes
   SPEC.md.
2. **Critique**: a second agent reads SPEC.md against CLAUDE.md and the shots and lists gaps,
   wrong causes and missing checks. The spec is revised.
3. **Owner approval**: the owner answers the open questions and approves the scope and budget.
   Nothing is built before that.
4. **One builder** works through the findings in priority order (P0 first), with one commit per
   finding or fault class. Each commit has its perf numbers and before/after shots.
5. **Reviewer**: the subagent in `.claude/agents/reviewer.md` checks each commit against these
   acceptance criteria. It reports bugs, gaps and one alternative approach, and does not edit.
6. **Fix**: the builder fixes what the reviewer finds, and the reviewer checks again.
7. **Report** to the owner: what changed, the before/after pairs, the perf table before and after,
   and anything left open.

Parallel builders (for example one on P0-2's draw cuts and one on P1's shaders) only with the
owner's OK, and each in its own git worktree, since the scripts share one global scope and merge
conflicts in 03, 04 and 07 are likely. Browser tools are run one at a time on this shared machine.

## Critique of the draft (second agent, no edits) and what it changes

Folded in before the owner's approval. Where this section and the findings
above disagree, this section wins.

- **P0-1 is worse than drafted.** `_stepWalker` (14b:656) eases `p.v`, which a
  driver (14b:921) and the custodian (14h:152) already use for their vehicle
  record. On the first step `p.v` becomes a string, `p.x`/`p.z` go NaN, and
  every driver and the custodian vanish; drivers are then marked done
  silently. 14q's townsfolk are not affected. Fix: rename the eased speed in
  14b's `_stepWalker` only (`p.wspd`; `spd` is taken by 17b). Check:
  `Number.isFinite(p.x)` for every driver and the custodian after a minute
  of play, and a driver walks to the door, not just "no page error".
- **P0-4 (grey band) is unproven.** It sits at the same screen row in every
  shot and is absent looking down, so it is tied to the screen, not to
  distance. Treat it as a probable `tools/shot.js` artefact until a
  `gl.readPixels` straight after a render, a fresh page per shot and a list
  of meshes within 1 m of the camera say otherwise. No world change for it
  without that proof.
- **P0-3:** add `&& !SURFACE_HIDDEN` where 19-loop sets `keyShadeWant`, with
  `SURFACE_HIDDEN` worked out before that line (it is one frame late now).
  The Dive is above ground: its 352 shadow draws are their own item.
- **P1-5 overlook shelf:** raycast what is actually seen before changing a
  colour; it is likely the graded ground or a verge over the slab. The
  trailer bands in 04b:47-48 are canvas fills `capWhite` never sees: edit
  the colours themselves.
- **P1-1:** some "slivers" may be a far road or cut. The sky-key test must
  set the fog colour to the key too, or a sky-coloured fogged skirt hides.
- **P1-6:** re-shoot with the weather pinned before calling it a fault.
- **P1-7:** 16 already keeps only the nearest lamps real.
- **Fix methods that must change to keep the rules:**
  - P1-2 fog toward the dome: per vertex, not per pixel (or gated by `uFx`).
  - P1-3: no new planting where a place is over budget without the owner's
    say; do not retune `canCrown` world-wide (rounds 51 and 63 tuned it).
  - P1-4 far paint: ease its colour toward the asphalt by pixel coverage,
    staying opaque; no new transparent paint.
  - P1-7 pools: merged into each place's `detailMesh` tiles, `depthWrite`
    false, on the offset ladder, counted in a night perf run.
  - P1-8 litter: baked into the terrain's vertex colour at build, free per
    pixel.
  - P0-2: glass and glow never merge into opaque buckets; any new material
    goes through `gfxWarm`.
  - P2-7 cypresses through the forest's own model; P2-10 contact shade as
    merged decals or a vertex-colour bake, never loose meshes.
- **Gaps added to the acceptance criteria:**
  - Log `renderer.info.programs.length`, `renderer.info.memory` and the
    "built in" time before and after; none may grow without a reason.
  - Run perf on MEDIUM by day, MEDIUM at night and LOW with SURFACE DETAIL
    off, at the baseline spots and the new over-budget ones.
  - Before/after shots: weather pinned, crowd/traffic/wind frozen, a pixel
    diff threshold for "unchanged".
- **Tolerances:** view draws, shadow draws and triangles are binding (they do
  not depend on the hardware). `msFrame` on this container's software
  renderer is advisory only; `msUpdate` is a median of three runs. Every
  place is also capped against this round's starting baseline, so 3% per
  commit cannot compound. Measure the noise floor with two unchanged runs
  first. Per-pixel cost can only be read on the Mac (18c's FPS overlay).
- **Order of work for the one builder:** P0-1; the tooling (shot.js pinned
  and fresh, the P0-4 check, perf.js's new spots and night/LOW runs, the
  noise floor); P0-3 then P0-2 (fun park, Cosmic Owl, Maple Cove first);
  P1-5; the sky-key tool then P1-1 and P1-2; P1-4; P1-6; then, once the
  owner has answered, P1-7, P1-8 and P1-3; then P2.

## Owner's decisions (approved 2026-12-22)

The owner approved this spec with these answers. They override anything
above that disagrees.

1. **P0-1 first**, as its own commit before the sweep, with the check that
   every driver and the custodian keep a finite position and walk in.
2. **Draw target 1,200** this round for the over-budget places (fun park,
   Cosmic Owl, Maple Cove, velvet room, overlook, hotel), keeping how they
   look; 1,000 is for a later round.
3. **Night lamps throw faint pools**: soft decals merged into each place's
   detail tiles, no new lights, about one draw per area, counted in a night
   perf run.
4. **Done is P0 + P1 + P2**, each with before-and-after shots and the
   budget held. P3 is backlog.
5. **Dusk haze is a fault** if it still shows with the weather pinned clear.
6. **The canopy shell is kept as it is** (decided 2026-12-23, replacing "hidden from the ground only"): no
   change to the shell, no planting for it. P1-3 is closed.
   *Amended 2026-12-23: the shell is still kept and not hidden, but its skirt and edge strips (P2-2, P2-3 and
   the strips in c23 / c25 / c27) are shaded to match the crown beside them: each strip vertex takes the lit
   inputs of the shell vertex at its lip, so the strip reads as the crown's mean colour, with no new draws,
   triangles or per-pixel cost, and the skirt still runs under the ground.*
7. **White vehicles and trailer bands are toned** to about `#d8d0c8`.
8. **The owner reads FPS on the Mac** (menu: FRAME METER) at three spots
   before and after: THE CAR LOT, LAKE STREET and the fun park, on MEDIUM
   with resolution AUTO, by day.
   *Changed 2026-12-22: the owner skips the Mac FPS readings. The budget rests on `tools/perf.js`'s
   draw and triangle numbers alone, and the visual phase does not wait on readings from the Mac.*
9. **Taste items only on HIGH and ULTRA** (or behind SURFACE DETAIL), so
   MEDIUM on the Intel Mac is untouched; indoor contact shade only as a
   vertex-colour bake, which is free.

## Open questions for the owner (answered above)

1. **The budget**: are the tolerances above right? Should the over-budget places be required to
   reach ≤ 1,000 draws (round 52's guide) this round, or is ≤ 1,200 enough for now?
2. **P0-1 is a code bug, not a look.** Fix it first in this round (recommended), or as a separate
   hotfix?
3. **Night**: how dark should a lit lot or street be? Should real pools under every lamp be added
   as decals (P1-7)? Or is the present darkness the intended look away from the rest area's
   building?
4. **Dusk haze** (P1-6): is the pale lavender fog at sunset meant (mood), or a fault?
5. **The canopy shell** (P1-3): planting real trees near the fun park, the Saffron Lantern and the
   tunnel ridge costs draws in places that are already over budget. Accept a looser budget there,
   or fix the shell's shader only?
6. **Taste items** (P3-1 leaf edges, P3-2 shadow steps, P3-3 faces): leave them, or spend frame
   budget on any of them, and on which menu levels?
7. **Interiors** (P2-10): is baked contact shade under furniture wanted? It is the biggest
   "flatness" in rooms, but it is a lot of hand-placed work across ~40 interiors.
8. **"Done"**: is done "every P0 and P1 closed with before/after shots and the budget held",
   with P2/P3 as a backlog? Or should the round also clear P2?
9. Should `tools/shot.js` gain a pinned-weather option, and hide the CONTROLS button, so that the
   before/after sets are stable?

## Build log (round 67)

Numbers are `tools/perf.js` on this machine, MEDIUM by day unless said. Scratch and shots are under
the session scratchpad (`r67/build/`).

### Tooling (A)

- `tools/shot.js` (commit 4fa9f26): `WEATHER=clear` pins the weather per shot, `STILL=1` drives the
  page on a fixed clock (seeded `Math.random`, a frame pump) and holds traffic and wind once placed,
  the HUD and the CONTROLS button are hidden unless `HUD=1`, and each shot is rendered fresh and read
  straight back with `gl.readPixels` (`SCREEN=1` for a page screenshot). The old format still works.
- `tools/perf.js`: `SET=base|extra|all` (the extra set is the over-budget places, by warp name),
  `HOUR=`, `PRESET=low`, `TOP=n`. The counted frame now forces the wide shadow map through
  `_keyFresh`: setting `needsUpdate` was overwritten by the loop, so shadow draws flipped between two
  numbers from run to run (CORP PARK 51 or 200, TRAILHEAD 220 or 80).

**Noise floor** (old code, perf.js before the `_keyFresh` fix, two runs): ALL draws 6508 / 6517,
shadow 1098 / 1107, 13.05 / 13.07 M triangles. Per place the view draws moved by 1 to 7; the shadow
draws moved by up to 150 at two places, which is what the fix above is for.

**Extended set, before any change** (day / night 22:00 / LOW by day, view draws; day shadow; Mtri):

| Place | day | night | LOW | shadow | Mtri |
|---|---|---|---|---|---|
| LAKESHORE FUN PARK | 1986 | 2398 | 1457 | 129 | 4.81 |
| THE COSMIC OWL, INSIDE | 1681 | 2011 | 1040 | 94 | 4.01 |
| MAPLE COVE CABINS | 1525 | 1849 | 872 | 206 | 4.40 |
| THE VELVET ROOM | 1363 | 1528 | 975 | 325 | 1.83 |
| HOLLOW RIDGE OVERLOOK | 1195 | 1185 | 889 | 67 | 4.13 |
| ELK CREEK SUITES | 1109 | 1370 | 764 | 90 | 3.01 |
| THE LAKESIDE DIVE | 610 | 535 | 583 | 350 | 2.10 |
| THE AINSWORTH FREE LIBRARY | 340 | 345 | 279 | 64 | 1.15 |

### P0-4: the grey band — verdict

Not the tool's page or canvas size (canvas 1280×720 as asked; a page screenshot and `readPixels`
agree). The band is in the frame itself, drawn by the `ground-east` terrain tile. Its grey (194) is a
NaN normal: round 65's lawn bump in 04 divides by `det = dot(dFdx(view pos), …)`, and where the
derivatives are exactly 0 the normal goes NaN and lights as flat grey. The derivatives are 0 because
the warp put the eye exactly on a 4 m ground-lattice line (HOLLOW ROAD, z −1220): a triangle with a
vertex at w = 0 gets constant varyings in SwiftShader. Moving the eye 1 m off the line clears it. So
it is a headless-renderer case, made visible by a real weakness in the shader. Fixed both ways: 04
only bends the normal where `|det|` is above 1e-10 (no cost: one compare), and `shot.js` nudges the
eye 3 mm (`exact` in a shot turns that off). Before/after shots differ only inside the band.

### P0-3: sun shadows underground, and the Dive (B)

- 19 works out `SURFACE_HIDDEN` before it asks for the sun's shade, and asks for none while it holds,
  nor in any room under the ground once the sun's light has all but left it (last frame's
  `_buriedMix` over 0.98: the light is `1 − mix`, so its map cannot be seen). The light keeps
  casting; only the far planes are drawn in (03's `keyShadow`), so nothing compiles again.
- The velvet room was not `SURFACE_HIDDEN`: its ceiling is 20 cm under the yard and it is within
  10 m of the yard's stair. Its one door is into the poker room, also under the ground, so 06's
  `addBuried` takes a tenth argument, `sealed`, and a sealed volume hides the surface whatever its
  depth. Shots from the room and through its open door, before and after, settled (`_buriedMix` at
  1, as in play), are identical; with the room's light still easing in (a warp straight there) the
  after shot is lighter for a second, since the sun's last few per cent is no longer shaded.
- `tools/perf.js` settles `_buriedMix` before counting: a slow headless frame rate never let it
  ease in within the two seconds it waits.
- **The Dive's 352 shadow draws were people.** Every person's skinned body had
  `frustumCulled=false`, so every person in the world was drawn in the view and in both shadow
  maps from anywhere (two draws each a map: a hundred people at the Dive, from the rest area 2 km
  off). 14b's `skinned` now gives the body a sphere 2.2 m round a point at hip height and culls it.
  Checked by walking every warp place at four hours: no bone came more than 1.12 m from that
  point (poseP keeps the root by the hip; the group carries a person about).

### P0-2: draws (C), first pass

Found with a per-draw dump by top-level object (scratch `who2.js`), at every over-budget place:

- **Roll-up doors** (01's `makeLiftDoor`, kind `roll`): 36 rib meshes a door, each its own material,
  drawn from 650–900 m (cullLoose's reach for a 6.9 m door is 1.8 km). The ribs are one mesh now,
  laid top down, drawn to as many as are below the drum (`setDrawRange`): 38 draws a door to 3.
- **The truck lot's rigs**: `WHEEL_POOL` marks a vehicle `noCull` and hides its shells past
  `min(900, cull)`, but the trailer's livery and the rigs' marker lamps hang on the group itself
  and were drawn from everywhere (about 120 draws from the fun park, 2.3 km off). The livery now goes
  with the shells (by layer, as cullLoose does), and the lamps join 18c's `FADED`, so a lamp is not
  drawn while it is out (by day) and is seen as far as before at night.
- **Held things** (14q's `crowdHold`): each part was its own mesh (a fork seven draws, so a diner
  nine). They are merged into one mesh in their own colours on one material of the same finish;
  only a fork's bite, which shows and hides, stays apart.

Shots of all 33 views (`set2.json`: the over-budget places by day and night, inside and out, and
the velvet room's door), before and after, are pixel-identical but for the velvet room (above).

### P0-2: draws (C), second pass

- **Office floors** (14md): every carpet, ceiling, stone and raised floor was its own textured plane
  (`texPlane`), a draw each. They are laid by `texPlaneM` into one mesh per texture and finish
  (`TP_FLUSH`, `office-floors`), uvs scaled to keep each plane's repeat, the texture cloned at repeat 1.
- **Far baked tiles** (01's `bakeBuckets`, 18c): a bucket's 96 m tiles in a square of four by four
  are merged into one buffer; each tile's mesh draws its own run of it, and one more mesh draws the
  whole run. `_bakeSupers` (every frame, against last frame's frustum) shows that one in place of its
  tiles once it is 300 m off (`BAKE_FAR`), every tile in it is being drawn, and no more than a fifth
  of it is out of view. Same triangles, same buffer, same material, so nothing changes on the
  screen; the back woods' tiles are never squared with others (14d's `updateDeep`). Glass panes
  point at the tile mesh that owns their vertices, so 21 still breaks them.
- **Far ground and canopy** (01's `tileSheet`): the same, two by two tiles, past `SHEET_FAR`.
- **Far cars** (04b's `farShell`): a coarse shell far off and its dark glass were two draws on two
  materials. The glass is now a ninth finish on `VEH_LUT` (now 16 texels: roughness 0.05, metalness
  0.45, and its red 0 so VEH_MAT's shader takes the envmap's light at 1.1, as VEH_GLASS did), merged
  into the shell. The shell's shadow uses `VEH_FAR_DEPTH`, which drops the glass, so it casts what it
  cast before. Roughness lands on the same clamp (0.0525); metalness is 115/255 for 0.45.
- `tools/zfight.js` skips the squared meshes (their tiles are counted already).

Shots: the 33 views of `set2.json` and eleven more of the default places (`set3x.json`: the car lot
by day, turned and by night, the corporate park twice, the crossover by day and night, the beer
distributor, the trailhead, Lake Street, the pines), before and after, each run fresh. All are
identical but for single pixels: 36 of the fountain's drops, 10 on far glass in the car lot.

**After (C), MEDIUM** (`tools/perf.js`, view draws / shadow draws / Mtri; before is the fixed perf.js on
the old code):

| Place | before day | after day | before shadow | after shadow | after Mtri | after night |
|---|---|---|---|---|---|---|
| THE CAR LOT | 1162 | 964 | 265 | 238 | 1.99 | |
| LAKE STREET | 893 | 594 | 245 | 181 | 1.76 | |
| HOLLOW ROAD CORPORATE PARK | 813 | 635 | 200 | 156 | 2.77 | |
| FRENCH CREEK PINES | 451 | 425 | 205 | 151 | 1.15 | |
| HOLLOW RIDGE TRAILHEAD | 668 | 510 | 220 | 183 | 1.40 | |
| THE ARCADE | 656 | 549 | 163 | 0 | 0.43 | |
| I-79 CROSSOVER | 915 | 746 | 194 | 163 | 1.51 | |
| EDINBORO BEER | 983 | 697 | 199 | 168 | 1.55 | |
| LAKESHORE FUN PARK | 1984 | 1174 | 289 | 117 | 4.63 | 1693 |
| THE COSMIC OWL, INSIDE | 1684 | 1052 | 217 | 177 | 3.94 | 1485 |
| MAPLE COVE CABINS | 1527 | 804 | 206 | 89 | 4.20 | 1231 |
| THE VELVET ROOM | 1368 | 835 | 325 | 0 | 0.54 | 997 |
| HOLLOW RIDGE OVERLOOK | 1188 | 916 | 170 | 138 | 4.08 | 921 |
| ELK CREEK SUITES | 1114 | 602 | 272 | 223 | 2.93 | 968 |
| THE LAKESIDE DIVE | 613 | 481 | 350 | 154 | 1.72 | 484 |
| THE AINSWORTH FREE LIBRARY | 343 | 299 | 137 | 99 | 1.10 | 299 |

Every place is under 1,200 by day. (The night column above was taken before the review fixes below.)

`tools/zfight.js` now reads only a mesh's own draw range (a tile of a shared sheet drew the whole
sheet's triangles as its own and every tile matched every other). Over the office park (x 780..900,
z −1860..−1700) it lists the same 53 pairs before and after.

### Review fixes (after phase 1's review)

- **Office floors** (14md's `TP_FLUSH`): the park-wide meshes were over cullLoose's 45 m, so they had
  lost the distance, indoor-zone and under-ground culling the separate planes had. Each texture's
  planes are now one mesh per indoor zone they stood wholly in (the zone cullLoose put each plane
  in; 18c takes it from `userData.inZone`), and otherwise one per 32 m cell and height: 57 meshes,
  all under 45 m and in `LOOSE`. The planes that were zoned before (7 of the 89 merged) are zoned now.
- **Warm-up** (19's `gfxWarm`): the far shells start hidden, so the warm-up draw never put them in
  the shadow map and `VEH_FAR_DEPTH` would have compiled in play. Anything marked
  `userData.warmShow` is shown for that one draw and the shadow maps are asked for. Checked: the
  `veh-far-depth` program is in `renderer.info.programs` right after load. Programs at load: 92
  (91 before round 67, plus that one). After four warps and 80 frames one more program appears,
  `PUFF_DEPTH` for the trees, and the old code does the same: that hitch is older than this round
  and is still open.
- **The night breakdown was wrong.** At 22:00 the extra draws at the three places (fun park +519,
  Cosmic Owl +433, Maple Cove +427) were *all* vehicle lamps, each a lens plane and a glow sprite,
  drawn without fog: the traffic on I-79 (40-odd vehicles, 8 draws each, 1.2 to 3.8 km off) and the
  rigs in the truck lot (7 marker lamps each, two draws a lamp), about 520 draws from the fun park. No
  other kind of thing grows at night. Every one of them is behind the ridge from all three places
  (checked against the ground as drawn). So `WHEEL_POOL` (04b) hides a vehicle's lamps past 300 m
  while `Terrain.groundAt` (the rings' own triangles) stands 1.5 m over the line from the eye to a
  point a metre over its roof, and to the same point 40 m ahead and behind, so it stays hidden for
  longer than the next look takes. Three vehicles a frame, only while a lamp is lit. The ground is
  opaque and drawn before them, so the hidden lamps drew no pixels; the night shots match.
  The screen-size cutoff for far lens planes was not used: a lens is sub-pixel past 300 m, so it
  either covers a pixel's middle or not, and hiding it could change single pixels.
- **The walk-in trailer's doors** (10b) were hung on its rig after `WHEEL_POOL` had listed the
  group's children, so they were drawn from anywhere (12 draws from the fun park, 2.3 km off).
  The list is made again whenever the group gains a child.
- **Squares nearer:** `BAKE_FAR` 150 m, `SHEET_FAR` 200 m. Same triangles, just fewer draws.
- `_bakeSupers` runs over a list of the squares only (no longer every baked mesh).

**Script cost a frame** (in the page, averaged over 300 calls, at 22:00): `_bakeSupers` 0.03 to 0.06
ms; `WHEEL_POOL.update` with the lamp test 0.03 ms at the fun park, 0.10 at the car lot and 0.20 at
the crossover, against 0.00, 0.11 and 0.06 for the old code. The worst added is about 0.19 ms (the
crossover), inside the 0.3 ms tolerance. perf.js's msUpdate moves more than that from run to run on
this shared machine (1.6 to 5.1 ms at the same place).

**Final numbers, MEDIUM** (view draws / shadow draws / Mtri / msFrame / msUpdate; night and LOW are view
draws; "before" is the old code counted the new way):

| Place | day | shadow | Mtri | msFrame | msUpdate | night | night before | LOW | LOW before |
|---|---|---|---|---|---|---|---|---|---|
| THE CAR LOT | 943 | 238 | 1.99 | 11.2 | 1.9 | 1175 | 1364 | 822 | 983 |
| LAKE STREET | 621 | 181 | 1.76 | 11.9 | 1.9 | 623 | 883 | 376 | 449 |
| HOLLOW ROAD CORPORATE PARK | 682 | 156 | 2.77 | 12.1 | 2.9 | 675 | 807 | 536 | 624 |
| FRENCH CREEK PINES | 411 | 151 | 1.15 | 6.4 | 1.9 | 441 | 470 | 401 | 432 |
| HOLLOW RIDGE TRAILHEAD | 496 | 183 | 1.40 | 9.0 | 1.7 | 506 | 720 | 304 | 365 |
| THE ARCADE | 527 | 0 | 0.43 | 8.9 | 1.8 | 536 | 800 | 288 | 324 |
| I-79 CROSSOVER | 718 | 164 | 1.50 | 8.4 | 1.7 | 794 | 1090 | 472 | 567 |
| EDINBORO BEER | 700 | 168 | 1.55 | 20.6 | 3.0 | 702 | 989 | 577 | 779 |
| LAKESHORE FUN PARK | 1158 | 117 | 4.63 | 29.7 | 3.6 | 1192 | 2398 | 836 | 1457 |
| THE COSMIC OWL, INSIDE | 1079 | 177 | 3.94 | 11.5 | 1.6 | 1078 | 2011 | 739 | 1040 |
| MAPLE COVE CABINS | 823 | 89 | 4.20 | 23.0 | 2.4 | 826 | 1849 | 481 | 872 |
| THE VELVET ROOM | 812 | 0 | 0.54 | 17.5 | 2.5 | 816 | 1528 | 587 | 975 |
| HOLLOW RIDGE OVERLOOK | 896 | 138 | 4.08 | 14.1 | 2.2 | 896 | 1185 | 673 | 889 |
| ELK CREEK SUITES | 592 | 223 | 2.93 | 9.7 | 1.8 | 593 | 1370 | 487 | 764 |
| THE LAKESIDE DIVE | 474 | 154 | 1.72 | 18.2 | 3.4 | 479 | 535 | 447 | 583 |
| THE AINSWORTH FREE LIBRARY | 291 | 99 | 1.10 | 7.6 | 1.9 | 293 | 345 | 243 | 279 |

First set by day: 5,098 draws (6,541 before), 1,241 shadow draws (1,691 before, cap 1,776), 12.55 M
triangles (13.05 M before). Every place is at or under 1,200 by day and at 22:00. msFrame is this
machine's and noisy (the before runs ran 8.9 to 22.5 at the same places); it is not a figure for the Mac.

**Load:** the build to the first frame took 46 to 64 s on this machine, before and after alike
(`shot.js`'s "built in"; it varies with the machine's load more than with the code). The warm-up
(`GFX.warmMs`) took 8.1 s against 7.4 s before, the extra being the far shells' one draw.

**Checks:** `tools/lint.js` prints `clean` and `tools/shadows.js` finds no hidden or repeated global
at every commit. `tools/zfight.js`, before and after, the same lists: the fireworks store's roll-up
doors (x 890..912, z −1262..−1254) 10 pairs, both times in the store's own detail; the inspection
garage's (x −34..−16, z −3004..−2972) none; the office park 53. No walkable place changed, so
`walk.js` was not run.

**P0-1 evidence:** 9,000 frames of play at 11:00, the draw switched off so the clock ran at full
speed: no person's position or `wspd` ever went NaN; a driver got out of a car that had parked and
walked 62 m in; the custodian walked 51 m; the dog walker 24 m.

**Shots** (all under `r67/build/`, before/after made from the same shot list in the same order):
`sb` / `se2` (set2's 33 views) and `sb` / `sex` (set3x's 11 views of the first set) by day, `nb` / `ne`
(setN: the fun park, the Cosmic Owl, Maple Cove, the car lot, the crossover and the hotel at 22:00,
each three ways, 30 frames so the lamps were tested) at night. All identical except the velvet
room (its light easing in, as above), the hotel at night (a few thousand pixels off by one level,
none by more), and single pixels on far glass in the car lot (up to 10). A first run of set2 on
the same code (`se`) also had a bumper boat a pixel over, 36 of the fountain's drops and 3 pixels
at Maple Cove; a second run (`se2`) had none of them, so those were the run, not the code.

## Build log, phase 2 (round 67: the P1 items)

Shots for every item are under the session scratchpad (`r67/p2/`): `p1.json` is the one shot list (46 views:
34 by day, five at dusk or dawn, seven at night), always run `WEATHER=clear STILL=1`, `before/` from the code at
2647e64 and `after-*/` after each item, the same list in the same order. A curated set of pairs is in `r67-shots/`
in the working tree (not committed).

### The trees' shadow program compiles at load

The first chunk mesh of the woods (07) is marked `userData.warmShow`, so 19's `gfxWarm` shows it for its one draw and
`DEPTH_MAT`'s `PUFF_DEPTH` program is built with the rest. Checked (scratch `t/progs.js`): 92 programs at load and still
92 after warps to the car lot, Lake Street, the trailhead and the fun park; the old code had 91 at load and 92 after,
the new one being `PUFF_DEPTH`. The warm-up took 15.8 s against 14.9 s for the old code in the same session (this
machine's load moves it more than that). Nothing drawn changes.

### P1-6: the dusk haze was the ground mist

With the weather pinned clear (`WEATHER=clear`) the pale lavender ghosts were still there at 19.5 to 19.8 h and at
dawn (b01, b04, b11, b15, c26), so it is a fault. It is not the haze: a run with the mist switched off (`t/dusk`)
was clear, one with the fog's colour darkened as well added nothing. 14c's evening and morning mist was lit at the
sunset horizon's colour, about 0.4, over trees lit only by the sky. Its colour now takes `0.45 + 0.55 ×
smoothstep(0.10, 0.45, sunHeight)` of that while the sun is low (all of it from mid-morning, and in the night as it
was). Tried at 0.5 and 0.3 of the old colour first (`t/mist`): 0.5 kept the mist and lost the ghosts. Shots
`before/` → `after-white/`: b01, b04, b11, b15 and c26 changed (the mist is a grey veil over the far trees instead
of a white one); nothing by day or at night. No draws, no shader change (a uniform's value).

### P1-5: never white (vehicles, trailers, and what faces the sky)

- 04b: `CAR_PAINTS`' white `#e9e9e6` is `#d8d0c8` and its pale grey `#d6d6d2` `#ccc8c0`; `TRUCK_PAINTS`' white
  `#e7e5df` is `#d8d0c8`; the four trailer bands are `#d6`..`#d9` tints with doors a step darker; the DOT tape, the
  rear tape, the NO STEP placard and the KEY STATE lettering are `#d8d0c0`. 10-cars' truck-lot trailers are the
  same tints. Paint stays opaque. (The indoor envmap's `#e9e8e2` / `#fffef6` in 04b is a reflection, left.)
- The pool's loungers and coping, the overlook's gravel and the pretzel works' steps were already tinted (`#c4`..
  `#d0`) and still drew white: a face turned up to the noon sky gets about 2.4 times its albedo before 03's ease,
  so anything over about 0.4 there clips. 01's `detailMesh` now marks every entry out of doors (not in an indoor
  zone, not BURIED) with `upCap` 0.40, and `mergeEntries` brings each up-facing vertex's brightest channel down to
  it, easing in between normals 0.35 and 0.8 up, the cast kept. Walls, indoor rooms and textured or glowing meshes
  are untouched. At bake only: no draws, no shader.
- Not changed: the barn roofs (galvanized `roofmetal`, a textured bucket with metalness: it is a metal roof in sun,
  not paint), and paving buckets (textured, outside `detailMesh`).
- Shots `before/` → `after/`: c06 (the overlook's gravel, from `#f1ecdc` to about `#ccc4b0`), a19, b27 (the
  loungers and coping no longer clip), a01 / a02 / a29 (the white cars and the trailers are a warm pale grey).

### P1-7: light pools under the lamps at night

- 16's `LAMP_POOLS` (`buildLampPools`, from 19 before the warm-up): under every outdoor lamp 2.2 to 18 m over its
  ground that has no pool of its own (not `under`, `indoor`, `fire`, `mod`, `vol`, `ob`, `flicker` or `noPool`;
  08's `lampPost` has its own `lightpool` disc and is marked `noPool`), a disc of six rings of twenty, radius 1.2 ×
  the lamp's height (4 to 15 m, never past its `dist`), laid on `surfaceY` 4 cm up and cut to nothing where the
  surface jumps more than 2.5 m or is indoors. Its colour is the lamp's, falling off as (1 − t²)², times the square
  root of its intensity. One merged mesh per 160 m tile and circuit, one additive `MeshBasicMaterial` per circuit
  (no fog, no depth write, polygon offset −5/−10, over paint's −4), faded by the eye's distance from 180 to 315 m.
  `updateLampPools(dark)` sets the opacity `K` (0.16) × ((dark − 0.25)/0.7)^1.5 × the circuit's `GRID` power: 0 by
  day, so 18c's `FADED` stops drawing them, and 0 underground. A tile further than 330 m is hidden. No lights are
  added and none change.
- Perf at 22:00, MEDIUM (after all of phase 2): the car lot 1,181 (was 1,175), the fun park 1,193 (1,192); every
  place is within the budget and under 1,200. By day nothing is drawn.
- Shots: `r67-shots/p9-before/` (d7156f6) and `p9-after/`, 30 pairs (`WEATHER=clear STILL=1`, the same list in the
  same order): the 12 first-pass views, then one per S5 kind (`s5a`..`s5q`).

### Left open (phase 6)

- Nothing that grounded flags. The paths' flush ribbons (08) are drawn 3.5–4 cm over the ground with no surface
  under them, so you stand that far into them everywhere. That is world-wide and was not changed; the dog walker's loop
  now keeps off the walk's end disc.

## Phase 7 (round 67): walkways people sink into

Status: BUILT (round 67, after critique and the owner's approval); see "Build log, phase 7" below, with the reviewer's
fixes. The owner asked: "Fix the walkways".

### Findings

Measured on 070b39d with two scratch scripts (`r67/p7/walks.js` and `people.js` in the session scratchpad). Both load
`?zdebug` and read every entry of the paving buckets from `ZDBG`. For each up-facing triangle they compare its drawn
height with the height feet are put at there: `surfaceY(x, z, top+0.3)`, which is what the player (17), car wheels
(11), crowd walkers (14q's `floor`), `standY` (crowd standers, fire rings, camp chairs) and `sitFeet` all use.

**How the walks are laid.** Every walk is a flat plane lifted over the ground by a fixed amount, with polygon offset
on top of that lift. Feet are only put at that height where the builder also added a SURF flat or a paved rect at
the drawn height. Most builders did not.

| Kind (bucket, offset) | Where, how drawn | Lift over the ground | Feet below the top |
|---|---|---|---|
| `walkflat` (−2), 08's `layRibbon` paths | the rest area's lawn paths and the pet area's disc, `p.y` + 0.035 | 3.5 cm | **3.5 cm** everywhere (car lot, lobby, garage, hoop, dug-out sides; 111 to 225 samples a place) |
| `walkflat`, 14mn / 14mo `sdPaveGeo` laid on `gy`+0.042 | Maple Cove's walks and shore walk, the library's front walk | 4.2 cm | **4.2 cm** |
| `walkflat`, 14ml `sdPaveGeo` | the fun park's walks, with `addPaveRect(…, Y+0.012)` under them | 4.2 cm | 0 (correct; a few −0.8 to −5.8 cm where a rect runs past the walk onto a lower apron) |
| `trailbed` (−3), 14mj / 14mc / 14v | Hollow Ridge Trail, the pretzel works' lake trail, Lake Street's woods loop | 4.0 to 4.6 cm (spread 1.2 to 6.8 cm) | **4.0 to 4.6 cm** (98% of samples over 2 cm) |
| `gravelbed` (−2) | the overlook's shelf, the marina, the dog park, the chapel, the radio station, the treatment plant, Weir farm | 3.0 to 4.5 cm | **3.0 to 4.5 cm** at those places, 0 where a paved rect was laid (Lake Street, the Dive) |
| `rn_drive` | the stone house's drive (14z2) | 3.0 cm | **3.0 cm** (98% over 2 cm) |
| `asphalt` ribbons | the brewery's walks 3.0 cm, the radio station's 4.3 cm, the fuel stop's roof 3.0 cm | 3 to 6 cm | 3.0 to 4.3 cm there, 0 elsewhere |
| `lotpave`, `plazapave`, `wp_road` | lots drawn at `Y+0.045` over `addPaveRect(…, Y)` (+`PAVE_T` 0.03) | 4.5 / 4.7 / 3.6 cm | 1.5 / 1.7 / 1.6 cm (Laurel Court, Maple Cove's dock and the inspection garage 4.5 cm) |
| `padflat` (13's pads) | `groundAt`+0.035 over a paved rect | 3.5 cm | 0.5 cm (fine) |

By triangle count, 27% of `walkflat` and 98% of `trailbed` lie more than 2 cm over where feet are put. The fun park's
walks are most of `walkflat`'s 108k triangles, and they are correct.

**Who sinks.** Everything that stands on `surfaceY`, `standY` or `groundY` sinks, because nothing walkable lies at the
walk's top:

- **The player.** Eyes and 17b's body are 3.5 to 4.6 cm low on every rest-area path, trail and gravel shelf.
- **Crowd walkers.** 14q's `floor` uses `surfaceY`.
- **Standers and seated people's feet.** They use `standY` and `sitFeet`.
- **Car wheels.** They use `surfaceY`.
- **Things placed on the ground or `pavedY`.** 14q's and 14b's dogs (`groundAt`), the custodian (14h, `groundY`) and
  14y's leaves and litter (`place()`: SURF flats and `pavedY` only) all sit at the ground. A leaf on a walk is drawn
  under it.

At the moment measured, few people stood on an affected walk: one reader on the substation's gravel was 3.4 cm in.
The 11 standers and 3 sitters on `walkflat` were all at the fun park, at 0. So the fault is in the surface lookup,
and it is felt mostly by the player and by walkers going past. `tools/grounded.js` does not flag any of it, because
it only fails a foot sunk more than 4.5 cm.

**Cost of a lookup** (in the page, 100k calls): `surfaceY` 0.79 µs. A naive triangle test over every paving bucket
(lots included, 740k triangles in 2 m cells) took 8.4 µs, far too slow. Over the walk kinds alone (`walkflat`,
`trailbed`, `gravelbed`, `wp_gravel`, `rn_drive`, about 150k triangles) the lists are a tenth as long.

### Options weighed

- **(a) Make the walks walkable at their drawn height (chosen).** Every up-facing triangle of the walk buckets goes
  into a grid in 06, and `groundY` (so `surfaceY` and `standY`) takes the highest walk top at (x, z). This changes
  no geometry, so there is nothing new to z-fight, verges and shots of empty scenes are unchanged, and `heightAt`,
  SURF and the rect grids are untouched. It is exact on curves and slopes, where SURF rects and the 1 m pave raster
  (which spills 0.5 m past each edge) are not. The cost is a Map lookup and a few barycentric tests a query, built
  once at load.
- **(b) Lower the ribbons to just over the ground and rely on polygon offset.** Rejected. The ribbons' vertices
  follow `groundAt` only at their own points, and between them the ground's 2, 4 or 8 m lattice bulges above the
  chord. Over the trails the lift already falls to 1.2 cm in places (Lake Street's loop) and 3.1 cm (the summit),
  so a 5 mm lift would let the ground show through. Rule 1 also wants a real lift under the offset. Doing (b)
  properly would mean cutting every ribbon on the terrain's lattice in six builders and re-laying 15's verges.
- **(c) Lift the ground under the walks.** Rejected. A walk is 1.2 to 2.2 m wide, narrower than any ring's lattice,
  and the ground is fixed once built ("never change what heightAt returns after load"). It would need new 0.5 m
  rings under every path.

### Items

- **W1. `walkTopAt(x, z)` (06), fed from 01's `push`.** Each entry pushed into `walkflat`, `trailbed`, `gravelbed`,
  `wp_gravel` or `rn_drive` is noted in a pending list (`WALK_SRC`, 01). The first query after new entries reads
  their up-facing triangles (|n.y| > 0.7, in world space through the entry's matrix) into one `Float32Array` of
  corners and a 2 m grid of `Int32Array` index runs, the same way `_rgSync` syncs. That way, anything laid before a
  query is seen, whatever file it came from.
  - The query returns the highest top at (x, z), or `null`.
  - An entry whose vertices all already have a surface within 5 mm (the fun park's walks, which have their rects)
    is skipped, which keeps the grid small.
  - Report the triangle count and build time in the log. The build should be under 150 ms at load and the memory
    a few MB.
- **W2. `groundY` takes the walk.** `groundY(x, z) = max(pavedY ?? groundAt, walkTopAt)`, the walk counted only
  within 0.25 m over the ground or paving there. That way a bed of gravel 40 cm up a planter's side is never a
  floor. `pavedY` is not changed: fireflies and 14y's lot decals keep their meaning.
  - `surfaceY`, `standY`, the custodian, the warp list, 21's ground ray and zombie spawns follow on their own.
  - Car wheels then ride up onto a walk by 3.5 cm. Run `tools/drive.js`.
- **W3. Settle people placed before their walk.** `crowdAdd` marks a person whose height it worked out itself
  (`p.yAuto`, no `y` and no `yAt`). After 15's bake (19, before the warm-up), each such person's `y` and group
  position is put through `standY` again.
- **W4. Dogs and leaves.**
  - 14q's `_crowdDog` and 14b's dogs stand at `standY`, not `groundAt`.
  - 14y's `place()` takes `walkTopAt` with its flats and `pavedY`, so a leaf or litter on a walk lies on it, not
    under it.
  - Check that the seeded placement is not otherwise moved: the same count of each kind before and after.
- **W5. The checker.** `tools/grounded.js` gains a pass, `walks`:
  - It samples every up-facing triangle of the walk and paving buckets (one sample a square metre, capped per
    entry) and fails where `surfaceY(x, z, top+0.3)` is more than 1.0 cm under or over the drawn top.
  - It excuses a point under another surface, and it lists by place.
  - In the people pass, a foot over a walk-bucket triangle is held to 1.5 cm sunk, not 4.5.
  - The pass prints the median for each bucket.
- **W6. The paving that is off by one constant**, fixed where it is laid by matching its rect to its drawn top:
  - lots drawn at `Y+0.045` over `addPaveRect(…, Y)` (1.5 cm: 14md, 14mb, 14mk, 14mn, 14w3, 14m, 14k)
  - the office plaza (1.7 cm)
  - the Pines' road (1.6 cm)
  - the 4.5 cm cases: Laurel Court out front, Maple Cove's dock, the inspection garage
  - the brewery's and the radio station's asphalt walks (3.0 and 4.3 cm)

  Anything here that cannot be matched by one constant goes in W1's list instead. The 0 to −5.8 cm spots at the
  fun park, where a rect runs past the walk onto the apron, are trimmed to the walk.
- **W7. Notes.** A short CLAUDE.md note: "a walk is walkable where it is drawn (06's `walkTopAt`); a new walk
  bucket goes in `WALK_SRC`, and a lot's paved rect is at its drawn top". Also the build log here.

### Acceptance

- `tools/grounded.js` with `ALL=1` exits 0. The new `walks` pass reports every bucket's median within 0.5 cm and
  nothing over 1.0 cm. The people pass holds feet on walks to 1.5 cm.
- `tools/walk.js` (all routes, at walk, run and sprint) passes. `tools/sitters.js`, `standers.js` and `seats.js` pass.
- `tools/drive.js` is within its `LIMITS`.
- `tools/zfight.js` gives the same lists before and after over the rest area's paths (x −30..25, z −120..85), the
  fun park (x 960..1046, z −2155..−2073), Maple Cove's walks (x 1060..1272, z −2166..−2108) and the overlook. No
  geometry changes, so expect them identical.
- `tools/skykey.js` is unchanged.
- `tools/perf.js` (both sets, MEDIUM, by day and at `HOUR=22`) is within the round's tolerances. msUpdate must not
  rise more than 0.3 ms anywhere. Also time `surfaceY` in the page before and after: it should be under 0.3 µs more
  on a walk and the same off one.
- `tools/lint.js` and `ALL=1 tools/shadows.js` are clean.
- Before and after shots, `WEATHER=clear STILL=1`, are in `r67-shots/p10-before/` and `p10-after/`. Each shows a
  person or the player's body (K view) close by, feet and walk in frame, at:
  - the rest area's north path
  - the pet area's disc
  - Maple Cove's walk
  - the library's walk
  - Hollow Ridge Trail and the overlook's gravel
  - the pretzel works' lake trail
  - the stone house's drive
  - a lot (W6)
  - the fun park (it should not change)

  Also include one first-person view on a path, where the eye is 3.5 cm higher.

### Open questions for the owner

None of this is a matter of taste: feet on the surface they are drawn on is a fault fixed one way.

One choice is the owner's: whether W6 (lots and plazas 1.5–1.7 cm off, under what the eye can see) is done in this
phase or left. The draft does it, since each fix is one constant.

## Build log, phase 7 (round 67: walkways people sink into)

### What was built

- **W1/W2.** 06's `walkTopAt(x, z)`: the walk buckets in `WALK_SRC` (`walkflat`, `trailbed`, `gravelbed`, `wp_gravel`,
  `rn_drive`, `padflat`) are read by count from `BUCKETS` (not by hooking `push`), plus entries handed over with
  `walkOn(bucket)` (paving in another bucket people walk on that no rect matches: the brewery's and Lakeside Park's
  asphalt paths, the substation's drive, 14md's union and lawn walk, 14mc, 14mn, the weigh apron and yard, the hotel
  lot, the tunnel's turnaround, the Pines' circle, 08's lot fillets, the fuel stop, fireworks and beer lots where they
  lap onto US 6N). An entry with any face that does not look up is left out (curbs, boxes). A triangle is left out
  when a paved rect holds its middle and corners at its top and no lower rect meets it (where rects lap, `pavedY`
  takes the first). `groundY` takes the walk within `WALK_HOLD` (0.25 m) over the ground or paving.
  15 freezes it before the bake into typed arrays: 16 m tiles of 256 one-metre cells; a cell is a run of triangle
  indices (highest first, box-rejected), or, where the walk covers it and its top is one plane to 3 mm, that plane.
- **W3/W4.** `crowdAdd` marks `p.yAuto`; 15 settles those and 14y's leaves and litter onto walks laid after them
  (0 and 0 needed it: every walk is laid before them). Dogs stand at `dogStand` (14b): each pair of paws on
  `standY`, pitched between them, so one crossing a walk's edge steps up nose first. 14y's `place()` takes the walk.
  The brewery's walkers' `yAt` takes `standY` off the deck; the inspection yard's stander lost a +1 cm.
- **W5.** `tools/grounded.js` pass `walks` (header documents its excuses: covered, inside a collider, a road tagged
  by `rampPave`'s `gndTag("road")` or `onPave`, within 10 cm of a step's flat edge). The people pass holds feet over a
  walk bucket to 1.5 cm.
- **W6.** Lot rects at their drawn top (`LY-PAVE_T`): 14k, 14m, 14mb, 14mc, 14md (and the plaza), 14mn; 14u's
  `cafe_brick`; the tunnel's turnaround; the Pines' gravel flats. The hotel's pad rect stays (a lower rect raised the
  substation lane), its lot is `walkOn`. The weigh apron's and yard's rasters, which stood 11 to 21 cm over the paving
  between their ends, are gone; `walkOn` has them.
- Other faults the pass found: Weir's bank ramp now meets its drawn top; the fuel stop's store flat no longer runs
  2 m into the air beside the slab; the fun park's felt greens are walkable in 10 cm strips across each outline (the
  box round the outline stood over the walk at its corners); the disc golf tee pads were pushed into `concrete` after
  the bake and never drawn: they are their own mesh now (`discgolf-pads`).

### Numbers (this machine, swiftshader)

- Walks: 160,802 triangles from 302 entries, 519,888 left out as paved or out of reach, 54,034 cells (29,202 one
  plane), longest list 73, 11.4 MB, built in 600 to 930 ms at load (about 270 of it the index). Over the 150 ms the
  draft asked: most of it is the paving unions read through `walkOn` (230,000 triangles in the largest), and the cold
  first pass. Left open.
- Against a brute force over every triangle at 200,000 points: 26 over 3 mm (worst 4.6 mm), one sliver edge.
- `surfaceY` at 20,000 walk points: base 1.07 µs, after 1.36 to 1.49 µs (+0.29 to +0.42); off a walk 1.07 → 1.00.
  `walkTopAt` calls a frame: 25 to 31 at the fun park, Maple Cove, the overlook and the Pines, 122 to 136 at the car
  lot (about 0.1 ms).
- Survey: every walk bucket's median 0 cm; `grounded` walks pass 52,133 points, 0 over 1 cm.
- perf.js, MEDIUM, both sets: view draws within ±9 everywhere (largest 1,142, the fun park at 22:00), shadow draws
  and triangles unchanged. msUpdate was lower after at most places by day; at 22:00 it rose at five, but repeated runs
  of the same build differ by up to 3 ms (the Pines 3.2/4.8/5.3 before, 3.9/6.2/7.6 after), so the noise swamps
  0.3 ms; the walk lookups cost about 0.1 ms a frame at most.
- walk.js all routes: pass. sitters, standers, seats: pass (the same 90 table-behind seats as base). drive.js: pass.
  skykey: 56 views, 0. lint, ALL=1 shadows: clean. signaudit: the same lines as base (only animated text differs).
- zfight: fun 1/1, cove 187/187, overlook 0/0 visible pairs before/after; the rest area 15 → 14, the difference being
  which of 14y's seeded crack and oil decals (unchanged) the visibility rays call seen.
- A car driven off the rest area's north walk: its rear wheels rode 3.5 cm up on the walk and came down off its edge.
- Shots: `r67-shots/p10-before/` and `p10-after/` (WEATHER=clear STILL=1, same list), the K view on each walk.

### Reviewer's fixes (phase 7)

- `_walkSync` looks every `WALK_SRC` bucket up before it asks whether anything is new; it used to stop at the first
  fresh one, and a bucket first filled after the last query was never read.
- The plane test in `walkFreeze` compares each vertex's own height with the plane and looks the walk up there only when
  they differ by more than 3 mm; `_walkEntry` looks each shared vertex up once. The index went from 177 to 225 ms to
  161 to 163 ms; the whole build from 700 to 780 ms to 650 to 705 ms (median of 3 loads). Still over 150 ms: most of it
  is the paving unions handed over with `walkOn` (230,000 triangles in 14md's, 115,000 in 14mb's), read cold on the
  first pass. A shape with one height (`walkOnShape`) was not used: Hollow Road's union follows its grade, so one y
  is not exact where people stand.
- `surfaceY` (20,000 walk points, same build of the scratch timer): 612157e 0.71 µs on a walk and 0.91 off one; now
  1.11 to 1.18 on and 0.88 off. That is +0.4 µs on a walk, over the 0.3 asked.
- `walkOff(bucket)` (06) keeps the last entry out: 14s's oil-curb stone bed is out of the lookup.
- The fireflies keep off any walk (`walkTopAt`), so off the weigh apron, now that `pavedY` is null there.
- Dogs (14b's walker and 14q's crowd dogs) come down by how far their legs are swung (`dogStand`'s `sw`): a leg swung
  0.5 to 0.55 rad is 5 to 6 cm shorter below the hip, so mid-trot every paw stood that far off the ground.
- `tools/grounded.js` runs the page as shot.js's STILL does (three's ids counted, a seeded Math.random, a clock that
  moves 1/60 s a frame, the frames pumped) and settles 18c's `cullLoose` placing before the passes; the people pass
  also resets everyone's clock. Two of three `ALL=1` runs had flagged different people or dogs before. Its floors pass
  now also runs, from each camera spot, what 19 runs every frame to show things by distance (`WHEEL_POOL.update`,
  `updateParkedLOD`, 10b's `updateTrailer`): with the frames held, the walk-in trailer's inside stayed hidden from the
  last place the people pass had looked from. A squirrel mid-hop (14c, tagged `air:hop`) is a kind it excuses, with
  its reason in the header: the props pass caught one 9 cm up in the picnic grove in some runs (14c draws on
  Math.random each frame, so where they are still varies from run to run).
- Checked and nothing to fix: no crowd waypoint with its own y, and no fixed crowd person, stands under a walk
  (14q:138, 14q:405, 14r:641, 14v:195, 14mf:389-391). The fuel stop's roof and the tower's catwalk asphalt (14k:775,
  777, 781) put feet within 4.8 mm of the top; the library's walk (14mo:333) and the clearing's turnaround (14mm:94)
  and the substation compound's stone round the garage and over the Velvet Room (12:124) to 0; 14y's drain and lot
  lids stand 6 mm over the rest area's lot as drawn. The dog park's sitter has no walk within a metre; Violet's lounge
  is under the compound's stone, 2.6 m down, on her own floor.
- perf.js, MEDIUM, both sets, medians of three for msUpdate: draws, shadow draws and triangles unchanged (within ±12).
  The update's total over all places, 612157e against now: 87.5 against 81.3 ms by day, 91.3 against 99.9 at 22:00.
  Single places at 22:00 rose by up to 1.9 ms (the overlook), and the sub-basement, where no walk is, by 1.7. The same
  build differs by up to 3.6 ms between runs at one place, so this measures noise, not the change.
- walk.js (all routes), sitters, standers, seats (the same 90 table-behind seats), drive.js, skykey (56 views, 0),
  lint and `ALL=1` shadows: pass.
- Shots re-taken (`r67-shots/p10-before/` from 612157e and `p10-after/`, WEATHER=clear STILL=1): the Hollow Ridge
  trail, the fun park's walk by the cages, the pretzel works' lake trail, each with you standing on the walk.

### Left open (phase 7)

- The walk build is about 4.5 times the 150 ms asked, and `surfaceY` on a walk is 0.4 µs dearer, against 0.3 asked.

### Phase 7 closed (orchestrator)

Rerun after the dog fix (a177474): walk (all routes and warps), sitters, standers, seats (the same 90 hotel seats as
base) and drive.js all pass. Two budget misses are accepted rather than reworked, and stay open for the owner: the walk
lookup's build is about 0.65 s at load (target 0.15 s; most of it is Hollow Road's graded union, which cannot be one
height), and `surfaceY` on a walk is about +0.4 µs (target +0.3). Frame-time readings at the places are within noise.


## Phase 8 (round 67): the library at the end of the street

Status: BUILT (round 67, phase 8; see "Build log, phase 8" below). The owner asked: "Can we move the library to the
end of the cul de sac so it is facing you as you come through the tunnel. Right now it looks weird sitting to the left."

### Findings

Read from the tree as it stands (14mm, 14mo, 04, 08b, 18l, tools). Lake Street's centre line is `EDIN.z` = −1200,
its half width `EDIN.hw` 5.2.

**The street past the tunnel.**
- The bore runs x 1632..1740 (`EAST.tun.p0`..`p1`), and the east headwall's face is at 1744. `appE` (1744..1756) is
  the cut, and `clear` (x 1756..1882, z −1252..−1148) is the clearing. 04 grades all of it level with the road (04:487)
  and mows it (`siteDist`, 04:728). The world's wall is at `box.x1` 1890. `RING_TUN` (4 m) reaches x 1904.
- The road is laid to `xr` 1820 (08b: `runX` to `XR`, the double yellow and edge lines to `XL` = `xr`−4, a paved rect
  from `p1`+4 to `XR`).
- 14mm's turnaround is one `SD_ellipse` at (`xr`+12, Z), radius 14, so it covers x 1818..1846 and z −1214..−1186. Over
  it lies `addPaveRect(xr, xr+24, Z±12)`. 14mm also has a DEAD END board at `xr`+31 (x 1851, on the axis), the
  township's PARCELS sign at (1852, −1211.2), four survey stakes, the clearing's zone, and the route "round the
  clearing" through (1840, −1200), (1840, −1236), (1870, −1236) and (1870, −1168).
- Nothing outside 08b and 14mm reads `xr`. Nothing in 04, 07 or 14y is shaped round the library: the clearing is
  graded, mown and walled as a whole, 07 holds the shell low over all of `box` (07:920), and the library has no
  basement and no ground hole.

**The library as built (14mo, 859 lines).**
- The house is x 1786..1814 and z −1240 (back, `ZB`) to −1218 (front, `ZF`), facing south (+z). The hall runs along
  x 1800.
- The porch reaches z −1215.3, and the steps −1214.0. The walk is an `sdPaveGeo` from the steps to the road's edge
  (z −1205.3). The front fence is at z −1208.8, x 1772..1819, with the gate at 1800. The side fences are at x 1772
  and 1826, and the back fence at z −1246. The grounds' zone is x 1772..1826, z −1246..−1208.8.
- That is 54 m across by 37.2 m deep, with the building 28 × 22.
- Its parts:
  - the turret at the south-east corner (the front's right-hand corner as you face it);
  - lamps (10, every one in both `LAMPS` and `LIBRARY.lamps`, some with a `vol` box);
  - seats (`LIBRARY.seats`) and 11 crowd people, 10 of them put on seats through `sitAt`, which reads the seat
    entries back;
  - 4 lawn trees;
  - routes and `stairs`;
  - 4 warps in 18l:119–122, at literal coordinates;
  - 5 `signPanel`s, 2 loose meshes (the rug at line 229 and the book mesh at 848), and the `ME` / `CH` / `PA` / `BE`
    lists.
- Everything is in world coordinates, mostly as literals (1790.6, −1228.6 and so on), and several decisions are
  made on them (`x<1800 ? 1 : -1` for the quoins, `z>-1230`). The shared helpers (`run`, `plaster`, `line`,
  `between`, `thresh`, `shelves`, `coffers`) take an axis "x"/"z" and the s/n/e/w sides.
- Calls that place things in the world: `B`/`RB`/`C`/`CN`/`S`/`LB` (through `ent`, Euler YXZ) and `atl` (YXZ);
  `push` ×35 (01's `push` is YXZ too), of which several push geometry already in world coordinates at the origin
  (FaceGeo slabs, ExtrudeGeometry, the plaster quads, the walk); three raw `ME.push` matrices
  (`setFromUnitVectors`); `wallBox` ×9 (bucket entry plus `addCol`); `addCol` ×51; `addColOB` ×11; `addFlat` ×12;
  `addRamp` ×2 (both along "z"); `addRoof`; `addZone` ×10; `addSeat` ×12; `makeDoor` ×2 (through 01's `XF`);
  `signPanel` ×5; `FOREST.plant`; `crowdGroup` / `crowdAdd`; `Terrain.groundAt` (`gy`).

**Would it fit on the turnaround's axis, turned to face west?** Turned a quarter, the grounds are 37.2 m along x and
54 m along z. The house's centre is the old (1800, −1229); call the new centre `XC`, on z −1200.
- The back fence lands at `XC`+17 and the front fence at `XC`−20.2. The walk's end, 3.5 m in front of the fence as
  now, is at `XC`−23.7.
- With `xr` at 1820 the rim is at 1846, so the back fence would be at 1886.7. That is past the clearing's edge
  (1882) and 3 m from the world's wall. **It does not fit** unless something changes.
- Pulling the road's end back **10 m** (`xr` 1810, rim at 1836) puts:
  - the walk's end on the rim at 1836.3, and `XC` at 1860;
  - the house at x 1849..1871, z −1214..−1186, the porch's edge at 1846.3 and the gate at (1839.8, −1200);
  - the fences at x 1839.8..1877, z −1228..−1174, and the back fence 5 m inside the clearing's edge, with a mown
    strip behind it and the trees from about 1885.
- The approach from the headwall to the bulb is then 66 m. The front is 105 m from the east portal and centred on the
  bore's axis, with the turret on your right. The front faces west, so it takes the afternoon and evening sun as you
  come out of the tunnel.
- The other ways are worse:
  - Widen the clearing east. That means `box`, `RING_TUN`, `TUN_HOLES` neighbours, 07's shells and skykey.
  - Shrink the grounds behind the house to 1 m. That leaves no room to walk round the back.

### Decision

**D1. The road ends 10 m sooner (`EAST.tun.xr` 1810).** 08b, 14mm's bulb and the routes keyed off `xr` follow on
their own. The bulb keeps its shape (radius 14). The clearing, the grading, the ring and the shells do not change,
so skykey is not needed.

**D2. The library is moved by a frame, not rewritten.** Its `IIFE` keeps building in its own (old) coordinates, and
every call that puts something into the world goes through the frame.
- The frame is an exact quarter turn: (x, z) → (`XC` − (z − `OZ`), `ZC` + (x − `OX`)), with `OX` 1800, `OZ` −1229,
  `XC` = `xr` + 50, `ZC` = `EDIN.z`, and a yaw `DY` = −π/2.
- Its matrix `FM` is set element by element, with exact 0 and ±1 (`set(0,0,-1,XC+OZ, 0,1,0,0, 1,0,0,ZC-OX,
  0,0,0,1)`), so the turn adds no rounding.
- A person's, seat's, door's or Object3D's yaw a becomes a − π/2, which is exact for (sin a, cos a) facing.
- Rewriting several hundred literals and every axis-keyed helper (run "x" ↔ "z", s/n/e/w, `between` lists, the
  quoins' tests) would touch every line and is the likelier way to get a mirror or a half-swapped wall. The frame
  touches only the places where things enter the world. That boundary can be listed, and it can be checked by
  making sure nothing is left at the old site.
- A geometry entry takes `FM × (its old matrix)`. That is a rigid move, so it keeps every builder's choices: world
  UVs as laid (the brick courses and the plaster's runs move together), the YXZ tilts (a pure y-turn on the left of a
  YXZ rotation stays correct), the thin-box growth at bake, contact shade and `gndTag` tags. No piece is built
  "centred and turned into place" any differently from now, so the far-from-origin rule holds as it does today.

### Items

- **L1. 04 `EAST.tun.xr` 1820 → 1810**, with a comment saying why. Check that 08b's `XL`, the paved rect and 14mm's
  bulb and `addPaveRect` follow, and that the paint stops short of the bulb as before.
- **L2. `LIBRARY.frame` (14mo, first thing in the IIFE).** It holds `OX`, `OZ`, `XC`, `ZC`, `DY`, `FM`,
  `at(x, z)` → [x, z], `rect(x0, x1, z0, z1)` → [x0, x1, z0, z1] (min/max taken), and `yaw(a)`. Export it on
  `LIBRARY`, so 18l can use it.
- **L3. Geometry through the frame.**
  - `ent` and `atl` compose as now, then `.premultiply(FM)`.
  - A local `fpush(...)` calls 01's `push` and premultiplies the entry it just added. All 35 `push(` calls in 14mo
    become `fpush(`, including the world-coordinate pushes at the origin, which then land exactly.
  - The three raw `ME.push` matrices and `BE`'s push take `.premultiply(FM)`.
  - A local `fWall(...)` notes the length of `bucketOf(bk).entries` and of `COL`, calls `wallBox` in old
    coordinates, premultiplies the new bucket entries, pops the new `COL` entries and re-adds them mapped through
    `fCol`. (`COL` is a plain array until 06 grids it after load; `run()` already pops it.)
  - The loose rug mesh (line 229) and the book mesh take `matrix.premultiply(FM)` after `updateMatrix()`
    (`matrixAutoUpdate` stays false).
  - `fSign` maps `signPanel`'s position and adds `DY` to its `ry`. Its `rx` stays, since the panel is YXZ.
- **L4. Registries mapped at the call, never after.** SURF, ZONES and VOIDS are rect-gridded and must never be moved
  once added. These are local wrappers:
  - `fCol` (rect);
  - `fColOB` (centre, `yaw+DY`, half sizes kept; check on one chair that the collider and the mesh agree);
  - `fFlat`;
  - `fRamp`: axis "z" → "x", with a0 and a1 mapped through x = `XC`−(z−`OZ`), so the run reverses. Check that 06's
    ramp takes a0 > a1, or swap them along with y0/y1.
  - `fRoof`, `fZone` (all trailing arguments passed on), `fSeat` (`yaw+DY`);
  - `fXF(x, z, ry)` = `XF(...at(x, z), ry+DY)` for `makeDoor`. `opensIn` is unchanged, because a turn does not
    mirror.
  - `gy` samples `Terrain.groundAt(...at(x, z))`. The lawn `tree()` plants at `at(x, z)`, and its trunk collider
    goes through `fCol`.

  None of the wrappers may reuse a global's name (`tools/shadows.js`).
- **L5. Things read back from the world are not mapped twice.**
  - `sitAt` reads `LIBRARY.seats` entries, which are already in world coordinates, and hands them to `crowdAdd` as
    they are.
  - The librarian and `crowdGroup`'s centre go through `at` and `yaw`.
  - At the end of the IIFE, every lamp in `LIBRARY.lamps` has its x and z mapped, and its `vol` mapped as a rect. 16
    reads `LAMPS` later, so this is safe.
  - `LIBRARY.routes` and `LIBRARY.stairs` points are mapped as well.
  - If phase 7's `WALK_SRC` is in by then, no surface query may run inside 14mo before its walk is pushed. The walk
    is pushed whole through `fpush`, so it is mapped as it enters.
- **L6. The front walk meets the bulb.** The walk's old-frame end goes from z −1205.3 to −1204.4, so it runs 0.5 m
  onto the turnaround's paving at its sides, where the rim curves away. Nothing else in front of the fence changes:
  the state marker, the urns, the benches facing the street and the walk lamps all land between the fence and the
  rim.
- **L7. 14mm makes room.**
  - The DEAD END board moves to the south verge just past the east cut, eastbound and on your right (about x 1770,
    z Z+HW+2.2, `ry` −π/2), facing traffic out of the tunnel. A dead-end sign stands at the street's way in.
  - The PARCELS sign (now inside the new house) moves onto the old library lot, about (1800, −1211.2), facing the
    road.
  - The north survey stake at (1856, −1236) moves onto that lot too. Every stake stays at least 4 m off the
    library's fence.
  - "Round the clearing" is laid again outside the fence: … (1834, −1206), (1834, −1240), (1880, −1240),
    (1880, −1162), (1762, −1162) …. Its x 1880 leg has 3 m between the back fence and the first trees.
  - The comment on the stakes is updated.
- **L8. The old spot.** It stays mown clearing. Put the PARCELS sign and two or three stakes at its corners, which
  tells the story the clearing already has (kept for building on). Add three `lawn` trees along its back edge
  (z about −1242), planted with 14mm's `tree()`, so the left of the view out of the tunnel is not a bare field.
  Nothing more without the owner (see Q2).
- **L9. 18l's four warps** take `LIBRARY.frame.at(...)` of their old points, with `yaw(...)` on their headings, so
  they cannot drift from the house again. THE CLEARING PAST THE TUNNEL (1800, −1196) stays, and now looks at the
  front.
- **L10. Words.**
  - The 14mo header says the house stands at the end of the street facing west down it, built in its own frame
    through `LIBRARY.frame`.
  - The 14mm header and the 04 `xr` comment are updated.
  - CLAUDE.md's round 64 note gets the new place, and a short note on building in a turned frame: geometry
    premultiplied, registries mapped at the call, never moved after.
  - SPEC.md gets this section and a build log.

### Acceptance

- **Nothing is left behind.** After load, nothing of the library's (no COL, SURF, ZONE, seat, lamp, bucket entry or
  detail entry) lies in the old box x 1770..1828, z −1248..−1206, y below `EDIN.y`+30, apart from L7/L8's sign,
  stakes and trees. Use a scratch count over the registries and `ZDBG`.
- **Same house.** The counts of seats, lamps, doors, zones, colliders and crowd people in 14mo match those before the
  move.
- `tools/walk.js` with `ONLY='library|lake ridge'`: every library route, both stairs, the four library warps and
  THE CLEARING PAST THE TUNNEL pass at walk, run and sprint, including the rerouted "round the clearing" and the
  route through the tunnel to the bulb.
- `tools/sitters.js`, `tools/standers.js` and `tools/seats.js` are clean for the library: everyone faces their seat,
  nobody stands in a collider, and no seat has its back in front.
- `tools/zfight.js` over the new box `{"x0":1834,"x1":1882,"z0":-1232,"z1":-1170,"y0":<Y-1>,"y1":<Y+24>}` gives 0
  visible pairs, and 0 over the bulb and walk join (x 1806..1850, z −1216..−1184).
- `ALL=1 tools/grounded.js` exits 0, with `BOX=` set to the new box and to the old one.
- `tools/enclosed.js` passes: the indoor zones have moved.
- `tools/signaudit.js` finds nothing new.
- `tools/perf.js` at THE AINSWORTH FREE LIBRARY, INSIDE THE LAKE RIDGE TUNNEL and THE CLEARING PAST THE TUNNEL, by day
  and at `HOUR=22`, on MEDIUM:
  - view draws at or under 1,200 at each;
  - draws, shadow draws, triangles and the script's time within 5% of before, or the difference explained (the
    house is now on the bore's line, so more of it may be in view from inside).
- `tools/lint.js` and `ALL=1 tools/shadows.js` are clean.
- skykey is not needed: no ring, hole, stitch or shell changes. Run it only if L1 grows into a ground change.
- `tools/shot.js` with `STILL=1 WEATHER=clear`, before and after, at 10:00, 17:00 and 22:00:
  - from the east portal's mouth (x 1746, z −1200, eye height) looking east down the street;
  - from inside the bore (x 1700) looking east;
  - the front from the bulb;
  - the old lot from the road;
  - the reading room and the gallery from their warps.

  The owner judges the first two.

### Open questions for the owner

- **Q1.** The road's end moves 10 m toward the tunnel so the house and its lawn fit before the woods. Is that all
  right, or would you rather the clearing were widened east? Widening means more ground work, and the house sits
  10 m further off.
- **Q2.** The old spot north of the road: leave it as a mown lot with the township's "parcels for building" sign,
  stakes and a few trees (proposed), or put something there? For example a small book-sale shed, a little free
  library box and a bench, or a gazebo.
- **Q3.** The library has its own iron fence and gate on the bulb's far side, so you walk in from the end of the
  street. Should the walk carry a short drive or a few parking spaces off the bulb, or stay walk-only as now?

### Owner's decisions (binding; these override the draft and the critique)
- **Room:** widen the clearing east, do NOT shorten the road. `xr` stays 1820. Push `EAST.tun.clear.x1`, `EAST.tun.box.x1` and the world's east wall far enough for the turned library's grounds plus at least 5 m to walk round. Regrade, extend `RING_TUN` / `EAST.can` / 07's canopy and walls, plant real trees round the new edge (07's rules), and run skykey.
- **Old spot:** a small pocket park: lawn, a path, a couple of benches facing the library (seats face what they look at; `addSeat`), a few trees.
- **Parking:** four or five angled spaces along the turnaround's edge, with one parked car (`parked`), the lot paint at `WHITE_LINE`.

## Build log, phase 8 (round 67: the library at the end of the street)

Built to the owner's decisions, which replace D1, L1, L6 and L8 of the draft.

**Room (04).** `xr` stays 1820. `EAST.tun.clear.x1` 1882 → 1900, `box.x1` 1890 → 1914, `RING_TUN.x1` 1904 → 1936
(the grading eases out to 1926), `EAST.can.x1` 1920 → 1952. `EAST.tun.lib` is the house's middle, (1870, −1200).
04's grading, `siteDist`'s mowing, 07's `canopyY` (held low over `box`+8) and 14mm's walls and woods round `box`
follow on their own. 13 m of mown ground lie behind the back fence (1887) before the trees.

**The frame (14mo).** As D2 and L2–L5, with `XC` 1870, `ZC` −1200. `fpush`, `fWall`, `fCol`, `fColOB`, `fFlat`,
`fRamp` (z → x, a0 > a1, which 06's lerp takes), `fRoof`, `fZone`, `fSeat`, `fXF`, `fSign` wrap the calls; the
`ME` / `PA` / `CH` / `BE` lists are premultiplied once before they are merged; the two floor meshes are placed by
`at` with `DY`; lamps, `vol`s, routes and stairs are mapped once at the end. Load-time checks (console.error): `FM`
against `at`; anything of the library's (COL, SURF, ZONE, seat, lamp) left in the old box; the back fence plus 5 m
inside `clear.x1`. `LIBRARY.counts` records what it made. The walk runs to 12 cm under the turnaround's rim, cut
along its arc, 8 mm under the asphalt.

**14mm.** DEAD END at (1770, Z+HW+2.2) facing out of the tunnel; PARCELS at (1800, Z+HW+6) on the south side, the
stakes round it. Five nose-in spaces at 60° to the way round on the bulb's south-east rim (θ 24°..88°,
`TUNNEL.spaces`), `stripe` at `WHITE_LINE`, one `parked` car in the third. The pocket park on the old spot
(x 1772..1826, z −1246..−1205): a `walkflat` path from the road to a round, two benches either side of the line to
the library's front facing it (back rails at 0.58 and 0.82 m), a bin, five trees with trunk colliders, its zone,
route and warp (THE POCKET PARK PAST THE TUNNEL). "Round the clearing" runs outside the new fence. 18l's four library
warps go through `LIBRARY.frame`.

**Checks.**
- lint clean; `ALL=1 shadows` clean.
- Scratch count (registries and `?zdebug` ZDBG): before, 349 colliders, 16 SURF, 10 zones, 61 seats, 14 lamps,
  2 doors, 12 crowd in the old box; after, the same counts at the new site (`LIBRARY.counts`) and in the old box only
  the pocket park (2 seats, 1 zone, 8 colliders, its walk, benches and bin). No load-time assert fired.
- walk.js `ONLY='library|lake ridge|pocket|warps|ainsworth|clearing'`: all 9 routes and 106 warps ok at walk, run and
  sprint. Full walk.js: 436 lines ok, none failed, exit 0.
- sitters: 0 faults (no library or pocket-park seat listed). standers: 97 standing, 0 in a seat, 0 in something.
  seats: 2740 seats, 0 back in front; 90 "table behind", all the hotel's (as before), none here.
- drive.js: all figures in limits. A scratch drive from the bore round the bulb and back: PASS, no hits.
- zfight: the pocket park 0. The new site 66 pairs, the bulb/walk join 5: all between the library's own pieces
  (brick, plaster, wood, concrete, its detail mesh; the join's 5 are the front fence's posts), moved with it. The same box round the old
  site at 50e59fb gives 67 with the same breakdown, so none is new; no walk/asphalt or paint pair.
- signaudit: 9 against 8 at 50e59fb; the extra is an arcade screen's attract caption ("THE CRYPT", 18z6) that
  depends on which stage the attract loop is showing. Nothing of 14mo or 14mm.
- skykey: the default 56 views 0 crack px, 0 over; 13 more round the new east edge (drone ring and on foot) 0.
- enclosed: 506 indoor zones, 0 leaking unmarked.
- `ALL=1 grounded.js`, BOX new site and BOX old site: all clear (people, props, floors, dark, bounds, walks).
- perf (MEDIUM, 20 places, day and HOUR=22, medians of 3): every view under 1,200 draws (most 1,146 at the fun park
  at night, unchanged). Unrelated places within ±10 draws. THE AINSWORTH FREE LIBRARY's warp 282 → 136 draws, 1.10 →
  0.35 M triangles (the turned warp looks out down the street now, not over Lake Street's houses); THE CLEARING PAST
  THE TUNNEL 105 → 164 draws (the house, the car and the park are in its view now), shadow 88 → 65. The script's time
  summed over the places ran 78–96 ms before and 89–105 ms after across the three runs each: the rise is spread over
  places the change does not touch (EDINBORO BEER's one 14.8 ms at night is an outlier), so it reads as the machine's
  noise, but it is not proven to be.
- Shots: `r67-shots/p11-before/` and `p11-after/` (STILL=1, WEATHER=clear), plus the pocket park, the parking and
  the back of the house after.

### Phase 8, after review (round 67)

The reviewer found no blocking bug; these were fixed and everything was run again.

- **Parking (14mm).** Each space is a true parallelogram: its two lines run along its own axis 2.7 m apart, from where
  they meet the rim's arc, 5 m in. Round a 14 m bulb that needs one space every 25 degrees (θ 18..118), or the tails of
  neighbouring spaces cross: at 22 degrees two lines lapped and zfight found them (2 pairs). The car stands in the
  middle of the third parallelogram; the bulb drive and walk.js pass.
- **The woods behind the library.** `box.x1` 1914 → 1938, `RING_TUN` 1936 → 1952, `EAST.can` 1952 → 1984; 07's
  `canopyY` holds the shell low to box+8 (1946). 14mm's woods loop also skipped every tree within 10 m of the street's
  line east of the bore, which left a lane of bare shell behind the house; it now stops at `clear.x1`. Five columns of
  real trees (from about 1906 to 1934) stand between the back walk at 1894 and the wall. Shot `j_backwalk_10`.
- **Pocket park.** A bed of flowers either side of the round (`mulchbed` in a timber edging, two boxwoods and a band of
  bloom, a low collider), a low boxwood hedge along the street open at the path (with its colliders), and a lamp post
  at the path's mouth (08's `lampPost`, its own pool, off the rest area's circuit).
- **zfight.** Mapped through the frame, the 66 pairs at the new site at eb77f09 are all in the 67 at the old site at
  50e59fb (0 new; the base has one more, a pair of turret footings). The front fence's pickets inside its posts and the
  inner posts inside the end posts are left out (their feet were in one plane): the join box is 0 pairs and the new site
  56 (concrete 10 → the same footings back). What is left, and why it stays:
  - 33 at y 6.42 (F2), brick, plaster and wood: where the ground storey's walls, liners and the upper floor's slabs meet
    the upper storey, a slab or a liner run 1 cm into a wall's thickness, as built in round 64. They lie inside the wall
    between the storeys. Fixing them means re-cutting every run's and slab's end across the house.
  - 21 at y 0.61–0.72, facing down: the undersides of the turret's, the steps' and the chimneys' footings, 30–40 cm
    under the ground (1.02). The tool does not test against the terrain.
  - 3 at x 1859.3 facing in, y 10.02–10.07: the front wall's top band and the gable lap 5 cm, above the ceiling at C2
    (9.82), in the roof space.
- **Load check (14mo).** It also covers every bucket entry 14mo makes (each bucket's count is noted when the IIFE
  starts, and every new entry is judged by the middle of its geometry as placed) and every `ME` / `PA` / `CH` / `BE`
  detail entry (judged right after the frame is applied, before they are merged). Nothing fired.
- **signaudit.** Two runs now and two at 50e59fb all give 9, with the same file and line set. The 18z6 caption at line
  1275 varies by attract stage (THE GALLERY, THE CELLARS, THE CRYPT, THE GROUNDS), and the first base run's 8 was a short
  one.
- **Script time.** Runs alternated before / after, three pairs at each hour, on THE ARCADE, THE COSMIC OWL, INSIDE,
  EDINBORO BEER, THE CAR LOT, THE LAKESIDE DIVE, I-79 CROSSOVER and THE CLEARING PAST THE TUNNEL. Medians of
  msUpdate, before → after:
  - By day: 6.2 → 5.6, 4.3 → 4.5, 5.0 → 4.4, 4.6 → 4.6, 6.0 → 5.9, 5.8 → 4.9, 4.3 → 4.1.
  - At 22:00: 4.8 → 6.7, 3.8 → 4.2, 4.4 → 5.0, 4.4 → 4.8, 4.2 → 4.6, 4.4 → 5.0, 4.0 → 4.0.

  It goes down by day and up at night in places the change does not touch. One run's spread in a place, 4.7 to 7.2 ms
  at the arcade, is larger than either difference. It is noise.
- **Draws.** THE CLEARING PAST THE TUNNEL 106 → 182 by day (the park's beds, hedge and lamp, and the woods behind the
  house). Every other place is as before, and every view is under 1,200.
- **Checks, all run again.** lint clean; ALL=1 shadows clean; walk.js 436 ok, none failed; sitters 0 faults;
  standers 0 / 0; seats 0 back in front (90 table behind, all the hotel's, as before); drive.js all in limits; bulb drive
  PASS; zfight join 0, pocket park 0, new site 56 (above); skykey 56 default views and 15 round the east edge, 0 crack px;
  enclosed 0; ALL=1 grounded BOX new site (x 1830..1940) and BOX old site all clear. Shots retaken in
  `r67-shots/p11-after/`, with `j_backwalk_10` and `d_bulb_22` added to `a_portal_22`.
