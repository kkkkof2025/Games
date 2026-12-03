/**
 * Sudoku Game
 */
(function() {
  let board = [];
  let solution = [];
  let fixed = [];
  let selected = null;
  let difficulty = 40; // 移除的格子数

  const boardEl = document.getElementById('board');
  const messageEl = document.getElementById('message');

  // 生成有效数独
  function generateSolution() {
    const grid = Array(9).fill().map(() => Array(9).fill(0));
    fillGrid(grid);
    return grid;
  }

  function fillGrid(grid) {
    const empty = findEmpty(grid);
    if (!empty) return true;
    const [row, col] = empty;
    const nums = shuffle([1,2,3,4,5,6,7,8,9]);
    for (const num of nums) {
      if (isValid(grid, row, col, num)) {
        grid[row][col] = num;
        if (fillGrid(grid)) return true;
        grid[row][col] = 0;
      }
    }
    return false;
  }

  function findEmpty(grid) {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] === 0) return [r, c];
      }
    }
    return null;
  }

  function isValid(grid, row, col, num) {
    // 行检查
    if (grid[row].includes(num)) return false;
    // 列检查
    if (grid.some(r => r[col] === num)) return false;
    // 3x3块检查
    const br = Math.floor(row / 3) * 3;
    const bc = Math.floor(col / 3) * 3;
    for (let r = br; r < br + 3; r++) {
      for (let c = bc; c < bc + 3; c++) {
        if (grid[r][c] === num) return false;
      }
    }
    return true;
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function createPuzzle(sol, removeCount) {
    const puzzle = sol.map(row => [...row]);
    const fixedGrid = Array(9).fill().map(() => Array(9).fill(true));
    let removed = 0;
    while (removed < removeCount) {
      const r = Math.floor(Math.random() * 9);
      const c = Math.floor(Math.random() * 9);
      if (puzzle[r][c] !== 0) {
        puzzle[r][c] = 0;
        fixedGrid[r][c] = false;
        removed++;
      }
    }
    return { puzzle, fixedGrid };
  }

  window.loadVersion = function(v) {
    document.querySelectorAll('.version-btn').forEach((btn, i) => btn.classList.toggle('active', i === v - 1));
    difficulty = v === 1 ? 40 : 55;
    initGame();
  };

  window.initGame = function() {
    solution = generateSolution();
    const { puzzle, fixedGrid } = createPuzzle(solution, difficulty);
    board = puzzle;
    fixed = fixedGrid;
    selected = null;
    messageEl.textContent = '';
    renderBoard();
  };

  function renderBoard() {
    boardEl.innerHTML = '';
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const cell = document.createElement('input');
        cell.type = 'text';
        cell.className = 'cell';
        cell.maxLength = 1;
        cell.value = board[r][c] || '';
        cell.readOnly = fixed[r][c];
        if (fixed[r][c]) cell.classList.add('fixed');
        if (selected && selected.r === r && selected.c === c) cell.classList.add('selected');
        if (c === 2 || c === 5) cell.classList.add('thick-right');
        if (r === 2 || r === 5) cell.classList.add('thick-bottom');
        
        cell.addEventListener('focus', () => {
          selected = { r, c };
          renderBoard();
        });
        
        cell.addEventListener('input', (e) => {
          const val = parseInt(e.target.value);
          if (val >= 1 && val <= 9) {
            board[r][c] = val;
          } else {
            board[r][c] = 0;
            e.target.value = '';
          }
        });
        
        boardEl.appendChild(cell);
      }
    }
  }

  window.inputNum = function(num) {
    if (!selected || fixed[selected.r][selected.c]) return;
    board[selected.r][selected.c] = num;
    renderBoard();
  };

  window.checkSolution = function() {
    let correct = true;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] !== solution[r][c]) {
          correct = false;
          break;
        }
      }
    }
    messageEl.textContent = correct ? '🎉 正确！恭喜通关！' : '❌ 还有错误，请继续检查';
    messageEl.style.color = correct ? '#22c55e' : '#ef4444';
  };

  initGame();
})();
