// 气球大作战 - V1经典模式 V2连锁模式
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(500, innerWidth - 20);
const H = Math.min(650, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-balloon-pop';
let mode, score, shots, balloons, arrows, power, animId, gameOver;
const BALLOON_ROWS = [4, 5];
const COLORS = ['#ff6b6b','#ffd93d','#6bcb77','#4d96ff','#c77dff','#ff6b9d'];

function init() {
  cancelAnimationFrame(animId);
  score = 0; shots = 0; power = 0; gameOver = false;
  balloons = [];
  const rows = BALLOON_ROWS[mode];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 6; c++) {
      balloons.push({
        x: 40 + c * 70,
        y: 50 + r * 60,
        r: 22,
        vy: mode === 1 ? -1.5 : -0.5,
        color: COLORS[(r + c) % COLORS.length],
        alive: true
      });
    }
  }
  arrows = [];
  loop();
}

function loop() { update(); draw(); if (!gameOver) animId = requestAnimationFrame(loop); }

function update() {
  if (gameOver) return;
  let allDead = true;
  for (let b of balloons) {
    if (!b.alive) continue;
    allDead = false;
    b.y += b.vy;
    if (b.y < -30) {
      b.alive = false;
      if (mode === 1) { gameOver = true; }
    }
  }
  for (let a of arrows) {
    a.y += a.vy;
    for (let b of balloons) {
      if (!b.alive) continue;
      const dx = a.x - b.x, dy = a.y - b.y;
      if (Math.sqrt(dx*dx + dy*dy) < b.r + 5) {
        b.alive = false;
        a.alive = false;
        score += mode === 1 ? 20 : 10;
        if (mode === 1) {
          for (let nb of balloons) {
            if (!nb.alive && Math.abs(nb.x - b.x) < 80 && Math.abs(nb.y - b.y) < 80) {
              nb.alive = false; score += 5;
            }
          }
        }
        break;
      }
    }
    if (a.y < -10) a.alive = false;
  }
  arrows = arrows.filter(a => a.alive);
  if (allDead) {
    gameOver = true;
    const best = parseInt(localStorage.getItem(BEST_KEY) || 0);
    if (score > best) localStorage.setItem(BEST_KEY, score);
  }
  document.getElementById('score').textContent = `分数: ${score}`;
  document.getElementById('shots').textContent = `发射: ${shots}`;
  document.getElementById('best').textContent = `最高: ${localStorage.getItem(BEST_KEY) || 0}`;
}

function draw() {
  ctx.fillStyle = '#0d1b2a';
  ctx.fillRect(0, 0, W, H);
  for (let b of balloons) {
    if (!b.alive) continue;
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, -0.5, 0.5); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.arc(b.x - 7, b.y - 7, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  for (let a of arrows) {
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x, a.y + 25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(a.x - 6, a.y + 20); ctx.lineTo(a.x, a.y + 28); ctx.lineTo(a.x + 6, a.y + 20); ctx.closePath(); ctx.fillStyle = '#ffd93d'; ctx.fill();
  }
  if (power > 0) {
    ctx.strokeStyle = '#ff6b6b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(W / 2, H - 30, power, Math.PI, 0); ctx.stroke();
  }
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffd93d'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('游戏结束', W / 2, H / 2 - 20);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#fff';
    ctx.fillText(`最终分数: ${score}`, W / 2, H / 2 + 20);
  }
  ctx.fillStyle = '#666'; ctx.font = '12px sans-serif';
  ctx.fillText('点击蓄力，松开发射', W / 2, H - 10);
}

let pressing = false, pressX = 0;
canvas.onmousedown = e => {
  if (gameOver) { init(); return; }
  pressing = true; pressX = e.offsetX; power = 0;
  const intr = setInterval(() => { if (pressing) power = Math.min(power + 2, 50); }, 30);
  canvas._intr = intr;
};
canvas.onmouseup = e => {
  if (!pressing) return;
  pressing = false; clearInterval(canvas._intr);
  if (power > 5) {
    arrows.push({ x: pressX, y: H - 50, vy: -(power / 5 + 5) });
    shots++;
  }
  power = 0;
};
canvas.onmousemove = e => { if (pressing) pressX = e.offsetX; };
canvas.ontouchstart = e => { e.preventDefault(); canvas.onmousedown({ offsetX: e.touches[0].clientX - canvas.getBoundingClientRect().left }); };
canvas.ontouchend = e => { e.preventDefault(); canvas.onmouseup({}); };

document.getElementById('mode-btn').onclick = () => {
  mode = mode === 0 ? 1 : 0;
  document.getElementById('mode-btn').textContent = mode === 1 ? '连锁模式' : '经典模式';
  init();
};
document.getElementById('reset-btn').onclick = () => init();
init();
