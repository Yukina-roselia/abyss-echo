'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
Art.title();Art.icons();
let lastDust=0;
function dust(t){
 const c=$('#dust'),w=c.clientWidth,h=c.clientHeight;if(!w)return;
 if(t-lastDust<31){requestAnimationFrame(dust);return}lastDust=t;
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const g=c.getContext('2d');g.clearRect(0,0,w,h);
 for(let i=0;i<w/16;i++){
  let x=(Math.sin(i*875)*.5+.5)*w+Math.sin(t*.00045+i)*22,y=(h*2+h*Math.cos(i*290)-t*.009*(i%3+1))%h;
  let s=i%4===0?3:2;g.globalAlpha=.55+.42*Math.sin(t*.002+i*71);Art.rect(g,x,y<0?y+h:y,s,s,i%6?'#89fbff':'#ffc461');
 }
 requestAnimationFrame(dust)
}
requestAnimationFrame(dust);
const field=$('#field'),hud=$('#hud'),veil=$('#veil'),panel=$('#panel'),root=$('#game');
let run=null,plannedRooms=null,screen='home',choice=0,side=-1,bookTab=0,needsHUD=true,lastHud='',rafTime=0,acc=0,guideBack='home';
let touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const storage={
 read(k,fallback=null){try{return JSON.parse(localStorage.getItem('abyss.'+k))??fallback}catch{return fallback}},
 set(k,v){try{if(v==null)localStorage.removeItem('abyss.'+k);else localStorage.setItem('abyss.'+k,JSON.stringify(v));return true}catch{return false}}
};
Controls.init();TouchLayout.init();
let autoFire=storage.read('autoFire',false),aimHelp=storage.read('aimHelp',true);Aim.sync();
let record=storage.read('record',{best:0,win:0,plays:0,unlock:0}),audioOn=storage.read('sound',true);
let saved=storage.read('save');if(![1,2].includes(saved?.version)||!saved.rooms||!saved.p||!saved.guns)saved=null;
root.classList.toggle('touch',touch);
Sound.load();
const ico=n=>`<i data-i="${n}"></i>`;
const btn=(go,txt,more='')=>`<button class="boxbtn ${more}" data-go="${go}">${txt}</button>`;
const pic=(kind,id,extra='',alt=false)=>`<canvas class="pic ${kind} ${extra}" data-alt="${!!alt}" data-img="${kind}" data-id="${id}"></canvas>`;
function decorate(el){
 Art.icons(el);
 for(let c of el.querySelectorAll('[data-img]')){
  let img=c.dataset.img==='gun'?Paint.weapon(+c.dataset.id,c.dataset.alt==='true'):c.dataset.img==='pal'?Paint.companion(+c.dataset.id):Paint.monster(+c.dataset.id);
  c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0)
 }
}
const dur=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
function updateTools(){
 let b=$('[data-go=sound]');b.innerHTML=ico(audioOn?'sound':'mute');b.ariaLabel=audioOn?'静音':'开启声音';
 b=$('[data-go=full]');b.innerHTML=ico(document.fullscreenElement?'exit':'full');b.ariaLabel=document.fullscreenElement?'退出全屏':'全屏';
 b.hidden=!document.fullscreenEnabled&&!document.documentElement.webkitRequestFullscreen;
 Art.icons($('#tools'))
}
updateTools();document.addEventListener('fullscreenchange',updateTools);
function activePlay(on){
 root.classList.toggle('playing',on);hud.hidden=!on;field.hidden=!on;
 let title=$('#title'),resumeDust=title.hidden&&!on;title.hidden=on;
 if(resumeDust)requestAnimationFrame(dust);$('[data-go=pause]').hidden=!on;TouchLayout.apply()
}
function focusPanel(on){for(let el of [hud,$('#tools'),$('#title')])el.inert=on}
function home(){
 screen='home';run=null;waitingCamp=null;plannedRooms=null;activePlay(false);veil.hidden=true;focusPanel(false);side=-1;clearInput();
 $('#menu .gold').innerHTML=ico('play')+(saved?'继续游戏':'开始游戏');Art.icons($('#menu'));
 $('#version').textContent='v3.0.3'+(record.win?'　通关 × '+record.win:'')
}
function modal(type,title,html,style='',close=true){
 screen=type;veil.hidden=false;focusPanel(true);clearInput();
 panel.dataset.view=type;panel.className=style;panel.innerHTML=(close?`<button class="close" data-go="back" aria-label="返回">${ico('x')}</button>`:'')+`<h2>${title}</h2>`+html;
 decorate(panel);panel.scrollTop=0
}
function start(){
 if(!saved)return heroes();
 const room=checkpointCopy(saved).rooms[saved.index];
 Paint.prepare();Paint.prepaint(room.floor,room);
 modal('continue','上次的冒险',`<p>${HEROES[saved.hero].name}${saved.hard?' · 逆潮':''}　·　${room.kind==='camp'?'':chapter(room)+'　'}${regionName(room)}</p>
 <div class="stats"><div>击败敌人<strong>${saved.kills}</strong></div><div>金币<strong>${saved.gold}</strong></div><div>用时<strong>${dur(saved.time)}</strong></div></div>
 <p class="minitext">从上次进入的房间继续。</p><div class="stack">${btn('resumeSave','继续冒险','gold')}${btn('restart','重新选角')}</div>`,'small')
}
function guide(){
 let keys=touch?[['移动摇杆','移动'],['按住射击摇杆','自动瞄准并射击'],['拖动射击摇杆','手动瞄准'],['点副武器','切换武器'],['双箭头','闪避'],['技能键','技能与回响'],['点小地图','选路 / 传送'],['点主武器','主动回魔'],['点「自动」','切换自动开火'],['点互动键','开箱 / 拾取'],['点「强化」','领取强化'],['暂停 · 设置','编辑布局 / 调整视野']]:Controls.guideRows();
 modal('guide','操作指南',`<div class="guide-demos"><button class="ef-access" data-go="effects">特效与解法</button><button class="ef-access" data-go="compare">武器对照</button><button class="ef-access" data-go="jukebox">原声试听</button></div><div class="controls">${keys.map(([k,a])=>`<div><kbd>${k}</kbd><span>${a}</span></div>`).join('')}</div>
 <p class="info"><b>开箱换枪</b>　营地有一个免费武器箱。靠近宝箱${touch?'点互动键':'按 '+Controls.label('use')}，武器落地后再操作一次，换下当前手持武器。想保留手里的枪就先切到另一把。旧枪留在原地，地图上金色标记表示还有未领的宝物。未交换的新武器可回收，需二次确认。</p>
 <p class="info"><b>穿越星门</b>　每层有三个小关，越深处通常房间越多。击败守门精英或首领后，前往单向星门。点门或门牌，或靠近后${touch?'点互动键':'按 '+Controls.label('use')}，确认传送。同层首次传送回复 25% 魔力。首次跨层恢复 3 点生命，补满护盾和魔力。星门通往下一关的安全驿站，离开后不能返回。同一关内可用地图回到清过的房间拿宝箱。</p>
 <p class="info"><b>出发准备</b>　直接点营地摆设就会走过去。帐篷换英雄，武器架试用全部 ${GUNS.length} 把武器，餐桌选一次补给。点书台查看图鉴，点留声机听原声。</p>
 <p class="info"><b>投掷与散射</b>　点射一枚，按住连投。库存随时间补充，换到副手也能攒。赏金猎人选「双枪齐射」，手持投掷物时变为「疾羽散阵」。攒满后${touch?'点技能':'按 '+Controls.label('skill')}，消耗库存和对应魔力，每枚分三路，末轮收束。贴近目标能让更多飞针命中。散阵就绪时，自动开火会留半仓，按住射击可投完。</p>
 <p class="info"><b>蓄力与变形</b>　按住攻击蓄力，松手出招。拉满后还能移动和瞄准，开启自动开火则会蓄满即放。手持双形态武器时，战斗中${touch?'点「切换」':('按 '+Controls.label('use'))}变形。试武场里也能练习。</p>
 <p class="info"><b>武器联动</b>　从实战演练进入「联动演练」，切换英雄、技能和武器看招式。战斗中手持对应武器再放技能。先蓄力再开技能也可以。暂停可查看当前招式。</p>
 <p class="info"><b>实战演练</b>　从标题或试武场进入。点主、副武器可预览招式。「敌群演练」有九组对手，按每波提示练习反击。点「跟随推荐」可以锁定配装。切到「首领演练」可单独挑战九位首领。血条的金色刻度标记变招时机，按提示反制，趁首领失衡追击可多造成 30% 伤害。演练不影响冒险存档。</p>
 <p class="info"><b>灵敏度与视野</b>　暂停后打开设置。在「触控布局」中拖动按键，单独调整大小和不透明度。移动和射击摇杆可分别选择固定或浮动中心，灵敏度也可单独设置。鼠标准星在 100% 时跟随指针。探索视野可调至 300%，战斗视野可调至 250%。手机建议先用默认值。</p>
 <p class="info"><b>战斗技巧</b>　开启自动开火后，遇到可攻击的敌人就会开火。近战的攻击部位可以打碎敌弹。用锤头迎击，或让飞剑拦住弹路。激光只能靠走位或闪避。标准模式连续 6 秒无伤开始回盾。首领和第二层起的部分精英会打出「重击 ×2」，护盾可挡住溢出伤害。敌人解冻后会短暂抵抗冰封。</p>
 <p class="info"><b>解除异常</b>　中毒时${touch?'点主武器':'按 '+Controls.label('reload')}解毒，回魔冷却中也有效。灼烧时闪避灭火。流血时停步半秒止血。霜缚会减速，感电会扣 8 魔力并暂时停止自然回魔。清房解除全部异常。</p>
 <p class="info"><b>共享魔力</b>　两把武器共用魔力。击杀、斩弹、停火都会回魔，${touch?'点主武器':'按 '+Controls.label('reload')}可立刻补充。近战、老式左轮、发条弹弓和铁豆吹管不耗魔。魔力不足时会射出弱一些的应急弹。</p>
 <p class="info"><b>回响分身</b>　先边走边打，再用技能。分身会重演你前 3 秒的动作，造成 65% 伤害。锁定射击会小幅修正方向，手动自由瞄准会保留原方向。没有攻击记录时，分身会自行开火。</p>
 <p class="info"><b>回响合击</b>　青色虚线是走过的路线，金色刻度是出手时机。你和分身在 0.7 秒内击中同一目标，额外造成 22 点基础伤害。每个目标每 0.9 秒可触发一次。</p>
 <p class="info"><b>穿过地牢</b>　标准模式清场补 1 格护盾，试炼补 2 格，击败首领回满。普通房只剩一名小怪时，下一波可能提前增援。沿石桥穿过房门，镜头在战斗时固定。靠近或攻击紫色裂痕能发现密室，每层都有一只伙伴等你招募。点路牌可以自动步行，点小地图能选路或回到清过的房间。每层有三位候选首领。击败 3-3 的首领，启动归营星门结算。</p>
 <p class="info"><b>地形与机关</b>　实墙能挡弹，坑洞需要绕路，子弹和飞行怪可以越过。地刺、毒气等机关按地砖判定，箭槽沿直线发射飞镖。离开标记或迎着攻击闪避，也可以把追兵引进陷阱。星门预览和小地图会提示当前区域的机关。</p>
 <p class="info"><b>强力武器</b>　锻炉旁摆着三个传说宝箱，靠近查看武器，花 38 金币开启其中一个。商店旁的武器箱需要 26 金币。试炼房有两波敌人，成功至少获得史诗武器。标准难度二、三层和逆潮全层，无伤试炼必得红色神话武器。图鉴可筛选装备并查阅掉落规则。</p>
 <p class="info"><b>强化与首领</b>　本层的第 1、5 个战斗或精英房，以及前两层首领会给强化。看到金色提示后，${touch?'点「强化」':'按 '+Controls.label('gain')}领取。也可存到后面的安全房间。优先从火力、战术和回响中各抽一项。首领血条上的金刻度预告招式变化，伤害可直接打过刻度。看血条下的提示寻找破绽，失衡时追击可多打 30% 伤害。</p>
 <p class="info"><b>逆潮挑战</b>　在选角左上方切换难度。红印敌人会召来落雷或光束，部分阵亡时还会反击。首领出招间隔更短。从第一层起，部分精英就会打出「重击 ×2」。除首领外清场只补 1 格护盾，无伤 8 秒开始回盾，通关后解锁新副武器。</p>
 <p class="info"><b>存档</b>　自动记录到当前浏览器。中途离开可从房间入口继续，阵亡后本局结束。${touch?'请横屏游玩，旋转到竖屏会自动暂停。':''}</p>
 <div class="buttons">${btn('back','知道了','gold')}</div>`)
}

