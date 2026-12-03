// 记忆矩阵 - V1标准(3×3) V2复杂(4×4)
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(420, innerWidth - 20);
const H = Math.min(480, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-memory-matrix';
const SHAPES = ['■', '▲', '●', '★'];
const SHAPE_COLORS = ['#ef5350','#42a5f5','#66bb6a','#ffee58','#ab47bc','#ff9800'];

let mode, size, cells, score, level, showing, shown, playerSel, gameLoop, bestScore;

function init() {
  mode = document.getElementById('mode-btn').dataset.mode === '2' ? 2 : 1;
  size = mode === 1 ? 3 : 4;
  score = 0; level = 1;
  bestScore = parseInt(localStorage.getItem(BEST_KEY) || '0');
  generateLevel();
}

function generateLevel() {
  cells = [];
  const n = size * size;
  const half = Math.floor(n / 2);
  const indices = Array.from({length: n}, (_, i) => i);
  // shuffle
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const selected = indices.slice(0, half + level);
  for (let i = 0; i < n; i++) {
    const isTarget = selected.includes(i);
    cells.push({
      revealed: false,
      target: isTarget,
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      color: SHAPE_COLORS[Math.floor(Math.random() * SHAPE_COLORS.length)],
      matched: false
    });
  }
  shown = false; playerSel = [];
  updateInfo();
  showCells();
}

function showCells() {
  showing = true;
  for (const c of cells) c.revealed = true;
  draw();
  setTimeout(() => {
    for (const c of cells) c.revealed = false;
    showing = false;
    draw();
  }, mode === 1 ? 1500 : 800);
}

function updateInfo() {
  document.getElementById('score').textContent = `分数: ${score}`;
  document.getElementById('level').textContent = `关卡: ${level}`;
  document.getElementById('best').textContent = `纪录: ${bestScore}`;
}

function draw() {
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, H);
  const cellW = Math.floor((W - 20) / size);
  const cellH = Math.floor((H - 80) / size);
  const startX = 10, startY = 60;
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i];
    const col = i % size, row = Math.floor(i / size);
    const x = startX + col * cellW, y = startY + row * cellH;
    if (c.matched) {
      ctx.fillStyle = '#333';
      ctx.globalAlpha = 0.4;
    } else if (c.revealed || showing) {
      ctx.fillStyle = c.target ? '#1a4a1a' : '#2a1a1a';
    } else {
      ctx.fillStyle = '#1e293b';
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, cellW - 4, cellH - 4, 8);
    ctx.fill();
    if (c.revealed || showing || c.matched) {
      ctx.fillStyle = c.target ? c.color : '#555';
      ctx.font = `${Math.min(cellW, cellH) * 0.4}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(c.shape, x + cellW/2, y + cellH/2 + 8);
    }
    // selection highlight
    if (playerSel.includes(i)) {
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#555';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(mode === 1 ? 'V1 标准 - 记住目标位置' : 'V2 复杂 - 更短记忆时间', W / 2, H - 5);
  if (showing) {
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('记忆中...', W / 2, 35);
  }
}

canvas.onclick = e => {
  if (showing || cells.every(c => c.matched)) return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left, y = e.clientY - rect.top;
  const cellW = Math.floor((W - 20) / size);
  const cellH = Math.floor((H - 80) / size);
  const col = Math.floor((x - 10) / cellW);
  const row = Math.floor((y - 60) / cellH);
  if (row < 0 || row >= size || col < 0 || col >= size) return;
  const idx = row * size + col;
  if (cells[idx].matched || playerSel.includes(idx)) return;
  playerSel.push(idx);
  draw();
  if (playerSel.length >= cells.filter(c => c.target).length) {
    checkAnswer();
  }
};

function checkAnswer() {
  const allCorrect = playerSel.every(i => cells[i].target);
  if (allCorrect) {
    score += level * 50;
    level++;
    playerSel.forEach(i => cells[i].matched = true);
    if (cells.every(c => c.matched)) {
      setTimeout(generateLevel, 500);
    }
  } else {
    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem(BEST_KEY, bestScore);
    }
    setTimeout(() => {
      alert(`💔 错误! 得分: ${score}`);
      init();
    }, 300);
    return;
  }
  updateInfo(); draw();
  if (playerSel.length > 0 && !cells.every(c => c.matched)) {
    setTimeout(() => {
      playerSel = [];
      generateLevel();
    }, 500);
  }
}

document.getElementById('mode-btn').onclick = () => {
  const cur = document.getElementById('mode-btn').dataset.mode || '1';
  const next = cur === '1' ? '2' : '1';
  document.getElementById('mode-btn').dataset.mode = next;
  document.getElementById('mode-btn').textContent = next === '1' ? 'V2 复杂' : 'V1 标准';
  init();
};
document.getElementById('reset-btn').onclick = () => init();

init();