'use strict';

// Mark the encounters with heavy strikes in the in-game field guide.
for(const i of [8,10,19,...BOSS_IDS]){
 FOES[i].desc+=(i===8?' 逆潮下':' ')+'标有「重击」的招式造成 2 点伤害，护盾可挡住溢出伤害。'
}

// A shuffled hand per wave avoids rooms filled entirely with snipers or miners.
const PACKS=[
 [[0,1,2,3,0,26],[0,1,2,3,26,27]],
 [[4,5,6,7,29,4],[4,5,6,7,29,30]],
 [[14,15,16,17,32,15],[14,15,16,17,32,33]]
];
const MOVES={
 pounce:['跳扑',.42], thorns:['毒刺',.38], bow:['追风连矢',.47], volley:['散射',.42],
 swoop:['俯冲',.37], wings:['翼刃',.33], spores:['毒孢',.43], sporeshell:['毒蕈',.29],
 charge:['熔火突进',.47], spit:['熔火双扇',.39], row:['连环雷',.33], cluster:['三角雷阵',.31],
 burst:['火球环',.46], flare:['火扇',.43], rock:['碎地',.44], crush:['重砸',.59],
 ram:['棘甲冲锋',.54], nettle:['千针',.44], hedge:['荆棘围栏',.34],
 storm:['追魂落雷',.34], curse:['暗影弹幕',.45], shadow:['移形换影',.5],
 rush:['重盾突击',.55], fissure:['裂地锤',.41], hammer:['火山重锤',.66],
 lamp:['星灯连射',.43], pinwheel:['旋光',.45], lunge:['折光连斩',.49], scythe:['弧光刃',.45],
 snipe:['狙击',.78], fork:['分光',.77], mine:['星雷',.32], shoal:['双星雷',.37],
 trident:['三棱辉光',.78], lattice:['棱镜切割',.34], sweep:['镜面星轮',.45],
 tackle:['陨星冲撞',.55], impact:['陨星坠地',.64], rain:['碎星落',.37],
 briar:['万棘齐发',.53], thicket:['荆棘牢笼',.87], pods:['爆裂孢子',.52], roots:['裂土长藤',.36],
 vines:['蔓生地刺',.39], snare:['猎食之根',.4],
 stampede:['熔炉冲撞',.68], cinder:['飞火流星',.51], quakes:['地裂连击',.4], furnace:['炉心震荡',.88],
 eruption:['熔岩喷发',.35], orbit:['星轨回旋',.52], prism:['三重折射',.83], eclipse:['日蚀裁决',.35],
 fold:['虚空折跃',.61], nova:['超新星',.9], comets:['群星坠落',.42]
};
const arcAngles=(n,spread)=>Array.from({length:n},(_,i)=>(i-(n-1)*.5)*spread);
const radialAngles=n=>Array.from({length:n},(_,i)=>TAU*i/n);
const toward=(o,a,d)=>({x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d});
const onFloor=(o,r)=>({x:clamp(o.x,L+r,R-r),y:clamp(o.y,T+r,B-r)});
const flyingFoe=id=>id===2||id===6||id===14||id===17||id===21||id===24||id===25||id===32||id===34;
// One recognisable lead-in per response. The first room teaches the
// difference between an archer drawing at range and a lunging moss ball.
const FOE_TELLS={
 pounce:'tellPounce',bow:'tellBow',crossbow:'tellBow',bowBash:'tellBash',sprigBond:'tellBond',
 charge:'tellCharge',powderDrop:'tellDrop',lunge:'tellLunge',driftTrap:'tellTrap'
};

