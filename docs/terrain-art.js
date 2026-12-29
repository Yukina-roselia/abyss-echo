'use strict';
function terrainArt({rect,circle,glow,line,ink,milk,calm}){
 const dark='#091224',gold='#ffcd6f',hot='#ff6852';
 function device(g,h,t){
  const {kind:k,phase,r}=h,lit=phase===1,live=phase===2,color=Terrain.color[k],bright=live?milk:lit?hot:color;
  const progress=phase?1-clamp(h.time/h.duration,0,1):0,u=calm?0:t;
  const box=(x,y,w,v,c)=>rect(g,x,y,w,v,c),dot=(x,y,r,c)=>circle(g,x,y,r,c,true);
  const seg=(x,y,a,b,c,w)=>line(g,x,y,a,b,c,w),ring=(x,y,d,c,w=2)=>circle(g,x,y,d,c,false,w);
  if(!phase&&k>=4)return;
  g.save();g.translate(h.x,h.y);
  if(k===5){
   g.transform(1,0,h.slant*.39,1,0,0);
   box(-r,-320,2*r,640,live?'#fa47d7a0':'#f3468d27');
   for(let i of [-1,1]){
    seg(i*r,-319,i*r,319,'#711851',6);
    if(lit)g.setLineDash([15,8]);
    seg(i*r,-319,i*r,319,bright,3);g.setLineDash([]);
    for(let j=0;j<7;j++){
     const y=-284+j*95+(calm?0:(t*70)%45);
     seg(i*r,y,0,y+13,color,3)
    }
   }
   if(live){box(-10,-320,20,640,'#ff77f4');box(-4,-320,8,640,milk)}
   else box(-2,-320,4,640,'#ff9ab8');
   for(let i of [-1,1]){
    const y=i*(ROOM_H*.5-26);
    glow(g,0,y,51,'#ec59ea',.8);dot(0,y,18,dark);ring(0,y,14,color,4);
    box(-4,y-10,8,14,milk);box(-4,y+6,8,5,milk)
   }
   g.restore();return
  }
  if(!phase)g.globalAlpha*=.74;
  if(k===0){
   box(-31,-24,62,51,dark);box(-28,-21,56,43,'#6a6555');box(-25,-18,50,36,'#323243');
   for(let i of [-1,0,1])for(let j of [-1,0,1]){
    let x=i*16,y=j*13+2;box(x-6,y-2,12,6,ink);box(x-4,y-1,8,2,lit?hot:gold);
    if(live)for(let m=0;m<5;m++){
     const d=6-m;box(x-d,y-m*6-4,2*d,6,'#77778c');box(x-d,y-m*6-4,d+1,6,milk)
    }
   }
  }else if(k===1){
   dot(0,1,32,'#08202e');ring(0,1,28,'#365149',4);
   for(let j=0;j<7;j++){
    const x=Math.round(22*Math.cos(j*TAU/7)),y=Math.round(18*Math.sin(j*TAU/7));
    box(x-3,y-4,6,10,'#84a9a1');box(x-7,y-9,14,7,'#307864');box(x-4,y-12,8,6,bright)
   }
   dot(0,-4,10,'#245742');dot(0,-7,6,color);
   if(live)for(let j=0;j<13;j++){
    const a=j*2.41,d=18+j*2.9,x=d*Math.cos(a),y=d*Math.sin(a)-32*progress;
    dot(x,y,14,'#60ff9044');ring(x,y,5+j%7,'#82f563',2);box(x-2,y-6,4,4,milk)
   }
  }else if(k===2){
   for(let j=0;j<9;j++){
    const y=(j-4)*8,a=9+((j*5)%9)+Math.round(9*Math.sin(Math.PI*j/8)),x=Math.round(8*Math.sin(j*1.73));
    box(x-a-7,y-6,2*a+13,13,'#2a1822');box(x-a,y-4,2*a,9,'#ce4427');box(x-6,y-4,12,8,lit||live?'#ffe355':color)
   }
   if(live){
    dot(0,0,r-2,'#f2552199');glow(g,0,-15,87,color,.66);
    for(let j=-3;j<=3;j++){
     const n=18+Math.round((1-Math.abs(j)*.26)*53*(calm?.8:.72+.28*Math.sin(t*21+j)));
     box(j*12-6,-n+11,12,n,'#ff5127');box(j*12-3,-n+21,7,n*.67,'#ffce51');box(j*12,-n,5,8,milk)
    }
   }
  }else if(k===3){
   box(-52,-44,104,89,dark);box(-48,-40,96,80,'#373147');box(-34,-34,68,68,'#514455');
   for(let i of [-1,1]){
    box(41*i-4,-39,8,78,'#130f22');
    for(let j=-30;j<=34;j+=15)box(41*i-4,j,8,8,lit&&j<progress*81-42?hot:gold);
    seg(-25,-21*i,25,21*i,'#8e7672',6)
   }
   if(lit||live){
    const y=live?0:calm?-38:Math.round(-124+progress**4*108);
    g.save();g.translate(0,y);g.globalAlpha*=live?1:.72;
    box(-15,-68,30,40,dark);box(-9,-68,18,40,'#afb5c2');box(-39,-37,78,57,dark);
    box(-34,-32,68,30,'#ac5136');box(-31,-29,62,4,'#ffba5f');box(-34,-1,68,13,'#8793a2');
    for(let j=-28;j<32;j+=14)seg(j,-2,j-9,13,dark,6);
    box(-13,-19,26,11,hot);g.restore()
   }
  }else if(k===4){
   for(let i=0;i<6;i++){
    g.rotate(Math.PI/3);seg(0,0,0,33,color,4);seg(-9,13,0,23,color,3);seg(9,13,0,23,color,3)
   }
   const y=live?5:calm?-58:-Math.round(58+86*(1-progress));
   if(live)glow(g,0,-12,85,color,.7);
   for(let j of live?[-1,1,0]:[0]){
    const x=j*23,m=j?5:8;
    for(let i=0;i<m;i++){
     box(x-i*2-2,y-i*9-8,i*4+4,9,'#358bd6');box(x-i*2-2,y-i*9-8,i*2+4,9,color);
     box(x-i*2-2,y-i*9-8,3,9,milk)
    }
    box(x-10,y-m*9-6,20,6,milk)
   }
  }
  if(phase){
   if(k===3){
    g.strokeStyle=live?milk:hot;g.lineWidth=4;g.strokeRect(-r,-r*.84,2*r,r*1.68)
   }else{
    if(lit)dot(0,0,r,'#ff354334');
    ring(0,0,r,'#2a1632',7);ring(0,0,r,live?color:hot,4);
    if(lit)ring(0,0,r*(1-progress),'#ffe292',3)
   }
   if(lit){
    const y=-r-2;dot(0,y,13,dark);dot(0,y,10,'#d03e39');
    box(-2,y-7,4,8,milk);box(-2,y+3,4,4,milk)
   }
  }
  g.restore()
 }
 function alert(g,run,cam){
  if(!run.traps?.length||cam.s>.66)return;
  const p=run.p;
  const h=run.traps.find(o=>o.phase&&Terrain.inside(o,p));
  if(!h)return;
  g.save();g.translate(p.x,p.y);if(cam.turn)g.rotate(Math.PI*.5);
  g.scale(1/cam.s,1/cam.s);g.translate(0,p.y<T+105?22:-Math.max(25,cam.s*63));
  const live=h.phase===2;
  if(live){
   for(let j=0;j<8;j++){g.rotate(Math.PI*.25);rect(g,-2,-12,4,8,ink);rect(g,-1,-11,2,6,'#ffe678')}
   circle(g,0,0,7,ink,true);circle(g,0,0,5,'#ff684a',true);rect(g,-2,-2,4,4,milk)
  }else{
   circle(g,0,0,10,ink,true);circle(g,0,0,8,'#e33145',true);
   circle(g,0,0,8,'#ffd695',false,1.5);rect(g,-1.5,-5,3,6,milk);rect(g,-1.5,3,3,2,milk)
  }
  g.restore()
 }
 return {alert,draw(g,run,t){for(const h of run.traps||[])device(g,h,t)}}
}
