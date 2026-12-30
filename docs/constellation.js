'use strict';
// Hero-specific effects use the room clock. They can never strike across a doorway.
class Constellation extends Workshop{
 crest(kind,o,life,r,id=this.hero){
  this.effects.push({kind,x:o.x,y:o.y,life,max:life,r,id,a:o.a||0,color:HEROES[this.hero].color})
 }
 signature(){
  const k=this.buffs;
  if(k.crestAfter>this.time||this.room.clear)return;
  k.crestAfter=this.time+(this.hero===2||this.hero===1?1.35:.76);
  this.crest('sigil',this.p,.44,34);this.sound('passive'+this.hero)
 }
 blocked(){
  if(this.hero===1){this.signature();return}
  if(this.hero!==6||this.room.clear)return;
  const k=this.buffs;
  if(k.wardAfter>this.time)return;
  k.wards=(k.wards||0)+1;
  if(k.wards<(this.hard?7:5))return;
  k.wards=0;k.wardAfter=this.time+1.25;
  this.signature();this.restoreShield(1);
  this.quake(this.p,118,42)
 }
 quake(pos,r,d,seen){
  r*=this.area;
  this.crest('quake',pos,.39,r);
  for(const e of this.foes)if(dist(pos,e)<=e.r+r&&this.sight(pos,e)){
   seen?.add(e);
   if(!e.dummy&&!e.boss){
    const a=angle(pos,e),push=e.elite?59:142;
    e.kx+=Math.cos(a)*push;e.ky+=Math.sin(a)*push
   }
   this.damage(e,d*this.bonus,false,pos)
  }
 }
 starMark(e,b){
  if(b.w==null||b.w<0||e.shielded||e.hp<=0||e.rekindle>this.time)return;
  e.seals=(e.seals||0)+1;
  if(e.seals<4)return;
  e.seals=0;e.rekindle=this.time+.32;
  this.signature();this.mana(5);
  const r=76*this.area;
  this.crest('nova',e,.34,r);
  for(const z of this.foes)if(dist(e,z)<r+z.r)this.damage(z,(z===e?27:16)*this.bonus,false,e)
 }
 castActive(a){
  const k=this.buffs,p=this.p,id=this.hero*2+(this.variant||0);
  this.crest('ultimate',p,.56,101,id);
  if(id===2||id===13)this.effects.at(-1).a=a;
  if(Quiver.special(this))this.effects.at(-1).fan=true;
  else this.sound('skill'+id);
  super.castActive(a);
  switch(id){
   case 12:
    k.wall=3;k.banked=0;
    break;
   case 13:{
    const seen=new Set();
    p.dash=.195;p.dashA=a;p.iframe=Math.max(p.iframe,.73);
    this.after(.195,()=>{
     const point={x:p.x,y:p.y};
     for(let j=0;j<3;j++)this.after(.17*j,()=>{
      this.quake(point,128+j*38,83,seen);
      this.shake=Math.max(this.shake,4.7-j);this.sound('aftershock');
      if(j===2&&seen.size>=3)this.restoreShield(2)
     })
    });break
   }
   case 14:
    for(let j=0;j<4;j++)this.after(.36*j,()=>{
     const group=this.foes.sort((e,f)=>dist(e,p)-dist(f,p)).slice(0,5);
     if(!group.length)return;
     for(let i=0;i<group.length;i++){
      const e=group[i],from=i?group[i-1]:p;
      this.link(from,e,'#caa5ff','laser');
      this.crest('nova',e,.32,group.length>1?45:77);
      this.damage(e,(group.length>1?44:88)*this.bonus,false,from)
     }
     if(group.length>2)this.link(group.at(-1),group[0],'#99d7ff','laser');
     this.sound('starping')
    });break;
   case 15:
    k.stars=Array.from({length:7},(_,n)=>({n,x:p.x,y:p.y,life:.7+n*.168}));
    break
  }
 }
 tickAbilities(dt){
  super.tickAbilities(dt);
  const p=this.p,k=this.buffs;
  if(k.wall>0){
   k.wall-=dt;
   for(const b of this.bullets)if(!b.friend&&b.life>0&&dist(p,b)<78+b.r&&this.sight(p,b)){
    const target=this.nearest(b,1050,null,true);
    b.a=target?angle(b,target):b.a+Math.PI;
    b.friend=b.fragment=true;b.dmg=33*this.bonus;b.w=-3;b.color='#ffce53';b.s=638;b.life=1.9;
    this.sparks(b,'#ffeb98',5,121);
    if(!(k.blockAfter>this.time)){this.sound('riposte');k.blockAfter=this.time+.099}
    k.banked++;this.blocked()
   }
   if(k.wall<=0){this.quake(p,170,112+Math.min(8,k.banked)*12);this.sound('aftershock')}
  }
  if(k.stars?.length){
   for(const s of k.stars){
    const a=this.time*4.2+s.n*TAU/7;
    s.x=p.x+Math.cos(a)*62;s.y=p.y+Math.sin(a)*62;
    this.erase(s,14);
    if((s.life-=dt)>0||Synergy.comet(this,s))continue;
    const start=this.collision(s.x,s.y,7)||s.x<L+7||s.x>R-7||s.y<T+7||s.y>B-7?p:s;
    const e=this.nearest(start,1600,null,true)||this.nearest(p);
    const b=this.bullet(start,e?angle(start,e):p.a,543,37*this.bonus,7,'#c7acff',-7,true,1.9);
    b.fragment=b.hunt=b.seek=true;b.bounce=b.pierce=0;
    this.sound('comet')
   }
   k.stars=k.stars.filter(s=>s.life>0)
  }
 }
 starburst(b){
  const r=72*this.area;
  Detonation.emit(this,b,r,'nova',b);this.crest('nova',b,.33,r);
  for(const e of this.foes)if(dist(b,e)<r+e.r)this.damage(e,b.dmg*.55,false,b)
 }
}
