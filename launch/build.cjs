'use strict';
// Generate the self-contained, streamable entry from the editable sources.
// A clean checkout needs Node and the pinned dev dependency only to rebuild.
// Both the Pages (docs/) and Sites (dist/) folders run directly, even offline.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const esbuild=require('esbuild');
const base=path.dirname(__dirname);
const dir=path.join(base,fs.existsSync(path.join(base,'dist','main.js'))?'dist':'docs');
const text=(name,root=dir)=>fs.readFileSync(path.join(root,name),'utf8').replace(/\r\n/g,'\n');
const source=name=>text(name,__dirname);
const url=(name,root=__dirname)=>'data:image/'+(name.endsWith('.svg')?'svg+xml':'webp')+';base64,'+fs.readFileSync(path.join(root,name)).toString('base64');
const cssNames='style touch replay-ui expedition treasure settings polish crown arena showcase gate conditions effect-deck compare quiver combolab'.split(' ');
const jsNames='content room-grid art treasure travel arsenal battlecraft relics archive masterwork workshop conductors stances drawshot constellation terrain sidearms ordnance conditions ballistics detonation quiver fletching anvil optics keepsakes powder synergy game encounters tactics dominion bestiary canopy foundry orrery sovereigns formation aftermath bestiary-art bench-art terrain-art field-art lords weapon-art inlay landscapes room-art waystation scenery crest-art battle-art kinetic bow-art sigil-art crossfire-art element-art conductor-art salvo-art reliquary-art cabinet-art edge-art arms-fx remains-art fletching-art anvil-art optics-art keepsakes-art powder-art burst-art render replay-ui aim rift lodge settings voiceprint impact-voices resonance hall arena effect-deck compare quiver-ui combolab main touch landscape'.split(' ');
function min(code,loader){
 // Classic scripts, deliberately no IIFE: inline score scripts and game
 // extensions use the same global lexical bindings, including Sound.
 const result=esbuild.transformSync(code,{loader,minify:true,charset:'utf8',target:'esnext',treeShaking:false,legalComments:'inline',lineLimit:6000});
 if(result.warnings.length)throw Error(JSON.stringify(result.warnings));
 if(/<\/(style|script)\b/i.test(result.code))throw Error('Unexpected closing tag');
 return result.code.trimEnd()
}
const art=text('art.js');
const begin=art.indexOf('const ink='),end=art.indexOf('const cache={};');
if(begin<0||end<begin||!art.slice(begin,end).includes('function title()'))throw Error('Check title painter boundaries');
const firstFrame=min(source('start.js').replace('/* @inline-logo */',()=>art.slice(begin,end)),'js');
const style=text('style.css'),split=style.indexOf('/* Menus and inventory */');
if(split<0)throw Error('Title stylesheet boundary not found');
const cover=min(':root{--cover:url("'+url('abyss.webp')+'")}\n'+style.slice(0,split)+source('cover.css'),'css');
// Tiny portraits render on the first frame of the roster while a higher
// resolution layer is fetched only for portrait sheets currently on screen.
const previews=['heroes','wayfarers','eclipse'].map(k=>'--'+k+':url("'+url(k+'.webp')+'")').join(';');
const rawCss=':root{'+previews+'}\n'+style.slice(split)+'\n'+cssNames.slice(1).map(name=>text(name+'.css')).join('\n');
const styles=min(rawCss.replace('url(aim.svg)','url("'+url('aim.svg',dir)+'")'),'css');
const raw=jsNames.map(name=>text(name+'.js')).concat(source('finish.js')).join('\n;\n');
const click=fs.readFileSync(path.join(__dirname,'click.pcm')).toString('base64');
const early=fs.readFileSync(path.join(__dirname,'opening-fx.mp3')).toString('base64');
const blast=fs.readFileSync(path.join(__dirname,'opening-burst.mp3')).toString('base64');
const game=min(raw.replace('__ABYSS_OPEN_BURST__',blast).replace('__ABYSS_CLICK_PCM__',click).replace('__ABYSS_EARLY_FX__',early),'js');
const pieces={icon:url('wisp.svg',dir),cover,firstFrame,game,styles};
const template=source('page.html');
const html=template.replace(/\{\{(\w+)\}\}/g,(_,key)=>{
 if(!(key in pieces))throw Error('Unknown template part '+key);
 return pieces[key]
}).trimEnd()+'\n';
if(/<script[^>]+src=|rel="(?:stylesheet|preload)"|\.png\b/.test(html)||!html.includes('abyss-menu'))throw Error('Review blocking dependencies');
const gzip=s=>zlib.gzipSync(s).length;
const sizes={firstFrame:gzip(html.split('</script>')[0]),css:gzip(styles),javascript:gzip(game),gzip:gzip(html),raw:Buffer.byteLength(html)};
console.log('Launch bytes',sizes);
if(sizes.firstFrame>33000||sizes.gzip>606000)throw Error('Over the initial download budget');
if(process.argv.includes('--check')){
 if(text('index.html')!==html)throw Error('Run node launch/build.cjs to refresh the entry');
}else fs.writeFileSync(path.join(dir,'index.html'),html);
