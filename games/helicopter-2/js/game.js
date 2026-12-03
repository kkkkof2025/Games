// 直升机突击 - V1经典模式 V2燃料模式
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(500, innerWidth - 20);
const H = Math.min(700, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-helicopter-2';
let mode, score, fuel, heli, obstacles, bullets, particles, scrollY, gameOver, animId;
const GROUND_Y = H - 50;

function init() {
  cancelAnimationFrame(animId);
  score = 0; fuel = 100; gameOver = false;
  scrollY = 0;
  heli = { x: 100, y: H / 2, vy: 0, w: 50, h: 24 };
  obstacles = [];
  bullets = [];
  particles = [];
  for (let i = 0; i < 5; i++) {
    obstacles.push(createObs(W + i * 200));
  }
  loop();
}

function createObs(x) {
  const type = Math.random() > 0.5 ? 'cave' : 'enemy';
  return { x, y: type === 'cave' ? Math.random() * (GROUND_Y - 200) : 0, w: 60, h: type === 'cave' ? 120 : 50, type, alive: true };
}

function loop() { update(); draw(); if (!gameOver) animId = requestAnimationFrame(loop); }

function update() {
  if (gameOver) return;
  const gravity = 0.25;
  const thrust = mode === 1 ? -0.5 : -0.4;
  heli.vy += gravity;
  if (keys['ArrowUp'] || keys[' ']) {
    heli.vy += thrust;
    if (mode === 1) fuel -= 0.3;
  }
  heli.vy = Math.max(-8, Math.min(8, heli.vy));
  heli.y += heli.vy;
  scrollY += mode === 1 ? 4 : 3;
  if (heli.y < 0) heli.y = 0;
  if (heli.y > GROUND_Y - heli.h) { gameOver = true; }
  if (mode === 1) {
    fuel -= 0.1;
    if (fuel <= 0) { fuel = 0; gameOver = true; }
  }
  for (let o of obstacles) {
    o.x -= mode === 1 ? 4 : 3;
    if (o.x + o.w < 0) {
      obstacles.push(createObs(W + 100));
      obstacles.shift();
    }
    if (o.type === 'cave') {
      const ceiling = o.y, floor = o.y + o.h;
      if (heli.x + heli.w > o.x && heli.x < o.x + o.w &&
          (heli.y < ceiling || heli.y + heli.h > floor)) {
        gameOver = true;
      }
    } else {
      if (heli.x + heli.w > o.x && heli.x < o.x + o.w && heli.y < o.y + o.h) {
        gameOver = true;
      }
    }
  }
  for (let b of bullets) {
    b.x += 8;
    if (b.x > W) b.alive = false;
    for (let o of obstacles) {
      if (o.type === 'enemy' && b.x > o.x && b.x < o.x + o.w && b.y > o.y && b.y < o.y + o.h) {
        b.alive = false; o.alive = false; score += 30;
        for (let i = 0; i < 8; i++) {
          particles.push({ x: o.x + o.w / 2, y: o.y + o.h / 2, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, life: 20, color: '#ffd93d' });
        }
      }
    }
  }
  bullets = bullets.filter(b => b.alive);
  particles = particles.filter(p => { p.x += p.vx; p.y += p.vy; p.life--; return p.life > 0; });
  score++;
  document.getElementById('score').textContent = `分数: ${score}`;
  document.getElementById('fuel').textContent = `燃料: ${Math.floor(fuel)}`;
  if (gameOver) {
    const best = parseInt(localStorage.getItem(BEST_KEY) || 0);
    if (score > best) localStorage.setItem(BEST_KEY, score);
    document.getElementById('best').textContent = `最高: ${localStorage.getItem(BEST_KEY) || 0}`;
  }
}

function draw() {
  ctx.fillStyle = '#0a1628';
  ctx.fillRect(0, 0, W, H);
  const groundY = GROUND_Y + (scrollY % 20);
  ctx.fillStyle = '#1a3a1a';
  ctx.fillRect(0, groundY, W, H - groundY);
  for (let o of obstacles) {
    if (!o.alive) continue;
    if (o.type === 'cave') {
      ctx.fillStyle = '#0a1628';
      ctx.fillRect(o.x, 0, o.w, o.y);
      ctx.fillRect(o.x, o.y + o.h, o.w, H - o.y - o.h);
      ctx.fillStyle = '#2a4a2a';
      ctx.fillRect(o.x - 10, o.y - 10, 20, 10);
      ctx.fillRect(o.x - 10, o.y + o.h, 20, 10);
    } else {
      ctx.fillStyle = '#ff6b6b';
      ctx.beginPath();
      ctx.moveTo(o.x, o.y + o.h);
      ctx.lineTo(o.x + o.w / 2, o.y);
      ctx.lineTo(o.x + o.w, o.y + o.h);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.fillStyle = '#ffd93d';
  for (let b of bullets) { ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#fff';
  for (let p of particles) { ctx.globalAlpha = p.life / 20; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#4fc3f7';
  ctx.beginPath(); ctx.ellipse(heli.x, heli.y, heli.w / 2, heli.h / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#29b6f6';
  ctx.fillRect(heli.x + heli.w / 2 - 5, heli.y - 3, 15, 6);
  ctx.fillStyle = '#1565c0';
  ctx.fillRect(heli.x - heli.w / 2 - 8, heli.y - 3, 20, 4);
  if (heli.vy < 0) {
    ctx.fillStyle = 'rgba(255,200,0,.5)';
    ctx.beginPath();
    ctx.moveTo(heli.x, heli.y + heli.h / 2);
    ctx.lineTo(heli.x - 8, heli.y + heli.h / 2 + 15 - heli.vy * 2);
    ctx.lineTo(heli.x + 8, heli.y + heli.h / 2 + 15 - heli.vy * 2);
    ctx.closePath(); ctx.fill();
  }
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ff6b6b'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('游戏结束', W / 2, H / 2 - 20);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#fff';
    ctx.fillText(`分数: ${score}`, W / 2, H / 2 + 20);
  }
}

let keys = {};
document.addEventListener('keydown', e => { keys[e.key] = true; if (['ArrowUp', ' '].includes(e.key)) e.preventDefault(); });
document.addEventListener('keyup', e => { keys[e.key] = false; });
canvas.onclick = () => { if (gameOver) { init(); return; } bullets.push({ x: heli.x + heli.w / 2, y: heli.y, alive: true }); };

document.getElementById('mode-btn').onclick = () => {
  mode = mode === 0 ? 1 : 0;
  document.getElementById('mode-btn').textContent = mode === 1 ? '燃料模式' : '经典模式';
  init();
};
document.getElementById('reset-btn').onclick = () => init();
init();
