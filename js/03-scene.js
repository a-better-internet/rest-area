"use strict";
/* REST AREA · 03-scene.js
   renderer, scene, cameras, base lights, flashlight, the sun's shadow camera
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   3 · RENDERER / SCENE / CAMERAS
   ---------------------------------------------------------------------- */
const app=document.getElementById("app");
/* --- graphics settings ----------------------------------------------------
   Read here, before anything is built, so the renderer starts at the chosen
   resolution and shadow size; the menu that changes them is 18c-settings.
   res 0 is "native": the screen's own pixel density, up to 2x. */
const GFX=(function(){
  const D={res:0, fps:60, shadows:3, draw:2, lights:12, meter:false, aa:true, fx:2};
  let s=null;
  try{ s=JSON.parse(localStorage.getItem("restarea.gfx")||"null"); }catch(e){}
  // (SURFACE DETAIL was on or off until round 67's phase 4 added FINE: a setting saved before then is true or false)
  if(s && typeof s==="object" && typeof s.fx==="boolean") s.fx=s.fx ? 1 : 0;
  const o=Object.assign({}, D, (s && typeof s==="object") ? s : {});
  for(const k in D) if(typeof o[k]!==typeof D[k]) o[k]=D[k];
  o.saved=!!(s && typeof s==="object");                    // (nothing saved yet: the first run, set to the card below)
  o.auto=1;                                                  // (resolution AUTO's own scale, res -1: 18c moves it)
  return o;
})();
// shadow levels: 0 is none at all; the map covers a square the player stands
// in the middle of, and a smaller map is spread over a smaller square
// (LOW and MEDIUM filter with plain PCF: seventeen taps over `radius` texels. HIGH and ULTRA with a box four texels
//  wide on the map's own grid, weighted by cover (SOFTER STEPS, below; round 67, phase 4). three's own "soft" PCF
//  blurred the map's texel steps into wavy blobs along every shadow edge)
// Two maps, a cascade: a wide one for the trees and the buildings round about, and a near one, a quarter of its width
// or less, for what is close to you (a ledge, a car, a railing), its texels a centimetre or so; the near one is used
// inside the middle of its square and gives way to the wide one before its own edge (03's lights_fragment_begin)
// `every`: the wide map is drawn again only every so many frames (19-loop): what is in it is thirteen metres off and
// more, where a shadow a frame old cannot be told from a fresh one, and drawing it is most of the shadow pass. The
// near map, which has your own car and whoever walks past you in it, is drawn every frame at every level.
const SHADOW_LEVELS=[null,
  {name:"LOW",    map:1024, half:40, soft:false, radius:1.0, every:2, near:{map:1024, half:13}},
  {name:"MEDIUM", map:2048, half:52, soft:true,  radius:1.3, every:2, near:{map:2048, half:16}},
  {name:"HIGH",   map:3072, half:60, soft:true,  radius:1.4, every:1, near:{map:3072, half:19}},
  {name:"ULTRA",  map:4096, half:64, soft:true,  radius:1.5, every:1, near:{map:4096, half:22}}];
// draw distance: `tree` is the scale of the woods' thinning (07: a crown is whole to 0.45 of it and down to a quarter
// by 1.9 of it; the understory's own distances go by it too), `cull` how far anything is drawn, `detail` how far a
// place's hand-merged detail is drawn (01's detailMesh), `fog` where the haze closes in so nothing is seen to vanish
const DRAW_LEVELS=[
  {name:"NEAR",   tree:54,  cull:620,  fog:600,  detail:360},
  {name:"MEDIUM", tree:70,  cull:1150, fog:1120, detail:520},
  {name:"FAR",    tree:84,  cull:1e9,  fog:1e9,  detail:800},
  {name:"MAX",    tree:120, cull:1e9,  fog:1e9,  detail:1200}];
/* res: a fixed scale, 0 the screen's own (up to 2x), or -1 AUTO: 18c moves GFX.auto between half and the screen's own,
   down when frames run long and slowly back up when there is room, so a fast card stays sharp and a slow one stays
   smooth */
function gfxPixelRatio(){ const nat=Math.min(devicePixelRatio||1, 2); return GFX.res>0 ? GFX.res : GFX.res<0 ? Math.min(nat, GFX.auto) : nat; }
GFX.shadows=Math.max(0, Math.min(SHADOW_LEVELS.length-1, GFX.shadows|0));
GFX.draw=Math.max(0, Math.min(DRAW_LEVELS.length-1, GFX.draw|0));
/* THE CARD. A laptop with two graphics chips (a MacBook Pro with an Intel and an AMD) gives a web page the slow one
   unless the page asks for the other: so ask. Then read which one we got, and on the first run (nothing saved) set
   the graphics to suit it: a chip built into the processor starts at MEDIUM with the resolution on AUTO; anything
   else keeps HIGH. Whatever is chosen in the menu after that is kept, and the menu says which card is drawing. */
