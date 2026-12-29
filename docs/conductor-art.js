'use strict';
const ConductorArt=(()=>{
 function path(g,col,w,pts){
  g.beginPath();g.moveTo(...pts[0]);
  for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);
  g.strokeStyle=col;g.lineWidth=w;g.stroke()
 }
 function lamp(g,l,t,r){
  const u=clamp((l.until-t)*13,0,1),origin=l.o===r.p?l.o:l.root;
  const a=l.o===r.p&&r.held.id===120&&r.p.chain>0?r.p.a:l.a;
  const stop=Conductors.beam(r,origin,a).stop;
  const x=Math.min(stop,24),len=stop-x;
  g.save();g.globalAlpha*=l.echo?.36:u*.91;g.translate(origin.x,origin.y);g.rotate(a);g.translate(x,0);
  const col=l.echo?'#ae8eff':'#4bffef';
  ArmsFX.flight(g,{w:120,ray:true,echo:l.echo,color:col,length:len},t);
  const ray=[[0,0],[len,0]];
  path(g,'#087bab70',16,ray);path(g,col,6.1,ray);path(g,'#efffff',2.6,ray);
  for(const m of [-1,1]){
   const strand=[];
   for(let i=0;i<=28;i++){
    const h=i/28,q=h*len;
    strand.push([q,m*(6.8+3*Math.sin(q*.064-t*15+m))*Math.sin(h*Math.PI)])
   }
   path(g,m===1?'#adffffbe':'#39d9fff0',1.8,strand);
   for(let k=0;k<Math.ceil(len/77);k++){
    const q=(k*77+t*194+m*18+20000)%Math.max(1,len);
    if(q<14||q>len-10)continue;
    const dy=m*(5+Math.cos(q*.059-t*16)*4);
    path(g,m>0?'#dcffff':'#63ebff',2.3,[[q-9,dy-m*2],[q,dy],[q-4,dy+3*m]])
   }
  }
  ElementArt.star(g,0,0,9.6+Math.sin(t*26)*1.4,col);
  ElementArt.star(g,len,0,6+u*4,'#d2fffb');
  g.restore()
 }
 function wire(g,b,v,t){
  const len=dist(b,v);if(len<21)return;
  g.save();g.translate(b.x,b.y);g.rotate(angle(b,v));g.lineJoin='bevel';
  const k=b.cross,d=k?'#ffd273':'#a589ff',q=[[0,0],[len,0]];
  path(g,'#2c185d9e',8,q);path(g,d,2,q);
  for(let s of [-1,1]){
   const pts=[[0,0]],n=Math.max(2,Math.ceil(len/20));
   for(let i=1;i<n;i++){
    const y=(i%2?1:-1)*s*(3.5+Math.sin(i*13+t*14)*2);pts.push([i*len/n,y])
   }
   pts.push([len,0]);path(g,s===1?'#fff4fb':'#7af3ff',1.6,pts);
   const p=(t*1.52)%1;ElementArt.star(g,(s>0?p:1-p)*len,0,5,d)
  }
  g.restore()
 }
 function draw(g,r,t){
  for(const l of r.buffs.lamps||[])lamp(g,l,t,r);
  for(const e of r.enemies)if(e.hp>0&&e.featherPins?.length){
   for(let j=0;j<e.featherPins.length;j++){
    g.save();g.translate(e.x,e.y);g.rotate(e.quillDir+(j?-.32:.32));g.translate(5-e.r,0);
    path(g,'#102539',5.5,[[-17,0],[0,0]]);path(g,'#ffda68',2.4,[[-17,0],[0,0]]);
    path(g,'#82ffc0',3,[[-22,-5],[-13,0],[-22,5]]);path(g,'#fffadc',2,[[-10,-2],[-10,2]]);
    g.restore()
   }
  }
  for(const e of r.enemies)if(e.lightCount>0&&e.lightUntil>t){
   const n=Math.min(e.lightCount,5);
   g.save();g.translate(e.x,e.y+e.r+7);
   for(let i=0;i<n;i++){
    const x=i*6-12;
    path(g,'#132d53',5,[[x-1,-2],[x,2],[x+3,-2]]);
    path(g,'#7ef7ff',2.75,[[x-1,-2],[x,2],[x+3,-2]])
   }
   g.restore()
  }
  for(const b of r.bullets){
   if((b.w!==120&&b.w!==121)||!b.tail?.length||b.life<=0)continue;
   g.save();
   if(b.echo)g.globalAlpha*=.5;
   if(b.linked&&!b.back&&!b.linked.back&&b.linked.life>0)wire(g,b,b.linked,t);
   const isRay=b.w===120,c=isRay?'#76ffe9':b.back?'#ffde73':'#bda1ff';
   if(b.pin){
    g.save();g.translate(b.x,b.y);g.rotate(b.a);
    for(let j=-1;j<=1;j++){
     const h=(t*3+.32*(j+1))%1;
     path(g,j?'#fafffc':'#ffda71',2.1,[[6,0],[3-3*h,6*j],[5-20*h,j*(9+11*h)]])
    }
    g.restore()
   }else{
    let p=b;
    for(let j=0;j<b.tail.length;j++){
     const q=b.tail[j],f=1-j/b.tail.length;
     g.save();g.globalAlpha*=Math.max(0,f)*.78;
     const line=[[p.x,p.y],[q.x,q.y]];
     path(g,isRay?'#276e9cbc':'#46276dcc',f*14,line);
     path(g,c,f*6,line);
     if(isRay||b.back)path(g,'#fffdee',f*2,line);
     g.restore();p=q
    }
   }
   g.restore()
  }
 }
 return {draw}
})();
