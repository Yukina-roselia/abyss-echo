'use strict';
// Stable ids follow the original collection. The last two columns are the
// range preview's target distance and a compact description of a full cycle.
(()=>{
 const blades=[
  ['锅盖盾',0,37,.36,0,1,101,'#ffcb7e','锅盖向前盾撞，挡下正面弹丸并把小怪撞开。',78],
  ['折尺',0,32,.30,0,1,168,'#ffe481','四节尺折叠蓄势，再逐节弹开，尺尖命中更痛。',138,'32~45'],
  ['铁雨钉耙',1,39,.48,0,4,154,'#a8e96c','四齿平推，收耙时再刮一击，把敌人拉近。',120,'39+23'],
  ['追风陀螺',1,29,.62,0,1,181,'#62f4cd','陀螺旋出、驻留、回转，去回途中都能截弹。',137,'29×3'],
  ['雷芯钢钻',2,28,.36,.70,1,183,'#55d9ff','长按延长钻头，最多钻击五次，满蓄追加连锁放电。',81,'28×5+52'],
  ['海妖船锚',2,85,.62,0,1,212,'#69cbff','掷锚砸地后收链，把沿途小怪拖回身旁。',167,'85+30'],
  ['霜牙雪铲',2,45,.52,0,1,150,'#a0faff','推雪聚怪，铲起的冰浪会冻结前方敌群。',115,'45+40'],
  ['锁魂双拐',3,52,.48,0,2,132,'#d687ff','双拐先后向内夹击，连招第三击追加交叉追打。',94,'52×2'],
  ['青铜巨钟',3,76,.43,.71,1,202,'#ffd679','巨钟罩身截弹，蓄力增加共鸣圈数，最多三圈。',82,'76×3'],
  ['日晷断头台',4,144,.58,0,1,191,'#ffc551','日影锁定落点，延迟铡下，处决生命不足 32% 的小怪。',117],
  ['流火旱冰鞋',4,85,.55,0,2,167,'#ff804a','向前滑踢，在身后留下能灼烧敌人的火痕。',92,'85+51'],
  ['千机莲台',5,55,.45,.89,6,220,'#ff648e','莲瓣逐片绽开，合拢时刺向花心，满蓄莲芯爆发。',114,'55×6+99']
 ];
 for(const [i,[name,q,dmg,delay,charge,count,reach,color,desc,gap,power]] of blades.entries()){
  const id=70+i;
  GUNS[id]={name,id,q,dmg,delay,mana:0,mag:false,kind:'blade',count,speed:630,color,desc,gap,power};
  if(charge)GUNS[id].charge=charge;
  BLADES[id]={reach,half:1.24,hold:.18,color,voice:'strike'+id}
 }
 const ranged=[
  ['铁豆吹管',0,9,.35,0,715,'#d8fce0','一口气连续吹出三颗铁豆，末颗速度加倍。',3,0,'9×3'],
  ['抛石勺',0,28,.51,1,474,'#ffcf97','投出卵石，弹起后再砸一下。弹跳时越过一段矮墙。'],
  ['素木猎弓',0,66,.23,1,804,'#ffe581','轻点快射，满弦贯穿。远处的敌人会受到额外伤害。',1,.64],
  ['引火油灯',0,21,.47,2,538,'#ff9762','击碎油灯铺出火油。下一盏命中旧油迹时会点燃整片。'],
  ['桌球杆',1,35,.37,2,686,'#c4fff6','白球击中后撞出两颗彩球，彩球撞墙会加速。'],
  ['蜗牛信使',1,42,.72,4,290,'#a7f36e','黏液减速沿途小怪。蜗牛追到收件人后会引爆包裹。'],
  ['蜜糖喷枪',1,13,.18,1,567,'#ffd245','糖浆层层黏住目标。第三次命中会召唤蜂群。'],
  ['敲门砖',1,62,.59,2,610,'#f7a57e','砖块击退小怪。撞墙或砸碎木箱时会崩出一圈碎砖。'],
  ['金鱼袋',1,21,.48,3,510,'#ff997c','一对金鱼左右摆尾，追逐同一个目标。相遇时迸出水花。',2,0,'21×2'],
  ['磁极手枪',1,21,.26,2,839,'#82d8ff','红蓝磁钉交替发射。异极相吸，在两处落点间放电。'],
  ['钢索绞弩',1,83,.34,5,893,'#c6e6fd','重弩钉入目标，收绳割伤沿途敌人。满蓄定身，小怪仍能攻击。',1,.72],
  ['遥控火箭',1,45,.71,5,395,'#ff7955','火箭跟随你的瞄准方向转弯，接近敌人后爆炸。'],
  ['折光相机',2,55,.65,5,1120,'#c9ffff','拍下前方扇区的敌人。快门再次闪光，追打入镜目标。'],
  ['仙人掌罐',2,52,.71,6,518,'#99f682','种下一株仙人掌。再射中它，立即迸射两圈尖刺。'],
  ['发条螃蟹',2,43,.83,6,475,'#ffa169','小蟹落地追敌，左右交替夹击。最多两只同时行动。'],
  ['云端铅笔',2,36,.41,3,749,'#a3dfff','两次落笔画出带电线段，第三笔封成三角并引雷。'],
  ['鹰隼回标',2,33,.67,3,663,'#ffda84','飞标贯穿后折返。接住它能缩短下次投掷的间隔。',1,0,'33×2'],
  ['电网渔枪',2,51,.52,5,739,'#64ffee','三枚网坠张开电网。连线减速并电击被网住的敌人。'],
  ['熔心大弩',2,112,.33,7,907,'#ff7844','蓄力加热重矢。满蓄击中时从目标两侧喷出熔流。',1,.69],
  ['雷灵避雷针',3,48,.46,5,820,'#70e9ff','落点引雷。每第三根针会把雷电传遍场上的所有针。'],
  ['霓虹调色盘',3,28,.22,2,764,'#ff8de7','三色轮换，在敌人身上集齐三色会炸开彩虹。'],
  ['春雨风车',3,54,.69,6,402,'#7ef7b3','沿路洒下种子，风车开花时沿原路长出一排荆棘。'],
  ['蚀刻光弓',3,109,.29,7,975,'#ffe98b','光箭沿途刻下光痕。满弦时光痕延迟贯穿第二次。',1,.67],
  ['齿轮魔盒',3,47,.56,5,675,'#ffcd85','齿轮在落点左右展开，两轮反向滚动，最后合拢。'],
  ['阎罗请柬',3,74,.59,5,688,'#ff657d','印记延迟结算。提前击杀目标，请柬就会飞向下一位。'],
  ['霜晶棱塔',3,71,.81,8,570,'#9cf4ff','竖起冰塔。冰塔朝四方放出旋转霜线，减速后冻结。'],
  ['空投信标',3,44,.84,8,915,'#ff9856','标记落点后沿瞄准方向呼叫三轮地毯轰炸。'],
  ['海市蜃楼',3,18,.30,3,865,'#98aaff','本体与两个镜像同时射击，三道光束在敌人位置交汇。',3,0,'18×3'],
  ['盘龙风筝',4,123,.35,9,737,'#ffcc47','风筝穿过目标，牵线随你移动割伤敌人。满蓄召来龙焰。',1,.78],
  ['银河手风琴',4,39,.52,5,601,'#baacff','折叠的声波扇面一张一收。每三次演奏，末拍震散前方敌弹。',3,0,'39×3'],
  ['捕梦网',4,88,.67,7,578,'#9ff3eb','蛛网收弹缠住小怪，不打断攻击。网破时撒出星屑。'],
  ['太阳熔炉',4,38,.26,4,642,'#ff9b31','连射升温，第三发化作小太阳，在落点持续灼烧。'],
  ['北冥双鱼',4,42,.48,5,648,'#58edda','阴阳鱼螺旋前进，交错时激起阵阵水花。',2,0,'42×2'],
  ['引力透镜',4,122,.37,10,730,'#cca4ff','发射透镜聚怪。蓄满后三束光线从不同方位折回焦点。',1,.76],
  ['九命猫匣',5,30,.98,12,588,'#ff9fb9','开匣放出九只灵猫，依次跃向敌群。最后一只会猛扑。',9,0,'30×9'],
  ['永夜极光',5,74,.67,9,770,'#62ffe6','极光贯穿房间，沿途依次落下星雨并清除接触的弹丸。'],
  ['创世沙盘',5,103,.77,11,571,'#ffb957','沿着目标方向隆起三道山脊，依次击飞小怪、拦下弹丸。'],
  ['天穹神弓',5,224,.31,14,1070,'#ffe394','贯穿星矢。拉满后在每个命中点展开星座，按次序降下星箭。',1,.95]
 ];
 for(const [i,[name,q,dmg,delay,mana,speed,color,desc,count=1,charge,power]] of ranged.entries()){
  const id=82+i;
  GUNS[id]={name,q,dmg,delay,mana,speed,color,desc,count,id,kind:'cast'+id,mag:true,power,
   crowd:[83,86,89,90,92,94,95,96,97,99,100,101,102,103,105,108,111,112,114,115,116,117,118,119].includes(id)};
  if(charge)GUNS[id].charge=charge
 }
 for(const [id,mode,other,props] of [
  [102,'彩笔','泼墨',{dmg:79,mana:7,delay:.72,speed:514,color:'#9e8aff',desc:'泼洒颜料，扩大墨迹。命中过彩笔标记的敌人时直接引爆。'}],
  [109,'棱镜步枪','对射狙击',{dmg:91,mana:9,delay:.33,charge:.68,count:2,power:'91×2',speed:1180,color:'#fff3ba',desc:'光束穿透目标。蓄满时从另一端召出镜像，迎面再射一枪。'}],
  [114,'游鱼','怒潮',{dmg:103,mana:8,delay:.73,count:1,power:'103+57',speed:510,color:'#81b7ff',desc:'卷起宽阔的潮头向前推进，再用回流把敌人卷回来。'}],
  [118,'山脉','海啸',{dmg:121,mana:12,delay:.86,speed:492,color:'#5df7ff',desc:'两股海啸向中间合拢。碰到山脊即击碎岩层，溅出飞石。'}]
 ]){
  GUNS[id].mode=mode;
  FORMS[id]={...GUNS[id],...props,mode:other,kind:'cast'+id+'b',alt:true}
 }
})();

