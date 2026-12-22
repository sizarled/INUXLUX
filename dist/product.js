let current=-1,stars=0,serial=0
function moveToProduct(id){
 try{history.replaceState(null,'','product.html?id='+id)}catch{location.href='product.html?id='+id;return}
 route()
}
function route(){
 const id=new URLSearchParams(location.search).get('id')
 const previous=current,i=current=/^[0-5]$/.test(id)?Number(id):3,t=Math.floor(i/3)
 $('productTitle').textContent='غطاء '+title(i);document.title=$('productTitle').textContent+' | INUXLUX'
 $('description').textContent='غطاء لسخّان '+sizes[i%3]+' لتر من '+types[t]+(t?' بملمس مجلفن':' بلمسة لامعة')+'، مفتوح من الخلف وفيه باب صغير فالواجهة. اختار الزاوية وشوف الباب مفتوح أو مسدود. الصور توضيحية للنوعين.'
 $('stage').innerHTML=viewerMarkup(i)
 $('real').replaceChildren()
 for(const p of [101,102]){
  const btn=document.createElement('button'),img=new Image()
  img.src=photoURL(p);img.alt=p===101?'غطاء السخان بعد التركيب والباب مفتوح':'تفاصيل الغطاء والمدخنة وباب التحكّم';btn.append(img);btn.onclick=()=>show(btn.innerHTML);$('real').append(btn)
 }
 $('metal').innerHTML=metalOrder.map(k=>'<button aria-pressed="'+(t===k)+'" onclick="moveToProduct('+(k*3+i%3)+')">'+types[k]+'</button>').join('')
 $('litres').innerHTML=sizes.map((s,k)=>'<button aria-pressed="'+(i%3===k)+'" onclick="moveToProduct('+(t*3+k)+')">'+s+' لتر</button>').join('')
 price(previous<0?qty[i]:Number($('amount').value));$('review').reset();$('reviewOrder').removeAttribute('aria-invalid');$('feedback').textContent='';rate(0);reviews(i)
 window.scrollTo({top:0,behavior:'instant'})
}
function price(v){
 const limit=99999-cart[current]
 const q=Math.min(limit,Math.max(1,Math.floor(Number(v)||1)))
 const projected=cart.slice()
 projected[current]+=q
 const existing=bill(cart).n,b=bill(projected),whole=b.n>=10
 $('amount').max=limit
 $('amount').value=q
 $('amount').disabled=$('purchase').disabled=!limit
 $('down').disabled=q<=1
 $('up').disabled=q>=limit
 const remaining=Math.max(0,10-b.n)
 $('tierBox').className=whole?'tierBox reached':'tierBox'
 $('tier').textContent=whole?'ثمن الجملة مفعّل على جميع القطع':remaining===1?'باقي قطعة وحدة باش تستافد من ثمن الجملة':remaining===2?'باقي جوج قطع باش تستافد من ثمن الجملة':'باقي '+remaining+' قطع باش تستافد من ثمن الجملة'
 $('tierCount').textContent=whole?'✓':b.n+' / 10'
 $('tierFill').style.width=Math.min(100,b.n*10)+'%'
 $('unit').textContent=b.prices[current]+' درهم'
 $('sumLabel').textContent=existing?'مجموع السلة بعد الإضافة':'المجموع'
 const count=existing?'فالسلة '+existing+'، ومع الإضافة '+b.n+'. ':''
 $('saving').textContent=!limit?'وصلتي للحد الأقصى لهاد المنتج.':count+(whole?'التوصيل مشمول فثمن الجملة.':b.n===1?'من 2 حتى 9 قطع، خصم 50 درهم على كل قطعة من بعد الأولى.':'خصم الطلبية '+b.discount+' درهم.')
 $('pay').textContent=b.total+' درهم'
}
window.addEventListener('pageshow',()=>price($('amount').value))
window.addEventListener('storage',e=>{if(e.key==='inuxCart'||e.key===null)price($('amount').value)})
$('amount').oninput=e=>{if(e.target.value)price(e.target.value)}
$('amount').onchange=e=>price(e.target.value)
$('up').onclick=()=>price(+$('amount').value+1)
$('down').onclick=()=>price(+$('amount').value-1)
$('purchase').onclick=()=>{change(current,Number($('amount').value)||1);openCart()}
$('score').onclick=e=>{e.preventDefault();$('ratings').scrollIntoView()}
function rate(n){
 stars=n
 $('stars').innerHTML=[1,2,3,4,5].map(k=>'<button type="button" aria-label="'+k+' من 5" aria-pressed="'+(k===n)+'" class="'+(k<=n?'on':'')+'" onclick="rate('+k+')">★</button>').join('')
}
async function reviews(i){
 const s=++serial
 $('comments').replaceChildren();$('score').textContent='تقييمات المشترين'
 $('summary').textContent=connected?'كنحمّلو التقييمات…':'التقييمات غادي تظهر هنا بعد ربط المتجر بجدول Google وتأكيد التسليم.'
 $('review').querySelector(':scope > button').disabled=!connected
 if(!connected)return
 try{
  const r=await api({action:'list',product:i})
  if(s!==serial)return
  if(!r.ok)throw Error()
  $('score').textContent=r.count?'★ '+r.average.toFixed(1)+' / 5 · '+r.count+' تقييم':'ما كاين حتى تقييم منشور'
  $('summary').textContent=$('score').textContent
  for(const item of r.items){
   const el=document.createElement('div');el.className='opinion'
   for(const [tag,val] of [['b',item.name],['small','مشتري مؤكّد · '+'★'.repeat(item.stars)],['p',item.comment]]){
    const child=document.createElement(tag);child.textContent=val;el.append(child)
   }
   $('comments').append(el)
  }
 }catch{$('summary').textContent='تعذّر تحميل التقييمات. عاود فتح المنتج لاحقاً.'}
}
const reviewErrors={
 order:'رقم الطلب غير صحيح. راجع الرقم اللي بان فصفحة الشكر.',
 delivery:'تقدر تقيّم المنتج من بعد تسجيل التسليم.',
 cancelled:'هاد الطلبية ملغاة وما يمكنش تقييمها.',
 product:'هاد الغطاء بهاد النوع والقياس ما كاينش فالطلبية. اختار المنتج اللي شريتي.',
 duplicate:'سبق ليك قيّمتي هاد المنتج بنفس الطلبية.',
 busy:'الخدمة مشغولة، عاود المحاولة بعد لحظات.',
 buyer:'خدمة التقييم برقم الطلب ما تفعّلاتش بعد.'
}
function reviewMessage(message,ok=false){
 $('feedback').textContent=message
 $('feedback').className=ok?'success':''
}
$('reviewOrder').oninput=function(){
 this.removeAttribute('aria-invalid')
 $('feedback').textContent=''
}
$('review').onsubmit=async e=>{
 e.preventDefault()
 const input=$('reviewOrder'),orderId=input.value.trim().toUpperCase()
 const id=current,send=$('review').querySelector(':scope > button')
 if(!connected||send.disabled)return
 if(!/^IX-[A-F0-9]{12}$/.test(orderId)){
  input.setAttribute('aria-invalid','true')
  reviewMessage('رقم الطلب غير صحيح. خاصو يبدا بـ IX- ومن بعد 12 حرف أو رقم، بحال IX-12AB34CD56EF.')
  input.focus()
  return
 }
 input.value=orderId
 if(!stars){reviewMessage('اختار عدد النجوم.');return}
 const version=serial
 send.disabled=true
 reviewMessage('جاري التحقق من رقم الطلب…',true)
 try{
  const r=await api({action:'review',product:id,stars,orderId,name:$('alias').value.trim(),comment:$('comment').value.trim()})
  if(id!==current||version!==serial)return
  if(r.ok===true){
   $('review').reset();rate(0)
   input.removeAttribute('aria-invalid')
   reviewMessage('شكراً! تأكدنا من الطلبية، والتقييم غادي يبان بعد المراجعة.',true)
  }else{
   reviewMessage(reviewErrors[r.error]||'راجع المعلومات وعاود المحاولة.')
   if(r.error==='order'){input.setAttribute('aria-invalid','true');input.focus()}
  }
 }catch{if(id===current&&version===serial)reviewMessage('تعذّر التحقق من الطلبية. تأكد من الاتصال وعاود المحاولة.')}
 finally{if(version===serial)send.disabled=false}
}
route()
