'use strict';
// Coordinates are local to the collision segment. Silhouettes stay distinct
// at phone zoom: faceted ice, notched gold plates, a leaf path, a stone seam.
const AnvilArt=(()=>{
 const ink='#171733',light='#fffde7',aqua='#65fff1',gold='#ffd25f',lilac='#d4acff';
 function path(g,c,w,...pt){
  g.beginPath();g.moveTo(pt[0],pt[1]);
  for(let i=2;i<pt.length;i+=2)g.lineTo(pt[i],pt[i+1]);
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
  else{g.closePath();g.fillStyle=c;g.fill()}
 }
 function spark(g,x,y,c,h){
  path(g,c,0,x-h,y,x-h*.23,y-h*.23,x,y-h*1.38,x+h*.23,y-h*.23,x+h,y,x+h*.23,y+h*.23,x,y+h*1.38,x-h*.23,y+h*.23);
  path(g,light,2,x,y-h*.66,x,y+h*.66)
 }
 function draw(g,f,z,t,calm){
  const d=f.len,u=1-z,v=calm?.55:1-z*z*z,m=calm?0:t*4;
  const line=(...args)=>path(g,...args);
  g.globalAlpha=Math.min(1,z*(f.max>.6?9:3.4));
  g.rotate(f.a);g.lineJoin='bevel';
  switch(f.type){
   case 'case':
    line(ink,8,-6,0,6,0);line(gold,5,-5,0,5,0);
    line(light,2,-4,-4,-4,4);line('#9f6225',2,5,-3,5,3);
    break;
   case 'salvage':case 'plate':{
    const plate=f.type==='plate',x=d*v;
    line('#fac85c88',plate?7:3,0,0,x,0);
    if(plate){
     line(ink,0,x-25,-10,x+13,0,x-25,10,x-15,0);
     line(gold,0,x-19,-6,x+10,0,x-19,6,x-11,0);
     line(light,3,x-10,0,x+5,0)
    }else{
     line(gold,0,x-22,-1,x,-4,x+5,0,x,4);
     line(light,2,x-8,0,x+5,0)
    }
    break
   }
   case 'satellite':
    line('#d9b1ff',0,-26,3,0,-5,7,0,0,5);
    line('#40195f',5,-10,0,10,0);
    spark(g,0,0,lilac,12);break;
   case 'slash':{
    const x=d*v;
    line('#08354999',7,0,0,d,0);
    line(aqua,3,0,0,d,0);
    line('#c7fff7',0,x-49,-1,x+18,-8,x+9,0,x+19,7);
    line(light,3,x-12,0,x+17,0);
    line('#6df4ed',3,x+18,-18,x-8,18);
    break
   }
   case 'sword':
    g.translate(d,0);
    line('#54ddd999',0,-48,1,-4,-7,8,0,-4,7);
    line(ink,0,-12,-6,7,-6,24,0,7,6,-12,6);
    line(aqua,0,-10,-4,6,-4,20,0,6,4,-10,4);
    line(light,2,-9,-1,17,0);
    line(gold,4,-9,-9,-9,9);line(gold,3,-10,0,-18,0);
    break;
   case 'floe':
    line('#99f6ff77',9,0,0,d,0);
    line(light,2,0,0,d,0);
    for(let i=-2;i<=2;i++){
     const x=d*v+i*12,y=6*Math.sin(i*5);
     line('#87deff',0,x-25,y,x,y-8,x+14,y,x,y+7);
     line(light,2,x-13,y+2,x+8,y)
    }
    break;
   case 'ice':case 'shield':{
    const ice=f.type==='ice',n=Math.max(1,Math.round(d/(ice?19:24))),w=d/n;
    line(ice?'#2a638a':'#854835',6,0,0,d,0);
    for(let i=0;i<n;i++){
     const x=i*w,l=x+1,h=x+w-1,c=x+w/2,b=(i%2?18:12)*(calm?1:Math.min(1,.17+u*13));
     if(ice){
      line('#253766',0,x,6,x+1,-4,c,-b-5,x+w,-4,h,8,c,12);
      line('#67bfff',0,x+2,5,x+2,-3,c,-b-2,h,-4,h-1,7,c,9);
      line('#baf9ff',0,l,4,c,-b,c+3,6);
      line(light,2,l,3,c,-b,c+2,-b+5)
     }else{
      line(ink,0,l,-9,h,-9,h,6,c,14,l,6);
      line(f.loaded?'#fff2b7':gold,0,l+2,-7,h-2,-7,h-2,4,c,11,l+2,4);
      line(f.loaded?'#ec631a':'#935226',0,c,-7,h-2,-7,h-2,4,c,11);
      line(ink,0,c-5,0,c,-5,c+5,0,c,5);line(light,2,c,-2,c,2);
      line(light,2,l,-8,h,-8)
     }
    }
    break
   }
   case 'rail':{
    line('#ffda5d70',7,0,0,d,0);
    for(let x=5;x<d;x+=25)line(gold,3,x,-5,x+8,0,x,5);
    const x=v*d;
    for(let j of [-1,1]){
     line(ink,6,x+5,14*j,x+15,14*j,x+15,3*j);
     line(light,3,x+5,14*j,x+15,14*j,x+15,3*j)
    }
    break
   }
   case 'wire':case 'magnet':{
    if(d>0){
     line('#ffba5944',22,0,0,d,0);
     for(let s of [-1,1])line(gold,2,0,6*s,d*.34,-6*s,d*.66,6*s,d,-6*s)
    }else{
     for(let i=0;i<4;i++){
      g.rotate(Math.PI/2);
      const h=f.width+(calm?0:Math.sin(m)*3);
      line(gold,2,h-11,-10,h,0,h-11,10);
      line('#ffea8b80',2,h-21,-7,h-14,0,h-21,7)
     }
    }
    g.translate(d,0);g.rotate(-f.a);
    for(const [w,c] of [[12,ink],[7,gold]])line(c,w,-9,-11,-9,6,-4,11,4,11,9,6,9,-11);
    line('#8dfbff',7,-9,-3,-9,-11);line('#ff7b74',7,9,-3,9,-11);
    break
   }
   case 'gust':case 'leaves':{
    const gust=f.type==='gust',w=f.width||13;
    if(gust)for(let s of [-1,1])line('#96ffb1aa',2,0,0,d*.55,s*w*.82,d,s*w);
    else line('#b1f08b',2,0,0,d,0);
    for(let i=0;i<8;i++){
     const k=(i*.377+.29*m)%1,x=d*k,y=(i%2?1:-1)*(gust?Math.sin(k*1.67)*w*.75:6);
     line(i%2?'#93f884':'#4db279',0,x-11,y+3,x-5,y-3,x+6,y-4,x+1,y+2);
     line(light,1.4,x-8,y+2,x+2,y-2)
    }
    if(!gust)for(let j of [-1,1])line(light,3,d+11*j,-8,d,0,d+11*j,8);
    break
   }
   case 'throw':
    for(let j=-1;j<=1;j++){
     const x=d*v-Math.abs(j)*21,y=j*21;
     line('#ff7ecd',0,x-51,y-3,x-16,y-9,x+13,y,x-16,y+9);
     line(light,2,x-19,y-5,x+7,y,x-19,y+5)
    }
    break;
   case 'thread':case 'knot':{
    const c=f.type==='thread'?'#ff84c5':lilac;
    line('#502558',5,0,0,d,0);line(c,2,0,0,d,0);
    for(let x=10;x<d-6;x+=17)line(c,2,x-7,0,x,-4,x+7,0,x,4,x-7,0);
    const x=f.type==='thread'?0:d;
    line(ink,7,x-9,-9,x+8,9,x+8,-9,x-9,9,x-9,-9);
    line(c,3,x-9,-9,x+8,9,x+8,-9,x-9,9,x-9,-9);
    break
   }
   case 'crack':{
    const q=d/16,n=(f.step||1)*4;
    if(q<2){spark(g,d,0,gold,18);break}
    let y=0;
    for(let j=1;j<=n;j++){
     const x=q*j,o=j%2?1:-1,h=Math.sin(j*2.562)*10+o*2;
     line('#342436',14,x-q,y,x,h);line('#bf4d18',9,x-q,y,x,h);
     line(gold,4,x-q,y,x,h);line(light,1.5,x-q,y,x,h);
     if(j%2===1){
      const r=j%4===1?-1:1,b=h+r*(20+6*Math.sin(j));
      line('#462535',7,x,h,x+6,h+r*12,x-4,b);
      line('#ffd153',2,x,h,x+6,h+r*12,x-4,b);
      line('#583442',0,x-15,b,x-7,b-r*9,x+1,b+r*4,x-8,b+r*10);
      line('#bd8146',0,x-12,b,x-7,b-r*6,x,b+r*3,x-6,b+r*5);
      line(gold,2,x-12,b,x-7,b-r*6,x,b+r*3);
      const dy=calm?4:14*Math.sin(u*3.14);
      line(gold,3,x+9,b+dy,x+13,b+dy+r*5)
     }
     y=h
    }
    spark(g,n*q,y,gold,calm?9:10+z*6);break
   }
   case 'gate':
    line('#a4a9fb99',3,0,0,d,0);
    for(let j=0;j<3;j++){
     const k=(m*.18+j/3)%1,x=d*(f.near===2?1-k:k),dir=f.near===2?-1:1;
     line(light,2,x-3*dir,-4,x+3*dir,0,x-3*dir,4)
    }
    for(const x of [0,d]){
     const near=f.near===(x?2:1),h=near?24:20+2*Math.sin(m*2),w=near?23:14;
     if(!near)line('#462c6ea6',0,x-w,0,x,-h,x+w,0,x,h);
     line(near?'#2b1d54aa':ink,6,x-w,0,x,-h,x+w,0,x,h,x-w,0);
     line(lilac,3,x-w,0,x,-h,x+w,0,x,h,x-w,0);
     spark(g,x,near?h:0,light,7)
    }
    break;
   case 'star':
    line('#d794ff99',0,0,0,d*v,-8,d*v,8);
    line('#c4c7ff',2,0,0,d,0);spark(g,d*v,0,lilac,14);
    break
  }
 }
 return {draw}
})();
