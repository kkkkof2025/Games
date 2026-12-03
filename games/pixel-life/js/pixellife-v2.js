/**
 * Pixel Life V2 - 领地模式
 * Two-color Game of Life territory battle.
 */
(function registerPixelLifeV2(global) {
  function createPixelLifeV2() {
    var canvas, ctx;
    var setHud, setStatus, setInstruction, setControls;
    var animId = null;
    var destroyed = false;

    var COLS = 60;
    var ROWS = 30;
    var CELL_W = 16;
    var CELL_H = 18;
    var GRID_X = (960 - COLS * CELL_W) / 2;
    var GRID_Y = (540 - ROWS * CELL_H) / 2 + 20;

    // grid values: 0=dead, 1=green(player), 2=red(AI)
    var grid = [];
    var prevGrid = [];
    var round = 0;
    var totalRounds = 10;
    var cellsToPlace = 10;
    var cellsPlaced = 0;
    var aiCellsPlaced = 0;
    var score = 0;
    var greenCount = 0;
    var redCount = 0;
    var phase = 'idle'; // idle, playerPlace, aiPlace, running, roundEnd, gameOver
    var running = false;
    var simTimer = 0;
    var simSpeed = 6;
    var gensPerRound = 20;
    var currentGen = 0;

    function init() {
      grid = [];
      for (var r = 0; r < ROWS; r++) {
        grid[r] = [];
        for (var c = 0; c < COLS; c++) {
          grid[r][c] = 0;
        }
      }
      prevGrid = grid.map(function(row) { return row.slice(); });
      round = 0;
      cellsPlaced = 0;
      aiCellsPlaced = 0;
      score = 0;
      greenCount = 0;
      redCount = 0;
      running = false;
      simTimer = 0;
      currentGen = 0;
      phase = 'idle';
      updateHud();
      setStatus('点击开始按钮开始领地对抗');
      setInstruction('放置绿色细胞 vs AI红色细胞，10回合对决');
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
    }

    function startRound() {
      round++;
      cellsPlaced = 0;
      aiCellsPlaced = 0;
      phase = 'playerPlace';
      updateHud();
      setStatus('回合 ' + round + '：放置 ' + cellsToPlace + ' 个绿色细胞（点击格子）');
      setInstruction('点击空格子放置你的细胞，剩余 ' + (cellsToPlace - cellsPlaced) + ' 个');
      setControls({ startDisabled: true, pauseDisabled: true, restartDisabled: false });
    }

    function aiPlaceCells() {
      phase = 'aiPlace';
      var placed = 0;
      while (placed < cellsToPlace) {
        var r = Math.floor(Math.random() * ROWS);
        var c = Math.floor(Math.random() * COLS);
        if (grid[r][c] === 0) {
          grid[r][c] = 2;
          placed++;
        }
      }
      updateHud();
      setStatus('AI放置了红色细胞，模拟开始运行！');
      setInstruction('模拟运行 ' + gensPerRound + ' 代...');
      setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false });

      // Start simulation
      running = true;
      currentGen = 0;
      simTimer = 0;
      phase = 'running';
    }

    function countColorNeighbors(r, c) {
      // Returns {total, green, red}
      var total = 0, green = 0, red = 0;
      for (var dr = -1; dr <= 1; dr++) {
        for (var dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          var nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
            if (grid[nr][nc] === 1) { total++; green++; }
            else if (grid[nr][nc] === 2) { total++; red++; }
          }
        }
      }
      return { total: total, green: green, red: red };
    }

    function stepGeneration() {
      var newGrid = [];
      for (var r = 0; r < ROWS; r++) {
        newGrid[r] = [];
        for (var c = 0; c < COLS; c++) {
          var nb = countColorNeighbors(r, c);
          if (grid[r][c] !== 0) {
            // Alive: survives with 2-3 neighbors
            newGrid[r][c] = (nb.total === 2 || nb.total === 3) ? grid[r][c] : 0;
          } else {
            // Dead: born with exactly 3 neighbors
            if (nb.total === 3) {
              // Color of majority neighbors
              if (nb.green > nb.red) newGrid[r][c] = 1;
              else if (nb.red > nb.green) newGrid[r][c] = 2;
              else newGrid[r][c] = Math.random() < 0.5 ? 1 : 2; // tie: random
            } else {
              newGrid[r][c] = 0;
            }
          }
        }
      }
      prevGrid = grid.map(function(row) { return row.slice(); });
      grid = newGrid;
      currentGen++;
      greenCount = 0;
      redCount = 0;
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          if (grid[r][c] === 1) greenCount++;
          else if (grid[r][c] === 2) redCount++;
        }
      }
    }

    function endRound() {
      running = false;
      phase = 'roundEnd';
      updateHud();

      if (round >= totalRounds) {
        // Game over
        score = greenCount * 10 - redCount * 5;
        if (score < 0) score = 0;
        phase = 'gameOver';
        setStatus('游戏结束！绿色：' + greenCount + ' 红色：' + redCount + ' 得分：' + score);
        setInstruction(greenCount > redCount ? '🎉 你赢了！' : greenCount === redCount ? '平局！' : 'AI赢了...');
        setControls({ startDisabled: true, pauseDisabled: true, restartDisabled: false });
        var best = localStorage.getItem('best-pixel-life-v2') || 0;
        if (score > best) localStorage.setItem('best-pixel-life-v2', score);
      } else {
        setStatus('回合 ' + round + ' 结束。绿色：' + greenCount + ' 红色：' + redCount);
        setInstruction('下一回合即将开始...');
        setControls({ startDisabled: true, pauseDisabled: true, restartDisabled: false });
        // Auto advance after brief pause
        setTimeout(function() {
          if (!destroyed) startRound();
        }, 1500);
      }
    }

    function onCanvasClick(mx, my) {
      if (phase !== 'playerPlace') return;
      var col = Math.floor((mx - GRID_X) / CELL_W);
      var row = Math.floor((my - GRID_Y) / CELL_H);
      if (row >= 0 && row < ROWS && col >= 0 && col < COLS && grid[row][col] === 0) {
        grid[row][col] = 1;
        cellsPlaced++;
        greenCount++;
        updateHud();
        setInstruction('剩余 ' + (cellsToPlace - cellsPlaced) + ' 个细胞');
        if (cellsPlaced >= cellsToPlace) {
          aiPlaceCells();
        }
      }
    }

    function draw() {
      ctx.clearRect(0, 0, 960, 540);

      // Grid background
      ctx.fillStyle = '#010c13';
      ctx.fillRect(GRID_X - 2, GRID_Y - 2, COLS * CELL_W + 4, ROWS * CELL_H + 4);

      // Grid lines
      ctx.strokeStyle = 'rgba(31,92,122,0.25)';
      ctx.lineWidth = 1;
      for (var r = 0; r <= ROWS; r++) {
        ctx.beginPath();
        ctx.moveTo(GRID_X, GRID_Y + r * CELL_H);
        ctx.lineTo(GRID_X + COLS * CELL_W, GRID_Y + r * CELL_H);
        ctx.stroke();
      }
      for (var c = 0; c <= COLS; c++) {
        ctx.beginPath();
        ctx.moveTo(GRID_X + c * CELL_W, GRID_Y);
        ctx.lineTo(GRID_X + c * CELL_W, GRID_Y + ROWS * CELL_H);
        ctx.stroke();
      }

      // Cells
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          if (grid[r][c] === 1) {
            ctx.fillStyle = '#3ee58c';
            ctx.shadowColor = '#3ee58c';
            ctx.shadowBlur = 5;
            ctx.fillRect(GRID_X + c * CELL_W + 1, GRID_Y + r * CELL_H + 1, CELL_W - 2, CELL_H - 2);
            ctx.shadowBlur = 0;
          } else if (grid[r][c] === 2) {
            ctx.fillStyle = '#ff6f61';
            ctx.shadowColor = '#ff6f61';
            ctx.shadowBlur = 5;
            ctx.fillRect(GRID_X + c * CELL_W + 1, GRID_Y + r * CELL_H + 1, CELL_W - 2, CELL_H - 2);
            ctx.shadowBlur = 0;
          }
        }
      }

      // Info
      ctx.fillStyle = '#3ee58c';
      ctx.font = '700 16px "Chakra Petch", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('🟢 绿色：' + greenCount, GRID_X, GRID_Y - 25);

      ctx.fillStyle = '#ff6f61';
      ctx.textAlign = 'right';
      ctx.fillText('🔴 红色：' + redCount, GRID_X + COLS * CELL_W, GRID_Y - 25);

      ctx.fillStyle = '#e6f5ff';
      ctx.textAlign = 'center';
      ctx.font = '700 18px "Chakra Petch", sans-serif';
      ctx.fillText('回合 ' + round + '/' + totalRounds + (running ? ' | 代 ' + currentGen : ''), 960 / 2, GRID_Y - 25);

      if (phase === 'running') {
        var best = localStorage.getItem('best-pixel-life-v2') || 0;
        ctx.fillStyle = '#9db9c9';
        ctx.font = '400 13px "Barlow", sans-serif';
        ctx.fillText('最高纪录：' + best, 960 / 2, GRID_Y + ROWS * CELL_H + 25);
      }

      if (phase === 'playerPlace') {
        ctx.fillStyle = '#ffc857';
        ctx.font = '700 16px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('点击放置绿色细胞（剩余 ' + (cellsToPlace - cellsPlaced) + '）', 960 / 2, GRID_Y + ROWS * CELL_H + 25);
      }
    }

    function tick() {
      if (destroyed) return;

      if (running) {
        simTimer++;
        if (simTimer >= simSpeed) {
          simTimer = 0;
          stepGeneration();
          updateHud();
          if (currentGen >= gensPerRound) {
            endRound();
          }
        }
      }

      draw();
      animId = requestAnimationFrame(tick);
    }

    var game = {
      mount: function mount(opts) {
        canvas = opts.canvas;
        ctx = canvas.getContext('2d');
        setHud = opts.setHud;
        setStatus = opts.setStatus;
        setInstruction = opts.setInstruction;
        setControls = opts.setControls;

        canvas.addEventListener('click', function(e) {
          var rect = canvas.getBoundingClientRect();
          var scaleX = 960 / rect.width;
          var scaleY = 540 / rect.height;
          onCanvasClick((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
        });

        init();
        animId = requestAnimationFrame(tick);
      },

      start: function start() {
        if (phase === 'idle') {
          startRound();
        }
      },

      togglePause: function togglePause() {
        if (running) {
          running = false;
          phase = 'roundEnd';
          setStatus('模拟暂停');
          setControls({ startDisabled: true, pauseDisabled: true, restartDisabled: false });
        }
      },

      restart: function restart() { init(); },
      destroy: function destroy() {
        destroyed = true;
        if (animId) cancelAnimationFrame(animId);
      }
    };

    return game;
  }

  global.PixelLifeArcade = global.PixelLifeArcade || {};
  global.PixelLifeArcade.createPixelLifeV2 = createPixelLifeV2;
})(window);