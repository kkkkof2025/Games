// 逃脱打砖块 - V1经典模式 V2逃脱模式(球速更快)
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(500, innerWidth - 20);
const H = Math.min(600, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-breakout-escape';
let mode, levelIdx, score, lives, bricks, paddle, ball, gameOver, gameWon, animId;
const LEVEL_COLS = [7, 8, 9, 10];
const LEVEL_ROWS = [3, 4, 4, 5];

function init() {
  cancelAnimationFrame(animId);
  score = 0; lives = 3; gameOver = false; gameWon = false;
  const cols = LEVEL_COLS[levelIdx];
  const rows = LEVEL_ROWS[levelIdx];
  bricks = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      bricks.push({
        x: 20 + c * (W - 40) / cols,
        y: 40 + r * 28,
        w: (W - 40) / cols - 4,
        h: 22,
        alive: true,
        color: `hsl(${30 + r * 25},80%,55%)`
      });
    }
  }
  paddle = { x: W / 2, y: H - 40, w: 100, h: 14, speed: 8 };
  const speedMult = mode === 1 ? 1.5 : 1;
  ball = { x: W / 2, y: H - 60, vx: 3 * speedMult, vy: -4 * speedMult, r: 7 };
  updateInfo();
  loop();
}

function updateInfo() {
  document.getElementById('score').textContent = `分数: ${score}`;
  document.getElementById('level').textContent = `关卡: ${levelIdx + 1}`;
  const best = localStorage.getItem(BEST_KEY) || 0;
  document.getElementById('best').textContent = `最高: ${best}`;
}

function loop() {
  update(); draw();
  if (!gameOver && !gameWon) animId = requestAnimationFrame(loop);
}

function update() {
  if (gameOver || gameWon) return;
  ball.x += ball.vx; ball.y += ball.vy;
  if (ball.x - ball.r < 0 || ball.x + ball.r > W) ball.vx *= -1;
  if (ball.y - ball.r < 0) ball.vy *= -1;
  if (ball.y + ball.r > H) {
    lives--;
    if (lives <= 0) { gameOver = true; }
    else { ball.x = W / 2; ball.y = H - 60; }
  }
  if (ball.x > paddle.x - paddle.w / 2 && ball.x < paddle.x + paddle.w / 2 &&
      ball.y + ball.r > paddle.y && ball.y < paddle.y + paddle.h) {
    const hitPos = (ball.x - paddle.x) / (paddle.w / 2);
    ball.vx = hitPos * 6;
    ball.vy = -Math.abs(ball.vy);
  }
  for (let b of bricks) {
    if (!b.alive) continue;
    if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w &&
        ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
      b.alive = false;
      score += 10;
      const speedMult = mode === 1 ? 1.5 : 1;
      ball.vx *= 1.01 * (ball.vx > 0 ? 1 : (ball.vx < 0 ? -1 : 1));
      ball.vy *= 1.01 * (ball.vy > 0 ? 1 : (ball.vy < 0 ? -1 : 1));
      const maxV = 8 * speedMult;
      ball.vx = Math.max(-maxV, Math.min(maxV, ball.vx));
      ball.vy = Math.max(-maxV, Math.min(maxV, ball.vy));
      if (Math.abs(ball.x - b.x - b.w / 2) > Math.abs(ball.y - b.y - b.h / 2) - b.h / 2) {
        ball.vx *= -1;
      } else { ball.vy *= -1; }
      break;
    }
  }
  const alive = bricks.filter(b => b.alive).length;
  if (alive === 0) {
    gameWon = true;
    const best = parseInt(localStorage.getItem(BEST_KEY) || 0);
    if (score > best) localStorage.setItem(BEST_KEY, score);
  }
  updateInfo();
}

function draw() {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, W, H);
  for (let b of bricks) {
    if (!b.alive) continue;
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 3); ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.fillRect(paddle.x - paddle.w / 2, paddle.y, paddle.w, paddle.h);
  ctx.fillStyle = '#ff6b6b';
  ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ff6b6b'; ctx.font = 'bold 32px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('游戏结束', W / 2, H / 2 - 20);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#fff';
    ctx.fillText(`最终分数: ${score}`, W / 2, H / 2 + 20);
  }
  if (gameWon) {
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#4fc3f7'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('关卡完成!', W / 2, H / 2 - 20);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#ffd700';
    ctx.fillText(`分数: ${score}`, W / 2, H / 2 + 20);
  }
  ctx.fillStyle = '#666';
  ctx.font = '12px sans-serif';
  ctx.fillText('← → 移动挡板', W / 2, H - 8);
}

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') paddle.x -= paddle.speed;
  if (e.key === 'ArrowRight') paddle.x += paddle.speed;
  paddle.x = Math.max(paddle.w / 2, Math.min(W - paddle.w / 2, paddle.x));
});

canvas.onclick = e => {
  if (gameOver || gameWon) { init(); return; }
};

document.getElementById('mode-btn').onclick = () => {
  mode = mode === 0 ? 1 : 0;
  document.getElementById('mode-btn').textContent = mode === 1 ? '模式: 逃脱' : '模式: 经典';
  init();
};
document.getElementById('reset-btn').onclick = () => init();
document.getElementById('level-btn').onclick = () => {
  levelIdx = (levelIdx + 1) % LEVEL_COLS.length;
  init();
};

init();
