const app=document.getElementById('app'),dlg=document.getElementById('info'),byId=id=>EXERCISES.find(e=>e.id===id);
let filter={floor:'all',goal:'all',level:'all'},picked=[],rest=10,rounds=1,run=null,timer,raf,lock;

const ic=d=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I={play:ic('M8 5v14l11-7z'),pause:ic('M7 5h4v14H7zM13 5h4v14h-4z'),next:ic('M18 5v14l-10-7zM4 5h3v14H4z'),stop:ic('M6 6h12v12H6z'),
 sound:ic('M4 9v6h4l5 5V4L8 9zM16 8v8a4 4 0 0 0 0-8z'),mute:ic('M4 9v6h4l5 5V4L8 9zM15 9l6 6-1.500 1.500-6-6zM19.500 7.500 21 9l-6 6-1.500-1.500z')};
const btn=(act,icon,label,cls='')=>`<button class="round ${cls}" data-act="${act}" aria-label="${label}" title="${label}">${icon}</button>`;

/* רמה כמופע ירח */
const PHASE={1:'M12 3a9 9 0 0 1 0 18a5 9 0 0 0 0-18z',2:'M12 3a9 9 0 0 1 0 18z',3:'M12 3a9 9 0 1 1-.1 0z'};
const moon=l=>`<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="${PHASE[l]}"/></svg>`;
const level=e=>`<span class="lvl">${moon(e.level)}${LEVELS[e.level]}</span>`;

/* אימונים שמורים (בדפדפן הזה) */
let saved=[],editing=null,draft='';
try{saved=(JSON.parse(localStorage.getItem('wtb-plans'))||[]).map(p=>({...p,ids:p.ids.filter(byId)})).filter(p=>p.ids.length)}catch(e){}
const store=()=>{try{localStorage.setItem('wtb-plans',JSON.stringify(saved))}catch(e){alert('לא ניתן לשמור בדפדפן הזה')}};
const esc=s=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const plan=(p,key,i)=>`<div class="plan c${i%3}"><button data-act="plan" data-val="${key}"><strong>${esc(p.name)}</strong><span>${p.note?p.note+' · ':''}${p.ids.length} תרגילים</span>${I.play}</button><button class="edit" data-act="edit" data-val="${key}">עריכה</button></div>`;
const planOf=k=>(k[0]==='s'?saved:PLANS)[k.slice(1)];
function askSave(){
 dlg.onclose=null;
 dlg.innerHTML=`<h2>שמירת אימון</h2><input id="pname" maxlength="30" placeholder="שם האימון" value="${esc(draft)}"><button class="go" data-act="save">שמירה</button>${editing!==null?'<button class="why" data-act="del">מחיקת האימון</button>':''}<button class="why" data-act="close">ביטול</button>`;
 dlg.showModal();
}
const reset=()=>{picked=[];editing=null;draft=''};

/* דמות */
const pose=s=>s.split(' ').map(p=>p.split(',').map(Number));
function body(e,p){
 const L=(a,b,k)=>`<path d="M${p[a]}L${p[b]}" class="${e.hot.includes(k)?'hot':''}"/>`;
 let far=p[7]?`<g class="far">${L(1,7,'arm')+L(7,8,'arm')+L(2,9,'thigh')+L(9,10,'shin')}</g>`:'';
 return far+L(1,2,'torso')+L(2,5,'thigh')+L(5,6,'shin')+L(1,3,'arm')+L(3,4,'arm')+`<circle cx="${p[0][0]}" cy="${p[0][1]}" r="13"/>`;
}
const fig=(e,id='')=>`<svg class="fig" viewBox="0 0 200 200" role="img" aria-label="הדגמה: ${e.name}"><path class="floor" d="M10 190H190${e.prop||''}"/><g ${id&&`id="${id}"`}>${body(e,pose(e.frames[0]))}</g></svg>`;

