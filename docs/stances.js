'use strict';
// World-space parts are shared by hit detection, interception and animation.
// The first beat lands synchronously in fire(). Subsequent beats use the same
// fixed clock as bullets, so pausing and changing rooms need no extra timers.
const Stances=(()=>{
 // Hands-free range for each melee weapon, before talents and target radius.
 const reaches={
  1:99,6:115,14:147,17:147,22:165,27:94,30:154,37:174,41:111,
  45:166,48:149,50:112,54:124,58:223,60:145,62:105,67:238
 };
 for(const id of [1,6,14,17,22,27])GUNS[id].color=BLADES[id].color;
 const autoReach=id=>reaches[id]??BLADES[id]?.reach??0;
 // Snap a placed weapon to depth, never sideways. Stop at the first pillar;
 // the delay on the anchor and sundial is intentional, not a homing attack.
 function socket(r,o,a,min,max,half){
  const dx=Math.cos(a),dy=Math.sin(a);
  let depth=max;
  for(const e of r.enemies){
   if(e.hp<=0||e.shielded)continue;
   const x=e.x-o.x,y=e.y-o.y,d=x*dx+y*dy;
   if(d<=0||d>=depth||Math.abs(x*dy-y*dx)>half+e.r||!r.sight(o,e))continue;
   depth=Math.max(min,d)
  }
  depth=Math.min(depth,(dx>0?R-o.x:o.x-L)/Math.max(1e-7,Math.abs(dx)),(dy>0?B-o.y:o.y-T)/Math.max(1e-7,Math.abs(dy)));
  const point=d=>({x:o.x+dx*d,y:o.y+dy*d});
  if(r.blocks.length&&!r.sight(o,point(depth),3)){
   let lo=0,hi=depth;
   for(let n=0;n<8;n++){
    const mid=(lo+hi)/2;
    if(r.sight(o,point(mid),3))lo=mid;else hi=mid
   }
   depth=lo
  }
  return Math.max(0,depth)
 }
 // Charge previews consume the same world-space lengths as the live parts.
 function preview(r,id,u,o=r.p,a=o.a){
  const z=r.area;
  if(id===6)return {reach:(96+19*u)*z,half:1.27,turns:1+Math.floor(u*2.02)};
  if(id===22){
   const radius=(57+34*u)*z;
   return {reach:(63+32*u)*z,radius,wave:radius*1.38}
  }
  if(id===45)return {reach:(73+83*u)*z,radius:(23+17*u)*z,center:132*z,boom:u>=.99?109*z:0}
  if(id===74)return {reach:(86+79*u)*z,radius:(11+7*u)*z,teeth:2+Math.floor(u*3.02),boom:u>=.99?43*z:0};
  if(id===78)return {reach:(105+97*u)*z,shell:55*z,rings:1+Math.floor(u*2.02)};
  if(id===81){
   const reach=socket(r,o,a,55*z,(86+48*u)*z,26*z);
   return {reach,radius:(58+28*u)*z,buds:3+Math.floor(u*3.02),boom:u>=.99?86*z:0}
  }
 }
 // Gate hands-free attacks on the actual first strike. A weapon-independent
 // bonus made the short spinning blade start a full draw well out of reach.
 // Never count a late shockwave or the player's forward step as guaranteed.
 function autoRange(r){
  const {id,charge}=r.weapon;
  if(id===1&&r.buffs.windward>r.time)return 175*r.area;
  if(id===81)return autoReach(id)*r.area;
  if(charge){
   const q=preview(r,id,1);
   if(q)return q.reach+(q.radius||0)
  }
  return autoReach(id)*r.area
 }
 const pi=Math.PI;
 const pos=o=>({x:o.x,y:o.y});
 const along=(o,a,d)=>({x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d});
 const line=(s,role,from,to,r,scale=1,key=s.stage,guard=true)=>{
  s.parts.push({shape:'line',role,x:from.x,y:from.y,x2:to.x,y2:to.y,r:r*s.area,
   a:angle(from,to),scale,key,guard})
 };
 const disk=(s,role,q,r,scale=1,key=s.stage,guard=true,hole=0,a=s.a)=>{
  s.parts.push({shape:'disk',role,x:q.x,y:q.y,r:r*s.area,hole:hole*s.area,a,scale,key,guard})
 };
 const arc=(s,role,o,a,r,half,scale=1)=>{
  s.parts.push({shape:'arc',role,x:o.x,y:o.y,a,r:r*s.area,half,scale,key:s.stage,guard:true})
 };
 function covers(part,q,extra){
  const x=q.x-part.x,y=q.y-part.y,reach=part.r+extra;
  if(part.shape==='line'){
   const u=part.x2-part.x,v=part.y2-part.y;
   const t=clamp((x*u+y*v)/(u*u+v*v||1),0,1);
   return (x-u*t)**2+(y-v*t)**2<=reach*reach
  }
  const d2=x*x+y*y;
  if(d2>reach*reach)return false;
  if(part.shape==='disk')return !part.hole||part.hole<=extra||d2>=(part.hole-extra)**2;
  if(d2<=extra*extra)return true;
  const diff=Math.atan2(y,x)-part.a;
  return Math.abs(Math.atan2(Math.sin(diff),Math.cos(diff)))<=part.half+Math.asin(extra/Math.sqrt(d2))
 }
 function visible(r,s,q,part){
  if(!r.blocks.length)return true;
  const o=part.from||s.origin;
  if(!q.box)return r.sight(o,q,.5);
  // Test the near face, not the centre hidden inside the crate.
  const dx=q.x-o.x,dy=q.y-o.y;
  const f=1-1/Math.max(Math.abs(dx)/(q.w+1),Math.abs(dy)/(q.h+1),1);
  return r.sight(o,{x:o.x+dx*f,y:o.y+dy*f},0)
 }
 function contains(r,s,q,extra){
  // Launched swords can still intercept at their old position after the
  // wielder dashes in the opposite direction.
  if(s.id!==67&&s.id!==73&&s.id!==75&&(Math.abs(s.origin.x-q.x)>s.range+extra||Math.abs(s.origin.y-q.y)>s.range+extra))return false;
  for(const part of s.parts)if(part.guard&&covers(part,q,extra))return visible(r,s,q,part);
  return false
 }
 function duration(id,power,third){
  switch(id){
   case 1:return third?.175:.142;
   case 6:return .195+.145*Math.floor(power*2.02);
   case 14:return .38;
   case 17:return .312;
   case 22:return .4;
   case 27:return .455;
   case 30:return third?.178:.108;
   case 37:return .19;
   case 41:return .355;
   case 45:return .19+.108*power;
   case 48:return .645;
   case 50:return .154;
   case 54:return .31;
   case 58:return .212;
   case 60:return .249;
   case 62:return .412;
   case 67:return .516;
   case 70:return .253;
   case 71:return .239;
   case 72:return .392;
   case 73:return .584;
   case 74:return .19+.205*power;
   case 75:return .526;
   case 76:return .431;
   case 77:return third?.393:.281;
   case 78:return .368+.116*Math.floor(power*2.02);
   case 79:return .47;
   case 80:return .574;
   case 81:return .44+.23*power
  }
 }
 // A punch travels only part of its reach. Stop short of bodies and cover,
 // never move the live character for a replay or a bonus copy.
 function advance(r,s){
  if(s.echo||s.o!==r.p||s.power<.38||s.progress>.42||r.p.dash||r.room.clear||r.practice)return;
  const target=(s.id===80?87:39)*s.power*Math.min(1,s.progress*3);
  const step=target-(s.travel||0);
  if(step<.01)return;
  const q=along(s.o,s.a,step);
  for(const e of r.enemies)if(e.hp>0&&dist(e,q)<e.r+s.o.r+12)return;
  if(r.sight(s.o,q,s.o.r))r.movePlayer(q.x-s.o.x,q.y-s.o.y);
  s.travel=target
 }
 function formation(r,s,t){
  // Each sword keeps the direction chosen at launch. Waiting swords travel
  // with their owner. Leaving the arena cancels both via the blades list.
  const {o,a,area}=s;
  s.stage=0;
  for(let j=0;j<3;j++){
   const age=t-j*.112;
   if(age>.289)continue;
   const sign=[0,-1,1][j];
   const rack=along(along(o,a,sign?-8:6),a+pi/2,sign*35*area);
   if(age<0){line(s,'sword',rack,along(rack,a,45*area),10,0,j);continue}
   if(!s.swords[j]){
    let target=null,best=285*area;
    for(const e of r.enemies)if(e.hp>0&&!e.shielded){
     const d=dist(e,rack);
     if(d<best&&Math.cos(angle(o,e)-a)>.04&&r.sight(rack,e,3)&&r.sight(o,e,3)){best=d;target=e}
    }
    const dir=target?angle(rack,target):a-sign*.154;
    s.swords[j]={rack,dir,from:pos(o)};
    if(j&&!s.echo)r.sound('edge')
   }
   s.stage=j+1;
   const {rack:start,dir,from}=s.swords[j];
   const f=Math.min(1,age/.226),at=along(start,dir,f*184*area);
   line(s,'sword',at,along(at,dir,(66+Math.sin(f*pi)*25)*area),13,1,j);
   s.parts.at(-1).from=from
  }
 }
 // These tools articulate in a basis aligned with the recorded heading.
 // Part keys are damage beats, independent of the number of teeth or links.
 function mechanism(r,s,t){
  const {o,a,area:z,base,flip,progress:f,draw:q}=s;
  const dx=Math.cos(a)*z,dy=Math.sin(a)*z;
  const at=(x,y=0,p=o)=>({x:p.x+dx*x-dy*y,y:p.y+dy*x+dx*y});
  const clamp01=x=>clamp(x,0,1),ease=x=>1-(1-clamp01(x))**3;
  switch(s.id){
   case 70:{
    // A narrow front, not a parry aura. Keep the guard up on the way back.
    const x=35+45*ease(f*3)*(1-clamp01((f-.5)*2)**2);
    s.stage=Number(f>.44);
    line(s,'lid',at(x,-42),at(x,42),22,1,0);
    break
   }
   case 71:{
    let last=o;
    const reach=ease((f-.085)*2.1)*(1-clamp01((f-.67)/.33)**1.54);
    s.stage=Number(f>.56);
    for(let i=1;i<=4;i++){
     const next=at(i*(9+31*reach),i%2?(1-reach)*34*flip:0);
     // Only the unfolded brass end gets the bonus, never the folded grip.
     line(s,i===4?'ruleEnd':'ruler',last,next,i===4?13:9,i===4&&reach>.53?1.40625:1,0);
     last=next
    }
    break
   }
   case 72:{
    s.stage=Number(f>=.45);
    const x=32+114*(s.stage?1-ease((f-.45)/.61):ease(f/.45));
    for(const y of [-36,-12,12,36]){
     line(s,'rake',at(x-24,y),at(x,y),12,s.stage?.59:1,s.stage)
    }
    break
   }
   case 73:{
    s.origin=base;
    const fwd=ease(f/.405),back=clamp01((f-.585)/.395)**1.45;
    const head=at(19+120*fwd,Math.sin(f*TAU)*13*flip,base);
    head.x+=(o.x-head.x)*back;head.y+=(o.y-head.y)*back;
    s.stage=f<.315?0:f<.618?1:2;
    if(s.stage===2)s.origin=o;
    disk(s,'spindle',head,s.stage===1?60:43);
    break
   }
   case 74:{
    const hits=q.teeth;
    if(q.boom&&f>.742){
     s.stage=hits;
     line(s,'voltaic',o,along(o,a,q.reach),q.boom/z,1.86)
    }else{
     s.stage=Math.min(hits-1,Math.floor(f*(q.boom?1.36:1)*hits));
     line(s,'auger',o,along(o,a,q.reach),q.radius/z)
    }
    break
   }
   case 75:{
    const flight=ease(f/.275),back=clamp01((f-.59)/.41)**1.25;
    const head=at(s.lock*flight/z,0,base);
    head.x+=(o.x-head.x)*back;head.y+=(o.y-head.y)*back;
    s.stage=f<.275?0:f<.59?1:2;
    if(s.stage!==2)s.origin=base;
    line(s,'chain',o,head,17,s.stage===2?.35:0,2,s.stage===2);
    disk(s,'anchor',head,[25,55,34][s.stage],[0,1,.35][s.stage],s.stage===2?2:1);
    break
   }
   case 76:{
    s.stage=Number(f>.43);
    if(!s.stage){
     const x=34+105*ease(f/.43);
     line(s,'plow',at(x,-45),at(x,45),16)
    }else{
     s.origin=base;
     const x=49+116*ease((f-.43)/.57);
     for(let j=-2;j<=2;j++){
      const edge=x-j*j*6;
      line(s,'snow',at(edge-24,j*27,base),at(edge,j*27,base),18,.89)
     }
    }
    break
   }
   case 77:{
    s.stage=t<.135?0:s.third&&t>=.269?2:1;
    const u=clamp01((t-s.stage*.134)/.13),spread=56-79*ease(u);
    const sign=flip*(s.stage===1?-1:1);
    for(const side of s.stage===2?[-1,1]:[sign]){
     const origin=at(15,side*17),end=at(81+40*Math.sin(u*2.8),side*spread);
     line(s,s.stage===2?'scissor':'tonfa',origin,end,17,s.stage===2?.6:1)
    }
    break
   }
   case 78:{
    s.origin=base;s.stage=0;
    if(t<.188)disk(s,'bell',base,q.shell/z,0,0);
    for(let j=0;j<q.rings;j++){
     const age=(t-.071-j*.116)/.274;
     if(age<0||age>1)continue;
     const radius=26+(q.reach/z-26)*age;
     s.stage=j+1;
     disk(s,'resonate',base,radius,1,j+1,true,Math.max(0,radius-36))
    }
    break
   }
   case 79:{
    s.origin=base;
    s.stage=Number(f>.45);
    const p=along(base,a,s.lock);
    line(s,s.stage?'fall':'sundial',at(0,-62,p),at(0,62,p),38,s.stage,1,!!s.stage&&f<.78);
    break
   }
   case 80:{
    advance(r,s);
    s.origin=base;
    const x=ease(f/.35);
    s.stage=Number(f>.35);
    if(!s.stage)line(s,'skate',at(10,0,base),at(38+105*x,flip*8,base),25);
    else line(s,'cinders',at(8,0,base),at(143,flip*8,base),29,.6,1,false);
    break
   }
   case 81:{
    s.origin=base;
    const p=along(base,a,q.reach),buds=q.buds,bloom=ease(f/.25);
    s.stage=0;
    for(let j=0;j<buds;j++){
     const close=clamp01((f-.205-.076*j)/.19),thrust=ease(close);
     const b=a+TAU*j/buds+flip*(.47-.47*thrust);
     const near=q.radius*(.73*bloom-.84*thrust);
     const tip=q.radius*(.39+.61*bloom-.31*thrust);
     if(close>0)s.stage=j+1;
     line(s,'petal',along(p,b,near),along(p,b,tip),14,close>0?1:0,j)
    }
    if(q.boom&&f>=.82){
     s.stage=buds+1;
     disk(s,'lotus',p,q.boom/z,1.8,buds,false)
    }
    break
   }
  }
 }
 // Build this frame's paths. key is the hit group: three tines share one
 // hit, while three individually launched swords can each strike once.
 function pose(r,s,t){
  const {o,id,a,power:u,third,flip,area:z,progress:f}=s;
  const base=s.base;
  s.origin=o;s.stage=0;s.parts.length=0;
  const tip=(len,dir=a,origin=o)=>along(origin,dir,len*z);
  const stroke=(role,len,width,mult=1,dir=a)=>line(s,role,o,tip(len,dir),width,mult);
  switch(id){
   case 1:
    if(s.accent){
     arc(s,'cut',o,a,76,1.53,third?1.55:1);
     stroke('windward',162,19,third?1.93:1.48)
    }else arc(s,'cut',o,a,third?121:99,third?1.95:1.49,third?1.55:1);
    break;
   case 6:{
    const {turns,reach,half}=s.draw,rotation=turns*f;
    s.stage=Math.min(turns-1,Math.floor(rotation));
    arc(s,'spin',o,a+flip*TAU*rotation,reach/z,half,.82+.18*u);
    break
   }
   case 14:
    if(t<.17)stroke('cleave',117,34);
    else{
     s.stage=1;s.origin=base;
     line(s,'flame',tip(24,a,base),tip(196,a,base),24,.69,1,false)
    }
    break;
   case 17:
    if(t<.134)arc(s,'hook',o,a,147,1.92);
    else{
     s.stage=1;
     line(s,'reel',o,tip(171-132*(t-.134)/.178),39,.61)
    }
    break;
   case 22:{
    s.origin=base;
    const at=along(base,a,s.draw.reach);
    if(t<.194)disk(s,'hammer',at,s.draw.radius/z);
    else{s.stage=1;disk(s,'tide',at,s.draw.wave/z,.23+.14*u,1,t<.29)}
    break
   }
   case 27:{
    const turn=f*3;
    s.stage=Math.min(2,Math.floor(turn));
    for(const sign of [0,1]){
     const dir=a+flip*pi*(turn+sign);
     disk(s,'wheel',tip(57+11*Math.sin(f*TAU),dir),38,1,s.stage,true,0,dir)
    }
    break
   }
   case 30:
    if(third&&t>=.094)s.stage=1;
    stroke('thrust',s.stage?193:third?173:143,s.stage?13:16,s.stage?.64:1);
    break;
   case 37:
    for(const side of [-1,0,1])stroke('ice',side?151:165,16,1,a+.238*side);
    break;
   case 41:
    if(t<.214)arc(s,'open',o,a,111,1.86);
    else{
     s.stage=1;s.counter??=!!s.rang;
     stroke('riposte',s.counter?184:136,s.counter?34:22,s.counter?1.55:.78)
    }
    break;
   case 45:
    advance(r,s);
    stroke('fist',s.draw.reach/z,s.draw.radius/z);
    if(s.draw.boom&&t>=.088){s.stage=1;disk(s,'quake',along(o,a,s.draw.center),s.draw.boom/z,.42,1,t<.212)}
    break;
   case 48:{
    s.origin=base;s.stage=t<.21?0:t<.422?1:2;
    let last=base;
    for(let i=1;i<=7;i++){
     const u=i/7;
     const q=along(tip(146*u,a,base),a+pi/2,Math.sin(u*TAU)*17*flip*z);
     line(s,'ink',last,q,20,s.stage?.33:1,s.stage,t<.155);
     last=q
    }
    break
   }
   case 50:disk(s,'pick',tip(67),48);break;
   case 54:{
    s.stage=Number(t>=.145);
    const scale=s.stage?.82:1;
    // The stronger, forward end wins any overlap at the grip.
    stroke(s.stage?'head':'tail',63,14,scale*.68,a+pi);
    stroke(s.stage?'tail':'head',s.stage?122:110,18,scale);
    break
   }
   case 58:{
    let last=o;
    // Test the end links first when they overlap the body of the whip.
    for(let i=1;i<=9;i++){
     const u=i/9;
     const q=along(tip(214*u),a+pi/2,Math.sin(7*u-TAU*f)*17*u*flip*z);
     line(s,i===9?'tip':'lash',last,q,i===9?16:13);
     last=q
    }
    break
   }
   case 60:{
    const open=Math.max(0,1-f*1.54);
    for(const sign of [-1,1]){
     const base=along(o,a+pi/2,sign*15*z);
     const end=along(tip(144),a+pi/2,sign*(open*66-9)*z);
     line(s,'snip',base,end,15,1,0)
    }
    if(!open){s.stage=1;disk(s,'spark',tip(90),24,.37,1,false)}
    break
   }
   case 62:
    s.origin=base;
    if(t<.103)disk(s,'drum',base,106);
    else{
     const radius=54+(t-.103)*465;
     s.stage=1;
     disk(s,'pulse',base,radius,.38,1,true,Math.max(0,radius-35))
    }
    break;
   case 67:formation(r,s,t);break;
   default:if(id>=70&&id<=81)mechanism(r,s,t)
  }
  if(s.o.swing===s.swing&&s.swing)s.swing.stage=s.stage
 }
 function poison(r,s,e){
  if(e.hp<=0||e.shielded)return;
  let mark=r.hazards.find(h=>h.kind==='venom'&&h.target===e&&h.life>0);
  if(!mark)mark=r.archiveField(e,'venom',e.r+4,2,{w:s.id,blade:true,echo:s.echo,dmg:s.damage*.64,color:s.color},16,{target:e,doses:0});
  mark.life=mark.max;Conditions.burst(r,e,'poison',.55);
  e.venomUntil=r.time+mark.max;e.venomDoses=++mark.doses;
  if(mark.doses>=3){
   e.venomUntil=0;
   mark.life=0;Conditions.burst(r,e,'poison',3);Detonation.sound(r,e,74,'venom',s);
   for(const q of r.enemies)if(q.hp>0&&dist(q,e)<74+q.r)r.damage(q,mark.dmg,false,e,false,mark)
  }
 }
 function strike(r,s,e,part){
  const d=s.damage*part.scale,origin=part.from||s.origin;
  const dir=angle(origin,e);
  const b={x:origin.x,y:origin.y,a:dir,dmg:d,w:s.id,echo:s.echo,crit:s.crit,
   color:s.color,stance:true,fragment:true,blade:true,third:s.third,power:s.power,stage:s.stage};
  r.proc(e,b);
  const heavy=s.third||s.id===22||s.id===45||s.id===75||s.id===79;
  if(!s.echo&&!s.contact){
   s.contact=true;r.mana(4);r.sound(heavy?'cleave':'edge');r.impactPause(heavy?.047:.025)
  }
  if(e.hp<=0||e.shielded)return;
  let push=heavy?105:43;
  switch(part.role){
   case 'flame':e.fire=2.1;e.fireD=Math.max(e.fireD||0,s.damage*.108);break;
   case 'hook':case 'reel':
    push=-clamp((dist(e,s.o)-67)*8,0,part.role==='hook'?145:475);break;
   case 'hammer':push=67;break;
   case 'tide':push=262;break;
   case 'wheel':case 'ink':case 'spin':case 'snip':case 'sword':push=0;break;
   case 'ice':
    if(e.frostUntil>r.time){r.freeze(e);e.frostUntil=0}
    else{e.slow=Math.max(e.slow,1.12);e.frostUntil=r.time+1.12}
    break;
   case 'fist':push=112+196*s.power;break;
   case 'tip':poison(r,s,e);break;
   case 'spark':r.link(along(e,s.a+pi/2,37),along(e,s.a-pi/2,37),s.color);r.sparks(e,s.color,5);break;
   case 'pulse':
    if(s.third&&!s.lightning){
     s.lightning=true;r.boltLink({x:e.x+17,y:e.y-142},e,0,s.color);
     r.damage(e,s.damage*.42,false,b);r.chain(e,s.damage*.5,b)
    }
    break;
   case 'lid':push=346;break;
   case 'ruleEnd':if(part.scale>1)r.sparks(e,s.color,6,132);break;
   case 'rake':case 'chain':case 'anchor':
    push=(s.id===72?s.stage===1:s.stage===2)?51-clamp((dist(e,s.o)-56)*8,0,s.id===72?558:870):42;
    break;
   case 'spindle':case 'auger':case 'tonfa':case 'petal':
    push=0;break;
   case 'voltaic':
    push=230;
    if(!s.linked){
     s.linked=true;
     // Arc only once per drill, even when several bodies touch the bit.
     const target=r.nearest(e,178,e,true);
     if(target){r.boltLink(e,target,0,s.color);r.damage(target,d*.66,false,b)}
    }
    break;
   case 'plow':push=245;break;
   case 'snow':push=132;r.freeze(e);break;
   case 'scissor':push=301;break;
   case 'resonate':push=104;break;
   case 'fall':
    if(!e.elite&&!e.boss&&!e.dummy&&e.hp<=e.max*.32){
     r.pop(e,'斩决','#ffdb65',17);r.damage(e,e.hp*2,false,b,true)
    }
    push=157;break;
   case 'skate':push=124;break;
   case 'cinders':
    e.fire=Math.max(e.fire,1.2);e.fireD=Math.max(e.fireD||0,s.damage*.095);push=51;break;
   case 'lotus':push=278;break
  }
  if(!e.boss&&!e.dummy){
   const force=(push-51)*(e.elite?.3:1);
   e.kx+=Math.cos(dir)*force;e.ky+=Math.sin(dir)*force
  }
 }
 function sample(r,s){
  const t=r.time-s.start;
  s.last=r.time;s.progress=clamp(t/(s.end-s.start),0,1);
  const before=s.stage;
  pose(r,s,t);
  if(s.stage!==before&&!s.echo){
   if(s.id===14)r.sound('burn');
   if(s.id===22)r.sound('tidalBreak');
   if(s.id===45)r.sound('fistRock');
   if(s.id===41&&s.counter)r.sound('riposte');
   if(s.id===74&&s.stage===s.draw.teeth)r.sound('drillArc');
   if(s.id===75&&s.stage===1)r.sound('anchorLand');
   if(s.id===79&&s.stage===1)r.sound('axeFall');
   if(s.id===76)r.sound('plowIce');
   if(s.id===77)r.sound(s.stage===2?'riposte':'edge');
   if(s.id===78&&s.stage>1)r.sound('bell');
   if(s.id===81&&s.stage===s.draw.buds+1)r.sound('lotusClose')
  }
  // Only the initial frame needs a full scan. Bullets crossing an active
  // part on later frames already pass through Battlecraft.intercept.
  if(!t)for(const b of r.bullets)r.intercept(b,s);
  for(const e of r.enemies){
   if(e.hp<=0||e.shielded)continue;
   let hits=s.hits.get(e)||0;
   for(let i=s.parts.length-1;i>=0;i--){
    const part=s.parts[i],bit=1<<part.key;
    if(!part.scale||(hits&bit)||!covers(part,e,e.r)||!visible(r,s,e,part))continue;
    hits|=bit;s.hits.set(e,hits);
    strike(r,s,e,part);
    if(e.hp<=0||e.shielded)break
   }
  }
  for(const box of r.blocks){
   if(!box.box||box.hp<=0||s.hits.has(box))continue;
   for(const part of s.parts)if(part.scale&&covers(part,box,14)&&visible(r,s,box,part)){
    s.hits.set(box,1);r.breakBox(box,s.id===50?box.hp:s.damage*part.scale);
    if(s.id===50)for(const side of [-1,0,1])r.shard(box,s.a+side*.47,s.damage*.67,s.color,s.echo).tracer=50;
    break
   }
  }
 }
 function fire(r,o,a,id,mult=1,crit=false,echo=false,third=false,power=1,accent=0){
  const w=GUNS[id],blade=BLADES[id],u=clamp(power,0,1);
  const start=r.time,end=start+duration(id,u,third);
  // A quick tap must still be useful while a full windup is worthwhile.
  const weight=id===45?.235+.765*u**1.35:id===22?.36+.64*u**1.3:
   id===74?.8+.2*u:id===78?.71+.29*u:id===81?.59+.41*u:1;
  const damage=w.dmg*mult*weight,color=echo?'#6ffdfd':blade.color;
  const primary=!echo||o!==r.p&&o.swing?.start!==start;
  if(primary)o.turns=(o.turns||0)+1;
  const flip=o.turns%2?1:-1;
  const s={stance:true,id,accent,o,base:pos(o),a,flip,start,end,echo,crit,third,power:u,stage:0,color,
   area:r.area,range:300*r.area,damage,parasol:id===41?start+.214:0,parts:[],hits:new Map()};
  if(w.charge)s.draw=preview(r,id,u,o,a);
  if(id===75||id===79)s.lock=socket(r,o,a,52*r.area,(id===75?159:153)*r.area,38*r.area);
  if(id===67)s.swords=[];
  if(primary)s.swing=o.swing={stance:true,id,accent,a,flip,start,end,third,power:u,stage:0};
  s.contains=(q,extra=q.r||0)=>contains(r,s,q,extra);
  r.blades.push(s);
  if(!echo){
   if(w.charge&&u>=.99){r.sound('release');r.sparks(o,color,9,165)}
   r.searchWall(along(o,a,77))
  }
  sample(r,s);
  if(r.perks.twin)for(const sign of [-1,1]){
   const b=r.shard(o,a+sign*.24,damage*.33,color,echo,1.32);
   b.crit=crit
  }
 }
 function tick(r,dt){
  for(const s of r.blades)if(s.stance&&s.end>r.time&&s.last!==r.time){
   if(s.echo==='replay'&&s.o.cycles===0){
    s.end=r.time;s.parts.length=0;continue
   }
   sample(r,s)
  }
 }
 return {fire,tick,autoReach,autoRange,preview}
})();
