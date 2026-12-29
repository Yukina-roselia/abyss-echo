'use strict';
// Continuous exploration. Local coordinates are rebased only after the entire character
// has passed the next threshold. The camera and scenery always use global positions.
class Expedition extends Treasure{
 get activeSkill(){return Quiver.special(this)?Quiver.scatter:HEROES[this.hero].skills[this.variant||0]}
 get levelRooms(){return this.rooms.filter(r=>sector(r)===sector(this.room))}
 get clearedFloor(){return this.rooms.filter(r=>r.floor===this.floor&&r.clear&&(r.kind==='fight'||r.kind==='elite')).length}
 get exploring(){return this.room.clear&&this.clearDelay<=0}
 get inPassage(){
  if(!this.exploring)return -1;
  const {x,y,r}=this.p;
  return x>R-r?0:y>B-r?1:x<L+r?2:y<T+r?3:-1
 }
 get nextRegion(){return this.rooms[Object.values(this.room.links).find(id=>sector(this.rooms[id])>sector(this.room))]}
 get gateAge(){return this.gateBorn==null?5:Math.max(0,this.time-this.gateBorn)}
 // The graph still connects consecutive levels, including old saves. A portal
 // is a room object, never a walkable strip of floor between those nodes.
 portalFor(r=this.room){
  if(!r?.clear||this.duel||(!r.keeper&&r.kind!=='boss')||sector(r)!==sector(this.room))return null;
  const finish=r.kind==='boss'&&r.floor===2;
  const links=finish?{0:this.rooms.find(o=>o.kind==='camp')?.id}:r.links;
  for(const k in links){
   const n=this.rooms[links[k]];
   if(!n||!isThreshold(n,r))continue;
   if(!finish&&(n.kind!=='landing'||sector(n)!==sector(r)+1))continue;
   const d=+k,[x,y]=DOORS[d],[u,v]=DIRS[d];
   const gate={kind:'stairs',id:n.id,d,x:x-u*108,y:y-v*108,floor:n.floor,biome:terrain(n),labelCode:chapter(n),name:regionName(n),finish,back:false};
   // Legacy loot can already occupy the new threshold. Keep it exactly where
   // it was and offset the arch, even after its chest has been opened.
   if(r.chests?.some(b=>dist(gate,b)<115||b.drop&&dist(gate,b.drop)<103)){
    const blocks=r===this.room?this.blocks:roomBlocks(r);
    for(const offset of [154,-154,196,-196]){
     const q={...gate,x:gate.x-v*offset,y:gate.y+u*offset};
     if(!blocks?.some(o=>o.hp>0&&dist(q,o)<73)&&!r.chests.some(b=>dist(q,b)<110||b.drop&&dist(q,b.drop)<103))return q
    }
   }
   return gate
  }
  return null
 }
 passage(d){return this.visible(d)&&!isThreshold(this.room,this.rooms[this.room.links[d]])}
 get practice(){return this.room.kind==='range'}
 get approach(){return this.exploring&&this.inPassage<0&&!!this.interaction}
 visible(d,r=this.room){
  const n=this.rooms[r.links[d]];
  return !!n&&sector(n)>=sector(r)&&(n.kind!=='secret'||n.visited||r.revealed)
 }
 canGo(id){
  if(!this.exploring||this.mode==='warp'||!this.rooms[id])return false;
  if(isThreshold(this.rooms[id],this.room))return this.portalFor()?.id===id;
  return this.rooms[id].clear&&this.rooms[id].visited||Object.keys(this.room.links).some(k=>this.room.links[k]===id&&this.visible(k))
 }
 // Fast travel exists only for visited, safe rooms. A frontier marker is a request
 // to follow a path; tapping the stick or a movement key immediately cancels it.
 navigate(id){
  if(id===this.index||!this.canGo(id)||this.busy&&this.mode!=='map')return;
  if(isThreshold(this.rooms[id],this.room))return this.walkTo(id);
  if(this.rooms[id].clear)return this.go(id);
  this.walkTo(id)
 }
 walkTo(id){
  if(!this.canGo(id)||this.busy&&this.mode!=='map')return;
  const d=DIRS.findIndex((_,i)=>this.room.links[i]===id);
  if(isThreshold(this.rooms[id],this.room)){
   const gate=this.portalFor();
   if(!gate||gate.id!==id)return;
   if(this.mode==='map')this.setMode('play');
   if(this.inPassage<0)return this.openThing(gate);
   const i=this.inPassage,[gx,gy]=DOORS[i],[dx,dy]=DIRS[i];
   const first={x:gx-25*dx,y:gy-25*dy},route=this.trace(first,gate);
   if(route)this.route={id:this.index,steps:[first,...route],goal:gate,ttl:12};
   this.p.dash=0;return
  }
  if(d<0)return;
  const [x,y]=DOORS[d],[u,v]=DIRS[d];
  let start=this.p,steps=[];
  if(this.inPassage!==-1){
   const i=this.inPassage;
   if(i!==d){
    const [a,b]=DOORS[i],[s,t]=DIRS[i];
    start={x:a-25*s,y:b-25*t};steps.push(start)
   }
  }
  if(this.inPassage!==d){
   const gate={x:x-u*23,y:y-v*23};
   let path=this.trace(start,gate);
   if(!path){this.message('先绕开眼前的障碍');return}
   steps.push(...path)
  }
  steps.push({x:x+u*(BRIDGE+34),y:y+v*(BRIDGE+34)});
  this.route={id,d,steps,ttl:12};this.p.dash=0;
  if(this.mode!=='play')this.setMode('play')
 }
 trace(a,b){
  const pad=this.p.r;
  if(this.sight(a,b,pad-.01))return [b];
  // Visibility graph around the outside corners. Extra points at doors allow
  // a clean turn when the player starts flush against a pillar or the wall.
  const nodes=[a,b];
  for(let o of this.blocks)if(o.hp>0)for(let sx of [-1,1])for(let sy of [-1,1]){
   const x=o.x+sx*(o.w+15),y=o.y+sy*(o.h+15);
   if(x>=L+13&&x<=R-13&&y>=T+13&&y<=B-13&&!this.collision(x,y,pad))nodes.push({x,y})
  }
  const cost=nodes.map(()=>Infinity),back=[],seen=new Set();cost[0]=0;
  for(;;){
   let i=-1,min=Infinity;
   for(let j=0;j<nodes.length;j++)if(!seen.has(j)&&cost[j]<min){min=cost[j];i=j}
   if(i<0)return null;
   if(i===1)break;
   seen.add(i);
   for(let j=1;j<nodes.length;j++){
    if(seen.has(j))continue;
    const v=min+dist(nodes[i],nodes[j]);
    if(v<cost[j]&&this.sight(nodes[i],nodes[j],pad-.01)){back[j]=i;cost[j]=v}
   }
  }
  let out=[];for(let i=1;i;i=back[i])out.unshift(nodes[i]);return out
 }
 steering(input,dt){
  const q=this.route;
  if(!q)return input;
  if(Math.hypot(input.x,input.y)>.12||input.dash||input.use||(q.ttl-=dt)<0){
   this.route=null;return {...input,use:false}
  }
  while(q.steps.length>1&&dist(this.p,q.steps[0])<4.5)q.steps.shift();
  const a=angle(this.p,q.steps[0]);
  return {...input,x:Math.cos(a),y:Math.sin(a)}
 }
 travelPoint(x,y){
  const r=this.p.r;
  if(x>=L+r&&x<=R-r&&y>=T+r&&y<=B-r)return !this.collision(x,y,r);
  const d=x>R-r?0:y>B-r?1:x<L+r?2:3;
  return this.passage(d)&&Math.abs(d%2?x-CX:y-CY)<=LANE-r
 }
 travelMove(dx,dy){
  let p=this.p,n=Math.ceil(Math.hypot(dx,dy)/3.5);
  if(!n)return;
  const dx1=dx/n,dy1=dy/n,step=Math.hypot(dx1,dy1);
  for(let i=0;i<n;i++){
   let x=p.x,y=p.y;
   if(this.travelPoint(x+dx1,y))p.x+=dx1;
   if(this.travelPoint(p.x,y+dy1))p.y+=dy1;
   // Forgive a near miss with a thumbstick at an open gate.
   let stuckX=p.x===x&&Math.abs(dx1)>.02,stuckY=p.y===y&&Math.abs(dy1)>.02;
   if(!stuckX&&!stuckY)continue;
   if(stuckX&&stuckY||stuckX&&Math.abs(dy1)<.05||stuckY&&Math.abs(dx1)<.05){
    let d=stuckX?(dx1>0?0:2):(dy1>0?1:3),[gx,gy]=DOORS[d];
    if(this.passage(d)&&Math.hypot(gx-x,gy-y)<81){
     const tx=d%2?x+clamp(CX-x,-step,step):x,ty=d%2?y:y+clamp(CY-y,-step,step);
     if(this.travelPoint(tx,ty)){p.x=tx;p.y=ty}
    }
   }else{
    const tx=stuckY?x+Math.sign(dx1)*step:p.x,ty=stuckX?y+Math.sign(dy1)*step:p.y;
    if(this.travelPoint(tx,ty)){p.x=tx;p.y=ty}
   }
  }
 }
 explore(input){
  const p=this.p,r=this.room,pass=this.inPassage;
  this.onDoor=-1;
  for(const key of Object.keys(r.links)){
   const d=+key,[x,y]=DOORS[d],[u,v]=DIRS[d],len=Math.hypot(p.x-x,p.y-y);
   if(len<77&&this.rooms[r.links[d]]?.kind==='secret'&&!this.visible(d)){r.revealed=true;this.notify('room');this.message('发现密室');this.sound('reward');this.save()}
   if(!this.passage(d))continue;
   if((p.x-x)*u+(p.y-y)*v>=BRIDGE+24){
    const n=this.rooms[r.links[d]],pos=worldPoint(r,p),auto=!!this.route;
    this.enter(n.id,(d+2)%4,false,{x:pos.x-STRIDE[0]*n.x,y:pos.y-STRIDE[1]*n.y,walk:p.walk,a:p.a,dash:p.dash,dashA:p.dashA});
    if(auto&&this.approach&&this.interaction!=='stairs'){
     const target=this.focus,path=this.trace(p,target);
     if(path)this.route={id:n.id,steps:path,ttl:8,visit:true,goalPoint:target}
    }
    return
   }
   const focus=len<72?this.target:null;
   if(pass===d||len<72&&!(focus?.box&&!focus.box.swapped&&this.canReach(focus))){
    this.onDoor=d;
    if(input.use){this.walkTo(r.links[d]);return}
   }
  }
  if(this.route?.goal&&this.canReach(this.route.goal))return this.openThing(this.route.goal);
  if(this.route?.visit&&dist(p,this.route.goalPoint)<70&&this.canReach(this.route.goalPoint))this.route=null;
  if(this.confirmSell&&(!this.canReach(this.target)||this.target?.kind!=='pickup'))this.confirmSell=0;
  if(input.use){
   if(this.approach)return this.openThing();
   if(r.kind==='camp'||r.kind==='landing')this.walkTo(r.links[0])
  }
 }
 go(id){
  if(id===this.index||!this.canGo(id)||this.busy&&this.mode!=='map')return;
  if(isThreshold(this.rooms[id],this.room))return this.walkTo(id);
  const from=DIRS.findIndex((_,i)=>this.rooms[id].links[i]===this.index);
  this.mode='play';this.enter(id,from);this.notify('mode',this.mode)
 }
 askGate(id){
  const dest=this.rooms[id],gate=this.portalFor();
  if(!this.canGo(id)||!isThreshold(this.room,dest)||this.busy&&this.mode!=='map')return;
  if(!gate||gate.id!==id||!this.canReach(gate))return;
  this.p.dash=0;this.route=null;this.onDoor=-1;this.confirmSell=0;
  this.destGate=dest;this.returnHome=!!gate?.finish&&gate.id===id;this.setMode('stairs');this.sound('gateTune')
 }
 nextFloor(){
  const n=this.destGate;
  const gate=this.portalFor();
  if(!n||this.mode!=='stairs'||!this.canGo(n.id)||this.warp||gate?.id!==n.id||!this.canReach(gate))return;
  const from=DIRS.findIndex((_,i)=>n.links[i]===this.index);
  this.warp={id:n.id,entry:from,from:this.floor,fromBiome:terrain(this.room),to:n.floor,code:chapter(n),biome:terrain(n),label:regionName(n),finish:this.returnHome,hero:this.hero,time:0,duration:1.65,landed:false};
  this.setMode('warp');this.sound('gateIn')
 }
 advanceWarp(dt){
  const w=this.warp;
  if(!w||this.mode!=='warp'||!(dt>0))return;
  w.time=Math.min(w.duration,w.time+dt);
  // Commit at the fully occluded frame. The save on either side is a normal
  // room checkpoint, so a reload can never spawn a half-applied journey.
  if(!w.landed&&w.time>=w.duration*.5-1e-8){
   w.landed=true;
   this.enter(w.id,w.entry,w.finish);this.sound('gateOut')
  }
  if(w.time>=w.duration-1e-8){
   this.warp=null;this.destGate=null;this.returnHome=false;
   if(w.finish)this.finish(true);else this.setMode('play')
  }
 }
 skipWarp(){if(this.warp)this.advanceWarp(this.warp.duration)}
 enter(idx,from=-1,restoring=false,walk=null){
  const oldFloor=this.floor,oldRoom=this.room;
  this.index=idx;this.entry=from;
  this.blades=[];this.streak=0;this.streakTime=0;this.stop=0;this.pulse=0;this.cutChain=0;this.cutTime=0;this.windup=null;this.gainTime=0;
  const r=this.room,p=this.p;this.floor=r.floor??this.floor;
  p.r=9;this.ailments={};this.statusDelay=0;
  const descent=!this.duel&&!r.visited&&this.floor>oldFloor;
  const advance=!this.duel&&!r.visited&&oldRoom&&sector(r)>sector(oldRoom);
  if(descent){p.hp=Math.min(p.max,p.hp+3);p.shield=p.cap;p.skillCD=0}
  this.initSpirit(p);if(descent)this.mana(this.maxMana);
  else if(advance)this.mana(Math.ceil(this.maxMana*.25));
  this.elapsed=0;this.age++;this.hit=0;this.shake=0;this.flash=0;
  this.effects=[];this.enemies=[];this.bullets=[];this.flying=[];this.hazards=[];this.bots=[];this.echoes=[];this.history=[];this.pending=[];
  this.route=null;this.chestFx=null;this.chestBirth=-10;this.confirmSell=0;this.walkEntry=!!walk;this.trialHit=false;this.buffs={};this.casts=[];this.lure=null;
  this.grid=null;this.pathTimer=0;this.step=0;this.wave=0;this.chordUntil=0;this.noteTime=0;this.clearDelay=0;this.boss=null;
  this.transition=0;this.onDoor=-1;this.gateBorn=null;this.resetBuffer();
  p.recoverMax=this.shieldDelay;p.recover=p.shield<p.cap?p.recoverMax:0;p.bash=0;
  Object.assign(p,{x:CX,y:CY,iframe:1.3,dash:0,wait:0,double:0,chain:0,combo:0,walk:0,shake:0,wave:0,parry:0,morph:0,evade:0,shots:0});
  if(from!==-1){
   // A map return should not re-activate the door behind the player
   // when they press interact for an uncollected chest.
   const pad=r.clear&&!walk?94:48;
   const [x,y]=DOORS[from],[dx,dy]=DIRS[from];p.x=x-dx*pad;p.y=y-dy*pad;p.a=Math.atan2(-dy,-dx)
  }else if(r.kind==='boss'||r.depth===0){p.x=292;p.a=0}
  if(r.kind==='boss'&&from===-1){p.x=240;p.y=CY;p.a=0}
  if(!isBattle(r)&&from===-1)p.y=r.kind==='forge'?CY+29:CY+90;
  if(r.kind==='camp'&&from===-1){p.x=508;p.y=CY;p.a=0}
  if(r.kind==='landing'&&(!walk&&from!==0)){p.x=CX-118;p.y=CY;p.a=0}
  if(walk)Object.assign(p,walk);
  if(!r.clear||!r.chests)r.wide=true;
  this.blocks=roomBlocks(r);
  if(this.collision(p.x,p.y,p.r)){
   // A restored trial or a fast-travel arrival may share a tile with a column.
   for(const [dx,dy] of [[-68,0],[68,0],[0,69],[0,-69],[0,0]]){
    if(!this.collision(CX+dx,CY+dy,p.r+1)){p.x=CX+dx;p.y=CY+dy;break}
   }
  }
  this.traps=Terrain.layout(this);p.mire=0;
  // Carry the little followers across a bridge in world space. Derive the party
  // from the map so a save or a return visit can never duplicate a companion.
  if(r.kind==='secret'&&!r.visited){this.message(COMPANIONS[r.floor].name+' 加入队伍',2.2);this.sound('reward')}
  const previous=this.companions||[];
  this.companions=this.rooms.filter(s=>s.kind==='secret'&&(s===r||s.visited)).map(s=>{
   const id=s.floor,prior=walk&&previous.find(o=>o.id===id);
   if(prior)return {...prior,x:prior.x+(oldRoom.x-r.x)*STRIDE[0],y:prior.y+(oldRoom.y-r.y)*STRIDE[1]};
   return {id,x:p.x,y:p.y,cd:[1.5,1,1.6][id],shine:.25}
  });
  this.waves=r.kind==='boss'?1:r.kind==='trial'?2:!r.stage&&!this.floor?2:r.depth%3===0?2:r.stage===2&&r.depth%3===1&&this.floor===2?4:3;
  if(!r.visited){
   r.visited=true;
   if(r.kind==='shop')r.goods=[{type:'hp',price:12},{type:'perk',id:this.choices(1)[0]?.id??0,price:32},{type:'gun',id:this.rollWeapon(true),price:26}];
   if(r.kind==='forge')r.forge=shuffle(GUNS.filter(g=>g.q===4&&!this.guns.some(w=>w.id===g.id))).slice(0,3).map(g=>g.id);
   if(!isBattle(r))r.clear=true
  }
  if(r.clear){
   if(r.kind==='landing'&&advance)this.message(chapter(r)+'  '+regionName(r)+(descent?'  ·  生命恢复，护盾与魔力回满':'  ·  魔力补给'),2.1);
   this.prepareChests(r)
  }else{
   p.skillCD=p.dashCD=0;
   this.guns.forEach(w=>{w.wait=w.fired=0});
   if(this.practice)this.resetRange();
   else this.startWave();
   if(advance)this.message(chapter(r)+'  '+regionName(r)+(descent?'  ·  生命恢复':'  ·  魔力补给'),1.7);
   else if(r.kind==='boss'){
    const f=FOES[bossFor(r)];
    this.message(f.name+' · '+f.style,1.7);
    if(!restoring&&!this.duel)this.notify('boss',f.id)
   }
   else if(!this.practice)this.message(regionName(r)+'  ·  '+(r.keeper?'守门精英':TYPES[r.kind]+'房'),1.05)
  }
  if(!restoring)this.save();this.notify('room');if(!this.warp)this.sound('room')
 }
 challenge(){
  if(this.mode!=='trial'||this.room.used||this.room.started)return;
  this.room.started=true;this.room.clear=false;
  this.mode='play';this.enter(this.index,-1);this.notify('mode','play');
  this.message('试炼开启 · 无伤必得'+(this.floor||this.hard?'神话':'传说')+'武器',2)
 }
 resetRange(){
  this.enemies=[];this.bullets=[];this.pending=[];this.echoes=[];this.history=[];this.hazards=[];this.effects=[];this.bots=[];this.buffs={};this.casts=[];this.lure=null;
  for(const k of ['skillCD','wait','double','combo','dash','dashCD','evade','shots','chain','shake','wave','bash','parry','walk','iframe'])this.p[k]=0;
  this.p.x=319;this.p.y=CY;this.p.a=0;this.p.shield=this.p.cap;this.p.mana=this.maxMana;this.windup=null;this.p.focusCD=0;this.p.swing=null;
  this.noteTime=this.shake=this.flash=this.hit=this.chordUntil=0;
  this.guns.forEach(w=>{w.wait=w.fired=0;delete w.stock});this.p.morph=0;
  this.blades=[];this.streak=this.stop=this.cutTime=this.cutChain=0;this.rangeDmg=0;this.rangeTime=0;this.lastRange=0;this.chords=0;
  for(let [x,y] of [[this.weapon.mag?556:this.p.x+72,CY],[703,CY+94],[703,CY-94]]){
   this.createEnemy({id:8,x,y});const e=this.enemies.at(-1);e.dummy=true;e.elite=false;e.hp=e.max=1e7
  }
  this.resetBuffer();this.notify('room')
 }
}
