"use strict";
/* REST AREA · 20-audio.js
   the sound of the place, synthesised: the interstate, the wind in the
   crowns, birds by day and insects by night, the hum indoors
   Loaded as a classic script, in order, sharing one global scope with
   its siblings — see index.html. */
/* ----------------------------------------------------------------------
   20 · AMBIENCE
   Nothing is recorded; every sound is built from noise and oscillators
   when the page starts, the same way every texture is drawn. It starts on
   the click that dismisses the boot card (browsers will not play before a
   gesture) and U turns it off and on.
   * The road is brown noise through a low-pass whose cutoff and level are
     set every frame from where the traffic actually is: a truck going by
     swells and brightens and passes from one ear to the other.
   * Wind is band-passed noise that follows the same gust the crowns do.
   * Birds are synthesised calls on a schedule, thick at dawn, gone at
     night; crickets and katydids are pulse trains that come in at dusk.
   * Indoors the outdoors is muffled and the tubes hum at 120 Hz.
   ---------------------------------------------------------------------- */
const AUDIO=(function(){
  let ctx=null, master=null, outBus=null, outLP=null, enabled=true, audioOn=false;
  let road={}, wind={}, night={}, hum={}, gen={}, rain={}, dsl={};
  let birdT=1.5, clankT=3, flushT=12, jakeT=40, barkT=15, reefer={}, creakT=3;
  // the camp out back: the fire, a phone speaker, four kids talking
  let camp={}, crackT=0, voiceT=3, song=0, beat=null;
  // the garage (14g): the radio on the bench, and the mower or the blower out on the grounds
  let radio={}, eng={}, rBeat=null, rTalkT=1, rSwellT=8;
  // the boiler hall (12e): the burners' roar and the room's rumble; the boat's outboard (14p)
  let boil={}, obd={}, car={}, carHit=0;
  // a house on Lake Street (14o): the fridge's compressor, cycling; the kitchen clock
  let fr={}, frOn=true, frT=20, tickT=1, tk=false;
  function noise(sec, color){
    const n=Math.floor(ctx.sampleRate*sec), b=ctx.createBuffer(1,n,ctx.sampleRate), d=b.getChannelData(0);
    let l=0, b0=0,b1=0,b2=0;
    for(let i=0;i<n;i++){
      const w=Math.random()*2-1;
      if(color==="brown"){ l=(l+0.02*w)/1.02; d[i]=l*3.5; }
      else if(color==="pink"){ b0=0.99765*b0+w*0.0990460; b1=0.96300*b1+w*0.2965164; b2=0.57000*b2+w*1.0526913;
                                d[i]=(b0+b1+b2+w*0.1848)*0.18; }
      else d[i]=w*0.5;
    }
    return b;
  }
  function loop(buf){ const s=ctx.createBufferSource(); s.buffer=buf; s.loop=true; s.start(); return s; }
  function start(){
    if(audioOn) return;
    try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; }
    audioOn=true;
    master=ctx.createGain(); master.gain.value=enabled?0.75:0; master.connect(ctx.destination);
    // everything outdoors goes through one low-pass, which closes when you go inside
    outLP=ctx.createBiquadFilter(); outLP.type="lowpass"; outLP.frequency.value=16000;
    outBus=ctx.createGain(); outBus.gain.value=1; outLP.connect(outBus); outBus.connect(master);
    const brown=noise(6,"brown"), pink=noise(5,"pink");
    // the road: rumble and tyre hiss, panned toward where the traffic is
    road.pan=ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
    road.lp=ctx.createBiquadFilter(); road.lp.type="lowpass"; road.lp.frequency.value=500;
    road.g=ctx.createGain(); road.g.gain.value=0;
    loop(brown).connect(road.lp); road.lp.connect(road.g);
    road.hp=ctx.createBiquadFilter(); road.hp.type="bandpass"; road.hp.frequency.value=2400; road.hp.Q.value=0.7;
    road.hg=ctx.createGain(); road.hg.gain.value=0;
    loop(pink).connect(road.hp); road.hp.connect(road.hg);
    road.g.connect(road.pan); road.hg.connect(road.pan); road.pan.connect(outLP);
    // wind in the leaves
    wind.bp=ctx.createBiquadFilter(); wind.bp.type="bandpass"; wind.bp.frequency.value=700; wind.bp.Q.value=0.5;
    wind.g=ctx.createGain(); wind.g.gain.value=0;
    loop(pink).connect(wind.bp); wind.bp.connect(wind.g); wind.g.connect(outLP);
    /* the night: a chorus of snowy tree crickets, the August sound of
       Pennsylvania, chirping more or less together a couple of times a
       second (each chirp a little burst of pulses, low and breathy at about
       2.7 kHz, never a pure tone); under them a ground cricket's soft
       distant trill; and now and then a katydid rasping its three
       syllables from somewhere in the trees. Everything through a low-pass:
       none of it is close. */
    night.g=ctx.createGain(); night.g.gain.value=0; night.g.connect(outLP);
    night.lp=ctx.createBiquadFilter(); night.lp.type="lowpass"; night.lp.frequency.value=3600; night.lp.Q.value=0.4; night.lp.connect(night.g);
    night.voices=[]; night.next=0; night.katT=3;
    { const nz=noise(2,"white"), bias=v=>{ const c=ctx.createConstantSource ? ctx.createConstantSource() : null; if(c){ c.offset.value=v; c.start(); } return c; };
      for(const [f,pan,lvl] of [[2640,-0.65,1.0],[2760,0.45,0.8],[2870,0.05,0.55],[2560,0.8,0.5],[2700,-0.25,0.4]]){
        const mix=ctx.createGain(); mix.gain.value=1;
        const o=ctx.createOscillator(); o.type="sine"; o.frequency.value=f*(1+(Math.random()-0.5)*0.01);
        const og=ctx.createGain(); og.gain.value=0.25; o.connect(og); og.connect(mix); o.start();
        const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=f; bp.Q.value=16;
        const bg=ctx.createGain(); bg.gain.value=2.2; loop(nz).connect(bp); bp.connect(bg); bg.connect(mix);
        // the pulses inside a chirp: a soft wobble, not a gate
        const am=ctx.createGain(); am.gain.value=0;
        const lfo=ctx.createOscillator(); lfo.type="sine"; lfo.frequency.value=34+Math.random()*10;
        const lg=ctx.createGain(); lg.gain.value=0.45; lfo.connect(lg); lg.connect(am.gain); lfo.start();
        const b=bias(0.55); if(b) b.connect(am.gain); else am.gain.value=0.6;
        const env=ctx.createGain(); env.gain.value=0;
        const pn=ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); if(pn.pan) pn.pan.value=pan;
        mix.connect(am); am.connect(env); env.connect(pn); pn.connect(night.lp);
        night.voices.push({env:env, lvl:lvl, lag:Math.random()*0.06}); }
      // the ground cricket: a faint continuous trill, further off
      const tb=ctx.createBiquadFilter(); tb.type="bandpass"; tb.frequency.value=3250; tb.Q.value=9;
      const tam=ctx.createGain(); tam.gain.value=0; const tl=ctx.createOscillator(); tl.frequency.value=23; const tlg=ctx.createGain(); tlg.gain.value=0.5;
      tl.connect(tlg); tlg.connect(tam.gain); tl.start(); const tbias=bias(0.5); if(tbias) tbias.connect(tam.gain);
      const tg=ctx.createGain(); tg.gain.value=0.55; loop(nz).connect(tb); tb.connect(tam); tam.connect(tg); tg.connect(night.lp);
      night.kat=ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); night.kat.connect(night.lp); }
    // the boiler hall: a low rumble of brown noise, the burners' roar over it, and the 60-cycle of the pumps
    boil.g=ctx.createGain(); boil.g.gain.value=0; boil.g.connect(master);
    { const lp=ctx.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=140; loop(noise(5,"brown")).connect(lp); const g=ctx.createGain(); g.gain.value=1.4; lp.connect(g); g.connect(boil.g);
      const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=520; bp.Q.value=0.6; loop(noise(4,"pink")).connect(bp); const g2=ctx.createGain(); g2.gain.value=0.35; bp.connect(g2); g2.connect(boil.g);
      for(const [f,a] of [[60,0.20],[120,0.10]]){ const o=ctx.createOscillator(); o.frequency.value=f; const og=ctx.createGain(); og.gain.value=a; o.connect(og); og.connect(boil.g); o.start(); } }
    // the outboard: a firing buzz at its revs through a low-pass, and the hull's slap and hiss on the water
    /* the car you are driving (11): the engine, two saws a fifth of a tone apart and a sub under them, through a
       filter that opens with the revs and the throttle; the tyres on the road, a hiss that grows with speed and
       is rougher off the paving; the wind past the glass; and the squeal when they let go. Heard from inside, so
       straight to the master and not through the outdoors' filter. */
    { const C=car; C.g=ctx.createGain(); C.g.gain.value=0; C.g.connect(master);
      C.lp=ctx.createBiquadFilter(); C.lp.type="lowpass"; C.lp.frequency.value=300; C.lp.Q.value=1.2; C.lp.connect(C.g); C.osc=[];
      for(const [type, mul, a] of [["sawtooth", 1, 0.5], ["sawtooth", 1.012, 0.4], ["square", 0.5, 0.35], ["triangle", 2.0, 0.18]]){
        const o=ctx.createOscillator(); o.type=type; o.frequency.value=30*mul;
        const g=ctx.createGain(); g.gain.value=a; o.connect(g); g.connect(C.lp); o.start(); C.osc.push({o:o, m:mul}); }
      C.tyre=ctx.createGain(); C.tyre.gain.value=0; C.tyre.connect(master);
      C.tbp=ctx.createBiquadFilter(); C.tbp.type="bandpass"; C.tbp.frequency.value=700; C.tbp.Q.value=0.6; loop(pink).connect(C.tbp); C.tbp.connect(C.tyre);
      C.wind=ctx.createGain(); C.wind.gain.value=0; C.wind.connect(master);
      { const hp=ctx.createBiquadFilter(); hp.type="highpass"; hp.frequency.value=900; loop(noise(3,"white")).connect(hp); hp.connect(C.wind); }
      C.sq=ctx.createGain(); C.sq.gain.value=0; C.sq.connect(master);
      { const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=1500; bp.Q.value=7; loop(noise(2,"white")).connect(bp); bp.connect(C.sq); C.sqf=bp; }
      C.rpm=0.1; C.gear=0; }
    obd.g=ctx.createGain(); obd.g.gain.value=0; obd.g.connect(outLP);
    { obd.lp=ctx.createBiquadFilter(); obd.lp.type="lowpass"; obd.lp.frequency.value=600; obd.lp.connect(obd.g); obd.osc=[];
      for(const [f,a,ty] of [[42,0.5,"sawtooth"],[84,0.3,"square"],[126,0.12,"sawtooth"]]){ const o=ctx.createOscillator(); o.type=ty; o.frequency.value=f;
        const g=ctx.createGain(); g.gain.value=a; o.connect(g); g.connect(obd.lp); o.start(); obd.osc.push({o:o, f:f}); }
      obd.w=ctx.createGain(); obd.w.gain.value=0; obd.w.connect(outLP);
      const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=900; bp.Q.value=0.5; loop(noise(4,"pink")).connect(bp); bp.connect(obd.w); }
    // the hum indoors, and the transformer's out at the substation
    hum.g=ctx.createGain(); hum.g.gain.value=0; hum.g.connect(master);
    gen.g=ctx.createGain(); gen.g.gain.value=0; gen.g.connect(outLP);
    // rain: a hiss outdoors, and on the roof a duller drumming you hear inside
    rain.g=ctx.createGain(); rain.g.gain.value=0; rain.g.connect(outLP);
    { const hp=ctx.createBiquadFilter(); hp.type="highpass"; hp.frequency.value=700;
      const lp=ctx.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=7500;
      loop(pink).connect(hp); hp.connect(lp); lp.connect(rain.g); }
    rain.roof=ctx.createGain(); rain.roof.gain.value=0; rain.roof.connect(master);
    { const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=420; bp.Q.value=0.5;
      loop(noise(4,"pink")).connect(bp); bp.connect(rain.roof); }
    // the standby diesel: a firing beat at its speed, its fan, its exhaust
    dsl.g=ctx.createGain(); dsl.g.gain.value=0; dsl.g.connect(outLP);
    { dsl.lp=ctx.createBiquadFilter(); dsl.lp.type="lowpass"; dsl.lp.frequency.value=380; dsl.lp.connect(dsl.g);
      dsl.osc=[];
      for(const [f,a2,ty] of [[30,0.55,"sawtooth"],[60,0.40,"sawtooth"],[90,0.18,"square"],[15,0.25,"sine"]]){
        const o=ctx.createOscillator(); o.type=ty; o.frequency.value=f*0.2; const g=ctx.createGain(); g.gain.value=a2*0.4;
        o.connect(g); g.connect(dsl.lp); o.start(); dsl.osc.push({o:o, f:f}); }
      const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=900; bp.Q.value=0.4;
      const g=ctx.createGain(); g.gain.value=0.22; loop(noise(4,"pink")).connect(bp); bp.connect(g); g.connect(dsl.g); }
    // a reefer unit: a small diesel and its fans, a drone with a beat in it
    reefer.g=ctx.createGain(); reefer.g.gain.value=0; reefer.g.connect(outLP);
    { const lp=ctx.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=900; lp.connect(reefer.g);
      for(const [f,a2] of [[37,0.5],[74,0.35],[111,0.2]]){ const o=ctx.createOscillator(); o.type="sawtooth"; o.frequency.value=f;
        const g=ctx.createGain(); g.gain.value=a2*0.4; o.connect(g); g.connect(lp); o.start(); }
      loop(noise(4,"pink")).connect(lp); }
    // the camp: one bus, panned toward the fire; under it the fire's own
    // roar and hiss, and the phone speaker's thin band for the music
    camp.pan=ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); camp.pan.connect(outLP);
    camp.g=ctx.createGain(); camp.g.gain.value=0; camp.g.connect(camp.pan);
    { const lp=ctx.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=320;
      const g=ctx.createGain(); g.gain.value=0.55; loop(brown).connect(lp); lp.connect(g); g.connect(camp.g);
      const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=2800; bp.Q.value=0.6;
      const g2=ctx.createGain(); g2.gain.value=0.10; loop(pink).connect(bp); bp.connect(g2); g2.connect(camp.g); }
    camp.mus=ctx.createGain(); camp.mus.gain.value=0;
    { const hp=ctx.createBiquadFilter(); hp.type="highpass"; hp.frequency.value=320;
      const lp=ctx.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=4800;
      camp.musIn=ctx.createGain(); camp.musIn.gain.value=1; camp.musIn.connect(hp); hp.connect(lp); lp.connect(camp.mus); camp.mus.connect(camp.pan); }
    camp.vox=ctx.createGain(); camp.vox.gain.value=0; camp.vox.connect(camp.pan);
    // the radio: everything it plays goes in at radio.in, through a small
    // speaker's band, a little hiss, and a low-pass the garage's walls close
    radio.in=ctx.createGain(); radio.in.gain.value=1;
    { const hp=ctx.createBiquadFilter(); hp.type="highpass"; hp.frequency.value=280;
      const lp=ctx.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=3400;
      radio.wall=ctx.createBiquadFilter(); radio.wall.type="lowpass"; radio.wall.frequency.value=6000;
      radio.pan=ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
      radio.g=ctx.createGain(); radio.g.gain.value=0;
      radio.in.connect(hp); hp.connect(lp); lp.connect(radio.wall); radio.wall.connect(radio.pan); radio.pan.connect(radio.g); radio.g.connect(master);
      const st=ctx.createBiquadFilter(); st.type="bandpass"; st.frequency.value=2600; st.Q.value=0.6;
      const sg=ctx.createGain(); sg.gain.value=0.035; loop(noise(3,"white")).connect(st); st.connect(sg); sg.connect(radio.in);
      // the crowd at the ballgame, a wash that swells now and then
      radio.crowdF=ctx.createBiquadFilter(); radio.crowdF.type="bandpass"; radio.crowdF.frequency.value=900; radio.crowdF.Q.value=0.5;
      radio.crowd=ctx.createGain(); radio.crowd.gain.value=0;
      loop(pink).connect(radio.crowdF); radio.crowdF.connect(radio.crowd); radio.crowd.connect(radio.in); }
    // the mower: a big single at its idle or at work, and its deck's roar;
    // the blower: a two-stroke's whine, and the air
    eng.pan=ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); eng.pan.connect(outLP);
    eng.m=ctx.createGain(); eng.m.gain.value=0; eng.m.connect(eng.pan);
    { eng.mlp=ctx.createBiquadFilter(); eng.mlp.type="lowpass"; eng.mlp.frequency.value=520; eng.mlp.connect(eng.m); eng.mo=[];
      for(const [f,a2] of [[26,0.6],[52,0.45],[78,0.2],[104,0.1]]){ const o=ctx.createOscillator(); o.type="sawtooth"; o.frequency.value=f;
        const g=ctx.createGain(); g.gain.value=a2*0.35; o.connect(g); g.connect(eng.mlp); o.start(); eng.mo.push({o:o, f:f}); }
      const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=320; bp.Q.value=0.5;
      const g=ctx.createGain(); g.gain.value=0.5; loop(noise(4,"pink")).connect(bp); bp.connect(g); g.connect(eng.m); }
    eng.b=ctx.createGain(); eng.b.gain.value=0; eng.b.connect(eng.pan);
    { const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=1500; bp.Q.value=0.7; bp.connect(eng.b); eng.bo=[];
      for(const [f,a2,ty] of [[118,0.5,"sawtooth"],[236,0.3,"square"],[354,0.15,"sawtooth"]]){ const o=ctx.createOscillator(); o.type=ty; o.frequency.value=f;
        const g=ctx.createGain(); g.gain.value=a2*0.4; o.connect(g); g.connect(bp); o.start(); eng.bo.push({o:o, f:f}); }
      const hp=ctx.createBiquadFilter(); hp.type="highpass"; hp.frequency.value=1200;
      const g=ctx.createGain(); g.gain.value=0.6; loop(noise(4,"pink")).connect(hp); hp.connect(g); g.connect(eng.b); }
    fr.g=ctx.createGain(); fr.g.gain.value=0; fr.g.connect(master);
    { const lp=ctx.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=160; const g=ctx.createGain(); g.gain.value=0.5;
      loop(brown).connect(lp); lp.connect(g); g.connect(fr.g); }
    for(const [f,a,dst] of [[120,0.5,hum.g],[240,0.18,hum.g],[60,0.6,gen.g],[120,0.35,gen.g],[180,0.15,gen.g],[98,0.45,fr.g],[196,0.20,fr.g],[294,0.06,fr.g]]){
      const o=ctx.createOscillator(); o.type="sine"; o.frequency.value=f*(1+Math.random()*0.002);
      const g=ctx.createGain(); g.gain.value=a; o.connect(g); g.connect(dst); o.start();
    }
  }
  const _r=new T.Vector3();
  function update(dt, dark){
    if(!ctx || !enabled) return;
    if(ctx.state==="suspended") ctx.resume();
    const cam=camera.position, t=ctx.currentTime;
    const ZON=typeof ZOMBIE!=="undefined" && ZOMBIE.on;              // (zombie mode, 21: no birds, no dogs, nobody flushing, no trucks)
    const inside=indoorsAt(cam.x, cam.z, cam.y);
    outLP.frequency.setTargetAtTime(inside?700:16000, t, 0.15);
    outBus.gain.setTargetAtTime(inside?0.45:1, t, 0.15);
    // the car you are in: revs from its speed through five gears, falling back at each change
    if(car.g){
      const v=(typeof driving!=="undefined" && driving) ? driving.veh : null;
      if(!v){ car.g.gain.setTargetAtTime(0, t, 0.08); car.tyre.gain.setTargetAtTime(0, t, 0.08); car.wind.gain.setTargetAtTime(0, t, 0.08); car.sq.gain.setTargetAtTime(0, t, 0.05); car.rpm=0.1; car.gear=0; carHit=0; }
      else{
        const sp=Math.abs(v.vf), TOP=[9, 17, 26, 36, 50], th=Math.abs(v.throttle);
        if(sp>TOP[car.gear]*0.93 && car.gear<4) car.gear++; else if(car.gear>0 && sp<TOP[car.gear-1]*0.62) car.gear--;
        const want=v.anyGrounded ? clamp(0.12+0.88*sp/TOP[car.gear], 0.12, 1) : Math.min(1, car.rpm+0.3*th);     // (wheels off the ground: it races)
        car.rpm+=(want-car.rpm)*Math.min(1, dt*(want>car.rpm ? 5 : 9));
        const f=26+car.rpm*108;
        for(const q of car.osc) q.o.frequency.setTargetAtTime(f*q.m, t, 0.04);
        car.lp.frequency.setTargetAtTime(170+car.rpm*520+th*620, t, 0.06);
        car.g.gain.setTargetAtTime(0.030+0.050*th+0.022*car.rpm, t, 0.06);
        const kind=v.kind, on=v.anyGrounded ? 1 : 0, s1=Math.min(1, v.speed/40);
        car.tbp.frequency.setTargetAtTime(kind===1 ? 620+s1*500 : 300+s1*260, t, 0.1);
        car.tyre.gain.setTargetAtTime(on*s1*(kind===1 ? 0.11 : kind===2 ? 0.26 : 0.20), t, 0.1);
        car.wind.gain.setTargetAtTime(s1*s1*0.045, t, 0.2);
        // the squeal is paving's: on grass and gravel a slide is a hiss, which the tyres' own noise already is
        car.sq.gain.setTargetAtTime(on*(kind===1 ? v.slide*v.slide*0.07*(1-0.6*WEATHER.wet) : 0), t, 0.05);
        car.sqf.frequency.setTargetAtTime(1300+v.speed*14, t, 0.1);
        // and a knock against something solid: once, as it lands
        if(v.hit>carHit+1.2 && v.hit>1.5){ const k=Math.min(1, v.hit/14);
          tone("triangle", 110, 48, 0.16, 0.10+0.22*k, t, 0, master); burst(t, 0.09+0.1*k, 900, 0.7, 0.05+0.20*k, master); }
        carHit=v.hit;
      }
    }
    // the road: every vehicle contributes by distance, trucks double
    let L=0, px=0;
    camera.getWorldDirection(_r);
    const rx=-_r.z, rz=_r.x;                      // the camera's right, on the ground
    for(const v of TRAFFIC){
      if(!v.g.visible) continue;
      const dx=v.g.position.x-cam.x, dz=v.g.position.z-cam.z, d2=dx*dx+dz*dz;
      const w=(v.big?2.4:1)*(0.4+Math.min(1,v.speed/30)*0.6)/(1+d2/420);
      L+=w; px+=w*(dx*rx+dz*rz)/Math.sqrt(d2+1);
    }
    // and the steady wash of the interstate itself, nearer the closer you are
    const hd=Math.min(Math.abs(cam.x-HWY.nb), Math.abs(cam.x-HWY.sb));
    L+=0.10/(1+hd*hd/9000);
    const lv=Math.min(1, L*1.1);
    road.g.gain.setTargetAtTime(0.06+lv*0.75, t, 0.12);
    road.hg.gain.setTargetAtTime(lv*lv*0.30, t, 0.12);
    road.lp.frequency.setTargetAtTime(260+lv*1100, t, 0.15);
    if(road.pan.pan) road.pan.pan.setTargetAtTime(clamp(px/Math.max(L,1e-3),-0.85,0.85), t, 0.15);
    // wind follows the gust, and is louder in the trees
    const inWoods=smoothstep(-4, 12, Terrain.siteDist(cam.x, cam.z));
    wind.g.gain.setTargetAtTime((0.015+Wind.gust*0.10)*(0.5+inWoods*0.8), t, 0.3);
    wind.bp.frequency.setTargetAtTime(500+Wind.gust*600, t, 0.4);
    // the insects come in at dusk; fewer in October
    const nightLvl=smoothstep(0.35,0.8,dark)*(FOREST.isAutumn()?0.005:0.013);
    night.g.gain.setTargetAtTime(nightLvl, t, 0.8);
    if(nightLvl>0.0005){
      // the chirps, scheduled a little ahead: slower when it is cool
      const per=FOREST.isAutumn() ? 0.62 : 0.46;
      if(night.next<t) night.next=t+0.05;
      while(night.next<t+0.3){ const at=night.next;
        for(const v of night.voices){ const a0=at+v.lag+(Math.random()-0.5)*0.015, g=v.env.gain;
          g.setValueAtTime(0, a0); g.linearRampToValueAtTime(v.lvl, a0+0.025); g.setValueAtTime(v.lvl, a0+0.10); g.linearRampToValueAtTime(0, a0+0.16); }
        night.next+=per*(1+(Math.random()-0.5)*0.04); }
      // a katydid: ka-ty-did, or just ka-ty, from a random side
      night.katT-=dt;
      if(night.katT<=0){ night.katT=(FOREST.isAutumn()?7:2.5)+Math.random()*5;
        if(night.kat.pan) night.kat.pan.setValueAtTime(Math.random()*1.6-0.8, t);
        const f=3500+Math.random()*700, n=Math.random()<0.7?3:2, at=t+0.05, pk=0.35+Math.random()*0.4;
        for(let k=0;k<n;k++) burst(at+k*0.15, 0.06, f, 2.2, pk, night.kat); }
    }
    // (the tubes' hum is the rest area's and the shops'; a house on Lake Street has a fridge and a clock instead)
    const zn=zoneAt(cam.x, cam.z, cam.y), home=!!zn && /^No\. \d+ · /.test(zn);
    hum.g.gain.setTargetAtTime(inside && !home ? 0.010*GRID.bldg : 0, t, 0.2);
    if(fr.g) houseSound(dt, cam, home ? zn.slice(0, zn.indexOf("·")+2) : null);
    boil.g.gain.setTargetAtTime(typeof BOILERS!=="undefined" ? 0.11*BOILERS.roar : 0, t, 0.25);
    { const B=typeof BOAT!=="undefined" && BOAT ? BOAT : {x:0, z:0, running:false, rpm:0, speed:0}, bd=Math.hypot(cam.x-B.x, cam.z-B.z), on=B.running ? 1 : 0;
      obd.g.gain.setTargetAtTime(on*(0.05+0.10*B.rpm)/(1+bd*bd/400), t, 0.15);
      for(const q of obd.osc) q.o.frequency.setTargetAtTime(q.f*(1+B.rpm*2.2), t, 0.25);
      obd.lp.frequency.setTargetAtTime(380+B.rpm*900, t, 0.25);
      obd.w.gain.setTargetAtTime(Math.min(1, B.speed/8)*0.05/(1+bd*bd/300), t, 0.3); }
    let gd=1e9; for(const p of GEN_POS) gd=Math.min(gd, Math.hypot(cam.x-p.x, cam.z-p.z));
    // (and the transformers with no set by them: Edinboro's substation, 14s)
    let xd=gd; if(typeof HUM_POS!=="undefined") for(const p of HUM_POS) xd=Math.min(xd, Math.hypot(cam.x-p.x, cam.z-p.z));
    // the transformer's hum, and when the set is running, the set: loud close
    // to, and carrying across the site on a still night
    const rpm=Math.max(GRID.rpm, GRID.rpm2*0.8);
    gen.g.gain.setTargetAtTime(gd<=xd ? 0.03*(1+rpm*2.5)/(1+gd*gd/300) : 0.03/(1+xd*xd/300), t, 0.3);
    dsl.g.gain.setTargetAtTime(rpm*(GRID.rpm2>0.5?1.35:1)*0.30/(1+gd*gd/1600), t, 0.25);
    for(const q of dsl.osc) q.o.frequency.setTargetAtTime(q.f*(0.2+0.8*rpm), t, 0.4);
    dsl.lp.frequency.setTargetAtTime(220+rpm*260, t, 0.4);
    // the rain
    const rn=WEATHER.rain;
    rain.g.gain.setTargetAtTime(rn*(0.10+0.05*WEATHER.storm), t, 0.5);
    rain.roof.gain.setTargetAtTime(inside?rn*0.06:0, t, 0.4);
    // the halyard slapping the flagpole when the wind gets up
    const fd=Math.hypot(cam.x+17.4, cam.z-23.2);
    clankT-=dt*(0.3+Wind.gust*2.0);
    if(clankT<=0){ clankT=1.2+Math.random()*3.5;
      if(fd<70 && Wind.gust>0.25){ const v=0.05/(1+fd*fd/120), tt=ctx.currentTime+0.01;
        tone("sine", 1240, 1235, 0.5, v, tt, 0); tone("sine", 2930, 2925, 0.35, v*0.5, tt, 0);
        if(Math.random()<0.5){ tone("sine", 1240, 1235, 0.4, v*0.6, tt+0.14, 0); } } }
    // in the restrooms: somebody flushing, a dryer going
    flushT-=dt;
    if(flushT<=0){ flushT=14+Math.random()*30;
      if(zn && !ZON && /MEN'S ROOM|RESTROOM/.test(zn)) { if(Math.random()<0.6) flush(); else blip("dryer"); } }     // (a public restroom's, not a house's bedroom)
    // out on the road, now and then, a truck on its engine brake for the exit
    jakeT-=dt;
    if(jakeT<=0){ jakeT=50+Math.random()*120; if(!inside && !ZON) jake(); }
    // a dog in the pet area
    barkT-=dt;
    if(barkT<=0){ barkT=12+Math.random()*30;
      const w=(typeof PEOPLE!=="undefined") && PEOPLE.find(p=>p.dog && p.dog.g.visible);
      if(w && !ZON){ const d=Math.hypot(cam.x-w.dx, cam.z-w.dz); if(d<90) bark(0.06/(1+d*d/200)); } }
    // the old house: it creaks, settling, when you are inside it
    if(typeof HOUSE!=="undefined" && HOUSE.zone){ const Z=HOUSE.zone;
      if(cam.x>Z.x0 && cam.x<Z.x1 && cam.z>Z.z0 && cam.z<Z.z1 && cam.y>Z.y0 && cam.y<Z.y1){
        creakT-=dt; if(creakT<=0){ creakT=4+Math.random()*9; creak(); } } }
    // the reefer units in the truck lot
    let rd=1e9; if(typeof REEFERS!=="undefined") for(const p of REEFERS) rd=Math.min(rd, Math.hypot(cam.x-p.x, cam.z-p.z));
    reefer.g.gain.setTargetAtTime(0.05/(1+rd*rd/90), t, 0.4);
    // the camp: louder as you come in, from where it is
    if(typeof CAMP!=="undefined") campSound(dt, cam, rx, rz);
    // the garage's radio, and whatever engine is running on the grounds
    if(typeof GARAGE_RT!=="undefined") garageSound(dt, cam, rx, rz, zn);
    // birds: a call every second or two by day, more at the edge of the woods
    birdT-=dt;
    if(birdT<=0){
      const day=1-dark;
      birdT=(0.8+Math.random()*2.6)/Math.max(0.15, day*(0.6+inWoods));
      if(day>0.3 && !inside && !ZON) bird(Math.random());
    }
  }
  // in a house: the fridge's hum on the floor you are on, louder in the kitchen; the clock's tick when you are near it
  function houseSound(dt, cam, house){
    const t=ctx.currentTime, H=typeof LAKE_HOUSES!=="undefined" ? LAKE_HOUSES : null;
    let fd=1e9, cd=1e9;
    if(H && house){ for(const f of H.fridges) if(f.house===house && Math.abs(cam.y-f.y-1.6)<1.4) fd=Math.min(fd, Math.hypot(f.x-cam.x, f.z-cam.z));
      for(const c of H.clocks) if(c.house===house && Math.abs(cam.y-c.y)<1.6) cd=Math.min(cd, Math.hypot(c.x-cam.x, c.z-cam.z)); }
    frT-=dt; if(frT<=0){ frOn=!frOn; frT=frOn ? 30+Math.random()*40 : 15+Math.random()*30; }
    fr.g.gain.setTargetAtTime(fd<1e8 && frOn ? 0.014/(1+fd*fd/6) : 0, t, frOn ? 0.8 : 0.3);
    tickT-=dt;
    if(tickT<=0){ tickT=Math.max(0.2, tickT+1); tk=!tk;
      if(cd<6) burst(t+0.02, 0.005, tk ? 4200 : 3400, 6, 0.10/(1+cd*cd/1.2), master); } }
  /* ---- the camp ----------------------------------------------------------
     The fire is its roar and hiss, crackles (a few milliseconds of noise at
     a random pitch, a dozen a second) and now and then a pop. The music is
     a little four-chord loop on a phone speaker, scheduled a beat ahead.
     The voices are syllables: a buzz at a speaking pitch through two vowel
     formants, strung into phrases, never words; and when something is
     funny, everyone at once. */
  const SONGS=[{bpm:84, roots:[57,53,48,55], third:[60,57,52,59]},     // A minor, F, C, G
               {bpm:96, roots:[50,55,47,52], third:[53,59,50,55]}];    // D minor, G, B dim, E minor
  const hz=m=>440*Math.pow(2,(m-69)/12);
  function burst(at, dur, f, q, peak, dest){
    const s=ctx.createBufferSource(); s.buffer=_nb || (_nb=noise(0.5,"white"));
    const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=f; bp.Q.value=q;
    const g=ctx.createGain(); env(g, at, 0.001, peak, dur*0.3, dur);
    s.connect(bp); bp.connect(g); g.connect(dest||camp.g); s.start(at, Math.random()*0.4); s.stop(at+dur*2+0.05);
  }
  let _nb=null;
  function syllable(at, f0, dur, peak, vowel, dest){
    const o=ctx.createOscillator(); o.type="sawtooth";
    o.frequency.setValueAtTime(f0, at); o.frequency.linearRampToValueAtTime(f0*(0.9+Math.random()*0.25), at+dur);
    const g=ctx.createGain(); env(g, at, 0.015, peak, dur*0.5, dur*0.6);
    const F=vowel||[[730,1090],[530,1840],[300,2290],[570,840],[440,1020],[660,1720]][(Math.random()*6)|0];
    for(const [fc,q,a] of [[F[0],5,1],[F[1],8,0.6]]){
      const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=fc; bp.Q.value=q;
      const ga=ctx.createGain(); ga.gain.value=a; o.connect(bp); bp.connect(ga); ga.connect(g);
    }
    g.connect(dest||camp.vox); o.start(at); o.stop(at+dur*1.4+0.05);
  }
  const VOICES=[118, 205, 132, 222];
  function phrase(at, dest, voice, rate){
    const v=voice||VOICES[(Math.random()*VOICES.length)|0], n=3+((Math.random()*7)|0), k0=rate||1;
    let tt=at;
    for(let k=0;k<n;k++){ const d=(0.08+Math.random()*0.13)/k0; syllable(tt, v*(1+(Math.random()-0.4)*0.18)*(k===n-1?0.88:1), d, 0.5, null, dest); tt+=d+(0.03+Math.random()*0.06)/k0; }
    return tt;
  }
  /* ---- the garage ------------------------------------------------------
     The radio plays one of three things: country (a boom-chick in G with a
     steel guitar sliding over it, eight bars and then the DJ), AM talk (two
     voices, back and forth), or the Pirates (a man talking fast over a
     crowd that comes up now and then). It is heard properly in the garage,
     duller through its open doors, barely through shut ones; at night Terry
     has it turned down. The mower and the blower are where they are. */
  const RCHORD=[[43,[55,59,62]],[48,[55,60,64]],[50,[57,62,66]],[43,[55,59,62]]];
  // station 3, a record of a jazz trio (14w's listening room): ii-V-I in B flat and round again, a bar of each chord, the
  // bass walking it in quarters, the ride swung, the hi-hat on two and four, the piano comping the off-beats, and the
  // surface noise of the vinyl under it
  const JAZZ=[[48,[58,63,67,70]],[53,[57,63,65,69]],[46,[57,62,65,69]],[46,[57,62,65,69]],[55,[58,62,65,68]],[48,[58,63,67,70]],[53,[57,63,65,69]],[46,[57,62,65,69]]];
  // the radio that plays is the nearest: the garage's, or one on a kitchen counter on Lake Street (14o)
  // (and the brewery's speakers over its garden, 14r, playing out of doors)
  function nearRadio(cam){ let R=GARAGE_RT.radio, bd=R ? Math.hypot(R.x-cam.x, R.z-cam.z) : 1e9;
    if(typeof LAKE_HOUSES!=="undefined") for(const q of LAKE_HOUSES.radios){ const d=Math.hypot(q.x-cam.x, q.z-cam.z); if(d<bd){ bd=d; R=q; } }
    if(typeof BREWERY!=="undefined" && BREWERY.radio){ const q=BREWERY.radio, d=Math.hypot(q.x-cam.x, q.z-cam.z); if(d<bd){ bd=d; R=q; } }
    if(typeof RADIO_ST!=="undefined") for(const q of RADIO_ST.radios){ const d=Math.hypot(q.x-cam.x, q.z-cam.z, (q.y-cam.y)*2); if(d<bd){ bd=d; R=q; } }
    if(typeof WESTPARK!=="undefined" && WESTPARK.radios) for(const q of WESTPARK.radios){ const d=Math.hypot(q.x-cam.x, q.z-cam.z, (q.y-cam.y)*2); if(d<bd){ bd=d; R=q; } }
    if(typeof VELVET!=="undefined") for(const q of VELVET.radios){ const d=Math.hypot(q.x-cam.x, q.z-cam.z, (q.y-cam.y)*2); if(d<bd){ bd=d; R=q; } }
    if(typeof BOOKS!=="undefined") for(const q of BOOKS.radios){ const d=Math.hypot(q.x-cam.x, q.z-cam.z, (q.y-cam.y)*2); if(d<bd){ bd=d; R=q; } }
    if(typeof APTS!=="undefined") for(const q of APTS.radios){ const d=Math.hypot(q.x-cam.x, q.z-cam.z, (q.y-cam.y)*2); if(d<bd){ bd=d; R=q; } }
    if(typeof DIVE!=="undefined") for(const q of DIVE.radios){ const d=Math.hypot(q.x-cam.x, q.z-cam.z, (q.y-cam.y)*2); if(d<bd){ bd=d; R=q; } }
    if(typeof LIGHTHOUSE!=="undefined") for(const q of LIGHTHOUSE.radios){ const d=Math.hypot(q.x-cam.x, q.z-cam.z, (q.y-cam.y)*2); if(d<bd){ bd=d; R=q; } }
    if(typeof NORTHRD!=="undefined") for(const q of NORTHRD.radios){ const d=Math.hypot(q.x-cam.x, q.z-cam.z, (q.y-cam.y)*2); if(d<bd){ bd=d; R=q; } }
    return R; }
  function garageSound(dt, cam, rx, rz, zn){
    const t=ctx.currentTime, R=nearRadio(cam);
    if(R && radio.g){
      const dx=R.x-cam.x, dz=R.z-cam.z, d=Math.hypot(dx, dz, R.y-cam.y);
      let wall, lp;
      if(R.open){ wall=1; lp=4200; }
      else if(R.house){ const inR=zn===R.zone, inH=!!zn && zn.startsWith(R.house); wall=inR ? 1 : (inH ? 0.5 : 0.12); lp=inR ? 6000 : (inH ? 1500 : 450); }
      else { const inG=cam.x>GARAGE.x0 && cam.x<GARAGE.x1 && cam.z>GARAGE.z0 && cam.z<GARAGE.z1 && cam.y<(GARAGE.EV||4)+1.5;
        const open=!GARAGE_RT.doors.length || GARAGE_RT.doors[0].h<1.2;
        wall=inG ? 1 : (open ? 0.6 : 0.2); lp=inG ? 6000 : (open ? 1900 : 650); }
      // (a kitchen radio is turned down low, and one that is off is off; round 67: one on an area's supply cuts out
      //  while that area's power is under 0.3, 16b's GRID_AREAS)
      if(R._circ===undefined) R._circ=typeof gridAreaAt==="function" ? gridAreaAt(R.x, R.z) : null;
      const dead=R._circ && GRID[R._circ]<0.3;
      radio.g.gain.setTargetAtTime(R.station<0 || dead ? 0 : (R.low?0.4:1)*(R.vol || (R.house ? 0.45 : 1))*0.075*wall/(1+d*d/(R.reach||22)), t, 0.3);
      radio.wall.frequency.setTargetAtTime(lp, t, 0.3);
      if(radio.pan.pan) radio.pan.pan.setTargetAtTime(clamp((dx*rx+dz*rz)/Math.max(d,1), -0.7, 0.7)*smoothstep(1,4,d), t, 0.2);
      radio.crowd.gain.setTargetAtTime(R.station===2 ? 0.10 : 0, t, 0.6);
      if(d<45 && R.station>=0){
        if(R.station===0){
          // country, scheduled a sixteenth at a time; after eight bars, the DJ
          const st=60/104/4;
          if(!rBeat || rBeat.next<t || rBeat.st!==0) rBeat={next:t+0.05, i:0, st:0};
          while(rBeat.next<t+0.25){
            const at=rBeat.next, i=rBeat.i%160, s=i%16, barN=Math.floor(i/16);
            if(barN<8){ const [root,ch]=RCHORD[barN%4];
              if(s===0) tone("triangle", hz(root), null, st*3.2, 0.55, at, undefined, radio.in);
              if(s===8) tone("triangle", hz(root+7), null, st*3.2, 0.5, at, undefined, radio.in);
              if(s===4||s===12) for(const m of ch) tone("sawtooth", hz(m), null, st*1.2, 0.05, at+(m-ch[0])*0.004, undefined, radio.in);
              if(s===4||s===12) burst(at, 0.05, 2600, 1.2, 0.25, radio.in);
              if(s===2 && barN%2===0) tone("sine", hz(ch[2]+12)*0.96, hz(ch[2]+12), st*6, 0.10, at, undefined, radio.in);
              if(s===10) tone("sine", hz(ch[1]+12), hz(ch[0]+12), st*5, 0.07, at, undefined, radio.in);
            }else if(s===0 && (barN===8||barN===9)) phrase(at, radio.in, 108, 1.1);
            rBeat.next+=st; rBeat.i++;
          }
        }else if(R.station===3){
          // swung eighths at 132: the first of each pair two thirds of the beat, the second a third
          const bt=60/132;
          if(!rBeat || rBeat.next<t || rBeat.st!==3) rBeat={next:t+0.05, i:0, st:3};
          while(rBeat.next<t+0.3){
            const at=rBeat.next, i=rBeat.i%64, e=i%8, barN=Math.floor(i/8), beat=Math.floor(e/2), off=e%2;
            const [root, ch]=JAZZ[barN];
            if(!off){
              // the bass: root on one, then a walk toward the next bar's root
              const nxt=JAZZ[(barN+1)%8][0], walk=[root, root+4, root+7, nxt+(nxt>root ? -1 : 1)][beat];
              tone("triangle", hz(walk-12), null, bt*0.82, 0.42, at, undefined, radio.in); tone("sine", hz(walk), null, bt*0.5, 0.10, at, undefined, radio.in);
              burst(at, 0.16, 6800, 2.2, 0.08, radio.in);                                           // the ride
              if(beat===1 || beat===3) burst(at, 0.035, 3400, 1.0, 0.10, radio.in);                   // the hat, two and four
            }else{
              if(beat===1 || beat===3) burst(at, 0.10, 6800, 2.2, 0.05, radio.in);                    // the skip of the ride
              // the piano: a short rootless voicing on the and of two, now and then on the and of four too
              if(beat===1 || (beat===3 && (barN%2))) for(const m of ch) tone("sine", hz(m), null, bt*0.45, 0.045, at+(m-ch[0])*0.003, undefined, radio.in);
            }
            rBeat.next+=off ? bt/3 : bt*2/3; rBeat.i++;
          }
          // the record's surface: a tick now and then
          if(Math.random()<dt*6) burst(t+Math.random()*0.05, 0.003+Math.random()*0.006, 2000+Math.random()*4000, 1.5, 0.05+Math.random()*0.08, radio.in);
        }else{
          rBeat=null;
          rTalkT-=dt;
          if(rTalkT<=0){
            if(R.station===1){ const end=phrase(t+0.05, radio.in, Math.random()<0.5?112:198, 1.0); rTalkT=(end-t)+0.25+Math.random()*0.9; }
            else { const end=phrase(t+0.05, radio.in, 124, 1.45); rTalkT=(end-t)+0.1+Math.random()*0.4; }
          }
          if(R.station===2){ rSwellT-=dt;
            if(rSwellT<=0){ rSwellT=10+Math.random()*25; radio.crowd.gain.setTargetAtTime(0.32, t, 0.4); radio.crowd.gain.setTargetAtTime(0.10, t+2.2, 1.2); } }
        }
      }
    }
    const E=GARAGE_RT.engine;
    let mv=0, bv=0, ex=0, ez=0;
    if(E && E.on!==false){ ex=E.x; ez=E.z; const d=Math.hypot(ex-cam.x, ez-cam.z);
      if(E.kind==="mower") mv=(0.07+0.05*(E.load||0))/(1+d*d/160);
      else if(E.kind==="blower" && E.on) bv=0.10/(1+d*d/110); }
    eng.m.gain.setTargetAtTime(mv, t, 0.3); eng.b.gain.setTargetAtTime(bv, t, 0.25);
    if(E){ const load=E.load||0; for(const q of eng.mo) q.o.frequency.setTargetAtTime(q.f*(0.85+load*0.25), t, 0.4);
      for(const q of eng.bo) q.o.frequency.setTargetAtTime(q.f*(0.95+Math.sin(t*0.7)*0.04), t, 0.2);
      const dx=ex-cam.x, dz=ez-cam.z, d=Math.hypot(dx,dz);
      if(eng.pan.pan) eng.pan.pan.setTargetAtTime(clamp((dx*rx+dz*rz)/Math.max(d,1), -0.8, 0.8), t, 0.2); }
  }
  function campLaugh(){
    if(!ctx || !enabled || !camp.vox) return;
    const t0=ctx.currentTime+0.05;
    for(let w=0; w<3; w++){ const v=VOICES[(w+((Math.random()*2)|0))%4]*1.15; let tt=t0+w*0.11+Math.random()*0.1;
      for(let k=0;k<4+((Math.random()*3)|0);k++){ syllable(tt, v*(1.15-k*0.05), 0.085, 0.65, [760,1250]); burst(tt, 0.06, 1800, 0.8, 0.10, camp.vox); tt+=0.15+Math.random()*0.03; } }
  }
  function campPop(){
    if(!ctx || !enabled || !camp.g) return;
    const t0=ctx.currentTime+0.01;
    burst(t0, 0.025, 1400, 0.7, 1.6); burst(t0+0.03, 0.012, 3200, 1.5, 0.8); burst(t0+0.07, 0.01, 2500, 1.2, 0.6);
  }
  function campSound(dt, cam, rx, rz){
    const t=ctx.currentTime, dx=CAMP.x-cam.x, dz=CAMP.z-cam.z, d=Math.hypot(dx,dz);
    const near=1/(1+d*d/36);
    if(camp.pan.pan) camp.pan.pan.setTargetAtTime(clamp((dx*rx+dz*rz)/Math.max(d,1), -0.8, 0.8)*smoothstep(1,4,d), t, 0.2);
    const here=BACKWOODS.present?1:0, burn=BACKWOODS.burn===undefined?1:BACKWOODS.burn;   // nobody there: no music, no talk, a low fire
    camp.g.gain.setTargetAtTime(0.16*near*(0.35+0.65*burn), t, 0.3);
    camp.mus.gain.setTargetAtTime(here*0.05/(1+d*d/110), t, 0.4);
    camp.vox.gain.setTargetAtTime(here*0.045/(1+d*d/60), t, 0.4);
    if(d>110){ beat=null; return; }
    // crackle
    crackT-=dt;
    while(crackT<=0){ crackT+=0.02+Math.random()*0.12;
      burst(t+Math.random()*0.05, 0.004+Math.random()*0.016, 1200+Math.random()*5200, 1+Math.random()*3, 0.25+Math.random()*0.55); }
    // the music, scheduled ahead a sixteenth at a time
    const S=SONGS[song], st=60/S.bpm/4;
    if(!beat || beat.next<t) beat={next:t+0.05, i:0};
    while(beat.next<t+0.25){
      const at=beat.next, i=beat.i%64, barN=Math.floor(i/16), s=i%16, root=S.roots[barN], third=S.third[barN];
      if(s===0 || s===8 || s===11) { tone("sine", 110, 48, 0.16, 0.9, at, undefined, camp.musIn); }              // kick
      if(s===4 || s===12) burst(at, 0.09, 1900, 0.9, 0.8, camp.musIn);                                         // snare
      if(s%2===0) burst(at, 0.025, 7500, 2, 0.18, camp.musIn);                                                 // hat
      if(s===0 || s===6 || s===10) tone("triangle", hz(root-12), null, st*3, 0.55, at, undefined, camp.musIn);   // bass
      if(s===2 || s===10) for(const m of [root, third, root+7]) tone("square", hz(m+12), null, st*2.5, 0.07, at, undefined, camp.musIn);
      if(s%4===3) tone("sine", hz([root,third,root+7,third+12][(i>>2)%4]+12), null, st*1.5, 0.12, at, undefined, camp.musIn);
      beat.next+=st; beat.i++;
    }
    // talk
    voiceT-=dt;
    if(voiceT<=0){ voiceT=1.2+Math.random()*4.5; if(d<70 && BACKWOODS.present) phrase(t+0.05); }
  }
  function env(g, t, a, peak, hold, rel){
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t+a);
    g.gain.setValueAtTime(peak, t+a+hold); g.gain.exponentialRampToValueAtTime(0.0001, t+a+hold+rel);
  }
  function tone(type, f0, f1, dur, peak, at, pan, dest){
    const o=ctx.createOscillator(), g=ctx.createGain(); o.type=type;
    o.frequency.setValueAtTime(f0, at); if(f1) o.frequency.exponentialRampToValueAtTime(f1, at+dur);
    env(g, at, 0.01, peak, dur*0.6, dur*0.5);
    let n=g;
    if(ctx.createStereoPanner && pan!==undefined){ const p=ctx.createStereoPanner(); p.pan.value=pan; g.connect(p); n=p; }
    o.connect(g); n.connect(dest||outLP); o.start(at); o.stop(at+dur*1.3+0.05);
  }
  function bird(r){
    const t=ctx.currentTime+0.02, pan=Math.random()*1.6-0.8, v=0.010+Math.random()*0.012;
    if(r<0.35){                                    // a cardinal: slurred whistles, cheer cheer cheer
      const n=3+((Math.random()*3)|0);
      for(let k=0;k<n;k++) tone("sine", 3600, 2100, 0.16, v, t+k*0.22, pan);
    }else if(r<0.6){                               // a chickadee: fee-bee
      tone("sine", 3900, 3850, 0.32, v*0.8, t, pan); tone("sine", 3250, 3200, 0.36, v*0.8, t+0.42, pan);
    }else if(r<0.85){                              // the wood thrush, in the woods: a flute and a trill
      const base=1600+Math.random()*900;
      tone("sine", base, base*1.02, 0.18, v*0.9, t, pan);
      tone("sine", base*1.5, base*1.48, 0.14, v*0.7, t+0.2, pan);
      for(let k=0;k<6;k++) tone("triangle", base*2.2+(k%2)*300, null, 0.04, v*0.5, t+0.38+k*0.045, pan);
    }else{                                         // a crow, a long way off
      for(let k=0;k<2+((Math.random()*2)|0);k++) tone("sawtooth", 520, 380, 0.22, v*0.35, t+k*0.36, pan);
    }
  }
  function flush(x, z){
    if(!ctx || !enabled) return;
    let vol=1;
    if(x!==undefined){ const d=Math.hypot(camera.position.x-x, camera.position.z-z); vol=1/(1+d*d/40);
      if(!indoorsAt(camera.position.x, camera.position.z, camera.position.y)) vol*=0.15; }
    if(vol<0.01) return;
    const tt=ctx.currentTime+0.05, s=ctx.createBufferSource(); s.buffer=noise(4,"pink");
    const f=ctx.createBiquadFilter(); f.type="bandpass"; f.Q.value=0.8;
    f.frequency.setValueAtTime(600,tt); f.frequency.linearRampToValueAtTime(1600,tt+0.6); f.frequency.exponentialRampToValueAtTime(380,tt+3.6);
    const g=ctx.createGain(); env(g,tt,0.08,0.22*vol,1.6,1.8); s.connect(f); f.connect(g); g.connect(master); s.start(tt);
    tone("sine", 70, 50, 0.3, 0.05*vol, tt, 0, master);
  }
  // a board taking weight somewhere: a slow, rough, falling squeal
  function creak(){
    const tt=ctx.currentTime+0.05, dur=0.4+Math.random()*0.7, f=180+Math.random()*220;
    const o=ctx.createOscillator(); o.type="sawtooth"; o.frequency.setValueAtTime(f,tt); o.frequency.linearRampToValueAtTime(f*(0.7+Math.random()*0.2),tt+dur);
    const am=ctx.createGain(); am.gain.value=0.5; const lfo=ctx.createOscillator(); lfo.type="square"; lfo.frequency.value=18+Math.random()*30;
    const lg=ctx.createGain(); lg.gain.value=0.5; lfo.connect(lg); lg.connect(am.gain);
    const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=f*2.2; bp.Q.value=3;
    const g=ctx.createGain(); env(g,tt,0.05,0.025,dur*0.6,dur*0.4);
    let n=g; if(ctx.createStereoPanner){ const p=ctx.createStereoPanner(); p.pan.value=Math.random()*1.6-0.8; g.connect(p); n=p; }
    o.connect(am); am.connect(bp); bp.connect(g); n.connect(master);
    o.start(tt); lfo.start(tt); o.stop(tt+dur+0.1); lfo.stop(tt+dur+0.1);
  }
  function jake(){
    const tt=ctx.currentTime+0.05, dur=1.6+Math.random()*1.4;
    const o=ctx.createOscillator(); o.type="sawtooth"; o.frequency.setValueAtTime(48,tt); o.frequency.linearRampToValueAtTime(34,tt+dur);
    const am=ctx.createGain(); am.gain.value=0.5; const lfo=ctx.createOscillator(); lfo.type="square"; lfo.frequency.value=22;
    const lg=ctx.createGain(); lg.gain.value=0.5; lfo.connect(lg); lg.connect(am.gain);
    const lp=ctx.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=420;
    const g=ctx.createGain(); env(g,tt,0.25,0.05,dur-0.5,0.6);
    let n=g; if(ctx.createStereoPanner){ const p=ctx.createStereoPanner(); p.pan.value=-0.6; g.connect(p); n=p; }
    o.connect(am); am.connect(lp); lp.connect(g); n.connect(outLP);
    o.start(tt); lfo.start(tt); o.stop(tt+dur+0.8); lfo.stop(tt+dur+0.8);
  }
  function bark(v){
    const tt=ctx.currentTime+0.02, n=1+((Math.random()*3)|0);
    for(let k=0;k<n;k++){ const at=tt+k*0.32;
      tone("sawtooth", 520, 360, 0.12, v*0.6, at, 0.3);
      const s=ctx.createBufferSource(); s.buffer=noise(0.15,"white"); const f=ctx.createBiquadFilter(); f.type="bandpass"; f.frequency.value=900; f.Q.value=2;
      const g=ctx.createGain(); env(g,at,0.005,v,0.04,0.08); s.connect(f); f.connect(g); g.connect(outLP); s.start(at); }
  }
  // one-shots, from the things you press E at; x,z set where it comes from
  function blip(kind, x, z){
    if(!ctx || !enabled) return;
    const t=ctx.currentTime+0.01;
    let vol=1;
    if(x!==undefined){ const d=Math.hypot(camera.position.x-x, camera.position.z-z); vol=1/(1+d*d/80); }
    if(kind==="clunk"){
      tone("sine", 140, 50, 0.25, 0.25*vol, t, 0, master);
      const s=ctx.createBufferSource(); s.buffer=noise(0.3,"white"); const f=ctx.createBiquadFilter();
      f.type="lowpass"; f.frequency.value=900; const g=ctx.createGain(); env(g,t,0.005,0.15*vol,0.03,0.2);
      s.connect(f); f.connect(g); g.connect(master); s.start(t);
    }else if(kind==="dryer"){
      const s=ctx.createBufferSource(); s.buffer=noise(3.2,"pink"); const f=ctx.createBiquadFilter();
      f.type="bandpass"; f.frequency.value=1400; f.Q.value=0.6; const g=ctx.createGain();
      env(g,t,0.25,0.35*vol,2.2,0.6); s.connect(f); f.connect(g); g.connect(master); s.start(t);
      tone("sawtooth", 210, 230, 3.0, 0.02*vol, t, 0, master);
    }else if(kind==="tone"){
      tone("sine", 350, null, 2.2, 0.06*vol, t, 0, master); tone("sine", 440, null, 2.2, 0.06*vol, t, 0, master);
    }else if(kind==="horn"){
      tone("square", 410, null, 0.45, 0.05*vol, t); tone("square", 515, null, 0.45, 0.05*vol, t);
    }else if(kind==="door"){
      tone("sine", 95, 55, 0.18, 0.22*vol, t, 0);
      const s=ctx.createBufferSource(); s.buffer=noise(0.2,"white"); const f=ctx.createBiquadFilter();
      f.type="bandpass"; f.frequency.value=1800; f.Q.value=1.2; const g=ctx.createGain(); env(g,t,0.002,0.10*vol,0.01,0.08);
      s.connect(f); f.connect(g); g.connect(outLP); s.start(t);
    }else if(kind==="coin"){                       // a quarter going down the chute
      tone("sine", 2200, 2150, 0.12, 0.05*vol, t, 0, master); tone("sine", 3300, 3260, 0.10, 0.03*vol, t+0.05, 0, master);
      tone("sine", 1600, 1580, 0.08, 0.03*vol, t+0.16, 0, master);
    }else if(kind==="coins"){                      // change into the cup
      for(let k=0;k<4;k++) tone("sine", 2400+Math.random()*900, null, 0.09, 0.035*vol, t+k*0.07+Math.random()*0.03, 0, master);
    }else if(kind==="bill"||kind==="whirr"){       // a little motor: the bill acceptor, the coil
      const d2=kind==="bill"?0.8:1.2;
      tone("sawtooth", kind==="bill"?180:95, kind==="bill"?160:90, d2, 0.035*vol, t, 0, master);
      tone("square", kind==="bill"?360:190, null, d2, 0.010*vol, t, 0, master);
    }else if(kind==="thump"){                      // a shoulder into the cabinet
      tone("sine", 70, 40, 0.30, 0.28*vol, t, 0, master); tone("triangle", 180, 90, 0.18, 0.08*vol, t, 0, master);
      const s=ctx.createBufferSource(); s.buffer=noise(0.3,"white"); const f=ctx.createBiquadFilter();
      f.type="lowpass"; f.frequency.value=500; const g=ctx.createGain(); env(g,t,0.004,0.12*vol,0.04,0.2);
      s.connect(f); f.connect(g); g.connect(master); s.start(t);
    }else if(kind==="gurgle"||kind==="pour"){     // a coffee maker's gurgle and hiss; coffee running into a cup
      const long=kind==="gurgle", dur=long?3.2:1.4;
      const s2=ctx.createBufferSource(); s2.buffer=noise(dur+0.2,"pink"); const f=ctx.createBiquadFilter(); f.type="bandpass";
      f.frequency.value=long?700:1400; f.Q.value=long?1.4:0.9; const g=ctx.createGain(); env(g,t,0.15,(long?0.10:0.07)*vol,dur*0.7,dur*0.3);
      const am=ctx.createGain(); am.gain.value=0.5; const lfo=ctx.createOscillator(); lfo.frequency.value=long?7:18; const lg=ctx.createGain(); lg.gain.value=0.5;
      lfo.connect(lg); lg.connect(am.gain); s2.connect(f); f.connect(am); am.connect(g); g.connect(master); s2.start(t); lfo.start(t); lfo.stop(t+dur+0.3);
      if(long) for(let k=0;k<6;k++) tone("sine", 260+Math.random()*180, 180, 0.08, 0.025*vol, t+0.4+k*0.42+Math.random()*0.2, 0, master);
    }else if(kind==="latch"||kind==="slam"){      // a trailer's lock rods: the cams letting go; a door leaf home on its stop
      const n=kind==="latch"?2:1;
      for(let k=0;k<n;k++){ const at=t+k*0.34;
        tone("sine", 820, 760, 0.16, 0.05*vol, at, 0, master); tone("sine", 1310, 1270, 0.10, 0.03*vol, at, 0, master);
        const s=ctx.createBufferSource(); s.buffer=noise(0.25,"white"); const f=ctx.createBiquadFilter();
        f.type="bandpass"; f.frequency.value=kind==="latch"?2600:900; f.Q.value=1.1; const g=ctx.createGain(); env(g,at,0.002,0.12*vol,0.02,0.16);
        s.connect(f); f.connect(g); g.connect(master); s.start(at); }
      if(kind==="slam") tone("sine", 75, 45, 0.35, 0.22*vol, t, 0, master);
    }else if(kind==="hinge"){                      // a big hinge turning, dry
      const dur=0.35+Math.random()*0.3, f0=320+Math.random()*160;
      const o=ctx.createOscillator(); o.type="sawtooth"; o.frequency.setValueAtTime(f0,t); o.frequency.linearRampToValueAtTime(f0*0.8,t+dur);
      const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=f0*2.4; bp.Q.value=4;
      const g=ctx.createGain(); env(g,t,0.04,0.018*vol,dur*0.6,dur*0.4); o.connect(bp); bp.connect(g); g.connect(master); o.start(t); o.stop(t+dur+0.05);
    }else if(kind==="whoosh"){                     // a dart leaving the hand
      const s=ctx.createBufferSource(); s.buffer=noise(0.25,"white"); const f=ctx.createBiquadFilter(); f.type="bandpass";
      f.frequency.setValueAtTime(1800,t); f.frequency.exponentialRampToValueAtTime(700,t+0.2); f.Q.value=0.8;
      const g=ctx.createGain(); env(g,t,0.01,0.05*vol,0.05,0.12); s.connect(f); f.connect(g); g.connect(master); s.start(t);
    }else if(kind==="dart"){                       // into the sisal: a short dull thock
      tone("sine", 210, 120, 0.09, 0.16*vol, t, 0, master); tone("triangle", 900, 500, 0.03, 0.05*vol, t, 0, master);
      const s=ctx.createBufferSource(); s.buffer=noise(0.08,"white"); const f=ctx.createBiquadFilter(); f.type="lowpass"; f.frequency.value=1600;
      const g=ctx.createGain(); env(g,t,0.001,0.10*vol,0.01,0.05); s.connect(f); f.connect(g); g.connect(master); s.start(t);
    }else if(kind==="swish"){                     // a ball through a net: the cords' soft rip, falling in pitch
      const s=ctx.createBufferSource(); s.buffer=noise(0.4,"white"); const f=ctx.createBiquadFilter(); f.type="bandpass";
      f.frequency.setValueAtTime(3200,t); f.frequency.exponentialRampToValueAtTime(1100,t+0.28); f.Q.value=1.6;
      const g=ctx.createGain(); env(g,t,0.015,0.11*vol,0.08,0.22); s.connect(f); f.connect(g); g.connect(master); s.start(t);
    }else if(kind==="chains" || kind==="chainsoft"){  // a disc into a basket's chains (18i): a shower of little links ringing
      const k=kind==="chains" ? 1 : 0.45;
      for(let i=0;i<14;i++){ const at=t+Math.random()*0.35*k+i*0.012, f=2200+Math.random()*3600;
        tone(Math.random()<0.5 ? "triangle" : "sine", f, f*0.985, 0.10+Math.random()*0.12, (0.010+Math.random()*0.014)*vol*k, at, (Math.random()-0.5)*0.6, master); }
      const s=ctx.createBufferSource(); s.buffer=noise(0.6,"white"); const f=ctx.createBiquadFilter();
      f.type="bandpass"; f.frequency.value=6200; f.Q.value=1.4; const g=ctx.createGain(); env(g,t,0.004,0.05*vol*k,0.08,0.35);
      s.connect(f); f.connect(g); g.connect(master); s.start(t);
    }else if(kind==="bagboard"){                  // a cornhole bag onto the board (14r): a flat thud with the plywood's knock
      tone("sine", 110, 70, 0.16, 0.20*vol, t, 0, master); tone("triangle", 330, 240, 0.07, 0.05*vol, t, 0, master);
      const s=ctx.createBufferSource(); s.buffer=noise(0.2,"pink"); const f=ctx.createBiquadFilter();
      f.type="lowpass"; f.frequency.value=1400; const g=ctx.createGain(); env(g,t,0.002,0.14*vol,0.02,0.10);
      s.connect(f); f.connect(g); g.connect(master); s.start(t);
    }else if(kind==="baghole"){                   // and through the hole: a soft drop into the box, and the crowd's cheer is the player's own
      tone("sine", 160, 60, 0.22, 0.16*vol, t+0.06, 0, master);
      const s=ctx.createBufferSource(); s.buffer=noise(0.4,"pink"); const f=ctx.createBiquadFilter();
      f.type="lowpass"; f.frequency.value=600; const g=ctx.createGain(); env(g,t+0.05,0.004,0.16*vol,0.05,0.25);
      s.connect(f); f.connect(g); g.connect(master); s.start(t);
    }else if(kind==="bark"||kind==="yip"){        // a dog at the dog park (14t): a woof or two, a little one's yip
      const big=kind==="bark", n=1+(Math.random()<0.6 ? 1 : 0), f0=(big ? 340 : 820)*(0.9+Math.random()*0.2);
      for(let i=0;i<n;i++){ const at=t+i*(big ? 0.26 : 0.16);
        tone("sawtooth", f0*1.25, f0*0.72, big ? 0.13 : 0.08, (big ? 0.045 : 0.03)*vol, at, 0, master); tone("sine", f0*0.5, f0*0.35, big ? 0.12 : 0.06, 0.07*vol, at, 0, master);
        const s=ctx.createBufferSource(); s.buffer=noise(0.15,"white"); const f=ctx.createBiquadFilter(); f.type="bandpass"; f.frequency.value=f0*2; f.Q.value=1.4;
        const g=ctx.createGain(); env(g,at,0.004,0.10*vol,0.03,0.07); s.connect(f); f.connect(g); g.connect(master); s.start(at); }
    }else if(kind==="rim"){                       // off the steel of a rim: a short clang with a ring to it
      tone("triangle", 610, 590, 0.35, 0.07*vol, t, 0, master); tone("sine", 1480, 1440, 0.22, 0.03*vol, t, 0, master);
      tone("sine", 140, 90, 0.10, 0.10*vol, t, 0, master);
    }else if(kind.startsWith("march")){            // the invaders' four-note bass, one note a step
      const f=[98,87,78,73][+kind.slice(5)||0]; tone("square", f, f*0.92, 0.09, 0.05*vol, t, 0, master);
    }else if(kind==="zap"){                       // the cannon's shot
      tone("square", 1250, 380, 0.14, 0.025*vol, t, 0, master);
    }else if(kind==="invhit"){                    // a hit that did not kill
      tone("square", 520, 300, 0.07, 0.025*vol, t, 0, master);
    }else if(kind==="invkill"||kind==="boom"){    // an invader going, and the cannon going
      const long=kind==="boom", s=ctx.createBufferSource(); s.buffer=noise(long?1.0:0.3,"white"); const f=ctx.createBiquadFilter();
      f.type="lowpass"; f.frequency.setValueAtTime(long?2400:3800,t); f.frequency.exponentialRampToValueAtTime(long?160:600,t+(long?0.9:0.25));
      const g=ctx.createGain(); env(g,t,0.004,(long?0.12:0.06)*vol,0.04,long?0.85:0.22); s.connect(f); f.connect(g); g.connect(master); s.start(t);
    }else if(kind==="paddle"){                    // the arcade's other three (18g): the ball off the bat,
      tone("square", 520, null, 0.05, 0.025*vol, t, 0, master);
    }else if(kind==="wall"){                      //  off a wall,
      tone("square", 330, null, 0.04, 0.018*vol, t, 0, master);
    }else if(kind==="brick"){                     //  through a brick
      tone("square", 880, 700, 0.07, 0.024*vol, t, 0, master);
    }else if(kind==="chomp0"||kind==="chomp1"){   // the muncher's two-note chew, a dot at a time
      const up=kind==="chomp0"; tone("triangle", up?260:480, up?480:260, 0.08, 0.05*vol, t, 0, master);
    }else if(kind==="suds"){                      // Suds Patrol (18n): a bubble blown
      tone("sine", 420, 980, 0.12, 0.035*vol, t, 0, master);
    }else if(kind==="pop"){                       // a bubble popped
      tone("square", 1300, 300, 0.06, 0.03*vol, t, 0, master);
    }else if(kind==="hop"){                       // a jump
      tone("square", 260, 620, 0.10, 0.022*vol, t, 0, master);
    }else if(kind==="nab"){                       // a bug caught in one
      tone("triangle", 600, 1200, 0.16, 0.04*vol, t, 0, master); tone("triangle", 900, 1800, 0.12, 0.03*vol, t+0.08, 0, master);
    }else if(kind==="snack"){                     // a snack picked up
      tone("square", 880, null, 0.05, 0.025*vol, t, 0, master); tone("square", 1320, null, 0.08, 0.025*vol, t+0.05, 0, master);
    }else if(kind==="pellet"){                    // a power pellet
      tone("square", 200, 900, 0.22, 0.03*vol, t, 0, master);
    }else if(kind==="eatghost"){                  // a blue ghost eaten
      tone("sawtooth", 300, 1600, 0.28, 0.025*vol, t, 0, master);
    }else if(kind==="die"){                       // caught: down and down, then the two pops
      tone("square", 900, 90, 1.1, 0.03*vol, t, 0, master);
      tone("square", 160, 120, 0.08, 0.03*vol, t+1.2, 0, master); tone("square", 160, 120, 0.08, 0.03*vol, t+1.36, 0, master);
    }else if(kind==="rotate"){                    // a piece turned,
      tone("square", 1100, null, 0.025, 0.014*vol, t, 0, master);
    }else if(kind==="lock"){                      //  set down,
      tone("square", 150, 110, 0.07, 0.03*vol, t, 0, master);
    }else if(kind==="line"){                      //  and a row of them gone
      [523, 659, 784, 1046].forEach((f,i)=>tone("square", f, null, 0.07, 0.022*vol, t+i*0.05, 0, master));
    }else if(kind==="jingle"){                    // the start of a game, and a win
      [392, 523, 659, 784, 659, 784].forEach((f,i)=>tone("square", f, null, 0.09, 0.022*vol, t+i*0.09, 0, master));
    }else if(kind==="drip"){                      // the sub-basement (12d): water off a pipe into standing water,
      const f0=1300+Math.random()*900; tone("sine", f0, f0*1.9, 0.06, 0.05*vol, t, 0, master);
      tone("sine", f0*0.5, f0*0.7, 0.10, 0.02*vol, t+0.02, 0, master);
    }else if(kind==="knock"){                     //  three slow knocks on steel from the far side of a door,
      for(let k=0;k<3;k++){ const at=t+0.9+k*0.62; tone("sine", 92, 60, 0.22, 0.30*vol, at, 0, master); tone("triangle", 240, 150, 0.08, 0.06*vol, at, 0, master);
        const s=ctx.createBufferSource(); s.buffer=noise(0.12,"white"); const f=ctx.createBiquadFilter(); f.type="lowpass"; f.frequency.value=700;
        const g=ctx.createGain(); env(g,at,0.002,0.10*vol,0.02,0.08); s.connect(f); f.connect(g); g.connect(master); s.start(at); }
    }else if(kind==="static"){                    //  and a radio with nothing on it
      const s=ctx.createBufferSource(); s.buffer=noise(2.6,"white"); const f=ctx.createBiquadFilter(); f.type="bandpass"; f.frequency.value=2200; f.Q.value=0.5;
      const g=ctx.createGain(); env(g,t,0.05,0.05*vol,1.9,0.5); s.connect(f); f.connect(g); g.connect(master); s.start(t);
      tone("sine", 620, 600, 1.4, 0.006*vol, t+0.6, 0, master);
    }else if(kind==="ding"){                      // an elevator's hall chime (14md): two soft notes, the second lower
      tone("sine", 1318.5, 1318.5, 1.1, 0.10*vol, t, 0, master); tone("sine", 2637, 2637, 0.4, 0.015*vol, t, 0, master);
      tone("sine", 1046.5, 1046.5, 1.5, 0.10*vol, t+0.42, 0, master); tone("sine", 2093, 2093, 0.5, 0.015*vol, t+0.42, 0, master);
    }else if(kind==="bell"){                      // the chapel's bell (14l): a strike, its partials dying slowly, and again
      for(const at of [t, t+2.2]) [[1,0.10],[2.0,0.05],[2.4,0.04],[3.0,0.025],[4.2,0.012]].forEach(([m,a])=>tone("sine", 196*m, 196*m*0.998, 4.5/Math.sqrt(m), a*Math.max(vol,0.25), at, 0, master));
    }else if(kind==="wheel"){                     // 12e's wheel: the dogs' ratchet clicking back, a dry grind under it
      for(let k=0;k<22;k++){ const at=t+0.12+k*0.11+Math.random()*0.02; tone("square", 1400+Math.random()*300, 900, 0.025, 0.018*vol, at, 0, master); }
      const s=ctx.createBufferSource(); s.buffer=noise(2.6,"brown"); const f=ctx.createBiquadFilter(); f.type="bandpass"; f.frequency.value=240; f.Q.value=0.8;
      const g=ctx.createGain(); env(g,t,0.3,0.25*vol,1.8,0.5); s.connect(f); f.connect(g); g.connect(master); s.start(t);
    }else if(kind==="vault"){                     //  and the leaf going over on its hinges, slow and heavy
      tone("sawtooth", 62, 41, 2.6, 0.05*vol, t, 0, master); tone("triangle", 230, 180, 1.8, 0.02*vol, t+0.3, 0, master);
      const s=ctx.createBufferSource(); s.buffer=noise(2.8,"pink"); const f=ctx.createBiquadFilter(); f.type="bandpass"; f.frequency.value=380; f.Q.value=3.5;
      const g=ctx.createGain(); env(g,t,0.4,0.08*vol,1.9,0.5); s.connect(f); f.connect(g); g.connect(master); s.start(t);
    }else if(kind==="hiss"){                      //  a safety valve lifting: a roar of steam, high and hard
      const s=ctx.createBufferSource(); s.buffer=noise(3.2,"white"); const f=ctx.createBiquadFilter(); f.type="highpass"; f.frequency.value=1800;
      const g=ctx.createGain(); env(g,t,0.08,0.20*Math.max(vol,0.3),2.4,0.7); s.connect(f); f.connect(g); g.connect(master); s.start(t);
    }else if(kind==="pull"){                      // a pull-cord: the rope's whirr, the motor catching or not
      const s=ctx.createBufferSource(); s.buffer=noise(0.5,"pink"); const f=ctx.createBiquadFilter(); f.type="bandpass"; f.frequency.value=700; f.Q.value=1.2;
      const g=ctx.createGain(); env(g,t,0.02,0.10*vol,0.25,0.15); s.connect(f); f.connect(g); g.connect(master); s.start(t);
      tone("sawtooth", 30, 70, 0.4, 0.05*vol, t+0.05, 0, master);
    }else if(kind==="tick"){
      tone("square", 900, null, 0.03, 0.02*vol, t, 0, master);
    }else if(kind==="airhorn"){
      tone("sawtooth", 262, null, 1.1, 0.06*vol, t); tone("sawtooth", 330, null, 1.1, 0.05*vol, t);
    }
  }
  /* ---- weather and power ------------------------------------------------
     Thunder is a crack (close strikes only: a few ms of bright noise and
     a ripping tail) and then the rumble, brown noise through a low-pass
     that closes as it rolls, longer and lower the farther off it was. */
  function thunder(d, pan){
    if(!ctx || !enabled) return;
    const t0=ctx.currentTime+0.02, near=1/(1+d/900), inside=indoorsAt(camera.position.x, camera.position.z, camera.position.y);
    // (round 67: under the ground it comes through the rock, low and quiet, with no crack)
    const deep=typeof _buriedMix!=="undefined" ? _buriedMix : 0, mute=1-0.7*deep;
    const pn=(g)=>{ if(ctx.createStereoPanner){ const p=ctx.createStereoPanner(); p.pan.value=pan*0.7; g.connect(p); return p; } return g; };
    if(d<400 && deep<0.5){
      // (struck close by: the tearing, a run of hard ticks of bright noise over the first quarter second, before the crack)
      for(let i=0;i<7;i++){ const s=ctx.createBufferSource(); s.buffer=_nb || (_nb=noise(0.5,"white"));
        const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=2400+Math.random()*3200; bp.Q.value=0.9;
        const g=ctx.createGain(), at=t0+i*0.028+Math.random()*0.012; env(g, at, 0.001, 0.42*(1-d/400)*(1-i/9), 0.006, 0.03);
        s.connect(bp); bp.connect(g); pn(g).connect(inside?outLP:master); s.start(at, Math.random()*0.3); s.stop(at+0.06); }
    }
    if(d<900 && deep<0.5){
      const s=ctx.createBufferSource(); s.buffer=_nb || (_nb=noise(0.5,"white"));
      const hp=ctx.createBiquadFilter(); hp.type="highpass"; hp.frequency.value=900;
      const g=ctx.createGain(); env(g, t0, 0.003, 0.55*near, 0.05, 0.6);
      s.connect(hp); hp.connect(g); pn(g).connect(inside?outLP:master); s.start(t0); s.stop(t0+1.2);
    }
    const dur=2.5+Math.min(6, d/600)+Math.random()*2;
    const s=ctx.createBufferSource(); s.buffer=noise(Math.min(9, dur+1), "brown");
    const lp=ctx.createBiquadFilter(); lp.type="lowpass";
    lp.frequency.setValueAtTime((d<900?900:420)*(1-0.6*deep), t0); lp.frequency.exponentialRampToValueAtTime(90*(1-0.4*deep), t0+dur);
    const g=ctx.createGain(); g.gain.setValueAtTime(0, t0);
    const pk=(0.75*near+0.06)*mute;
    // the roll: two or three swells as the sound comes in from along the stroke
    g.gain.linearRampToValueAtTime(pk, t0+0.15+Math.random()*0.3);
    g.gain.linearRampToValueAtTime(pk*0.45, t0+dur*0.35);
    g.gain.linearRampToValueAtTime(pk*(0.6+Math.random()*0.3), t0+dur*0.5);
    g.gain.exponentialRampToValueAtTime(0.0005, t0+dur);
    s.connect(lp); lp.connect(g); pn(g).connect(outLP); s.start(t0); s.stop(t0+dur+0.2);
  }
  // the moment it goes: a heavy clunk somewhere in the walls, the hum gone
  function outage(){
    if(!ctx || !enabled) return;
    const t0=ctx.currentTime+0.05;
    tone("sine", 95, 38, 0.5, 0.22, t0, 0, master);
    tone("square", 120, 60, 0.08, 0.05, t0, 0, master);
  }
  function _genVol(){ let gd=1e9; for(const p of GEN_POS) gd=Math.min(gd, Math.hypot(camera.position.x-p.x, camera.position.z-p.z)); return 1/(1+gd*gd/1600); }
  // the starter: a grinding whine that rises, three goes of it
  function genCrank(){
    if(!ctx || !enabled) return;
    const v=_genVol()*0.35;
    for(let k=0;k<3;k++){ const at=ctx.currentTime+0.05+k*0.75;
      const o=ctx.createOscillator(); o.type="sawtooth"; o.frequency.setValueAtTime(14,at); o.frequency.linearRampToValueAtTime(19,at+0.6);
      const am=ctx.createGain(); am.gain.value=0.6; const lfo=ctx.createOscillator(); lfo.frequency.value=9; const lg=ctx.createGain(); lg.gain.value=0.4;
      lfo.connect(lg); lg.connect(am.gain);
      const lp=ctx.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=700;
      const g=ctx.createGain(); env(g, at, 0.05, v, 0.45, 0.15);
      o.connect(am); am.connect(lp); lp.connect(g); g.connect(outLP);
      o.start(at); lfo.start(at); o.stop(at+0.75); lfo.stop(at+0.75);
      tone("square", 820, 760, 0.6, v*0.08, at, 0); }
  }
  function genCatch(){
    if(!ctx || !enabled) return;
    const v=_genVol(), at=ctx.currentTime+0.02;
    tone("sawtooth", 22, 55, 1.2, 0.30*v, at); tone("sine", 45, 90, 1.0, 0.25*v, at);
    burst(at, 0.25, 300, 0.6, 0.4*v, outLP);
  }
  function genStop(){
    if(!ctx || !enabled) return;
    const v=_genVol(), at=ctx.currentTime+0.02;
    tone("sawtooth", 30, 9, 3.0, 0.18*v, at);
  }
  // the transfer switch throwing: a bang and a ring in the gear
  function ats(){
    if(!ctx || !enabled) return;
    let d=Math.hypot(camera.position.x-80.8, camera.position.z+181);
    const v=1/(1+d*d/60), at=ctx.currentTime+0.02;
    tone("square", 140, 70, 0.10, 0.25*v, at); tone("sine", 2400, 2380, 0.4, 0.04*v, at+0.01);
    burst(at, 0.05, 1600, 0.8, 0.6*v, outLP);
    // and in the building, the tubes coming back with a tick and a buzz
    if(indoorsAt(camera.position.x, camera.position.z, camera.position.y)) tone("sawtooth", 120, 120, 0.4, 0.02, at+0.1, 0, master);
  }
  return { ctx:()=>ctx, master:()=>master, outLP:()=>outLP, noise:(s,c)=>noise(s,c),     // (21's zombie mode makes its own sounds on these)
           start:start, update:update, blip:blip, flush:flush, creak:()=>{ if(ctx && enabled) creak(); }, on:()=>enabled,
           thunder:thunder, outage:outage, genCrank:genCrank, genCatch:genCatch, genStop:genStop, ats:ats,
           campLaugh:campLaugh, campPop:campPop, campSong:()=>{ song=(song+1)%SONGS.length; beat=null; },
           toggle:()=>{ enabled=!enabled; if(!audioOn && enabled) start();
                        if(master) master.gain.value=enabled?0.75:0; } };
})();
