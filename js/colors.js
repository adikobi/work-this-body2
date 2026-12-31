/* הגדרות: מצב בהיר/כהה, צליל, וצבעים נפרדים לכל מצב */
const COLORS={bg:'רקע',card:'כרטיסים',ink:'טקסט וכפתורים',mute:'טקסט משני',line:'קווים',moon:'אימון 1',lilac:'אימון 2',rest:'אימון 3 ומנוחה',end:'5 שניות אחרונות',hot:'שריר עובד'};
const Settings=(()=>{
 const root=document.documentElement,def={};
 const get=k=>{try{return localStorage.getItem(k)}catch(e){}};
 const put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
 let mode=get('wtb-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'),val={};
 /* צבעים ששמרתם בעיצוב הבהיר הקודם עוברים למצב בהיר */
 if(get('wtb-light')&&get('wtb-colors')&&!get('wtb-colors-light'))put('wtb-colors-light',get('wtb-colors'));
 const set=k=>root.style.setProperty('--'+k,val[k]+(k==='line'?'33':''));
 const clear=()=>{for(const k in COLORS)root.style.removeProperty('--'+k)};
 function load(){
  clear();root.dataset.theme=mode;
  const css=getComputedStyle(root);
  for(const k in COLORS)def[k]=css.getPropertyValue('--'+k).trim().slice(0,7);
  try{val=JSON.parse(get('wtb-colors-'+mode))||{}}catch(e){val={}}
  Object.keys(val).forEach(set);
  document.querySelector('meta[name=theme-color]').content=val.bg||def.bg;
 }
 load();
 const save=()=>put('wtb-colors-'+mode,JSON.stringify(val));
 const tab=(v,t)=>`<button data-act="theme" data-val="${v}" aria-pressed="${mode===v}">${t}</button>`;
 return{
  html:()=>`<h2>תצוגה</h2><div class="seg"><span>מצב</span>${tab('light','בהיר')}${tab('dark','כהה')}</div><button class="row" data-act="sound">צליל <b>${Sound.on?'פועל':'כבוי'}</b></button><h3>צבעים למצב ${mode==='dark'?'כהה':'בהיר'}</h3>${Object.entries(COLORS).map(([k,n])=>`<label class="row">${n}<input type="color" data-color="${k}" value="${val[k]||def[k]}"></label>`).join('')}<button class="why" data-act="resetColors">איפוס צבעים למצב זה</button><button class="go" data-act="close">סגירה</button>`,
  mode(m){mode=m;put('wtb-theme',m);load()},
  color(k,v){val[k]=v;set(k);save()},
  reset(){val={};save();load()}
 };
})();
