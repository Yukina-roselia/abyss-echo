'use strict';
// Keep the flight lane open. Wing tips and notches sit outside hostile
// projectiles, which are painted after the allied effects.
const FletchingArt=(()=>{
 function draw(g,f,z,t,calm){
  const {l,p,d,s,w,i}=ArmsFX.kit(g),c=f.color,n=f.n,h=calm?.43:1-z;
  g.globalAlpha=Math.min(1,z*2.7);g.rotate(f.a);
  const strut=(x,y,u,v,a=3)=>{l(x,y,u,v,i,a+2);l(x,y,u,v,c,a)};
  const limb=(x,y,k)=>{
   strut(x,y,x+10,y+k*12,4);strut(x+10,y+k*12,x-3,y+k*28,4);
   l(x+3,y+k*5,x+7,y+k*12,w,2);d(x-3,y+k*28,3,4,w)
  };
  if(f.type==='perch'&&f.id===10){
   for(const k of [-1,1]){
    const y=k*(30+13*z);
    strut(25,9*k,5,y,4);strut(5,y,-31,y,4);
    p(c,-39,y,-19,y-12*k,-25,y,-16,y+6*k);
    l(-33,y,-24,y-7*k,w,2);d(4,y,4,5,w)
   }
  }else if(f.type==='perch'){
   g.globalAlpha*=.75;
   for(const k of [-1,1]){
    p(c,-15,0,-24,k*15,0,k*8,7,0);
    l(-22,k*21,-12,k*24,c,3);l(-12,k*24,4,k*17,c,3)
   }
   d(0,0,18,7,i);d(0,0,14,4,w)
  }else if(f.type==='wing'||f.type==='nock'){
   const wing=f.type==='wing',x=wing?h*13:27+h*18;
   for(const k of [-1,1]){
    if(wing){
     limb(x,0,k);l(x-3,28*k,x-17*z,0,c,1.8);
     if(f.id===9){
      p('#7cbe48',x-10,25*k,x-26,29*k,x-39,48*k,x-16,39*k);
      l(x-4,24*k,x-34,43*k,c,3);d(x-39,46*k,5,4,w)
     }
    }
    else{
     const y=k*(8+h*8);
     p(c,x-19,2*y,x+11,y,x+2,y,x+7,y*.64,x-8,y);
     d(x-7,y,6,2,w)
    }
   }
   if(wing){d(x,0,10,5,w);l(x-13,0,x+33,0,c,2);d(x+35,0,9,3,w)}
   else if(f.id===1)for(let j=0;j<Math.min(6,Math.round(n*10));j++){
    const u=j*10-23;
    strut(u,-44,u,-35,5);d(u,-44,2,4,w)
   }
  }else if(f.type==='leaves'){
   for(const k of [-1,1]){
    const x=k*(n+21),y=-6;
    strut(x-5*k,y+18,x-16*k,y+27);
    l(x,y-8,x,y+16,i,5);l(x,y-8,x,y+16,c,2);
    p('#51bc5a',x,y-7,x+k*11,y-19,x+k*27,y-23,x+k*21,y-2,x+k*11,y+7,x,y+11);
    l(x,y+7,x+k*23,y-18,c,4);l(x+5*k,y+2,x+11*k,y-5,w,3);
    l(0,-n-15,k*12,-n-25,c,4)
   }
   d(0,-n-17,4,7,w)
  }else if(f.type==='crag'){
   for(const k of [-1,1]){
    const x=-24-h*16,y=29*k;
    p('#d69032',x,y,x-36,y*1.26,x-15,y*.84,x-34,y*.48,x+5,y*.54);
    l(x-39,y*1.21,x+4,y*.75,c,4);d(x-2,y*.75,7,3,w);d(x-56,y*1.28,7,3,c)
   }
  }else if(f.type==='ice'||f.type==='chip'){
   const ice=f.type==='ice';
   for(let j=0;j<4;j++){
    g.rotate(Math.PI/2);const x=ice?10:6+15*h;
    p(c,x,-4,x+11,0,x,5,x-3,0);l(x,0,x+8,0,w,2)
   }
  }else if(f.type==='magnet'){
   for(const k of [-1,1]){
    l(-24,18*k,12,18*k,i,6);
    l(-24,18*k,12,18*k,c,3);l(11,18*k,26,6*k,w,3);
    d(-16,k*18,7,5,k>0?'#76deff':'#ff966d')
   }
  }else if(f.type==='rack'){
   for(let j=0;j<n;j++){
    const y=(j-(n-1)*.5)*13;
    l(-33,y,-53,y,i,5);l(-33,y,-53,y,c,2);
    d(-32,y,8,5,c);d(-28,y,4,3,w)
   }
  }else if(f.type==='gold'){
   const x=n*h;
   l(x-25,0,x+11,0,i,5);l(x-25,0,x+11,0,c,3);
   p(c,x+17,0,x-5,9,x,0,x-5,-9);d(x+7,0,7,3,w)
  }else if(f.type==='pin'){
   s(0,-35,13,i);s(0,-35,10,c);s(0,-35,5,w);
   for(let j=0;j<n;j++)d((j-(n-1)/2)*9,-48,3,4,c)
  }else if(f.type==='wire'||f.type==='hook'){
   l(0,0,n,0,i,4);l(0,0,n,0,c,2);
   for(let x=12+(calm?0:t*41%28);x<n-7;x+=28){
    if(f.type==='wire')d(x,0,5,3,w);
    else{l(x-6,-5,x,0,w,2);l(x-6,5,x,0,w,2)}
   }
   d(n,0,8,6,c);d(n,0,4,3,w)
  }else if(f.type==='frost'||f.type==='star'){
   const ice=f.type==='frost';
   l(0,0,n,0,c+'77',ice?6:3);l(0,0,n,0,w,1);
   if(ice)for(let j=1;j*32<n;j++)d(j*32,0,6,9+h*11,c);
   else {s(0,0,10,c);s(n,0,13,c)}
   s(n*h,0,12,w)
  }else{
   const x=n*Math.min(1,h*1.5),tip=Math.min(n,x+29);
   p(c+'a3',0,0,x,-10*z,tip,0,x,10*z);
   l(0,0,tip,0,w,2);
   if(f.id===11){
    for(let j=0;j<3;j++)d(x-j*11,0,9,9-j*2,c);
    d(x,0,8,6,w)
   }else{
    strut(x-18,0,tip,0,6);l(x-11,0,tip,0,w,2);strut(x-11,-12,x-11,12)
   }
  }
 }
 return {draw}
})();
