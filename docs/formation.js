'use strict';

// Only select actions before the wind-up. The original move owns all collision,
// parry and warning geometry, including a shot redirected by a decoy.
const Formation=(()=>{
 const notes={
  0:'护藤加身时会抢先跳扑。',
  1:'放箭后会躲到掩体侧后方。',
  2:'结群时从两翼包抄。',
  3:'连藤后躲在同伴身后。',
  4:'雷芯亮起或视线受阻时会潜地追击。',
  5:'直线跑动容易引来倒燃雷。',
  6:'追着火扇靠近时提防焰环。',
  7:'它会替同伴挡弹。',
  8:'连续横移会引来棘墙。',
  9:'三连击能逼它闪现，站上金圈可使它失衡。',
  10:'被远射后会举盾反冲。',
  14:'绕到冲锋同伴的侧翼射击。',
  15:'留意回魔时的突袭。',
  16:'绕圈时它会横移拦截。',
  17:'会隔着星雷游走。',
  18:'横移后留意两侧的镜轨。',
  19:'内圈久留会引来实心重砸，及时后退。',
  26:'会抄近路拦截。',
  27:'贴近或绕柱能逼它拔根。',
  28:'会绕场心游走。',
  29:'对准行列后会冲锋。',
  30:'喷完火会被后坐力推退。',
  31:'狭道里会改用钻头突进。',
  32:'看到闪避会追着换位。',
  33:'被打断后改用星印。',
  34:'与咏者轮流吟唱，打断后会换位。'
 };
 for(const [id,note] of Object.entries(notes)){
  const f=FOES[id];
  if(f.id===19)f.desc=f.desc.replace('实心重砸要后退。','');
  const at=f.desc.search(/ (?:逆潮下)?标有「重击」/);
  f.desc=at<0?f.desc+note:f.desc.slice(0,at)+note+f.desc.slice(at)
 }
 const side=Math.PI/2,centre={x:CX,y:CY};
 function init(r,e){
  // Leave the first adventure room and each drill's teaching wave intact.
  if(r.room.clear||r.room.kind==='boss'||(r.squad?r.wave===1:!r.floor&&r.index===0)){
   e.formation=false;return
  }
  if(e.id===2){
   const leader=r.enemies.find(q=>q!==e&&q.id===2&&q.hp>0);
   if(leader)e.orbit=-leader.orbit
  }
 }
 // Use motion the enemy has seen, not input state or the player's aim.
 function trail(r,p){
  const h=p===r.p&&p.dash<=0&&r.history.at(-9);
  return h&&dist(h,p)>17?h:null
 }
 function lateral(r,e,p){
  const h=trail(r,p);
  return h&&Math.abs(Math.sin(angle(e,p)-angle(h,p)))>.72
 }
 function choose(r,e,p,d,los){
  const last=e.lastCast;
  switch(e.id){
   case 0:
    if(e.coat?.hp>0&&los&&d<184&&last!=='pounce')return 'pounce';
    if(los&&d>146&&d<342&&last!=='thorns'&&r.enemies.some(q=>q.id===0&&q.plan?.key==='pounce'))return 'thorns';
    break;
   case 4:
    if(last&&d>184&&d<482&&e.pattern-(e.lastTactic??-2)>=2&&
     (!los||r.hazards.some(h=>h.blueFuse&&h.life>.25&&dist(h,p)<89)))return 'burrow';
    break;
   case 5:
    if(d>161&&d<548&&los&&trail(r,p)&&!lateral(r,e,p)&&e.pattern-(e.lastTactic??-2)>=2)return 'fuseLine';
    break;
   case 6:
    if(last==='flare'&&d>99&&d<167&&los&&e.pattern-(e.lastTactic??-2)>=2)return 'corona';
    break;
   case 7:
    if(e.screening&&los&&d>135&&d<470&&last!=='rock')return 'rock';
    break;
   case 8:
    if(last&&last!=='hedge'&&d>182&&d<517&&lateral(r,e,p))return 'hedge';
    break;
   case 9:
    if(e.vanish>r.time&&d<728)return 'shadow';
    break;
   case 10:
    if(e.retort>r.time&&last!=='rush'&&los&&d>163&&d<458)return 'rush';
    break;
   case 15:
    if(p.focusFx>0&&last!=='lunge'&&d>82&&d<354&&los)return 'lunge';
    break;
   case 16:
    if(last&&last!=='fork'&&d>162&&lateral(r,e,p))return 'fork';
    break;
   case 18:
    if(last&&d>181&&d<647&&lateral(r,e,p)&&e.pattern-(e.lastTactic??-2)>=2)return 'mirrorLane';
    break;
   case 19:
    if(last==='impact'&&los&&d<85)return 'starAnvil';
    break;
   case 29:
    if(last==='oreDump'&&los&&d<411&&Math.min(Math.abs(p.x-e.x),Math.abs(p.y-e.y))<20)return 'oreCart';
    break;
   case 31:
    if(last&&last!=='crusherBore'&&los&&d>172&&d<449&&!r.sight(e,p,e.r+33))return 'crusherBore';
    break;
   case 32:
    if((e.pursue>r.time||p.dash>0)&&d<559&&last!=='phaseFox')return 'phaseFox';
    break;
   case 33:case 34:
    if(e.broken&&d<642)return e.id===33?'astralSeal':'voidTwin';
    break
  }
 }
 function start(r,e,key){
  if(e.id===1)e.peek=null;
  if(key==='shadow'){e.vanish=0;e.vanishCD=r.time+4.7}
  if(key==='rush')e.retort=0;
  if(key==='phaseFox')e.pursue=0;
  if(e.id===33||e.id===34){
   e.broken=false;
   // One interruptible cast at a time, even when both casters are ready.
   // Do not erase a cast, move or stun that has already started.
   if(e.plan.focus)for(const q of r.enemies){
    if(q!==e&&q.formation&&q.hp>0&&(q.id===33||q.id===34)&&!q.plan&&!q.stagger)
     q.cd=Math.max(q.cd,e.duration+.11)
   }
  }
 }
 function hit(r,e,loss,source,dot){
  if(dot||loss<=0||e.stagger>0)return;
  if(e.plan?.focus&&loss>=e.plan.left)e.broken=true;
  if(!source)return;
  if(e.id===10&&source.friend&&!source.blade)e.retort=r.time+2.38;
  if(e.id!==9||e.vanishCD>r.time||e.vanish>r.time)return;
  if(!(e.comboUntil>r.time)){e.comboUntil=r.time+.62;e.comboHits=0}
  if(++e.comboHits>=3){
   e.vanish=r.time+2.61;
   if(!e.plan)e.cd=Math.min(.3,e.cd)
  }
 }

 // Cover is reachable only when the entire body can walk to it. A pit
 // never counts as protection against a flying arrow.
 function fired(r,e,m){
  // Resolve denial after the wizard queues its follow-up. An opening
  // invalidates that chain, but never cancels an already launched shot.
  if(m.key==='shadow'&&dist(r.p,m.blink)<=r.p.r+e.r+35){
   const stop=m.blink;
   m.blink={x:e.x,y:e.y};
   r.follow(e,0,()=>{
    r.opening(e,.73,'riposte');r.pop(e,'断影','#8bfff0',16);
    r.sparks(stop,'#8bfff0',7,109)
   })
  }
  if(e.id===1&&!m.sweep&&dist(e,m.goal)>125){
   for(const n of [35,57,77])for(const sign of [e.orbit,-e.orbit]){
    const q=toward(e,m.a+sign*(side+.15),n);
    if(q.x<L+e.r||q.x>R-e.r||q.y<T+e.r||q.y>B-e.r)continue;
    if(!r.sight(e,q,e.r,false)||r.sight(q,m.goal,5))continue;
    e.peek={...q,home:{x:e.x,y:e.y},after:r.time+(m.key==='bow'?.23:0)};
    return
   }
  }
  if(m.key==='stokeFire'){
   e.ventAt=r.time+.35;
   e.fluePoint=toward(e,m.a,-45)
  }
 }
 function step(r,e,p,q,dt,pace=1){
  const length=dist(q,e),fly=flyingFoe(e.id);
  if(length<3){e.a=angle(e,p);return true}
  if(!r.sight(e,q,e.r,fly))return false;
  const scale=Math.min(e.speed*pace*dt/length,1),x=e.x,y=e.y;
  let vx=(q.x-x)*scale,vy=(q.y-y)*scale;
  // Keep actors separate while sliding into cover or a guard position.
  for(const other of r.enemies)if(other!==e&&other.hp>0){
   const d=dist(other,e)||.1,push=e.r+other.r+5-d;
   if(push>0){
    const f=Math.min(93,5*push)*dt/d;
    vx+=(x-other.x)*f;vy+=(y-other.y)*f
   }
  }
  r.move(e,vx,vy,fly);
  const moved=Math.hypot(e.x-x,e.y-y);
  e.a=angle(e,p);e.walk+=moved*.15;
  return moved>.001
 }
 function walk(r,e,p,d,los,dt){
  // Ice can stretch a partner's countdown past its original duration.
  if((e.id===33||e.id===34)&&e.cd<.12&&r.enemies.some(q=>q!==e&&q.hp>0&&q.plan?.focus))e.cd=.15;
  if(!(e.speed>0))return false;
  const move=(q,pace)=>step(r,e,p,q,dt,pace);
  if(e.id===1&&e.peek&&d>100&&e.cd>0){
   const q=e.peek;
   if(r.time<q.after)return true;
   e.backstep=0;
   if(e.cd<.34)return move(q.home,1.94);
   if(!r.sight(q,p,5))return move(q,1.92);
   e.peek=null
  }
  if(e.id===7)e.screening=false;
  if(e.backstep>0||!los||d<72)return false;
  switch(e.id){
   case 2:
    if(d>243&&d<542&&r.enemies.some(q=>q!==e&&q.hp>0&&!q.hatch))
     return move(toward(e,angle(e,p)+e.orbit*.91,49),1.19);
    break;
   case 3:{
    const q=r.enemies.find(v=>v.coat===e&&v.hp>0);
    if(q&&dist(q,p)>68)return move(toward(q,angle(p,q),105),1.26);
    break
   }
   case 7:{
    if(d<118||d>568)break;
    const q=r.enemies.find(v=>v.hp>0&&(v.id===5||v.id===30||v.id===6)&&dist(v,e)<303&&dist(v,p)>149);
    if(q)e.screening=move(toward(q,angle(q,p),88),1.43);
    return e.screening
   }
   case 14:{
    const q=r.enemies.find(v=>v.hp>0&&(v.id===15||v.id===16||v.id===19)&&(v.plan||v.rush));
    if(q&&d>153&&d<472)return move(toward(p,angle(p,q)+e.orbit*1.32,238),1.45);
    break
   }
   case 15:
    if(p.focusFx>.25&&e.cd>.19&&d>82&&d<354&&e.lastCast!=='lunge')e.cd=.19;
    break;
   case 16:{
    const h=trail(r,p);
    if(h&&e.lastCast&&d>153&&d<572&&lateral(r,e,p)){
     const a=angle(e,p),sign=Math.sign(Math.sin(angle(h,p)-a));
     return move(toward(e,a+side*sign,54),1.57)
    }
    break
   }
   case 17:{
    const h=r.hazards.find(v=>v.trap&&v.life>0&&dist(e,v)<235);
    if(h&&dist(h,p)>53)return move(toward(h,angle(p,h),h.kind==='bomb'?151:116),1.18);
    break
   }
   case 26:{
    const h=trail(r,p);
    if(h&&d>176&&d<563)return move(toward(p,angle(h,p),125),1.14);
    break
   }
   case 27:
    if(e.lastCast&&d>108&&d<522){e.a=angle(e,p);return true}
    break;
   case 28:
    if(d>163&&d<508){
     const q=dist(centre,p)>154?centre:toward(centre,angle(centre,e)+e.orbit*.77,162);
     return move(q,1.15)
    }
    break;
   case 29:{
    if(d<103||d>489||e.cd<=0)break;
    const axis=Math.abs(p.x-e.x)>Math.abs(p.y-e.y)?'y':'x';
    const q={x:e.x,y:e.y};
    if(Math.abs(p[axis]-e[axis])>6)q[axis]=p[axis];
    else{const along=axis==='x'?'y':'x';q[along]=p[along]}
    return move(q,1.32)
   }
   case 30:
    if(e.ventAt>r.time)return true;
    if(e.fluePoint&&r.time<e.ventAt+.28)return move(e.fluePoint,2.12);
    break;
   case 32:
    if(p.dash>0)e.pursue=r.time+1.12;
    break;
  }
  return false
 }
 return {init,choose,start,hit,walk,fired}
})();
