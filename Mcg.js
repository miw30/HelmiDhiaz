// ══════════════════════════════
//  STORAGE HELPERS
// ══════════════════════════════
const DB = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

function getUsers() { return DB.get('mcg_users') || {}; }
function saveUsers(u) { DB.set('mcg_users', u); }
function getSession() { return DB.get('mcg_session') || null; }
function setSession(u) { DB.set('mcg_session', u); }
function clearSession() { localStorage.removeItem('mcg_session'); }

function getUserData(username) {
  const users = getUsers();
  return users[username] || null;
}

function updateUserData(username, data) {
  const users = getUsers();
  users[username] = { ...users[username], ...data };
  saveUsers(users);
}

// ══════════════════════════════
//  STATE
// ══════════════════════════════
let currentUser = null;
let gameState = {};
let settings = { mode: 'standard', difficulty: 'medium' };

const EMOJIS = ['🍎','🍊','🍋','🍇','🍓','🍑','🍍','🥝','🍒','🫐','🌸','🌺','🌻','🦋','🐸','🐙','🦊','🐧','🦄','🍄'];
const DIFF_CONFIG = {
  easy:   { cols: 4, pairs: 6,  label: 'Mudah'  },
  medium: { cols: 4, pairs: 8,  label: 'Sedang' },
  hard:   { cols: 5, pairs: 10, label: 'Sulit'  },
};
const DIFF_KEYS = ['easy', 'medium', 'hard'];

// ══════════════════════════════
//  AUTH
// ══════════════════════════════
function switchTab(tab) {
  document.getElementById('login-form').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('register-form').style.display = tab === 'register' ? 'block' : 'none';
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-register').classList.toggle('active', tab === 'register');
  document.getElementById('auth-msg').textContent = '';
}

function showAuthMsg(msg, isError = true) {
  const el = document.getElementById('auth-msg');
  el.textContent = msg;
  el.className = 'auth-msg ' + (isError ? 'error' : 'success');
}

function doLogin() {
  const u = document.getElementById('login-user').value.trim();
  const p = document.getElementById('login-pass').value;
  if (!u || !p) return showAuthMsg('Isi semua kolom.');
  const users = getUsers();
  if (!users[u]) return showAuthMsg('Username tidak ditemukan.');
  if (users[u].password !== btoa(p)) return showAuthMsg('Password salah.');
  setSession(u);
  currentUser = u;
  loadSettings();
  showPage('menu-page');
  updateMenuStats();
}

function doRegister() {
  const u = document.getElementById('reg-user').value.trim();
  const p = document.getElementById('reg-pass').value;
  const p2 = document.getElementById('reg-pass2').value;
  if (!u || !p || !p2) return showAuthMsg('Isi semua kolom.');
  if (u.length < 3) return showAuthMsg('Username minimal 3 karakter.');
  if (p.length < 4) return showAuthMsg('Password minimal 4 karakter.');
  if (p !== p2) return showAuthMsg('Password tidak cocok.');
  const users = getUsers();
  if (users[u]) return showAuthMsg('Username sudah dipakai.');
  users[u] = { password: btoa(p), bestScore: 0, bestLevel: 1, gamesPlayed: 0, settings: { mode: 'standard', difficulty: 'medium' } };
  saveUsers(users);
  showAuthMsg('Akun berhasil dibuat! Silakan masuk.', false);
  setTimeout(() => switchTab('login'), 1200);
}

function doLogout() {
  clearSession();
  currentUser = null;
  showPage('auth-page');
}

// ══════════════════════════════
//  PAGE NAVIGATION
// ══════════════════════════════
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  if (id === 'hs-page') renderHighScore();
}

// ══════════════════════════════
//  MENU
// ══════════════════════════════
function updateMenuStats() {
  if (!currentUser) return;
  const d = getUserData(currentUser);
  document.getElementById('menu-username').textContent = currentUser;
  document.getElementById('menu-best-score').textContent = d?.bestScore || 0;
  document.getElementById('menu-best-level').textContent = d?.bestLevel || 1;
  document.getElementById('menu-games').textContent = d?.gamesPlayed || 0;
}

// ══════════════════════════════
//  SETTINGS
// ══════════════════════════════
function loadSettings() {
  const d = getUserData(currentUser);
  settings = d?.settings || { mode: 'standard', difficulty: 'medium' };
  renderSettingsUI();
}

