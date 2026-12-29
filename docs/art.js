'use strict';
const Art=(()=>{
const ink='#070d20',white='#f0ffff',cyan='#62edff',yellow='#ffe07b',gold='#f39b30',blue='#5374ae',red='#f04450',navy='#253558';
function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function pts(g,c,...a){for(let i=0;i<a.length;i+=4)rect(g,...a.slice(i,i+4),c)}
function title(){
 const mask=canvas(126,35),m=mask.getContext('2d'),g=document.querySelector('#logo').getContext('2d');
 function box(...a){pts(m,'#fff',...a)}
 function diag(x,y,w,h,n,dx=1,dy=1){for(let i=0;i<n;i++)box(x+i*dx,y+i*dy,w,h)}
 function water(){diag(0,0,3,3,3);diag(0,7,3,3,3);diag(0,20,3,3,3,1,-2);box(3,14,2,3)}
 m.translate(6,4);water();box(7,0,17,3,7,3,3,2,21,3,3,2);diag(12,5,3,2,4,-1);diag(16,5,3,2,4);
 box(7,11,17,3,14,8,3,15);diag(12,14,3,3,6,-1);diag(16,14,3,3,6);
 m.translate(30,0);water();box(7,1,2,17,14,0,3,23,22,0,3,23,10,10,11,3);diag(7,16,2,3,3,-1,2);
 diag(10,3,2,3,3);diag(19,3,2,3,3,-1);diag(13,13,2,4,4,-1);diag(16,13,2,4,4);
 m.translate(30,0);box(0,0,23,4,0,4,4,19,19,4,4,19,4,19,15,4,6,6,11,3,6,9,3,8,14,9,3,8,9,14,5,3);
 m.translate(29,0);box(0,4,7,3,0,7,3,13,5,7,2,12,3,16,3,3,9,3,15,3,9,6,3,17,21,6,3,17,19,20,3,3,13,8,7,3,13,11,2,7,18,11,2,7,15,15,3,3);diag(15,-1,4,3,3,-1);
 function layer(color,x,y,size=0){
   const l=canvas(126,35),b=l.getContext('2d');
   for(let i=-size;i<=size;i++)for(let j=-size;j<=size;j++)if(Math.abs(i)+Math.abs(j)<=size+1)b.drawImage(mask,x+i,y+j);
   b.globalCompositeOperation='source-in';rect(b,0,0,126,35,color);g.drawImage(l,0,0)
 }
 layer('#030920',0,3,3);layer('#041129',0,0,2);layer('#123b69',0,3,1);layer('#1c82a6',0,2,1);layer('#02547d',0,1,1);layer('#3596bc',0,1);
 let grad=g.createLinearGradient(0,4,0,27);for(let [n,c] of [[0,'#ffffff'],[.39,'#f4ffff'],[.56,'#d8fdff'],[.57,'#aff5ff'],[.94,'#5de6fc'],[1,'#24c2f2']])grad.addColorStop(n,c);
 layer(grad,0,0);
 function star(x,y){pts(g,'#73ecff',x-3,y,7,1,x,y-3,1,7);pts(g,white,x-1,y-1,3,3)}
 star(3,8);star(119,25);star(62,3);pts(g,white,2,16,1,1,34,23,1,1,89,30,1,1,123,20,1,1,24,1,1,1)
}
const cache={};
function icon(name){
 if(cache[name])return cache[name].cloneNodeWithPixels();
 const c=canvas(16),g=c.getContext('2d');let p=(color,...a)=>pts(g,color,...a);
 function diagonal(col,x,y,n,w=1,h=1,dx=1,dy=1){for(let i=0;i<n;i++)p(col,x+dx*i,y+dy*i,w,h)}
 const mint='#76ffd4',orange='#ff824b',purple='#c592ff',aqua='#2aaff3';
 function shard(x,y,col=cyan){
  p(col,x-2,y-1,5,3,x-1,y-2,3,5,x,y-3,1,7);
  p(white,x-1,y,3,1,x,y-1,1,3)
 }
 function quarter(fn){for(let j=0;j<4;j++){fn();g.translate(16,0);g.rotate(Math.PI/2)}}
 switch(name){
 case 'crown':p(orange,1,4,3,6,12,4,3,6,3,6,10,6,6,4,4,6,7,2,2,3);p(gold,1,3,2,4,13,3,2,4,3,7,10,4);p(yellow,1,2,2,3,7,1,2,4,13,2,2,3,3,12,10,2);p(red,7,7,2,4);p(white,7,7,2,1);break;
 case 'chest':p('#9f482a',1,5,14,9,2,3,12,3);p(gold,1,6,14,2,2,3,12,2,2,10,2,4,12,10,2,4);p(yellow,1,5,2,3,13,5,2,3,1,9,14,1,6,7,4,4);p(ink,7,8,2,2);p(white,3,3,6,1);break;
 case 'altar':shard(8,5,purple);p('#805bba',4,10,8,4,2,13,12,2);p('#d6c4ff',3,9,10,2,2,13,12,1);p(mint,2,3,1,3,1,4,3,1,14,6,1,1);break;
 case 'haste':p(orange,5,5,8,6,12,6,2,4,14,7,1,2);p(yellow,6,5,6,2,0,4,4,1,2,11,3,1);p(white,6,7,7,1,1,7,3,1);p(gold,5,3,2,10);break;
 case 'twin':for(let i of [2,7,12]){let y=i===7?0:4;p(orange,i-1,y+4,4,6);p(gold,i,y+2,2,8,i-1,y+7,4,1);p(white,i,y+2,1,4)}p(yellow,7,12,2,3);break;
 case 'split':diagonal(purple,4,4,5,2);diagonal(purple,10,5,4,2,1,-1,1);p(white,7,6,2,9);shard(3,4,cyan);shard(12,4,cyan);break;
 case 'bounce':diagonal(mint,1,13,10,2,2,1,-1);diagonal(cyan,2,1,4,2,2);p(white,1,5,2,3,1,2,5,2);p(aqua,7,4,7,2,12,6,2,8);p(white,11,4,2,2);break;
 case 'pierce':for(let x of [3,8]){p(blue,x,2,2,12);p(cyan,x,2,1,12)}p(gold,0,7,14,2);p(white,2,7,10,1);diagonal(yellow,10,4,4,2,1);diagonal(yellow,10,11,4,2,1,1,-1);break;
 case 'crit':quarter(()=>p(yellow,4,2,8,1,3,3,2,2,7,0,2,5));p(red,6,6,4,4);p(white,7,6,2,2);break;
 case 'mana':p('#5530ad',7,0,2,15,5,2,6,12,3,5,10,7,2,7,12,3);p('#a483ff',7,1,2,12,5,4,5,8,4,6,8,4);p('#eadfff',7,1,1,8,5,5,2,4,8,6,3,2,7,11,2,2);break;
 case 'reload':p(blue,2,5,12,8,4,13,8,2);for(let x of [3,7,11]){p(gold,x,2,2,8,x-1,8,4,1);p(white,x,1,1,4)}p(cyan,2,11,12,1);break;
 case 'volt':p(purple,2,5,12,6,5,2,6,12);quarter(()=>p(cyan,7,0,2,3));diagonal(yellow,9,2,6,3,1,-1);diagonal(yellow,10,8,6,3,1,-1);p(white,5,7,7,2);break;
 case 'blast':quarter(()=>{p(orange,7,0,2,5,2,2,2,2);diagonal(gold,4,4,3,2,2)});p(yellow,4,6,8,4,6,4,4,8);p(white,6,6,4,4);break;
 case 'death':p(red,2,5,12,6,4,3,8,10,5,13,6,2);p(white,4,5,3,2);p(ink,4,8,2,2,9,8,2,2,7,12,2,3);p(gold,2,1,2,2,8,0,1,2,12,2,3,1,13,1,1,3);break;
 case 'area':quarter(()=>{p(orange,7,1,2,2,5,3,6,1,3,5,10,1)});p(yellow,6,6,4,4);break;
 case 'vamp':for(let i=0;i<6;i++)p(red,7-i,1+i*2,2+i*2,3);p('#ff8b9b',5,13,6,2);p(white,5,8,2,4,6,11,2,1);break;
 case 'many':shard(3,10,aqua);shard(13,10,aqua);shard(8,5,cyan);break;
 case 'long':p(aqua,3,3,2,3,11,3,2,3,3,10,2,3,11,10,2,3);p(cyan,2,1,12,2,2,13,12,2);p(yellow,5,5,6,1,6,6,4,1,7,7,2,5,5,11,6,2);break;
 case 'bomb':p(blue,2,6,11,7,4,4,7,11);p(aqua,3,6,9,6,5,5,5,9);shard(7,9,cyan);p(orange,9,3,3,2,12,2,2,2);p(yellow,12,0,1,4,10,1,5,1);break;
 case 'reverse':for(let n=0;n<2;n++){p(cyan,2,7,5,2);diagonal(white,1,7,5,2,1,1,-1);diagonal(white,1,8,5,2,1);g.translate(16,16);g.rotate(Math.PI)}break;
 case 'copy':p(aqua,1,6,8,8,3,4,4,12);shard(5,10,cyan);p(navy,6,2,9,8);shard(11,5,purple);break;
 case 'cool':quarter(()=>p(cyan,5,1,6,2,3,3,2,2));p(white,7,4,2,5,8,8,4,2);p(purple,1,9,3,4,2,12,4,2);break;
 case 'drone':p(blue,1,5,14,5,4,3,8,9);p(cyan,1,5,14,2,5,3,6,1);p(ink,4,6,8,4);p(mint,6,7,4,2);p(gold,2,11,2,2,12,11,2,2);break;
 case 'turret':p(blue,3,5,9,7,1,12,13,3);p(cyan,3,5,9,2,5,4,5,2,1,12,13,1);p(ink,8,7,5,3);p(yellow,8,7,7,2,13,6,2,4);p(white,4,7,2,2);break;
 case 'army':for(let x of [1,9]){p(aqua,x,4,6,6,x+1,10,4,2);p(cyan,x+1,3,4,2);p(white,x+2,6,2,2)}shard(8,10,yellow);break;
 case 'ice':quarter(()=>{p(cyan,7,0,2,8);diagonal(cyan,4,1,3,2);diagonal(cyan,10,3,3,2,1,1,-1)});p(white,6,6,4,4);break;
 case 'wave':p(cyan,5,1,5,2,9,2,3,2,11,4,2,8,9,12,3,2,5,13,5,2);p(white,10,5,2,6,8,4,2,1,8,11,2,1);p(aqua,2,6,4,1,1,9,6,1);break;
 case 'parry':p('#6856c9',2,2,12,8,4,10,8,2,6,12,4,2);p(purple,2,2,12,2,2,4,2,5,12,4,2,5);shard(8,7,cyan);break;
 case 'play':for(let i=0;i<6;i++)p('#482019',3+i*2,2+i,2,12-2*i);break;
 case 'book':p('#82a3cc',0,3,16,11,6,13,4,2);p(navy,1,3,14,10);p(white,1,2,5,9,6,3,1,9,10,2,5,9,9,3,1,9);p('#7296b5',2,4,3,1,2,6,3,1,11,4,3,1,11,6,3,1);break;
 case 'settings':quarter(()=>{p(white,6,0,4,4,4,3,8,2,2,2,2,3);p('#89c5e8',5,5,6,1)});p(navy,6,6,4,4);break;
 case 'pad':p('#7ea2ca',1,6,14,7,0,9,4,5,12,9,4,5);p(white,0,8,16,4,1,5,14,6,2,4,4,1,10,4,4,1,0,12,3,1,13,12,3,1);p(navy,2,8,5,1,4,6,1,5,9,8,2,2,12,6,2,2);break;
 case 'sound':case 'mute':p(white,1,6,4,5,4,5,2,7,6,3,2,11);if(name==='sound'){p(white,10,6,1,5,13,5,1,7,12,3,1,2,12,12,1,2)}else{diagonal(red,10,6,5,2);diagonal(red,10,10,5,2,1,1,-1)}break;
 case 'full':case 'exit':for(let k=0;k<4;k++){if(name==='full')p(white,1,1,5,2,1,3,2,3);else p(white,1,4,5,2,4,1,2,3);g.translate(16,0);g.rotate(Math.PI/2)}break;
 case 'pause':p(white,3,2,4,12,10,2,4,12);break;
 case 'x':diagonal(white,3,3,9,2,2);diagonal(white,11,3,9,2,2,-1);break;
 case 'heart':p('#94263f',1,4,14,5,2,3,4,7,9,3,4,7);for(let i=0;i<6;i++)p(red,2+i,8+i,12-2*i,2);p('#ff555b',1,4,14,4,3,2,4,2,9,2,4,2);p('#ffd3c2',3,4,2,2);break;
 case 'shield':p('#2187dc',2,3,12,7,4,9,8,3,6,12,4,2,7,14,2,1);p(cyan,2,2,12,2,3,4,4,5,5,9,2,2);p(white,3,3,3,2);break;
 case 'coin':p('#be5522',3,3,10,11,5,2,6,13,2,5,12,7);p(gold,3,4,10,7,5,1,6,12);p(yellow,4,2,8,2,3,4,2,6,5,10,2,2,7,5,2,5);p(white,4,3,2,2);break;
 case 'echo':case 'gem':for(let i=0;i<8;i++){let n=Math.min(i,6);p(cyan,7-n,i,n*2+2,1,7-n,15-i,n*2+2,1)}p('#1286cd',5,4,6,8,3,6,10,4);p(white,7,4,2,8,5,6,6,4);p(cyan,7,7,2,2);break;
 case 'dash':for(let i of [1,7]){diagonal(cyan,i,2,6,4,1);diagonal(white,i,13,6,4,1,1,-1)}break;
 case 'skull':p('#ffc6bc',3,2,10,9,2,4,12,6,5,10,6,4);p('#4b1c31',4,6,3,3,9,6,3,3,7,11,1,3,9,11,1,3);break;
 case 'orbit':p('#8963fb',1,10,4,3,4,9,5,2,7,7,6,2,11,4,3,3,5,5,6,6);p('#e0c7ff',3,4,4,2,5,2,2,6,10,11,4,2,12,9,1,6);p(white,5,4,2,2,6,7,3,2,12,11,1,2);break;
 case 'bolt':for(let i=0;i<7;i++)p(yellow,7-Math.floor(i*.65),1+i,5,1,8-Math.floor(i*.65),8+i,5,1);p('#fff4bd',5,7,7,2);break;
 case 'blade':diagonal(white,4,10,10,2,2,1,-1);diagonal(cyan,6,10,8,2,1,1,-1);diagonal(gold,1,13,4,2,2,1,-1);diagonal(yellow,2,8,6,2,1);break;
 case 'forge':p('#af6859',2,5,12,5,5,9,6,5);p(orange,2,4,12,3,2,13,12,2);p(yellow,1,4,14,1,8,8,2,4,4,1,2,2,11,0,2,3);p(white,5,13,5,1);break;
 case 'trial':p(orange,2,6,12,6,4,3,8,11);p(red,0,1,3,7,13,1,3,7);p(ink,4,7,3,3,9,7,3,3,7,12,2,3);p(white,5,7,1,2,10,7,1,2,6,3,4,1);break;
 case 'opening':p(orange,3,6,10,8,5,4,6,11);p(yellow,5,5,5,7,1,2,2,2,13,2,2,2,7,0,2,3);p(white,6,6,2,4,3,12,10,1);break;
 case 'execute':diagonal(red,2,1,11,3,3);diagonal(orange,12,1,11,3,3,-1);diagonal(white,11,2,9,2,1,-1);p(yellow,2,13,3,2,11,13,3,2);break;
 case 'battery':p(aqua,3,3,10,12,6,1,4,2);p(ink,4,4,8,10);p(mint,5,11,6,2,5,8,6,2,5,5,6,2);break;
 case 'blink':shard(5,8,mint);p(cyan,9,4,2,7,12,3,2,10);p(white,0,7,4,1,6,1,2,2,9,13,2,2);break;
 case 'supply':p(blue,1,5,14,10,5,2,6,5);p(mint,2,5,12,8);p(red,5,8,6,2,7,6,2,6);p(white,6,3,4,1);break;
 case 'volley':quarter(()=>{p(cyan,7,1,2,4);p(yellow,2,2,2,2);p(white,7,1,2,1)});shard(8,8,purple);break;
 case 'charge':p(purple,2,2,12,12,4,1,8,14);p(ink,4,3,8,10);diagonal(yellow,8,3,5,3,1,-1);diagonal(white,9,7,6,2,1,-1);p(cyan,1,6,2,4,13,6,2,4);break;
 case 'relay':p(mint,2,3,12,8,4,9,8,4,6,13,4,2);p(aqua,3,4,10,6,5,9,6,3);p(white,7,5,2,6,5,7,6,2);break;
 case 'fire':p('#ff6342',2,7,12,5,4,5,7,9,6,3,4,4,7,1,2,2,11,5,2,3);p(yellow,5,9,6,5,7,6,2,5);p(white,7,11,2,3);break;
 case 'leaf':p('#328e6e',2,7,11,5,4,5,10,5,7,3,8,4,5,9,5,5);p('#8ee479',3,7,7,3,5,5,7,3,8,3,6,2,11,2,4,2);for(let i=0;i<10;i++)p('#dbffac',i+1,14-i,2,1);break;
 case 'star':p(yellow,7,1,2,14,1,7,14,2,5,5,6,6);p(white,7,5,2,6,5,7,6,2);break;
 default:p(cyan,5,3,6,10,3,5,10,6);p(white,7,4,2,8,4,7,8,2)
 }
 c.cloneNodeWithPixels=()=>{let z=canvas(16);z.getContext('2d').drawImage(c,0,0);return z};cache[name]=c;return c.cloneNodeWithPixels()
}
function icons(node=document){for(let el of node.querySelectorAll('[data-i]:empty'))el.append(icon(el.dataset.i))}
return {title,canvas,rect,pts,icon,icons};
})();

