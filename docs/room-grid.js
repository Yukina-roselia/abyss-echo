'use strict';
// The room seed owns both the floor silhouette and the solids. Keep rooms on
// the common world stride, carrying each exit to the bridge on a short neck.
const RoomGrid=(()=>{
 const cache=new WeakMap();
 const forms=['hall','vault','elbow','cross','transept','steps','gallery','wings'];
 const key=(i,j)=>i+18+37*(j+9);
 const same=(a,b,p)=>Math.abs(a.x-b.x)<a.w+b.w+p&&Math.abs(a.y-b.y)<a.h+b.h+p;
 function rects(map,id,tile){
  // Coalesce equal spans across rows. A shot against a six-tile wall should
  // collide with one face and never bounce inside an internal tile edge.
  const out=[];
  let last=new Map();
  for(let j=-9;j<=9;j++){
   const next=new Map();
   for(let i=-18;i<=18;){
    if(map[key(i,j)]!==id){i++;continue}
    const lo=i;
    while(i<=18&&map[key(i,j)]===id)i++;
    const k=(lo+18)*38+i+18;
    let b=last.get(k);
    if(b){b.y+=16;b.h+=16}
    else{
     b={tile,x:CX+(lo+i-1)*16,y:CY+j*32,w:(i-lo)*16,h:16,hp:Infinity};
     out.push(b)
    }
    next.set(k,b)
   }
   last=next
  }
  return out
 }
 function make(r){
  const rng=seeded((r.seed^0x349d189b)>>>0),rand=n=>Math.floor(rng()*n);
  const boss=r.kind==='boss',landing=r.kind==='landing';
  const fighting=['fight','elite','trial'].includes(r.kind),first=r.id===0&&r.floor===0&&fighting;
  const w=landing?13:boss?17+rand(2):fighting?14+rand(5):12+rand(4);
  const h=landing?7:boss?9:fighting?7+rand(3):6+rand(3);
  const form=landing?0:boss?[0,1,5][rand(3)]:rand(forms.length);
  const xs=rand(2)?-1:1,ys=rand(2)?-1:1,cut=3+rand(3),arm=Math.floor(w*.49)+rand(3);
  function body(i,j){
   const x=i*xs,y=j*ys,a=Math.abs(x),b=Math.abs(y);
   if(a>w||b>h)return false;
   // The three forge chests have fixed anchor points. Reserve enough room
   // either side for the player and the falling weapon in a cut-out wing.
   if(a<=3||b<=2||r.kind==='forge'&&a<=7&&b<=5)return true;
   switch(form){
    case 1:return w-a+h-b>=(boss?2:cut);
    case 2:return x<=arm-2||y<=2; // offset L
    case 3:return a<=arm||b<=h-4;
    case 4:return y<=2||a<=arm;
    case 5:return a<=w-(b>h-2?(boss?2:4):b>h-4?2:0);
    case 6:return a<=arm||y*(x<0?-1:1)<h-3;
    case 7:return a<=4||a>=arm+3||b<=h-3;
    default:return true
   }
  }
  const map=new Uint8Array(37*19),tiles=[],links=r.links||{};
  for(let j=-9;j<=9;j++)for(let i=-18;i<=18;i++){
   const exit=landing?i>13&&Math.abs(j)<=1:
    Math.abs(j)<=2&&(links[i>0?0:2]!=null||i>0&&r.keeper)||
    Math.abs(i)<=2&&links[j>0?1:3]!=null;
   if(body(i,j)||exit)map[key(i,j)]=1
  }
  const open=(i,j)=>Math.abs(i)<=18&&Math.abs(j)<=9&&!!map[key(i,j)];
  const walls=rects(map,0,'rim');
  if(fighting){
   // Make one to four islands with at least two tiles of clearance. All
   // shapes have a route around both ends, even for a large ground elite.
   const pieces=[[[0,0],[1,0],[2,0]],[[0,0],[1,0],[2,0],[3,0],[4,0]],
    [[0,0],[1,0],[0,1],[1,1]],[[0,0],[0,1],[0,2],[1,2],[2,2]],
    [[0,0],[0,1],[1,1],[2,1],[2,2]],[[0,0],[1,0],[2,0],[1,1]]];
   const groups=first?1:2+rand(r.floor>0?3:2);
   let type=rand(2);
   for(let n=0;n<groups;n++){
    for(let trial=0;trial<100;trial++){
     const u=rand(2*w-3)-w+2,v=rand(2*h-3)-h+2,rot=rand(2),sx=rand(2)?1:-1,sy=rand(2)?1:-1;
     const piece=pieces[rand(pieces.length)].map(([a,b])=>[u+sx*(rot?b:a),v+sy*(rot?a:b)]);
     if(piece.some(([i,j])=>{
      if(Math.abs(i)<3&&Math.abs(j)<3||Math.abs(i)>w-2||Math.abs(j)>h-2)return true;
      if(first&&Math.abs(i)<=7||Math.abs(i)>=12&&Math.abs(j)<3||Math.abs(j)>=5&&Math.abs(i)<3)return true;
      if((r.keeper||r.kind==='trial')&&Math.abs(i)>=11&&Math.abs(j)<4)return true;
      for(let b=j-2;b<=j+2;b++)for(let a=i-2;a<=i+2;a++)if(map[key(a,b)]!==1)return true;
      return false
     }))continue;
     for(const [i,j] of piece){
      tiles.push({i,j,tile:type?'pit':'brick'});map[key(i,j)]=2+type
     }
     type=1-type;break
    }
   }
  }
  const solids=walls.concat(rects(map,2,'brick'),rects(map,3,'pit'));
  const pillars=[];
  if(fighting){
   for(const b of baseRoomBlocks({...r,clear:false,wide:true})){
    const dx=Math.abs(b.x-CX),dy=Math.abs(b.y-CY);
    if(dx<84&&dy<84||dx<86&&dy>147||dx>=370&&dy<82||first&&dx<184)continue;
    if(dx+b.w+49>32*w+16||dy+b.h+49>32*h+16)continue;
    if(solids.some(a=>same(a,b,61))||pillars.some(a=>same(a,b,60)))continue;
    pillars.push(b)
   }
  }
  return {open,tiles,solids,pillars,form:forms[form],width:w*2+1,height:h*2+1}
 }
 function plan(r){
  if(!r||r.kind!=='landing'&&(!r.geometry||r.kind==='camp'||r.kind==='range'))return null;
  let result=cache.get(r);
  if(!result){result=make(r);cache.set(r,result)}
  return result
 }
 function build(r){
  const layout=plan(r);
  if(!layout)return baseRoomBlocks(r);
  const items=layout.solids.slice();
  for(const b of layout.pillars)if(!b.box||!r.clear)items.push({...b});
  return items
 }
 return {get:plan,build}
})();
