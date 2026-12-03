/**
 * Tetris V2 - Advanced (Fixed)
 * 高级版俄罗斯方块：带Hold功能、Ghost预览、连消奖励
 * 修复：方块初始位置和下落边界检查
 */
(function createTetrisV2(global) {
  const COLS = 10;
  const ROWS = 20;
  const BLOCK_SIZE = 28;
  const COLORS = {
    bg: '#0f172a',
    grid: '#1e293b',
    ghost: 'rgba(255,255,255,0.15)',
    I: '#06b6d4',
    O: '#eab308',
    T: '#a855f7',
    S: '#22c55e',
    Z: '#ef4444',
    J: '#3b82f6',
    L: '#f97316'
  };

  const SHAPES = {
    I: [[1,1,1,1]],
    O: [[1,1],[1,1]],
    T: [[0,1,0],[1,1,1]],
    S: [[0,1,1],[1,1,0]],
    Z: [[1,1,0],[0,1,1]],
    J: [[1,0,0],[1,1,1]],
    L: [[0,0,1],[1,1,1]]
  };

  function createGame() {
    let canvas, ctx, canvasNext, ctxNext;
    let board, current, next, hold;
    let canHold, score, lines, level, speed, combo;
    let gameLoop, isRunning, isPaused;
    let setHud, setStatus;
    let moveDownActive = false;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      canvasNext = options.canvasNext;
      ctxNext = canvasNext.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;

      reset();
      draw();
      setStatus('按"开始"开始游戏');
    }

    function reset() {
      board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
      score = 0;
      lines = 0;
      level = 1;
      speed = 800;
      combo = 0;
      canHold = true;
      hold = null;
      isRunning = false;
      isPaused = false;
      next = randomPiece();
      spawnPiece();
      updateHud();
    }

    function randomPiece() {
      const types = Object.keys(SHAPES);
      const type = types[Math.floor(Math.random() * types.length)];
      return {
        type,
        shape: SHAPES[type].map(row => [...row]),
        x: Math.floor((COLS - SHAPES[type][0].length) / 2),
        y: 0
      };
    }

    function spawnPiece() {
      current = next;
      current.x = Math.floor((COLS - current.shape[0].length) / 2);
      current.y = 0;
      next = randomPiece();
      canHold = true;
      drawNext();
      drawHold();

      if (collision(current.x, current.y, current.shape)) {
        gameOver();
      }
    }

    function collision(x, y, shape) {
      for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
          if (shape[row][col]) {
            const newX = x + col;
            const newY = y + row;
            if (newX < 0 || newX >= COLS || newY >= ROWS) return true;
            if (newY >= 0 && board[newY][newX]) return true;
          }
        }
      }
      return false;
    }

    function getGhostY() {
      let ghostY = current.y;
      while (!collision(current.x, ghostY + 1, current.shape)) {
        ghostY++;
      }
      return ghostY;
    }

    function holdPiece() {
      if (!canHold) return;
      canHold = false;

      if (hold) {
        const temp = hold;
        hold = { type: current.type, shape: SHAPES[current.type].map(row => [...row]) };
        current = { ...temp, shape: SHAPES[temp.type].map(row => [...row]) };
        current.x = Math.floor((COLS - current.shape[0].length) / 2);
        current.y = 0;
      } else {
        hold = { type: current.type, shape: SHAPES[current.type].map(row => [...row]) };
        spawnPiece();
      }
      drawHold();
    }

    function merge() {
      for (let row = 0; row < current.shape.length; row++) {
        for (let col = 0; col < current.shape[row].length; col++) {
          if (current.shape[row][col]) {
            const y = current.y + row;
            if (y >= 0 && y < ROWS) {
              board[y][current.x + col] = current.type;
            }
          }
        }
      }
    }

    function clearLines() {
      let cleared = 0;
      for (let row = ROWS - 1; row >= 0; row--) {
        if (board[row].every(cell => cell !== 0)) {
          board.splice(row, 1);
          board.unshift(Array(COLS).fill(0));
          cleared++;
          row++;
        }
      }

      if (cleared > 0) {
        combo++;
        const points = [0, 100, 300, 500, 800];
        let earned = points[cleared] * level;
        if (combo > 1) earned += 50 * combo * level;
        score += earned;
        lines += cleared;

        if (lines >= level * 10) {
          level++;
          speed = Math.max(50, speed - 50);
        }
        updateHud();
      } else {
        combo = 0;
      }
    }

    function rotate() {
      const rotated = current.shape[0].map((_, i) =>
        current.shape.map(row => row[i]).reverse()
      );
      const kicks = [0, -1, 1, -2, 2];
      for (const kick of kicks) {
        if (!collision(current.x + kick, current.y, rotated)) {
          current.shape = rotated;
          current.x += kick;
          return;
        }
      }
    }

    function move(dx, dy) {
      const newX = current.x + dx;
      const newY = current.y + dy;
      
      if (!collision(newX, newY, current.shape)) {
        current.x = newX;
        current.y = newY;
        return true;
      }
      return false;
    }

    function drop() {
      if (!move(0, 1)) {
        merge();
        clearLines();
        spawnPiece();
      }
    }

    function hardDrop() {
      let dropped = 0;
      while (move(0, 1)) dropped++;
      score += dropped * 2;
      merge();
      clearLines();
      spawnPiece();
      updateHud();
    }

    function updateHud() {
      setHud({ score, lines, level, state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲' });
    }

    function draw() {
      const offsetX = (canvas.width - COLS * BLOCK_SIZE) / 2;
      const offsetY = 10;

      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(offsetX - 2, offsetY - 2, COLS * BLOCK_SIZE + 4, ROWS * BLOCK_SIZE + 4);

      ctx.strokeStyle = COLORS.grid;
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(offsetX + x * BLOCK_SIZE, offsetY);
        ctx.lineTo(offsetX + x * BLOCK_SIZE, offsetY + ROWS * BLOCK_SIZE);
        ctx.stroke();
      }
      for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(offsetX, offsetY + y * BLOCK_SIZE);
        ctx.lineTo(offsetX + COLS * BLOCK_SIZE, offsetY + y * BLOCK_SIZE);
        ctx.stroke();
      }

      for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
          if (board[row][col]) {
            drawBlock(ctx, offsetX + col * BLOCK_SIZE, offsetY + row * BLOCK_SIZE, board[row][col]);
          }
        }
      }

      if (current) {
        const ghostY = getGhostY();
        for (let row = 0; row < current.shape.length; row++) {
          for (let col = 0; col < current.shape[row].length; col++) {
            if (current.shape[row][col]) {
              // Ghost
              if (ghostY + row >= 0) {
                ctx.fillStyle = COLORS.ghost;
                ctx.fillRect(
                  offsetX + (current.x + col) * BLOCK_SIZE + 1,
                  offsetY + (ghostY + row) * BLOCK_SIZE + 1,
                  BLOCK_SIZE - 2,
                  BLOCK_SIZE - 2
                );
              }
              // 当前方块
              if (current.y + row >= 0) {
                drawBlock(ctx, offsetX + (current.x + col) * BLOCK_SIZE, offsetY + (current.y + row) * BLOCK_SIZE, current.type);
              }
            }
          }
        }
      }
    }

    function drawNext() {
      ctxNext.fillStyle = COLORS.bg;
      ctxNext.fillRect(0, 0, canvasNext.width, canvasNext.height);
      if (next) {
        const offsetX = (canvasNext.width - next.shape[0].length * 20) / 2;
        const offsetY = (canvasNext.height - next.shape.length * 20) / 2;
        for (let row = 0; row < next.shape.length; row++) {
          for (let col = 0; col < next.shape[row].length; col++) {
            if (next.shape[row][col]) {
              ctxNext.fillStyle = COLORS[next.type];
              ctxNext.fillRect(offsetX + col * 20, offsetY + row * 20, 18, 18);
            }
          }
        }
      }
    }

    function drawHold() {
      const holdCanvas = document.getElementById('hold-canvas');
      if (!holdCanvas) return;
      const hCtx = holdCanvas.getContext('2d');
      hCtx.fillStyle = COLORS.bg;
      hCtx.fillRect(0, 0, holdCanvas.width, holdCanvas.height);
      if (hold) {
        const offsetX = (holdCanvas.width - hold.shape[0].length * 20) / 2;
        const offsetY = (holdCanvas.height - hold.shape.length * 20) / 2;
        for (let row = 0; row < hold.shape.length; row++) {
          for (let col = 0; col < hold.shape[row].length; col++) {
            if (hold.shape[row][col]) {
              hCtx.fillStyle = canHold ? COLORS[hold.type] : '#475569';
              hCtx.fillRect(offsetX + col * 20, offsetY + row * 20, 18, 18);
            }
          }
        }
      }
    }

    function drawBlock(ctx, x, y, type) {
      ctx.fillStyle = COLORS[type];
      ctx.fillRect(x + 1, y + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(x + 1, y + 1, BLOCK_SIZE - 2, 4);
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.fillRect(x + 1, y + BLOCK_SIZE - 5, BLOCK_SIZE - 2, 4);
    }

    function gameOver() {
      isRunning = false;
      clearInterval(gameLoop);
      setStatus('游戏结束！得分：' + score);
      updateHud();
      
      const best = localStorage.getItem('best-tetris-v2') || 0;
      if (score > best) {
        localStorage.setItem('best-tetris-v2', score);
      }
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      updateHud();
      setStatus('游戏中 - C键Hold，空格硬降');
      gameLoop = setInterval(() => {
        drop();
        draw();
      }, speed);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      if (isPaused) {
        clearInterval(gameLoop);
        setStatus('已暂停');
      } else {
        gameLoop = setInterval(() => {
          drop();
          draw();
        }, speed);
        setStatus('游戏中 - C键Hold，空格硬降');
      }
      updateHud();
    }

    function restart() {
      clearInterval(gameLoop);
      reset();
      draw();
      setStatus('按"开始"开始游戏');
    }

    function destroy() {
      clearInterval(gameLoop);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    }

    function handleKeyDown(e) {
      if (!isRunning || isPaused) return;

      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          move(-1, 0);
          draw();
          break;
        case 'ArrowRight':
        case 'KeyD':
          move(1, 0);
          draw();
          break;
        case 'ArrowDown':
        case 'KeyS':
          if (!moveDownActive) {
            moveDownActive = true;
            drop();
            score += 1;
            updateHud();
            draw();
          }
          break;
        case 'ArrowUp':
        case 'KeyW':
          rotate();
          draw();
          break;
        case 'Space':
          hardDrop();
          draw();
          break;
        case 'KeyC':
        case 'ShiftLeft':
        case 'ShiftRight':
          holdPiece();
          draw();
          break;
        default:
          return;
      }
      e.preventDefault();
    }

    function handleKeyUp(e) {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        moveDownActive = false;
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);

    return {
      mount,
      start,
      togglePause,
      restart,
      destroy
    };
  }

  global.TetrisArcade = global.TetrisArcade || {};
  global.TetrisArcade.createTetrisV2 = createGame;
})(window);
