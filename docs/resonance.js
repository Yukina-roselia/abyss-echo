'use strict';
// A single mix bus handles loop crossfades and choking of repeated effects.
// One data file per track works online and in an extracted file:// build.
const Sound=(()=>{
 let audition='',ctx,music,fxBus,master,limiter,bank,impactBank,responseBank,burstBank,killBank,want='',active=null,paused=false,low=false;
 const pending=new Set(),meta={},encoded={},played={},loaded=new Map(),errors=[];
 const soundtrack={camp:'炉边晚风',moss:'苔庭来信',marsh:'浮萤夜话',forge:'铜心沸点',foundry:'发条纪元',astral:'群星航线',mirror:'镜中余月',boss:'裂隙之王',
  lord11:'棘冠之下',lord20:'悬丝夜曲',lord21:'逆风断羽',
  lord12:'熔脊奔袭',lord22:'黄铜围城',lord23:'铁索逆拍',
  lord13:'群星失序',lord24:'镜面赋格',lord25:'零点回旋'};
 const trim={camp:.90,moss:.91,marsh:.90,forge:1.01,foundry:1.095,astral:.97,mirror:1.13,boss:.96};
 const crown=room=>'lord'+bossFor(room);
 const fieldTunes=['moss','marsh','forge','foundry','astral','mirror'];
 const levels={music:42,fx:76};
 const voices={
  // Sample, rate, gain, delay, max length. Transients precede their tails.
  quickdraw:[['nick',1.08,.35],['punch',1.46,.51,.029],['glass',1.73,.24,.07,.14]],
  jackpot:[['lever',2,.3],['cannon',1.66,.43,.022,.27],['crystal',1.43,.36,.09,.27]],
  piledrive:[['smash',.88,.53],['drum',.79,.44,.026,.21]],
  cloudburst:[['rift',1.67,.29,0,.15],['nick',1.33,.18,.041,.15]],
  hailstone:[['glass',.82,.46],['tear',1.35,.44,.033],['glass',1.28,.31,.074,.29]],
  livewire:[['nick',.83,.36],['rift',1.32,.28,.029,.17],['nick',1.56,.21,.103,.13]],
  firecord:[['tear',1.6,.33],['bang',.83,.25,.04,.17]],
  retrace:[['wisp',2.05,.32,0,.19],['orb',1.88,.31,.05,.23]],
  ghostshot:[['charge',1.48,.28,0,.34],['laser',2.27,.27,.038,.26]],
  windward:[['sword',1.28,.36],['crystal',1.72,.27,.055,.18]],
  slug:[['bang',1.24,.66],['punch',1.2,.44,.012]],shot:[['thump',.85,.81],['cannon',1.7,.39,.01,.54],['lever',1.7,.22,.23,.16]],
  rapid:[['bang',1.89,.44],['drum',1.55,.26,.012,.114]],rivet:[['click',.67,.53],['nick',.92,.5,.014]],
  frost:[['glass',1.35,.44],['orb',1.67,.59]],shock:[['smash',1.5,.46],['rift',1.44,.56,.02]],
  burn:[['tear',1.05,.38],['whip',.75,.55]],split:[['blade',1.87,.32],['orb',1.37,.53]],
  pierce:[['punch',1,.62],['cannon',1.28,.32,.005,.65],['sword',1.31,.16,.018]],
  void:[['charge',1.85,.19,0,.44],['void',1.41,.45,.014,.71]],
  rocket:[['great',1.54,.41,0,.38],['boom',1.84,.5]],seeker:[['wind',1.58,.41],['orb',1.7,.44,.072]],
  laser:[['orb',2.37,.37],['laser',1.58,.115,.01,.105]],
  bow:[['whip',1.21,.52],['wind',1.51,.26,.023]],pinball:[['sword',1.79,.28],['orb',2.24,.5]],
  popcorn:[['nick',1.28,.47],['bang',1.65,.35,.054],['orb',1.84,.48,.095]],
  tempest:[['smash',1.39,.41],['sword',.78,.27,.02]],thorn:[['tear',1.45,.44],['wind',1.94,.23,.014]],
  carbon:[['drum',1.51,.43],['click',1.21,.24,.127]],meteor:[['boom',1.61,.39,0,.48],['orb',.84,.5]],
  prism:[['crystal',1.9,.48],['nick',1.48,.37]],dragon:[['wood',1.31,.23,0,.19],['tear',.87,.26,.014,.21]],
  rift:[['rift',1.1,.43],['orb',.85,.48,.024],['sword',.57,.23,.12]],
  blade:[['blade',1.3,.38]],sabre:[['wind',.98,.63],['blade',1.4,.27,.032]],
  moon:[['blade',1.24,.52],['whip',1.31,.28,.088]],scythe:[['whip',.67,.52],['sword',.71,.22,.047]],
  dawn:[['blade',.84,.55],['wood',1.57,.38,.068]],hammer:[['wind',.58,.39],['smash',.69,.53,.08],['drum',.65,.58,.095]],
  orbitals:[['blade',1.74,.38],['blade',1.16,.31,.083]],edge:[['tear',1.56,.29,0,.127],['nick',1.22,.31]],
  cleave:[['tear',1.01,.38,0,.136],['bang',.79,.41,0,.178]],deflect:[['sword',1.59,.46],['glass',1.73,.2]],
  riposte:[['sword',1.13,.53],['crystal',1.75,.42,.024]],rapier:[['whip',1.63,.52],['click',1.42,.34]],
  trident:[['blade',.83,.51],['glass',1.27,.35]],parasol:[['wind',1.17,.54],['coins',1.79,.22,.05,.22]],
  bugs:[['orb',1.24,.53],['crystal',2.14,.23,.078]],bellows:[['wood',.76,.49],['wind',.69,.61,.032]],
  paper:[['whip',1.32,.49],['tear',1.86,.33]],pin:[['click',.89,.48],['sword',1.5,.32,.04]],
  clock:[['click',1.19,.59],['click',.85,.41,.136]],tome:[['wisp',1.56,.38,0,.38],['tear',.71,.33]],
  hive:[['lever',1.88,.32],['charge',2.27,.21,.04,.31]],disc:[['blade',1.49,.28],['orb',.74,.56]],
  mirror:[['glass',1.61,.36],['orb',1.5,.45,.026]],stars:[['bells',1.46,.19,0,.4],['orb',1.32,.47]],
  whale:[['great',1.24,.45],['boom',.96,.38,.032,.64]],dice:[['coins',2,.29,0,.22],['drum',1.86,.38]],
  confirm:[['nick',1.6,.21,0,.098]],critical:[['glass',1.7,.35,0,.18],['click',1.34,.48]],
  kill:[['break',1.38,.43,0,.29]],box:[['break',.95,.42]],boom:[['cannon',1,.52,0,.88]],
  foe:[['orb',1.76,.25]],dash:[['wind',.87,.72],['void',2.7,.21,.021,.24]],
  // Short, fixed-pitch action cues. Elastic pop, drawn string, two wooden
  // knocks, unfurling leaves, growl, fuse latch, crossed blades, star chime.
  tellPounce:[['drum',1.75,.19,0,.1],['orb',2.48,.21,.046,.129]],
  tellBow:[['wood',1.56,.18,0,.126],['whip',.92,.26,.068,.13]],
  tellBash:[['wood',1.98,.21,0,.099],['wood',1.21,.2,.084,.125]],
  tellBond:[['crystal',1.38,.32,0,.16],['wisp',2.27,.18,.019,.2]],
  tellCharge:[['growl',1.58,.17,0,.182],['thump',1.23,.2,.084,.118]],
  tellDrop:[['click',.79,.38],['lever',1.92,.25,.014,.133],['click',1.48,.38,.145]],
  tellLunge:[['sword',1.87,.17,0,.11],['sword',1.13,.18,.078,.136]],
  tellTrap:[['laser',2.14,.21,0,.092],['crystal',.86,.29,.068,.15]],
  warn:[['charge',2.87,.26,0,.32],['orb',1.4,.39,.054]],beam:[['rift',.99,.37],['beam',2.12,.18,0,.29]],
  roar0:[['growl',.79,.63],['wood',.7,.33,.11]],roar1:[['boom',.71,.63],['growl',.66,.43,.21]],roar2:[['wisp',.8,.58],['void',.73,.46,.3]],
  // Entrance layers are reused in the nine separate arrival mixes.
  roar20:[['bells',1.76,.36,0,.63],['tear',.68,.53,.07],['growl',1.41,.4,.19]],
  roar21:[['wind',.72,.68],['wisp',1.63,.49,.08],['blade',.77,.38,.32]],
  roar22:[['lever',.67,.44],['lever',.81,.37,.14],['cannon',.65,.61,.28]],
  roar23:[['sword',.51,.52],['nick',.73,.36,.09],['growl',.62,.55,.17]],
  roar24:[['glass',.76,.55],['wisp',1.29,.46,.09],['glass',1.12,.36,.22]],
  roar25:[['click',.81,.49],['click',1.21,.37,.15],['bells',.68,.52,.28,1.32],['rift',.71,.23,.31]],
  slam:[['thump',.73,.69,0,.241],['boom',1.22,.41,.019,.271]],phase:[['smash',.68,.55],['wisp',1.27,.39,.013]],
  ward:[['chest',.85,.64],['crystal',.62,.4,.065]],hurt:[['punch',.72,.67],['tear',.78,.59,.017]],
  shatter:[['glass',.68,.56],['drum',.83,.33,.049]],dead:[['cannon',.68,.48],['wisp',.66,.41,.16]],
  click:[['click',1.39,.28]],swap:[['lever',1.73,.38,0,.19]],reload:[['lever',1.34,.47]],
  chord:[['orb',1.13,.4],['crystal',1.13,.52,.05]],combo:[['crystal',1.87,.4]],
  echo:[['void',1.93,.51],['bells',1.38,.23,.09,.8]],coin:[['coins',2.05,.24,0,.24]],
  ascend:[['chest',1.63,.36],['bells',1.19,.5,.103,1.46]],reward:[['crystal',.98,.58],['coins',1.49,.26,.07,.32]],
  win:[['sword',.84,.32],['crystal',1.23,.39,.09]],room:[['wood',.78,.32],['void',2.05,.19,.01,.45]],
  gateOpen:[['lever',.56,.26,.18],['wisp',.85,.29,.29,.84]],
  gateTune:[['crystal',.88,.45],['orb',.72,.26,.035,.42]],
  gateIn:[['void',.69,.59,0,.95],['wind',.68,.49,.12,.69],['rift',.95,.4,.24,.53]],
  gateOut0:[['wood',.91,.37],['wisp',1.05,.42,.08,.68]],
  gateOut1:[['thump',.75,.38],['great',.98,.27],['wind',1.22,.34,.13,.64]],
  gateOut2:[['orb',.88,.32],['bells',.82,.37,.07,.96],['wisp',1.55,.28,.11,.72]],
  unlockBox:[['chest',1.1,.62],['coins',1.24,.42,.15,.76]],pickup:[['lever',1.87,.34,0,.23],['crystal',1.36,.55,.048]],
  focus:[['wisp',2.59,.33,0,.47],['crystal',1.07,.54,.16]],mote:[['crystal',2.2,.24,0,.16]],
  depleted:[['click',.74,.5],['orb',.74,.37,.019]],spark:[['orb',1.87,.36]],
  step:[['nick',.74,.089,0,.063]],bridge:[['wood',1.67,.13,0,.089]],
  morph:[['lever',.83,.52],['click',1.6,.57,.085],['crystal',1.51,.26,.11]],
  nock:[['click',1.32,.41],['crystal',1.65,.42,.014,.39]],trace:[['orb',1.85,.33],['lever',1.89,.19,.02,.21]],
  windup:[['charge',1.22,.27,0,.63],['rift',2.13,.19,0,.48]],release:[['whip',.73,.52],['smash',1.18,.42,.032]],
  gauntlet:[['punch',.71,.67],['wind',.66,.55,.016]],icebow:[['whip',1.12,.5],['glass',.87,.51,.042]],
  heater:[['bang',1.55,.47],['wood',1.34,.32,.012,.13]],magma:[['thump',.63,.75],['boom',.83,.58,.052]],
  ink:[['tear',.97,.43],['whip',1.31,.47,.043]],scroll:[['wind',1.62,.36],['blade',1.23,.36,.036],['orb',2.2,.31,.087]],
  sunshot:[['laser',1.46,.11,0,.115],['bang',1.53,.42]],eclipse:[['void',.85,.58],['cannon',.72,.36,.08],['wisp',.85,.34,.29]],
  pickaxe:[['sword',.69,.42],['punch',.89,.47,.08]],sling:[['lever',1.97,.42,0,.19],['whip',1.78,.51,.017]],
  bubble:[['orb',2.18,.46],['orb',1.61,.33,.051]],flarebow:[['wind',1.72,.58],['wood',1.85,.38,.035]],
  bamboo:[['wood',1.75,.58],['whip',1.71,.5,.052]],hook:[['sword',1.26,.46],['lever',.91,.35,.047]],
  pine:[['nick',.89,.58],['drum',1.22,.58,.045]],bell:[['crystal',.93,.47],['bells',1.45,.28,.036,.53]],
  whip:[['whip',1.11,.72],['tear',1.69,.33,.05]],firework:[['bang',1.42,.43],['orb',1.89,.37,.074],['orb',2.22,.34,.15]],
  shears:[['blade',1.97,.57],['click',.84,.53,.11]],glacier:[['glass',1.53,.31,0,.18],['wind',2.14,.28,.018,.174]],
  thunderdrum:[['drum',.77,.76],['rift',.79,.51,.061]],hourglass:[['nick',1.49,.46],['void',1.53,.36,.09,.61]],
  chess:[['wood',1.63,.51],['orb',.89,.59,.064]],seasons:[['wisp',2.04,.33,0,.56],['crystal',1.26,.44]],
  ravens:[['blade',.79,.44],['wisp',1.74,.29,.032,.41]],goldblade:[['sword',.95,.58],['blade',1.56,.43,.117]],
  compass:[['lever',1.62,.42],['crystal',1.73,.39,.06],['orb',.81,.44,.16]],
  locomotive:[['cannon',.86,.65],['lever',.59,.46,.044],['great',.88,.35,.16],['drum',.83,.4,.35]],
  // Workshop tools. Contact, charge release and finishing blows have their
  // own cues, so leave room for them in the dry swing. The rake, top and
  // chain have a quieter second transient at their reversal.
  strike70:[['thump',1.25,.47],['sword',.79,.33,.014,.28],['bells',.69,.16,.028,.27]],
  strike71:[['wood',1.61,.3,0,.077],['click',.86,.35,.033],['click',1.09,.28,.066],['nick',1.44,.34,.099,.12]],
  strike72:[['wood',.92,.27,0,.18],['lever',1.28,.28,.018,.18],['tear',.83,.33,.175,.23]],
  strike73:[['whip',1.14,.28],['orb',1.18,.36,.044,.27],['wind',.7,.29,.295,.25],['nick',1.28,.21,.49,.08]],
  strike74:[['lever',1.61,.29,0,.26],['beam',.84,.19,0,.26],['laser',1.26,.14,.11,.18]],
  strike75:[['lever',.79,.38,0,.27],['coins',.72,.28,.018,.25],['lever',1.42,.29,.315,.19]],
  strike76:[['wood',1.08,.31,0,.19],['wind',.69,.37,.017,.24],['glass',1.4,.16,.13,.14]],
  strike77:[['blade',.9,.27,0,.17],['punch',1.53,.29,.014,.14],['whip',1.28,.27,.132,.14]],
  strike78:[['drum',.65,.41],['bells',.63,.46,.009,.69],['sword',.57,.18,.031,.4]],
  strike79:[['click',.7,.32],['click',.85,.3,.096],['blade',.66,.26,.128,.25],['smash',.84,.2,.209,.26]],
  strike80:[['tear',.86,.32,0,.26],['drum',1.84,.32,.012,.12],['wood',1.56,.23,.164,.32]],
  strike81:[['chest',1.65,.34],['wisp',1.62,.26,.019,.48],['bells',1.23,.32,.115,.55],['blade',.95,.19,.21,.26]],
  // Pneumatic darts, ricochets, liquids and early mechanical launchers.
  cast82:[['wind',1.4,.28,0,.155],['orb',1.84,.24,0,.088],['orb',1.99,.25,.052,.09],['orb',2.45,.28,.106,.101]],
  cast83:[['whip',.82,.34],['wood',1.14,.31,.027,.18],['drum',1.72,.23,.23,.16]],
  cast84:[['wood',1.85,.26,0,.14],['whip',1.08,.33,.015],['wind',1.14,.28,.063]],
  cast85:[['glass',.85,.25,0,.23],['orb',.78,.36,.018,.31],['tear',1.23,.22,.116,.19]],
  cast86:[['wood',1.78,.28,0,.15],['nick',.87,.42,.021],['click',1.26,.24,.105]],
  cast87:[['orb',.68,.33,0,.31],['lever',1.12,.25,.055,.19],['wisp',1.82,.21,.124,.34]],
  cast88:[['orb',1.6,.32,0,.108],['tear',1.79,.22,.023,.115]],
  cast89:[['thump',.9,.42],['wind',.77,.38,.029],['break',1.37,.21,.215,.17]],
  cast90:[['orb',1.58,.35,0,.184],['orb',1.09,.29,.049,.21],['glass',.72,.17,.102,.16]],
  cast91:[['punch',1.71,.39,0,.14],['laser',.78,.19,.01,.143],['click',1.3,.18,.082]],
  cast92:[['lever',.73,.37,0,.28],['sword',.69,.28,.035,.3],['wind',1.42,.31,.076]],
  cast93:[['bang',.82,.4],['great',1.76,.41,.01,.44],['beam',1.36,.17,.076,.32]],
  // Camera shutter, planted traps, clockwork and charged ranged weapons.
  cast94:[['click',.58,.48],['lever',1.7,.31,.019,.133],['click',1.38,.32,.105],['crystal',1.24,.24,.129,.154]],
  cast95:[['wood',.79,.36,0,.21],['break',1.69,.23,.079,.21],['nick',1.14,.23,.19]],
  cast96:[['lever',1.49,.34,0,.23],['click',.83,.34,.109],['click',.68,.33,.194],['drum',1.45,.25,.207]],
  cast97:[['tear',1.76,.32,0,.144],['nick',1.42,.25,.038],['laser',1.1,.17,.056,.129]],
  cast98:[['blade',1.02,.32],['wind',.82,.36,.054],['wind',1.38,.32,.282]],
  cast99:[['thump',1.45,.4],['whip',.91,.32,.022],['rift',1.42,.19,.095,.26]],
  cast100:[['punch',.8,.39],['wood',1.1,.23,.031,.24],['boom',1.35,.2,.085,.47]],
  cast101:[['sword',1.09,.33,0,.21],['rift',1.28,.23,.021,.263],['beam',.64,.15,.079,.21]],
  cast102:[['orb',2.12,.29,0,.121],['glass',1.1,.21,.027,.127]],
  cast102b:[['tear',.71,.37,0,.31],['orb',.82,.32,.047,.32],['smash',1.32,.22,.14,.21]],
  cast103:[['wind',.71,.43],['wind',1.24,.31,.137],['chest',1.46,.27,.208,.27]],
  cast104:[['whip',1.31,.25],['orb',1.28,.19,.01,.19],['beam',1.53,.19,.026,.26],['crystal',1.07,.25,.124,.25]],
  cast105:[['lever',.88,.36,0,.22],['lever',1.47,.28,.137,.24],['nick',.69,.24,.282,.137]],
  cast106:[['tear',.92,.33,0,.213],['growl',1.38,.2,.03,.36],['bells',.86,.25,.137,.41]],
  cast107:[['glass',.7,.3,0,.31],['orb',1.01,.26,.026],['crystal',.83,.27,.16,.32]],
  cast108:[['nick',1.12,.37],['orb',1.98,.26,.021,.118],['orb',1.98,.23,.176,.118],['great',1.28,.38,.21,.42]],
  cast109:[['laser',1.07,.21,0,.17],['orb',1.66,.28,.02,.152],['glass',1.46,.14,.038,.12]],
  cast109b:[['punch',.93,.38],['rift',.91,.24,.01,.33],['beam',1.22,.2,.138,.265]],
  // Heavy and legendary gear. Keep tails quiet enough for attack warnings.
  cast110:[['wind',.81,.38],['growl',.96,.2,.046,.54],['whip',.8,.31,.145]],
  cast111:[['orb',.94,.32,0,.22],['wisp',1.51,.26,.031,.34],['orb',1.15,.29,.195,.22]],
  cast112:[['blade',1.15,.28,0,.2],['wisp',1.26,.34,.038,.52],['coins',.91,.28,.129,.29]],
  cast113:[['bang',.96,.37,0,.183],['wood',1.29,.21,.014,.155],['boom',1.87,.16,.033,.2]],
  cast114:[['orb',1.29,.33,0,.22],['wind',.79,.28,.027],['orb',.86,.29,.122,.25]],
  cast114b:[['wind',.64,.4],['smash',.72,.28,.045,.38],['tear',.97,.27,.289,.31]],
  cast115:[['void',1.36,.48,0,.59],['orb',.69,.3,0,.33],['rift',.81,.21,.24,.39]],
  cast116:[['chest',1.04,.43],['growl',2.03,.21,.058,.24],['wisp',1.97,.24,.143,.33],['nick',1.65,.25,.354]],
  cast117:[['beam',.89,.21,0,.46],['crystal',.94,.28,.061],['bells',1.47,.34,.124,.56]],
  cast118:[['thump',.77,.36],['drum',.87,.31,.116],['break',.74,.25,.225,.34],['cannon',1.48,.18,.233,.48]],
  cast118b:[['great',.85,.56,0,.58],['wind',.68,.36,.037],['wind',.91,.31,.126],['smash',.68,.3,.265,.33]],
  cast119:[['sword',.75,.31,0,.29],['whip',.87,.32,.027],['orb',1.4,.28,.087],['bells',1.15,.36,.17,.62]],
  // All six traps use the same short double warning before distinct impacts.
  trapWarn:[['orb',1.9,.31,0,.112],['orb',1.9,.27,.134,.107],['click',.92,.18,.134]],
  trap0:[['lever',1.5,.28,0,.13],['sword',1.09,.28,.03,.182]],
  trap1:[['orb',.74,.26,0,.224],['wind',1.37,.28,.066,.15]],
  trap2:[['boom',1.58,.19,0,.28],['tear',1.06,.26,.025,.246]],
  trap3:[['thump',.76,.35],['smash',.93,.24,.013,.235]],
  trap4:[['glass',.84,.26,0,.24],['nick',1.17,.23,.057,.145]],
  trap5:[['beam',1.35,.21,0,.25],['rift',1.72,.17,.051,.174]],
  // Each pair shares one timbre with the passive so it reads as one character.
  fanCast:[['lever',1.83,.39],['wind',1.31,.39,.035,.23],['nick',1.23,.35,.092],['crystal',1.71,.36,.203,.23]],
  skill0:[['lever',1.36,.66],['lever',1.73,.61,.103],['sword',.88,.44,.23]],
  skill1:[['drum',.68,.68],['lever',.67,.62,.11],['bells',1.49,.4,.28,.95]],
  passive0:[['click',1.78,.43],['coins',1.84,.3,.043,.19]],
  skill2:[['wind',.67,.69],['sword',1.24,.6,.082],['blade',1.84,.37,.29]],
  skill3:[['sword',.67,.54],['blade',1.42,.51,.081],['sword',1.32,.52,.179],['blade',1.78,.45,.262]],
  passive1:[['blade',1.22,.46],['nick',1.53,.45,.036]],
  skill4:[['wisp',.74,.53],['glass',.59,.64,.06],['crystal',1.12,.46,.29]],
  skill5:[['crystal',.69,.56],['glass',1.12,.59,.11],['smash',1.52,.47,.31]],
  passive2:[['glass',1.86,.28],['crystal',1.91,.33,.039]],
  skill6:[['lever',.76,.61],['thump',1.29,.62,.14],['lever',.92,.54,.26],['thump',1.14,.43,.39]],
  skill7:[['charge',1.04,.58],['smash',1.45,.49,.11],['laser',.78,.17,.209,.54]],
  passive3:[['lever',1.12,.48],['wind',1.47,.5,.05],['wind',1.32,.48,.21]],
  skill8:[['wind',.76,.63],['whip',.91,.56,.07],['tear',1.42,.52,.22]],
  skill9:[['wind',.59,.56],['bells',1.57,.42,.05,.73],['wisp',1.92,.51,.14]],
  passive4:[['whip',1.87,.44],['wisp',2.07,.36,.053,.33]],
  skill10:[['void',.79,.59],['blade',.68,.53,.06],['growl',1.23,.38,.177]],
  skill11:[['growl',.83,.49],['wisp',.68,.54,.11],['bells',.66,.31,.27,1.5]],
  passive5:[['void',1.52,.52],['glass',.88,.44,.096]],
  skill12:[['smash',.81,.63],['sword',.58,.52,.071],['bells',.79,.51,.23,1.2]],
  skill13:[['growl',1.03,.49],['wind',.77,.54],['drum',.63,.46,.167]],
  passive6:[['smash',1.22,.52],['crystal',.84,.51,.069]],aftershock:[['punch',.84,.58],['great',1.39,.44,.017,.34]],
  skill14:[['void',1.91,.36],['bells',1.04,.49,.033],['crystal',1.44,.48,.21]],
  skill15:[['wisp',1.21,.46],['orb',.97,.59],['orb',1.38,.53,.084],['orb',1.8,.46,.196],['bells',1.33,.34,.27]],
  passive7:[['orb',.86,.47],['crystal',1.21,.43,.048]],starping:[['orb',1.13,.34],['crystal',1.61,.41,.025]],
  comet:[['wind',1.79,.39],['orb',1.52,.39,.029]],
  pulse:[['orb',.84,.52],['wood',1.31,.39]]
 };
 // Friendly impacts are short afterbeats. They never occupy a warning slot,
 // even when an anchor drops in the same frame as an enemy's wind-up.
 const weaponFeedback={
  // Rising splashes, a three-part returning cut, and a single latching click.
  // No low thud, frost crack or electric distress cue from player ailments.
  summonRay:[['splash',1.18,.22,0,.152],['flap',1.55,.18,.037,.145],['peal',1.94,.22,.098,.188]],
  starCatch:[['swish',1.49,.195,0,.127],['swish',1.86,.16,.074,.118],['clank',1.56,.18,.15,.114]],
  starPin:[['lever',1.65,.2,0,.109],['tin',1.39,.18,.021,.143]]
 };
 const friendlyFX={
  ...weaponFeedback,
  arcRelay:[['spark',1.28,.16,0,.081],['buzz',1.81,.15,.047,.073],['spark',2.13,.115,.094,.085]],
  allyBlast:[['thud',1.13,.19,0,.139],['ember',1.4,.13,.024,.104]],
  kernelPop:[['orb',2.2,.14,0,.08],['grit',1.42,.15,.018,.064]],
  pineSnap:[['woodchip',1.27,.22,0,.116],['thud',1.39,.17,.027,.097]],
  petalPop:[['flap',1.72,.17,0,.096],['spark',1.89,.14,.043,.089]],
  rail:[['clank',1.36,.22,0,.124],['whirr',1.84,.2,.043,.136]],
  meteorLand:[['thud',.8,.22,0,.142],['shard',1.34,.16,.024,.11]],
  tidalBreak:[['splash',1.13,.19,0,.118],['woodchip',1.23,.15,.012,.086]],
  fistRock:[['heavy',.93,.23,0,.149],['drybone',1.34,.17,.046,.097]],
  drillArc:[['buzz',1.45,.15,0,.124],['spark',1.58,.18,.033,.087]],
  anchorLand:[['tin',.82,.2,0,.143],['thud',.83,.19,.029,.136]],
  axeFall:[['clank',.94,.2,0,.128],['woodchip',.9,.18,.012,.14]],
  plowIce:[['frost',1.23,.19,0,.145],['grit',1.74,.16,.042,.089]],
  lotusClose:[['swish',1.37,.16,0,.135],['peal',1.59,.16,.056,.152]],
  cast120:ShotVoices.get(120),cast121:ShotVoices.get(121),cast122:ShotVoices.get(122)
 };
 for(const [cue,parts] of Object.entries(friendlyFX)){
  voices[cue]=parts.map(([sample,...row])=>[ImpactVoices.fallback[sample]||sample,...row])
 }
 // Three sound families for each guardian. A first-hit articulation, a
 // longer second movement and a falling answer for a successful counter.
 // Sample names are local to the lazy response bank. Every layer keeps a
 // fallback in the starter bank for slow or unavailable audio downloads.
 const rescue={
  branch:'growl',gale:'wind',feather:'whip',auger:'lever',trapdoor:'smash',drive:'charge',
  escapement:'click',weight:'drum',rushup:'tear',maul:'boom',shear:'sword',rattle:'coins',ironstop:'wood',
  smallbud:'orb',largeBud:'wisp',sizzle:'wind',flareUp:'tear',lowPop:'punch',seedPop:'orb',
  seismic:'cannon',crinkle:'break',drift:'void',reed:'laser',snip:'nick',latch:'lever',flicker:'rift',pocket:'click'
 };
 const cues={
  budSplit:[['largeBud',1,.4,0,.24],['smallbud',1.2,.38,.089,.19]],
  budStop:[['crinkle',1.58,.35,0,.15],['frost',1.72,.14,.04,.14]],
  sapWing:[['flap',1.46,.19,0,.14],['reed',.81,.24,.055,.21]],
  sapCatch:[['pocket',1.31,.31,0,.11],['crystal',1.18,.24,.039,.21]],
  sapHeal:[['largeBud',.86,.31],['motes',1.34,.15,.07,.28]],
  lastFuse:[['latch',1.03,.57,0,.14],['sizzle',1.01,.44,.09,.78]],
  lastEdge:[['shear',1.23,.38,0,.32],['swish',.83,.25,.08,.21]],
  lastForge:[['trapdoor',1.44,.42,0,.23],['auger',1.28,.34,.052,.72],['latch',1.65,.36,.67,.14]],
  lastHeat:[['flareUp',.77,.46,0,.28],['sizzle',1.45,.31,.22,.43]],
  lastSlice:[['feather',1.23,.15,0,.23],['snip',1.24,.48,.044,.1]],
  deathBlast:[['seismic',1.07,.53,0,.63],['lowPop',.76,.46,.019,.26]],
  shieldDrop:[['weight',.74,.52,0,.44],['tin',.72,.18,.08,.24]],
  shieldTap:[['ironstop',1.52,.41,0,.103],['shell',1.64,.17,.016,.115]],
  wickDrop:[['flicker',1.24,.24,0,.18],['crystal',1.72,.17,.075,.24]],
  jellyFuse:[['smallbud',.74,.4,0,.19],['drive',1.23,.36,.081,.61]],
  jellyPop:[['seedPop',.91,.51],['drift',1.42,.14,.04,.28]],
  podFall:[['largeBud',1.42,.34,0,.12],['seedPop',1.24,.26,.106,.17]],
  podCrush:[['crinkle',1.16,.39,0,.13],['ooze',1.37,.19,.024,.118]],
  podGas:[['sizzle',.72,.26,0,.44],['largeBud',1.41,.19,.02,.12]],
  looseGear:[['latch',.8,.35],['rattle',1.44,.22,.043,.43]],
  gearParry:[['ironstop',1.02,.52,0,.23],['clank',1.41,.23,.031,.19]],
  gearHit:[['weight',1.39,.37,0,.27],['trapdoor',.78,.23,.048,.23]],
  foxTrail:[['reed',1.3,.23,0,.153],['drift',1.43,.22,.057,.51]],
  foxPass:[['swish',1.57,.2,0,.147],['flicker',1.26,.25,.058,.23]],
  snipFuse:[['snip',1.11,.65],['flicker',1.58,.3,.049,.16]],
  young:[['smallbud',1.54,.44],['ooze',1.77,.14,.035,.137]],
  // Trunks, silk and the two beats of a wing.
  danger11:[['branch',1.29,.38,0,.39],['wood',.74,.26,.032,.22]],
  danger20:[['snip',1.36,.39],['lash',.87,.26,.044,.17],['snip',1.79,.31,.15]],
  danger21:[['gale',.72,.26,0,.31],['flap',1.46,.29,.026,.13]],
  // A rising drill, a primed breech, sliding chain.
  danger12:[['auger',1.58,.46,0,.34],['weight',1.07,.36,.056,.18]],
  danger22:[['trapdoor',.97,.48,0,.2],['latch',1.23,.38,.14,.12]],
  danger23:[['rattle',1.13,.58,0,.44],['swish',.78,.24,.064,.18]],
  // Organ-like resonance, split glass, escapement.
  danger13:[['drive',1.57,.34,0,.39],['bells',1.12,.29,.025,.44]],
  danger24:[['shear',1.06,.33,0,.28],['shard',1.4,.21,.074,.14]],
  danger25:[['escapement',1.12,.53,0,.32],['weight',1.36,.37,.182,.21]],
  yield11:[['crinkle',.73,.49],['woodchip',.67,.27,.056,.31]],
  yield20:[['snip',.94,.63],['reed',1.25,.35,.041,.21]],
  yield21:[['feather',.8,.29,0,.38],['maul',1.33,.46,.085,.23]],
  yield12:[['seismic',.77,.52,0,.54],['grit',1.17,.25,.065,.16]],
  yield22:[['flareUp',1.13,.5],['sizzle',1.63,.34,.036,.4],['ironstop',.85,.42,.15]],
  yield23:[['ironstop',1.21,.49],['rattle',1.86,.31,.046,.39]],
  yield13:[['reed',.93,.37],['peal',1.22,.34,.071,.38]],
  yield24:[['crinkle',1.37,.56],['glassfall',1.2,.25,.04,.41]],
  yield25:[['pocket',.9,.46],['escapement',1.8,.38,.055,.18],['drift',.87,.28,.22,.5]]
 };
 const palette={
  11:['branch',.86,'crinkle'],20:['snip',.73,'rattle'],21:['feather',.84,'gale'],
  12:['auger',.87,'seismic'],22:['trapdoor',.7,'flareUp'],23:['rattle',.77,'ironstop'],
  13:['drive',.91,'drift'],24:['shear',.71,'flicker'],25:['escapement',.82,'weight']
 };
 for(const [k,[name,speed,tail]] of Object.entries(palette)){
  cues['turn'+k]=[[name,speed,.43,0,.8],[tail,speed*1.31,.32,.143,.48],['drum',.83,.27,.038,.28]];
  cues['arrival'+k]=[[name,speed*1.24,.33,0,.42],...voices['roar'+(k<20?k-11:k)]]
 }
 for(const [name,parts] of Object.entries(cues)){
  voices[name]=parts.map(([sample,...rest])=>[rescue[sample]||ImpactVoices.fallback[sample]||sample,...rest])
 }
 // Keep retries bounded. One failed optional sound shouldn't block a run or
 // cause a request every frame. Coming back online re-arms the current mix.
 const retries=new Map();
 function fail(k){
  pending.delete(k);delete encoded[k];
  if(!errors.includes(k))errors.push(k);
  const tries=1+(retries.get(k)?.tries||0);
  retries.set(k,{tries,at:Date.now()+([1500,5000,18000][tries-1]??Infinity)})
 }
 window.addEventListener('online',()=>{retries.clear();sync(true)});
 function ingest(k,info,data){
  meta[k]=info;encoded[k]=data;
  if(ctx)decode(k)
 }
 // The same score file also works in an extracted file:// build. Over HTTP
 // parse its data envelope, so network error pages can never run as code.
 const transfers=new Map();
 let firstBankAt=0,earlyBank=null,primed=false,priming=false;
 const attacks={};
 // Short attacks cut from the 31 original FX samples. Each mono slot is
 // 2730 samples at 22050 Hz, including space for the encoder's filter.
 // A small attack and tail for each main blast family ships in the
 // already-loaded entry, independent of the three full effect transfers.
 // On a congested connection a new game can still land its first shot.
 let leadBank=null,leadStarted=false;
 const leadClips={rocket:[.022,.53],light:[.596,.23],danger:[.87,.55],magic:[1.464,.39]};
 function leadIn(){
  if(leadStarted||burstBank||!levels.fx)return;
  leadStarted=true;
  const data='__ABYSS_OPEN_BURST__';
  if(data.length<128)return;
  try{ctx.decodeAudioData(unb64(data),b=>{if(!burstBank)leadBank=b},()=>{})}catch{}
 }
 function prime(){
  if(primed||bank||!levels.fx)return;
  primed=true;
  const payload='__ABYSS_EARLY_FX__';
  if(payload.length<128)return;
  'punch drum thump lever wood nick break glass tear smash orb crystal boom wind blade whip great sword click bang cannon charge laser beam rift coins wisp chest growl void bells'.split(' ').forEach((k,i)=>{attacks[k]=[(i*2730+65)/22050,2510/22050]});
  priming=true;
  try{
   ctx.decodeAudioData(unb64(payload),b=>{priming=false;if(!bank)earlyBank=b},()=>{priming=false})
  }catch{priming=false}
 }
 function unb64(data){
  const bytes=atob(data),a=new Uint8Array(bytes.length);
  for(let i=0;i<bytes.length;i++)a[i]=bytes.charCodeAt(i);
  return a.buffer
 }
 function retire(k){
  const job=transfers.get(k);
  if(job){transfers.delete(k);pending.delete(k);job.stop.abort()}
 }
 async function readScore(k,url,priority){
  const job={stop:new AbortController()},begin=performance.now();
  transfers.set(k,job);
  const alive=()=>transfers.get(k)===job;
  const head='Sound.ingest("'+k+'",';
  let data='',at=0,min=73728,busy=false,info;
  // A late full download used to leave the jukebox silent for an entire
  // fight. On a slow stream the first seconds can play immediately. Some
  // browser decoders require a complete MP3. They simply skip this step.
  function preview(){
   if(!soundtrack[k]||want!==k||!audioOn||!levels.music||document.hidden||
      busy||data.length<min||performance.now()-begin<420||data.trimEnd().endsWith('")'))return;
   if(active?.name===k&&(!active.partial||active.through-ctx.currentTime+active.started>2.8))return;
   if(!at){
    const sep=data.indexOf('},"',head.length);
    if(sep<0||!data.startsWith(head))return;
    info=JSON.parse(data.slice(head.length,sep+1));at=sep+3
   }
   const count=(data.length-at)&~3;
   if(count<56000)return;
   busy=true;min=data.length+Math.max(53248,Math.floor(count*.31));
   const skip=()=>{busy=false;min=Infinity};
   try{
    ctx.decodeAudioData(unb64(data.slice(at,at+count)),b=>{
     busy=false;
     if(alive()&&b.duration>1.4&&want===k&&audioOn&&levels.music&&!document.hidden)
      playBuffer(k,b,info,true)
    },skip)
   }catch{skip()}
  }
  try{
   const res=await fetch(url,{priority,signal:job.stop.signal,cache:retries.has(k)?'reload':'default'});
   if(!res.ok||/text\/html/i.test(res.headers.get('content-type')||''))throw Error('score unavailable');
   if(res.body?.getReader&&typeof TextDecoder!=='undefined'){
    const reader=res.body.getReader(),decoder=new TextDecoder();
    for(;;){
     const {value,done}=await reader.read();
     if(!alive())return;
     if(done){data+=decoder.decode();break}
     data+=decoder.decode(value,{stream:true});
     if(data.length>2100000)throw Error('score too large');
     preview()
    }
   }else data=await res.text();
   if(!alive())return;
   data=data.trim();
   if(!data.startsWith(head)||!data.endsWith('")'))throw Error('score format');
   const [spec,payload]=JSON.parse('['+data.slice(head.length,-1)+']');
   if(!spec||typeof payload!=='string'||!payload)throw Error('score data');
   transfers.delete(k);pending.delete(k);ingest(k,spec,payload)
  }catch{
   if(alive()){transfers.delete(k);job.stop.abort();fail(k)}
  }
 }
 function decode(k){
  if(loaded.has(k)||pending.has(k)||(k==='fx'&&bank)||(k==='impact'&&impactBank)||(k==='response'&&responseBank)||(k==='burst'&&burstBank)||(k==='kill'&&killBank))return;
  const retry=retries.get(k);
  if(retry&&retry.at>Date.now())return;
  if(k==='burst')leadIn();
  if(!encoded[k]){
   const url='score-'+k+'.js?v='+(k==='kill'?'3.0.2':k==='burst'?'3.0':k==='response'||k.startsWith('lord')?'2.8':k==='impact'?'2.7':'2.6');
   const priority=k==='fx'||k==='impact'||k==='burst'||k==='kill'||k===want&&screen==='music'?'high':k===want?'auto':'low';
   pending.add(k);
   if(k==='fx'){if(!firstBankAt)firstBankAt=Date.now();prime()}
   if(typeof location!=='undefined'&&/^https?:$/.test(location.protocol)&&window.fetch&&window.AbortController){
    readScore(k,url,priority);return
   }
   const s=document.createElement('script');
   s.src=url;s.async=true;s.fetchPriority=priority;
   s.onerror=()=>{s.remove();fail(k)};
   s.onload=()=>{s.remove();pending.delete(k);if(encoded[k])decode(k);else fail(k)};
   document.head.append(s);return
  }
  pending.add(k);
  ctx.decodeAudioData(unb64(encoded[k]),b=>{
   pending.delete(k);delete encoded[k];retries.delete(k);
   const index=errors.indexOf(k);if(index>=0)errors.splice(index,1);
   if(k==='fx'){bank=b;earlyBank=null;return}
   if(k==='impact'){impactBank=b;return}
   if(k==='kill'){killBank=b;return}
   if(k==='response'){responseBank=b;return}
   if(k==='burst'){burstBank=b;leadBank=null;return}
   loaded.set(k,b);
   // Keep the current cue and one adjacent cue; very fast jukebox
   // switches may also finish decoding an already discarded request.
   while(loaded.size>2){
    const old=[...loaded.keys()].find(id=>id!==want&&id!==active?.name);
    if(!old)break;
    loaded.delete(old)
   }
   if(want===k)change(k)
  },()=>fail(k))
 }
 function bus(output,value=1){
  const n=ctx.createGain();n.gain.value=value;n.connect(output);return n
 }
 function ramp(param,goal,s=.04,when=ctx.currentTime){
  param.cancelScheduledValues(when);param.setValueAtTime(param.value,when);param.linearRampToValueAtTime(goal,when+s)
 }
 let intensity='quiet',mask=null,duckUntil=0;
 const musicLevel=()=>levels.music*.009*(paused?.445:intensity==='battle'?.948:intensity==='climax'?1.055:1);
 function mix(){
  if(!ctx)return;
  ramp(master.gain,audioOn&&!document.hidden?.78:0,.04);
  ramp(music.gain,musicLevel(),.23);ramp(fxBus.gain,levels.fx*.011);
  if(mask)ramp(mask.gain,intensity==='quiet'?-.8:intensity==='climax'?-1.9:-2.45,.44)
 }
 function zone(){
  if(run?.warp)return run.rooms[run.warp.id]?.kind==='camp'?'camp':fieldTunes[run.warp.biome??run.warp.to*2];
  if(typeof screen!=='undefined'&&screen==='music'&&soundtrack[audition])return audition;
  if(!run||run.room.kind==='camp'||run.practice||screen==='home'||screen==='win'||screen==='dead')return 'camp';
  const p=run.inPassage;
  if(p>=0){
   const [x,y]=DOORS[p],next=run.rooms[run.room.links[p]];
   if(dist(run.p,{x,y})>BRIDGE*.48){
    if(next.kind==='boss'&&!next.clear)return crown(next);
    if(next.kind==='camp')return 'camp';
    return fieldTunes[terrain(next)]
   }
  }
  return run.room.kind==='boss'&&!run.room.clear?crown(run.room):fieldTunes[terrain(run.room)]
 }
 function change(name){
  if(!ctx||!audioOn||document.hidden||!levels.music||active?.name===name&&!active.partial)return;
  if(!loaded.has(name)){decode(name);return}
  playBuffer(name,loaded.get(name),meta[name],false)
 }
 function playBuffer(name,buffer,info,partial){
  const now=ctx.currentTime,prior=active,same=prior?.name===name;
  const offset=info.loopStart||0,duration=info.loopEnd?info.loopEnd-offset:info.length||buffer.duration;
  // Stop a prefix before its padded last MP3 frames. Switch sources on
  // one sample boundary, keeping the same gain envelope and playback clock.
  // A nearly complete MP3 can include padding beyond the loop point. Keep
  // 50ms for a late full decode to resume and enter its first loop.
  const through=partial?Math.min(duration-.05,buffer.duration-offset-.105):duration;
  if(same&&(!prior.partial||partial&&through<=prior.through+.05))return;
  const ahead=same?prior.through-(now-prior.started):0;
  const at=now+(same&&ahead>.06?.024:0);
  const passed=same?Math.min(prior.through,Math.max(0,at-prior.started)):0;
  if(!(through>passed))return;
  const gain=same?prior.gain:bus(music,0);
  const entry=ctx.createBufferSource(),tap=bus(gain,same&&ahead<=.06?0:1);
  if(same&&ahead<=.06)tap.gain.linearRampToValueAtTime(1,at+.024);
  entry.buffer=buffer;entry.connect(tap);entry.loop=!partial;
  if(!partial&&info.loopEnd){entry.loopStart=offset;entry.loopEnd=info.loopEnd}
  entry.onended=()=>{entry.disconnect();tap.disconnect()};
  entry.start(at,offset+passed);
  if(partial){
   const until=at+through-passed;
   tap.gain.setValueAtTime(1,until-.038);tap.gain.linearRampToValueAtTime(0,until);
   entry.stop(until)
  }
  if(same){
   if(ahead>.06)prior.source.stop(at)
  }else{
   const level=trim[name]||1,time=name.startsWith('lord')?.48:screen==='music'?.36:.92;
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.707*level,now+time*.5);gain.gain.linearRampToValueAtTime(level,now+time);
   if(prior){
    const v=prior.gain.gain;ramp(v,v.value*.707,time*.5);v.linearRampToValueAtTime(0,now+time);
    const stop=prior.partial?Math.min(now+time+.035,prior.started+prior.through):now+time+.035;
    if(stop<=now)prior.gain.disconnect();
    else{prior.source.addEventListener('ended',()=>prior.gain.disconnect(),{once:true});prior.source.stop(stop)}
   }
  }
  active={source:entry,gain,name,started:at-passed,duration,through,partial}
 }
 let lastStep=0,check=0;
 function sync(force=false){
  if(!ctx||!audioOn)return;
  if(!force&&ctx.currentTime<check)return;
  check=ctx.currentTime+.065;
  const quiet=run&&run.busy&&screen!=='heroes'&&screen!=='music';
  const next=run&&!run.practice&&!run.room.clear&&run.room.kind!=='camp'&&screen!=='music'&&screen!=='home'?(run.boss?.rage?'climax':'battle'):'quiet';
  if(!!quiet!==paused||next!==intensity){paused=!!quiet;intensity=next;mix()}
  const album=typeof screen!=='undefined'&&screen==='music';
  const track=zone();
  if(want&&track!==want)retire(want);
  want=track;
  if(!album&&levels.fx&&!document.hidden){
   if(!killBank&&run&&!run.practice)decode('kill');
   if(!bank)decode('fx');if(!impactBank)decode('impact');
   if(!burstBank&&(run||typeof screen!=='undefined'&&['duel','duelArms','compare','combos'].includes(screen)))decode('burst');
   if(run&&!run.practice&&!responseBank)decode('response')
  }
  if((!album||audition||active)&&(!active||active.name!==want||active.partial))change(want);
  // The final approach is a good time to prefetch just this guardian.
  // A muted or data-saver session never downloads speculative music.
  if(levels.music&&!document.hidden&&run?.exploring&&screen==='play'&&!navigator.connection?.saveData){
   for(const i of Object.values(run.room.links)){
    const q=run.rooms[i];
    if(q?.kind==='boss'&&!q.clear&&active?.name===want)decode(crown(q))
   }
  }
  if(run&&screen==='play'&&run.exploring&&run.p.walk>0&&ctx.currentTime>=lastStep){
   fx(run.inPassage>=0?'bridge':'step');lastStep=ctx.currentTime+.248
  }
 }
 function init(){
  if(!audioOn){mix();return}
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
    limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-10;limiter.knee.value=8;limiter.ratio.value=8;limiter.attack.value=.002;limiter.release.value=.15;
    limiter.connect(ctx.destination);master=bus(limiter,.75);
    if(ctx.createBiquadFilter){
     mask=ctx.createBiquadFilter();mask.type='peaking';mask.frequency.value=2230;mask.Q.value=.91;mask.connect(master)
    }
    music=bus(mask||master,0);fxBus=bus(master,.6);
    mix()
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   if(master.gain.value===0||!document.hidden&&master.gain.value<.65)mix();
   sync(true)
  }catch(e){if(!errors.includes('context'))errors.push('context')}
 }
 // 74 ms from the existing 'click' cue (mono PCM16, 22050 Hz).
 // Respond immediately to menu input even if the full FX bank is still in flight.
 let firstClick;
 function menuClick(){
  if(!firstClick){
   const raw=atob('__ABYSS_CLICK_PCM__');
   firstClick=ctx.createBuffer(1,raw.length/2,22050);
   const samples=firstClick.getChannelData(0);
   for(let i=0;i<samples.length;i++){
    const v=raw.charCodeAt(i*2)|(raw.charCodeAt(i*2+1)<<8);
    samples[i]=(v<<16>>16)/32768
   }
  }
  const s=ctx.createBufferSource(),gain=bus(fxBus,.28);
  s.buffer=firstClick;s.playbackRate.value=1.39;s.connect(gain);
  s.onended=()=>{s.disconnect();gain.disconnect()};s.start()
 }
 let activeCount=0,tellCount=0,tellBus,nextTell=0,previewBus;
 function stopPreview(){
  ear++;
  if(!previewBus)return;
  ramp(previewBus.gain,0,.015);previewBus=null;
  for(const v of kills)if(v.priority===4){v.src.stop(ctx.currentTime+.017);kills.delete(v)}
 }
 // One pre-mixed pressure hit per explosion. Keep a separate pool so contacts,
 // arpeggios of shots and simultaneous deaths cannot steal every blast voice.
 const blastPool=new Set(),blastAt=Object.create(null);
 let blastIndex=0,warningUntil=0;
 function blast(q,preview=false){
  if(!ctx||!audioOn||document.hidden||!levels.fx)return;
  if(!burstBank)decode('burst');
  const t=ctx.currentTime,k=q.type,light=Detonation.light.has(k),boss=k==='boss';
  const key=(preview?'listen/':q.enemy?'danger/':q.echo?'echo/':'play/')+k;
  // A volley arriving on the same frame shares its transient. A later fuse,
  // the parent shell and the submunitions all have independent attacks.
  if(t-(blastAt[key]??-10)<(k==='chip'?.074:k==='rime'?.061:.044))return;
  const fresh=burstBank&&meta.burst[k],fallback=k==='rime'||k==='clock'?'glass':k==='jelly'||k==='venom'?'orb':light?'punch':q.enemy?'cannon':'boom';
  const lite=!fresh&&leadBank;
  const family=['well','nova','rime','venom','clock','jelly','bud','escapement','mirror','shard','starfall'].includes(k)?'magic':
   q.enemy||boss||k==='siege'||k==='mortar'?'danger':light?'light':'rocket';
  const samples=fresh?burstBank:lite||bank||earlyBank;
  const clip=fresh||(lite?leadClips[family]:bank?meta.fx[fallback]:earlyBank&&attacks[fallback]);
  if(!clip||!samples)return;
  const heavy=boss||q.enemy,group=heavy?2:light||q.echo?0:1;
  let count=0,lead;
  for(const bound of blastPool)if(bound.group===group){count++;lead??=bound}
  if(count>=(group===2?3:4)){
   if(!boss&&t-lead.time<.048)return;
   ramp(lead.node.gain,0,.016);lead.src.stop(t+.019);blastPool.delete(lead)
  }
  const variation=[.987,1.017,.959,1.054,1,.98,1.036][blastIndex++%7];
  const scale=clamp((q.r||80)/80,.42,1.72),power=k==='chip'?.36:k==='rime'||k==='kernel'?.43:k==='venom'||k==='clock'?.79:light?.57:boss?1.08:q.enemy?.86:.94;
  const rate=variation*(1.09-.091*scale)*(fresh||lite?1:light?1.15:.89);
  const amp=power*(q.echo?.53:1)*(q.far?1-.24*q.far:1)*(heavy||t>=warningUntil?1:.63)*Math.max(.56,1-.105*count);
  if(preview)previewBus??=bus(fxBus,.74);
  let aim=preview?previewBus:fxBus,pan;
  if(!preview&&ctx.createStereoPanner&&Math.abs(q.side)>.055){
   pan=ctx.createStereoPanner();pan.pan.value=q.side*.6;pan.connect(aim);aim=pan
  }
  const src=ctx.createBufferSource(),node=bus(aim,amp),[from,len]=clip;
  src.buffer=samples;src.playbackRate.value=rate;src.connect(node);
  const tail=t+Math.min(len/rate,fresh||lite?1.35:light?.19:.46);
  node.gain.setValueAtTime(amp,t+(tail-t)*.73);
  node.gain.linearRampToValueAtTime(0,tail);
  const voice={group,node,src,time:t};blastPool.add(voice);
  src.onended=()=>{blastPool.delete(voice);src.disconnect();node.disconnect();pan?.disconnect()};
  src.start(t,from);src.stop(tail+.001);
  blastAt[key]=t;played['burst:'+k]=t;
  if(!preview&&!light&&!q.echo)blastTime=t;
  if(!preview&&!light&&!q.echo&&t>duckUntil&&t>=warningUntil&&levels.music){
   const level=musicLevel();
   duckUntil=t+.105;
   ramp(music.gain,level*.65,.014);
   music.gain.linearRampToValueAtTime(level,t+.26)
  }
 }
 // A kill owns its attack. Stagger the debris from a volley on the audio
 // clock, not the render clock. Bounded independently of shots and blasts.
 const kills=new Set();
 let killBus,killRoom,chain=0,serial=0,cluster=0,firstKill=-1,lastKill=-1,blastTime=-1,clearAt=0,muzzle=-1;
 let ear=0;
 function prepareKills(){
  // Preload when the user opens the enemy cards. This may happen before
  // the first gesture, so don't create an AudioContext here.
  if(!audioOn||!levels.fx||document.hidden||killBank)return;
  if(ctx||(!encoded.kill&&typeof location!=='undefined'&&/^https?:$/.test(location.protocol)&&window.fetch&&window.AbortController))decode('kill')
 }
 function protectTell(t){
  if(!killBus)return;
  ramp(killBus.gain,.48,.008);
  killBus.gain.setValueAtTime(.48,t+.135);
  killBus.gain.linearRampToValueAtTime(1,t+.29)
 }
 function defeat(q,preview=false){
  if(!ctx||!audioOn||document.hidden||!levels.fx)return false;
  if(!killBank&&!preview)decode('kill');
  if(!killBank&&!impactBank&&!bank&&!earlyBank)return false;
  const t=ctx.currentTime,boss=BOSS_IDS.includes(q.id),elite=q.elite&&!boss,bud=q.hatch;
  let group=0,n=0,rapid=false;
  if(!preview){
   const room=run?.room;
   if(killRoom!==room){lastKill=firstKill=-1;killRoom=room;chain=clearAt=0}
   if(t-firstKill>=.068){firstKill=t;cluster=0}
   group=cluster++;
   // The sixth fragment closes even very large bursts. An elite or boss
   // always gets through, including when it was last in the collision loop.
   if(group>5&&!elite&&!boss)return false;
   if(!bud){
    rapid=t-lastKill<.26;
    chain=t-lastKill<.82?Math.min(9,chain+1):1;
    n=chain;lastKill=t
   }
  }
  const rate=preview?1:([1,1.045,.963,1.022,.978,1.062,.99][serial++%7])*
   (boss||elite||bud?1:1+Math.min(6,Math.max(n-1,0))*.022);
  const lag=preview?0:boss?.048:(t-blastTime<.034?.016:0)+Math.min(5,group)*.024;
  // A close string of kills leaves space for the next muzzle transient.
  const power=bud?.55:boss?.86:elite?.97:group?.51:rapid?.69:.91;
  // Both the gallery and battle use the same pre-mixed monster. The
  // accents are short, mutually exclusive and never sample gameplay RNG.
  const key=bud?'pup':q.id,full=killBank&&meta.kill[key];
  let parts;
  if(full){
   parts=[[key,1,1,0]];
   if(boss||elite)parts.push(['crown',boss?.84:1.17,boss?.56:.44,boss?.34:.108]);
   else if(!bud&&!preview){
    const accent=group===5?'burst':group?'':q.ice?'ice':q.crit?'crit':q.blade?'sharp':
     q.volt?'charge':q.fire?'coal':q.echo?'echo':'';
    if(accent)parts.push([accent,1,.51,.028]);
    if(!group&&(n===3||n===5||n===8))parts.push(['link',n===3?.96:n===5?1.12:1.21,.7,.062])
   }
  }else{
   // The embedded attack bank remains playable with every transfer blocked.
   parts=bud?[['jelly',1.35,.84,0,.13],['ooze',1.5,.62,.038,.14]]:ImpactVoices.contact(q);
   if(group&&!boss&&!elite)parts=parts.slice(0,1)
  }
  if(preview)previewBus??=bus(fxBus,.74);
  else if(!killBus){killBus=bus(fxBus);if(t<warningUntil)protectTell(t)}
  let count=0;
  for(const [id,speed,volume,at,cap=2] of parts){
   const texture=!full&&impactBank&&meta.impact[id],old=ImpactVoices.fallback[id]||id;
   const clip=full?meta.kill[id]:texture||(bank?meta.fx[old]:earlyBank&&attacks[old]);
   if(!clip)continue;
   const priority=preview?4:boss?3:elite?2:!count&&!bud?1:0;
   if(kills.size>=15){
    let victim;
    for(const v of kills)if(v.priority<=priority&&(!victim||v.priority<victim.priority))victim=v;
    if(!victim)break;
    ramp(victim.g.gain,0,.009);victim.src.stop(t+.01);kills.delete(victim)
   }
   const [pos,len]=clip,s=ctx.createBufferSource(),vol=Math.min(1,power*volume*(full?1:1.48));
   let dest=preview?previewBus:killBus,pan;
   if(!preview&&ctx.createStereoPanner&&Math.abs(q.side)>.055){
    pan=ctx.createStereoPanner();pan.pan.value=clamp(q.side,-1,1)*.46;pan.connect(dest);dest=pan
   }
   const g=bus(dest,vol),pitch=rate*speed,start=t+lag+at;
   const play=Math.min(cap,len/pitch,boss||elite?2:group?.156:rapid?.173:2);
   s.buffer=full?killBank:texture?impactBank:bank||earlyBank;
   s.playbackRate.value=pitch;s.connect(g);
   g.gain.setValueAtTime(vol,start+play*.69);g.gain.linearRampToValueAtTime(0,start+play);
   const v={src:s,g,priority};kills.add(v);count++;
   s.onended=()=>{s.disconnect();g.disconnect();pan?.disconnect();kills.delete(v)};
   s.start(start,pos);s.stop(start+play+.001)
  }
  if(!count)return false;
  if(!preview){
   clearAt=Math.max(clearAt,t+lag+(boss?.5:elite?.24:.14));
   played[bud?'young':boss?'defeatBoss':elite?'defeatElite':'defeat']=t;
   if((boss||elite||group===2)&&levels.music&&t>=warningUntil&&(t>duckUntil||boss)){
    const normal=musicLevel();
    duckUntil=t+(boss?.26:.085);ramp(music.gain,normal*(boss?.5:elite?.72:.8),.016);
    music.gain.linearRampToValueAtTime(normal,t+(boss?.62:.27))
   }
  }
  return true
 }
 async function previewKill(id){
  if(!Number.isInteger(id)||!FOES[id]||!audioOn||!levels.fx||document.hidden)return false;
  stopPreview();const ticket=ear;
  init();if(!ctx)return false;
  prepareKills();
  const deadline=Date.now()+16000;
  while(!killBank||ctx.state!=='running'){
   if(ticket!==ear||document.hidden||!audioOn||!levels.fx||Date.now()>=deadline)return false;
   if(errors.includes('kill')&&!pending.has('kill')){if(ctx.state==='running'&&(bank||earlyBank||impactBank))break;return false}
   await new Promise(done=>setTimeout(done,24))
  }
  return ticket===ear&&defeat({id,elite:ELITE_IDS.includes(id),death:true,side:0},true)
 }
 function fx(name,layers=null,preview=false,side=0){
  if(!ctx||!audioOn||document.hidden||!levels.fx)return;
  const boss=run?.boss;
  if(boss&&boss.hp>0){
   if(name==='warn')name='danger'+boss.id;
   if(name==='phase')name='turn'+boss.id;
   if(name.startsWith('roar'))name='arrival'+boss.id
  }
  const danger=name.startsWith('danger')||['lastForge','lastFuse','lastHeat','lastEdge','jellyFuse'].includes(name);
  const showpiece=/^(turn|arrival|yield)\d+$/.test(name);
  if(!layers&&responseBank)layers=cues[name];
  if(!layers&&impactBank)layers=friendlyFX[name];
  if(!bank&&!layers&&name==='click'){menuClick();return}
  if(!bank&&!earlyBank&&!impactBank&&!responseBank)return;
  const t=ctx.currentTime;
  if(name==='gateOut')name+=run?.floor??0;
  if(danger||name==='warn'||name==='hurt'||name==='trapWarn'){warningUntil=t+.23;protectTell(t)}
  // Leave the last hit in front of the room-clear cue.
  const later=name==='win'?Math.max(0,clearAt-t,blastTime+.14-t):0;
  if(name==='deathBlast'&&t-Math.max(played['burst:cinder']??-1,played['burst:forge']??-1)<.05||
     name==='jellyPop'&&t-(played['burst:jelly']??-1)<.05)return;
  const tell=name.startsWith('tell');
  const limit=danger?.178:name==='hitBody'?.052:name.startsWith('shot:')?.025:tell?.44:({confirm:.07,foe:.104,kill:.068,boom:.104,edge:.081,warn:.16,beam:.122,slam:.13,combo:.35,mote:.17,critical:.091,box:.1,trapWarn:.31,arcRelay:.158})[name]||(name.startsWith('trap')?.14:.043);
  if(played[name]!=null&&t-played[name]<limit)return;
  // Only one tell at a time. A major warning always wins, including when
  // a smaller enemy planned its move earlier in the very same frame.
  if(tell){
   if(t<nextTell||activeCount>23)return;
   nextTell=t+.22;
   tellBus??=bus(fxBus);
   tellBus.gain.setValueAtTime(1,t)
  }else if(showpiece||danger||name==='warn'||name==='beam'||name==='slam'||name==='trapWarn'||name.startsWith('roar')){
   nextTell=t+.32;
   if(tellBus)ramp(tellBus.gain,0,.012)
  }
  played[name]=t;
  const arr=layers||voices[name];if(!arr?.length)return;
  const featured=danger||showpiece||name==='defeatBoss'||name.startsWith('skill')||name.startsWith('roar')||['hurt','phase','ascend','dead','warn','beam','deflect','riposte'].includes(name);
  if(featured){
   let n=music.gain,normal=musicLevel();
   duckUntil=t+(danger?.19:.13);
   ramp(n,normal*(danger?.67:.54),.036);n.linearRampToValueAtTime(normal,t+(danger?.39:.47))
  }
  if(activeCount>32&&!featured&&name!=='trapWarn'&&name!=='win')return;
  // Tells neither draw a random number nor take a slot from ordinary FX.
  const rand=tell||danger||showpiece||name.startsWith('defeat')?1:.975+Math.random()*.05;
  // Let a rapid weapon keep its attack between overlapping kill tails.
  // Never undo the stronger duck used for hazard and boss warnings.
  let lift=1;
  if(!preview&&name.startsWith('shot:')){
   if(killBus&&t-muzzle<.2&&t-lastKill<.26&&t>warningUntil+.06){
    lift=1.2;
    ramp(killBus.gain,.66,.003);
    killBus.gain.setValueAtTime(.66,t+.023);
    killBus.gain.linearRampToValueAtTime(1,t+.058)
   }
   muzzle=t
  }
  const crowd=featured?1:(t<duckUntil?.76:1)*(activeCount>19?.68:activeCount>12?.83:1);
  const place=side&&!preview&&ctx.createStereoPanner&&Math.abs(side)>.065&&activeCount<23;
  const pan=place?ctx.createStereoPanner():null;
  let spatialCount=0;
  if(pan){pan.pan.value=clamp(side,-1,1)*.52;pan.connect(fxBus)}
  if(preview)previewBus??=bus(fxBus,.74);
  for(const [k,rate,level,at=0,dur=5] of arr){
   const response=responseBank&&meta.response[k],fresh=impactBank&&meta.impact[k];
   const base=rescue[k]||ImpactVoices.fallback[k]||k;
   const clip=response||fresh||(bank?meta.fx[base]:earlyBank&&attacks[base]);
   if(!clip)continue;
   const amp=level*lift*crowd*(['release','cleave','edge'].includes(name)?.54:1);
   const [pos,len]=clip,s=ctx.createBufferSource(),g=bus(pan||(preview?previewBus:tell?tellBus:fxBus),amp);
   if(pan)spatialCount++;
   s.buffer=response?responseBank:fresh?impactBank:bank||earlyBank;const speed=rate*rand;
   s.playbackRate.value=speed;s.connect(g);
   const from=t+at+later,play=Math.min(len/speed,dur);
   g.gain.setValueAtTime(amp,from+play*.68);g.gain.linearRampToValueAtTime(0,from+play);
   if(tell)tellCount++;else activeCount++;
   s.onended=()=>{if(tell)tellCount--;else activeCount--;s.disconnect();g.disconnect();if(pan&&!--spatialCount)pan.disconnect()};
   s.start(from,pos);s.stop(from+play+.001)
  }
  if(pan&&!spatialCount)pan.disconnect()
 }
 function load(){
  const old=storage.read('levels');
  for(const k of ['music','fx'])if(Number.isFinite(old?.[k]))levels[k]=clamp(old[k],0,100)
 }
 function volume(k,n){
  if(k in levels)levels[k]=clamp(Math.round(+n),0,100);
  storage.set('levels',levels);if(!audioOn&&n>0){audioOn=true;storage.set('sound',true);updateTools()}
  init();mix()
 }
 function pane(){
  return '<div class="mixer">'+[['music','背景音乐'],['fx','战斗音效']].map(([k,label])=>`<label><b>${label}</b><input aria-label="${label}" type="range" min="0" max="100" data-mix="${k}" value="${levels[k]}"><output>${levels[k]}%</output></label>`).join('')+
    '<div class="now-playing">'+ico('echo')+'<div><small>当前曲目</small><b>'+soundtrack[zone()]+'</b></div>'+btn('listen',audioOn?'静音':'开启声音')+btn('previewfx','试听斩击')+'</div></div>'
 }
 document.addEventListener('input',e=>{
  const k=e.target.dataset.mix;if(!k)return;
  volume(k,+e.target.value);e.target.nextElementSibling.value=levels[k]+'%';
  const b=document.querySelector('[data-go="listen"]');if(b)b.textContent=audioOn?'静音':'开启声音'
 });
 document.addEventListener('change',e=>{if(e.target.dataset.mix==='fx')fx('sabre')});
 document.addEventListener('visibilitychange',()=>{mix();if(ctx&&document.hidden)ctx.suspend().catch(()=>{});else if(ctx)init()});
 // The gallery, the comparison room and the tutorial all listen to the
 // same paid shots, weapon finishers and detonation hooks. Ignore practice
 // target deaths and the common blade impacts beneath each finisher.
 function preview(type,q,combo=false){
  if(type==='shot')Sound.shot(q,true);
  else if(type==='blast')Sound.blast(q,true);
  else if(type==='ailment')Sound.ailment(q,true);
  else if(type==='sound'&&(/^(fistRock|lotusClose|tidalBreak|drillArc|anchorLand|axeFall|plowIce|bell|riposte|arcRelay)$/.test(q)||
    combo&&/^(skill|fanCast|aftershock|starping|nock|release|comet)/.test(q)))Sound.fx(q,null,true)
 }
 return {init,fx,blast,preview,prepareKills,previewKill,sync,ingest,shot(q,preview=false){fx((q.draw?'draw:':'shot:')+q.id+(q.alt?'b':''),q.draw?ShotVoices.windup(q.id,q.alt):ShotVoices.get(q.id,q.alt,q.step,q.power),preview)},contact(q){
   if(q.death)return defeat(q);
   fx(q.crit?'critical':'hitBody',ImpactVoices.contact(q,!!impactBank),false,q.side)
  },ailment(k,preview=false){if(Object.hasOwn(weaponFeedback,k))fx(k,null,preview);else if(!preview)fx('state:'+k,ImpactVoices.state(k))},stopPreview,mix,pane,volume,load,levels,soundtrack,zone,audition(k){
   if(k&&errors.includes(k))retries.delete(k);
   audition=k;if(k&&!levels.music)volume('music',42);else init()
  },progress(key){
   if(!audioOn||!levels.music||!ctx)return ['试听',0];
   if(active?.name!==key||active.partial&&ctx.currentTime>=active.started+active.through)return [errors.includes(key)?'重试':'载入中',0];
   return ['播放中',((ctx.currentTime-active.started)/active.duration)%1]
  },reset(){volume('music',42);volume('fx',76)},get previewReady(){
   const waited=Date.now()-firstBankAt;
   if(bank&&(impactBank||errors.includes('impact')||waited>=1800))return 'ready';
   if(earlyBank&&(errors.includes('fx')||waited>=5500))return 'ready';
   return errors.includes('fx')&&!priming?'failed':'wait'
  },get info(){return {key:active?.name,partial:!!active?.partial,target:want,status:ctx?.state,voices:activeCount+tellCount+blastPool.size+kills.size,kill:!!killBank,killVoices:kills.size,killSamples:Object.keys(meta.kill||{}).length,burst:!!burstBank,burstLite:!!leadBank,blastVoices:blastPool.size,burstSamples:Object.keys(meta.burst||{}).length,cues:Object.keys(voices).length,recent:Object.keys(played),missing:Object.keys(played).filter(k=>!voices[k]&&!/^(burst:|shot:|draw:|state:|hitBody$|defeat)/.test(k)),invalid:meta.fx?Object.values(voices).flat().filter(x=>!meta.fx[x[0]]).map(x=>x[0]):[],bank:!!bank,early:!!earlyBank,impact:!!impactBank,response:!!responseBank,custom:Object.keys(meta.response||{}).length,loaded:[...loaded.keys()],intensity,samples:Object.keys(meta.impact||{}).length,errors:[...errors],gain:master?.gain.value,bgm:music?.gain.value}}}
})();
