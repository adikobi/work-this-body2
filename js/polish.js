/* הודעה קצרה עם אפשרות ביטול. בתוך חלון פתוח היא חייבת לשבת בתוכו */
let toastTimer;
function toast(msg,label,fn){
 document.querySelector('.toast')?.remove();clearTimeout(toastTimer);
 const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=msg;
 if(fn){const b=document.createElement('button');b.textContent=label;b.onclick=ev=>{ev.stopPropagation();t.remove();fn()};t.append(b)}
 (dlg.open?dlg:document.body).append(t);
 toastTimer=setTimeout(()=>t.remove(),fn?6000:2200);
}
/* בחלון ההסבר: נגיעה בכל מקום סוגרת (גלילה לא נחשבת נגיעה) */
dlg.addEventListener('click',()=>{if(dlg.dataset.kind==='info')dlg.close()});
/* ידית בראש החלון: גרירה למטה סוגרת */
const addGrab=()=>{if(dlg.firstElementChild&&!dlg.querySelector('.grab'))dlg.insertAdjacentHTML('afterbegin','<div class="grab" aria-hidden="true"></div>')};
new MutationObserver(addGrab).observe(dlg,{childList:true});
dlg.addEventListener('pointerdown',ev=>{
 if(!ev.target.closest('.grab'))return;
 const y=ev.clientY;let d=0;dlg.style.transition='none';
 const drag=e=>{d=Math.max(0,e.clientY-y);dlg.style.translate=`0 ${d}px`};
 const end=()=>{removeEventListener('pointermove',drag);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);dlg.style.transition=dlg.style.translate='';if(d>90)dlg.close()};
 addEventListener('pointermove',drag);addEventListener('pointerup',end);addEventListener('pointercancel',end);
});
