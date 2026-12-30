import {publicPath,routeKey,routeMap,oldPaths} from './urls.js'
import {readingFor,buyingSection,heelPoster} from './editorial.js'
import {design} from "./supabase/functions/_shared/design.js"
import {pageInfo,metadata,photoAttrs} from './seo.js'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import {products,refreshCopy,departments} from './supabase/functions/_shared/catalog.js'
const groups=[...new Set(products.map(p=>p.group))]
const catalog={headline:'Handcrafted cowboy boots',groups,products}
const photos=JSON.parse(fs.readFileSync('photos.json','utf8'))
const originals=Array.from({length:12},(_,i)=>({id:i+'.webp',src:i+'.webp',name:'design-study-'+i+'.webp',alt:'Custom boot illustration '+(i+1),tags:'Concept'}))
originals.push({id:'bench.webp',src:'bench.webp',name:'vittorio-workshop.webp',alt:'Brown buffalo boot on the workshop bench'})
const {SUPABASE_URL:url='',SUPABASE_ANON_KEY:key='',SITE_URL:origin='',PUBLIC_LAUNCH}=process.env
const site=origin.replace(/\/+$/,'')
if(PUBLIC_LAUNCH==='yes'&&!/^https:\/\/[^/]+$/.test(site))throw Error('Set SITE_URL to the public HTTPS origin')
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
 for(const {image,alt,group} of products){
  const asset=catalog.media.find(a=>a.id===image)??{id:image,src:image,name:image}
  if(!catalog.media.includes(asset))catalog.media.push(asset)
  Object.assign(asset,{alt,tags:'Vittorio · '+group,bytes:fs.statSync('public/'+image).size})
 }
 catalog.designPhotos={...photos.refs,...catalog.designPhotos}
 catalog.catalogEdition=2
}
refreshCopy(catalog,products)
const live=PUBLIC_LAUNCH==='yes',dist='dist/'
fs.rmSync(dist,{recursive:true,force:true});fs.cpSync('public',dist,{recursive:true})
fs.writeFileSync(dist+'app.js',[publicPath,routeKey,refreshCopy,pageInfo,metadata,photoAttrs,readingFor,buyingSection,heelPoster].map(f=>f.toString()).join('\n')+'\n'+fs.readFileSync('model.js','utf8')+'\n'+fs.readFileSync('boot.js','utf8')+'\n'+fs.readFileSync('public/app.js','utf8'))
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const file=id=>catalog.media?.find(m=>m.id===id)
const image=id=>{const src=file(id)?.src||id;return src.startsWith('https:')?src:site+'/'+src}
const list=catalog.products.filter(p=>p.active)
const guides=JSON.parse(fs.readFileSync('guides.json','utf8'))
const sizes=JSON.parse(fs.readFileSync('responsive.json','utf8'))
const reading=JSON.parse(fs.readFileSync('reading.json','utf8'))
const cfg={oldPaths,routes:routeMap(products),reading,url,key,catalog,live,site,design,departments,guides,sizes,copyDefaults:products.map(({slug,details,name,description,department,number,image,alt})=>({slug,details,name,description,department,number,image,alt}))}
const paths=['','shop','custom',...Object.keys(guides),...Object.keys(departments).filter(k=>list.some(p=>[departments[k].filter,'Both'].includes(p.department))),...catalog.groups.filter(g=>list.some(p=>p.group===g)).map(g=>'collections/'+encodeURIComponent(g.toLowerCase())),...list.map(p=>'products/'+p.slug)]
const target=path=>publicPath(path,cfg)
if(new Set(paths.map(target)).size!==paths.length)throw Error('Two catalog entries share a public URL')
const redirects=new Map()
for(const route of [...paths,'cart','admin','track','saved']){
 const info=pageInfo(decodeURIComponent(route),catalog,cfg)
 const {title,description,heading,items,p,guide,lead}=info
 const anchor=(path,text)=>'<a href="/'+esc(target(path))+'">'+esc(text)+'</a>'
 const nav='<nav>'+[['','Home'],['shop','Shop'],...Object.entries(departments).map(([k,d])=>[k,d.name]),['custom','Custom cowboy boots'],...Object.entries(guides).map(([k,d])=>[k,d.name])].map(([k,t])=>anchor(k,t)).join(' ')+'</nav>'
 const body=p?'<p>'+ (p.price?'$'+Number(p.price).toLocaleString('en-US')+' USD':'Price by request')+(p.direct?'':' · Workshop confirmation required')+'</p>'+
 (p.details?'<details><summary>Materials and construction</summary>'+esc(p.details)+'</details>':'')+
 [p.image,...p.gallery||[]].map((id,i)=>'<figure><img style="max-width:100%;height:auto" '+(i?'loading="lazy"':'fetchpriority="high"')+photoAttrs(sizes,file(id)?.src||id,'photo')+' src="'+esc(image(id))+'" alt="'+esc(file(id)?.alt||p.name)+'"><figcaption>'+esc(file(id)?.caption||'')+'</figcaption></figure>').join('')+
 anchor('collections/'+encodeURIComponent(p.group.toLowerCase()),p.group+' cowboy boots'):
 guide?guide.sections.map(([h,b])=>'<h2>'+esc(h)+'</h2><p>'+esc(b)+'</p>').join(''):
 (route==='custom'?'<p>Choose from '+esc(Object.keys(design.finishes).join(', '))+'. Request a workshop quote for your design. The 3D preview is an estimate.</p>':'')+
 catalog.groups.filter(g=>list.some(x=>x.group===g)).map(g=>anchor('collections/'+encodeURIComponent(g.toLowerCase()),g+' cowboy boots')).join(' ')+
 '<ul>'+items.map(x=>'<li>'+anchor('products/'+x.slug,x.name)+(x.price?' · $'+Number(x.price).toLocaleString('en-US'):'')+'</li>').join('')+'</ul>'
 const heel=(p||route==='custom')?'<h2>Heel options</h2>'+heelPoster(image(guides['guides/cowboy-boot-heel-types'].image),design,esc):''
 const fallback=nav+'<h1>'+esc(heading)+'</h1><p>'+esc(description)+'</p>'+body+heel+buyingSection(info,catalog,cfg,esc,anchor)
 const preload=!route?'<link rel="preload" as="image" fetchpriority="high" href="'+esc(image(lead))+'">':''
 const html='<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title>'+metadata(info,esc)+preload+'<link rel="icon" href="/Monogram.svg"><link rel="stylesheet" href="/style.css"></head><body><main>'+fallback+'</main><script>const config='+json(cfg)+'</script><script src="/app.js"></script></body></html>'
 const out=target(route)
 for(const prior of [route,...Object.keys(oldPaths).filter(k=>oldPaths[k]===out)]){
  if(out===prior)continue
  redirects.set('/'+prior,'/'+out)
  const legacy=dist+prior
  fs.mkdirSync(legacy,{recursive:true})
  fs.writeFileSync(legacy+'/index.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/'+esc(out)+'"><title>'+esc(title)+'</title>'+(live?'<link rel="canonical" href="'+esc(info.url)+'">':'<meta name="robots" content="noindex">')+'</head><body>'+anchor(route,heading)+'</body></html>')
 }
 const dir=dist+decodeURIComponent(out)
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/index.html',html)
}
fs.writeFileSync(dist+'_redirects',[...redirects].flatMap(([from,to])=>[from+' '+to+' 301!',from+'/ '+to+' 301!']).join('\n')+'\n')
fs.writeFileSync(dist+'sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+paths.filter(path=>!path.startsWith('collections/')||list.filter(p=>path==='collections/'+encodeURIComponent(p.group.toLowerCase())).length>1).map(x=>'<url><loc>'+site+'/'+target(x)+'</loc>'+list.filter(p=>x==='products/'+p.slug).flatMap(p=>[p.image,...p.gallery||[]]).map(id=>'<image:image><image:loc>'+esc(image(id))+'</image:loc></image:image>').join('')+'</url>').join('')+'</urlset>')
fs.writeFileSync(dist+'robots.txt','User-agent: *\n'+(live?'Allow: /\nSitemap: '+site+'/sitemap.xml':'Disallow: /'))
fs.writeFileSync(dist+'404.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Page unavailable | Vittorio</title><link rel="stylesheet" href="/style.css"><section><h1>Page unavailable</h1><a class="btn" href="/exotic-cowboy-boots">Shop cowboy boots</a></section></html>')
fs.writeFileSync(dist+'_headers','/\n  Cache-Control: public, max-age=0, must-revalidate\n/*.webp\n  Cache-Control: public, max-age=604800\n/*.svg\n  Cache-Control: public, max-age=86400\n')
if(process.argv.includes('--serve'))http.createServer((req,res)=>{
 const parsed=new URL(req.url,'http://localhost')
 const dest=redirects.get(parsed.pathname.replace(/\/$/,''))
 if(dest)return res.writeHead(301,{Location:dest+parsed.search}).end()
 const f=path.resolve('dist','.'+parsed.pathname)
 if(!f.startsWith(path.resolve('dist')+'/')&&f!==path.resolve('dist'))return res.writeHead(404).end()
 const file=fs.existsSync(f)&&fs.statSync(f).isFile()?f:fs.existsSync(f+'/index.html')?f+'/index.html':'dist/404.html'
 if(file==='dist/404.html')res.statusCode=404
 res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream')
 fs.createReadStream(file).pipe(res)
}).listen(5173,'0.0.0.0',()=>console.log('http://localhost:5173'))
