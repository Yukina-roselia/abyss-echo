'use strict';
function battleArt({rect,circle,glow,line,ink,milk,gold,calm,scene}){
 function swipe(g,f,z){
  const u=1-z,r=f.r,edge=f.color,origin=f.owner||f;
  const half=f.all?Math.PI:f.half,stretch=f.w===22?1.34:f.heavy?1.15:1;
  g.translate(origin.x,origin.y);g.rotate(f.a);g.scale(1,f.flip);
  const arc=(mid,start,end,w,col,alpha)=>{
   if(end<=start)return;
   g.globalAlpha=Math.min(1,alpha*z*1.75)*(f.echo?.57:1);
   g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.arc(0,0,mid,start,end);g.stroke()
  };
  const tip=calm?half:-half+half*2*(1-(1-Math.min(1,u*1.72+.15))**3);
  const start=-half+Math.max(0,u-.29)*half*2.62;
  // The faint full edge shows the exact distance and sector that can parry.
  arc(r,-half,half,2,edge,.58);
  arc(r*.94,-half,half,r*.09,edge,.15);
  const s=Math.max(start,tip-3.3);
  arc(r*.82,s,tip,r*.22,edge,.21);arc(r*.98,s+.06,tip,3,milk,.72);
  for(let j=0;j<8;j++){
   const k=j/8,lo=s+(tip-s)*k,hi=s+(tip-s)*(k+.129);
   const width=(2+9*Math.sin(Math.PI*k*.82))*stretch;
   arc(r*.904,lo,hi,width,edge,.49+.55*k);
   arc(r*.955,lo,hi,1+4*k,milk,.6+k*.45)
  }
  for(let j=0;j<3;j++){
   const offset=j*(f.w===6?.15:.1);
   arc(r*(.76-offset),s+.3+.28*j,tip-.09*j,j?1.5:3.8,j===0?milk:edge,.83-.16*j)
  }
  if(!calm){
   for(let j=0;j<13;j++){
    const a=half*(Math.cos(f.a+j*2.3)),r1=r*(.75+.13*Math.sin(51*j)+u*.32);
    if(a>tip+.1)continue;
    const x=r1*Math.cos(a),y=r1*Math.sin(a);
    g.globalAlpha=z*.85;
    rect(g,x,y,j%3?3:5,j%3?3:5,j%4?edge:milk)
   }
  }
  if(f.w===22){
   const x=r*.68;
   for(let k=-2;k<=2;k++){
    const a=k*.43;
    line(g,x,0,x+Math.cos(a)*r*u*.57,Math.sin(a)*r*u*.66,edge,4*z)
   }
  }
  glow(g,Math.cos(tip)*r*.91,Math.sin(tip)*r*.91,36,edge,z*.81);
 }
 function fracture(g,f,z){
  const x=f.x,y=f.y,u=1-z;
  if(calm){circle(g,x,y,f.r*(1.8-z),f.color);return}
  for(let i=0;i<(f.r>35?16:8);i++){
   const a=i*2.399+f.a+Math.sin(i*3)*.27;
   const d=f.r*(.42+u*(2.6+Math.sin(i)*1.1)),size=Math.round((4+(i%4)*2)*(.5+f.r*.022)*z);
   const xx=x+d*Math.cos(a)+Math.cos(f.a)*u*20,yy=y+d*Math.sin(a)*.75+u*u*61-u*46;
   rect(g,xx-1,yy-1,size+2,size+2,ink);
   rect(g,xx,yy,size,size,i%2?f.color:'#728398');
   if(size>2)rect(g,xx,yy,size,2,milk)
  }
  glow(g,x,y,f.r*2.8,f.color,z*.41)
 }
 function hit(g,f,z){
  const heavy=f.heavy,cut=f.kind==='sever';
  const n=cut?5:heavy?8:5,u=1-z,length=(heavy?37:cut?25:19);
  g.translate(f.x,f.y);g.rotate(f.a+.14);
  glow(g,0,0,length*1.48,f.color,z*(heavy?.6:.33));
  for(let i=0;i<n;i++){
   const a=i*2.399+.93*(i%2),l=length*(.58+.42*Math.cos(i*3.7))*(.56+u);
   const dx=Math.cos(a),dy=Math.sin(a),from=u*l*.74,to=l*(.53+z*.47);
   if(to>from)line(g,dx*from,dy*from,dx*to,dy*to,i%2?milk:f.color,1+(heavy?3:2)*z)
  }
  if(cut||f.crit){
   const d=length*(.48+z*.44);
   line(g,-d,0,d,0,f.color,5*z);line(g,-d*.74,0,d*.76,0,milk,2.6*z);
   if(cut)for(let i of [-1,1]){
    rect(g,-3,-2+i*(3+u*20),7,4,'#fc536e');rect(g,-1,-2+i*(3+u*20),4,2,milk)
   }
  }
  rect(g,-4,-4,8,8,milk)
 }
 function magic(g,f,z){
  const u=1-z,k=f.kind==='ascend',c=f.color;
  g.translate(f.x,f.y);
  const rad=(k?f.r*.75:f.r)*(k?.3+.7*(1-z**3):z);
  glow(g,0,0,rad,c,z*.42);
  circle(g,0,0,rad,c,false,3*z);
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6+u*.7,x=rad*Math.cos(a),y=rad*Math.sin(a);
   rect(g,x-3,y-3,6,6,i%3?c:milk);
   if(k)line(g,x,y,x,y-40*(1-u*u),c,1+z*2)
  }
 }

 function star(g,x,y,s,color){
  rect(g,x-s,y-s*.19,2*s,s*.4,color);rect(g,x-s*.18,y-s,s*.4,2*s,color);
  rect(g,x-s*.4,y-s*.4,s*.8,s*.8,color);rect(g,x-s*.2,y-s*.2,s*.4,s*.4,milk)
 }
 function crest(g,f,z){
  const u=1-z,c=f.color,q=f.kind,i=f.id,r=f.r*(1-.75*z**3);
  g.translate(f.x,f.y);
  if(q==='fissure'){
   g.rotate(f.a);
   for(let k=-1;k<=1;k++){
    let x=17,y=k*9;
    for(let j=0;j<7;j++){
     const nx=x+27-9*z,ny=k*nx*.28+Math.sin(8*j+2*k)*10;
     line(g,x,y,nx,ny,'#3a151f',8*z);line(g,x,y,nx,ny,c,5*z);line(g,x,y,nx,ny,'#ffe59a',2*z);
     x=nx;y=ny
    }
   }
   return
  }
  if(q==='quake'){
   g.scale(1,.81+u*.19);
   circle(g,0,0,r,'#ffb83e45',false,21*z);circle(g,0,0,r-2,'#f58b2c',false,6*z);circle(g,0,0,r,milk,false,3*z);
   for(let j=0;j<20;j++){
    g.rotate(TAU/20);rect(g,-4,-r,4+j%3,7+18*z,j%2?'#fa9143':'#ffe062')
   }
   return
  }
  if(q==='nova'){
   glow(g,0,0,r*1.37,'#7b54ff',.72*z);
   g.rotate(.7*u);circle(g,0,0,r,'#d7a4ff',false,2.5*z);
   for(let j=0;j<6;j++){
    g.rotate(TAU/6);
    line(g,r*.73,0,r*1.23,0,j%2?'#9d80ff':'#f1c4ff',3*z);
    star(g,r,0,z*9,milk)
   }
   star(g,0,0,30*z,'#dbb2ff');return
  }
  const small=q==='sigil',mode=small?i*2:i,who=mode>>1,secondary=mode%2;
  const count=small?4:[8,6,5,4,6,12,6,8,5,8,6,7,6,8,5,7][mode];
  g.rotate(f.a+(calm?0:u*(secondary?-1:1)*(who===1?1.56:.58)));
  glow(g,0,0,r*.87,c,.3*z);
  circle(g,0,0,r,c+'8a',false,1.7+z);
  for(let j=0;j<count;j++){
   g.rotate(TAU/count);g.save();g.translate(r,0);g.scale(small?.49:1,small?.49:1);
   switch(who){
    case 0:
     if(secondary){circle(g,0,0,9,c);rect(g,-14,-1,27,2,milk);rect(g,-1,-14,2,27,milk)}
     else for(const sign of [-1,1]){rect(g,-23,sign*5-2,33,4,c);rect(g,-9,sign*5-1,21,2,milk)}
     break;
    case 1:
     g.rotate(secondary?.6:-.74);rect(g,-13,-3,36,6,c);rect(g,-7,-2,31,3,milk);rect(g,-12,-8,4,16,gold);
     if(!secondary){g.beginPath();g.arc(-9,-18,31,.45,2.2);g.strokeStyle=c;g.lineWidth=3;g.stroke()}
     break;
    case 2:
     if(secondary){g.rotate(.77);rect(g,-7,-7,14,14,c);rect(g,-3,-3,6,6,milk)}
     else for(let m=0;m<6;m++){g.rotate(TAU/6);rect(g,-1,0,2,19,c);rect(g,-4,10,8,3,milk)}
     break;
    case 3:
     if(!secondary){rect(g,-7,-7,14,14,c);rect(g,-4,-4,8,8,ink);rect(g,6,-2,9,4,milk)}
     else {rect(g,-8,-9,13,5,c);rect(g,-8,4,13,5,c);rect(g,-10,-9,5,18,milk)}
     break;
    case 4:
     g.rotate(secondary?.75:0);rect(g,-19,-2,32,4,milk);
     for(let sign of [-1,1])line(g,sign*2,sign*8,14,0,c,4);
     if(secondary)rect(g,-7,-6,12,12,c);
     break;
    case 5:
     if(secondary){g.rotate(.785);rect(g,-9,-2,18,4,c);rect(g,-2,-9,4,18,milk)}
     else {g.beginPath();g.arc(0,7,19,3,6.16);g.strokeStyle=c;g.lineWidth=5;g.stroke();star(g,17,0,5,milk)}
     break;
    case 6:
     if(secondary){line(g,-14,-10,9,0,c,5);line(g,-14,10,9,0,c,5)}
     else {rect(g,-5,-15,10,30,c);rect(g,-1,-12,5,24,milk);rect(g,3,-6,4,12,gold)}
     break;
    case 7:
     star(g,0,0,secondary?14:10,c);
     if(!secondary)line(g,0,0,r*(Math.cos(2*TAU/count)-1),r*Math.sin(2*TAU/count),'#b5a1ff77',1.7);
     break
   }
   g.restore()
  }
 }
 function effect(g,f,z){
  switch(f.kind){
   case 'ultimate':case 'sigil':case 'nova':case 'quake':case 'fissure':crest(g,f,z);break;
   case 'crescent':swipe(g,f,z);break;
   case 'strike':case 'sever':hit(g,f,z);break;
   case 'fracture':fracture(g,f,z);break;
   case 'ascend':case 'focus':magic(g,f,z);break;
   default:return false
  }
  return true
 }
 function ground(g,r,t){
  for(const f of r.hazards){
   const c=f.tint||f.color;
   if(!c)continue;
   if(f.kind==='star'){
    glow(g,f.x,f.y,24,c,.52);star(g,f.x,f.y,10,c)
   }else if(f.kind==='stitch'||f.kind==='hookline'){
    const u=f.start;
    line(g,u.x,u.y,f.x,f.y,c+'44',11);line(g,u.x,u.y,f.x,f.y,c,2.2);
    for(let j=0;j<7;j++){
     const k=(j+t*3)%7/7;
     star(g,u.x+(f.x-u.x)*k,u.y+(f.y-u.y)*k,3.6,milk)
    }
    circle(g,f.x,f.y,6,c,true)
   }else if(f.kind==='hive'){
    g.save();g.translate(f.x,f.y);glow(g,0,0,31,c,.49);
    rect(g,-14,-10,28,20,ink);rect(g,-11,-12,22,24,ink);
    rect(g,-11,-8,22,16,c);rect(g,-9,-10,18,20,c);
    for(let j=-1;j<=1;j++)rect(g,j*7-2,-6,4,12,ink);
    star(g,0,0,7+Math.sin(t*7)*2,milk);g.restore()
   }else if(f.kind==='duststorm'||f.kind==='seal'||f.kind==='beacon'){
    const dust=f.kind==='duststorm';
    for(let j=0;j<(dust?24:7);j++){
     const a=j*2.4+t*(dust?4:1.5),z=dust?.19+j*.033:.91;
     star(g,f.x+Math.cos(a)*f.r*z,f.y+Math.sin(a)*f.r*z,dust?3:5,c)
    }
   }
  }
  const k=r.buffs,p=r.p;
  if(k.wall>0){
   glow(g,p.x,p.y,94,'#f8b740',.31);
   circle(g,p.x,p.y,78,'#ffb92442',true);circle(g,p.x,p.y,78,'#fff39e',false,2);
   g.save();g.translate(p.x,p.y);g.rotate(t*.85);
   for(let i=0;i<8;i++){
    g.rotate(TAU/8);rect(g,72,-17,10,34,'#f9b331');rect(g,74,-14,5,28,'#fff3ad');rect(g,78,-7,5,14,'#fffde7')
   }
   g.restore()
  }
  if(r.hero===6&&!r.room.clear)for(let j=0;j<(r.hard?6:4);j++){
   const a=1.57+(j-(r.hard?2.5:1.5))*.34;
   const x=p.x+Math.cos(a)*34,y=p.y+Math.sin(a)*34;
   circle(g,x,y,4.7,ink,true);circle(g,x,y,3.2,j<k.wards?'#ffd659':'#6c6b85',true)
  }
  if(r.hero===7)for(const e of r.enemies)if(e.seals>0)for(let j=0;j<e.seals;j++){
   const a=t*1.79+j*TAU/3,x=e.x+Math.cos(a)*(e.r+11),y=e.y+Math.sin(a)*(e.r+11);
   star(g,x,y,7,'#b595ff')
  }
 
  for(const o of r.orbs){
   glow(g,o.x,o.y,20,'#975dff',.66);
   g.save();g.translate(o.x,o.y);g.rotate(.785);
   rect(g,-6,-6,12,12,ink);rect(g,-5,-5,10,10,'#aa77ff');rect(g,-3,-3,6,6,'#e3f3ff');g.restore()
  }
 }
 function beams(g,r,t){
  const p=r.p;
  if(r.buffs.stars?.length){
   for(let s of r.buffs.stars){
    glow(g,s.x,s.y,27,'#aa74ff',.67);star(g,s.x,s.y,13,'#ad8bff');star(g,s.x,s.y,7,milk)
   }
  }

  if(r.windup){
   const f=r.windup.progress,c=f>=.999?'#ffe786':(r.weapon.color||'#bfb2ff'),s=clamp(.85/scene.cam.s,1,3.2);
   scene.upright(g,p.x,p.y,()=>{
    g.save();g.translate(p.x,p.y+21+6*s);g.scale(s,s);
    rect(g,-21,-3,42,7,ink);rect(g,-19,-1,38,3,'#475078');
    rect(g,-19,-1,Math.max(1,38*f),3,c);
    if(r.windup.id===25)for(const x of [-5,10])rect(g,x,-2,1,5,ink);
    if(f>=.999){
     rect(g,-19,-1,38,1,milk);
     for(const d of [-1,1]){rect(g,23*d-2,0,5,1,c);rect(g,23*d,-2,1,5,c)}
    }
    g.restore()
   })
  }

  for(const h of r.hazards){
   if(h.kind!=='beam')continue;
   g.save();g.beginPath();g.rect(L-8,T-14,ROOM_W+16,ROOM_H+25);g.clip();
   g.translate(h.x,h.y);g.rotate(Math.atan2(h.dy,h.dx));
   const q=clamp(h.life/h.max,0,1),r0=h.width,u=1-q;
   const color=h.tint||'#ff416d';
   rect(g,0,-r0-10,2920,r0*2+20,'#fe0c5227');
   rect(g,0,-r0-4,2920,r0*2+8,'#800736a8');
   rect(g,0,-r0,2920,r0*2,color);
   rect(g,0,-r0*.61,2920,r0*1.22,'#ffb684');
   rect(g,0,-r0*.38,2920,r0*.76,'#fff8dc');
   for(let i=0;i<38;i++){
    const x=i*79+(calm?0:(t*470)%79);
    for(let sign of [1,-1]){
     const y=sign*(r0+6+u*8);
     line(g,x,y,x+24*q,y,'#ffb3b7',2.6)
    }
   }
   glow(g,0,0,54,color,.88);g.restore()
  }
 }
 return {ground,beams,effect}
}
