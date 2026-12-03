// 时间冻结游戏
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'menu';
let score = 0;
let bestScore = localStorage.getItem('best-time-freeze') || 0;
let currentVersion = 1;
let animationId;

// 游戏参数
let player = { x: 200, y: 400, width: 30, height: 30 };
let bullets = [];
let energyOrbs = [];
let timeFrozen = false;
let energy = 100;
let speed = 3;

document.getElementById('best').textContent = bestScore;

function loadVersion(v) {
  currentVersion = v;
  document.querySelectorAll('.version-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i + 1 === v);
  });
  document.getElementById('energyDisplay').style.display = v === 2 ? 'block' : 'none';
  resetGame();
}

function resetGame() {
  gameState = 'menu';
  score = 0;
  speed = 3;
  energy = 100;
  timeFrozen = false;
  player = { x: 200, y: 400, width: 30, height: 30 };
  bullets = [];
  energyOrbs = [];
  document.getElementById('score').textContent = score;
  document.getElementById('energy').textContent = energy;
  cancelAnimationFrame(animationId);
  draw();
}

function startGame() {
  if (gameState === 'playing') return;
  gameState = 'playing';
  gameLoop();
}

// 控制
let keys = {};
document.addEventListener('keydown', (e) => {
  keys[e.key] = true;
  if (e.key === ' ' && gameState === 'gameover') {
    resetGame();
    startGame();
  }
});
document.addEventListener('keyup', (e) => {
  keys[e.key] = false;
});

// 触摸控制
let touchX = null;
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  touchX = e.touches[0].clientX;
});
canvas.addEventListener('touchmove', (e) => {
  e.preventDefault();
  if (touchX !== null) {
    const diff = e.touches[0].clientX - touchX;
    player.x += diff * 0.5;
    touchX = e.touches[0].clientX;
  }
});
canvas.addEventListener('touchend', () => {
  touchX = null;
});

function spawnBullet() {
  if (Math.random() > 0.03) return;
  bullets.push({
    x: Math.random() * 360 + 20,
    y: -20,
    vx: (Math.random() - 0.5) * 2,
    vy: 3 + Math.random() * 2,
    frozen: false
  });
}

function spawnEnergyOrb() {
  if (currentVersion !== 2 || Math.random() > 0.01) return;
  energyOrbs.push({
    x: Math.random() * 360 + 20,
    y: -20,
    collected: false
  });
}

function update() {
  // 时间冻结控制
  timeFrozen = keys[' '] || false;
  
  // V2: 能量系统
  if (currentVersion === 2 && timeFrozen) {
    energy -= 1;
    if (energy <= 0) {
      energy = 0;
      timeFrozen = false;
    }
    document.getElementById('energy').textContent = energy;
  }
  
  // 移动玩家
  if (!timeFrozen) {
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) player.x -= 5;
    if (keys['ArrowRight'] || keys['d'] || keys['D']) player.x += 5;
  }
  
  // 边界
  player.x = Math.max(15, Math.min(canvas.width - 15, player.x));
  
  // 生成子弹和能量球
  if (!timeFrozen) {
    spawnBullet();
    spawnEnergyOrb();
  }
  
  // 更新子弹
  for (let i = bullets.length - 1; i >= 0; i--) {
    let b = bullets[i];
    if (!timeFrozen) {
      b.x += b.vx;
      b.y += b.vy;
    }
    
    // 碰撞检测
    if (Math.abs(b.x - player.x) < 20 && Math.abs(b.y - player.y) < 25) {
      gameOver();
      return;
    }
    
    if (b.y > canvas.height) {
      bullets.splice(i, 1);
      score += 10;
      document.getElementById('score').textContent = score;
    }
  }
  
  // 更新能量球
  for (let i = energyOrbs.length - 1; i >= 0; i--) {
    let orb = energyOrbs[i];
    orb.y += 2;
    
    // 收集检测
    if (!orb.collected && Math.abs(orb.x - player.x) < 25 && Math.abs(orb.y - player.y) < 25) {
      orb.collected = true;
      energy = Math.min(100, energy + 20);
      document.getElementById('energy').textContent = energy;
      score += 5;
      document.getElementById('score').textContent = score;
    }
    
    if (orb.y > canvas.height) energyOrbs.splice(i, 1);
  }
  
  // 增加速度
  speed += 0.001;
}

function draw() {
  // 时间冻结时背景变暗
  if (timeFrozen) {
    ctx.fillStyle = '#082f49';
  } else {
    ctx.fillStyle = '#0c4a6e';
  }
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // 时间冻结效果
  if (timeFrozen) {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(canvas.width/2, canvas.height/2, 100 + i * 30, 0, Math.PI * 2);
      ctx.globalAlpha = 0.1;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    
    ctx.fillStyle = '#38bdf8';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('时间冻结中', canvas.width / 2, 50);
  }
  
  // 绘制能量球
  for (let orb of energyOrbs) {
    if (!orb.collected) {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+', orb.x, orb.y + 4);
    }
  }
  
  // 绘制子弹
  for (let b of bullets) {
    ctx.fillStyle = timeFrozen ? '#94a3b8' : '#ef4444';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 8, 0, Math.PI * 2);
    ctx.fill();
    
    // 冻结时的轨迹预测
    if (timeFrozen) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      let px = b.x, py = b.y;
      for (let i = 0; i < 20; i++) {
        px += b.vx;
        py += b.vy;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  
  // 绘制玩家
  ctx.fillStyle = timeFrozen ? '#38bdf8' : '#3b82f6';
  ctx.fillRect(player.x - 15, player.y - 15, 30, 30);
  ctx.fillStyle = '#fff';
  ctx.fillRect(player.x - 8, player.y - 8, 6, 6);
  ctx.fillRect(player.x + 2, player.y - 8, 6, 6);
  
  // 游戏结束
  if (gameState === 'gameover') {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', canvas.width / 2, 200);
    ctx.font = '20px sans-serif';
    ctx.fillText('分数: ' + score, canvas.width / 2, 250);
    ctx.fillText('最高分: ' + bestScore, canvas.width / 2, 280);
    ctx.font = '16px sans-serif';
    ctx.fillText('按空格键重新开始', canvas.width / 2, 330);
  }
}

function gameOver() {
  gameState = 'gameover';
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem('best-time-freeze', bestScore);
    document.getElementById('best').textContent = bestScore;
  }
}

function gameLoop() {
  if (gameState !== 'playing') return;
  update();
  draw();
  animationId = requestAnimationFrame(gameLoop);
}

draw();
