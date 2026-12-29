'use strict';
// A decree owns immutable arena coordinates. The wind-up, delayed strike and
// afterglow all draw this same geometry. All timers use the encounter clock.
const Dominion=(()=>{
 const moves={
  crownBloom:['绞藤花冠',.88],slagPress:['熔轨合铡',.86],starKnot:['星宿连弦',.96],
  silkLoom:['三角织网',.86],silkHatch:['铃兰破茧',.84],silkShuttle:['穿梭银线',.79],silkBell:['暮铃震网',.91],
  galeDive:['掠林回斩',.72],galeScythe:['双月风镰',.81],galeFlock:['逆风羽阵',.7],galeWheel:['断翼风轮',.87],
  fortSalvo:['棋盘轰炸',.89],fortGuns:['左右齐射',.8],fortSiege:['贯城主炮',.98],fortVent:['过载排压',.96],
  jailHook:['索命回钩',.81],jailAxe:['赤镰回劈',.91],jailWalls:['链狱合围',.86],jailWheel:['断锁绞轮',.96],
  twinVolley:['双影穿心',.72],twinCut:['镜廊对切',.86],twinSwitch:['镜中易位',.79],twinShards:['碎镜棱阵',.91],
  dialStop:['悬停星针',.69],dialRewind:['逆行足迹',.84],dialShift:['时隙跃迁',.89],dialHands:['分秒错位',.82]
 };
 Object.assign(MOVES,moves);
 const patterns={
  20:[['silkLoom','pods','silkHatch','silkBell','silkShuttle','seed'],
      ['silkShuttle','silkBell','briar','silkHatch','silkLoom','seed','pods']],
  21:[['galeDive','galeFlock','wings','galeScythe','seed','galeWheel'],
      ['galeScythe','galeWheel','galeDive','wings','galeFlock','seed']],
  22:[['fortSalvo','fortGuns','fortSiege','cluster','fortVent','seed'],
      ['fortSiege','fortVent','fortGuns','fortSalvo','seed','fortSiege','cinder']],
  23:[['jailHook','jailAxe','rush','jailWalls','jailWheel','seed'],
      ['jailWalls','jailWheel','jailAxe','jailHook','rush','seed','jailAxe']],
  24:[['twinVolley','twinSwitch','twinCut','prism','twinShards','nova'],
      ['twinShards','twinCut','nova','twinSwitch','twinVolley','seed','twinCut']],
  25:[['dialStop','dialRewind','dialShift','prism','dialHands','nova'],
      ['dialHands','dialShift','nova','dialStop','dialRewind','seed','dialHands']]
 };
 for(const [i,key] of ['crownBloom','slagPress','starKnot'].entries()){
  patterns[11+i]=ROUTINES[i].map((routine,phase)=>{
   const copy=routine.slice();copy.splice(phase?1:2,0,key);return copy
  })
 }
 const choose=(run,e,p,d,los)=>{
  const list=patterns[e.id][e.rage?1:0];
  return list[e.pattern%list.length]
 };
 const ranges={20:259,21:225,22:395,23:84,24:263,25:286};
 const spacing=e=>ranges[e.id]??181;
 const half=Math.PI*.5;
 const pos=o=>({x:o.x,y:o.y});
 // End a line at the wall along its original bearing, including diagonals.
 function wall(o,a,r=0){
  const dx=Math.cos(a),dy=Math.sin(a);
  const x=dx>0?R-r:L+r,y=dy>0?B-r:T+r;
  const v=Math.min(Math.abs(dx)<1e-6?Infinity:(x-o.x)/dx,Math.abs(dy)<1e-6?Infinity:(y-o.y)/dy);
  return toward(o,a,Math.max(0,v))
 }
 function opposite(e,p,a,d){
  const l=onFloor(toward(p,a,d),e.r+12);
  if(dist(l,p)>114&&dist(l,e)>178)return l;
  const other=[1,-1].map(sign=>onFloor(toward(p,a+half*sign,d),e.r+12));
  return dist(other[0],p)>dist(other[1],p)?other[0]:other[1]
 }
 // A cue may begin during the wind-up and finish several beats after it.
 // Use the same factories for the owl's landing, which is known after its rush.
 function score(e,m){
  const beats=m.beats=[];
  const add=(at,shape,o,r,extra)=>beats.push({at,shape,x:o.x,y:o.y,r,window:e.duration,
   foeId:e.id,move:m.key,...extra});
  return {
   rail:(at,x,y,r,style)=>add(at,'rail',x,r,{end:pos(y),style}),
   disk:(at,x,r,style,extra)=>add(at,'disk',x,r,{style,...extra}),
   slice:(at,x,a,arc,hole,r,style)=>add(at,'slice',x,r,{a,arc,hole,style}),
   volley:(at,x,a,offsets,speed,style,extra)=>add(at,'volley',x,13,{a,offsets,speed,style,...extra})
  }
 }
 function prepare(run,e,m,a,d,p){
  const key=m.key;
  if(!Object.hasOwn(moves,key))return;
  const {rail,disk,slice,volley}=score(e,m);
  const target=m.goal,hot=e.rage,side=e.orbit||1,across=a+half,point=(q,b,n)=>onFloor(toward(q,b,n),10);
  const row=(at,c,b,r,style)=>rail(at,wall(c,b+Math.PI),wall(c,b),r,style);
  const blade=(at,b,arc,h,r)=>slice(at,e,b,arc,h,r,'wind');
  const wave=(radius,hole=0)=>{m.radius=radius;m.hole=hole};
  const mirror=()=>opposite(e,target,a,Math.min(256,Math.max(d,174)));
  switch(key){
   case 'crownBloom':{
    // The missing petal faces the room centre. Step through it before the bud bursts.
    const root=onFloor(target,78),exit=angle(root,{x:CX,y:CY});
    for(const b of [-2,-1,1,2,3])disk(0,point(root,exit+b*TAU/6,123),53,'bud');
    disk(.64,root,hot?106:92,'bud');m.open=.75;break
   }
   case 'slagPress':{
    const b=Math.abs(Math.cos(a))>.71?0:half;
    for(const sign of [-1,1])row(0,point(target,b+half,sign*130),b,32,'lava');
    row(.62,target,b,hot?55:44,'lava');m.open=.85;break
   }
   case 'starKnot':{
    const c=onFloor(target,172),stars=radialAngles(5).map(b=>toward(c,a+b,161));
    for(let i=0;i<5;i++)rail(0,stars[i],stars[(i+2)%5],hot?13:10,'star');
    disk(.61,c,83,'star');m.open=.83;break
   }
   case 'silkLoom':{
    const c=onFloor(target,115),buds=radialAngles(3).map(b=>point(c,a+b,154));
    for(let i=0;i<3;i++){
     const q=buds[i];rail(0,q,buds[(i+1)%3],12,'web');
     if(hot)disk(.53,q,46,'bud')
    }
    disk(.7,target,76,'bud');break
   }
   case 'silkHatch':{
    // Breaking a pod launches needles outwards from that pod, not from the boss.
    const q=onFloor(target,34);
    for(const k of [0,side,-side]){
     const c=point(q,across,k*154);
     if(k&&dist(c,q)<92)continue;
     disk(k===0?0:.47,c,51,'bud',{hatch:a+k*.39,needles:hot?6:4})
    }
    e.backstep=.22;break
   }
   case 'silkShuttle':{
    const c=onFloor(target,80);
    for(const sign of [-1,1]){
     const start=point(e,across,sign*54),end=point(c,across,-sign*95);
     rail(sign===side?0:.37,start,end,16,'web')
    }
    rail(.79,point(c,across,-152),point(c,across,152),17,'web');
    if(hot){
     disk(.79,c,53,'bud');m.followBud=true
    }else m.open=.74;
    break
   }
   case 'silkBell':
    wave(281,124);m.open=1.16;break;
   case 'galeDive':
    m.length=run.lane(e,a,Math.min(620,d+162));m.speed=hot?761:676;break;
   case 'galeScythe':{
    const c=onFloor(target,115);
    for(const k of [side,-side]){
     const q=point(c,across,k*143);
     slice(k===side?0:.58,q,angle(q,c),1.23,99,hot?194:179,'wind')
    }
    break
   }
   case 'galeFlock':{
    // Crosswind, with a moving gap between two staggered flights of feathers.
    const dir=target.x<CX?Math.PI:0;
    for(let j=0;j<6;j++){
     const origin={x:dir?R-16:L+16,y:T+(j+.5)*ROOM_H/6};
     const b=dir+side*(j%2?.046:-.046);
     volley(j%2*.36,origin,b,[-.037,.037],hot?343:312,'wind')
    }
    break
   }
   case 'galeWheel':
    for(const b of [a,a+Math.PI]){
     blade(0,b,.64,47,245);blade(.57,b+half,.64,47,hot?285:245)
    }
    m.open=.85;break;
   case 'fortSalvo':{
    // Alternate black and white squares. After the armour breaks the grid tilts.
    const c=onFloor(target,hot?183:139),b=hot?Math.PI/4:0;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const q=toward(toward(c,b,i*111),b+half,j*111);
     disk((i+j)%2?.58:0,q,hot?49:46,'shell')
    }
    break
   }
   case 'fortGuns':{
    const c=onFloor(target,32);
    for(const k of [side,-side]){
     const x=k<0?L+18:R-18;
     for(const y of [T+107,B-107]){
      const q={x,y};
      volley(k===side?0:.54,q,angle(q,c),arcAngles(hot?5:4,.139),290,'gun')
     }
    }
    break
   }
   case 'fortSiege':{
    m.guard=true;
    const end=wall(e,a);
    rail(0,e,end,35,'gun');
    for(const k of [-1,1]){
     const pivot=point(e,across,k*76),b=a+k*.086;
     rail(.53,pivot,wall(pivot,b),17,'gun')
    }
    m.open=1.05;break
   }
   case 'fortVent':
    m.guard=true;wave(246);m.open=1.22;break;
   case 'jailHook':{
    const hook=point(e,a,Math.min(661,d+74));
    rail(0,e,hook,16,'chain');
    // The chain whips back on a bowed path. Stepping sideways twice in the
    // same direction is safer than walking back over the telegraph.
    const mid=toward(e,a,dist(e,hook)*.55);
    for(const k of hot?[side,-side]:[side]){
     const knee=point(mid,across,k*99);
     rail(.56,hook,knee,19,'chain');rail(.56,knee,e,19,'chain')
    }
    break
   }
   case 'jailAxe':
    slice(0,e,a+side*.48,1.02,0,224,'chain');
    slice(.62,e,a-side*.89,1.07,0,hot?262:234,'chain');
    m.open=1.04;break;
   case 'jailWalls':
    for(const k of [-1,1]){
     const q=point(target,across,k*114);
     rail(0,point(q,a,-219),point(q,a,219),21,'chain')
    }
    rail(.57,point(target,across,-202),point(target,across,202),hot?39:31,'chain');
    break;
   case 'jailWheel':
    wave(257,101);m.open=1.14;break;
   case 'twinVolley':{
    const ghost=mirror();
    m.angles=arcAngles(5,.24);m.speed=222;
    volley(hot?0:.22,ghost,angle(ghost,target),arcAngles(5,.24),222,'mirror');break
   }
   case 'twinCut':{
    const far=mirror(),c=onFloor(target,56);
    for(const k of [side,-side]){
     const x=point(e,across,k*105),y=point(far,across,-k*105);
     rail(k===side?0:.42,x,c,15,'mirror');
     rail(k===side?0:.42,c,y,15,'mirror')
    }
    if(hot)disk(.77,c,67,'shard');
    break
   }
   case 'twinSwitch':{
    const ghost=mirror();
    disk(0,e,101,'shard');
    disk(.55,ghost,109,'mirror',{warp:true});
    if(hot)volley(.55,ghost,angle(ghost,target),arcAngles(5,.27),243,'shard');
    m.open=.91;break
   }
   case 'twinShards':{
    const c=onFloor(target,164);
    for(let i=0;i<4;i++){
     const q=toward(c,a+Math.PI/4+half*i,151);
     volley(i%2*.5,q,angle(q,c),[-.39,0,.39],hot?259:211,'shard')
    }
    m.open=.78;break
   }
   case 'dialStop':{
    // All twelve needles start motionless. Opposite pairs unfreeze together.
    const c=onFloor(target,174);
    for(let i=0;i<12;i++){
     if(i%6===5)continue;
     const q=toward(c,a+i*TAU/12,167);
     volley(0,q,angle(q,c)+(hot?side*.15:0),[0],231,'clock',{hold:.38+(i%3)*.21,chargedHand:i%6===0})
    }
    break
   }
   case 'dialRewind':{
    // Only use actual, separated footprints. Standing still draws one larger dial.
    const path=[pos(target)];
    for(let i=18;i<=100;i+=13){
     const prev=run.history.at(-i);
     if(prev&&path.every(q=>dist(q,prev)>59))path.push(pos(prev));
     if(path.length>=(hot?5:4))break
    }
    path.forEach((q,i)=>disk(.208*i,q,path.length===1?87:47,'clock',{tick:i}));
    m.open=.72;break
   }
   case 'dialShift':{
    const past=run.history.at(-36);
    const dest=onFloor(past&&dist(e,past)>129?past:target,e.r+10);
    disk(0,e,96,'clock');
    disk(.69,dest,116,'clock',{warp:true});
    if(hot)rail(.69,e,dest,14,'time');
    m.open=1.03;break
   }
   case 'dialHands':{
    const c=onFloor(target,111);
    for(let j=0;j<3;j++){
     const b=a+side*j*Math.PI/3;
     rail(.39*j,point(c,b,-100),point(c,b,284),16,'time')
    }
    break
   }
  }
 }
 // The player has a circular footprint. Sector tests include the two short
 // end caps, just as a capsule includes the two ends of its warning stripe.
 function nearSegment(p,u,v,r){
  const x=v.x-u.x,y=v.y-u.y;
  const t=clamp(((p.x-u.x)*x+(p.y-u.y)*y)/(x*x+y*y||1),0,1);
  return (p.x-u.x-x*t)**2+(p.y-u.y-y*t)**2<r*r
 }
 function touches(p,q){
  if(q.shape==='rail')return nearSegment(p,q,q.end,q.r+p.r);
  const d=dist(p,q);
  if(q.shape==='disk')return d<p.r+q.r;
  if(q.shape!=='slice'||d>=q.r+p.r||d+p.r<=q.hole)return false;
  if(Math.cos(angle(q,p)-q.a)>=Math.cos(q.arc))return true;
  for(const b of [q.a-q.arc,q.a+q.arc])if(nearSegment(p,toward(q,b,q.hole),toward(q,b,q.r),p.r))return true;
  return false
 }
 function strike(run,e,q){
  if(q.warp){
   run.ring(e,'#b7a3ff',e.r+19,.29);
   run.sparks(e,'#d2b8ff',12,126);
   e.x=q.x;e.y=q.y;
   run.ring(e,'#fff3c2',e.r+16,.35)
  }
  if(q.shape==='volley'||q.needles){
   const v=(q.speed||183)*(run.hard?1.14:1);
   const offsets=q.offsets||radialAngles(q.needles),axis=q.hatch??q.a;
   const source=Ordnance.muzzle(q,q.move,offsets.length,axis,v);
   source.chargedHand=q.chargedHand;
   for(const u of offsets){
    const b=run.bullet(source,axis+u,v,1,6.4,'#ff557a',null,false,4.7);
    if(q.hold)b.still=q.hold
   }
  }
  if(q.shape!=='volley'){
   if(touches(run.p,q))run.contact(q,false);
   if(q.shape==='disk')run.sparks(q,'#ffb474',7,122)
  }
  // A short painted imprint is cosmetic; it has no second hit tick.
  const linger=q.hold||.19;
  run.hazards.push({...q,kind:'sealGlow',life:linger,max:linger});
  if(!(e.decreeSound>run.time)){
   run.sound(q.warp?'phase':q.shape==='volley'?'foe':q.shape==='disk'?'boom':q.style==='chain'||q.style==='wind'?'blade':'beam');
   e.decreeSound=run.time+.082
  }
 }
 function play(run,e,m){
  let last=0;
  for(const q of m.beats){
   if(!q.at){strike(run,e,q);continue}
   last=Math.max(last,q.at);
   run.hazards.push({...q,kind:'decree',source:e,sequence:e.sequence,life:q.at,max:q.at});
   run.follow(e,q.at,()=>strike(run,e,q))
  }
  if(last){
   e.anchorUntil=run.time+last;
   e.cd+=last*.76
  }
  if(m.open){
   if(last)run.follow(e,last,()=>run.opening(e,m.open));
   else run.opening(e,m.open)
  }
 }
 function fire(run,e,m){
  if(!m.beats)return false;
  play(run,e,m);
  if(m.followBud)run.follow(e,.4,()=>{
   // Lock a fresh footprint after the second strand. Once the bud appears,
   // even a short sidestep takes the player out of its centre.
   const last={open:.76};
   score(e,last).disk(.76,onFloor(run.enemyGoal(e),12),72,'bud',{hatch:m.a,needles:5});
   run.sound('warn');
   play(run,e,last)
  });
  return true
 }
 function endRush(run,e,m){
  if(m.key!=='galeDive')return false;
  e.backstep=0;
  const rear=m.a+Math.PI,echo={open:e.rage?.84:1.02};
  const {slice}=score(e,echo);
  slice(.68,e,rear,e.rage?1.25:1.08,31,e.rage?229:201,'wind');
  if(e.rage)slice(.68,e,m.a,.79,54,161,'wind');
  run.ring(e,'#ffd991',e.r+10,.24);
  run.sound('warn');
  play(run,e,echo);
  return true
 }
 // Warning colours are shared with drawThreats. Motifs identify who cast a
 // mark; the scarlet edge always denotes danger, gold denotes time remaining.
 function draw(g,run,t,{circle,line,scene}){
  if(!run.boss||run.room.clear)return;
  const e=run.boss;
  if(e.hp<=0||e.shielded)return;
  const px=1/Math.max(.16,scene.cam?.s||1),stroke=Math.max(2.25,1.28*px);
  const red='#ff596a',gold='#ffe199',dark='#35162c',white='#fff6dc';
  const path=(a,b,c,w=2)=>line(g,a.x,a.y,b.x,b.y,c,w);
  const dot=(q,r,c)=>circle(g,q.x,q.y,r,c,true);
  function arc(o,r,start,end,c,w){
   g.beginPath();g.arc(o.x,o.y,r,start,end);g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  function shard(q,w,c){
   g.beginPath();g.moveTo(q.x-w,q.y);g.lineTo(q.x,q.y-w*1.48);
   g.lineTo(q.x+w,q.y);g.lineTo(q.x,q.y+w*1.48);g.closePath();
   g.fillStyle=c;g.fill();g.strokeStyle=dark;g.lineWidth=1.5;g.stroke()
  }
  function mask(q){
   // A hollow diamond with two lit eyes is a projection. It cannot be hit.
   g.save();g.translate(q.x,q.y);
   g.fillStyle='#341b51';g.strokeStyle='#ff9bda';g.lineWidth=stroke;
   g.beginPath();g.moveTo(-24,-29);g.lineTo(-7,-19);g.lineTo(0,-31);
   g.lineTo(7,-19);g.lineTo(24,-29);g.lineTo(21,-1);g.lineTo(0,22);
   g.lineTo(-21,-1);g.closePath();g.fill();g.stroke();
   for(const sign of [-1,1]){
    const x=sign*11;g.fillStyle=white;g.fillRect(x-5,-7,10,6);
    g.fillStyle='#ff557d';g.fillRect(x-3,0,6,5)
   }
   g.restore()
  }
  function feather(q,b,n,c){
   for(const k of [-1,1])path(q,toward(q,b+k*.61,-n),c,3.2)
  }
  function clock(q,r,v){
   for(let i=0;i<12;i++){
    const b=i*TAU/12;
    path(toward(q,b,r-4),toward(q,b,r-(i%3?10:16)),gold,2)
   }
   path(q,toward(q,TAU*v-half,r*.66),white,3.5);
   path(q,toward(q,TAU*v/12-half,r*.36),gold,4);
   dot(q,4,gold)
  }
  function stripe(q,v,hit){
   const end=q.end,b=angle(q,end),d=dist(q,end),c=hit?white:red;
   path(q,end,hit?'#ff934484':'#fc2d4550',q.r*2);
   for(const side of [-1,1]){
    const start=toward(q,b+half,q.r*side),finish=toward(end,b+half,q.r*side);
    path(start,finish,c,2.3)
   }
   arc(q,q.r,b+half,b+half*3,c,stroke);
   arc(end,q.r,b-half,b+half,c,stroke);
   if(hit){path(q,end,white,4);return}
   const chain=q.style==='chain',gap=chain?32:62;
   if(chain){
    g.save();g.translate(q.x,q.y);g.rotate(b);
    g.lineWidth=stroke;g.strokeStyle='#ffaa61';
    for(let i=12;i<d;i+=gap){
     g.beginPath();g.ellipse(i,0,12,6,0,0,TAU);g.stroke();
     g.fillStyle=gold;g.fillRect(i+8,-2,15,4)
    }
    g.restore()
   }else if(q.style==='web'){
    for(let n=19;n<d-7;n+=gap){
     const at=toward(q,b,n);
     for(const k of [-1,1])path(toward(at,b,-12),toward(at,b+half,k*9),'#ffbce3',1.7)
    }
    dot(end,7,gold)
   }else if(q.style==='mirror'||q.style==='star'){
    shard(q,9,'#ff9cc7');shard(end,9,gold)
   }else if(q.style==='time'){
    circle(g,q.x,q.y,14,gold,false,3);dot(q,6,dark)
   }else{
    for(let n=28;n<d;n+=gap)feather(toward(q,b,n),b,13,'#ffae75')
   }
   const head=toward(q,b,d*v);
   path(q,head,gold,2.7);feather(head,b,15,white)
  }
  function impact(q,v,hit){
   const r=q.r;
   circle(g,q.x,q.y,r,hit?'#ffb45991':'#ff293947',true);
   circle(g,q.x,q.y,r,hit?white:red,false,2.6);
   if(hit){circle(g,q.x,q.y,r*v,gold,false,5);return}
   const fill=TAU*v;
   arc(q,r,-half,fill-half,gold,stroke+1);
   if(q.style==='shell'){
    const inner=r*(.9-.72*v);
    circle(g,q.x,q.y,inner,gold,false,2.4);
    for(let i=0;i<4;i++)path(toward(q,half*i,r*.49),toward(q,half*i,r+6),white,2.5);
    dot(q,5,red)
   }else if(q.style==='bud'){
    for(let i=0;i<6;i++){
     const b=TAU*i/6,l=r*(.9-.29*v);
     const tip=toward(q,b,l);
     for(const k of [-1,1])path(tip,toward(q,b+k*.489,l*.52),'#ff9c9a',2);
     if(q.needles)dot(tip,3.4,gold)
    }
    shard(q,r*.21,gold)
   }else if(q.style==='clock')clock(q,r,v);
   else if(q.style==='mirror')mask(q);
   else{
    for(let j=0;j<4;j++)shard(toward(q,j*half+v,r*(.8-.4*v)),8,gold)
   }
   if(q.warp)circle(g,q.x,q.y,Math.max(15,(1-v)*r),'#fface8',false,2.8)
  }
  function crescent(q,v,hit){
   const a=q.a-q.arc,b=q.a+q.arc;
   g.beginPath();g.arc(q.x,q.y,q.r,a,b);
   if(q.hole)g.arc(q.x,q.y,q.hole,b,a,true);else g.lineTo(q.x,q.y);
   g.closePath();g.fillStyle=hit?'#ff975e94':'#ff314048';g.fill();
   g.lineWidth=stroke;g.strokeStyle=hit?white:red;g.stroke();
   const edge=q.hole+(q.r-q.hole)*v;
   arc(q,edge,a,b,gold,hit?7:stroke);
   if(hit)return;
   const tip=toward(q,q.a,edge);
   feather(tip,q.a,17,white);
   if(q.style==='chain'){
    for(let i=0;i<=10;i++)dot(toward(q,a+i*(b-a)/10,q.r-9),4,'#ffbd79')
   }else{
    for(const k of [-1,1])arc(q,q.r-10,q.a+k*.27-.18,q.a+k*.27+.18,white,3)
   }
  }
  function muzzle(q,v,hit){
   const size=q.style==='clock'?12:20;
   if(q.style==='mirror')mask(q);
   else if(q.style==='shard')shard(q,15,'#ff84bd');
   else{
    dot(q,size,dark);circle(g,q.x,q.y,size,red,false,2.4);
    arc(q,size,-half,TAU*v-half,gold,stroke);
    if(q.style==='gun'){
     path(q,toward(q,q.a,31),dark,15);path(q,toward(q,q.a,30),gold,7)
    }else if(q.style==='clock')path(q,toward(q,v*TAU-half,10),white,2.2);
    else feather(q,q.a,13,gold)
   }
   const length=q.style==='clock'?49:q.style==='mirror'?103:80;
   for(const u of q.offsets){
    const b=q.a+u,start=toward(q,b,size),end=toward(q,b,length);
    const heavy=q.move==='fortGuns'&&u===q.offsets.at(-1);
    path(start,end,hit?white:heavy?'#ffac54':'#ff657dbb',heavy?4.5:2.4);
    const head=toward(q,b,size+v*(length-size));
    if(heavy){dot(head,7,dark);dot(head,5,gold);dot(head,3,red)}
    else feather(head,b,10,gold)
   }
  }
  function paint(q,left,hit){
   if(!hit&&left>q.window+.12)return;
   const v=clamp(1-left/(hit?q.max:q.window),0,1);
   g.globalAlpha=hit?(q.hold?1:1-v):clamp(.67+v*1.1-Math.max(0,left-q.window)*4,0,1);
   if(q.shape==='rail')stripe(q,v,hit);
   if(q.shape==='disk')impact(q,v,hit);
   if(q.shape==='slice')crescent(q,v,hit);
   if(q.shape==='volley')muzzle(q,v,hit)
  }
  g.save();g.lineCap='round';g.lineJoin='round';
  if(e.plan?.beats&&e.wait>0){
   const m=e.plan;
   for(const q of m.beats)paint(q,e.wait+q.at,false);
   if(m.key==='silkBell'||m.key==='jailWheel'||m.key==='fortVent'){
    const r=m.radius-11;
    for(let i=0;i<12;i++){
     const b=i*TAU/12+e.aim;
     const gem=toward(e,b,r);
     if(m.key==='silkBell'){
      const inner=toward(e,b+TAU/24,r*.77);
      path(gem,inner,'#ff9ab4',2);path(inner,toward(e,b+TAU/12,r),'#ff9ab4',2)
     }else if(m.key==='fortVent')feather(gem,b,17,'#ffbc60');
     else circle(g,gem.x,gem.y,8,'#ffb46a',false,3)
    }
   }
  }
  for(const q of run.hazards){
   if(q.kind==='decree'&&q.source===e&&q.sequence===e.sequence)paint(q,q.life,false);
   if(q.kind==='sealGlow')paint(q,q.life,true)
  }
  g.restore()
 }
 // Painted after actors. Keep the safe centre clear even on the impact frame.
 function effect(g,f,z,calm){
  const star=f.kind==='stagger';
  if(!star&&f.kind!=='waveHit')return false;
  const t=calm?0:1-z,r=f.r;
  g.translate(f.x,f.y);
  if(star){
   if(g.getTransform?.().b<0)g.rotate(half);
   g.translate(0,-r-14*t);
   g.strokeStyle='#522135';g.lineWidth=3;
   for(let i=-1;i<=1;i++){
    const d=i?8:15;
    g.beginPath();
    for(let j=0;j<8;j++){
     const a=j*half/2+i*.37,s=j%2?d*.31:d;
     g.lineTo(i*(17+t*12)+Math.cos(a)*s,i*i*8+Math.sin(a)*s)
    }
    g.closePath();g.stroke();g.fillStyle=i?f.color:'#fff6d3';g.fill()
   }
  }else{
   const n=clamp(Math.round(r/11),8,30),step=TAU/n;
   const prism=[13,20,24,25,34].includes(f.id),vent=[10,12,22,30,31].includes(f.id);
   for(let i=0;i<n;i++){
    const d=r-(r-f.hole)*(.22*(1-t)**2+i%3*.033),w=Math.min(26,d*step*.36),l=Math.min((d-f.hole)*.63,12+i%4*6);
    g.fillStyle=i%3?f.color:'#ffefbd';
    if(vent){
     g.fillRect(d-l,-w*.36,l,w*.51);g.fillRect(d-l*.53,w*.28,l*.52,3)
    }else{
     g.beginPath();g.moveTo(d-l,prism?0:-w);
     if(prism){
      g.lineTo(d-l*.51,-w*.44);g.lineTo(d,0);g.lineTo(d-l*.51,w*.44)
     }else{
      g.lineTo(d,-w*.19);g.lineTo(d-l*.32,0);g.lineTo(d,w);g.lineTo(d-l*.71,w*.22)
     }
     g.closePath();g.fill()
    }
    if(!calm)g.fillRect(d+4+15*t,i%2?5:-7,4+4*z,4);
    g.rotate(step)
   }
  }
  return true
 }
 return {choose,spacing,prepare,fire,endRush,draw,patterns,touches,effect}
})();
