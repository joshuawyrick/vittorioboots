const $=s=>document.querySelector(s), main=$('main'), demo=!config.url
const read=(k,d)=>JSON.parse(localStorage.getItem('v:'+k)||'null')??d, save=(k,v)=>localStorage.setItem('v:'+k,JSON.stringify(v))
const h=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const money=v=>Number(v).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(Number(v))?0:2})
let db=demo?read('catalog',config.catalog):config.catalog, cart=read('cart',[]), saved=read('saved',[]),orders=demo?read('orders',[]):[],token=sessionStorage.getItem('auth'),tab='Overview',timer
const active=()=>db.products.filter(x=>x.active),product=id=>db.products.find(p=>p.slug===id)
const media=id=>db.media?.find(m=>m.id===id)
const source=id=>{const url=media(id)?.src||id;return window.assets?.[url]||(/^(https:|data:image|blob:)/.test(url)?url:'/'+url)}
const img=(id,alt='',cls='',priority=false)=>{
 const src=media(id)?.src||id
 const attrs=window.assets?'':photoAttrs(config.sizes,src,cls||'thumb')
 const eager=priority||cls==='photo'||id.endsWith('.svg')
 return `<img class="${cls}"${attrs} src="${h(source(id))}" alt="${cls==='fill'?'':h(media(id)?.alt||alt)}" decoding="async" ${eager?'fetchpriority="high"':'loading="lazy"'}>`
}
const link=(path,t,c='')=>`<a class="${c}" href="${window.assets?'#':''}/${h(publicPath(path,config))}">${h(t)}</a>`
const btn=(act,t,v='',c='')=>`<button type="button" data-act="${act}" data-v="${h(v)}" class="${c}">${h(t)}</button>`
const field=(name,label,v='',type='text',attrs='required')=>`<label>${h(label)}<input name="${name}" type="${type}" value="${h(v)}" ${attrs}></label>`
const select=(name,t,opts,v)=>`<label>${h(t)}<select name="${name}" required>${opts.map(o=>`<option value="${h(o)}" ${o===v?'selected':''}>${h(name==='heel'&&o==='Cowboy'?'Cowboy (standard)':o||'Choose…')}</option>`).join('')}</select></label>`
const submit=t=>`<button class="gold">${h(t)}</button>`
function note(t){$('#note')?.remove();let n=document.createElement('div');n.id='note';n.textContent=t;n.role='status';document.body.append(n);clearTimeout(timer);timer=setTimeout(()=>n.remove(),4800)}
function modal(html){$('dialog')?.remove();document.body.insertAdjacentHTML('beforeend','<dialog>'+btn('close','Close ×')+html+'</dialog>');$('dialog').showModal()}
async function api(path,body,method=body?'POST':'GET'){
 const r=await fetch(config.url+path,{method,headers:{apikey:config.key,Authorization:'Bearer '+(token||config.key),'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=representation'},body:body&&JSON.stringify(body)})
 const data=await r.json();if(!r.ok)throw Error(data.message||data.error||'Request failed');return data
}
async function persist(){
 if(demo)save('catalog',db)
 else {const [row]=await api('/rest/v1/catalog',{id:1,data:db});db.revision=row.data.revision??0}
}
function init(){
 if(db.catalogEdition!==2){
  const seed=config.catalog
  db.products=structuredClone(seed.products)
  db.groups=[...seed.groups]
  db.media??=[]
  const covers=new Set(db.products.map(p=>p.image))
  db.media=db.media.filter(m=>!covers.has(m.id))
  for(const item of seed.media)if(!db.media.some(m=>m.id===item.id))db.media.push(item)
  db.designPhotos={...seed.designPhotos,...db.designPhotos}
  db.catalogEdition=2
 }
 refreshCopy(db,config.copyDefaults)
 cart=cart.filter(x=>x.slug==='custom-pair'||product(x.slug)?.active)
 saved=saved.filter(id=>product(id)?.active)
 db.hero??='bench.webp'
}
const route=()=>routeKey(decodeURIComponent((window.assets?location.hash.slice(1):location.pathname).replace(/^\/|\/$/g,'')),config)
function go(path){history.pushState(null,'',(window.assets?'#':'')+'/'+publicPath(path,config));render();scrollTo(0,0)}
window.onpopstate=render
function cards(ps){
 return '<div class="grid productGrid">'+ps.map((p,i)=>`<div class="card">
  <a href="${window.assets?'#':''}/${h(publicPath('products/'+p.slug,config))}">
   <div class="productFrame">${img(p.image,'','fill')}${img(p.image,p.name,'front',i===0&&!!route())}</div>
   <div class="cardInfo"><div class="priceLine"><small>${p.number?'No. '+String(p.number).padStart(2,'0'):h(p.group)}</small><span>${p.price?money(p.price):'Request a quote'}</span></div>
   <h3>${h(p.name)}</h3></div>
  </a>${btn('save',saved.includes(p.slug)?'♥':'♡',p.slug,'heart')}
 </div>`).join('')+'</div>'+(ps.length?'':'<p>No pairs here yet.</p>')
}
const departmentLinks=()=>Object.entries(config.departments).map(([path,d])=>link(path,d.name,'btn')).join('')
const guideLinks=()=>Object.entries(config.guides).map(([path,g])=>link(path,g.name)).join('')
function groups(){return '<div class="wrap">'+link('shop','All boots','btn')+departmentLinks()+db.groups.filter(g=>active().some(p=>p.group===g)).map(g=>link('collections/'+encodeURIComponent(g.toLowerCase()),g,'btn')).join('')+'</div>'}
function matchesQuery(p,q){
 const words=s=>s.toLowerCase().replace(/['’]/g,'').split(/[^a-z0-9]+/).filter(Boolean)
 const tokens=words([p.name,p.description,p.group,p.details,'custom cowboy boots',p.department==='Both'?'mens womens':(p.department||'')+'s'].join(' '))
 return words(q).every(w=>tokens.some(t=>t.startsWith(w)))
}
function setHead(info){
 document.title=info.title
 if(!document.head)return
 document.head.querySelectorAll('[data-route]').forEach(x=>x.remove())
 document.head.insertAdjacentHTML('beforeend',metadata(info,h))
}
function render(){
 init();$('dialog')?.remove()
 const [page,id]=['#boots','#custom'].includes(location.hash)?['custom']:route().split('/')
 const info=pageInfo(page==='custom'?'custom':route(),db,config)
 setHead(info)
 main.innerHTML=(!config.live?'<div class="preview">'+(demo?'Preview · Local test orders only':'Store review · Unpublished catalog')+'</div>':'')+`<header><a href="${window.assets?'#':''}/">${img('Monogram.svg','Vittorio home')}</a><nav>${btn('menu','☰ Menu')}${link('mens-cowboy-boots','Men','desktop')}${link('womens-cowboy-boots','Women','desktop')}${link('shop','Shop','desktop')}${link('custom','Custom shop','desktop')}</nav><nav>${link('track','Track','desktop')}${link('saved','♡ '+saved.length,'desktop')}${link('cart','Cart '+cart.length,'btn')}</nav></header><div id="view"></div><footer>${img('Vittorio.svg','Vittorio Handcrafted Boots')}${link('shop','Shop')}${link('custom','Custom shop')}${guideLinks()}${link('track','Track order')}${link('admin','Workshop login')}</footer>`
 const view=$('#view')
 if(!page){
 view.innerHTML=`<div class="hero"><div>${img('Vittorio.svg','Vittorio Handcrafted Boots')}<h1>${h(db.headline)}</h1>${link('mens-cowboy-boots','Shop men','btn gold')}${link('womens-cowboy-boots','Shop women','btn gold')}${link('custom','Design your pair','btn')}</div></div><section><small>Vittorio / The collection</small><div class="row"><h2>Selected pairs</h2>${link('shop','View all →','btn')}</div>${cards(active().slice(0,3))}<h2>Shop the collection</h2>${groups()}</section>`
 $('.hero').style.backgroundImage='linear-gradient('+(innerWidth<681?'0deg,#0c0805 5%,transparent 75%':'90deg,#090604aa,transparent 72%')+'),url("'+source(db.hero)+'")'
 }else if(info.guide){
 const g=info.guide
 view.innerHTML=`<section class="narrow"><small>Vittorio / Boot guide</small><h1>${h(g.name)}</h1><p>${h(g.description)}</p>${img(g.image,g.name,'guidePhoto',true)}${g.sections.map(([title,body])=>'<h2>'+h(title)+'</h2><p>'+h(body)+'</p>').join('')}${link('custom','Design your pair','btn gold')}</section>`
 }else if(info.collection||page==='saved'){
 const ps=page==='saved'?active().filter(p=>saved.includes(p.slug)):info.items
 view.innerHTML=`<section><small>Vittorio / ${ps.length} designs</small><h1>${h(page==='saved'?'Saved pairs':info.heading)}</h1>${info.department?'<p class="intro">'+h(info.description)+'</p>':''}${groups()}<div class="bar"><input id="q" placeholder="Search boots by name or leather" aria-label="Search boots"></div><div id="results">${cards(ps)}</div></section>`
 $('#q').oninput=e=>$('#results').innerHTML=cards(ps.filter(p=>matchesQuery(p,e.target.value)))
 }else if(page==='custom')designer()
 else if(page==='products')detail(active().find(p=>p.slug===id))
 else if(page==='cart')bag()
 else if(page==='admin')admin()
 else if(page==='track')view.innerHTML='<section class="narrow"><h1>Track your pair</h1><form id="tracking">'+field('id','Private order reference',new URLSearchParams(location.search).get('id')||read('last',''))+field('email','Email','','email')+'<br>'+submit('Find order')+'</form><div id="status"></div></section>'
 else view.innerHTML='<section>Page unavailable. '+link('shop','Shop boots')+'</section>'
 const reading=buyingSection(info,db,config,h,link)
 if(reading){
  if(view.insertAdjacentHTML&&document.head)view.insertAdjacentHTML('beforeend',reading)
  else view.innerHTML+=reading
 }
}
const toes=config.design.toe,heels=config.design.heel
function detail(p){
 if(!p)return $('#view').innerHTML='<section>Design unavailable. '+link('shop','Browse boots')+'</section>'
 const photos=[p.image,...p.gallery||[]]
 $('#view').innerHTML=`<section><nav class="crumbs">${pageInfo(route(),db,config).crumbs.slice(0,-1).map(([name,path])=>link(path,name)).join(' / ')}</nav><div class="split" style="margin-top:24px"><div class="pin">${img(p.image,p.name,'photo')}<p id="caption">${h(media(p.image)?.caption||'Select the image to enlarge')}</p>${(photos.length>1?photos:[]).map(i=>`<button class="swatch" data-act="photo" data-v="${h(i)}">${img(i)}</button>`).join('')}</div><form id="pair"><small>${h(p.group)+' / Vittorio'}</small><h1>${h(p.name)}</h1><p>${h(p.description)}</p>${['3.webp','8.webp'].includes(p.image)?'<small>Illustration · Confirm hide with the workshop</small>':''}${'<h3>'+ (p.price?money(p.price):'Priced by request')+'</h3>'}
 ${p.details?'<details><summary>Materials and construction</summary><p>'+h(p.details)+'</p></details>':''}
 <input type="hidden" name="slug" value="${h(p.slug)}"><div class="fields bar">${select('size','US size',['',...Array.from({length:21},(_,i)=>5+i/2)])}${select('width','Width',['B','D','EE','EEE'],'D')}${select('toe','Toe',['As shown',...toes])}${select('heel','Heel',['As shown',...heels])}</div>${select('shaft','Shaft',['As shown','Classic calf','Lion mane','Classic scroll piping','Extended vamp'])}
 ${guide('heel','Heel options')}
 <details id="pairGuide"><summary>Toe style guide</summary><div id="optionsGuide"></div><p>Round and roper toes have a curved front. Square and wide square have a flat front. French square, cutter and snip narrow toward the tip.</p></details>
 <p>The photo shows the original pair. We’ll confirm your requested changes and price before payment.</p><label>Design notes<textarea name="notes" maxlength="500"></textarea></label><br>${submit('Add to cart')}${btn('save',saved.includes(p.slug)?'♥ Saved':'♡ Save',p.slug)}</form></div></section>`
 const panel=$('#pairGuide')
 panel.ontoggle=()=>{
  if(!panel.open||panel.dataset?.ready)return
  $('#optionsGuide').innerHTML=guide('toe','Toe styles')
  panel.dataset.ready='yes'
  syncGuide($('#pair'))
 }
 $('#pair').onchange=()=>syncGuide($('#pair'))
}
const choices=config.design
const colors={Black:'#161514',Cognac:'#ae5829',Chocolate:'#542d1d',Brown:'#71371c',Natural:'#d5bc94',Espresso:'#452b21'}
const custom=x=>x.slug==='custom-pair'
const reference=id=>db.designPhotos?.[id]||id
const finish=x=>reference(choices.finishes[x.leather]?.[x.color])
function photoSlots(){
 const slots={}
 for(const [leather,colors] of Object.entries(choices.finishes))
  for(const [color,id] of Object.entries(colors))if(id)slots[id]=leather+' · '+color
 for(const k of ['toe','heel','shaft'])choices[k].forEach((v,i)=>slots[k+i+'.webp']=v+' '+k)
 return slots
}
const modelKey=x=>[x.leather,x.color,x.toe,x.heel,x.shaft].join(' | ')
const matched=x=>db.finishedPairs?.[modelKey(x)]
function matchSettings(){
 const finishes=Object.entries(choices.finishes).flatMap(([l,opts])=>Object.keys(opts).filter(c=>opts[c]).map(c=>l+' | '+c))
 return `<details><summary>Finished pair photographs</summary>
 <p>Link a workshop photo only when all five options match. Customers will see it in the Boot view. Close-ups remain illustrations.</p>
 <form id="match"><div class="fields">${select('finish','Leather and color',finishes)}${select('toe','Toe',choices.toe)}${select('heel','Heel',choices.heel,'Cowboy')}${select('shaft','Shaft',choices.shaft)}${pick('photo','Approved media image')}</div><br>${submit('Assign photo')}</form>
 ${Object.entries(db.finishedPairs||{}).map(([key,id])=>'<article class="row">'+img(id,key,'thumb')+h(key)+btn('unmatch','Unlink',key)+'</article>').join('')}</details>`
}
function studioSettings(){
 return '<form id="references"><p>Upload photos in Media first. Assign a replacement for any sample below. A blank selection restores the original reference.</p><div class="fields">'+Object.entries(photoSlots()).map(([id,label])=>
 '<article>'+(/^(toe|heel)\d/.test(id)?chartImage(id.slice(0,-6),Number(id.at(-6))):img(reference(id),label,'thumb'))+'<label>'+h(label)+'<select name="'+id+'"><option value="">Original reference</option>'+db.media.map(m=>'<option value="'+h(m.id)+'" '+(db.designPhotos?.[id]===m.id?'selected':'')+'>'+h(m.name)+'</option>').join('')+'</select></label></article>').join('')+'</div><br>'+submit('Save references')+'</form>'
}
const itemName=x=>custom(x)?'Custom cowboy boots':product(x.slug)?.name||'Unavailable'
const itemPhoto=x=>custom(x)?finish(x)||'Monogram.svg':product(x.slug)?.image||'Monogram.svg'
function description(x){
 return [x.leather,x.color,x.size?'US '+x.size:'',x.width,x.toe+' toe',x.heel+' heel',x.shaft+' shaft',custom(x)?'Branded V':'',x.notes,x.contact,x.phone].filter(Boolean).join(' · ')
}
const specs=x=>h(description(x))
// Use the supplied charts directly. Source rectangles follow the option order in design.js.
const charts={
 toe:{file:'vittorio-cowboy-boot-toe-styles.webp',width:1495,height:999,
  rects:[[30,72,352,359],[396,72,348,359],[760,72,345,359],[1124,72,358,359],[107,511,324,391],[536,511,330,391],[964,511,340,391]]},
 heel:{file:'vittorio-cowboy-boot-heel-options.webp',width:1320,height:915,
  rects:[[10,195,218,307],[231,195,212,307],[447,195,214,307],[665,195,216,307],[885,195,208,307],[1098,195,220,307]]}
}
function chartImage(key,i){
 const id=key+i+'.webp'
 if(!charts[key]||reference(id)!==id)return img(reference(id),'')
 const {rects,file,width,height}=charts[key], [x,y,w,l]=rects[i]
 return `<svg class="chartTile" aria-hidden="true" viewBox="${x} ${y} ${w} ${l}" preserveAspectRatio="xMidYMid meet" overflow="hidden"><image width="${width}" height="${height}" href="${h(source(file))}"/></svg>`
}
function choiceLabel(key,i){
 const v=choices[key][i]
 return key==='heel'?v+(v==='Cowboy'?' (standard)':'')+' · ≈ '+choices.height[i]:v
}
function openChart(key){
 const chart=charts[key],current=$('#pair').elements[key].value
 const label=key==='toe'?'Cowboy boot toe styles':'Cowboy boot heel options'
 const captions=choices[key].map((_,i)=>choiceLabel(key,i))
 modal(`<div class="chartViewer"><div class="row"><h3>${label}</h3>${btn('chartZoom','Full size')}</div>
 <div class="chartPan" tabindex="0"><img src="${h(source(chart.file))}" alt="Vittorio ${label} — ${h(captions.join(', '))}"></div>
 <div class="wrap">${choices[key].map((v,i)=>`<button type="button" data-act="pickChart" data-v="${key}" data-choice="${h(v)}" aria-pressed="${current===v}">${h(captions[i])}</button>`).join('')}</div></div>`)
}
function guide(key,title){
 if(key==='heel'){
  const poster=heelPoster(source(charts.heel.file),choices,h)
  const buttons=choices.heel.map((v,i)=>`<button type="button" data-act="choose" data-v="heel" data-choice="${h(v)}" aria-pressed="false"><span>${h(v)}${v==='Cowboy'?' (standard)':''}<em>≈ ${h(choices.height[i])}</em></span></button>`).join('')
  return `<fieldset class="guide heel"><legend>${h(title)}</legend><button class="posterButton" type="button" data-act="chart" data-v="heel" aria-label="Enlarge the full heel guide">${poster}<span>Enlarge heel guide</span></button>${buttons}</fieldset>`
 }
 return '<fieldset class="guide '+key+'"><legend>'+title+'</legend>'+choices[key].map((v,i)=>
 `<button type="button" data-act="choose" data-v="${key}" data-choice="${h(v)}" aria-pressed="false">${chartImage(key,i)}<span>${h(v)}${key==='heel'? (v==='Cowboy'?' (standard)':'')+'<em>≈ '+choices.height[i]+'</em>':''}</span></button>`).join('')+(charts[key]?btn('chart','View full '+key+' guide',key,'openChart'):'')+'</fieldset>'
}
function syncGuide(f){
 for(const el of f.querySelectorAll('[data-choice]'))el.setAttribute('aria-pressed',String(f.elements[el.dataset.v].value===el.dataset.choice))
}
let angle='full',displayKey=''
function drawDesign(x,force=false){
 const key=[angle,x.leather,x.color,x.toe,x.heel,x.shaft].join('|')
 if(!force&&key===displayKey)return
 displayKey=key
 const photo=finish(x)
 const view=['full','toe','heel','shaft'].includes(angle)?angle:'full'
 const exact=view==='full'&&matched(x)
 const caption={full:(exact?'Workshop photo · ':'')+x.toe+' toe · '+x.heel+' heel · '+x.shaft,toe:x.toe+' toe · Top view',heel:x.heel+' heel · Approx. '+choices.height[choices.heel.indexOf(x.heel)],shaft:x.shaft+' shaft'}
 const controls=Object.entries({...(window.WebGLRenderingContext&&!webglFailed?{spin:'3D'}:{}),full:matched(x)?'Pair':'Sketch',toe:'Toe',heel:'Heel',shaft:'Shaft'}).map(([k,label])=>
 `<button type="button" data-act="angle" data-v="${k}" aria-pressed="${angle===k}">${label}</button>`).join('')
 const spin=angle==='spin'
 const stage=spin?`<div id="spin"><div class="orbitButtons">
 ${btn('orbit','↶','left')}${btn('orbit','↷','right')}${btn('orbit','−','out')}${btn('orbit','+','in')}${btn('orbit','Reset','reset')}${btn('orbit','Sole','sole')}${btn('orbit','⛶','expand')}
 </div></div>`: `<button type="button" class="enlargeBoot"  data-act="zoomBoot" aria-label="Enlarge boot preview">${exact?img(exact,modelKey(x),"matchPhoto"):renderBoot(x,view)}<span aria-hidden="true">＋</span></button>
`
 $('#model').innerHTML=`${stage}<div class="views">${controls}${photo?`<button type="button" data-act="sample" data-v="${h(photo)}" aria-label="Open leather reference photo">Photo</button>`:''}</div>`
 if(spin&&!showOrbit(x)){angle='full';webglFailed=true;return drawDesign(x,true)}
 $('#finishLabel').textContent=(spin?'3D estimate · Drag to rotate · '+x.toe+' toe · '+x.heel+' heel':caption[view])+' · '+(photo?x.color+' '+x.leather:x.leather+' · Neutral sample only')
}
function itemVisual(x){
 return custom(x)?'<div class="pairThumb">'+(matched(x)?img(matched(x),modelKey(x),'matchPhoto'):renderBoot(x))+'</div>':img(itemPhoto(x),'','thumb')
}

function designer(x={},edit=''){
 orbit=[.52,.145,1];angle=window.WebGLRenderingContext&&!webglFailed?'spin':'full';displayKey=''
 const leather=x.leather||'Smooth calf',color=x.color||'Black'
 $('#view').innerHTML=`<section class="studio"><h1 class="center">Custom Cowboy Boots</h1><div class="split">
 <div class="pin"><div id="model"></div><p id="finishLabel" aria-live="polite"></p></div>
 <form id="pair" data-id="${edit}"><input type="hidden" name="slug" value="custom-pair">
 <small>Made to order</small><h2>Design your own pair</h2>
 <p>Start with the leather and color. Choose a shape below to send the workshop your exact specifications.</p>
 <input type="hidden" name="leather" value="${h(leather)}">
 <div class="bar"><small>Leather</small><div class="leathers">${Object.entries(choices.finishes).map(([l,opts])=>`<button type="button" data-act="choose" data-v="leather" data-choice="${h(l)}">${h(l)}${Object.values(opts)[0]?'':' · Inquire'}</button>`).join('')}</div></div>
 <input type="hidden" name="color" value="${h(color)}"><div id="colors"></div>
 <div class="fields bar">${select('toe','Toe style',choices.toe,x.toe)}${select('heel','Heel style',choices.heel,x.heel||'Cowboy')}</div>
 <p>Shape, colors and stitching are approximate. Photo shows a material reference. Fit and special requests are reviewed separately.</p>
 ${guide('toe','Toe styles')}${guide('heel','Heel options')}
 <input type="hidden" name="shaft" value="${h(x.shaft||choices.shaft[0])}">${guide('shaft','Shaft design')}
 <div class="bar"><small>Your details</small><div class="fields">${select('size','US boot size',['',...choices.size],x.size)}${select('width','Width · D is standard',choices.width,x.width||'D')}${field('contact','Name',x.contact,'text','maxlength="90"')}${field('phone','Phone',x.phone,'tel','maxlength="35"')}</div></div>
 <label>Design notes<textarea name="notes" maxlength="500" placeholder="Stitching, shaft color or other requests">${h(x.notes)}</textarea></label>
 <article><small>Your pair</small><p id="summary" aria-live="polite"></p><p>Vittorio confirms materials, price and shipping before payment.</p></article>
 <div class="wrap bar">${submit(edit===''?'Add to cart':'Update pair')}${btn('email','Request this design')}</div>
 <p>Request opens an email draft to victorsanzmusic@gmail.com. For a trackable quote, use the cart.</p></form></div></section>`
 const f=$('#pair')
 if(!f.elements)return
 f.oninput=f.onchange=ev=>{if(['toe','heel'].includes(ev.target.name)&&angle!=='full'&&angle!=='spin')angle=ev.target.name;refreshDesign(f)}
 refreshDesign(f,true)
}
function refreshDesign(f,updateImage=false){
 const e=f.elements,leather=e.leather.value,opts=choices.finishes[leather]
 if(!Object.hasOwn(opts,e.color.value))e.color.value=Object.keys(opts)[0]
 const x=Object.fromEntries(new FormData(f)),photo=finish(x)
 drawDesign(x,updateImage)
 if(updateImage){
 $('#colors').innerHTML=photo?'<small>Color</small><div class="wrap">'+Object.keys(opts).map(c=>`<button type="button" class="chip" data-act="choose" data-v="color" data-choice="${h(c)}"><i style="background:${colors[c]}"></i>${h(c)}</button>`).join('')+'</div>':'<p>Inquiry only. Include your preferred color in the notes.</p>'
 }
 syncGuide(f)
 $('#summary').textContent=description(x)
}
function requestLink(x){
 return 'mailto:victorsanzmusic@gmail.com?subject='+encodeURIComponent('Custom boots · '+x.leather)+'&body='+encodeURIComponent('Please quote this design and confirm availability.\n\n'+description(x))
}

function bag(){
 $('#view').innerHTML='<section class="narrow"><h1>Your cart</h1>'+cart.map((x,i)=>`<article class="row"><div style="width:92px">${itemVisual(x)}</div><div style="flex:1"><h3>${h(itemName(x))}</h3>${specs(x)}<p>${product(x.slug)?.price?money(product(x.slug).price):'By request'}</p></div>${custom(x)?btn('revise','Edit pair',i):''}${btn('remove','Remove',i)}</article>`).join('')+(cart.length?`<form id="order">${cart.every(x=>product(x.slug)?.price)?`<h3>Subtotal · ${money(cart.reduce((n,x)=>n+product(x.slug).price,0))}</h3>Before custom changes, tax and shipping.`:""}<h2>Delivery details</h2><div class="fields">${field('name','Full name',cart.find(x=>x.contact)?.contact)}${field('email','Email','','email')}${field('address','Street and unit')}${field('city','City')}${field('state','State / region')}${field('zip','Postal code')}${field('country','Country','US')}</div><p>Custom or restricted pairs require a quote. The workshop confirms availability, tax and shipping before payment.</p>${submit(demo?'Create test order':'Continue to checkout or quote')}</form>`:'<p>Your cart is empty.</p>'+link('shop','Explore boots','btn'))+'</section>'
}
function orderStatus(o){return '<article><small>'+h(o.status)+'</small><h3>'+h(o.id)+'</h3>'+o.items.map(x=>(custom(x)?itemVisual(x):'')+'<p>'+h(x.name)+' · '+specs(x)+'</p>').join('')+(o.total?'Total '+money(o.total):'Awaiting quote')+'<p>'+h(o.tracking)+'</p>'+(!demo&&o.status==='Quoted'?btn('pay','Pay with Stripe',o.id):'')+'</article>'}
const tabs=['Overview','Orders','Products','Collections','Media','Custom shop','Customers','Storefront']
const paid=o=>['Paid','In production','Shipped','Delivered'].includes(o.status)
function admin(){
 if(!demo&&!token)return $('#view').innerHTML='<section class="narrow"><form id="login"><h1>Workshop login</h1>'+field('email','Email','','email')+field('password','Password','','password')+'<br>'+submit('Sign in')+'</form></section>'
 $('#view').innerHTML='<section><small>Vittorio / Owner workspace</small><div class="row"><h1>'+tab+'</h1>'+(demo?'Local preview':btn('logout','Sign out'))+'</div><div class="wrap">'+tabs.map(t=>btn('tab',t,t,t===tab?'selected':'')).join('')+'</div><div id="panel" class="bar"></div></section>'
 let box=$('#panel'),sales=orders.filter(paid),sum=os=>os.reduce((a,o)=>a+Number(o.total),0)
 if(tab==='Overview')box.innerHTML='<div class="stats">'+[['Paid sales',money(sum(sales))],['Open requests',orders.filter(o=>o.status==='Requested').length],['Paid orders',sales.length],['Average order',money(sum(sales)/(sales.length||1))]].map(([k,v])=>'<div><small>'+k+'</small><h3>'+v+'</h3></div>').join('')+'</div><h2>Latest orders</h2>'+orderList(orders.slice(0,5))
 if(tab==='Orders'){box.innerHTML=btn('export','Export CSV')+'<input id="filter" placeholder="Find by order, name, email or stage"><div id="olist">'+orderList(orders)+'</div>';$('#filter').oninput=e=>$('#olist').innerHTML=orderList(orders.filter(o=>JSON.stringify(o).toLowerCase().includes(e.target.value.toLowerCase())))}
 if(tab==='Customers')box.innerHTML=[...new Set(orders.map(o=>o.email))].map(email=>{let os=orders.filter(o=>o.email===email);return '<article>'+h(os[0].name)+' · '+h(email)+' · '+os.length+' orders · '+money(sum(os.filter(paid)))+'</article>'}).join('')||'No customers yet.'
 if(tab==='Products')box.innerHTML=btn('edit','New product')+db.products.map(p=>'<article class="row">'+img(p.image,'','thumb')+'<div style="flex:1">'+h(p.name)+'<br><small>'+h(p.group)+' / '+(!p.active?'Archived':p.direct?money(p.price)+' · '+p.stock+' available':(p.price?money(p.price)+' · ':'')+'Quote')+'</small></div>'+btn('edit','Edit',p.slug)+'</article>').join('')
 if(tab==='Collections')box.innerHTML='<form id="group" class="wrap">'+field('group','New collection')+submit('Add')+'</form>'+db.groups.map(g=>'<article class="row">'+h(g)+' · '+db.products.filter(p=>p.group===g).length+' designs'+btn('rename','Rename',g)+btn('drop','Remove',g)+'</article>').join('')
 if(tab==='Storefront')box.innerHTML='<form id="home">'+field('headline','Homepage headline',db.headline)+pick('hero','Homepage photograph',db.hero)+'<br>'+submit('Save homepage')+'</form>'
 if(tab==='Custom shop')box.innerHTML=matchSettings()+studioSettings()
 if(tab==='Media')library()
}
function orderList(os){return os.map(o=>'<article><small>'+h(o.status)+' / '+h(o.created?.slice(0,10))+'</small><h3>'+h(o.name)+' · '+money(o.total)+'</h3>'+h(o.email)+'<p>'+h(o.id)+'</p>'+btn('manage','Manage',o.id)+'</article>').join('')||'<p>New orders will appear here.</p>'}
const pick=(n,label,v)=>'<label>'+label+'<select name="'+n+'">'+db.media.map(m=>'<option value="'+h(m.id)+'" '+(m.id===v?'selected':'')+'>'+h(m.name)+'</option>').join('')+'</select></label>'
function edit(id){
 let p=product(id)||{stock:0,price:0,active:true}
 const notes=readingFor({p},config)
 const copyFields=['Feature heading','About this pair','First question','First answer','Second question','Second answer'].map((label,i)=>'<label>'+label+'<textarea name="copy'+i+'">'+h(notes[i])+'</textarea></label>').join('')
 modal(`<form id="product" data-id="${h(id)}"><h2>${id?'Edit':'New'} product</h2><div class="fields">${field('name','Product name',p.name)}${select('group','Collection',db.groups,p.group)}${select('department','Shopping page',['Neither','Men','Women','Both'],p.department)}${field('price','Price USD',p.price,'number','required min="0" step=".01"')}${field('stock','Available pairs',p.stock,'number','required min="0" step="1"')}${select('active','Visibility',['Published','Archived'],p.active?'Published':'Archived')}${select('direct','Checkout',['Workshop quote','Direct sale'],p.direct?'Direct sale':'Workshop quote')}${pick('image','Cover photo',p.image)}${field('title','SEO title',p.title,'text','')}${id?'<label>Public URL<input readonly value="/'+h(publicPath('products/'+id,config))+'"></label><input type="hidden" name="slug" value="'+h(id)+'">':field('slug','URL slug','','text','placeholder="Auto from name"')}</div><label>Description / meta description<textarea name="description" required>${h(p.description)}</textarea></label><label>Materials and construction<textarea name="details">${h(p.details)}</textarea></label><details><summary>Buying advice and questions</summary>${copyFields}</details><p>Additional gallery images</p><div class="wrap">${db.media.map(m=>`<label><input type="checkbox" name="gallery" value="${h(m.id)}" ${p.gallery?.includes(m.id)?'checked':''}>${img(m.id,m.name,'thumb')}</label>`).join('')}</div><br>${submit('Save product')}</form>`)
}
const usage=id=>[...Object.entries(db.finishedPairs||{}).filter(([,m])=>m===id).map(([k])=>k),...Object.entries(photoSlots()).filter(([file])=>reference(file)===id).map(([,title])=>'Designer · '+title),...(db.hero===id?['Homepage']:[]),...db.products.filter(p=>p.image===id||p.gallery?.includes(id)).map(p=>p.name)]
function library(){
 $('#panel').innerHTML=`<label>Upload images · JPEG, PNG or WebP · up to 6 MB each<input type="file" id="upload" multiple accept="image/png,image/jpeg,image/webp"></label><p id="progress">Public product photography only. Files are optimized as WebP. Review alt text before publishing.</p><div class="fields"><input id="find" placeholder="Search filenames, tags, captions or alt text">${select('filter','Show',['All images','Missing alt text','Unused'])}</div><br><div class="grid" id="files"></div>`
 function draw(){
 $('#files').innerHTML=db.media.filter(m=>[m.name,m.alt,m.tags,m.caption].join(' ').toLowerCase().includes($('#find').value.toLowerCase())&&[true,!m.alt?.trim(),!usage(m.id).length][$('#panel select').selectedIndex]).map(m=>`<article>${img(m.id,'','asset')}<p>${h(m.name)}</p><small>${m.alt?'Alt set':'Missing alt'} · ${usage(m.id).length} uses</small><p>${m.width?m.width+' × '+m.height+' · '+Math.ceil(m.bytes/1024)+' KB':''}</p>${btn('asset','Edit image',m.id)}</article>`).join('')||'<p>No matching images.</p>'
 }
 $('#find').oninput=$('#panel select').onchange=draw;draw()
 $('#upload').onchange=async e=>{
 const files=Array.from(e.target.files);let fail=[]
 for(let f of files)try{
 $('#progress').textContent='Processing '+f.name
 if(f.size>6000000||!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error('Invalid format or size')
 let b=await createImageBitmap(f),scale=Math.min(1,2200/Math.max(b.width,b.height)),c=document.createElement('canvas')
 c.width=Math.round(b.width*scale);c.height=Math.round(b.height*scale);c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close()
 let blob=await new Promise(r=>c.toBlob(r,'image/webp',.88))
 if(blob?.type!=='image/webp')throw Error('WebP encoding unavailable')
 const id=crypto.randomUUID(),name=(slug(f.name.replace(/\.[^.]+$/,''))||'photo')+'.webp'
 const src=await upload(blob,id,name)
 db.media.unshift({id,name,src,width:c.width,height:c.height,bytes:blob.size,alt:'',original:f.name})
 try{await persist()}catch(err){db.media.shift();throw err}
 }catch(err){fail.push(f.name+' '+err.message)}
 library();$('#progress').textContent=fail.length?fail.join(' / '):files.length+' uploaded. Add alt text to describe each view.'
 }
}
async function upload(blob,id,name){
 if(demo)return new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(blob)})
 const path='/vittorio/'+id+'/'+crypto.randomUUID()+'/'+name
 const res=await fetch(config.url+'/storage/v1/object'+path,{method:'POST',headers:{Authorization:'Bearer '+token,apikey:config.key,'Content-Type':'image/webp'},body:blob})
 if(!res.ok)throw Error('Storage upload failed')
 return config.url+'/storage/v1/object/public'+path
}
function asset(id){
 const m=media(id)
 modal(`<form id="asset" data-id="${h(id)}"><h2>Image details</h2>${img(id,'','asset')}<p>Used by · ${h(usage(id).join(', ')||'Unassigned')}</p>${field('name','Filename · WebP',m.name)}${field('alt','Alt text · describe the visible boot, leather and angle',m.alt,'text','maxlength="250"')}${field('caption','Visible gallery caption',m.caption,'text','')}${field('tags','Internal tags',m.tags,'text','')}<p>Renaming retains previous links. Tags are for library search.</p>${submit('Save image')} ${!usage(id).length?btn('delete','Remove from library',id):''}</form>`)
}
async function change(){await persist();$('dialog')?.remove();admin();note('Saved')}
function manage(id){
 const o=orders.find(x=>x.id===id)
 modal('<form id="manage" data-id="'+id+'">'+orderStatus(o)+'<p>'+[o.name,o.email,o.address,o.city,o.state,o.zip,o.country].map(h).join(' · ')+'</p>'+field('total','Final USD including shipping and tax',o.total,'number','required min="0" step=".01" '+(paid(o)||o.session?'readonly':''))+select('status','Stage',['Requested','Quoted','Paid','In production','Shipped','Delivered','Cancelled','Refunded'],o.status)+field('tracking','Carrier and tracking number',o.tracking,'text','')+'<p>Verify payment or refund in Stripe before recording. This form does not move money.</p>'+submit('Save order')+'</form>')
}
async function loadOrders(){if(!demo&&token){orders=[];let page;do{page=await api('/rest/v1/orders?order=created.desc,id.desc&limit=500&offset='+orders.length);orders.push(...page)}while(page.length===500)}}
async function action(a,v,b){
 switch(a){
 case 'menu':return modal(['','shop','mens-cowboy-boots','womens-cowboy-boots','custom','saved','track','cart'].map((p,i)=>link(p,['Home','Shop all','Men’s boots','Women’s boots','Custom shop','Saved pairs','Track order','Cart'][i])).join(''))
 case 'close':return $('dialog').remove()
 case 'photo':$('.photo').removeAttribute('srcset');$('.photo').src=source(v);$('.photo').alt=media(v).alt;$('#caption').textContent=media(v).caption||'Select the image to enlarge';return
 case 'revise':go('custom');return designer(cart[+v],v)
 case 'unmatch':delete db.finishedPairs[v];return change()
 case 'orbit':{
 if(v==='reset')orbit=[.52,.145,1]
 if(v==='sole')orbit=[0,-Math.PI/2,1]
 if(v==='expand')$('#spin').classList.toggle('expanded')
 viewer.move(v==='left'?.45:v==='right'?-.45:0,0,v==='in'?1.2:v==='out'?.8333:1)
 return
 }
 case 'angle':angle=v;return drawDesign(Object.fromEntries(new FormData($('#pair'))))
 case 'zoomBoot':{
 const pair=Object.fromEntries(new FormData($('#pair')))
 if(angle==='full'&&matched(pair))return modal('<p>Workshop photo · '+h(modelKey(pair))+'</p>'+img(matched(pair),modelKey(pair),'sampleBoot'))
 return modal('<div class="largeBoot">'+renderBoot(pair,angle)+'</div><p>Design illustration · '+h([pair.color,pair.leather,pair.toe+' toe',pair.heel+' heel',pair.shaft].join(' · '))+'</p>')
 }
 case 'sample':return modal('<p>Leather sample only. This photo does not reflect your custom shapes.</p>'+img(v,'Leather reference','sampleBoot'))
 case 'chart':return openChart(v)
 case 'chartZoom':b.textContent=$('.chartPan').classList.toggle('nativeSize')?'Fit to screen':'Full size';return
 case 'pickChart':$('dialog').remove();return action('choose',v,b)
 case 'choose':{
 const f=$('#pair')
 f.elements[v].value=b.dataset.choice
 if(!custom({slug:f.elements.slug.value}))return syncGuide(f)
 if(angle!=='full'&&angle!=='spin')angle=['toe','heel','shaft'].includes(v)?v:'full'
 return refreshDesign(f,v==='leather'||v==='color')
 }
 case 'email':{
 const f=$('#pair')
 if(f.reportValidity())location.href=requestLink(Object.fromEntries(new FormData(f)))
 return
 }
 case 'save':saved=saved.includes(v)?saved.filter(x=>x!==v):[...saved,v];save('saved',saved);if(route()==='saved')render();else{b.textContent=saved.includes(v)?'♥':'♡';$('header a[href$="/saved"]').textContent='♡ '+saved.length}return
 case 'remove':cart.splice(+v,1);save('cart',cart);render();return
 case 'tab':tab=v;await loadOrders();return admin()
 case 'logout':sessionStorage.removeItem('auth');token=null;orders=[];return admin()
 case 'manage':return manage(v)
 case 'edit':return edit(v)
 case 'asset':return asset(v)
 case 'delete':if(!usage(v).length&&confirm('Remove from library? Previously published links remain available.')){db.media=db.media.filter(x=>x.id!==v);await change()}return
 case 'rename':{const g=prompt('Collection name',v)?.trim();if(g&&slug(g)&&!db.groups.some(x=>slug(x)===slug(g))){db.groups[db.groups.indexOf(v)]=g;db.products.filter(p=>p.group===v).forEach(p=>p.group=g);await change()}return}
 case 'drop':if(db.products.some(p=>p.group===v))return note('Move the products first');db.groups=db.groups.filter(g=>g!==v);return change()
 case 'pay':return checkout({action:'pay',id:v,email:$('#tracking').elements.email.value})
 case 'export':{const keys=['id','created','name','email','status','total','tracking'];let file=document.createElement('a');file.href=URL.createObjectURL(new Blob([[keys.join(','),...orders.map(o=>keys.map(k=>'"'+String(o[k]??'').replace(/^[=+@\-\s]/,"'$&").replaceAll('"','""')+'"').join(','))].join('\r\n')],{type:'text/csv'}));file.download='orders.csv';file.click();return}
 }
}
document.onclick=e=>{
 let a=e.target.closest('a'),b=e.target.closest('button[data-act]')
 if(a&&!e.ctrlKey&&!e.metaKey){e.preventDefault();return go(a.getAttribute('href').replace(/^#?\//,''))}
 if(b)action(b.dataset.act,b.dataset.v,b).catch(err=>note(err.message))
 if(e.target.matches('.photo'))modal('<br><img class="photo" src="'+h(e.target.src)+'" alt="'+h(e.target.alt)+'">')
}
async function checkout(data){
 const r=await api('/functions/v1/store',data)
 if(r.url)location.assign(r.url)
 return r
}
document.onsubmit=async e=>{
 e.preventDefault();let f=e.target,fd=new FormData(f),d=Object.fromEntries(fd),id=f.dataset.id
 const snapshot=structuredClone(db);const submitter=e.submitter;if(submitter)submitter.disabled=true
 try{
 switch(f.id){
 case 'login':{
 const user=await api('/auth/v1/token?grant_type=password',d);token=user.access_token
 if(!user.user.app_metadata?.owner){token=null;throw Error('Owner access required')}
 sessionStorage.setItem('auth',token);await loadOrders();return admin()}
 case 'pair':if(custom(d)&&id!==''&&id!=null)cart[+id]=d;else cart.push(d);save('cart',cart);return go('cart')
 case 'order':{
 let o={...d,id:read('pending',null)||crypto.randomUUID(),created:new Date().toISOString(),items:cart.map(x=>({...x,name:itemName(x)})),total:0,status:'Requested'}
 save('pending',o.id)
 if(demo){orders.unshift(o);save('orders',orders)}else o=await checkout({action:'order',order:o})
 save('last',o.id);save('pending',null);cart=[];save('cart',cart);go('track');$('#status').innerHTML='<h2>Keep this reference</h2>'+orderStatus(o);return}
 case 'tracking':{
 const o=demo?orders.find(x=>x.id===d.id&&x.email===d.email):await checkout({...d,action:'lookup'})
 $('#status').innerHTML=o?orderStatus(o):'Order not found';return}
 case 'manage':{
 let o=orders.find(x=>x.id===id);d.total=Number(d.total)
 if(['Shipped','Delivered'].includes(d.status)&&!d.tracking.trim())throw Error('Enter carrier and tracking')
 if(['In production','Shipped','Delivered'].includes(d.status)&&!paid(o))throw Error('Record payment first')
 if((paid(d)||d.status==='Quoted')&&!d.total)throw Error('Enter final total')
 if(!demo){const rows=await api('/rest/v1/orders?id=eq.'+id+'&status=eq.'+encodeURIComponent(o.status),d,'PATCH');if(!rows.length)throw Error('Order changed. Refresh and retry.')}
 if(d.status==='Paid'&&!o.counted){
 if(demo){for(const x of o.items){let p=product(x.slug);if(p)p.stock=Math.max(0,p.stock-1)}await persist()}
 else {db=(await api('/rest/v1/catalog?id=eq.1'))[0].data;init()}
 o.counted=true
 }
 Object.assign(o,d);if(demo)save('orders',orders);$('dialog').remove();return admin()}
 case 'group':if(!slug(d.group)||db.groups.some(x=>slug(x)===slug(d.group)))throw Error('Choose a unique collection');db.groups.push(d.group.trim());break
 case 'match':{
 const [leather,color]=d.finish.split(' | ')
 if(!media(d.photo)?.alt?.trim())throw Error('Add alt text to this photograph first')
 db.finishedPairs??={}
 db.finishedPairs[modelKey({...d,leather,color})]=d.photo
 break}
 case 'references':db.designPhotos=Object.fromEntries(Object.entries(d).filter(([,v])=>v));break
 case 'home':Object.assign(db,d);break
 case 'product':{
 if('copy0' in d){
  const current=id?readingFor({p:product(id)},config):[]
  d.buyingNotes=Array.from({length:6},(_,i)=>{const text=d['copy'+i].trim();delete d['copy'+i];return text})
  d.buyingNotes.push(current[6]||[])
 }
 d.slug=slug(d.slug||d.name);if(!d.slug||d.slug==='custom-pair'||(!id&&(product(d.slug)||routeKey('products/'+d.slug,config)!=='products/'+d.slug||publicPath('products/'+d.slug,config)!=='products/'+d.slug)))throw Error('Enter a unique slug')
 d.gallery=fd.getAll('gallery').filter(i=>i!==d.image);d.active=d.active==='Published';d.direct=d.direct==='Direct sale';d.price=Number(d.price);d.stock=Number(d.stock)
 if(d.direct&&(!d.price||!media(d.image).alt))throw Error('Add price and cover alt text first')
 if(id)Object.assign(product(id),d);else db.products.push(d);break}
 case 'asset':{
 const m=media(id);d.name=slug(d.name.replace(/\.webp$/i,''))+'.webp'
 if(d.name==='.webp')throw Error('Enter a filename')
 if(m.name!==d.name&&!demo){const r=await fetch(source(id));if(!r.ok)throw Error('Cannot read photo');m.src=await upload(await r.blob(),id,d.name)}
 Object.assign(m,d);break}
 }
 await change()
 }catch(err){db=snapshot;if($('dialog')){let x=document.createElement('p');x.textContent=err.message;f.append(x)}else note(err.message)}
 finally{if(submitter)submitter.disabled=false}
}
render()
if(!demo) (async()=>{const [row]=await api('/rest/v1/catalog?id=eq.1');if(row&&(row.data.revision==null||row.data.revision!==db.revision)){db=row.data;render()}if(token){await loadOrders();render()}})().catch(err=>note(err.message))

document.addEventListener?.('keydown',e=>{if(e.key==='Escape')$('#spin')?.classList?.remove('expanded')})