class EncounterRun extends Run{
 startWave(){
  this.packOrder=[];this.callAt=0;
  if(!this.wave)this.nextTide=this.time+1.7;
  super.startWave()
 }
 rollEnemy(){
  if(!this.packOrder?.length)this.packOrder=shuffle(PACKS[this.floor][this.room.stage>0?1:0]);
  return this.packOrder.pop()
 }
 createEnemy(s){
  super.createEnemy(s);
  const e=this.enemies.at(-1),intro=this.room.kind==='fight'&&this.index===0&&this.floor===0;
  const hp=e.boss?[1.58,1.88,2.08][this.floor]:e.guard?1.32:e.elite?(this.floor?1.5:1.66):intro?1.1:[1.48,1.38,1.28][this.floor];
  e.max=e.hp=Math.round(e.max*hp);
  e.speed*=e.boss||e.elite?1.61:intro?1.25:1.57;
  e.cd=e.boss?.34:(intro?.5:.15)+Math.random()*.30;
  e.first=e.boss||e.guard||intro?0:Math.floor(Math.random()*2);
  e.orbit=Math.sin(e.phase)<0?-1:1;
  e.moveName='';e.stagger=e.backstep=e.sequence=0;
  Aftermath.init(this,e,s);
  if(!e.boss&&!e.guard&&!e.dummy&&!this.practice&&!s.hatch){
   e.formation=true;Formation.init?.(this,e,s)
  }
  if(e.boss){
   Sovereigns.of(e).init?.(this,e);
   this.sound('roar'+(e.id>=20?e.id:this.floor))
  }
 }
 damage(e,d,crit=false,source=null,dot=false,credit=source){
  if(e.hp<=0||e.shielded)return;
  if(e.boss)d=Sovereigns.of(e).modify?.(this,e,d,crit,source,dot)??d;
  if(e.stagger>0)d*=1.3;
  if(Counterplay.active(this,e))d*=Counterplay.hit(this,e,source,crit,dot);
  if(e.plan?.guard&&e.wait>0&&source&&!dot&&Math.cos(angle(e,source)-e.aim)>.2){
   d*=.53;
   if(!(e.blockAt>this.time)){
    e.blockAt=this.time+.28;
    this.sparks(toward(e,e.aim,e.r+5),'#ffe982',6);this.sound('ward')
   }
  }
  const health=e.hp;
  super.damage(e,d,crit,source,dot,credit);
  if(e.formation&&e.hp>0)Formation.hit?.(this,e,health-e.hp,source,dot);
  if(e.boss&&e.hp>0)Sovereigns.struck(this,e,health-e.hp,source,dot);
  if(e.id>=26&&e.hp>0)Bestiary.hit(this,e,health-e.hp,dot);
  if(e.boss&&e.hp<=0&&this.room.kind==='boss'){
   // End danger on the lethal hit, even inside a projectile or cast sweep.
   // A secondary body is part of its owner's fight, never extra loot.
   for(const unit of this.enemies)if(unit.hp>0){
    this.sparks(unit,'#ffd7a5',7);unit.hp=0
   }
   for(const b of this.bullets)if(!b.friend)b.life=0;
   this.hazards=[];this.casts=[];this.pending=[]
  }
  if(e.id<26&&e.elite&&e.hp>0&&e.hp<=e.max*.5&&!e.countered){
   e.countered=true;
   const across=angle(e,this.p)+Math.PI*.5;
   if(e.id===8)this.lineFall(this.p,across,2,112,46,.96);
   else if(e.id===9||e.id===18)this.hostileCross(this.p.x,this.p.y,across,1);
   else this.pursuit(e,3,59,.33,.83)
  }
  if(e.hp<=0){
   if(e.afterlife)Aftermath.die(this,e);
   e.sequence++;e.moveName=e.act='';e.plan=e.rush=null;e.stagger=e.wait=e.burst=e.anchorUntil=0
  }
 }
 hurt(o){
  if(this.room.kind==='boss'&&this.boss?.hp<=0)return;
  super.hurt(o)
 }
 tickHazards(dt){
  // Sample live attack shapes before the fuse or laser timer advances.
  if(!this.room.clear&&this.room.kind!=='boss')Counterplay.step(this,dt);
  super.tickHazards(dt)
 }
 // Lead only the first portion of a steady walk. The target is immutable
 // once a warning appears, even if the player dashes or reverses.
 lead(goal,amount){
  const prev=this.history.at(-8);
  if(goal!==this.p||!prev||goal.dash>0)return {x:goal.x,y:goal.y};
  const v=dist(goal,prev);
  return onFloor(toward(goal,angle(prev,goal),Math.min(amount,v*amount/27)),12)
 }
 chooseMove(e,p,d,los){
  const n=e.pattern+e.first,odd=n%2,cycle=(...moves)=>moves[n%moves.length];
  if(e.boss)return Dominion.choose(this,e,p,d,los);
  const choice=e.formation&&Formation.choose?.(this,e,p,d,los);
  if(e.id>=26){
   const move=choice||Bestiary.choose(this,e,p,d,los);
   // A narrow line of sight through columns can be too small for the
   // drill or even for either claw. Reposition before locking in a tell.
   if(e.id===31&&d>=88){
    const a=angle(e,p);
    if(move==='crusherBore'&&!this.sight(e,p,e.r,false)&&this.lane(e,a,d)<d-37)return '';
    if(move==='viceGrip'&&![-58,58].some(k=>{
     const q={...onFloor(toward(e,a+Math.PI/2,k),21),r:21,id:31};
     return this.lane(q,angle(q,p),dist(q,p))>dist(q,p)-26
    }))return ''
   }
   return move
  }
  if(choice)return choice;
  const tactic=Counterplay.choose(this,e,d,los)||Tactics.choose(this,e,p,d,los);
  if(tactic)return tactic;
  switch(e.id){
   case 0:return odd&&d<355&&los?'thorns':d<188&&los?'pounce':'';
   case 1:return los&&(d<750||e.guard)?(odd?'volley':'bow'):'';
   case 2:return d<264?(odd&&los?'wings':'swoop'):'';
   case 3:return odd||!los?'sporeshell':'spores';
   case 4:return los&&d<295&&!odd?'charge':los&&d<492?'spit':'';
   case 5:return odd?'cluster':'row';
   case 6:return los&&d<588?(odd?'flare':'burst'):'';
   case 7:return d<115&&los?'crush':d<515?'rock':'';
   case 8:return cycle(d<385&&los?'ram':'hedge',los?'nettle':'hedge',d<230?'thicket':'hedge',los?'ram':'hedge');
   case 9:return cycle('storm','curse','shadow','curse');
   case 10:return cycle(los&&d<470?'rush':'fissure','fissure',d<162?'hammer':los?'rush':'fissure',d<185?'hammer':'fissure');
   case 14:return los&&d<650?(odd?'pinwheel':'lamp'):'';
   case 15:return los&&d<389?(odd&&d<130?'scythe':'lunge'):'';
   case 16:return odd?'fork':'snipe';
   case 17:return d<390?(odd?'shoal':'mine'):'';
   case 18:return cycle('trident','lattice','sweep','lattice');
   case 19:return cycle(d<496&&los?'tackle':'rain',d<278?'impact':'rain','rain',los?'tackle':'rain')
  }
  return ''
 }
 // Stop a dash at the first solid pixel along the announced lane. A shallow
 // collision must never cause the enemy to slide out of its warning stripe.
 lane(e,a,range){
  const fly=flyingFoe(e.id);
  for(let j=3;j<=range;j+=3){
   const {x,y}=toward(e,a,j);
   if(x<L+e.r||x>R-e.r||y<T+e.r||y>B-e.r||this.collision(x,y,e.r,fly))return j-3
  }
  return range
 }
 blinkPoint(e,p){
  const a=angle(p,e)+e.orbit*1.72;
  for(let i=0;i<10;i++){
   const dest=onFloor(toward(p,a+i*2.4,255),e.r+12);
   if(dist(dest,p)>158&&!this.collision(dest.x,dest.y,e.r+2)&&this.sight(dest,p,5))return dest
  }
  return {x:e.x,y:e.y}
 }
 telegraph(e,key,repeat=false){
  const p=this.enemyGoal(e),[name,seconds]=MOVES[key];
  const lead=key==='bow'?121:['snipe','stampede','lunge','ram','rush','tackle'].includes(key)?64:
   ['pounce','swoop','charge'].includes(key)?36:['thorns','volley','spores','briar','nettle','cinder','curse','flare'].includes(key)?93:0;
  // Read steady movement before committing. Once the cue appears, the lane
  // is fixed. Baiting a shot and turning still works at every difficulty.
  const track=!!lead&&!!this.index&&this.room.kind!=='range'&&!e.guard;
  const goal=this.lead(p,track?lead*(1.16+.08*this.floor):lead),a=angle(e,goal),d=dist(e,goal);
  const m=e.plan={key,goal,a,repeat};
  e.aim=e.a=a;e.tx=goal.x;e.ty=goal.y;
  e.moveName=name;e.act=key;
  e.wait=e.duration=repeat?.38:seconds;
  const fan=(n,spacing,speed)=>{m.angles=arcAngles(n,spacing);m.speed=speed};
  const ring=(n,speed)=>{m.angles=radialAngles(n);m.speed=speed};
  const rush=(range,speed)=>{
   const reach=Math.min(range,d+(e.boss?147:69));
   m.length=this.lane(e,a,reach);m.speed=speed;
   if(m.length<reach&&[4,8,19].includes(e.id)&&Counterplay.active(this,e))m.crash=toward(e,a,m.length+3)
  };
  const zone=(radius,hole=0)=>{
   m.radius=radius;m.hole=hole;
   if(e.boss&&hole)m.spikes=radialAngles(e.rage?20:16)
  };
  switch(key){
   case 'pounce':rush(162,400);break;
   case 'thorns':fan(3,.35,193);break;
   case 'bow':fan(1,0,347);break;
   case 'volley':fan(3,.216,275);break;
   case 'swoop':rush(236,479);break;
   case 'wings':fan(2,.26,257);break;
   case 'spores':fan(3,.4,205);break;
   case 'charge':rush(273,491);break;
   case 'spit':fan(4,.24,228);break;
   case 'burst':ring(8,187);break;
   case 'flare':fan(5,.22,225);break;
   case 'crush':m.guard=true;zone(103);break;
   case 'rock':
    m.guard=true;
    if(d>=175&&!e.guard&&this.sight(e,goal,9)){
     m.boulder=true;fan(1,0,174);e.wait=e.duration=.72
    }
    break;
   case 'ram':rush(362,536);break;
   case 'nettle':fan(7,.21,232);break;
   case 'curse':fan(3,.33,232);break;
   case 'shadow':case 'fold':m.blink=this.blinkPoint(e,p);break;
   case 'rush':m.guard=true;rush(429,596);break;
   case 'hammer':m.guard=true;zone(138);break;
   case 'fissure':m.guard=true;break;
   case 'lamp':fan(4,.29,247);break;
   case 'pinwheel':ring(9,183);break;
   case 'lunge':rush(325,665);break;
   case 'scythe':zone(98);break;
   case 'snipe':m.beams=[0];break;
   case 'fork':m.beams=[-.16,.16];break;
   case 'mine':fan(3,.3,212);break;
   case 'shoal':ring(6,181);break;
   case 'trident':case 'prism':m.beams=arcAngles(3,key==='prism'?.37:.25);break;
   case 'sweep':ring(12,197);break;
   case 'tackle':rush(463,620);break;
   case 'impact':zone(205,82);break;
   case 'briar':fan(e.rage?11:9,.17,249);break;
   case 'thicket':zone(e.elite?205:285,e.elite?88:123);break;
   case 'pods':ring(16,176);break;
   case 'stampede':rush(609,729);break;
   case 'cinder':fan(9,.209,259);break;
   case 'furnace':zone(326,134);break;
   case 'orbit':m.angles=radialAngles(24).filter((v,i)=>i%8<5);m.speed=187;break;
   case 'nova':zone(377,158);break
  }
  (e.boss?Dominion:e.id>=26?Bestiary:Tactics).prepare(this,e,m,a,d,p);
  if(e.formation)Formation.start?.(this,e,key);
  if(e.boss)Sovereigns.of(e).prepare?.(this,e,m,a,d,p);
  // Crown seeds and ore splinters leave the central dodge lane empty.
  if(d>182&&(key==='thornCrown'||key==='oreDump')&&this.sight(e,goal,7)){
   m.angles=key==='thornCrown'?[-.57,.57]:[-.42,.42];m.speed=key==='thornCrown'?169:212
  }
  m.echoes?.forEach((q,index)=>{q.move=key;q.origin=index});
  if(Counterplay.active(this,e))Counterplay.prepare(this,e,m,d);
  if((e.boss||(this.hard||this.floor>0)&&e.elite)&&(m.radius||m.length)){
   m.heavy=true;e.moveName='重击 ×2 · '+name;
   e.wait=e.duration=seconds+.11;
   const pos=m.length?toward(e,a,m.length*.54):e;
   const offset=m.length?e.r+41:(m.radius+m.hole)*.5;
   // Keep the label on one side throughout the wind-up, away from the player.
   const points=[1,-1].map(side=>onFloor(toward(pos,a+side*Math.PI*.5,offset),50));
   m.label=points.sort((x,y)=>dist(y,p)-dist(x,p))[0]
  }
  if(m.beams||e.boss||e.elite&&m.length||m.heavy||m.boulder)this.sound('warn');
  else if(FOE_TELLS[key]&&!e.elite&&Counterplay.active(this,e))this.sound(FOE_TELLS[key])
 }
 // Stagger, phase changes and death interrupt chained attacks. Telegraphs
 // for environmental effects already placed on the ground remain independent.
 follow(e,delay,fn){
  const sequence=e.sequence;
  this.after(delay,()=>{
   if(e.hp>0&&!e.shielded&&e.sequence===sequence&&!this.room.clear)fn()
  })
 }
 salvo(e,a,offsets,speed,key=e.move||e.lastCast){
  const origin=Ordnance.muzzle(e,key,offsets.length,a,speed);
  for(const delta of offsets){
   const b=this.bullet(origin,a+delta,speed*(this.hard?1.15:1)*(e.boss||e.elite?1.1:1),1,e.boss?6.4:5.4,'#ff594a',null,false,5);
   if(e.charged)b.s*=1.07
  }
  if(key==='pods')Detonation.emit(this,e,49,'enemy',{style:'bud'},true);
  else this.sound('foe')
 }
 opening(e,seconds,voice='ward'){
  e.sequence++;e.stagger=seconds;e.cd=.14;e.moveName='失衡';
  this.ring(e,'#ffe072',e.boss?119:e.elite?80:54,.36,'stagger');this.sound(e.boss?'yield'+e.id:voice)
 }
 // Spaced, time-offset marks are dodgeable by walking. Follow-up marks lock
 // a fresh position only when their own visible countdown begins.
 fall(o,r,time,fuse=false){
  if(!(o.x>=L&&o.x<=R&&o.y>=T&&o.y<=B))return;
  const blueFuse=fuse&&this.room.kind!=='boss';
  // A blue core needs enough clearance for both its icon and a blade.
  if(blueFuse&&this.collision(o.x,o.y,10))return;
  this.bomb(o.x,o.y,r,time);
  if(blueFuse)this.hazards.at(-1).blueFuse=true
 }
 lineFall(o,a,n,gap,r,delay,interval=.1,fuse=false){
  for(let i=-n;i<=n;i++)this.fall(toward(o,a,i*gap),r,delay+Math.abs(i)*interval,fuse)
 }
 pursuit(e,n,r,gap,delay){
  for(let i=0;i<n;i++)this.follow(e,gap*i,()=>this.fall(this.enemyGoal(e),r,delay))
 }
 // In high tide, a charged enemy can call three parallel beams. All lanes
 // lock together, with enough space between them to sidestep and hold.
 tide(e){
  if(this.time<this.nextTide||this.hazards.some(o=>o.kind==='cross'||o.kind==='beam'))return;
  this.nextTide=this.time+7.2;
  const horizontal=Math.abs(this.p.x-e.x)>Math.abs(this.p.y-e.y);
  const a=horizontal?0:Math.PI/2,lanes=[];
  for(const offset of [-155,0,155]){
   const q=horizontal?{x:L,y:this.p.y+offset}:{x:this.p.x+offset,y:T};
   if(q.x<=R&&q.x>=L&&q.y<=B&&q.y>=T)lanes.push(q)
  }
  this.mark(this.p,'tide',10,1.12,'',o=>{
   for(const q of o.lanes)this.cut(q,o.a,1,o.r,false,'#ff527d')
  },{a,lanes});
  this.sound('warn')
 }
 // A marked heavy hit is still one damage event. Let hurt() process the
 // final point so shield breaks, emergency supplies and i-frames apply once.
 contact(e,heavy){
  const p=this.p;
  if(p.iframe>0||this.busy||this.room.clear||this.practice)return;
  if(heavy){
   if(p.shield>=2)p.shield--;
   else if(!p.shield&&p.hp>=2)p.hp--;
   this.pop(p,'重击','#ff9b72',17)
  }
  this.hurt(e)
 }
 waveHit(e,m){
  const d=dist(e,this.p),r=this.p.r;
  if(d<r+m.radius&&(!m.hole||d+r>m.hole))this.contact(e,m.heavy);
  this.effects.push({kind:'waveHit',id:e.id,x:e.x,y:e.y,r:m.radius,hole:m.hole||0,color:FOES[e.id].aura||'#ff9059',life:.32,max:.32});
  if(m.spikes)for(const offset of m.spikes){
   const a=m.a+offset,o=toward(e,a,m.radius-20);
   o.foeId=e.id;
   if(o.x>L&&o.x<R&&o.y>T&&o.y<B)this.bullet(o,a,this.hard?285:239,1,6,'#ff815c',null,false,4)
  }
  this.shake=Math.max(this.shake,e.boss?4:2);this.sound('slam')
 }
 enemyAction(e){
  const m=e.plan,{a,goal,key}=m;
  const hot=e.rage||e.charged;
  e.wait=0;e.act='';e.lastCast=key;if(!m.repeat)e.pattern++;e.plan=null;
  const cooldown=e.boss?(hot?.49:.65):e.elite?.51:e.guard?.8:(this.floor===0&&this.index!==0?.56:.69)+Math.random()*.34;
  e.cd=cooldown*Ordnance.recovery(this,e)/(this.hard?1.17:1)/(e.charged?1.15:1);
  if(e.charged&&!m.repeat&&e.pattern%2){
   if(this.index!==0&&this.time>=this.nextTide)this.tide(e);
   else if(this.hazards.filter(o=>o.kind==='bomb').length<5)this.fall(this.enemyGoal(e),56,.99)
  }
  if(e.formation)Formation.fired?.(this,e,m);
  if(m.length!=null){
   e.burst=m.length/m.speed;e.v=m.speed;e.rush=m;
   if(e.burst<=0)this.endRush(e);
   return
  }
  if(m.angles)this.salvo(e,a,m.angles,m.speed);
  if(m.beams)for(const offset of m.beams)Counterplay.beam(this,e,m,e,a+offset);
  if(m.radius)this.waveHit(e,m);
  if(e.boss&&Sovereigns.of(e).fire?.(this,e,m))return;
  if(Counterplay.release(this,e,m))return;
  if((e.boss?Dominion:e.id>=26?Bestiary:Tactics).fire(this,e,m))return;
  const next=(dt,offsets,velocity,turn=0)=>this.follow(e,dt,()=>this.salvo(e,a+turn,offsets,velocity,key));
  const fan=(dt,n,spacing,speed)=>next(dt,arcAngles(n,spacing),speed);
  const ring=(dt,n,speed,turn=0)=>next(dt,radialAngles(n),speed,turn);
  const radial=(n,r,s,delay,fuse=false)=>{for(const t of radialAngles(n))this.fall(toward(goal,a+t,r),s,delay,fuse)};
  const across=a+Math.PI/2;
  switch(key){
   case 'bow':fan(.21,1,0,380);break;
   case 'volley':case 'wings':e.backstep=.26;break;
   case 'spores':fan(.39,2,.4,228);break;
   case 'sporeshell':this.lineFall(goal,across,1,105,42,.84);break;
   case 'spit':fan(.24,3,.24,261);break;
   case 'row':this.lineFall(goal,across,1,115,52,.82,.1,true);break;
   case 'cluster':this.fall(goal,49,.86,true);radial(3,112,41,1.11,true);break;
   case 'burst':if(e.guard||hot)ring(.39,8,211,Math.PI/8);break;
   case 'flare':fan(.32,4,.22,255);break;
   case 'rock':this.lineFall(goal,a,m.boulder?1:2,91,44,.73);break;
   case 'crush':ring(.16,6,171);break;
   case 'nettle':fan(.29,6,.21,264);break;
   case 'hedge':this.lineFall(goal,across,2,107,46,.81);break;
   case 'storm':this.pursuit(e,4,60,.34,.76);e.cd+=.36;break;
   case 'curse':fan(.29,4,.24,263);fan(.62,3,.33,236);break;
   case 'fold':case 'shadow':{
    this.ring(e,'#f9aaff',e.r+35,.33,'gateFlicker');this.sparks(e,'#cc97ff',16);
    Object.assign(e,m.blink);this.ring(e,'#fbd7ff',e.r+34,.33,'gateFlicker');
    const x=angle(e,goal);
    this.follow(e,.28,()=>this.salvo(e,x,arcAngles(e.boss?9:5,.21),209));
    if(e.boss)this.hostileCross(goal.x,goal.y,Math.PI/4,.9);
    break
   }
   case 'fissure':this.lineFall(goal,a,2,98,48,.74);fan(.15,5,.25,222);break;
   case 'hammer':this.opening(e,.9);ring(.12,11,218);break;
   case 'lamp':fan(.27,3,.29,274);break;
   case 'pinwheel':ring(.34,9,224,Math.PI/9);break;
   case 'scythe':fan(.09,4,.29,248);break;
   case 'mine':this.fall(e,78,1.14);this.fall(goal,57,.94);e.backstep=.31;break;
   case 'shoal':this.lineFall(goal,across,1,126,53,.93);break;
   case 'lattice':this.hostileCross(goal.x,goal.y,e.pattern%4===0?0:Math.PI/4,.91);break;
   case 'sweep':ring(.4,12,226,Math.PI/12);break;
   case 'impact':this.opening(e,.83);ring(.04,12,201);break;
   case 'rain':this.pursuit(e,3,63,.32,.79);break;
   case 'briar':fan(.24,8,.17,269);if(hot)fan(.54,9,.17,255);break;
   case 'thicket':if(e.boss)this.opening(e,1.06);break;
   case 'pods':ring(.33,16,202,Math.PI/16);if(hot)ring(.65,16,214);break;
   case 'roots':this.lineFall(goal,a,3,102,54,.74,.13);fan(.3,5,.32,218);break;
   case 'vines':this.lineFall(goal,across,3,113,57,.81,.08);if(hot)this.pursuit(e,2,56,.47,.91);break;
   case 'snare':this.pursuit(e,5,63,.35,.74);e.cd=1.3;break;
   case 'cinder':
    fan(.25,8,.209,241);fan(.49,9,.209,228);
    if(hot)this.pursuit(e,2,58,.51,.79);
    break;
   case 'quakes':
    this.lineFall(goal,across,3,111,56,.76);
    this.follow(e,.47,()=>this.lineFall(this.p,a,2,123,58,.79));break;
   case 'furnace':this.opening(e,1.12);break;
   case 'eruption':this.pursuit(e,hot?5:4,68,.32,.8);radial(4,178,53,1.09);e.cd=1.18;break;
   case 'orbit':
    for(let i=1;i<(hot?5:4);i++)next(.29*i,m.angles,181+i*9,e.orbit*.14*i);
    e.cd+=.49;break;
   case 'eclipse':
    this.hostileCross(goal.x,goal.y,0,.84);
    this.follow(e,.53,()=>this.hostileCross(goal.x,goal.y,Math.PI/4,.88));
    if(hot)this.pursuit(e,2,55,.51,.88);
    e.cd+=.43;break;
   case 'prism':
    if(hot)this.follow(e,.16,()=>this.hostileCross(goal.x,goal.y,Math.PI*.25,.87));
    break;
   case 'nova':this.opening(e,1.28);break;
   case 'comets':
    this.pursuit(e,hot?5:3,67,.35,.76);
    radial(5,205,61,1.25);e.cd+=.56;
    break
  }
 }
 endRush(e){
  const m=e.rush;
  e.burst=0;e.rush=null;e.backstep=.17;
  if(m.retreat){e.backstep=0;return}
  if(e.boss&&(Sovereigns.of(e).endRush?.(this,e,m)||Dominion.endRush(this,e,m)))return;
  if(e.id>=26&&Bestiary.endRush(this,e,m))return;
  const wall=m.crash;
  if(wall&&dist(e,wall)<22&&(wall.x<L+e.r||wall.x>R-e.r||wall.y<T+e.r||wall.y>B-e.r||this.collision(wall.x,wall.y,e.r))){
   // A crate destroyed during the wind-up cannot stun a charging enemy.
   e.backstep=0;this.opening(e,e.elite?1.14:.92,'slam');
   this.pop(e,'撞晕','#ffe181',16);this.sparks(toward(e,m.a,e.r),'#ffd894',12,184);
   return
  }
  if(m.key==='lunge'&&!m.repeat){
   e.backstep=0;this.telegraph(e,'lunge',true);return
  }
  if(e.id===0||e.id===2||e.id===15){e.cd=.47;return}
  if(e.id===4||e.id===8||e.id===10||e.id===12){
   this.fall(e,e.boss?78:55,.83);
   for(let i=1;i<=Math.floor(m.length/99);i++){
    this.fall(toward(e,m.a,-i*99),e.boss?55:43,.82+i*.067)
   }
  }
  if(e.elite||e.boss){
   this.sound('slam');this.shake=Math.max(this.shake,3);
   this.salvo(e,m.a,radialAngles(e.boss?14:9),e.boss?205:181);
   this.opening(e,e.boss?1.03:.78)
  }
 }
 reposition(e,p,d,los,t){
  if(e.formation&&Formation.walk?.(this,e,p,d,los,t))return;
  if(e.boss&&(e.anchorUntil>this.time||Sovereigns.of(e).walk?.(this,e,p,d,los,t)))return;
  const fly=flyingFoe(e.id),a=e.a=angle(e,p);
  const spacing=e.id>=26?Bestiary.spacing(e):[1,3,5,6,9,14,16,17,18].includes(e.id)?232:e.boss?Dominion.spacing(e):0;
  let dir=a,speed=e.speed;
  if(e.backstep>0){
   e.backstep-=t;dir+=Math.PI+e.orbit*.37;speed*=1.86
  }else if(!los||!this.sight(e,p,e.r,fly)){
   dir=this.path(e,fly)
  }else if(spacing&&d<spacing){
   dir+=d<spacing*.59?Math.PI+e.orbit*.5:e.orbit*1.43;speed*=.83
  }else if(d>150&&e.id===0)dir+=e.orbit*.37;
  if(e.id===2||e.id===17)dir+=Math.sin(this.time*4+e.phase)*.68;
  if(!e.boss)dir=(e.id>=26?Bestiary:Tactics).steer(this,e,p,d,los,dir,t);
  let vx=Math.cos(dir)*speed,vy=Math.sin(dir)*speed;
  for(const other of this.enemies)if(other!==e&&other.hp>0){
   const len=dist(other,e)||.1,push=other.r+e.r+6-len;
   if(push>0){const force=Math.min(96,push*5);vx+=(e.x-other.x)/len*force;vy+=(e.y-other.y)/len*force}
  }
  const x=e.x,y=e.y;
  this.move(e,vx*t,vy*t,fly);
  e.walk+=Math.hypot(e.x-x,e.y-y)*.15
 }
 enemyTick(e,dt){
  if(e.hp<=0)return;
  e.hit-=dt;e.ice-=dt;e.slow-=dt;e.fire-=dt;if(e.fire<=0)e.fireD=0;e.volt-=dt;
  if(e.fire>0&&this.step%24===0)this.damage(e,e.fireD,false,null,true);
  if(e.hp<=0||e.dummy)return;
  if(e.hatch)return Aftermath.junior(this,e,dt);
  if(e.boss&&Sovereigns.of(e).tick?.(this,e,dt))return;
  const fly=flyingFoe(e.id);
  if(!e.wait&&!e.burst)this.move(e,e.kx*dt,e.ky*dt,fly);
  e.kx*=.83;e.ky*=.83;
  if(e.stagger>0){
   e.stagger=Math.max(0,e.stagger-dt);
   if(!e.stagger)e.moveName='';
   return
  }
  if((e.ice>0||e.launched>this.time)&&!e.boss)return;
  const t=e.slow>0?dt*(e.boss?.86:e.elite?.7:.55):dt,heavy=e.rush?.heavy,leaping=e.rush?.retreat;
  if(e.burst>0){
   const stride=e.v*Math.min(e.burst,t);
   this.move(e,Math.cos(e.aim)*stride,Math.sin(e.aim)*stride,fly);
   e.burst-=t;
   if(this.step%3===0)this.sparks(e,'#ff996c',2,62);
   if(e.burst<=1e-6)this.endRush(e)
  }else if(e.wait>0){
   e.wait-=t;if(e.wait<=1e-6)this.enemyAction(e)
  }else{
   e.cd-=t;
   const p=this.enemyGoal(e),d=dist(p,e),los=this.sight(e,p,5);
   if(e.cd<.12)e.moveName='';
   if(e.cd<=0&&this.time>=this.callAt){
    const key=this.chooseMove(e,p,d,los);
    if(key){
     this.telegraph(e,key);
     // Small groups can still combine attacks, but not on the same frame.
     this.callAt=this.time+(e.boss?.23:this.hard?.085:.116)
    }
   }
   if(!e.plan&&!(e.pinned>this.time))this.reposition(e,p,d,los,t)
  }
  if(!leaping&&!e.rush?.retreat&&dist(this.p,e)<this.p.r+e.r-2)this.contact(e,heavy)
 }
}

