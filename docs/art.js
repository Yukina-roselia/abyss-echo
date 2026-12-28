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
