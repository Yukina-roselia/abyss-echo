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
 // Each entry uses its actual enemy ID. Scale and opening time are chosen
 // per scene so a still frame also shows the footprint before the response.
 const pages=[data,[
  [0,'双芽分裂','#baff81','冰封或点燃再击倒',1,.46,.55],
  [6,'十字自爆','#ff9957','斜走躲开火格',.57,.57,.925],
  [30,'过载炉心','#ffd576','挥刀拆掉九格雷',.91,.52,.76],
  [27,'毒荚','#bbf77a','发芽前踩碎回魔',.99,.45,1.14],
  [3,'绿芽','#7bffd3','拦下回魔，阻止治疗',1.08,.55,.875],
  [7,'盾甲','#86dfff','躲在盾后挡三发',1.12,.21,1.07]
 ],[
  [5,'蓝芯炸药','#74ebff','挥刀反投给敌人',.75,.5,.78],
  [15,'交叉镰痕','#f1b7ff','直走避开斜线',.57,.4,.78],
  [17,'雷核','#e5bbff','挥刀切断四向弹',.94,.34,.76],
  [29,'脱轴车轮','#ffc065','迎面挥刀弹回去',1.09,.26,.605],
  [14,'灯芯','#94fff2','拾取回魔解感电',1.12,.39,.815],
  [32,'狐影','#b0d2ff','闪过狐影刷新闪避',1.1,.42,.735]
 ]];
 // No Run constructor, live game, save, sound or random source. The actor
 // paths below are scripted. Drops, collisions, fuses, cures and parries
 // use the same routines as an ordinary combat room.
 function scene(id,sealed){
  const p={x:CX-75,y:CY,r:10,dash:0,dashCD:1};
  const e={x:CX-(id===3?53:0),y:CY,r:15,id,afterlife:true,burst:1,aim:Math.PI,max:60,ice:sealed?1:0};
  const ally={x:CX+(id===5?117:78),y:CY,r:14,hp:100,max:200};
  const r={time:0,p,e,room:{kind:'fight'},enemies:[3,5,7,29].includes(id)?[ally]:[],bonus:1,
   buffs:{remains:[]},blocks:[],blades:[],hazards:[],effects:[],pending:[],shots:[],result:'',
   ailments:id===14?{shock:true}:{},sight:()=>true,collision:()=>false,nearest:()=>ally,
   withinBlade:Run.prototype.withinBlade,fall:EncounterRun.prototype.fall,bomb:Run.prototype.bomb,
   sound(){},ring(){},hurt(){},mana(n){if(!r.result)r.result='回魔 +'+n},
   damage(o,n){o.hp-=n;r.hit=r.time},pop(o,text){r.result=text},
   sparks(o,color){r.effects.push({kind:'chip',x:o.x,y:o.y,color,at:r.time})},
   bullet(o,a,v,d,radius,color,w,friend){
    const b={x:o.x,y:o.y,a,v,r:radius,color,friend,life:1};r.shots.push(b);return b
   }
  };
  if(id===6)p.x=CX-37;
  if(id===15)p.x=CX-68;
  if(id===3){p.x=CX;p.y=CY+39}
  if(id===15)p.y=CY+61;
  if(id===30||id===5||id===17)p.x=CX-66;
  if(id===29)p.x=CX-79;
  Aftermath.die(r,e);
  return r
 }
 function advance(r,dt){
  const id=r.e.id,p=r.p,t=r.time+=dt,move=(start,duration)=>clamp((t-start)/duration,0,1);
  if(id===6){p.x=CX-37-43*move(.26,.35);p.y=CY+52*move(.26,.35)}
  if(id===15)p.y=CY+61*(1-move(.19,.32));
  if(id===3)p.y=CY+39-51*move(.47,.47);
  if(id===27){p.x=CX-75+113*move(.33,.7);p.y=CY+32*move(.18,.36)}
  if(id===14)p.x=CX-75+113*move(.23,.72);
  if(id===32){
   const u=move(.48,.33);
   p.x=CX-75+148*u;p.dash=u>0&&u<1?1:0
  }
  const strike=id===29?.46:[30,17,5].includes(id)?.64:0;
  if(strike&&!r.blades.length&&t>=strike){
   r.blades.push({o:p,r:61,dx:1,dy:0,limit:.5,start:t,end:t+.2})
  }
  if(id===5){
   Counterplay.step(r,dt);
   for(const h of r.hazards)h.life-=dt;
   r.hazards=r.hazards.filter(h=>h.life>0)
  }
  if(id===7){
   const n=Math.floor(t/.36);
   if(n<3&&r.shots.length===n)r.shots.push({x:CX+70,y:CY,a:Math.PI,v:149,r:5,round:'seed',color:'#ffa141',life:1})
  }
  for(const b of r.shots)if(b.life>0){
   Object.assign(b,toward(b,b.a,b.v*dt));
   if(!b.friend&&Aftermath.block(r,b))r.result='挡下 '+r.shots.length+'/3';
   if(b.friend&&dist(b,r.enemies[0])<18){b.life=0;r.hit=t;r.sparks(b,b.color)}
  }
  Aftermath.tick(r,dt);
  if((id===6||id===15)&&r.buffs.remains.some(o=>o.kind==='flash'))r.result='避开'
 }
 const line=(g,x,y,u,v,c,w=2)=>{
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 };
 function circle(g,x,y,r,c,fill=false,w=2){
  g.beginPath();g.arc(x,y,Math.max(.05,r),0,TAU);
  if(fill){g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 }
 function glow(g,x,y,r,col,a){
  const light=g.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,col);light.addColorStop(1,col+'00');
  g.save();g.globalAlpha*=a;g.fillStyle=light;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
 }
 function survivor(g,r,t){
  const p=r.p,s=r.blades[0],x=p.x,y=p.y;
  const step=reduced?0:Math.round(Math.sin(15*t));
  if(p.dash)for(const j of [3,2,1]){
   g.save();g.globalAlpha=.75-j*.17;g.drawImage(Paint.person(1,step,true),x-22-j*13,y-27,41,40);g.restore()
  }
  g.fillStyle='#040a1f88';g.beginPath();g.ellipse(x,y+11,17,5,0,0,TAU);g.fill();
  g.drawImage(Paint.person(1,step),x-24,y-28,42,41);
  if(r.ailments.shock)ElementArt.actor(g,p,t,r.ailments);
  if(!s||t>s.end)return;
  const u=clamp((t-s.start)/.2,0,1),a=-1.16+2.31*u;
  g.save();g.translate(x,y);
  for(const [c,w] of [['#70f9ff8a',10],['#ebffff',3]]){
   g.beginPath();g.arc(0,0,61,Math.max(-1.32,a-1.34),a+.09);
   g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  g.rotate(a);g.drawImage(Paint.weapon(1),0,-20,65,40);g.restore()
 }
 function aftermath(c,elapsed){
  const {key:id,g}=c,[,,,,zoom,still,outcome]=c.row;
  const clock=reduced?(c.done?outcome:still):elapsed*.6;
  const cycle=Math.floor((clock+.38)/1.94),raw=clock-cycle*1.94;
  // Linger on impact instead of leaving an empty board between loops.
  const t=raw>outcome?outcome+(raw-outcome)*.24:raw;
  const sealed=id===0&&(reduced?c.done:cycle%2===1);
  if(!c.r||cycle!==c.cycle||t<c.time||sealed!==c.sealed){
   c.r=scene(id,sealed);c.cycle=cycle;c.sealed=sealed
  }
  c.time=t;
  const r=c.r,e=r.e;
  while(r.time+1/60<=t)advance(r,1/60);
  g.imageSmoothingEnabled=false;g.drawImage(c.floor,0,0);
  g.save();g.translate(120,id===27?48:id===14?56:52);g.scale(zoom,zoom);g.translate(-CX,-CY);
  const tools={rect:Art.rect,line,glow,calm:reduced};
  const enemy=(o,key,size,raise=0)=>{
   g.save();g.translate(o.x,o.y-raise);g.scale(-1,1);
   g.drawImage(Paint.monster(key,reduced?0:Math.round(Math.sin(t*6)),false,false),-size/2,-size*.73,size,size);
   g.restore()
  };
  if(t<0||sealed){
   enemy(e,id,58);
   if(id===0)RemainsArt.buds(g,e,54,e.y+14,t,tools);
   if(sealed)ElementArt.actor(g,e,t,{},0)
  }else{
   RemainsArt.field(g,r,t,tools);
   for(const h of r.hazards){
    circle(g,h.x,h.y,h.r,'#ff393c51',true);circle(g,h.x,h.y,h.r,'#ff6048');
    circle(g,h.x,h.y,h.r*(1-h.life/h.max),'#ffcf72',false,3)
   }
   if(r.hazards.length)Counterplay.draw(g,r,t,line,circle);
   if(id===6||id===15){
    g.save();g.translate(CX-(id===6?37:68),CY+(id===6?0:57));g.rotate(id===6?.69:Math.PI);
    line(g,0,0,0,36,'#10213a',8);line(g,0,0,0,36,'#83fff1',4);
    for(const j of [-1,1])line(g,0,36,j*9,25,'#b5ffea',5);
    g.restore()
   }
   if(id===0)for(const q of r.pending){
    if(t>=q.delay)enemy({x:q.x+(q.side>0?19:-19),y:q.y+(q.side>0?13:1)},0,34,Math.max(0,Math.sin((t-q.delay)*8))*6)
   }
   for(const f of r.effects){
    if(f.kind==='element')continue;
    if(f.blast){if(t-f.at<f.max){g.save();BurstArt.draw(g,f,1-(t-f.at)/f.max,reduced,false);g.restore()}continue}
    const u=(t-f.at)/.35;
    if(u>=1)continue;
    for(let i=0;i<6;i++){
     const q=toward(f,i*TAU/6+.22,u*27);
     Art.rect(g,q.x-2,q.y-2,5-4*u,5-4*u,i%2?f.color:'#fffaec')
    }
   }
   for(const b of r.shots)if(b.life>0){
    if(!Ordnance.draw(g,b,1)){
     line(g,b.x-22,b.y,b.x,b.y,b.color,5);circle(g,b.x,b.y,6,'#e8ffff',true)
    }
   }
  }
  for(const a of r.enemies)enemy(a,1,48,t-r.hit<.16?7:0);
  survivor(g,r,t);g.restore();
  const result=t<0?'':r.result;
  if(c.badge.textContent!==result)c.badge.textContent=result
 }
 let active=0;
 function loop(time){
  if(screen!=='effects'||!frames[0]?.g.canvas.isConnected){frames=[];return}
  for(const c of frames){
   if(time-c.at<(active?44:34))continue;
   c.at=time;
   if(active)aftermath(c,(time-c.start)/1000);
   else sample(c,c.start,reduced?c.start+(c.key==='chain'?289:c.key==='poison'?2510:620):time)
  }
  if(!reduced)timer=requestAnimationFrame(loop)
 }
 function page(n){
  if(screen!=='effects'||!pages[n])return;
  cancelAnimationFrame(timer);active=n;
  $$('.ef-tabs button').forEach((el,i)=>el.setAttribute('aria-pressed',i===n));
  $('.ef-foot small').textContent=n&&reduced?'点选查看结果或还原':'点选重播';
  const wall=$('.effect-wall'),rows=pages[n];
  wall.innerHTML=rows.map(([key,name,tone,description],i)=>{
   const origin=n?FOES[key].name+' · ':'';
   return `<button data-go="effectReplay/${i}" ${n?'data-silent':''} style="--kind:${tone}" title="${origin}${name}" aria-label="${n&&reduced?'切换':'重播'}${origin}${name}，${description}"><canvas width="480" height="200"></canvas><em class="${[3,5,7,29,32].includes(key)?'ef-center':''}"></em><span><b>${name}</b><small>${description}</small></span></button>`
  }).join('');
  const bg=Art.canvas(240,100),now=performance.now();
  floor(bg.getContext('2d'));
  frames=Array.from(wall.querySelectorAll('canvas'),(el,i)=>{
   const g=el.getContext('2d'),row=rows[i];g.scale(2,2);
   const offset=n?row[5]*1000/.6:i===1?289:i===0?2510:580;
   return {i,g,key:row[0],row,floor:bg,at:-100,start:now-offset,badge:el.nextElementSibling}
  });
  loop(now)
 }
 function show(){
  backTo=screen;mono=false;
  const tabs=['状态效果','击倒后 Ⅰ','击倒后 Ⅱ'].map((name,i)=>
   `<button data-go="effectPage/${i}" data-silent>${name}</button>`).join('');
  modal('effects','特效与解法',`<nav class="ef-tabs" aria-label="演示分类">${tabs}</nav><div class="effect-wall"></div>
   <div class="ef-foot"><small></small><div><button class="boxbtn" data-go="effectMono" data-silent aria-pressed="false">黑白对照</button>${btn('back','返回','gold')}</div></div>`,'wide');
  const head=document.createElement('header');
  head.className='ef-head';head.append(panel.querySelector('h2'),$('.ef-tabs'));
  panel.insertBefore(head,$('.effect-wall'));page(0)
 }
 function replay(i){
  const c=frames[i];if(!c)return;
  c.start=performance.now();
  if(active){
   c.done=!c.done;c.start+=.36/.6*1000;aftermath(c,-.36/.6);return
  }
  if(c.key==='chain')Sound.fx('arcRelay');else Sound.ailment(c.key);
  sample(c,c.start,c.start+(reduced?218:39))
 }
 function toggle(){
  mono=!mono;$('.effect-wall').classList.toggle('mono',mono);
  const button=$('[data-go=effectMono]');button.ariaPressed=String(mono);button.textContent=mono?'恢复彩色':'黑白对照'
 }
 function close(){
  cancelAnimationFrame(timer);frames=[];
  if(backTo==='guide'){guide();$('.guide-demos [data-go=effects]')?.focus({preventScroll:true})}
  else home()
 }
 return {show,page,replay,toggle,close}
})();
