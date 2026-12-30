'use strict';

// The ranger's fan narrows as the string comes back. The heavier bow sends
// a single arrow, followed by a line of ice wherever it actually travelled.
const Drawshot=(()=>{
 GUNS[16].color='#acff96';GUNS[25].color='#ffbd70';
 const fan=f=>.31*(1-f)**1.55;
 function speed(id,f){
  const w=GUNS[id];
  return w.speed*(id===16?.62+.58*f:id===46?.58+.54*f:.74+.36*f)
 }
 function distanceToWall(r,o,a,limit,pad=0){
  const dx=Math.cos(a),dy=Math.sin(a);
  let far=Math.min(limit,(dx>0?R-o.x:o.x-L)/Math.max(1e-8,Math.abs(dx)),(dy>0?B-o.y:o.y-T)/Math.max(1e-8,Math.abs(dy)));
  for(const b of r.blocks){
   if(b.hp<=0)continue;
   const startX=(b.x-o.x-b.w-pad)/(dx||1e-9),endX=(b.x-o.x+b.w+pad)/(dx||1e-9);
   const startY=(b.y-o.y-b.h-pad)/(dy||1e-9),endY=(b.y-o.y+b.h+pad)/(dy||1e-9);
   const near=Math.max(0,Math.min(startX,endX),Math.min(startY,endY));
   if(near<Math.min(far,Math.max(startX,endX),Math.max(startY,endY)))far=near
  }
  return Math.max(0,far)
 }
 // A grazing contact can hit either face of a pillar. Match tickBullet's
 // fixed substeps, including its rollback and axis test, at every bounce.
 function guide(r,f){
  let {x,y,a}=r.p,blocks=r.blocks;
  const pts=[{x,y}],dt=1/60,advance=speed(51,f)*dt,n=Math.ceil(advance/5),pad=4+f*4;
  let left=(f>.99?2:0)+(r.perks.bounce?2:0);
  let dx=Math.cos(a)*advance/n,dy=Math.sin(a)*advance/n;
  function hit(px,py){
   for(let i=0;i<blocks.length;i++){
    const b=blocks[i];
    if(b.hp>0&&Math.abs(b.x-px)<b.w+pad&&Math.abs(b.y-py)<b.h+pad)return i
   }
   return -1
  }
  let life=2;
  while(life>0){
   life-=dt;
   for(let i=0;i<n;i++){
    const nx=x+dx,ny=y+dy,k=hit(nx,ny),side=nx<L||nx>R;
    if(k!==-1||side||ny<T||ny>B){
     if(!left){pts.push({x:nx,y:ny});return pts}
     // Crates break before the axis test. Predict those changes locally,
     // without awarding loot, changing the room or consuming random rolls.
     if(k!==-1&&blocks[k].box){
      if(blocks===r.blocks)blocks=blocks.slice();
      const dmg=GUNS[51].dmg*r.bonus*(.26+.74*f**1.42);
      blocks[k]={...blocks[k],hp:blocks[k].hp-dmg}
     }
     pts.push({x,y});left--;
     a=side||hit(nx,y)!==-1?Math.PI-a:-a;
     dx=Math.cos(a)*advance/n;dy=Math.sin(a)*advance/n;
     continue
    }
    x=nx;y=ny;
    if(life<=0)break
   }
  }
  pts.push({x,y});
  return pts
 }
 function eclipsePoint(r,o,a,f){
  const pad=8+f*6,dx=Math.cos(a),dy=Math.sin(a);
  let len=distanceToWall(r,o,a,FORMS[49].speed*56/60,pad);
  for(const e of r.foes){
   const x=e.x-o.x,y=e.y-o.y,forward=x*dx+y*dy,side=x*dy-y*dx;
   const d2=(e.r+pad)**2-side*side;
   if(d2<0||forward+Math.sqrt(d2)<0)continue;
   len=Math.min(len,Math.max(0,forward-Math.sqrt(d2)))
  }
  return archivePoint(o,a,len)
 }
 function skyPoint(r,o,a,input){
  let len=0;
  if(input?.lockTarget)len=dist(o,input.lockTarget);
  else if(input?.ground)len=dist(o,input.ground);
  else{
   // On a stick, match the closest enemy on the current bearing, even on
   // the far side of a wall. Do not pull an unaided shot sideways.
   for(const e of r.foes){
    const d=dist(o,e),dot=Math.cos(a-angle(o,e));
    if(dot>.94&&(len===0||d<len))len=d
   }
  }
  const q=archivePoint(o,a,len||310);
  return {x:clamp(q.x,L+9,R-9),y:clamp(q.y,T+9,B-9)}
 }
 function track(r,q,input){
  if(q.id!==25)return;
  q.sites??=[];
  if(input.fire||!q.point)q.point=skyPoint(r,r.p,r.p.a,input);
  const count=q.progress>.77?2:q.progress>.36?1:0;
  if(count>q.sites.length){
   q.sites.push(q.point);r.sound('trace');r.ring(q.point,'#ffdb88',36,.21)
  }
 }
 function drop(r,o,a,d,crit,echo,f){
  const shot=echo==='replay'?o.rec?.[o.idx]?.shot:r.frame?.shot,points=shot?.sites;
  const sites=points||Array.from({length:f>.77?3:f>.36?2:1},()=>skyPoint(r,o,a));
  const radius=(62+34*f)*r.area;
  const reverse=shot&&Math.cos(a-shot.a)<0;
  sites.forEach((at,j)=>{
   const q=reverse?{x:clamp(2*o.x-at.x,L+9,R-9),y:clamp(2*o.y-at.y,T+9,B-9)}:at;
   r.mark(q,'meteor',radius,.28+j*.125,echo?'#74ffff':'#ffb369',p=>{
    r.link({x:p.x-54,y:p.y-192},p,'#ffd465','laser');
    Detonation.emit(r,p,p.r,'mortar',{a,echo});
    Synergy.burst(r,p,p.r,{w:25,a,echo});
    r.sparks(p,'#ffda79',echo?3:10,176);
    const hit={x:p.x,y:p.y,w:25,a,crit,echo,dmg:d,fragment:true,charge:f};
    if(r.boss?.hp>0)Sovereigns.of(r.boss).ray?.(r,p,p,{...hit,r:p.r});
    for(const e of r.foes)if(dist(e,p)<e.r+p.r)r.proc(e,hit);
    for(const b of r.blocks)if(b.hp>0&&b.box&&dist(b,p)<p.r+13)r.breakBox(b,d);
    r.searchWall(p);if(!echo)r.shake=Math.max(r.shake,2.8)
   })
  })
 }
 function launch(r,o,a,id,mult,crit,echo,f){
  const w=GUNS[id],full=f>=.99,color=echo?'#72fff9':w.color;
  if(!echo&&full){r.sound('release');r.sparks(o,color,6,128)}
  if(id===25){
   const d=w.dmg*mult*(.58+.42*f)*(r.perks.twin?1.27:1);
   return drop(r,o,a,d,crit,echo,f)
  }
  const d=w.dmg*mult*(id===16?.3+.7*f**1.32:.24+.76*f**1.32);
  function fire(angle,power,pad,side){
   const offset=archivePoint(o,a+Math.PI/2,side),origin=r.sight(o,offset,pad)?offset:o;
   const b=r.bullet(origin,angle,speed(id,f),d*power,pad,color,id,true,2.5);
   Object.assign(b,{echo,crit,charge:f,origin:{x:o.x,y:o.y}});
   b.pierce+=id===16?full?3:f>.5?1:0:full?18:1;
   if(id===46&&full&&power===1){b.rime=new Set();b.furrow=48;b.count=0}
  }
  if(id===16){
   for(const j of [-1,0,1])fire(a+j*fan(f),1,4,j*(3+4*f))
  }else fire(a,1,4+4*f,0);
  if(r.perks.twin)for(const s of [-1,1])fire(a+s*(id===16?fan(f)+.13:.23),.33,4,0)
 }
 function frost(r,b){
  if(++b.count>16||r.room.clear)return;
  const color=b.echo?'#83fff8':'#90ddff';
  const q=r.mark(b,'rime',53*r.area,.33,'',u=>{
   Detonation.emit(r,u,u.r,'rime',b);r.ring(u,color,u.r,.23,'rimeBreak');r.sparks(u,color,3,72);
   for(const e of r.foes){
    // An enemy can be caught in several crystals, but the same arrow can
    // deal its delayed damage to that enemy only once.
    if(b.rime.has(e)||dist(u,e)>u.r+e.r||!r.sight(u,e))continue;
    b.rime.add(e);r.damage(e,b.dmg*.34,false,b,true);
    e.slow=Math.max(e.slow,.94)
   }
  },{frost:color,a:b.a,echo:b.echo});
  return q
 }
 return {fan,speed,guide,distanceToWall,eclipsePoint,track,launch,frost}
})();
