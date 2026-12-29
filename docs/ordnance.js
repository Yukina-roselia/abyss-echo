'use strict';

// The emitter is a snapshot, never a reference to a live enemy. A delayed
// volley keeps its own spread, including after a blink or a summoner's death.
const Ordnance=(()=>{
 // Shape, base radius, muzzle speed factor, recovery factor, velocity
 // change over the first 0.8 s, optional payload. Indexed by enemy id.
 const types=[
  ['pip',5.4,.96,1.05,-.19,'poison'],    // moss
  ['arrow',4.8,1.04,.94,0,'bleed'],
  ['wing',5.1,1.07,.87,-.12,'bleed'],
  ['pod',6.4,.86,1.18,.15,'poison'],
  ['coal',5.5,.89,1.02,.27,'burn'],
  ['flint',5.7,.92,1.14,-.1],
  ['ember',5.3,.91,1.19,.21,'burn'],
  ['rock',6.7,.89,1.13,-.18],
  ['thorn',5.2,.98,1.02,.1,'bleed'],
  ['eye',6.2,.84,1.09,.29,'shock'],
  ['slag',6.6,.94,1.12,-.12,'burn'],
  ['pip',6.3,.92,1.03,.09,'poison'],     // root king
  ['coal',6.8,.92,1.07,.14,'burn'],
  ['star',5.8,.88,.98,.17,'shock'],
  ['spark',5.2,.86,.91,.28,'frost'],
  ['wing',5.4,1.08,.9,-.16,'bleed'],
  ['arrow',5.1,1.13,1.11,0],
  ['eye',6.7,.96,1.18,-.23,'frost'],
  ['crystal',5.7,.93,1.07,.17,'frost'],
  ['rock',7.1,1.06,.96,-.29,'shock'],
  ['pod',6.1,.94,1.06,.1,'poison'],      // alternate bosses
  ['feather',4.9,1.03,.97,-.08,'bleed'],
  ['shell',6.9,.91,1.04,.12],
  ['hook',6.2,1.04,1.08,-.2,'bleed'],
  ['crystal',5.8,.93,1.02,.18,'frost'],
  ['hand',5.5,.73,1.01,.61,'shock'],
  ['thorn',5.3,1.08,.88,-.1],           // local species
  ['pip',5.9,.99,1.12,.12,'poison'],
  ['pod',6.1,.9,1.06,-.14,'poison'],
  ['flint',5.8,1.06,1.03,-.3],
  ['ember',5.6,.92,1.17,.26,'burn'],
  ['slag',7,.85,1.11,.15],
  ['feather',5,1.08,.89,-.12,'bleed'],
  ['star',5.9,.85,1.14,.32,'shock'],
  ['eye',6.4,.87,1.04,.21,'frost']
 ];
 const colors={
  pip:'#ff795c',arrow:'#ff6851',wing:'#ff6589',pod:'#ff93a1',coal:'#ff893d',flint:'#ffbc59',
  ember:'#ff7240',rock:'#fca349',thorn:'#ff6682',eye:'#fa62bb',slag:'#ff8a41',star:'#ff61a6',
  spark:'#eb65ef',crystal:'#ca81ff',feather:'#ff889d',shell:'#ff8340',hook:'#ff4e59',hand:'#fe72ae',
  poison:'#87f455',bleed:'#ff2c50',burn:'#ff8f23',frost:'#65eaff',shock:'#ffed43',heavy:'#ffba3c'
 };
 function muzzle(o,move,count,a,speed){
  return {x:o.x,y:o.y,foeId:o.foeId??o.id,move,count,axis:a,speed,guard:o.guard,slot:0,origin:o.origin}
 }
 function intro(r){return !r.duel&&!r.floor&&r.index===0&&r.room.kind==='fight'}
 function recovery(r,e){return intro(r)||e.guard?1:types[e.id]?.[3]??1}
 // Mark a single projectile in a particular burst, not every member of a
 // fan. Slow debuffs never ride on the same bullet as the double hit.
 function special(id,o,i){
  const n=o.count||1,k=o.move;
  if(id===7&&k==='rock'||id===22&&k==='fortGuns'&&i===n-1)return 'heavy';
  if(!types[id][5])return '';
  let load=false;
  switch(id){
   case 0:load=k==='thorns'&&i===1;break;
   case 1:load=k==='volley'&&i===1;break;
   case 2:load=k==='wings'&&i===0;break;
   case 3:load=k==='spores'&&n===3&&i===1;break;
   case 4:load=k==='spit'&&n===3&&i===1;break;
   case 6:load=k==='flare'&&n===5&&i===2;break;
   case 8:load=k==='nettle'&&n===7&&i===3;break;
   case 9:load=k==='curse'&&n===4&&i===1;break;
   case 10:load=k==='fissure'&&i===2;break;
   case 11:load=k==='pods'&&i===0;break;
   case 12:load=k==='cinder'&&n===8&&i===4;break;
   case 13:load=k==='orbit'&&i===2;break;
   case 14:load=k==='lamp'&&n===4&&i===2;break;
   case 15:load=k==='scythe'&&i===2;break;
   case 17:load=k==='mine'&&i===1;break;
   case 18:load=k==='mirrorLane'&&n===1;break;
   case 19:load=k==='impact'&&i===0;break;
   case 20:load=k==='silkHatch'&&i===0;break;
   case 21:load=k==='wings'&&i===1;break;
   case 23:load=k==='rush'&&i===3;break;
   case 24:load=k==='twinVolley'&&i===2;break;
   case 25:load=k==='dialStop'&&o.chargedHand;break;
   case 27:load=k==='podBeat'&&o.speed===260;break;
   case 28:load=k==='thornCrown'&&i===0;break;
   case 30:load=k==='stokeFire'&&n===5&&i===2;break;
   case 32:load=k==='tailDarts'&&n===3&&i===1;break;
   case 33:load=k==='astralSeal'&&!o.origin&&i===0;break;
   case 34:load=k==='voidTwin'&&!o.origin&&n===3&&i===1;break
  }
  return load?types[id][5]:''
 }
 function arm(r,b,o){
  if(b.friend)return;
  b.damage=1;b.affliction='';
  const id=o.foeId??o.id,t=types[id];
  if(!t)return;  // Independent hazards have no enemy owner.
  const i=o.slot==null?0:o.slot++,quiet=intro(r)||o.guard||o.hp<=0;
  const key=quiet?'':special(id,o,i),heavy=key==='heavy';
  b.foeId=id;b.round=key||t[0];b.color=colors[b.round];
  b.r=heavy?8.2:key?Math.max(t[1],6.3):t[1];
  if(heavy)b.damage=2;else b.affliction=key;
  if(quiet)return;
  b.s=heavy?Math.min(239,b.s):Math.min(461,b.s*t[2]);
  b.thrust=heavy?0:b.s*t[4]/.8;
  // Only unmarked projectiles curve. A long warning line always tells the
  // truth and no shot changes course in response to the player's movement.
  if(o.move==='wings'&&id===2||o.move==='scythe'&&id===15||
     o.move==='pinwheel'||o.move==='shoal'){
   const turn=o.move==='pinwheel'?.32:o.move==='shoal'?-.38:.38*Math.sign(Math.sin(b.a-o.axis));
   b.turn=turn
  }
  if(b.turn||b.thrust)b.coast=.8
 }
 function fly(b,dt){
  if(!(b.coast>0)||b.still>0||b.friend)return;
  const step=Math.min(dt,b.coast);
  b.coast-=step;
  if(b.thrust)b.s+=b.thrust*step;
  if(b.turn)b.a+=b.turn*step
 }
 // A pulse at the muzzle replaces straight warning trails on common fire.
 function tell(g,e,a,t,circle){
  const x=e.x+Math.cos(a)*(e.r+6),y=e.y+Math.sin(a)*(e.r+6),radius=3+t*4;
  circle(g,x,y,radius+1.8,'#501034',true);
  circle(g,x,y,radius,'#ff6a4d',true);
  circle(g,x,y,1.6+t*2.4,'#fff5bc',true)
 }
 // Pixel silhouettes are rasterized once, at double resolution. The dark
 // cherry border identifies hostile shots even on a bright frost trap.
 const atlas=new Map();
 function makeSprite(b){
  const w=document.createElement('canvas');w.width=w.height=80;
  const g=w.getContext('2d'),rim='#350e26',hot='#ff4756',light='#ffffcd',c=b.color;
  g.scale(2,2);g.translate(20,20);g.lineJoin='round';
  const box=(x,y,u,v,col)=>{g.fillStyle=col;g.fillRect(x,y,u,v)};
  function dot(x,y,r,col){
   g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill()
  }
  function cut(points,col=c,width=3.6){
   g.beginPath();g.moveTo(points[0],points[1]);
   for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
   g.closePath();
   if(width){g.strokeStyle=rim;g.lineWidth=width;g.stroke()}
   g.fillStyle=col;g.fill()
  }
  const glint=()=>{box(-3,-4,4,3,'#fff');box(1,-3,2,2,light)};
  const core=(rad=b.r)=>{
   dot(0,0,rad+2,rim);dot(0,0,rad,hot);dot(0,0,rad-.9,c);
   dot(0,0,Math.max(2,rad-2.3),light);glint()
  };
  switch(b.round){
   case 'poison': // forked green dart and two detached beads
    cut([-12,-8,0,-5,10,0,0,5,-12,8,-7,0]);
    cut([-6,-3,1,-3,8,0,1,3,-6,3,-3,0],'#efff9a',0);
    box(-3,-1,6,2,'#239347');
    for(const [x,y] of [[-15,-2],[-11,2]]){dot(x,y,2.4,rim);dot(x,y,1.35,c)}
    break;
   case 'bleed':
    cut([-15,-9,-3,-7,10,0,-3,7,-14,10,-6,4,-11,4,-3,0,-10,-3,-5,-3]);
    cut([-4,-5,7,0,-4,5,-1,0],light,0);box(-13,-1,5,2,'#ff3841');break;
   case 'burn':
    cut([-16,-6,-6,-5,-10,-9,2,-6,8,-2,8,3,3,7,-13,7,-8,3,-17,1,-7,-1]);
    cut([-10,-3,3,-4,6,0,4,4,-7,4,-3,1],'#ffdc49',0);
    dot(2,0,3,light);break;
   case 'frost':
    cut([-11,0,-5,-3,-4,-9,0,-5,4,-9,5,-3,11,0,5,3,4,9,0,5,-4,9,-5,3]);
    cut([-7,0,0,-5,7,0,0,5],light,0);
    cut([-3,0,0,-2,3,0,0,2],'#2384db',0);break;
   case 'shock':
    cut([-16,2,-2,-9,-2,-4,12,-5,-3,9,-2,3],'#bb5cff',4);
    cut([-13,1,-4,-6,-4,-2,8,-3,-1,6,0,1],c,0);box(-3,-1,6,2,light);break;
   case 'heavy':
    for(const s of [-1,1])box(-14,5*s-2,9,4,rim);
    dot(0,0,11.5,rim);dot(0,0,9.8,c);dot(0,0,7.9,rim);
    dot(0,0,6.2,hot);dot(0,0,4.5,'#ffca61');
    box(-2,-3,2,6,light);box(1,-3,2,6,light);break;
   case 'arrow':
    cut([-16,-5,-11,-3,-4,-3,-5,-6,8,0,-5,6,-4,3,-11,3,-16,5,-13,0]);
    box(-10,-1,13,2,'#ffdf74');cut([-2,-3,5,0,-2,3],light,0);break;
   case 'feather':
    cut([-15,-6,-7,-5,-9,-8,3,-4,8,0,1,5,-11,6,-7,2,-14,3]);
    cut([-8,1,0,-3,6,0,0,2],light,0);break;
   case 'hand':
    cut([-16,-2,-5,-2,0,-6,10,0,0,6,-5,2,-16,2]);
    dot(0,0,3.4,light);box(0,-4,2,5,'#c63873');box(1,-1,4,2,'#c63873');break;
   case 'wing':case 'hook':
    cut([-7,-10,3,-7,8,0,3,7,-7,10,-2,5,-1,0,-2,-5]);
    cut([-3,-7,2,-4,6,0,2,4,-3,7,1,0],light,0);
    if(b.round==='hook')box(-11,-2,13,4,hot);break;
   case 'thorn':
    cut([-12,-5,-3,-3,-6,-7,9,0,-6,7,-3,3,-12,5,-7,0]);dot(0,0,3.5,light);break;
   case 'pip':case 'pod':
    for(const s of [-1,1])cut([-10,s*6,-5,0,1,s*3],c,3);
    core();if(b.round==='pod'){dot(1,2,1.6,'#fc6d77');dot(3,-1,1.2,'#fc6d77')}
    break;
   case 'rock':case 'slag':case 'flint':
    cut([-8,-3,-4,-7,4,-6,8,-1,6,5,-2,7,-7,4]);
    cut([-5,-3,2,-4,5,0,1,4,-4,3],light,0);
    if(b.round==='slag')box(-9,-2,9,3,hot);
    if(b.round==='flint'){box(-13,-5,3,3,c);box(-12,3,3,3,c)}
    break;
   case 'shell':
    cut([-13,-5,2,-6,8,-2,8,3,2,6,-13,5]);
    box(-10,-4,3,9,'#ffcb62');box(-5,-4,3,9,hot);dot(2,0,4,light);break;
   case 'coal':case 'ember':
    cut([-14,-4,-7,-1,-11,-7,0,-4,3,5,-12,6,-8,2,-15,2]);
    core();break;
   case 'star':case 'spark':
    cut([-10,0,-3,-3,0,-10,3,-3,10,0,3,3,0,10,-3,3]);
    dot(0,0,b.round==='spark'?3.4:4.1,light);break;
   case 'crystal':
    cut([-10,0,0,-7,10,0,0,7]);cut([-5,0,0,-4,6,0,0,4],light,0);break;
   case 'eye':
    core();box(-1,-4,3,8,'#80254a');box(-1,-3,2,3,light);break;
   default:core()
  }
  return w
 }
 function draw(g,b,scale){
  if(!b.round)return false;
  const key=b.round+':'+b.r;
  let art=atlas.get(key);if(!art){art=makeSprite(b);atlas.set(key,art)}
  // Only the painted rim and fins grow in a distant view, never the hitbox.
  const edge=Math.round(20*scale*(b.damage===2?1.15:b.affliction?1.12:1));
  g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(b.a);
  g.drawImage(art,-edge,-edge,2*edge,2*edge);g.restore();return true
 }
 return {arm,fly,draw,muzzle,tell,recovery}
})();