const _gpuOf=(gl)=>{ try{ const x=gl.getExtension("WEBGL_debug_renderer_info");
  return String(x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)||""); }catch(e){ return ""; } };
const _tierOf=(gpu)=>/intel|uhd|iris|hd graphics|mali|adreno|powervr|swiftshader|llvmpipe|software|microsoft basic/i.test(gpu) ? "integrated"
        : /nvidia|geforce|quadro|rtx|gtx|radeon|amd|apple/i.test(gpu) ? "dedicated" : "unknown";
/* Antialiasing is the canvas's own (it is made with it or without it), so which card this is has to be known before
   the canvas is: a throwaway context is asked, and let go. On a first run on a chip built into the processor the
   canvas is made without it: four samples a pixel cost such a chip nearly what the resolution does, and AUTO
   resolution puts the saving back into sharper pixels. */
if(!GFX.saved){ try{ const gl=document.createElement("canvas").getContext("webgl", {powerPreference:"high-performance"});
  if(gl){ if(_tierOf(_gpuOf(gl))==="integrated") GFX.aa=false; const l=gl.getExtension("WEBGL_lose_context"); if(l) l.loseContext(); } }catch(e){} }
const renderer=new T.WebGLRenderer({antialias:GFX.aa, powerPreference:"high-performance"});
GFX.aa0=GFX.aa;                                              // (what the canvas was made with: a change takes a reload, 18c)
GFX.gpu=_gpuOf(renderer.getContext());
GFX.tier=_tierOf(GFX.gpu);
if(!GFX.saved && GFX.tier==="integrated"){ GFX.res=-1; GFX.auto=1; GFX.shadows=1; GFX.draw=1; GFX.lights=8; GFX.fx=1; }
/* SURFACE DETAIL (GFX.fx, the menu's row). A few materials work a good deal out for every pixel: the crowns on the
   canopy shell (07), the lawn's second grain and the ground's swells (04).
   Each reads this one number and steps over that work when it is 0, taking the mean it would have come to: the
   woods across a valley are then smooth and evenly lit, and a slow chip draws them for a fraction of the cost.
   A uniform, so switching it compiles nothing. */
GFX.fx=Math.max(0, Math.min(2, GFX.fx|0));
const FX_U={value:GFX.fx};
// (round 67, phase 9) the brightest firework of the last second: where and how strong (w), its colour, and the broad tint the
// water takes from it, worked out on the CPU (18z9's FW.light); read by 14n's water
const FW_U={uFwP:{value:new T.Vector4(0, -1e4, 0, 0)}, uFwC:{value:new T.Vector3()}, uFwT:{value:new T.Vector3()}};
/* (FINE, SURFACE DETAIL 2, set by HIGH and ULTRA, adds what a faster card can afford and MEDIUM never pays for; a shader
    tests uFx > 1.5 for it. The crowns' smoothed edge is alpha to coverage, which needs the canvas's own multisampling:
    CROWN_A2C is 1 only with FINE and antialiasing on (GFX.aa0, fixed when the canvas was made), and `mats` are the
    materials whose alphaToCoverage 18c's applyGraphics sets to match. A render state, not the shader: switching it
    compiles nothing) */
const CROWN_A2C={value:GFX.aa0 && GFX.fx===2 ? 1 : 0, mats:[]};
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(gfxPixelRatio());
renderer.shadowMap.enabled=GFX.shadows>0;
renderer.shadowMap.type=GFX.shadows>=3 ? T.PCFSoftShadowMap : T.PCFShadowMap;      // (HIGH and ULTRA: the box below)
try{ renderer.outputColorSpace=T.SRGBColorSpace; }catch(e){ renderer.outputEncoding=T.sRGBEncoding; }
/* A SHOULDER, NOT A CURVE. Below 0.76 the output is the input to the last
   bit, so every painted hex arrives as painted; above it each channel rolls
   off towards 1.0 without reaching it, so a white picnic pad in full sun
   keeps its edges and a sodium lamp keeps its colour. Per channel, so a
   warm highlight stays warm. */
T.ShaderChunk.tonemapping_pars_fragment =
  T.ShaderChunk.tonemapping_pars_fragment.replace(
    "vec3 CustomToneMapping( vec3 color ) { return color; }",
    [ "vec3 CustomToneMapping( vec3 color ) {",
      "  color *= toneMappingExposure;",
      "  const float K = 0.76;",
      "  vec3 lo = min( color, vec3( K ) );",
      "  vec3 hi = max( color - vec3( K ), vec3( 0.0 ) );",
      "  return lo + ( 1.0 - K ) * ( vec3( 1.0 ) - exp( -hi / ( 1.0 - K ) ) );",
      "}" ].join("\n"));
