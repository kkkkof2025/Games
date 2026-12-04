// 激光迷宫游戏
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'menu';
let score = 0;
let bestScore = localStorage.getItem('best-laser-maze') || 0;
let currentVersion = 1;
let animationId;

// 游戏参数
const CELL_SIZE = 50;
const GRID_SIZE = 10;
let level = 1;
let grid = [];
let laserSource = { x: 0, y: 0, dir: 1 }; // 0:上, 1:右, 2:下, 3:左
let target = { x: 9, y: 9 };
let laserPath = [];

document.getElementById('best').textContent = bestScore;

function loadVersion(v) {
  currentVersion = v;
  document.querySelectorAll('.version-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i + 1 === v);
  });
  resetGame();
}

function initLevel() {
  grid = [];
  const numMirrors = 3 + level;
  
  // 初始化空网格
  for (let y = 0; y < GRID_SIZE; y++) {
    let row = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      row.push({ type: 'empty', rotation: 0, color: null });
    }
    grid.push(row);
  }
  
  // 设置激光源
  laserSource = { x: 0, y: Math.floor(Math.random() * GRID_SIZE), dir: 1 };
  
  // 设置目标
  do {
    target = { x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) };
  } while (target.x === laserSource.x && target.y === laserSource.y);
  
  // 放置镜子
  const colors = ['red', 'green', 'blue'];
  for (let i = 0; i < numMirrors; i++) {
    let x, y;
    do {
      x = Math.floor(Math.random() * GRID_SIZE);
      y = Math.floor(Math.random() * GRID_SIZE);
    } while ((x === laserSource.x && y === laserSource.y) || 
             (x === target.x && y === target.y) ||
             grid[y][x].type !== 'empty');
    
    grid[y][x] = { 
      type: 'mirror', 
      rotation: Math.floor(Math.random() * 4),
      color: currentVersion === 2 ? colors[i % 3] : null
    };
  }
  
  // V2: 设置目标颜色
  if (currentVersion === 2) {
    target.color = colors[Math.floor(Math.random() * 3)];
  }
  
  calculateLaser();
}

function resetGame() {
  gameState = 'menu';
  score = 0;
  level = 1;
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

function nextLevel() {
  level++;
  score += 100;
  document.getElementById('score').textContent = score;
  document.getElementById('level').textContent = level;
  initLevel();
}

// 点击控制
canvas.addEventListener('click', (e) => {
  if (gameState !== 'playing') return;
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((e.clientX - rect.left) / CELL_SIZE);
  const y = Math.floor((e.clientY - rect.top) / CELL_SIZE);
  
  if (x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE) {
    if (grid[y][x].type === 'mirror') {
      grid[y][x].rotation = (grid[y][x].rotation + 1) % 4;
      calculateLaser();
      checkWin();
    }
  }
});

function calculateLaser() {
  laserPath = [];
  let x = laserSource.x;
  let y = laserSource.y;
  let dir = laserSource.dir;
  let color = currentVersion === 2 ? 'white' : 'red';
  
  // 从源开始
  x += [0, 1, 0, -1][dir];
  y += [-1, 0, 1, 0][dir];
  
  let steps = 0;
  while (x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE && steps < 100) {
    laserPath.push({ x, y, dir, color });
    
    const cell = grid[y][x];
    if (cell.type === 'mirror') {
      // 镜子反射: 0=\, 1=/, 2=\, 3=/
      const mirrorType = cell.rotation % 2;
      if (mirrorType === 0) {
        // \ 镜子: 上→右, 右→上, 下→左, 左→下
        dir = [1, 0, 3, 2][dir];
      } else {
        // / 镜子: 上→左, 左→上, 下→右, 右→下
        dir = [3, 2, 1, 0][dir];
      }
      // V2: 颜色过滤
      if (currentVersion === 2 && cell.color) {
        if (color === 'white') color = cell.color;
        else if (color !== cell.color) break; // 颜色不匹配，激光消失
      }
    }
    
    x += [0, 1, 0, -1][dir];
    y += [-1, 0, 1, 0][dir];
    steps++;
  }
}

function checkWin() {
  for (let p of laserPath) {
    if (p.x === target.x && p.y === target.y) {
      if (currentVersion === 1 || p.color === target.color) {
        score += 50;
        document.getElementById('score').textContent = score;
        setTimeout(() => {
          level++;
          document.getElementById('level').textContent = level;
          initLevel();
        }, 500);
        return;
      }
    }
  }
}

function draw() { if(!grid.length||!grid[0])return;
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // 绘制网格
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = 1;
  for (let i = 0; i <= GRID_SIZE; i++) {
    ctx.beginPath();
    ctx.moveTo(i * CELL_SIZE, 0);
    ctx.lineTo(i * CELL_SIZE, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * CELL_SIZE);
    ctx.lineTo(canvas.width, i * CELL_SIZE);
    ctx.stroke();
  }
  
  // 绘制激光源
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(laserSource.x * CELL_SIZE + CELL_SIZE/2, laserSource.y * CELL_SIZE + CELL_SIZE/2, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('源', laserSource.x * CELL_SIZE + CELL_SIZE/2, laserSource.y * CELL_SIZE + CELL_SIZE/2 + 4);
  
  // 绘制目标
  if (currentVersion === 2 && target.color) {
    const colors = { red: '#ef4444', green: '#22c55e', blue: '#3b82f6' };
    ctx.fillStyle = colors[target.color];
  } else {
    ctx.fillStyle = '#22c55e';
  }
  ctx.beginPath();
  ctx.arc(target.x * CELL_SIZE + CELL_SIZE/2, target.y * CELL_SIZE + CELL_SIZE/2, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText('目标', target.x * CELL_SIZE + CELL_SIZE/2, target.y * CELL_SIZE + CELL_SIZE/2 + 4);
  
  // 绘制镜子
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const cell = grid[y][x];
      if (cell.type === 'mirror') {
        const cx = x * CELL_SIZE + CELL_SIZE/2;
        const cy = y * CELL_SIZE + CELL_SIZE/2;
        
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(cell.rotation * Math.PI / 2);
        
        if (currentVersion === 2 && cell.color) {
          const colors = { red: '#ef4444', green: '#22c55e', blue: '#3b82f6' };
          ctx.fillStyle = colors[cell.color];
        } else {
          ctx.fillStyle = '#3b82f6';
        }
        
        // 绘制镜子 (对角线)
        ctx.fillRect(-20, -3, 40, 6);
        ctx.restore();
      }
    }
  }
  
  // 绘制激光
  if (laserPath.length > 0) {
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    
    for (let i = 0; i < laserPath.length; i++) {
      const p = laserPath[i];
      const colors = { red: '#ef4444', green: '#22c55e', blue: '#3b82f6', white: '#fff' };
      ctx.strokeStyle = colors[p.color] || '#ef4444';
      ctx.shadowBlur = 10;
      ctx.shadowColor = ctx.strokeStyle;
      
      const x = p.x * CELL_SIZE + CELL_SIZE/2;
      const y = p.y * CELL_SIZE + CELL_SIZE/2;
      const nx = x + [0, 1, 0, -1][p.dir] * CELL_SIZE/2;
      const ny = y + [-1, 0, 1, 0][p.dir] * CELL_SIZE/2;
      
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }
}

function gameLoop() {
  if (gameState !== 'playing') return;
  initLevel();
  draw();
  animationId = requestAnimationFrame(gameLoop);
}

draw();
