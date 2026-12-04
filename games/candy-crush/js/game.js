// 糖果传奇游戏
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'menu';
let score = 0;
let bestScore = localStorage.getItem('best-candy-crush') || 0;
let currentVersion = 1;
let animationId;
let timeLeft = 60;

// 游戏参数
const GRID_SIZE = 8;
const CELL_SIZE = 45;
const PADDING = 20;
const candyTypes = ['🔴', '🟢', '🔵', '🟡', '🟣', '🟠'];
let grid = [];
let selectedCell = null;
let animating = false;

document.getElementById('best').textContent = bestScore;

function loadVersion(v) {
  currentVersion = v;
  document.querySelectorAll('.version-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i + 1 === v);
  });
  document.getElementById('timeDisplay').style.display = v === 2 ? 'block' : 'none';
  resetGame();
}

function initGrid() {
  grid = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    let row = [];
    for (let c = 0; c < GRID_SIZE; c++) {
      let type;
      do {
        type = Math.floor(Math.random() * candyTypes.length);
      } while ((r >= 2 && grid[r-1][c] === type && grid[r-2][c] === type) ||
               (c >= 2 && row[c-1] === type && row[c-2] === type));
      row.push(type);
    }
    grid.push(row);
  }
}

function resetGame() {
  gameState = 'menu';
  score = 0;
  timeLeft = 60;
  selectedCell = null;
  animating = false;
  initGrid();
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

// 点击控制
function getCellFromPos(x, y) {
  const c = Math.floor((x - PADDING) / CELL_SIZE);
  const r = Math.floor((y - PADDING) / CELL_SIZE);
  if (r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE) return { r, c };
  return null;
}

canvas.addEventListener('click', (e) => {
  if (gameState !== 'playing' || animating) return;
  const rect = canvas.getBoundingClientRect();
  const cell = getCellFromPos(e.clientX - rect.left, e.clientY - rect.top);
  if (!cell) return;
  
  if (!selectedCell) {
    selectedCell = cell;
  } else {
    const dr = Math.abs(cell.r - selectedCell.r);
    const dc = Math.abs(cell.c - selectedCell.c);
    if (dr + dc === 1) {
      swapCandies(selectedCell, cell);
    }
    selectedCell = null;
  }
});

// 触摸支持
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  if (gameState !== 'playing' || animating) return;
  const rect = canvas.getBoundingClientRect();
  const touch = e.touches[0];
  const cell = getCellFromPos(touch.clientX - rect.left, touch.clientY - rect.top);
  if (!cell) return;
  
  if (!selectedCell) {
    selectedCell = cell;
  } else {
    const dr = Math.abs(cell.r - selectedCell.r);
    const dc = Math.abs(cell.c - selectedCell.c);
    if (dr + dc === 1) {
      swapCandies(selectedCell, cell);
    }
    selectedCell = null;
  }
});

function swapCandies(cell1, cell2) {
  const temp = grid[cell1.r][cell1.c];
  grid[cell1.r][cell1.c] = grid[cell2.r][cell2.c];
  grid[cell2.r][cell2.c] = temp;
  
  const matches = findMatches();
  if (matches.length === 0) {
    // 交换回来
    grid[cell1.r][cell1.c] = grid[cell2.r][cell2.c];
    grid[cell2.r][cell2.c] = temp;
  } else {
    processMatches();
  }
}

function findMatches() {
  let matches = [];
  let matched = new Set();
  
  // 横向检查
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE - 2; c++) {
      const type = grid[r][c];
      if (type === -1) continue;
      if (grid[r][c+1] === type && grid[r][c+2] === type) {
        matched.add(r + ',' + c);
        matched.add(r + ',' + (c+1));
        matched.add(r + ',' + (c+2));
      }
    }
  }
  
  // 纵向检查
  for (let c = 0; c < GRID_SIZE; c++) {
    for (let r = 0; r < GRID_SIZE - 2; r++) {
      const type = grid[r][c];
      if (type === -1) continue;
      if (grid[r+1][c] === type && grid[r+2][c] === type) {
        matched.add(r + ',' + c);
        matched.add((r+1) + ',' + c);
        matched.add((r+2) + ',' + c);
      }
    }
  }
  
  return Array.from(matched).map(s => {
    const [r, c] = s.split(',').map(Number);
    return { r, c };
  });
}

function processMatches() {
  animating = true;
  let matches = findMatches();
  
  while (matches.length > 0) {
    // 计分
    score += matches.length * 10;
    if (matches.length > 3) score += (matches.length - 3) * 20;
    document.getElementById('score').textContent = score;
    
    // 移除匹配的糖果
    for (let m of matches) {
      grid[m.r][m.c] = -1;
    }
    
    // 下落
    for (let c = 0; c < GRID_SIZE; c++) {
      let writePos = GRID_SIZE - 1;
      for (let r = GRID_SIZE - 1; r >= 0; r--) {
        if (grid[r][c] !== -1) {
          grid[writePos][c] = grid[r][c];
          if (writePos !== r) grid[r][c] = -1;
          writePos--;
        }
      }
      // 填充新糖果
      for (let r = writePos; r >= 0; r--) {
        grid[r][c] = Math.floor(Math.random() * candyTypes.length);
      }
    }
    
    matches = findMatches();
  }
  
  animating = false;
}

function draw() { if(!grid.length||!grid[0])return;
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // 绘制网格背景
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const x = PADDING + c * CELL_SIZE;
      const y = PADDING + r * CELL_SIZE;
      
      // 选中高亮
      if (selectedCell && selectedCell.r === r && selectedCell.c === c) {
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(x - 2, y - 2, CELL_SIZE + 4, CELL_SIZE + 4);
      }
      
      ctx.fillStyle = '#334155';
      ctx.fillRect(x, y, CELL_SIZE - 2, CELL_SIZE - 2);
      
      if (grid[r][c] !== -1) {
        ctx.font = '30px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(candyTypes[grid[r][c]], x + CELL_SIZE/2, y + CELL_SIZE/2);
      }
    }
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
    localStorage.setItem('best-candy-crush', bestScore);
    document.getElementById('best').textContent = bestScore;
  }
}

function gameLoop() {
  if (gameState !== 'playing' && gameState !== 'gameover') return;
  initGrid();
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
