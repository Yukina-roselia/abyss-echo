'use strict';
// Deaths belong to a room and never to a checkpoint. Only the original
// body pays loot. Hatchlings join the regular queue, so the doors cannot
// unlock for a frame between the split and the two landings.
const Aftermath=(()=>{
 const notes={
  0:'双芽苔团倒下会分成两只小苔团，先点燃或冰封可阻止分裂。',
  3:'拦下遗留的绿芽可回魔，否则它会治疗同伴。',
  5:'倒下时还会掉一枚蓝芯炸药。',
  6:'死后沿十字格自爆，冰封或引到坑上可熄火。',
  7:'倒下留下三片盾甲，可替你挡弹。',
  14:'拾取灯芯能回魔并解除感电。',
  15:'冲刺中倒下会留下交叉的镰痕，弹刀可化解。',
  17:'死亡时散落雷核，快斩切断引信。',
  27:'死后结出毒荚，发芽前踩碎。',
  29:'脱轴的车轮能撞伤它的同伴，挥刀可将其弹回。',
  30:'倒下时炉心会炸开九格，挥刀拆解或冰封可阻止。',
  32:'从狐影中闪过能立即刷新闪避。'
 };
 for(const [id,note] of Object.entries(notes))FOES[id].desc+=note;
 SQUADS[0].tips[0]='迎扑反击，双芽会分裂';
 SQUADS[1].tips[1]='换暴雨，近身打花踩荚';
 SQUADS[3].tips[0]='蓝芯可反投，提防遗雷';
 SQUADS[3].tips[1]='绕背破盾，避开十字火';
 SQUADS[4].tips[0]='击破重盾，借盾挡弹';
 SQUADS[6].tips[1]='闪过狐影，拾灯芯回魔';
 SQUADS[7].tips[0]='引怪踩雷，换鞭斩雷核';
 const cyan='#8bf9fa',lime='#bfff87',fire='#ffb96a';
 function init(r,e,s){
  // With a custom loadout, do not point at an unequipped weapon. Keep
  // the shared drill cards intact for the next retry with preset gear.
  if(r.squad===SQUADS[1]&&(r.guns[0].id!==7||r.guns[1].id!==3))
   r.squad={...r.squad,tips:['先打孢子法师断藤','拦下绿芽，踩碎毒荚']};
  if(r.squad===SQUADS[7]&&r.guns[1].id!==58)
   r.squad={...r.squad,tips:['引怪踩雷，避开四向弹',r.squad.tips[1]]};
  if(s.hatch){
   e.hatch=true;e.max=e.hp=s.hatch;e.r=8;e.hop=0;e.cd=.36;e.side=s.side;
   e.aim=e.a=angle(e,r.p);e.charged=false;return
  }
  if(r.practice||e.dummy||e.boss||e.guard||r.room.kind==='boss'||!r.squad&&!r.floor&&r.index===0&&r.room.kind==='fight')return;
  if(e.id===0){
   if(r.buffs.broodWave===r.wave)return;
   r.buffs.broodWave=r.wave;
   e.brood=true;e.r=16;
   if(r.collision(e.x,e.y,e.r))e.r=14;
  }
  e.afterlife=!!notes[e.id]
 }
 function junior(r,e,dt){
  if(e.ice>0)return;
  if(e.slow>0)dt*=.62;
  e.cd-=dt;
  if(e.cd<=0){
   e.cd=.71;e.hop=.29;
   const a=r.path(e);
   e.a=e.aim=a+(dist(e,r.p)>134&&r.sight(e,r.p,8)?e.side*.23:0);e.side*=-1
  }
  if(e.hop>0){
   const d=dt*(241+r.floor*15)*(1+.12*Math.sin(e.hop*11));
   r.move(e,Math.cos(e.aim)*d,Math.sin(e.aim)*d);
   e.hop=Math.max(0,e.hop-dt);e.walk+=dt*16;
   if(dist(e,r.p)<r.p.r+e.r-1){r.contact(e,false);e.hop=0}
  }
 }
 function drop(r,e,kind,life,more={}){
  const q={x:e.x,y:e.y,kind,life,max:life,...more};
  (r.buffs.remains??=[]).push(q);return q
 }
 function safe(r,q,pad=8){
  return q.x>=L+pad&&q.x<=R-pad&&q.y>=T+pad&&q.y<=B-pad&&!r.collision(q.x,q.y,pad)
 }
 // A flier may die over a pit wider than the entire pickup radius.
 // Only project rewards. A mine can still be cut across open air.
 function shore(r,e){
  const pad=r.p.r+3;
  if(r.collision(e.x,e.y,pad)?.tile!=='pit')return e;
  // Project onto nearby rectangle edges, including the inside corners
  // formed by two different spans of an L. Prefer the player's bank on ties.
  const xs=[e.x],ys=[e.y];
  for(const b of r.blocks)if(b.tile==='pit'&&Math.abs(b.x-e.x)<b.w+70&&Math.abs(b.y-e.y)<b.h+70){
   xs.push(b.x-b.w-pad,b.x+b.w+pad);
   ys.push(b.y-b.h-pad,b.y+b.h+pad)
  }
  let best=e,near=Infinity;
  for(const x of xs)for(const y of ys){
   const d=(x-e.x)**2+(y-e.y)**2;
   if(d>near)continue;
   const q={x,y};
   if(d===near&&dist(q,r.p)>=dist(best,r.p)||!safe(r,q,pad)||!r.sight(e,q,2,true))continue;
   near=d;best=q
  }
  if(near>12**2&&best!==e){
   for(const k of [3,5,7])r.effects.push({kind:'dust',x:e.x,y:e.y,
    vx:(best.x-e.x)*k,vy:(best.y-e.y)*k,color:e.id===14?cyan:'#e0adff',life:.22,max:.28})
  }
  return best
 }
 function split(r,e){
  const a=angle(e,r.p)+Math.PI/2,spots=[];
  for(const side of [-1,1]){
   let q=e;
   for(const bend of [0,.65,-.65,1.35,-1.35,2.19,-2.19,Math.PI]){
    const v=toward(e,a+bend,side*31);
    if(!safe(r,v)||!r.sight(e,v,8,false)||spots.some(o=>dist(o,v)<20))continue;
    q=v;break
   }
   spots.push(q);
   r.pending.push({x:q.x,y:q.y,id:0,hatch:clamp(Math.round(e.max*.21),8,22),side,delay:.35,original:.35});
   drop(r,e,'bud',.35,{tx:q.x,ty:q.y,side})
  }
  r.sound('budSplit');r.pop(e,'分裂',lime,15)
 }
 // Half-open 32px cells match the trap grid. Test each spoke in order:
 // a column or a pit between the core and a tile occludes that tile too.
 function cells(r,e,shape){
  const size=Terrain.size,base={x:L+size*(Math.floor((e.x-L)/size)+.5),y:T+size*(Math.floor((e.y-T)/size)+.5)};
  const out=[];
  if(safe(r,base,10))out.push(base);
  const diagonal=shape==='scythe',n=shape==='forge'?8:4;
  for(let i=0;i<n;i++){
   const a=i*TAU/n+(diagonal?TAU/8:0),dx=Math.round(Math.cos(a)),dy=Math.round(Math.sin(a));
   for(let j=1;j<=(n===8?1:2);j++){
    const q={x:base.x+size*j*dx,y:base.y+size*j*dy};
    if(!safe(r,q,13)||!r.sight(e,q,3,false))break;
    out.push(q)
   }
  }
  return out
 }
 function seed(r,e){
  const a=angle(r.p,e)+Math.PI*.5,seen=[];
  for(const side of [-1,1])for(const bend of [0,.83,-.83,1.57,-1.57]){
   const raw=toward(e,a+bend,42*side);
   const q={x:L+32*Math.floor((raw.x-L)/32)+16,y:T+32*Math.floor((raw.y-T)/32)+16};
   if(!safe(r,q,13)||!r.sight(e,q,5,false)||seen.some(v=>dist(v,q)<30))continue;
   seen.push(q);drop(r,q,'pod',1.08,{cells:[q]});break
  }
  if(seen.length)r.sound('podFall')
 }
 function die(r,e){
  if(!e.afterlife||r.room.clear||r.busy)return;
  e.afterlife=false;
  const cold=e.ice>0,hot=e.fire>0;
  switch(e.id){
   case 0:
    if(hot||cold){r.pop(e,'封芽',lime,14);r.sound('budStop')}
    else split(r,e);
    break;
   case 3:{
    if(hot)break;
    let ally=null,need=0;
    for(const q of r.enemies)if(q.hp>0&&q.hp<q.max&&!q.hatch&&dist(e,q)<460&&r.sight(e,q,4)){
     const n=(1-q.hp/q.max)*380-dist(e,q)*.27;
     if(!ally||n>need){ally=q;need=n}
    }
    drop(r,e,'sap',ally?3.25:3,{ally});r.sound('sapWing');break
   }
   case 5:{
    const n=r.hazards.length;
    r.fall(e,59,.93,true);
    if(r.hazards.length>n){r.hazards.at(-1).lastFuse=true;r.sound('lastFuse')}
    break
   }
   case 6:case 30:case 15:{
    if(cold||e.id===6&&r.collision(e.x,e.y,.1)?.tile==='pit'){
     if(e.id!==15)r.pop(e,'熄火',cyan,15);
     r.sound('budStop');break
    }
    if(e.id===15&&!(e.burst>0))break;
    const kind=e.id===6?'cinder':e.id===30?'forge':'scythe';
    const tiles=cells(r,e,kind);
    if(!tiles.length)break;
    const fuse=kind==='scythe'?.69:kind==='cinder'?.85:1;
    drop(r,e,kind,fuse,{cells:tiles,fuse:true});r.sound(kind==='scythe'?'lastEdge':kind==='forge'?'lastForge':'lastHeat');
    break
   }
   case 7:drop(r,e,'bulwark',6,{hp:3});r.sound('shieldDrop');break;
   case 14:drop(r,shore(r,e),'wick',5);r.sound('wickDrop');break;
   case 17:
    if(cold)break;
    // A final mine disappears on room clear. Wait for this frame's other
    // hits to resolve before announcing a fuse that might not survive.
    drop(r,e,'jelly',.89,{a:angle(e,r.p)+Math.PI/4,fuse:true,warnAt:r.step+1});break;
   case 27:if(!hot&&!cold)seed(r,e);break;
   case 29:{
    const a=e.burst>0?e.aim:angle(r.p,e);
    drop(r,e,'wheel',1.65,{a,wait:.33,v:280});r.sound('looseGear');break
   }
   case 32:drop(r,shore(r,e),'tail',4.2);r.sound('foxTrail');break
  }
 }
 function cut(r,q){return r.blades.some(b=>b.end>r.time&&r.withinBlade(b,q,13))}
 function block(r,b){
  for(const q of r.buffs.remains){
   if(q.kind!=='bulwark'||!q.hp||q.life<=0||Math.abs(b.x-q.x)>26+b.r||Math.abs(b.y-q.y)>16+b.r)continue;
   b.life=0;r.sparks(b,cyan,5,112);r.sound('shieldTap');
   if(!--q.hp){q.life=0;r.sparks(q,cyan,13,160)}
   return true
  }
  return false
 }
 function take(r,q){
  q.life=0;const p=r.p;
  if(q.kind==='tail'){p.dashCD=0;r.pop(p,'再闪',cyan,15);r.sound('foxPass')}
  else{
   if(q.kind==='wick')Conditions.clear(r,'shock','绝缘');
   r.mana(q.kind==='wick'?16:12,true);r.sound('sapCatch')
  }
  r.sparks(p,cyan,8)
 }
 function burst(r,q){
  const blade=q.kind==='scythe';
  if(!blade)Detonation.emit(r,q,q.kind==='forge'?52:43,q.kind,q,true,q.cells);
  r.sound(blade?'lastSlice':'deathBlast');r.shake=Math.max(r.shake,blade?1.5:3.5);
  for(const c of q.cells)r.sparks(c,blade?'#ceadff':fire,3,95);
  drop(r,q,'flash',.32,{cells:q.cells,blade});
  if(Terrain.inside(q,r.p))r.hurt({affliction:blade?'bleed':'burn'});
  if(r.busy)return;
  for(const t of r.enemies)if(t.hp>0&&!t.boss&&Terrain.inside(q,t)){
   r.damage(t,Math.min(135,t.max*(t.elite?.08:.57)),false,q,true)
  }
 }
 function wheel(r,q,dt){
  if(!q.reflected&&cut(r,q)){
   q.reflected=true;q.wait=0;q.v=495;
   const target=r.nearest(q,620,null,true);
   q.a=target?angle(q,target):q.a+Math.PI;
   r.pop(q,'反弹',cyan,15);r.sound('gearParry')
  }
  if((q.wait-=dt)>0)return;
  const next=toward(q,q.a,q.v*dt);
  if(!safe(r,next,9)){q.life=0;r.sparks(q,fire,6);return}
  q.x=next.x;q.y=next.y;
  if(!q.reflected&&dist(q,r.p)<r.p.r+10){r.hurt(q);q.life=0;return}
  for(const t of r.enemies)if(t.hp>0&&!t.boss&&dist(t,q)<t.r+11){
   r.damage(t,(q.reflected?117:68)*r.bonus,false,q,true);
   r.sparks(q,fire,7);q.life=0;r.sound('gearHit');break
  }
 }
 function tick(r,dt){
  const a=r.buffs.remains,p=r.p;
  // A kill inside a blast can arm another blast. Never advance newly born
  // warnings in this pass or apply one collision twice during a chain.
  for(let j=a.length-1;j>=0;j--){
   if(r.busy)return;
   const q=a[j];if(q.life<=0)continue;
   q.life-=dt;
   const k=q.kind,d=dist(q,p);
   if(k==='sap'||k==='wick'){
    const ally=q.ally;
    if(d<24&&r.sight(p,q,2))take(r,q);
    else if(ally?.hp>0&&q.max-q.life>.41&&r.sight(q,ally,3)){
     if(dist(q,ally)<ally.r+5){
      const v=Math.min(ally.max-ally.hp,Math.round(Math.min(46,ally.max*.25)));
      if(v>0){ally.hp+=v;r.pop(ally,'+'+v,lime,15);r.sparks(ally,lime,9);r.sound('sapHeal')}
      q.life=0
     }else Object.assign(q,toward(q,angle(q,ally),dt*159))
    }
   }else if(k==='tail'&&p.dash>0&&d<32&&r.sight(p,q))take(r,q);
   else if(k==='wheel')wheel(r,q,dt);
   else if(k==='pod'){
    if(Terrain.inside(q,p)||cut(r,q)){
     q.life=0;r.sound('podCrush');r.sparks(q,lime,6);r.mana(3,true)
    }else if(q.life<=0){
     drop(r,q,'gas',1.72,{cells:q.cells});Conditions.burst(r,q,'poison');r.sound('podGas')
    }
   }else if(k==='gas'&&Terrain.inside(q,p)&&p.iframe<=0){
    r.hurt({affliction:'poison'});q.life=0
   }else if(q.fuse){
    if((k==='forge'||k==='jelly')&&cut(r,q)){
     q.life=0;r.sparks(q,cyan,12);r.sound('snipFuse');r.pop(q,'拆解',cyan,15);r.mana(5,true)
    }else if(q.life<=0){
     if(k==='jelly'){
      for(let i=0;i<4;i++)r.bullet({x:q.x,y:q.y,id:17},q.a+i*TAU/4,208,1,5.5,'#d79cff',null,false,2.1);
      Detonation.emit(r,q,52,'jelly',q,true);r.sparks(q,'#ce9fff',8);r.sound('jellyPop')
     }else burst(r,q)
    }else if(k==='jelly'&&r.step===q.warnAt)r.sound('jellyFuse')
   }
  }
  r.buffs.remains=a.filter(q=>q.life>0)
 }
 function holds(r){
  return r.buffs.remains?.some(q=>q.fuse&&q.kind!=='jelly'&&q.life>0)||r.hazards.some(h=>h.lastFuse&&h.life>0)
 }
 return {init,junior,die,block,tick,holds}
})();
