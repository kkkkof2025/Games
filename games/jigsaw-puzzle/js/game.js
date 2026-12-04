// 滑动拼图 - V1 3×3经典 V2 4×4挑战
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(400, innerWidth - 20);
const H = Math.min(500, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-jigsaw-puzzle';
let mode=0, size, tiles, moves, startTime, timerInterval, hintIdx, animId;

const PATTERNS = [
  [[1,2,3],[4,5,6],[7,8,0]],
  [[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,0]]
];

function init() {
  cancelAnimationFrame(animId);
  if (timerInterval) clearInterval(timerInterval);
  moves = 0; startTime = Date.now(); hintIdx = -1;
  size = mode === 0 ? 3 : 4;
  tiles = JSON.parse(JSON.stringify(PATTERNS[mode]));
  // shuffle
  for (let i = 0; i < (mode === 0 ? 50 : 100); i++) {
    const empty = findEmpty();
    const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
    const d = dirs[Math.floor(Math.random() * dirs.length)];
    const nx = empty.x + d[0], ny = empty.y + d[1];
    if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
      tiles[empty.y][empty.x] = tiles[ny][nx];
      tiles[ny][nx] = 0;
    }
  }
  timerInterval = setInterval(() => {
    const t = Math.floor((Date.now() - startTime) / 1000);
    document.getElementById('time').textContent = `时间: ${t}s`;
  }, 1000);
  updateInfo();
  draw();
}

function findEmpty() {
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (tiles[y][x] === 0) return { x, y };
}

function updateInfo() {
  document.getElementById('moves').textContent = `移动: ${moves}`;
  const best = localStorage.getItem(BEST_KEY + mode);
  document.getElementById('best').textContent = best ? `最优: ${best}步` : '最优: -';
}

function checkWin() {
  const flat = tiles.flat();
  for (let i = 0; i < flat.length - 1; i++) if (flat[i] !== i + 1) return false;
  return flat[flat.length - 1] === 0;
}

function draw() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, W, H);
  const tileW = W / size, tileH = H / size;
  const colors = ['#ef5350','#ff9800','#ffee58','#66bb6a','#42a5f5','#ab47bc','#ec407a','#26c6da','#8bc34a','#ff5722','#607d8b','#e91e63','#00bcd4','#cddc39','#ffeb3b','#3f51b5'];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const val = tiles[y][x];
      if (val === 0) continue;
      const px = x * tileW, py = y * tileH;
      ctx.fillStyle = colors[(val - 1) % colors.length];
      ctx.beginPath(); ctx.roundRect(px + 2, py + 2, tileW - 4, tileH - 4, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.font = `bold ${Math.floor(tileW * 0.5)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(val, px + tileW / 2, py + tileH / 2);
    }
  }
  if (hintIdx >= 0) {
    ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 3;
    const hx = hintIdx % size, hy = Math.floor(hintIdx / size);
    ctx.strokeRect(hx * tileW + 2, hy * tileH + 2, tileW - 4, tileH - 4);
  }
  ctx.fillStyle = '#666'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('点击滑块移动到空格', W / 2, H - 10);
  if (checkWin()) {
    clearInterval(timerInterval);
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#4fc3f7'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('拼图完成!', W / 2, H / 2 - 20);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#ffd700';
    ctx.fillText(`${moves}步`, W / 2, H / 2 + 20);
    const key = BEST_KEY + mode;
    const prev = localStorage.getItem(key);
    if (!prev || moves < parseInt(prev)) localStorage.setItem(key, moves);
    updateInfo();
  }
}

canvas.onclick = e => {
  if (checkWin()) { init(); return; }
  const rect = canvas.getBoundingClientRect();
  const cx = e.clientX - rect.left;
  const cy = e.clientY - rect.top;
  const tileW = W / size, tileH = H / size;
  const tx = Math.floor(cx / tileW), ty = Math.floor(cy / tileH);
  const empty = findEmpty();
  if ((Math.abs(tx - empty.x) === 1 && ty === empty.y) || (Math.abs(ty - empty.y) === 1 && tx === empty.x)) {
    tiles[empty.y][empty.x] = tiles[ty][tx];
    tiles[ty][tx] = 0;
    moves++;
    updateInfo();
  }
  draw();
};

document.getElementById('mode-btn').onclick = () => {
  mode = mode === 0 ? 1 : 0;
  document.getElementById('mode-btn').textContent = mode === 0 ? '3×3模式' : '4×4模式';
  init();
};
document.getElementById('reset-btn').onclick = () => init();
document.getElementById('hint-btn').onclick = () => {
  const flat = tiles.flat();
  hintIdx = flat.indexOf(flat.find((v, i) => v !== i + 1 && i < flat.length - 1));
  if (hintIdx === -1) hintIdx = flat.length - 1;
  draw();
  setTimeout(() => { hintIdx = -1; draw(); }, 2000);
};
init();
