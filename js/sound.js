const Sound=(()=>{
 let ctx,on=true;
 function tone(f,at=0,dur=.5,vol=.35){
  if(!ctx||!on)return;
  const t=ctx.currentTime+at,g=ctx.createGain();
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  g.connect(ctx.destination);
  [[1,1],[2,.25],[3,.08]].forEach(([m,a])=>{const o=ctx.createOscillator(),h=ctx.createGain();o.frequency.value=f*m;h.gain.value=a;o.connect(h).connect(g);o.start(t);o.stop(t+dur)});
 }
 const seq=(notes,gap,dur)=>notes.forEach((f,i)=>tone(f,i*gap,dur));
 return{
  unlock(){try{if(navigator.audioSession)navigator.audioSession.type='playback';ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume()}catch(e){}},
  toggle(){return on=!on},get on(){return on},
  count:n=>tone([1175,988,880,831,784][n-1],0,.22,.45),
  ready:()=>{[392,587,784,988].forEach((f,i)=>tone(f,i*.16,i<3?.35:1.2,.4))},
  work:()=>seq([523,659,1047],.09,.6),
  rest:()=>seq([784,523],.22,.9),
  finish:()=>seq([523,659,784,1047,784,1047],.14,.8)
 };
})();
