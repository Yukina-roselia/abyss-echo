'use strict';
GUNS[45].charge=1.12;GUNS[46].charge=.82;
GUNS[27].q=5;GUNS[27].dmg=59;
GUNS[29].q=5;GUNS[29].dmg=87;
const FORMS={
 47:{...GUNS[47],mode:'重炮',kind:'magma',dmg:94,delay:.72,mana:10,speed:494,alt:true,desc:'炮弹炸开，留下持续灼烧的熔岩。'},
 48:{...GUNS[48],mode:'画卷',kind:'scroll',dmg:25,count:3,delay:.46,mana:5,speed:583,mag:true,alt:true,desc:'画卷射出三只墨燕，飞行中追踪目标。'},
 49:{...GUNS[49],mode:'月蚀',kind:'eclipse',dmg:188,delay:.32,mana:16,speed:602,charge:.94,alt:true,desc:'蓄满释放月蚀。引力牵引敌群，坍缩时引爆。'}
};
GUNS[47].mode='速射';GUNS[48].mode='笔刃';GUNS[49].mode='日轮';
const armOf=(id,alt)=>alt&&FORMS[id]||GUNS[id];
// Each ordinary chest has a different distribution. Mythics have dedicated
// sources, so no increase in luck or floor depth can leak them into these rolls.
const CHEST_ODDS=[
 [21,48,26,5,0],[7,26,41,23,3],[0,10,35,43,12]
];
const CACHE_ODDS=[
 [0,28,51,19,2],[0,9,43,40,8],[0,0,27,50,23]
];
class Masterwork extends Archive{
 get weapon(){return armOf(this.held.id,this.held.alt)}
 rollWeapon(high=false,min=0){
  const floor=this.floor,weights=(high?CACHE_ODDS:CHEST_ODDS)[floor];
  const avail=GUNS.filter(g=>!this.guns.some(w=>w.id===g.id));
  if(min>=4)return pick(avail.filter(g=>g.q===min)).id;
  const sum=weights.reduce((s,v,i)=>s+(i>=min?v:0),0);
  let dice=Math.random()*sum;
  for(let i=min;i<weights.length;i++)if((dice-=weights[i])<0){
   return pick(avail.filter(w=>w.q===i)).id
  }
  return pick(avail.filter(w=>w.q===min)).id
 }
 dropTier(boss,trial,flawless){
  if(trial&&flawless)return this.floor||this.hard?5:4;
  if(boss&&this.floor===1&&Math.random()<(this.hard?.55:.28))return 5;
  if(trial&&this.floor===2&&Math.random()<(this.hard?.34:.16))return 5;
  return boss?4:3
 }
 switchForm(){
  if(!FORMS[this.held.id]||this.room.clear||this.busy||this.p.morph>0)return;
  this.windup=null;this.held.alt=!this.held.alt;this.p.swing=null;
  this.p.morph=.24;this.p.wait=Math.max(this.p.wait,.096);this.p.chain=0;
  this.buffer.fire=0;
  this.ring(this.p,this.held.alt?'#cf8bff':'#ffcf70',59,.22);
  this.message(this.weapon.name+' · '+this.weapon.mode,.87);this.sound('morph');
  this.notify('room')
 }
 chargeInput(input,dt){
  const w=this.weapon,p=this.p;
  if(!w.charge)return false;
  const start=input.fire||this.buffer.fire>0;
  if(p.wait>1e-6||this.inPassage>=0)return true;
  if(!this.windup&&start){
   this.windup={time:0,progress:0,id:w.id,alt:!!this.held.alt};
   this.buffer.fire=0;this.sound('windup')
  }
  const q=this.windup;
  if(!q)return true;
  if(input.manual)q.manual=true;
  q.time+=dt*(this.perks.haste?1.22:1)*(this.buffs.wind>0?1.4:1);
  q.progress=clamp(q.time/w.charge,0,1);
  if(q.progress>=1||!input.fire){
   this.windup=null;
   this.attack(q.progress)
  }else if(this.step%5===0){
   const a=p.a+Math.PI*.2*this.step;
   this.sparks({x:p.x+Math.cos(a)*26,y:p.y+Math.sin(a)*26},w.color,1,38)
  }
  return true
 }
 shapeAttack(o,a,id,dmg,crit,echo,third,alt,amount){
  const w=armOf(id,alt);
  const fire=(angle,scale=1,r=5,life=2)=>{
   const b=this.bullet(o,angle,w.speed,dmg*scale,r,echo?'#7afffd':alt?'#bb8cff':w.color,id,true,life);
   Object.assign(b,{alt,echo,crit,charge:amount,origin:{x:o.x,y:o.y}});
   return b
  };
  const full=!!w.charge&&amount>=.99;
  if(!echo&&full){
   this.sound(id===45?'slam':'release');this.ring(o,w.color,97,.32);
   this.sparks(o,w.color,17,225);this.impactPause(.048)
  }
  let b;
  switch(id){
   case 45:
    b=fire(a,.86,9+amount*12,.38+amount*.42);b.pierce+=16;
    if(full){
     this.ring(o,'#ff7d50',192,.39,'slash',a);
     this.effects.push({kind:'fissure',x:o.x,y:o.y,a,life:.39,max:.39,color:'#fc8446'})
    }
    break;
   case 46:
    b=fire(a,1,5+amount*3);b.pierce+=full?18:1;
    if(full)for(const s of [-1,1])fire(a+s*.17,.31).pierce+=3;
    break;
   case 47:
    b=fire(a,1,alt?9:4,alt?1.16:1.57);if(alt)b.bounce=b.pierce=0;break;
   case 48:
    if(alt)for(let i=-1;i<2;i++){b=fire(a+i*.47,1,5);b.seek=b.hunt=true}
    else {b=fire(a,.78,9,.75);b.pierce+=7}
    break;
   case 49:
    b=fire(a,1,alt?8+amount*6:5,alt?.93:1.52);
    if(alt)b.bounce=b.pierce=0;
    else b.pierce+=12;
    break
  }
  if(this.perks.twin)for(let j of [-1,1]){
   let side=this.bullet(o,a+j*.21,697,dmg*.33,5,w.color,-4,true,1.6);side.fragment=true;side.echo=echo
  }
 }
 shapeHit(e,b){
  if(b.w===45&&!e.boss&&!e.dummy){
   e.kx+=Math.cos(b.a)*260;e.ky+=Math.sin(b.a)*260
  }else if(b.w===46){if(b.charge>.84)this.freeze(e);else e.slow=1}
  else if(b.w===47){e.fire=1.76;e.fireD=Math.max(e.fireD||0,b.alt?10:4)}
  else if(b.w===49&&!b.alt)this.link(b.origin,b,'#ffca46','laser')
 }
 shapeEnd(b){
  if(this.room.clear)return;
  if(b.w===47&&b.alt){
   this.explode(b,b.dmg*.67,86);
   const a={x:b.x,y:b.y};
   this.mark(a,'slag',89*this.area,.89,'#f97a34',()=>this.ring(a,'#ff5825',72,.24));
   for(let i=1;i<=4;i++)this.after(i*.22,()=>{
    for(let e of this.foes)if(dist(e,a)<89*this.area+e.r)this.damage(e,b.dmg*.11,false,null,true)
   })
  }
  if(b.w===49&&b.alt){
   const rad=(88+77*b.charge)*this.area;
   this.hazards.push({x:b.x,y:b.y,r:rad,life:1.04,max:1.04,kind:'void',dmg:b.dmg*.31,cd:0});
   this.after(1.04,()=>this.explode(b,b.dmg*.48,rad/this.area))
  }
 }
}
