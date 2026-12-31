/* בוחר צבעים לפיתוח. בסיום: "העתקה", מדביקים ב-:root שב-style.css ומוחקים את הקובץ */
(()=>{
const NAMES={bg:'רקע',card:'כרטיסים',ink:'טקסט',mute:'טקסט משני',line:'קווים',moon:'צבע ראשי',lilac:'אימון מוכן 2',rest:'מנוחה',end:'5 שניות אחרונות',hot:'שריר עובד'};
const root=document.documentElement,base=getComputedStyle(root),def={};
for(const k in NAMES)def[k]=base.getPropertyValue('--'+k).trim().slice(0,7);
let val={};
try{val=JSON.parse(localStorage.getItem('wtb-colors'))||{}}catch(e){}
const set=(k,v)=>root.style.setProperty('--'+k,k==='line'?v+'33':v);
const save=()=>{try{localStorage.setItem('wtb-colors',JSON.stringify(val))}catch(e){}};
for(const k in val)set(k,val[k]);

const open=document.createElement('button'),box=document.createElement('div');
open.textContent='🎨';open.ariaLabel='בוחר צבעים';
open.style.cssText='position:fixed;left:0;top:45%;z-index:20;width:44px;border-radius:0 14px 14px 0;background:#8886';
box.hidden=true;
box.style.cssText='position:fixed;left:8px;top:8px;z-index:21;max-height:92dvh;overflow:auto;width:230px;padding:12px;border-radius:16px;background:#fff;color:#111;box-shadow:0 8px 30px #000a;font-size:.95rem';
const draw=()=>box.innerHTML=Object.entries(NAMES).map(([k,n])=>`<label style="display:flex;justify-content:space-between;align-items:center;min-height:40px">${n}<input type="color" data-k="${k}" value="${val[k]||def[k]}" style="width:52px;height:34px;min-height:0;margin:0;padding:0"></label>`).join('')+['העתקה','איפוס','סגירה'].map(t=>`<button data-c="${t}" style="text-decoration:underline;margin-inline-end:14px">${t}</button>`).join('');
box.oninput=e=>{const k=e.target.dataset.k;val[k]=e.target.value;set(k,val[k]);save()};
box.onclick=e=>{
 const c=e.target.dataset.c;
 if(c==='סגירה')box.hidden=true;
 if(c==='איפוס'){for(const k in NAMES)root.style.removeProperty('--'+k);val={};save();draw()}
 if(c==='העתקה'){const css=Object.keys(NAMES).map(k=>`--${k}:${val[k]||def[k]}${k==='line'?'33':''};`).join('');navigator.clipboard.writeText(css).then(()=>e.target.textContent='הועתק ✓').catch(()=>prompt('העתיקו:',css))}
};
open.onclick=()=>{draw();box.hidden=!box.hidden};
document.body.append(open,box);
})();
