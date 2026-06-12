const ALL_EMOJIS = ['🍎','🍊','🍋','🍇','🍓','🍑','🍍','🥝','🍒','🫐'];
let state = { cards:[], flipped:[], matched:0, moves:0, locked:false, timer:0, timerID:null, started:false, total:0 };

function getDimensions() {
  const d = document.getElementById('diff-select').value;
  if (d === 'easy') return { cols: 4, pairs: 6 };
  if (d === 'hard') return { cols: 5, pairs: 10 };
  return { cols: 4, pairs: 8 };
}

function shuffle(arr) {
  for (let i = arr.length-1; i > 0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]] = [arr[j],arr[i]];
  }
  return arr;
}

function startTimer() {
  if (state.timerID) clearInterval(state.timerID);
  state.timerID = setInterval(() => {
    state.timer++;
    document.getElementById('timer').textContent = state.timer + 's';
  }, 1000);
}

function stopTimer() { clearInterval(state.timerID); state.timerID = null; }

function initGame() {
  stopTimer();
  const { cols, pairs } = getDimensions();
  const emojis = shuffle([...ALL_EMOJIS]).slice(0, pairs);
  const deck = shuffle([...emojis, ...emojis]);
  state = { cards:deck, flipped:[], matched:0, moves:0, locked:false, timer:0, timerID:null, started:false, total:pairs };

  document.getElementById('moves').textContent = 0;
  document.getElementById('matched-count').textContent = 0;
  document.getElementById('timer').textContent = '0s';
  document.getElementById('msg').textContent = 'Klik kartu untuk mulai bermain!';
  document.getElementById('win-banner').style.display = 'none';

  const board = document.getElementById('board');
  board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  board.innerHTML = '';

  deck.forEach((emoji, i) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.index = i;
    card.dataset.emoji = emoji;
    card.innerHTML = `<div class="card-face card-back">🎴</div><div class="card-face card-front">${emoji}</div>`;
    card.addEventListener('click', () => onCardClick(card));
    board.appendChild(card);
  });
}

function onCardClick(card) {
  if (state.locked) return;
  if (card.classList.contains('flipped') || card.classList.contains('matched')) return;
  if (!state.started) { state.started = true; startTimer(); }
  card.classList.add('flipped');
  state.flipped.push(card);
  if (state.flipped.length === 2) {
    state.locked = true;
    state.moves++;
    document.getElementById('moves').textContent = state.moves;
    const [a, b] = state.flipped;
    if (a.dataset.emoji === b.dataset.emoji) {
      // DIUBAH: Begitu cocok, langsung berikan kelas 'matched' tanpa jeda waktu melipat kembali.
      // Kartu dikunci dalam posisi terbuka.
      a.classList.add('matched'); 
      b.classList.add('matched');
      state.matched++; 
      state.flipped = []; 
      state.locked = false;
      document.getElementById('matched-count').textContent = state.matched;
      document.getElementById('msg').textContent = '✓ Cocok! Terus semangat!';
      if (state.matched === state.total) onWin();
    } else {
      document.getElementById('msg').textContent = 'Belum cocok, coba lagi!';
      setTimeout(() => {
        a.classList.remove('flipped'); b.classList.remove('flipped');
        state.flipped = []; state.locked = false;
        document.getElementById('msg').textContent = 'Temukan pasangan yang cocok!';
      }, 900);
    }
  }
}

function onWin() {
  stopTimer();
  const banner = document.getElementById('win-banner');
  banner.style.display = 'block';
  document.getElementById('win-text').textContent = `Selamat! Semua cocok dalam ${state.moves} langkah & ${state.timer} detik!`;
  document.getElementById('msg').textContent = '';
}

document.getElementById('restart-btn').addEventListener('click', initGame);
document.getElementById('play-again-btn').addEventListener('click', initGame);
document.getElementById('diff-select').addEventListener('change', initGame);

initGame();