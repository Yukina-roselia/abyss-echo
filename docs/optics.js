'use strict';
// Optical relays use the paid main-hand shot as a pointer. A trace is a
// segment clipped by solid terrain. It can cross a pit, never a pillar.
// No replay, reflected shot, duplicate barrel or turret can open a new relay.
const Optics=(()=>{
 const ids=[13,20,26,34,49,94,107,109,113,115,117,120];
 const match=w=>!!w&&ids.includes(w.id)&&!(w.id===49&&w.alt);
 const book=[
  null,
  ['逐光点名','开技能瞄准一列敌人，六发决斗弹沿光路贯穿。开火能改瞄。','瞄准敌群开火',.57],
  ['回身照影','突进原地留下镜影。开火时它向光点射出镜光，沿途反弹至多两枚敌弹。','侧移再引镜光',2.5],
  ['双锋流光','开火让两把对向飞剑伸出光刃，转身扫住中距离的小怪。','连射延长光刃',4],
  ['凝霜分光','让光路穿过冰阵，折射到阵外冻住侧敌。没有侧敌时，凝住附近的敌弹。','朝冰阵开火',4],
  ['碎镜穿针','照中目标，让两翼飞散的冰晶转成穿透光针，从两边夹击。','照中敌人折返',1.95],
  ['双塔合焦','照中炮台射程内的敌人，两座炮台改用贯穿光束交叉射击。停火后恢复独立索敌。','持续照射集火',6],
  ['磁轨藏锋','开火沿光路吸入至多三枚敌弹。再开火将存弹压成贯穿光矢。','收弹再射',3],
  ['飞叶巡标','扫射标记至多三名敌人。箭雨从后排起轮流追击，新目标优先。','扫射标记三敌',1.5],
  ['双翼风廊','射击时两只风灵张开光翼，将两侧小怪推向火力中线。','横移扫过两翼',6],
  ['摄魂灯索','照中远处的小怪，拖回身前交给镰刀。至多拉回两名。','先照远敌',1.35],
  ['借命穿灯','照亮咒印。处刑前击倒亮起的敌人，余咒沿光路刺向邻敌，最多两次。','照亮后抢先击杀',2.5],
  ['镜光前盾','开火在前方架一道短盾。最多弹回三枚敌弹，计入反震。','朝弹幕开火',3],
  ['回光震壁','冲锋落地，首枪把余震射向墙面。遇墙折返两次，推开小怪并打击回程敌人。','朝墙开火折返',2.1],
  ['折星接力','照中敌人，光沿星链拐弯，给至多两名邻敌叠星印。最多接力四次。','照前排传星印',4.8],
  ['彗星缝光','照中目标，让还在环绕的星体依次化为光束，从不同方向穿过它。','开火指引群星',1.75]
 ].map(a=>a&&({name:a[0],desc:a[1],cue:a[2],span:a[3]}));
 const recipe=(id,w)=>match(w)&&book[id]||null;
 const pos=o=>({x:o.x,y:o.y});
 const live=e=>e?.hp>0&&!e.shielded;
 const clear=(r,o)=>o.x>=L&&o.x<=R&&o.y>=T&&o.y<=B&&!r.collision(o.x,o.y,2,true);
 const line=(r,u,a,len=1600)=>archivePoint(u,a,clamp(Conductors.beam(r,u,a).stop-.1,0,len));
 const on=(r,u,v,e,w=5)=>benchDist(e,u,v)<=e.r+w&&r.sight(u,e);
 const across=(r,u,v,w)=>r.foes.filter(e=>on(r,u,v,e,w)).sort((a,b)=>dist(a,u)-dist(b,u));
 function emit(r,s,u,v=null,life=.21,form='ray',n=0){
  const f={kind:'optics',id:s.id,...pos(u),a:v?angle(u,v):0,len:v?dist(u,v):0,life,max:life,until:r.time+life,form,n};
  r.effects.push(f);return f
 }
 function mark(r,s,e,life=.27){
  if(!e)return;
  if(s.dot&&s.dot.life>0)s.dot.life=0;
  s.dot=emit(r,s,e,null,life,'mark',e.r||10)
 }
 // Only the first target of a converted turret or spirit projectile gets
 // its original perk rolls. No pierced target can trigger a second volley.
 function botHit(r,q,u,a,d){
  r.proc(q,{...pos(u),a,w:-3,r:4,dmg:d,friend:true})
 }
 function strike(r,s,u,v,d,limit=3,w=5){
  emit(r,s,u,v);
  const src={...pos(u),w:s.w.id,alt:s.w.alt,a:angle(u,v),r:w,dmg:d,fragment:true};
  if(r.boss?.hp>0)Sovereigns.of(r.boss).ray?.(r,u,v,src);
  for(const [i,e] of across(r,u,v,w).slice(0,limit).entries()){
   if(!i&&s.id===6)botHit(r,e,u,src.a,d);
   else r.damage(e,d,false,src)
  }
 }
 // Aim is read at release, not at the time a delayed effect is rendered.
 function pointer(r,s,aim,fired=false){
  const p=r.p,id=s.w.id;
  if(id===13){
   // A lethal hit may have removed the lock before the callback.
   const shot=fired&&r.effects.findLast(f=>f.kind==='launch'&&f.w===13&&!f.echo);
   const e=!shot&&r.nearest(p,1300,null,true);
   if(shot)aim=shot.a;else if(e)aim=angle(p,e)
  }else if(id===109&&!s.w.alt||id===94){
   const e=r.benchPoint({...pos(p),a:aim},id===94?575:1110);
   if(e)aim=angle(p,e)
  }
  const v=line(r,p,aim,id===94?575:1600),hits=across(r,p,v);
  s.a=aim;s.target=hits[0];s.far=hits.at(-1);
  s.until=r.time+clamp(s.w.delay+.12,.37,.94);
  return hits
 }
 function cast(r,s){
  s.next=s.uses=s.loaded=0;
  if(s.id===1){
   pointer(r,s,r.p.a);mark(r,s,s.far)
  }else if(s.id===2){
   s.mirror=pos(r.p);emit(r,s,r.p,null,s.span,'mirror')
  }else if(s.id===3)s.touched=new Map();
  else if(s.id===4)s.chilled=new Set();
  else if(s.id===8)s.queue=[];
  else if(s.id===10||s.id===11)s.souls=new Set()
 }
 function duel(r,s){
  if(s.id!==1)return null;
  const e=s.far;
  if(live(e)&&dist(r.p,e)<=1300&&r.sight(r.p,e)){
   emit(r,s,r.p,e,.117);return e
  }
  return null
 }
 function rain(r,s){
  if(s.id!==8)return null;
  s.queue=s.queue.filter(live);
  for(let i=0;i<s.queue.length;i++){
   const e=s.queue.shift();s.queue.push(e);
   if(!r.sight(r.p,e))continue;
   s.cursor=e;mark(r,s,e,.32);return e
  }
  return null
 }
 function bot(r,s,b){
  if(s.until<r.time||!s.until||!clear(r,b))return false;
  const e=s.target;
  if(s.id===6&&b.heavy&&live(e)&&r.sight(b,e,2)&&dist(b,e)<570){
   b.a=angle(b,e);
   strike(r,s,b,line(r,b,b.a,dist(b,e)+169),20*r.allyPower);
   if(s.next<=r.time){s.next=r.time+.49;r.sound('trace')}
   return true
  }
  if(s.id===9&&b.spirit){
   // The wings are parallel to the player's sight line. Each gust pushes
   // from its own flank towards that line, so strafing moves the corridor.
   const a=s.a,u=r.p,acrossAim=a+Math.PI/2,sign=b.phase?1:-1;
   const edge=archivePoint(u,acrossAim,sign*69);
   if(!clear(r,edge)||!r.sight(b,edge,2)||!r.sight(u,edge,2))return false;
   let end=line(r,edge,a,502),hits=across(r,edge,end,26);
   if(!hits.length&&live(e)&&dist(edge,e)<502&&r.sight(edge,e,2)){
    end=e;hits=across(r,edge,e,12)
   }
   if(!hits.length)return false;
   b.a=a;
   emit(r,s,b,edge,.16);emit(r,s,edge,end,.23,'ray',sign);
   const x=Math.cos(acrossAim)*sign,y=Math.sin(acrossAim)*sign;
   for(const [i,q] of hits.slice(0,2).entries()){
    if(!i)botHit(r,q,edge,angle(edge,end),18*r.allyPower);
    else r.damage(q,18*r.allyPower,false,edge,false,{w:s.w.id});
    if(!live(q)||q.dummy||q.boss||q.elite)continue;
    const step=clamp(((q.x-u.x)*x+(q.y-u.y)*y)/7,0,5);
    for(let j=0;j<7;j++)r.move(q,-x*step,-y*step)
   }
   return true
  }
  return false
 }
 function comet(r,s,star){
  const e=s.target;
  if(s.id!==15||!live(e))return false;
  const u=clear(r,star)&&r.sight(r.p,star,2)?star:r.p;
  if(!r.sight(u,e,2))return false;
  // Preserve one impact and the original starburst at the focus. Only
  // the outgoing trace may pierce, with no second explosion or imprint.
  const a=angle(u,e),v=line(r,u,a,dist(u,e)+133),b={...pos(u),w:-7,a,r:7,dmg:37*r.bonus,fragment:true};
  emit(r,s,u,v);
  if(r.boss?.hp>0)Sovereigns.of(r.boss).ray?.(r,u,v,b);
  r.proc(e,b);r.starburst({...b,...pos(e)});
  for(const q of across(r,u,v,7).filter(z=>z!==e).slice(0,2))r.damage(q,18*r.bonus,false,u,false,{w:s.w.id})
  r.sound('comet');return true
 }
 function reflect(r,s,b){
  const e=r.nearest(b,730,null,true);
  const a=e?angle(b,e):b.a+Math.PI;
  Object.assign(b,{friend:true,fragment:true,w:-3,dmg:32*r.bonus,s:586,a,life:1.32,bounce:0,pierce:0,color:s.id===2?'#65fffb':'#ffdb64'});
  if(s.id===12)r.buffs.banked++;
  r.blocked();r.sparks(b,b.color,4);r.sound('riposte')
 }
 function release(r,s){
  if(!s.loaded)return;
  strike(r,s,r.p,line(r,r.p,s.a,744),s.loaded*27*r.bonus,3,9);
  s.loaded=0;if(s.cell)s.cell.life=0;r.sound('arcRelay')
 }
 function guard(r,s){
  const f=s.plane,mag=s.id===7;
  if(mag&&s.loaded){
   if(r.time>s.expire||s.end-r.time<.035)release(r,s);
   else if(!s.cell||s.cell.life<=0)s.cell=emit(r,s,r.p,null,.16,'cell',s.loaded);
   if(s.cell)Object.assign(s.cell,pos(r.p),{n:s.loaded})
  }
  if(!f||f.until<=r.time||s.uses>=(s.id===2?2:3)||s.end-r.time<.034)return;
  // Dust can evict old particles from the renderer. An active shield
  // keeps a visible segment and always expires on the combat clock.
  f.life=f.until-r.time;
  if(!r.effects.includes(f))r.effects.push(f);
  const v=archivePoint(f,f.a,f.len);
  for(const b of r.bullets){
   if(b.friend||b.life<=0||!on(r,f,v,b,mag?24:11))continue;
   if(mag){
    b.life=0;s.loaded++;s.expire=r.time+.94;
    emit(r,s,b,r.p,.3,'in');r.sound('mote')
   }else reflect(r,s,b);
   if(++s.uses>=(s.id===2?2:3)){f.life=.04;break}
  }
 }
 function ice(r,s){
  const z=r.buffs.winter;
  if(!z||s.uses>=5)return;
  const p=r.p,ux=Math.cos(s.a),uy=Math.sin(s.a);
  const h=clamp((z.x-p.x)*ux+(z.y-p.y)*uy,0,Conductors.beam(r,p,s.a).stop);
  const o=archivePoint(p,s.a,h);
  if(dist(o,z)>z.r)return;
  if(s.lens?.life>0)s.lens.life=0;
  s.lens=emit(r,s,o,null,.39,'prism');
  if(s.next>r.time)return;
  const near=q=>!s.chilled.has(q)&&dist(o,q)<z.r+154&&r.sight(o,q,2);
  const e=r.foes.filter(q=>!q.boss&&!r.frosted(q)&&near(q)).sort((a,b)=>dist(a,o)-dist(b,o))[0];
  const target=e||r.bullets.find(b=>!b.friend&&b.life>0&&near(b));
  if(!target)return;
  if(e)r.freeze(e);else target.still=Math.max(target.still||0,.53);
  s.chilled.add(target);s.next=r.time+.43;s.uses++;
  emit(r,s,o,target);emit(r,s,target,null,e?.37:.53,'ice');r.sound('frost')
 }
 function needles(r,s){
  const e=s.target;
  if(!live(e)||s.uses>=4||s.next>r.time||s.until<r.time)return;
  const list=r.bullets.filter(b=>b.life>0&&b.friend&&b.w===4&&b.hunt&&b.fragment&&b.seek&&!b.echo&&dist(r.p,b)>45&&r.sight(b,e,2));
  // Consume the actual storm shards, one from each flank. Their would-be
  // homing hit is now a narrow, piercing ray from the moving crystal.
  let count=0;
  for(const sign of [-1,1]){
   const b=list.find(q=>q.life>0&&Math.sin(angle(r.p,q)-s.a)*sign>0);
   if(!b||s.uses>=4)continue;
   b.life=0;
   strike(r,s,b,line(r,b,angle(b,e),dist(b,e)+129),b.dmg);
   // The other storm shards still prime frost on their normal travel
   // clock. A distant target cannot freeze on frame one.
   if(live(e)&&e.slow>0)r.freeze(e)
   count++;s.uses++;
   if(!live(e))break
  }
  if(count){s.next=r.time+.32;r.sound('shatter')}
 }
 function relay(r,s){
  let e=s.target;
  if(!live(e)||s.uses>=4||s.next>r.time)return;
  const seen=new Set([e]);
  for(let i=0;i<2;i++){
   const q=r.foes.filter(o=>!seen.has(o)&&dist(o,e)<403&&r.sight(e,o,2)).sort((a,b)=>dist(e,a)-dist(e,b))[0];
   if(!q)break;
   seen.add(q);emit(r,s,e,q,.27);r.starMark(q,{w:s.w.id});e=q
  }
  if(seen.size>1){s.uses++;s.next=r.time+.24;r.sound('starping')}
 }
 // Bounce off the exact face that clipped the ray. The first shot can
 // be queued during the lunge. Each target is pushed only once per cast,
 // even against a wall where the outgoing and return lanes coincide.
 function rebound(r,s){
  if(s.spent||s.a==null||r.p.dash>0)return;
  s.spent=true;
  const seen=new Set(),hit=new Set();
  let u=pos(r.p),a=s.a;
  for(let i=0;i<3;i++){
   const {stop,end,ux,uy}=Conductors.beam(r,u,a);
   if(stop<.001)break;
   const o=u,v=archivePoint(o,a,Math.max(0,stop-.2)),axis=a;
   r.after(.078*i,()=>{
    if(r.buffs.synergy!==s||!r.sight(o,v))return;
    emit(r,s,o,v,.23,'rebound',i);
    for(const e of across(r,o,v,9)){
     if(!seen.has(e)&&!e.elite&&!e.boss&&!e.dummy){
      const side=Math.sin(angle(o,e)-axis)>0?1:-1;
      for(let n=0;n<10;n++)r.move(e,-side*uy*5,side*ux*5)
      seen.add(e)
     }
     if(i&&!hit.has(e)){
      hit.add(e);r.damage(e,37*r.bonus,false,o,false,{w:s.w.id})
     }
    }
   });
   const face=(x,a)=>Math.abs(x-a)<.001;
   let x=face(end.x,L)||face(end.x,R),y=face(end.y,T)||face(end.y,B);
   for(const b of r.blocks){
    if(b.hp<=0||b.tile==='pit')continue;
    const dx=Math.abs(b.x-end.x)-b.w,dy=Math.abs(b.y-end.y)-b.h;
    if(dy<2.001&&face(dx,2))x=true;
    if(dx<2.001&&face(dy,2))y=true
   }
   if(!x&&!y)break;
   u=v;a=Math.atan2(y?-uy:uy,x?-ux:ux)
  }
  r.sound('aftershock')
 }
 // A hitscan can kill its target before attack() runs. Snapshot only living
 // curse bearers. proc() timestamps actual direct contacts, including the
 // fatal one. Splash, a later echo and a blocked sight line cannot brand.
 function before(r,s,shot){
  if(s.id===11&&[13,94,120].includes(shot.id)){
   s.exposed=r.foes.filter(e=>e.marked>0&&e.lastPlayer!==r.time&&r.sight(r.p,e))
  }
 }
 function attack(r,s,shot){
  if(s.id===13&&s.a!=null)return;
  const p=r.p,hits=s.exposed?s.exposed.filter(q=>q.lastPlayer===r.time).sort((u,v)=>dist(p,u)-dist(p,v)):pointer(r,s,shot.a,true),a=s.a,e=s.target;
  if(s.exposed)s.exposed=null;
  switch(s.id){
   case 1:mark(r,s,s.far);break;
   case 8:
    for(const q of hits.slice(-3))if(!s.queue.includes(q)){
     s.queue.unshift(q);s.queue.length=Math.min(s.queue.length,3);
     s.cursor=q;mark(r,s,q)
    }
    break;
   case 2:{
    if(s.uses>=2||s.next>r.time)break;
    const q=s.far||line(r,p,a,451);
    if(!r.sight(q,s.mirror,1))break;
    s.next=r.time+.24;s.plane=emit(r,s,s.mirror,q,.24);break
   }
   case 4:ice(r,s);break;
   case 6:case 15:mark(r,s,e);break;
   case 7:
    release(r,s);
    if(s.uses<3){
     if(s.plane)s.plane.life=0;
     s.plane=emit(r,s,p,line(r,p,a,295),.31,'rail')
    }
    break;
   case 10:case 11:
    for(const q of s.id===10?hits.reverse():hits){
     if(s.souls.size+s.uses>=2)break;
     if(s.souls.has(q)||(s.id===10?(q.elite||q.boss||dist(q,p)<q.r+51):!(q.marked>0)))continue;
     s.souls.add(q);emit(r,s,p,q,.29,s.id===10?'in':'ray');
     if(s.id===11)emit(r,s,q,null,Math.max(.1,s.end-r.time),'brand').actor=q
    }
    break;
   case 12:{
    if(s.uses>=3)break;
    const h=line(r,p,a,149),u=line(r,h,a-Math.PI/2,68),v=line(r,h,a+Math.PI/2,68);
    if(s.plane)s.plane.life=0;
    s.plane=emit(r,s,u,v,.47,'plate',s.uses);break
   }
   case 13:rebound(r,s);break;
   case 14:mark(r,s,e);relay(r,s);break
  }
 }
 function tick(r,s,dt){
  const p=r.p,t=r.time;
  if(s.dot&&s.dot.life>0){
   const q=s.id===8?s.cursor:s.id===1?s.far:s.target;
   if(!live(q))s.dot.life=0;
   else Object.assign(s.dot,pos(q))
  }
  switch(s.id){
   case 2:case 7:case 12:guard(r,s);break;
   case 3:
    if(!(s.until>=t)||t<s.next)break;
    s.next=t+.046;
    for(const j of [0,Math.PI]){
     const a=t*7+j,u=archivePoint(p,a,66);
     if(!clear(r,u)||!r.sight(p,u,2))continue;
     const v=line(r,u,a,159);emit(r,s,u,v,.106);
     for(const e of across(r,u,v,22)){
      if(s.touched.get(e)>t||dist(p,e)<102+e.r)continue;
      s.touched.set(e,t+.87);
      if(!e.boss&&!e.elite)e.pinned=Math.max(e.pinned||0,t+.27);
      r.damage(e,14*r.bonus,false,u,false,{w:s.w.id})
     }
    }
    break;
   case 5:needles(r,s);break;
   case 10:case 11:
    for(const e of s.souls){
     if(s.id===10){
      if(!live(e)||e.dummy||!r.sight(p,e,2)||dist(e,p)<e.r+45)continue;
      const a=angle(e,p);
      r.move(e,dt*531*Math.cos(a),dt*531*Math.sin(a));
      if(r.step%5===0)emit(r,s,e,p,.128,'in')
     }else if(e.hp<=0){
      s.souls.delete(e);
      const q=r.nearest(e,547,null,true);
      if(q&&s.uses<2&&t<s.end-1e-6){
       s.uses++;strike(r,s,e,line(r,e,angle(e,q),dist(e,q)+115),41*r.bonus);
       r.sound('rift')
      }
     }
    }
    break;
   case 13:rebound(r,s);break
  }
 }
 return {ids,match,recipe,cast,before,attack,tick,duel,rain,bot,comet}
})();
