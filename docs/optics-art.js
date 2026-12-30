'use strict';
// World-space streaks. The caller already translates to the start of the
// measured segment and restores the canvas before hostile bullets are painted.
const OpticsArt=(()=>{
 const inks=['','#ffe276','#62fbe7','#54fdec','#88eaff','#b1e0ff','#ffc455','#89ffd8','#b8ff84','#9bff9d','#ff9bec','#ff79bb','#ffd360','#ffbb50','#bbacff','#cbd4ff'];
 const dark='#111332',white='#fffce7';
 function path(g,c,w,...v){
  g.beginPath();g.moveTo(v[0],v[1]);
  for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  else{g.closePath();g.fillStyle=c;g.fill()}
 }
 function gem(g,x,y,c,z=1){
  g.save();g.translate(x,y);g.scale(z,z);
  path(g,dark,0,-10,0,0,-16,10,0,0,15);
  path(g,c,0,-8,0,0,-13,8,0,0,12);
  path(g,white,0,-5,-2,0,-12,3,0,-2,5);
  g.restore()
 }
 function gleam(g,x,y,c,h){
  path(g,c,0,x-h,y,x-h*.2,y-h*.19,x,y-h*1.28,x+h*.2,y-h*.19,x+h,y,x+h*.2,y+h*.19,x,y+h*1.28,x-h*.2,y+h*.19);
  path(g,white,2,x-3,y,x+3,y)
 }
 function draw(g,f,z,t,calm){
  if(z<=0)return;
  const id=f.id,c=inks[id],d=f.len,h=f.n,u=calm?.56:1-z,k=calm?1:.55+.45*z;
  g.globalAlpha*=Math.min(1,3*z)*(calm?.74:1);g.lineJoin='bevel';
  const p=(col,w,...q)=>path(g,col,w,...q);
  const stroke=(a,b,w,col=c)=>{p(dark+'c0',w+4,a,0,b,0);p(col,w,a,0,b,0);p(white,Math.min(2.5,w*.39),a,0,b,0)};
  switch(f.form){
   case 'mark':{
    const r=Math.max(16,h+9);
    if(id===8){
     for(const sign of [-1,1]){
      const x=r*.75*sign,y=-r-29+u*10;
      p(dark,8,x,y,0,y+16);p(c,4,x,y,0,y+16);
      p(c,0,x,y,x*.78,y-12,0,y+9);p(white,1.7,x*.6,y,x*.23,y+6)
     }
     break
    }
    if(id>=14){
     for(const sign of [-1,1]){
      gleam(g,sign*(r+4),0,c,9);
      p(c,2,sign*r,5,sign*r*.52,r*.8,0,r*.97)
     }
     break
    }
    for(const a of [-1,1])for(const b of [-1,1]){
     p(dark,6,a*r,b*r*.52,a*r,b*r,a*r*.52,b*r);
     p(c,3.6,a*r,b*r*.52,a*r,b*r,a*r*.52,b*r);
     p(white,2,a*r,b*r,a*(r-4),b*(r-4))
    }
    break
   }
   case 'mirror':
    g.translate(0,-10);g.transform(1,.22,0,1,0,0);
    p('#142c4ecc',0,-13,-16,0,-31,14,-19,14,18,0,31,-13,14);
    p(c,3,-13,-16,0,-31,14,-19,14,18,0,31,-13,14,-13,-16);
    p(c+'8c',0,-10,-1,10,-19,10,-8,-10,10);p(white,2,-8,12,9,-3);
    gleam(g,-11,-14,c,8);break;
   case 'brand':{
    const e=f.actor;if(!e||e.hp<=0)return;
    g.translate(e.x-f.x,e.y-f.y-e.r-21);
    p(dark,7,-11,-12,0,7,11,-12);p(c,3,-11,-12,0,7,11,-12);
    gem(g,0,-10,c,.63);break
   }
   case 'cell':
    for(let i=0;i<h;i++)gem(g,(i-(h-1)*.5)*13,-40,i===1?'#ffcf56':c,.77);
    break;
   case 'ice':gem(g,0,0,c);break;
   case 'prism':
    g.translate(0,-8);gem(g,0,0,c,1.29);
    for(const dir of [-1,1])p('#ceffff',3,dir*21,14,dir*10,2,dir*22,-15);
    break;
   case 'rebound':{
    if(d<2)break;
    g.rotate(f.a);
    stroke(0,d,(9-h*1.5)*k,h===2?'#fff387':c);
    for(let x=19+u*85;x<d-16;x+=85){
     p('#572a34',7,x-11,-10,x,0,x-11,10);
     p('#ffef86',3,x-11,-10,x,0,x-11,10)
    }
    if(h<2){
     p('#542135',0,d-23,-16,d,-3,d-3,15,d-20,6);p(white,3,d-19,-11,d,-3,d-5,11);
     gleam(g,d-5,-3,'#ffda63',15*k)
    }
    break
   }
   case 'plate':{
    g.rotate(f.a);
    if(d<9)return;
    const m=Math.max(2,Math.round(d/23)),w=d/m;
    p(dark,8,0,1,d,1);p(c,4,0,1,d,1);
    for(let i=0;i<m;i++){
     const x=i*w;
     p('#6c492c',0,x+2,-7,x+w*.5,-13,x+w-2,-7,x+w-2,6,x+w*.5,11,x+2,6);
     p(i%2?c:'#ffefa3',0,x+2,-7,x+w*.5,-13,x+w-2,-7,x+w-2,2,x+w*.5,-2,x+2,2);
     p(white,2.7,x+2,-7,x+w*.5,-12,x+w-2,-7)
    }
    gem(g,d*.5,-1,'#ff973a',.75);break
   }
   case 'rail':{
    g.rotate(f.a);
    for(const a of [-1,1]){
     p('#103142b0',7,0,a*8,d,a*22);p(c,2,0,a*8,d,a*22);
     for(let j=1;j<=3;j++){
      const x=d*(j-u)*.33,y=a*(8+x/Math.max(1,d)*14);
      p(white,2,x+12,y+4*a,x,y,x+12,y-6*a)
     }
    }
    break
   }
   case 'in':{
    g.rotate(f.a);
    if(id===7){
     const x=d*u;p(c,2,0,0,x,0);
     gem(g,x,0,'#ffc551',.86)
    }else{
     p('#260e2fbc',7,0,0,d,0);p(c,2,0,0,d,0);
     for(let j=0;j<Math.floor(d/31);j++)p(white,2,(j+u)*31,-5,(j+u)*31+8,0,(j+u)*31,5);
     p(c,4,d-23,-11,d,0,d-23,11)
    }
    break
   }
   default:
    if(d<3)return;
    g.rotate(f.a);
    switch(id){
     case 1:
      p(c,1.9,0,0,d,0);
      for(let x=u*50;x<d;x+=50)p(white,3,x-9,0,x+2,0);
      break;
     case 2:case 3:{
      const h=(id===2?8:13)*k;
      p('#13425eab',0,0,-h,0,h,d*.57,h*.69,d,0);
      p(c,0,0,-h*.78,d*.63,-h*.54,d,0,d*.44,h*.54,0,h*.72);
      p(white,0,0,-h*.44,d,0,0,1);
      p('#8cfaff',2.2,0,h,d*.35,h+6,d*.72,h);
      break
     }
     case 4:case 5:{
      p('#c5ffff',2.2,0,0,d,0);
      for(let j=0;j<4;j++){
       const x=d*j*.25;
       p(c,0,x,-6*k,x+d*.23,0,x,5*k);p(white,1.8,x,-4*k,x+d*.21,0)
      }
      gem(g,0,0,c,.86);break
     }
     case 6:
      stroke(0,d,7*k,'#ff9c27');
      for(let x=26+u*69;x<d-12;x+=69){
       p(dark,6,x-5,-8,x+5,0,x-5,8);p(c,3.5,x-5,-8,x+5,0,x-5,8)
      }
      gleam(g,0,0,'#ffe68f',11);break;
     case 7:
      stroke(0,d,11*k);
      for(let x=0;x<d-27;x+=39)p('#ffd35b',2,x,7,x+11,-6,x+24,6);
      break;
     case 9:
      g.scale(1,h||1);
      p('#7dffab41',0,0,0,d*.77,-23,d,0,d*.26,11);
      p(c,3,0,0,d,0);
      for(let x=u*60;x<d-20;x+=60){
       p(c,0,x,0,x+17,-16,x+13,-2,x,5);p(white,1.7,x,2,x+17,-13)
      }
      break;
     case 11:
      p('#43103dd1',0,0,-6,d*.4,-10*k,d,0,d*.4,10*k,0,5);
      p(c,0,0,-4,d*.64,-6*k,d,0,d*.47,3);p(white,2,0,-2,d,0);break;
     case 14:
      stroke(0,d,3.5*k);
      for(let x=d*.23;x<=d;x+=d*.33)gleam(g,x,0,'#f9f2ff',9*k);
      gleam(g,d,0,c,12);break;
     case 15:
      stroke(0,d,9*k,'#9d83fd');
      p('#efe6ff',0,0,11*k,0,-11*k,d*.79,0);gleam(g,0,0,'#a1dfff',21*k);
      for(let x=27+u*99;x<d-21;x+=99)gleam(g,x,0,white,7);
      break
    }
  }
 }
 return {draw}
})();
