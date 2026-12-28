'use strict';
// Landscape is mandatory for touch play. Fullscreen and orientation locking
// are optional browser capabilities, not a prerequisite for entering the game.
async function enterWideScreen(){
 const doc=document.documentElement;
 if(!document.fullscreenElement&&!document.webkitFullscreenElement){
  try{
   if(doc.requestFullscreen)await doc.requestFullscreen({navigationUI:'hide'});
   else if(doc.webkitRequestFullscreen)await doc.webkitRequestFullscreen()
  }catch{}
 }
 if(window.screen.orientation?.lock){
  try{await window.screen.orientation.lock('landscape')}catch{}
 }
 if(innerHeight>=innerWidth){
  $('#turnTip').textContent='请关闭手机的竖屏锁定，再将手机横过来。'
 }
}
(()=>{
 const turn=$('#rotate'),full=$('#turnFull');
 let blocking=false;
 full.hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled||window.screen.orientation?.lock);
 full.addEventListener('click',enterWideScreen);
 function orient(){
  const portrait=touch&&innerHeight>=innerWidth;
  if(portrait===blocking)return;
  blocking=portrait;
  turn.hidden=!portrait;root.inert=portrait;
  if(portrait){
   const playing=screen==='play';
   clearInput();
   if(playing)pause();
   $('#turnTip').textContent=playing?'游戏已暂停。横过手机后点「'+(run?.duel?'继续演练':'继续游戏')+'」。':'将手机横过来，双手操控冒险者。'
  }else{
   clearInput();needsHUD=true;acc=0;rafTime=performance.now();
   TouchLayout.apply()
  }
 }
 window.addEventListener('resize',orient);
 document.addEventListener('fullscreenchange',orient);
 window.addEventListener('pointerdown',e=>{
  if(!touch&&e.pointerType==='touch'&&innerHeight>=innerWidth){
   touch=true;root.classList.add('touch');orient();e.stopImmediatePropagation();e.preventDefault()
  }
 },{capture:true,passive:false});
 orient()
})();
