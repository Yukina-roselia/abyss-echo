'use strict';
// Mechanics of the third rack. No references to a live foe, timer or field
// travel between rooms. Weapon ids are appended for save compatibility.
const RELICS=[
 ['钟摆刺剑',1,32,.285,0,'blade',1,783,'直刺兼斩弹。每第三剑在原路补一次穿刺。','#ffda73'],
 ['萤火瓶',1,11,.39,3,'bugs',3,469,'释放三只萤火虫，散开后追向目标。','#ecfd71'],
 ['风箱铳',1,16,.59,5,'bellows',5,574,'扇形风弹击退近敌，擦过的敌弹也会偏转。','#ffa358'],
 ['纸鸢扇',1,18,.46,4,'paper',3,471,'放出三只纸鹤。掠过目标后回转再击。','#ff9c9c'],
 ['极光线轴',2,51,.49,5,'pin',1,854,'锚钉在落点拉出电网，截断身后的追兵。','#54f2d5'],
 ['停时怀表',2,26,.33,4,'clock',1,704,'每第三针定住周围敌弹，再引爆所有时针。','#ffe593'],
 ['暴食魔典',2,39,.42,4,'tome',1,633,'吞掉前方最多三发敌弹，每发变成一枚追踪咒文。','#d37aff'],
 ['冻海三叉戟',2,44,.49,0,'blade',1,525,'前刺斩弹，发出三道冰刺。连续命中会冻结。','#7deaff'],
 ['蜂巢工坊',3,51,.79,9,'hive',1,557,'落地部署蜂巢，自动发射追踪蜂刺。最多两座。','#ffb434'],
 ['脉冲唱片',3,27,.58,7,'disc',1,492,'黑胶唱片来回弹射，每次命中激起环形音浪。','#fc74e5'],
 ['镜湖双铳',3,19,.24,3,'mirror',1,798,'两个镜像同时开火，光弹在目标处汇合。','#89eeff'],
 ['绯莲伞',3,47,.42,0,'blade',1,537,'开伞斩弹，起手瞬间弹反。第三击绽出花瓣。','#ff6786'],
 ['观星仪',4,28,.39,6,'stars',3,628,'召出三颗卫星，绕身一周后自动追敌。','#ffe898'],
 ['山海鲸炮',5,136,1.04,14,'whale',1,537,'鲸灵贯穿敌群，沿途依次喷出高压水柱。','#67e5ff'],
 ['万象骰子',4,70,.52,8,'dice',1,737,'奇数引雷，偶数爆炸，六点再掷。','#ff8adf'],
 ['断岳拳套',5,318,.32,0,'blade',1,680,'蓄力重拳。满蓄击出碎岩冲击波，近身能斩弹。','#ff7443'],
 ['霜昼长弓',3,178,.19,9,'icebow',1,1075,'松手射箭。满蓄的冰箭贯穿并冻结一整排。','#89ebff'],
 ['焰脊机铳',4,25,.116,2,'heater',1,804,'切换形态。在点燃敌人的速射与熔岩重炮间变形。','#ff8651'],
 ['墨潮笔刃',3,54,.384,0,'blade',1,748,'切换形态。笔刃可斩弹，画卷掷出追踪墨燕。','#76ffe2'],
 ['日蚀天秤',5,51,.19,3,'sunshot',1,1004,'切换形态。日轮射线贯穿目标，月蚀蓄力牵引敌群。','#ffd14b']
];
for(const [name,q,dmg,delay,mana,kind,count,speed,desc,color] of RELICS){
 const id=GUNS.length;GUNS.push({name,id,q,dmg,delay,mana,kind,count,speed,desc,color,mag:kind!=='blade'})
}
Object.assign(BLADES,{
 30:{reach:111,half:1.25,hold:.112,color:'#ffda73',voice:'rapier'},
 37:{reach:121,half:1.38,hold:.163,color:'#75f7ff',voice:'trident'},
 41:{reach:108,half:1.94,hold:.191,color:'#ff698f',voice:'parasol'},
 45:{reach:127,half:1.43,hold:.17,color:'#ff693e',voice:'gauntlet'},
 48:{reach:113,half:1.72,hold:.16,color:'#57f3d7',voice:'ink'}
});
class Relics extends Battlecraft{
 fireRelic(o,a,id,dmg,crit,echo,third){
  const w=GUNS[id],pos={x:o.x,y:o.y},color=echo?'#6ffdfd':w.color;
  const fire=(dir,pow=1,r=5,life=1.96,src=pos)=>{
   const b=this.bullet(src,dir,w.speed,dmg*pow,r,color,id,true,life);
   b.echo=echo;b.crit=crit;b.origin=pos;b.t=0;return b
  };
  let b;
  switch(id){
   case 30:
    b=fire(a,.61,6,.45);b.pierce+=7;
    if(third)this.after(.125,()=>{let x=fire(a,.82,6,.61);x.pierce+=7;this.link(pos,{x:pos.x+Math.cos(a)*112,y:pos.y+Math.sin(a)*112},color,'laser')});break;
   case 31:
    for(let j=-1;j<=1;j++){b=fire(a+j*.63,1,4,2.36);b.seek=b.hunt=true;b.turn=j}break;
   case 32:
    for(let j=-2;j<=2;j++)fire(a+j*.114,1,6,.85);
    if(!echo){
     this.ring(o,'#ffbc72',115,.23,'slash',a);
     for(let q of this.bullets)if(!q.friend&&q.life>0&&dist(pos,q)<132&&Math.cos(angle(pos,q)-a)>.43){q.a=angle(pos,q);q.s*=.84}
    }break;
   case 33:
    for(let j=-1;j<=1;j++){
     b=fire(a+j*.21,.82,7);b.pierce+=8;b.returning=true;b.timeOut=.78
    }break;
   case 34:b=fire(a,1,6,.67);b.bounce=b.pierce=0;break;
   case 35:
    b=fire(a,1,5,1.6);b.stopper=third;break;
   case 36:{
    fire(a,1.12,7).pierce++;
    if(echo)break;
    let eaten=0;
    for(const q of this.bullets){
     if(eaten===3)break;
     if(q.friend||q.life<=0||dist(pos,q)>161||Math.cos(angle(pos,q)-a)<.26||!this.sight(pos,q))continue;
     eaten++;q.friend=true;q.w=36;q.dmg=dmg*.84;q.s=524;q.r=4.8;q.a=a;q.life=1.6;q.color=color;q.fragment=q.hunt=q.seek=true;
     this.link(pos,q,color);this.sparks(q,color,5)
    }
    if(eaten){this.mana(eaten);this.sound('riposte');this.pop(o,'吞噬 ×'+eaten,color,15)}break
   }
   case 37:
    for(let j=-1;j<=1;j++){b=fire(a+j*.138,j?.32:.87,7,1.09);b.pierce+=6}
    break;
   case 38:b=fire(a,1,7,.73);b.bounce=b.pierce=0;break;
   case 39:b=fire(a,1.44,9,2.35);b.bounce+=3;b.pierce+=8;b.record=true;break;
   case 40:{
    const target=this.nearest(pos,969,null,true);
    const len=target?dist(pos,target):264;
    const v={x:pos.x+Math.cos(a)*len,y:pos.y+Math.sin(a)*len};
    for(const j of [-1,1]){
     let p={x:pos.x-j*Math.sin(a)*34,y:pos.y+j*Math.cos(a)*34};
     if(p.x<=L||p.y<=T||p.x>=R||p.y>=B||!this.sight(o,p,6))p=pos;
     this.ring(p,color,23,.17);b=fire(angle(p,v),1.04,5,1.7,p);b.mirror=j;b.pierce++
    }break
   }
   case 41:
    for(let j=third?-3:-1;j<=(third?3:1);j++){
     b=fire(a+j*(third?.47:.108),.39,6,1);b.pierce+=2;b.seek=third
    }
    break;
   case 42:
    for(let i=0;i<3;i++){
     const phase=a+i*TAU/3;
     const star={x:o.x,y:o.y,phase,life:.47,max:.47,kind:'star',pivot:o,tint:color};
     this.hazards.push(star);
     this.after(.465,()=>{
      const valid=star.x>L&&star.x<R&&star.y>T&&star.y<B&&!this.collision(star.x,star.y,6);
      const v=valid?star:pos,aim=this.nearest(v,1160,null,true);
      const shot=fire(aim?angle(v,aim):a,1,6,2,v);shot.seek=shot.hunt=true;shot.pierce++
     })
    }break;
   case 43:b=fire(a,1.09,11,1.92);b.pierce+=18;b.geyser=0;this.sound('slam');break;
   case 44:b=fire(a,1,8,1.92);b.face=1+Math.floor(Math.random()*6);b.dmg*=.72+b.face*.097;break
  }
  if(this.perks.twin){
   for(const j of [-1,1]){
    const k=this.bullet(pos,a+j*.18,Math.max(592,w.speed),dmg*.33,4,color,-4,true,1.5);
    k.fragment=true;k.echo=echo
   }
  }
 }
 relicTick(b,dt){
  b.t=(b.t||0)+dt;
  if(b.w===31&&b.t<.42)b.a+=dt*Math.cos(b.t*29)*2.3*b.turn;
  if(b.w===39&&b.record&&b.t>.25){b.t=0;b.ignore=[]}
  if(b.w===43&&(b.geyser-=dt)<=0){
   b.geyser=.173;
   this.mark(b,'surf',69*this.area,.17,b.color,q=>{
    this.ring(q,b.color,q.r,.36);
    for(let e of this.foes)if(dist(e,q)<q.r+e.r)this.damage(e,b.dmg*.43,false,q);
    this.sparks(q,'#a7fbff',12,158)
   })
  }
 }
 relicHit(e,b){
  if(b.blade)return;
  const k=b.w;
  if(k===32&&!e.boss&&!e.dummy){e.kx+=Math.cos(b.a)*127;e.ky+=Math.sin(b.a)*127}
  if(k===35){
   e.needles=Math.min(5,(e.needles||0)+1);
   if(b.stopper){
    for(let q of this.bullets)if(!q.friend&&dist(q,e)<207)q.still=.84;
    this.ring(e,'#ffe5ac',194,.38);
    for(let q of this.foes)if(q.needles){
     this.damage(q,q.needles*b.dmg*.81,false,b);q.needles=0;this.sparks(q,b.color)
    }
   }
  }
  if(k===37){if(e.slow>0)this.freeze(e);else e.slow=1.52}
  if(k===39){
   this.ring(e,'#fa81e7',101,.35);this.ring(e,'#ae98ff',82,.27);
   for(let other of this.foes)if(dist(other,e)<102+other.r)this.damage(other,b.dmg*.68,false,b)
  }
  if(k===44){
   this.pop({x:b.x,y:b.y-24},'⚄ '+b.face,'#fff4ae',16);
   if(b.face%2){
    this.chain(e,b.dmg);this.link({x:e.x+32,y:T},e,'#fe7eff');this.damage(e,b.dmg*.31)
   }else this.explode(e,b.dmg*.53,83);
   if(b.face===6&&!b.repeat){
    const v=this.bullet(b,b.a+.45,638,b.dmg*.81,7,'#ffe26e',44,true,1.27);v.seek=v.hunt=v.repeat=true;v.face=1+Math.floor(Math.random()*6)
   }
  }
 }
 relicEnd(b){
  const k=b.w;
  if((k!==34&&k!==38)||this.room.clear)return;
  const pos={x:clamp(b.x-Math.cos(b.a)*(k===34?1:14),L+13,R-13),y:clamp(b.y-Math.sin(b.a)*(k===34?1:14),T+13,B-13)};
  const kind=k===34?'stitch':'hive';
  const old=this.hazards.filter(o=>o.kind===kind&&o.life>0);
  if(old.length>=2)old[0].life=0;
  const length=k===34?1.72:2.58;
  this.hazards.push({...pos,start:b.origin,kind,life:length,max:length,cd:0,tint:b.color,dmg:b.dmg});
  this.ring(pos,b.color,33,.21)
 }
 relicFields(dt){
  for(let f of this.hazards){
   if(f.life<=0)continue;
   if(f.kind==='star'){
    const a=f.phase+(1-f.life/f.max)*TAU;
    f.x=f.pivot.x+Math.cos(a)*53;f.y=f.pivot.y+Math.sin(a)*53
   }else if(f.kind==='stitch'&&(f.cd-=dt)<=0){
    f.cd=.25;
    const x=f.x-f.start.x,y=f.y-f.start.y,d=x*x+y*y||1;
    for(let e of this.foes){
     const u=clamp(((e.x-f.start.x)*x+(e.y-f.start.y)*y)/d,0,1);
     if(Math.hypot(e.x-f.start.x-u*x,e.y-f.start.y-u*y)<e.r+16)this.damage(e,f.dmg*.21,false,null,true)
    }
   }else if(f.kind==='hive'&&(f.cd-=dt)<=0){
    f.cd=.28;
    const e=this.nearest(f,680,null,true);
    if(!e)continue;
    const b=this.bullet(f,angle(f,e),547,f.dmg*.38*this.allyPower,4,'#ffd369',-5,true,1.5);
    b.fragment=b.hunt=b.seek=true;this.sparks(f,'#ffe4a0',2)
   }
  }
 }
}