// Combat and the guide share these pixel cels. The art faces right. The
// outer renderer flips the entire pose, including the drawn weapon. Draw
// onto whole pixels so a 30px phone sprite keeps the same sharp contours.
function fieldSprite(id,step,wind,edge,awake=false){
 if(id<0||id>=20)return null;
 const size=id>=11&&id<=13?64:[8,9,10,18,19].includes(id)?44:36;
 const c=Art.canvas(size),g=c.getContext('2d');
 const ink='#0a1129',milk='#fffbe4',gold='#ffbc46',pale='#fff195',red='#f63652',pink='#ff84ac',ice='#84fffc';
 const eye=wind?pale:'#ff525a',light=wind?milk:gold,u=wind?2:0;
 const p=(color,...xy)=>Art.pts(g,color,...xy);
 function lift(x,y,fn){g.save();g.translate(x,y);fn();g.restore()}
 function pair(fn){
  for(const side of [1,-1]){
   g.save();
   if(side<0){g.translate(size,0);g.scale(-1,1)}
   fn(side);g.restore()
  }
 }
 // Solid pixel paths, ellipses and facets.
 function line(col,n,x,y,...xy){
  g.fillStyle=col;
  const offset=n>>1;
  for(let j=0;j<xy.length;j+=2){
   const a=xy[j],b=xy[j+1],m=Math.max(Math.abs(a-x),Math.abs(b-y),1);
   for(let i=0;i<=m;i++)g.fillRect(Math.round(x+(a-x)*i/m)-offset,Math.round(y+(b-y)*i/m)-offset,n,n);
   x=a;y=b
  }
 }
 function oval(col,x,y,w,h=w){
  g.fillStyle=col;
  for(let j=-h;j<h;j++){
   const r=Math.round(w*Math.sqrt(1-((j+.5)/h)**2));
   g.fillRect(x-r,y+j,r*2,1)
  }
 }
 function poly(col,...xy){
  g.fillStyle=col;
  const ys=xy.filter((v,i)=>i%2);
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
   const ends=[];
   for(let i=0,k=xy.length-2;i<xy.length;k=i,i+=2){
    const a=xy[i+1],b=xy[k+1];
    if((a>y)!==(b>y))ends.push(Math.round(xy[i]+(xy[k]-xy[i])*(y+.5-a)/(b-a)))
   }
   ends.sort((a,b)=>a-b);
   for(let i=0;i<ends.length;i+=2)g.fillRect(ends[i],y,ends[i+1]-ends[i],1)
  }
 }
 function spark(x,y,col=milk,r=2){
  p(col,x-r,y,r*2+1,1,x,y-r,1,r*2+1)
 }
 function stone(x,y,r,base,col,deep=ink){
  poly(deep,x,y-r-2,x+r+2,y,x,y+r+2,x-r-2,y);
  poly(base,x,y-r-1,x+r+1,y,x,y+r+1,x-r-1,y);
  poly(col,x,y-r-1,x+1,y,x,y+r-1,x-r,y);
  p(milk,x-1,y-r+1,2,2)
 }
 function boot(x,dy,col,buckle){
  p(ink,x,27,7,7+dy,x+4,31+dy,5,3);
  p(col,x+1,28,5,5+dy,x+3,31+dy,5,2);
  p(buckle,x+1,29+dy,5,1,x+5,31+dy,2,1)
 }
 if(id===0){
  // A heavy drop of dew with two tender leaves. It flattens and leans
  // forward before jumping. The cheek spines flare when it prepares to spit.
  const y=wind?22+step:18+step,h=33-y;
  p('#105363',6,29,24,5,3,28,30,4);
  oval('#12556a',18,y+4,14+u,h-3);
  oval('#19895f',18,y+3,13+u,h-4);
  oval('#6aca4a',19,y+1,12+u,h-4);
  oval('#acf35d',17,y-1,10+u,h-5);
  p('#ddff91',11,y-h+7,9,3,8,y-h+10,5,2);
  p(milk,9,y-h+9,4,3,6,y-h+12,2,1);
  p('#59bf58',5,29,5,2,13,31,6,1,28,27,3,3);
  const t=Math.max(7,y-h+5);
  lift(wind?-2:0,t,()=>{
   line('#174448',3,18,3,17,-2,17-step,-5);
   poly('#175744',17,0,10,0,6,-7,12,-6,17,-3);
   poly('#71d353',15,-1,10,-2,6,-7,12,-5);
   poly('#246844',17,-1,21,-7,29,-7,25,0,18,1);
   poly('#bbf05c',18,-1,21,-7,29,-7,24,-4);
   p('#fff493',21,-6,5,1);
   oval('#c04451',18,-1,3);p('#ff6762',16,-3,4,3);p(milk,16,-3,2,2)
  });
  if(wind){
   poly('#22634b',6,29,1,23,8,25,10,28);poly(pale,8,28,2,24,7,25);
   p(ink,14,y-2,6,3,17,y,3,3,26,y-1,5,3,26,y+1,3,2);
   p('#f84038',16,y-1,3,2,27,y,2,2);
   oval(ink,23,y+4,4,3);p('#ff8352',21,y+4,4,2);p(milk,21,y+1,2,2,24,y+1,2,2);
   p('#ffae68',10,y+3,5,2,30,y+3,3,2)
  }else{
   p(ink,13,y,4,6,24,y,4,6,18,y+5,2,1,21,y+5,2,1,20,y+6,1,1);
   p(milk,14,y,2,2,25,y,2,2);p('#b2f551',14,y+4,2,1,25,y+4,2,1);
   p('#ffad73',9,y+5,3,2,28,y+5,3,2)
  }
 }else if(id===1){
  // Bone bowman. The string pulls all the way to the near cheek.
  const bone='#ffebbd',tarnish='#b88764',cloak='#bd3148',leather='#78424a';
  boot(8,-step,leather,gold);boot(18,step,leather,gold);
  poly('#782639',11,17,22,20,24,30,14,28,4,31);
  p(cloak,8,20,5,8,5,26+step,4,3);p('#ff6a52',4,25+step,5,2);
  for(let i=0;i<2;i++){
   line('#dc8a45',2,9+i*2,24,3+i*2,13-i*4);
   p('#63dcc2',1+i*2,10-i*4,3,6,3+i*2,13-i*4,3,3)
  }
  p('#381e3c',4,19,8,10,2,18,9,5);p(leather,5,19,6,8);p(gold,3,18,7,2);
  p(ink,10,19,13,10);p(bone,12,22,8,1,12,25,8,1,16,21,2,7);
  p('#aa673e',11,27,11,2);p(gold,15,27,4,2);
  lift(-u,Math.abs(step),()=>{
   oval('#8f6a67',15,11,11,9);oval(bone,15,10,10,8);
   p(bone,10,13,13,6,12,16,9,5);p(milk,9,4,10,3,6,7,6,4);
   line(tarnish,1,17,2,15,5,17,6,15,8);
   oval(ink,13,12,4,4);oval(ink,22,12,3,4);
   p(wind?'#ff6733':red,12,11,4,3,21,11,3,3);p(milk,13,11,2,1,22,11,1,1);
   p('#89535e',17,15,2,2,14,18,1,3,18,18,1,3);
   if(wind){line('#a97058',2,9,8,15,10);line('#a97058',2,21,10,24,8)}
   p('#8e2144',7,18,15,4,10,20,7,4);p('#f44145',7,18,14,2,11,20,6,2);
   p('#ff9564',9,18,6,1)
  });
  const x=wind?30:31,y=wind?18:22+step,n=wind?10:19;
  line(tarnish,4,18,21,x-2,y);line(bone,2,19,21,x-2,y);
  line('#d1ecfe',1,x-5,y-10,n,y,x-5,y+10);
  line('#68243f',4,x-4,y-11,x-1,y-7,x+1,y-3,x+1,y+3,x-1,y+7,x-6,y+11);
  line('#e28e3e',2,x-4,y-11,x-1,y-7,x+1,y-3,x+1,y+3,x-1,y+7,x-6,y+11);
  line(light,1,x-4,y-11,x,y-7,x+2,y-3);
  p(ink,n,y-1,33-n,3);p(gold,n,y,33-n,1);
  poly(wind?milk:'#9ed2e8',30,y-3,36,y,30,y+3);
  p('#72f6e2',n-2,y-2,4,2,n-2,y+1,4,2);
  line(tarnish,4,10,22,n,y+1);p(bone,n-2,y,4,3,x-3,y+1,4,3);
  if(wind)spark(32,y,pale,3)
 }else if(id===2){
  const violet='#633b9e',berry='#a94ab9',edgeLight='#f690d0',plum='#341e57';
  const y=wind?18+step:17+step;
  pair(()=>{
   const top=wind?4+step:9+step*6;
   poly(plum,13,y,8,top+3,0,top,1,top+13,5,top+11,9,top+15,13,y+8);
   poly(berry,12,y,7,top+4,1,top+1,3,top+10,6,top+9,10,y+5);
   line(violet,2,9,y,6,top+5,4,top+9);
   line(wind?milk:edgeLight,2,1,top,7,top+3,12,y);
   poly('#8b4abe',1,top,4,top-3,4,top+2);
   if(wind)line(pink,2,4,9,6,16,11,24)
  });
  lift(1,y,()=>{
   oval(plum,18,4,10,9);oval(violet,18,2,10,8);
   pair(()=>{
    poly(plum,11,3,8,-11,15,-7,17,-2);poly('#ad6aed',11,0,9,-10,15,-5);
    poly('#f283b4',12,0,11,-7,14,-4)
   });
   p('#bf85fc',14,-5,9,2,11,-3,4,2);
   oval(ink,18,4,9,6);
   p(eye,12,1,5,3,21,1,4,3);p(milk,14,1,2,2,22,1,2,2);
   p('#ef6e8d',17,4,4,2);
   if(wind){oval(ink,19,8,6,5);oval('#c13358',19,10,4,3)}
   for(const x of [14,21])poly(milk,x,6,x+3,6,x+1,wind?12:10);
   stone(18,-3,2,'#ff425b',gold)
  })
 }else if(id===3){
  // The spore keeper carries a forked vine crook. Three buds open over it.
  const leaf='#3ebc79',lime='#b7ff73',wine='#82274a',cap='#e9404d';
  boot(9,step,'#81505d','#ffeac5');boot(17,-step,'#81505d','#ffeac5');
  poly('#1a4150',8,20,21,17,26,32,14,30,4,32);
  poly('#328462',9,21,20,21,24,30,13,28,6,30);
  p(leaf,8,24,4,4,13,21,6,7,18,27,3,3);
  p('#a4ea58',9,23,3,2,16,24,2,4,20,28,2,2);
  lift(-u,Math.abs(step),()=>{
   oval('#ae613a',16,15,14,6);oval('#ffd69a',16,15,13,5);
   for(let i=0;i<5;i++)line('#c58247',1,10+i*3,13,6+i*5,18);
   oval(ink,16,18,9,7);
   p(light,13,17,3,5,20,17,3,5);p(milk,13,17,2,2,20,17,2,2);
   oval(wine,16,12,14,5);oval(wine,16,9,10,8);oval(cap,16,9,9,7);
   p(cap,5,9,22,5,3,11,25,3);p('#ff7061',9,5,12,3,6,8,7,3,4,11,4,2);
   oval('#ffdd95',12,7,4,3);oval('#ffcd9c',21,10,3,2);
   p(milk,10,5,5,2,19,9,4,1,6,11,3,2,18,3,3,2);
   p('#fd9b56',8,15,14,1);
   stone(16,24,2,'#f88045',gold)
  });
  const x=wind?28:30,y=wind?9:17+step;
  line('#5b2a3f',4,27,32-u*3,x,y+5,x-3,y+2,x-2,y-1);
  line('#ac7141',2,27,31-u*3,x,y+5,x-3,y+2,x-2,y-1);
  line('#2c835e',3,x-2,y+11,x+3,y+8,x+4,y+4);
  line(lime,1,x-2,y+10,x+3,y+8,x+4,y+3);
  poly(leaf,x-1,y+5,x+5,y+1,x+4,y+5,x,y+7);
  oval('#287368',x,y,4+u);oval(leaf,x,y,3+u);
  oval(lime,x,y,2+u);p(milk,x-2,y-2,3,3);
  if(wind){
   for(const [a,b] of [[22,4],[29,1],[34,5]])spark(a,b,milk,1);
   line(leaf,2,28,19,23,16,23,11,19,9);p(lime,19,8,3,2)
  }
  p('#c9835e',23,y+6,6,4);p(milk,24,y+6,4,2)
 }else if(id===4){
  // Obsidian plates cap each segment. The tail loads up like a spring.
  const rust='#952440',lava='#fc532d',ore='#3a2b45';
  const tail=wind?9:20+step*3;
  line(rust,9,6,tail,7,25,24,26);line(lava,6,6,tail,7,25,24,26);
  poly('#f23c24',3,tail+2,2,tail-6,5,tail-4,7,tail-8,10,tail);
  poly(gold,4,tail,3,tail-4,6,tail-2,8,tail-5,9,tail+2);
  for(let i=0;i<3;i++){
   const x=6+i*6,y=24+step*(i%2?1:-1)-(wind?6-i*3:0);
   oval(ore,x,y,6,7);oval(rust,x+2,y,5,7);
   oval(lava,x+3,y,3,6);p(gold,x+1,y-4,2,6);
   poly(ore,x-6,y,x-5,y-6,x-1,y-10,x+3,y-6,x+2,y-2);
   p('#cd7d80',x-4,y-5,4,2,x-5,y-3,2,2);p('#ff6c2d',x-4,y+1,4,3);p(gold,x-3,y+1,2,1);
   p(ink,x-2,y+4,5,5);p('#ba5364',x,y+6,4,2)
  }
  const cy=wind?23+step:21+step;
  lift(0,cy,()=>{
   oval('#481b39',24,1,10,10);
   oval(lava,24,1,9,9);oval(gold,25,2,8,6);
   poly(ore,13,0,15,-7,14,-12,20,-10,24,-14,29,-9,31,-6,34,-5,32,0,27,-1,25,1);
   poly('#80516b',15,-3,19,-9,25,-10,31,-6,26,-6,23,-3);
   p('#d68a7e',17,-7,4,2,21,-9,3,2);
   poly(lava,24,-2,21,-8,25,-6,27,-15,30,-6,29,-2);p(light,25,-6,3,4);
   p(ink,19,-2,7,5,28,-2,5,5);p(eye,21,-1,4,3,29,-1,3,3);p(milk,23,-1,2,1,30,-1,2,1);
   oval(ink,27,5,6,2+u);p(lava,25,5+u,5,2);
   for(const x of [21,30]){
    poly('#7b4453',x-2,6,x,9,x+5,4-u*2,x+2,7);
    poly(milk,x-1,5,x+1,8,x+5,3-u*2,x+2,5)
   }
   if(wind)spark(29,5,pale,2)
  })
 }else if(id===5){
  const brass='#b54c2e',orange='#ff9324',shade='#40223a';
  boot(9,step,'#723d38','#d99663');boot(18,-step,'#723d38','#d99663');
  // A satchel and a bundle of charges sit behind the raised throwing arm.
  p('#6f3544',2,18,8,12,5,23,11,8);p('#c77747',3,19,6,8);p(gold,2,22,9,3);
  for(const x of [3,7]){p('#832544',x,14,3,9);p('#ff5455',x,14,2,6);p(milk,x,15,1,3)}
  p('#2a2640',8,14,17,15);p('#493552',9,20,15,7);
  p(brass,11,22,3,8,19,21,3,8);p('#d99663',8,26,16,3,11,22,2,4,19,21,2,5);
  p(ink,13,25,6,5);p(gold,14,26,4,3);
  lift(wind?-3:0,Math.abs(step),()=>{
   oval(shade,16,17,11,8);p(ink,8,13,17,9);p('#a75b40',10,22,13,3);
   p(light,11,16,4,4,19,16,4,4);p(milk,12,16,2,2,20,16,2,2);
   p('#f8b776',15,20,5,2);p('#7e4545',16,22,3,2);
   oval(brass,16,11,11,10);oval(orange,16,10,10,8);
   p('#ffcc38',8,6,6,3,11,4,7,3,14,2,6,2);
   p(brass,3,11,26,5);p(gold,3,11,25,3);p(pale,4,11,13,1);
   oval('#6d3940',18,9,6);oval('#394461',18,9,5);
   oval('#7ee7ff',18,9,4);p(milk,16,6,4,5,15,7,3,2);p(ice,20,8,2,3);
   if(wind)spark(18,9,milk,5)
  });
  const x=wind?29:28,b=wind?14+step:25+step;
  line('#8a4e3b',5,21,23,x-1,b+3);line('#ffd089',3,21,22,x-1,b+3);
  line('#c86132',2,x-1,b-6,x+1,b-10,x+3,b-9);
  p('#614055',x-3,b-8,6,4);p(gold,x-2,b-8,4,2);
  oval(ink,x,b,7,7);oval('#394665',x,b,6,6);
  oval('#182340',x+1,b+1,5,5);p('#afcaef',x-4,b-4,4,2,x-5,b-2,2,2);
  p('#e73345',x-4,b+1,9,2);
  if(wind)stone(x,b,3,'#1475c8',ice);else p('#ffbb63',x-3,b+1,4,1);
  oval('#f75029',x+2,b-9,2+u);spark(x+2,b-9,light,2+u);
  p('#ecaa6d',x-6,b+3,6,3);p('#ffdb9c',x-6,b+3,4,1)
 }else if(id===6){
  // Floating cinder. The flame stretches into a radial sun when it winds up.
  const fire='#f64122',amber='#ff9526',base='#a42338';
  const y=wind?18:21+step;
  if(wind)for(let i=0;i<8;i++){
   const a=i*Math.PI/4,s=Math.sin(a),t=Math.cos(a);
   const pt=(d,w)=>[Math.round(18+t*d-s*w),Math.round(y+s*d+t*w)];
   poly(fire,...pt(8,-6),...pt(18,0),...pt(8,6));poly(gold,...pt(8,-3),...pt(16,0),...pt(8,3))
  }
  poly(fire,6,y,6,10,12,15,14,8,22+step,1,20,10,25,13,28,7,30,y);
  poly(amber,10,y,10,13,15,17,16,10,20+step,5,19,13,24,16,27,12,28,y);
  oval(base,18,y+1,11,10);oval(fire,18,y,11,10);
  oval(amber,18,y,10,9);oval(gold,18,y-1,9,8);
  poly(pale,11,y,15,y-5,16,y-11,21,y-5,23,y-8,26,y+1);
  oval('#63233e',19,y,8,5);oval(ink,19,y,7,4);
  p(wind?milk:'#ff9047',14,y-2,3,4,22,y-2,3,4);p(milk,15,y-2,2,2,23,y-2,2,2);
  pair(side=>{
   const a=wind?7:4,b=wind?y-10+step*side:y-1+step*side*3;
   oval(base,a,b,3,4);oval(fire,a,b-1,3);p(light,a-1,b-3,2,4);
   line('#ad263e',3,10,y+6,14,y+9,18,y+10);line(gold,1,9,y+5,14,y+8,18,y+9)
  });
  stone(18,y+8,3,fire,light)
 }else if(id===7){
  // Asymmetric basalt draugr. A full slab seals the front before impact.
  const rock='#493c57',ore='#896079',rim='#d6a999',lava='#ff552c';
  boot(8,-step,rock,lava);boot(19,step,rock,lava);
  p(ink,6,13,21,16,10,4,16,18,8,8,20,9);p(rock,8,14,18,14,11,5,14,14);
  poly(ore,8,11,11,4,17,2,24,5,26,11);
  p(rim,12,5,7,2,9,9,6,2);
  p(ink,9,10,18,7,14,15,10,5);p(lava,11,11,7,4,20,11,6,4);p(light,13,12,5,2,20,12,4,2);
  p(ore,15,17,7,2,12,19,12,3);p(lava,15,21,6,5);p(gold,17,20,2,5);
  line('#ba6c70',1,19,4,17,6,19,7,18,9);p(lava,22,6,2,3);
  // Hammer arm rises.
  lift(0,wind?-9:step,()=>{
   p(ink,2,14,10,14,0,15,12,8);p(ore,3,15,7,10,1,16,9,5);
   p(rock,5,16,3,8);p(rim,2,15,8,2);p(lava,1,21,10,2);p(gold,2,21,6,1);
   p(ink,2,24,9,6);p(rock,3,25,7,4);p('#b97973',3,26,2,2,6,26,2,2)
  });
  lift(wind?-4:0,wind?-3:-step,()=>{
   poly(ink,22,12,28,10,35,14,35,29,30,33,22,30);
   poly(ore,23,13,28,11,34,15,34,28,30,31,23,29);
   poly(rock,25,16,29,13,33,15,33,26,30,30,25,27);
   line(rim,2,23,14,28,12,34,15);line('#3f324e',1,24,15,25,28,30,31);
   line(lava,3,24,18,29,21,33,18);line(light,1,24,18,29,21,33,18);
   line(lava,2,29,21,29,26,31,28);p(light,29,21,1,5);
   p(wind?milk:rim,26,24,2,2,31,22,2,2)
  })
 }else if(id===8){
  // The bramble lord wears a rose beetle's carapace. Thorns fan outward
  // with the shoulder plates; the horns dip into the charge.
  const bark='#472338',thorn='#951a46',rose='#f33557',leaf='#3a9954',moss='#174951',shoot='#b3eb52';
  pair(s=>{
   const y=s*step;
   line(bark,7,18,30,16,35,11,39+y);line('#904b42',4,18,30,16,35,11,39+y);
   p('#e29955',9,37+y,4,2,14,38+y,3,2);
   line(moss,6,19,26,10,27,6,19-u*5);line(leaf,3,18,25,10,26,6,18-u*5);
   for(let j=0;j<3;j++){
    const x=4+j*5,z=wind?9-j*2:18-j*2;
    poly(thorn,x-4,z-4,x+5,z+1,x+5,z+10);
    poly(rose,x-4,z-4,x+4,z+3,x+2,z+6);
    line(pink,1,x-3,z-3,x+1,z+3)
   }
  });
  oval(bark,22,28,13,11);
  pair(()=>{
   poly(moss,22,28,9,20,14,34,22,38);
   poly(leaf,21,29,10,21,16,32,21,36);
   line(shoot,2,10,22,16,30,21,33);
   line(gold,2,12,28,16,34,21,36)
  });
  stone(22,32,4,rose,light);
  lift(1,u+Math.abs(step),()=>{
   pair(()=>{
    line(bark,6,17,16,9,10,5,4);line('#af5742',4,17,15,10,10,5,3);
    line(gold,2,15,13,9,9,5,2);p(pale,4,1,2,3);
    poly(thorn,6,9,5,5,13,6,11,11);poly(rose,7,7,6,6,12,6,12,8)
   });
   oval(ink,22,19,13,11);oval(moss,22,14,11,9);
   oval(leaf,22,13,10,7);
   pair(()=>{
    poly(moss,9,13,16,9,22,17,22,21,13,19);
    poly(leaf,8,12,15,11,21,17,17,17);
    line(shoot,2,10,13,16,14,20,17);
    p(eye,14,19,6,3);p(milk,16,19,3,1);p(ink,14,19,2,1);
    poly('#bb8052',12,22,20,27,19,30,14,27);
    poly(pale,13,22,18,25,20,29,15,26);
    p(rose,11,20,2,4)
   });
   line(shoot,2,16,9,21,5,26,7);
   poly(rose,17,9,22,0,27,8,23,16,21,16);poly(pink,18,9,22,1,22,12);
   p(light,20,7,3,4)
  });
  pair(s=>{
   const y=wind?19+s*step:29+s*step;
   oval(bark,7,y,7,9);oval(moss,7,y-1,7,7);oval(leaf,7,y-3,6,5);
   poly(shoot,2,y-4,6,y-10,9,y-5,6,y-2);
   poly(rose,2,y,1,y-9,5,y-4,6,y);p(pink,2,y-7,2,3);
   p('#8a433f',3,y+2,9,4);p('#d99244',3,y+2,8,1,4,y+4,2,3,8,y+4,2,3);
   if(wind)spark(7,y-5,pale)
  })
 }else if(id===9){
  // A folded hat, three lightning cards and a crescent staff.
  const deep='#352058',mid='#6741b6',bright='#b568fa',silk='#ed60b9';
  const y=wind?-2:step;
  poly(deep,12,20,24,20,34,40,26,37,21,43,14,38,4,41,8,34);
  poly(mid,12,23,20,26,15,36,6,39);poly(mid,23,25,30,37,24,35,21,41,17,37);
  line(bright,2,13,29,9,35,6,36);line(silk,2,21,30,21,38);
  lift(0,y,()=>{
   oval(deep,19,22,12,10);oval(ink,19,22,10,8);p('#271447',13,18,15,4);
   p(wind?milk:ice,15,21,3,5,23,21,3,5);p(milk,15,21,2,2,23,21,2,2);
   line(silk,3,9,26,17,29,26,28,29,25);line(gold,1,11,28,18,31,25,29);
   stone(19,30,3,'#148bbf',ice);
   // Lightning-shaped slouch to the back.
   poly(deep,5,18,13,10,8,5,23,3,30,17,33,19,21,22);
   poly(mid,9,16,16,10,9,5,23,5,29,17);
   poly(bright,13,9,9,5,21,4,24,8,18,7);
   line(gold,2,11,12,20,15,28,12);
   poly(deep,2,19,11,13,30,14,35,19,27,20,19,19,10,21);
   line(bright,2,3,18,12,15,28,16,33,18);
   stone(22,14,3,silk,pink);
   line(gold,1,9,5,5,8,5,12);p(ice,4,11,3,4)
  });
  for(let i=0;i<3;i++){
   const x=wind?[4,9,15][i]:[4,8,12][i],cy=wind?[23,29,35][i]+step:[33,31,34][i]+step;
   lift(x,cy,()=>{
    p('#340f46',-3,-5,7,11);p(wind?milk:gold,-2,-4,5,9);p('#8d2c98',-1,-3,3,7);
    line(ice,1,1,-2,-1,0,1,0,-1,2)
   })
  }
  const v=wind?10+step:20+step;
  line('#783753',4,35,39-u*3,35,v+4);line(gold,2,35,39-u*3,35,v+4);
  line(mid,6,25,27,33,v+8);p('#eac9f9',32,v+6,5,4);
  oval('#522070',36,v,7,8);oval(gold,36,v,6,7);oval(deep,38,v-2,5,6);
  stone(37,v-1,wind?4:3,'#109dd7',wind?milk:ice);
  if(wind){spark(37,v-1,ice,5);spark(31,v-6,milk)}
 }else if(id===10){
  const iron='#452341',steel='#834454',copper='#db7131',flame='#ff4827',rim='#ffda67';
  pair(s=>{
   const y=s*step;
   p(ink,12,29,9,12+y,9,36+y,10,6);
   p(steel,13,30,7,9+y,10,37+y,9,4);p(copper,12,33,8,3,10,38+y,4,2);p(rim,12,33,6,1)
  });
  p(ink,10,15,23,20);p(steel,11,22,20,12);p(iron,14,23,16,9);
  line(copper,3,11,24,21,31,32,24);line(rim,1,11,23,22,30,32,23);
  stone(21,30,4,flame,light);
  lift(-u,Math.abs(step),()=>{
   poly('#b12135',9,9,11,3,17,5,19,0,23,3,27,1,28,7,22,16,20,19);
   poly(flame,11,6,15,7,19,2,23,6,26,3,24,12,18,15);
   poly(gold,17,6,19,3,22,9,19,13);
   oval(iron,22,17,12,11);oval(steel,22,16,11,10);
   p('#ba6d67',15,10,12,4,12,13,8,3);p('#f6aa62',15,10,8,2);
   pair(()=>{
    poly(iron,10,17,5,5,11,8,17,14);
    poly(gold,10,16,6,6,11,9,14,14);
    line(pale,1,7,7,10,11,11,14)
   });
   p(ink,11,15,21,9);p(flame,13,17,8,4,24,17,7,4);
   p(eye,13,17,7,3,24,17,7,3);p(milk,16,17,4,1,24,17,4,1);
   poly(copper,20,8,24,8,24,16,23,26,21,24,20,15);
   p(gold,20,9,3,11);p(pale,20,9,1,8);p(ink,16,22,2,4,26,22,2,4);
   p(flame,17,23,1,3,26,23,1,3)
  });
  // Split head warhammer and a kite shield.
  const t=wind?7+step:23+step;
  line(iron,5,9,37-u*4,7,t);line(copper,2,9,36-u*4,7,t);
  p(ink,0,t-4,14,11,1,t-6,4,15,10,t-6,5,15);
  p(steel,0,t-3,13,9,1,t-5,3,13,10,t-5,4,13);
  p(copper,0,t-3,14,2,2,t-5,2,13,10,t-5,2,13);p(rim,1,t-4,12,2);
  p(flame,5,t-1,4,6);p(light,6,t,2,4);p(iron,5,26-u*3,7,6);p(gold,6,27-u*3,4,2);
  lift(wind?-3:0,wind?1:-step+1,()=>{
   poly(ink,26,19,35,15,43,19,43,32,35,41,26,32);
   poly(copper,27,20,35,16,42,20,42,31,35,39,27,31);
   poly(iron,29,21,35,18,40,21,40,30,35,36,29,30);
   line(rim,2,27,20,35,16,42,20);line(gold,1,27,20,27,30,35,38);
   poly(flame,30,29,31,23,34,26,36,20,39,26,38,31,35,34);
   poly(light,32,29,35,26,37,30,35,33);p(milk,34,29,2,2)
  })
 }else if(id===11){
  // The tree king's canopy turns to autumn after the roots are broken.
  // The fallen crown's gold outline stays legible in either season.
  const bark='#46233a',wood='#7c4141',face='#bf723c',amber='#ffb354';
  const deep=awake?'#6d253f':'#123c44',low=awake?'#af3136':'#126755',mid=awake?'#f15531':'#43a94f',hi=awake?'#ffb43f':'#abd940',glint=awake?pale:'#e7fe7d';
  const aura=awake?'#ff3e32':'#65ed9e';
  function crownLeaf(x,y,r){
   oval(deep,x,y+2,r,r-1);
   oval(low,x,y,r,r-1);
   oval(mid,x-1,y-2,r-2,r-2);
   p(hi,x-4,y-r,6,3,x-6,y-r+2,4,4);p(glint,x-4,y-r,4,1)
  }
  pair(s=>{
   const v=s*step;
   for(const [x,y] of [[7,58],[14,61],[22,62]]){
    const a=x<15?1:-1;
    line(bark,6,25,43,x+6,53+a*v,x+3,y-2+a*v,x,y-2+a*v);
    line(wood,4,25,44,x+6,53+a*v,x+4,y-3+a*v,x,y-3+a*v);
    line(face,2,22,45,x+5,52+a*v,x+3,y-4+a*v,x-2,y-4+a*v)
   }
   line(deep,6,27,50,20,53,12,49,11,36);
   line(mid,3,27,50,20,52,12,47,12,37);
   poly(hi,17,51,14,44,20,46,20,51)
  });
  oval(bark,32,37,20,20);oval(wood,32,33,19,18);
  pair(()=>{
   for(let j=0;j<3;j++){
    const x=15+j*5;
    poly(bark,x,32,x+5,34,x+7,48,x+5,55+j,x+3,50);
    line(wood,3,x+1,34,x+4,45,x+5,52+j);
    line(face,1,x+2,34,x+3,43,x+5,50+j)
   }
  });
  // Mouth and the sap crystal glimmer inside the long beard.
  poly(bark,15,35,32,38,49,35,43,45,34,50,27,48,19,41);
  poly(ink,17,35,30,39,47,35,42,43,33,47,26,45,21,41);
  poly('#df3254',24,42,31,44,39,42,34,46,30,46);p(amber,29,43,6,2);
  for(const [x,y] of [[21,36],[26,38],[35,38],[40,36]])poly('#fff1b7',x,y,x+3,y+1,x+1,y+5);
  stone(32,53,6,awake?'#e3282b':'#1d9974',wind?milk:aura);
  line(amber,1,28,54,31,58,36,53);p(milk,30,50,2,3);
  pair(()=>{
   oval(ink,24,31,9,7);oval('#c73841',24,31,5,5);oval(eye,24,31,4,4);
   p(milk,23,29,3,3);p(ink,23,32,2,2);
   poly(face,13,26,17,22,31,27,31,31,22,28,17,29);
   line(amber,2,16,25,21,25,29,29);line(wood,2,16,34,19,37,26,39);
   line(face,3,21,38,27,36,31,37);p(amber,25,35,5,1)
  });
  p(bark,30,25,4,11);p(face,31,26,2,9);
  pair(s=>{
   // Antlers bend out of the canopy, separate from the roots below.
   const v=s*step+u;
   line(bark,7,19,23,10,17,7,9-v);
   line(wood,5,17,22,10,17,7,9-v);
   line(face,3,18,20,10,16,7,8-v,8,4-v);
   line(face,3,9,15,4,14,2,10-v);line(amber,1,3,10-v,5,13,9,14);
   p(hi,3,4-v,3,4,8,5-v,1,3);p(glint,3,4-v,2,2);
   line(deep,2,5,14,5,27);p(mid,5,20,3,5);p(hi,5,25,1,3);
   crownLeaf(13,22-u,8);crownLeaf(17,14-u,7);crownLeaf(23,17-u,9);crownLeaf(26,11-u,7);
   poly(low,16,22-u,21,20-u,20,26-u,17,29-u);
   p(hi,16,22-u,4,2);
   // Small red berries break up the leaf clusters.
   oval('#9f2849',14,19-u,3);p('#ff526b',12,17-u,4,3);p(milk,12,17-u,2,2)
  });
  crownLeaf(32,17-u,10);
  poly('#8e4236',19,5,27,9,32,1,37,9,45,5,41,17,23,17);
  poly(gold,20,5,28,10,32,1,36,10,44,5,40,15,24,15);
  line(pale,2,21,6,28,10,32,2,36,10,43,6);
  p(amber,24,14,16,4);p(pale,24,14,16,1);stone(32,14,5,red,light);
  line(deep,3,26,20,32,24,38,20);line(hi,1,26,19,32,22,38,19);
  pair(s=>{
   const y=wind?30+step*s:44+2*step*s;
   line(bark,8,16,36,10,y);line(wood,5,16,34,10,y);
   oval(bark,8,y,8,12);oval(wood,8,y,7,10);
   for(const x of [3,7,11]){
    p(bark,x,y+1,4,11);p(face,x,y+2,3,8);p('#ffd184',x,y+6,2,4)
   }
   crownLeaf(8,y-7,7);
   if(wind){stone(8,y,5,'#be3546',aura);spark(8,y,milk,4)}
   else{p(mid,1,y-2,13,3);p(hi,1,y-2,8,1)}
  })
 }else if(id===12){
  // A bull carries a roaring kiln in its jaw. On the second phase the
  // vents open, the horns burn white and the overpressure turns blue.
  const base='#382036',ore='#58415d',steel='#856478',rim='#c79488';
  const coal=awake?'#5826bd':'#a52832',fire=awake?'#3e80ff':'#fc5223',hot=awake?ice:'#ffbc32',glint=awake?milk:pale;
  function flare(x,y,i){
   const h=i+step;
   poly(coal,x-5,y,x-7,y-h+3,x-3,y-h+6,x-1,y-h-4,x+3,y-h+4,x+6,y-h-1,x+4,y+1);
   poly(fire,x-4,y,x-5,y-h+6,x-2,y-h+8,x,y-h-1,x+2,y-h+6,x+5,y-h+3,x+3,y+1);
   poly(hot,x-3,y,x-3,y-h+9,x+1,y-h+4,x+3,y+1)
  }
  pair(s=>{
   const y=step*s;
   p(ink,12,36,16,23,9,54+y,18,8);
   p(ore,13,38,13,19,10,55+y,15,6);p(steel,14,48,8,10,11,55+y,9,4);
   p(rim,11,55+y,8,2);p(base,14,58+y,2,4,20,58+y,2,4);
   p(fire,12,50+y,14,3);p(hot,12,50+y,10,1);
   const ty=wind?15:17+s*step;
   flare(12,ty,wind?10:8);
   p(ink,6,ty,12,18,4,ty-1,16,6);
   p(steel,7,ty+2,10,14);p(rim,5,ty,14,3);p(milk,6,ty,7,1);
   for(const i of [6,10])p(fire,8,ty+i,8,2)
  });
  oval(ink,32,32,24,23);oval(base,32,33,22,21);
  pair(s=>{
   const v=s*step-(wind?8:0);
   p(ink,1,31+v,15,20,3,46+v,12,8);
   p(ore,2,32+v,12,18);p(steel,3,31+v,7,12);
   for(let i=0;i<3;i++){
    p(base,3+i*4,44+v,4,9);p(steel,3+i*4,46+v,3,6);p(rim,3+i*4,49+v,2,3)
   }
   p(ink,0,34+v,17,10);p(coal,1,36+v,15,6);p(fire,1,36+v,13,4);p(hot,1,36+v,10,2);
   poly(base,0,34+v,3,24+v,9,20+v,21,25+v,19,34+v);
   poly(steel,1,31+v,4,25+v,11,22+v,18,26+v,16,31+v);
   line(rim,2,2,30+v,5,25+v,10,23+v,16,26+v);
   p(gold,4,29+v,3,3,12,29+v,3,3)
  });
  lift(0,wind?4:Math.abs(step),()=>{
   oval(ink,32,27,19,19);oval(ore,32,25,18,17);
   poly(steel,14,21,20,12,27,7,37,7,44,12,50,21,40,19,32,24,25,19);
   pair(()=>{
    line(rim,2,18,18,24,12,28,11);
    // Curved iron horns are deliberately broader than the arms.
    poly(base,23,19,14,19,5,13,1,1,15,9,22,9,28,15);
    poly(fire,22,17,14,16,6,11,2,2,15,10,21,10,26,14);
    poly(hot,22,15,14,13,6,9,2,2,15,10,21,10);
    line(glint,2,3,3,11,9,18,11);
    p(ink,15,21,15,10);p(coal,16,22,13,7);p(fire,18,23,11,5);p(hot,20,24,9,3);
    p(milk,24,24,4,2);
    line(base,4,14,18,23,19,30,22);line(rim,2,14,16,22,17,31,21)
   });
   poly(base,24,11,32,3,40,11,34,27,30,27);stone(32,13,6,fire,hot);
   if(wind)spark(32,12,milk,5);
   p(ink,20,31,24,16,24,44,16,5);p(coal,22,32,20,13);
   p(fire,23,33,18,11,27,44,10,3);p(hot,26,36,12,7);
   for(const x of [24,29,34,39]){
    const h=wind?4:11;
    p(base,x,33,2,h,x,44-h,2,h);p(steel,x,34,1,h-1)
   }
   if(wind)p(milk,27,37,10,4);
   p(base,21,27,22,9,24,25,16,8);p(steel,22,28,20,6,25,26,14,6);
   p(rim,23,28,18,2);p(ink,25,30,5,3,34,30,5,3);p(hot,26,31,3,1,35,31,3,1);
   pair(()=>{
    poly('#85382e',16,31,22,38,25,46,18,42);poly(gold,17,32,20,37,23,44,18,41);
    line(glint,1,17,32,19,39,22,43)
   })
  })
 }else if(id===13){
  // The eclipse priest's halo is eclipsed a second time by a black sun
  // after the ward breaks. The hands lift the stars before the cast.
  const deep='#251944',robe=awake?'#932d77':'#5942aa',silk=awake?'#ea496a':'#8869ec';
  const fringe=awake?'#ffbb77':'#b7bcff',cold=awake?'#ff69b3':'#45e3fd',hot=awake?'#ffe465':ice;
  const brass='#9c514c';
  oval(brass,32,29,25);oval(gold,32,29,24);oval('#311f58',32,29,22);
  oval(robe,32,28,21);oval(ink,32,28,19);
  // Outer broken ring, held in place by four cardinals.
  pair(s=>{
   line(fringe,2,4,27,7,17,15,9,24,5);
   const z=step*s;
   for(const [x,y] of [[11,11],[5,19],[18,5]])stone(x,y+z,2,silk,cold);
   poly(deep,12,43,19,36,26,38,31,54,19,63,20,55,8,58);
   poly(robe,16,42,23,40,29,53,21,60,22,52,12,55);
   poly(silk,19,42,23,41,26,51,19,50,15,53);
   line(fringe,1,14,55,21,52,23,54);
   p(gold,18,47,2,3,20,49,2,3)
  });
  // A bright crescent becomes the negative space between two disks.
  oval(cold,32,20,12);oval(awake?red:ice,32,20,11);
  oval(ink,32,awake?20:17,awake?10:9);
  if(awake){pair(()=>line(hot,1,18,16,21,12,24,10));spark(32,12,hot,4)}
  else spark(31,12,milk,3);
  poly(deep,20,30,44,30,44,50,32,63,20,50);
  poly(robe,21,32,43,32,41,50,32,61,23,50);
  pair(()=>{
   line(gold,3,19,35,26,43,30,57);
   line(milk,1,19,34,26,42,31,57);
   poly(fringe,14,20,25,21,29,42,23,42,12,35,16,32);
   poly(silk,15,24,24,27,25,40,16,35,18,32)
  });
  // The tall split mitre points into the eclipse.
  lift(0,-u+Math.abs(step),()=>{
   oval(deep,32,28,16,12);oval(ink,32,28,13,11);
   pair(()=>{
    poly(brass,15,13,22,17,27,9,30,20,32,22,32,28,17,24);
    poly(gold,15,13,23,18,27,10,30,22,32,22,32,26,17,23);
    line(pale,1,16,14,23,19,27,11);
    p(brass,18,24,4,10);p(gold,18,24,2,8);
    p(wind?milk:cold,24,27,4,7);p(milk,25,27,3,3);
    line(robe,2,22,34,31,38);
    p(hot,19,36,2,3)
   });
   stone(32,22,6,'#a9307b',hot);
   p(silk,30,34,4,2)
  });
  stone(32,47,8,brass,gold);stone(32,47,5,'#9034a6',cold);
  pair(s=>{
   const v=wind?26+s*step:43+2*s*step;
   line(deep,10,21,36,13,v+2,8,v);line(robe,8,21,36,13,v+2,8,v);
   line(silk,3,19,34,13,v-1,9,v-1);p(gold,10,v-3,4,11);p(pale,10,v-3,2,8);
   p(deep,2,v-3,9,8);p(fringe,3,v-2,7,6);
   p(milk,2,v-4,2,5,5,v-3,2,5,8,v-4,2,5);
   const r=wind?6:4;
   stone(7,v-10,r,silk,hot);
   if(wind)spark(7,v-10,milk,5)
  });
  if(awake)line(hot,1,30,59,32,62,34,59)
 }else if(id===14){
  // A paper star lamp with a single aperture and a loose braided tassel.
  const deep='#282359',indigo='#5147b2',azure='#5987fa',rim='#a69cff';
  const y=wind?17:18+step;
  line(gold,2,18,24,18,29,17+step*2,32);
  p('#ae467f',15+step*2,30,5,5);p(pink,16+step*2,30,3,4);
  pair(s=>{
   const t=step*s+(wind?-6:0);
   poly(deep,9,14,2,11+t,1,20+t,6,24+t,11,23);
   poly(indigo,8,15,2,12+t,3,19+t,6,23+t,10,21);
   line(rim,2,8,15,2,12+t,4,18+t);p(ice,4,16+t,2,5);
   stone(4,24+t,2,azure,wind?milk:ice)
  });
  lift(0,y,()=>{
   oval(deep,18,0,11,11);oval(indigo,18,0,10,10);oval(azure,18,0,8,9);
   p(gold,10,-9,16,3,11,7,14,3,7,-4,2,8,27,-4,2,8);
   p(pale,11,-9,12,1,12,7,10,1);p(ink,10,-5,16,11);
   p('#1d326d',11,-4,14,9);p('#403388',12,-3,12,7);
   pair(()=>{
    line(gold,1,10,-6,13,-3,13,3,10,6);
    p(ice,10,-3,2,7)
   });
   poly(wind?milk:ice,18,-7,20,-2,25,0,20,2,18,7,16,2,11,0,16,-2);
   p('#1987c6',17,-2,3,5,16,-1,5,3);p(milk,17,-1,3,2);
   if(wind){spark(18,0,pale,8);p(milk,16,-1,5,3)}
   p(gold,15,-12,6,4,17,9,2,3);
   stone(18,-12,3,azure,rim);
   if(wind)pair(()=>p(milk,8,-6,2,5,7,-5,4,1))
  })
 }else if(id===15){
  // From folded claws to two separated sickles. The lit inside edges
  // remain visible on the phone when the flanks of the body go dark.
  const hip='#203556',body='#1e9789',jade='#5ee6aa',bright='#d4ffe3',purple='#9f66f3';
  pair(s=>{
   const v=step*s;
   line(hip,4,16,24,10,26,8,32+v,6,33+v);
   line(body,2,16,23,10,25,8,31+v,6,33+v);
   p(jade,7,29+v,2,3,10,24,3,2);
   line(hip,3,16,27,14,31-v,12,33-v);p(jade,13,31-v,2,2);
   line(jade,1,15,13,10,3,6,1);p(purple,5,0,3,3)
  });
  oval(hip,18,24,6,8);oval(body,18,23,4,7);p(jade,16,22,3,6,15,26,6,2);
  lift(1,u+Math.abs(step),()=>{
   poly(hip,7,6,29,6,28,14,20,21,16,21,8,14);
   poly(body,8,6,28,6,27,13,20,19,16,19,9,13);
   poly(jade,8,6,17,4,28,6,22,11,18,16,13,10);
   p(bright,13,5,7,2);
   pair(()=>{
    poly(ink,7,6,16,11,16,16,10,14);
    p(eye,10,10,4,3);p(milk,10,10,2,2);
    poly(bright,13,15,17,16,16,20)
   });
   stone(18,8,2,purple,light)
  });
  pair(s=>{
   const v=step*s;
   line(hip,5,15,21,7,22+v,4,26+v);line(body,3,15,21,7,22+v,4,26+v);
   if(wind){
    poly('#52338c',7,27,1,21,1,10,6,3,4,14,9,20);
    poly(purple,6,25,2,20,1,10,6,3,4,14,8,20);
    line(ice,2,5,5,3,12,4,17,8,22);
    line(milk,1,6,4,4,11,5,15,8,20);
    spark(4,12+v,milk,3)
   }else{
    poly('#5c3ca4',3,21+v,8,20+v,13,26+v,17,29+v,10,28+v,5,26+v);
    poly(purple,4,21+v,8,21+v,13,26+v,17,29+v,9,27+v);
    line(ice,2,6,21+v,11,25+v,16,28+v);line(milk,1,6,20+v,11,24+v,16,28+v)
   }
   p(jade,4,23+v,3,3)
  })
 }else if(id===16){
  // The ranger should read as a sniper at the smallest zoom. Raising the
  // long barrel reveals the hot muzzle and a second red lens.
  const cloak='#30255b',blue='#5451a0',veil='#9375e3',metal='#7182a6',trim='#bfd1ff';
  boot(8,-step,cloak,veil);boot(17,step,cloak,veil);
  poly(cloak,8,14,18,12,23,25,13,27,3,32,6,24,1,25);
  poly(blue,9,14,15,16,12,25,5,29,9,21,2,24);
  line(veil,2,8,16,7,21,2,24);p(ink,10,20,12,10);p(gold,11,26,11,2);
  lift(-u,Math.abs(step),()=>{
   poly(cloak,3,2,12,6,19,4,22,0,23,10,26,16,21,22,8,20,5,14);
   poly(blue,4,3,12,7,17,5,21,2,21,10,24,14,12,12,6,17);
   line(veil,2,5,5,11,8,20,5);p('#c899ff',4,3,2,4,8,6,4,2);
   oval(ink,17,16,8,6);p(ink,12,12,12,4);
   poly('#e8e2fe',8,9,16,12,23,8,21,12,16,15,12,13);
   p(gold,15,13,3,4);p(ice,20,13,3,3);
   oval('#663566',11,14,5);oval('#b31e53',11,14,4);oval(red,11,14,3);
   p(pink,9,12,4,2);p(milk,10,12,2,2);
   if(wind)spark(11,14,pale,5);
   line('#8b294d',4,6,19,13,21,19,20);line(red,2,6,17,11,20,18,19)
  });
  lift(0,wind?-5:step,()=>{
   p(ink,6,21,28,6,10,20,11,8,31,19,5,10);
   p(metal,6,22,24,3,11,21,10,5,32,20,3,8);
   p(trim,11,21,10,2,21,22,10,1,32,20,2,2);
   p(cloak,15,23,13,2,31,23,5,3);p(wind?milk:red,16,23,6,1,32,23,4,2);
   p(ink,18,16,10,5,25,15,4,7);p(metal,19,17,8,3,25,16,3,5);
   p(red,26,16,2,5);p(pink,26,17,1,2);p(gold,10,25,3,3,19,26,4,2);
   if(wind)spark(33,24,pale,2)
  })
 }else if(id===17){
  // A transparent jelly bell pulls its star mines up the trailing tendrils.
  const navy='#322266',blue='#5461c3',lilac='#b47bff',blush='#ff8be0';
  pair(s=>{
   for(let j=0;j<2;j++){
    const x=j?13:8,v=step*s*(j?-1:1),y=(j?32:28)+v-u*2;
    line(navy,4,x,17,x-2,22,x+v,y-3,x-2+v,y);
    line(j?blush:'#77d8ff',2,x,16,x-2,21,x+v,y-3,x-2+v,y);
    if(!j)stone(x-2+v,y,wind?4:2,lilac,wind?light:blush);
    else p(milk,x-2+v,y-1,2,2)
   }
  });
  lift(0,wind?-1:step,()=>{
   oval(navy,18,13,14+u,11);oval(blue,18,12,13+u,10);
   oval(lilac,18,11,11+u,9);oval(blush,18,10,8+u,7);
   oval('#eec3ff',17,8,6+u,5);p(milk,11,6,7,3,9,9,4,2);
   pair(()=>{
    line(ice,2,8-u,14,10-u,9,15,5);
    p('#f49cff',6-u,13,5,3);p(milk,7-u,13,3,1)
   });
   oval(navy,18,17,12+u,6);oval(ink,18,17,9+u,5);
   p(wind?milk:ice,14,15,3,4,22,15,3,4);p('#fff',14,15,2,2,22,15,2,2);
   p(blush,10,19,3,2,24,19,3,2);
   p(lilac,4-u,15,4,4,28+u,15,4,4);
   stone(19,9,3,'#ac4aa9',wind?milk:blush)
  })
 }else if(id===18){
  // The guardian's two floating mirrors rotate parallel for the cutting beam.
  const dark='#302061',indigo='#574bb5',lilac='#ac80ff',rose='#ef539f',aqua='#4ceaff';
  pair(s=>{
   const y=step*s;
   line(dark,4,16,25,10,34+y,5,37+y);line(gold,1,16,24,11,32+y,5,36+y);
   poly(dark,21,1,12,8,16,17,22,21);
   poly(indigo,21,3,13,8,17,14,21,18);line(ice,1,21,4,14,8,17,13);
   poly(dark,12,24,22,31,22,43,15,37);
   line(lilac,3,13,25,17,36,21,41);
   line(ice,1,14,28,17,34,21,38)
  });
  // A bevelled central aperture. The pale inner framing opens up to cast.
  oval(dark,22,22,14,13);oval(indigo,22,21,12,11);
  oval(ink,22,21,11,10);
  pair(()=>{
   poly(lilac,8,18,14,10,22,13,18,16);
   line('#fff2ff',2,10,16,14,12,21,14);
   line(gold,2,10,25,16,31,22,32);
   line(ice,1,10,24,16,30,21,31)
  });
  oval(rose,22,21,7+u,7);oval('#ff8fc6',22,20,6+u,5);
  oval(ink,22,21,4+u,5);p(wind?milk:red,21,16,3,10);p(milk,18,16,3,3);
  stone(22,8,4,'#4760d5',ice);stone(22,34,3,rose,lilac);
  if(wind)spark(22,21,pale,9);
  pair(s=>{
   const y=step*s;
   const a=wind?6:2,b=wind?6:11;
   lift(0,y,()=>{
    poly(dark,a,3,12,13,b,35,1,26);
    poly(indigo,a,4,11,14,b,33,2,25);
    poly(lilac,a,4,a+2,17,b,32,2,25);
    line(aqua,2,a,5,3,24,b,31);
    line(milk,1,a,5,4,22,b,30);
    if(wind)line(ice,1,7,9,7,28);
    stone(6,18,3,'#235bbd',wind?milk:ice)
   })
  })
 }else if(id===19){
  const deep='#221d43',rock='#4f4084',steel='#867bcc',rim='#b7b9ff',sun='#fe8150';
  // Heavy astral armour, a slung planet belt and two falling-star fists.
  pair(s=>{
   const v=step*s;
   p(ink,10,27,11,14,8,37+v,13,6);p(rock,11,28,9,12,9,38+v,11,4);
   p(steel,13,31,5,7,11,38+v,6,2);p(rim,10,38+v,4,1);p(gold,12,34,7,2);
   line(deep,6,14,22,6,23,6,14-u);line(steel,3,14,21,6,21,6,13-u);
   poly(rock,3,18,5,7-u,13,15,15,23);poly(steel,4,17,5,8-u,9,14,11,19);
   line(rim,1,5,9-u,6,14,10,17)
  });
  oval(deep,22,24,14,12);oval(rock,22,24,13,10);
  line(gold,2,9,23,14,28,23,31,33,29,37,25);
  stone(23,30,4,sun,light);
  lift(0,Math.abs(step)+u,()=>{
   poly(deep,10,11,12,7,18,4,26,4,32,7,34,11,33,22,22,28,11,22);
   poly(rock,11,11,18,5,26,5,33,11,31,20,22,26,13,20);
   poly(steel,12,11,19,5,26,5,32,11,26,10,22,16,16,10);
   line(rim,2,12,10,18,6,25,6);
   p(ink,12,13,20,8);p(sun,13,14,7,5,24,14,7,5);
   p(light,15,15,5,3,24,15,5,3);p(milk,17,15,3,1,24,15,3,1);
   stone(22,9,5,'#3568ca',ice);
   p(rock,20,14,4,10);p(steel,21,14,2,7);p(rim,16,21,4,2,24,21,4,2);
   p(gold,20,22,4,2)
  });
  pair(s=>{
   const y=wind?12+step*s:27+step*s;
   line(ink,6,12,23,6,y+3);line(rock,4,12,23,6,y+3);
   p(ink,0,y-7,13,15,2,y-9,9,19);
   p(steel,1,y-6,11,13,3,y-8,7,17);p(rock,2,y-4,9,10);
   p(rim,2,y-6,9,2,3,y-8,5,2);p(gold,1,y+4,11,2);
   for(const x of [1,5,9]){p(deep,x,y+5,3,6);p(steel,x,y+6,3,4);p(rim,x,y+6,2,1)}
   stone(6,y,4,sun,wind?milk:gold);
   if(wind)spark(6,y,milk,5)
  })
 }
 return edge(c)
}
