'use strict';
// Deliberately keep the warning footprints independent of the sprite scale.
// Tiles, seams, gear teeth and shield plates all serve as timing cues.
const RemainsArt=(()=>{
 const navy='#101129',milk='#fff9d5',lime='#beff75',aqua='#9ffff6',lilac='#e0adff',red='#ff6751';
 function buds(g,e,w,y,t,{rect,calm}){
  const size=clamp(w/55,.91,1.46);
  g.save();g.translate(e.x,y-w*.73);g.scale(size,size);
  for(const f of [-1,1]){
   g.save();g.scale(f,1);g.rotate(calm?0:.12*Math.sin(t*6));
   rect(g,1,-13,8,14,navy);rect(g,6,-18,12,11,navy);rect(g,4,-9,4,9,'#73c258');
   rect(g,8,-16,8,7,lime);rect(g,6,-12,7,6,'#58b663');rect(g,12,-16,4,4,milk);g.restore()
  }
  g.restore()
 }
 function field(g,r,t,{rect,line,glow,calm,scene}){
  if(!r.buffs.remains?.length)return;
  const box=(x,y,w,h,c)=>rect(g,x,y,w,h,c),bar=(x,y,u,v,c,w=2)=>line(g,x,y,u,v,c,w);
  function diamond(x,y,c,s){
   for(const f of [-1,1]){
    bar(x,y-s,x+s*f,y,navy,6);bar(x+s*f,y,x,y+s,navy,6)
   }
   for(const f of [-1,1]){
    bar(x,y-s,x+s*f,y,c,3.5);bar(x+s*f,y,x,y+s,f<0?milk:c,3.5)
   }
  }
  for(const o of r.buffs.remains){
   const k=o.kind,x=o.x,y=o.y,u=clamp(1-o.life/o.max,0,1),osc=calm?0:Math.sin(t*8+x*.1);
   g.save();
   if(o.cells){
    for(const c of o.cells){
     const a=c.x,b=c.y;
     if(k==='flash'){
      const col=o.blade?lilac:'#ff7b39',h=(1-u)*23;
      g.save();g.globalAlpha=1-u;
      box(a-16,b-16,32,32,col+'77');
      for(let i=-1;i<=1;i++){
       const py=b+Math.abs(i)*8-h;
       if(o.blade){bar(a-13,b+13,a+13,b-13,col,8);bar(a-16,b+16,a+16,b-16,milk,3)}
       else{box(a+i*10-4,py-10,9,h+12,col);box(a+i*10-3,py+1,6,h*.76+4,'#ffdb56');box(a+i*10-2,b-h*.26+4,5,h*.35+2,milk)}
      }
      g.restore();continue
     }
     if(k==='gas'||k==='pod'){
      const gas=k==='gas',col=gas?lime:'#80ffe5';
      box(a-16,b-16,32,32,gas?'#7ad43768':'#0b453e9c');
      for(const f of [-1,1]){
       box(a-15,b+14*f,30,2,col);box(a+14*f,b-15,2,31,col)
      }
      if(gas){
       for(let i=0;i<4;i++){
        const lift=calm?8:(t*23+i*9)%29;
        const s=clamp(9-lift/4,2,9);
        box(a-12+i*6,b+11-lift,s,s,i%2?'#85e344':lime)
       }
      }else{
       box(a-6,b-7,12,17,navy);box(a-4,b-4-u*6,8,13+u*6,'#89cf3c');
       for(const f of [-1,1])box(a+f*7-4,b-9*u,8,7,lime);
       box(a-12,b+10,(1-u)*24,3,milk)
      }
      continue
     }
     const blade=k==='scythe',col=blade?lilac:o.life<.23?milk:'#ff8556';
     const radius=1+u*11;
     box(a-16,b-16,32,32,blade?'#bd396d6c':o.life<.23?'#fe602887':'#ab24195e');
     for(const s of [-1,1]){
      box(a-15,b+14*s-1,30,2.6,col);box(a+14*s-1,b-15,2.6,30,col)
     }
     if(blade){
      const flip=(a-x)*(b-y)>0?1:-1;
      bar(a-11,b-flip*11,a+11,b+flip*11,'#5b1d59',6);
      bar(a-radius,b-flip*radius,a+radius,b+flip*radius,milk,3.6)
     }else{
      box(a-11,b+10-20*u,22,u*20,calm?'#ff9d3c6e':'#ff9d3c85');
      for(const f of [-1,1])bar(a+7*f,b+6-u*6,a,b-1-u*6,col,3.4)
     }
    }
   }
   if(k==='bud'){
    const lift=calm?0:35*Math.sin(Math.PI*u),a=x+(o.tx-x)*u,b=y+(o.ty-y)*u-lift;
    box(o.tx-8,o.ty+3,16,5,'#13291a9c');
    box(a-8,b-8,16,14,navy);box(a-6,b-6,12,10,lime);box(a-4,b-5,5,4,milk)
   }else if(k==='sap'||k==='wick'){
    const sap=k==='sap',col=sap?lime:aqua,dy=osc*3-7;
    if(sap&&o.ally?.hp>0&&r.sight(o,o.ally,3)){
     const n=Math.min(21,Math.floor(dist(o,o.ally)/20));
     for(let i=0;i<n;i++){
      const f=(i+(calm?.5:t*4%1))/n;
      box(x+(o.ally.x-x)*f-1.5,y+(o.ally.y-y)*f-2,4,4,'#baff7994')
     }
    }
    glow(g,x,y,28,col,.42);diamond(x,y+dy,col,10);
    if(sap){
     for(const a of [-1,1]){box(x+a*11-4,y+dy-8+osc*4,9,4,lime);box(x+a*15-3,y+dy-12+osc*5,6,5,milk)}
     box(x-6,y+dy-2,12,4,milk);box(x-2,y+dy-6,4,12,milk)
    }else{box(x-2,y+dy-15,4,30,milk);box(x-12,y+dy-2,24,4,aqua)}
   }else if(k==='jelly'||k==='forge'){
    if(k==='jelly')for(let i=0;i<4;i++){
     const a=o.a+TAU*i/4,p=toward(o,a,15),q=toward(o,a,47);
     bar(p.x,p.y,q.x,q.y,'#341838',5);bar(p.x,p.y,q.x,q.y,lilac,2);
     for(const f of [-1,1]){
      const end=toward(q,a+f*.59,-9);
      bar(q.x,q.y,end.x,end.y,lilac,3)
     }
    }
    diamond(x,y,aqua,15);box(x-6,y-6,12,12,navy);
    bar(x-6,y+6,x+6,y-6,milk,3.8);
    box(x-17,y+18,34,5,navy);box(x-16,y+19,32*(1-u),3,o.life<.24?red:aqua)
   }else if(k==='bulwark'){
    if(o.life<.6)g.globalAlpha=o.life/.6;
    for(let i=-1;i<=1;i++){
     const a=x+i*17,b=y+Math.abs(i)*4;
     box(a-9,b-16,19,33,navy);box(a-7,b-14,15,28,'#446b90');box(a-5,b-10,10,22,'#253453');
     if(i+1<o.hp){
      box(a-6,b-13,13,5,aqua);bar(a-5,b-3,a,b+3,aqua,3);bar(a,b+3,a+5,b-3,aqua,3)
     }else bar(a-4,b+8,a+5,b-8,'#9c5b64',3)
    }
   }else if(k==='wheel'){
    const col=o.reflected?aqua:'#ffc163';
    g.translate(x,y);g.rotate(o.a);
    if(o.wait>0){
     bar(12,0,54,0,red,4);bar(54,0,43,-8,red,4);bar(54,0,43,8,red,4)
    }else bar(-29,0,-11,0,col+'ae',7);
    g.rotate(calm?0:t*12);for(let i=0;i<8;i++){
     g.rotate(TAU/8);box(-4,-15,8,11,navy);box(-3,-13,6,7,col)
    }
    box(-6,-6,12,12,navy);box(-3,-3,6,6,milk)
   }else if(k==='tail'){
    const c=Math.floor((calm?0:t*23)%12);
    if(o.life<.6)g.globalAlpha=o.life/.6;
    for(let j=-1;j<=1;j++){
     const a=x+j*13+c-6;
     for(const f of [-1,1])bar(a-6,y+f*12,a+5,y,navy,8);
     for(const f of [-1,1])bar(a-6,y+f*12,a+5,y,j?lilac:aqua,4)
    }
   }
   g.restore()
  }
 }
 return {field,buds}
})();
