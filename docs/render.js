'use strict';
const Paint=(()=>{
const {canvas,rect,pts}=Art,ink='#060d20',milk='#fffde2',gold='#ffcf52',aqua='#66ffff';
const sprites={};
function edge(c,col=ink){
 let t=canvas(c.width+2,c.height+2),g=t.getContext('2d');
 for(let [x,y] of [[0,1],[1,2],[1,0],[2,1],[2,2],[0,2]])g.drawImage(c,x,y);
 g.globalCompositeOperation='source-in';rect(g,0,0,t.width,t.height,col);
 g.globalCompositeOperation='source-over';g.drawImage(c,1,1);return t
}
function person(hero,step=0,echo=false){
 let key=['p',hero,step,echo].join('_');if(sprites[key])return sprites[key];
 let c=canvas(26,25),g=c.getContext('2d'),p=(col,...a)=>pts(g,col,...a);
 let hair=hero?['#1b1743','#342752','#503977','#8672af']:['#7387b1','#9daed5','#d3e5ff','#ffffff'];
 let dark=hero?'#14638d':'#932038',light=hero?'#49e8e0':'#fe3642',hi=hero?'#d0fffe':'#ff9775';
 if(hero>=2){const colors=art.palettes[hero-2];hair=colors.slice(0,4);[dark,light,hi]=colors.slice(4)}
 if(hero===1){
  p(hair[0],4,1,8,6,2,3,6,8,1,8,4,6,0,12,3,3);
  p(hair[1],3,2,7,4,2,4,4,6);p(hair[2],4,2,5,2,3,4,2,2);p(gold,8,2,2,4)
 }
 p(ink,8,13,12,9,10,21,3,3,16,21,3,3);
 p('#323653',9,15,10,5,8,19,6,3,6,21,5,2,16,19,4,3);
 p('#5e352f',10,21-step,3,3,16,21+step,3,3);p('#e9b769',10,21-step,3,1,16,21+step,3,1,11,18,8,1,14,17,2,3);
 p('#303052',15,15,3,3,7,17,4,2);p('#6a7495',9,16,2,3);
 p('#d48368',10,7,12,7,12,13,8,2);p('#ffcb9c',11,9,11,4,13,13,7,1);
 p(ink,14,9,2,4,20,9,2,4);p(hero?aqua:gold,14,11,1,1,20,11,1,1);p('#fff',14,9,1,1,20,9,1,1);
 p('#ef886f',12,12,2,1,21,13,1,1);
 p(hair[0],8,4,14,5,6,6,7,5,8,9,3,5,10,2,10,2,12,6,3,4,17,6,2,4,21,6,2,4);
 p(hair[1],7,3,13,6,5,7,6,3,9,9,2,3,10,2,12,4,15,1,5,4,19,4,4,3,17,7,2,2);
 p(hair[2],8,4,14,3,10,2,10,4,6,6,6,3,12,5,3,4,16,6,2,2,20,4,3,2);
 p(hair[3],8,3,9,2,11,2,9,2,19,3,2,2,6,5,5,2,13,5,3,1);
 if(!hero){p(hair[2],5,2,6,2,7,0,2,3,14,0,3,3,20,1,3,2,22,5,3,1,4,8,4,2);
 p(hair[3],6,2,4,2,14,0,2,3,18,2,4,2,8,1,2,2,15,4,6,1)}
 else{p(gold,9,6,2,1,10,5,2,1);p(hair[1],9,10,2,5,11,8,1,5)}
 p(dark,9,14,12,3,12,16,4,2,4,13+step,6,3,0,12+step,5,2);
 p(light,9,14,10,2,6,13+step,5,2,2,12+step,5,2,0,11+step,3,1);
 p(hi,10,14,5,1,4,12+step,3,1,17,15,2,1);
 if(hero>=2)art.dress(p,hero,step);
 if(echo){g.globalCompositeOperation='source-atop';rect(g,0,0,26,25,'#36ffed9c')}
 return sprites[key]=edge(c,echo?'#75f9ff':ink)
}
function guardian(hot,step){
 let c=canvas(54,48),g=c.getContext('2d');
 let p=(col,...a)=>pts(g,col,...a),pair=(col,x,y,w,h)=>p(col,x,y,w,h,54-x-w,y,w,h);
 const st=hot?['#2a172c','#422839','#604056','#956377','#de9380']:['#271b2d','#532e30','#8d4a34','#b97138','#e9a641'];
 const gem=hot?'#ff4a1b':'#ff2456',golden=hot?'#ff9b20':'#ffbd3e';
 // Roots and iron shins
 for(let k=0;k<2;k++){
  g.save();if(k){g.translate(54,0);g.scale(-1,1)}
  let dy=k?-step:step;
  p(st[0],13,32,12,13+dy,10,41+dy,13,6,8,44+dy,10,3);
  p(st[2],13,37,10,7+dy,10,43+dy,10,3);
  for(let j=0;j<3;j++)p(st[3],10+j*4,42+dy,2,3);
  g.restore()
 }
 p(st[0],11,17,32,18,14,12,26,28,19,35,16,7);
 p(st[1],13,20,28,14,15,13,24,24,19,34,16,5);
 if(!hot){
  for(let j=0;j<7;j++){
   let x=j*4+14,y=16+j%3;
   p(st[2],x,y,3,19,x+1,y+19,2,(j%2)*3+1);p(st[3],x,y,1,12, x+1,y+11,1,4)
  }
  for(let i=0;i<9;i++){pair(st[1],4+i,6+i,4+i/3|0,6);pair(st[3],5+i,6+i,2,3)}
  pair(st[1],4,0,3,10);pair(st[3],5,1,1,8);pair(st[2],1,5,5,2);
  pair('#439254',6,3,5,3);pair('#a4c63f',8,2,4,2);
  p('#153b42',6,13,42,7,10,9,34,10,16,6,22,7);
  for(let i=0;i<8;i++){
   let x=6+i*5,y=7+Math.floor(4*Math.cos(i*.87));
   p('#1b6650',x-1,y+4,8,7,x+1,y,6,11,x+2,y+10,2,5-i%3);
   p('#399246',x,y+2,7,5,x+2,y,4,4);
   p('#86bc44',x+1,y+1,5,3,x+3,y-1,3,3);p('#cded69',x+1,y+1,3,1)
  }
  p('#df8835',20,4,14,6,20,0,3,6,31,0,3,6,26,0,2,5);p('#ffdb50',20,0,2,7,32,0,2,7,22,4,10,3,25,2,4,4);p('#fff4a1',21,4,12,1);p(gem,26,4,2,3);
  pair('#235545',12,15,4,10);pair('#589444',13,17,2,5);
 }else{
  for(let i=0;i<8;i++){pair('#a53021',6+i,1+i*2,4+i,4);pair('#ff601a',7+i,1+i*2,3+i,3);pair('#ffb626',8+i,2+i*2,2,3)}
  p(st[2],13,10,28,18,17,7,20,13,21,4,12,14);
  p(st[3],15,11,24,7,18,7,18,4,22,5,10,4);
  p(st[4],18,8,5,1,15,11,7,2,22,5,6,1);pair(st[1],14,14,7,4);
  for(let j=0;j<3;j++)pair(golden,15+j*3,12+j*2,4,2);
  p(st[0],23,5,8,15);p(gem,25,6,4,12,24,9,6,6);p(golden,26,7,2,9,25,10,4,4);p('#ffe885',26,9,2,4);
  pair(st[2],10,17,6,15);pair(st[4],10,16,5,2);
 }
 pair(st[0],15,19,11,9);pair(ink,16,20,9,7);pair(gem,17,21,7,5);pair(golden,18,22,6,3);pair(milk,20,22,3,2);
 for(let i=0;i<4;i++)pair(st[2],14+3*i,16+i,4,3);
 p(st[0],19,30,16,6,22,28,10,10);p(gem,21,31,12,4,24,29,6,8);p(golden,23,31,8,3,25,30,4,6);p(milk,25,31,4,2);
 pair(st[4],18,29,3,3);pair(st[3],17,32,2,5);
 // Offset fists, bracers and shoulder plates
 for(let k=0;k<2;k++){
  g.save();if(k){g.translate(54,0);g.scale(-1,1)}
  g.translate(0,k?-step:step);
  p(st[0],3,21,10,17,1,28,12,13,3,38,8,5,0,19,14,9);
  p(st[2],4,23,7,12,2,32,9,7,4,35,5,6);
  p(st[1],3,31,9,3,1,26,11,3);p(st[3],2,26,9,1,2,34,2,3,5,34,2,4,8,34,2,4);
  p(golden,3,30,8,2);p(milk,5,30,3,1);
  if(hot){
   p(st[2],1,18,12,6,3,15,8,5);p(st[3],1,19,12,2,3,16,8,4);p(st[4],4,16,6,1);
   p('#ff5c1b',2,22,10,2,4,12,2,3,8,10,2,5);
   p('#ffcf32',2,22,6,1,4,11,1,3,8,12,1,2)
  }else{
   p('#245649',1,20,12,5,3,17,7,10);p('#3e8a47',0,19,12,4,2,17,7,3);p('#a1c946',2,17,7,2,2,20,3,2,7,22,3,2);
   p(st[4],3,37,2,7,7,39,2,6)
  }
  g.restore()
 }
 return edge(c)
}
function monster(id,step=0,awake=false,wind=false){
 let key='e'+id+'-'+step+(id>=20?'-'+Number(awake)+Number(wind):'');if(sprites[key])return sprites[key];
 if(id>=26)return sprites[key]=bestiarySprite(id,step,wind,edge);
 if(id>=20)return sprites[key]=lordSprite(id,step,awake,wind,edge);
 if(id>=13)return sprites[key]=art.monster(id,step);
 if(id>=11)return sprites[key]=guardian(id===12,step);
 let c=canvas(32,32),g=c.getContext('2d'),p=(col,...a)=>pts(g,col,...a);
 let dark='#1a233e',eye='#ff344e',shine='#fff7bb';
 function pair(color,x,y,w,h){p(color,x,y,w,h,32-x-w,y,w,h)}
 function eyes(y,col=eye){pair(ink,10,y,5,5);pair(col,11,y+1,3,3);pair(shine,12,y+1,2,1)}
 function boot(col){p(ink,9,25-step,6,6,17,25+step,6,6);p(col,9,26-step,5,3,18,26+step,5,3)}
 function horn(col,h){for(let i=0;i<6;i++)pair(col,3+i,h+i,2+i,3)}
 if(id===0){
  let y=13+step*2;
  p('#125367',5,y+4,22,28-y,3,y+10,26,19-y,8,y+1,16,31-y-3,7,28,18,3);
  p('#209b78',5,y+8,22,20-y,7,y+3,18,23-y,10,y,12,4);
  p('#74dc66',8,y+4,16,10,11,y+1,10,6,6,y+8,4,6);
  p('#c5fc78',10,y+2,10,3,7,y+5,7,3);p(milk,9,y+4,4,3);
  pair(ink,11,y+8,3,5);pair('#fff',11,y+8,2,1);p('#147968',15,y+13,2,1);
  p('#3a994a',15,y-4,2,5,10,y-5,5,2,12,y-3,4,2,17,y-5,5,3);p('#a3ef58',18,y-6,5,2)
 }else if(id===1){
  boot('#c8b9a0');p('#602946',9,17,14,11,7,20,4,6,22,20,3,6);p('#bf4962',8,16,14,5);
  p('#b4b2ae',7,7,18,10,10,4,12,15,10,16,12,5);p('#f9eaca',7,7,17,8,10,4,12,10,11,14,10,5);p(milk,11,4,9,2,8,7,5,2);
  eyes(10);p(ink,15,15,2,2,13,18,1,2,17,18,1,2);
  p('#956340',22,12,3,17,25,15,2,11);p('#faca79',23,14,2,12,17,20,13,2);p('#fff',28,19,3,3)
 }else if(id===2){
  let y=step>0?8:15;pair('#59299b',0,y,3,9);pair('#5e388b',2,y+2,6,10);pair('#4d2d8a',6,y+5,6,8);
  for(let i=0;i<10;i++)pair('#cf74ed',i,y+Math.floor(i*.55),1,2);
  pair('#b767ca',4,y+6,3,4);p('#472279',8,15,16,10,11,12,10,15);pair('#9262bf',8,10,3,8);p('#7247b6',10,15,12,4);eyes(17,'#ff77a4');pair('#fff5d3',12,23,2,3)
 }else if(id===3||id===9){
  const elite=id===9,col=elite?'#be49cb':'#d54e59',lo=elite?'#713299':'#8c3248';
  p(lo,9,16,14,11,6,25,20,5);p(col,11,20,4,8,8,26,4,3,19,24,3,4);
  p('#1c1b38',9,12,14,10,12,21,8,3);pair(elite?aqua:'#ffce73',12,17,2,4);
  p(lo,3,10,26,6,6,7,20,8,9,4,14,6,12,2,8,3);p(col,4,10,24,3,7,7,18,5,10,4,12,5,13,2,6,3);
  p('#ffdda6',9,7,4,3,17,4,3,3,21,9,4,3,6,11,2,1);p('#f5bc57',14,22,4,2);
  p('#8c5938',25,17,2,14);p(elite?aqua:'#ff6aa7',24,15,5,5);p('#fff',25,15,2,2);
  if(elite){pair('#ffd460',6,2,3,8);pair('#ffe58d',8,5,3,4);p('#ffcb58',14,0,4,6)}
 }else if(id===4||id===6){
  let hot=id===6;p('#982039',6,17,20,10,9,12,14,17);
  for(let i=0;i<7;i++){let x=5+i*3,y=6+((i*2+step+3)%5)*2;p('#ed4423',x,y,3,25-y);p('#ff8e24',x+1,y+4,2,23-y)}
  p('#ff9d23',9,14,14,12,7,17,18,7);p('#ffe859',11,12,8,10,8,17,15,7);eyes(17,'#ff471f');
  if(!hot){pair('#442a37',4,19,4,7);pair('#753946',2,25-step,8,4);pair('#843833',9,28,5,3)}
  else{pair('#ffce48',2,13+step,3,5);pair('#ff6d20',1,17+step,4,3)}
 }else if(id===5){
  boot('#5d384b');p('#59384b',8,16,16,12,6,10,20,9);
  p('#cf6531',6,5,20,10,3,12,26,4);p('#ffa23c',9,4,14,9,5,11,22,3);p(gold,10,5,5,2);
  p('#6e4052',12,7,8,8);p(milk,14,8,4,5);pair('#ffea78',11,16,3,3);
  p('#bd7044',11,21,10,3,9,25,14,2);p(dark,21,19,9,10,19,21,13,6);p('#8494b6',22,20,4,2);p('#ff8f33',27,15,3,4)
 }else if(id===8||id===11){
  boot('#664332');p('#582f37',7,9,18,19,3,16,26,9,1,21,6,7,25,21,6,7);
  pair('#a35f30',9,11,5,15);pair('#d69548',9,16,2,8);pair('#955c36',2,17,5,9);
  horn('#945934',1);pair('#e3bb5a',2,1,2,6);
  p('#184659',5,7,23,9,9,4,14,9,1,11,30,4);
  p('#237062',4,9,25,5,7,6,19,6,12,3,11,5,2,11,5,5);
  p('#479651',6,7,8,5,10,5,12,4,14,2,7,5,20,6,6,3,24,9,6,3);
  p('#8ac347',7,7,6,2,11,5,5,2,14,2,5,2,22,6,3,2,25,9,3,1);
  p('#c2ef66',14,2,3,1,7,7,3,1);eyes(15,'#ff4f28');
  p(ink,12,21,8,3,14,23,4,2);p('#ff9329',14,22,4,2);pair('#65ba56',1,14,6,4);
  if(id===11){p(gold,12,0,2,5,18,0,2,5,13,3,6,3,15,0,2,4);p(eye,15,3,2,2)}
 }else{
  boot('#574863');p('#3f344e',6,11,20,17,1,14,30,11);pair('#73536a',2,12,7,13);
  pair('#a07578',2,11,8,4);pair('#352e49',1,20,6,8);pair('#eb6637',2,18,5,2);
  p('#7b5662',8,6,16,12,11,3,10,9);p('#aa7872',10,5,12,4,8,9,16,2);
  p(ink,8,11,16,6);pair('#ff5d25',10,12,5,3);pair('#ffea62',12,13,3,2);
  p('#ff5a29',10,19,12,5,13,17,6,10);p('#ffc03d',12,20,8,3,15,18,2,8);p(milk,15,20,3,3);
  if(id!==7){horn('#f9b952',1);pair('#ed5728',3,0,2,5);p('#f45226',15,2,2,9)}
  if(id===12){pair(gold,1,9,6,3);pair('#ff7428',2,5,3,4);pair(milk,2,5,1,2)}
 }
 return sprites[key]=edge(c)
}
function weapon(id,alt=false){return WeaponArt.sprite(id,alt)}

const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const lights=new Map();
function glow(g,x,y,r,col,power=.36){
 if(r<=0||power<=.01)return;
 let lamp=lights.get(col);
 if(!lamp){
  lamp=canvas(96);let b=lamp.getContext('2d'),a=b.createRadialGradient(48,48,0,48,48,48);
  a.addColorStop(0,col);a.addColorStop(.48,col+'74');a.addColorStop(1,col+'00');b.fillStyle=a;b.fillRect(0,0,96,96);lights.set(col,lamp)
 }
 g.save();g.globalAlpha*=power;g.globalCompositeOperation='lighter';g.drawImage(lamp,x-r,y-r,2*r,2*r);g.restore()
}
function circle(g,x,y,r,col,fill=false,w=2){
 g.beginPath();g.arc(x,y,Math.max(.1,r),0,TAU);if(fill){g.fillStyle=col;g.fill()}else{g.strokeStyle=col;g.lineWidth=w;g.stroke()}
}
function line(g,x,y,u,v,col,w=2){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function shadow(g,x,y,w,h){g.fillStyle='#04091b85';g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()}
function words(g,str,x,y,color=milk,size=15,align='center'){
 g.save();g.textAlign=align;g.font='bold '+size+'px "Microsoft YaHei",sans-serif';g.lineWidth=Math.max(4,size*.21);g.lineJoin='round';g.strokeStyle='#080c1c';g.strokeText(str,x,y);g.fillStyle=color;g.fillText(str,x,y);g.restore()
}
function tileArt(game){
 let c=canvas(800,520),g=c.getContext('2d',{willReadFrequently:true}),cosmic=game.floor===2,hot=game.floor===1,rng=seeded(game.room.seed);
 let r=n=>Math.floor(rng()*n),p=(col,...a)=>pts(g,col,...a);
 g.translate(160,116);
 g.fillStyle=hot?'#160f1c':'#070f20';g.fillRect(-160,-116,800,520);
 const stone=cosmic?['#13112f','#252547','#3d4271','#6168ab','#a9a7df']:hot?['#1e1325','#301f32','#4c3041','#714454','#955961']:['#0e1929','#1b2a40','#2b4260','#415e7b','#607d8e'];
 const base=cosmic?['#2a2b53','#31365e','#333458','#33315d','#35385f']:hot?['#472838','#482e3c','#4f3140','#452c3b','#503142']:['#25394a','#2a4052','#2b4254','#283d51','#2e4456'];
 const shade=cosmic?'#1d1a3f':hot?'#331e30':'#192b3c',scar=cosmic?'#4a4b7a':hot?'#674453':'#3a5161',moss=cosmic?'#55399a':hot?'#963b2c':'#266258',leaf=cosmic?'#c493fc':hot?'#ff7134':'#70ac68';
 function brick(x,y,w=16,h=10){
  let col=stone[2+r(2)];
  p(stone[0],x,y,w,h);p(stone[1],x+1,y,w-2,h-1);p(col,x+1,y+1,w-2,h-4,x+2,y,w-4,h-2);
  p(stone[4],x+2,y,w-4,1,x+1,y+1,1,h-5);
  p(stone[1],x+3+r(w-6),y+3,2,1,x+w-4,y+h-4,3,2)
 }
 for(let y=-10;y<34;y++)for(let x=-14;x<44;x++){
  let a=x*16,b=y*16;if(a>0&&a<464&&b>0&&b<272)continue;
  if(r(12)>1)brick(a+(y%2)*8,b,16,16);
 }
 p(hot?'#170818d4':'#03071add',-160,-116,800,520);
 for(let i=0;i<250;i++){
  let x=r(660)-90,y=r(460)-90;
  if(x<0||x>480||y<0||y>288)p(hot?'#e34a1b48':'#1b8f993c',x,y,1+r(2),1+r(2))
 }
 // 640 x 384 source pixels, fixed 2x tile scale. Extra tiles on all
 // sides keep the detail and character scale independent of the new arena.
 p('#020715',-76,-45,632,377);p(shade,-60,-14,600,314);
 for(let j=-3;j<16;j++)for(let i=-5;i<32;i++){
  let x=24+i*16,y=40+j*16,col=base[r(5)];
  p(col,x+1,y+1,15,15,x+2,y,13,1,x,y+2,1,12);
  p(scar,x+2,y+1,11,1,x+1,y+2,1,5);
  p(shade,x+1,y+15,2+r(6),1,x+15,y+13,1,3);
  if(!r(5)){
   let a=x+r(7)+3;for(let k=0;k<4;k++){p(shade,a+k,y+k*2,1,3);p(scar,a+k-1,y+k*2+1,1,2)}
  }
  if(!r(9)){p(shade,x+5,y+6,6,5,x+6,y+5,4,7);p(scar,x+6,y+6,4,4);p(col,x+7,y+7,2,2)}
  for(let k=0;k<5;k++)p(r(2)?shade+'91':scar,x+2+r(12),y+3+r(11),1+r(2),1);
  if((i===-5||j===-3||i===31||j===15||r(50)===0)&&r(4)){
   for(let k=0;k<16;k++)p(r(9)?moss:leaf,x+r(16),y+r(10),1+r(4),1+r(3))
  }
 }
 // Inlaid stone medallion
 g.save();g.globalAlpha=.45;g.translate(240,144);
 for(let i=0;i<4;i++){g.rotate(Math.PI/2);for(let j=0;j<25;j++){
  p(shade,j,-25+j,3,3);p(scar,j,-26+j,2,1);if(j<15)p(shade,j,-15+j,2,2)
 }p(shade,-3,-32,7,7);p(scar,-2,-31,5,5);p(shade,0,-31,1,4)}
 g.restore();
 for(let i=0;i<6;i++){let a=(6-i)*.036;g.fillStyle='rgba(1,5,18,'+a+')';g.fillRect(-56,-8,592,3*(i+1));g.fillRect(-56,-8,2*i,304);g.fillRect(536-i*2,-8,i*2,304);g.fillRect(-56,296-i*2,592,i*2)}
 inlay(g,game,shade,scar,leaf,moss,r);g.save();g.translate(-80,-48);
 for(let i=0;i<39;i++){
  let x=8+i*16;
  for(let j=0;j<3;j++)brick(x-(j%2)*8,10+10*j);
  brick(x,6,16,13);brick(x,346,16,12);brick(x,356,16,12)
 }
 p(stone[0]+'a6',8,18,624,22,8,355,624,14);
 for(let i=0;i<23;i++){brick(6,6+i*16,18,16);brick(616,6+i*16,18,16)}
 for(let x of [9,65,144,198,275,365,442,496,575,623]){
  p(stone[0],x-6,8,14,33);brick(x-7,7,16,11);brick(x-5,18,12,17);brick(x-7,33,16,9);
  p(stone[4],x-2,19,2,12);p(stone[1],x+3,19,2,13)
 }
 for(let i=0;i<27;i++){
  let x=9+r(617),y=6+r(5);
  for(let j=0;j<5;j++){
   let a=x+j*3,l=r(21);p(moss,a,y,2,l);
   for(let k=0;k<l;k+=4)p(r(4)?moss:leaf,a-r(3),y+k,2+r(3),2+r(2))
  }
 }
 for(let x of [24,616])for(let y of [68,132,248,304]){
  for(let i=0;i<5;i++){
   let a=x+r(19)-10,b=y+r(10),h=6+r(13);shadow(g,a,b,6,3);
   p(cosmic?'#6841df':hot?'#c23724':'#16649c',a-2,b-h,5,h);p(cosmic?'#a559ff':hot?'#ff762b':'#22b6d6',a-1,b-h,3,h-1,a,b-h-2,1,2);
   p(cosmic?'#f1c8ff':hot?'#ffe074':'#7cfdff',a,b-h,1,h-5)
  }glow(g,x,y,35,cosmic?'#c854ff':hot?'#ef4110':'#00b9f5',.38)
 }
 for(let x of [112,217,423,528]){
  p(ink,x-3,25,6,12,x-5,26,10,5);p('#b27647',x-4,27,8,2,x-2,30,4,4);p('#634341',x,30,2,4)
 }
 if(hot){
  // Recessed furnaces beneath riveted grates. Keep the playable floor darker
  // than enemy fire and reserve saturated orange for the recessed wall.
  for(const x of [42,136,226,370,460,554]){
   for(const y of [46,320]){
    p('#2c1a2a',x-1,y-1,46,18);p('#75424a',x,y,44,15);p('#2a1725',x+2,y+2,40,11);
    p('#b13e25',x+4,y+5,36,6);p('#ec6931',x+5,y+7,34,2);
    for(let k=0;k<8;k++){
     const u=x+3+5*k;
     p('#482738',u,y+1,3,13);p('#805259',u,y+1,1,13);
     p('#a86961',u,y+2,1,1,u,y+11,1,1)
    }
    glow(g,x+22,y+8,28,'#ec5b29',.15)
   }
  }
  for(let x of [35,83,161,260,380,479,557,605]){
   p('#150f20',x-9,11,18,26,x-6,7,12,5);p('#772832',x-7,14,14,21,x-4,10,8,7);
   p('#c43d23',x-6,18,12,16,x-3,12,6,6);
   for(let i=-5;i<=5;i+=2)p('#ff812b',x+i,25-r(8),2,10+r(4));
   p('#ffd369',x-5,29,10,5);
   for(let i=-6;i<=6;i+=4){p('#180f1e',x+i-1,13,3,22);p('#82444a',x+i,14,1,19)}
   p(stone[0],x-10,32,20,5,x-10,11,20,4);p(stone[4],x-9,32,18,1,x-9,11,18,1);
   glow(g,x,25,31,'#ff611b',.31)
  }
  for(let x of [12,624]){
   for(let y of [81,254]){
    p(stone[0],x-6,y,12,33);p('#904652',x-4,y,8,33);p('#fea24c',x-2,y+2,4,29);
    for(let j=0;j<=3;j++){p(stone[0],x-6,y+j*10,12,3);p(stone[4],x-5,y+j*10,10,1)}
   }
  }
  for(const side of [-1,1])for(const y of [85,298]){
   let x=320+side*207;
   g.save();g.translate(x,y);g.globalAlpha=.34;
   for(let j=0;j<12;j++){g.rotate(Math.PI/6);p('#784551',-3,-21,6,6);p('#241628',-2,-22,5,3)}
   for(const d of [18,13,7])circle(g,0,0,d,'#241728',false,2);
   g.restore()
  }
 }
 if(cosmic){
  // The walls hold stained-glass lancets. Constellations are etched in the
  // flagstones, away from the centre reserved for enemy tells.
  for(let x of [43,86,136,163,256,290,350,384,477,504,554,597]){
   const y=9;
   for(let j=0;j<9;j++){
    const w=1+j;
    p('#0e1232',x-w-2,y+j,2*w+4,30-j);
    p('#9c83c9',x-w,y+j,w*2,29-j);
    if(j>1)p('#242656',x-w+2,y+j+1,w*2-4,26-j)
   }
   for(let j=-5;j<=5;j++){
    const u=Math.abs(j);
    p('#6b57dc',x+j,y+5+u,1,21-u);p('#929dff',x+j,y+15+u,1,11-u);
    if(j%4===0)p('#433975',x+j,y+9,1,18)
   }
   p('#b687ff',x-7,y+17,14,1,x,y+4,1,22);
   p('#ffe8b2',x-3,y+14,7,1,x,y+10,1,9,x-1,y+13,3,3);
   p('#161739',x-10,y+26,20,4);p('#b0a0de',x-9,y+26,18,1);
   glow(g,x,y+16,23,'#9577ff',.34)
  }
  for(const dir of [-1,1]){
   const x=dir<0?15:625;
   for(let y of [88,294]){
    p('#19173a',x-8,y-17,16,34);p('#5a4bb1',x-6,y-16,12,31);
    for(let j=-5;j<=5;j++){const u=Math.abs(j);p('#b092f6',x+j,y-13+2*u,1,27-4*u)}
    p('#533497',x-1,y-8,3,16,x-3,y-3,7,6);p('#fee3b2',x,y-5,1,10,x-2,y,5,1);
    glow(g,x,y,30,'#756aff',.45)
   }
   for(const side of [-1,1]){
    const stars=[[60,23],[91,48],[119,33],[159,61],[179,51],[143,16]];
    g.save();g.translate(320,192);g.scale(side*1.38,dir*1.38);g.globalAlpha=.38;
    for(let j=0;j<stars.length;j++){
     const [a,b]=stars[j],[c,d]=stars[(j+1)%stars.length];line(g,a,b,c,d,'#8279c5',.8);
     p('#9287ce',a-3,b,7,1,a,b-3,1,7);p('#d8baf4',a-1,b-1,3,3)
    }
    g.restore()
   }
  }
 }
 for(let x of [22,58,185,272,374,458,582,618]){
  for(let k=0;k<4;k++){let a=x+r(8)-4;p(moss,a,354,2,4+r(10));p(leaf,a,353,2,2)}
 }
 Landscapes.floor(g,game.room);
 g.restore();return c
}
function torch(g,x,y,t,hot){
 for(let i=-2;i<3;i++){
  let h=7+Math.floor(4*Math.sin(t*13+i*75+x))+7-Math.abs(i)*3;
  rect(g,x+i*3,y-h,3,h,hot===2?'#8a6efe':hot?'#f84818':'#ff7628');rect(g,x+i*2,y-h*.7,2,Math.ceil(h*.77),hot===2?aqua:gold);
  if(i%2===0)rect(g,x+i*3,y-(t*24+x+i*5)%31,2,2,'#ffa54e')
 }
 rect(g,x-3,y-7,6,8,'#fffbb1');glow(g,x,y-4,71,hot===2?'#8e5fff':'#ff6c21',.48+.08*Math.sin(t*8+x));glow(g,x,y-4,23,hot===2?'#a5eaff':'#ffbf32',.65)
}
function pillar(g,o,hot){
 let x=o.x-24,y=o.y-47;shadow(g,o.x,o.y+13,34,14);
 let p=(c,...a)=>pts(g,c,...a);g.save();g.translate(x,y);g.scale(2,2);
 if(o.box){
  g.translate(4,12);p(ink,0,0,17,18);p('#774232',1,1,15,16);p('#99563a',3,3,11,11);
  for(let i=0;i<4;i++)p('#63342d',i*3+3,3,1,12);
  p('#d78342',1,1,15,3,1,14,15,2,1,2,2,13,14,2,2,13);
  for(let i=1;i<12;i++)p('#c5743d',2+i,14-i,2,2);
  p('#ffc768',1,1,15,1,1,3,1,11,3,14,11,1);p('#55404a',1,2,2,2,14,2,2,2,1,14,2,2,14,14,2,2);
  if(o.hp<28)p(ink,8,2,1,5,7,6,1,3,8,9,2,2,9,10,1,4)
 }else{
  const s=hot===2?['#1f1d49','#423977','#6a6ac4','#a9adff','#ffe1aa']:hot?['#302035','#593747','#84505b','#af7568','#ff9847']:['#18273f','#334861','#48677b','#728da0','#67eddb'];
  p(ink,0,18,24,15,2,10,20,20,0,2,24,14,2,0,20,17);
  p(s[1],1,20,22,11,3,7,18,22,1,3,22,11);
  p(s[2],1,21,22,4,4,10,5,12,14,10,5,12,1,4,22,7);
  p(s[0],3,13,18,3,10,15,4,8,1,27,22,2);
  p(s[3],2,1,20,8,1,3,22,4,5,16,1,6,2,22,3,1,1,25,22,1);
  p(s[2],4,2,16,6,6,3,11,3);p(s[0],8,3,8,3,10,2,4,5);p(s[4],10,3,4,3);
  p(hot===2?'#814db8':hot?'#b34c35':'#408955',0,6,6,5,2,9,2,8,4,7,4,2,5,9,1,4,19,2,4,6,21,7,2,6);
  p(hot===2?'#d087ff':hot?'#ffaa43':'#94c95e',0,5,4,2,3,7,3,2,19,3,2,1,2,11,2,1)
 }
 g.restore()
}
function shrine(g,t,shop){
 let x=480,y=288;
 shadow(g,x,y+19,53,15);
 g.save();g.translate(x-56,y-54);g.scale(2,2);
 let p=(color,...a)=>pts(g,color,...a);
 if(shop){
  p(ink,6,9,44,31,1,2,54,13,0,12,56,5,4,27,48,12);
  p('#743b3b',9,13,38,21,6,27,44,12);p('#2c2239',12,14,32,12);p('#b66b3b',7,29,42,4,9,35,38,3);
  for(let j=0;j<9;j++){
   let u=j*6+1;p(j%2?'#f5be8e':'#db4742',u,3,6,11,u+1,14,4,2);p(j%2?'#fff0af':'#fc7851',u,4,6,3)
  }
  p('#5b456b',20,21,16,7,22,18,12,7);p('#ac79b5',23,18,10,3,21,21,3,5);
  p(ink,24,22,10,6);p(gold,25,23,2,3,31,23,2,3,4,28,48,2,8,24,6,4);
  p('#ff696a',40,23,5,5);p(milk,41,21,3,2,40,24,2,1);
 }else{
  let bob=Math.round(Math.sin(t*2)*2);
  p(ink,9,36,38,6,12,30,32,7,17,19,22,12);
  p('#59618d',10,37,36,3,14,31,28,5,18,20,20,9);p('#9397ce',14,31,28,2,18,21,20,2,11,37,34,1);
  p('#754c9e',24,24,8,5);p('#c191ff',26,24,4,5);
  for(let j=-7;j<=7;j++){
   let w=8-Math.abs(j);p('#a479fa',28-w,10+j+bob,w*2,1);p('#ffc5ff',28-w,10+j+bob,w,1)
  }
  p(milk,25,8+bob,2,6);glow(g,28,11+bob,29,'#b546fd',.62)
 }
 g.restore();words(g,shop?'地牢商店':'回响祭坛',x,y-66,shop?gold:'#eabfff')
}
function chest(g,b,t,run,cur){
 const {x,y,open}=b,gun=GUNS[b.gun],quality=gun?.q??0;
 const color=gun?COLORS[quality]:milk;
 const frame=gun?gold:'#c4deea',trim=gun?'#cc782e':'#52749c';
 const core=gun?['#a84432','#2c9369','#247eb1','#884fc8','#c5522c','#b31c46'][quality]:'#536d91';
 const fx=cur&&run.chestFx?.b===b?run.chestFx:null;
 const age=fx&&!calm?t-fx.start:4;
 const lift=cur&&!calm?Math.max(0,1-(t-run.chestBirth)/.24):0;
 const lid=open?(fx?.kind==='open'?clamp(age/.18,0,1):1):0;
 const near=cur&&run.target?.box===b;
 const p=(c,...a)=>pts(g,c,...a);
 const font=Math.max(15,Math.round(12/scene.cam.s));
 shadow(g,x,y+14,32,9);
 if(!open){
  glow(g,x,y-5,73,color,.31+.05*Math.sin(t*4));
  for(let j=0;j<9;j++){
   const dy=(t*31+11*j)%55;
   rect(g,x+Math.sin(j*21+t*.8)*30,y+12-dy,2,3,j%2?milk:frame)
  }
 }
 g.save();g.translate(x,y-56*lift*lift);g.scale(2,2);
 if(open&&age>.24)g.globalAlpha=.75;
 // Brass rim, coloured enamel panels and a two-part hinged lid.
 g.save();g.translate(0,-2-5*lid);
 p(ink,-14,-7,28,9,-12,-10,24,5,-10,-12,20,3);
 p(frame,-13,-6,26,6,-11,-9,22,5,-9,-11,18,4);
 p(trim,-12,-5,24,4,-10,-8,20,4);
 p(core,-9,-6,18,5,-7,-9,14,6);
 p(milk,-9,-11,16,1,-11,-9,3,1,-13,-6,2,1);
 if(lid>.35){
  p(ink,-11,-8,22,9,-8,-10,16,3);p('#302240',-10,-7,20,7);
  p(core,-8,-6,16,4)
 }else{
  p(frame,-10,-8,2,8,8,-8,2,8,-13,-2,26,2);
  p(milk,-8,-9,9,1,8,-6,1,3);
 }
 g.restore();
 p(ink,-14,-3,28,12,-12,8,24,2);
 p(trim,-13,-2,26,10);p(core,-11,-1,22,8);
 p('#09172e8c',-11,4,22,3);
 p(frame,-13,-2,26,2,-11,-1,2,9,9,-1,2,9,-12,6,24,2);
 p(milk,-13,-2,11,1,-11,1,1,4,9,2,1,2);
 if(lid>.25){
  p(ink,-12,-6,24,6);p(age<.42?milk:'#2c2037',-11,-5,22,4);
  p(trim,-6,-1,12,2);p(frame,-3,0,6,2);p(ink,-2,0,4,1)
 }else{
  p(ink,-4,-5,8,10,-6,-3,12,6);
  p(frame,-3,-4,6,8,-5,-2,10,4);
  p(ink,-2,-3,4,6,-3,-1,6,2);p(color,-1,-2,2,4,-2,-1,4,2);p(milk,-1,-2,1,2);
 }
 g.restore();
 if(!open){
  if(near||b.forge&&cur){
   const dy=calm?0:Math.round(2*Math.sin(t*5));
   if(near)for(let k=-2;k<=2;k++)rect(g,x+3*k-1,y-38-Math.abs(k)*3+dy,3,4,milk);
   const title=b.forge?gun.name:b.shop?'武器箱 · '+b.price:b.starter?'启程宝箱':gun?RARITY[quality]+'宝箱':'补给箱';
   // At the widest settings the labels have a larger pixel footprint than
   // the gap between chests. Stagger them without moving their hit targets.
   const scale=scene.cam.s;
   let top=near?51:35;
   if(b.starter&&scale<.38)top=Math.min(26,42*scale+14)/scale;
   if(b.forge&&scale<.405)top=x===CX?-18/scale:Math.max(near?51:35,14/scale);
   const dx=b.forge?Math.sign(x-CX)*Math.max(0,46/scale-142):0;
   words(g,title,x+dx,y-top,color,font)
  }
  return
 }
 if(fx?.kind==='open'&&age<.36){
  glow(g,x,y-12,106,color,.65*(1-age/.36));
  g.save();g.globalAlpha=1-age/.36;
  for(let j=0;j<7;j++)rect(g,x-18+j*6,y-11,4,-(64-j%3*14)*Math.sin(age*8),j%2?milk:color);
  g.restore()
 }
}
function groundGun(g,b,t,run,cur){
 const pic=weapon(b.ground.id,b.ground.alt),gun=armOf(b.ground.id,b.ground.alt),col=COLORS[gun.q];
 const fx=cur&&run.chestFx?.b===b?run.chestFx:null,age=fx&&!calm?t-fx.start:1;
 const tossed=fx?.kind==='swap',duration=tossed?.24:.4;
 const k=clamp((age-(tossed?0:.06))/duration,0,1),h=Math.sin(Math.PI*k);
 if(k===0)return;
 const base=tossed?run.p:b,x=base.x+(b.drop.x-base.x)*k,y=base.y+(b.drop.y-base.y)*k;
 scene.upright(g,x,y,()=>{
  shadow(g,x,y+9,27,8);
  if(k===1){
   g.save();g.translate(x,y+7);g.scale(1,.33);
   circle(g,0,0,27,col+'77',true);circle(g,0,0,27,col,false,2);
   circle(g,0,0,22,ink+'af',true);g.restore()
  }
  const lift=calm?0:Math.sin(t*3)*2;
  const ty=y-16-lift-(tossed?18:50)*h;
  glow(g,x,ty,54,col,.36);
  if(k>.9){
   for(let i=0;i<8;i++){
    let dy=(t*21+9*i)%46;
    rect(g,x+Math.cos(i*3.7+t*.6)*25,y+9-dy,2,2,i%2?milk:col)
   }
   if(cur&&dist(run.p,b.drop)>100)words(g,gun.name,x,ty-26,col,Math.max(16,Math.round(12/scene.cam.s)))
  }
  g.save();g.translate(x,ty);g.rotate(-.22+(1-k)*1.4);g.scale(1.56,1.56);
  g.drawImage(pic,-pic.width*.5,-pic.height*.5);g.restore()
 })
}
const gateColors={fight:'#71efff',boss:'#ff6157',shop:'#ffcb48',chest:'#ffcb48',event:'#c8a0ff',elite:'#fe9656',secret:'#b279ff',camp:'#b9ffae',trial:'#ff7395',forge:'#ffbd63',range:'#7bffe6'};
// The wake follows the recorded path, including wall slides, so it never crosses a pillar.
function dashWake(g,run){
 const p=run.p,history=run.history,n=history.length;
 if(calm||n<2||!Number.isFinite(p.dashA))return;
 const since=run.dashTime-p.dashCD;
 if(p.dash<=0&&(since>.25||p.dashCD<=0))return;
 const fall=p.dash>0?1:clamp((.25-since)*9,0,1);
 g.save();
 for(let j=3;j>=1;j--){
  let f=history[n-1-j*2];
  if(!f||Math.abs(f.x-p.x)+Math.abs(f.y-p.y)<12)continue;
  g.save();g.globalAlpha=(.48-j*.105)*fall;g.translate(Math.round(f.x),Math.round(f.y));if(scene.cam.turn)g.rotate(Math.PI/2);if(Math.cos(scene.facing(f.a))<0)g.scale(-1,1);
  g.drawImage(person(run.hero,0,true),-32,-37,56,54);g.restore()
 }
 const old=history[Math.max(0,n-5)];
 if(Math.hypot(p.x-old.x,p.y-old.y)>18){
  let u=Math.sin(p.dashA)*8,v=Math.cos(p.dashA)*8;
  g.globalAlpha=.65*fall;
  line(g,old.x+u,old.y-v,p.x+u,p.y-v,'#8eebff',2);line(g,old.x-u,old.y+v,p.x-u,p.y+v,'#65f8f0',2)
 }
 g.restore()
}
function flashSprite(pic,key,col){
 if(!sprites[key]){
  let c=canvas(pic.width,pic.height),b=c.getContext('2d');b.drawImage(pic,0,0);
  b.globalCompositeOperation='source-in';rect(b,0,0,c.width,c.height,col);sprites[key]=c
 }
 return sprites[key]
}
function muzzle(g,x,y,amount,echo,heavy){
 if(amount<.5)return;
 let hot=echo?'#49e5ff':'#ffae35',length=(heavy?25:16)*amount;
 g.save();g.translate(x,y);g.globalAlpha*=amount;
 glow(g,2,0,heavy?33:24,hot,.64);
 rect(g,0,-3,length*.67,7,hot);rect(g,3,-7,3,15,hot);
 rect(g,0,-2,length,4,echo?'#c9ffff':'#ffffc9');rect(g,3,-4,3,9,'#fff');
 if(heavy)rect(g,length+3,-1,4,2,'#fff5a4');g.restore()
}
const toolKit={rect,line,circle,glow,weapon,ink,milk,gold,calm,aqua,get scene(){return scene}};
function drawHero(g,p,id,hero,t,echo=false,hit=0,alt=false,draw=0,marker=0){
 const swing=p.swing?.id===id&&p.swing.end>t?p.swing:null,dir=swing?swing.a:p.a;
 let flip=Math.cos(dir)<0,stride=Math.sin(p.walk||0),step=Math.round(stride);
 const recoil=clamp((p.shake||0)/.11,0,1),sword=!armOf(id,alt).mag,heavy=[92,93,100,108,110,115,117,118,119,2,5,9,11,20,25,29,43,45,46,49,56,59,63,69].includes(id)||alt&&id===47;
 const shove=!calm&&!sword?recoil*recoil*(heavy?2.6:1.4):0;
 const x=Math.round(p.x-Math.cos(p.a)*shove),y=Math.round(p.y-Math.abs(stride)*2-Math.sin(p.a)*shove);
 const pic=person(hero,step,echo);
 shadow(g,p.x,p.y+15,21,7);
 g.save();
 if(echo){
  g.globalAlpha=.79;glow(g,p.x,p.y,42,'#1bfaff',.39);
  for(let i=0;i<3;i++){
   let phase=(t*1.7+i*.31)%1;
   rect(g,x-20+17*i+Math.sin(phase*7)*4,y+11-43*phase,2,4,'#b2fff9')
  }
 }else{
  if(p.double>0)glow(g,p.x,y-6,50,'#ff912c',.46);
  if(hit>.02){
   let v=1-hit/.34;
   glow(g,p.x,p.y,43,'#ff3b40',.53*(1-v));
   for(let k=0;k<4;k++){
    let a=k*TAU/4+.62;
    line(g,p.x+Math.cos(a)*(18+v*20),p.y+Math.sin(a)*(18+v*20),p.x+Math.cos(a)*(33+v*13),p.y+Math.sin(a)*(33+v*13),'#ff927a',3);
   }
  }
  if(!calm&&p.iframe>0&&p.iframe<1)g.globalAlpha=.83+.16*Math.sin(t*25)
 }
 g.translate(x,y);if(flip)g.scale(-1,1);
 g.save();
 if(!calm&&p.dash>0)g.rotate(Math.cos(p.dashA)*(flip?-.14:.14));
 g.drawImage(pic,-32,-37,56,54);
 if(!echo&&hit>0){
  g.globalAlpha=Math.min(.72,hit*2.1);g.drawImage(flashSprite(pic,'playerHit'+hero+step,'#ff8280'),-32,-37,56,54)
 }
 g.restore();
 const kick=recoil*recoil*(heavy?6:3.8),gun=weapon(id,alt);
 g.translate(7,1);g.rotate(flip?Math.PI-dir:dir);
 if(!(sword?Kinetic:BowArt).hand(g,{id,p,t,echo,dir,flip,draw,swing,gun,recoil,alt},toolKit)){
 if(draw>0){g.translate(-draw*5,0);g.rotate(draw*(sword?-.95:-.08))}
 if(sword){
  const k=swing?clamp((t-swing.start)/(swing.end-swing.start),0,1):1;
  const fall=swing?(1-Math.pow(1-k,3))*2.53-1.25:-.40;
  g.rotate(swing?(flip?-1:1)*swing.flip*fall:fall);
  if(p.combo>0)g.rotate(p.combo*TAU*4)
 }else g.rotate(-recoil*recoil*(heavy?.115:.048));
 if(p.double>0&&!sword){
  g.drawImage(gun,-9-kick*.5,-20,37,22);rect(g,-5,-12,7,6,'#efb986');
  muzzle(g,26-kick*.5,-9,recoil,true,false)
 }
 const extension=sword?recoil*7:-kick;
 const length=sword?(id===22||id===17?57:51):[0,3,15].includes(id)?39:[9,11,20,28,29,43,46,49,51,55,56,63,69,84,92,99,100,104,110,115,117,118,119].includes(id)||alt?51:45;
 g.drawImage(gun,-length*.215+5+extension,-length*.31,length,length*26/42);
 rect(g,2+extension,-1,7,6,'#f0b68c');
 if(id>=82&&draw)crafts.nock(g,id,draw,alt);
 if(!sword)muzzle(g,length*.736+5-kick,-1,recoil,echo,heavy);
 }
 g.restore();
 if(!echo){
  if(p.dash>0)circle(g,p.x,y-4,27,'#80ffffaa',false,1.5);
  let color=hit>0?'#ff8b7d':p.double>0?'#ffd36f':'#a4fffc';
  if(marker){
   const u=clamp(1/marker,.95,3.6);
   g.save();g.translate(p.x,y-37);g.scale(u,u);
   rect(g,-8,-12,16,6,ink);rect(g,-6,-6,12,2,ink);rect(g,-4,-4,8,2,ink);rect(g,-2,-2,4,2,ink);
   for(let i=0;i<3;i++)rect(g,-6+2*i,-10+i*2,12-i*4,3,i?'#ffb929':'#ffef83');
   rect(g,-2,-10,4,2,'#fff');g.restore()
  }else for(let i=0;i<3;i++){rect(g,p.x-7+2*i,y-47+i*2,14-i*4,4,ink);rect(g,p.x-6+2*i,y-46+i*2,12-i*4,2,color)}
 }
}
function enemy(g,e,t){
 const awake=!!(e.rage&&!e.shielded),wind=e.wait>0||e.burst>0;
 const step=Math.round(Math.sin(e.id>=20?t*(e.id===21?9:5)+e.phase:e.walk)),pic=monster(e.id,step,awake,wind),w=e.boss?(e.id===21?177:e.id===25?145:157):e.elite?Math.max(86,Math.min(112,18/scene.cam.s)):Math.max(e.id===2?53:e.id===7?71:56,Math.min(80,13.5/scene.cam.s));
 let fly=flyingFoe(e.id),y=Math.round(e.y+e.r+3-(fly?10+Math.sin(6*t+e.phase)*5:Math.abs(step)*1.5));
 shadow(g,e.x,e.y+e.r,Math.round(w*.41),w*.135);
 if(e.elite||e.boss)glow(g,e.x,e.y,66,FOES[e.id].aura|| (e.id>=13?'#b966ff':'#ff642a'),awake?.48:.34);
 g.save();g.translate(Math.round(e.x),y);
 if(!calm&&e.hit>0){
  const k=clamp(e.hit/.066,0,1)*(e.recoil||.6),d=scene.facing(e.kickA||0),push=(e.boss?3:7)*k;
  g.translate(Math.cos(d)*push,Math.sin(d)*push);
  g.rotate(Math.cos(d)*.14*k);g.scale(1+.08*k,1-.1*k)
 }
 if(Math.cos(scene.facing(e.a))<0)g.scale(-1,1);
 g.drawImage(pic,-w/2,-w,w,w);
 if(e.hit>0){
  const v=clamp(e.hit/.066,0,1);
  g.globalAlpha=(calm?.28:e.boss?.44:.7)*v;
  g.drawImage(flashSprite(pic,'enemyHit'+e.id+'_'+step+(wind?'a':''),'#fff5d0'),-w/2,-w,w,w)
 }
 g.restore();
 if(e.hit>0){
  const k=clamp(e.hit/.066,0,1),x=Math.round(e.x),y=Math.round(e.y);
  g.save();g.globalAlpha=.45+.55*k;
  for(let j=0;j<4;j++){
   let a=e.phase+TAU*j/4,r=3+(1-k)*12;
   line(g,x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(a)*(r+3+9*k),y+Math.sin(a)*(r+3+9*k),'#ffe999',2.6)
  }
  rect(g,x-2,y-2,4,4,milk);g.restore()
 }
 if(e.charged){
  const y=e.y-e.r-31;
  circle(g,e.x,e.y,e.r+7,'#ff3e8577',false,2);
  for(let j=-4;j<=4;j++)rect(g,e.x+j*2,y+Math.abs(j)*2,3,5,'#ff486b');
  rect(g,e.x-2,y+3,4,4,milk)
 }
 if(e.shielded||e.guard){
  const col=e.shielded?'#8df7ef':'#ffe35b';
  circle(g,e.x,e.y-(e.boss?19:4),e.r+(e.boss?38:12)+Math.sin(t*5)*2,col+'21',true);
  circle(g,e.x,e.y-(e.boss?19:4),e.r+(e.boss?38:12)+Math.sin(t*5)*2,col,false,2);
  if(e.shielded)words(g,'守护中',e.x,e.y+e.r+18,col,15)
 }
 if(e.ice>0){circle(g,e.x,e.y,e.r+6,'#58baf467',true);circle(g,e.x,e.y,e.r+6,'#9cfcff')}
 if(e.fire>0||e.volt>0||e.slow>0)glow(g,e.x,e.y,e.r*2,e.fire>0?'#ff410c':'#18aaff',.53);
 if(!e.boss&&(e.elite||e.charged||e.hp<e.max)){
  let l=e.elite?62:32,x=e.x-l/2,v=y-w-6;rect(g,x-2,v-2,l+4,7,ink);rect(g,x,v,l,3,'#493049');rect(g,x,v,Math.ceil(l*e.hp/e.max),3,e.charged?'#ff69c6':e.elite?gold:'#ff5364')
 }
 if(e.wait>0){words(g,'!',e.x,y-w-9,'#ffba59',18);glow(g,e.x,e.y,w,'#e94520',.22)}
}
function threatLine(g,x,y,u,v,col,w=2){
 const z=scene.cam.s;
 if(w<=4&&z<.78){
  if(col.length<=7)line(g,x,y,u,v,'#210d2899',Math.max(w,2.65/z));
  w=Math.max(w,1.32/z)
 }
 line(g,x,y,u,v,col,w)
}
function threatRing(g,x,y,r,col,fill=false,w=2){
 if(fill&&r<4)r=Math.max(1.1/scene.cam.s,r);
 if(!fill)w=Math.max(w,1.24/scene.cam.s);
 circle(g,x,y,r,col,fill,w)
}
function warnings(g,r,t){
 if(r.boss?.shielded)for(let e of r.enemies)if(e.guard){line(g,r.boss.x,r.boss.y,e.x,e.y,'#78ffeb96',4);line(g,r.boss.x,r.boss.y,e.x,e.y,'#fffcb6',1)}
 for(let e of r.enemies)if(e.wait>0){
  const s=1-e.wait/e.duration;
  if(e.act==='dash'||e.act==='shot'&&e.id===1){
   let l=e.act==='shot'?650:e.id===0?74:e.boss?320:190;
   g.save();g.translate(e.x,e.y);g.rotate(e.aim);
   rect(g,0,-6,l,12,'#ff49342e');rect(g,0,-1,l,2,'#ff604e');rect(g,0,-1,l*s,2,'#ffe2a1');g.restore()
  }
  if(e.act==='slam'){circle(g,e.x,e.y,85,'#ff462a50',true);circle(g,e.x,e.y,s*85,'#ff886a')}
 }
 for(let s of r.pending){
  let a=s.delay*5;circle(g,s.x,s.y,19+3*Math.sin(a),'#ff6476',false,2);glow(g,s.x,s.y,42,'#ff426f',.37);
  for(let i=0;i<4;i++){let u=a+i*TAU/4;rect(g,s.x+Math.cos(u)*16-2,s.y+Math.sin(u)*16-2,4,4,'#ffe6a4')}
 }
 for(let o of r.hazards){
  if(o.kind==='bomb'){
   circle(g,o.x,o.y,o.r,'#ff393c51',true);threatRing(g,o.x,o.y,o.r,'#ff6048',false,2);threatRing(g,o.x,o.y,o.r*(1-o.life/o.max),'#ffcf72',false,3);
   scene.label(g,'!',o.x,o.y+7,'#ffd282',21)
  }else if(o.kind==='void'){
   glow(g,o.x,o.y,o.r,'#a933fc',.57);circle(g,o.x,o.y,25,'#090821',true);circle(g,o.x,o.y,29,'#c57dfa',false,4);
   if(o.eclipse){
    const f=o.life/o.max;
    circle(g,o.x,o.y,o.r,'#d698ff70',false,2.4);
    circle(g,o.x,o.y,26,'#ffc068',true);circle(g,o.x-6,o.y-4,24,'#190d36',true);
    for(let j=0;j<4;j++){
     const q=archivePoint(o,j*TAU/4+(calm?0:4*t),30+f*35);
     circle(g,q.x,q.y,7,ink,true);circle(g,q.x,q.y,5,j<o.caught?'#ffdf86':'#6a4e88',true);
     if(j<o.caught){glow(g,q.x,q.y,18,'#ffcd69',.66);rect(g,q.x-2,q.y-2,4,4,milk)}
    }
   }
   for(let i=0;i<26;i++){let a=i*TAU/26+t*6,l=32+(i*11-t*32+18000)%(o.r-32);rect(g,o.x+Math.cos(a)*l,o.y+Math.sin(a)*l,4,3,'#ddaaff')}
  }
 }
}
const bulletAtlas=new Map();
function dangerBolt(g,b){
 const scale=clamp(2.65/(b.r*scene.cam.s),1,3.1);
 if(b.still>0){
  circle(g,b.x,b.y,(b.r+4)*scale,'#92dfff',false,1.9*scale);
  for(const x of [-3,1])rect(g,b.x+x,b.y-4,2,8,'#d8ffff');
  return
 }
 // A bright centre and a dark rim stay readable over either floor and over friendly fire.
 const key=b.color+'_'+b.r;
 let sprite=bulletAtlas.get(key);
 if(!sprite){
  const l=b.r,h=18;
  sprite=canvas(h*2);const ctx=sprite.getContext('2d');
  glow(ctx,h,h,17,'#ff373c',.62);circle(ctx,h,h,l+2.7,'#460b28',true);
  circle(ctx,h,h,l+1.1,b.color,true);circle(ctx,h,h,l-2,'#fff6c1',true);rect(ctx,h-2,h-3,3,3,'#fff');
  bulletAtlas.set(key,sprite)
 }
 const edge=Math.round(18*scale);
 g.drawImage(sprite,Math.round(b.x)-edge,Math.round(b.y)-edge,edge*2,edge*2)
}
function bolt(g,b,t){
 let x=Math.round(b.x),y=Math.round(b.y),l=b.r;
 g.save();g.translate(x,y);g.rotate(b.a);
 const legible=clamp(1.58/(Math.max(3,b.r)*scene.cam.s),1,2.7);
 if(legible>1)g.scale(legible,legible);
 if(b.w===-7){
  glow(g,0,0,30,'#ac87ff',.85);rect(g,-32,-3,37,6,'#896fff8a');rect(g,-18,-2,22,4,'#b39fff');
  g.rotate(t*9);rect(g,-8,-8,16,16,'#ac7df8');rect(g,-5,-5,10,10,milk);g.restore();return
 }
 if(WeaponArt.missile(g,b,t)){g.restore();return}
 if(b.w===1||b.w===6||b.w===14){
  g.strokeStyle=b.color;g.lineWidth=4;g.beginPath();g.arc(-14,0,19,-.97,.97);g.stroke();
  g.strokeStyle=milk;g.lineWidth=1.7;g.beginPath();g.arc(-14,0,21,-.74,.74);g.stroke()
 }else if(b.w===10){
  glow(g,0,0,19,'#ab51fe',.65);circle(g,0,0,l,'#100d2b',true);circle(g,0,0,l-1,'#c995ff',false,2);rect(g,-6,-2,12,3,'#fce2ff')
 }else{
  const rocket=b.w===11||b.w===-2,rail=b.w===9,trail=rocket?27:rail?34:Math.max(9,b.s*.032),col=b.echo?'#64ffee':b.color;
  g.globalAlpha=.32;rect(g,-trail,-1,trail,2,col);g.globalAlpha=.68;
  rect(g,-trail*.62,-1.5,trail*.66,3,col);g.globalAlpha=1;
  if(rocket){
   rect(g,-13,-3,10,6,'#ffc65e');rect(g,-7,-4,12,8,'#532b36');rect(g,-6,-3,9,6,col);
   rect(g,-6,-3,9,2,milk);rect(g,3,-2,4,4,'#f9ffec')
  }else{
   rect(g,-l,-l*.68,l*2,l*1.41,col);rect(g,-l*.42,-1,l*1.55,2,rail?'#ffffff':milk)
  }
 }
 g.restore()
}
function bladeSweep(g,f,z){
 const full=f.kind==='spin',rad=f.r*(1-.19*z),end=full?TAU*(1-z):1.5-z*1.5,span=full?4.42:1.52+z*.3;
 g.translate(f.x,f.y);g.rotate(f.a);
 // Taper the trailing edge and leave the inside of the attack visible.
 const alpha=g.globalAlpha;
 for(let i=0;i<4;i++){
  const u=i/4;
  g.globalAlpha=alpha*(.32+u*.74);g.strokeStyle=f.color;g.lineWidth=1.5+(i+1)*z*2;
  g.beginPath();g.arc(0,0,rad,end-span*(1-u),end-span*(.75-u)+.014);g.stroke()
 }
 g.globalAlpha=alpha;g.strokeStyle='#fffde1';g.lineWidth=1.5+1.5*z;
 g.beginPath();g.arc(0,0,rad+z*2,end-span*.57,end);g.stroke();
 rect(g,Math.cos(end)*rad-2,Math.sin(end)*rad-2,4,4,milk)
}
function explosion(g,f,z){
 const r=f.r*(1-.8*z*z),alpha=g.globalAlpha;
 if(f.r>48&&!calm){
  for(let j=0;j<10;j++){
   const a=j*2.4+f.x,b=(.52+.22*Math.cos(13*j))*r,w=(.12+.15*z)*r;
   const x=f.x+Math.cos(a)*b,y=f.y+Math.sin(a)*b-30*(1-z)*(1-z);
   g.globalAlpha=alpha*.67;circle(g,x,y,w,'#b73c23',true);
   g.globalAlpha=alpha*z;circle(g,x,y,w*.92,'#ffae34',true);circle(g,x,y,w*.59,'#fff7b8',true)
  }
  g.globalAlpha=alpha
 }
 glow(g,f.x,f.y,f.r*1.23,'#ff651b',.46*z);
 circle(g,f.x,f.y,r,'#ff8840',false,1+3*z);
 if(z>.64){g.globalAlpha=alpha*(z-.64)*.55;circle(g,f.x,f.y,r,'#ffbb54',true)}
 g.globalAlpha=alpha*.85;
 if(f.r>42){
  for(let i=0;i<7;i++){
   const a=i*TAU/7+f.x+.46,dx=Math.cos(a),dy=Math.sin(a),d=(.77+.05*(i%4))*r;
   line(g,f.x+dx*d,f.y+dy*d,f.x+dx*(d+10*z),f.y+dy*(d+10*z),i%2?'#ffc63c':milk,2+z*2)
  }
 }
}
function readableHits(r){
 // At wide zoom levels keep the newest nearby value, preferring crits.
 // This is a pure display pass. It changes neither damage nor the RNG stream.
 const scale=scene.cam.s;
 if(scale>=.65)return null;
 const accepted=[],candidates=[];
 for(const f of r.effects)if(f.kind==='text'&&f.amount&&f.life>.06)candidates.push(f);
 candidates.sort((a,b)=>b.life-a.life+(b.big?.16:0)-(a.big?.16:0));
 for(const f of candidates){
  const x=f.x*scale,y=f.y*scale,w=f.text.length*3.3+2;
  if(!accepted.some(o=>Math.abs(o.y-y)<12&&Math.abs(o.x-x)<o.w+w))accepted.push({x,y,w,f})
 }
 return new Set(accepted.map(o=>o.f))
}
// Older volleys can overlap by the thousand with split, ricochet and echoes.
// Keep a visible core for every missile and reserve detailed trails for new shots.
function friendlyFire(g,r,t){
 let total=0;
 if(r.bullets.length>180)for(const b of r.bullets)if(b.friend)total++;
 const cheap=total>180?total-144:0;
 let i=0;
 if(cheap){
  g.globalAlpha=total>500?.52:.72;
  const minR=Math.min(6,1.28/scene.cam.s);
  for(const b of r.bullets){
   if(!b.friend)continue;
   const rad=Math.max(minR,Math.min(5,b.r*.81));
   rect(g,b.x-rad,b.y-rad,2*rad,2*rad,b.echo?'#74f3f0':b.color);
   if(++i===cheap)break
  }
  g.globalAlpha=1
 }
 let n=0;
 for(let b of r.bullets)if(b.friend&&n++>=cheap)bolt(g,b,t)
}
function effects(g,r,t,foreground){
 const numbers=readableHits(r);
 let bursts=0;
 for(const f of r.effects)if(f.kind==='boom'&&f.r>42)bursts++;
 let dust=Math.max(0,r.effects.length-310);
 for(let f of r.effects){
  if(numbers&&f.amount&&!numbers.has(f))continue;
  const z=f.life/f.max;
  if(f.kind==='dust'){
   if(dust>0){dust--;continue}
   g.globalAlpha=Math.min(1,z*1.7);rect(g,f.x,f.y,z>.45?3:2,z>.45?3:2,f.color);continue
  }
  g.globalAlpha=1;g.save();g.globalAlpha=Math.min(1,z*1.7);
  if(combat.effect(g,f,z)){g.restore();continue}
  if(f.kind==='shell'){g.translate(f.x,f.y);g.rotate(z*11);rect(g,-2,-1,6,3,'#8c5324');rect(g,-2,-2,6,2,'#ffe388')}
  else if(f.kind==='text'){
   const pop=calm?0:Math.max(0,z-.78);
   scene.label(g,f.text,f.x,f.y-pop*8,f.color,f.size+Math.round(pop*(f.big?26:12)))
  }
  else if(f.kind==='coin'){rect(g,f.x-4,f.y-5,8,10,'#ca8123');rect(g,f.x-3,f.y-5,6,8,gold);rect(g,f.x-2,f.y-4,2,4,'#fff9b4')}
  else if(f.kind==='laser'){
   if(f.color==='#b371ff'){
    line(g,f.x,f.y,f.x2,f.y2,'#3c05566b',23*z);line(g,f.x,f.y,f.x2,f.y2,'#9a4efa87',16*z);
    for(let j=1;j<11;j++){
     const q=(j+z)*.086;rect(g,f.x+(f.x2-f.x)*q,f.y+(f.y2-f.y)*q+Math.sin(j*4+z*3)*7,4,4,'#ff95ed')
    }
   }
   line(g,f.x,f.y,f.x2,f.y2,f.color,2+5*z);line(g,f.x,f.y,f.x2,f.y2,'#fff',1+z)
  }else if(f.kind==='arc'){
   let x=f.x,y=f.y;
   for(let i=1;i<=6;i++){
    let k=i===6?0:7,x2=f.x+(f.x2-f.x)*i/6+Math.sin(i*4+t*33)*k,y2=f.y+(f.y2-f.y)*i/6+k*Math.cos(t*21+i*2);
    line(g,x,y,x2,y2,f.color,5);line(g,x,y,x2,y2,'#fff',2);x=x2;y=y2
   }
  }else if(f.kind==='slash'||f.kind==='spin')bladeSweep(g,f,z);
  else if(f.kind==='boom'){
   if(f.r>42&&bursts-- > 6){
    g.globalAlpha*=.43;circle(g,f.x,f.y,f.r*(1-.8*z*z),'#ffad47',false,1+3*z)
   }else explosion(g,f,z)
  }
  else circle(g,f.x,f.y,f.r*(1-z*.8),f.color,false,1+4*z);
  g.restore()
 }
 g.globalAlpha=1;
 // Hostile bullets are composited last so no friendly trail can hide them.
 friendlyFire(g,r,t);
 if(foreground)scene.upright(g,r.p.x,r.p.y,foreground);
 combat.beams(g,r,t);
 devices.alert(g,r,scene.cam);
 let hostile=0;
 for(const b of r.bullets)if(!b.friend){dangerBolt(g,b);hostile++}
 // At crossings, neighbouring rims must not erase an incoming projectile's core.
 if(hostile>1){
  const half=Math.max(1,1.12/scene.cam.s);
  g.fillStyle='#fff8cd';
  for(const b of r.bullets)if(!b.friend&&!(b.still>0))g.fillRect(Math.round(b.x)-half,Math.round(b.y)-half,half*2,half*2)
 }
}
// A small cache lets the selection screen and the room rewards pay for
// texture drawing while the game is at rest. A bitmap is 800 x 520 RGBA.
const murals=new Map(),waiting=new Set();
function mural(floor,room){
 const key=terrain(room)+'_'+room.kind+'_'+room.seed;
 if(!murals.has(key)){
  if(murals.size>=10)murals.delete(murals.keys().next().value);
  murals.set(key,tileArt({floor,room}))
 }
 return murals.get(key)
}
function prepaint(floor,room){
 const key=terrain(room)+'_'+room.kind+'_'+room.seed;
 if(waiting.has(key)||murals.has(key))return;
 waiting.add(key);
 const paint=()=>{waiting.delete(key);mural(floor,room)};
 if(window.requestIdleCallback)requestIdleCallback(paint,{timeout:700});
 else setTimeout(paint,48*waiting.size)
}
function ahead(run){
 if(!run.room.clear)return;
 for(let id of Object.values(run.room.links))if(run.canGo(id))prepaint(run.rooms[id].floor,run.rooms[id])
}
const scene=createScenery({rect,pts,canvas,ink,milk,gold,aqua,circle,line,words,shadow,glow,torch,pillar,shrine,chest,groundGun,mural,gateColors,calm});
const combat=battleArt({rect,circle,glow,line,ink,milk,gold,calm,scene});
const crafts=workshopArt({rect,line,glow,circle,milk,ink,calm});
const devices=terrainArt({rect,circle,glow,line,ink,milk,calm});
const art=fieldArt({canvas,rect,pts,edge,glow,circle,line,words,shadow,ink,gold,milk,aqua});
function preview(c,r,touch){scene.still(()=>render(c,r,r.time,touch,true))}
function render(c,run,t,touch,sample=false){
 const w=run.showcase?c.width:sample?innerWidth:c.clientWidth,h=run.showcase?c.height:sample?innerHeight:c.clientHeight,dpr=sample?Math.min(1,1200/w,1200/h):Math.min(1.75,devicePixelRatio||1),g=c.getContext('2d');
 if(!w||!h)return;
 if(c.width!==Math.floor(w*dpr)||c.height!==Math.floor(h*dpr)){c.width=Math.floor(w*dpr);c.height=Math.floor(h*dpr)}
 const cam=scene.view(run,t,w,h,touch);
 g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingEnabled=false;
 scene.abyss(g,run,t);
 g.save();g.translate(cam.x,cam.y);g.scale(cam.s,cam.s);if(cam.turn)g.rotate(-Math.PI*.5);
 scene.draw(g,run,t);
 g.save();g.beginPath();g.rect(L-6,T-16,R-L+12,B-T+20);g.clip();devices.draw(g,run,t);crafts.draw(g,run,t);art.field(g,run,t,scene.label);warnings(g,run,t);drawThreats(g,run,t,{rect,circle:threatRing,line:threatLine,glow,words,ink,milk,gold,scene});g.restore();
 Kinetic.preview(g,run,t,toolKit);
 BowArt.field(g,run,t,toolKit);
 combat.ground(g,run,t);ReplayUI.path(g,run);dashWake(g,run);
 const list=[],add=(o,depth,fn)=>list.push([cam.turn?-o.x+depth:o.y+depth,()=>scene.upright(g,o.x,o.y,fn)]);
 // Draw the hero above allied volleys in crowded fights, below hostile shots.
 const crowded=!run.exploring&&(run.bullets.length>180||run.echoes.length>=3||run.effects.length>270);
 const actor=(p,id,echo=false)=>{
  const size=Math.max(clamp(1+(1-cam.zoom)*.31+Math.max(0,(.7-cam.s)*.25),.98,1.47),Math.min(2.17,17.5/(54*cam.s)));
  g.save();g.translate(p.x,p.y);g.scale(size,size);g.translate(-p.x,-p.y);
  drawHero(g,cam.turn?{...p,a:scene.facing(p.a),dashA:scene.facing(p.dashA),swing:p.swing?{...p.swing,a:scene.facing(p.swing.a)}:null}:p,id,run.hero,t,echo,echo?0:run.hit,echo?!!p.alt:!!run.held.alt,echo?0:run.windup?.progress||0,crowded?cam.s*size:0);
  g.restore()
 };
 for(const o of run.blocks)if(o.hp>0)add(o,o.h,()=>pillar(g,o,run.floor));
 for(const e of run.enemies)add(e,e.r,()=>e.dummy?art.dummy(g,e):enemy(g,e,t));
 for(const p of run.echoes)add(p,11,()=>actor(p,p.id,true));
 if(run.lure)add(run.lure,10,()=>actor(run.lure,run.held.id,true));
 for(const o of run.companions)add(o,-8,()=>{
  const pic=art.companion(o.id),near=dist(o,run.p)<24;
  const h=Math.sin(t*4.5+o.id*2)*3,dir=cam.turn?run.p.y-o.y:run.p.x-o.x;
  g.save();g.translate(Math.round(o.x),Math.round(o.y));
  g.globalAlpha=near?.46:run.exploring?1:.86;
  shadow(g,0,5,11,4);
  if(o.shine)glow(g,0,-10,36,COMPANIONS[o.id].color,Math.min(1,o.shine*2.8));
  if(dir<-3)g.scale(-1,1);
  g.translate(0,Math.round(-9+h));g.scale(1.43,1.43);
  g.drawImage(pic,-11,-10);g.restore()
 });
 const player=()=>actor(run.p,run.held.id);
 if(!crowded)add(run.p,12,player);
 list.sort((a,b)=>a[0]-b[0]);for(let [,draw] of list)draw();
 for(let b of run.bots){
  let x=b.x,y=b.y;
  if(b.spirit){
   glow(g,x,y,21,'#92ff82',.52);circle(g,x,y,8,'#6cf7a1',true);circle(g,x,y,4,milk,true);rect(g,x-14,y-3,7,3,'#aaff8b')
  }else{
   rect(g,x-11,y-6,22,13,ink);rect(g,x-9,y-4,18,9,b.heavy?'#dd7f34':'#539fb5');rect(g,x-4,y-3,8,5,b.heavy?gold:'#b7fffc');
   if(!b.drone){rect(g,x-12,y+5,24,6,ink);line(g,x,y,x+Math.cos(b.a)*16,y+Math.sin(b.a)*16,'#ffc65d',5)}
  }
 }
 crafts.raised(g,run,t);
 Kinetic.field(g,run,t,toolKit);
 effects(g,run,t,crowded?player:null);
 for(let i=0;i<63;i++){
  let x=L+((i*153.127)%ROOM_W)+Math.sin(t+i)*7,y=B-((t*(9+i%7)+i*71.58)%ROOM_H);
  g.globalAlpha=.43+Math.sin(t*1.4+i*3)*.29;rect(g,x,y,2,2,['#cdff9f','#ffab42','#ffc5ff'][run.floor])
 }
 g.globalAlpha=1;g.restore();if(!sample)scene.signs(g,run,touch);
 if(!calm&&run.hit>0){let a=g.createRadialGradient(w/2,h/2,h*.21,w/2,h/2,Math.max(w,h)*.59);a.addColorStop(0,'#ff101000');a.addColorStop(1,'#fa142d');g.globalAlpha=run.hit*1.3;rect(g,0,0,w,h,a);g.globalAlpha=1}
 if(!calm&&run.flash>0){g.globalAlpha=run.flash*.6;rect(g,0,0,w,h,milk);g.globalAlpha=1}
}
function gridCoords(rooms,turn){
 const minX=Math.min(...rooms.map(o=>o.x)),minY=Math.min(...rooms.map(o=>o.y)),maxX=Math.max(...rooms.map(o=>o.x)),maxY=Math.max(...rooms.map(o=>o.y));
 const w=maxX-minX+1,h=maxY-minY+1;
 return {cols:turn?h:w,rows:turn?w:h,cell:o=>turn?[o.y-minY,maxX-o.x]:[o.x-minX,o.y-minY]}
}
function map(c,run){
 const g=c.getContext('2d'),rooms=run.levelRooms,turn=scene.cam.turn,grid=gridCoords(rooms,turn);
 const sw=c.width/grid.cols,sh=c.height/grid.rows;
 const center=n=>{const [x,y]=grid.cell(n);return [(x+.5)*sw,(y+.5)*sh]};
 const visited=o=>o.kind!=='secret'||o.visited||rooms.some(r=>r.revealed);
 g.clearRect(0,0,c.width,c.height);
 for(let o of rooms)if(visited(o)){
  let [x,y]=center(o);
  for(let i in o.links){
   const n=run.rooms[o.links[i]];if(isThreshold(n,o)||!visited(n))continue;
   let [a,b]=center(n);line(g,x,y,a,b,o.clear&&n.clear?'#9cbccf':'#495973',3)
  }
 }
 for(let o of rooms){
  if(!visited(o))continue;
  const [x,y]=center(o),here=run.index===o.id,size=Math.min(1,sw/19,sh/16);
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(size,size);
  rect(g,-9,-7,18,14,ink);rect(g,-7,-5,14,10,here?'#fff':o.clear?'#557c87':o.kind==='fight'?'#485d75':gateColors[o.kind]);
  if(here)rect(g,-5,-3,10,6,'#07c3ff');
  if(o.keeper){
   g.save();g.translate(-6,-4);g.rotate(Math.PI*.25);
   rect(g,-6,-6,12,12,ink);rect(g,-4,-4,8,8,o.clear?'#75ffec':'#ff9566');rect(g,-2,-2,4,4,ink);g.restore()
  }
  if(o.chests?.some(b=>!b.open||b.ground&&!b.swapped)){rect(g,1,-9,9,8,ink);rect(g,3,-7,5,4,gold)}
  g.restore()
 }
 if(run.inPassage!==-1){
  const d=run.inPassage,n=run.rooms[run.room.links[d]];
  if(!isThreshold(n,run.room)){
   const [x,y]=center(run.room),[endX,endY]=center(n),[a,b]=DOORS[d],progress=clamp(Math.hypot(run.p.x-a,run.p.y-b)/BRIDGE,0,1);
   circle(g,x+(endX-x)*progress,y+(endY-y)*progress,4,'#ffdf89',true)
  }
 }
}
let prepared=false;
function prepare(){
 if(prepared)return;prepared=true;
 const build=()=>{
  for(let i=0;i<HEROES.length;i++)for(let j=-1;j<=1;j++){person(i,j);person(i,j,true)}
  for(let i=0;i<4;i++)for(let j=-1;j<=1;j++)monster(i,j);
  for(let id=0;id<3;id++)weapon(id)
 };
 if(window.requestIdleCallback)requestIdleCallback(build,{timeout:400});else setTimeout(build,32)
}
return {render,preview,companion:art.companion,exitAt:scene.exitAt,world:scene.world,point:scene.point,get camera(){return scene.cam},gridCoords,map,person,monster,weapon,gateColors,prepare,prepaint,ahead}
})();
