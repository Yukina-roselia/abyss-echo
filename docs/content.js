'use strict';
const COLORS=['#dce7f6','#91ef9a','#65d7ff','#d09bff','#ffb14f','#ff556b'],RARITY=['普通','优秀','稀有','史诗','传说','神话'];
// An active is chosen at departure. Both choices share the hero's passive and the 3s recording.
const HEROES=[
 {name:'赏金猎人',role:'连射',color:'#ffb85c',hp:6,shield:3,gun:0,spare:2,passive:'暴击时有 50% 概率恢复 2 点魔力。',skills:[
  ['双枪齐射','twin',9,'回复 24 魔力，3 秒内每次开火免费追射一轮。'],
  ['正午决斗','crit',7.5,'快速拔枪，向可见的敌人连发 6 枚必暴的穿甲弹。']]},
 {name:'流浪剑士',role:'反击',color:'#64f2ed',hp:7,shield:3,gun:1,spare:0,passive:'近战武器截住敌弹时会将它反射回去。',skills:[
  ['踏风连斩','blade',7,'向移动方向突进，连续斩击并反弹身边的敌弹。'],
  ['剑阵回天','wave',9,'四把飞剑环绕自身 4 秒，绞杀敌人并格挡来弹。']]},
 {name:'霜术师',role:'控场',color:'#8dcaff',hp:5,shield:4,gun:4,spare:0,passive:'攻击减速或冻结的敌人，伤害提高 30%。',skills:[
  ['凛冬结界','ice',9,'冰阵持续 4 秒，冻住小怪，减速强敌和敌弹。第 3 次命中时回 1 盾。'],
  ['碎晶风暴','split',7.5,'向四周射出两轮追踪冰晶，同时震碎附近敌弹。']]},
 {name:'机巧师',role:'部署',color:'#ffb14d',hp:6,shield:4,gun:15,spare:2,passive:'主动回魔更快，回魔时向敌人发射两颗导弹。',skills:[
  ['双子炮台','turret',11,'双炮齐射 6 秒。躲在金线后方，每 0.52 秒可挡一发敌弹。'],
  ['磁力屏障','parry',9,'恢复 2 格护盾，3 秒内将接近的敌弹转化为追踪弹。']]},
 {name:'森语游侠',role:'游击',color:'#b0f88d',hp:6,shield:3,gun:16,spare:1,passive:'移动快 10%，闪避后 1 秒内攻击必定暴击。',skills:[
  ['万叶箭雨','pierce',8,'朝敌群降下 5 轮箭雨，持续打击并定身普通敌人。'],
  ['风灵伴行','haste',10,'呼唤两只风灵随行射击，6 秒内攻速提高 40%。']]},
 {name:'暮魂使',role:'收割',color:'#ff96d9',hp:8,shield:2,gun:17,spare:7,passive:'首次击破护盾时吞噬周围弹幕，每个战斗房触发一次。',skills:[
  ['幽冥引力','vamp',9,'牵引近敌并横扫两次。命中至少 3 个目标时恢复 1 点生命。'],
  ['夜幕处刑','death',8,'为所有敌人刻下咒印，2.5 秒后引爆。残血非首领直接斩杀。']]},
 {name:'曜石盾卫',role:'反震',color:'#ffd36b',hp:7,shield:5,gun:30,spare:2,passive:'斩挡 4 发弹幕反震并回 1 盾，间隔 0.85 秒。逆潮需 6 发。',skills:[
  ['辉壁反击','shield',10,'举盾 3 秒，拦截并反射身边弹幕。结束时反震敌群。'],
  ['狮心重踏','blast',8,'冲锋后震地，激起三道金色冲击波。击中三名敌人时回复护盾。']]},
 {name:'星轨术师',role:'引爆',color:'#b6a6ff',hp:5,shield:4,gun:31,spare:1,passive:'同一目标叠满 4 枚星印时引爆，恢复 5 点魔力。',skills:[
  ['织星连界','bolt',8,'连接至多 5 名敌人，多次引爆星链。孤立目标受到额外伤害。'],
  ['彗星潮汐','orbit',10,'唤来 7 枚星体环绕消弹，再逐颗追敌爆开。']]}
].map((h,id)=>({...h,id,mana:[116,104,152,130,120,110,96,158][id],skills:h.skills.map(([name,icon,cd,desc])=>({name,icon,cd,desc}))}));
// Mana per action, including every pellet, repeat or secondary projectile.
const MANA_COST=[0,0,5,1,4,7,0,3,4,6,13,12,4,2,0,1,4,0,4,7,10,5,0,4,3,12,6,0,2,10];
const GUNS=[
 // name, rarity, damage, interval, magazine, reload, kind, shots, projectile speed, lore
 ['老式左轮',0,19,.255,8,1.05,'slug',1,535,'停火半秒再开枪可穿透。第六枪改为必暴跳弹，追击另一名敌人。'],
 ['逐风刃',0,28,.28,0,0,'blade',1,0,'第三刀重斩。斩弹后，下一刀可向前刺出一截风刃。'],
 ['短管猎枪',0,14,.6,5,1.22,'shot',6,414,'近身打中三颗霰弹，击退小怪，冲击还会打到后排。'],
 ['暴雨',1,8,.107,34,1.2,'rapid',1,510,'连射越打越快。持续开火后，每三发在命中处落下一阵弹雨。'],
 ['冰封权杖',2,21,.42,12,1.1,'frost',2,338,'两根冰锥交叉夹击。冻住后换武器追击，碎冰会溅伤周围敌人。'],
 ['雷鸣',2,15,.62,6,1.25,'shock',6,430,'三对电极向外散开，电弧会扫中夹在两极间的敌人，还能连锁。'],
 ['月牙',2,47,.3,0,0,'blade',1,0,'蓄力后松手，边走边回旋斩弹。轻点转一圈，蓄满连转三圈。'],
 ['赤火弩',1,31,.37,11,1.04,'burn',1,520,'命中点燃。相邻两箭拉起火线，烧伤穿过的敌人。'],
 ['碎星',2,36,.35,10,1.12,'split',1,555,'命中散出三颗星芒，折返追击附近敌人。孤立目标会被回击。'],
 ['幽影长枪',1,63,.76,6,1.3,'pierce',1,795,'贯穿，暴击率加 20%。持枪闪避后尽快开火，留在原地的影子会补枪。'],
 ['黑洞发生器',3,25,.98,5,1.45,'void',1,345,'制造奇点，持续吸引并伤害周围的敌人。'],
 ['末日宣告',3,38,.81,4,1.45,'rocket',1,330,'炮弹爆炸后分裂出三枚小型导弹。'],
 ['灵蜂',3,16,.29,18,1.18,'seeker',3,340,'中间一枚直追，两翼先绕开再向内包抄，三路合围目标。'],
 ['虚空之眼',4,27,.137,30,1.3,'laser',1,990,'锁定视野内最近的敌人，发射贯穿光束。'],
 ['曙光',4,81,.53,0,0,'blade',1,0,'迎面劈下，在地上留下一道延迟燃起的火线。'],
 ['铆钉连发器',1,12,.16,20,1.12,'rivet',1,564,'钉入三枚铆钉，下一次命中会引爆它们。'],
 ['风语长弓',1,29,.205,9,.82,'bow',3,810,'轻点扇射三箭。拉弓收束箭路，满弦三箭并排贯穿。'],
 ['归魂镰',1,42,.48,0,0,'blade',1,0,'大镰横扫，再沿正前方钩回。回收时把小怪拉到身前。'],
 ['弹珠街机',2,19,.32,14,1.1,'pinball',2,508,'钢珠反弹 5 次，每次撞墙增伤 18%，可重复命中。'],
 ['爆米花机',2,19,.58,8,1.1,'popcorn',3,296,'射出三粒玉米，遇敌或停下后相继爆开。'],
 ['贯日轨炮',3,90,.83,4,1.28,'rail',1,1090,'穿透敌阵，弹道留下的热痕会再灼烧一次。'],
 ['雷云手杖',3,33,.38,12,1.23,'tempest',1,510,'命中引发连锁闪电，并在附近落下一道惊雷。'],
 ['潮汐重锤',3,165,.39,0,0,'blade',1,0,'蓄力增加落点距离和震地范围。锤击后，原地再涌起一次潮汐。'],
 ['荆棘花冠',3,17,.25,23,1.35,'thorn',1,505,'种下荆棘，命中 3 次后绽放一圈追踪花刺。'],
 ['复写机',3,22,.26,21,1.18,'carbon',1,632,'每次开火都会在原地留下残像，稍后复射一枚追踪弹。'],
 ['天陨星图',4,78,.365,9,1.15,'meteor',1,578,'蓄力时移动瞄点，按顺序标记至多三处落点。松手降下陨星，可隔墙轰击或集中三击。'],
 ['七曜棱镜',4,16,.3,24,1.38,'prism',1,678,'光弹命中后折射成 5 束追踪星光。'],
 ['双生月轮',5,61,.56,0,0,'blade',2,0,'双轮绕身切割、斩弹。移动时贴身跟随，每次出手最多命中三轮。'],
 ['烬龙之喉',4,10,.105,46,1.22,'dragon',3,364,'喷出可贯穿的龙焰，点燃敌人并持续烧灼。'],
 ['时隙裁决',5,87,.69,6,1.21,'rift',1,795,'穿透弹命中时撕开十字裂隙，短暂延迟后再次斩击。']
].map(([name,q,dmg,delay,mag,reload,kind,count,speed,desc],id)=>({id,name,q,dmg,delay,mag,kind,count,speed,desc,mana:MANA_COST[id]}));
const PATHS=['火力','战术','回响'];
function talentPath(key){
 if(['many','long','bomb','reverse','copy','cool','army','volley','charge','relay'].includes(key))return 2;
 if(['vamp','heart','shell','speed','drone','turret','ice','parry','battery','blink','supply'].includes(key))return 1;
 return 0
}
const TALENTS=[
 ['power','强力打击','攻击伤害提高 28%。','blade'],
 ['haste','高速扳机','攻击速度提高 22%。','haste'],
 ['twin','多重射击','追加两枚侧弹，各造成 24%～33% 伤害。天陨星图改为增伤 27%。','twin'],
 ['split','星屑分裂','弹丸第一次命中时分裂出两枚碎片。','split'],
 ['bounce','折射弹道','普通弹丸撞墙后可反弹两次。','bounce'],
 ['pierce','穿甲','普通弹丸可额外穿透 2 名敌人。','pierce'],
 ['crit','精准打击','暴击率提高 22%，暴击造成双倍伤害。','crit'],
 ['reload','法力涌泉','魔力上限提高 38，主动回魔冷却缩短 25%。','reload'],
 ['arc','连锁闪电','攻击有 28% 概率电击附近两名敌人。','bolt'],
 ['volt','感电','闪电可多传递两次，并使目标承伤增加 40%。暴击触发闪电。','volt'],
 ['blast','爆炸弹头','每次弹丸命中时产生小范围爆炸。','blast'],
 ['death','殉爆','敌人死亡时爆炸，造成 36 点范围伤害。','death'],
 ['area','余震','所有爆炸、黑洞和近身斩击范围扩大 50%。','area'],
 ['vamp','汲取','每击败 20 名敌人恢复 1 点生命，逆潮需 26 名。','vamp'],
 ['heart','生命果实','生命上限增加 3，立即恢复 3 点生命。','heart'],
 ['rage','背水一战','生命不超过一半时，攻击伤害提高 70%。','skull'],
 ['shell','重型护甲','护盾上限增加 2，立即回满护盾。','shield'],
 ['speed','疾行','移动速度提高 22%，闪避冷却缩短 30%。','dash'],
 ['many','多重回响','召唤 3 个回响。每个分身保留 60% 威力。','many'],
 ['long','永恒回响','每个分身会再重演一次记录的动作。','long'],
 ['bomb','爆裂回响','回响消失时爆炸，造成 125 点伤害。','bomb'],
 ['reverse','逆向回响','回响每次攻击还会向反方向射击。','reverse'],
 ['copy','共鸣','回响伤害从 65% 提高到 110%。','copy'],
 ['cool','时光回流','主动技能冷却缩短 30%。','cool'],
 ['drone','护卫机','一架无人机跟随你，自动射击附近目标。','drone'],
 ['turret','哨戒炮台','释放技能时在原地部署炮台，持续 7 秒。','turret'],
 ['army','集结','回响、炮台和无人机的伤害提高 38%。','army'],
 ['ice','冰霜','攻击有 25% 概率冻结敌人。首领受到减速。','ice'],
 ['wave','剑气纵横','所有武器额外发出贯穿剑气，每 0.6 秒一次。','wave'],
 ['parry','镜面护盾','闪避时反弹身边的敌弹，并震退敌人。','parry'],
 ['opening','开门红','远程首击与每第六击必暴，近战每第三击必暴。','opening'],
 ['fuse','熔火余烬','每次命中有 30% 概率点燃目标，灼烧持续 2 秒。','fire'],
 ['execute','终结一击','对生命低于 35% 的敌人造成 50% 额外伤害。','execute'],
 ['battery','备用电池','无伤 3 秒后开始回盾，逆潮下需 5 秒。','battery'],
 ['blink','幻步','闪避后留下一个延时爆炸的诱饵，吸引普通敌人。','blink'],
 ['supply','急救包','每个战斗房首次生命降到 2 或更低时，恢复 2 格护盾。','supply'],
 ['volley','共振脉冲','触发回响合击时，向四周迸发一圈穿透弹。','volley'],
 ['charge','时间晶片','每次触发回响合击，技能冷却减少 0.8 秒。','charge'],
 ['relay','余音','主分身退场时回 1 盾，逆潮下须先打出回响合击。','relay']
].map(([key,name,desc,icon],id)=>({id,key,name,desc,icon,branch:talentPath(key)}));
const FOES=[
 // name, health, speed, radius, description
 ['苔团',40,52,14,'靠近后跳扑，横向闪避可以躲开。'],
 ['骨弓手',51,41,14,'保持距离，瞄准片刻后射出直箭。'],
 ['暮蝠',26,85,12,'以曲线接近，能够飞过掩体。'],
 ['孢子法师',70,40,15,'短暂蓄力后发射三枚孢子。'],
 ['熔岩虫',62,71,14,'沿着警示线快速冲锋。'],
 ['掘金者',90,40,15,'朝你的脚下投掷延时炸弹。'],
 ['熔岩精灵',63,53,13,'悬浮移动，朝八个方向喷射火球。'],
 ['玄武岩卫士',148,39,19,'缓慢接近后重锤砸地，引发范围冲击。'],
 ['荆棘领主',390,48,23,'精英 · 蓄力后冲锋，向周围射出荆棘。'],
 ['暗影巫师',360,40,22,'精英 · 交替使用扇形弹幕和落雷。'],
 ['熔火骑士',540,53,24,'精英 · 冲锋后释放扩散火环。'],
 ['腐化树王',3200,44,41,'花冠展开时，从朝向场地中央的缺口撤出。荆棘环内圈安全，半血先击破两名孢子法师。'],
 ['熔炉巨兽',5650,48,44,'两侧熔轨先落下，接着轰击中线。先走中间，再退到两侧。半血击破两只熔岩精灵。'],
 ['蚀星祭司',10800,57,41,'五角星光束消退后，中心会爆炸。穿过星环缺口，半血先击破两盏星灯。'],
 ['星灯',124,36,15,'悬浮的星灯瞄准后发出两轮交错的扇形星弹。'],
 ['折光螳螂',116,96,15,'瞄准时亮起晶刃，连续两次冲向锁定的位置。'],
 ['夜巡者',154,43,16,'锁定一条直线，短暂预警后射出贯穿光束。'],
 ['虚空水母',96,68,14,'悬浮绕行，在身后留下一颗延时爆炸的星雷。'],
 ['棱镜守卫',970,54,24,'精英 · 交替释放贯穿光束和十字切割。'],
 ['逐星魔像',1100,65,25,'精英 · 交替冲锋和震地，向四周迸射星环。'],
 ['铃兰织母',3080,49,40,'用三角丝网分割场地，花苞落地后爆开。先穿过丝线间的空隙，再绕到它身侧。'],
 ['风镰枭王',2940,72,38,'俯冲结束后向身后回斩，狂暴时正前方也危险。横移到它侧面。'],
 ['百炮要塞',5780,30,46,'棋盘轰炸先避开中心和四角，再走进刚炸过的格子。举盾时绕背。'],
 ['赤链狱卒',5520,64,43,'钩链投出还会收回，避开来回两次攻击。横扫时绕到它背后，断链后抢攻。'],
 ['双生镜魇',9900,54,39,'虚像和本体会从两面夹击。沿镜轨之间的空隙闪避，瞄准有实体的面具。'],
 ['时隙司辰',10300,45,40,'停在空中的时针会再次发射。沿一个方向走出回溯足迹，远离换位落点。']
].map(([name,hp,speed,r,desc],id)=>({id,name,hp,speed,r,desc}));