/* תנועה לפי הקצב. הזמן עוצר בהשהיה */
function animate(e){
 cancelAnimationFrame(raf);
 const f=e.frames.map(pose),total=e.moves.reduce((a,m)=>a+m[1],0),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let time=0,last;
 const step=now=>{
  const g=document.getElementById('live');if(!g)return;
  if(last&&!(run&&run.paused))time+=(now-last)/1000;last=now;
  let t=time%total,i=0;while(t>=e.moves[i][1])t-=e.moves[i++][1];
  const [to,dur,cue]=e.moves[i],from=e.moves.at(i-1)[0],k=calm?1:(1-Math.cos(Math.PI*t/dur))/2;
  g.innerHTML=body(e,f[from].map((p,j)=>p.map((v,x)=>v+(f[to][j][x]-v)*k)));
  document.getElementById('cue').textContent=cue;
  raf=requestAnimationFrame(step);
 };
 raf=requestAnimationFrame(step);
}
const stage=e=>`<div class="stage">${fig(e,'live')}<div class="cue" id="cue"></div></div>`;
const howto=e=>`<ol>${e.steps.map(s=>`<li>${s}</li>`).join('')}</ol>`;

/* מסך הבית */
const chips=(key,list)=>`<div class="chips">${list.map(([v,t])=>`<button data-act="filter" data-key="${key}" data-val="${v}" aria-pressed="${filter[key]===v}">${t}</button>`).join('')}</div>`;
function home(){
 stop();
 const list=EXERCISES.filter(e=>(filter.floor==='all'||String(e.floor)===filter.floor)&&(filter.level==='all'||String(e.level)===filter.level)&&(filter.goal==='all'||e.goals.includes(filter.goal)));
 app.innerHTML=`<header><img src="icons/logo.png" alt="" onerror="this.remove()"><b dir="ltr">work-this-body</b></header>
 <h2>אימונים מוכנים</h2>
 <div class="plans">${saved.map((p,i)=>plan(p,'s'+i,i)).join('')}${PLANS.map((p,i)=>plan(p,'p'+i,i)).join('')}</div>
 <h2>${editing!==null?'עורכים: '+esc(draft):'או בנו אימון משלכם'}</h2>
 ${chips('level',[['all','כל הרמות'],...Object.entries(LEVELS).map(([v,t])=>[v,moon(v)+t])])}
 ${chips('floor',[['all','הכול'],['false','בלי רצפה'],['true','על הרצפה']])}
 ${chips('goal',[['all','כל המטרות'],...Object.entries(GOALS)])}
 <div class="grid">${list.map(e=>{const n=picked.indexOf(e.id)+1;return `<article class="card ${n?'on':''}">
  <button class="pick" data-act="pick" data-val="${e.id}" aria-pressed="${!!n}">${fig(e)}<span class="badge">${n||'+'}</span><strong>${e.name}</strong><small>${e.muscles} · ${e.sec} שנ׳</small>${level(e)}</button>
  <button class="why" data-act="info" data-val="${e.id}">למה זה טוב?</button></article>`}).join('')||'<p>אין תרגילים בסינון הזה.</p>'}</div>
 <div class="dock"><label>מנוחה<select id="rest">${[10,20,30].map(n=>`<option value="${n}" ${n===rest?'selected':''}>${n} שנ׳</option>`).join('')}</select></label>
 <label>סבבים<select id="rounds">${[1,2,3].map(n=>`<option ${n===rounds?'selected':''}>${n}</option>`).join('')}</select></label>
 ${picked.length?'<button class="why" data-act="ask">שמירה</button><button class="why" data-act="clear">ניקוי</button>':''}
 <button class="go" data-act="start" ${picked.length?'':'disabled'}>${I.play}${picked.length?`התחלה (${picked.length})`:'בחרו תרגילים'}</button></div>`;
}

function info(id){
 const e=byId(id),was=run&&run.paused;
 if(run&&!was)pause();
 dlg.innerHTML=`<h2>${e.name}</h2>${level(e)}${fig(e)}<h3>למה זה טוב</h3><p>${e.why}</p><h3>מה עובד</h3><p>${e.muscles}</p><h3>איך עושים</h3>${howto(e)}<h3>גרסה קלה יותר</h3><p>${e.easy}</p><button class="go" data-act="close">הבנתי</button>`;
 dlg.onclose=()=>{if(run&&!was&&run.paused)pause()};
 dlg.showModal();dlg.scrollTop=0;
}

