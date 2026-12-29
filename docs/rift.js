'use strict';

// A journey through the gate has no simulation of its own. All movement is
// sampled from one normalized clock. The two rooms can swap behind the
// panorama without a loading frame or a missed input changing its timing.
const Rift=(()=>{
 const W=768,H=240,TAU=Math.PI*2,cache=new Map();
 const schemes=[
  {night:'#061427',sky:'#073859',air:'#15707e',mist:'#62c9aa',horizon:'#efffb9',far:'#368c86',mid:'#1e6269',shade:'#12374a',rock:'#205566',rim:'#86ccac',light:'#63ffce',sun:'#eeff92',pale:'#ffffd2'},
  {night:'#120b20',sky:'#250e28',air:'#74162e',mist:'#e64424',horizon:'#ffc345',far:'#b23825',mid:'#692039',shade:'#3b182e',rock:'#722e33',rim:'#f57531',light:'#ff6b20',sun:'#ffc74b',pale:'#fff7aa'},
  {night:'#080d28',sky:'#121240',air:'#372285',mist:'#915ddd',horizon:'#ffc7e7',far:'#8559c5',mid:'#4b4099',shade:'#292965',rock:'#5151a2',rim:'#baa8ff',light:'#74efff',sun:'#ffdb89',pale:'#ffffef'},
  {night:'#090e26',sky:'#161636',air:'#263063',mist:'#206677',horizon:'#a5f6c8',far:'#2c7083',mid:'#22425e',shade:'#191f47',rock:'#375c89',rim:'#88dcc8',light:'#42ffe4',sun:'#f7ceff',pale:'#edfffb'},
  {night:'#110f22',sky:'#191e36',air:'#454965',mist:'#df7453',horizon:'#ffe292',far:'#915153',mid:'#4d3650',shade:'#2b263b',rock:'#824739',rim:'#ff9963',light:'#fe6331',sun:'#ffcb5d',pale:'#fff7cc'},
  {night:'#060820',sky:'#070c2b',air:'#143e66',mist:'#349aaf',horizon:'#c5f5ff',far:'#326c95',mid:'#284485',shade:'#212354',rock:'#4f63a6',rim:'#aac9ff',light:'#7afcfa',sun:'#ecaaff',pale:'#f6ffff'},
  {night:'#130e23',sky:'#211835',air:'#633453',mist:'#e97258',horizon:'#ffd581',far:'#a55347',mid:'#683144',shade:'#332032',rock:'#8d4737',rim:'#f39f52',light:'#ff8532',sun:'#ffe681',pale:'#fff8c7'}
 ];
 // Preserve floor-only callers and old saved journeys.
 const destination=(floor,biome,finish)=>finish?6:([0,3,1,4,2,5][biome]??floor);
 const mix=(a,b,t)=>a+(b-a)*t;
 function ease(a,b,t){
  const k=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return k*k*(3-2*k)
 }
 function haze(g,x,y,r,color,alpha){
  const fill=g.createRadialGradient(x,y,0,x,y,r);
  fill.addColorStop(0,color);fill.addColorStop(1,color+'00');
  g.save();g.globalAlpha*=alpha;g.fillStyle=fill;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
 }
 function box(g,x,y,w,h,c){
  g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
 }
 // One unit is one low-resolution pixel, centred horizontally on the gate.
 function scenery(f){
  const C=schemes[f],random=seeded(6713+291*f),dice=n=>Math.floor(random()*n);
  const {night,sky,air,mist,horizon,far,mid,shade,rock,rim,light,sun,pale}=C;
  const gold='#df9852',bronze='#a55432',metal='#382035',trim='#fcd88a';
  let g;
  function plate(paint){
   const c=document.createElement('canvas');c.width=W;c.height=H;
   g=c.getContext('2d');g.translate(W/2,0);g.imageSmoothingEnabled=false;
   paint();return c
  }
  const b=(x,y,w,h,c)=>box(g,x,y,w,h,c);
  const dot=(x,y,c,s=1)=>b(x,y,s,s,c);
  const glow=(x,y,r,c,k)=>haze(g,x,y,r,c,k);
  const both=draw=>{for(let s of [-1,1]){g.save();g.scale(s,1);draw(s);g.restore()}};
  function line(x,y,u,v,c,width=1){
   const n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))||1;
   for(let j=0;j<=n;j++)dot(mix(x,u,j/n),mix(y,v,j/n),c,width)
  }
  function oval(x,y,rx,ry,c){
   for(let i=-ry;i<=ry;i++){
    const w=Math.round(Math.sqrt(1-(i/(ry+.1))**2)*rx);
    b(x-w,y+i,w*2+1,1,c)
   }
  }
  function orbit(x,y,r,c,lo=0,hi=TAU,w=1){
   for(let a=lo;a<hi;a+=.72/r)dot(x+r*Math.cos(a),y+r*Math.sin(a),c,w)
  }
  function crystal(x,y,w,h,base,lit,hi){
   for(let i=-h;i<=h;i++){
    const m=Math.floor(w*(1-Math.abs(i)/h));
    b(x-m,y+i,m+1,1,i<0?hi:lit);b(x+1,y+i,m,1,i<0?lit:base)
   }
  }
  function star(x,y,r,c){
   b(x-r,y,r*2+1,1,c);b(x,y-r-1,1,2*r+3,c);dot(x,y,pale)
  }
  function fog(x,y,rad,c){
   for(let i=0;i<28;i++){
    const dx=dice(rad*2)-rad,h=(rad-Math.abs(dx))*.35;
    oval(x+dx,y-dice(1+h),dice(15)+3,1+dice(4),c)
   }
  }
  function foliage(x,y,size,c,fleck){
   oval(x,y,size,Math.round(size*.55),c);
   for(let i=0;i<24;i++){
    const a=random()*TAU,h=1+dice(Math.ceil(size*.35)),px=x+Math.cos(a)*size,py=y+Math.sin(a)*size*.55;
    oval(px,py,h,Math.max(1,Math.round(h*.75)),c);
    if(py<y&&fleck){b(px-h*.5,py-h,h+1,2,fleck);dot(px+h,py-h-1,fleck)}
   }
  }
  function moss(x,y,w){
   b(x,y,w,4,'#237550');
   for(let i=0;i<w;i+=2){
    b(x+i,y,2,dice(6)+1,'#328a50');b(x+i,y-1-dice(3),2,4,'#84cd52');
    if(dice(2))b(x+i,y-2-dice(3),2,2,'#dafa70')
   }
  }
  function vine(x,y,h){
   for(let i=0;i<h;i++){
    let u=x+Math.round(Math.sin(i*.21));dot(u,y+i,night);
    if(!(i%4)){b(u+(i%8?1:-2),y+i,2,2,'#348b59');dot(u+(i%8?2:-2),y+i+2,'#96cb52')}
   }
  }
  function chain(x,y,u,v,n,wide=false){
   const w=wide?4:2;
   for(let i=0;i<=n;i++){
    const a=mix(x,u,i/n),h=mix(y,v,i/n)+Math.sin(i/n*Math.PI)*Math.abs(u-x)*.13;
    b(a-w,h-w,w*2+1,w*2+1,night);b(a-w+2,h-w+2,w*2-3,w*2-3,shade);
    if(!(i%2))b(a-w,h+w,w*2+1,1,bronze)
   }
  }
  function crystalShelf(x,y,r,c){
   for(let i=-r;i<=r;i+=3){
    const h=(r-Math.abs(i))*(.6+random()*.42)+3+dice(4);b(x+i,y,3,h,c)
   }
   for(let j=0;j<6;j++)dot(x+dice(r*2)-r,y+r*.48+dice(r),rim+'bb')
  }
  function tower(x,y,w,h,c){
   b(x-w,y,w*2,h,c);b(x-w-2,y-3,w*2+4,4,c);b(x-1,y-5-w,2,w*2,c);
   for(let i=0;i<w;i++)b(x-i,y-(w-i)*2,2*i+1,3,c);
   for(let i=4;i<h-3;i+=7)if(dice(3))b(x-1,y+i,2,3,sun+'a2')
  }
  function lake(y,c,reflected){
   b(-384,y,768,H-y,c);
   for(let j=0;j<1600;j++){
    const x=dice(768)-384,dy=dice(54);
    const col=Math.abs(x)<22+dy*.4&&dice(3)?reflected:[light,rim,mid,air][j%4];
    b(x,y+dy,1+dice(11),1,col+(dy>30?'44':'88'))
   }
  }
  // Wetlands have overhanging caps with lit gills and luminous droplets.
  function cap(x,y,r,h,blue){
   const w=Math.max(2,Math.round(r*.18)),v=Math.ceil(r*.45);
   const top=blue?'#388ea9':'#915ada',base=blue?'#235383':'#46358e',edge=blue?light:'#ff94f1';
   glow(x,y,r*1.65,edge,.35);
   for(let j=0;j<h;j++){
    const u=x+Math.sin(j/h*3.9)*w*.65,a=w+Math.round(Math.pow(j/h,4)*w*1.6);
    b(u-a,y+j,a*2+1,1,shade);b(u-a+1,y+j,a,1,rock);dot(u-a+1,y+j,edge)
   }
   oval(x,y,r,Math.ceil(v*.38),base);
   for(let i=0;i<r*2;i+=Math.max(2,Math.ceil(r/6))){
    const u=i-r;line(x+u,y,x+u*.25,y+v*.34,edge+'9a')
   }
   for(let k=0;k<v;k++){
    const ww=Math.round(r*Math.sqrt(1-(k/v)**2));
    b(x-ww,y-k,2*ww+1,1,k<2?edge:k<v*.32?base:top);
    if(ww>2)b(x-ww+1,y-k,2,1,edge)
   }
   for(let i=0;i<r*.34;i++){
    const u=dice(Math.round(1.5*r))-.75*r,z=dice(Math.ceil(v*.38))+v*.26;
    const a=Math.max(1,dice(Math.ceil(r*.11)));oval(x+u,y-z,a,Math.ceil(a*.6),i%3?edge:pale)
   }
   for(let j=-r*.68;j<r*.72;j+=Math.max(5,r*.38)){
    const d=dice(Math.floor(h*.42))+3;
    b(x+j,y+2,1,d,edge+'a1');dot(x+j,y+d+2,pale,r>20?2:1)
   }
  }
  function lily(x,y,r){
   oval(x,y,r,Math.ceil(r*.22),shade);b(x-r+2,y-1,r*2-3,1,rim);
   for(let i=-1;i<2;i++)crystal(x+i*3,y-4+(i?1:0),2,i?3:5,'#6a37ab','#f49dfc',pale);
   glow(x,y-3,12,'#f998fb',.46)
  }
  function chimney(x,y,w,h,c){
   b(x-w,y,2*w,h,c);b(x-w,y,2,h,rock);b(x-w-2,y-3,w*2+4,4,night);
   b(x-w-2,y-3,w*2+4,1,rim);
   for(let i=6;i<h-1;i+=12){
    b(x-w-1,y+i,2*w+2,3,shade);b(x-w,y+i,2*w,1,rock);
    if(w>4)b(x-1,y+i-4,2,4,light)
   }
   fog(x-7,y-7,w+10,shade+'83');fog(x-19,y-14,w+16,air+'82')
  }
  function plateIron(x,y,w,h){
   b(x,y,w,h,night);b(x+1,y+1,w-2,h-3,rock);b(x+1,y+1,w-2,1,rim);
   b(x+2,y+3,w-4,h-6,mid);
   for(let v of [y+2,y+h-4])for(let u of [x+2,x+w-4])dot(u,v,trim,2)
  }
  function stripes(x,y,w){
   b(x,y,w,5,night);
   for(let i=0;i<w-6;i+=8)line(x+i,y+3,x+i+3,y,gold,3)
  }
  function mirror(x,y,w,h,lip=light){
   glow(x,y,w*2.2,lip,.45);
   crystal(x,y,w+1,h+2,night,shade,mid);
   crystal(x,y,w,h,rock,lip,pale);
   crystal(x,y,w-2,h-4,shade,mid,rock);
   line(x-w*.5,y+h*.24,x+w*.38,y-h*.44,lip);
   line(x-w*.35,y+h*.4,x+w*.42,y-h*.24,rim)
  }
  function pine(x,y,h,c,edge){
   const w=Math.ceil(h*.2);
   b(x-1,y+4,3,h,c);
   for(let i=0;i<3;i++){
    const n=Math.round(h*(.32+i*.05)),v=y+Math.round(h*.23*i);
    for(let j=0;j<n;j++){
     const r=Math.round((w*(.65+i*.26)+dice(4))*j/n);
     b(x-r,v+j,2*r+1,1,c);
     if(edge&&dice(3))dot(x-r,v+j,edge)
    }
   }
  }
  function cabin(x,y,w,h){
   const top=y-h;
   b(x-w,top,w*2,h,night);
   for(let i=1;i<h;i+=4)b(x-w+2,top+i,w*2-4,3,i%3?shade:rock);
   b(x+w*.4,top-w*.72,5,w,shade);
   for(let j=0;j<w+4;j++){
    const v=top+(j-w)*.67;
    b(x-j,v,2*j+1,3,j%5?mid:shade);dot(x-j,v,j%2?gold:rim,2);dot(x+j,v,rock,2)
   }
   b(x-w-4,top+2,2*w+9,3,night);
   b(x-w-3,top+2,2*w+7,1,rim);
   b(x-6,y-16,12,16,night);b(x-4,y-15,8,15,gold);b(x-3,y-13,6,13,light);
   for(let j of [-1,1]){
    const a=x+j*w*.6;
    b(a-5,top+7,10,11,night);b(a-4,top+8,8,9,sun);
    b(a,top+8,1,9,bronze);b(a-4,top+12,8,1,bronze);glow(a,top+12,16,light,.62)
   }
   fog(x+w*.38,top-w*.8,9,pale+'47')
  }
  function evening(){
   for(let j=0;j<98;j++){
    const x=dice(768)-384,y=dice(76);
    if(j%14)dot(x,y,pale+'99');else star(x,y,1,trim)
   }
   glow(-54,65,85,light,.93);oval(-54,65,28,28,'#ffe988');
   for(let i=0;i<13;i++)fog(dice(680)-340,49+dice(42),18+dice(43),'#fdb17659');
   for(let layer=0;layer<3;layer++){
    let noise=0;
    for(let x=-384;x<384;x+=3){
     noise=noise*.86+random()*5-2.5;
     const y=88+layer*17+17*Math.cos(.025*x+layer)-12*Math.sin(.041*x)+noise;
     b(x,y,3,H-y,[far,mid,shade][layer]);
     if(layer&&dice(3))pine(x,y-9,dice(11)+10,layer===1?mid:shade,null)
    }
   }
  }
  // Distant skyline. Even at 4:3 the middle 320 pixels contain the landmark.
  const skyPlate=plate(()=>{
   const grad=g.createLinearGradient(0,0,0,H);
   [[0,sky],[.24,air],[.43,mist],[.56,horizon],[.8,mid],[1,night]].forEach(([v,c])=>grad.addColorStop(v,c));
   b(-W/2,0,W,H,grad);
   glow(0,78,142,horizon,.72);
   if(f===3){
    for(let i=0;i<23;i++){
     const x=dice(760)-380;
     const trunk=x+dice(23)-11,c=air+'82';
     line(x,156,trunk,50,c,10);line(trunk,50,trunk+25,-9,c,9);line(trunk,50,trunk-24,19,c,7);
     foliage(trunk,10,36,c)
    }
    for(let i=0;i<86;i++){
     const x=dice(768)-384,y=65+dice(56),s=7+dice(15);
     b(x-2,y,4,140-y,far);oval(x,y,s,Math.ceil(s*.45),far);
     b(x-s,y,2*s,2,rim+'99')
    }
    for(let i=0;i<65;i++)fog(dice(752)-376,110+dice(25),18,light+'0d');
    return
   }
   if(f===4){
    glow(59,63,96,sun,.93);oval(59,63,29,29,sun);
    for(let n=0;n<2;n++)for(let x=-384;x<384;){
     const w=13+dice(28),h=36+dice(63)-n*26,y=154-h;
     const c=n?mid:far;
     b(x,y,w,h,c);b(x-2,y-3,w+4,4,c);
     if(dice(2))chimney(x+5,y-8-dice(23),3,38,c);
     for(let i=0;i<w-5;i+=6)for(let v=5;v<h;v+=6)if(dice(4))b(x+i+3,y+v,3,2,dice(3)?sun+'99':light);
     x+=w+dice(7)
    }
    for(let i=0;i<58;i++)fog(dice(740)-370,dice(32),16+dice(27),sky+'47');
    return
   }
   if(f===5){
    for(let x=-383;x<384;x+=2){
     const v=39+Math.sin(x*.068)*10+Math.cos(x*.029)*22+dice(6);
     b(x,0,2,v,light+'21');b(x,v-20,2,24,light+'17');b(x,v-7,2,12,sun+'22')
    }
    for(let i=0;i<570;i++){
     const x=dice(768)-384,y=dice(151);
     if(i%31)dot(x,y,light+'a8');else star(x,y,1+dice(3),pale)
    }
    glow(0,80,122,light,.56);oval(0,80,67,67,'#b2f9fa');
    oval(0,80,64,64,'#dafdfa');
    for(let i=0;i<120;i++){
     const u=dice(120)-60,v=dice(120)-60;
     if(u*u+v*v<3136)oval(u,80+v,1+dice(6),1+dice(3),'#7fdef228')
    }
    for(let i=0;i<28;i++){
     const y=32+dice(88),x=dice(180)-90;
     b(x,y,dice(44),1+dice(2),mid+'55')
    }
    for(let i=0;i<22;i++)fog(dice(630)-315,106+dice(20),25+dice(20),rim+'39');
    return
   }
   if(f===6)return evening();
   if(!f){
    for(let i=0;i<16;i++){
     const x=dice(750)-375,h=25+dice(107);
     b(x,0,6+dice(16),h+38,air+'72');
     foliage(x,h*.3,15+dice(22),air+'aa',null)
    }
    both(()=>{for(let j=0;j<9;j++){
     const x=j*36+60,y=86+dice(40);
     b(x,y,14,82,far);b(x-2,y-5,18,5,far);
     line(x+13,y+23,x+29,y+8,far,6);b(x+26,y+4,12,6,far)
    }});
    for(let i=0;i<11;i++){
     const x=dice(390)-140,w=dice(24)+3;
     for(let j=0;j<155;j++)b(x-j*.6,j,w+j*.12,1,'#fffdb818')
    }
   }else if(f===1){
    for(let k=0;k<2;k++){
     let h=0;
     for(let x=-384;x<384;x+=2){
      h=h*.94+random()*8-3.7;
      const y=88+20*k+Math.sin(x*.085)*10+Math.cos(x*.02)*18+h;
      b(x,y,2,160,k?'#8d2a29':far)
     }
    }
    for(let i=0;i<62;i++){
     const x=dice(768)-384,y=146-dice(75),w=2+dice(10);
     b(x-w,y,w*2,82,mid);b(x-w-2,y+3,w*2+4,4,mid);
     for(let j=0;j<6;j++)b(x+dice(w)-w/2,y+6+dice(41),2,3,light+'cb');
     if(i%2){b(x,y-15,3,17,mid);fog(x,y-17,13,air+'27')}
    }
    for(let x=-384;x<380;x+=7){
     const h=7+dice(24)+Math.abs(Math.sin(x*.042))*32;
     b(x,0,7,h*.5,shade);
     for(let j=0;j<4;j++)b(x+j,h*.38,7-j*2,h*(.66-j*.13),shade)
    }
   }else{
    for(let i=0;i<1000;i++){
     const x=dice(W)-W/2,y=dice(147);
     if(i%38)dot(x,y,[pale,rim,light][i%3]+'99');else star(x,y,1+dice(3),pale)
    }
    // Occulting moon and a thin, inclined ring.
    glow(-48,62,95,'#8ccaff',.95);
    oval(-48,62,44,44,'#e4faff');oval(-38,53,40,40,'#5d56b1');oval(-37,51,39,39,'#403582');
    for(let j=0;j<180;j++){
     const x=dice(76)-38,y=dice(74)-37;
     if(x*x+y*y<1150)dot(-36+x,52+y,'#7975b7')
    }
    for(let i=0;i<TAU;i+=.006)dot(-48+Math.cos(i)*85,62+Math.sin(i)*9-Math.cos(i)*25,sun+'d4');
    for(let i=0;i<22;i++)fog(dice(730)-365,102+dice(36),26+dice(25),'#f3c1ea42');
    for(let i=0;i<43;i++){
     const x=dice(740)-370,h=13+dice(34);
     tower(x,141-h,2+dice(5),h+13,far)
    }
   }
  });

  function cascade(x,y,w,h){
   glow(x,y+h*.65,h*.64,light,.45);
   b(x,y,w,h,f?'#eb3211':'#31c8b2');
   for(let j=0;j<w;j++){
    const c=[sun,light,pale][dice(3)];b(x+j,y+dice(7),1,h-4,c+'bd');
    for(let i=0;i<2;i++)b(x+j,y+dice(h-6),1,4,pale+'e5')
   }
   for(let i=0;i<w;i++)b(x+dice(w*2)-w*.5,y+h-dice(7),3,3,sun+'b8')
  }
  function column(x,y,w,h,frost=false){
   const face=frost?'#7867ba':rock,edge=frost?'#efd7fb':rim;
   b(x-w,y,2*w,h,night);b(x-w+2,y+1,w*2-4,h-2,face);
   b(x-w+1,y,3,h,edge);b(x+2,y,Math.max(1,w-5),h,shade);
   for(let i=12;i<h-8;i+=14){
    b(x-w+1,y+i,2*w-2,1,shade);
    if(!frost)b(x-1+dice(5),y+i,1,dice(7),shade)
   }
   for(let j of [y,y+h-8]){
    b(x-w-3,j,2*w+6,8,night);b(x-w-2,j,2*w+4,5,face);
    b(x-w-2,j,w*2+4,2,frost?trim:edge);b(x-w-4,j,2,4,edge)
   }
  }
  const middle=plate(()=>{
   if(f===3){
    lake(124,'#133651',light);
    both(()=>{
     for(let x=60;x<380;x+=23){
      const y=100+dice(20);
      b(x,y,23,27,mid);foliage(x+8,y,15,mid,'#327e75')
     }
     for(let x=77;x<358;x+=57){
      const h=21+dice(84);
      cap(x,125-h,15+dice(22),h,dice(2));cap(x+13,96,16,29,dice(2));
      b(x-5,124,10,26,light+'1b');lily(x+23,132,13)
     }
     for(let i=0;i<8;i++){
      const x=22+dice(188),y=134+dice(35);
      b(x,y,12,1,light+'80');oval(x+5,y+2,8,1,mid);
      if(i%3===0)lily(x,y,10)
     }
    });
    return
   }
   if(f===4){
    lake(137,'#a02e22',sun);
    both(()=>{
     for(let x=101;x<364;x+=76){
      const y=43+dice(23);
      b(x,y,27,93,shade);chimney(x+15,y-23,7,40,mid);
      for(let j=0;j<5;j++)b(x+2+j*5,y+3,3,79,rock);
      plateIron(x-2,y+8,30,15);stripes(x,y+20,26);
      b(x+5,103,16,34,night);cascade(x+8,105,10,34)
     }
     // A lattice jib crane carries a ladle between two casting bays.
     line(42,65,130,32,night,2);line(130,32,171,65,night,2);
     b(42,65,131,9,night);b(42,65,131,2,rim);
     for(let x=45;x<160;x+=10)line(x,68,x+5,72,rock,2);
     b(126,34,9,104,night);b(127,35,2,101,rock);
     chain(79,72,79,93,7);plateIron(70,92,18,12);b(70,93,18,3,sun);glow(81,92,18,light,.8);
     b(18,119,365,5,night);b(20,119,364,1,rim);
     for(let x=32;x<338;x+=31){
      b(x,124,6,15,shade);line(x+5,123,x+20,137,shade,3)
     }
    });
    return
   }
   if(f===5){
    lake(125,'#153260',pale);
    both(()=>{
     for(let x=67;x<366;x+=18){
      const h=13+dice(47),w=5+dice(6);
      crystal(x,122,w,h,shade,rock,mid);
      for(let j=1;j<h;j+=3)b(x-w*.5+dice(6),124+j,w,1,light+'8b')
     }
     for(let x=82;x<353;x+=63){
      const y=42+dice(32);
      mirror(x,y,7+dice(5),14+dice(13),x%2?sun:light);
      orbit(x,y,15,pale+'93',.18,2.97);star(x+15,y+4,1,pale)
     }
     for(let j=0;j<4;j++){
      const x=31+j*12;
      b(x,131,10,2,rim);b(x-dice(5),136+dice(6),6,1,pale)
     }
    });
    return
   }
   if(f===6){
    b(-384,123,768,84,shade);
    both(()=>{
     for(let j=0;j<28;j++){
      const x=69+dice(273),h=35+dice(80);
      pine(x,126-h,h,night,rock)
     }
     cabin(90,133,26,36);cabin(147,129,41,43);cabin(223,131,31,38);
     for(let x=56;x<290;x+=21){
      b(x,117,4,27,night);b(x,117,4,1,trim);b(x,123,21,3,night);b(x,123,21,1,rim)
     }
    });
    for(let j=0;j<19;j++){
     const w=13+j*2;b(-w,120+j*2,w*2,3,j%2?rock:bronze);
     b(-w+dice(w+2),120+j*2,dice(w),1,gold+'79')
    }
    return
   }
   if(f<2){
    const y=139;
    b(-384,y,768,H-y,f?'#e84122':'#227c88');
    for(let j=0;j<2150;j++){
     const x=dice(W)-W/2,d=dice(54);
     b(x,y+d,dice(15)+2,1,[light,pale,rim,mid,air][j%5]+(d>24?'66':'a0'))
    }
    both(()=>{
     if(!f){
      b(92,83,280,58,mid);
      for(let x=93;x<375;x+=6){
       const v=62+dice(23);b(x,v,7,61,mid);b(x,v,3,42,rock)
      }
      for(let x=108;x<365;x+=57){
       const y=73-dice(24);
       column(x,y,5,83-y);
       cascade(x+13,y+21,19,121-y);b(x+11,y+13,22,7,shade);moss(x+11,y+13,22)
      }
      for(let j=0;j<15;j++)foliage(102+dice(247),44+dice(25),10+dice(18),mid,'#6eb865');
      // A broken aqueduct beneath the vines.
      for(let x=46;x<335;x+=48){
       b(x,107,48,7,shade);b(x+2,108,44,2,rim);moss(x,107,48);
       b(x+17,110,12,39,shade);b(x+18,114,3,24,rock);
       for(let j=0;j<5;j++)b(x+4+j*3,114+j*3,38-j*6,3,shade)
      }
     }else{
      for(let x=121;x<355;x+=87){
       b(x,16,40,121,shade);
       for(let j=0;j<8;j++)b(x+j*5,19+dice(10),3,110,rock);
       const w=8+dice(15),y=30+dice(36);
       cascade(x+7,y,w,113-y+28);b(x+2,y-6,31,8,metal);b(x+3,y,30,2,gold)
      }
      chain(42,-4,180,51,41);chain(98,0,79,69,16);
      // Suspension tram and its riveted supports.
      line(41,79,236,44,shade,2);line(41,84,236,49,shade);
      for(let x=55;x<220;x+=47){
       const y=80-(x-41)*.18;
       b(x,y,2,10,metal);b(x-5,y+8,13,6,night);b(x-3,y+10,9,3,bronze);
       dot(x-3,y+8,light,2);dot(x+2,y+10,sun,2)
      }
      for(let x=55;x<340;x+=28){
       b(x,108,28,6,night);b(x,108,28,1,rim);
       b(x,111,5,35,metal);b(x,112,1,32,bronze);
       line(x+5,136,x+24,115,metal,3);line(x+6,115,x+25,135,metal,3)
      }
     }
    })
   }else{
    both(()=>{
     for(let j=0;j<6;j++){
      const x=86+j*45+dice(23),y=71+dice(46),r=10+dice(16);
      crystalShelf(x,y,r,mid);
      for(let k=-1;k<2;k++){
       let h=10+dice(21);tower(x+k*6,y-h,3,h,mid)
      }
      b(x-r+1,y-1,2*r+3,2,rim);
      crystal(x+5,y+r,1,5,light,rim,pale)
     }
     for(let x=41;x<340;x+=34){
      column(x+12,97,4,40,true);
      tower(x+12,92,4,6,rock);
      line(x+16,103,x+28,94,rock,2);line(x+28,94,x+45,103,rock,2);
      b(x,135,34,6,shade);b(x,135,34,1,trim);
      crystalShelf(x+17,141,16,shade)
     }
    })
   }
  });
  function cog(x,y,r){
   oval(x,y,r,r,night);oval(x,y,r-3,r-3,metal);
   orbit(x,y,r-4,bronze);orbit(x,y,r-9,gold);
   for(let j=0;j<24;j++){
    const a=j*TAU/24,dx=Math.cos(a),dy=Math.sin(a);
    line(x+dx*(r-2)-2,y+dy*(r-2)-2,x+dx*(r+3)-2,y+dy*(r+3)-2,night,5);
    dot(x+dx*(r-6),y+dy*(r-6),trim,2);
    if(!(j%3))line(x+dx*4-1,y+dy*4-1,x+dx*(r-12)-1,y+dy*(r-12)-1,bronze,3)
   }
   oval(x,y,6,6,night);oval(x,y,4,4,gold)
  }
  const landmark=plate(()=>{
   glow(0,91,115,sun,.42);
   if(f===3){
    both(()=>{
     // Interlocking roots carry a canopy across the water.
     for(let [col,n] of [[shade,11],[rock,6],[light,1]]){
      line(22,46,38,62,col,n);line(38,62,35,105,col,n);line(35,105,25,125,col,n);
      line(36,94,46,115,col,n);line(46,115,57,122,col,n)
     }
     cap(32,57,21,23,true);cap(45,86,17,31,false);
     cap(55,111,12,19,true);cap(28,103,9,13,true);
     lily(40,132,22);lily(67,140,13);
     for(let x=0;x<44;x+=4)b(x,130+dice(11),2+dice(10),1,light);
     for(let i=0;i<9;i++){
      const a=.42+i*.26;
      star(28*Math.sin(a),84+Math.cos(a)*28,1,sun)
     }
    });
    cap(0,44,42,6,false);crystal(0,40,5,10,shade,light,pale);
    glow(0,91,45,light,.45)
   }else if(f===4){
    both(()=>{
     chimney(49,37,7,90,shade);chimney(61,67,5,58,rock);
     plateIron(27,40,23,94);
     for(let j=0;j<4;j++){
      const y=53+j*14;
      b(31,y,15,8,night);b(33,y+1,11,4,light);b(34,y+1,9,2,pale)
     }
     // Exposed hydraulic cylinders and iron jaws.
     b(50,65,5,42,trim);b(53,65,2,42,bronze);
     plateIron(47,87,13,24);stripes(47,95,14);
     cog(52,118,14);
     line(8,24,32,44,night,5);line(8,24,32,44,gold,2);
     plateIron(20,38,19,17);plateIron(24,103,18,17);stripes(27,109,12);
     b(26,57,2,49,light);b(24,59,2,39,sun);
     cascade(63,98,6,38)
    });
    plateIron(-30,32,60,20);stripes(-28,45,57);
    plateIron(-20,26,40,6);plateIron(-16,19,32,7);
    b(-14,36,28,7,night);b(-12,37,24,4,light);b(-10,37,20,2,pale);
    glow(0,73,56,light,.8)
   }else if(f===5){
    both(()=>{
     for(let [r,c] of [[48,shade],[45,rock],[41,light],[35,mid],[30,shade]]){
      line(0,84-r*1.32,r,84,c,4);line(r,84,0,84+r,c,4)
     }
     for(let j=0;j<3;j++){
      const x=32+11*j;
      mirror(x,78+7*j,8,36-4*j,j%2?sun:light);
      crystal(x,129,3,9,shade,rim,light)
     }
     for(let j=0;j<11;j++){
      const x=25+j*3,y=55+j*4;
      dot(x,y,j%2?light:pale,2)
     }
     b(41,116,25,3,pale);crystalShelf(54,120,11,mid)
    });
    mirror(0,34,6,17,sun);
    glow(0,84,28,'#57329d',.91)
   }else if(f===6){
    // The final destination is an inhabited camp, with no waiting portal.
    b(-43,58,86,61,shade);b(-42,60,84,57,mid);
    for(let j=0;j<49;j++){
     const w=12+Math.round(j*.84),y=30+j;
     b(-w,y,2*w,1,j%5===0?'#8e3136':j<9?'#ffd275':'#b43a3e');
     b(-w+3,y,4,1,light);b(w-9,y,4,1,gold);
     b(-w*.4,y,4,1,bronze);b(w*.38,y,4,1,bronze)
    }
    b(-52,78,104,5,night);b(-51,78,102,2,sun);
    both(()=>{
     line(0,59,33,121,night,4);line(0,61,32,121,gold,2);
     b(42,78,5,51,night);b(43,78,2,46,rim);
     b(33,83,9,19,shade);b(34,85,7,13,light);b(36,86,3,10,sun);
     glow(38,91,23,light,.68);
     for(let i=0;i<8;i++){
      const x=37+i*11,y=48+Math.round(Math.sin(i*.38)*8);
      line(x,y,x+11,48+Math.round(Math.sin((i+1)*.38)*8),shade);
      for(let j=0;j<9;j++)b(x+Math.floor(j*.48),y+1+j,9-j,1,i%2?gold:'#ce4436')
     }
     b(35,41,2,39,night);b(37,41,2,39,trim);
     b(56,112,27,18,night);b(57,113,25,14,rock);
     line(58,114,81,126,gold,2);line(81,114,58,126,gold,2)
    });
    b(-1,10,3,26,night);b(1,12,2,19,sun);
    for(let i=0;i<23;i++)b(3+i,12+Math.sin(i*.3)*2,1,13-i*.36,i%4?'#e04346':'#fa5845');
    crystal(10,19,2,4,gold,sun,pale);
    oval(0,114,34,10,shade);oval(0,114,24,6,night);
    for(let i=-9;i<=9;i++){
     const a=i*Math.PI/9;
     oval(24*Math.cos(a),114+Math.sin(a)*6,4,2,i%2?rock:bronze)
    }
    return
   }else if(!f){
    // Sunken circular gate, carved in blocks and overgrown on its north face.
    for(let i=0;i<22;i++){
     const a=i*TAU/22;
     for(let r=32;r<45;r++){
      orbit(0,85,r,r===32||r===44?night:r<36?shade:r===42?rim:rock,a+.02,a+.28,2)
     }
     dot(38*Math.cos(a+.13),85+38*Math.sin(a+.13),sun,2)
    }
    orbit(0,85,29,light);orbit(0,85,26,pale);
    both(()=>{
     column(38,67,9,66);column(64,95,6,37);
     moss(25,66,25);moss(54,94,18);
     crystal(38,86,3,7,mid,light,pale);
     for(let i=0;i<7;i++)vine(29+dice(15),66,6+dice(24));
     for(let j=0;j<9;j++){
      const x=dice(34),y=85-Math.sqrt(44*44-x*x);
      foliage(x,y,3+dice(5),'#2c854c','#bdef66');
      if(!(j%3))vine(x,y,7+dice(13))
     }
     for(let j=0;j<5;j++)foliage(29+dice(47),121+dice(8),9,'#267653','#73d758')
    });
    glow(0,87,36,pale,.54);
    crystal(0,46,6,11,shade,light,pale)
   }else if(f===1){
    // Furnace door and ore presses under the cable railway.
    both(()=>{
     for(let i=0;i<3;i++){
      const x=44+i*12,y=[28,46,60][i],w=10-i*2;
      b(x-w,y,w*2,123-y,night);b(x-w+3,y+2,w*2-6,120-y,rock);
      for(let j=y+5;j<100;j+=12){
       b(x-w-1,j,w*2+2,5,metal);b(x-w,j,w*2,1,rim);
       b(x-3,j+6,4,5,light);b(x-2,j+7,2,4,sun)
      }
      b(x-w-2,y-4,w*2+4,5,shade);b(x-w,y-3,w*2,2,sun);
      glow(x,y-4,18,light,.7)
     }
     b(15,83,60,51,shade);b(50,97,34,39,metal);
     for(let j=0;j<5;j++)b(51+j*6,101,2,15,light);
     for(let j=0;j<3;j++)b(59+j*7,104+j*4,16,4,gold);
     cascade(50,122,8,23)
    });
    cog(0,85,45);oval(0,85,33,33,'#aa331b');oval(0,85,30,30,'#fb5819');
    oval(0,85,26,26,sun);oval(0,85,21,21,'#fff4a3');glow(0,85,40,light,.83);
    both(()=>{
     cog(42,108,19);b(30,106,7,26,night);b(32,108,2,22,gold);
     b(42,74,8,21,night);b(43,77,3,11,sun)
    });
    crystal(0,43,11,15,bronze,gold,trim);crystal(0,43,5,9,light,sun,pale)
   }else{
    // Spires suspend the astrolabe above a fractured bridge.
    for(let i of [29,39,44])orbit(0,83,i,i===39?trim:pale);
    both(()=>{
     for(let j=0;j<3;j++){
      const x=[31,46,63][j],y=[46,74,93][j];
      column(x,y,7-j,135-y,true);tower(x,y-5,7-j,9,shade);
      crystal(x,y-16,3,9,rim,light,pale);
      b(x-2,y+13,4,12,night);b(x-1,y+14,2,10,sun);
      line(x+7,y+22,x+16,y+39,shade,3);line(x+7,y+22,x+16,y+39,trim)
     }
     line(0,22,32,57,shade,5);line(0,24,32,59,rim,2);
     line(0,31,26,59,trim);b(23,52,8,10,rock);
     for(let k=0;k<5;k++)dot(29+k*4,37+k*6,sun,2);
     for(let k=0;k<5;k++)crystalShelf(10+k*14,137,10,shade)
    });
    glow(0,63,47,'#51e2ff',.73);
    crystal(0,29,6,15,rock,sun,pale);crystal(0,29,3,10,rock,light,pale)
   }
   // Lit stairs give each destination a common scale.
   for(let j=0;j<6;j++){
    const w=27+6*j,y=113+j*4;
    b(-w,y,w*2+1,5,shade);b(-w,y,w*2+1,1,j%2?rim:sun);
    b(-w*.48,y,w,3,light+'91')
   }
   if(f===2||f===5)crystalShelf(0,137,42,shade)
  });

  const front=plate(()=>{
   both(()=>{
    // Dark edges hide the parallax overscan on ultrawide screens.
    for(let x=123;x<384;x+=7){
     const y=130-dice(23)-Math.min(94,(x-123)*.5);
     b(x,y,8,221-y,shade);b(x,y,7,1,rim);
     b(x+3,y+3,2,32,rock);
     if(!f)moss(x,y,7)
    }
    if(f===3){
     for(let j=0;j<5;j++){
      const x=105+j*48,y=58+dice(43);
      cap(x,y,26+dice(26),158-y,j%2);cap(x-17,y+37,15,124-y,!(j%2));
      for(let k=0;k<5;k++)lily(x-20+dice(41),142+dice(16),7+dice(8))
     }
     for(let x=85;x<342;x+=21){
      const h=dice(56)+19;
      line(x,0,x+4,h,shade,2);line(x+4,h,x+9,h+4,shade,2);
      crystal(x+9,h+6,2,5,rock,light,pale);glow(x+9,h+6,12,light,.52)
     }
    }else if(f===4){
     for(let x=105;x<372;x+=86){
      const drop=41+dice(28);
      plateIron(x+14,-4,19,152);stripes(x+16,74,15);
      line(x+10,3,x+84,55,night,5);line(x+12,3,x+84,55,bronze,2);
      if(x===105||x>249){
       cog(x+35,114,29);cog(x,135,19);
       chain(x-9,0,x-9,drop,14);plateIron(x-16,drop-4,16,19);
       b(x-14,drop-1,12,12,light);b(x-11,drop-1,6,10,pale);glow(x-9,drop+5,19,light,.58)
      }else{
       chain(x-21,-8,x+56,35,24,true);plateIron(x-13,70,34,20);
       b(x-9,90,27,50,night);cascade(x-6,89,19,52);
       plateIron(x-15,128,38,21);stripes(x-11,132,31)
      }
     }
    }else if(f===5){
     for(let x=109;x<374;x+=65){
      const h=28+dice(26);
      mirror(x,102-dice(20),13+dice(6),h,sun);mirror(x+23,127,10,16+dice(23),light);
      b(x-6,148,10,2,rim);b(x+3,143,21,1,pale);star(x+16,36+dice(46),2,light);
      for(let j=0;j<4;j++)crystal(x-16+dice(32),14+dice(33),1,3,rock,sun,light);
      for(let j=0;j<6;j++){
       const u=x-14+dice(34),v=133+dice(25);
       crystal(u,v,3,8,shade,rock,light)
      }
     }
    }else if(f===6){
     for(let x=128;x<374;x+=43){
      const h=95+dice(74);
      pine(x,145-h,h,night,rock);pine(x+18,88+dice(20),57,shade,rock)
     }
     b(85,122,5,41,night);b(86,121,3,38,bronze);
     b(82,110,13,16,night);b(83,111,11,12,light);b(85,111,7,11,sun);
     b(81,108,15,3,night);glow(88,116,22,light,.63);
     for(let x=108;x<340;x+=65){
      b(x-8,125,16,28,night);b(x-10,127,20,23,bronze);
      for(let j of [-8,-3,3,8])b(x+j,127,1,22,shade);
      for(let y of [129,143]){b(x-11,y,22,4,night);b(x-10,y,20,1,trim)}
      b(x+13,129,27,22,night);b(x+14,130,25,16,rock);b(x+14,130,25,2,gold);
      line(x+15,134,x+36,145,bronze,2);line(x+36,134,x+15,145,bronze,2);
      for(let k=0;k<7;k++)foliage(x+31+dice(22),136+dice(12),6,shade,rock)
     }
    }else if(!f){
     b(156,0,32,165,night);
     line(169,86,115,28,night,12);
     for(let j=0;j<28;j++){
      const x=72+dice(212),y=dice(24);
      foliage(x,y,13+dice(23),shade,'#4dab66');
      if(j%2)vine(x,y+8,21+dice(64))
     }
     for(let j=0;j<13;j++)foliage(109+dice(105),dice(22),20,night,'#154d46');
     column(112,99,12,60);moss(96,99,34);
     for(let j=0;j<13;j++)foliage(84+dice(81),150+dice(12),9,'#1f7151','#81ce57')
    }else if(f===1){
     chain(176,-7,107,77,18,true);chain(112,-7,198,52,18,true);
     b(97,77,22,7,night);b(99,79,18,1,bronze);b(102,84,12,17,metal);
     b(104,84,8,15,light);b(106,86,4,11,pale);b(100,99,16,4,night);
     glow(108,92,22,light,.6);
     for(let j=0;j<12;j++){
      const x=137+dice(152),r=4+dice(8),h=9+dice(16);
      crystal(x,123-dice(21),r,h,'#ab3122',light,sun)
     }
    }else{
     for(let j=0;j<3;j++){
      column(125+j*40,86-j*20,10,82+j*24,true);
      crystal(125+j*40,78-j*20,4,12,rim,light,pale)
     }
     for(let i=0;i<15;i++){
      const x=87+dice(104),h=12+dice(23);
      crystal(x,164-dice(6),3+dice(5),h,rock,'#857eff',light)
     }
    }
    for(let x=25;x<384;x+=6){
     const y=171-dice(6)-Math.min((x-25)*.12,22);
     b(x,y,7,H-y,night);b(x,y,6,1,rim);b(x+2,y+4,4,4,shade);
     if(!f)moss(x,y,7)
    }
    if(f===4){
     plateIron(60,151,317,11);stripes(68,153,307)
    }else if(f===1){
     b(23,160,363,6,night);b(23,160,364,1,trim);
     // A mine cart, loaded with bright red ore.
     for(let j=0;j<6;j++)crystal(84+dice(28),143,3+dice(3),7+dice(7),bronze,light,sun);
     b(74,141,42,4,night);b(75,141,40,1,trim);b(78,145,34,11,metal);
     b(79,146,32,6,bronze);b(81,148,28,4,rock);
     for(let x of [84,105]){oval(x,157,4,4,night);dot(x-1,156,gold,2)}
    }
    // At 21:9 and wider the side passages frame the central landmark.
    if(!f){
     for(let x of [218,275,335]){
      column(x,42,9,114);moss(x-12,42,24);
      for(let j=0;j<4;j++)vine(x-16+j*7,44,35+dice(63));
      for(let j=0;j<8;j++)foliage(x-17+dice(39),143+dice(9),4+dice(7),'#1f7151','#6eb865')
     }
    }else if(f===1){
     for(let x of [225,280,335]){
      b(x-5,38,10,125,metal);b(x-4,37,2,123,bronze);
      for(let j of [47,94]){
       line(x-4,j,x-50,j+45,metal,4);line(x-3,j,x-48,j+45,bronze);
       b(x-7,j,14,5,night);b(x-3,j+1,2,2,trim)
      }
      chain(x-20,8,x-20,80,20);
      b(x-25,81,11,17,night);b(x-23,83,7,12,light);b(x-21,84,3,9,pale);glow(x-20,89,26,light,.54)
     }
    }else if(f===2){
     for(let x of [246,297,348]){
      column(x,50,9,115,true);crystal(x,38,4,10,rim,light,pale);
      orbit(x-21,89,15,rim);crystal(x-21,89,5,19,rim,light,pale);
      glow(x-21,89,24,light,.46)
     }
    }
   });
   for(let i=0;i<4;i++){
    const w=29+i*5;b(-w,159+i*4,w*2,13,night);b(-w,159+i*4,w*2,1,i?rock:rim)
   }
   b(-384,181,768,60,night);
   const veil=g.createLinearGradient(0,145,0,H);
   veil.addColorStop(0,night+'00');veil.addColorStop(.68,night);veil.addColorStop(1,'#050718');
   b(-384,145,768,96,veil);
   glow(0,155,69,light,.2)
  });
  return {skyPlate,middle,landmark,front}
 }
 function prepare(f,biome,finish){
  f=destination(f,biome,finish);
  // Four full RGBA plates per panorama. Avoid retaining the whole world
  // on a phone after the last crossing.
  if(!cache.has(f)&&cache.size>=3)cache.delete(cache.keys().next().value);
  if(!cache.has(f))cache.set(f,scenery(f));
  return cache.get(f)
 }
 function ring(g,x,y,r,c,width=1,a=0,b=TAU){
  g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=width;g.stroke()
 }
 function facet(g,x,y,w,h,c){
  g.beginPath();g.moveTo(x,y-h);g.lineTo(x+w,y);g.lineTo(x,y+h);g.lineTo(x-w,y);g.closePath();g.fillStyle=c;g.fill()
 }
 function ward(g,x,y,r,C,a,limit=Infinity){
  g.save();g.translate(x,y);g.rotate(a);
  ring(g,0,0,r*.78,C.pale,1.5);
  ring(g,0,0,r*.94,C.sun,1);
  const size=Math.min(r,limit);
  for(let j=0;j<8;j++){
   g.rotate(TAU/8);
   ring(g,0,0,r*.86,C.light,2,.09,.62);
   facet(g,r*.87,0,size*.19,size*.084,C.sun);
   facet(g,r*.87,0,size*.09,size*.043,C.pale)
  }
  g.restore()
 }
 function hearth(g,t,C){
  haze(g,0,98,67,C.light,.78);
  for(let j of [-1,1]){
   g.save();g.translate(0,110);g.rotate(j*.19);
   box(g,-19,-2,38,6,C.night);box(g,-18,-1,36,3,C.rock);box(g,-18,-1,36,1,C.rim);
   box(g,15,-2,4,5,C.sun);g.restore()
  }
  for(let j=-2;j<=2;j++){
   const h=Math.round(14+(2-Math.abs(j))*7+4*Math.sin(t*23+j*2.4));
   for(let k=0;k<h;k++){
    const u=k/h,x=j*5+Math.sin(k*.31+t*15+j)*u*4;
    const a=Math.round(6*(1-u));
    box(g,x-a,108-k,2*a+1,1,u>.63?'#ff4e23':C.light);
    if(a>1)box(g,x-a+2,108-k,2*a-3,1,u>.35?C.sun:C.pale)
   }
  }
  for(let j=0;j<15;j++){
   const y=91-((j*13+t*83)%36),x=Math.sin(j*5+t*5)*17;
   box(g,x,y,j%2?1:2,2,C.sun)
  }
 }
 function panorama(g,f,t,hero){
  const {skyPlate,middle,landmark,front}=prepare(f),C=schemes[f],push=t-.5;
  function layer(c,rate){
   g.save();g.translate(0,104);g.scale(1+push*rate,1+push*rate);g.drawImage(c,-W/2,-104);g.restore()
  }
  layer(skyPlate,0);layer(middle,.13);layer(landmark,.22);
  g.save();g.translate(0,104);g.scale(1+push*.22,1+push*.22);g.translate(0,-104);
  const y=f===2?83:85;
  if(f===6)hearth(g,t,C);
  else{
   ward(g,0,y,25,C,t*1.64);
   haze(g,0,y,34,C.pale,.44);
   facet(g,0,y,12,23,C.shade);facet(g,0,y,10,20,C.sun);
   facet(g,0,y,7,16,C.light);facet(g,0,y,4,10,C.pale);
   for(let s of [-1,1]){
    box(g,s*16-5,y,10,1,C.pale);box(g,s*16,y-5,1,11,C.pale)
   }
  }
  g.restore();
  for(let i=0;i<100;i++){
   const x=(i*139)%584-292+Math.sin(t*6+i)*5;
   const y=((i*71+314-t*(30+i%13*5))%169+169)%169;
   const c=i%4?C.sun:C.pale;
   box(g,x,y,i%6?1:2,f===1||f===4?3:1,c);
   if(f===3&&!(i%9))ring(g,x,y,1+i%3,C.light,.7);
   if(!(i%7)){
    const r=1.6+Math.cos(t*9+i)*1.2;
    box(g,x-r,y,r*2,1,c);box(g,x,y-r,r>2?2:1,r*2,c)
   }
  }
  if(f===2)for(let j=0;j<3;j++){
   const x=210+j*62-390*t,y=60+j*20-x*.32;
   for(let k=0;k<26;k++)box(g,x+k,y-k*.32,1,1,k>15?C.rim:C.pale);
   facet(g,x,y,1.5,3,'#ffffff')
  }
  layer(front,.37);
  // Fade into the abyss before the edges of the moving plates enter view.
  const edge=g.createLinearGradient(-311,0,311,0);
  edge.addColorStop(0,C.night);edge.addColorStop(.13,C.night+'66');edge.addColorStop(.26,C.night+'00');
  edge.addColorStop(.74,C.night+'00');edge.addColorStop(.87,C.night+'66');edge.addColorStop(1,C.night);
  box(g,-W/2,-H,W,H*3,edge);
  if(hero!=null){
   // The selected traveller, still recognizable against the new skyline.
   const pic=Paint.person(hero);
   const z=(1+push*.37),base=104+55*z;
   haze(g,0,base-11,41,C.pale,.44);
   g.save();g.translate(0,base);g.scale(z,z);
   g.drawImage(pic,-14,-26);g.restore()
  }
 }
 function preview(canvas,f,biome,finish){
  f=destination(f,biome,finish);
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const s=Math.max(w/538,h/166);
  g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
  box(g,0,0,w,h,schemes[f].night);
  g.translate(w*.663,h*.5);g.scale(s,s);g.translate(0,-83);panorama(g,f,.5,null);
  g.restore();
  const veil=g.createLinearGradient(0,0,w,0);
  veil.addColorStop(0,'#03081af7');veil.addColorStop(.22,'#05091de5');veil.addColorStop(.58,'#06091f00');
  box(g,0,0,w,h,veil)
 }

 function heading(g,f,s,y,trip){
  const C=schemes[f],title=trip.label||(trip.finish?'余火营地':THEMES[trip.to]),ink='#080923';
  const caption=trip.finish?'冒险完成':trip.code?'第 '+trip.code+' 关':'第 '+(trip.to+1)+' 层';
  g.save();g.translate(0,Math.round(y));g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  const size=Math.max(24,Math.round(s*17)),l=Math.max(12,Math.round(s*6.6));
  g.font='900 '+l+'px "Microsoft YaHei", "PingFang SC", sans-serif';
  g.fillStyle=C.sun;g.shadowBlur=6;g.shadowColor=ink;
  g.fillText(caption,0,0);g.shadowBlur=0;
  for(let side of [-1,1]){
   const a=Math.ceil(g.measureText(caption).width*.5+l*.85);
   g.save();g.scale(side,1);
   box(g,a,0,l*2.8,1,C.sun+'9e');facet(g,a,0,l*.2,l*.24,C.sun);
   facet(g,a+l*3,0,l*.13,l*.15,C.sun);g.restore()
  }
  g.font='900 '+size+'px "Microsoft YaHei", "PingFang SC", sans-serif';
  const grad=g.createLinearGradient(0,size*.6,0,size*1.37);
  grad.addColorStop(0,'#fffef2');grad.addColorStop(.48,'#fffefc');
  grad.addColorStop(1,['#8cffe7','#ffbf5b','#dabaff','#8effef','#ffb665','#91eaff','#ffd675'][f]);
  for(let j=0;j<title.length;j++){
   const x=Math.round((j-(title.length-1)*.5)*size*1.25),y=Math.round(size*.99);
   g.lineWidth=Math.max(2,s*1.4);g.strokeStyle=ink;g.strokeText(title[j],x,y+2);
   g.fillStyle=grad;g.fillText(title[j],x,y)
  }
  g.restore()
 }
 // Short streaks only at the mouth of the gate. Preserve a quiet hold for
 // reading the destination, with no rapid contrast changes in the centre.
 function starTrail(g,x,y,s,t,C,arrival){
  const a=arrival?(t-.7)*4.4:t*2.85;
  g.save();g.translate(x,y);
  for(let i=0;i<64;i++){
   const phi=i*2.39996;
   const u=(((i*37)%61)/61+a+1)%1;
   const r=(17+u*u*263)*s,len=1+u*u*33*s;
   g.save();g.rotate(phi);
   box(g,r,0,len,1+i%2,i%3?C.light:C.pale);g.restore()
  }
  g.restore()
 }
 function threshold(g,point,r,s,C,t,k){
  if(k<=0)return;
  g.save();g.translate(point.x,point.y);g.globalAlpha=k;
  ward(g,0,0,r,C,t*2.45,143*s);
  ring(g,0,0,r,C.light,Math.max(1,s*3));ring(g,0,0,r*.99,C.pale,Math.max(1,s*1.2));
  for(let i=0;i<8;i++){
   g.rotate(TAU/8);
   const a=i*.43+t*5;
   facet(g,Math.cos(a)*r,Math.sin(a)*r,s*2,s*5,C.pale)
  }
  g.restore()
 }
 let still,heldTrip;
 function draw(canvas,run,trip,t,reduced){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(1.65,devicePixelRatio||1,2560/w);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  }
  const screen=canvas.getContext('2d');
  screen.setTransform(1,0,0,1,0,0);screen.clearRect(0,0,canvas.width,canvas.height);
  if(t<=0||t>=1)return;
  // With motion reduction, fade the composited diorama once rather than
  // making its normally hidden background plates visible through one another.
  const blend=reduced?ease(0,.28,t)*(1-ease(.72,1,t)):1;
  function showStill(){
   screen.save();screen.globalAlpha=blend;screen.drawImage(still,0,0);screen.restore()
  }
  if(reduced){
   still??=document.createElement('canvas');
   if(still.width!==canvas.width||still.height!==canvas.height){
    still.width=canvas.width;still.height=canvas.height
   }else if(heldTrip===trip)return showStill()
  }
  const g=reduced?still.getContext('2d'):screen;
  g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  g.imageSmoothingEnabled=false;
  const f=destination(trip.to,trip.biome,trip.finish),C=schemes[f],s=Math.min(h/H,w/242);
  const out=t>.64,p=(out?trip.exit:trip.origin)||{x:w/2,y:h/2};
  const max=Math.hypot(Math.max(p.x,w-p.x),Math.max(p.y,h-p.y))+8;
  const open=ease(.14,.353,t),end=ease(.735,.975,t);
  const aperture=out?max*end:mix(5*s,max,open);
  if(!reduced){
   const shade=out?1-ease(.8,.99,t):ease(0,.2,t);
   g.save();g.globalAlpha=shade*.6;box(g,0,0,w,h,'#080d28');g.restore();
   if(t<.2){
    // Gathering motes fall inwards and trace the first seal at the hero.
    const source=schemes[destination(trip.from,trip.fromBiome,false)]||C,z=ease(0,.12,t);
    threshold(g,p,mix(71,16,z)*s,s,source,t,z*(1-ease(.135,.2,t)));
    g.save();g.globalAlpha=z;g.translate(p.x,p.y);
    for(let i=0;i<27;i++){
     const a=i*1.98+z*.67,r=(1-ease(0,.185,t))*(45+i%8*9)*s;
     facet(g,r*Math.cos(a),r*Math.sin(a),s*1.1,s*(2+i%3),source.sun)
    }
    g.restore()
   }
   if(t<=.14)return
  }
  // Draw the diorama first, then punch a growing aperture at the arrival
  // point. The outgoing and incoming apertures never coexist.
  g.save();
  if(!reduced&&(open<1||end>0)){
   g.beginPath();
   if(out)g.rect(0,0,w,h);
   g.moveTo(p.x+aperture,p.y);g.arc(p.x,p.y,aperture,0,TAU);g.clip('evenodd')
  }
  box(g,0,0,w,h,C.night);
  g.save();g.translate(w*.5,h*.5);
  const zoom=reduced?1:1+.018*(ease(.19,.42,t)-1)+.055*ease(.72,.94,t);
  g.scale(s*zoom,s*zoom);g.translate(0,-H*.5);panorama(g,f,reduced?.5:t,trip.hero??run.hero);
  g.restore();
  if(!reduced){
   const k=out?ease(.72,.84,t):1-ease(.21,.39,t);
   if(k>0){
    g.save();g.globalAlpha=k*.56;box(g,0,0,w,h,C.night);g.globalAlpha=k*.74;
    starTrail(g,p.x,p.y,s,t,C,out);g.restore()
   }
  }
  const alpha=reduced?1:ease(.225,.33,t)*(1-ease(.73,.81,t));
  if(alpha>0){
   g.save();g.globalAlpha*=alpha;g.translate(w*.5,h*.5);
   heading(g,f,s,(65+(!reduced?(1-alpha)*6:0))*s,trip);g.restore()
  }
  g.restore();
  if(reduced){
   heldTrip=trip;showStill()
  }else{
   const k=out?ease(.735,.78,t)*(1-ease(.9,.98,t)):ease(.14,.19,t)*(1-ease(.31,.36,t));
   threshold(g,p,aperture,s,C,t,k)
  }
 }
 return {draw,prepare,preview}
})();
