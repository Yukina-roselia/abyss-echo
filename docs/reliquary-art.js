'use strict';
// Local space points along the shot. Only the painted wake lies behind the
// projectile sprite. Bursts never need a live target or the equipped weapon.
const ReliquaryArt=(()=>{
 const signs=[-1,1],S=Math.sin,C=Math.cos,cyan='#79f7ff',warm='#ffbd57',rose='#ff94bc';
 const seasons=['#abf575','#ff945c','#ffd85b','#88dbff'],elements=['#ffe785','#a1ef78','#69dcff','#ff916f','#dfb086'];
 function wing({p,w},x,y,h,c){
  p(c,x,y,x-13,y-h,x-4,y-h,x+3,y-2);
  p(w,x,y,x-10,y-h+1,x-3,y-h*.6)
 }
 function cell({p},x,y,r,c){
  const h=r*.86;
  p(c,x-r,y,x-r*.5,y-h,x+r*.5,y-h,x+r,y,x+r*.5,y+h,x-r*.5,y+h)
 }
 function die({bx,w,i},x,y,n,c,z=1){
  const q=(x1,y1,a,b,color)=>bx(x+x1*z,y+y1*z,a*z,b*z,color);
  q(-11,-10,22,23,i);q(-9,-8,18,19,c);q(-9,-9,18,17,w);
  for(let j of signs){
   if(n>=2)q(5*j-1.5,-5*j-1.5,3.3,3.3,i);
   if(n>=4)q(5*j-1.5,5*j-1.5,3.3,3.3,i);
   if(n===6)q(5*j-1.5,-1.5,3.3,3.3,i)
  }
  if(n%2)q(-2,-2,4,4,n===1?'#bd185a':i)
 }
 function upright(g,f){
  const m=g.getTransform?.();
  g.rotate(m?-Math.atan2(m.b,m.a):-(f.a||0))
 }
 function leaf({p,l,w},x,y,n,c){
  p(c,x-n,y,x-n*.47,y-n*.78,x+n,y,x+n*.12,y+n*.58);
  l(x-n,y,x+n*.58,y-.5,w,1.6)
 }
 function feather({p,l,i},x,y,z,c){
  p(c,x,y,x-7*z,y-5*z,x-21*z,y-4*z,x-13*z,y,x-15*z,y+2*z,x-4*z,y+4*z);
  p(i,x-z,y,x-10*z,y-3*z,x-17*z,y-3*z,x-8*z,y+2*z);
  l(x+3*z,y+z,x-12*z,y-z,c,1.6)
 }
 function frost({l,w},x,y,h,c){
  l(x,y,x,y-h,c,3);l(x,y-h*.36,x,y-h,w,1.8);
  for(let j of signs)l(x,y-h*.51,x+h*.33*j,y-h*.81,c,2.6)
 }
 // One sprig develops into each season's silhouette. Draw from the branch
 // outwards so the pale detail stays visible over both basalt and snow.
 function sprig(k,n,x,y,h,c){
  const {p,l,bx,w}=k;
  if(n===1){
   p(c,x-h,y+5,x-h*.82,y-h*.42,x-3,y,x+h*.1,y-h*1.26,x+h*.6,y-4,x+h,y-h*.68,x+h*.76,y+4,x+4,y+h*.46);
   p(w,x-h*.42,y+3,x+2,y-h*.58,x+h*.3,y+4,x,y+h*.33)
  }else if(n===2){
   p(c,x-h,y-3,x-h*.5,y-4,x-h*.68,y-h*.72,x-3,y-h*.47,x+1,y-h*1.2,x+5,y-h*.44,x+h,y-h*.74,x+h*.7,y-4,x+h,y-2,x+1,y+h*.5);
   l(x,y+h*.76,x,y-h*.55,w,2);l(x-h*.52,y-3,x,y+3,w,1.6)
  }else if(n===3){
   frost(k,x,y+h*.38,1.48*h,c);
   for(let j of signs){l(x,y,x+j*h,y+2,w,2.6);bx(x+j*h*.7-1.5,y-3,3,7,c)}
  }else{
   l(x,y+h*.57,x,y-h*.72,c,3);
   for(let j of signs)leaf(k,x+j*h*.52,y+j*3,h*.57,c);
   bx(x-3,y-h,7,7,rose);bx(x-1,y-h,3,3,w)
  }
 }
 function fire(g,id,alt,u,c,k,f={}){
  if(id===48&&!alt)return false;
  const {l,p,bx,d,s,w,i,calm}=k;
  const t=calm?.44:u,v=1-(1-t)**3,x=9+24*v,h=4+9*v,z=1-t,q=f.power??1;
  switch(id){
   case 31:
    // Three lights slip through the neck of the flask.
    for(let j=-1;j<=1;j++){
     const a=x-j*j*9,b=j*(h+2);
     wing(k,a,b,5*S(t*10+j)+4,c);d(a,b,5,3,w)
    }
    bx(3,-2,7,4,c);break;
   case 32:
    for(let j=0;j<3;j++){
     const a=1+(3+6*v)*j,b=5+3*j;
     p(j===1?w:c,a,-b,a+5,-b+3,a+5,b-3,a,b,a+2,0)
    }
    for(let j of signs)l(x-4,0,x+7,j*h,c,3);break;
   case 33:
    for(let j=-2;j<3;j++){
     const y=j*h*.64,a=x+5-j*j*3;
     p(j%2?c:w,-1,0,a-7,y-4,a,y,a-4,y+4);
     l(0,0,a-7,y,'#d13458',1.5)
    }
    d(1,0,4,4,w);break;
   case 34:
    for(let j of signs){
     l(-3,j*7,x*.48,-j*h*.63,c,3);l(x*.48,-j*h*.63,x,j*7,w,2);
     bx(x-1,j*7-3,4,7,c)
    }
    d(x*.48,0,6,4,w);break;
   case 35:
    for(let j=0;j<5;j++){
     const a=j*.56-1.12,r=j%2?18:21;
     l(6+C(a)*r,S(a)*r,6+C(a)*25,S(a)*25,c,3)
    }
    g.translate(6,0);g.rotate(-1.12+2.24*v);
    p(w,-4,-2,20,-2,24,0,19,2,-4,2);d(0,0,5,5,c);break;
   case 36:
    for(let j of signs){
     const y=j*(17-13*v);
     p(c,-1,0,9,y,30,y+j*4,38,y-4*j,14,y*.61);
     for(let m=0;m<3;m++)p(w,12+7*m,y,17+7*m,y,14+7*m,y-6*j)
    }
    d(7,0,5,4,w);break;
   case 38:
    for(let j=-1;j<=1;j++){
     const y=j*8,a=x-10*j*j;
     cell(k,a,y,8,c);cell(k,a,y,5,i);bx(a-2,y-1,4,3,w)
    }break;
   case 39:
    for(let j=0;j<6;j++){
     const b=3+10*Math.abs(S(j*.88-v*4.5));
     bx(j*6,-b,4,b*2,j%2?c:cyan);bx(j*6,-b-4,4,2,w)
    }
    l(0,11,x+4,-10,w,2);break;
   case 40:
    for(let j of signs){
     const y=j*(12-10*v);
     p(j<0?c:rose,0,j*3,9,j*12,17,y,x+7,j*2,x-3,y+3*j,9,j*7);
     d(x+7,j*2,5,2,w)
    }break;
   case 42:{
    const a=-.38+.6*v;
    for(let j=0;j<3;j++){
     const m=a+2.094*j,n=m+2.094;
     l(18+C(m)*h,S(m)*h,18+C(n)*h,S(n)*h,c);
     s(18+C(m)*h,S(m)*h,4,w)
    }break
   }
   case 43:
    for(let j of signs){
     const y=j*h;
     p(c,0,0,x-8,y,x+8,y*1.3,x-1,y*.42,x+5,0,x-7,3*j);
     p(w,7,0,x-5,y*.91,x+5,y*1.28,x-7,y*.5);
     bx(x+6,y-2,4,5,w)
    }break;
   case 44:
    g.translate(x*.82,-7*S(t*3.14));g.rotate(t*1.52);
    die(k,0,0,f.face||1+Math.floor(v*4),c,.88);
    for(let j of signs)bx(13*j-2,3*j-2,4,5,c);break;
   case 46:
    for(let j of signs){
     const y=j*(14-11*v);
     p(c,-11,y*1.35,4,y-3,x*q+7,0,9,y+3);
     l(-5,y*1.27,x*q+3,0,w);
     if(q>.98)d(9+v*4,j*12,3,6,c)
    }
    d(x*q+6,0,9,3,w);break;
   case 47:
    if(alt){
     for(let j of signs){
      const y=j*(7+8*v);
      p(c,-5,j*3,x+2,y*.57,x+13,y,x-18,y*.77,-8,j*8);
      l(-6,j*4,x,y*.64,w,3);bx(x-5,y,7,4,w)
     }
     p(w,-2,-5,x-8,-4,x+11,0,x-8,4,-2,5)
    }else{
     p(c,-2,-4,10,-3,15,-8,12,-3,x+5,0,11,3,19,8,-1,4);
     bx(0,-2,4+16*z,4,w);bx(10+16*v,-6,6,2,w)
    }break;
   case 48:
    p(i,-3,-7,x-2,-11,x+10,-4,x*.4,2,x+2,12,x-18,8,0,3);
    p(c,-2,-6,x,-11,x-8,-5,5,-1,x,10,0,4);
    l(3,-3,x+8,-8,w,2);bx(x+2,8,4,4,c);break;
   case 49:
    if(alt){
     for(let j of signs){
      const a=7+29*z;
      p(c,a+7,j*15,a-9,j*8,a-7,-1,a-2,j*6,a+11,j*9);
      d(a+3,j*6,4,2,w)
     }
     d(8,0,6,7,i);s(7,0,4,w)
    }else{
     p(c,-6,0,8,-6,13,-14,17,-4,x+15,0,17,4,13,14,8,6);
     bx(2,-1.5,x+11,3,w);d(14,0,4,11,w)
    }break;
   case 51:{
    const a=22*S(7*t)*z;
    for(let j of signs){l(-4,j*10,a,0,c,3);bx(-5,j*10-2,6,5,w)}
    bx(a-3,-4,6,8,i);d(x,0,4+q*4,5,w);
    if(q>.99)for(let j of signs)l(11,j*7,x+9,j*4,c,2);break
   }
   case 52:
    for(let j=0;j<3;j++){
     const b=x-j*11,y=S(j+3*t)*6,r=6-j;
     bx(b-r,y-r+2,2*r,2*r-4,c);bx(b-r+2,y-r,2*r-4,2*r,c);
     bx(b-r+2,y-r+2,4,2,w)
    }break;
   case 53:
    for(let j of signs){
     const y=h*j;
     p(c,1,0,x+10,y,x+11,y*.63,9,0);bx(x-2,y*.8-2,3,5,w)
    }
    bx(0,-3,11,6,c);bx(8,-1,x,2,w);break;
   case 55:
    for(let j=0;j<5;j++){
     const y=7*S(v*4-j*1.5);
     l(j*7,y,j*7+7,7*S(v*4-j*1.5-1.5),c,3)
    }
    bx(x-2,-11,4,23,i);bx(x-3,-9,6,6,rose);bx(x-3,-3,6,6,w);break;
   case 56:
    for(let j of signs)for(let m=0;m<3;m++){
     const a=m*8+v*8,y=j*(6+m*3*v);
     p(m%2?w:c,a,2*j,a+1,y,a+10,y+2*j,a+7,2*j)
    }
    bx(x,-3,8,6,w);break;
   case 57:
    g.translate(6,0);g.rotate(.43*S(7*t));
    p(c,0,-6,14,-7,23,-13,23,13,14,7,0,6);
    bx(17,-10,3,20,w);bx(24,-3,7,6,w);
    for(let j of signs)l(x+1,j*6,x+7,j*10,f.third?cyan:c,3);break;
   case 59:
    for(let j=-1;j<=1;j++){
     const y=j*12*v,a=x-j*j*8;
     l(0,0,a,y,c,3);
     p(j?w:warm,a-4,y,a+4,y-5,a+9,y-4,a+4,y,a+8,y+5,a+2,y+4)
    }break;
   case 61:
    for(let j=-2;j<=2;j++){
     const a=x+5*S(j*5),y=j*h*.52;
     l(a*.26,y*.26,a-3,y,j%2?c:w,2.7);
     bx(a,y-2,5,4,c)
    }
    if(f.third)frost(k,18,9,18,w);break;
   case 63:
    for(let j=0;j<6;j++){
     const a=3+5*j,b=3+Math.abs(2-j)*v*4;
     bx(a,-b,3,2*b,j%2?w:c);bx(a,b+4,2,3,c)
    }break;
   case 64:
    for(let j=0;j<3;j++)for(let m=-1;m<=1;m++){
     const a=j*(8+3*v),b=m*(8+3*v);
     bx(a,b-4,8,8,(j+m)%2?i:c)
    }
    l(0,0,x*.66,0,w,3);l(x*.66,0,x*.66,-h,w,3);d(x*.66,-h,5,3,w);break;
   case 65:
    if(!f.echo)c=seasons[f.season||0];
    l(-2,0,x,0,c,3);leaf(k,x*.35,-4,7,c);
    sprig(k,f.season??0,x,0,7+6*v,c);break;
   case 66:
    p(i,0,0,x*.65,-h-4,x*.6,-6,x+6,1,x*.44,7,x*.24,15);
    for(let m=0;m<3;m++)feather(k,x-m*6,9-m*(6+4*v),.93-m*.1,m===1?w:c);
    d(x+2,3,5,2,rose);break;
   case 68:
    if(!f.echo)c=elements[f.element||0];
    g.translate(15,0);g.rotate(v*.78);
    for(let j of signs){
     p(c,j*21,0,0,6*j,-2,j*3,j*7,0,0,-6*j);
     bx(-3,12*j-2,6,4,w)
    }
    d(0,0,6,8,i);d(0,0,3,5,w);break;
   case 69:
    for(let j=0;j<4;j++)bx(4+j*8,6,5,9,j%2?c:w);
    bx(-5,6,x+11,3,c);bx(5,1,x,4,w);
    for(let j=0;j<3;j++){
     const a=5+4*j-8*t,b=-5-j*h*.55;
     bx(a-4,b,10,7,cyan);bx(a-2,b-2,8,6,w)
    }break;
   default:return false
  }
  return true
 }
 function flight(g,id,alt,u,c,k,b={}){
  if(id===48&&!alt)return false;
  const {l,p,bx,d,s,w,i,calm}=k;
  const t=calm?.15:u,a=t*19,z=S(a),q=b.charge??b.power??1;
  switch(id){
   case 31:
    for(let j of signs)wing(k,-5,0,j*(9+6*S(t*33+(b.turn||0))),c);
    for(let j=0;j<3;j++)d(-19-j*8,S(a-j)*5,3-j*.6,3,j%2?w:c);break;
   case 32:
    for(let j of signs){
     const y=j*(8+z*2);
     l(-18,y,-29,y,c,2.4);l(-29,y,-37,y*.43,c,2.4);
     l(-37,y*.43,-31,y*.15,w,2.3)
    }break;
   case 33:
    for(let j of signs){
     const y=j*(b.back?4:11)+4*z;
     p(b.folded?w:c,-8,j*3,-26,y,-43,y+S(a+2)*6,-38,y-3*j,-25,y-4*j);
     if(b.back)l(-31,y,-21,j*4,w,2)
    }
    if(b.back&&!b.folded)for(let j of signs)l(10,0,4,j*9,w,2.3);break;
   case 34:
    for(let j=0;j<7;j++){
     const x=-10-j*6,y=S(a-j*1.6)*4;
     bx(x-5,y-1,j%2?6:4,j%2?3:6,j%2?c:w)
    }break;
   case 35:{
    const dir=b.stopper?1:-1;
    for(let j=0;j<6;j++){
     const x=-17-(j*6+t*75%6),h=(j%2?4:8)*dir;
     bx(x,Math.min(0,h),2.5,Math.abs(h),b.stopper?cyan:c)
    }
    l(-19,0,-19+14*C(a),-14*dir*z,w,2.5);break
   }
   case 36:
    for(let j=0;j<3;j++){
     const x=-19-10*j,y=S(a+j*2)*7;
     p(j===1?w:c,x-7,y-4,x,y-5,x+4,y+3,x-3,y+4);
     l(x-3,y-1,x+1,y,i)
    }
    if(b.fragment)d(-9,0,4,10,rose);break;
   case 38:
    for(let j=0;j<3;j++){
     const x=-16-j*10,y=(j%2?1:-1)*(3+3*z);
     cell(k,x,y,6-j,c);cell(k,x,y,4-j,i)
    }break;
   case 39:
    for(let j=0;j<7;j++){
     const h=2+8*Math.abs(S(a-j*.71));
     bx(-14-j*4,-h,2.6,h*2,j%3?c:cyan)
    }break;
   case 40:{
    const dir=b.mirror>0?1:-1;
    for(let j=0;j<3;j++){
     const x=-27-j*9,y=(j*3+4+z*3)*dir;
     p(j===0?w:dir>0?rose:c,x-7,y,x+3,y-4,x+7,y,x-2,y+3);
     l(x+2,y,x-5,y,c)
    }break
   }
   case 42:{
    let x=-7,y=0;
    for(let j=1;j<=3;j++){
     const h=S(a*.45-j*2)*9;
     l(x,y,-j*14,h,c,1.6);x=-j*14;y=h;d(x,y,3,4,w)
    }break
   }
   case 43:{
    const y=S(t*13)*8;
    p(c,-8,-9,-31,y-5,-51,y-15,-46,y-4,-40,y,-47,y+4,-53,y+16,-30,y+4,-8,8);
    p(w,-8,4,-28,y,-46,y+9,-29,y+4);
    l(-30,y,-47,y-10,w,2.5);
    for(let j=0;j<3;j++)bx(-19-9*j,y-14+S(a+j)*4,4,4,cyan);break
   }
   case 44:
    if((b.face||1)%2){
     p(c,-8,1,-26,8,-24,2,-45,4,-18,-9,-20,-2);
     l(-11,-2,-23,2,w,2)
    }else for(let j of signs){
     const h=j*(6+z*3);
     p(b.repeat?w:warm,-10,0,-18,h,-37,h*1.47,-30,h*.42,-41,h*.36,-23,0)
    }
    for(let j=0;j<(b.face||1);j++)bx(-19-j*5,S(a-j)*3,3,3,w);break;
   case 46:
    for(let j of signs){
     const y=j*(5+3*q+z*1.6);
     l(-19,y,-34-q*19,y*.39,c,2.4);
     if(q>=.99){
      const x=-28-(t*98%19);
      l(x,0,x-8,y*1.49,w,2.4);d(x-7,y*1.49,4,3,c)
     }
    }break;
   case 47:
    if(alt){
     for(let j of signs){
      const y=j*(7+z*4),h=b.vent?57:41;
      p(c,-11,j*3,-28,y*1.5,-h,y,-35,j*3,-49,j,-24,0);
      l(-21,y*.73,-h+4,y,b.vent?w:warm,3)
     }
     if(b.vent)bx(-59,-2,46,4,w)
    }else{
     for(let j=0;j<3;j++)bx(-22-6*j,S(t*31-j)*4-1,7-j,3,j?c:w)
    }break;
   case 48:
    for(let j of signs){
     const y=j*(10+5*S(a*.9));
     p(c,-9,j*4,-21,y,-39,y*1.5,-27,y*.36,-48,y*.57);
     l(-13,j*4,-30,y,i,3);bx(-44,y-2,4,3,b.foldedInk?w:c)
    }break;
   case 49:
    if(alt){
     for(let j of signs)for(let m=0;m<3;m++){
      const h=1-((t*2+m/3)%1);
      d(-14-h*29,j*h*(9+10*q),3+h*2,5-h*2,m===2?w:c)
     }
    }else{
     p(c,-12,-2,-34,-5,-57,0,-36,5,-15,2);d(-32,0,22,2,w);
     d(-23-t*188%31,0,3,7,c)
    }break;
   case 51:
    for(let j=0;j<4;j++){
     const x=-11-j*7,y=S(t*31+j*2)*5*q;
     l(x,y,x-7,S(t*31+(j+1)*2)*5*q,j%2?c:w,2.7)
    }
    if(q>.99)for(let j of signs)l(-32,j*7,-9,j*6,c,2);break;
   case 52:
    for(let j=0;j<3;j++){
     const x=-14-j*10,y=S(a*.58-j*3)*7,r=2+(b.r||6)*.26-j*.63;
     d(x,y,r+1,r+1,c);bx(x-r*.5,y-r*.5,2,2,w)
    }break;
   case 53:
    p(c,-19,0,-48,-5-z*4,-43,0,-51,5-z*3);
    bx(-38,-1,22,2,w);
    for(let j=0;j<3;j++)d(-29-j*8,S(a+j*4)*8,2,3,w);break;
   case 55:{
    let y=0;
    for(let j=0;j<6;j++){
     const m=S(a-j)*5;
     l(-17-j*6,y,-23-j*6,m,j%2?c:w,2.6);y=m
    }
    bx(-35,y-3,6,7,rose);break
   }
   case 56:
    for(let j=0;j<4;j++){
     const x=-14-j*6,y=S(a-j)*4;
     l(x,y,x-7,S(a-j-1)*4,j%2?warm:c,3)
    }
    s(-39,S(a-4)*4,5+z*2,w);break;
   case 57:
    for(let j of signs)for(let m=0;m<3;m++){
     const y=j*((b.r||14)+5*S(a-m*2)),x=-7-m*12;
     l(x,y,x-8,y*.61,b.third?cyan:c,3);bx(x-7,y-2,4,4,w)
    }break;
   case 59:
    for(let j=-1;j<2;j++){
     const x=-31-5*C(a+j),y=8*j+3*z;
     p(j===0?w:j<0?warm:c,-12,j,x,y-3,x-11,y+1,x,y+4);
     bx(x-16,y,4,3,w)
    }break;
   case 61:
    if(b.third){
     for(let j of signs)frost(k,-24+z*4,j*2,(14+3*z)*j,c)
    }else for(let j=0;j<4;j++){
     const x=-15-7*j,y=S(a*.89-j)*6;
     d(x,y,7-j,3,j%2?c:w)
    }break;
   case 63:
    for(let j=0;j<8;j++){
     const y=S(a-j*1.84)*(5+j*1.2);
     bx(-8-j*5,y-1,6-j*.34,j%2?4:3,j%3?c:w)
    }break;
   case 64:{
    const m=b.piece||0;
    for(let j=0;j<4;j++){
     const x=-18-j*9-(t*88%9),y=m===2&&j>1?-13:m===0?j%2*7-3:0;
     bx(x,y-4,8,8,j%2?i:c);bx(x,y+3,8,2,w)
    }
    if(m===1)for(let j of signs)bx(-51,j*7,39,2,c);break
   }
   case 65:{
    const m=b.season||0;
    if(!b.echo)c=seasons[m];
    if(!m){leaf(k,-24,5*z,8,c);leaf(k,-37,-6*z,5,rose)}
    else if(m===1)p(c,-5,-4,-27,12*z,-40,4,-32,-1,-49,-7,-17,-8);
    else if(m===2){g.translate(-29,4*z);g.rotate(a*.55);sprig(k,m,0,0,8,c)}
    else for(let j of signs)frost(k,-27+z*5,j*2,11*j,c);
    break
   }
   case 66:
    for(let j of signs){
     const h=j*(13+7*S(a+(b.wing||0)));
     p(c,-2,j*3,-11,h*.81,-29,h,-18,h*.51,-32,h*.6,-22,j*3);
     p(i,-4,j*4,-13,h*.7,-23,h*.85,-14,h*.4,-25,h*.52)
    }
    feather(k,-23,5*z,.71,c);break;
   case 68:
    if(!b.echo)c=elements[b.element||0];
    for(let j=0;j<3;j++){
     const x=-18-j*11,y=S(a*.6+2*j)*6;
     switch(b.element||0){
      case 0:d(x,y,6,7,c);d(x,y,3,3,i);break;
      case 1:leaf(k,x,y,6,c);break;
      case 2:l(x-5,y-3,x,y+2,c,3);l(x,y+2,x+5,y-3,w);break;
      case 3:p(c,x-7,y-4,x+7,y,x-6,y+5,x-2,y);break;
      case 4:bx(x-4,y-4,8,8,c);bx(x-3,y-3,6,2,w)
     }
    }break;
   case 69:
    for(let j=0;j<4;j++)bx(-15-12*j-t*180%12,8,4,11,'#ce915b');
    bx(-61,10,78,3,w);bx(-61,16,78,2,c);
    if(!b.car||b.car===3)for(let j=0;j<3;j++){
     const x=-14-13*j,y=-21+5*S(t*12-j);
     bx(x-6,y-2,12,8,b.car?cyan:'#bdd2de');bx(x-4,y-4,9,5,w)
    }break;
   default:return false
  }
  return true
 }
 // Characters in the five-element seal are strokes, independent of device fonts.
 function seal({l,bx,w},m,c){
  const path=(x,y,u,v)=>l(x,y,u,v,c,3);
  if(!m){
   path(-10,-3,0,-11);path(0,-11,10,-3);
   for(let j of signs)path(6*j,3,4*j,6);
   path(-5,-4,5,-4);path(-9,9,9,9)
  }else if(m===1){
   for(let j of signs)path(0,-1,9*j,8)
  }else if(m===2){
   path(-10,-3,-4,-3);path(-4,-3,-10,6);
   path(0,-4,10,7);path(4,-1,10,-7);path(-4,8,1,9)
  }else if(m===3){
   for(let j of signs){path(5*j,-2,8*j,-6);path(0,0,9*j,9)}
  }else path(-10,9,10,9);
  if(m!==3)path(0,m?-10:-4,0,9);
  else path(0,0,0,-10);
  if(!m||m===1||m===4)path(-8,m?-2:0,8,m?-2:0);
  bx(-1,-1,2,2,w)
 }
 function hit(g,id,alt,u,c,k,f={}){
  if(id===48&&!alt)return false;
  const {l,p,bx,d,s,w,i,calm}=k,t=calm?.44:u,v=1-(1-t)**3,z=1-t,x=8+17*v,h=6+13*v,q=f.power??1;
  switch(id){
   case 31:
    for(let j=-1;j<=1;j++){
     const a=5+j*(7+14*v),b=-8-j*6-h*.69;
     wing(k,a,b,S(t*9+j)*7,c);d(a,b,4,4,w);bx(a-4,b+9,3,4,c)
    }break;
   case 32:
    // Two approaching shock fronts punch through the target.
    for(let m=0;m<2;m++)for(let j of signs){
     const a=x-m*14;
     p(m?w:c,a-11,j*(h+4),a+4,0,a-2,0,a-5,j*5,a-17,j*h);
     bx(a-22,j*(h-2),7,3,c)
    }break;
   case 33:
    for(let j of signs){
     const a=x*(f.back?-1:1);
     p(c,-4,0,a,j*h,-5,j*(h-4),-11,j*6);
     p(w,-4,0,a,j*h,-5,j*h*.48);
     d(a+5,j*h,4,2,c)
    }
    bx(-6,-4,8,8,'#c62f57');bx(-4,-2,4,4,w);break;
   case 34:
    for(let j of signs){
     const a=20-14*v;
     l(-x,j*h,x,-j*h,c,3);l(-a,j*h*.78,a,-j*h*.78,w,1.8);
     d(-x,j*h,5,4,c);bx(x-3,-j*h-4,5,8,w)
    }break;
   case 35:{
    g.rotate(-(f.stopper?4.8:1.7)*v);
    for(let j=0;j<7;j++){
     const a=j*.42-1.3,r=j%2?22:17;
     l(r*C(a),r*S(a),26*C(a),26*S(a),f.stopper?cyan:c,3)
    }
    p(w,-6,0,17,-3,26,0,17,3);l(0,0,0,-15,c,3);d(0,0,5,5,w);break
   }
   case 36:
    for(let j of signs){
     const y=j*(5+19*z*z);
     p(c,-18,y+8*j,-9,y,8,y+3*j,23,y-3*j,11,y+7*j,-8,y+12*j);
     for(let n=-1;n<=1;n++)p(w,10*n-6,y+3*j,10*n+1,y+3*j,10*n-2,y-5*j)
    }
    d(0,0,4,6,rose);break;
   case 38:
    for(let j=-1;j<2;j++){
     const a=j*h,b=j?6:-h*.53;
     cell(k,a,b,11,c);cell(k,a,b,8,i);
     bx(a-3,b-5,6,10,c);bx(a-3,b-1,6,3,i);
     for(let m of signs)d(a+5*m,b-3,4,3,w)
    }break;
   case 39:
    for(let j of signs){
     const b=j*h;
     bx(b-4,-x,3,x+7,c);bx(b-10,3,8,6,w);bx(b,-x,9,4,c);
     bx(b+7,-x,3,x,c);bx(b+2,-3,7,6,w)
    }
    for(let m=0;m<4;m++)bx(5*m-9,12,3,8+5*C(t*9+m),cyan);break;
   case 40:
    for(let j of signs){
     const y=j*h;
     p(j<0?c:rose,-x,y*.43,0,y*1.4,x,0,-4,y*.72);
     l(-x,y*.43,0,y*1.4,w,2);
     d(j*x,-j*6,4,8,c)
    }break;
   case 42:
    g.rotate(t*.67);
    for(let j=0;j<5;j++){
     const a=j*2.513,m=a+2.513;
     l(x*C(a),x*S(a),x*C(m),x*S(m),c,2);
     s(x*C(a),x*S(a),5,w)
    }break;
   case 43:
    for(let j of signs){
     const y=j*h*1.36;
     p(c,-9,0,-6,y,4,y*1.33,19,y*1.08,12,y*.54,10,y,4,y*.92,-1,y*.47,7,0);
     p(w,-5,j*5,-4,y,4,y*1.3,0,y*.88);
     bx(22,y*.86,5,6,w);bx(17,y*.47,4,4,c)
    }break;
   case 44:{
    const n=f.face||5;
    upright(g,f);
    for(let j of signs){
     if(n%2){
      p(c,-5,5,7*j,-h,10*j,-8,x*j,-22,13*j,0,10*j,-3);
      l(j*8,-2,j*x,-22,w)
     }else{
      p(warm,j*3,2,j*13,-h,j*13,-3,j*27,-14,j*x,5,j*17,12);
      d(j*x,0,5,7,w)
     }
    }
    die(k,9,-9-v*11,n,n===6?warm:c,1.08+.18*S(t*3.14));break
   }
   case 46:
    for(let j of signs){
     const y=j*(9+17*v)*(.58+.42*q);
     p(c,-10,1,-12,y*.56,-2,y,0,y*.4,14,y*.88,7,y*.29,16,2);
     p(w,-9,0,-9,y*.54,-3,y*.86,-6,y*.3);
     if(q>.98)d(14,y*.92,4,8,w)
    }break;
   case 47:
    if(!alt){
     p(c,-9,-5,5,-5,x,-14,x-7,-2,x+7,0,x-1,6,1,3,-3,9);
     bx(-6,-2,x+5,4,w);bx(12,-h,6,4,warm)
    }else{
     for(let j of signs){
      const y=j*h;
      p(c,-10,0,4,y,11,4*j,22,y+6*j,19,2*j,x+12,3*j,15,0);
      l(-2,0,6,y,w,3);l(12,0,23,y,warm,4);
      if(f.vent)bx(-19,y-1,47,3,w)
     }
    }break;
   case 48:
    g.rotate(.25-.8*t);
    p(c,-26,-10,-6,-7,11,-19,28,-h,10,-3,x,3,-4,10,-24,16,-5,0);
    p(i,-17,-7,-5,-4,x,-15,3,0,16,3,-18,13,-2,0);
    l(-9,8,14,-8,w,2);bx(x,6,7,7,'#ed4652');bx(x+2,8,3,3,w);break;
   case 49:
    if(alt){
     for(let j of signs){
      const y=j*(5+20*z);
      p(c,-x*j,0,-13*j,y,7*j,y*.8,x*j,-1,15*j,y*.4,0,y*.53,-9*j,y*.56);
      d(-8*j,y,4,5,w)
     }
     d(0,0,6+6*v,10,i);s(0,0,5+4*v,c)
    }else{
     p(c,-18,0,-8,-5,x+13,0,-8,5);
     for(let j of signs){
      p(c,-15,0,-6,h*1.4*j,0,2*j,10,h*.64*j,8,0);
      l(-6,0,-6,h*j,w,3)
     }
     bx(-12,-2,46,4,w)
    }break;
   case 51:
    for(let j of signs){
     l(-17,j*h*.54,0,0,c,3);l(0,0,x,j*(h+3)*q,w,2.7);
     for(let m=0;m<2;m++)bx((x-12*m)*j,-7-v*(8+7*m),6,5,m?c:w)
    }
    d(-2,0,6,6,w);break;
   case 52:
    for(let m=0;m<5;m++){
     const a=x*C(2*m),y=x*S(2*m)-7*v,r=m%2?7:5;
     bx(a-r,y-r,2*r,2*r,c);bx(a-r+2,y-r+2,2*r-4,2*r-4,i);
     bx(a-r+1,y-r+1,r,3,w)
    }break;
   case 53:
    upright(g,f);
    p(c,-14,4,-8,-x-3,8,-x-3,14,4,3,0,0,-x,-3,0);
    bx(-10,-x-5,20,4,w);bx(-6,-x,12,12,c);bx(-3,-x,6,10,w);
    for(let j of signs)l(9*j,-x+6,24*j,-x-3,c,3);break;
   case 55:
    for(let j of signs){
     const y=j*(4+18*z*z);
     l(-28,y,-1,y,c,4);l(-1,y,6,y-j*6,w,3);
     p(rose,6,y-j*6,10,y-j*9,1,y-j*6,2,y-j*2);
     bx(-19,y-2,4,6,w)
    }
    p(w,10,-19,2,2,8,1,3,18,18,-4,9,-3);break;
   case 56:
    for(let j of signs)for(let m=0;m<3;m++){
     const a=m*11-14,y=j*(h+m*3);
     p(c,a,y*.48,a+2,y,a+8,y+4*j,a+10,y*.64);
     l(a+2,y,a+6,y+3*j,w)
    }
    d(0,0,9,13,warm);break;
   case 57:
    for(let j of signs){
     const a=j*h;
     bx(a-5,-20,10,24,f.third?cyan:c);bx(a-3,-17,6,12,i);
     bx(a-3,-12,7,2,w);bx(a-1,4,2,4,w);
     p(w,a,6,a+5,17,a,14,a-4,18)
    }
    l(-h,-19,h,-19,c,2);break;
   case 59:
    g.rotate(t*.67);
    for(let m=0;m<5;m++){
     g.rotate(1.256637);
     p(m%2?rose:c,4,0,x-8,-8,x+3,-6,x,0,x+4,5,x-7,7);
     d(x-8,0,6,3,w)
    }
    d(0,0,6,6,warm);break;
   case 61:
    for(let m=-1;m<=1;m++){
     const y=m*h,a=4+m*m*7;
     if(f.third){
      p(c,a-8,y,a,y-12,a+9,y,a+4,y+10,a-5,y+8);
      l(a-5,y,a,y-9,w,3);bx(a,y-4,3,13,w)
     }else{
      d(a+6*v,y,8,4,c);d(a+14*v,y*1.3,4,3,w)
     }
    }break;
   case 63:
    for(let j=0;j<7;j++){
     const y=j*7-21,r=7+Math.abs(j-3)*v*6,a=S(t*8+j)*4;
     bx(-r+a,y,r*2,4,j%2?c:w);bx(r+5+a,y,3,3,c)
    }break;
   case 64:{
    const m=f.piece||0;
    for(let j of signs){
     bx(-x,10*j,x*2,4,c);
     bx(x*j-3,m===2?-6:-10,5,m===2?16:20,w);
     if(m===1)for(let n=0;n<2;n++)bx(j*x*.53+n*6,-16,4,7,c)
    }
    if(m===2){l(-8,7,-8,-18,c,4);l(-8,-18,11,-18,c,4);d(12,-18,6,5,w)}
    else if(!m)for(let j of signs)d(6*j,0,5,7,c);break
   }
   case 65:{
    const m=f.season||0;
    if(!f.echo)c=seasons[m];
    upright(g,f);g.translate(8,-8-v*6);
    if(!m){
     l(-15,26,4,5,c,4);leaf(k,-11,11,10,c);leaf(k,-2,19,8,c)
    }else if(m===1){
     for(let j of signs)d(15*j,-10*v,4,10,c)
    }else if(m===2){
     g.rotate(.21-.64*v);leaf(k,-16,-8+17*v,7,c);leaf(k,8,15*v,5,warm)
    }else frost(k,-12,14,23,c);
    sprig(k,m,0,0,12+6*v,c);break
   }
   case 66:
    for(let j=0;j<4;j++){
     const y=(j-1.5)*(.68*h);
     feather(k,(j%2?1:-1)*v*10+15,y,1.29,j===2?w:c)
    }
    for(let j of signs)l(-11,j*h,13,-j*h,rose,2);break;
   case 68:
    upright(g,f);g.translate(5,-h);
    if(!f.echo)c=elements[f.element||0];
    bx(-13,-12,26,24,'#10152ca6');
    for(let j of signs){
     l(j*14,-7,j*14,11,c,2);l(j*14,j*12,j*4,j*12,c,3)
    }
    seal(k,f.element||0,w);break;
   case 69:
    if(f.car===3){
     for(let j=0;j<5;j++){
      const a=j*9-18,y=-h+S(4*j+t*7)*10;
      bx(a-6,y,13,10,cyan);bx(a-4,y-3,11,7,w)
     }
    }else{
     for(let j of signs){
      const y=j*h;
      p(c,-22,3*j,-7,y,5,y+6*j,x,y*.59,-4,y*.6,-10,3*j);
      l(-17,j*5,-5,y,w,3);bx(x-1,y*.67,8,4,w);
      bx(4,y+6*j,5,4,c)
     }
     bx(-13,-3,30,6,i);bx(-9,-2,24,3,w)
    }break;
   default:return false
  }
  return true
 }
 return {fire,flight,hit}
})();
