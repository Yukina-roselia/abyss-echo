'use strict';
function fieldArt(kit){
 const {canvas,rect,pts,edge,glow,circle,line,words,shadow,ink,gold,milk,aqua}=kit;
 const palettes=[
  ['#2463a4','#579dcd','#7bcff0','#c7f3ff','#28417f','#f6faff','#89feff'],
  ['#8b3628','#d4602e','#ff912d','#ffdd52','#a96218','#ffbc24','#fff18b'],
  ['#1b594a','#338450','#71be50','#b4eb65','#206555','#77df5b','#efffa2'],
  ['#771d62','#be286f','#f4498b','#ff93b6','#601d76','#c653c1','#ffcae9'],
  ['#351828','#5f2f2a','#8b4330','#e69949','#ae1821','#fb3940','#ff9564'],
  ['#180e44','#281965','#392b9b','#7256d0','#4236bb','#8067ff','#9af9ff']
 ];
 function dress(p,h,i){
  if(h===6){
   p('#6e3717',5,6,19,4,6,8,5,9,2,14,10,8);p(gold,5,5,19,3,6,6,3,10,1,1,2,5,2,3,3,4,4,5,5,4);
   p(ink,1,14,11,9,3,12,7,12);p('#edb225',2,15,9,7,4,13,5,10);
   p('#ffec9a',2,1,1,4,4,5,3,1,7,6,15,1,7,9,1,6,3,16,1,5,5,14,4,1);
   p('#e0392c',4,16,5,5,16,4,5,5);p('#fff9bb',6,17,1,3,18,4,2,2,5,18,3,1,12,18,3,2)
  }
  if(h===7){
   p('#5232c3',4,4,6,13,2,11,5,8,19,2,4,5);p('#906dfc',4,7,2,8,2,13,2,5,6,4,3,2,11,15,8,2);
   p('#5df2ff',5,5,1,5,7,4,2,1,14,11,1,1,20,11,1,1,16,16,2,2,1,8,1,2);
   p(gold,8,4,3,7,6,6,7,2,16,2,2,5,17,6,4,2,21,4,1,3,13,14,5,1,15,16,1,2);
   p('#fffed5',8,6,3,2,9,5,1,4,17,4,1,2)
  }
  if(h===2){
   p('#3965b4',2,5,24,4,5,3,17,4,6,1,13,4);p('#162356',3,6,22,3,6,3,15,4,8,1,9,4);
   p('#e2ffff',1,7,24,1,14,4,7,1,7,2,5,1,6,9,3,7,7,14,3,3);
   p('#60d5ff',16,4,6,4,18,3,2,6,5,10,2,6,6,15,3,4);p(milk,18,4,2,3,6,12,2,2)
  }
  if(h===3){
   p('#9d532e',5,4,18,3,8,2,6,7,16,2,6,7);
   p(gold,8,2,6,6,16,2,6,6,13,4,4,2);p(ink,9,3,4,4,17,3,4,4);
   p('#f07624',9,4,3,3,17,4,3,3);p(milk,9,4,2,2,17,4,2,2);
   p('#834c30',4,16,8,5,8,18,3,4);p('#f7a331',6,17,4,2,13,12,2,1)
  }
  if(h===4){
   p('#164137',5,3,5,12,4,6,4,10,7,1,13,5,2,8,4,5);p('#41804a',6,3,4,10,8,1,10,4,5,7,3,7);
   p('#a1da4a',10,2,7,2,8,4,3,3,13,1,5,2);
   p('#ffe1ad',2,9,8,2,5,11,5,2);p('#ce8359',5,10,4,1,8,12,2,1);
   p(gold,7,12,1,3,12,15,2,2,9,5,4,1,10,4,2,3)
  }
  if(h===5){
   p('#bb2874',4,6,6,8,4,11,3,6,1,15+i,5,3);
   p('#301635',5,0,3,6,7,3,4,5,21,1,3,6,20,3,3,5);
   p('#71296a',6,2,1,3,8,5,2,2,22,2,1,3,21,5,1,2);p(gold,6,4,4,1,21,4,3,1,10,11,1,4,12,15,4,2);
   p('#ff80e3',13,15,2,3,8,12,2,2)
  }
 }
 function dummy(g,e,step){
  g.save();g.translate(e.x,e.y);g.rotate(Math.max(0,e.hit)*2);shadow(g,0,20,25,7);
  const p=(col,...a)=>pts(g,col,...a);
  p(ink,-22,12,44,12,-7,-28,14,42,-26,-8,52,11);p('#ab6835',-20,15,40,6,-4,-25,8,40,-24,-6,48,7);
  p('#e3a456',-15,15,30,3,-24,-7,48,2);p(gold,-2,5,4,8);
  circle(g,0,-10,22,ink,true);circle(g,0,-10,19,'#d66552',true);circle(g,0,-10,13,milk,true);circle(g,0,-10,7,'#c93b4d',true);
  circle(g,0,-10,3,gold,true);
  if(e.hit>0)circle(g,0,-10,19,'#fff59b81',true);
  g.restore()
 }
 const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const turn=Math.PI*2;
 // Keep range at the simulation radius. Motion belongs to the spell itself,
 // never an extra shrinking circle that looks like a second hitbox.
 function shard(g,c,...pts){
  g.beginPath();g.moveTo(pts[0],pts[1]);
  for(let k=2;k<pts.length;k+=2)g.lineTo(pts[k],pts[k+1]);
  g.closePath();g.fillStyle=c;g.fill()
 }
 function winter(g,o,t){
  const {x,y,r}=o;
  circle(g,x,y,r,'#46c2ff2b',true);
  for(let i=0;i<6;i++){
   const a=i*turn/6,c=Math.cos(a),s=Math.sin(a);
   const branch=(p,b,q,d,h,w)=>line(g,x+r*(p*c-b*s),y+r*(p*s+b*c),x+r*(q*c-d*s),y+r*(q*s+d*c),h,w);
   branch(.06,0,1,0,'#2d65cc77',9);branch(.06,0,1,0,'#aff7ff9c',3);
   for(const side of [-1,1]){
    branch(.32,0,.48,.18*side,'#a8efff80',3);
    branch(.61,0,.77,.16*side,'#ddffffa8',4);
    branch(.79,.11*side,.995,0,'#8aedffce',4);
    branch(.87,.05*side,.995,0,'#e0ffff',3)
   }
   // Glints travel out from the hub with each damage pulse.
   const d=r*(calm?.53:.12+.75*(1-Math.max(0,o.cd||0)/.46));
   rect(g,x+d*c-3,y+d*s-3,7,7,'#deffff');
   const u=a+.53,w=r*(.64+.09*Math.sin(i*13+t*1.7));
   const dx=x+w*Math.cos(u),dy=y+w*Math.sin(u);
   rect(g,dx-6,dy-1,12,3,'#97eeff');rect(g,dx-1,dy-6,3,12,'#d6ffff')
  }
  // Three gems light only after the corresponding hits counted for a shield.
  for(let i=-1;i<=1;i++){
   const u=x+i*16,v=y-51;
   rect(g,u-6,v-6,12,12,ink);rect(g,u-3,v-9,6,18,ink);
   circle(g,u,v,4,o.sigils>i+1?'#beffff':'#405f89',true)
  }
 }
 function ward(g,p,t){
  g.save();g.translate(p.x,p.y);
  circle(g,0,0,87,'#ffcc491c',true);
  g.rotate(.35*Math.sin(t*3));
  for(let j=0;j<4;j++){
   g.rotate(turn*.25);
   // Four opposed horseshoes with a gap for returning projectiles.
   g.beginPath();g.arc(0,0,84,-.48,.48);g.strokeStyle='#72341dc2';g.lineWidth=9;g.stroke();
   g.strokeStyle=gold;g.lineWidth=5;g.stroke();
   for(const k of [-1,1]){
    line(g,74,k*38,66,k*29,'#ffefb7',8);
    const v=57+9*Math.sin(t*7);
    line(g,v,7*k,v+10,0,'#ffed92',3)
   }
  }
  g.restore()
 }
 function execution(g,e){
  const n=Math.max(0,Math.min(1,e.marked/2.5)),r=e.r+8+12*n;
  const ripe=!e.boss&&e.hp<=e.max*.42,c=ripe?'#ffdf75':'#ff86db';
  g.save();g.translate(e.x,e.y);
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   shard(g,'#321039',r-5,-18,r+13,-12,r+3,14,r-7,19,r,-5);
   shard(g,c,r,-13,r+10,-10,r+2,10,r-3,15,r+3,-6);
   rect(g,r+3,-8,5,4,milk);g.restore()
  }
  // The suspended blade falls toward the target. Gold means an execution.
  const y=-e.r-11-15*n;
  shard(g,ink,-12,y-5,0,y-12,12,y-5,0,y+11);
  shard(g,c,-8,y-4,0,y-8,8,y-4,0,y+7);
  shard(g,milk,0,y-8,8,y-4,0,y+6);
  if(ripe){rect(g,-14,y-7,5,4,gold);rect(g,9,y-7,5,4,gold)}
  g.restore()
 }
 // Five phases, five silhouettes. Preserve a common contact radius for field
 // intersections. The earth barrier intercepts shots inside its smaller wall.
 function seal(g,o,t,c){
  const r=o.r,n=o.element||0;
  const pulse=calm?0:1-Math.max(0,o.cd||0)/.36;
  const rad=r*(n===4?.83:1);
  for(let j=0;j<4;j++){
   g.save();g.rotate(turn*j/4);
   switch(n){
    case 0:{ // Metal — polished spears descend on each pulse.
     const y=-rad+13*(1-pulse);
     shard(g,c+'d6',-10,y+27,0,y,10,y+27,0,y+22);
     shard(g,milk,0,y,5,y+21,0,y+18);
     rect(g,-2,y+24,4,17,c);rect(g,-10,y+27,20,3,c);
     line(g,0,y+44,0,y+59,c+'7e',3);break
    }
    case 1:{ // Wood — stems grow from the inside, opening into paired leaves.
     const y=-rad*(.77+.22*pulse);
     line(g,0,-rad*.26,0,y,c+'ba',3);
     for(let s of [-1,1]){
      const v=y+(s<0?17:1);
      shard(g,c+'d0',0,v+25,s*15,v+19,s*20,v,s*4,v+9);
      line(g,0,v+25,s*11,v+13,milk,2)
     }break
    }
    case 2:{ // Water — broken waves flow transversely.
     const y=-rad*.7,dx=calm?0:Math.sin(t*6)*7;
     for(let i=0;i<3;i++){
      const x=dx+i*18-22,v=y+(i===1?-7:3);
      shard(g,c+'c4',x-13,v+12,x-3,v+3,x+3,v-9,x+14,v-11,x+7,v-3,x+8,v+5,x+18,v+12);
      rect(g,x+2,v-10,10,4,milk)
     }
     rect(g,dx-12,y+18,32,3,c);break
    }
    case 3:{ // Fire — tapered flames lick outward at different heights.
     const y=-rad*.51;
     for(let i=-1;i<=1;i++){
      const x=i*14,h=rad*(.36-.13*Math.abs(i))+(calm?0:Math.sin(i*3+t*14)*5);
      shard(g,c+'d0',x-10,y,x-5,y-h*.65,x,y-h*.49,x+6,y-h,x+11,y-6,x+3,y+7);
      shard(g,'#ffe686',x-4,y,x+3,y-h*.48,x+5,y)
     }break
    }
    case 4:{ // Earth — staggered ramparts close from the four sides.
     for(let i=-1;i<=1;i++){
      const x=i*19-9,y=-rad+Math.abs(i)*7;
      const h=9+(calm?5:9*Math.max(0,Math.cos(i*2+t*6)));
      rect(g,x,y,17,h+5,'#683e3fb3');rect(g,x,y,16,h,c+'df');
      rect(g,x,y,16,4,'#fff2c3');rect(g,x+12,y+4,4,h-4,'#906346')
     }break
    }
   }
   g.restore()
  }
  // A five-point knot remains visible between the larger glyphs.
  g.beginPath();
  for(let j=0;j<=5;j++){
   const a=j*turn*.4-turn*.25,x=Math.cos(a)*rad*.27,y=Math.sin(a)*rad*.27;
   if(!j)g.moveTo(x,y);else g.lineTo(x,y)
  }
  g.strokeStyle=c+'a3';g.lineWidth=2.6;g.stroke()
 }
 function hive(g,o,t){
  g.globalAlpha*=Math.min(1,o.life*6);
  glow(g,0,0,40,'#ffae2c',.4);
  for(let j=0;j<7;j++){
   const a=j*turn/6,x=j?Math.cos(a)*15:0,y=j?Math.sin(a)*15:0;
   shard(g,ink,x-9,y-5,x,y-11,x+9,y-5,x+9,y+5,x,y+11,x-9,y+5);
   shard(g,j?'#ffa940':'#fff4a9',x-7,y-4,x,y-8,x+7,y-4,x+7,y+4,x,y+8,x-7,y+4);
   rect(g,x-4,y-3,8,7,j?'#ab5528':'#492137');
   rect(g,x-3,y-5,6,2,'#fff1a8')
  }
  // Nectar drips and two scout bees mark a turret, never an area of damage.
  for(let s of [-1,1]){
   rect(g,s*7-2,18,5,s<0?9:5,'#ffc048');
   const a=t*4+s*turn*.25,x=Math.cos(a)*32,y=-10+Math.sin(a*3)*19;
   rect(g,x-7,y-5,14,10,ink);rect(g,x-5,y-3,10,6,gold);rect(g,x-2,y-3,3,6,ink);
   rect(g,x-3,y-9+2*Math.sin(t*31),6,5,'#bafaff')
  }
  if(o.cd>.19)rect(g,-3,-3,6,6,milk)
 }
 const friendly=new Set(['meteor','lightning','rain','seal','kernel','pinecone','blossom','duststorm','surf','slag']);
 function patch(g,o,t,z){
  const r=o.r,c=o.color,q=1-z;
  // Only these skills deal damage in a disk. Clock, jet, mirror and lantern
  // are drawn separately, using their actual shape in SigilArt.
  circle(g,0,0,r,c+'19',true);
  switch(o.kind){
   case 'meteor':{
    const ghost=c==='#74ffff',hot=ghost?'#5bcfff':'#ff792b',rim=ghost?'#caffff':'#ffe481';
    for(let i=0;i<4;i++){
     g.rotate(turn*.25);
     const d=r-12*z;
     shard(g,c+'bc',-12,-d,0,-d+11,12,-d,0,-d+18)
    }
    g.translate(-75*q,-236*q);
    g.save();g.rotate(Math.atan2(236,75));
    ArmsFX.flight(g,{w:25,echo:ghost,color:hot,r:15},t);g.restore();
    glow(g,0,0,42,hot,.52);
    shard(g,hot+'a0',-16,7,-34,-72,-14,-47,-19,-76,13,-4);
    shard(g,rim+'ce',-7,7,-18,-49,10,-7);
    for(let j=0;j<4;j++)rect(g,(j%2?-27:6)-j*2,-23-j*12,4,9,hot);
    shard(g,hot,-17,-7,-8,-17,8,-15,18,-2,11,14,-4,19,-16,8);
    shard(g,rim,-13,3,0,-12,13,-2,8,11,-4,15);
    shard(g,milk,-6,6,5,-5,8,6,0,12);break
   }
   case 'rain':
    for(let j=0;j<9;j++){
     const x=Math.cos(j*2.4)*j*10,y=Math.sin(j*2.4)*j*10;
     const h=q*(39+j*6),a=x+h*.255,b=y-h;
     line(g,x-5,y+1,x+6,y-1,c+'a6',3);
     line(g,a,b,a+8,b-32,'#419d69',5);line(g,a,b,a+8,b-32,'#efffd2',2);
     shard(g,c,a,b+4,a-4,b-10,a+9,b-7);
     shard(g,c,a+6,b-20,a+2,b-28,a+7,b-35,a+9,b-26,a+14,b-32,a+12,b-24)
    }
    break;
   case 'lightning':{
    const x=25*q,y=-130*q;
    line(g,0,0,25,-130,c+'57',2);
    g.translate(x,y);
    shard(g,'#3263ba',-6,-57,21,-57,1,-30,15,-30,-5,3,0,-21,-15,-21);
    shard(g,c,-2,-53,15,-53,-4,-26,10,-26,-3,1,3,-24,-10,-24);
    line(g,5,-49,-2,-30,milk,3);
    for(const s of [-1,1]){
     line(g,8*s,-32,16*s,-19,c,3);line(g,16*s,-19,25*s,-26,c,2)
    }break
   }
   case 'kernel':
    g.translate(0,-7*Math.sin(z*Math.PI));g.rotate(.28*Math.sin(z*9));
    rect(g,-9,-11,18,22,ink);rect(g,-12,-7,24,13,ink);
    rect(g,-7,-9,14,17,'#ef9124');rect(g,-10,-5,20,10,'#ffca43');rect(g,-6,-7,9,6,milk);
    for(const i of [-1,1]){
     const x=i*(9+14*z);
     line(g,x,-8,x+i*8,-17,c,3);rect(g,x+i*11-2,-22,5,5,milk)
    }break;
   case 'pinecone':
    rect(g,-3,-20,6,8,'#9bc173');
    for(let j=0;j<4;j++){
     const n=j===1?3:j===3?1:2;
     for(let k=0;k<n;k++){
      const x=(k-(n-1)*.5)*(10+8*z),y=-14+j*8;
      shard(g,'#522739',x-8,y,x+8,y,x+5,y+10,x,y+13,x-5,y+10);
      shard(g,c,x-6,y+2,x+6,y+2,x,y+10);rect(g,x-4,y+2,8,3,gold)
     }
    }
    rect(g,-2,-6,4,12,milk);break;
   case 'blossom':
    for(let j=0;j<8;j++){
     const d=r*(.16+.68*z);
     g.rotate(turn/8);
     line(g,0,0,d,0,c+'b4',2.7);
     shard(g,j%2?c:'#ffc562',d-22,0,d-5,-8,d+7,-4,d+3,0,d+7,4,d-5,8);
     line(g,d-18,0,d-3,0,milk,2)
    }
    break;
   case 'surf':{
    const h=10+42*z;
    for(const s of [-1,1]){
     g.save();g.scale(s,1);
     shard(g,'#3477cec9',0,9,2,-h,17,-h+17,33,-h+13,49,-h+24,25,-h+22,27,4,55,9,27,15);
     shard(g,c,2,4,4,-h,16,-h+10,14,-h+20,10,-h+15,12,2);
     rect(g,22,-h+11,13,5,milk);rect(g,41,-h+3,5,7,c);rect(g,28,12,18,4,c);g.restore()
    }
    rect(g,-3,-h-6,6,h,milk);break
   }
   case 'slag':
    for(let j=0;j<7;j++){
     g.rotate(turn/7);
     const w=r*(.14+.06*(j%3)),x=r*(j%2?.39:.54),y=8*Math.sin(j*7);
     shard(g,'#6d2c2dbb',x-w,y-9,x,y-w,x+w,y-3,x+w*.7,y+12,x-w+2,y+7);
     line(g,x-w,y-8,x,y-w,'#ff8936',5);line(g,x,y-w,x+w,y-3,'#ffd570',3);
     line(g,x,y-w,x-9,y+3,c,2.4);
     const u=(t*3+j*.33)%1;
     rect(g,x-3,y-w-21*u,5,5,'#ffe181')
    }
    break;
   case 'duststorm':
    // Counter-clockwise streamers follow the inward force on an enemy.
    for(let j=0;j<3;j++){
     let x,y;
     for(let i=0;i<=12;i++){
      const a=turn*j/3-t*2.95-.197*i,d=r*(.98-i*.073);
      const u=Math.cos(a)*d,v=Math.sin(a)*d;
      if(i){
       line(g,x,y,u,v,i<5?'#bc66396b':'#f599448a',10-i*.51);
       if(i%4)line(g,x,y,u,v,i%2?c:'#ffe5a0',3);
       if(i%2)rect(g,u-2+Math.cos(a)*11,v-2+Math.sin(a)*11,4,5,c)
      }
      x=u;y=v
     }
    }
    break;
   case 'seal':seal(g,o,t,c);break
  }
 }
 function field(g,r,t,label){
  const k=r.buffs,p=r.p;
  if(calm)t=0;

  if(k.fireline&&r.sight(k.fireline.a,k.fireline.b,2)){
   const {a,b,cd}=k.fireline,on=cd<=0;
   g.save();
   if(!on)g.setLineDash([4,6]);
   line(g,a.x,a.y,b.x,b.y,'#462d34ba',6);
   line(g,a.x,a.y,b.x,b.y,on?'#ffd269':'#f695617d',3);
   if(on){
    for(let j=1;j<5;j++){
     const f=j/5,x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f;
     rect(g,x-2,y-2,5,5,'#fff5bc')
    }
   }
   g.restore()
  }
  if(k.winter)winter(g,k.winter,t);
  if(k.swords>0){
   const center=k.swordFocus?.until>r.time?k.swordFocus:p;
   for(let i=0;i<4;i++){
    const a=t*7+i*TAU*.25;g.save();g.translate(center.x,center.y);g.rotate(a);
    g.beginPath();g.arc(0,0,68,-1.21,0);g.strokeStyle='#69fbef98';g.lineWidth=3;g.stroke();
    glow(g,68,0,30,aqua,.35);rect(g,52,-4,31,8,'#55fffc');rect(g,54,-2,31,4,milk);rect(g,52,-8,4,16,gold);g.restore()
   }
  }
  if(k.magnet>0)ward(g,p,t);
  if(k.wind>0||p.evade>0){
   glow(g,p.x,p.y,54,'#8cff7e',.36);
   for(const s of [-1,1])for(let j=0;j<3;j++){
    const x=p.x+s*(18+3*j),y=p.y+11*j-7,h=10+4*Math.sin(t*8+j);
    shard(g,j===0?'#efffc1':'#92ff95c7',x,y,x+17*s,y-h,x+13*s,y,x+3*s,y+5)
   }
  }
  if(k.pull>0){
   const l=TAU/14;
   for(let i=0;i<14;i++){
    let a=i*l+t*4,d=34+(k.pull*295+58*i)%197;
    line(g,p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,p.x+Math.cos(a-.23)*(d+26),p.y+Math.sin(a-.23)*(d+26),'#fd81ce',3)
   }
  }
  const clip=(o,d,len,col,width)=>{
   const u=Math.cos(d)*len,v=Math.sin(d)*len;
   line(g,o.x-u,o.y-v,o.x+u,o.y+v,col,width)
  };
  for(let o of r.hazards){
   if(o.life<=0||o.work||o.kind==='venom'||o.kind==='hookline')continue;
   if(o.kind==='hive'){
    g.save();g.translate(o.x,o.y);hive(g,o,t);g.restore();continue
   }
   if(!o.color)continue;
   const v=1-o.life/o.max;
   if(o.kind==='cross'||o.kind==='rift'){
    let bad=o.kind==='cross';
    for(let i=0;i<2;i++){
     const d=o.a+i*Math.PI/2;
     clip(o,d,1400,o.color+'44',bad?20:8);clip(o,d,1400,o.color,2);
     clip(o,d,1400*v,bad?'#ffe4a6':'#fdfffb',2)
    }
    if(bad)label(g,'!',o.x,o.y,'#ffe677',20)
   }else if(friendly.has(o.kind)){
    g.save();g.translate(o.x,o.y);patch(g,o,t,v);g.restore()
   }
  }
  for(let e of r.enemies){
   if(e.act==='beam'){
    const x=e.x+Math.cos(e.aim)*1400,y=e.y+Math.sin(e.aim)*1400,k=1-e.wait/e.duration;
    line(g,e.x,e.y,x,y,'#ff376459',23);line(g,e.x,e.y,x,y,'#ff5270',3);
    line(g,e.x,e.y,e.x+(x-e.x)*k,e.y+(y-e.y)*k,'#ffe795',3)
   }
   if(e.marked>0)execution(g,e)
  }
 }
 const sprites=[];
 function companion(id){
  if(sprites[id])return sprites[id];
  const c=canvas(21,18),g=c.getContext('2d'),p=(col,...a)=>pts(g,col,...a);
  if(id===0){
   // A moss cat carrying a bright leaf on the top of its hood.
   p('#437241',1,9,4,7,0,7,3,5,3,13,8,3,5,4,4,8,15,4,4,8,4,7,16,7,7,14,11,3);
   p('#82c94f',1,8,2,4,3,12,4,2,6,5,2,4,16,5,2,4,5,8,14,5,8,6,8,9);
   p('#e6ed99',7,10,12,4,9,14,7,1,1,8,2,2,6,5,1,2,17,5,1,2);
   p('#1e3933',8,9,2,3,16,9,2,3,12,12,2,1);p('#f8985c',7,12,2,1,17,12,2,1);
   p('#409147',11,3,2,4,8,2,4,2,12,1,4,2,14,0,3,2);p('#c2ff69',9,2,2,1,12,1,3,1);
   p('#ffd348',11,14,3,2);p(milk,12,14,1,1,9,9,1,1,17,9,1,1)
  }else if(id===1){
   p('#8e3238',1,3,2,9,3,5,4,6,6,7,13,7,5,10,11,6,9,4,9,6);
   p('#d05a27',4,7,3,4,7,9,10,6,9,5,9,8,16,9,5,4);
   p('#ff8831',2,5,1,4,10,6,8,3,11,9,9,3,6,12,4,3);
   p('#ffcd67',1,2,2,4,7,2,3,4,9,4,2,3,14,2,2,4,16,1,2,3,10,13,7,2,11,15,4,1,18,12,3,1);
   p(ink,13,8,3,3,18,9,1,1);p(milk,14,8,1,1,8,2,1,2,17,1,1,2);
   p('#fd4b1e',0,13,3,3,2,11,2,3,3,14,4,2);p('#ffef68',1,13,2,2)
  }else{
   p('#5949b8',0,4,3,4,3,6,3,6,0,11,6,2,6,7,14,6,9,5,9,10,8,11,11,3);
   p('#8d7cff',1,6,2,2,4,9,5,2,7,7,11,5,10,5,6,8,16,9,5,3);
   p('#d4f6ff',5,10,5,1,9,12,11,2,10,14,8,1,12,6,4,1,1,4,2,1);
   p('#4b69d1',8,11,5,3,7,13,4,3);p('#a6f6ff',8,14,2,1,4,11,2,1);
   p(ink,15,9,2,3);p(milk,16,9,1,1,9,8,1,1);
   p('#ffd876',11,0,1,5,9,2,5,1,17,4,1,1);p(milk,11,2,1,1)
  }
  return sprites[id]=edge(c)
 }
 return {palettes,dress,dummy,field,companion}
}
