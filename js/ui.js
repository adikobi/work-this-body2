/* עיצוב חדש: נטען אחרי app.js ומחליף את מסך הבית */

const day=d=>d.toLocaleDateString('en-CA');
function week(){
 const done=read('wtb-days')||[],now=new Date();
 return `<div class="week">${[...'אבגדהוש'].map((l,i)=>{const d=new Date(now);d.setDate(d.getDate()-now.getDay()+i);
  return `<div class="${done.includes(day(d))?'did':''} ${i===now.getDay()?'today':''}">${l}<b>${d.getDate()}</b></div>`}).join('')}</div>`;
}
const minutes=p=>Math.max(1,Math.round(p.ids.reduce((a,id)=>a+(p.secs?.[id]||byId(id).sec)+(p.rest||rest),0)*(p.sets||rounds)/60));
const row=(p,i)=>`<div class="plan c${p.color??i%3}"><button class="name" data-act="plan" data-val="${i}"><strong>${esc(p.name)}</strong><span>${p.ids.length} תרגילים, ${minutes(p)} דק׳</span></button>
 <button class="edit" data-act="edit" data-val="${i}" aria-label="עריכה">${pencil}</button><button class="play" data-act="plan" data-val="${i}" aria-label="התחלה">${I.play}</button></div>`;

const card=e=>{const n=picked.indexOf(e.id)+1;return `<article class="ex ${n?'on':''}"><button class="pick" data-act="pick" data-val="${e.id}" aria-pressed="${!!n}">${fig(e)}<span class="add">${n||'+'}</span><strong>${e.name}</strong><small>${e.muscles}, ${e.sec} שנ׳</small></button><button class="why" data-act="info" data-val="${e.id}">איך עושים?</button></article>`};
function home(){
 stop();
 const x=app.querySelector('.filters .chips')?.scrollLeft;
 const list=EXERCISES.filter(e=>['surface','level','cat'].every(k=>filter[k]==='all'||String(e[k])===filter[k]));
 const groups=Object.entries(CATS).map(([c,t])=>{const l=list.filter(e=>e.cat===c);return l.length?`<h3>${t}</h3><div class="grid">${l.map(card).join('')}</div>`:''}).join('');
 app.innerHTML=`
 <div class="layout"><aside><header><img src="icons/logo.png" alt="" onerror="this.remove()"><h1 dir="ltr">work that body</h1><button data-act="settings">הגדרות</button></header>${week()}<h2>האימונים שלי</h2><div class="plans">${plans.map(row).join('')}</div></aside>
 <section><h2>${editing!==null?'עריכת '+esc(draft):'בניית אימון'}</h2>
 <div class="filters"><button data-act="more" aria-pressed="${filter.surface!=='all'||filter.level!=='all'}">סינון</button>${chips('cat',[['all','הכול'],...Object.entries(CATS)])}</div>
 ${groups||'<p>אין תרגילים בסינון הזה. נסו לשנות אותו.</p>'}</section></div>`+
 (picked.length?`<div class="bar"><button class="why" data-act="clear">ניקוי</button><button class="why" data-act="ask">שמירה</button><button class="go" data-act="start">${I.play}התחלה (${picked.length})</button></div>`:'');
 if(x)app.querySelector('.filters .chips').scrollLeft=x;
}

const moreView=()=>{dlg.innerHTML=`<h2>סינון</h2><h3>ציוד</h3>${chips('surface',[['all','הכול'],['none','בלי שטיח'],['mat','שטיח'],['step','מדרגה']])}<h3>רמה</h3>${chips('level',[['all','הכול'],...Object.entries(LEVELS)])}<button class="go" data-act="close">הצגה</button>`};
const settingsView=()=>{dlg.innerHTML=`<h2>אימון</h2>${seg('מנוחה (שנ׳)','rest',[5,10,20,30],rest)}${seg('סטים לכל תרגיל','rounds',[1,2,3],rounds)}${Settings.html()}`};
const open=view=>{dlg.onclose=null;dlg.dataset.kind='';view();if(!dlg.open)dlg.showModal()};
const {filter:oldFilter}=actions;
Object.assign(actions,{
 home:()=>home(),stop:()=>home(),
 more:()=>open(moreView),
 filter:b=>{oldFilter(b);if(dlg.open)moreView()},
 settings:()=>open(settingsView),
 num:b=>{b.dataset.key==='rest'?rest=+b.dataset.val:rounds=+b.dataset.val;home();settingsView()},
 theme:b=>{Settings.mode(b.dataset.val);settingsView()},
 resetColors:()=>{Settings.reset();settingsView()}
});
const oldFinish=finish;
finish=()=>{if(run.done){const d=new Set(read('wtb-days'));d.add(day(new Date()));try{localStorage.setItem('wtb-days',JSON.stringify([...d].slice(-60)))}catch(e){}}oldFinish()};
home();

/* לחיצה מחוץ לחלון סוגרת אותו */
const outside=ev=>{const r=dlg.getBoundingClientRect();return ev.target===dlg&&(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)};
let downOutside=false;
dlg.addEventListener('pointerdown',ev=>downOutside=outside(ev));
dlg.addEventListener('click',ev=>{if(downOutside&&outside(ev))dlg.close()});
