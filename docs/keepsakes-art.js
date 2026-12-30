'use strict';
const KeepsakesArt=(()=>{
 function draw(g,f,z,t,calm){
  const {id,form,len:d}=f,u=1-z,h=calm?.62:1;
  function line(color,width,...v){
   g.beginPath();g.moveTo(v[0],v[1]);
   for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);
   g.strokeStyle=color;g.lineWidth=width;g.stroke()
  }
  function kite(x,y,w,h,c){
   g.fillStyle=c;g.beginPath();g.moveTo(x-w,y);g.lineTo(x,y-h);g.lineTo(x+w,y);g.lineTo(x,y+h);g.closePath();g.fill()
  }
  g.globalAlpha=h*Math.min(1,z*2);g.rotate(f.a);
  if(id===4){
   if(form==='ice'){
    for(let i=0;i<3;i++){
     line('#a6ffff',1.7,-d,0,d,0);g.rotate(Math.PI/3)
    }
    return
   }
   g.globalAlpha*=.16;g.fillStyle='#78d5ff';g.fillRect(0,-16,d,32);
   g.globalAlpha=h*Math.min(.7,z);
   for(const side of [-1,1]){
    for(let x=4;x<d-12;x+=22){
     const y=side*(10+Math.sin(x/22)*3);
     line('#a5edff',1.45,x,y,x+5,side*14,x+12,y);
     if(x+4<d)kite(x,side*6,3,1.5,'#77baff')
    }
   }
   kite(d,0,6,2.7,'#f6ffff')
  }else if(id===5){
   for(const side of [-1,1])line('#8cdbff',2,-8,14*side,0,4*side,d*.7,0);
   kite(d*u,0,10,3.4,'#daffff');kite(d*u-6,0,6,1.5,'#79b9ff')
  }else if(id===6){
   if(form==='port'){
    for(const sign of [-1,1])line('#ffcf64',2.5,0,sign*9,10,sign*9,16,sign*5);
    kite(12+d*u,0,9,3,'#fff7af')
   }else{
    line('#905620',3,0,0,d,0);line('#ffedaf',1.5,0,0,d,0);
    kite(d*u,0,7,4,'#fffcbe')
   }
  }else if(id===7){
   if(form==='lock'){
    for(const i of [-1,1]){
     line('#ffab5e',2.3,i*d,-9,i*(d+3),-9,i*(d+3),9,i*d,9);
     kite(i*(d+3),0,4.5,3.5,'#fff3a1')
    }
   }else{
    for(let j=0;j<3;j++){
     const x=d*(u*.5+j*.19);
     line(j===1?'#fff8be':'#ffa652',2,x,-6,x+5,0,x,6)
    }
   }
  }else if(id===14){
   g.rotate(-f.a);
   for(const sign of [-1,1])kite(sign*6,d+2,5,2.7,'#c8b1ff');
   kite(0,d,3,6,'#fbffad')
  }else if(form==='wing'){
   for(const i of [-1,1]){
    line('#c8adff',1.8,-d,i*(7+7*u),0,0,d*.45,0);
    kite(-d*.65,i*(5+4*u),6,2.8,'#ecff96')
   }
  }else{
   for(let i=0;i<3;i++)kite(d*(.26*i+.18+u*.23),i===1?2:-2,6-i,2.7,i===1?'#f6ffb9':'#c1a2ff')
  }
 }
 return {draw}
})();
