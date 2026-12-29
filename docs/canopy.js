'use strict';
// The three woodland wardens share an arena and warning colours, but no
// actions. Their counterplay never requires a new button or a target lock.
const Canopy=(()=>{
 const half=Math.PI/2,green='#7bffd4',silk='#ffbddf',gold='#ffe18a',sky='#94f3ff';
 const tree=['briar','rootLash','fruitFall','crownBloom','pods','rootClaws'];
 const loom=['silkDarts','silkLoom','silkHatch','silkShuttle','silkSling','silkBell'];
 const wind=['galeDive','galeFlock','galeBank','galeScythe','galeWheel','galePinions'];
 const book={
  11:{style:'扎根藏果',hint:'青果挡弹，躲到果后诱藤劈果',phase:'盘根',at:.58,
   desc:'青果只拦敌弹，躲在果后诱藤劈果能让树王自伤失衡。久站或直跑会招来地刺，盘根后当心第三爪。',
   deck:[tree,[...tree,'thicket']]},
  20:{style:'断丝反缚',hint:'射击或挥刀打破丝巢，反缚织母',phase:'繁织',at:.38,
   desc:'丝巢吐针，久站或直跑还会引来绷紧的丝线。击破任意一巢打断连招，反缚织母。繁织后多一枚丝巢。',
   deck:[loom,[...loom,'silkHem']]},
  21:{style:'引风撞壁',hint:'背靠墙等红线锁定，再横移让路',phase:'逐风',at:.66,
   desc:'枭王斜掠抢占侧翼，俯冲后回斩。引它撞墙可打断追击。逐风后连续折返，留意两段冲锋各自的红线。',
   deck:[wind,[...wind,'galeReturn']]}
 };
 Object.assign(MOVES,{
  rootLash:['断根长鞭',.86],fruitFall:['青果落枝',.84],rootClaws:['树爪钩扫',.77],
  silkDarts:['双梭吐针',.79],silkSling:['牵丝扑杀',.71],silkHem:['锁边收线',.89],
  galeBank:['侧翼掠袭',.69],galePinions:['合翼翎雨',.8],galeReturn:['逐风折返',.73]
 });
 const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const point=o=>({x:o.x,y:o.y});
 const valid=(r,q,n)=>q.x>L+n&&q.x<R-n&&q.y>T+n&&q.y<B-n&&!r.collision(q.x,q.y,n);
 function spawn(r,s){
  if(s.id!==11)return;
  // A fixed trunk belongs in the open, with a route around either side.
  const q={x:CX+(r.p.x>CX?-113:113),y:CY};
  if(dist(q,r.p)>235&&valid(r,q,55))Object.assign(s,q)
 }
 // Keep the first fruit on the approach line. A second gives the player
 // another firing position. Cocoons sit on different flanks of the loom.
 function site(r,e,a,len,list){
  for(let j=0;j<18;j++){
   const q=toward(e,a+(j%2?-1:1)*Math.ceil(j/2)*.41,len-(j>11?51:0));
   if(valid(r,q,36)&&dist(q,r.p)>53&&r.sight(e,q,13)&&list.every(o=>dist(o,q)>107))return q
  }
 }
 function hang(e,q){
  if(!q)return;
  const web=e.id===20;
  e.canopy.nodes.push({...q,r:web?22:28,hp:web?33:1,flash:0,actor:new WeakSet()})
 }
 function weave(r,e){
  const b=e.canopy;
  for(const k of (e.rage?[1,-1,0]:[1,-1])){
   if(b.nodes.length>=(e.rage?3:2))break;
   // New nests flank the line of fire. A third one directly between
   // hero and boss would be severed by every ordinary centre shot.
   const skew=k?(k>0?.88:-1.12):2.51;
   const q=site(r,e,angle(e,r.p)+skew*b.turn,k?194:224,b.nodes);
   if(q){hang(e,q);r.sparks(q,silk,5)}
  }
  b.weaveAt=r.time+6.3;b.snapped=false
 }
 function init(r,e){
  const b=e.canopy={nodes:[],weaveAt:Infinity,recent:[],turn:e.orbit,trail:[]};
  if(e.id===11){
   const a=angle(e,r.p);
   hang(e,site(r,e,a,Math.min(204,Math.max(124,dist(r.p,e)*.51)),b.nodes));
   hang(e,site(r,e,a+e.orbit*1.72,190,b.nodes))
  }else if(e.id===20)weave(r,e)
 }
 function awaken(r,e){
  // Keep existing nests breakable. Do not plant a fresh one inside a
  // projectile stream at the exact moment the new weave is announced.
  if(e.id===20)e.canopy.weaveAt=Math.max(e.canopy.weaveAt,r.time+2.3);
  if(e.id===21)e.canopy.turn*=-1
 }
 // A single projectile can cut multiple nests, but cannot mill the same
 // one every simulation substep. Stances, beams and arrows use one rule.
 function sever(r,e,q,b){
  if(e.hp<=0||q.hp<=0||q.actor.has(b))return;
  q.actor.add(b);q.flash=.13;
  q.hp-=Math.max(6,b.dmg||34);
  if(q.hp>0){r.sparks(q,silk,3,72);return}
  const state=e.canopy;
  state.nodes=state.nodes.filter(o=>o!==q);
  state.snap={...point(q),life:.42};
  r.sparks(q,sky,12);r.sound('blade');
  if(e.stagger>0)return;
  // Cancel both the current telegraph and pending beats bound to sequence.
  if(e.plan&&!e.plan.repeat){e.pattern++;e.lastCast=e.plan.key}
  e.plan=e.rush=null;e.burst=e.wait=e.backstep=e.anchorUntil=0;e.act='';
  r.pop(e,'反缚',sky,16);r.damage(e,e.max*.024,false,null,true);
  // Cutting either nest still interrupts a cast. The second cut of the
  // same weave grants a shorter punish instead of another full stun.
  if(e.hp>0)r.opening(e,state.snapped?(r.hard?.52:.68):1.17);
  state.snapped=true
 }
 function intercept(r,b){
  const e=r.boss,a=e?.canopy;
  if(!a||!a.nodes.length||e.hp<=0)return false;
  if(e.id===11&&!b.friend){
   for(const q of a.nodes)if(dist(q,b)<q.r+b.r){
    q.flash=.13;b.life=0;r.sparks(b,green,3,89);
    if(!(a.block>r.time)){a.block=r.time+.28;r.sound('ward')}
    return true
   }
  }else if(e.id===20&&b.friend){
   for(const q of a.nodes)if(dist(q,b)<q.r+b.r)sever(r,e,q,b)
  }
  return false
 }
 function ray(r,o,end,b){
  const e=r.boss;
  if(e?.id!==20||!e.canopy)return;
  const path={shape:'rail',...point(o),end,r:b.r||4};
  for(const q of e.canopy.nodes)if(Dominion.touches(q,path))sever(r,e,q,b)
 }
 // After two teaching moves, punish staying put or following a straight
 // line for half a second. A turn before the tell breaks the prediction.
 function course(r,e,lead){
  const p=r.p,b=e.canopy;
  if(e.pattern<2||p.dash>0)return;
  if(b.foot&&r.time-b.foot.time>=(r.hard?1.5:2.1))return point(p);
  const a=r.history.at(-31),mid=r.history.at(-16),d=a&&dist(a,p);
  if(d>81&&d<157&&Math.hypot(a.x+p.x-2*mid.x,a.y+p.y-2*mid.y)<13){
   const q=r.lead(p,2*d*lead);
   if(r.sight(p,q,8,false))return q
  }
 }
 function snare(r,e,b){
  if(e.stagger>0||b.nextSnare>r.time)return;
  const p=r.p,tree=e.id===11,lead=r.hard?.94:1.01,q=course(r,e,lead);
  if(!q)return;
  let area={shape:'disk',style:'bud',...q,r:51};
  if(!tree){
   let best;
   for(const n of b.nodes)if((!best||dist(n,p)<dist(best,p))&&r.sight(n,q,4))best=n;
   if(!best)return;
   area={shape:'rail',style:'web',...point(best),end:q,r:18}
  }
  b.nextSnare=r.time+(dist(p,q)<12?(r.hard?1.17:1.32):(r.hard?1.91:2.51));
  Object.assign(area,{kind:'decree',source:e,sequence:e.sequence,snare:q,life:lead,max:lead,window:lead});
  r.hazards.push(area);r.sound('warn');
  r.follow(e,lead,()=>{
   if(Dominion.touches(p,area))r.contact(area,r.hard);
   r.hazards.push({...area,kind:'sealGlow',life:.21,max:.21});
   r.sparks(q,tree?green:silk,9,133);r.sound(tree?'slam':'blade')
  })
 }
 function tick(r,e,dt){
  const b=e.canopy;
  if(!b.foot||dist(r.p,b.foot)>45)b.foot={...point(r.p),time:r.time};
  if(b.snap&&(b.snap.life-=dt)<=0)b.snap=null;
  if(e.id===21){
   if(!still&&e.burst>0&&!(r.step%2))b.trail.unshift({...point(e),a:e.aim,t:r.time});
   while(b.trail.length&&r.time-b.trail.at(-1).t>.21)b.trail.pop();
   return
  }
  if(e.id===11)e.kx=e.ky=0;
  snare(r,e,b);
  for(const q of b.nodes){
   q.flash=Math.max(0,q.flash-dt);
   if(e.id!==20)continue;
   for(const s of r.blades)if(s.end>r.time&&r.withinBlade(s,q,q.r)){
    sever(r,e,q,s);
    if(e.hp<=0)return true
   }
  }
  if(e.id===20&&!e.reprise&&b.weaveAt<=r.time&&e.stagger<=0&&!e.plan&&!e.burst)weave(r,e)
 }
 function walk(r,e,p,d,los,dt){
  if(e.id===11){e.a=angle(e,p);return true}
  if(e.id===20)return false;
  const b=e.canopy,a=e.a=angle(e,p);
  const speed=dt*e.speed*(e.rage?2.1:1.69);
  const dir=a+b.turn*(d>428?.93:d<249?2.17:1.45);
  const x=e.x,y=e.y;
  r.move(e,Math.cos(dir)*speed,Math.sin(dir)*speed,true);
  if(Math.hypot(e.x-x,e.y-y)<speed*.55&&!(b.bank>r.time)){b.turn*=-1;b.bank=r.time+.38}
  e.walk+=speed*.15;return true
 }
 function choose(r,e,p,d,los,list){
  const b=e.canopy,n=b.nodes.length,last=e.lastCast;
  if(!e.pattern&&!last)return list[0];
  // Weight a fresh attack and a response to positioning. Keep the first
  // two teaching cues readable, then let the room state alter the rhythm.
  const close=d<208,nearWall=dist(Dominion.wall(e,angle(e,p),e.r),p)<164;
  const pool=list.filter(k=>!b.recent.includes(k));
  const more=(k,a=3)=>{if(pool.includes(k))for(let j=0;j<a;j++)pool.push(k)};
  if(e.id===11){
   if(e.pattern===1&&last==='briar')return 'rootLash';
   if(n<2&&pool.includes('fruitFall'))return 'fruitFall';
   more(close?'rootClaws':d>424?'crownBloom':'rootLash');
   if(!los)more('fruitFall');
   if(e.rage&&d>130&&d<267)more('thicket');
   if(b.nodes.some(q=>dist(q,e)<d&&Math.cos(angle(e,q)-angle(e,p))>.974))more('rootLash',5)
  }else if(e.id===20){
   more(d>134&&d<256?'silkBell':n&&d<347?'silkSling':'silkShuttle');
   if(n>1)more('silkHem')
  }else{
   more(nearWall?'galeDive':close?'galeWheel':'galeBank');
   if(e.rage&&!close)more('galeReturn')
  }
  const active=pool.filter(k=>!((k==='rootClaws'||k==='galeWheel')&&d>314||k==='silkBell'&&(d<102||d>333)||k==='silkSling'&&d>409));
  return pick(active.length?active:pool)
 }
 // The leading edge of a capsule stops at the near face of the fruit.
 // Draw and resolve that shortened stroke, not the unclipped sight ray.
 function lash(r,e,m,a,d){
  const width=16,dx=Math.cos(a),dy=Math.sin(a);
  let length=Math.min(d+115,dist(e,Dominion.wall(e,a,width)));
  for(let n=3;n<=length;n+=3){
   const q=toward(e,a,n);
   if(r.collision(q.x,q.y,width,true)){length=n-3;break}
  }
  for(const q of e.canopy.nodes){
   const x=q.x-e.x,y=q.y-e.y,side=x*dy-y*dx,s=(width+q.r)**2-side**2;
   if(s<=0)continue;
   const t=x*dx+y*dy-Math.sqrt(s);
   if(t>=0&&t<length){length=t;m.fruit=q}
  }
  m.tip=toward(e,a,length);
  Dominion.score(e,m).rail(0,e,m.tip,width,'root')
 }
 function rush(r,e,m,a,reach,speed){
  e.a=e.aim=m.a=a;m.speed=speed;m.length=r.lane(e,a,reach);
  if(e.id===21&&m.length<reach)m.wallMark=toward(e,a,m.length)
 }
 function prepare(r,e,m,a,d,p){
  const b=e.canopy,hot=e.rage,side=b.turn;
  if(!m.repeat)b.recent=[...b.recent.slice(-2),m.key];
  switch(m.key){
   case 'thicket':
    // Beyond the thorn ring, one delayed root cuts across a long kite.
    if(d>277){
     const t=Sovereigns.intercept(r,p,172);
     Dominion.score(e,m).rail(.52,onFloor(toward(t,a+half,136),16),onFloor(toward(t,a-half,136),16),16,'root');
     m.open=1.06
    }
    break;
   case 'rootLash':lash(r,e,m,a,d);break;
   case 'fruitFall':{
    const {disk}=Dominion.score(e,m);
    const q=site(r,e,a,clamp(d*.69,138,329),b.nodes);
    if(q){m.drop=q;disk(0,q,56,'bud')}
    const g=onFloor(m.goal,21);
    if(!q||dist(g,q)>77)disk(q?.42:0,g,53,'bud');
    break
   }
   case 'rootClaws':{
    const {slice}=Dominion.score(e,m);
    for(let j=0;j<(hot?3:2);j++){
     const t=a+side*(j%2?-.73:.73);
     slice(.46*j,e,t,.88,44,j===2?305:252,'root')
    }
    m.open=.85;break
   }
   case 'silkDarts':{
    const {volley}=Dominion.score(e,m),active=b.nodes.length?b.nodes:[e];
    const lead=Sovereigns.intercept(r,p,185);
    for(const [j,q] of active.entries())volley(j*.285,q,angle(q,j?m.goal:lead),arcAngles(active.length===1?5:3,.28),hot?285:245,'web');
    break
   }
   case 'silkSling':{
    const q=b.nodes.filter(o=>dist(o,e)>106&&r.sight(o,e,e.r)).sort((u,v)=>dist(u,p)-dist(v,p))[0];
    const t=q?angle(e,q):a,reach=q?dist(e,q):0;
    // Swing past the anchor, or let go on the near side of a cramped one.
    const span=q?r.lane(e,t,reach+97)>=reach+90?reach+97:reach-86:Math.min(420,d+48);
    rush(r,e,m,t,span,hot?600:505);
    m.hook=q;break
   }
   case 'silkHem':{
    const {rail}=Dominion.score(e,m);
    const qs=b.nodes.length>=2?b.nodes:[-1,1].map(s=>onFloor(toward(m.goal,a+s*half,143),22));
    qs.forEach((q,j)=>rail(j*.22,e,q,12,'web'));
    const lead=Sovereigns.intercept(r,p,184);
    rail(.44,qs[0],onFloor(toward(lead,angle(qs[0],lead),91),15),15,'web');
    rail(.73,qs[0],qs.at(-1),19,'web');
    break
   }
   case 'galeDive':{
    const goal=course(r,e,1.09)||m.goal;
    rush(r,e,m,angle(e,goal),Math.min(882,dist(e,goal)+162),hot?771:676);break
   }
   case 'galeBank':{
    const tip=onFloor(course(r,e,.97)||toward(m.goal,a+side*half,132),e.r+6);
    rush(r,e,m,angle(e,tip),Math.min(571,dist(e,tip)+48),hot?852:719);
    break
   }
   case 'galeReturn':{
    if(m.repeat)e.duration=e.wait=.66;
    const goal=course(r,e,.98)||(m.repeat?Sovereigns.intercept(r,p,138):m.goal);
    rush(r,e,m,angle(e,goal),Math.min(698,dist(e,goal)+(m.repeat?217:155)),801);break
   }
   case 'galeWheel':case 'galeScythe':{
    // A final crosscut punishes just standing in the old gap.
    const q=course(r,e,1.6);
    if(q){
     const last={key:m.key},t=a+side*.81;
     Dominion.score(e,last).rail(1.06,onFloor(toward(q,t,-156),16),onFloor(toward(q,t,156),16),17,'wind');
     m.beats.push(...last.beats)
    }
    break
   }
   case 'galeFlock':{
    // Launch inside the clipped arena. The two middle flights converge
    // on the old course, leaving the outer gaps open for a sidestep.
    const target=course(r,e,1.25);
    for(const q of m.beats){
     for(let n=0;n<12&&r.collision(q.x,q.y,9,true);n++)q.x+=q.x<CX?30:-30;
     if(target&&Math.abs(q.y-CY)<88){q.a=angle(q,target);q.offsets=[-.11,0,.11]}
    }
    break
   }
   case 'galePinions':{
    const {volley}=Dominion.score(e,m),target=course(r,e,1.15);
    for(const j of [-1,1]){
     const q=onFloor(toward(e,a+half*j,86),17);
     const aim=j===side?target||Sovereigns.intercept(r,p,191):m.goal;
     volley(j===side?0:.33,q,angle(q,aim),arcAngles(hot||target?5:4,.156),hot?350:308,'wind')
    }
   }
  }
 }
 function fire(r,e,m){
  const b=e.canopy;
  // A planted target doesn't earn a free stun by ignoring the warning.
  // Cutting a nest or baiting the lash always interrupts the pursuit.
  if(e.id!==21&&m.open&&m.key!=='silkBell'&&course(r,e,1))m.open=0;
  if(m.key==='rootLash'){
   b.snap={...m.tip,life:.42};r.sound('slam');
   if(m.fruit){
    b.nodes=b.nodes.filter(q=>q!==m.fruit);
    r.sparks(m.fruit,green,14);r.pop(e,'断根',green,16);
    r.damage(e,e.max*.029,false,null,true);
    if(e.hp<=0)return true;
    m.open=1.34
   }
  }
  if(m.drop){
   if(b.nodes.length>=3)b.nodes.shift();
   hang(e,m.drop);r.sparks(m.drop,green,8)
  }
 }
 function endRush(r,e,m){
  if(m.key==='silkSling'){e.backstep=0;e.cd=.87;r.sound('dash');return true}
  if(e.id!==21)return false;
  const b=e.canopy;
  b.turn*=-1;e.backstep=0;
  if(m.wallMark&&dist(m.wallMark,e)<9&&r.lane(e,m.a,6)<6){
   r.pop(e,'撞晕',gold,16);r.sparks(toward(e,m.a,e.r),gold,15,210);
   r.damage(e,e.max*.026,false,null,true);
   if(e.hp>0)r.opening(e,1.57,'slam');
   return true
  }
  if(m.key==='galeDive')return false;
  if(m.key==='galeReturn'&&!m.repeat)r.telegraph(e,m.key,true);
  else if(m.key==='galeBank')e.cd=.39;
  else r.opening(e,.66);
  return true
 }
 function cue(r,e){
  const m=e.plan||e.rush,b=e.canopy;
  if(e.id===11){
   if(m?.fruit)return '青果截断长鞭，退到果后';
   if(m?.key==='rootLash')return '横移躲开长鞭';
   if(m?.key==='rootClaws')return '绕向爪背或拉开距离';
   if(m?.key==='fruitFall')return '让开落点，青果能挡弹';
   if(m?.key==='crownBloom')return '从花瓣缺口离开';
   if(m?.key==='thicket')return m.beats?'离开荆棘圈，再躲横扫':'躲进内圈或拉开距离'
  }else if(e.id===20){
   if(!b.nodes.length)return '丝巢未结，追击织母';
   if(m?.key==='silkSling')return '斩巢断扑，或横移避让';
   if(m?.key==='silkBell')return '走出红圈或打破丝巢';
   if(m?.key==='silkHem')return '避开交线，斩巢可断招'
  }else{
   if(m?.wallMark)return '红线撞墙，横移让路';
   if(m?.beats?.at(-1)?.shape==='rail')return '换向躲开最后的横斩';
   if(m?.key==='galeReturn'&&!m.repeat)return '横移后当心第二次折返';
   if(m?.key==='galeDive'||e.anchorUntil>r.time&&e.lastCast==='galeDive')return '避开冲锋，再让开回斩'
  }
 }
 const ink='#0a1024',white='#fff8d6',bark='#a56a43',teal='#268b88',leaf='#baf775';
 function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function plate(g,c,...v){
  g.beginPath();g.moveTo(v[0],v[1]);
  for(let j=2;j<v.length;j+=2)g.lineTo(v[j],v[j+1]);
  g.closePath();g.fillStyle=c;g.fill()
 }
 function fruit(g,q,split,v){
  // A solid blue-green guard emblem remains visible on red ground warnings.
  const shine=q.flash>0?white:green;
  g.save();g.translate(q.x,q.y);
  rect(g,-18,17,36,9,'#0912278c');rect(g,-6,-31,10,18,ink);rect(g,-3,-30,6,15,bark);
  plate(g,leaf,1,-22,9,-35,26,-34,17,-24);
  plate(g,'#4eb567',3,-22,26,-34,19,-23,11,-21);
  plate(g,'#99d05b',-4,-22,-17,-32,-25,-29,-19,-22);
  rect(g,-25,-14,50,30,ink);rect(g,-17,-21,34,45,ink);
  rect(g,-23,-11,46,23,teal);rect(g,-14,-18,28,39,teal);
  rect(g,-22,-11,39,19,shine);rect(g,-13,-18,26,32,shine);
  rect(g,-15,-12,8,4,white);rect(g,-19,-8,5,7,white);
  plate(g,ink,-12,-4,0,-10,12,-4,10,8,0,16,-10,8);
  plate(g,white,-8,-2,0,-6,8,-2,7,6,0,11,-7,6);
  plate(g,'#4999b9',0,-5,7,-2,6,6,0,10);
  if(split){
   for(const a of [-1,1]){
    g.save();g.translate(a*4*v,0);
    plate(g,gold,22*a,-17,34*a,-17,34*a,17,22*a,17,29*a,9,29*a,-9);
    g.restore()
   }
  }
  g.restore()
 }
 function nest(g,q,line,hot){
  const c=q.flash>0?white:silk;
  g.save();g.translate(q.x,q.y);
  rect(g,-13,18,26,7,'#10062699');
  plate(g,ink,0,-32,19,-15,22,11,12,23,-12,23,-22,11,-19,-15);
  plate(g,'#8d5088',0,-26,15,-12,18,11,10,20,-10,20,-18,11,-15,-12);
  plate(g,'#e762a8',0,-25,12,-12,14,5,2,15,-13,7,-15,-9);
  for(let j=-1;j<=1;j++){
   const y=j*10;
   line(g,-15,y+2,13,y-6,c,4);
   line(g,-13,y-6,15,y+4,'#bbdfff',2.3)
  }
  if(hot){
   plate(g,ink,-8,0,0,-10,8,0,0,10);plate(g,gold,-5,0,0,-7,5,0,0,7)
  }
  // A cut splits the silk's centre and shortens the visible life bar.
  if(q.hp<33)line(g,-5,-6,5,7,ink,4);
  rect(g,-18,22,36,8,ink);rect(g,-16,24,32*q.hp/33,4,c);g.restore()
 }
 function root(g,e,q,line){
  const a=angle(e,q),d=dist(e,q),v=Math.sin(q.y)*15;
  g.save();g.translate(e.x,e.y);g.rotate(a);
  for(const [shade,width] of [['#161b2a',11],['#67513f',7],['#ad804a',3]]){
   line(g,0,0,d*.48,v,shade,width);line(g,d*.48,v,d*.74,-v,shade,width);
   line(g,d*.74,-v,d,0,shade,width)
  }
  plate(g,'#539a64',d*.48,v,d*.45,v-14,d*.36,v-22,d*.39,v-7);
  plate(g,leaf,d*.48,v,d*.45,v-14,d*.4,v-18);g.restore()
 }
 function thorn(g,e,q,t,line){
  const d=dist(e,q);
  g.save();g.translate(e.x,e.y);g.rotate(angle(e,q));
  for(let n=55;n<d-8;n+=33){
   const a=(n-55)%66?-1:1;
   plate(g,'#ffa667',n-6,0,n,14*a,n+5,0)
  }
  line(g,0,0,d*t,0,white,2.5);g.restore()
 }
 function swoop(g,e,m,t,line){
  const b=e.canopy;
  for(const q of b.trail){
   g.save();g.translate(q.x,q.y);g.rotate(q.a);
   g.globalAlpha*=Math.max(0,1-(t-q.t)*4.7)*.57;
   for(const a of [-1,1]){
    plate(g,'#61ddf4',0,17*a,-18,53*a,-5,37*a,-9,61*a,15,32*a);
    line(g,-31,a*40,4,a*30,sky,3)
   }
   g.restore()
  }
  if(!m?.length&&!m?.wallMark)return;
  g.save();g.translate(e.x,e.y);g.rotate(m.a);
  if(!e.burst){
   const z=still?0:Math.floor(24*t)%5*5;
   for(let j=70+z;j<m.length-22;j+=75)for(const a of [-1,1]){
    const y=e.r*a;
    plate(g,'#ff946f',j,y,j-13,.66*y,j+12,.83*y,j+16,y)
   }
  }
  g.restore();
  if(m.wallMark){
   // A square stop with a crack marks a real wall, never an arbitrary range cap.
   g.save();g.translate(m.wallMark.x,m.wallMark.y);g.rotate(m.a);g.translate(20,0);
   rect(g,-9,-30,20,60,ink);rect(g,-6,-26,14,52,gold);
   for(let j=-1;j<=1;j++)plate(g,'#bb5b3d',-6,j*16-6,8,j*16,8,j*16+7,-6,j*16+1);
   plate(g,ink,-9,-15,4,-5,-3,3,7,18,-9,5,-4,-3);
   for(const a of [-1,1])line(g,-23,a*12,-12,0,white,4);
   g.restore()
  }
 }
 function draw(g,r,e,t,{line}){
  const b=e.canopy,m=e.plan||e.rush,tree=e.id===11;
  if(e.id===21){swoop(g,e,m,t,line);return}
  const v=still?0:Math.sin(t*7);
  g.save();g.lineCap='round';
  if(tree){
   for(const q of b.nodes)root(g,e,q,line);
   for(let j=-2;j<=2;j++){
    g.save();g.translate(e.x,e.y+18);g.rotate(j*.73);
    plate(g,ink,-16,0,9,0,14,24,4,37,15,53,-6,41,-1,24,-16,17);
    plate(g,bark,-11,0,6,0,10,23,-1,35,8,47,-3,39,3,23,-11,14);
    plate(g,'#d6b46f',-11,0,1,0,7,21,-2,32,2,22);
    g.restore()
   }
   if(m?.tip)thorn(g,e,m.tip,1-e.wait/e.duration,line);
   for(const q of b.nodes)fruit(g,q,m?.fruit===q,v)
  }else{
   for(const q of b.nodes){
    const hot=m?.hook===q||m?.key==='silkDarts'||m?.key==='silkHem';
    const a=angle(e,q);
    g.save();g.translate(e.x,e.y);g.rotate(a);
    const d=dist(e,q);
    // Pale silk is a tether, not a damaging laser.
    if(d>75){
     const y=hot?0:13+v*3;
     line(g,0,0,d*.5,y,'#dcaaff90',2.8);line(g,d*.5,y,d,0,'#dcaaff90',2.8);
     for(let j=54;j<d-25;j+=39){
      const dy=y*(1-Math.abs(j/d-.5)*2);
      plate(g,hot?gold:silk,j-5,dy,j,dy-4,j+5,dy,j,dy+4)
     }
    }
    g.restore();nest(g,q,line,hot)
   }
  }
  if(b.snap){
   const q=b.snap,t=still?.6:1-q.life/.42;
   g.globalAlpha*=Math.min(1,q.life*6);
   const end=toward(q,angle(q,e),dist(q,e)*t);
   if(tree){
    line(g,e.x,e.y,end.x,end.y,bark,9);
    thorn(g,e,end,1,line)
   }else{
    line(g,e.x,e.y,end.x,end.y,sky,5);
    rect(g,end.x-7,end.y-7,14,14,white)
   }
  }
  g.restore()
 }
 function crest(g,r,e,t,{line,scene}){
  const b=e.canopy;
  for(const q of r.hazards)if(q.snare&&q.kind==='decree'&&q.sequence===e.sequence){
   const name=e.id===11?'地刺 · 换位':'拉丝 · 横移';
   scene.label(g,(r.hard?'×2 ':'')+name,clamp(q.snare.x,L+85,R-85),q.snare.y+(q.snare.y>T+83?-59:65),gold,16)
  }
  if(e.id===20&&e.stagger>0&&b.snap){
   for(const a of [-1,1]){
    line(g,e.x-42,e.y-49*a,e.x+42,e.y+27*a,ink,8);
    line(g,e.x-42,e.y-49*a,e.x+42,e.y+27*a,silk,5)
   }
  }
 }
 return {book,spawn,init,awaken,choose,prepare,fire,endRush,tick,walk,intercept,ray,cue,draw,crest}
})();
