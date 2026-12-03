// 重力切换游戏
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'menu';
let score = 0;
let bestScore = localStorage.getItem('best-gravity-switch') || 0;
let currentVersion = 1;
let animationId;

// 游戏参数
let player = { x: 50, y: 250, vx: 0, vy: 0, radius: 12 };
let gravity = 1;
let platforms = [];
let mazeWalls = [];
let exit = { x: 350, y: 250 };
let level = 1;
let keys = {};

document.getElementById('best').textContent = bestScore;

function loadVersion(v) {
  currentVersion = v;
  document.querySelectorAll('.version-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i + 1 === v);
  });
  resetGame();
}

function initLevel() {
  if (currentVersion === 1) {
    // 平台模式
    platforms = [];
    const numPlatforms = 5 + level * 2;
    for (let i = 0; i < numPlatforms; i++) {
      platforms.push({
        x: 50 + i * 60,
        y: 100 + Math.random() * 300,
        width: 50,
        height: 10
      });
    }
    player = { x: 30, y: 250, vx: 0, vy: 0, radius: 12 };
  } else {
    // 迷宫模式
    mazeWalls = [];
    const complexity = 3 + level;
    for (let i = 0; i < complexity; i++) {
      mazeWalls.push({
        x: 100 + Math.random() * 200,
        y: 50 + Math.random() * 400,
        width: 10 + Math.random() * 80,
        height: 10 + Math.random() * 80
      });
    }
    player = { x: 30, y: 250, vx: 0, vy: 0, radius: 10 };
    exit = { x: 350, y: 250 };
  }
}

function resetGame() {
  gameState = 'menu';
  score = 0;
  level = 1;
  gravity = 1;
  initLevel();
  document.getElementById('score').textContent = score;
  document.getElementById('level').textContent = level;
  cancelAnimationFrame(animationId);
  draw();
}

function startGame() {
  if (gameState === 'playing') return;
  gameState = 'playing';
  gameLoop();
}

// 控制
document.addEventListener('keydown', (e) => {
  keys[e.key] = true;
  if (e.key === ' ' && gameState === 'playing') {
    gravity *= -1;
  }
  if (e.key === ' ' && gameState === 'gameover') {
    resetGame();
    startGame();
  }
});
document.addEventListener('keyup', (e) => keys[e.key] = false);

// 触摸控制
canvas.addEventListener('click', () => {
  if (gameState === 'playing') {
    gravity *= -1;
  } else if (gameState === 'gameover') {
    resetGame();
    startGame();
  }
});

function update() {
  // 移动
  if (keys['ArrowLeft'] || keys['a'] || keys['A']) player.vx -= 0.5;
  if (keys['ArrowRight'] || keys['d'] || keys['D']) player.vx += 0.5;
  
  // 摩擦力
  player.vx *= 0.95;
  
  // 重力
  player.vy += gravity * 0.3;
  
  // 更新位置
  player.x += player.vx;
  player.y += player.vy;
  
  if (currentVersion === 1) {
    // 平台碰撞
    for (let p of platforms) {
      if (player.x + player.radius > p.x &&
          player.x - player.radius < p.x + p.width &&
          player.y + player.radius > p.y &&
          player.y - player.radius < p.y + p.height) {
        if (gravity > 0 && player.vy > 0) {
          player.y = p.y - player.radius;
          player.vy = 0;
        } else if (gravity < 0 && player.vy < 0) {
          player.y = p.y + p.height + player.radius;
          player.vy = 0;
        }
      }
    }
    
    // 边界
    if (player.x < 0) player.x = 0;
    if (player.x > canvas.width) player.x = canvas.width;
    if (player.y > canvas.height) {
      gameOver();
      return;
    }
    if (player.y < 0) {
      gameOver();
      return;
    }
    
    // 过关检测（到达右侧）
    if (player.x > canvas.width - 20) {
      level++;
      score += 100;
      document.getElementById('score').textContent = score;
      document.getElementById('level').textContent = level;
      initLevel();
    }
  } else {
    // 迷宫模式
    // 墙壁碰撞
    for (let w of mazeWalls) {
      if (player.x + player.radius > w.x &&
          player.x - player.radius < w.x + w.width &&
          player.y + player.radius > w.y &&
          player.y - player.radius < w.y + w.height) {
        // 简单反弹
        player.vx *= -0.5;
        player.vy *= -0.5;
      }
    }
    
    // 边界
    if (player.x < player.radius) player.x = player.radius;
    if (player.x > canvas.width - player.radius) player.x = canvas.width - player.radius;
    if (player.y < player.radius) player.y = player.radius;
    if (player.y > canvas.height - player.radius) player.y = canvas.height - player.radius;
    
    // 出口检测
    const dx = player.x - exit.x;
    const dy = player.y - exit.y;
    if (Math.sqrt(dx * dx + dy * dy) < 20) {
      level++;
      score += 150;
      document.getElementById('score').textContent = score;
      document.getElementById('level').textContent = level;
      initLevel();
    }
  }
}

function draw() {
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // 重力方向指示
  ctx.fillStyle = '#a78bfa';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('重力: ' + (gravity > 0 ? '↓' : '↑'), 10, 30);
  
  if (currentVersion === 1) {
    // 绘制平台
    ctx.fillStyle = '#3b82f6';
    for (let p of platforms) {
      ctx.fillRect(p.x, p.y, p.width, p.height);
    }
    
    // 终点线
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(canvas.width - 20, 0);
    ctx.lineTo(canvas.width - 20, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    // 绘制迷宫墙壁
    ctx.fillStyle = '#475569';
    for (let w of mazeWalls) {
      ctx.fillRect(w.x, w.y, w.width, w.height);
    }
    
    // 绘制出口
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(exit.x, exit.y, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('出口', exit.x, exit.y + 4);
  }
  
  // 绘制玩家
  ctx.fillStyle = gravity > 0 ? '#fbbf24' : '#f472b6';
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#000';
  ctx.fillRect(player.x - 4, player.y - 3, 3, 3);
  ctx.fillRect(player.x + 1, player.y - 3, 3, 3);
  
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
    localStorage.setItem('best-gravity-switch', bestScore);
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
