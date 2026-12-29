'use strict';
// Local x points down the barrel. Only the underlying projectile is solid.
// These short animations never sample the combat RNG or change shot state.
const SalvoArt=(()=>{
 const sides=[-1,1],gold='#ffcc58',hot='#ff7732',red='#ed4c40',mint='#6ffff2',sky='#80caff',
  pink='#ff79b7',purple='#bf91ff',lime='#bafa75',peach='#ffd896',sin=Math.sin;
 const spectrum=['#ff6594','#ffbc57','#b7fa69','#5df9fa','#d39eff'];
 function leaf(k,x,y,a,c){
  k.p(c,x-8,y+6*a,x-5,y-a,x+8,y-5*a,x+4,y+2*a);
  k.l(x-5,y+3*a,x+4,y-2*a,k.w,1.4)
 }
 function puff(k,x,y,c,f){
  k.bx(x-8*f,y-3*f,16*f,8*f,c);
  k.bx(x-4*f,y-7*f,9*f,14*f,c);
  k.bx(x-5*f,y-4*f,6*f,4*f,k.w)
 }
 function page(k,x,y,c){
  k.p(c,x-7,y-4,x+4,y-4,x+8,y,x+6,y+6,x-8,y+6);
  k.bx(x-5,y,8,2,k.i)
 }
 function eye(k,x,y,h,c){
  k.p(c,x-16,y,x-5,y-h,x+5,y-h,x+16,y,x+5,y+h,x-5,y+h);
  k.d(x,y,11,h-1,k.i);k.d(x,y,3,h,k.w)
 }
 function fire(g,id,alt,u,c,k,f={}){
  const {l,p,bx,d,s,w,i,calm}=k;
  if(calm)u=.35;
  const v=1-u,j=1-v*v,h=6+11*j,x=12+26*j,e=f.echo?mint:null;
  switch(id){
   case 0:{ // Brass cylinder and a five-point deputy badge.
    const y=-7-12*j;
    bx(-18-8*u,y,5,9,gold);bx(-17-8*u,y+1,2,6,w);
    p(c,0,-4,x+5,0,0,4);
    g.translate(8+j*7,0);g.rotate(u*.85);
    p(e||gold,0,-13,4,-4,14,-4,6,2,9,11,0,6,-9,11,-6,2,-14,-4,-4,-4);
    d(0,0,6,6,w);bx(-1,-3,3,5,hot);break
   }
   case 2: // Two unequal plumes and a heavy sliding fore-end.
    bx(-24-6*v,5,14,5,'#9f512b');bx(-22-6*v,5,11,2,gold);
    for(const a of sides){
     const m=x+5*a,b=a*(5+j*6);
     p(e||hot,-2,a,10,0,m,b*.4,m-9,b,m-4,b*1.5,6,b);
     p(w,0,4*a,11,2*a,m-3,b,9,b*.73);
     bx(m+1,b-2,4,4,c);bx(m-9,b*1.72,6,3,peach)
    }break;
   case 3: // Three exhaust slots feed the blue deflector.
    for(let n=0;n<3;n++){
     const t=n*5-21;
     p(e||sky,t,-4,t+5,-h+2*n,t+8,-h+2*n,t+4,-4)
    }
    p(c,0,-3,x,-3,x+5,0,7,3,0,2);bx(3,-2,x*.64,3,w);bx(x-3,-2,4,3,sky);break;
   case 4:
    for(const a of sides){
     const y=a*h;
     p(c,-8,a*3,6,y*.6,x,y,10,a*4);
     p(w,3,a*5,15,a*6,x,y,7,y*.59);
     d(10+10*j,-y*.27,3,5,mint)
    }
    d(3,0,5,8,w);break;
   case 5: // The two live contacts briefly clamp a sawtooth discharge.
    for(const a of sides){
     const y=(7+5*j)*a;
     bx(-6,y-2,13,5,gold);bx(4,y-3,5,7,w);
     p(c,7,y,x*.72,y*.58,x*.55,1,x+7,0,x*.41,-y*.3,x*.5,y*.31);
     l(9,y,x*.62,y*.43,w)
    }break;
   case 7:
    for(const a of sides){
     const y=h*a;
     l(-15,y,x*.7,0,e||hot,3);l(-5,y,x*.7,0,gold);
     p(c,-8,y,-3,y*.5,11,y,3,y*.97,6,y*1.34)
    }
    p(w,0,0,x-9,-3,x,0,x-9,3);break;
   case 8: // Three shards break off their floating rails.
    for(let n=-1;n<=1;n++){
     const m=(n?x*.53:x),y=h*n;
     d(m,y,8,6,e||pink);s(m,y,5,w);
     l(-2,n*4,m-6,y,c,2.5)
    }break;
   case 9:{
    const m=22+27*j;
    p(e||mint,-12,0,12,-3,m,0,12,3);bx(2,-1,m,2,w);
    for(const a of sides){
     const y=h*a;
     l(x-10,0,5,y,sky,3);l(5,y,-5,y,w);
     p(c,0,2*a,-13,9*a,-6,2*a)
    }break
   }
   case 10: // Gravitational jaws closing around an empty slit.
    for(const a of sides){
     const y=a*(5+14*v*v);
     p(c,-9,4*a,0,y,24,y,31,4*a,18,y*.68,4,y*.68);
     l(7,y,21,y,w,3);d(31,5*a,4,3,e||pink)
    }
    d(14,0,10,5,i);break;
   case 11:{
    const m=x-7;
    p(e||hot,0,-6,x+9,-10,x,0,x+5,12,0,6);
    puff(k,m,-1,peach,1.55);
    for(const a of sides){
     bx(m+6*a-3,-4,5,6,i);bx(m+a*4-1,6,3,6,w);
     bx(-6,11*a-3,7,6,'#8993aa')
    }
    bx(m-1,3,3,8,i);break
   }
   case 12:
    for(let n=-1;n<=1;n++){
     const a=n*h*.78,m=(n?x*.5:x)-1;
     p(c,m-7,a,m-4,a-6,m+4,a-6,m+7,a,m+4,a+6,m-4,a+6);
     d(m,a,5,4,i);l(m-1,a,m+10,a,w)
    }break;
   case 13:
    eye(k,1,0,h,e||pink);
    for(const a of sides){
     l(0,h*a,10,(h+5)*a,c,3);l(13,5*a,18,11*a,w)
    }
    bx(9,-1,x,3,w);break;
   case 15:{
    const m=x*.72;
    bx(-6,-4,m,8,'#afbede');bx(0,-2,m,3,w);
    bx(m-6,-8,6,16,c);bx(m,-6,4,12,gold);bx(m-4,-7,2,12,hot);
    for(const a of sides){
     bx(m-18,h*a-2,7,4,'#c8f4ff');bx(m-13,h*a-4,5,3,w)
    }break
   }
   case 16:{
    const power=f.power??1;
    for(const a of sides){
     const y=a*(9+12*j-10*power);
     p(c,-20,17*a,2,y*.43,x,y,8,y*.22);
     leaf(k,x*.61,y,a,e||lime)
    }
    p(w,0,0,14,-2,x+3,0,14,2);break
   }
   case 18:
    for(let n=0;n<5;n++)l(n*x/6,n%2?6:-6,(n+1)*x/6,n%2?-6:6,n%2?c:w,3);
    bx(x*.82,-10,7,20,e||pink);bx(x*.82+5,-8,3,16,w);
    for(const a of sides)d(x+7,h*a,4,5,gold);
    break;
   case 19:
    for(let n=-1;n<=1;n++){
     const m=n?x*(.53+n*.16):x;
     puff(k,m,n*h,e||peach,n?.65:1);
     bx(m+1,n*h+2,5,4,c)
    }break;
   case 20:
    for(const a of sides){
     const y=(4+4*j)*a;
     bx(-24,y-2,24+x,4,e||hot);
     for(let n=0;n<3;n++)bx(7*n-17,y-4,3,8,gold)
    }
    p(w,-9,0,x-8,-4,x+13,0,x-8,4);break;
   case 21:
    puff(k,1,-h,purple,1.15);puff(k,13,-h+3,c,.9);
    p(e||gold,11,-h+3,-3,5,11,3,6,h,26,-3,13,-1,x,-h);
    l(3,3,15,0,w);break;
   case 23:
    for(const a of sides){
     const y=a*h;
     leaf(k,0,y,a,c);
     p(e||pink,-4,0,x*.31,y,x*.8,y*.91,x*.6,y*.3);
     d(x*.47,y*.66,6,3,'#ffcaef')
    }
    d(x*.7,0,8,5,gold);break;
   case 24:
    bx(-4,-13,6,26,i);
    for(let n=-1;n<=1;n++){
     const m=x*(.74+n*.21);
     l(0,n*5,m,n*h,c);page(k,m,n*h,n<0?mint:n?pink:w)
    }break;
   case 25:{
    const y=-h-4;
    for(const a of sides)p(c,0,1,13*a,-2,18*a,y,4*a,y*.61);
    l(-11,-3,4,y,gold);l(4,y,x,1,w);
    s(4,y,9,w);d(x,1,5,7,e||hot);break
   }
   case 26:
    for(let n=0;n<5;n++)l(0,0,x,(n-2)*h*.5,e||spectrum[n],3);
    p(w,-8,11,3,-12,16,10);p(c,-4,8,3,-7,11,7);break;
   case 28:
    for(const a of sides){
     const y=a*h;
     p(e||red,-18,3*a,2,y,19,y,8,6*a);
     p(w,6,y,14,y,12,4*a);
     p(e||hot,1,0,x,y*.67,x-9,a*2,x+8,0)
    }
    p(gold,5,0,15,-3,x,0,15,4);break;
   case 29:
    for(const a of sides){
     const y=a*h;
     p(e||purple,6,0,0,y,16,y);
     p(gold,8,0,4,y*.79,12,y*.79);bx(-1,y-1,18,3,c)
    }
    d(9,0,5,4,w);l(11,0,x,-9,c,3);l(11,0,x+5,7,w);break;
   default:return false
  }
  return true
 }
 function flight(g,id,alt,u,c,k,b={}){
  const {l,p,bx,d,s,w,i,calm}=k;
  if(calm)u=.17;
  const v=sin(u*23),m=(u*6)%1,e=b.echo?mint:null;
  switch(id){
   case 0:{
    const x=-20-m*15;
    p(c,x-7,-4,x+7,-2,-6,-2,x,0,-6,2,x+7,2,x-7,4,x-3,0);
    bx(x,-2,4,4,w);
    if(b.ready){
     for(const a of sides)l(-42,a*7,-13,a*3,c);
     if(b.ready===2)s(-19,0,8,w)
    }break
   }
   case 2:
    // Buckshot peels away from the two halves of the shot cup.
    for(const a of sides){
     const x=-19-5*v-3*a,y=a*(6+v);
     p(c,x,y,x-4,y*.4,-8,1*a,-12,4*a);
     bx(x-5,y-1,3,2,peach)
    }break;
   case 3:
    for(let n=0;n<3;n++){
     const x=-20-9*n,y=(n-1)*(b.squall?7:4)-3*m;
     p(n===1?w:sky,x,y+2,x+6,y-3,x+4,y+2)
    }
    if(b.squall)l(-44,-9,-15,-6,mint,2.5);break;
   case 4:{
    const a=b.arcFrost?.sign||1;
    for(let n=0;n<3;n++){
     const x=-20-11*n,y=a*(3+5*sin(u*16+n));
     d(x,y,6-n,3+n%2,c);d(x+1,y-1,3,2,w)
    }break
   }
   case 5:{
    const y=6*v;
    l(-29,y,-22,-y,c,3);l(-22,-y,-14,y*.5,w);
    bx(-34,y-3,6,6,e||gold);bx(-33,y-1,4,2,i);
    if(b.rail)bx(-32,y-2,2,4,i);break
   }
   case 7:{ // Two lit strands, a sliding knot and an ember.
    const y=v*5;
    p(e||red,-38,y,-25,-4,-15,0,-21,-1,-25,-2);
    p(c,-39,-y,-25,5,-14,0,-22,2,-25,3);
    d(-25,0,4,6,gold);bx(-42-m*6,y-2,3,3,w);break
   }
   case 8:
    if(b.starlet){d(-17,3*v,6,3,c);break}
    for(let n=0;n<3;n++){
     const a=u*9+n*2.094;
     const x=-20+sin(a)*9,y=Math.cos(a)*12;
     d(x,y,4,5,n===1?w:c);l(x,y,-6,0,c,1.5)
    }break;
   case 9:{
    const y=b.spectral?12:7,vv=4*v;
    for(const a of sides){
     p(e||mint,-8,a*2,-31,a*y+vv,-54,vv,-32,a*(y-3)+vv);
     bx(-41,a*3+vv-1,6,2,w)
    }
    if(b.spectral)d(-46,vv,9,4,w);break
   }
   case 10:
    for(let n=0;n<3;n++){
     const t=(u*2+n/3)%1,x=-10-t*33,y=(n%2?-1:1)*(5+t*12);
     p(c,x,y,x+11,y*.82,x+17,y*.23,x+8,y*.59,x,y*.5);
     d(x+4,y*.7,3,2,w)
    }break;
   case 11:
    p(e||hot,-12,-5,-35,-8,-30,-3,-53-8*v,0,-28,4,-39,7,-12,5);
    p(gold,-14,-4,-42,0,-14,4);
    p(w,-12,-2,-28,0,-12,2);
    for(const a of sides)bx(-37-m*11+3*a,a*(7+3*m)-3,7,6,'#abb2cd99');
    break;
   case 12:
    for(const a of sides){
     const y=a*(9+7*v);
     p(e||mint,-4,0,-10,y,-21,y*1.2,-14,y*.35);
     l(-18,y,-9,4*a,w,1.5)
    }
    bx(-24-m*9,-1,5,3,c);break;
   case 13:{ // A beam, not a moving hitbox. Keep every pupil between its ends.
    const len=b.length??67;
    if(len<36)break;
    const x=17+(len-34)*((u*4)%1);
    eye(k,x,0,13+2*v,c);
    if(len>128)for(const a of sides){
     const y=a*(7+4*v);
     p(e||pink,3,0,len*.14,y,len*.39,0,len*.15,y*.6);
     d(len-14,a*5,7,3,w)
    }break
   }
   case 15:
    for(let j=0;j<4;j++){
     const x=-18-(4+m*4)*j;
     l(x-3,-4,x+2,4,j%2?c:'#c1e2f2',2.6)
    }
    bx(-22-3*(4+m*4),-5,3,10,w);break;
   case 16:{
    const f=b.charge??1;
    // At full draw the archer's three arrows fly just seven units apart.
    const y=(1-f)*6+v*3;
    p(c,-17,0,-39,y-2,-53,y+1,-37,y+1);
    leaf(k,-34-19*f,y,1,e||lime);break
   }
   case 18:{
    // Running lights fill on impact with the wall, up to five rebounds.
    const lit=5-(b.bounce??5);
    for(let n=0;n<5;n++){
     const y=sin(n*1.2+u*15)*6,x=-12-7*n;
     d(x,y,3.5,n<lit?6:3,n<lit?e||pink:c)
    }break
   }
   case 19:
    for(let j=0;j<2;j++){
     const y=(j?1:-1)*(5+3*v),x=-13-10*j;
     l(x,0,x-3,y*.5,peach);l(x-3,y*.5,x,y,w);
     bx(x-1,y*1.55,3,3,c)
    }break;
   case 20:
    for(const a of sides){
     p(e||hot,-9,2*a,-34,9*a,-62,7*a,-37,6*a);
     l(-52,6*a,-31,6*a,gold);
     const x=-29-m*26;
     l(x-5,11*a,x,4*a,w)
    }break;
   case 21:
    puff(k,-26,-6+4*v,e||purple,.9);
    for(let j=0;j<3;j++){
     const y=(m*14+4*j)%14;
     l(-22-j*7,y,-25-j*7,y+5,j?sky:w,2)
    }break;
   case 23:
    for(let j=0;j<3;j++){
     const x=-15-8*j,a=j%2?-1:1,y=a*(5+3*v);
     p(c,x+5,0,x-8,-y*.5,x-3,y,x,y*.3);
     d(x-3,y,3,3,e||pink)
    }break;
   case 24:
    for(const a of sides){
     const x=-26-6*a*v,y=a*(7+5*m);
     page(k,x,y,a>0?c:e||mint);bx(x-12,y-2,3,7,w)
    }break;
   case 25:
    for(const a of sides){
     const y=(15+4*v)*a,x=-36-9*a;
     p(e||hot,-7,7*a,x,y,-56-6*v,y*1.7,x+6,y*1.26);
     d(x,y,7,4,gold);d(x-13,y*1.4,4,3,w)
    }break;
   case 26:
    for(let n=0;n<5;n++){
     const y=sin(u*11+n*1.26)*9,vv=sin(u*11+n*1.26-1.8)*10;
     p(e||spectrum[n],-6,0,-24,y,-45,vv,-23,y+3)
    }break;
   case 28:{
    const x=-23+v*6;
    p(c,-6,-6,x,-3,-31,-9,x-1,-1,-47,2,x,3,x-6,8,-8,4);
    p(e||gold,-9,-2,x-5,1,-11,4);
    d(x-12,6*v,4,2,peach);break
   }
   case 29:{
    const x=-25-m*14;
    for(const a of sides){
     const y=a*(8+4*v);
     p(c,x,0,x-6,y,x+6,y);
     bx(x-7,y-1,14,2,gold)
    }
    d(x,0,4,4,w);break
   }
   default:return false
  }
  return true
 }
 function hit(g,id,alt,u,c,k,f={}){
  const {l,p,bx,d,s,w,i,calm}=k;
  if(calm)u=.35;
  const z=1-u,v=1-z*z,x=6+16*v,h=9+17*v,e=f.echo?mint:null;
  switch(id){
   case 0:{
    // The casing stays at the gun. A spinning coin shows a ricochet.
    const a=f.ready===2?1.24:1,r=(3+5*Math.abs(Math.cos(u*7)))*a;
    for(const j of sides){
     p(c,3,j*2,19,j*9,11,j*9,21,j*h,6,j*7,13,j*8);bx(19,j*h,4,4,w)
    }
    g.translate(-x*.75,-14*sin(3.4*u));g.rotate(u*1.6);
    bx(-r,-8,r*2,16,e||hot);bx(-r+1,-10,r*2-2,16,gold);
    bx(-1,-8,3,12,w);bx(-r+1,-5,r*2-2,3,w);break
   }
   case 2:
    for(let n=-1;n<=1;n++){
     const t=x+(n?0:9),y=n*h*.73;
     p(e||hot,-x,n*5,t-8,y-5,t,y,t-8,y+5);
     l(-x+5,n*5,t-6,y,w);bx(t+3,y-2,5,4,c)
    }break;
   case 3: // Slanting drops converge on a splash.
    for(let n=-1;n<=1;n++){
     const y=3-22*z-n*4,t=8*n-y*.56;
     p(c,t+5,y-12,t+4,y,t,y+3,t-2,y);
     if(f.squall)l(t+4,y-6,t+12,y-17,w)
    }
    for(const a of sides){
     p(sky,-3,4,x*a,-h*.34,14*a,6);bx(a*x,-h*.64,4,4,w)
    }break;
   case 4:
    for(const a of sides){
     const y=h*a;
     p(c,-13,0,-8,y*.62,5,y,1,y*.42,-7,0);
     p(w,-10,0,-6,y*.53,5,y,-8,y*.33);
     p(e||sky,-9,y*.34,-23,y*.76,-17,y*.23);
     d(12,y*.61,3,7,mint)
    }break;
   case 5:
    for(const a of sides){
     const y=a*h;
     bx(-x-4,y-4,9,8,gold);bx(-x-1,y-3,4,6,w);
     p(c,-x,y,-3,y*.63,-10,y*.23,7,0,-5,y*.43,5,y*.79);
     l(-x,y,0,y*.72,w);l(0,y*.72,-8,y*.37,w)
    }
    bx(3,-3,9,6,w);break;
   case 7:
    // The barb embeds first. Two cinders climb away from its tether.
    bx(-x-8,-2,x+10,4,peach);
    for(const a of sides){
     const y=a*(7+v*8);
     p(c,7,0,-7,y,-14,y-3*a,-5,0);
     p(e||hot,-7,y*.47,-17,y-3,-13,y-14*v,-24,y-12,-14,y+2);
     d(-12,y*.7,4,3,w)
    }break;
   case 8:
    for(let n=-1;n<=1;n++){
     // Keep the cracks on the three actual return bearings.
     g.save();g.rotate(1.98*n);
     p(c,6,0,x+3,-7,x+10,0,x,7);d(x+2,0,4,5,w);
     bx(x+11,-3,4,4,e||pink);g.restore()
    }break;
   case 9:{
    const m=5+16*z*z;
    for(const a of sides){
     const y=a*m;
     l(-12,y,-16,y,e||mint,4);l(-16,y,-16,y-a*7,w,3);
     l(12,y,16,y,e||mint,4);l(16,y,16,y-a*7,w,3)
    }
    p(w,-27,0,-10,-2,x+14,0,-7,2);break
   }
   case 10: // Inward-turning tangents, leaving the void's core visible.
    g.rotate(v*1.75);
    for(let n=0;n<4;n++){
     g.rotate(Math.PI/2);
     const m=9+13*z;
     p(c,m,18,m+5,-6,m-12,-14,m-3,-2);d(m,4,2,6,w)
    }break;
   case 11:
    for(let n=-1;n<=1;n++){
     g.save();g.rotate(n*1.15);
     p(e||red,4,0,x,-6,x+12,-3,x+12,3,x,6);
     bx(x-1,-5,5,10,gold);bx(x+4,-2,6,4,w);
     g.restore()
    }
    for(const a of sides)puff(k,-x,h*.43*a,'#ad9ba2',.78);break;
   case 12:
    for(const a of sides){
     const y=a*h;
     p(c,-5,0,-x-4,y*.73,-x+4,y,-6,y*.61);
     l(-13,y*.53,-x,y*.82,w);
     d(-5,y,4,3,gold)
    }
    p(w,-19,-4,8,0,-19,4,-14,0);
    for(let n=1;n<4;n++)bx(-7*n,-4,3,8,n%2?gold:i);
    break;
   case 13:
    eye(k,-8,0,5+12*z*z,c);
    for(const a of sides){
     d(9,a*x*.71,3,6,e||pink);
     l(-10,a*8,-14,h*a,w);l(-18,a*5,-27,x*a,c,3)
    }break;
   case 15:{
    // Three embedded heads, then the fourth nail shears the row off.
    const n=1+(f.nails||0)%4;
    for(let j=0;j<n;j++){
     const y=(j-(n-1)*.5)*(n===4?9+6*v:10),m=n===4?-x:-16+8*v;
     bx(m,y-2,18,4,'#839dcc');bx(m-3,y-5,6,10,c);
     bx(m-2,y-4,3,6,w);l(m+3,y-1,m+13,y-1,w)
    }
    for(const j of sides)l(-9,j*5,-x-7,h*j,c,3);break
   }
   case 16:
    for(let n=-1;n<=1;n++){
     const t=-x+n*9,y=(n===0?-1:1)*x*.77;
     leaf(k,t,y,n===1?1:-1,n?c:w);
     p(c,t+2,y,0,n*4,12,n*5,t+7,y)
    }break;
   case 18: // The two flippers snap upward.
    for(const a of sides){
     const t=a*18,y=h-7;
     l(t,y,a*4,21-25*v,i,11);l(t,y,a*4,21-25*v,e||pink,7);
     bx(t-3,y-3,6,6,w);d(a*x,-h*.63,4,6,gold)
    }
    d(0,-h,8,7,c);bx(-5,-h-4,4,4,w);break;
   case 19:
    for(let n=-1;n<=1;n++){
     const t=n*x,y=n?n*5-5:-h;
     puff(k,t,y,peach,1.2);d(t+1,y+3,5,3,c)
    }
    for(const a of sides)p(e||hot,0,8,a*8,4,a*14,13,a*19,18,3*a,15);
    break;
   case 20:
    for(const a of sides){
     const y=h*a;
     p(e||hot,-30,y*.55,-9,y*.22,2,y,6,y*.3,28,y*.48,1,y*.12,-8,y*.13);
     l(-28,y*.55,-5,y*.23,c);l(-5,y*.23,1,y*.75,w);
     bx(14,y*.64,7,3,gold)
    }
    bx(-30,-1,62,2,w);break;
   case 21:
    g.rotate(-(f.a||0));
    puff(k,-13,-h,e||purple,1);puff(k,1,-h-3,c,1.15);puff(k,14,-h,purple,.78);
    p(gold,0,-h,-14,2,0,-3,-9,14,12,-11,0,-8,11,-h);
    l(-7,-2,5,-7,w);break;
   case 23:{
    const n=1+(f.seeds||0)%3;
    for(const a of sides)leaf(k,a*x,11,-a,c);
    for(let j=0;j<n;j++){
     const t=(j-(n-1)*.5)*15,y=(n===3?-h:-h*.6)+Math.abs(t)*.54;
     l(0,12,t,y,c,3);p(e||pink,t,y+5,t-8,y-6,t,y-3,t+8,y-6);d(t,y,3,5,w)
    }break
   }
   case 24:
    for(const a of sides){
     const y=a*x;
     page(k,-6+6*a,y,a<0?e||pink:mint);
     bx(8*a,y+1,8,2,w);bx(-8,y*1.38,12,3,c)
    }
    for(let n=0;n<3;n++)bx(-x+5*n,-5,3,10,n%2?w:c);break;
   case 25:
    g.rotate(-(f.a||0));
    p(e||hot,-29,8,-6,5,-12,-h*.9,3,0,11,-11,9,3,29,8,-3,13);
    p(w,-9,7,-4,-h*.42,8,7);
    for(let n=-2;n<=2;n++){
     const t=n*(5+7*v),y=9-7*Math.abs(n)-h*sin(3*u+n*.37)*.73;
     p('#843639',t-6,y,t+4,y-6,t+8,y+3,t+1,y+10);
     p(c,t-6,y,t+4,y-6,t+8,y,t,y+3);bx(t-2,y-3,4,3,w)
    }break;
   case 26:
    for(let n=0;n<5;n++){
     g.rotate(Math.PI*.4);
     p(e||spectrum[n],x-6,0,x+9,-8,x+1,6);
     l(x-5,0,x+2,-3,w)
    }break;
   case 28:
    for(const a of sides){
     const y=a*(7+17*z*z);
     p(c,-23,y*.51,-14,y+4*a,13,y,24,y*.5,-4,y*.62);
     for(let n=-1;n<=1;n++){
      const t=n*11;
      p(n?gold:w,t-5,y,t+3,y,t,a*2)
     }
     bx(-x,1.24*y,4,4,peach)
    }break;
   case 29:
    // The delayed cross always cuts along world axes.
    g.rotate(-(f.a||0));
    for(let n=0;n<4;n++){
     g.rotate(Math.PI/2);
     p(c,5,1,17,5,h+7,0,14,0);l(9,1,h+7,0,w,2);
     const a=5+11*z;
     bx(a,a,8,3,gold);bx(a,a,3,8,gold)
    }break;
   default:return false
  }
  return true
 }
 return {fire,flight,hit}
})();
