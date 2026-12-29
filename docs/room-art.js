'use strict';
// Keep only the floor outline and a list of tile coordinates per room.
// A shared 256 × 208 pixel atlas per biome supplies all the masonry.
const RoomArt=(()=>{
 const geometry=new WeakMap(),sheets=[];
 const hues=[
  ['#071322','#142437','#22394c','#355064','#578096','#226457','#65bd70','#aee487'],
  ['#0b1026','#17233e','#243451','#304c66','#48738a','#217583','#48cbc9','#a9ffe5'],
  ['#210f21','#351727','#492539','#77404a','#a86553','#a23e29','#ff7d30','#ffe294'],
  ['#170e21','#26192b','#422c39','#5f4352','#946563','#965336','#d58a49','#ffda86'],
  ['#0b102c','#192446','#283461','#405187','#6287aa','#447cb6','#83dcff','#dcffff'],
  ['#100a29','#201442','#342358','#543980','#83549d','#7237ac','#c587ff','#ffdeff']
 ];
 const east=1,south=2,west=4,north=8;
 function sides(i,j,test){
  return (test(i+1,j)?east:0)|(test(i,j+1)?south:0)|(test(i-1,j)?west:0)|(test(i,j-1)?north:0)
 }
 function build(shape){
  const path=new Path2D(),walls=[],solids=[],open=shape.open;
  // Contiguous spans in one path avoid a translucent seam between tiles.
  for(let j=-9;j<=9;j++)for(let i=-18;i<=18;){
   if(!open(i,j)){i++;continue}
   const start=i++;
   while(i<=18&&open(i,j))i++;
   path.rect(CX+start*32-16,CY+j*32-16,(i-start)*32,32)
  }
  for(let j=-10;j<=10;j++)for(let i=-19;i<=19;i++){
   if(open(i,j))continue;
   const mask=sides(i,j,open);
   if(!mask&&!open(i-1,j-1)&&!open(i-1,j+1)&&!open(i+1,j-1)&&!open(i+1,j+1))continue;
   // Do not reveal a secret door or draw an opening at a chapter portal.
   const door=Math.abs(j)<=1&&Math.abs(i)===19?(i>0?east:west):
    Math.abs(i)<=1&&Math.abs(j)===10?(j>0?south:north):0;
   const lamp=mask===south&&Math.abs(i)>2&&(i+18)%7===1||
    (mask===east||mask===west)&&Math.abs(j)===4;
   walls.push({i,j,mask,door,lamp,type:0})
  }
  const key=(i,j)=>i+j*41;
  const group=new Map(shape.tiles.map(q=>[key(q.i,q.j),q.tile]));
  for(const {i,j,tile} of shape.tiles){
   const mask=sides(i,j,(x,y)=>group.get(key(x,y))!==tile);
   solids.push({i,j,mask,type:tile==='pit'?2:1})
  }
  const data={path,walls,solids};geometry.set(shape,data);return data
 }
 function clip(g,r,shape){
  // Landing pads use a collision grid but paint their own lit parapet.
  if(shape&&r.kind!=='landing'&&r.kind!=='camp')g.clip((geometry.get(shape)||build(shape)).path)
 }
 function atlas(k){
  const c=Art.canvas(256,208),g=c.getContext('2d');
  const [voidColor,dark,deep,stone,edge,trim,accent,high]=hues[k],ink='#060b1c';
  const ready=new Uint8Array(192);
  function b(col,x,y,w,h){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function p(col,...a){for(let j=0;j<a.length;j+=4)b(col,a[j],a[j+1],a[j+2],a[j+3])}
  // Recessed wall lanterns. The glow and three flame heights live in
  // the atlas, so they never allocate gradients in the frame loop.
  for(let f=0;f<3;f++){
   const x=f*16,gold=k<4?'#ffb550':accent;
   g.save();g.translate(x,192);
   const a=g.createRadialGradient(8,8,0,8,8,8);
   a.addColorStop(0,gold+'cc');a.addColorStop(1,gold+'00');b(a,0,0,16,16);
   p(ink,4,5,8,9,6,4,4,11,3,9,10,3);p(deep,5,6,6,7);
   p(k<4?'#b2643d':trim,4,9,8,2,6,11,4,2);
   p(gold,5,5,6,4,6,3,4,4,7+f%2,2-f,1,3);
   p('#fff5ce',6,6,4,3,7,4+f%2,2,5);b(high,6,11,4,1);
   g.restore()
  }
  function rivet(x,y){
   b(ink,x-1,y-1,3,3);b(edge,x-1,y-1,2,2);b(high,x-1,y-1,1,1)
  }
  function detail(v){
   if(k===0){
    for(let i=0;i<6;i++){
     const x=(i*5+v*2)%14,n=2+(x+v)%4;
     b(trim,x,1,3,n);b(i%3?trim:accent,x,1,2,2);b(dark,x+1,n,1,2)
    }
    if(v===1)p(high,6,2,2,1,7,3,1,1)
   }else if(k===1){
    for(let i=0;i<3;i++){
     const x=2+5*i,n=2+(i+v)%3;
     b(dark,x,3,2,n);b(trim,x,2,1,n);
     if(i===v)p(accent,x,2,1,3,x-1,3,3,1)
    }
   }else if(k===2){
    const x=4+v*2;
    p(ink,x-1,1,3,4,x-3,4,4,3,x-2,7,3,2);
    p(trim,x,1,1,4,x-2,4,2,2,x-1,6,1,2);
    if(v===1||v===3)p(accent,x,2,1,3,x-2,4,2,1)
   }else if(k===3){
    p(dark,2,2,12,4);p(trim,2,3,12,2);p(edge,3,3,10,1);
    if(v===1||v===3){rivet(4,4);rivet(12,4)}
   }else if(k===4){
    b(edge,0,1,16,2);b(accent,0,1,16,1);
    for(let j=0;j<4;j++){
     const x=1+j*4,n=2+(v+j*5)%4;
     b(trim,x,3,2,n);b(accent,x,2,1,n)
    }
    if(v===1)b(high,3,1,8,1)
   }else{
    p(trim,3,2,10,2,5,4,6,1);
    if(v===2){p(accent,6,3,4,2,7,2,2,4);p(high,7,3,1,1)}
   }
  }
  // Exposed boundaries are always on the closed side of the collision
  // edge. The lower courses face the viewer, even in a stepped alcove.
  function wall(mask,v){
   const horizontal=mask&(north|south);
   b(ink,0,0,16,16);
   if(!mask){
    p(dark,1,1,14,14);p(stone,1,1,14,11);p(edge,2,1,12,2,1,3,2,7);
    p(deep,3,3,10,8);p(dark,4,4,8,6);p(trim,6,4,4,6,5,5,6,4);
    p(accent,7,5,2,4,6,6,4,2);b(high,7,6,2,1);
    return
   }
   if(horizontal){
    p(dark,0,1,16,14,0,15,16,1);
    for(let i=0;i<2;i++){
     const x=i*8;
     b(deep,x,8,7,5);b(stone,x,8,6,2);b(dark,x+4,10,3,2)
    }
    p(stone,0,1,15,6);p(edge,0,1,14,1,0,2,1,3);p(deep,1,6,14,1);
    p(ink,3+v*2,4,1,2,4+v*2,5,1,1);
    if(v!==0)detail(v);
    if(mask&south){
     p(ink,0,15,16,1);p(deep,0,13,16,2);b(stone,0,13,15,1)
    }
    if(mask&north)b(edge,0,0,15,1)
   }else{
    b(dark,1,0,14,16);b(stone,2,0,11,15);
    p(edge,2,0,2,13,3,0,9,1);p(deep,4,12,9,3,11,3,2,9);
    if(v===0)p(deep,4,4,5,1,5,5,2,2);
    if(v===1)p(dark,2,7,11,1,7,0,1,7,5,7,1,7);
    if(v===2)detail(v);
    if(v===3){p(deep,5,5,4,4,6,4,2,6);p(edge,5,5,3,1,5,6,1,2)}
   }
   if(mask&east)p(ink,15,0,1,16);
   if(mask&west)p(ink,0,0,1,16);
   if((mask&east)&&!(mask&west))b(edge,13,1,1,13);
   if((mask&west)&&!(mask&east))b(edge,2,1,1,13)
  }
  function brick(mask,v){
   // Light catches a broad cap and a short, dark front face. No wooden
   // slats or buckles: these are solid cover rather than breakable crates.
   b(ink,0,0,16,16);b(deep,1,1,14,14);
   const height=mask&south?10:14;
   b(stone,1,1,14,height-1);p(edge,1,1,14,2,1,2,2,height-4);
   b(deep,3,height-2,12,2);b(dark,13,3,2,height-4);
   p(deep,5,4,6,4);p(stone,5,4,5,3);
   if(v!==2){b(edge,6,5,3,1);b(edge,4,6,2,1)}
   else{p(deep,8,2,1,3,7,4,1,2,6,5,1,3)}
   if(mask&south){
    p(ink,0,10,16,1,7,11,1,4);
    p(stone,1,11,6,1,8,11,6,1);b(dark,1,14,14,1)
   }
   if(mask&north){b(trim,2,2,12,1);b(accent,3,1,8,1)}
   if(mask&west)b(edge,1,2,1,height-3);
   if(k===3||k===5&&v===3){rivet(3,4);rivet(12,4)}
   if(k===4&&(mask&north))p(high,2,1,7,1,6,2,1,2);
   if(k===0&&v===1)p(trim,4,3,4,2,3,5,2,1)
  }
  function pit(mask,v){
   // The rim hugs the outside of a joined hole. Do not draw internal
   // seams, which would read as walkable stepping stones.
   b('#030614',0,0,16,16);
   if(mask&north){
    // Shorter and darker courses descend into the void.
    b(voidColor,0,1,16,8);b(dark,0,2,16,4);
    p(deep,0,2,7,3,8,2,7,3);p(stone,0,1,7,2,8,1,7,2);
    p(dark,0,6,3,2,4,6,8,2,13,6,3,2);
    p(edge,0,0,16,1,2,1,3,1,9,1,4,1);
    const x=3+v*2;
    p(trim,x,2,3,2,x+1,4,1,3);
    if(v!==3)p(accent,x,2,2,1,x+1,3,1,2);
    if(k===0||k===1)p(trim,x,5,2,2,x+1,7,1,2);
    if(k===4)p(accent,x+2,2,1,5,x+1,6,1,3)
   }
   for(const s of [-1,1]){
    if(!(mask&(s<0?west:east)))continue;
    const x=s<0?0:15;
    b(stone,x,0,1,16);b(deep,x-s,0,1,16);b(voidColor,x-s*2,4,1,12);
    b(edge,x,1+3*v,1,5);b(trim,x-s,1+3*v,1,2);b(dark,x-s*2,4+v,1,3)
   }
   if(mask&south){b(deep,0,14,16,2);b(edge,0,15,16,1);b(stone,0,15,4+v,1);b(trim,6,14,3,1)}
   p(deep,4+v,10,1,1,12-v,12,1,1);
   if(v===1)b(trim,9,9,1,1)
  }
  function ensure(type,mask,v){
   const row=type*4+v,id=row*16+mask;
   if(!ready[id]){
    g.save();g.translate(mask*16,row*16);g.beginPath();g.rect(0,0,16,16);g.clip();
    if(type===0)wall(mask,v);else if(type===1)brick(mask,v);else pit(mask,v);
    g.restore();ready[id]=1
   }
   return row
  }
  return {c,ensure}
 }
 function draw(g,r,shape,t,calm,doorMask){
  if(!shape||r.kind==='landing'||r.kind==='camp')return;
  const k=terrain(r),sheet=sheets[k]||(sheets[k]=atlas(k)),data=geometry.get(shape)||build(shape);
  if(doorMask==null)doorMask=DIRS.reduce((bits,_,d)=>r.links?.[d]!=null?bits|1<<d:bits,0);
  g.save();g.translate(CX-16,CY-16);g.scale(2,2);g.imageSmoothingEnabled=false;
  for(const list of [data.walls,data.solids])for(const q of list){
   if(q.door&doorMask)continue;
   const x=q.i*16,y=q.j*16,n=(r.seed+q.i*37+q.j*103)>>>0,v=(n^(n>>>3))&3;
   const row=sheet.ensure(q.type,q.mask,v);
   g.drawImage(sheet.c,q.mask*16,row*16,16,16,x,y,16,16);
   if(q.lamp)g.drawImage(sheet.c,calm?16:16*(Math.floor(t*6+n%11)%3),192,16,16,x,y,16,16);
   if(calm||q.type===1)continue;
   const shimmer=Math.sin(t*2+n%73);
   if(q.type===2&&shimmer>.45&&v%2){
    const phase=(t*2.6+n%11)%6;
    g.fillStyle=hues[k][6]+'94';g.fillRect(x+5+v,y+12-Math.floor(phase),1,1)
   }else if(!q.type&&!q.mask&&shimmer>0){
    g.fillStyle=hues[k][7]+'a9';g.fillRect(x+6,y+6,4,1);g.fillRect(x+7,y+5,1,4)
   }
  }
  g.restore()
 }
 return {clip,draw}
})();
