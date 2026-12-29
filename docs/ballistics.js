'use strict';
// The launch owns the form and cycle. Neither swapping weapons nor an echo
// can repaint a shot already in flight. These are small value copies, never
// references back to a hero, enemy, flight map or replay.
const Ballistics=(()=>{
 const traits='ready squall stopper back folded foldedInk mirror face wing geyser season piece element car vent third full phase side cat relay stone pin bee swarm starlet spectral stage beat charge'.split(' ');
 const idOf=b=>b.starlet?8:b.bee?88:b.tracer??b.w;
 // Keep an immutable-by-convention receipt on long-lived traps. Never
 // copy a projectile's ignore list, targets, path or firing actor.
 function stamp(q,b){
  const w=idOf(b);
  if(Number.isInteger(w)&&GUNS[w]){
   q.w=w;q.alt=!!b.alt;q.echo=b.echo;
   for(const k of ['blade','charge','element','third','face','vent'])if(b[k]!=null)q[k]=b[k]
  }
  return q
 }
 function release(r,o,a,id,alt,power,third,echo,accent){
  const g=armOf(id,alt),n=g.mag?(echo===true?25:[0,3,15].includes(id)?29:34):14;
  const record=echo==='replay'?o.rec?.[o.idx]?.shot:r.frame?.shot;
  const phase=echo&&record?.id===id&&record.phase!=null?record.phase:(r.buffs['cycle'+id]??0)-(echo===true?1:0);
  const life=clamp(g.delay*.52,.115,.205);
  const q={kind:'launch',x:o.x+Math.cos(a)*n,y:o.y+Math.sin(a)*n,a,w:id,alt,echo,third,power,ready:accent,
   phase,squall:!!(id===3&&accent),piece:phase%3,season:phase%4,element:phase%5,full:power>=.99,life,max:life};
  if(id===47)q.vent=echo?record?.vent:r.buffs.heat===5;
  if(echo===true){q.x+=Math.sin(a)*8;q.y-=Math.cos(a)*8}
  r.effects.push(q)
 }
 function strike(f,b,e){
  if(!b)return;
  const id=idOf(b);
  if(!Number.isInteger(id)||!GUNS[id])return;
  f.profile=true;f.w=id;f.alt=!!b.alt;f.r=e.r;f.nails=e.nails||0;f.seeds=e.seeds||0;
  f.power=b.power??b.charge??1;
  f.a=b.vane??f.a;
  for(const name of traits)if(b[name]!=null)f[name]=b[name];
  f.life=f.max=f.echo?.17:f.heavy?.296:.246;
  // Centre the contact on the leading surface; a large sprite may be
  // several times wider than an ordinary enemy.
  const d=Math.min(22,e.r*.51);
  f.x=e.x-Math.cos(f.a)*d;f.y=e.y-Math.sin(f.a)*d
 }
 // A projectile keeps its centreline bearing for steering and bouncing.
 // Integrate the offset between two samples, so the hit test and the
 // visible tip follow the very same curve. Finite pulses are distance
 // neutral once the initial motor has settled.
 function course(b,dt){
  const id=b.w,t=b.airtime||0,T=t+dt;
  b.airtime=T;
  if(b.straight||id==null||id<0||!(b.s>0))return;
  let step=b.s*dt,side=0,k=1;
  const mid=t+dt*.5;
  // For darts and thrown objects, velocity changes during the first part
  // of flight. The signed integral is zero at the end of each pulse.
  const pulse=(span,amount)=>{
   if(t>=span)return;
   const a=t/span,c=Math.min(T/span,1);
   k+=amount*(1-a-c)*(c-a)*span/dt
  };
  const sway=(amp,hz,phase=0)=>{side+=amp*(Math.sin(T*hz+phase)-Math.sin(t*hz+phase))};
  const bend=(span,amp)=>{
   if(t>=span)return;
   side+=amp*(Math.sin(Math.min(T/span,1)*Math.PI)-Math.sin(t/span*Math.PI))
  };
  switch(id){
   case 0:if(!b.ready)pulse(.225,.25);break;
   case 2:pulse(.28,.27+(b.pellet||0)*.044);break;
   case 3:if(b.squall)pulse(.165,-.38);break;
   case 7:pulse(.29,.21);break;
   case 8:sway(4.2,30);break;
   case 10:pulse(.58,-.64);break;
   case 11:pulse(.88,-.65);break;
   case 15:pulse(.154,-.36);break;
   case 18:pulse(.31,.22);break;
   case 19:pulse(.68,.61);bend(.37,(b.pellet||0)*13);break;
   case 21:{const z=Math.floor(mid*20)%4;side=dt*[1,-1,-1,1][z]*137;break}
   case 23:bend(.34,-9);sway(2.5,39);break;
   case 24:pulse(.33,-.28);break;
   case 26:sway(6.6,24);break;
   case 28:pulse(.66,.37);sway(4.6,23,(b.pellet||0)*1.45);break;
   case 29:k+=.51*Math.cos(39*mid);break;
   case 32:pulse(.59,.59);break;
   case 33:if(!b.back)bend(.54,(b.wing||0)*28);break;
   case 34:pulse(.31,-.38);break;
   case 35:k+=.64*Math.sin(mid*10*Math.PI);break;
   case 36:if(b.fragment)sway(7,25);else bend(.393,8);break;
   case 38:pulse(.73,.52);break;
   case 39:k+=.24*Math.cos(mid*17);break;
   case 43:sway(9,11);break;
   case 44:pulse(.28,.43);sway(3,19);break;
   case 47:if(b.alt)pulse(.57,b.vent?-.46:.56);break;
   case 48:sway(4,34);break;
   case 49:if(b.alt){pulse(.77,-.43);sway(4.6,15)}break;
   case 52:sway(6,14);pulse(.46,.32);break;
   case 55:pulse(.42,.5);break;
   case 56:pulse(.46,.44);bend(.43,7);break;
   case 57:pulse(.67,b.third?.57:.41);break;
   case 59:pulse(.563,-.72);sway(2.8,26);break;
   case 61:if(!b.third){pulse(.35,.53);sway(3,24)}break;
   case 63:sway(10,21);k+=.19*Math.sin(21*mid);break;
   case 64:if(b.piece===0)pulse(.33,.38);else if(b.piece===2)pulse(.31,-.64);break;
   case 65:
    if(!b.season)sway(5.5,22);
    if(b.season===1)pulse(.31,-.44);
    if(b.season===2){sway(8,17);pulse(.29,.3)}
    break;
   case 68:k+=.22*Math.sin((b.element+1)*mid*14);break;
   case 83:if(!b.stone)pulse(.47,.31);break;
   case 85:pulse(.66,.46);break;
   case 87:k+=.36*Math.sin(mid*23);sway(2.6,19);break;
   case 88:pulse(.51,.32);sway(3.7,31);break;
   case 89:pulse(.63,.46);break;
   case 91:bend(.299,b.phase?8:-8);break;
   case 92:pulse(.37,.18+.19*(b.power??1));break;
   case 95:pulse(.82,.49);break;
   case 96:bend(.38,9);pulse(.65,.31);break;
   case 97:if(b.phase===1)sway(3,36);break;
   case 98:if(!b.back){bend(.45,13);pulse(.45,.26)}break;
   case 100:pulse(.367,-.45*(b.power??1));break;
   case 101:k+=.25*Math.cos(mid*53);break;
   case 102:if(b.alt){pulse(.537,.48);sway(8,17)}else bend(.32,(b.phase-1)*6);break;
   case 103:sway(7,19);break;
   case 105:sway(4,29);k+=.17*Math.cos(mid*29);break;
   case 106:if(!b.relay){bend(.27,-9);pulse(.46,-.37)}break;
   case 107:pulse(.76,.28);break;
   case 108:pulse(.36,-.26);break;
   case 110:sway(9.5,15);break;
   case 112:pulse(.77,.54);break;
   case 113:if(b.third){pulse(.64,-.36);sway(6,19)}else pulse(.219,-.29);break;
   case 115:k+=.39*Math.cos(mid*21);break;
   case 116:if(b.cat!==8)bend(.19,(b.cat%2?1:-1)*9);break;
   case 118:pulse(.68,b.alt?-.39:.32);break;
   case 119:pulse(.285,-.25*(b.power??1));break
  }
  const front=step*k;
  b.vane=side?b.a+Math.atan2(side,front):b.a;
  return side?Math.hypot(front,side):front
 }
 return {release,strike,course,idOf,stamp}
})();
