'use strict';
// Mana belongs to the hero. Echo, fragment, split and bonus shots never
// transact against the pool: only the player's actual trigger pull does.
const BLADES={
 1:{reach:93,half:1.54,hold:.136,color:'#50f8d8',voice:'sabre'},
 6:{reach:102,half:1.68,hold:.15,color:'#83caff',voice:'moon'},
 14:{reach:108,half:1.59,hold:.14,color:'#ff872d',voice:'dawn'},
 17:{reach:127,half:1.83,hold:.185,color:'#ff6bd2',voice:'scythe'},
 22:{reach:133,half:1.33,hold:.21,color:'#4ce0ff',voice:'hammer'},
 27:{reach:104,half:1.87,hold:.18,color:'#ffe380',voice:'orbitals'}
};
class Battlecraft extends Arsenal{
 get maxMana(){return HEROES[this.hero].mana+(this.perks.reload?38:0)+(this.prep===1?24:0)}
 get focusTime(){return (this.hero===3?6.4:8.5)*(this.perks.reload?.75:1)}
 get focusAmount(){return this.hero===3?52:42}
 initSpirit(p){
  p.mana=Number.isFinite(p.mana)?clamp(p.mana,0,this.maxMana):this.maxMana;
  p.dry=0;p.focusCD=Number.isFinite(p.focusCD)?p.focusCD:0;p.focusFx=p.spent=0;
  p.swing=null;p.turns=0;
  this.orbs=[];this.streak=0;this.lastTempo=-1;this.lastGain=0;
 }
 mana(n,show=false){
  const p=this.p,k=Math.floor(p.mana);
  p.mana=clamp(p.mana+n,0,this.maxMana);
  if(show&&Math.floor(p.mana)>k)this.pop(p,'+'+(Math.floor(p.mana)-k),'#c1adff',16)
 }
 recoverMana(){
  const p=this.p;
  if(p.focusCD>0){
   if(!this.room.clear)this.message('回魔冷却 · '+Math.ceil(p.focusCD)+' 秒',.74);
   return
  }
  if(p.mana>=this.maxMana){this.message('魔力已满',.68);return}
  this.mana(this.focusAmount,true);
  p.focusCD=this.focusTime;p.focusFx=.62;p.dry=0;
  this.ring(p,'#b891ff',72,.5,'focus');this.sparks(p,'#b091ff',11,125);this.sound('focus');
  if(this.hero===3&&this.enemies.length){
   this.signature();this.launchRocket(p,52*this.bonus);
   this.after(.16,()=>this.launchRocket(p,52*this.bonus))
  }
 }
 chargeOnKill(e){
  if(this.p.mana>=this.maxMana||this.practice||this.room.clear)return;
  const n=e.elite||e.guard?3:1;
  for(let j=0;j<n;j++){
   let t=TAU*j/n+e.phase;
   this.orbs.push({x:e.x,y:e.y,vx:Math.cos(t)*87,vy:Math.sin(t)*87,age:0,n:e.elite||e.guard?8:6})
  }
 }
 tickSpirit(dt){
  const p=this.p;
  for(const k of ['spent','dry','focusCD','focusFx'])p[k]=Math.max(0,p[k]-dt);
  if(p.mana<this.maxMana&&!this.ailments.shock)this.mana(dt*(this.room.clear?5.5:p.spent>0?1.5:7));
  for(let i=this.orbs.length-1;i>=0;i--){
   const o=this.orbs[i];o.age+=dt;
   if(o.age<.16){o.x+=o.vx*dt;o.y+=o.vy*dt;continue}
   const d=dist(o,p);
   if(d<20||o.age>1.34){
    this.mana(o.n);this.orbs.splice(i,1);this.sparks(p,'#b496ff',3,55);this.sound('mote');continue
   }
   const f=Math.min(1,dt*Math.max(530,d/(1.25-o.age))/d);o.x+=(p.x-o.x)*f;o.y+=(p.y-o.y)*f
  }
  this.blades=this.blades.filter(s=>s.end>this.time);
  if(this.gainTime>0)this.gainTime-=dt;
  if((this.streakTime-=dt)<=0)this.streak=0;
  if((this.cutTime-=dt)<=0)this.cutChain=0;
  if(p.swing&&p.swing.end<=this.time)p.swing=null;
  for(const gun of this.guns){
   if(gun.wait>0)gun.wait=Math.max(0,gun.wait-dt);
   Quiver.tick(this,gun,dt)
  }
 }
 // Damage follows the visible arc. A blade can intercept a projectile that
 // enters the sector between two frames, but never one behind a solid pillar.
 withinBlade(s,q,extra){
  if(s.contains)return s.contains(q,extra);
  const o=s.o,x=q.x-o.x,y=q.y-o.y,d2=x*x+y*y;
  if(d2>(s.r+extra)**2)return false;
  if(!s.all&&x*s.dx+y*s.dy<s.limit*Math.sqrt(d2))return false;
  return !this.blocks.length||this.sight(o,q,q.box?-1:.5)||q.box&&this.collision(q.x,q.y,1)===q&&this.sight(o,{x:q.x-Math.cos(angle(o,q))*23,y:q.y-Math.sin(angle(o,q))*23})
 }
 intercept(b,only=null){
  if(b.friend||b.life<=0||!this.blades.length)return false;
  for(const s of only?[only]:this.blades){
   if(this.time>=s.end||!this.withinBlade(s,b,b.r))continue;
   if(s.echo&&this.buffs.wall>0&&dist(this.p,b)<78+b.r&&this.sight(this.p,b))continue;
   const back=!s.echo&&(this.hero===1||s.parasol>this.time);
   if(back){
    b.friend=true;b.fragment=true;b.w=-3;b.bounce=0;
    const e=this.nearest(b,690,null,true);b.a=e?angle(b,e):b.a+Math.PI;
    b.s=578;b.dmg=36*this.bonus;b.life=1.9;b.color='#54f9f0'
   }else b.life=0;
   this.effects.push({kind:'sever',x:b.x,y:b.y,a:b.a+1.15,color:back?'#58fff0':s.color,life:.205,max:.205});
   this.sparks(b,'#fffacf',4,104);
   if(!s.echo){
    if(s.id===1)this.buffs.windward=this.time+1.65;
    this.blocked();this.cutChain++;this.cutTime=.75;this.totalCuts=(this.totalCuts||0)+1;
    this.mana(3);
    if(!s.rang){this.sound(back?'riposte':'deflect');s.rang=true;this.impactPause(.025)}
   }
   return true
  }
  return false
 }
 impactPause(n){
  if(this.time<this.lastTempo+.137)return;
  this.stop=Math.max(this.stop||0,n);this.lastTempo=this.time
 }
 slash(o,a,reach,d,echo,all=false,w=1,third=false,crit=false){
  const v=BLADES[w],heavy=w===22||third,boost=third&&!all;
  const r=reach*(boost?1.11:1),color=echo?'#4dfbff':v.color;
  const duration=all?.115:v.hold+(boost?.028:0);
  const s={o,r,dx:Math.cos(a),dy:Math.sin(a),limit:Math.cos(v.half),half:v.half,end:this.time+duration,parasol:w===41?this.time+.099:0,all,color,echo};
  this.blades.push(s);
  const flip=(o.turns=(o.turns||0)+1)%2?1:-1;
  o.swing={id:w,a,flip,start:this.time,end:this.time+duration+.074};
  this.effects.push({kind:'crescent',x:o.x,y:o.y,owner:o,r,a,flip,half:s.half,w,all,color,echo,heavy,life:duration+.092,max:duration+.092});
  if(!echo)this.sound(v.voice);
  for(const b of this.bullets)this.intercept(b,s);
  let contact=false;
  for(const e of this.enemies){
   if(e.hp<=0||e.shielded||!this.withinBlade(s,e,e.r))continue;
   this.proc(e,{x:o.x,y:o.y,a,dmg:d*(boost?1.3:1),w,echo,crit,fragment:true,blade:true});
   if(!e.boss&&!e.dummy){
    const push=(e.elite?.28:1)*(heavy?165:83);
    e.kx+=s.dx*push;e.ky+=s.dy*push
   }
   contact=true
  }
  for(const box of this.blocks)if(box.box&&box.hp>0&&this.withinBlade(s,box,14))this.breakBox(box,d);
  if(!echo&&contact){
   this.mana(4);this.sound(heavy?'cleave':'edge');
   this.impactPause(heavy?.047:.027)
  }
  if(w===14)this.explode({x:o.x+s.dx*58,y:o.y+s.dy*58},d*.48,53);
  if(!echo)this.searchWall({x:o.x+s.dx*Math.min(r,77),y:o.y+s.dy*Math.min(r,77)})
 }
 emergency(){
  const p=this.p;
  p.wait=.32;
  const b=this.bullet(p,p.a,650,13*this.bonus,4,'#cdb8ff',-6,true,1.95);
  b.fragment=true;p.shake=.078;
  if(!p.dry){
   this.message('魔力不足 · 应急弹',.98);this.sound('depleted');p.dry=2.5
  }else this.sound('spark');
  this.mana(4);
  const near=this.nearest(p,68,null,true);if(near)this.bash()
 }
 noteHit(e,d,crit,source,killed,credit=source){
  const p=this.p;
  const a=source?.a??angle(p,e),heavy=crit||!!source?.blade||d>=70;
  this.streak++;this.streakTime=1.34;this.bestChain=Math.max(this.bestChain||0,this.streak);
  e.kickA=a;e.recoil=heavy?1:.65;
  const f=this.effects,w=(credit&&Ballistics.idOf(credit))??this.held.id,alt=!!(credit?.alt??(credit?.w==null&&this.held.alt));
  const echo=!!credit?.echo,blade=!!credit?.blade,ice=e.ice>0;
  if(credit?.quillPull||!(e.nextSpark>this.time)||killed||e.sparkId!==w||e.sparkAlt!==alt){
   e.sparkId=w;e.sparkAlt=alt;
   e.nextSpark=this.time+.054;
   f.push({kind:'strike',x:e.x-Math.cos(a)*e.r*.6,y:e.y-Math.sin(a)*e.r*.6,a,
    color:crit?'#ffc04b':echo?'#6ffff8':source?.color||'#fff3c0',w,alt,echo,blade,ice,heavy,crit,life:heavy?.175:.121,max:heavy?.175:.121});
   Ballistics.strike(f.at(-1),credit,e)
  }
  if(!source?.echo&&!source?.blade&&(crit||killed))this.impactPause(killed&&e.boss?.092:crit?.024:.017);
  if(killed){
   const color=['#8fefb2','#ff9650','#e9abff'][this.floor];
   f.push({kind:'fracture',x:e.x,y:e.y,a,r:e.r,color,id:e.id,elite:!!e.elite,boss:!!e.boss,
    w,alt,echo,blade,ice,heavy,crit,life:.415,max:.415});
   if(!e.boss&&this.streak>=8&&this.streak%5===0)this.sound('combo')
  }
 }
}
