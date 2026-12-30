'use strict';
class Run extends Constellation{
 constructor(hero,spare,notify,saved=null,initialRooms=null,variant=0,practiceGun=null,hard=false){
  super();this.variant=saved?0:variant;this.hard=!saved&&practiceGun==null&&hard;this.damageTotal=0;this.bestHit=0;
  this.notify=notify;this.chords=0;this.readyUps=0;this.mode='play';this.shake=0;this.hit=0;this.flash=0;this.age=0;
  if(saved){
   // Continue from an isolated checkpoint. A failed attempt must not mutate
   // the rooms, reward state or resources of the resumable copy in memory.
   saved=checkpointCopy(saved);
   for(const r of saved.rooms)if(r.kind==='boss')r.bossId=bossFor(r);
   Object.assign(this,saved);
   if(this.sideChoice==null&&this.predeparture){
    // v2.1 persisted the two equipped weapons and the drop, but no starting
    // loadout. The starter chest never rolled a duplicate of either weapon.
    const h=HEROES[this.hero],box=this.room.chests?.[0];
    const all=[...this.guns,box?.ground].filter(Boolean);
    if(box?.open)for(const w of all)if(w.id===box.gun)w.treasure=true;
    const side=all.find(w=>!w.treasure&&w.id!==h.gun);
    this.sideChoice=side&&side.id!==h.spare?side.id:-1
   }
   this.enter(this.index,this.entry,true);
   return
  }
  this.hero=hero;let h=HEROES[hero];this.floor=0;this.perks={};this.gold=0;this.kills=0;this.count=0;this.time=0;this.vamp=0;this.slot=0;
  this.p={x:CX,y:CY,r:9,hp:h.hp,max:h.hp,shield:h.shield,cap:h.shield,a:0,iframe:0,dash:0,dashCD:0,skillCD:0,double:0,combo:0,wait:0,walk:0,wave:0,chain:0,shake:0};
  this.sideChoice=spare??-1;
  this.guns=[this.pack(h.gun),this.pack(spare??h.spare)];
  if(practiceGun!=null){
   this.rooms=[{id:0,kind:'range',depth:0,x:0,y:0,links:{},seed:344,visited:true,clear:false,floor:0}];
   this.guns[0]=this.pack(practiceGun);this.enter(0);return
  }
  this.rooms=initialRooms?.some(r=>r.floor===1)?initialRooms:dungeon(initialRooms||planFloor(0));
  this.enter(this.rooms.findIndex(r=>r.kind==='camp'))
 }
 get room(){return this.rooms[this.index]}
 get held(){return this.guns[this.slot]}
 projectileSpeed(id){if([16,46,51].includes(id))return Drawshot.speed(id,this.windup?.progress??1);const w=GUNS[id];if(id>=30)return (id===this.held.id?this.weapon:w).speed;return w.mag?w.speed*([10,11,12].includes(id)?1.1:1.28):515}
 get busy(){return this.mode!=='play'}
 get dashTime(){return this.exploring?.56:this.perks.speed?.96:1.2}
 get skillTime(){return this.activeSkill.cd*(this.perks.cool?.8:1)}
 get shieldDelay(){return (this.hard?8:6)-(this.perks.battery?1.5:0)}
 get repair(){return this.room.kind==='boss'?this.p.cap:!this.hard&&this.room.kind==='trial'?2:1}
 get area(){return this.perks.area?1.5:1}
 get bonus(){return (this.perks.power?1.2:1)*(this.perks.rage&&this.p.hp<=this.p.max/2?1.42:1)}

