const app=document.getElementById('app'),dlg=document.getElementById('info'),byId=id=>EXERCISES.find(e=>e.id===id);
let filter={surface:'all',cat:'all',level:'all'},picked=[],rest=10,rounds=1,run=null,timer,raf,lock;

const ic=d=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I={play:ic('M8 5v14l11-7z'),pause:ic('M7 5h4v14H7zM13 5h4v14h-4z'),next:ic('M18 5v14l-10-7zM4 5h3v14H4z'),stop:ic('M6 6h12v12H6z'),
 sound:ic('M4 9v6h4l5 5V4L8 9zM16 8v8a4 4 0 0 0 0-8z'),mute:ic('M4 9v6h4l5 5V4L8 9zM15 9l6 6-1.500 1.500-6-6zM19.500 7.500 21 9l-6 6-1.500-1.500z')};
const btn=(act,icon,label,cls='')=>`<button class="round ${cls}" data-act="${act}" aria-label="${label}" title="${label}">${icon}</button>`;

/* סימון רמה: 1 עד 3 פסים */
const bars=l=>`<span class="bars" aria-hidden="true">${[1,2,3].map(n=>`<i class="${n<=l?'f':''}"></i>`).join('')}</span>`;
const level=e=>`<span class="lvl">${bars(e.level)}${LEVELS[e.level]}</span>`;

/* אימונים: רשימה אחת, אפשר לערוך, לסדר ולמחוק */
let plans=[],editing=null,draft='',ed=null;
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){}};
const initPlans=()=>{plans=(read('wtb-plans2')||[...(read('wtb-plans')||[]),...PLANS]).map(p=>({name:p.name,ids:p.ids.map(i=>byId(i)?i:REPLACED[i]).filter(i=>i&&byId(i))})).filter(p=>p.ids.length);
 /* הוספה חד-פעמית של אימון הישיבה למי שכבר שמר אימונים */
 if(!read('wtb-seated')){const s=PLANS.at(-1);if(!plans.some(p=>p.name===s.name)){plans.push({name:s.name,ids:[...s.ids]});store()}try{localStorage.setItem('wtb-seated','1')}catch(e){}}};
const store=()=>{try{localStorage.setItem('wtb-plans2',JSON.stringify(plans))}catch(e){alert('לא ניתן לשמור בדפדפן הזה')}};
const esc=s=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const pencil=ic('M4 17v3h3L18 9l-3-3zM19.5 7.5 21 6l-3-3-1.5 1.5z');
const plan=(p,i)=>`<div class="plan c${i%3}"><button data-act="plan" data-val="${i}"><strong>${esc(p.name)}</strong><span>${p.ids.length} תרגילים</span></button><button class="edit" data-act="edit" data-val="${i}" aria-label="עריכת ${esc(p.name)}">${pencil}</button></div>`;
function editor(){
 const mini=(act,v,t,label,off)=>`<button class="mini" data-act="${act}" data-val="${v}" aria-label="${label}" ${off?'disabled':''}>${t}</button>`;
 dlg.onclose=null;
 dlg.innerHTML=`<h2>עריכת אימון</h2><input id="pname" maxlength="30" value="${esc(ed.name)}">
 <div class="row">מיקום בשורה<span>${mini('move',-1,'→','הזזה להתחלה',ed.i===0)}${mini('move',1,'←','הזזה לסוף',ed.i===plans.length-1)}</span></div>
 ${ed.ids.map((id,n)=>`<div class="row"><span class="grow">${n+1}. ${byId(id).name}</span>${mini('up',n,'↑','למעלה',!n)}${mini('down',n,'↓','למטה',n===ed.ids.length-1)}${mini('drop',n,'×','הסרה',ed.ids.length===1)}</div>`).join('')}
 <button class="why" data-act="addEx">הוספת תרגילים</button><button class="go" data-act="update">שמירה</button><button class="why danger" data-act="del">מחיקת האימון</button><button class="why" data-act="close">ביטול</button>`;
 if(!dlg.open)dlg.showModal();
}
const swap=(a,i,j)=>[a[i],a[j]]=[a[j],a[i]];
function askSave(){
 dlg.onclose=null;
 dlg.innerHTML=`<h2>שמירת אימון</h2><input id="pname" maxlength="30" placeholder="שם האימון" value="${esc(draft)}"><button class="go" data-act="save">שמירה</button><button class="why" data-act="close">ביטול</button>`;
 dlg.showModal();
}
const reset=()=>{picked=[];editing=null;draft=''};