/* אימון */
function start(ids){
 Sound.unlock();
 const q=[];
 for(let r=0;r<rounds;r++)ids.forEach(id=>q.push({id,work:false,sec:q.length?rest:10},{id,work:true,sec:byId(id).sec}));
 run={q,i:-1,done:0};
 timer=setInterval(tick,100);wake();next();
}
function next(){
 const s=run.q[++run.i];if(!s)return finish();
 const e=byId(s.id),ready=run.i===0;
 Object.assign(run,{paused:0,end:Date.now()+s.sec*1000,total:s.sec*1000,sec:s.sec});
 scrollTo(0,0);
 app.innerHTML=`<section class="session ${s.work?'work':'rest'}" id="session">
 <div class="top"><span>${Math.floor(run.i/2)+1} / ${run.q.length/2}</span><b>${s.work?'עובדים':ready?'מתכוננים':'מנוחה'}</b>${btn('mute',Sound.on?I.sound:I.mute,'צליל')}</div>
 <h1>${s.work?'':'הבא: '}${e.name}</h1>
 ${stage(e)}
 <div class="side"><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54"/><circle class="prog" id="prog" cx="60" cy="60" r="54" pathLength="100"/></svg><output id="num">${s.sec}</output></div>
 ${howto(e)}<button class="why" data-act="info" data-val="${e.id}">למה זה טוב?</button></div>
 <div class="controls">${btn('stop',I.stop,'סיום')}${btn('pause',I.pause,'השהיה','big')}${btn('next',I.next,'דילוג')}${s.work?'':btn('more','+15','עוד 15 שניות')}</div></section>`;
 animate(e);
 s.work?Sound.work():Sound.rest();
}
function tick(){
 if(!run)return;
 const ms=run.paused||run.end-Date.now(),n=Math.max(0,Math.ceil(ms/1000));
 document.getElementById('num').textContent=n;
 document.getElementById('prog').style.strokeDashoffset=100-100*Math.max(0,ms)/run.total;
 document.getElementById('prog').closest('.ring').style.setProperty('--p',1-Math.max(0,ms)/run.total);
 document.getElementById('session').classList.toggle('ending',n<=4);
 if(run.paused)return;
 if(n!==run.sec){run.sec=n;if(n>0&&n<=4)Sound.count(n)}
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
 const n=run.done;stop();Sound.finish();
 app.innerHTML=`<div class="done"><div class="burst">★</div><h1>כל הכבוד!</h1><p>השלמתם ${n} תרגילים.</p><button class="go" data-act="home">חזרה לבית</button></div>`;
}

const actions={
 filter:b=>{filter[b.dataset.key]=b.dataset.val;home()},
 pick:b=>{const id=b.dataset.val;picked=picked.includes(id)?picked.filter(x=>x!==id):[...picked,id];home()},
 plan:b=>start(planOf(b.dataset.val).ids),
 edit:b=>{const k=b.dataset.val,p=planOf(k);picked=[...p.ids];draft=p.name;editing=k[0]==='s'?+k.slice(1):null;filter={floor:'all',goal:'all',level:'all'};home();app.querySelector('.chips').scrollIntoView({block:'center'})},
 ask:askSave,clear:()=>{reset();home()},
 save:()=>{const name=dlg.querySelector('#pname').value.trim()||'האימון שלי',p={name,ids:[...picked]};editing===null?saved.push(p):saved[editing]=p;store();reset();dlg.close();home();scrollTo(0,0)},
 del:()=>{saved.splice(editing,1);store();reset();dlg.close();home()},
 start:()=>start(picked),
 info:b=>info(b.dataset.val),close:()=>dlg.close(),
 pause,next,stop:home,home,
 more:()=>{run.end+=15000;run.total+=15000;if(run.paused)run.paused+=15000},
 mute:b=>{b.innerHTML=Sound.toggle()?I.sound:I.mute}
};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(b)actions[b.dataset.act](b)});
document.addEventListener('change',ev=>{if(ev.target.id==='rest')rest=+ev.target.value;if(ev.target.id==='rounds')rounds=+ev.target.value});
document.addEventListener('visibilitychange',()=>{if(run&&!document.hidden)wake()});
home();
