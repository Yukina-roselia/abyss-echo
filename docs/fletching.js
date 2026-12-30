'use strict';
// Charged arrow paths are authoritative. A three-arrow fan, an elastic
// ricochet or a piercing star all spend one trigger and leave one flight.
// The projectile itself may despawn before we inspect its first contact.
const Fletching=(()=>{
 const ids=[16,46,51,84,92,100,104,110,119];
 const match=w=>!!w?.charge&&ids.includes(w.id);
 const page=[
  ['双弦交错','拉满后，第二箭改从侧翼射来，与主箭交叉。左右两翼轮流开弓。','满弦交叉射',3],
  ['回膛快装','六连射每响一枪，就为下一次拉弓预存一成蓄力。','借六枪蓄力',2.5],
  ['踏风借步','突进越远，首箭起弦越快。第一发满弦箭把小怪推向墙壁，撞墙则定身。','突进中拉弓',2.5],
  ['飞剑离身','满弦命中后，四剑离身围攻目标一秒。期间身旁失去保护，切武器可收剑。','满弦派剑离身',4],
  ['引冬迁阵','满弦命中后将原冰阵移到目标脚下，跟随一秒。可重新选敌。','满弦移动冰阵',4],
  ['凝霜借矢','拉弓暂时冻住前方最多三颗敌弹。及时拉满松手，借冰弹扇射反击。','满弦放冰弹',3.3],
  ['三角绊索','满弦命中处与两座炮台拉起绊索。小怪碰线短暂定身，仍可攻击。','满弦布绊索',6],
  ['逐箭磁流','满弦箭带着磁场飞行。沿途最多三颗敌弹会转向追敌。','满弦穿弹幕',3],
  ['叶雨追标','第一箭预搭半弦。拉满射中敌人，余下的箭雨会跟随目标移动。','满弦引箭雨',1.72],
  ['双翎合围','施放和闪避时留下风标。拉满后，风灵从风标和身边交叉射出穿透箭。','闪避再满弦',6],
  ['引魂倒钩','第一发满弦箭命中后，在远处留一道倒钩，把附近小怪拉向落点。','满弦远程聚怪',3.2],
  ['断念回羽','满弦命中咒印，提前收割残血小怪。魂羽从咒印飞回，沿途削弹。','满弦射咒印',2.5],
  ['借盾作矢','格挡后拉满松手，把反震蓄能换成扇形穿透箭，最多四支。','先挡弹再满弦',3],
  ['狮心脱阵','冲锋后拉满一箭。射出时向后移动可快速滑退，撞开近身小怪。','满弦射后退步',3],
  ['连星点名','拉弓扫过至多三敌。满弦射出时按点名顺序连线，叠星印并截弹。','拉弓扫过敌群',3.6],
  ['彗星贯弦','先拉满再开技能。松手将尚在身边的星体齐射出去，放得越早星体越多。','趁星未散松弦',1.71]
 ].map(([name,desc,cue,span])=>({name,desc,cue,span}));
 const recipe=(id,w)=>match(w)&&page[id]||null;
 const alive=e=>e?.hp>0&&!e.shielded;
 const spot=({x,y})=>({x,y});
 const inside=(q,pad)=>q.x>L+pad&&q.x<R-pad&&q.y>T+pad&&q.y<B-pad;
 const enemy=b=>b.life>0&&!b.friend;
 const ahead=(r,o,a,len,pad=4)=>{
  for(let n=len;n>0;n-=10){
   const q=archivePoint(o,a,n);
   if(inside(q,pad)&&r.sight(o,q,pad,true))return q
  }
  return spot(o)
 };
 function pick(r,a){
  const p=r.p;
  let lock,d=Infinity;
  for(const e of r.foes){
   const dot=angle(p,e)-a,n=dist(p,e);
   if(n>=d||Math.cos(dot)<0||Math.abs(Math.sin(dot)*n)>e.r+6||!r.sight(p,e,4))continue;
   lock=e;d=n
  }
  return lock
 }
 function aim(r,a){
  return spot(pick(r,a)||archivePoint(r.p,a,346))
 }
 function fx(r,s,type,o,life=.27,a=0,n=0){
  r.effects.push({kind:'fletching',id:s.id,type,x:o.x,y:o.y,life,max:life,a,n,color:HEROES[r.hero].color})
 }
 function thread(r,s,type,u,v,life){
  fx(r,s,type,u,life,angle(u,v),dist(u,v))
 }
 function cast(r,s){
  s.origin=spot(r.p);s.arrows=[];s.paid=0;s.caught=[];
  if(s.id===9)fx(r,s,'perch',r.p,.65,r.p.a);
  if(s.id===3)r.buffs.swordFocus=null;
  if(s.id===8||s.id===1||s.id===2)load(r,s)
 }
 // Missing a target means no revolver shot and no donated charge.
 function duel(r,s){
  if(s.id!==1)return null;
  const e=r.nearest(r.p,1300,null,true);
  if(e)s.rounds=(s.rounds||0)+1;
  return e
 }
 // Automatic and physical triggers share the original charge state. Only
 // unused charges transfer. Final power still sets the mana cost.
 function load(r,s){
  const q=r.windup;
  if(!q||s.g!==r.held||q.id!==s.g.id||s.paid&&s.id!==1)return;
  if(s.drawing!==q){s.drawing=q;s.drew=0}
  const n=s.id===2?s.runUp||0:s.id===8?.5:(s.rounds||0)*.1;
  if(n<=(s.drew||0))return;
  q.time+=(n-(s.drew||0))*s.w.charge;
  q.progress=Math.min(1,q.time/s.w.charge);s.drew=n;
  if(s.id!==2||r.step%4===0)fx(r,s,'nock',r.p,.18,r.p.a,n)
 }
 function rain(r,s){return s?.id===8&&alive(s.mark)?s.mark:null}
 function attack(r,s,shot){
  if(shot.emergency)return;
  s.paid++;
  if(s.id===1)s.rounds=0;
  if(shot.power<.99)return;
  const a=shot.a,p=r.p,k=r.buffs;
  fx(r,s,'nock',p,.26,a,1);
  switch(s.id){
   case 0:
    if(shot.double){s.side=-(s.side||1);s.cross={at:aim(r,a),a,side:s.side}}
    break;
   case 1:break;
   case 5:{
    const ice=s.caught.filter(b=>enemy(b)&&b.still>0);
    ice.forEach((b,j)=>{
     b.life=0;fx(r,s,'ice',b,.23,a);
     const v=r.shard(b,a+(j-(ice.length-1)/2)*.22,17*r.bonus,'#b8f6ff',false,1.35);
     v.s=605;v.bounce=0;v.pierce=1
    });
    if(ice.length)r.sound('icebow');break
   }
   case 9:
    s.wings={to:pick(r,a)||archivePoint(p,a,346),a,from:spot(p),anchor:s.origin,end:r.time+.45,used:new Set()};
    break;
   case 12:{
    const n=Math.min(k.banked,4-(s.spent||0));
    if(n<=0||k.wall<=0)break;
    s.spent=(s.spent||0)+n;k.banked-=n;
    for(let i=0;i<n;i++){
     const dir=a+(i-(n-1)*.5)*.14;
     const b=r.shard(p,dir,12*r.bonus,'#ffdb62',false,1.6);
     b.pierce=3;b.bounce=0;b.s=815;
     thread(r,s,'gold',p,archivePoint(p,dir,106),.24)
    }
    r.sound('riposte');break
   }
   case 13:
    if(!s.retreat)s.retreat={a:a+Math.PI,until:r.time+.72,seen:new Set(),left:97};
    break;
   case 14:{
    const links=s.chosen||[],last=pick(r,a);
    if(last&&!links.includes(last)&&links.length<3)links.push(last);
    let from=p;
    for(const to of links)if(alive(to)&&r.sight(from,to,3)){
     thread(r,s,'star',from,to,.35);
     s.left=repel(r,s,from,to,s.left??3);
     r.starMark(to,{w:s.g.id});from=to
    }
    if(from!==p)r.sound('starping');break
   }
   case 15:{
    const to=aim(r,a),stars=k.stars?.splice(0)||[];
    for(const q of stars){
     const orbit=archivePoint(p,r.time*4.2+q.n*TAU/7,62);
     const start=inside(orbit,7)&&r.sight(p,orbit,7)&&r.sight(orbit,to,7)?orbit:p;
     const b=r.bullet(start,angle(start,to),728,37*r.bonus,7,'#c7acff',-7,true,1.9);
     b.fragment=true;b.pierce=b.bounce=0;
     thread(r,s,'star',start,archivePoint(start,b.a,97),.29)
    }
    if(stars.length)r.sound('comet');break
   }
   default:{
    // Only this physical release. Replay, copied, offhand and old arrows are
    // deliberately ignored, as are perks' unrelated splitting projectiles.
    if((s.id===2||s.id===10)&&s.sent)break;
    s.sent=true;
    const tips=r.bullets.filter(b=>b.friend&&!b.echo&&b.w===shot.id&&!b.airtime&&b.life>0);
    if(tips.length)s.arrows.push(tips)
   }
  }
 }
 // Redeploy the next two spirit shots from opposite flanks without
 // bypassing either spirit's cooldown or shooting through a wall.
 function bot(r,s,b){
  const q=s.wings;
  if(!q||!b.spirit||q.end<r.time||q.used.has(b)||q.to.shielded||q.to.hp<=0)return false;
  q.used.add(b);
  const side=b.phase?1:-1;
  const from=ahead(r,side>0?q.anchor:q.from,q.a+side*Math.PI*.5,54);
  if(!r.sight(from,q.to,4))return false;
  const v=r.bullet(from,angle(from,q.to),870,18*r.allyPower,4,'#a6ff90',-3,true,1.38);
  v.pierce=3;v.bounce=0;v.fragment=true;
  fx(r,s,'wing',from,.27,v.a);
  if(q.used.size===1)r.sound('bow');
  return true
 }
 // Return only actual enemy projectiles. Laser volumes are never examined.
 function repel(r,s,u,v,left){
  for(const b of r.bullets){
   if(!left)break;
   if(!enemy(b)||benchDist(b,u,v)>b.r+13||!r.sight(u,b))continue;
   b.life=0;left--;fx(r,s,'chip',b,.17,b.a);
   if(s.id!==7)continue;
   const e=r.nearest(b,800,null,true),q=r.shard(b,e?angle(b,e):b.a+Math.PI,18*r.bonus,HEROES[r.hero].color,false,1.34);
   q.bounce=q.pierce=0;q.seek=true
  }
  return left
 }
 function hit(r,s,e,b){
  const q=spot(e),k=r.buffs;
  switch(s.id){
   case 2:{
    if(!alive(e)||e.boss||e.elite||e.dummy)break;
    for(let j=0;j<18;j++){
     const v=archivePoint(e,b.a,4);
     if(!inside(v,e.r)||r.collision(v.x,v.y,e.r)){
      e.pinned=Math.max(e.pinned||0,r.time+.64);fx(r,s,'chip',e,.25,b.a);break
     }
     r.move(e,v.x-e.x,v.y-e.y)
    }
    thread(r,s,'cut',q,e,.22);r.sound('windward');break
   }
   case 3:
    if(alive(e)&&s.g===r.held){
     s.focus=e;k.swordFocus={...q,until:Math.min(s.end,r.time+1)};
     thread(r,s,'cut',r.p,q,.23);r.sound('windward')
    }break;
   case 11:{
    if(!(e.marked>0))return;
    if(alive(e)&&!e.boss&&!e.elite&&!e.dummy&&e.hp<=e.max*.42)r.damage(e,e.hp,false,q);
    r.after(.2,()=>{
     if(!r.sight(q,r.p,4))return;
     thread(r,s,'return',q,r.p,.26);repel(r,s,q,r.p,2);r.sound('retrace')
    });break
   }
   case 4:
    if(k.winter){
     thread(r,s,'frost',k.winter,q,.36);Object.assign(k.winter,q);
     s.follow=e;s.until=r.time+1;r.sound('frost')
    }break;
   case 6:
    if(k.fireline){
     const ends=[k.fireline.a,k.fireline.b].filter(v=>v.life>0&&r.sight(v,q,2));
     if(ends.length){s.wires={ends,q,seen:s.bound??=new Set(),end:r.time+1.46};r.sound('trace')}
    }break;
   case 8:
    if(alive(e)){s.mark=e;r.sound('trace')}
    break;
   case 10:
    if(!s.hook){s.hook=q;s.until=r.time+.65;fx(r,s,'perch',q,.65,r.p.a);r.sound('retrace')}
    break;
  }
 }
 function tick(r,s,dt){
  const k=r.buffs,p=r.p;
  if(s.arrows.length)s.arrows=s.arrows.filter(tips=>{
   if(s.id===7){
    const b=tips[0],u=tips.prev||b.origin;
    s.left=repel(r,s,u,b,s.left??3);
    if(s.left&&r.step%3===0)fx(r,s,'magnet',b,.1,b.a);
    tips.prev=spot(b);
    return b.life>0&&s.left>0
   }
   for(const b of tips)if(b.ignore.length){hit(r,s,b.ignore[0],b);return false}
   return tips.some(b=>b.life>0)
  });
  if(s.id===0&&s.cross){
   const {at,a,side}=s.cross;s.cross=null;
   const q=ahead(r,p,a+side*Math.PI*.5,92,13);
   if(dist(p,q)<15||!r.sight(q,at,5))return;
   for(const b of r.bullets)if(b.w===s.g.id&&b.echo===true&&!b.airtime){
    const yaw=Math.atan2(Math.sin(b.a-a),Math.cos(b.a-a));
    b.x+=q.x-p.x;b.y+=q.y-p.y;b.origin=spot(q);
    b.a=angle(q,at)+(Math.abs(yaw)>.09?yaw:0)
   }
   fx(r,s,'wing',q,.33,angle(q,at))
  }
  if(s.id===2&&r.time-s.start<.22)s.runUp=Math.min(.7,dist(s.origin,p)/204);
  if(s.id===1||s.id===2||s.id===8)load(r,s);
  if(s.id===3&&k.swordFocus){
   if(s.g!==r.held||!alive(s.focus)||k.swordFocus.until<=r.time||!r.sight(k.swordFocus,s.focus))k.swordFocus=null;
   else Object.assign(k.swordFocus,spot(s.focus))
  }
  if(s.id===4&&k.winter&&s.until>r.time&&alive(s.follow)&&r.sight(k.winter,s.follow))Object.assign(k.winter,spot(s.follow));
  if(s.id===5){
   if(r.windup&&r.held===s.g&&r.windup.progress>.23){
    for(const b of r.bullets){
     if(s.caught.length>=3)break;
     if(!enemy(b)||s.caught.includes(b)||dist(b,p)>157||Math.cos(angle(p,b)-p.a)<.68||!r.sight(p,b))continue;
     b.still=1.18;s.caught.push(b);r.sound('trace')
    }
   }
   if(r.step%5===0)for(const b of s.caught)if(enemy(b)&&b.still>0)fx(r,s,'ice',b,.13,b.a)
  }
  if(s.wires&&s.wires.end>r.time){
   const {ends,q,seen}=s.wires;
   for(const v of ends)if(v.life>0&&r.sight(v,q,2)){
    if(r.step%5===0)thread(r,s,'wire',v,q,.13);
    for(const e of r.foes)if(!e.elite&&!e.boss&&!seen.has(e)&&benchDist(e,v,q)<e.r+6&&r.sight(v,e)){
     seen.add(e);e.pinned=Math.max(e.pinned||0,r.time+.56);fx(r,s,'chip',e)
    }
   }
  }
  if(rain(r,s)){
   for(const h of r.hazards)if(h.kind==='rain'&&h.life>0)Object.assign(h,spot(s.mark));
   if(r.step%5===0)fx(r,s,'leaves',s.mark,.15,0,s.mark.r)
  }
  if(s.id===9){
   if(p.dash>0&&!s.dashing&&r.held===s.g)s.origin=spot(p);
   s.dashing=p.dash>0;
   if(r.step%9===0&&dist(p,s.origin)>47)fx(r,s,'perch',s.origin,.22,p.a)
  }
  if(s.hook&&s.until>r.time){
   for(const e of r.foes){
    if(e.dummy||e.boss||e.elite||dist(s.hook,e)>169||dist(s.hook,e)<29||!r.sight(e,s.hook))continue;
    const a=angle(e,s.hook);
    if(r.step%5===0)thread(r,s,'hook',e,s.hook,.14);
    r.move(e,Math.cos(a)*dt*233,Math.sin(a)*dt*233)
   }
  }
  if(s.id===12&&k.banked>0&&r.step%6===0&&s.g===r.held){
   const n=Math.min(k.banked,4-(s.spent||0));
   if(n>0)fx(r,s,'rack',p,.17,p.a,n)
  }
  if(s.retreat&&s.retreat.left>0&&s.retreat.until>r.time){
   const h=s.retreat,prev=h.prev||r.history.at(-2)||p,u=Math.cos(h.a),v=Math.sin(h.a);
   h.prev=spot(p);
   // The user has to hold away from the shot. An automatic release can't
   // force movement. Stop as soon as the player lets go or the lane ends.
   if(s.g!==r.held||p.dash>0||(p.x-prev.x)*u+(p.y-prev.y)*v<32*dt)return;
   for(let n=Math.min(dt*435,h.left);n>0;n-=3){
    const d=Math.min(n,3),q=archivePoint(p,h.a,d);
    if(!inside(q,p.r)||r.collision(q.x,q.y,p.r)||r.traps?.some(t=>Terrain.inside(t,q)))break;
    r.move(p,d*u,d*v);h.left-=d;
   }
   if(!dist(h.prev,p))return;
   h.prev=spot(p);
   if(r.step%3===0)fx(r,s,'crag',p,.17,h.a);
   for(const e of r.foes)if(!e.boss&&!e.elite&&!e.dummy&&!h.seen.has(e)&&dist(e,p)<e.r+55&&r.sight(p,e)){
    const a=angle(p,e);e.kx+=Math.cos(a)*265;e.ky+=Math.sin(a)*265;h.seen.add(e)
   }
  }
  if(s.id===14){
   if(!r.windup||s.g!==r.held){s.chosen=[];return}
   const list=s.chosen??=[],lock=pick(r,p.a);
   for(let j=list.length-1;j>=0;j--)if(!alive(list[j]))list.splice(j,1);
   if(lock&&!list.includes(lock)&&list.length<3){
    list.push(lock);r.sound('trace')
   }
   if(r.step%6===0)list.forEach((v,j)=>{if(alive(v))fx(r,s,'pin',v,.17,0,j+1)})
  }
 }
 return {match,recipe,cast,attack,tick,rain,bot,duel}
})();
