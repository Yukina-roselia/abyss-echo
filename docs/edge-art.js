'use strict';
// Hand accents are a short anticipation. The moving body, active edge,
// collision and return stroke still come from Kinetic and Stances.
const EdgeArt=(()=>{
 const sides=[-1,1],hot='#ff9541',steel='#acccdf',sun='#ffdf77',voidInk='#241439',mint='#85fff3';
 function leaf(k,x,y,a,n,c){
  const u=Math.cos(a)*n,v=Math.sin(a)*n;
  k.p(c,x,y,x+u*.37-v*.25,y+v*.37+u*.25,x+u,y+v,x+u*.54+v*.19,y+v*.54-u*.19)
 }
 function rivet(k,x,y,r,c){
  k.bx(x-r-1,y-r-1,2*r+2,2*r+2,k.i);k.bx(x-r,y-r,2*r,2*r,c);k.bx(x-r,y-r,r,r,k.w)
 }
 function fire(g,id,alt,u,c,k,f){
  const {p,bx,l,d,w,i,s}=k,t=1-(1-u)**2,n=t*18,h=3+t*7;
  switch(id){
   case 1:
    p(c,-22-n,12,-4,5,11,-7,-6,10);l(-16-n,6,-3,2,w,2);break;
   case 6:
    for(const j of sides)p(j>0?c:w,j*17,-h*j,j*13,0,j*17,13*j,j*9,2*j);break;
   case 14:
    for(const j of [-1,0,1])leaf(k,5+j*7,-7,-Math.PI/2+j*.35,(j?14:25)*t,j?hot:w);break;
   case 17:
    p(c,-n,17,-3,9,0,1,-1,12,-n+8,18,-n+6,11);p(w,-5,8,1,-4,0,8);break;
   case 22:
    for(const j of sides){l(0,0,-n,j*13,c,4);l(-n,j*13,-n-7,j*9,w,3);d(-n*.5,j*4,3,h,c)}break;
   case 27:
    for(const j of sides){
     const x=j*(17-n),y=j*h;
     p(c,x-10,y,x+6,y-6*j,x+10,y,x-6,y+6*j);l(x-8,y,x+6,y,w)
    }break;
   case 30:
    l(-12-n,-2,18,-2,w);l(-6,-9,3,-2,c,3);l(3,-2,-6,6,c,3);d(13+n*.6,-2,6,3,w);break;
   case 37:
    for(const j of [-1,0,1]){l(-n,j*9,6,j*5,c,2);p(w,6,j*5-3,14,j*5,6,j*5+3)}break;
   case 41:
    for(let j=-2;j<=2;j++)leaf(k,7,0,j*.54,9+n*.6,j%2?w:c);rivet(k,8,0,3,sun);break;
   case 45:
    for(const j of sides){bx(-6-n,j*7-3,9,6,c);bx(-12-n,j*7-1,7,2,w);l(-10,j*11,0,j*5,sun,3)}
    bx(-4,-7,6,14,w);break;
   case 48:
    p(voidInk,-17,-9,8,-1,11,5,-n,9,-3,5,-19,1);
    l(-13,-5,16+n/2,2,c,3);for(let j=0;j<3;j++)d(-n-j*3,5+j*5,3-j*.7,4-j*.8,w);break;
   case 50:
    l(-6,-11,6+n*.6,-17,c,4);l(6+n*.6,-17,11+n*.6,-8,w,3);bx(-7,-15,5,6,steel);break;
   case 54:
    for(const j of sides){l(j*8,0,j*(11+n),-8*j,c,4);l(j*(8+n),-9*j,j*(11+n),-3*j,w,2)}break;
   case 58:
    for(let j=0;j<5;j++){const y=Math.sin(j*.98+4*t)*7;d(-23+j*7,y,4,2+j*.46,j%2?w:c)}break;
   case 60:
    for(const j of sides){l(-8,-6*j,17+n*.33,h*j,c,4);l(2,0,17+n*.33,h*j,w,2)}rivet(k,2,0,3,sun);break;
   case 62:
    p(c,-9,-4,1,-9,9,-4,9,4,-8,4);
    for(const j of sides){l(0,-4,8*j,-9-n*.57,sun,3);bx(8*j-2,-11-n*.57,5,5,w)}break;
   case 67:
    for(let j=-1;j<=1;j++){const x=j?4:10;d(x+n*.48,j*12,11,3,c);bx(x-7,j*12-4,2,8,w)}break;
   case 70:
    for(const j of sides){l(n*.5,0,-4,j*13,c,5);l(-4,j*13,-12,j*11,w,3)}rivet(k,-3,0,3,w);break;
   case 71:
    for(let j=0;j<3;j++){const x=-12+j*9;l(x,j%2?-h:2,x+9,j%2?2:-h,c,4);rivet(k,x,j%2?-h:2,1.5,w)}break;
   case 72:for(let j=0;j<4;j++){const y=-10+j*7;l(-4-n*(j%2?.8:.45),y,4,y,j%2?w:c,2);bx(3,y-2,5,4,c)}break;
   case 73:g.rotate(k.calm?-.6:-4*t);p(c,-14,-5,15,-2,6,6,-8,7);l(-13,1,18,1,w,2);rivet(k,1,-7,3,sun);break;
   case 74:for(let j=0;j<3;j++){const x=j*8-9;l(x,h,x+7,-h,c,4);l(x,h,x+2,h-5,w,2)}break;
   case 75:
    for(let j=0;j<4;j++){
     const x=5-(n*.32+3)*j,y=Math.sin(j*1.5)*6;
     bx(x-4,y-3,9,6,c);bx(x-2,y-1,5,2,i)
    }break;
   case 76:p(c,-10,6,5,0,10,-h,14,5,5,9,-4,8);for(let j=0;j<4;j++)bx(-4-j*6,5-n*(j%3)*.33,4,4,w);break;
   case 77:for(const j of sides){l(-16,j*(15-h),4,j*(15-h),c,4);l(4,j*(15-h),5,j*18,w,3)}break;
   case 78:for(const j of sides){l(j*8,-10,j*12,4,c,3);l(j*12,4,j*(h+9),8,sun,3);s(j*(h+11),8,4,w)}break;
   case 79:l(-11,-18,n+6,-18,c,3);p(sun,n,-24,n+6,-18,n,-12);l(0,-22,0,-8,w);break;
   case 80:p(hot,-7,9,-25-n,16,-17,9,-41,5,-8,3);p(w,-6,5,-23-n*.4,9,-11,11);break;
   case 81:for(let j=-2;j<=2;j++)leaf(k,1,6,-1.57+j*t*.57,23-4*Math.abs(j),j%2?c:w);d(1,6,6,4,sun);break
  }
 }
 function hit(g,id,alt,u,c,k,f){
  const {p,bx,d,l,s,w,i}=k,t=1-(1-u)**3,x=t*24,y=t*21,h=1+4*(1-u),hotEdge=f.crit?w:sun;
  switch(id){
   case 1:{
    const j=f.third?-1:1;
    p(c,-17,22*j,-2,0,26,-(18+y)*j,5,6*j);l(-12,17*j,19,-(13+y)*j,w,2);
    for(const q of [0,1])l(x-13+q*8,15,x+5+q*8,2,c);break
   }
   case 6:
    for(const j of sides){
     const dx=j*x*.65;
     p(c,dx-6*j,-22*j,dx+9*j,-5*j,dx+9*j,7*j,dx-6*j,19*j,dx+4*j,0);
     d(dx+6*j,0,3,h,w)
    }break;
   case 14:
    p(hot,-18,16,-10,8,-18,-9,-1,4,8,-13-y,13,6,27,-3,18,16);
    p(w,-11,16,1,6,6,-y*.43,11,11,18,15);
    for(let j=0;j<4;j++)bx(8*j-11,-12-y*(j%2?.87:1.25),4,6,j%2?hot:w);break;
   case 17:
    p(voidInk,18+x*.25,-21,24,6,17,17,-x,13,-11,2,6,5);
    p(c,19,-28,27,2,15,14,-x,12,6,8,17,2);
    for(const j of [1,2,3])p(w,19-j*8-x*.52,10,20-j*8-x*.52,1,24-j*8-x*.52,10);break;
   case 22:
    for(const j of sides){
     const v=9+x*.62;
     p(c,-5,12,j*v,4,j*(v+6),-11-y*.5,j*(v+13),-y*.27,j*v,14);
     p(w,j*8,10,j*v,6,j*(v+4),-8,j*(v+6),6,j*(v+2),10);
     d(j*(v+8),-y,3,5,mint)
    }l(-20,16,23,16,mint,h);break;
   case 27:
    for(const a of [0,Math.PI]){
     g.save();g.rotate(a+(k.calm?.7:2*u));
     p(c,7,-16,20,-12,24,3,8,16,16,3);l(15,-12,10,11,w,2);rivet(k,16,0,2,w);g.restore()
    }break;
   case 30:
    l(-18,-1,x+32,-1,c,h);l(-6,-1,25+x,-1,w,2);
    p(w,x+24,-7,x+39,-1,x+23,5,x+28,-1);l(-4,-13,6,10,hotEdge,2);break;
   case 37:
    for(const j of [-1,0,1]){
     const Y=j*13,X=x+(j?0:12);
     p(c,-15,Y-3,X-6,Y-3,X+5,Y,X-6,Y+4,-10,Y+2);d(X-9,Y,8,2,w)
    }break;
   case 41:
    for(let j=-2;j<=2;j++){
     const a=j*.77;
     leaf(k,6+Math.cos(a)*x*.61,Math.sin(a)*y,a,16-j%2*4,j%2?'#ffaccc':c)
    }s(2,0,11*(1-u),w);break;
   case 45:
    for(const j of sides){
     const X=12+x*.6,Y=j*(4+y*.73);
     p(c,2,0,X-2,Y-7,X+10,Y-4,X+15,Y+4,X-1,Y+6);
     p(w,3,0,X,Y-2*j,X+7,Y+3*j);d(X+13,Y*1.35,4,4,hot)
    }l(-15,0,8+x,0,w,h*1.6);break;
   case 48:
    p(voidInk,-15,-18,8,-7,25+x*.6,-15,11,7,20,21,-2,9,-24,12,-8,-2);
    p(c,-23,13,5,-4,26,-18,-2,8);
    for(let j=0;j<5;j++){const a=j*2.42;d(Math.cos(a)*x,Math.sin(a)*(y+4),j%2?3:4,5,j%2?mint:voidInk)}break;
   case 50:
    for(let j=0;j<3;j++){
     const X=x*(j-1)*.91,Y=-y*(1.43-Math.abs(j-1)*.69)+7*u*u;
     p(steel,X-5,Y-6,X+5,Y-4,X+8,Y+3,X-2,Y+6,X-7,Y+2);l(X-6,Y-2,X+1,Y-5,w)
    }l(-13,14,1,6,c,4);l(1,6,14,17,c,3);break;
   case 54:
    for(const j of sides){
     const X=x*j,Y=8*j;
     p(c,X-9*j,Y-4,X+6*j,Y-6,X+11*j,Y+3,X-6*j,Y+4);l(X+3*j,Y-4,X+7*j,Y+4,w,3);
     l(X-8*j,Y,0,Y,c,2)
    }break;
   case 58:
    for(let j=0;j<3;j++){
     const X=(j-1)*(9+x*.51),Y=10+(j%2?y:-y*.38);
     p(c,X-1,-13,X+5,0,X+1,Y+4,X-4,Y,X-3,0);bx(X-2,Y-5,3,5,w)
    }break;
   case 60:
    for(const j of sides){
     const m=j*(22-28*t);
     p(c,-18,m-j*5,25,-m-j*9,14,-m+j*5);l(-16,m,23,-m-j*6,w,2)
    }rivet(k,0,0,4,hotEdge);break;
   case 62:
    for(let j=-3;j<=3;j++){
     const Y=4+Math.abs(Math.sin(j*2.1+t*4))*(10+y*.64);
     bx(j*7,-Y,4,Y*2,j%2?c:sun);bx(j*7,-Y-5,4,3,w)
    }break;
   case 67:for(let j=-1;j<=1;j++){
    const a=j*.48,X=x*Math.cos(a),Y=x*Math.sin(a);
    l(-X*.85,-Y*1.3,X,Y*1.3,c,3);leaf(k,X,Y*1.3,a,13,w)
   }break;
   case 70:
    for(const j of sides){l(3,j*13,x+3,j*15,c,5);l(x+3,j*15,x+10,j*7,w,4)}
    bx(x+6,-8,7,16,steel);rivet(k,x+10,0,4,w);break;
   case 71:
    for(let j=0;j<4;j++){
     const X=x+j*6-17;bx(X,-8,4,17,c);bx(X,-8,2,j%2?4:8,i)
    }l(x-21,-11,x+10,-11,w);p(w,x+8,-5,x+20,0,x+8,6);break;
   case 72:
    for(let j=0;j<4;j++){
     const X=11+j%2*6,Y=(j-1.5)*9;
     l(X-x*1.45,Y+4,X,Y,voidInk,6);l(X-x*1.45,Y+2,X,Y,j%2?steel:w,3);bx(X-x*1.45-4,Y,6,7,c)
    }break;
   case 73:
    for(let j=0;j<3;j++){
     const v=1-j*.28,H=(j-1)*13;
     p(j?c:w,-x*v,H,x*v,H-3,3,H+6,-x*v,H+1);d(x*v,H,4,3,hotEdge)
    }break;
   case 74:
    for(let j=0;j<4;j++){const a=j*7-11;
     l(a,-13+2*j,a+9,13-2*j,j%2?w:c,3);d(13+x-j*3,Math.cos(j*3)*y,3,4,hotEdge)
    }p(w,10,-4,x+11,0,10,5);break;
   case 75:
    l(-7,-15,6,16,steel,6);l(-11,-2,8,-8,c,4);
    for(const j of sides){l(6,16,j*x,9,c,5);p(w,j*x,12,j*(x+6),-4,j*(x-5),7)}
    rivet(k,-7,-16,5,c);break;
   case 76:
    for(let j=0;j<4;j++){const X=j*11-13,Y=-(j%2?13:3)-y*(.75-.1*j);
     p(c,X-5,15,X-6,Y+7,X+2,Y,X+6,15);p(w,X-5,Y+7,X+2,Y,X+1,Y+15)
    }bx(-19,12,47,4,w);break;
   case 77:
    for(const j of sides){l(j*(26-x),-18,j*(6-x*.33),18,c,5);l(j*(26-x),-18,j*(9-x),-12,w,4)}
    if(t>.5)p(w,-17,10,1,-3,19,9,1,4);break;
   case 78:
    for(const j of sides){
     for(let m=0;m<3;m++){const X=j*(x*.74+5+m*6);l(X,-17+m*4,X,17-m*4,m===0?w:c,3)}
    }l(-10,0,10,0,hotEdge,5);break;
   case 79:{
    const Y=-20+35*t;
    p(c,-18,Y-18,18,Y-18,18,Y+5,-18,Y-3);p(w,-18,Y-5,18,Y+2,18,Y+7,-18,Y);
    for(const j of sides)l(j*3,15,j*(x+5),20,sun,3);break
   }
   case 80:
    for(let j=0;j<2;j++){
     const Y=7+9*j;
     p(j?hot:c,-24,Y-2,3,Y-6,13+x,Y-15,10,Y,-24,Y+3);
     bx(j*11+x*.66,Y-12,6,3,w)
    }break;
   case 81:
    for(let j=0;j<6;j++){
     const a=Math.PI*j/3-.56,v=u<.5?x*.66:32*(1-u);
     leaf(k,Math.cos(a)*v,Math.sin(a)*v,a,j%2?11:17,j%2?c:'#ffcfe6')
    }d(0,0,6,9,w);break
  }
 }
 return {fire,hit}
})();
