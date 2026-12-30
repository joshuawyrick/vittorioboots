// Static and interactive pages share the same visible advice and links.
export function readingFor(info,cfg){
 const p=info.p
 if(p){
  if(p.buyingNotes)return p.buyingNotes
  return cfg.reading[p.slug]||[]
 }
 return cfg.reading[info.g||info.department?.filter||info.guide?.name||(info.collection?'shop':info.url===cfg.site+'/'?'home':info.heading==='Design Custom Cowboy Boots in 3D'?'custom':'')]||[]
}
export function buyingSection(info,db,cfg,esc,link){
 const [title,body,q1,a1,q2,a2,ids=[]]=readingFor(info,cfg)
 if(!title&&!body&&!q1&&!q2&&!ids.length)return ''
 const related=ids.map(n=>db.products.find(p=>p.active&&p.number===n&&p!==info.p)).filter(Boolean)
 const entries=[[q1,a1],[q2,a2]].filter(([q,a])=>q&&a)
 const shortcuts=Object.entries(cfg.guides).filter(([path,g])=>g!==info.guide).map(([path,g])=>link(path,g.name))
 if(!(info.route==='custom'))shortcuts.push(link('custom','Design a pair'))
 return `<section class="buying"><div class="readGrid"><div><small>${info.p?'About this pair':'Vittorio / Buying guide'}</small>
 <h2>${esc(title)}</h2><p>${esc(body)}</p></div><div>${entries.map(([q,a])=>'<h3>'+esc(q)+'</h3><p>'+esc(a)+'</p>').join('')}</div></div>
 ${related.length?'<h3>Compare these boots</h3><div class="comparePairs">'+related.map(p=>link('products/'+p.slug,p.name+(p.price?' · $'+Number(p.price).toLocaleString('en-US'):''))).join('')+'</div>':''}
 <div class="readLinks">${shortcuts.join('')}</div></section>`
}
export function heelPoster(src,design,esc){
 const legend=design.heel.map((v,i)=>v+' '+design.height[i]).join(', ')
 return '<img class="heelPoster" src="'+esc(src)+'" width="1320" height="915" loading="lazy" decoding="async" alt="Vittorio cowboy boot heels, approximate heights in order — '+esc(legend)+'">'
}
