'use strict';
// An unopened cache and the weapon lying beside it belong to the room. Only
// short-lived presentation (lid travel, swap lock and confirmation) lives on Run.
const CAMP_STATIONS=[
 {kind:'hero',x:278,y:182,label:'更换英雄'},
 {kind:'range',x:736,y:168,label:'试武场'},
 {kind:'meal',x:506,y:422,label:'营地餐桌'},
 {kind:'codex',x:278,y:410,label:'图鉴书台'},
 {kind:'music',x:738,y:410,label:'音乐台'}
];
class Treasure {

 get predeparture(){return this.room.kind==='camp'&&!this.rooms[0].visited}
 recruit(hero,variant,side){
  if(this.mode!=='hero'||!this.predeparture||!HEROES[hero]?.skills[variant])return;
  const h=HEROES[hero],p=this.p,box=this.room.chests?.[0],secondary=side<0?h.spare:side;
  const sameKit=hero===this.hero&&secondary===(this.sideChoice<0?h.spare:this.sideChoice);
  const kit=sameKit?this.guns:[this.pack(h.gun),this.pack(secondary)];
  // Replace the two starting weapons, preserving a claimed chest drop in its slot.
  if(!sameKit&&box?.swapped&&box.ground){
   const index=this.guns.findIndex(w=>w.treasure);
   if(index>=0){
    const weapon=this.guns[index];
    if(kit.some(w=>w.id===weapon.id))box.ground=weapon;
    else{box.ground=kit[index];kit[index]=weapon}
   }
  }
  this.sideChoice=side;this.hero=hero;this.variant=variant;this.guns=kit;if(!sameKit)this.slot=0;
  p.hp=p.max=h.hp+Number(this.prep===0);p.shield=p.cap=h.shield;
  this.initSpirit(p);p.focusCD=p.wait=p.skillCD=p.dashCD=p.shake=p.chain=p.dash=p.shots=p.morph=0;p.mana=this.maxMana;
  this.buffs={};this.history=[];this.effects=[];this.blades=[];this.bullets=[];this.hazards=[];
  this.casts=[];this.chestFx=null;this.confirmSell=0;
  this.crest('sigil',p,.64,63);this.message(h.name+' · '+this.activeSkill.name,1.2);
  this.sound('passive'+hero);this.resume();this.notify('room')
 }
 eat(which){
  if(this.mode!=='meal'||!this.predeparture||this.prep!=null||![0,1,2].includes(which))return;
  this.prep=which;
  if(which===0){this.p.hp++;this.p.max++}
  if(which===1)this.mana(24,true);
  if(which===2)this.gold+=18;
  this.sound(which===2?'coin':'reward');
  this.ring(this.p,['#ff885d','#cb8aff','#ffe369'][which],65,.4,'cleanse');
  this.message(['生命上限 +1','魔力上限 +24','金币 +18'][which],1.35);
  this.resume();this.notify('room')
 }
 get station(){
  const r=this.room;
  if(this.portalFor())return 'stairs';
  if(r.kind==='shop'||!r.used&&(r.kind==='event'||r.kind==='trial'&&!r.started))return r.kind;
  return null
 }
 get targets(){
  if(!this.exploring)return [];
  const a=[],r=this.room;
  const station=this.station;
  if(station)a.push(station==='stairs'?this.portalFor():{kind:station,x:CX,y:CY});
  for(const box of r.chests||[]){
   if(!box.open)a.push({kind:'chest',box,x:box.x,y:box.y});
   else if(box.ground)a.push({kind:'pickup',box,x:box.drop.x,y:box.drop.y})
  }
  if(r.kind==='camp')a.push(...CAMP_STATIONS);
  return a
 }
 get target(){
  let near=null,best=Infinity;
  for(const obj of this.targets){
   let d=dist(obj,this.p);
   // A discarded gun is always recoverable, without following you round the room.
   if(obj.kind==='stairs'&&obj.back&&d>145||d>110&&obj.box?.swapped||obj.label&&d>100)continue;
   if(obj.box&&!obj.box.swapped&&d<=100)d-=110;
   if(d<best){near=obj;best=d}
  }
  return near
 }
 get interaction(){return this.target?.kind||null}
 get focus(){return this.target||{x:CX,y:CY}}
 canReach(o){
  return !!o&&dist(o,this.p)<=(o.kind==='stairs'?64:100)&&this.sight(this.p,o,5)
 }
 // Combat rewards land in a clear patch beside the player. Check both ends
 // of the toss, including on obstacle-heavy trial layouts and on return visits.
 landing(origin,other=null){
  let best=null,top=-Infinity;
  const gate=this.portalFor(),station=gate||(this.station?{x:CX,y:CY}:null);
  for(const radius of [82,64,103,126,164,210,258]){
   for(let n=0;n<20;n++){
    const a=n*TAU/20,x=Math.round(origin.x+Math.cos(a)*radius),y=Math.round(origin.y+Math.sin(a)*radius);
    const spot={x,y};
    if(x<L+54||y<T+60||x>R-54||y>B-54||this.collision(x,y,32))continue;
    const d=dist(spot,this.p);
    if(gate&&(dist(spot,gate)<128||Math.abs(x-gate.x)<88&&y<gate.y&&y>gate.y-165))continue;
    if(other&&(d<46||station&&dist(spot,station)<73))continue;
    const score=-(Math.abs(78-radius)+Math.abs(76-d))-(station?Math.max(0,120-dist(spot,station)):0)+(this.sight(this.p,spot,8)?155:0)
       +(this.sight(origin,spot,8)?80:0)-Math.max(0,145-dist(spot,{x:CX,y:CY}))*0.036;
    if(score>top&&this.trace(this.p,spot)){best=spot;top=score}
   }
   if(top>185)break
  }
  return best||{x:CX,y:CY}
 }
 makeChest(pos,gun,extra={}){
  return {x:pos.x,y:pos.y,gun,open:false,...extra}
 }
 prepareChests(r){
  if(r.chests)return;
  const centre={x:CX,y:CY};
  // Pre-2.1 offers already credited the coins on entry. Carry their exact
  // weapon forward without paying out the same coins again.
  if(r.offer!=null&&!r.used){
   const spot=this.collision(CX,CY,34)?this.landing(this.p):centre;
   r.chests=[this.makeChest(spot,r.offer)];
   delete r.offer;return
  }
  if(r.used&&r.kind!=='shop')return;
  if(r.kind==='camp'){
   const pool=GUNS.filter(w=>w.q===1&&!this.guns.some(g=>g.id===w.id));
   r.chests=[this.makeChest({x:592,y:264},pick(pool).id,{starter:true})]
  }else if(r.kind==='chest'||r.kind==='secret'){
   const secret=r.kind==='secret';
   r.chests=[this.makeChest(centre,this.rollWeapon(true,secret?3:2),{coins:secret?20:7})]
  }else if(r.kind==='shop'&&r.goods?.[2]&&!r.goods[2].sold){
   const item=r.goods[2];
   r.chests=[this.makeChest({x:CX+155,y:CY+12},item.id,{price:item.price,shop:true})]
  }else if(r.kind==='forge'){
   r.chests=r.forge.map((gun,i)=>this.makeChest({x:CX+(i-1)*142,y:CY+108},gun,{forge:true,price:38}))
  }
 }
 placeReward(gun,extra={}){
  this.room.chests=[this.makeChest(this.landing(this.p),gun,extra)];
  this.chestBirth=this.time;this.sound('reward')
 }
 // Do not consume the price or change a weapon until a distinct interaction
 // reaches the indicated object. The player can interrupt the walk at any time.
 openThing(target=this.target){
  if(this.busy||!target||!this.exploring||this.inPassage!==-1)return;
  const obj=this.targets.find(o=>o.kind===target.kind&&o.box===target.box);
  if(!obj)return;
  if(!this.canReach(obj)){
   const path=this.trace(this.p,obj);
   if(!path){this.message('先绕开眼前的障碍');return}
   this.route=obj.box?.price&&!obj.box.open?{id:this.index,steps:path,visit:true,goalPoint:obj,ttl:7}:{id:this.index,steps:path,goal:obj,ttl:7};
   this.p.dash=0;return
  }
  this.route=null;
  if(obj.kind==='stairs')this.askGate(obj.id);
  else if(obj.kind==='chest')this.openChest(obj.box);
  else if(obj.kind==='pickup')this.exchange(obj.box);
  else if(obj.kind==='hero'&&!this.predeparture)this.message('本次远征已经出发',1.3);
  else if(obj.kind==='meal'&&!this.predeparture&&this.prep==null)this.message('只能在出发前用餐',1.3);
  else this.setMode(obj.kind)
 }
 openChest(b){
  if(b.open||!this.room.chests?.includes(b)||!this.canReach(b)||this.busy||!this.exploring)return;
  if(b.price>this.gold){this.message('还差 '+(b.price-this.gold)+' 金币',1.35);return}
  const r=this.room;
  this.gold+=(b.coins||0)-(b.price||0);
  if(b.shop)r.goods[2].sold=true;else r.used=true;
  if(b.forge)r.chests=[b];
  b.open=true;
  this.chestFx={b,start:this.time,kind:'open'};
  this.confirmSell=0;
  if(b.gun!=null){
   b.drop=this.landing(b,true);b.ground={...this.pack(b.gun),treasure:true}
  }
  let heal=b.heal&&this.p.hp<this.p.max?1:0;
  if(heal)this.p.hp++;
  if(b.coins||heal)this.message((b.coins?'金币 +'+b.coins:'')+(heal?'　生命 +1':''),1);
  this.ring(b,b.gun==null?'#ffe499':COLORS[GUNS[b.gun].q],65,.36,'loot');
  this.sparks(b,'#ffcf60',12,140);
  this.sound('unlockBox');this.save();this.notify('room')
 }
 exchange(b){
  if(!b.ground||!this.room.chests?.includes(b)||!this.canReach(b.drop)||this.busy||!this.exploring||this.interactWait)return;
  const old=this.held;this.windup=null;this.p.swing=null;
  this.guns[this.slot]=b.ground;b.ground=old;
  b.swapped=true;this.confirmSell=0;
  this.p.chain=this.p.shake=this.buffer.fire=0;
  this.p.wait=0;this.chestFx={b,start:this.time,kind:'swap'};
  this.ring(this.p,COLORS[this.weapon.q],38,.24,'glint');
  this.sound('pickup');this.message('已装备 · '+this.weapon.name,1.15);
  this.save();this.notify('room')
 }
 get interactWait(){
  const f=this.chestFx;
  return !!f&&this.time-f.start<(f.kind==='open'?.38:.27)
 }
 recycle(){
  const o=this.target,b=o?.box;
  if(this.busy||!b?.ground||b.swapped||this.interactWait||this.route||this.inPassage>=0||!this.canReach(o))return;
  if(!(this.confirmSell>this.time)){this.confirmSell=this.time+2;this.notify('room');return}
  b.ground=null;this.confirmSell=0;this.gold+=7;
  this.sound('coin');this.message('回收成功 · 金币 +7',1.3);
  this.sparks(b.drop,'#ffdf75',9,85);this.save();this.notify('room')
 }
 claimUpgrade(){
  if(this.busy||!this.exploring||!this.readyUps||this.inPassage>=0)return;
  this.route=null;this.readyUps--;this.gainTime=0;this.upgrade()
 }
}
