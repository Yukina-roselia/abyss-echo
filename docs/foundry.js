'use strict';
// The furnace floor. Every moving part belongs to its boss, including
// ground marks, pressure and the chain. Nothing outlives the encounter.
const Foundry=(()=>{
 const book={
  12:{style:'钻地追猎',hint:'引向墙边，横移躲开裂缝，趁卡钻反击。',
   desc:'潜行时熔脊就是本体。把钻头引向墙边再横移，避开裂缝与出土点，撞墙会使它长时间失衡。',phase:'熔脊',at:.63,
   deck:[['kilnDive','stampede','cinder','quakes','furnace','eruption','slagPress'],
         ['kilnDive','kilnFork','stampede','cinder','quakes','furnace','eruption','slagPress']]},
  22:{style:'过热反击',hint:'停火让炮膛降温，绕到蓝管一侧反击。',
   desc:'左右齐射时，金色粗线预示重弹。正面连击使炮膛积热。喷流预警时停火可让它哑火，绕背击破蓝色冷却管能泄压并打断射击。',phase:'红膛',at:.41,
   deck:[['fortBank','fortGuns','fortSiege','fortSalvo','fortVent','fortPurge'],
         ['fortBank','fortGuns','fortSiege','fortSalvo','fortVent','fortPurge','fortSplit']]},
  23:{style:'钩链牵引',hint:'被钩住时横移、闪避或挥刀断链。',
   desc:'钩爪会把你拖向狱卒，锁紧才造成伤害。横移挣脱、闪避或斩断锁链都能反制。横在地上的锁链也能砍断。',phase:'双枷',at:.54,
   deck:[['jailTow','jailHook','jailAxe','jailWalls','jailWheel','jailFence'],
         ['jailTow','jailHook','jailAxe','jailWalls','jailWheel','jailFence','jailRake']]}
 };
 Object.assign(MOVES,{
  kilnDive:['潜地破岩',.74],kilnFork:['双脊裂土',.81],
  fortBank:['联装副炮',.74],fortPurge:['超压喷流',1.15],fortSplit:['错列弹仓',.87],
  jailTow:['勾魂拖索',.79],jailFence:['横锁断路',.88],jailRake:['双枷夹击',.82]
 });
 const pi=Math.PI,half=pi/2,sides=[-1,1],blue='#61f6ec',gold='#ffd575',red='#ff5c50',pale='#fff4d7',iron='#281e33';
 const point=o=>({x:o.x,y:o.y});
 const lateral=(q,o,a)=>(q.y-o.y)*Math.cos(a)-(q.x-o.x)*Math.sin(a);
 const cross=(q,a,d)=>toward(q,a+half,d);
 const cap=(x,s)=>clamp(x,-s,s);
 function init(r,e){
  e.foundry={nose:angle(e,r.p),heat:21,lastHit:-10,locks:0,lockUntil:0,seen:{},turn:0,bore:null,tie:null};
  e.veil=0
 }
 function awaken(r,e){
  if(e.id===22)e.foundry.heat=Math.min(100,e.foundry.heat+27)
 }
 // Score variety, distance and the arena, not a phase counter. Longer
 // cooldowns on the signature moves leave space to use a different answer.
 function choose(r,e,p,d,los,list){
  // Count attempted moves too. Breaking the turret during its opener
  // must not restart the same warning when it recovers.
  const z=e.foundry,n=z.turn,age=key=>n-(z.seen[key]??-7);
  if(e.id===12&&age('kilnDive')>=4&&(!n||d>159&&d<760))return 'kilnDive';
  if(e.id===22){
   if(z.heat>=99&&age('fortPurge')>=3)return 'fortPurge';
   if(!n)return 'fortBank'
  }
  if(e.id===23&&age('jailTow')>=4&&los&&d<780&&d>105)return 'jailTow';
  let best=-100,choice;
  for(const key of list){
   if(key==='fortPurge'||age(key)<3)continue;
   let score=Math.min(8,age(key))*.32+Math.sin(e.phase+1.71*n+list.indexOf(key)*4.73);
   switch(key){
    case 'kilnDive':case 'jailTow':continue;
    case 'stampede':score+=d<680&&d>165&&los?.91:-5;break;
    case 'cinder':case 'fortBank':score+=los&&d>193?.49:-1.8;break;
    case 'furnace':score+=d<350?1.45:-1.5;break;
    case 'jailWheel':case 'fortVent':score+=d<258?1.68:-5;break;
    case 'jailAxe':score+=d<251&&los?1.55:-5;break;
    case 'jailHook':score+=d<630&&los?.7:-3;break;
    case 'jailFence':score+=d>300?.7:-.43;break;
    case 'fortSalvo':case 'jailWalls':case 'eruption':score+=!los||d>460?.94:0;break;
    case 'fortSplit':case 'kilnFork':case 'jailRake':score+=age(key)>3?1.32:0;break
   }
   if(score>best){best=score;choice=key}
  }
  return choice
 }
 // Stamp the actual floor, not a rectangle enclosing inaccessible corners.
 function limit(r,o,a,d,pad){
  for(let j=4;j<d+4;j+=4){
   const q=toward(o,a,Math.min(d,j));
   if(q.x<L+pad||q.x>R-pad||q.y<T+pad||q.y>B-pad||r.collision(q.x,q.y,pad))return toward(o,a,j-4)
  }
  return toward(o,a,d)
 }
 function stop(r,e,seconds,word){
  const z=e.foundry;
  z.tie=z.bore=null;e.veil=0;e.wait=e.burst=e.backstep=e.anchorUntil=0;
  e.plan=e.rush=null;e.act='';
  r.opening(e,seconds,'deflect');
  r.pop(e,word,gold,16);r.sparks(e,blue,8,133)
 }
 function prepare(r,e,m,a,d,p){
  const z=e.foundry,key=m.key,hot=e.rage;
  z.seen[key]=z.turn++;
  if(e.id===22){
   // The vent is on the hull, not the rotating gun. A rear attack never
   // becomes a frontal one just because the turret turned to telegraph.
   m.guard=false;
   if(key==='fortSiege')m.open=0
  }
  if(key==='stampede'){m.walled=m.length+4<Math.min(609,d+147);return}
  if(key!=='kilnDive'&&key!=='kilnFork'&&key!=='fortPurge'&&key!=='fortBank'&&key!=='fortSplit'&&key!=='jailFence'&&key!=='jailTow'&&key!=='jailRake')return;
  const {disk,rail,volley}=Dominion.score(e,m);
  if(key==='kilnDive'){
   // lane samples every three pixels. Sweep the final partial step too.
   const reach=Math.min(723,d+103),span=Math.min(reach,r.lane(e,a,Math.ceil(reach/3)*3)),jam=span<reach;
   const end=toward(e,a,span),total=.29+span/(hot?749:683);
   const size=jam?61:hot?99:86;
   m.bore={start:point(e),end,span,total,jam,size,a};
   const n=Math.ceil(span/134);
   for(let j=0;j<n;j++){
    const u=toward(e,a,span*j/n),v=toward(e,a,span*(j+1)/n);
    rail(total*(j+.66)/n,u,v,hot?21:17,'lava')
   }
   disk(total+.11,end,size,'shell');
   for(const q of m.beats)q.window+=q.at;
   m.open=jam?1.56:.6;return
  }
  if(key==='kilnFork'){
   const center=onFloor(Sovereigns.intercept(r,p,127),24);
   // A fork opens behind the marked slab. Retreating along the approach
   // lane is safe, running all the way down either fissure is not.
   disk(0,center,74,'shell');
   for(const j of sides){
    const end=limit(r,center,a+j*.66,296,18);
    if(dist(end,center)>57)rail(.52,center,end,23,'lava')
   }
   return
  }
  if(key==='fortPurge'){
   for(const offset of [-.61,0,.61]){
    // The centre jet reaches the approach door. The rear arc stays safe
    // even if the pilot moved behind the hull during the previous salvo.
    const b=!offset&&Math.cos(a-z.nose)>.67?a:z.nose+offset;
    rail(0,e,limit(r,e,b,1300,17),21,'gun')
   }
   volley(.46,e,z.nose,[-1.13,-.88,-.54,-.22,.22,.54,.88,1.13],268,'gun');
   if(hot)for(const j of sides){
    const b=z.nose+j*.305;
    rail(.61,e,limit(r,e,b,560,17),18,'gun')
   }
   return
  }
  if(key==='fortBank'){
   for(const j of sides){
    const port=cross(e,a,j*67),o=r.sight(e,port,8,false)?port:e;
    const b=angle(o,j===e.orbit?Sovereigns.intercept(r,p,183):m.goal);
    volley(j===e.orbit?0:.42,o,b,hot?[-.39,-.26,-.13,0,.13,.26,.39]:[-.34,-.17,0,.17,.34],hot?367:324,'gun')
   }
   return
  }
  if(key==='fortSplit'){
   // Alternating breaches in a two-row walking barrage.
   const center=onFloor(Sovereigns.intercept(r,p,133),126);
   for(let j=0;j<2;j++)for(let i=-2;i<=2;i++){
    if(i===(j?e.orbit:0))continue;
    const o=cross(toward(center,a,j*116-58),a,91*i);
    if(o.x>L+15&&o.x<R-15&&o.y>T+15&&o.y<B-15&&!r.collision(o.x,o.y,12))disk(j*.63,o,48,'shell')
   }
   return
  }
  if(key==='jailTow'){
   // Predict steady movement once. After the tell starts, the marked
   // chains can never swivel to catch a sidestep.
   const aim=angle(e,Sovereigns.intercept(r,p,151));
   e.aim=e.a=aim;
   rail(0,e,limit(r,e,aim,Math.min(823,d+127),12),17,'chain');
   if(hot){
    const side=Math.cos(aim-a)<.987?a:a+e.orbit*.39;
    rail(0,e,limit(r,e,side,Math.min(685,d+71),12),13,'chain')
   }
   return
  }
  if(key==='jailFence'){
   // Lay the chain across a committed run. The line is fixed for the
   // whole tell, so turning back or cutting through it remains safe.
   const h=hot?187:158,o=onFloor(Sovereigns.intercept(r,p,193),15);
   const heading=dist(p,o)>70?angle(p,o):a;
   rail(0,limit(r,o,heading+half,h,11),limit(r,o,heading-half,h,11),11,'chain');return
  }
  if(key==='jailRake'){
   const target=onFloor(Sovereigns.intercept(r,p,125),127);
   for(let j of sides){
    const o=cross(target,a,j*108);
    rail(0,limit(r,o,a+pi,125,17),limit(r,o,a,125,17),14,'chain');
    const end=limit(r,o,a-j*half,107,17);
    rail(.62,o,end,22,'chain')
   }
  }
 }
 function fire(r,e,m){
  const z=e.foundry;
  if(m.bore){
   z.bore={...m.bore,at:r.time};
   e.moveName='潜地';e.veil=.6;r.sound('slam');
   // Dominion still owns all the actual hits and their single timers.
   return
  }
  if(m.key==='fortPurge'){
   const safe=z.heat<84;
   z.heat=8;z.lockUntil=r.time+1;
   if(safe){stop(r,e,1.19,'哑火');return true}
   r.sound('slam')
  }
  if(m.key==='jailTow'){
   const q=m.beats.find(q=>Dominion.touches(r.p,q));
   e.cd=.49;r.sound('blade');
   if(q&&r.p.iframe<=0&&r.p.dash<=0&&r.sight(e,r.p,5,false)){
    z.tie={start:point(r.p),a:angle(e,r.p),at:r.time,life:e.rage?1.03:1.18};
    e.moveName='收链';
    r.sound('warn')
   }else{
    r.sparks(m.beats[0].end,gold,6);
    if(q)r.opening(e,.58)
   }
   return true
  }
  if(m.key==='jailFence'){
   const q=m.beats[0];
   z.tie={q,at:r.time,life:e.rage?1.4:1.18};
   r.sound('ward');return true
  }
 }
 function endRush(r,e,m){
  if(e.id!==12||m.key!=='stampede')return;
  if(m.walled&&r.lane(e,m.a,10)<8){
   stop(r,e,1.28,'撞壁');return true
  }
  const echo={key:m.key,open:.86},{rail}=Dominion.score(e,echo);
  for(const j of sides){
   const q=limit(r,e,m.a+j*2.17,257,16);
   if(dist(e,q)>36)rail(.73,e,q,19,'lava')
  }
  e.backstep=0;r.sound('slam');Dominion.fire(r,e,echo);return true
 }
 // Read the side that was actually hit. Ricochets, echo shots, and a blade
 // from behind count even when the player is in front of the hull.
 function rear(e,b){
  const a=Number.isFinite(b.x+b.y)&&dist(e,b)>1?angle(e,b):b.a+pi;
  return Math.cos(a-e.foundry.nose)<-.62
 }
 function modify(r,e,d,crit,b,dot){
  if(e.id===22&&b&&(!b.fragment||b.blade)&&!dot&&e.stagger<=0&&e.foundry.lockUntil<=r.time&&rear(e,b))return d*1.24
 }
 function hit(r,e,loss,b,dot){
  // Split fragments spawned inside the hull are not flank attacks.
  if(e.id!==22||dot||!b||b.fragment&&!b.blade||e.stagger>0||loss<=0)return;
  const z=e.foundry;
  if(rear(e,b)){
   if(z.lockUntil>r.time)return;
   z.locks+=loss;
   z.heat=Math.max(0,z.heat-18);
   if(z.locks>=89){
    z.locks=0;z.heat=0;z.lockUntil=r.time+4.5;
    stop(r,e,1.08,'破膛')
   }
  }else{
   z.lastHit=r.time;
   z.heat=Math.min(100,z.heat+Math.min(36,loss*(e.rage?.183:.142)+1))
  }
 }
 function walk(r,e,p,d,los,dt){
  if(e.id===12&&d<137){
   // Turn back into open ground after a close impact. If the player is
   // between the beast and the centre, step around instead of pinning them.
   const home={x:CX,y:CY},away=angle(p,e),speed=e.speed*dt*.84;
   let dir=dist(e,home)>197?angle(e,home):away;
   if(Math.cos(dir-away)<-.15)dir=away+(Math.sin(dir-away)>0?1:-1)*1.42;
   r.move(e,Math.cos(dir)*speed,Math.sin(dir)*speed);
   e.walk+=dt*9;e.a=angle(e,p);return true
  }
  if(e.id!==22)return;
  const z=e.foundry,a=angle(e,p),diff=a-z.nose;
  z.nose+=cap(Math.atan2(Math.sin(diff),Math.cos(diff)),dt*(z.lockUntil>r.time?1.67:e.rage?1.28:.93));
  e.a=z.nose;
  // The tracks keep the rear vent away from the wall.
  const dir=dist(e,{x:CX,y:CY})>202?angle(e,{x:CX,y:CY}):a+e.orbit*half;
  r.move(e,Math.cos(dir)*e.speed*dt,Math.sin(dir)*e.speed*dt);
  e.walk+=dt*5;return true
 }
 function sliced(r,u,v){
  if(!r.blades.length)return;
  const n=Math.max(1,Math.ceil(dist(u,v)/13));
  for(let j=0;j<=n;j++){
   const q={x:u.x+(v.x-u.x)*j/n,y:u.y+(v.y-u.y)*j/n};
   for(const b of r.blades)if(b.end>r.time&&r.withinBlade(b,q,7))return q
  }
 }
 function chainTick(r,e,dt,tie){
  const p=r.p,z=e.foundry,age=r.time-tie.at,q=tie.q;
  const d=dist(p,e),a=angle(p,e);
  const cut=sliced(r,q||toward(p,a,Math.min(21,d*.6)),q?.end||e);
  if(cut){
   r.effects.push({kind:'sever',x:cut.x,y:cut.y,a:a+half,color:blue,life:.22,max:.22});
   stop(r,e,1.07,'断链');return true
  }
  if(q){
   // A fence stays solid only while it is painted. Dash i-frames allow
   // crossing, but they do not remove the obstacle behind the player.
   if(age>=tie.life){z.tie=null;e.cd=.27}
   else if(p.iframe<=0&&Dominion.touches(p,q)){z.tie=null;e.cd=.46;r.contact(q,false)}
   return true
  }
  if(p.dash>0||Math.abs(lateral(p,tie.start,tie.a))>78||!r.sight(e,p,5,false)){
   stop(r,e,.79,'脱钩');return true
  }
  if(age>=tie.life){
   z.tie=null;e.cd=.56;
   r.contact(e,false);r.sound('slam');return true
  }
  if(age>.15){
   const length=clamp(d-e.r-p.r-21,0,(e.rage?208:179)*dt);
   r.movePlayer(Math.cos(a)*length,Math.sin(a)*length)
  }
  return true
 }
 function tick(r,e,dt){
  const z=e.foundry;
  if(e.id===12&&e.stagger>0&&e.stagger<=dt&&dist(e,r.p)<115)e.cd=Math.max(.36,e.cd);
  if(z.bore){
   const b=z.bore,u=clamp((r.time-b.at)/b.total,0,1);
   // The locked route has already been swept at the full body radius.
   const q=toward(b.start,b.a,b.span*u);
   e.x=q.x;e.y=q.y;
   if(r.time<b.at+b.total+.11-1e-6&&e.stagger<=0){
    e.veil=.28+.49*Math.sin(u*pi);return true
   }
   z.bore=null;e.veil=0;r.sparks(e,gold,12,167);
   // The delayed underground shell owns the surfacing sound and impact.
   if(r.time<b.at+b.total+.11-1e-6)r.sound('slam');
   if(b.jam)r.pop(e,'卡钻',gold,16)
  }
  if(e.id===22){
   if(r.time-z.lastHit>.37)z.heat=Math.max(0,z.heat-dt*39);
   if(e.stagger>0)z.heat=0
  }
  if(z.tie)return chainTick(r,e,dt,z.tie)
 }
 function cue(r,e){
  const z=e.foundry,m=e.plan?.key;
  if(e.id===12){
   const b=z.bore||e.plan?.bore;
   if(b)return b.jam?'即将卡钻 · 躲开出土点':'横移避开熔脊 · 潜地仍可打';
   if(m==='furnace')return '靠近炉心避开震荡';
   if(m==='kilnFork')return '退到分叉背面';
   if(m==='stampede')return '横移诱它撞墙';
   return '引到墙边 · 横移诱它卡钻'
  }
  if(e.id===22){
   if(m==='fortSplit')return '穿过缺口，再换到邻列';
   if(m==='fortPurge')return z.heat<84?'压强已降 · 准备反击':'马上停火 · 可使喷流哑火';
   if(z.lockUntil>r.time)return '冷却管闭合 · 正面会积热';
   if(z.heat>78)return '快过热了 · 停火或打蓝管';
   return '热压 '+Math.round(z.heat)+'% · 绕背打蓝管'
  }
  if(z.tie)return z.tie.q?'斩断横链或闪避穿过':'横移、闪避或斩断拖索';
  if(m==='jailTow')return '横移躲钩 · 被钩可挥刀';
  if(m==='jailWheel')return '贴近内圈躲绞轮';
  if(m==='jailFence')return '离开横链 · 近战可斩断';
  return '躲开回钩 · 被拖时横移挣脱'
 }
 // Boss-specific pixel marks sit on top of the shared collision previews.
 // These helpers consume no random numbers and never modify the simulation.
 function slab(g,c,...v){
  g.beginPath();g.moveTo(v[0],v[1]);
  for(let j=2;j<v.length;j+=2)g.lineTo(v[j],v[j+1]);
  g.closePath();g.fillStyle=c;g.fill()
 }
 function bar(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function hook(g,x,y,a,width){
  g.save();g.translate(x,y);g.rotate(a);
  for(const j of sides){
   const h=j*width;
   slab(g,iron,-21,0,4,-3*j,2,h*.74,-9,h,-16,h*.58,-5,h*.39,-18,h*.33);
   slab(g,gold,-14,0,1,0,-1,h*.65,-9,h*.81,-13,h*.57,-6,h*.62,-3,h*.31);
   bar(g,-5,h*.17,6,3,pale)
  }
  g.restore()
 }
 function links(g,u,v,age){
  const d=dist(u,v),n=Math.max(1,Math.round(d/23));
  g.save();g.translate(u.x,u.y);g.rotate(angle(u,v));
  bar(g,0,-4,d,8,iron);bar(g,0,-2,d,4,gold);
  for(let j=0;j<n;j++){
   const x=(j+.5)*d/n,cut=j%3===1;
   bar(g,x-9,-8,18,16,iron);
   bar(g,x-7,-6,14,12,cut?blue:age>.78?red:'#e28b57');
   bar(g,x-4,-3,8,6,iron);bar(g,x-7,-6,7,3,pale)
  }
  g.restore()
 }
 function draw(g,r,e,t,{line}){
  const z=e.foundry,b=z.bore||e.plan?.bore,p=r.p,tie=z.tie;
  g.save();
  if(b){
   const length=dist(e,b.end);
   g.save();g.translate(e.x,e.y);g.rotate(b.a);
   for(let x=53;x<length-32;x+=49){
    const m=9+3*Math.sin(12*t-x*.03);
    slab(g,'#5d2a25',x-10,-m,x+12,0,x-10,m,x-1,0);
    slab(g,gold,x-4,-m,x+11,0,x-4,m,x+2,0)
   }
   if(b.jam){
    for(let s of sides){
     bar(g,length+8,-19*s-3,10,6,blue);
     bar(g,length+15,-19*s,5,16*s,blue)
    }
   }
   g.restore()
  }
  if(tie){
   const q=tie.q||e,v=q.end||p;
   if(tie.q){
    g.lineCap='round';line(g,q.x,q.y,v.x,v.y,'#ff4339b8',q.r*2);
    const a=angle(q,v);
    hook(g,q.x,q.y,a+pi,12);hook(g,v.x,v.y,a,12)
   }
   if(q.end)links(g,q,v,(t-tie.at)/tie.life)
  }
  if(e.id===23&&(e.plan?.key==='jailTow'||e.plan?.key==='jailFence')){
   for(const q of e.plan.beats)hook(g,q.end.x,q.end.y,angle(q,q.end),q.r+1)
  }
  g.restore()
 }
 function ridge(g,e,t,b){
  g.save();g.translate(e.x,e.y);g.rotate(b.a);
  for(const j of sides){
   for(let m=0;m<4;m++){
    const x=17-15*m,y=j*(16+3*Math.sin(t*19-m));
    slab(g,iron,x+13,0,x+7,y,x-15,2*y,x-11,3*j);
    slab(g,'#a43827',x+6,0,x+3,y,x-11,1.72*y,x-6,6*j);
    slab(g,gold,x+7,0,x+3,y,x-8,1.52*y,x-2,y*.61)
   }
  }
  slab(g,iron,43,0,11,-19,-29,-7,-36,0,-29,7,11,19);
  slab(g,'#eb6134',40,0,11,-14,-24,-4,-24,4,11,14);
  slab(g,pale,34,0,-7,-6,-16,0,-7,6);
  for(let j=0;j<3;j++){
   const x=13-j*11+(t*64)%11;
   slab(g,iron,x-3,-8,x+3,-5,x-4,9,x-9,9)
  }
  g.restore()
 }
 function tank(g,e,r,t,scene){
  const z=e.foundry,open=z.lockUntil<=r.time,heat=z.heat;
  g.save();g.translate(e.x,e.y);g.rotate(z.nose);
  // Put the intake at the edge of the real hitbox. The gun may be aimed
  // elsewhere, so the two brass flanges always identify the hot side.
  for(const s of sides){
   const y=16*s;
   slab(g,iron,26,y,35,2*y,53,1.36*y,42,y*.56);
   slab(g,heat>77?red:gold,31,y,36,1.71*y,47,1.38*y,39,y*.83);
   bar(g,35,y-2,8,4,pale);
   if(heat>56)bar(g,47,1.22*y,4+(t*63)%10,4,'#ff8643')
  }
  const c=open?blue:'#9088a3';
  slab(g,iron,-17,-15,-30,-25,-48,-18,-48,18,-30,25,-17,15);
  slab(g,c,-22,-13,-30,-20,-45,-16,-45,16,-30,20,-22,13);
  bar(g,-41,-14,15,28,iron);
  for(let j=-1;j<=1;j++){
   bar(g,-40,8*j-2,13,5,c);
   if(open)bar(g,-40,8*j-2,5,5,pale)
  }
  if(!open)bar(g,-37,-14,6,28,iron);
  g.restore();
  g.save();g.translate(e.x,e.y);
  if(scene?.cam?.turn)g.rotate(half);
  bar(g,-46,53,92,15,iron);
  for(let j=0;j<9;j++){
   const solid=(j+.5)*100<9*heat;
   bar(g,j*10-44,56,8,9,solid?j>5?red:gold:'#544459');
   if(solid)bar(g,j*10-44,56,8,3,j>5?'#ffb386':pale)
  }
  g.restore()
 }
 function crest(g,r,e,t,{scene}){
  const z=e.foundry;
  if(z.bore)ridge(g,e,t,z.bore);
  if(e.id===22)tank(g,e,r,t,scene);
  if(z.tie&&!z.tie.q){
   const p=r.p,a=angle(e,p),u=clamp((t-z.tie.at)/z.tie.life,0,1),d=dist(p,e);
   if(d>e.r+24){
    const v=toward(e,a,d-15);
    links(g,toward(e,a,e.r-8),v,u);
    hook(g,v.x,v.y,a,13)
   }
   g.save();g.translate(p.x,p.y);
   if(scene?.cam?.turn)g.rotate(half);
   for(const s of sides){
    const x=s*(31-9*u);
    bar(g,x-3,-15,6,26,iron);
    bar(g,x-2,-13,4,21,u>.74?red:blue);
    bar(g,x-5,-7,10,6,pale)
   }
   g.restore()
  }
 }
 return {book,init,awaken,choose,prepare,fire,endRush,tick,walk,hit,modify,draw,crest,cue}
})();
