import fs from 'node:fs'
import {publicPath} from './urls.js'
const pageOf=p=>publicPath('products/'+p.slug,config)
import {execFileSync} from 'node:child_process'
import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
execFileSync(process.execPath,['build.js'],{env:{}})
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const config=JSON.parse(read('index.html').match(/const config=(.*?)<\/script>/)[1])
const nodes={},values={}
function dom(s){return nodes[s]??={remove(){},style:{},value:'',selectedIndex:0,append(){},showModal(){},insertAdjacentHTML(_,html){nodes.dialog.innerHTML=html}}}
const storage={getItem:k=>values[k],setItem:(k,v)=>values[k]=v}
const c=vm.createContext({structuredClone,config,window:{},location:{pathname:'/',search:''},history:{pushState(a,b,path){c.location.pathname=path}},document:{querySelector:dom,body:dom('body'),createElement:dom},sessionStorage:storage,localStorage:storage,innerWidth:1300,scrollTo(){},setTimeout(){},clearTimeout(){},URLSearchParams,crypto,FormData:class extends Map{constructor(f){super(Object.entries(f.data))}getAll(){return []}}})
const run=s=>vm.runInContext(s,c)
run(read('app.js'))
const submit=(id,data,key)=>c.document.onsubmit({preventDefault(){},target:{id,data,dataset:{id:key}}})
test('catalog and initial HTML',()=>{
 assert.equal(config.catalog.products.length,14)
 for(const p of config.catalog.products){
 const html=read(pageOf(p)+'/index.html')
 assert.ok(html.includes('alt="'+config.catalog.media.find(m=>m.id===p.image).alt.replaceAll('&','&amp;')))
 assert.ok(read(p.image));assert.match(html,/noindex/)
 run("go('products/"+p.slug+"')");assert.ok(nodes['#view'].innerHTML.includes('Add to cart'))
 }
 assert.equal(read('sitemap.xml').match(/<image:loc>/g).length,config.catalog.products.reduce((n,p)=>n+1+(p.gallery?.length||0),0))
})
test('custom pair through request, payment record and tracking',async()=>{
 run("go('custom')")
 await submit('pair',{slug:'buffalo-vamp-with-calf-shaft',size:'11',width:'D',toe:'Round',heel:'Roper',shaft:'Classic calf'})
 assert.match(nodes['#view'].innerHTML,/Roper/)
 await submit('order',{email:'demo@example.com',name:'Test'})
 const id=run('orders[0].id')
 await submit('manage',{status:'Paid',total:870,tracking:''},id)
 await submit('tracking',{id,email:'demo@example.com'})
 assert.match(nodes['#status'].innerHTML,/870/)
 await submit('tracking',{id,email:'wrong'})
 assert.match(nodes['#status'].innerHTML,/not found/)
})
test('media metadata, references, search and safe output',async()=>{
 run("go('admin');tab='Media';admin()")
 const cover=config.catalog.products[0].image;assert.equal(run('usage('+JSON.stringify(cover)+').length'),2)
 await submit('asset',{name:'Black Croc Side.webp',alt:'Side <view>',tags:'Black',caption:'Close up'},cover)
 assert.equal(run('media('+JSON.stringify(cover)+').name'),'black-croc-side.webp')
 run("go('products/buffalo-vamp-with-piping-design-shaft')")
 assert.match(nodes['#view'].innerHTML,/Side &lt;view&gt;/)
 run("go('admin');$('#find').value='black-croc-side';$('#find').oninput()")
 assert.match(nodes['#files'].innerHTML,/black-croc-side/)
})
test('render every dashboard panel and editor',()=>{
 run("for(const t of tabs){tab=t;admin()} edit('buffalo-vamp-with-calf-shaft');asset('1.webp');manage(orders[0].id)")
})
import {design,customItem} from './supabase/functions/_shared/design.js'
const pair={slug:'custom-pair',leather:'Roughout',color:'Cognac',toe:'Cutter',heel:'Riding',shaft:'Extended vamp',size:'11.5',width:'EE',contact:'Test Customer',phone:'555-0100',notes:'Gold thread'}
test('all designer images, swatches and visual options exist',()=>{
 run("go('custom')")
 const html=nodes['#view'].innerHTML
 assert.equal(html.match(/data-choice=/g).length,25)
 for(const [leather,opts] of Object.entries(design.finishes))for(const [color,file] of Object.entries(opts)){
 assert.equal(customItem({...pair,leather,color}).color,color)
 if(file)assert.ok(read(file))
 }
 for(const k of ['toe','heel','shaft'])design[k].forEach((v,i)=>assert.ok(read(k+i+'.webp')))
 for(const k of ['color','toe','heel','shaft','size','leather','width'])assert.throws(()=>customItem({...pair,[k]:'invalid'}))
})
test('edit a custom pair, keep specs in email, cart, order and workshop',async()=>{
 await submit('pair',pair,'')
 assert.match(nodes['#view'].innerHTML,/Extended vamp/)
 const changed={...pair,heel:'Walking'}
 await submit('pair',changed,'0')
 assert.equal(run('cart.length'),1)
 const link=decodeURIComponent(run('requestLink(cart[0])'))
 assert.match(link,/^mailto:victorsanzmusic@gmail.com/)
 const server=customItem(changed)
 await submit('order',{email:'test@example.com',name:'Test Customer'})
 run('manage(orders[0].id)')
 for(const key of ['leather','color','heel','toe','shaft','size','width','contact','phone','notes']){
 assert.ok(link.includes(changed[key]))
 assert.ok(nodes.dialog.innerHTML.includes(changed[key]))
 assert.equal(server[key],changed[key])
 }
 assert.equal(run('orders[0].status'),'Requested')
})
test('designer reference replacements are protected and reversible',async()=>{
 await submit('references',{'calf-black.webp':'3.webp'})
 assert.equal(run("finish({leather:'Smooth calf',color:'Black'})"),'3.webp')
 assert.ok(run("usage('3.webp').includes('Designer · Smooth calf · Black')"))
 await submit('references',{'calf-black.webp':''})
 assert.equal(run("finish({leather:'Smooth calf',color:'Black'})"),'calf-black.webp')
})
test('material and color changes preserve other selections',async()=>{
 const f=dom('#pair')
 f.data={...pair}
 f.elements={}
 for(const k of Object.keys(pair))Object.defineProperty(f.elements,k,{value: {get value(){return f.data[k]},set value(v){f.data[k]=v}}})
 f.querySelectorAll=()=>[]
 await run("action('choose','leather',{dataset:{choice:'Smooth calf'}})")
 assert.equal(f.data.color,'Cognac')
 await run("action('choose','color',{dataset:{choice:'Black'}})")
 assert.match(nodes['#model'].innerHTML,/calf-black.webp/)
 await run("action('choose','leather',{dataset:{choice:'Lizard'}})")
 assert.equal(f.data.color,'Workshop inquiry')
 assert.equal(f.data.shaft,pair.shaft)
 assert.equal(f.data.size,pair.size)
 assert.match(nodes['#summary'].textContent,/Lizard/)
})
test('all leather, toe, heel and shaft combinations produce a complete illustration',()=>{
 let count=0
 for(const [leather,opts] of Object.entries(design.finishes))for(const color of Object.keys(opts)){
 const models=new Set()
 for(const toe of design.toe)for(const heel of design.heel)for(const shaft of design.shaft){
 const html=c.renderBoot({leather,color,toe,heel,shaft})
 assert.doesNotMatch(html,/undefined|NaN|Infinity/)
 for(const [,file] of html.matchAll(/href="\/([^"]+)"/g))assert.ok(fs.existsSync('dist/'+file))
 models.add(html.replace(/vb\d+-/g,'vb-').replace(/aria-label="[^"]+"/,''))
 count++
 }
 assert.equal(models.size,168)
 }
 assert.equal(count,2352)
})
test('guide clicks redraw boot, zoom and toe view and custom cart use selected geometry',async()=>{
 const f=dom('#pair')
 f.data={...pair}
 run("angle='full';refreshDesign($('#pair'),true)")
 const markup=()=>nodes['#model'].innerHTML.replace(/vb\d+-/g,'vb-').replace(/aria-label="[^"]+"/g,'')
 for(const [k,v] of [['toe','Snip'],['heel','Tall cowboy'],['shaft','Lion mane']]){
 const last=markup()
 await c.action('choose',k,{dataset:{choice:v}})
 assert.notEqual(markup(),last)
 }
 await c.action('angle','toe')
 assert.match(markup(),/viewBox="-7 -5 214 217"/)
 await c.action('zoomBoot')
 assert.match(nodes.dialog.innerHTML,/Snip toe/)
 await submit('pair',f.data,'')
 assert.match(nodes['#view'].innerHTML,/Tall cowboy heel · Lion mane shaft/)
})
test('only an exact five-option photo match replaces the full illustration',async()=>{
 await submit('match',{finish:'Roughout | Cognac',toe:pair.toe,heel:pair.heel,shaft:pair.shaft,photo:'3.webp'})
 run("angle='full'")
 c.drawDesign(pair,true)
 assert.match(nodes['#model'].innerHTML,/matchPhoto/)
 c.drawDesign({...pair,toe:'Round'})
 assert.doesNotMatch(nodes['#model'].innerHTML,/matchPhoto/)
 assert.match(nodes['#model'].innerHTML,/madeBoot/)
})
test('3D geometry changes with each shape and fits 16 bit index buffers',()=>{
 const m=c.bootGeometry(pair)
 assert.ok(m.vertices.every(Number.isFinite))
 assert.ok(m.indices.every(i=>i<m.vertices.length/9))
 for(const key of ['toe','heel','shaft']){
  const shapes=new Set()
  for(const v of design[key]){
   const mesh=c.bootGeometry({...pair,[key]:v})
   const hash=mesh.vertices.reduce((sum,x,i)=>sum+x*((i%37)+1),0)
   assert.ok(Number.isFinite(hash));shapes.add(hash)
  }
  assert.equal(shapes.size,design[key].length)
 }
 for(const [leather,opts] of Object.entries(design.finishes))for(const color in opts){
  for(const f of c.bootMaterial({...pair,leather,color}).files)assert.ok(read(f))
 }
})
test('workshop files are attributed and the archive stays out of web builds',()=>{
 const data=JSON.parse(fs.readFileSync('photos.json'))
 assert.equal(data.assets.length,33)
 assert.equal(data.gallery,undefined)
 assert.ok(!fs.existsSync('dist/media-archive'))
 for(const a of data.assets){assert.ok(read(a.src));assert.ok(a.alt.length>12);assert.ok(/^[a-z0-9-]+\.webp$/.test(a.src))}
})
test('supplied guide images and all 13 selectable regions on both forms',async()=>{
 const f=dom('#pair')
 f.elements={toe:{value:'Round'},heel:{value:'Cowboy'},slug:{value:'stock'}}
 for(const key of ['toe','heel']){
  const chart=run('charts.'+key)
  assert.equal(chart.rects.length,design[key].length)
  assert.equal(fs.readFileSync('dist/'+chart.file,'ascii').slice(8,12),'WEBP')
  for(const [x,y,w,h] of chart.rects)assert.ok(x>=0&&y>=0&&x+w<=chart.width&&y+h<=chart.height)
  const html=c.guide(key,key)
  assert.equal(html.split(chart.file).length-1,key==='heel'?1:design[key].length)
  await c.action('chart',key)
  assert.ok(nodes.dialog.innerHTML.includes(chart.file))
  for(const v of design[key]){
   await c.action('pickChart',key,{dataset:{choice:v}})
   assert.equal(f.elements[key].value,v)
  }
 }
 assert.match(c.guide('heel','Heel'),/Cowboy \(standard\)/)
})

test('owner collection order, price lines, photo frames and published URLs',()=>{
 const ps=config.catalog.products
 assert.deepEqual(ps.map(p=>p.price),[800,1500,1250,1250,1500,1000,900,3500,900,900,800,900,1500,1500])
 assert.deepEqual(ps.map(p=>p.number),Array.from({length:14},(_,i)=>i+1))
 assert.equal(new Set(ps.map(p=>p.image)).size,14)
 assert.deepEqual(fs.readdirSync('dist/products').filter(f=>!read('products/'+f+'/index.html').includes('http-equiv')).sort(),ps.map(p=>pageOf(p).slice(9)).sort())
 assert.equal(read('sitemap.xml').match(/<loc>[^<]*\/products\//g).length,14)
 run("go('shop')")
 const html=nodes['#view'].innerHTML
 for(const name of ['productFrame','fill','front','priceLine'])assert.equal(html.split('class="'+name+'"').length-1,14)
 for(const p of ps){
  assert.ok(html.includes('/'+pageOf(p)+'"'))
  assert.ok(html.includes('No. '+String(p.number).padStart(2,'0')))
  assert.ok(html.includes('$'+p.price.toLocaleString('en-US')+'</span>'))
 }
 assert.match(read('style.css'),/grid-auto-rows:1fr/)
 assert.match(read('style.css'),/\.productFrame\{[^}]*aspect-ratio:4\/5/)
 assert.match(read('style.css'),/\.productFrame img\{[^}]*object-fit:contain/)
})
test('legacy catalog, bookmarks and cart cannot restore inferred listings',()=>{
 run("db={photoEdition:1,products:[{slug:'black-buffalo',active:true}],groups:['Old']};saved=['black-buffalo'];cart=[{slug:'black-buffalo'},{slug:'custom-pair'}];init()")
 assert.equal(run("active().length"),14)
 assert.equal(run("product('black-buffalo')"),undefined)
 assert.equal(run('cart.length'),1)
 assert.equal(run('cart[0].slug'),'custom-pair')
 assert.equal(run('saved.length'),0)
 run("go('products/black-buffalo')")
 assert.match(nodes['#view'].innerHTML,/Design unavailable/)
 run('db.products[0].active=false;init()')
 assert.equal(run('active().length'),13)
})

import {products as seedProducts,refreshCopy} from './supabase/functions/_shared/catalog.js'
import {gzipSync} from 'node:zlib'
import os from 'node:os'
import path from 'node:path'
test('plain product copy, departments, fit guide routes and query matching',()=>{
 run('db=structuredClone(config.catalog);db.products.forEach(p=>p.active=true)')
 for(const [page,count] of [['mens-cowboy-boots',12],['womens-cowboy-boots',2]]){
  run("go('"+page+"')")
  assert.equal(nodes['#view'].innerHTML.split('class="card"').length-1,count)
  assert.equal(read(page+'/index.html').split('<li>').length-1,count)
  assert.ok(read('sitemap.xml').includes('/'+page+'</loc>'))
 }
 for(const p of seedProducts){
  assert.doesNotMatch(p.name+' '+p.description,/\b(vamp|shaft)\b/i)
  assert.ok(p.name.includes('Cowboy Boots'))
  const page=read(pageOf(p)+'/index.html')
  assert.ok(page.includes(p.description))
  assert.ok(page.includes('Materials and construction'))
  assert.equal((page.match(/<h1>/g)||[]).length,1)
 }
 for(const q of ['alligator boots','custom alligator boots','alligator cowboy boots','mens alligator cowboy boots']){
  assert.deepEqual(seedProducts.filter(p=>c.matchesQuery(p,q)).map(p=>p.number),[8])
 }
 for(const key of Object.keys(config.guides)){
  run("go('"+key+"')")
  assert.ok(nodes['#view'].innerHTML.includes(config.guides[key].name))
  assert.ok(read(key+'/index.html').includes(config.guides[key].name))
 }
})
test('replace untouched legacy wording while retaining manual changes',()=>{
 const p=seedProducts[7]
 const old={...p,name:p.details,description:'Vittorio No. 08 · '+p.details+'. Contact the workshop to confirm sizing and availability.',stock:9}
 const db={products:[old,{...seedProducts[0],name:'Owner edit',description:'Owner copy'}]}
 refreshCopy(db,seedProducts)
 assert.equal(old.name,p.name)
 assert.equal(old.description,p.description)
 assert.equal(old.stock,9)
 assert.equal(db.products[1].description,'Owner copy')
})
test('production SEO, canonical URLs, structured data and transfer budgets with simulated catalog',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vittorio-'))
 try{
 for(const name of ['public','supabase','urls.js','editorial.js','reading.json','seo.js','guides.json','build.js','model.js','boot.js','responsive.json','photos.json','package.json'])fs.cpSync(name,path.join(dir,name),{recursive:true})
 const origin='https://vittorio.example'
 const mock="global.fetch=async()=>({ok:true,json:async()=>[{data:{}}]});await import('./build.js')"
 execFileSync(process.execPath,['--input-type=module','-e',mock],{cwd:dir,env:{PUBLIC_LAUNCH:'yes',SUPABASE_URL:'https://db.example',SUPABASE_ANON_KEY:'demo',SITE_URL:origin}})
 const output=f=>fs.readFileSync(path.join(dir,'dist',f),'utf8')
 const urls=[...output('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
 assert.equal(new Set(urls).size,26)
 assert.match(output('robots.txt'),/Allow: \/\nSitemap:/)
 const titles=new Set(),descriptions=new Set()
 for(const url of urls){
  const page=output(decodeURIComponent(url.slice(origin.length))+'/index.html')
  assert.ok(page.includes('rel="canonical" href="'+url+'"'))
  assert.ok(!page.includes('noindex'))
  assert.match(page,/property="og:image" content="https:/)
  const graph=JSON.parse(page.match(/application\/ld\+json">(.+?)<\/script>/)[1])['@graph']
  assert.equal(graph.at(-1).url,url)
  titles.add(page.match(/<title>(.*?)<\/title>/)[1])
  descriptions.add(graph.at(-1).description)
  if(url.includes('/products/')){
   assert.equal(graph.at(-1)['@type'],'Product')
   assert.equal(graph.at(-1).offers,undefined)
   assert.match(page,/fetchpriority="high"/)
  }
  assert.ok(gzipSync(page).length<24000)
 }
 assert.equal(titles.size,urls.length)
 assert.equal(descriptions.size,urls.length)
 for(const route of ['cart','admin','track','saved','collections/alligator'])assert.match(output(route+'/index.html'),/noindex/)
 assert.ok(gzipSync(output('app.js')).length<30000)
 for(const x of Object.values(config.sizes))for(const file of Object.values(x.versions))assert.ok(fs.existsSync(path.join(dir,'dist',file)))
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})

test('complete heel chart on every product and custom page without opening a panel',async()=>{
 run('db=structuredClone(config.catalog);db.products.forEach(p=>p.active=true)')
 delete nodes['#pair']
 for(const path of [...seedProducts.map(pageOf),'custom-cowboy-boots']){
  run("go('"+path+"')")
  const html=nodes['#view'].innerHTML
  const before=html.split('class="heelPoster"')[0]
  assert.equal(html.split('class="heelPoster"').length-1,1)
  assert.equal((before.match(/<details\b/g)||[]).length,(before.match(/<\/details>/g)||[]).length)
  assert.match(read(path+'/index.html').split('</main>')[0],/class="heelPoster"/)
  for(const v of design.heel)assert.ok(html.includes('data-v="heel" data-choice="'+v+'"'))
  for(const h of design.height)assert.ok(html.includes(h))
 }
})
test('visible buying content, current comparison links and stable keys for all legacy bookmarks',()=>{
 const files=read('_redirects')
 const seen=new Set()
 for(const p of seedProducts){
  const path=pageOf(p)
  assert.doesNotMatch(path,/vamp|shaft|piping/)
  const body=read(path+'/index.html').split('</main>')[0]
  run("go('"+path+"')")
  const [heading,copy,q1,a1,q2,a2,ids]=config.reading[p.slug]
  for(const text of [heading,copy,q1,a1,q2,a2]){
   assert.ok(body.includes(text))
   assert.ok(nodes['#view'].innerHTML.includes(text))
  }
  seen.add(heading)
  for(const id of ids)assert.ok(body.includes('href="/'+pageOf(seedProducts[id-1])+'"'))
  assert.equal(run('route()'),'products/'+p.slug)
 }
 assert.equal(seen.size,14)
 for(const [old,path] of Object.entries(config.routes)){
  assert.ok(files.includes('/'+old+' /'+path+' 301!'))
  assert.ok(read(old+'/index.html').includes('http-equiv="refresh" content="0;url=/'+path+'"'))
  assert.ok(read('sitemap.xml').includes('/'+path+'</loc>'))
  assert.ok(!read('sitemap.xml').includes('/'+old+'</loc>'))
 }
})

test('custom leather pages, redirects and name migration keep the original inventory keys',()=>{
 const catalog={copyEdition:1,products:structuredClone(seedProducts)}
 for(const [i,hide] of ['buffalo','crocodile'].entries()){
  const p=catalog.products[i]
  const prior='products/two-tone-'+hide+'-cowboy-boots'
  const path='products/custom-'+hide+'-cowboy-boots'
  p.name=p.name.replace('Custom','Two-Tone')
  p.stock=7
  assert.equal(pageOf(p),path)
  assert.ok(read('_redirects').includes('/'+prior+' /'+path+' 301!'))
  assert.ok(read('_redirects').includes('/products/'+p.slug+' /'+path+' 301!'))
  assert.doesNotMatch(read(path+'/index.html').split('</main>')[0],/two[ -]tone/i)
  assert.ok(read('sitemap.xml').includes('/'+path+'</loc>'))
  run("go('"+prior+"')")
  assert.equal(run('route()'),'products/'+p.slug)
  assert.equal(c.location.pathname,'/'+path)
 }
 catalog.products[1].description='Owner notes'
 refreshCopy(catalog,seedProducts)
 assert.equal(catalog.products[1].description,'Owner notes')
 for(const p of catalog.products.slice(0,2)){
  assert.match(p.name,/^Custom /)
  assert.equal(p.stock,7)
 }
 assert.doesNotMatch(read('sitemap.xml'),/two-tone/)
})
