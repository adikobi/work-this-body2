/* תרגילים מהאפליקציה הקודמת: מעתיקים את lib/exercises.ts ואת lib/i18n/he.ts לתיקיית legacy */
const CATS={warmup:'חימום',relief:'שחרור צוואר וגב',knee:'חיזוק ויציבות רגליים',core:'ליבה ואגן',upper:'חזה וזרועות',posture:'יציבה וגב',hips:'אגן ועכוז',bed:'במיטה',face:'פנים',stretch:'מתיחות'};
const PICK={
warmup:'ankle-circles leg-swings arm-swings cat-cow inchworm',
relief:'neck-side-stretch neck-diagonal-stretch chin-to-chest neck-turns shoulder-rolls knee-rocks figure-four single-knee-chest standing-side-bend childs-pose-side',
knee:'sit-to-stand straight-leg-raise wall-sit-double calf-raise quad-set mini-squat seated-knee-extension low-step-down step-downs trail-balance reverse-lunge wall-sit bulgarian',
core:'bird-dog heel-taps deadbug plank bicycle-crunch russian-twist bear-hold hollow mountain-climbers',
upper:'wall-pushup incline-pushup knee-pushup floor-press chest-flyes wide-knee-pushup pullover chest-squeeze scap-retraction arm-circles biceps-curl overhead-triceps-ext elbow-scoops raise-side-opens criss-cross-lifts palm-to-elbow stacked-arm-lifts',
posture:'cobra towel-pulls superman good-morning clasp-lifts wall-chest-drop',
hips:'glute-bridge donkey-kick side-lying-leg-raise standing-kickback single-leg-bridge bodyweight-squat sumo-squat',
bed:'bed-cycling bed-glute-squeeze bed-ankle-pumps bed-chin-tuck bed-belly-draw bed-leg-lowering bed-pillow-squeeze',
face:'cheek-puffs brow-lift kiss-ceiling tongue-press eye-squeeze closed-smile',
stretch:'hip-flexor-stretch childs-pose quad-stretch forward-fold calf-stretch hamstring-stretch knees-to-chest triceps-stretch belly-breathing'};
const REPLACED={squat:'bodyweight-squat',wall:'wall-pushup',calf:'calf-raise',bridge:'glute-bridge',
 ankle:'ankle-circles',legswing:'leg-swings',armswing:'arm-swings',neckside:'neck-side-stretch',neckdiag:'neck-diagonal-stretch',neckdown:'chin-to-chest',neckturn:'neck-turns',rolls:'shoulder-rolls',rocks:'knee-rocks',figure4:'figure-four',kneechest:'single-knee-chest',sidebend:'standing-side-bend',child:'childs-pose-side','feet-under':'heel-sit'};
const STEP=['low-step-down','step-downs'];
const MAT='knee-rocks figure-four single-knee-chest childs-pose-side cat-cow straight-leg-raise quad-set bird-dog heel-taps deadbug plank bicycle-crunch russian-twist bear-hold hollow mountain-climbers knee-pushup floor-press chest-flyes wide-knee-pushup pullover cobra superman glute-bridge donkey-kick side-lying-leg-raise single-leg-bridge hip-flexor-stretch childs-pose hamstring-stretch knees-to-chest belly-breathing bed-pillow-squeeze butterfly heel-sit straight-knee'.split(' ');

