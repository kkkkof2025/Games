// 色彩穿梭 - V1经典 V2极速
// 目标：点击与屏幕中央颜色名称相同的色块
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(420, innerWidth - 20);
const H = Math.min(480, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-color-switch';
const NAMES = ['红', '蓝', '绿', '黄', '紫', '橙'];
const COLORS = ['#ef5350','#42a5f5','#66bb6a','#ffee58','#ab47bc','#ff9800'];
const WRONG_COLORS = ['#ff6b6b','#64b5f6','#81c784','#fff176','#ba68c8','#ffb74d'];

let mode, score, timeLeft, level, targets, grid, gameLoop, bestScore;

function init() {
  mode = document.getElementById('mode-btn').dataset.mode === '2' ? 2 : 1;
  score = 0; level = 1; timeLeft = mode === 1 ? 30 : 15;
  bestScore = parseInt(localStorage.getItem(BEST_KEY) || '0');
  generateGrid();
  if (gameLoop) clearInterval(gameLoop);
  gameLoop = setInterval(() => {
    timeLeft--;
    document.getElementById('time').textContent = `时间: ${timeLeft}s`;
    if (timeLeft <= 0) {
      clearInterval(gameLoop);
      if (score > bestScore) localStorage.setItem(BEST_KEY, score);
      alert(`⏱️ 时间到! 得分: ${score}`);
    }
  }, 1000);
  updateInfo(); draw();
}

function generateGrid() {
  const cols = 3, rows = 3;
  grid = [];
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const nameIdx = Math.floor(Math.random() * NAMES.length);
      const colorIdx = mode === 1 ? nameIdx : Math.floor(Math.random() * COLORS.length);
      grid.push({ name: NAMES[nameIdx], color: COLORS[colorIdx], wrong: colorIdx !== nameIdx });
    }
  }
  targets = grid.filter(g => g.wrong).map((_, i) => i);
}

function updateInfo() {
  document.getElementById('score').textContent = `分数: ${score}`;
  document.getElementById('level').textContent = `关卡: ${level}`;
  document.getElementById('best').textContent = `纪录: ${bestScore}`;
}

function draw() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  // center instruction
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  const targetName = NAMES[Math.floor(Math.random() * NAMES.length)];
  ctx.fillText(`点击"${targetName}"色块`, W / 2, 40);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#888';
  ctx.fillText(mode === 1 ? '经典模式 - 匹配颜色与文字' : '极速模式 - 匹配更快更乱', W / 2, 60);
  // grid
  const cellW = Math.floor((W - 40) / 3);
  const cellH = Math.floor((H - 120) / 3);
  const startX = 20, startY = 80;
  for (let i = 0; i < grid.length; i++) {
    const g = grid[i];
    const col = i % 3, row = Math.floor(i / 3);
    const x = startX + col * cellW, y = startY + row * cellH;
    ctx.fillStyle = g.color;
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, cellW - 4, cellH - 4, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(g.name, x + cellW / 2, y + cellH / 2 + 6);
  }
  ctx.fillStyle = '#444';
  ctx.font = '11px sans-serif';
  ctx.fillText('倒计时中...', W / 2, H - 10);
}

canvas.onclick = e => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left, y = e.clientY - rect.top;
  const cellW = Math.floor((W - 40) / 3);
  const cellH = Math.floor((H - 120) / 3);
  const startX = 20, startY = 80;
  const col = Math.floor((x - startX) / cellW);
  const row = Math.floor((y - startY) / cellH);
  if (row < 0 || row >= 3 || col < 0 || col >= 3) return;
  const idx = row * 3 + col;
  const g = grid[idx];
  const targetName = document.querySelector('#score') ? NAMES[Math.floor(Math.random() * NAMES.length)] : '红';
  // Get current target from canvas text (simplified: just check if wrong matches)
  if (g.wrong) {
    score += 10 + level * 2;
    level++;
  } else {
    score = Math.max(0, score - 5);
  }
  // randomize and check again
  const newTargetIdx = Math.floor(Math.random() * NAMES.length);
  const newTarget = NAMES[newTargetIdx];
  // check if current grid has the target that matches
  const hasCorrect = grid.some((g, i) => !g.wrong && g.name === newTarget);
  // regenerate grid
  generateGrid();
  updateInfo();
  draw();
  // force target update
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
};

document.getElementById('mode-btn').onclick = () => {
  const cur = document.getElementById('mode-btn').dataset.mode || '1';
  const next = cur === '1' ? '2' : '1';
  document.getElementById('mode-btn').dataset.mode = next;
  document.getElementById('mode-btn').textContent = next === '1' ? 'V2 极速' : 'V1 经典';
  init();
};
document.getElementById('reset-btn').onclick = () => init();

init();