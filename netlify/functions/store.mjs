import {getStore} from '@netlify/blobs'
import {randomUUID} from 'node:crypto'
import {SCRIPT_URL,bill,html} from '../../shared.mjs'
export const config={path:['/checkout','/thank-you','/thank-you.html']}
const headers={'Cache-Control':'private, no-store','Netlify-CDN-Cache-Control':'no-store'}
const cookie=(v,age)=>'__Host-inuxOnce='+v+'; Max-Age='+age+'; Path=/; Secure; HttpOnly; SameSite=Strict'
const denied=()=>new Response(null,{status:303,headers:{...headers,Location:'/cart.html'}})
const error=status=>Response.json({ok:false},{status,headers})
export default async function handler(req){
 const url=new URL(req.url)
 const isOrder=url.pathname==='/checkout'
 try{
  const from=new URL(req.headers.get('referer')||url.origin)
  const cart=from.origin===url.origin&&/^\/cart(?:\.html)?\/?$/.test(from.pathname)
  if(!isOrder){
   const token=(req.headers.get('cookie')||'').match(/(?:^|;\s*)__Host-inuxOnce=([a-f0-9-]{36})(?:;|$)/)?.[1]
   if(!cart||!token||req.method!=='GET')return denied()
   const store=getStore({name:'checkout-receipts',consistency:'strong'})
   const record=await store.getWithMetadata(token,{type:'json'})
   if(!record||!record.etag||!record.data.expires||record.data.expires<=Date.now())return denied()
   const {modified}=await store.setJSON(token,{used:true},{onlyIfMatch:record.etag})
   if(!modified)return denied()
   await store.delete(token).catch(()=>{})
   const json=JSON.stringify(record.data).replaceAll('<','\\u003c')
   const page=html.replace('<!--CONFIRMATION-->','<script type="application/json" id="approvedOrder">'+json+'</script>')
   return new Response(page,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Set-Cookie':cookie('',0)}})
  }
  if(!cart||req.method!=='POST'||req.headers.get('origin')!==url.origin||req.headers.get('content-type')!=='application/json')return error(403)
  const raw=await req.text()
  if(raw.length>6000)return error(413)
  const p=JSON.parse(raw)
  if(p.action!=='order'||!['bank','cash'].includes(p.payment)||!bill(p.cart).n||!/^0[567]\d{8}$/.test(p.phone)||!/^[a-f0-9]{32}$/.test(p.key))return error(400)
  const store=getStore({name:'checkout-receipts',consistency:'strong'})
  const result=await fetch(SCRIPT_URL,{method:'POST',body:raw,headers:{'Content-Type':'text/plain;charset=UTF-8'},signal:AbortSignal.timeout(30000)})
  if(!result.ok)return error(502)
  const r=await result.json()
  if(r.ok!==true||typeof r.id!=='string'||!/^IX-[A-F0-9]{12}$/.test(r.id)||r.total!==bill(p.cart).total)return error(502)
  const token=randomUUID()
  await store.setJSON(token,{id:r.id,total:r.total,cart:p.cart,payment:p.payment,expires:Date.now()+90000})
  return Response.json({ok:true,id:r.id,total:r.total},{headers:{...headers,'Set-Cookie':cookie(token,90)}})
 }catch{return isOrder?error(502):denied()}
}
