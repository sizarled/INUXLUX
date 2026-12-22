function selectType(t){
 document.querySelectorAll('.tabs button').forEach((b,i)=>{b.classList.toggle('active',metalOrder[i]===t);b.setAttribute('aria-pressed',metalOrder[i]===t)})
 $('cards').innerHTML=sizes.map((s,k)=>{let i=t*3+k;return '<article>'+viewerMarkup(i)+'<div><h3><a href="product.html?id='+i+'">غطاء '+title(i)+'</a></h3><div class="price">'+retail[i]+' درهم <small>ثمن الجملة '+bulk[i]+' درهم للقطعة</small></div><a class="btn productOpen" href="product.html?id='+i+'">المزيد من التفاصيل</a></div></article>'}).join('')
}
$('tables').innerHTML=metalOrder.map(j=>'<table><caption>'+types[j]+'</caption><tr><th>القياس</th><th>التقسيط</th><th>الجملة</th></tr>'+sizes.map((s,k)=>'<tr><td>'+s+' لتر</td><td>'+retail[j*3+k]+'</td><td>'+bulk[j*3+k]+'</td></tr>').join('')+'</table>').join('')
const pricesText=a=>metalOrder.map(j=>types[j]+' — '+sizes.map((s,k)=>s+' لتر بـ '+a[j*3+k]+' درهم').join('، ')).join('<br>')
$('questions').innerHTML=[
['ما هو الحد الأدنى لطلب الجملة؟','ابتداءً من 10 قطع، وتقدر تخلط قياسات 5 و6 و11 لتر والغالفانيزي والإينوكس فطلبية وحدة.'],
['ما هي أسعار الجملة حسب النوع والحجم؟',pricesText(bulk)],
['ما هي أسعار التقسيط والعرض الخاص؟',pricesText(retail)+'<br>من 2 حتى 9 قطع، كنخصمو 50 درهم على كل قطعة من بعد الأولى. من 10 قطع كيتطبّق ثمن الجملة بوحدو.'],
['هل السعر يشمل مصاريف الشحن والتوصيل؟','نعم، الثمن شامل الشحن والتوصيل لجميع المدن المغربية حتى لباب الدار أو المحل.'],
['كيفاش نكمّل الطلبية؟','اختار الغطاء من <a href="#shop">المنتجات</a>، حدّد الكمية واضغط على «أضف للسلة». فـ<a href="cart.html">السلة</a>، اختار طريقة الدفع وعمّر معلومات التوصيل. اضغط على «تأكيد الطلبية» واحتافظ برقم الطلب اللي غادي يبان فصفحة الشكر. الهاتف وواتساب للاستفسار فقط.']
].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')
for(let pic of [7214,4754,'Whats',7208,7212,4757,9157]){let b=document.createElement('button');b.innerHTML='<img loading="lazy" src="'+pic+'.webp" alt="تكبير صورة أغطية السخان">';b.onclick=()=>show(b.innerHTML);$('photos').append(b)}
selectType(1)
if(location.hash==='#cart'||location.hash.startsWith('#thanks-'))location.replace('cart.html')
else if(/^#product-[0-5]$/.test(location.hash))location.replace('product.html?id='+location.hash.slice(-1))
