'use strict';
// Mechanics of the third rack. No references to a live foe, timer or field
// travel between rooms. Weapon ids are appended for save compatibility.
const RELICS=[
 ['钟摆刺剑',1,29,.24,0,'blade',1,783,'向前快速直刺。第三剑伸得更远，随后补刺一次。','#ffda73'],
 ['萤火瓶',1,11,.39,3,'bugs',3,469,'释放三只萤火虫，散开后追向目标。','#ecfd71'],
 ['风箱铳',1,16,.59,5,'bellows',5,574,'扇形风弹击退近敌，擦过的敌弹也会偏转。','#ffa358'],
 ['纸鸢扇',1,18,.46,4,'paper',3,521,'三只纸鹤来回都能伤敌，松手提前召回。返程各挡一发敌弹。','#ff9c9c'],
 ['极光线轴',2,51,.49,5,'pin',1,854,'锚钉在落点拉出电网，截断身后的追兵。','#54f2d5'],
 ['停时怀表',2,26,.33,4,'clock',1,704,'第三针命中引爆时针，定住附近敌弹，最多让四发原路倒飞。','#ffe593'],
 ['暴食魔典',2,39,.42,4,'tome',1,633,'吞掉前方最多三发敌弹，每发变成一枚追踪咒文。','#d37aff'],
 ['冻海三叉戟',2,80,.49,0,'blade',1,525,'沿三路同时前刺。首次减速，短时间内再次刺中会冻结。','#7deaff'],
 ['蜂巢工坊',3,51,.79,9,'hive',1,557,'落地部署蜂巢，自动发射追踪蜂刺。最多两座。','#ffb434'],
 ['脉冲唱片',3,27,.58,7,'disc',1,492,'命中激起音浪。瞄准墙边，反弹后可再打同一目标。','#fc74e5'],
 ['镜湖双铳',3,19,.24,3,'mirror',1,798,'开火留下一面镜子。绕到侧翼，镜中的枪会从原位与你夹击。','#89eeff'],
 ['绯莲伞',3,53,.46,0,'blade',1,537,'开伞弹反，随后收伞前刺。挡到敌弹会强化这次反击。','#ff6786'],
 ['观星仪',4,28,.39,6,'stars',3,628,'召出三颗卫星，绕身一周后自动追敌。','#ffe898'],
 ['山海鲸炮',5,136,1.04,14,'whale',1,537,'鲸灵贯穿敌群，沿途依次喷出高压水柱。','#67e5ff'],
 ['万象骰子',4,70,.52,8,'dice',1,737,'奇数引雷，偶数爆炸，六点再掷。','#ff8adf'],
 ['断岳拳套',5,337,.32,0,'blade',1,680,'蓄力冲拳，沿途击退敌人。满蓄时拳锋爆发碎岩冲击。','#ff7443'],
 ['霜昼长弓',3,163,.19,9,'icebow',1,940,'轻射减速，满弦贯穿并冻结。沿箭路长出冰棱，稍后炸开。','#84eaff'],
 ['焰脊机铳',4,25,.116,2,'heater',1,804,'速射点燃敌人。命中五枪预热，切到重炮，下一炮喷出贯穿熔流。','#ff8651'],
 ['墨潮笔刃',3,64,.48,0,'blade',1,748,'笔刃在原地追击两次。趁墨痕未散切到画卷，首轮多飞两只墨燕。','#76ffe2'],
 ['日蚀天秤',5,51,.19,3,'sunshot',1,1004,'切换形态。日轮射线贯穿目标，月蚀蓄力牵引敌群。','#ffd14b']
];
for(const [name,q,dmg,delay,mana,kind,count,speed,desc,color] of RELICS){
 const id=GUNS.length;GUNS.push({name,id,q,dmg,delay,mana,kind,count,speed,desc,color,mag:kind!=='blade'})
}
GUNS[33].power='27+9×2';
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
     b=fire(a+j*.19,j?.5:1.5,7,2.1);b.pierce+=8;b.returning=true;b.timeOut=1.05;
     // Follow the moving hand, not a copy of its launch point. A recorded
     // fan listens to its recorded trigger and never to the player's input.
     b.origin=o;b.wing=j;
     const shot=echo==='replay'?o.rec?.[o.idx]?.shot:this.frame?.shot;
     if(shot?.id===33)b.fanShot=shot;
     b.manualRecall=!echo&&!!this.buffer.held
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
   case 38:b=fire(a,1,7,.73);b.bounce=b.pierce=0;break;
   case 39:b=fire(a,1.44,9,2.35);b.bounce+=3;b.pierce+=8;b.record=true;break;
   case 40:{
    // Each wielder has one stationary second barrel, including each echo.
    // Walking to the other side of cover opens a second line of fire.
    let lake=this.hazards.find(f=>f.kind==='lakeMirror'&&f.life>0&&f.owner===o);
    if(!lake){
     let slot=pos;
     for(const side of [1,-1]){
      const p=archivePoint(o,a+side*Math.PI/2,47);
      if(p.x<=L+7||p.y<=T+7||p.x>=R-7||p.y>=B-7||!this.sight(o,p,6))continue;
      slot=p;break
     }
     lake={...slot,kind:'lakeMirror',life:1.52,max:1.52,color,owner:o,echo:!!echo};
     this.hazards.push(lake);this.ring(slot,color,33,.23)
    }
    let reach=Infinity;
    // A nearer foe at the player's back must not pull the convergence
    // point away from the aimed target.
    const dx=Math.cos(a),dy=Math.sin(a);
    for(const e of this.enemies){
     if(e.hp<=0||e.shielded)continue;
     const x=e.x-pos.x,y=e.y-pos.y,d=x*dx+y*dy;
     if(d>0&&d<reach&&Math.abs(x*dy-y*dx)<e.r+8&&this.sight(pos,e,5))reach=d
    }
    let aim=archivePoint(pos,a,Math.min(969,reach===Infinity?330:reach));
    if(!this.sight(lake,aim,5))aim=this.nearest(lake,969,null,true)||aim;
    lake.a=dist(lake,aim)>4?angle(lake,aim):a;lake.last=this.time;
    b=fire(a,1.04,5,1.7);b.mirror=-1;b.pierce++;
    b=fire(lake.a,1.04,5,1.7,lake);b.mirror=1;b.pierce++;
    break
   }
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
   case 43:b=fire(a,1.09,11,1.92);b.pierce+=18;b.geyser=0;break;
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
  if(b.w===33){
   if(!b.back){
    // A tiny minimum flight keeps a tap useful at point-blank range.
    if(!b.echo&&this.buffer.held&&this.held.id===33)b.manualRecall=true;
    if(!b.echo&&(this.held.id!==33||b.manualRecall&&!this.buffer.held))b.recalled=true;
    if(b.t>=.15&&(b.recalled||b.fanShot?.recall<=b.t)){
     b.timeOut=0;
     if(b.recalled&&b.fanShot)b.fanShot.recall=b.t
    }
   }else if(!b.echo&&!b.folded){
    for(const q of this.bullets){
     if(q.friend||q.life<=0||dist(b,q)>18+q.r||!this.sight(b,q))continue;
     q.life=0;b.folded=true;this.ring(b,'#ffb6b6',32,.18);this.sparks(b,b.color,5);
     this.sound('edge');break
    }
   }
  }
  // A record can hit the same foe after it rebounds. Elapsed time
  // alone never resets the contacts while it crosses a large target.
  if(b.w===43&&(b.geyser-=dt)<=0){
   b.geyser=.173;
   this.mark(b,'surf',69*this.area,.17,b.color,q=>{
    this.ring(q,b.color,q.r,.36,'whaleBreak');
    for(let e of this.foes)if(dist(e,q)<q.r+e.r)this.damage(e,b.dmg*.43,false,q,false,b);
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
    b.stopper=false;
    const shots=[];
    if(!b.echo){
     for(const q of this.bullets){
      if(q.friend||q.life<=0||q.still>0||dist(q,e)>=194||!this.sight(e,q))continue;
      q.still=.84;
      if(shots.length<4)shots.push(q)
     }
     // If a sword, skill or trap consumed a frozen shot in the meantime,
     // it must never be resurrected by the clock.
     this.mark(e,'rewind',194,.54,b.color,f=>{
      let count=0;
      for(const q of shots){
       if(q.friend||q.life<=0||!this.bullets.includes(q))continue;
       Object.assign(q,{friend:true,w:-4,tracer:35,stopper:true,dmg:b.dmg*.55,r:5,fragment:true,life:1.3,still:0,
        a:q.a+Math.PI,s:492,color:'#ffe593',ignore:[],bounce:0,pierce:0,seek:false});
       this.link(f,q,b.color);this.sparks(q,b.color,4);count++
      }
      if(count)this.sound('riposte')
     },{shots})
    }
    this.ring(e,'#ffe5ac',194,.38,'rewindHands');Detonation.sound(this,e,80,'clock',b);
    for(let q of this.foes)if(q.needles){
     this.damage(q,q.needles*b.dmg*.81,false,b);q.needles=0;this.sparks(q,b.color)
    }
   }
  }
  if(k===39){
   this.ring(e,'#fa81e7',101,.35,'equalizer');
   for(let other of this.foes)if(dist(other,e)<102+other.r)this.damage(other,b.dmg*.68,false,b)
  }
  if(k===44){
   if(b.face%2){
    this.chain(e,b.dmg,b);this.boltLink({x:e.x+32,y:T},e,0,'#fe7eff');this.damage(e,b.dmg*.31,false,null,false,b)
   }else this.explode(e,b.dmg*.53,83,true,b);
   if(b.face===6&&!b.repeat){
    const v=this.bullet(b,b.a+.45,638,b.dmg*.81,7,'#ffe26e',44,true,1.27);v.echo=b.echo;v.seek=v.hunt=v.repeat=true;v.face=1+Math.floor(Math.random()*6)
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
    b.tracer=38;b.fragment=b.hunt=b.seek=true;this.sparks(f,'#ffe4a0',2)
   }
  }
 }
}
