// 台球大师 - V1经典(6球) V2多球(10球)
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(520, innerWidth - 20);
const H = Math.min(400, innerHeight - 60);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-pool';
const BALL_R = 12;
const POCKET_R = 18;
const TABLE_M = { x: 40, y: 20, w: W - 80, h: H - 40 };
const POCKETS = [
  {x: TABLE_M.x, y: TABLE_M.y},
  {x: TABLE_M.x + TABLE_M.w/2, y: TABLE_M.y - 2},
  {x: TABLE_M.x + TABLE_M.w, y: TABLE_M.y},
  {x: TABLE_M.x, y: TABLE_M.y + TABLE_M.h},
  {x: TABLE_M.x + TABLE_M.w/2, y: TABLE_M.y + TABLE_M.h + 2},
  {x: TABLE_M.x + TABLE_M.w, y: TABLE_M.y + TABLE_M.h}
];

const BALL_COLORS = ['#ff4444','#4444ff','#44ff44','#ffff44','#ff44ff','#44ffff','#ff8800','#ff0088','#88ff00','#0088ff'];

let balls, cueBall, mode, score, bestScore, dragging, dragStart, dragEnd, canShoot;

function init() {
  mode = document.getElementById('mode-btn').dataset.mode === '2' ? 2 : 1;
  const n = mode === 1 ? 6 : 10;
  balls = [];
  // cue ball
  cueBall = { x: TABLE_M.x + TABLE_M.w * 0.25, y: TABLE_M.y + TABLE_M.h * 0.5, vx: 0, vy: 0, r: BALL_R, num: 0 };
  balls.push(cueBall);
  // colored balls
  for (let i = 0; i < n; i++) {
    balls.push({
      x: TABLE_M.x + TABLE_M.w * 0.7 + (i % 3) * 30,
      y: TABLE_M.y + TABLE_M.h * 0.3 + Math.floor(i / 3) * 40,
      vx: 0, vy: 0, r: BALL_R, num: i + 1
    });
  }
  score = 0; dragging = false; canShoot = true;
  bestScore = parseInt(localStorage.getItem(BEST_KEY) || '0');
  updateInfo();
}

function updateInfo() {
  document.getElementById('score').textContent = `进球: ${score}`;
  document.getElementById('best').textContent = `纪录: ${bestScore}`;
  document.getElementById('state').textContent = canShoot ? '瞄准中...' : '运动中...';
}

function update() {
  let moving = false;
  for (const b of balls) {
    if (Math.abs(b.vx) > 0.01 || Math.abs(b.vy) > 0.01) {
      b.x += b.vx; b.y += b.vy;
      b.vx *= 0.985; b.vy *= 0.985;
      if (Math.abs(b.vx) < 0.01) b.vx = 0;
      if (Math.abs(b.vy) < 0.01) b.vy = 0;
      // wall bounce
      if (b.x - b.r < TABLE_M.x) { b.x = TABLE_M.x + b.r; b.vx *= -0.8; }
      if (b.x + b.r > TABLE_M.x + TABLE_M.w) { b.x = TABLE_M.x + TABLE_M.w - b.r; b.vx *= -0.8; }
      if (b.y - b.r < TABLE_M.y) { b.y = TABLE_M.y + b.r; b.vy *= -0.8; }
      if (b.y + b.r > TABLE_M.y + TABLE_M.h) { b.y = TABLE_M.y + TABLE_M.h - b.r; b.vy *= -0.8; }
      moving = true;
    }
  }
  // ball-ball collision
  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i], b = balls[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < a.r + b.r && dist > 0) {
        const nx = dx / dist, ny = dy / dist;
        const relVx = a.vx - b.vx, relVy = a.vy - b.vy;
        const dot = relVx * nx + relVy * ny;
        if (dot > 0) {
          a.vx -= dot * nx; a.vy -= dot * ny;
          b.vx += dot * nx; b.vy += dot * ny;
          const overlap = (a.r + b.r - dist) / 2;
          a.x -= overlap * nx; a.y -= overlap * ny;
          b.x += overlap * nx; b.y += overlap * ny;
        }
      }
    }
  }
  // pocket check
  for (let i = balls.length - 1; i >= 0; i--) {
    const b = balls[i];
    for (const p of POCKETS) {
      const dx = b.x - p.x, dy = b.y - p.y;
      if (Math.sqrt(dx*dx + dy*dy) < POCKET_R) {
        if (b.num === 0) {
          // cue ball - reset
          setTimeout(() => {
            b.x = TABLE_M.x + TABLE_M.w * 0.25;
            b.y = TABLE_M.y + TABLE_M.h * 0.5;
            b.vx = 0; b.vy = 0;
          }, 500);
        } else {
          balls.splice(i, 1);
          score++;
          if (score > bestScore) {
            bestScore = score;
            localStorage.setItem(BEST_KEY, bestScore);
          }
        }
        break;
      }
    }
  }
  canShoot = !moving;
  updateInfo();
}

