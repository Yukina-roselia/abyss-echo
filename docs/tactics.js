'use strict';

// Situational attack patterns. The opening wave and boss companions skip
// these patterns, while ordinary groups can also react to the player below.
const Tactics=(()=>{
 const cards=[
  [0,'mossKick','蹬苔后跃',.59,'绕侧跳扑，后跃时吐刺。迎着跳扑挥刀或打出暴击，能把苔团打回怪群。'],
  [1,'crossbow','交叉伏箭',.64,'远处拉弓连射，近身横扫后跃。扇射的红刃会引发流血，横移后追击落点。'],
  [2,'batVeil','蝠影折返',.66,'飞过掩体俯冲，折返时甩出翼刃。金圈亮起会绕后，避开落点和两道翼刃。'],
  [3,'sow','菌丝分蘖',.45,'青藤替同伴减伤四成，斩藤或点燃任一端能使法师失衡。扇射中间的绿色飞镖有毒。'],
  [4,'burrow','潜地熔道',.73,'冲锋留火，钻地的入口和出口会喷发。贴墙引它冲锋再横移，撞晕后不会留火。'],
  [5,'fuseLine','倒燃引线',.41,'投掷成排炸药或三角雷阵，被逼近时丢弹后跳。挥刀切开蓝芯，炸弹会飞向附近的敌人。'],
  [6,'corona','空心焰环',.75,'交替喷出火环与双扇。橙焰弹加速并引发灼烧，青色内圈安全。'],
  [7,'stoneGate','石壁夹道',.55,'直线重弹造成 2 点伤害。架盾时挥刀或绕背开枪能打断攻击。双排石壁中间安全。'],
  [8,'thornFork','分棘刺阵',.65,'精英 · 冲锋留刺，撞墙后无法撒刺。两扇尖刺间会生根，绕开落点再进内圈。'],
  [9,'phantom','镜影夹击',.78,'精英 · 连锁落雷、闪现连射。金圈是落点，紫色幻影会夹射。沿两扇魔弹的夹角撤离。'],
  [10,'bulwark','熔盾震环',.88,'精英 · 重盾正面减伤，近战或背射两次破盾，下招无甲。冲锋留火，震环内侧安全。'],
  [14,'starTrail','逐光连珠',.59,'弧形星环与直射交替，蓝晶弹会减速。五连射时逆着扫射方向，穿过已经开火的位置。'],
  [15,'scissor','晶镰合剪',.62,'挥出双镰，连续冲锋两次。青光亮起或冲锋时迎面挥刀，能弹开晶镰、打断连招。'],
  [16,'escort','护航光狙',.88,'直射、分叉或两翼伴射。光束无法斩断，也会击伤同伴。等追兵走上射线再横移。'],
  [17,'wakeMine','星潮尾雷',.48,'后撤投雷。紫色星雷靠近才启动，踩亮后引追兵经过，爆炸会波及它们。'],
  [18,'mirrorLane','镜廊切割',.96,'精英 · 分叉光束和双轨光束会误伤同伴。光束不能斩断，两轨之间还会射出慢弹。'],
  [19,'starAnvil','聚星重砸',.85,'精英 · 引它撞墙可阻止星环。震地躲进内圈，小心干扰魔力的金色闪电。实心重砸要后退。']
 ];
 const keys=[];
 for(const [id,key,name,wait,text] of cards){
  keys[id]=key;
  const warning=FOES[id].desc.match(/ (?:逆潮下)?标有「重击」.*/);
  FOES[id].desc=text+(warning?.[0]||'')
 }
 Object.assign(MOVES,Object.fromEntries(cards.map(([,key,name,wait])=>[key,[name,wait]])));

 function passive(r,e){
  return !keys[e.id]||e.boss||e.guard||(r.room.kind==='fight'&&r.floor===0&&r.index===0&&r.wave===1)
 }
 function choose(r,e,p,d,los){
  if(passive(r,e)||e.pattern-(e.lastTactic??-3)<2)return '';
  // Use the existing spawn phase, not a fresh roll on every AI frame.
  // A wounded foe that has not yet acted may answer an early rush.
  const ready=(e.pattern+Math.floor(e.phase*3/TAU))%3===0;
  if(!ready&&!(e.lastTactic==null&&(e.hp<e.max*.54||!los&&e.id===4)))return '';
  let ok=false;
  switch(e.id){
   case 0:ok=los&&d<288;break;
   case 1:ok=los&&d>133&&d<725;break;
   case 2:ok=d>100&&d<350;break;
   case 3:case 5:ok=d<710;break;
   case 4:ok=d>182&&d<505;break;
   case 6:ok=d<215;break;
   case 7:ok=d>115&&d<510;break;
   case 8:ok=los&&d>105&&d<570;break;
   case 9:ok=los&&d>124&&d<670;break;
   case 10:ok=d<270;break;
   case 14:ok=los&&d>114&&d<640;break;
   case 15:ok=los&&d>118&&d<414;break;
   case 16:ok=los&&d>144&&d<780;break;
   case 17:ok=d<335;break;
   case 18:ok=d>148&&d<725;break;
   case 19:ok=d<240;break
  }
  return ok?keys[e.id]:''
 }

 // Check both the landing pad and the route out. Never jump onto the
 // player, even if the player moved onto a marker during its countdown.
 function landing(r,e,p,angle0,distance){
  for(const delta of [0,.65,-.65,1.22,-1.22,Math.PI]){
   const q=toward(p,angle0+e.orbit*delta,distance);
   if(clear(r,q,e.r+8)&&dist(e,q)>85&&r.sight(q,p,6))return q
  }
  // A cul-de-sac may leave only the entrance open. Use a shorter hop
  // down that lane before falling back to the caster's own position.
  const near=toward(p,angle(p,e),106);
  if(clear(r,near,e.r+8)&&dist(e,near)>76&&r.sight(near,p,6))return near;
  return {x:e.x,y:e.y}
 }
 function clear(r,q,pad){
  return q.x>L+pad&&q.y>T+pad&&q.x<R-pad&&q.y<B-pad&&!r.collision(q.x,q.y,pad)
 }
 // Read the actual wall clearance at cast time. A player against a wall
 // needs a walkable exit, even when dash is on cooldown.
 function escapeDistance(r,e,p,a,range){
  let far=dist(e,p);
  for(const turn of [0,.78,-.78,1.56,-1.56]){
   const q=toward(p,a+turn,range);
   if(clear(r,q,p.r)&&r.sight(p,q,p.r))far=Math.max(far,dist(e,q))
  }
  return far
 }
 function disk(r,e,m,p,radius){
  const far=escapeDistance(r,e,p,m.a,(e.duration-.25)*175);
  m.radius=clamp(Math.floor(far-p.r-3),12,radius);m.hole=0
 }
 function relocate(r,e,q){
  if(dist(r.p,q)<=e.r+r.p.r+36||!clear(r,q,e.r))return;
  r.ring(e,'#ffc779',e.r+14);Object.assign(e,q);e.kx=e.ky=0;
  r.ring(e,'#ffc779',e.r+16);r.sparks(e,'#ffe191',8)
 }

 // Additional firing points are snapshots. Their telegraphs use the very
 // same positions and angles as their shots, including the staggered ones.
 function source(m,e,o,a,angles,speed,interval=0){
  (m.echoes??=[]).push({x:o.x,y:o.y,id:e.id,charged:e.charged,elite:e.elite,
   a,angles,speed,interval})
 }
 function heading(r,p,a){
  const prev=r.history.at(-10);
  return p===r.p&&prev&&p.dash<=0&&dist(prev,p)>8?angle(prev,p):a
 }
 function prepare(r,e,m,a,d,p){
  if(m.key!==keys[e.id])return;
  e.lastTactic=e.pattern;
  const side=a+Math.PI*.5;
  switch(m.key){
   case 'mossKick':
    disk(r,e,m,p,77);
    if(d>92){m.angles=[0];m.speed=204}
    break;
   case 'crossbow':
    for(const k of [-1,1]){
     const q=toward(e,side,k*61);
     if(clear(r,q,7)&&r.sight(e,q,6)&&r.sight(q,m.goal,6))
      source(m,e,q,angle(q,m.goal),[0],326)
    }
    if(!m.echoes){m.angles=[0];m.speed=326}
    break;
   case 'batVeil':
    m.blink=landing(r,e,p,a+e.orbit*.6,148);
    source(m,e,m.blink,angle(m.blink,m.goal),[-.15,.15],236);break;
   case 'sow':case 'fuseLine':m.dir=heading(r,p,a);break;
   case 'burrow':m.blink=landing(r,e,p,a+e.orbit*1.46,122);break;
   case 'corona':m.radius=177;m.hole=81;break;
   case 'stoneGate':m.guard=true;break;
   case 'thornFork':
    m.angles=[-.68,-.45,-.23,.23,.45,.68];m.speed=214;
    m.grow=escapeDistance(r,e,p,a,82)>d+53;break;
   case 'phantom':{
    const q=landing(r,e,p,a+e.orbit*1.59,236);
    m.angles=arcAngles(3,.255);m.speed=216;
    if(dist(e,q)>85)source(m,e,q,angle(q,m.goal),arcAngles(3,.255),216);
    break
   }
   case 'bulwark':m.radius=212;m.hole=102;m.guard=true;break;
   case 'starTrail':
    source(m,e,e,a,arcAngles(5,.196).map(x=>x*e.orbit),246,.125);break;
   case 'scissor':
    for(const k of [-1,1])source(m,e,e,a,[.53*k,.32*k,.13*k],276,.145);
    break;
   case 'escort':{
    const gap=Math.atan2(101,d);
    m.beams=[0];m.angles=[-gap,gap];m.speed=269;break
   }
   case 'wakeMine':m.angles=[-.51,-.25,.25,.51];m.speed=183;break;
   case 'mirrorLane':
    for(const k of [-1,1]){
     const q=toward(e,side,k*86);
     if(q.x>L&&q.x<R&&q.y>T&&q.y<B)source(m,e,q,a,null,0)
    }
    m.angles=[0];m.speed=184;
    if(!m.echoes)m.beams=[-.27,.27];else r.sound('warn');
    break;
   case 'starAnvil':disk(r,e,m,p,120);break
  }
 }
 // Limit extra ground effects across the entire group. Regular room hazards
 // retain priority and marks with nearly identical centres are never doubled.
 function plant(r,q,radius,life,fuse=false){
  if(!clear(r,q,5))return;
  let count=0;
  for(const h of r.hazards)if(h.kind==='bomb'&&h.life>0){
   if(dist(q,h)<(h.r+radius)*.58||++count>=(r.hard?7:5))return
  }
  r.fall(q,radius,life,fuse)
 }
 function fire(r,e,m){
  if(m.key!==keys[e.id])return;
  const {a,goal}=m,side=a+Math.PI*.5;
  for(const q of m.echoes||[]){
   if(m.blink&&dist(r.p,q)<=e.r+r.p.r+36)continue;
   if(!q.angles)Counterplay.beam(r,e,m,q,q.a);
   else if(!q.interval)r.salvo(q,q.a,q.angles,q.speed);
   else q.angles.forEach((offset,i)=>{
    const shot=()=>r.salvo(q,q.a,[offset],q.speed);
    if(i)r.follow(e,i*q.interval,shot);else shot()
   })
  }
  e.orbit=-e.orbit;
  switch(m.key){
   case 'mossKick':e.backstep=m.angles?.15:.34;break;
   case 'crossbow':e.backstep=.19;break;
   case 'batVeil':relocate(r,e,m.blink);e.backstep=.22;break;
   case 'sow':
    plant(r,goal,46,.86);
    for(const s of [-1,1])plant(r,toward(goal,m.dir+s*.58,131),40,1.29);
    break;
   case 'burrow':
    plant(r,e,48,.85);plant(r,m.blink,57,1.08);
    relocate(r,e,m.blink);break;
   case 'fuseLine':
    for(const k of [1,0,-1])plant(r,toward(goal,m.dir,113*k),47,1.11-k*.23,true);
    break;
   case 'stoneGate':
    for(const s of [-1,1]){
     const q=toward(goal,side,s*89);
     plant(r,q,43,.88);plant(r,toward(q,a,105),43,1.16)
    }
    r.opening(e,.57);break;
   case 'thornFork':if(m.grow)plant(r,goal,54,1.03);else e.backstep=.23;break;
   case 'phantom':e.backstep=.18;break;
   case 'bulwark':r.opening(e,.86);break;
   case 'scissor':e.backstep=.27;break;
   case 'wakeMine':
    plant(r,e,55,.96);e.backstep=.51;
    r.follow(e,.45,()=>plant(r,e,53,.97));break;
   case 'starAnvil':
    for(const s of [-1,1])plant(r,toward(goal,side,134*s),58,.93);
    r.opening(e,.95);break
  }
  return true
 }

 // Short lateral steps: keep ordinary pathfinding, backsteps and collision
 // response in charge. Ranged units strafe; melee units pinch from a flank.
 function steer(r,e,p,d,los,dir,t){
  if(!los||d<84||d>535||passive(r,e)||e.backstep>0)return dir;
  const ranged=[1,3,5,6,9,14,16,17,18].includes(e.id);
  if(ranged&&d<144||!flyingFoe(e.id)&&!r.sight(e,p,e.r))return dir;
  if((e.probeIn=(e.probeIn||0)-t)<=0){
   e.probeIn=.22;
   const q=toward(e,e.a+e.orbit*1.22,45);
   if(!clear(r,q,e.r))e.orbit=-e.orbit
  }
  const side=e.orbit;
  if(ranged){
   if(d<256)return e.a+side*(d<185?1.87:1.34);
   if(d<361&&e.cd>.1)return e.a+side*.92;
   return dir
  }
  if(d<145||e.id===7||e.id===10||e.id===19)return dir;
  return e.a+side*(e.id===2?.49+Math.sin(r.time*4+e.phase)*.36:e.id===15?.58:.4)
 }

 function draw(g,m,progress,line,circle,stripe){
  for(const q of m.echoes){
   const violet='#f7b7ff';
   if(!q.interval){
    circle(g,q.x,q.y,10,'#45254b',true);
    circle(g,q.x,q.y,10,violet,false,2);
    circle(g,q.x,q.y,4+progress*4,'#ff725b',false,2)
   }
   if(!q.angles){
    stripe(q,q.a,Math.hypot(ROOM_W,ROOM_H),20,progress,'#ff517f');continue
   }
   if(!q.elite&&!m.focus){
    Ordnance.tell(g,{x:q.x,y:q.y,r:7},q.a,progress,circle);continue
   }
   const len=clamp(dist(q,m.goal),108,q.interval?162:355);
   q.angles.forEach((offset,i)=>{
    const a=q.a+offset,start=toward(q,a,12),end=toward(q,a,len);
    line(g,start.x,start.y,end.x,end.y,'#ff656794',1.9);
    const t=progress*(1-i*(q.interval?.128:0)),point=toward(q,a,12+t*(len-12));
    circle(g,point.x,point.y,3,violet,true)
   })
  }
 }
 return {choose,prepare,fire,steer,draw,escapeDistance}
})();

