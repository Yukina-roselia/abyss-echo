'use strict';

// Each foe gets one situational alternative. The opening wave and boss
// companions keep their shorter, familiar routines.
const Tactics=(()=>{
 const cards=[
  [0,'mossKick','蹬苔后跃',.59,'绕侧跳扑、吐出三枚毒刺。震地后跳时还会向远处抛刺，横移离开红圈。'],
  [1,'crossbow','交叉伏箭',.64,'预判连射，后撤时射出扇形箭。两侧亮起的弓影会交叉射击，横移离开交点。'],
  [2,'batVeil','蝠影折返',.66,'飞过掩体俯冲，折返时甩出翼刃。金圈亮起会绕后，避开落点和两道翼刃。'],
  [3,'sow','菌丝分蘖',.45,'连发交错毒孢，排布三处毒蕈。菌丝沿走向分叉，先退出脚下红圈，再折返。'],
  [4,'burrow','潜地熔道',.73,'冲锋留火，再向两侧喷火。看见金圈就远离，钻地的入口和出口都会喷发。'],
  [5,'fuseLine','倒燃引线',.41,'投下成排炸药或三角雷阵。倒燃引线从前方向身后引爆，侧移离开整条引线。'],
  [6,'corona','空心焰环',.75,'交替喷出火球环和两轮火扇。看到青色内圈，贴近内圈或退到外圈之外。'],
  [7,'stoneGate','石壁夹道',.55,'沿直线碎地，近身重砸。蓄力正面减伤。双排石壁中间安全，绕背反击。'],
  [8,'thornFork','分棘刺阵',.65,'精英 · 冲锋留刺，甩出荆棘或封路。环内安全。两扇尖刺间会生根，沿缺口前后走。'],
  [9,'phantom','镜影夹击',.78,'精英 · 连锁落雷、闪现连射。金圈是落点，紫色幻影会夹射。沿两扇魔弹的夹角撤离。'],
  [10,'bulwark','熔盾震环',.88,'精英 · 正面架盾，冲锋留火，地裂后重锤震地。震环内侧安全，绕背趁失衡反击。'],
  [14,'starTrail','逐光连珠',.59,'星弹与旋转星环交替出现。五束星光会依次扫射，逆着扫射方向穿过已经开火的位置。'],
  [15,'scissor','晶镰合剪',.62,'折返冲锋两次，近身挥出晶刃。双镰从两侧向内合拢，提前离开正面。'],
  [16,'escort','护航光狙',.88,'直线狙击或分叉光束，两翼还会伴射护航弹。光束不能斩断，横移到弹道之间。'],
  [17,'wakeMine','星潮尾雷',.48,'后撤时放下星雷，再投双雷和一圈星弹。追击时提防第二颗尾雷，绕侧接近。'],
  [18,'mirrorLane','镜廊切割',.96,'精英 · 分叉光束、十字切割与星环轮换。光束不能斩断，两道平行光束间还有一发慢弹。'],
  [19,'starAnvil','聚星重砸',.85,'精英 · 星陨封路，冲撞后震地。冲击环内安全，实心重砸要后退。避开两侧落星后趁失衡反击。']
 ];
 const keys=[];
 for(const [id,key,name,wait,text] of cards){
  keys[id]=key;
  const warning=FOES[id].desc.match(/ 逆潮下.*/);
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
 function plant(r,q,radius,life){
  if(!clear(r,q,5))return;
  let count=0;
  for(const h of r.hazards)if(h.kind==='bomb'&&h.life>0){
   if(dist(q,h)<(h.r+radius)*.58||++count>=(r.hard?7:5))return
  }
  r.fall(q,radius,life)
 }
 function fire(r,e,m){
  if(m.key!==keys[e.id])return;
  const {a,goal}=m,side=a+Math.PI*.5;
  for(const q of m.echoes||[]){
   if(m.blink&&dist(r.p,q)<=e.r+r.p.r+36)continue;
   if(!q.angles)r.cut(q,q.a,1,10,false,'#ff527d');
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
    for(const k of [1,0,-1])plant(r,toward(goal,m.dir,113*k),47,1.11-k*.23);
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
   const len=clamp(dist(q,m.goal),108,q.interval?162:355);
   q.angles.forEach((offset,i)=>{
    const a=q.a+offset,start=toward(q,a,12),end=toward(q,a,len);
    line(g,start.x,start.y,end.x,end.y,'#ff656794',1.9);
    const t=progress*(1-i*(q.interval?.128:0)),point=toward(q,a,12+t*(len-12));
    circle(g,point.x,point.y,3,violet,true)
   })
  }
 }
 return {choose,prepare,fire,steer,draw}
})();
