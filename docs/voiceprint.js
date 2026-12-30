'use strict';
// These are gestures, not note sequences. Times below are measured from the
// trigger, in ms. The mixer accepts [sample, rate, gain, start, length] in s.
// Keep every one-shot finite, even with the longer legacy sample bank.
const ShotVoices=(()=>{
 const fallback=Object.freeze({
  bark:'bang',pump:'lever',twang:'whip',zip:'rift',clank:'sword',
  hiss:'tear',splash:'break',flap:'wind',buzz:'laser',peal:'crystal',
  coil:'beam',crack:'cannon',whirr:'lever',swish:'blade',frost:'glass',pulsejet:'thump'
 });
 const hit=(sample,rate,level,start,span)=>[sample,rate,level/100,start/1000,span/1000];

 // The start of a draw is deliberately short and quiet. It has no completion
 // sound queued behind it: drawing can be cancelled, and nock signals ready.
 function windup(id,alt=false){
  switch(id){
   case 6:return [hit('swish',.66,21,0,202),hit('nick',1.66,14,64,102)];
   case 16:return [hit('wood',1.36,16,0,166),hit('hiss',.83,14,28,225)];
   case 22:return [hit('clank',.72,16,0,123),hit('splash',.8,10,41,146)];
   case 25:return [hit('crystal',1.67,20,0,230),hit('wisp',1.65,14,41,277)];
   case 45:return [hit('punch',.75,14,0,114),hit('coil',.75,19,26,333)];
   case 46:return [hit('frost',1.42,16,0,121),hit('twang',.62,19,54,205)];
   case 49:return alt?[hit('beam',.79,16,0,235),hit('void',1.74,15,19,352)]:[];
   case 51:return [hit('whirr',1.76,23,0,183),hit('click',.92,27,153,82)];
   case 74:return [hit('pump',1.4,19,0,141),hit('buzz',1.07,16,59,260)];
   case 78:return [hit('peal',.64,23,0,246),hit('clank',.68,11,87,157)];
   case 81:return [hit('nick',1.54,18,0,102),hit('bells',2.1,21,31,321)];
   case 84:return [hit('wood',1.54,14,0,171),hit('click',.81,18,83,88)];
   case 92:return [hit('lever',1.52,22,0,147),hit('nick',1.24,14,132,146)];
   case 100:return [hit('wood',.87,15,0,185),hit('growl',1.6,11,49,185)];
   case 104:return [hit('laser',1.83,14,0,103),hit('crystal',1.11,17,62,238)];
   case 109:return alt?[hit('pump',.91,19,0,204),hit('glass',1.3,13,83,174)]:[];
   case 110:return [hit('flap',.96,22,0,226),hit('wind',.82,18,68,251)];
   case 115:return [hit('orb',.76,16,0,142),hit('charge',2.42,15,23,301)];
   case 119:return [hit('coil',.81,16,0,223),hit('peal',1.07,20,134,237)];
   default:return []
  }
 }
 // step is zero based. For cycling weapons it is the projectile's phase,
 // so interrupted runs or a time spent in the other form don't rotate it.
 function get(id,alt=false,step=0,power=1){
  const n=step>>>0,odd=n%2,third=n%3===2;
  const p=Number.isFinite(power)?Math.max(0,Math.min(1,power)):1,full=p>=.99;
  switch(id){
   // Sidearms. The sixth revolver shot already triggers the jackpot cue.
   // Give the rapidly spinning barrels a much shorter tail than the pumps.
   case 0:return n%6===5
    ?[hit('crack',1.63,28,0,165),hit('clank',1.47,19,71,113)]
    :[hit('bark',1.06,44,0,137),hit('click',.89,35,59,78),hit('nick',1.41,21,111,95)];
   case 1:return third
    ?[hit('sword',.91,35,0,179),hit('swish',.8,37,14,181),hit('thump',1.27,19,73,119)]
    :[hit('blade',odd?1.57:1.23,41,0,164),hit(odd?'whip':'hiss',1.65,23,38,93)];
   case 2:return [hit('crack',.88,41,0,245),hit('thump',.77,42,4,205),hit('pump',1.14,40,195,187),hit('clank',1.61,18,361,103)];
   case 3:return [hit('bark',odd?1.81:1.9,29,0,62),hit(third?'drum':'click',third?1.91:1.49,third?17:22,12,46)];
   case 4:return [hit('frost',1.48,33,0,139),hit('glass',1.08,27,42,155),hit('peal',1.91,25,105,180)];
   case 5:return [hit('zip',.93,38,0,166),hit('rift',1.74,23,49,133),hit('zip',1.46,25,102,142),hit('pulsejet',1.03,24,151,191)];
   case 6:{ // 月牙. One audible pass per revolution, including half draw.
    const turns=1+Math.floor(p*2.02),gap=(195+145*(turns-1))/turns;
    const out=[hit('swish',1.18,36,0,165),hit('sword',1.55,19+7*p,23,111)];
    if(turns>1)out.push(hit('blade',1.57,36,gap,150));
    if(turns>2)out.push(hit('swish',.96,35,2*gap,159));
    return out
   }
   case 7:return [hit('twang',1.39,41,0,155),hit('tear',.96,27,17,176),hit(odd?'hiss':'wood',1.72,18,91,112)];
   case 8:return [hit('orb',1.47,35,0,202),hit('nick',1.91,22,37,89),hit('crystal',1.63,33,74,157)];
   case 9:return [hit('crack',1.26,41,0,247),hit('void',1.96,27,27,331),hit('lever',1.48,32,245,211)];
   case 10:return [hit('pulsejet',.71,42,0,238),hit('void',1.21,34,15,560),hit('coil',.8,21,281,280)];
   case 11:return [hit('cannon',1.04,40,0,295),hit('hiss',.8,27,14,264),hit('boom',1.39,25,69,320),hit('pump',.92,25,263,207)];
   case 12:return [hit('buzz',1.9,31,0,141),hit('orb',2.1,25,38,117),hit('buzz',1.32,18,72,104)];
   case 13:return [hit('laser',1.21,26,0,118),hit(odd?'zip':'coil',2.1,17,15,69)];
   case 14:return [hit('swish',.78,34,0,184),hit('smash',1.17,26,48,159),hit('hiss',.82,22,170,183)];
   case 15:return [hit('clank',1.72,29,0,78),hit('pump',2.15,25,16,91)];
   case 16:return full
    ?[hit('twang',.87,42,0,203),hit('wind',1.05,34,13,198),hit('swish',1.36,29,52,145)]
    :[hit('twang',1.53-.39*p,33+6*p,0,139),hit('flap',1.57,23,35,117),hit('whip',1.96,17,68,92)];
   case 17:return [hit('sword',.71,30,0,213),hit('wind',.97,32,13,165),hit('blade',1.34,36,134,161),hit('clank',1.2,18,229,121)];
   case 18:return [hit('pump',1.85,34,0,136),hit('orb',2.1,29,13,124),hit('clank',1.85,20,98,91)];
   case 19:return [hit('click',.78,34,0,91),hit('bark',1.82,27,43,103),hit('orb',2.31,26,109,118),hit('bang',1.63,27,181,115)];
   case 20:return [hit('pulsejet',.83,39,0,204),hit('crack',1.33,35,11,245),hit('beam',.91,23,37,289),hit('hiss',1.34,19,264,183)];
   case 21:return [hit('rift',1.5,30,0,149),hit('whip',1.22,27,29,140),hit('drum',1.1,21,107,140)];
   case 22:return full
    ?[hit('clank',third?.6:odd?.71:.65,30,0,132),hit('thump',third?.58:.63,third?43:40,19,196),hit('splash',odd?.88:.78,29,155,177),hit('pulsejet',.94,18,205,106)]
    :[hit('clank',(odd?1.1:1.16)-.26*p,27,0,115),hit('drum',third?.97:1.08,21+9*p,24,124),hit('splash',1.52,15,151,94)];
   case 23:return [hit('tear',1.77,31,0,111),hit('flap',2.01,26,18,105),hit('wood',1.96,14,66,101)];
   case 24:return [hit('drum',1.76,28,0,108),hit('flap',1.42,24,16,113),hit('drum',1.82,17,141,91)];
   case 25:{ // 天陨星图. The actual impacts have their own sound in Drawshot.
    const out=[hit('peal',1.09,36,0,165),hit('swish',1.4,30,10,156)];
    if(p>.36)out.push(hit('wind',1.14,37,135,173));
    if(p>.77)out.push(hit('swish',.87,28,260,193));
    return out
   }
   case 26:return [hit('crystal',1.71,45,0,182),hit('zip',1.64,27,11,114),hit('glass',1.82,22,86,113)];
   case 27:return [hit('blade',1.32,34,0,162),hit('clank',1.76,22,18,166),hit('swish',1.67,33,152,155),hit('wind',1.08,32,303,165)];
   case 28:return [hit('hiss',1.04,23,0,101),hit(odd?'growl':'tear',1.72,16,3,81)];
   case 29:return [hit('rift',.84,29,0,223),hit('blade',1.08,34,17,194),hit('sword',1.43,21,156,177)];

   // The relics retain identifiable mechanisms even without a target. The
   // return sounds here are limited to movements with a fixed reversal time.
   case 30:return third
    ?[hit('nick',1.54,31,0,91),hit('swish',1.78,31,13,103),hit('sword',1.93,27,94,106)]
    :[hit('nick',1.72,29,0,91),hit('whip',1.82,35,4,113)];
   case 31:return [hit('glass',1.66,23,0,138),hit('flap',1.97,26,42,119),hit('crystal',2.05,24,87,126),hit('buzz',2.08,16,129,113)];
   case 32:return [hit('wood',.93,31,0,234),hit('hiss',.72,36,8,253),hit('wind',.79,31,55,245),hit('pump',1.3,25,217,164)];
   case 33:return [hit('flap',.91,39,0,164),hit('tear',1.69,21,32,110),hit('flap',1.5,25,82,122),hit('flap',1.84,22,152,105)];
   case 34:return [hit('clank',1.34,26,0,129),hit('whirr',1.87,27,18,159),hit('zip',1.06,23,103,182)];
   case 35:return third
    ?[hit('click',.81,46,0,83),hit('peal',.75,35,19,198),hit('void',2.11,20,49,274)]
    :[hit('click',odd?.85:1.14,47,0,88),hit('whirr',1.86,25,8,112),hit('click',odd?1.2:.76,36,139,87)];
   case 36:return [hit('flap',.71,33,0,195),hit('growl',1.39,24,18,188),hit('wisp',2.08,22,113,226)];
   case 37:return [hit('sword',1.04,26,0,157),hit('frost',1.06,28,16,178),hit('swish',1.53,26,27,129)];
   case 38:return [hit('pump',.88,38,0,226),hit('wood',1.21,28,24,190),hit('buzz',.9,22,102,262),hit('buzz',1.66,17,295,146)];
   case 39:return [hit('buzz',.69,22,0,241),hit('swish',.92,34,14,224),hit('pulsejet',1.04,23,59,148),hit('buzz',1.48,17,214,156)];
   case 40:return [hit('bark',1.58,31,0,101),hit('glass',1.91,19,11,102),hit('bark',1.84,23,42,99)];
   case 41:return [hit('flap',.8,33,0,204),hit('clank',1.56,23,27,118),hit('whip',1.43,35,214,126)];
   case 42:return [hit('coil',1.23,23,0,193),hit('peal',1.89,28,21,133),hit('peal',1.69,24,86,147),hit('peal',1.47,21,151,159)];
   case 43:return [hit('splash',.63,30,0,260),hit('pulsejet',.65,30,29,218),hit('wisp',.78,28,74,495),hit('hiss',.71,23,308,203)];
   case 44:return [hit('wood',1.67,28,0,144),hit('coins',1.61,34,21,198),hit('click',.89,30,118,84),hit('wood',2.07,19,179,123)];
   case 45:return full
    ?[hit('punch',.69,48,0,198),hit('swish',.68,32,5,179),hit('break',1.16,33,88,241),hit('pulsejet',.7,25,98,221)]
    :[hit('punch',1.42-.56*p,33+9*p,0,130+58*p),hit('wind',1.47-.54*p,29,6,157)];
   case 46:return full
    ?[hit('twang',1,40,0,211),hit('frost',.84,31,27,220),hit('glass',1.55,21,115,154),hit('peal',1.4,25,205,193)]
    :[hit('twang',1.62-.42*p,33,0,133),hit('glass',1.69-.37*p,22+5*p,31,128)];
   case 47:return alt
    ?[hit('cannon',.81,38,0,278),hit('growl',1.1,24,14,246),hit('hiss',.71,24,145,244),hit('pump',1.22,31,249,201)]
    :[hit('bang',1.56,31,0,84),hit('hiss',odd?2:1.53,17,9,75)];
   case 48:return alt
    ?[hit('flap',1.27,34,0,148),hit('splash',1.61,23,22,133),hit('swish',1.71,26,72,111),hit('flap',1.97,24,121,108)]
    :[hit('tear',.89,31,0,166),hit('splash',1.21,19,13,142),hit('tear',1.42,24,210,137),hit('tear',1.73,19,422,114)];
   case 49:
    if(!alt)return [hit('beam',1.83,24,0,136),hit('nick',1.77,24,14,83),hit('laser',2.08,17,43,90)];
    return full
     ?[hit('void',1.38,31,0,476),hit('pulsejet',.74,38,4,221),hit('growl',.83,20,105,243),hit('rift',.87,20,296,225)]
     :[hit('void',2.21-.38*p,24,0,288),hit('orb',1.17-.3*p,27+5*p,7,167)];
   case 50:return [hit('clank',1.07,33,0,135),hit('punch',1.05,29,26,133),hit('break',1.96,16,73,104)];
   case 51:return full
    ?[hit('twang',1.16,35,0,179),hit('whirr',1.64,29,18,166),hit('clank',2.14,19,113,97),hit('nick',1.62,18,195,101)]
    :[hit('whip',1.87-.51*p,36,0,136),hit('click',1.11,31,44,77)];
   case 52:return [hit('hiss',1.76,24,0,104),hit('orb',2.17,28,23,129),hit('splash',1.89,16,87,106)];
   case 53:return [hit('pump',1.69,34,0,153),hit('twang',1.16,37,4,193),hit('crystal',1.84,32,99,203)];
   case 54:return [hit('wood',1.47,32,0,159),hit('swish',1.36,26,12,125),hit('wood',1.95,26,145,125)];
   case 55:return [hit('whip',.91,34,0,184),hit('whirr',1.15,30,37,236),hit('coil',1.41,21,94,202)];
   case 56:return [hit('wood',.76,31,0,247),hit('thump',1.03,32,16,173),hit('hiss',1.29,21,138,229)];
   case 57:return third
    ?[hit('peal',.76,44,0,272),hit('pulsejet',.87,28,24,172),hit('bells',1.87,27,64,289)]
    :[hit('peal',odd?1.46:1.07,40,0,237),hit('coins',1.97,29,28,188),hit('crystal',1.41,26,41,168)];
   case 58:return [hit('whip',.79,49,0,197),hit('nick',1.45,25,55,87),hit('clank',1.91,23,109,93),hit('hiss',1.42,20,138,128)];
   case 59:return [hit('hiss',.91,27,0,191),hit('bark',1.62,30,47,128),hit('orb',1.86,22,140,164),
     third?hit('bang',1.91,29,259,124):hit('coins',1.75,24,188,184)];
   case 60:return [hit('blade',1.34,39,0,153),hit('click',.72,36,33,91),hit('clank',1.45,31,162,121),hit('zip',1.62,23,171,122)];
   case 61:return third
    ?[hit('splash',1.3,24,0,105),hit('frost',1.5,25,12,121),hit('glass',2,14,61,84)]
    :[hit('splash',1.95,21,0,86),hit('hiss',1.73,20,11,79)];
   case 62:return third
    ?[hit('drum',.69,44,0,236),hit('rift',1.3,22,55,156),hit('zip',1.03,27,103,181),hit('drum',1.01,23,173,164)]
    :[hit('drum',odd?1.04:.82,42,0,224),hit('pulsejet',1.18,21,103,162)];
   case 63:return [hit('glass',.73,28,0,230),hit('hiss',.66,27,22,295),hit('coins',.8,31,68,307),hit('wind',.91,25,255,214)];
   case 64: // Pawn's double step, straight rook rush, knight's sidestep.
    if(third)return [hit('wood',1.92,27,0,121),hit('wisp',2.2,22,13,219),hit('clank',1.41,23,106,137)];
    if(n%3===1)return [hit('wood',.96,30,0,213),hit('swish',.8,35,11,205)];
    return [hit('wood',1.47,29,0,143),hit('click',.9,24,21,89),hit('wood',1.76,27,113,151)];
   case 65:return [hit('flap',1.44,31,0,137),hit(['crystal','growl','hiss','frost'][n%4],[1.61,1.77,.76,1.16][n%4],26,26,173),
     hit(['wood','tear','flap','glass'][n%4],1.6,18,104,129)];
   case 66:return [hit('growl',2.1,20,0,124),hit('flap',1.04,37,15,163),hit('flap',1.37,28,98,135),hit('wind',.86,22,164,153)];
   case 67:return [hit('sword',1.11,31,0,163),hit('peal',1.34,27,5,186),hit('swish',1.49,27,112,113),hit('swish',1.19,25,224,129)];
   case 68:{ // Metal, wood, water, fire, earth share the compass latch.
    const i=n%5;
    return [hit('whirr',1.81,30,0,153),hit(['sword','wood','splash','tear','drum'][i],[1.1,1.35,.97,.92,.8][i],29,19,169),hit('crystal',1.33,29,125,186)]
   }
   case 69:return [hit('crack',.73,41,0,273),hit('clank',.88,26,86,135),hit('clank',1.17,24,172,141),hit('hiss',.81,33,258,268)];

   // Workshop. Timing follows the stage changes in Stances and the projectile
   // trains in Workshop. On-hit effects and parry cues stay on their own bus.
   case 70:return [hit('clank',.68,36,0,206),hit('pulsejet',1.31,27,12,128),hit('peal',.91,21,55,181)];
   case 71:return [hit('wood',1.89,24,0,87),hit('click',.81,32,33,71),hit('click',1.29,29,66,58),hit('nick',1.42,25,99,102)];
   case 72:return [hit('clank',1.54,24,0,133),hit('wood',1.1,27,25,142),hit('tear',.81,31,176,198),hit('nick',1.09,23,207,131)];
   case 73:return [hit('whirr',1.74,30,0,202),hit('buzz',1.63,24,12,219),hit('swish',.87,26,361,166),hit('click',1.08,29,503,74)];
   case 74:return full
    ?[hit('buzz',.87,31,0,310),hit('whirr',1.87,31,12,246),hit('clank',1.77,19,167,121),hit('zip',.92,31,293,163)]
    :[hit('buzz',1.65-.44*p,25,0,139+128*p),hit('nick',1.48,24,38,118)];
   case 75:return [hit('clank',.78,28,0,181),hit('coins',.66,33,26,265),hit('splash',.84,23,145,194),hit('whirr',1.29,30,310,214)];
   case 76:return [hit('tear',.72,30,0,202),hit('wind',.94,34,11,193),hit('frost',.88,26,185,215)];
   case 77:{
    const out=[hit('punch',1.57,28,0,118),hit('blade',1.56,24,3,115),hit('wood',1.6,27,135,112)];
    if(third)out.push(hit('swish',.93,31,269,149));
    return out
   }
   case 78:{
    const out=[hit('drum',.75,33,0,175),hit('peal',.66,38,71,202+88*p)];
    if(p*2.02>=1)out.push(hit('peal',.95,27,187,217));
    if(p*2.02>=2)out.push(hit('bells',1.64,33,303,330));
    return out
   }
   case 79:return [hit('click',.67,41,0,103),hit('pump',1.32,30,4,171),hit('blade',.74,30,126,205),hit('clank',.7,23,212,171)];
   case 80:return [hit('whirr',1.94,31,0,175),hit('wind',.71,37,14,237),hit('growl',1.9,17,131,174),hit('hiss',.92,24,201,233)];
   case 81:return full
    ?[hit('crystal',1.37,42,0,181),hit('blade',1.16,37,137,168),hit('blade',1.77,31,289,157),hit('peal',.89,37,549,236)]
    :[hit('crystal',1.94,32,0,169),hit('flap',1.39,30,87+42*p,141),hit('nick',1.65,23,165+83*p,114)];
   case 82:return [hit('hiss',1.34,24,0,144),hit('nick',1.6,25,4,86),hit('nick',1.61,25,66,89),hit('nick',2.16,31,136,81)];
   case 83:return [hit('whip',1.07,35,0,141),hit('wood',1.22,28,14,171),hit('drum',1.78,21,205,116)];
   case 84:return full
    ?[hit('wood',.85,30,0,205),hit('twang',.81,41,7,211),hit('whip',1.21,27,41,136)]
    :[hit('wood',1.53,24,0,116),hit('twang',1.74-.4*p,33,31,121+61*p)];
   case 85:return [hit('glass',1.3,25,0,154),hit('splash',1.42,22,19,159),hit('tear',.78,24,76,184)];
   case 86:return [hit('nick',.86,36,0,128),hit('wood',1.75,25,9,136),hit('clank',1.91,16,99,92)];
   case 87:return [hit('orb',.71,33,0,232),hit('splash',1.05,21,52,173),hit('flap',1.47,26,162,162)];
   case 88:return [hit('orb',1.67,27,0,109),hit('tear',1.91,19,21,79)];
   case 89:return [hit('thump',.82,39,0,184),hit('swish',.69,35,12,207),hit('break',1.34,19,109,149)];
   case 90:return [hit('splash',1.87,26,0,129),hit('orb',1.52,25,32,152),hit('orb',1.09,24,115,181),hit('flap',1.46,20,165,113)];
   case 91:return odd
    ?[hit('zip',1.54,29,0,114),hit('nick',1.11,24,21,104),hit('coil',1.19,17,64,128)]
    :[hit('coil',1.76,25,0,122),hit('clank',1.7,24,21,86)];
   case 92:return full
    ?[hit('pump',.91,35,0,217),hit('twang',.7,38,6,212),hit('sword',.91,23,32,161),hit('whirr',1.79,29,182,193)]
    :[hit('lever',1.61,31,0,147),hit('twang',1.39-.29*p,34,7,154),hit('whirr',1.93,20,95,134)];
   case 93:return [hit('bark',.89,36,0,154),hit('pulsejet',.75,28,15,194),hit('buzz',.68,21,39,259),hit('hiss',.88,20,126,231)];
   case 94:return [hit('click',.63,47,0,111),hit('flap',1.62,28,19,108),hit('whirr',1.98,26,111,126),hit('click',1.24,39,270,69)];
   case 95:return [hit('wood',.72,28,0,213),hit('break',1.55,24,68,152),hit('nick',1.56,24,158,119)];
   case 96:return [hit('whirr',1.16,32,0,217),hit('click',.98,35,79,74),hit('clank',1.72,21,134,119),hit('click',.76,32,193,93)];
   case 97:return third
    ?[hit('nick',1.06,31,0,158),hit('zip',.97,26,59,164),hit('rift',1.68,20,93,144)]
    :[hit('nick',1.51,30,0,106),hit('tear',1.48,21,37,124),hit('zip',1.73,17,61,118)];
   case 98:return [hit('swish',1.03,38,0,209),hit('flap',1.31,24,31,135),hit('wind',.79,25,236,231)];
   case 99:return [hit('pulsejet',1.14,32,0,152),hit('whip',1.03,33,13,168),hit('zip',1.87,19,89,125),hit('zip',1.42,16,172,134)];

   case 100:return full
    ?[hit('twang',.77,36,0,214),hit('crack',1.05,31,11,227),hit('hiss',.97,21,124,179),hit('growl',1.33,17,173,195)]
    :[hit('twang',1.25,33,0,156),hit('hiss',1.39-.32*p,22+5*p,24,158)];
   case 101:return third
    ?[hit('clank',1.21,25,0,154),hit('rift',.91,25,21,182),hit('zip',1.56,23,84,137),hit('zip',.89,21,162,140)]
    :[hit('clank',1.72,26,0,114),hit('zip',1.14,25,31,161),hit('beam',1.87,14,65,145)];
   case 102:
    if(alt)return [hit('splash',.79,35,0,249),hit('tear',.85,25,20,221),hit('pulsejet',.92,22,113,210)];
    return [hit('orb',1.91,26,0,104),hit(['flap','buzz','crystal'][n%3],1.75,24,24,109)];
   case 103:return [hit('wind',.76,33,0,226),hit('wood',1.26,26,18,147),hit('flap',1.37,27,109,174),hit('flap',1.08,23,224,158)];
   case 104:return full
    ?[hit('twang',1.24,38,0,146),hit('beam',1.7,22,17,182),hit('zip',1.39,21,64,156),hit('laser',1.15,21,241,172)]
    :[hit('twang',1.64,31,0,126),hit('laser',1.77-.29*p,23,13,136)];
   case 105:return [hit('whirr',1.18,32,0,222),hit('clank',1.41,24,23,148),hit('whirr',1.94,24,163,149),hit('clank',.92,17,291,146)];
   case 106:return [hit('flap',.75,33,0,207),hit('nick',.96,23,22,158),hit('growl',.93,20,53,214),hit('bells',1.72,29,123,316)];
   case 107:return [hit('frost',.76,32,0,249),hit('crystal',.86,31,29,258),hit('glass',1.34,17,180,193),hit('glass',1.84,16,265,154)];
   case 108:return [hit('click',.94,39,0,79),hit('laser',2.28,31,32,85),hit('laser',2.28,28,153,85),hit('laser',2.28,25,274,85)];
   case 109:
    if(!alt)return [hit('zip',1.61,24,0,129),hit('glass',1.94,21,12,108),hit('beam',1.28,19,29,149)];
    return full
     ?[hit('crack',1.13,34,0,188),hit('coil',1.57,22,7,155),hit('crack',1.7,28,180,151),hit('frost',1.76,16,214,133)]
     :[hit('crack',1.85-.47*p,29,0,149),hit('glass',1.17,21,43,142)];
   case 110:return full
    ?[hit('flap',.91,33,0,205),hit('twang',.89,34,25,195),hit('growl',.9,22,107,256),hit('hiss',1.06,18,222,191)]
    :[hit('flap',1.35,33,0,143),hit('whip',1.59-.43*p,30,39,144)];
   case 111:return [hit('hiss',.87,25,0,206),hit('orb',1.09,27,3,117),hit('orb',.79,24,95,134),
     third?hit('pulsejet',1.03,33,190,171):hit('orb',1.11,26,190,134)];
   case 112:return [hit('swish',.91,36,0,194),hit('wisp',1.39,23,21,339),hit('coins',1.12,30,147,237)];
   case 113:return third
    ?[hit('bark',.98,33,0,131),hit('pulsejet',1.19,23,16,135),hit('growl',1.6,19,42,155)]
    :[hit('bark',1.38,31,0,134),hit('buzz',1.49,22,13,146)];
   case 114:return alt
    ?[hit('splash',.67,33,0,253),hit('wind',.65,36,29,263),hit('splash',1.18,24,241,211),hit('swish',1.1,26,282,154)]
    :[hit('orb',1.41,25,0,178),hit('splash',1.31,21,26,136),hit('splash',1.81,21,114,132),hit('orb',.88,20,164,141)];
   case 115:return full
    ?[hit('coil',.81,27,0,219),hit('void',1.79,29,9,374),hit('laser',1.81,19,114,189),hit('rift',1.14,19,227,178)]
    :[hit('coil',1.45-.39*p,23,0,154),hit('orb',1.03-.25*p,26,31,183)];
   case 116:return [hit('chest',1.43,35,0,311),hit('growl',2.09,21,6,139),hit('flap',1.35,26,244,133),hit('punch',1.38,25,488,137)];
   case 117:return [hit('beam',.71,26,0,287),hit('frost',1.47,21,29,169),hit('peal',1.72,27,134,215),hit('bells',1.54,29,219,282)];
   case 118:return alt
    ?[hit('splash',.76,31,0,251),hit('splash',1.21,23,71,222),hit('wind',.67,29,115,238),hit('smash',.8,21,379,186)]
    :[hit('break',.73,27,0,237),hit('thump',1.28,26,60,154),hit('thump',.95,28,160,178),hit('thump',.68,33,260,205)];
   case 119:return full
    ?[hit('twang',.83,43,0,209),hit('peal',1.07,32,11,217),hit('swish',1.31,27,101,165),hit('bells',1.52,32,211,360)]
    :[hit('twang',1.45-.31*p,34,0,161),hit('crystal',1.4,32,41,163)];
   case 120: // The continuous ray has a quiet glass edge over overlapping water jets.
    return [hit('beam',1.23,19,0,122),hit('splash',1.95,14,8,73),hit('frost',1.68,11,37,66)];
   case 121: // Three air cuts tighten into the electrical core's discharge.
    return [hit('swish',.95,36,0,184),hit('clank',1.36,22,26,116),hit('swish',1.84,24,95,106),hit('zip',1.22,22,160,165)];
   case 122:
    return [hit('flap',odd?2.09:1.74,36,0,94),hit('nick',1.91,21,11,79),hit('zip',third?1.92:1.51,22,34,131)];
   default:return []
  }
 }
 // One extra mono recording under the moving parts. Trigger density, not
 // fire-button state, decides whether a jet is igniting or sustaining.
 function attack({id,alt,step=0,power=1},gap){
  const key=id+(alt?'b':''),p=Number.isFinite(power)?Math.max(0,Math.min(1,power)):1;
  const hold=gap<.205&&[13,28,61,120].includes(id);
  const end=id===0?step%6===5:[1,30,35,62,97,113,121].includes(id)&&step%3===2;
  const alternate=step%2&&!alt&&[1,3,15,40,47,88,91,122].includes(id);
  const pick=key+(hold?'s':end?'x':alternate?'r':'');
  // A light tap keeps the tip, a full draw releases the entire body.
  const punch=(p>=.99?1:.72+p*.19)*(gap<.062?.82:gap<.145?.92:1);
  // Crossfade sliding windows of the same texture. Rapid triggers need
  // shorter windows so a haste bonus doesn't double the sustained level.
  return hold?[pick,1,punch,0,.105+Math.min(.14,gap)]:[pick,1.15-.15*p,punch,0,p>=.99?1:.108+.1*p]
 }
 return Object.freeze({get,windup,fallback,attack})
})();