/* NOTHING PAINTED WHITE GOES WHITE IN THE SUN. Colours here are taken as painted (no sRGB decode), so a pale slab's
   0.83 lit by a 1.3 sun plus the sky lands past the shoulder and reads as a white hole. Every lit surface's colour is
   eased above 0.60: halfway back toward it, so pale concrete, white siding and white paint stay distinguishable in
   full sun and still read pale. Below 0.60 every colour is untouched. Only the standard material (the world's)
   takes it; the glows and the basic materials do not. */
T.ShaderChunk.lights_physical_fragment=
  "diffuseColor.rgb = min( diffuseColor.rgb, vec3( 0.60 ) ) + 0.5 * max( diffuseColor.rgb - vec3( 0.60 ), vec3( 0.0 ) );\n"+
  T.ShaderChunk.lights_physical_fragment;
/* NO EDGE TO THE SHADE. The key's map covers a square round the player (SHADOW_LEVELS) and stops; past its edge
   everything is lit, and that edge moving with you reads as shadows being drawn in as you walk. So a shadow fades
   out over the outer part of the map instead: full strength in the middle, nothing at the rim, no line anywhere. */
{ const _sc=T.ShaderChunk.shadowmap_pars_fragment, _from="\t\t}\n\t\treturn shadow;\n\t}\n\tvec2 cubeToUV";
  if(_sc.indexOf(_from)<0) console.warn("shadow edge fade: chunk not found");
  T.ShaderChunk.shadowmap_pars_fragment=_sc.replace(_from,
    "\t\t}\n\t\tfloat shEdge = min( min( shadowCoord.x, 1.0 - shadowCoord.x ), min( shadowCoord.y, 1.0 - shadowCoord.y ) );\n"+
    "\t\treturn mix( 1.0, shadow, smoothstep( 0.0, 0.13, shEdge ) );\n\t}\n\tvec2 cubeToUV"); }
/* SOFTER STEPS ON HIGH AND ULTRA (round 67, phase 4). Plain PCF takes seventeen taps, each the nearest texel, at fixed
   offsets of up to `radius` texels: an edge across the map's texels comes out as a few banded copies of the texel steps
   (MEDIUM) or a stair-stepped line (HIGH). On HIGH and ULTRA the shadow map's type is PCF_SOFT, and its body here is a
   box four texels wide laid over the map's own texel grid: the 5 × 5 texels it touches, each weighted by how much of it
   the box covers (1-f, 1, 1, 1, f along each axis), so as the point moves the shade changes smoothly and in proportion,
   with no tap ever landing between two texels. Three's own PCF_SOFT mixed lerped pairs of taps over a 3 × 3 texel
   patch, a tent that rounds each texel step into a bulge (round 30's wavy blobs); a box this wide averages a whole step
   and the next together, so a slanting edge is an even ramp. 25 fetches a lookup against plain PCF's 17, and 50 in the
   cascade's band where both maps are read (34 with plain PCF). LOW and MEDIUM keep plain PCF, unchanged. */
{ const _sc=T.ShaderChunk.shadowmap_pars_fragment, i0=_sc.indexOf("#elif defined( SHADOWMAP_TYPE_PCF_SOFT )"), i1=_sc.indexOf("#elif defined( SHADOWMAP_TYPE_VSM )");
  if(i0<0 || i1<i0) console.warn("shadow box: chunk not found");
  else T.ShaderChunk.shadowmap_pars_fragment=_sc.slice(0, i0)+["#elif defined( SHADOWMAP_TYPE_PCF_SOFT )",
    "			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;",
    "			vec2 bq = shadowCoord.xy * shadowMapSize - 2.0, bi = floor( bq ), bf = bq - bi;",
    "			float bs = 0.0;",
    "			for( int bj = 0; bj < 5; bj ++ ){ float wy = bj == 0 ? 1.0 - bf.y : ( bj == 4 ? bf.y : 1.0 );",
    "				for( int bk = 0; bk < 5; bk ++ ){ float wx = bk == 0 ? 1.0 - bf.x : ( bk == 4 ? bf.x : 1.0 );",
    "					bs += wx * wy * texture2DCompare( shadowMap, ( bi + vec2( float( bk ), float( bj ) ) + 0.5 ) * texelSize, shadowCoord.z ); } }",
    "			shadow = bs * ( 1.0 / 16.0 );",
    ""].join("\n")+_sc.slice(i1); }