function draw() {
  update();
  ctx.fillStyle = '#0a3324';
  ctx.fillRect(0, 0, W, H);
  // table
  ctx.fillStyle = '#1a5c3a';
  ctx.fillRect(TABLE_M.x - 10, TABLE_M.y - 10, TABLE_M.w + 20, TABLE_M.h + 20);
  ctx.fillStyle = '#2e7d32';
  ctx.fillRect(TABLE_M.x, TABLE_M.y, TABLE_M.w, TABLE_M.h);
  // pockets
  for (const p of POCKETS) {
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(p.x, p.y, POCKET_R, 0, Math.PI * 2);
    ctx.fill();
  }
  // balls
  for (const b of balls) {
    ctx.fillStyle = BALL_COLORS[b.num % BALL_COLORS.length];
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    if (b.num > 0) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.num, b.x, b.y + 4);
    } else {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // highlight
    ctx.fillStyle = 'rgba(255,255,255,.3)';
    ctx.beginPath();
    ctx.arc(b.x - 3, b.y - 3, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // aim line
  if (canShoot && dragging && dragStart && dragEnd) {
    const dx = dragStart.x - dragEnd.x, dy = dragStart.y - dragEnd.y;
    const len = Math.sqrt(dx*dx + dy*dy);
    if (len > 5) {
      ctx.strokeStyle = 'rgba(255,255,255,.5)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(cueBall.x, cueBall.y);
      ctx.lineTo(cueBall.x + dx * 3, cueBall.y + dy * 3);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  if (balls.length <= 1) {
    setTimeout(() => {
      alert(`🎱 清台完成! 得分: ${score}`);
      init();
    }, 500);
  }
  requestAnimationFrame(draw);
}

canvas.onmousedown = e => {
  if (!canShoot) return;
  const rect = canvas.getBoundingClientRect();
  dragging = true;
  dragStart = { x: e.clientX - rect.left, y: e.clientY - rect.top };
};

canvas.onmousemove = e => {
  if (!dragging) return;
  const rect = canvas.getBoundingClientRect();
  dragEnd = { x: e.clientX - rect.left, y: e.clientY - rect.top };
};

canvas.onmouseup = e => {
  if (!dragging || !canShoot) return;
  const rect = canvas.getBoundingClientRect();
  dragEnd = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  const dx = dragStart.x - dragEnd.x, dy = dragStart.y - dragEnd.y;
  const power = Math.min(Math.sqrt(dx*dx + dy*dy) * 0.15, 15);
  if (power > 1) {
    cueBall.vx = (dx / Math.sqrt(dx*dx+dy*dy)) * power;
    cueBall.vy = (dy / Math.sqrt(dx*dx+dy*dy)) * power;
  }
  dragging = false;
};

document.getElementById('mode-btn').onclick = () => {
  const cur = document.getElementById('mode-btn').dataset.mode || '1';
  const next = cur === '1' ? '2' : '1';
  document.getElementById('mode-btn').dataset.mode = next;
  document.getElementById('mode-btn').textContent = next === '1' ? 'V2 多球' : 'V1 经典';
  init();
};
document.getElementById('reset-btn').onclick = () => init();

init();
draw();