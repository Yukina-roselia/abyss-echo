'use strict';
// Keep bindings separate from the adventure save: restarting a run never
// resets the keyboard, touch layout or camera preferences.
const Controls=(()=>{
 const schema={
  up:['向上移动','KeyW','ArrowUp'],left:['向左移动','KeyA','ArrowLeft'],
  down:['向下移动','KeyS','ArrowDown'],right:['向右移动','KeyD','ArrowRight'],
  fire:['瞄准射击','Mouse0'],lock:['锁定射击','KeyJ'],
  dash:['闪避','Space','ShiftLeft','Mouse2'],skill:['技能与回响','KeyE'],
  swap:['切换武器','KeyQ'],reload:['回魔','KeyR'],auto:['自动开火','KeyC'],
  use:['互动 / 切换形态','KeyF'],sell:['回收武器','KeyX'],gain:['领取强化','KeyH'],
  map:['地图 / 试武换装','KeyM'],pause:['暂停 / 继续','KeyP'],
  closer:['缩小视野','Equal'],wider:['扩大视野','Minus']
 };
 const names={Space:'空格',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',ShiftLeft:'左Shift',ShiftRight:'右Shift',ControlLeft:'左Ctrl',ControlRight:'右Ctrl',Enter:'回车',Backspace:'退格',Tab:'Tab',Delete:'Del',Minus:'−',Equal:'+',Backquote:'`',BracketLeft:'[',BracketRight:']',Semicolon:';',Slash:'/',Backslash:'\\',Quote:"'",Period:'.',Comma:',',Mouse0:'左键',Mouse1:'中键',Mouse2:'右键',Mouse3:'侧键1',Mouse4:'侧键2',NumpadAdd:'数字+',NumpadSubtract:'数字−',NumpadEnter:'数字回车',NumpadDecimal:'数字点',NumpadMultiply:'数字×',NumpadDivide:'数字÷'};
 const valid=c=>typeof c==='string'&&(Object.hasOwn(names,c)||/^(Key[A-Z]|Digit\d|Numpad\d|Home|End|PageUp|PageDown|Insert)$/.test(c));
 const describe=c=>names[c]||c?.replace(/^(Key|Digit)/,'').replace('Numpad','数字')||'＋';
 const limits={roam:[65,300],fight:[90,250]};
 const all=Object.keys(schema),reverse=new Map();
 const vision={roam:100,fight:100},sensitivity={move:100,aim:100,mouse:100,assist:100};
 let binds={},capturing=null,from='home',tab='key',samples={},flash='',volatile=false;
 const label=k=>describe(binds[k].find(Boolean));
 const movement=()=>['up','left','down','right'].map(label).join('');
 const actionOf=code=>reverse.get(code)?.[0];
 const down=k=>binds[k].some(code=>code&&keys.has(code));
 const clampRange=(k,x)=>clamp(Math.round(x/5)*5,...limits[k]);
 const portrait=()=>innerHeight>innerWidth;
 function index(){
  reverse.clear();
  for(const k of all)binds[k].forEach((code,i)=>{if(code)reverse.set(code,[k,i])})
 }
 function defaults(){
  for(const [k,list] of Object.entries(schema))binds[k]=[list[1],list[2]||null,list[3]||null];
  index()
 }
 function init(){
  defaults();
  const state=storage.read('controls',{}),seen=new Set();
  // A partial or corrupt preference must not disable an important action.
  const ok=all.every(k=>{
   const row=state?.keys?.[k];
   return Array.isArray(row)&&row.length===3&&row.some(Boolean)&&row.every(c=>{
    if(c===null)return true;
    if(!valid(c)||seen.has(c))return false;
    seen.add(c);return true
   })
  });
  if(ok){binds=state.keys;index()}
  for(const k in sensitivity)if(Number.isFinite(state?.sensitivity?.[k])){
   sensitivity[k]=clamp(Math.round(state.sensitivity[k]/5)*5,k==='assist'?0:50,200)
  }
  for(const k in limits)if(Number.isFinite(state?.vision?.[k]))vision[k]=clampRange(k,state.vision[k]);
 }
 function save(){
  volatile=!storage.set('controls',{keys:binds,vision,sensitivity});
  needsHUD=true;
  if(run)run.vision=vision;
  if(typeof autoFire!=='undefined')Aim.sync()
 }
 function guideRows(){
  return [[movement(),'移动'],...all.slice(4).map(k=>[binds[k].filter(Boolean).map(describe).join(' / '),schema[k][0]])]
 }
 function row(k){
  return `<div class="keyline"><span>${schema[k][0]}</span>${binds[k].map((c,i)=>`<button class="keycap${c?'':' empty'}" data-go="bind/${k}/${i}" aria-label="${schema[k][0]} 键位 ${i+1} ${c?describe(c):'未设置'}">${describe(c)}</button>`).join('')}</div>`
 }
 function keyboard(){
  return `<div id="keynote" role="status">${flash||'点选键位，再按键盘或鼠标。重复键位会自动互换。'}</div>
   <div class="binding-grid">${all.map(row).join('')}</div>`
 }

 function sensitivityPane(){
  const grid=[
   ['move','移动摇杆','向上调，拇指推得更短就能全速移动'],
   ['aim','瞄准摇杆','向上调，小幅拖动即可手动瞄准'],
   ['mouse','鼠标准星','战斗时调整准星跟随距离，100% 跟随指针'],
   ['assist','辅助瞄准','向上调，更容易锁定接近准星的目标']
  ];
  const rows=grid.map(([id,label,tip])=>`<div class="sense-line"><div><b>${label}</b><small>${tip}</small></div><div class="scale-row"><button aria-label="降低${label}灵敏度" data-go="senseMinus/${id}">−</button><input aria-label="${label}灵敏度" data-sense="${id}" id="sense-${id}" type="range" min="${id==='assist'?0:50}" max="200" step="5" value="${sensitivity[id]}"><button aria-label="提高${label}灵敏度" data-go="sensePlus/${id}">＋</button></div><output for="sense-${id}">${sensitivity[id]}%</output></div>`).join('');
  return `<div class="sense-box">${rows}</div>`
 }
 function tune(k,n){
  if(!Object.hasOwn(sensitivity,k)||!Number.isFinite(n))return;
  sensitivity[k]=clamp(Math.round(n/5)*5,k==='assist'?0:50,200);
  const el=$('#sense-'+k);
  if(el){el.value=sensitivity[k];$('output[for=sense-'+k+']').textContent=sensitivity[k]+'%'}
  save()
 }
 function zoomLine(k){
  const [low,high]=limits[k],isFree=k==='roam';
  return `<div class="fov-item"><div><b>${isFree?'探索视野':'战斗视野'}</b><output for="zoom-${k}">${vision[k]}%</output></div>
   <canvas id="sample-${k}" aria-label="${isFree?'探索跟随':'战斗固定'}预览"></canvas>
   <div class="scale-row"><button data-go="narrow/${k}" aria-label="缩小视野">－</button><input aria-label="${isFree?'探索视野':'战斗视野'}" id="zoom-${k}" type="range" data-scale="${k}" min="${low}" max="${high}" step="5" value="${vision[k]}"><button data-go="wide/${k}" aria-label="扩大视野">＋</button></div>
   <span>${isFree?'65% – 300%　跟随英雄':'90% – 250%　战斗时固定'}</span></div>`
 }
 function previews(k){
  const c=$('#sample-'+k);if(!c)return;
  let sample=samples[k];
  if(!sample){
   if(run&&(k==='roam')===run.exploring)sample=run;
   else{
    sample=new EncounterRun(choice,null,()=>{});
    if(k==='fight'){
     sample.enter(0,2);
     sample.p.x=357;sample.p.y=CY;
     for(const o of sample.pending)sample.createEnemy(o);
     sample.pending=[];sample.effects=[]
    }
   }
   samples[k]=sample
  }
  sample.vision=vision;
  Paint.preview(c,sample,touch)
 }
 function zoom(k,amount,absolute=false){
  if(!Object.hasOwn(limits,k)||!Number.isFinite(amount))return;
  vision[k]=clampRange(k,absolute?amount:vision[k]+amount);
  save();
  if(screen==='settings'){
   const slider=$('#zoom-'+k);
   if(slider){slider.value=vision[k];$('output[for=zoom-'+k+']').textContent=vision[k]+'%';previews(k)}
  }else if(run)run.message((k==='roam'?'探索':'战斗')+'视野 · '+vision[k]+'%',.85)
 }
 function adjust(amount){if(screen==='play')zoom(run.exploring?'roam':'fight',amount)}
 function show(name=tab){
  const before=panel.scrollTop,same=screen==='settings'&&tab===name;
  tab=name;capturing=null;
  const tabs=[['key','键鼠键位'],['touch','触控布局'],['sense','灵敏度'],['view','视野大小'],['mix','声音']];
  const head=`<div class="tabs pref-tabs">${tabs.map(([k,txt])=>`<button data-go="pref/${k}" class="${k===tab?'active':''}">${txt}</button>`).join('')}</div>`;
  const layout=`<div id="pad-settings"><div class="pad-diagram"><div>${ico('pad')}</div><div><b>横屏布局</b><span>${TouchLayout.custom()?'已自定义':'默认布局'}</span></div></div>
   <p>${innerWidth<=innerHeight?'请先将屏幕转到横向。':'拖动按键和摇杆，单独调整大小和不透明度。<br>两侧摇杆都能切换浮动或固定中心。'}</p>
   <div class="buttons">${innerWidth>innerHeight?btn('layout','编辑触控布局','gold'):''}</div></div>`;
  const lens=()=>`<div class="fov-stack">${zoomLine('roam')}${zoomLine('fight')}</div>
   <p class="pref-note">百分比越大，看得越远。${touch?'两种视野分别保存。':'游戏中也可以用「'+label('wider')+'」和「'+label('closer')+'」调节。'}</p>`;
  modal('settings','游戏设置',head+(tab==='key'?keyboard():tab==='sense'?sensitivityPane():tab==='view'?lens():tab==='mix'?Sound.pane():layout)+
   `<div class="pref-foot"><span>${(tab==='touch'?TouchLayout.failed():volatile)?'无法保存，仅本次有效':tab==='touch'?'布局保存在此浏览器':'更改自动保存到本机'}</span><div>${btn('prefReset',tab==='touch'?'恢复默认布局':'恢复默认')}${btn('back','完成','gold')}</div></div>`,'wide');
  if(same)panel.scrollTop=before;
  flash='';
  if(tab==='view'){previews('roam');previews('fight')}
 }
 function open(){
  from=screen;flash='';samples={};show(touch?'touch':'key')
 }
 function backTo(){
  if(capturing){cancel();return}
  samples={};needsHUD=true;
  if(from==='pause')displayMode('pause');else home()
 }
 function cancel(){
  if(capturing){capturing=null;$('#capture')?.remove();panel.querySelector('[aria-pressed=true]')?.removeAttribute('aria-pressed')}
 }
 function capture(k,i){
  cancel();capturing={k,i};
  $(`[data-go="bind/${k}/${i}"]`).setAttribute('aria-pressed','true');
  const allow=binds[k][i]&&binds[k].filter(Boolean).length>1;
  panel.insertAdjacentHTML('beforeend',`<div id="capture"><div><b>${schema[k][0]}</b><span>按下新键位，或在此点按鼠标按键</span><span id="capture-note">按 Esc 取消</span>
  <div class="buttons">${allow?btn('unbind','清空此键'):''}${btn('cancelBind','取消')}</div></div></div>`)
 }
 function assign(code){
  if(!capturing)return;
  const {k,i}=capturing,old=binds[k][i];
  if(code===null&&binds[k].filter(Boolean).length<=1)return;
  if(code!==null&&!valid(code)){$('#capture-note').textContent='此键由系统保留，请换一个键';return}
  const other=reverse.get(code);
  if(other&&old!==code){
   const [name,j]=other;
   if(!old&&k!==name&&binds[name].filter(Boolean).length===1){
    $('#capture-note').textContent='这是「'+schema[name][0]+'」的唯一按键，请改选已有键位互换';return
   }
   binds[name][j]=old;
   flash=schema[k][0]+' 与 '+schema[name][0]+' 已调整'
  }else flash=schema[k][0]+(code?' · '+describe(code):' · 已移除备用键');
  binds[k][i]=code;index();save();show('key')
 }
 function process(cmd,k,i){
  switch(cmd){
   case 'settings':open();break;
   case 'pref':show(k);break;
   case 'bind':capture(k,+i);break;
   case 'cancelBind':cancel();break;
   case 'unbind':assign(null);break;
   case 'senseMinus':case 'sensePlus':tune(k,sensitivity[k]+(cmd==='sensePlus'?5:-5));break;
   case 'narrow':case 'wide':zoom(k,cmd==='wide'?5:-5);break;
   case 'listen':audioOn=!audioOn;storage.set('sound',audioOn);Sound.init();Sound.mix();updateTools();show();break;
   case 'previewfx':
    if(!audioOn||!Sound.levels.fx){Sound.volume('fx',Sound.levels.fx||76);show()}
    Sound.previewArm();break;
   case 'prefReset':
    if(tab==='mix')Sound.reset();
    if(tab==='sense')for(const k in sensitivity)sensitivity[k]=100;
    if(tab==='key'){defaults();flash='键位已恢复默认'}
    if(tab==='view'){vision.roam=vision.fight=100}
    if(tab==='touch')TouchLayout.reset();
    save();show();break;
   case 'layout':TouchLayout.open();break;
   case 'layoutMode':case 'layoutFloat':TouchLayout.setMode(cmd==='layoutMode');break;
   case 'layoutOne':TouchLayout.resetDraft(true);break;
   case 'layoutReset':TouchLayout.resetDraft();break;
   case 'layoutFlip':$('#edit-dock').classList.toggle('below');break;
   case 'layoutSave':TouchLayout.finish(true);break;
   case 'layoutCancel':TouchLayout.finish(false);break;
   default:return false
  }
  return true
 }
 function key(e){
  if(!capturing)return false;
  if(e.metaKey||e.altKey||e.ctrlKey&&!e.code.startsWith('Control'))return true;
  e.preventDefault();
  if(!e.repeat){if(e.code==='Escape')cancel();else assign(e.code)}
  return true
 }
 document.addEventListener('pointerdown',e=>{
  if(!capturing||e.target.closest('button')||e.pointerType!=='mouse')return;
  e.preventDefault();e.stopPropagation();assign('Mouse'+e.button)
 },true);
 // Use an explicit tap in the settings UI. Native scrolling still cancels
 // it, and the browser cannot leak a delayed click into the next screen.
 let tap=null;
 document.addEventListener('touchstart',e=>{
  const btn=e.target.closest('button[data-go]');
  tap=null;
  if(!btn||btn.disabled||!['settings','layout'].includes(screen)||e.touches.length!==1)return;
  const t=e.touches[0];tap={btn,x:t.clientX,y:t.clientY,id:t.identifier}
 },{passive:true});
 document.addEventListener('touchmove',e=>{
  if(tap&&Math.hypot(tap.x-e.touches[0].clientX,tap.y-e.touches[0].clientY)>10)tap=null
 },{passive:true});
 document.addEventListener('touchcancel',()=>tap=null);
 document.addEventListener('touchend',e=>{
  const v=tap;tap=null;
  if(!v||!v.btn.isConnected||v.btn.disabled)return;
  const t=e.changedTouches[0];
  if(t.identifier!==v.id||Math.hypot(t.clientX-v.x,t.clientY-v.y)>10)return;
  if(e.cancelable){e.preventDefault();v.btn.click()}
 },{passive:false});
 document.addEventListener('contextmenu',e=>{if(screen==='settings'||screen==='layout')e.preventDefault()});
 document.addEventListener('input',e=>{if(e.target.dataset.sense)tune(e.target.dataset.sense,+e.target.value);if(e.target.dataset.scale)zoom(e.target.dataset.scale,+e.target.value,true)});
 window.addEventListener('resize',()=>{
  if(screen==='settings'&&!capturing){
   if(tab==='view'){previews('roam');previews('fight')}
   if(tab==='touch')show('touch')
  }
 });
 return {init,process,key,down,actionOf,label,movement,guideRows,backTo,show,vision,adjust,portrait,sensitivity}
})();

// Render the editor and the live HUD from the same normalized coordinates.
// Layout editing is independent of a run and never writes a room checkpoint.
const TouchLayout=(()=>{
 const ids={
  move:['#move','移动',null,'移动摇杆'],aim:['#aim','射击',null,'射击摇杆'],
  dash:['#hotkeys [data-go=dash]','闪避','dash'],skill:['#hotkeys [data-go=skill]','技能','echo'],
  reload:['#gun','回魔','mana','主武器 · 回魔'],swap:['#reserve','换枪','reverse'],auto:['#auto','自动','crit','自动开火'],
  use:['#loot','互动',null,'互动 / 变形'],sell:['#sell','回收','coin','回收武器'],
  gain:['#gain','强化','echo','领取强化'],depart:['#depart','出发','play','营地出发'],
  map:['#minimap','地图','book','地图 / 试武换装'],pause:['#tools [data-go=pause]','暂停','pause']
 };
 const isStick=k=>k==='move'||k==='aim';
 const el=k=>$(ids[k][0]);
 // Only landscape is playable. Retain any older portrait preset verbatim.
 let layouts={},draft=null,drag=null,selected='move',view=null,ready=false,warning=false;
 const custom=()=>!!layouts.landscape,fixed=k=>isStick(k)&&layouts.landscape?.[k]?.fixed===true;
 let safe={l:0,r:0,t:0,b:0};
 function measure(){
  const style=getComputedStyle(root);
  for(const k in safe)safe[k]=parseFloat(style.getPropertyValue('--safe-'+k))||0
 }
 function init(){
  measure();ready=true;
  const saved=storage.read('touchProfiles',{});
  if(saved?.portrait&&typeof saved.portrait==='object')layouts.portrait=saved.portrait;
  const src=saved?.landscape;
  if(!src||typeof src!=='object')return;
  // Read each control separately. The 12-control version has no opacity,
  // motion mode or camp exit, and still has valid hand-placed coordinates.
  const recovered={};
  for(const k in ids){
   const v=src[k];
   if(!v||!Number.isFinite(v.x)||!Number.isFinite(v.y)||!Number.isFinite(v.s)||
      v.x<0||v.x>1||v.y<0||v.y>1||v.s<.7||v.s>1.6)continue;
   recovered[k]={x:v.x,y:v.y,s:v.s,o:Number.isFinite(v.o)?clamp(v.o,.1,1):1};
   if(v.home===true)recovered[k].home=true;
   if(isStick(k))recovered[k].fixed=v.fixed===true
  }
  if(Object.keys(recovered).length)layouts.landscape=recovered
 }
 function nearest(x,y){
  let closest,score=Infinity;
  for(const k of ['aim','move']){
   if(fixed(k))continue;
   const b=el(k).getBoundingClientRect(),d=Math.hypot(x-b.left-b.width/2,y-b.top-b.height/2)/b.width;
   if(d<1.02&&d<score){closest=k;score=d}
  }
  return closest
 }
 function geometry(){
  const w=innerWidth,h=innerHeight,W=w-safe.l-safe.r,H=h-safe.t-safe.b,v=Math.min(W,H),tiny=W<=610;
  const pad=clamp(.25*v,76,144),act=clamp(.128*v,42,68),bar=clamp(.117*v,42,65);
  const edge=clamp(.036*v,8,22),u=clamp(W*.207,94,131),bh=clamp(H*.1,38,50);
  const gun=tiny?81:clamp(W*.15,105,176);
  const out={},set=(id,x,y,a,b=a)=>{out[id]={x:(x+safe.l)/w,y:(y+safe.t)/h,width:a,height:b}};
  const base=H-pad*.5-edge;
  set('move',edge+pad*.5,base,pad);
  set('aim',W-edge-pad*.5,base,pad);
  const left=W-edge-pad-act*.5-10;
  set('dash',left,base,act);
  set('skill',left+act*.84,base-pad*.5-act*.57-6,act);
  const cy=H-bar*.5-9;
  const start=clamp(W*.47-(gun+2*bar+12),edge+pad+8,left-act/2-gun-2*bar-20);
  set('reload',start+gun/2,cy,gun,bar);
  set('swap',start+gun+bar*.5+6,cy,bar);
  set('auto',start+gun+bar*1.5+12,cy,bar);
  const row=H-Math.max(tiny?113:80,H*.13,bar+bh*.5+21);
  set('use',W*.5+u*.5+4,row,u,bh);
  set('sell',W*.5-u*.43-4,row,u*.86,bh);
  set('gain',edge+43,clamp(H*.18,105,165),86,38);
  set('map',W-99,26,80,42);
  set('pause',W-28,26,42);
  set('depart',W-56,70,96,36);
  return out
 }
 function defaults(g=geometry()){
  const out={};
  for(const [k,d] of Object.entries(g)){
   out[k]={x:d.x,y:d.y,s:1,o:1,home:true};
   if(isStick(k))out[k].fixed=false
  }
  return out
 }
 // Use the actual scaled bounds for safe areas, hit targets and preview.
 function center(a,g){
  const w=innerWidth,h=innerHeight,dx=g.width*a.s/2+5,dy=g.height*a.s/2+5;
  return {x:clamp(w*(a.home?g.x:a.x),safe.l+dx,w-safe.r-dx),
          y:clamp(h*(a.home?g.y:a.y),safe.t+dy,h-safe.b-dy)}
 }
 function place(n,a,g){
  const {x,y}=center(a,g);
  n.classList.add('free-bind');
  for(const [v,val] of Object.entries({cx:x+'px',cy:y+'px',bw:g.width+'px',bh:g.height+'px',bs:a.s,bo:a.o})){
   n.style.setProperty('--'+v,val)
  }
 }
 // A saved left-handed layout can put a pad right where a weapon card or a
 // hint used to be. Reflow only on a layout/content change, never per frame.
 let lastFit='';
 function fitHUD(){
  const item=$('#dropinfo'),hint=$('#tip'),boon=$('#boon'),tape=$('#memory-track'),tuned=root.classList.contains('arranged');
  const stamp=[innerWidth,innerHeight,tuned,run.index,run.exploring,run.vision?.roam,item.hidden,$('#boon').hidden,$('#memory-track').hidden,item.dataset.item,hint.textContent,$('#loot').hidden,$('#gain').hidden,$('#sell').hidden,$('#depart').hidden,run.room.kind].join('|');
  if(lastFit===stamp)return;
  lastFit=stamp;
  for(const n of [item,hint,boon,tape]){
   n.style.removeProperty('top');n.style.removeProperty('bottom');n.style.removeProperty('visibility')
  }
  if(!touch&&item.hidden)return;
  const w=innerWidth,h=innerHeight;
  if(!tuned&&item.hidden)return;
  const visible=n=>n&&!n.hidden&&n.offsetWidth>0;
  const avoid=Object.keys(ids).map(el).concat($$('#kits,#vitals,#roomtitle,#bossbar'+(tuned?'':',#memory-track'))).filter(n=>visible(n)&&(n.id!=='memory-track'||!run.room.clear)).map(n=>n.getBoundingClientRect());
  if(run.exploring){
   const y=h*(Paint.camera.turn?.451:.5);
   const rad=Math.min(h*.115,Math.max(48,64*Paint.camera.s));
   avoid.push({left:w/2-rad,right:w/2+rad,top:y-rad,bottom:y+rad});
   const o=run.target;
   if(o?.box?.ground){
    const p=Paint.point(o.x,o.y),s=Paint.camera.s;
    avoid.push({left:p.x-29*s,right:p.x+29*s,top:p.y-35*s,bottom:p.y+13*s})
   }
   if(run.room.kind==='forge'&&!run.room.used){
    for(const o of run.targets){
     const p=Paint.point(o.x,o.y),r=29*Paint.camera.s;
     avoid.push({left:p.x-r,right:p.x+r,top:p.y-r*1.8,bottom:p.y+r})
    }
   }
  }
  for(const n of (tuned?[boon,tape,item,hint]:[item,hint])){
   if(!visible(n)||!n.textContent)continue;
   const b=n.getBoundingClientRect();
   let y=b.top,score=Infinity;
   const test=top=>{
    if(top<safe.t+3||top+b.height>h-safe.b-3)return;
    const bottom=top+b.height;
    let cost=Math.abs(top-b.top);
    for(const box of avoid){
     const dx=Math.min(b.right,box.right+4)-Math.max(b.left,box.left-4);
     const dy=Math.min(bottom,box.bottom+4)-Math.max(top,box.top-4);
     if(dx>0&&dy>0)cost+=h+dx*dy
    }
    if(cost<score){score=cost;y=top}
   };
   test(b.top);
   if(score>0)for(let k=safe.t+4;k<h-b.height-2-safe.b;k+=5)test(k);
   if(score>=h&&n===hint){n.style.visibility='hidden';continue}
   if(y!==b.top){n.style.bottom='auto';n.style.top=y+'px'}
   avoid.push({left:b.left,right:b.right,top:y,bottom:y+b.height})
  }
 }


 function overlaps(b,c){
  const dx=Math.min(b.right,c.right)-Math.max(b.left,c.left);
  const dy=Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top);
  return dx>.32*Math.min(b.width,c.width)&&dy>.32*Math.min(b.height,c.height)
 }
 // A phone can gain or lose usable area when the browser bar or a notch
 // changes sides. Resolve collisions on a copy, keeping the saved profile.
 function fitted(g){
  const data={...defaults(g),...layouts.landscape};
  if(!custom()||innerWidth<=innerHeight)return data;
  const boxes=[];
  // Preserve hand-placed sticks first. Leave the newly added camp button
  // until last, so it never displaces a binding from an older profile.
  const order=['move','aim','pause','map','skill','dash','reload','swap','auto','use','sell','gain','depart'];
  order.sort((a,b)=>Number(!!data[a].home)-Number(!!data[b].home));
  for(const k of order){
   const a=data[k],d=g[k],width=d.width*a.s,height=d.height*a.s;
   const at=(x,y)=>({left:x-width/2,top:y-height/2,right:x+width/2,bottom:y+height/2,width,height});
   const {x,y}=center(a,d);
   let box=at(x,y);
   if(boxes.some(c=>overlaps(box,c))){
    let best=Infinity;
    const xs=[x,safe.l+5+width/2,innerWidth-safe.r-5-width/2],ys=[y,safe.t+5+height/2,innerHeight-safe.b-5-height/2];
    for(const b of boxes){
     xs.push(b.left-4-width/2,b.right+4+width/2);
     ys.push(b.top-4-height/2,b.bottom+4+height/2)
    }
    for(const px of xs)for(const py of ys){
     const dist=(px-x)**2+(py-y)**2;
     if(dist>=best||px<xs[1]||px>xs[2]||py<ys[1]||py>ys[2])continue;
     const trial=at(px,py);
     if(boxes.some(c=>overlaps(trial,c)))continue;
     best=dist;box=trial;
     data[k]={...a,home:false,x:px/innerWidth,y:py/innerHeight}
    }
   }
   boxes.push(box)
  }
  return data
 }
 function apply(){
  lastFit='';
  const on=custom()&&touch&&!!run;
  root.classList.toggle('arranged',on);
  const dims=geometry(),data=on?fitted(dims):null;
  // The map opens the equipment rack in practice. They share one slot.
  for(const [k,n] of [...Object.keys(ids).map(k=>[k,el(k)]),['map',$('#kits')]]){
   if(on)place(n,data[k],dims[k]);
   else{
    n.classList.remove('free-bind');
    n.style.removeProperty('--bo')
   }
  }
  const boon=$('#boon');
  if(on)boon.style.setProperty('--bo',data.gain.o);
  else boon.style.removeProperty('--bo');
  needsHUD=true
 }
 function save(){
  warning=!storage.set('touchProfiles',layouts);
  apply()
 }
 function reset(){delete layouts.landscape;save()}
 function slider(id,label,low,high){
  return `<label class="pad-range" for="pad-${id}"><span>${label}</span><input id="pad-${id}" type="range" step="5" min="${low}" max="${high}" aria-label="按键${label}"><output for="pad-${id}"></output></label>`
 }
 function showEditor(){
  const items=Object.entries(ids).map(([k,[id,label,icon,full]])=>{
   const shape=isStick(k)?' round':k==='dash'||k==='skill'?' disc':icon&&!['pause','auto','swap'].includes(k)?' long':'';
   return `<button type="button" data-pad="${k}" class="pad-example${shape}" aria-label="调整${full||label}"><span class="pad-face">${icon?ico(icon):''}<span>${label}</span></span></button>`
  }).join('');
  modal('layout','调整触控布局',`<canvas id="pad-scene"></canvas><div class="edit-grid"></div>${items}
   <div id="edit-dock">
    <div class="pad-heading"><b id="editing"></b>
     <div class="pad-mode" role="group" aria-label="摇杆中心"><button data-go="layoutFloat" aria-label="浮动摇杆中心">浮动</button><button data-go="layoutMode" aria-label="固定摇杆中心">固定</button></div>
     <button data-go="layoutOne" title="只恢复选中的按键" aria-label="还原当前按键">单键还原</button>
    </div>
    ${slider('size','大小',70,160)}${slider('opacity','不透明度',10,100)}
    <div class="edit-actions"><button data-go="layoutCancel">取消</button><button data-go="layoutReset">重置</button><button data-go="layoutFlip" title="切换面板位置">移面板</button><button data-go="layoutSave">保存布局</button></div>
    <span id="layout-note" role="status"></span>
   </div>`,'',false);
  Paint.preview($('#pad-scene'),view,true);
  for(const [id,key] of [['size','s'],['opacity','o']]){
   $('#pad-'+id).oninput=e=>{draft[selected][key]=Number(e.target.value)/100;refresh()}
  }
  for(const n of $$('[data-pad]')){
   n.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    e.preventDefault();selected=n.dataset.pad;
    const box=n.getBoundingClientRect();
    drag={id:e.pointerId,sx:e.clientX-box.left-box.width*.5,sy:e.clientY-box.top-box.height*.5};
    n.setPointerCapture(e.pointerId);refresh()
   };
   n.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    $('#edit-dock').classList.add('dragging');
    moveTo(e.clientX-drag.sx,e.clientY-drag.sy)
   };
   n.onpointerup=n.onpointercancel=n.onlostpointercapture=e=>{
    if(drag?.id!==e.pointerId)return;
    drag=null;$('#edit-dock').classList.remove('dragging');refresh();uncover()
   };
   n.onkeydown=e=>{
    if(drag)return;
    const arrow={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];
    if(!arrow&&e.code!=='Space'&&e.code!=='Enter')return;
    e.preventDefault();selected=n.dataset.pad;
    const b=n.getBoundingClientRect(),d=e.shiftKey?8:1;
    if(arrow)moveTo(b.left+b.width/2+arrow[0]*d,b.top+b.height/2+arrow[1]*d);
    else refresh();
    uncover()
   }
  }
  refresh();uncover()
 }
 function moveTo(x,y){
  const a=draft[selected],g=geometry()[selected];
  delete a.home;
  a.x=x/innerWidth;a.y=y/innerHeight;
  const pt=center(a,g);
  a.x=pt.x/innerWidth;a.y=pt.y/innerHeight;
  refresh()
 }
 function uncover(){
  const n=$('[data-pad="'+selected+'"]'),dock=$('#edit-dock');
  const b=n.getBoundingClientRect(),r=dock.getBoundingClientRect();
  if(b.left<r.right+4&&b.right>r.left-4&&b.top<r.bottom+4&&b.bottom>r.top-4)
   dock.classList.toggle('below',b.top+b.height/2<innerHeight/2)
 }
 function refresh(){
  const g=geometry(),list=$$('[data-pad]'),a=draft[selected];
  $('#editing').textContent=ids[selected][3]||ids[selected][1];
  $('.pad-mode').hidden=!isStick(selected);
  $('[data-go=layoutMode]').setAttribute('aria-pressed',String(!!a.fixed));
  $('[data-go=layoutFloat]').setAttribute('aria-pressed',String(!a.fixed));
  for(const [id,key] of [['size','s'],['opacity','o']]){
   const val=Math.round(100*a[key]);
   const n=$('#pad-'+id);
   n.value=val;
   n.style.setProperty('--position',(val-n.min)/(n.max-n.min)*100+'%');
   $('output[for=pad-'+id+']').textContent=val+'%'
  }
  for(const n of list){
   const k=n.dataset.pad;
   n.classList.remove('clash');
   n.setAttribute('aria-pressed',String(k===selected));
   place(n,draft[k],g[k])
  }
  const rects=list.map(b=>b.getBoundingClientRect());
  let conflict=false;
  for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){
   if(overlaps(rects[i],rects[j])){
    list[i].classList.add('clash');list[j].classList.add('clash');conflict=true
   }
  }
  const note=$('#layout-note');
  note.textContent=conflict?'按键重叠，请移开红色按键':isStick(selected)?(a.fixed?'固定 · 从圆心计算方向':'浮动 · 摇杆跟随手指'):'拖动按键改变位置';
  note.classList.toggle('overlap',conflict);
  $('[data-go=layoutSave]').disabled=conflict||innerWidth<=innerHeight;
  if(innerWidth<=innerHeight)note.textContent='请横屏调整布局'
 }
 function open(){
  if(innerWidth<=innerHeight)return;
  measure();selected='move';drag=null;
  draft=JSON.parse(JSON.stringify(fitted(geometry())));
  view=run||new EncounterRun(choice,null,()=>{});showEditor()
 }
 function resetDraft(one=false){
  if(one)draft[selected]=defaults()[selected];
  else{draft=defaults();$('#edit-dock').classList.remove('below')}
  refresh();uncover()
 }
 function setMode(fixed){
  if(isStick(selected)){draft[selected].fixed=fixed;refresh()}
 }
 function finish(commit){
  if(commit){
   if($('[data-go=layoutSave]').disabled)return;
   layouts.landscape=draft;save()
  }
  drag=null;view=null;draft=null;Controls.show('touch')
 }
 window.addEventListener('resize',()=>{
  if(!ready)return;
  measure();
  if(draft){drag=null;showEditor()}else apply()
 });
 return {init,custom,nearest,fixed,apply,fitHUD,reset,open,finish,resetDraft,setMode,failed:()=>warning}
})();
