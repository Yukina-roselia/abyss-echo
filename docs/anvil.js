'use strict';
// Hero arts for physical melee weapons. Use the real stance's socket, draw
// and aim. Nothing here calls attack() or proc() on behalf of a second hit.
const Anvil=(()=>{
 // The two entries for a move describe a released charge and a quick stroke.
 const book=[
  null,
  [3,'碎金铸雨','决斗留下六枚弹壳。挥击将现有弹壳全部扫向落点，沿路拦弹。','走位留壳再挥击',
   '逐金飞弹','决斗边走边留弹壳。每次挥击把至多三枚弹壳弹向刀尖，沿路拦弹。','挥刀弹出空壳'],
  [2.35,'追风倒卷','突进后出手，沿来路折返斩弹，拖拽沿线小怪至落点。','松手回斩拉怪',
   '折风双切','突进后连挥两次，刀尖与上一落点连线，沿线斩弹拖拽小怪。','连挥两刀画线'],
  [4,'并翼回天','前两击各掷两把剑影，去程穿敌，回程追你并拦弹。','放剑后走位',
   '飞梭回天','前四击各甩出一道穿敌剑影。走位改变回程，沿途拦弹。','出刀后走位'],
  [4,'移冰换阵','前两击让冰阵从落点向前滑行，推走冻住的小怪。蓄力决定距离。','松手推动冰阵',
   '引雪随刃','前四击将冰阵向刀尖牵引一段，带动被冻住的小怪。','挥刀牵引冰阵'],
  [3.4,'碎晶长堤','首击在落点横起冰墙，蓄得越久越宽。冻停四弹，减速穿墙小怪。','放手筑冰墙',
   '冰棱折墙','两次挥击各在前方留下冰棱，合计冻停四弹，减速穿墙小怪。','连挥铺冰棱'],
  [6,'双塔钉阵','前两击把炮台移到落点两侧，重排拦弹线。需留出空地。','松手重排炮台',
   '交替布防','前四击左右交替移动一座炮台，另一座留守。避开掩体布线。','挥刀移动一塔'],
  [3,'飞掷磁极','首击把磁极钉在落点，在身外再捕获至多三发敌弹追击。','松手投出磁极',
   '引磁折返','前两击各拉出一段磁轨，把穿过的至多三发敌弹转作追踪弹。','挥击铺磁轨'],
  [1.5,'钉地引雨','在箭雨落完前松手，剩余箭雨全落在第一击的落点。','松手改落点',
   '叶雨行迹','前两击用刀尖定点，让余下的箭雨沿两点间的路线扫过。','两击画出箭路'],
  [6,'逆风开道','前两击向前吹出风道，将途经的敌弹往两旁拨开。','松手吹开来弹',
   '剪叶偏风','前四击劈出短风道，将途经的敌弹往两旁拨开。','挥刀拨开来弹'],
  [2.6,'借力抛山','首击把聚来的至多三名小怪沿瞄准方向抛出，蓄力可抛得更远。','瞄准抛出敌群',
   '勾魂抛刃','前两击各将吸到身边的一名小怪沿出刀方向挑飞。','挥刀挑飞近敌'],
  [2.5,'锁魂锚钉','首击以落点为锚，拖住附近至多三名带咒印的小怪直至处刑。','落锚牵住咒敌',
   '牵魂丝结','前三击各将一名带咒印的小怪系在刀尖落点，直到处刑。','挥刀系住咒敌'],
  [3,'辉壁前移','首击在落点架盾拦弹。挡弹后再挥击，可花费反震蓄能把盾震成飞片。','先架盾再砸碎',
   '列盾护翼','挥刀布下至多两面侧盾。挡弹后再挥，把反震蓄能换成飞片。','挡弹再挥碎盾'],
  [2.6,'震脉断层','重踏后首击从落点向前逐段裂地，蓄力越久裂得越远，挑飞小怪。','松手定向裂地',
   '交错地脉','重踏后两次挥击各劈出一道地裂，换方向挑飞两侧小怪。','换向连劈两次'],
  [3.8,'星桥移步','首击把施法点和落点连成星门。在门旁朝另一端闪避可穿行一次。','落锚后顺线闪避',
   '双斩织门','前两击标出星门，落点重叠则从脚下起门。顺着连线闪避可穿行一次。','两刀后顺线闪避'],
  [1.72,'彗星破阵','提前取下至多四颗护身星体，绕落点拦弹再追敌。蓄得越久取下越多。','松手放出星体',
   '弹星连拍','每击把两颗剩余星体拨到刀尖，在原地旋转拦弹后追敌。','挥刀弹出星体']
 ];
 const match=w=>!!w&&!w.mag;
 function recipe(id,w){
  const v=book[id];if(!v||!match(w))return null;
  const i=w.charge?1:4;
  return {name:v[i],desc:v[i+1],cue:v[i+2],span:v[0]}
 }
 const pos=({x,y})=>({x,y}),along=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
 const mix=(p,q,t)=>({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t});
 const inside=(p,d)=>p.x>=L+d&&p.x<=R-d&&p.y>=T+d&&p.y<=B-d;
 // Falling weapons and gates need an actual floor. Flying edges can cross pits.
 function reach(r,p,a,l,d=2,ground=false){
  const valid=q=>inside(q,d)&&r.sight(p,q,d,!ground);
  const end=along(p,a,l);
  if(valid(end))return end;
  let lo=0,hi=l;
  for(let n=0;n<8;n++){
   const m=(lo+hi)/2;if(valid(along(p,a,m)))lo=m;else hi=m
  }
  return along(p,a,lo)
 }
 function tip(r,s,shot){
  const id=s.w.id;
  // The live stance was just sampled. A combo slash or a recorded copy
  // has no authority to choose a landing point.
  const blade=r.blades.findLast(b=>b.stance&&b.id===id&&!b.echo&&b.o===r.p&&b.start===r.time);
  const len=blade?.draw?.reach??blade?.lock??Stances.autoReach(id)*r.area;
  return reach(r,r.p,shot.a,len,s.id===14?r.p.r:s.id===15?8:4,true)
 }
 function segment(p,q,f){
  f.x=p.x;f.y=p.y;f.a=angle(p,q);f.len=dist(p,q);return f
 }
 function fx(r,s,type,p,q,life){
  const f=segment(p,q,{kind:'anvil',type,life,max:life});
  r.effects.push(f);return f
 }
 function field(r,s,type,p,q,life,width){
  const f=fx(r,s,type,p,q,Math.max(.01,Math.min(life,s.end-r.time)));
  f.width=width;f.until=r.time+f.life;
  s.fields.push(f);return f
 }
 function touches(r,f,b){
  const dx=b.x-f.x,dy=b.y-f.y,c=Math.cos(f.a),v=Math.sin(f.a);
  const x=clamp(dx*c+dy*v,0,f.len),w=f.width+b.r;
  return (dx-c*x)**2+(dy-v*x)**2<w*w&&r.sight({x:f.x+c*x,y:f.y+v*x},b,0)
 }
 function small(e){return !e.boss&&!e.elite&&!e.dummy}
 function cast(r,s){
  s.heavy=!!s.w.charge;s.last=pos(r.p);s.fields=[];s.seen=new Set();s.drawn=!!r.windup?.held;
  s.left=(s.heavy?[0,6,1,2,2,1,2,1,1,2,1,1,1,1,1,9]:[0,6,2,4,4,2,4,2,2,4,2,3,2,2,2,9])[s.id];
  s.quota=s.id===12?2:s.id===5?4:s.id===9?8:3
 }
 // Move real turrets, including their firing origin and wire endpoints, never
 // reset either cooldown or let a turret cross cover or land on a pit.
 function relocate(r,s,q,a){
  const wire=r.buffs.fireline;
  if(!wire||wire.a.life<=0||wire.b.life<=0)return false;
  const {a:u,b:v}=wire,side=s.left%2,paired=s.heavy;
  const valid=(old,p)=>inside(p,13)&&r.sight(r.p,p,8,false)&&r.sight(old,p,8,false)&&!r.collision(p.x,p.y,12);
  for(const h of [74,53,32,21]){
   const l=paired||!side?along(q,a-Math.PI/2,h):u;
   const m=paired||side?along(q,a+Math.PI/2,h):v;
   if(dist(l,m)<30||!r.sight(l,m,2)||l!==u&&!valid(u,l)||m!==v&&!valid(v,m))continue;
   for(const [o,p] of [[u,l],[v,m]])if(o!==p){fx(r,s,'rail',o,p,.39);Object.assign(o,p)}
   r.sound('morph');return true
  }
  return false
 }
 const occupied=(r,q,d,rain=false)=>r.enemies.some(e=>e.hp>0&&!e.shielded&&dist(q,e)<d+(rain?e.r:0)&&r.sight(q,e));
 function rain(r,s){
  if(!s.to)return null;
  const q=s.from?mix(s.from,s.to,clamp((r.time-s.turn+.16)/Math.max(.16,s.start+1.44-s.turn),0,1)):s.to;
  return s.autoRain&&!occupied(r,q,107*r.area,true)?null:q
 }
 // One casing per successful duel shot. Firing from several positions
 // yields a fan, while standing still funnels all six into a single lane.
 function duel(r,s){
  const target=r.nearest(r.p,1300,null,true);
  if(target){
   const n=s.fields.length,a=angle(r.p,target)+(n%2?1:-1)*(1.8+(n%3)*.32);
   const q=reach(r,r.p,a,24+n%3*6,2,true);
   field(r,s,'case',q,q,s.span,0).a=a
  }
  return target
 }
 function sweep(r,s,q){
  const shells=s.fields.filter(f=>f.life>0).slice(0,s.heavy?6:3);
  s.left+=1-shells.length;
  for(const f of shells){
   f.life=0;
   const end=reach(r,f,angle(f,q),dist(f,q)+73);
   const line=fx(r,s,'salvage',f,end,.25);line.width=9;
   r.after(.088,()=>{
    const b=s.quota&&r.bullets.find(b=>!b.friend&&b.life>0&&touches(r,line,b));
    if(b){s.quota--;b.life=0;r.sparks(b,'#ffdb72',3)}
    const e=r.foes.find(e=>touches(r,line,e));if(e)r.damage(e,6*r.bonus,false,f)
   })
  }
  if(shells.length)r.sound('trace')
 }
 function glide(r,s,dt){
  const v=s.glide,z=r.buffs.winter;
  if(!z||r.time>=v.end){s.glide=null;return}
  const prev=pos(z);
  Object.assign(z,mix(v.from,v.to,clamp((r.time-v.start+dt)/.65,0,1)));
  const dx=z.x-prev.x,dy=z.y-prev.y;
  for(const e of r.foes)if(small(e)&&e.ice>0&&dist(e,prev)<z.r&&r.sight(prev,e))
   r.move(e,dx,dy,flyingFoe(e.id))
 }
 // Cracking the shield spends some of the delayed quake's bank. Keep the
 // original wall, and never trigger more than one shard hit per enemy.
 function shatter(r,s,a){
  const power=Math.min(3,r.buffs.banked);
  r.buffs.banked-=power;s.active=false;
  for(const f of s.fields){
   if(f.life<=0)continue;
   f.life=0;
   for(let i=-1;i<=1;i++){
    const p=along(f,f.a,f.len*(.5+i*.35)),dir=a+i*.19;
    const end=reach(r,p,dir,116+47*power);
    const part=fx(r,s,'plate',p,end,.32);part.width=19;
    r.after(.109,()=>{
     for(const e of r.foes)if(!s.seen.has(e)&&touches(r,part,e)){
      s.seen.add(e);r.damage(e,(14+9*power)*r.bonus,false,p);
      if(small(e)){e.kx+=305*Math.cos(dir);e.ky+=305*Math.sin(dir)}
     }
    })
   }
  }
  r.sound('fistRock')
 }
 function throwStars(r,s,q,group,a){
  for(let i=0;i<group.length;i++){
   const delay=Math.min(.24+.062*i,Math.max(.01,s.end-r.time-.02));
   fx(r,s,'star',group[i],q,.14);
   const orb=field(r,s,'satellite',q,q,delay,13);
   orb.center=q;orb.base=a+TAU*i/group.length;
   r.after(delay,()=>{
    const e=r.nearest(orb,1600,null,true);
    const b=r.bullet(orb,e?angle(orb,e):a,543,37*r.bonus,7,'#c7acff',-7,true,1.9);
    b.fragment=b.hunt=b.seek=true;b.bounce=b.pierce=orb.life=0
   })
  }
  r.sound('comet')
 }
 function attack(r,s,shot){
  if(s.id===12&&s.fields.some(f=>f.life>0)&&r.buffs.banked>0){shatter(r,s,shot.a);return}
  if(!s.left)return;
  const h=s.heavy,p=pos(r.p),a=shot.a,u=h?shot.power:0,q=tip(r,s,shot),k=r.buffs;
  // A full draw can outlast the target's stay. Hands-free fire leaves
  // spell targeting alone on a whiff, but a player may aim at empty floor.
  const auto=shot.assisted&&!r.buffer.held&&!s.drawn;
  if(auto&&(s.id===4&&!occupied(r,q,157*r.area)||s.id===8&&!occupied(r,q,107*r.area,true)))return;
  const cross=(type,half,life,width)=>field(r,s,type,reach(r,q,a-Math.PI/2,half),reach(r,q,a+Math.PI/2,half),life,width);
  s.left--;
  switch(s.id){
   case 1:sweep(r,s,q);break;
   case 2:{
    const back=reach(r,q,angle(q,s.last),Math.min(385,dist(q,s.last)));
    const line=fx(r,s,'slash',q,back,.31);line.width=h?20:13;
    r.after(.105,()=>{
     for(const e of r.foes)if(!s.seen.has(e)&&touches(r,line,e)){
      s.seen.add(e);r.damage(e,38*r.bonus,false,q);
      if(small(e)){const dir=angle(e,q);e.kx+=373*Math.cos(dir);e.ky+=373*Math.sin(dir)}
     }
     for(const b of r.bullets)if(s.quota&&!b.friend&&b.life>0&&touches(r,line,b)){
      s.quota--;b.life=0;r.sparks(b,'#94fff6',4)
     }
     r.sound('edge')
    });
    s.last=q;break
   }
   case 3:{
    for(const j of h?[-1,1]:[0]){
     const from=reach(r,p,a+j*1.2,47),to=reach(r,from,angle(from,q),dist(from,q)+54+64*u);
     const f=field(r,s,'sword',from,to,.53,15);
     f.from=from;f.to=to;f.at=from;f.hits=new Set();f.len=0
    }
    r.sound('sabre');break
   }
   case 4:{
    const z=k.winter;if(!z)break;
    const to=h?reach(r,q,a,74+104*u):reach(r,z,angle(z,q),Math.min(116,dist(z,q)),1);
    if(h)Object.assign(z,q);
    s.glide={from:pos(z),to,start:r.time,end:r.time+.65};
    fx(r,s,'floe',z,to,.56);r.sound('plowIce');break
   }
   case 5:cross('ice',h?63+58*u:51,1.68,11);r.sound('frost');break;
   case 6:
    if(!relocate(r,s,q,a)){s.left++;r.message('此处放不下炮台',.52)}
    break;
   case 7:
    if(h)field(r,s,'magnet',q,q,3,53+u*28);
    else field(r,s,'wire',p,q,1.57,21);
    r.sound('trace');break;
   case 8:
    s.autoRain=auto;s.from=s.to&&r.sight(s.to,q)?s.to:null;s.to=q;s.turn=r.time;
    fx(r,s,'leaves',s.from||p,q,Math.max(.22,s.end-r.time));r.sound('nock');
    s.cue=s.left?'再挥一刀画线':'落箭已引导';
    return;
   case 9:{
    const end=reach(r,p,a,dist(p,q)+73+91*u);
    field(r,s,'gust',p,end,h?1.36:.85,h?47:31);
    r.sound('retrace');break
   }
   case 10:{
    const act=()=>{
     const list=r.foes.filter(e=>small(e)&&!s.seen.has(e)&&dist(e,r.p)<169+e.r&&r.sight(r.p,e))
      .sort((l,m)=>dist(l,r.p)-dist(m,r.p)).slice(0,h?3:1);
     const from=pos(r.p);
     for(const e of list){
      s.seen.add(e);e.launched=r.time+.31;
      e.kx=Math.cos(a)*(530+380*u);e.ky=Math.sin(a)*(530+380*u)
     }
     fx(r,s,'throw',from,reach(r,from,a,146+47*u),.37);r.sound('scythe')
    };
    // Wait for the original two reaps, so a precharged release cannot
    // throw the victims out of the skill's second strike or its heal.
    const wait=s.start+.86-r.time;if(wait>0)r.after(wait,act);else act();
    break
   }
   case 11:{
    const targets=r.foes.filter(e=>e.marked>0&&small(e)&&!s.seen.has(e)&&dist(e,q)<164+e.r&&r.sight(q,e))
     .sort((l,m)=>dist(l,q)-dist(m,q)).slice(0,h?3:1);
    for(const e of targets){
     s.seen.add(e);field(r,s,'thread',q,e,e.marked,0).target=e
    }
    fx(r,s,'knot',p,q,.33);r.sound('scythe');break
   }
   case 12:cross('shield',h?67+54*u:49,3,12);r.sound('trace');break;
   case 13:{
    const end=reach(r,q,a,125+153*u);
    const crack=fx(r,s,'crack',q,end,.54),n=4;
    for(let j=0;j<n;j++)r.after(.065*j,()=>{
     const from=mix(q,end,j/n),to=mix(q,end,(j+1)/n);
     const part=segment(from,to,{width:h?39:26});
     crack.step=j+1;
     for(const e of r.foes)if(!s.seen.has(e)&&touches(r,part,e)){
      s.seen.add(e);if(small(e))e.launched=r.time+.32;
      r.damage(e,39*r.bonus,false,from)
     }
     if(j===0)r.sound('aftershock')
    });
    break
   }
   case 14:{
    if(s.left){s.last=q;fx(r,s,'knot',p,q,.44);break}
    if(!h&&dist(s.last,q)<44)s.last=p;
    const gap=dist(s.last,q);
    if(gap<44||gap>414||!r.sight(s.last,q,r.p.r,false)){
     s.left++;s.last=p;r.message('前方留出一段空地再挥击',.62);break
    }
    s.portal=field(r,s,'gate',s.last,q,4,0);
    s.portal.to=q;s.cue='沿星桥闪避';s.wasDash=r.p.dash>0;
    r.message('星门相连 · 沿线闪避穿行',.96);r.sound('starping');break
   }
   case 15:{
    const stars=k.stars;if(!stars?.length)break;
    // Spend the orbiters furthest from automatic launch. They no longer
    // intercept, and the base skill cannot launch a second copy later.
    const group=stars.splice(-(h?1+Math.floor(u*3.01):2));
    throwStars(r,s,q,group,a);break
   }
  }
  if(!s.left){
   if(!s.fields.length&&!s.glide)s.active=false;
   else s.cue=({3:'走位引剑回身',4:'冰阵滑行',5:'冰墙拦弹',7:'磁极追击',9:'风道偏转',11:'牵魂待决',12:'等盾挡弹'})[s.id]||s.cue
  }
 }
 function flight(r,s,f){
  const t=(r.time-f.until+f.max)/f.max,back=t>=.48;
  const end=back?r.p:f.to,from=back?f.to:f.from;
  const next=mix(from,end,back?clamp((t-.48)/.52,0,1):t/.48);
  if(!r.sight(f.at,next,1)){f.life=0;return}
  segment(f.at,next,f);f.at=next;
  for(const e of r.foes)if(!f.hits.has(e)&&touches(r,f,e)){
   f.hits.add(e);r.damage(e,14*r.bonus,false,f)
  }
 }
 function traverse(r,s,f){
  const p=r.p,from=dist(p,f)<dist(p,f.to)?f:f.to,to=from===f?f.to:f;
  f.near=dist(p,from)<28?(from===f?1:2):0;
  if(p.dash>0&&!s.wasDash&&dist(p,from)<61&&Math.cos(p.dashA-angle(from,to))>.4&&
   r.sight(p,from,p.r,false)&&r.sight(from,to,p.r,false)&&!r.collision(to.x,to.y,p.r)){
   fx(r,s,'star',p,to,.39);Object.assign(p,pos(to));
   r.sound('starping');s.active=false;f.life=0
  }
  s.wasDash=p.dash>0
 }
 function bind(r,f,dt){
  const e=f.target;
  if(!(e.marked>0)||e.shielded||e.hp<=0||!r.sight(f,e)){f.life=0;return}
  if(!e.wait&&!e.burst&&dist(f,e)>30){
   const a=angle(e,f);
   r.move(e,Math.cos(a)*164*dt,Math.sin(a)*164*dt,flyingFoe(e.id))
  }
  segment(f,e,f)
 }
 function guard(r,s,f){
  const type=f.type,shield=type==='shield';
  if(shield&&!(r.buffs.wall>0))return;
  if(type==='ice')for(const e of r.foes)if(small(e)&&!s.seen.has(e)&&touches(r,f,e)){
   s.seen.add(e);e.slow=Math.max(e.slow,.84)
  }
  for(const b of r.bullets){
   if(!s.quota)break;
   if(b.friend||b.life<=0||b.still>0||s.seen.has(b)||!touches(r,f,b))continue;
   // Keep the full-strength original reflection at close range. The bonus
   // budget only pays for catches outside the hero's own field.
   if((shield&&dist(r.p,b)<78+b.r||(type==='magnet'||type==='wire')&&dist(r.p,b)<87)&&r.sight(r.p,b))continue;
   s.seen.add(b);s.quota--;
   if(type==='gust'){
    const a=f.a,side=(b.y-f.y)*Math.cos(a)-(b.x-f.x)*Math.sin(a)<0?-1:1;
    b.a=Math.atan2(Math.sin(b.a)*.63+Math.cos(a)*side,Math.cos(b.a)*.63-Math.sin(a)*side);
    r.sparks(b,'#a1ff88',3);continue
   }
   if(type==='ice'){b.still=.86;r.sparks(b,'#a1eaff',5);continue}
   if(type==='sword'||type==='satellite'){b.life=0;r.sparks(b,'#bcfff7',4);continue}
   if(shield){r.buffs.banked++;b.life=0;r.sparks(b,'#ffe389',6);r.sound('riposte');continue}
   const e=r.nearest(b,970,null,true);
   Object.assign(b,{friend:true,fragment:true,w:-3,life:1.7,seek:true,pierce:0,bounce:0,
    a:e?angle(b,e):b.a+Math.PI,dmg:21*r.bonus,s:501,color:'#ffe389'});
   r.sparks(b,b.color,4);r.sound('trace')
  }
  if(shield&&r.buffs.banked>0){f.loaded=true;s.cue='挥击震碎辉壁'}
  if(!s.quota&&(type==='gust'||type==='magnet'||type==='wire')){
   for(const zone of s.fields)zone.life=0;
   s.active=false
  }
 }
 function tick(r,s,dt){
  s.drawn=s.g===r.held&&!!r.windup?.held;
  if(s.glide)glide(r,s,dt);
  if(s.id===15&&!r.buffs.stars?.length){s.left=0;s.cue='星体已离身'}
  for(let i=s.fields.length-1;i>=0;i--){
   const f=s.fields[i];
   if(f.life<=0||f.until<=r.time){s.fields.splice(i,1);continue}
   // Keep a long-lived collider visible if the particle cap dropped it.
   f.life=Math.min(f.max,f.until-r.time);
   if(!r.effects.includes(f))r.effects.push(f);
   if(f.type==='case')continue;
   if(f.type==='satellite'){
    const a=f.base+(f.max-f.life)*11;
    Object.assign(f,reach(r,f.center,a,45,8));f.a=a+Math.PI/2
   }
   if(f.type==='thread'){bind(r,f,dt);continue}
   if(f.type==='gate'){traverse(r,s,f);continue}
   if(f.type==='sword')flight(r,s,f);
   if(f.life>0)guard(r,s,f)
  }
  if(!s.left&&!s.fields.length&&!s.glide&&s.id!==8)s.active=false
 }
 return {match,recipe,cast,attack,tick,rain,duel}
})();
