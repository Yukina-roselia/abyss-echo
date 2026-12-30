'use strict';
// The actual detonation owns the trigger, including a shell fired just before
// the cast. These effects never detonate a second shell or deal a bonus hit.
const Powder=(()=>{
 const ids=[11,19,25,47,56,59,87,93,108];
 const match=w=>!!w&&ids.includes(w.id)&&(w.id!==47||!!w.alt);
 const pages={
  1:['余焰回装','决斗后首爆抛回一个火药包。走到金色落点接住，回复 8 魔力。','踩亮点回魔',4.7],
  3:['逐火突身','剑阵中，爆炸后立刻朝爆心闪避，可多滑行一段。每次剑阵限一次。','爆后朝火光闪避',4],
  5:['淬火封弹','爆心附近最多三发敌弹冻停一秒。及时再炸一次，震碎冻弹。','连爆震碎冻弹',4],
  6:['余火驿站','引爆留下短暂信标，让两座炮台各自的下一发子弹改从爆心射出。','用爆点转射',6],
  9:['风灵借火','爆点指挥双风灵离身，包抄两侧再归来。可连续变换阵地。','爆点指挥风灵',6],
  10:['负压爆破','前两次爆炸将附近小怪短暂吸向爆心。可以先开火，再施放技能。','先发射再开技能',4.6],
  12:['熔盾回炉','前两爆各送回一枚盾片。走位让盾片截住来弹，可补 1 盾，限一次。','引盾片截弹',3],
  14:['三星织牢','两次爆点与你围成星域。横移扩大范围，踏入的小怪短暂定身。','连爆后横移',4.5]
 };
 function recipe(id,w){
  const v=pages[id];if(!v||!match(w))return null;
  return {name:v[0],desc:v[1],cue:v[2],span:v[3]}
 }
 const point=({x,y})=>({x,y});
 const aim=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
 const mix=(p,q,t)=>({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t});
 const small=e=>!e.dummy&&!e.elite&&!e.boss;
 const open=(r,p,d=5,ground=false)=>p.x>=L+d&&p.x<=R-d&&p.y>=T+d&&p.y<=B-d&&!r.collision(p.x,p.y,d,!ground);
 // The missile may end just inside a pillar. Put the marker on its near
 // face. Do not embed a turret exit, a pickup or a spirit in the wall.
 function anchor(r,o){
  const q={x:clamp(o.x,L+6,R-6),y:clamp(o.y,T+6,B-6)};
  if(open(r,q))return q;
  const a=angle(q,r.p);
  for(const d of [8,16,28])for(const v of [0,.76,-.76]){
   const p=aim(q,a+v,d);if(open(r,p)&&r.sight(r.p,p,3))return p
  }
 }
 function art(r,type,q,life,a=0,len=0,rad=0){
  const f={kind:'powder',type,...point(q),a,len,r:rad,life,max:life,until:r.time+life};
  r.effects.push(f);return f
 }
 function trail(r,type,p,q,life=.23){return art(r,type,p,life,angle(p,q),dist(p,q))}
 function live(r,f){
  if(!f||f.life<=0||f.until<=r.time)return false;
  f.life=Math.min(f.max,f.until-r.time);
  if(!r.effects.includes(f))r.effects.push(f);
  return true
 }
 function cast(r,s){
  s.count=0;s.fields=[];s.last=-Infinity;s.dashing=r.p.dash>0;
  if(s.id===10)s.cue='剩 2 次聚敌'
 }
 function burst(r,s,o,radius,source){
  if(!s.active||source.echo||s.w.id!==source.w||!!s.w.alt!==!!source.alt)return;
  const q=anchor(r,o);if(!q)return;
  const p=r.p,t=r.time,life=d=>Math.max(.01,Math.min(d,s.end-t));
  const stamp=(type,d,rad=radius)=>art(r,type,q,life(d),angle(p,q),dist(p,q),rad);
  switch(s.id){
   case 1:{
    if(s.count)return;
    const a=angle(p,q);
    let land=point(p);
    for(let d=Math.min(104,dist(p,q)*.46);d>0;d-=6){
     const v=aim(p,a,d);
     if(open(r,v,8,true)&&r.sight(p,v,8,false)){land=v;break}
    }
    s.pack=trail(r,'pack',land,q,life(2.15));s.cue='接住火药包';r.sound('mote');break
   }
   case 3:
    if(s.slide||t-s.last<.24||!r.sight(p,q))return;
    if(s.flag)s.flag.life=0;
    s.flag=stamp('spur',.73);s.cue='朝爆点闪避';break;
   case 5:{
    if(s.ice){
     if(t-s.last>1.06)return;
     for(const b of s.ice)if(b.life>0&&!b.friend&&b.still>0){
      b.life=0;art(r,'shards',b,.27);r.sparks(b,'#7eeaff',4)
     }
     for(const f of s.fields)f.life=0;
     r.sound('plowIce');s.active=false;return
    }
    stamp('frost',.37,radius+62);
    const ice=r.bullets.filter(b=>b.life>0&&!b.friend&&!(b.still>0)&&dist(b,q)<radius+62&&r.sight(q,b))
     .sort((a,b)=>dist(q,a)-dist(q,b)).slice(0,3);
    if(!ice.length)return;
    s.ice=ice;s.cue='再炸一次碎冰';
    for(const b of ice){b.still=1.06;s.fields.push(art(r,'cube',b,1.06))}
    r.sound('frost');break
   }
   case 6:
    if(t-s.last<.25)return;
    if(s.post)s.post.life=0;
    s.post=stamp('post',.84);s.sent=new Set();break;
   case 9:
    if(t-s.last<.86||!r.sight(p,q,3))return;
    s.from=live(r,s.nest)?s.nest.wings:null;
    if(s.nest)s.nest.life=0;
    s.nest=stamp('nest',1.34);s.nest.wings=[];break;
   case 10:
    if(s.count>=2)return;
    s.fields.push(stamp('sink',.41,Math.min(radius+52,181)));
    s.cue=s.count?'正在聚敌':'剩 1 次聚敌';break;
   case 12:
    if(s.count>=2||!r.sight(p,q,3))return;
    s.fields.push(stamp('ward',.75,19));break;
   case 14:
    if(s.fence)return;
    if(!s.first||!r.sight(s.first,q)){
     if(s.first)s.first.life=0;
     s.first=stamp('seed',3.2);s.cue='再炸一处成阵'
    }else{
     s.first.life=0;s.fence=trail(r,'fence',s.first,q,life(1.13));
     // Resolve the closing edge before the same blast knocks its target
     // off the line. New arrivals are still checked on subsequent ticks.
     s.fence.b=q;s.bound=new Set();fence(r,s);s.cue='横移拉开星域';r.sound('starping')
    }
    break
  }
  s.count++;s.last=t
 }
 // A turret reaches this hook after consuming its usual cooldown. Send
 // the exact standard round once from the relay, or let it fire as usual.
 function bot(r,s,b){
  const q=s.post;
  if(!q||q.life<=0||!b.heavy||s.sent.has(b)||!r.sight(b,q,3))return false;
  const e=r.nearest(q,570,null,true);
  if(!e)return false;
  s.sent.add(b);b.a=angle(b,q);trail(r,'relay',b,q);
  r.bullet(q,angle(q,e),492,20*r.allyPower,4,'#ffbc5c',-3,true);
  if(s.sent.size===2)q.life=0;
  return true
 }
 // Follow the pair's normal moving home positions on the return leg.
 function spirit(r,s,b){
  const q=s.nest;if(!q||q.life<=0)return;
  const u=clamp((r.time-s.last)/q.max,0,1);
  const k=clamp(Math.min(u*5,(1-u)*4),0,1),a=b.phase+Math.PI/2+u*3.4;
  const dest=aim(q,a,52),target=open(r,dest)&&r.sight(q,dest,3)?dest:q;
  const slot=b.phase?1:0,origin=u<.2&&s.from?.[slot]||b;
  const next=mix(origin,target,k*k*(3-2*k));
  q.wings[slot]=null;
  if(!open(r,next,4)||!r.sight(r.p,next,3))return;
  Object.assign(b,next);q.wings[slot]=point(b)
 }
 const cross=(a,b,p)=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
 function near(p,a,b,w){
  const x=b.x-a.x,y=b.y-a.y;
  const t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);
  return Math.hypot(p.x-a.x-t*x,p.y-a.y-t*y)<w
 }
 function fence(r,s){
  const a=s.fence,b=a.b,c=a.c=point(r.p);
  a.closed=r.sight(c,a)&&r.sight(c,b);
  if(!a.closed)return;
  // Collinear blasts make a thin tripwire. Never accept the entire room
  // just because all three oriented-area tests returned zero.
  const d=cross(a,b,c),edge=Math.abs(d)<32;
  for(const e of r.foes){
   if(!small(e)||s.bound.has(e)||!r.sight(c,e))continue;
   const inside=!edge&&cross(a,b,e)*d>=0&&cross(b,c,e)*d>=0&&cross(c,a,e)*d>=0;
   const reach=e.r+8;
   if(inside||near(e,a,b,reach)||near(e,b,c,reach)||near(e,c,a,reach)){
    s.bound.add(e);e.pinned=Math.max(e.pinned||0,r.time+.67);
    art(r,'bind',e,.53)
   }
  }
 }
 function pull(r,s,dt){
  for(const e of r.foes){
   if(!small(e)||e.wait||e.burst)continue;
   let d=Infinity,at;
   for(const f of s.fields){
    const gap=dist(e,f);
    if(gap<d&&gap<f.r+e.r&&r.sight(e,f)){at=f;d=gap}
   }
   if(!at||d<14)continue;
   // For a remote blast, counter only the opposing component of the
   // original pull. Otherwise the two effects would cancel at midrange.
   const gap=dist(e,r.p),both=r.buffs.pull>0&&gap>38&&gap<315*r.area;
   const oppose=both?Math.max(0,-Math.cos(angle(e,at)-angle(e,r.p))):0;
   const k=Math.min((270+336*oppose)*dt,d-13)/d;
   r.move(e,(at.x-e.x)*k,(at.y-e.y)*k,flyingFoe(e.id))
  }
 }
 function intercept(r,s,f,dt){
  const p=r.p,next=mix(f,p,clamp(dt/(dt+f.life),0,1));
  if(!r.sight(f,next,4)){f.life=0;return}
  for(const b of r.bullets){
   if(b.friend||b.life<=0||b.still>0||dist(b,p)<78+b.r||!near(b,f,next,b.r+f.r)||!r.sight(b,f))continue;
   b.life=0;r.restoreShield(1);r.sound('riposte');
   r.sparks(b,'#ffdd6a',5);trail(r,'relay',b,p);
   for(const shield of s.fields)shield.life=0;
   s.active=false;return
  }
  f.a=angle(f,next);Object.assign(f,next)
 }
 function tick(r,s,dt){
  const p=r.p;
  switch(s.id){
   case 1:
    if(!s.pack)return;
    if(!live(r,s.pack))s.active=false;
    else if(r.time-s.last>.26&&dist(p,s.pack)<29&&r.sight(p,s.pack)&&p.mana<r.maxMana){
     r.mana(8,true);r.sound('mote');s.pack.life=0;s.active=false
    }
    break;
   case 3:
    if(live(r,s.flag)){
     const f=s.flag;
     f.a=angle(p,f);f.len=dist(p,f);
     if(p.dash>0&&!s.dashing&&Math.cos(p.dashA-f.a)>.5&&r.sight(p,f)){
      f.life=0;s.slide=.11;s.dir=p.dashA;r.sound('retrace');s.cue='借火滑行'
     }
    }
    s.dashing=p.dash>0;
    if(s.slide>0){
     const step=Math.min(dt,s.slide)*601,from=point(p);
     r.movePlayer(Math.cos(s.dir)*step,Math.sin(s.dir)*step);
     if(r.step%2)trail(r,'wake',from,p,.17);
     if((s.slide-=dt)<=0)s.active=false
    }
    break;
   case 5:
    if(s.ice){
     s.fields.forEach((f,i)=>{const b=s.ice[i];if(b.life>0&&!b.friend&&b.still>0)live(r,f);else f.life=0});
     if(r.time-s.last>=1.06)s.active=false
    }
    break;
   case 6:live(r,s.post);break;
   case 9:live(r,s.nest);break;
   case 10:case 12:
    s.fields=s.fields.filter(f=>live(r,f));
    if(s.id===10)pull(r,s,dt);
    else for(const f of s.fields)if(s.active)intercept(r,s,f,dt);
    if(s.count>=2&&!s.fields.length)s.active=false;
    break;
   case 14:
    if(s.fence){if(live(r,s.fence))fence(r,s);else s.active=false}
    else if(s.first&&!live(r,s.first))s.first=null;
    break
  }
 }
 return {ids,match,recipe,cast,burst,tick,bot,spirit}
})();
