'use strict';
// A small live sampler. It calls the combat renderer, including the staggered
// clock on chain hits. Opening it does not create, load or save an adventure.
const EffectDeck=(()=>{
 let frames=[],backTo='',timer=0,mono=false;
 const data=[
  ['poison','中毒','#aff367','回魔解毒','两次毒伤'],
  ['chain','连锁闪电','#70efff','沿敌群逐个跳跃','邻近传导'],
  ['burn','灼烧','#ffa351','闪避灭火','持续火伤'],
  ['bleed','流血','#ff7595','停步半秒止血','移动留痕'],
  ['frost','冰冻','#83cdff','冻住敌人，自身减速','霜缚'],
  ['shock','感电','#ffdc67','扣 8 魔，暂停自然回魔','电荷附着']
 ];
 function floor(g){
  g.fillStyle='#0c2035';g.fillRect(0,0,240,100);
  for(let y=0;y<7;y++)for(let j=-1;j<=10;j++){
   const x=24*j+(y%2?12:0),top=16*y,k=(11*j+y*7+18)%5;
   g.fillStyle=['#132b42','#142b40','#142e45','#142c40','#142a3e'][k];
   g.fillRect(x+1,top,23,15);g.fillStyle='#1e394b';g.fillRect(x+2,top,21,1);
   if(k===4){g.fillRect(x+15,top+8,5,2);g.fillRect(x+11,top+10,2,2)}
  }
  const shade=g.createLinearGradient(0,0,0,100);
  shade.addColorStop(0,'#0209189e');shade.addColorStop(.51,'#0a1a3000');shade.addColorStop(1,'#030d23a0');
  g.fillStyle=shade;g.fillRect(0,0,240,100)
 }
 function figure(g,x,y,z,t,hit){
  g.save();g.translate(x,y);g.scale(z,z);
  g.fillStyle='#020e1fc7';g.beginPath();g.ellipse(0,15,21,6,0,0,TAU);g.fill();
  g.drawImage(Paint.monster(0,Math.round(Math.sin(t*6)),false,false),-28,hit?-45:-41,56,56);
  g.restore()
 }
 function sample(c,last,time){
  const [key]=data[c.i],g=c.g,t=(time-last)/1000;
  const a=t%(key==='chain'?.99:2.1);
  g.imageSmoothingEnabled=false;g.drawImage(c.floor,0,0);
  if(key==='chain'){
   const points=[[35,55],[115,37],[202,64]];
   points.forEach(([x,y],i)=>{
    const pulse=a-i*.114;
    figure(g,x,y,.89,t,pulse>0&&pulse<.09);
    if(pulse>=0&&pulse<.26)ElementArt.actor(g,{x,y,r:12,chargedAt:t-pulse},t)
   });
   for(let i=0;i<2;i++){
    const [x,y]=points[i],[x2,y2]=points[i+1],z=1-((a+.99-.132*i)%.99)/.99;
    g.save();g.globalAlpha=.43+.57*clamp(z*2,0,1);ElementArt.bolt(g,{x,y,x2,y2,kind:'fork',color:'#6dfbff',step:i},t,z,reduced);g.restore()
   }
  }else{
   const bleed=key==='bleed',x=bleed?123+Math.sin(t*3)*29:120;
   const e={x,y:62,r:15,phase:.38};
   g.save();g.translate(x,62);g.scale(1.21,1.21);g.translate(-x,-62);
   if(bleed)for(let j=1;j<4;j++){
    const dx=x-Math.sin((t-.09*j)*3)*29-123;
    g.save();g.globalAlpha=.98-j*.22;
    ElementArt.fx(g,{kind:'bloodTrace',x:x-dx,y:75,a:dx>0?0:Math.PI},1-j*.22,t,reduced);g.restore()
   }
   figure(g,x,e.y,1,t,a<.11);
   if(key==='frost')e.ice=1;
   ElementArt.actor(g,e,t,{[key]:true},key==='poison'?2:0);
   if(a<.42){
    const z=1-a/.42;
    g.save();g.globalAlpha=Math.min(1,z*1.5);
    ElementArt.fx(g,{kind:'element',what:key,x,y:62,n:key==='poison'?3:1},z,t,reduced);
    g.restore()
   }
   g.restore()
  }
 }
 function loop(time){
  if(screen!=='effects'||!frames[0]?.g.canvas.isConnected){frames=[];return}
  for(const c of frames){
   if(time-c.at<34)continue;
   c.at=time;
   sample(c,c.start,reduced?c.start+(c.key==='chain'?289:c.key==='poison'?2510:620):time)
  }
  if(!reduced)timer=requestAnimationFrame(loop)
 }
 function show(){
  backTo=screen;mono=false;cancelAnimationFrame(timer);
  const html=data.map(([key,name,tone,description,beat],i)=>
   `<button data-go="effectReplay/${i}" style="--kind:${tone}" aria-label="重播${name}"><canvas width="480" height="200"></canvas><span><b>${name}</b><small>${description}</small></span></button>`).join('');
  modal('effects','战斗特效',`<div class="effect-wall">${html}</div>
   <div class="ef-foot"><small>点选重播</small><div>${btn('effectMono','黑白对照')}${btn('back','返回','gold')}</div></div>`,'wide');
  const panel=$('[data-view=effects]'),bg=document.createElement('canvas'),now=performance.now();
  bg.width=240;bg.height=100;floor(bg.getContext('2d'));
  frames=Array.from(panel.querySelectorAll('.effect-wall canvas'),(el,i)=>{
   const g=el.getContext('2d');g.scale(2,2);
   return {i,g,key:data[i][0],floor:bg,at:-100,start:now-(i===1?289:i===0?2510:580)}
  });
  loop(now)
 }
 function replay(i){
  const c=frames[i];if(!c)return;
  c.start=performance.now();
  if(c.key==='chain')Sound.fx('arcRelay');else Sound.ailment(c.key);
  sample(c,c.start,c.start+(reduced?218:39))
 }
 function toggle(){
  mono=!mono;$('.effect-wall').classList.toggle('mono',mono);
  const button=$('[data-go=effectMono]');button.ariaPressed=String(mono);button.textContent=mono?'恢复彩色':'黑白对照'
 }
 function close(){
  cancelAnimationFrame(timer);frames=[];
  if(backTo==='guide')guide();else home()
 }
 return {show,replay,toggle,close}
})();
