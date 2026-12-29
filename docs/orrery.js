'use strict';
// The last chamber. A star is claimed with a footstep, a reflection with
// a dash, and a stopped clock with stillness. None of these gates damage.
const Orrery=(()=>{
 const book={
  13:{style:'踏星断阵',hint:'踩亮两块星砖，截断祭司的星线。',phase:'长夜',at:.60,
   desc:'先踩青色星砖，再奔向下一块。每步熄灭一束星光，点亮两块就能打断祭司。长夜中，月刃会折回一次。',
   deck:[['starRelay','orbit','starKnot','prism','starCrescent','nova','fold'],
    ['starRelay','starCrescent','eclipse','starKnot','orbit','comets','nova','fold']]},
  24:{style:'冲镜破影',hint:'瞄准金冠真身，闪避穿过蓝镜可破招。',phase:'千面',at:.44,
   desc:'金冠标记真身，蓝色镜像会与它夹击、折射光路。闪避冲进蓝镜就能击碎它，打断连招。千面下还要躲开回光。',
   deck:[['twinRefract','twinVolley','twinSwitch','twinCut','twinPincer','twinShards'],
    ['twinRefract','twinCut','twinSwitch','twinPincer','twinVolley','twinShards','twinFlurry']]},
  25:{style:'足迹倒放',hint:'横移避开旧轨，静刻时停步打断。',phase:'逆时',at:.33,
   desc:'红线沿你走过的路倒放，横移离开旧轨。静刻时站定半秒可打断施法，仍能开火。逆时下，提防延迟追发的时针。',
   deck:[['dialTrace','dialStop','dialStill','dialShift','dialHands','dialRewind'],
    ['dialStill','dialHands','dialTrace','dialStop','dialShift','dialRewind','dialChime']]}
 };
 Object.assign(MOVES,{
  starRelay:['双星汲光',2.09],starCrescent:['双弦月刃',.88],
  twinRefract:['折面回光',.98],twinPincer:['对镜起舞',.91],twinFlurry:['千面碎棱',.93],
  dialTrace:['倒带回廊',.96],dialStill:['静刻',1.29],dialChime:['午夜丧钟',.91]
 });
 const half=Math.PI/2,both=[-1,1],pos=o=>({x:o.x,y:o.y});
 const valid=(r,o,pad)=>o.x>=L+pad&&o.x<=R-pad&&o.y>=T+pad&&o.y<=B-pad&&!r.collision(o.x,o.y,pad);
 // Boss rooms may have a staircase outline. No marker or warp centre
 // may hide in the two cut-out corners, even in old checkpoint layouts.
 function legal(r,o,pad=23){
  const q=onFloor(o,pad);
  if(valid(r,q,pad))return q;
  for(let d=16;d<=224;d+=16)for(let j=0;j<12;j++){
   const x=toward(q,j*TAU/12,d);
   if(valid(r,x,pad))return x
  }
  return {x:CX,y:CY}
 }
 function site(r,e,start,b,reach,pad,prior){
  let best=null,score=Infinity;
  for(let j=0;j<20;j++){
   const offset=(j%2?1:-1)*Math.ceil(j/2)*TAU/20;
   const q=toward(start,b+offset,reach);
   if(!valid(r,q,pad)||!r.sight(start,q,10))continue;
   const margin=Math.min(dist(q,e)-pad-e.r-20,prior?dist(q,prior)-pad*2-30:500);
   const next=Math.abs(offset)+Math.max(0,36-margin)*.6;
   if(next<score){best=q;score=next}
  }
  return best||legal(r,toward(start,angle(start,{x:CX,y:CY}),reach),pad)
 }
 function mirror(r,e){
  // A first dash can reach the glass. A later exchange leaves it at the
  // previous body position, until the next turn brings it back into play.
  const side=e.orbit||1;
  e.glass=site(r,e,r.p,angle(e,r.p)-side*.86,137,e.r+9);
  e.glassSince=r.time
 }
 function init(r,e){
  e.reads={};e.spells=0;e.recent=[];
  if(e.id===24){e.repair=0;mirror(r,e)}
  if(e.id===25)e.clockStart=r.step
 }
 function awaken(r,e){
  e.orbit=-e.orbit
 }
 function choose(r,e,p,d,los,list){
  if(e.id===24&&e.repair>r.time)return 'twinShards';
  if(!e.spells)return list[0];
  const last=e.recent.at(-1),age=key=>e.spells-(e.reads[key]??-2);
  if(e.id===13&&age('starRelay')>=(e.rage?3:4))return 'starRelay';
  if(e.id===25&&age('dialStill')>=(e.rage?3:4))return 'dialStill';
  let key=list[0],best=-Infinity;
  for(const [i,k] of list.entries()){
   if(k===last||k==='starRelay'||k==='dialStill')continue;
   let score=age(k)*.82+1.1*Math.sin(e.phase+i*2.38+e.spells*5.3);
   if(k==='nova'&&d>436)score-=3;
   if(k==='twinPincer'&&d>264)score-=2;
   if(d<185&&['nova','fold','twinPincer','dialShift'].includes(k))score+=1.5;
   if(d>324&&['prism','twinRefract','dialTrace'].includes(k))score+=1.1;
   if(!los&&k==='fold')score+=3;
   if(score>best){best=score;key=k}
  }
  return key
 }
 // Drop the pending cast, not the boss's health or the player's shots.
 // The same sequence also cancels every delayed Dominion strike.
 function breakCast(r,e,at,text){
  e.plan=e.rush=null;e.veil=e.wait=e.burst=e.anchorUntil=0;e.act='';
  e.orbit=-e.orbit;
  r.link(at,e,'#8bfdec');r.sparks(at,'#82fff0',12,140);
  r.pop(at,text,'#aefff0',16);r.opening(e,e.rage?.87:1.05)
 }
 function stars(r,e,m,a){
  const hot=e.rage,side=e.orbit;
  // The two centred tiles lie within a single continuous walk. Each
  // cluster of warnings belongs to one tile and disappears on capture.
  const q=site(r,e,r.p,a+side*half,115,34);
  const v=site(r,e,q,angle(q,e)+side*.54,142,34,r.p);
  m.pads=[q,v];m.lit=0;
  e.wait=e.duration=hot?1.84:2.09;
  const {rail,volley}=Dominion.score(e,m);
  for(const [j,o] of m.pads.entries()){
   const n=m.beats.length,b=angle(o,m.goal);
   rail(.31*j,o,e,hot?15:12,'star');
   volley(.31*j,o,b,arcAngles(hot?7:5,.32),hot?251:222,'star');
   for(const k of m.beats.slice(n)){k.tile=j;k.window=.87}
  }
 }
 function priest(r,e,m,a){
  if(m.key==='starRelay')stars(r,e,m,a);
  if(m.key==='starCrescent'){
   const {slice}=Dominion.score(e,m),side=e.orbit;
   // Two moving moons, each with a dark side the player can use.
   const len=dist(e,m.goal);
   const root=toward(e,a,Math.min(275,len));
   for(const j of both){
    const pivot=legal(r,toward(root,a+half,135*j));
    const b=angle(pivot,m.goal),at=j===side?0:.49;
    slice(at,pivot,b+j*.32,.91,55,188,'star');
    if(e.rage&&j===side)slice(.98,pivot,b-j*.82,.74,44,207,'star')
   }
   m.open=.7
  }
  if(m.key==='starKnot'){
   const target=onFloor(Sovereigns.intercept(r,r.p,152),172),c=onFloor(m.goal,172);
   const shift=(q,pad)=>legal(r,{x:q.x+target.x-c.x,y:q.y+target.y-c.y},pad);
   for(const q of m.beats){
    Object.assign(q,shift(q,q.shape==='rail'?14:22));
    if(q.end)q.end=shift(q.end,14)
   }
  }
 }
 function twins(r,e,m,a,d){
  const hot=e.rage,key=m.key,t=key==='twinRefract'?Sovereigns.intercept(r,r.p,141):m.goal;
  if(key==='twinShards'){
   m.open=0;
   const lead=Sovereigns.intercept(r,r.p,179);
   for(const q of m.beats){
    Object.assign(q,legal(r,q,17));q.a=angle(q,q.at?lead:t)
   }
   return
  }
  if(!e.glass||dist(e,e.glass)<147||dist(e.glass,t)>382)mirror(r,e);
  const o=e.glass,b=angle(o,t),side=e.orbit;
  if(key==='twinVolley'){
   const q=m.beats[0];Object.assign(q,pos(o),{a:b});return
  }
  if(key==='twinSwitch'){
   for(const q of m.beats.slice(1)){
    Object.assign(q,pos(o));
    if(q.shape==='volley')q.a=b
   }
   m.swap=pos(e);return
  }
  const {rail,volley,slice}=Dominion.score(e,m);
  if(key==='twinRefract'){
   // The facet normal bisects the incident and outgoing bearings.
   const back=angle(o,e),end=legal(r,toward(o,b,dist(o,t)+153),14);
   m.normal=back+Math.atan2(Math.sin(b-back),Math.cos(b-back))*.5;
   rail(0,e,o,14,'mirror');rail(.24,o,end,16,'mirror');
   if(hot)rail(.84,end,o,12,'mirror')
  }else if(key==='twinPincer'){
   slice(0,e,a,.99,0,189,'mirror');
   slice(.46,o,b,1.16,0,hot?214:183,'mirror');
   if(d<163)slice(.46,e,a+Math.PI,1.07,0,148,'mirror');
   m.open=.78
  }else if(key==='twinFlurry'){
   const lead=Sovereigns.intercept(r,r.p,205);
   if(d<174)slice(.64,e,a+Math.PI,1,0,131,'mirror');
   for(let j=0;j<4;j++){
    const q=j%2?o:e;
    volley(.215*j,q,angle(q,j%2?lead:t),j<2?[-.4,-.2,.2,.4]:[-.23,0,.23],247+j*17,'shard')
   }
  }else if(key==='twinCut'){
   for(const k of both){
    const root=legal(r,toward(e,a+half,102*k)),end=legal(r,toward(o,b+half,102*k));
    const at=k===side?0:.48,turn=at?Sovereigns.intercept(r,r.p,200):t;
    rail(at,root,turn,14,'mirror');rail(at,turn,end,14,'mirror')
   }
   if(hot)volley(.85,o,b,[-.42,0,.42],239,'shard')
  }
 }
 function clock(r,e,m,a){
  const hot=e.rage,t=m.goal;
  if(m.key==='dialTrace'){
   // Sample only this encounter. A stationary hero leaves a short crossbar
   // instead of a large disk. Moving along an old trail is the risky choice.
   const {rail}=Dominion.score(e,m),trail=m.track=[pos(r.p)];
   const history=r.history,span=Math.min(history.length-1,r.step-e.clockStart,hot?140:110);
   for(let j=6;j<=span;j+=6){
    const q=history.at(-1-j),last=trail.at(-1);
    if(q&&dist(q,last)>=19&&dist(q,last)<100&&valid(r,q,7))trail.push(pos(q))
   }
   if(trail.length<2)trail.push(legal(r,toward(r.p,a+half,55),12));
   const last=trail.length-1;
   for(let j=0;j<last;j++){
    rail(j*.083,trail[j],trail[j+1],hot?18:15,'time');
    m.beats.at(-1).step=j
   }
   m.open=.67
  }else if(m.key==='dialStill'){
   const {volley}=Dominion.score(e,m);
   m.still=0;m.foot=pos(r.p);
   for(const sign of both){
    const n=legal(r,toward(t,a+half*sign,202),20);
    volley(0,n,angle(n,t),arcAngles(5,.21),282,'clock',{hold:.26});
    if(hot)volley(.42,n,angle(n,t),[-.31,-.11,.11,.31],251,'clock',{hold:.26})
   }
  }else if(m.key==='dialChime'){
   const {volley}=Dominion.score(e,m),centre=Sovereigns.intercept(r,r.p,164);
   // Opposite chimes, different launch times. All twelve depart together.
   for(let j=0;j<3;j++)for(const sign of both){
    const q=legal(r,toward(centre,a+e.orbit*j*1.05,sign*231),20);
    volley(j*.22,q,angle(q,centre),[-.163,.163],262,'clock',{hold:.81-j*.22})
   }
  }else if(m.key==='dialShift'){
   const q=m.beats.find(q=>q.warp),end=legal(r,q,e.r+6);
   Object.assign(q,end);
   for(const k of m.beats)if(k.end)k.end=pos(end)
  }else if(m.beats){
   if(m.key==='dialRewind')m.open=0;
   if(m.key==='dialHands'){
    const aim=Sovereigns.intercept(r,r.p,142);
    for(const q of m.beats){
     for(const k of [q,q.end]){k.x+=aim.x-t.x;k.y+=aim.y-t.y}
    }
   }
   for(const q of m.beats){
    const at=legal(r,q,14);
    if(q.shape==='volley')q.a+=angle(at,t)-angle(q,t);
    Object.assign(q,at);if(q.end)q.end=legal(r,q.end,14)
   }
  }
 }
 function prepare(r,e,m,a,d,p){
  e.reads[m.key]=++e.spells;
  e.recent=[e.recent.at(-1),m.key];
  if(e.id===13)priest(r,e,m,a);
  else if(e.id===24)twins(r,e,m,a,d);
  else clock(r,e,m,a)
 }
 function fire(r,e,m){
  if(m.swap){
   const delay=m.beats.find(q=>q.warp).at;
   r.follow(e,delay,()=>{
    e.glass=m.swap;e.glassSince=r.time;e.veil=0;r.sparks(e.glass,'#88e9ff',8,115)
   })
  }
  if(m.track){
   e.record=m.track;e.playAt=r.time;e.recordSeq=e.sequence
  }
 }
 function tick(r,e,dt){
  const m=e.plan,p=r.p;
  if(e.id===13&&m?.pads){
   const q=m.pads[m.lit];
   // A tile tests the player's feet against its actual square, in the
   // same world units as the tile edge. No hidden radial trigger.
   if(Math.abs(q.x-p.x)<=29&&Math.abs(q.y-p.y)<=29){
    m.beats=m.beats.filter(o=>o.tile!==m.lit);
    r.sparks(q,'#95ffdc',8);r.sound('focus');
    if(++m.lit===2)breakCast(r,e,q,'星线断裂')
   }
  }
  if(e.id===24){
   if(!e.glass&&r.time>=e.repair&&!e.plan&&!e.stagger&&!(e.anchorUntil>r.time))mirror(r,e);
   if(!e.glass)return;
   const q=e.glass;
   e.veil=m?.swap?.28:0;
   if(e.stagger<=0&&p.dash>0&&dist(p,q)<35+p.r){
    e.glass=null;e.repair=r.time+2.28;
    breakCast(r,e,q,'碎镜')
   }
  }
  if(e.id===25&&m?.foot){
   if(p.dash>0||dist(p,m.foot)>2){m.still=0;m.foot=pos(p)}
   else m.still+=dt;
   if(m.still>=.5-1e-6)breakCast(r,e,p,'停摆')
  }
 }
 function walk(r,e,p,d,los,dt){
  if(!los)return;
  if(e.id===13&&d<290){
   const b=angle(e,p),a=b+e.orbit*(half+clamp((210-d)/134,-.65,.94));
   e.a=b;
   const x=e.x,y=e.y;
   r.move(e,Math.cos(a)*dt*e.speed,Math.sin(a)*dt*e.speed);
   e.walk+=dist({x,y},e)*.15;
   if(dist({x,y},e)<.42*e.speed*dt)e.orbit*=-1;
   return true
  }
  if(e.id===25){
   // The pendulum moves on the downbeat and rests on the upbeat.
   const phase=(r.step-e.clockStart)%32;
   if(phase>=20)return true;
   const b=e.a=angle(e,p),a=d>293?b:b+e.orbit*(d>175?half:2.61);
   const n=dt*e.speed*(1+.96*Math.sin(phase*Math.PI/20));
   r.move(e,Math.cos(a)*n,Math.sin(a)*n,true);e.walk+=n*.15;
   return true
  }
 }
 function cue(r,e){
  const m=e.plan;
  if(e.id===13){
   if(m?.pads)return m.lit?'再踩第二块青星砖':'踩青星砖，点亮两块';
   if(m?.key==='nova')return '进星环内圈，躲爆发';
   if(m?.key==='starKnot')return '避开星线，再离开中心';
   if(m?.key==='starCrescent')return e.rage?'横移，留意回斩':'走出两道弦月';
   if(m?.key==='prism'||m?.key==='eclipse')return '横移躲光束，不能格挡';
   return '穿过星弹之间的缺口'
  }
  if(e.id===24){
   if(!e.glass)return '镜像已碎，追击金冠';
   if(m?.swap)return '两端将爆炸，留意换位';
   if(m?.beats?.some(q=>q.shape==='slice'&&q.r<=148))return '当心回斩，退到侧翼';
   if(m?.key==='twinRefract')return e.rage?'光线会折返，冲碎蓝镜':'闪避冲碎蓝镜可断招';
   return '打金冠，闪避冲碎蓝镜'
  }
  if(m?.foot)return m.still>.19?'保持站定，仍可开火':'停步半秒可打断静刻';
  if(m?.track||e.record&&r.time<e.playAt+e.record.length*.083)return '横移，别走回红色旧轨';
  if(m?.key==='dialShift')return '远离落点，当心跃迁';
  if(m?.key==='dialHands')return '绕开三道时针';
  if(m?.key==='dialRewind')return '脚印会炸，继续前进';
  return '留意停在空中的时针'
 }
 const ice='#89fff6',teal='#30ebc7',gold='#ffdc79',white='#fff9db',ink='#141534',rose='#bd86ff';
 function shape(g,c,thick,...v){
  g.beginPath();g.moveTo(v[0],v[1]);
  for(let j=2;j<v.length;j+=2)g.lineTo(v[j],v[j+1]);
  if(thick){g.lineWidth=thick;g.strokeStyle=c;g.stroke()}
  else{g.closePath();g.fillStyle=c;g.fill()}
 }
 function box(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function star(g,x,y,s,c){
  shape(g,c,0,x-s,y,x-s*.24,y-s*.24,x,y-s*1.16,x+s*.24,y-s*.24,x+s,y,x+s*.24,y+s*.24,x,y+s*1.16,x-s*.24,y+s*.24);
  box(g,x-2,y-2,4,4,white)
 }
 function pad(g,q,j,m,t,e){
  const lit=j<m.lit,active=j===m.lit,col=lit?gold:active?ice:rose;
  g.save();g.translate(q.x,q.y);
  box(g,-29,-29,58,58,ink);
  box(g,-25,-25,50,50,lit?'#62432f':active?'#087679':'#3c3464');
  for(const a of both)for(const b of both){
   box(g,a<0?-29:13,b<0?-29:25,16,4,col);
   box(g,a<0?-29:25,b<0?-29:13,4,16,col)
  }
  if(lit)shape(g,gold,6,-15,1,-4,11,16,-12);
  else{
   const h=active?17+3*Math.sin(t*6):12;
   star(g,0,1,h,col);box(g,-23,21,46*e.wait/e.duration,3,col);
   if(active){
    const y=-36+3*Math.cos(t*7);
    shape(g,ink,9,-11,y-5,0,y+2,11,y-5);
    shape(g,white,4,-11,y-5,0,y+2,11,y-5)
   }else for(const n of both)box(g,6*n-2,13,4,6,col)
  }
  g.restore()
 }
 function glass(g,e,t){
  const q=e.glass,hot=e.rage;
  g.save();g.translate(q.x,q.y);
  const y=4*Math.sin(t*4),edge=hot?'#bdceff':ice;
  g.globalAlpha*=.88;
  // A broken silver frame, a reflected mask, and a pair of dash marks.
  shape(g,'#11284b',0,-32,-24,-16,-39,17,-39,32,-24,32,20,14,37,-15,37,-32,19);
  shape(g,'#23589d',0,-25,-20,-12,-30,16,-30,26,-21,26,17,14,27,-15,27,-25,17);
  shape(g,'#65dfea80',0,-24,-16,-3,-32,12,-32,-24,9);
  for(const s of both){
   shape(g,edge,4,0,-36,17*s,-36,31*s,-22,31*s,18,18*s,30);
   shape(g,white,2,27*s,-14,27*s,12);
   shape(g,edge,0,34*s,-18,42*s,-6,35*s,6,34*s,-3);
   shape(g,ice,4,-14,20+7*s,-3,26+7*s,10,20+7*s)
  }
  g.translate(0,y-5);
  shape(g,ink,0,-22,-18,-4,-10,0,-18,7,-8,22,-18,17,6,0,20,-17,7);
  for(const s of both){
   shape(g,edge,0,3*s,-4,20*s,-11,14*s,7,4*s,13,8*s,2);
   box(g,10*s-4,-3,7,5,white)
  }
  star(g,0,-9,5,hot?rose:ice);g.restore()
 }
 function hourglass(g,x,y,d,col){
  g.save();g.translate(x,y);
  shape(g,ink,0,-14,-19,14,-19,14,-10,6,0,14,10,14,19,-14,19,-14,10,-6,0,-14,-10);
  for(const a of both){
   shape(g,col,3.3,-11,13*a,-11,11*a,0,0,11,11*a,11,13*a);
   box(g,-16,15*a-2,32,4,gold)
  }
  shape(g,col,0,-9,-12,9,-12,0,-12+11*(1-d));box(g,-2,-5,4,16,white);
  shape(g,col,0,-10,12,10,12,0,12-10*d);g.restore()
 }
 function draw(g,r,e,t,{scene}){
  const m=e.plan;
  g.save();g.lineJoin='bevel';
  if(m?.pads){
   const [q,v]=m.pads;
   const n=Math.max(1,Math.floor(dist(q,v)/18));
   for(let j=2;j<n-1;j++){
    const p=toward(q,angle(q,v),j*dist(q,v)/n);
    box(g,p.x-2,p.y-2,5,5,m.lit?ice:rose)
   }
   for(const [j,o] of m.pads.entries())pad(g,o,j,m,t,e)
  }
  if(e.id===24&&e.glass){
   glass(g,e,t);
   if(m?.normal!=null){
    const o=e.glass;
    g.save();g.translate(o.x,o.y);g.rotate(m.normal);
    shape(g,ice,5,-14,-49,-7,-36,-7,36,-14,49);
    for(const a of both)shape(g,white,3,-4,39*a,13,39*a);
    g.restore()
   }
  }
  if(e.id===25){
   // The faint guide is never the damaging stripe. The exact red capsules
   // and their clocks all come from the same Dominion.score as the strikes.
   const trail=m?.track||e.record,step=m?.track?0:Math.max(0,Math.floor((r.time-e.playAt)/.083));
   if(trail&&step<trail.length-1&&(m?.track||e.recordSeq===e.sequence)){
    for(let j=step;j<trail.length;j++){
     const o=trail[j];
     if(j===step)hourglass(g,o.x,o.y-22,m?.track?1-e.wait/e.duration:.95,gold);
     if(j>step){
      const q=trail[j-1],b=angle(q,o);
      for(const a of both){
       const tip=toward(o,b+a*.56,-10);
       shape(g,gold,3,tip.x,tip.y,o.x,o.y)
      }
     }
    }
   }
  }
  g.restore()
 }
 function crest(g,r,e,t,{scene}){
  const m=e.plan;
  g.save();
  if(e.id===24){
   // Keep the crown visible at the upper wall and in a rotated viewport.
   const x=e.x,y=e.y-T<112?e.y+51:e.y-98;
   g.translate(x,y);
   shape(g,ink,0,-24,-14,-10,-6,0,-18,10,-6,24,-14,17,10,-17,10);
   shape(g,gold,0,-20,-9,-9,0,0,-13,9,0,20,-9,14,6,-14,6);
   box(g,-13,6,26,3,white);star(g,0,0,6,rose)
  }else if(e.id===25&&m?.foot){
   const p=r.p,x=p.x,y=p.y-T<103?p.y+48:p.y-74;
   hourglass(g,x,y,m.still*2,ice);
   for(let j=0;j<5;j++){
    const n=x+10*j-24;
    box(g,n-1,y+23,10,8,ink);box(g,n,y+24,8,6,m.still*10>=j+1?ice:'#435680')
   }
  }
  g.restore()
 }
 return {book,init,choose,prepare,fire,tick,walk,awaken,draw,crest,cue}
})();
