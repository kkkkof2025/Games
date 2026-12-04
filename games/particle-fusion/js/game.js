// 粒子融合游戏
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'menu';
let score = 0;
let bestScore = localStorage.getItem('best-particle-fusion') || 0;
let currentVersion = 1;
let animationId;

// 游戏参数
const CELL_SIZE = 80;
const GRID_SIZE = 5;
let grid = [];
let combo = 0;
let comboTimer = 0;
let particles = [];

const particleTypes = [
  { name: 'H', color: '#ef4444', value: 2 },
  { name: 'He', color: '#f97316', value: 4 },
  { name: 'Li', color: '#fbbf24', value: 8 },
  { name: 'Be', color: '#84cc16', value: 16 },
  { name: 'B', color: '#22c55e', value: 32 },
  { name: 'C', color: '#06b6d4', value: 64 },
  { name: 'N', color: '#3b82f6', value: 128 },
  { name: 'O', color: '#8b5cf6', value: 256 }
];

document.getElementById('best').textContent = bestScore;

function loadVersion(v) {
  currentVersion = v;
  document.querySelectorAll('.version-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i + 1 === v);
  });
  resetGame();
}

function initGrid() {
  grid = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    let row = [];
    for (let c = 0; c < GRID_SIZE; c++) {
      row.push({
        type: Math.random() > 0.7 ? 1 : 0,
        isAnti: false
      });
    }
    grid.push(row);
  }
  // 添加反物质
  addAntiMatter();
}

function addAntiMatter() {
  let count = 0;
  while (count < 2) {
    const r = Math.floor(Math.random() * GRID_SIZE);
    const c = Math.floor(Math.random() * GRID_SIZE);
    if (grid[r][c].type >= 0 && !grid[r][c].isAnti) {
      grid[r][c].isAnti = true;
      count++;
    }
  }
}

function resetGame() {
  gameState = 'menu';
  score = 0;
  combo = 0;
  particles = [];
  initGrid();
  document.getElementById('score').textContent = score;
  document.getElementById('combo').textContent = combo;
  cancelAnimationFrame(animationId);
  draw();
}

function startGame() {
  if (gameState === 'playing') return;
  gameState = 'playing';
  gameLoop();
}

// 滑动控制
let startX, startY;
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  startX = e.touches[0].clientX;
  startY = e.touches[0].clientY;
});

canvas.addEventListener('touchend', (e) => {
  e.preventDefault();
  if (gameState !== 'playing') return;
  const endX = e.changedTouches[0].clientX;
  const endY = e.changedTouches[0].clientY;
  const dx = endX - startX;
  const dy = endY - startY;
  
  if (Math.abs(dx) > Math.abs(dy)) {
    move(dx > 0 ? 'right' : 'left');
  } else {
    move(dy > 0 ? 'down' : 'up');
  }
});

// 键盘控制
document.addEventListener('keydown', (e) => {
  if (gameState !== 'playing') {
    if (e.key === ' ' && gameState === 'gameover') {
      resetGame();
      startGame();
    }
    return;
  }
  switch(e.key) {
    case 'ArrowUp': case 'w': case 'W': move('up'); break;
    case 'ArrowDown': case 's': case 'S': move('down'); break;
    case 'ArrowLeft': case 'a': case 'A': move('left'); break;
    case 'ArrowRight': case 'd': case 'D': move('right'); break;
  }
});

