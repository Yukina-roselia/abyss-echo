'use strict';
// Active skills, special ammunition and telegraphed attacks share the fixed-step
// clock. Nothing fires while paused or after its room was left.
class Arsenal extends Expedition{
 after(time,fn){this.casts.push({time,fn})}
 get foes(){return this.enemies.filter(e=>e.hp>0&&!e.shielded)}
 restoreShield(n){
  const p=this.p,was=p.shield;p.shield=Math.min(p.cap,p.shield+n);
  if(was<p.shield){this.ring(p,'#80ccff',37,.43,'guardUp');this.pop(p,'+'+(p.shield-was),'#78eaff',16)}
  if(p.shield===p.cap)p.recover=0
 }
 erase(pos,r){
  for(const b of this.bullets)if(!b.friend&&b.life>0&&dist(pos,b)<r+b.r){
   b.life=0;this.sparks(b,'#9df7ff',3)
  }
 }
 launchRocket(o,d){
  const e=this.nearest(o);if(!e)return;
  const m=this.bullet(o,angle(o,e),453,d,5,'#ffbf62',-2,true,1.6);m.seek=true;m.fragment=true
 }
 mark(o,kind,r,life,color,fn,extra={}){
  let sign={x:o.x,y:o.y,r,kind,color,life,max:life,...extra};
  this.hazards.push(sign);this.after(life,()=>fn(sign));return sign
 }
 cut(o,a,dmg,r,friend,color,credit=null){
  const dx=Math.cos(a),dy=Math.sin(a);
  // Hostile beams are continuous volumes, never projectiles. Parry, the
  // sword orbit, erasers and the shield cannot destroy them.
  if(!friend){
   const h={kind:'beam',x:o.x,y:o.y,dx,dy,width:r,tint:color,life:.22,max:.22};
   this.hazards.push(h);this.beamContact(h);this.sound('beam');return
  }
  const ray={x:o.x+dx*2900,y:o.y+dy*2900};
  this.link(o,ray,color,'laser');
  for(let t of friend?this.foes:[this.p]){
   const x=t.x-o.x,y=t.y-o.y;
   if(x*dx+y*dy>=-t.r&&Math.abs(x*dy-y*dx)<r+t.r){
    if(friend)this.damage(t,dmg,false,null,false,credit);else this.hurt(o)
   }
  }
 }
 beamContact(h){
  const x=this.p.x-h.x,y=this.p.y-h.y;
  if(x*h.dx+y*h.dy>=-this.p.r&&Math.abs(x*h.dy-y*h.dx)<h.width+this.p.r-1)this.hurt(h)
 }
 cross(o,a,dmg,friend,color){
  for(let i=0;i<2;i++){
   const t=a+i*Math.PI*.5,u=Math.cos(t)*1400,v=Math.sin(t)*1400;
   this.cut({x:o.x-u,y:o.y-v},t,dmg,friend?16:10,friend,color,o)
  }
 }
 hostileCross(x,y,a,delay){
  this.mark({x,y},'cross',11,delay,'#ff5875',o=>{this.cross(o,a,1,false,'#ff5064')},{a})
 }
 frosted(o){return !!this.buffs.winter&&dist(o,this.buffs.winter)<this.buffs.winter.r}
 castActive(a){
  const p=this.p,power=this.bonus,skill=this.hero*2+(this.variant||0);
  const place=this.nearest(p,1300,null,true)||this.nearest(p)||p;
  const where={x:place.x,y:place.y};
  this.message(this.activeSkill.name,.84);
  switch(skill){
   case 0:
    if(Quiver.special(this)){Quiver.cast(this);break}
    p.double=3;this.mana(24,true);p.wait=0;break;
   case 1:
    for(let j=0;j<6;j++)this.after(j*.106,()=>{
     const e=Synergy.duel(this)||this.nearest(p,1300,null,true);if(!e)return;
     p.a=angle(p,e);p.shake=.10;
     const b=this.bullet(p,p.a,1210,32*power,5,'#ffdc75',9,true,1.03);b.pierce=7;b.crit=true;
     this.ring(p,'#ffe59a',43,.22,'thrust',p.a);this.sound('pierce')
    });break;
   case 2:
    p.dash=.21;p.dashA=a;p.iframe=Math.max(p.iframe,.86);p.combo=.68;p.comboTick=0;break;
   case 3:
    this.buffs.swords=4;this.buffs.spin=0;break;
   case 4:{
    const winter={...where,r:184*this.area,life:4,cd:0,sigils:0};this.buffs.winter=winter;
    Conditions.burst(this,winter,'frost');this.sparks(winter,'#acdaff',22,230);break
   }
   case 5:
    this.erase(p,125);
    for(let j=0;j<2;j++)this.after(.28*j,()=>{
     for(let i=0;i<12;i++){
      const b=this.bullet(p,p.a+i*TAU/12+j*.31,315,24*power,5,'#9ee5ff',4,true,1.72);
      b.seek=true;b.hunt=true;b.fragment=true
     }
     this.sound('frost');Conditions.burst(this,p,'frost')
    });break;
   case 6:{
    let first=null;
    for(let side of [-1,1]){
     let pos={x:p.x,y:p.y},best=-1;
     // Search a smaller circle too if the player is pinned in a corner.
     // Keep the turrets apart, on the player's side of the surrounding walls.
     for(let j=0;j<48;j++){
      const theta=p.a+side*(1.16+(j%24)*TAU/24),radius=j<24?64:35;
      const q={x:p.x+Math.cos(theta)*radius,y:p.y+Math.sin(theta)*radius};
      if(q.x<=L+13||q.x>=R-13||q.y<=T+13||q.y>=B-13||this.collision(q.x,q.y,12)||!this.sight(p,q,8))continue;
      const gap=first?dist(first,q):118;
      if(first&&!this.sight(first,q,2))continue;
      if(gap>best){best=gap;pos=q}
      if(gap>=70)break
     }
     first??=pos;
     this.bots.push({...pos,cd:0,life:6,a,heavy:true});this.ring(pos,'#ffc15b',41,.27,'arrive')
    }
    this.buffs.fireline={a:this.bots.at(-2),b:this.bots.at(-1),cd:0};
    break
   }
   case 7:
    this.restoreShield(2);this.buffs.magnet=3;break;
   case 8:
    for(let i=0;i<5;i++)this.after(i*.36,()=>{
     const target=Synergy.rain(this)||this.nearest(p,1300,null,true)||this.nearest(p)||where;
     this.mark(target,'rain',107*this.area,.26,'#aeff8c',o=>{
      this.ring(o,'#b0ff87',o.r,.28,'arrowsDown');
      for(let j=0;j<9;j++){
       const x=o.x+Math.cos(j*2.4)*j*10,y=o.y+Math.sin(j*2.4)*j*10;
       this.link({x:x+23,y:y-90},{x,y},'#afff8a','laser')
      }
      for(let e of this.foes)if(dist(o,e)<o.r+e.r){
       if(!e.elite&&!e.boss)e.pinned=this.time+.38;
       this.damage(e,62*power)
      }
      this.sound('bow')
     })
    });
    break;
   case 9:
    this.buffs.wind=6;
    for(let phase of [0,Math.PI])this.bots.push({x:p.x,y:p.y,cd:0,life:6,a,spirit:true,phase});
    break;
   case 10:{
    const seen=new Set();
    this.buffs.pull=.83;p.iframe=Math.max(p.iframe,.94);
    for(let j=0;j<2;j++)this.after(.36+j*.43,()=>{
     const rad=162*this.area;this.ring(p,'#ff8bdb',rad,.32,'spin',p.a);
     for(let e of this.foes)if(dist(e,p)<e.r+rad){
      seen.add(e);this.damage(e,114*power,false,p)
     }
     this.sound('blade');if(j&&seen.size>=3)this.heal(1)
    });
    break
   }
   case 11:
    for(let e of this.foes){
     e.marked=2.5;
     this.after(2.5,()=>{
      if(e.hp<=0||e.shielded)return;
      this.ring(e,'#ff84ed',70,.3,'spin');this.sparks(e,'#ff63b3',14,184);
      this.damage(e,!e.boss&&e.hp<=e.max*.42?e.hp:e.boss?395*power:168*power);
      this.sound('rift')
     })
    }break
  }
 }
 tickCompanions(dt){
  const p=this.p;
  for(let i=0;i<this.companions.length;i++){
   const o=this.companions[i],id=o.id,t=this.time*1.85+i*2.1;
   const point=this.history[Math.max(0,this.history.length-(i*8+9))]||p;
   const moving=dist(p,point)>16;
   const a=[3.77,5.67,1.57][i],range=45+3*Math.sin(t);
   const aimX=moving?point.x:point.x+Math.cos(a)*range;
   const aimY=moving?point.y:point.y+Math.sin(a)*range;
   const g=1-Math.exp(-dt*11);
   o.x+=(aimX-o.x)*g;o.y+=(aimY-o.y)*g;
   if(this.inPassage<0){
    o.x=clamp(o.x,L+9,R-9);o.y=clamp(o.y,T+11,B-9)
   }
   o.shine=Math.max(0,o.shine-dt);
   if(this.room.clear)continue;
   if((o.cd-=dt)>0)continue;
   if(id===0){
    if(p.shield>=p.cap)continue;
    this.link(o,p,'#abff8e','rescue');this.restoreShield(1);o.cd=7
   }else if(id===1){
    const e=this.nearest(o,665,null,true);if(!e)continue;
    const b=this.bullet(o,angle(o,e),390,32*this.allyPower,5,'#ff984b',-2,true,1.82);
    b.seek=true;b.fragment=true;b.pierce=b.bounce=0;o.cd=2.4
   }else{
    if(!this.bullets.some(b=>!b.friend&&b.life>0&&dist(b,p)<107))continue;
    this.erase(p,130);this.ring(p,'#a5a0ff',131,.32,'mirrorSave');this.link(o,p,'#b8bdff','rescue');o.cd=5
   }
   o.shine=.29
  }
 }
 blockWire(q){
  const wire=this.buffs.fireline;
  if(!wire||q.friend||q.life<=0||wire.cd>0)return false;
  const {a,b}=wire;
  if(a.life<=0||b.life<=0)return false;
  const dx=b.x-a.x,dy=b.y-a.y,n=dx*dx+dy*dy||1;
  const f=clamp(((q.x-a.x)*dx+(q.y-a.y)*dy)/n,0,1);
  if(Math.hypot(q.x-a.x-f*dx,q.y-a.y-f*dy)>=q.r+10||!this.sight(a,b,2))return false;
  q.life=0;wire.cd=.52;
  this.sparks(q,'#ffb95a',5);this.sound('trace');this.ring(q,'#ffde89',24,.17);
  return true
 }
 tickAbilities(dt){
  if(this.companions.length)this.tickCompanions(dt);
  const p=this.p,k=this.buffs;
  const waiting=this.casts,next=this.casts=[];
  for(let c of waiting){
   // A phase transition can clear the room's queue inside an earlier callback.
   if(this.casts!==next)break;
   c.time-=dt;
   if(c.time<=1e-6)c.fn();else this.casts.push(c)
  }
  if(this.lure&&(this.lure.life-=dt)<=0){this.explode(this.lure,82*this.bonus,102);this.lure=null}
  if(k.magnet>0){
   k.magnet-=dt;
   for(let b of this.bullets)if(!b.friend&&b.life>0&&dist(p,b)<87){
    this.sparks(b,'#ffcb52',3);
    const e=this.nearest(b);b.a=e?angle(b,e):b.a+Math.PI;b.friend=b.seek=b.fragment=true;
    b.dmg=37*this.bonus;b.s=501;b.life=1.7;b.color='#ffdd87';b.w=-3
   }
  }
  if(k.swords>0){
   const p=k.swordFocus?.until>this.time?k.swordFocus:this.p;
   k.swords-=dt;k.spin-=dt;
   for(let j=0;j<4;j++){
    const theta=this.time*7+j*TAU/4,orb={x:p.x+Math.cos(theta)*68,y:p.y+Math.sin(theta)*68};
    this.erase(orb,27)
   }
   if(k.spin<=0){
    k.spin=.21;
    for(let e of this.foes)if(dist(p,e)<106+e.r&&this.sight(p,e))this.damage(e,29*this.bonus,false,p)
   }
  }

  if(k.fireline){
   // Only the segment between the two physical turrets can catch a shot.
   // Lasers live in hazards and never enter this projectile loop.
   const wire=k.fireline,{a,b}=wire;
   if(a.life<=0||b.life<=0)k.fireline=null;
   else if((wire.cd-=dt)<=0)for(const q of this.bullets)if(this.blockWire(q))break;
  }
  if(k.winter){
   const z=k.winter;z.life-=dt;z.cd-=dt;
   if(z.cd<=0){
    const caught=this.foes.filter(e=>this.frosted(e));
    if(z.sigils<3&&(z.sigils=Math.min(3,z.sigils+caught.length))===3){
     this.restoreShield(1);this.link(z,p,'#afffff','rescue');this.ring(p,'#abfbff',37,.23,'guardUp');this.sound('frost')
    }
    for(let e of caught){
     if(!e.elite&&!e.boss)e.ice=.61;
     e.slow=1.2;this.damage(e,23*this.bonus,false,null,true)
    }
    z.cd=.46
   }
   if(z.life<=0)k.winter=null
  }
  if(k.pull>0){
   k.pull-=dt;
   for(let e of this.foes)if(!e.boss&&!e.dummy&&dist(p,e)<315*this.area&&dist(p,e)>38){
    const d=angle(e,p);this.move(e,Math.cos(d)*dt*336,Math.sin(d)*dt*336)
   }
  }
  if(k.wind>0)k.wind-=dt;
  for(let e of this.enemies)if(e.marked>0)e.marked-=dt
 }
 returnBlade(b,dt){
  if(b.back){
   if(dist(b,b.origin)<13){b.life=0;return}
   b.a=angle(b,b.origin)
  }else if((b.timeOut-=dt)<=1e-6){
   b.back=true;b.a=angle(b,b.origin);b.ignore=[];b.s=624;b.life=.95
  }
 }
 shootSpecial(o,a,id,damage,crit,echo){
  const w=GUNS[id],side=this.perks.twin?1:0;
  const n=w.count;
  const colors=['#ffb34e','#baff79','#f999ff','#87f0ff','#ffb944','#ffcf65','#6df0ff','#74dfff','#a4ff6e','#e4abff','#ff9155','#ffcaff','#ffe779','#ff672b','#fca9eb'];
  for(let i=-side;i<n+side;i++){
   const ang=a+(i-(n-1)*.5)*(n===1?.19:id===28?.136:id===19?.23:.17)+(id===28?(Math.random()-.5)*.15:0);
   const dmg=damage*(i<0||i>=n?.33:1);
   const pos={x:o.x,y:o.y};
   const col=echo?'#7afffd':id===26?['#ff82d0','#b5b6ff','#67f0fc','#bbff89','#ffe778'][Math.floor(this.time*7)%5]:colors[id-15];
   const r=[3.6,4.1,9,6,5,5,5,14,4,4,7,6,10,7,5][id-15];
   const b=this.bullet(pos,ang,this.projectileSpeed(id),dmg,r,col,id,true,id===18?3.8:id===19?.69:id===28?.76:1.85);
   b.crit=crit;b.echo=echo;b.pellet=i-(n-1)*.5;
   if(id===18)b.bounce+=5;
   if(id===20){b.pierce+=12;b.start=pos}
   if(id===24){
    this.after(.23,()=>{
     const f=this.bullet(pos,ang,630,dmg*.88,4,'#e7a6ff',-4,true,1.31);f.tracer=24;f.seek=f.fragment=true;
     this.ring(pos,'#d7a6ff',18,.17)
    })
   }
   if(id===28||id===29)b.pierce+=6
  }
 }
 hitSpecial(e,b){
  const id=b.w;
  if(id===15){
   e.nails=(e.nails||0)+1;
   if(e.nails>=4){e.nails=0;this.explode(e,b.dmg*1.65,67,true,b)}
  }else if(id===21){
   this.chain(e,b.dmg,b);
   this.mark(e,'lightning',56*this.area,.23,'#76e8ff',o=>{
    this.boltLink({x:o.x+25,y:o.y-130},o);
    Conditions.burst(this,o,'shock');
    for(let t of this.foes)if(dist(t,o)<o.r+t.r)this.damage(t,b.dmg*.82,false,null,false,b)
   })
  }else if(id===23||id===26){
   if(id===23){
    e.seeds=(e.seeds||0)+1;
    if(e.seeds<3)return;
    e.seeds=0
   }
   const count=id===23?8:5;
   for(let i=0;i<count;i++){
    const f=this.bullet(e,b.a+TAU*i/count,324,b.dmg*(id===23?.65:.65),3.4,id===23?'#abff72':['#ff8594','#ffd952','#8bffce','#81d6ff','#f5a4ff'][i],-4,true,1.26);
    f.tracer=id;f.seek=f.fragment=f.hunt=true;f.ignore=[e];this.after(.14,()=>{f.ignore=[]})
   }
  }else if(id===29){
   this.mark(e,'rift',14,.38,'#f29cff',o=>this.cross(o,0,b.dmg*.58,true,'#fb96ff'),Ballistics.stamp({a:0},b))
  }
 }
 landSpecial(b){
  if(b.w===19)this.mark(b,'kernel',53*this.area,.11+Math.random()*.21,'#ffd779',o=>this.explode(o,b.dmg*.85,53),Ballistics.stamp({},b));
  if(b.w===20){
   const start=b.start,target={x:b.x,y:b.y};
   this.link(start,target,b.color,'laser');
   this.after(.26,()=>{
    this.link(start,target,'#ff8556','laser');
    const t=angle(start,target),u=Math.cos(t),v=Math.sin(t),max=dist(start,target);
    for(let e of this.foes){
     const x=e.x-start.x,y=e.y-start.y,d=x*u+y*v;
     if(d>=0&&d<=max+e.r&&Math.abs(x*v-y*u)<e.r+14)this.damage(e,b.dmg*.72,false,null,false,b)
    }
   })
  }
 }
}
