'use strict';
// Keep the centre free while the fireball is bright. The next action is
// indicated at the catch, along the return path, or just outside the plume.
const PowderArt=(()=>{
 const gold='#ffcb50',milk='#fffbd5',ink='#2a1834',ice='#8befff',lilac='#d7aeff';
 function path(g,c,w,...v){
  g.beginPath();g.moveTo(v[0],v[1]);
  for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  else{g.fillStyle=c;g.closePath();g.fill()}
 }
 function star(g,x,y,w,c){
  path(g,ink,0,x-w-3,y,x,y-w-6,x+w+3,y,x,y+w+6);
  path(g,c,0,x-w,y,x-2,y-2,x,y-w-3,x+2,y-2,x+w,y,x+2,y+2,x,y+w+3,x-2,y+2);
  path(g,milk,2,x,y-w/2,x,y+w/2)
 }
 function draw(g,f,z,t,calm){
  const line=(...p)=>path(g,...p),u=1-z,d=f.len,h=calm?0:Math.sin(t*10);
  g.globalAlpha=Math.min(1,z*(f.max>.65?7:3));g.lineJoin='bevel';
  switch(f.type){
   case 'pack':{
    const k=Math.min(1,f.max*u/.26),x=d*(1-k);
    for(const [c,w] of [[ink,6],[gold,3]])line(c,w,-22,5,0,-6,22,5,0,16,-22,5);
    g.translate(x*Math.cos(f.a),x*Math.sin(f.a)-Math.sin(k*Math.PI)*38+h*2-9);
    for(const [c,w] of [[ink,17],[gold,12]])line(c,w,-10,0,10,0);
    line('#b0452b',4,-12,3,12,3);
    for(const i of [-7,0,7])line(milk,3,i,-4,i,2);
    star(g,0,-17,5,gold);return
   }
   case 'post':
    line(ink,8,0,-6,0,-42);line(gold,4,0,-6,0,-42);
    star(g,0,-41,7,gold);
    for(const i of [-1,1]){
     line(gold,3,i*14,-50,i*20,-41,i*14,-32);
     line(milk,2,i*22,-53,i*(29+h*2),-41,i*22,-29)
    }
    return;
   case 'nest':
    for(const b of f.wings)if(b){
     const x=b.x-f.x,y=b.y-f.y;
     line('#b9ff99a3',2,x*.27,y*.27,x,y);
     for(const j of [-1,1]){
      line('#9aff81',0,x,y-3,x+j*13,y-15,x+j*20,y-17,x+j*12,y-6,x,y+1);
      line(milk,1.7,x+j*3,y-3,x+j*15,y-13)
     }
    }
    return;
   case 'seed':star(g,0,0,11,lilac);return;
   case 'fence':{
    const x=f.b.x-f.x,y=f.b.y-f.y,v=f.c.x-f.x,w=f.c.y-f.y;
    if(f.closed){
     line('#c6a0ff19',0,0,0,x,y,v,w);
     line('#332554a0',6,0,0,x,y,v,w,0,0);
     line(lilac,2.6,0,0,x,y,v,w,0,0);
     for(const k of [.25,.5,.75])line(milk,3,k*x,k*y,k*x+2,k*y+2)
    }
    star(g,0,0,9,lilac);star(g,x,y,9,lilac);return
   }
   case 'bind':
    for(const s of [-1,1]){
     line('#38204a',7,s*20,-18,s*12,4,s*25,11);
     line(lilac,3,s*20,-18,s*12,4,s*25,11)
    }
    return;
   case 'cube':
    for(let i=0;i<4;i++){
     g.rotate(Math.PI/2);
     line('#25275c',5,8,-13,13,-13,13,-7);
     line(ice,2.5,8,-13,13,-13,13,-7)
    }
    return;
   case 'frost':case 'shards':case 'sink':{
    const pull=f.type==='sink',shard=f.type==='shards',k=calm?.53:u;
    const c=pull?'#ff84dc':ice;
    for(let i=0;i<6;i++){
     g.rotate(Math.PI/3);
     const x=shard?14+28*k:f.r*(pull?.98-.66*k:.52+.45*k);
     const j=shard?6:13;
     if(pull){
      line('#e877dc91',4,x+j*2,17,x+6,5,x,0);
      line(c,0,x+j,-7,x-j,0,x+j,10,x+4,0)
     }else line(c,0,x-j,-4,x+j+2,0,x-j,5,x-j-6,0);
     line(milk,2,x-j+3,0,x+4,0)
    }
    return
   }
  }
  g.rotate(f.a);
  switch(f.type){
   case 'relay':{
    const x=d*(calm?.64:Math.min(1,u*2));
    line('#ffcd7685',4,0,0,d,0);
    line(gold,0,x-25,-3,x,-6,x+8,0,x,6,x-25,3);
    line(milk,2,x-16,0,x+4,0);break
   }
   case 'spur':
    for(let i=0;i<3;i++){
     const x=-Math.min(d*.78,151)*(i*.27+.32)+(calm?0:6*h);
     line(ink,7,x-12,-9,x,0,x-12,9);
     line('#62ffdb',3,x-12,-9,x,0,x-12,9)
    }
    break;
   case 'wake':
    line('#79ffd8',0,-55,-14,d,0,-55,11,-21,0);
    line(milk,2,-30,0,d,0);break;
   case 'ward':
    line('#ffe5a179',0,-54,0,-10,-13,0,0,-10,13);
    line(ink,0,-12,-17,8,-16,16,0,8,16,-12,17,-5,0);
    line(gold,0,-7,-13,5,-12,12,0,5,12,-7,13,0,0);
    line(milk,2,3,-13,10,0,3,13);break
  }
 }
 return {draw}
})();
