// 波函数坍缩 - V1经典3×3 V2量子5×5
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(450, innerWidth - 20);
const H = Math.min(550, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-wave-collapse';
let mode, size, grid, collapsed, score, animId;

const WAVE_STATES = ['↗', '↘', '↙', '↖', '○', '△', '◇', '□'];

function init() {
  cancelAnimationFrame(animId);
  collapsed = 0;
  size = mode === 0 ? 3 : 5;
  grid = [];
  for (let y = 0; y < size; y++) {
    grid[y] = [];
    for (let x = 0; x < size; x++) {
      grid[y][x] = {
        possible: [...WAVE_STATES],
        collapsed: false,
        value: null,
        x, y
      };
    }
  }
  updateInfo();
  draw();
  setTimeout(tick, 500);
}

function updateInfo() {
  const total = size * size;
  document.getElementById('collapsed').textContent = `坍缩: ${collapsed}/${total}`;
  document.getElementById('score').textContent = `分数: ${score}`;
  const best = localStorage.getItem(BEST_KEY + mode);
  document.getElementById('best').textContent = best ? `最高: ${best}` : '最高: -';
}

function tick() {
  if (collapsed >= size * size) {
    score = collapsed * 10;
    const best = parseInt(localStorage.getItem(BEST_KEY + mode) || 0);
    if (score > best) localStorage.setItem(BEST_KEY + mode, score);
    updateInfo();
    return;
  }
  // find cell with minimum entropy (fewest possibilities)
  let minEntropy = Infinity;
  let candidates = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cell = grid[y][x];
      if (cell.collapsed) continue;
      const entropy = cell.possible.length;
      if (entropy < minEntropy) { minEntropy = entropy; candidates = [{ x, y }]; }
      else if (entropy === minEntropy) { candidates.push({ x, y }); }
    }
  }
  if (candidates.length === 0) return;
  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  const cell = grid[pick.y][pick.x];
  cell.value = cell.possible[Math.floor(Math.random() * cell.possible.length)];
  cell.collapsed = true;
  cell.possible = [cell.value];
  collapsed++;
  score = collapsed * 10;
  updateInfo();
  draw();
  // collapse neighbors
  setTimeout(() => { collapseNeighbors(pick.x, pick.y); tick(); }, mode === 0 ? 300 : 150);
}

function collapseNeighbors(cx, cy) {
  const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
  for (let [dx, dy] of dirs) {
    const nx = cx + dx, ny = cy + dy;
    if (nx < 0 || nx >= size || ny < 0 || ny >= size) continue;
    const neighbor = grid[ny][nx];
    if (neighbor.collapsed) continue;
    // remove incompatible states
    const compat = [];
    for (let s of neighbor.possible) {
      if (isCompatible(neighbor.value, s, dx, dy)) compat.push(s);
    }
    neighbor.possible = compat.length > 0 ? compat : [...WAVE_STATES];
  }
  draw();
}

function isCompatible(a, b, dx, dy) {
  // simple compatibility: opposite directions or any
  return true;
}

function draw() {
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, H);
  const cellW = W / size;
  const cellH = H / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cell = grid[y][x];
      const px = x * cellW, py = y * cellH;
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1;
      ctx.strokeRect(px, py, cellW, cellH);
      if (cell.collapsed) {
        const colors = { '↗': '#22c55e', '↘': '#3b82f6', '↙': '#f59e0b', '↖': '#ef4444', '○': '#a855f7', '△': '#06b6d4', '◇': '#ec4899', '□': '#84cc16' };
        ctx.fillStyle = colors[cell.value] + '33';
        ctx.fillRect(px + 2, py + 2, cellW - 4, cellH - 4);
        ctx.fillStyle = colors[cell.value];
        ctx.font = `bold ${Math.min(cellW, cellH) * 0.5}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(cell.value, px + cellW / 2, py + cellH / 2);
      } else {
        ctx.fillStyle = '#475569';
        ctx.font = `${Math.min(cellW, cellH) * 0.25}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(cell.possible.join(''), px + cellW / 2, py + cellH / 2);
      }
    }
  }
  if (collapsed >= size * size) {
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffd700'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('波函数坍缩完成!', W / 2, H / 2 - 20);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#fff';
    ctx.fillText(`分数: ${score}`, W / 2, H / 2 + 20);
  }
}

canvas.onclick = e => {
  if (collapsed >= size * size) { init(); return; }
};

document.getElementById('mode-btn').onclick = () => {
  mode = mode === 0 ? 1 : 0;
  document.getElementById('mode-btn').textContent = mode === 1 ? '量子模式' : '经典模式';
  init();
};
document.getElementById('reset-btn').onclick = () => init();
init();