/* THE CASCADE. The sun is two directional lights: the key (index 0, every bit of the light, the wide map) and keyNear
   (index 1, no light of its own, the near map). Lit by the key, a fragment takes its shade from the near map wherever
   it is inside the middle of that map's square (past its own edge fade, 0.13), easing to the wide map's over the
   band outside that; keyNear itself adds nothing and is never shadow-sampled for its own sake. */
{ const _lf=T.ShaderChunk.lights_fragment_begin, _sh="\t\tdirectionalLightShadow = directionalLightShadows[ i ];\n\t\tdirectLight.color *= all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n";
  if(_lf.indexOf(_sh)<0) console.warn("shadow cascade: chunk not found");
  else T.ShaderChunk.lights_fragment_begin=_lf.replace(_sh,
    "\t\t#if ( UNROLLED_LOOP_INDEX == 1 ) && ( NUM_DIR_LIGHT_SHADOWS > 1 )\n"+
    "\t\tdirectLight.color *= 0.0;\n"+
    "\t\t#else\n"+
    "\t\tdirectionalLightShadow = directionalLightShadows[ i ];\n"+
    "\t\tfloat shK = 1.0;\n"+
    // (each map is only looked up where it is used: inside the near map's own square the wide one is not read at
    //  all, outside it the near one is not, and only in the band between are both. A lookup is seventeen taps.)
    "\t\t#if ( UNROLLED_LOOP_INDEX == 0 ) && ( NUM_DIR_LIGHT_SHADOWS > 1 )\n"+
    "\t\tif( all( bvec2( directLight.visible, receiveShadow ) ) ){\n"+
    "\t\t\tvec4 nc = vDirectionalShadowCoord[ 1 ]; vec3 ncp = nc.xyz / nc.w;\n"+
    "\t\t\tfloat nE = min( min( ncp.x, 1.0 - ncp.x ), min( ncp.y, 1.0 - ncp.y ) );\n"+
    "\t\t\tfloat nW = smoothstep( 0.14, 0.24, nE ) * step( ncp.z, 1.0 ) * step( 0.0, ncp.z );\n"+
    "\t\t\tif( nW < 1.0 ) shK = getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] );\n"+
    "\t\t\tif( nW > 0.0 ){ float shN = getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, nc ); shK = mix( shK, shN, nW ); }\n"+
    "\t\t}\n"+
    "\t\t#else\n"+
    "\t\tshK = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n"+
    "\t\t#endif\n"+
    "\t\tdirectLight.color *= shK;\n"+
    "\t\t#endif\n"); }
/* A LIGHT THAT DOES NOT REACH A PIXEL COSTS IT NOTHING. three works out the whole of a light's shading (the GGX lobe,
   the diffuse) for every light in the scene at every pixel, and then multiplies it by a colour that is nothing at all
   wherever the light is off, out of range or outside its cone: by day that is every lamp in the pool, the torch, the
   headlamps and the near cascade's own light, a dozen and more lobes a pixel thrown away. So each light's shading is
   stepped over when its light at that pixel is nothing. The picture is the same to the last bit; the saving is most
   of the cost of the pool by day and, at night, of every lamp but the one or two that reach a given pixel. */
{ const _lf=T.ShaderChunk.lights_fragment_begin, _re="RE_Direct( directLight, geometry, material, reflectedLight );";
  if(_lf.split(_re).length!==4) console.warn("light skip: chunk not as expected");
  else T.ShaderChunk.lights_fragment_begin=_lf.split(_re).join(
    "if( directLight.visible && ( directLight.color.r + directLight.color.g + directLight.color.b ) > 0.0 ){ "+_re+" }"); }
/* A TUNNEL IS DARK FROM OUTSIDE TOO (round 63). The Lake Ridge Tunnel is open at both ends, so it is not lit the
   underground way (which turned the whole world's light down the moment you crossed a line in it, and showed the bore
   bright from outside). Instead each pixel inside the bore takes less of the sky's and the sun's light the deeper in it
   is: all of it at the portal's face, easing to TUN_V.z of it TUN_V.w metres in. Its own lamps are ordinary lamps that
   burn day and night, and are not cut. TUN_U: the bore's ends along x and its middle and half width across z;
   TUN_V: its floor and roof, the light left deep in, how deep that is. (14mm sets both; w 0 is no tunnel.) */
const TUN_U={x:0, y:0, z:0, w:0}, TUN_V={x:0, y:0, z:0.05, w:14};
{ const _lf=T.ShaderChunk.lights_fragment_begin, _ir="vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );",
    _dl="getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );";
  if(_lf.indexOf(_ir)<0 || _lf.indexOf(_dl)<0) console.warn("tunnel shade: chunk not found");
  else { T.ShaderChunk.lights_fragment_begin=
      "float tunOcc = 1.0;\n#ifdef USE_FOG\nif( uTun.w > 0.0 ){ vec3 tw = vFogWorld;\n"+
      "  if( abs( tw.z - uTun.z ) < uTun.w && tw.y > uTunV.x && tw.y < uTunV.y ){ float dIn = min( tw.x - uTun.x, uTun.y - tw.x );\n"+
      "    tunOcc = mix( 1.0, uTunV.z, smoothstep( 0.0, uTunV.w, dIn ) ); } }\n#endif\n"+
      _lf.replace(_dl, _dl+" directLight.color *= tunOcc;");
    const _le=T.ShaderChunk.lights_fragment_end;
    T.ShaderChunk.lights_fragment_end="irradiance *= tunOcc;\n#if defined( RE_IndirectSpecular )\nradiance *= tunOcc; iblIrradiance *= tunOcc;\n#endif\n"+_le; } }