function move(direction) {
  let moved = false;
  let merged = new Set();
  
  const getCell = (r, c) => {
    if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) return null;
    return grid[r][c];
  };
  
  const moveCell = (r, c, dr, dc) => {
    const cell = grid[r][c];
    if (cell.type < 0) return false;
    
    let nr = r + dr;
    let nc = c + dc;
    
    while (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
      const next = grid[nr][nc];
      
      // 碰到反物质
      if (next.isAnti) {
        gameOver();
        return false;
      }
      
      // 空位
      if (next.type < 0) {
        grid[nr][nc] = { ...cell };
        grid[r][c] = { type: -1, isAnti: false };
        r = nr; c = nc;
        nr += dr; nc += dc;
        moved = true;
      }
      // 相同类型合并
      else if (next.type === cell.type && !merged.has(nr + ',' + nc) && !merged.has(r + ',' + c)) {
        // V2: 连锁模式
        if (currentVersion === 2) {
          const chainCount = triggerChain(nr, nc, cell.type + 1);
          score += particleTypes[cell.type].value * (chainCount + 1) * 2;
          combo += chainCount;
          comboTimer = 60;
        } else {
          score += particleTypes[cell.type].value * 2;
        }
        
        grid[nr][nc] = { type: cell.type + 1, isAnti: false };
        grid[r][c] = { type: -1, isAnti: false };
        merged.add(nr + ',' + nc);
        moved = true;
        
        // 创建粒子效果
        for (let i = 0; i < 10; i++) {
          particles.push({
            x: nc * CELL_SIZE + CELL_SIZE/2,
            y: nr * CELL_SIZE + CELL_SIZE/2,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            color: particleTypes[cell.type].color,
            life: 30
          });
        }
        break;
      }
      else break;
    }
    return moved;
  };
  
  // 根据方向遍历
  const dr = direction === 'up' ? -1 : direction === 'down' ? 1 : 0;
  const dc = direction === 'left' ? -1 : direction === 'right' ? 1 : 0;
  
  if (direction === 'up' || direction === 'left') {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        moveCell(r, c, dr, dc);
      }
    }
  } else {
    for (let r = GRID_SIZE - 1; r >= 0; r--) {
      for (let c = GRID_SIZE - 1; c >= 0; c--) {
        moveCell(r, c, dr, dc);
      }
    }
  }
  
  if (moved) {
    spawnParticle();
    if (Math.random() > 0.7) addAntiMatter();
    document.getElementById('score').textContent = score;
    document.getElementById('combo').textContent = combo;
  }
}

function triggerChain(r, c, newType) {
  let count = 0;
  const directions = [[0,1], [0,-1], [1,0], [-1,0]];
  
  for (let [dr, dc] of directions) {
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
      if (grid[nr][nc].type === newType) {
        grid[nr][nc].type++;
        count++;
        count += triggerChain(nr, nc, newType + 1);
      }
    }
  }
  return count;
}

function spawnParticle() {
  const emptyCells = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c].type < 0) emptyCells.push({ r, c });
    }
  }
  if (emptyCells.length > 0) {
    const cell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    grid[cell.r][cell.c] = { type: 0, isAnti: false };
  }
}

function update() {
  // 更新粒子
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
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
  
  // 检查是否还能移动
  let canMove = false;
  for (let r = 0; r < GRID_SIZE && !canMove; r++) {
    for (let c = 0; c < GRID_SIZE && !canMove; c++) {
      if (grid[r][c].type < 0) canMove = true;
      const dirs = [[0,1], [1,0]];
      for (let [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr < GRID_SIZE && nc < GRID_SIZE) {
          if (grid[r][c].type >= 0 && grid[r][c].type === grid[nr][nc].type) {
            canMove = true;
          }
        }
      }
    }
  }
  if (!canMove) gameOver();
}

function draw() { if(!grid.length||!grid[0])return;
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // 绘制网格
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = 2;
  for (let i = 0; i <= GRID_SIZE; i++) {
    ctx.beginPath();
    ctx.moveTo(i * CELL_SIZE, 0);
    ctx.lineTo(i * CELL_SIZE, GRID_SIZE * CELL_SIZE);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * CELL_SIZE);
    ctx.lineTo(GRID_SIZE * CELL_SIZE, i * CELL_SIZE);
    ctx.stroke();
  }
  
  // 绘制粒子
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const cell = grid[r][c];
      if (cell.type >= 0) {
        const x = c * CELL_SIZE + CELL_SIZE/2;
        const y = r * CELL_SIZE + CELL_SIZE/2;
        const type = particleTypes[cell.type];
        
        if (cell.isAnti) {
          // 反物质
          ctx.fillStyle = '#000';
          ctx.beginPath();
          ctx.arc(x, y, 30, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = '#ef4444';
          ctx.font = 'bold 24px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('✕', x, y + 8);
        } else {
          // 普通粒子
          ctx.fillStyle = type.color;
          ctx.beginPath();
          ctx.arc(x, y, 30, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 20px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(type.name, x, y + 6);
          ctx.font = '12px sans-serif';
          ctx.fillText(type.value, x, y + 22);
        }
      }
    }
  }
  
  // 绘制粒子效果
  for (let p of particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.life / 30;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  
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
    localStorage.setItem('best-particle-fusion', bestScore);
    document.getElementById('best').textContent = bestScore;
  }
}

function gameLoop() {
  if (gameState !== 'playing' && gameState !== 'gameover') return;
  update();
  initGrid();
  draw();
  if (gameState === 'playing') {
    animationId = requestAnimationFrame(gameLoop);
  }
}

draw();
