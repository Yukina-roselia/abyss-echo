'use strict';
// The mural is painted once at 640 × 384. Doors are centred on the four
// sides of its walkable rectangle (24,40)–(616,344). Tall props stay on
// the apron, leaving the centre for traps, actors, pickups and projectiles.
const Landscapes=(()=>{
 const tau=Math.PI*2,round=Math.round;
 function brushes(g){
  function box(c,...a){
   g.fillStyle=c;
   for(let i=0;i<a.length;i+=4)g.fillRect(round(a[i]),round(a[i+1]),round(a[i+2]),round(a[i+3]))
  }
  function edge(c,...a){
   g.fillStyle=c;
   for(let i=2;i<a.length;i+=2){
    const x=a[i-2],y=a[i-1],dx=a[i]-x,dy=a[i+1]-y,n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
    for(let j=0;j<=n;j++)g.fillRect(round(x+dx*j/n),round(y+dy*j/n),1,1)
   }
  }
  function face(c,...a){
   g.fillStyle=c;g.beginPath();g.moveTo(a[0],a[1]);
   for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);
   g.closePath();g.fill()
  }
  function oval(c,x,y,w,h=w){
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill()
  }
  function halo(c,x,y,w,h=w){
   const grad=g.createRadialGradient(0,0,0,0,0,1);
   grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00');
   g.save();g.translate(x,y);g.scale(w,h);g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
  }
  function star(c,x,y,n){box(c,x-n,y,n*2+1,1,x,y-n,1,n*2+1)}
  return {box,edge,face,oval,halo,star,stamp:(c,x,y)=>g.drawImage(c,x,y)}
 }
 // Submerged masonry. Large caps are confined to the wall, and the banks
 // carry the same soft blue reflections as the shallows beneath the canopy.
 const caps=[[48,61,31,51],[593,59,28,49],[26,122,18,33],[615,124,16,29],
  [164,46,23,40],[474,45,21,37],[16,285,14,27],[618,290,16,31],
  [42,358,26,46],[599,357,28,47]];
 const pools=[[115,76,90,25],[504,79,98,26],[138,301,106,34],[516,305,93,27]];
 function wetland({box,edge,face,oval,halo},rand){
  const deep='#102239',shade='#111e38',reed='#27827d';
  box('#0b254760',4,4,632,367);box('#0523436b',24,40,592,304);
  for(const x of [112,524]){
   halo('#1751a674',x,194,250,180);
   for(let j=0;j<7;j++){
    const y=48+j*48;
    for(let i=0;i<25;i++){
     const u=rand(165)+x-78,v=y+rand(28);
     box(rand(3)?'#4785a72d':'#67b9af37',u,v,rand(9)+2,1)
    }
   }
  }
  function sprig(x,y,n){
   for(let i=0;i<n;i++){
    const dx=rand(17)-8,h=5+rand(9);
    face(i%2?'#1e5e69':'#286768',x-3,y,x+dx,y-h,x+2,y-1);
    edge(i%2?'#47967d':'#2d8a90',x,y,x+dx*.7,y-h*.6,x+dx,y-h)
   }
   box('#70ce9e',x,y-2,2,2)
  }
  function lily(x,y,n,lotus){
   oval('#0b25445e',x,y+2,n+2,n*.6);
   oval('#14595d',x,y,n,n*.6);oval(reed,x,y-1,n-1,n*.5);
   edge('#4ea894',x-n+2,y-1,x-n*.5,y-n*.42,x+2,y-n*.42);
   face('#133e5c',x,y,x+n,y-2,x+n,y+2);
   if(lotus){
    face('#71598a',x-5,y-4,x,y-2,x+4,y-4,x+3,y,x-3,y);
    edge('#d788bb',x-5,y-5,x-3,y-3,x,y-5,x+3,y-3,x+4,y-5);
    box('#ffc6c9',x-1,y-4,3,2)
   }
  }
  function shallows(x,y,w,h){
   halo('#0877a470',x,y,w+33,h+26);
   for(let dy=-h;dy<h;dy+=2){
    const span=Math.sqrt(1-dy*dy/(h*h))*w;
    const a=x-span+Math.sin((dy+x)*.21)*6+rand(4),b=x+span+Math.cos((dy+y)*.24)*5-rand(4);
    if(b<=a)continue;
    box('#0a223f98',a-2,y+dy,b-a+3,3);box('#10507883',a,y+dy,b-a,2);
    if(rand(3))box('#62c1d168',a+rand(3),y+dy,4+rand(8),1);
    else box('#58bbbe61',b-5-rand(9),y+dy,5+rand(7),1);
    for(let i=0;i<3;i++)box(rand(3)?'#53bfd635':'#5bddda40',x+rand(span*1.6)-span*.8,y+dy,rand(13)+3,1)
   }
   for(let j=0;j<6;j++){
    const u=x+rand(w)-w/2,v=y+rand(h)-h/2;
    for(let i=0;i<3;i++)box('#82cfd664',u+rand(6),v+i*2,3+rand(7),1)
   }
   for(let i=0;i<9;i++){
    const a=i*tau/9;
    lily(round(x+Math.cos(a)*w*.83),round(y+Math.sin(a)*h*.78),rand(5)+4,i===2||i===6)
   }
  }
  for(const [x,y,w,h] of pools)shallows(x+rand(9)-4,y,w,h);
  // Luminous roots seen through dark water, with low-contrast broken banks.
  for(const side of [-1,1])for(const end of [-1,1]){
   const x=320+side*245,y=192+end*87;
   halo('#16487580',x,y,136,89);
   for(let i=0;i<56;i++){
    const u=x+rand(77)-38,v=y+rand(77)-38;
    box(rand(3)?'#357a8058':'#57afa25c',u,v,3+rand(8),2)
   }
   for(let i=0;i<5;i++)sprig(x+side*23+rand(14),y+rand(42)-13,5)
  }
  // A ragged upper fringe breaks up the old stone silhouette.
  for(let x=8;x<629;x+=5+rand(8)){
   if(x>271&&x<366)continue;
   const h=rand(17)+5;
   box(shade,x,4,6,h);box('#193b4d',x+1,5,2,h+3);
   for(let j=0;j<h;j+=3){
    box(rand(4)?'#176064':'#3b8571',x-3,5+j,5,2,x+3,6+j,4,2);
    box(reed,x-2,5+j,2,1)
   }
   if(rand(6)===0){box('#3ab9ba',x+1,7+h,2,3);halo('#3bdece42',x+2,7+h,9)}
  }
  function mushroom(x,y,w,h,blue){
   const s=round(w*.21),a=y-h,b=a+round(w*.58),k=round(w*.24);
   const rim=blue?'#60dae3':'#b590ff',light=blue?'#48fff1':'#d6b2fe',body=blue?'#236eae':'#7751ba';
   const bright=blue?'#379cca':'#9b6fe1',side=blue?'#214779':'#493480';
   oval('#060e29aa',x+1,y,w*.8,s+1);
   halo(blue?'#17b6dda6':'#8e56dba1',x,b,w*2.1,w*1.63);
   // The stalk narrows under the cap, then flares out between buttress roots.
   face(deep,x-s*2,y,x-s+1,b+5,x-1,b-1,x+s,b+3,x+s-1,y-s,x+s*2,y,x+1,y+2);
   face('#357389',x-s-2,y-1,x-s+1,b+2,x+s,b+3,x+s-1,y-4,x+s+3,y-1);
   face('#8dc8c0',x-s-1,y-1,x-s+2,b+5,x+2,b+5,x,y-6,x+1,y-1);
   edge('#d1ebc1',x-s,y-2,x-2,y-s-2,x-1,b+7);
   for(let i=0;i<3;i++)edge('#417585',x+i,y-4,x+2+i*3,y-1);
   // Cap, a luminous band of gills, and an asymmetric highlight on its dome.
   oval(deep,x,b+1,w+1,k+1);oval(side,x,b,w,k);
   oval(rim,x,b+1,w-1,k-1);oval(blue?'#4aacbd':'#846eae',x,b+1,w*.57,k*.62);
   for(let i=-6;i<=6;i++){
    const f=i/7;
    edge(light,x+f*w,b+Math.sqrt(1-f*f)*k,x+f*s,b)
   }
   for(let j=0;j<=b-a;j++){
    const z=j/(b-a),v=round(w*Math.sqrt(1-(1-z)**1.45)),u=x-v;
    box(deep,u-1,a+j,v*2+2,2);box(side,u,a+j,v*2,1);
    box(body,u+1,a+j,round(v*1.64),1);box(bright,u+2,a+j,round(v*.58),1)
   }
   for(let i=-w;i<=w;i++){
    const j=b-round(Math.cos(i/w*1.57)*w*.09);
    box(side,x+i,j,1,b-j+1);box(rim,x+i,j+1,1,1);box(light,x+i,j+2,1,1)
   }
   for(const [dx,dy,f] of [[-.46,.28,.16],[-.09,.12,.12],[.43,.27,.13],[.1,.36,.09],[-.76,.43,.06],[.66,.45,.06]]){
    const cx=x+round(dx*w),cy=a+round(dy*w),z=Math.max(1,round(f*w));
    oval(side,cx,cy+1,z+1,z*.61+1);oval(rim,cx,cy,z,z*.67);box(light,cx-z+1,cy-1,z,1)
   }
   edge(light,x-w*.64,a+w*.16,x-w*.38,a+1,x-1,a);
   if(w>=20){halo(blue?'#54f4fe44':'#aa81ff47',x,b,w*1.3,10);sprig(x-s-3,y+2,4)}
  }
  for(const [x,y,w,h] of caps){
   const s=x<320?1:-1;
   mushroom(x,y,w,h,w>20);
   mushroom(x+s*round(w*.84),y+3,round(w*.48),round(h*.51),w<20);
   for(let j=0;j<3;j++)sprig(x-s*round(.55*w)+rand(10),y+rand(8),4)
  }
  for(const x of [89,158,212,416,474,551])for(let i=0;i<6;i++)sprig(x+rand(28)-14,348+rand(8),3)
 }
 // The furnace district has an iron deck, return pipes and exposed drives.
 // Black-and-yellow stripes run along the walls, never across a trap lane.
 const stacks=[[79,24],[248,25],[391,25],[559,24],[117,355],[467,355]];
 const wheels=[[38,44,23],[164,23,16],[604,46,24],[476,23,16],
  [33,329,22],[70,344,11],[600,341,25],[558,331,12]];
 const drives=new Map();
 function foundry({box,edge,face,oval,halo,stamp},rand){
  const dark='#161724',iron='#313343',steel='#676375',copper='#a9583b',brass='#dd8b4b',weld='#908677';
  box('#1118249f',4,4,632,370);box('#24263261',24,40,592,304);
  function bolt(x,y){
   box('#191725',x-1,y-1,3,3);box('#8c8180',x-1,y-1,2,1);box('#655b62',x-1,y,2,1)
  }
  function caution(x,y,w){
   box(dark,x-2,y-2,w+4,12);box('#7d5340',x-1,y-1,w+2,9);box(iron,x,y,w,7);
   for(let i=0;i<w-10;i+=11){
    face('#bd7e38',x+i,y+7,x+i+5,y,x+i+10,y,x+i+5,y+7);
    box('#f5bf56',x+i+5,y,5,1)
   }
   box(dark,x-1,y+7,w+2,1)
  }
  // Each large sheet preserves a little of the old marking and chipped paint.
  for(let j=0;j<8;j++)for(let i=0;i<13;i++){
   const x=24+i*46,y=40+j*38,w=i===12?40:46;
   box('#14142195',x,y,w,38);
   box(['#3f4453b0','#424459b2','#46434fb6','#494053b5'][rand(4)],x+1,y+1,w-2,36);
   box('#8b8a9f57',x+2,y+1,w-4,1,x+1,y+2,1,31);box('#14162566',x+2,y+35,w-5,2);
   for(const a of [x+4,x+w-5])for(const b of [y+4,y+33]){box('#21233186',a-1,b-1,3,3);box('#817367a3',a-1,b-1,2,1)}
   if(!rand(5))for(let n=0;n<6;n++)edge('#9992a22d',x+6+n*4,y+15,x+11+n*4,y+10);
   if(!rand(8)&&(i<5||i>7||j<3||j>4)){
    box('#17162251',x+9,y+9,25,21);
    for(let k=0;k<5;k++)box('#18162293',x+12,y+11+k*4,19,2);
    box('#70636440',x+12,y+9,19,1)
   }
   for(let n=0;n<9;n++)box(rand(3)?'#8c73783d':'#231e3062',x+3+rand(w-11),y+2+rand(33),2+rand(6),1)
  }
  // Old heat stains and worn stencils, faint even under a bright explosion.
  for(const y of [97,287]){
   for(const x of [71,439]){
    box('#1a16267c',x,y-8,130,18);box('#c6874a65',x,y-7,130,1,x,y+7,130,1);
    for(let i=0;i<10;i++){
     const u=x+i*12+3;
     face('#deb06539',u,y+6,u+7,y-6,u+13,y-6,u+6,y+6)
    }
    for(let i=0;i<70;i++)box('#18162468',x+rand(128),y+rand(12)-6,rand(6)+1,1)
   }
   for(const x of [201,370]){
    box('#14162366',x-4,y-1,72,3);box('#8676734b',x,y-1,66,1);
    for(let j=0;j<6;j++)box('#b3804c75',x+10*j,y-3,3,6)
   }
  }
  for(const i of [-1,1]){
   const x=320+i*60;
   edge('#b0a6933c',x,155,320+i*44,139,320+i*14,139);
   edge('#b0a6933c',x,229,320+i*44,245,320+i*14,245);
   for(let j=-1;j<=1;j++)box('#c8ac7740',x-1,189+j*11,2,7);
   for(let j=0;j<3;j++){
    const a=320+i*(10+10*j);
    face('#d6a66b21',a,177,a+i*12,192,a,207,a+i*7,207,a+i*19,192,a+i*7,177)
   }
  }
  for(const x of [75,557]){
   for(const y of [87,284])halo('#93503a62',x,y,100,92);
   for(let i=0;i<9;i++)box('#dcab6728',x,72+i*29,2,14)
  }
  for(const x of [22,594])for(const y of [63,235]){
   box('#1615268f',x,y,24,86);
   for(let j=0;j<20;j++){
    box('#80515388',x+2,y+4+j*4,20,3);box('#c9845a93',x+2,y+4+j*4,20,1)
   }
  }
  function rail(x,y,w,vertical=false){
   const strip=(c,a,b,u,v)=>vertical?box(c,x+b,y+a,v,u):box(c,x+a,y+b,u,v);
   strip(dark,-1,-1,w+2,12);strip('#593646',0,0,w,10);strip(copper,0,1,w,6);strip('#db7950',0,2,w,2);
   strip('#ffd493',1,2,w-2,1);strip('#7a3f40',0,7,w,1);
   for(let i=3;i<w-6;i+=29){
    strip(dark,i,-2,6,14);strip(steel,i+1,-2,4,12);strip(weld,i+1,1,4,3);
    strip('#c1b0a2',i+1,1,4,1);strip('#4a475d',i+3,-1,1,10)
   }
  }
  function valve(x,y){
   oval(dark,x,y,9);oval(weld,x,y,8);oval(iron,x,y,7);oval('#debb83',x,y,6);
   box(copper,x-5,y-1,2,1,x+4,y-1,2,1,x,y-6,1,2);edge('#833942',x,y,x+3,y-4);
   box(dark,x-1,y-1,3,3);box('#ffedad',x-4,y-3,2,1)
  }
  for(const x of [15,366]){
   box(dark,x,6,259,32);box(iron,x+2,9,255,26);
   rail(x,9,259);rail(x+14,24,246);
   rail(x+4,352,248);
   caution(x+107,31,68);caution(x+113,344,68);
   for(const a of [x+86,x+183]){
    valve(a,17);box(steel,a-6,349,11,15);box(dark,a-5,350,9,12);
    box('#c06834',a-3,353,5,7);box('#fbb752',a-2,354,3,4);halo('#f38a452e',a,357,15)
   }
  }
  for(const x of [9,620]){
   rail(x,23,110,true);rail(x,247,110,true);
   for(const y of [80,289]){
    box(dark,x-3,y-5,17,28);box(iron,x-2,y-4,15,25);box(steel,x-1,y-3,13,3);
    box('#482138',x,y+1,11,17);box('#b94126',x+2,y+2,7,15);box('#f9a43c',x+3,y+2,5,14);
    for(let i=0;i<4;i++)box(dark,x,y+3+i*4,11,2);
    halo('#fa714043',x+5,y+10,24)
   }
  }
  for(const [x,y] of stacks){
   box(dark,x-7,y-6,15,20);box(steel,x-5,y-5,11,18);box(weld,x-4,y-4,3,17);
   box(iron,x+2,y-4,3,17);box(dark,x-9,y-6,19,5,x-8,y+8,17,4);box('#b69b88',x-7,y-6,15,1,x-6,y+8,13,1);
   box('#6f4b44',x-8,y-5,17,2);bolt(x,y+4)
  }
  for(const x of [112,217,423,528]){
   box(dark,x-5,21,11,13,x-8,26,17,6);box(copper,x-7,26,15,3,x-3,29,7,5);
   box(brass,x-6,26,13,1);box(iron,x-3,32,7,3)
  }
  function gear(n){
   if(drives.has(n))return drives.get(n);
   const x=n+4,y=n+4,c=Art.canvas(x*2);
   const {box,edge,face,oval}=brushes(c.getContext('2d',{willReadFrequently:true}));
   const point=(a,r)=>[round(x+Math.cos(a)*r),round(y+Math.sin(a)*r)];
   const teeth=n>15?14:10,step=tau/teeth;
   oval(dark,x,y,n+2);
   for(let i=0;i<teeth;i++){
    const a=i*step;
    face(copper,...point(a-.32*step,n-6),...point(a-.26*step,n+1),...point(a+.26*step,n+1),...point(a+.3*step,n-6));
    edge(brass,...point(a-.26*step,n+1),...point(a+.26*step,n+1))
   }
   oval('#713f43',x,y,n-2);oval(brass,x,y-1,n-4);oval(copper,x,y,n-5);oval('#522d36',x,y,n-6);
   if(n>15){
    oval(dark,x,y,n-8);
    for(let j=0;j<6;j++){
     const a=j*tau/6;
     face(copper,...point(a-.45,6),...point(a-.16,n-6),...point(a+.16,n-6),...point(a+.45,6));
     edge('#e79450',...point(a-.3,7),...point(a-.14,n-7))
    }
   }
   oval(iron,x,y,n*.35);oval('#ad7557',x,y,n*.28);oval(steel,x,y,n*.2);
   box('#191725',x-1,y-1,3,3);box('#8c8180',x-1,y-1,2,1);box('#655b62',x-1,y,2,1);
   box('#ffc987',x-1,y-round(n*.25),2,2);drives.set(n,c);return c
  }
  for(const [x,y,n] of wheels){
   oval('#100d1abb',x,y+1,n+5);oval(iron,x,y,n+3);halo('#f1713022',x,y,n*2);
   stamp(gear(n),x-n-4,y-n-4)
  }
 }
 // A mirrored sky with cracks, reflected constellations and moonlit glass.
 const mirrors=[[50,33,22],[160,24,14],[480,24,14],[590,33,22],
  [32,339,18],[177,353,11],[462,353,11],[608,339,18]];
 function moonGlass({box,edge,face,oval,halo,star},rand){
  const deep='#120e33',slate='#3e3a71',ice='#92dee9',blue='#4964a3',lilac='#a79cde';
  box('#130f33cb',3,2,634,376);box('#0b183e72',24,40,592,304);
  halo('#364f8d7a',321,198,285,189);
  function shard(x,y,w,h,s,light){
   const tip=x+w*s*.62;
   face(deep,x-w,y+1,tip,y-h-1,x+w,y-1,x-2*s,y+h*.27);
   face(light?blue:'#474680',x-w+2,y+1,tip,y-h+1,x+w-1,y-1,x-2*s,y+h*.22);
   face(light?'#87ccdf':'#7396cd',x-w+2,y,tip,y-h+1,x+3*s,y-h*.17);
   face(light?'#54679e':'#423970',tip,y-h+1,x+w-1,y-1,x+3*s,y-h*.17);
   face(light?'#372e67':'#282359',x-w+1,y-1,x+3*s,y-h*.17,x+w-1,y-1,x-2*s,y+h*.22);
   edge(light?'#dbedfc':lilac,x-w,y,tip,y-h,x+w-1,y-1);
   edge(light?ice:blue,tip,y-h,x+3*s,y-h*.17,x-2*s,y+h*.22);
   edge('#d0edff84',x-w*.41,y-h*.31,x+w*.41,y-h*.48)
  }
  // Broken facets are flat on the floor. There is no glowing beam across its centre.
  for(const s of [-1,1])for(const v of [-1,1]){
   const x=n=>320+s*n,y=n=>192+v*n;
   const a=rand(15),b=rand(12);
   halo('#4258b265',x(194),y(87),148,84);
   face('#4758994c',x(285),y(144),x(185),y(131),x(102+a),y(83),x(214),y(56));
   face('#515fb327',x(285),y(144),x(214),y(56),x(267),y(13+b));
   face('#6578c328',x(228),y(74),x(174),y(19+b),x(101+a),y(84));
   face('#1d163e72',x(285),y(144),x(214),y(56),x(222),y(107));
   edge('#92b8e646',x(285),y(144),x(214),y(56),x(102+a),y(83),x(185),y(131));
   edge('#678cce54',x(227),y(72),x(174),y(19+b),x(100+a),y(83),x(148),y(87));
   for(let j=0;j<24;j++){
    const xx=rand(206)+78,yy=rand(122)+21,w=rand(7)+2,h=rand(10)+2;
    face('#6c8fce49',x(xx),y(yy),x(xx+w),y(yy-1),x(xx+w*.38),y(yy-h));
    edge('#a0b4de55',x(xx),y(yy),x(xx+w*.38),y(yy-h))
   }
   for(let i=0;i<60;i++)box(i%4?'#8dbae339':'#e6dbf96e',x(51+rand(224)),y(17+rand(123)),1,1);
   for(const j of [104,140,172,239]){
    const u=x(j),q=y(129+rand(15));
    face('#93caee17',u-34,q,u-30,q,u+30*s,q-70*v,u+26*s,q-70*v)
   }
  }
  for(const [x,y,n] of [[74,44,8],[260,30,7],[381,23,6],[571,41,8],[98,342,10],[550,340,8]]){
   for(let i=0;i<19;i++){
    const u=x+rand(42)-21,v=y+rand(22)-11;
    box(i%2?'#8183c266':'#7cbad45c',u,v,1,2)
   }
   shard(x,y,n,n+5,rand(2)?1:-1,false)
  }
  function reflector(x,y,n){
   const s=x<320?1:-1;
   halo('#4565c9a5',x,y,n*2.6);
   oval('#090d27',x,y,n,n*1.21);oval(slate,x,y,n-1,n*1.17);
   oval(lilac,x,y-1,n-3,n*1.12-1);oval('#2c315f',x,y,n-4,n*1.1-1);
   oval(deep,x,y,n-5,n*1.1-3);
   const k=n*.55;
   oval('#4e7cad',x,y,k+1,k+1);
   oval(ice,x,y,k,k);oval('#e9e7fb',x,y-1,k*.91,k*.91);
   oval(deep,x+s*k*.41,y-k*.3,k*.91,k*.91);
   face('#7fbbff42',x+.47*n,y-.83*n,x+.68*n,y-.34*n,x-.44*n,y+.75*n,x-.74*n,y+.38*n);
   edge(ice,x+s*n*.69,y-n*.5,x-s*n*.48,y+n*.71);
   for(const v of [-1,1]){
    const a=x+v*(n-2);
    face('#4f68a0',a-4,y-2,a,y-8,a+4,y,a,y+7);
    edge('#d3dfff',a-4,y-2,a,y-8,a+3,y)
   }
   star('#deffff',x+s*k*.55,y-2,2);box('#80b5ff',x-k*.64,y-k*.51,1,1,x+k*.21,y+k*.72,1,1);
   if(n>=18){
    edge('#7295ce',x-9,y+n,x,y+n+6,x+9,y+n);
    star(ice,x,y+n+6,2)
   }
  }
  for(const [x,y,n] of mirrors)reflector(x,y,n);
  for(const s of [-1,1]){
   const x=v=>s<0?v:640-v;
   for(const y of [91,278]){
    halo('#6881de8b',x(16),y,46,58);
    shard(x(17),y+15,13,39,s,true);shard(x(28),y+20,6,25,-s,false);
    shard(x(10),y+21,5,13,-s,true);star('#d3ffff',x(19),y-17,2)
   }
   for(const [u,v,k] of [[12,53,24],[75,33,16],[108,354,20],[232,359,13],[248,33,20],[66,359,26]]){
    halo('#6c66e464',x(u),v-8,31,35);
    shard(x(u),v,k*.45,k,s,true);shard(x(u+7),v+3,k*.24,k*.7,-s,false);
    star('#b0daff',x(u),v-4,1)
   }
   for(const u of [112,217]){
    box(deep,x(u)-6,23,13,13);box(blue,x(u)-6,26,13,3,x(u)-3,28,7,6);
    box(lilac,x(u)-6,26,13,1,x(u)-2,30,1,4)
   }
  }
 }
 // Moss caps on broken votive pillars flank the old, hand-laid courtyard.
 function grove({box,edge,face,oval,halo},rand,r){
  const shade='#122737',stone='#385669',rim='#75908c',jade='#3e996e';
  function leaves(x,y,n){
   for(let i=0;i<n;i++){
    const dx=rand(27)-13,h=rand(12)+3;
    face(i%2?'#2d7958':'#275d58',x,y,x+dx*.39-3,y-h*.56,x+dx,y-h,x+dx*.44+3,y-h*.47);
    edge(i%3?'#67a764':'#87b563',x,y-2,x+dx,y-h)
   }
   if(!rand(3))box('#e8c586',x-2,y-8,3,2,x-3,y-7,5,1)
  }
  function cap(x,y,w){
   box(shade,x-w-1,y,2*w+2,8);box(stone,x-w,y+1,2*w,5);box(rim,x-w,y+1,2*w-1,2);
   for(let i=0;i<8;i++)box(rand(2)?'#477560':'#719369',x-w+rand(2*w-5),y+rand(3),rand(6)+2,2+rand(3))
  }
  for(const [x,y] of [[163,43],[477,43],[42,350],[598,350]]){
   const h=31+rand(8),a=y-h,s=x<320?1:-1;
   halo('#60b1594d',x,y-7,68,46);oval('#071b2da2',x,y,27,9);
   box(shade,x-12,a,24,h);box(stone,x-10,a+2,20,h-4);box('#466f74',x-10,a+3,5,h-5);box(rim,x-10,a+3,1,h-5);
   box('#243e51',x-5,a+5,11,h-6);
   edge('#5ab493',x,a+8,x-4,a+15,x,a+21,x+4,a+15,x,a+8,x,a+26);
   box('#a5db95',x-1,a+13,3,4);cap(x,y-7,16);cap(x,a-2,14);
   for(const j of [-1,1]){
    box('#215547',x+6*j,a+1,2,10+rand(12));
    for(let m=0;m<5;m++)box(j<0?'#4e9363':jade,x+6*j-(m%2?2:0),a+m*4,3,3)
   }
   leaves(x+8*s,y,7);leaves(x-11*s,a+3,5);leaves(x+18*s,y-2,5)
  }
  for(const x of [18,620])for(const y of [102,282])leaves(x+rand(5),y,8);
  for(const x of [76,122,171,233,397,465,516,552]){
   const y=345+rand(7);
   leaves(x,y,5);
   for(let i=0;i<4;i++){
    const a=x+rand(26)-13,h=6+rand(21);
    box(shade,a,y,2,h);box(jade,a,y,1,h-1);
    for(let j=0;j<h;j+=4)box(rand(3)?'#32825f':'#79a85d',a+(j%8?-2:1),y+j,3,2)
   }
  }
  // Worn paving at the old waterline. Each piece spans a few of the
  // underlying 16 px stones. The relief catches only a thin edge of light.
  if(r.kind==='range'||motif(r)!==3||r.kind==='boss')return;
  function slab(i,j,s,carved){
   const x=320+16*i,y=192+16*j;
   const dx=n=>x+n*s;
   face('#112f4199',dx(-7),y-5,dx(17),y-6,dx(23),y-2,dx(23),y+5,dx(19),y+8,dx(-4),y+8,dx(-8),y+4);
   face('#315364a1',dx(-7),y-6,dx(18),y-7,dx(22),y-3,dx(21),y+4,dx(16),y+6,dx(-5),y+6,dx(-7),y+3);
   edge('#658b8e43',dx(-7),y-2,dx(-7),y-6,dx(9),y-6);
   edge('#1b3949c6',dx(14),y-7,dx(12),y-4,dx(14),y-1,dx(11),y+1,dx(12),y+6);
   edge('#7b988545',dx(13),y-6,dx(11),y-4,dx(13),y-1);
   if(carved){
    edge('#183b4baf',dx(-3),y+4,dx(4),y-1,dx(8),y-3);
    for(const u of [-3,1,5]){
     const v=y-round(u*.56);
     face('#477567a4',dx(u),v+1,dx(u-2),v-1,dx(u-1),v-4,dx(u+1),v-1);
     edge('#76a78851',dx(u-1),v-3,dx(u),v);
     face('#3e746aab',dx(u+1),v+1,dx(u+4),v+1,dx(u+6),v+2,dx(u+3),v+3)
    }
   }
   const u=dx(19),v=y+5;
   halo('#1d694f57',u,v,19,12);
   for(let n=0;n<14;n++){
    const a=u+rand(17)-8,b=v+rand(11)-5;
    box(n%4?'#25625098':'#66915f7a',a,b,2+rand(4),1+rand(2))
   }
  }
  const s=rand(2)?1:-1;
  for(const [i,j,d,carved] of [[-4,-1,-1,1],[-5,0,1,0],[2,2,1,1],[5,-3,-1,0],
   [-9,2,1,1],[11,-2,1,0],[-2,5,1,0],[3,-6,-1,1]]){
   slab(s*i,j,d*s,carved)
  }
 }
 // Lava light comes from cracks beyond the rail, away from the live vents.
 function mine({box,edge,face,oval,halo},rand){
  const dark='#1e1324',rust='#753344',hot='#e86635';
  function basalt(x,y,n,h){
   const a=y-h;
   face(dark,x-n-2,y,x-n,a+6,x+1,a-2,x+n,a+5,x+n+2,y,x+1,y+4);
   face('#48253c',x-n,y,x-n+1,a+6,x+1,a,x+2,y+2);
   face('#302037',x+1,y,x+1,a,x+n,a+5,x+n,y-2);
   face(rust,x-n,a+6,x,a,x+n,a+5,x+1,a+10);
   edge(hot,x-n,a+6,x,a,x+n,a+5);
   edge('#964143',x+1,a+10,x+2,y);
   box('#793040',x-n+2,a+9,1,h*.5);
   if(h>22){
    edge('#c84324',x+n-1,a+6,x+2,a+15,x+5,a+18,x-2,a+25);
    box('#fda140',x+1,a+15,3,1,x,a+21,2,2)
   }
  }
  for(const [x,y] of [[153,43],[487,43],[30,350],[610,350]]){
   const s=x<320?1:-1;
   oval(dark,x,y,24,8);halo('#cf392883',x,y-7,55,48);
   for(let i=0;i<13;i++){
    const a=x-16+rand(29),b=y-rand(12);
    box(rand(3)?hot:'#ffb947',a,b,rand(8)+3,2)
   }
   basalt(x,y-3,11,34+rand(6));basalt(x+12*s,y,8,21+rand(8));basalt(x-11*s,y+1,7,rand(9)+13)
  }
  for(const x of [91,184,456,549]){
   for(let i=0;i<6;i++){
    const a=x-(i%2?2:1),w=i%2?5:3,y=2+i*5;
    box(dark,a-1,y,w+2,8);box('#946155',a,y,w,7);box('#402733',a+1,y+1,w-2,5);
    box('#c99170',a,y+1,1,3)
   }
   box(dark,x-4,30,9,6);box('#ad6446',x-3,31,7,2);
   edge('#81404b',x-1,34,x-3,37,x-1,40,x+3,39,x+4,37)
  }
  for(const x of [11,628])for(const y of [64,111,260,303]){
   halo('#ff542653',x,y,20,32);
   edge(hot,x-1,y-12,x+5,y-5,x-3,y,x+3,y+5,x-1,y+13);
   box('#ffb345',x-3,y,3,1,x+3,y-6,2,1)
  }
  for(const x of [98,196,444,542]){
   for(let i=0;i<3;i++)basalt(x+9*i,361+rand(7),6,9+rand(9))
  }
 }
 // Brass armillaries and tessellated wings set the stellar nave apart from
 // the cool glass of its neighbouring lunar hall.
 const orreries=[[161,25],[479,25],[38,339],[602,339]];
 function temple({box,edge,face,oval,halo,star},rand){
  const sc='#352658',brass='#c4875a',gold='#ebbf79',cream='#ffe2a9';
  for(const [x,y] of orreries){
   const s=x<320?1:-1;
   halo('#9271ef7a',x,y,66);
   for(let i=0;i<3;i++){
    const a=x+s*(54-i*8),b=y-18+i*10;
    face(sc,x,y+5,a,b,a-s*6,b+8,x+s*14,y+12);
    face(i?'#8079bb':'#928cce',x,y+4,a,b+1,a-s*7,b+7,x+s*12,y+8);
    edge(cream,x+8*s,y+3+i*3,a,b);edge(brass,a,b,a-s*7,b+7)
   }
   oval(sc,x,y,21);oval(brass,x,y,19);oval(cream,x,y-1,18);oval('#251d4a',x,y,17);oval('#544491',x,y,13);
   oval('#372d70',x+2,y+1,12);
   for(let i=0;i<8;i++){
    const a=i*tau/8;box(gold,x+round(Math.cos(a)*16)-1,y+round(Math.sin(a)*16)-1,2,2)
   }
   for(const dir of [-1,1]){
    for(let i=-22;i<=22;i++){
     const a=Math.sqrt(1-(i/22)**2)*5;
     box(dir<0?brass:gold,x+i,y-i*.49+a*dir,1,2)
    }
   }
   face(cream,x,y-12,x+3,y-3,x+9,y,x+3,y+2,x,y+12,x-3,y+3,x-9,y,x-3,y-3);
   star('#ffffe3',x,y,4);halo('#ffe2aa61',x,y,11)
  }
  for(const x of [84,155,253,387,485,556]){
   const h=8+rand(8);box('#80588b',x,349,1,h);box(gold,x,350,1,h-1);
   face(brass,x-4,350+h,x,346+h,x+4,350+h,x,359+h);
   edge(cream,x-3,350+h,x,347+h,x+3,350+h);star('#fff6d4',x,352+h,1)
  }
  for(const x of [16,624])for(const y of [110,271])star(cream,x,y,3)
 }
 const layers=[grove,wetland,mine,foundry,temple,moonGlass];
 function floor(g,r){
  if(r.kind==='camp')return;
  const k=terrain(r),draw=layers[k];
  if(!draw)return;
  const rng=seeded((r.seed^0xa17cd6ed)>>>0);
  g.save();g.beginPath();g.rect(0,0,640,384);g.clip();
  draw(brushes(g),n=>Math.floor(rng()*n),r);
  g.restore()
 }
 function live(g,r,t,reduced){
  if(reduced||r.kind==='camp')return;
  g.save();g.translate(L-48,T-80);g.scale(2,2);
  // Keep the mural's opacity when a newly revealed room is fading in.
  const alpha=g.globalAlpha,u=t+((r.seed>>>8)&63)*.1,k=terrain(r);
  function dot(c,x,y,w=1,h=1){
   g.fillStyle=c;g.fillRect(round(x),round(y),w,h)
  }
  function glint(x,y,c,a,n){
   g.globalAlpha=alpha*a;
   const d=round(n*a);
   dot(c,x-d,y,2*d+1);dot(c,x,y-d,1,2*d+1)
  }
  if(k===0||k===2){
   const hot=k===2;
   for(let i=0;i<24;i++){
    const a=(u*(hot?.54:.22)+i*.371)%1,x=i%2?640-(30+i*17%219):30+i*17%219;
    const y=(i%4<2?54:343)-a*(hot?33:24);
    g.globalAlpha=alpha*Math.sin(a*Math.PI)*(hot?.75:.52);
    dot(hot?'#ffb458':'#c7f790',x+Math.sin(a*6+i)*3,y,1,hot?2:1)
   }
  }else if(k===1){
   for(const [x,y,w,h] of caps){
    for(let j=0;j<3;j++){
     const a=(u*.27+x*.017+j*.33)%1;
     g.globalAlpha=alpha*Math.sin(a*Math.PI)*.7;
     dot(j%2?'#9cffee':'#beaaf5',x+Math.sin(a*3+j*2+x)*w*.7,y-h*.36-a*h*.67,1,j===0?2:1)
    }
    const lit=.45+.35*Math.sin(u*1.7+x);
    glint(x-w*.46,y-h+w*.28,'#d5fff4',lit,2)
   }
   for(const [x,y] of pools)for(let i=0;i<2;i++){
    const a=(u*.56+x*.021+i*.5)%1,m=round(2+a*9),v=round(a*3);
    g.globalAlpha=alpha*Math.sin(a*Math.PI)*.34;
    const px=x-23+i*57,py=y+5-i*12;
    dot('#91eee6',px-m,py,2);dot('#91eee6',px+m,py,2);
    dot('#91eee6',px-m*.5,py-v,m);dot('#91eee6',px-m*.5,py+v,m)
   }
  }else if(k===3){
   for(const [x,y] of stacks)for(let i=0;i<3;i++){
    const a=(u*.76+x*.02+i*.33)%1,n=round(2+a*3),dx=3*Math.sin(a*4+x);
    g.globalAlpha=alpha*(1-a)*.34;
    dot('#c9d1e2',x+dx-n,y-6-a*17,n*2,3);
    dot('#e2c7ae',x+dx-n*.5,y-8-a*17,n+1,2)
   }
   g.globalAlpha=alpha;g.imageSmoothingEnabled=false;
   for(const [x,y,n] of wheels){
    const c=drives.get(n);
    if(!c)continue;
    g.save();g.translate(x,y);g.rotate(u*(n>15?.26:-.44));
    g.drawImage(c,-n-4,-n-4);g.restore()
   }
  }else if(k===4){
   for(const [x,y] of orreries){
    const a=u*1.1+x;
    glint(x+Math.cos(a)*22,y-Math.cos(a)*10+Math.sin(a)*5,'#fff8d9',.72+.21*Math.cos(a),2)
   }
  }else if(k===5){
   for(const [x,y,n] of mirrors){
    const a=(u*.38+x*.016)%1;
    glint(x+n*(.59-a),y+n*(a-.54),'#c4f6ff',Math.sin(a*Math.PI),2)
   }
   for(let i=0;i<14;i++){
    const x=i%2?60+i*9:571-i*12,y=i%3===0?304+i:58+i;
    glint(x,y,'#92d4ff',.24+.21*Math.sin(u*2+i*4),2)
   }
  }
  g.restore()
 }
 return {floor,live}
})();
