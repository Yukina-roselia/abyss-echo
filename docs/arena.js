'use strict';

// A single-room run with campaign AI, mana, damage and boss arenas. No checkpoint,
// unlock, boss rotation or campaign settlement is written by a drill.
class DuelRun extends EncounterRun{
 constructor(loadout,listener){
  const {hero,variant,bossId,primary,secondary,hard}=loadout;
  super(hero,secondary,()=>{},null,null,variant,primary);
  this.guns[0].alt=!!loadout.primaryAlt;this.guns[1].alt=!!loadout.secondaryAlt;
  this.duel=true;this.hard=hard;this.notify=listener;this.hitsTaken=0;
  this.squad=loadout.party!=null?SQUADS[loadout.party]:null;
  const floor=this.squad?.floor??FOES[bossId].floor;
  const perks=['haste','power','shell','cool','reload','supply','crit','heart','speed','copy','fuse'];
  for(const key of perks.slice(0,this.squad?this.squad.id:[3,7,11][floor])){
   this.perks[key]=1;
   if(key==='shell')this.p.cap++;
   if(key==='heart')this.p.max+=2
  }
  this.p.hp=this.p.max;this.p.shield=this.p.cap;this.p.mana=this.maxMana;
  this.rooms=[{id:0,kind:'boss',bossId,depth:7,x:0,y:0,links:{},seed:94261+bossId,visited:false,clear:false,floor}];
  if(this.squad){
   const n=this.squad.id;
   this.rooms[0]={id:0,kind:'fight',depth:n,x:0,y:0,links:{},seed:2675+n,
    stage:n%3,biome:this.squad.biome,layout:LAYOUTS[[0,3,2,11,5,20,0,3,11][n]],visited:false,clear:false,floor}
  }
  this.enter(0);
  if(this.squad)this.message(this.squad.name+' · 第 1 波',1.18)
 }
 save(){}
 hurt(o){
  if(!o?.statusTick&&!this.busy&&!this.room.clear&&this.p.iframe<=0&&(this.squad||this.boss?.hp>0))this.hitsTaken++;
  super.hurt(o)
 }
 reward(){this.finish(true)}
 finish(win){this.setMode(win?'win':'dead');this.sound(win?'win':'dead')}
}

