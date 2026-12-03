// echo-chamber/js/game.js - 回声室
const C = document.getElementById('gameCanvas');
const ctx = C.getContext('2d');
const W = C.width, H = C.height;

let mode = 0, score = 0, running = false, animId = null;
let waves = [], target = null, shotsLeft = 0;
let bestV1 = parseInt(localStorage.getItem('best-echo-v1')) || 0;

// V2 state
let p2Turn = false, p1Score = 0, p2Score = 0;

function show(id) { document.getElementById(id).style.display = ''; }
function hide(id) { document.getElementById(id).style.display = 'none'; }

document.getElementById('bestDisplay').textContent = '最高分: ' + bestV1;

function randTarget() {
  const s = 20 + Math.random() * 25;
  return {
    x: s + Math.random() * (W - s * 2),
    y: s + Math.random() * (H - s * 2),
    size: s
  };
}

function startGame(m) {
  mode = m;
  score = 0;
  waves = [];
  running = true;
  p1Score = 0; p2Score = 0; p2Turn = false;
  shotsLeft = 5;
  target = randTarget();

  if (mode === 1) {
    document.getElementById('modeDisplay').textContent = '单人';
  } else {
    document.getElementById('modeDisplay').textContent = '双人';
    shotsLeft = 10; // 5 each
  }

  updateHUD();
  hide('startScreen');
  hide('endScreen');
  show('gameScreen');
  document.getElementById('levelDisplay').textContent = '1';
  document.getElementById('topDisplay').textContent = bestV1;
  if (animId) cancelAnimationFrame(animId);
  loop();
}

function backToMenu() {
  running = false;
  if (animId) cancelAnimationFrame(animId);
  hide('gameScreen');
  hide('endScreen');
  show('startScreen');
  document.getElementById('bestDisplay').textContent = '最高分: ' + bestV1;
}

function updateHUD() {
  document.getElementById('scoreDisplay').textContent = score;
  document.getElementById('topDisplay').textContent = bestV1;
}

function endGame() {
  running = false;
  if (mode === 1 && score > bestV1) {
    bestV1 = score;
    localStorage.setItem('best-echo-v1', bestV1);
  }
  document.getElementById('finalScore').textContent = score;
  document.getElementById('finalBest').textContent = bestV1;
  if (mode === 2) {
    document.getElementById('endTitle').textContent =
      p1Score > p2Score ? '🏆 玩家1胜利!' : p2Score > p1Score ? '🏆 玩家2胜利!' : '🤝 平局!';
    document.getElementById('finalScore').textContent = `P1: ${p1Score}  P2: ${p2Score}`;
  } else {
    document.getElementById('endTitle').textContent = '游戏结束';
  }
  hide('gameScreen');
  show('endScreen');
}

// Wave: expanding circle from a point, bounces off walls
function createWave(x, y) {
  return { x, y, r: 5, maxR: Math.max(W, H), speed: 3, alive: true, bounces: 0 };
}

// Simple wave-wall collision: reflect wave center conceptually
// Waves just expand and we check circle-rect collision with target
C.addEventListener('click', (e) => {
  if (!running) return;
  if (shotsLeft <= 0) return;
  const rect = C.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (W / rect.width);
  const my = (e.clientY - rect.top) * (H / rect.height);
  waves.push(createWave(mx, my));
  shotsLeft--;
  if (mode === 2) {
    p2Turn = !p2Turn;
  }
});

document.addEventListener('keydown', (e) => {
  if (e.code === 'KeyR' && running) {
    startGame(mode);
  }
});

function circleRectHit(wx, wy, wr, rx, ry, rw, rh) {
  const cx = Math.max(rx, Math.min(wx, rx + rw));
  const cy = Math.max(ry, Math.min(wy, ry + rh));
  const dx = wx - cx, dy = wy - cy;
  return dx * dx + dy * dy < wr * wr;
}

function update() {
  let hit = false;
  for (let w of waves) {
    if (!w.alive) continue;
    w.r += w.speed;

    // Check if wave hits target
    if (target && circleRectHit(w.x, w.y, w.r, target.x - target.size / 2, target.y - target.size / 2, target.size, target.size)) {
      const pts = Math.max(1, Math.floor(100 - w.r / 5));
      score += pts;
      if (mode === 2) {
        if (p2Turn) p2Score += pts; else p1Score += pts;
      }
      w.alive = false;
      hit = true;
    }

    if (w.r > w.maxR) w.alive = false;
  }

  if (hit) {
    target = randTarget();
    waves = waves.filter(w => w.alive);
    shotsLeft += mode === 1 ? 1 : 0; // V1: bonus shot per hit
    updateHUD();
  }

  waves = waves.filter(w => w.alive);

  if (shotsLeft <= 0 && waves.length === 0 && mode === 1) {
    endGame();
  }
  if (mode === 2 && shotsLeft <= 0 && waves.length === 0) {
    endGame();
  }
}

function draw() {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, W, H);

  // Draw target
  if (target) {
    ctx.fillStyle = '#ff4444';
    ctx.fillRect(target.x - target.size / 2, target.y - target.size / 2, target.size, target.size);
    ctx.strokeStyle = '#ff8888';
    ctx.lineWidth = 2;
    ctx.strokeRect(target.x - target.size / 2, target.y - target.size / 2, target.size, target.size);
  }

  // Draw waves
  for (let w of waves) {
    if (!w.alive) continue;
    const alpha = Math.max(0, 1 - w.r / w.maxR);
    ctx.strokeStyle = `rgba(0, 200, 255, ${alpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
    ctx.stroke();
    // Inner glow
    ctx.strokeStyle = `rgba(0, 255, 255, ${alpha * 0.3})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // HUD overlay on canvas
  ctx.fillStyle = '#fff';
  ctx.font = '14px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`剩余: ${shotsLeft}`, 10, 20);
  if (mode === 2) {
    ctx.fillText(`P1: ${p1Score}`, 10, 40);
    ctx.fillText(`P2: ${p2Score}`, 10, 58);
    ctx.fillStyle = p2Turn ? '#ff8800' : '#00aaff';
    ctx.fillText(p2Turn ? '>> 玩家2' : '>> 玩家1', W - 100, 20);
  }
}

function loop() {
  if (!running) return;
  update();
  draw();
  animId = requestAnimationFrame(loop);
}
