function step(i,edit=false){let fn=edit?'change':'adjust';return '<div class="step"><button aria-label="نقص الكمية" onclick="'+fn+'('+i+',-1)">−</button><b id="'+fn+i+'">'+(edit?cart:qty)[i]+'</b><button aria-label="زيد الكمية" onclick="'+fn+'('+i+',1)">+</button></div>'}
function method(){return document.querySelector('input[name=payMethod]:checked').value}
function methodName(){return method()==='bank'?'تحويل بنكي مسبق':'الدفع نقداً عند الاستلام'}
function updatePayment(){
 $('bankInfo').hidden=method()!=='bank'
 $('payLabel').textContent=methodName()
 $('transferAmount').textContent=bill(cart).total+' درهم'
}
document.querySelectorAll('[name=payMethod]').forEach(el=>el.onchange=updatePayment)
function render(){
 const {n,prices,total,mode,discount,subtotal}=bill(cart)
 $('count').textContent=n;$('cartGrid').hidden=!n;$('emptyCart').hidden=!!n
 $('lines').innerHTML=cart.map((q,i)=>q?'<div class="itemLine"><div><a href="product.html?id='+i+'">غطاء '+title(i)+'</a><small>'+prices[i]+' درهم للقطعة</small></div>'+step(i,true)+'<div class="lineTotal">'+q*prices[i]+' درهم<button onclick="change('+i+',-cart['+i+'])" aria-label="حذف '+title(i)+'">حذف</button></div></div>':'').join('')
 $('deal').textContent=n>=10?'ثمن الجملة مفعّل تلقائياً على الطلبية كاملة · عدد القطع '+n:n===1?'زيد قطعة ثانية واستافد من خصم 50 درهم.':'وفّرتي '+discount+' درهم. باقي '+(10-n)+' باش تستافد من ثمن الجملة.'
 $('totals').innerHTML=summaryRows(bill(cart))
 updatePayment()
}
$('mobile').oninput=function(){this.setCustomValidity('')}
const checkout=$('checkout'),submit=document.querySelector('#basket .send')

let retry

render()
submit.disabled=!connected
if(!connected)$('receipt').textContent='التسجيل غير متاح حالياً. عاود المحاولة لاحقاً.'
checkout.onsubmit=async e=>{
 e.preventDefault()
 if(!connected||submit.disabled||!bill(cart).n)return
 const phone=$('mobile').value.replace(/[ ()-]/g,'').replace(/[٠-٩]/g,x=>x.charCodeAt(0)-1632).replace(/^(?:\+?212|00212)/,'0')
 if(!/^0[567]\d{8}$/.test(phone)){
  $('mobile').setCustomValidity('دخل رقم هاتف مغربي صحيح')
  $('mobile').reportValidity()
  return
 }
 const data={action:'order',payment:method(),phone,cart:cart.slice(),name:$('client').value.trim(),city:$('city').value.trim(),address:$('address').value.trim()}
 const fingerprint=JSON.stringify(data)
 if(retry?.fingerprint!==fingerprint)retry={fingerprint,key:Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')}
 const lock=busy=>{
  $('basket').querySelectorAll('button,input').forEach(el=>el.disabled=busy)
  submit.textContent=busy?'كنسجلو الطلبية…':'تأكيد الطلبية'
 }
 $('receipt').replaceChildren()
 lock(true)
 let r
 try{

  const payload={...data,key:retry.key}
  r=await (await fetch('/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})).json()
  if(r.ok!==true||!/^IX-[A-Z0-9]+$/.test(r.id)||r.total!==bill(data.cart).total)throw Error()
 }catch{
  $('receipt').textContent='ما قدرناش نأكدو التسجيل. تأكّد من الاتصال وعاود الضغط على «تأكيد الطلبية» بنفس المعلومات باش ما يتكرّرش الطلب.'
  return
 }finally{lock(false)}

 retry=null
 checkout.reset()
 document.querySelector('input[value="cash"]').checked=true
 cart.fill(0)
 change(0,0)

 location.replace('/thank-you')
}
