'use strict';
// The warning draws the exact tiles used by Terrain.inside. Sprite details
// stay within the footprint, including the raised press and descending ice.
function terrainArt({rect,ink,milk,calm}){
 const gold='#ffd26d',hot='#ff5350',edge='#50152c';
 function paint(g,h,t){
  if(!h.phase&&h.kind>=4)return;
  const live=h.phase===2,warn=h.phase===1;
  const progress=h.phase?clamp(1-h.time/h.duration,0,1):0;
  const color=Terrain.color[h.kind],lit=live?milk:warn?gold:color;
  const u=calm?0:t,beat=Math.floor(u*8)%2;
  const box=(x,y,w,v,c)=>rect(g,x,y,w,v,c);
  function frame(r,w,c){
   box(-r,-r,2*r,w,c);box(-r,r-w,2*r,w,c);
   box(-r,w-r,w,2*(r-w),c);box(r-w,w-r,w,2*(r-w),c)
  }
  function plate(c,face){
   box(-16,-16,32,32,ink);box(-14,-14,28,28,c);
   box(-12,-12,24,24,face);box(-12,10,24,2,'#060d2066');
   for(const x of [-13,10])for(const y of [-13,10])box(x,y,3,3,lit)
  }
  function arrow(x,c){
   for(let i=0;i<4;i++)for(const s of [-1,1])box(x-i*2,s*i*2-2,4,4,c)
  }
  function dart(i){
   g.rotate(h.dir*Math.PI/2);
   if(!i){
    plate('#94633f','#2a283b');
    for(const y of [-10,6]){
     box(-10,y,19,4,'#66707c');box(-10,y,12,2,'#c8d9d5')
    }
    box(-10,-3,14,6,warn?'#ff573a':'#bd672a');box(-9,-1,13,2,lit);
    arrow(7,live?milk:warn?gold:'#ffb649')
   }else{
    // A dotted path foretells a moving dart. Solid rails are reserved
    // for the uncuttable mirror beam.
    if(live&&(!h.shot||h.shot.friend||h.shot.life<=0||
     (h.shot.x-h.x)*h.dx+(h.shot.y-h.y)*h.dy>i*32+16))return;
    box(-16,-9,32,18,warn?'#76183771':'#52172d4c');
    for(const y of [-11,8])box(-9,y,18,3,warn?hot:'#f2794391');
    const x=warn?Math.floor((u*15)%8):2;
    arrow(x+1,ink);arrow(x-1,warn?gold:'#f8a053ae')
   }
  }
  function spikes(){
   plate('#99745b','#343040');
   for(const y of [-4,7])for(const x of [-8,0,8]){
    box(x-4,y-1,8,4,ink);box(x-2,y,4,2,lit);
    const n=live?4:warn?2:1;
    for(let i=0;i<n;i++){
     const w=Math.min(3,n-i);
     box(x-w,y-i*2-2,2*w,2,live?'#90b2d3':warn?'#ff7852':'#ac7950');
     box(x-w,y-i*2-2,w,2,lit)
    }
   }
  }
  function vent(){
   plate('#437c61','#112f35');
   for(const x of [-8,-2,4]){
    box(x,-8,4,18,ink);box(x,-6,4,14,live?'#62e657':'#2b6650');
    box(x,0,4,5,lit)
   }
   if(warn||live){
    const c=live?'#81f356':'#a3bf45';
    box(-10,-6,20,11,c);box(-7,-9,14,15,c);box(-6,4,12,5,c);
    for(const x of [-7,3])box(x,-3,5,5,'#142839');
    box(-2,5,4,4,'#142839');box(-6,-8,9,2,lit);
    if(live)for(let j=0;j<4;j++){
     const y=8-Math.floor((u*22+j*5)%20);
     box(-12+j*7,y,4,4,'#ceff9e')
    }
   }
  }
  function lava(i){
   plate('#713648','#401d31');
   for(let j=0;j<6;j++){
    const x=((j*7+i*9)%9)-4;
    box(x-6,-12+j*4,12,4,live?'#ff6424':'#c34225');
    box(x-3,-12+j*4,6,4,lit)
   }
   if(live){
    box(-12,-12,24,24,'#f85c20bb');
    for(let j=0;j<3;j++){
     const x=j*8-11,y=-6+Math.round(Math.sin(u*15+j*2+i)*4);
     box(x,y,6,11-y,'#ffb22e');box(x+2,y-2,3,8-y,milk)
    }
   }
  }
  function press(){
   plate('#92573b','#38283a');
   for(const x of [-11,8])for(let y=-9;y<10;y+=7)box(x,y,3,5,lit);
   const y=live?2:warn?Math.round(-5+7*progress**4):-2;
   box(-4,-12,8,10,ink);box(-2,-12,4,10,'#a1baca');
   box(-8,y-6,16,14,ink);box(-7,y-5,14,8,live?'#ff9938':'#bd5831');
   box(-7,y-5,14,2,lit);box(-6,y+3,12,3,'#b7ccd4');
   for(const x of [-5,-1,3])box(x,y+5,2,3,ink);
   if(!live)for(let j=0;j<3;j++)box(j*2-6,6+j*2,12-j*4,2,lit)
  }
  function ice(){
   box(-16,-16,32,32,live?'#4cdcebaf':'#0e336ec9');
   if(warn){
    for(let n=0;n<4;n++){
     box(-2,-12,4,13,color);
     for(const x of [-6,2])box(x,-8,4,4,color);
     g.rotate(Math.PI/2)
    }
    box(-3,-3,6,6,milk)
   }else{
    for(let i=0;i<6;i++){
     const x=2+i*2;
     box(-x,8-4*i,2*x,4,'#328fe4');box(-x,8-4*i,x+2,4,color);box(-x,8-4*i,3,4,milk)
    }
    box(-11,-12,22,3,milk)
   }
  }
  function mirror(i){
   g.rotate(h.dir*Math.PI/2);
   box(-16,-16,32,32,live?'#d537c9b5':'#79236879');
   for(const y of [-14,11])box(-16,y,32,3,live?color:hot);
   box(-16,-8,32,16,live?'#fa65eb':'#3d144b8a');
   if(live)box(-16,-4,32,8,milk);
   else for(const x of [-15,1])box(x,-2,11,4,color);
   if(!i||i===h.cells.length-1){
    box(-7,-10,14,20,ink);box(-5,-8,10,16,color);
    box(-3,-6,6,12,'#8232cd');box(-2,-5,4,10,milk)
   }
  }
  for(let i=0;i<h.cells.length;i++){
   if(h.dart&&!h.phase&&i)break;
   const q=h.cells[i];
   g.save();g.translate(q.x,q.y);
   if(h.dart)dart(i);
   else if(h.kind===0)spikes();
   else if(h.kind===1)vent();
   else if(h.kind===2)lava(i);
   else if(h.kind===3)press();
   else if(h.kind===4)ice();
   else mirror(i);
   if(h.phase&&!(h.dart&&i)){
    if(warn){
     frame(16,5,edge);frame(16,3,beat?'#ff8257':hot);
     box(-14,-15,Math.round(28*progress),3,milk)
    }else{
     frame(16,4,color);frame(16,2,milk)
    }
   }
   g.restore()
  }
 }
 function alert(g,run,cam){
  if(!run.traps?.length)return;
  const p=run.p,h=run.traps.find(o=>o.phase&&Terrain.inside(o,p));
  if(!h)return;
  // A single tile can disappear under the hero. Keep the marker at a
  // constant screen size, underneath the final hostile-projectile pass.
  g.save();g.translate(p.x,p.y);if(cam.turn)g.rotate(Math.PI*.5);
  g.scale(1/cam.s,1/cam.s);g.translate(0,p.y<T+105?Math.max(22,cam.s*34):-Math.max(25,cam.s*56));
  const box=(x,y,w,v,c)=>rect(g,x,y,w,v,c);
  box(-10,-10,20,20,ink);box(-8,-8,16,16,gold);
  if(h.phase===1){
   box(-7,-7,14,14,'#c6293e');box(-2,-5,4,7,milk);box(-2,3,4,2,milk);
   box(-7,7,Math.round(14*clamp(1-h.time/h.duration,0,1)),2,milk)
  }else{
   box(-8,-8,16,16,'#f85530');
   for(let j=-2;j<=2;j++)for(const s of [-1,1])box(j*2-1,s*j*2-1,3,3,milk)
  }
  g.restore()
 }
 return {alert,draw(g,run,t){for(const h of run.traps||[])paint(g,h,t)}}
}