function renderSettingsUI() {
  document.getElementById('mode-standard-btn').classList.toggle('active', settings.mode === 'standard');
  document.getElementById('mode-manual-btn').classList.toggle('active', settings.mode === 'manual');
  const isManual = settings.mode === 'manual';
  ['easy','medium','hard'].forEach(d => {
    const el = document.getElementById('dopt-' + d);
    el.classList.toggle('disabled', !isManual);
    el.classList.toggle('active', isManual && settings.difficulty === d);
  });
}

function setMode(m) {
  settings.mode = m;
  if (m === 'standard') settings.difficulty = 'medium';
  renderSettingsUI();
}

function setDiff(d) {
  if (settings.mode !== 'manual') return;
  settings.difficulty = d;
  renderSettingsUI();
}

function setFbType(t) {
  ['keluhan','saran','lain'].forEach(x => document.getElementById('fb-'+x).classList.toggle('active', x === t));
  settings._fbType = t;
}

function saveSettings() {
  updateUserData(currentUser, { settings });
  const el = document.getElementById('save-confirm');
  el.textContent = '✓ Pengaturan disimpan!';
  setTimeout(() => el.textContent = '', 2000);
}

function submitFeedback() {
  const txt = document.getElementById('feedback-text').value.trim();
  if (!txt) return;
  const type = settings._fbType || 'keluhan';
  const feedbacks = DB.get('mcg_feedback') || [];
  feedbacks.push({ user: currentUser, type, text: txt, time: Date.now() });
  DB.set('mcg_feedback', feedbacks);
  document.getElementById('feedback-text').value = '';
  const el = document.getElementById('fb-msg');
  el.textContent = '✓ Terima kasih! Feedback kamu sudah dikirim.';
  setTimeout(() => el.textContent = '', 2500);
}

// ══════════════════════════════
//  SCORING
// ══════════════════════════════
function calcScore(level, pairs, moves, timeSeconds) {
  const base = pairs * 100;
  const movePenalty = Math.max(0, moves - pairs) * 5;
  const timeBonus = Math.max(0, 60 - timeSeconds) * 2;
  const levelMult = 1 + (level - 1) * 0.15;
  return Math.round((base - movePenalty + timeBonus) * levelMult);
}

// ══════════════════════════════
//  GAME ENGINE
// ══════════════════════════════
function getDiffForLevel(level) {
  if (settings.mode === 'manual') return settings.difficulty;
  // Standard: random but weighted — higher level = more hard
  const r = Math.random();
  if (level <= 3) return r < 0.6 ? 'easy' : r < 0.9 ? 'medium' : 'hard';
  if (level <= 7) return r < 0.25 ? 'easy' : r < 0.7 ? 'medium' : 'hard';
  return r < 0.15 ? 'easy' : r < 0.5 ? 'medium' : 'hard';
}

function startGame() {
  gameState.level = gameState.level || 1;
  gameState.totalScore = gameState.totalScore || 0;
  beginLevel();
  showPage('game-page');
}

function beginLevel() {
  const diff = getDiffForLevel(gameState.level);
  const cfg = DIFF_CONFIG[diff];
  const emojis = shuffle([...EMOJIS]).slice(0, cfg.pairs);
  const deck = shuffle([...emojis, ...emojis]);

  gameState = {
    ...gameState,
    diff, cfg, deck,
    flipped: [], matched: 0,
    moves: 0, timer: 0, timerID: null, started: false,
  };

  document.getElementById('level-display').textContent = gameState.level;
  document.getElementById('g-moves').textContent = 0;
  document.getElementById('g-matched').textContent = 0;
  document.getElementById('g-timer').textContent = '0s';
  document.getElementById('game-msg').textContent = `Level ${gameState.level} · ${cfg.label} · Klik kartu untuk mulai!`;
  document.getElementById('win-banner').style.display = 'none';

  const board = document.getElementById('board');
  board.style.gridTemplateColumns = `repeat(${cfg.cols}, 1fr)`;
  const cellSize = Math.min(Math.floor((Math.min(window.innerWidth, 520) - 32 - (cfg.cols-1)*8) / cfg.cols), 88);
  board.style.maxWidth = (cfg.cols * cellSize + (cfg.cols-1)*8) + 'px';
  board.innerHTML = '';

  deck.forEach((emoji, i) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.emoji = emoji;
    card.innerHTML = `<div class="card-face card-back">🎴</div><div class="card-face card-front">${emoji}</div>`;
    card.addEventListener('click', () => onCardClick(card));
    board.appendChild(card);
  });
}

