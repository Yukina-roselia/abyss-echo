'use strict';
// Silhouette, trajectory and rhythm carry the information even on a dim screen.
// All animations are functions of game time, so pausing freezes the drawing.
const ElementArt=(()=>{
 const thin='#172436',ice='#83f7ff',milk='#fffef0',sun='#fff36b';
 function path(g,c,p,w=0){
  g.beginPath();g.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  else{g.closePath();g.fillStyle=c;g.fill()}
 }
 function stripe(g,c,x,y,w,h){
  g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
 }
 function star(g,x,y,r,col,core=milk){
  g.save();g.translate(x,y);
  path(g,col,[-r,0,-r*.22,-r*.22,0,-r*1.38,r*.18,-r*.18,r,0,r*.22,r*.22,0,r*1.38,-r*.18,r*.18]);
  stripe(g,core,-1.8,-2,4,4);g.restore()
 }
 // Unlike a beam, a discharge has an advancing head, a fork that dies out,
 // and a very short, bright return stroke. Every hop runs on a later beat.
 function bolt(g,f,t,z,quiet=false){
  const dx=f.x2-f.x,dy=f.y2-f.y,len=Math.hypot(dx,dy);if(len<.4)return;
  const k=f.kind==='fork',n=clamp(Math.ceil(len/19),5,22),u=1-z;
  if(u<0||u>1)return;
  const a=Math.atan2(dy,dx),p=clamp(u*(k?4.9:7.5),0,1);
  const seed=(f.step||0)*17+f.x*.17+f.y*.31+(quiet?0:Math.floor(9*u)*1.21);
  const d=Math.min(len*.14,k?13:7),e=2.3+Math.max(0,z-.36)*2;
  const frame=[0,0],twigs=[];
  for(let i=1;i<=n;i++){
   const h=i===n?1:(i+.34*Math.sin(4.19*i+seed))/n;
   const x=len*h,y=i===n?0:d*(.69*Math.sin(i*1.31+seed)+.37*Math.cos(i*3.02-seed)+.59*Math.sin(i*5.3+seed*.25));
   if(h>p){const s=(p*len-frame.at(-2))/(x-frame.at(-2));frame.push(len*p,frame.at(-1)*(1-s)+y*s);break}
   frame.push(x,y);
   if(k&&i<n&&i%4===2&&len>36){
    const tail=Math.min(len*.30,46)*(.93+.23*Math.cos(seed+3*i));
    const side=(i%8===2?1:-1);
    twigs.push([x,y,x+tail*.39,y+tail*.43*side,x+tail*.26,y+tail*.59*side,x+tail*.76,y+tail*side])
   }
  }
  const c=f.color||ice;
  g.save();g.translate(f.x,f.y);g.rotate(a);g.lineJoin='bevel';
  g.globalAlpha*=f.echo?.62:1;
  if(k){
   path(g,'#1930639e',frame,e+5);
   for(const q of twigs){path(g,c,q,3);path(g,milk,q,1)}
  }
  path(g,c,frame,k?e+2.6:e+1);path(g,'#fffef5',frame,k?e*.62:1.4);
  if(z>.26)star(g,frame.at(-2),frame.at(-1),(k?9:5)+z*3,f.w===121?sun:c);
  g.restore()
 }
 function droplet(g,x,y,q,c='#85f92c',edge='#174334',light='#dfffa4'){
  g.save();g.translate(x,y);g.scale(q,q);
  path(g,edge,[-1,-9,5,-2,6,3,3,6,-3,6,-6,3,-5,-1]);
  path(g,c,[-1,-6,4,0,4,3,2,4,-3,4,-4,2,-4,-1]);
  stripe(g,light,-3,-1,2,3);g.restore()
 }
 function bubble(g,x,y,r,reveal){
  if(reveal>.87){
   const k=(reveal-.87)*65;
   for(const b of [-1,1]){
    stripe(g,'#cbff82',x+b*k-1,y-k*.7,2.3,3);
    stripe(g,'#82ff60',x+b*k*.45-1,y+k*.45,2,2)
   }
   return
  }
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(r/6,r/6);
  stripe(g,'#0b2327',-7,-4,14,8);stripe(g,'#0b2327',-4,-7,8,14);
  stripe(g,'#a1f64b',-5,-3,10,6);stripe(g,'#a1f64b',-3,-5,6,10);
  stripe(g,'#277541',-3,-3,6,6);stripe(g,'#edffbb',-3,-4,3,2);stripe(g,'#eaff96',-4,-2,2,2);
  g.restore()
 }
 function poison(g,t,level,phase){
  // A two-level injection leaves a pair of visible droplets on the target.
  path(g,'#142f33aa',[-23,8,-13,6,6,8,18,6,24,11,17,15,-16,16,-22,13]);
  path(g,'#54be3b',[-18,10,-9,8,-2,11,12,9,20,10,17,13,-12,14]);
  for(let j=0;j<5;j++){
   const u=(t*(j%2?1.08:1.38)+j*.377+phase)%1;
   const x=(j%2?-1:1)*(18+(j%3)*3.7)+Math.sin(j*3.51+u*6)*3;
   const y=10-61*u;
   bubble(g,x,y,(j%3===2?4.2:6.4)*clamp(u*6,.45,1),u)
  }
  const puff=(t*.75+phase)%1;
  if(puff<.66){
   g.save();
   const s=puff*1.5;
   g.translate(-23-4*Math.sin(s*4),-19-18*s);g.globalAlpha*=clamp(Math.sin(Math.PI*s)*1.7,0,1);
   stripe(g,'#10202b',-8,-6,16,11);stripe(g,'#10202b',-5,-8,10,16);
   stripe(g,'#c1ff70',-6,-4,12,7);stripe(g,'#bdfc77',-4,-6,8,10);
   for(const x of [-4,1])stripe(g,'#152c33',x,-3,3,4);
   for(const x of [-4,-1,2])stripe(g,'#d9ff92',x,3,2,3);
   stripe(g,'#335338',-1,1,2,2);
   g.restore()
  }
  for(let j=0;j<level;j++){
   const v=(t*1.7+phase+j*.26)%1;
   droplet(g,(j?1:-1)*7,3+v*v*10,.76+v*.18)
  }
 }
 function blaze(g,t,phase){
  // Angular tongues grow from the feet and break off into rising embers.
  const a=phase+t*8;
  for(let j=0;j<5;j++){
   const x=(j-2)*8,y=j%2?8:11,h=(j===2?13:23+6*(j%3))*(.86+.26*Math.sin(a+j*2.85));
   const side=j%2?-1:1,w=side*(5+3*Math.sin(a*.89+j));
   path(g,'#9d2626',[x-7,y,x-8,y-h*.54,x-3,y-h*.35,x+w,y-h-4,x+5,y-h*.46,x+8,y-h*.68,x+7,y-1]);
   path(g,'#ff741e',[x-6,y-1,x-6,y-h*.45,x-3,y-h*.3,x+w,y-h,x+2,y-h*.28,x+6,y-h*.49,x+5,y]);
   path(g,'#ffde41',[x-4,y-1,x+1,y-h*.61,x+2,y-h*.25,x+5,y-2]);
   stripe(g,'#fff7bc',x-2,y-4,5,3);
   const u=(t*1.78+phase+.374*j)%1;
   stripe(g,u>.52?'#ff8624':'#fff478',x+6*Math.sin(j+7*u),y-h-23*u,2+j%2,6-4*u)
  }
 }
 function crystal(g,x,y,s,h,slant){
  const k=x+slant,l=y-h;
  path(g,'#174570',[x-s,y-3,x-s-2,y-h*.52,k,l-3,x+s+2,y-h*.38,x+s-2,y+2]);
  path(g,'#359ed8',[x-s+1,y-4,x-s,y-h*.49,k,l,x+s,y-h*.39,x+s-2,y]);
  path(g,'#acfbff',[k,l,x-s,y-h*.49,x+1,y-h*.55]);
  path(g,'#74deff',[k,l,x+1,y-h*.55,x+s,y-h*.39]);
  path(g,'#b9f8ff',[x+1,y-h*.55,x+s-2,y,x-1,y-3]);
  path(g,milk,[k,l,x-s,y-h*.49,x-1,y-h*.56],1.7)
 }
 function frost(g,t,frozen=true){
  const q=.88+.12*Math.cos(t*4);
  crystal(g,-14,9,7,frozen?33*q:14,-7);
  crystal(g,15,10,6,frozen?27*q:10,8);
  crystal(g,-5,13,5,frozen?21:9,-3);
  crystal(g,7,12,5,frozen?15:13,2);
  if(frozen){
   path(g,'#80efff30',[-18,-4,-16,-26,1,-39,18,-27,16,5,5,10]);
   path(g,'#a4faff',[-21,-12,-16,-26,-4,-35,10,-32],1.6);
   path(g,'#edffff',[16,-22,12,-8,6,-12,2,-5],1.8);
   star(g,-16,-23+2*q,5*q,ice)
  }
 }
 function blood(g,t,phase){
  for(let i=0;i<3;i++){
   const u=(phase+t*(1.4+.1*i)+i*.31)%1;
   const x=15-i*7,y=-18+u*u*33;
   stripe(g,'#8b1035',x-1,y-7,3,11);
   droplet(g,x,y,.72-.15*i,'#ff3454','#741532','#ffc2b7')
  }
  for(const x of [-16,-10,-4]){
   path(g,'#771235',[x+14,-29,x+5,-9,x-4,-3,x,-16]);
   path(g,'#ff4261',[x+13,-29,x+4,-12,x-4,-3,x,-14]);
   path(g,'#fff2bf',[x+9,-23,x-1,-10],1.5)
  }
 }
 // A relay flashes once where the travelling branch arrives. A lasting
 // electric status instead keeps its paired yellow rails on the target.
 function relay(g,elapsed){
  if(elapsed<0||elapsed>=.26)return;
  const u=elapsed/.26,z=1-u;
  g.save();g.translate(0,-4);
  g.globalAlpha*=Math.min(1,z*2.5);
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   g.translate(10+u*12,-4-u*9);
   const points=[0,0,5,-9,9,-5,18+u*5,-19];
   path(g,'#102b59',points,6*z+1);path(g,ice,points,3.6*z+1);path(g,milk,points,1.4*z+.4);
   if(side===1)star(g,18+u*5,-19,3+z*4,ice);
   g.restore()
  }
  if(u<.54)star(g,0,0,(.54-u)*24,ice);
  g.restore()
 }
 function electric(g,t,phase){
  const spark=(t*1.5+phase)%1;
  if(spark<.74){
   g.save();g.globalAlpha*=Math.min(1,(.74-spark)*6);
   g.translate(15+spark*5,-31-spark*11);
   path(g,'#36243d',[-2,-10,10,-10,3,-2,9,-2,-7,12,-3,2,-10,2]);
   path(g,sun,[0,-8,7,-8,0,0,5,0,-5,8,-1,0,-7,0]);
   g.restore()
  }
  for(const side of [-1,1]){
   const v=Math.floor(t*14+phase)*.83,j=3*Math.sin(v*3+side),x=side*(17+j);
   const p=[x-side*2,9,x+side*7,-5+j,x-side*2,-6,x+side*8,-22-j,x,-19,x-side*4,-31];
   path(g,'#472260',p,6);path(g,sun,p,4);path(g,milk,p,1.5);
   if(side*j>0)star(g,x+side*7,-6+j,5,sun)
  }
 }
 function slow(g,t){
  for(let j=0;j<2;j++){
   const y=4+j*6+((t*13)%5);
   path(g,'#14244d',[-12,y,0,y+5,12,y],5);
   path(g,'#7cceff',[-12,y,0,y+5,12,y],2.5)
  }
 }
 function actor(g,o,t,state=null,venom=0){
  const q=state||null,dot=q?.poison||venom,fire=q?.burn||o.fire>0,bleed=q?.bleed;
  const shock=q?.shock||o.volt>0,arc=o.chargedAt!=null&&t>=o.chargedAt&&t-o.chargedAt<.26;
  const crystal=q?.frost||o.ice>0;
  if(!arc&&!dot&&!fire&&!bleed&&!shock&&!crystal&&!(o.slow>0))return;
  const s=clamp((o.r||12)/14,.94,2.1),phase=(o.phase||.11)%1;
  g.save();g.translate(o.x,o.y);g.scale(s,s);g.lineJoin='bevel';
  if(crystal)frost(g,t,!!(o.ice>0));else if(o.slow>0&&!dot)slow(g,t);
  if(fire)blaze(g,t,phase);
  if(dot)poison(g,t,venom||1,phase);
  if(shock)electric(g,t,phase);
  if(arc)relay(g,t-o.chargedAt);
  if(bleed)blood(g,t,phase);
  g.restore()
 }
 function heal(g,f,z){
  g.translate(f.x,f.y);const u=1-z;
  for(const i of [-1,0,1]){
   const y=10-u*(i?30:49),x=i*15,c=i?f.color:milk;
   if(f.kind==='cleanse'){
    stripe(g,c,x-2,y-6,4,13);stripe(g,c,x-6,y-2,12,4)
   }else{
    const shape=[x-7,y-7,x,y-11,x+7,y-7,x+6,y+1,x,y+6,x-6,y+1,x-7,y-7];
    path(g,'#1a6399c0',shape);path(g,c,shape,1.8);
    path(g,milk,[x-3,y-4,x,y-5,x+3,y-4],1.2)
   }
  }
 }
 function split(g,f,z){
  g.translate(f.x,f.y);
  const v=1-z,breaks=f.kind==='guardBreak';
  if(!breaks){
   g.rotate(f.a+Math.PI);const x=17+8*v;
   path(g,'#65bfff7c',[x-4,-23,x+10,-8,x+12,7,x-6,24,x-1,5]);
   path(g,ice,[x-4,-23,x+10,-8,x+12,7,x-6,24],3);
   star(g,x+10,0,11*z,ice);return
  }
  for(let j=-3;j<=3;j++){
   const x=j*(5+v*14),y=8-v*(30+41*Math.abs(Math.sin(j*51.4+1.1)))+39*v*v;
   g.save();g.translate(x,y);g.rotate(j*v*3.2);
   path(g,'#39bce3',[-6,-5,5,-9,2,6,-3,1]);path(g,milk,[-6,-5,5,-9,2,-2]);g.restore()
  }
 }
 function impact(g,f,z){
  const n=f.n,u=1-z;
  g.translate(f.x,f.y);
  if(f.what==='poison'){
   for(let j=0;j<(n>1?12:5);j++){
    const k=Math.sin(4*j+1.37),x=(n>1?76:25)*k*u,y=(43+23*Math.sin(19*j))*u*(1.6*u-1.41)+u*7;
    droplet(g,x,y,Math.min(1.1,.41+.74*z));
    if(n>1&&j%2)bubble(g,x,-65*u+9,5.4,u)
   }
  }else if(f.what==='bleed'){
   for(let x of [-12,-2,8]){
    path(g,'#ff234f',[x+24,-44,x-21*u,20*u,x-2,-11]);
    path(g,'#ffd8ce',[x+15,-34,x-21*u,20*u],1.9)
   }
  }else if(f.what==='burn'){
   for(let i=0;i<8;i++){
    const x=(i-4)*6+Math.sin(i+u*12)*4,y=-u*(42+17*Math.cos(i*7));
    path(g,i%2?'#ffc52f':'#fb4426',[x-6,y+12,x,y-18,x+4,y])
   }
  }else if(f.what==='shock'){
   const p=[-23,-70,5,-37,-12,-35,4,-16,-3,-16,1,8];
   path(g,'#512344',p,9);path(g,sun,p,5);path(g,milk,p,2)
  }else if(f.what==='frost'){
   // Crystal fans grow in staggered columns from the ground.
   for(let j=-2;j<=2;j++){
    const h=clamp(u*5-Math.abs(j)*.3,.1,1)*(36-Math.abs(j)*5);
    crystal(g,j*11,10,6,h,j*6)
   }
  }
 }
 function spawn(g,x,y,a,pre,r){
  g.save();g.translate(x,y);
  const w=(pre?1-a:a)*12+Math.max(21,r),v=pre?a:1-a;
  g.globalAlpha*=pre?.35+.58*a:1-a;
  for(let s of [-1,1]){
   const b=s*w;
   path(g,'#310e32',[b+s*6,-19,b,-19,b,12,b-s*10,12],6);
   path(g,'#ff876f',[b+s*6,-19,b,-19,b,12,b-s*10,12],2.5);
   stripe(g,milk,b-1,-19+26*v,3,5)
  }
  const q=pre?.5+.5*v:1;
  path(g,'#ffb475',[-w*q,9,0,15,w*q,9],2.7);
  for(let i=-1;i<=1;i++)stripe(g,'#ffe5a3',i*10-1,9-(1-v)*(i?14:23),3,pre?3:8);
  g.restore()
 }
 // Residues are attached to the move that caused them. A projectile
 // striking a wall uses a different pose from a persistent hazard expiring.
 function residue(g,f,z,calm){
  const u=1-z,c=f.color,r=f.r,a=g.globalAlpha;
  const d=r*(calm?.83:1-.69*z*z);
  switch(f.kind){
   case 'equalizer':{
    g.translate(f.x,f.y+8);
    for(let j=-7;j<=7;j++){
     const x=j*r*.119,h=(.25+.75*Math.abs(Math.cos(j*1.2+u*5)))*z*r*.49;
     const k=j%2?'#a58aff':c;
     stripe(g,k,x-3,-h,7,h);
     stripe(g,milk,x-3,-h-4,7,2);
     stripe(g,'#669bfc',x-3,4,7,h*.34)
    }
    break
   }
   case 'rewindHands':{
    g.translate(f.x,f.y);g.rotate(-u*1.5);
    for(let j=0;j<2;j++){
     const h=(j?.63:.93)*d;
     path(g,c,[0,-h,-8,-h+17,-4,-h+16,-2,8,3,8,3,-h+16,9,-h+17]);
     path(g,milk,[0,0,0,14-h],2);
     for(let k=1;k<4;k++)path(g,c,[8+k*11,-h+12,4+k*11,-h+22,14+k*11,-h+20],3);
     g.rotate(-2.5+u*1.5)
    }
    star(g,0,0,10,c);break
   }
   case 'whaleBreak':
    g.translate(f.x,f.y);
    for(const side of [-1,1]){
     g.save();g.scale(side,1);
     const k=d*.77,h=r*(.37+.49*Math.sin(u*3));
     path(g,'#1775bb',[3,9,k*.7,-h*.46,k,-h,k+14,5,k*.45,17]);
     path(g,'#63efff',[2,8,k-3,-h*.93,k+15,-h-4,k+25,-h*.58,k+12,-h*.68,k,-h*.46,k*.77,-4]);
     path(g,milk,[2,8,k-3,-h*.93,k+15,-h-4,k+25,-h*.58],3);
     droplet(g,k+13,10-h*1.2,.85,ice);g.restore()
    }
    break;
   case 'salts':
    for(let i=-3;i<=3;i++)bubble(g,f.x+i*d*.29,f.y-r*u*(.5+.4*Math.cos(i*1.9)),3+z*(4+2*(i%2)),u);
    break;
   case 'rimeBreak':
    for(let i=-1;i<=1;i++)crystal(g,f.x+i*d*.61,f.y-u*(i?10:29),4+3*z,11+(i?12:21)*z,i*9);
    break;
   case 'arrowsDown':
    for(let i=-3;i<=3;i++){
     const x=f.x+i*r*.29,y=f.y+18*Math.sin(i*5);
     path(g,c,[x+16*z,y-69*z,x,y,x+13,y-11],3);
     path(g,milk,[x-4,y-13,x,y,x+8,y-7],2)
    }
    break;
   case 'steam':
    for(let i=-2;i<=2;i++){
     const x=f.x+i*r*.37,y=f.y+8,h=r*(.65+.22*Math.cos(i*2))*z;
     path(g,i%2?c:'#ffbb48',[x-9,y,x-6,y-h*.73,x+3,y-h,x+3,y-h*.33,x+9,y-h*.54,x+7,y]);
     stripe(g,milk,x-2,y-h*.29,3,h*.29)
    }
    break;
   case 'phaseLock':
   case 'mirrorSave':
   case 'parryWake':{
    const boss=f.kind==='phaseLock',prism=f.kind==='mirrorSave';
    g.translate(f.x,f.y-(boss?18:0));
    if(!boss&&!prism)g.rotate(f.a);
    for(const sign of [-1,1]){
     g.save();g.scale(sign,1);
     if(boss){
      const x=73+88*z*z;
      for(let j=0;j<3;j++){
       const m=x+12*j,h=61-j*14;
       path(g,j===0?milk:c,[m-19,-h,m,-h+22,m,h-22,m-19,h],j?5:3)
      }
     }else if(prism){
      for(let j=-1;j<=1;j++){
       const x=(.72-.23*Math.abs(j))*d,y=d*j*.67;
       path(g,c,[x,y-20,x+12,y,x,y+20,x-8,y]);
       path(g,milk,[x,y-12,x+7,y,x,y+8])
      }
     }else for(let i=-1;i<=1;i++){
      const x=i*d*.56,y=d*(i===0?.91:.59);
      path(g,c,[x-18,y-24,x,y,x+18,y-24,x,y-14]);
      path(g,milk,[x-8,y-11,x,y,x+8,y-11],2)
     }
     g.restore()
    }
    break
   }
   case 'devour':
    for(let j=0;j<6;j++){
     const b=TAU*j/6+u*1.27,l=r*(z*.82+.12);
     g.save();g.translate(f.x+Math.cos(b)*l,f.y+Math.sin(b)*l);g.rotate(b);
     path(g,c,[-9,1,2,-9,22,-3,16,0,29,6,1,8]);star(g,-1,0,6,milk);g.restore()
    }
    break;
   case 'rodFlash':
    for(const sign of [-1,1]){
     const y=f.y+5;
     bolt(g,{x:f.x,y,x2:f.x+sign*r,y2:y-19,color:c,kind:'fork'},u,z,calm)
    }
    break;
   case 'rubble':
    // A low fan of tumbling bricks. Hostile impacts split the ground instead.
    for(let i=-3;i<=3;i++){
     const h=(.31+.39*Math.abs(Math.sin(2.1*i+.6)))*r;
     const x=i*d*.281,y=(i%2?6:-3)-h*(calm?.79:Math.sin(3.3*u));
     g.save();g.translate(f.x+x,f.y+y);g.rotate((i+1)*(calm?.35:u*1.53));
     stripe(g,'#452f38',-8,-5,17,14);stripe(g,'#a47358',-6,-4,13,11);
     stripe(g,c,-6,-4,13,5);stripe(g,milk,-6,-4,6,2);stripe(g,c,6,-13,4,4);
     g.restore()
    }
    break;
   case 'meteorDust':{
    g.translate(f.x,f.y);
    for(let j=0;j<7;j++){
     const b=j*2.4+f.x,x=Math.cos(b),y=Math.sin(b);
     const h=d*(.52+.42*Math.cos(j*12.3)),k='#ff6a43';
     path(g,'#341c33',[x*h*.26,y*h*.26,x*h*.6-y*7,y*h*.6+x*7,x*h,y*h],4+z*4);
     path(g,k,[x*h*.26,y*h*.26,x*h*.6-y*7,y*h*.6+x*7,x*h,y*h],2+z*2);
     const dx=x*d*.97,dy=y*d*.89-(calm?0:Math.sin(u*3.14)*22);
     path(g,'#4d364b',[dx-7,dy-3,dx-2,dy-9,dx+6,dy-2,dx+3,dy+6,dx-5,dy+5]);
     path(g,k,[dx-6,dy-3,dx-2,dy-8,dx+6,dy-2,dx-2,dy])
    }
    break
   }
   case 'polarLight':
    for(let j=-6;j<=6;j++){
     const x=f.x+j*r*.15,y=f.y+Math.sin(j*.86+u*2)*16;
     g.globalAlpha=a*(.55+.32*Math.cos(j*.9));
     path(g,j>1?'#96a4ff':j<-1?'#75ffd8':c,[x-4,y,x+6,y-r*z,x+9,y-r*z*.44,x+4,y]);stripe(g,milk,x-4,y-1,8,2)
    }
    break;
   case 'unseal':
    g.translate(f.x,f.y);
    for(const sign of [-1,1]){
     const x=sign*(7+u*22);
     path(g,c,[x,-28,x+16*sign,-16,x+6*sign,4,x+8*sign,21,x-15*sign,28,x-9*sign,6,x-17*sign,-11]);
     path(g,milk,[x,-12,x+6*sign,-3,x-4*sign,13],3)
    }
    break;
   case 'dreamBurst':
    for(let j=-3;j<=3;j++)star(g,f.x+j*d*.26,f.y-Math.cos(j*5+u*2)*d*.54,3+z*(j%2?5:11),j%2?milk:c);
    break;
   default:return false
  }
  return true
 }
 function fx(g,f,z,t,calm){
  if(f.kind==='fork'||f.kind==='arc')bolt(g,f,t,z,calm);
  else if(f.kind==='element')impact(g,f,z);
  else if(f.kind==='guardUp'||f.kind==='cleanse')heal(g,f,z);
  else if(f.kind==='guardHit'||f.kind==='guardBreak')split(g,f,z);
  else if(f.kind==='arrive')spawn(g,f.x,f.y,1-z,false,f.r);
  else if(f.kind==='dashCut'||f.kind==='bloodTrace'){
   g.translate(f.x,f.y);g.rotate(f.a);
   if(f.kind==='dashCut'){
    for(let i of [-1,1])path(g,i===1?'#87efff':'#defaff',[-10,8*i,0,16*i,16+39*(1-z),9*i,7,13*i])
   }else{
    path(g,'#901938',[-19,2,-3,-4,2,1,-11,5]);path(g,'#ff4651',[-17,2,-3,-2,2,1]);stripe(g,'#ff484e',-26,-2,4,2)
   }
  }else if(f.kind==='rescue'){
   const a=1-z;
   path(g,f.color,[f.x,f.y,f.x2,f.y2],2);
   const x=f.x+a*(f.x2-f.x),y=f.y+a*(f.y2-f.y);
   stripe(g,milk,x-6,y-2,12,4);stripe(g,milk,x-2,y-6,4,12)
  }else return residue(g,f,z,calm);
  return true
 }
 // Each fuse carries its material into the breakup. There are no opaque
 // splash discs between the player and the last frame of an incoming volley.
 function blast(g,f,z,calm,cheap){
  const u=1-z,big=f.r>42,s=f.material,alpha=g.globalAlpha;
  const r=f.r*(calm?.82:1-.8*z*z),n=cheap?4:big?9:6;
  g.translate(f.x,f.y);
  if(s==='kernel'||s==='pinecone'||s==='blossom'){
   for(let j=0;j<n;j++){
    const a=2.4*j+f.y,d=r*(.59+.35*Math.sin(9*j));
    g.save();g.translate(d*Math.cos(a),d*.78*Math.sin(a)-(calm?0:Math.sin(3*u)*15));
    if(s==='kernel'){
     stripe(g,'#ed8821',-5,-1,11,7);stripe(g,'#ffdf70',-7,-4,14,6);
     stripe(g,milk,-4,-7,7,8);stripe(g,milk,2,-3,4,6)
    }else{
     g.rotate(a+(calm?0:u*2));
     if(s==='blossom'){
      path(g,j%2?'#ff8cbc':'#ffb2ec',[-7,0,-2,-6,8,-7,6,-2,11,2,1,6]);
      path(g,milk,[-7,0,4,-3,0,1])
     }else{
      path(g,'#914828',[-8,0,1,-6,11,-3,8,5,-4,6]);
      path(g,'#fac45d',[-8,0,1,-6,11,-3,-1,-1]);
      path(g,'#92ee67',[3,4,20,1,5,7,16,10])
     }
    }
    g.restore()
   }
   star(g,0,0,(s==='kernel'?11:19)*z,s==='blossom'?'#ff8acb':'#ffbf56');
   return
  }
  if(!cheap&&big&&!calm)for(let j=-2;j<3;j++){
   const x=j*r*.22,y=-u*(19+Math.abs(Math.cos(j*6.5+f.x))*r*.49);
   const w=r*(.12+.075*Math.cos(j*5+f.y));
   g.globalAlpha=alpha*(.24+.17*z);
   stripe(g,'#602c36',x-w,y-w*.65,2.2*w,1.3*w);stripe(g,'#833738',x-w*.7,y-w,1.4*w,1.7*w)
  }
  g.globalAlpha=alpha*.87;
  for(let j=0;j<n;j++){
   const b=TAU*j/n+f.x+.54*Math.sin(j*5),q=r*(.64+.28*Math.sin(j*4.1+f.y));
   const x=Math.cos(b),y=Math.sin(b);
   const h=q*(.23+u*.45),e=q*(.73+z*.26);
   if(!cheap){
    const w=2+z*r*.1,k=(h+e)*.5;
    path(g,j%2?'#ff772e':'#ffae3a',[x*h,y*h,x*k-y*w,y*k+x*w,x*e,y*e,x*k+y*w*.4,y*k-x*w*.4]);
    path(g,milk,[x*h,y*h,x*e,y*e],1+2*z)
   }
   stripe(g,j%2?'#ff9645':sun,x*q*1.13,y*q*1.13,3+3*z,3+3*z)
  }
  if(z>.44)star(g,0,0,Math.min(22,r*.48)*(z-.44)*1.71,sun)
 }
 return {actor,fx,spawn,bolt,star,blast}
})();
