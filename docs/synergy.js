'use strict';
// A cast belongs to one physical weapon and one form. It can outlive a swap
// (e.g. a planted wall), but a different gun cannot direct it or pay for it.
const Synergy=(()=>{
 const modules=[Fletching,Anvil,Optics,Keepsakes,Powder];
 const family=w=>w&&modules.find(m=>m.match(w));
 const recipe=(id,w)=>family(w)?.recipe(id,w)||null;
 const current=r=>recipe(r.hero*2+(r.variant||0),r.weapon);
 function live(r){
  const s=r.buffs?.synergy;
  return s?.active&&r.time<=s.end+1e-6&&!r.room.clear?s:null
 }
 function cast(r,a){
  const w=r.weapon,id=r.hero*2+(r.variant||0),m=family(w),item=m?.recipe(id,w);
  if(r.buffs.synergy)r.buffs.synergy.active=false;
  if(!item)return;
  const s=r.buffs.synergy={...item,id,w,g:r.held,start:r.time,end:r.time+item.span,active:true,m};
  m.cast?.(r,s,a);
  r.message(item.name,.86)
 }
 function tick(r,dt){
  const s=live(r);
  if(s)s.m.tick?.(r,s,dt);
  else if(r.buffs.synergy)delete r.buffs.synergy
 }
 function before(r,shot){
  const s=live(r);
  if(s&&s.g===r.held&&s.w===r.weapon&&shot.id===s.w.id)s.m.before?.(r,s,shot)
 }
 function burst(r,o,radius,b){
  const s=live(r);
  if(s&&s.g===r.held&&s.w===r.weapon&&!b.echo&&b.w===s.w.id&&!!b.alt===!!s.w.alt)s.m.burst?.(r,s,o,radius,b)
 }
 function spirit(r,b){const s=live(r);s?.m.spirit?.(r,s,b)}
 function attack(r,shot){
  const s=live(r);
  if(s&&s.g===r.held&&s.w===r.weapon&&shot.id===s.w.id)s.m.attack?.(r,s,shot)
 }
 function rain(r){const s=live(r);return s?.m.rain?.(r,s)}
 function duel(r){const s=live(r);return s?.m.duel?.(r,s)}
 function bot(r,b,e){const s=live(r);return s?.m.bot?.(r,s,b,e)}
 function comet(r,star){const s=live(r);return s?.m.comet?.(r,s,star)}
 return {modules,family,recipe,current,live,cast,tick,before,attack,burst,spirit,rain,duel,bot,comet}
})();
