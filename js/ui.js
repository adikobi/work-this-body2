/* עיצוב חדש: נטען אחרי app.js ומחליף את מסך הבית */
let tab='home';
/* פעם אחת: מחיקת צבעים ששמורים מהעיצוב הכהה */
try{if(!localStorage.getItem('wtb-light')){Settings.reset();localStorage.setItem('wtb-light','1')}}catch(e){}

const day=d=>d.toLocaleDateString('en-CA');
function week(){
 const done=read('wtb-days')||[],now=new Date();
 return `<div class="week">${[...'אבגדהוש'].map((l,i)=>{const d=new Date(now);d.setDate(d.getDate()-now.getDay()+i);
  return `<div class="${done.includes(day(d))?'did':''} ${i===now.getDay()?'today':''}">${l}<b>${d.getDate()}</b></div>`}).join('')}</div>`;
}
const minutes=ids=>Math.max(1,Math.round(ids.reduce((a,id)=>a+byId(id).sec+rest,0)*rounds/60));
const row=(p,i)=>`<div class="plan c${i%3}"><button class="name" data-act="plan" data-val="${i}"><strong>${esc(p.name)}</strong><span>${p.ids.length} תרגילים, ${minutes(p.ids)} דק׳</span></button>
 <button class="edit" data-act="edit" data-val="${i}" aria-label="עריכה">${pencil}</button><button class="play" data-act="plan" data-val="${i}" aria-label="התחלה">${I.play}</button></div>`;

function homeView(){
 return `<header><h1>בואו נזוז</h1><p>בחרו אימון והתחילו</p></header>${week()}
 <h2>האימונים שלי</h2>${plans.map(row).join('')}<button class="wide" data-act="tab" data-val="lib">+ אימון חדש</button>`;
}
function libView(){
 const list=EXERCISES.filter(e=>['surface','level','cat'].every(k=>filter[k]==='all'||String(e[k])===filter[k]));
 const on=filter.surface!=='all'||filter.level!=='all';
 return `<h1>${editing!==null?'עריכת '+esc(draft):'תרגילים'}</h1>
 <div class="filters"><button data-act="more" aria-pressed="${on}">סינון</button>${chips('cat',[['all','הכול'],...Object.entries(CATS)])}</div>
 ${list.map(e=>{const n=picked.indexOf(e.id)+1;return `<article class="ex ${n?'on':''}"><button class="open" data-act="info" data-val="${e.id}">${fig(e)}<span><strong>${e.name}</strong><small>${e.muscles}</small></span></button>
 <button class="add" data-act="pick" data-val="${e.id}" aria-pressed="${!!n}" aria-label="בחירת ${e.name}">${n||'+'}</button></article>`}).join('')||'<p>אין תרגילים בסינון הזה. נסו לשנות אותו.</p>'}`;
}
function home(){
 stop();
 const x=app.querySelector('.filters .chips')?.scrollLeft;
 const nav=(v,t)=>`<button data-act="tab" data-val="${v}" ${tab===v?'aria-current="page"':''}>${t}</button>`;
 app.innerHTML=(tab==='home'?homeView():libView())+
 (picked.length?`<div class="bar"><button class="why" data-act="clear">ניקוי</button><button class="why" data-act="ask">שמירה</button><button class="go" data-act="start">${I.play}התחלה (${picked.length})</button></div>`:'')+
 `<nav class="nav">${nav('home','בית')}${nav('lib','תרגילים')}<button data-act="settings">הגדרות</button></nav>`;
 if(x)app.querySelector('.filters .chips').scrollLeft=x;
}

const moreView=()=>{dlg.innerHTML=`<h2>סינון</h2><h3>ציוד</h3>${chips('surface',[['all','הכול'],['none','בלי שטיח'],['mat','שטיח'],['step','מדרגה']])}<h3>רמה</h3>${chips('level',[['all','הכול'],...Object.entries(LEVELS)])}<button class="go" data-act="close">הצגה</button>`};
const settingsView=()=>{dlg.innerHTML=`<h2>אימון</h2>${seg('מנוחה (שנ׳)','rest',[5,10,20,30],rest)}${seg('סבבים','rounds',[1,2,3],rounds)}${Settings.html()}`};
const open=view=>{dlg.onclose=null;view();if(!dlg.open)dlg.showModal()};
const {filter:oldFilter,addEx:oldAdd,save:oldSave}=actions;
Object.assign(actions,{
 home:()=>{tab='home';home()},stop:()=>home(),
 tab:b=>{tab=b.dataset.val;home();scrollTo(0,0)},
 more:()=>open(moreView),
 filter:b=>{oldFilter(b);if(dlg.open)moreView()},
 settings:()=>open(settingsView),
 num:b=>{b.dataset.key==='rest'?rest=+b.dataset.val:rounds=+b.dataset.val;home();settingsView()},
 resetColors:()=>{Settings.reset();settingsView()},
 addEx:()=>{tab='lib';oldAdd()},
 save:()=>{tab='home';oldSave()}
});
const oldFinish=finish;
finish=()=>{if(run.done){const d=new Set(read('wtb-days'));d.add(day(new Date()));try{localStorage.setItem('wtb-days',JSON.stringify([...d].slice(-60)))}catch(e){}}oldFinish()};
home();
