// 神庙逃亡游戏
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'menu';
let score = 0;
let bestScore = localStorage.getItem('best-temple-run') || 0;
let currentVersion = 1;
let animationId;

// 游戏参数
let player = { lane: 1, x: 200, y: 400, targetX: 200 };
let obstacles = [];
let coins = [];
let speed = 5;
let baseSpeed = 5;
let distance = 0;

const lanes = [100, 200, 300];

document.getElementById('best').textContent = bestScore;

function loadVersion(v) {
  currentVersion = v;
  document.querySelectorAll('.version-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i + 1 === v);
  });
  resetGame();
}

function resetGame() {
  gameState = 'menu';
  score = 0;
  distance = 0;
  speed = baseSpeed;
  player = { lane: 1, x: 200, y: 400, targetX: 200 };
  obstacles = [];
  coins = [];
  document.getElementById('score').textContent = score;
  document.getElementById('speedDisplay').textContent = '速度: 1.0x';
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
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    if (player.lane > 0) player.lane--;
  }
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    if (player.lane < 2) player.lane++;
  }
  player.targetX = lanes[player.lane];
});

// 触摸控制
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  const touchX = e.touches[0].clientX;
  const rect = canvas.getBoundingClientRect();
  const x = touchX - rect.left;
  if (x < canvas.width / 2 && player.lane > 0) player.lane--;
  if (x >= canvas.width / 2 && player.lane < 2) player.lane++;
  player.targetX = lanes[player.lane];
});

function spawnObstacle() {
  if (Math.random() > 0.02) return;
  const lane = Math.floor(Math.random() * 3);
  obstacles.push({
    x: lanes[lane],
    y: -50,
    width: 40,
    height: 40,
    type: Math.random() > 0.7 ? 'wall' : 'rock'
  });
}

function spawnCoin() {
  if (Math.random() > 0.03) return;
  const lane = Math.floor(Math.random() * 3);
  coins.push({
    x: lanes[lane],
    y: -50,
    collected: false
  });
}

function update() {
  // V2: 加速模式
  if (currentVersion === 2) {
    speed = baseSpeed + Math.floor(distance / 1000) * 0.5;
    document.getElementById('speedDisplay').textContent = '速度: ' + (speed / baseSpeed).toFixed(1) + 'x';
  }
  
  // 平滑移动玩家
  player.x += (player.targetX - player.x) * 0.2;
  
  // 生成障碍物和金币
  spawnObstacle();
  spawnCoin();
  
  // 更新障碍物
  for (let i = obstacles.length - 1; i >= 0; i--) {
    let obs = obstacles[i];
    obs.y += speed;
    
    // 碰撞检测
    if (Math.abs(obs.x - player.x) < 30 && Math.abs(obs.y - player.y) < 40) {
      gameOver();
      return;
    }
    
    if (obs.y > canvas.height) obstacles.splice(i, 1);
  }
  
  // 更新金币
  for (let i = coins.length - 1; i >= 0; i--) {
    let coin = coins[i];
    coin.y += speed;
    
    // 收集检测
    if (!coin.collected && Math.abs(coin.x - player.x) < 30 && Math.abs(coin.y - player.y) < 30) {
      coin.collected = true;
      score += 10;
      document.getElementById('score').textContent = score;
    }
    
    if (coin.y > canvas.height) coins.splice(i, 1);
  }
  
  // 增加距离和分数
  distance += speed;
  if (distance % 100 < speed) {
    score += 1;
    document.getElementById('score').textContent = score;
  }
}

function draw() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // 绘制跑道
  ctx.fillStyle = '#334155';
  for (let lane of lanes) {
    ctx.fillRect(lane - 40, 0, 80, canvas.height);
  }
  
  // 绘制跑道线
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.setLineDash([20, 20]);
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(lanes[i] - 40, 0);
    ctx.lineTo(lanes[i] - 40, canvas.height);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  
  // 绘制金币
  for (let coin of coins) {
    if (!coin.collected) {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(coin.x, coin.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$', coin.x, coin.y + 4);
    }
  }
  
  // 绘制障碍物
  for (let obs of obstacles) {
    if (obs.type === 'wall') {
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(obs.x - 20, obs.y - 20, 40, 40);
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(obs.x - 15, obs.y - 15, 30, 30);
    } else {
      ctx.fillStyle = '#4b5563';
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6b7280';
      ctx.beginPath();
      ctx.arc(obs.x - 5, obs.y - 5, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  // 绘制玩家
  ctx.fillStyle = '#3b82f6';
  ctx.beginPath();
  ctx.arc(player.x, player.y, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.arc(player.x, player.y, 15, 0, Math.PI * 2);
  ctx.fill();
  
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
    localStorage.setItem('best-temple-run', bestScore);
    document.getElementById('best').textContent = bestScore;
  }
}

function gameLoop() {
  if (gameState !== 'playing') return;
  update();
  draw();
  animationId = requestAnimationFrame(gameLoop);
}

// 重新开始
document.addEventListener('keydown', (e) => {
  if (e.key === ' ' && gameState === 'gameover') {
    resetGame();
    startGame();
  }
});

draw();
