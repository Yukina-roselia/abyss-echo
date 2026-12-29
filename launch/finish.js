// The menu is live now. The painted scene is an optional, independent
// upgrade. Neither it nor sound/portrait downloads gate navigation or input.
(()=>{
 const splash=document.getElementById('arrival');
 clearTimeout(splash.slow);
 splash.remove();
 document.body.classList.remove('arriving');
 performance.mark('abyss-menu');
 if(navigator.connection?.saveData)return;
 window.addEventListener('load',()=>{
  const scene=new Image();
  scene.fetchPriority='low';
  scene.decoding='async';
  scene.onload=()=>document.documentElement.style.setProperty('--cover','url("abyss.webp")');
  scene.src='abyss.webp'
 },{once:true})
})();
