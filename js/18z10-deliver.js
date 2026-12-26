/* REST AREA · 18z10-deliver.js (round 67, phase 10)
   Delivery runs. The pretzel works' cargo van (04b's kind 8, parked in the works' lot) carries the day's trays to
   one of five places: the Perky Loon, the Lakeside Dive, the Saffron Lantern, Elk Creek Suites' breakfast and the
   bait shop. E at the van's back doors (a use that rides with it, and comes before the driver's door: `pri`) takes
   the next run on the rota; the clock starts once the van is 25 m out of the lot. Park it in the drop zone (the
   column of light), get out, E at the back doors takes the trays, and E at the counter (the column again) hands them
   over. The tip goes to SLOTS.credits: 15 credits (25 for the hotel) times how quick you were against par (1.5 at half
   par, 1 at par, a quarter at twice par) times the care (each knock harder than 4 m/s takes a tenth off). Best times
   are kept in localStorage (restarea.deliver.best). Off in zombie mode: the living are put away.
   Hooks: updateDeliver from 18e's updateGames. DELIVER.debug for tests. */
const DELIVER={run:null, best:{}, rota:0, debug:{}};
(function deliver(){
  const KEY="restarea.deliver.best";
  try{ const v=JSON.parse(localStorage.getItem(KEY)||"{}"); if(v && typeof v==="object") DELIVER.best=v; }catch(e){}
  const save=()=>{ try{ localStorage.setItem(KEY, JSON.stringify(DELIVER.best)); }catch(e){} };
  if(typeof parked!=="function") return;
  const van=parked(8, "#cbbf9e", 761.2, -1578.35, Math.PI/2, EDIN.y); DELIVER.van=van;
  const PICK={x:761.2, z:-1578.35};
  // where each run goes: the van's drop zone (x, z, r) and the counter (hx, hz, hy a floor to look near), par and base
  const R=[
    {id:"loon",  name:"THE PERKY LOON",       drop:[1437.5, -1197.0, 22], hand:[1437.5, -1197.0], base:15, who:"THE BARISTA: “OH THANK GOD. WE'RE DOWN TO TWO”"},
    {id:"dive",  name:"THE LAKESIDE DIVE",    drop:[917.1, -1888.0, 16],  hand:[918.4, -1900.4],  base:15, who:"THE BARTENDER: “PUT 'EM BY THE TAPS, HON”"},
    {id:"curry", name:"THE SAFFRON LANTERN",  drop:[918.0, -2008.0, 16],  hand:[918.0, -2031.6],  base:15, who:"THE HOST: “FOR THE BUFFET. YOU'RE A STAR”"},
    {id:"hotel", name:"ELK CREEK SUITES",     drop:[-46.2, -3712.0, 20],  hand:[-38.0, -3703.0],  base:25, who:"THE FRONT DESK: “BREAKFAST IS SAVED”"},
    {id:"bait",  name:"HOLLOW ROAD BAIT & TACKLE", drop:[937.5, -1940.0, 16], hand:[941.0, -1953.6], base:15, who:"THE CLERK: “SALT ON 'EM? GOOD. THE GUYS LOVE 'EM”"}];
  // par: by road about one and a half times the straight line, at 45 mph (20 m/s), and a minute
  for(const r of R){ r.par=Math.round(Math.hypot(r.drop[0]-PICK.x, r.drop[1]-PICK.z)*1.5/20.1+60); }
  DELIVER.routes=R;
  // the column of light over what you are making for (one additive mesh, built at load, shown only on a run)
  const col=new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 60, 20, 1, true),
    new T.MeshBasicMaterial({color:0xffb040, transparent:true, opacity:0.16, depthWrite:false, blending:T.AdditiveBlending, side:T.DoubleSide, toneMapped:false}));
  col.visible=false; col.userData.noCull=true; col.renderOrder=4; col.name="deliver-beacon"; scene.add(col);
  // the HUD and the arrow to the target when it is off the screen
  const runBar=document.createElement("div");
  runBar.style.cssText="position:fixed;left:50%;top:58px;transform:translateX(-50%);z-index:11;font-family:Oswald,sans-serif;font-size:16px;letter-spacing:.12em;color:#ffd9a0;text-shadow:0 1px 3px #000;pointer-events:none;display:none;white-space:nowrap";
  const arw=document.createElement("div");
  arw.style.cssText="position:fixed;z-index:11;width:0;height:0;border-left:12px solid transparent;border-right:12px solid transparent;border-bottom:22px solid #ffb040;pointer-events:none;display:none;filter:drop-shadow(0 1px 2px #000)";
  document.body.appendChild(runBar); document.body.appendChild(arw);
  const mmss=(t)=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2, "0");
  const zon=()=>typeof ZOMBIE!=="undefined" && ZOMBIE.on;
  const vanBack=(o)=>{ const d=van.g.getWorldDirection(new T.Vector3()); o.x=van.g.position.x-d.x*3.25; o.z=van.g.position.z-d.z*3.25; o.y=van.g.position.y-CAR_RIDE; return o; };
  const vanIn=(r)=>Math.hypot(van.g.position.x-r.drop[0], van.g.position.z-r.drop[1])<r.drop[2];
  // E at the van's back doors
  const back=addUse(PICK.x, PICK.z, 0, "TAKE A RUN", ()=>{
    const S=DELIVER.run;
    if(zon()){ toast("NOBODY'S ORDERING TODAY", "#ffb0a0"); return; }
    if(!S){ if(Math.hypot(van.g.position.x-PICK.x, van.g.position.z-PICK.z)>40){ toast("TAKE THE VAN BACK TO THE WORKS FOR A RUN", "#ffd27a"); return; }
      const r=R[DELIVER.rota%R.length]; DELIVER.rota++;
      DELIVER.run={r:r, st:"load", t:0, care:1, knock:0}; const b=DELIVER.best[r.id];
      toast("TRAYS FOR "+r.name+" · PAR "+mmss(r.par)+(b ? " · BEST "+mmss(b) : ""), "#ffd27a"); return; }
    if(S.st==="drop"){ S.st="carry"; toast("YOU TAKE THE TRAYS · E AT THE COUNTER", "#ffd27a"); return; }
    toast(S.st==="carry" ? "YOU HAVE THE TRAYS" : "THE TRAYS FOR "+S.r.name+" ARE IN THE BACK", "#ffd27a"); }, 1.5);
  back.pri=true;
  // E at the counter
  const hand=addUse(0, 0, -1e4, "HAND OVER THE PRETZELS", ()=>{
    const S=DELIVER.run; if(!S || S.st!=="carry") return;
    const r=S.r, f=S.t<=r.par*0.5 ? 1.5 : S.t<=r.par ? 1.5-0.5*(S.t-r.par*0.5)/(r.par*0.5) : S.t<=r.par*2 ? 1-0.75*(S.t-r.par)/r.par : 0.25;
    const tip=Math.max(1, Math.round(r.base*f*S.care)), b=DELIVER.best[r.id], nb=!b || S.t<b;
    if(nb){ DELIVER.best[r.id]=Math.round(S.t); save(); }
    if(typeof SLOTS!=="undefined" && SLOTS.add) SLOTS.add(tip);
    toast(r.who+" · TIP "+tip+" CREDITS · "+mmss(S.t)+(nb ? " · BEST" : ""), "#ffe7a0");
    DELIVER.last={id:r.id, t:S.t, tip:tip, care:S.care}; DELIVER.run=null; }, 2.2, ()=>DELIVER.run && DELIVER.run.st==="carry");
  const _p=new T.Vector3();
  DELIVER.update=(dt)=>{
    vanBack(back); const S=DELIVER.run;
    back.label=!S ? "TAKE A RUN" : S.st==="drop" ? "TAKE THE TRAYS" : "THE VAN'S BACK DOORS";
    if(S && zon()){ DELIVER.run=null; }
    if(!DELIVER.run){ col.visible=false; runBar.style.display="none"; arw.style.display="none"; return; }
    const r=S.r;
    // the clock: from the van leaving the lot
    if(S.st==="load" && Math.hypot(van.g.position.x-PICK.x, van.g.position.z-PICK.z)>25){ S.st="go"; S.t=0; }
    if(S.st!=="load") S.t+=dt;
    if(S.st==="go" && vanIn(r) && driving!==van) S.st="drop";
    if(S.st==="drop" && !vanIn(r)) S.st="go";
    // knocks on the way
    if(driving===van && van.veh){ S.knock=Math.max(0, S.knock-dt);
      if(van.veh.hit>4 && S.knock<=0){ S.care=Math.max(0.3, S.care-0.1); S.knock=1.0; toast("PRETZELS: A BIT BROKEN", "#ffb0a0"); } }
    // the beacon: over the drop zone till the van is in it, then over the counter
    const tx=S.st==="carry" ? r.hand[0] : r.drop[0], tz=S.st==="carry" ? r.hand[1] : r.drop[1];
    hand.x=r.hand[0]; hand.z=r.hand[1]; hand.y=player.feetY;
    col.visible=true; col.position.set(tx, groundY(tx, tz)+28, tz); col.scale.set(S.st==="carry" ? 0.35 : 1, 1, S.st==="carry" ? 0.35 : 1);
    runBar.style.display="block";
    const b=DELIVER.best[r.id];
    runBar.textContent=(S.st==="load" ? "LOADED · " : "")+"PRETZELS → "+r.name+"   "+mmss(S.t)+" / PAR "+mmss(r.par)+"   CARE "+Math.round(S.care*100)+"%"+(b ? "   BEST "+mmss(b) : "");
    // the arrow at the screen's edge
    _p.set(tx, groundY(tx, tz)+2, tz).project(camera);
    const behind=_p.z>1, on=!behind && Math.abs(_p.x)<0.95 && Math.abs(_p.y)<0.95;
    if(on){ arw.style.display="none"; }
    else { let ax=behind ? -_p.x : _p.x, ay=behind ? -_p.y : _p.y; const m=Math.max(Math.abs(ax), Math.abs(ay))||1; ax/=m; ay/=m;
      const w=innerWidth, h=innerHeight, px=(ax*0.9+1)/2*w, py=(1-(ay*0.85+1)/2)*h, ang=Math.atan2(ax, ay);
      arw.style.display="block"; arw.style.left=(px-12)+"px"; arw.style.top=(py-11)+"px"; arw.style.transform="rotate("+ang+"rad)"; }
  };
  DELIVER.debug.take=()=>back.fn(); DELIVER.debug.back=back; DELIVER.debug.hand=hand;
})();
function updateDeliver(dt){ if(DELIVER.update) DELIVER.update(dt); }
