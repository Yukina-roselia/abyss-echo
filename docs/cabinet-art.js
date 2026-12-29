'use strict';
// Local +x follows the shot. The original missile or encounter field owns
// the damage silhouette. Only animate the release, wake and contact here.
const CabinetArt=(()=>{
 const pair=[-1,1],tri=[-1,0,1],sin=Math.sin,pi=Math.PI;
 const gold='#ffcf58',sky='#76eaff',fireRed='#ff6537',rose='#ff85bc',mint='#8ffad1',blue='#538eff',lilac='#b993ff';
 function path(g,c,w,...v){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(v[0],v[1]);
  for(let j=2;j<v.length;j+=2)g.lineTo(v[j],v[j+1]);
  g.stroke()
 }
 function cell(k,x,y,c){
  k.p(c,x-7,y-4,x,y-8,x+7,y-4,x+7,y+4,x,y+8,x-7,y+4);
  k.d(x,y,5,5,'#a35c1d');k.bx(x-4,y-4,4,3,k.w)
 }
 function paw(k,x,y,c){
  k.p(c,x-5,y+1,x-2,y-5,x+3,y-4,x+4,y+1,x+1,y+5,x-4,y+5);
  for(const a of tri)k.bx(x+5-2*Math.abs(a),y+6*a-2,4,4,c)
 }
 function note(k,x,y,c){
  k.bx(x-5,y,8,5,c);k.bx(x+1,y-11,3,14,c);k.l(x+3,y-10,x+9,y-7,c,3)
 }
 function gem(k,x,y,r,c){
  k.d(x,y,r,r*.6,c);k.d(x,y,r*.49,r*.31,k.w)
 }
 function leaf(k,x,y,a,c){
  k.p(c,x,y,x+5,y-a*7,x+16,y-a*10,x+11,y-a*2);
  k.l(x+2,y-a,x+10,y-a*6,k.w)
 }
 function turf(k,x,y,c){
  k.p('#9f4927',x-11,y+4,x-7,y-9,x+5,y-11,x+11,y-3,x+10,y+6,x-6,y+7);
  k.p(c,x-11,y+4,x-7,y-9,x+5,y-11,x+11,y-3,x+1,y-4,x-1,y+1);
  k.bx(x-6,y-8,8,3,k.w)
 }
 function aurora(k,x,y,t,c,n){
  for(let j=0;j<n;j++){
   const h=9+6*sin(t+j*.86),m=x+j*7,v=y+5*sin(t+j*.71);
   k.p(j%2?lilac+'b3':c+'ab',m,v-h,m+7,v-h-5,m+7,v+5,m,v+8);
   k.bx(m,v+3,7,3,j%2?mint:k.w)
  }
 }
 function fire(g,id,alt,u,c,k,f={}){
  if(k.calm)u=.43;
  const {l,p,bx:B,d,s,w,i}=k,q=f.power??1,F=q>=.99,t=f.third,h=sin(pi*u),x=8+24*u,y=6+10*h;
  switch(id){
   case 82: // Three short puffs, the last one overtakes the first two.
    for(const j of tri){
     const a=x+9*j+(j===1?7*u:0),b=5+j*2+h*3;
     p(c,a-6,-b,a+2,-b+1,a+6,0,a+2,b-1,a-6,b,a+1,0);B(a-2,-2,6,4,w)
    }break;
   case 83:
    path(g,c,4,-5,11,6,8,x,1-y,x+14,-y);turf(k,x,-y,c);
    B(x-12,3,6,4,gold);d(x+10,7,4,5,c);break;
   case 84:
    for(const a of pair){
     const b=a*(7+q*9);
     p(c,-5,b,1,b*1.35,x+q*10,0,6,b*.43);
     l(-3,b,x+q*10,0,w);if(F)leaf(k,1-x*.55,b,a,gold)
    }break;
   case 85:
    p(fireRed,0,5,11,-4,5,-10,x,-6,x+12,0,x,8,14,5,16,11);
    p(gold,1,3,16,-4,x+7,0,13,6);B(x,-2,6,4,w);
    d(x+3,-y,3,6,c);d(x-7,y,4,5,'#8863b9');break;
   case 86:
    l(-8,0,x+6,0,c,6);B(x-1,-5,6,10,w);
    for(const a of pair){B(x+5,a*y-2,6,5,sky);B(x-5,a*(y+3)-2,4,3,c)}
    break;
   case 87:
    for(const a of pair){
     p(gold,-4,0,9,a*12,x+10,a*y,16,0);l(9,a*12,x+10,a*y,w)
    }
    B(x-3,-8,10,16,c);B(x,-6,4,7,i);B(-7,-2,21,4,mint);break;
   case 88:
    for(const a of pair)cell(k,x*.6,a*7,c);
    cell(k,x+7,0,gold);B(1,0,5,y, gold);break;
   case 89:
    for(const j of tri){
     const n=x-j*j*11;
     B(n-10,j*10-4,17,8,'#ce5735');B(n-10,j*10-4,14,4,c);B(n+5,j*10-4,3,5,w)
    }break;
   case 90:
    for(const a of pair){
     const v=a*y;
     p(sky,0,0,x-7,v,x+7,v+4*a,x,v*.5,13,0);
     d(x+5,v,6,4,a>0?c:gold);B(x+13,v-2,4,4,w)
    }break;
   case 91:
    for(const a of pair){
     const b=a*y;
     path(g,a>0?sky:'#ff7772',5,0,b*.55,x,b,x+5,b,x+5,b*.5);
     B(x+2,b*.5-2,7,4,w);if(a>0)B(x+4,b*.5-4,3,8,w)
    }break;
   case 92:
    for(const a of pair){
     const b=a*(6+12*q);
     l(-3,b,x,0,i,5);l(-3,b,x,0,c,3);
     p(gold,-7,b,-3,b-6,6,b,-4,b+6)
    }
    for(let j=0;j<3;j++)l(x-j*6,-4,x+4-j*6,4,w,3);break;
   case 93:
    for(const a of pair){
     p('#ff8a3f',5,0,x+7,a*5,-8,a*y,-2,a*6,-13,a*4);
     B(-x,a*y-3,9,6,'#c1adc0ae')
    }
    p(w,-8,0,6,-5,x+9,0,6,5);break;
   case 94:
    for(const a of pair){
     B(0,a*14-2,x+11,4,c);
     for(let j=1;j<=3;j++)B(j*10-6,a*14-1,5,3,i);
     p(w,0,0,x+10,a*y,x+6,a*3)
    }
    s(x-4,0,9,w);break;
   case 95:
    for(const j of tri){
     const v=y*j;
     p(c,-2,0,x,v-3,x+10,v,x,v+3);l(x,v,x+10,v,w)
    }
    leaf(k,0,4,1,mint);d(x,0,5,5,rose);break;
   case 96:
    path(g,gold,3,-5,0,1,-8,x*.33,7,x*.5,-8,x*.7,7,x,0);
    for(const a of pair){
     p(c,x-5,a*4,x+1,a*y,x+14,a*y,x+6,a*(y-5),x+12,0,x+3,a*4);
     B(x,a*y-3,5,5,w)
    }break;
   case 97:
    B(0,-5,x,10,c);p(gold,x,-5,x+14,0,x,5);B(x+10,-2,5,4,w);
    for(let j=0;j<5;j++)B(j*6,-7,2,j%2?4:7,blue);break;
   case 98:
    for(const a of pair){
     p(c,0,0,x/2,a*y,-4,a*(y+4),x,a*(y-3),x+9,0);
     l(x*.5,a*y,x+9,0,w,3);B(2-x*.44,a*y,7,3,gold)
    }break;
   case 99:
    for(const j of tri){l(0,0,x,j*y,c);d(x,j*y,5,5,w)}
    path(g,sky,2,x,-y,x*.52,0,x,y);l(x*.7,-y*.75,x*.7,y*.75,c);break;
   case 100:
    for(const a of pair){
     const v=a*(9+12*q);
     p(fireRed,-7,v,6,v*.3,3,v*.8,x+9,0,3,v*.12);
     l(0,v*.55,x+9,0,gold,4);if(F)B(x*.7,v*.7,8,5,w)
    }
    d(x+5,0,14,5,w);break;
   case 101:
    for(const a of pair){
     const b=a*y;
     path(g,c,4,-3,b,12,b*.3,9,b,x+10,0);
     l(11,b*.4,x+7,0,w);if(t)s(x+8,b,6,gold)
    }break;
   case 102:
    if(alt){
     for(const j of tri){
      const n=x+9-j*5;
      p(c,0,0,n,j*y-7,n-6,j*y,n+4,j*y+4);B(n+4,j*y,6,4,j?rose:sky)
     }
    }else{
     for(const j of tri)gem(k,x-j*j*10,j*y,9,[rose,sky,gold][j+1])
    }break;
   case 103:
    for(const a of pair){
     leaf(k,x*.5,a*3,a,c);leaf(k,-x*.39,-a*6,-a,mint)
    }
    d(x+10,0,5,6,rose);break;
   case 104:
    for(const a of pair){
     path(g,c,3,0,0,10,a*y,x+4,0);l(11,a*y,x+4,0,w);
     if(F)l(18,a*y,x+12,0,sky,3)
    }
    gem(k,x+7,0,9,gold);break;
   case 105:
    for(const a of pair){
     B(-4,a*y-2,x+7,5,c);
     for(let j=0;j<4;j++)B(j*8+a*6*u,a*(y-5)-2,4,6,gold)
    }
    B(x-3,-4,14,8,w);break;
   case 106:
    p('#b53951',-5,-11,x+5,-9,x+5,10,-5,11);
    path(g,gold,2,-4,-10,x*.6,3,x+4,-8);
    gem(k,x*.6,1,7,c);p(c,1,9,-x,14,-x+5,8,-x,6);break;
   case 107:
    for(const j of tri){
     const v=j*y,m=x+14-j*j*12;
     p(blue,0,0,16,v-6,m,v,15,v+7);
     p(c,0,0,16,v-6,m,v);l(12,v+1,m,v,w)
    }break;
   case 108:
    for(let j=0;j<3;j++){
     const n=x-j*12;
     path(g,j?c:w,5,n,-12,n+8,0,n,12)
    }
    B(x+13,-4,6,8,gold);break;
   case 109:
    if(alt){
     for(const a of pair){
      const n=x+13*a*q;
      path(g,c,4,n+a*9,-12,n,0,n+a*9,12);gem(k,n,0,9,w)
     }
     l(0,0,x+21,0,sky,2)
    }else{
     for(const j of tri){
      const v=j*y;
      p(j?c:sky,0,0,x,v-4,x+11,v,x,v+4);l(x-6,v,x+7,v,w)
     }
    }break;
   case 110:
    for(const a of pair){
     const v=a*y;
     path(g,gold,3,-4,v*.7,5,v,16,v*.52,x+6,0);
     p(fireRed,x-5,v,x+6,v*.7,x-3,v*.25);d(x-4,v*.46,4,3,w)
    }
    gem(k,x,0,8,F?mint:c);break;
   case 111:
    for(let j=0;j<4;j++){
     const n=(x+6)*j/4;
     path(g,j%2?sky:c,4,n,-12,n+4,0,n,12)
    }
    note(k,x+11,5,t?gold:w);break;
   case 112:
    for(const a of pair){
     const v=a*y;
     path(g,c,2,0,0,x*.34,v,x*.75,-v,x+10,0);
     s(x*.34,v,5,a>0?rose:gold)
    }
    d(x,0,6,7,w);break;
   case 113:
    for(const a of pair){
     const v=a*(t?y+5:y);
     p(fireRed,-2,0,4,v,9,v*.42,x,v*.65,x+14,0);
     p(gold,0,0,9,v*.5,x+9,0);if(t)l(16,v,x+14,v*.45,w,3)
    }
    gem(k,x,0,t?14:9,w);break;
   case 114:
    for(const a of pair){
     const v=a*y;
     if(alt){
      p(blue,-5,0,x-10,v,x+6,v+4*a,x,v*.5,x+15,0);
      path(g,w,3,x+11,0,x-3,v*.7,x+5,v)
     }else{
      path(g,a===1?c:blue,5,0,v,x*.55,v,x+4,-v*.6);d(x+5,-v*.6,5,4,w)
     }
    }break;
   case 115:
    for(const a of pair){
     const b=a*(y+4*q);
     p(c,-6,b,15,b*.37,x+10,b,20,0);
     l(-6,b,x+10,0,w,2);d(x+10,b,5,5,rose)
    }
    if(F)gem(k,x+4,0,10,sky);break;
   case 116:
    for(const a of pair){
     p(c,0,0,3,a*y,x+3,a*(y+3),x-5,a*3);
     d(12,a*8,4,2,i)
    }
    paw(k,x+3,0,gold);break;
   case 117:
    aurora(k,-6,0,5*u,c,6);l(0,4,x+15,-6,w,3);s(x+12,-6,7,mint);break;
   case 118:
    if(alt){
     for(const a of pair){
      const v=a*y;
      path(g,c,6,-7,v,10,v,x+10,0,21,0,22,v*.4);
      l(-5,v,11,v,w);B(11,v+a*5,7,4,w)
     }
    }else{
     for(const j of tri){
      const n=x-9*j*j;
      B(n-19,j*9-3,23,7,'#b0572f');B(n-16,j*9-3,19,3,c)
     }
     path(g,w,3,x-23,8,x-9,-12,x+9,9)
    }break;
   case 119:
    for(const a of pair){
     const b=a*(y+q*7);
     for(let j=0;j<3;j++){
      const n=9*j;
      p(j===1?w:c,-6+n,b-n*a*.48,4+n,b*.5,x+14,0,6+n,b*.75)
     }
     if(F)s(0,b,6,sky)
    }
    gem(k,x+6,0,10,w);break;
   case 120:
    for(const a of pair){
     const v=a*y;
     p(c,0,0,6,v,15,v+4*a,14,v*.5,x+10,0);
     path(g,w,2,6,v,15,v+4*a,14,v*.5,x+10,0);d(x+9,v*.6,3,4,sky)
    }break;
   case 121:
    for(const j of tri){
     const v=j*y;
     p(c,x-9,v-6,x+9,v,x-3,v+7,x,v);
     l(x-1,v-3,x+9,v,w,3)
    }
    path(g,sky,2,0,-13,x-5,0,0,13);break;
   case 122:
    for(const j of pair){
     const v=j*y;
     p(c,-9,v,-2,v*.21,x,0,x-14,v*.35,-1,v*.55);
     path(g,w,2,-8,v,-1,v*.48,x,0)
    }
    l(x-11,0,x+6,0,gold,3);break;
   default:return false
  }
  return true
 }
 function flight(g,id,alt,u,c,k,b={}){
  const {l,p,bx:B,d,s,w,i}=k,t=k.calm?.13:u,
   z=sin(t*24),h=4+3*z,x=-22-14*(t*6%1),q=b.charge??1,F=q>=.99,a=b.side||1;
  switch(id){
   case 82:
    for(let j=0;j<(b.s>1000?3:2);j++){
     const n=x-j*9;
     path(g,j?c:w,2,n,-h,n+4,0,n,h)
    }break;
   case 83:{
    const v=b.stone?10:-4;
    for(let j=0;j<3;j++){
     const r=(4*t+j/3)%1;
     B(-17-r*24,v+10*r*r-5*j,7-j,6-j,'#ab8268');B(-17-r*24,v+10*r*r-5*j,4,3,c)
    }break
   }
   case 84:{
    const n=x-18*q;
    for(const j of pair){
     const y=j*(6+5*q);
     p(c,-13,0,n+6,y,n-8,y+3*j,n+5,j*3);l(-17,0,n,y,w);
     if(F)l(n+9,3*j,n-2,y+5*j,gold)
    }break
   }
   case 85:
    path(g,'#492758',7,-8,0,-23,2,-37,z*4,-49,4);
    path(g,lilac,2,-14,-2,-24,0,-36,z*4-3);
    d(x-9,9+h,4,6,c);B(x-15,-h-6,5,4,gold);break;
   case 86:
    for(const j of pair){
     const m=6+j*z*3;
     l(-9,3*j,-38,j*m,b.splitBall?c:sky,2);
     B(x,j*m-2,6,4,w);B(x-13,j*m-1,4,3,c)
    }break;
   case 87:
    p('#5cce53a8',-7,0,-20,4,-35,1+z,-53,8,-37,11,-15,9);
    path(g,c,3,-9,4,-18,6,-29,h,-44,8);
    B(x-10,7,5,h+2,mint);d(x,0,4,4,w);break;
   case 88:
    if(b.bee){
     for(const j of pair)path(g,w,2,-11,j*4,-20,j*(h+5),-29,j*5)
    }else{
     p(c,-7,-3,-16,3,x,-1,x-4,h,-21,6,-7,4);d(x-8,1,5,4,gold);B(x-9,0,4,2,w)
    }break;
   case 89:
    for(const j of tri){
     const n=x+7*j*j;
     B(n,j*9-2,10,5,j?c:'#d27541');B(n-7,j*9-1,4,4,j?w:gold)
    }break;
   case 90:
    for(let j=0;j<3;j++){
     const n=-22-j*10,v=sin(t*26+j*1.8)*7*a;
     d(n,v,5-j,5-j,sky);B(n-2,v-3,3,3,w)
    }
    l(-15,a*4,-28,z*a*8,c,3);break;
   case 91:
    for(const j of pair)path(g,c,2,-5,j*7,-24,j*(h+6),-41,j*6);
    B(x-5,-2,11,4,w);if(!b.phase)B(x-1,-6,4,12,w);break;
   case 92:
    for(const j of pair){
     const v=j*(3+2*q);
     path(g,j>0?c:gold,2,-16,0,-24,v,-30,-v,-37,v,-44,-v,-51,0)
    }
    for(let n=0;n<3;n++)B(x-n*8,-4,3,8,n===1?w:i);break;
   case 93:
    p('#ffe4ac80',-16,0,-41,-h,-37,-10,x-22,-7,x-17,h,-40,8);
    p(fireRed,-13,-4,-48,0,-27,h,-35,1,-14,5);d(-29,0,11+h,3,gold);
    B(x-21,9,8,5,'#ccb3babe');break;
   case 94:{
    // The shutter sweeps the real cone. Never suggest a longer exposure.
    const r=b.r>20?b.r:52,v=b.max?1-b.life/b.max:t*5%1,
     m=r*(.16+.76*v),h=m*sin(b.spread||.55),n=m*.85;
    for(const j of pair){
     const y=h*j;
     path(g,c,3,n-12,y-8*j,n,y,n+3,y-16*j);l(n,y*.55,m,0,c+'82',2);
     B(n-7,y*.73-2,8,4,w)
    }break
   }
   case 95:
    for(const j of pair){
     const y=j*(8+h);
     p(c,-11,0,x,y,x+8,y);B(x-6,y-2,5,4,gold)
    }
    d(x-8,2,5,4,rose);break;
   case 96:
    for(const j of pair){
     for(let n=0;n<3;n++){
      const m=-12-n*8;
      l(m,5*j,m-6,j*(9+sin(24*t+j*3+n)*4),n?c:gold,3)
     }
    }
    B(x-6,-4,5,8,w);break;
   case 97:
    for(let j=0;j<4;j++)B(-17-j*8,-9+j*5,5,3,c);
    path(g,sky,2,-17,-9,x-10,6,x-16,-9);B(x-18,-11,5,5,w);
    if(b.phase===2)l(x-10,6,-17,-9,gold);break;
   case 98:
    for(const j of pair){
     const y=j*(10+h),n=b.back?-8:-29;
     p(c,-5,0,n,y,-33,y+2*j,-46,j*8,-28,j*10);
     path(g,w,2,-42,j*8,-31,y,-11,j*7)
    }break;
   case 99:
    for(const j of pair){
     const y=j*(5+h*.5);
     path(g,j===1?c:w,2,-10,0,-19,y,-28,-y,-37,y,-46,-y)
    }
    B(x-10,8*a-2,5,4,sky);break;
   case 100:
    for(const j of pair){
     const y=j*(h+6*q);
     p(fireRed,-18,0,-36,y,-42,y*.4,-58,y,-37,0);
     B(x-9,y-2,8,4,gold);if(F)d(x-18,y*1.4,5,3,w)
    }break;
   case 101:
    path(g,c,3,-17,0,-29,-h,-25,4,-45,-h-4,-39,2,-56,z*7);
    path(g,w,2,-23,5,-42,-h,-38,0);
    if(b.third)path(g,gold,3,-30,1,-36,11,x-9,9,x-16,15);break;
   case 102:
    if(alt){
     for(const j of tri){
      const y=j*(h+4);
      p(c,-13,j*3,x-14,y-4,x-21,y,x-8,y+3);B(x-15,y,7,4,j?rose:sky)
     }
    }else{
     for(let j=0;j<3;j++){
      const n=x-6*j,v=sin(j*2+t*21)*7;
      d(n,v,6-j,5-j,c);B(n-2,v-1,3,2,w)
     }
    }break;
   case 103:
    for(const j of pair){
     const v=j*(h+3);
     leaf(k,x+9*j,v,j,c);d(x+5*j,-v,3,5,j===1?rose:sky)
    }break;
   case 104:
    for(const j of pair){
     const n=x-13*q,v=j*(h+4);
     path(g,c,2,-21,0,n,v,n-15,0);
     if(F)l(n+2,v,n+12,v,sky,3)
    }
    d(x-16,0,6,4,w);break;
   case 105:
    for(const j of pair){
     const v=j*(6+h);
     B(-39,v-1,29,3,c);
     for(let n=0;n<3;n++)B(x+j*4*z-n*7+6,v-4,4,7,n?gold:w)
    }break;
   case 106:
    p('#b7394c',-8,-2,-24,1,-38,-h,-53,-5,-46,0,-53,6,-34,7,-21,5,-10,6);
    path(g,gold,2,-10,4,-23,4,-35,0,-44,1);
    d(x-6,12,4,5,c);if(b.relay)gem(k,x-6,-12,7,w);break;
   case 107:
    for(const j of pair){
     const v=j*(h+7);
     p(blue,-10,0,-23,v,-43,v,-27,0);
     p(c,-10,0,-23,v,-43,v);l(-12,0,-30,v,w)
    }
    d(x-19,0,5,5,c);break;
   case 108:
    for(let n=0;n<3;n++){
     const m=x-8*n;
     B(m,-8,4,16,n===2?c:gold);B(m,-2,4,4,w)
    }
    l(-9,0,-55,0,c,2);break;
   case 109:
    if(alt){
     for(const j of pair){
      const n=x-8+12*j;
      path(g,c,3,n-8*j,-9,n,0,n-8*j,9);
      if(F)d(n,0,5,4,sky)
     }
    }else{
     const v=(b.side||0)*8;
     p(c+'a1',-12,0,-37,v-h,-51,v,-37,v+h);
     path(g,sky,2,-13,0,-33,v+h,-50,v,-34,v-h,-13,0);d(x,v,5,3,w)
    }break;
   case 110:
    for(const j of pair){
     const v=j*(6+h);
     path(g,j===1?fireRed:c,3,-11,0,-22,v,-33,-v*.5,-48,v*.6);
     p(gold,-32,-v*.4,-24,v,-35,v);B(-49,v*.6-2,6,4,w)
    }break;
   case 111:{
    const v=b.max?1-b.life/b.max:t*5%1,r=(b.r>20?b.r:51)*(.28+.7*v),n=b.spread||.23;
    for(const j of tri){
     const m=(j+z*.1)*n*.83,x=Math.cos(m)*r-11,y=sin(m)*r;
     note(k,x,y,j?c:w)
    }break
   }
   case 112:
    for(const j of pair){
     const v=j*(6+h);
     path(g,c,2,-8,0,-24,v*.35,-35,v);
     p(j===1?rose:gold,-26,v*.5,-33,v,-46,v,-36,v*.5,-43,v*.3,-31,0);
     d(-24,v*.35,3,4,w)
    }break;
   case 113:
    if(b.third){
     for(const j of pair){
      const v=j*(h+10);
      path(g,c,4,-3,j*9,-17,v,-38,j*6,-26,j*6,-20,v);
      d(x-10,v,5,3,gold)
     }
    }else{
     p(fireRed,-8,0,-26,-h,-43,1,-29,h);d(x,0,9,3,gold);B(x-12,h,4,4,w)
    }break;
   case 114:
    if(alt){
     for(const j of pair){
      const v=j*(16+h);
      p(c,-9,0,-16,v,-28,v,-45,v*.4,-30,v*.5);
      path(g,w,3,-13,v*.45,-18,v,-28,v,-42,v*.4)
     }
    }else{
     const v=a*(h+4);
     path(g,c,4,-10,0,-24,v,-40,-v,-54,v*.5);
     path(g,w,2,-13,0,-25,v-3,-39,-v-3);d(x-13,v,4,4,w)
    }break;
   case 115:
    for(const j of pair){
     const m=x-5*q,v=j*(h+8);
     path(g,c,2,-5,j*9,-17,v,-31,3*j,-50,v);
     p(j===1?sky:rose,m-13,v,m+5,j*3,m-4,v)
    }
    B(x-14,-2,6,4,w);break;
   case 116:
    paw(k,x-4,sin(17*t+(b.cat||0))*7,b.cat===8?gold:c);
    if(b.cat===8)for(const j of pair)l(-11,6*j,-42,(h+7)*j,gold);break;
   case 117:
    aurora(k,-58,-2,t*15,c,6);break;
   case 118:
    if(alt){
     for(const j of pair){
      const v=j*(h+9);
      path(g,c,4,-10,0,x-2,v,-49,v,-45,v*.45,-38,v*.66);
      B(x-13,v-2,8,4,w)
     }
    }else{
     for(let j=0;j<3;j++){
      const n=x-8*j,v=3*j-6;
      B(n,v,11,7,'#97522c');B(n,v,11,3,c)
     }
    }break;
   case 119:
    for(const j of pair){
     const n=x-14*q,v=j*(8+h);
     path(g,j===1?c:sky,2,-14,0,n+11,v,n,0,n-11,v);
     d(n+11,v,4,4,w);if(F)s(n-10,v,6,c)
    }break;
   case 120:
    if(b.ray){
     const v=(t*2)%1,n=b.length||0;
     if(n<18)break;
     for(let j=0;j<3;j++){
      const m=7+(n-14)*((v+j/3)%1);
      for(const a of pair)p(mint,m-6,a*3,m-5,a*11,m+7,a*3)
     }
    }else{
     for(const j of pair){
      const v=j*(h+8);
      path(g,mint,2,-3,j*6,-12,v,-24,v-4*j);
      d(x-4,v-5*j,4,5,sky)
     }
    }break;
   case 121:
    for(const j of pair){
     const y=j*(10+h),n=b.pin?0:-12,m=b.back?gold:c;
     path(g,m,3,n,j*6,n-10,y,n-13,y*.6,n-25,y);d(n-27,y,4,3,w)
    }
    if(b.cross)s(-20,0,5,gold);break;
   case 122:
    for(const j of pair){
     const v=j*(5+h*.5);
     path(g,b.back?gold:c,2,-11,0,-21,v,-30,v*.8,x-14,v*j*z);
     p(w,-24,v,-30,v-2,-33,v+2)
    }break;
   default:return false
  }
  return true
 }
 function hit(g,id,alt,u,c,k,f={}){
  if(k.calm)u=.39;
  // Anchor fragments to the near shoulder. Keep a window over the face.
  const {l,p,bx:B,d,s,w,i}=k,q=f.power??1,F=q>=.99,t=f.third,
   z=1-(1-u)**3,y=10+15*z,h=sin(u*pi),x=-8-12*z,m=19-8*z;
  switch(id){
   case 82:
    for(const j of tri){
     const v=j*y*.66;
     p(c,x-8,v,x-1,v-4,x+9,v,x-1,v+5);d(x,v,3,3,i);B(x-3,v-3,3,2,w)
    }break;
   case 83:
    for(const j of tri)turf(k,-6+j*(6+12*z),6-h*(j?12:23)+12*u,c);
    path(g,gold,3,-24,9,-11,6,-4,15,2,8,19,12);break;
   case 84:
    for(const a of pair){
     const v=a*y;
     p(c,1,0,x-8,v,x+5,v*.35,x+2,v*.7);
     l(-3,0,x-8,v,w);if(F)l(2,0,y,v*.45,gold,3)
    }
    l(-17,0,F?y:0,0,w,3);break;
   case 85:
    p('#422346',x-9,5,0,9,y,5,8,17,-13,19);
    path(g,lilac,3,x-7,7,0,12,y,7);
    for(const j of tri){
     const v=j*y-5,n=-6-h*(18-j*6)+16*u;
     p(j?c:gold,v-6,n,v+5,n-6,v,n+8);B(v-1,n,3,4,w)
    }break;
   case 86:
    for(const a of pair){
     const v=a*y*.64;
     l(-9,0,y,v,w,2);d(y-3,v,7,6,a===1?blue:'#fb7986');B(y-5,v-4,4,4,w)
    }
    path(g,c,4,x,-10,-6,0,x,10);break;
   case 87:
    for(const a of pair){
     const n=a*y*.8;
     p(gold,n-7,6,n-9,-8,n+8,-13,n+7,10);
     B(n-4,-6,8,3,i);l(n,3,n+a*8,-18,c,3)
    }
    B(-10,-y,17,11,w);path(g,'#ab6044',2,-10,-y,0,5-y,7,-y);break;
   case 88:
    if(f.bee){
     for(const a of pair)p(gold,x,a*y,-4,a*3,x+11,a*4)
    }else{
     for(const a of pair)cell(k,x,a*8,c);
     cell(k,x+12,0,gold);B(x-2,11,5,9*h+2,c);B(x+11,1,4,9*h+5,gold)
    }break;
   case 89:
    path(g,i,6,-4,-y,-11,-4,-3,3,-14,13,-13,y);
    path(g,c,3,-4,-y,-11,-4,-3,3,-14,13,-13,y);
    for(const a of pair)turf(k,x-3,a*(y-7),'#f17a47');break;
   case 90:
    for(const a of pair){
     const n=a*y;
     p(sky,0,9,n,-y,n-2*a,-4,n+6*a,-8,n,9);
     l(0,9,n,-y,w);d(n+6*a,3-y,4,6,c)
    }
    B(-15,8,31,4,w);break;
   case 91:
    for(const a of pair){
     const n=a*m;
     B(n-5,-14,10,28,a===1?sky:'#ff7772');B(n-4,-2,8,4,i);if(a>0)B(n-2,-6,4,12,i)
    }
    path(g,w,3,-m,0,-2,-7,-4,3,m,0);break;
   case 92:
    for(const a of pair){
     const v=a*m;
     path(g,c,5,x,v,10,v,10,4*a,5,7*a);
     l(-24,v*a*.15,x+5,v,gold,3);B(x,v-2,6,4,w)
    }
    if(F)for(const a of pair)l(-14,11*a,9,-11*a,sky,2);break;
   case 93:
    for(const j of tri){
     const n=x+12+j*y*.62,v=j*j*9-18*h;
     B(n-10,v-9,20,17,fireRed);B(n-6,v-12,13,20,gold);B(n-4,v-6,9,7,w);
     B(n-6,v-17,8,4,'#ddd7c4')
    }
    p(c,-8,-11,0,5,12,16,-16,11);break;
   case 94:
    for(const a of pair){
     B(-19,a*m-2,38,5,c);
     for(const j of tri)B(j*11-2,a*m-1,5,3,i)
    }
    B(-18,-m,36,m*2,'#d9ffff39');l(x+2,-m,-x,m,w,3);s(-x,m,5,c);break;
   case 95:
    for(const a of pair){
     const n=a*y*.76;
     p('#da7245',n-8,4,n+9,0,n+6,12,n,15);l(n-8,4,n+9,0,gold,3);
     leaf(k,n-9,0,1,c);d(n,-h*17,5,4,rose)
    }break;
   case 96:
    for(const a of pair){
     const v=a*m;
     p('#e95f3f',-23,0,-18,v,-2,v*1.5,4,v*.6,-4,v,-7,v*.36,-18,v*.42);
     l(-17,v,-2,v*1.5,c,4);B(-7,v,6,4,w)
    }
    d(-20,0,6,6,gold);break;
   case 97:
    path(g,c,3,x-5,12,-4,-y,13,12,x-5,12);
    for(const j of tri)d(j*17-4,j?12:-y,4,4,w);
    path(g,sky,3,0,-y,-10,-2,-4,-2,-12,15);break;
   case 98:
    for(const j of tri){
     const n=j*8-7;
     p(c,n-12,-y,n,-3,n+11,y,n-3,7);l(n-12,-y,n,1,w)
    }
    if(f.back)leaf(k,x,6,1,sky);break;
   case 99:
    for(const a of pair){
     const v=a*y;
     path(g,c,3,x,v,x+13,0,x+18,-v*.45);
     path(g,w,2,x,v,x+16,v*.4,x+23,0);
     d(x,v,5,5,sky)
    }
    B(x-3,-10,6,20,gold);break;
   case 100:
    for(const a of pair){
     const v=a*y*(F?1.48:.8);
     p(fireRed,-6,0,-16,v,-6,v*.68,5,v,4,v*.51,11,v*.67,3,0);
     path(g,gold,4,-7,0,-1,v*.42,-5,v*.75,4,v);B(-8,v-3,5,6,w)
    }break;
   case 101:
    for(const j of tri)B(x+8+11*j,-y-4+j*j*6,12,9,j?c:'#d9fcff');
    p(gold,-8,-y,3,-y,-6,1,3,-3,-14,23,-9,4,-16,8);
    l(-3,-y,-14,8,w,2);if(t)path(g,w,3,-7,-2,11,3,9,9,21,13);break;
   case 102:
    if(alt){
     for(const j of tri){
      const v=j*11;
      p(c,x-7,v-4,y,v-9,y-8,v,y+3,v+2,x,v+8);B(x-11,v+2,4,6,j?rose:gold)
     }
    }else{
     p(c,x,-y,-5,-8,8,-14,2,-4,15,7,0,5,1,20,-9,10,x-6,11,-13,4);
     d(x-7,-6,5,6,c);B(x+4,-10,5,4,w);B(8,y-7,7,6,c)
    }break;
   case 103:
    l(-11,9,-8,-y,c,4);leaf(k,-8,6,1,mint);leaf(k,x-6,4-h*8,-1,c);
    B(-19,-y-2,22,7,rose);B(-12,-y-9,8,21,rose);d(-8,-y+1,5,5,gold);break;
   case 104:
    for(const a of pair){
     const n=F?a*y:a*11;
     p(c,n-14,-13,n,0,n-7,11,n+7,0);l(n-14,-13,n+3,0,w);
     l(n+3,0,n-7,11,sky,2)
    }
    B(x,-2,2*y,4,w);break;
   case 105:
    for(const a of pair){
     const v=a*y;
     path(g,c,4,-18,v-6,-10,v-9,1,v-3,1,v+7,-9,v+9,-18,v+4,-18,v-6);
     B(x-4,v-2,22,4,gold);B(-11,v-2,5,4,w)
    }break;
   case 106:
    B(x-9,-11,21,22,'#98254b');B(x-7,-9,17,18,c);B(x-4,-6,11,12,i);
    path(g,gold,2,x-5,-5,x+5,-3,x,1,x+5,4,x-4,6);
    for(const j of pair)p(c,x,0,x-9,j*y,x-3,j*(y-6),x+5,j*y);break;
   case 107:
    for(const j of tri){
     const n=j*11-4,v=j*j*9-y;
     p(blue,n-8,12,n,v-6,n+6,3,n+2,12);
     p(c,n-8,12,n,v-6,n,8);l(n,v-6,n-4,2,w)
    }break;
   case 108:
    for(const a of pair){
     const n=a*m;
     path(g,c,4,n-6*a,-13,n,-13,n,13,n-6*a,13)
    }
    for(const j of tri)B(j*y-2,15,5,6,gold);l(-x,-23,-4,0,w,3);break;
   case 109:
    if(alt){
     for(const a of pair){
      const n=a*m;
      p(c,n*2,-10,n,0,n*2,10,n*2,5,n*1.6,0,n*2,-5);
      if(F)d(n,0,5,6,sky)
     }
     B(x-6,-1,2*y,3,w)
    }else{
     for(const j of tri){
      const n=j*y*.7;
      p(j?c:sky,n-7,-11,n,-16,n+4,6,n,12);l(n,-14,n+4,5,w)
     }
    }break;
   case 110:
    for(const a of pair){
     const v=a*(8+h*4);
     p(fireRed,x-6,v*2,x+11,v*.64,12,v*1.4,1,v*.33,-16,v*.42);
     l(x-5,v*2,x+11,v*.64,c,4);d(-6,v*.7,6,4,w);B(-5,v*.7-2,3,4,i)
    }
    if(F)gem(k,-13,0,8,gold);break;
   case 111:
    for(const j of tri){
     const n=j*y-5;
     note(k,n,4-8*j-6*h,j?c:sky)
    }
    l(-17,12,y,1,w,2);if(t)s(y,0,6,gold);break;
   case 112:
    for(const a of pair){
     const v=a*y;
     path(g,c,2,x,v,x*.31,0,x,-v,0,-11,12,0);s(x,v,6,a>0?rose:gold)
    }
    gem(k,x*.31,0,7,mint);break;
   case 113:
    for(const a of pair){
     const n=t?y+5:y;
     p(fireRed,x,0,-12,a*n,3,a*(n-9),12,a*n,2,a*5);
     path(g,gold,4,-12,0,-9,a*(n-4),0,a*(n-11),10,a*n);
     d(-9,a*(n-4),4,6,w)
    }
    if(t)s(-16,0,8,c);break;
   case 114:
    for(const a of pair){
     const v=a*y;
     if(alt){
      p(blue,x,0,14,v,7,v+5*a,-9,v,x-6,v*.61);
      path(g,w,3,x,0,8,v,-5,v,-15,v*.54,-6,v*.58);d(14,v,4,5,c)
     }else{
      const n=a*m;
      p(a===1?c:blue,n,-v,n*.4,-v,n*.25,0,n,v,n*.63,0);
      d(n*.57,-v*.6,4,5,w)
     }
    }break;
   case 115:
    for(const j of tri){
     const n=m*j;
     path(g,j?c:rose,3,n*1.7,-22,n,-8,n*.53,0,n,8,n*1.7,22);
     if(F)d(n,-8,4,4,w)
    }
    gem(k,-3,0,9,i);break;
   case 116:
    for(const j of tri){
     const n=j*8-7;
     p(f.cat===8?gold:c,n+4,-y,n+5,-1,n-14,16,n-3,-2)
    }
    paw(k,x,-13,f.cat===8?gold:w);break;
   case 117:
    aurora(k,x-8,-y*.6,7*u,c,7);
    path(g,w,3,x-8,-13,-8,4,9,-2,16,7);s(-9,3,7,c);break;
   case 118:
    if(alt){
     for(const a of pair){
      const v=a*m;
      p(blue,x,v*1.5,-14,v,14,v*.66,18,v,4,v*1.6,-10,v*1.32);
      path(g,w,3,x,v*1.5,-14,v,14,v*.66,13,v,6,v)
     }
    }else{
     for(const j of tri){
      const n=j*16-3;
      B(n-7,3,14,8,c);turf(k,n,-y*(j?.2:.72),gold)
     }
    }break;
   case 119:
    path(g,c,2,x,6,-10,-y,13,-11,19,6,1,15,x,6);
    for(const j of tri){
     const n=j===-1?x:j?13:-10,v=j===-1?6:j?-11:-y;
     s(n,v,5,gold);if(F)p(w,n,v,n+4,v-17,n+8,v-21)
    }break;
   case 120:
    for(const a of pair){
     const v=a*y;
     path(g,c,3,x,v,-8,0,-1,v);l(-14,v*.51,-19,v*.39,w,3);
     d(-8,v*.7,4,7,a===1?sky:w)
    }break;
   case 121:
    for(const a of pair){
     const v=a*y;
     path(g,f.back?gold:c,4,x-6,4*a,-4,v*.4,-10,v*.61,8,v);
     p(w,5,v,10,v,1,v*.55)
    }
    d(x,0,6,7,sky);break;
   case 122:
    if(f.back){
     for(const j of tri){
      const v=j*y;
      p(gold,-5,0,m,v*.61,29*z,v,5,v*.6);l(3,0,32*z,v,w,2)
     }
    }else for(const j of pair){
     const v=j*y;
     p(c,-3,j*3,x,v,x+10,v*.7,x+9,v);
     path(g,w,2,6,0,x+6,v*.54,x+4,v*.93)
    }
    d(1,0,8,3,w);break;
   default:return false
  }
  return true
 }
 return {fire,flight,hit}
})();
