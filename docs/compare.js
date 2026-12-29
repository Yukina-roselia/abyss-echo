'use strict';

// Each pane is a real practice room, driven by one common 60 Hz input clock.
// Group by attack behaviour. A second form can be chosen independently, but
// both forms still occupy one inventory slot when entering a drill.
const Compare=(()=>{
 const groups=[
  ['快枪',0,3,15,47,82,88,113,40,52,91,24],
  ['散射',2,5,19,32,28,61,99],
  ['弓弩',16,46,84,104,119,7,53,92,100,51],
  ['投掷',122,121,98,33,39,83,89,95,56,106],
  ['回旋',73,27,67],
  ['重击',22,45,50,74,76,78,79,80,81],
  ['斩击',1,6,14,17,48,60,77],
  ['刺击',30,37,54,58,71,72,75],
  ['防御',41,70,36,112,35],
  ['光束',120,13,49,109,117,20,94],
  ['爆破',11,59,85,93,108,25],
  ['追踪',12,31,42,66,87,90,110,114,116],
  ['特殊弹',9,29,43,55,69,18,86,8,26],
  ['阵地',34,38,96,97,101,105,107,118],
  ['引力',10,63,115],
  ['法器',4,21,23,44,64,65,68,102,103],
  ['音律',57,62,111]
 ];
 const pairs=[['快枪',0,3],['蓄力弓',16,46],['投掷',122,121],['重击',22,45],['光束',120,13],['双形态',47,47]];
 const group=w=>groups.find(g=>g.includes(w.id));
 const key=w=>w.id+(w.alt?'b':'');
 let choices;
 const available=()=>choices??=groups.map(([title,...ids])=>`<optgroup label="${title}">${ids.flatMap(id=>[GUNS[id],FORMS[id]]).filter(Boolean).map(w=>`<option value="${key(w)}">${w.name}${w.mode?' · '+w.mode:''}</option>`).join('')}</optgroup>`).join('');
 let backTo,arms=[],tracks=[],paused,mono,slow,raf=0,prev=0,fraction=0,frame=0,end=0,audible=-1;
 let pending=-1,expires=0,enabled;
 const soundEnabled=()=>audioOn&&Sound.levels.fx>0;
 function sibling(w,other){
  const [, ...ids]=group(w),i=ids.indexOf(w.id);
  const id=ids[(i+(ids[(i+1)%ids.length]===other?.id?2:1))%ids.length];
  return GUNS[id]
 }
 function open(id=0,alt=false){
  if(screen==='compare')return;
  backTo={page:screen,top:screen==='book'?$('.gallery').scrollTop:panel.scrollTop,button:screen==='book'?'compare/'+id:'compare'};
  const w=armOf(id,alt),p=pairs.find(([,a,b])=>a===id||b===id);
  const partner=FORMS[id]?armOf(id,!alt):p?GUNS[p[1]===id?p[2]:p[1]]:sibling(w);
  paused=reduced;mono=slow=false;
  const buttons=pairs.map(([name],i)=>`<button data-go="cmPair/${i}">${name}</button>`).join('');
  modal('compare','武器对照',`<div class="cm-sets">${buttons}</div>
   <div class="cm-panes"><section></section><section></section></div>
   <div class="cm-foot"><div class="cm-controls">
    <button data-go="cmPause"></button>
    <button data-go="cmReplay">重播</button>
    <button data-go="cmStep" title="暂停并前进一帧">逐帧</button>
    <button data-go="cmSlow" aria-pressed="false">慢放</button>
    <button data-go="cmMono" aria-pressed="false">黑白</button>
   </div>${btn('back','返回',run?'gold':'')}${run?'':btn('cmEquip','带入演练','gold')}</div>`,'wide');
  show([w,partner])
 }
 function soundLabels(retry=-1){
  enabled=soundEnabled();
  tracks.forEach(({sound,name},i)=>{
   const button=sound.parentNode;
   sound.textContent=!enabled?'已静音':pending===i?'载入中':audible===i?'试听中':retry===i?'重试':'试听';
   button.ariaPressed=String(pending===i||audible===i);
   button.ariaLabel=(!enabled?'静音重播':pending===i?'取消试听':retry===i?'重新试听':'重播并试听')+name
  })
 }
 function hush(retry=false){
  const i=audible>=0?audible:pending;
  if(i<0)return;
  if(audible>=0)Sound.stopPreview();
  audible=pending=-1;
  soundLabels(retry?i:-1)
 }
 // A pending audition belongs to the current pair only. Keep both rooms
 // running silently while the FX decode, then restart on the same clock.
 function checkAudio(ms){
  if(enabled!==soundEnabled())soundLabels();
  if(pending<0&&audible<0)return;
  if(document.hidden||!enabled)return hush();
  if(pending<0)return;
  const state=Sound.previewReady;
  if(state==='failed'||ms>=expires)return hush(true);
  if(state!=='ready')return;
  audible=pending;pending=-1;
  soundLabels();restart();prev=fraction=0;draw()
 }
 function stop(){
  cancelAnimationFrame(raf);hush();tracks=[]
 }
 function close(){
  stop();
  if(backTo.page==='guide'){guide();panel.scrollTop=backTo.top}
  else if(backTo.page==='book'){book();$('.gallery').scrollTop=backTo.top}
  else return home();
  $('[data-go="'+backTo.button+'"]')?.focus({preventScroll:true})
 }
 function draw(){
  for(const tr of tracks){
   const {r,c,badge}=tr;
   Paint.preview(c,r,false);
   const text=r.windup?'蓄力':r.rangeDmg&&r.time-r.lastRange<.18?'命中':tr.attack>frame?'出手':
    r.blades.length?'出招':r.bullets.some(b=>b.friend)?'飞行':r.hazards.length?'持续':r.held.fired?'收招':'准备';
   if(text!==badge.textContent)badge.textContent=text;
   tr.progress.style.transform='scaleX('+frame/end+')'
  }
 }
 function resize(){
  if(screen!=='compare'||!tracks.length)return;
  for(const {c} of tracks){
   if(!c.clientWidth||!c.clientHeight)continue;
   c.height=clamp(Math.round(c.width*c.clientHeight/c.clientWidth),130,520)
  }
  draw()
 }
 // Keep the same world-to-screen scale within a family. Preserve the
 // real target spacing and the props needed for each weapon's mechanism.
 function align(){
  if(group(arms[0])!==group(arms[1]))return;
  const [a,b]=tracks.map(tr=>tr.r.showcase);
  a.span=b.span=Math.max(a.span,b.span);
  a.depth=b.depth=Math.max(a.depth,b.depth)
 }
 function restart(){
  frame=0;
  for(const tr of tracks){tr.restart();tr.attack=0}
  align()
 }
 function step(){
  if(frame>=end){if(audible>=0)hush();restart()}
  frame++;
  for(const tr of tracks){
   const r=tr.r;
   tr.tick(true);
   if(r.frame?.shot)tr.attack=frame+9;
  }
 }
 function loop(ms){
  if(screen!=='compare'||!tracks[0]?.c.isConnected)return stop();
  if(paused)return;
  checkAudio(ms);
  if(document.hidden)prev=0;
  else if(!prev||ms-prev>=32){
   // Bound rendering cost even on high refresh displays. Keep the game's
   // simulation step intact, including the events between adjacent draws.
   fraction+=(prev?Math.min(100,ms-prev):17)*(slow?.015:.06);
   prev=ms;
   if(fraction>=1){
    while(fraction>=1){step();fraction--}
    draw()
   }
  }
  raf=requestAnimationFrame(loop)
 }
 function pause(value){
  paused=value;
  cancelAnimationFrame(raf);prev=fraction=0;
  const b=$('[data-go=cmPause]');
  b.innerHTML=ico(paused?'play':'pause')+(paused?'播放':'暂停');Art.icons(b);
  if(paused)hush();
  else raf=requestAnimationFrame(loop)
 }
 function replay(i=-1){
  const cancel=i>=0&&pending===i;
  hush();
  if(cancel)return;
  if(i>=0&&soundEnabled()&&!document.hidden){
   pending=i;expires=performance.now()+12000;
   soundLabels();checkAudio(performance.now())
  }else{
   if(i>=0)soundLabels();
   restart();draw()
  }
  pause(false)
 }
 function lane(el,i,options){
  const w=arms[i],name=w.name+(w.mode?' · '+w.mode:'');
  el.style.setProperty('--tone',COLORS[w.q]);
  el.innerHTML=`<div class="cm-header">
    <label>${pic('gun',w.id,'',w.alt)}<span><b>${w.name}</b><small>${w.mode||group(w)[0]}</small></span>
    <select data-compare="${i}" aria-label="更换${i?'右':'左'}侧武器">${options}</select></label>
    <button data-go="cmNext/${i}" aria-label="更换${i?'右':'左'}侧同类武器">换同类</button>
   </div>
   <button class="cm-live" data-go="cmSound/${i}">
    <canvas width="520" height="248"></canvas><span></span><small></small><em></em>
   </button>
   <div class="arm-stats">${armStats(w)}</div>
   <p>${w.desc}</p>`;
  decorate(el);
  const select=el.querySelector('select');
  select.value=key(w);
  select.onchange=()=>{
   const value=select.value;
   change(i,armOf(parseInt(value,10),value.endsWith('b')));
   $('[data-compare="'+i+'"]').focus({preventScroll:true})
  };
  const c=el.querySelector('.cm-live canvas');
  function listen(type,q){
   if(audible!==i||paused||document.hidden||!c.isConnected||screen!=='compare')return;
   if(type==='shot')Sound.shot(q,true);
   else if(type==='ailment')Sound.ailment(q,true)
  }
  const clip=Arena.rehearse(c,w.id,!!w.alt,false,listen);
  return {...clip,c,name,attack:0,sound:el.querySelector('.cm-live small'),badge:el.querySelector('.cm-live span'),progress:el.querySelector('.cm-live em')}
 }
 function change(i,w){
  const next=arms.slice();
  if(next[1-i]===w)next[1-i]=next[i];
  next[i]=w;
  show(next)
 }
 function show(next){
  stop();arms=next;
  const [a,b]=arms;
  $$('.cm-sets button').forEach((button,i)=>{
   const [,x,y]=pairs[i];
   button.ariaPressed=String(a.id===x&&b.id===y||a.id===y&&b.id===x)
  });
  const equip=$('[data-go=cmEquip]');
  if(equip){
   equip.textContent=a.id===b.id?'带左侧演练':'带入演练';
   equip.title=a.id===b.id?'两种形态共用主武器栏，副武器带老式左轮':'左侧为主武器，右侧为副武器'
  }
  tracks=$$('.cm-panes section').map((el,i)=>lane(el,i,available()));
  soundLabels();align();
  end=Math.max(...tracks.map(tr=>tr.end));
  frame=0;
  if(paused){
   // Start with both attacks on screen and preserve the common time when
   // the next input is a single frame rather than the play button.
   for(const tr of tracks)tr.openingPose();
   frame=Math.max(...tracks.map(tr=>tr.r.step));
   for(const tr of tracks)for(let i=tr.r.step;i<frame;i++)tr.tick(true)
  }else for(let i=0;i<12;i++)step();
  resize();pause(paused)
 }
 function command(cmd,i){
  if(cmd==='compare'){open(Number.isFinite(i)?i:0,screen==='book'&&bookModes.has(i));return true}
  if(screen!=='compare')return false;
  switch(cmd){
   case 'sound':
    // The global toggle runs immediately after this handler returns false.
    hush();
    queueMicrotask(()=>{if(screen==='compare')soundLabels()});
    return false;
   case 'cmPair':{const [,a,b]=pairs[i];show([GUNS[a],armOf(b,a===b)]);break}
   case 'cmNext':change(i,sibling(arms[i],arms[1-i]));$('[data-go="cmNext/'+i+'"]').focus({preventScroll:true});break;
   case 'cmPause':pause(!paused);break;
   case 'cmReplay':replay();break;
   case 'cmStep':if(!paused)pause(true);step();draw();break;
   case 'cmSlow':slow=!slow;$('[data-go=cmSlow]').ariaPressed=String(slow);break;
   case 'cmMono':mono=!mono;$('.cm-panes').classList.toggle('mono',mono);$('[data-go=cmMono]').ariaPressed=String(mono);break;
   case 'cmSound':replay(i);break;
   case 'cmEquip':if(!run){stop();Arena.fromPair(...arms)}break;
   default:return false
  }
  return true
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
 window.addEventListener('resize',resize);
 return {open,close,command}
})();
