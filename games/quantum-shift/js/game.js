// 量子位移游戏
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'menu';
let score = 0;
let bestScore = localStorage.getItem('best-quantum-shift') || 0;
let currentVersion = 1;
let animationId;

// 游戏参数
let player = { x: 200, y: 400, radius: 15, world: 0 };
let obstacles = [];
let speed = 3;
let worldNames = ['A', 'B'];
let worldColors = ['#3b82f6', '#ef4444'];

document.getElementById('best').textContent = bestScore;

function loadVersion(v) {
  currentVersion = v;
  document.querySelectorAll('.version-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i + 1 === v);
  });
  if (v === 2) {
    worldNames = ['A', 'B', 'C'];
    worldColors = ['#3b82f6', '#ef4444', '#22c55e'];
  } else {
    worldNames = ['A', 'B'];
    worldColors = ['#3b82f6', '#ef4444'];
  }
  resetGame();
}

function resetGame() {
  gameState = 'menu';
  score = 0;
  speed = 3;
  player = { x: 200, y: 400, radius: 15, world: 0 };
  obstacles = [];
  document.getElementById('score').textContent = score;
  document.getElementById('world').textContent = worldNames[0];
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
  if (e.key === ' ' && gameState === 'playing') {
    shiftWorld();
  }
  if (e.key === ' ' && gameState === 'gameover') {
    resetGame();
    startGame();
  }
});

// 触摸控制
canvas.addEventListener('click', () => {
  if (gameState === 'playing') {
    shiftWorld();
  } else if (gameState === 'gameover') {
    resetGame();
    startGame();
  }
});

function shiftWorld() {
  player.world = (player.world + 1) % worldNames.length;
  document.getElementById('world').textContent = worldNames[player.world];
}

function spawnObstacle() {
  if (Math.random() > 0.02) return;
  
  const worlds = currentVersion === 2 ? [0, 1, 2] : [0, 1];
  const world = worlds[Math.floor(Math.random() * worlds.length)];
  
  obstacles.push({
    x: Math.random() * 360 + 20,
    y: -30,
    width: 40,
    height: 40,
    world: world
  });
}

function update() {
  // 增加速度
  speed += 0.001;
  
  // 生成障碍物
  spawnObstacle();
  
  // 更新障碍物
  for (let i = obstacles.length - 1; i >= 0; i--) {
    let obs = obstacles[i];
    obs.y += speed;
    
    // 碰撞检测（只在同一世界）
    if (obs.world === player.world) {
      const dx = obs.x + obs.width/2 - player.x;
      const dy = obs.y + obs.height/2 - player.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < player.radius + obs.width/2) {
        gameOver();
        return;
      }
    }
    
    if (obs.y > canvas.height) {
      obstacles.splice(i, 1);
      score += 10;
      document.getElementById('score').textContent = score;
    }
  }
}

function draw() {
  // 背景根据当前世界变化
  const bgColors = ['#0f172a', '#1a0f0f', '#0f1a0f'];
  ctx.fillStyle = bgColors[player.world] || '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // 绘制世界边界
  ctx.strokeStyle = worldColors[player.world];
  ctx.lineWidth = 3;
  ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
  
  // 绘制其他世界的虚影
  for (let i = 0; i < worldNames.length; i++) {
    if (i !== player.world) {
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = worldColors[i];
      ctx.font = '60px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(worldNames[i], canvas.width / 2, canvas.height / 2);
      ctx.globalAlpha = 1;
    }
  }
  
  // 绘制障碍物
  for (let obs of obstacles) {
    ctx.fillStyle = worldColors[obs.world];
    ctx.globalAlpha = obs.world === player.world ? 1 : 0.3;
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    
    // 世界标识
    ctx.fillStyle = '#fff';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(worldNames[obs.world], obs.x + obs.width/2, obs.y + obs.height/2 + 5);
  }
  ctx.globalAlpha = 1;
  
  // 绘制玩家
  ctx.fillStyle = worldColors[player.world];
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(player.x - 4, player.y - 3, 4, 0, Math.PI * 2);
  ctx.arc(player.x + 4, player.y - 3, 4, 0, Math.PI * 2);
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
    localStorage.setItem('best-quantum-shift', bestScore);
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
