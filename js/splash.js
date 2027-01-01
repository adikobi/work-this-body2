/* מסך פתיחה: הדמות של האפליקציה יורדת לסקוואט וקמה עם ידיים למעלה */
(()=>{
 const el=document.getElementById('splash');if(!el)return;
 const done=()=>{el.classList.add('out');setTimeout(()=>el.remove(),450)};
 let seen;try{seen=sessionStorage.getItem('wtb-splash');sessionStorage.setItem('wtb-splash','1')}catch(e){}
 if(seen)return el.remove();
 el.onclick=done;
 const box=el.querySelector('.anim'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 /* נקודות: ראש, כתף, אגן, מרפק, יד, ברך, קרסול, ואז צד שני */
 const stand=[[100,52],[100,78],[100,122],[82,100],[76,122],[88,150],[84,180],[118,100],[124,122],[112,150],[116,180]];
 const squat=[[100,78],[100,104],[100,144],[70,108],[50,104],[66,148],[78,180],[130,108],[150,104],[134,148],[122,180]];
 const cheer=[[100,46],[100,72],[100,118],[74,56],[60,28],[86,148],[76,180],[126,56],[140,28],[114,148],[124,180]];
 const LINES=[[1,2],[1,3,4],[1,7,8],[2,5,6],[2,9,10]],INK=[.094,.094,.106,1];
 const still=()=>{box.innerHTML=`<svg viewBox="0 0 200 200" fill="none" stroke="#18181b" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><circle cx="100" cy="100" r="92" fill="#fff" stroke="none"/>${LINES.map(l=>`<path d="M${l.map(i=>cheer[i]).join('L')}"/>`).join('')}<circle cx="100" cy="46" r="15" fill="#18181b" stroke="none"/></svg>`};
 function json(){
  const ease={i:{x:.4,y:1},o:{x:.6,y:0}},keys=(list,f)=>({a:1,k:list.map(([t,v],n)=>({t,s:f(v),...(n<list.length-1?ease:{})}))});
  const fix=k=>({a:0,k}),tr={ty:'tr',p:fix([0,0]),a:fix([0,0]),s:fix([100,100]),r:fix(0),o:fix(100)};
  const group=it=>({ty:'gr',it:[...it,tr]}),fill=c=>({ty:'fl',c:fix(c),o:fix(100)});
  const layer=(ind,shapes,ks={})=>({ty:4,ind,ip:0,op:90,st:0,ks:{o:fix(100),r:fix(0),p:fix([0,0,0]),a:fix([0,0,0]),s:fix([100,100,100]),...ks},shapes});
  const path=v=>[{c:false,v,i:v.map(()=>[0,0]),o:v.map(()=>[0,0])}];
  const move=[[0,stand],[12,stand],[30,squat],[48,cheer],[89,cheer]];
  const limbs=LINES.map(l=>group([{ty:'sh',ks:keys(move,p=>path(l.map(i=>p[i])))},{ty:'st',c:fix(INK),o:fix(100),w:fix(11),lc:2,lj:2}]));
  const head=group([{ty:'el',p:keys(move,p=>p[0]),s:fix([30,30])},fill(INK)]);
  const dot=(ind,start,x,y,d,c)=>layer(ind,[group([{ty:'el',p:fix([0,0]),s:fix([d,d])},fill(c)])],{p:fix([x,y,0]),s:keys([[start,0],[start+12,112],[start+18,100]],v=>[v,v,100])});
  return{v:'5.7.0',fr:30,ip:0,op:90,w:200,h:200,layers:[
   layer(1,[head,...limbs]),
   dot(2,40,170,48,26,[.737,.827,.918,1]),dot(3,44,28,70,18,[.804,.765,.969,1]),dot(4,48,164,160,14,[1,.671,.561,1]),
   dot(5,0,100,100,184,[1,1,1,1])]};
 }
 function play(){
  if(!window.lottie)return still();
  try{const a=lottie.loadAnimation({container:box,renderer:'svg',loop:false,autoplay:!calm,animationData:json()});if(calm)a.goToAndStop(89,true)}catch(e){still()}
 }
 let started=false;
 const start=()=>{if(started)return;started=true;play();el.classList.add('run');setTimeout(done,calm?900:3000)};
 const s=document.createElement('script');
 s.src='https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie_light.min.js';
 s.onload=s.onerror=start;document.head.append(s);
 setTimeout(start,1200);
})();
