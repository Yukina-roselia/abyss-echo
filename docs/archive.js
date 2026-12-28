'use strict';
// Stable IDs keep previously saved gear intact. The combat model pays mana
// once per trigger. Echoes and the extra shots below reuse that paid attack.
const ARCHIVE=[
 ['矿工短镐',0,24,.32,0,'blade',1,524,'近身碎箱，崩出三块矿石。挥镐也会掷出石片。','#f8bd73'],
 ['发条弹弓',0,69,.21,0,'sling',1,738,'松手发射钢珠。拉满弦后可贯穿并反弹两次。','#fbe58a'],
 ['盐汽手枪',0,15,.27,1,'bubble',1,457,'盐泡越飞越大，破裂时溅射附近敌人。','#79edff'],
 ['巡夜短弩',0,29,.49,2,'flarebow',1,746,'弩箭照亮落点。命中光圈里的敌人会追加一道闪光。','#ffdd76'],
 ['竹节棍',1,30,.45,0,'blade',2,561,'起手横扫，再从身前打出第二段贯穿劲风。','#a7ee77'],
 ['磁轨钓竿',1,35,.61,4,'hook',1,720,'钩中后把小怪拖向自己，收线时再电击一次。','#63ecff'],
 ['松果雷管',1,35,.82,6,'pine',1,514,'命中后依次炸开两侧，再引爆中央的松果芯。','#ffab65'],
 ['驱魂铃',1,33,.37,3,'bell',1,484,'音波向外扩散，第三声铃在沿途震散敌弹。','#ffdc91'],
 ['蛇骨鞭',2,40,.45,0,'blade',1,623,'鞭刃贯穿并施毒。叠到三层会引爆毒液。','#beef60'],
 ['花雨竹筒',2,41,.66,6,'firework',1,626,'火箭炸出一圈花雨，每第三发再点燃一轮焰火。','#ff8078'],
 ['弧光剪',2,35,.48,0,'blade',2,665,'双刃斜向交叉，同时剪中同一目标会追加电击。','#79f8ea'],
 ['冰川喷壶',2,13,.145,2,'glacier',1,652,'喷水使敌人减速。每第三股水柱贯穿并冻结已减速的敌人。','#71dcff'],
 ['雷兽战鼓',3,64,.61,0,'blade',1,702,'鼓槌震出电弧，第三击召下连锁雷霆。','#b5a2ff'],
 ['砂瀑沙漏',3,49,.78,8,'hourglass',1,627,'掷出砂核，落点卷起两秒沙暴，把敌人旋向中心。','#ffcc7f'],
 ['折跃棋盘',3,62,.48,5,'chess',1,813,'兵向前连击，车直线贯穿，马折跃到侧翼突袭。','#cba4ff'],
 ['四季枝杖',4,65,.42,6,'seasons',1,693,'春抽芽、夏燃烧、秋卷叶、冬冻结，四季依次轮转。','#a0fa8f'],
 ['极夜鸦群',4,32,.45,5,'ravens',3,586,'群鸦分路追猎，击中同一目标三次后黑羽迸裂。','#c2a4ff'],
 ['鎏金飞剑',4,54,.4,0,'blade',1,826,'斩敌并御剑穿刺。第三斩召回一列飞剑追击。','#ffde69'],
 ['无相罗盘',5,72,.57,8,'compass',1,762,'金木水火土轮转布阵。两阵相交时触发五行共鸣。','#ffd99f'],
 ['末星列车',5,139,1.11,15,'locomotive',4,803,'车头撞开敌阵，三节车厢沿轨追击。车尾喷汽消弹。','#ff8958']
];
for(const [index,[name,q,dmg,delay,mana,kind,count,speed,desc,color]] of ARCHIVE.entries()){
 const id=50+index;
 GUNS[id]={name,id,q,dmg,delay,mana,kind,count,speed,desc,color,mag:kind!=='blade'}
}
GUNS[51].charge=.7;
for(const [id,reach,half,hold,voice] of [
 [50,88,1.23,.119,'pickaxe'],[54,107,1.53,.16,'bamboo'],[58,146,1.38,.16,'whip'],
 [60,109,1.29,.15,'shears'],[62,128,1.46,.193,'thunderdrum'],[67,121,1.72,.145,'goldblade']
])BLADES[id]={reach,half,hold,color:GUNS[id].color,voice};
const SEASON_COLORS=['#abf575','#ff945c','#ffd85b','#88dbff'];
const SEAL_COLORS=['#ffe785','#a1ef78','#69dcff','#ff916f','#dfb086'];
const archivePoint=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});

