'use strict';
// Draw in barrel or projectile coordinates. The art library shares only
// primitives. The individual weapons own their silhouettes and timing.
const ArmsFX=(()=>{
 const spaces=new WeakMap(),calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const base=['#ffc961','#60fadb','#ffac48','#ffe96a','#8feaff','#64cfff','#8accff','#ff7547','#cca1ff','#eebafa','#b682ff','#ff9253','#92ffa2','#d583ff','#ff872d','#ffb34e','#baff79','#f999ff','#87f0ff','#ffcd54','#ffcf65','#6df0ff','#74dfff','#a4ff6e','#e4abff','#ff9155','#ffcaff','#ffe779','#ff672b','#fca9eb'];
 function kit(g){
  if(spaces.has(g))return spaces.get(g);
  function l(x,y,X,Y,c,h=2){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=h;g.stroke()}
  function p(c,...a){
   g.fillStyle=c;g.beginPath();g.moveTo(a[0],a[1]);
   for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);
   g.closePath();g.fill()
  }
  function bx(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function d(x,y,a,b,c){p(c,x-a,y,x,y-b,x+a,y,x,y+b)}
  function s(x,y,r,c){p(c,x-r,y,x-r*.25,y-r*.22,x,y-r,x+r*.25,y-r*.22,x+r,y,x+r*.25,y+r*.22,x,y+r,x-r*.25,y+r*.22)}
  const v={l,p,bx,d,s,w:'#fffde4',i:'#10152c',calm};
  spaces.set(g,v);return v
 }
 function palette(id,alt){
  const w=armOf(id,alt);
  return !w.mag?BLADES[id]?.color||w.color||'#ffe48c':w.color||base[id]||'#ffda69'
 }
 const art=(id,alt)=>!armOf(id,alt).mag?EdgeArt:id<30?SalvoArt:id<70?ReliquaryArt:CabinetArt;
 function flight(g,b,time){
  const id=Ballistics.idOf(b);
  if(!Number.isInteger(id)||id<0||!GUNS[id]||!armOf(id,b.alt).mag)return;
  const c=b.echo?'#80fff7':b.color||palette(id,b.alt);
  g.save();
  if(b.echo)g.globalAlpha*=.69;
  art(id,b.alt).flight(g,id,!!b.alt,time,c,kit(g),b);
  g.restore()
 }
 function draw(g,f,z,zoom=1,sparse=false){
  if(f.kind!=='launch'&&!(f.kind==='strike'&&f.profile))return false;
  const start=f.kind==='launch',id=f.w;
  if(sparse&&f.echo&&z<.67)return true;
  const api=art(id,f.alt),c=f.echo?'#82fff4':palette(id,f.alt),u=1-z;
  g.translate(f.x,f.y);g.rotate(f.a);
  g.globalAlpha=Math.min(1,2.95*z)*(f.echo?.58:1)*(sparse?.77:1);
  const size=clamp(.73/zoom,1,1.43)*(f.echo?.78:1)*(start?1:f.crit?1.23:f.heavy?1.1:1);
  if(size!==1)g.scale(size,size);
  if(start)api.fire(g,id,f.alt,u,c,kit(g),f);
  else{
   api.hit(g,id,f.alt,u,c,kit(g),f);
   // A two-frame contact point underlines the collision without filling
   // the enemy with a shared flash. Critical hits have a distinct corner.
   if(f.crit&&u<.64){
    const {l}=kit(g),x=8+u*20;
    l(x,-11,x+7,-18,'#ffbd52',3);l(x+7,-18,x+9,-11,'#fff9da',2)
   }
  }
  return true
 }
 return {kit,draw,flight,art,palette}
})();
