function photoURL(p){return p+'.webp'}
function poster(p){
 show('<img class="poster" onclick="this.classList.toggle(\'magnified\')" src="'+photoURL(p)+'" alt="'+(p===777?'مقارنة القياسات':'غطاء '+Math.floor(p/100)+' لتر من جميع الجوانب')+'">')
}
const angles=['مائل','أمام','يمين','يسار','خلف']
function viewerMarkup(i){
 const size=sizes[i%3]
 return `<section class="shots" data-size="${size}" data-view="0" data-open="0" style="--shot:url('${photoURL(size*100)}')" aria-label="صور ${title(i)}">
 <div class="frame"><button class="focusShot" aria-label="تكبير الصورة" onclick="show(this.closest('.shots').outerHTML)"></button>
 <button class="allShots" onclick="const s=this.closest('.shots');poster(s.dataset.size*100+Number(s.dataset.open))">كل الزوايا</button>
 <button class="door" aria-pressed="false" onclick="changeShot(this)">فتح الباب</button></div>
 <div class="views">${angles.map((a,j)=>`<button aria-pressed="${j===0}" onclick="changeShot(this,${j})">${a}</button>`).join('')}</div></section>`
}
function changeShot(btn,view){
 const s=btn.closest('.shots')
 if(view===undefined){
  const open=1-Number(s.dataset.open)
  s.dataset.open=open
  s.style.setProperty('--shot','url("'+photoURL(s.dataset.size*100+open)+'")')
  btn.textContent=open?'إغلاق الباب':'فتح الباب'
  btn.setAttribute('aria-pressed',String(!!open))
 }else{
  s.dataset.view=view
  s.querySelectorAll('.views button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===view)))
 }
}
