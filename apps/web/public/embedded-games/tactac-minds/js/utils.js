// utils.js — small helpers, audio, and confetti helper
window.TacTacUtils = (function(){
  function normalize(s){
    return (s||'').toLowerCase().trim().replace(/\s+/g,' ').replace(/[’']/g,"'").replace(/[.!,?]/g,'');
  }
  function shuffle(a){
    a = a.slice();
    for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
    return a;
  }

  // audio
  let audioCtx=null;
  function ensureAudio(){ if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)(); }
  function melody(notes, type='triangle', gain=0.06){
    if(!window._tacTacSoundOn) return;
    ensureAudio();
    let t=audioCtx.currentTime;
    for(const n of notes){
      const o=audioCtx.createOscillator(); const g=audioCtx.createGain();
      o.type=type; o.frequency.setValueAtTime(n,t);
      g.gain.setValueAtTime(0.0001,t);
      g.gain.exponentialRampToValueAtTime(gain,t+0.01);
      g.gain.exponentialRampToValueAtTime(0.0001,t+0.12);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t); o.stop(t+0.14);
      t += 0.16;
    }
  }
  const soundCorrect=()=>melody([523,659,784],'triangle',0.07);
  const soundWrong=()=>melody([220,196,174],'sawtooth',0.055);
  const soundWin=()=>melody([523,659,784,1046,784,1046],'square',0.06);
  const soundDraw=()=>melody([392,392,392],'sine',0.05);
  // Additional creative SFX
  function playClick(){ melody([880],'square',0.02); }
  function playHint(){ melody([660,880],'sine',0.035); }
  function playNewBoard(){ melody([392,523,659],'triangle',0.045); }

  // confetti canvas
  const confettiCanvas = document.getElementById('confetti');
  const confettiCtx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
  function launchConfetti(ms=900){
    if(!confettiCanvas || !confettiCtx) return;
    confettiCanvas.style.display='block';
    confettiCanvas.width=window.innerWidth; confettiCanvas.height=window.innerHeight;
    const confetti = Array.from({length:160}).map(()=>({
      x:Math.random()*confettiCanvas.width,
      y:-20-Math.random()*300,
      r:4+Math.random()*6,
      vy:2+Math.random()*5,
      vx:-2+Math.random()*4,
      rot:Math.random()*Math.PI,
      vr:-0.15+Math.random()*0.3,
      c:["#22c55e","#3b82f6","#f97316","#ef4444","#a855f7","#06b6d4"][Math.floor(Math.random()*6)]
    }));
    const start=performance.now();
    function tick(now){
      confettiCtx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
      confetti.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.rot+=p.vr; confettiCtx.save(); confettiCtx.translate(p.x,p.y); confettiCtx.rotate(p.rot); confettiCtx.fillStyle=p.c; confettiCtx.fillRect(-p.r,-p.r,p.r*2,p.r*2); confettiCtx.restore(); });
      if(now-start<ms) requestAnimationFrame(tick);
      else{ confettiCanvas.style.display='none'; confettiCtx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height); }
    }
    requestAnimationFrame(tick);
  }

  return { normalize, shuffle, soundCorrect, soundWrong, soundWin, soundDraw, playClick, playHint, playNewBoard, launchConfetti };
})();

