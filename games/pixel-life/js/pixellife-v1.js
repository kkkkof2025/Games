/**
 * Pixel Life V1 - 生命游戏模式
 * Conway's Game of Life as an interactive challenge game.
 */
(function registerPixelLifeV1(global) {
  function createPixelLifeV1() {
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

    var grid = [];
    var prevGrid = [];
    var level = 1;
    var score = 0;
    var generation = 0;
    var aliveCount = 0;
    var running = false;
    var paused = false;
    var phase = 'idle'; // idle, editing, running, checking, won, lost
    var simTimer = 0;
    var simSpeed = 8; // frames per generation step

    // Level definitions: [survive gens, min population]
    var LEVELS = [
      [10, 5], [20, 10], [30, 15], [40, 20], [50, 25],
      [60, 30], [70, 35], [80, 40], [90, 45], [100, 50]
    ];

    function init() {
      grid = [];
      for (var r = 0; r < ROWS; r++) {
        grid[r] = [];
        for (var c = 0; c < COLS; c++) {
          grid[r][c] = 0;
        }
      }
      prevGrid = grid.map(function(row) { return row.slice(); });
      level = 1;
      score = 0;
      generation = 0;
      aliveCount = 0;
      running = false;
      paused = false;
      phase = 'editing';
      simTimer = 0;
      updateHud();
      setStatus('点击格子放置细胞，然后按开始运行模拟');
      setInstruction('关卡 ' + level + '：存活 ' + LEVELS[level - 1][0] + ' 代，至少 ' + LEVELS[level - 1][1] + ' 个细胞');
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
    }

    function updateHud() {
      var stateText = '编辑';
      if (phase === 'running') stateText = paused ? '暂停' : '运行';
      else if (phase === 'won') stateText = '过关';
      else if (phase === 'lost') stateText = '失败';
      setHud({ score: score, lives: aliveCount, level: level, state: stateText });
    }

    function countAlive() {
      var count = 0;
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          if (grid[r][c]) count++;
        }
      }
      return count;
    }

    function countNeighbors(r, c) {
      var count = 0;
      for (var dr = -1; dr <= 1; dr++) {
        for (var dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          var nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && grid[nr][nc]) count++;
        }
      }
      return count;
    }

    function stepGeneration() {
      var newGrid = [];
      for (var r = 0; r < ROWS; r++) {
        newGrid[r] = [];
        for (var c = 0; c < COLS; c++) {
          var n = countNeighbors(r, c);
          if (grid[r][c]) {
            newGrid[r][c] = (n === 2 || n === 3) ? 1 : 0;
          } else {
            newGrid[r][c] = (n === 3) ? 1 : 0;
          }
        }
      }
      // Check if stable (same as previous)
      var sameAsPrev = true;
      var allDead = true;
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          if (newGrid[r][c] !== prevGrid[r][c]) sameAsPrev = false;
          if (newGrid[r][c]) allDead = false;
        }
      }

      prevGrid = grid.map(function(row) { return row.slice(); });
      grid = newGrid;
      generation++;
      aliveCount = countAlive();

      // Auto-pause if stable or dead
      if (sameAsPrev || allDead) {
        running = false;
        paused = true;
        phase = 'editing';
        if (allDead) {
          setStatus('所有细胞死亡！请重新编辑后继续');
        } else {
          setStatus('图案已稳定！请编辑后继续运行');
        }
        setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '继续' });
      }
    }

    function checkLevel() {
      var lv = LEVELS[level - 1];
      if (generation >= lv[0] && aliveCount >= lv[1]) {
        // Level passed!
        var bonus = aliveCount - lv[1];
        score += level * 100 + bonus * 10;
        level++;
        generation = 0;
        if (level > LEVELS.length) {
          phase = 'won';
          setStatus('🎉 全部关卡通关！最终分数：' + score);
          setInstruction('恭喜！你是生命游戏大师！');
          setControls({ startDisabled: true, pauseDisabled: true, restartDisabled: false });
          var best = localStorage.getItem('best-pixel-life-v1') || 0;
          if (score > best) localStorage.setItem('best-pixel-life-v1', score);
        } else {
          phase = 'editing';
          running = false;
          setStatus('✓ 关卡 ' + (level - 1) + ' 通关！进入关卡 ' + level);
          setInstruction('关卡 ' + level + '：存活 ' + LEVELS[level - 1][0] + ' 代，至少 ' + LEVELS[level - 1][1] + ' 个细胞');
          setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false });
        }
        updateHud();
      }
    }

    function onCanvasClick(mx, my) {
      if (phase !== 'editing') return;
      var col = Math.floor((mx - GRID_X) / CELL_W);
      var row = Math.floor((my - GRID_Y) / CELL_H);
      if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
        grid[row][col] = grid[row][col] ? 0 : 1;
        aliveCount = countAlive();
        updateHud();
      }
    }

    function draw() {
      ctx.clearRect(0, 0, 960, 540);

      // Grid background
      ctx.fillStyle = '#010c13';
      ctx.fillRect(GRID_X - 2, GRID_Y - 2, COLS * CELL_W + 4, ROWS * CELL_H + 4);

      // Grid lines
      ctx.strokeStyle = 'rgba(31,92,122,0.3)';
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
          if (grid[r][c]) {
            ctx.fillStyle = '#3cd0ff';
            ctx.shadowColor = '#3cd0ff';
            ctx.shadowBlur = 6;
            ctx.fillRect(GRID_X + c * CELL_W + 1, GRID_Y + r * CELL_H + 1, CELL_W - 2, CELL_H - 2);
            ctx.shadowBlur = 0;
          }
        }
      }

      // Info overlay
      ctx.fillStyle = '#e6f5ff';
      ctx.font = '700 18px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('第 ' + generation + ' 代 | 存活细胞：' + aliveCount, 960 / 2, GRID_Y - 25);

      var best = localStorage.getItem('best-pixel-life-v1') || 0;
      ctx.fillStyle = '#9db9c9';
      ctx.font = '400 13px "Barlow", sans-serif';
      ctx.fillText('最高纪录：' + best, 960 / 2, GRID_Y + ROWS * CELL_H + 25);
    }

    function tick() {
      if (destroyed) return;

      if (running && !paused) {
        simTimer++;
        if (simTimer >= simSpeed) {
          simTimer = 0;
          stepGeneration();
          checkLevel();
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
        if (phase === 'editing') {
          running = true;
          paused = false;
          phase = 'running';
          updateHud();
          setStatus('模拟运行中...');
          setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停' });
        }
      },

      togglePause: function togglePause() {
        if (phase === 'running') {
          paused = !paused;
          if (paused) {
            phase = 'editing';
            setStatus('模拟暂停，可编辑细胞后继续');
            setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
          } else {
            phase = 'running';
            setStatus('模拟运行中...');
            setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '继续' });
          }
          updateHud();
        }
      },

      restart: function restart() {
        init();
      },

      destroy: function destroy() {
        destroyed = true;
        if (animId) cancelAnimationFrame(animId);
      }
    };

    return game;
  }

  global.PixelLifeArcade = global.PixelLifeArcade || {};
  global.PixelLifeArcade.createPixelLifeV1 = createPixelLifeV1;
})(window);