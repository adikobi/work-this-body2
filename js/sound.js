const Sound=(()=>{
 let ctx,on=localStorageGet('wtb-sound')!=='0';
 function localStorageGet(k){try{return localStorage.getItem(k)}catch(e){}}
 function tone(f,at=0,dur=.5,vol=.35){
  if(!ctx||!on)return;
  if(ctx.state!=='running')ctx.resume();
  const t=ctx.currentTime+at,g=ctx.createGain(),o=ctx.createOscillator();
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.frequency.value=f;o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dur+.02);
 }
 const seq=(n,gap,dur)=>n.forEach((f,i)=>tone(f,i*gap,dur,.22));
 return{
  unlock(){try{if(navigator.audioSession)navigator.audioSession.type='playback';ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume()}catch(e){}},
  toggle(){on=!on;try{localStorage.setItem('wtb-sound',on?'1':'0')}catch(e){}return on},get on(){return on},
  count(){tone(660,0,.1,.16);navigator.vibrate?.(20)},
  ready:()=>seq([988],0,.38),work:()=>seq([988],0,.38),rest:()=>seq([988],0,.38),
  finish:()=>seq([784,988,1319],.18,.3)
 };
})();
