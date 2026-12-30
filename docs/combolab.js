'use strict';
const ComboLab=(function(){
 const primary=[122,22,46,120,16,11,22,119],preferred=[0,1,1,0,0,0,1,1];
 const key=w=>w.id+(w.alt?'b':'');
 const short=w=>w.name+(w.mode?' · '+w.mode:'');
 const forms=GUNS.flatMap(w=>FORMS[w.id]?[w,FORMS[w.id]]:[w]);
 const index=(h,v)=>2*h+v;
 const skill=(id,w)=>!id&&Quiver.specs[w.id]?Quiver.scatter:HEROES[id>>1].skills[id%2];
 const recipe=(id,w)=>!id&&Quiver.specs[w.id]?{...Quiver.scatter,cue:'攒满存量再按技能'}:Synergy.recipe(id,w);
 const buckets=[
  ['蓄力弓',16,Fletching.match],['重击',22,w=>!w.mag&&w.charge],['刀刃',1,w=>!w.mag&&!w.charge],
  ['光束',120,Optics.match],['爆破',11,w=>Powder.match(w)],['专武',4,Keepsakes.match],['投掷',122,w=>!!Quiver.specs[w.id]]
 ];
 let hero,variant,w,carry,stage,raf,paused,audible,clock,hold,ready=false;
 const current=()=>index(hero,variant);
 const list=id=>buckets.map(([label,first,test],i)=>{
  const guns=i===6&&id!==0?[]:forms.filter(w=>test(w)&&recipe(id,w)&&!(id===0&&i!==6&&Quiver.specs[w.id]));
  guns.sort((a,b)=>(b.id===first)-(a.id===first));
  return {label,i,guns}
 }).filter(g=>g.guns.length);
 function choose(id,a){
  const all=list(id).flatMap(g=>g.guns);
  return all.find(w=>w===a)||all.find(w=>w.id===primary[id>>1])||all[0]
 }
 function board(c,w,id){
  // A real, isolated range. We change the target arrangement and scripted
  // inputs, never inject a hit or spend any resource from an adventure.
  function hear(type,q){
   if(!audible||!ready||paused||screen!=='combos'||document.hidden||!c.isConnected)return;
   Sound.preview(type,q,true)
  }
  const h=id>>1,v=id%2,melee=!w.mag,jump=id===13||id===2,fan=!id&&Quiver.specs[w.id];
  const bow=Fletching.match(w),powder=Powder.match(w),lead=powder&&id===10;
  const beam=Optics.match(w),line=beam&&(id===1||id===8),weave=powder&&id===14;
  // Let the revolver, lunge and rain actually donate charge to the first
  // arrow. The mortar, like the other launchers, must leave before the pull.
  const draw=Math.ceil((w.charge||0)*60),borrow=bow&&[1,2,8].includes(id),cast=14+(borrow?0:draw);
  const delay=borrow?(id===1?35+Math.ceil(draw*.4):id===2?18+Math.ceil(draw*.3):4+Math.ceil(draw*.5)):
   lead&&draw?-6:id===14&&bow?35:id===9&&bow?18:jump?15:id===1&&melee?31:id===12&&w.charge?24:3;
  const opening=cast+delay,hold=melee?92:77;
  const gap=lead?337:(melee?w.charge?104:69:197)+(jump?141:0);
  const end=cast+(id===11?190:155);
  const hint=recipe(id,w).cue;
  let r,n;
  function restart(){
   n=0;
   r=new EncounterRun(h,null,hear,null,null,v,w.id);
   r.held.alt=!!w.alt;r.resetRange();r.blocks=[];
   const p=r.p;
   p.x=385;r.showcase={ax:p.x+gap*.54,ay:CY,span:Math.max(melee?387:494,gap+219),depth:weave||bow&&id===9?296:melee?224:242};
   r.enemies.length=0;
   for(let i=0;i<3;i++){
    r.createEnemy({id:[1,2,0][i],x:p.x+(line?136+i*72:gap+(i?54:0)),y:CY+(!line&&i?(i===1?62:-62):0)});
    const e=r.enemies.at(-1);
    Object.assign(e,{hp:780,max:780,cd:30,wait:0,afterlife:false});
    // Leave the marked target just enough health to survive a critical echo.
    if(!i&&id===11)Object.assign(e,bow?{hp:300}:w.id===94?{hp:90,max:220}:{hp:44,max:128})
   }
   if(weave){
    Object.assign(r.enemies[1],{x:p.x+44,y:CY+80});
    r.blocks.push({x:p.x+gap+90,y:CY,w:8,h:105,hp:Infinity})
   }
   // Enemies hold formation while live projectiles pass the preview camera.
   // Retain hit reactions, status ticks, recoil, dodges and spatial collision.
   r.enemyTick=function(e,dt){
    if(e.ice>0)e.ice=Math.max(0,e.ice-dt);
    if(e.hit>0)e.hit=Math.max(0,e.hit-dt);
    e.a=Math.PI;e.walk=0;
    const glide=e===this.enemies[0]&&id===8&&!line?44*Math.cos(this.time*3.1):0;
    this.move(e,e.kx*dt,(glide+e.ky)*dt);
    // A runner approaches the triangle. The live fence decides whether it
    // can cross, just as it does for an enemy moving in a normal room.
    if(weave&&e.id===2&&this.buffs.synergy?.fence&&!(e.pinned>this.time)){
     e.a=angle(e,p);e.walk=this.time*12;
     this.move(e,Math.cos(e.a)*dt*200,Math.sin(e.a)*dt*200)
    }
    e.kx*=.89;e.ky*=.89
   };
   if(id===13&&beam)r.blocks.push({x:p.x+gap+112,y:CY,w:12,h:89,hp:Infinity});
   r.p.iframe=9;
   if(id===1&&powder)r.p.mana=8;
   if(id===12&&powder)r.p.shield=0
  }
  function tick(){
   if(n>=end)restart();
   n++;
   const age=n-cast;
   const pre=!!draw&&(borrow?age>=(id===1?33:0):n>=8)&&n<opening;
   const fire=!fan&&(pre||n>=(lead&&!draw?5:opening+(draw?6:0))&&n<opening+hold);
   let aim=0;
   if(id===14&&bow)aim=clamp(age/30-.5,-.5,.5)*.5;
   if(id===13&&beam)aim=.095;
   if(id===8&&bow&&r.enemies[0])aim=angle(r.p,r.enemies[0]);
   const input={x:0,y:0,aim,skill:n===cast,fire,heldFire:fire,manual:true};
   if(id===9&&age===(bow?2:15)||id===14&&melee&&age===54){input.dash=true;if(id===9)input.y=-1;else input.x=1}
   if(id===13&&draw&&!melee&&age>15&&age<31)input.x=-1;
   if(id===3&&!powder&&age>12&&age<31||id===9&&(bow?age>38&&age<66:age>31&&age<59))input.y=1;
   if(id===9&&bow&&r.enemies[0])input.aim=Math.atan2(CY-r.p.y,r.enemies[0].x-r.p.x);
   if(id===4&&bow)input.aim=age>40?.244:-.244;
   if([2,3,4,5,7,9,12,15].includes(id)&&[0,14,31,47].includes(age)){
    const side=age%2?1:-1,b=r.bullet({x:r.p.x+154,y:r.p.y+side*29,id:1},Math.PI+side*.14,194,1,5,'#ff7068',null,false,1.7);
    b.life=1.52
   }
   // Send a few real enemy rounds through the paths that can catch them.
   const target=(dx,dy,a=Math.PI)=>r.bullet({x:r.p.x+dx,y:r.p.y+dy,id:1},a,198,1,5,'#ff7068',null,false,1.7);
   if(id===2&&beam&&(age===12||age===20))target(155,0);
   if(id===12&&melee&&[55,69].includes(age))target(233,39);
   if(id===12&&w.id===75&&age===16)target(-118,4,0);
   if(id===7&&bow&&[0,4,8].includes(age))target(179,0);
   if(id===11&&bow&&age===17)target(118,0);
   if(id===14&&bow&&age===26)target(155,-33);
   if(powder){
    const s=r.buffs.synergy;
    if(id===1&&s?.pack?.life>0&&s.pack.x-r.p.x>10)input.x=1;
    if(id===3&&s?.flag?.life>0&&r.time-s.last>.18){input.dash=true;input.x=1}
    if(id===5&&age>=42)input.aim=-.33;
    if(id===12&&age>=9&&age<=63&&!(age%9))target(184,0);
    if(weave){
     // Mark two distinct mortar sites during the draw. Single rockets
     // change their aim after the first blast instead.
     input.aim=draw?(age<-29?-.24:.24):s?.first?-.24:0;
     if(s?.fence&&r.time-s.last<.31)input.y=-1
    }
   }
   r.tick(1/60,input)
  }
  function drawFrame(){
   Paint.preview(c,r,false);
   const line=$('#lab-prompt');
   const active=r.buffs.synergy,age=n-cast;
   const label=age<0?(lead?'先开火':fan?'攒满存量':n>6&&draw&&!borrow?'按住蓄力':'瞄准'):
    age<15?'释放技能':fan?'三路齐射':lead?'爆点聚敌':weave&&active?.fence?'横移拉开星域':
    borrow&&id===1&&age<33?'连射积攒弓力':borrow&&n<opening?'按住补满弓弦':
    id===12&&melee&&active?.fields?.length?active.cue:n<opening+hold?hint:'观察落点';
   if(line&&line.textContent!==label)line.textContent=label;
   const bar=$('#lab-fill');if(bar)bar.style.transform='scaleX('+n/end+')'
  }
  restart();
  const pose=lead&&w.id===11?60:id===14&&bow?cast+32:id===15&&bow?cast+10:
   id===6&&beam?cast+22:id===11&&bow?cast+31:id===5&&bow?cast+51:lead&&draw?cast+15:
   id===10&&melee?cast+56:id===1&&bow?cast+38:opening+(melee?10:beam?14:powder?40:21);
  if(weave){
   while(n<end-22&&!r.buffs.synergy?.fence)tick();
   for(let j=0;j<18;j++)tick()
  }else while(n<Math.min(pose,end-1))tick();
  drawFrame();
  return {tick,drawFrame,restart}
 }
 function close(){
  cancelAnimationFrame(raf);Sound.stopPreview();stage=null;ready=false
 }
 function loop(time){
  if(screen!=='combos'||!stage){close();return}
  if(!paused&&!document.hidden&&time>=hold){
   const frames=Math.min(6,Math.floor((time-clock)*.06));
   if(frames>0){
    for(let i=0;i<frames;i++)stage.tick();
    stage.drawFrame();clock=frames===6?time:clock+frames*(1000/60)
   }
  }else clock=time;
  raf=requestAnimationFrame(loop)
 }
 function labels(){
  const sound=$('[data-go=labSound]'),play=$('[data-go=labPlay]');
  sound.ariaPressed=String(audible);
  sound.innerHTML=ico(audible?'sound':'mute')+(audible?'关闭试听':!audioOn||!Sound.levels.fx?'开声试听':'试听音效');
  play.ariaLabel=paused?'播放演示':'暂停演示';play.title=play.ariaLabel;play.innerHTML=ico(paused?'play':'pause');
  Art.icons(sound);Art.icons(play)
 }
 function open(gear){
  const id=2*gear.hero+gear.variant;
  hero=gear.hero;variant=gear.variant;w=choose(id,armOf(gear.primary,gear.primaryAlt));
  carry=armOf(gear.secondary,gear.secondaryAlt);
  paused=reduced;audible=false;
  show()
 }
 function secondary(){
  const id=current(),hint=Powder.match(w)?108:w.id===122?121:Optics.match(w)?22:w.id===22?46:120;
  return [carry,GUNS[hint],GUNS[16],GUNS[120],GUNS[22]].find(a=>a&&w.id!==a.id&&recipe(id,a))||GUNS[16]
 }
 function show(focus){
  close();
  const id=current(),h=HEROES[hero],item=recipe(id,w),sk=skill(id,w),side=secondary();
  const groups=list(id),selected=groups.find(g=>g.guns.includes(w));
  const tabs=HEROES.map((a,i)=>`<button data-go="labHero/${i}" aria-pressed="${hero===i}" style="--team:${a.color}"><i class="${portraitClass(i)}"></i><span>${a.name}</span></button>`).join('');
  const moves=h.skills.map((a,i)=>`<button data-go="labSkill/${i}" aria-pressed="${variant===i}">${ico(a.icon)}${i===variant?sk.name:a.name}</button>`).join('');
  const sets=groups.map(g=>`<button data-go="labSet/${g.i}" aria-pressed="${selected===g}">${g.label}</button>`).join('');
  const options=groups.map(g=>`<optgroup label="${g.label}">${g.guns.map(o=>`<option value="${key(o)}" ${o===w?'selected':''}>${short(o)}</option>`).join('')}</optgroup>`).join('');
  const hint=recipe(id,side);
  modal('combos',`联动演练`,`
   <div class="lab" style="--team:${h.color};--rarity:${COLORS[w.q]}">
    <nav class="lab-roster" aria-label="选择英雄">${tabs}</nav>
    <div class="lab-body">
     <section class="lab-stage">
      <canvas id="lab-scene" width="760" height="365" aria-label="联动招式演示"></canvas>
      <b id="lab-prompt"></b>
      <div class="lab-transport"><button data-go="labPlay"></button><button data-go="labAgain">重播</button><button data-go="labSound" data-silent></button></div>
      <div class="lab-line"><i id="lab-fill"></i></div>
     </section>
     <article class="lab-details">
      <nav class="lab-skills">${moves}</nav>
      <label class="lab-weapon">${pic('gun',w.id,'',w.alt)}<b>${short(w)}</b><small>换武器 ▾</small><select data-lab aria-label="选择联动武器">${options}</select></label>
      <nav class="lab-sets">${sets}</nav>
      <div class="lab-recipe"><b>${item.name}</b><span>冷却 ${sk.cd} 秒</span><p>${item.desc}</p></div>
     </article>
    </div>
    <footer class="lab-go">
     <div>${pic('gun',side.id,'',side.alt)}<div><small>副手 · ${side.name}</small><b>${hint?.name||'常规技能'}</b></div></div>
     ${btn('back','返回')}${btn('labFit','更换对手')}${btn('labFight',ico('play')+'开始演练','gold')}
    </footer>
   </div>`,'wide');
  labels();
  const c=$('#lab-scene');
  c.height=clamp(Math.round(c.width*(c.clientHeight/Math.max(1,c.clientWidth))),230,530);
  stage=board(c,w,id);ready=true;
  if(audible&&!paused)stage.restart();
  clock=performance.now();hold=clock+(audible?0:390);
  raf=requestAnimationFrame(loop);
  const el=focus==='select'?panel.querySelector('[data-lab]'):focus&&panel.querySelector('[data-go="'+focus+'"]');
  el?.focus?.({preventScroll:true})
 }
 window.addEventListener('resize',()=>{
  const c=screen==='combos'&&$('#lab-scene');if(!c||!stage||!c.clientWidth)return;
  const h=clamp(Math.round(c.width*c.clientHeight/c.clientWidth),230,530);
  if(h!==c.height){c.height=h;stage.drawFrame()}
 });
 function pick(cmd,i){
  if(screen!=='combos'||!cmd.startsWith('lab'))return false;
  if(cmd==='labPlay'){
   paused=!paused;labels();hold=clock=performance.now();if(paused)Sound.stopPreview()
  }else if(cmd==='labAgain'||cmd==='labSound'){
   if(cmd==='labSound'){
    audible=!audible;
    if(audible){
     if(!audioOn||!Sound.levels.fx)Sound.volume('fx',Sound.levels.fx||76);
     else Sound.init()
    }
   }
   Sound.stopPreview();paused=false;stage.restart();labels();hold=clock=performance.now()
  }else if(cmd==='labFit'||cmd==='labFight'){
   close();Arena.equipCombo(hero,variant,w,secondary(),cmd==='labFight')
  }else{
   if(cmd==='labHero'&&hero!==i){hero=i;variant=preferred[i];w=choose(current(),GUNS[primary[i]])}
   if(cmd==='labSkill'){variant=i;w=choose(current(),w)}
   if(cmd==='labSet')w=list(current()).find(g=>g.i===i).guns[0];
   show(cmd+'/'+i)
  }
  return true
 }
 document.addEventListener('change',e=>{
  if(screen!=='combos'||!e.target.matches('select[data-lab]'))return;
  w=choose(current(),forms.find(o=>key(o)===e.target.value));show('select')
 });
 function back(){close();Arena.show()}
 function summary(r){
  const id=index(r.hero,r.variant||0),info=recipe(id,r.weapon);
  if(!info)return '';
  return `<div class="lab-summary" style="--team:${HEROES[r.hero].color}"><b>${info.name}</b><small>${r.weapon.name} × ${r.activeSkill.name}</small><p>${info.desc}</p></div>`
 }
 // Bind the short cue to the existing, remappable skill button. This
 // follows custom touch layouts without adding another floating control.
 function hud(r,tip){
  const a=$('#hotkeys [data-go=skill]'),t=$('#tip'),data=Synergy.current(r),s=Synergy.live(r);
  const playing=s&&r.held===s.g&&r.weapon===s.w;
  const ready=!r.p.skillCD&&!r.room.clear;
  t.classList.remove('bond-tip');
  if(!data){
   if(a.dataset.bond){
    delete a.dataset.bond;a.style.removeProperty('--lab-a');a.style.removeProperty('--window');
    if(!Quiver.special(r)){
     a.title=r.activeSkill.name+' · '+r.activeSkill.desc;a.ariaLabel=r.activeSkill.name+'与回响'
    }
   }
   return tip
  }
  a.title=r.activeSkill.name+' × '+r.weapon.name+' · '+data.name+'\n'+data.desc;
  a.ariaLabel=r.activeSkill.name+'与回响 · '+data.name+' · '+(playing?s.cue:data.cue);
  a.style.setProperty('--lab-a',HEROES[r.hero].color);
  a.dataset.bond=playing?'live':ready?'ready':'wait';
  a.style.setProperty('--window',playing?clamp((s.end-r.time)/s.span,0,1):0);
  if(r.room.clear||!playing&&(!ready||r.elapsed>6&&!r.practice&&!r.duel))return tip;
  if(!r.practice&&r.p.mana<r.weapon.mana)return tip;
  const name=playing?s.cue:data.name;
  t.classList.add('bond-tip');
  const small=innerWidth<=680||touch&&innerHeight<=385,key=touch?'技能':Controls.label('skill');
  if(playing)return name;
  return (key.length<=3?key+' · ':'')+name+(small?'':'　'+data.cue)
 }
 return {open,pick,back,summary,recipe,hud}
})();
