'use strict';
// Feedback for switch attacks and counter-shots. This layer is drawn below
// enemy telegraphs and actors. All lengths come from the combat simulation.
const SigilArt=(()=>{
 const white='#fffbe0',dark='#11152c',gold='#ffd673',aqua='#78ffff';
 const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 function rails(g,path,line){
  // Only the short, occupied piece of track remains in view. Follow the
  // exact switch points, including a second turn before the rear car clears.
  const n=path.length,start=Math.max(0,n-22);
  let last;
  for(let i=start;i<n;i++){
   const q=path[i],x=9*Math.sin(q.a),y=-9*Math.cos(q.a);
   if(i%2===0)line(g,q.x-x*1.5,q.y-y*1.5,q.x+x*1.5,q.y+y*1.5,'#361d32cf',6);
   if(last){
    line(g,last.x-last.u,last.y-last.v,q.x-x,q.y-y,'#ffac67c2',3);
    line(g,last.x+last.u,last.y+last.v,q.x+x,q.y+y,'#ffe28bc2',3)
   }
   last={x:q.x,y:q.y,u:x,v:y}
  }
 }
 function draw(g,run,t,{circle,line,glow,rect,scene}){
  if(run.room.clear)return;
  if(calm)t=0;
  const box=(x,y,w,h,c)=>rect(g,x,y,w,h,c);
  const beam=(x,y,u,v,c,w)=>line(g,x,y,u,v,c,w);
  const star=(x,y,r,c)=>{
   box(x-r,y-2,r*2,4,c);box(x-2,y-r,4,2*r,c);box(x-2,y-2,4,4,white)
  };
  for(const f of run.hazards){
   if(f.life<=0)continue;
   const c=f.color,left=f.life/f.max;
   switch(f.kind){
    case 'lakeMirror':{
     g.save();g.translate(f.x,f.y);
     g.globalAlpha*=Math.min(1,left*5)*(f.echo?.51:1);
     glow(g,0,-4,41,c,.43);
     // Stepped glass frame, hanging water drops and animated twin barrel.
     box(-7,-27,14,45,dark);box(-12,-22,24,36,dark);box(-15,-15,30,23,dark);
     box(-5,-24,10,39,c);box(-10,-20,20,32,c);box(-13,-14,26,19,c);
     box(-6,-18,12,28,'#29497c');box(-9,-12,18,16,'#246c99');
     box(-4,-17,5,23,'#45aed8');box(-6,-14,3,9,white);box(4,-2,2,8,aqua);
     box(-9,11,18,3,gold);box(-3,16,6,4,c);box(-1,22,2,4,aqua);
     star(0,-24,5,gold);
     g.save();g.rotate(f.a);
     box(1,-6,26,12,dark);box(3,-4,22,8,'#428bb8');box(4,-4,20,3,white);
     box(13,-5,3,10,gold);box(21,-5,5,10,c);
     if(run.time-f.last<.105)star(31,0,8,gold);
     g.restore();
     box(-15,27,30,4,dark);box(-14,28,28*left,2,c);
     g.restore();break
    }
    case 'rewind':{
     g.save();g.translate(f.x,f.y);
     g.globalAlpha*=Math.min(1,left*5);
     for(let i=0;i<12;i++){
      const a=i*TAU/12,u=Math.cos(a),v=Math.sin(a),d=i%3?8:16;
      beam(u*f.r,v*f.r,u*(f.r-d),v*(f.r-d),i%3?'#ffe295ad':white,3);
      beam(u*43,v*43,u*(43-d*.5),v*(43-d*.5),gold,3)
     }
     const hand=left*TAU-Math.PI*.5;
     circle(g,0,0,46,'#ffdf9375',false,2);
     beam(0,0,Math.cos(hand)*39,Math.sin(hand)*39,c,4);
     beam(0,0,Math.cos(hand/3)*24,Math.sin(hand/3)*24,white,3);
     for(const q of f.shots)if(q.life>0&&!q.friend){
      g.save();g.translate(q.x-f.x,q.y-f.y);g.rotate(q.a);
      // Arrow points in the actual direction after time reverses.
      beam(-22,0,-14,-6,gold,3);beam(-22,0,-14,6,gold,3);g.restore()
     }
     g.restore();break
    }
    case 'inkFold':
     for(const p of f.perches){
      g.save();g.translate(p.x,p.y-29);g.globalAlpha*=Math.min(1,left*5);
      const y=2*Math.sin(t*8);
      beam(0,8,0,26,'#7effdb8a',2);
      glow(g,0,0,26,c,.44);
      box(-10,-4,17,9,dark);box(5,-7,6,9,dark);box(11,-4,4,2,gold);
      box(-8,-2,12,5,c);box(7,-6,3,3,white);
      for(let j=0;j<4;j++){
       box(-5-j*3,y-6-j*2,10-j,4,c);box(-8-j*3,1+j*2,5,3,aqua)
      }
      g.restore()
     }
     break;
    case 'moltenJet':{
     g.save();g.translate(f.x,f.y);g.rotate(f.a);g.globalAlpha*=Math.sqrt(left);
     const n=f.length,h=f.r*left;
     beam(0,0,n,0,'#fc67265c',2*f.r);
     beam(0,0,n,0,'#ff792c',h*1.35);
     beam(0,0,n,0,'#ffd46f',h*.83);
     beam(0,0,n,0,white,h*.44);
     for(let j=0;j<n-32;j+=31){
      const k=j+(1-left)*22,v=f.r*(.6+.38*Math.sin(j))*(j%2?1:-1);
      box(k,v,12,4,j%3?gold:white)
     }
     g.restore();break
    }
    case 'beacon':{
     g.save();g.translate(f.x,f.y);g.globalAlpha*=Math.min(1,left*5);
     const active=run.held.id!==53&&f.flashes>0;
     circle(g,0,0,f.r,active?'#ffe985ac':'#ffc97660',false,2);
     if(run.time-f.flashAt<.14)glow(g,0,0,f.r,c,.31);
     // The two lights are spent only by actual off-hand triggers.
     const y=(f.y<T+f.r*.8?1:-1)*f.r*.61;
     box(-13,y-9,26,20,dark);box(-6,y-13,12,4,dark);box(-7,y+11,14,3,gold);
     box(-11,y-7,22,2,c);box(-11,y+7,22,2,c);
     for(let j=0;j<2;j++){
      const x=j*11-9,on=j<f.flashes;
      box(x,y-4,7,9,on?gold:'#48435b');
      if(on)box(x+1,y-3,4,6,white)
     }
     if(active)star(0,y-17,6,c);
     g.restore();break
    }
    case 'iceWall':{
     g.save();g.translate(f.x,f.y);g.rotate(f.a);g.globalAlpha*=Math.min(1,left*6);
     const [lo,hi]=f.edges;
     beam(0,lo,0,hi,'#132e56',20);beam(0,lo,0,hi,'#538ce3',15);beam(-4,lo,-4,hi,c,6);
     for(let y=lo,i=0;y<=hi;y+=16,i++){
      const w=i%2?10:15;
      box(-w*.55,y-6,w+6,12,'#225597');box(-w*.45,y-6,w+3,9,c);
      box(2,y-4,w,5,'#a2f6ff');box(w-2,y-3,6,3,white);box(-w*.45,y-6,5,7,white)
     }
     g.restore();break
    }
   }
  }
  if(run.held.id===47&&run.buffs.heat){
   const n=run.buffs.heat,s=Math.min(1.64,Math.max(1,.55/(scene?.cam?.s||1)));
   const x=clamp(run.p.x,L+29*s,R-29*s),y=run.p.y>B-36*s?run.p.y-98*s:run.p.y;
   g.save();g.translate(x,y);g.scale(s,s);
   box(-25,23,50,12,dark);box(-22,21,44,16,dark);
   for(let i=0;i<5;i++){
    const x=i*9-21;
    box(x,24,6,10,i<n?'#fe8635':'#4a4056');
    if(i<n)box(x,24,6,5,n===5?white:gold)
   }
   if(n===5){star(-25,29,4,gold);star(25,29,4,gold)}
   g.restore()
  }
  let path=null;
  for(const b of run.bullets){
   if(!b.friend||b.life<=0||b.echo)continue;
   if(b.w===69&&b.route?.track&&path!==b.route.track){
    path=b.route.track;rails(g,path,line)
   }else if(b.w===33&&b.back&&!b.folded){
    circle(g,b.x,b.y,18,'#ffb8bfc2',false,2);
    const dx=Math.cos(b.a),dy=Math.sin(b.a);
    beam(b.x-dx*13,b.y-dy*13,b.x-dx*47,b.y-dy*47,'#ffc8b880',3)
   }else if(b.vent||b.foldedInk){
    const c=b.vent?gold:aqua;
    glow(g,b.x,b.y,38,c,.58);circle(g,b.x,b.y,16,c,false,2)
   }
  }
 }
 return {draw}
})();
