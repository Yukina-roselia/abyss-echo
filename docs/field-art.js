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
 function monster(id,step){
  const boss=id===13,size=boss?60:32,c=canvas(size),g=c.getContext('2d'),p=(col,...a)=>pts(g,col,...a);
  const pair=(col,x,y,w,h)=>p(col,x,y,w,h,size-x-w,y,w,h);
  const purple='#6045ac',light='#bd93ff',bright='#fff0fe',red='#ff4264',dark='#252046',blue='#7669e1';
  function eye(x,y,w=3){p(ink,x-2,y-1,w+4,6);p(red,x,y,w,4);p(milk,x+1,y,Math.max(1,w-2),2)}
  if(boss){
   const ruby='#fb4584';
   for(let side of [1,-1]){
    g.save();if(side<0){g.translate(size,0);g.scale(-1,1)}
    g.translate(0,step*side);
    for(let k=0;k<4;k++){
     const x=k*3,y=8+k*7;for(let j=0;j<11-k*2;j++){
      p('#473386',x+j,y+j*2,4,9-k);p('#7954c2',x+j+1,y+j*2,3,6-k);p('#dab3ff',x+j,y+j*2,2,3)
     }
    }
    p(dark,2,32,10,11,4,29,6,17);p(blue,3,33,8,9,5,30,4,15);p(aqua,5,32,4,11,4,36,6,4);p(milk,6,35,2,5);
    g.restore()
   }
   for(let j=0;j<6;j++){
    let x=14+j*5,y=28+j%2,h=26-j%2*4;
    p(dark,x,y,7,h);p(purple,x+1,y+2,4,h-4);p(blue,x+2,y+9,2,h-15);p(light,x+3,y+h-3,1,5)
   }
   p(dark,14,20,32,18,17,15,26,25,20,12,20,30);
   p(purple,15,21,30,11,19,15,22,18);p(ink,18,19,24,14,22,27,16,7);
   pair(gold,13,26,5,15);pair(bright,11,29,9,4);pair(light,16,31,7,5);
   for(let j=0;j<5;j++){pair(gold,15+j,6+j*2,4,10);pair(bright,16+j,7+j*2,2,3)}
   p('#e4a44d',18,13,24,8,25,9,10,11,28,0,4,14);p(gold,20,13,20,5,27,5,6,13);
   p(ruby,26,10,8,9,28,7,4,15);p(milk,28,9,3,7);
   eye(22,23,5);eye(33,23,5);
   pair('#fff2d4',16,18,10,2);pair('#e59153',20,20,7,2);
   p(gold,19,34,22,3,24,37,12,4,28,37,4,17);p(purple,25,36,10,8);
   p(ruby,26,37,8,7,28,35,4,11);p(milk,29,37,2,5)
  }else if(id===14){
   pair(blue,4,10+step,6,10);pair(light,2,8+step,4,6);pair(bright,3,8+step,2,3);
   p(dark,9,6,14,19,6,10,20,11);p(blue,10,6,12,18,7,11,18,9);p(gold,8,9,16,3,10,5,12,2,14,1,4,6,10,21,12,3,15,25,2,5);
   eye(13,13,6);p(bright,12,5,8,1,12,21,3,1)
  }else if(id===15){
   pair('#583484',8,18,5,11);pair('#a273cb',6,27-step,7,4);p(purple,10,11,12,14,7,6,18,9);
   pair(light,6,4,4,9);pair(gold,5,1,2,6);pair(bright,8,7,5,2);eye(10,10,4);eye(18,10,4);
   for(let j=0;j<5;j++){pair('#9675fb',1+j,17+j,4,6);pair('#efadff',2+j,18+j,3,3);pair(bright,1+j,18+j,1,3)}
   pair(milk,1,9+step,2,9)
  }else if(id===16||id===18){
   const elite=id===18;
   p(dark,9,10,15,18,7,19,19,10);p(purple,11,15,10,12,8,22,16,5);pair(light,7,27+step,5,3);
   p(ink,6,10,20,7,10,6,12,12);p(blue,6,8,20,4,9,5,14,4,11,3,10,3);
   pair(elite?gold:aqua,7,8,5,2);p(light,9,5,8,2);eye(13,12,6);
   p('#694255',21,15,4,16);p(red,20,11,7,8,22,9,3,12);p(bright,22,12,2,4);p(gold,20,20,7,2);
   if(elite){pair(gold,4,1,3,8);pair(light,2,17,6,7);pair('#de76ed',3,18,4,5);p(gold,13,1,6,7);p(bright,15,2,2,4)}
  }else if(id===17){
   for(let j=0;j<5;j++)for(let k=0;k<6;k++)p(k>3?'#fe99fc':blue,6+j*4+Math.round(Math.sin(j+k*.6+step)*2),17+k*2,3,3);
   p('#8d53d7',4,9,24,11,8,5,16,15,11,3,10,14);p(light,8,7,15,9,11,5,11,10,4,14,24,3);
   p(milk,10,7,4,3,14,5,5,2);p('#ff83c7',3,16,26,4);eye(10,13,3);eye(19,13,3)
  }else{
   pair(dark,8,19,7,12);pair(blue,7,26+step,7,4);
   p(purple,6,7,20,17,9,4,14,15);pair(light,7,8,7,3);p(gold,10,5,12,2,14,1,4,7);eye(13,10,6);
   p(red,10,17,12,4,14,15,4,9);p(milk,15,17,2,4);
   pair(dark,1,10,7,17);pair(blue,1,11,6,13);pair(light,1,10,7,4);pair(gold,2,19,5,2);pair('#f7a2ff',3,13,2,4)
  }
  return edge(c)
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
 function field(g,r,t,label){
  const k=r.buffs,p=r.p;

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
  if(k.winter){
   const o=k.winter;
   for(let i=-1;i<=1;i++){
    const x=o.x+i*15,y=o.y-49;
    circle(g,x,y,6,ink,true);circle(g,x,y,4,o.sigils>i+1?'#beffff':'#405f89',true)
   }
   circle(g,o.x,o.y,o.r,'#3aaff930',true);circle(g,o.x,o.y,o.r,'#8cdfff',false,2);
   for(let j=0;j<28;j++){
    let a=j*2.41+t*.42,rad=o.r*(.18+.027*j);
    const x=o.x+Math.cos(a)*rad,y=o.y+Math.sin(a)*rad;
    rect(g,x-3,y,7,2,'#beeeff');rect(g,x,y-3,2,7,'#d7fbfc')
   }
  }
  if(k.swords>0){
   for(let i=0;i<4;i++){
    const a=t*7+i*TAU*.25;g.save();g.translate(p.x,p.y);g.rotate(a);
    g.beginPath();g.arc(0,0,68,-1.21,0);g.strokeStyle='#69fbef98';g.lineWidth=3;g.stroke();
    glow(g,68,0,30,aqua,.35);rect(g,52,-4,31,8,'#55fffc');rect(g,54,-2,31,4,milk);rect(g,52,-8,4,16,gold);g.restore()
   }
  }
  if(k.magnet>0){
   circle(g,p.x,p.y,87,'#ffcb581c',true);circle(g,p.x,p.y,87,gold,false,2);
   for(let j=0;j<6;j++)rect(g,p.x+Math.cos(t*4+j*TAU/6)*87-4,p.y+Math.sin(t*4+j*TAU/6)*87-4,8,8,'#fff5ac')
  }
  if(k.wind>0||p.evade>0){
   glow(g,p.x,p.y,54,'#8cff7e',.36);circle(g,p.x,p.y,32,'#c9ff91a0')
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
   if(!o.color||o.work)continue;
   const v=1-o.life/o.max;
   if(o.kind==='cross'||o.kind==='rift'){
    let bad=o.kind==='cross';
    for(let i=0;i<2;i++){
     const d=o.a+i*Math.PI/2;
     clip(o,d,1400,o.color+'44',bad?20:8);clip(o,d,1400,o.color,2);
     clip(o,d,1400*v,bad?'#ffe4a6':'#fdfffb',2)
    }
    if(bad)label(g,'!',o.x,o.y,'#ffe677',20)
   }else{
    circle(g,o.x,o.y,o.r,o.color+'17',true);circle(g,o.x,o.y,o.r,o.color+'90',false,2);
    circle(g,o.x,o.y,o.r*(1-v),o.color,false,2);
    if(o.kind==='meteor'){
     let x=o.x-75*(1-v),y=o.y-236*(1-v);
     glow(g,x,y,37,'#ff8122',.52);circle(g,x,y,15,'#ff7824',true);circle(g,x,y,9,'#ffeb9b',true)
    }
   }
  }
  for(let e of r.enemies){
   if(e.act==='beam'){
    const x=e.x+Math.cos(e.aim)*1400,y=e.y+Math.sin(e.aim)*1400,k=1-e.wait/e.duration;
    line(g,e.x,e.y,x,y,'#ff376459',23);line(g,e.x,e.y,x,y,'#ff5270',3);
    line(g,e.x,e.y,e.x+(x-e.x)*k,e.y+(y-e.y)*k,'#ffe795',3)
   }
   if(e.marked>0){
    const rad=e.r+15;
    circle(g,e.x,e.y,rad,'#ff89e3',false,2);
    for(let j=0;j<3;j++){let a=t*4+j*TAU/3;rect(g,e.x+rad*Math.cos(a)-3,e.y+rad*Math.sin(a)-3,7,7,'#ff99e3')}
   }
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
 return {palettes,dress,monster,dummy,field,companion}
}
