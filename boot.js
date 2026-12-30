// Parametric three-quarter boot illustration. Coordinates are artwork units, not a pattern for fabrication.
let bootSerial=0
function renderBoot(x,view='full'){
 const id='vb'+(++bootSerial)+'-'
 const ref=n=>'url(#'+id+n+')'
 const toe=Math.max(0,choices.toe.indexOf(x.toe)), heel=Math.max(0,choices.heel.indexOf(x.heel)), shaft=Math.max(0,choices.shaft.indexOf(x.shaft))
 const finishKey=choices.finishes[x.leather]?.[x.color]
 const texture=({'calf-0.webp':0,'calf-1.webp':0,'0.webp':1,'8.webp':2,'4.webp':3,'11.webp':4,'9.webp':5,'6.webp':6,'2.webp':6,'1.webp':7,'10.webp':8})[finishKey]
 const dark=x.color==='Black', calf=x.leather==='Smooth calf'
 const base=dark?'#171618':!finishKey?'#736659':x.color==='Natural'?'#ba986c':colors[x.color]||'#6a3516'
 const trim=dark?'#ac9174':'#e4ae73'
 const [rise,rake,breast]=[[50,2,211],[56,8,211],[58,12,205],[64,20,199],[70,26,193],[76,30,189]][heel]
 const dy=64-rise
 // Each toe defines the upper contour, the front edge of the welt and its top-down profile.
 const [tip,edge,plan]=[
 ['C467 531 523 539 528 570','C531 596 474 618 395 615','C25 132 22 24 100 24 C178 24 175 132 172 200'],
 ['C472 531 509 527 526 544 L535 568','Q535 576 519 581 L428 613 Q416 617 395 615','L34 49 Q36 33 52 33 H148 Q164 33 166 49 L172 200'],
 ['C473 532 515 539 536 551 L543 572','Q542 580 526 585 L456 609 Q432 616 395 615','L51 46 Q53 29 70 29 H130 Q147 29 149 46 L172 200'],
 ['C470 527 493 519 523 530 L535 561','Q539 575 523 580 L419 615 L395 615','L16 57 Q15 37 33 37 H167 Q185 37 184 57 L172 200'],
 ['C466 534 519 542 544 552 L551 572','Q548 580 537 584 L479 604 Q445 615 395 615','Q30 115 80 24 L120 24 Q170 115 172 200'],
 ['C485 533 531 557 562 560 L568 577','L544 588 Q461 613 395 615','Q40 110 78 34 Q84 20 100 20 Q116 20 122 34 Q160 110 172 200'],
 ['C460 527 509 536 510 568','C513 602 444 616 395 615','C20 122 14 47 100 47 C186 47 180 122 172 200']
 ][toe]
 const name=[x.color,x.leather,x.toe+' toe',x.heel+' heel',x.shaft+' shaft'].join(' · ')
 const views={full:'0 0 600 690',toe:'-7 -5 214 217',heel:'30 402 323 268',shaft:'22 0 338 465'}
 const grad=(n,stops,vert=false)=>`<linearGradient id="${id+n}" x2="${vert?0:1}" y2="${vert?1:0}">${stops.map(([pos,c,a=1])=>`<stop offset="${pos}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`
 const path=(d,fill,stroke='none',w=1,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`
 const photo=(file,a,b,w,t,opacity=1)=>`<image href="${h(source(file+'.webp'))}" x="${a}" y="${b}" width="${w}" height="${t}" opacity="${opacity}" preserveAspectRatio="none"/>`
 const leather=(a,b,w,t)=>texture===undefined?'':photo('hide'+texture,a,b,w,t,calf?.29:dark&&texture===6?.38:.94)
 const shaftPath='M81 435 Q82 264 62 100 Q61 62 94 51 Q144 32 184 79 L212 111 Q240 53 275 64 Q304 68 295 131 L270 425 Z'
 const lip='M62 100 Q61 62 94 51 Q144 32 184 79 L212 111 Q240 53 275 64 Q304 68 295 131'
 const sole='M77 '+(545+dy)+' Q130 '+(555+dy)+' 199 '+(552+dy)+' C266 '+(553+dy)+' 293 611 395 615'
 const upper=`M77 ${545+dy} Q57 ${511+dy} 77 443 L81 400 Q120 418 156 421 C206 428 193 353 234 351 Q257 349 273 403 C292 465 330 504 403 524 ${tip} ${edge} C293 611 266 ${553+dy} 199 ${552+dy} Q130 ${555+dy} 77 ${545+dy}Z`
 const front='M403 524 '+tip+' '+edge
 const seam='M81 404 Q119 422 156 425 C209 434 195 358 234 356 Q255 354 270 405'
 const heelShape=`M74 ${558+dy} L214 ${568+dy} Q${breast-4} ${600+dy} ${breast} 640 Q146 646 ${74+rake} 637 Z`
 const clips={bib:'M65 143 Q140 175 210 286 Q264 174 296 142 L293 440 H75 Z',shaft:shaftPath,upper,heel:heelShape,plan:'M28 200 '+plan+' Z'}
 const defs=Object.entries(clips).map(([n,d])=>`<clipPath id="${id+n}"><path d="${d}"/></clipPath>`).join('')+
 grad('curve',[[0,'#000',.88],[.07,'#000',.21],[.16,'#fff',.12],[.25,'#000',.04],[.56,'#000',.42],[.82,'#fff',.14],[.95,'#000',.37],[1,'#000',.9]])+
 grad('shade',[[0,'#110905',.36],[.23,'#fff',.08],[.52,'#160802',.2],[.71,'#fff',.12],[.87,'#090504',.42],[1,'#000',.92]],true)+
 grad('stack',[[0,'#1d0e08'],[.15,'#844c29'],[.46,'#492616'],[.86,'#190e0a'],[1,'#62371c']])+
 grad('loop',[[0,'#0e0806'],[.35,'#b18459'],[.54,'#e7b570'],[1,'#462515']],true)+
 `<radialGradient id="${id}glow"><stop stop-color="white" stop-opacity=".32"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient><radialGradient id="${id}shadow"><stop stop-opacity=".92"/><stop offset="1" stop-opacity="0"/></radialGradient>`
 const clip=(n,body)=>`<g clip-path="${ref(n)}">${body}</g>`
 const shine=(a,b,w,t,angle)=>`<ellipse cx="${a}" cy="${b}" rx="${w}" ry="${t}" fill="${ref('glow')}" transform="rotate(${angle} ${a} ${b})"/>`
 const stitch=d=>path(d,'none',trim,1.6,'stroke-dasharray="3 4" opacity=".8"')
 const tab='M105 65 Q104 18 143 28 L158 35 Q135 32 136 74 L148 164 Q147 184 133 191 Q118 184 116 166 Z'
 const panel=shaft===1||shaft===2?photo('panel'+(shaft-1),57,43,244,404):shaft===3?photo('panel2',56,40,250,405)+path('M65 143 Q140 175 210 286 Q264 174 296 142 L293 440 H75 Z',base,'#180e07',5)+clip('bib',leather(59,139,241,307))+stitch('M65 150 Q140 182 210 293 Q264 181 296 149'):''
 const back=path('M76 93 Q150 38 199 71 Q254 13 292 90 L218 168Z',ref('loop'),'#b07541',3)+
 path('M226 68 Q235 13 265 34 Q277 40 279 70 L258 72 Q259 38 247 46 L239 65Z',base,'#94643f',3)
 const leg=path(shaftPath,base,'#c19367',2)+clip('shaft',panel+path(shaftPath,ref('curve'))+
 path(lip,'none','#170e08',13)+path(lip,'none',trim,8)+path(lip,'none','#25160d',5)+
 path('M111 50 Q134 290 138 426','none','#130c06',8)+path('M112 52 Q135 290 139 426','none',trim,2)+
 stitch('M119 61 Q142 290 146 427')+shine(268,206,14,146,4))+
 path(tab,base,'#140d09',4)+path(tab,ref('curve'),trim,1.2)+stitch('M110 57 L121 164 Q124 178 133 184 Q145 176 143 159 L132 59')
 const block=path(heelShape,ref('stack'),'#160d09',4)+clip('heel',
 Array.from({length:18},(_,i)=>path('M70 '+(548+6*i)+' q68 11 148 3','none',i%2?'#271007':'#e4aa72',1.6,'opacity=".39"')).join('')+
 path('M70 632 Q139 642 211 635','none','#100e0d',13)+
 path('M123 598 l12 22 12 -22 M129 598 l9 17','none','#210e05',3))
 const outsole=path(sole,'none','#150e0a',22,'transform="translate(0 9)"')+
 path(sole,'none','#704326',8,'transform="translate(0 6)"')+
 path(front,'none','#100b09',23,'transform="translate(0 8)"')+
 path(front,'none','#7e5435',11,'transform="translate(0 4)"')
 const foot=path(upper,base,'#170d07',3)+clip('upper',
 leather(45,326,537,298)+path(upper,ref('shade'))+
 path('M51 333 H278 V569 H51Z',ref('curve'),'none',0,'opacity=".21"')+
 shine(319,490,116,30,38)+shine(448,550,84,19,8)+shine(89,484,17,62,7)+
 path(seam,'none','#211008',6)+stitch(seam)+
 stitch('M143 423 Q144 491 154 '+(554+dy))+
 path('M206 448 Q260 483 301 478 M221 466 Q260 493 305 489','none','#130b06',2,'opacity=".32"'))+
 path(sole,'none','#29180f',6)+stitch(sole)+stitch('M395 618 '+({0:'Q524 617 531 572',1:'L519 584 538 569',2:'L457 612 546 573',3:'L422 618 526 583 538 563',4:'L480 607 554 573',5:'Q477 611 571 579',6:'Q514 618 513 570'})[toe])
 const top=path(clips.plan,base,'#2f1b10',20)+path(clips.plan,base,'#91613d',10)+clip('plan',leather(0,0,210,210)+path(clips.plan,ref('curve'))+shine(97,61,75,21,0))+stitch(clips.plan)
 return `<svg xmlns="http://www.w3.org/2000/svg" class="madeBoot" viewBox="${views[view]||views.full}" role="img" aria-label="${h(name)}"><defs>${defs}</defs>${view==='toe'?top:'<ellipse cx="296" cy="639" rx="297" ry="36" fill="'+ref('shadow')+'"/>'+block+outsole+back+leg+foot}</svg>`
}
