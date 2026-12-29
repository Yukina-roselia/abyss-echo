'use strict';
function workshopArt({rect,line,glow,circle,milk,ink,calm}){
 const side=Math.PI*.5,gold='#ffd06a';
 function poly(g,c,...v){
  g.beginPath();g.moveTo(v[0],v[1]);
  for(let j=2;j<v.length;j+=2)g.lineTo(v[j],v[j+1]);
  g.closePath();g.fillStyle=c;g.fill()
 }
 function paint(g,f,t,area=1){
  const r=f.r,c=f.color,z=Math.min(1,(f.max-f.life)/f.max),u=calm?0:t;
  g.save();g.translate(Math.round(f.x),Math.round(f.y));
  const box=(x,y,w,h,col)=>rect(g,x,y,w,h,col);
  const bar=(x,y,a,b,col,w)=>line(g,x,y,a,b,col,w);
  const dot=(x,y,d,col)=>circle(g,x,y,d,col,true);
  const circleAt=(x,y,d,col,w=2)=>circle(g,x,y,d,col,false,w);
  const ring=(d,col,w=2)=>circleAt(0,0,d,col,w);
  const lit=(v=.43,n=r,col=c)=>glow(g,0,0,n,col,v);
  const arc=(d,a,b,col,w=2)=>{g.beginPath();g.arc(0,0,d,a,b);g.strokeStyle=col;g.lineWidth=w;g.stroke()};
  const ray=(p,s,col,w=2)=>bar(p.x-f.x,p.y-f.y,s.x-f.x,s.y-f.y,col,w);
  const star=(x,y,d,col)=>{box(x-2,y-d,4,d*2,col);box(x-d,y-2,d*2,4,col);box(x-2,y-2,4,4,milk)};
  const orbit=(n,dist,rate,draw)=>{for(let j=0;j<n;j++){let a=j*TAU/n+u*rate;draw(dist*Math.cos(a),dist*Math.sin(a),a,j)}};
  switch(f.work){
   case 'Slime':{
    // The snail lays many overlapping footprints. A trailing lip on each
    // patch makes a continuous trail rather than a chain of bright circles.
    g.rotate(f.a);g.globalAlpha*=Math.min(1,f.life*5);
    poly(g,'#75d74a4e',-27,-3,-16,-17,-5,-14,9,-23,23,-11,26,4,12,21,-9,13,-23,20);
    poly(g,'#ceff706d',-27,3,-17,-6,0,-9,19,-5,9,4,-9,6);
    const y=2*Math.sin(8*u+f.x);
    box(4,y-12,10,8,'#87df46');box(5,y-12,6,3,'#f0ffc3');
    box(-14,8,6,4,c);bar(-22,-4,-10,-10,c,2.4);break
   }
   case 'Ink':{
    g.globalAlpha*=Math.min(1,f.life*5);
    dot(0,0,r,'#673eca39');g.rotate(f.a-.68);
    for(let i=-3;i<=3;i++){
     const w=r*(.87-.063*i*i),y=i*.234*r;
     const tip=r*(i%2?.11:-.05);
     poly(g,i%2?'#643fbe81':'#9c62f690',-w,y-r*.147,w*.54,y-r*.155,w+tip,y-r*.05,w*.42,y,w,y+r*.1,-w*.92,y+r*.13);
     bar(-w*.86,y,w*.52,y-r*.05,i%2?'#ad81ff82':'#6966f496',3)
    }
    const hues=['#ff8ce1','#66dcff','#ffe478'];
    for(let i=0;i<6;i++){
     const a=i*TAU/6+.4,x=r*.86*Math.cos(a),y=r*.86*Math.sin(a);
     box(x-5,y-4,10,8,hues[i%3]);box(x-4,y-4,4,3,milk)
    }break
   }
   case 'Oil':{
    // Thin angular bands of reflected light locate spilled fuel in a dark room.
    g.globalAlpha*=Math.min(1,f.life*4);
    dot(0,0,r,'#43236537');
    poly(g,'#130f2bc7',-72,-6,-57,-23,-57,-41,-24,-51,-4,-72,17,-58,54,-46,61,-17,72,-2,63,25,41,35,35,58,6,70,-17,58,-49,53,-64,33);
    const shift=Math.sin(2*u)*6;
    poly(g,'#62518f9c',-49,-28,-16,-47,28,-37,46,-22,27,-23,-6,-30,-29,-13);
    bar(-48,-25,-13+shift,-39,'#939cff',4);bar(-13+shift,-39,25,-33,'#62e4ec',3);
    bar(-36,32,-12,45,'#9d72b7',4);bar(-12,45,31+shift,38,'#8266ad',4);
    box(21+shift,-28,15,4,'#d2feff');box(-46,20,9,5,'#6c93c9');
    // Droplet means fuel is still waiting to be ignited.
    poly(g,'#ffc573',0,-17,11,0,11,7,5,13,-5,13,-11,7,-11,0);
    poly(g,'#39264c',0,-10,7,1,7,6,3,10,-4,10,-7,5,-7,1);
    box(-6,1,4,5,milk);break
   }
   case 'Blaze':{
    lit(.31,r,'#ff6927');dot(0,0,r,'#ff60202a');g.globalAlpha*=Math.min(1,f.life*5);
    for(let j=0;j<11;j++){
     const a=j*2.39,d=r*(.32+.55*Math.sqrt(j/10)),x=d*Math.cos(a),y=d*.91*Math.sin(a)+8;
     const h=22+10*Math.sin(u*13+j),lean=4*Math.cos(u*7+j);
     poly(g,'#fa6423d5',x-12,y,x-8,y-h*.65,x-3,y-h*.39,x+lean+2,y-h-9,x+9,y-h*.57,x+11,y,x,y+5);
     poly(g,'#ffe16a',x-7,y,x+lean,y-h*.67,x+4,y-h*.25,x+8,y,x,y+2);
     box(x+lean+1,y-h-16,4,5,milk)
    }break
   }
   case 'Lava':{
    // A full bolt splits perpendicular to its travel. The fissure and its
    // cooling crust use that direction, including when fired diagonally.
    g.rotate(f.a+side);g.globalAlpha*=Math.min(1,f.life*6);
    lit(.45,62,'#fa5627');
    poly(g,'#7f2928dd',-51,-8,-22,-26,-7,-16,17,-24,31,-10,53,-9,38,14,13,24,-18,27,-39,13);
    const xs=[-56,-28,-11,5,24,45,63],ys=[0,-7,7,-4,4,-6,0];
    for(let i=0;i<6;i++){
     const x=xs[i],y=ys[i],a=xs[i+1],b=ys[i+1],s=i%2?1:-1;
     bar(x,y,a,b,'#ff5028',15);bar(x,y,a,b,'#ffb52c',9);bar(x,y,a,b,milk,4);
     if(i&&i<5){
      bar(x,y,x+10,s*21,'#ff972d',4);
      box(x+7,s*(24+9*z)-2,5,6,gold)
     }
    }break
   }
   case 'Dragon':{
    // Nine brief scales run back along the kite string toward the owner.
    g.rotate(f.a);g.globalAlpha*=1-z*z;
    const d=17+19*Math.sin(Math.PI*z);
    poly(g,'#ea492fb3',-37,0,9,-d,5,-9,33,-14,22,0,33,14,5,9,9,d);
    poly(g,'#ffb831',-31,0,8,-d*.66,-1,-3,21,0,-1,3,8,d*.66);
    bar(-24,0,14,0,milk,4);break
   }
   case 'Sun':{
    dot(0,0,r,'#ff7e1721');lit(.57,r,'#ff8d1b');g.rotate(u*1.3);
    for(let i=0;i<12;i++){
     g.rotate(TAU/12);
     const d=r*(i%2?.74:.98);
     poly(g,i%2?'#ff8233c6':'#ffba35d8',23,-9,d,0,24,11,37,0);
     if(!(i%2))box(d-13,-2,9,4,milk)
    }
    // The molten core is one faceted disk with bright thermal currents.
    dot(0,0,34,'#ff9b1f');
    poly(g,'#ffed77',-31,-5,-18,-25,8,-29,27,-18,31,5,12,25,-9,29,-28,15);
    poly(g,milk,-21,-11,-10,-19,12,-14,16,-4,4,9,-15,7);
    bar(-27,6,7,17,'#ffae30',4);bar(7,17,27,5,'#ffae30',4);break
   }
   case 'String':
    ray(f.origin,f,'#172744',5);ray(f.origin,f,c,2);ring(8,c);break;
   case 'Pole':case 'Node':case 'Rod':{
    lit(.66,36);
    const rod=f.work==='Rod';
    bar(0,0,0,rod?-34:-13,ink,8);bar(0,0,0,rod?-34:-13,c,4);ring(10,c,2);
    dot(0,rod?-31:-13,8,ink);dot(0,rod?-31:-13,6,c);
    if(f.work==='Pole'){box(-4,-15,8,3,ink);if(!f.phase)box(-1,-17,3,8,ink)}
    else star(0,rod?-31:-13,6,milk);
    break
   }
   case 'Triangle':{
    const [a,b,d]=f.points;
    poly(g,c+'23',a.x-f.x,a.y-f.y,b.x-f.x,b.y-f.y,d.x-f.x,d.y-f.y);
    ray(a,b,c,3);ray(b,d,c,3);ray(a,d,c,3);
    for(const p of f.points)star(p.x-f.x,p.y-f.y,8,milk);
    break
   }
   case 'Net':{
    // Only A–B and B–C conduct. Closing C–A would advertise a false hit.
    for(let i=0;i<2;i++){
     const a=f.points[i],b=f.points[i+1],dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
     g.save();g.translate(a.x-f.x,a.y-f.y);g.rotate(Math.atan2(dy,dx));
     box(0,-31,length,62,c+'14');
     for(let s of [-1,1])bar(0,s*30,length,s*30,c+'88',2.5);
     const n=Math.max(1,Math.min(16,Math.ceil(length/28)));
     for(let j=0;j<n;j++){
      const x=length*j/n,y=length*(j+1)/n;
      bar(x,-29,y,29,c+'ac',2);bar(x,29,y,-29,c+'ac',2)
     }
     bar(0,0,length,0,c,3);g.restore()
    }
    for(const a of f.points){
     const x=a.x-f.x,y=a.y-f.y;
     box(x-8,y-8,16,16,ink);box(x-5,y-5,10,10,c);box(x-3,y-3,6,6,milk)
    }break
   }
   case 'Cactus':{
    dot(0,0,22,'#183739');ring(23,c);box(-9,-34,18,34,ink);box(-6,-31,12,29,'#329d5c');box(-6,-30,5,27,'#a8f775');
    for(const i of [-1,1]){
     box(i*14-5,-24,10,17,'#20443c');box(i*14-3,-21,6,14,'#64de85');box(i*10-6,-14,12,6,'#62dc7b');
     box(i*9-2,-24,4,2,milk);box(i*6-1,-16,2,3,milk)
    }
    box(-5,-39,10,10,'#ff718c');box(-2,-36,4,4,gold);break
   }
   case 'Crab':{
    g.rotate(f.a);
    for(let s of [-1,1])for(let j=-1;j<2;j++)bar(j*7,s*5,j*7-3+3*Math.sin(u*21+j),s*15,'#ed874a',4);
    box(-13,-10,24,21,ink);box(-11,-8,21,16,'#f45a42');box(-9,-6,14,6,c);
    for(let s of [-1,1]){
     const x=f.side===s?18:9;
     box(1,s*14-2,x,5,c);dot(x,s*14,9,ink);dot(x,s*14,7,'#ff8446');box(x+2,s*14-2,6,4,ink);
     box(5,s*5-2,5,4,milk)
    }break
   }
   case 'Focus':case 'Music':{
    const music=f.work==='Music',n=f.spread,len=r*(music?.28+.7*z:1);
    g.rotate(f.a);
    ArmsFX.flight(g,f,t);
    g.globalAlpha*=Math.max(.22,1-z);
    g.beginPath();g.moveTo(0,0);g.arc(0,0,len,-n,n);g.closePath();g.fillStyle=c+'35';g.fill();
    arc(len,-n,n,c,music?6:3);
    if(music){
     arc(len*.88,-n,n,milk,2.5);
     for(let j=-3;j<=3;j++){
      const p=archivePoint({x:0,y:0},j*n/3,len-10),k=j%2?16:30;
      box(p.x-k,p.y-3,k,6,c)
     }
    }else{
     for(const i of [-1,1])bar(0,0,len*Math.cos(n),i*len*Math.sin(n),c,2);
     box(0,-22,34,44,milk)
    }
    break
   }
   case 'Photo':{
    const d=r*(1.2-.28*z);
    for(const i of [-1,1])for(const j of [-1,1]){
     box(d*i-2,d*j-2,4,-j*11,c);box(d*i-2,d*j-2,-i*11,4,c)
    }break
   }
   case 'Bombard':{
    const radius=88*area,d=radius*(.68-.49*z);
    dot(0,0,radius,c+'21');
    for(const i of [-1,1]){
     // Locking jaws track time-to-impact, with the descending shell on
     // the same diagonal as the strike in Workshop.relicEnd.
     bar(i*d,-12,i*d,12,c,4);bar(i*d,-12,i*(d-9),-12,c,4);bar(i*d,12,i*(d-9),12,c,4)
    }
    const y=-154*(1-z),x=-y*67/254;
    bar(0,0,x,y,c+'66',2.4);star(0,0,7,gold);
    g.translate(x,y);g.rotate(.258);
    poly(g,ink,-8,-13,8,-13,8,4,0,14,-8,4);
    poly(g,c,-5,-11,5,-11,5,3,0,10,-5,3);
    box(-6,-7,12,4,milk);box(-3,-24,6,11,gold);break
   }
   case 'Trail':case 'Aurora':case 'Seed':{
    g.globalAlpha*=1-z;
    if(f.work==='Seed'){dot(0,0,6,ink);dot(0,0,4,c);box(-3,-9,6,4,'#7bca71');break}
    if(f.work==='Aurora'){
     glow(g,0,-24,66,c,.49);box(-10,-36,20,52,c+'46');box(8,-58,12,62,'#9a7dff66');star(0,-34,8,milk)
    }
    g.rotate(f.a);box(-r,-2,r*2,4,c);box(-4,-8,6,16,milk);break
   }
   case 'Bloom':{
    const f=1-z;g.globalAlpha*=Math.min(1,f*2);
    bar(-7,9,8,-29,'#54ca81',6);box(0,-21,15,8,c);box(-18,-10,16,6,c);
    orbit(5,11,1,(x,y)=>dot(x+8,y-30,6,'#ff8da2'));dot(8,-30,6,gold);break
   }
   case 'Gears':case 'Flood':{
    if(!f.points)break;
    for(const [i,p] of f.points.entries()){
     g.save();g.translate(p.x-f.x,p.y-f.y);
     if(f.work==='Gears'){
      g.rotate((i?1:-1)*u*9);
      for(let z=0;z<8;z++){g.rotate(Math.PI*.25);box(-5,-25,10,10,c)}
      ring(16,c,7);dot(0,0,10,ink);dot(0,0,6,gold)
     }else{
      g.rotate(f.a);
      for(let z=-3;z<=3;z++){
       box(z*14-7,-31,14,58,'#4a92e080');box(z*14-7,f.side*-21,14,13,c);box(z*14-3,f.side*-25,13,6,milk)
      }
     }
     g.restore()
    }break
   }
   case 'Letter':
    bar(0,0,-36,-r-16,c+'8b',2);g.translate(-36,-r-16);box(-13,-9,26,18,ink);box(-11,-7,22,14,'#ad3147');bar(-10,-6,0,2,c,3);bar(10,-6,0,2,c,3);dot(0,0,4,gold);break;
   case 'Tower':{
    lit(.29,45);
    for(const p of f.points||[]){
     ray(f,p,c+'72',14);ray(f,p,milk,2.4);
     const dx=p.x-f.x,dy=p.y-f.y;
     g.save();g.rotate(Math.atan2(dy,dx));
     const d=Math.hypot(dx,dy);
     poly(g,c,d-26,-8,d,0,d-26,8,d-18,0);
     for(const s of [-1,1])bar(d-46,0,d-60,s*10,c,3);
     g.restore()
    }
    poly(g,ink,-16,-11,0,-59,16,-11,8,2,-8,2);
    poly(g,c,-13,-11,0,-54,11,-11,0,-5);
    poly(g,'#5b83f4',0,-49,11,-11,0,-5);
    box(-13,-7,26,4,milk);star(0,-43,6,milk);break
   }
   case 'Lens':{
    dot(0,0,r,c+'15');lit(.34,r);
    g.rotate(f.a);
    for(let j=0;j<3;j++){
     g.rotate(TAU/3);
     if(f.full){
      const q=20*(1-z);
      bar(0,0,154,0,c+'80',2.5);
      poly(g,c,140,-11-q,154,0,140,11+q,144,0);
      box(146,-2,7,4,milk)
     }
     for(let i=0;i<2;i++){
      const d=r*(1-((u*1.7+i*.5)%1)*.72);
      const h=i?-12:12;
      bar(d+6,h,d-10,h*.4,c,3);
      bar(d-9,h*.4,d-21,0,milk,2)
     }
    }
    g.rotate(u*2);
    poly(g,ink,-32,0,0,-25,32,0,0,25);
    poly(g,c,-27,0,0,-20,27,0,0,20);
    poly(g,'#5332a5',-20,0,0,-13,20,0,0,13);
    star(0,0,9,milk);break
   }
   case 'Dream':{
    // A bowed spider silk web. Each caught bullet contributes one extra
    // star to the three released by an empty net.
    lit(.23);dot(0,0,r,c+'14');
    for(let i=0;i<9;i++){
     const a=i*TAU/9,b=a+TAU/9;
     const x=r*Math.cos(a),y=r*Math.sin(a);
     bar(0,0,x,y,c+'a7',2);
     g.beginPath();
     for(const k of [.38,.7,1]){
      g.moveTo(k*x,k*y);
      g.quadraticCurveTo(k*r*.72*Math.cos((a+b)/2),k*r*.72*Math.sin((a+b)/2),k*r*Math.cos(b),k*r*Math.sin(b))
     }
     g.lineWidth=2.3;g.strokeStyle=c+'b0';g.stroke()
    }
    orbit(f.caught+3,r*.58,0,(x,y)=>star(x,y,7,gold));break
   }
   case 'Phantom':{
    if(f.alt)g.translate(-Math.cos(f.a)*16,-Math.sin(f.a)*16-18);
    lit(.52,47);g.globalAlpha*=.87;
    box(-12,-23,25,26,c+'8a');box(-9,-31,18,10,c);box(-9,-18,20,7,ink);
    box(-6,-17,4,4,milk);box(5,-17,4,4,milk);g.rotate(f.a+(f.alt?Math.PI:0));box(5,0,26,5,c);
    break
   }
   case 'Tide':{
    g.rotate(f.a);g.globalAlpha*=Math.max(0,1-z*z);
    arc(r,-1.21,1.21,c,10);arc(r-6,-1.1,1.1,milk,3);
    for(let k=-2;k<=2;k++){const y=k*15;box(-22,y-4,54-Math.abs(k)*5,8,'#4598e44d');box(6-k*4,y-2,17,4,'#7ef5ffc5')}
    break
   }
   case 'Rainbow':{
    const hues=['#ff81ae','#ffda74','#72faab','#77d7ff','#c58aff'];
    g.globalAlpha*=1-z*z;
    for(let i=-2;i<=2;i++){
     const d=r*(.18+.91*z),h=d*(.61-.07*Math.abs(i));
     for(const s of [-1,1]){
      g.save();g.scale(s,1);
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(d*.29,-h+i*16,d,i*17);
      g.lineWidth=6;g.strokeStyle=hues[i+2];g.stroke();star(d,i*17,6,hues[i+2]);g.restore()
     }
    }break
   }
   case 'Ridge':{
    g.globalAlpha*=Math.min(1,f.life*3);
    for(let i=-2;i<=2;i++){
     const h=(42-9*Math.abs(i))*Math.min(1,z*22);
     const x=i*19;box(x-11,-h+7,22,h+4,ink);box(x-9,-h+9,18,h,'#90533c');box(x-8,-h+6,8,h,'#d17a36');box(x-9,-h+4,18,7,c);box(x-6,-h,11,5,milk)
    }
    break
   }
   case 'Stars':
    for(let i=0;i<3;i++){
     const a=-Math.PI*.5+(i-1)*.92,x=94*Math.cos(a),y=94*Math.sin(a);
     bar(x,y,0,0,c+'85',2);if(!(f.lit>i))star(x,y,10,c)
    }break
  }
  g.restore()
 }
 function aim(g,r,t){
  const p=r.p,q=r.windup;
  if(!q||q.id<82)return;
  const w=r.weapon,a=p.a,f=q.progress,c=w.color,full=f>=.99;
  const target=r.benchPoint({...p,a},940),spread=w.id===115&&full?143:w.id===119&&full?77:0;
  const stop=[92,100,115].includes(w.id),length=w.id===115?790:w.id===110?521:1050;
  let at=benchPoint(p),n=0;
  for(let d=7;d<length;d+=7){
   const y=archivePoint(p,a,d);
   if(y.x<L||y.x>R||y.y<T||y.y>B||r.collision(y.x,y.y,4))break;
   at=y;n=d;
   if(stop&&target&&dist(at,target)<target.r)break
  }
  g.save();
  g.globalAlpha=full?.78:.38;
  g.setLineDash(full?[12,5]:[7,8]);
  line(g,p.x,p.y,at.x,at.y,c,full?3:2);g.setLineDash([]);
  if(spread){
   circle(g,at.x,at.y,spread,c,false,2);
   for(let j=0;j<3;j++){
    const v=archivePoint(at,a+TAU*j/3,spread);
    rect(g,v.x-4,v.y-4,8,8,milk)
   }
  }
  if(w.id===100&&full)for(const j of [-1,1]){
   const q=archivePoint(at,a+j*side,116);line(g,at.x,at.y,q.x,q.y,c,4)
  }
  const count=[84,104,119].includes(w.id)?1+Math.floor(3*f):w.id===110?3:2;
  for(let i=0;i<count;i++){
   const u=archivePoint(p,a,Math.min(n,52+28*i+(calm?0:(t*123)%28)));
   for(let j of [-1,1]){
    const end=archivePoint(u,a+j*2.5,12);
    line(g,u.x,u.y,end.x,end.y,full?milk:c,3)
   }
  }
  glow(g,p.x,p.y,52,c,.16+f*.22);g.restore()
 }
 const above=new Set(['Crab','Cactus','Pole','Node','Rod','Tower','Letter','Gears','Photo','Stars','Bloom','Phantom','Seed']);
 function raised(g,run,t){
  for(const f of run.hazards)if(f.work&&above.has(f.work)&&f.life>0){
   g.save();
   const body=['Crab','Cactus','Pole','Node','Rod','Tower'].includes(f.work);
   const over=body&&run.enemies.some(e=>e.hp>0&&dist(e,f)<e.r+20);
   if(over){
    const dy=f.work==='Crab'?-24:-Math.min(44,Math.max(20,36-f.r*.13));
    const dx=f.work==='Crab'?38:f.work==='Pole'?-32:26;
    line(g,f.x,f.y,f.x+dx,f.y+dy,f.color+'9b',2);
    g.translate(dx,dy)
   }
   paint(g,f,t);g.restore()
  }
 }
 function draw(g,run,t){
  for(const f of run.hazards)if(f.work&&!above.has(f.work)&&f.life>0)paint(g,f,t,run.area);
  for(const e of run.enemies){
   const x=e.x,y=e.y-e.r-24;
   if(e.paletteLife>run.time&&e.palette)for(let j=0;j<3;j++){
    const hue=['#ff75a2','#6ecaff','#ffcf5c'][j];
    circle(g,x+(j-1)*10,y,5,ink,true);circle(g,x+(j-1)*10,y,3,hue,(e.palette&(1<<j))!==0,1)
   }
   if(e.honey?.until>run.time&&e.honey.n){
    // Fill two cells, then clear all three when the actual swarm is released.
    const v=e.y+e.r+13,left=e.honey.until-run.time;
    g.save();g.globalAlpha*=Math.min(1,.32+left*3);
    for(let i=0;i<3;i++){
     const u=x+(i-1)*14,h=i<e.honey.n;
     poly(g,ink,u-8,v-5,u,v-9,u+8,v-5,u+8,v+5,u,v+9,u-8,v+5);
     poly(g,h?'#ffba27':'#624434',u-6,v-3,u,v-6,u+6,v-3,u+6,v+3,u,v+6,u-6,v+3);
     if(h){
      rect(g,u-4,v-3,6,3,milk);rect(g,u-2,v+4,4,4+(calm?2:Math.sin(t*6+i)*2),gold)
     }
    }
    g.restore()
   }
  }
  for(const b of run.bullets)if(b.friend&&b.w===110){
   const o=b.owner===run.p?run.p:b.owner||b.origin;line(g,o.x,o.y,b.x,b.y,b.color,2)
  }
  aim(g,run,t)
 }
 // Projectiles and distinct secondary forms have their own sprites. Show
 // tension on the bowstring and on the drawn-back bolt while charging.
 function nock(g,id,draw,alt){
  if(draw<=0||id<82)return;
  const c=armOf(id,alt).color;
  glow(g,22,0,18+draw*9,c,.23+draw*.43);
  if([84,92,100,104,119].includes(id)){
   const y=id===119?14:11,tail=9-16*draw;
   for(let sign of [-1,1]){
    line(g,tail,0,16,sign*y,ink,3);line(g,tail,0,16,sign*y,c,1.5)
   }
   line(g,tail,0,tail+36,0,c,3);rect(g,tail+33,-2,7,4,milk);rect(g,tail-3,-3,5,6,c)
  }else{
   for(let j=0;j<3;j++){
    let a=TAU*(draw+j/3);rect(g,25+12*Math.cos(a),12*Math.sin(a),4,4,milk)
   }
  }
 }
 return {draw,nock,raised}
}
