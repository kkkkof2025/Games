/**
 * Minesweeper Game
 */
(function() {
  let rows = 9, cols = 9, mines = 10;
  let board = [];
  let revealed = [];
  let flagged = [];
  let gameOver = false;
  let firstClick = true;

  const boardEl = document.getElementById('board');
  const minesLeftEl = document.getElementById('minesLeft');
  const messageEl = document.getElementById('message');

  const COLORS = ['', '#3b82f6', '#22c55e', '#ef4444', '#8b5cf6', '#f59e0b', '#06b6d4', '#000', '#64748b'];

  window.loadVersion = function(v) {
    document.querySelectorAll('.version-btn').forEach((btn, i) => btn.classList.toggle('active', i === v - 1));
    if (v === 1) { rows = 9; cols = 9; mines = 10; }
    else { rows = 16; cols = 16; mines = 40; }
    initGame();
  };

  window.initGame = function() {
    board = [];
    revealed = Array(rows).fill().map(() => Array(cols).fill(false));
    flagged = Array(rows).fill().map(() => Array(cols).fill(false));
    gameOver = false;
    firstClick = true;
    messageEl.textContent = '';
    minesLeftEl.textContent = mines;
    renderBoard();
  };

  function placeMines(excludeR, excludeC) {
    board = Array(rows).fill().map(() => Array(cols).fill(0));
    let placed = 0;
    while (placed < mines) {
      const r = Math.floor(Math.random() * rows);
      const c = Math.floor(Math.random() * cols);
      if (board[r][c] !== -1 && !(Math.abs(r - excludeR) <= 1 && Math.abs(c - excludeC) <= 1)) {
        board[r][c] = -1;
        placed++;
      }
    }
    // 计算数字
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (board[r][c] === -1) continue;
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc] === -1) count++;
          }
        }
        board[r][c] = count;
      }
    }
  }

  function renderBoard() {
    boardEl.innerHTML = '';
    boardEl.style.gridTemplateColumns = `repeat(${cols}, 30px)`;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = document.createElement('button');
        cell.className = 'cell';
        cell.dataset.r = r;
        cell.dataset.c = c;
        cell.addEventListener('click', () => handleClick(r, c));
        cell.addEventListener('contextmenu', (e) => { e.preventDefault(); handleFlag(r, c); });
        if (revealed[r][c]) {
          cell.classList.add('revealed');
          if (board[r][c] === -1) {
            cell.classList.add('mine');
            cell.textContent = '💣';
          } else if (board[r][c] > 0) {
            cell.textContent = board[r][c];
            cell.style.color = COLORS[board[r][c]];
          }
        } else if (flagged[r][c]) {
          cell.classList.add('flagged');
        }
        boardEl.appendChild(cell);
      }
    }
  }

  function handleClick(r, c) {
    if (gameOver || flagged[r][c] || revealed[r][c]) return;
    
    if (firstClick) {
      firstClick = false;
      placeMines(r, c);
    }
    
    reveal(r, c);
    renderBoard();
    checkWin();
  }

  function reveal(r, c) {
    if (r < 0 || r >= rows || c < 0 || c >= cols || revealed[r][c] || flagged[r][c]) return;
    revealed[r][c] = true;
    
    if (board[r][c] === -1) {
      gameOver = true;
      messageEl.textContent = '💥 游戏结束！';
      revealAll();
      return;
    }
    
    if (board[r][c] === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          reveal(r + dr, c + dc);
        }
      }
    }
  }

  function revealAll() {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        revealed[r][c] = true;
      }
    }
    renderBoard();
  }

  function handleFlag(r, c) {
    if (gameOver || revealed[r][c]) return;
    flagged[r][c] = !flagged[r][c];
    const flagCount = flagged.flat().filter(f => f).length;
    minesLeftEl.textContent = mines - flagCount;
    renderBoard();
  }

  function checkWin() {
    if (gameOver) return;
    let unrevealed = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!revealed[r][c] && board[r][c] !== -1) unrevealed++;
      }
    }
    if (unrevealed === 0) {
      gameOver = true;
      messageEl.textContent = '🎉 恭喜通关！';
    }
  }

  initGame();
})();
