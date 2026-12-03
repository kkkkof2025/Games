// 虚空奔跑者 - V1传送门模式 V2相位模式
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(500, innerWidth - 20);
const H = Math.min(700, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-void-runner';
let mode, player, obstacles, portals, speed, score, groundY, phase, phaseAlpha, gameOver, animId, scrollX;

function init() {
  cancelAnimationFrame(animId);
  score = 0; speed = 4; groundY = H - 60; phase = 0; phaseAlpha = 0; gameOver = false; scrollX = 0;
  player = { x: 80, y: groundY - 30, vy: 0, w: 20, h: 30, onGround: true };
  obstacles = []; portals = [];
  for (let i = 0; i < 5; i++) spawnObstacle(W + i * 200);
  loop();
}

function spawnObstacle(x) {
  const types = ['block', 'spike', 'gap'];
  const type = types[Math.floor(Math.random() * types.length)];
  obstacles.push({ x, type, w: type === 'gap' ? 80 : 40, h: type === 'block' ? 40 : 20, alive: true });
  if (mode === 0 && Math.random() > 0.6) {
    portals.push({ x: x + 50, y: groundY - 120, targetX: x + 300, r: 20 });
  }
}

function loop() { update(); draw(); if (!gameOver) animId = requestAnimationFrame(loop); }

function update() {
  if (gameOver) return;
  score += Math.floor(speed / 4);
  speed = 4 + Math.floor(score / 500) * 0.5;
  scrollX += speed;
  player.vy += 0.6;
  player.y += player.vy;
  if (player.y >= groundY - player.h) {
    player.y = groundY - player.h;
    player.vy = 0;
    player.onGround = true;
  }
  for (let o of obstacles) {
    o.x -= speed;
    if (o.x + o.w < 0) { o.alive = false; }
    if (!o.alive) continue;
    if (mode === 0 && phase > 0) continue;
    const px = player.x, py = player.y, pw = player.w, ph = player.h;
    if (o.type === 'gap') {
      if (px + pw > o.x && px < o.x + o.w && py + ph >= groundY) {
        gameOver = true;
      }
    } else {
      if (px + pw > o.x && px < o.x + o.w && py + ph > groundY - o.h) {
        gameOver = true;
      }
    }
  }
  for (let p of portals) {
    p.x -= speed;
    const dx = player.x + player.w / 2 - p.x, dy = player.y + player.h / 2 - p.y;
    if (Math.sqrt(dx*dx + dy*dy) < p.r + 10) {
      player.x = p.targetX - 80;
    }
  }
  obstacles = obstacles.filter(o => o.alive);
  portals = portals.filter(p => p.x > -50);
  while (obstacles.length < 5) { spawnObstacle(obstacles[obstacles.length - 1].x + 150 + Math.random() * 100); }
  if (mode === 1) {
    phase = (phase + 0.02) % (Math.PI * 2);
    phaseAlpha = Math.abs(Math.sin(phase)) * 0.5;
  }
  document.getElementById('score').textContent = `距离: ${Math.floor(score / 10)}m`;
  document.getElementById('speed').textContent = `速度: ${speed.toFixed(1)}x`;
  if (gameOver) {
    const best = parseInt(localStorage.getItem(BEST_KEY) || 0);
    const dist = Math.floor(score / 10);
    if (dist > best) localStorage.setItem(BEST_KEY, dist);
    document.getElementById('best').textContent = `最高: ${localStorage.getItem(BEST_KEY) || 0}m`;
  }
}

function draw() {
  ctx.fillStyle = '#050510';
  ctx.fillRect(0, 0, W, H);
  // stars
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 50; i++) {
    const sx = (i * 137 + scrollX * 0.2) % W;
    const sy = (i * 97) % (H - 100);
    ctx.globalAlpha = 0.3 + Math.sin(Date.now() / 500 + i) * 0.2;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // ground
  ctx.fillStyle = '#1a1a3e';
  ctx.fillRect(0, groundY, W, H - groundY);
  ctx.strokeStyle = '#2a2a5e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(W, groundY); ctx.stroke();
  // obstacles
  for (let o of obstacles) {
    if (!o.alive) continue;
    if (o.type === 'block') {
      ctx.fillStyle = '#2a1a3a';
      ctx.fillRect(o.x, groundY - o.h, o.w, o.h);
      ctx.strokeStyle = '#ff00aa'; ctx.lineWidth = 1;
      ctx.strokeRect(o.x, groundY - o.h, o.w, o.h);
    } else if (o.type === 'spike') {
      ctx.fillStyle = '#ff00aa';
      for (let i = 0; i < o.w; i += 15) {
        ctx.beginPath();
        ctx.moveTo(o.x + i, groundY);
        ctx.lineTo(o.x + i + 7, groundY - o.h);
        ctx.lineTo(o.x + i + 14, groundY);
        ctx.closePath(); ctx.fill();
      }
    } else {
      ctx.fillStyle = '#050510';
      ctx.fillRect(o.x, groundY, o.w, H - groundY);
    }
  }
  // portals
  for (let p of portals) {
    ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.6, 0, Math.PI * 2); ctx.stroke();
  }
  // player
  ctx.globalAlpha = mode === 1 ? (1 - phaseAlpha) : 1;
  ctx.fillStyle = '#ff00aa';
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle = '#fff';
  ctx.fillRect(player.x + 4, player.y + 5, 4, 4);
  ctx.fillRect(player.x + 12, player.y + 5, 4, 4);
  ctx.globalAlpha = 1;
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ff00aa'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('虚空坠落', W / 2, H / 2 - 20);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#fff';
    ctx.fillText(`距离: ${Math.floor(score / 10)}m`, W / 2, H / 2 + 20);
  }
  ctx.fillStyle = '#555'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('空格键跳跃', W / 2, H - 10);
}

let keys = {};
document.addEventListener('keydown', e => {
  if (e.key === ' ' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (player.onGround && !gameOver) {
      player.vy = -12;
      player.onGround = false;
    } else if (gameOver) {
      init();
    }
    keys[e.key] = true;
  }
});
document.addEventListener('keyup', e => { keys[e.key] = false; });
canvas.onclick = () => { if (gameOver) { init(); return; } if (player.onGround) { player.vy = -12; player.onGround = false; } };

document.getElementById('mode-btn').onclick = () => {
  mode = mode === 0 ? 1 : 0;
  document.getElementById('mode-btn').textContent = mode === 1 ? '相位模式' : '传送门模式';
  init();
};
document.getElementById('reset-btn').onclick = () => init();
init();
