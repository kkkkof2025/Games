// 重力弹球 - V1标准模式 V2重力反转
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(420, innerWidth - 20);
const H = Math.min(520, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-gravity-pinball';
let ball, paddle, bricks, score, level, mode, gameLoop, gravity, bestScore;

function init() {
  mode = document.getElementById('mode-btn').dataset.mode === '2' ? 2 : 1;
  gravity = mode === 1 ? 0.3 : -0.3;
  score = 0; level = 1;
  bestScore = parseInt(localStorage.getItem(BEST_KEY) || '0');
  ball = { x: W / 2, y: H * 0.6, vx: 2, vy: -5, r: 8 };
  paddle = { x: W / 2, y: H - 40, w: 80, h: 12 };
  generateBricks();
  if (gameLoop) cancelAnimationFrame(gameLoop);
  gameLoop = requestAnimationFrame(update);
  updateInfo(); draw();
}

function generateBricks() {
  bricks = [];
  const rows = mode === 1 ? 4 : 6;
  const cols = 5;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      bricks.push({
        x: c * (W / cols) + 5,
        y: 60 + r * 28,
        w: W / cols - 10,
        h: 22,
        alive: true,
        color: ['#ef5350','#42a5f5','#66bb6a','#ffee58','#ab47bc','#ff9800'][r % 6]
      });
    }
  }
}

function update() {
  ball.vy += gravity;
  ball.x += ball.vx;
  ball.y += ball.vy;
  // wall bounce
  if (ball.x < ball.r || ball.x > W - ball.r) ball.vx *= -1;
  if (ball.y < ball.r) ball.vy *= -1;
  // paddle
  if (ball.y + ball.r > paddle.y && ball.y - ball.r < paddle.y + paddle.h &&
      ball.x > paddle.x - paddle.w/2 && ball.x < paddle.x + paddle.w/2) {
    ball.vy = -Math.abs(ball.vy) * 1.05;
    ball.y = paddle.y - ball.r;
    const hitPos = (ball.x - paddle.x) / paddle.w;
    ball.vx = hitPos * 8;
  }
  // brick
  for (const b of bricks) {
    if (!b.alive) continue;
    if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w &&
        ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
      b.alive = false;
      ball.vy *= -1;
      score += 10;
    }
  }
  // bottom
  if (ball.y > H + 20) {
    score = Math.max(0, score - 20);
    ball.x = W / 2; ball.y = H * 0.6;
    ball.vx = 2; ball.vy = -5;
  }
  updateInfo(); draw();
  if (bricks.every(b => !b.alive)) {
    level++;
    generateBricks();
    ball.vy -= 1;
  }
  gameLoop = requestAnimationFrame(update);
}

function updateInfo() {
  document.getElementById('score').textContent = `分数: ${score}`;
  document.getElementById('level').textContent = `关卡: ${level}`;
  document.getElementById('best').textContent = `纪录: ${bestScore}`;
}

function draw() {
  ctx.fillStyle = '#1a0a2e';
  ctx.fillRect(0, 0, W, H);
  // bricks
  for (const b of bricks) {
    if (!b.alive) continue;
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 5);
    ctx.fill();
  }
  // ball
  ctx.fillStyle = '#ffd700';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  ctx.fill();
  // paddle
  ctx.fillStyle = '#00e5ff';
  ctx.beginPath();
  ctx.roundRect(paddle.x - paddle.w/2, paddle.y, paddle.w, paddle.h, 6);
  ctx.fill();
  // gravity indicator
  ctx.fillStyle = '#666';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(mode === 1 ? '▼ 重力向下' : '▲ 重力向上', W / 2, H - 5);
}

canvas.onmousemove = e => {
  const rect = canvas.getBoundingClientRect();
  paddle.x = Math.max(paddle.w/2, Math.min(W - paddle.w/2, e.clientX - rect.left));
};

document.getElementById('mode-btn').onclick = () => {
  const cur = document.getElementById('mode-btn').dataset.mode || '1';
  const next = cur === '1' ? '2' : '1';
  document.getElementById('mode-btn').dataset.mode = next;
  document.getElementById('mode-btn').textContent = next === '1' ? 'V2 重力反转' : 'V1 标准';
  init();
};
document.getElementById('reset-btn').onclick = () => init();

init();