let volumeFilter='all',bookModes=new Set();
function byType(w){
 if(volumeFilter==='reworked')return REWORKED.includes(w.id);
 if(volumeFilter==='new')return w.id>=70&&w.id<120;
 if(volumeFilter==='spark')return w.id>=120;
 if(volumeFilter==='throw')return !!Quiver.specs[w.id];
 if(volumeFilter==='free')return !w.mana;
 if(volumeFilter==='blade')return !w.mag;
 if(volumeFilter==='pair')return !!FORMS[w.id];
 if(volumeFilter==='draw')return !!(w.charge||FORMS[w.id]?.charge);
 return volumeFilter==='all'||w.q===Number(volumeFilter)
}
function filterBar(arr){
 const entries=[['all','全部武器'],['throw','投掷武器 · '+Quiver.ids.length],['spark','新锐武器 · 3'],['reworked','招式改造 · '+REWORKED.length],['new','星门武器 · 50'],...RARITY.map((v,i)=>[String(i),v]),['blade','近战斩弹'],['draw','蓄力武器'],['pair','双形态'],['free','零消耗']];
 const menu=entries.map(([v,txt])=>`<option value="${v}" ${v===volumeFilter?'selected':''}>${txt}</option>`).join('');
 return `<div class="catalog-bar"><label><select aria-label="筛选武器" id="weapons-filter" style="color:${COLORS[volumeFilter]||'#b7f5ff'}">${menu}</select><small>${arr.length} 把</small></label>${btn('lootRules','掉落规则')}${btn('back','返回')}</div>`
}
function entryArt(w){
 if(!FORMS[w.id])return pic('gun',w.id);
 const next=armOf(w.id,!w.alt);
 return `<button class="mode-sample" data-go="bookMode/${w.id}" aria-label="查看${w.name}的${next.mode}形态">${pic('gun',w.id,'',w.alt)}<small>⇄ ${next.mode}</small></button>`
}
function rules(){
 const rows=[...CHEST_ODDS,...CACHE_ODDS].map((a,i)=>`<tr><th>${i%3+1}F ${i<3?'普通':'珍藏'}</th>${[...a,0].map(n=>`<td>${n?n+'%':'—'}</td>`).join('')}</tr>`).join('');
 modal('lootRules','武器从哪里来',`<div class="drop-rules">
 <p>武器藏在宝箱里。打开后，再拾取地上的武器。换下的武器会留在原地。</p>
 <table><thead><tr><th>武器箱</th>${RARITY.map((name,q)=>`<th style="color:${COLORS[q]}">${name}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>
 <p>表格显示基础概率。普通箱来自战斗房，珍藏箱来自宝箱房、密室、商店等。遇到保底时，仅按符合条件的档位重新分配概率。启程箱固定为绿色，首次战斗至少蓝色，锻炉固定为橙色。</p>
 <p><b>橙色传说</b>　前两层首领至少掉落传说武器。标准难度的首层无伤试炼也必出传说。</p>
 <p><strong>红色神话</strong>　3-3 首领宝箱必出。标准难度二、三层和逆潮全层，无伤试炼必出。2-3 首领有 28% 概率掉落，逆潮为 55%。末层试炼即使受伤也有 16% 概率掉落，逆潮为 34%。</p>
 <p>威力显示基础数值，× 表示弹数或命中次数，+ 表示分段打击。穿透、爆炸、灼烧和连击等附加效果另算。蓄力武器显示满蓄时的基础威力与耗魔。</p></div><div class="buttons">${btn('back','返回图鉴','gold')}</div>`,'wide')
}
document.addEventListener('change',e=>{
 if(e.target.id==='weapons-filter'&&screen==='book'){volumeFilter=e.target.value;book()}
});
function armStats(w){
 const spread=[2,4,5,12,16,18,19,28,31,32,42,48].includes(w.id)&&w.count>1;
 const multi=w.mag?{25:'78×3',33:'15×3',36:'44',39:'39+26',40:'20×2',43:'148',44:'57~91',46:'163+55',64:'54~86',66:'28×3',69:'139+58×3'}:{6:'47×3',14:'81+56',17:'42+26',22:'165+61',27:'61×3',41:'53+41',45:'337+142',48:'64+21×2',54:'33+27',60:'70+26',62:'84+32',67:'49×3'};
 const stock=Quiver.specs[w.id];
 const power=w.power||multi[w.id]||(w.dmg+(spread?'×'+w.count:''));
 return '<i>'+(w.charge?'满蓄 ':'威力 ')+power+'</i><i>'+(stock?stock[0]+' 枚 · '+w.delay+'s/枚':w.charge?'蓄力 '+w.charge+' 秒':(1/w.delay).toFixed(1)+' 次/秒')+'</i><i>'+(w.mana?'耗魔 '+w.mana:'零消耗')+'</i>'
}
function gearText(w){
 return '<b style="color:'+COLORS[w.q]+'">'+w.name+'</b><em>'+RARITY[w.q]+(w.mode?' · '+w.mode:'')+'</em><small>'+armStats(w)+'</small><span>'+w.desc+'</span>'
}
// Audition the live contact voice. A pending decode belongs to the clicked
// card only, even when the same monster is tapped twice in quick succession.
let killSample;
function killLabel(b,state=''){
 const text=state||(!audioOn||!Sound.levels.fx?'开声试听':'听击杀');
 b.dataset.state=state;b.lastChild.data=text;
 b.ariaLabel=text+' · '+b.parentNode.querySelector('b').textContent+'击杀音'
}
function stopKill(){
 if(!killSample)return;
 const {b,timer}=killSample;killSample=null;
 clearTimeout(timer);Sound.stopPreview();killLabel(b)
}
async function killVoice(id){
 if(screen!=='book'||bookTab!==2)return;
 const b=$('[data-go="killVoice/'+id+'"]');if(!b)return;
 stopKill();
 if(!audioOn||!Sound.levels.fx){
  Sound.volume('fx',Sound.levels.fx||76);
  for(const el of $$('.kill-entry'))killLabel(el)
 }
 const sample=killSample={b};killLabel(b,'载入中');
 let played=false;
 try{played=await Sound.previewKill(id)}catch{}
 if(killSample!==sample)return;
 killLabel(b,played?'试听中':'重试');
 if(played)sample.timer=setTimeout(()=>killLabel(b),1050)
}
function tryEntry(o){
 // The title catalog can open practice runs. Keep a live camp intact.
 if(bookTab!==0&&bookTab!==2)return '';
 const arm=bookTab===0,label=arm?'试招':'演练';
 const hear=arm?'':`<button class="kill-entry" data-silent data-go="killVoice/${o.id}">${ico('sound')}听击杀</button>`;
 if(run)return hear;
 return (arm?`<button class="compare-entry" title="并排试射" data-go="compare/${o.id}" aria-label="对照${o.name}">对照</button>`:hear)+`<button class="try-entry" data-go="${arm?'tryArm':'tryMob'}/${o.id}" aria-label="${o.name}${label}">${label}</button>`
}
function book(){
 let arr=[GUNS,TALENTS,FOES,COMPANIONS][bookTab];
 if(bookTab===2)Sound.prepareKills();
 if(bookTab===2)arr=[...FOES.filter(f=>!ELITE_IDS.includes(f.id)&&!BOSS_IDS.includes(f.id)),...[...ELITE_IDS,...BOSS_IDS].map(i=>FOES[i])];
 if(bookTab===0)arr=arr.filter(byType).map(w=>armOf(w.id,bookModes.has(w.id)));
 modal('book','地牢图鉴',`<div class="tabs">${['武器 · '+GUNS.length,'强化 · '+TALENTS.length,'敌人 · '+FOES.length,'伙伴 · '+COMPANIONS.length].map((a,i)=>`<button class="${i===bookTab?'active':''}" data-go="tab/${i}">${a}</button>`).join('')}</div>
 ${bookTab===3?'<p class="minitext">靠近或攻击墙上发紫光的裂缝，进入密室。伙伴会跟随你直至本局结束。</p>':''}<div class="gallery">${arr.map(o=>`<div class="item">${bookTab===0?entryArt(o):bookTab===1?ico(o.icon):pic(bookTab===3?'pal':'mob',o.id)}<div>${tryEntry(o)}${bookTab===0?gearText(o):`<b style="color:${bookTab===2&&(ELITE_IDS.includes(o.id)||BOSS_IDS.includes(o.id))?'#ffba71':'#e7f8ff'}">${o.name}</b><small>${bookTab===3?THEMES[o.id]+' · ':bookTab===2&&o.style?THEMES[o.floor]+'首领 · '+o.style+'　':''}${o.desc}</small>`}</div></div>`).join('')}</div>
 ${bookTab===0?filterBar(arr):'<div class="buttons">'+btn('back','返回')+'</div>'}`,'wide')
 if(bookTab===2)for(const b of $$('.kill-entry'))killLabel(b)
}
function notify(type,v){
 if(type==='hit'){Aim.hit(v);return}
 if(type==='shot'){Sound.shot(v);return}
 if(type==='blast'){Sound.blast(v);return}
 if(type==='contact'){Sound.contact(v);return}
 if(type==='ailment'){Sound.ailment(v);return}
 if(type==='sound'){Sound.fx(v);return}
 if(type==='save'){saved=JSON.parse(v);storage.set('save',saved);return}
 if(type==='room'){Aim.reset();needsHUD=true;return}
 if(type==='form'){needsHUD=true;return}
 if(type==='boss'){
  const f=FOES[v],history=record.hunts??={};
  history[f.floor]=[...(history[f.floor]||[]).filter(i=>i!==v),v].slice(-2);
  storage.set('record',record);return
 }
 if(type==='unlock'){record.unlock=Math.max(record.unlock,v);storage.set('record',record);return}
 if(type==='end'){
  record.best=Math.max(record.best,run.count);record.plays++;
  if(v){
   record.win++;record.unlock=3;
   const key=run.hard?'fastHard':'fast';
   record[key]=Math.min(record[key]||Infinity,run.time);
   if(run.hard)record.hardWins=(record.hardWins||0)+1
  }
  saved=null;storage.set('save',null);storage.set('record',record);return
 }
 if(type==='mode'&&run)displayMode(v)
}
function begin(snap=null,gun=null){
 run=null;run=new EncounterRun(choice,side<0?null:side,notify,snap,plannedRooms,variant,gun,hardMode);plannedRooms=null;if(!run.practice)hardMode=run.hard;
 run.vision=Controls.vision;choice=run.hero;variant=run.variant;mapFloor=sector(run.room);lastHud='';needsHUD=true;acc=0;activePlay(true);displayMode(run.mode);updateHUD()
}
function stats(){
 return `<div class="stats"><div>清理房间<strong>${run.count}</strong></div><div>击败敌人<strong>${run.kills}</strong></div><div>回响合击<strong>${run.chords||0}</strong></div><div>用时<strong>${dur(run.time)}</strong></div></div>`
}
function badges(){
 const pals=run.companions.map(o=>COMPANIONS[o.id]);
 const party=pals.length?'<div class="party">'+pals.map(t=>`<span title="${t.desc}" style="color:${t.color}">${pic('pal',t.id)}${t.name}</span>`).join('')+'</div>':'';
 const all=TALENTS.filter(t=>run.perks[t.key]);return party+(all.length?`<div class="badges">${all.map(t=>`<span title="${t.desc}">${ico(t.icon)}${t.name}</span>`).join('')}</div>`:'')
}
function pause(){if(run&&run.mode==='play')run.setMode('pause')}
function showShop(){
 const goods=run.room.goods.slice(0,2).map((item,i)=>{
  const disabled=item.sold||run.gold<item.price||(i===0?run.p.hp>=run.p.max:run.perks[TALENTS[item.id].key]);
  const obj=i===0?{name:'红药水',desc:'立即恢复 3 点生命。',icon:'heart'}:TALENTS[item.id];
  return `<button data-go="buy/${i}" class="card" ${disabled?'disabled':''}>${ico(obj.icon)}<b>${obj.name}</b><small>${obj.desc}</small><div class="price">${item.sold?'已购买':i===0&&run.p.hp>=run.p.max?'生命已满':i===1&&run.perks[obj.key]?'已拥有':ico('coin')+item.price}</div></button>`
 }).join('');
 const sold=run.room.goods[2].sold;
 modal('shop','地牢商店',`<div class="row"><span class="stat">${ico('heart')}${run.p.hp}/${run.p.max}</span> <span class="stat sun">${ico('coin')}${run.gold}</span></div><div class="choices">${goods}</div>
 <p class="minitext">${sold?'本店武器箱已开启。':'武器箱在商人身旁。靠近后花 26 金币开箱。'}</p>
 <div class="buttons">${sold?'':btn('findBox','走到武器箱旁')}${btn('back','离开商店','gold')}</div>`)
}
function displayMode(m){
 needsHUD=true;
 if(m==='warp'){
  screen=m;clearInput();focusPanel(true);veil.hidden=true;acc=0;
  root.classList.add('crossing');$('#warp').hidden=false;
  if(reduced)run.warp.duration=.62;
  $('#warp').setAttribute('aria-label','正在传送至'+run.warp.label);
  paintWarp();return
 }
 if(screen==='warp'){
  $('#warp').hidden=true;root.classList.remove('crossing');acc=0;
  Paint.render(field,run,run.time,touch);lastHud=''
 }
 if(run?.room.clear&&m!=='play')Paint.ahead(run);
 if(m==='play'){const continuous=screen==='play';screen=m;veil.hidden=true;focusPanel(false);if(!continuous)clearInput();else{pressed={};tapShot=false}return}
 if(run?.duel&&['pause','win','dead'].includes(m))return Arena.stop(m);
 if(campMode(m))return;
 if(m==='trial')return trialMenu();
 if(m==='kits')return rangeKit();
 if(m==='pause'){
  if(run.practice)return practicePause();
  modal(m,'暂停冒险',`<p class="sub">${HEROES[run.hero].name} · ${run.activeSkill.name} · ${chapter(run.room)} ${regionName(run.room)}${run.hard?' · 逆潮':''}</p>${ComboLab.summary(run)}${stats()}${badges()}
  ${run.readyUps?'<p class="sun">还有 '+run.readyUps+' 次强化，可在安全房间领取。</p>':''}
  <div class="stack">${btn('back','继续游戏','gold')}${btn('settings',ico('settings')+' 游戏设置')}${btn('map','地牢地图')}${btn('guide','操作指南')}</div><div class="buttons">${btn('assist',aimHelp?'辅助瞄准 · 开':'辅助瞄准 · 关')}${btn('auto',autoFire?'自动开火 · 开':'自动开火 · 关')}</div>
  <div class="buttons">${btn('sound',audioOn?'关闭声音':'开启声音')}${document.fullscreenEnabled?btn('full',document.fullscreenElement?'退出全屏':'全屏'):''}${btn('leave','返回标题')}</div>`,'small')
 }else if(m==='upgrade'){
  let cards=run.options.map((o,i)=>`<button class="card" data-branch="${o.branch}" data-go="choose/${i}">${ico(o.icon)}<b><span class="branch">${PATHS[o.branch]}</span>${o.name}</b><small>${o.desc}</small>${touch?'':`<kbd>${i+1}</kbd>`}</button>`).join('');
  modal(m,'选择强化',`<p class="sub">当前武器 · ${run.weapon.name}　强化持续到本局结束</p><div class="choices">${cards}</div><div class="reroll"><span class="stat sun">${ico('coin')}${run.gold}</span><button data-go="redraw" ${run.refreshes>=2||run.gold<run.drawPrice?'disabled':''}>${run.refreshes>=2?'本轮重抽已用完':'重抽 · '+run.drawPrice+' 金币'}</button></div>`,'',false)
 }else if(m==='shop')showShop();
 else if(m==='event'){
  modal(m,'回响祭坛',`<p>祭坛微微发亮，你听见了自己的心跳。</p><div class="row"><span class="stat">${ico('heart')}${run.p.hp}/${run.p.max}</span></div><div class="stack"><button class="boxbtn gold" data-go="event/0" ${run.p.hp<=2?'disabled':''}>献出 2 点生命 · 选择一次强化</button>${btn('event/1','祈愿 · 恢复 3 点生命')}${btn('back','暂时离开')}</div>`,'small')
 }else if(m==='stairs'){nextMenu()}
 else if(m==='win'||m==='dead'){
  let win=m==='win';
  modal(m,win?'深渊已征服':'冒险结束',`<p>${win?'星门的裂隙缓缓合拢。你击败了'+FOES[bossFor(run.rooms.find(o=>o.kind==='boss'&&o.floor===2)||run.room)].name+'，穿过九道星门回到了营地。':'你倒在了 '+chapter(run.room)+' '+regionName(run.room)+'的'+TYPES[run.room.kind]+'房。'}</p>
  ${win?'<p class="teal">出发副武器已解锁 · 贯日轨炮'+(run.hard?'、复写机':'')+'</p>':''}${stats()}<p class="minitext">${HEROES[run.hero].name} · ${run.activeSkill.name}　最高单次伤害 ${run.bestHit}<br>最高连击 ${run.bestChain||0}　斩弹 ${run.totalCuts||0}　累计伤害 ${run.damageTotal||0}</p>${badges()}
  <div class="stack">${btn('again','再来一局','gold')}${btn('home','返回标题')}</div>`,'small',false)
 }else if(m==='map'){mapFloor=sector(run.room);atlas()}
}
function back(){
 if(screen==='music'&&run?.mode!=='music')return closeAlbum();
 if(screen==='combos')return ComboLab.back();
 if(screen==='compare')return Compare.close();
 if(screen==='effects')return EffectDeck.close();
 if(screen==='duelArms')return Arena.leavePreview();
 if(screen==='duel')return Arena.exit();
 if(run?.duel&&['win','dead'].includes(screen))return Arena.show();
 if(screen==='settings')return Controls.backTo();
 if(screen==='layout')return TouchLayout.finish(false);
 if(screen==='play')return pause();
 if(screen==='lootRules')return book();
 if(leaveCampWindow())return;
 if(screen==='guide'&&guideBack==='pause')return displayMode('pause');
 if(['book','guide','continue','heroes'].includes(screen))return home();
 if(screen==='restart')return start();
 if(screen==='difficulty')return heroes();
 if(screen==='leave')return displayMode('pause');
 if(['pause','map','shop','event','stairs','trial','kits'].includes(screen)){run.resume();return}
 if(screen==='dead'||screen==='win')home()
}
function action(a){
 let [cmd,val,extra]=a.split('/'),i=Number(val);
 if(screen==='warp'){if(cmd==='skipWarp')run.skipWarp();return}
 if(ComboLab.pick(cmd,i)||Compare.command(cmd,i)||Arena.command(cmd,i))return;
 if(campAction(cmd,val)||Controls.process(cmd,val,extra))return;
 switch(cmd){
  case 'sound':audioOn=!audioOn;storage.set('sound',audioOn);Sound.init();Sound.mix();updateTools();if(audioOn)Sound.fx('coin');if(screen==='pause')displayMode('pause');break;
  case 'full':{
   if(touch&&!document.fullscreenElement&&!document.webkitFullscreenElement){enterWideScreen();break}
   let el=document.documentElement;
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
   else if(el.requestFullscreen)el.requestFullscreen().catch(()=>{});
   else if(el.webkitRequestFullscreen)el.webkitRequestFullscreen();
   break
  }
  case 'auto':autoFire=!autoFire;storage.set('autoFire',autoFire);Aim.sync();if(run)run.message(autoFire?'自动开火已开启':'自动开火已关闭',.9);if(screen==='pause')displayMode('pause');break;
  case 'assist':aimHelp=!aimHelp;storage.set('aimHelp',aimHelp);displayMode('pause');break;
  case 'start':start();break;
  case 'book':volumeFilter='all';bookTab=0;bookModes.clear();book();break;
  case 'lootRules':rules();break;
  case 'bookMode':{
   const y=$('.gallery').scrollTop;
   if(bookModes.has(i))bookModes.delete(i);else bookModes.add(i);
   book();$('.gallery').scrollTop=y;break
  }
  case 'tab':bookTab=i;book();break;
  case 'killVoice':killVoice(i);break;
  case 'guide':guideBack=screen;guide();break;
  case 'effects':EffectDeck.show();break;
  case 'jukebox':openAlbum('guide');break;
  case 'effectPage':EffectDeck.page(i);break;
  case 'effectReplay':EffectDeck.replay(i);break;
  case 'effectMono':EffectDeck.toggle();break;
  case 'back':back();break;
  case 'hero':choice=i;variant=0;side=-1;heroes();break;
  case 'variant':variant=i;heroes();break;
  case 'spares':{
   const ids=$$('.side-options button').map(b=>+b.dataset.go.split('/')[1]);
   side=ids[(ids.indexOf(side<0?HEROES[choice].spare:side)+1)%ids.length];heroes();break
  }
  case 'redraw':run.redraw();break;
  case 'difficulty':difficulties();break;
  case 'mode':hardMode=!!i;heroes();break;
  case 'depart':if(['camp','landing'].includes(run?.room.kind))run.walkTo(run.room.links[0]);break;
  case 'practice':begin(null,HEROES[choice].gun);loadoutPage=Math.floor(run.held.id/14);run.setMode('kits');break;
  case 'kits':loadoutPage=Math.floor(run.held.id/14);run.setMode('kits');break;
  case 'roster':home();heroes();break;
  case 'page':loadoutPage=i;rangeKit();break;
  case 'trySkill':variant=run.variant=i;run.resetRange();rangeKit();break;
  case 'resetRange':run.resetRange();run.resume();break;
  case 'testGun':run.equip(i,run.slot);run.resetRange();rangeKit();break;
  case 'trialStart':run.challenge();break;
  case 'level':if(i===sector(run.room)){mapFloor=i;atlas()}break;
  case 'side':side=i;heroes();break;
  case 'enter':begin();break;
  case 'resumeSave':{
   const legacy=!saved.rooms.some(r=>r.kind==='landing');
   begin(saved);
   if(legacy)run.save();
   break
  }
  case 'restart':modal('restart','开始新冒险',`<p>进入新地牢后会覆盖上次的房间存档。</p><div class="buttons">${btn('back','返回')}${btn('again','重新选角','gold')}</div>`,'small');break;
  case 'again':home();heroes();break;
  case 'home':home();break;
  case 'pause':pause();break;
  case 'leave':modal('leave','返回标题',`<p>下次继续时，你会回到本房间的入口。</p><div class="buttons">${btn('back','取消')}${btn('home','返回标题','gold')}</div>`,'small');break;
  case 'map':if(run?.duel){if(screen==='play')pause();break}if(run&&['pause','play'].includes(screen)){if(run.practice)action('kits');else run.setMode('map')}break;
  case 'go':run.navigate(i);break;
  case 'choose':run.choose(i);break;
  case 'gain':run.claimUpgrade();break;
  case 'sell':run.recycle();break;
  case 'findBox':{
   const target=run.targets.find(t=>t.box?.shop&&!t.box.open);
   run.resume();
   if(target){const path=run.trace(run.p,target);if(path)run.route={id:run.index,steps:path,ttl:6,visit:true,goalPoint:target}}
   break
  }
  case 'event':run.eventChoice(i);break;
  case 'buy':run.buy(i);break;
  case 'next':run.nextFloor();break;
  case 'skill':case 'swap':case 'dash':case 'reload':case 'use':if(screen==='play')pressed[cmd]=true;break
 }
}
const keys=new Set(),pointer={x:0,y:0,used:false,fire:false,moved:0},sticks={move:{},aim:{}};
let pressed={},tapShot=false;
const hudTouches=new Map();
let lastHudTouch=null;
function interruptAttack(){
 tapShot=false;
 if(run){run.windup=null;run.buffer.fire=0;run.buffer.held=false}
}
function clearInput(){
 if(killSample)stopKill();
 hudTouches.clear();
 keys.clear();pressed={};pointer.fire=false;pointer.used=false;tapShot=false;Aim.reset();
 for(let k in sticks){
  const el=$('#'+k),id=sticks[k].id;
  sticks[k]={};el.classList.remove('active','manual');el.querySelector('i').style.transform='';
  el.style.removeProperty('--tx');el.style.removeProperty('--ty');
  if(id!=null&&el.hasPointerCapture(id))el.releasePointerCapture(id)
 }
}
function inputs(){
 const left=sticks.move;
 let x=(left.x||0)+Number(Controls.down('right'))-Number(Controls.down('left')),
 y=(left.y||0)+Number(Controls.down('down'))-Number(Controls.down('up'));
 if(Paint.camera.turn)[x,y]=[-y,x];
 const v=Aim.read(run,{...pressed,x,y});
 pressed={};tapShot=false;return v
}
const instant=['skill','dash','swap','reload','use'];
function push(code,e){
 const act=Controls.actionOf(code);
 if(!act||screen!=='play'||keys.has(code))return;
 keys.add(code);
 if(act==='fire'){
  if(e.pointerType==='mouse'){Aim.point(e.clientX,e.clientY)}
  pointer.fire=true;tapShot=true
 }else if(act==='lock')tapShot=true;
 else if(act==='closer'||act==='wider')Controls.adjust(act==='wider'?5:-5);
 else if(!['left','right','up','down'].includes(act))action(act)
}
function release(code){
 keys.delete(code);pointer.fire=Controls.down('fire')
}
// Mouse targeting, tap-to-walk and both touch pads share the same camera,
// including while a bridge transition or a custom zoom is in effect.
function sceneObject(x,y){
 if(!run?.exploring||run.inPassage!==-1)return;
 const {s}=Paint.camera;
 let candidate=null,best=Infinity;
 for(const t of run.targets){
  const pt=Paint.point(t.x,t.y);
  const d=Math.hypot(pt.x-x,pt.y-y-10*s);
  const onStation=t.label&&Math.abs(pt.x-x)<=Math.max(28,82*s)&&Math.abs(pt.y-y-8*s)<=Math.max(29,79*s);
  if((onStation||d<=Math.max(29,45*s))&&d<best){candidate=t;best=d}
 }
 return candidate
}
document.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&!touch){touch=true;root.classList.add('touch');TouchLayout.apply();needsHUD=true}
 const b=e.target.closest('button[data-go]');
 if(screen!=='music'&&!togglesSound(b))Sound.init();
 // A second finger can suppress click even if the first finger was on a HUD
 // button. Handle both on release. In scrollable menus keep native primary taps.
 if(e.pointerType==='touch'&&b&&!b.disabled&&(
     screen==='play'&&b.closest('#hud,#tools')&&!instant.includes(b.dataset.go)||
     screen!=='play'&&!e.isPrimary&&b.closest('#panel'))){
  e.preventDefault();hudTouches.set(e.pointerId,{b,mode:screen});return
 }
 if(screen!=='play')return;
 if(e.target===field){
  if(e.button===0&&run.exploring){
   const obj=sceneObject(e.clientX,e.clientY);
   if(obj){run.openThing(obj);return}
   const dest=Paint.exitAt(run,e.clientX,e.clientY);if(dest!=null){run.walkTo(dest);return}
   const w=Paint.world(e.clientX,e.clientY);
   for(let d in run.room.links){
    let [x,y]=DOORS[d];if(run.visible(d)&&Math.hypot(w.x-x,w.y-y)<61){run.walkTo(run.room.links[d]);return}
   }
  }
  if(e.pointerType==='mouse'){
   if(Controls.actionOf('Mouse'+e.button)){
    e.preventDefault();field.setPointerCapture(e.pointerId);push('Mouse'+e.button,e)
   }
  }else if(e.button===0){
   pointer.x=e.clientX;pointer.y=e.clientY;pointer.used=true;pointer.moved=performance.now();tapShot=true
  }
 }
 if(b&&!b.disabled&&instant.includes(b.dataset.go)){action(b.dataset.go);e.preventDefault()}
});
document.addEventListener('pointermove',e=>{
 if(screen==='play'&&e.pointerType==='mouse'){
  Aim.point(e.clientX,e.clientY);
  // While one mouse button is held, a second press/release is reported as
  // pointermove. Keep firing when a dash or remapped skill is used alongside it.
  if(e.target===field&&e.button>=0&&e.buttons){
   const mask=[1,4,2,8,16][e.button],code='Mouse'+e.button;
   if(e.buttons&mask)push(code,e);else release(code)
  }
 }
});
function up(e){
 if(e.pointerType==='mouse'){release('Mouse'+e.button);return}
 const pending=hudTouches.get(e.pointerId);if(!pending)return;
 const {b,mode}=pending;
 hudTouches.delete(e.pointerId);
 e.preventDefault();lastHudTouch={b,id:e.pointerId,at:e.timeStamp};
 if(screen===mode&&!b.disabled&&b.contains(document.elementFromPoint(e.clientX,e.clientY)))b.click()
}
document.addEventListener('pointercancel',e=>hudTouches.delete(e.pointerId));
function mouseCancel(e){
 if(e.pointerType!=='mouse')return;
 // Browsers also emit lostpointercapture after a normal pointerup.
 const firing=[...keys].some(k=>k.startsWith('Mouse')&&['fire','lock'].includes(Controls.actionOf(k)));
 for(let i=0;i<=4;i++)release('Mouse'+i);
 if(firing&&!pointer.fire&&!Controls.down('lock')&&sticks.aim.id==null)interruptAttack()
}
document.addEventListener('pointerup',up);
document.addEventListener('mouseup',up);
document.addEventListener('pointercancel',mouseCancel);
field.addEventListener('lostpointercapture',mouseCancel);
field.addEventListener('contextmenu',e=>e.preventDefault());
field.addEventListener('auxclick',e=>e.preventDefault());
const togglesSound=b=>b&&('silent' in b.dataset||['sound','listen','previewfx','musicMute','jukebox'].includes(b.dataset.go));
document.addEventListener('click',e=>{
 let button=e.target.closest('button[data-go]');if(!button||button.disabled)return;
 if(e.detail&&instant.includes(button.dataset.go))return;
 // The synthetic click can target a different button in the just-opened
 // modal (e.g. pause and its close button). Match the originating touch.
 if(e.detail&&lastHudTouch&&e.timeStamp-lastHudTouch.at<400&&
   (e.pointerType==='touch'&&lastHudTouch.id===e.pointerId||!e.pointerType&&lastHudTouch.b===button))return;
 if(!togglesSound(button)){Sound.init();Sound.fx('click')}
 action(button.dataset.go)
});
window.addEventListener('keyup',e=>release(e.code),true);
document.addEventListener('keydown',e=>{
 if(root.inert||e.target.matches?.('select[data-duel],select[data-compare],select[data-lab]')&&e.code!=='Escape')return;
 if(Controls.key(e)||e.metaKey||e.altKey||e.ctrlKey&&!e.code.startsWith('Control'))return;
 const a=Controls.actionOf(e.code);
 if(screen==='settings'||screen==='layout'){
  if(e.code==='Escape'){e.preventDefault();back()}
  return
 }
 if(screen==='warp'){
  if(['Escape','Enter','Space'].includes(e.code)||a==='use'){
   e.preventDefault();if(!e.repeat)action('skipWarp')
  }
  return
 }
 if(e.code==='Escape'){e.preventDefault();if(!e.repeat)back();return}
 if(screen==='stairs'&&a==='use'){
  e.preventDefault();if(!e.repeat)action('next');return
 }
 if(screen==='play'){
  if(a||e.code==='Tab'||e.code==='Enter'||e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
  if(e.repeat)return;
  Sound.init();push(e.code,e);return
 }
 if(e.code==='Space'||e.code.startsWith('Arrow')||e.code==='Enter')e.preventDefault();
 if(e.repeat)return;
 if(screen!=='music'&&!(['Enter','Space'].includes(e.code)&&togglesSound(document.activeElement)))Sound.init();
 if(a==='pause'&&screen==='pause'){back();return}
 if(a==='map'&&run){if(screen==='map'||screen==='kits')back();else action('map');return}
 if(screen==='heroes'){
  if(/^Digit[1-8]$/.test(e.code)){action('hero/'+(Number(e.code.at(-1))-1));return}
  const diff={ArrowLeft:-1,ArrowRight:1,ArrowDown:4,ArrowUp:-4}[e.code];
  if(diff){action('hero/'+((choice+diff+HEROES.length)%HEROES.length));return}
  if(a==='skill'){action('variant/'+(1-variant));return}
 }
 if(screen==='upgrade'&&['Digit1','Digit2','Digit3'].includes(e.code)){run.choose(+e.code.at(-1)-1);return}
 if(e.code==='Enter'||e.code==='Space'){
  let b=document.activeElement;if(b.tagName==='BUTTON'&&b.getClientRects().length&&!b.disabled&&(!veil.hidden?panel.contains(b):true))b.click();
  else if(screen==='home')start();else if(!veil.hidden)panel.querySelector('.gold')?.click()
 }
});
function loseControl(){
 clearInput();
 if(screen==='warp')run.warp.unfocused=true;
 else pause()
}
function returnControl(){
 if(screen==='warp'&&!document.hidden){
  run.warp.unfocused=false;rafTime=performance.now()
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)loseControl();else returnControl()});
window.addEventListener('blur',loseControl);
window.addEventListener('focus',returnControl);
window.addEventListener('resize',()=>{needsHUD=true;if(screen==='map')atlas()});
document.addEventListener('fullscreenchange',()=>{if(screen==='pause')displayMode('pause')});

function setText(s,v){let el=$(s);if(el.textContent!==String(v))el.textContent=v}
function fieldActions(){
 const r=run.room,object=run.target,b=object?.box,near=run.canReach(object),ground=b?.ground;
 const use=$('#loot'),status=$('#dropinfo'),sell=$('#sell'),gain=$('#gain');
 const prefix=k=>touch?'':Controls.label(k)+'　';
 gain.hidden=!(run.exploring&&run.inPassage===-1&&run.readyUps>0&&!run.route);
 use.hidden=true;sell.hidden=true;status.hidden=true;
 use.disabled=false;
 if(!gain.hidden){
  gain.innerHTML=ico('echo')+prefix('gain')+'强化'+(run.readyUps>1?' ×'+run.readyUps:'');
  Art.icons(gain)
 }
 const boon=$('#boon');
 boon.hidden=gain.hidden||!(run.gainTime>0)||!!(ground&&near);
 if(!boon.hidden)boon.innerHTML='<b>强化就绪</b><small>'+(touch?'点此选择':Controls.label('gain')+' 选择')+'</small>';
 const cutting=run.cutChain>=2,combo=$('#torrent');
 combo.hidden=run.exploring||!cutting&&run.streak<5;
 if(!combo.hidden){
  combo.classList.toggle('sever',cutting);
  combo.innerHTML='<b>'+Math.min(999,cutting?run.cutChain:run.streak)+'</b>'+(cutting?'斩弹':'连击')
 }
 const camp=(r.kind==='camp'||r.kind==='landing')&&!run.route&&run.inPassage===-1&&run.onDoor===-1;
 $('#depart').hidden=!camp;
 $('#depart').classList.toggle('beside',camp);
 const morph=!!FORMS[run.held.id]&&!r.clear;
 use.classList.toggle('morph',morph);
 hud.classList.toggle('at-camp',camp);
 for(let el of [use,sell])el.classList.toggle('hearth',camp&&Controls.vision.roam<=(innerHeight<=330?150:135));
 if(morph){
  use.hidden=false;use.disabled=run.p.morph>0;
  use.textContent=prefix('use')+'切换 · '+armOf(run.held.id,!run.held.alt).mode
 }
 if(!run.exploring)return null;
 if(run.route)return (run.route.goal?.kind==='stairs'?'前往星门　·　':'')+(touch?'拖动摇杆可接管移动':'移动可接管行走');
 if(run.onDoor!==-1){
  const dest=run.rooms[r.links[run.onDoor]];use.hidden=false;
  use.textContent=prefix('use')+(dest.kind==='boss'&&!dest.clear?'挑战'+FOES[bossFor(dest)].name:'前往'+TYPES[dest.kind]+'区');return ''
 }
 if(object&&run.approach){
  const buying=b?.price&&!b.open,preview=buying&&b.forge;
  const detail=near&&(ground||preview);
  use.hidden=false;
  if(!b){
   if(object.kind==='stairs'){
    use.textContent=prefix('use')+(near?(object.finish?'归营结算':'启动星门'):'前往星门');
    return object.finish?'回到营地，结算本次冒险':near?'确认后传送至 '+object.labelCode+' '+object.name:'点亮起的星门，前往 '+object.labelCode+' '+object.name
   }
   use.textContent=prefix('use')+(object.label||{event:'触碰祭坛',shop:'进入商店',trial:'查看试炼'}[object.kind]);
   return ''
  }
  if(detail){
   const w=armOf(ground?.id??b.gun,ground?.alt);
   if(ground&&run.interactWait&&run.chestFx?.kind==='open'){
    use.hidden=true;return ''
   }
   const recycle=!!ground&&!b.swapped;
   status.hidden=false;status.style.setProperty('--rarity',COLORS[w.q]);
   status.dataset.item=w.id;
   status.innerHTML=pic('gun',w.id,'',ground?.alt)+'<div>'+gearText(w)+'</div>';
   const link=ComboLab.recipe(run.hero*2+run.variant,w);
   if(link){const tag=document.createElement('span');tag.className='lab-link';tag.textContent='联动 · '+link.name;tag.title=link.desc;status.querySelector('em').append(tag)}
   decorate(status);
   if(recycle){
    sell.hidden=false;sell.textContent=run.confirmSell>run.time?'确认回收？':prefix('sell')+'回收 +7';
    sell.classList.toggle('confirm',run.confirmSell>run.time)
   }
  }
  let verb=ground?b.swapped?'换回武器':'拾取武器':buying?'开箱 · '+b.price+' 金币':b.gun==null?'开补给箱':'打开宝箱';
  if(!near)verb=ground?'走近拾取':buying?'走近宝箱':'走近开箱';
  use.textContent=prefix('use')+verb;
  use.disabled=ground&&run.interactWait;
  if(ground&&near){
   return (touch?'点副武器':Controls.label('swap'))+' 换枪　·　将换下「'+run.weapon.name+'」'
  }
  if(b.forge)return '传说锻箱三选一　·　靠近可查看武器';
  if(b.shop)return '靠近商人可以买药水与强化';
  if(camp)return touch?'点宝箱取武器 · 点家具互动':Controls.movement()+' 移动　·　开箱后再按 '+Controls.label('use')+' 拾取';
  return near?'':'可以直接点场景中的宝箱'
 }
 if(r.kind==='camp')return touch?'点设施互动　·　沿石桥出发':'点击设施互动　·　'+Controls.label('use')+' 沿石桥出发';
 if(r.kind==='landing')return touch?'安全驿站　·　点「穿过石桥」出发':'安全驿站　·　'+Controls.label('use')+' 沿石桥出发';
 if(Object.keys(r.links).some(d=>run.rooms[r.links[d]]?.kind==='secret'&&!run.visible(d)))return '附近有伙伴的足迹　·　留意墙上的紫色裂痕';
 return touch?'点路牌前进，或点小地图选路':'沿石桥探索　·　'+Controls.label('map')+' 打开地图选路'
}
let conditionsAt='';
function showConditions(){
 const box=$('#conditions'),keys=Object.keys(run.ailments);
 if(!keys.length){if(!box.hidden){box.hidden=true;box.replaceChildren()}conditionsAt='';return}
 const status=run.ailments,loot=$('#loot'),gear=loot.classList.contains('morph')&&!loot.hidden;
 const text=k=>k==='burn'?(touch?'闪避灭火':Controls.label('dash')+' 灭火'):
  k==='poison'?(touch?'点主武器解毒':Controls.label('reload')+' 解毒'):Conditions.types[k].tip;
 const signature=[keys.join(' '),innerWidth,innerHeight,gear&&loot.textContent,root.classList.contains('arranged'),touch,Controls.label('dash'),Controls.label('reload')].join('/');
 if(conditionsAt!==signature){
  conditionsAt=signature;
  box.classList.toggle('dense',keys.length>2&&innerHeight<=530);
  box.innerHTML=keys.map(k=>{
   const s=Conditions.types[k];
   return `<div class="condition" style="--tone:${s.color}"><i class="af-${k}"></i><b>${s.name}</b><small>${text(k)}</small><span></span></div>`
  }).join('');
  box.hidden=false;box.style.removeProperty('left');box.style.removeProperty('top');
  const head=$('#vitals').getBoundingClientRect(),parent=hud.getBoundingClientRect(),b=box.getBoundingClientRect();
  const allowed=Array.from(document.querySelectorAll('#loot.morph:not([hidden]),#move,#aim,#gun,#reserve,#hotkeys .action,#auto,#minimap,#bossbar,#memory-track,#hud .free-bind')).map(el=>el.getBoundingClientRect()).filter(t=>t.width&&t.height);
  const fits=(x,y)=>x+b.width<parent.right-3&&y+b.height<parent.bottom-3&&!allowed.some(o=>o.right>x-3&&o.bottom>y-3&&o.left<x+b.width+3&&o.top<y+b.height+3);
  const x=head.left,y=head.bottom+5;
  const options=[[x,y]];
  if(gear){
   const o=loot.getBoundingClientRect();options.push([x,o.bottom+5],[o.right+5,y])
  }
  for(let j=1;j<5;j++)options.push([x,y+j*22],[x+40*j,y]);
  const [xx,yy]=options.find(([a,b])=>b>=y&&fits(a,b))||[x,y];
  box.style.left=Math.round(xx-parent.left)+'px';box.style.top=Math.round(yy-parent.top)+'px'
 }
 for(let i=0;i<keys.length;i++){
  const key=keys[i],el=box.children[i],until=Math.max(1,Math.ceil(status[key].life*10));
  const value=(until/10).toFixed(1)+'s';
  if(el.lastElementChild.textContent===value)continue;
  el.lastElementChild.textContent=value;
  el.style.setProperty('--left-time',Math.min(1,until/(10*Conditions.types[key].life)))
 }
}
function updateHUD(){
 const p=run.p,w=run.weapon,g=run.held,r=run.room;
 const bossCue=Sovereigns.cue(run,run.boss);
 const o=run.target,b=o?.box;
 const current=[Conditions.key(run),run.readyUps,!!g.alt,!!b?.ground?.alt,p.morph>0,run.cutChain,run.streak>4?run.streak:0,run.canReach(o),b?.gun,b?.open,b?.ground?.id,b?.swapped,run.interactWait,run.confirmSell>run.time,run.slot,run.rangeDmg,run.index,run.inPassage,!!run.route,run.practice,run.variant,run.trialHit,bossCue,p.hp,p.max,p.shield,p.cap,run.gold,Math.floor(run.time),run.wave,g.id,Math.floor(p.mana)<w.mana,Math.ceil(p.skillCD*10),Math.ceil(p.dashCD*10),Math.ceil(p.double*10),run.boss?.hp,run.boss?.rage,run.boss?.moveName,run.boss?.stagger>0,Math.floor(p.mana),Math.ceil(p.focusCD),run.gainTime>0,run.noteTime>0?run.note:'',run.interaction,run.onDoor,r.clear,run.clearDelay>0,run.elapsed<6,run.elapsed<12,run.inPassage>=0?Math.floor(run.time*12):0,run.echoes.length,touch].join('/');
 if(!needsHUD&&lastHud===current){QuiverUI.tick(run);return}lastHud=current;
 if(needsHUD){
  $('#face').className=portraitClass(run.hero);
  $('#minimap').hidden=run.practice||!!run.duel;$('#kits').hidden=!run.practice;
  const skill=$('#hotkeys [data-go=skill]');skill.querySelector('i').replaceWith(document.createElement('i'));skill.querySelector('i').dataset.i=run.activeSkill.icon;Art.icons(skill);
  skill.title=run.activeSkill.name+' · '+run.activeSkill.desc;skill.ariaLabel=run.activeSkill.name+'与回响';
  if(run.exploring)Paint.ahead(run);
  $('#reserve').innerHTML=pic('gun',run.guns[1-run.slot].id,'',run.guns[1-run.slot].alt)+'<small>'+(touch?'换枪':Controls.label('swap'))+'</small>';decorate($('#reserve'));
  $('#gunpic').innerHTML=pic('gun',w.id,'',g.alt);decorate($('#gunpic'));
  Paint.map($('#minimap canvas'),run);
  $('#hotkeys .action[data-go=skill] kbd').textContent=touch?'技能':Controls.label('skill');
  $('#hotkeys .action[data-go=dash] kbd').textContent=touch?'闪避':Controls.label('dash');
  $('#gun').title='主动回魔 · '+Controls.label('reload');
  $('#minimap').title='地图 · '+Controls.label('map');
  $('[data-go=pause]').title='暂停 · '+Controls.label('pause')+' / Esc';
  needsHUD=false
 }
 if($('#gunpic canvas')?.dataset.id!==String(g.id)||$('#gunpic canvas')?.dataset.alt!==String(!!g.alt)){needsHUD=true;updateHUD();return}
 $('#health').previousElementSibling.style.setProperty('--unit',100/Math.max(1,p.hp)+'%');
 $('#armor').previousElementSibling.style.setProperty('--unit',100/Math.max(1,p.shield)+'%');
 setText('#health',p.hp+' / '+p.max);setText('#armor',p.shield+' / '+p.cap);
 $('#health').previousElementSibling.style.width=p.hp/p.max*100+'%';$('#armor').previousElementSibling.style.width=p.shield/p.cap*100+'%';
 setText('#mana',Math.floor(p.mana||0)+' / '+(run.maxMana||100));$('#mana').previousElementSibling.style.width=((p.mana||0)/(run.maxMana||100)*100)+'%';
 setText('#cash',run.gold);setText('#time',dur(run.time));
 if(run.exploring)Paint.map($('#minimap canvas'),run);
 const boss=run.boss&&run.boss.hp>0;
 $('#bossbar').hidden=!boss;$('#roomtitle').hidden=!!boss;
 if(boss){
  const e=run.boss;
  const f=FOES[e.id],mark=Math.round(100*f.at)+'%';
  $('#bossbar').style.setProperty('--turn-point',mark);
  setText('#bossbar small',bossCue);
  $('#bossbar').classList.toggle('furious',!!e.rage);
  $('#bossbar').classList.toggle('staggered',e.stagger>0);
  const title=e.stagger>0?'破绽':e.moveName||(e.rage?f.phase:f.style);
  setText('#bossbar strong',innerWidth<680&&title.length>6?title:f.name+(title?' · '+title:''));
  $('#bossbar b').style.width=Math.max(0,e.hp/e.max*100)+'%'
 }
 else if(run.duel){
  $('#roomtitle').innerHTML=run.squad?run.squad.name+(run.hard?' · 逆潮':'')+'　'+run.wave+'/'+run.waves+'<small>'+run.squad.tips[run.wave-1]+'</small>':'首领演练 · '+(run.hard?'逆潮':'标准')+'<small>'+FOES[r.bossId].name+'</small>'
 }
 else if(run.practice){
  const span=run.rangeTime?Math.max(1,run.lastRange-run.rangeTime):1;
  $('#roomtitle').innerHTML='试武场　'+Math.round(run.rangeDmg/span)+' / 秒<small>累计伤害 '+run.rangeDmg+'</small>'
 }else{
  const route=run.inPassage>=0?run.rooms[r.links[run.inPassage]]:null;
  const desc=route?'石桥 · 前往'+(route.kind==='boss'?FOES[bossFor(route)].name:TYPES[route.kind]):r.clear?(run.clearDelay?'战斗结束':r.kind==='camp'?'下一站 · 1-1':r.kind==='landing'?'安全驿站 · '+run.levelRooms.length+' 间':r.keeper||r.kind==='boss'?(run.portalFor()?.finish?'归营星门已开启':'星门开启 · '+(run.portalFor()?.labelCode||'')):TYPES[r.kind]+' · 安全'):(r.kind==='trial'?(run.trialHit?'试炼':'无伤试炼'):TYPES[r.kind]+'房')+'　'+run.wave+' / '+run.waves+' 波';
  $('#roomtitle').innerHTML=`${r.kind==='camp'?'':chapter(r)+'　'}${regionName(r)}${run.hard?' <i class="tide">逆潮</i>':''}<small>${desc}</small>`
 }
 $('#guntxt').style.color=COLORS[w.q];
 const cost=w.mana?'耗魔 '+w.mana:'零消耗',label=w.mode|| (w.charge?'蓄力':'');
 $('#guntxt').innerHTML=w.name+'<small>'+(label?label+' · ':'')+(p.focusCD>0?'回魔 '+Math.ceil(p.focusCD)+'s':cost+(label?'':' · '+(touch?'回魔':Controls.label('reload'))))+'</small>';
 $('#gun').classList.toggle('out',p.mana<w.mana&&!run.practice);
 $('#vitals').classList.toggle('dry',p.mana<run.maxMana*.2);
 let cd=v=>v>0?(v>1?Math.ceil(v):v.toFixed(1)):'';
 setText('[data-go=dash] em',cd(p.dashCD));setText('[data-go=skill] em',cd(p.skillCD));
 // Hand the opening title directly to the health bar. An opacity fade
 // alone leaves a second, legible title over the boss's first movement.
 const duplicate=boss&&run.note===FOES[run.boss.id].name+' · '+FOES[run.boss.id].style;
 const alert=$('#alerts');
 alert.hidden=!!duplicate;setText('#alerts',duplicate?'':run.note||'');
 alert.style.opacity=run.noteTime>0&&!duplicate&&!(run.gainTime>0&&run.note==='强化就绪')?1:0;
 const key=Controls.label;
 let tip=fieldActions()||'';
 showConditions();
 QuiverUI.tick(run);
 if(!r.clear&&Quiver.specs[w.id]&&run.elapsed<5)tip=Quiver.special(run)?
   (autoFire&&!p.skillCD?'自动留半仓，手动可投完':'攒满再'+(touch?'点技能':'按 '+key('skill'))+' · 三路散投，贴近可集中命中'):'点按投一枚　·　按住连投　·　副手也会补充';
 else if(!r.clear&&w.charge&&run.elapsed<6)tip=autoFire?'自动开火会蓄满释放　·　按住可手动瞄准':'按住蓄力　·　松手出招';
 else if(run.practice)tip=touch?'点「自动」试射　·　技能键释放回响':key('fire')+' 或 '+key('lock')+' 射击　·　'+key('skill')+' 技能　·　'+key('map')+' 更换武器';
 else if(!run.exploring&&!run.clearDelay){
  if(run.echoes.length)tip='';
  else if(!run.duel&&run.index===0&&!run.floor&&run.elapsed<6)tip=touch?'摇杆移动与射击　·　点「自动」连射':Controls.movement()+' 移动　·　'+key('fire')+' 射击　·　'+key('auto')+' 自动开火';
  else if(!run.duel&&run.index===0&&!run.floor&&run.elapsed<12)tip=touch?'按技能重演攻击，和分身打出合击':key('skill')+' 重演金色刻度上的攻击　·　'+key('dash')+' 闪避　·　'+key('swap')+' 换枪';
  else if(p.mana<w.mana)tip=p.focusCD<=0?(touch?'点主武器回魔':key('reload')+' 回魔'):run.ailments.shock?'感电中　·　拾取魔晶或切换零耗武器':'停火恢复魔力　·　近战和左轮无消耗';
  else if(!run.squad&&!w.mag&&run.elapsed<6)tip='近战可截弹　·　激光须闪避';
 }
 setText('#tip',ComboLab.hud(run,tip));TouchLayout.fitHUD()
}
function paintWarp(){
 const w=run.warp,c=$('#warp-scene'),anchor=w.landed?'exit':'origin';
 if(needsHUD||!w[anchor]){
  Paint.render(field,run,run.time,touch);
  w[anchor]=Paint.point(run.p.x,run.p.y-12);
  needsHUD=false
 }
 Rift.draw(c,run,w,w.time/w.duration,reduced)
}
function loop(now){
 Sound.sync();
 if(screen==='music')updateAlbum(now);
 const dt=Math.min(.09,(now-rafTime)/1000);rafTime=now;
 if(run&&screen==='warp'){
  // The encounter clock and input stay frozen until the exit aperture closes.
  if(!root.inert&&!document.hidden&&!run.warp.unfocused)run.advanceWarp(dt);
  if(screen==='warp')paintWarp()
  else updateHUD()
 }else if(run&&screen==='play'){
  // The simulation and all telegraphs pause together on a heavy impact.
  // Cap the pause and preserve buffered inputs across the stopped frames.
  const held=reduced?0:Math.min(dt,run.stop||0);run.stop=Math.max(0,(run.stop||0)-held);
  acc+=dt-held;
  if(acc<1/60&&!needsHUD){requestAnimationFrame(loop);return}
  while(acc>=1/60&&run&&!run.busy){run.tick(1/60,inputs());acc-=1/60;if(run.stop>0&&!reduced){acc=Math.min(acc,.08);break}}
  if(reduced)run.shake=run.flash=0;
  Paint.render(field,run,run.time,touch);ReplayUI.show(run);updateHUD();Aim.show(run,now)
 }else if(run&&needsHUD){Paint.render(field,run,run.time,touch);ReplayUI.show(run);updateHUD();Aim.show(run,now)}
 requestAnimationFrame(loop)
}
// Shared links open only a safe preview. Never abandon a live run on a hash change.
function openPreviewLink(){
 const lab=['#combos','#bow','#hammer','#laser','#blast'].indexOf(location.hash);
 if(screen==='home'&&lab>=0)return Arena.command('comboKit',lab);
 if(screen==='home'&&location.hash==='#music')return openAlbum('home');
 if(screen==='home'&&location.hash==='#compare')return Compare.open();
 if(screen==='home'&&location.hash==='#throw')return Compare.open(122);
 if(screen==='home'&&location.hash==='#scatter')return Arena.command('throwKit');
 if(screen==='home'&&location.hash==='#effects')return EffectDeck.show();
 if(screen==='home'&&location.hash==='#kills'){bookTab=2;volumeFilter='all';bookModes.clear();return book()}
 if(screen!=='home'||!['#duel','#weapons','#new','#hunt','#arms','#spark','#ray'].includes(location.hash))return;
 Arena.command(['#hunt','#arms'].includes(location.hash)?'hunt':'duel');
 if(location.hash==='#arms')Arena.command('fieldArms');
 if(location.hash==='#spark'||location.hash==='#ray')Arena.command('sparkArms',location.hash==='#ray'?120:121);
 if(location.hash==='#new')Arena.command('newArms');
 if(location.hash==='#weapons')Arena.command('duelArms',0)
}
home();openPreviewLink();window.addEventListener('hashchange',openPreviewLink);
requestAnimationFrame(loop);
