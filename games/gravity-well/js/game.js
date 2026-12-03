// gravity-well/js/game.js - 引力井
const C = document.getElementById('gameCanvas');
const ctx = C.getContext('2d');
const W = C.width, H = C.height;

let version = 1, gameRunning = false, level = 1, launches = 0;
let bestV1 = parseInt(localStorage.getItem('best-gravity-well-v1')) || 0;
let bestV2 = parseInt(localStorage.getItem('best-gravity-well-v2')) || 0;

let particles = [], energyOrbs = [], mouseX = W / 2, mouseY = H / 2;
let mouseDown = false, fillRate = 0, targetZone = {};
let score = 0, timeLeft = 60, timerInterval = null;

const OVERLAY = document.getElementById('overlay');
const LEVEL_EL = document.getElementById('level');
const LAUNCHES_EL = document.getElementById('launches');
const BEST_EL = document.getElementById('best');

function updateBestDisplay() {
  const b = version === 1 ? bestV1 : bestV2;
  BEST_EL.textContent = b;
}

function initLevel() {
  particles = [];
  energyOrbs = [];
  score = 0;
  launches = 0;
  LAUNCHES_EL.textContent = 0;
  LEVEL_EL.textContent = level;

  if (version === 1) {
    fillRate = 0;
    targetZone = { x: W * 0.6, y: H * 0.3, w: 120, h: 80 };
  } else {
    timeLeft = 60;
    for (let i = 0; i < 5; i++) spawnOrb();
  }
}

function spawnOrb() {
  energyOrbs.push({
    x: 50 + Math.random() * (W - 100),
    y: 50 + Math.random() * (H - 100),
    r: 10 + Math.random() * 8,
    vx: (Math.random() - 0.5) * 2,
    vy: (Math.random() - 0.5) * 2,
    collected: false
  });
}

function emitParticle() {
  const angle = Math.random() * Math.PI * 2;
  const speed = 1 + Math.random() * 2;
  particles.push({
    x: mouseX, y: mouseY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 200 + Math.random() * 100,
    r: 2 + Math.random() * 2
  });
  launches++;
  LAUNCHES_EL.textContent = launches;
}

function checkV1Fill() {
  let count = 0, total = 200;
  for (let px = targetZone.x; px < targetZone.x + targetZone.w; px += 10) {
    for (let py = targetZone.y; py < targetZone.y + targetZone.h; py += 10) {
      for (let p of particles) {
        const dx = p.x - px, dy = p.y - py;
        if (dx * dx + dy * dy < 100) { count++; break; }
      }
    }
  }
  fillRate = count / total;
  if (fillRate >= 0.8) {
    score += Math.floor(fillRate * 1000);
    if (score > bestV1) { bestV1 = score; localStorage.setItem('best-gravity-well-v1', bestV1); }
    level++;
    updateBestDisplay();
    OVERLAY.classList.remove('hidden');
    document.getElementById('overlay').querySelector('h2').textContent = '✅ 过关!';
    document.getElementById('overlay').querySelector('p').textContent = `填充率 ${Math.floor(fillRate * 100)}%, 得分 ${score}`;
    document.getElementById('startBtn').textContent = '下一关';
  }
}

function checkV2Collect() {
  for (let orb of energyOrbs) {
    if (orb.collected) continue;
    for (let p of particles) {
      const dx = p.x - orb.x, dy = p.y - orb.y;
      if (dx * dx + dy * dy < (orb.r + p.r) * (orb.r + p.r)) {
        orb.collected = true;
        score += 100;
        break;
      }
    }
  }
  energyOrbs = energyOrbs.filter(o => !o.collected);
  if (energyOrbs.length === 0) {
    for (let i = 0; i < 5 + level * 2; i++) spawnOrb();
    level++;
    LEVEL_EL.textContent = level;
  }
  if (score > bestV2) { bestV2 = score; localStorage.setItem('best-gravity-well-v2', bestV2); }
  updateBestDisplay();
}