class Archive extends Relics{
 // Remember which crates were intact before the normal blade damage. A
 // powered-up swing can destroy one immediately, but should still scatter ore.
 slash(o,a,reach,dmg,echo,all,id,...args){
  if(id!==50)return super.slash(o,a,reach,dmg,echo,all,id,...args);
  const crates=this.blocks.filter(q=>q.box&&q.hp>0);
  super.slash(o,a,reach,dmg,echo,all,id,...args);
  const s=this.blades.at(-1);
  for(const q of crates){
   if(!this.withinBlade(s,q,14))continue;
   if(q.hp>0)this.breakBox(q,q.hp);
   for(let j=-1;j<=1;j++)this.shard(q,a+j*.47,dmg*.74,s.color,echo)
  }
 }
 // Fragments must never retrigger the parent weapon or count as a paid shot.
 shard(o,a,dmg,color,echo,life=.84){
  const f=this.bullet(o,a,506,dmg,4,color,-4,true,life);
  f.fragment=true;f.echo=echo;return f
 }
 // Each field has a hard cap. A long echo replay cannot fill the room forever.
 archiveField(p,kind,r,life,b,limit,extra={}){
  const prior=this.hazards.filter(f=>f.life>0&&f.kind===kind);
  if(prior.length>=limit)prior[0].life=0;
  const field={x:p.x,y:p.y,kind,r,life,max:life,cd:0,color:b.color,dmg:b.dmg,...extra};
  this.hazards.push(field);return field
 }
 fireRelic(o,a,id,dmg,crit,echo,third,alt=false,power=0){
  if(id<50)return super.fireRelic(o,a,id,dmg,crit,echo,third,alt,power);
  const w=GUNS[id],pos={x:o.x,y:o.y},color=echo?'#6ffdfd':w.color;
  const fire=(dir,mul=1,r=5,life=2,from=pos)=>{
   const b=this.bullet(from,dir,w.speed,dmg*mul,r,color,id,true,life);
   b.echo=echo;b.crit=crit;b.origin=pos;b.third=third;b.t=0;return b
  };
  // Record the actual element even if a replay starts midway through a
  // cycle. The bonus barrel and reverse shot reuse it without advancing.
  const cycle=n=>{
   const shot=echo==='replay'?o.rec?.[o.idx]?.shot:this.frame?.shot;
   if(echo&&shot?.id===id&&shot.phase!=null)return shot.phase;
   const key='cycle'+id,owner=o===this.p?this.buffs:o;
   const count=owner[key]||0;
   if(echo===true)return Math.max(0,count-1)%n;
   if(!echo&&shot?.id===id)shot.phase=count%n;
   owner[key]=count+1;return count%n
  };
  const sidePoint=(side,r)=>{
   const q=archivePoint(pos,a+side*Math.PI/2,r);
   return q.x>L+9&&q.x<R-9&&q.y>T+9&&q.y<B-9&&this.sight(pos,q,7)?q:pos
  };
  let b;
  switch(id){
   case 50:fire(a,.98,6,.83);break;
   case 51:
    b=fire(a,1,4+power*4);b.power=power;b.s*=.74+.36*power;
    if(power>.99){b.pierce+=5;b.bounce+=2;this.ring(pos,color,42,.22)}break;
   case 52:b=fire(a,1,4,1.35);break;
   case 53:fire(a,1,5);break;
   case 54:
    b=fire(a,.54,6,.77);b.stage=0;
    this.after(.13,()=>{
     const source={x:o.x,y:o.y};
     const wave=fire(a,.86,10,1,source);wave.stage=1;wave.pierce+=4;
     this.ring(source,color,87,.2,'slash',a)
    });break;
   case 55:b=fire(a,1,7,1.32);b.bounce=b.pierce=0;break;
   case 56:b=fire(a,1,7,1.08);b.bounce=b.pierce=0;break;
   case 57:b=fire(a,third?1.24:1,7,1.66);b.pierce+=8;break;
   case 58:b=fire(a,.85,8,.88);b.pierce+=4;break;
   case 59:b=fire(a,1,6,1.14);b.pierce=0;break;
   case 60:{
    const goal=this.nearest(pos,980,null,true);
    const crossing=archivePoint(pos,a,goal?dist(pos,goal):224),pair=new Set();
    for(const side of [-1,1]){
     const p=sidePoint(side,34);
     b=fire(angle(p,crossing),.64,6,1.68,p);b.side=side;b.pair=pair;b.pierce++
    }
    break
   }
   case 61:
    b=fire(a,third?1.82:1,third?9:6,1.34);
    if(third)b.pierce+=8;break;
   case 62:
    b=fire(a,1.09,8);b.pierce+=3;break;
   case 63:
    b=fire(a,1,8,1.26);b.pierce=b.bounce=0;break;
   case 64:{
    const piece=cycle(3);
    let start=pos,dir=a;
    if(piece===2){
     // The knight leaves the board, then re-enters behind its target. Never
     // spawn inside a pillar or outside the playable bounds.
     const e=this.nearest(pos,890,null,true);
     if(e&&Math.cos(angle(pos,e)-a)>.94){
      for(const side of [1,-1]){
       const v=archivePoint(e,a+side*1.12,98);
       if(v.x<L+9||v.x>R-9||v.y<T+9||v.y>B-9||!this.sight(v,e,7))continue;
       start=v;dir=angle(start,e);this.link(pos,v,color);this.ring(v,color,42,.25);break
      }
     }
    }
    b=fire(dir,[.87,1.22,1.39][piece],7,1.74,start);b.piece=piece;
    if(piece===1)b.pierce+=12;
    if(piece===0)this.after(.113,()=>{const v=fire(a,.47,5,1.7);v.piece=0});
    break
   }
   case 65:
    b=fire(a,1,7);b.season=cycle(4);b.color=SEASON_COLORS[b.season];
    if(b.season===2)b.pierce+=6;break;
   case 66:
    for(const wing of [-1,0,1]){
     b=fire(a+wing*.7,.86,5,1.92);b.wing=wing;b.seek=b.hunt=true
    }
    break;
   case 67:
    b=fire(a,.88,7);b.pierce+=7;b.royal=false;
    if(third)for(const j of [-1,0,1]){
     const source=sidePoint(j,58);
     this.after(.16+j*.065,()=>{
      const e=this.nearest(source,1010,null,true);
      const v=fire(e?angle(source,e):a,.68,6,1.61,source);
      v.seek=v.hunt=v.royal=true;v.pierce++;this.ring(source,color,26,.22)
     })
    }
    break;
   case 68:
    b=fire(a,1,9,1.38);b.element=cycle(5);b.color=SEAL_COLORS[b.element];
    b.bounce=b.pierce=0;break;
   case 69:
    for(let car=0;car<4;car++){
     const launch=()=>{
      const v=fire(a,car?.418:1,car?11:14,1.76);
      v.car=car;v.pierce+=24;v.bounce=0;
      this.ring(pos,car===3?'#f7fffd':color,car?26:49,.24)
     };
     if(car)this.after(car*.086,launch);else launch()
    }
    break
  }
  if(this.perks.twin)for(const sign of [-1,1])this.shard(pos,a+sign*.18,dmg*.33,color,echo,1.6)
 }
 relicTick(b,dt){
  if(b.w<50)return super.relicTick(b,dt);
  b.t+=dt;
  if(b.w===52)b.r=Math.min(12,4+b.t*10);
  if(b.w===57){
   b.r=Math.min(b.third?32:16,7+b.t*45);
   if(b.third)this.erase(b,b.r)
  }
  if(b.w===66&&b.t<.121)b.a+=b.wing*dt*7.1;
  if(b.w===69){
   if(b.car===3)this.erase(b,31);
   if(!b.car&&(b.wake==null||b.t>=b.wake)){
    b.wake=b.t+.078;
    this.link(archivePoint(b,b.a,-42),b,'#ffcc78','laser');
    this.sparks(b,'#fff4e2',3,65)
   }
  }
 }
 relicHit(e,b){
  if(b.w<50)return super.relicHit(e,b);
  if(b.blade)return;
  const d=b.dmg,c=b.color;
  switch(b.w){
   case 53:
    if(this.hazards.some(f=>f.kind==='beacon'&&f.life>0&&dist(f,e)<f.r+e.r)){
     this.link({x:e.x,y:e.y-44},e,c,'laser');this.damage(e,d*.36,false,b)
    }
    break;
   case 55:
    if(e.hp<=0)break;
    this.link(b.origin,e,c);
    this.archiveField(e,'hookline',13,.31,b,5,{target:e,start:b.origin});
    break;
   case 58:{
    if(e.hp<=0)break;
    let poison=this.hazards.find(f=>f.kind==='venom'&&f.target===e&&f.life>0);
    if(!poison)poison=this.archiveField(e,'venom',e.r+4,2,b,16,{target:e,doses:0});
    poison.doses++;poison.life=poison.max;
    if(poison.doses===3){
     poison.life=0;
     this.ring(e,c,74,.25);this.sparks(e,c);
     for(const t of this.foes)if(dist(t,e)<74+t.r)this.damage(t,d*.99,false,e)
    }
    break
   }
   case 60:
    if(b.pair.has(e)){
     this.link(archivePoint(e,b.a+1.57,42),archivePoint(e,b.a-1.57,42),c);
     this.damage(e,d*.54,false,b);this.sparks(e,c,6)
    }else b.pair.add(e);
    break;
   case 61:
    if(b.third&&e.slow>0)this.freeze(e);else e.slow=Math.max(e.slow,1);
    break;
   case 62:
    if(b.third){
     this.mark(e,'drum',74*this.area,.17,c,p=>{
      this.link({x:p.x,y:p.y-175},p,c,'laser');this.ring(p,c,p.r,.24);
      for(const q of this.foes)if(dist(q,p)<q.r+p.r)this.damage(q,d*1.31,false,p);
      this.chain(p,d*.49)
     })
    }
    break;
   case 65:
    switch(b.season){
     case 0:
      for(const j of [-1,1]){
       const bud=this.shard(e,b.a+j*.92,d*.28,c,b.echo,1.3);
       bud.ignore.push(e);bud.seek=bud.hunt=true
      }
      this.damage(e,d*.21,false,b);break;
     case 1:e.fire=2.1;e.fireD=Math.max(e.fireD||0,d*.13);break;
     case 2:
      this.ring(e,c,97,.28,'spin',b.a);
      for(const q of this.foes)if(dist(e,q)<q.r+97)this.damage(q,d*.32,false,b);
      break;
     case 3:this.freeze(e);this.damage(e,d*.23,false,b);break
    }
    break;
   case 66:
    e.plumes=(e.plumes||0)+1;
    if(e.plumes>=3){
     e.plumes=0;this.ring(e,c,72,.18,'spin',b.a);
     for(const q of this.foes)if(dist(q,e)<q.r+72)this.damage(q,d*.63,false,b)
    }
    break;
   case 69:
    if(!b.car&&!e.dummy&&!e.boss){
     const k=e.elite?91:258;e.kx+=Math.cos(b.a)*k;e.ky+=Math.sin(b.a)*k
    }
    break
  }
 }
 relicEnd(b){
  if(b.w<50)return super.relicEnd(b);
  if(this.room.clear)return;
  const pos={x:clamp(b.x,L+7,R-7),y:clamp(b.y,T+7,B-7)},d=b.dmg,c=b.color;
  switch(b.w){
   case 52:{
    const r=(36+b.r*3)*this.area;
    this.ring(pos,c,r,.22);this.sparks(pos,c,5);
    for(const e of this.foes)if(dist(e,pos)<e.r+r)this.damage(e,d*.42,false,pos);
    break
   }
   case 53:this.archiveField(pos,'beacon',93,2,b,2);break;
   case 56:
    for(const j of [-1,1,0]){
     const p=archivePoint(pos,b.a+Math.PI/2,j*52),r=j?50:85;
     this.mark(p,'pinecone',r*this.area,j<0?.09:j>0?.22:.35,c,q=>this.explode(q,d*(j?.39:.67),r))
    }
    break;
   case 59:{
    this.explode(pos,d*.62,79);
    for(let j=0;j<8;j++){
     const f=this.shard(pos,b.a+j*TAU/8,d*.31,j%2?'#ffd775':c,b.echo,.48);
     f.ignore=b.ignore.slice()
    }
    if(b.third)this.mark(pos,'blossom',99*this.area,.26,c,q=>this.explode(q,d*.82,99));
    break
   }
   case 63:this.archiveField(pos,'duststorm',107*this.area,2,b,3);break;
   case 68:{
    const f=this.archiveField(pos,'seal',96*this.area,1.45,b,4,{element:b.element});
    const pair=this.hazards.find(q=>q.kind==='seal'&&q.life>0&&q.element!==f.element&&dist(q,f)<q.r+f.r);
    if(pair){
     this.link(pair,f,c);this.ring(f,c,f.r,.23,'spin',b.a);
     for(const e of this.foes)if(dist(f,e)<e.r+f.r&&dist(pair,e)<e.r+pair.r)this.damage(e,d*.46,false,pos)
    }
    break
   }
  }
 }
 relicFields(dt){
  super.relicFields(dt);
  for(const f of this.hazards){
   if(f.life<=0)continue;
   if(f.kind==='hookline'||f.kind==='venom'){
    const e=f.target;
    if(e.hp<=0||e.shielded){f.life=0;continue}
    f.x=e.x;f.y=e.y;
    if(f.kind==='hookline'){
     if(!e.boss&&!e.elite&&!e.dummy&&dist(e,f.start)>49){
      const a=angle(e,f.start);this.move(e,Math.cos(a)*dt*365,Math.sin(a)*dt*365)
     }
     if((f.cd-=dt)<=0){this.link(f.start,e,f.color);f.cd=.09}
     if(f.life<=dt){this.ring(e,f.color,46,.18);this.damage(e,f.dmg*.68,false,f.start)}
    }else if((f.cd-=dt)<=0){
     f.cd=.31;this.sparks(e,f.color,2);this.damage(e,f.dmg*.13*f.doses,false,null,true)
    }
   }else if(f.kind==='duststorm'){
    const hit=(f.cd-=dt)<=0;
    if(hit){f.cd=.25;this.ring(f,f.color,f.r*.92,.32,'spin',this.time*8)}
    for(const e of this.enemies){
     if(e.hp<=0||e.shielded||dist(e,f)>=e.r+f.r)continue;
     if(!e.boss&&!e.elite&&!e.dummy&&dist(e,f)>23){
      const a=angle(e,f)+.85;this.move(e,Math.cos(a)*dt*152,Math.sin(a)*dt*152)
     }
     if(hit)this.damage(e,f.dmg*.197,false,null,true)
    }
   }else if(f.kind==='seal'&&(f.cd-=dt)<=0){
    f.cd=.36;
    const z=f.element;
    this.ring(f,f.color,f.r,.31,'spin',this.time*4);
    if(z===4)this.erase(f,f.r*.83);
    for(const e of this.foes){
     if(dist(e,f)>=e.r+f.r)continue;
     if(z===0)this.link(archivePoint(e,Math.PI*1.5,61),e,f.color,'laser');
     if(z===1&&!e.boss&&!e.elite)e.ice=Math.max(e.ice,.22);
     if(z===2)e.slow=Math.max(e.slow,.76);
     if(z===3){e.fire=1.23;e.fireD=Math.max(e.fireD||0,f.dmg*.081)}
     this.damage(e,f.dmg*(z===0?.253:.178),false,null,true)
    }
   }
  }
 }
}
