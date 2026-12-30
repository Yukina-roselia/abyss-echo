'use strict';
// The centre flashes for two or three simulation steps. By the time smoke
// rises, the opening between its lobes is clear. All of this is under enemy fire.
const BurstArt=(()=>{
 const ice=['#26385e','#397ebc','#6be5ff','#d4ffff'],heat=['#471e36','#d23725','#ff822c','#ffdf56'],
 blue=['#202455','#6540db','#aa75ff','#67f3ff'],red=['#461638','#c41d4f','#ff5257','#ffbc6a'],
 ore=['#37182c','#bc352d','#ef8330','#ffe89d'],snow='#fffde1';
 const sparks={well:blue,nova:blue,rime:ice,forge:red,enemy:red,rivet:ore,boss:ore};
 function block(g,c,x,y,w,h){
  g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))
 }
 function puff(g,c,x,y,d){
  if(d<1.1)return;
  block(g,c,x-d,y-d*.39,2*d,.8*d);
  block(g,c,x-d*.74,y-d*.74,1.5*d,1.5*d);
  block(g,c,x-d*.4,y-d*.9,d*.86,1.86*d)
 }
 function spike(g,c,x,y,dx,dy,l,w){
  const cut=.21*l;
  g.fillStyle=c;g.beginPath();g.moveTo(x,y);
  g.lineTo(x+dx*cut-dy*w,y+dy*cut+dx*w);
  g.lineTo(x+dx*l,y+dy*l);
  g.lineTo(x+dx*cut+dy*w,y+dy*cut-dx*w);g.fill()
 }
 function flare(g,r,z,c){
  if(r<1)return;
  puff(g,c,0,0,r*.48);
  block(g,snow,-r,-r*.073,r*2,r*.15);
  block(g,snow,-r*.085,-r*.8,r*.18,r*1.58);
  puff(g,snow,0,0,r*.29)
 }
 function tiles(g,f,z,base,calm){
  const u=1-z;
  // Centres are the actual occupied cells. Spare corners and occluded
  // spokes never receive a flash, including during the nine-cell blast.
  for(const p of f.cells){
   const k=Math.min(1,z*2.5),h=calm?4:5+Math.sin(Math.min(1,u*1.65)*Math.PI)*9;
   g.globalAlpha=base*k;
   block(g,red[0],p.x-13,p.y-10,26,23);
   block(g,red[1],p.x-12,p.y-11,24,18);
   block(g,red[2],p.x-9,p.y-h,18,h+6);
   if(f.material==='forge'){
    block(g,'#531734',p.x-9,p.y-5,18,8);
    block(g,'#ffe286',p.x-6,p.y-4,12,3)
   }else{
    block(g,'#ffca64',p.x-7,p.y-h*.6,14,h*.7+2);
    block(g,snow,p.x-3,p.y-h,5,h+2)
   }
   g.globalAlpha=base*z;
   for(const n of [-1,1])block(g,n<0?'#ffda61':snow,p.x+n*9,p.y-11-u*(n>0?18:32),3,5)
  }
 }
 // Different fireballs have different silhouettes even without colour:
 // a guided shell rakes forward, bombardment throws a curtain of sparks,
 // and the last boss shockwave breaks into off-centre secondary plumes.
 function profile(g,f,z,r,base,cheap){
  const u=1-z,v=1-z*z*z,k=f.material,a=f.a,high='#ffda69';
  if(k==='guided'||k==='follower'||k==='rocket'){
   g.save();g.rotate(a);
   if(k==='rocket'){
    const x=r*(.22+.61*v),s=1+z*4;
    for(const j of [-1,1]){
     const y=r*v*j*.36;
     g.globalAlpha=base*.84;
     spike(g,'#fa6336',x*.36,y*.36,.88,.47*j,x*.7,s);
     spike(g,high,x*.61,y*.61,.88,.47*j,x*.36,.56*s);
     block(g,snow,x*.87,y,3,3)
    }
   }else{
    const scale=k==='guided'?1:.68;
    for(let j=-1;j<=1;j++){
     const x=r*v*(j?.83:1.04)*scale,y=j*r*v*.315;
     g.globalAlpha=base*(j?.8:1);
     const length=r*z*scale;
     spike(g,'#fb4526',x-length,y,1,0,length,9*z);
     spike(g,'#ffe354',x-length*.73,y,1,0,length*.89,4*z);
     block(g,snow,x,y,6*z,3)
    }
    if(k==='guided'&&u<.7)for(let j=0;j<3;j++){
     const d=-r*(.38+j*.14)*v,y=(j%2-.6)*r*.2;
     puff(g,'#894056',d,y,8*z);puff(g,high,d+3,y-2,5*z)
    }
   }
   g.restore()
  }else if(k==='siege'){
   g.globalAlpha=base;
   for(let i=-2;i<3;i++){
    const d=Math.abs(i),x=r*i*.27*v,h=r*(1.26-d*.37)*v;
    spike(g,'#eb4937',x,0,.15*i,-1,h,9*z);
    spike(g,high,x,0,.15*i,-1,h*.86,5*z);
    block(g,snow,x+.15*i*h-2,-h,4,6)
   }
   for(const i of [-1,1])spike(g,'#ffad3e',0,2,i,0,r*v,7*z)
  }else if(k==='mortar'){
   for(let i=0;i<(cheap?4:9);i++){
    const x=(i%2?-1:1)*(.29+.077*i)*r*v;
    const h=Math.sin(Math.PI*Math.min(1,u*1.21))*(.36+.42*Math.sin(2.53*i))*r;
    spike(g,'#da5930',x*.61,-h*.6,Math.sign(x)*.8,-.59,r*.53*z,5*z);
    g.save();g.translate(x,-h);g.rotate(i*1.31+u*3);
    block(g,'#392137',-5,-5,10,10);block(g,'#dd6d36',-4,-5,8,8);
    block(g,'#ffcf56',-4,-5,8,3);g.restore()
   }
  }else if(k==='boss'){
   for(let i=0;i<(cheap?3:6);i++){
    const h=u-i*.083;
    if(h<0||h>.47)continue;
    const tx=Math.cos(i*2.45+1),ty=Math.sin(i*2.45+1);
    const d=(.42+i*.065)*r;
    const size=Math.min(1,h*14)*(1-h/.47)*r*.21;
    g.save();g.translate(tx*d,ty*d*.81);
    puff(g,'#b64237',0,0,size);puff(g,high,-2,-2,size*.78);flare(g,size*1.25,z,snow);g.restore()
   }
  }else if(k==='enemy'){
   for(let i=0;i<4;i++){
    const a=i*TAU/4+TAU/8,x=Math.cos(a),y=Math.sin(a),d=r*v;
    spike(g,'#c81040',x*d,y*d,-x,-y,r*.45*z,8*z);
    spike(g,'#ff9a6a',x*d,y*d,-x,-y,r*.36*z,4*z)
   }
  }
 }
 // The red hot centre always means a hostile hit. Keep shards, pendulum
 // teeth and splitting pods inside the original warning area.
 function enemyArt(g,f,z,r,base){
  const a=f.accent,t=1-z,p=1-z*z*z,d=r*(.17+p*.73);
  const white='#fff6db',rim='#f33054';
  g.save();g.globalAlpha=base*Math.min(1,z*2.4);
  if(a==='bud'){
   for(let i=0;i<6;i++){
    const b=f.seed+i*TAU/6,x=Math.cos(b),y=Math.sin(b);
    g.save();g.translate(x*d*.65,y*d*.58-7*p);g.rotate(b+t*(i%2?1:-1));
    spike(g,'#7c173e',-6,1,1,0,r*.37,5+5*z);
    spike(g,'#ff6626',-5,0,1,0,r*.32,4+4*z);
    spike(g,'#fded72',-5,1,1,0,r*.29,3*z);g.restore();
    const q=d*(.84+.12*Math.sin(i));
    puff(g,'#e33046',q*x,q*y,4*z+1);block(g,white,q*x-2,q*y-2,3,3)
   }
  }else if(a==='escapement'){
   // Tiny detents fly away from the escaping minute hand.
   for(let i=0;i<6;i++){
    g.save();g.rotate(i*TAU/6+.55*p);
    block(g,'#af1756',-5,-d,10,9);block(g,'#ffab4d',-4,-d,8,6);block(g,white,-3,-d+1,5,2);g.restore()
   }
   g.rotate(-p*3.8);
   for(const b of [1,.62]){
    spike(g,rim,0,0,0,-1,d*b,6);
    spike(g,white,0,0,0,-1,d*b,3);g.rotate(-1.32)
   }
   puff(g,'#f24b32',0,0,7);puff(g,white,0,0,4)
  }else if(a==='starfall'){
   g.rotate(-.41);
   for(const i of [-1,1]){
    spike(g,'#ff2652',0,0,i,0,d*.76,8*z);
    spike(g,'#ffbbcc',0,0,i,0,d*.72,3*z);
    spike(g,'#fb3063',0,0,0,i,d,12*z);
    spike(g,white,0,0,0,i,d*.92,5*z)
   }
   for(let i=0;i<5;i++){
    const x=d*.31*(i-2),y=d*Math.sin(3.77*i+.5)*.54;
    block(g,white,x-1,y-5,3,10);block(g,white,x-4,y-1,9,3)
   }
  }else if(a==='mirror'||a==='shard'){
   const mirror=a==='mirror';
   for(let i=-3;i<=3;i++){
    const b=i*(mirror?.89:.41)-Math.PI/2;
    const x=Math.cos(b),y=Math.sin(b),q=d*(.82+.17*Math.sin(i*5.7));
    const width=Math.min(mirror?11:7,r*.15)*z+1;
    const from=q*(.32+t*.55),l=q-from;
    spike(g,'#80244c',x*from,y*from,x,y,l,width+2);
    spike(g,mirror?'#ff4a92':'#ff704a',x*from,y*from,x,y,l,width);
    spike(g,white,x*from-y*width*.3,y*from+x*width*.3,x,y,l*.81,width*.37)
   }
  }else{
   // Shell cracks and orange chunks climb up from the impact.
   for(let i=-2;i<=2;i++){
    const x=i*d*.35,y=(.67-.17*Math.abs(i))*r*Math.sin(t*3.1);
    spike(g,'#eb3131',x*.55,2,i*.25,-1,y,8*z+1);
    spike(g,'#ffd16c',x*.56,0,i*.25,-1,y*.84,4*z);
    block(g,'#522039',x-5,-y-6,10,10);block(g,'#fc803b',x-4,-y-6,8,6);block(g,white,x-3,-y-6,6,2)
   }
  }
  g.restore()
 }
 // A pressure cap, a shaped penetrator jet and a low burning front need
 // different outlines, even in a greyscale capture with the flashes off.
 function shellCloud(g,f,z,r,base){
  const t=1-z,v=1-z*z*z,k=f.material;
  if(k==='guided'){
   g.save();g.rotate(f.a);
   const p=r*v*.89;
   for(const j of [-1,1,0]){
    const y=j*r*.28*v,length=p*(j?.79:1);
    const flare=(j?8:12)*z;
    spike(g,'#9c2e29',-p*.43,y*.54,1,j*.15,length+p*.51,flare+3);
    spike(g,'#ffac2b',-p*.52,y*.5,1,j*.15,length+p*.52,flare);
    spike(g,'#ffff96',-p*.19,y*.63,1,j*.15,length+p*.23,flare*.72);
    spike(g,'#fffdf2',0,y*.7,1,j*.15,length,flare*.41);
    const q=length+2;
    block(g,'#ffdf66',q+6,y-3,8*z,5);
    block(g,snow,q+14,y-1,3,2)
   }
   for(const j of [-1,1]){
    const y=j*r*.47*v;
    spike(g,'#ff6423',-7,0,-.55,j*.84,Math.abs(y),4*z);
    spike(g,'#ffdd42',-8,0,-.55,j*.84,Math.abs(y)*.85,3*z)
   }
   g.restore();return
  }
  if(k==='ember'){
   const rise=r*Math.sin(t*Math.PI)*.66;
   for(let i=-3;i<=3;i++){
    const lit=i%2===0,coeff=Math.sin(f.seed+i*5.1);
    const x=i*.24*r*v,dx=Math.cos(i*8+t*6)*r*.10;
    const y=rise*(.94+.32*coeff-.13*Math.abs(i))*(lit?1.4:.91);
    const w=(.074+r*.105)*Math.min(1,z*3);
    puff(g,'#931b29',x,3,w*1.32);puff(g,'#fe551a',x,2,w);
    for(let j=0;j<3;j++){
     const h=y*(1-j*.22),d=w*(1.26-j*.29);
     g.fillStyle=['#cc1c25','#ff8022','#ffeb70'][j];
     g.beginPath();g.moveTo(x-d,3);g.lineTo(x-d*.31+dx,-h*.36);g.lineTo(x-d*.7+dx,-h*.6);
     g.lineTo(x+d*.36+dx*1.3,-h);g.lineTo(x+d*.32+dx,-h*.61);g.lineTo(x+d,1);g.fill()
    }
    block(g,'#ffd947',x+dx,-y-7-8*Math.sin(t*6+i),2,3+z*3)
   }
   return
  }
  const h=r*v*(.20+t*.34);
  const burn=clamp((.71-t)*4,0,1),d=r*v*.5;
  for(const j of [-1,1]){
   const x=j*d,y=r*v*.13;
   puff(g,'#432439',x,y+3,r*.125*z+4);puff(g,'#91605c',x,y,r*.104*z+2);
   spike(g,'#f35d28',0,3,j,.1,d*1.52,6*z);
   spike(g,'#ffde53',0,3,j,.1,d*1.36,3*z)
  }
  const size=r*(.16+.118*Math.sin(t*Math.PI))*Math.min(1,v*2+.3);
  for(const j of [-1,1,0]){
   const x=d*j*.64,y=-h*(j?.83:1.23),b=size*(j?.82:1.14);
   puff(g,'#402338',x,y+b*.19,b*1.17);
   puff(g,t<.49?'#a32e23':'#5f4053',x,y,b*1.06);
   puff(g,t<.49?'#ed4b1b':'#845966',x,y-b*.17,b*.9);
   if(burn>0){
    puff(g,'#ff9023',x,y+b*.1,b*.84*burn);
    puff(g,'#ffe142',x,y+b*.24,b*.7*burn);
    puff(g,snow,x,y+b*.31,b*.38*burn)
   }
  }
 }
 function draw(g,f,z,calm,cheap){
  const k=f.material,light=Detonation.light.has(k),u=1-z,seed=f.seed||0;
  const base=g.globalAlpha*(calm?.6:1)*(f.echo?.63:1);
  if(f.cells)return tiles(g,f,z,base,calm);
  const palette=f.echo?ice:k==='jelly'?(f.hostile?blue:['#1e3d47','#397958','#81ea66','#ecff9c']):sparks[k]||heat;
  const [edge,ember,gold,hot]=palette,R=Math.min(k==='boss'?157:127,f.r);
  const fwd=k==='guided'||k==='rocket'||k==='follower',stone=k==='mortar'||k==='siege';
  const special=['kernel','pinecone','blossom'].includes(k);
  const r=R*(calm?.65:1),v=1-z*z*z;
  if(special){
   g.save();g.globalAlpha=base;ElementArt.blast(g,f,z,calm,cheap);g.restore()
  }
  g.translate(f.x,f.y);
  g.globalAlpha=base;
  if(special){if(u<.46)flare(g,r*.47*(1-u/.46),z,hot);return}
  if(k==='well'){
   g.rotate(-.31-v*.54);
   const n=cheap?4:7;
   for(let i=0;i<n;i++){
    const b=i*TAU/n+.97*u,x=Math.cos(b),y=Math.sin(b)*.62,rad=r*(.86-.35*(i%2));
    const d=rad*(1-u*.94);
    spike(g,gold,d*x,d*y,-x,-y,d*.67,3.5*z);
    spike(g,hot,d*x,d*y,-x,-y,d*.59,1.25*z);
    block(g,snow,x*d-2,y*d-2,4,3)
   }
   const d=r*(.17+.15*Math.sin(Math.PI*u))*Math.min(1,z*3);
   for(const i of [-1,1]){
    spike(g,'#643cf8',0,0,i,0,r*z,6);
    spike(g,'#9ffbff',0,0,i,0,r*.82*z,2)
   }
   puff(g,'#a74aff',0,0,d);puff(g,hot,0,0,d*.89);puff(g,'#150d2f',0,0,d*.75);
   if(u>.68)flare(g,d*.96,z,snow);return
  }
  if(k==='nova'||k==='jelly'){
   const count=cheap?4:k==='jelly'?7:10;
   for(let j=0;j<count;j++){
    const a=seed+TAU*j/count+(-.32)*u;
    const dx=Math.cos(a),dy=Math.sin(a),d=r*(.89+.11*Math.sin(j*5));
    if(k==='jelly'){
     const x=dx*d*v,y=dy*d*v*.81-Math.sin(u*3)*12;
     puff(g,ember,x,y,6*z+2);puff(g,gold,x,y-2,5*z);block(g,hot,x-2,y-3,2,2)
    }else{
     const x=dx*d*v,y=dy*d*v;
     flare(gAt(g,x,y),d*z*(j%2?.09:.18),z,hot);g.restore();
     spike(g,j%2?gold:hot,x*.4,y*.4,dx,dy,d*.42*z,2.9*z)
    }
   }
   flare(g,r*.41*z,z,hot);return
  }
  // Large rounds throw chips mainly along their own axis. Falling shells
  // drive a vertical spout. Each lobed cloud has its own lift and burn time.
  const accent=f.accent&&!calm&&!cheap;
  const custom=!calm&&!cheap&&(k==='ember'||k==='guided'||k==='rocket');
  const n=cheap?4:custom?k==='ember'?2:k==='guided'?3:7:accent?3:light?5:k==='boss'?14:9,fire=k==='ember';
  const power=light?.76:1;
  if(!light&&!cheap&&!accent&&!custom&&u<.64){
   g.globalAlpha=base*.69;
   for(let i=0;i<6;i++){
    const angle=i*TAU/6+seed,x=Math.cos(angle),y=Math.sin(angle)*.68;
    const d=r*(.77+.13*Math.sin(seed+i*4.2))*v;
    const w=1+4*z;
    spike(g,ember,x*d,y*d,-y,x,d*.34,w);
    spike(g,hot,x*d,y*d,-y,x,d*.27,w*.46)
   }
  }
  if(custom)shellCloud(g,f,z,r,base);
  else if(!cheap&&k!=='rime'&&k!=='rivet'){
   const count=light?3:accent?4:fire?7:6;
   for(let j=0;j<count;j++){
    const a=seed*.37+TAU*j/count,h=Math.cos(j*3.1+seed),dx=Math.cos(a),dy=Math.sin(a);
    const drift=r*(.22+.1*h)*v,age=Math.min(1,u*(1.31+h*.18));
    const lift=u*r*(.22+(stone?.42:fire?.63:.21)+h*.14);
    const x=dx*drift*1.22+(fwd?Math.cos(f.a)*r*.13*v:0),y=dy*drift-lift;
    const b=r*power*(.11+.103*Math.sin(age*3.14)+.047*h)*Math.min(1,v*2+.28);
    const ash=age>(fire?.72:.54);
    g.globalAlpha=base*(ash?.61:.92);
    puff(g,ash?'#282034':edge,x,y+b*.17,b*1.11);
    puff(g,ash?'#544057':ember,x,y,b);
    puff(g,ash?'#775766':gold,x-dx*b*.15,y-b*.14,b*.78);
    if(!ash)puff(g,hot,x-dx*b*.35,y-dy*b*.32,b*.53);
    if(age<.31)puff(g,snow,x-dx*b*.42,y-dy*b*.42,b*(.48-age))
   }
  }
  g.globalAlpha=base;
  for(let j=0;j<n;j++){
   const s=Math.sin(j*7+seed),a=seed+j*TAU/n+.24*s;
   const dir=stone&&j<4?-.58-j*.66:fwd&&j<3?f.a+.48*(j-1):a;
   const dx=Math.cos(dir),dy=Math.sin(dir),l=r*(.74+.21*Math.cos(seed+2.38*j));
   const len=l*(.27+.7*v),inner=len*(.14+.72*u),w=1+r*z*(light?.062:.047);
   const x=dx*inner,y=dy*inner;
   if(z>.31&&!(custom&&fire)){
    spike(g,j%2?ember:gold,x,y,dx,dy,len-inner,w*1.34);
    spike(g,j%2?hot:snow,x,y,dx,dy,(len-inner)*.84,w*.53)
   }
   const q=dx*len,h=dy*len+u*(u-.6)*r*(stone?.97:.53);
   if(k==='rivet'){
    spike(g,'#fff1b9',q,h,dx,dy,13*z,3);
    block(g,'#dc8b45',q-3,h-2,6,4)
   }else{
    const size=light?2:3+2.4*z;
    block(g,j%2?hot:gold,q-size*.5,h,size,size);
    if(!cheap&&u>.31)block(g,j%3?ember:edge,q*.78,h*.89-7*s,size*.74,size*.88)
   }
  }
  if(accent)enemyArt(g,f,z,r,base);
  else if(!calm&&!cheap)profile(g,f,z,r,base,cheap);
  if(k==='chip'||k==='follower')g.rotate(f.a+.48);
  if(k==='rupture'){
   if(!cheap)for(let i=0;i<6;i++){
    const x=r*v*Math.cos(i*1.047+seed),y=r*v*Math.sin(i*1.047+seed)*.7;
    block(g,edge,x-4,y-2,7,6);block(g,ember,x-2,y-3,5,4);block(g,hot,x-1,y-4,4,2)
   }
   g.rotate(.8)
  }
  if(u<.42)flare(g,r*power*(.68-u*1.5),z,hot)
 }
 function gAt(g,x,y){g.save();g.translate(x,y);return g}
 return {draw}
})();
