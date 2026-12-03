// 相位偏移 - V1双相位 V2三相位
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(500, innerWidth - 20);
const H = Math.min(650, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-phase-shift-2';
let mode, score, phase, player, obstacles, walls, gameOver, animId, lastTime;

function init() {
  cancelAnimationFrame(animId);
  score = 0; phase = 0; gameOver = false; lastTime = Date.now();
  const phaseCount = mode === 0 ? 2 : 3;
  player = { x: W / 2, y: H / 2, vx: 0, vy: 0, r: 12 };
  obstacles = []; walls = [];
  for (let i = 0; i < 5; i++) spawnWall(i);
  loop();
}

function spawnWall(index) {
  const phaseCount = mode === 0 ? 2 : 3;
  const ph = index % phaseCount;
  const type = Math.random() > 0.5 ? 'h' : 'v';
  if (type === 'h') {
    walls.push({ x: W + index * 200, y: 80 + Math.random() * (H - 200), w: 100 + Math.random() * 80, h: 10, type, phase: ph, color: ph === 0 ? '#22c55e' : (ph === 1 ? '#3b82f6' : '#f59e0b') });
  } else {
    walls.push({ x: W + index * 200, y: 80 + Math.random() * (H - 200), w: 10, h: 80 + Math.random() * 80, type, phase: ph, color: ph === 0 ? '#22c55e' : (ph === 1 ? '#3b82f6' : '#f59e0b') });
  }
}

function loop() { update(); draw(); if (!gameOver) animId = requestAnimationFrame(loop); }

function update() {
  if (gameOver) return;
  const now = Date.now();
  const dt = (now - lastTime) / 1000;
  lastTime = now;
  const accel = 0.5;
  if (keys['ArrowLeft'] || keys['a']) player.vx -= accel;
  if (keys['ArrowRight'] || keys['d']) player.vx += accel;
  if (keys['ArrowUp'] || keys['w']) player.vy -= accel;
  if (keys['ArrowDown'] || keys['s']) player.vy += accel;
  player.vx *= 0.95;
  player.vy *= 0.95;
  player.x += player.vx;
  player.y += player.vy;
  player.x = Math.max(player.r, Math.min(W - player.r, player.x));
  player.y = Math.max(player.r, Math.min(H - player.r, player.y));
  const phaseCount = mode === 0 ? 2 : 3;
  for (let w of walls) {
    w.x -= 2;
    if (w.x + w.w < 0) {
      w.x = W + 50 + Math.random() * 100;
      w.phase = (w.phase + 1) % phaseCount;
    }
    if (w.phase === phase) {
      if (player.x + player.r > w.x && player.x - player.r < w.x + w.w &&
          player.y + player.r > w.y && player.y - player.r < w.y + w.h) {
        gameOver = true;
      }
    }
  }
  score++;
  document.getElementById('score').textContent = `分数: ${score}`;
  const phaseLabels = mode === 0 ? ['A', 'B'] : ['A', 'B', 'C'];
  document.getElementById('phase').textContent = `相位: ${phaseLabels[phase]}`;
  if (gameOver) {
    const best = parseInt(localStorage.getItem(BEST_KEY) || 0);
    if (score > best) localStorage.setItem(BEST_KEY, score);
    document.getElementById('best').textContent = `最高: ${localStorage.getItem(BEST_KEY) || 0}`;
  }
}

function draw() {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, W, H);
  const phaseColors = ['#22c55e', '#3b82f6', '#f59e0b'];
  const phaseLabels = mode === 0 ? ['A', 'B'] : ['A', 'B', 'C'];
  ctx.fillStyle = phaseColors[phase] + '33';
  ctx.fillRect(0, 0, W, H);
  for (let w of walls) {
    if (w.phase === phase) {
      ctx.fillStyle = w.color;
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = w.color;
      ctx.globalAlpha = 0.15;
    }
    ctx.fillRect(w.x, w.y, w.w, w.h);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = phaseColors[phase];
  ctx.beginPath(); ctx.arc(player.x, player.y, player.r * 0.5, 0, Math.PI * 2); ctx.fill();
  // phase indicator
  for (let i = 0; i < (mode === 0 ? 2 : 3); i++) {
    ctx.fillStyle = phase === i ? phaseColors[i] : phaseColors[i] + '44';
    ctx.beginPath();
    ctx.arc(W - 30, 30 + i * 30, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(phaseLabels[i], W - 30, 34 + i * 30);
  }
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = phaseColors[phase]; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('相位碰撞', W / 2, H / 2 - 20);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#fff';
    ctx.fillText(`分数: ${score}`, W / 2, H / 2 + 20);
  }
  ctx.fillStyle = '#555'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('←→↑↓ 移动 | Q 切换相位', W / 2, H - 10);
}

let keys = {};
document.addEventListener('keydown', e => {
  keys[e.key] = true;
  if (e.key === 'q' || e.key === 'Q') {
    phase = (phase + 1) % (mode === 0 ? 2 : 3);
  }
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault();
});
document.addEventListener('keyup', e => { keys[e.key] = false; });

document.getElementById('mode-btn').onclick = () => {
  mode = mode === 0 ? 1 : 0;
  document.getElementById('mode-btn').textContent = mode === 1 ? '三相位' : '双相位';
  init();
};
document.getElementById('reset-btn').onclick = () => init();
init();
