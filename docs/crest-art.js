'use strict';
// Each cast starts with its own movement. These marks do not change hitboxes:
// the active swords, magnetic wall and shock waves still draw their exact reach.
const CrestArt=(()=>{
 function line(g,c,w,...points){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();
  for(let i=0;i<points.length;i+=2)i?g.lineTo(points[i],points[i+1]):g.moveTo(points[i],points[i+1]);
  g.stroke()
 }
 function poly(g,c,...p){
  g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  g.closePath();g.fill()
 }
 const white='#fffbdc',dark='#0c1a35',amber='#ffce5d';
 function at(g,x,y,a,fn){
  g.save();g.translate(x,y);g.rotate(a);fn();g.restore()
 }
 function sword(g,c){
  poly(g,dark,-5,5,-5,-26,0,-39,5,-26,5,5);
  poly(g,c,-4,3,-4,-24,0,-37,4,-24,4,3);
  poly(g,white,0,1,0,-34,4,-24,3,1);
  line(g,amber,5,-9,0,8,0);line(g,'#a9a2cc',3,0,2,0,11)
 }
 function shield(g,c){
  const outline=[-13,-10,0,-15,13,-10,12,4,7,11,0,16,-7,11,-12,4,-13,-10];
  poly(g,dark,...outline);line(g,c,3,...outline);
  poly(g,c,-9,-7,0,-10,0,10,-7,3);
  line(g,white,2,-5,0,0,-5,6,0)
 }
 function leaf(g,c){
  poly(g,dark,-10,4,-4,-5,11,-6,5,5,-2,7);
  poly(g,c,-9,4,-3,-4,10,-5,4,4,-2,6);line(g,white,1.6,-6,4,4,-2)
 }
 function snow(g,c,h=15){
  for(let j=0;j<6;j++){
   g.rotate(Math.PI/3);
   line(g,c,2.3,0,0,0,-h);
   line(g,white,1.7,-4,-h*.79,0,-h*.47,4,-h*.79)
  }
 }
 function sigil(g,i,c,u){
  // The passive rises just above the character, leaving the feet unobscured.
  const size=.62+.4*Math.sin(Math.min(1,u*2)*Math.PI*.74);
  g.translate(0,-39-21*u);g.scale(size,size);
  switch(i){
   case 0:
    for(const a of [-1,1])at(g,8*a,1,a*.29,()=>{
     line(g,dark,10,0,7,0,-7);line(g,amber,6,0,7,0,-7);line(g,white,2,-2,1,-2,-5)
    });break;
   case 1:
    line(g,c,5,11,10,-12,0,11,-10);line(g,white,2,11,10,-12,0,11,-10);
    line(g,c,3,-11,0,17,0);break;
   case 2:snow(g,c,18);break;
   case 3:
    for(let s of [-1,1])at(g,8*s,5*s,.5*s,()=>{
     poly(g,c,-5,4,-5,-5,0,-14,5,-5,5,4);line(g,white,3,0,2,0,-7);line(g,amber,3,0,6,0,13)
    });break;
   case 4:at(g,0,0,-.49,()=>leaf(g,c));line(g,white,2,-23,6,-8,2);break;
   case 5:
    for(let s of [-1,1])poly(g,c,3*s,-8,14*s,-6,7*s,13);
    line(g,white,3,-13,-6,0,-10,13,-6);break;
   case 6:shield(g,c);break;
   case 7:ElementArt.star(g,0,0,15,c);ElementArt.star(g,11,-8,5,white);break
  }
 }
 function active(g,f,z,quiet){
  const i=f.id,c=f.color,u=1-z,k=quiet?.7:1-z*z*z,v=quiet?.36:u;
  g.lineJoin='bevel';
  if(f.kind==='sigil'){sigil(g,i,c,v);return}
  if(i===0||i===1||i===2||i===12||i===13)g.rotate(f.a);
  if(f.fan){
   for(let j=-2;j<=2;j++)at(g,9,0,j*(.34-.23*k),()=>{
    const x=18+(54-7*Math.abs(j))*k;
    poly(g,j%2?'#ffc662':'#74efd2',x-38,-1,x,-4,x+23,0,x,4,x-38,1);
    line(g,white,2,x-19,0,x+15,0)
   });
   return
  }
  switch(i){
   case 0: // Two parallel muzzle flashes draw apart.
    for(let side of [-1,1])at(g,4+45*k,(10+14*k)*side,side*.075,()=>{
     poly(g,c,-42,-2,1,-5,24,-3,57,0,21,4,-42,2);line(g,white,2,-14,0,40,0);
     poly(g,white,-18,7,-9,1,0,2,-10,8)
    });break;
   case 1:{ // Opposed sight brackets snap into the line of fire.
    const h=9+31*(1-k),x=45;
    for(let side of [-1,1]){
     line(g,c,4,x-5,side*h,x+15,side*h,x+15,side*(h-6));
     line(g,white,2,x-9,side*(h-4),x+11,side*(h-4))
    }
    line(g,c,3,8,0,83*k,0);ElementArt.star(g,52,0,8,c);break
   }
   case 2:
    for(let j=-1;j<=1;j++)at(g,k*86+j*21,j*16,-.23,()=>{
     poly(g,c,-83,7,-20,-4,39,-6,7,0,-18,2);line(g,white,2,-32,0,23,-5)
    });break;
   case 3:
    for(let j=0;j<4;j++)at(g,(j-1.5)*(8+16*k),-18-31*k+Math.abs(j-1.5)*13,(j-1.5)*k*.48,()=>sword(g,c));
    break;
   case 4:
    for(let j=-2;j<=2;j++)at(g,24*j,9+.7*Math.abs(j),.19*j,()=>{
     const h=(65-14*Math.abs(j))*(.11+.89*k);
     poly(g,c,-9,0,-9,-h*.6,0,-h,9,-h*.6,11,0);
     poly(g,white,0,-h,8,-h*.61,1,-h*.35,-3,-h*.56)
    });break;
   case 5:
    for(let j=-3;j<=3;j++)at(g,18*j*k,-16-k*(34+8*Math.cos(j*2)),j*.46+v,()=>{
     poly(g,c,-6,0,0,-19,6,0,0,10);poly(g,white,0,-17,5,0,0,5)
    });break;
   case 6:
    for(const s of [-1,1])at(g,s*(15+31*k),-15,0,()=>{
     for(let v of [-1,1])line(g,c,4,v*14,6,v*14,-13,v*4,-13);
     line(g,white,3,-5,1,5,1);line(g,white,3,0,-4,0,6);
     line(g,c,4,-13,10,13,10)
    });break;
   case 7:
    for(let s of [-1,1])at(g,s*(19+17*k),-7,0,()=>{
     line(g,c,6,-s*10,-27,s*8,-21,s*10,15,-s*10,21);
     line(g,white,3,-s*10,-26,s*6,-20,s*8,14,-s*10,21);
     for(let j=0;j<4;j++)line(g,j%2?'#81ecff':c,2,s*31*(1-k),j*7-15,s*10,j*7-15)
    });break;
   case 8:
    for(let j=-3;j<=3;j++)at(g,j*20+17-44*k,-109-16*Math.cos(j*2)+116*k,.34,()=>{
     line(g,c,3,0,-32,0,6);poly(g,white,-5,-1,0,12,5,-1);leaf(g,c)
    });break;
   case 9:
    for(let side of [-1,1]){
     const x=side*(19+47*k),y=-10-24*Math.sin(v*3.14);
     line(g,c,3,x-side*41,y+23,x-side*18,y+20,x,y);
     for(let j=0;j<3;j++)at(g,x-j*7*side,y+j*7,-.64*side+j,()=>leaf(g,j===1?white:c))
    }break;
   case 10:
    for(let s of [-1,1])for(let j=-1;j<=1;j++){
     const x=s*(28+88*(1-k)),y=j*27;
     line(g,c,3,x+s*50,y*1.46,x,y);
     poly(g,c,x+s*11,y-9,x-s*18,y,x+s*11,y+9,x,y);
     line(g,white,1.8,x-s*10,y,x+s*20,y)
    }break;
   case 11:
    for(const s of [-1,1])at(g,17*s*(1-k),-13,s*.75,()=>{
     poly(g,c,-4,56,-6,-38,0,-65,6,-38,3,56);
     line(g,white,2,0,-56,0,38)
    });
    break;
   case 12:
    for(let s=-2;s<=2;s++){
     const x=26+k*(23-4*Math.abs(s)),y=22*s*k;
     poly(g,s%2?c:'#ffe596',x-5,y-10,x+4,y-8,x+4,y+8,x-5,y+10);
     line(g,white,2,x+5,y-8,x+5,y+8)
    }break;
   case 13:
    for(let j=-1;j<=1;j++)at(g,19+k*78-Math.abs(j)*22,j*21,0,()=>{
     line(g,c,7,-32,-13,0,0,-32,13);line(g,white,2,-32,-13,0,0,-32,13)
    });break;
   case 14:{
    const pts=[[-78,0],[-43,-51],[-10,-29],[29,-68],[76,-9]];
    for(let j=0;j<pts.length;j++){
     const [x,y]=pts[j],[px,py]=pts[j-1]||pts[j];
     if(k<j*.14)continue;
     line(g,c,2,px*k,py*k,x*k,y*k);ElementArt.star(g,x*k,y*k,8+j%2*4,c)
    }break
   }
   case 15:
    for(let j=-3;j<=3;j++){
     const x=j*20+(1-k)*54,y=-45+j*j*5-(1-k)*77;
     line(g,c,3,x+31,y-43,x+10,y-10,x,y);ElementArt.star(g,x,y,9,c)
    }
  }
 }
 function accent(g,f,z){
  const u=1-z,c=f.color,k=f.kind,v=1-z*z;
  g.translate(f.x,f.y);
  if(k==='ascend'||k==='loot'){
   // Coins and relics rise vertically, with falling splinters of light.
   const n=k==='ascend'?9:5;
   for(let i=0;i<n;i++){
    const j=i-(n-1)/2,x=j*(7+v*5),a=Math.sin(24*i+1),y=9-(v*(k==='ascend'?89:62))*(.78+.22*a);
    line(g,c,1.6,x,y+21*z,x,y);ElementArt.star(g,x,y,(i%2?5:9)*z,c)
   }
   return
  }
  if(k==='focus'||k==='chargeLock'){
   const focus=k==='focus';
   g.rotate(focus?0:f.a);
   for(const s of [-1,1]){
    const x=focus?s*(30-17*v):26,y=focus?12-43*v:s*(9+24*z);
    if(focus){
     poly(g,c,x-6,y,x,y-13,x+6,y,x,y+14);line(g,white,2,x-2,y-2,x,y-7,x+2,y-1)
    }else line(g,c,3,x-11,y+6*s,x,y,x+5,y+5*s)
   }
   if(focus)for(let j=0;j<5;j++)ElementArt.star(g,-21+10*j,15-56*v-8*Math.cos(j*13),6*z,c);
   else ElementArt.star(g,26,0,9*v,c);
   return
  }
  if(k==='gateFlicker'){
   for(let j=-3;j<=3;j++){
    const x=6*j,y=24-61*u+13*Math.cos(j*23);
    line(g,c,j%2?3:5,x,y,x,y-46*z);line(g,white,1,x,y,x,y-22*z)
   }
   return
  }
  if(k==='syncHit'||k==='morph'){
   for(let s of [-1,1])at(g,0,0,(k==='morph'?.42:.76)*s,()=>{
    const x=(k==='syncHit'?6:15)*z,h=f.r*(.36+.57*v);
    line(g,c,4,-h+x*s,0,h+x*s,0);line(g,white,1.7,-h*.81+x*s,0,h*.81+x*s,0);
    ElementArt.star(g,h+x*s,0,6*z,c)
   });
   return
  }
  if(k==='thrust'){
   g.rotate(f.a);
   for(let s of [-1,1])poly(g,c,13,s*9,33,s*3,(32+f.r)*v,s*19,39,s*9);
   line(g,white,2,19,0,41+f.r*v,0);return
  }
  if(k==='glint'){
   const s=clamp(f.r*.32,4,14);
   for(let i=-1;i<=1;i++)ElementArt.star(g,i*(6+17*v),-v*(i?12:29),s*(i?.76:1)*z,i?c:white)
  }
 }
 return {active,accent}
})();
