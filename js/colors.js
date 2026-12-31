/* הגדרות: צליל וצבעים */
const COLORS={bg:'רקע',card:'כרטיסים',ink:'טקסט',mute:'טקסט משני',line:'קווים',moon:'צבע ראשי',lilac:'אימון 2',rest:'אימון 3 ומנוחה',end:'5 שניות אחרונות',hot:'שריר עובד'};
const Settings=(()=>{
 const root=document.documentElement,def={},css=getComputedStyle(root);
 let val={};try{val=JSON.parse(localStorage.getItem('wtb-colors'))||{}}catch(e){}
 for(const k in COLORS)def[k]=css.getPropertyValue('--'+k).trim().slice(0,7);
 const set=k=>root.style.setProperty('--'+k,val[k]+(k==='line'?'33':''));
 const save=()=>{try{localStorage.setItem('wtb-colors',JSON.stringify(val))}catch(e){}};
 Object.keys(val).forEach(set);
 return{
  html:()=>`<h2>הגדרות</h2><button class="row" data-act="sound">צליל <b>${Sound.on?'פועל':'כבוי'}</b></button><h3>צבעים</h3>${Object.entries(COLORS).map(([k,n])=>`<label class="row">${n}<input type="color" data-color="${k}" value="${val[k]||def[k]}"></label>`).join('')}<button class="why" data-act="resetColors">איפוס צבעים</button><button class="go" data-act="close">סגירה</button>`,
  color(k,v){val[k]=v;set(k);save()},
  reset(){for(const k in COLORS)root.style.removeProperty('--'+k);val={};save()}
 };
})();
