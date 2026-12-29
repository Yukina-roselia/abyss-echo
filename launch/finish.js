// The menu is live now. The painted scene is an optional, independent
// upgrade. Neither it nor sound/portrait downloads gate navigation or input.
(()=>{
 const splash=document.getElementById('arrival');
 clearTimeout(splash.slow);
 splash.remove();
 document.body.classList.remove('arriving');
 performance.mark('abyss-menu');
 const connection=navigator.connection;
 if(connection?.saveData)return;
 const nav=performance.getEntriesByType('navigation')[0];
 const slow=location.protocol!=='file:'&&(
  ['slow-2g','2g','3g'].includes(connection?.effectiveType)||
  connection?.downlink>0&&connection.downlink<=1.5||
  nav?.responseEnd-nav?.responseStart>2800
 );
 const cover=()=>{
  const scene=new Image();
  scene.fetchPriority='low';
  scene.decoding='async';
  scene.onload=()=>document.documentElement.style.setProperty('--cover','url("abyss.webp")');
  scene.src='abyss.webp'
 };
 if(!slow){window.addEventListener('load',cover,{once:true});return}
 // On a slow link, upgrade only a screen the player stays on. Keep the
 // inline portraits while the roster is being flipped through quickly.
 let background=true,faces=true,last='',timer;
 document.documentElement.dataset.smallRoster='';
 const observer=new MutationObserver(check);
 function check(){
  const page=document.hidden?'':screen;
  if(last===page)return;
  last=page;clearTimeout(timer);
  if(!(page==='home'&&background||page==='heroes'&&faces))return;
  timer=setTimeout(()=>{
   if(document.hidden||screen!==page)return;
   if(page==='home'){background=false;cover()}
   else{faces=false;delete document.documentElement.dataset.smallRoster}
   if(!faces&&!background){observer.disconnect();document.removeEventListener('visibilitychange',check)}
  },page==='home'?2100:1300)
 }
 observer.observe(panel,{attributes:true,attributeFilter:['data-view']});
 observer.observe(veil,{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('visibilitychange',check);
 check()
})();
