// app.js — main app behavior moved from inline script
// This file depends on: questions.js, utils.js, game.js
(function(){
  // ---- Question sets are in window.TacTacSets
  const SETS = window.TacTacSets || {};

  // ---- State ----
  let setKey = document.getElementById('setSelect').value;
  let turn = 'X';
  let board = Array(9).fill('');
  let locked = Array(9).fill(false);
  let gameOver = false;
  let qForCell = []; // 9 questions
  let activeIndex = null;
  let stickers = {X:0,O:0};
  window._tacTacSoundOn = true; // global flag used by utils

  // winLines available from game helper if needed: window.TacTacGame.winLines

  // ---- DOM ----
  const boardEl = document.getElementById('board');
  const msgBox = document.getElementById('msgBox');
  const turnChip = document.getElementById('turnChip');
  const turnText = document.getElementById('turnText');
  const teacherMode = document.getElementById('teacherMode');
  const mascot = document.getElementById('mascot');
  const bubble = document.getElementById('bubble');
  const soundBtn = document.getElementById('soundBtn');

  const modal = document.getElementById('modal');
  const dialog = document.getElementById('dialog');
  const qTextEl = document.getElementById('qText');
  const hintEl = document.getElementById('hintLine');
  const choicesEl = document.getElementById('choices');
  const feedbackEl = document.getElementById('feedbackBox');
  const closeModalBtn = document.getElementById('closeModalBtn');

  const teacherBox = document.getElementById('teacherBox');
  const teacherInput = document.getElementById('teacherInput');
  const teacherSubmit = document.getElementById('teacherSubmit');
  const teacherReveal = document.getElementById('teacherReveal');
  const teacherRevealText = document.getElementById('teacherRevealText');

  const xCount = document.getElementById('xCount');
  const oCount = document.getElementById('oCount');
  const xStars = document.getElementById('xStars');
  const oStars = document.getElementById('oStars');

  const { normalize, shuffle, soundCorrect, soundWrong, soundWin, soundDraw, playClick, playHint, playNewBoard, launchConfetti } = window.TacTacUtils;
  const { checkWinner } = window.TacTacGame;

  // ---- Utilities ----
  function setMsg(text, kind){ msgBox.classList.remove('good','bad'); if(kind) msgBox.classList.add(kind); msgBox.textContent = text; }
  function mascotSay(text, mood){ bubble.textContent = text; mascot.classList.remove('happy','sad'); if(mood) mascot.classList.add(mood); }
  function setTurn(t){ turn = t; turnChip.textContent = t; turnChip.style.background = (t==='X') ? 'var(--x)' : 'var(--o)'; turnText.textContent = (t==='X') ? 'Player X goes now' : 'Player O goes now'; }
  function switchTurn(){ setTurn(turn==='X' ? 'O' : 'X'); }

  // ---- Stickers ----
  function renderStars(){ xCount.textContent = stickers.X; oCount.textContent = stickers.O; xStars.innerHTML = ''; oStars.innerHTML=''; for(let i=0;i<stickers.X;i++){ const s=document.createElement('span'); s.className='star'; s.textContent='⭐'; xStars.appendChild(s);} for(let i=0;i<stickers.O;i++){ const s=document.createElement('span'); s.className='star'; s.textContent='⭐'; oStars.appendChild(s);} }
  function addSticker(player, pop=true){ stickers[player]++; renderStars(); const cont = (player==='X') ? xStars : oStars; const last = cont.lastElementChild; if(last && pop){ last.classList.add('pop'); setTimeout(()=>last.classList.remove('pop'), 400); } }

  // ---- Render board ----
  function clearWinHighlights(){ [...boardEl.children].forEach(c=>c.classList.remove('winCell')); }
  function highlightWinLine(line){ for(const idx of line){ const cell=boardEl.children[idx]; if(cell) cell.classList.add('winCell'); } }

  function renderBoard(){ boardEl.innerHTML=''; for(let i=0;i<9;i++){ const cell=document.createElement('div'); cell.className='cell' + ((locked[i]||board[i]||gameOver)?' disabled':''); cell.dataset.index=i; const qb=document.createElement('div'); qb.className='q'; qb.textContent='Q'+(i+1); const mark=document.createElement('div'); mark.className='mark ' + (board[i]==='X'?'x':(board[i]==='O'?'o':'')); mark.textContent=board[i]; cell.appendChild(qb); cell.appendChild(mark); if(board[i]) cell.classList.add('claimed'); cell.addEventListener('click',()=>openQuestion(i)); boardEl.appendChild(cell); } }

  // ---- Modal ----
  function openQuestion(i){
    if (gameOver || locked[i] || board[i]) return;
    activeIndex = i;
    const q = qForCell[i];
    qTextEl.textContent = q.q;
    hintEl.textContent = 'Hint: ' + (q.hint || 'Think carefully!');
    feedbackEl.className = 'feedback';
    feedbackEl.textContent = 'Pick an option. Wrong = lose your turn.';
    choicesEl.innerHTML = '';
    q.opts.forEach((opt, idx) => {
      const b = document.createElement('button');
      b.className = 'choiceBtn'; b.type = 'button';
      b.textContent = '👉 ' + opt;
      b.addEventListener('click', () => pickChoice(idx));
      choicesEl.appendChild(b);
    });
    if (teacherMode.checked) {
      teacherBox.classList.add('show'); teacherInput.value = ''; teacherRevealText.textContent = '';
    } else teacherBox.classList.remove('show');
    // small UI click sound
    try { playClick(); } catch (e) { /* ignore */ }
    modal.classList.add('open');
    mascotSay("Choose the best answer! 💪", '');
  }
  function closeModal(){ modal.classList.remove('open'); activeIndex=null; }
  function shakeDialog(){ dialog.classList.add('shake'); setTimeout(()=>dialog.classList.remove('shake'), 380); }

  function pickChoice(choiceIndex){ if(activeIndex===null) return; const q=qForCell[activeIndex]; [...choicesEl.children].forEach((btn,idx)=>{ btn.disabled=true; btn.classList.add(idx===q.correct?'good':'bad'); }); const cellEl = boardEl.children[activeIndex]; if(choiceIndex===q.correct){ board[activeIndex]=turn; locked[activeIndex]=true; addSticker(turn,true); feedbackEl.className='feedback good'; feedbackEl.textContent='✅ Correct! You earned a ⭐ sticker!'; setMsg('✅ Correct! Next player turn.', 'good'); mascotSay('Yaaay! ⭐ Sticker earned!', 'happy'); soundCorrect(); if(cellEl){ cellEl.classList.add('flash-good'); setTimeout(()=>cellEl.classList.remove('flash-good'), 520); } const result=checkWinner(board); renderBoard(); if(result?.winner==='draw'){ gameOver=true; soundDraw(); launchConfetti(700); addSticker('X',false); addSticker('O',false); setMsg('🤝 Draw! Bonus ⭐ for both players! Tap ✨ New board.', 'good'); mascotSay('Draw! Everyone gets a bonus ⭐⭐!', 'happy'); closeModal(); return; } if(result?.winner){ gameOver=true; soundWin(); launchConfetti(1100); if(result.line) highlightWinLine(result.line); addSticker(result.winner,true); addSticker(result.winner,true); addSticker(result.winner,true); setMsg(`🎉 Player ${result.winner} WINS! Winner bonus +3 ⭐! Tap ✨ New board.`, 'good'); mascotSay(`Woooo! Player ${result.winner} wins! 🏆`, 'happy'); closeModal(); return; } switchTurn(); closeModal(); }else{ feedbackEl.className='feedback bad'; feedbackEl.textContent='❌ Wrong! You lose your turn.'; setMsg('❌ Wrong answer — turn lost! Try another square.', 'bad'); mascotSay('Oops! Try the next square 😅', 'sad'); soundWrong(); shakeDialog(); if(cellEl){ cellEl.classList.add('flash-bad'); setTimeout(()=>cellEl.classList.remove('flash-bad'), 520); } switchTurn(); setTimeout(()=>closeModal(), 650); } }

  // Teacher typing
  function teacherAccept(){ if(activeIndex===null) return; const q=qForCell[activeIndex]; const user=normalize(teacherInput.value); if(!user){ teacherRevealText.textContent='Type something first 🙂'; return; } const accepted=q.accepted.map(normalize); if(accepted.includes(user)){ pickChoice(q.correct); }else{ teacherRevealText.textContent='Not accepted. Try a synonym or press Reveal.'; shakeDialog(); } }
  function teacherShow(){ if(activeIndex===null) return; teacherRevealText.textContent='Accepted: ' + qForCell[activeIndex].accepted.join(' / '); try{ playHint(); }catch(e){} }

  // Board setup
  function prepareBoardQuestions(){ qForCell = shuffle(SETS[setKey]).slice(0,9); }

  function newBoard(){
    gameOver=false; clearWinHighlights(); board=Array(9).fill(''); locked=Array(9).fill(false);
    stickers={X:0,O:0}; renderStars(); prepareBoardQuestions(); setTurn('X'); setMsg('Tap a square → choose → win squares + collect ⭐ stickers!', '');
    mascotSay('New board! Let’s collect stickers ⭐⭐⭐!', '');
    try{ playNewBoard(); }catch(e){}
    renderBoard();
  }
  function resetGame(){ gameOver=false; clearWinHighlights(); board=Array(9).fill(''); locked=Array(9).fill(false); setTurn('X'); setMsg('Reset! Same questions — try again!', ''); mascotSay('Reset! You can do it! 💪', ''); renderBoard(); }

  // Events
  document.getElementById('setSelect').addEventListener('change', e=>{ setKey=e.target.value; newBoard(); });
  document.getElementById('newBoardBtn').addEventListener('click', newBoard);
  document.getElementById('resetBtn').addEventListener('click', resetGame);

  soundBtn.addEventListener('click', ()=>{ window._tacTacSoundOn=!window._tacTacSoundOn; soundBtn.textContent = window._tacTacSoundOn ? '🔊 Sound: ON' : '🔇 Sound: OFF'; if(window._tacTacSoundOn) soundCorrect(); });

  teacherMode.addEventListener('change', ()=>{ if(modal.classList.contains('open')) teacherBox.classList.toggle('show', teacherMode.checked); });
  closeModalBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e)=>{ if(e.target===modal) closeModal(); });
  teacherSubmit.addEventListener('click', teacherAccept);
  teacherReveal.addEventListener('click', teacherShow);
  document.addEventListener('keydown', (e)=>{ if(!modal.classList.contains('open')) return; if(e.key==='Escape') closeModal(); if(teacherMode.checked && e.key==='Enter') teacherAccept(); });
  window.addEventListener('resize', ()=>{ const confettiCanvas = document.getElementById('confetti'); if(confettiCanvas && confettiCanvas.style.display==='block'){ confettiCanvas.width=window.innerWidth; confettiCanvas.height=window.innerHeight; } });

  // Init
  renderStars(); newBoard();
})();

