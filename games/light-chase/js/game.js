// 光影猎手 - V1追逐模式 V2幽灵模式
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(460, innerWidth - 20);
const H = Math.min(460, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-light-chase';
let player, ghosts, score, gameTime, gameLoop, mode, bestScore;

function init() {
  mode = document.getElementById('mode-btn').dataset.mode === '2' ? 2 : 1;
  player = { x: W / 2, y: H / 2, r: 12 };
  ghosts = [];
  score = 0; gameTime = 60;
  bestScore = parseInt(localStorage.getItem(BEST_KEY) || '0');
  spawnGhosts();
  if (gameLoop) clearInterval(gameLoop);
  gameLoop = setInterval(() => {
    gameTime--;
    document.getElementById('time').textContent = `时间: ${gameTime}s`;
    if (gameTime <= 0) {
      clearInterval(gameLoop);
      if (score > bestScore) localStorage.setItem(BEST_KEY, score);
      alert(`⏱️ 时间到! 捕获: ${score}`);
    }
    update(); draw();
  }, 1000);
  updateInfo(); draw();
}

function spawnGhosts() {
  ghosts = [];
  const n = mode === 1 ? 5 : 8;
  for (let i = 0; i < n; i++) {
    ghosts.push({
      x: Math.random() * (W - 60) + 30,
      y: Math.random() * (H - 100) + 50,
      r: 10, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3,
      alpha: mode === 2 ? 0.4 : 1, type: i % 2
    });
  }
}

function update() {
  // move player slightly toward mouse (simplified)
  player.x += (W / 2 - player.x) * 0.05;
  player.y += (H / 2 - player.y) * 0.05;
  // move ghosts
  for (const g of ghosts) {
    g.x += g.vx; g.y += g.vy;
    if (g.x < g.r || g.x > W - g.r) g.vx *= -1;
    if (g.y < g.r || g.y > H - g.r) g.vy *= -1;
    g.alpha = Math.max(0.3, Math.min(1, g.alpha + (Math.random() - 0.5) * 0.1));
  }
}

function draw() {
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, W, H);
  // trail effect
  ctx.fillStyle = 'rgba(0,0,0,0.1)';
  ctx.fillRect(0, 0, W, H);
  // player
  ctx.fillStyle = '#ffd700';
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,215,0,0.3)';
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.r + 5, 0, Math.PI * 2);
  ctx.fill();
  // ghosts
  for (const g of ghosts) {
    ctx.globalAlpha = g.alpha;
    ctx.fillStyle = g.type === 0 ? '#00ffff' : '#ff00ff';
    ctx.beginPath();
    ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = '#555';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(mode === 1 ? 'V1 追逐模式 - 抓住幽灵得分' : 'V2 幽灵模式 - 幽灵若隐若现', W / 2, H - 10);
}

canvas.onclick = e => {
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left, my = e.clientY - rect.top;
  for (let i = ghosts.length - 1; i >= 0; i--) {
    const g = ghosts[i];
    const dx = mx - g.x, dy = my - g.y;
    if (dx * dx + dy * dy < (g.r + 15) * (g.r + 15)) {
      score++;
      ghosts.splice(i, 1);
      // respawn ghost
      ghosts.push({
        x: Math.random() * (W - 60) + 30,
        y: Math.random() * (H - 100) + 50,
        r: 10, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3,
        alpha: mode === 2 ? 0.4 : 1, type: Math.floor(Math.random() * 2)
      });
      updateInfo(); draw();
      return;
    }
  }
};

function updateInfo() {
  document.getElementById('score').textContent = `捕获: ${score}`;
  document.getElementById('best').textContent = `纪录: ${bestScore}`;
}

document.getElementById('mode-btn').onclick = () => {
  const cur = document.getElementById('mode-btn').dataset.mode || '1';
  const next = cur === '1' ? '2' : '1';
  document.getElementById('mode-btn').dataset.mode = next;
  document.getElementById('mode-btn').textContent = next === '1' ? 'V2 幽灵' : 'V1 追逐';
  init();
};
document.getElementById('reset-btn').onclick = () => init();

init();