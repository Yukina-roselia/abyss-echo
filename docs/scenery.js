'use strict';
function createScenery(kit){
 const {rect,pts,canvas,ink,milk,gold,aqua,circle,line,words,shadow,glow,torch,pillar,shrine,chest,groundGun,mural,gateColors,calm}=kit;
 const biomes=[
  ['#050d20','#08243c','#105063','#186568','#52efdf','#96f9bb','#254054','#355772','#537f94'],
  ['#190b21','#341530','#712839','#b74226','#ff9a43','#ffe495','#492a39','#714355','#a06062'],
  ['#0c0926','#21194e','#38327a','#764cc6','#96a1ff','#ffd6f9','#2e305b','#474c81','#7278ad']
 ];
 let follow=null,cam={x:0,y:0,s:1,turn:false},cache=new Map();
 const eastWest=(r,q)=>[(q.x-r.x)*STRIDE[0],(q.y-r.y)*STRIDE[1]];
 function view(run,t,w,h,touch){
  // A silent practice scene inside the loadout picker has its own fixed
  // camera. still() restores both the live camera and its follow state.
  if(run.showcase){
   const {ax,ay,span,depth}=run.showcase,s=Math.min(w/span,h/depth);
   follow={game:run};
   return cam={x:Math.round(w*.5-ax*s),y:Math.round(h*.52-ay*s),s,turn:false,w,h,ax,ay,wx:ax,wy:ay,zoom:1}
  }
  const room=run.room,turn=h>w*1.40,port=w/h<.9;
  const sy=turn?(touch?.451:.475):port?.437:.5;
  // In portrait the long axis points north. Actors and interface remain upright.
  const fit=turn?Math.min(w/(ROOM_H+100),h*(touch?.607:.681)/(ROOM_W+88)):Math.min(w/(ROOM_W+96),h/(ROOM_H+146));
  // The closest combat zoom still fits the playable floor. A wider view reveals
  // more scenery without moving the camera, changing hit tests or scaling the HUD.
  const tight=turn?Math.min(w/(ROOM_H+48),h*(touch?.652:.731)/(ROOM_W+40)):Math.min(w/(ROOM_W+41),h/(ROOM_H+94));
  // Split the available margin between both close presets, even on narrow
  // screens where a straight ratio would clamp 90% and 95% to the same view.
  const z=clamp(run.vision?.fight||100,90,250),near=Math.min(tight,fit/.9);
  const locked=z<100?fit+(near-fit)*(100-z)/10:fit*100/z;
  const free=(turn?Math.min(w/393,h*.646/728):Math.min(w/814,h/473))*100/clamp(run.vision?.roam||100,65,300);
  const player=worldPoint(room,run.p),centre=worldPoint(room,{x:CX,y:CY});
  const explore=run.exploring;
  let reset=!follow||follow.game!==run||follow.turn!==turn||follow.age!==run.age&&!run.walkEntry;
  if(reset){
   follow={game:run,age:run.age,turn,t,blend:explore?1:0,...(explore?player:centre)}
  }
  const f=follow,dt=clamp(t-f.t,0,.16);
  if(explore){
   const gain=calm?1:1-Math.exp(-dt*16);
   f.x+=(player.x-f.x)*gain;f.y+=(player.y-f.y)*gain;
   f.blend=calm?1:Math.min(1,f.blend+dt*3.6);f.lock=null
  }else{
   if(!f.lock)f.lock={x:f.x,y:f.y,z:f.blend,time:t};
   const n=calm?1:clamp((t-f.lock.time)/.37,0,1),u=n*n*(3-2*n);
   f.x=f.lock.x+(centre.x-f.lock.x)*u;f.y=f.lock.y+(centre.y-f.lock.y)*u;f.blend=f.lock.z*(1-u)
  }
  f.t=t;f.age=run.age;
  const s=locked+(free-locked)*f.blend,ax=f.x-room.x*STRIDE[0],ay=f.y-room.y*STRIDE[1];
  const x=Math.round(w*.5-(turn?ay:ax)*s),y=Math.round(h*sy-(turn?-ax:ay)*s);
  cam={x,y,s,turn,w,h,ax,ay,wx:f.x,wy:f.y,zoom:f.blend};
  return cam
 }
 function point(x,y){return {x:cam.x+(cam.turn?y:x)*cam.s,y:cam.y+(cam.turn?-x:y)*cam.s}}
 function world(x,y){return cam.turn?{x:(cam.y-y)/cam.s,y:(x-cam.x)/cam.s}:{x:(x-cam.x)/cam.s,y:(y-cam.y)/cam.s}}
 function facing(a){return cam.turn?a-Math.PI/2:a}
 function upright(g,x,y,fn){
  if(!cam.turn)return fn();
  g.save();g.translate(x,y);g.rotate(Math.PI*.5);g.translate(-x,-y);fn();g.restore()
 }
 function label(g,str,x,y,c,size=16){
  upright(g,x,y,()=>words(g,str,x,y,c,Math.max(size,Math.round(11/cam.s))))
 }
 function voidTile(f){
  if(cache.has(f))return cache.get(f);
  const c=canvas(512,384),g=c.getContext('2d'),rng=seeded(310+f),r=n=>Math.floor(rng()*n);
  const [night,air,haze,mist,ray,high]=biomes[f];
  rect(g,0,0,512,384,night);
  for(let j=0;j<6;j++)glow(g,65+j*76,98+Math.sin(j*14)*34,106,haze,.26);
  for(let i=0;i<140;i++){
   const x=r(512),y=r(384);rect(g,x,y,1+r(2),1,i%6?air:haze);
   if(i%19===0)rect(g,x,y,1,1,ray)
  }
  // A second plane of tiny spires, drop shadows and crystal veins in the gulf.
  for(let j=0;j<33;j++){
   const x=r(512),y=r(338)+45,w=r(14)+5,h=r(62)+19;
   const rock=j%3?air:night;
   rect(g,x,y-h,w,h,rock);rect(g,x+2,y-h-5,w-4,8,rock);
   if(j%4===0){rect(g,x+Math.floor(w/2),y-h-18,1,20,rock);rect(g,x+2,y-h-9,w-4,7,rock)}
   rect(g,x,y-h,w,2,haze);rect(g,x,y-h,1,h*.63,haze);
   if(j%2){rect(g,x+2,y-h+5,1,5,mist);rect(g,x+w-3,y-h+5,1,5,mist)}
   for(let k=0;k<7;k++)rect(g,x+r(w),y-r(h),1,1+r(4),night+'80')
  }
  for(let i=0;i<6;i++){
   const x=r(480)+18,y=r(315)+13;
   glow(g,x,y,22,ray,.16);rect(g,x-1,y-4,3,8,mist);rect(g,x,y-6,1,8,ray);rect(g,x,y,1,2,high)
  }
  if(f===2)for(let i=0;i<62;i++){let x=r(512),y=r(384);rect(g,x,y,1,1,'#b3c4ff');if(i%7===0){rect(g,x-2,y,5,1,ray);rect(g,x,y-2,1,5,high)}}
  cache.set(f,c);return c
 }
 function abyss(g,run,t){
  const [,,,mist,ray]=biomes[run.floor];
  const w=cam.w,h=cam.h,z=cam.s,size=Math.max(1.3,z*1.62);
  const x=cam.turn?cam.wy:cam.wx,y=cam.turn?-cam.wx:cam.wy;
  const ox=w*.5-x*z*.32,oy=h*.5-y*z*.32,d=512*size,l=384*size;
  const tile=voidTile(run.floor);
  for(let a=ox-Math.ceil(ox/d)*d;a<w;a+=d)for(let b=oy-Math.ceil(oy/l)*l;b<h;b+=l)g.drawImage(tile,Math.floor(a),Math.floor(b),Math.ceil(d)+1,Math.ceil(l)+1);
  rect(g,0,0,w,h,biomes[run.floor][0]+'65');
  for(let i=0;i<45;i++){
   const px=((i*113.42-x*z*.55)%w+w)%w,py=((i*61.38-y*z*.55-t*(5+i%4))%h+h)%h;
   rect(g,px,py,2,i%4?2:4,i%4?mist:ray)
  }
  // Distant stars stay behind the combat plane, even when individual
  // projectiles approach their size at the widest mobile settings.
  if(z<.6){
   g.globalAlpha=clamp((.6-z)*1.2,0,.52);
   rect(g,0,0,w,h,'#05091c');g.globalAlpha=1
  }
 }
 // A bridge never changes its stonework. Cache the deck and railings for
 // each biome, leaving only the pulse and wayfinding arrows animated.
 function bridgePlate(k){
  const key='bridge'+k;
  if(cache.has(key))return cache.get(key);
  const len=BRIDGE;
  const c=canvas(len+8,184),g=c.getContext('2d');
  const colors=biomes[k],[,air,,,trim,high,deep,rock,rim]=colors;
  g.translate(4,92);
  for(const sign of [-1,1]){
   g.save();g.scale(1,sign);
   for(let j=0;j<len/42-1;j++){
    const s=24+j*42;
    rect(g,s,53,12,24,ink);rect(g,s+3,56,5,18,deep);
    for(let n=0;n<6;n++)rect(g,s+n*7,66+Math.round(Math.sin(n/6*Math.PI)*12),8,4,ink)
   }
   g.restore()
  }
  rect(g,-2,-57,len+4,114,ink);
  for(let j=0;j<len/32;j++){
   const q=j*32;
   for(let h=0;h<3;h++){
    const row=-48+h*32;
    rect(g,q,row,32,32,colors[6]);rect(g,q+1,row+1,30,30,colors[(j+h)%4?7:6]);
    rect(g,q+2,row+1,26,2,colors[8]);rect(g,q+1,row+2,2,20,colors[8]);
    rect(g,q+2,row+28,29,3,colors[6]);
    rect(g,q+5+(h*j)%8,row+10,7,2,colors[6]);rect(g,q+9,row+14+(j*h)%9,3,2,colors[6])
   }
  }
  for(let side of [-1,1]){
   g.save();g.scale(1,side);
   rect(g,0,28,len,20,ink+'35');rect(g,0,37,len,5,ink);rect(g,0,38,len,2,trim+'99');
   rect(g,0,48,len,13,ink);
   for(let j=0;j<len/24;j++){
    let q=j*24;rect(g,q+1,48,22,10,rock);rect(g,q+1,49,22,3,rim);rect(g,q+3,53,18,4,deep)
   }
   for(let q of [20,108,214,294,len-294,len-214,len-108,len-20]){
    rect(g,q-12,43,24,24,ink);rect(g,q-9,44,18,19,rim);rect(g,q-6,47,12,13,rock);rect(g,q-4,49,8,8,ink);
    rect(g,q-2,51,4,4,trim);glow(g,q,51,23,trim,.42)
   }
   g.restore()
  }
  g.save();g.translate(len/2,0);g.rotate(Math.PI/4);rect(g,-22,-22,44,44,ink);
  rect(g,-19,-19,38,38,trim);rect(g,-17,-17,34,34,deep);
  rect(g,-10,-10,20,20,trim);rect(g,-6,-6,12,12,air);rect(g,-3,-3,6,6,high);g.restore();
  cache.set(key,c);return c
 }
 function bridge(g,a,b,d,t,hot){
  const [x,y]=DOORS[d],len=BRIDGE,trim=biomes[a.floor][4];
  g.save();g.translate(x,y);g.rotate(d*Math.PI/2);
  g.drawImage(bridgePlate(a.floor),-4,-92);
  glow(g,len/2,0,46,trim,.25+Math.sin(t*3)*.09);
  if(hot){
   const dir=hot===b?1:-1;
   for(let j=0;j<9;j++){
    const q=(j*73+t*88)%(len-20)+10;
    if(Math.abs(q-len/2)<32)continue;
    for(let u=-3;u<=3;u++)rect(g,dir===1?q-3*Math.abs(u):len-q+3*Math.abs(u),u*4-2,5,4,trim)
   }
  }
  g.restore()
 }
 function gate(g,r,q,d,t,blocked,known,inside){
  const [x,y]=DOORS[d],col=q.clear?'#92baca':gateColors[q.kind];
  g.save();g.translate(x,y);g.rotate(d*Math.PI/2);
  if(!known){
   for(let j=0;j<6;j++)line(g,2+(j%2)*9,-19+j*6,2+((j+1)%2)*9,-13+j*6,'#b288fd',3);
   glow(g,4,0,33,'#b783ff',.24);g.restore();return
  }
  for(let side of [-1,1]){
   g.save();g.scale(1,side);
   rect(g,-12,43,55,22,ink);rect(g,-8,47,43,16,'#394968');rect(g,-8,47,43,4,'#98aabd');rect(g,-8,52,8,11,'#607797');
   rect(g,-9,43,45,3,col);rect(g,3,48,14,15,ink);rect(g,6,51,8,9,blocked?'#fc6262':col);rect(g,8,52,4,4,milk);
   glow(g,9,54,25,blocked?'#f85b6f':col,.43);g.restore()
  }
  if(blocked){
   rect(g,-1,-43,39,86,ink);
   for(let j=-4;j<=4;j++){rect(g,1,j*10-4,33,7,'#41526f');rect(g,1,j*10-4,32,2,'#879bb5')}
   rect(g,9,-44,11,88,'#1b2136');rect(g,11,-44,4,88,'#637c9b');
   rect(g,-2,-12,22,24,ink);rect(g,1,-9,16,18,'#982e3b');rect(g,4,-6,10,12,'#ff5947');
   rect(g,7,-3,4,6,'#ffe085');glow(g,9,0,35,'#ff5339',.29)
  }else{
   rect(g,0,-43,3,86,col);glow(g,1,0,61,col,.24);
   if(inside)for(let i=-3;i<=3;i++)rect(g,-12-Math.abs(i)*3+Math.sin(t*4)*3,i*4,5,4,col)
  }
  g.restore();
 }
 // The lodge is painted at the same 2:1 pixel pitch as the adventurers. A
 // north-facing and an east-facing plate keep the furniture upright on phones.
 const lodge=[];
 function buildCamp(turn){
  const w=(turn?ROOM_H:ROOM_W)/2,h=(turn?ROOM_W:ROOM_H)/2;
  const dx=turn?40:24,dy=turn?24:40,c=canvas(w+dx*2,h+dy*2),g=c.getContext('2d');
  g.translate(dx,dy);g.imageSmoothingEnabled=false;
  const rng=seeded(2541),r=n=>(rng()*n)|0;
  const p=(col,...a)=>pts(g,col,...a),b=(col,x,y,w,h)=>rect(g,x,y,w,h,col);
  const at=(x,y,fn)=>{g.save();g.translate(x,y);fn();g.restore()};
  const near=(x,y)=>turn?[(y-T)/2,(R-x)/2]:[(x-L)/2,(y-T)/2];
  const {hero,range,meal,codex,music}=Object.fromEntries(CAMP_STATIONS.map(o=>[o.kind,near(o.x,o.y)]));
  const fire=turn?[74,280]:[310,84];
  const dark='#180f20',iron='#3a2c3d',oak='#804237',honey='#cd7241',brass='#ffbe58',cream='#fff2bf';
  function stitch(col,x,y,u,v,s=1){
   const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
   for(let j=0;j<=n;j++)b(col,x+j*(u-x)/n,y+j*(v-y)/n,s,s)
  }
  function oval(col,x,y,rx,ry){
   for(let j=-ry;j<=ry;j++){
    let m=Math.round(Math.sqrt(1-j*j/((ry+.3)*(ry+.3)))*rx);b(col,x-m,y+j,2*m+1,1)
   }
  }
  function diamond(col,x,y,r,s=r){
   for(let i=-s;i<=s;i++){let z=Math.round(r*(1-Math.abs(i)/s));b(col,x-z,y+i,2*z+1,1)}
  }
  const twinkle=(x,y,col)=>p(col,x-2,y,5,1,x,y-2,1,5);
  function mat(x,y,a,b,col,trim,base){
   at(x,y,()=>{
    const box=(c,n)=>p(c,-a+n,-b+n,2*a+1-2*n,2*b+1-2*n);
    p('#140d1c99',-a-2,-b+2,2*a+5,2*b+3);
    box(dark,0);box(trim,1);box(col,2);box(trim,4);box(base,5);
    for(let side of [-1,1]){
     for(let i=-b+1;i<b;i+=3)p(i%2?col:trim,side*a-(side<0?3:0),i,4,2);
     for(let j=-a+4;j<a-3;j+=4)p(trim,j,(b-3)*side,1,1);
     for(let f of [-1,1]){
      const u=(a-7)*f,v=(b-7)*side;
      diamond(col,u,v,5);diamond(trim,u,v,3);diamond(base,u,v,1)
     }
    }
   })
  }
  function shelf(x,y,n=52){
   at(x,y,()=>{
    p(dark,-n/2-3,-51,n+6,54);p('#432031',-n/2-1,-49,n+2,50);p('#211321',-n/2+2,-47,n-4,44);
    for(let j=0;j<3;j++){
     const k=-4-15*j;
     for(let i=3;i<n-6;){
      const l=i-n/2,a=2+r(4),z=6+r(6);
      if(r(8)){
       const c=['#9b3542','#22666a','#a36441','#553d61','#436183','#7c5339'][r(6)];
       b(c,l,k-z,a,z);p('#fbc07483',l,k-z+1,a,1,l,k-3,a,1);b('#12091966',l+a-1,k-z,1,z)
      }else{oval('#a44e35',l+2,k-4,3,3);p('#ff9865',l,k-8,4,2,l,k-5,1,2);i+=4}
      i+=a+r(2)
     }
     p(oak,-n/2,k,n,3);p(honey,-n/2,k,n,1)
    }
    p(oak,-n/2,-50,n,3,-n/2,-49,2,50,n/2-2,-49,2,50);
    p('#c8784c',-n/2,-50,n,1,-n/2,-48,1,47);p(brass,-n/2+1,-47,1,2,n/2-2,-47,1,2)
   })
  }
  function windowBay(x,y,n=19){
   at(x,y,()=>{
    // Snow peaks, pines and a crescent seen through a leaded glass transom.
    oval(dark,0,-31,n+5,n+5);p(dark,-n-5,-31,n*2+11,35);
    oval('#9d563a',0,-31,n+3,n+3);p('#a35435',-n-3,-31,n*2+7,32);
    oval('#1e263e',0,-31,n+1,n+1);p('#1e263e',-n-1,-31,n*2+3,31);
    oval('#354f75',0,-31,n,n);p('#517699',-n,-31,n*2+1,28);
    for(let j=0;j<24;j++)b('#a7f6ec',r(n*2)-n,-29+r(16),1,1);
    oval('#fff4cb',-6,-29,5,5);oval('#496489',-4,-31,5,5);
    for(let k=-n;k<=n;k++){
     const z=Math.floor(Math.min(24,12+Math.abs(k-8)*.91,18+Math.abs(k+9)*.8));
     p('#263b68',k,z-32,1,32-z);if(z<16)p('#a9d4da',k,z-32,1,2)
    }
    for(let i=-n+3;i<n;i+=6){
     const y=-14+r(9);
     for(let a=0;a<9;a++){let k=Math.floor(a*.43);b('#122037',i-k,y+a,2*k+1,1)}
     p('#122037',i-1,y+6,3,8)
    }
    p('#342139',-1,-n-31,3,n+30,-n,-32,n*2+1,3,-n,-14,n*2+1,2);
    for(let k of [-1,1])p('#342139',k*(n-7),-n-25,2,n+24);
    p(dark,-n-6,-3,n*2+13,7);p(honey,-n-4,-2,n*2+9,2);p(oak,-n-3,0,n*2+7,2);
    glow(g,0,-27,37,'#54a2e6',.23)
   })
  }
  function post(x,y,len){
   p(dark,x-7,y,15,len);p('#774034',x-5,y,11,len);p('#ac5a36',x-5,y,3,len);p('#4b2731',x+3,y,3,len);
   for(let k=3;k<len;k+=41){
    for(let j=0;j<6;j++)b('#39182480',x-4+r(8),y+k+r(15),1,3+r(17));
    p(dark,x-6,y+k,13,6);p('#725059',x-5,y+k+1,11,3);p('#d68a54',x-5,y+k+1,11,1,x-3,y+k+3,1,1,x+3,y+k+3,1,1)
   }
  }
  function lamp(x,y){
   p(dark,x-5,y-10,11,14,x-3,y-13,7,4,x-2,y+3,5,2);
   p('#913938',x-4,y-8,9,10);p('#fa8935',x-3,y-7,7,8);p('#ffed91',x-2,y-6,5,6);
   p('#fffada',x-1,y-5,2,4);p('#c77b3e',x-4,y-10,9,2,x-4,y+1,9,2,x-1,y-12,3,2);
   glow(g,x,y-4,40,'#ff7124',.31);glow(g,x,y-4,17,'#ffad49',.56)
  }
  function plant(x,y){
   shadow(g,x,y,12,4);
   p(dark,x-6,y-11,13,11,x-8,y-13,17,5);
   p('#9d4c37',x-5,y-9,11,8,x-7,y-12,15,3);p('#db8850',x-6,y-12,13,2,x-4,y-8,2,6);
   for(let j=0;j<12;j++){
    const a=r(19)-9,h=r(12)+3,u=x+a,v=y-13-h;
    stitch('#24352c',x,y-13,u,v,2);
    diamond('#193335',u,v,3,4);diamond(j%2?'#55834a':'#2e6648',u,v-1,3,3);
    p('#a5bc59',u-2,v-2,2,1,u-1,v-3,2,1)
   }
  }
  function barrel(x,y){
   shadow(g,x,y+1,14,4);
   p(dark,x-10,y-23,21,23,x-12,y-19,25,15);p(oak,x-9,y-22,19,21,x-10,y-20,21,16);
   p('#bb653d',x-7,y-20,4,18,x-1,y-20,3,18);p('#492634',x+7,y-20,3,17);
   for(let k of [-6,-18]){p(iron,x-11,y+k,23,4);p('#826672',x-11,y+k,22,1);p('#d19a6c',x-9,y+k,6,1)}
   oval('#ce7b45',x,y-22,9,3);oval('#592735',x,y-22,7,2);p('#966044',x-6,y-23,12,1,x-5,y-21,10,1)
  }
  // The planking is deliberately lower contrast than silhouettes and the path.
  b('#251829',-dx,-dy,c.width,c.height);
  const boards=['#603039','#683638','#743c39','#69333a','#5c3037','#683539','#643238'];
  for(let y=0;y<h;y+=10){
   for(let x=-r(74);x<w;){
    const n=51+r(36);
    p(boards[r(boards.length)],x,y,n-1,9);
    p('#a95c4266',x+1,y,n-3,1,x+1,y,1,8);
    p('#2c152869',x+1,y+8,n-1,1,x+2,y+3,1,1,x+n-4,y+6,1,1);
    for(let k=0;k<8;k++)p(k%2?'#b65f423a':'#30182c45',x+r(n-16),y+2+r(6),4+r(11),1);
    if(!r(3)){const a=x+7+r(n-20);p('#49243797',a,y+4,7,1,a+2,y+3,3,3);p('#bb67498a',a+1,y+6,6,1)}
    x+=n
   }
  }
  const top=turn?110:64,bottom=turn?453:255;
  for(let y=-dy;y<top;y+=9)for(let x=-dx-12;x<w+dx;x+=24){
   const u=x+((y+dy)%2?12:0);
   p('#462737',u,y,23,8);p('#6f3a39',u,y,23,1,u,y,1,6);p('#351f30',u,y+6,23,2)
  }
  p('#361c28',-dx,top-6,w+dx*2,8);p('#8b4835',-dx,top-6,w+dx*2,2);
  for(let j=0;j<7;j++)p('#100b201a',0,top,w,2+j*2,0,bottom-j*4,w,2+j*5);
  for(let x=0;x<w;x+=31){
   p(dark,x,bottom+6,30,11);p('#61343a',x,bottom+6,30,7);
   p('#97604c',x,bottom+6,30,1);p('#321b2e',x,bottom+11,30,3)
  }
  // The raised sill leaves the full outer floor visible to walkers.
  p('#190e217a',0,bottom+14,w,h-bottom-14);
  for(let side of [-1,1]){
   const x=side===1?w-6:5;
   post(x,0,h);post(x-side*13,0,h);
   for(let k=90;k<h;k+=110)lamp(x-side*13,k);
   if(turn){shelf(152+side*84,107,66);windowBay(152+side*119,98,11)}
   else{
    const mid=309;
    windowBay(mid+side*95,56);windowBay(mid+side*215,57);
    shelf(mid+side*155,65,56);
    shelf(mid+side*264,64,42);
    for(let a of [58,123,187,240])post(mid+side*a,-35,104);
    lamp(mid+side*58,57);lamp(mid+side*187,57)
   }
  }
  // Finish the exposed sides and cutaway front edge for the widest zoom.
  for(const side of [-1,1]){
   const a=side===1?w:-dx;
   p('#1d1427',a,-dy,dx,h+dy);
   for(let i=-dy;i<h;i+=17){
    p('#492a37',a+1,i,dx-2,15);p('#67363a',a+1,i,dx-2,2);
    p('#361f31',a+2,i+10,dx-4,4)
   }
   post(side===1?w+4:-5,-dy,h+dy);
   if(turn)post(side===1?w+21:-22,-dy,h+dy)
  }
  p('#180f21',-dx,h,w+dx*2,dy);
  for(let i=-dx;i<w+dx;i+=26){
   const n=Math.min(25,w+dx-i);
   p('#58303a',i,h,n,10);p('#ae6947',i,h,n,2);p('#402233',i,h+7,n,3);
   p('#332036',i,h+12,n,dy-16);p('#452638',i,h+12,n,2)
  }
  for(let i=6;i<w;i+=55){
   p(dark,i-4,h,9,12);p('#705160',i-3,h,7,10);p('#af755b',i-2,h+1,4,2);
   p('#c1976b',i,h+6,2,2)
  }
  // A gold-threaded way out, with a border interrupted at the bridge.
  at(turn?152:0,turn?592:152,()=>{
   if(turn)g.rotate(-Math.PI/2);
   p('#1c1021aa',26,-24,566,52);p('#30192b',28,-23,564,47);p('#92533f',28,-22,564,45);
   p('#18303c',28,-21,564,43);p('#1b3a42',28,-15,564,31);
   for(let s of [-1,1]){
    p('#b37047',28,16*s,564,1,28,20*s,564,1);
    for(let j=28;j<592;j+=6)diamond('#875544',j,18*s,1)
   }
   for(let k=45;k<584;k+=15)diamond('#254445',k,0,6,5);
   for(let j=424;j<590;j+=41){
    for(let s of [-1,1])stitch('#c69056',j-3,7*s,j+3,0,2);
    diamond('#e6ad65',j-2,0,2)
   }
   for(let s of [-1,1]){
    p(dark,528,s*29-4,64,9);p('#8a5037',529,s*29-3,63,6);p('#c18153',530,s*29-3,62,1);
    for(let j=534;j<592;j+=22)p('#422338',j,s*29-3,3,6)
   }
  });
  const rug=near(508,288);
  at(...rug,()=>{
   const a=turn?47:76,f=turn?71:46;
   oval('#130e21aa',0,2,a+3,f+3);oval('#562535',0,0,a+2,f+2);
   oval('#cea166',0,0,a,f);oval('#14283a',0,0,a-1,f-1);oval('#32666a',0,0,a-3,f-3);
   oval('#1e414e',0,0,a-4,f-4);oval('#245159',0,0,a-10,f-10);
   oval('#97734e',0,0,a-12,f-12);oval('#1e424d',0,0,a-13,f-13);
   for(let j=0;j<48;j++){
    const k=j*TAU/48;
    diamond(j%3?'#458486':'#c99a57',Math.round((a-7)*Math.cos(k)),Math.round((f-7)*Math.sin(k)),j%3?1:2)
   }
   for(let j=0;j<4;j++){
    g.rotate(Math.PI/2);
    for(let d of [-1,1]){
     stitch('#386369',0,-28,d*8,-11);stitch('#386369',d*8,-11,d*16,-16);
     stitch('#386369',d*5,-9,0,-21)
    }
    diamond('#8d7352',0,-29,2,3)
   }
   diamond('#33565b',0,0,16);diamond('#214750',0,0,14);
   for(let j=0;j<110;j++)p('#96b58818',r(55)-27,r(41)-20,1,1)
  });
  // Light the surrounding workshop shelves without competing with the kiosks.
  for(let s of [-1,1]){
   if(turn){
    post(152+s*37,-18,139);lamp(152+s*37,108);
    barrel(152+s*116,110);plant(152+s*88,122);
    plant(152+s*115,349);barrel(152+s*102,458);
    plant(152+s*124,472);shelf(152+s*63,542,56);lamp(152+s*41,511)
   }else{
    barrel(309+s*211,104);plant(309+s*193,115);
    barrel(309+s*252,212);barrel(309+s*230,224);plant(309+s*259,228);
    shelf(309+s*195,248,48);plant(309+s*153,232);
    plant(309+s*161,86);
    barrel(309+s*55,91);plant(309+s*71,94);
    lamp(309+s*201,219);if(s<0)lamp(309+s*250,96)
   }
  }
  // A single masonry hearth and its log crib.
  at(...fire,()=>{
   shadow(g,0,6,43,7);
   const brick=(x,y,w,h)=>{
    p('#241522',x,y,w,h);p('#694354',x+1,y+1,w-2,h-2);
    p('#a46457',x+1,y+1,w-2,1,x+1,y+2,1,h-4);p('#492a3c',x+2,y+h-3,w-3,2);
    p('#c08666',x+2,y+1,3,1)
   };
   p(dark,-30,-42,61,48);
   for(let j=0;j<(turn?5:15);j++)for(let i=0;i<5;i++)brick(-27+i*11,-34-j*7,11,8);
   if(turn){p(dark,-29,-71,59,5);p('#95604f',-28,-70,57,2)}
   p('#1c1222',-25,-31,51,34);p('#3c1822',-19,-21,39,24);p('#852820',-16,-13,33,17);
   for(let u=-2;u<=2;u++)brick(11*u-5,-30,12,8);
   for(let s of [-1,1]){
    for(let i=0;i<5;i++)brick(25*s-6,-28+i*7,13,8);
    p(dark,30*s-3,-29,6,35);p('#7e473b',30*s-2,-28,4,33)
   }
   p(dark,-36,-39,73,9);p('#ab5334',-34,-38,69,5);p('#e99e54',-34,-38,69,2);p('#76363a',-33,-34,67,2);
   p('#391a24',-34,0,69,8);p('#7f5556',-33,1,67,5);p('#fbb061',-28,1,57,2);
   for(let i=-2;i<=2;i++)brick(i*14-7,6,15,7);
   for(let side of [-1,1]){
    p('#471c29',side*8-10,-5,20,6);p('#bb4931',side*8-8,-4,16,2);
    oval('#66222a',side*15,-2,3,3);oval('#ff8539',side*15,-2,2,2);p('#ffe681',side*15,-3,1,2)
   }
   for(let j=-2;j<=2;j++){p('#28182a',j*7-1,-4,3,7);p('#c67a46',j*7,-4,1,3)}
   for(let x of [-26,24])lamp(x,-42);
   // A miniature stag crest over the mantel.
   diamond(dark,0,-50,13,13);diamond('#b3673e',0,-50,11,11);diamond('#64303b',0,-50,10,10);
   for(let s of [-1,1]){stitch(brass,0,-48,6*s,-53,2);p(brass,6*s,-55,2,3,3*s,-54,1,4)}
   diamond('#ffdb83',0,-47,3,5);
   glow(g,0,-4,72,'#ff5922',.57);glow(g,0,-4,33,'#fe892d',.48)
  });
  if(!turn){
   for(let s of [-1,1]){
    // Bunting follows a slack braided cable between posts.
    for(let j=0;j<=106;j++){
     const x=309+(70+j)*s,y=25+Math.round(14*Math.sin(Math.PI*j/106));
     p('#341c29',x,y,1,2);b('#ae7348',x,y,1,1);
     if(j%13===5){
      const col=['#b53a39','#287669','#d99341'][Math.floor(j/13)%3];
      for(let k=0;k<8;k++){const l=4-Math.floor(k/2);p(col,x-l,y+2+k,l*2,1)}
      p('#eda65a',x-3,y+2,6,1)
     }
    }
   }
  }
  // Crimson pavilion. A bright tabard and open flap show the bedroll inside.
  at(...hero,()=>{
   mat(0,15,43,12,'#8b353a','#d48a49','#6f2638');shadow(g,0,16,41,8);
   for(let s of [-1,1]){
    stitch(dark,s*8,-19,s*40,14,2);stitch('#ca9959',s*8,-20,s*40,13);
    p(dark,s*40-1,10,4,10);p(honey,s*40,11,2,7);
    p(dark,s*17-2,-17,5,33);p('#b55b3a',s*17,-16,2,31)
   }
   p(dark,-31,7,63,12,-25,-8,50,18,-15,-19,31,19,-2,-37,4,22);
   p('#d78b47',-1,-37,2,18);diamond(brass,0,-37,2);
   p('#47202d',-20,2,41,15);p('#69313a',-16,8,32,7);
   p('#bb6144',-14,13,30,5);p('#eac281',-11,13,24,1);
   p('#2a5968',-11,8,21,5);p('#52a196',-8,8,14,2);p(cream,-9,6,9,3);p('#e9ae79',-10,8,10,1);
   for(let j=0;j<43;j++){
    const a=2+Math.floor(j*.72),cut=j<19?0:Math.floor((j-17)*.61);
    p(dark,-a-2,j-25,a-cut+3,1,cut,j-25,a-cut+3,1);
    for(let s of [-1,1]){
     const x=s===1?cut+1:-a;
     b(s<0?'#ac263c':'#861c35',x,j-25,a-cut,1);
     const fold=Math.floor((a+cut)/2);
     b(s<0?'#f74c38':'#db3534',s>0?fold:-a,j-25,a+1-fold,1);
     b(s<0?'#ff8046':'#fa5434',s*a-1,j-25,3,1);
     if(cut){
      p('#ffb54e',s*(cut+1)-1,j-25,3,1);
      if(j%5===0)p(cream,s*(cut+3)-1,j-25,2,1)
     }
    }
   }
   for(let s of [-1,1]){
    p('#511828',s*24-8,13,16,4);p(brass,s*24-8,12,16,2);
    p('#ffbe62',s*17-4,1,9,2);p('#fff2b3',s*17,0,2,3);
    stitch('#591f2b',s*4,-21,s*24,13);
    stitch('#ff8044',s*4,-22,s*24,12)
   }
   p(dark,-11,-17,23,9,-9,-9,19,3,-6,-7,13,3,-3,-4,7,2);
   diamond('#98313a',0,-13,10,9);diamond('#ffb334',0,-13,9,8);
   diamond('#1c3a54',0,-13,7,7);diamond('#68d2be',0,-13,3,5);diamond(cream,0,-14,2,3);
   p(brass,-8,-18,17,2);p(cream,-4,-18,8,1);
   lamp(-28,8);
   p(dark,20,8,12,10,18,12,16,7);p('#9d5035',20,10,11,8);p('#d07b43',19,11,14,4);p(brass,24,13,3,3);
   p('#275452',19,6,14,5);p('#6eb797',20,7,12,1);p('#422534',22,6,2,5,29,6,2,5);
   p('#b35e40',-14,16,29,3,-16,19,33,2);p('#f3a05f',-13,16,27,1,-16,19,33,1)
  });
  // Weapon rack: a halberd, a broad blade, a spear and a target pierced by a bolt.
  at(...range,()=>{
   mat(0,15,40,11,'#30505c','#aa784f','#162b3c');shadow(g,0,16,39,8);
   p(dark,-31,-11,54,21);p('#5e2e32',-29,-9,50,17);
   for(let j=0;j<7;j++)p('#864330',j*7-28,-9,5,16);
   for(let x of [-29,17]){
    p(dark,x-4,-21,8,42,x-7,15,14,6);p(oak,x-2,-20,4,38,x-5,16,10,3);
    p('#ea9449',x-2,-20,1,35,x-4,16,8,1);
    p(iron,x-3,-18,6,4,x-3,9,6,3);p(brass,x-1,-17,2,2,x-1,10,2,1)
   }
   p('#382637',-30,-10,48,5);p(honey,-29,-10,47,2);
   stitch(dark,-13,13,-22,-18,4);stitch('#dc9a4a',-12,13,-21,-17,2);
   p(dark,-31,-23,11,11,-27,-21,15,7,-17,-19,7,4);
   p('#3a516b',-30,-22,8,9,-26,-20,13,5);p('#6cbfcb',-30,-22,4,9,-25,-20,7,2);
   p('#dcffff',-30,-22,2,9,-28,-14,3,2,-14,-19,3,2);p(brass,-22,-21,3,8);
   p(dark,-10,-22,8,27,-12,-2,12,4,-8,0,4,14);diamond(dark,-6,-21,4,6);
   p('#60cde2',-9,-21,6,20);diamond('#73e7f5',-6,-21,3,4);
   p('#d5ffff',-8,-22,2,20);p('#3393bc',-5,-20,2,18);p('#50768f',-5,-2,2,3);
   p(brass,-12,-1,12,2,-8,1,4,11);p('#743a3c',-7,2,2,10);diamond('#ff6646',-6,0,2);
   stitch(dark,3,14,10,-22,4);stitch('#ca7146',4,14,11,-22,2);
   diamond(dark,12,-21,4,8);diamond('#c47cd4',12,-21,3,7);diamond(cream,11,-22,1,4);
   p('#e94134',6,-15,8,3,11,-12,6,2);p(brass,7,-16,6,2);
   p(dark,-34,5,56,9);p('#904433',-32,7,51,5);p('#ed9650',-32,7,51,1);
   for(let j=0;j<5;j++)p('#ffc66d',-29+j*11,9,2,2);
   for(let s of [-1,1]){stitch(dark,25,1,24+s*8,19,4);stitch(honey,26,1,25+s*8,18,2)}
   for(let [i,col] of [[14,dark],[12,'#954431'],[11,'#eb5341'],[9,'#fff2bb'],[7,'#d43237'],[5,'#fff7cd'],[3,'#da2937']])oval(col,25,0,i,i);
   stitch(dark,24,0,38,-14,3);stitch('#ffdd81',25,0,38,-13);
   p('#51cfdf',35,-13,6,3,36,-16,3,6);p(cream,35,-12,3,1)
  });
  // An oak refectory with chairs, a checked cloth and three distinct plates.
  at(...meal,()=>{
   mat(0,12,47,14,'#782a34','#c88348','#843530');shadow(g,0,15,46,8);
   for(let s of [-1,1])at(s*37,2,()=>{
    p(dark,-8,-16,17,25,-9,0,19,12,-7,9,4,10,4,9,4,10);
    p('#a55432',-6,-14,3,22,4,-14,3,22,-7,-14,15,5,-7,-8,15,3,-7,6,15,5);
    p('#e59544',-6,-14,12,1,-6,-8,11,1,-6,9,12,1,-6,11,1,6,5,11,1,6);
    p('#973039',-8,0,17,8);p('#cf4c39',-6,1,13,5);p('#fd9051',-5,1,11,1);
    p(brass,-6,-12,1,2,5,-12,1,2)
   });
   for(let s of [-1,1]){
    p(dark,s*23-4,7,9,15);p('#914633',s*23-2,9,5,11);p(honey,s*23-2,9,2,10);
    p(brass,s*23-3,17,7,2)
   }
   p(dark,-31,-13,63,27,-33,-9,67,21);p('#71312b',-30,-11,61,23,-31,-9,63,19);
   for(let j=0;j<5;j++)p(j%2?'#bd6031':'#d27137',-31,-11+4*j,63,4);
   p('#ffbc60',-29,-11,58,1,-30,8,61,2);p('#863939',-29,10,58,2);
   p('#882538',-11,-12,23,28);p('#da3735',-11,-12,23,20);p('#ffdf98',-11,13,23,2);
   for(let j=-2;j<=2;j++)for(let l=-2;l<=2;l++)if((j+l)%2)p('#fd8c50',j*4-2,l*4-3,4,4);
   for(let x of [-18,0,18]){
    let y=x?1:0;
    oval('#51303a',x,y+2,8,5);oval('#e3a675',x,y,8,5);oval(cream,x,y-1,8,4);oval('#a05d4e',x,y-1,6,3)
   }
   p('#397945',-7,-4,12,5);p('#94bf40',-6,-3,10,3);
   oval('#92322c',-1,-4,6,5);oval('#df5830',-2,-5,5,3);
   p('#ffac45',-5,-7,5,2);stitch(cream,1,-6,5,-9,2);p(cream,4,-11,2,3,6,-10,2,3);
   oval('#7c331c',-18,0,6,4);oval('#e68a30',-18,-2,6,4);
   p('#ffdd75',-21,-4,1,3,-18,-5,1,3,-15,-4,1,3);
   oval('#4e7a32',18,0,6,3);oval('#db3637',16,-3,3,3);oval('#ff6e38',21,-3,3,3);
   p('#8ec74c',17,-7,5,2);p(cream,15,-5,2,1,21,-4,1,1);
   for(let x of [-27,24]){
    p(dark,x,-13,6,10,x+5,-11,3,6);p('#d66923',x+1,-10,4,6);p('#ffcf5c',x+1,-10,2,5);
    p(cream,x,-13,6,3,x+1,-14,3,1,x+5,-10,2,1,x+5,-6,2,1)
   }
   glow(g,0,-6,27,'#ff9347',.16)
  });
  at(...codex,()=>{
   mat(0,14,38,11,'#513567','#b16b59','#362249');shadow(g,0,15,35,8);
   p(dark,-26,-3,53,23,-30,-7,61,12);p('#633036',-24,-2,49,20);p('#a85b39',-28,-6,57,7);
   p('#f4a854',-28,-6,57,1,-27,0,55,1,-24,14,49,2);
   for(let x of [-22,19]){
    p('#ac5038',x,3,4,12);p('#de8349',x,3,1,11);p(brass,x,3,4,1,x,13,4,1)
   }
   p('#302343',-15,4,31,10);p('#674085',-14,5,29,8);
   for(let s of [-1,1])p('#c98ce6',4*s-2,7,5,1,8*s-2,9,5,1);
   diamond(brass,0,10,5);diamond('#8929c2',0,10,3);diamond('#ffd5ff',0,9,1);
   for(let j=0;j<4;j++){
    let x=-31+j%2,y=4-j*5;
    p(dark,x,y,15,6);p(['#40769c','#a13735','#229084','#a655a2'][j],x+1,y+1,13,4);
    p('#f8dd98',x+4,y+2,10,2,x+2,y+1,1,3)
   }
   p(dark,17,-6,11,6,20,-9,5,8);p('#5142b0',18,-5,9,4,20,-8,5,4);p('#94dfeb',18,-5,2,2,21,-8,3,1);
   for(let i=0;i<17;i++){
    let x=22+(i*.62|0),y=-8-i,w=i<4?0:i<12?3:Math.floor((18-i)/2);
    p(i%4?'#98cfe8':'#6293c4',x-w,y,1+2*w,1);p(cream,x,y,1,1)
   }
   glow(g,0,-14,39,'#ad50ff',.37);
   for(let i=-16;i<=16;i++){
    const a=Math.abs(i),y=-17-Math.round(Math.sin(Math.PI*a/18)*4);
    p(dark,i,y-2,1,21);p('#9944a3',i,y+1,1,17);p('#e98b3f',i,y+1,1,15);
    if(a<15){
     p('#f2b672',i,y,1,16);p(a<3?'#edc790':a>12?'#ffd585':'#fff2c1',i,y,1,14);
     if(a>2&&a<12){
      for(let j=0;j<4;j++)if(a<9+(j*7)%4)p(j?'#b27851':'#ad4450',i,y+3+j*3,1,1)
     }
    }
   }
   p('#ac5237',0,-16,1,15);p('#de3335',6,-10,3,11);p('#ff7c45',6,-9,1,9);
   p(cream,-14,-20,8,1,5,-21,7,1);twinkle(-10,-13,'#ffeb98')
  });
  // Walnut record player. The petal-shaped bell is built around an offset throat.
  at(...music,()=>{
   mat(0,14,37,11,'#386056','#c5854c','#1e3a40');shadow(g,0,16,34,8);
   p(dark,-25,1,51,18,-28,-4,57,9,-23,15,7,6,16,15,7,6);
   p('#a65336',-23,2,47,15);p('#6a2f32',-22,6,45,9);p('#ca7e44',-26,-2,53,5);
   p('#ffc15b',-25,-2,51,1,-25,3,51,1,-23,15,47,1,-22,18,4,1,18,18,4,1);
   for(let i=-3;i<=3;i++)p('#d2844d',i*3,7,1,7);
   for(let x of [-16,16]){
    oval(dark,x,10,5,5);oval('#df8546',x,10,4,4);oval('#502433',x,10,3,3);oval(brass,x,10,1,1)
   }
   oval('#f2a74e',6,-2,15,5);oval(dark,6,-3,14,5);oval('#4d3d58',6,-3,10,4);
   oval('#17112a',6,-3,9,3);oval('#e43a4a',6,-3,4,2);p(cream,5,-4,2,1);
   stitch(dark,19,-8,12,-4,2);stitch('#b7e1e4',19,-9,12,-5);
   p(dark,-21,-17,10,16);p('#ca672b',-19,-16,6,14);p(brass,-18,-15,3,12);
   oval(dark,-13,-14,9,7);oval('#e38128',-13,-14,7,6);
   for(let j=0;j<=23;j++){
    let h=3+(j*j/48|0),x=-14+j,y=-14-Math.floor(j*.48);
    p(dark,x,y-h-1,1,2*h+3);p('#c15b21',x,y-h,1,2*h+1);p('#f9a332',x,y-h,1,h+1);
    p('#ffdb5d',x,y-h,1,2)
   }
   at(11,-22,()=>{
    for(let j=-14;j<=14;j++){
     const k=Math.round(9*Math.sqrt(1-j*j/217)),x=Math.floor(j*.46);
     b(dark,x-k-2,j,2*k+5,1);b('#f8a632',x-k-1,j,2*k+3,1);
     b('#ffe684',x-k,j,2*k+1,1);
     if(k>3&&Math.abs(j)<13){b('#cc5323',x-k+2,j,2*k-3,1);b('#762735',x-k+2,j,k,1)}
    }
    oval('#452036',-3,1,3,5);p('#feaa35',2,7,4,2,1,5,3,2,-3,-12,3,1)
   });
   glow(g,6,-22,27,'#ff9822',.24)
  });
  return {c,dx,dy,fire,hero,meal,codex,music}
 }
 function camp(g,t){
  const turn=cam.turn,k=turn?1:0;
  const {c,dx,dy,fire,hero,meal,codex,music}=lodge[k]||(lodge[k]=buildCamp(turn));
  g.save();g.translate(turn?R:L,T);if(turn)g.rotate(Math.PI/2);g.scale(2,2);
  g.drawImage(c,-dx,-dy);if(calm)t=0;
  const p=(col,...a)=>pts(g,col,...a);
  g.save();g.translate(...fire);
  for(let j=-6;j<=6;j++){
   let x=j*2,h=13-Math.abs(j)*1.4+Math.floor(3*Math.sin(j*83+t*7)+2*Math.cos(j*3-t*8));
   h=Math.max(3,Math.floor(h));
   p('#fa4121',x,-5-h,2,h);p('#ff9328',x,-5-Math.floor(h*.69),2,Math.floor(h*.69));
   if(Math.abs(j)<5)p('#ffea6c',x,-5-Math.floor(h*.38),2,Math.floor(h*.38))
  }
  for(let j=0;j<6;j++){const k=(t*13+j*9)%25;p(k>17?'#ff7840':gold,Math.sin(t*4+j*7)*10,-7-k,1,2)}
  glow(g,0,-9,42,'#ff8035',.25+.045*Math.sin(t*6));g.restore();
  // Wind in the tent pennant, rising steam, motes over the pages and drifting notes.
  for(let j=0;j<16;j++){
   const y=hero[1]-34+Math.round(Math.sin(j*.4-t*4)*.8),x=hero[0]+1+j;
   p('#ed3831',x,y,1,j>10?4:6);p('#ffb044',x,y,1,1)
  }
  for(let j=0;j<3;j++){
   const u=(t*7+j*5)%15;
   p('#ffeac688',meal[0]-2+Math.sin(3*j+t*2)*3,meal[1]-11-u,1,3);
   const x=codex[0]+Math.sin(j*4+t)*13,y=codex[1]-21-u;
   p('#ffebc3',x-1,y,3,1,x,y-1,1,3);
   const a=music[0]-19+j*6+Math.sin(t*2+j)*2,b=music[1]-21-u;
   p(j===1?'#ffdc70':'#7effe4',a,b,3,2,a+2,b-4,1,5,a+3,b-4,2,2)
  }
  p('#96ebe4',music[0]+6+Math.cos(t*3)*8,music[1]-3+Math.sin(t*3)*3,2,1);
  g.restore()
 }
 function campSigns(g,run){
  const {turn,s,h}=cam,small=!turn&&h<500;
  const tint={hero:'#ffbc83',range:'#8ceaff',meal:'#ffda77',codex:'#edb5ff',music:'#89f6cc'};
  const size=Math.max(14,Math.round(clamp(38*s,10,12)/s)),target=run.target;
  for(const o of CAMP_STATIONS){
   const {x,y,kind}=o;
   const spent=kind==='meal'&&run.prep!=null?'已用餐':kind==='hero'&&run.rooms[0].visited?'已出发':'';
   const str=spent||o.label,lit=target?.kind===kind;
   const color=spent?'#c4b5b5':tint[kind];
   const a=Math.ceil(size*(str.length*.5+.65)),b=Math.ceil(.72*size);
   // Keep plaques clear of the inventory and thumb pads on short phones.
   const low=turn&&h<665&&(kind==='hero'||kind==='codex');
   let dy=low?-72:54;
   if(!turn&&kind==='meal'){
    // At intermediate zoom levels the use button moves below the room.
    // Put the plaque above the tabletop whenever the bottom strip is tight.
    if(run.vision?.roam>(h<=330?150:135)&&h<590&&188*s>h/2-115)dy=-56;
    else if(small)dy=clamp(Math.round((h/2-63)/s-134),12,54)
   }
   const spread=turn||kind==='meal'?0:Math.sign(x-CX)*clamp((.38-s)*120,0,22);
   upright(g,x,y,()=>{
    g.save();g.translate(x+spread,y+dy);
    rect(g,-a+2,-b-1,2*a-4,b*2+4,ink);
    rect(g,-a,-b+1,2*a,b*2,ink);
    rect(g,-a+2,-b+1,2*a-4,b*2-2,lit?'#653827':'#261d30');
    rect(g,-a+4,b-1,2*a-8,2,lit?gold:color+'b3');
    for(let sign of [-1,1]){
     let u=sign*(a-5);
     rect(g,u-1,-2,3,5,color);rect(g,u-2,-1,5,3,color)
    }
    words(g,str,0,Math.round(size*.33),lit?milk:color,size);
    g.restore()
   })
  }
 }
 function relic(g,t,type,used){
  const forge=type==='forge',col=used?'#7593ad':forge?'#ffc560':'#ff7588';
  g.save();g.translate(CX,CY);shadow(g,0,24,58,19);
  if(!used)glow(g,0,-22,99,col,.25);
  g.scale(2,2);
  const p=(c,...a)=>pts(g,c,...a);
  if(forge){
   p(ink,-29,5,58,13,-23,-4,46,14,-15,-25,30,27,-10,-31,20,9);
   p('#68384a',-27,7,54,9,-20,-2,40,12,-13,-23,26,22,-8,-29,16,14);
   for(let j=0;j<4;j++)for(let i=0;i<3;i++)p('#ac6460',-11+i*8,-20+j*5,7,4);
   p(ink,-10,-16,20,16,-7,-20,14,11);p(col,-8,-13,16,11,-5,-18,10,13);
   p('#a84224',-7,-5,14,5);p('#ffd480',-4,-26,8,2);
   p('#233353',-18,-7,34,8,-8,-3,16,15,-15,8,30,5);
   p('#adc0cd',-19,-7,38,3,-15,7,30,2);p('#627699',-16,-4,30,3,-6,0,12,7);
   p('#324762',-16,13,30,2);
   if(!used){
    g.save();g.translate(15,-13);g.rotate(-.8+Math.sin(t*3)*.4);
    p('#b06b37',0,-9,3,20);p(ink,-9,-13,20,10);p('#abbdd2',-8,-12,18,7);p(milk,-7,-12,15,2);p(gold,-2,-12,6,7);g.restore();
    for(let j=0;j<8;j++)p(col,Math.sin(t+j)*10,-8-(j*5+t*23)%34,1,2)
   }
  }else{
   p(ink,-24,8,48,10,-17,3,34,12,-7,-20,14,30);
   p('#654365',-22,10,44,6,-15,5,30,6);p('#ae6f84',-22,10,44,2,-15,5,30,2);
   for(let s of [-1,1]){
    g.save();g.scale(s,1);
    for(let i=0;i<11;i++){p('#572c55',8+i,-13-i,6,18);p(col,9+i,-10-i,2,13)}
    g.restore()
   }
   g.translate(0,Math.sin(t*3)*2);
   p('#462e56',-11,-24,22,21,-8,-28,16,28,-6,-3,12,5);
   p(col,-10,-22,20,16,-7,-25,14,17,-5,-6,10,5);
   p(ink,-7,-17,6,5,1,-17,6,5,-3,-11,6,3,-3,-4,2,4,2,-4,2,4);
   p(milk,-5,-22,9,2,-6,-15,3,1,3,-15,3,1)
  }
  g.restore();words(g,used?'已完成':forge?'星火锻炉':'无伤试炼',CX,CY-79,col,18)
 }
 // The colours, crown and orbiting fragments identify the destination even
 // with the HUD hidden. The base of the arch is the walk-to point.
 const gateTints=[
  ['#061631','#0a3546','#065860','#0b9274','#17d899','#80ffc8','#e2ffb2'],
  ['#270f32','#5f1740','#a9242e','#e6441a','#ff8123','#ffce52','#fff69c'],
  ['#110f3a','#25205e','#5035aa','#765cff','#839aff','#77edff','#ffe3ff']
 ];
 function gateSprite(floor){
  const key='arch'+floor;
  if(cache.has(key))return cache.get(key);
  const tint=gateTints[floor],[,deep,shade,spark,ray,lit,high]=tint;
  // A single pixel texture rotates behind the masonry. Its separate radial
  // and angular bands stay in perspective as the inner disc becomes an oval.
  const swirl=canvas(45),m=swirl.getContext('2d');
  for(let y=-22;y<=22;y++)for(let x=-22;x<=22;x++){
   const r=Math.hypot(x,y)/22;
   if(r>1)continue;
   const a=Math.atan2(y,x)*3+12*r+Math.sin(7*r);
   const v=.45+Math.cos(a)*.28+Math.cos(2*a+1)*.17+Math.sin(a+28*r)*.1;
   const band=clamp(Math.floor((r-.14)*3+v*2.9),0,5);
   rect(m,x+22,y+22,1,1,tint[band])
  }
  const plate=canvas(82,80),g=plate.getContext('2d');
  g.translate(41,65);
  const p=(c,...a)=>pts(g,c,...a),iron='#24334e',slate='#526582',silver='#91abc2',bronze='#8b4530',brass='#e29334';
  function gem(x,y,w,h,c){
   for(let j=-h;j<=h;j++){
    const u=Math.ceil(w*(1-Math.abs(j/h)));
    rect(g,x-u,y+j,2*u+1,1,c)
   }
  }
  // Bevelled arch. The dark breaks split the gilded rim into rune stones.
  for(let y=-30;y<=28;y++)for(let x=-27;x<=27;x++){
   const radius=Math.hypot(x,y*.89);
   if(radius>27.5||radius<18)continue;
   const a=Math.atan2(x,-y*.89);
   const bevel=radius>26?ink:radius>25?brass:radius>24?bronze:radius>21?(y<0?slate:iron):radius>20?ink:radius>19?lit:high;
   const cut=radius>=21&&Math.sin(8*a)**2>.967;
   rect(g,x,y-21,1,1,cut?ink:bevel)
  }
  for(let j=-3;j<=3;j++){
   const a=j*Math.PI/8,x=23*Math.sin(a),y=-21-25.8*Math.cos(a);
   p(ink,x-1,y-1,3,3);p(lit,x,y-1,1,3,x-1,y,3,1);p(milk,x,y,1,1)
  }
  // Broad stairs, brass nosings and a luminous inlay at the threshold.
  for(let j=0;j<3;j++){
   const u=38-4*j,y=7-4*j;
   p(ink,-u,y,2*u,6,-u+2,y-1,2*u-4,1);
   p(iron,-u+1,y+1,2*u-2,3);p(slate,-u+2,y+1,2*u-4,1);
   p(silver,-u+3,y,2*u-6,1);p(deep,-17,y,34,3);p(ray,-16,y,32,1);
   for(let k of [-1,1])p(brass,k*(u-4)-1,y,2,4)
  }
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   p(ink,20,-20,12,20,18,-6,16,8,17,1,19,6,22,-33,10,15);
   p(iron,21,-18,10,15,19,-5,14,7,18,2,17,4);
   p(slate,22,-17,5,11,20,-4,10,4,19,3,13,2);p(silver,22,-17,1,9,20,-4,7,1);
   p(bronze,18,1,17,3,19,-8,14,3,20,-22,13,5,23,-35,8,15);
   p(brass,19,1,15,1,20,-8,12,1,20,-21,12,2);p(gold,20,-21,7,1,20,-8,6,1,19,1,10,1);
   p(ink,24,-17,4,8);p(ray,25,-16,2,5);p(high,25,-16,1,3);
   // Winged finials change silhouette from leaves to furnace teeth to spires.
   const rise=[8,4,12][floor];
   for(let j=0;j<8;j++){
    const top=-31-Math.floor(j*rise/7);
    p(ink,24+j,top,3,-23-top);p(j<4?brass:bronze,24+j,top+2,1,-25-top);
    p(gold,24+j,top+1,1,1)
   }
   if(floor===0)for(let j=0;j<6;j++){
    p('#123941',29+j,-26-j,4,8);p('#3b995e',30+j,-25-j,2,5);p('#a5e96b',30+j,-25-j,2,1)
   }
   if(floor===1)p(ink,27,-38,7,8,29,-40,3,3,21,-33,5,5);
   if(floor===2)p(silver,31,-41,1,10,28,-33,1,4);
   gem(26,-24,5,7,ink);gem(26,-24,4,5,brass);gem(26,-24,3,4,spark);gem(26,-24,2,3,lit);
   p(milk,25,-26,1,3,26,-25,1,3);
   p(ink,14,-47,5,4,16,-49,3,6);p(gold,16,-47,2,3);
   g.restore()
  }
  gem(0,-49,9,12,ink);gem(0,-49,7,10,brass);gem(0,-49,6,9,gold);
  gem(0,-49,5,8,deep);gem(0,-49,4,6,spark);gem(0,-49,3,4,lit);
  p(high,-2,-51,2,4,0,-53,1,7);p(milk,0,-52,1,6,-2,-50,5,1);
  const result={plate,swirl};cache.set(key,result);return result
 }
 function starGate(g,o,t,age=1){
  if(calm){t=.36;age=1}
  const {x,y,floor}=o,[,,,spark,ray,lit,high]=gateTints[floor];
  const {plate,swirl}=gateSprite(floor);
  const open=clamp(age/.58,0,1),rise=1-(1-open)**3,pulse=.5+.5*Math.sin(t*3);
  g.save();g.translate(x,y);
  shadow(g,0,13,82,19);
  glow(g,0,-39,143,ray,.21+open*.12+.06*pulse);
  g.save();g.scale(1,.29);
  circle(g,0,18,78+19*(1-open),ray+'9e',false,3);
  glow(g,0,12,121,lit,.38+.19*pulse);
  if(open<1){
   g.globalAlpha*=1-open;
   circle(g,0,0,24+128*open,high,false,4)
  }
  g.restore();
  g.scale(2,2);
  g.save();g.beginPath();g.rect(-41,-64*rise,82,79);g.clip();
  g.drawImage(plate,-41,-65);
  g.save();g.translate(0,-21);g.scale(.83,.94);g.rotate(-t*.79);
  g.drawImage(swirl,-22.5,-22.5);g.restore();
  const p=(color,...a)=>pts(g,color,...a);
  const star=(x,y,h,c)=>{
   p(c,x-h,y,2*h+1,1,x,y-h-1,1,2*h+3);p(milk,x,y,1,1)
  };
  for(let i=0;i<16;i++){
   const a=i*2.7-t*(1+i%3*.31),r=5+(i*7.17+t*3)%12;
   p(i%3?high:lit,r*Math.cos(a),-21+r*1.14*Math.sin(a),1,1)
  }
  glow(g,0,-21,15,ray,.34+.24*pulse);
  star(0,-21,3,lit);p(milk,0,-23,1,5,-1,-21,3,1);
  glow(g,0,-49,13,ray,.44+.24*pulse);
  for(let s of [-1,1]){
   glow(g,26*s,-24,12,lit,.34+.21*pulse);
   if(floor===1)for(let j=-2;j<=2;j++){
    const h=Math.max(3,Math.floor(6+2*Math.cos(t*7+j*2)-Math.abs(j)*1.5));
    p(spark,s*30+j,-34-h,1,h);p(lit,s*30+j,-32-h,1,h-2)
   }
  }
  g.restore();
  if(open<1){
   glow(g,0,-62*rise,44,lit,.95*(1-open));
   rect(g,-32,-62*rise,64,1,high)
  }
  for(let i=0;i<20;i++){
   const z=(t*.42+i*.358)%1,a=t*.86+i*4.1;
   const x=(i%2?-1:1)*(28+Math.sin(a)*9),y=5-z*66;
   if(i%5===0)star(x,y,1,lit);
   else p(i%3?lit:high,x,y,1,i%3===1?2:1)
  }
  g.restore()
 }
 function roomDecor(g,r,run,t){
  if(r.kind==='landing')return Waystation.draw(g,r,run,t,kit);
  if(r.kind==='camp'){
   camp(g,t);
   if(r===run.room&&run.inPassage===-1)campSigns(g,run)
  }
  if(r.kind==='boss'||r.kind==='range'){
   g.save();g.translate(CX,CY);g.globalAlpha=.18+.05*Math.sin(t*1.8);
   const col=biomes[r.floor][4];
   for(let radius of [93,136,151])circle(g,0,0,radius,col,false,2);
   for(let i=0;i<32;i++){
    g.rotate(TAU/32);rect(g,-2,131,4,i%4?8:20,col);
    if(!(i%4)){line(g,0,95,95,0,col);rect(g,-6,101,12,12,col);rect(g,-3,104,6,6,ink)}
   }
   g.restore()
  }
  const cur=run.room===r;
  const thing=cur&&!run.clearDelay?run.station:!cur&&!r.used?r.kind:null;
  upright(g,CX,CY,()=>{
   if(['shop','event'].includes(thing))shrine(g,t,thing==='shop');
   if(r.kind==='forge'||r.kind==='trial'&&!r.started)relic(g,t,r.kind,r.used);
  });
  if(r.clear&&(!cur||run.exploring)){
   const portal=run.portalFor(r);
   if(portal)upright(g,portal.x,portal.y,()=>starGate(g,portal,t,cur?run.gateAge:1))
  }
  for(const b of r.chests||[]){
   upright(g,b.x,b.y,()=>chest(g,b,t,run,cur));
   if(b.ground)groundGun(g,b,t,run,cur)
  }
  if(r.floor===2){
   for(const s of [-1,1])for(let i=0;i<3;i++){
    let x=CX+s*(117+94*i),y=CY-154;
    glow(g,x,y,64,'#946dff',.17);
    for(let j=0;j<5;j++)rect(g,x-25+j*12,y+Math.sin(t+j*2)*12,2,3,'#dfcaff')
   }
  }
 }
 // A wide lens can include the middle of a bridge with neither room on
 // screen. Test each span separately, using one stable east/south origin.
 const obstacles=new WeakMap();
 function distantBlocks(g,r){
  let state=obstacles.get(r);
  const legacy=!!(r.clear&&r.chests&&!r.wide);
  if(!state||state.clear!==r.clear||state.legacy!==legacy){
   state={legacy,clear:r.clear,list:roomBlocks(r)};obstacles.set(r,state)
  }
  for(let o of state.list){
   if(o.tile)continue;
   const key='block'+r.floor+(o.box?'b':'p');
   let c=cache.get(key);
   if(!c){
    c=canvas(38,42);const a=c.getContext('2d');
    a.scale(.5,.5);pillar(a,{x:38,y:50,box:o.box,hp:o.hp},r.floor);cache.set(key,c)
   }
   upright(g,o.x,o.y,()=>g.drawImage(c,o.x-38,o.y-50,76,84))
  }
 }
 function draw(g,run,t){
  const current=run.room;
  const u=world(0,0),v=world(cam.w,cam.h);
  const left=Math.min(u.x,v.x)-10,right=Math.max(u.x,v.x)+10,top=Math.min(u.y,v.y)-10,bottom=Math.max(u.y,v.y)+10;
  const intersects=(x,y,w,h)=>x<=right&&x+w>=left&&y<=bottom&&y+h>=top;
  const visible=[],known=new Set(),first=!follow.seen;
  const seen=follow.seen||(follow.seen=new WeakMap());
  const opacity=r=>calm||r===current?1:clamp((t-seen.get(r))/.22,0,1);
  for(const r of run.rooms){
   // Cross-floor links are star gates, not neighbouring rooms in world space.
   if(isThreshold(r,current))continue;
   // A normal room becomes visible one link from a visited room. A hidden
   // room, and both ends of its bridge, require an actual discovery.
   let open=r===current||r.visited;
   if(!open)for(const key in r.links){
    const n=run.rooms[r.links[key]];
    if(!isThreshold(n,r)&&n.visited&&(r.kind!=='secret'||n.revealed)){open=true;break}
   }
   if(!open){seen.delete(r);continue}
   if(!seen.has(r))seen.set(r,first||r.visited?t-1:t);
   known.add(r);
   const [x,y]=eastWest(current,r);
   if(!intersects(x+L-88,y+T-114,ROOM_W+176,ROOM_H+204))continue;
   visible.push(r);
   const alpha=opacity(r);
   if(!alpha)continue;
   g.save();g.translate(x,y);g.globalAlpha*=alpha;
   const shape=typeof RoomArt==='undefined'?null:RoomGrid.get(r);
   if(shape){g.save();RoomArt.clip(g,r,shape)}
   if(r.kind!=='camp'&&r.kind!=='landing'){
    const pic=mural(r.floor,r);
    g.drawImage(pic,80,68,640,384,L-48,T-80,ROOM_W+96,ROOM_H+160);
    Landscapes.live(g,r,t,calm);
    if(!shape)for(let a of [64,274,686,896])upright(g,a,T-27,()=>torch(g,a,T-27,t,r.floor))
   }
   roomDecor(g,r,run,t);
   if(shape){
    g.restore();
    const mask=DIRS.reduce((m,_,d)=>run.visible(d,r)&&!isThreshold(r,run.rooms[r.links[d]])?m|1<<d:m,0);
    RoomArt.draw(g,r,shape,t,calm,mask)
   }
   if(r!==current){
    distantBlocks(g,r);
    const dim=(!r.visited&&isBattle(r) ? .16 : 0)+.42*(1-cam.zoom);
    if(dim>.01){g.globalAlpha*=dim;rect(g,L-48,T-80,ROOM_W+96,ROOM_H+160,'#060d23')}
   }
   g.restore()
  }
  for(const r of known){
   for(let d=0;d<2;d++){
    const n=run.rooms[r.links[d]];
    if(!n||!known.has(n)||!run.visible(d,r)||!run.visible(d+2,n))continue;
    const [x,y]=eastWest(current,r);
    const [a,b]=DOORS[d];
    if(!intersects(x+a-(d?92:4),y+b-(d?4:92),d?184:BRIDGE+8,d?BRIDGE+8:184))continue;
    const hot=run.exploring?(r===current?n:n===current?r:null):null;
    const alpha=Math.min(opacity(r),opacity(n))*(.62+.38*cam.zoom);
    if(!alpha)continue;
    g.save();g.translate(x,y);g.globalAlpha*=alpha;
    bridge(g,r,n,d,t,hot);g.restore()
   }
  }
  for(const r of visible){
   const [x,y]=eastWest(current,r);
   g.save();g.translate(x,y);
   for(const key in r.links){
    const d=+key,n=run.rooms[r.links[d]],ok=run.visible(d,r),[a,b]=DOORS[d];
    if(isThreshold(r,n)||!intersects(x+a-85,y+b-85,170,170))continue;
    if(!known.has(n)&&(r!==current||ok))continue;
    g.globalAlpha=ok?Math.min(opacity(r),opacity(n)):opacity(r);
    gate(g,r,n,d,t,r===current&&!run.exploring,ok,r===current)
   }
   g.restore()
  }
  if(run.route){
   let pos=run.p,phase=(t*100)%18;
   for(let q of run.route.steps){
    let len=dist(pos,q),dir=angle(pos,q);
    for(let k=phase;k<len;k+=18){
     let x=pos.x+Math.cos(dir)*k,y=pos.y+Math.sin(dir)*k;
     rect(g,x-3,y-3,6,6,ink);rect(g,x-2,y-2,4,4,aqua)
    }
    pos=q
   }
  }
 }
 let markers=[];
 function exitAt(run,x,y){
  if(!run.exploring||run.inPassage!==-1)return;
  return markers.find(m=>m.room===run.room&&Math.abs(x-m.x)<(m.half+8)&&Math.abs(y-m.y)<(m.hh||23))?.id
 }
 // Cache the user's actual control layout, including relocated touch pads.
 // Read geometry only on a HUD change and occasionally while exploring.
 let plaqueLayout=null;
 function plaqueBounds(run){
  const el=id=>document.getElementById(id);
  const key=[cam.w,cam.h,run.index,run.age,run.vision?.roam,el('game').className,el('hud').className,
    el('loot').hidden,el('gain').hidden,el('boon').hidden,el('sell').hidden,
    el('dropinfo').hidden,el('dropinfo').dataset.item,el('alerts').style.opacity].join('/');
  if(plaqueLayout?.key===key&&Math.abs(run.time-plaqueLayout.time)<.4)return plaqueLayout.boxes;
  const boxes=[];
  for(const n of document.querySelectorAll('#hud button,#hud .stick,#vitals,#roomtitle,#alerts,#tip,#dropinfo,#memory-track,#tools button')){
   if(n.hidden||n.id==='alerts'&&getComputedStyle(n).opacity==='0')continue;
   const b=n.getBoundingClientRect();
   if(b.width&&b.height&&getComputedStyle(n).visibility!=='hidden')boxes.push(b)
  }
  plaqueLayout={key,time:run.time,boxes};return boxes
 }
 function plaqueSpot(run,o,half,top,bottom){
  const {w,s}=cam,left=half+16,right=w-left,cy=o.y-44*s;
  const edge=o.x<0||o.x>w,above=o.y-125*s-22;
  const gap=half+79*s+11,sign=o.x<w/2?-1:1;
  let x=clamp(o.x,left,right),y=above;
  if(edge)y=cy;
  else if(above<top){
   x=o.x+sign*gap;
   if(x<left||x>right)x=o.x-sign*gap;
   y=cy
  }
  x=Math.round(clamp(x,left,right));y=Math.round(clamp(y,top,bottom));
  // The portal label is also a button. Its centre must not land on a chest,
  // a discarded weapon, an ordinary door sign or a HUD interaction.
  const blocks=[];
  function avoid(l,t,r,b,weight=10){
   const a=Math.floor(l-half-7),z=Math.ceil(r+half+7),
         c=Math.floor(t-20),d=Math.ceil(b+20);
   if(a<right&&z>left&&c<bottom&&d>top)blocks.push({a,z,c,d,weight})
  }
  for(const b of plaqueBounds(run))avoid(b.left,b.top,b.right,b.bottom);
  for(const m of markers)avoid(m.x-m.half,m.y-18,m.x+m.half,m.y+18);
  const hero=point(run.p.x,run.p.y),r=Math.max(24,24*s);
  avoid(hero.x-r,hero.y-r*1.6,hero.x+r,hero.y+r*.66,4);
  for(const b of run.room.chests||[]){
   for(const t of b.ground?[b,b.drop]:[b]){
    const p=point(t.x,t.y),a=Math.max(30,43*s);
    avoid(p.x-a,p.y-Math.max(33,62*s),p.x+a,p.y+Math.max(24,36*s))
   }
  }
  avoid(o.x-71*s,o.y-122*s,o.x+71*s,o.y+24*s,1);
  // For an obstructed preferred position the closest free point lies on a
  // horizontal or vertical boundary, including a corner shared by two boxes.
  const xs=[x],ys=[y];
  for(const b of blocks){
   if(b.a>left)xs.push(b.a);if(b.z<right)xs.push(b.z);
   if(b.c>top)ys.push(b.c);if(b.d<bottom)ys.push(b.d)
  }
  let best=Infinity,px=x,py=y;
  for(const a of xs)for(const b of ys){
   let cost=(a-x)**2+(b-y)**2;
   if(cost>=best)continue;
   for(const q of blocks)if(a>q.a&&a<q.z&&b>q.c&&b<q.d){
    cost+=q.weight*1e6*Math.min(a-q.a,q.z-a,b-q.c,q.d-b)
   }
   if(cost<best){best=cost;px=a;py=b}
  }
  return {x:px,y:py}
 }
 function gateSign(g,run,portal,top,bottom,small){
  const {s}=cam,{id,floor}=portal,o=point(portal.x,portal.y);
  const [,,shade,,,lit,high]=gateTints[floor];
  const half=small?48:56,size=small?13:15;
  const {x,y}=plaqueSpot(run,o,half,top,bottom);
  // The visible arch and the floating destination plaque are both usable.
  // Keep the plaque on screen when the camera follows the player off-axis.
  markers.push({room:run.room,x:o.x,y:o.y-46*s,half:Math.max(14,63*s),hh:Math.max(22,72*s),id});
  markers.push({room:run.room,x,y,half,id});
  g.save();g.translate(x,y);
  rect(g,2-half,-14,2*half-4,30,ink);rect(g,-half,-12,2*half,26,ink);
  rect(g,2-half,-11,2*half-4,22,'#14243d');
  rect(g,3-half,-11,2*half-6,1,shade);rect(g,3-half,11,2*half-6,2,lit);
  rect(g,4-half,-9,small?26:31,18,lit);
  g.font='bold '+size+'px monospace';g.fillStyle=ink;g.textAlign='center';
  g.fillText(portal.finish?'归营':portal.labelCode,small?17-half:19-half,5);
  words(g,portal.finish?'冒险结算':portal.name,small?14:16,5,high,size);
  const dx=o.x-x,dy=o.y-44*s-y,side=Math.abs(dx)>Math.abs(dy);
  g.translate(side?Math.sign(dx)*(half+3):0,side?0:Math.sign(dy)*17);
  g.rotate(side?dx<0?Math.PI:0:Math.sign(dy)*Math.PI/2);
  for(let j=-3;j<=3;j++)rect(g,2-2*Math.abs(j),j*2-2,6,4,ink);
  for(let j=-2;j<=2;j++)rect(g,3-2*Math.abs(j),j*2-1,3,2,lit);
  g.restore()
 }
 function signs(g,run,touch){
  markers=[];
  if(!run.exploring||run.inPassage>=0)return;
  const {w,h,turn}=cam,small=h<500;
  const info=small&&!document.getElementById('dropinfo').hidden;
  const x0=42,x1=w-42,y0=turn?Math.max(129,h*.173):small?(info?Math.min(109,h*.33):68):Math.max(77,h*.132),y1=h*(turn?.623:touch?.687:.817);
  for(let k in run.room.links){
   if(!run.visible(k))continue;
   const n=run.rooms[run.room.links[k]],goal=DOORS[k],v=DIRS[k];
   if(isThreshold(n,run.room))continue;
   const col=n.clear?'#adc1d8':gateColors[n.kind];
   const text=n.clear&&isBattle(n)?'已清理':n.kind==='boss'?FOES[bossFor(n)].name:TYPES[n.kind];
   const half=text.length>3?37:29;
   const dx=cam.turn?v[1]:v[0],dy=cam.turn?-v[0]:v[1];
   const u=point(goal[0]+v[0]*66,goal[1]+v[1]*66);
   let x=clamp(u.x,x0+half-29,x1-half+29),y=clamp(u.y,y0,y1);
   if(dy>0&&small&&touch&&h<=370&&!document.getElementById('loot').hidden&&y>h-123&&Math.abs(x-w/2)<87){
    x=w/2+(x<w/2?-1:1)*99;y=Math.min(y,h-113)
   }
   markers.push({room:run.room,x,y,half,id:n.id});
   rect(g,x-half,y-12,half*2,24,ink+'e2');rect(g,x-half,y+11,half*2,2,col);
   words(g,text,x,y+5,col,w<=420||small?13:15);
   g.save();g.translate(x+dx*(half+2),y+dy*15);g.rotate(Math.atan2(dy,dx));
   for(let j=-2;j<=2;j++)rect(g,4-2*Math.abs(j),j*3-1,3,3,col);
   g.restore()
  }
  const portal=run.portalFor();
  if(portal)gateSign(g,run,portal,y0,y1,small)
 }
 function still(drawSample){
  const oldCamera=cam,oldFollow=follow;
  try{follow=null;drawSample()}
  finally{cam=oldCamera;follow=oldFollow}
 }
 return {view,still,point,world,abyss,draw,signs,exitAt,facing,upright,label,get cam(){return cam}}
}
