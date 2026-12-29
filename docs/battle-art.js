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
 // Pixel fragments are drawn on the existing effects pass, before hostile
 // bolts. One fracture event owns every chip, so it never fills the effects
 // queue or consumes a random draw from combat.
 const remains=[
  'leaf','bone','plume','leaf','slag','gear','slag','stone','leaf','prism',
  'slag','leaf','slag','prism','prism','prism','plume','prism','prism','gear',
  'petal','plume','gear','slag','prism','gear','leaf','petal','leaf','gear',
  'slag','stone','plume','prism','prism'
 ];
 const debris={
  leaf:['#bde86f','#4fac77'],bone:['#ffe5b7','#a59488'],plume:['#c1a1ff','#7768d4'],
  petal:['#ffa5cf','#cb65b6'],slag:['#ffbe61','#b15436'],gear:['#ffc879','#9e655a'],
  stone:['#9cb2c8','#555977'],prism:['#c3aaff','#8263da'],ice:['#b6f8ff','#429bd4']
 };
 function chip(g,x,y,s,shape,c,shade,sign){
  if(s<.55)return;
  if(shape==='leaf'||shape==='petal'||shape==='plume'){
   const len=shape==='plume'?4:3;
   rect(g,x-len*s,y-s,len*s*2,s*2,shade);
   rect(g,x-2*s,y-2*s,s*4,2*s,c);
   rect(g,x+(sign>0?2:-len-1)*s,y-3*s,s*(len-1),s*2,c);
   rect(g,x+(sign>0?-len:1)*s,y,s*(len-1),s*2,c);
   rect(g,x-s,y-s,s*2,s,milk)
  }else if(shape==='gear'){
   rect(g,x-s,y-3*s,s*2,6*s,c);rect(g,x-3*s,y-s,s*6,s*2,c);
   rect(g,x-2*s,y-2*s,s*4,s*4,shade);rect(g,x-s,y-s,s*2,s*2,ink);
   rect(g,x-2*s,y-2*s,s*3,s,milk)
  }else if(shape==='bone'){
   rect(g,x-2*s,y-s,4*s,s*2,shade);
   for(const side of [-1,1])rect(g,x+(2*side-1)*s,y-s*(2+side*sign),s*2,4*s,c);
   rect(g,x-2*s,y-s,4*s,s,c)
  }else if(shape==='prism'||shape==='ice'){
   rect(g,x-s,y-3*s,2*s,6*s,shade);rect(g,x-2*s,y-s,s*4,s*2,c);
   rect(g,x-s,y-3*s,s,4*s,c);rect(g,x-s,y-s,2*s,s,milk)
  }else{
   rect(g,x-2*s,y-2*s,4*s,4*s,shade);
   rect(g,x-2*s,y-2*s,3*s,2*s,c);
   rect(g,x+s,y-s,2*s,2*s,c);
   if(shape==='slag')rect(g,x-s,y-s,2*s,2*s,milk)
  }
 }
 // The emblem exposed between the halves matches each boss. A tiny bitmap
 // keeps the broken crown legible when the game is zoomed out on a phone.
 const crests={
  11:['#b3f17a',8,28,42,107,62,8,8,28,42], // tree
  12:['#ff8d47',2,6,39,55,127,119,99,34,20], // furnace
  13:['#debaff',30,56,49,99,103,99,49,56,30], // eclipse
  20:['#ff9ace',8,28,73,107,127,62,8,42,28], // lily
  21:['#77f6ea',65,99,119,62,85,99,54,28,8], // owl
  22:['#ffc663',28,62,99,119,119,99,62,28,62], // cannon
  23:['#ff896a',7,5,13,26,28,44,88,80,112], // chain
  24:['#8ceefa',8,20,34,85,119,85,34,20,8], // twin mirrors
  25:['#ffe894',127,34,34,20,8,20,42,62,127] // hourglass
 };
 function crown(g,t,id,busy){
  const gap=2+25*t,drop=-17-57*t+73*t*t,mark=crests[id];
  for(let side of [-1,1]){
   g.save();g.translate(gap*side,drop);g.scale(side,1);g.rotate(t*1.23);
   rect(g,-1,-6,22,16,ink);rect(g,0,-7,7,14,gold);rect(g,13,-12,7,19,gold);
   rect(g,0,-2,19,8,gold);rect(g,0,6,20,3,'#ce782b');
   rect(g,4,0,5,4,mark?.[0]||milk);rect(g,14,-12,5,4,milk);rect(g,0,-9,6,4,milk);
   g.restore()
  }
  if(mark&&!busy){
   const y=drop-16-17*t;
   rect(g,-2,y-6,4,12,ink);rect(g,-6,y-2,12,4,ink);
   for(let row=1;row<10;row++)for(let col=0;col<7;col++){
    if(mark[row]&(64>>col))rect(g,col*3-10,y+row*3-17,3,3,row<3?milk:mark[0])
   }
  }
 }
 function fracture(g,f,z,busy){
  const shape=f.ice?'ice':remains[f.id]||'stone';
  const [base,shade]=debris[shape],c=f.echo?'#73fff5':base;
  const t=calm?.29:1-z,scale=f.boss?1.55:f.elite?1.18:1;
  const r=Math.min(f.r,42),a=f.a||0,count=busy||calm?3:f.boss?11:f.elite?8:6;
  const floats=shape==='leaf'||shape==='petal'||shape==='plume';
  const drift=(f.heavy?20:12)*t,lift=(floats?39:65)*t*t-45*t;
  const x=f.x+Math.cos(a)*drift,y=f.y+Math.sin(a)*drift+lift;
  if(!busy&&!calm)glow(g,f.x,f.y,18+r*1.52,c,z*(f.boss?.44:.28));
  for(let j=0;j<count;j++){
   const theta=a+j*2.4+.37*(j%3),dx=Math.cos(theta),dy=Math.sin(theta);
   const spread=r*.4+(r+18)*t*(1.36-.26*(j%3));
   const sway=floats?Math.sin(8*t+j)*t*11:0;
   const xx=x+dx*spread+sway,yy=y+dy*spread*.82-3*(j%3);
   const s=(calm?1.13:.64+z*.93)*scale*(1-.11*(j%3));
   if(busy||j%3===2){
    rect(g,xx-s,yy-s,2*s,3*s,j%2?c:shade);
    rect(g,xx-s,yy-s,2*s,s,milk)
   }else chip(g,xx,yy,s,shape,c,shade,(j%2?1:-1)*(floats&&t>.46?-1:1))
  }
  if(f.boss){
   g.translate(f.x,f.y);crown(g,t,f.id,busy)
  }else if(f.elite){
   // Two displaced pieces of the elite's gold trim.
   const gap=7+t*20;
   rect(g,x-gap-6,y-9,9,3,gold);rect(g,x+gap-3,y-7,9,3,gold)
  }
 }
 // Effects are oriented along the incoming shot. Reserve wide, unbroken
 // circles for the game's actual area and hazard indicators.
 const material=[];
 for(const [kind,ids] of Object.entries({
  ice:[4,37,46,61,76,107],volt:[5,21,34,55,60,62,74,91,97,99,101],
  ray:[120],storm:[121],
  ember:[7,11,14,19,25,28,47,56,59,80,85,93,100,110,113],
  splash:[22,43,52,87,88,90,102,114],ink:[48,106],feather:[33,66],
  star:[8,10,13,26,29,35,39,40,42,49,53,57,64,68,78,81,94,104,109,111,112,115,117,119],
  crush:[2,32,45,50,69,70,75,79,89,108,118]
 }))for(const id of ids)material[id]=kind;
 const alternate={47:'jet',48:'feather',49:'void',102:'ink',109:'pierce',114:'wave',118:'splash'};
 function hit(g,f,z,busy){
  const sever=f.kind==='sever',c=f.color||milk;
  const kind=sever?'sever':f.ice&&f.w!==120?'ice':(f.alt&&alternate[f.w])||material[f.w]||(f.blade?'cut':'shot');
  const t=calm?.24:1-z,power=calm?.78:z;
  const len=(f.heavy?30:sever?24:19)*(busy?.8:1)*(f.echo?.83:1);
  const d=len*(.77+.53*t),gap=1+len*.5*t;
  g.translate(f.x,f.y);g.rotate(f.a||0);
  if(!calm&&!busy)glow(g,0,0,len*1.22,c,power*(f.heavy?.39:.23));
  if(busy||calm){
   line(g,-len*.5,0,len*.68,0,c,3);
   line(g,0,-len*.45,0,len*.45,milk,2)
  }else switch(kind){
   case 'cut':case 'sever':{
    // A narrow, angled edge with a second, much shorter displaced cut.
    const x=d*.85,y=d*.64;
    line(g,-x,y,x,-y,c,1+4*power);
    line(g,-x*.83,y*.83,x*.88,-y*.88,milk,1.2+1.5*power);
    line(g,-x*.6,y*.78+3,3,3,c,1.8*power);
    if(sever)for(const side of [-1,1]){
     const dx=side*(4+13*t),dy=side*(4+15*t);
     rect(g,dx-4,dy-2,8,4,c);rect(g,dx-2,dy-1,4,2,milk)
    }
    break
   }
   case 'ice':
    for(const side of [-1,1]){
     const a=side>0?.83:.59;
     line(g,gap,side*gap*.38,d*a,side*d*.69,c,1+3*power);
     line(g,gap*1.3,side*gap*.38,d*a,side*d*.69,milk,1.3*power);
     line(g,0,side*gap,0,side*d*.69,'#84e5ff',1+2*power);
     rect(g,-gap-4,side*(4+10*t),3,5,'#84e5ff')
    }
    line(g,gap,0,d,0,'#c6faff',3*power);break;
   case 'ray':
    // A pair of folding fins momentarily mark the end of the cold beam.
    for(const side of [-1,1]){
     const tip=side*d*.87;
     line(g,0,0,d*.23,tip*.62,c,1+3*power);
     line(g,d*.23,tip*.62,-d*.28,tip,milk,1+power);
     rect(g,-gap,tip*.49,3,3,'#79ffcd')
    }
    line(g,-d*.43,0,d*.51,0,milk,2*power);break;
   case 'storm':
    for(let j=0;j<3;j++){
     const a=t*.97+j*2.0944,x=d*Math.cos(a),y=d*Math.sin(a);
     line(g,0,0,x*.57-y*.26,y*.57+x*.26,c,1+3*power);
     line(g,x*.57-y*.26,y*.57+x*.26,x*.5,y*.5,milk,1+2*power);
     line(g,x*.5,y*.5,x,y,f.echo?c:gold,1+power)
    }
    break;
   case 'volt':
    for(const side of [-1,1]){
     const x=d*side,y=d*.29*side;
     line(g,0,0,x*.58,-y,c,1+3*power);
     line(g,x*.58,-y,x*.46,y*.29,milk,1+2*power);
     line(g,x*.46,y*.29,x,-y*.42,c,1+2*power)
    }
    break;
   case 'jet':case 'ember':
    if(kind==='jet'){
     line(g,-d*.85,0,d,0,'#ff8a40',5*power);
     line(g,-d*.71,0,d*.84,0,milk,2*power)
    }
    for(let j=0;j<4;j++){
     const x=(j%2?1:-1)*(gap+2*j),y=(j<2?-1:1)*(3+j+gap*.86);
     line(g,x*.45,y*.65,x+4,y*1.26,j%2?c:'#ffd471',2+2*power);
     rect(g,x+4,y*1.26-1,3,3,milk)
    }
    break;
   case 'ink':case 'splash':
    for(const side of [-1,1]){
     const x=d*(side<0?.76:.56),y=side*d*.53;
     line(g,0,0,x*.56,y*.9,c,1+4*power);
     line(g,x*.56,y*.9,x,y,c,1+2*power);
     rect(g,x+gap*.55,y-1,4,3,kind==='ink'?ink:milk);
     rect(g,-gap-4,side*gap,5,3,c)
    }
    if(kind==='ink'){
     line(g,-d*.74,d*.53,d*.76,-d*.52,ink,3+4*power);
     line(g,-d*.65,d*.55,d*.5,-d*.26,c,2*power)
    }
    break;
   case 'feather':case 'void':case 'wave':case 'pierce':
    for(const side of [-1,1]){
     const y=side*d*.57,x=d*.34;
     if(kind==='void'){
      const k=d-gap*.73;
      line(g,side*k,0,side*(k-6),6*side,c,3);
      line(g,side*k,0,side*(k-6),-6*side,c,3);
      rect(g,-2,side*k-2,4,4,'#debdff')
     }else if(kind==='pierce'){
      line(g,side*d,0,side*gap*.56,0,c,1+4*power);
      line(g,side*(gap+2),-6,side*gap,6,milk,2*power)
     }else if(kind==='wave'){
      line(g,0,0,x,y*.83,c,1+4*power);line(g,x,y*.83,-x*.26,y*1.33,c,1+3*power);
      line(g,-x*.26,y*1.33,-x,y,milk,2*power)
     }else{
      line(g,gap,0,x*1.58,y,c,1+3*power);line(g,x*1.58,y,x*2.4,y*.71,milk,2*power);
      rect(g,-gap-3,side*gap,4,3,c)
     }
    }
    break;
   case 'star':
    for(const side of [-1,1]){
     line(g,gap*side,0,d*side,0,c,1+2*power);
     line(g,0,gap*side,0,d*.74*side,c,1+2*power);
     rect(g,(gap+6)*side-1,(gap+5)*side-1,3,3,milk)
    }
    break;
   case 'crush':
    for(const side of [-1,1]){
     line(g,gap,side*gap*.56,d*.73,side*d*.43,c,1+4*power);
     rect(g,-gap-6,side*(gap+4),5,4,c);
     rect(g,d*.58,side*(gap+6),4,4,milk)
    }
    line(g,-d*.64,0,d*.53,0,milk,2.5*power);break;
   default:
    // Spent metal fans out past the target, never back toward the muzzle.
    line(g,-d*.5,0,d*.69,0,c,1+2*power);
    for(const side of [-1,1]){
     const y=side*d*.47;
     line(g,gap,side*gap*.45,d*(side>0?.77:1),y,c,1+2*power);
     rect(g,3+gap,y,3,2,milk)
    }
  }
  if(f.crit&&!busy&&!calm){
   line(g,-d*.51,-d*.56,d*.51,d*.56,gold,1+2.5*power);
   line(g,-d*.27,-d*.29,d*.27,d*.29,milk,2*power)
  }
  const s=(f.heavy?3.9:2.8)*(.42+.58*power);
  rect(g,-s,-s,s*2,s*2,milk)
 }
 function star(g,x,y,s,color){
  rect(g,x-s,y-s*.19,2*s,s*.4,color);rect(g,x-s*.18,y-s,s*.4,2*s,color);
  rect(g,x-s*.4,y-s*.4,s*.8,s*.8,color);rect(g,x-s*.2,y-s*.2,s*.4,s*.4,milk)
 }
 function facet(g,c,...v){
  g.fillStyle=c;g.beginPath();g.moveTo(v[0],v[1]);
  for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);
  g.closePath();g.fill()
 }
 function crest(g,f,z){
  const c=f.color,q=f.kind;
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
   // Offset successive stomps so their seams split different slabs.
   const k=calm?.67:z,r=f.r*(1-.59*k**4);
   g.rotate(f.r*.014);
   for(let j=0;j<7;j++){
    g.rotate(TAU/7);g.save();g.scale(1,j%2?1:-1);
    const d=r*(1-.071*(j*3%4)),x=23+(d-23)*(.32+.03*(j%3)),y=d*.11;
    const h=(.4+.6*k)*(15+4*(j%4)),a=x+(d-x)*.35,b=x-5;
    facet(g,ink,24,0,x,-y,b,1,d,y,x,9,x-10,1);
    facet(g,'#e86c34',25,0,x,-y+2,b,2,d,y,x,6,b-5,1);
    facet(g,gold,25,0,x,-y+2,b,2,d,y,b-3,4,x-4,-y+5);
    facet(g,gold,a,y*.36,a+5,-6,d*.84,-2*y,a+10,-4,a+4,4);
    facet(g,'#743736',b,8,x+h,9,x+h-4,h+8,x-2,h+5,b-4,h);
    facet(g,'#bb5737',b,8,x+h,9,x+6,h*.69+6,b-4,h);
    facet(g,'#ffad51',b,8,x+h,9,x+6,15,b-3,18);
    facet(g,milk,b,8,x+h,9,x+2,12);
    rect(g,a+4,h+7,5,5,gold);
    if(j%2)chip(g,a+9,-y-4,2,'stone','#ffbf77','#852f23',1);
    g.restore()
   }
   return
  }
  if(q==='nova'){
   const k=calm?.67:z,r=f.r*(1-.55*k**3),w=r*(.08+.12*k);
   glow(g,0,0,r*1.17,'#7b54ff',.45*k);
   g.rotate(.16-.47*k);
   for(let j=0;j<4;j++){
    g.rotate(TAU/4);
    const x=r*.47,y=r*.56;
    facet(g,'#9662f8',6,0,x,-w,r,0,x,w);
    facet(g,'#e1b9ff',9,0,x,-w,r,0,x,2);
    facet(g,milk,x*.59,0,x,-w*.52,r,0);
    line(g,x,w*.75,x+4,x*.7,'#ba9dff',2);
    line(g,x+4,x*.7,y,y,milk,1.7);
    star(g,y,y,3+k*6,j%2?milk:'#a4eeff')
   }
   return
  }
  CrestArt.active(g,f,z,calm)
 }
 function effect(g,f,z,busy=false){
  switch(f.kind){
   case 'ultimate':case 'sigil':case 'nova':case 'quake':case 'fissure':crest(g,f,z);break;
   case 'crescent':swipe(g,f,z);break;
   case 'strike':case 'sever':hit(g,f,z,busy);break;
   case 'fracture':fracture(g,f,z,busy);break;
   case 'ascend':case 'loot':case 'focus':case 'syncHit':case 'chargeLock':case 'thrust':case 'morph':case 'glint':case 'gateFlicker':CrestArt.accent(g,f,z);break;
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
   }
  }
  const k=r.buffs,p=r.p;
  if(k.wall>0){
   // Castellation crowns sit on the actual 78-unit interception boundary.
   g.save();g.translate(p.x,p.y);g.setLineDash([7,6]);
   const h=calm?0:Math.max(0,k.wall-2.8)*35;
   for(let i=0;i<4;i++){
    g.rotate(TAU/4);
    g.beginPath();g.arc(0,0,78,.45,1.12);g.strokeStyle='#ffda86bd';g.lineWidth=2;g.stroke();
    for(const s of [-1,1]){
     g.save();g.scale(s,1);
     facet(g,'#813928',10,-66,33,-63,31,-55,14,-49);
     rect(g,18,-71,15,11,gold);rect(g,18,-71,15,3,milk);
     rect(g,22,-64,6,7,ink);rect(g,24,-63,2,4,gold);
     facet(g,gold,10,-55,34,-58,30,-54,12,-51);g.restore()
    }
    facet(g,'#85442b',-17,-71,17,-71,14,-51,0,-41-h,-14,-51);
    facet(g,gold,-14,-71,14,-71,12,-53,0,-43-h,-12,-53);
    facet(g,'#dd7923',0,-71,14,-71,12,-53,0,-43-h);
    // The three merlons dim as the three seconds run out.
    for(let j=0;j<3;j++){
     const x=j*11-15;
     rect(g,x,-78,8,9,'#eaa036');rect(g,x,-78,8,6,k.wall>j?milk:'#875044')
    }
    facet(g,ink,0,-69,10,-60,0,-47-h,-10,-60);
    facet(g,milk,0,-66,5,-60,0,-53-h,-5,-60)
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
