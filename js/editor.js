/* עורך אימון: טיוטה אחת, שמירה רק בלחיצה על שמירה */
let Ed=null;
const snap=()=>JSON.stringify([Ed.name,Ed.ids,Ed.secs,Ed.sets,Ed.rest,Ed.color]);
const secOf=id=>Ed.secs[id]||byId(id).sec;

function openEditor(i,ids){
 const p=i===null?{name:'',ids}:plans[i];
 Ed={i,name:p.name,ids:[...p.ids],secs:{...p.secs},sets:p.sets||rounds,rest:p.rest||rest,color:p.color??(i===null?plans.length:i)%3,view:'list',q:'',cat:'all'};
 Ed.orig=i===null?'':snap();
 showEditor();
}
function showEditor(){
 dlg.onclose=null;dlg.dataset.kind='editor';Ed.done=false;
 renderEditor();
 if(!dlg.open)dlg.showModal();
 dlg.scrollTop=0;
}
const total=()=>`${Ed.ids.length} תרגילים, ${Math.max(1,Math.round(Ed.ids.reduce((a,id)=>a+secOf(id)+Ed.rest,0)*Ed.sets/60))} דק׳`;
const opt=(key,list)=>list.map(n=>`<button data-act="edSet" data-key="${key}" data-val="${n}" aria-pressed="${Ed[key]===n}">${n}</button>`).join('');

function renderEditor(){
 const y=dlg.scrollTop;
 if(Ed.view==='add'){
  dlg.innerHTML=`<h2>הוספת תרגילים</h2><input id="esearch" type="search" placeholder="חיפוש לפי שם או שריר" value="${esc(Ed.q)}">
  <div class="chips">${[['all','הכול'],...Object.entries(CATS)].map(([v,t])=>`<button data-act="edCat" data-val="${v}" aria-pressed="${Ed.cat===v}">${t}</button>`).join('')}</div>
  <ul class="rows" id="found"></ul><footer><button class="go" data-act="edBack">סיום (${Ed.ids.length})</button></footer>`;
  found();
 }else dlg.innerHTML=`<h2>${Ed.i===null?'אימון חדש':'עריכת אימון'}</h2>
  <input id="ename" maxlength="30" placeholder="שם האימון" aria-label="שם האימון" value="${esc(Ed.name)}">
  <div class="swatches" role="group" aria-label="צבע">${[0,1,2].map(n=>`<button class="c${n}" data-act="edSet" data-key="color" data-val="${n}" aria-pressed="${Ed.color===n}" aria-label="צבע ${n+1}"></button>`).join('')}</div>
  <div class="seg"><span>סטים לתרגיל</span>${opt('sets',[1,2,3,4])}</div>
  <div class="seg"><span>מנוחה (שנ׳)</span>${opt('rest',[5,10,20,30])}</div>
  <h3>${total()}</h3>
  <p class="drag-hint">לשינוי הסדר: גררו את הידית, או לחצו לחיצה ארוכה על תרגיל</p>
  <ul class="rows" id="list">${Ed.ids.map((id,n)=>{const e=byId(id);return `<li data-n="${n}">
   <button class="grip" aria-label="שינוי סדר: ${e.name}. גררו, או השתמשו בחיצים">⠿</button>${fig(e)}
   <div class="grow"><b>${e.name}</b><span class="step"><button data-act="edSec" data-val="${id}" data-d="-10" aria-label="פחות זמן">−</button><output>${secOf(id)} שנ׳</output><button data-act="edSec" data-val="${id}" data-d="10" aria-label="יותר זמן">+</button></span></div>
   <button class="x" data-act="edDrop" data-val="${n}" aria-label="הסרת ${e.name}">×</button></li>`}).join('')}</ul>
  <button class="wide add-row" data-act="edAdd">+ הוספת תרגילים</button>
  ${Ed.i===null?'':`<div class="tools"><button data-act="edDup">שכפול</button>${Ed.i?'<button data-act="edTop">העברה לראש</button>':''}<button class="danger" data-act="edDel">מחיקה</button></div>`}
  <footer><button class="why" data-act="edCancel">ביטול</button><button class="go" data-act="edSave" ${Ed.ids.length?'':'disabled'}>שמירה</button></footer>`;
 dlg.scrollTop=y;
}
function found(){
 const l=EXERCISES.filter(e=>(Ed.cat==='all'||e.cat===Ed.cat)&&(e.name+e.muscles).includes(Ed.q.trim()));
 dlg.querySelector('#found').innerHTML=l.map(e=>{const n=Ed.ids.indexOf(e.id)+1;return `<li><button class="choose" data-act="edToggle" data-val="${e.id}" aria-pressed="${!!n}">${fig(e)}<span class="grow"><b>${e.name}</b><small>${e.muscles}</small></span><span class="mark">${n||'+'}</span></button></li>`}).join('')||'<li>לא נמצאו תרגילים. נסו מילה אחרת.</li>';
}
const draftPlan=()=>({name:Ed.name.trim()||'האימון שלי',ids:[...Ed.ids],secs:{...Ed.secs},sets:Ed.sets,rest:Ed.rest,color:Ed.color});
function commit(msg){store();Ed.done=true;reset();dlg.close();home();toast(msg)}
const move=(from,to)=>{if(to<0||to>=Ed.ids.length)return;Ed.ids.splice(to,0,...Ed.ids.splice(from,1));renderEditor()};

