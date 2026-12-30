'use strict';
// Presentation reacts to the real impact, including wall hits and timed fuses.
// It never changes hit geometry, damage, or combat random numbers.
const Detonation=(()=>{
 const light=new Set(['chip','kernel','rime','rivet','follower','blossom','jelly','venom','clock']);
 const accents={bud:'bud',shell:'shell',mirror:'mirror',shard:'shard',clock:'escapement',star:'starfall'};
 function emit(r,o,size,type,source=o,enemy=false,cells=null){
  const echo=!!source.echo,small=light.has(type),boss=type==='boss';
  const life=boss?.77:small?.29:type==='well'?.49:.47;
  const f={kind:'boom',x:o.x,y:o.y,r:size,a:source.a||0,material:type,blast:true,hostile:enemy,echo,
   cells,at:r.time,seed:((r.step||0)*.83+o.x*.047+o.y*.059)%TAU,life,max:life};
  r.effects.push(f);
  if(type==='enemy'&&accents[source.style])f.accent=accents[source.style];
  sound(r,o,size,f.accent||type,source,enemy);
  if(!small&&!echo&&size>=56){
   const force=boss?8:enemy?3.35:type==='guided'||type==='rocket'?4:2.7;
   r.shake=Math.max(r.shake||0,force)
  }
 }
 // Venom and the stopwatch have their own matched animation at impact.
 function sound(r,o,size,type,source=o,enemy=false){
  const x=o.x-r.p.x,y=o.y-r.p.y,echo=!!source.echo;
  r.notify?.('blast',{type,r:size,side:clamp(x/490,-1,1),far:clamp((Math.hypot(x,y)-160)/960,0,1),echo,enemy});
 }
 function explode(r,o,radius,team,credit,style){
  const w=Ballistics.idOf(credit);
  const k=style||(!team?o.trap?'jelly':o.lastFuse?'forge':'enemy':
   ['kernel','pinecone','blossom'].includes(o.kind)?o.kind:
   o.w===-2?'follower':o===r.lure||o.rec?'nova':
   w===47?'ember':w===15?'rivet':w===49?'well':w===11?'rocket':w===59?'blossom':'rupture');
  emit(r,o,radius,k,credit,!team)
 }
 return {light,emit,explode,sound}
})();
