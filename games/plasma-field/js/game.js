// 等离子场 - V1经典模式 V2连锁模式
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(500, innerWidth - 20);
const H = Math.min(650, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-plasma-field';
let mode, score, combo, particles, pulses, targets, gameOver, animId, lastTime;

function init() {
  cancelAnimationFrame(animId);
  score = 0; combo = 1; gameOver = false; lastTime = Date.now();
  particles = []; pulses = []; targets = [];
  for (let i = 0; i < (mode === 0 ? 3 : 5); i++) spawnTarget();
  loop();
}

function spawnTarget() {
  targets.push({
    x: 50 + Math.random() * (W - 100),
    y: 50 + Math.random() * (H - 150),
    r: 20 + Math.random() * 15,
    color: `hsl(${Math.random() * 360},80%,60%)`,
    alive: true,
    pulsePhase: Math.random() * Math.PI * 2
  });
}

function loop() { update(); draw(); if (!gameOver) animId = requestAnimationFrame(loop); }

function update() {
  if (gameOver) return;
  const now = Date.now();
  const dt = (now - lastTime) / 1000;
  lastTime = now;
  // grow pulses
  for (let p of pulses) {
    p.r += p.speed * 60 * dt;
    p.alpha -= 0.015;
    if (p.alpha <= 0) p.alive = false;
    // check targets
    for (let t of targets) {
      if (!t.alive) continue;
      if (Math.abs(p.r - t.r) < t.r * 0.3 && Math.abs(p.x - t.x) < t.r && Math.abs(p.y - t.y) < t.r) {
        t.alive = false;
        const gained = 10 * combo;
        score += gained;
        if (mode === 1) combo++;
        for (let i = 0; i < 10; i++) {
          particles.push({ x: t.x, y: t.y, vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.5) * 8, life: 30, color: t.color });
        }
      }
    }
  }
  pulses = pulses.filter(p => p.alive);
  targets = targets.filter(t => t.alive);
  // if no pulses, decay combo
  if (pulses.length === 0 && !gameOver) combo = 1;
  if (targets.length === 0) {
    for (let i = 0; i < (mode === 0 ? 3 : 5); i++) spawnTarget();
  }
  particles = particles.filter(p => { p.x += p.vx; p.y += p.vy; p.vx *= 0.95; p.vy *= 0.95; p.life--; return p.life > 0; });
  document.getElementById('score').textContent = `能量: ${score}`;
  document.getElementById('combo').textContent = `连击: x${combo}`;
  if (gameOver) {
    const best = parseInt(localStorage.getItem(BEST_KEY) || 0);
    if (score > best) localStorage.setItem(BEST_KEY, score);
    document.getElementById('best').textContent = `最高: ${localStorage.getItem(BEST_KEY) || 0}`;
  }
}

function draw() {
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, W, H);
  for (let t of targets) {
    if (!t.alive) continue;
    t.pulsePhase += 0.05;
    const pulseR = t.r + Math.sin(t.pulsePhase) * 3;
    ctx.strokeStyle = t.color; ctx.lineWidth = 2;
    ctx.globalAlpha = 0.3;
    ctx.beginPath(); ctx.arc(t.x, t.y, pulseR + 10, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = t.color;
    ctx.beginPath(); ctx.arc(t.x, t.y, pulseR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.arc(t.x - t.r * 0.3, t.y - t.r * 0.3, t.r * 0.3, 0, Math.PI * 2); ctx.fill();
  }
  for (let p of pulses) {
    ctx.globalAlpha = p.alpha;
    ctx.strokeStyle = p.color; ctx.lineWidth = p.lineWidth;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (let p of particles) {
    ctx.globalAlpha = p.life / 30;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#00ffcc'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('能量枯竭', W / 2, H / 2 - 20);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#fff';
    ctx.fillText(`能量: ${score}`, W / 2, H / 2 + 20);
  }
  ctx.fillStyle = '#555'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('点击生成等离子脉冲环', W / 2, H - 10);
}

canvas.onclick = e => {
  if (gameOver) { init(); return; }
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const colors = ['#00ffcc','#ff00aa','#ffd700','#00ff88','#ff6644'];
  pulses.push({ x, y, r: 0, speed: 2.5, alpha: 1, color: colors[Math.floor(Math.random() * colors.length)], lineWidth: 2, alive: true });
  if (mode === 0) combo = 1;
};

document.getElementById('mode-btn').onclick = () => {
  mode = mode === 0 ? 1 : 0;
  document.getElementById('mode-btn').textContent = mode === 1 ? '连锁模式' : '经典模式';
  init();
};
document.getElementById('reset-btn').onclick = () => init();
init();
