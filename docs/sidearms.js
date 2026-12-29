'use strict';
// Starter weapons share mana and collision rules, but have their own timing,
// paths and contacts. Only a live trigger can consume a stored counter.
// Echoes receive the recorded accent, never an enemy or a live weapon state.
const Sidearms=(()=>{
 const point=o=>({x:o.x,y:o.y});
 const step=(o,a,n)=>({x:o.x+Math.cos(a)*n,y:o.y+Math.sin(a)*n});
 const nearLine=(u,v,p,width)=>{
  const x=v.x-u.x,y=v.y-u.y;
  const f=clamp(((p.x-u.x)*x+(p.y-u.y)*y)/(x*x+y*y||1),0,1);
  return Math.hypot(u.x+f*x-p.x,u.y+f*y-p.y)<p.r+width
 };
 function effect(r,kind,o,life,props={}){
  r.effects.push({kind,...point(o),life,max:life,...props})
 }
 function accent(r,id,g){
  const k=r.buffs,t=r.time;
  switch(id){
   case 0:{
    const n=g.fired%6===0?2:k.cockAt>t?0:1;
    k.cockAt=t+.5;
    if(n)r.sound(n===2?'jackpot':'quickdraw');
    return n
   }
   case 1:if(k.windward>t){k.windward=0;r.sound('windward');return 1}break;
   case 3:if(r.p.chain>=.62&&g.fired%3===0)return 1;break;
   case 9:if(k.shade?.end>t)return 1;break
  }
  return 0
 }
 function dash(r,p){
  if(r.weapon.id!==9||r.room.clear)return;
  r.buffs.shade={...point(p),a:p.a,end:r.time+1.45};
  r.sound('ghostshot')
 }
 // A shot cast from the old position converges on the current sight line.
 function flanker(r,a,d,crit){
  const o=r.buffs.shade;r.buffs.shade=null;
  if(!o||o.end<r.time)return;
  let end=step(r.p,a,475),best=Infinity;
  for(const e of r.foes){
   const gap=dist(r.p,e);
   if(gap<best&&Math.cos(angle(r.p,e)-a)>.975&&r.sight(r.p,e)){
    best=gap;end=e
   }
  }
  const dir=angle(o,end),b=r.bullet(o,dir,982,d*.58,4,'#7ffaff',9,true,1.38);
  b.echo=true;b.pierce+=7;b.crit=crit;b.fragment=true;b.spectral=true;
  effect(r,'spectre',o,.32,{a:dir});r.sound('ghostshot')
 }
 function configure(r,b,shot,i,side,accent){
  const {id,a}=shot;
  if(id===0&&accent&&!side){
   b.ready=accent;b.s*=1.32;b.r=5.2;b.color='#ffdf7e';
   if(accent===1){b.pierce+=2;b.dmg*=1.32}
   else b.cash=true
  }else if(id===2&&!side){
   b.scatter=shot
  }else if(id===3&&accent&&!side){
   b.squall=true;b.color='#82ffff';b.r=4.6
  }else if(id===4&&!side){
   // The frost forks move apart, meet after 157 px, then fly side by side.
   b.arcFrost={sign:i?1:-1,a,travel:0};b.a=a+(i?1:-1)*.305
  }else if(id===5&&!side){
   // Two metal contacts in each of three parallel circuits.
   const j=Math.floor(i/2);
   const rail=shot.pairs[j]??={v:[],hit:new Set()};
   rail.v.push(b);b.rail=rail.hit;
   if(rail.v.length===2)(r.buffs.rails??=[]).push(rail)
   b.a=a+(j-1)*.20+(i%2?1:-1)*.064
  }else if(id===7&&!side&&!b.echo){
   b.fuse=true
  }else if(id===8){
   b.star=true
  }else if(id===9&&accent&&!side&&!b.echo)flanker(r,a,b.dmg,b.crit);
  else if(id===12&&!side){
   b.swarm=i-1;b.path=0;b.axis=a;
   if(b.swarm)b.a=a+b.swarm*.61
  }
 }
 function travel(b,dt){
  if(b.arcFrost){
   const q=b.arcFrost;
   q.travel+=dt*b.s;
   b.a=q.a+q.sign*.305*Math.cos(Math.PI*Math.min(1,(q.travel-b.s*dt*.5)/156));
   if(q.travel>=160){b.a=q.a;b.arcFrost=null}
  }
  if(b.swarm){
   b.path+=dt*b.s;
   b.a=b.axis+b.swarm*(.61-.012*b.path);
   if(b.path>=93){b.seek=true;b.hunt=true;b.swarm=0}
  }
 }
 function bounceStar(r,b,e){
  for(let j=-1;j<=1;j++){
   const a=b.a+j*1.98;
   const q=r.bullet(e,a,338,b.dmg*.46,3,'#f9c2fe',-1,true,1.12);
   q.fragment=true;q.ignore=[e];q.echo=b.echo;q.starlet=true;q.bounce=Math.max(1,q.bounce);
   r.after(.16,()=>{
    if(q.life<=0)return;
    const focus=r.nearest(q,369,e,true);
    if(!focus&&e.hp>0&&!e.shielded&&r.sight(q,e)){
     q.ignore=[];q.dmg*=.29;q.a=angle(q,e)
    }else if(focus)q.a=angle(q,focus);
    q.seek=true;q.hunt=true;q.s=559;
    effect(r,'turnstar',q,.145)
   })
  }
  if(!b.echo)r.sound('retrace')
 }
 function crush(r,e,b){
  const q=b.scatter;
  const hits=(q.hits.get(e)||0)+1;
  q.hits.set(e,hits);
  if(hits!==3||q.kicked)return;
  q.kicked=true;
  const v=point(e);
  // Do not reach past a pillar.
  for(let i=5;i<=130;i+=5){
   const pos=step(e,q.a,i);
   if(pos.x<L||pos.y<T||pos.x>R||pos.y>B||r.collision(pos.x,pos.y,3))break;
   Object.assign(v,pos)
  }
  if(!e.boss&&!e.dummy){
   const k=e.elite?91:320;e.kx+=k*Math.cos(q.a);e.ky+=k*Math.sin(q.a)
  }
  const d=b.dmg;
  for(const target of r.foes)if(target!==e&&nearLine(e,v,target,24)&&
    Math.cos(angle(e,target)-q.a)>.41&&r.sight(e,target))r.damage(target,d*1.35,false,b);
  effect(r,'scatterKick',e,.215,{a:q.a,len:dist(e,v),echo:b.echo});
  if(!b.echo){r.sound('piledrive');r.impactPause(.029)}
 }
 function shower(r,e,b){
  const o=point(e),d=b.dmg;
  effect(r,'rainmark',o,.275,{echo:b.echo});
  r.after(.255,()=>{
   effect(r,'rainfall',o,.19,{echo:b.echo});
   for(const f of r.foes)if(dist(o,f)<44+f.r&&r.sight(o,f))r.damage(f,d*.6,false,o,false,b);
   if(!b.echo)r.sound('cloudburst')
  })
 }
 function hit(r,e,b){
  if(b.cash){
   b.cash=false;
   const q=r.nearest(e,316,e,true);
   if(q){
    const k=r.bullet(e,angle(e,q),849,b.dmg*.84,4.4,b.color,0,true,.62);
    k.ignore=[e];k.fragment=true;k.ready=1;k.echo=b.echo;
    r.link(e,q,b.color,'arc');if(!b.echo)r.sound('quickdraw')
   }
  }
  if(b.scatter)crush(r,e,b);
  if(b.squall){b.squall=false;shower(r,e,b)}
  if(b.rail)b.rail.add(e);
  if(b.star&&!b.starHit){
   b.starHit=true;b.didSplit=true;
   bounceStar(r,b,e)
  }
  if(b.w===4&&e.ice>0&&!b.echo)e.brittle={until:r.time+1.75,d:b.dmg};
  else if(e.brittle?.until>r.time&&b.w>=0&&b.w!==4&&!b.echo&&(!b.fragment||b.blade)){
   const d=e.brittle.d;e.brittle=null;
   const radius=72*r.area;
   effect(r,'shatterIce',e,.34,{r:radius});
   r.sound('hailstone');r.impactPause(.032);
   for(const q of r.foes)if(dist(e,q)<radius+q.r&&r.sight(e,q))r.damage(q,d*1.38,false,e,false,{w:4})
  }
 }
 function anchor(r,b){
  if(!b.fuse||r.room.clear)return;
  const o={x:clamp(b.x,L+2,R-2),y:clamp(b.y,T+2,B-2)};
  const old=r.buffs.bolt;
  r.buffs.bolt=Ballistics.stamp({...o,end:r.time+2.1},b);
  if(!old||old.end<=r.time||dist(o,old)<27||dist(o,old)>528||!r.sight(old,o))return;
  const list=r.buffs.wicks??=[];
  // At most two overlapping lines. Each enemy can cross a line once.
  if(list.length===2)list.shift();
  list.push({u:old,v:o,end:r.time+1.72,hit:new Set(b.ignore),d:b.dmg*.69});
  r.sound('firecord')
 }
 function tick(r){
  const k=r.buffs,t=r.time;
  if(k.rails){
   k.rails=k.rails.filter(w=>w.v.every(b=>b.life>0));
   for(const wire of k.rails){
    const [a,b]=wire.v;
    if(!r.sight(a,b,1))continue;
    for(const e of r.foes)if(!wire.hit.has(e)&&nearLine(a,b,e,3)){
     wire.hit.add(e);r.link(a,b,'#80ecff');
     r.damage(e,a.dmg*.85,false,a);
     if(!a.echo&&!(k.zap>t)){r.sound('livewire');k.zap=t+.16}
    }
   }
  }
  if(k.wicks){
   k.wicks=k.wicks.filter(s=>s.end>t);
   for(const s of k.wicks){
    for(const e of r.foes)if(!s.hit.has(e)&&nearLine(s.u,s.v,e,6)){
     s.hit.add(e);e.fire=2.1;e.fireD=Math.max(e.fireD||0,s.d*.22,4);
     r.damage(e,s.d,false,s.u);r.sparks(e,'#ff9e34',6)
    }
   }
  }
 }
 return {accent,dash,configure,travel,hit,anchor,tick}
})();
