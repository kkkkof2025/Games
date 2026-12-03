// 涂鸦跳跃游戏
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'menu'; // menu, playing, gameover
let score = 0;
let bestScore = localStorage.getItem('best-doodle-jump') || 0;
let currentVersion = 1;
let animationId;

// 游戏对象
let player = { x: 200, y: 500, width: 30, height: 30, vy: 0, jumpPower: -12 };
let platforms = [];
let items = []; // 道具
let camera = { y: 0 };

// 更新最高分显示
document.getElementById('best').textContent = bestScore;

function loadVersion(v) {
  currentVersion = v;
  document.querySelectorAll('.version-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i + 1 === v);
  });
  resetGame();
}

function initPlatforms() {
  platforms = [];
  for (let i = 0; i < 8; i++) {
    platforms.push({
      x: Math.random() * 320 + 20,
      y: 550 - i * 70,
      width: 80,
      height: 10,
      type: 'normal'
    });
  }
}

function initItems() {
  items = [];
  if (currentVersion === 2) {
    // V2: 添加弹簧和火箭道具
    for (let i = 0; i < 5; i++) {
      items.push({
        x: Math.random() * 350 + 10,
        y: Math.random() * 500 + 50,
        type: Math.random() > 0.5 ? 'spring' : 'rocket',
        active: true
      });
    }
  }
}

function resetGame() {
  gameState = 'menu';
  score = 0;
  player = { x: 200, y: 500, width: 30, height: 30, vy: 0, jumpPower: -12 };
  camera = { y: 0 };
  initPlatforms();
  initItems();
  document.getElementById('score').textContent = score;
  cancelAnimationFrame(animationId);
  draw();
}

function startGame() {
  if (gameState === 'playing') return;
  gameState = 'playing';
  player.vy = player.jumpPower;
  gameLoop();
}

// 键盘控制
let keys = {};
document.addEventListener('keydown', (e) => {
  keys[e.key] = true;
  if (e.key === ' ' && gameState === 'gameover') {
    resetGame();
    startGame();
  }
});
document.addEventListener('keyup', (e) => keys[e.key] = false);

// 触摸控制
let touchStartX = 0;
canvas.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
});
canvas.addEventListener('touchmove', (e) => {
  e.preventDefault();
  const touchX = e.touches[0].clientX;
  const diff = touchX - touchStartX;
  player.x += diff * 0.5;
  touchStartX = touchX;
});

function update() {
  // 左右移动
  if (keys['ArrowLeft'] || keys['a'] || keys['A']) player.x -= 5;
  if (keys['ArrowRight'] || keys['d'] || keys['D']) player.x += 5;
  
  // 边界处理
  if (player.x < 0) player.x = canvas.width - player.width;
  if (player.x > canvas.width - player.width) player.x = 0;
  
  // 重力
  player.vy += 0.4;
  player.y += player.vy;
  
  // 相机跟随
  if (player.y < 300 + camera.y) {
    const diff = (300 + camera.y) - player.y;
    camera.y -= diff;
    score += Math.floor(diff / 10);
    document.getElementById('score').textContent = score;
    
    // 生成新平台
    while (platforms[platforms.length - 1].y > camera.y) {
      const lastY = platforms[platforms.length - 1].y;
      platforms.push({
        x: Math.random() * 320 + 20,
        y: lastY - 70 - Math.random() * 30,
        width: 80,
        height: 10,
        type: Math.random() > 0.8 ? 'moving' : 'normal'
      });
    }
    
    // 移除屏幕外的平台
    platforms = platforms.filter(p => p.y < camera.y + 650);
  }
  
  // 平台碰撞检测
  if (player.vy > 0) {
    for (let p of platforms) {
      if (player.x + player.width > p.x && 
          player.x < p.x + p.width &&
          player.y + player.height > p.y &&
          player.y + player.height < p.y + p.height + 10) {
        player.vy = player.jumpPower;
        if (p.type === 'moving') {
          player.x += Math.sin(Date.now() / 500) * 2;
        }
      }
    }
  }
  
  // 道具碰撞检测 (V2)
  if (currentVersion === 2) {
    for (let item of items) {
      if (item.active &&
          player.x + player.width > item.x &&
          player.x < item.x + 20 &&
          player.y + player.height > item.y &&
          player.y < item.y + 20) {
        item.active = false;
        if (item.type === 'spring') {
          player.vy = player.jumpPower * 1.5;
        } else if (item.type === 'rocket') {
          player.vy = player.jumpPower * 2;
          score += 50;
        }
      }
    }
    items = items.filter(i => i.active && i.y < camera.y + 650);
  }
  
  // 游戏结束检测
  if (player.y > camera.y + 650) {
    gameOver();
  }
}

function draw() {
  // 清空画布
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // 保存上下文用于相机变换
  ctx.save();
  ctx.translate(0, -camera.y);
  
  // 绘制平台
  for (let p of platforms) {
    if (p.type === 'moving') {
      ctx.fillStyle = '#22c55e';
    } else {
      ctx.fillStyle = '#3b82f6';
    }
    ctx.fillRect(p.x, p.y, p.width, p.height);
  }
  
  // 绘制道具 (V2)
  if (currentVersion === 2) {
    for (let item of items) {
      if (item.active) {
        ctx.fillStyle = item.type === 'spring' ? '#fbbf24' : '#ef4444';
        ctx.fillRect(item.x, item.y, 20, 20);
        ctx.fillStyle = '#fff';
        ctx.font = '12px sans-serif';
        ctx.fillText(item.type === 'spring' ? '弹' : '火', item.x + 4, item.y + 14);
      }
    }
  }
  
  // 绘制玩家
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(player.x, player.y, player.width, player.height);
  ctx.fillStyle = '#000';
  ctx.fillRect(player.x + 5, player.y + 5, 8, 8);
  ctx.fillRect(player.x + 17, player.y + 5, 8, 8);
  
  ctx.restore();
  
  // 游戏结束画面
  if (gameState === 'gameover') {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', canvas.width / 2, 250);
    ctx.font = '20px sans-serif';
    ctx.fillText('分数: ' + score, canvas.width / 2, 300);
    ctx.fillText('最高分: ' + bestScore, canvas.width / 2, 330);
    ctx.font = '16px sans-serif';
    ctx.fillText('按空格键重新开始', canvas.width / 2, 380);
  }
}

function gameOver() {
  gameState = 'gameover';
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem('best-doodle-jump', bestScore);
    document.getElementById('best').textContent = bestScore;
  }
  cancelAnimationFrame(animationId);
  draw();
}

function gameLoop() {
  if (gameState !== 'playing') return;
  update();
  draw();
  animationId = requestAnimationFrame(gameLoop);
}

// 初始绘制
draw();
