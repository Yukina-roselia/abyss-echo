'use strict';
// A quiet stop between chapters. One art pixel spans two world units.
// The 27 × 15 walkable tiles have exactly one continuation, to the east.
const Waystation=(()=>{
 const cache=[];
 // shadow, stone, bevel, rim, wall, cloth, woodwork trim, light, highlight
 const tones=[
  ['#112536','#254557','#315661','#477271','#20384b','#1d5455','#38835e','#75dc88','#d8f299'],
  ['#111e39','#223957','#284767','#3c6381','#202e50','#1f4565','#227e91','#3fdac9','#9bffe7'],
  ['#27182b','#49303c','#583945','#835050','#382439','#69383b','#c95435','#ff893b','#ffda68'],
  ['#1b192d','#40323c','#4c4249','#70616a','#302a36','#654135','#ac6641','#ffc068','#ffedb4'],
  ['#142041','#263c61','#384f78','#516b91','#28335b','#284870','#4d96c6','#75dcff','#d4ffff'],
  ['#170f35','#332851','#423260','#674a86','#2d2448','#4d3766','#8755b8','#de8dfe','#ffe2ff']
 ];
 const width=560,height=310,ox=242,oy=162,fire=[-130,-60],pad=-59;
 function plate(k,{canvas,ink,gold,milk,glow},close){
  const c=canvas(width,height),g=c.getContext('2d');
  g.translate(ox,oy);g.imageSmoothingEnabled=false;
  const [deep,stone,tile,rim,wall,rug,trim,light,high]=tones[k];
  const rng=seeded(917+k*355),random=n=>Math.floor(rng()*n),round=Math.round;
  const brass='#ab693e',oak='#673437',honey='#df8b47',cream='#ffe8a6';
  function b(col,x,y,w,h){g.fillStyle=col;g.fillRect(round(x),round(y),w,h)}
  function p(col,...a){for(let j=0;j<a.length;j+=4)b(col,a[j],a[j+1],a[j+2],a[j+3])}
  function at(x,y,fn){g.save();g.translate(x,y);fn();g.restore()}
  function stitch(col,x,y,u,v,width=1){
   const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
   for(let i=0;i<=n;i++)b(col,x+(u-x)*i/n,y+(v-y)*i/n,width,width)
  }
  function lozenge(col,x,y,w,h){
   for(let i=-h;i<=h;i++){
    const r=round(w*(1-Math.abs(i)/h));b(col,x-r,y+i,2*r+1,1)
   }
  }
  function slab(col,x,y,w,h,cut){
   b(col,x+cut,y,w-2*cut,h);
   for(let i=0;i<cut;i++){
    b(col,x+i,y+cut-i,1,h-2*(cut-i));b(col,x+w-i-1,y+cut-i,1,h-2*(cut-i))
   }
  }
  function lamp(x,y){
   at(x,y,()=>{
    p(ink,-6,-7,13,14,-4,-10,9,20,-2,-12,5,24);
    p(brass,-5,-7,11,2,-5,6,11,2,-2,-10,5,3,-2,7,5,3);
    p(honey,-4,-5,9,10,-3,-9,7,1);p(gold,-3,-5,7,8,-4,-7,9,1,-4,6,9,1);
    p(milk,-1,-4,3,7,0,-5,1,9);glow(g,0,0,24,'#ffae4c',.34)
   })
  }
  function flags(x){
   for(let i=-10;i<=10;i++){
    const n=20+(9-Math.abs(i));
    b(ink,x+i,-128,1,n+2);b(rug,x+i,-128,1,n);
    b(i%5===0?rim:trim,x+i,-131,1,n);b(gold,x+i,-133+n,1,1)
   }
   b(oak,x-14,-133,29,4);b(honey,x-14,-133,29,1);
   for(const side of [-1,1])lozenge(gold,x+side*13,-132,2,3);
   lozenge(deep,x,-117,6,8);lozenge(light,x,-117,4,6);lozenge(high,x,-117,1,3)
  }
  // Cut stone and shallow parapets. The three central rows continue
  // onto the five-tile approach and match the 32-unit bridge cadence.
  b(ink,-226,-144,452,282);b(wall,-223,-141,446,276);
  for(let i=0;i<27;i++){
   const x=-216+i*16;
   for(let j=0;j<15;j++){
    const y=-120+16*j,c=random(4)?stone:tile;
    b(deep,x,y,16,16);b(c,x+1,y+1,15,15);
    p(rim+'72',x+2,y+1,11,1,x+1,y+2,1,6);
    p(deep+'99',x+3,y+15,13,1,x+15,y+9,1,6);
    for(let u=0;u<4;u++)b(u%2?deep+'58':rim+'60',x+2+random(11),y+3+random(10),1+random(3),1);
    if(!random(12)){
     const a=x+3+random(6);stitch(deep,a,y,a+3,y+5);stitch(deep,a+3,y+5,a+1,y+8)
    }
   }
   p(ink,x,-140,16,20,x,120,16,15);
   p(wall,x+1,-137,15,17,x+1,121,15,13);
   p(tile,x+1,-137,14,8,x+1,121,14,7);p(rim,x+1,-137,14,2,x+1,121,14,2);
   p(deep,x+2,-128,13,2,x+2,129,13,1);
   if(i%3===1)p(trim,x+3,-125,10,2,x+3,131,10,1)
  }
  for(const s of [-1,1]){
   const x=s===-1?-226:216;
   for(let i=0;i<15;i++){
    const y=-120+16*i;
    b(ink,x,y,10,16);b(tile,x+1,y+1,8,14);b(rim,x+1,y+1,3,13);b(wall,x+4,y+10,5,5)
   }
   for(const y of [-137,111]){
    const a=s*216-11;
    b(ink,a,y,22,27);b(wall,a+2,y+2,18,21);b(rim,a+2,y+2,18,17);b(tile,a+4,y+4,14,13)
   }
   for(const y of [-90,-60,46,84]){
    if(y!==46)lamp(s*219,y)
   }
   for(const x of [-176,-112,-48,16,80,144,208]){
    b(deep,x-5,s>0?115:-120,11,5);
    b(trim,x-4,s>0?116:-119,9,2)
   }
  }
  for(let j=0;j<8;j++){
   b(ink+'16',-216,-120,432,18-j*2);
   b(ink+'0d',-216,110+j,432,10-j)
  }
  for(const x of [-158,-16,137])flags(x);
  for(const x of [-119,-40,48,171])lamp(x,-123);
  // Forest leaves, wetland caps, ore, brass pinions, ice and star glass.
  function landmark(x,y,s){
   at(x,y,()=>{
    g.scale(s,1);
    if(k===0){
     for(let i=0;i<17;i++){
      const u=random(36)-18,v=random(16)-8;
      lozenge(deep,u,v,9,6);lozenge(i%3?trim:'#296252',u,v-2,7,4);
      stitch(i%2?'#6cb768':light,u-3,v-4,u+2,v-4);
      if(i%5===0)p(cream,u,v,3,1,u+1,v-1,1,3)
     }
     for(let i=0;i<3;i++){
      const u=i*11-12,n=9+random(14);b(deep,u,0,2,n);
      for(let j=3;j<n;j+=4)lozenge(trim,u+(j%8?2:-1),j,3,2)
     }
    }else if(k===1){
     for(const [u,v,n] of [[-11,7,7],[4,6,13],[15,11,6]]){
      b(deep,u-3,v-n,7,n+4);b(trim,u-1,v-n,3,n+2);b(high,u-1,v-n,1,n+1);
      for(let j=0;j<n;j++){
       const w=round(n*Math.sqrt(1-(j/n)**2));
       b(deep,u-w-2,v-n-j,2*w+5,2);b(j<2?light:j<5?trim:'#276b92',u-w,v-n-j,2*w+1,1)
      }
      p(high,u-4,v-n-3,2,2,u+1,v-n-5,3,2);glow(g,u,v-n,16,light,.17)
     }
    }else if(k===3){
     b(ink,-20,-7,41,13);b(brass,-20,-5,41,8);b(honey,-20,-5,41,2);
     for(const [u,v,n] of [[-5,1,13],[12,-7,8]]){
      for(let j=0;j<8;j++){
       const a=j*Math.PI/4;
       b(ink,u+Math.cos(a)*n-3,v+Math.sin(a)*n-3,6,6);
       b(brass,u+Math.cos(a)*n-2,v+Math.sin(a)*n-2,4,4)
      }
      for(const [w,col] of [[n,ink],[n-1,honey],[n-3,brass],[n-5,wall],[2,gold]])for(let j=-w;j<=w;j++){
       const h=round(Math.sqrt(w*w-j*j));b(col,u-h,v+j,2*h+1,1)
      }
     }
    }else{
     for(let j=0;j<4;j++){
      const u=j*8-12,v=5+random(6),n=9+random(9)+(j===1?8:0);
      const hue=k===2?'#b14e35':k===4?'#689cca':'#8646ae';
      lozenge(deep,u,v-n/2,7,n*.65|0);lozenge(hue,u,v-n/2,5,n*.6|0);
      for(let m=0;m<n;m++){
       const w=Math.min(m+1,4,n-m);b(m<n/2?light:trim,u-w,v-n+m,w,1);
       if(m<n*.5)b(high,u-w,v-n+m,1,1)
      }
      if(k===4)p(milk,u-5,v,10,2,u-2,v-1,4,2)
     }
     if(k===5)for(const u of [-16,0,14]){b(trim,u,9,1,9);lozenge(light,u,18,2,4)}
    }
   })
  }
  for(const [x,y,s] of [[-210,-117,1],[-77,-124,1],[93,-125,-1],[204,-111,-1],[-205,105,1],[-85,116,-1],[68,117,1],[200,105,-1]])landmark(x,y,s);
  // A faded regional crest on the stone, well away from the landing pad.
  at(116,-68,()=>{
   const pale=light+'47',dark=deep+'a3';
   if(k===0){
    stitch(dark,-15,14,14,-15,3);stitch(pale,-15,13,14,-16,2);
    for(let i=-1;i<=1;i++)for(const s of [-1,1]){
     const x=i*6+s*6,y=-i*6+s*6;
     lozenge(dark,x,y+1,s>0?6:3,s>0?3:6);lozenge(pale,x,y,s>0?6:3,s>0?3:6)
    }
   }else if(k===1){
    for(let j=-2;j<=2;j++){
     const u=1.2*j;
     for(let i=0;i<10;i++)b(pale,j*4+Math.sin(u+i*.3)*4,-10+i*2,3,2)
    }
    p(pale,-19,11,37,1,-11,14,22,1)
   }else if(k===2){
    for(const s of [-1,1]){
     stitch(dark,s*15,14,-s*9,-9,3);stitch(pale,s*15,13,-s*9,-10,2);
     stitch(pale,-s*17,-3,-s*5,-15,3)
    }
   }else if(k===3||k===4){
    const arms=k===3?8:6;
    for(let i=0;i<arms;i++){
     b(pale,-1,-18,3,16);
     if(k===3)b(pale,-4,-15,9,5);
     else for(const s of [-1,1])stitch(pale,s*6,-13,0,-7,2);
     g.rotate(Math.PI*2/arms)
    }
   }else{
    for(let y=-15;y<=15;y++){
     const d=round(Math.sqrt(225-y*y)),w=Math.max(1,10-Math.abs(y+4)*.7);
     b(pale,-d,y,Math.min(2*d+1,round(w)),1)
    }
    lozenge(pale,8,-7,3,8);lozenge(pale,8,-7,7,2);lozenge(pale,15,2,2,4)
   }
  });
  // Broad, low-contrast inlay points down the only traversable bridge.
  b(ink,216,-31,80,62);b(stone,216,-24,80,48);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
   const x=216+i*16,y=-24+j*16;
   b(rim,x+1,y+1,15,15);b(tile,x+2,y+2,14,13);b(deep,x+1,y+15,15,1);
   b(stone,x+4+random(4),y+7,6,1)
  }
  for(const s of [-1,1]){
   const y=s<0?-30:24;
   for(let x=216;x<296;x+=8){
    b(tile,x,y,7,5);b(rim,x,y,7,2)
   }
   b(light,216,s*19,80,1);lamp(216,s*32);
   for(let j=0;j<3;j++)p(rim,210+j*2,s*21,1,3);
  }
  b(deep,-65,-23,279,46);b(rug,-65,-21,279,42);
  for(let i=0;i<24;i++){
   const x=-62+i*12;
   for(const s of [-1,1]){
    b(brass,x,s*18-1,10,2);b(honey,x,s*18-1,9,1);
    if(!(i%2))lozenge(trim,x+1,s*14,3,1)
   }
   b(deep+'28',x,-12,1,25)
  }
  for(const s of [-1,1]){
   b(gold+'70',-58,20*s,269,1);
   for(let i=0;i<20;i++)b(trim+'4a',-48+13*i,10*s,4,1)
  }
  // Arrival plinth, laid flush with the floor. No gate or clickable symbol.
  at(pad,0,()=>{
   for(const [n,col] of [[0,ink],[1,rim],[3,wall],[4,trim],[5,deep],[7,tile],[9,stone]]){
    slab(col,-43+n,-30+n,87-2*n,61-2*n,Math.max(3,12-n))
   }
   for(const s of [-1,1]){
    // A pair of feather inlays, distinct from the route chevrons.
    for(let i=0;i<3;i++)for(let j=0;j<5;j++){
     const x=(11+i*6+j)*s;
     b(rim,x,-5-i+j*2,3,6-j);b(trim,x,1+i+j*2,2,2)
    }
    b(light,-13,26*s,27,1);
    for(const x of [-28,28]){
     lozenge(ink,x,20*s,6,5);lozenge(trim,x,20*s,4,3);lozenge(high,x,20*s,2,1)
    }
   }
  });
  // A single oak sign and an unbroken line of eastward arrowheads.
  // At close zoom the normal sign would sit beneath the mobile exit button.
  at(close?-14:57,close?-42:-32,()=>{
   if(close)g.scale(.9,.9);
   p(ink,-4,-19,8,23,-9,0,19,4,-2,-30,5,16);
   p(oak,-2,-18,5,19,-8,1,16,2);p(honey,-2,-17,1,17,-8,0,16,1);
   for(let j=-10;j<=10;j++){
    const n=10-Math.abs(j),w=35+n;
    b(ink,-20,-17+j,w,1);
    if(n>1)b(j<0?'#a95231':'#813b32',-18,-17+j,w-4,1)
   }
   p(honey,-18,-25,31,1,-18,-18,36,1,-18,-10,30,1);
   for(const x of [-15,11])for(const y of [-23,-12])b(gold,x,y,2,2);
   for(let j=-6;j<=6;j++){
    b(ink,4,-16+j,11-Math.abs(j),1);
    b(gold,4,-18+j,10-Math.abs(j),1)
   }
   b(ink,-10,-19,17,6);b(gold,-10,-21,17,6);b(milk,-10,-21,15,2);
   stitch(milk,4,-24,12,-18)
  });
  // A traveller's bivouac tucked away from the crossing.
  at(...fire,()=>{
   glow(g,0,-4,64,'#ff8636',.25);
   at(-40,-5,()=>{
    // Rolled bed and a stitched blanket, without a chest latch.
    b(ink,-13,-8,28,34);b(oak,-12,-6,26,30);
    b('#376660',-10,-4,22,26);b(cream,-8,-3,18,7);
    p('#91aaa2',-8,2,18,2,-7,0,1,2,8,0,1,2);
    b('#963837',-11,5,24,19);
    for(let y=6;y<22;y+=4)b('#bf613a',-10,y,21,1);
    p(honey,-11,5,24,2,-11,19,24,1,-11,21,24,1);
    slab(ink,-13,-12,31,11,2);slab('#326569',-12,-11,28,9,2);
    b('#6cbba0',-10,-10,25,2);p(oak,-6,-11,3,9,9,-11,3,9);
    p(gold,-6,-9,3,1,9,-9,3,1);
    p(ink,-21,3,8,9,-19,0,4,4);p('#7eb5bd',-20,4,6,6,-18,1,2,4);
    b('#47798a',-19,7,5,3)
   });
   for(let j=0;j<10;j++){
    const x=round(Math.cos(j*.628)*15),y=round(Math.sin(j*.628)*7);
    slab(ink,x-5,y-3,10,7,2);slab(rim,x-4,y-2,8,5,1);
    b(stone,x-3,y,6,3);b(honey,x-3,y-2,6,1)
   }
   for(const s of [-1,1]){
    stitch(ink,-11,s*4,9,-s*5,4);stitch(brass,-10,s*4,9,-s*5,2)
   }
  });
  // Soft mineral stains and moss drift down from the walls, never on the path.
  for(let i=0;i<128;i++){
   const x=random(404)-202,y=(random(2)?1:-1)*(110-random(30));
   b(trim+'99',x,y,1+random(4),1);if(i%7===0)b(light+'90',x-2,y+1,1,1)
  }
  return c
 }
 function draw(g,r,run,t,kit){
  const k=terrain(r),close=(run.vision?.roam||100)<90;
  if(cache[k]?.close!==close)cache[k]={c:plate(k,kit,close),close};
  const c=cache[k].c;
  const {ink,milk,gold,rect,glow,calm}=kit,[,,,,,,trim,light,high]=tones[k];
  if(calm)t=0;
  g.save();g.translate(CX,CY);g.scale(2,2);g.imageSmoothingEnabled=false;
  g.drawImage(c,-ox,-oy);
  const b=(col,x,y,w,h)=>rect(g,x,y,w,h,col);
  const pulse=.5+.5*Math.sin(t*2.7);
  for(const x of [pad-28,pad+28])for(const y of [-20,20]){
   glow(g,x,y,9,light,.28+.25*pulse);b(high,x-1,y,3,1)
  }
  const arrival=r===run.room&&!run.walkEntry&&!calm?Math.max(0,1-run.elapsed/1.75):0;
  if(arrival>0)for(let i=0;i<10;i++){
   const x=pad+(i%2?1:-1)*(21+i%5*3),y=15-(run.elapsed*28+i*11)%49;
   b(light,x,y,1,3);b(high,x,y+1,1,1)
  }
  for(let i=0;i<6;i++){
   const x=5+i*51,on=calm||((t*2.7-i+12)%6)<1.18;
   for(let v=-4;v<=4;v++){
    const u=x-Math.abs(v)*2;
    b(ink+'ae',u-1,v*2,7,2);
    b(on?gold:trim,u,v*2-1,5,2);b(on?milk:light,u+3,v*2-1,2,2)
   }
   if(on)glow(g,x,0,18,gold,.18)
  }
  // Low ember light and drifting motes. Simulation and save state are untouched.
  g.translate(...fire);
  for(let j=-5;j<=5;j++){
   const h=5+Math.round((5-Math.abs(j))*2+Math.sin(j*1.86+t*8)*3+Math.cos(t*9-j*5)*2);
   b('#de391e',j*2,-4-h,2,h+5);b('#fc8528',j*2,-3-Math.floor(h*.76),2,Math.floor(h*.76)+3);
   if(Math.abs(j)<4)b('#ffea72',j*2,-2-Math.floor(h*.56),2,Math.floor(h*.56)+2)
  }
  glow(g,0,-8,38,'#ff8227',.33+.08*Math.sin(t*7));
  for(let i=0;i<6;i++){
   const v=(t*14+i*7)%28;
   b(v<21?gold:'#ff713d',Math.sin(i*12+t*3)*10,-7-v,1,2)
  }
  g.restore();
  g.save();g.translate(CX,CY);g.scale(2,2);
  for(let i=0;i<18;i++){
   const x=((i*83+r.seed%57)%395)-197+Math.sin(t*.8+i)*4;
   const y=(i%2?1:-1)*(90+Math.sin(t*.64+i*5)*16);
   if(Math.sin(t*1.2+i*11)<-.14)continue;
   b(light,x,y,1,1);
   if(i%4===1){b(light,x-1,y,3,1);b(high,x,y-1,1,3)}
  }
  g.restore()
 }
 return {draw}
})();
