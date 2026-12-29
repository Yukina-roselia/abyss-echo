'use strict';
// Each device owns a fixed floor footprint from the first warning frame
// through recovery. Damage is independent of paint speed and animation quality.
const Terrain=(()=>{
 const color=['#ffc374','#9af591','#ff8a41','#ffc046','#80e8ff','#f997ff'];
 const radius=[39,62,57,53,50,17],lead=[.78,1.12,1.15,1.05,1.02,1.24],stay=[.36,1.12,1.48,.42,.45,.31];
 const ready=[.75,2.4,1.85,2.3,3.55,3.2],rest=[1.66,3.2,2.5,2.6,3.4,3.45];
 function layout(run){
  const room=run.room;
  if(room.clear||!['fight','elite'].includes(room.kind)||room.floor===0&&room.depth===0||run.duel)return [];
  // A walking arrival may differ by a few pixels from a reload. The
  // whole width of the door, plus its landing strip, stays trap-free.
  const safe=run.entry>=0?null:run.p;
  const kind=terrain(room),rng=seeded((room.seed^0xac7b92)>>>0),out=[];
  const count=[3,2,3,3,2,2][kind],r=radius[kind],order=[-1,1,0];
  if(rng()>.5)order.reverse();
  for(let j=0;j<count;j++){
   let best=null,score=Infinity;
   for(let i=0;i<160;i++){
    const p={x:Math.round(CX-396+rng()*792),y:Math.round(CY-200+rng()*400)};
    if(run.collision(p.x,p.y,r+3)||safe&&dist(p,safe)<r+106||DOORS.some(([x,y])=>Math.hypot(x-p.x,y-p.y)<r+175))continue;
    const gap=Math.min(430,...out.map(o=>dist(o,p)));
    if(gap<r*2+92)continue;
    const diff=Math.abs(p.x-CX-245*order[j])+Math.abs(p.y-CY-(j===1?-1:1)*(rng()<.5?98:35))*.86;
    if(diff<score){score=diff;best=p}
   }
   // In a heavily obstructed layout, find the last legal patch without
   // relaxing clearance around the entrance or narrowing a dodge lane.
   if(!best)for(let y=CY-200;y<=CY+200;y+=12)for(let x=CX-396;x<=CX+396;x+=12){
    const p={x,y};
    if(run.collision(x,y,r+3)||safe&&dist(p,safe)<r+106||DOORS.some(([a,b])=>Math.hypot(a-x,b-y)<r+175))continue;
    if(out.some(o=>dist(o,p)<r*2+92))continue;
    const diff=Math.abs(x-CX-245*order[j])+Math.abs(y-CY)*.81;
    if(diff<score){best=p;score=diff}
   }
   if(!best)continue;
   const stagger=[.16,2.8,2.1,1.47,.34,.49][kind];
   out.push({...best,r,kind,phase:0,time:ready[kind]+out.length*stagger,duration:0,cycle:0,slot:out.length,slant:room.seed%2?1:-1})
  }
  return out
 }
 function inside(h,o){
  const dx=o.x-h.x,dy=o.y-h.y,pad=Math.min(10,(o.r||0)*.53);
  if(h.kind===5)return Math.abs(dx-h.slant*dy*.39)<h.r+pad;
  if(h.kind===3)return Math.abs(dx)<h.r+pad&&Math.abs(dy)<h.r*.84+pad;
  return Math.hypot(dx,dy)<h.r+pad
 }
 function snap(h,p){
  if(h.kind===4){
   h.x=clamp(p.x+(h.slot?102*h.slant:0),L+39,R-39);
   h.y=clamp(p.y+(h.slot?61*(h.cycle%2?1:-1):0),T+34,B-34)
  }else if(h.kind===5){
   h.slant=(h.cycle%2?1:-1);
   h.x=p.x-h.slant*(p.y-CY)*.39+(h.slot?(p.x<CX?145:-145):0);h.y=CY
  }
 }
 function tick(run,dt){
  if(!run.traps?.length||run.room.clear||run.busy)return;
  const p=run.p,foes=run.enemies;
  if(p.mire>0)p.mire=Math.max(0,p.mire-dt);
  for(const h of run.traps){
   const k=h.kind;
   h.time-=dt;
   if(h.time<=0){
    if(h.phase===0){
     if(!foes.some(e=>e.hp>0))continue;
     if(k===0&&!inside(h,p)&&!foes.some(e=>inside(h,e)))continue;
     snap(h,p);
     h.phase=1;h.duration=h.time=lead[k];h.hit=new Set();
     if(k>=4&&!h.slot||dist(h,p)<170)run.sound('trapWarn')
    }else if(h.phase===1){
     h.phase=2;h.duration=h.time=stay[k];run.sound('trap'+k);
     if(k!==5){run.sparks(h,color[k],k===3?14:8,108);run.ring(h,color[k],h.r,.28)}
     if(k===3&&dist(p,h)<265)run.shake=Math.max(1.9,run.shake)
    }else{
     h.phase=0;h.duration=h.time=rest[k]+(h.cycle%3===1?.42:0);h.cycle++;h.hit=null;continue
    }
   }
   if(h.phase!==2)continue;
   if(!h.hit.has(p)&&inside(h,p)){
    h.hit.add(p);
    if(p.iframe<=0){
     if(k===1)p.mire=.76;
     run.hurt(h);
     if(run.busy)return
    }
   }
   for(const e of foes)if(e.hp>0&&!e.boss&&!e.shielded&&!e.guard&&!h.hit.has(e)&&inside(h,e)){
    h.hit.add(e);
    if(k===1||k===4)e.slow=Math.max(e.slow,1.3);
    run.damage(e,Math.min(46+32*run.floor,e.max*(e.elite?.08:.47)),false,h,true)
   }
  }
 }
 return {color,layout,tick,inside}
})();