function onCardClick(card) {
  if (gameState.locked || card.classList.contains('flipped') || card.classList.contains('matched')) return;
  if (!gameState.started) { gameState.started = true; startGameTimer(); }
  card.classList.add('flipped');
  gameState.flipped.push(card);
  if (gameState.flipped.length === 2) {
    gameState.locked = true;
    gameState.moves++;
    document.getElementById('g-moves').textContent = gameState.moves;
    const [a, b] = gameState.flipped;
    if (a.dataset.emoji === b.dataset.emoji) {
      setTimeout(() => {
        a.classList.add('matched'); b.classList.add('matched');
        gameState.matched++;
        gameState.flipped = [];
        gameState.locked = false;
        document.getElementById('g-matched').textContent = gameState.matched;
        document.getElementById('game-msg').textContent = '✓ Cocok!';
        if (gameState.matched === gameState.cfg.pairs) onLevelComplete();
      }, 450);
    } else {
      document.getElementById('game-msg').textContent = 'Belum cocok, coba lagi!';
      setTimeout(() => {
        a.classList.remove('flipped'); b.classList.remove('flipped');
        gameState.flipped = []; gameState.locked = false;
        document.getElementById('game-msg').textContent = '';
      }, 850);
    }
  }
}

function startGameTimer() {
  if (gameState.timerID) clearInterval(gameState.timerID);
  gameState.timerID = setInterval(() => {
    gameState.timer++;
    document.getElementById('g-timer').textContent = gameState.timer + 's';
  }, 1000);
}

function stopGameTimer() { clearInterval(gameState.timerID); gameState.timerID = null; }

function onLevelComplete() {
  stopGameTimer();
  const score = calcScore(gameState.level, gameState.cfg.pairs, gameState.moves, gameState.timer);
  gameState.levelScore = score;
  gameState.totalScore = (gameState.totalScore || 0) + score;

  // save highscore
  const d = getUserData(currentUser);
  const newBest = Math.max(d?.bestScore || 0, gameState.totalScore);
  const newLevel = Math.max(d?.bestLevel || 1, gameState.level);
  updateUserData(currentUser, {
    bestScore: newBest,
    bestLevel: newLevel,
    gamesPlayed: (d?.gamesPlayed || 0) + (gameState.level === 1 ? 1 : 0),
  });

  document.getElementById('win-banner').style.display = 'block';
  document.getElementById('win-stats-text').textContent =
    `${gameState.cfg.label} · ${gameState.moves} langkah · ${gameState.timer} detik`;
  document.getElementById('win-score-display').textContent = `+${score} poin`;
  document.getElementById('game-msg').textContent = '';
}

function nextLevel() {
  gameState.level++;
  // update games played only at level 1 start; update bestLevel continuously
  const d = getUserData(currentUser);
  const newLevel = Math.max(d?.bestLevel || 1, gameState.level);
  updateUserData(currentUser, { bestLevel: newLevel });
  beginLevel();
}

function confirmQuit() {
  stopGameTimer();
  gameState = {};
  showPage('menu-page');
  updateMenuStats();
}

// ══════════════════════════════
//  HIGH SCORE
// ══════════════════════════════
function renderHighScore() {
  const users = getUsers();
  const list = Object.entries(users)
    .map(([name, d]) => ({ name, score: d.bestScore || 0, level: d.bestLevel || 1 }))
    .sort((a, b) => b.score - a.score || b.level - a.level);

  const container = document.getElementById('hs-list');
  if (list.length === 0) {
    container.innerHTML = '<div class="hs-empty">Belum ada skor. Jadilah yang pertama!</div>';
    return;
  }
  const rankClass = (i) => i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
  const rankSymbol = (i) => i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : (i+1);
  container.innerHTML = list.map((r, i) => `
    <div class="hs-row ${r.name === currentUser ? 'me' : ''}">
      <div class="hs-rank ${rankClass(i)}">${rankSymbol(i)}</div>
      <div class="hs-name">${r.name}${r.name === currentUser ? '<span class="you-tag">Kamu</span>' : ''}</div>
      <div class="hs-level">Lv.${r.level}</div>
      <div class="hs-score">${r.score.toLocaleString()}</div>
    </div>`).join('');
}

// ══════════════════════════════
//  UTILS
// ══════════════════════════════
function shuffle(arr) {
  for (let i = arr.length-1; i > 0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]] = [arr[j],arr[i]];
  }
  return arr;
}

// ══════════════════════════════
//  INIT
// ══════════════════════════════
(function init() {
  const session = getSession();
  if (session && getUserData(session)) {
    currentUser = session;
    loadSettings();
    updateMenuStats();
    showPage('menu-page');
  }
})();