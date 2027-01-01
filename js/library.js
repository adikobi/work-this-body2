/* ספרייה: קטגוריות ותרגילים נוספים. עובדת יחד עם data.js, בלי קבצים חיצוניים */
const CATS={warmup:'חימום',relief:'שחרור צוואר וגב',knee:'חיזוק ויציבות רגליים',core:'ליבה ואגן',upper:'חזה וזרועות',posture:'יציבה וגב',hips:'אגן ועכוז',bed:'במיטה',face:'פנים',stretch:'מתיחות', seated:'בישיבה לגיל השלישי' };
const PICK={
seated:'seated-march seated-arm-raise seated-press seated-heel-toe seated-arm-open seated-side-bend seated-twist seated-knee-open',
warmup:'ankle-circles leg-swings arm-swings cat-cow inchworm',
relief:'neck-side-stretch neck-diagonal-stretch chin-to-chest neck-turns shoulder-rolls knee-rocks figure-four single-knee-chest standing-side-bend childs-pose-side',
knee:'sit-to-stand straight-leg-raise wall-sit-double calf-raise quad-set mini-squat seated-knee-extension low-step-down step-downs trail-balance reverse-lunge wall-sit bulgarian',
core:'bird-dog heel-taps deadbug plank bicycle-crunch russian-twist bear-hold hollow mountain-climbers',
upper:'wall-pushup incline-pushup knee-pushup floor-press chest-flyes wide-knee-pushup pullover chest-squeeze scap-retraction arm-circles biceps-curl overhead-triceps-ext elbow-scoops raise-side-opens criss-cross-lifts palm-to-elbow stacked-arm-lifts',
posture:'cobra towel-pulls superman good-morning clasp-lifts wall-chest-drop',
hips:'glute-bridge donkey-kick side-lying-leg-raise standing-kickback single-leg-bridge bodyweight-squat sumo-squat',
bed:'bed-cycling bed-glute-squeeze bed-ankle-pumps bed-chin-tuck bed-belly-draw bed-leg-lowering bed-pillow-squeeze butterfly straight-knee heel-sit',
face:'cheek-puffs brow-lift kiss-ceiling tongue-press eye-squeeze closed-smile',
stretch:'hip-flexor-stretch childs-pose quad-stretch forward-fold calf-stretch hamstring-stretch knees-to-chest triceps-stretch belly-breathing'};
const REPLACED={squat:'bodyweight-squat',wall:'wall-pushup',calf:'calf-raise',bridge:'glute-bridge',
 ankle:'ankle-circles',legswing:'leg-swings',armswing:'arm-swings',neckside:'neck-side-stretch',neckdiag:'neck-diagonal-stretch',neckdown:'chin-to-chest',neckturn:'neck-turns',rolls:'shoulder-rolls',rocks:'knee-rocks',figure4:'figure-four',kneechest:'single-knee-chest',sidebend:'standing-side-bend',child:'childs-pose-side','feet-under':'heel-sit'};
const STEP=['low-step-down','step-downs'];
const MAT='knee-rocks figure-four single-knee-chest childs-pose-side cat-cow straight-leg-raise quad-set bird-dog heel-taps deadbug plank bicycle-crunch russian-twist bear-hold hollow mountain-climbers knee-pushup floor-press chest-flyes wide-knee-pushup pullover cobra superman glute-bridge donkey-kick side-lying-leg-raise single-leg-bridge hip-flexor-stretch childs-pose hamstring-stretch knees-to-chest belly-breathing bed-pillow-squeeze butterfly heel-sit straight-knee'.split(' ');

function loadLibrary(){
 const order=Object.values(PICK).join(' ').split(' '),key=e=>REPLACED[e.id]||e.id,extraCat={chin:'relief',side:'relief'};
 EXERCISES.forEach(e=>{
  e.cat=extraCat[e.id]||Object.keys(PICK).find(c=>PICK[c].split(' ').includes(key(e)))||(e.face?'face':'stretch');
  e.surface=STEP.includes(e.id)?'step':e.floor||MAT.includes(key(e))?'mat':'none';
 });
 const cats=Object.keys(CATS),pos=e=>cats.indexOf(e.cat)*1000+order.indexOf(key(e));
 EXERCISES.sort((a,b)=>pos(a)-pos(b));
 return Promise.resolve();
}
