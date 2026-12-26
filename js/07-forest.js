"use strict";
/* REST AREA · 07-forest.js
   the Pennsylvania woods: species, the foliage atlas, instanced chunks with
   two levels of detail, the canopy seen from the road, wind, the seasons
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   7 · THE WOODS
   Northern hardwoods, mostly: sugar and red maple, black cherry, red oak,
   beech, with eastern hemlock in the damp hollows and white pine in clumps.
   Second growth, so the trunks are straight and close and the crowns are
   all up top; at the edge of a clearing the light comes in from the side
   and everything fills in down to the ground.

   How it is drawn:
   * Every tree is one of a handful of VARIANTS — trunk, limbs and a crown —
     built once and instanced thousands of times.
   * A CROWN IS PUFFS, NOT PLANES. It used to be a hundred flat cards of
     leaf set at every angle, and looked it: planes, each with a dark rim
     where its picture's edge was filtered against black. Now each clump of
     leaves is a PUFF: a soft round mass of leaf that turns to face you
     wherever you stand (so it is never seen edge on, and never reads as a
     board), shaded as a ball (its normal leans out from its own middle as
     well as from the crown's), a little darker underneath than on top. A
     tree is sixty or seventy of them on its limbs. The leaf pictures are
     pale and even, with no outlines, and their colour is carried out past
     their edges into the clear part of the picture, so filtering an edge
     blends leaf with leaf and never with black. Conifers are the same
     thing in needles, laid up in a cone.
   * ONE MODEL, AT EVERY DISTANCE. There is no near tree and far tree to
     swap between, so nothing ever pops. Every card in a crown has a rank,
     and the vertex shader works out for each tree, from how far off it is,
     how much of its crown to keep: all of it close to, a quarter at a
     hundred and thirty metres, a tenth at four hundred. A card whose turn
     has come shrinks away to nothing over a dozen metres of your walking
     while the ones left grow to fill in for it, and the ranks are dealt
     clump by clump so every part of the crown keeps some. Limbs thin to
     nothing the same way. Far off, the leaf texture's own holes close up
     (the cut-off falls with distance), so a far crown is soft round masses
     in the same colour and the same light as the near one, because it is
     the near one. (A "card" below is a puff.) The understory does not appear either: a fern, a shrub,
     a sapling each grows out of the ground over the last third of its own
     distance.
   * The cards are in the index list in rank order, so a tree further off
     is drawn with a shorter list (six lengths, LEVELS): what the shader
     has already shrunk to nothing is not sent at all.
   * The instances are bucketed by 48 m CHUNKS, each with its own bounding
     sphere (r128 culls an InstancedMesh by its geometry's sphere and knows
     nothing of where the instances are). Chunks go two by two, four by
     four and eight by eight into bigger groups (TIERS), each with the same
     trees in meshes of its own: further off, a group is drawn in place of
     its chunks, a quarter, a sixteenth or a sixty-fourth of the draws. It
     is the same model under the same shader, so which is drawing can not
     be seen. Only a chunk's own meshes cast shadows; by the time a bigger
     group takes over the sun's map does not reach.
   * Past the walkable zone the woods are a CANOPY: one lumpy surface laid
     over the hills at crown height, which is all a forest ever is from a
     car at seventy or a drone at two hundred feet.
   * One material for every tree: bark and leaves share an atlas. A
     card's normal is pointed out from the middle of its crown rather than
     off its own face, so a crown shades as one soft volume. Leaves sway.
   * A tree's leaves take their colour from the instance and its bark does
     not, which is what lets the same woods turn in October.
   ---------------------------------------------------------------------- */
