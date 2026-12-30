'use strict';
// The first three caster kits reuse only the projectiles that already belong
// to the paid volley, storm, magnet and orbit. Replays run their usual course.
const Keepsakes=(()=>{
 const book={
  4:[4,'踏雪铺径','冰阵持续时，双锥沿瞄准方向铺出冰路。减速小怪并短暂停住穿过的敌弹。','横扫铺冰路',4],
  5:[4,'霜雁归阵','风暴中前两次开火，各将两侧散开的冰晶折向准星。可转身改瞄。','转身收拢冰晶',1.72],
  6:[15,'交错铆击','留在两座炮台之间开火，主铆钉从两端交替射向准星。离开金线恢复直射。','贴近金线开火',6],
  7:[15,'磁钉引航','把铆钉打进目标，屏障反弹的子弹会追击它。换目标射击即可改锁。','先用铆钉点名',3],
  14:[31,'萤灯点星','开火让三只萤火虫分头追逐星链上的敌人，优先找只差一枚星印的目标。','开火分头追星',2.24],
  15:[31,'绕星双翼','趁星体还在身边时开火，两只侧翼萤火虫先绕向星体，再从两侧扑向瞄准的敌人。','趁星环在开火',1.72]
 };
 const ids=[4,15,31],match=w=>!!w&&ids.includes(w.id);
 function recipe(id,w){
  const row=book[id];
  if(!w||!row||row[0]!==w.id)return null;
  const [,name,desc,cue,span]=row;
  return {name,desc,cue,span}
 }
 const valid=e=>e?.hp>0&&!e.shielded;
 const pos=({x,y})=>({x,y});
 function fx(r,s,o,a,len,life,form='line'){
  const q={kind:'keepsake',id:s.id,form,...pos(o),a,len,max:life,life};
  r.effects.push(q);return q
 }
 function cast(r,s){
  s.turn=0;s.paths=[];
  if(s.id===4)s.chilled=new Set();
  if(s.id===5)s.used=new Set();
  if(s.id===7){s.nails=[];s.inside=[]}
 }
 function aim(r,a){
  let d=820,lock;
  for(const e of r.foes){
   const gap=dist(e,r.p),angleOff=angle(r.p,e)-a;
   if(gap<d&&Math.cos(angleOff)>0&&Math.abs(Math.sin(angleOff)*gap)<e.r+7&&r.sight(r.p,e,3)){
    d=gap;lock=e
   }
  }
  return lock
 }
 // Paths only steer. Every projectile still goes through the normal wall,
 // perk, parry, target immunity and contact tests at its unmodified speed.
 function steer(r,s,b,e,span,star){
  if(!b||!e&&!star||s.end-r.time<.05)return;
  const save=b.seek;b.seek=false;
  s.paths.push({b,e,star,save,at:r.time,stop:Math.min(s.end,r.time+span),turn:r.time+.18})
 }
 function guide(r,s,dt){
  s.paths=s.paths.filter(q=>{
   const {b,e,star}=q;
   if(b.life<=0)return false;
   if(star&&r.time+dt<=q.stop){
    if(star.life>0&&q.turn>r.time&&dist(r.p,star)>24&&dist(b,star)>10&&r.sight(b,star,b.r)){
     b.a=angle(b,star);return true
    }
    if(r.time===q.at&&dist(r.p,star)<=24)return true;
    fx(r,s,b,b.a,12,.19,'wing');q.star=null
   }
   if(r.time+dt>q.stop||!valid(e)||b.ignore.includes(e)||b.straight||!r.sight(b,e,b.r)){
    b.seek=q.save;return false
   }
   const t=angle(b,e)-b.a,step=dt*14;
   b.a=star||dist(e,b)<45?angle(b,e):b.a+clamp(Math.atan2(Math.sin(t),Math.cos(t)),-step,step);
   return true
  })
 }
 function frost(r,s,a){
  if(!r.buffs.winter)return;
  const u=pos(r.p),{stop,ux,uy}=Conductors.beam(r,u,a),life=Math.min(.83,s.end-r.time);
  if(stop<18||life<.06)return;
  const limit=Math.min(313,stop-2);
  const track={...u,start:r.time,until:r.time+life,limit,ux,uy,f:fx(r,s,u,a,0,life)};
  s.paths.push(track)
 }
 function tracks(r,s){
  s.paths=s.paths.filter(q=>{
   if(q.until<=r.time)return false;
   q.f.life=q.until-r.time;
   if(!r.effects.includes(q.f))r.effects.push(q.f);
   const length=q.f.len=Math.min(q.limit,19+(r.time-q.start)*r.projectileSpeed(4));
   function on(z){
    const x=z.x-q.x,y=z.y-q.y,t=x*q.ux+y*q.uy;
    return t>=0&&t<=length&&Math.abs(x*q.uy-y*q.ux)<16+z.r&&r.sight(q,z,1)
   }
   for(const e of r.foes)if(!e.boss&&!e.elite&&on(e))e.slow=Math.max(.34,e.slow||0);
   for(const b of r.bullets)if(!b.friend&&b.life>0&&!s.chilled.has(b)&&on(b)){
    s.chilled.add(b);b.still=Math.max(b.still||0,.18);
    fx(r,s,b,b.a,b.r+3,.2,'ice')
   }
   return true
  })
 }
 function recall(r,s,a){
  if(s.turn>=2)return;
  s.turn++;
  // The first shot can occur one frame before the storm's first ring.
  r.after(.117,()=>{
   if(!s.active||r.buffs.synergy!==s||r.time>=s.end||r.room.clear)return;
   const target=aim(r,a)||archivePoint(r.p,a,390);
   const shards=r.bullets.filter(b=>b.life>0&&b.w===4&&b.friend&&b.fragment&&b.hunt&&b.seek&&!b.echo&&!s.used.has(b)&&r.sight(b,target,b.r));
   for(const side of [-1,1]){
    let q,wide=0;
    for(const b of shards){
     const n=side*Math.sin(angle(r.p,b)-a)*dist(r.p,b);
     if(n>wide){wide=n;q=b}
    }
    if(!q)continue;
    s.used.add(q);q.a=angle(q,target);
    steer(r,s,q,valid(target)?target:null,.47);
    fx(r,s,q,q.a,Math.min(77,dist(q,target)),.27)
   }
  })
 }
 function battery(r,s,b,a){
  const line=r.buffs.fireline;if(!line||!b)return;
  const {a:left,b:right}=line,p=r.p;
  if(benchDist(p,left,right)>47)return;
  const turret=s.turn%2?right:left;
  if(turret.life<=0||!r.sight(p,turret,b.r))return;
  const e=aim(r,a),point=e||archivePoint(p,a,484);
  if(e&&!r.sight(turret,e,b.r))return;
  s.turn++;
  Object.assign(b,pos(turret));b.a=angle(b,point);
  fx(r,s,p,angle(p,turret),dist(p,turret),.16);
  fx(r,s,turret,b.a,24,.18,'port')
 }
 function magnet(r,s){
  s.nails=s.nails.filter(b=>{
   const e=b.ignore.find(valid);
   if(e){
    s.lock=e;
    if(s.mark)s.mark.life=0;
    s.mark=fx(r,s,e,0,e.r+6,Math.max(.05,s.end-r.time),'lock')
   }
   return !e&&b.life>0
  });
  const e=s.lock;
  if(valid(e)){
   if(s.mark){
    Object.assign(s.mark,pos(e));s.mark.life=Math.max(.01,s.end-r.time);
    if(!r.effects.includes(s.mark))r.effects.push(s.mark)
   }
   // The native magnet ran after our previous tick. Never grant an extra
   // conversion, extend its range or take a projectile away from an enemy.
   for(const q of s.inside)if(q.life>0&&q.friend&&q.w===-3&&q.seek&&q.fragment&&dist(q,e)<737&&r.sight(q,e,q.r)){
    q.a=angle(q,e);steer(r,s,q,e,.81);
    fx(r,s,q,q.a,Math.min(78,dist(q,e)),.19,'coil')
   }
  }else if(s.mark)s.mark.life=0;
  s.inside=r.bullets.filter(q=>q.life>0&&!q.friend&&dist(r.p,q)<87)
 }
 function swarm(r,s,bugs,a){
  const near=r.foes.sort((u,v)=>dist(u,r.p)-dist(v,r.p)).slice(0,5)
   .filter(e=>dist(r.p,e)<785&&r.sight(r.p,e,4));
  const rank=e=>(e.seals===3&&!(e.rekindle>r.time)?4:0)+Math.cos(angle(r.p,e)-a);
  near.sort((u,v)=>rank(v)-rank(u));
  for(const i of [1,0,2]){
   if(!near.length)break;
   const b=bugs[i],e=near.shift();
   steer(r,s,b,e,1.4);
   fx(r,s,e,angle(r.p,e),e.r+6,.29,'seed')
  }
 }
 function orbit(r,s,bugs,a){
  const stars=r.buffs.stars?.filter(q=>q.life>0);
  if(!stars?.length)return;
  // The storm is initialised at the hero's feet. Assign the wings from
  // the first orbit sample if the spell and shot share the same frame.
  const e=aim(r,a);
  for(const b of [bugs[0],bugs[2]]){
   if(!stars.length)break;
   const rank=q=>b.turn*Math.sin((dist(r.p,q)<24?r.time*4.2+q.n*TAU/7:angle(r.p,q))-a);
   stars.sort((u,v)=>rank(v)-rank(u));
   const star=stars.shift();
   if(rank(star)<.19)continue;
   b.a=a+b.turn*1.25;
   steer(r,s,b,e,.78,star);
   fx(r,s,b,b.a,46,.19,'wake')
  }
 }
 function attack(r,s,shot){
  if(s.end-r.time<.05)return;
  if(s.id===4)return frost(r,s,shot.a);
  if(s.id===5)return recall(r,s,shot.a);
  if(s.w.id===15){
   // The two optional side barrels have pellet +/-1.
   const b=r.bullets.findLast(q=>q.w===15&&q.pellet===0&&!q.echo&&!q.airtime&&q.life>0);
   if(!b)return;
   if(s.id===6)battery(r,s,b,shot.a);else s.nails.push(b);
   return
  }
  const bugs=r.bullets.filter(b=>b.w===31&&b.life>0&&!b.echo&&!b.airtime).slice(-3);
  if(bugs.length===3)(s.id===14?swarm:orbit)(r,s,bugs,shot.a)
 }
 function tick(r,s,dt){
  if(s.id===4)return tracks(r,s);
  if(s.id===7)magnet(r,s);
  if(s.paths.length)guide(r,s,dt)
 }
 return {ids,match,recipe,cast,attack,tick}
})();
