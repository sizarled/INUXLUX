function showThanks(order){
 const bank=order.payment==='bank',b=bill(order.cart)
 $('orderId').textContent=order.id
 $('orderedItems').innerHTML=order.cart.map((q,i)=>q?'<div><b>'+title(i)+'</b><bdi>'+q+' × '+b.prices[i]+' درهم</bdi></div>':'').join('')
 $('orderSummary').innerHTML=summaryRows(b)
 $('chosenPayment').textContent=bank?'تحويل بنكي مسبق · في انتظار التحويل':'الدفع نقداً عند الاستلام'
 $('nextInstruction').textContent=bank?'حوّل '+order.total+' درهم للحساب أسفله، وكتب رقم الطلب فمرجع التحويل. غادي نتأكدو من وصول المبلغ قبل الشحن.':'خلّص '+order.total+' درهم ملي توصلك الطلبية. التوصيل داخل فالثمن.'
 $('bankReceipt').hidden=!bank
 $('thanks').hidden=false
 document.title='شكراً على طلبك | INUXLUX'
 $('thankTitle').focus({preventScroll:true})
 window.scrollTo(0,0)
}

function enterReceipt(){
 try{
  const server=$('approvedOrder')
  const order=JSON.parse(server.textContent)
  server.remove()
  if(!order||!/^IX-[A-F0-9]{12}$/.test(order.id)||bill(order.cart).total!==order.total)throw Error()
  showThanks(order)
 }catch{location.replace('cart.html')}
}
window.addEventListener('pagehide',()=>{$('thanks').hidden=true})
window.addEventListener('pageshow',e=>{if(e.persisted)location.replace('cart.html')})
enterReceipt()