const WIND_U={uTime:{value:0}, uGust:{value:0.3}};
const FOREST=(function(){
  /* ---- the atlas -------------------------------------------------------
     1024 square. Leaves are drawn in near-neutral light tones and take their
     hue from the vertex and the instance; bark is drawn in its own colour.
       leaf     0,0     512²   a broadleaf spray: maple, cherry, oak
       conifer  512,0   512²   a hemlock frond, flat, needles both sides
       pine     0,512   512²   white pine: soft bundles of long needles
       bark     512,512 256×512 furrowed: oak, maple, cherry, hemlock
       smooth   768,512 256²   beech grey, smooth, with the odd eye
       fern     768,768 256²   one hay-scented fern frond                 */
  const ATL=1024, atlas=cvs(ATL,ATL), ax=atlas.getContext("2d");
  ax.clearRect(0,0,ATL,ATL);
  const REG={leaf:[0,0,512,512], conifer:[512,0,512,512], pine:[0,512,512,512],
             bark:[512,512,256,512], smooth:[768,512,256,256], fern:[768,768,256,256]};
  const R0=_trng(77777);
  function gauss(){ return Math.sqrt(-2*Math.log(R0()+1e-7))*Math.cos(6.2831853*R0()); }
  /* A puff of broadleaf: a round mass of small leaves, close-set and whole in the middle (a soft ground of leaf under
     them, so nobody sees through a puff's heart), loose and ragged at the rim where single leaves stand out against
     the sky. Pale and even: the green is the tree's own, laid over it, and the light and shade are worked out for the
     puff as a ball, not painted here. No twigs, no veins, no outlines. */
  (function drawLeaves(){
    const [ox,oy,S]=REG.leaf, c=S/2;
    const g=ax.createRadialGradient(ox+c, oy+c, 0, ox+c, oy+c, S*0.36);
    g.addColorStop(0, "rgba(160,172,146,1)"); g.addColorStop(0.62, "rgba(160,172,146,0.92)"); g.addColorStop(1, "rgba(160,172,146,0)");
    ax.fillStyle=g; ax.beginPath(); ax.arc(ox+c, oy+c, S*0.36, 0, 7); ax.fill();
    for(const [n, lum, spread] of [[230, 0.70, 0.150], [260, 0.80, 0.175], [220, 0.90, 0.190]]){
      for(let i=0;i<n;i++){
        let px=gauss()*S*spread, py=gauss()*S*spread;
        const d=Math.hypot(px,py); if(d>S*0.45){ px*=S*0.45/d; py*=S*0.45/d; }
        const L=S*(0.024+R0()*0.020), W=L*(0.58+R0()*0.22), a=R0()*6.283;
        const l=Math.min(1, lum+(R0()-0.5)*0.10), warm=(R0()-0.5)*0.04;
        ax.save(); ax.translate(ox+c+px, oy+c+py); ax.rotate(a);
        ax.fillStyle="rgb("+((l+warm)*232|0)+","+(l*242|0)+","+((l-warm)*212|0)+")";
        ax.beginPath(); ax.moveTo(0,-L); ax.quadraticCurveTo(W,-L*0.1,0,L);
        ax.quadraticCurveTo(-W,-L*0.1,0,-L); ax.fill();
        ax.restore();
      }
    }
  })();
  /* A puff of hemlock or spruce: sprays of short needles going out every way from the middle, whole at the heart and
     spiky at the rim. */
  (function drawConifer(){
    const [ox,oy,S]=REG.conifer, c=S/2;
    const g=ax.createRadialGradient(ox+c, oy+c, 0, ox+c, oy+c, S*0.33);
    g.addColorStop(0, "rgba(150,170,150,1)"); g.addColorStop(0.6, "rgba(150,170,150,0.9)"); g.addColorStop(1, "rgba(150,170,150,0)");
    ax.fillStyle=g; ax.beginPath(); ax.arc(ox+c, oy+c, S*0.33, 0, 7); ax.fill();
    ax.lineCap="round";
    for(let i=0;i<150;i++){
      const a=R0()*6.283, r0=S*(0.02+R0()*0.22), L=S*(0.10+R0()*0.13), l=0.74+R0()*0.24;
      const x0=ox+c+Math.cos(a)*r0, y0=oy+c+Math.sin(a)*r0, x1=ox+c+Math.cos(a)*Math.min(S*0.46, r0+L), y1=oy+c+Math.sin(a)*Math.min(S*0.46, r0+L)+L*0.10;
      // the shoot, and its needles either side, shorter toward the tip
      ax.strokeStyle="rgb("+(l*200|0)+","+(l*226|0)+","+(l*204|0)+")"; ax.lineWidth=5;
      ax.beginPath(); ax.moveTo(x0,y0); ax.lineTo(x1,y1); ax.stroke();
      const nx=-(y1-y0), ny=x1-x0, nl=Math.hypot(nx, ny)||1;
      ax.lineWidth=2.6;
      for(let k=0;k<7;k++){ const t=k/7, bx2=x0+(x1-x0)*t, by2=y0+(y1-y0)*t, w=S*0.030*(1-t*0.55), l2=Math.min(1, l+(R0()-0.5)*0.12);
        ax.strokeStyle="rgb("+(l2*204|0)+","+(l2*232|0)+","+(l2*208|0)+")";
        for(const sd of [-1,1]){ ax.beginPath(); ax.moveTo(bx2, by2); ax.lineTo(bx2+sd*nx/nl*w+(x1-x0)*0.06, by2+sd*ny/nl*w+(y1-y0)*0.06); ax.stroke(); } }
    }
  })();
  /* A tuft of white pine: bundles of long soft needles, fuller than a spray and loose at the ends. */
  (function drawPine(){
    const [ox,oy,S]=REG.pine, c=S/2;
    const g=ax.createRadialGradient(ox+c, oy+c, 0, ox+c, oy+c, S*0.26);
    g.addColorStop(0, "rgba(150,172,154,0.95)"); g.addColorStop(1, "rgba(150,172,154,0)");
    ax.fillStyle=g; ax.beginPath(); ax.arc(ox+c, oy+c, S*0.26, 0, 7); ax.fill();
    ax.lineCap="round";
    for(let b=0;b<11;b++){
      const bx2=ox+c+gauss()*S*0.09, by2=oy+c+gauss()*S*0.09;
      const dir=R0()*6.283;
      for(let n=0;n<70;n++){
        const a=dir+(R0()-0.5)*2.6, L=S*(0.13+R0()*0.15);
        const l=0.72+R0()*0.26;
        ax.strokeStyle="rgb("+(l*200|0)+","+(l*232|0)+","+(l*210|0)+")";
        ax.lineWidth=2.4;
        ax.beginPath(); ax.moveTo(bx2,by2);
        ax.quadraticCurveTo(bx2+Math.cos(a)*L*0.5, by2+Math.sin(a)*L*0.5+L*0.08,
                            bx2+Math.cos(a)*L, by2+Math.sin(a)*L+L*0.16); ax.stroke();
      }
    }
  })();
  (function drawBark(){
    const [ox,oy,W,H]=REG.bark;
    ax.fillStyle="#7c766c"; ax.fillRect(ox,oy,W,H);
    for(let i=0;i<16000;i++){
      const g=(70+R0()*80)|0;
      ax.fillStyle="rgba("+g+","+(g-4)+","+(g-10)+",0.35)";
      ax.fillRect(ox+R0()*W, oy+R0()*H, 1+R0()*2, 2+R0()*4);
    }
    // the furrows: dark, wandering, mostly vertical
    for(let i=0;i<26;i++){
      let px=ox+R0()*W, py=oy;
      ax.strokeStyle="rgba(34,30,26,"+(0.45+R0()*0.4).toFixed(2)+")"; ax.lineWidth=2+R0()*4;
      ax.beginPath(); ax.moveTo(px,py);
      while(py<oy+H){ py+=10+R0()*24; px+=(R0()-0.5)*12; ax.lineTo(clamp(px,ox,ox+W),py); }
      ax.stroke();
    }
    for(let i=0;i<40;i++){                    // lichen, grey-green and pale
      ax.fillStyle="rgba("+(R0()<0.6?"170,184,150":"210,214,190")+","+(0.18+R0()*0.22).toFixed(2)+")";
      ax.beginPath(); ax.ellipse(ox+R0()*W, oy+R0()*H, 3+R0()*10, 3+R0()*14, 0, 0, 7); ax.fill();
    }
  })();
  (function drawSmooth(){
    const [ox,oy,W,H]=REG.smooth;
    ax.fillStyle="#b4b2aa"; ax.fillRect(ox,oy,W,H);
    for(let i=0;i<3000;i++){
      ax.fillStyle="rgba("+(R0()<0.5?"255,255,250":"60,60,56")+",0.07)";
      ax.fillRect(ox+R0()*W, oy+R0()*H, 1+R0()*3, 1);
    }
    for(let i=0;i<10;i++){                    // the eyes a beech grows round old limbs
      const px=ox+R0()*W, py=oy+R0()*H;
      ax.strokeStyle="rgba(50,48,44,0.5)"; ax.lineWidth=2;
      ax.beginPath(); ax.ellipse(px,py,6+R0()*6,3+R0()*3,0,0,7); ax.stroke();
    }
    for(let i=0;i<30;i++){
      ax.fillStyle="rgba(150,170,130,"+(0.10+R0()*0.18).toFixed(2)+")";
      ax.beginPath(); ax.ellipse(ox+R0()*W, oy+R0()*H, 4+R0()*14, 4+R0()*10, 0, 0, 7); ax.fill();
    }
  })();
  (function drawFern(){
    const [ox,oy,S]=REG.fern;
    // a frond from the bottom-left corner to the top-right
    const steps=26;
    for(let k=0;k<steps;k++){
      const t=k/steps, px=ox+8+t*(S-24), py=oy+S-8-t*(S-24)-Math.sin(t*3.1)*12;
      const L=S*0.20*(1-t*0.8)*(t<0.08?t/0.08:1);
      for(const sd of [-1,1]){
        const l=0.55+R0()*0.35;
        ax.fillStyle="rgb("+(l*220|0)+","+(l*240|0)+","+(l*200|0)+")";
        ax.save(); ax.translate(px,py); ax.rotate(-0.785+sd*1.25);
        ax.beginPath(); ax.moveTo(0,0); ax.quadraticCurveTo(L*0.5,L*0.16,L,0);
        ax.quadraticCurveTo(L*0.5,-L*0.16,0,0); ax.fill(); ax.restore();
      }
    }
    ax.strokeStyle="rgba(90,110,60,1)"; ax.lineWidth=2;
    ax.beginPath(); ax.moveTo(ox+8,oy+S-8); ax.lineTo(ox+S-16,oy+16); ax.stroke();
  })();
  /* NO DARK RIM. A canvas keeps no colour where it is clear, so the card took its picture with black under every
     hole, and wherever the card filtered a leaf's edge (every edge, at every distance but the nearest) it blended leaf
     with black: a dark line round every leaf and a dark border round every plane of them. So the pixels are taken
     off the canvas and every clear or nearly clear one is given the colour of the leaf nearest to hand, its region's
     own average, with its clearness left as it was; and the texture is made from those pixels, not from the canvas.
     (Turned over row for row as it goes: a texture from pixels is not flipped as one from a canvas is.) */
  const ATLAS=(function(){
    const img=ax.getImageData(0, 0, ATL, ATL), d=img.data, out=new Uint8Array(ATL*ATL*4);
    for(const name of ["leaf", "conifer", "pine", "fern"]){ const [rx, ry, rw, rh0]=REG[name], rh=rh0||rw;
      let r=0, g=0, b=0, n=0;
      for(let y=ry;y<ry+rh;y+=2) for(let x=rx;x<rx+rw;x+=2){ const i=(y*ATL+x)*4; if(d[i+3]>220){ r+=d[i]; g+=d[i+1]; b+=d[i+2]; n++; } }
      n=Math.max(1, n); r=Math.round(r/n); g=Math.round(g/n); b=Math.round(b/n);
      for(let y=ry;y<ry+rh;y++) for(let x=rx;x<rx+rw;x++){ const i=(y*ATL+x)*4, a=d[i+3];
        if(a<60){ d[i]=r; d[i+1]=g; d[i+2]=b; }
        else if(a<200){ const k=(a-60)/140; d[i]=r+(d[i]-r)*k; d[i+1]=g+(d[i+1]-g)*k; d[i+2]=b+(d[i+2]-b)*k; } } }
    for(let y=0;y<ATL;y++) out.set(d.subarray(y*ATL*4, (y+1)*ATL*4), (ATL-1-y)*ATL*4);
    const t=new T.DataTexture(out, ATL, ATL, T.RGBAFormat, T.UnsignedByteType);
    t.generateMipmaps=true; t.minFilter=T.LinearMipmapLinearFilter; t.magFilter=T.LinearFilter; t.needsUpdate=true;
    return setSRGB(t);
  })();
  ATLAS.anisotropy=MAXANISO;
  // a region's UVs, inset two texels so mip filtering stays inside it
  function reg(name){
    const r=REG[name], w=r[2], h=r[3]||r[2], i=2;
    return {u0:(r[0]+i)/ATL, u1:(r[0]+w-i)/ATL, v0:1-(r[1]+h-i)/ATL, v1:1-(r[1]+i)/ATL};
  }
  const RG={leaf:reg("leaf"), conifer:reg("conifer"), pine:reg("pine"), bark:reg("bark"),
            smooth:reg("smooth"), fern:reg("fern")};

  /* ---- materials: wind, and colour that only reaches the leaves -------- */
  function patchColour(shader){
    shader.vertexShader="attribute float aLeaf;\n"+shader.vertexShader.replace("#include <color_vertex>",
      ["#if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )",
       "  vColor = vec3( 1.0 );",
       "#endif",
       "#ifdef USE_COLOR",
       "  vColor *= color;",
       "#endif",
       "#ifdef USE_INSTANCING_COLOR",
       "  vColor *= mix( vec3( 1.0 ), instanceColor, aLeaf );",
       "#endif"].join("\n"));
  }
  /* THE THINNING, and the wind. LOD_U is shared by the tree material and its shadow twin and set each frame by
     update(): uEye where you are looking from (the shadow pass has its own camera, the sun's, so cameraPosition
     will not do), uLod = (the distance a crown starts to thin at, the distance it is down to 28%, -, a scale on
     the understory's own distances). aLodC is each vertex's own centre to shrink toward (a card's middle, a limb's
     axis) and in w what it is: a card's rank 0..1, 2 a limb, 3 the whole trunk, -1 the plain four-sided trunk that
     stands in for it far off. aGone is how far off the whole plant has shrunk away to nothing (trees: never). */
  const LOD_U={uEye:{value:new T.Vector3()}, uLod:{value:new T.Vector4(32, 133, 0, 1)}};
  const LOD_KEEP="float lodKeep( float d ){ return 1.0 - 0.72*smoothstep( uLod.x, uLod.y, d ) - 0.11*smoothstep( uLod.y, uLod.y*1.6, d ) - 0.07*smoothstep( uLod.y*1.6, uLod.y*3.0, d ); }";
  /* NOTHING GROWS OR SHRINKS AS IT COMES AND GOES. A puff whose turn has come used to shrink away to nothing over a
     dozen metres while the rest grew to fill in, and a shrub or a sapling grew up out of the ground at the far end of
     its distance: walking toward the woods, crowns and undergrowth swelled up out of nothing, a bloom wherever you
     looked. Now nothing changes size as it comes or goes. A puff DISSOLVES: its leaves drop out a clump at a time,
     in a pattern fixed to the puff (vFade, and its own noise across vPuff), so it thins like a crown seen through
     haze and is gone with no size of its own left to shrink. An understory plant dissolves the same way at its
     distance, and the whole trunk and the plain one that stands in for it far off cross over through one screen
     pattern, each taking the pixels the other gives up (vFade 2+f: the plain trunk's side). Geometry with nothing
     left to show is folded to a point, so the shadow pass, which dissolves the same way, throws nothing for it.
     The puffs still left grow a little with distance, all of a tree's together and slowly (pow(keep, -0.34)), so a
     far crown keeps its mass. */
  const WIND_GLSL=["#include <begin_vertex>",
    "#ifdef USE_INSTANCING",
    "  vec3 ip = vec3( instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2] );",
    "  float isc = length( vec3( instanceMatrix[0][0], instanceMatrix[0][1], instanceMatrix[0][2] ) );",
    "#else",
    "  vec3 ip = vec3( 0.0 ); float isc = 1.0;",
    "#endif",
    "  float puffS = 1.0; vFade = 1.0;",
    "  { float ld = distance( ip, uEye ), keep = lodKeep( ld ), code = aLodC.w, sc = 1.0;",
    "    float tf = smoothstep( 0.69, 0.75, keep );",
    "    if( code < -0.5 ){ vFade = 2.0 + tf; sc = step( tf, 0.999 ); }",
    "    else if( code > 2.5 ){ vFade = tf; sc = step( 0.001, tf ); }",
    "    else if( code > 1.5 ) sc = smoothstep( 0.70, 0.90, keep );",
    "    else { vFade = smoothstep( 0.0, min( 0.12, 0.6*keep ), keep*1.08 - code ); sc = step( 0.001, vFade ) * pow( keep, -0.34 ); }",
    // (a puff's corners are all at its middle here and are put out to its edge once it is in view space, below)
    "    if( aPuff.z > 0.0 ) puffS = sc; else transformed = aLodC.xyz + ( transformed - aLodC.xyz ) * sc;",
    "    float gf = 1.0 - smoothstep( aGone*0.66, aGone, ld*uLod.w ), gs = step( 0.001, gf );",
    "    vFade = vFade < 1.5 ? vFade * gf : vFade; transformed *= gs; puffS *= gs * isc; }",
    // (vPuff.z: 1 a puff, 0.3 a limb, 0 a trunk. Every test for a puff is > 0.5 and the limbs' is 0.15 to 0.4, so no
    //  interpolation between the two can be taken for the other)
    "  vPuff = vec3( aPuff.xy, aPuff.z > 0.0 ? 1.0 : ( aLodC.w > 1.5 && aLodC.w < 2.5 ? 0.3 : 0.0 ) );",
    "  float ph = ip.x*0.071 + ip.z*0.093;",
    "  float sw = aSway * ( 0.55 + uGust ) * ( sin( uTime*1.15 + ph ) * 0.6 + sin( uTime*2.9 + ph*2.3 + position.y*0.4 ) * 0.28 );",
    "  transformed.x += sw * 0.16;",
    "  transformed.z += sw * 0.10;",
    "  transformed.y += sw * 0.03;"].join("\n");
  /* A PUFF FACES YOU. Its four corners are put out from its middle once the middle is in view space: across your
     line of sight to it and up, so it is square on to where you stand whichever way you look (it does not swing as
     you turn your head, only, slowly, as you walk round it). In the sun's shadow pass (PUFF_DEPTH) it is square on
     to the sun instead, and throws a whole puff's shade. */
  const PUFF_GLSL=["vec4 mvPosition = vec4( transformed, 1.0 );",
    "#ifdef USE_INSTANCING",
    "  mvPosition = instanceMatrix * mvPosition;",
    "#endif",
    "mvPosition = modelViewMatrix * mvPosition;",
    "if( aPuff.z > 0.0 ){ float hs = aPuff.z * puffS;",
    "#ifdef PUFF_DEPTH",
    "  mvPosition.xy += aPuff.xy * hs;",
    "#else",
    "  vec3 toEye = normalize( -mvPosition.xyz ), upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );",
    "  vec3 rt = cross( upV, toEye ); float rl = length( rt ); rt = rl > 0.06 ? rt / rl : vec3( 1.0, 0.0, 0.0 );",
    "  mvPosition.xyz += ( rt * aPuff.x + cross( toEye, rt ) * aPuff.y ) * hs;",
    "#endif",
    "}",
    "gl_Position = projectionMatrix * mvPosition;"].join("\n");
  /* EACH CHUNK'S TREES ARE ONE PLAIN MESH OVER AN InstancedBufferGeometry, not an InstancedMesh: r128 sets every
     vertex attribute of an InstancedMesh up again at every draw (its binding states take `isInstancedMesh` as always
     out of date), fourteen of them for a tree, at four or five hundred draws a frame. A plain mesh keeps its vertex
     array as it was. Its instances are four columns of the matrix (iM0..iM3) and the leaves' colour (iCol), which
     the shader puts back as the instanceMatrix and instanceColor three's own chunks read. */
  const INST_GLSL="#define USE_INSTANCING\n#define USE_INSTANCING_COLOR\nattribute vec4 iM0;\nattribute vec4 iM1;\nattribute vec4 iM2;\nattribute vec4 iM3;\nattribute vec3 iCol;\nmat4 instanceMatrix;\nvec3 instanceColor;\n";
  // (the dissolve: a puff's pattern is its own, a smooth noise a dozen blots across it, so its holes open round and in
  //  clumps the way leaves thin, never as squares; anything else takes the screen's pattern, so the two trunks cross
  //  over pixel for pixel)
  const FADE_GLSL=["float fadeH( vec2 p ){ return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }",
    "float fadeN( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f*f*( 3.0 - 2.0*f );",
    "  return mix( mix( fadeH( i ), fadeH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( fadeH( i + vec2( 0.0, 1.0 ) ), fadeH( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }",
    "bool fadeOut(){ if( vFade > 0.999 && vFade < 1.5 ) return false;",
    "  float h = vPuff.z > 0.5 ? fadeN( vPuff.xy * 6.0 + vec2( 17.0 ) ) : fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );",
    "  return vFade > 1.5 ? h < vFade - 2.0 : h >= vFade; }"].join("\n");
  function patchWind(shader){
    shader.uniforms.uTime=WIND_U.uTime; shader.uniforms.uGust=WIND_U.uGust;
    shader.uniforms.uEye=LOD_U.uEye; shader.uniforms.uLod=LOD_U.uLod;
    if(shader.vertexShader.indexOf("#include <project_vertex>")<0) console.warn("trees: project_vertex chunk not found");
    if(shader.vertexShader.indexOf("void main() {")<0) console.warn("trees: vertex main not found");
    shader.vertexShader=INST_GLSL+"attribute float aSway;\nattribute vec4 aLodC;\nattribute float aGone;\nattribute vec3 aPuff;\nvarying vec3 vPuff;\nvarying float vFade;\nuniform float uTime;\nuniform float uGust;\nuniform vec3 uEye;\nuniform vec4 uLod;\n"+LOD_KEEP+"\n"+
      shader.vertexShader.replace("void main() {", "void main() {\n  instanceMatrix = mat4( iM0, iM1, iM2, iM3 ); instanceColor = iCol;")
        .replace("#include <begin_vertex>", WIND_GLSL).replace("#include <project_vertex>", PUFF_GLSL);
  }
  // the crown shades as one volume: keep the radial normal on both faces
  const NOFLIP=T.ShaderChunk.normal_fragment_begin.replace("normal = normal * faceDirection;", "");
  const NEAR_MAT=new T.MeshStandardMaterial({map:ATLAS, alphaTest:0.42, side:T.DoubleSide,
    vertexColors:true, roughness:0.82, metalness:0});
  /* Far off the leaf's own holes close up: the cut-off falls with distance, so a crown a hundred metres away is soft
     round masses and not a sparkle of single leaves coming and going from one frame to the next. */
  NEAR_MAT.onBeforeCompile=(sh)=>{ patchColour(sh); patchWind(sh); sh.uniforms.uFx=FX_U; sh.uniforms.uA2C=CROWN_A2C;
    if(sh.fragmentShader.indexOf("#include <alphatest_fragment>")<0) console.warn("trees: alpha test chunk not found");
    // (a puff is lit as a ball: its normal leans out from its own middle too, toward you in the middle and away at its
    //  rim; and it is a little darker underneath than on top, the shade a mass of leaves keeps under itself)
    sh.fragmentShader="uniform vec4 uLod;\nuniform float uFx;\nuniform float uA2C;\nvarying vec3 vPuff;\nvarying float vFade;\n"+FADE_GLSL+"\n"+sh.fragmentShader.replace("#include <normal_fragment_begin>",
        /* (on FINE the lean eases off close to, to about half within ten metres: a puff a few metres away is a big
           disc, and leaned as hard as a far one its rim went dark in a ring round every one. Round 67, phase 4) */
        NOFLIP+"\n  if( vPuff.z > 0.5 ){ float lk = uFx > 1.5 ? mix( 0.35, 0.62, smoothstep( 6.0, 14.0, length( vViewPosition ) ) ) : 0.62;\n    normal = normalize( normal * 0.72 + vec3( vPuff.xy * lk, 0.36 ) ); }")
      .replace("#include <color_fragment>", "#include <color_fragment>\n  if( vPuff.z > 0.5 ) diffuseColor.rgb *= 0.80 + 0.20 * smoothstep( -0.9, 0.6, vPuff.y );")
      /* (and a puff takes only a part of the shade the sun's map says falls on it. Looked up whole, nearly every puff
         of a crown is in the shadow of the puffs sunward of it, and a tree within the map's reach went dark all over
         while the same tree past it, where there is no map, stood in full sun: near trees dull, far trees bright. The
         crown's shade is in its puffs' own tones and the way they are lit; the map adds a third, enough for a tree
         under a building's shadow to sit in it. A trunk takes all of it, a limb half.) */
      .replace("#include <lights_fragment_begin>", T.ShaderChunk.lights_fragment_begin.split("directLight.color *= shK;").join("directLight.color *= mix( shK, 1.0, min( 0.66, 1.65 * vPuff.z ) );")
        /* (and leaves let the light through. The side of a puff turned from the sun, and the whole underside of a crown
           seen from the lawn beneath it, is not black: it is lit from behind, yellower, the green of a leaf held up
           to the light: most of all when you look up through it toward the sun, a little from any side.) */
        /* (a limb is a thin round of bark under the crown: seen from below, nearly all of it is turned from the sun and
           in the shade of the puffs over it, and it came out black, spokes drawn in ink across every crown. Leaves
           round it throw light back onto it, so a limb takes a soft fill from all round, more on its sunward side,
           and only half the map's shade: bark in the shade of a tree, not a line of ink. Round 67, phase 4.) */
        +"\n#if NUM_DIR_LIGHTS > 0\n  if( vPuff.z > 0.15 && vPuff.z < 0.4 ) reflectedLight.directDiffuse += 0.42 * ( 0.45 + 0.55 * max( 0.0, dot( geometry.normal, directionalLights[ 0 ].direction ) ) ) * directionalLights[ 0 ].color * material.diffuseColor;\n#endif\n"
        +"\n#if NUM_DIR_LIGHTS > 0\n  if( vPuff.z > 0.5 ) reflectedLight.directDiffuse += 0.95 * ( 0.22 + 0.78 * max( 0.0, -dot( geometry.viewDir, directionalLights[ 0 ].direction ) ) ) * max( 0.0, -dot( geometry.normal, directionalLights[ 0 ].direction ) ) * directionalLights[ 0 ].color * material.diffuseColor * vec3( 1.10, 1.14, 0.60 );\n#endif\n")
      /* (on FINE with antialiasing on, 03's CROWN_A2C, the cut-off is not a hard discard: the leaf's alpha is sharpened by
         its own rate across the screen, a ramp one pixel wide at the cut-off, and the card's multisampling takes it as
         coverage, so a crown's edge is smooth where it was a dither of whole pixels in and out. Round 67, phase 4) */
      .replace("#include <alphatest_fragment>", "float cutA = ALPHATEST * mix( 1.0, 0.30, smoothstep( uLod.x*0.8, uLod.y, length( vViewPosition ) ) );\n"+
        "  if( uA2C > 0.5 ){ diffuseColor.a = clamp( ( diffuseColor.a - cutA ) / max( fwidth( diffuseColor.a ), 1e-4 ) + 0.5, 0.0, 1.0 ); if( diffuseColor.a < 0.004 ) discard; }\n"+
        "  else if ( diffuseColor.a < cutA ) discard;\n  if( fadeOut() ) discard;"); };
  NEAR_MAT.extensions={derivatives:true}; NEAR_MAT.alphaToCoverage=CROWN_A2C.value>0.5; CROWN_A2C.mats.push(NEAR_MAT);
  const DEPTH_MAT=new T.MeshDepthMaterial({map:ATLAS, alphaTest:0.42, depthPacking:T.RGBADepthPacking,
    side:T.DoubleSide});
  DEPTH_MAT.defines={PUFF_DEPTH:1};
  DEPTH_MAT.onBeforeCompile=(sh)=>{ patchWind(sh);
    if(sh.fragmentShader.indexOf("#include <alphatest_fragment>")<0) console.warn("trees: depth alpha test chunk not found");
    sh.fragmentShader="varying vec3 vPuff;\nvarying float vFade;\n"+FADE_GLSL+"\n"+sh.fragmentShader.replace("#include <alphatest_fragment>", "#include <alphatest_fragment>\n  if( fadeOut() ) discard;"); };

  /* ---- a tree, built by hand: limbs and cards ----------------------------
     Its index list is laid out for the thinning: the plain trunk, then the cards in the order of their ranks, with
     the limbs and the whole trunk let in where the rank passes LEVELS' last but one (they are only drawn close to).
     geo() notes how long the list is at each of LEVELS, and update() draws that much of it. */
  const LEVELS=[0.11, 0.19, 0.31, 0.45, 0.70, 1.2];
  class TG{
    constructor(){ this.P=[]; this.N=[]; this.U=[]; this.C=[]; this.S=[]; this.L=[]; this.K=[]; this.F=[];
      this.iFar=[]; this.iNear=[]; this.cards=[]; }
    v(p,n,u,v,c,s,l,k,code,fx,fy,fh){ this.P.push(p.x,p.y,p.z); this.N.push(n.x,n.y,n.z); this.U.push(u,v);
      this.C.push(c.r,c.g,c.b); this.S.push(s); this.L.push(l); this.K.push(k.x,k.y,k.z,code); this.F.push(fx||0, fy||0, fh||0); return this.P.length/3-1; }
    // a puff d across, its middle at c: four corners all at c (the shader puts them out, facing you), each knowing
    // which corner it is. Turned by its own angle and sometimes mirrored, so no two show the picture the same way up.
    // Its normal is out from `ctr`, the middle of the crown. rank: its turn to go, 0 (last) to 1 (first)
    puff(c, d, rg, col, sway, ctr, upB, rank){
      const base=this.P.length/3, n=new T.Vector3().subVectors(c, ctr), rk=Math.min(0.999, Math.max(0, rank===undefined ? hash2(c.x*5.3+c.y, c.z*4.1) : rank));
      if(n.lengthSq()<1e-6) n.set(0,1,0); n.y+=(upB===undefined?0.35:upB)*n.length(); n.normalize();
      const th=hash2(c.x*3.7+c.y, c.z*2.9)*6.283, cs=Math.cos(th), sn=Math.sin(th), fl=hash2(c.z*5.1, c.x*1.7+c.y)<0.5 ? -1 : 1;
      for(const q of [[-1,-1,rg.u0,rg.v0],[1,-1,rg.u1,rg.v0],[1,1,rg.u1,rg.v1],[-1,1,rg.u0,rg.v1]]){ const x=q[0]*fl, y=q[1];
        this.v(c, n, q[2], q[3], col, sway, 1, c, rk, x*cs-y*sn, x*sn+y*cs, d/2); }
      this.cards.push({r:rk, i:[base,base+1,base+2, base,base+2,base+3]});
    }
    // a tapered limb from a to b; the bark tile runs once along it. kind: "limb" (thins away with distance),
    // "trunk" (the whole trunk, close to) or "far" (the plain one that stands in for it)
    limb(a,b,r0,r1,seg,col,rg,s0,s1,kind){
      const d=new T.Vector3().subVectors(b,a), L=d.length(); if(L<1e-3) return;
      d.multiplyScalar(1/L);
      const u=Math.abs(d.y)<0.9 ? new T.Vector3(0,1,0).cross(d).normalize() : new T.Vector3(1,0,0).cross(d).normalize();
      const w=new T.Vector3().crossVectors(d,u);
      const base=this.P.length/3, vr=Math.min(1, L/6), code=kind==="far" ? -1 : kind==="trunk" ? 3 : 2, I=kind==="far" ? this.iFar : this.iNear;
      for(let k=0;k<=seg;k++){
        const a2=k/seg*Math.PI*2, cs=Math.cos(a2), sn=Math.sin(a2);
        const n=new T.Vector3().addScaledVector(u,cs).addScaledVector(w,sn);
        const uu=rg.u0+(rg.u1-rg.u0)*(k/seg);
        this.v(a.clone().addScaledVector(n,r0), n, uu, rg.v0, col, s0||0, 0, a, code);
        this.v(b.clone().addScaledVector(n,r1), n, uu, rg.v0+(rg.v1-rg.v0)*vr, col, s1||0, 0, b, code);
      }
      for(let k=0;k<seg;k++){
        const i0=base+k*2, i1=i0+1, i2=i0+2, i3=i0+3;
        I.push(i0,i2,i1, i1,i2,i3);
      }
    }
    // a card centred on c, spanning ±w/2 along ex and ±h/2 along ey; normals
    // pointed out from `ctr`, the middle of the crown it belongs to. rank: its turn to go, 0 (last) to 1 (first)
    card(c, ex, ey, w, h, rg, col, sway, ctr, upB, rank){
      const base=this.P.length/3, n=new T.Vector3(), rk=Math.min(0.999, Math.max(0, rank===undefined ? hash2(c.x*5.3+c.y, c.z*4.1) : rank));
      const cs=[[-1,-1,rg.u0,rg.v0],[1,-1,rg.u1,rg.v0],[1,1,rg.u1,rg.v1],[-1,1,rg.u0,rg.v1]];
      for(const q of cs){
        const p=c.clone().addScaledVector(ex,q[0]*w/2).addScaledVector(ey,q[1]*h/2);
        n.subVectors(p,ctr); n.y+= (upB===undefined?0.35:upB)*n.length(); n.normalize();
        this.v(p, n, q[2], q[3], col, sway*(0.7+0.3*hash2(p.x*3.1,p.z*2.7)), 1, c, rk);
      }
      this.cards.push({r:rk, i:[base,base+1,base+2, base,base+2,base+3]});
    }
    // gone: how far off (at the MEDIUM draw distance) the whole plant has shrunk away; none for a tree
    geo(gone){
      const g=new T.BufferGeometry(), nv=this.P.length/3, I=this.iFar.slice(), lv=[];
      this.cards.sort((a,b)=>a.r-b.r);
      let k=0;
      for(let L=0;L<LEVELS.length;L++){
        if(L===LEVELS.length-1) for(let i=0;i<this.iNear.length;i++) I.push(this.iNear[i]);
        while(k<this.cards.length && this.cards[k].r<LEVELS[L]){ const q=this.cards[k++].i; I.push(q[0],q[1],q[2],q[3],q[4],q[5]); }
        lv.push(I.length);
      }
      g.setAttribute("position", new T.Float32BufferAttribute(this.P,3));
      g.setAttribute("normal",   new T.Float32BufferAttribute(this.N,3));
      g.setAttribute("uv",       new T.Float32BufferAttribute(this.U,2));
      g.setAttribute("color",    new T.Float32BufferAttribute(this.C,3));
      g.setAttribute("aSway",    new T.Float32BufferAttribute(this.S,1));
      g.setAttribute("aLeaf",    new T.Float32BufferAttribute(this.L,1));
      g.setAttribute("aLodC",    new T.Float32BufferAttribute(this.K,4));
      g.setAttribute("aPuff",    new T.Float32BufferAttribute(this.F,3));
      g.setAttribute("aGone",    new T.Float32BufferAttribute(new Float32Array(nv).fill(gone||1e6),1));
      g.setIndex(I);
      g.computeBoundingSphere();
      g.userData.levels=lv; g.userData.gone=gone||1e6;
      return g;
    }
  }
  // a random unit vector, biased towards `out`
  function randDir(r, out, bias){
    const v=new T.Vector3(r()*2-1, r()*2-1, r()*2-1).normalize();
    if(out) v.addScaledVector(out, bias).normalize();
    return v;
  }
  const BARK=new T.Color(0x8a8378), BARK_D=new T.Color(0x6d675e), BARK_BEECH=new T.Color(0x8f8c85);
  function leafTone(r){ const k=0.86+r()*0.14; return new T.Color(k, k, k*(0.96+r()*0.06)); }

  /* --- broadleaf: maple, cherry, oak, beech ----------------------------
     H the nominal height, cb the crown base as a fraction of it, R the
     crown's radius; edge trees carry their crown much lower. */
  function broadleaf(seed, o){
    const r=_trng(seed), near=new TG();
    const H=o.H, cb=o.cb, R=o.R, bark=o.bark||BARK, brg=o.smooth?RG.smooth:RG.bark;
    const trunkTop=H*0.86, r0=o.r0||0.30;
    // a trunk that wanders a little, in three pieces, with a root flare
    const lean=new T.Vector3((r()-0.5)*0.05,1,(r()-0.5)*0.05).normalize();
    const pts=[new T.Vector3(0,0,0)];
    for(let k=1;k<=4;k++){
      const y=trunkTop*k/4;
      pts.push(new T.Vector3(lean.x*y+(r()-0.5)*0.25*k/4, y, lean.z*y+(r()-0.5)*0.25*k/4));
    }
    // (as many sides as its girth can show: seven to a trunk you could put your arms round, four to a sapling's stem)
    const big=r0>=0.2, sd0=big?7:4, sd1=big?5:4;
    near.limb(new T.Vector3(0,-0.2,0), new T.Vector3(0,0.5,0), r0*1.42, r0*0.99, sd0, bark, brg, 0, 0, "trunk");
    for(let k=0;k<4;k++){
      const ra=r0*(1-k/4*0.78), rb=r0*(1-(k+1)/4*0.78);
      near.limb(pts[k], pts[k+1], ra, rb, k<2?sd0:sd1, bark, brg, k/4*0.15, (k+1)/4*0.15, "trunk");
    }
    // and the plain trunk that stands in for it past sixty metres or so: four sides, two lengths
    near.limb(new T.Vector3(0,-0.2,0), pts[2], r0*1.15, r0*0.62, 4, bark, brg, 0, 0.07, "far");
    near.limb(pts[2], pts[4], r0*0.62, r0*0.24, 4, bark, brg, 0.07, 0.15, "far");
    // the crown: limbs out to clump centres, a clump of cards at each end
    const ctr=new T.Vector3(lean.x*H*0.7, H*(cb+(1-cb)*0.55), lean.z*H*0.7);
    const clumps=[];
    const nb=o.limbs||7;
    for(let i=0;i<nb;i++){
      const t=i/(nb-1), y=H*(cb+0.04+t*(0.86-cb-0.04));
      const yaw=i*2.39996+r()*0.6, el=0.45+r()*0.45+t*0.25;
      const L=R*(1.05-t*0.45)*(0.75+r()*0.35);
      const a=new T.Vector3(lean.x*y, y, lean.z*y);
      const dir=new T.Vector3(Math.cos(yaw)*Math.cos(el), Math.sin(el), Math.sin(yaw)*Math.cos(el));
      const b=a.clone().addScaledVector(dir, L);
      const mid=a.clone().addScaledVector(dir, L*0.55).add(new T.Vector3(0, L*0.08, 0));
      near.limb(a, mid, r0*0.42*(1-t*0.5), r0*0.25, big?4:3, bark, brg, 0.15, 0.35);
      near.limb(mid, b, r0*0.25, 0.04, 3, bark, brg, 0.35, 0.6);
      clumps.push({c:b, r:(o.clump||2.3)*(1.05-t*0.25)*(0.85+r()*0.3)});
      // a secondary clump part way along the bigger limbs
      if(t<0.6 && r()<0.7) clumps.push({c:mid.clone().add(new T.Vector3(0,0.6,0)), r:(o.clump||2.3)*0.8, minor:true});
    }
    clumps.push({c:pts[4].clone().add(new T.Vector3(0,0.4,0)), r:(o.clump||2.3)*1.0});
    // and fill the middle so you never see through the whole crown
    clumps.push({c:ctr.clone(), r:R*0.55, core:true});
    for(const cl of clumps){
      const n=Math.max(2, Math.round((o.cards||5)*(cl.r/2.3)));
      for(let k=0;k<n;k++){
        const off=randDir(r).multiplyScalar(cl.r*0.62*Math.cbrt(r()));
        const c=cl.c.clone().add(off);
        /* Its turn to go: the ranks are dealt out evenly within each clump, so however far the crown is thinned every
           clump keeps its share and the tree keeps its outline. The clumps part way along a limb go sooner, and the
           middle of the crown, which is what stops you seeing through it, later. */
        const rank=(k+r())/n*(cl.minor ? 1 : cl.core ? 0.7 : 0.86)+(cl.minor ? 0.14 : 0);
        /* And its own shade. A crown is dark inside and underneath and bright only on its skin: a puff deep in it, or
           low on it, is toned down, one out at the edge and up top left as it is. It is this, the same close to and
           far off, that makes a crown a rounded thing and not a flat green patch. */
        const out=clamp(c.distanceTo(ctr)/(R*1.05), 0, 1), up=clamp((c.y-H*cb)/(H*(1-cb)), 0, 1);
        const tone=leafTone(r).multiplyScalar((0.60+0.40*smoothstep(0.15, 0.95, out))*(0.80+0.20*up));
        near.puff(c, cl.r*(1.25+r()*0.45), RG.leaf, tone, 0.35+0.65*(c.y/H), ctr, undefined, rank);
      }
    }
    return {near:near.geo(o.gone), trunkR:r0*1.1};
  }
  /* --- eastern hemlock: a dark cone of drooping, flat sprays ------------ */
  function hemlock(seed, o){
    const r=_trng(seed), near=new TG();
    const H=o.H, base=o.cb*H, R=o.R, bark=BARK_D;
    near.limb(new T.Vector3(0,-0.2,0), new T.Vector3(0,H*0.55,0), o.r0*1.3, o.r0*0.7, 7, bark, RG.bark, 0, 0, "trunk");
    near.limb(new T.Vector3(0,H*0.55,0), new T.Vector3((r()-0.5)*0.3,H,(r()-0.5)*0.3), o.r0*0.7, 0.03, 5, bark, RG.bark, 0.1, 0.5, "trunk");
    near.limb(new T.Vector3(0,-0.2,0), new T.Vector3(0,H*0.96,0), o.r0*1.15, 0.05, 4, bark, RG.bark, 0, 0.4, "far");
    /* Laid up in tiers, each a ring of puffs a little way out from the trunk and drooping, wide at the bottom and
       coming in to a point; a puff on the trunk itself at every other tier so the middle is not hollow; and the leader
       at the top. The outline goes last when it is thinned, every other tier first. */
    const tiers=o.tiers||11, C0=new T.Vector3(0, base+(H-base)*0.4, 0);
    for(let i=0;i<tiers;i++){
      const t=i/(tiers-1), y=base+t*(H-base)*0.95;
      const rad=R*Math.pow(1-t,0.85)*(0.9+r()*0.25)+0.40;
      const per=Math.max(3, Math.round(6-t*3)), tr=i%2 ? 0.40 : 0;
      for(let k=0;k<per;k++){
        const yaw=k/per*6.283+i*0.9+r()*0.5, d=rad*(0.50+r()*0.12);
        near.puff(new T.Vector3(Math.cos(yaw)*d, y-rad*0.16, Math.sin(yaw)*d), rad*(1.20+r()*0.25), RG.conifer, leafTone(r).multiplyScalar(0.86+0.14*t), 0.2+0.6*t,
                  C0, 0.45, tr+((k*2+1)%per+r())/per*0.52);
      }
      if(i%2===0) near.puff(new T.Vector3((r()-0.5)*0.3, y+0.1, (r()-0.5)*0.3), rad*1.15, RG.conifer, leafTone(r).multiplyScalar(0.70), 0.2+0.5*t, new T.Vector3(0, y-2, 0), 0.9, 0.45+r()*0.45);
    }
    near.puff(new T.Vector3(0, H-0.5, 0), 1.3, RG.conifer, leafTone(r), 0.8, C0, 0.6, 0.02);
    return {near:near.geo(o.gone), trunkR:o.r0*1.2};
  }
  /* --- columnar arborvitae (round 67): a narrow dark column, clipped, round at the shoulders, a point at the top; tiers
     of small puffs close round the trunk. Planted by 14mn between the cabins, where it was a smooth lathe cone */
  function columnar(seed, o){
    const r=_trng(seed), near=new TG(), H=o.H, bark=BARK_D;
    near.limb(V3(0,-0.2,0), V3(0,H*0.5,0), o.r0*1.2, o.r0*0.7, 6, bark, RG.bark, 0, 0, "trunk");
    near.limb(V3(0,-0.2,0), V3(0,H*0.9,0), o.r0*1.1, 0.04, 4, bark, RG.bark, 0, 0.4, "far");
    const tiers=o.tiers||12, C0=V3(0, H*0.45, 0);
    for(let i=0;i<tiers;i++){
      const t=i/(tiers-1), y=0.3+t*(H-0.75);
      const rad=o.R*(0.62+0.38*Math.pow(Math.sin(Math.PI*Math.min(1, t*1.12+0.06)), 0.55))*(1-t*0.45)+0.1;
      const per=Math.max(4, Math.round(6-t*2)), tr=i%2 ? 0.30 : 0;
      for(let k=0;k<per;k++){
        const yaw=k/per*6.283+i*1.3+r()*0.5, d=rad*(0.34+r()*0.1);
        near.puff(V3(Math.cos(yaw)*d, y+(r()-0.5)*0.12, Math.sin(yaw)*d), rad*(1.25+r()*0.2), RG.conifer, leafTone(r).multiplyScalar(0.80+0.20*t), 0.12+0.35*t,
                  C0, 0.45, tr+((k*2+1)%per+r())/per*0.55);
      }
      near.puff(V3((r()-0.5)*0.1, y+0.1, (r()-0.5)*0.1), rad*0.95, RG.conifer, leafTone(r).multiplyScalar(0.68), 0.12, V3(0, y-2, 0), 0.9, 0.45+r()*0.45);
    }
    near.puff(V3(0, H-0.3, 0), 0.42, RG.conifer, leafTone(r), 0.5, C0, 0.6, 0.02);
    return {near:near.geo(o.gone), trunkR:o.r0*1.2};
  }
  /* --- white pine: tiers of horizontal limbs with tufts at the ends ----- */
  function pine(seed, o){
    const r=_trng(seed), near=new TG();
    const H=o.H, bark=BARK_D;
    near.limb(new T.Vector3(0,-0.2,0), new T.Vector3(0,H*0.6,0), o.r0*1.25, o.r0*0.7, 7, bark, RG.bark, 0, 0, "trunk");
    near.limb(new T.Vector3(0,H*0.6,0), new T.Vector3(0.3,H,0.1), o.r0*0.7, 0.05, 5, bark, RG.bark, 0.05, 0.4, "trunk");
    near.limb(new T.Vector3(0,-0.2,0), new T.Vector3(0.28,H*0.97,0.1), o.r0*1.1, 0.06, 4, bark, RG.bark, 0, 0.3, "far");
    const ctr=new T.Vector3(0,H*0.72,0);
    let y=H*o.cb;
    while(y<H*0.97){
      const t=(y-H*o.cb)/(H*(1-o.cb));
      const nb=3+((r()*3)|0);
      for(let k=0;k<nb;k++){
        const yaw=r()*6.283, L=o.R*(1-t*0.55)*(0.6+r()*0.6);
        const a=new T.Vector3(0,y,0), dir=new T.Vector3(Math.cos(yaw), 0.18+r()*0.18, Math.sin(yaw)).normalize();
        const b=a.clone().addScaledVector(dir, L);
        near.limb(a, b, 0.07, 0.02, 3, bark, RG.bark, 0.1, 0.5);
        // a tuft at the tip and one part way along (the one at the tip is the last to go)
        for(let q=0;q<2;q++){
          const c=a.clone().addScaledVector(dir, L*(0.58+q*0.40)).add(new T.Vector3(0,0.18,0));
          near.puff(c, 2.1+r()*1.1, RG.pine, leafTone(r), 0.3+0.6*t, ctr, 0.6, q===1 ? r()*0.45 : 0.35+r()*0.64);
        }
      }
      y+=1.4+r()*1.6;
    }
    return {near:near.geo(o.gone), trunkR:o.r0*1.15};
  }
  /* --- a shrub: dense, down to the ground -------------------------------- */
  function shrub(seed, o){
    const r=_trng(seed), near=new TG();
    const ctr=new T.Vector3(0,o.h*0.45,0);
    for(let k=0;k<5;k++){
      const yaw=r()*6.28, b=new T.Vector3(Math.cos(yaw)*o.w*0.3, o.h*0.8, Math.sin(yaw)*o.w*0.3);
      near.limb(new T.Vector3(0,0,0), b, 0.03, 0.012, 3, BARK_D, RG.bark, 0, 0.3);
    }
    const n=o.cards||7;
    for(let k=0;k<n;k++){
      const c=new T.Vector3((r()-0.5)*o.w*0.62, o.h*(0.30+r()*0.48), (r()-0.5)*o.w*0.62);
      near.puff(c, o.w*(0.62+r()*0.26), o.rg||RG.leaf, leafTone(r), 0.25, ctr, 0.4, (k+r())/n);
    }
    return {near:near.geo(o.gone), trunkR:0};
  }
  // a fern: a fan of fronds arching out of one crown
  function fern(seed, o){
    const r=_trng(seed), near=new TG();
    const ctr=new T.Vector3(0,0.1,0);
    for(let k=0;k<7;k++){
      const yaw=k/7*6.283+r()*0.4, out=new T.Vector3(Math.cos(yaw),0,Math.sin(yaw));
      const lift=0.55+r()*0.35;
      // the frond texture runs corner to corner: lay the card's diagonal outward
      const ex0=new T.Vector3(out.x*Math.cos(lift), Math.sin(lift), out.z*Math.cos(lift));
      const ey0=new T.Vector3(-out.z,0,out.x);
      const ex=ex0.clone().add(ey0).normalize(), ey=new T.Vector3().crossVectors(ex, new T.Vector3().crossVectors(ey0,ex0)).normalize();
      const s=0.62+r()*0.25;
      near.card(new T.Vector3(0,0.05,0).addScaledVector(ex0, s*0.62), ex, ey, s, s, RG.fern, leafTone(r), 0.4, ctr, 0.8, 0);
    }
    return {near:near.geo(o.gone), trunkR:0};
  }

  /* ---- the species and their variants ---------------------------------
     Each entry: builder, a seed or two, summer and autumn palettes. Colours
     are what the instance multiplies the near-white leaves by. Turned and
     scaled tree by tree, two shapes of a species are as many as anyone can
     tell apart, and every shape less is a draw less in every chunk.
     `gone` (the understory's): how far off, at the MEDIUM draw distance, the
     plant has shrunk away into the ground; it starts at two thirds of that. */
  /* (The greens are deep and a little grey, the colour of leaves in July seen across a lot, not of a lawn: the
     brightest of them, lit by a 1.3 sun, used to come out lime.) */
  const SPECIES={
    hard:  {build:(s)=>broadleaf(s,{H:22,cb:0.50,R:5.2,r0:0.30,limbs:7,cards:5}), seeds:[11,23],
            summer:["#40602e","#476732","#3c5a2a","#4d6c35"],
            autumn:["#c23a22","#d9661f","#e09a26","#e6bb30","#b8471f","#8c5a2a","#d77f1f"]},
    edge:  {build:(s)=>broadleaf(s,{H:18,cb:0.16,R:5.4,r0:0.27,limbs:9,cards:5,clump:2.4}), seeds:[41,53],
            summer:["#42632f","#496a34","#3e5d2c"],
            autumn:["#d0461f","#e0821f","#e6b52c","#c23324","#9a5a26"]},
    beech: {build:(s)=>broadleaf(s,{H:19,cb:0.36,R:5.0,r0:0.27,limbs:8,cards:5,smooth:true,bark:BARK_BEECH}), seeds:[61],
            summer:["#4f7039","#55773d"], autumn:["#c99a38","#b9862e","#d4ac40"]},
    hemlock:{build:(s)=>hemlock(s,{H:19,cb:0.10,R:3.8,r0:0.28,tiers:11}), seeds:[71],
            summer:["#34513a","#3a593e","#2f4a35"], autumn:["#34513a","#3a593e","#2f4a35"]},
    pine:  {build:(s)=>pine(s,{H:25,cb:0.42,R:4.4,r0:0.32}), seeds:[97],
            summer:["#40604a","#46664e"], autumn:["#40604a","#46664e"]},
    sapling:{build:(s)=>broadleaf(s,{H:7.5,cb:0.30,R:2.2,r0:0.07,limbs:5,cards:3,clump:1.3,gone:230}), seeds:[101], gone:230,
            summer:["#4c6c37","#53743b"], autumn:["#d8a52c","#c9522a","#9aa13c"]},
    lawn:  {build:(s)=>broadleaf(s,{H:15,cb:0.20,R:6.4,r0:0.34,limbs:10,cards:6,clump:2.7}), seeds:[131,149],
            summer:["#3f622d","#466831"], autumn:["#cf3b24","#e0731e","#e4b02e"]},
    spruce:{build:(s)=>hemlock(s,{H:13,cb:0.04,R:3.0,r0:0.22,tiers:10}), seeds:[163],
            summer:["#3e5852"], autumn:["#3e5852"]},
    arbor: {build:(s)=>columnar(s,{H:6,R:0.74,r0:0.08,tiers:18}), seeds:[211],
            summer:["#34513a","#304c36","#3a573c"], autumn:["#34513a","#304c36","#3a573c"]},
    shrub: {build:(s)=>shrub(s,{h:1.9,w:2.2,cards:8,gone:125}), seeds:[171], gone:125,
            summer:["#40602e","#4a6a33","#3b5729"], autumn:["#b8322a","#c9582a","#8e7a32"]},
    bush:  {build:(s)=>shrub(s,{h:1.0,w:1.3,cards:7,gone:125}), seeds:[191], gone:125,        // clipped boxwood, the beds
            summer:["#375129","#3f5a2d"], autumn:["#3e5a2e","#466432"]},
    fern:  {build:(s)=>fern(s,{gone:46}), seeds:[201], gone:46,
            summer:["#547339","#5c7a3d"], autumn:["#b99a46","#a8883e"]},
  };
  const VARIANTS=[];                 // {sp, near, trunkR, gone}
  const SPV={};
  for(const name in SPECIES){
    SPV[name]=[];
    for(const seed of SPECIES[name].seeds){
      const b=SPECIES[name].build(seed);
      const v={sp:name, near:b.near, trunkR:b.trunkR, gone:SPECIES[name].gone||1e6, idx:VARIANTS.length};
      VARIANTS.push(v); SPV[name].push(v);
    }
  }

  /* ---- planting --------------------------------------------------------- */
  const INST=[];                     // {v, x,y,z, s, ry, rx, rz, cs, ca}
  let autumn=false;
  /* TRAILS (round 51): a walking trail registered here (FOREST.trail(points, half-width)) keeps every plant set down
     after it off the path. How far depends on the plant: a hemlock or a maple whose crown comes down near the ground must
     stand its crown's reach clear, an oak or a pine with a tall bare trunk only its trunk's width and a step, a fern
     its fronds'. plant() turns such a one down and says so (false), and whoever planted it adds no trunk collider. */
  const TRAILS=[];
  function trail(P, hw){ const C=8, G=new Map();
    for(let i=1;i<P.length;i++){ const a=P[i-1], b=P[i];
      for(let gx=Math.floor(Math.min(a.x, b.x)/C); gx<=Math.floor(Math.max(a.x, b.x)/C); gx++) for(let gz=Math.floor(Math.min(a.z, b.z)/C); gz<=Math.floor(Math.max(a.z, b.z)/C); gz++){
        const k=gx+":"+gz; let L=G.get(k); if(!L) G.set(k, L=[]); L.push(i); } }
    TRAILS.push({P:P, hw:hw, G:G, C:C}); }
  // how far from a trail's edge a plant's trunk must stand
  function trailGap(sp, s){ switch(sp){
    case "hemlock": return 3.8*s*0.85+0.6;  case "edge": return 5.4*s*0.8+0.5;  case "lawn": return 6.4*s*0.8+0.5;
    case "sapling": return 2.2*s*0.8+0.4;   case "shrub": return 1.5*s+0.3;     case "fern": return 0.9;
    default: return 1.7; } }                                                   // (hard, beech, pine: crowns well over your head)
  function trailDist(x, z, r){ let best=1e9;
    for(const T of TRAILS){ const C=T.C, seen=new Set();
      for(let gx=Math.floor((x-r)/C); gx<=Math.floor((x+r)/C); gx++) for(let gz=Math.floor((z-r)/C); gz<=Math.floor((z+r)/C); gz++){ const L=T.G.get(gx+":"+gz); if(!L) continue;
        for(const i of L){ if(seen.has(i)) continue; seen.add(i); const a=T.P[i-1], b=T.P[i], ex=b.x-a.x, ez=b.z-a.z, L2=ex*ex+ez*ez;
          const t=L2>0 ? clamp(((x-a.x)*ex+(z-a.z)*ez)/L2, 0, 1) : 0; best=Math.min(best, Math.hypot(x-a.x-ex*t, z-a.z-ez*t)-T.hw); } } }
    return best; }
  function plant(sp, x, z, o){
    o=o||{};
    if(TRAILS.length){ const need=trailGap(sp, o.scale||1); if(trailDist(x, z, need+2)<need) return false; }
    const list=SPV[sp], h=hash2(x*1.37,z*0.91);
    const v=list[Math.floor(h*list.length)%list.length];
    const S=SPECIES[sp];
    const pick2=(arr,k)=>new T.Color(arr[Math.floor(hash2(x*k,z*k+3)*arr.length)%arr.length]);
    const cs=o.color ? new T.Color(o.color) : pick2(S.summer, 2.3);
    const ca=o.autumn ? new T.Color(o.autumn) : pick2(S.autumn, 4.1);
    // a little brightness of its own, so no two crowns are the same green
    const k=0.90+hash2(x*5.1,z*3.3)*0.18;
    cs.multiplyScalar(k); ca.multiplyScalar(k);
    const y=o.y===undefined ? Terrain.groundAt(x,z) : o.y;
    INST.push({v:v, sp:sp, x:x, y:y, z:z, s:o.scale||1, ry:o.ry===undefined?h*6.283:o.ry,
               rx:o.lean===false?0:(hash2(x,z*2)-0.5)*0.06, rz:o.lean===false?0:(hash2(x*2,z)-0.5)*0.06,
               cs:cs, ca:ca, solid:o.solid!==false, zone:inZone(x,z)});
    return true;
  }
  function inZone(x,z){ const Z=SITE.zone; return x>Z.x0 && x<Z.x1 && z>Z.z0 && z<Z.z1; }

  /* ---- the wild woods inside the zone ------------------------------------
     A jittered lattice, 6.4 m, thinned by the mask so the edge of the woods
     is ragged. Which species grows where is a matter of patches: hemlock
     in the damp, pine in clumps, beech scattered, maples and cherry and oak
     everywhere else. Within nine metres of a clearing the trees are edge
     trees, crowned to the ground on the side the light comes from.     */
  (function wild(){
    const Z=SITE.zone, SP=6.4;
    for(let gz=Z.z0+SP/2; gz<Z.z1; gz+=SP) for(let gx=Z.x0+SP/2; gx<Z.x1; gx+=SP){
      const x=gx+(hash2(gx,gz)-0.5)*SP*0.9, z=gz+(hash2(gz*1.3,gx*0.7)-0.5)*SP*0.9;
      // nothing on the path or in the camp; the thinning and the edge trees
      // belong to the site's own clearings, not to a footpath in the woods
      if(Terrain.clearDist(x,z)<0.5) continue;
      const cd=Terrain.siteDist(x,z);
      const m=smoothstep(0.5,6,cd);
      if(hash2(x*3.3,z*1.9)>m*0.96) continue;
      const hem=Terrain.fbm(x*0.010+40, z*0.010+12, 3), pin=Terrain.fbm(x*0.016+3, z*0.016+71, 3);
      const q=hash2(x*0.77,z*1.13);
      let sp;
      if(cd<9) sp = q<0.12 ? "hemlock" : "edge";
      else if(Terrain.pathDist(x,z)<3.2) sp = q<0.2 ? "beech" : "hard";   // high crowns over the path, not hemlock sprays across it
      else if(hem>0.60 && q<0.85) sp="hemlock";
      else if(pin>0.64 && q<0.75) sp="pine";
      else if(q<0.16) sp="beech";
      else if(q<0.22) sp="hemlock";
      else sp="hard";
      plant(sp, x, z, {scale:0.82+hash2(x*7,z*5)*0.36});
    }
    // understory: saplings everywhere, ferns where it is open and damp,
    // and a hedge of shrubs along every edge the sun reaches
    // (as many to the square metre however big the zone is)
    const NU=Math.round(16000*(Z.x1-Z.x0)*(Z.z1-Z.z0)/(416*576));
    for(let i=0;i<NU;i++){
      const x=Z.x0+hash2(i*1.7,3.1)*(Z.x1-Z.x0), z=Z.z0+hash2(i*2.3,7.7)*(Z.z1-Z.z0);
      const cd=Terrain.siteDist(x,z);
      if(cd<-0.5 || Terrain.pathDist(x,z)<0.4) continue;
      const q=hash2(x*1.9,z*2.1);
      if(cd<7){ if(q<0.80) plant(q<0.62?"shrub":"sapling", x, z, {scale:0.75+q*0.7, solid:false}); }
      else if(cd<70){
        if(q<0.16) plant("sapling", x, z, {scale:0.7+q*1.6, solid:false});
        else if(q<0.62 && Terrain.fbm(x*0.05,z*0.05,2)>0.42) plant("fern", x, z, {scale:0.8+q*0.8, solid:false});
      }else if(q<0.08) plant("sapling", x, z, {scale:0.7+q*2, solid:false});
    }
  })();
  /* ---- the floor: logs down, stumps, and the rocks the glacier left -----
     Baked, not instanced: there are only a couple of hundred and they never
     change. A log is a cylinder with its UVs pointed into the atlas's bark,
     lying half sunk, at whatever angle it fell. */
  bucketOf("logbark", ()=>new T.MeshStandardMaterial({map:ATLAS, roughness:0.95}));
  function barkCyl(r0,r1,L,seg){
    const g=new T.CylinderGeometry(r1,r0,L,seg||8,1,false), uv=g.attributes.uv, R=RG.bark;
    for(let i=0;i<uv.count;i++) uv.setXY(i, R.u0+(R.u1-R.u0)*uv.getX(i), R.v0+(R.v1-R.v0)*Math.min(1,uv.getY(i)*L/6));
    uv.needsUpdate=true; return g;
  }
  (function floor(){
    const Z=SITE.zone, NF=Math.round(2600*(Z.x1-Z.x0)*(Z.z1-Z.z0)/(416*576));
    for(let i=0;i<NF;i++){
      const x=Z.x0+hash2(i*3.7,1.3)*(Z.x1-Z.x0), z=Z.z0+hash2(i*5.1,9.7)*(Z.z1-Z.z0);
      const cd=Terrain.clearDist(x,z);
      if(cd<3) continue;
      const q=hash2(x*2.9,z*3.7), y=Terrain.groundAt(x,z);
      if(q<0.040){
        const L=3+q*120, r=0.16+hash2(x,z)*0.2, a=hash2(z,x)*6.28;
        // (round 67: laid from the ground at one end to the ground at the other, each end 3 cm lower than it lay on the
        //  level: an end stood up to 30 cm over falling ground. The log's axis runs (cos a, -sin a); a turn t more about its
        //  own z drops the end at -that way by sin t times its length)
        const ca=Math.cos(a)*L/2, sa=Math.sin(a)*L/2, gA=Terrain.groundAt(x+ca, z-sa), gB=Terrain.groundAt(x-ca, z+sa);
        const tl=Math.asin(clamp((gA-gB)/L, -0.5, 0.5)), yl=(gA+gB)/2+r*0.55-0.03;
        push("logbark", barkCyl(r*0.85, r, L, 8), x, yl, z, a, "#8a8070", 0, Math.PI/2+tl);
        if(r>0.24){ const hx=Math.abs(Math.cos(a))*L/2+r, hz=Math.abs(Math.sin(a))*L/2+r;
          if(L<5) addCol(x-hx, x+hx, z-hz, z+hz, y, y+r*1.1); }
      }else if(q<0.060){
        const r=0.22+hash2(x,z)*0.25, h=0.3+hash2(z,x)*0.6;
        push("logbark", barkCyl(r*1.15, r, h, 9), x, y+h/2-0.05, z, q*99, "#8c8272");
        push("logbark", new T.CircleGeometry(r*0.96,9), x, y+h-0.045, z, 0, "#b49a72", -Math.PI/2, 0);   // the rings, a hair over the cap
        addCol(x-r, x+r, z-r, z+r, y, y+h);
      }else if(q<0.095){
        const s=0.35+hash2(x*7,z)*1.3;
        push("rock", rockGeo(s, (i%40)+3), x, y+s*0.18, z, q*80, "#9a958a");
        if(s>0.6) addCol(x-s*0.75, x+s*0.75, z-s*0.75, z+s*0.75, y, y+s*0.55);
      }
    }
  })();
  /* ---- the treelines along the interstate, outside the zone -------------
     From the road a forest is its edge: two ragged rows of real trees
     against the canopy behind them, all the way to the haze. */
  (function roadEdges(){
    const Z=SITE.zone;
    for(let z=HWY.zN+20; z<1600; z+=5.2){
      if(z>Z.z0-2 && z<Z.z1+2) continue;
      for(const [ex, side] of [[HWY.nb+19,1],[HWY.nb-19,-1],[HWY.sb+19,1],[HWY.sb-19,-1]]){
        for(const row of [2.8, 7.6, 12.5]){
          const x=ex+side*(row+(hash2(z,ex+row)-0.5)*3.0), zz=z+(hash2(ex,z*1.3+row)-0.5)*4.0;
          const cd=Terrain.clearDist(x,zz);
          if(cd<0.6) continue;
          const q=hash2(x*0.9,zz*1.1);
          const sp= row<4 ? (q<0.15?"hemlock":"edge") : (q<0.18?"hemlock":q<0.26?"pine":"hard");
          plant(sp, x, zz, {scale:0.85+hash2(x*3,zz)*0.3});
          if(row<4 && q<0.5) plant("shrub", x-side*2.2, zz+1.3, {scale:0.8+q, solid:false});
        }
      }
    }
  })();
  /* ---- Edinboro's hedgerows -----------------------------------------------
     Between the fields (EDIN.fields), where the plough never went: a ragged
     line of hardwoods with gaps, a cedar or two, shrubs at their feet; and a
     big lone oak left standing in a hay field for the shade. The fields are
     out of the woods' zone, so their trunks are given colliders here. */
  (function hedgerows(){
    // (a tree that grew in the open is crowned low and wide: the hedgerows are edge trees, not the woods' tall bare
    //  poles with a tuft on top, and the oak in the hay field is the broad one a lawn has, grown old)
    const E=EDIN, tree=(sp, x, z, s)=>{ if(Terrain.clearDist(x,z)>-1 && sp!=="oak") return;
      plant(sp==="oak"?"lawn":sp, x, z, {scale:sp==="oak" ? s*1.25 : s});
      const y=Terrain.groundAt(x,z), r=0.22*s; addCol(x-r, x+r, z-r, z+r, y-0.5, y+6); };
    const row=(x0,z0,x1,z1,seed)=>{ const L=Math.hypot(x1-x0,z1-z0), n=Math.floor(L/6.5);
      for(let i=0;i<=n;i++){ const t=i/n, h=hash2(seed+i*1.7, seed*0.3);
        if(h<0.22) continue;                                     // a gap where a tree came down
        const x=lerp(x0,x1,t)+(hash2(i,seed)-0.5)*3, z=lerp(z0,z1,t)+(hash2(seed,i*2.1)-0.5)*3;
        tree(h<0.32 ? "hemlock" : "edge", x, z, 0.8+h*0.5);
        if(h>0.6) plant("shrub", x+2.0, z+1.1, {scale:0.9+h*0.5, solid:false}); } };
    // between neighbouring fields, the length of the shorter edge
    for(const a of E.fields) for(const b of E.fields){
      if(a===b || b.x0<a.x1 || b.x0-a.x1>16 || b.z0!==a.z0) continue;
      row((a.x1+b.x0)/2, a.z0+4, (a.x1+b.x0)/2, a.z1-4, a.x1);
    }
    // and along the back of each, where it meets the woods
    for(const f of E.fields){ const zb=f.z0<E.z ? f.z0-5 : f.z1+5; row(f.x0+4, zb, f.x1-4, zb, f.x0*0.7+zb); }
    tree("oak", E.fields[3].x0+96, E.fields[3].z0+170, 1.45);
    /* And round the whole of the farm country, where the fields stop and the woods begin. You can walk and drive to
       the plain's very edge, and all that stood past it was the canopy's shell, a smooth green bank with a dark wall
       under it. So the first forty metres of the woods are real trees: edge trees crowned to the ground along the
       front with shrubs at their feet, the woods' own tall hardwoods, hemlock and pine behind, thinning with depth
       (the shell, held low over the same ground by canopyY below, takes over behind them). Not where the interstate's
       own treelines stand, nor the two roads' out east and west (14m, 14z), nor the radio station's ring (14s2). */
    const EP=E.plain, SP=6.6, D=42;
    for(let gx=EP.x0-D; gx<EP.x1+D; gx+=SP) for(let gz=EP.z0-D; gz<EP.z1+D; gz+=SP){
      if(gx>EP.x0+1 && gx<EP.x1-1 && gz>EP.z0+1 && gz<EP.z1-1) continue;
      const x=gx+(hash2(gx, gz)-0.5)*SP*0.85, z=gz+(hash2(gz*1.3, gx*0.7)-0.5)*SP*0.85, d=Terrain.clearDist(x, z);
      if(d<0.8 || d>D) continue;
      if(Math.min(Math.abs(x-HWY.nb), Math.abs(x-HWY.sb))<38) continue;
      if(Math.abs(z-E.z)<36 && (x>EP.x1-6 || x<EP.x0+6)) continue;
      if(typeof RADIO!=="undefined" && x>-84 && x<198 && z<EP.z0+4) continue;
      const q=hash2(x*0.77, z*1.13);
      if(hash2(x*3.3, z*1.9)>1-0.45*smoothstep(8, D, d)) continue;
      const front=d<7;
      plant(front ? (q<0.16 ? "hemlock" : "edge") : (q<0.20 ? "hemlock" : q<0.29 ? "pine" : q<0.40 ? "beech" : "hard"), x, z, {scale:0.84+hash2(x*7, z*5)*0.36});
      if(front && q>0.45){ const sx=x+(hash2(z, x)-0.5)*3, sz=z+(hash2(x, z*2)-0.5)*3; if(Terrain.clearDist(sx, sz)>0.4) plant("shrub", sx, sz, {scale:0.85+q*0.6, solid:false}); }
    }
  })();

  /* ---- the canopy past the zone -----------------------------------------
     The crown height above the ground, wherever the woods are: about nineteen
     metres of second growth, lumped into individual crowns where the grid
     is fine enough to show them, dropped below the ground in a clearing so
     it simply is not there. */
  const _cell=(x,z)=>{                       // the tallest crown over (x,z)
    const S=8.5, cx=Math.floor(x/S), cz=Math.floor(z/S);
    let best=0;
    for(let j=-1;j<=1;j++) for(let i=-1;i<=1;i++){
      const ix=cx+i, iz=cz+j, h=hash2(ix*1.31,iz*2.17);
      const px=(ix+0.2+h*0.6)*S, pz=(iz+0.2+hash2(iz*0.7,ix*1.9)*0.6)*S;
      const rad=S*(0.55+h*0.35), d=Math.hypot(x-px,z-pz);
      if(d<rad) best=Math.max(best, (2.6+h*2.2)*Math.sqrt(1-(d/rad)*(d/rad)));
    }
    return best;
  };
  function canopyY(x,z,fine){
    const cd=Terrain.clearDist(x,z);
    let m=smoothstep(3, 11, cd);
    // either end of Lake Street by the shore (behind the dog park, and beside the brewery's garden and deck) the woods
    // are close to and real (14n plants them fifty-odd metres deep there): the shell climbs slowly under their crowns
    // instead of standing up as a green wall
    // (the west side runs on north to the water round the lake's corner, which leaves land there out to z −1350, and
    //  a strip of it twenty metres deep past the dog park's fence)
    if(typeof EAST!=="undefined"){ const T0=EAST.town;
      for(const [a0, a1, b0] of [[T0.x0-64, T0.x0+52, T0.z0-84], [T0.x1-2, T0.x1+64, T0.z0-20]]){      // (the west box takes in the
                                                                                                    //  strip past the dog park's fence)
        const ex=Math.max(0, x-a1, a0-x), ez=Math.max(0, z-(T0.z0+74), b0-z);
        const w=1-smoothstep(0, 16, Math.hypot(ex, ez)); if(w>0) m=m+(smoothstep(3, 44, cd)-m)*w; } }
    // and over the woods behind Lake Street's back yards (14v plants them, several rows deep, to the wall at their far side)
    if(typeof EAST!=="undefined" && EAST.woods){ const WD=EAST.woods, ex=Math.max(0, x-WD.x1, WD.x0-x), ez=Math.max(0, z-(WD.z1+6), (WD.z0-10)-z);
      const w=1-smoothstep(0, 16, Math.hypot(ex, ez)); if(w>0) m=m+(smoothstep(3, 52, cd)-m)*w; }
    // and round French Creek Pines and along the road to it, which 14z lines with real trees the same way
    if(typeof WEST!=="undefined"){ const P=WEST.park, ex=Math.max(0, x-(P.x1+40), (P.x0-40)-x), ez=Math.max(0, z-(P.z1+44), (P.z0-60)-z);
      const w=1-smoothstep(0, 16, Math.hypot(ex, ez)); if(w>0) m=m+(smoothstep(3, 44, cd)-m)*w; }
    // and along the road on west of the park to the ranch house and the end of the road, lined the same way (14z2)
    if(typeof WEST!=="undefined"){ const C=WEST.corr, R=WEST.ranch, ex=Math.max(0, x-(WEST.park.x0+4), (C.x0-30)-x), ez=Math.max(0, z-(R.z1+44), (C.z0-50)-z);
      const w=1-smoothstep(0, 16, Math.hypot(ex, ez)); if(w>0) m=m+(smoothstep(3, 44, cd)-m)*w; }
    // and round the weigh station's clearing, which 14w lines with real trees the same way
    if(typeof WEIGH!=="undefined"){ const P=WEIGH.pad, ex=Math.max(0, x-(P.x1+30), (P.x0-6)-x), ez=Math.max(0, z-(P.z1+120), (P.z0-150)-z);
      const w=1-smoothstep(0, 16, Math.hypot(ex, ez)); if(w>0) m=m+(smoothstep(3, 44, cd)-m)*w; }
    // and round the hotel's (exit 168), which 14w3 lines with real trees the same way
    if(typeof HOTEL!=="undefined"){ const P=HOTEL.pad, ex=Math.max(0, x-(HOTEL.sub.x1+26), (P.x0-6)-x), ez=Math.max(0, z-(P.z1+40), (P.z0-60)-z);
      const w=1-smoothstep(0, 16, Math.hypot(ex, ez)); if(w>0) m=m+(smoothstep(3, 44, cd)-m)*w; }
    // and over Lake Ridge, past Lake Street's old end (round 61): 14mm plants the ridge and the clearing's edges wall to wall
    if(typeof EAST!=="undefined" && EAST.tun){ const P=EAST.tun.box, ex=Math.max(0, x-(P.x1+8), (P.x0-8)-x), ez=Math.max(0, z-(P.z1+8), (P.z0-8)-z);
      const w=1-smoothstep(0, 16, Math.hypot(ex, ez)); if(w>0) m=m+(smoothstep(3, 52, cd)-m)*w; }
    // and round Edinboro's farm country, whose edge the hedgerows above line with real trees the same way (the far
    // 32 m shell too: west of the interchange the plain's edge is on it)
    if(typeof EDIN!=="undefined"){ const P=EDIN.plain, ex=Math.max(0, x-(P.x1+46), (P.x0-46)-x), ez=Math.max(0, z-(P.z1+46), (P.z0-46)-z);
      const w=1-smoothstep(0, 16, Math.hypot(ex, ez)); if(w>0) m=m+(smoothstep(3, 44, cd)-m)*w; }
    // and along Hollow Road and round Edinboro Beer's lot, which 14mb lines with real trees the same way
    if(typeof EAST!=="undefined" && EAST.beer){ const R=EAST.beer.road, L=EAST.beer.lot, ex=Math.max(0, x-(L.x1+30), (R.x0-30)-x), ez=Math.max(0, z-(R.z1+4), (R.z0-64)-z);
      const w=1-smoothstep(0, 16, Math.hypot(ex, ez)); if(w>0) m=m+(smoothstep(3, 44, cd)-m)*w; }
    // and round the pretzel works' clearing, which 14mc lines with real trees the same way
    // (and the trail's woods behind it, the clearing on the shore, and the office park up the road, 14md)
    if(typeof EAST!=="undefined" && EAST.pretz) for(const P of [EAST.pretz.site, EAST.pretz.woods, EAST.pretz.lake, EAST.office.site, EAST.dive.site, EAST.marina.site, EAST.marina.drive, EAST.books.site, EAST.apts.site, EAST.apts2.site, EAST.lane.ew, EAST.lane.ns].concat(EAST.north ? [EAST.north.run, EAST.north.bait.site, EAST.north.head.site, EAST.north.curry.road, EAST.north.curry.site, EAST.north.fun.road[0], EAST.north.fun.road[1], EAST.north.fun.site].concat(EAST.north.cove ? [EAST.north.cove.site, EAST.north.cove.lane.w, EAST.north.cove.lane.s] : []) : [])){
      const ex=Math.max(0, x-(P.x1+30), (P.x0-30)-x), ez=Math.max(0, z-(P.z1+30), (P.z0-30)-z);
      const w=1-smoothstep(0, 16, Math.hypot(ex, ez)); if(w>0) m=m+(smoothstep(3, 44, cd)-m)*w; }
    // and round the radio station and its tower, which 14s2 rings with real trees the same way
    if(typeof RADIO!=="undefined"){ const ex=Math.max(0, x-185, -70-x), ez=Math.max(0, z-(-1455), (-1625)-z);
      const w=1-smoothstep(0, 16, Math.hypot(ex, ez)); if(w>0) m=m+(smoothstep(3, 44, cd)-m)*w; }
    // and over Loon Point's woods (round 67, phase 12), which 14mp fills with real trees out to their walls
    if(typeof EAST!=="undefined" && EAST.point){ const P=EAST.point.woods, ex=Math.max(0, x-(P.x1+8), (P.x0-8)-x), ez=Math.max(0, z-(P.z1+8), (P.z0-8)-z);
      const w=1-smoothstep(0, 16, Math.hypot(ex, ez)); if(w>0) m=m+(smoothstep(3, 52, cd)-m)*w; }
    // in Hollow Ridge Trail's woods, which 14mj fills with real trees from wall to wall, the shell is down out of the way,
    // and it comes up only past their walls, behind several rows more
    if(typeof EAST!=="undefined" && EAST.lane){ const W=EAST.lane.woods, ex=Math.max(0, x-W.x1, W.x0-x), ez=Math.max(0, z-W.z1, W.z0-z);
      m=Math.min(m, smoothstep(14, 34, Math.hypot(ex, ez))); }
    const g=Terrain.heightAt(x,z);
    if(m<=0) return g-3;
    const base=15.5+Terrain.fbm(x*0.006+9, z*0.006+4, 3)*6;
    return g + m*(base+(fine?_cell(x,z):1.6)) - (1-m)*3;
  }
  const CAN={meshes:[], colS:[], colA:[]};
  (function canopy(){
    const Z=SITE.zone;
    const tex=(function(){
      const c=cvs(512,512), x=c.getContext("2d"), r=_trng(9001);
      x.fillStyle="#7e8a70"; x.fillRect(0,0,512,512);
      for(let i=0;i<1400;i++){
        const px=r()*512, py=r()*512, rad=10+r()*26;
        const g=x.createRadialGradient(px-rad*0.3,py-rad*0.3,rad*0.1,px,py,rad);
        const l=0.75+r()*0.25;
        g.addColorStop(0,"rgba("+(l*250|0)+","+(l*255|0)+","+(l*235|0)+",0.95)");
        g.addColorStop(0.7,"rgba("+(l*190|0)+","+(l*205|0)+","+(l*180|0)+",0.6)");
        g.addColorStop(1,"rgba(70,80,60,0)");
        x.fillStyle=g; x.beginPath(); x.arc(px,py,rad,0,7); x.fill();
      }
      return _tex(c);
    })();
    tex.anisotropy=MAXANISO;
    const mat2=new T.MeshStandardMaterial({vertexColors:true, map:tex, roughness:0.95, metalness:0});
    /* The shell's grid is 8 m, and 32 m far off, which is coarser than a crown: lit by the sun it is one smooth hill.
       So each pixel works out the crowns over it, in two sizes (whole trees about seven metres across, and the clumps
       of leaves on them): a dome to each, its normal leaning out from the crown's middle so the side to the sun is lit
       and the far side is in its own shade, and the gaps between crowns dark. Where a pixel is wider than a crown can
       be drawn it fades to the mean, so nothing shimmers at the horizon; and on a steep face (a clearing's edge) the
       crowns, which are laid out across the ground, leave off. */
    mat2.extensions={derivatives:true};
    mat2.onBeforeCompile=(sh)=>{
      sh.uniforms.uFx=FX_U;
      sh.vertexShader=sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vCanW;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCanW=(modelMatrix*vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader=sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vCanW;
uniform float uFx;
vec2 canH(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(0.1031, 0.1030, 0.0973)); q+=dot(q, q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
// the nearest crown's middle to p (in cells): xy from it to p, z how far, w how far to the next one
vec4 canCrown(vec2 p, out float id){
  // (weighted by a size for each crown: so they are not all one size, and they meet along curves, not straight seams)
  vec2 ip=floor(p), fp=fract(p); float f1=9.0, f2=9.0; vec2 d1=vec2(0.0); id=0.5;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i), float(j)), h=canH(ip+g), r=g+0.15+0.7*h-fp;
    float rad=0.72+0.56*fract(h.x*7.13+h.y*3.71), d=dot(r, r)/(rad*rad);
    if(d<f1){ f2=f1; f1=d; d1=r/rad; id=fract(h.x*13.7+h.y*5.3); } else if(d<f2) f2=d; }
  return vec4(-d1, sqrt(f1), sqrt(f2)); }`)
        .replace("#include <color_fragment>", `#include <color_fragment>
  vec3 canOff=vec3(0.0); float canK=0.0;
  // (with the surface detail off, 03's FX_U, the shell is its mean tone and its own smooth normal)
  if(uFx<0.5) diffuseColor.rgb*=0.82*0.95/0.85;
  else { vec2 wp=vCanW.xz; float fw=length(fwidth(wp)), idA, idB, idC;
    vec3 wn=normalize(cross(dFdx(vCanW), dFdy(vCanW))); wn*=sign(wn.y);
    float steep=smoothstep(0.45, 0.8, wn.y);
    float k1=(1.0-smoothstep(1.2, 3.4, fw))*steep, k2=(1.0-smoothstep(0.45, 1.3, fw))*steep;
    // (the ground the crowns stand on, bent a few metres this way and that, so they do not go in rows)
    vec2 ww=wp+vec2(sin(wp.y*0.11+1.7)+0.5*sin(wp.x*0.23+0.6), cos(wp.x*0.13+0.4)+0.5*cos(wp.y*0.19+2.3))*2.6;
    vec4 a=canCrown(ww/7.0+vec2(3.7, 1.9), idA), b=canCrown(ww/2.4+vec2(11.3, 5.1), idB);
    float ha=clamp(a.z/0.95, 0.0, 1.0), hb=clamp(b.z/0.95, 0.0, 1.0);
    // the gap between two crowns in their shade, soft; each dome falling off to its edge; each tree its own green
    // (the gap's width grows with the pixel's, so it never draws as a hard line)
    float aoA=mix(0.64, 1.0, smoothstep(0.0, 0.42+fw*0.09, a.w-a.z))*mix(0.70, 1.0, sqrt(1.0-ha*ha*ha));
    float aoB=mix(0.84, 1.0, sqrt(1.0-hb*hb));
    // and stands: the trees go in groups, older and taller, a gap where one came down; these hold on out to a
    // couple of kilometres, which is where the hills across the lake are
    float k3=(1.0-smoothstep(14.0, 46.0, fw))*steep;
    vec4 c=canCrown(ww/26.0+vec2(5.3, 8.9), idC); float hc=clamp(c.z/0.95, 0.0, 1.0);
    // (a stand is a soft swell of tone, no seam round it: from across the lake a seam would be a net over the hills)
    float aoC=mix(0.80, 1.0, sqrt(1.0-hc*hc));
    float ao=mix(0.82, aoA, k1)*mix(0.95, aoB, k2)*mix(0.91, aoC, k3);
    diffuseColor.rgb*=ao/(0.85*0.91);                           // (a little darker on the whole: the shade inside a wood)
    diffuseColor.rgb*=mix(vec3(1.0), mix(vec3(0.88, 0.92, 0.97), vec3(1.10, 1.07, 0.90), idA), 0.8*k1);
    diffuseColor.rgb*=mix(vec3(1.0), mix(vec3(0.92, 0.95, 0.98), vec3(1.06, 1.04, 0.94), idC), k3);
    // the normal leans out from the middle of each, more toward its edge: a round crown, not a cone
    canOff=vec3(a.x, 0.0, a.y)/max(a.z, 1e-3)*ha*ha*1.05*k1+vec3(b.x, 0.0, b.y)/max(b.z, 1e-3)*hb*0.40*k2
          +vec3(c.x, 0.0, c.y)/max(c.z, 1e-3)*hc*(1.0-hc)*1.4*k3;   // (level at a stand's edge: no crease between two)
    canK=k1; }`)
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
  normal=normalize(normal+mat3(viewMatrix)*canOff);`);
    };
    const sumA=[new T.Color(0x456c2e), new T.Color(0x3c6029), new T.Color(0x4f7633), new T.Color(0x33502c)];
    const autA=[new T.Color(0xc0472a), new T.Color(0xd9822a), new T.Color(0xd8b23a), new T.Color(0x8a5a2c), new T.Color(0x4a6a3a)];
    function shell(R, cell, holes, fine){
      const nx=Math.round((R.x1-R.x0)/cell), nz=Math.round((R.z1-R.z0)/cell);
      const N=(nx+1)*(nz+1), Y=new Float32Array(N), M=new Float32Array(N);
      for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++){
        const x=R.x0+i*cell, z=R.z0+j*cell, k=j*(nx+1)+i;
        Y[k]=canopyY(x,z,fine); M[k]=smoothstep(3,11,Terrain.clearDist(x,z));
      }
      const P=[], U=[], CS=[], CA=[], IDX=[], cs=new T.Color(), ca=new T.Color();
      for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++){
        const x=R.x0+i*cell, z=R.z0+j*cell, k=j*(nx+1)+i;
        P.push(x,Y[k],z); U.push(x/26, z/26);
        const pa=Terrain.fbm(x*0.008+1, z*0.008+8, 3), pb=hash2(Math.floor(x/9),Math.floor(z/9));
        cs.copy(sumA[Math.floor(pb*3)]).lerp(sumA[3], smoothstep(0.55,0.72,pa));
        ca.copy(autA[Math.floor(pb*4)]).lerp(autA[4], smoothstep(0.55,0.72,pa));
        // hollows between crowns are darker; far off, where there are no crowns to shade, it goes in
        // patches, darker and lighter stands (one even green is what reads flat and blown out from the lake)
        const lump=fine ? _cell(x,z)/4.8 : 0.10+0.80*Terrain.fbm(x*0.011+5.3, z*0.011+2.9, 3);
        // and where it comes down at the edge of a clearing, its face goes dark towards the foot: the
        // inside of a wood, not a lit green wall
        const shade=(fine ? 0.62+0.38*lump : 0.50+0.36*lump)*(0.34+0.66*M[k]);
        CS.push(cs.r*shade, cs.g*shade, cs.b*shade); CA.push(ca.r*shade, ca.g*shade, ca.b*shade);
      }
      const inHole=(cx0,cx1,cz0,cz1)=>{
        for(const h of holes) if(cx0>=h.x0 && cx1<=h.x1 && cz0>=h.z0 && cz1<=h.z1) return true;
        return false;
      };
      // (none in front of the Lake Ridge Tunnel's portals, round 63: there the shell's cell runs from under the cut up onto
      //  the ridge, and stood across the opening as a sheet of hill where you should see into the bore)
      const portal=(cx0,cx1,cz0,cz1)=>{ if(typeof EAST==="undefined" || !EAST.tun) return false; const U=EAST.tun, zc=(U.z0+U.z1)/2;
        if(cz1<zc-U.hw-4 || cz0>zc+U.hw+4) return false;
        return (cx1>U.p0-16 && cx0<U.p0+6) || (cx1>U.p1-6 && cx0<U.p1+16); };
      for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){
        const cx0=R.x0+i*cell, cz0=R.z0+j*cell;
        if(inHole(cx0,cx0+cell,cz0,cz0+cell)) continue;
        if(portal(cx0,cx0+cell,cz0,cz0+cell)) continue;
        const a=j*(nx+1)+i, b=a+1, d=a+nx+1, e=d+1;
        if(M[a]<0.02 && M[b]<0.02 && M[d]<0.02 && M[e]<0.02) continue;
        IDX.push(a,d,b, b,d,e);
      }
      // a skirt from the shell's outer edge down under the ground, both ways round: where a finer shell is let into a
      // coarser one their edges never quite agree (the finer one has a vertex between each two of the coarser's, and its
      // own crowns on top), and a slot of sky showed along the seam across a hillside
      // (round 67: each skirt vertex is lit as the shell vertex at its lip is, its colour and, once the normals are
      //  worked out, its normal: the strip reads as the crown's mean beside it, not a pale wall. Its triangles go both
      //  ways round, so its own normal summed to nothing, and seen from far off the strip lit as a bright blue-grey.
      //  Phase 4: and its uv. It took its lip's uv and 0.3 more in v, so along a strip running in z the texture's
      //  mottle ran down it in streaks; with the lip's own it is the lip's tone all the way down, as its light is)
      const LIP=[];
      { const rim=(k)=>{ const x=P[k*3], z=P[k*3+2];
          P.push(x, Terrain.heightAt(x, z)-5, z); U.push(U[k*2], U[k*2+1]);
          CS.push(CS[k*3], CS[k*3+1], CS[k*3+2]); CA.push(CA[k*3], CA[k*3+1], CA[k*3+2]);
          LIP.push(P.length/3-1, k); return P.length/3-1; };
        // (and round every hole a finer shell is let into, where the finer one may be cleared to nothing at its edge)
        const out=(i, j)=> i<0||j<0||i>=nx||j>=nz || inHole(R.x0+i*cell, R.x0+(i+1)*cell, R.z0+j*cell, R.z0+(j+1)*cell);
        const live=(i, j)=>{ if(out(i, j)) return false; const a=j*(nx+1)+i, b=a+1, d=a+nx+1, e=d+1;
          return !(M[a]<0.02 && M[b]<0.02 && M[d]<0.02 && M[e]<0.02); };
        const low={}, lowOf=(k)=> low[k]!==undefined ? low[k] : (low[k]=rim(k));
        const edge=(k0, k1)=>{ const l0=lowOf(k0), l1=lowOf(k1); IDX.push(k0, l0, k1, k1, l0, l1,  k0, k1, l0, k1, l1, l0); };
        for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ if(!live(i, j)) continue; const a=j*(nx+1)+i;
          if(out(i, j-1)) edge(a, a+1); if(out(i, j+1)) edge(a+nx+1, a+nx+2);
          if(out(i-1, j)) edge(a, a+nx+1); if(out(i+1, j)) edge(a+1, a+nx+2); }
      }
      const g=new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(P,3));
      g.setAttribute("uv", new T.Float32BufferAttribute(U,2));
      const colAttr=new T.Float32BufferAttribute(CS.slice(),3);
      g.setAttribute("color", colAttr);
      g.setIndex(IDX); g.computeVertexNormals();
      { const Nn=g.attributes.normal.array; for(let q=0;q<LIP.length;q+=2){ const l=LIP[q]*3, k=LIP[q+1]*3; Nn[l]=Nn[k]; Nn[l+1]=Nn[k+1]; Nn[l+2]=Nn[k+2]; } }
      // (in tiles, 01's tileSheet, so only the woods in view are drawn; they share the one colour buffer the season repaints)
      const tiles=tileSheet(g, Math.max(cell*48, 512), (tg)=>{ const mesh=new T.Mesh(tg, mat2); mesh.receiveShadow=true; mesh.name="canopy"; mesh.matrixAutoUpdate=false; scene.add(mesh); return mesh; });
      if(tiles.length){ CAN.meshes.push(tiles[0]); CAN.colS.push(new Float32Array(CS)); CAN.colA.push(new Float32Array(CA)); }
    }
    shell(RING_MID, 8, [Z], true);
    shell(EAST.can, 8, [], true);                                   // (east along US 6N: the woods the road goes through, close to)
    shell(EAST.pcan, 8, [], true);                                  // (and up Hollow Road round the pretzel works)
    shell(EAST.tcan, 8, [], true);                                  // (and the hillside behind the bookstore, Hollow Ridge Trail's, 14mj)
    shell(EAST.ccan, 8, [], true);                                  // (and round Maple Cove Cabins on the shore past the fun park, 14mn)
    shell(WEST.can, 8, [], true);                                   // (and west of the fields, round French Creek Pines)
    shell(RING_MIDN, 8, [], true);                                  // (north of Edinboro, up past the weigh station to the road's end)
    // (the far woods on the 16 m ground's own lattice, so the shell follows every crest and notch of it: on 32 m one
    //  triangle bridged a notch between two crests and stood against the sky as a green sliver; past that, 32 m)
    shell(RING_FAR, 16, [RING_MID, EAST.can, RING_MIDN, WEST.can, EAST.pcan, EAST.tcan, EAST.ccan], false);
    shell(GROUND_EDGE, 32, [RING_FAR, RING_MIDN], false);
    /* The curtain. From inside the zone, through a hundred metres of trunks,
       the edge of the canopy would be a lid with daylight under it. So the
       zone's boundary hangs a dark wall from the canopy down to the ground:
       the inside of a wood, seen from inside a wood. */
    const cv=(function(){
      const W=512, H=256, c=cvs(W,H), x=c.getContext("2d"), r=_trng(4242);
      const g=x.createLinearGradient(0,0,0,H);
      g.addColorStop(0,"#405038"); g.addColorStop(0.30,"#2e3828"); g.addColorStop(0.75,"#262a20"); g.addColorStop(1,"#22241c");
      x.fillStyle=g; x.fillRect(0,0,W,H);
      // three depths of trunks: far ones pale with haze and thin, near ones dark
      for(const [n,lo,hi,w0,w1,a] of [[140,0.42,0.55,1,2.5,0.55],[90,0.26,0.36,2,4,0.75],[40,0.14,0.22,3,7,0.9]]){
        for(let i=0;i<n;i++){
          const px=r()*W, w=w0+r()*(w1-w0), l=lo+r()*(hi-lo);
          x.fillStyle="rgba("+(l*150|0)+","+(l*142|0)+","+(l*120|0)+","+a+")";
          x.fillRect(px, 10+r()*60, w, H);
          x.fillStyle="rgba(255,255,240,"+(a*0.06).toFixed(3)+")"; x.fillRect(px, 10, Math.max(1,w*0.25), H);
        }
      }
      // understory: small, dark, many — leaves in shade, not lit discs
      for(let i=0;i<2600;i++){
        const y=110+r()*146, d=(y-110)/146;
        x.fillStyle="rgba("+(34+r()*30|0)+","+(46+r()*34|0)+","+(26+r()*20|0)+","+(0.35+r()*0.35).toFixed(2)+")";
        x.fillRect(r()*W, y, 1+r()*(2+d*3), 1+r()*2);
      }
      // the haze that sits low in a wood
      const hz=x.createLinearGradient(0,H*0.45,0,H); hz.addColorStop(0,"rgba(120,128,112,0)"); hz.addColorStop(1,"rgba(120,128,112,0.18)");
      x.fillStyle=hz; x.fillRect(0,H*0.45,W,H*0.55);
      return _tex(c);
    })();
    const P=[], U=[], C=[], IDX=[];
    const edge=(ax0,az0,ax1,az1,nx2,nz2)=>{
      const L=Math.hypot(ax1-ax0, az1-az0), n=Math.ceil(L/4);
      const base=P.length/3;
      for(let k=0;k<=n;k++){
        const t=k/n, x=ax0+(ax1-ax0)*t, z=az0+(az1-az0)*t;
        // (never lower than a wood's height except over the interstate, which is meant to run on out of sight:
        //  over a track or a creek or the power line's cut the canopy dips, and a low curtain there is a window
        //  on the end of the world; "over the interstate" takes in its ramps and their mowed verges, out to 40 m)
        const open=Math.min(Math.abs(x-HWY.nb), Math.abs(x-HWY.sb))<40;
        const bot=Terrain.heightAt(x,z)-1, top=Math.max(canopyY(x+nx2*0.5, z+nz2*0.5, true), open ? -1e9 : bot+17);
        const h=Math.max(0, top-bot);
        P.push(x, bot+Math.max(h,0.01), z,  x, bot, z);
        U.push(t*L/18, 1, t*L/18, 0);
        const on=h>2 ? 1 : 0;
        C.push(on,on,on, on,on,on);
      }
      for(let k=0;k<n;k++){ const a=base+k*2, b=a+1, c=a+2, d=a+3; IDX.push(a,b,c, c,b,d); }
    };
    edge(Z.x0,Z.z0, Z.x1,Z.z0, 0,-1);
    edge(Z.x1,Z.z0, Z.x1,Z.z1, 1,0);
    edge(Z.x1,Z.z1, Z.x0,Z.z1, 0,1);
    edge(Z.x0,Z.z1, Z.x0,Z.z0, -1,0);
    const g=new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P,3));
    g.setAttribute("uv", new T.Float32BufferAttribute(U,2));
    g.setAttribute("color", new T.Float32BufferAttribute(C,3));
    g.setIndex(IDX); g.computeVertexNormals();
    const curtain=new T.Mesh(g, new T.MeshBasicMaterial({map:cv, vertexColors:true, side:T.DoubleSide,
      transparent:false, fog:true}));
    curtain.name="curtain"; scene.add(curtain);
    CAN.curtain=curtain;
    // unlit, so it is told how much light there is: 19-loop sets it each frame
    CAN.curtainLight=(k)=>curtain.material.color.setScalar(k);
  })();

  /* ---- the zone's edge: as far as the woods let you walk ----------------
     Walls along the zone's boundary, with gaps where the interstate and its
     verges cross it, and the treelines down both sides of the road beyond
     it. The drone goes where it likes. */
  (function bounds(){
    const Z0=SITE.zone, I=SITE.walkInset, gaps=[[HWY.sb-19,HWY.sb+19],[HWY.nb-19,HWY.nb+19]];
    const Z={x0:Z0.x0+I, x1:Z0.x1-(SITE.walkInsetE||I), z0:Z0.z0+I, z1:Z0.z1-I};
    // A ramp crosses a wall on the slant, so a wall is kept off its paving by the paving itself, not a fixed gap: a ramp's
    // paving as points, its centre line every half metre and out to both edges
    const paveOf=(P, RW)=>{ const pts=[];
      for(let i=1;i<P.length;i++){ const a=P[i-1], b=P[i], L=Math.hypot(b.x-a.x, b.z-a.z)||1, ux=(b.x-a.x)/L, uz=(b.z-a.z)/L, n=Math.ceil(L/0.5);
        for(let k=0;k<=n;k++){ const cx=a.x+(b.x-a.x)*k/n, cz=a.z+(b.z-a.z)*k/n; for(let o=-RW;o<=RW+1e-6;o+=RW/4) pts.push([cx-uz*o, cz+ux*o]); } }
      return pts; };
    const WX=HWY.nb+19.5;                                   // the northbound side's roadside wall
    // The entrance ramp leaves the zone across the corner where its north wall meets that roadside wall: the roadside wall
    // stops short of the ramp (zS), the zone's wall starts past it (gE), and a notch is walled round between them, clear
    const RE=paveOf(RAMP_ENTRY, 4.2), zS=Math.min(...RE.filter(p=>p[0]>WX-1.4).map(p=>p[1]))-1.5;
    const gE=Math.max(HWY.nb+19, Math.max(...RE.filter(p=>p[1]>zS-0.5 && p[1]<Z.z0+0.6).map(p=>p[0]))+1.5);
    for(const zz of [Z.z0, Z.z1]){
      let x=Z.x0;
      for(const g of gaps){ const c=addCol(x, g[0], zz-0.5, zz+0.5, -40, 300); if(x>=HWY.sb+19-0.01 && g[0]<=HWY.nb-19+0.01) c.thru=true;   // (across the median: a car drives on through, 11)
        x=(zz===Z.z0 && g[1]===HWY.nb+19) ? gE : g[1]; }
      addCol(x, Z.x1, zz-0.5, zz+0.5, -40, 300);
    }
    addCol(WX-0.4, gE+0.4, zS-0.4, zS+0.4, -40, 300); addCol(gE-0.4, gE+0.4, zS, Z.z0, -40, 300);
    addCol(Z.x0-0.5, Z.x0+0.5, Z.z0, Z.z1, -40, 300);
    addCol(Z.x1-0.5, Z.x1+0.5, Z.z0, Z.z1, -40, 300);
    // The two down the median stand open at the crossovers, and the strip of woods between them is
    // closed off either side of each, so the way across is the paving and not a walk up the median.
    // They duck under US 6N's deck at Edinboro. The two on the outside stop where Edinboro's fields
    // begin, and the fields have their own fence (a run is open over `gaps` and low over `lows`).
    const cut=CROSSOVERS.map(c=>[c.z-c.hw-1, c.z+c.hw+1]).filter(g=>g[1]<Z.z0 || g[0]>Z.z1);
    const EP=EDIN.plain, deck=[[EDIN.z-6.5, EDIN.z+6.5, EDIN.y-1.5]];
    // (the two down the median hold you on foot, but a car goes through them: you can drive into the median's woods and
    //  across them to the other carriageway, 11's carHits skips anything marked `thru`)
    const wall=(ex, a, b, gaps, lows, thru)=>{
      const ev=[]; for(const g of gaps) if(g[1]>a && g[0]<b) ev.push([g[0], g[1], null]);
      for(const g of lows) if(g[1]>a && g[0]<b) ev.push(g);
      ev.sort((p,q)=>p[0]-q[0]);
      let z=a; const W=(z0, z1, top)=>{ const c=addCol(ex-0.4, ex+0.4, z0, z1, -40, top); if(thru) c.thru=true; };
      for(const g of ev){ if(g[0]>z) W(z, g[0], 300);
        if(g[2]!==null) W(g[0], g[1], g[2]);
        z=Math.max(z, g[1]); }
      if(z<b) W(z, b, 300); };
    // (the northbound side's east wall opens where the weigh station's ramps go through it, and the station's own clearing
    //  is walled round behind; both carriageways' walls run to the far ends, HWY.endN and endS, where a wall goes across)
    // (the gap runs from a metre and a half south of the off-ramp's paving, wherever it lies east of the wall's line, to as
    //  far north of the on-ramp's: the walls across from the gap to the pad's back then miss the ramps too)
    const WS=WEIGH, WO=paveOf(WS.off, 2.45), WN=paveOf(WS.on, 2.45);
    const wGap=[Math.max(...WO.filter(p=>p[0]>WX-1.4).map(p=>p[1]))+1.5, Math.min(...WN.filter(p=>p[0]>WX-1.4).map(p=>p[1]))-1.5];
    // (and the same at exit 168's ramps, HOTEL: the gap from south of its off-ramp to north of its on-ramp)
    const HO=paveOf(HOTEL.off, 2.45), HN=paveOf(HOTEL.on, 2.45);
    const hGap=[Math.max(...HO.filter(p=>p[0]>WX-1.4).map(p=>p[1]))+1.5, Math.min(...HN.filter(p=>p[0]>WX-1.4).map(p=>p[1]))-1.5];
    for(const ex of [HWY.nb+19.5, HWY.nb-19.5, HWY.sb+19.5, HWY.sb-19.5]){
      const med=ex===HWY.nb-19.5 || ex===HWY.sb+19.5;
      wall(ex, HWY.endN, ex===WX ? zS : Z.z0, med ? cut : ex===HWY.nb+19.5 ? [[EP.z0, EP.z1], [wGap[1], wGap[0]], [hGap[1], hGap[0]]] : [[EP.z0, EP.z1]], med ? deck : [], med);
      wall(ex, Z.z1, HWY.endS, med ? cut : [], [], med);
    }
    // round the weigh station: from the gap in the roadside wall out past the pad and back
    { const P=WS.pad, ex=P.x1+16, zA=wGap[0], zB=wGap[1];
      addCol(HWY.nb+19.1, ex, zA-0.4, zA+0.4, -40, 300); addCol(HWY.nb+19.1, ex, zB-0.4, zB+0.4, -40, 300);
      addCol(ex-0.4, ex+0.4, zB, zA, -40, 300); }
    // round the hotel's clearing the same way
    { const P=HOTEL.pad, ex=HOTEL.sub.x1+14, zA=hGap[0], zB=hGap[1];      // (round 64: out round the substation behind it)
      addCol(HWY.nb+19.1, ex, zA-0.4, zA+0.4, -40, 300); addCol(HWY.nb+19.1, ex, zB-0.4, zB+0.4, -40, 300);
      addCol(ex-0.4, ex+0.4, zB, zA, -40, 300); }
    // and across the corridor at each end: the interstate runs on, out of the map. (Out on the road it is the road that
    // stops you, so it says so in the road's own terms.)
    for(const [zz, msg] of [[HWY.endN, "I-79 RUNS ON NORTH TO ERIE FROM HERE. THIS IS AS FAR AS THE MAP GOES"],
                            [HWY.endS, "I-79 RUNS ON SOUTH TO PITTSBURGH FROM HERE. THIS IS AS FAR AS THE MAP GOES"]])
      addCol(HWY.sb-19.9, HWY.nb+19.9, zz-0.4, zz+0.4, -40, 300).msg=msg;
    for(const g of cut) for(const zz of g) addCol(HWY.sb+19.1, HWY.nb-19.1, zz-0.4, zz+0.4, -40, 300).thru=true;
    // round the fields: north and south from the woods' edge to the cut, and the two far ends
    for(const zz of [EP.z0, EP.z1]){
      addCol(EP.x0, HWY.sb-19.1, zz-0.4, zz+0.4, -40, 300);
      if(zz===EP.z0 && typeof RADIO!=="undefined"){ const R=RADIO.walk;        // (north of the substation the wall goes out round the radio station, its tower and its guys)
        addCol(HWY.nb+19.1, R.x0+0.4, zz-0.4, zz+0.4, -40, 300); addCol(R.x1-0.4, EP.x1, zz-0.4, zz+0.4, -40, 300);
        addCol(R.x0-0.4, R.x0+0.4, R.z0, zz+0.4, -40, 300); addCol(R.x1-0.4, R.x1+0.4, R.z0, zz+0.4, -40, 300); addCol(R.x0-0.4, R.x1+0.4, R.z0-0.4, R.z0+0.4, -40, 300); }
      else addCol(HWY.nb+19.1, EP.x1, zz-0.4, zz+0.4, -40, 300);
    }
    // (open at both ends where US 6N goes on through the woods: 14m walls its way east from there, 14z west)
    addCol(EP.x0-0.4, EP.x0+0.4, EP.z0, WEST.corr.z0, -40, 300); addCol(EP.x0-0.4, EP.x0+0.4, WEST.corr.z1, EP.z1, -40, 300);
    addCol(EP.x1-0.4, EP.x1+0.4, EP.z0, EAST.corr.z0, -40, 300); addCol(EP.x1-0.4, EP.x1+0.4, EAST.corr.z1, EP.z1, -40, 300);
  })();

  /* ---- build the instanced chunks ----------------------------------------
     A chunk is 48 m square, in the zone and out of it, with a mesh to each variant that grows in it. Chunks go
     into groups two, four and eight chunks a side, each with meshes of its own over all its trees (not the ferns,
     which are gone long before a group draws; nor, past the first, the shrubs). Which of them draws a tree is only
     a matter of how many draws: it is the same model either way. They stand still for good, so none of them works
     its matrix out again each frame. */
  const CHUNKS=[], TIERS=[[], [], [], []];          // TIERS[t]: groups of 1, 2, 4 and 8 chunks a side (TIERS[0] is CHUNKS)
  const CH=48, SIDE=[1, 2, 4, 8];
  function finish(){
    // (a plant set down before the trail it stands on was registered, 14n's by 14v's: left out now, and the trunk's collider
    //  its planter added sunk far under the ground; a collider's rect never moves, so the grid that finds it stays right)
    if(TRAILS.length) for(let i=INST.length-1;i>=0;i--){ const p=INST[i]; if(!p.sp) continue; const need=trailGap(p.sp, p.s); if(trailDist(p.x, p.z, need+2)>=need) continue;
      INST.splice(i, 1); const rr=0.24*p.s;
      if(typeof COL!=="undefined") for(const c of COL) if(Math.abs((c.x0+c.x1)/2-p.x)<0.02 && Math.abs((c.z0+c.z1)/2-p.z)<0.02 && Math.abs(c.x1-c.x0-2*rr)<0.02){ c.y0=-9e5; c.y1=-9e5+0.1; } }

    const maps=SIDE.map(()=>new Map());
    const group=(t, k, cx, cz)=>{ const n=SIDE[t], gx=Math.floor(cx/n), gz=Math.floor(cz/n), gk=k+gx+":"+gz; let G=maps[t].get(gk);
      if(!G){ G={key:gk, t:t, x0:gx*CH*n, x1:(gx+1)*CH*n, z0:gz*CH*n, z1:(gz+1)*CH*n, lists:new Map(), meshes:[], kids:0, up:null, ymin:1e9, ymax:-1e9, level:-1, far:false, cov:false}; maps[t].set(gk, G); }
      return G; };
    const note=(G, it)=>{ let L=G.lists.get(it.v.idx); if(!L){ L=[]; G.lists.set(it.v.idx, L); } L.push(it);
      G.ymin=Math.min(G.ymin, it.y); G.ymax=Math.max(G.ymax, it.y+26*it.s); };
    for(const it of INST){
      const cx=Math.floor(it.x/CH), cz=Math.floor(it.z/CH), k=it.zone ? "z" : "o";
      let c=maps[0].get(k+cx+":"+cz);
      if(!c){ c=group(0, k, cx, cz); let G=c;
        for(let t=1;t<SIDE.length;t++){ const U=group(t, k, cx, cz); G.up=U; U.kids++; G=U; } }
      note(c, it);
      // (a fern is gone long before a quad draws for its chunk, a shrub before a block does)
      for(let G=c.up; G; G=G.up) if(it.v.gone>(G.t===1 ? 60 : 200)) note(G, it);
      // a trunk you can walk into is a trunk you cannot walk through
      if(it.solid && it.zone && it.v.trunkR>0){
        const rr2=it.v.trunkR*it.s+0.04;
        addCol(it.x-rr2, it.x+rr2, it.z-rr2, it.z+rr2, it.y-1, it.y+7);
      }
    }
    const m4=new T.Matrix4(), q=new T.Quaternion(), e=new T.Euler(), p=new T.Vector3(), s=new T.Vector3();
    let warmOne=false;
    const build=(G, cast)=>{
      G.sphere=new T.Sphere(new T.Vector3((G.x0+G.x1)/2, (G.ymin+G.ymax)/2, (G.z0+G.z1)/2),
                            Math.hypot(G.x1-G.x0, G.z1-G.z0, G.ymax-G.ymin)/2+14);       // (and room for a crown thinned and grown)
      for(const [vi, list] of G.lists){
        const V=VARIANTS[vi], base=V.near, g=new T.InstancedBufferGeometry();
        for(const k2 in base.attributes) g.setAttribute(k2, base.attributes[k2]);
        g.setIndex(base.index);
        g.boundingSphere=G.sphere;
        // (each instance's matrix as four columns in one buffer, and its leaves' colour: see INST_GLSL)
        const mtx=new Float32Array(list.length*16), col=new Float32Array(list.length*3);
        for(let i=0;i<list.length;i++){
          const it=list[i];
          e.set(it.rx, it.ry, it.rz, "YXZ"); q.setFromEuler(e);
          p.set(it.x, it.y, it.z); s.set(it.s, it.s, it.s);
          m4.compose(p,q,s); m4.toArray(mtx, i*16);
          (autumn ? it.ca : it.cs).toArray(col, i*3);
        }
        const ib=new T.InstancedInterleavedBuffer(mtx, 16, 1);
        for(let c=0;c<4;c++) g.setAttribute("iM"+c, new T.InterleavedBufferAttribute(ib, 4, c*4));
        g.setAttribute("iCol", new T.InstancedBufferAttribute(col, 3));
        g.instanceCount=list.length;
        const im=new T.Mesh(g, NEAR_MAT);
        im.userData.noCull=true;
        // (a bigger group's trees stand past the reach of the sun's map: they neither cast into it nor look anything up in it)
        im.castShadow=cast; im.receiveShadow=cast;
        im.customDepthMaterial=DEPTH_MAT;
        im.userData.list=list; im.userData.levels=base.userData.levels; im.userData.gone=V.gone;
        im.visible=false; im.matrixAutoUpdate=false;
        // (the first chunk mesh is shown for 19's warm-up draw, so the trees' shadow program, DEPTH_MAT's PUFF_DEPTH,
        //  compiles at load and not on the first frame a chunk casts in play)
        if(cast && !warmOne){ im.userData.warmShow=true; warmOne=true; }
        scene.add(im);
        G.meshes.push(im);
      }
    };
    for(const c of maps[0].values()){ build(c, true); CHUNKS.push(c); }
    TIERS[0]=CHUNKS;
    // (a group with one group under it has nothing to save: that one's own meshes do)
    for(let t=1;t<SIDE.length;t++) for(const G of maps[t].values()){ if(G.kids>1 && G.lists.size) build(G, false); TIERS[t].push(G); }
  }
  /* What draws each tree, and how much of it. A chunk draws its own trees while it is within reach (NEAR: the draw
     distance's `tree`, and never less than the sun's map covers, since only a chunk's meshes cast). A quad all of
     which is past that draws for its chunks; a block past FAR for its quads; the biggest groups past twice that.
     Whichever it is draws as much of each tree's index list as the nearest tree in it could still be showing
     (LEVELS), and leaves out the understory that has shrunk away by then. None of this can be seen: the shader
     thins each tree by its own distance, whoever sends it.
     The back woods (east of DEEP_X) are not drawn at all from the site at
     eye height: a hundred metres and more of trees stand in front of them. */
  const DEEP_X=176;
  const _keep=(d, A, B)=>1-0.72*smoothstep(A, B, d)-0.11*smoothstep(B, B*1.6, d)-0.07*smoothstep(B*1.6, B*3, d);
  function show(G, on, d, A, B, k){
    let level=-1;
    if(on){ const kp=_keep(d, A, B)*1.08; level=0; while(level<LEVELS.length-1 && LEVELS[level]<kp) level++; }     // (1.08: as the shader has it, so close to every card is whole)
    if(level<0 && G.level<0) return;
    G.level=level;
    for(const m of G.meshes){
      const vis=level>=0 && d<m.userData.gone*k;           // (the understory, once it has shrunk away, is not sent at all)
      if(vis!==m.visible) m.visible=vis;
      if(vis && m.userData.lv!==level){ m.userData.lv=level; m.geometry.setDrawRange(0, m.userData.levels[level]); }
    }
  }
  function update(cam){
    const alt=Math.max(0, cam.y-30), hideDeep=cam.x<60 && cam.y<25;
    const D=DRAW_LEVELS[GFX.draw], SL=SHADOW_LEVELS[GFX.shadows];
    // where a crown starts to thin, where it is down to a quarter; the understory's distances go with the setting
    const A=D.tree*0.45, B=D.tree*1.9, k=D.tree/70;
    LOD_U.uEye.value.copy(cam); LOD_U.uLod.value.set(A, B, 0, 1/k);
    const NEAR=Math.max(D.tree, SL ? SL.half+8 : 0), FAR=D.tree*2.4+40, PAST=[0, NEAR, FAR, FAR*2];
    // from the biggest groups down: one that draws covers everything under it
    for(let t=SIDE.length-1;t>=0;t--) for(const G of TIERS[t]){
      const d=Math.hypot(Math.max(G.x0-cam.x, 0, cam.x-G.x1), Math.max(G.z0-cam.z, 0, cam.z-G.z1), alt*0.6);
      G.cov=!!G.up && (G.up.far || G.up.cov);
      G.far=!G.cov && (t===0 || (G.meshes.length>0 && d>PAST[t]));
      show(G, G.far && d<=D.cull && !SURFACE_HIDDEN && !(hideDeep && G.x0>=DEEP_X && G.key[0]==="z"), d, A, B, k);
    }
  }
  function setSeason(a){
    autumn=!!a;
    for(const T2 of TIERS) for(const G of T2) for(const m of G.meshes){
      const list=m.userData.list, a=m.geometry.attributes.iCol;
      for(let i=0;i<list.length;i++) (autumn ? list[i].ca : list[i].cs).toArray(a.array, i*3);
      a.needsUpdate=true;
    }
    for(let i=0;i<CAN.meshes.length;i++){
      const a2=CAN.meshes[i].geometry.attributes.color;
      a2.array.set(autumn ? CAN.colA[i] : CAN.colS[i]); a2.needsUpdate=true;
    }
  }
  function canopyAt(x,z){ return inZone(x,z) ? -1e9 : canopyY(x,z,true); }
  return {plant:plant, trail:trail, trailDist:trailDist, trailGap:trailGap, finish:finish, update:update, setSeason:setSeason, isAutumn:()=>autumn,
          inst:INST, chunks:CHUNKS, tiers:TIERS, variants:VARIANTS, atlas:ATLAS, canopyAt:canopyAt, canopy:CAN, barkCyl:barkCyl,
          nearMat:NEAR_MAT, lod:LOD_U};
})();