/* GROUND MIST, IN THE FOG ITSELF. Every lit surface already mixes in the
   haze by its distance; it now also mixes in a mist whose density is
   thickest at the ground and thins out over a metre or two above it,
   integrated along the line of sight. So it has no edges anywhere: the
   grass at your feet is clear, the far side of the lawn goes milky, posts
   and trunks fade into it at the bottom, and the crowns stand up out of
   it. Thinner and thicker in slow-drifting patches. Past a hundred
   metres or so it is held back from closing in completely, so the
   far side of the lake is softened by it, not whited out. 14c says how much
   there is; the two shared vec4s are plain objects, so every material's
   copy of the uniform is the same one.
     MIST_U: density per metre at the ground, the thinning height, the
             ground level, the drift clock
     MIST_C: its colour, and 0 to switch it off                          */
const MIST_U={x:0, y:1.7, z:0, w:0}, MIST_C={x:0.86, y:0.88, z:0.90, w:0};
/* AERIAL PERSPECTIVE. The haze a hill a kilometre off sits in is not the
   pale sky at the horizon but bluer and darker than it: hills go blue-grey
   with distance and lighten towards the sky only at the very end. So the
   colour the fog mixes in is the horizon's times a tint, HAZE_U.rgb at the
   middle distances easing to HAZE_F at the far end of the fog; w says how
   much of that tint there is (19-loop: less of it in weather fog and at
   night, when the haze is the weather's grey or the night's dark). */
const HAZE_U={x:0.64, y:0.72, z:0.86, w:1};
/* ZOMBIE MODE'S GLOOM (21's atmos sets it). Its fog is thick and near, and a thick fog done plainly turns everything
   past its far end into one flat colour: hills and woods as cut-outs against the sky. So while it is on: the fog is
   thinner with height above the ground under you, so ridges and crowns stand up out of a thicker layer in the low
   ground; it never quite closes on anything (a far ridge keeps a fifth of its own light and shade, more higher up);
   it is denser and thinner in slow-drifting banks; and its colour is graded with distance, a darker green gloom
   close by easing to a paler grey toward the horizon, so each distance is its own shade.
     GLOOM_U: how much (0 off, 1 full), the ground's height under the camera, the drift clock, the far end in m */
const GLOOM_U={x:0, y:0, z:0, w:200};
/* THE WORLD'S EDGE GOES INTO THE SKY BEHIND IT (round 67). The last two hundred metres in from GROUND_EDGE, and anything
   coming up on the far plane, go wholly into the haze, so the world's edge is never seen. That haze was the fog's
   colour, the horizon's (skyImg.hz), which the dome shows only well below the horizon: the sky just over a far ridge
   is the dome's colour level with the eye, bluer and darker, and every far ridge stood against it with a pale rim,
   snow on the tops. SKY_EDGE is the dome's colour level with the eye (19 sets it every frame from 05's gradient), and
   the edge goes into that. One uniform; nothing more is worked out per pixel or per vertex. */
const SKY_EDGE={x:0.6, y:0.7, z:0.8};
for(const k in T.ShaderLib){ const u=T.ShaderLib[k].uniforms; if(u && u.fogColor){ u.uMist={value:MIST_U}; u.uMistC={value:MIST_C}; u.uHaze={value:HAZE_U}; u.uGloom={value:GLOOM_U}; u.uTun={value:TUN_U}; u.uTunV={value:TUN_V}; u.uSkyEdge={value:SKY_EDGE}; } }
T.UniformsLib.fog.uMist={value:MIST_U}; T.UniformsLib.fog.uMistC={value:MIST_C}; T.UniformsLib.fog.uHaze={value:HAZE_U}; T.UniformsLib.fog.uGloom={value:GLOOM_U}; T.UniformsLib.fog.uTun={value:TUN_U}; T.UniformsLib.fog.uTunV={value:TUN_V}; T.UniformsLib.fog.uSkyEdge={value:SKY_EDGE};
T.ShaderChunk.fog_pars_vertex += "\n#ifdef USE_FOG\n\tvarying vec3 vFogWorld;\n#endif";
T.ShaderChunk.fog_vertex += "\n#ifdef USE_FOG\n\t{ mat3 vr=mat3(viewMatrix); vec3 v=mvPosition.xyz;"+
  " vFogWorld=cameraPosition+vec3(dot(vr[0],v),dot(vr[1],v),dot(vr[2],v)); }\n#endif";