/* דמות */
const pose=s=>s.split(' ').map(p=>p.split(',').map(Number));
function body(e,p){
 if(e.face)return faceBody(p);
 const L=(a,b,k)=>`<path d="M${p[a]}L${p[b]}" class="${e.hot.includes(k)?'hot':''}"/>`;
 const far=p[7]?`<g class="far">${L(1,7,'arm')+L(7,8,'arm')+L(2,9,'thigh')+L(9,10,'shin')}</g>`:'';
 return far+(e.rig?'':L(1,0,'neck'))+L(1,2,'torso')+L(2,5,'thigh')+L(5,6,'shin')+L(1,3,'arm')+L(3,4,'arm')+(p[11]?L(e.tip,11,''):'')+`<circle cx="${p[0][0]}" cy="${p[0][1]}" r="${e.rig?7:13}"/>`;
}
const fig=(e,id='')=>e.noFig?'':`<svg class="fig ${e.rig?'rig':''}" viewBox="${e.rig?'0 0 200 140':'0 0 200 200'}" role="img" aria-label="הדגמה: ${e.name}"><path class="floor" d="${e.rig?'M6 131H194':'M10 190H190'}${e.prop||''}"/><g ${id&&`id="${id}"`}>${body(e,pose(e.frames[0]))}</g></svg>`;

/* תנועה לפי הקצב. הזמן עוצר בהשהיה */
function animate(e){
 cancelAnimationFrame(raf);
 const f=e.frames.map(pose),total=e.moves.reduce((a,m)=>a+m[1],0),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let time=0,last;
 const step=now=>{
  const g=document.getElementById('live'),c=document.getElementById('cue');if(!c)return;
  if(last&&!(run&&run.paused))time+=(now-last)/1000;last=now;
  let t=time%total,i=0;while(t>=e.moves[i][1])t-=e.moves[i++][1];
  const [to,dur,cue]=e.moves[i],from=e.moves.at(i-1)[0],k=calm?1:(1-Math.cos(Math.PI*t/dur))/2;
  if(g)g.innerHTML=body(e,f[from].map((p,j)=>p.map((v,x)=>v+(f[to][j][x]-v)*k)));
  c.textContent=cue;
  raf=requestAnimationFrame(step);
 };
 raf=requestAnimationFrame(step);
}
const stage=e=>`<div class="stage">${fig(e,'live')}<div class="cue" id="cue"></div></div>`;
const howto=e=>`<ol>${e.steps.map(s=>`<li>${s}</li>`).join('')}</ol>`;

/* הקטנת ההסבר עד שכולו נראה */
function fitSteps(){
 const ol=document.querySelector('.session ol');if(!ol)return;
 let size=28;ol.style.fontSize=size+'px';
 while(size>12&&ol.scrollHeight>ol.clientHeight)ol.style.fontSize=--size+'px';
}
addEventListener('resize',fitSteps);
document.fonts?.ready.then(fitSteps);

