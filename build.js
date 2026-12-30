import {design} from "./supabase/functions/_shared/design.js"
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import {products} from './supabase/functions/_shared/catalog.js'
const groups=[...new Set(products.map(p=>p.group))]
const catalog={headline:'Handcrafted cowboy boots',groups,products}
const photos=JSON.parse(fs.readFileSync('photos.json','utf8'))
const originals=Array.from({length:12},(_,i)=>({id:i+'.webp',src:i+'.webp',name:'design-study-'+i+'.webp',alt:'Custom boot illustration '+(i+1),tags:'Concept'}))
originals.push({id:'bench.webp',src:'bench.webp',name:'vittorio-workshop.webp',alt:'Brown buffalo boot on the workshop bench'})
const {SUPABASE_URL:url='',SUPABASE_ANON_KEY:key='',SITE_URL:site='',PUBLIC_LAUNCH}=process.env
if(!!url!==!!key||PUBLIC_LAUNCH==='yes'&&(!url||!site))throw Error('Incomplete storefront configuration')
if(url){
 const r=await fetch(url+'/rest/v1/catalog?id=eq.1',{headers:{apikey:key}})
 if(!r.ok)throw Error('Catalog unavailable')
 const [row]=await r.json()
 if(row)Object.assign(catalog,row.data)
 else if(PUBLIC_LAUNCH==='yes')throw Error('Publish catalog from admin first')
}
if(catalog.catalogEdition!==2){
 catalog.products=products
 catalog.groups=groups
 catalog.media??=[]
 for(const m of [...originals,...photos.assets])if(!catalog.media.some(a=>a.id===m.id))catalog.media.push(m)
 for(const {image,name,group} of products){
  const asset=catalog.media.find(a=>a.id===image)??{id:image,src:image,name:image}
  if(!catalog.media.includes(asset))catalog.media.push(asset)
  Object.assign(asset,{alt:'Vittorio cowboy boots — '+name,tags:'Vittorio · '+group,bytes:fs.statSync('public/'+image).size})
 }
 catalog.designPhotos={...photos.refs,...catalog.designPhotos}
 catalog.catalogEdition=2
}
const live=PUBLIC_LAUNCH==='yes',dist='dist/'
fs.rmSync(dist,{recursive:true,force:true});fs.cpSync('public',dist,{recursive:true})
fs.writeFileSync(dist+'app.js',fs.readFileSync('model.js','utf8')+'\n'+fs.readFileSync('boot.js','utf8')+'\n'+fs.readFileSync('public/app.js','utf8'))
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const file=id=>catalog.media?.find(m=>m.id===id)
const image=id=>{const src=file(id)?.src||id;return src.startsWith('https:')?src:site+'/'+src}
const list=catalog.products.filter(p=>p.active)
const paths=['','shop','custom',...catalog.groups.map(g=>'collections/'+encodeURIComponent(g.toLowerCase())),...list.map(p=>'products/'+p.slug)]
for(const route of [...paths,'cart','admin','track','saved']){
 const p=list.find(p=>'products/'+p.slug===route),g=catalog.groups.find(g=>'collections/'+encodeURIComponent(g.toLowerCase())===route)
 const title=route==='custom'?'Design Custom Cowboy Boots in 3D | Vittorio':p?.title||((p?.name||g||'Handcrafted')+' Cowboy Boots | Vittorio')
 const desc=route==='custom'?'Rotate a handcrafted cowboy boot in 3D. Choose leather, color, toe shape, heel and shaft design, then request a workshop quote.':p?.description||'Explore Vittorio '+(g||'handcrafted')+' cowboy boots. Choose your leather, toe, heel and fit.'
 const schema={'@context':'https://schema.org','@type':p?'Product':g?'CollectionPage':'WebPage',name:p?.name||title,description:desc,url:site+'/'+route,...(p?{image:[p.image,...p.gallery||[]].map(image),material:p.group,brand:{'@type':'Brand',name:'Vittorio'},...p.direct&&p.price&&{offers:{'@type':'Offer',price:p.price,priceCurrency:'USD',availability:'https://schema.org/'+(p.stock?'InStock':'OutOfStock')}}}:{})}
 const fallback='<h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p>'+(p?[p.image,...p.gallery||[]].map(id=>'<figure><img src="'+esc(image(id))+'" alt="'+esc(file(id)?.alt||p.name+' cowboy boot')+'"><figcaption>'+esc(file(id)?.caption||'')+'</figcaption></figure>').join(''):'')+list.filter(x=>!g||x.group===g).map(x=>'<a href="/products/'+x.slug+'">'+esc(x.name)+'</a> ').join('')
 const html='<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(desc)+'">'+(live&&paths.includes(route)?'<link rel="canonical" href="'+site+'/'+route+'">':'<meta name="robots" content="noindex,nofollow">')+'<script type="application/ld+json">'+json(schema)+'</script><link rel="icon" href="/Monogram.svg"><link rel="stylesheet" href="/style.css"></head><body><main>'+fallback+'</main><script>const config='+json({url,key,catalog,live,design})+'</script><script src="/app.js"></script></body></html>'
 const dir=dist+decodeURIComponent(route)
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/index.html',html)
}
fs.writeFileSync(dist+'sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+paths.map(x=>'<url><loc>'+site+'/'+x+'</loc>'+list.filter(p=>x==='products/'+p.slug).flatMap(p=>[p.image,...p.gallery||[]]).map(id=>'<image:image><image:loc>'+esc(image(id))+'</image:loc></image:image>').join('')+'</url>').join('')+'</urlset>')
fs.writeFileSync(dist+'robots.txt','User-agent: *\n'+(live?'Allow: /\nSitemap: '+site+'/sitemap.xml':'Disallow: /'))
if(process.argv.includes('--serve'))http.createServer((req,res)=>{
 const f=path.resolve('dist','.'+new URL(req.url,'http://localhost').pathname)
 if(!f.startsWith(path.resolve('dist')+'/')&&f!==path.resolve('dist'))return res.writeHead(404).end()
 const file=fs.existsSync(f)&&fs.statSync(f).isFile()?f:fs.existsSync(f+'/index.html')?f+'/index.html':'dist/index.html'
 res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream')
 fs.createReadStream(file).pipe(res)
}).listen(5173,'0.0.0.0',()=>console.log('http://localhost:5173'))
