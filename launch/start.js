// Runs as soon as the first part of the HTML arrives. The pixel logo uses
// exactly the title painter in art.js. Never guess a download percentage.
(()=>{
 /* @inline-logo */
 title();
 const splash=document.getElementById('arrival'),retry=document.getElementById('retry');
 const slow=()=>{
  splash.querySelector('span').textContent='连接较慢，仍在加载';
  retry.hidden=false
 };
 retry.onclick=()=>location.reload();
 splash.slow=setTimeout(slow,9500);
 window.addEventListener('load',()=>{
  if(!splash.isConnected)return;
  slow();
  splash.querySelector('span').textContent='加载中断，请重试'
 },{once:true})
})();