// Enemy exercises use the same attack planners and sprites as a dungeon.
// Each first wave highlights a counter. A second wave tests it in company.
const REWORKED=[0,1,2,3,4,5,7,8,9,12,33,35,40,47,48,53,61,69];
const SQUADS=[
 ['苔团伏击',0,0,'近战截击','迎着跳扑挥刀，把苔团打回怪群。',[1,2],[[0,0,1],[26,1,2,0]],['迎着跳扑挥刀反击','侧闪诱獾撞墙，再追击']],
 ['菌林护卫',1,3,'藤蔓掩护','先打孢子法师，或用火弩烧断护藤。',[7,4],[[3,0,2],[26,27,3,0]],['火弩点燃护藤任一端','先打法师，再清鼓荚花']],
 ['棘冠围猎',0,8,'荆棘包围','背靠墙等冲锋，亮线后横移。末波走根须中间。',[33,8],[[8,0,1],[9,2,27],[28,3,26]],['背靠墙等冲锋，亮线后横移','沿两扇魔弹的夹角撤离','走根须中间，避开花冠']],
 ['雷火矿道',2,5,'炸药反击','等蓝芯炸药落地，挥刀把它打回去。',[48,3],[[4,5,6],[7,5,4,6]],['挥刀把蓝芯炸药打回去','绕背破盾，留意脚下炸药']],
 ['铸城铁壁',3,7,'盾墙推进','趁金弧亮起近战破甲，或绕到背后。',[22,47],[[7,29,30],[7,4,5,29]],['金弧亮起，近战破盾','贴墙引虫冲锋，再横移']],
 ['熔炉重装',3,31,'重锤合围','先绕背破盾，第二波引钻头撞墙再反击。',[5,35],[[10,5,6],[31,7,30,4]],['绕背两击，破开重盾','引钻头撞墙，避开落石']],
 ['引光入阵',4,16,'光束误伤','引夜巡者瞄准同伴，亮线后横移。',[9,61],[[15,16,14],[32,15,16,14]],['引激光穿过追兵，再横移','远离金圈，别追狐狸残影']],
 ['镜海伏雷',5,17,'追击设伏','踩亮紫雷再闪开，把追兵留在圈内。',[40,53],[[17,15,32],[15,17,16,33]],['踩亮紫雷，诱追兵入圈','横移躲光束和两次冲锋']],
 ['群星审判',5,34,'破阵追击','横移躲激光，末波集火打断蓝环吟唱。',[69,12],[[18,14,32],[19,17,16],[34,33,15]],['横移躲激光，刀挡不住','引魔像撞墙，打断星环','集火打断蓝环吟唱']]
].map(([name,biome,lead,style,hint,pair,waves,tips],i)=>({
 name,biome,lead,style,hint,pair,waves,tips,id:i,floor:Math.floor(i/3),
 aura:['#9be692','#8ffacf','#f3a6fb','#ffad67','#ffd477','#ff876b','#9defff','#d5aeff','#ffe59a'][i]
}));
// Choose a two-enemy formation for a wave, retaining the other random
// slots. The core changes with terrain even when a floor's finale repeats.
const PARTNERS=[
 [[0,1],[26,1],[2,0]],
 [[3,0],[27,2],[3,26]],
 [[4,5],[6,4],[7,5]],
 [[29,5],[7,30],[29,6]],
 [[15,16],[14,15],[32,16]],
 [[17,32],[15,33],[16,17]]
];

