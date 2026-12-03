// 虚空涌动 - V1经典模式 V2混沌模式
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(500, innerWidth - 20);
const H = Math.min(650, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-void-surge';
let mode, score, wave, entities, player, particles, shootCD, gameOver, animId;

function init() {
  cancelAnimationFrame(animId);
  score = 0; wave = 1; gameOver = false; shootCD = 0;
  player = { x: W / 2, y: H - 80, r: 15, lives: 3, invincible: 0 };
  entities = [];
  particles = [];
  for (let i = 0; i < wave * 3 + 5; i++) spawnEntity();
  loop();
}

function spawnEntity() {
  const types = ['voidball', 'spike', 'swirl'];
  const type = types[Math.floor(Math.random() * types.length)];
  entities.push({
    x: Math.random() * W,
    y: -30,
    vx: (Math.random() - 0.5) * 2,
    vy: 1 + Math.random() * 2,
    r: 12 + Math.random() * 8,
    type,
    angle: Math.random() * Math.PI * 2,
    color: `hsl(${270 + Math.random() * 60},80%,60%)`,
    alive: true,
    hp: mode === 1 ? 2 : 1
  });
}

function loop() { update(); draw(); if (!gameOver) animId = requestAnimationFrame(loop); }

function update() {
  if (gameOver) return;
  if (shootCD > 0) shootCD--;
  if (player.invincible > 0) player.invincible--;
  for (let e of entities) {
    e.angle += 0.05;
    if (e.type === 'swirl') {
      e.x += Math.sin(e.angle) * 2;
      e.y += e.vy;
    } else {
      e.x += e.vx; e.y += e.vy;
      if (e.x < 0 || e.x > W) e.vx *= -1;
    }
    if (e.y > H + 50) e.alive = false;
    if (player.invincible === 0) {
      const dx = player.x - e.x, dy = player.y - e.y;
      if (Math.sqrt(dx*dx + dy*dy) < player.r + e.r) {
        player.lives--;
        player.invincible = 90;
        e.alive = false;
        if (player.lives <= 0) { gameOver = true; }
      }
    }
    // bullets hit
    for (let b of bullets) {
      if (!b.alive) continue;
      const dx = b.x - e.x, dy = b.y - e.y;
      if (Math.sqrt(dx*dx + dy*dy) < e.r + 5) {
        b.alive = false;
        e.hp--;
        if (e.hp <= 0) { e.alive = false; score += 10; }
        for (let i = 0; i < 5; i++) {
          particles.push({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, life: 15, color: e.color });
        }
      }
    }
  }
  bullets = bullets.filter(b => b.alive);
  entities = entities.filter(e => e.alive);
  if (entities.length < wave * 3 + 5) {
    for (let i = 0; i < Math.min(3, wave * 3 + 5 - entities.length); i++) spawnEntity();
  }
  if (entities.length === 0) { wave++; }
  particles = particles.filter(p => { p.x += p.vx; p.y += p.vy; p.life--; return p.life > 0; });
  document.getElementById('score').textContent = `分数: ${score}`;
  document.getElementById('wave').textContent = `波次: ${wave}`;
  if (gameOver) {
    const best = parseInt(localStorage.getItem(BEST_KEY) || 0);
    if (score > best) localStorage.setItem(BEST_KEY, score);
    document.getElementById('best').textContent = `最高: ${localStorage.getItem(BEST_KEY) || 0}`;
  }
}

let bullets = [];
function shoot() {
  if (shootCD > 0 || gameOver) return;
  bullets.push({ x: player.x, y: player.y - 20, vy: -10, alive: true });
  shootCD = 10;
}

function draw() {
  ctx.fillStyle = '#050510';
  ctx.fillRect(0, 0, W, H);
  // void grid
  ctx.strokeStyle = 'rgba(168,85,247,.1)'; ctx.lineWidth = 1;
  for (let i = 0; i < W; i += 40) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke(); }
  for (let i = 0; i < H; i += 40) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke(); }
  for (let p of particles) { ctx.globalAlpha = p.life / 15; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  for (let e of entities) {
    ctx.fillStyle = e.color;
    if (e.type === 'voidball') {
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(e.x - e.r * 0.3, e.y - e.r * 0.3, e.r * 0.4, 0, Math.PI * 2); ctx.fill();
    } else if (e.type === 'spike') {
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.angle);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const r = i % 2 === 0 ? e.r : e.r * 0.5;
        i === 0 ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    } else {
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.angle);
      ctx.beginPath(); ctx.arc(0, 0, e.r, 0, Math.PI * 2); ctx.strokeStyle = e.color; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, e.r * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
  for (let b of bullets) { ctx.fillStyle = '#a855f7'; ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); ctx.fill(); }
  const alpha = player.invincible > 0 ? (Math.sin(Date.now() / 50) * 0.3 + 0.7) : 1;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#c084fc';
  ctx.beginPath(); ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('✦', player.x, player.y);
  ctx.globalAlpha = 1;
  // lives
  for (let i = 0; i < player.lives; i++) {
    ctx.fillStyle = '#c084fc'; ctx.beginPath(); ctx.arc(W - 30 - i * 25, 20, 8, 0, Math.PI * 2); ctx.fill();
  }
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#a855f7'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('虚空吞噬', W / 2, H / 2 - 20);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#fff';
    ctx.fillText(`分数: ${score} | 波次: ${wave}`, W / 2, H / 2 + 20);
  }
}

let keys = {};
document.addEventListener('keydown', e => {
  keys[e.key] = true;
  if (['ArrowUp',' '].includes(e.key)) e.preventDefault();
});
document.addEventListener('keyup', e => { keys[e.key] = false; });
canvas.onclick = () => { if (gameOver) { init(); return; } shoot(); };

setInterval(() => {
  if (keys['ArrowLeft'] || keys['a']) player.x = Math.max(player.r, player.x - 5);
  if (keys['ArrowRight'] || keys['d']) player.x = Math.min(W - player.r, player.x + 5);
  if (keys['ArrowUp'] || keys[' ']) player.y = Math.max(player.r, player.y - 5);
  if (keys['ArrowDown'] || keys['s']) player.y = Math.min(H - player.r, player.y + 5);
  if (keys[' '] || keys['ArrowUp']) shoot();
}, 16);

document.getElementById('mode-btn').onclick = () => {
  mode = mode === 0 ? 1 : 0;
  document.getElementById('mode-btn').textContent = mode === 1 ? '混沌模式' : '经典模式';
  init();
};
document.getElementById('reset-btn').onclick = () => init();
init();
