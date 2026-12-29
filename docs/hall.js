'use strict';
let waitingCamp=null;
const MEALS=[
 ['heart','熔心焖肉','生命上限 +1','多扛一击','焖肉'],
 ['mana','月莓茶','魔力上限 +24','适合高耗魔武器','热茶'],
 ['coin','行商便当','金币 +18','带上商人留下的零钱','便当']
];
function mealMenu(){
 const taken=run.prep!=null;
 const cards=MEALS.map(([icon,name,effect,desc],id)=>`<button data-go="eat/${id}" class="card" ${taken?'disabled':''} aria-pressed="${run.prep===id}">${ico(icon)}<b>${name}</b><strong>${effect}</strong><small>${taken&&run.prep===id?'本次用餐':desc}</small></button>`).join('');
 modal('meal','营地餐桌',`<p class="sub">${taken?'你已经用过餐了，祝你一路顺风。':'出发前选一份免费餐点，本局只能选一次。'}</p><div class="choices">${cards}</div><div class="buttons">${btn('back',taken?'返回营地':'稍后再选')}</div>`,'banquet')
}
let albumPage=0,albumReturn='camp',albumFrame=0;
function openAlbum(source){
 albumReturn=source;albumPage=0;musicMenu()
}
function closeAlbum(){
 Sound.audition('');
 if(albumReturn==='guide'){
  guide();$('[data-go=jukebox]')?.focus({preventScroll:true})
 }else home()
}
function updateAlbum(now=0){
 if(now&&now-albumFrame<125)return;
 albumFrame=now;
 const el=$('.songlist .track[aria-pressed=true]');if(!el)return;
 const [label,t]=Sound.progress(el.dataset.go.slice(6));
 if(el.lastElementChild.textContent!==label)el.lastElementChild.textContent=label;
 el.style.setProperty('--played',(t*100).toFixed(2)+'%')
}
function musicMenu(focus=''){
 const track=Sound.zone(),boss=albumPage===1;
 const tracks=Object.entries(Sound.soundtrack).map(([k,title],i)=>{
  if(k.startsWith('lord')!==boss)return '';
  const id=boss?Number(k.slice(4)):-1;
  const image=boss?pic('mob',id):ico(['fire','leaf','echo','forge','settings','star','mana','crown'][i]);
  const caption=boss?FOES[id].name:['余火营地',...BIOMES,'旧版首领战'][i];
  return '<button class="track" aria-pressed="'+(k===track)+'" data-silent data-go="music/'+k+'">'+image+'<b>'+title+'</b><small>'+caption+'</small><span>试听</span></button>'
 }).join('');
 const heading=albumReturn==='camp'?'营地留声机':'原声试听';
 const tabs=['旅途 · 8','首领 · 9'].map((s,i)=>'<button aria-pressed="'+(i===albumPage)+'" data-go="album/'+i+'" data-silent>'+s+'</button>').join('');
 modal('music',heading,'<div class="songnav">'+tabs+'</div><div class="songlist'+(boss?' crown-tracks':'')+'">'+tracks+'</div><label class="volume-strip">音乐<input type="range" aria-label="背景音乐" min="0" max="100" value="'+Sound.levels.music+'" data-mix="music"><output>'+Sound.levels.music+'%</output></label><div class="buttons">'+btn('musicMute',audioOn?'静音':'打开声音')+btn('back',albumReturn==='camp'?'返回营地':'返回','gold')+'</div>','small gramophone');
 if(focus)$('[data-go="'+focus+'"]')?.focus({preventScroll:true});
 updateAlbum()
}
function campMode(m){
 if(!run||run.room.kind!=='camp')return false;
 switch(m){
  case 'range':
   waitingCamp=run;choice=run.hero;variant=run.variant;
   begin(null,run.held.id);
   run.held.alt=!!waitingCamp.held.alt;
   loadoutPage=Math.floor(run.held.id/14);run.setMode('kits');break;
  case 'hero':
   choice=run.hero;variant=run.variant;
   side=run.sideChoice??-1;heroes();break;
  case 'meal':mealMenu();break;
  case 'music':openAlbum('camp');break;
  case 'codex':volumeFilter='all';bookModes.clear();bookTab=0;book();break;
  default:return false
 }
 return true
}
function returnCamp(){
 if(!waitingCamp)return;
 run=waitingCamp;waitingCamp=null;
 run.vision=Controls.vision;choice=run.hero;variant=run.variant;mapFloor=sector(run.room);
 hardMode=run.hard;lastHud='';needsHUD=true;acc=0;
 activePlay(true);run.resume();run.message('已返回营地',.93);updateHUD()
}
function campAction(cmd,val){
 if(run?.mode==='meal'&&cmd==='eat'){run.eat(+val);return true}
 if(screen==='music'){
  if(cmd==='album'){albumPage=+val===1?1:0;musicMenu('album/'+albumPage);return true}
  if(cmd==='music'&&Object.hasOwn(Sound.soundtrack,val)){
   if(!Sound.levels.music)Sound.volume('music',42);
   if(!audioOn){audioOn=true;storage.set('sound',true);updateTools();Sound.mix()}
   Sound.audition(val);musicMenu('music/'+val);return true
  }
  if(cmd==='musicMute'){action('sound');musicMenu('musicMute');return true}
 }
 if(run?.mode==='hero'&&cmd==='enter'){
  run.recruit(choice,variant,side);return true
 }
 if(cmd==='roster'&&waitingCamp){returnCamp();return true}
 return false
}
function leaveCampWindow(){
 if(!run||!['hero','meal','music','codex'].includes(run.mode))return false;
 choice=run.hero;variant=run.variant;side=run.sideChoice??-1;
 if(run.mode==='music')Sound.audition('');
 run.resume();return true
}
