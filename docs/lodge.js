'use strict';
let hardMode=false,variant=0,mapFloor=0,loadoutPage=0;
const portraitClass=i=>'portrait face-'+i;
function heroes(){
 const fromCamp=run?.mode==='hero';
 if(!fromCamp){
  plannedRooms??=rotateBosses(dungeon(),record.hunts);
  Paint.prepare();Paint.prepaint(0,plannedRooms[16]);Paint.prepaint(0,plannedRooms[0])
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
 ${card(false,0,'shield','标准冒险','清场后护盾回满。自由探索三层地牢，熟悉武器、技能和回响合击。','首次通关解锁副武器 · 贯日轨炮',record.win-(record.hardWins||0),record.fast)}
 ${card(true,1,'trial','逆潮挑战','敌人行动更快。带红色印记的敌人死亡时反击，首领战追加交错光束。普通清场只恢复 1 格护盾。','通关额外解锁副武器 · 复写机',record.hardWins,record.fastHard)}
 </div><div class="buttons">${btn('back','返回选角')}</div>`,'modes-panel')
}
function rangeKit(){
 const groups=Array.from({length:5},(_,i)=>GUNS.slice(i*14,(i+1)*14));
 const h=HEROES[run.hero];
 modal('kits','试武场',`<div class="kit-line"><div class="tabs">${groups.map((_,i)=>`<button data-go="page/${i}" class="${loadoutPage===i?'active':''}">${['经典','秘藏','奇物','异构','圣物'][i]}</button>`).join('')}</div>
 <div class="tabs">${h.skills.map((o,i)=>`<button class="${run.variant===i?'active':''}" data-go="trySkill/${i}">${o.name}</button>`).join('')}</div></div>
 <div class="armory">${groups[loadoutPage].map(w=>`<button class="${run.held.id===w.id?'equipped':''}" data-go="testGun/${w.id}" style="--tone:${COLORS[w.q]}">${pic('gun',w.id)}<b>${w.name}</b></button>`).join('')}</div>
 <div class="current-kit"><b style="color:${COLORS[run.weapon.q]}">${run.weapon.name}${run.weapon.mode?' · '+run.weapon.mode:''}</b><span>${run.weapon.desc}</span></div>
 <div class="buttons">${btn('roster',waitingCamp?'返回营地':'返回选角')}${btn('duel',ico('crown')+'首领演练')}${btn('back','开始试射','gold')}</div>`,'wide')
}
function trialMenu(){
 modal('trial','无伤试炼',`<div class="trial-stamp">${ico('skull')}</div><p>击败两波敌人。最后一波有两名精英同时出现。</p><p class="sun">全程无伤必得${run.floor||run.hard?'红色神话':'橙色传说'}武器。</p><p class="minitext">护盾受损也算受伤。普通通关至少获得史诗武器。</p>
 <div class="stack">${btn('trialStart','开始试炼','gold')}${btn('back','暂时离开')}</div>`,'small')
}
function atlas(){
 const rooms=run.rooms.filter(o=>o.floor===mapFloor),turn=innerHeight>innerWidth*1.4;
 const {cols,rows,cell}=Paint.gridCoords(rooms,turn),pos=o=>{const [x,y]=cell(o);return 'grid-area:'+(y+1)+'/'+(x+1)};
 const show=o=>o.kind!=='secret'||o.visited||rooms.some(n=>n.revealed);
 const symbols={fight:'blade',elite:'skull',boss:'crown',shop:'coin',chest:'chest',event:'altar',secret:'echo',forge:'forge',trial:'trial',camp:'fire'};
 const html=rooms.filter(show).map(o=>{
  const here=run.index===o.id,can=!here&&run.canGo(o.id),near=Object.values(run.room.links).includes(o.id);
  const links=(turn?[1,2]:[0,1]).filter(d=>o.links[d]!=null&&show(run.rooms[o.links[d]])&&run.rooms[o.links[d]].floor===mapFloor).map(d=>{
   let n=run.rooms[o.links[d]],lit=(here&&run.canGo(n.id))||(n.id===run.index&&can);
   return `<div class="bridge ${(turn?d===2:d===1)?'v':''} ${lit?'lit':o.clear&&n.clear?'known':''}" style="${pos(o)}"></div>`
  }).join('');
  const treasure=o.chests?.some(b=>!b.open||b.ground&&!b.swapped);
  const label=here?'当前':can?o.clear?'传送':'步行':o.clear?'已探索':'';
  const cls=here?'here':o.clear?'known':can?'frontier':'distant';
  return links+`<button aria-label="${TYPES[o.kind]} ${label}" class="${cls}${treasure?' has-treasure':''}" style="${pos(o)};--room:${Paint.gateColors[o.kind]}" data-go="go/${o.id}" ${can?'':'disabled'}>${ico(here?'echo':symbols[o.kind])}<span>${TYPES[o.kind]}</span>${label?'<small>'+label+'</small>':''}</button>`
 }).join('');
 const floors=THEMES.map((name,i)=>{
  const unlocked=run.rooms.some(r=>r.floor===i&&(r.visited||run.canGo(r.id)));
  return `<button class="${i===mapFloor?'active':''}" data-go="level/${i}" ${unlocked?'':'disabled'}>${i+1}F ${name}</button>`
 }).join('');
 const lord=rooms.find(o=>o.kind==='boss');
 const exit=run.nextRegion&&run.canGo(run.nextRegion.id)&&mapFloor===run.floor?btn('go/'+run.nextRegion.id,'前往'+THEMES[run.floor+1],'gold'):'';
 modal('map','地牢地图',`<div class="tabs floors">${floors}</div><div id="atlas" style="--cols:${cols};--rows:${rows}">${html}</div><p class="routehint">${lord?'<b class="sun">'+FOES[bossFor(lord)].name+(lord.clear?' · 已击败':'')+'</b>　':''}${run.exploring?'沿亮线步行，已探索房可传送。金色标记处还有宝物。':'此处正在战斗，清场后可选择路线。'}</p><div class="buttons">${exit}${btn('back',run.exploring?'继续探索':'返回战场')}</div>`)
}
function nextMenu(){
 const f=run.floor,n=run.nextRegion;
 modal('stairs',FOES[bossFor(run.room)].name+'已击败',`<p>石桥通往${THEMES[f+1]}，首次抵达恢复 3 点生命。</p><p class="teal">出发副武器已解锁 · ${GUNS[[3,5][f]].name}</p>${stats()}<div class="stack">${btn('next','沿桥前往'+THEMES[f+1],'gold')}${btn('back','继续探索本层')}</div>`,'small')
}
function practicePause(){
 modal('pause','试武场',`<p class="sub">${HEROES[run.hero].name} · ${run.activeSkill.name}</p><h3>${run.weapon.name}</h3><p>${run.weapon.desc}</p>
 <div class="stats"><div>累计伤害<strong>${run.rangeDmg}</strong></div><div>回响合击<strong>${run.chords}</strong></div></div>
 <div class="stack">${btn('back','继续试射','gold')}${btn('settings',ico('settings')+' 游戏设置')}${btn('kits','更换武器')}${btn('roster',waitingCamp?'返回营地':'返回选角')}</div>
 <div class="buttons">${btn('resetRange','重置靶场')}${btn('home','返回标题')}</div><p class="minitext">试武不影响正式冒险的存档。</p>`,'small')
}
