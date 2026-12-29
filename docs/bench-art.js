'use strict';
function workshopArt({rect,line,glow,circle,milk,ink,calm}){
 const side=Math.PI*.5,gold='#ffd06a';
 function paint(g,f,t){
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
   case 'Slime':case 'Ink':case 'Oil':{
    const dark=f.work==='Oil'?'#251934ae':c+'38';
    dot(0,0,r*.9,dark);
    orbit(9,r*.77,0,(x,y,a,j)=>{
     dot(x,y,r*(.14+.06*(j%3)),dark);box(x,y,5,3,c+'9e')
    });
    if(f.work==='Oil'){box(-17,2,29,6,'#b7dfff75');box(-26,5,14,5,'#6ddee979')}
    break
   }
   case 'Blaze':case 'Sun':case 'Lava':case 'Dragon':{
    const solar=f.work==='Sun';
    lit(.48,r*1.25,'#ff7326');dot(0,0,r*.92,'#ff652423');
    if(solar){dot(0,0,r*.47,'#ff6e27');dot(0,0,r*.35,'#ffdc63');dot(-5,-5,r*.23,'#fffdb4');ring(r*.83,c,2)}
    orbit(11,r*.68,solar?1.6:0,(x,y,a,j)=>{
     const lift=(u*1.9+j*.38)%1;const col=j%2?'#ffe688':'#ff7d38';
     box(x-4,y-lift*r*.43,7,7+r*.16*(1-lift),col);box(x-2,y-lift*r*.48-4,4,5,milk)
    });break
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
   case 'Triangle':case 'Net':{
    const [a,b,d]=f.points;
    if(f.work==='Net')for(const o of [a,b,d]){dot(o.x-f.x,o.y-f.y,8,ink);dot(o.x-f.x,o.y-f.y,5,c)}
    for(const [x,y] of [[a,b],[b,d],[a,d]]){
     ray(x,y,c,3);if(f.work==='Net')for(let j=1;j<5;j++)bar(x.x-f.x,x.y-f.y+9*j-24,y.x-f.x,y.y-f.y+9*j-24,c+'89',1.5)
    }
    break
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
   case 'Photo':case 'Bombard':{
    const mark=f.work==='Bombard';
    if(mark){dot(0,0,r,c+'23');ring(r,c);ring(r*(1-z),gold);lit(.34)}
    for(const i of [-1,1])for(const j of [-1,1]){
     const d=mark?r*.41:r*(1.2-.28*z);
     box(d*i-2,d*j-2,4,-j*11,c);box(d*i-2,d*j-2,-i*11,4,c)
    }
    break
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
   case 'Tower':case 'Lens':case 'Dream':{
    lit(.36);ring(r,c+'8f',2);
    if(f.work==='Tower'){
     for(const p of f.points||[]){ray(f,p,c+'99',7);ray(f,p,milk,2)}
     for(let j=0;j<11;j++){const w=13-Math.abs(j-4)*2;box(-w,-5*j,w*2,6,'#52a9eb');box(-w,-j*5,w,6,c)}
     star(0,-43,6,milk)
    }else if(f.work==='Lens'){
     dot(0,0,24,'#17133b');ring(22,c,5);ring(11,milk,2);
     orbit(3,r*.88,3,(x,y,a)=>{arc(r*.69,a-.92,a,c,3);star(x,y,8,c)})
    }else{
     orbit(9,r,0,(x,y,a)=>{bar(0,0,x,y,c+'94',1.5);arc(r*.65,a-.58,a,c,2)});
     orbit(f.caught+3,r*.77,1,(x,y)=>star(x,y,6,gold));ring(r*.36,c,1)
    }
    break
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
   case 'Rainbow':
    g.globalAlpha*=1-z;['#ff81ae','#ffda74','#72faab','#77d7ff','#c58aff'].forEach((h,i)=>ring((r-6*i)*z,h,4));break;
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
  for(const f of run.hazards)if(f.work&&!above.has(f.work)&&f.life>0)paint(g,f,t);
  for(const e of run.enemies){
   const x=e.x,y=e.y-e.r-24;
   if(e.paletteLife>run.time&&e.palette)for(let j=0;j<3;j++){
    const hue=['#ff75a2','#6ecaff','#ffcf5c'][j];
    circle(g,x+(j-1)*10,y,5,ink,true);circle(g,x+(j-1)*10,y,3,hue,(e.palette&(1<<j))!==0,1)
   }
   if(e.honey?.until>run.time)for(let i=0;i<e.honey.n;i++){
    rect(g,x-10+i*10,e.y+e.r+6,8,6,ink);rect(g,x-9+i*10,e.y+e.r+7,6,4,gold)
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