// Read the actual action geometry so the preview and collision test agree
// even on rotated phone views and at the edge of the enlarged arena.
function drawThreats(g,r,t,{circle,line,scene}){
 const amber='#ffdf86',red='#ff5a63';
 const arc=(o,rad,start,end,color,width)=>{
  g.beginPath();g.arc(o.x,o.y,rad,start,end);g.strokeStyle=color;g.lineWidth=width;g.stroke()
 };
 const stripe=(o,a,length,width,progress,col)=>{
  const end=toward(o,a,length),stop=toward(o,a,length*progress);
  line(g,o.x,o.y,end.x,end.y,col+'38',width);
  line(g,o.x,o.y,end.x,end.y,col,2);
  line(g,o.x,o.y,stop.x,stop.y,amber,2.7);
  for(const side of [-1,1]){
   const tail=toward(end,a+side*.58,-12);
   line(g,end.x,end.y,tail.x,tail.y,amber,2.4)
  }
 };
 g.save();g.lineCap='round';
 Counterplay.draw(g,r,t,line,circle);
 for(const o of r.hazards)if(o.kind==='tide'){
  const progress=1-o.life/o.max;
  for(const q of o.lanes)stripe(q,o.a,o.a?ROOM_H:ROOM_W,o.r*2,progress,'#ff4f8a')
 }
 for(const e of r.enemies){
  if(e.hp<=0||e.shielded)continue;
  if(e.stagger>0){
   const rad=e.r+13;
   for(let j=0;j<3;j++)arc(e,rad,t*3+j*TAU/3,t*3+j*TAU/3+1.35,amber,3);
   if(e.elite)scene.label(g,'失衡',e.x,e.y+e.r+19,amber,15);
   continue
  }
  const m=e.plan;
  if(!m||e.wait<=0)continue;
  const progress=clamp(1-e.wait/e.duration,0,1);
  if(m.length!=null){
   stripe(e,m.a,m.length,2*e.r,progress,red);
   if(m.heavy)for(const side of [-1,1]){
    const edge=toward(e,m.a+Math.PI*.5,e.r*side),end=toward(edge,m.a,m.length);
    line(g,edge.x,edge.y,end.x,end.y,amber,2)
   }
  }
  if(m.beams)for(const offset of m.beams)stripe(e,m.a+offset,Math.hypot(ROOM_W,ROOM_H),20,progress,'#ff517f');
  if(m.echoes)Tactics.draw(g,m,progress,line,circle,stripe);
  if(e.id>=26||m.sweep)Bestiary.draw(g,e,m,progress,line,circle,stripe);
  if(m.boulder){
   stripe(e,m.a,dist(e,m.goal)+42,16,progress,'#ff8b49');
   scene.label(g,'重弹 ×2',e.x,e.y+e.r+21,amber,15)
  }else if(m.angles&&!e.boss&&!e.elite){
   Ordnance.tell(g,e,m.a,progress,circle)
  }else if(m.angles){
   const len=e.boss?127:91;
   for(const offset of m.angles){
    const start=toward(e,m.a+offset,e.r+3),end=toward(e,m.a+offset,len);
    line(g,start.x,start.y,end.x,end.y,red+'a3',1.7);
    const pt=toward(e,m.a+offset,e.r+4+progress*(len-e.r-4));
    circle(g,pt.x,pt.y,2.3,amber,true)
   }
  }
  if(m.radius){
   const {radius,hole}=m;
   circle(g,e.x,e.y,(radius+hole)*.5,'#ff354439',false,radius-hole);
   circle(g,e.x,e.y,radius,red,false,2.4);
   circle(g,e.x,e.y,hole+(radius-hole)*progress,amber,false,2.6);
   if(m.spikes)for(const offset of m.spikes){
    const a=m.a+offset;
    stripe(toward(e,a,radius-20),a,45,6,progress,red)
   }
   if(hole){
    circle(g,e.x,e.y,hole,'#77ffda',false,2.4);
    for(let j=0;j<8;j++){
     const q=toward(e,j*TAU/8,hole-10);
     circle(g,q.x,q.y,2.4,'#9affed',true)
    }
   }
  }
  if(m.blink){
   const q=m.blink;
   circle(g,q.x,q.y,e.r+10,'#ffc37a42',true);circle(g,q.x,q.y,e.r+10,amber);
   circle(g,q.x,q.y,e.r+10+(1-progress)*37,'#ff89de',false,2.5)
  }
  if(m.guard){
   arc(e,e.r+9,m.a-1.37,m.a+1.37,'#482e25',8);
   arc(e,e.r+9,m.a-1.37,m.a+1.37,amber,4)
  }
  if(m.heavy)scene.label(g,'重击 ×2',m.label.x,m.label.y+5,'#ffe9a4',17);
  else if(e.elite)scene.label(g,e.moveName,e.x,e.y+e.r+20,'#ffce8b',14)
 }
 Dominion.draw(g,r,t,{circle,line,scene});
 Sovereigns.paint('draw',g,r,t,{circle,line,scene});
 g.restore()
}