Object.assign(actions,{
 edit:b=>openEditor(+b.dataset.val),
 ask:()=>openEditor(null,[...picked]),
 edSet:b=>{Ed[b.dataset.key]=+b.dataset.val;renderEditor()},
 edSec:b=>{const id=b.dataset.val;Ed.secs[id]=Math.min(180,Math.max(10,secOf(id)+ +b.dataset.d));renderEditor()},
 edDrop:b=>{const n=+b.dataset.val,[id]=Ed.ids.splice(n,1),d=Ed;renderEditor();toast('התרגיל הוסר','ביטול',()=>{if(Ed===d&&dlg.open){d.ids.splice(n,0,id);d.view='list';renderEditor()}})},
 edAdd:()=>{Ed.view='add';renderEditor();dlg.scrollTop=0},
 edBack:()=>{Ed.view='list';renderEditor()},
 edCat:b=>{Ed.cat=b.dataset.val;const x=dlg.querySelector('.chips').scrollLeft;renderEditor();dlg.querySelector('.chips').scrollLeft=x},
 edToggle:b=>{const id=b.dataset.val;Ed.ids=Ed.ids.includes(id)?Ed.ids.filter(x=>x!==id):[...Ed.ids,id];found();dlg.querySelector('[data-act=edBack]').textContent=`סיום (${Ed.ids.length})`},
 edSave:()=>{Ed.i===null?plans.unshift(draftPlan()):plans[Ed.i]=draftPlan();commit('האימון נשמר')},
 edDup:()=>{const p=draftPlan();p.name=(p.name+' (עותק)').slice(0,30);plans.splice(Ed.i+1,0,p);commit('נוצר עותק')},
 edTop:()=>{plans.splice(Ed.i,1);plans.unshift(draftPlan());commit('הועבר לראש הרשימה')},
 edDel:()=>{const i=Ed.i,[old]=plans.splice(i,1);store();Ed.done=true;dlg.close();home();toast('האימון נמחק','ביטול',()=>{plans.splice(i,0,old);store();home()})},
 edCancel:()=>{Ed.done=true;dlg.close()}
});
dlg.addEventListener('input',ev=>{
 if(ev.target.id==='ename')Ed.name=ev.target.value;
 if(ev.target.id==='esearch'){Ed.q=ev.target.value;found()}
});
/* סגירה בטעות לא מאבדת את הטיוטה */
dlg.addEventListener('close',()=>{
 if(dlg.open||dlg.dataset.kind!=='editor'||!Ed||Ed.done||snap()===Ed.orig)return;
 const d=Ed;toast('השינויים לא נשמרו','חזרה לעריכה',()=>{Ed=d;d.view='list';showEditor()});
});
/* גרירה לשינוי סדר: מהידית מיד, או בלחיצה ארוכה על השורה. השורה עוקבת אחרי האצבע והשכנות מפנות מקום */
let dragging=false;
dlg.addEventListener('touchmove',ev=>{if(dragging)ev.preventDefault()},{passive:false});
dlg.addEventListener('contextmenu',ev=>{if(ev.target.closest('#list'))ev.preventDefault()});
dlg.addEventListener('pointerdown',ev=>{
 const li=ev.target.closest('#list li'),grip=ev.target.closest('.grip');
 if(!li||dragging||ev.button||(!grip&&ev.target.closest('button')))return;
 const ul=li.parentNode,x0=ev.clientX,y0=ev.clientY;
 let y=y0,top0,scroll0,timer,frame;
 const place=()=>li.style.translate=`0 ${y-y0+dlg.scrollTop-scroll0-(li.offsetTop-top0)}px`;
 const swap=()=>{
  const mid=li.getBoundingClientRect().top+li.offsetHeight/2;
  for(const [n,up] of [[li.previousElementSibling,true],[li.nextElementSibling,false]]){
   if(!n)continue;const r=n.getBoundingClientRect(),m=r.top+r.height/2;
   if(up?mid<m:mid>m){ul.insertBefore(n,up?li.nextSibling:li);n.animate([{translate:`0 ${r.top-n.getBoundingClientRect().top}px`},{translate:'0 0'}],{duration:180,easing:'ease-out'});navigator.vibrate?.(6);place();break}
  }
 };
 const auto=()=>{const r=dlg.getBoundingClientRect(),v=y<r.top+90?-(r.top+90-y)/8:y>r.bottom-130?(y-r.bottom+130)/8:0;if(v){dlg.scrollTop+=v;place();swap()}frame=requestAnimationFrame(auto)};
 const lift=()=>{dragging=true;top0=li.offsetTop;scroll0=dlg.scrollTop;li.classList.add('drag');ul.classList.add('sorting');navigator.vibrate?.(18);frame=requestAnimationFrame(auto)};
 const over=e=>{y=e.clientY;if(dragging){place();swap()}else if(Math.hypot(e.clientX-x0,y-y0)>8)end()};
 const end=()=>{
  clearTimeout(timer);cancelAnimationFrame(frame);removeEventListener('pointermove',over);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);
  if(!dragging)return;dragging=false;
  const a=li.animate([{translate:li.style.translate},{translate:'0 0'}],{duration:160,easing:'ease-out'});li.style.translate='';
  li.classList.remove('drag');ul.classList.remove('sorting');
  a.onfinish=()=>{if(!ul.isConnected)return;Ed.ids=[...ul.children].map(c=>Ed.ids[c.dataset.n]);renderEditor()};
 };
 addEventListener('pointermove',over);addEventListener('pointerup',end);addEventListener('pointercancel',end);
 if(grip){ev.preventDefault();lift()}else timer=setTimeout(lift,350);
});
dlg.addEventListener('keydown',ev=>{
 const grip=ev.target.closest('.grip'),d={ArrowUp:-1,ArrowDown:1}[ev.key];if(!grip||!d)return;
 ev.preventDefault();const n=+grip.closest('li').dataset.n;move(n,n+d);
 dlg.querySelectorAll('.grip')[Math.min(Ed.ids.length-1,Math.max(0,n+d))].focus();
});
