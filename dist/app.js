const $=id=>document.getElementById(id), types=['الإينوكس','الغالفانيزي'], sizes=[5,6,11], retail=[250,300,350,150,200,250], bulk=[200,250,300,100,125,150];
const metalOrder=[1,0]
const title=i=>types[Math.floor(i/3)]+' · '+sizes[i%3]+' لتر';
let cart=Array(6).fill(0),qty=Array(6).fill(1);

const localFiles=location.protocol==='file:'
function readCart(){
 try{
  const c=JSON.parse(localFiles&&window.name.startsWith('inuxCart:')?window.name.slice(9):localStorage.inuxCart)
  bill(c)
  cart=c
 }catch{cart=Array(6).fill(0)}
 $('count').textContent=bill(cart).n
}
function change(i,d){
 $('receipt')?.replaceChildren()
 cart[i]=Math.min(99999,Math.max(0,cart[i]+d))
 const value=JSON.stringify(cart)
 if(localFiles)window.name='inuxCart:'+value
 try{localStorage.inuxCart=value}catch{}
 $('count').textContent=bill(cart).n
 if($('basket'))render()
}
function openCart(){location.href='cart.html'}
readCart()
window.addEventListener('pageshow',e=>{
 if(e.persisted){
  readCart()
  if($('basket'))render()
 }
})
window.addEventListener('storage',e=>{
 if(e.key==='inuxCart'||e.key===null){readCart();if($('basket'))render()}
})
for(const dd of document.querySelectorAll('#bankInfo dd,#bankReceipt dd')){
 const number=dd.textContent
 const btn=document.createElement('button');btn.type='button';btn.textContent='نسخ'
 btn.setAttribute('aria-label','نسخ '+dd.previousElementSibling.textContent)
 btn.onclick=async()=>{
  const value=number.startsWith('EL ')?number:number.replace(/ /g,'')
  try{await navigator.clipboard.writeText(value);btn.textContent='تم النسخ'}
  catch{const range=document.createRange();range.selectNodeContents(dd.firstChild);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);btn.textContent='انسخ النص'}
  setTimeout(()=>btn.textContent='نسخ',2000)
 }
 dd.append(btn)
}
function summaryRows({n,mode,subtotal,discount,total}){
 return '<div>عدد القطع<b>'+n+'</b></div><div>ثمن '+mode+'<b>'+subtotal+' درهم</b></div>'+(discount?'<div class="saved">خصم الكمية<b>− '+discount+' درهم</b></div>':'')+'<div>التوصيل<b>مشمول</b></div><div class="finalPrice">المجموع<b>'+total+' درهم</b></div>'
}
const mediaBox=$('media')
function show(html){mediaBox.querySelector('div').innerHTML=html;mediaBox.showModal()}
function watch(){show('<video controls autoplay playsinline src="INUXLUX.mp4"></video>')}
mediaBox.onclose=()=>mediaBox.querySelector('div').replaceChildren()
document.querySelector('nav').onclick=function(){this.classList.remove('show')}