const Arena=(()=>{

 function stage(f){
  const c=$('#boss-stage'),g=c.getContext('2d'),C=f.aura,rand=seeded(f.id*163);
  g.imageSmoothingEnabled=false;
  const box=(x,y,w,h,color)=>Art.rect(g,x,y,w,h,color);
  const pix=(x,y,color=C)=>box(x,y,1,1,color);
  const arch=(radius,lo,hi,color)=>{for(let i=lo;i<hi;i++)pix(105+Math.cos(i*.01)*radius,47+Math.sin(i*.01)*radius,color)};
  for(let j=0;j<110;j++){
   let x=rand()*208,y=rand()*88;
   pix(x,y,C+(j%4===1?'9c':'44'));
   if(j%18===0){box(x-1,y,3,1,C);box(x,y-1,1,3,'#fffbdd')}
  }
  for(let k=0;k<2;k++){
   g.save();if(k){g.translate(210,0);g.scale(-1,1)}
   if(!f.floor)for(let j=0;j<14;j++){
    let h=9+Math.floor(rand()*32);
    for(let i=0;i<h;i++){let w=Math.floor((i%11)*.34+i*.11);box(j*5-w,86-h+i,w*2+1,1,j>6?'#122542':'#1b4153')}
   }
   if(f.floor===1)for(let j=0;j<9;j++){
    const x=j*7,h=Math.floor(rand()*36+9);
    box(x,84-h,5,h,'#402034');box(x-1,83-h,7,2,'#733e39');box(x,81-h,5,2,'#ac5d39');box(x+2,78-h,1,2,'#ffdf72')
   }
   if(f.floor===2)for(let j=0;j<6;j++){
    const x=j*9;let y=50+rand()*26;
    for(let i=0;i<9;i++)box(x+i,y+Math.abs(i-4)*2,1,23,'#252651');
    box(x+3,y+3,2,4,'#8570bd')
   }
   for(let j=0;j<3;j++){
    const x=9+j*20,y=32+j*15;
    box(x,y,9,87-y,'#0b182f');box(x+1,y,1,87-y,C+'3b');box(x-2,y,13,3,'#1a3050');box(x-2,y,13,1,C+'8b');box(x+2,y-3,5,3,'#23324c');box(x+3,y-6,3,3,C);pix(x+4,y-7,'#ffffea')
   }
   g.restore()
  }
  arch(43,0,628,C+'65');arch(40,0,628,C+'2f');
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8;arch(46,a*100-9,a*100+9,C+'8b');
   box(104+Math.cos(a)*43,46+Math.sin(a)*43,2,2,C)
  }
  box(0,85,210,13,'#071328');box(25,84,160,3,'#163051');
  for(let j=0;j<5;j++)box(63-6*j,81+j*3,84+12*j,2,j===0?C+'c8':'#36617c');
  box(82,83,48,2,'#070e1d');
  const base=document.createElement('canvas');base.width=c.width;base.height=c.height;
  base.getContext('2d').drawImage(c,0,0);
  const ids=f.waves?[...new Set([f.lead,...f.waves.flat()])]:[f.id];
  const poses=ids.slice(1).map((id,j)=>{
   const side=j%2?1:-1,band=Math.floor(j/2);
   return {id,x:105+side*[43,75,91,57][band],y:[82,73,56,42][band],w:[41,34,27,24][band],side}
  }).reverse();
  const height=f.waves?58:72;
  poses.push({id:ids[0],x:105,y:84,w:height,side:0});
  let prev=-1;
  const paint=ms=>{
   if(!c.isConnected||screen!=='duel')return;
   const frame=Math.floor(ms/170);
   if(frame!==prev){
    g.clearRect(0,0,c.width,c.height);g.drawImage(base,0,0);prev=frame;
    for(const {id,x,y,w,side} of poses){
     const phase=reduced?0:(frame+id*3)%16;
     const step=[0,1,0,-1][phase%4],wind=phase>=11&&phase<=14;
     const art=Paint.monster(id,step,false,wind);
     g.save();g.translate(x,y);if(side>0)g.scale(-1,1);
     g.drawImage(art,-Math.floor(w/2),-w,w,w);g.restore()
    }
   }
   if(!reduced)requestAnimationFrame(paint)
  };
  paint(0)
 }

 let backRange=null,backCatalog=null;
 const bosses={hero:1,variant:0,bossId:20,primary:22,secondary:46,primaryAlt:false,secondaryAlt:false,hard:false};
 const hunting={...bosses,party:0,primary:1,secondary:2};
 let setup=bosses,manual=false;
 function selectPack(index){
  hunting.party=index;
  if(!manual){
   [hunting.primary,hunting.secondary]=SQUADS[index].pair;
   hunting.primaryAlt=hunting.secondaryAlt=false
  }
 }
 function open(hunt=false){
  backCatalog=null;
  setup=hunt?hunting:bosses;
  backRange=run?.practice?run:null;
  if(backRange){
   setup.hero=run.hero;setup.variant=run.variant;setup.hard=hardMode;
   setup.primary=run.held.id;setup.secondary=run.guns[1-run.slot].id;
   setup.primaryAlt=!!run.held.alt;setup.secondaryAlt=!!run.guns[1-run.slot].alt;
   if(setup.primary===setup.secondary){setup.secondary=setup.primary===22?46:22;setup.secondaryAlt=false}
   Object.assign(hunting,setup,{party:hunting.party});manual=true
  }
  show()
 }
 function fromCatalog(arm,id){
  if(screen!=='book'||run)return;
  backRange=null;
  backCatalog={preview:arm,top:$('.gallery').scrollTop,cmd:(arm?'tryArm/':'tryMob/')+id};
  if(arm){
   setup=hunting;slot='primary';paused=reduced;
   const w=GUNS[id];
   rack=REWORKED.includes(id)?6:!w.mag?0:w.charge?1:FORMS[id]?2:3;
   previewId(id);secondForm=bookModes.has(id);armList()
  }else{
   const boss=BOSS_IDS.includes(id);
   setup=boss?bosses:hunting;
   if(boss)setup.bossId=id;
   else{
    // Prefer a drill that teaches this enemy in the first wave.
    const match=SQUADS.find(q=>q.lead===id)||SQUADS.find(q=>q.waves[0].includes(id))||SQUADS.find(q=>q.waves.flat().includes(id));
    selectPack(match.id)
   }
   show()
  }
 }
 function leavePreview(){
  if(backCatalog?.preview)return exit();
  show()
 }
 function exit(){
  if(backCatalog){
   film?.close();
   const {cmd,top}=backCatalog;backCatalog=null;
   run=null;activePlay(false);book();$('.gallery').scrollTop=top;
   $('[data-go="'+cmd+'"]')?.focus({preventScroll:true});
   return
  }
  if(!backRange)return home();
  run=backRange;backRange=null;
  run.vision=Controls.vision;acc=0;needsHUD=true;lastHud='';
  activePlay(true);run.setMode('kits');updateHUD()
 }
 function options(k){
  const option=(v,s)=>`<option value="${v}" ${setup[k]===v?'selected':''}>${s}</option>`;
  if(k==='hero')return HEROES.map(h=>option(h.id,h.name)).join('');
  return HEROES[setup.hero].skills.map((t,i)=>option(i,i===0&&!setup.hero&&Quiver.specs[setup.primary]?Quiver.scatter.name:t.name)).join('');
 }
 function wheel(k,label,name,img,color=''){
  return `<label class="pick-arm" style="--hue:${color||'#e0f3ff'}">${img}<span><small>${label}</small><b>${name}</b></span><select aria-label="${label}" data-duel="${k}">${options(k)}</select></label>`
 }

 function weaponWheel(k,label,w){
  const side=k==='secondary'?1:0,alt=!!setup[k+'Alt'];
  return `<button class="pick-arm" aria-label="${label} ${w.name}${w.mode?' '+w.mode:''}" data-go="duelArms/${side}" style="--hue:${COLORS[w.q]}">
   ${pic('gun',w.id,'',alt)}<span><small>${label}${w.mode?' · '+w.mode:''}</small><b>${w.name}</b></span></button>`
 }
 function show(){
  film?.close();
  if(run){run=null;activePlay(false)}
  const hunt=setup===hunting,f=hunt?SQUADS[setup.party]:FOES[setup.bossId],h=HEROES[setup.hero],skill=!setup.hero&&!setup.variant&&Quiver.specs[setup.primary]?Quiver.scatter:h.skills[setup.variant],g=armOf(setup.primary,setup.primaryAlt),alt=armOf(setup.secondary,setup.secondaryAlt);
  const title=`<span class="drill-tabs"><button data-go="arenaMode/0" aria-pressed="${!hunt}">${ico('crown')}首领演练</button><button data-go="arenaMode/1" aria-pressed="${hunt}">${ico('trial')}敌群演练</button><button class="lab-tab" data-go="openCombo">${ico('echo')}联动演练</button></span>`;
  const tile=(id,i,j)=>{
   const foe=hunt?SQUADS[i*3+j]:FOES[id];
   const go=hunt?'party/':'quarry/';
   return `<button data-go="${go}${foe.id}" style="--glint:${foe.aura}" aria-pressed="${f.id===foe.id}">${pic('mob',foe.lead??foe.id)}<span>${foe.name}</span></button>`
  };
  const row=BOSS_POOLS.map((pool,i)=>`<div class="league" style="--floor:${['#83efc1','#ffb571','#c3adff'][i]}"><strong><b>0${i+1}</b>${THEMES[i].slice(0,2)}</strong>${pool.map((id,j)=>tile(id,i,j)).join('')}</div>`).join('');
  modal('duel',title,`
   <button data-go="duelTide" aria-pressed="${setup.hard}" class="difficulty">${ico(setup.hard?'trial':'shield')}${setup.hard?'逆潮':'标准'}<small>⇄</small></button>
   <div class="war-table" style="--glint:${f.aura}">
    <div class="league-list">${row}</div>
    <section class="bounty">
     <div class="ensign"><canvas id="boss-stage" width="210" height="98"></canvas></div>
     <div class="rival"><small>${hunt?BIOMES[f.biome]:THEMES[f.floor]}　/　${f.style}</small><b>${f.name}</b><p>${f.hint}</p></div>
    </section>
   </div>
   <div class="outfit">
    ${wheel('hero','英雄',h.name,`<i class="${portraitClass(h.id)}"></i>`)}
    ${wheel('variant','技能',skill.name,ico(skill.icon))}
    ${weaponWheel('primary','主武器',g)}
    ${weaponWheel('secondary','副武器',alt)}
   </div>
   <div class="duel-go"><small>${hunt?`<button class="pair-mode" data-go="pairMode" aria-pressed="${!manual}" title="切换敌群时自动换成推荐武器">${manual?'固定配装':'跟随推荐'}</button>${f.waves.length} 波 · ${f.id} 项强化`:`预设 ${[3,7,11][f.floor]} 项强化 · 不影响冒险存档`}</small>${btn('back',backRange?'回试武场':backCatalog?'回图鉴':'返回')}${btn('duelStart',ico('play')+'开始演练','gold')}</div>`,'wide');
  stage(f)
 }
 function fight(){
  run=null;Paint.prepare();
  run=new DuelRun(setup,notify);run.vision=Controls.vision;
  acc=0;needsHUD=true;lastHud='';activePlay(true);displayMode('play');updateHUD()
 }
 function stop(mode){
  const seen=run.boss,hunt=run.squad,f=hunt||FOES[setup.bossId],paused=mode==='pause',win=mode==='win';
  const left=seen?Math.ceil(100*Math.max(0,seen.hp)/seen.max):100;
  modal(mode,paused?'演练暂停':win?'演练成功':'演练结束',`<div class="duel-summary" style="--glint:${f.aura}">${pic('mob',f.lead??f.id)}<div><b>${f.name}</b><small>${setup.hard?'逆潮':'标准'} · ${f.style}</small></div></div>
   <p>${win?(hunt?'已清空全部敌群':'首领已击败'):!hunt&&seen?.hp>0?Sovereigns.cue(run,seen):f.hint}</p>
   ${paused?ComboLab.summary(run):''}<div class="stats"><div>用时<strong>${dur(run.time)}</strong></div><div>受击<strong>${run.hitsTaken}</strong></div><div>${hunt?'击败敌人':'首领生命'}<strong>${hunt?run.kills:left+'%'}</strong></div></div>
   <div class="stack">${paused?btn('back','继续演练','gold'):''}${btn('duelStart','重新挑战',paused?'':'gold')}${btn('duelList',hunt?'更换敌群与武器':'更换首领与武器')}</div>
   <div class="buttons">${paused?btn('settings',ico('settings')+' 设置'):''}${btn('duelExit',backRange?'返回试武场':backCatalog?'返回图鉴':'返回标题')}</div>`,'small',paused);
 }

 // Run weapon previews in a private practice room. Its attacks, fire rate,
 // collision, projectiles and effects use exactly the live fixed-step code.
 const racks=[
  ['近战',w=>!w.mag],['蓄力',w=>w.charge||FORMS[w.id]?.charge],
  ['双形态',w=>FORMS[w.id]],['远程',w=>w.mag],['全部',()=>true],
  ['星门',w=>w.id>=70&&w.id<120],['改造',w=>REWORKED.includes(w.id)],['新锐',w=>w.id>=120],['投掷',w=>!!Quiver.specs[w.id]]
 ];
 const workshopRack=5;
 // Distances and framing are in world pixels. A pose is a 60 Hz offset
 // from the first release, never a substituted illustration. A different
 // pose can be selected for a tap or for the other form of the same tool.
 const sets={
  0:{gap:155,span:432,depth:206,dx:47,dy:65,pose:18,beat:5,hold:112},
  1:{gap:126,span:310,depth:157,pose:4,beat:1},
  2:{gap:74,dx:86,dy:32,span:372,depth:156,pose:11},
  3:{gap:169,span:385,depth:171,pose:64},
  4:{gap:147,span:368,depth:179,pose:13},
  5:{gap:244,span:461,depth:196,dx:0,dy:63,pose:18},
  7:{gap:155,span:418,depth:246,dx:55,dy:84,pose:21,beat:1,aim:true},
  8:{gap:142,dx:79,dy:67,span:420,depth:210,pose:28},
  9:{gap:192,span:403,depth:203,pose:6},
  12:{gap:208,span:436,depth:174,pose:14,beat:1},
  33:{gap:163,span:412,depth:185,pose:34},
  35:{gap:182,span:442,depth:188,pose:18,beat:2},
  40:{gap:166,span:362,depth:189,pose:7,beat:2},
  47:{gap:146,span:378,depth:178,pose:42},
  48:{gap:84,span:374,depth:179,pose:13},
  '48b':{gap:170,span:391,depth:199,pose:9},
  53:{gap:168,span:395,depth:176,pose:22,beat:1},
  61:{gap:159,span:373,depth:173,pose:13,beat:2},
  69:{gap:130,span:470,depth:290,pose:19,dx:85,dy:89},
  6:{depth:244},17:{gap:105,depth:316},22:{depth:224},25:{pose:32,tap:19},27:{depth:228},
  30:{gap:118},37:{gap:136,dx:-14,dy:50},41:{depth:240},45:{gap:133,tapGap:80,depth:214},
  50:{gap:146,pose:3},58:{gap:192},60:{gap:108},62:{depth:236},67:{gap:135},
  70:{span:267,depth:162,pose:5},71:{span:308,depth:145,pose:7},
  72:{span:318,depth:184,pose:9,dx:0,dy:37},73:{span:337,depth:175,pose:16},
  74:{span:338,depth:211,pose:19,tap:5,dx:52,dy:69},
  75:{span:369,depth:194,pose:12,dx:6,dy:48},
  76:{span:316,depth:193,pose:17,dx:11,dy:48},
  77:{span:276,depth:165,pose:19,beat:2},78:{span:390,depth:275,pose:14,tap:8},
  79:{span:317,depth:204,pose:15,dx:0,dy:54},
  80:{span:312,depth:160,pose:9},81:{span:349,depth:233,pose:23,tap:11,dx:9,dy:56},
  82:{gap:238,span:415,depth:158,pose:10,beat:1},83:{gap:142,span:438,depth:168,pose:21,dx:96,dy:36},
  84:{gap:348,span:528,depth:173,pose:18,tap:22},
  85:{gap:172,span:389,depth:204,pose:22,beat:1},
  86:{gap:146,span:438,depth:232,pose:14,dx:63,dy:52},
  87:{gap:204,span:422,depth:172,pose:29},
  88:{gap:166,span:386,depth:192,pose:40},
  89:{gap:179,span:403,depth:211,pose:20,crate:-48},
  90:{gap:221,span:417,depth:192,pose:15},91:{gap:165,span:435,depth:226,pose:16,beat:1,aim:true,dx:76,dy:61},
  92:{gap:206,span:409,depth:176,pose:14,tap:10},93:{gap:223,span:433,depth:203,pose:21},
  94:{gap:215,span:469,depth:250,pose:5,dy:69},
  95:{gap:184,span:431,depth:220,pose:24,dx:-49,dy:60},
  96:{gap:183,span:391,depth:200,pose:29,dx:-52,dy:52},
  97:{gap:154,span:436,depth:225,pose:20,beat:2,aim:true,dx:81,dy:58},
  98:{gap:209,span:477,depth:176,pose:29},
  99:{gap:237,span:468,depth:244,pose:23,dx:-65,dy:68},
  100:{gap:178,span:436,depth:253,pose:15,tap:7,dx:-31,dy:72},
  101:{gap:178,span:437,depth:272,pose:17,beat:2,aim:true,dx:53,dy:58},
  102:{gap:184,span:427,depth:220,pose:26,beat:2,dx:51,dy:58},
  '102b':{gap:179,span:451,depth:239,pose:26},
  103:{gap:242,span:469,depth:201,pose:43},
  104:{gap:231,span:487,depth:194,pose:15,tap:10,wall:85},
  105:{gap:211,span:455,depth:267,pose:30,dx:25,dy:56},
  106:{gap:202,span:423,depth:179,pose:23},
  107:{gap:206,span:508,depth:303,pose:33},
  108:{gap:206,span:561,depth:260,pose:35,dx:67,dy:37},
  109:{gap:231,span:455,depth:228,pose:8},
  '109b':{gap:216,span:493,depth:208,pose:29,tap:9,wall:91},
  110:{gap:229,span:506,depth:219,pose:35,tap:14,wall:101},
  111:{gap:219,span:477,depth:252,pose:9,dy:77},
  112:{gap:180,span:437,depth:239,pose:28,tail:82},
  113:{gap:183,span:421,depth:214,pose:21,beat:2},
  114:{gap:209,span:448,depth:216,pose:12},
  '114b':{gap:216,span:481,depth:211,pose:18,wall:83},
  115:{gap:195,span:505,depth:301,pose:25,tap:13,tail:92},
  116:{gap:243,span:462,depth:211,pose:36,tail:78},
  117:{gap:250,span:490,depth:248,pose:25},
  118:{gap:201,span:474,depth:212,pose:37},
  '118b':{gap:199,span:539,depth:305,pose:34},
  119:{gap:194,span:528,depth:269,pose:18,tap:7,dx:72,dy:28},
  120:{gap:156,span:435,depth:216,pose:43,dx:75,dy:54,hold:118,wall:132},
  121:{gap:170,span:471,depth:226,pose:40,dx:41,dy:64,hold:33,wall:54},
  122:{gap:194,span:452,depth:172,pose:33,hold:30}
 };
 let film=null;
 window.addEventListener('resize',()=>film?.resize());
 let slot='primary',rack=0,focusId=0,secondForm=false,light=false,paused=false;
 // Both the single preview and the side-by-side range drive this same script.
 // Capturing the weapon and hero once prevents changes in one preview from
 // switching a different range mid-attack. No global run is touched here.
 function rehearse(c,focusId,secondForm,light,listen,hero=1,variant=0,section=-1){
  const r=new EncounterRun(hero,null,listen,null,null,variant,focusId);
  r.held.alt=secondForm;
  const feature=section===6&&!secondForm;
  const w=r.weapon,id=w.id,set=sets[secondForm?id+'b':id]||sets[id]||{};
  const gap=feature&&id===48?164:(light&&set.tapGap)||set.gap||w.gap||(w.mag?191:77);
  const many=set.dy||set.aim||w.crowd||[16,18,23,26,27,29,31,33,37,40,42,46,51,62,66,67,68,78].includes(id);
  const span=set.span||(w.mag?430:gap>130?385:334);
  const depth=set.depth||(many?189:139);
  const shot=(x,y,s=230)=>r.bullet({x:r.p.x+x,y:CY+y},Math.PI,s,1,5,'#ff5e75',-1,false,1.7);
  const swap=feature&&(id===4||id===53),morph=feature&&(id===47||id===48);
  const caption=c.parentNode.querySelector('.combo-label');
  function reset(){
   r.slot=0;r.held.alt=secondForm;
   if(swap)r.guns[1]=r.pack(0);
   r.resetRange();
   r.showcase={ax:r.p.x+gap*.5,ay:CY,span,depth};
   r.blocks=[];
   if(!many)r.enemies.length=1;
   r.enemies.forEach((e,j)=>{
    e.x=r.p.x+gap+(j?(set.dx??27):0);e.y=CY+(j?(j===1?1:-1)*(set.dy??52):0)
   });
   if(id===50)r.blocks.push({x:r.p.x+70,y:CY,w:17,h:17,box:true,hp:38});
   if(id===51)r.blocks.push({x:r.p.x+250,y:CY,w:16,h:40,hp:Infinity});
   if(set.crate)r.blocks.push({x:r.p.x+gap+set.crate,y:CY,w:16,h:16,box:true,hp:36});
   if(set.wall)r.blocks.push({x:r.p.x+gap+set.wall,y:CY,w:10,h:46,hp:Infinity});
   if(id===1)shot(136,0);
   if(id===9)r.p.y+=54;
   if(id===40)r.p.y+=16;
   if([36,41,70].includes(id))shot(id===70?144:162,0);
   r.effects.length=0
  }
  reset();
  let step=0;
  const draw=w.charge?(light?3:Math.ceil(w.charge*60)+7):0;
  const gapFrames=Math.ceil(w.delay*60-1e-6),release=13+draw;
  const stop=draw?release:(set.hold||Math.max(90,15+gapFrames*2));
  const end=stop+(set.tail||(id===49&&secondForm?110:55));
  function tick(extend=false){
   if(++step>end&&!extend){step=0;reset()}
   if(id===49&&secondForm&&!light&&step===stop+22){
    for(let j=0;j<4;j++)r.bullet({x:r.p.x+248,y:CY+(j-1.5)*32},Math.PI,146,1,5,'#ff5a77',-1,false,1.1)
   }
   if(id===112&&step===release+10||id===111&&step===release+gapFrames*2-5||id===117&&step===release||id===118&&!secondForm&&step===release+11){
    for(let j=-1;j<=1;j++)shot(gap+59,j*(id===117?13:34),157)
   }
   const fire=step>=13&&step<stop&&(id!==33||step<44);
   const input={x:0,y:0,aim:0,fire,heldFire:fire,ground:r.enemies[0]};
   if(id===9){
    input.lockTarget=r.enemies[0];input.dash=step===4;
    if(input.dash)input.y=-1
   }
   if(id===40){
    input.lockTarget=r.enemies[0];
    if(step>release&&step<=release+18)input.y=-1
   }
   if(id===33&&step===39)for(let y=-1;y<=1;y++)shot(gap-20,y*25,115);
   if(id===35&&step===release+gapFrames*2-3||id===61&&step===release+gapFrames*2+1){
    for(let j=0;j<4;j++)shot(gap+(id===35?96:43)+j*10,(j-1.5)*18,118)
   }
   if(swap&&step===(id===4?42:54))input.swap=true;
   if(morph&&step===(id===47?56:29))input.use=true;
   if(id===25&&w.mag)input.lockTarget=r.enemies[0];
   if(set.aim)input.lockTarget=r.enemies[(r.held.fired||0)%r.enemies.length];
   if(id===121)input.aim=(r.held.fired||0)===1?.32:(r.held.fired||0)>1?-.32:0;
   if(id===93)input.aim=(step-release)%gapFrames<15?-.23:.22;
   r.tick(1/60,input);
   if(caption){
    const title=r.weapon.mode||r.weapon.name;
    if(caption.textContent!==title)caption.textContent=title
   }
  }
  function openingPose(){
   // Start mid-action, then continue normally. A complete loop includes the
   // grip, draw, release and recovery. Reduced motion freezes the opening pose.
   const pose=feature&&id===47?64:feature&&id===48?31:feature&&id===4?47:(light&&set.tap)||set.pose||(id===49&&secondForm&&!light?38:id===13?2:draw?9:7);
   const peak=Math.min(end,release+gapFrames*(set.beat||0)+pose);
   while(step<peak)tick();
   // A single tiny projectile in empty space disappears at phone scale.
   // Follow it to the first real collision if no larger effect was staged.
   if(w.mag&&(!set.pose||light||id===82)&&!r.rangeDmg){
    while(!r.rangeDmg&&step<Math.min(end-3,peak+60))tick();
    if(r.rangeDmg){tick();tick()}
   }
   r.stop=Math.max(.105,r.stop||0);
  }
  return {r,tick,end,openingPose,restart(){step=0;reset()}}
 }
 function animateArm(audition){
  const c=$('#arm-demo');
  // The opening pose may be dozens of simulation frames into a combo.
  // Save one real release from that silent seek instead of playing all of
  // them together. Only a requested audition can play the next cycle.
  let seeking=true,opening=null,audible=0;
  function listen(type,q){
   if(seeking){
    if(type==='shot'&&!q.draw&&q.id===focusId)opening=q;
    return
   }
   if(!audible||paused||document.hidden||!c.isConnected||screen!=='duelArms')return;
   Sound.preview(type,q)
  }
  let acc=0,prev=0;
  const {r,tick,end,openingPose}=rehearse(c,focusId,secondForm,light,listen,setup.hero,setup.variant,rack);
  openingPose();
  seeking=false;
  if(audition&&!paused){
   audible=end;
   if(opening)listen('shot',opening)
  }

  let raf=0;
  const drawPreview=()=>Paint.preview(c,r,false);
  function resize(){
   if(!c.isConnected||!c.clientWidth)return;
   c.height=clamp(Math.round(560*c.clientHeight/c.clientWidth),178,430);
   drawPreview()
  }
  function paint(ms){
   if(!c.isConnected||screen!=='duelArms'||paused)return;
   if(!document.hidden){
    const dt=prev?clamp(ms-prev,0,100)/1000:1/60;
    const held=reduced?0:Math.min(r.stop||0,dt);
    r.stop=Math.max(0,(r.stop||0)-held);
    acc+=(dt-held)*60;
    if(acc>=1){
     while(acc>=1){tick();if(audible>0)audible--;acc--;if(r.stop>0&&!reduced)break}
     drawPreview()
    }
   }
   prev=ms;
   raf=requestAnimationFrame(paint)
  }
  film={
   close(){cancelAnimationFrame(raf);Sound.stopPreview();film=null},
   resize,
   toggle(){
    paused=!paused;
    const b=c.parentNode;
    b.setAttribute('aria-label',(paused?'播放':'暂停')+'招式演示');
    b.querySelector('i').remove();b.insertAdjacentHTML('beforeend',ico(paused?'play':'pause'));Art.icons(b);
    if(paused){cancelAnimationFrame(raf);Sound.stopPreview()}
    else{audible=end;prev=0;raf=requestAnimationFrame(paint)}
   }
  };
  resize();
  if(!paused)raf=requestAnimationFrame(paint)
 }

 function fromPair(a,b){
  if(screen!=='compare'||run)return;
  backCatalog=backRange=null;
  setup=hunting;manual=true;
  if(Quiver.specs[a.id]&&Quiver.specs[b.id])setup.hero=setup.variant=0;
  // Both forms use a single slot. In this case the spare is a free revolver.
  if(a.id===b.id)b=GUNS[0];
  Object.assign(setup,{primary:a.id,primaryAlt:!!a.alt,secondary:b.id,secondaryAlt:!!b.alt});
  show()
 }
 const otherSlot=()=>slot==='primary'?'secondary':'primary';
 function loadoutPreview(){
  film?.close();
  const w=armOf(focusId,secondForm),next=armOf(focusId,!secondForm);
  const form=FORMS[focusId]?`<button data-go="armForm" aria-label="切换到${next.mode}">⇄ ${next.mode}</button>`:'';
  const short=w.charge?`<button data-go="armPower" aria-label="演示${light?'满蓄':'轻点'}">演示${light?'满蓄':'轻点'}</button>`:'';
  const badge=w.charge?`<span>${w.mode?'<em>'+w.mode+' · </em>':''}${light?'轻点':'满蓄'}</span>`:'';
  const combo=rack===6&&!secondForm&&[4,47,48,53].includes(focusId)?'<span class="combo-label"></span>':'';
  const tray=$('.arm-preview');
  // A direct #spark or #ray link creates an empty tray, as does changing
  // category. Both stay silent until a weapon or playback is chosen.
  const audition=!!tray.querySelector('#arm-demo')||
   (backCatalog?.preview&&backCatalog.cmd==='tryArm/'+focusId);
  tray.innerHTML=`<div class="arm-heading"><b style="color:${COLORS[w.q]}">${w.name}</b><small>${w.mode||RARITY[w.q]}</small>${form}${short}</div>
   <button class="arm-cinema" data-go="armPause" aria-label="${paused?'播放':'暂停'}招式演示">
    <canvas id="arm-demo" width="560" height="232"></canvas>${badge}${combo}${ico(paused?'play':'pause')}
   </button>
   <small class="arm-stats">${armStats(w)}</small><p>${w.desc}</p>`;
  decorate(tray);
  for(const b of $$('.rack-grid button'))b.ariaPressed=String(+b.dataset.go.split('/')[1]===focusId);
  $('[data-go="duelFit"]').textContent=setup[otherSlot()]===focusId?'互换主副武器':slot==='primary'?'装备为主武器':'装备为副武器';
  animateArm(audition)
 }
 function armList(){
  const all=GUNS.filter(racks[rack][1]);
  const nav=racks.map(([n],i)=>`<button data-go="rack/${i}" aria-pressed="${i===rack}">${n}</button>`).join('');
  const cards=all.map(w=>`<button data-go="demo/${w.id}" style="--tone:${COLORS[w.q]}">${pic('gun',w.id)}<span>${w.name}</span>${rack===7?`<small>${w.id===120?'冷光 · 冻结 · 游鳐':w.id===121?'折刃 · 放电 · 回收':'插翎 · 拔针 · 回穿'}</small><i>${RARITY[w.q]} · ${w.mana} 魔力</i>`:''}</button>`).join('');
  modal('duelArms',slot==='primary'?'选择主武器':'选择副武器',`<div class="rack-view">
   <div class="rack-main"><div class="rack-tabs">${nav}</div><div class="rack-grid${rack===7?' spotlight':''}">${cards}</div></div>
   <div class="arm-preview"></div></div>
   <div class="duel-go"><small>共 ${all.length} 把　·　点武器预览实战招式</small>${btn('back','取消')}${btn('duelFit','装备','gold')}</div>`,'wide');
  loadoutPreview();
  const b=$('.rack-grid [aria-pressed=true]');
  if(b)b.scrollIntoView({block:'nearest'})
 }
 function previewId(id){
  focusId=id;light=false;
  secondForm=!!FORMS[id]&&(rack===1&&!GUNS[id].charge||rack!==1&&id===setup[slot]&&setup[slot+'Alt'])
 }
 function openArms(i){
  slot=i?'secondary':'primary';paused=reduced;
  const w=GUNS[setup[slot]];
  rack=!w.mag?0:w.charge?1:FORMS[w.id]?2:3;
  previewId(w.id);secondForm=setup[slot+'Alt'];armList()
 }
 function equipFocus(){
  if(backCatalog)backCatalog.preview=false;
  const other=otherSlot();
  if(setup[other]===focusId){setup[other]=setup[slot];setup[other+'Alt']=setup[slot+'Alt']}
  setup[slot]=focusId;setup[slot+'Alt']=!!secondForm;
  if(setup===hunting)manual=true;
  show()
 }

 function equipCombo(hero,variant,w,spare,enter){
  if(setup===hunting)manual=true;
  Object.assign(setup,{hero,variant,primary:w.id,secondary:spare.id,primaryAlt:!!w.alt,secondaryAlt:!!spare.alt});
  if(enter)fight();else show()
 }
 function command(cmd,i){
  switch(cmd){
   case 'tryMob':fromCatalog(false,i);break;
   case 'tryArm':fromCatalog(true,i);break;
   case 'duel':open();break;
   case 'openCombo':if(screen==='duel')ComboLab.open(setup);break;
   case 'comboKit':{
    if(screen!=='home'||run)return true;
    const [hero,variant,primary,secondary,party]=[[3,0,120,22,2],[4,0,16,119,1],[6,1,22,46,0],[3,0,120,13,2],[5,0,11,108,3]][i];
    setup=hunting;backCatalog=backRange=null;manual=true;
    Object.assign(setup,{hero,variant,primary,secondary,party,primaryAlt:false,secondaryAlt:false,hard:false});
    ComboLab.open(setup);break
   }
   case 'throwKit':
    if(screen!=='home'||run)return true;
    setup=bosses;backCatalog=backRange=null;
    Object.assign(setup,{hero:0,variant:0,primary:122,secondary:121,bossId:11,primaryAlt:false,secondaryAlt:false,hard:false});
    show();break;
   case 'hunt':open(true);break;
   case 'party':selectPack(i);show();break;
   case 'arenaMode':{
    const prev=setup;setup=i?hunting:bosses;
    setup.hard=prev.hard;setup.hero=prev.hero;setup.variant=prev.variant;
    show();break
   }
   case 'pairMode':manual=!manual;selectPack(hunting.party);show();break;
   case 'fieldArms':
    slot='primary';paused=reduced;rack=6;previewId(69);armList();break;
   case 'duelArms':openArms(i);break;
   case 'sparkArms':
    slot='primary';paused=reduced;rack=7;previewId(i===120?120:121);armList();break;
   case 'newArms':
    slot='primary';paused=reduced;rack=workshopRack;previewId(74);armList();break;
   case 'rack':rack=i;previewId(GUNS.find(racks[rack][1]).id);armList();break;
   case 'demo':previewId(i);loadoutPreview();break;
   case 'armPower':light=!light;loadoutPreview();break;
   case 'armPause':film?.toggle();break;
   case 'armForm':secondForm=!secondForm;light=false;loadoutPreview();break;
   case 'duelFit':equipFocus();break;

   case 'quarry':setup.bossId=i;show();break;
   case 'duelTide':setup.hard=!setup.hard;show();break;
   case 'duelStart':fight();break;
   case 'duelExit':exit();break;
   case 'duelList':show();break;
   default:return false
  }
  return true
 }
 document.addEventListener('change',e=>{
  const k=e.target.dataset.duel;if(!k||screen!=='duel')return;
  const n=Number(e.target.value);
  setup[k]=n;show();$('[data-duel="'+k+'"]')?.focus({preventScroll:true})
 });
 return {command,exit,equipCombo,leavePreview,show,stop,rehearse,fromPair}

})();
