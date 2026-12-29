'use strict';
// Attack data is kept on the base weapon. Holding accumulates power in seconds.
for(const [id,seconds] of [[6,.52],[16,.54],[22,.65],[25,.78],[45,1.05],[46,.8]])GUNS[id].charge=seconds;
const FORMS={
 47:{...GUNS[47],mode:'重炮',kind:'magma',dmg:94,delay:.72,mana:10,speed:494,alt:true,desc:'炮弹炸开留下熔岩。速射命中五枪后，首炮追加一道贯穿消弹的熔流。'},
 48:{...GUNS[48],mode:'画卷',kind:'scroll',dmg:25,count:3,delay:.46,mana:5,speed:583,mag:true,alt:true,desc:'射出三只追踪墨燕。趁刀痕未散切到画卷，首轮再从刀痕飞出两只。'},
 49:{...GUNS[49],mode:'月蚀',kind:'eclipse',dmg:188,delay:.32,mana:16,speed:602,charge:.94,alt:true,color:'#c797ff',desc:'牵引敌群再引爆。本体满蓄能吸收至多 4 发敌弹，坍缩时化为追踪星反击。'}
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
  if(this.held.id===48&&!this.held.alt){
   const stroke=this.blades.slice().reverse().find(s=>s.id===48&&!s.echo&&!s.dried&&s.end>this.time);
   if(stroke){
    // Fold the *actual* brushstroke once. The birds keep their perch when
    // the wielder moves. No invisible bird can start behind a solid wall.
    stroke.dried=true;
    const perches=[1,5].map(i=>{
     const q=stroke.parts[i],v={x:q.x2,y:q.y2};
     return v.x>L+5&&v.x<R-5&&v.y>T+5&&v.y<B-5&&this.sight(stroke.base,v,5)?v:stroke.base
    });
    this.archiveField(stroke.base,'inkFold',8,2.5,{color:stroke.color,dmg:stroke.damage},1,{perches});
    for(const v of perches)this.ring(v,stroke.color,26,.24)
   }
  }
  this.windup=null;this.held.alt=!this.held.alt;this.p.swing=null;
  this.p.morph=.24;this.p.wait=Math.max(this.p.wait,.096);this.p.chain=0;
  this.buffer.fire=0;
  this.ring(this.p,this.held.alt?'#cf8bff':'#ffcf70',59,.22,'morph');
  this.message(this.weapon.name+' · '+this.weapon.mode,.87);this.sound('morph');
  this.notify('form')
 }
 chargeInput(input,dt){
  const w=this.weapon,p=this.p;
  if(!w.charge)return false;
  const start=input.fire||this.buffer.fire>0;
  if(p.wait>1e-6||this.inPassage>=0)return true;
  if(!this.windup&&start){
   this.windup={time:0,progress:0,id:w.id,alt:!!this.held.alt,auto:input.heldFire===false&&!!input.fire};
   this.buffer.fire=0;this.notify('shot',{id:w.id,alt:!!this.held.alt,draw:true})
  }
  const q=this.windup;
  if(!q)return true;
  if(input.manual)q.manual=true;
  // Physical triggers hold at full draw. Hands-free fire releases on its own.
  if(input.heldFire??input.manual)q.held=true;
  // Losing line of sight during automatic draw is not a release gesture.
  if(q.auto&&!q.held&&!input.fire){this.windup=null;this.buffer.fire=0;return true}
  q.time+=dt*(this.perks.haste?1.22:1)*(this.buffs.wind>0?1.4:1);
  q.progress=clamp(q.time/w.charge,0,1);
  Drawshot.track(this,q,input);
  if(!input.fire||q.progress>=1&&!q.held){
   this.windup=null;
   this.attack(q.progress,q.sites?[...q.sites,q.point]:null)
  }else if(q.progress>=1&&!q.ready){
   q.ready=true;this.sound('nock');this.ring(p,w.color||'#ffe688',45,.17,'chargeLock',p.a);
  }else if(this.step%(q.ready?11:5)===0){
   const a=p.a+Math.PI*.2*this.step;
   this.sparks({x:p.x+Math.cos(a)*26,y:p.y+Math.sin(a)*26},w.color,1,38)
  }
  return true
 }
 shapeAttack(o,a,id,dmg,crit,echo,alt,amount){
  const w=armOf(id,alt),shot=echo==='replay'?o.rec?.[o.idx]?.shot:this.frame?.shot;
  const fire=(angle,scale=1,r=5,life=2,from=o)=>{
   const b=this.bullet(from,angle,w.speed,dmg*scale,r,echo?'#7afffd':alt?'#bb8cff':w.color,id,true,life);
   Object.assign(b,{alt,echo,crit,charge:amount,origin:{x:from.x,y:from.y}});
   return b
  };
  const full=!!w.charge&&amount>=.99;
  if(!echo&&full){
   this.sound('release');this.ring(o,w.color,97,.32,'thrust',a);
   this.sparks(o,w.color,17,225);this.impactPause(.048)
  }
  let b;
  switch(id){
   case 47:
    b=fire(a,1,alt?9:4,alt?1.16:1.57);
    if(alt){
     b.bounce=b.pierce=0;
     if(echo?shot?.id===47&&shot.vent:this.buffs.heat===5){
      b.vent=true;b.color=echo?'#7afffd':'#ffda64';b.s*=1.18;
      if(!echo){
       this.buffs.heat=0;
       if(shot?.id===47)shot.vent=true;
       this.ring(o,b.color,73,.28,'thrust',a);this.sound('release')
      }
     }
    }
    break;
   case 48:{
    for(let i=-1;i<2;i++){b=fire(a+i*.47,1,5);b.seek=b.hunt=true}
    const fold=!echo&&this.hazards.find(f=>f.kind==='inkFold'&&f.life>0);
    let perches;
    if(fold){
     fold.life=0;perches=fold.perches;
     if(shot?.id===48)shot.perches=perches.map(v=>({x:v.x-o.x,y:v.y-o.y}))
    }else if(echo&&shot?.id===48&&shot.perches){
     perches=shot.perches.map(v=>({x:o.x+v.x,y:o.y+v.y}))
    }
    for(const p of perches||[]){
     const v=p.x>L+5&&p.x<R-5&&p.y>T+5&&p.y<B-5&&!this.collision(p.x,p.y,5)?p:o;
     const target=this.nearest(v,880,null,true);
     b=fire(target?angle(v,target):a,.72,5,1.7,v);
     b.seek=b.hunt=b.foldedInk=true;b.color='#74faef';this.ring(v,b.color,29,.21)
    }
    break
   }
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
  if(b.w===46){if(b.charge>=.99)this.freeze(e);else e.slow=1}
  else if(b.w===47){
   e.fire=1.76;e.fireD=Math.max(e.fireD||0,b.alt?10:4);
   if(!b.alt&&!b.echo&&!b.stoked&&!this.room.clear){
    b.stoked=true;
    if(this.buffs.heat===5)return;
    this.buffs.heat=(this.buffs.heat||0)+1;
    if(this.buffs.heat===5){
     this.ring(this.p,'#ffd966',46,.22);this.sound('nock');this.pop(this.p,'重炮就绪','#ffe482',15)
    }
   }
  }
  else if(b.w===49&&!b.alt)this.link(b.origin,b,'#ffca46','laser')
 }
 moltenJet(b){
  // The jet reaches past the impact in the shot's original direction.
  // Stop at solid cover. Its flash and damage use exactly the same line.
  const start=b.origin,dx=Math.cos(b.a),dy=Math.sin(b.a),range=dist(start,b)+369;
  let length=0;
  for(let j=6;j<=range;j+=6){
   const x=start.x+dx*j,y=start.y+dy*j;
   if(x<L||x>R||y<T||y>B||this.collision(x,y,5))break;
   length=j
  }
  const end=archivePoint(start,b.a,length),r=21*this.area;
  const touches=o=>{
   const x=o.x-start.x,y=o.y-start.y,u=x*dx+y*dy;
   return u>=-o.r&&u<=length+o.r&&Math.abs(x*dy-y*dx)<o.r+r&&this.sight(start,o,1)
  };
  this.archiveField(start,'moltenJet',r,.31,b,6,{a:b.a,length});
  this.link(start,end,b.color,'laser');
  if(!b.echo){
   this.sound('burn');
   for(const q of this.bullets)if(!q.friend&&q.life>0&&touches(q)){
    q.life=0;this.sparks(q,b.color,4)
   }
  }
  for(const e of this.foes)if(touches(e)){
   this.damage(e,b.dmg*.55,false,start,false,b);e.fire=1.76;e.fireD=Math.max(e.fireD||0,10)
  }
 }
 shapeEnd(b){
  if(this.room.clear)return;
  if(b.w===47&&b.alt){
   if(b.vent)this.moltenJet(b);
   this.explode(b,b.dmg*.67,86);
   const a={x:b.x,y:b.y};
   this.mark(a,'slag',89*this.area,.89,'#f97a34',()=>this.ring(a,'#ff5825',72,.24,'steam'));
   for(let i=1;i<=4;i++)this.after(i*.22,()=>{
    for(let e of this.foes)if(dist(e,a)<89*this.area+e.r)this.damage(e,b.dmg*.11,false,null,true,b)
   })
  }
  if(b.w===49&&b.alt){
   const rad=(88+77*b.charge)*this.area;
   // Only a real, fully drawn moon captures shots. Copies keep the vortex
   // and explosion but cannot compound the interception or shard budget.
   const well={x:b.x,y:b.y,r:rad,life:1.04,max:1.04,kind:'void',dmg:b.dmg*.31,cd:0,eclipse:!b.echo&&b.charge>=.99,caught:0};
   this.hazards.push(Ballistics.stamp(well,b));
   this.after(1.04,()=>{
    this.explode(well,b.dmg*.48,rad/this.area);
    if(!well.caught||!this.hazards.includes(well)||!this.foes.length)return;
    const target=this.nearest(well,1000,null,true);
    if(!target)return;
    const aim=angle(well,target);
    for(let j=0;j<well.caught;j++){
     const side=aim+(j+.5)*TAU/well.caught;
     let pos=archivePoint(well,side,Math.min(well.r*.64,105));
     if(pos.x<L+5||pos.x>R-5||pos.y<T+5||pos.y>B-5||!this.sight(well,pos,4))pos=well;
     const f=this.shard(pos,angle(pos,target),b.dmg*.15,'#ffe08b',false,1.65);
     f.tracer=49;f.alt=true;f.seek=f.hunt=true;f.bounce=f.pierce=0
    }
    this.sound('release')
   })
  }
 }
}