T.ShaderChunk.fog_pars_fragment += "\n#ifdef USE_FOG\n\tvarying vec3 vFogWorld;\n\tuniform vec4 uMist;\n\tuniform vec4 uMistC;\n\tuniform vec4 uHaze;\n\tuniform vec4 uGloom;\n\tuniform vec4 uTun;\n\tuniform vec4 uTunV;\n\tuniform vec3 uSkyEdge;\n#endif";
T.ShaderChunk.fog_fragment = [
  "#ifdef USE_FOG",
  "if(uMistC.w>0.001){",
  // (its level is the ground under you, or, for a point more than five metres lower than that, the point's own height
  //  plus five: seen from a ridge or the drone, a valley's floor lies under the layer at its own foot, and the line of
  //  sight to it comes down through the layer from above, not along its foot. Held at the ground under you alone, every
  //  point lower than that was in the densest foot for the ray's whole length, and whole hillsides went white at dusk:
  //  round 67, phase 4. The five metres keep a road or a lawn that only falls away gently, the mist's own ground on foot,
  //  as misted as it was)
  "  float mz=min(uMist.z, vFogWorld.y+5.0);",
  "  float mH=uMist.y, h0=max(cameraPosition.y-mz,0.0), h1=max(vFogWorld.y-mz,0.0);",
  "  float ea=exp(-h0/mH), eb=exp(-h1/mH), dy=h1-h0;",
  "  float avg=abs(dy)>0.02 ? mH*(ea-eb)/dy : ea;",
  "  vec2 q=vFogWorld.xz*0.019+vec2(uMist.w*0.011, uMist.w*0.006);",
  "  vec2 qi=floor(q), qf=fract(q); qf=qf*qf*(3.0-2.0*qf);",
  "  float n00=fract(sin(dot(qi,vec2(127.1,311.7)))*43758.5453), n10=fract(sin(dot(qi+vec2(1.0,0.0),vec2(127.1,311.7)))*43758.5453);",
  "  float n01=fract(sin(dot(qi+vec2(0.0,1.0),vec2(127.1,311.7)))*43758.5453), n11=fract(sin(dot(qi+vec2(1.0,1.0),vec2(127.1,311.7)))*43758.5453);",
  "  float nn=mix(mix(n00,n10,qf.x),mix(n01,n11,qf.x),qf.y);",
  "  float md=distance(vFogWorld,cameraPosition);",
  "  float mf=1.0-exp(-uMist.x*avg*md*(0.45+1.1*nn));",
  // (a long way off it never closes in completely: across a field or the lake the far side shows through
  // it, softened, where it would otherwise go one flat white band; in a wood no sight line is that long)
  "  mf=min(mf, mix(1.0, 0.42, smoothstep(100.0, 520.0, md)));",
  "  gl_FragColor.rgb=mix(gl_FragColor.rgb, uMistC.rgb, mf*uMistC.w);",
  "}",
  "#endif",
  T.ShaderChunk.fog_fragment.replace("gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );",
    // (on a clear day a long way off is never all haze: the far hills keep a fifth of their own light and shade,
    // which is what tells a ridge from a flat cut-out; but the world's last couple of hundred metres go wholly into
    // it, so its edge is never seen)
    // (the edge is GROUND_EDGE's, 00: the last two hundred metres in from it; and anything coming up on the far plane goes
    // the same way, so no hill is ever cut off by it)
    "float edgeK = 1.0-smoothstep(20.0, 220.0, min(min(vFogWorld.x-("+GROUND_EDGE.x0.toFixed(1)+"), "+GROUND_EDGE.x1.toFixed(1)+"-vFogWorld.x), min(vFogWorld.z-("+GROUND_EDGE.z0.toFixed(1)+"), "+GROUND_EDGE.z1.toFixed(1)+"-vFogWorld.z)));\n"+
    "edgeK = max(edgeK, smoothstep(3500.0, 4100.0, distance(vFogWorld, cameraPosition)));\n"+
    "fogFactor = min(fogFactor, mix(1.0-0.34*uHaze.w, 1.0, edgeK));\n"+
    // (and a long way off the haze is a blue-grey a shade under the sky's, the colour far ridges are, easing to the
    // sky's own only at the world's very edge)
    "vec3 hazeC = mix(fogColor, uSkyEdge, edgeK)*mix(vec3(1.0), mix(uHaze.rgb, vec3(0.74,0.81,0.93), fogFactor*fogFactor), uHaze.w*(1.0-edgeK));\n"+
    // (zombie mode's gloom: see GLOOM_U above)
    "if(uGloom.x>0.001){\n"+
    "  float gd=distance(vFogWorld, cameraPosition), gh=smoothstep(3.0, 70.0, vFogWorld.y-uGloom.y);\n"+
    "  vec2 gq=vFogWorld.xz*0.0045+vec2(uGloom.z*0.004, -uGloom.z*0.0027), gi=floor(gq), gf2=fract(gq); gf2=gf2*gf2*(3.0-2.0*gf2);\n"+
    "  float g00=fract(sin(dot(gi,vec2(127.1,311.7)))*43758.5453), g10=fract(sin(dot(gi+vec2(1.0,0.0),vec2(127.1,311.7)))*43758.5453);\n"+
    "  float g01=fract(sin(dot(gi+vec2(0.0,1.0),vec2(127.1,311.7)))*43758.5453), g11=fract(sin(dot(gi+vec2(1.0,1.0),vec2(127.1,311.7)))*43758.5453);\n"+
    "  float gn=mix(mix(g00,g10,gf2.x),mix(g01,g11,gf2.x),gf2.y);\n"+
    "  float gu=1.0-exp(-gd/uGloom.w*(0.75+0.55*gn)*(1.0-0.45*gh)*1.8);\n"+
    "  gu=min(gu, 0.78-0.16*gh);\n"+
    "  float gF=mix(gu, 1.0, edgeK);\n"+
    "  vec3 gC=fogColor*mix(vec3(0.78,0.85,0.78), vec3(1.12,1.12,1.09), clamp(0.6*smoothstep(30.0, 900.0, gd)+0.5*gh, 0.0, 1.0));\n"+
    "  fogFactor=mix(fogFactor, gF, uGloom.x); hazeC=mix(hazeC, mix(gC, fogColor, edgeK), uGloom.x);\n"+
    "}\n"+
    "\tgl_FragColor.rgb = mix( gl_FragColor.rgb, hazeC, fogFactor );")].join("\n");
