'use strict';

// Small square cels shared by the field guide and arena. Only integer pixels
// are drawn. Paint caches the three poses and their attack variants.
function bestiarySprite(id,step,wind,edge){
 const c=Art.canvas(44),g=c.getContext('2d');
 const ink='#0b1029',paper='#fffde5',gold='#ffc35b',shine='#fff49c',fire='#ff6435',ice='#8cffff';
 const hot=wind?paper:'#ffcf55',red=wind?'#ffff9e':'#ff5161',up=wind?2:0;
 const p=(color,...pts)=>Art.pts(g,color,...pts);
 function round(col,x,y,w,h=w){
  g.fillStyle=col;
  for(let j=-h;j<h;j++){
   const n=Math.round(w*Math.sqrt(1-((j+.5)/h)**2));
   g.fillRect(x-n,y+j,n*2,1)
  }
 }
 function path(col,size,x,y,...points){
  g.fillStyle=col;
  for(let k=0;k<points.length;k+=2){
   const dx=points[k]-x,dy=points[k+1]-y,n=Math.max(Math.abs(dx),Math.abs(dy),1);
   for(let i=0;i<=n;i++)g.fillRect(x+Math.round(dx*i/n)-(size>>1),y+Math.round(dy*i/n)-(size>>1),size,size);
   x+=dx;y+=dy
  }
 }
 function twin(fn){
  for(const s of [1,-1]){
   g.save();if(s===-1){g.translate(44,0);g.scale(-1,1)}
   fn(s);g.restore()
  }
 }
 function diamond(col,x,y,w,h=w){
  g.fillStyle=col;
  for(let i=-h;i<=h;i++){
   const d=Math.round(w*(h-Math.abs(i))/h);
   g.fillRect(x-d,y+i,d*2+1,1)
  }
 }
 function gem(x,y,w,col,light){
  diamond(ink,x,y,w+1,w+2);diamond(col,x,y,w,w+1);
  diamond(light,x,y-1,w-1,w);p(paper,x-1,y-2,2,2)
 }
 function wheel(x,y,r){
  round(ink,x,y,r);round('#acb3c4',x,y,r-1);round('#384964',x,y,r-2);
  path('#768bad',2,x-step*(r-2),y-r+2,x+step*(r-2),y+r-2);
  round(ink,x,y,3);round(gold,x,y,2);p(shine,x-1,y-2,2,1)
 }
 if(id===26){
  // A badger runs low to the ground. Wind-up straightens its striped tail.
  const y=wind?3:0;
  for(const [x,d] of [[11,step],[19,-step],[26,step],[32,-step]]){
   p(ink,x-2+d,30,5,10-d,x+d,37-d,5,3);
   p('#8a5649',x-1+d,34,3,4-d);p('#e6ab79',x+1+d,37-d,3,2)
  }
  g.save();g.translate(0,y);
  const ty=wind?22:15+step*2;
  path('#442838',7,13,27,6,ty+4,3,ty);
  path('#f1dab1',5,4,ty+1,5,ty+4);path('#34283b',4,6,ty+5,7,ty+7);
  round('#432939',19,25,15,10);round('#8e5142',18,24,13,8);
  p('#bc7651',7,24,11,4,9,27,4,4,13,21,6,3);p('#613546',9,23,2,4,12,22,2,4,15,23,2,3);
  for(const [x,v] of [[10,17],[16,14],[22,15],[26,17]]){
   round('#18423c',x,v+2,6,5);round('#4fae53',x,v,5,4);
   p('#b4ec56',x-3,v-3,5,2,x-4,v-1,2,2)
  }
  p('#debc77',15,8,3,5);round('#dc4142',16,7,6,3);p('#ff7660',13,5,6,2);p(paper,13,5,2,2,18,7,2,2);
  round(ink,29,24,10,9);round('#f9d598',29,23,9,8);
  p('#422439',22,14,6,7,24,16,6,6,34,14,4,8,32,17,4,5);
  p('#e38961',23,15,3,3,35,15,2,3);
  p('#5f3b38',20,24,8,6,26,28,12,5);p('#fff7d6',28,26,12,5,31,25,6,7);
  p(ink,22,20,6,8,26,22,8,5,35,21,3,4,37,25,5,4);
  p(red,27,23,5,3,36,22,2,2);p(paper,30,23,2,2);p('#838aad',38,25,3,1);
  path('#e6a45e',4,32,31,37,30,40,24);path(paper,2,33,30,38,28,40,22);
  path('#e9ad62',4,31,17,35,14,39,8-up);path(shine,2,30,16,35,13,39,8-up);
  g.restore()
 }else if(id===27){
  const y=step-up;
  twin(s=>{
   path('#19514d',5,19,30,10,35,5,35+s*step);
   path('#71cc42',3,17,29,8,34,3,33+s*step);
   path('#174440',4,19,35,13,36,10,40-s*step);
   path('#5aaf48',2,19,35,13,35,9,39-s*step);
   const cy=20+s*step-up*2;
   path('#19514d',4,18,33,7,29,5,cy);
   round('#296c42',6,cy+2,5,7);round('#7ec442',6,cy+2,4,5);
   round('#c5782c',6,cy-1,4,5);round(hot,6,cy-2,3,4);p(paper,4,cy-5,2,3)
  });
  round('#194735',22,32,8,8);round('#438c47',22,33,7,6);
  p('#96e140',20,32,5,7,17,32,2,4);
  g.save();g.translate(0,y);
  for(const [x,v] of [[13,14],[17,10],[26,10],[31,13],[30,22],[14,23]]){
   round('#8d2445',x,v,6,7);round('#e6443b',x,v-1,5,6);
   p('#ff9952',x-3,v-5,5,2,x-4,v-3,2,2)
  }
  round('#681a3a',22,18,11,12);round('#f26a39',22,17,10,11);
  p('#ffca45',17,10,9,3,15,13,3,3,27,11,3,3,22,7,2,3);
  p(ink,17,14,5,4,25,14,5,4);p(hot,19,15,3,2,26,15,3,2);
  round(ink,24,23,9,5+up);round('#9c2850',24,25+up,5,2);
  p(paper,18,19-up,3,4,26,19-up,3,4,21,25+up,3,2,28,24+up,2,3);
  round('#f39128',24,22,2+up);round(hot,24,21,1+up);
  g.restore()
 }else if(id===28){
  const moss='#216559',leaf='#6ece54',bone='#ecdba0';
  twin(s=>{
   let y=step*s-up;
   for(const [x,z] of [[11,37+y],[7,32-y],[15,40-y]]){
    path('#482941',5,20,25,x+4,z-2,x,z-1,x-2,z);
    path('#9e6347',3,19,25,x+4,z-3,x,z-2,x-3,z);
    p('#ffb973',x,z-3,3,1)
   }
   path(moss,5,20,27,11,29,6,27);path(leaf,2,16,28,10,28,3,25);
   p('#15645d',6,11,1,12,9,12,1,7);diamond(ice,6,22,1,2);
   for(const [col,n] of [['#713539',4],[gold,2]]){
    path(col,n,18,17,13,11,5,9,3,5);
    path(col,n,10,10,9,4,11,2);
    path(col,n,16,13,17,8,16,5)
   }
   p(shine,2,3,2,4,10,1,2,3,15,4,2,3);
   path(moss,4,15,21,8,17,5,14);path(leaf,2,14,20,7,16,4,13);
   diamond(leaf,12,12,3,2);diamond('#bafa77',11,11,2,1)
  });
  round('#43283a',22,30,10,8);round('#926044',22,30,8,7);
  p('#63363e',15,28,2,6,18,32,2,4,25,26,2,9,28,28,2,5);
  gem(22,34,3,'#11927f',wind?paper:'#66fcaf');
  g.save();g.translate(0,-up);
  round('#3f273a',22,21,11,10);round(bone,22,20,10,8);
  p(bone,16,17,12,9,18,24,8,7);p(paper,15,16,14,4,19,17,6,9,21,25,3,5);
  twin(()=>{
   p('#815444',13,19,5,5,15,21,5,4);p(ink,13,18,3,4,14,19,5,5,17,21,3,3);
   p(wind?gold:ice,15,20,3,3);p(paper,16,20,2,1);p(ink,20,27,1,3)
  });
  gem(22,15,3,'#087773',wind?shine:'#5bffce');
  g.restore()
 }else if(id===29){
  for(const x of [12,29])wheel(x,34,7);
  p(ink,6,26,32,8,4,19,33,9);p('#3c526a',8,24,27,8,5,17,32,7);
  const y=step;
  for(const [x,z] of [[11,14],[18,10],[24,15],[30,12]]){
   diamond('#843633',x,z+y,6,7);diamond('#f56832',x,z+y,5,6);
   diamond(gold,x-1,z+y-2,3,4);p(hot,x-2,z+y-4,2,3)
  }
  p(ink,3,17,33,4,9,23,23,6);p('#b96036',4,18,31,2,8,21,25,3,9,28,23,3);
  p('#ffd66f',4,17,31,1,8,21,24,1,9,28,23,1);
  for(const x of [10,14,18])p('#7789a7',x,24,2,4);
  p(red,22,24,4,3,28,24,3,3);p(paper,23,24,2,1,29,24,1,1);
  p(ink,2,21,7,12);p('#e15c38',3,22,5,9);p(hot,3,23,3,6);p(paper,3,24,2,3);
  const dx=wind?2:0;
  g.save();g.translate(dx,0);
  path(ink,7,33,16-up,34,29,38,34);
  path('#829fb6',5,33,16-up,34,29,38,34);
  path('#f6fbff',2,35,15-up,36,28,40,34);
  p('#d48a36',31,17,4,11);p(gold,31,17,4,3,31,24,4,3);
  g.restore()
 }else if(id===30){
  p(ink,13,30,7,11,24,29,7,12);p('#758aa0',14,34,5,5-step,25,34,5,5+step);
  twin(s=>{
   const x=5-up;
   p(ink,x,19,9+up,14);p('#b1492b',x+1,20,8+up,12);
   for(let i=0;i<3+up;i++)p('#e89141',x+1+i*2,21,1,10);
   p('#a1afbe',x-1,19,3,14);p(paper,x-1,20,1,11);
   if(s===1){
    wheel(7,25,7);p('#1ea6bc',4,22,6,6);p(ice,5,23,4,4);p(paper,5,23,3,2)
   }
  });
  const x=18+step;
  round('#486282',x,7,5,3);round('#73829a',x-3,4,4,2);
  p('#9ca8b7',x-5,2,3,1);p(ink,13,7,11,10,11,6,15,4);
  p('#677591',15,9,7,7);p('#ab623b',12,6,13,3);p(gold,12,6,13,1);
  round(ink,23,24,14,14);round('#77312f',23,24,12,13);round('#b75034',23,22,12,11);
  p('#d9793e',14,15,16,3,12,17,6,6);p(gold,15,14,14,2,13,16,3,2);
  p(ink,16,17,16,6,14,22,19,9,17,28,13,6);
  p(hot,18,18,5,3,26,18,5,3);p(paper,20,18,3,2,27,18,2,2);
  round('#ed412b',24,27,8,5+up);round('#ff982a',24,27,6,4+up);
  p(hot,19,26-up,10,4+up,22,23-up,3,7+up);
  for(let i=0;i<4;i++)p('#493035',17+i*4,22-up,2,10+up);
  p('#ac6036',15,30,17,3);p(gold,17,31,13,1)
 }else if(id===31){
  for(const [x,y] of [[8,step],[23,-step]]){
   p(ink,x+1,26,10,12+y,x-1,35+y,14,6);
   p('#77869e',x+3,28,6,7+y,x,35+y,12,4);
   p('#c7762f',x-1,37+y,14,3);p(gold,x-1,37+y,14,1);
   p('#35263a',x+2,38+y,2,3,x+8,38+y,2,3)
  }
  p(ink,7,5,8,20,13,8,18,22,10,14,24,9);
  p('#1380a5',8,6,5,13);p(ice,8,7,3,10);p(paper,8,8,2,5);
  p('#4c5775',13,13,17,16);p('#7e96ad',15,16,12,10);
  for(let j=0;j<3;j++)p(ink,16,22+j*2,10,1);
  round(ink,22,11-up,10,8);round('#b55828',22,11-up,9,7);
  p(gold,16,5-up,12,3,14,8-up,16,2);
  p('#fff8a6',17,5-up,7,1);p(ink,16,11-up,15,5);
  p(red,18,12-up,11,3);p(paper,22,12-up,5,2);
  round('#4a2a39',10,17-up,7);round('#d06120',9,16-up,6);
  p('#ffd660',4,14-up,10,3);p('#e2eef0',6,18-up,6,6);
  p(ink,1,21-up,13,10,3,30-up,9,5);p('#445371',2,22-up,11,8);
  p('#b9d0df',4,30-up,7,4);p('#ec932c',2,22-up,11,3,2,27-up,11,2);
  round(ink,30,20,8);round('#526581',30,20,6);wheel(30,20,5);
  for(let j=0;j<14;j++){
   const n=Math.max(0,7-(j>>1)),z=(j+step+4)%4;
   p(z<2?'#803423':'#f38718',29+j,23-n,1,2*n+1);
   p(z<2?'#d77023':hot,29+j,23-n,1,Math.max(1,n))
  }
  p(shine,41,22,2,2);p('#a8c0d6',27,15,2,17);p(paper,27,15,2,4)
 }else if(id===32){
  for(const [i,x,y] of [[0,7,5+step],[1,2,14-step],[2,2,32+step]]){
   const mid=14+i*6-up;
   path('#502668',7,20,26,10,mid,x+3,y+5);
   path('#a665fb',5,20,25,10,mid,x+3,y+4);
   path('#5cb1f6',4,11,mid,x+3,y+4,x,y);
   path(ice,2,10,mid-1,x+2,y+3,x,y)
  }
  path('#512857',4,18,29,13,35+step,10,35+step);
  path('#542867',4,26,30,28,35-step,33,36-step);
  p(ice,9,34+step,4,2,31,35-step,4,2);
  round('#4b246a',22,26,12,7);round('#9670f7',22,25,11,5);
  p('#d6baff',19,28,13,3);
  path('#ab77ff',4,18,28,20,37-step,24,37-step);path('#cf95ff',4,30,28,35,32+step,39,31+step);
  p(paper,23,36-step,3,3,37,30+step,4,2);
  g.save();g.translate(0,-up);
  for(const [x,v] of [[24,-1],[35,1]]){
   for(let i=0;i<12;i++){
    const w=i/3|0,k=x+v*(3-(i/3|0));
    p('#502479',k-w,4+i,w*2+1,1);
    if(w)p('#dc8cfd',k-w+1,4+i,w*2-1,1)
   }
   p(ice,x+v*3-1,4,3,4)
  }
  round('#602f9e',30,19,10,8);round('#b390ff',30,17,9,6);
  path(paper,4,23,20,31,25,39,21,41,20);
  p('#3e1b66',23,16,5,5,26,18,4,4,35,16,4,5,34,18,3,4,36,22,4,2);
  p(wind?shine:ice,25,18,4,2,35,18,3,2);
  diamond('#6e2dbb',32,16,2,4);diamond(paper,32,15,1,2);
  p('#ff619b',25,26,10,2);p(gold,29,27,3,3);
  g.restore()
 }else if(id===33){
  const y=step-up;
  path('#412360',6,15,19,10,29,5,36+y);path('#784eb1',4,15,19,10,29,5,35+y);
  twin(s=>{
   for(let j=0;j<14;j++){
    const w=4+(j*3>>2);
    p('#371e68',22-w,22+j,w,1);p('#603aa5',22-w,22+j,4,1)
   }
   p('#211b4b',13,32,9,7);p('#8351c0',13,35,3,5-s*step);
   p(gold,15,37,7,2);p(ice,12,39-s*step,4,2);
   diamond('#5e7eff',5,17+s*y,2,5);diamond(ice,5,17+s*y,1,3);
   if(wind)path(ice,2,2,20+s*step,1,12,7,6)
  });
  round('#371d68',22,17,12,11);round('#7142b5',22,15,11,10);
  path('#ac82ef',5,15,10,21,7,27,6,31,9);p('#dfafff',18,6,10,2);
  round('#1c183b',23,18,9,7);round(ink,23,18,7,6);
  p('#237dac',17,16,4,6,25,16,4,6);p(wind?paper:ice,18,16,3,5,26,16,3,5);
  gem(23,10,2,'#53bbdd',wind?shine:ice);
  g.save();g.translate(0,y);
  for(const [x,d] of [[14,1],[25,-1]]){
   for(let i=0;i<11;i++){
    const z=26+(d>0?i>>2:(10-i)>>2);
    p('#9b4b4d',x+i,z,1,8);p('#f3bb63',x+i,z,1,2);p(paper,x+i,z,1,1)
   }
   p('#652858',x+2,29,7,4);p(gold,x+3,30,5,1)
  }
  p(gold,24,28,2,8);gem(25,31,2,'#1b70bf',ice);
  g.restore()
 }else if(id===34){
  const plum='#3c1d6f',violet='#8851ec';
  round('#a25f49',22,16,15);round(gold,22,15,15);round(shine,22,15,14);
  g.globalCompositeOperation='destination-out';round(ink,22,15,13);g.globalCompositeOperation='source-over';
  twin(s=>{
   for(const [i,x,y] of [[0,2,8],[1,1,17],[2,5,26]]){
    const z=y+step*s+2-up;
    path(plum,5,18,22+2*i,10,20+3*i,x+2,z+3);
    path(violet,3,17,21+2*i,10,19+3*i,x+2,z+2);
    path(i===1?ice:gold,2,14,20+3*i,9,18+3*i,x,z);
    p(paper,x,z,2,3)
   }
   path('#653590',4,20,26,16,34,11,38+s*step);
   path(gold,2,20,25,16,33,11,37+s*step);p(shine,10,37+s*step,2,2);
   const pos=31+s*step-up;gem(4,pos,2,'#6556bc',ice);
   p(shine,4,pos-6,1,2,4,pos+5,1,2)
  });
  diamond(plum,22,27,9,15);diamond(violet,22,26,7,12);
  diamond('#3a1569',22,27,5,11);diamond(gold,22,34,2,8);diamond(paper,22,32,1,5);
  round('#281846',22,17,10,9);round('#6636b5',22,16,9,8);
  twin(()=>{
   path(gold,3,22,22,16,18,12,9);path(shine,2,21,21,16,17,12,8);
   p(ink,15,14,6,5);p(wind?paper:ice,16,15,5,2,18,17,3,1);
   path(gold,2,22,13,17,9,17,6)
  });
  gem(22,10,3,'#7934d9',wind?shine:'#e796ff');
  gem(22,26,4,'#9339d0',wind?paper:'#f08dff');
  p(shine,21,1,3,4,19,2,7,2)
 }
 return edge(c)
}