// The workshop shares the same shot recorder, hit path and fixed-step clock
// as the starter weapons. A projectile carries its own form and power even
// if it lands after the hero changes equipment or a replay expires.
const benchPoint=p=>({x:p.x,y:p.y});
const benchDist=(e,u,v)=>{
 const x=v.x-u.x,y=v.y-u.y,t=clamp(((e.x-u.x)*x+(e.y-u.y)*y)/(x*x+y*y||1),0,1);
 return Math.hypot(e.x-u.x-x*t,e.y-u.y-y*t)
};
class Workshop extends Masterwork{
 benchHit(e,b,scale=1){
  if(e.hp>0&&!e.shielded)this.proc(e,{...b,w:b.w,dmg:b.dmg*scale,fragment:true,extra:true})
 }
 benchArea(b,o,r,q,skip=null){
  for(const e of this.foes)if(e!==skip&&dist(e,o)<=r+e.r)this.benchHit(e,b,q)
 }
 benchLine(b,u,v,half,q,skip=null,arc=false){
  this.link(u,v,b.color,arc?'arc':'laser');
  for(const e of this.foes)if(e!==skip&&benchDist(e,u,v)<=half+e.r)this.benchHit(e,b,q)
 }
 benchField(b,type,r,life,at=b,extra={},cap=6){
  return this.archiveField(at,'tool'+type,r,life,b,cap,{work:type,w:b.w,echo:b.echo,crit:b.crit,a:b.a,alt:b.alt,...extra})
 }
 benchPoint(b,d=450){
  const list=this.foes.filter(e=>dist(b,e)<d&&Math.cos(angle(b,e)-b.a)>.87&&this.sight(b,e));
  let best=null,score=Infinity;
  for(const e of list){
   const v=dist(b,e)*(.15+Math.abs(Math.sin(angle(b,e)-b.a)));
   if(v<score){score=v;best=e}
  }
  return best
 }
 benchCycle(o,id,echo,n){
  const shot=echo==='replay'?o.rec?.[o.idx]?.shot:this.frame?.shot;
  if(echo&&shot?.id===id&&shot.phase!=null)return shot.phase;
  const owner=o===this.p?this.buffs:o,key='cycle'+id,count=owner[key]||0;
  if(echo===true)return Math.max(0,count-1)%n;
  if(!echo&&shot?.id===id)shot.phase=count%n;
  owner[key]=count+1;return count%n
 }
 fireRelic(o,a,id,dmg,crit,echo,third,alt=false,power=1){
  if(id<82)return super.fireRelic(o,a,id,dmg,crit,echo,third,alt,power);
  const w=armOf(id,alt),color=echo?'#79fff5':w.color,origin=benchPoint(o),full=power>=.99;
  const source={...origin,a,w:id,color,dmg,crit,echo,alt,power,full,third,origin};
  const fire=(r=6,q=1,life=1.82,from=origin,dir=a,props={})=>{
   const s=this.bullet(from,dir,w.speed,dmg*q,r,color,id,true,life);
   Object.assign(s,{crit,echo,third,alt,origin,power,charge:power,full,t:0,axis:dir,...props});return s
  };
  const stop=(r=7,q=1,time=1.86)=>fire(r,q,time,origin,a,{pierce:0,bounce:0});
  if(this.perks.twin)for(const i of [-1,1])this.shard(origin,a+i*.16,dmg*.24,color,echo);
  let b;
  switch(id){
   case 82:
    fire(4);this.after(.066,()=>fire(4));this.after(.136,()=>{fire(5).s*=2;this.sparks(origin,color,4)});break;
   case 83:b=stop(8);b.stone=0;break;
   case 84:b=fire(4+power*2);b.s*=.72+.34*power;if(full)b.pierce+=5;break;
   case 85:stop(8);break;
   case 86:b=fire(8);b.bounce=3;break;
   case 87:
    b=stop(9,1,2.76);b.seek=true;b.hunt=true;b.next=0;break;
   case 88:fire(6);break;
   case 89:stop(11);break;
   case 90:case 114:{
    if(alt){
     b=fire(23,1,.9);b.pierce=20;b.bounce=0;b.next=0;break
    }
    const lock=this.benchPoint(source,898);
    const twins={last:-1,lock,reach:clamp(lock?dist(origin,lock):288,64,732),met:false};
    for(const side of [-1,1]){
     const c=echo?color:side>0?color:id===90?'#ffdb61':'#83a8ff';
     fire(8,1,1.59,origin,a,{twins,side,bounce:0,pierce:id===114?24:1,color:c})
    }break
   }
   case 91:{
    const phase=this.benchCycle(o,id,echo,2);
    b=stop(6);b.phase=phase;if(!echo)b.color=phase?'#ff7b72':color;break
   }
   case 92:stop(5+power*3);break;
   case 93:b=stop(9,1,2.32);b.pilot=o;break;
   case 94:{
    const view=575,spread=.55,shot=[];
    this.benchField(source,'Focus',view,.19,origin,{spread});
    for(const e of this.foes)if(Math.cos(angle(origin,e)-a)>Math.cos(spread)&&dist(origin,e)<view+e.r&&this.sight(origin,e)){
     shot.push(e);this.benchHit(e,source);this.benchField(source,'Photo',e.r+9,.27,e)
    }
    this.after(.27,()=>{for(const e of shot)if(e.hp>0){
     this.benchField(source,'Photo',e.r+16,.15,e);this.benchHit(e,source,.52);this.sparks(e,color,4)
    }});break
   }
   case 95:stop(8,1,1.08);break;
   case 96:stop(10,1,1.12);break;
   case 97:b=stop(6);b.phase=this.benchCycle(o,id,echo,3);break;
   case 98:b=fire(9,1,.45);b.bounce=0;b.pierce=20;b.owner=o;break;
   case 99:{
    const lock=this.benchPoint(source,900),range=clamp(lock?dist(lock,source):460,72,880),group={points:[]};
    for(let j of [-1,0,1]){
     const ad=a+Math.atan2(j*92,range);
     fire(5,j?.42:1,Math.hypot(range,92*j)/w.speed,origin,ad,{group,pierce:0,bounce:0,side:j})
    }break
   }
   case 100:stop(7+power*3);break;
   case 101:stop(5);break;
   case 102:{
    b=stop(alt?12:6);
    if(alt)b.color=echo?color:'#a88eff';
    else{b.phase=this.benchCycle(o,id,echo,3);if(!echo)b.color=['#ff75a2','#6ecaff','#ffcf5c'][b.phase]}
    break
   }
   case 103:b=stop(11,1,1.46);b.seeds=[origin];break;
   case 104:b=fire(5+power*3);b.pierce=24;b.next=0;b.bounce=0;break;
   case 105:stop(8);break;
   case 106:fire(7);break;
   case 107:stop(7,1,1.12);break;
   case 108:stop(6);break;
   case 109:{
    if(alt){
     b=fire(6+power*3);b.pierce=20;b.bounce=0;break
    }
    const lock=this.benchPoint(source,1110),at=lock||archivePoint(origin,a,380);
    for(let j of [-1,0,1]){
     const h=archivePoint(origin,a+Math.PI*.5,61*j);
     if(h.x<L||h.y<T||h.x>R||h.y>B||this.collision(h.x,h.y,5))Object.assign(h,origin);
     if(j)this.benchField(source,'Phantom',14,.19,h,{side:j});
     fire(5,1,1.67,h,angle(h,at),{side:j})
    }break
   }
   case 110:b=fire(9,1,.71);b.owner=o;b.pierce=24;b.bounce=0;b.next=.18;break;
   case 111:{
    for(let j=0;j<3;j++)this.after(.095*j,()=>{
     const fan=.23+(j===1?.42:0);
     this.benchField(source,'Music',470,.18,origin,{spread:fan,beat:j});
     for(const e of this.foes)if(Math.cos(angle(origin,e)-a)>Math.cos(fan)&&dist(origin,e)<470+e.r&&this.sight(origin,e))this.benchHit(e,source);
     if(third&&j===2)for(const shot of this.bullets)if(!shot.friend&&dist(shot,origin)<470&&Math.cos(angle(origin,shot)-a)>.84){shot.life=0;this.sparks(shot,color,3)}
    });break
   }
   case 112:stop(12,1,.8);break;
   case 113:if(third)stop(13);else fire(6);break;
   case 115:stop(9+power*4,1,1.08);break;
   case 116:{
    for(let i=0;i<9;i++)this.after(.061*i,()=>{
     const spot=archivePoint(origin,a+Math.PI*.5,(i%2?1:-1)*(16+(i%4)*8)),e=this.nearest(spot,850,null,true);
     if(!this.sight(origin,spot)||spot.x<L||spot.x>R||spot.y<T||spot.y>B)Object.assign(spot,origin);
     const shot=fire(i===8?13:7,i===8?1.52:1,1.19,spot,e?angle(spot,e):a,{seek:true,hunt:true,cat:i,bounce:0});
     shot.s*=i===8?1.48:1;this.sparks(spot,color,3,64)
    });break
   }
   case 117:b=fire(13,1,2);b.pierce=50;b.bounce=0;b.next=45;b.air=true;break;
   case 118:stop(11,1,1.18);break;
   case 119:b=fire(6+power*6);b.pierce=30;b.bounce=0;break
  }
  if(!echo&&[92,100,108,110,115,117,118,119].includes(id))this.shake=Math.max(this.shake,2.6*power)
 }
 relicTick(b,dt){
  if(b.w<82)return super.relicTick(b,dt);
  b.t+=dt;
  const d=dist(b.origin,b);
  switch(b.w){
   case 83:if(b.stone)b.air=b.t<.206;break;
   case 87:if(b.t>=b.next){b.next+=.13;this.benchField(b,'Slime',27,1.2,b,{},26)}break;
   case 90:case 114:{
    if(b.alt){
     if(b.t>=b.next){b.next+=.067;this.benchField(b,'Tide',45,.21)}
     break
    }
    const group=b.twins,e=group.lock,wave=b.w===114;
    if(e?.hp>0&&!wave)b.axis=angle(b.origin,e);
    const n=wave?156:group.reach,ax=b.axis,range=(b.x-b.origin.x)*Math.cos(ax)+(b.y-b.origin.y)*Math.sin(ax);
    const f=Math.PI*range/n,offset=b.side*Math.sin(f)*(wave?26:Math.min(31,n*.21)),p=archivePoint(archivePoint(b.origin,ax,range+b.s*dt),ax+Math.PI*.5,offset);
    b.a=angle(b,p);
    const count=Math.floor(Math.max(0,range+10)/n);
    if(count>0&&count>group.last&&(!group.met||wave)){
     group.last=count;group.met=true;this.ring(b,b.color,47,.21);this.sparks(b,b.color,7);
     this.benchArea(b,b,wave?68:49,wave?.39:.35)
    }
    break
   }
   case 93:{
    const a=(b.pilot?.a??b.axis)-b.a;
    b.a+=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-dt*5.5,dt*5.5);
    this.sparks(b,b.color,1,44);break
   }
   case 95:{
    const old=this.hazards.find(h=>h.work==='Cactus'&&h.life>0&&dist(h,b)<33);
    if(old){b.life=0;b.s=0;b.cactus=old}break
   }
   case 98:if(b.back){
    const at=b.owner?.life<=0?this.p:b.owner||this.p;
    b.a=angle(b,at);
    if(dist(at,b)<18){
     b.caught=true;b.s=0;b.life=0;
     if(!b.echo&&this.held.id===98){
      this.p.wait=Math.max(0,this.p.wait-.13);this.buffs.caught=this.time+.44;
      Quiver.tick(this,this.held,.12);
      this.ring(at,b.color,35,.18);this.sparks(at,b.color,5)
     }
    }
   }break;
   case 103:if(dist(b.seeds.at(-1),b)>62){b.seeds.push(benchPoint(b));this.benchField(b,'Seed',9,1.5)}break;
   case 104:if(d>=b.next){b.next+=54;this.benchField(b,'Trail',21,.58)}break;
   case 110:{
    if(b.t>=b.next){
     b.next+=.135;const o=b.owner===this.p?this.p:b.owner||b.origin;
     this.benchLine(b,o,b,8,.154);this.benchField(b,'String',1,.15,b,{origin:benchPoint(o)})
    }break
   }
   case 117:{
    this.erase(b,21);
    if(d>=b.next){
     b.next+=79;const p=benchPoint(b);
     this.benchField(b,'Aurora',46,.33,p);
     this.after(.25,()=>{this.link({x:p.x-46,y:p.y-144},p,b.color,'laser');this.benchArea(b,p,57,.58);this.sparks(p,b.color,7)})
    }break
   }
  }
 }
 relicHit(e,b){
  if(b.w<82)return super.relicHit(e,b);
  if(b.extra)return;
  b.last=benchPoint(e);b.target=e;
  const d=b.dmg,c=b.color,p=benchPoint(e),a=b.a;
  switch(b.w){
   case 84:if(dist(b.origin,e)>=330){this.damage(e,d*.27,false,b);this.sparks(p,c,5)}break;
   case 86:if(!b.splitBall){
    b.splitBall=true;
    for(const side of [-1,1]){
     const t=this.bullet(p,a+side*.67,505,d*.52,7,side<0?'#ff7e83':'#90c6ff',86,true,1.32);
     Object.assign(t,{splitBall:true,origin:p,echo:b.echo,t:0,ignore:[e],bounce:3,pierce:0,fragment:true})
    }
   }break;
   case 88:{
    const q=e.honey||{n:0};q.n=this.time>(q.until||0)?1:q.n+1;q.until=this.time+1.32;e.honey=q;e.slow=Math.max(e.slow,.7);
    if(q.n>=3){
     q.n=0;
     for(let i=0;i<3;i++)this.after(i*.083,()=>{
      const at=e.hp>0?benchPoint(e):p,m=archivePoint(at,a+2.1*i,70),n=e.hp>0?e:this.nearest(m);
      const t=this.shard(m,n?angle(m,n):a,d*.53,c,b.echo,.64);t.s=367;t.hunt=t.seek=true;t.bee=true;t.r=6
     })
    }break
   }
   case 89:if(!e.dummy&&!e.elite&&!e.boss){
    let crash=false;
    for(let i=0;i<15;i++){
     const m=archivePoint(e,a,6),box=this.collision(m.x,m.y,e.r);
     if(box||m.x<L+e.r||m.x>R-e.r||m.y<T+e.r||m.y>B-e.r){
      if(box?.box)this.breakBox(box,d);
      crash=true;break
     }
     this.move(e,m.x-e.x,m.y-e.y)
    }
    if(crash){b.wall=true;b.last=benchPoint(e);this.damage(e,d*.42,false,b)}
   }break;
   case 92:if(b.full&&!e.elite&&!e.boss)e.pinned=this.time+1.15;break;
   case 100:if(b.full){
    for(const i of [-1,1]){
     const q=archivePoint(p,a+Math.PI*.5,116*i);
     this.benchLine(b,p,q,18,.53,e);this.benchField(b,'Lava',42,.5,archivePoint(p,a+Math.PI*.5,49*i))
    }
    this.damage(e,d*.29,false,b);this.sparks(e,c,11,202)
   }break;
   case 102:{
    if(b.alt)break;
    if(this.time>(e.paletteLife||0))e.palette=0;
    e.palette|=1<<b.phase;e.paletteLife=this.time+2.6;
    if(e.palette===7)this.rainbow(e,b,.98);
    break
   }
   case 106:{
    this.benchField(b,'Letter',e.r+9,.55,p,{target:e});
    this.after(.52,()=>{
     if(e.hp>0){this.benchHit(e,b,.45);this.ring(e,c,60,.19,'unseal')}
     else if(!b.relay){
      const n=this.nearest(p,631,null,true);
      if(n){
       const t=this.bullet(p,angle(p,n),714,d*.84,7,c,106,true,1.14);
       Object.assign(t,{relay:true,origin:p,t:0,echo:b.echo,seek:true,hunt:true})
      }
     }
    });break
   }
   case 114:if(b.alt){
    if(!e.boss&&!e.elite&&!e.dummy)for(let i=0;i<12;i++)this.move(e,5*Math.cos(a),5*Math.sin(a));
    e.slow=Math.max(e.slow,.67)
   }break;
   case 119:if(b.full){
    const f=this.benchField(b,'Stars',79,.61,p);
    for(let i=0;i<3;i++)this.after(.18+i*.145,()=>{
     const at=e.hp>0&&dist(e,p)<97?benchPoint(e):p;
     const u=archivePoint(p,-Math.PI*.5+(i-1)*.92,94);
     this.link(u,at,c,'laser');this.benchArea(b,at,44,.22);this.sparks(at,c,6,127);f.lit=i+1
    })
   }break
  }
 }
 rainbow(e,b,q){
  e.palette=0;e.paletteLife=0;
  Detonation.emit(this,e,82,'blossom',b);this.benchField(b,'Rainbow',82,.39,e);this.benchArea(b,e,82,q);
  for(const c of ['#ff91d6','#58e4ff','#ffe475'])this.sparks(e,c,5,171)
 }
 relicEnd(b){
  if(b.w<82)return super.relicEnd(b);
  const c=b.color,d=b.dmg,a=b.a,hit=b.last,p=hit||benchPoint(b),o=benchPoint(b);
  const field=(type,r,time,at=p,extra={},cap=5)=>this.benchField(b,type,r,time,at,extra,cap);
  const same=type=>this.hazards.filter(f=>f.work===type&&f.life>0);
  const scatter=(at,n,q,shift=0)=>{
   for(let i=0;i<n;i++){
    const f=this.shard(at,a+i*TAU/n+shift,d*q,c,b.echo,.54);
    f.tracer=b.w;f.alt=!!b.alt;f.r=4;f.s=428;f.bounce=0;if(b.w===95)f.ignore=this.foes.filter(e=>dist(at,e)<=e.r+13)
   }
  };
  const flash=(at,r,q)=>{
   const blast=({87:'jelly',93:'guided',95:'pinecone',108:'siege',117:'nova'})[b.w];
   if(blast){
    Detonation.emit(this,at,r*this.area,blast,b);
    Synergy.burst(this,at,r*this.area,b)
   }
   if(b.w!==93&&b.w!==108)this.ring(at,c,r,.26,({83:'rubble',87:'unseal',95:'arrowsDown',117:'polarLight',118:'rubble'})[b.w]);
   this.sparks(at,c,9,127);this.benchArea(b,at,r*this.area,q)
  };
  switch(b.w){
   case 83:if(!b.stone){
    this.ring(p,c,29,.21);
    const v=this.bullet(p,a,391,d*.46,8,c,83,true,.265);
    Object.assign(v,{t:0,origin:p,stone:1,bounce:0,ignore:b.target?[b.target]:[],air:true,echo:b.echo,fragment:true});
   }else flash(o,100,.89);break;
   case 85:{
    const pool=same('Oil').filter(f=>dist(f,p)<f.r+37);
    if(!pool.length)field('Oil',73,4);
    else{
     const all=same('Oil');
     for(const q of pool)for(const f of all)if(!pool.includes(f)&&dist(q,f)<q.r+f.r)pool.push(f);
     for(const f of pool){f.life=0;Detonation.emit(this,f,84,'ember',b);field('Blaze',84,1.16,f);this.sparks(f,c,9)}
    }break
   }
   case 87:flash(p,88,.82);break;
   case 89:if(!hit||b.wall){
    const at=hit?p:archivePoint(o,a,-14);scatter(at,9,.22);this.ring(at,c,43,.26)
   }break;
   case 91:{
    const f=same('Pole').find(f=>f.phase!==b.phase&&!!f.echo===!!b.echo);
    if(f){f.life=0;this.benchLine(b,f,p,22,.55,null,true);this.ring(p,c,51,.23)}
    else field('Pole',13,2.15,p,{phase:b.phase},4);
    break
   }
   case 92:{
    const from=b.echo?b.origin:this.p;
    field('String',2,.22,p,{origin:benchPoint(from)});
    this.after(.17,()=>this.benchLine(b,p,from,15,.35));break
   }
   case 93:flash(p,111,.7);break;
   case 95:{
    const plant=b.cactus||same('Cactus').find(f=>dist(f,p)<58);
    if(plant){
     plant.life=0;scatter(plant,10,.22);this.after(.122,()=>scatter(plant,10,.2,.31));flash(plant,67,2.02)
    }else field('Cactus',25,5);
    break
   }
   case 96:field('Crab',16,1.65,p,{side:1},2);break;
   case 97:{
    const nodes=same('Node').filter(f=>!!f.echo===!!b.echo);
    if(nodes.length===1)this.benchLine(b,nodes[0],p,12,.38,null,true);
    if(nodes.length>=2){
     const [q,r]=nodes;
     for(const n of nodes){this.link(n,p,c);n.life=0}
     this.link(r,q,c);
     field('Triangle',51,.41,p,{points:[p,q,r]});
     const cross=(u,v,e)=>(v.x-u.x)*(e.y-u.y)-(v.y-u.y)*(e.x-u.x);
     for(const e of this.foes){
      const sign=[cross(p,q,e),cross(q,r,e),cross(r,p,e)];
      if(Math.min(benchDist(e,p,q),benchDist(e,q,r),benchDist(e,r,p))<=e.r+16||Math.abs(cross(p,q,r))>1&&sign.every(v=>v>=0)||
        Math.abs(cross(p,q,r))>1&&sign.every(v=>v<=0)){
       this.link({x:e.x,y:e.y-107},e,c);this.benchHit(e,b,1.22)
      }
     }
    }else field('Node',12,3,p,{},4);
    break
   }
   case 98:if(!b.back){
    const q=this.bullet(o,a+Math.PI,876,d,10,c,98,true,1.42);
    Object.assign(q,{t:0,back:true,echo:b.echo,origin:o,owner:b.owner,pierce:18,air:true,fragment:true});
    this.ring(o,c,40,.24)
   }break;
   case 99:{
    const group=b.group;
    group.points.push({x:p.x,y:p.y,side:b.side});
    if(group.points.length===3){
     const pts=group.points.sort((u,v)=>u.side-v.side);
     field('Net',46,.76,pts[1],{points:pts},4)
    }break
   }
   case 101:{
    const at=field('Rod',48,1.78,p,{},5);
    const rods=b.third?same('Rod'):[at];
    const tagged=new Map();
    for(const f of rods){
     this.link({x:f.x-33,y:f.y-155},f,c);this.ring(f,c,65,.21,'rodFlash');
     if(at!==f)this.link(f,at,c);
     for(const e of this.foes)if(dist(f,e)<e.r+65){
      const n=tagged.get(e)||0;
      if(n<3)this.benchHit(e,b,.44);
      tagged.set(e,n+1)
     }
     if(b.third)f.life=.11
    }
    break
   }
   case 102:if(b.alt){
    const old=same('Ink').find(f=>dist(f,p)<f.r);
    if(old)old.life=0;
    const r=old?Math.min(147,old.r+28):74;
    field('Ink',r,1.32);
    for(const e of this.foes)if(dist(p,e)<r+e.r&&e.paletteLife>this.time&&e.palette)this.rainbow(e,b,.84);
   }break;
   case 103:{
    const seen=new Set();b.seeds.push(p);
    for(const [i,s] of b.seeds.reverse().entries())this.after(i*.06,()=>{
     field('Bloom',51,.45,s,{},22);
     for(const e of this.foes)if(!seen.has(e)&&dist(s,e)<58+e.r){
      seen.add(e);e.slow=Math.max(e.slow,1);this.benchHit(e,b,1.26)
     }
    });
    break
   }
   case 104:if(b.full)this.after(.24,()=>{this.benchLine(b,b.origin,o,21,.65);this.ring(o,c,45,.22)});break;
   case 105:field('Gears',93,.51,p,{opening:new Set(),closing:new Set()});break;
   case 107:field('Tower',135,1.82,p,{cold:new Map()},2);break;
   case 108:for(let j=-1;j<=1;j++){
    const at=archivePoint(p,a,j*76);
    field('Bombard',86,.36+j*.121,at,{},12);
    this.after(.36+j*.121,()=>{
     this.link({x:at.x+67,y:at.y-254},at,c,'laser');flash(at,88,.83);
     if(!b.echo)this.shake=Math.max(this.shake,2.6)
    })
   }break;
   case 109:if(b.alt&&b.full){
    const at=archivePoint(o,a,-7);
    this.after(.18,()=>{field('Phantom',17,.29,at);this.benchLine(b,at,b.origin,14,.98)})
   }break;
   case 110:if(b.full){
    const to=b.echo?b.origin:this.p;
    this.benchLine(b,o,to,38,.54);
    for(let i=0;i<=8;i++)this.after(i*.027,()=>{
     const p=archivePoint(o,angle(o,to),dist(o,to)*i/8);
     field('Dragon',38,.33,p,{},15)
    })
   }break;
   case 112:field('Dream',98,.75,p,{caught:0});break;
   case 113:if(b.third)field('Sun',92,1.09);break;
   case 114:if(b.alt){
    const from=b.origin;this.after(.14,()=>{
     this.benchLine(b,o,from,40,.55);
     for(const e of this.foes)if(benchDist(e,o,from)<48+e.r&&!e.elite&&!e.boss&&!e.dummy){
      const u=angle(e,from);
      for(let i=0;i<14&&dist(e,from)>38;i++)this.move(e,6*Math.cos(u),6*Math.sin(u))
     }
     for(let j=0;j<7;j++)field('Tide',49,.29,archivePoint(o,angle(o,from),dist(o,from)*j/7),{},14)
    })
   }break;
   case 115:field('Lens',143,.69,p,{full:b.full});break;
   case 117:if(hit)flash(hit,71,.61);break;
   case 118:{
    if(!b.alt)for(let j=0;j<3;j++){
     const u=archivePoint(p,a,(j-1)*67);
     this.after(.06+.1*j,()=>{
      field('Ridge',77,2.1,u,{},12);flash(u,77,.44);this.erase(u,68);
      for(const e of this.foes)if(!e.boss&&!e.elite&&!e.dummy&&dist(u,e)<84+e.r){
       e.launched=this.time+.21;this.move(e,16*Math.cos(a),16*Math.sin(a))
      }
     })
    }else{
     for(let side of [-1,1])field('Flood',145,.51,p,{side,seen:new Set()},6);
     this.after(.45,()=>{
      for(const ridge of same('Ridge'))if(dist(ridge,p)<226){
       ridge.life=0;scatter(ridge,8,.17);this.ring(ridge,'#ffc761',86,.19,'rubble')
      }
     })
    }
    break
   }
  }
 }
 relicFields(dt){
  super.relicFields(dt);
  const fields=this.hazards;
  for(const f of fields){
   if(this.hazards!==fields)break;
   if(!f.work||f.life<=0)continue;
   const left=f.life<=dt+1e-6,part=1-f.life/f.max;
   const pulse=(delay)=>{if((f.cd-=dt)>0)return false;f.cd=delay;return true};
   switch(f.work){
    case 'Slime':case 'Ink':
     if(pulse(.29))for(const e of this.foes)if(dist(f,e)<e.r+f.r){
      e.slow=Math.max(e.slow,.62);
      if(f.work==='Ink')this.benchHit(e,f,.108)
     }break;
    case 'Blaze':case 'Sun':if(pulse(f.work==='Sun'?.26:.31)){
     this.benchArea(f,f,f.r,f.work==='Sun'?.34:.43);this.sparks(f,f.color,4,72)
    }break;
    case 'Crab':{
     const e=this.nearest(f,503);if(!e)break;
     const a=angle(f,e);f.a=a;
     if(dist(e,f)>25)this.move(f,Math.cos(a)*dt*253,Math.sin(a)*dt*253);
     if(dist(e,f)<e.r+49&&pulse(.37)){
      f.side=-f.side;this.ring(f,'#ffbb72',49,.15,'spin',a+f.side*.79);
      this.link(f,e,f.color);this.benchHit(e,f,.307)
     }break
    }
    case 'Net':if(pulse(.26)){
     const [u,v,w]=f.points;
     this.link(u,v,f.color);this.link(v,w,f.color);
     for(const e of this.foes)if(Math.min(benchDist(e,u,v),benchDist(e,v,w))<e.r+31){
      this.benchHit(e,f,.308);e.slow=Math.max(e.slow,.74)
     }
    }break;
    case 'Gears':case 'Flood':{
     const pair=f.work==='Gears',q=pair?Math.sin(part*Math.PI):1-part;
     const set=pair?part>.5?f.closing:f.opening:f.seen;
     const side=pair?[-1,1]:[f.side];
     f.points=side.map(j=>archivePoint(f,f.a+Math.PI*.5,j*f.r*q));
     for(const e of this.foes)if(!set.has(e)&&f.points.some(p=>dist(e,p)<e.r+(pair?24:46))){
      set.add(e);this.benchHit(e,f,pair?.54:.57);
      if(!pair)e.slow=Math.max(e.slow,1)
     }
     break
    }
    case 'Tower':{
     const run=part*3.32;f.points=[0,1,2,3].map(j=>archivePoint(f,run+j*Math.PI*.5,f.r));
     if(pulse(.32))for(const e of this.foes)if(f.points.some(p=>benchDist(e,f,p)<e.r+15)){
      e.slow=Math.max(e.slow,1.16);
      const n=(f.cold.get(e)||0)+1;f.cold.set(e,n);
      if(n===3)this.freeze(e);
      this.benchHit(e,f,.168)
     }
     break
    }
    case 'Dream':{
     for(const e of this.foes)if(dist(f,e)<f.r+e.r){
      e.slow=Math.max(e.slow,.86);if(!e.boss&&!e.elite)e.pinned=Math.max(e.pinned||0,this.time+.2)
     }
     for(const shot of this.bullets)if(f.caught<7&&!shot.friend&&shot.life>0&&dist(f,shot)<=f.r+shot.r){
      f.caught++;shot.life=0;this.link(shot,f,f.color);this.sparks(shot,f.color,3)
     }
     if(left){
      const n=3+f.caught;this.ring(f,f.color,f.r,.28,'dreamBurst');
      for(let i=0;i<n;i++){
       const v=archivePoint(f,i*TAU/n,f.r*.58),e=this.nearest(v,580);
       const s=this.shard(v,e?angle(v,e):i*TAU/n,f.dmg*.267,f.color,f.echo,.95);s.tracer=112;s.seek=s.hunt=true
      }
     }break
    }
    case 'Lens':{
     for(const e of this.foes)if(!e.dummy&&!e.boss&&!e.elite&&dist(f,e)<f.r+e.r&&dist(f,e)>9){
      let a=angle(e,f);this.move(e,dt*248*Math.cos(a),dt*248*Math.sin(a))
     }
     if(f.full&&left)for(let i=0;i<3;i++){
      const u=archivePoint(f,f.a+TAU*i/3,154);
      this.after(.065*i,()=>{this.benchLine(f,u,f,17,.364);this.sparks(u,f.color,6)})
     }
     break
    }
    case 'Ridge':if(pulse(.075))this.erase(f,55);break;
    case 'Letter':if(f.target.hp>0){f.x=f.target.x;f.y=f.target.y}break
   }
  }
 }
}
