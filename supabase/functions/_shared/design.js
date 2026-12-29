export const design={
 finishes:{
 'Smooth calf':{'Black':'calf-black.webp','Cognac':'calf-0.webp','Chocolate':'calf-1.webp'},
 Crocodile:{Black:'0.webp',Brown:'8.webp'},
 Ostrich:{Black:'4.webp',Cognac:'11.webp'},
 Python:{Natural:'9.webp'},
 Buffalo:{Black:'6.webp',Espresso:'2.webp'},
 Roughout:{Cognac:'1.webp',Chocolate:'10.webp'},
 'Alligator tail cut':{'Workshop inquiry':null},
 Lizard:{'Workshop inquiry':null}
 },
 toe:['Round','Square','French / medium square','Wide square','Cutter','Snip','Roper'],
 heel:['Roper','Walking','Stockman','Cowboy','Riding','Tall cowboy'],
 height:['1″ · 25 mm','1⅛″ · 28 mm','1⅛″ · 29 mm','1¼″ · 32 mm','1⅜″ · 35 mm','1½″ · 38 mm'],
 shaft:['Classic calf','Lion mane','Classic scroll piping','Extended vamp'],
 width:['B','D','EE','EEE'],
 size:Array.from({length:21},(_,i)=>String(5+i/2))
}
export function customItem(x){
 if(typeof x.leather!=='string'||!Object.hasOwn(design.finishes,x.leather)||
 typeof x.color!=='string'||!Object.hasOwn(design.finishes[x.leather],x.color)||
 !['toe','heel','shaft','size','width'].every(k=>design[k].includes(x[k])))throw Error('Invalid design')
 const text=(v,n)=>String(v??'').trim().slice(0,n)
 return {slug:'custom-pair',name:'Custom cowboy boots',leather:x.leather,color:x.color,
 toe:x.toe,heel:x.heel,shaft:x.shaft,size:x.size,width:x.width,
 contact:text(x.contact,90),phone:text(x.phone,35),notes:text(x.notes,500)}
}
