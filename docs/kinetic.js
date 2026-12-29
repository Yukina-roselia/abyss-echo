'use strict';
// The grip is drawn in the actor's local coordinates. Longer weapons and
// contact effects use the simulation's world-space parts, including echoes.
const Kinetic=(()=>{
 const tau=Math.PI*2,white='#fffde9',shade='#091629',trace='#60fbf7',gold='#ffde82';
 const poses={
  1:[43,-.47],6:[53,-.72],14:[53,-.57],17:[63,-.68],22:[56,-.59],27:[48,-.16],
  30:[49,-.12],37:[58,-.26],41:[54,-.37],45:[43,.12],48:[55,-.6],
  50:[46,-.58],54:[50,-.3],58:[51,-.18],60:[47,-.35],62:[51,-.22],67:[52,-.28],
  70:[48,-.05],71:[52,-.52],72:[59,-.33],73:[47,-.12],74:[59,-.18],75:[55,-.62],
  76:[54,.09],77:[51,-.43],78:[48,-.16],79:[53,-.51],80:[50,.13],81:[53,-.08]
 };
 const colors={
  1:'#66ffca',6:'#75ccff',14:'#ff982d',17:'#fa72da',22:'#45eaff',27:'#ffe578',
  30:'#ffe27a',37:'#8cf6ff',41:'#ff6899',45:'#ff8548',48:'#65ffd9',
  50:'#ffc274',54:'#a4f576',58:'#cbff58',60:'#61ffe8',62:'#ceb1ff',67:'#ffe171',
  70:'#ffcb7e',71:'#ffe481',72:'#a8e96c',73:'#62f4cd',74:'#55d9ff',75:'#69cbff',
  76:'#a0faff',77:'#d687ff',78:'#ffd679',79:'#ffc551',80:'#ff804a',81:'#ff648e'
 };
 const sat=x=>Math.max(0,Math.min(1,x));
 const ease=x=>1-(1-sat(x))**3;
 const thrust=(u,at=.23,stop=.48)=>ease(u/at)*(1-sat((u-stop)/(1-stop))**1.7);
 const mix=(a,b,t)=>a+(b-a)*t;
 const hookTurn=(u,h=1.92)=>mix(-h*.86,.43,ease(u*3.4))-.43*sat((u-.25)*5.6);
 function arc(g,x,y,r,a,b,c,w){
  if(!(r>0&&w>0&&b>a))return;
  g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function poly(g,c,...xy){
  g.beginPath();g.moveTo(xy[0],xy[1]);
  for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
  g.closePath();g.fillStyle=c;g.fill()
 }
 function star(g,x,y,h,c=white){
  if(h<=0)return;
  const a=h*.27;
  poly(g,c,x-h,y,x-a,y-a,x,y-h,x+a,y-a,x+h,y,x+a,y+a,x,y+h,x-a,y+a)
 }
 function grip(g,x,echo,rect){
  rect(g,x-3,-1,10,8,shade);rect(g,x-2,0,8,5,echo?'#75e9e4':'#e69a73');
  rect(g,x-1,0,6,3,echo?'#ddfffe':'#ffce90')
 }
 // Distinct anticipation poses. Holding a completed charge keeps its crest
 // and all three notches lit. No timer is inferred from the draw frame.
 function charged(g,id,d,t,length,kit){
  const {glow,line,circle,calm}=kit,c=colors[id],x=length*.62;
  const full=d>=.995,k=calm?0:Math.sin(t*5)*.11;
  glow(g,x,0,18+d*23,c,d*(.39+k));
  if(id===6){
   const a=calm?0:t*2.7;
   for(let i=0;i<2;i++){
    const b=a+i*Math.PI;
    arc(g,x,0,18,b,b+2.46*d,c,2.4);
    star(g,x+Math.cos(b)*18,Math.sin(b)*18,3+d*1.6)
   }
  }else if(id===22){
   for(let i=0;i<3;i++){
    const u=calm?.52:(t*1.2+i/3)%1;
    const y=(i-1)*14;
    circle(g,x+13+(1-u)*16,y,2+d,'#95faff',true);
    line(g,x+17+(1-u)*17,y,x+25+(1-u)*17,y,c,1.8)
   }
  }else if(id===74){
   for(let j=0;j<5;j++){
    const v=calm?.53:(t*3+j*.2)%1;
    const at=16+v*36;
    line(g,at-4,-9*(1-v),at+5,9*(1-v),c,2);
    star(g,at,Math.cos(v*tau)*10,2+3*d)
   }
  }else if(id===78){
   for(let j=0;j<1+Math.floor(d*2.02);j++){
    const z=calm?1:(t*2+j*.32)%1;
    arc(g,x,2,12+15*z,.2,Math.PI-.2,c+'cd',2.2);
    star(g,x+Math.sin(t*4)*2,14+15*z,2.9)
   }
  }else if(id===81){
   const n=3+Math.floor(d*3.02);
   for(let i=0;i<n;i++){
    const a=tau*i/n+(calm?0:t*.81);
    const px=x+Math.cos(a)*20,py=Math.sin(a)*16;
    star(g,px,py,5.4,c);star(g,px,py,2.5)
   }
  }else{
   for(const j of [-1,0,1]){
    const x=-6-Math.abs(j)*3;
    poly(g,c,x,7*j-2,x-d*(14+(j?0:12)),7*j,x,7*j+2)
   }
  }
  for(let i=0;i<3;i++){
   const off=(i-1)*8,lit=d*3>=i+1-.02;
   line(g,x+off-1,-20,x+off+1,-25,shade,5);
   line(g,x+off-1,-20,x+off+1,-25,lit?white:c+'85',3)
  }
  if(full){
   arc(g,x,0,19,-1.14,1.14,white,2);
   star(g,x+14,-12,6.4+k*9)
  }
 }
 function hand(g,{id,p,t,echo,flip,draw=0,swing,gun,alt},kit){
  const base=poses[id];
  if(!base||alt||swing&&!swing.stance||!swing&&p.combo>0)return false;
  const {rect,line,glow,calm}=kit;
  const active=!!swing,sign=flip?-1:1,f=active?sign*(swing.flip||1):1;
  const u=active?sat((t-swing.start)/Math.max(.001,swing.end-swing.start)):0;
  const stage=swing?.stage||0,third=!!swing?.third,power=swing?.power??1;
  const c=echo?trace:colors[id];
  let [size,a]=base,extend=0,h=1,cut=42,offset=0,staff=false,empty=false;
  if(active){
   const hit=thrust(u);
   switch(id){
    case 1:
     if(swing.accent){a=f*(u-.45)*.31;extend=hit*16}
     else{a=f*mix(-.97,third?1.59:1.03,ease(u*1.18));extend=hit*(third?10:5)}
     break;
    case 6:a=f*(-.1+tau*(1+Math.floor(power*2.02))*u);extend=hit*9;break;
    case 14:a=mix(-1.49,.46,ease(u*3))-.64*sat((u-.4)*1.7);extend=hit*10;break;
    case 17:cut=15;a=stage||calm?0:f*hookTurn(u);extend=hit*4;break;
    case 22:a=mix(-1.66,.47,ease(u*3.1))-.68*sat((u-.34)*1.6);extend=hit*11;break;
    case 27:case 67:empty=true;extend=hit*4;a=.08;break;
    case 30:cut=18;extend=3+hit*13;a=0;break;
    case 37:cut=17;extend=hit*9;a=0;break;
    case 41:a=stage?0:-.12;extend=3+hit*8;h=stage?.59:1+hit*.65;break;
    case 45:a=-.09+.23*hit;extend=-4+thrust(u,.13,.41)*(21+6*power);size+=hit*7;break;
    case 48:a=f*mix(-1.14,1.29,ease(u*1.4));extend=hit*7;break;
    case 50:a=mix(-1.37,.56,ease(u*2.6))-.93*sat((u-.43)*1.74);extend=hit*5;break;
    case 54:staff=true;empty=true;extend=hit*3;a=0;break;
    case 58:cut=11;extend=thrust(u,.32,.49)*7;a=f*mix(-.72,.31,ease(u*2));break;
    case 60:empty=true;a=0;extend=hit*4;break;
    case 62:a=-.53+.68*thrust(u,.16,.24);extend=hit*7;break;
    case 70:a=0;empty=staff=true;extend=hit*20;break;
    case 71:empty=true;a=-.28*(1-hit);extend=2;break;
    case 72:empty=staff=true;a=0;extend=thrust(u,.4,.46)*12;break;
    case 73:a=.28;empty=true;extend=hit*6;break;
    case 74:cut=17;a=0;extend=1+hit*7;break;
    case 75:empty=true;a=-.58*(1-hit);extend=hit*9;break;
    case 76:a=.09;empty=staff=true;extend=hit*12;break;
    case 77:a=f*(stage===2?0:stage===1?.55:-.55);empty=true;extend=hit*7;break;
    case 78:a=-1.13;empty=true;extend=6;break;
    case 79:a=-1.33+(stage?1.67:0);cut=15;extend=hit*7;break;
    case 80:a=.04;offset=8;extend=hit*7;empty=true;break;
    case 81:a=-.56;extend=hit*6;size*=.76;break
   }
  }else if(draw>0){
   if(id===6){a=-.66-draw*1.16;extend=-draw*5}
   if(id===22){a=-.61-draw*1.11;extend=draw*2}
   if(id===45){a=.12-draw*.52;extend=-draw*9}
   if(id===74){a=-.2+draw*.2;extend=-draw*5}
   if(id===78){a=-.18-draw*1.21;extend=draw*8}
   if(id===81){a=-.14-draw*.43;offset=-draw*7}
  }else if(!calm){
   a+=.039*Math.sin(t*3+id);
   if(id===27||id===67||id===73||id===81)offset=1.9*Math.sin(t*4)
  }
  if(id===80&&!active)offset=9;
  g.save();g.rotate(a);
  if(extend>1||empty){
   line(g,-2,0,extend+4,0,shade,8);
   line(g,-2,0,extend+4,0,echo?trace:'#8e91c8',5)
  }
  g.translate(extend,offset);
  if(draw>0&&!active)charged(g,id,draw,t,size,kit);
  if(active&&id===45){
   for(let j=-1;j<=1;j++)line(g,-17-j*j*4,j*9,6,j*9,c,2.5)
  }
  if(!empty){
   const scale=size/42;
   g.drawImage(gun,0,0,cut,26,4-9*scale,-13*h*scale,cut*scale,26*h*scale)
  }else if(staff){
   line(g,-4,0,13,0,shade,8);line(g,-4,0,13,0,c,5)
  }else if(id!==60){
   glow(g,6,0,16,c,.52);star(g,11,-3,5,c)
  }
  grip(g,4,echo,rect);
  if(!calm&&active&&id===62){
   const m=thrust(u,.15,.19);
   line(g,5,-17,23,-20+m*14,shade,6);line(g,5,-17,23,-20+m*14,gold,3);
   rect(g,20,-23+m*14,8,7,white)
  }
  g.restore();return true
 }
 // Tapered trails use a handful of vertices, without a per-frame mask or blur.
 function ribbon(g,r,lo,hi,w,c){
  if(hi-lo<.015||r<1)return;
  g.beginPath();g.arc(0,0,r,lo,hi);
  for(let j=9;j>=0;j--){
   const u=j/9,b=mix(lo,hi,u),d=r-w*u*(2-u);
   g.lineTo(Math.cos(b)*d,Math.sin(b)*d)
  }
  g.closePath();g.fillStyle=c;g.fill()
 }
 function sector(g,s,q,k,c,u){
  const {line,glow,weapon,calm}=k,r=q.r,h=q.half;
  g.rotate(q.a);g.scale(1,s.flip||1);
  arc(g,0,0,r,-h,h,c+'bc',2.4);
  if(q.role==='cut'){
   const tip=mix(-h,h,calm?1:ease(.12+u*1.29)),lo=Math.max(-h,tip-1.98);
   ribbon(g,r-2,lo,tip,16,c+'91');ribbon(g,r-3,lo+.12,tip,4,white);
   arc(g,0,0,r*.74,lo+.26,tip,c,2);
   star(g,Math.cos(tip)*(r-4),Math.sin(tip)*(r-4),s.third?11:7);
   if(s.third)ribbon(g,r*.64,lo-.06,tip-.15,6,gold);
  }else if(q.role==='spin'){
   const full=h>3.1,roll=full?u*tau*(1+2*(s.power||0)):0;
   g.rotate(roll);
   for(let j=0;j<(full?2:1);j++){
    if(j)g.rotate(Math.PI);
    const b=full?0:h,lo=full?-2.34:-h;
    ribbon(g,r-1,lo,b,19,c+'a3');ribbon(g,r-3,lo+.23,b,5,white);
    ribbon(g,r*.84,lo+.25,b-.18,6,c);
    arc(g,0,0,r*.63,lo+.48,b-.48,c+'b0',2);
    star(g,(r-9)*Math.cos(b),(r-9)*Math.sin(b),8)
   }
  }else if(q.role==='hook'){
   // Hook head rides the outside of the actual sweep, then reverses on the reel.
   ribbon(g,r,-h,h,15,c+'90');arc(g,0,0,r-8,-h,h,white,2.4);
   const turn=calm?0:hookTurn(u,h);
   g.rotate(turn);
   line(g,16,0,r-42,0,shade,7);line(g,16,0,r-42,0,c,3);
   for(let i=0;i<3;i++)star(g,r*(.32+i*.14),0,4,i===1?white:c);
   g.drawImage(weapon(17),r-68,-21,69,43);
   glow(g,r-20,0,29,c,.41)
  }else if(q.role==='open'){
   // Silk canopy. Each rib is an actual radial boundary of the parry sector.
   const opening=.72+.27*thrust(u,.12,.58),n=10;
   for(let i=0;i<n;i++){
    const a=-h+i*2*h/n,b=a+2*h/n,d=r*opening,v=(a+b)/2;
    g.beginPath();g.arc(0,0,d,a,b);
    g.lineTo(32*Math.cos(v),32*Math.sin(v));g.closePath();
    g.fillStyle=i%2?c+'37':c+'51';g.fill();
    line(g,28*Math.cos(a),28*Math.sin(a),d*Math.cos(a),d*Math.sin(a),c+'c0',1.8);
    arc(g,0,0,d,a+.013,b-.013,i%2?white:c,3.7);
    star(g,d*Math.cos(a),d*Math.sin(a),3.7,gold)
   }
   line(g,29*Math.cos(h),29*Math.sin(h),r*opening*Math.cos(h),r*opening*Math.sin(h),c,2);
   if(s.third)arc(g,0,0,r-8,-h,h,white,2.6)
  }
 }
 function wheel(g,s,q,k,i,c,u){
  const {line,circle,glow}=k;
  const main=s.echo?trace:i%2?'#80ceff':gold,light=s.echo?'#91faff':i%2?'#347bd6':'#e18a29';
  const r=q.r,f=i%2?-1:1;
  const x=s.o.x-q.x,y=s.o.y-q.y,b=Math.atan2(-y,-x),d=Math.hypot(x,y);
  if(d>24){
   g.save();g.translate(x,y);g.rotate(b);g.scale(1,s.flip||1);
   ribbon(g,d+r*.56,-1.22,0,r*1.04,main+'45');
   arc(g,0,0,d,-1.2,0,main,2.1);g.restore()
  }
  g.rotate((q.a||0)+u*tau*2*f);
  glow(g,0,0,r+7,main,.34);
  circle(g,0,0,r*.7,shade,false,r*.36);
  circle(g,0,0,r*.7,light,false,r*.21);
  circle(g,0,0,r*.77,main,false,2);
  for(const j of [-1,1]){
   poly(g,main,j*r*.44,-j*r*.56,j*r,j*r*.2,j*r*.71,0,j*r*.42,j*r*.44);
   line(g,0,0,j*r*.67,-j*r*.22,white,2.2)
  }
  star(g,0,0,r*.4,main);star(g,0,0,r*.21,white)
 }
 function splash(g,s,q,k,u,c){
  const {line,circle}=k,r=q.r,tide=q.role==='tide';
  const b=tide?1-sat((u-.45)*1.8):u;
  arc(g,0,0,r-2,0,tau,c+'ab',6);
  arc(g,0,0,r-1,0,tau,white,1.9);
  const d=Math.max(6,r*(.47+.42*b));
  for(let j=0;j<7;j++){
   g.rotate(tau/7);
   const length=(j%2?9:15)+6*b;
   ribbon(g,d,-.42,.26,tide?12:8,c+'af');
   line(g,d-5,-3,d+length*.58,-8,c,4.5);
   circle(g,d+length*.58,-8,2.6,white,true);
   circle(g,d+length,-14,2.3,c,true)
  }
 }
 function rubble(g,r,c,u,kit,strong){
  const {rect,line}=kit;
  for(let j=0;j<(strong?9:5);j++){
   const b=j*2.3999,d=r*(.52+.3*u+.1*Math.cos(j*45));
   const x=d*Math.cos(b),y=d*Math.sin(b);
   line(g,x*.28,y*.28,x*.68-y*.08,y*.68+x*.08,shade,5);
   line(g,x*.68-y*.08,y*.68+x*.08,x,y,shade,4);
   line(g,x*.28,y*.28,x*.68-y*.08,y*.68+x*.08,c,2);
   line(g,x*.68-y*.08,y*.68+x*.08,x,y,white,1.8);
   if(j%2){
    const h=strong?7:5;
    rect(g,x-h/2-1,y-h/2-1,h+2,h+2,shade);rect(g,x-h/2,y-h/2,h,h,c);
    rect(g,x-h/2,y-h/2,h,2,white)
   }
  }
 }
 function spark(g,r,c,t,k){
  const {line}=k;
  let x=r,y=0;
  for(let j=1;j<=24;j++){
   const a=j*tau/24,d=j%2?r*(.78+.082*Math.cos(j*4+t*21)):r;
   const xx=d*Math.cos(a),yy=d*Math.sin(a);
   line(g,x,y,xx,yy,j%3?c:white,j%2?3:2);
   x=xx;y=yy
  }
 }
 function disk(g,s,q,k,i,c,u){
  const {circle}=k,r=q.r,h=q.hole||0;
  if(q.role==='wheel'){wheel(g,s,q,k,i,c,u);return}
  if(h>0)circle(g,0,0,(r+h)*.5,c+'27',false,r-h);
  else circle(g,0,0,r,c+'1d',true);
  circle(g,0,0,r,c+'bd',false,2.6);
  switch(q.role){
   case 'hammer':case 'tide':splash(g,s,q,k,u,c);break;
   case 'quake':case 'pick':
    rubble(g,r,c,u,k,q.role==='quake');
    arc(g,0,0,r*.91,s.a-1.18,s.a+1.18,white,3.6);break;
   case 'spark':spark(g,r-1,c,u,k);star(g,0,0,r*.65);break;
   case 'drum':case 'pulse':
    if(h)circle(g,0,0,h,c,false,2.7);
    else circle(g,0,0,r*.71,c+'80',false,3);
    spark(g,r-2,c,u,k);
    for(let j=0;j<6;j++){
     g.rotate(tau/6);star(g,r-2,0,s.third?8:5)
    }
    break
  }
 }
 function fireLane(g,s,q,n,c,u,k){
  const {line,rect,calm}=k,burn=q.role==='flame',d=burn?7:13;
  line(g,0,0,n,0,c+'92',d);
  line(g,0,0,n,0,white,3);
  if(!burn){
   poly(g,c+'b2',6,-6,n*.39,-q.r,n+2,0,n*.52,-3);
   line(g,n*.12,-q.r,n*.85,-4,gold,2.5);
   star(g,n,0,13)
  }
  const side=Math.cos(s.a)<0?1:-1;
  for(let i=0;i<7;i++){
   const a=calm?.55:(u*2.9+i*.37)%1;
   const x=(.065+i*.14)*n,y=side*(9+14*a);
   poly(g,c,x-4,1,x-6,y*.56,x-1,y*.32,x+6,y,x+4,0);
   poly(g,white,x-2,0,x+1,y*.5,x+3,0);
   if(i%2&&burn)rect(g,x+5,y*1.35,2.4,2.4,gold)
  }
 }
 function spear(g,s,q,n,c,u,k,i){
  const {line,weapon}=k;
  if(q.role==='thrust'){
   // Keep the guard at the user's hand. Only the needle lengthens.
   line(g,3,0,n,0,c+'70',10);
   poly(g,white,4,-2,n*.8,-2,n+6,0,n*.8,2,4,2);
   g.drawImage(weapon(30),15,6,27,12,10,-8,Math.max(1,n-11),16);
   for(let j of [-1,1])line(g,n*.3,j*6,n*.83,j*4,c,1.45);
   const step=s.third?(s.stage?(u-.528)/.472:u/.528):u;
   const point=n*(.2+.8*ease(step*1.6));
   star(g,point,0,s.third?10:7);star(g,n,0,4,c)
  }else if(q.role==='ice'){
   const d=Math.min(31,n*.45);
   line(g,0,0,n-d*.46,0,'#173474',7);
   line(g,0,0,n-d*.46,0,c,4);
   poly(g,'#479fee',n-d,-3,n-d-6,-10,n-9,-5,n+3,0,n-9,5,n-d-6,10,n-d,3);
   poly(g,white,n-d,0,n-d-4,-7,n-9,-3,n+3,0,n-d,2);
   poly(g,c,n-d,2,n,0,n-14,5,n-d-3,7);
   for(let j=0;j<2;j++){
    const travel=(u*.7+j*.44+i*.12)%1;
    star(g,n*(.26+.68*travel),(j?1:-1)*(5+i*2),2+3*Math.sin(travel*Math.PI),white)
   }
  }else{
   const d=Math.min(64,n*.87+6),head=n;
   if(q.scale===0){
    g.drawImage(weapon(67),0,7,42,11,head-d,-7,d,14);
    arc(g,head*.36,0,12,-1.9,1.9,c,2);
    return
   }
   line(g,0,0,head,0,c+'b8',3);
   for(const sign of [-1,1])line(g,0,sign*5,head-d*.47,sign*2,white,1.6);
   g.drawImage(weapon(67),0,7,42,11,head-d,-8,d,16);
   star(g,head-d*.69,0,6,c);
   if(s.third)star(g,head+2,0,6,white)
  }
 }
 function bamboo(g,q,n,c,k,u){
  const {line,rect}=k;
  line(g,0,0,n,0,shade,12);line(g,0,0,n,0,'#499653',8);
  line(g,0,-2,n,-2,c,3);
  for(let j=1;j<4;j++){
   const x=n*j/4;
   rect(g,x-3,-6,6,12,'#204631');rect(g,x-2,-6,3,11,c);
   rect(g,x-1,-6,2,4,white)
  }
  rect(g,n-10,-6,9,12,'#ac6928');rect(g,n-8,-6,4,12,gold);
  const t=u<.468?u/.468:(u-.468)/.532;
  if(q.role==='tail'){
   const dx=11*Math.sin(u*tau);
   poly(g,'#ff736a',n,2,n-6+dx*.52,18,n-3+dx*.52,14,n+3+dx,25,n+3,7)
  }
  if(n>80){
   const x=n*ease(t);
   for(const side of [-1,1])line(g,x*.72,side*10,x,side*7,c,1.8)
  }
  star(g,n,0,3+5*Math.sin(t*Math.PI))
 }
 function bones(g,n,tip,c,k){
  const {line,circle}=k;
  line(g,0,0,n,0,shade,8);line(g,0,0,n,0,'#99ab6d',4);
  if(tip){
   poly(g,c,n-13,-7,n+8,0,n-12,8,n-6,0);
   poly(g,white,n-7,-3,n+8,0,n-3,1);
   circle(g,n,0,12,c+'86',false,2.1);
   for(let j of [-1,1])circle(g,n+3,j*15,2.6,c,true)
  }else{
   poly(g,'#fff6bb',1,-4,n*.39,-5,n*.76,0,n*.39,5,1,4,n*.28,0);
   circle(g,n,0,3,c,true)
  }
 }
 function shear(g,n,c,k,i){
  const {circle,line,weapon}=k,edge=i%2?'#ff85cf':c;
  const side=i%2?-1:1;
  line(g,24,0,n,0,shade,7);
  poly(g,'#6aa0c4',22,-4,n*.85,-6,n,0,n*.58,4,22,2);
  poly(g,white,22,-1,n*.67,-4,n,0,22,2);
  line(g,22,3,n*.76,3,edge,2.6);
  line(g,12,-side*11,22,0,shade,6);line(g,12,-side*11,22,0,gold,2.5);
  g.drawImage(weapon(60),0,i%2?0:12,14,13,12,-9,19,18);
  circle(g,31,0,3,gold,true);
  star(g,n*.74,side*3,5)
 }
 function linePart(g,s,q,k,i,c,u){
  const {line,weapon,glow}=k;
  const x=q.x2-q.x,y=q.y2-q.y,n=Math.hypot(x,y),r=q.r;
  if(n<.08)return;
  g.rotate(Math.atan2(y,x));
  const near=(s.o.x-q.x)**2+(s.o.y-q.y)**2<5;
  if(near&&q.role!=='ink'){
   g.beginPath();g.rect(13,-r-36,n+r+36,2*r+72);g.clip()
  }
  if(q.role!=='lash'&&q.role!=='ink')line(g,q.role==='snip'?24:0,0,n,0,c+'27',2*r);
  switch(q.role){
   case 'windward':{
    const f=1-u*.76;
    poly(g,c+'9f',16,-12*f,n-26,-5*f,n+9,0,n-26,5*f,16,12*f,57,0);
    line(g,25,0,n,0,white,3*f);
    for(const j of [-1,1])line(g,42,j*17*f,n-12,j*3*f,c,2*f);
    star(g,n,0,10*f,white);break
   }
   case 'cleave':case 'flame':fireLane(g,s,q,n,c,u,k);break;
   case 'reel':{
    if((s.o.x-q.x)**2+(s.o.y-q.y)**2>(s.o.x-q.x2)**2+(s.o.y-q.y2)**2){
     g.translate(n,0);g.rotate(Math.PI)
    }
    line(g,0,0,n,0,shade,6);line(g,0,0,n,0,c,3);
    for(let j=1;j<5;j++){
     const dx=n*j/5;
     line(g,dx,-5,dx-7,0,c,2.3);line(g,dx,5,dx-7,0,white,2.3)
    }
    g.drawImage(weapon(17),n-53,-23,67,43);
    break
   }
   case 'thrust':case 'ice':case 'sword':spear(g,s,q,n,c,u,k,i);break;
   case 'riposte':
    poly(g,c,0,-6,n*.7,-10,n,0,n*.66,10,0,5);
    line(g,0,0,n,0,white,3.2);
    for(let j=0;j<6;j++){
     const dx=n*(j+.7)/7,y=(j%2?-1:1)*(9+j*1.5);
     poly(g,c,dx-9,y+3,dx-3,y-4,dx+5,y,dx-3,y+5)
    }
    star(g,n,0,11);
    break;
   case 'fist':
    for(const j of [-1,1]){
     const y=r*j*.62;
     poly(g,c,13,y*.4,n*.89,y,n-4,y*.46,n*.55,y*.4);
     line(g,n*.53,y*.64,n*.9,y*.88,white,2)
    }
    arc(g,n-r*.5,0,r*.88,-1.34,1.34,c,8);
    arc(g,n-r*.5,0,r*.93,-1.25,1.25,white,3);
    if(s.power>.98)glow(g,n,0,r+14,c,.49);break;
   case 'head':case 'tail':bamboo(g,q,n,c,k,u);break;
   case 'lash':case 'tip':bones(g,n,q.role==='tip',c,k);break;
   case 'snip':shear(g,n,c,k,i);break
  }
 }
 // Stroke the complete brush path once. Painting each overlapping capsule
 // separately would leave bright seams where neighbouring segments meet.
 function inked(g,s,c,u,k){
  const parts=s.parts,first=parts[0],w=first.r,focus=u*3%1;
  const near=(first.x-s.o.x)**2+(first.y-s.o.y)**2<144;
  g.beginPath();
  g.moveTo(mix(first.x,first.x2,near?.69:0),mix(first.y,first.y2,near?.69:0));
  for(const q of parts)g.lineTo(q.x2,q.y2);
  g.strokeStyle=c+'39';g.lineWidth=w*1.75;g.stroke();
  g.strokeStyle=c+'d0';g.lineWidth=w*.77;g.stroke();
  g.strokeStyle='#0c1630';g.lineWidth=w*.56;g.stroke();
  for(let i=0;i<parts.length;i++){
   const q=parts[i],v=sat(1-Math.abs(focus-i/parts.length)*5);
   if(i%2){
    const dx=(i%4===1?1:-1)*s.flip;
    const x=q.x2-Math.sin(s.a)*dx*w*.65,y=q.y2+Math.cos(s.a)*dx*w*.65;
    k.rect(g,x-3,y-3,6,6,shade);k.rect(g,x-1,y-2,3,3,c)
   }
   if(v>.14)k.line(g,q.x,q.y,q.x2,q.y2,c,2+3*v)
  }
  const q=parts[Math.min(parts.length-1,Math.floor(focus*parts.length))];
  star(g,q.x2,q.y2,6.5,white)
 }
 // Draw the tooling on the actual contact line. The second rotation puts
 // a transverse hit (a shield, shovel or blade) into the user's heading.
 function toolLine(g,s,q,k,i,c,u){
  const {line,rect,circle,calm}=k,z=s.area,n=Math.hypot(q.x2-q.x,q.y2-q.y)/z;
  g.rotate(q.a);g.scale(z,z);
  const rod=(x,y,X,Y,w,metal=c)=>{
   line(g,x,y,X,Y,shade,w+4);line(g,x,y,X,Y,metal,w);
   if(w>5)line(g,x,y-1.5,X,Y-1.5,white,1.4)
  };
  const bolt=(x,y,r=5)=>{
   circle(g,x,y,r+1,shade,true);circle(g,x,y,r-1,gold,true);
   line(g,x-1,y+1,x+1,y-1,'#995926',1.8)
  };
  switch(q.role){
   case 'lid':case 'plow':{
    g.translate(n/2,0);g.rotate(-Math.PI/2);
    const x=Math.hypot(q.x+(q.x2-q.x)*.5-s.o.x,q.y+(q.y2-q.y)*.5-s.o.y)/z;
    rod(10-x,0,1,0,7,'#b87753');
    if(q.role==='lid'){
     poly(g,shade,-10,-48,6,-43,15,-26,18,0,15,26,6,43,-10,48);
     poly(g,'#ae582e',-7,-42,3,-40,12,-26,15,0,12,26,3,40,-7,42);
     poly(g,c,-6,-39,2,-39,10,-26,13,0,9,25,-6,32);
     rod(-7,-46,-7,46,6);rod(-19,-8,-19,8,5,'#e79851');
     for(const y of [-29,0,29])bolt(y?1:8,y,y?4:7);
     arc(g,-43,0,62,-.88,.88,white,3);
     if(!s.stage)arc(g,-43,0,68,-.65,.65,c,2)
    }else{
     poly(g,shade,-14,-31,-5,-47,9,-46,14,-30,14,30,9,46,-5,47,-14,31);
     poly(g,'#347cc8',-11,-30,-4,-44,8,-42,11,0,8,42,-4,44,-11,30);
     for(let j=-3;j<=3;j++){
      const x=10-1.1*j*j,y=13*j;
      line(g,-9,y,x,y,c,2.2);
      circle(g,x,y,10,c,true);circle(g,x+3,y-2,7,white,true)
     }
     bolt(-4,-24);bolt(-4,24)
    }
    break
   }
   case 'ruler':case 'ruleEnd':{
    const tip=q.role==='ruleEnd';
    rod(0,0,n,0,10,i%2?c:'#fec45a');
    for(let j=6;j<n-4;j+=5)rect(g,j,-4,1.6,j%2?3:5,'#825022');
    bolt(0,0);
    if(tip){
     poly(g,shade,n-8,-9,n+14,0,n-8,9);poly(g,c,n-5,-6,n+11,0,n-5,6);
     if(q.scale>1)star(g,n+6,0,10)
    }
    break
   }
   case 'rake':{
    if(!i){
     const x=(s.o.x-q.x)*Math.cos(q.a)/z+(s.o.y-q.y)*Math.sin(q.a)/z;
     rod(x+9,36,2,36,7,'#bc8556');rod(0,-3,0,75,8);
     for(const y of [12,60])bolt(0,y,4)
    }
    const sign=s.stage?1:-1;
    line(g,n,0,n+sign*52,0,c+'62',5);
    poly(g,shade,-3,-7,n+6,-7,n+4,5,n-12,10,n-7,4,-3,5);
    poly(g,c,0,-5,n+3,-5,n+1,3,n-9,7,n-5,2,0,2);
    line(g,3,-4,n,-4,white,2);
    if(s.stage)star(g,n-8,5,5);
    break
   }
   case 'auger':case 'voltaic':{
    const phase=calm?.35:u*7%1;
    rod(5,0,n*.42,0,13,'#245d91');
    poly(g,shade,24,-19,n+8,0,24,19);poly(g,'#688bb7',25,-16,n+5,0,25,16);
    for(let j=0;j<6;j++){
     const f=(j+phase)/6,x=25+(n-27)*f,h=17*(1-f)+2;
     poly(g,c,x-6,-h,x+2,-h,x+12,h,x+3,h);line(g,x-5,-h,x+4,h,white,2)
    }
    if(q.role==='voltaic'){
     for(const sign of [-1,1]){
      let y=0;
      for(let j=1;j<=8;j++){
       const Y=j===8?0:sign*(j%2?34+6*Math.sin(j+phase*6):17);
       line(g,n*(j-1)/8,y,n*j/8,Y,c,6);line(g,n*(j-1)/8,y,n*j/8,Y,white,2);y=Y
      }
     }
     star(g,n,0,22)
    }else star(g,n,0,6);
    break
   }
   case 'chain':{
    const links=Math.ceil(n/16);
    for(let j=0;j<links;j++){
     const x=(j+.5)*n/links;
     if(j%2)rod(x-11,0,x+11,0,4,'#8caeda');
     else{
      g.beginPath();g.ellipse(x,0,10,5,0,0,tau);
      g.strokeStyle=shade;g.lineWidth=7;g.stroke();
      g.strokeStyle=s.stage===2?c:'#849cc7';g.lineWidth=3.5;g.stroke();
      line(g,x-3,-5,x+3,-5,white,1.8)
     }
    }
    if(s.stage===2)for(const j of [-1,1])line(g,5,j*9,n,j*9,c+'88',2);
    break
   }
   case 'snow':{
    const h=11+3*(i%2);
    poly(g,c+'62',-54,0,n,-h,n+12,0,n,h);
    poly(g,'#6393e7',-11,0,9,-h,n+14,0,9,h);
    poly(g,c,-6,0,10,-h,n+14,0,10,5);poly(g,white,0,0,11,-7,n+12,0);
    star(g,-18,10-i*5,5);star(g,n,0,i%2?8:4);
    break
   }
   case 'tonfa':case 'scissor':{
    const side=(s.stage===2?(i?1:-1):s.stage?-1:1)*s.flip;
    g.scale(1,side);
    poly(g,c+'57',0,0,n-12,4,n-21,40,n*.56,29);
    rod(5,11,5,-7,7,gold);rod(-7,0,n-8,0,10,'#7a50ce');
    poly(g,shade,n-28,-8,n+7,-10,n+4,10,n-22,18,n-12,5,n-28,5);
    poly(g,c,n-25,-5,n+4,-7,n+2,8,n-17,14,n-8,3,n-24,3);
    bolt(n-12,-1);line(g,n-22,-5,n+1,-7,white,2);
    if(s.stage===2){star(g,n-2,6,9);line(g,12,0,n-16,0,white,3)}
    break
   }
   case 'sundial':case 'fall':{
    g.translate(n/2,0);g.rotate(-Math.PI/2);
    const fall=q.role==='fall',t=fall?0:1-ease(u/.45);
    circle(g,0,0,42,c+'24',true);circle(g,0,0,42,c,false,2);
    for(let j=0;j<12;j++){
     const a=j*tau/12,x=Math.cos(a),y=Math.sin(a);
     line(g,x*33,y*33,x*40,y*40,white,j%3?1.9:3.6)
    }
    if(!fall)line(g,0,0,31*Math.cos(13*u),31*Math.sin(13*u),white,3);
    for(const j of [-1,1]){
     rod(-30,j*62,30,j*62,6,'#be6e37');bolt(0,j*62);
     if(fall)for(let i=0;i<4;i++)line(g,j*5,36*i-54,j*(25+8*(i%2)),36*i-64,c,3)
    }
    g.globalAlpha*=fall?1-.72*sat((u-.65)*3):.56;
    g.translate(-(18+t*49)*(fall?0:1),0);
    poly(g,shade,-14,-61,18,-61,9,61,-14,61);
    poly(g,'#cd6529',-11,-58,15,-58,6,58,-11,58);
    poly(g,c,-10,-58,11,-58,3,58,-10,35);
    line(g,15,-58,6,58,white,4);bolt(-4,-41);bolt(-4,41);
    if(fall){star(g,9,0,17);arc(g,0,0,45,-.9,.9,white,3)}
    break
   }
   case 'skate':case 'cinders':{
    const skid=q.role==='skate';
    if(!skid)g.globalAlpha*=1-.71*sat((u-.77)*4);
    for(const j of [-1,1]){
     const y=j*11;
     line(g,0,y,n,y,'#df322d8b',14);line(g,5,y,n,y,c,5);line(g,8,y,n,y,gold,2);
     if(!skid)for(let i=0;i<7;i++){
      const v=calm?.5:(u*4+i*.37+j*.17)%1,h=j*(6+12*v),x=(i+.5)*n/7;
      poly(g,c,x-7,y,x-9,y+h,x,y+h*.42,x+2,y+h*.8,x+6,y);
      star(g,x-6,y+h,2+2*v,gold)
     }
    }
    if(skid){
     g.translate(n,0);g.scale(1,s.flip);
     poly(g,shade,-20,-21,-6,-21,1,-9,15,-6,21,7,-21,7);
     poly(g,c,-17,-18,-8,-18,-1,-6,14,-4,17,4,-17,4);
     line(g,-14,-3,-6,0,gold,4);
     for(const x of [-14,0,14])bolt(x,11,7);
     star(g,18,0,9)
    }
    break
   }
   case 'petal':{
    if(!q.scale)g.globalAlpha*=.78;
    const h=q.scale?12:9;
    poly(g,shade,-7,0,n*.59,-h-2,n+4,0,n*.59,h+2);
    poly(g,c,-5,0,n*.59,-h,n+2,0,n*.59,h);
    poly(g,'#ffe2b2',-5,0,n*.59,-h+3,n,0,n*.59,-2);
    line(g,-3,0,n*.67,0,white,2);
    star(g,n*.68,0,4,gold);
    if(q.scale)star(g,0,0,6);
    break
   }
  }
 }
 function toolDisk(g,s,q,k,c,u){
  const {line,circle,calm}=k,r=q.r/s.area;
  g.scale(s.area,s.area);
  const turn=calm?0:u*s.flip;
  switch(q.role){
   case 'spindle':{
    const h=s.stage===1?1.1:.87;
    circle(g,0,0,r,c+'2e',true);
    for(let i=0;i<3;i++){
     const a=i*tau/3+turn*14;
     arc(g,0,0,r-2,a,a+1.34,c,3.2);arc(g,0,0,r-8,a+.24,a+1.8,white,2)
    }
    g.scale(h,h);g.rotate(.23*Math.sin(turn*12));
    poly(g,shade,-33,-8,-15,-21,15,-21,33,-8,26,7,0,32,-26,7);
    poly(g,'#108e98',-28,-7,-14,-18,14,-18,28,-7,22,6,0,28,-22,6);
    poly(g,c,-28,-7,-14,-18,14,-18,28,-7);
    line(g,0,-28,0,-15,shade,10);line(g,0,-27,0,-16,gold,5);
    line(g,-28,-4,28,-4,shade,8);line(g,-28,-5,28,-5,white,4);
    for(let j=0;j<3;j++){
     const x=44*((u*9+j/3)%1)-22;
     line(g,x,2,x*.67,10,c,3)
    }
    star(g,0,25,6);break
   }
   case 'anchor':{
    g.rotate(s.a);
    if(s.stage===1){
     circle(g,0,0,r,c+'35',true);circle(g,0,0,r-1,c,false,3);
     for(let j=0;j<8;j++){
      const a=j*tau/8;arc(g,0,0,r-9,a,a+.42,white,2);
      star(g,Math.cos(a)*r,Math.sin(a)*r,4)
     }
    }else if(!s.stage)g.rotate(-.8*(1-u/.275)*s.flip);
    const size=s.stage===1?1:.72;g.scale(size,size);
    line(g,-28,0,26,0,shade,14);line(g,-28,0,26,0,'#5483be',9);line(g,-25,-2,25,-2,white,2);
    line(g,-15,-16,-15,16,shade,10);line(g,-15,-16,-15,16,c,5);
    circle(g,-29,0,8,shade,false,9);circle(g,-29,0,8,gold,false,4);
    for(const j of [-1,1]){
     g.save();g.scale(1,j);
     poly(g,shade,34,0,22,23,4,36,-8,37,-4,16,14,24,9,26,18,13,20,0);
     poly(g,c,30,0,21,21,4,33,-4,34,-2,20,9,23,4,27,18,17,22,0);
     line(g,27,3,19,19,white,2);g.restore()
    }
    star(g,20,0,9,gold);break
   }
   case 'bell':{
    g.rotate(Math.sin(turn*26)*.11);
    circle(g,0,0,r,c+'21',true);circle(g,0,-46,8,gold,false,5);
    poly(g,'#b470366e',-47,27,-35,-24,-20,-41,19,-41,35,-25,47,27);
    for(const j of [-1,1]){
     g.save();g.scale(j,1);
     poly(g,shade,0,-44,20,-44,38,-24,42,5,52,32,32,32,25,-22,0,-33);
     poly(g,c,0,-41,18,-41,35,-23,39,6,48,29,35,29,28,-22,0,-36);
     line(g,30,-22,37,-22,white,3);line(g,36,8,42,8,gold,4);
     g.restore()
    }
    line(g,-48,30,48,30,shade,13);line(g,-48,30,48,30,c,8);
    line(g,-44,28,44,28,white,2);star(g,0,32,10);break
   }
   case 'resonate':{
    const h=q.hole/s.area;
    circle(g,0,0,(r+h)/2,c+'2a',false,r-h);
    circle(g,0,0,r,c,false,3.5);circle(g,0,0,r-7,white,false,1.6);
    for(let j=0;j<12;j++){
     const a=j*tau/12+turn*.42;
     arc(g,0,0,r-14,a,a+.26,c,3);
     if(!(j%2))star(g,(r-6)*Math.cos(a),(r-6)*Math.sin(a),6)
    }
    break
   }
   case 'lotus':{
    const f=sat((u-.82)/.18),radius=r*(.68+f*.32);
    circle(g,0,0,r,c+'4a',true);circle(g,0,0,radius,c,false,3.6);
    g.rotate(s.a+turn*.65);
    for(let j=0;j<6;j++){
     g.rotate(tau/6);arc(g,0,0,radius-7,0,.77,white,2);
     star(g,radius,0,8);star(g,radius*.45,0,5,gold)
    }
    star(g,0,0,28-13*f,gold);star(g,0,0,17-8*f);break
   }
  }
 }
 function preview(g,run,t,k){
  const w=run.windup;
  if(!w||!colors[w.id])return;
  const u=sat(w.progress),spec=Stances.preview(run,w.id,u);
  if(!spec)return;
  const p=run.p,{line,circle,calm}=k,{reach,radius}=spec,c=colors[w.id];
  const width=Math.max(2,1.4/(k.scene.cam.s||1));
  g.save();
  if(!run.room.clear){g.beginPath();g.rect(L,T,R-L,B-T);g.clip()}
  g.translate(p.x,p.y);g.rotate(p.a);g.lineCap='round';
  g.globalAlpha*=.72+u*.14;
  if(w.id===6){
   circle(g,0,0,reach,'#07193198',false,width*1.95);
   circle(g,0,0,reach,c+'ad',false,width);
   arc(g,0,0,reach,-spec.half,spec.half,c,width+1);
   for(let i=0;i<spec.turns;i++){
    const b=i*tau/spec.turns+(calm?0:t*1.45);
    arc(g,0,0,reach-7,b-.62,b,white,width);
    star(g,Math.cos(b)*(reach-7),Math.sin(b)*(reach-7),5)
   }
  }else if(w.id===22){
   circle(g,reach,0,radius,c+'19',true);
   circle(g,reach,0,radius,'#07203c93',false,width*1.9);
   circle(g,reach,0,radius,c,false,width);
   for(let i=0;i<12;i++)arc(g,reach,0,spec.wave,i*tau/12,i*tau/12+.29,c+'db',width);
   line(g,20,0,reach-9,0,c+'b6',width);
   for(let i=0;i<4;i++){
    const dx=Math.cos(i*tau/4),dy=Math.sin(i*tau/4);
    line(g,reach+dx*5,dy*5,reach+dx*18,dy*18,white,width)
   }
  }else if(w.id===78){
   circle(g,0,0,spec.shell,c+'35',true);
   circle(g,0,0,reach,shade+'85',false,width*2);
   circle(g,0,0,reach,c,false,width);
   for(let i=0;i<spec.rings;i++){
    const a=i*tau/spec.rings;
    arc(g,0,0,reach-9,a-.36,a+.36,white,width+1);
    star(g,Math.cos(a)*reach,Math.sin(a)*reach,8)
   }
  }else if(w.id===81){
   line(g,16,0,reach,0,c+'ac',width);star(g,reach,0,9);
   circle(g,reach,0,radius,c+'18',true);circle(g,reach,0,radius,c,false,width);
   g.translate(reach,0);
   for(let j=0;j<spec.buds;j++){
    g.rotate(tau/spec.buds);
    poly(g,c,radius*.42,0,radius*.78,-6,radius,0,radius*.78,6);
    line(g,radius*.5,0,radius*.9,0,white,width*.8)
   }
  }else{
   line(g,0,0,reach,0,c+'19',radius*2);
   for(const sign of [-1,1]){
    line(g,0,sign*radius,reach,sign*radius,c+'e0',width);
    line(g,reach-17,sign*11,reach,0,white,width)
   }
   arc(g,reach,0,radius,-Math.PI/2,Math.PI/2,c,width);
   line(g,26,0,reach,0,c,width);
   if(w.id===74){
    for(let i=0;i<spec.teeth;i++){
     const x=20+(i+.3)*(reach-30)/spec.teeth;
     line(g,x-5,-radius,x+5,radius,white,width)
    }
    if(spec.boom)for(const j of [-1,1])line(g,0,spec.boom*j,reach,spec.boom*j,gold,width)
   }
   if(spec.boom)for(let i=0;i<12;i++)
    arc(g,spec.center??reach,0,spec.boom,i*tau/12,i*tau/12+.29,gold,width)
  }
  g.restore()
 }
 function field(g,run,t,k){
  if(!run.blades?.length)return;
  const crowded=run.blades.length>5||run.bullets.length>150;
  for(const s of run.blades){
   if(!s.stance||!s.parts?.length)continue;
   const c=s.echo?trace:colors[s.id],u=sat(s.progress);
   if(!c)continue;
   g.save();g.lineJoin='round';g.lineCap='round';
   g.globalAlpha*=s.echo?(crowded?.42:.64):crowded?.83:1;
   // Ripples and moving parts can pass in front of the grip, but keep the
   // small face legible at phone zoom. Leave coloured enemy shots on top.
   const workshop=s.id>=70&&s.id<=81;
   if(workshop||s.id===22||s.id===27||s.id===41||s.id===45||s.id===48||s.id===60||s.id===62||s.id===67){
    const size=Math.max(1,Math.min(2.1,.34/k.scene.cam.s)),x=s.o.x,y=s.o.y-10*size;
    g.beginPath();g.rect(x-720,y-720,1440,1440);g.moveTo(x+16*size,y);
    g.ellipse(x,y,16*size,14*size,0,0,tau);g.clip('evenodd')
   }
   if(s.id===48)inked(g,s,c,u,k);
   else for(let i=0;i<s.parts.length;i++){
    const q=s.parts[i];
    if(!(q.r>0))continue;
    g.save();g.translate(q.x,q.y);
    if(workshop&&q.shape==='line')toolLine(g,s,q,k,i,c,u);
    else if(workshop&&q.shape==='disk')toolDisk(g,s,q,k,c,u);
    else if(q.shape==='line')linePart(g,s,q,k,i,c,u);
    else if(q.shape==='disk')disk(g,s,q,k,i,c,u);
    else if(q.shape==='arc')sector(g,s,q,k,c,u);
    g.restore()
   }
   g.restore()
  }
 }
 return {hand,field,preview}
})();
