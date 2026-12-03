// 水果忍者游戏
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'menu';
let score = 0;
let bestScore = localStorage.getItem('best-fruit-ninja') || 0;
let currentVersion = 1;
let animationId;
let timeLeft = 60;

// 游戏对象
let fruits = [];
let particles = [];
let blade = [];
let combo = 0;
let comboTimer = 0;

const fruitTypes = [
  { emoji: '🍉', color: '#ef4444', score: 10 },
  { emoji: '🍊', color: '#f97316', score: 10 },
  { emoji: '🍎', color: '#dc2626', score: 10 },
  { emoji: '🍋', color: '#fbbf24', score: 15 },
  { emoji: '🥝', color: '#84cc16', score: 15 },
  { emoji: '🍇', color: '#a855f7', score: 20 }
];

document.getElementById('best').textContent = bestScore;

function loadVersion(v) {
  currentVersion = v;
  document.querySelectorAll('.version-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i + 1 === v);
  });
  document.getElementById('timeDisplay').style.display = v === 2 ? 'block' : 'none';
  resetGame();
}

function resetGame() {
  gameState = 'menu';
  score = 0;
  timeLeft = 60;
  fruits = [];
  particles = [];
  blade = [];
  combo = 0;
  document.getElementById('score').textContent = score;
  document.getElementById('time').textContent = timeLeft;
  cancelAnimationFrame(animationId);
  draw();
}

function startGame() {
  if (gameState === 'playing') return;
  gameState = 'playing';
  if (currentVersion === 2) startTimer();
  gameLoop();
}

function startTimer() {
  const timerInterval = setInterval(() => {
    if (gameState !== 'playing') {
      clearInterval(timerInterval);
      return;
    }
    timeLeft--;
    document.getElementById('time').textContent = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      gameOver();
    }
  }, 1000);
}

// 鼠标/触摸控制
let isDragging = false;

function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return {
    x: clientX - rect.left,
    y: clientY - rect.top
  };
}

canvas.addEventListener('mousedown', (e) => { isDragging = true; blade = [getPos(e)]; });
canvas.addEventListener('mousemove', (e) => { if (isDragging) blade.push(getPos(e)); });
canvas.addEventListener('mouseup', () => { isDragging = false; blade = []; });

canvas.addEventListener('touchstart', (e) => { e.preventDefault(); isDragging = true; blade = [getPos(e)]; });
canvas.addEventListener('touchmove', (e) => { e.preventDefault(); if (isDragging) blade.push(getPos(e)); });
canvas.addEventListener('touchend', () => { isDragging = false; blade = []; });

function spawnFruit() {
  if (Math.random() > 0.03) return;
  
  const isBomb = Math.random() < 0.15;
  const x = Math.random() * 500 + 50;
  
  fruits.push({
    x: x,
    y: 450,
    vx: (300 - x) * 0.01 + (Math.random() - 0.5) * 2,
    vy: -12 - Math.random() * 4,
    type: isBomb ? 'bomb' : fruitTypes[Math.floor(Math.random() * fruitTypes.length)],
    sliced: false,
    rotation: 0,
    vr: (Math.random() - 0.5) * 0.2
  });
}

function update() {
  // 生成水果
  spawnFruit();
  
  // 更新水果
  for (let i = fruits.length - 1; i >= 0; i--) {
    let f = fruits[i];
    f.vy += 0.25;
    f.x += f.vx;
    f.y += f.vy;
    f.rotation += f.vr;
    
    // 切水果检测
    if (!f.sliced && blade.length > 2) {
      for (let j = 1; j < blade.length; j++) {
        const dx = blade[j].x - f.x;
        const dy = blade[j].y - f.y;
        if (Math.sqrt(dx * dx + dy * dy) < 30) {
          sliceFruit(f, i);
          break;
        }
      }
    }
    
    // 移除掉落的水果
    if (f.y > 450) {
      fruits.splice(i, 1);
      combo = 0;
    }
  }
  
  // 限制刀光长度
  if (blade.length > 10) blade.shift();
  
  // 更新粒子
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.vy += 0.2;
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
  
  // 连击计时
  if (comboTimer > 0) {
    comboTimer--;
    if (comboTimer === 0) combo = 0;
  }
}

function sliceFruit(fruit, index) {
  fruit.sliced = true;
  fruits.splice(index, 1);
  
  if (fruit.type === 'bomb') {
    gameOver();
    return;
  }
  
  combo++;
  comboTimer = 30;
  
  let points = fruit.type.score;
  if (combo > 1) points += combo * 5;
  score += points;
  document.getElementById('score').textContent = score;
  
  // 创建粒子效果
  for (let i = 0; i < 8; i++) {
    particles.push({
      x: fruit.x,
      y: fruit.y,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8,
      color: fruit.type.color,
      life: 30
    });
  }
}

function draw() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // 绘制水果
  for (let f of fruits) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rotation);
    ctx.font = '40px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(f.type === 'bomb' ? '💣' : f.type.emoji, 0, 0);
    ctx.restore();
  }
  
  // 绘制粒子
  for (let p of particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.life / 30;
    ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
  
  // 绘制刀光
  if (blade.length > 1) {
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#22d3ee';
    ctx.beginPath();
    ctx.moveTo(blade[0].x, blade[0].y);
    for (let i = 1; i < blade.length; i++) {
      ctx.lineTo(blade[i].x, blade[i].y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  
  // 连击显示
  if (combo > 1) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(combo + ' 连击!', canvas.width / 2, 100);
  }
  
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

function gameOver() {
  gameState = 'gameover';
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem('best-fruit-ninja', bestScore);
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

draw();
