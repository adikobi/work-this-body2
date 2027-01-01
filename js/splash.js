/* מסך פתיחה: הלוגו מצייר את עצמו בקו אחד */
(()=>{
 const el=document.getElementById('splash');if(!el)return;
 let seen;try{seen=sessionStorage.getItem('wtb-splash');sessionStorage.setItem('wtb-splash','1')}catch(e){}
 if(seen)return el.remove();
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let gone;const done=()=>{if(gone)return;gone=true;el.classList.add('out');setTimeout(()=>el.remove(),700)};
 el.onclick=done;
 const start=()=>{el.classList.add('run');
  setTimeout(()=>el.querySelector('.ink').removeAttribute('mask'),calm?0:2500);
  setTimeout(done,calm?1000:3600)};
 const img=new Image();img.onload=img.onerror=start;img.src='icons/logo-ink.png';
})();