/* מסך הבית */
const chips=(key,list)=>`<div class="chips">${list.map(([v,t])=>`<button data-act="filter" data-key="${key}" data-val="${v}" aria-pressed="${filter[key]===v}">${t}</button>`).join('')}</div>`;
function home(){
 stop();
 const list=EXERCISES.filter(e=>(filter.surface==='all'||e.surface===filter.surface)&&(filter.level==='all'||String(e.level)===filter.level)&&(filter.cat==='all'||e.cat===filter.cat));
 app.innerHTML=`<header><img src="icons/logo.png" alt="" onerror="this.remove()"><b dir="ltr">work-this-body</b><button class="gear" data-act="settings" aria-label="הגדרות">⚙</button></header>
 <h2>אימונים מוכנים</h2>
 <div class="plans">${plans.map(plan).join('')}</div>
 <h2>${editing!==null?'עורכים: '+esc(draft):'או בנו אימון משלכם'}</h2>
 <div class="filters">${chips('surface',[['all','הכול'],['none','בלי שטיח'],['mat','שטיח'],['step','מדרגה']])}
 ${chips('level',[['all','כל הרמות'],...Object.entries(LEVELS).map(([v,t])=>[v,bars(v)+t])])}</div>
 ${chips('cat',[['all','כל הקטגוריות'],...Object.entries(CATS)])}
 <div class="grid">${list.map(e=>{const n=picked.indexOf(e.id)+1;return `<article class="card ${n?'on':''}">
  <button class="pick" data-act="pick" data-val="${e.id}" aria-pressed="${!!n}">${fig(e)}<span class="badge">${n||'+'}</span><strong>${e.name}</strong><small>${e.muscles} · ${e.sec} שנ׳</small>${level(e)}</button>
  <button class="why" data-act="info" data-val="${e.id}">למה זה טוב?</button></article>`}).join('')||'<p>אין תרגילים בסינון הזה.</p>'}</div>
 <div class="dock">${seg('מנוחה (שנ׳)','rest',[5,10,20,30],rest)}${seg('סטים לכל תרגיל','rounds',[1,2,3],rounds)}
 <div class="actions">${picked.length?'<button class="why" data-act="ask">שמירה</button><button class="why" data-act="clear">ניקוי</button>':''}
 <button class="go" data-act="start" ${picked.length?'':'disabled'}>${I.play}${picked.length?`התחלה (${picked.length})`:'בחרו תרגילים'}</button></div></div>`;
}
const seg=(t,key,list,cur)=>`<div class="seg" role="group" aria-label="${t}"><span>${t}</span>${list.map(n=>`<button data-act="num" data-key="${key}" data-val="${n}" aria-pressed="${n===cur}">${n}</button>`).join('')}</div>`;

function info(id){
 const e=byId(id),was=run&&run.paused;
 if(run&&!was)pause();
 dlg.innerHTML=`<h2>${e.name}</h2>${level(e)}${fig(e)}<h3>למה זה טוב</h3><p>${e.why}</p><h3>מה עובד</h3><p>${e.muscles}</p><h3>איך עושים</h3>${howto(e)}${e.easy?`<h3>גרסה קלה יותר</h3><p>${e.easy}</p>`:''}<button class="go" data-act="close">הבנתי</button>`;
 dlg.onclose=()=>{if(run&&!was&&run.paused)pause()};
 dlg.showModal();dlg.scrollTop=0;
}

/* אימון */
function start(ids){
 Sound.unlock();
 const q=[];
 /* כל הסטים של תרגיל ברצף, ורק אז התרגיל הבא */
 ids.forEach((id,x)=>{for(let r=1;r<=rounds;r++)q.push({id,work:false,sec:q.length?rest:10},{id,work:true,sec:byId(id).sec,x,r})});
 run={q,i:-1,done:0,n:ids.length,sets:rounds};
 timer=setInterval(tick,100);wake();next();
}
function next(){
 const s=run.q[++run.i];if(!s)return finish();
 const e=byId(s.id),ready=run.i===0;
 Object.assign(run,{paused:0,end:Date.now()+s.sec*1000,total:s.sec*1000,sec:s.sec});
 scrollTo(0,0);
 app.innerHTML=`<section class="session ${s.work?'work':'rest'}" id="session">
 <div class="top"><span>${(x=>`${x.x+1} / ${run.n}${run.sets>1?`, סט ${x.r} מתוך ${run.sets}`:''}`)(run.q[s.work?run.i:run.i+1])}</span><b>${s.work?'עובדים':ready?'מתכוננים':'מנוחה'}</b>${btn('mute',Sound.on?I.sound:I.mute,'צליל')}</div>
 <h1>${s.work?'':'הבא: '}${e.name}</h1>
 ${stage(e)}
 <div class="side"><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54"/><circle class="prog" id="prog" cx="60" cy="60" r="54" pathLength="100"/></svg><output id="num">${s.sec}</output></div>
 ${howto(e)}<button class="why" data-act="info" data-val="${e.id}">למה זה טוב?</button></div>
<div class="controls">${btn('stop',I.stop,'סיום')}${btn('pause',I.pause,'השהיה','big')}${btn('next',I.next,'דילוג')}</div></section>`;
 animate(e);fitSteps();
 s.work?Sound.work():ready?Sound.ready():Sound.rest();
}
function tick(){
 if(!run)return;
 const ms=run.paused||run.end-Date.now(),n=Math.max(0,Math.ceil(ms/1000));
 document.getElementById('num').textContent=n;
 document.getElementById('prog').style.strokeDashoffset=100-100*Math.max(0,ms)/run.total;
 document.getElementById('session').classList.toggle('ending',n<=5);
 if(run.paused)return;
 if(n!==run.sec){run.sec=n;if(n>0&&n<=5)Sound.count(n);const x=run.q[run.i];if(x.work&&byId(x.id).alt&&n===Math.round(x.sec/2)){Sound.rest();document.querySelector('.top b').textContent='החליפו צד'}}
 if(ms<=0){if(run.q[run.i].work)run.done++;next()}
}
function pause(){
 if(run.paused){run.end=Date.now()+run.paused;run.paused=0}else run.paused=Math.max(1,run.end-Date.now());
 const b=app.querySelector('[data-act=pause]');
 b.innerHTML=run.paused?I.play:I.pause;b.ariaLabel=b.title=run.paused?'המשך':'השהיה';
}
function stop(){clearInterval(timer);cancelAnimationFrame(raf);run=null;lock?.release().catch(()=>{});lock=null}
async function wake(){try{lock=await navigator.wakeLock.request('screen')}catch(e){}}
function finish(){
 const n=run.done,unit=run.sets>1?'סטים':'תרגילים';stop();Sound.finish();
 app.innerHTML=`<div class="done"><div class="burst">★</div><h1>כל הכבוד!</h1><p>השלמתם ${n} ${unit}.</p><button class="go" data-act="home">חזרה לבית</button></div>`;
}

