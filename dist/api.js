const connected=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(SCRIPT_URL)
async function api(data){
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),30000)
 try{
 const get=data.action==='list'
 const result=await fetch(SCRIPT_URL+(get?'?product='+data.product:''),{signal:stop.signal,cache:'no-store',credentials:'omit',...(get?{}:{method:'POST',body:JSON.stringify(data),headers:{'Content-Type':'text/plain;charset=UTF-8'}})})
 if(!result.ok)throw Error('network')
 return await result.json()
 }finally{clearTimeout(timer)}
}
