'use strict';
// Screen-space controls and target selection. No game state is advanced here.
const Aim=(()=>{
 const lock=document.querySelector('#lock'),eload=document.querySelector('#reloadbar'),auto=document.querySelector('#auto');
 let old=null,active=null,mark=0,heavy=false,hitTime=0,oldTime=-1,positions=new WeakMap(),rawAngle;
 const norm=a=>Math.atan2(Math.sin(a),Math.cos(a));

 // A local reticle absorbs scaled deltas only on the battlefield. Menus,
 // ground loot and world navigation always use the physical click location.
 function point(x,y){
  const scale=Controls.sensitivity.mouse/100;
  const locked=scale!==1&&screen==='play'&&run&&!run.exploring;
  const rebase=!pointer.used||!locked||!pointer.virtual;
  const edge=(p,last,dest,max)=>dest<1?0:dest>=max-1?max:clamp(p+(dest-last)*scale,1,max-1);
  pointer.x=rebase?x:edge(pointer.x,pointer.rawX,x,innerWidth);
  pointer.y=rebase?y:edge(pointer.y,pointer.rawY,y,innerHeight);
  pointer.rawX=x;pointer.rawY=y;pointer.virtual=locked;pointer.moved=performance.now();pointer.used=true;
 }
 function reset(){clearCover();pointer.virtual=false;field.classList.remove('local-sight');document.getElementById('sight').hidden=true;old=active=null;mark=0;lock.hidden=eload.hidden=true;positions=new WeakMap()}
 function hit(crit){
  let now=performance.now();if(crit||now>hitTime+60){heavy=crit;hitTime=now}
  mark=now+(crit?124:86);
  // Per-material impact audio is dispatched by the damage event.
 }
 function sync(){
  auto.setAttribute('aria-pressed',autoFire);auto.querySelector('small').textContent=autoFire?'连射':'自动';
  auto.title=(autoFire?'关闭':'开启')+'自动开火 ('+Controls.label('auto')+')'
 }
 function pickTarget(r,dir,mode,mouse){
  let p=r.p,score=Infinity,result=null,pointed=false,weapon=r.weapon;
  const free=mode==='auto',thumb=mode==='stick',blade=!weapon.mag;
  let directBox=mode==='mouse'&&r.blocks.some(o=>o.box&&o.hp>0&&Math.abs(o.x-mouse.x)<o.w+8&&Math.abs(o.y-mouse.y)<o.h+13);
  let closest=null,range=Infinity;
  for(let e of r.enemies){
   if(e.hp<=0||e.shielded)continue;
   const d=dist(e,p),delta=Math.abs(norm(angle(p,e)-dir)),snap=Math.atan2(e.r+4,Math.max(20,d)),isOld=e===old;
   const reach=weapon.id===121?848:weapon.id===98?298:weapon.id===111?470:weapon.id===94?575:weapon.id===110?529:Infinity;
   if(free&&d>reach+e.r)continue;
   const can=weapon.id===25||weapon.id===117||r.sight(p,e,blade&&d<80?1:weapon.id===10?9:4);
   if(!can)continue;
   let near=d-e.r-(isOld?Math.min(45,d*.19):0);
   if(near<range){range=near;closest=e}
   const cursor=dist(e,mouse);
   let under=mode==='mouse'&&cursor<e.r+24;
   if(mode==='mouse'&&weapon.id===25&&!under)continue;
   if(!free&&!under&&delta>snap+((thumb?.37:blade?.21:.136)+(isOld?.09:0))*Controls.sensitivity.assist/100)continue;
   let weight=free?near:delta*(thumb?325:426)+near*.21+(isOld?-31:0)-(under?280:0)+(mode==='mouse'?Math.min(220,cursor)*.62:0);
   if(e.guard)weight-=22;
   if(weight<score){score=weight;result=e;pointed=under}
  }
  if(!free&&!thumb&&directBox&&!pointed)result=null;
  else if(weapon.id!==25&&!result&&mode==='mouse'&&pointer.fire&&((old&&old.hp<=0)||performance.now()-pointer.moved>165))result=closest;
  if(free&&closest&&range<39)result=closest;
  return result
 }
 function read(r,input){
  const p=r.p,m=Paint.world(pointer.x,pointer.y),right=sticks.aim,j=Controls.down('lock'),automatic=j||(!right.manual&&(!pointer.used||autoFire&&!pointer.fire));
  const rawFire=right.id!=null||pointer.fire||tapShot;
  const mode=automatic?'auto':right.manual?'stick':'mouse';
  let dir=mode==='stick'?Math.atan2(right.y,right.x)+(Paint.camera.turn?Math.PI/2:0):angle(p,m);
  rawAngle=right.manual?dir:null;
  // A release should use the last deliberate direction, even if automatic
  // fire would have immediately locked onto someone else on thumb-up.
  if(r.windup?.held&&!rawFire&&!j){
   active=old=null;
   return {...input,aim:p.a,lockTarget:null,auto:false,fire:false,manual:false}
  }
  let target=aimHelp&&Controls.sensitivity.assist>0||automatic?pickTarget(r,dir,mode,m):null;
  active=old=target;
  let selected=target;
  // Compensate for a fraction of target travel, suppressing sideways jitter from knockback.
  for(let e of r.enemies){
   let prev=positions.get(e);
   if(!prev){prev={x:e.x,y:e.y,vx:0,vy:0};positions.set(e,prev)}
   let speed=Math.max(1,e.speed),smooth=.3;
   for(let key of ['x','y']){
    let v='v'+key;
    prev[v]+=smooth*(clamp((e[key]-prev[key])*60,-speed,speed)-prev[v]);prev[key]=e[key]
   }
   if(e===target&&r.weapon.mag&&r.weapon.id!==13&&r.weapon.id!==120&&r.weapon.id!==25&&!e.burst&&!e.act){
    let t=clamp((dist(p,e)-20)/r.projectileSpeed(r.weapon.id),0,.42)*(mode==='mouse'?.76:.94);
    let q={x:e.x+prev.vx*t,y:e.y+prev.vy*t,hp:e.hp};
    if(r.sight(p,q,4))selected=q
   }
  }
  let fire=rawFire||j||autoFire&&!!target&&(!r.weapon.mag?dist(p,target)<Stances.autoRange(r)+target.r:true);
  if(!target&&(j||right.id!=null&&!right.manual)&&!r.enemies.length)fire=false;
  if(autoFire&&pointer.fire&&!target&&mode==='mouse'&&!r.enemies.length&&!tapShot)fire=false;
  if(!target&&automatic&&r.enemies.length&&!r.room.clear){
   let near=r.nearest(p);let box=near&&r.blocks.find(o=>o.box&&o.hp>0&&dist(p,o)<dist(p,near)&&Math.abs(norm(angle(p,o)-angle(p,near)))<Math.atan2(24,dist(p,o)));
   if(box){selected=box;fire=fire||autoFire}else fire=false
  }
  if(r.windup&&!target&&!right.manual&&!pointer.fire)dir=p.a;
  if(r.windup?.held&&(rawFire||j))fire=true;
  return {...input,auto:automatic,lockTarget:selected,aim:dir,fire,ground:mode==='mouse'?m:null,heldFire:!!(rawFire||j),manual:!!right.manual||pointer.used&&pointer.fire}
 }
 // While combat locks the camera, measure fixed controls only on a HUD
 // change. Use the visible body (including a flying enemy's head), not
 // the floor contact point, when looking for a hidden attack wind-up.
 const tape=document.getElementById('memory-track'),tip=document.getElementById('tip');
 const bossbar=document.getElementById('bossbar'),loot=document.getElementById('loot'),alerts=document.getElementById('alerts');
 const vitals=document.getElementById('vitals'),reserveBars=document.getElementById('reserve-bars');
 let coverage=[],coverKey='',lastRun=null;
 function clearCover(){
  for(const {el} of coverage)el.classList.remove('fade-danger');
  coverage=[];coverKey='';lastRun=null;reserveBars.hidden=true
 }
 function showThreats(r,now,hero){
  if(r.room.clear||r.practice){if(coverage.length)clearCover();return}
  const cam=Paint.camera;
  const note=alerts.style.opacity==='1'?alerts.textContent:'';
  const stamp=[cam.w,cam.h,r.age,r.wave,note,r.held.id,!!r.held.alt,tape.hidden,bossbar.hidden,loot.hidden,Object.keys(r.ailments||{}).join(','),tip.textContent,touch,root.classList.contains('arranged')].join('|');
  if(coverKey!==stamp||lastRun!==r){
   clearCover();coverKey=stamp;lastRun=r;
   for(const el of document.querySelectorAll('#hud .action,#move,#aim,#gun,#reserve,#auto,#memory-track,#minimap,#vitals,#conditions,#loot,#roomtitle,#bossbar,#tip,#alerts')){
    if(el===alerts&&!note)continue;
    const b=el.getBoundingClientRect();
    if(!b.width||!b.height)continue;
    const pad=el.id==='aim'||el.id==='move'?el.id:null;
    const home=pad&&sticks[pad].id!=null?sticks[pad]:null;
    const left=home?home.homeX-b.width/2:b.left,top=home?home.homeY-b.height/2:b.top;
    coverage.push({el,b,pad,left,top,until:0})
   }
  }
  // Movement of a floating stick is already measured by the touch
  // handler. Shift the cached box without asking the browser for layout.
  for(const cell of coverage)if(cell.pad){
   const st=sticks[cell.pad];
   cell.b.x=cell.left+(st.tx||0);cell.b.y=cell.top+(st.ty||0)
  }
  function reveal({x,y},half,above,below){
   for(const cell of coverage){
    const b=cell.b;
    if(x+half>b.left&&x-half<b.right&&y+below>b.top&&y-above<b.bottom)cell.until=now+145
   }
  }
  reveal(hero,Math.max(12,cam.s*21),Math.max(17,cam.s*35),Math.max(11,cam.s*16));
  for(const crowd of [r.enemies,r.pending]){
   for(const e of crowd){
    if(e.hp<=0||e.id==null||e.delay>.96*(e.original||1))continue;
    const radius=BOSS_IDS.includes(e.id)?61:ELITE_IDS.includes(e.id)?34:e.id===7?29:22;
    const half=Math.max(10,radius*cam.s);
    reveal(Paint.point(e.x,e.y),half,half*1.57+(flyingFoe(e.id)?10*cam.s:0),half*.74)
   }
  }
  for(const h of r.hazards){
   if(h.blueFuse||h.trap)reveal(Paint.point(h.x,h.y),10,12,10)
  }
  for(const h of r.buffs?.remains||[])if(h.fuse||h.kind==='gas'||h.kind==='wheel'){
   if(h.cells)for(const c of h.cells)reveal(Paint.point(c.x,c.y),cam.s*16,cam.s*16,cam.s*16);
   else reveal(Paint.point(h.x,h.y),12,12,12)
  }
  for(const h of r.traps||[])if(h.phase===1||h.phase===2){
   for(const c of h.cells||[])reveal(Paint.point(c.x,c.y),cam.s*14,cam.s*14,cam.s*14)
  }
  for(const shot of r.bullets){
   if(shot.friend)continue;
   const size=Math.max(5,shot.r*cam.s||0);
   reveal(Paint.point(shot.x,shot.y),size,size,size)
  }
  for(const {el,until} of coverage)el.classList.toggle('fade-danger',now<until);
  // A hurt player still needs a health readout while an enemy is under it.
  const p=r.p;
  reserveBars.hidden=!vitals.classList.contains('fade-danger')||p.hp===p.max&&p.shield===p.cap;
  if(!reserveBars.hidden){
   const y=hero.y+Math.max(15,21*cam.s);
   reserveBars.style.transform='translate3d('+Math.round(hero.x)+'px,'+Math.round(y>cam.h-12?hero.y-Math.max(29,47*cam.s):y)+'px,0) translateX(-50%)';
   reserveBars.firstElementChild.style.width=100*p.hp/p.max+'%';
   reserveBars.lastElementChild.style.width=100*p.shield/Math.max(1,p.cap)+'%'
  }
 }
 function show(r,now){

  const custom=pointer.used&&pointer.virtual&&!r.exploring&&Controls.sensitivity.mouse!==100&&sticks.aim.id==null;
  const dot=document.getElementById('sight');
  field.classList.toggle('local-sight',!!custom);dot.hidden=!custom;
  if(custom)dot.style.transform=`translate3d(${Math.round(pointer.x)}px,${Math.round(pointer.y)}px,0) translate(-50%,-50%)`;
  const p=r.p,gun=r.held;
  const {s,turn}=Paint.camera;
  // Keep the fixed-camera edge playable when the user picks a tighter lens.
  const hero=Paint.point(p.x,p.y);
  showThreats(r,now,hero);
  hud.classList.toggle('near-header',!r.exploring&&hero.y<Paint.camera.h*.207);
  hud.classList.toggle('near-footer',!r.exploring&&hero.y>Paint.camera.h*(turn?.676:.813));
  const place=(el,x,y)=>{const pos=Paint.point(x,y);let u=Math.round(pos.x),v=Math.round(pos.y);el.style.transform='translate3d('+u+'px,'+v+'px,0) translate(-50%,-50%)'};
  const tgt=active&&active.hp>0&&!active.shielded&&!r.room.clear?active:null,landed=now<mark;
  lock.hidden=!(tgt||landed&&old);
  if(!lock.hidden){
   let e=tgt||old,rad=Math.round(clamp((e.r+9)*s,14,65));
   lock.style.width=lock.style.height=(rad*2)+'px';place(lock,e.x+(turn?(e.boss?10:2):0),e.y-(turn?0:(e.boss?10:2)));
   lock.classList.toggle('hit',landed);lock.classList.toggle('crit',heavy&&landed)
  }
  eload.hidden=p.focusFx<=0;
  if(!eload.hidden){
   place(eload,p.x-(turn?26:0),p.y+(turn?0:26));eload.firstChild.style.transform='scaleX('+clamp(1-p.focusFx/.62,0,1)+')'
  }
  if(p.recover!==oldTime){
   oldTime=p.recover;document.querySelector('.meter.blue').style.setProperty('--charge',p.recover>0?(1-p.recover/p.recoverMax)*100+'%':'0%')
  }
  if(rawAngle!=null&&sticks.aim.manual&&!r.room.clear&&!r.windup){
   const g=field.getContext('2d'),sc=field.width/field.clientWidth;
   const pos=Paint.point(p.x,p.y);g.save();g.setTransform(s*sc,0,0,s*sc,pos.x*sc,pos.y*sc);
   g.rotate((tgt?p.a:rawAngle)-(turn?Math.PI/2:0));g.fillStyle=tgt?'#88ffebcc':'#ffeec4cc';
   for(let j=0;j<7;j++)g.fillRect(43+j*12,-1.5,5,3);g.restore()
  }
 }
 return {read,show,hit,reset,sync,point}
})();
