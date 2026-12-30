'use strict';
const ReplayUI=(()=>{
 const panel=document.getElementById('memory-track'),mode=document.getElementById('track-mode'),count=document.getElementById('track-count'),timeline=document.getElementById('timeline'),g=timeline.getContext('2d');
 const trim=(n,a,b)=>Math.max(a,Math.min(n,b));
 function path(g,r){
  if(r.room.clear)return;
  const z=r.echoes[0],rec=z?z.rec:r.history,from=z?z.idx:0;
  if(rec.length-from<5||!z&&r.p.skillCD>1.6)return;
  let moved=0;
  g.save();
  g.globalAlpha=z?.72:.56;
  for(let i=from+4;i<rec.length;i+=4){
   const a=rec[i-4],b=rec[i],length=Math.hypot(a.x-b.x,a.y-b.y);
   if(length<.6)continue;
   moved+=length;
   // A dotted line under the actors shows the path that is still to be played.
   if(length>24){
    Art.rect(g,(a.x+b.x)*.5-1,(a.y+b.y)*.5+10,3,3,'#6aeaff')
   }
   Art.rect(g,b.x-1,b.y+10,3,3,'#103758');Art.rect(g,b.x-1,b.y+9,3,3,z?'#fff4a4':'#6afff9')
  }
  if(moved>48){
   const a=rec[from];g.globalAlpha=.78;
   for(let i=from;i<rec.length;i++){
    let q=rec[i];if(q.shot){Art.rect(g,q.x-2,q.y+9,5,5,'#6c482b');Art.rect(g,q.x-2,q.y+8,5,5,'#ffd57a')}
   }
   if(!z){g.translate(Math.round(a.x),Math.round(a.y)+10);g.rotate(Math.PI*.25);g.fillStyle='#102d47';g.fillRect(-6,-6,12,12);g.strokeStyle='#66fff6';g.lineWidth=2;g.strokeRect(-6,-6,12,12);g.fillStyle='#e5fffe';g.fillRect(-2,-2,4,4)}
  }
  g.restore()
 }
 let last=-1;
 function show(r){
  const z=r.echoes[0],p=r.p,hide=r.room.clear;
  if(panel.hidden!==!!hide)panel.hidden=!!hide;
  if(hide)return;
  if(last===r.step)return;last=r.step;
  let rec=z?z.rec:r.history,offset=180-rec.length,head=z?offset+z.idx:179;
  if(z&&z.silent)head=z.idx;
  let amount=0,combo=r.time<r.chordUntil,ready=p.skillCD<=.001;
  const color=combo?'#fff0a8':z?'#67ffef':ready?'#5aeadf':'#69b2ef';
  g.clearRect(0,0,180,15);g.fillStyle='#172f47';g.fillRect(0,7,180,1);
  for(let j=0;j<180;j+=3){
   const frame=rec[j-offset],prev=rec[j-offset-2];
   let v=frame&&prev?Math.hypot(frame.x-prev.x,frame.y-prev.y):0;
   let amp=frame?1+trim(Math.round(v*.42),0,4):0;
   g.fillStyle=frame?(z&&j<head?'#346e89':v?color:'#457790'):'#2b465e';
   g.fillRect(j,7-amp,2,amp*2+1)
  }
  for(let i of [0,60,120,179]){g.fillStyle='#98bccf';g.fillRect(i,0,1,2);g.fillRect(i,13,1,2)}
  for(let j=0;j<rec.length;j++)if(rec[j].shot){
   amount++;let x=trim(offset+j,1,178);g.fillStyle=z&&x<head?'#8c8162':'#ffb44b';g.fillRect(x-1,1,3,13);
   g.fillStyle=z&&x<head?'#c1ad82':'#fff8b7';g.fillRect(x,1,1,11)
  }
  if(z){g.fillStyle='#fff';g.fillRect(head-1,0,2,15)}
  let name=combo?'回响合击':z?'重演 × '+r.echoes.length:ready?'回响就绪':'回响记录';
  let label=combo?'累计 '+r.chords+' 次':z&&z.silent?'自主射击':amount+' 击  /  '+(rec.length/60).toFixed(1)+'s';
  const art=Synergy.live(r);
  if(art&&r.held===art.g&&r.weapon===art.w&&!combo)name=art.name;
  if(mode.textContent!==name)mode.textContent=name;
  if(count.textContent!==label)count.textContent=label;
  panel.classList.toggle('active',!!z);panel.classList.toggle('chord',combo);
 }
 return {show,path}
})();