const COMPANIONS=[
 {id:0,name:'苔灯狸',color:'#a7f986',desc:'护盾受损时补回 1 格，冷却 7 秒。'},
 {id:1,name:'炉心幼龙',color:'#ffb36d',desc:'每 2.4 秒向敌人吐出一枚爆裂火球。'},
 {id:2,name:'星鳍鲸',color:'#b5bcff',desc:'吞掉靠近你的敌弹，冷却 5 秒。'}
];
const TYPES={fight:'战斗',elite:'精英',boss:'首领',shop:'商店',chest:'宝箱',event:'祭坛',secret:'密室',camp:'营地',landing:'驿站',forge:'锻炉',trial:'试炼',range:'试武场'};
const THEMES=['苔藓遗迹','熔岩矿洞','星海圣殿'];
const DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
// The centre stays stable for old pickups, camp fixtures and saved games.
const CX=480,CY=288,ROOM_W=37*32,ROOM_H=19*32;
const L=CX-ROOM_W/2,R=CX+ROOM_W/2,T=CY-ROOM_H/2,B=CY+ROOM_H/2;
const DOORS=[[R,CY],[CX,B],[L,CY],[CX,T]];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),TAU=Math.PI*2;
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a,rng=Math.random){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
// Layout coordinates are anchored at the room centre. Uppercase are solid pillars.
const LAYOUTS=[
 'A-6,-3 A6,3 c6,-3 c-6,3','A-5,-3 A-5,3 A5,-3 A5,3 c8,0 c-8,0',
 'A0,-3 A0,3 c-7,-2 c-6,-2 c7,2 c6,2','A-8,-3 A-4,2 A4,-2 A8,3 c2,3 c-2,-3',
 'A-6,0 A6,0 c-3,3 c3,3 c-3,-3 c3,-3','A-8,3 A8,-3 A-3,-2 A3,2 c8,3 c-8,-3',
 'A-7,-2 A7,-2 A0,3 c-7,2 c7,2 c-3,-3 c3,-3','A-4,-3 A4,3 c-8,-1 c-8,0 c8,0 c8,1 c5,-3 c-5,3',
 'A-3,0 A3,0 A-9,-3 A9,3 c-8,2 c8,-2','A-6,-4 A6,-4 A0,-2 A-6,3 A6,3 c-2,3 c2,3',
 'A-9,0 A9,0 A-3,3 A3,-3 c-4,-2 c4,2','A-5,-2 A5,2 A-9,3 A9,-3 c0,-3 c0,3',
 'A-7,0 A-5,-3 A-5,3 A7,0 c5,-3 c5,3','A0,-3 A-6,1 A6,1 c-9,-3 c9,-3 c-3,4 c3,4',
 'A-3,-3 A3,-3 A-3,3 A3,3 c-6,0 c6,0 c-10,3 c10,-3','A-4,0 A4,0 c-4,2 c4,-2 c9,3 c-9,-3',
 'A-8,-3 A-8,3 A8,-3 A8,3 c0,3 c0,-3 c-5,0 c5,0','A-7,2 A7,-2 A0,-3 c-9,-3 c9,3 c2,3 c-2,3',
 'A0,-3 A0,3 A7,0 A-7,0 c-4,-2 c4,2','A-5,0 A5,0 A-9,-3 A9,3 c-2,4 c2,-4 c7,-3 c-7,3',
 'A-7,-3 A7,-3 A-5,3 A5,3 c0,-2 c0,2','A-6,-2 A-6,2 A6,0 c-2,0 c3,-3 c3,3',
 'A-10,3 A-6,-3 A6,-3 A10,3 c0,-2 c0,2 c-1,2 c1,2','A-4,-2 A4,2 c-4,3 c4,-3 c-10,-2 c10,2',
 'A-8,-3 A8,3 A-3,2 A3,-2 c-6,0 c6,0','A-3,-3 A3,-3 A0,3 c-9,3 c9,3 c0,-2',
 'A-7,3 A7,3 A-7,-3 A7,-3 c-4,0 c4,0 c-9,0 c9,0','A-5,0 A5,0 c0,3 c0,-3 c-9,4 c9,-4',
 'A-8,0 A8,0 A-2,-3 A2,3 c6,-3 c-6,3','A-7,3 A7,-3 A0,-2 c-8,-4 c8,4 c-5,0 c5,0'
];

const BRIDGE=21*32,STRIDE=[ROOM_W+BRIDGE,ROOM_H+BRIDGE],LANE=56;
const LANDMARKS=[['苔井','风庭','藤廊','雨潭'],['熔槽','铁轨','锻造台','炉心'],['月池','镜厅','星盘','星轨']];
const motif=r=>r.kind==='boss'?3:((r.seed>>>9)+r.id)%4;
const BOSS_POOLS=[[11,20,21],[12,22,23],[13,24,25]];
const BOSS_IDS=BOSS_POOLS.flat(),ELITE_IDS=[8,9,10,18,19];
// One roster drives the run, bridge signs, boss drills and the bestiary.
const LORDS={
 11:['荆棘围猎','荆棘护甲',[3,3],'#aee66c','躲进荆棘内圈，等树王失衡。'],
 20:['蛛网封路','铃丝结界',[0,3],'#f59acc','沿蛛网空隙走，别贴着花苞。'],
 21:['飞掠回斩','风羽屏障',[2,1],'#7decd4','横移躲俯冲，再避开回斩。'],
 12:['冲撞震地','炉心封锁',[6,6],'#ffae52','横移让开直线，冲撞结束后反击。'],
 22:['阵地炮击','铜墙铁壁',[5,6],'#ffd46d','躲开中心与四角，再进入刚炸过的格子。'],
 23:['锁链追击','赤锁囚牢',[7,4],'#ff7959','躲开钩链的回程，绕背避斩。'],
 13:['光束星环','星门封锁',[14,14],'#c7a2ff','从星环缺口穿过，激光不能斩断。'],
 24:['镜像夹击','分镜迷阵',[15,14],'#7edfff','找出两道镜轨间的空隙，打本体。'],
 25:['延迟爆发','停摆时刻',[16,17],'#ffdb83','时针会再启动，别走回旧脚印。']
};
for(const [key,[style,ward,guards,aura,hint]] of Object.entries(LORDS)){
 const f=FOES[key],floor=BOSS_POOLS.findIndex(ids=>ids.includes(f.id));
 Object.assign(f,{floor,style,ward,guards,aura,hint})
}
function bossFor(room){
 const ids=BOSS_POOLS[room.floor];
 if(ids.includes(room.bossId))return room.bossId;
 // A boss already discovered on a pre-2.4 save keeps its identity.
 return room.visited||room.clear?ids[0]:ids[(room.seed>>>0)%ids.length]
}
function rotateBosses(rooms,history){
 for(const room of rooms)if(room.kind==='boss'&&!room.visited){
  const pool=BOSS_POOLS[room.floor],recent=history?.[room.floor];
  const ids=Array.isArray(recent)?pool.filter(id=>!recent.slice(-2).includes(id)):pool;
  if(!ids.includes(room.bossId))room.bossId=ids[(room.seed>>>0)%ids.length]
 }
 return rooms
}
const isBattle=r=>['fight','elite','boss'].includes(r.kind)||r.kind==='trial'&&r.started;
const worldPoint=(r,p)=>({x:r.x*STRIDE[0]+p.x,y:r.y*STRIDE[1]+p.y});
function joinRooms(a,b){
 const d=DIRS.findIndex(([dx,dy])=>a.x+dx===b.x&&a.y+dy===b.y);
 if(d<0||a.links[d]!=null||b.links[(d+2)%4]!=null)throw Error('Invalid passage');
 a.links[d]=b.id;b.links[(d+2)%4]=a.id
}
function dungeon(first=null,base=0,rng=Math.random,planner=planFloor){
 const rooms=[];
 let dx=0,dy=0,prior=null;
 for(let f=base;f<THEMES.length;f++){
  const list=f===base&&first?first:planner(f,rng),offset=rooms.length;
  for(let r of list){
   r.floor=f;r.id+=offset;r.x+=dx;r.y+=dy;
   for(const k in r.links)r.links[k]+=offset;
   rooms.push(r)
  }
  if(prior)joinRooms(prior,list[0]);
  prior=list.find(r=>r.kind==='boss');dx=prior.x+1;dy=prior.y
 }
 return rooms
}
function migrateMap(saved){
 // Version 1 rooms could be mirrored east/west. Keep all visits, purchases and loot.
 const first=saved.rooms,mirror=first[1].x<first[0].x;
 if(mirror){
  const flip=d=>[2,1,0,3][+d]??-1;
  for(const r of first){
   r.x=-r.x;r.links=Object.fromEntries(Object.entries(r.links).map(([key,val])=>[flip(key),val]))
  }
  saved.entry=flip(saved.entry)
 }
 saved.rooms=dungeon(first,saved.floor,seeded(first[0].seed^0xe907),legacyFloor)
}
function roomBlocks(r){return typeof RoomGrid==='undefined'?baseRoomBlocks(r):RoomGrid.build(r)}
function baseRoomBlocks(r){
 if(!['fight','elite','trial'].includes(r.kind))return [];
 const rng=seeded(r.seed),mx=rng()<.5?-1:1,my=rng()<.5?-1:1,result=[];
 for(let obj of r.layout.split(' ')){
  let [i,j]=obj.substring(1).split(',').map(Number),box=obj[0]==='c';
  // The room expands around the old centre. Preserve existing opened chests
  // and the cover around them on pre-expansion saves.
  const old=r.clear&&r.chests&&!r.wide;
  let b={x:CX+i*(old?32:44)*mx,y:CY+j*(old?32:47)*my,w:box?14:24,h:box?14:20,box,hp:box?28:Infinity};
  // Keep the four thresholds and spawn pad open, no matter which door is used.
  if((!box||!r.clear)&&!DOORS.some(([x,y])=>Math.hypot(x-b.x,y-b.y)<87)&&(!r.depth?dist(b,{x:292,y:CY})>51:true))result.push(b)
 }
 // Outer lanes furnish more varied flanks, never crossing an entrance or exit.
 if((r.wide||!r.clear||!r.chests)&&r.depth>0){
  const wings=[[[12,-5],[-12,5]],[[11,4],[-11,4],[0,-5]],[[11,0],[-11,0],[5,-5],[-5,5]],[[10,4],[10,-4],[-10,4],[-10,-4]]];
  for(const [i,j] of wings[motif(r)]){
   const x=CX+i*39*mx,y=CY+j*44*my;
   if((r.keeper||r.depth%3===0)&&Math.abs(y-CY)<88&&Math.min(Math.abs(x-(R-108)),Math.abs(x-L-108))<90)continue;
   if(result.every(o=>Math.hypot(x-o.x,y-o.y)>101)&&DOORS.every(([u,v])=>Math.hypot(x-u,y-v)>105))result.push({x,y,w:24,h:20,box:false,hp:Infinity,obelisk:true})
  }
 }
 return result
}
// Terrain ids are stable across a checkpoint. Map sections, rather than
// world-space gaps, partition each region into three short encounters.
const BIOMES=['苔藓遗迹','荧菌湿地','熔岩矿洞','锈铁铸城','星海圣殿','镜月虚空'];
const TRAPS=['地刺与飞镖','孢子毒雾','熔岩沟槽','重锤与飞镖','霜晶冰锥','镜隙光线'];
const TRAP_HELP=['踏板亮红就离开。飞镖沿箭头射出，近战能击落。','避开冒绿雾的方砖，毒雾会减速。','熔岩沿亮起的方格喷发，转角外也能站。','离开锤印，向两侧躲开飞镖，或用近战击落。','雪花锁定后从斜角走出十字冰阵。','横穿闪光的格线，近战无法挡住激光。'];
const sector=r=>(r.floor||0)*3+(r.stage||0);
const chapter=r=>(1+(r.floor||0))+'-'+(1+(r.stage||0));
const terrain=r=>r.biome??(r.floor||0)*2;
const regionName=r=>r.kind==='camp'?'余火营地':BIOMES[terrain(r)];
const isThreshold=(a,b)=>!!a&&!!b&&sector(a)!==sector(b);
// Draw the combat path before the side rooms. A choice is valid only if
// it leaves enough distinct sockets beside the fights for every branch.
// Three rows keep the atlas legible at phone height. Straight east is
// always legal, including for a constant RNG, so there is no retry loop.
function sectionPath(battles,branches,rng){
 const path=[[0,0],[1,0]],used=(x,y)=>path.some(([u,v])=>u===x&&v===y);
 function grow(){
  const [x,y]=path.at(-1);
  if(path.length===battles+1){
   const sites=[];
   for(let i=1;i<battles;i++)for(const [dx,dy] of DIRS){
    const u=path[i][0]+dx,v=path[i][1]+dy;
    if(u>=0&&u<=x&&Math.abs(v)<=1&&!used(u,v))sites.push([u,v,i])
   }
   if(new Set(sites.map(([u,v])=>u+':'+v)).size>=branches)return shuffle(sites,rng);
   return null
  }
  for(const d of shuffle([0,1,3],rng)){
   const u=x+DIRS[d][0],v=y+DIRS[d][1];
   if(Math.abs(v)>1||used(u,v))continue;
   path.push([u,v]);
   const sites=grow();
   if(sites)return sites;
   path.pop()
  }
 }
 const sites=grow();
 return {path,sites}
}
function planFloor(floor,rng=Math.random){
 // Count the guardian as the last battle. At least six non-boss victories
 // per floor preserve the 1/3/6 perk rolls without adding extra upgrades.
 const battles=shuffle(!floor?[2,2,3]:floor===1?[3,3,rng()<.5?2:3]:[3,4,rng()<.5?3:4],rng);
 const counts=battles.map(n=>Math.max(1,3+floor-n));
 const total=(!floor?4:floor===1?6:7)+Math.floor(rng()*(floor===2?3:2));
 for(let left=total-counts.reduce((a,b)=>a+b,0);left>0;left--){
  const i=shuffle([0,1,2],rng).find(i=>counts[i]<Math.min(3,2*(battles[i]-1),[4,6,7][floor]-battles[i]));
  counts[i]++
 }
 // One companion, trial and forge per floor. Extra slots favor equipment
 // over more altars. A second shop, when available, is in another section.
 const extras=total<=6?['shop',...shuffle(['chest','event'],rng)].slice(0,total-3):
  [...Array(total-6).fill('chest'),'shop','shop','event'];
 const branches=[['secret'],['trial'],['forge']];
 for(const kind of extras){
  const space=i=>counts[i]-branches[i].length;
  const index=shuffle([0,1,2],rng).filter(i=>space(i)&&!branches[i].includes(kind))
   .sort((a,b)=>space(b)-space(a))[0];
  branches[index].push(kind)
 }
 const rooms=[],order=shuffle(LAYOUTS.slice(1),rng);
 let x=floor?0:-1,y=0,prior;
 for(let stage=0;stage<3;stage++){
  const n=battles[stage],depth=3*stage,camp=!floor&&!stage;
  const biome=floor*2+(stage===2?Math.floor(rng()*2):stage);
  const {path,sites}=sectionPath(n,counts[stage],rng);
  function add(kind,level,[dx,dy],parent){
   const id=rooms.length,r={id,floor,stage,biome,x:x+dx,y:y+dy,kind,depth:level,links:{},wide:true,geometry:1,
    seed:Math.floor(rng()*4294967296),clear:kind==='landing'||kind==='camp',visited:false};
   if(kind==='fight'||kind==='elite'||kind==='trial')r.layout=camp&&!id?LAYOUTS[0]:order.pop();
   if(kind==='boss')r.bossId=bossFor(r);
   rooms.push(r);if(parent)joinRooms(parent,r);return r
  }
  const route=[camp?null:add('landing',depth-1,path[0],prior)];
  for(let j=1;j<n;j++){
   // An extra fight sits between the opening and the usual second wave
   // room. The guardian and teaching rooms retain their old depth bands.
   const step=j===1?0:j===n-1?1:.5;
   route.push(add('fight',depth+step,path[j],route[j-1]))
  }
  const exit=add(stage===2?'boss':'elite',depth+2,path[n],route[n-1]);
  exit.keeper=true;
  if(camp)add('camp',0,path[0],route[1]); // Preserve room 0 as the tutorial.
  const forks=[];
  for(const kind of shuffle(branches[stage],rng)){
   const site=sites.find(([u,v])=>!forks.some(r=>r.x===x+u&&r.y===y+v));
   const [u,v,host]=site;
   const aside=forks.find(r=>r.kind!=='secret'&&Math.abs(r.x-x-u)+Math.abs(r.y-y-v)===1);
   // A short detour may lead to a second reward. Never link two main
   // fights through a side room, and never hide a route behind a secret.
   const from=aside&&kind!=='secret'&&rng()<.48?aside:route[host];
   forks.push(add(kind,depth+(kind==='trial'?2:1),site,from))
  }
  prior=exit;x=exit.x+1;y=exit.y
 }
 return rooms
}
// Fixed slots in v2.5/2.6 are also the translation table for older saves.
// Keep the roll order stable so an unaccepted migration has a stable preview.
function legacyFloor(floor,rng){
 const rooms=[],order=shuffle(LAYOUTS.slice(1),rng);
 let x=0,y=0;
 for(let stage=0;stage<3;stage++){
  const side=rng()<.5?-1:1,bend=rng()<.52,biome=floor*2+(stage===2?Math.floor(rng()*2):stage);
  const add=(id,dx,dy,kind,depth,...neighbours)=>{
   const r={id,floor,stage,biome,x:x+dx,y:y+dy*side,kind,depth,links:{},wide:true,
    seed:Math.floor(rng()*4294967296),layout:depth===0&&!floor?LAYOUTS[0]:order.pop()||LAYOUTS[1],clear:false,visited:false};
   if(kind==='boss')r.bossId=bossFor(r);
   rooms[id]=r;for(let n of neighbours)joinRooms(n,r);return r
  };
  const i=stage*3,first=add(i,0,0,'fight',i);
  if(stage)joinRooms(rooms[i-1],first);
  const mid=add(i+1,1,0,'fight',i+1,first);
  const last=add(i+2,bend?1:2,bend?1:0,stage===2?'boss':'elite',i+2,mid);
  last.keeper=true;
  const flank=add(9+stage,0,-1,['chest','event','shop'][stage],i+1,first);
  const extra=add([13,12,14][stage],1,-1,['secret','shop','forge'][stage],i+1,mid);
  if(stage!==0&&rng()<.75)joinRooms(flank,extra);
  if(stage===1)add(15,0,1,'trial',i+2,first);
  if(!stage&&!floor)add(16,-1,0,'camp',0,first);
  x=last.x+1;y=last.y
 }
 return rooms
}
function checkpointCopy(saved){
 const copy=JSON.parse(JSON.stringify(saved));
 if(copy.rooms.some(r=>r.kind==='landing'))return copy;
 if(copy.rooms[0].floor==null)migrateMap(copy);
 if(copy.rooms.some(r=>r.stage==null))updateChapters(copy);
 addLandings(copy.rooms);
 return copy
}
// Old campaigns numbered each floor locally before concatenation. Version 1
// can start on a later floor and omit the forge, trial and camp slots.
function updateChapters(saved){
 const old=saved.rooms,rng=seeded(old[0].seed^0x2509);
 const known=old.filter(r=>r.kind==='secret'&&Object.values(r.links).some(i=>old[i]?.revealed));
 let prior;
 for(let floor=old[0].floor;floor<THEMES.length;floor++){
  const list=old.filter(r=>r.floor===floor);
  if(!list.length)continue;
  const plan=legacyFloor(floor,rng),x=prior?prior.x+1:0,y=prior?prior.y:0;
  for(const r of list){
   const q=plan[r.id-list[0].id],links={};
   for(const [d,i] of Object.entries(q.links))if(list[i])links[d]=list[i].id;
   Object.assign(r,{x:q.x+x,y:q.y+y,links,stage:q.stage,biome:q.biome,depth:q.depth});
   if(q.keeper)r.keeper=true;
   if(r.id!==saved.index&&!r.visited&&!r.clear&&['fight','elite'].includes(r.kind))r.kind=q.kind
  }
  if(prior)joinRooms(prior,list[0]);
  prior=list.find(r=>r.kind==='boss')
 }
 for(const r of old)if(r.revealed)delete r.revealed;
 for(const r of known)for(const i of Object.values(r.links))old[i].revealed=true;
 if(!old[saved.index].links.hasOwnProperty(saved.entry))saved.entry=-1
}
// Append pads instead of renumbering old rooms. Opening a checkpoint never
// moves its player to a new room or rerolls its loot, layout or boss.
function addLandings(rooms){
 for(const r of rooms)r.x+=sector(r);
 for(const exit of rooms.filter(r=>r.keeper)){
  const next=rooms[exit.links[0]];
  if(!isThreshold(exit,next))continue;
  delete exit.links[0];delete next.links[2];
  const pad={id:rooms.length,x:exit.x+1,y:exit.y,links:{},kind:'landing',clear:true,
   floor:next.floor,stage:next.stage,biome:terrain(next),depth:next.stage*3-1,
   seed:(next.seed^0x27ae3)>>>0,wide:true,visited:!!(next.clear||next.visited)};
  rooms.push(pad);joinRooms(exit,pad);joinRooms(pad,next)
 }
}
