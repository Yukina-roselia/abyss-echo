'use strict';
// Body material and defeat vocal are separate. Each row addresses the original
// foe id, including the nine guardians. A named accent is played once per hit.
const ImpactVoices=(()=>{
 const fallback={
  ...ShotVoices.fallback,flesh:'punch',shell:'break',tin:'sword',jelly:'orb',spark:'nick',
  shard:'glass',woodchip:'wood',ember:'tear',lash:'whip',ringout:'crystal',drybone:'lever',
  ooze:'wisp',heavy:'thump',motes:'bells',riftend:'void',thud:'drum',grit:'click',
  toad:'orb',fungus:'wisp',wing:'tear',wolf:'growl',root:'wood',spider:'whip',bot:'lever',ore:'break',
  forge:'smash',stalker:'rift',ghost:'wisp',glassfall:'glass',wraith:'void',nova:'beam',
  colossus:'growl',crownfall:'chest',door:'cannon'
 };
 // material, defeat, tail, pitch. Keep distinctive enemy tells in a free bus.
 const profiles=[
  ['jelly','toad','ooze',1.28],['drybone','root','drybone',1.34],['lash','wing','flap',1.13],
  ['ooze','fungus','motes',.89],['shell','spider','ember',1.49],['tin','wolf','grit',1.4],
  ['ember','forge','hiss',1.55],['shell','ore','thud',.88],['woodchip','root','wolf',.86],
  ['shard','ghost','wraith',.94],['tin','forge','clank',.93],['woodchip','colossus','root',.91],
  ['heavy','ore','crownfall',.73],['riftend','wraith','nova',.77],['motes','stalker','motes',1.35],
  ['spark','spider','swish',1.52],['shard','ghost','ringout',1.16],['jelly','riftend','jelly',1.15],
  ['tin','glassfall','peal',.95],['heavy','door','ore',.78],['ooze','spider','fungus',.87],
  ['lash','wolf','swish',.95],['shell','colossus','door',.8],['tin','crownfall','whirr',.86],
  ['shard','glassfall','wraith',.74],['spark','nova','peal',.68],['flesh','wolf','shell',.93],
  ['jelly','fungus','splash',1.28],['woodchip','root','peal',.8],['tin','bot','pump',1.15],
  ['ember','forge','whirr',1.04],['shell','ore','bot',.77],['motes','wing','ghost',.96],
  ['shard','ghost','glassfall',.91],['riftend','wraith','stalker',.9]
 ];
 const sounds={burn:'ember',poison:'jelly',bleed:'lash',shock:'spark',frost:'frost'};
 function contact({id,w,blade,crit,ice,fire,volt,echo,d,death,seq=0},fresh=true){
  const [material,call,tail,rate]=profiles[id]||['woodchip','root','thud',1];
  const boss=BOSS_IDS.includes(id);
  if(death){
   const result=[[call,rate,boss?.46:.34,0,boss?1.18:.48],[tail,rate*1.09,boss?.38:.27,boss?.146:.04,boss?.72:.31]];
   if(boss)result.push(['heavy',.79,.61,0,.37],['crownfall',1.1,.32,.45,.68]);
   return result
  }
  const hard=crit||d>65||blade, speed=rate*(seq%2?1.06:.97);
  const accent=w===122?'twang':ice||w===120?'frost':volt||w===121?'spark':fire?'ember':blade?'lash':echo?'motes':
   [2,5,11,19,29,43,56,69,89,93,100].includes(w)?'thud':crit?'ringout':seq%2?'grit':'flesh';
  // A close strike lands at the same instant as its swing. Let the first
  // transient through while retaining both target material and critical cue.
  // The old break, punch and sword clips sustain louder than the short
  // material samples. Keep the dry swing audible during a slow download.
  const level=(blade?.68:1)*(fresh?1:.61);
  const parts=[[material,clamp(speed*(hard?.91:1.16),.65,2),level*(hard?.35:.26),0,hard?.168:.103],
   [accent,hard?1.02:1.44,level*(hard?.24:.16),.009,hard?.14:.079]];
  if(crit)parts.push(['clank',1.82,level*.25,.037,.127]);
  return parts
 }
 function state(name){
  if(name==='quillPull')return [['lash',1.68,.31,0,.139],['flap',1.26,.29,.028,.176],['peal',2.09,.18,.068,.167]];
  return [[sounds[name]||'spark',.89,.26,0,.18],['thud',1.32,.17,.022,.12]]
 }
 return {fallback,contact,state,profiles}
})();
