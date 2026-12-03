// 汉诺塔 - V1经典模式 V2计时挑战
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(500, innerWidth - 20);
const H = Math.min(500, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-hanoi';
const LEVELS = [4, 5, 6, 7];
let discs, moves, selected, levelIdx, mode, timer, timerInterval, bestTimes;

function init() {
  const lvl = LEVELS[levelIdx];
  discs = [[], [], []];
  for (let i = lvl; i >= 1; i--) discs[0].push(i);
  moves = 0; selected = -1; timer = 0; bestTimes = {};
  if (timerInterval) clearInterval(timerInterval);
  if (mode === 1) {
    timerInterval = setInterval(() => {
      timer++;
      draw();
    }, 1000);
  }
  updateInfo();
}

function updateInfo() {
  document.getElementById('moves').textContent = `移动: ${moves}`;
  document.getElementById('level-info').textContent = `圆盘: ${LEVELS[levelIdx]}`;
  const best = localStorage.getItem(BEST_KEY + levelIdx);
  document.getElementById('best-info').textContent = best ? `最优: ${best}s` : '最优: -';
}

function getX(i) { return W * 0.2 + i * W * 0.3; }
function getY(pillar, idx) {
  return H * 0.75 - (discs[pillar].length - 1 - idx) * 22;
}
function getW(d) { return 30 + d * 18; }

canvas.onclick = e => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  let clicked = -1;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(x - getX(i)) < 40) clicked = i;
  }
  if (clicked === -1) return;
  if (selected === -1) {
    if (discs[clicked].length > 0) selected = clicked;
  } else {
    const from = discs[selected];
    const to = discs[clicked];
    if (to.length === 0 || from[from.length - 1] < to[to.length - 1]) {
      to.push(from.pop());
      moves++;
      if (checkWin()) {
        if (timerInterval) clearInterval(timerInterval);
        const t = mode === 1 ? timer : moves;
        const key = BEST_KEY + levelIdx;
        const prev = localStorage.getItem(key);
        if (!prev || t < parseInt(prev)) localStorage.setItem(key, t);
        setTimeout(() => {
          if (levelIdx < LEVELS.length - 1) {
            levelIdx++;
            init();
          } else {
            alert('恭喜通关全部关卡!');
            levelIdx = 0; mode = 0; init();
          }
        }, 500);
      }
    }
    selected = -1;
  }
  draw();
};

function checkWin() {
  return discs[2].length === LEVELS[levelIdx];
}

document.getElementById('mode-btn').onclick = () => {
  mode = mode === 0 ? 1 : 0;
  document.getElementById('mode-btn').textContent = mode === 1 ? '经典模式' : '计时挑战';
  init();
};
document.getElementById('reset-btn').onclick = () => { init(); draw(); };

function draw() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, W, H);
  const colors = ['#ef5350','#ff9800','#ffee58','#66bb6a','#42a5f5','#ab47bc','#ec407a'];
  for (let i = 0; i < 3; i++) {
    const px = getX(i);
    ctx.fillStyle = '#444';
    ctx.fillRect(px - 4, H * 0.25, 8, H * 0.52);
    ctx.fillStyle = '#666';
    ctx.fillRect(px - 30, H * 0.75 + 4, 60, 8);
    for (let j = 0; j < discs[i].length; j++) {
      const d = discs[i][j];
      const dw = getW(d);
      ctx.fillStyle = colors[(d - 1) % colors.length];
      ctx.beginPath();
      ctx.roundRect(px - dw / 2, getY(i, j) - 10, dw, 18, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.2)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  if (selected !== -1) {
    ctx.strokeStyle = '#4fc3f7';
    ctx.lineWidth = 3;
    ctx.strokeRect(getX(selected) - 45, H * 0.18, 90, H * 0.56);
  }
  if (mode === 1) {
    ctx.fillStyle = timer > 30 ? '#ff5252' : '#4fc3f7';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(timer + 's', W / 2, 30);
  }
  ctx.fillStyle = '#999';
  ctx.font = '12px sans-serif';
  ctx.fillText('点击选择圆盘，再点击目标柱子移动', W / 2, H - 10);
}
init(); draw();