'use strict';
// The lantern rewards tracking one target. The throwing blades reward placing
// a pair across a lane and moving before the third blade calls them home.
GUNS.push(
 {id:120,name:'霜潮鳐灯',q:2,dmg:12,delay:.11,mana:1,speed:3000,color:'#68fff4',kind:'cast120',mag:true,crowd:true,count:1,
  desc:'持续冷光穿透敌人。照中同一目标六次，冻住它并放出一只巡游光鳐，扑向附近敌人。'},
 {id:121,name:'风暴折星',q:3,dmg:41,delay:.56,mana:4,speed:400,color:'#bf98ff',kind:'cast121',mag:true,crowd:true,count:1,
  desc:'旋刃沿途放电，碰墙悬停。两刃之间架起电网，第三投让三刃一起飞回。'},
 {id:122,name:'雨燕翎针',q:2,dmg:26,delay:.46,mana:2,speed:708,color:'#82f6b4',kind:'cast122',mag:true,crowd:true,count:1,
  desc:'主针插入敌人，攒满三根拔出重创目标。飞回时穿刺沿途敌人，换位可改变回程。'}
);

const Conductors=(()=>{
 function beam(r,o,a,hit=0){
  const ux=Math.cos(a),uy=Math.sin(a);
  let stop=Math.min(ux>0?(R-o.x)/ux:ux<0?(L-o.x)/ux:Infinity,uy>0?(B-o.y)/uy:uy<0?(T-o.y)/uy:Infinity);
  let box=null;
  // Intersect the same solid faces used by walking and projectile collision.
  for(const q of r.blocks){
   if(q.hp<=0||q.tile==='pit')continue;
   let low=0,high=stop;
   for(const [u,d,h] of [[ux,q.x-o.x,q.w+2],[uy,q.y-o.y,q.h+2]]){
    if(Math.abs(u)<1e-6){if(Math.abs(d)>h)high=-1;continue}
    low=Math.max(low,(d-h*Math.sign(u))/u);high=Math.min(high,(d+h*Math.sign(u))/u)
   }
   if(low<high){stop=low;box=q}
  }
  const end={x:o.x+ux*stop,y:o.y+uy*stop};
  if(hit&&box?.box)r.breakBox(box,hit);
  if(hit&&!box)r.searchWall(end);
  return {end,stop,ux,uy}
 }
 function lamp(r,o,a,d,crit,echo){
  const {end,ux,uy,stop}=beam(r,o,a,d),settings=GUNS[120];
  const rays=r.buffs.lamps??=[];
  const old=rays.find(v=>v.o===o&&v.echo===echo);
  const light=old||{o,echo};
  Object.assign(light,{a,end,root:{x:o.x,y:o.y},until:r.time+.132});
  if(!old)rays.push(light);
  const b={x:o.x,y:o.y,w:120,a,crit,echo,color:settings.color,dmg:d,stance:true};
  if(r.boss?.hp>0)Sovereigns.of(r.boss).ray?.(r,o,end,b);
  let raised=false;
  for(const e of r.enemies){
   if(e.hp<=0||e.shielded)continue;
   const x=e.x-o.x,y=e.y-o.y,h=x*ux+y*uy;
   if(h<-e.r||h>stop||Math.abs(x*uy-y*ux)>e.r+5)continue;
   r.proc(e,b);
   if(e.hp<=0||e.shielded)continue;
   e.slow=Math.max(e.slow,.22);
   if(echo)continue;
   e.lightCount=r.time<e.lightUntil?(e.lightCount||0)+1:1;
   e.lightUntil=r.time+.47;
   if(e.lightCount<6||raised)continue;
   e.lightCount=0;r.freeze(e);raised=true;
   const target=r.nearest(e,354,e,true)||e;
   const ray=r.bullet(e,a,440,d*1.84,5,settings.color,120,true,1.2);
   const dir=target===e?a:angle(e,target);
   const side=(r.buffs.tide=(r.buffs.tide||-1)*-1);
   Object.assign(ray,{age:0,duration:target===e?.46:clamp(dist(e,target)/512,.32,.65),home:{x:e.x,y:e.y},target,dir,side,
    self:target===e,tail:[],stance:true,fragment:true,bounce:0,pierce:0});
   r.notify('ailment','summonRay')
  }
 }
 function remember(b){
  b.tail.unshift({x:b.x,y:b.y});
  if(b.tail.length>8)b.tail.pop()
 }
 function rayStep(r,b,dt){
  remember(b);
  const f=clamp((b.age+=dt)/b.duration,0,1),t=Math.sin(Math.PI*f);
  if(b.target.hp<=0||b.target.shielded)b.target=r.nearest(b,285,null,true);
  if(!b.target){b.life=0;return}
  const v=b.target,o=b.home,w=b.self?Math.sin(TAU*f)*46:0,h=b.side*t*(b.self?74:43);
  let x=o.x+(v.x-o.x)*f+Math.cos(b.dir)*w-Math.sin(b.dir)*h;
  let y=o.y+(v.y-o.y)*f+Math.sin(b.dir)*w+Math.cos(b.dir)*h;
  // Flatten the curve against walls; never deal damage through one.
  if(x<L||x>R||y<T||y>B||r.collision(x,y,b.r,true)||!r.sight(b,{x,y},2)){
   x=o.x+(v.x-o.x)*f;y=o.y+(v.y-o.y)*f;
   if(!r.sight(b,{x,y},2)){b.life=0;return}
  }
  b.a=Math.atan2(y-b.y,x-b.x);b.x=x;b.y=y;
  if(r.boss?.hp>0&&Sovereigns.of(r.boss).intercept?.(r,b))return;
  if(f>=1||f>.66&&dist(b,v)<v.r+b.r){
   b.life=0;v.slow=Math.max(.85,v.slow);r.proc(v,b);Conditions.burst(r,v,'frost')
  }
 }
 function throwing(r,o,a,d,crit,echo){
  const w=GUNS[121],g=r.bullet(o,a,w.speed,d,8,w.color,121,true,3.35);
  Object.assign(g,{age:0,spin:a,crit,echo,stance:true,pulse:.078,returnAt:echo?.85:2.12,anchor:{x:o.x,y:o.y},owner:echo?null:o,tail:[],pierce:0,bounce:0});
  if(echo)return;
  let blades=r.bullets.filter(b=>b.w===121&&!b.echo&&b.life>0&&!b.back&&!b.cross);
  if(blades.length>=3){
   // Leave enough time for the third blade to reach a visible target before recall.
   const target=r.nearest(o,1300,null,true);
   const reach=target?clamp((dist(target,o)-216)/w.speed,0,1.54):.24;
   for(const [j,b] of blades.entries()){
    b.cross=true;
    b.returnAt=Math.min(b.returnAt,b.age+.31+j*.152+reach)
   }
   r.notify('ailment','starCatch')
  }
 }
 function storm(r,b){
  const e=r.nearest(b,170,null,true);
  if(e){
   r.boltLink(b,e,0,'#ccafff',121);
   r.damage(e,b.dmg*.222,false,{w:121,x:b.x,y:b.y,a:angle(b,e),color:'#cafbff',echo:b.echo,fragment:true})
  }
  if(b.echo||b.back)return;
  const prev=b.linked;
  if(!prev||prev.life<=0||prev.back||!r.sight(b,prev,2))return;
  const dx=prev.x-b.x,dy=prev.y-b.y,n=dx*dx+dy*dy;
  if(n<18**2||n>452**2)return;
  for(const t of r.enemies){
   if(t===e||t.hp<=0||t.shielded||t.wireUntil>r.time)continue;
   const k=((t.x-b.x)*dx+(t.y-b.y)*dy)/n;
   if(k<=0||k>=1||Math.hypot(t.x-b.x-k*dx,t.y-b.y-k*dy)>t.r+7)continue;
   t.wireUntil=r.time+.18;r.boltLink(prev,t,0,'#ffdc7e',121);r.damage(t,b.dmg*.26,false,b)
  }
 }
 function discStep(r,b,dt){
  b.age+=dt;remember(b);
  if(!b.back&&b.age>=b.returnAt){
   b.back=true;b.pin=false;b.ignore=[];b.linked=null;
   b.invalid=!b.owner||!r.sight(b,b.owner,b.r);
  }
  if(b.back){
   const goal=b.invalid?b.anchor:b.owner;
   if(dist(b,goal)<14){b.life=0;r.sparks(b,'#fff26f',4,66);return}
   b.a=angle(b,goal);b.s=566;
  }
  if(!b.pin){
   const n=Math.ceil(b.s*dt/4),step=b.s*dt/n;
   for(let i=0;i<n;i++){
    const x=b.x+Math.cos(b.a)*step,y=b.y+Math.sin(b.a)*step;
    const q=r.collision(x,y,b.r,true);
    if(x<L+8||x>R-8||y<T+8||y>B-8||q){
     if(q?.box)r.breakBox(q,b.dmg);
     if(!q)r.searchWall({x,y});
     if(b.back){b.life=0;return}
     b.pin=true;r.sparks(b,'#cc99ff',6,90);r.notify('ailment','starPin');break
    }
    b.x=x;b.y=y;
    if(r.boss?.hp>0&&Sovereigns.of(r.boss).intercept?.(r,b))return;
    for(const e of r.enemies){
     if(e.hp<=0||e.shielded||b.ignore.includes(e)||dist(e,b)>e.r+b.r)continue;
     b.ignore.push(e);r.proc(e,{...b,dmg:b.dmg*(b.back?.61:1),fragment:b.back})
    }
   }
  }
  if(!b.echo&&!b.back){
   const other=r.bullets.find(v=>v!==b&&v.w===121&&v.life>0&&!v.back&&!v.echo&&v.age>b.age);
   b.linked=other&&dist(b,other)<452&&r.sight(b,other,2)?other:null
  }
  if((b.pulse-=dt)<=0){storm(r,b);b.pulse=.206}
 }
 // The three pins retain the damage they actually carried into the target.
 // Replays and fan satellites never manufacture a second set of pins.
 function needle(r,o,a,d,crit,echo,back=false,side=0){
  const w=GUNS[122],span=back?Math.max(.07,dist(o,r.p)/840):.235;
  const b=r.bullet(o,a,back?840:w.speed,d,4,w.color,122,true,back?span+.04:1.66);
  Object.assign(b,{age:0,dir:a,span,crit,echo,back,stance:true,pierce:0,bounce:0,
   bend:back?side*Math.min(37,span*128):((r.buffs.swallow=-(r.buffs.swallow||1))*9)});
  if(back)b.ignore.push(o)
 }
 function lodge(r,e,b){
  if(b.echo==='scatter')return r.damage(e,b.dmg,b.crit,b);
  r.proc(e,b);
  if(b.echo)return;
  const pins=e.featherPins??=[];
  e.quillDir=b.a;
  if(pins.push(b.dmg)<3)return;
  e.featherPins=[];
  r.after(.1,()=>{
   const a=angle(e,r.p);
   r.notify('ailment','quillPull');
   r.damage(e,pins[0]+pins[1]+pins[2],false,{x:e.x-Math.cos(a),y:e.y-Math.sin(a),w:122,a,back:true,quillPull:true});
   for(let i=0;i<3;i++)needle(r,e,a,pins[i]*.4,false,false,true,i-1)
  })
 }
 function needleStep(r,b,dt){
  if(b.back)dt=Math.min(dt,b.span-b.age);
  const side=t=>Math.sin(Math.PI*Math.min(1,t/b.span))*b.bend;
  const u=side(b.age),v=side(b.age+=dt)-u,travel=b.s*dt;
  b.a=b.dir+Math.atan2(v,travel);
  const len=Math.hypot(v,travel),n=Math.ceil(len/4);
  for(let i=0;i<n;i++){
   b.x+=Math.cos(b.a)*len/n;b.y+=Math.sin(b.a)*len/n;
   const box=r.collision(b.x,b.y,b.r,true);
   if(box||b.x<L||b.x>R||b.y<T||b.y>B){
    if(box?.box)r.breakBox(box,b.dmg);else if(!box)r.searchWall(b);
    b.life=0;r.sparks(b,b.color,3,55);return
   }
   if(r.boss?.hp>0&&Sovereigns.of(r.boss).intercept?.(r,b))return;
   for(const e of r.enemies){
    if(e.hp<=0||e.shielded||b.ignore.includes(e)||dist(e,b)>e.r+b.r)continue;
    if(!b.back){b.life=0;lodge(r,e,b);return}
    b.ignore.push(e);r.damage(e,b.dmg,false,b)
   }
  }
  if(b.back&&b.age>=b.span-1e-6)b.life=0
 }
 function step(r,b,dt){
  if((b.life-=dt)<=0)return;
  if(b.w===122)needleStep(r,b,dt);else if(b.w===120)rayStep(r,b,dt);else discStep(r,b,dt)
 }
 function fire(r,o,a,w,d,crit,echo){
  if(w===122)needle(r,o,a,d,crit,echo);else if(w===120)lamp(r,o,a,d,crit,echo);else throwing(r,o,a,d,crit,echo)
 }
 function tick(r){
  if(r.buffs.lamps?.length)r.buffs.lamps=r.buffs.lamps.filter(l=>l.until>r.time)
 }
 return {fire,step,tick,beam}
})();
