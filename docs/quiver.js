'use strict';
// A fractional reserve belongs to the actual pickup. Room travel, slot
// swaps, dropped weapons and checkpoints never replace it with a new stack.
// Delay on the weapon card is the interval between recovered items.
const Quiver=(()=>{
 // Capacity, interval between throws, angle of first wing, wing power.
 const specs={
  33:[3,.19,.32,.48],39:[3,.19,.31,.52],56:[2,.29,.295,.54],
  83:[5,.13,.35,.58],89:[3,.18,.28,.58],95:[2,.27,.24,.49],
  98:[4,.14,.31,.58],106:[4,.15,.36,.46],121:[3,.15,.34,.58],122:[6,.083,.35,.67]
 };
 const ids=Object.keys(specs).map(Number);
 const speed=r=>(r.buffs?.wind>0?1.4:1)*(r.perks.haste?1.22:1);
 const scatter={...HEROES[0].skills[0],name:'疾羽散阵',desc:'投出已攒的存量，每枚分成三路，越到末轮越集中。两翼不额外消耗魔力。'};
 function special(r){return r.hero===0&&!r.variant&&!!specs[r.held?.id]}
 function state(r,g=r.held){
  const spec=specs[g?.id];if(!spec)return null;
  const w=GUNS[g.id],cap=spec[0],value=clamp(g.stock??cap,0,cap),n=Math.floor(value+1e-7);
  const count=r.practice||r.room.clear||!w.mana?n:Math.min(n,Math.floor((r.p.mana+1e-6)/w.mana));
  return {cap,n,count,progress:n===cap?1:Math.max(0,value-n),interval:w.delay/speed(r)}
 }
 function tick(r,g,dt){
  if(g.stock==null)return;
  const cap=specs[g.id]?.[0];if(!cap||g.stock>=cap)return;
  const n=g.stock+dt*speed(r)/GUNS[g.id].delay;
  g.stock=n>=cap-1e-7?cap:n
 }
 function spend(g,n=1){
  const spec=specs[g.id];if(!spec)return 0;
  g.stock=Math.max(0,(g.stock??spec[0])-n);
  return spec[1]
 }
 function allowed(r){
  if(!special(r))return true;
  const s=state(r);if(s.count)return true;
  if(!(r.buffs.emptyAfter>r.time)){
   r.buffs.emptyAfter=r.time+.55;
   r.message(s.n?'魔力不足 · 先回魔':'投掷物回复中',.62)
  }
  return false
 }
 function cast(r){
  const p=r.p,g=r.held,w=GUNS[g.id],s=state(r),n=s.count;
  if(!n)return;
  const [,,spread,power]=specs[w.id],dir=p.a,scale=r.bonus;
  spend(g,n);
  if(!r.practice){r.mana(-w.mana*n);p.spent=.72}
  // Reserve just the paid volleys. A weapon switch during the throw cannot
  // change the projectile, obtain a refill, or cancel a paid round.
  const gap=w.id===122?.064:.085;
  p.wait=(n-1)*gap+.132;
  const first=g.fired||0;
  p.shots+=n;g.fired=first+n;
  r.message('疾羽散阵 · '+n+' × 3',.88);r.sound('fanCast');
  for(let i=0;i<n;i++){
   const wing=spread*(1-.85*i/Math.max(1,n-1));
   const shot=()=>{
    const third=(first+i+1)%3===0;
    r.shoot(p,dir,w.id,scale,false,false,third,false,1,0,first+i);
    for(const side of [-1,1])r.shoot(p,dir+wing*side,w.id,scale*power,false,'scatter',third);
    r.shake=Math.max(r.shake,i===n-1?2.25:1.05)
   };
   if(i)r.after(i*gap,shot);else shot()
  }
 }
 return {ids,specs,state,special,scatter,allowed,cast,spend,tick}
})();