if(T.ShaderChunk.fog_fragment.indexOf("hazeC")<0) console.warn("fog: the haze tint did not take");
renderer.toneMapping=T.CustomToneMapping;
renderer.toneMappingExposure=1.0;
app.appendChild(renderer.domElement);
const MAXANISO=Math.min(8, renderer.capabilities.getMaxAnisotropy());
for(const k in TEX){ if(TEX[k] && TEX[k].isTexture) TEX[k].anisotropy=MAXANISO; }

const scene=new T.Scene();
/* THE RENDERER'S OWN PASS OVER THE MATRICES (scene.updateMatrixWorld(), every frame) leaves out whatever hangs off the
   scene hidden: two thirds of what is in it at any time (the woods' chunks out of reach, the people off stage, the
   cars past their distance), fifteen thousand objects walked every frame for nothing. Their parent is the scene,
   which never moves, so the first frame one is shown again its own matrices are made as they are (01's check finds
   whatever moved while it was hidden). A forced pass, updateMatrixWorld(true), still goes over everything. */
scene.updateMatrixWorld=function(force){
  if(force) return T.Object3D.prototype.updateMatrixWorld.call(this, true);
  if(this.matrixWorldNeedsUpdate || this.matrixAutoUpdate) T.Object3D.prototype.updateMatrix.call(this), this.matrixWorld.copy(this.matrix), this.matrixWorldNeedsUpdate=false;
  const ch=this.children; for(let i=0, l=ch.length;i<l;i++){ const c=ch[i]; if(c.visible) c.updateMatrixWorld(false); }
};
/* A field of view that does not stretch: about 88 degrees across on any
   screen, held between 50 and 66 vertically; the wheel only offsets it. */
const FOV_ACROSS=88, FOV_MIN=50, FOV_MAX=66;
function baseFov(aspect){
  const h=FOV_ACROSS*Math.PI/180;
  const v=2*Math.atan(Math.tan(h/2)/Math.max(aspect,0.2))*180/Math.PI;
  return Math.max(FOV_MIN, Math.min(FOV_MAX, v));
}
let fovZoom=0;
// near 0.24: depth precision is set by the near plane, and the player can
// never be closer than the collision radius to anything anyway
const camera=new T.PerspectiveCamera(baseFov(innerWidth/innerHeight), innerWidth/innerHeight, 0.24, 4200);
const ortho=new T.OrthographicCamera(-60,60,45,-45,0.1,700);
let view="fp", fov=camera.fov;
function applyFov(){
  fov=Math.max(30, Math.min(72, baseFov(camera.aspect)+fovZoom));
  camera.fov=fov; camera.updateProjectionMatrix();
}

/* --- Layer 1 · base fill: a humid sky and green bounce ------------------ */
const hemi=new T.HemisphereLight(0xdfe8f0, 0x3f4a2c, 0.72); scene.add(hemi);
const amb =new T.AmbientLight(0xf2f2ea, 0.12); scene.add(amb);

