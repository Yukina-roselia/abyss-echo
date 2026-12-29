'use strict';
// A boss owns its rules from spawn to death. Crossing its personal threshold
// never rewrites HP, erases an attack, resets the skill clock or spawns guards.
const Sovereigns=(()=>{
 const houses=[Canopy,Foundry,Orrery],owner=Object.create(null);
 for(const [floor,house] of houses.entries())for(const id of BOSS_POOLS[floor]){
  const f=FOES[id],entry=house.book[id];
  if(!entry)continue;
  owner[id]=house;
  const {deck,style,hint,desc,phase,at}=entry;
  Object.assign(f,{floor,style,hint,desc,phase,at});
  Dominion.patterns[id]=deck
 }
 const of=e=>owner[e.id]||{};
 // Commit once at wind-up. The player can change course after the tell.
 function intercept(r,p,n){
  const q=r.lead(p,r.hard?n*1.26:n);
  return r.sight(p,q,8,false)?q:{x:p.x,y:p.y}
 }
 function choose(r,e,p,d,los){
  const deck=Dominion.patterns[e.id],list=deck[e.rage?1:0];
  // Do not replace an announced move, rebuild a shattered mirror early,
  // or insist on finishing a signature that the player interrupted.
  if(e.reprise&&!(e.repair>r.time)){
   e.reprise=false;
   const added=list.filter(k=>!deck[0].includes(k));
   return d>282?added.at(-1):added[0]
  }
  return of(e).choose?.(r,e,p,d,los,list) || list[e.pattern%list.length]
 }
 function struck(r,e,loss,source,dot){
  const f=FOES[e.id],house=of(e);
  if(!e.rage&&e.hp<=e.max*f.at){
   e.rage=e.reprise=true;
   r.pop({...e,y:e.y-30},f.phase,f.aura,17);
   r.sound('phase');
   house.awaken?.(r,e)
  }
  house.hit?.(r,e,loss,source,dot)
 }
 function paint(layer,g,r,t,kit){
  const e=r.boss;
  if(e&&e.hp>0&&!r.room.clear)of(e)[layer]?.(g,r,e,t,kit)
 }
 function cue(r,e){
  if(!e||e.hp<=0)return '';
  if(e.stagger>0)return '抓住破绽 · 伤害提高 30%';
  return of(e).cue?.(r,e)||FOES[e.id].hint
 }
 return {of,choose,struck,paint,cue,intercept}
})();
