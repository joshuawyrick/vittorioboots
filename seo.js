import {publicPath} from './urls.js'
// Used at build time and on in-app navigation. All public facts come from the catalog.
export function pageInfo(route,db,cfg){
 const list=db.products.filter(p=>p.active)
 const department=Object.hasOwn(cfg.departments,route)?cfg.departments[route]:null
 const g=db.groups.find(x=>'collections/'+x.toLowerCase()===route)
 const p=list.find(x=>'products/'+x.slug===route)
 const guide=Object.hasOwn(cfg.guides,route)?cfg.guides[route]:null
 const custom=route==='custom',home=route==='',shop=route==='shop'
 const collection=!!(department||g||shop)
 const items=department?list.filter(x=>[department.filter,'Both'].includes(x.department)):g?list.filter(x=>x.group===g):home?list.slice(0,3):shop?list:[]
 const heading=p?.name||department?.name||guide?.name||(g?g+' Cowboy Boots':shop?'Exotic Cowboy Boots':custom?'Design Custom Cowboy Boots in 3D':home?db.headline:'Vittorio')
 const title=p?.title||heading+' | Vittorio'
 const description=p?.description||department?.description||guide?.description||(custom?'Design custom cowboy boots in 3D. Choose leather, color, toe shape, heel and stitching, then request a workshop quote.':shop?'Shop exotic cowboy boots from Vittorio. Compare alligator, crocodile, rattlesnake, lizard, ostrich and buffalo leather styles.':g?'Explore '+g.toLowerCase()+' cowboy boots from Vittorio. '+items.slice(0,2).map(x=>x.name).join(' and ')+'.':"Shop handcrafted cowboy boots for men and women or design a custom pair. Explore Vittorio’s ostrich, alligator, crocodile and buffalo boots.")
 const absolute=path=>cfg.site+'/'+path
 const url=absolute(publicPath(route,cfg).split('/').map(encodeURIComponent).join('/'))
 const asset=id=>db.media?.find(m=>m.id===id)
 const image=id=>{const src=asset(id)?.src||id;return /^https:/.test(src)?src:absolute(src)}
 const cover=p?.image||guide?.image||items[0]?.image
 const lead=home||!cover?db.hero||'bench.webp':cover
 const crumbs=[['Home','']]
 if(p||department||g)crumbs.push(['Shop','shop'])
 if(p&&list.filter(x=>x.group===p.group).length>1)crumbs.push([p.group,'collections/'+encodeURIComponent(p.group.toLowerCase())])
 if(!home)crumbs.push([heading,url.slice(cfg.site.length+1)])
 const brand={'@type':'Brand',name:'Vittorio'}
 const graph=[{'@type':'Organization','@id':absolute('#store'),name:'Vittorio Handcrafted Boots',url:absolute(''),logo:absolute('Vittorio.svg')}]
 if(home)graph.push({'@type':'WebSite',name:'Vittorio Handcrafted Boots',url,publisher:{'@id':absolute('#store')}})
 if(!home)graph.push({'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:absolute(publicPath(path,cfg))}))})
 const entity={'@type':p?'Product':collection?'CollectionPage':'WebPage',url,name:heading,description,image:image(lead)}
 if(collection)entity.mainEntity={'@type':'ItemList',numberOfItems:items.length,itemListElement:items.map((x,i)=>({'@type':'ListItem',position:i+1,url:absolute(publicPath('products/'+x.slug,cfg)),name:x.name}))}
 if(p){
  Object.assign(entity,{brand,material:p.group,image:[p.image,...p.gallery||[]].map(image)})
  if(p.details)entity.additionalProperty={'@type':'PropertyValue',name:'Materials and construction',value:p.details}
  if(p.direct&&p.price)entity.offers={'@type':'Offer',url,price:p.price,priceCurrency:'USD',availability:'https://schema.org/'+(p.stock?'InStock':'OutOfStock')}
 }
 graph.push(entity)
 const index=!!(cfg.live&&(home||p||custom||guide||collection&&items.length&&(!g||items.length>1)))
 return {route,heading,description,title,index,crumbs,guide,items,p,g,department,lead,collection,url,
  alt:asset(lead)?.alt||heading,image:image(lead),schema:{'@context':'https://schema.org','@graph':graph}}
}
export function metadata(info,escape){
 const {title,description,url,image,alt,index,schema,p}=info
 const meta=(key,value)=>'<meta data-route '+(key.startsWith('og:')?'property':'name')+'="'+key+'" content="'+escape(value)+'">'
 return meta('description',description)+meta('robots',index?'index,follow,max-image-preview:large':'noindex,nofollow')+
 (index?'<link data-route rel="canonical" href="'+escape(url)+'">':'')+
 Object.entries({'og:title':title,'og:description':description,'og:type':p?'product':'website','og:site_name':'Vittorio Handcrafted Boots','og:url':url,'og:image':image,'og:image:alt':alt,'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':image,'twitter:image:alt':alt}).map(([k,v])=>meta(k,v)).join('')+
 (index||info.heading!=='Vittorio'?'<script data-route type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</'+'script>':'')
}
export function photoAttrs(sizes,src,mode){
 const size=sizes[src]
 if(!size)return ''
 const {width,height,versions}=size
 const options=Object.entries(versions).map(([w,f])=>'/'+f+' '+w+'w')
 const layout=mode==='guidePhoto'?'(max-width:780px) 90vw, 720px':mode==='photo'?'(max-width:680px) 90vw, 45vw':mode==='thumb'?'90px':'(max-width:580px) 90vw, (max-width:950px) 44vw, (max-width:1300px) 29vw, 370px'
 return ' width="'+width+'" height="'+height+'"'+(options.length?' sizes="'+layout+'" srcset="'+[...options,'/'+src+' '+width+'w'].join(', ')+'"':'')
}
