'use strict';
const BowArt=(()=>{
 // Draw the arrow, string and bending limbs independently in the same local
 // coordinates used by the other held weapons. The string snaps back on release.
 function hand(g,{id,draw:f,recoil:z,echo,t,gun},{line,rect,glow,circle,ink,milk}){
  if(id!==16&&id!==46&&id!==51)return false;
  g.save();
  const ice=id===46,steel=id===51,c=echo?'#87ffff':ice?'#90e6ff':steel?'#ffdb80':'#b0ff86';
  const base=ice?'#3466ad':steel?'#af6835':'#358968',span=steel?11:ice?21:19;
  const tip=steel?15:11-f*5,pull=tip-(steel?3:5)-f*(steel?15:12)+z*3;
  const stroke=(x,y,u,v,w,h,core)=>{
   line(g,x,y,u,v,ink,w+2);line(g,x,y,u,v,h,w);
   if(core)line(g,x,y-1,u,v-1,core,Math.max(1,w*.39))
  };
  g.translate(-z*2,0);
  if(f)glow(g,14,0,25+f*10,c,.1+f*.19);
  for(const s of [-1,1]){
   const y=s*span;
   line(g,tip,y,pull,0,ink,3.3);line(g,tip,y,pull,0,f>.99?milk:c,1.45);
   if(steel){
    stroke(8,0,14,y,5,base,c);rect(g,11,y-2,7,4,c)
   }else{
    const u=21-f*2;
    stroke(20,0,u,s*9,6,base,c);
    stroke(u,s*9,tip,y,5,base,c);
    stroke(u-1,s*10,tip-3,y-s*2,2,c,milk);
    stroke(u-1,s*10,26,s*(ice?17:14),3,c,milk);
    rect(g,tip-2,y-1,5,3,ink);rect(g,tip-1,y-1,3,2,'#ffe485')
   }
  }
  if(steel){
   circle(g,9,0,6,ink,true);circle(g,9,0,4,c,true);circle(g,9,0,2,base,true);
   if(!z||f>0){circle(g,pull,0,5,ink,true);circle(g,pull,0,3.5,'#a4c5d5',true);rect(g,pull-1,-3,3,2,milk)}
  }else{
   for(let j of (id===16&&f>0?[-1,1,0]:[0])){
    if(!f&&z>.45)break;
    g.save();g.translate(pull,0);g.rotate(j*Drawshot.fan(f));
    const x=40+f*5;
    g.translate(0,j*3*f);stroke(1,0,x,0,j?1:2,c,milk);
    for(let s of [-1,1]){
     line(g,x-6,s*4,x+1,0,c,3);line(g,-2,s*3,5,0,c,2)
    }
    rect(g,x-1,-1,4,2,milk);
    if(f>.97&&!j)glow(g,x,0,15,c,.74);g.restore()
   }
   rect(g,16,-4,8,8,ink);rect(g,17,-4,6,7,'#ffbd52');rect(g,19,-3,3,4,c)
  }
  rect(g,(steel?4:13),-2,6,6,ink);rect(g,(steel?5:14),-1,5,4,echo?c:'#ffbc83');
  if(f>0){rect(g,pull-3,-3,5,6,ink);rect(g,pull-2,-2,4,4,echo?c:'#ffca94')}
  g.restore();return true
 }
 function field(g,r,t,{scene,line,circle,rect,glow,milk,ink,calm}){
  for(const u of r.hazards){
   if(u.kind!=='rime'||u.life<=0)continue;
   const v=1-u.life/u.max;
   g.save();g.translate(u.x,u.y);g.rotate(u.a);
   g.globalAlpha=(u.echo?.35:.7)*(.5+v*.5);
   line(g,-34,0,36,0,u.frost+'82',3);
   for(let s of [-1,1]){
    const d=5+v*19;
    line(g,-15,0,-3,s*d,'#2f7dcb',6);line(g,-13,0,-3,s*d,u.frost,3);
    line(g,3,0,12,s*d*.7,milk,2)
   }
   g.restore()
  }
  const q=r.windup;
  if(!q||![16,25,46,49,51].includes(q.id))return;
  const p=r.p,f=q.progress,w=r.weapon,c=w.color,scale=clamp(1/scene.cam.s,1,3);
  g.save();
  g.beginPath();g.rect(L-2,T-2,ROOM_W+4,ROOM_H+4);g.clip();
  const path=(u,v,bright=false)=>{
   g.setLineDash([8*scale,6*scale]);g.lineDashOffset=calm?0:-t*21;
   line(g,u.x,u.y,v.x,v.y,ink+'80',3.4*scale);
   line(g,u.x,u.y,v.x,v.y,c+(bright?'d8':'8e'),1.5*scale);g.setLineDash([])
  };
  if(q.id===49){
   const v=Drawshot.eclipsePoint(r,p,p.a,f),rad=(88+77*f)*r.area;
   if(dist(p,v)>50)path(archivePoint(p,p.a,36),v);
   circle(g,v.x,v.y,rad,'#ae7cff12',true);
   for(let j=0;j<4;j++){
    const a=(calm?0:t*.52)+j*TAU/4;
    g.beginPath();g.arc(v.x,v.y,rad,a-.62,a+.62);
    g.strokeStyle=f>=.99?'#deb5ff':'#bc8cffaa';g.lineWidth=1.75*scale;g.stroke();
    if(f>=.99){
     const d=archivePoint(v,a,rad);
     circle(g,d.x,d.y,3.2*scale,milk,true)
    }
   }
   circle(g,v.x,v.y,9*scale,'#fdd492',true);circle(g,v.x-3*scale,v.y-2*scale,8*scale,'#1b1036',true)
  }else if(q.id===25){
   const draw=(v,i,live=false)=>{
    const rad=(62+34*f)*r.area;
    circle(g,v.x,v.y,rad,c+'10',true);
    for(let k=0;k<4;k++){
     const a=(calm?0:t*(live?.84:-.46))+Math.PI*.5*k;
     g.strokeStyle=live?milk:c;g.lineWidth=(live?1.6:1.2)*scale;
     g.beginPath();g.arc(v.x,v.y,rad-6*i,a,a+1.01);g.stroke()
    }
    const x=v.x+(i-1)*17*scale;
    circle(g,x,v.y-17*scale,7.3*scale,ink,true);
    circle(g,x,v.y-17*scale,(live?4.6:5.8)*scale,live?milk:c,true);
    rect(g,v.x-9,v.y-1,18,2,c);rect(g,v.x-1,v.y-9,2,18,c)
   };
   let last=p;
   for(const [i,v] of [...q.sites,q.point].entries()){
    if(dist(last,v)>54)path(last,v,true);
    draw(v,i,i===q.sites.length);last=v
   }
  }else if(q.id===51){
   const pts=Drawshot.guide(r,f);
   for(let i=1;i<pts.length;i++){
    const u=pts[i-1],v=pts[i];path(u,v,i>1);
    if(i<pts.length-1){
     circle(g,v.x,v.y,7*scale,ink,true);circle(g,v.x,v.y,5*scale,c,false,2*scale);circle(g,v.x,v.y,2*scale,milk,true)
    }
   }
  }else{
   for(const j of (q.id===16?[-1,0,1]:[0])){
    const a=p.a+(j?Drawshot.fan(f)*j:0),pad=q.id===46?4+f*4:4;
    const v=archivePoint(p,p.a+Math.PI/2,j*(3+f*4));
    const o=r.sight(p,v,pad)?v:p;
    const len=Drawshot.distanceToWall(r,o,a,230+f*510,pad),end=archivePoint(o,a,len);
    if(len>61)path(archivePoint(o,a,56),end,j===0);
    if(!j&&q.id===46&&f>=.99)for(let z=126;z<len;z+=78){
     const q=archivePoint(o,a,z);
     rect(g,q.x-3,q.y-3,6,6,c)
    }
   }
  }
  g.restore()
 }
 return {hand,field}
})();