function rigPoints([t,a,b,c,d,e,f,g,h],pin){
 const v=(p,deg,l)=>[p[0]+Math.sin(deg*Math.PI/180)*l,p[1]+Math.cos(deg*Math.PI/180)*l];
 const hip=[0,0],neck=v(hip,t,36),kf=v(hip,a,22),kb=v(hip,c,22),ef=v(neck,e,15),eb=v(neck,g,15);
 const j={hip,ankleF:v(kf,b,22),ankleB:v(kb,d,22),wristF:v(ef,f,15),wristB:v(eb,h,15)};
 const dx=pin.x-j[pin.joint][0],dy=pin.y-j[pin.joint][1];
 return [v(neck,t,10),neck,hip,ef,j.wristF,kf,j.ankleF,eb,j.wristB,kb,j.ankleB].map(p=>`${(p[0]+dx).toFixed(1)},${(p[1]+dy).toFixed(1)}`).join(' ');
}
function add(x,he){
 const n=x.motion.keys.length,cues=he.cues,leg=['knee','hips'].includes(x.cat),arm=x.cat==='upper';
 const i=EXERCISES.findIndex(e=>e.id===x.id);
 if(i>=0){if(EXERCISES[i].face&&x.noVisual){EXERCISES[i].cat=x.cat;return}EXERCISES.splice(i,1)}
 EXERCISES.push({id:x.id,cat:x.cat,level:{easy:1,moderate:2,hard:3}[x.level],sec:x.work,alt:x.alternate,
  surface:STEP.includes(x.id)?'step':MAT.includes(x.id)?'mat':'none',name:he.name,
  muscles:(he.muscles||[]).join(', '),why:he.benefits.join('. ')+'.',
  steps:he.steps.map(s=>s.replace(/בכל סט/g,'באמצע הזמן')),
  hot:leg?['thigh','shin']:arm?['arm']:['torso'],noFig:x.noVisual,rig:true,
  prop:(x.motion.props||[]).map(p=>p.t==='rect'?`M${p.x} ${p.y}h${p.w}v${p.h}h${-p.w}z`:`M${p.x1} ${p.y1}L${p.x2} ${p.y2}`).join(''),
  frames:x.motion.keys.map(k=>rigPoints(k,x.motion.pin)),
  moves:x.motion.keys.map((_,i)=>[(i+1)%n,x.cycle/n,cues[i%cues.length]])});
}
/* תרגילים חדשים */
const lie=(a,b)=>({pin:{joint:'hip',x:110,y:124},keys:[[-90,...a,90,90,90,90],[-90,...b,90,90,90,90]]});
const still={pin:{joint:'hip',x:100,y:100},keys:[[180,0,0,0,0,0,0,0,0]]};
const NEW=[
['straight-knee','bed','יישור ברך בשכיבה',lie([100,80,90,90],[90,90,90,90]),['שכבו על הגב עם מגבת מגולגלת מתחת לברך.','כווצו את הירך ולחצו את הברך אל המגבת.','החזיקו 5 שניות ושחררו.','החליפו רגל באמצע הזמן.'],['ברך ישרה','לחיצה מתונה'],['מחזק את הירך ושומר על יישור הברך']],
['butterfly','bed','פרפר בשכיבה',lie([150,20,150,20],[120,40,120,40]),['שכבו על הגב, ברכיים כפופות.','הצמידו את כפות הרגליים זו לזו.','תנו לברכיים להיפתח לצדדים, רק עד שנעים.','נשמו לאט, ואז סגרו את הברכיים.'],['ברכיים כבדות','גב רפוי'],['פותח את הירכיים','מרגיע את הגב התחתון']],
['heel-sit','bed','ישיבה על העקבים',{pin:{joint:'hip',x:100,y:108},keys:[[180,80,-95,80,-95,20,70,20,70],[182,80,-95,80,-95,20,70,20,70]]},['כרעו על משטח רך, כפות הרגליים מתחת לישבן.','הזדקפו כאילו חוט מושך את הראש למעלה.','הניחו ידיים על הירכיים ונשמו.','אם הברכיים מציקות, שימו כרית מאחוריהן או ותרו.'],['גב ארוך','כתפיים רפויות'],['מתרגל ישיבה זקופה']],
['face-chin','face','הכנסת סנטר נגד סנטר כפול',still,['שבו זקוף והביטו קדימה.','החליקו את הסנטר ישר לאחור.','לחצו את הלשון לחיך והחזיקו 5 שניות.','שחררו וחזרו.'],['סנטר ישר'],['מחזק שרירי צוואר ושומר על יציבה']],
['jaw-forward','face','לסת קדימה',still,['הרימו מעט את הסנטר.','הזיזו את הלסת התחתונה קדימה בעדינות.','החזיקו 5 שניות ושחררו.','הפסיקו אם יש כאב או נקישה בלסת.'],['תנועה עדינה'],['מפעיל את השרירים מתחת לסנטר']],
['o-e','face','אותיות או ואי',still,['עגלו שפתיים לצורת "או" גדולה, 3 שניות.','מתחו אותן לחיוך רחב של "אי", 3 שניות.','עברו לאט בין השתיים.','המצח נשאר רפוי.'],['לאט ובטווח מלא'],['מניע את שרירי הפה והלחיים']]
];
async function loadLibrary(){
 try{
  const get=f=>fetch('legacy/'+f).then(r=>{if(!r.ok)throw f;return r.text()});
  const [ex,tr]=await Promise.all([get('exercises.ts'),get('he.ts')]);
  const a=ex.indexOf('const raw: Exercise[] = ')+24;
  const raw=new Function('return '+ex.slice(a,ex.indexOf('\n];',a)+3).replace(/;$/,''))();
  const b=tr.indexOf('= {',tr.indexOf('export const he'))+2;
  const he=new Function('return '+tr.slice(b,tr.lastIndexOf('};')+1))();
  for(const ids of Object.values(PICK))for(const id of ids.split(' ')){
   const x=raw.find(e=>e.id===id),h=he.exercises[id];
   if(x&&h)add(x,{...h,muscles:x.muscles.primary.map(m=>he.muscles[m]||m)});
  }
 }catch(e){console.warn('legacy files missing',e)}
 NEW.forEach(([id,cat,name,motion,steps,cues,benefits])=>add({id,cat,level:'easy',work:30,cycle:6,motion,noVisual:cat==='face',muscles:{primary:[]}},{name,steps,cues,benefits}));
 /* מסירים תרגיל ישן רק אם המחליף שלו באמת נטען */
 const has=id=>EXERCISES.some(e=>e.id===id);
 PLANS.forEach(p=>p.ids=[...new Set(p.ids.map(i=>has(REPLACED[i])?REPLACED[i]:i))]);
 EXERCISES.splice(0,EXERCISES.length,...EXERCISES.filter(e=>!has(REPLACED[e.id])));
 const old={chin:'relief',side:'relief',squat:'hips',wall:'upper',calf:'knee',bridge:'hips'};
 EXERCISES.forEach(e=>{e.cat??=old[e.id]??e.goals?.[0];e.surface??=e.floor?'mat':'none'});
 const order=Object.keys(CATS);EXERCISES.sort((a,b)=>order.indexOf(a.cat)-order.indexOf(b.cat));
}
