'use strict';
// Painted once into the room bitmap. Everything here is flush with the floor.
function inlay(g,game,shade,scar,leaf,moss,r){
 const {room,floor}=game;
 if(room.kind==='camp')return;
 const m=motif(room),boss=room.kind==='boss',tau=2*Math.PI;
 const [wash,trim,bright,deep]=[
  ['#145246','#6aa96e','#9dd192','#11333b'],
  ['#613526','#bb7453','#e69956','#271a29'],
  ['#363885','#9986d5','#c9b6fd','#1c1941']
 ][floor];
 const signs=[-1,1],round=Math.round;
 const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))};
 function path(c,w,...a){
  g.beginPath();g.moveTo(a[0],a[1]);
  for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function oval(c,x,y,rx,ry=rx,w=0,angle=0,start=0,end=tau){
  g.beginPath();g.ellipse(x,y,rx,ry,angle,start,end);
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function halo(c,x,y,r,size){
  let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');
  g.save();g.translate(x,y);g.scale(1,size/r);g.translate(-x,-y);g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
 }
 function local(x,y,a,fn){
  g.save();g.translate(x,y);if(a)g.rotate(a);fn();g.restore()
 }
 function radial(n,fn){for(let i=0;i<n;i++)local(0,0,tau*i/n,()=>fn(i))}
 function jewel(c,x,y,a,b,w=0){path(c,w,x-a,y,x,y-b,x+a,y,x,y+b,x-a,y)}
 function cross(c,x,y,h){rect(c,x-h,y,2*h+1,1);rect(c,x,y-h,1,2*h+1)}
 function rivet(x,y){
  rect(deep+'9a',x-2,y-2,4,4);rect(trim+'7b',x-1,y-2,2,2);rect(scar,x-1,y,2,1)
 }
 function flagstones(width,height,tone){
  for(let j=-Math.ceil(152/height);j<152/height;j++){
   const y=j*height;
   for(let i=-Math.ceil(296/width)-1;i<296/width;i++){
    const x=i*width+(j%2?width/2:0);
    rect(tone+(r(2)?'40':'23'),x,y,width,height);
    rect(deep+'72',x,y,width,1);rect(scar+'70',x+2,y+1,width-5,1);
    rect(deep+'55',x,y,1,height);
    if(!r(4)){rect(trim+'30',x+4,y+3,3+r(8),1);rect(trim+'30',x+3,y+4,1,3)}
   }
  }
 }
 g.save();g.translate(240,144);g.beginPath();g.rect(-296,-152,592,304);g.clip();
 g.lineJoin='bevel';
 // Alternate the colour of the stones as well as the carving. Keep the
 // brightest flecks around the perimeter, away from projectile telegraphs.
 const stain=[
  ['#18545445','#3b67502e','#19463956','#134d6261'],
  ['#71392a48','#452f2853','#33304745','#671c2841'],
  ['#34448642','#512e7442','#29265656','#19184d6b']
 ];
 rect(stain[floor][m],-296,-152,592,304);
 const strength=g.globalAlpha,range=room.kind==='range';
 if(floor===0){
  const water='#4697a7',jade='#4dba9f',bark='#827250',grove=terrain(room)===0&&!range;
  function frond(x,y,a,len,c=trim){
   local(round(x),round(y),a,()=>{
    path(c+'88',0,0,0,len*.4,-len*.28,len,-len*.17,len*.56,len*.19);
    path(deep+'89',1,0,0,len*.88,-len*.14);
    path(bright+'44',1,len*.44,-len*.27,len,-len*.18)
   })
  }
  function carpet(x,y,n,w,h){
   halo(wash+'ad',x,y,w,h);
   for(let i=0;i<n;i++){
    const a=r(628)*.01,s=Math.sqrt(r(100)/100),xx=x+Math.cos(a)*w*s,yy=y+Math.sin(a)*h*s;
    rect(r(4)?moss+'85':trim+'72',xx,yy,2+r(6),1+r(3));
    if(!r(6))rect(leaf+'8a',xx,yy,1+r(3),1)
   }
  }
  function turf(x,y,l){
   for(let j=0;j<l;j++){
    const xx=x+r(30)-15,yy=y+r(18)-9;
    frond(xx,yy,r(628)/100,4+r(7),r(2)?trim:jade)
   }
  }
  // Use short, uneven wave crests. A full expanding ring belongs to combat.
  function ripple(x,y,w,side){
   const a=side===1?.28:3.48;
   oval(water+'62',x,y,w,w*.29,1,0,a,a+1.28);
   oval(jade+'3c',x+side*2,y+side*2,w*.64,w*.21,1,0,a+.78,a+1.82);
   rect('#92ccdb40',x+side*w*.4,y+side*w*.24,3,1)
  }
  function pool(x,y,w,h){
   // Staggered waterline, broken up at the tiles' joints.
   halo('#1265828a',x,y,w,h);
   for(let j=-h+3;j<h;j+=4){
    const k=Math.sqrt(1-(j/h)**2),u=(w-r(9))*k;
    rect('#13506d67',x-u,y+j,u*2,4);
    if(!r(2))rect(water+'61',x-u,y+j,5+r(13),1);
    if(!r(3))rect(jade+'58',x+(r(15)-7)*u/10,y+j,4+r(12),1)
   }
   for(let j=0;j<3;j++){
    const xx=x+(r(10)-5)*w/10,yy=y+(r(10)-5)*h/10;
    if(range){
     oval(water+'77',xx,yy,12,4,1);oval(jade+'7e',xx,yy-1,6,2,1);
     rect('#99dae666',xx-2,yy-3,3,1)
    }else if(j!==1)ripple(xx,yy,12,j===0?1:-1)
   }
  }
  if(m===0){ // 苔井 · overgrown octagonal cistern and four runnels
   for(let x of signs)for(let y of signs){
    const xx=x*183,yy=y*79;
    path(deep+'82',12,xx,yy,xx,y*46,x*80,y*46,x*44,y*12);
    path(water+'50',7,xx,yy,xx,y*46,x*80,y*46,x*44,y*12);
    path(jade+'4c',1,xx,yy,xx,y*46,x*80,y*46,x*44,y*12);
    carpet(xx,yy,140,77,47);turf(xx+10,yy-23,12);
    oval(deep+'7e',xx,yy,31,31);oval(scar+'c4',xx,yy,30,30,3);
    oval(trim+'55',xx,yy,25,25,2);pool(xx,yy,22,21);
    for(let j=0;j<10;j++)local(xx,yy,tau*j/10,()=>rect(shade,-1,24,2,7))
   }
   if(grove)g.globalAlpha=strength*.49;
   halo(wash+'89',0,0,113,100);
   for(const n of [70,61,46])radial(8,()=>{
    path(deep+'88',4,n,-n*.42,n,n*.42);path(trim+'64',1,n-2,-n*.42,n-2,n*.42)
   });
   oval('#184e5c69',0,0,45,45);
   radial(8,i=>{jewel(trim+'85',64,0,5,4,1.5);frond(9,0,-.16,31,i%2?trim:jade)});
   for(let i=0;i<26;i++){
    const a=i*tau/26,b=62+r(20);
    rect(moss+'be',b*Math.cos(a),b*Math.sin(a),3+r(6),2+r(4))
   }
  }else if(m===1){ // 风庭 · swept leaves and cloud scrolls
   flagstones(64,24,'#3d735e');
   for(let s of signs)local(0,0,s===1?0:Math.PI,()=>{
    for(let k=0;k<3;k++){
     const y=-84+k*8;
     g.beginPath();g.moveTo(-302,y+44);g.bezierCurveTo(-178,y+38,-169,y-34,-88,y-17);
     g.bezierCurveTo(-44,y-8,-63,y+33,-87,y+26);
     g.strokeStyle=k===0?deep+'7e':trim+'50';g.lineWidth=k===1?2:4;g.stroke()
    }
    oval(trim+'64',-84,-73,13,10,2,.1,1.85,6.3);
    for(let i=0;i<27;i++){
     const x=r(238)-270,y=-63-29*Math.sin((x+233)/55)+r(45)-22;
     frond(x,y,Math.sin(x/67)+r(9)/10,6+r(14),r(3)?trim:jade)
    }
   });
   if(grove)g.globalAlpha=strength*.46;
   halo(wash+'9b',0,0,105,90);
   radial(6,()=>{
    path(jade+'3c',0,6,0,29,-18,62,-14,80,1,45,-5,30,0);
    path(bright+'60',1,6,0,29,-18,62,-14,80,1);
    oval(trim+'71',44,4,30,17,1.4,0,3.4,5.8)
   })
  }else if(m===2){ // 藤廊 · braided vine mosaics on the long sides
   if(grove)g.globalAlpha=strength*.68;
   for(let s of signs){
    const y=s*92;
    rect(deep+'65',-296,y-28,592,56);rect(wash+'81',-296,y-25,592,50);
    for(let dy of [-27,-22,22,27])rect(trim+'48',-296,y+dy,592,1);
    for(let j=0;j<2;j++){
     const f=x=>y+Math.sin(x/23)*(j?-15:15);
     const pts=[];for(let x=-300;x<=300;x+=4)pts.push(x,f(x));
     path(deep+'c4',5,...pts);path((j?bark:moss)+'e8',3,...pts);path(trim+'6a',1,...pts);
     for(let x=-288+12*j;x<300;x+=22){
      const a=f(x);frond(x,a,(a>y?1:-1)*1.1,8+r(10));
      if(!r(3)){frond(x,a,2.9,12,jade);cross('#c9be8399',x,a,1)}
     }
    }
    for(let x=-252;x<286;x+=72)jewel(scar+'d0',x,y,11,14,2)
   }
   if(grove)g.globalAlpha=strength*.46;
   for(let x=-240;x<=240;x+=48){
    jewel(deep+'73',x,0,23,29,2);jewel(trim+'4a',x,0,19,24,1);
    frond(x-9,10,-.74,25,x%96?trim:jade)
   }
  }else{ // 雨潭 · lily pads in the margins, dry paving down the middle
   const pads=[[-35,1],[-22,-6],[-12,4],[9,13],[27,11],[45,-7]];
   for(let x of signs)for(let y of signs){
    const a=x*(161+r(52)),b=y*(67+r(36));
    pool(a,b,69+r(39),28+r(19));
    const lean=r(2)?1:-1;
    for(const [j,[u,v]] of pads.entries()){
     const xx=a+x*(u+r(9)-4),yy=b+y*(v*lean+r(7)-3),k=4+r(7);
     const notch=j%2?-k:k;
     oval('#0b334982',xx,yy+2,k+1,k*.55);
     oval(moss+'cc',xx,yy,k,k*.62);
     oval('#397e66a6',xx,yy-1,k-.6,k*.49);
     path('#164a62de',0,xx,yy-1,xx+notch,yy-k*.31,xx+notch,yy+k*.17);
     rect('#84ad7779',xx-k*.5,yy-k*.38,k*.66,1);
     path('#175b5887',1,xx,yy,xx-notch*.61,yy+k*.25);
     if(j===1||j===4){
      path('#ca88a595',0,xx-4,yy-4,xx-2,yy-2,xx,yy-6,xx+1,yy-2,xx+4,yy-4,xx+2,yy,xx-2,yy);
      rect('#f3c4b8a6',xx-1,yy-3,2,2)
     }
    }
    ripple(a-x*56,b-y*8,15,x);ripple(a+x*42,b+y*19,11,y)
   }
  }
  g.globalAlpha=strength;
  if(boss){
   // The tree king's roots frame the combat circle without covering its centre.
   for(let x of signs)for(let y of signs){
    g.save();g.scale(x,y);
    function root(size,...a){
     g.beginPath();g.moveTo(a[0],a[1]);
     for(let j=2;j<a.length;j+=6)g.bezierCurveTo(...a.slice(j,j+6));
     g.lineWidth=size+4;g.strokeStyle=deep+'99';g.stroke();
     g.lineWidth=size;g.strokeStyle=bark+'b4';g.stroke();
     g.lineWidth=1;g.strokeStyle=trim+'8a';g.stroke()
    }
    root(12,67,52,129,80,118,23,178,52,224,79,249,35,305,64);
    root(8,79,57,148,65,113,104,206,91,243,86,262,103,271,148);
    root(6,83,55,146,73,79,125,175,128);
    root(4,146,46,176,45,194,43,221,18);
    root(4,158,92,178,96,181,115,194,117);
    root(4,214,92,241,91,235,73,259,69);
    for(const [u,v] of [[128,90],[149,46],[180,96],[204,35],[244,80],[250,105]]){
     frond(u,v,-1.24,17+r(14));frond(u,v,.48,14+r(18),jade)
    }
    g.restore()
   }
   for(let x of signs)for(let y of signs){
    frond(x*74,y*55,x>0?y*.56:Math.PI-y*.56,23,jade);
    frond(x*79,y*61,x>0?-y*.19:Math.PI+y*.19,17)
   }
  }
  for(let i=0;i<20;i++){
   const x=signs[r(2)]*(65+r(227)),y=signs[r(2)]*(100+r(55));
   carpet(x,y,45,38,18);if(i%2)turf(x,y,6)
  }
 }else if(floor===1){
  // Worn iron is subdued compared with live lava and the press warning.
  g.globalAlpha=strength*[.56,.65,.68,.51][m];
  const iron='#604958',heat='#d1562b',copper='#ac6747';
  function gear(x,y,size,n){
   local(x,y,0,()=>{
    oval(deep+'90',0,0,size,size,6);oval(iron+'aa',0,0,size-4,size-4,3);
    oval(trim+'57',0,0,size-1,size-1,1);oval(deep+'72',0,0,size*.5,size*.5,3);
    radial(n,i=>{
     rect(deep+'a2',size-3,-4,8,8);rect(iron+'aa',size,-3,5,6);
     if(!(i%3)){rect(deep+'a0',size*.37,-2,size*.64,4);rivet(size-5,0)}
    });
    oval(copper+'95',0,0,size*.26,size*.26,2)
   })
  }
  function stripes(x,y,n,dx){
   for(let j=0;j<n;j++){
    const u=x+j*11;
    path(trim+'67',0,u,y,u+6,y,u+6+dx,y+8,u+dx,y+8)
   }
  }
  function sluice(x,y,w){
   rect(deep+'be',x-3,y-3,w+6,22);rect(iron,x-2,y-2,w+4,19);
   rect(deep,x,y,w,14);rect('#8a392b',x+1,y+2,w-2,10);
   rect(heat+'bd',x+1,y+5,w-2,4);rect(bright+'78',x+3,y+6,w-6,1);
   for(let j=0;j<w;j+=9){
    rect(deep+'cf',x+j,y,4,14);rect(iron+'dc',x+j,y,2,14);
    rect(trim+'af',x+j,y+1,2,1);rect(scar,x+j,y+11,2,2)
   }
   for(let j=0;j<2;j++)halo(heat+'40',x+w*(.25+.5*j),y+7,w*.35,34)
  }
  function rail(x,y,len,a){
   local(x,y,a,()=>{
    rect(deep+'4e',0,-24,len,48);
    for(let b=5;b<len;b+=15){
     rect(deep+'9b',b,-20,8,41);rect('#79504b98',b+1,-19,6,39);
     rect(trim+'4f',b+1,-18,1,34);
     for(let sign of signs)rivet(b+4,sign*16)
    }
    for(let sign of signs){
     const q=sign*12;
     rect(deep+'ce',0,q-3,len,6);rect('#776071bb',0,q-2,len,4);
     rect('#a8959a77',0,q-2,len,1);
     for(let j=32;j<len;j+=64){rect(deep,j,q-2,2,4);rivet(j-4,q)}
    }
   })
  }
  if(m===0){ // 熔槽 · cast channels through a checker of hot flagstones
   for(let i=-9;i<10;i++)for(let j=-4;j<5;j++){
    const x=i*32-16,y=j*32-16;
    rect((i+j)%2?wash+'45':deep+'34',x,y,32,32);
    if((i+j)%2===0)rivet(x+2,y+2)
   }
   for(let sx of signs)for(let sy of signs){
    const x=sx*157,y=sy*85;
    rect(deep+'66',x-85,y-21,171,44);sluice(x-76,y-8,153);
    stripes(x-25,y-33*sy-4,5,6*sx);
    const pts=[x+sx*79,y,x+sx*100,y-sy*20,x+sx*100,sy*28];
    path(deep+'cf',8,...pts);path(copper+'aa',4,...pts);path(heat+'a1',1,...pts);
    path(deep+'7a',5,x-sx*78,y,sx*48,sy*85,sx*25,sy*60,sx*25,sy*18)
   }
   gear(0,0,37,12)
  }else if(m===1){ // 铁轨 · mirrored branch lines and recessed switch plates
   flagstones(80,40,'#45333c');
   const side=room.seed%2?1:-1;
   g.save();g.scale(1,side);
   rail(-310,-74,620,0);rail(-310,82,620,0);
   rail(-149,82,122,-.58);rail(-47,15,107,-.58);rail(43,-44,62,-.51);
   for(let [x,y] of [[-148,82],[96,-74]]){
    oval(deep+'cc',x,y,21);gear(x,y,16,9);oval(bright+'5c',x,y,5)
   }
   g.restore();
   for(let x of signs){
    stripes(x*185-31,6,6,6*x);
    for(let i=0;i<26;i++){
     const u=x*(172+r(120)),v=signs[r(2)]*(107+r(27));
     rect(deep+'ab',u,v,3+r(9),4);rect(iron+'b2',u+1,v-1,3+r(3),2)
    }
   }
  }else if(m===2){ // 锻造台 · large metal sheets with a stamped anvil
   for(let x=-288;x<=288;x+=64)for(let y=-128;y<=128;y+=64){
    rect(deep+'68',x-32,y-32,64,64);rect(iron+'6d',x-31,y-31,62,62);
    rect(trim+'42',x-29,y-30,58,1);rect('#90809048',x-30,y-29,1,58);
    for(let a of signs)for(let b of signs)rivet(x+27*a,y+27*b)
   }
   for(let x of signs){
    gear(x*193,0,46,18);
    for(let y of signs)stripes(x*193-25,69*y-5,5,x*6)
   }
   for(let sz of [93,77]){
    jewel(deep+'82',0,0,sz,sz*.8,5);jewel(trim+'72',0,0,sz-3,sz*.8-3,1.5)
   }
   path(deep+'a6',0,-52,-16,-27,-16,-27,-23,43,-23,43,-9,26,-6,19,6,30,18,30,25,-25,25,-25,18,-11,8,-13,0,-28,-2,-44,-8);
   path(copper+'a5',3,-51,-15,-27,-15,-27,-21,42,-21,42,-9,24,-7,16,7,27,19);
   rect(trim+'74',-23,19,51,4);rect(iron+'95',-17,14,38,3);
   for(let j=0;j<5;j++)local(-16,-28,j*.63,()=>rect(trim+'99',-16,-1,7,2))
  }else{ // 炉心 · a recessed drive and insulated conduits
   halo('#a5342164',0,0,256,157);
   const hub=boss?93:66;
   for(let sx of signs)for(let sy of signs){
    const x=sx*210,y=sy*70;
    for(let k=0;k<3;k++){
     const points=[sx*(hub-7),sy*(26+k*9),sx*(123+k*10),sy*(26+k*9),sx*(159+k*10),y+sy*(9*k-9),x,y+sy*(9*k-9)];
     path(deep+'a9',7,...points);path(k===1?heat+'8e':iron,4,...points);
     path(k===1?bright+'53':trim+'60',1,...points)
    }
    gear(x,y,boss?42:28,15);
    oval(heat+'7e',x,y,11,11,3);halo(heat+'55',x,y,40,38)
   }
   g.globalAlpha=strength*.51;
   gear(0,0,hub,boss?36:24);
   radial(12,()=>{
    const n=hub+9;
    path(heat+'50',0,n,-7,n+22,-11,n+22,11,n,7);
    rect(trim+'76',n,-8,3,16);rect(deep+'bb',n+15,-6,7,12);rect(copper+'99',n+16,-6,3,12)
   });
   g.globalAlpha=strength*.48;
   if(boss){
    for(let x of signs)sluice(x*176-54,-7,108);
    radial(8,()=>{path(copper+'80',3,81,-10,98,0,81,10)})
   }else{
    for(const x of signs)for(const y of signs){
     rivet(18*x,18*y);path(copper+'84',2,12*x,23*y,22*x,23*y,22*x,13*y)
    }
   }
  }
  for(let j=0;j<126;j++){
   const x=r(586)-293,y=signs[r(2)]*(93+r(55));
   rect(r(3)?deep+'76':copper+'89',x,y,1+r(4),1+r(2))
  }
 }else{
  // Etch the astronomical diagrams into the floor. Thin broken graticules
  // distinguish these permanent markings from complete targeting circles.
  g.globalAlpha=strength*[.53,.55,.56,.52][m];
  const sky='#84b1f5',lilac='#c58bff',pale='#e1ccac';
  function glint(x,y,n,c=bright){
   cross(c+'a0',x,y,n);rect(c+'74',x-1,y-1,3,3);rect('#fff0dc98',x,y,1,1)
  }
  function moon(x,y,size,dir){
   local(x,y,0,()=>{
    g.scale(dir,1);
    halo('#758deb47',0,0,size*1.8,size*1.6);
    g.beginPath();g.arc(0,0,size,Math.PI*.32,Math.PI*1.68);
    g.bezierCurveTo(-size*.59,-size*.58,-size*.59,size*.58,size*.535,size*.845);
    g.fillStyle=sky+'6a';g.fill();g.lineWidth=1.5;g.strokeStyle=bright+'72';g.stroke();
    glint(size*.31,-size*.2,3,pale)
   })
  }
  function star(x,y,n,angle=0){
   local(x,y,angle,()=>{
    radial(4,()=>{
     path(trim+'67',0,0,0,n*.22,-n*.22,n,0);
     path(sky+'52',0,0,0,n*.22,n*.22,n,0);
     path(bright+'79',1,n*.22,-n*.22,n,0,n*.22,n*.22)
    })
   })
  }
  function orbit(x,y,w,h,rotation,c,phase){
   local(x,y,rotation,()=>{
    oval(deep+'95',0,0,w,h,4);oval(c+'75',0,0,w,h,1);
    for(let j=0;j<5;j++){
     const t=phase+j*tau/5,u=Math.cos(t)*w,v=Math.sin(t)*h;
     oval(deep+'db',u,v,5,5);oval(c+'86',u,v,3,3);cross(c+'72',u,v,j%2?2:5)
    }
   })
  }
  if(m===0){ // 月池 · twin moon basins
   for(let s of signs){
    const x=160*s;
    halo('#318ab163',x,0,137,105);
    for(let k of [63,82])for(let a=0;a<4;a++){
     const s=a*tau/4+(k===63?.13:.37);
     oval(deep+'77',x,0,k*1.24,k,3,0,s,s+1.05);
     oval(sky+'61',x,0,k*1.24,k,1,0,s,s+1.05)
    }
    oval('#203a7f58',x,0,74,57);moon(x,0,40,s);
    for(let i=0;i<40;i++){
     const xx=r(126)-63,yy=r(103)-51;
     if(xx*xx*.63+yy*yy<2900)rect(sky+'56',x+xx,yy,r(13)+3,1)
    }
    for(let j of signs)for(let k=0;k<3;k++){
     path(sky+'4a',1,0,j*(42+k*8),s*40,j*(42+k*8),s*90,j*(97+k*8),s*217,j*(97+k*8))
    }
   }
   star(0,0,38);jewel(lilac+'8e',0,0,32,53,1.5)
  }else if(m===1){ // 镜厅 · faceted panels and staggered bevels
   for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++){
    const x=i*81+(j%2)*40,y=j*64;
    jewel(deep+'6b',x,y,39,59,2);jewel(trim+'46',x,y,35,52,1);
    path((i%2?trim:sky)+'18',0,x-35,y,x,y-52,x+35,y,x,y+52);
    path(sky+'1c',0,x-26,y-13,x-15,y-30,x+18,y+25,x+8,y+40);
    path(trim+'1a',0,x-31,y-3,x-27,y-10,x+6,y+42,x+2,y+48);
    path(bright+'45',1,x-35,y,x,y-52,x+19,y-23);
    if((i+j)%2===0)glint(x-16,y-27,2);
    if(!(i%3)&&!j)star(x,y,16)
   }
   for(let x=-2;x<3;x++){
    const u=x*81;
    jewel(deep+'60',u,0,26,38);jewel(lilac+'6a',u,0,26,38,2);
    star(u,0,18,Math.PI*.25);glint(u,0,3,pale)
   }
  }else if(m===2){ // 星盘 · compass arms, lunar calendar and a zodiac scale
   halo('#58469392',0,0,170,128);
   for(let n of [59,77,106])for(let j=0;j<8;j++){
    const a=j*tau/8+.08;
    oval(deep+'70',0,0,n,n,3,0,a,a+.61);oval((n<80?trim:pale)+'78',0,0,n,n,1,0,a,a+.61)
   }
   radial(64,i=>{
    rect((i%4?trim:pale)+'8d',i%4?100:91,-1,i%4?5:14,1.5);
    if(i%8===0){jewel(bright+'91',81,0,10,5,1.5);jewel(deep+'cf',81,0,6,3)}
   });
   star(0,0,74);star(0,0,51,Math.PI/4);oval(deep+'b0',0,0,14);
   oval(pale+'ac',0,0,11,11,1);star(0,0,10);
   for(let s of signs){
    for(let h of [-6,6])rect(sky+'58',s*196-83,h,166,1);
    for(let j=0;j<4;j++){
     const x=s*(137+j*41);
     oval(deep+'af',x,0,15);oval(trim+'85',x,0,13,13,1);
     if(j>0&&j<3)moon(x,0,9,s*(j===1?1:-1));
     else if(j===0)oval(sky+'80',x,0,9);
     else star(x,0,9)
    }
   }
  }else{ // 星轨 · armillary, with an eclipsed centre on the temple dais
   halo('#60358793',-83,-20,210,114);halo('#2e5eb090',96,28,190,123);
   for(let s of signs){
    orbit(0,0,248,boss?66:48,s*.36,s===1?sky:lilac,s*1.21);
    if(boss)orbit(0,0,272,98,s*.16,s===1?trim:pale,s*2.05)
   }
   if(boss){
    oval(deep+'9e',0,0,90);
    for(let j=0;j<8;j++){
     const a=j*tau/8+.13;
     oval(trim+'7b',0,0,89,89,3,0,a,a+.52);oval(pale+'88',0,0,93,93,1,0,a,a+.52)
    }
    radial(24,i=>{jewel((i%3?trim:pale)+'8a',98,0,i%3?7:24,i%3?3:7,1.5)});
    for(let s of signs){moon(179*s,0,38,-s);star(248*s,0,21)}
    oval('#100e2d73',0,0,45);oval(lilac+'88',0,0,44,44,2);star(0,0,29)
   }else{
    orbit(0,0,162,84,-.17,pale,.6);
    oval('#242962bc',0,0,47);oval(lilac+'92',0,0,47,47,2);
    orbit(0,0,81,16,-.41,sky,1);moon(0,0,36,1)
   }
  }
  for(let i=0;i<118;i++){
   const x=r(581)-290,y=r(290)-145;
   if(i%11)rect(r(2)?sky+'88':trim+'89',x,y,1,1);else glint(x,y,1+r(3))
  }
 }
 g.globalAlpha=strength;
 if(room.kind==='elite'||room.kind==='trial'){
  for(let sx of signs)for(let sy of signs){
   g.save();g.scale(sx,sy);
   for(let j=0;j<3;j++)path((j===1?trim:shade)+'9b',2,177,132-j*4,253-j*4,132-j*4,272-j*4,113-j*4,272-j*4,70);
   jewel(bright+'85',254,113,5,5,1.5);g.restore()
  }
 }
 g.restore()
}