/* --- the flashlight: one spot moved onto the camera every frame ----------
   Never hidden, only turned down to nothing: a light coming or going changes every lit shader in the world (see
   THE SHADOW STAYS ON, below), and the torch is switched on and off all the time. */
const torch=new T.SpotLight(0xfff0d0, 0.0, 34, 0.40, 0.55, 1.35);
torch.castShadow=false;
const torchTarget=new T.Object3D();
scene.add(torch); scene.add(torchTarget);
torch.target=torchTarget;
const torchSpill=new T.PointLight(0xffe9c0, 0.0, 6.0, 1.7);
scene.add(torchSpill);
let torchOn=false, torchLvl=0;
const _torchDir=new T.Vector3();

/* --- Layer 2 · the one shadow-casting key (sun, becomes moon at night) --
   The frustum follows the player in whole texels, and the light stands
   KEY_D out along the sun from a target at the player, so the depth map
   spans ±100 m and the bias can be tiny. 108 m across rather than the
   motel's 92: a treeline thirty metres off has to throw its shade onto the
   lawn you are standing on, and 3072 texels still make it 3.5 cm each. */
const key=new T.DirectionalLight(0xfff3df, 1.10);
key.position.set(70,110,50); key.castShadow=GFX.shadows>0;
const ksc=key.shadow.camera;
const KEY_D=120;
let SHADOW_SNAP=0.07, NEAR_SNAP=0.02, SHADOW_EVERY=1, _keyFresh=true;
// the near cascade's light: the same sun, no light of its own, just its shadow map (03's lights_fragment_begin)
const keyNear=new T.DirectionalLight(0xffffff, 0); keyNear.castShadow=GFX.shadows>0;
const nsc=keyNear.shadow.camera; nsc.near=KEY_D-110; nsc.far=KEY_D+110;
// the map's size and the square it covers, from the settings; the frustum
// still follows the player in whole texels, so the step is recomputed too
function setShadowLevel(lv){
  const L=SHADOW_LEVELS[lv]||SHADOW_LEVELS[3];
  key.shadow.mapSize.set(L.map, L.map); key.shadow.radius=L.radius||1;
  const N=L.near; keyNear.shadow.mapSize.set(N.map, N.map); keyNear.shadow.radius=L.radius||1;
  if(keyNear.shadow.map){ keyNear.shadow.map.dispose(); keyNear.shadow.map=null; }
  nsc.left=-N.half; nsc.right=N.half; nsc.top=N.half; nsc.bottom=-N.half; nsc.updateProjectionMatrix();
  NEAR_SNAP=N.half*2/N.map*2;
  if(key.shadow.map){ key.shadow.map.dispose(); key.shadow.map=null; }
  ksc.left=-L.half; ksc.right=L.half; ksc.top=L.half; ksc.bottom=-L.half;
  ksc.updateProjectionMatrix();
  SHADOW_SNAP=(ksc.right-ksc.left)/L.map*2;
  SHADOW_EVERY=L.every||1; _keyFresh=true;                  // (and the next frame draws the wide map, whatever its turn)
}
ksc.near=KEY_D-110; ksc.far=KEY_D+110;
setShadowLevel(GFX.shadows);
/* AND THEN TELL IT. An OrthographicCamera builds its projection once; change
   its bounds without this and the world is shadowed through the stock 10 m
   box (setShadowLevel does). */
key.shadow.bias=-0.00005; key.shadow.normalBias=0.014;
keyNear.shadow.bias=-0.00003; keyNear.shadow.normalBias=0.005;
scene.add(key); scene.add(key.target); scene.add(keyNear); scene.add(keyNear.target);     // (in this order: the key is light 0, keyNear 1)
/* THE SHADOW STAYS ON. A light that starts or stops casting changes every lit shader in the world, and three builds
   them all again at once: a freeze of a second or more on a slow card, at dusk, at dawn and whenever the cloud
   closed in. So the key casts for as long as shadows are on in the menu, and when its shade should go (the sun
   down, a heavy overcast) the shadow camera's far plane is drawn in to a millimetre past its near: every fragment
   is then outside it and lit, and the map is not drawn again until the shade comes back. One last draw first, so
   the matrix the shaders read is the thin one. The loop asks each frame through keyShadeWant (16b clears it in
   cloud); keyShadow() acts only on a change. */
let keyShadeWant=true, _keyShade=true;
function keyShadow(on){
  if(on===_keyShade) return;
  _keyShade=on;
  ksc.far=on ? KEY_D+110 : ksc.near+0.001;
  ksc.updateProjectionMatrix(); nsc.far=on ? KEY_D+110 : nsc.near+0.001; nsc.updateProjectionMatrix();
  renderer.shadowMap.autoUpdate=on;
  renderer.shadowMap.needsUpdate=true;
  key.shadow.needsUpdate=true;                               // (the wide map with it, though it may not be its turn)
}
