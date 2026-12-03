// Simon Says - V1经典记忆 V2逆向记忆
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(350, innerWidth - 20);
const H = Math.min(400, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-simon-v2';
const COLORS = ['#f44336','#2196f3','#4caf50','#ffeb3b'];
const FREQS = [262, 330, 392, 523];
let mode, level, score, seq, playerSeq, timeout, isShowing, gameOver;

function init() {
  mode = document.getElementById('mode-btn').dataset.mode === '2' ? 2 : 1;
  level = 1; score = 0; seq = []; playerSeq = []; gameOver = false;
  isShowing = false;
  updateInfo();
  nextRound();
}

function updateInfo() {
  document.getElementById('level').textContent = `关卡: ${level}`;
  document.getElementById('score').textContent = `分数: ${score}`;
  const best = localStorage.getItem(BEST_KEY);
  document.getElementById('best').textContent = `纪录: ${best || 0}`;
}

function nextRound() {
  seq.push(Math.floor(Math.random() * 4));
  playerSeq = [];
  setTimeout(() => showSeq(), 600);
}

function showSeq() {
  isShowing = true;
  let i = 0;
  const interval = setInterval(() => {
    flash(seq[i]);
    i++;
    if (i >= seq.length) clearInterval(interval);
  }, mode === 1 ? 600 : 400);
}

function flash(idx) {
  ctx.fillStyle = COLORS[idx];
  ctx.beginPath();
  ctx.arc(W/2, H/2 - 20, 60, 0, Math.PI * 2);
  ctx.fill();
  try { new (window.AudioContext || window.webkitAudioContext)().createOscillator().connect(window).start } catch(e) {}
  setTimeout(() => draw(), 300);
}

function draw() {
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI / 2) - Math.PI / 4;
    const x = W/2 + Math.cos(a) * 80;
    const y = H/2 - 20 + Math.sin(a) * 80;
    ctx.fillStyle = COLORS[i];
    ctx.beginPath();
    ctx.arc(x, y, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.fillStyle = '#555';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(mode === 1 ? 'V1 经典模式' : 'V2 逆向模式 - 倒序点击', W/2, H - 20);
  ctx.fillText(gameOver ? '游戏结束' : isShowing ? '观看中...' : '你的回合', W/2, H/2 + 80);
}

function getBtn(x, y) {
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI / 2) - Math.PI / 4;
    const bx = W/2 + Math.cos(a) * 80;
    const by = H/2 - 20 + Math.sin(a) * 80;
    const dx = x - bx, dy = y - by;
    if (dx*dx + dy*dy < 50*50) return i;
  }
  return -1;
}

canvas.onclick = e => {
  if (isShowing || gameOver) return;
  const rect = canvas.getBoundingClientRect();
  const idx = getBtn(e.clientX - rect.left, e.clientY - rect.top);
  if (idx === -1) return;
  flash(idx);
  playerSeq.push(idx);
  const expected = mode === 1 ? playerSeq.length - 1 : seq.length - playerSeq.length;
  if (playerSeq[playerSeq.length - 1] !== seq[expected]) {
    gameOver = true;
    if (score > parseInt(localStorage.getItem(BEST_KEY) || '0')) localStorage.setItem(BEST_KEY, score);
    setTimeout(() => { alert('💔 游戏结束! 得分: ' + score); init(); }, 300);
    return;
  }
  if (playerSeq.length === seq.length) {
    score += level * 10;
    level++;
    updateInfo();
    setTimeout(nextRound, 800);
  }
};

document.getElementById('mode-btn').onclick = () => {
  const cur = document.getElementById('mode-btn').dataset.mode || '1';
  const next = cur === '1' ? '2' : '1';
  document.getElementById('mode-btn').dataset.mode = next;
  document.getElementById('mode-btn').textContent = next === '1' ? 'V2 逆向' : 'V1 经典';
  init();
};
document.getElementById('reset-btn').onclick = () => init();

init(); draw();