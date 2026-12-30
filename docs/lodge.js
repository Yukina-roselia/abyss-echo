'use strict';
let hardMode=false,variant=0,mapFloor=0,loadoutPage=0;
const portraitClass=i=>'portrait face-'+i;
function heroes(){
 const fromCamp=run?.mode==='hero';
 if(!fromCamp){
  plannedRooms??=rotateBosses(dungeon(),record.hunts);
  Paint.prepare();Paint.prepaint(0,plannedRooms.find(r=>r.kind==='camp'));Paint.prepaint(0,plannedRooms[0])
 }
 const h=HEROES[choice],active=h.skills[variant];
 const cards=HEROES.map((hero,i)=>`<button class="recruit" data-go="hero/${i}" aria-pressed="${i===choice}" style="--tone:${hero.color}"><span class="${portraitClass(i)}"></span><b>${hero.name}</b></button>`).join('');
 const options=[h.spare];if(record.unlock>0)options.push(3);if(record.unlock>1)options.push(5);if(record.unlock>2)options.push(20);if(record.hardWins)options.push(24);
 const secondary=side<0?h.spare:side;
 const skills=h.skills.map((s,i)=>`<button class="talent" aria-pressed="${i===variant}" data-go="variant/${i}">${ico(s.icon)}<b>${s.name}</b><small>${s.cd}s</small></button>`).join('');
 modal('heroes',fromCamp?'营地换装':'选择英雄',`<button ${fromCamp?'hidden disabled':''} data-go="difficulty" class="difficulty ${hardMode?'hard':''}">${ico(hardMode?'trial':'shield')}${hardMode?'逆潮':'标准'}</button><div class="departure" style="--tone:${h.color}">
  <div class="roster">${cards}</div>
  <div class="sheet">
   <div class="sheet-name"><b>${h.name}</b><span>${h.role}</span><strong class="stat">${ico('heart')}${h.hp}</strong><strong class="stat">${ico('shield')}${h.shield}</strong><strong class="stat mana">${ico('mana')}${h.mana}</strong></div>
   <p class="trait"><strong>被动</strong>${h.passive}</p>
   <div class="skills">${skills}</div>
   <p class="ability">${active.desc}</p>
   <div class="gear"><div>${pic('gun',h.gun)}<span><small>主武器</small>${GUNS[h.gun].name}</span></div><button data-go="spares" ${options.length<2?'disabled':''}>${pic('gun',secondary)}<span><small>${options.length>1?'切换副武器':'副武器'}</small>${GUNS[secondary].name}</span></button></div>
   ${options.length>1?`<div class="side-options">${options.map(i=>`<button data-go="side/${i}" aria-pressed="${secondary===i}">${GUNS[i].name}</button>`).join('')}</div>`:''}
  </div></div>
  <div class="ready"><p>${ico('echo')}每次释放技能，分身都会重演最近 3 秒的行动。</p>
  <div>${fromCamp?btn('back','取消'):btn('practice',ico('crit')+'试武场')}${btn('enter',ico('play')+(fromCamp?'确认换装':'进入营地'),'gold enter')}</div></div>`,'wide')
}
function difficulties(){
 const card=(hard,key,icon,name,desc,unlock,win,time)=>`<button class="mission" data-go="mode/${key}" aria-pressed="${hardMode===hard}">${ico(icon)}<div><b>${name}</b><small>${desc}</small><span>${unlock}</span><small>${win?'通关 '+win+' 次'+(time?'　最快 '+dur(time):''):'尚未通关'}</small></div></button>`;
 modal('difficulty','选择难度',`<div class="modes">
 ${card(false,0,'shield','标准冒险','清场回 1 盾，试炼回 2 盾，首领回满。无伤 6 秒开始回盾。第二层起精英有重击。','首次通关解锁副武器 · 贯日轨炮',record.win-(record.hardWins||0),record.fast)}
 ${card(true,1,'trial','逆潮挑战','部分红印敌人阵亡时反击。精英首层就有重击，出招更快。除首领外清场回 1 盾，无伤 8 秒开始回盾。','通关额外解锁副武器 · 复写机',record.hardWins,record.fastHard)}
 </div><div class="buttons">${btn('back','返回选角')}</div>`,'modes-panel')
}
function rangeKit(){
 const groups=Array.from({length:Math.ceil(GUNS.length/14)},(_,i)=>GUNS.slice(i*14,(i+1)*14));
 const h=HEROES[run.hero];
 modal('kits','试武场',`<div class="kit-line"><div class="tabs">${groups.map((_,i)=>`<button data-go="page/${i}" class="${loadoutPage===i?'active':''}">${['经典','秘藏','奇物','异构','圣物','百工','巧械','奇术','神机'][i]}</button>`).join('')}</div>
 <div class="tabs">${h.skills.map((o,i)=>`<button class="${run.variant===i?'active':''}" data-go="trySkill/${i}">${o.name}</button>`).join('')}</div></div>
 <div class="armory">${groups[loadoutPage].map(w=>`<button class="${run.held.id===w.id?'equipped':''}" data-go="testGun/${w.id}" style="--tone:${COLORS[w.q]}">${pic('gun',w.id)}<b>${w.name}</b></button>`).join('')}</div>
 <div class="current-kit"><b style="color:${COLORS[run.weapon.q]}">${run.weapon.name}${run.weapon.mode?' · '+run.weapon.mode:''}</b><span>${run.weapon.desc}</span></div>
 <div class="buttons">${btn('roster',waitingCamp?'返回营地':'返回选角')}${btn('duel',ico('crown')+'实战演练')}${btn('back','开始试射','gold')}</div>`,'wide')
}
function trialMenu(){
 modal('trial','无伤试炼',`<div class="trial-stamp">${ico('skull')}</div><p>击败两波敌人。最后一波有两名精英同时出现。</p><p class="sun">全程无伤必得${run.floor||run.hard?'红色神话':'橙色传说'}武器。</p><p class="minitext">护盾受损也算受伤。普通通关至少获得史诗武器。</p>
 <div class="stack">${btn('trialStart','开始试炼','gold')}${btn('back','暂时离开')}</div>`,'small')
}
function atlas(){
 const rooms=run.rooms.filter(o=>sector(o)===mapFloor),turn=innerHeight>innerWidth*1.4;
 const {cols,rows,cell}=Paint.gridCoords(rooms,turn),pos=o=>{const [x,y]=cell(o);return 'grid-area:'+(y+1)+'/'+(x+1)};
 const show=o=>o.kind!=='secret'||o.visited||rooms.some(n=>n.revealed);
 const symbols={landing:'fire',fight:'blade',elite:'skull',boss:'crown',shop:'coin',chest:'chest',event:'altar',secret:'echo',forge:'forge',trial:'trial',camp:'fire'};
 const html=rooms.filter(show).map(o=>{
  const here=run.index===o.id,can=!here&&run.canGo(o.id),near=Object.values(run.room.links).includes(o.id);
  const links=(turn?[1,2]:[0,1]).filter(d=>o.links[d]!=null&&show(run.rooms[o.links[d]])&&sector(run.rooms[o.links[d]])===mapFloor).map(d=>{
   let n=run.rooms[o.links[d]],lit=(here&&run.canGo(n.id))||(n.id===run.index&&can);
   return `<div class="bridge ${(turn?d===2:d===1)?'v':''} ${lit?'lit':o.clear&&n.clear?'known':''}" style="${pos(o)}"></div>`
  }).join('');
  const treasure=o.chests?.some(b=>!b.open||b.ground&&!b.swapped);
  const label=here?'当前':can?isThreshold(o,run.room)?'星门':o.clear?'传送':'步行':o.clear?'已探索':'';
  const cls=here?'here':o.clear?'known':can?'frontier':'distant';
  return links+`<button aria-label="${TYPES[o.kind]} ${label}" class="${cls}${o.keeper?' keeper':''}${treasure?' has-treasure':''}" style="${pos(o)};--room:${Paint.gateColors[o.kind]}" data-go="go/${o.id}" ${can?'':'disabled'}>${ico(here?'echo':symbols[o.kind])}<span>${TYPES[o.kind]}</span>${label?'<small>'+label+'</small>':''}</button>`
 }).join('');
 const source=rooms.find(r=>r.kind!=='camp')||rooms[0],region=terrain(source);
 const floors=Array.from({length:9},(_,i)=>{
  const room=run.rooms.find(r=>sector(r)===i);
  const unlocked=room&&i===sector(run.room);
  return `<button class="${i===mapFloor?'active':''}" aria-current="${sector(run.room)===i?'step':'false'}" data-go="level/${i}" ${unlocked?'':'disabled'}>${Math.floor(i/3)+1}-${i%3+1}</button>`
 }).join('');
 const lord=rooms.find(o=>o.kind==='boss'),gate=run.portalFor(),same=mapFloor===sector(run.room);
 const exit=gate&&run.canGo(gate.id)&&same?btn('go/'+gate.id,gate.finish?'归营结算':'下一关 · '+gate.labelCode+' '+gate.name,'gold'):'';
 const tip=!run.exploring?'清场后可选路':!same?'本关以外无法传送':lord?FOES[bossFor(lord)].name+(lord.clear?' · 已击败':''):'◆ 守门房　金点为宝物';
 modal('map',chapter(source)+'　'+regionName(source)+'　'+rooms.filter(o=>o.visited).length+' / '+rooms.length, `<div class="tabs floors chapters">${floors}</div><div id="atlas" style="--cols:${cols};--rows:${rows}">${html}</div><p class="routehint"><b style="color:${Terrain.color[region]}">${TRAPS[region]}</b>　${tip}</p><div class="buttons">${exit}${btn('back',run.exploring?'继续探索':'返回战场')}</div>`)
}
function nextMenu(){
 const n=run.destGate;
 if(!n)return run.resume();
 const floor=n.floor,first=!n.visited&&sector(n)>sector(run.room),fresh=first&&floor>run.floor,home=run.returnHome;
 const room=n.kind==='camp'?'余火营地':n.kind==='boss'?FOES[bossFor(n)].name+' · 首领房':TYPES[n.kind]+'房';
 const boxes=run.levelRooms.flatMap(r=>r.chests||[]).filter(b=>!b.price&&!b.open||b.open&&b.ground&&!b.swapped);
 const closed=boxes.filter(b=>!b.open).length;
 const left=[closed?closed+' 个箱子未开':'',boxes.length>closed?boxes.length-closed+' 把武器未拾取':'',run.readyUps?run.readyUps+' 次强化待选':''].filter(Boolean);
 const notice=(home?'归营后结算':'单向星门，无法返回')+'　·　'+(left.length?left.join('，'):home?'已击败最终首领':'抵达安全驿站后再出发');
 const stats=home?`<span>${ico('crown')}三层首领已击败</span><span>${ico('skull')}${run.kills} 敌人</span>`:
  fresh?`<span>${ico('heart')}生命 +3</span><span>${ico('shield')}护盾回满</span><span>${ico('mana')}魔力回满</span>`:
  first?`<span>${ico('mana')}魔力 +25%</span><span>${ico('blade')}${n.stage===2?'首领关':'精英关'}</span>`:
  `<span>${ico('altar')}${room}</span><span>已清理</span>`;
 modal('stairs',home?'归营星门':fresh?'跨层星门':'关卡星门',`<div class="gate-card gate-tone-${floor}">
  <div class="gate-window"><canvas id="gate-vista" width="840" height="180" aria-hidden="true"></canvas>
   <div class="gate-location"><span>${home?'冒险完成':chapter(n)+'  ·  安全驿站'}</span><strong>${regionName(n)}</strong>${home?'':`<small>${TRAPS[terrain(n)]}</small>`}</div>
  </div>
  <div class="gate-boons"><b>${home?'战绩':first?'抵达补给':'传送落点'}</b>${stats}</div>
  <p class="gate-note${left.length?' unclaimed':''}">${notice}</p>
  <div class="gate-actions">${btn('back','暂不离开')}${btn('next',ico('echo')+(home?'返回并结算':'启动传送')+(touch?'':'<kbd>'+Controls.label('use')+'</kbd>'),'gold')}</div>
 </div>`,'gate-panel');
 Rift.preview($('#gate-vista'),floor,terrain(n),home)
}
function practicePause(){
 modal('pause','试武场',`<p class="sub">${HEROES[run.hero].name} · ${run.activeSkill.name}</p><h3>${run.weapon.name}</h3><p>${run.weapon.desc}</p>${ComboLab.summary(run)}
 <div class="stats"><div>累计伤害<strong>${run.rangeDmg}</strong></div><div>回响合击<strong>${run.chords}</strong></div></div>
 <div class="stack">${btn('back','继续试射','gold')}${btn('settings',ico('settings')+' 游戏设置')}${btn('kits','更换武器')}${btn('roster',waitingCamp?'返回营地':'返回选角')}</div>
 <div class="buttons">${btn('resetRange','重置靶场')}${btn('home','返回标题')}</div><p class="minitext">试武不影响正式冒险的存档。</p>`,'small')
}
