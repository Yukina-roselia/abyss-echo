'use strict';
// Floor art, placement, warnings and damage use the same 32-unit tiles.
// Only encounters store these objects. A checkpoint rebuilds them from its room.
const Terrain=(()=>{
 const color=['#ffc374','#9af591','#ff8a41','#ffc046','#80e8ff','#f997ff'];
 const lead=[.78,1.12,1.15,1.05,1.02,1.24],stay=[.36,1.12,1.48,.42,.45,.31];
 const ready=[.75,2.4,1.85,2.3,3.55,3.2],rest=[1.66,3.2,2.5,2.6,3.4,3.45];
 const types=['spike','gas','lava','press','ice','mirror'];
 const size=32,half=16,cols=ROOM_W/size,rows=ROOM_H/size,steps=[1,cols,-1,-cols];
 const square=(x,y)=>x*x+y*y;
 // Leave a one-tile rim and a generous apron for each doorway, including
 // the portal 108 units inside it and the entire walk-in and restore strip.
 const tiles=Array.from({length:cols*rows},(_,i)=>{
  const x=L+half+i%cols*size,y=T+half+Math.floor(i/cols)*size;
  if(x<L+size||x>R-size||y<T+size||y>B-size||
   DOORS.some(([a,b])=>square(x-a,y-b)<191**2))return null;
  return {x,y,i}
 });
 const floor=tiles.filter(Boolean);
 function openGrid(run,safe){
  const open=new Uint8Array(tiles.length);
  for(const q of floor){
   if(safe&&square(q.x-safe.x,q.y-safe.y)<122**2||run.collision(q.x,q.y,half))continue;
   open[q.i]=1
  }
  return open
 }
 function nearest(open,x,y){
  let best,d=Infinity;
  for(const q of floor)if(open[q.i]){
   const diff=square(x-q.x,y-q.y);
   if(diff<d){best=q;d=diff}
  }
  return best
 }
 // Walk one tile at a time. A wall, pit or landing cuts the line short.
 function ray(open,i,step,max){
  let n=0;
  while(n<max&&open[i+step*(n+1)])n++;
  return n
 }
 function place(h,open,x,y){
  let q=nearest(open,x,y);
  if(!q)return false;
  let dir=h.dir,step=steps[dir],cells=[q];
  if(h.dart){
   // Seek a 6–9 tile sightline before accepting a shorter lane. Prefer
   // an inward-facing barrel, with the other axes as local fallbacks.
   let score=Infinity,length=0;
   for(const t of floor)if(open[t.i]){
    const d=square(t.x-x,t.y-y);
    if(d>=score)continue;
    for(let j=0;j<4;j++){
     const a=(h.dir+j)%4,n=ray(open,t.i,steps[a],8);
     const cost=d+(j?size**2*2:0)+(8-n)*size**2+(n<5?1e7:0);
     if(n>=2&&cost<score){q=t;dir=a;length=n;score=cost}
    }
   }
   if(!length)return false;
   cells=[q];step=steps[dir];
   for(let j=1;j<=length;j++)cells.push(tiles[q.i+j*step])
  }else if(h.kind===2){
   // A brazier feeds either an elbow or a three-tile seam.
   for(const a of [dir,(dir+(h.slot===1?2:1))%4,(dir+3)%4,(dir+(h.slot===1?1:2))%4]){
    if(open[q.i+steps[a]])cells.push(tiles[q.i+steps[a]]);
    if(cells.length===3)break
   }
  }else if(h.kind===4){
   for(const d of steps)if(open[q.i+d])cells.push(tiles[q.i+d])
  }else if(h.kind===5){
   // Turn a blocked beam through 90 degrees if its row has no clear run.
   if(ray(open,q.i,step,2)+ray(open,q.i,-step,2)<2){
    dir=(dir+1)%4;step=steps[dir]
   }
   const a=ray(open,q.i,-step,4),b=ray(open,q.i,step,4);
   cells=[];
   for(let j=-a;j<=b;j++)cells.push(tiles[q.i+j*step])
  }
  h.x=q.x;h.y=q.y;h.cells=cells;h.dir=dir;
  [h.dx,h.dy]=DIRS[dir];
  return true
 }
 function layout(run){
  const room=run.room;
  if(room.clear||!['fight','elite'].includes(room.kind)||!room.floor&&!room.depth||run.duel)return [];
  const p=run.p,k=terrain(room),rng=seeded((room.seed^0xac7b92)>>>0),out=[];
  const safe=DOORS.some(([x,y])=>square(x-p.x,y-p.y)<=68**2)?null:{x:p.x,y:p.y};
  const open=openGrid(run,safe),side=rng()<.5?1:-1,axis=Math.floor(rng()*4);
  for(let slot=0;slot<[3,2,3,3,2,2][k];slot++){
   const dart=slot===2&&(k===0||k===3);
   const x=CX+size*side*([ -7,7,0 ][slot]+rng()*4-2);
   const y=CY+size*(rng()<.5?-1:1)*(1+rng()*3);
   const dir=dart?(side>0?0:2):(axis+slot)%4;
   const time=dart?(k===0?2.25:5.24):ready[k]+slot*[.16,2.8,2.1,1.47,.34,.49][k];
   const h={kind:k,type:dart?'dart':types[k],r:half,dir,dart,slot,safe,phase:0,time,duration:0,cycle:0};
   if(!place(h,open,x,y))continue;
   out.push(h);
   // Keep distinct launchers separated and leave at least one safe tile
   // beside each group for a walking dodge.
   for(const t of floor)if(open[t.i]){
    if(square(t.x-h.x,t.y-h.y)<124**2||h.cells.some(c=>square(t.x-c.x,t.y-c.y)<64**2))open[t.i]=0
   }
  }
  return out
 }
 // Feet choose exactly one tile. Shared edges are half-open so neither a
 // large enemy nor a character's sprite can touch a neighbouring safe tile.
 function onTile(c,o){
  return o.x>=c.x-half&&o.x<c.x+half&&o.y>=c.y-half&&o.y<c.y+half
 }
 function dartContact(b,o){
  if(!b||b.friend||b.life<=0)return false;
  const lane=b.trapDart,along=lane.dx?o.x-lane.x:o.y-lane.y,sign=lane.dx||lane.dy;
  const cross=lane.dx?o.y-lane.y:o.x-lane.x;
  return cross>=-half&&cross<half&&along*sign>=-half&&along*sign<lane.length&&
   square(o.x-b.x,o.y-b.y)<(b.r+(o.r||0)-2)**2
 }
 function inside(h,o){
  if(h.dart&&h.phase===2)return dartContact(h.shot,o);
  return h.cells.some(c=>onTile(c,o))
 }
 function vulnerable(e){return e.hp>0&&!e.boss&&!e.guard&&!e.shielded}
 function wound(run,e,source){
  run.damage(e,Math.min(46+32*run.floor,e.max*(e.elite?.08:.47)),false,source,true)
 }
 // The projectile follows the normal parry, reflection, time-stop and
 // substep path. Friendly reflections leave the trap and use weapon physics.
 function strikeDart(run,b){
  const d=b.trapDart;
  if((b.x-d.x)*d.dx+(b.y-d.y)*d.dy>=d.length-b.r){
   b.life=0;run.sparks(b,'#ffc472',3,40);return true
  }
  if(dartContact(b,run.p))run.hurt(b);
  else{
   const e=run.enemies.find(o=>vulnerable(o)&&dartContact(b,o));
   if(!e)return false;
   wound(run,e,b)
  }
  b.life=0;run.sparks(b,'#ff9864',4,68);return true
 }
 function launch(run,h){
  const length=(h.cells.length-.5)*size,speed=run.floor?304:256;
  const b=run.bullet(h,Math.atan2(h.dy,h.dx),speed,1,5.5,'#ff5543',null,false,5);
  b.trapDart={x:h.x,y:h.y,dx:h.dx,dy:h.dy,length};b.motif=1;h.shot=b;
  h.duration=h.time=length/speed;
  run.sound('release');run.sparks(h,'#ffb151',4,68)
 }
 function lock(run,h){
  const p=run.p,open=openGrid(run,h.safe);
  const dx=h.slot?(p.x<CX?1:-1)*size*(h.kind===4?3:4):0;
  const dy=h.slot?(p.y<CY?1:-1)*size*(h.kind===4?2:3):0;
  if(h.kind===5&&h.cycle)h.dir=(h.dir+1)%4;
  for(const other of run.traps)if(other!==h&&other.phase){
   for(const c of other.cells)open[c.i]=0
  }
  return place(h,open,p.x+dx,p.y+dy)
 }
 function tick(run,dt){
  if(!run.traps?.length||run.room.clear||run.busy)return;
  const p=run.p,foes=run.enemies;
  if(p.mire>0)p.mire=Math.max(0,p.mire-dt);
  for(const h of run.traps){
   const k=h.kind;
   h.time-=dt;
   if(h.dart&&h.phase===2){
    if(h.shot.life>0&&!h.shot.friend)continue;
    h.shot=null;h.time=0
   }
   if(h.time<=0){
    if(h.phase===0){
     if(!foes.some(e=>e.hp>0))continue;
     if(h.type==='spike'&&!inside(h,p)&&!foes.some(e=>e.hp>0&&inside(h,e)))continue;
     if(k>=4&&!lock(run,h))continue;
     h.phase=1;h.duration=h.time=h.dart?1.04:lead[k];h.hit=new Set();
     if(h.dart)run.sound('nock');
     if(k>=4&&!h.slot||h.cells.some(c=>square(c.x-p.x,c.y-p.y)<170**2))run.sound('trapWarn')
    }else if(h.phase===1){
     h.phase=2;
     if(h.dart){launch(run,h);continue}
     h.duration=h.time=stay[k];run.sound('trap'+k);
     if(k!==5)run.sparks(h,color[k],k===3?10:5,65);
     if(k===3&&dist(p,h)<265)run.shake=Math.max(1.9,run.shake)
    }else{
     h.phase=0;h.duration=h.time=(h.dart?2.65:rest[k])+(h.cycle%3===1?.42:0);
     h.cycle++;h.hit=null;continue
    }
   }
   if(h.phase!==2)continue;
   if(!h.hit.has(p)&&inside(h,p)){
    h.hit.add(p);
    if(p.iframe<=0){
     if(k===1)p.mire=.76;
     // Reuse the enemy's status vocabulary for lingering tile hazards.
     run.hurt(k===1||k===2||k===4?{affliction:k===1?'poison':k===2?'burn':'frost'}:h);
     if(run.busy)return
    }
   }
   for(const e of foes)if(vulnerable(e)&&!h.hit.has(e)&&inside(h,e)){
    h.hit.add(e);
    if(k===1||k===4)e.slow=Math.max(e.slow,1.3);
    wound(run,e,h)
   }
  }
 }
 return {size,color,layout,tick,inside,strikeDart}
})();
