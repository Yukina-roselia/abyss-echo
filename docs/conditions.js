'use strict';
// Successful hits can leave one timed condition of each type. A second
// application refreshes the timer but cannot stack parallel damage clocks.
const Conditions=(()=>{
 const types={
  poison:{name:'中毒',color:'#b0fa65',life:3.35,pulse:1.46,beats:2,tip:'回魔解毒'},
  burn:{name:'灼烧',color:'#ffac52',life:2.48,pulse:1.26,beats:1,tip:'闪避灭火'},
  bleed:{name:'流血',color:'#ff7993',life:2.86,pulse:1.68,beats:1,tip:'停步止血'},
  shock:{name:'感电',color:'#ffe76e',life:1.94,tip:'自然回魔暂停'},
  frost:{name:'霜缚',color:'#8ce5ff',life:1.85,tip:'移速降低'}
 };
 function burst(r,o,what,n=1,angle=0){
  const life=what==='bleed'?.43:what==='burn'?.48:what==='poison'?.64:.36;
  r.effects.push({x:o.x,y:o.y,kind:'element',what,n,angle,life,max:life})
 }
 function apply(r,key){
  const p=r.p,s=types[key];
  if(!s||!s.name||r.room.clear||r.practice||p.hp<=0)return;
  const old=r.ailments[key];
  r.ailments[key]={key,life:s.life,until:old?.until>0&&old?.left?old.until:s.pulse,left:s.beats||0,rest:0,x:p.x,y:p.y,trail:0};
  if(key==='shock')r.mana(-8);
  burst(r,p,key);r.pop(p,s.name,s.color,17);r.notify('ailment',key)
 }
 function clear(r,key,word){
  if(!r.ailments[key])return false;
  delete r.ailments[key];
  if(word){r.pop(r.p,word,'#bdfff2',15);r.ring(r.p,'#99ffeb',20,.31,'cleanse')}
  return true
 }
 function tick(r,dt){
  const p=r.p;
  r.statusDelay=Math.max(0,r.statusDelay-dt);
  for(const key in r.ailments){
   const s=r.ailments[key],t=types[key];
   if((s.life-=dt)<=0||r.room.clear){clear(r,key);continue}
   if(key==='burn'&&p.dash>0){clear(r,key,'灭火');continue}
   if(key==='bleed'){
    const moved=Math.hypot(s.x-p.x,s.y-p.y);
    if(moved<dt*9)s.rest+=dt;
    else{
     s.rest=0;
     if((s.trail-=dt)<=0){
      const a=Math.atan2(p.y-s.y,p.x-s.x);
      s.trail=.095;
      r.effects.push({kind:'bloodTrace',x:p.x,y:p.y+7,a,life:.38,max:.38})
     }
    }
    s.x=p.x;s.y=p.y;
    if(s.rest>=.5){clear(r,key,'止血');continue}
   }
   // A dodge at the right moment can avoid a pulse. A long i-frame from
   // another direct hit cannot make delayed ticks queue up afterwards.
   if(s.left&&(s.until-=dt)<=0){
    s.until=t.pulse;s.left--;
    if(r.statusDelay<=0&&p.iframe<=0){
     r.statusDelay=1.04;r.hurt({statusTick:key});
     if(r.busy)return
    }
    if(!s.left)s.life=Math.min(s.life,.29)
   }
  }
 }
 function key(r){
  let out='';
  for(const k in r.ailments)out+=k+Math.ceil(r.ailments[k].life*10);
  return out
 }
 return {types,apply,tick,clear,burst,key}
})();
