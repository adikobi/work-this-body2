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

/* נגיעה מחוץ לחלון סוגרת. לפי מיקום האצבע, ולא לפי אירוע click, שלא תמיד נורה ב-iOS */
const outside=ev=>{const r=dlg.getBoundingClientRect();return ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom};
let from=null;
addEventListener('pointerdown',ev=>from=dlg.open&&!ev.target.closest('.toast')&&outside(ev)?[ev.clientX,ev.clientY]:null,true);
addEventListener('pointerup',ev=>{if(from&&outside(ev)&&Math.hypot(ev.clientX-from[0],ev.clientY-from[1])<12)setTimeout(()=>dlg.close(),60);from=null},true);

/* משוב לחיצה: כיווץ, אדווה מנקודת המגע ורטט קצר. האדווה מחוץ לכפתור, כך שהיא שורדת ציור מחדש */
addEventListener('pointerdown',ev=>{
 const b=ev.target.closest('button');if(!b||b.disabled||b.classList.contains('grip'))return;
 const r=b.getBoundingClientRect(),w=document.createElement('span'),i=document.createElement('i'),d=2*Math.hypot(r.width,r.height),s=getComputedStyle(b);
 w.className='ripple';w.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${s.borderRadius};color:${s.color}`;
 i.style.cssText=`width:${d}px;height:${d}px;left:${ev.clientX-r.left-d/2}px;top:${ev.clientY-r.top-d/2}px`;
 w.append(i);(dlg.open?dlg:document.body).append(w);setTimeout(()=>w.remove(),500);
 b.classList.add('pressed');setTimeout(()=>b.classList.remove('pressed'),140);
});
addEventListener('click',ev=>{if(ev.target.closest('button'))navigator.vibrate?.(8)},true);
const oldPick=actions.pick;
actions.pick=b=>{const id=b.dataset.val;oldPick(b);app.querySelector(`.pick[data-val="${id}"]`)?.parentNode.classList.add('just')};
