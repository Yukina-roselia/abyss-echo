'use strict';
// Readiness, contact and ricochet marks for short-range weapons.
// Field decals sit under enemies. Incoming projectiles are drawn last.
const CrossfireArt=(()=>{
 const ice='#86ecff',white='#fffee7',gold='#ffcd60',dark='#161333';
 const cos=Math.cos,sin=Math.sin;
 function spark(g,x,y,n,c,{rect}){
  rect(g,x-n,y-1,2*n,2,c);rect(g,x-1,y-n,2,n*2,c);
  rect(g,x-1.5,y-1.5,3,3,white)
 }
 function shadowGun(g,o,z,k){
  const {weapon,circle,line,glow}=k;
  g.save();g.translate(o.x,o.y);g.rotate(o.a);
  g.globalAlpha*=z;
  glow(g,0,0,37,'#50f5ff',.35);
  circle(g,0,0,13,'#2f4561',true);
  circle(g,0,0,14,ice,false,1.8);
  for(const j of [-1,1])line(g,-14,18*j,13,11*j,'#66bff8',2);
  if(cos(o.a)<0)g.scale(1,-1);
  g.drawImage(weapon(9),-19,-13,48,28);
  spark(g,27,0,5,ice,k);g.restore()
 }
 function ground(g,r,t,k){
  const b=r.buffs,{circle,line,rect,glow,calm}=k;
  for(const s of b.wicks||[]){
   const {u,v}=s;
   g.save();g.globalAlpha*=clamp((s.end-t)*5,0,1);
   line(g,u.x,u.y,v.x,v.y,'#812b31',5);
   line(g,u.x,u.y,v.x,v.y,'#ff9033',3);
   line(g,u.x,u.y,v.x,v.y,'#ffe586',1);
   const n=Math.ceil(dist(u,v)/13);
   for(let j=0;j<=n;j++){
    const x=u.x+(v.x-u.x)*j/n,y=u.y+(v.y-u.y)*j/n;
    const f=calm?3:(9*j+t*27)%11;
    rect(g,x-1.5,y-f,3,4,'#ff813a');rect(g,x-1,y-f-2,2,3,white)
   }
   g.restore()
  }
  const bolt=b.bolt;
  if(bolt?.end>t){
   circle(g,bolt.x,bolt.y,7,dark,true);
   circle(g,bolt.x,bolt.y,5,'#ff8929',true);
   spark(g,bolt.x,bolt.y,8,'#ffe98a',k)
  }
  for(const w of b.rails||[]){
   const [u,v]=w.v;
   if(!u.life||!v.life||!r.sight(u,v))continue;
   const x=(u.x+v.x)/2+cos(4+9*t)*4,y=(u.y+v.y)/2+sin(9*t)*4;
   for(const a of [u,v]){
    line(g,a.x,a.y,x,y,'#178ed9ab',5);line(g,a.x,a.y,x,y,'#d8ffff',1.7)
   }
  }
  if(b.shade?.end>t){
   const q=b.shade;
   shadowGun(g,q,Math.min(.86,(q.end-t)*3),k)
  }
  for(const e of r.enemies)if(e.brittle?.until>t&&e.hp>0&&!e.shielded){
   const h=e.r+8;
   for(let j=0;j<6;j++){
    const a=j*TAU/6;
    g.save();g.translate(e.x+h*cos(a),e.y+h*sin(a));g.rotate(a);
    rect(g,-3,-3,7,6,'#356eb4');rect(g,-3,-2,9,4,ice);
    rect(g,2,-1,7,2,white);g.restore()
   }
  }
 }
 function effect(g,f,z,k){
  const {circle,line,rect,glow}=k,c=f.echo?'#6ffdfd':gold,u=1-z;
  switch(f.kind){
   case 'spectre':shadowGun(g,f,z,k);break;
   case 'scatterKick':{
    g.translate(f.x,f.y);g.rotate(f.a);
    const n=f.len*(1-z*z),w=19+u*11;
    for(const j of [-1,1]){
     line(g,n*.2,2*j,n-9,w*j,c,1.8+2*z);
     line(g,n,w*.3*j,n-12,w*.91*j,white,2.5);
     line(g,n-14,w*j,n-38,(w+1)*j,c,1.8)
    }
    line(g,n*.26,0,n+3,0,white,1.4+4*z);break
   }
   case 'rainmark':
    circle(g,f.x,f.y,41,ice+'4a',false,1.5);
    circle(g,f.x,f.y,40*z,ice,false,1.6);
    for(const j of [-1,0,1])rect(g,f.x+11*j-2,f.y-60+u*19,4,9,ice);
    break;
   case 'rainfall':
    for(let j=0;j<5;j++){
     const y=f.y+sin(19*j)*19-32*z*z,x=f.x+cos(j*4)*27;
     line(g,x+7*z,y-50*z,x,y,'#498def',5);line(g,x+7*z,y-50*z,x,y,white,2.1);
     spark(g,x,y,6*z+1,ice,k)
    }
    circle(g,f.x,f.y,42*(1-z*z),ice,false,3*z);
    break;
   case 'turnstar':
    spark(g,f.x,f.y,9*z+1,'#e6afff',k);break;
   case 'shatterIce':
    g.translate(f.x,f.y);glow(g,0,0,f.r,'#38c6ff',.46*z);
    circle(g,0,0,f.r*(1-z*z),ice,false,1+z*3);
    for(let j=0;j<11;j++){
     g.rotate(TAU/11);
     const n=f.r*(.6+.08*(j%4))*(1-z*z);
     line(g,n-8*z,0,n+8*z,0,ice,5*z+2);
     line(g,n,0,n+10*z,0,white,2*z+1);
     if(!(j%3))spark(g,n,0,7*z,ice,k)
    }break;
   default:return false
  }
  return true
 }
 function shots(g,b,k){
  const {rect,line,glow}=k;
  if(b.ready||b.squall||b.spectral){
   const c=b.echo||b.squall||b.spectral?ice:gold;
   rect(g,-39,-1,39,2,c);
   if(b.ready===2){glow(g,0,0,20,c,.5);spark(g,0,0,10,c,k)}
   for(const j of [-1,1])line(g,-22,6*j,-4,3*j,c,1.43)
  }else if(b.starlet)g.scale(.69,.69)
 }
 function ready(g,r,t,k){
  if(r.room.clear||!r.p.hp)return;
  const p=r.p,b=r.buffs,w=r.held;
  const {circle,rect,glow,scene}=k,id=w.id;
  if(![0,1,3].includes(id))return;
  const wind=id===1&&b.windward>t,rain=id===3&&p.chain>=.62;
  if(id!==0&&!wind&&!rain)return;
  scene.upright(g,p.x,p.y,()=>{
   g.save();g.translate(p.x,p.y);
   if(id===0){
    const n=(w.fired||0)%6;
    if(b.cockAt==null||b.cockAt<=t||n===5){
     const a=scene.facing(p.a),x=cos(a)*38+6*Math.sign(cos(a)),y=sin(a)*38-5;
     glow(g,x,y,14,gold,.38);spark(g,x,y,n===5?9:5,gold,k)
    }
    if(n){
     for(let i=0;i<6;i++){
      const x=i*5-14,y=24;
      rect(g,x-1,y-1,5,6,dark);rect(g,x,y,3,4,i<n?gold:'#53445a')
     }
     if(n===5)spark(g,12,26,4,gold,k)
    }
   }else{
    const a=scene.facing(p.a);
    g.rotate(a);g.translate(36,0);
    glow(g,0,0,19,ice,.45);
    if(wind){
     for(const y of [-5,4]){rect(g,-8,y,15,2,ice);rect(g,2,y,8,2,white)}
     spark(g,8,0,8,ice,k)
    }else for(const x of [-12,-7,-2]){rect(g,x,-9,3,5,ice);rect(g,x,-10,3,2,white)}
   }
   g.restore()
  })
 }
 // Draw in barrel coordinates after the grip and before the recoil flash.
 // Shapes signal the mechanism even at rest. Only the first few firing
 // frames are luminous, so they do not mask the target during rapid fire.
 function muzzle(g,id,x,z,t,alt,echo,k){
  const {rect,line,circle,glow,calm}=k;
  const cold=echo?'#a2fffd':'#93eaff',hot=echo?'#4df1ff':gold;
  const flash=clamp((z-.22)/.78,0,1);
  const fire=(u,v,c,span)=>{
   if(!flash)return;
   const n=span*(.36+.64*flash);
   glow(g,u,v,n*1.3,c,.39*flash);
   rect(g,u-1,v-3,n*.48,6,c);
   rect(g,u+2,v-1,n,2,c);
   rect(g,u,v-2,n*.57,4,white)
  };
  const flake=(i,n,c)=>{
   const a=TAU*i/n+(calm?0:t*1.8),d=8+flash*6;
   rect(g,cos(a)*d-1,sin(a)*d-1,3,3,c)
  };
  switch(id){
   case 0:case 2:case 3:case 4:case 5:case 7:case 8:case 9:
   case 12:case 33:case 35:case 40:case 47:case 48:case 53:case 61:case 69:break;
   default:return false
  }
  g.save();g.translate(x,-1);
  if(calm)z=0;
  switch(id){
   case 0:
    if(flash){
     fire(1,0,hot,22);
     for(const i of [-1,1])line(g,6,i*2,11+5*flash,i*9,hot,2)
    }break;
   case 2:
    // Break-action twin bores and the sliding fore-end.
    if(z>.07){
     rect(g,-20-z*4,5,12,3,'#b94d2b');rect(g,-18-z*4,5,8,1,hot)
    }
    if(flash)for(const i of [-1,1]){
     g.save();g.translate(0,i*3);g.rotate(.13*i);fire(0,0,hot,i===1?23:28);
     line(g,6,0,17,i*5,hot,2);g.restore()
    }break;
   case 3:
    fire(2,0,cold,17);
    if(flash)for(let j=0;j<3;j++)line(g,-24+j*4,-3,-22+j*4,-6,cold,1.5);
    break;
   case 4:
    g.translate(-5,0);for(let i=0;i<6;i++)flake(i,6,cold);
    if(flash)for(const i of [-1,1])line(g,0,0,19*flash,i*9,cold,2.8);
    spark(g,1,0,4+5*flash,cold,k);break;
   case 5:
    if(flash)for(const i of [-1,1]){
     line(g,-5,8*i,4,3*i,cold,3);line(g,4,3*i,8,6*i,white,2);
     line(g,8,6*i,21*flash,0,cold,3);spark(g,-5,i*8,4,cold,k)
    }break;
   case 7:case 53:{
    const c=id===7&&!echo?'#ff7436':hot;
    if(flash)fire(0,0,c,18);
    else if(id===7){rect(g,-3,-1,9,3,c);rect(g,0,0,4,1,white)}
    else spark(g,-7,0,4,c,k);
    break
   }
   case 8:case 40:{
    const c=echo||id===40?cold:'#e9a3ff';
    if(flash)for(let j=0;j<3;j++)spark(g,6+j*6,(j-1)*7*flash,(4-j)*flash,c,k);
    else if(id===8)spark(g,-7,0,3,c,k);
    break
   }
   case 9:
    if(flash){
     line(g,-4,0,47*flash,0,cold,5);line(g,1,0,49*flash,0,white,2);
     spark(g,6,0,11*flash,cold,k);
     line(g,0,-3,16,-9,cold,1.3);line(g,0,3,16,9,cold,1.3)
    }break;
   case 12:
    if(flash)for(let i=0;i<3;i++){
     const y=(i-1)*6;
     line(g,-1,y,15*flash,y*1.6,cold,2);rect(g,4,y-2,6,4,echo?cold:'#b3ff70')
    }break;
   case 33:case 48:
    if(flash)for(const j of [-1,1]){
     const n=14*flash;
     line(g,0,0,n,j*6,white,2);
     line(g,n,j*6,n+3,j*10,id===33?'#ffb4bd':cold,2)
    }break;
   case 35:
    g.translate(-9,0);
    if(flash){circle(g,0,0,11+6*flash,hot,false,1.6);fire(6,0,hot,16)}
    g.rotate(calm?0:t*3);line(g,0,0,0,-6,white,1.6);line(g,0,0,4,1,hot,1.5);
    break;
   case 47:
    fire(0,0,hot,alt?31:16);
    if(alt&&flash)circle(g,0,0,5+11*flash,hot,false,2.7);
    else if(flash)for(const i of [0,1,2])rect(g,-20+i*5,-4,2,4,i===1?white:hot);
    break;
   case 61:
    if(flash)for(const i of [-1,0,1]){
     const n=13+i*5;
     line(g,-2,0,n,i*6*flash,cold,1.7);rect(g,n,i*6*flash-1,3,3,white)
    }break;
   case 69:
    if(flash){fire(0,0,hot,26);spark(g,-4,-6,7*flash,hot,k)}
    if(!calm)for(let i=0;i<3;i++){
     const u=(t*1.9+i/3)%1;
     rect(g,-12-7*u,-9-13*u,2+3*u,2+3*u,u>.73?'#aeedff4a':'#ffe6c8b3')
    }break
  }
  g.restore();return true
 }
 return {ground,effect,shots,ready,muzzle}
})();
