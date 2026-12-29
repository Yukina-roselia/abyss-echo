'use strict';
// The existing buttons own placement, opacity and hit testing. The hotbar
// rebuilds its small labels on a room change, so only cache stable nodes.
const QuiverUI=(()=>{
 const gun=document.getElementById('gun'),text=document.getElementById('guntxt');
 const spare=document.getElementById('reserve'),skill=document.querySelector('#hotkeys [data-go=skill]');
 function put(el,key,value){if(el[key]!==value)el[key]=value}
 function label(el,s){put(el,'textContent',s)}
 function stock(btn,q){
  const state=!q.n?'dry':q.n===q.cap?'full':'charging';
  put(btn.dataset,'quiver',state);
  return q.n+'/'+q.cap
 }
 let stamp='',burst=false;
 function tick(r){
  const a=r&&Quiver.state(r,r.held),b=r&&Quiver.state(r,r.guns[1-r.slot]);
  if(!a&&!b&&!stamp&&!spare.dataset.quiver&&!burst)return;
  const live=a&&r.hero===0&&!r.variant;
  if(a){
   const amount=stock(gun,a),s=text.querySelector('small'),key=Controls.label('reload');
   const wait=Math.ceil(r.p.focusCD||0),cost=wait?'回魔 '+wait+'s':'耗魔 '+r.weapon.mana;
   if(s){
    put(s.dataset,'quiverStock',amount);
    if(touch||innerWidth<=900&&key.length>1)label(s,cost)
   }
   const progress=Math.max(0,Math.min(100,Math.floor(100*(a.n+a.progress)/a.cap)));
   const id=amount+'-'+progress;
   if(stamp!==id){
    stamp=id;
    gun.style.setProperty('--quiver-step',100/a.cap+'%');
    gun.style.setProperty('--quiver-fill',100*a.n/a.cap+'%');
    gun.style.setProperty('--quiver-next',progress+'%')
   }
   const title=r.weapon.name+' · '+amount+' · '+cost+' · 主动回魔 '+key;
   put(gun,'title',title);put(gun,'ariaLabel',title)
  }else if(stamp){
   stamp='';delete gun.dataset.quiver;gun.removeAttribute('aria-label');
   for(const k of ['step','fill','next'])gun.style.removeProperty('--quiver-'+k);
   const s=text.querySelector('small');
   if(s)delete s.dataset.quiverStock;
   gun.title='主动回魔 · '+Controls.label('reload')
  }
  if(b){
   const amount=stock(spare,b),s=spare.querySelector('small'),key=touch?'换':Controls.label('swap');
   if(s)label(s,(key.length<=2?key+' ':'')+amount);
   const title='切换武器 · '+GUNS[r.guns[1-r.slot].id].name+' · '+amount;
   put(spare,'ariaLabel',title);put(spare,'title',title)
  }else if(spare.dataset.quiver){
   delete spare.dataset.quiver;spare.ariaLabel='切换武器';spare.removeAttribute('title');
   const s=spare.querySelector('small');
   if(s)label(s,touch?'换枪':Controls.label('swap'))
  }
  if(live){
   burst=true;
   const n=a.count,ready=r.p.skillCD<=0&&!r.room.clear;
   const key=touch?'散':Controls.label('skill'),hint=!a.n?'待补':!n?'缺魔':'散射 ×'+n;
   put(skill.dataset,'quiverBurst',!ready?'wait':n?'ready':'dry');
   label(skill.querySelector('kbd'),ready&&key.length<3?(n?key+'×'+n:hint):touch?'散射':key);
   put(skill,'title','疾羽散阵 · '+hint+' · 每枚分三路，越到末轮越集中');
   put(skill,'ariaLabel','疾羽散阵与回响 · '+hint)
  }else if(burst){
   burst=false;delete skill.dataset.quiverBurst;
   const k=r?.activeSkill;
   skill.title=k?k.name+' · '+k.desc:'技能与回响';skill.ariaLabel=(k?.name||'技能')+'与回响';
   label(skill.querySelector('kbd'),touch?'技能':Controls.label('skill'))
  }
 }
 return {tick}
})();
