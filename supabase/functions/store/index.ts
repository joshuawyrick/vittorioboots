import {products,refreshCopy} from '../_shared/catalog.js'
import {customItem} from '../_shared/design.js'
import Stripe from 'npm:stripe@17.7.0'
import { createClient } from 'npm:@supabase/supabase-js@2.49.1'
const env=(k:string)=>Deno.env.get(k)||''
const db=createClient(env('SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'))
const site=env('SITE_URL')
const headers={'Access-Control-Allow-Origin':site,'Access-Control-Allow-Headers':'authorization,apikey,content-type,prefer','Access-Control-Allow-Methods':'POST,OPTIONS'}
const reply=(value:unknown,status=200)=>Response.json(value,{status,headers})
const reject=(message='Check your order details')=>reply({message},400)
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers})
 if(req.method!=='POST')return reject()
 try{
 const stripe=new Stripe(env('STRIPE_SECRET_KEY')||'unconfigured',{httpClient:Stripe.createFetchHttpClient()})
 if(req.headers.has('stripe-signature')){
 const event=await stripe.webhooks.constructEventAsync(await req.text(),req.headers.get('stripe-signature')!,env('STRIPE_WEBHOOK_SECRET'),undefined,Stripe.createSubtleCryptoProvider())
 if(event.type==='checkout.session.completed'||event.type==='checkout.session.async_payment_succeeded'){
 const s=event.data.object
 if(s.payment_status==='paid'&&s.currency==='usd'){
 const {error}=await db.from('orders').update({status:'Paid'}).eq('id',s.client_reference_id).eq('session',s.id).eq('status','Quoted').eq('total',Number(s.amount_total)/100)
 if(error)return reply({error:'Retry'},500)
 }}
 return reply({received:true})
 }
 const raw=await req.text()
 if(raw.length>20000)return reject()
 const input=JSON.parse(raw),create=input.action==='order',o=create?input.order:input
 if(!o||!/^([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/i.test(o.id)||!/^\S+@\S+\.\S+$/.test(o.email))return reject()
 let {data:row}=await db.from('orders').select('*').eq('id',o.id).maybeSingle()
 if(create&&!row){
 const customer:Record<string,string>={}
 for(const k of ['id','name','email','address','city','state','zip','country']){
 if(typeof o[k]!=='string'||!o[k].trim()||o[k].length>250)return reject()
 customer[k]=o[k].trim()
 }
 if(!Array.isArray(o.items)||!o.items.length||o.items.length>12)return reject()
 const {data}=await db.from('catalog').select('data').eq('id',1).single()
 if(data?.data?.catalogEdition===2)refreshCopy(data.data,products)
 let direct=env('DIRECT_US')==='yes'&&customer.country==='US'&&!!env('STRIPE_SECRET_KEY'),cents=0
 const items=[]
 for(const x of o.items){
 if(x.slug==="custom-pair"){direct=false;items.push(customItem(x));continue}
 const p=(data?.data?.catalogEdition===2?data.data.products:data?products:[]).find((a:{slug:string})=>a.slug===x.slug)
 if(!p?.active||!['size','width','toe','heel','shaft'].every(k=>typeof x[k]==='string'&&x[k].length>0&&x[k].length<80))return reject('Design unavailable')
 if(!p.direct||p.price<=0||p.stock<o.items.filter((a:{slug:string})=>a.slug===x.slug).length||x.notes||[x.toe,x.heel,x.shaft].some(a=>a!=='As shown')||!['Buffalo','Roughout'].includes(p.group))direct=false
 cents+=Math.round(p.price*100)
 items.push({slug:p.slug,name:p.name,size:x.size,width:x.width,toe:x.toe,heel:x.heel,shaft:x.shaft,notes:String(x.notes||'').slice(0,500)})
 }
 const {data:created,error}=await db.from('orders').insert({...customer,items,total:direct?cents/100:0,status:direct?'Quoted':'Requested'}).select().single()
 if(error)return reject('Please retry with this reference')
 row=created
 }
 if(!row||row.email!==o.email)return reject('Order not found')
 const {id,status,items,total,tracking}=row
 const result={id,status,items,total,tracking}
 if((create||input.action==='pay')&&status==='Quoted'&&total>0&&env('STRIPE_SECRET_KEY')){
 const back=site+'/track?id='+id
 const s=row.session?await stripe.checkout.sessions.retrieve(row.session):await stripe.checkout.sessions.create({mode:'payment',payment_method_types:['card'],customer_email:row.email,client_reference_id:id,success_url:back,cancel_url:back,line_items:[{price_data:{currency:'usd',unit_amount:Math.round(total*100),product_data:{name:'Vittorio · '+items.length+' pair(s) · '+id.slice(0,8)}},quantity:1}]},{idempotencyKey:id+'-'+total})
 if(!row.session){
 const {data,error}=await db.from('orders').update({session:s.id}).eq('id',id).eq('status','Quoted').eq('total',total).select()
 if(error||!data?.length)return reject('Quote changed. Please check again.')
 }
 if(s.status==='expired')return reject('Contact the workshop to renew the quote')
 return reply({...result,url:s.url})
 }
 return reply(result)
 }catch{return reject('Unable to complete the request. Please retry.')}
})