const keep=()=>ed.name=dlg.querySelector('#pname').value;
const actions={
 filter:b=>{filter[b.dataset.key]=b.dataset.val;home()},
 pick:b=>{const id=b.dataset.val;picked=picked.includes(id)?picked.filter(x=>x!==id):[...picked,id];home()},
 plan:b=>start(plans[b.dataset.val].ids),
 edit:b=>{const i=+b.dataset.val;ed={i,name:plans[i].name,ids:[...plans[i].ids]};editor()},
 up:b=>{keep();swap(ed.ids,+b.dataset.val,b.dataset.val-1);editor()},
 down:b=>{keep();swap(ed.ids,+b.dataset.val,+b.dataset.val+1);editor()},
 drop:b=>{keep();ed.ids.splice(+b.dataset.val,1);editor()},
 move:b=>{keep();const j=ed.i+ +b.dataset.val;swap(plans,ed.i,j);ed.i=j;store();home();editor()},
 update:()=>{keep();plans[ed.i]={name:ed.name.trim()||'האימון שלי',ids:ed.ids};store();dlg.close();home()},
 addEx:()=>{keep();picked=[...ed.ids];draft=ed.name;editing=ed.i;filter={surface:'all',cat:'all',level:'all'};dlg.close();home();app.querySelector('.filters').scrollIntoView()},
 del:b=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='לחצו שוב למחיקה';return}plans.splice(ed.i,1);store();reset();dlg.close();home()},
 ask:askSave,clear:()=>{reset();home()},
 save:()=>{const p={name:dlg.querySelector('#pname').value.trim()||'האימון שלי',ids:[...picked]};editing===null?plans.unshift(p):plans[editing]=p;store();reset();dlg.close();home();scrollTo(0,0)},
 num:b=>{b.dataset.key==='rest'?rest=+b.dataset.val:rounds=+b.dataset.val;home()},
 settings:()=>{dlg.onclose=null;dlg.innerHTML=Settings.html();dlg.showModal()},
 sound:b=>{b.querySelector('b').textContent=Sound.toggle()?'פועל':'כבוי'},
 resetColors:()=>{Settings.reset();dlg.innerHTML=Settings.html()},
 start:()=>start(picked),
 info:b=>info(b.dataset.val),close:()=>dlg.close(),
 pause,next,stop:home,home,
 mute:b=>{b.innerHTML=Sound.toggle()?I.sound:I.mute}
};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(b)actions[b.dataset.act](b)});
document.addEventListener('input',ev=>{const k=ev.target.dataset.color;if(k)Settings.color(k,ev.target.value)});
document.addEventListener('visibilitychange',()=>{if(run&&!document.hidden)wake()});
loadLibrary().then(()=>{initPlans();home()});