function update() {
  // Emit particles on hold
  if (mouseDown && gameRunning) {
    for (let i = 0; i < 3; i++) emitParticle();
  }

  const gx = version === 1 ? W / 2 : mouseX;
  const gy = version === 1 ? H / 2 : mouseY;
  const strength = version === 1 ? 50 : (mouseDown ? 200 : 0);

  for (let p of particles) {
    const dx = gx - p.x, dy = gy - p.y;
    const dist = Math.max(20, Math.sqrt(dx * dx + dy * dy));
    const f = strength / (dist * dist) * 10;
    p.vx += (dx / dist) * f;
    p.vy += (dy / dist) * f;
    p.vx *= 0.99;
    p.vy *= 0.99;
    p.x += p.vx;
    p.y += p.vy;
    p.life--;

    // Bounce walls
    if (p.x < 0) { p.x = 0; p.vx *= -0.5; }
    if (p.x > W) { p.x = W; p.vx *= -0.5; }
    if (p.y < 0) { p.y = 0; p.vy *= -0.5; }
    if (p.y > H) { p.y = H; p.vy *= -0.5; }
  }

  particles = particles.filter(p => p.life > 0);
  if (particles.length > 500) particles.splice(0, particles.length - 500);

  if (version === 2) {
    for (let orb of energyOrbs) {
      orb.x += orb.vx; orb.y += orb.vy;
      if (orb.x < orb.r || orb.x > W - orb.r) orb.vx *= -1;
      if (orb.y < orb.r || orb.y > H - orb.r) orb.vy *= -1;
    }
    checkV2Collect();
  }

  if (version === 1 && particles.length > 20) checkV1Fill();
}

function draw() {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, W, H);

  // Gravity center
  const gx = version === 1 ? W / 2 : mouseX;
  const gy = version === 1 ? H / 2 : mouseY;
  const grd = ctx.createRadialGradient(gx, gy, 0, gx, gy, 80);
  grd.addColorStop(0, 'rgba(255, 102, 170, 0.4)');
  grd.addColorStop(1, 'rgba(255, 102, 170, 0)');
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.arc(gx, gy, 80, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff66aa';
  ctx.beginPath();
  ctx.arc(gx, gy, 6, 0, Math.PI * 2);
  ctx.fill();

  // Target zone (V1)
  if (version === 1) {
    ctx.strokeStyle = '#44ff88';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(targetZone.x, targetZone.y, targetZone.w, targetZone.h);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(68, 255, 136, 0.1)';
    ctx.fillRect(targetZone.x, targetZone.y, targetZone.w, targetZone.h);
    // Fill rate
    ctx.fillStyle = '#44ff88';
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`填充: ${Math.floor(fillRate * 100)}%`, targetZone.x, targetZone.y - 8);
  }

  // Energy orbs (V2)
  if (version === 2) {
    for (let orb of energyOrbs) {
      ctx.fillStyle = '#ffcc00';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ff8800';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`得分: ${score}  剩余球: ${energyOrbs.length}`, 10, 20);
  }

  // Particles
  for (let p of particles) {
    const alpha = Math.min(1, p.life / 50);
    ctx.fillStyle = `rgba(100, 200, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gravity well icon
  ctx.font = '20px serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌀', gx, gy + 7);
}

function gameLoop() {
  if (gameRunning) update();
  draw();
  requestAnimationFrame(gameLoop);
}

C.addEventListener('mousemove', (e) => {
  const r = C.getBoundingClientRect();
  mouseX = (e.clientX - r.left) * (W / r.width);
  mouseY = (e.clientY - r.top) * (H / r.height);
});

C.addEventListener('mousedown', (e) => {
  if (!gameRunning) return;
  mouseDown = true;
});

C.addEventListener('mouseup', () => { mouseDown = false; });

document.querySelectorAll('.version-tab').forEach(t => {
  t.addEventListener('click', () => {
    document.querySelectorAll('.version-tab').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    version = parseInt(t.dataset.v);
    level = 1;
    updateBestDisplay();
    OVERLAY.classList.remove('hidden');
    document.getElementById('overlay').querySelector('h2').textContent = '🌀 引力井';
    document.getElementById('overlay').querySelector('p').textContent =
      version === 1 ? '按住鼠标发射粒子，填充绿色区域到80%!' : '按住鼠标吸引粒子收集金色球!';
    document.getElementById('startBtn').textContent = '开始游戏';
    gameRunning = false;
  });
});

document.getElementById('startBtn').addEventListener('click', () => {
  gameRunning = true;
  level = level || 1;
  initLevel();
  OVERLAY.classList.add('hidden');
});

document.addEventListener('keydown', (e) => {
  if (e.code === 'KeyR' && gameRunning) {
    level = 1;
    initLevel();
  }
});

updateBestDisplay();
initLevel();
gameLoop();
