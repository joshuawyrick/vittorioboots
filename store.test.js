import fs from 'node:fs'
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
 assert.equal(config.catalog.products.length,12)
 for(const p of config.catalog.products){
 const html=read('products/'+p.slug+'/index.html')
 assert.ok(html.includes('alt="'+p.name.replaceAll('&','&amp;')))
 assert.ok(read(p.image));assert.match(html,/noindex/)
 run("go('products/"+p.slug+"')");assert.ok(nodes['#view'].innerHTML.includes('Add to cart'))
 }
 assert.equal(read('sitemap.xml').match(/<image:loc>/g).length,12)
})
test('custom pair through request, payment record and tracking',async()=>{
 run("go('custom')")
 await submit('pair',{slug:'black-buffalo',size:'11',width:'D',toe:'Round',heel:'Roper',shaft:'Classic calf'})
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
 assert.equal(run("usage('0.webp').length"),1)
 await submit('asset',{name:'Black Croc Side.webp',alt:'Side <view>',tags:'Black',caption:'Close up'},'0.webp')
 assert.equal(run("media('0.webp').name"),'black-croc-side.webp')
 run("go('products/black-crocodile')")
 assert.match(nodes['#view'].innerHTML,/Side &lt;view&gt;/)
 run("go('admin');$('#find').value='black-croc-side';$('#find').oninput()")
 assert.match(nodes['#files'].innerHTML,/black-croc-side/)
})
test('render every dashboard panel and editor',()=>{
 run("for(const t of tabs){tab=t;admin()} edit('black-buffalo');asset('1.webp');manage(orders[0].id)")
})