// Responses live on the attacking body or the room's normal hazard list.
// There are no extra kill targets or wall-clock timers to outlive a wave.
const Counterplay=(()=>{
 Object.assign(MOVES,{
  bowBash:['弓背横扫',.56],sprigBond:['青藤护生',.51],
  powderDrop:['弃弹后跳',.43],driftTrap:['伏星雷',.63]
 });
 const cyan='#7bffed',leaf='#a9ff85',gold='#ffe394',indigo='#251e3b';
 function active(r,e){
  return !e.boss&&!e.guard&&!e.dummy&&!r.room.clear&&r.room.kind!=='boss'
 }
 function partner(r,e){
  let ally=null,reach=330;
  for(const q of r.enemies){
   if(q.hp<=0||q.id===3||q.elite||q.coat||!active(r,q))continue;
   const d=dist(e,q);
   if(d<reach&&r.sight(e,q,3)){ally=q;reach=d}
  }
  return ally
 }
 function choose(r,e,d,los){
  if(!active(r,e)||e.pattern-(e.lastSkill??-3)<2)return '';
  if(e.id===1&&d<106&&los)return 'bowBash';
  if(e.id===3&&!r.enemies.some(q=>q.plan?.bond||q.coat)&&partner(r,e))return 'sprigBond';
  if(e.id===5&&d<120&&los)return 'powderDrop';
  if(e.id===17&&d>170&&d<367&&los&&!r.hazards.some(h=>h.trap))return 'driftTrap';
  return ''
 }
 function prepare(r,e,m,d){
  // A broken shield costs the next cast its armour. It cannot be
  // repeatedly shattered while the wearer has no plates to break.
  if(m.guard&&e.unarmoured){m.guard=false;e.unarmoured=false}
  else if(m.guard)m.plates=e.elite?2:1;
  if(m.key==='bowBash'||m.key==='powderDrop'){
   if(m.key==='bowBash'){
    // Leave enough room to step out when the archer pins a blind alley.
    const p=r.enemyGoal(e),far=Tactics.escapeDistance(r,e,p,m.a,(e.duration-.25)*175);
    m.sweep={r:clamp(far-p.r-3,12,74),half:1.13}
   }
   m.retreat=r.lane(e,m.a+Math.PI,102)
  }else if(m.key==='sprigBond')m.bond=partner(r,e);
  else if(m.key==='driftTrap')m.pad=toward(e,m.a,Math.max(0,Math.min(d*.66,d-105)));
  else return;
  e.lastSkill=e.pattern
 }
 function release(r,e,m){
  if(m.retreat!=null){
   if(m.sweep)Bestiary.fire(r,e,m);
   else r.fall(e,76,.94,true);
   if(m.retreat>0){
    e.v=346;e.burst=m.retreat/e.v;e.aim=m.a+Math.PI;e.rush=m;
    e.kx=e.ky=e.backstep=0;r.sound('dash')
   }
   return true
  }
  if(m.key==='sprigBond'){
   const q=m.bond;
   if(q?.hp>0&&dist(e,q)<390&&r.sight(e,q,2)){
    q.coat=e;q.coatUntil=r.time+3.6;
    r.ring(q,leaf,q.r+24);r.sound('ward');r.sparks(q,leaf,9);
    e.cd=.54
   }else e.cd=.24;
   return true
  }
  if(m.pad){
   if(!r.collision(m.pad.x,m.pad.y,7)&&!r.hazards.some(h=>h.trap)){
    r.hazards.push({...m.pad,kind:'sleeper',r:69,life:4.4,max:4.4,trap:true});
    r.sound('foe')
   }
   e.backstep=.23;
   return true
  }
  return false
 }
 function interrupt(r,e,seconds,voice){
  if(e.plan&&!e.plan.repeat)e.pattern++;
  e.wait=e.burst=e.backstep=0;e.plan=e.rush=null;e.act='';
  r.opening(e,seconds,voice)
 }
 function note(r,e,text,color){
  r.pop({x:e.x,y:e.y-e.r-24},text,color,16);
  r.sparks(e,color,8,131)
 }
 function sever(r,e,cut){
  const caster=e.coat;e.coat=null;
  if(!cut||caster.hp<=0)return;
  r.ring(e,leaf,e.r+22,.26);note(r,caster,'断藤',leaf);
  interrupt(r,caster,.77,'shatter')
 }
 function validate(r,e){
  const q=e.coat;
  if(e.hp<=0||q.hp<=0||e.coatUntil<=r.time||dist(e,q)>390||!r.sight(e,q,2))sever(r,e,false);
  else if(e.fire>0||q.fire>0)sever(r,e,true);
  return !!e.coat
 }
 function parry(e){
  return e.rush?.key==='lunge'||e.plan?.key==='lunge'&&e.wait<=.18
 }
 function toss(r,e,src){
  const a=Number.isFinite(src.a)?src.a:angle(r.p,e);
  interrupt(r,e,.85,'riposte');
  note(r,e,'击飞',cyan);
  const life=r.lane(e,a,237)/610;
  if(life>0)r.hazards.push({kind:'tumble',x:e.x,y:e.y,r:e.r,body:e,a,life,max:life});
  r.impactPause(.033)
 }
 function hit(r,e,src,crit,dot){
  let factor=1;
  if(e.coat&&validate(r,e)){
   if(!dot&&src?.blade)sever(r,e,true);
   else factor=.6
  }
  if(!src||dot||!e.wait&&!e.burst)return factor;
  const m=e.plan||e.rush,shot=src.friend||Number.isInteger(src.w)&&src.w>=0;
  if(m?.key==='pounce'&&(src.blade||crit&&shot))toss(r,e,src);
  else if(e.id===15&&src.blade&&parry(e)){
   interrupt(r,e,1.03,'riposte');note(r,e,'弹刀',cyan);r.impactPause(.046)
  }else if(e.wait>0&&m?.plates&&(src.blade||shot&&!src.fragment&&Math.cos(angle(e,src)-e.aim)<-.2)){
   if(--m.plates===0){
    if(e.elite)e.unarmoured=true;
    interrupt(r,e,e.elite?.86:.7,'shatter');note(r,e,'破甲',gold);r.impactPause(.033)
   }else r.sparks(e,gold,6,162)
  }
  return factor
 }
 function inRay(from,dx,dy,e,width){
  const x=e.x-from.x,y=e.y-from.y;
  return x*dx+y*dy>=0&&Math.abs(x*dy-y*dx)<e.r+width
 }
 // Splitting and crossing lasers can hit each ally once per cast.
 function scorch(r,h){
  for(const e of r.enemies){
   if(e.hp<=0||h.scorched.has(e)||!active(r,e))continue;
   if(!inRay(h,h.dx,h.dy,e,h.width))continue;
   h.scorched.add(e);
   r.damage(e,Math.min(164,e.max*(e.elite?.062:.43)),false,null,true);
   note(r,e,'误伤',gold)
  }
 }
 function beam(r,e,m,from,a){
  r.cut(from,a,1,10,false,'#ff527d');
  if((e.id!==16&&e.id!==18)||!active(r,e)||r.busy)return;
  const h=r.hazards.at(-1);
  if(h?.kind!=='beam')return;
  h.scorched=m.scorched??=new Set([e]);scorch(r,h)
 }
 function tumble(r,h,dt){
  const q=toward(h,h.a,610*Math.min(h.life,dt));
  if(r.collision(q.x,q.y,h.r))h.life=0;
  else{
   h.x=q.x;h.y=q.y;
   if(h.body.hp>0)Object.assign(h.body,{x:h.x,y:h.y,kx:0,ky:0});
   for(const target of r.enemies){
    if(target===h.body||target.hp<=0||!active(r,target)||dist(h,target)>h.r+target.r)continue;
    h.life=0;
    r.damage(target,Math.min(55,target.max*.66),false,h,true);
    if(target.hp>0&&!target.elite)interrupt(r,target,.57,'slam');
    break
   }
  }
  if(h.life<=dt){r.sparks(h,leaf,12,163);r.ring(h,cyan,36,.24)}
 }
 function swings(r,q,pad){
  for(const s of r.blades)if(s.end>r.time&&r.withinBlade(s,q,pad))return true;
  return false
 }
 function cutVine(r,e){
  const q=e.coat,n=Math.ceil(dist(e,q)/14);
  for(let j=0;j<=n;j++){
   const t=j/(n||1);
   if(swings(r,{x:q.x+(e.x-q.x)*t,y:q.y+(e.y-q.y)*t},8)){
    sever(r,e,true);return
   }
  }
 }
 function defuse(r,h){
  h.kind='spent';h.life=0;
  const target=r.nearest(h,746,null,true);
  if(target){
   const b=r.bullet(h,angle(h,target),492,64*r.bonus,6,cyan,-2,true,1.55);
   b.seek=b.fragment=true
  }else r.explode(h,53*r.bonus,71);
  r.ring(h,cyan,31,.25);r.sparks(h,cyan,7);r.sound('deflect');
  if(!(r.buffs.defusedUntil>r.time)){
   r.buffs.defusedUntil=r.time+.39;r.pop(h,target?'反投':'拆弹',cyan,15)
  }
 }
 function step(r,dt){
  for(const e of r.enemies)if(e.coat&&validate(r,e)&&r.blades.length)cutVine(r,e);
  for(const h of r.hazards){
   if(h.life<=0)continue;
   if(h.kind==='tumble')tumble(r,h,dt);
   else if(h.blueFuse&&swings(r,h,11))defuse(r,h);
   else if(h.scorched&&h.life>dt)scorch(r,h);
   else if(h.trap){
    if(h.kind==='sleeper'){
     if(dist(h,r.p)<h.r+r.p.r){
      h.kind='bomb';h.life=h.max=.84;r.ring(h,'#ffb461',h.r,.3);r.sound('warn')
     }
    }else if(h.life<=dt){
     for(const e of r.enemies)if(e.hp>0&&active(r,e)&&dist(e,h)<h.r+e.r){
      r.damage(e,Math.min(148,e.max*(e.elite?.055:.49)),false,h,true)
     }
    }
   }
  }
 }
 // Symbols describe the actual trigger geometry. Teal marks an opening,
 // red remains dangerous and the violet star only arms when approached.
 function draw(g,r,t,line,circle){
  if(r.room.clear||r.room.kind==='boss')return;
  const segment=(u,v,c,w)=>line(g,u.x,u.y,v.x,v.y,c,w);
  const bead=(q,rad,c)=>{circle(g,q.x,q.y,rad+2,indigo,true);circle(g,q.x,q.y,rad,c,true)};
  const cross=(q,a,rad,c,w)=>{
   for(let j=0;j<2;j++){
    const b=a+j*Math.PI*.5;
    segment(toward(q,b,-rad),toward(q,b,rad),c,w)
   }
  };
  const vine=(e,q,stage)=>{
   if(q.hp<=0)return;
   const a=angle(e,q),d=dist(e,q);
   const end=toward(e,a,d*stage);
   segment(e,end,'#0e392f',5.9);segment(e,end,leaf,2.8);
   for(let i=0;i<3;i++){
    const q=toward(e,a,d*stage*((i+t*1.53)%3)/3);
    segment(q,toward(q,a-1.07,8),cyan,4)
   }
   circle(g,q.x,q.y,q.r+18,'#80ff9b24',true);
   circle(g,q.x,q.y,q.r+18,stage<1?'#8cfff8':leaf,false,2.5);
   for(let j=0;j<3;j++)bead(toward(q,t*2+TAU*j/3,q.r+18),4.2,leaf)
  };
  const sleeper=(q,ready)=>{
   const rad=ready?q.r:69;
   circle(g,q.x,q.y,rad,'#7014a247',true);
   circle(g,q.x,q.y,rad,'#200b35',false,5);
   circle(g,q.x,q.y,rad,'#eb88ff',false,2.6);
   for(let j=0;j<8;j++)bead(toward(q,j*TAU/8,rad),4,'#ffb8f6');
   bead(q,13,'#7f29c8');cross(q,.785,9,'#f4a4ff',4.1);
   cross(q,0,13+Math.sin(t*7)*2,'#fff8d0',4.2)
  };
  for(const e of r.enemies){
   if(e.hp<=0||e.shielded)continue;
   if(e.coat&&e.coat.hp>0)vine(e.coat,e,1);
   const m=e.plan;
   if(m?.bond)vine(e,m.bond,clamp(1-e.wait/e.duration,0,.998));
   if(m?.retreat){
    const q=toward(e,m.a,-m.retreat);
    circle(g,q.x,q.y,e.r+2,'#ffb765ad',false,2.2);
    for(let j=1;j<m.retreat/16;j++)bead(toward(e,m.a,-16*j),2.1,gold)
   }
   if(m?.pad)sleeper(m.pad,false);
   if(m?.crash){
    const q=toward(e,m.a,m.length+e.r-4);
    cross(q,.785,10,indigo,6.5);cross(q,.785,10,gold,3.6)
   }
  }
  for(const h of r.hazards){
   if(h.kind==='sleeper')sleeper(h,true);
   if(h.blueFuse){
    bead(h,10,'#298ac7');
    segment({x:h.x-6,y:h.y+6},{x:h.x+6,y:h.y-6},'#e9ffff',3.2);
    segment({x:h.x-7,y:h.y},{x:h.x,y:h.y+7},cyan,3.5);
    for(let j=0;j<4;j++)bead(toward(h,Math.PI*j/2,h.r*.78),3.5,cyan)
   }
   if(h.kind==='tumble'){
    for(const s of [-1,0,1]){
     const q=toward(h,h.a+Math.PI/2,s*10);
     segment(q,toward(q,h.a,-(s?36:54)),s?leaf:cyan,3)
    }
    if(h.body.hp<=0){bead(h,h.r,'#579f58');bead(h,h.r*.58,leaf);cross(h,t*8,9,'#edffd7',3)}
   }
  }
 }
 // Draw small break points above the sprites but below live projectiles.
 // Keep them legible when fitting a whole room into a landscape phone.
 function signs(g,r,t,line,circle,scale=1){
  if(r.room.clear||r.room.kind==='boss')return;
  const z=clamp(.73/scale,1,2.9);
  const bead=(q,c)=>{
   circle(g,q.x,q.y,6.3*z,indigo,true);
   circle(g,q.x,q.y,4*z,c,true)
  };
  for(const e of r.enemies){
   if(e.hp<=0||!active(r,e))continue;
   const m=e.plan;
   if(m?.focus&&!e.elite&&e.wait>0)Bestiary.facets(g,e,z);
   if(m?.plates)for(let j=0;j<m.plates;j++){
    const q=toward(e,m.a+(j-(m.plates-1)/2)*.69,e.r+10*z);
    bead(q,'#fff198')
   }
   if(m?.key==='pounce'||e.rush?.key==='pounce'||parry(e)){
    const a=e.aim;
    for(const side of [-1,1]){
     const q=toward(e,a+side*1.15,e.r+19*z);
     for(const [c,w] of [[indigo,7.5],[cyan,3.6]])for(const k of [-1,1]){
      const u=toward(q,a+Math.PI+.72*k,11*z);
      line(g,q.x,q.y,u.x,u.y,c,w*z)
     }
    }
   }
   if((e.id===16||e.id===18)&&m&&(m.beams||m.echoes)){
    for(const q of r.enemies){
     if(q===e||q.hp<=0||!active(r,q))continue;
     const lit=(from,a)=>inRay(from,Math.cos(a),Math.sin(a),q,10);
     if(m.beams?.some(offset=>lit(e,m.a+offset))||m.echoes?.some(o=>!o.angles&&lit(o,o.a))){
      for(const side of [-1,1])bead(toward(q,m.a+side*Math.PI/2,q.r+15*z),gold)
     }
    }
   }
  }
 }
 return {active,choose,prepare,release,hit,beam,step,draw,signs}
})();
