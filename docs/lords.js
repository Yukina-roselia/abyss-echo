'use strict';

// Cached 64-pixel animation cels. Solids are rasterised a row at a time,
// keeping the outlines crisp both in combat and on the selection screen.
function lordSprite(id,step,awake,wind,edge){
 const c=Art.canvas(64),g=c.getContext('2d'),ink='#070e24',light='#fffae4';
 const p=(col,...args)=>Art.pts(g,col,...args),rise=wind?2:0;
 const eye=awake?'#ff453c':wind?'#fff383':'#ff4770',fire=awake?'#ff7629':'#fca33e',gold=awake?'#ffca54':'#ffdb70';
 function both(fn){
  for(const sign of [1,-1]){
   g.save();if(sign<0){g.translate(64,0);g.scale(-1,1)}
   fn(sign);g.restore()
  }
 }
 function stroke(col,w,x,y,a,b){
  let n=Math.max(1,Math.abs(a-x),Math.abs(b-y));
  const dx=(a-x)/n,dy=(b-y)/n;
  g.fillStyle=col;
  for(let j=0;j<=n;j++)g.fillRect(Math.round(x+dx*j)-(w>>1),Math.round(y+dy*j)-(w>>1),w,w)
 }
 function poly(col,...xy){
  const ys=xy.filter((v,i)=>i%2);
  g.fillStyle=col;
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
   const xs=[];
   for(let a=0,b=xy.length-2;a<xy.length;b=a,a+=2){
    const u=xy[a+1],v=xy[b+1];if((u>y)===(v>y))continue;
    xs.push(xy[a]+(xy[b]-xy[a])*(y+.5-u)/(v-u))
   }
   xs.sort((a,b)=>a-b);
   for(let i=0;i<xs.length;i+=2){
    let x=Math.round(xs[i]);g.fillRect(x,y,Math.max(1,Math.round(xs[i+1])-x),1)
   }
  }
 }
 function oval(col,x,y,w,h=w){
  g.fillStyle=col;
  for(let j=-h;j<h;j++){
   const half=Math.round(w*Math.sqrt(1-((j+.5)/h)**2));
   g.fillRect(x-half,y+j,2*half,1)
  }
 }
 function gem(x,y,w,base,shine){
  const cut=(r,col)=>poly(col,x,y-r-1,x+r,y,x,y+r+1,x-r,y);
  cut(w+1,ink);cut(w,base);
  poly(shine,x-w+1,y,x,y-w,x+1,y+2);
  p(light,x-1,y-2,2,2)
 }
 function glint(x,y,col=light){p(col,x-2,y,5,1,x,y-2,1,5)}
 if(id===20){
  // Lilies, eight segmented legs and opalescent spinnerets.
  const stem='#145465',leaf=awake?'#e44762':'#20b291',dew=awake?'#ff996f':'#81f3b3',deep='#411e55',shade='#77336c',bud=awake?'#ff6a51':'#ea5497',petal=awake?'#ffb14f':'#ffa7cd';
  both(s=>{
   stroke(stem,3,28,30,23,9);stroke(leaf,2,23,10,15,6);stroke(dew,1,21,8,15,6);
   poly(stem,24,18,17,15,11,6,19,9);poly(dew,22,15,15,11,12,6,19,9);
   const y=6+step*s-rise;
   stroke(leaf,1,17,6,13,y+5);
   oval('#a74481',12,y+7,5,5);p(petal,9,y+3,6,6,8,y+8,8,2,6,y+10,5,2,13,y+10,4,2);
   p(light,10,y+4,3,4,7,y+10,2,1);p(gold,11,y+12,2,3);
   for(let i=0;i<4;i++){
    const x=[4,3,7,14][i],v=[18,32,42,48][i]+step*(i%2?1:-1)*s-(i<2?rise:0);
    const q=[14,6,2,10][i],low=[23,44,57,61][i]+s*step;
    stroke(ink,6,25,34+i*3,x+3,v+2);stroke(shade,4,25,34+i*3,x+3,v+2);
    stroke(bud,2,23,32+i*3,x+2,v);
    poly(deep,x,v-2,x+6,v+2,q,low,q-1,low);
    stroke(petal,2,x+1,v,q,low-2);
    p(leaf,x,v-2,5,4);p(dew,x,v-2,3,2);
   }
  });
  oval(deep,32,27,19,18);oval(shade,32,24,17,14);
  both(s=>{
   poly(stem,32,36,20,35,13,26,11,15,22,21,30,30);
   poly(leaf,30,31,19,29,11,15,20,20);stroke(dew,2,13,17,23,27);
   poly(bud,31,26,20,21,17,8,28,14);poly(petal,27,19,19,15,17,8,25,13);
   stroke(light,2,19,10,24,14);
  });
  poly(bud,32,1,41,15,37,24,27,24,23,15);poly(petal,32,1,38,14,32,20,26,14);
  poly(light,32,2,32,12,27,15);gem(32,19,6,eye,gold);
  oval(ink,32,41,16,14);oval(deep,32,40,15,13);oval('#1f1b42',32,42,13,10);
  both(s=>{
   g.translate(0,-rise);
   poly(shade,32,35,23,38,15,35,16,25,27,26);
   poly(bud,32,33,22,34,14,28,15,21,21,25,29,26);stroke(petal,2,16,25,26,30);
   p(light,17,26,3,1);p('#ffa068',21,33,4,2);
   oval(ink,25,41,6,6);oval(eye,25,41,4,4+rise);p(light,23,38,3,3);
   p(eye,17,38,3,3,18,43,3,2);p(light,17,38,1,1);
   poly('#cab4cc',20,47,26,47,29,56,27,57);stroke(light,2,22,48,27,55);
   poly(stem,18,49,10,55,20,54,23,51);stroke(dew,2,13,54,20,51)
  });
  gem(32,31,4,leaf,dew);p(petal,30,46,4,2);glint(31,10)
 }else if(id===21){
  // A broad wingspan, forked tail and a pair of crescent blades.
  const deep='#132044',navy='#264277',blue=awake?'#73449b':'#207e9f',mid=awake?'#f2765d':'#3bd2bf',tip=awake?'#ffda6c':'#b2ffe3',cream='#fedda4';
  both(s=>{
   const up=step*4-2*rise;
   poly(navy,32,37,24,55,15,62,16,46);
   poly(blue,30,40,24,54,15,62,20,48);
   stroke(mid,2,22,50,17,58);
   for(let j=3;j>=0;j--){
    let y=11+up+j*9,x=1+(j>1?j:0);
    poly(deep,x,y,x+12,y+9,25,y+12,25,46,x+3,y+15);
    poly(blue,x,y,x+10,y+8,24,y+13,18,y+19,x+4,y+12);
    poly(mid,x,y,x+10,y+9,21,y+12,x+6,y+10);
    stroke(tip,1,x,y,x+7,y+7);
   }
   poly(mid,2,17+up,10,23+up,21,23,24,34,15,35,6,27+up);
   stroke(tip,2,4,19+up,15,26+up);
   poly(tip,7,29+up,15,36,24,37,19,40,12,37);
   p(gold,13,31+step,4,4);p(light,13,31+step,2,2);
   poly('#ca773b',23,47,29,49,27,55,20,54);p(gold,20,50,7,3,19,51,2,4,23,52,2,4);
  });
  oval(deep,32,36,13,16);oval(navy,32,35,12,14);
  both(()=>{
   for(let j=0;j<3;j++)poly(j===1?cream:light,21+j*2,33+j*4,32,36+j*4,32,42+j*4)
  });
  oval(deep,32,24,17,15);oval(blue,32,22,16,13);
  both(()=>{
   poly(deep,31,21,21,19,13,4,22,10,28,12);
   poly(mid,32,20,21,16,13,4,24,10,28,9);stroke(tip,2,15,6,25,13);
   oval(cream,25,25,8,9);oval(light,25,24,8,7);
   oval(ink,25,24,6,6);oval(wind?eye:fire,25,24,4,5);p(ink,25,21,2,7);p(light,23,21,2,2);
   poly(navy,32,23,17,18,14,12,26,15,32,19);
   stroke(mid,2,18,15,28,19);stroke(tip,1,17,14,27,17);
   poly(tip,16,25,19,30,26,33,18,34);
  });
  gem(32,13,4,fire,gold);
  poly('#cb6c31',32,23,36,28,32,36,28,28);poly(gold,32,24,35,28,32,33,28,28);
  p(light,31,26,2,2);gem(32,39,4,blue,tip)
 }else if(id===22){
  // Twin artillery casemates above a mobile fortress.
  const low='#332031',gun='#493551',armor='#745266',copper='#c77142',lit='#ffb660',red=awake?'#ff3935':'#ba3931';
  both(s=>{
   const y=12-rise+s*step;
   p(low,8,y,10,26,6,y-2,14,10,9,y-4,8,10);
   p(armor,10,y,6,20,7,y-1,12,6);p(copper,7,y+4,12,3);p(lit,7,y+4,9,1,10,y-1,2,5);
   p(ink,10,y-3,6,2);p(wind?light:red,11,y-3,4,1);
   p(low,5,43,18,17,2,47,23,10);p(gun,6,45,15,13,4,48,17,8);
   for(let j=0;j<4;j++)p(armor,5,46+j*3,9,2);
   p(low,10,50,14,10);p(copper,12,52,11,5);
   for(let j=0;j<3;j++)p(gold,13+j*3,53,1,3);
  });
  p(low,14,14,36,39,19,8,26,47,18,5,7,10,28,5,8,10,39,5,7,10);
  p(copper,16,16,32,32,20,10,24,5,18,6,7,5,28,6,8,5,39,6,7,5);
  p(lit,18,6,7,2,28,6,8,2,39,6,7,2,19,14,26,2);
  p(armor,18,17,28,19);p(ink,21,18,22,7,24,24,16,4);p(red,22,20,20,3);p(fire,27,20,10,3);p(light,30,20,4,3);
  p(low,19,25,26,17,23,42,18,13);p(copper,22,27,20,9,25,35,14,16);
  for(let j=0;j<4;j++){p(ink,25,35+j*4,14,3);p(red,26,36+j*4,12,2);p(wind?light:gold,29,36+j*4,6,1)}
  gem(32,30,5,red,gold);
  both(s=>{
   const y=28+step*s;
   p(low,3,y,18,22,1,y+3,22,13);p(armor,4,y+1,16,19,2,y+4,20,11);
   p(copper,3,y+1,18,5,3,y+16,18,4);p(lit,3,y+1,17,2,4,y+16,16,1);
   for(let i=0;i<3;i++){
    let x=[8,16,12][i],cy=y+(i===2?14:7)-(wind?1:0);
    oval(low,x,cy,6);oval(awake?fire:copper,x,cy,5);oval(ink,x,cy,4);p(wind?light:red,x-2,cy-2,4,4);p(wind?gold:fire,x-1,cy-1,2,2);
    p(lit,x-2,cy-5,4,1)
   }
   p(gold,4,y+19,3,2,17,y+19,3,2);
  })
 }else if(id===23){
  // The bearer's two shackles end in a hook and a serrated blade.
  const rust='#631f34',red=awake?'#ff392c':'#d8363c',shade='#252239',steel='#536080',sun=awake?'#ffc347':'#ff762c',hi='#adacbe';
  both(s=>{
   const h=step*s;
   poly(rust,32,17,18,20,8,59,21,54,28,61,34,51);
   poly(red,22,23,12,55,19,51,30,32);
   p(ink,19,44+h,12,16,16,55+h,12,6);p(steel,19,49+h,10,7,17,56+h,9,3);p(sun,19,48+h,11,3);
   for(let i=0;i<5;i++){
    const x=5+2*i,y=26-i*4+h;
    oval(ink,x,y,4,5);oval(i%2?hi:steel,x,y,3,4);oval(ink,x,y,1,2)
   }
  });
  p(shade,17,24,30,12,20,28,24,16,24,34,16,14);
  both(()=>{
   poly(steel,17,22,32,32,32,46,22,42);stroke(hi,1,19,24,30,32);
   for(let j=0;j<2;j++)stroke(shade,2,21,32+j*5,30,38+j*5);
   p(gold,20,42,10,3);
   poly('#8a4abe',26,19,12,11,10,1,21,12);
   poly(rust,28,19,14,12,11,2,16,8,22,10);
   poly(sun,25,17,15,11,11,2,18,10);stroke(gold,1,13,5,18,10);
  });
  p(shade,19,12,26,14,23,8,18,20,26,6,12,18);p(steel,20,13,24,10,24,9,16,10);
  p(ink,20,17,24,8,24,23,16,7);
  both(s=>{
   poly(red,19,16,30,20,30,25,21,23);stroke(wind?light:gold,2,22,20,28,22);
   poly(hi,21,24,26,26,27,33,24,31);p(light,23,25,2,4);
   poly(rust,32,15,22,14,18,9,28,11);stroke(red,2,20,11,29,15);
   const y=26+(step*s)-2*rise;
   g.translate(0,y-26);
   p(ink,7,24,14,19,6,31,14,13);p(steel,8,27,11,13);p(rust,8,24,13,9,10,22,8,4);
   poly(red,6,30,10,20,18,24,21,32);stroke(sun,2,10,22,17,25);
   p(gold,8,31,13,2,7,39,12,2);p(hi,8,35,2,3,12,35,2,3,16,35,2,3);
   for(let i=0;i<3;i++){
    const x=10-2*i,y=42+i*4;
    oval(ink,x,y,4,5);oval(sun,x,y,3,4);oval(ink,x,y,1,2)
   }
   if(s>0){
    poly(hi,3,44,9,47,8,55,14,51,13,59,6,62,2,58);stroke(light,2,4,47,4,57);stroke(red,2,6,60,12,57);
   }else{
    poly(steel,6,40,15,54,19,61,4,57,2,52);poly(red,5,42,12,55,16,59,4,55);
    stroke(light,2,6,43,16,59);p(gold,6,52,4,2,8,54,4,2);
   }
  });
  p(shade,27,21,10,11);p(sun,26,8,12,4,29,5,6,14);
  for(let k=0;k<3;k++)p(fire,28+k*3,24,1,5);
  gem(32,13,4,red,gold);gem(32,38,5,red,sun);gem(32,46,3,steel,hi)
 }else if(id===24){
  // The two faces share one diamond heart. Each has its own colour and tilt.
  const cloth='#272057',violet='#5640a4',ice=awake?'#ffbc6c':'#66f9ff',pink=awake?'#ff667a':'#ff90e6';
  both(s=>{
   const v=s===1,lit=v?ice:pink,lo=v?'#287cbb':'#8544bc';
   const y=step*s;
   poly(cloth,30,21,9,34,12,50,20,43,18,58,29,51,32,60,34,43);
   poly(violet,28,24,13,32,13,46,20,39,24,40,21,53,31,44);
   poly(lo,17,32,16,40,23,36,23,49,29,44,32,28);stroke(lit,2,15,36,25,31);
   poly(lit,17,43,16,51,12,55,10,49);
   for(let i=0;i<3;i++){
    let x=5+(i%2)*3,z=13+i*16+y;
    poly(cloth,x,z+8,x-4,z,x,z-8,x+4,z);
    poly(lit,x,z+6,x-3,z,x,z-6,x+3,z);poly(lo,x,z+6,x,z-3,x+3,z);
    p(light,x-1,z-3,1,4);
   }
   g.translate(0,y*2-rise);
   poly(cloth,32,6,17,11,9,4,11,22,19,35,28,37,34,27);
   poly(lo,29,9,17,13,11,6,13,22,19,32,28,35,33,27);
   poly(v?'#b4e7ff':'#f4bcff',31,13,21,15,14,12,16,25,26,34,32,24);
   poly(v?light:'#fff0ff',30,14,22,16,16,14,18,22,27,31,30,26);
   poly(ink,31,18,22,20,15,17,19,24,28,26);
   stroke(lit,2,20,22,26,23);p(light,23,22,2,2);
   poly(lo,28,26,25,28,28,31);
   poly(lit,31,10,27,11,14,1,18,10,27,16);
   stroke(light,1,15,3,23,10);stroke(gold,2,14,25,21,32);
   glint(11,8,lit)
  });
  poly(ink,32,2,38,13,32,29,26,13);gem(32,12,5,violet,gold);
  poly(cloth,32,31,43,41,32,62,21,41);poly(gold,32,32,41,41,32,60,23,41);
  poly(violet,32,35,39,41,32,56,25,41);
  poly(ice,32,36,32,54,26,41);poly(pink,32,36,38,41,32,54);
  glint(31,40);p(light,30,48,1,2);
  if(wind){glint(8,41);glint(53,45)}
 }else if(id===25){
  // A clockwork halo, moving escapement and suspended hourglass.
  const hull='#3d2a55',purple=awake?'#a3386e':'#50368f',bronze='#b96b40',opal=awake?'#ffad5b':'#72fff2',teal=awake?'#e05136':'#2587a7',sand=awake?'#ff4b31':'#ffe979';
  oval(ink,32,27,26);oval(bronze,32,27,25);oval(gold,32,27,24);oval(hull,32,27,22);oval(ink,32,27,17);
  for(let i=0;i<12;i++){
   const a=Math.PI*i/6,x=32+Math.round(Math.cos(a)*20),y=27+Math.round(Math.sin(a)*20);
   stroke(i%3?gold:light,i%3?1:3,x,y,32+Math.round(Math.cos(a)*17),27+Math.round(Math.sin(a)*17));
   if(i%3===0)gem(32+Math.round(Math.cos(a)*23),27+Math.round(Math.sin(a)*23),3,teal,opal)
  }
  for(let a of [-1.86+.46*step,wind?0:-.63]){
   const x=Math.round(32+14*Math.cos(a)),y=Math.round(27+14*Math.sin(a));
   stroke(bronze,3,32,27,x,y);stroke(light,1,32,27,x,y);p(gold,x-1,y-1,3,3)
  }
  both(s=>{
   poly(hull,32,24,17,27,10,46,16,52,23,44,22,56,32,60);
   poly(purple,30,24,20,28,13,45,16,48,25,41,24,54,32,56);
   stroke(bronze,3,19,33,15,46);stroke(gold,2,20,32,16,44);
   let y=31+2*step*s-rise;
   p(bronze,6,24,2,y-22);gem(7,y+2,5,teal,opal);
   for(let i=0;i<3;i++)p(gold,4+i*2,y+8,1,5-i%2);
   poly(bronze,17,28,19,19,24,17,32,22,32,28);stroke(gold,2,21,20,29,23)
  });
  oval(hull,32,28,12,11);oval(ink,32,27,10,9);
  both(s=>{
   p(eye,24,25,5,6);p(wind?gold:opal,25,25,3,5);p(light,25,25,2,2);
   stroke(gold,2,20,21,30,24);stroke(bronze,2,22,32,28,36);
  });
  gem(32,21,4,teal,opal);
  p(ink,21,36,22,4,21,55,22,4,23,39,18,17);
  p(bronze,22,36,20,4,22,55,20,4,23,37,2,20,39,37,2,20);
  p(gold,22,36,20,2,22,55,20,2,23,40,1,14,39,40,1,14);
  poly(teal,25,40,39,40,34,47,39,55,25,55,30,47);
  poly(opal,26,40,38,40,33,47,38,55,26,55,31,47);
  poly(sand,27,41,37,41,32,47);poly(sand,32,50,38,54,26,54);p(light,27,41,2,2,31,46,2,6);
  gem(32,58,3,purple,opal);glint(15,10);glint(46,11);
 }
 return edge(c)
}
