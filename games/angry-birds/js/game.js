// 愤怒的小鸟游戏
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'menu';
let score = 0;
let bestScore = localStorage.getItem('best-angry-birds') || 0;
let currentVersion = 1;
let animationId;

// 游戏参数
let bird = { x: 100, y: 300, vx: 0, vy: 0, radius: 15, active: false };
let targets = [];
let obstacles = [];
let particles = [];
let dragStart = null;
let dragCurrent = null;
let ammo = 5;
const SLINGSHOT_X = 100;
const SLINGSHOT_Y = 300;
const MAX_DRAG = 100;

document.getElementById('best').textContent = bestScore;

function loadVersion(v) {
  currentVersion = v;
  document.querySelectorAll('.version-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i + 1 === v);
  });
  document.getElementById('ammoDisplay').style.display = v === 2 ? 'block' : 'none';
  resetGame();
}

function initLevel() {
  // 目标
  targets = [];
  for (let i = 0; i < 5; i++) {
    targets.push({
      x: 500 + Math.random() * 200,
      y: 320 + Math.random() * 50,
      width: 30,
      height: 30,
      hit: false
    });
  }
  
  // 障碍物
  obstacles = [];
  for (let i = 0; i < 3; i++) {
    obstacles.push({
      x: 450 + i * 80,
      y: 250 + Math.random() * 100,
      width: 20,
      height: 60 + Math.random() * 40
    });
  }
}

function resetGame() {
  gameState = 'menu';
  score = 0;
  ammo = 5;
  bird = { x: SLINGSHOT_X, y: SLINGSHOT_Y, vx: 0, vy: 0, radius: 15, active: false };
  dragStart = null;
  dragCurrent = null;
  particles = [];
  initLevel();
  document.getElementById('score').textContent = score;
  document.getElementById('ammo').textContent = ammo;
  cancelAnimationFrame(animationId);
  draw();
}

function startGame() {
  if (gameState === 'playing') return;
  gameState = 'playing';
  gameLoop();
}

// 鼠标/触摸控制
function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return { x: clientX - rect.left, y: clientY - rect.top };
}

canvas.addEventListener('mousedown', (e) => {
  if (gameState !== 'playing' || bird.active) return;
  const pos = getPos(e);
  const dist = Math.hypot(pos.x - bird.x, pos.y - bird.y);
  if (dist < 30) {
    dragStart = { x: SLINGSHOT_X, y: SLINGSHOT_Y };
    dragCurrent = pos;
  }
});

canvas.addEventListener('mousemove', (e) => {
  if (dragStart) {
    dragCurrent = getPos(e);
    const dx = dragCurrent.x - dragStart.x;
    const dy = dragCurrent.y - dragStart.y;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_DRAG) {
      const angle = Math.atan2(dy, dx);
      dragCurrent.x = dragStart.x + Math.cos(angle) * MAX_DRAG;
      dragCurrent.y = dragStart.y + Math.sin(angle) * MAX_DRAG;
    }
    bird.x = dragCurrent.x;
    bird.y = dragCurrent.y;
  }
});

canvas.addEventListener('mouseup', () => {
  if (dragStart) {
    const dx = dragStart.x - bird.x;
    const dy = dragStart.y - bird.y;
    bird.vx = dx * 0.15;
    bird.vy = dy * 0.15;
    bird.active = true;
    dragStart = null;
    dragCurrent = null;
    if (currentVersion === 2) {
      ammo--;
      document.getElementById('ammo').textContent = ammo;
    }
  }
});

// 触摸支持
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  if (gameState !== 'playing' || bird.active) return;
  const pos = getPos(e);
  const dist = Math.hypot(pos.x - bird.x, pos.y - bird.y);
  if (dist < 30) {
    dragStart = { x: SLINGSHOT_X, y: SLINGSHOT_Y };
    dragCurrent = pos;
  }
});

canvas.addEventListener('touchmove', (e) => {
  e.preventDefault();
  if (dragStart) {
    dragCurrent = getPos(e);
    const dx = dragCurrent.x - dragStart.x;
    const dy = dragCurrent.y - dragStart.y;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_DRAG) {
      const angle = Math.atan2(dy, dx);
      dragCurrent.x = dragStart.x + Math.cos(angle) * MAX_DRAG;
      dragCurrent.y = dragStart.y + Math.sin(angle) * MAX_DRAG;
    }
    bird.x = dragCurrent.x;
    bird.y = dragCurrent.y;
  }
});

canvas.addEventListener('touchend', () => {
  if (dragStart) {
    const dx = dragStart.x - bird.x;
    const dy = dragStart.y - bird.y;
    bird.vx = dx * 0.15;
    bird.vy = dy * 0.15;
    bird.active = true;
    dragStart = null;
    dragCurrent = null;
    if (currentVersion === 2) {
      ammo--;
      document.getElementById('ammo').textContent = ammo;
    }
  }
});