 get allyPower(){return this.perks.army?1.24:1}
 pack(id){return {id,wait:0}}
 setMode(m){this.mode=m;if(m!=='play')this.resetBuffer();this.notify('mode',m)}
 resetBuffer(){this.windup=null;this.buffer={fire:0,dash:0,skill:0,held:false}}
 sound(name){this.notify('sound',name)}
 message(txt,life=1.9){this.note=txt;this.noteTime=life}
 snapshot(){
  const data={version:2};
  for(let k of ['hero','variant','hard','damageTotal','bestHit','perks','gold','kills','count','time','chords','readyUps','prep','sideChoice','bestChain','totalCuts','offered','vamp','floor','p','guns','rooms','index','entry','slot'])data[k]=this[k];
  return JSON.stringify(data)
 }
 save(){if(!this.practice)this.notify('save',this.snapshot())}
 choices(n=3){
  const pool=shuffle(TALENTS.filter(t=>!this.perks[t.key]));
  if(n!==3)return pool.slice(0,n);
  const offer=[];
  // Give each play style a seat, then fill missing categories from the pool.
  for(let i=0;i<3;i++){
   const list=pool.filter(t=>t.branch===i);
   const t=list.find(x=>!this.offered?.includes(x.id))||list[0];
   if(t)offer.push(t)
  }
  for(const t of pool)if(offer.length<n&&!offer.includes(t))offer.push(t);
  this.offered=offer.map(t=>t.id);
  return offer
 }
 grant(id){
  let t=TALENTS[id],p=this.p;if(!t||this.perks[t.key])return false;
  this.perks[t.key]=1;if(t.key==='heart'){p.hp+=2;p.max+=2}
  if(t.key==='shell'){p.cap++;p.shield=p.cap;p.recover=0}
  if(t.key==='reload')this.mana(38,true);
  this.sound('reward');this.message('获得强化 · '+t.name);return true
 }
 buy(i){
  if(this.mode!=='shop'||i===2)return;
  let item=this.room.goods[i];if(!item||item.sold||this.gold<item.price)return;
  if(item.type==='perk'&&!this.grant(item.id))return;
  if(item.type==='hp'){if(this.p.hp===this.p.max)return;this.p.hp=Math.min(this.p.hp+3,this.p.max)}
  this.gold-=item.price;item.sold=true;this.sound('reward');this.save();this.notify('mode','shop')
 }
 equip(id,slot){this.windup=null;this.p.swing=null;this.guns[slot]=this.pack(id);this.slot=slot;this.sound('reload');this.message('装备 · '+GUNS[id].name)}
 eventChoice(i){
  if(this.mode!=='event')return;
  if(i===0){if(this.p.hp<=2)return;this.p.hp-=2;this.room.used=true;this.upgrade();return}
  if(i===1){this.p.hp=Math.min(this.p.max,this.p.hp+3);this.sound('reward');this.room.used=true;this.message('生命已恢复')}
  this.resume()
 }
 upgrade(){this.refreshes=0;this.options=this.choices();this.setMode('upgrade')}
 get drawPrice(){return this.refreshes===0?20:36}
 redraw(){
  if(this.mode!=='upgrade'||this.refreshes>=2||this.gold<this.drawPrice)return;
  this.gold-=this.drawPrice;this.refreshes++;this.options=this.choices();this.sound('coin');this.notify('mode','upgrade')
 }
 choose(i){
  if(this.mode!=='upgrade'||!this.options[i])return;
  this.grant(this.options[i].id);this.options=null;
  this.resume()
 }
 resume(){if(this.warp)return;this.destGate=null;this.returnHome=false;this.setMode('play');if(this.room.clear&&!this.clearDelay)this.save()}
 rollEnemy(){
  if(!this.floor)return pick(this.room.depth<=1?[0,0,1,2]:[0,0,1,1,2,2,3,3]);
  return this.floor===1?pick([4,4,5,6,6,7,2,5]):pick([14,14,15,15,16,17,17,6])
 }
 startWave(){
  let r=this.room;this.wave++;
  const stage=r.stage||0,kind=26+3*this.floor,step=r.depth%3;
  const teaching=r.kind==='fight'&&this.wave===1&&(!stage&&step===1||stage===1&&!step);
  const size=Math.min(7,3+this.floor+Math.floor((step+this.wave+stage)/3));
  let ids=Array.from({length:size},()=>this.rollEnemy());
  if(r.kind==='boss')ids=[bossFor(r)];
  else if(r.kind==='trial')ids=this.wave===1?[this.rollEnemy(),this.rollEnemy(),this.rollEnemy(),this.rollEnemy()]:[[9,9,18][this.floor],kind+2,this.rollEnemy()];
  else if(r.kind==='elite'&&this.wave===this.waves){
   ids=[stage===1?kind+2:[8,10,19][this.floor],this.rollEnemy(),this.rollEnemy()];
   if(this.floor)ids.push(this.rollEnemy())
  }else if(!this.floor&&this.index===0)ids=this.wave===1?[0,0,1]:[2,1,0,0];
  else if(teaching)ids=[kind+stage,[0,4,14][this.floor],[1,5,15][this.floor]];
  else if(stage===2&&step===1&&this.wave===this.waves)ids[0]=[9,10,18][this.floor];
  let together=false;
  if(this.squad){
   this.waves=this.squad.waves.length;
   ids=this.squad.waves[this.wave-1].slice();together=true
  }else if(!teaching&&(r.kind==='fight'||r.kind==='elite'&&this.wave<this.waves)&&
      !(this.index===0&&!this.floor)&&!ELITE_IDS.includes(ids[0])){
   // Seed the pair, not the whole room. Preserve variety in the remaining
   // slots and never replace the elite or the introductory enemies.
   const choices=PARTNERS[terrain(r)],pair=choices[((r.seed>>>0)+this.wave)%choices.length];
   const pool=[...new Set([...pair,...ids])];
   ids=[...pool,...ids].slice(0,ids.length);together=true
  }
  if(!this.squad&&!this.floor&&this.index!==0&&r.kind==='fight'&&!teaching){
   // Retain the teaching wave. An elite leads the last group before the first boss.
   if(ids.length<5||stage&&ids.length<6)ids.push(ids.includes(1)?ids.includes(2)?26:2:1);
   if(stage===2&&this.wave===this.waves&&Object.values(r.links).some(i=>this.rooms[i]?.kind==='boss')){
    ids[0]=[8,9,28][(r.seed>>>0)%3]
   }
  }
  if(!this.squad&&!this.floor&&this.index===0&&r.kind==='fight'&&this.wave===1&&this.p.x<=385){
   // The first three silhouettes fit even a narrow portrait view. The melee
   // pair approaches from different sides before the archer opens fire.
   const side=Math.random()<.5?1:-1;
   [[543,16],[492,137],[600,-92]].forEach(([x,y],i)=>{
    const delay=.62+i*.24;
    this.pending.push({x:x+Math.random()*24-12,y:CY+(y+Math.random()*30-15)*side,id:ids[i],delay,original:delay})
   })
  }else ids.forEach((id,i)=>{
   const delay=(r.kind==='boss'?1.15:this.wave===1?.86:.60)+i*.095+(!this.squad&&teaching&&i?.92:0);
   this.spawn(id,delay,together&&i===1?this.pending.at(-1):null)
  });
  if(this.hard&&r.kind!=='boss'&&this.pending.length){
   this.pending[0].charged=true;
   if(this.floor>0&&this.pending.length>4)this.pending.at(-1).charged=true
  }
  if(this.wave>1)this.message('第 '+this.wave+' 波',1.1)
 }
 spawn(id,delay,partner=null){
  let type=FOES[id],pt={x:this.p.x>CX?255:705,y:CY},best=-1;
  if(!BOSS_IDS.includes(id)){
   if(partner){
    // Keep a sight line between the ranged unit and its vanguard, with
    // space to circle each. A crowded edge falls back to normal placement.
    const forward=angle(this.p,partner),side=Math.random()<.5?1:-1;
    for(const spread of [.46,-.53,1.05,-1.19,.03,1.56,-1.64,2.05,-2.14]){
     const a=forward+side*spread,n=136+Math.random()*62;
     const v={x:partner.x+n*Math.cos(a),y:partner.y+n*Math.sin(a)};
     const pad=type.r+13;
     if(v.x<L+pad||v.y<T+pad||v.x>R-pad||v.y>B-pad||this.collision(v.x,v.y,pad))continue;
     if(dist(v,this.p)<280||!this.sight(partner,v,6)||this.pending.some(q=>dist(q,v)<110))continue;
     this.pending.push({...v,id,delay,original:delay});return
    }
   }
   for(let j=0;j<90;j++){
    let point={x:L+60+Math.random()*(ROOM_W-120),y:T+54+Math.random()*(ROOM_H-108)};
    if(this.collision(point.x,point.y,type.r+5))continue;
    let score=Math.min(dist(this.p,point),...this.pending.map(m=>dist(m,point)*2.2));
    if(!this.squad&&this.index!==0&&[1,2,3,5,6,14,16].includes(id)){
     const leader=this.pending[0]||this.enemies[0];
     if(!this.sight(point,this.p,3))score*=.56;
     if(leader&&Math.cos(angle(this.p,point)-angle(this.p,leader))>.55)score*=.6
    }
    if(score>best){pt=point;best=score}if(score>310)break
   }
  }
  const s={...pt,id,delay,original:delay};
  if(BOSS_IDS.includes(id))Sovereigns.of(s).spawn?.(this,s);
  this.pending.push(s)
 }
 createEnemy(s){
  const f=FOES[s.id],boss=BOSS_IDS.includes(s.id);
  let max=Math.ceil(f.hp*(boss?1:1+this.room.depth*.115+this.floor*.37));
  const e={id:s.id,x:s.x,y:s.y,r:f.r,hp:max,max,boss,elite:ELITE_IDS.includes(s.id),speed:f.speed*(boss?1:1+this.floor*.13+this.room.depth*.022),cd:boss?.76:.55+Math.random()*.8,a:0,aim:0,wait:0,burst:0,pattern:0,hit:0,walk:0,slow:0,ice:0,fire:0,volt:0,phase:Math.random()*TAU,kx:0,ky:0};
  if(s.guard){e.guard=true;e.max=e.hp=[175,315,540][this.floor];e.cd=.4}
  if(this.hard){
   e.max=e.hp=Math.round(e.max*(s.charged?1.75:1.3));e.speed*=1.14;
   if(s.charged)e.charged=true
  }
  this.enemies.push(e);if(boss)this.boss=e;this.ring(e,'#ff7972',f.r+10,.3,'arrive')
 }
 victory(){
  let r=this.room;r.clear=true;this.traps=[];this.p.mire=0;this.count++;this.clearDelay=.65;this.gold+=r.kind==='elite'?9:r.kind==='boss'?18:3;
  this.resetBuffer();this.windup=null;
  this.ailments={};this.statusDelay=0;this.bullets=[];this.pending=[];this.hazards=[];this.echoes=[];this.flying=[];this.lure=null;this.casts=[];this.buffs={};this.bots=[];this.p.evade=0;this.p.shield=Math.min(this.p.cap,this.p.shield+this.repair);this.p.skillCD=this.p.dashCD=this.p.double=this.p.combo=this.p.dash=this.p.recover=0;
  this.blades=[];this.p.swing=null;this.mana(Math.ceil(this.maxMana*.36)+this.orbs.reduce((n,o)=>n+o.n,0));this.orbs=[];this.guns.forEach(w=>{w.wait=w.fired=0});
  // The drill already plays its victory cue on the result screen.
  if(!this.duel)this.sound('win');
  this.message(r.kind==='boss'?'首领已击败':'房间已清理',1.3)
 }
 reward(){
  let r=this.room;
  const complete=r.kind==='boss'&&this.floor===THEMES.length-1;
  if(complete&&!this.rooms.some(q=>q.kind==='camp')){this.finish(true);return}
  const elite=r.kind==='elite',boss=r.kind==='boss',trial=r.kind==='trial';
  // Keep the battlefield active after the last wave. Perks wait for a safe
  // moment of the player's choosing, independent of the weapon on the floor.
  if(boss){
   if(!complete)this.notify('unlock',this.floor+1);
   this.placeReward(this.rollWeapon(true,complete?5:this.dropTier(true,false,false)))
  }else if(trial){
   r.flawless=!this.trialHit;
   this.placeReward(this.rollWeapon(true,this.dropTier(false,true,r.flawless)))
  }else if(elite||this.count===1||this.count%3===2){
   this.placeReward(this.rollWeapon(elite,elite?3:this.count===1?2:0))
  }else this.placeReward(null,{coins:3,heal:this.p.hp<=this.p.max*.5&&Math.random()<.35});
  // Count rooms on this floor, so taking branches and saving at the boss
  // cannot create back-to-back extra rolls or penalize a trial detour.
  const roomsWon=this.clearedFloor;
  const perk=!complete&&!trial&&(boss||[1,5].includes(roomsWon));
  if(perk){
   this.readyUps++;this.gainTime=4.2;this.sound('ascend');
   this.ring(this.p,'#ffd166',96,.72,'ascend');this.sparks(this.p,'#fff3a1',20,135)
  }
  const quality=GUNS[r.chests[0].gun]?.q;
  this.message(quality===5?'神话降临 · 血晶宝箱':trial?r.flawless?'无伤试炼成功 · 传说宝箱':'试炼成功 · 武器宝箱':boss?'首领已击败 · 传说宝箱':perk?'强化就绪':'房间已清理',1.45);
  const gate=this.portalFor();
  if(gate){
   this.gateBorn=this.time;
   if(!gate.back){
    this.message(gate.finish?'深渊已净化 · 归营星门已开启':gate.labelCode+' '+gate.name+' · 星门已开启',2.45);
    this.sound('gateOpen')
   }
  }
  this.save();this.notify('room')
 }
 finish(win){this.notify('end',win);this.setMode(win?'win':'dead');this.sound(win?'win':'dead')}
 collision(x,y,r,acrossPit=false){
  return this.blocks.find(b=>b.hp>0&&(!acrossPit||b.tile!=='pit')&&Math.abs(b.x-x)<b.w+r&&Math.abs(b.y-y)<b.h+r)
 }
 move(o,dx,dy,fly=false){
  let x=clamp(o.x+dx,L+o.r,R-o.r),y=clamp(o.y+dy,T+o.r,B-o.r);
  if(!this.collision(x,o.y,o.r,fly))o.x=x;
  if(!this.collision(o.x,y,o.r,fly))o.y=y
 }
 // Preserve intended speed along walls and help straight movement clear a
 // corner. Split dashes into short steps so a narrow box still stops them.
 movePlayer(dx,dy){
  if(this.exploring)return this.travelMove(dx,dy);
  const p=this.p,length=Math.hypot(dx,dy),n=Math.ceil(length/4);
  if(!n)return;
  const sx=dx/n,sy=dy/n,step=length/n;
  for(let i=0;i<n;i++){
   const x=p.x,y=p.y;
   this.move(p,sx,sy);
   const stoppedX=Math.abs(p.x-x)<.001,stoppedY=Math.abs(p.y-y)<.001;
   if(!stoppedX&&!stoppedY)continue;
   const alongX=stoppedY&&(!stoppedX||Math.abs(sy)>Math.abs(sx));
   let tangent=alongX?sx:sy;
   if(Math.abs(tangent)<.08*step){
    const b=this.collision(x+sx,y+sy,p.r);
    if(!b)continue;
    const offset=alongX?x-b.x:y-b.y,edge=(alongX?b.w:b.h)+p.r;
    if(edge-Math.abs(offset)>11)continue;
    tangent=offset;
   }
   const speed=step*Math.sign(tangent);
   const tx=alongX?clamp(x+speed,L+p.r,R-p.r):p.x;
   const ty=alongX?p.y:clamp(y+speed,T+p.r,B-p.r);
   if(!this.collision(tx,ty,p.r)){p.x=tx;p.y=ty}
  }
 }
 sight(a,b,pad=1,acrossPit=pad<=8){
  for(let box of this.blocks){if(box.hp<=0||acrossPit&&box.tile==='pit')continue;
   let low=0,high=1;
   for(let axis of ['x','y']){
    let d=(b[axis]-a[axis])||.00001,k=box[axis]-a[axis],w=(axis==='x'?box.w:box.h)+pad;
    low=Math.max(low,(k-Math.sign(d)*w)/d);high=Math.min(high,(k+Math.sign(d)*w)/d)
   }
   if(low<high)return false;
  }return true
 }
 path(e,fly=false){
  if(this.sight(e,this.p,e.r,fly))return angle(e,this.p);
  const cols=ROOM_W/16,rows=ROOM_H/16;
  // Large elites need wider paths than scouts. Otherwise the cheapest
  // square can sit inside the corner of a pillar for the moving body.
  const pad=Math.max(16,e.r)+.35; // centre a 48-unit elite in a two-tile lane
  const maps=this.grid??=new Map();
  const key=fly?-pad:pad;
  if(!maps.has(key)){
   let h=new Int16Array(cols*rows);h.fill(9999);
   // Rasterize each obstacle once. A deeply stepped outline can contain
   // dozens of spans, so querying the entire list at every tile is costly.
   for(const box of this.blocks){
    if(box.hp<=0||fly&&box.tile==='pit')continue;
    const i0=Math.max(0,Math.floor((box.x-box.w-pad-L)/16)+1),i1=Math.min(cols,Math.ceil((box.x+box.w+pad-L)/16));
    const j0=Math.max(0,Math.floor((box.y-box.h-pad-T)/16)+1),j1=Math.min(rows,Math.ceil((box.y+box.h+pad-T)/16));
    for(let j=j0;j<j1;j++)h.fill(-1,j*cols+i0,j*cols+i1)
   }
   let start=0,min=Infinity;
   const edge=Math.ceil(pad/16);
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const index=j*cols+i;
    if(i<edge||i>cols-edge||j<edge||j>rows-edge){h[index]=-1;continue}
    if(h[index]<0)continue;
    const d=(L+i*16-this.p.x)**2+(T+j*16-this.p.y)**2;
    if(d<min){min=d;start=index}
   }
   let q=[start];h[start]=0;
   for(let j=0;j<q.length;j++)for(let k of [-1,1,-cols,cols]){
    const i=q[j]+k;if(h[i]!==9999||Math.abs(i%cols-q[j]%cols)>1)continue;
    h[i]=h[q[j]]+1;q.push(i)
   }
   maps.set(key,h)
  }
  const grid=maps.get(key);
  let x=Math.round((e.x-L)/16),y=Math.round((e.y-T)/16),best=Infinity,a=angle(e,this.p);
  for(let i=x-2;i<=x+2;i++)for(let j=y-2;j<=y+2;j++){
   let c=grid[i+j*cols],pt={x:L+i*16,y:T+j*16};
   if(i<1||i>=cols-1||j<1||j>=rows-1||c<0||c>=9999||!this.sight(e,pt,e.r-.1,fly))continue;
   let k=c+dist(e,pt)/20;if(k<best){a=angle(e,pt);best=k}
  }return a
 }
 nearest(o,range=9999,exclude=null,visible=false){
  let target=null;for(let e of this.enemies){if(e.hp<=0||e===exclude||e.shielded)continue;let d=dist(e,o);if(d<range&&(!visible||this.sight(o,e))){range=d;target=e}}
  return target
 }

 pop(o,text,color='#fff6b6',size=14){this.effects.push({kind:'text',x:o.x+Math.random()*14-7,y:o.y-(o===this.p?48:o.r||10),text,color,size,life:.6,max:.6})}
 ring(o,color,r,life=.38,kind=r<=52?'glint':'ring',a=0){this.effects.push({kind,x:o.x,y:o.y,color,r,a,life,max:life})}
 sparks(o,color,n=6,power=100){
  for(let i=0;i<n;i++){let a=Math.random()*TAU,s=power*(.3+Math.random());this.effects.push({kind:'dust',x:o.x,y:o.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,color,life:.17+Math.random()*.31,max:.5})}
 }
 link(o,e,color='#87faff',kind='arc'){this.effects.push({kind,x:o.x,y:o.y,x2:e.x,y2:e.y,color,life:.13,max:.13})}
 hurt(o){
  let p=this.p;if(p.iframe>0||this.busy||this.room.clear||this.practice)return;
  this.trialHit=true;
  const harm=o?.damage===2?2:1;
  if(harm===2)this.pop(p,'重弹','#ffba69',17);
  if(p.shield>0){
   p.shield=Math.max(0,p.shield-harm);
   if(!p.shield)this.sound('shatter');
   this.ring(p,'#71e5ff',40,.31,p.shield?'guardHit':'guardBreak',o?.a||0);
   if(!p.shield&&this.hero===5&&!this.buffs.feast){
    this.buffs.feast=true;this.signature();this.erase(p,227);this.ring(p,'#fc8bea',227,.45,'devour');this.pop(p,'噬魂','#ffa0ee',16)
   }
  }else{
   p.hp-=harm;
   if(this.perks.supply&&p.hp>0&&p.hp<=2&&p.suppliedAt!==sector(this.room)){
    p.shield=Math.min(p.cap,p.shield+2);p.suppliedAt=sector(this.room);this.pop(p,'急救','#85feff',16)
   }
  }
  p.recover=p.recoverMax=this.shieldDelay;
  if(o?.statusTick&&Conditions.types[o.statusTick]){
   p.iframe=.3;this.hit=.13;this.shake=Math.max(this.shake,1.1);
   Conditions.burst(this,p,o.statusTick);this.notify('ailment',o.statusTick);
   this.pop(p,Conditions.types[o.statusTick].name+' -1',Conditions.types[o.statusTick].color,14)
  }else{
   p.iframe=.84;this.hit=.34;this.shake=6;this.sound('hurt');
   if(o?.affliction)Conditions.apply(this,o.affliction);
   else this.sparks(p,'#ff7966',8)
  }
  if(p.hp<=0){p.hp=0;this.finish(false)}
 }
 // The physical origin controls shove, cover and counterplay. The visual
 // credit can differ, e.g. a chain arc or the bloom of a planted shell.
 damage(e,d,crit=false,source=null,dot=false,credit=source){
  if(e.hp<=0||e.shielded)return;
  if(this.hero===2&&e.slow>0&&!this.room.clear)this.signature();
  d=Math.max(1,Math.round(d*(crit?2:1)*(e.volt>0?1.22:1)*(this.hero===2&&e.slow>0?1.3:1)*(this.perks.execute&&e.hp<e.max*.35?1.32:1)));
  const hpBefore=e.hp;
  e.hp-=d;e.hit=.066;
  if(e.dummy){
   if(!this.rangeTime)this.rangeTime=this.time;
   this.rangeDmg+=d;this.lastRange=this.time;e.hp=e.max
  }
  if(!dot)this.notify('hit',crit);
  if(!dot)this.noteHit(e,d,crit,source,e.hp<=0,credit);
  // The killing blow replaces the body sound. Keep the real source on a
  // delayed kill, including an unarmed trap or an enemy's own detonation.
  if(!dot||e.hp<=0){
   const death=e.hp<=0;
   this.notify('contact',{id:e.dummy?-1:e.id,side:clamp((e.x-this.p.x)/520,-1,1),
    w:(credit&&Ballistics.idOf(credit))??(death?null:this.held.id),alt:!!credit?.alt,blade:!!credit?.blade,crit,
    ice:e.ice>0,fire:e.fire>0,volt:e.volt>0,echo:death?credit?.echo==='replay':!!credit?.echo,d,seq:this.streak,
    death,hatch:!!e.hatch,elite:!!e.elite,dot})
  }
  if(e.boss&&hpBefore>e.hp)this.mana(100*(hpBefore-Math.max(0,e.hp))/e.max);
  this.damageTotal+=e.dummy?d:hpBefore-Math.max(0,e.hp);this.bestHit=Math.max(this.bestHit,d);
  if(!dot||this.step%5===0){
   const prev=e.label;
   if(prev&&prev.life>.48){
    prev.amount+=d;prev.big=prev.big||crit;prev.text=(prev.big?'! ':'')+prev.amount;
    if(prev.big){prev.color='#ffe579';prev.size=19}
   }else{
    this.pop(e,(crit?'! ':'')+d,crit?'#ffe579':dot?'#ffad62':'#fff',crit?19:14);
    e.label=this.effects.at(-1);e.label.amount=d;e.label.big=crit
   }
  }
  this.sparks(e,crit?'#ffcd55':'#fff2ca',crit?6:2,75);
  if(source&&!e.boss&&!e.dummy){let a=angle(source,e),k=e.elite?20:51;e.kx+=Math.cos(a)*k;e.ky+=Math.sin(a)*k}
  if(e.hp>0)return;
  if(e.hatch){this.sparks(e,'#b6f49a',5,83);return}
  const cash=this.gold;this.kills++;this.chargeOnKill(e);if(e.elite||e.boss)this.gold+=4;else if(this.kills%5===0)this.gold++;
  if(e.charged){
   if(this.kills%2===0)this.gold++;
   if(!e.afterlife){this.bomb(e.x,e.y,77,1.03);this.fireEnemy(e,e.phase,7,0,137,true)}
  }
  if(this.gold>cash)this.effects.push({kind:'coin',x:e.x,y:e.y,life:.55,max:.55});
  this.sparks(e,e.id>=4&&e.id<=7?'#ffa555':'#afe987',7,140);
  if(e.boss){Detonation.emit(this,e,139,'boss');this.shake=11;this.flash=.25;this.sparks(e,'#ffca60',45,270)}
  if(dot)this.effects.push({kind:'fracture',id:e.id,w:(credit&&Ballistics.idOf(credit))??this.held.id,alt:!!credit?.alt,ice:e.ice>0,elite:!!e.elite,boss:!!e.boss,x:e.x,y:e.y,a:angle(this.p,e),r:e.r,color:['#8fefb2','#ff9650','#e9abff'][this.floor],life:.415,max:.415});
  if(this.perks.vamp&&++this.vamp>=(this.hard?34:26)){this.vamp=0;this.heal(1)}
  if(this.perks.death)this.explode(e,36,68,true,credit,'rupture')
 }
 heal(n){const p=this.p;if(p.hp>=p.max)return;p.hp=Math.min(p.max,p.hp+n);this.pop(p,'+'+n,'#76fda5',20);this.sound('coin')}
 explode(o,d,r,team=true,credit=o,style=null){
  r*=team?this.area:1;
  Detonation.explode(this,o,r,team,credit||o,style);
  if(team&&credit&&style!=='chip'&&style!=='rupture'&&o.kind!=='blossom')Synergy.burst(this,o,r,credit);
  this.sparks(o,o.kind==='blossom'?'#ffb9e7':'#ffbc4e',9,150);
  if(team){for(let e of this.enemies)if(e.hp>0&&dist(e,o)<r+e.r)this.damage(e,d,false,o,false,credit)}
  else if(dist(this.p,o)<r+this.p.r)this.hurt(o)
 }
 freeze(e){
  e.slow=1.9;
  if(e.ice>0||e.thaw>this.time)return;
  Conditions.burst(this,e,'frost');
  e.ice=e.boss?.22:e.elite?.38:.95;
  e.thaw=this.time+e.ice+(e.boss?0:e.elite?.85:.3)
 }
 boltLink(o,e,step=0,color='#8cfcff',w=0){
  const delay=step*.047;
  this.effects.push({kind:'fork',x:o.x,y:o.y,x2:e.x,y2:e.y,color,w,step,life:.245+delay,max:.245});
  e.chargedAt=this.time+delay
 }
 chain(e,d,credit=null){
  let last=e,hit=[e];for(let i=0;i<(this.perks.volt?4:2);i++){
   let next=null,best=188;
   for(let t of this.enemies)if(t.hp>0&&!hit.includes(t)&&dist(t,last)<best){best=dist(t,last);next=t}
   if(!next)break;
   if(!i)this.notify('sound','arcRelay');
   hit.push(next);this.boltLink(last,next,i);this.damage(next,d*.66,false,null,false,credit);if(this.perks.volt)next.volt=2.5;last=next
  }
 }
 proc(e,b){
  if(e.hp<=0||e.shielded)return;
  let k=this.perks,w=b.w,crit=b.crit||Math.random()<.08+(k.crit?.16:0)+(w===9?.2:0);
  if(crit&&this.hero===0&&!b.echo&&this.held.id===w&&Math.random()<.5){this.mana(2);this.signature()}
  if(w===7||w===14&&!b.stance||w===28||k.fuse&&Math.random()<.30){e.fire=2.1;e.fireD=Math.max(e.fireD||0,b.dmg*.19,w===28?9:4)}
  if(w===4){if(e.slow>0)this.freeze(e);else e.slow=2}
  if(k.ice&&Math.random()<.25)this.freeze(e);
  if(k.volt&&crit)e.volt=2.5;
  // A recorded shot and a live shot cooperate only if they struck the same enemy.
  let chord=false;
  if(Number.isInteger(w)&&w>=0&&!e.shielded&&b.echo!=='scatter'){
   const trace=b.echo==='replay';
   if(trace)e.lastEcho=this.time;else e.lastPlayer=this.time;
   if(this.time-(trace?e.lastPlayer:e.lastEcho)<.7&&this.time>=(e.resonateAfter||0)){
    chord=true;e.resonateAfter=this.time+.9;
    this.chords++;this.chordUntil=this.time+.72;
    if(k.charge&&this.p.skillCD>0&&this.buffs.refunds<2){
     this.buffs.refunds++;this.p.skillCD=Math.max(0,this.p.skillCD-.5)
    }
    if(k.volley)for(let j=0;j<9;j++){
     const v=this.bullet(e,j*TAU/9,372,20*this.bonus,4,'#8affea',-3,true,.85);
     v.pierce=3;v.ignore=[e];v.fragment=true
    }
    this.ring(e,'#78fff4',e.r+39,.3,'syncHit');this.sparks(e,'#8afffa',9,162);
    this.pop({x:e.x,y:e.y-19,r:e.r},'合击','#83fff5',15);this.sound('chord')
   }
  }
  this.damage(e,b.dmg+(chord?22:0),crit,b);
  if(e.brittle||w>=0&&w<13)Sidearms.hit(this,e,b);
  if(this.hero===7)this.starMark(e,b);
  if(!b.stance){
   if(w>=45&&w<=49)this.shapeHit(e,b);else if(w>=30)this.relicHit(e,b);else if(w>=15)this.hitSpecial(e,b)
  }
  if(b.echo==='scatter')return;
  if((k.arc&&Math.random()<.28)||(w===5&&Math.random()<.35)||(k.volt&&crit))this.chain(e,Math.max(12,b.dmg),b);
  if(k.blast)this.explode(e,b.dmg*.16,36,true,b,'chip');
  if(!b.fragment&&!b.didSplit&&(k.split||w===8)){
   b.didSplit=true;
   let count=w===8?3:2;for(let n=0;n<count;n++){
    let bullet=this.bullet(e,b.a+(n-(count-1)*.5)*.85,376,b.dmg*(w===8?.5:.34),3,'#fdeea7',-1,true,.75);
    bullet.ignore=[e];bullet.fragment=true
   }
  }
 }
 bullet(o,a,s,dmg,r,color,w,friend,life=2){
  // Explosive shells and traps must resolve at the first point of contact.
  const ballistic=friend&&![-2,-7,10,11,19,25,52,53].includes(w);
  let b={x:o.x,y:o.y,a,s,dmg,r,color,w,friend,life,ignore:[],pierce:ballistic&&this.perks.pierce?2:0,bounce:ballistic&&w!==20&&this.perks.bounce?2:0};
  if(!friend&&o.id!=null){
   // Slim arrow, seed, fire or star. The decorative tail has no hitbox.
   b.motif=[1,2,21,32].includes(o.id)?1:[0,3,8,11,20,27,28].includes(o.id)?2:
    [4,5,6,7,10,12,22,23,29,30,31].includes(o.id)?3:[13,14,15,16,17,18,19,24,25,33,34].includes(o.id)?4:0
  }
  if(!friend&&typeof Ordnance!=='undefined')Ordnance.arm(this,b,o);
  this.bullets.push(b);return b
 }
 impact(b){
  if(b.fuse)Sidearms.anchor(this,b);
  if(b.w===10)this.hazards.push(Ballistics.stamp({x:b.x,y:b.y,r:113*this.area,life:1.85,max:1.85,kind:'void',dmg:b.dmg,cd:0},b));
  if(b.w===11){
   this.explode(b,b.dmg*.86,83);for(let i=-1;i<=1;i++){
    let m=this.bullet(b,b.a+i*1.15,322,b.dmg*.53,4,'#ffa658',-2,true,.92);m.tracer=11;m.echo=b.echo;m.seek=true;m.fragment=true
   }
  }
  if(b.w===-7)this.starburst(b);
  if(b.w===-2)this.explode(b,b.dmg*.65,51);
  if(b.w>=45&&b.w<=49)this.shapeEnd(b);else if(b.w>=30)this.relicEnd(b);else if(b.w>=15)this.landSpecial(b)
 }
 breakBox(box,dmg){
  box.hp-=dmg;if(box.hp>0)return;
  this.sparks(box,'#da864a',14);this.sound('box');this.grid=null;this.gold++;
  if(Math.random()<.12&&this.p.hp<this.p.max)this.heal(1);else this.pop(box,'+1','#ffe06a')
 }
 tickBullet(b,dt){
  if(b.w===120||b.w===121||b.w===122)return Conductors.step(this,b,dt);
  if(b.still>0&&!b.friend){b.still-=dt;return}
  if(b.arcFrost||b.swarm)Sidearms.travel(b,dt);
  if(b.w>=30)this.relicTick(b,dt);
  b.life-=dt;
  if(b.returning){this.returnBlade(b,dt);if(b.life<=0)return}
  if(b.seek){
   let e=this.nearest(b,b.hunt?815:400,b.ignore[0],true);if(e){let a=angle(b,e)-b.a,turn=dt*(b.hunt?12.5:6);b.a+=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-turn,turn)}
  }
  const delta=!b.friend&&this.frosted(b)?dt*.28:dt;
  if(!b.friend&&typeof Ordnance!=='undefined')Ordnance.fly(b,delta);
  const path=b.friend?Ballistics.course(b,delta):null;
  const advance=path??delta*b.s;
  let n=Math.ceil(advance/5);
  for(let j=0;j<n;j++){
   const x=b.x,y=b.y;
   const dir=b.vane??b.a;
   b.x+=Math.cos(dir)*advance/n;b.y+=Math.sin(dir)*advance/n;
   let box=this.collision(b.x,b.y,b.r,true),wall=b.x<L||b.x>R||b.y<T||b.y>B;
   if(b.air&&box?.tile!=='rim')box=null;
   if(box||wall){
    if(b.w===89)b.wall=wall||box?.box;
    if(box?.box&&b.friend)this.breakBox(box,b.dmg);
    if(wall&&b.friend)this.searchWall(b);
    if(b.returning&&!b.back){b.x=x;b.y=y;b.timeOut=0;this.returnBlade(b,0);break}
    if(b.bounce>0){
     if(b.arcFrost)b.arcFrost=null;
     if(b.swarm){b.swarm=0;b.seek=true;b.hunt=true}
     if(b.w===86){b.s=Math.min(1140,b.s*1.22);b.ignore=[];this.ring(b,b.color,26,.18)}
     if(b.w===39){b.ignore=[];this.ring(b,b.color,48,.26)}
     if(b.w===18){b.dmg*=1.18;b.ignore=[]}
     b.straight=true;b.vane=null;b.bounce--;b.a=b.x<L||b.x>R||this.collision(b.x,y,b.r,true)?Math.PI-b.a:-b.a;
     b.x=x;b.y=y;this.sparks(b,b.color,3);continue
    }
    this.sparks(b,b.color,3,50);b.life=0;break
   }
   if(this.boss?.hp>0&&Sovereigns.of(this.boss).intercept?.(this,b))return;
   if(!b.friend&&this.buffs.remains?.length&&Aftermath.block(this,b))return;
   if(b.rime&&(b.furrow-=b.s*delta/n)<=0){b.furrow+=78;Drawshot.frost(this,b)}
   if(!b.friend&&(this.buffs.fireline&&this.blockWire(b)||this.intercept(b)))return;
   if(b.friend){
    for(let e of this.enemies){
     if(e.hp<=0||e.shielded||b.ignore.includes(e)||dist(e,b)>b.r+e.r)continue;
     this.proc(e,b);b.ignore.push(e);
     if(b.pierce--<=0){b.life=0;break}
    }
   }else if(b.trapDart){if(Terrain.strikeDart(this,b))return}
   else if(dist(this.p,b)<this.p.r+b.r-2){this.hurt(b);b.life=0}
   if(b.life<=0)break
  }
  if(b.life<=0){
   if(b.rime&&b.count===0)Drawshot.frost(this,b);
   this.impact(b)
  }
 }
 searchWall(b){
  let r=this.room;
  for(let d in r.links){
   let [x,y]=DOORS[d];if(this.rooms[r.links[d]]?.kind==='secret'&&!this.visible(d)&&Math.hypot(x-b.x,y-b.y)<48){r.revealed=true;this.message('发现密室');this.sound('reward');this.notify('room');this.save()}
  }
 }
 reflect(o,r,a=null){
  for(let b of this.bullets)if(!b.friend&&b.life>0&&dist(b,o)<r&&(a==null||Math.cos(angle(o,b)-a)>-.12)){
   this.blocked();b.friend=true;b.a+=Math.PI;b.color='#70ffff';b.dmg=40*this.bonus;b.s=460;b.life=2;this.sparks(b,'#82fff8',4)
  }
 }
 shoot(o,a,id,mult,crit=false,echo=false,third=false,alt=false,power=1,accent=0,phaseIndex=null){
  const w=armOf(id,alt),k=this.perks,d=w.dmg*mult*(w.charge?.26+.74*power**1.42:1);
  if(id===13){const target=this.nearest(o,1300,null,true);if(target)a=angle(o,target)}
  if(!echo){const phase=phaseIndex??this.buffs['cycle'+id]??(id===102&&!alt?0:Math.max(0,(this.held.fired||1)-1));this.notify('shot',{id,alt,step:phase,power});this.p.shake=.11;this.shake=Math.max(this.shake,[2,5,9,11,20,22,25,29,43,45,49,69].includes(id)?2.7:.85)}
  Ballistics.release(this,o,a,id,alt,power,third,echo,accent);
  if(!w.mag)return Stances.fire(this,o,a,id,mult,crit,echo,third,power,accent);
  if(id===16||id===25||id===46)return Drawshot.launch(this,o,a,id,mult,crit,echo,power);
  if(id>=47&&id<=49)return this.shapeAttack(o,a,id,d,crit,echo,alt,power);
  if(id===120||id===121||id===122)return Conductors.fire(this,o,a,id,d,crit,echo);
  if(id>=30)return this.fireRelic(o,a,id,d,crit,echo,third,alt,power);
  if(id>=15)return this.shootSpecial(o,a,id,d,crit,echo);
  const n=w.count,series={id,a};
  if(id===2)series.hits=new Map();
  if(id===5)series.pairs=[];
  let side=k.twin?1:0;
  for(let i=-side;i<n+side;i++){
   let dmg=d*((i<0||i>=n)?.33:1),ang=a+(i-(n-1)/2)*(n===1?.19:id===12?.34:n===2?.135:.111);
   if(id===2)ang+=(Math.random()-.5)*.047;
   if(id===3)ang+=(Math.random()-.5)*(accent?.013:.063);
   const color=echo?'#46ffff':(['#ffc961','#a7f8ff','#ffb04d','#ffe96a','#8feaff','#64cfff','#64f3ee','#ff7846','#cca1ff','#fff8ac','#c582ff','#ff9253','#92ffa2','#b371ff','#ffbe54'][id]);
   if(id===13){
    let end={x:o.x,y:o.y},dx=Math.cos(ang),dy=Math.sin(ang);
    for(let m=0;m<281;m++){end.x+=dx*5;end.y+=dy*5;
     let box=this.collision(end.x,end.y,1);if(box){if(box.box)this.breakBox(box,dmg);break}
     if(end.x<L||end.x>R||end.y<T||end.y>B)break
    }
    this.link(o,end,color,'laser');
    Object.assign(this.effects.at(-1),{w:id,a:ang,echo,length:dist(o,end)});
    const ray={x:o.x,y:o.y,dmg,w:id,crit,echo,a:ang},lineHits=[],length=dist(o,end);
    for(let e of this.foes){
     const x=e.x-o.x,y=e.y-o.y,t=dx*x+dy*y;
     if(t>=0&&t<=length+e.r&&Math.abs(x*dy-y*dx)<e.r+4)lineHits.push({e,t})
    }
    lineHits.sort((a,b)=>a.t-b.t);
    if(this.boss?.hp>0)Sovereigns.of(this.boss).ray?.(this,o,end,ray);
    for(const hit of lineHits)this.proc(hit.e,ray)
    this.searchWall(end);continue
   }
   const speed=this.projectileSpeed(id);
   const b=this.bullet(o,ang,speed,dmg,id===10?9:id===11?6:3.8,color,id,true,id===10?.66:1.92);
   b.pellet=i-(n-1)*.5;b.echo=echo;b.crit=crit;if(id===9)b.pierce+=7;if(id===12)b.seek=i!==0&&i!==2;
   if(w.mag&&!this.enemies.some(e=>dist(e,o)<e.r+20)&&this.sight(o,{x:o.x+Math.cos(a)*18,y:o.y+Math.sin(a)*18},b.r)){b.x+=Math.cos(a)*18;b.y+=Math.sin(a)*18}
   Sidearms.configure(this,b,series,i,i<0||i>=n,accent)
  }
 }
 swap(){
  this.held.wait=this.p.wait;this.p.swing=null;this.windup=null;
  this.slot=1-this.slot;
  this.p.wait=Math.max(this.held.wait||0,.05);
  this.p.chain=this.p.shake=this.buffer.fire=0;this.sound('swap')
 }
 bash(){
  const p=this.p;
  if(p.bash>0)return;
  const near=this.enemies.filter(e=>e.hp>0&&!e.shielded&&dist(p,e)<e.r+37&&this.sight(p,e));
  if(!near.length)return;
  p.bash=.46;
  this.sound('blade');this.ring(p,'#fff2be',54,.17,'spin',p.a);
  for(let e of near){
   const a=angle(p,e),force=e.boss?0:e.elite?85:220;
   this.damage(e,13*this.bonus,false,p);
   e.kx+=Math.cos(a)*force;e.ky+=Math.sin(a)*force
  }
  for(let b of this.bullets)if(!b.friend&&dist(b,p)<49){b.life=0;this.sparks(b,'#ffca83',4)}
 }
 attack(power=1,sites=null){
  let p=this.p,w=this.weapon,k=this.perks,g=this.held;
  if(p.wait>1e-6)return;
  const stock=Quiver.state(this,g);
  if(stock&&!stock.n)return;
  this.buffer.fire=0;
  const debit=w.charge?Math.ceil(w.mana*(.3+.7*power)):w.mana;
  if(!this.room.clear&&!this.practice&&debit){
   if(p.mana+1e-6<debit){
    this.frame.shot={id:w.id,a:p.a,emergency:true,assisted:this.frame.assisted};
    this.emergency();return
   }
   this.mana(-debit);p.spent=.72
  }
  p.shots++;g.fired=(g.fired||0)+1;
  const third=g.fired%3===0;
  let crit=w.id===0&&g.fired%6===0||p.evade>0||k.opening&&(w.mag?(g.fired===1||g.fired%6===0):third),a=p.a;
  p.wait=(Quiver.spend(g)||w.delay)/(this.buffs.wind>0?1.4:1)/(k.haste?1.22:1)/(w.id===3?1+Math.min(.45,p.chain*.5):1);
  if(w.id===98&&this.buffs.caught>=this.time){p.wait*=.82;this.buffs.caught=0}
  const accent=Sidearms.accent(this,w.id,g);
  this.frame.shot={id:w.id,a,crit,third,alt:!!g.alt,power,double:p.double>0,assisted:this.frame.assisted};
  if(accent)this.frame.shot.accent=accent;
  if(sites)this.frame.shot.sites=sites;
  Synergy.before(this,this.frame.shot);
  this.shoot(p,a,w.id,this.bonus,crit,false,third,!!g.alt,power,accent);
  Synergy.attack(this,this.frame.shot);
  if([0,2,3,5,9].includes(w.id))this.effects.push({kind:'shell',x:p.x+Math.cos(a)*9,y:p.y-2,vx:-Math.sign(Math.cos(a))*49,vy:-109,life:.5,max:.5});
  if(p.double>0)this.shoot(p,a+(Math.random()-.5)*.12,w.id,this.bonus*.9,crit,true,third,!!g.alt,power,accent);
  if(k.wave&&p.wave<=0){let b=this.bullet(p,a,440,26*this.bonus,11,'#b6fcff',6,true);b.pierce=9;p.wave=.6}

 }
 skill(a){
  const p=this.p,k=this.perks;
  if(p.skillCD>0||this.room.clear||!Quiver.allowed(this))return;
  p.skillCD=this.skillTime;this.buffs.refunds=0;p.iframe=Math.max(.4,p.iframe);
  this.sparks(p,HEROES[this.hero].color,7,116);
  let rec=this.history.slice(-180);
  if(!rec.length)rec=[{x:p.x,y:p.y,a:p.a,id:this.held.id,alt:!!this.held.alt}];
  let silent=!rec.some(f=>f.shot);
  for(let offset of k.many?[-1,0,1]:[0]){
   this.echoes.push({x:p.x,y:p.y,a:p.a,rec,offset,initialChords:this.chords,idx:0,silent,id:this.held.id,cycles:k.long?2:1,walk:0})
  }
  if(k.turret)this.bots.push({x:p.x,y:p.y,cd:0,life:7,a});
  this.castActive(a);
  Synergy.cast(this,a)
 }
 echoAim(z,shot){
  // Keep manually placed shots exact. For a recorded lock, allow a small
  // correction for motion during the replay delay, never through a wall.
  if(!shot.assisted)return shot.a;
  let best=Infinity,dir=shot.a;
  for(let e of this.enemies){
   if(e.hp<=0||e.shielded)continue;
   const a=angle(z,e),d=dist(z,e),turn=Math.abs(Math.atan2(Math.sin(a-shot.a),Math.cos(a-shot.a)));
   const cost=turn+d*.00047;
   if(turn>.43+Math.atan2(e.r,Math.max(28,d))||cost>=best||!this.sight(z,e,shot.id===10?9:4))continue;
   best=cost;dir=a
  }
  return dir
 }
 tickEchoes(dt){
  for(let z of this.echoes){
   let f=z.rec[Math.min(z.idx,z.rec.length-1)];
   z.x=clamp(f.x+z.offset*32,L+10,R-10);z.y=clamp(f.y-z.offset*26,T+10,B-10);
   if(this.collision(z.x,z.y,5)){z.x=f.x;z.y=f.y}
   if(!(z.shake>0))z.a=f.a;z.id=f.id;z.alt=f.alt;z.walk=f.walk||0;
   if(!z.offset&&dist(z,this.p)<24){
    for(let [dx,dy] of [[-22,-24],[22,-24],[-22,24],[22,24]])if(!this.collision(f.x+dx,f.y+dy,7)&&f.x+dx>L&&f.x+dx<R&&f.y+dy>T&&f.y+dy<B){z.x=f.x+dx;z.y=f.y+dy;break}
   }
   if(!(this.step%4))this.sparks(z,'#64fdf4',1,47);
   let shot=f.shot;
   if(z.silent&&this.step>=(z.nextShot||0)){
    const e=this.nearest(z,1400,null,true),w=armOf(z.id,z.alt),power=w.charge?.6:1;
    if(e){
     const gap=Math.max(18,Math.ceil(60*(w.delay+(w.charge||0)*power)));
     z.nextShot=this.step+gap;
     shot={id:z.id,a:angle(z,e),alt:z.alt,power}
    }else z.nextShot=this.step+4
   }
   z.shake=Math.max(0,(z.shake||0)-dt);
   if(shot){
    z.shake=.105;let power=(this.perks.copy?.9:.65)*this.allyPower*this.bonus*(this.perks.many?.46:1)*(z.repeated?.55:1);
    z.a=this.echoAim(z,shot);
    if(shot.emergency){
     const v=this.bullet(z,z.a,650,13*power,4,'#73ebe8',-6,true,1.95);v.fragment=true;v.echo='replay'
    }else{
     this.shoot(z,z.a,shot.id,power,shot.crit,'replay',shot.third,shot.alt,shot.power,shot.accent);
     if(shot.double)this.shoot(z,z.a+.05,shot.id,power*.9,shot.crit,'replay',shot.third,shot.alt,shot.power,shot.accent);
     if(this.perks.reverse)this.shoot(z,z.a+Math.PI,shot.id,power,shot.crit,'replay',shot.third,shot.alt,shot.power)
    }
   }
   if(++z.idx>=(z.silent?180:z.rec.length)){z.idx=0;z.cycles--;z.repeated=true;
    if(!z.cycles){if(this.perks.relay&&!z.offset&&this.chords>=z.initialChords+(this.hard?2:1))this.restoreShield(1);this.sparks(z,'#74fffd',12);if(this.perks.bomb)this.explode(z,125*this.allyPower,115)}
   }
  }
  this.echoes=this.echoes.filter(z=>z.cycles);
  if(this.perks.drone&&!this.bots.some(b=>b.drone))this.bots.push({drone:true,life:Infinity,cd:0});
  for(let bot of this.bots){
   bot.life-=dt;bot.cd-=dt;
   if(bot.spirit){bot.x=this.p.x+Math.cos(this.time*3+bot.phase)*37;bot.y=this.p.y-14+Math.sin(this.time*3+bot.phase)*28;Synergy.spirit(this,bot)}
   if(bot.drone){bot.x=this.p.x+Math.cos(this.time*2)*28;bot.y=this.p.y-30+Math.sin(this.time*2)*12}
   let target=this.nearest(bot,570,null,true);
   if(target&&bot.cd<=0){bot.cd=bot.drone?.52:bot.spirit?.39:bot.heavy?.29:.24;bot.a=angle(bot,target);
    if(Synergy.bot(this,bot,target))continue;
    this.bullet(bot,bot.a,492,(bot.heavy?20:bot.spirit?18:14)*this.allyPower,4,bot.heavy?'#ffbc5c':bot.spirit?'#91ff88':'#6afee6',-3,true)}
  }
  this.bots=this.bots.filter(o=>o.life>0)
 }

 fireEnemy(e,a,count=1,spread=0,s=164,ring=false){
  for(let j=0;j<count;j++){
   let dir=ring?a+TAU*j/count:a+(j-(count-1)/2)*spread;
   this.bullet(e,dir,s*(this.hard?1.14:1),1,e.boss?6.5:5.6,e.id===3?'#ff6da4':'#ff594a',null,false,5.5)
  }
  this.sound('foe')
 }
 bomb(x,y,r,life){this.hazards.push({x:clamp(x,L+12,R-12),y:clamp(y,T+12,B-12),r,life,max:life,kind:'bomb'})}
 enemyGoal(e){return !e.elite&&!e.boss&&this.lure&&dist(e,this.lure)<330?this.lure:this.p}
 tickHazards(dt){
  if(this.hazards.length)this.relicFields(dt);
  const hazards=this.hazards;
  for(let o of hazards){
   if(hazards!==this.hazards)break;
   o.life-=dt;
   if(o.kind==='beam'){if(o.life>0)this.beamContact(o)}else if(o.kind==='void'){
    if(o.eclipse&&o.caught<4){
     for(const shot of this.bullets){
      if(shot.friend||shot.life<=0||dist(o,shot)>o.r+shot.r||!this.sight(o,shot))continue;
      shot.life=0;this.link(shot,o,'#ffc971');this.sparks(shot,'#e5aeff',3);
      if(++o.caught===4)break
     }
    }
    o.cd-=dt;
    for(let e of this.enemies)if(e.hp>0&&dist(o,e)<o.r+e.r){
     let a=angle(e,o);if(!e.boss&&!e.dummy)this.move(e,Math.cos(a)*dt*145,Math.sin(a)*dt*145);
     if(o.cd<=0)this.damage(e,o.dmg*.66,false,null,true,o)
    }
    if(o.cd<=0)o.cd=.23
   }else if(o.life<=0){
    if(o.kind==='bomb')this.explode(o,1,o.r,false);
    else if(o.source?.hp>0&&o.kind==='volley')this.fireEnemy(o,o.a,14,0,142*o.mult,true);
    else if(o.source?.hp>0&&o.kind==='fan')this.fireEnemy(o,o.a,6,.22,199*o.mult)
   }
  }
  this.hazards=this.hazards.filter(o=>o.life>0)
 }
 playerTick(dt,input){
  const p=this.p,k=this.perks,q=this.buffer;
  for(let key of ['dashCD','skillCD','wait','iframe','double','shake','wave','bash','parry','evade','morph'])p[key]=Math.max(0,p[key]-dt);
  if(p.shield<p.cap&&!this.room.clear){
   p.recover=Math.max(0,p.recover-dt);
   if(p.recover<1e-6){
    p.shield++;p.recoverMax=3;p.recover=p.shield<p.cap?p.recoverMax:0;
    this.ring(p,'#72dfff',34,.43,'guardUp');this.pop(p,'+1','#6fd6ff',15);this.sound('coin')
   }
  }
  this.tickSpirit(dt);
  if(input.swap)this.swap();
  if(input.reload){
   const cured=Conditions.clear(this,'poison','解毒');
   if(!cured||p.focusCD<=0&&p.mana<this.maxMana)this.recoverMana();
   else this.sound('focus')
  }
  if(input.use&&!this.room.clear)this.switchForm();
  // Accept a tap immediately before a cooldown ends. A held trigger must
  // not buffer a stray shot after the user releases it.
  q.skill=input.skill?.16:Math.max(0,q.skill-dt);
  q.dash=input.dash?.14:Math.max(0,q.dash-dt);
  q.fire=input.fire&&input.heldFire!==false&&!q.held?.135:Math.max(0,q.fire-dt);
  // Track the physical trigger separately from automatic fire. A release
  // still recalls a fan even while auto-aim continues firing at a target.
  q.held=!!(input.heldFire??input.fire);
  let amount=Math.min(1,Math.hypot(input.x,input.y)),moving=amount>.045,a=moving?Math.atan2(input.y,input.x):p.a;
  if(input.lockTarget&&(input.lockTarget.hp??1)>0&&!input.lockTarget.shielded)p.a=angle(p,input.lockTarget);
  else if(input.auto){
   let target=this.nearest(p,1300,null,true)||this.nearest(p);
   if(target)p.a=angle(p,target);else if(moving)p.a=a
  }else if(Number.isFinite(input.aim))p.a=input.aim;
  if(!moving)a=p.a;
  if(q.skill>0&&p.skillCD<=1e-6&&!this.room.clear){q.skill=0;p.skillCD=0;this.skill(a)}
  if(q.dash>0&&p.dashCD<=1e-6&&p.dash<=0){
   Sidearms.dash(this,p);
   q.dash=0;p.dash=.15;p.dashA=a;p.dashCD=this.dashTime;p.iframe=Math.max(.3,p.iframe);
   this.sound('dash');this.ring(p,'#e1f9ff',32,.23,'dashCut',a);
   if(this.hero===4){p.evade=.7;this.signature()}
   if(k.blink&&!this.room.clear)this.lure={x:p.x,y:p.y,a:p.a,r:12,life:1.15};
   if(k.parry){
    this.reflect(p,110);this.ring(p,'#7cefff',110,.38,'parryWake',a);
    for(let e of this.enemies)if(dist(e,p)<115)this.damage(e,24,false,p)
   }
  }
  if(p.dash>0){
   const stride=Math.min(dt,p.dash)*(p.combo>0?688:775);
   p.dash=Math.max(0,p.dash-dt);this.movePlayer(Math.cos(p.dashA)*stride,Math.sin(p.dashA)*stride);
   this.sparks(p,'#9cfaff',2,72);if(k.parry)this.reflect(p,72)
  }else if(moving){
   let speed=(this.exploring?(this.inPassage>=0?394:314):226)*(k.speed?1.22:1)*(this.hero===4?1.1:1)*(p.mire>0||this.ailments.frost?.life>0?.72:1)*dt*amount,x=p.x,y=p.y;
   this.movePlayer(Math.cos(a)*speed,Math.sin(a)*speed);
   p.walk+=Math.hypot(p.x-x,p.y-y)*.077
  }else p.walk=0;
  if(p.combo>0){
   p.combo-=dt;p.comboTick-=dt;
   if(p.comboTick<=0){p.comboTick=.17;this.slash(p,p.a,98*this.area,38*this.bonus,false,true);this.sound('blade')}
  }
  this.frame={x:p.x,y:p.y,a:p.a,id:this.held.id,alt:!!this.held.alt,walk:p.walk,assisted:!!(input.lockTarget||input.auto)};

  if(this.chargeInput(input,dt))p.chain=0;
  else if((input.fire||q.fire>0)&&this.inPassage<0){
   p.chain+=dt;
   // Save half a ready volley when the game pulls the trigger. Physical
   // triggers, including a queued tap, can always spend the last item.
   const keep=input.heldFire===false&&q.fire<=0&&!p.skillCD&&Quiver.special(this)&&Quiver.state(this);
   if(!keep||keep.n>Math.floor(keep.cap/2))this.attack()
  }else p.chain=0;
  this.history.push(this.frame);if(this.history.length>180)this.history.shift()
 }
 tick(dt,input){
  if(this.busy)return;
  this.step++;this.time+=dt;this.elapsed+=dt;this.shake=Math.max(0,this.shake-dt*22);this.hit=Math.max(0,this.hit-dt);this.flash=Math.max(0,this.flash-dt);this.transition=Math.max(0,this.transition-dt*1.8);
  this.noteTime-=dt;this.pathTimer-=dt;
  if(this.pathTimer<=0){this.grid=null;this.pathTimer=.25}
  for(let fx of this.effects){fx.life-=dt;if(fx.kind==='shell'){fx.x+=fx.vx*dt;fx.vy+=530*dt;fx.y+=fx.vy*dt}else if(fx.kind==='dust'){fx.x+=fx.vx*dt;fx.y+=fx.vy*dt;fx.vx*=.94;fx.vy*=.94}else if(fx.kind==='text'||fx.kind==='coin')fx.y-=dt*46}
  this.effects=this.effects.filter(f=>f.life>0).slice(-350);
  if(this.clearDelay>0){
   this.playerTick(dt,{...input,fire:false,skill:false});
   this.clearDelay=Math.max(0,this.clearDelay-dt);
   if(this.clearDelay<1e-6){this.clearDelay=0;this.reward()}
   return
  }
  if(this.exploring)input=this.steering(input,dt);
  this.playerTick(dt,input);
  Conditions.tick(this,dt);if(this.busy)return;
  Conductors.tick(this);Synergy.tick(this,dt);
  this.tickEchoes(dt);Stances.tick(this,dt);this.tickAbilities(dt);this.tickHazards(dt);
  if(this.buffs.remains?.length)Aftermath.tick(this,dt);
  if(this.busy)return;
  Terrain.tick(this,dt);
  for(let b of this.bullets.slice()){if(this.busy)return;if(b.life>0&&(!this.blades.length||!this.intercept(b)))this.tickBullet(b,dt)}
  this.bullets=this.bullets.filter(b=>b.life>0);
  Sidearms.tick(this);
  const r=this.room;
  if(r.clear){this.explore(input);return}
  for(let s of this.pending){s.delay-=dt;if(s.delay<=0)this.createEnemy(s)}
  this.pending=this.pending.filter(s=>s.delay>0);
  for(let e of this.enemies){if(this.busy)return;this.enemyTick(e,dt)}
  this.enemies=this.enemies.filter(e=>e.hp>0);
  // Let the last survivor fight alongside the next group. Each arrival is
  // still announced at its actual position, and leftover hazards resolve.
  if(!this.busy&&!this.pending.length&&this.wave<this.waves&&this.enemies.length===1&&
     !this.squad&&this.index!==0&&r.kind==='fight'&&!this.enemies[0].elite&&!this.enemies[0].hatch&&!Aftermath.holds(this)){
   this.startWave();this.message('增援 · 第 '+this.wave+' 波',.86)
  }
  if(!this.busy&&!this.pending.length&&!this.enemies.length&&!Aftermath.holds(this)){if(this.wave<this.waves)this.startWave();else this.victory()}
 }
}
