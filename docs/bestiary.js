'use strict';

// Local species have a common warning language, but a different way to
// create an opening in each region. Slots 0,1,2 are local to a region.
const Bestiary=(()=>{
 const cards=[
  ['苔角獾',45,68,15,'沿地面直冲，撞墙会失衡。靠近时它会甩尾，绕到扇形外侧。',[
   ['briarRun','贴地奔袭',.62],['tailSweep','荆尾横扫',.61]
  ]],
  ['鼓荚花',57,33,16,'扎根后吐出三颗种子。两侧荚果亮起时，横移躲开交叉的种子弹。',[
   ['podBeat','鼓荚三连',.58],['sproutPair','双芽夹射',.66]
  ]],
  ['盘根鹿灵',406,42,25,'精英 · 根须成对升起，留出中间的走道。离开花冠的落点，震地时可躲进内圈。',[
   ['rootAisle','根须夹道',.81],['thornCrown','棘冠绽放',.88],['oakPeal','林钟震荡',.84]
  ]],
  ['铜甲轨车',107,58,19,'架起车铲时正面减伤，挥刀或背射可破挡。避开轨道，卸矿时先离开两侧。',[
   ['oreCart','重载冲轨',.75],['oreDump','侧翻卸矿',.76]
  ]],
  ['鼓风炉',91,44,19,'蓄力喷火时可用近战或背射破开炉门。排气环内圈安全，泄压后炉心暴露。',[
   ['stokeFire','鼓风喷焰',.63],['flueVent','高压排气',.78]
  ]],
  ['碎岩机甲',588,48,28,'精英 · 近战或背射两次破盾，下招无甲。双臂夹击时从侧面撤出，避开钻头冲锋后的落石。',[
   ['crusherBore','钻头碾压',.82],['viceGrip','碎岩钳击',.86],['pileDriver','打桩重锤',.83]
  ]],
  ['跃界狐',120,82,16,'金色落点亮起时移形，从新旧两处交叉射击。朝外侧移动，别追着残影跑。',[
   ['phaseFox','移形换位',.73],['tailDarts','星尾飞针',.58]
  ]],
  ['缄星咏者',138,47,18,'蓝环亮起四枚菱形时，集火可打断吟唱。横移躲开光束，离开四枚星印的交点。',[
   ['starChant','缄星咒',.96],['astralSeal','四曜刻印',.9]
  ]],
  ['星轨裁决者',1010,55,26,'精英 · 可击破蓝环打断星阵。换位后留意两处星弹，星环爆发后会失衡。',[
   ['starLoom','星轨交织',1.04],['voidTwin','虚空对映',.85],['paleOrbit','蚀光星环',.96]
  ]]
 ];
 const auras=['#75d595','#ff914b','#b589ff'],half=Math.PI/2;
 for(let i=0;i<cards.length;i++){
  const [name,hp,speed,r,description,moves]=cards[i],floor=Math.floor(i/3),id=26+i,elite=i%3===2;
  const desc=description+(elite?(floor?' ':' 逆潮下')+'标有「重击」的招式造成 2 点伤害。':'');
  FOES.push({id,name,hp,speed,r,desc,floor,aura:auras[floor]});
  if(elite)ELITE_IDS.push(id);
  for(const [key,title,wait] of moves)MOVES[key]=[title,wait]
 }
 const moves=id=>cards[id-26][5].map(m=>m[0]);
 function choose(r,e,p,d,los){
  const n=(e.first+e.pattern),k=n%2;
  switch(e.id){
   case 26:return los&&d<=230?(d<94&&k?'tailSweep':'briarRun'):'';
   case 27:return los&&d<590?(k?'sproutPair':'podBeat'):'';
   case 28:return d<585?(n%3===2&&d<225?'oakPeal':n%3===1?'thornCrown':'rootAisle'):'';
   case 29:return d<422&&(los||d<282)?(!k&&los?'oreCart':'oreDump'):'';
   case 30:return d<200&&k?'flueVent':los&&d<522?'stokeFire':'';
   // A solid column would stop both pincers. Keep closing the distance
   // instead of repeating the windup and recovery behind the same wall.
   case 31:return los&&d<600?(n%3===2&&d<161?'pileDriver':n%3===0&&d<459?'crusherBore':'viceGrip'):'';
   case 32:return d<584?(!los||!k?'phaseFox':'tailDarts'):'';
   case 33:return d<695?(k||!los?'astralSeal':'starChant'):'';
   case 34:return d<683?(n%3===2&&d<270?'paleOrbit':n%3===0?'starLoom':'voidTwin'):''
  }
  return ''
 }
 const ranges={27:227,30:176,32:190,33:265,34:192},spacing=e=>ranges[e.id]||0;
 function steer(r,e,p,d,los,dir,dt){
  if(!los||e.backstep>0||d<86||d>510)return dir;
  if(e.id===32||e.id===34)return dir+Math.sin(r.time*3.9+e.phase)*.48;
  if(!r.sight(e,p,e.r))return dir;
  if(e.id===26&&d>148)return dir+e.orbit*.35;
  if((e.id===27||e.id===33)&&d<347&&d>spacing(e)&&e.cd>.09)return dir+e.orbit*1.05;
  return dir
 }
 function clear(r,o,pad){
  return o.x>=L+pad&&o.x<=R-pad&&o.y>=T+pad&&o.y<=B-pad&&!r.collision(o.x,o.y,pad)
 }
 function point(o){return {x:o.x,y:o.y}}
 function segment(m,u,v,width){
  (m.rails??=[]).push({u:point(u),v:point(v),r:width})
 }
 function disk(m,o,r){(m.disks??=[]).push({...point(o),r})}
 function echo(m,e,o,offsets,speed){
  (m.echoes??=[]).push({x:o.x,y:o.y,a:angle(o,m.goal),angles:offsets,speed,charged:e.charged,id:e.id,elite:e.elite})
 }
 function prepare(r,e,m,a,d,p){
  const q=m.goal,across=a+half;
  const rush=(range,speed)=>{
   const reach=Math.min(range,d+90);
   m.length=r.lane(e,a,reach);m.speed=speed;m.wall=m.length<reach-4
  };
  const fan=(angles,s)=>{m.angles=angles;m.speed=s};
  const ring=(radius,hole)=>{m.radius=radius;m.hole=hole};
  // Clear a path round the *outside* of the planted seeds; do not spawn
  // remote projectiles in the player's hit box or inside a pillar.
  const plant=(o,offsets,speed)=>{
   if(clear(r,o,9)&&dist(q,o)>82&&r.sight(o,q,5))echo(m,e,o,offsets,speed)
  };
  switch(m.key){
   case 'briarRun':rush(252,426);break;
   case 'tailSweep':m.sweep={r:82,half:1.25};break;
   case 'podBeat':fan([0],212);break;
   case 'sproutPair':
    for(const s of [-1,1]){
     const root=toward(e,across,s*79);
     if(r.sight(e,root,6))plant(root,[0],237)
    }
    if(!m.echoes)fan([-.18,.18],202);
    break;
   case 'rootAisle':
    for(const s of [-1,1]){
     const o=toward(q,across,s*122);
     segment(m,toward(o,a,-174),toward(o,a,141),19)
    }
    break;
   case 'thornCrown':{
    const escape=angle(q,{x:CX,y:CY});
    for(let j=1;j<5;j++){
     const o=toward(q,escape+j*TAU/5,129);
     if(clear(r,o,8))disk(m,o,40)
    }
    break
   }
   case 'oakPeal':ring(203,91);break;
   case 'oreCart':m.guard=true;rush(423,506);break;
   case 'oreDump':
    for(const s of [-1,1])disk(m,toward(q,across,102*s),52);
    break;
   case 'stokeFire':m.guard=true;fan(arcAngles(5,.25),222);break;
   case 'flueVent':ring(181,85);break;
   case 'crusherBore':m.guard=true;rush(475,531);break;
   case 'viceGrip':
    m.guard=true;
    for(const s of [-1,1]){
     // A solid pillar stops the arm, including its rounded tip.
     const start=onFloor(toward(e,across,s*58),21),b=angle(start,q);
     const reach=r.lane({...start,id:e.id,r:21},b,dist(start,q)+39);
     if(reach>0)segment(m,start,toward(start,b,reach),21)
    }
    break;
   case 'pileDriver':
    m.guard=true;
    // A short dead end must not trap a walking player inside a solid slam.
    let reach=d;
    for(let j=0;j<12;j++){
     const v=toward(p,j*TAU/12,97);
     if(clear(r,v,p.r)&&r.sight(p,v,p.r))reach=Math.max(reach,dist(v,e))
    }
    ring(clamp(reach-p.r-7,24,128),0);
    break;
   case 'phaseFox':case 'voidTwin':{
    m.blink=r.blinkPoint(e,p);
    const spread=m.key==='voidTwin'?.255:.18;
    if(dist(e,q)>72&&r.sight(e,q,6))echo(m,e,e,[-spread,0,spread],215);
    if(dist(m.blink,e)>56)echo(m,e,m.blink,m.key==='voidTwin'?[-.18,0,.18]:[0],243);
    if(!m.echoes)fan([-.47,.47],181);
    break
   }
   case 'tailDarts':fan([-.38,0,.38],271);break;
   case 'starChant':m.beams=[0];break;
   case 'astralSeal':
    for(const b of radialAngles(4))plant(toward(q,a+b+.38,178),[0],237);
    if(!m.echoes)fan(arcAngles(4,.26),222);
    break;
   case 'starLoom':
    for(const delta of [-1,0,1]){
     const b=a+delta*Math.PI/3;
     segment(m,toward(q,b,-174),toward(q,b,174),11)
    }
    break;
   case 'paleOrbit':ring(246,118);break
  }
  if(e.id===33||m.key==='starLoom'){
   m.focus=m.left=Math.ceil(e.max*(e.elite?.046:.135));
   e.moveName+=' · 可打断'
  }
  if(m.rails||m.disks||m.sweep||m.focus&&!m.beams)r.sound('warn')
 }
 // Resolve the frozen plan geometry. Any delayed effects use the encounter
 // clock, so death or a phase change cannot release a queued attack.
 function touches(p,m){
  if(m.disks?.some(o=>dist(p,o)<p.r+o.r))return true;
  return !!m.rails?.some(({u,v,r})=>{
   const dx=v.x-u.x,dy=v.y-u.y;
   const k=clamp(((p.x-u.x)*dx+(p.y-u.y)*dy)/(dx*dx+dy*dy||1),0,1);
   return Math.hypot(p.x-u.x-dx*k,p.y-u.y-dy*k)<p.r+r
  })
 }
 function fire(r,e,m){
  const {a,key,goal}=m;
  if(m.sweep){
   const d=dist(r.p,e),delta=Math.cos(angle(e,r.p)-a);
   if(d<m.sweep.r+r.p.r&&delta>Math.cos(m.sweep.half)&&r.sight(e,r.p,4))r.contact(e,false);
   r.sparks(toward(e,a,m.sweep.r*.66),'#c7f68c',13,92);r.sound('whip')
  }
  if(m.rails||m.disks){
   if(touches(r.p,m))r.contact(e,false);
   const color=FOES[e.id].aura;
   for(const q of m.disks||[])Detonation.emit(r,q,q.r,'enemy',q,true);
   for(const q of m.rails||[]){
    r.link(q.u,q.v,color,'laser');r.sparks(q.v,color,5)
   }
   if(m.rails?.length||!m.disks?.length)r.sound(e.id===34?'beam':'slam')
  }
  if(m.blink&&clear(r,m.blink,e.r)&&dist(r.p,m.blink)>e.r+r.p.r+47){
   r.ring(e,'#ddaaff',e.r+19,.28);r.sparks(e,'#d285ff',9);
   Object.assign(e,m.blink);e.kx=e.ky=0;e.a=angle(e,goal);
   r.ring(e,'#99e7ff',e.r+21,.3);r.sound('dash')
  }
  for(const o of m.echoes||[]){
   if(dist(o,r.p)<r.p.r+36||!clear(r,o,6))continue;
   r.salvo(o,o.a,o.angles,o.speed);r.ring(o,FOES[e.id].aura,19,.19)
  }
  const fan=(delay,angles,s)=>r.follow(e,delay,()=>r.salvo(e,a,angles,s));
  switch(key){
   case 'tailSweep':e.backstep=.39;break;
   case 'podBeat':fan(.18,[0],237);fan(.36,[0],260);e.cd+=.19;break;
   case 'sproutPair':e.backstep=.19;break;
   case 'rootAisle':r.fall(goal,49,.93);break;
   case 'thornCrown':r.fall(goal,67,.88);break;
   case 'oakPeal':r.opening(e,.91);break;
   case 'oreDump':r.fall(goal,53,.87);e.backstep=.2;break;
   case 'stokeFire':fan(.34,arcAngles(4,.25),235);e.cd+=.21;break;
   case 'flueVent':r.opening(e,.66);break;
   case 'viceGrip':r.opening(e,.73);break;
   case 'pileDriver':r.opening(e,1.12);break;
   case 'tailDarts':e.backstep=.27;fan(.29,[-.19,.19],256);break;
   case 'starChant':e.cd+=.17;break;
   case 'voidTwin':r.fall(goal,61,.96);break;
   case 'paleOrbit':r.opening(e,.98);break
  }
  return true
 }
 function endRush(r,e,m){
  if(e.id===31){
   for(let i=1;i<=Math.floor(m.length/111);i++)r.fall(toward(e,m.a,-i*111),44,.88+.08*i)
  }
  if(e.id!==26||m.wall){
   e.backstep=0;r.sound('slam');r.opening(e,m.wall?1.07:e.id===31?.85:.56)
  }else e.cd=.49;
  return true
 }
 function hit(r,e,d,dot){
  const m=e.plan;
  if(!m?.focus||dot||!(e.wait>0))return;
  m.left-=d;
  if(m.left>0)return;
  e.plan=null;e.act='';e.wait=0;e.pattern++;e.burst=0;e.rush=null;
  r.opening(e,e.elite?.87:.76);
  r.pop(e,'打断','#84faff',16);r.sparks(e,'#83ebff',11,105)
 }
 function draw(g,e,m,t,line,circle,stripe){
  const red='#ff5a63',gold='#ffec99',accent=FOES[e.id].aura;
  for(const o of m.disks||[]){
   circle(g,o.x,o.y,o.r,'#ff383c3e',true);
   circle(g,o.x,o.y,o.r,red,false,2.5);
   circle(g,o.x,o.y,o.r*t,gold,false,2);
   for(const a of radialAngles(4)){
    const from=toward(o,a,6),to=toward(o,a,13);
    line(g,from.x,from.y,to.x,to.y,accent,2.4)
   }
  }
  for(const {u,v,r} of m.rails||[]){
   const a=angle(u,v);
   stripe(u,a,dist(u,v),2*r,t,red);
   for(const side of [-1,1]){
    const x=toward(u,a+half,side*r),y=toward(v,a+half,side*r);
    line(g,x.x,x.y,y.x,y.y,red,1.7)
   }
   for(const o of [u,v]){
    circle(g,o.x,o.y,r,'#ff364847',true);circle(g,o.x,o.y,r,accent,false,1.7);
    circle(g,o.x,o.y,3+t*2,gold,true)
   }
  }
  if(m.sweep){
   const {r,half}=m.sweep;
   g.save();g.beginPath();g.moveTo(e.x,e.y);
   g.arc(e.x,e.y,r,m.a-half,m.a+half);g.closePath();
   g.fillStyle='#ff404347';g.fill();g.strokeStyle=red;g.lineWidth=2.6;g.stroke();
   g.beginPath();g.arc(e.x,e.y,Math.max(2,r*t),m.a-half,m.a+half);g.strokeStyle=gold;g.stroke();g.restore()
  }
  if(m.focus){
   const rad=e.r+16;
   g.save();g.beginPath();g.arc(e.x,e.y,rad,-half,-half+TAU*m.left/m.focus);
   g.strokeStyle='#09244a';g.lineWidth=6;g.stroke();g.strokeStyle='#86faff';g.lineWidth=3;g.stroke();
   g.restore()
  }
 }
 // Mark the caster above the sprite. Unlike the eight dots of a safe
 // pocket, these four tapered facets point inward at a breakable cast.
 function facets(g,e,z){
  g.save();g.translate(e.x,e.y);g.rotate(Math.PI/4);
  g.lineJoin='round';
  for(let i=0;i<4;i++){
   g.rotate(half);g.save();g.translate(e.r+16,0);g.scale(z,z);
   g.beginPath();g.moveTo(-6,0);g.lineTo(1,-5);g.lineTo(9,0);g.lineTo(1,5);g.closePath();
   g.strokeStyle='#071b42';g.lineWidth=4;g.stroke();g.fillStyle='#53e7ff';g.fill();
   g.beginPath();g.moveTo(-4,0);g.lineTo(1,-3);g.lineTo(6,0);g.lineTo(1,2);g.closePath();
   g.fillStyle='#f0ffff';g.fill();g.restore()
  }
  g.restore()
 }
 return {moves,choose,spacing,steer,prepare,fire,endRush,hit,draw,touches,facets}
})();