function update() {
  if (bird.active) {
    bird.vy += 0.3; // 重力
    bird.x += bird.vx;
    bird.y += bird.vy;
    
    // 地面碰撞
    if (bird.y > 350) {
      bird.y = 350;
      bird.vy *= -0.5;
      bird.vx *= 0.8;
      if (Math.abs(bird.vx) < 0.5 && Math.abs(bird.vy) < 0.5) {
        resetBird();
      }
    }
    
    // 边界
    if (bird.x > canvas.width || bird.x < 0) {
      resetBird();
    }
    
    // 目标碰撞
    for (let t of targets) {
      if (!t.hit &&
          bird.x + bird.radius > t.x &&
          bird.x - bird.radius < t.x + t.width &&
          bird.y + bird.radius > t.y &&
          bird.y - bird.radius < t.y + t.height) {
        t.hit = true;
        score += 100;
        document.getElementById('score').textContent = score;
        // 粒子效果
        for (let i = 0; i < 10; i++) {
          particles.push({
            x: t.x + t.width/2,
            y: t.y + t.height/2,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            life: 30
          });
        }
      }
    }
    
    // 障碍物碰撞
    for (let obs of obstacles) {
      if (bird.x + bird.radius > obs.x &&
          bird.x - bird.radius < obs.x + obs.width &&
          bird.y + bird.radius > obs.y &&
          bird.y - bird.radius < obs.y + obs.height) {
        bird.vx *= -0.5;
        bird.vy *= -0.5;
      }
    }
  }
  
  // 更新粒子
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.3;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
  
  // 检查胜利条件
  const remainingTargets = targets.filter(t => !t.hit).length;
  if (remainingTargets === 0) {
    gameOver(true);
  } else if (currentVersion === 2 && ammo === 0 && !bird.active) {
    gameOver(false);
  }
}

function resetBird() {
  bird.active = false;
  bird.x = SLINGSHOT_X;
  bird.y = SLINGSHOT_Y;
  bird.vx = 0;
  bird.vy = 0;
}

function draw() {
  // 天空背景
  ctx.fillStyle = '#87CEEB';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // 地面
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(0, 350, canvas.width, 50);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, 350, canvas.width, 10);
  
  // 弹弓
  ctx.strokeStyle = '#8b4513';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(SLINGSHOT_X - 15, SLINGSHOT_Y + 50);
  ctx.lineTo(SLINGSHOT_X, SLINGSHOT_Y);
  ctx.lineTo(SLINGSHOT_X + 15, SLINGSHOT_Y + 50);
  ctx.stroke();
  
  // 弹弓皮筋
  if (dragStart && dragCurrent) {
    ctx.strokeStyle = '#5c3a1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(SLINGSHOT_X - 10, SLINGSHOT_Y - 10);
    ctx.lineTo(bird.x, bird.y);
    ctx.lineTo(SLINGSHOT_X + 10, SLINGSHOT_Y - 10);
    ctx.stroke();
  }
  
  // 障碍物
  ctx.fillStyle = '#a16207';
  for (let obs of obstacles) {
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    ctx.fillStyle = '#854d0e';
    ctx.fillRect(obs.x + 2, obs.y + 2, obs.width - 4, obs.height - 4);
    ctx.fillStyle = '#a16207';
  }
  
  // 目标
  for (let t of targets) {
    if (!t.hit) {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(t.x, t.y, t.width, t.height);
      ctx.fillStyle = '#fff';
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🐷', t.x + t.width/2, t.y + t.height/2 + 5);
    }
  }
  
  // 小鸟
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#000';
  ctx.fillRect(bird.x - 5, bird.y - 3, 3, 3);
  ctx.fillRect(bird.x + 2, bird.y - 3, 3, 3);
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(bird.x - 5, bird.y + 3);
  ctx.lineTo(bird.x + 5, bird.y + 3);
  ctx.lineTo(bird.x, bird.y + 10);
  ctx.fill();
  
  // 粒子
  for (let p of particles) {
    ctx.fillStyle = '#ef4444';
    ctx.globalAlpha = p.life / 30;
    ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
  
  // 游戏结束
  if (gameState === 'gameover') {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', canvas.width / 2, 150);
    ctx.font = '20px sans-serif';
    ctx.fillText('分数: ' + score, canvas.width / 2, 200);
    ctx.fillText('最高分: ' + bestScore, canvas.width / 2, 230);
    ctx.font = '16px sans-serif';
    ctx.fillText('点击重新开始', canvas.width / 2, 280);
  }
}

function gameOver(won) {
  gameState = 'gameover';
  if (won) score += 500; // 胜利奖励
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem('best-angry-birds', bestScore);
    document.getElementById('best').textContent = bestScore;
  }
}

function gameLoop() {
  if (gameState !== 'playing' && gameState !== 'gameover') return;
  update();
  draw();
  if (gameState === 'playing') {
    animationId = requestAnimationFrame(gameLoop);
  }
}

// 重新开始
canvas.addEventListener('click', (e) => {
  if (gameState === 'gameover') {
    resetGame();
    startGame();
  }
});

draw();
