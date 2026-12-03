/**
 * Sand Fall V2 - Challenge Mode
 * 沙粒下落 V2: 挑战模式 - 填充容器
 */
(function createSandV2(global) {
  const COLS = 120;
  const ROWS = 67;
  const CELL = 8;
  const SANDS_PER_CLICK = 5;
  const TIME_LIMIT = 30; // seconds per level
  const COLORS = [
    { name: '黄色', value: '#FFD700' }
  ];

  // Level definitions: container shapes and targets
  const LEVELS = [
    {
      name: '第1关: 方形桶',
      desc: '填充方形容器到75%',
      target: 75,
      sand: 500,
      container: createRectangle(30, 30, 60, 30)
    },
    {
      name: '第2关: 宽矩形',
      desc: '填充宽矩形到70%',
      target: 70,
      sand: 600,
      container: createRectangle(20, 25, 80, 35)
    },
    {
      name: '第3关: 高容器',
      desc: '填充高容器到65%',
      target: 65,
      sand: 550,
      container: createRectangle(45, 15, 30, 45)
    },
    {
      name: '第4关: 三角形',
      desc: '填充三角形到60%',
      target: 60,
      sand: 500,
      container: createTriangle(60, 50, 40, 20, 80, 50)
    },
    {
      name: '第5关: 双层容器',
      desc: '同时填充两个容器到70%',
      target: 70,
      sand: 700,
      container: [createRectangle(15, 30, 35, 30), createRectangle(70, 30, 35, 30)]
    },
    {
      name: '第6关: 梯形',
      desc: '填充梯形容器到65%',
      target: 65,
      sand: 600,
      container: createTrapezoid(35, 30, 50, 35, 30)
    },
    {
      name: '第7关: L形',
      desc: '填充L形容器到60%',
      target: 60,
      sand: 550,
      container: createLShape(25, 25, 35, 40)
    },
    {
      name: '第8关: 圆形',
      desc: '填充近似圆形到55%',
      target: 55,
      sand: 500,
      container: createCircle(60, 40, 20)
    },
    {
      name: '第9关: 复杂形状',
      desc: '填充复杂形状到60%',
      target: 60,
      sand: 650,
      container: [createRectangle(20, 20, 30, 40), createRectangle(70, 20, 30, 40), createRectangle(45, 35, 30, 25)]
    },
    {
      name: '第10关: 终极挑战',
      desc: '填充大型复合容器到65%',
      target: 65,
      sand: 800,
      container: [createRectangle(15, 20, 90, 35), createTriangle(50, 55, 30, 35, 70, 55)]
    }
  ];

  // Helper functions to create container shapes
  function createRectangle(x, y, w, h) {
    const cells = [];
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        cells.push({ x: x + dx, y: y + dy });
      }
    }
    return cells;
  }

  function createTriangle(cx, bottomY, width, topY, unused, unused2) {
    const cells = [];
    const height = bottomY - topY;
    for (let y = topY; y <= bottomY; y++) {
      const progress = (y - topY) / height;
      const halfWidth = Math.floor((width / 2) * progress);
      for (let x = cx - halfWidth; x <= cx + halfWidth; x++) {
        cells.push({ x, y });
      }
    }
    return cells;
  }

  function createTrapezoid(x, y, topW, bottomW, h) {
    const cells = [];
    for (let dy = 0; dy < h; dy++) {
      const progress = dy / h;
      const leftX = x - Math.floor((bottomW - topW) / 2 * progress);
      const width = topW + Math.floor((bottomW - topW) * progress);
      for (let dx = 0; dx < width; dx++) {
        cells.push({ x: leftX + dx, y: y + dy });
      }
    }
    return cells;
  }

  function createLShape(x, y, w, h) {
    const cells = [];
    // Vertical part
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < Math.floor(w / 2); dx++) {
        cells.push({ x: x + dx, y: y + dy });
      }
    }
    // Horizontal part
    for (let dx = 0; dx < w; dx++) {
      for (let dy = 0; dy < Math.floor(h / 2); dy++) {
        cells.push({ x: x + dx, y: y + h - Math.floor(h / 2) + dy });
      }
    }
    return cells;
  }

  function createCircle(cx, cy, radius) {
    const cells = [];
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy <= radius * radius) {
          cells.push({ x: cx + dx, y: cy + dy });
        }
      }
    }
    return cells;
  }

  function create() {
    let canvas = null;
    let ctx = null;
    let setHud = null;
    let setStatus = null;
    let setInstruction = null;
    let setControls = null;
    let animId = null;
    let running = false;
    let paused = false;

    // Game state
    let grid = [];
    let containerMask = []; // true if cell is part of container
    let currentLevel = 0;
    let score = 0;
    let totalScore = 0;
    let sandLeft = 0;
    let sandPlaced = 0;
    let containerCells = 0;
    let filledCells = 0;
    let timeLeft = TIME_LIMIT;
    let timerInterval = null;
    let levelComplete = false;
    let gameOver = false;

    function initGrid() {
      grid = new Array(COLS * ROWS).fill(0);
      containerMask = new Array(COLS * ROWS).fill(false);
    }

    function getIndex(x, y) {
      return y * COLS + x;
    }

    function isValid(x, y) {
      return x >= 0 && x < COLS && y >= 0 && y < ROWS;
    }

    function isEmpty(x, y) {
      return isValid(x, y) && grid[getIndex(x, y)] === 0;
    }

    function isInContainer(x, y) {
      return isValid(x, y) && containerMask[getIndex(x, y)];
    }

    function loadLevel(levelIdx) {
      if (levelIdx >= LEVELS.length) {
        // Game complete!
        gameOver = true;
        if (setStatus) {
          setStatus('恭喜通关！最终得分: ' + totalScore);
        }
        return;
      }

      currentLevel = levelIdx;
      const level = LEVELS[levelIdx];

      initGrid();
      sandLeft = level.sand;
      sandPlaced = 0;
      filledCells = 0;
      timeLeft = TIME_LIMIT;
      levelComplete = false;

      // Build container mask
      containerMask = new Array(COLS * ROWS).fill(false);
      containerCells = 0;

      const containers = Array.isArray(level.container) ? level.container : [level.container];
      for (const container of containers) {
        for (const cell of container) {
          if (isValid(cell.x, cell.y)) {
            containerMask[getIndex(cell.x, cell.y)] = true;
            containerCells++;
          }
        }
      }

      updateHud();
      if (setStatus) {
        setStatus(level.name + ' - ' + level.desc);
      }
      if (setInstruction) {
        setInstruction('目标填充: ' + level.target + '% | 沙粒: ' + sandLeft);
      }
    }

    function pourSand(cx, cy) {
      if (sandLeft <= 0 || levelComplete || gameOver) return;

      const col = Math.floor(cx / CELL);
      const row = Math.floor(cy / CELL);

      let poured = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = col + dx;
          const ny = row + dy;
          if (isEmpty(nx, ny) && Math.random() < 0.6 && poured < SANDS_PER_CLICK) {
            grid[getIndex(nx, ny)] = 1;
            sandLeft--;
            sandPlaced++;
            poured++;
          }
        }
      }

      updateHud();
    }

    function updateSand() {
      if (levelComplete || gameOver) return;

      for (let y = ROWS - 2; y >= 0; y--) {
        const indices = [];
        for (let x = 0; x < COLS; x++) {
          if (grid[getIndex(x, y)] > 0) {
            indices.push(x);
          }
        }

        for (let i = indices.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [indices[i], indices[j]] = [indices[j], indices[i]];
        }

        for (const x of indices) {
          const idx = getIndex(x, y);
          const color = grid[idx];
          grid[idx] = 0;

          if (isEmpty(x, y + 1)) {
            grid[getIndex(x, y + 1)] = color;
          } else if (isEmpty(x - 1, y + 1)) {
            grid[getIndex(x - 1, y + 1)] = color;
          } else if (isEmpty(x + 1, y + 1)) {
            grid[getIndex(x + 1, y + 1)] = color;
          } else {
            grid[idx] = color;
          }
        }
      }

      // Check fill percentage
      filledCells = 0;
      for (let i = 0; i < containerMask.length; i++) {
        if (containerMask[i] && grid[i] > 0) {
          filledCells++;
        }
      }

      const fillPercent = containerCells > 0 ? (filledCells / containerCells) * 100 : 0;

      if (fillPercent >= LEVELS[currentLevel].target && !levelComplete) {
        completeLevel(fillPercent);
      }

      updateHud();
    }

    function completeLevel(fillPercent) {
      levelComplete = true;

      const level = LEVELS[currentLevel];
      const baseScore = 1000;
      const bonus = Math.floor((fillPercent - level.target) * 10);
      const timeBonus = Math.floor(timeLeft * 20);
      const levelScore = baseScore + Math.max(0, bonus) + timeBonus;

      score = levelScore;
      totalScore += levelScore;

      // Save best score
      const bestKey = 'best-sand-v2';
      const best = parseInt(localStorage.getItem(bestKey) || '0', 10);
      if (totalScore > best) {
        localStorage.setItem(bestKey, String(totalScore));
      }

      if (setStatus) {
        setStatus('关卡完成! 得分: ' + levelScore + ' (基础:1000 + 超额:' + Math.max(0, bonus) + ' + 时间:' + timeBonus + ')');
      }
      if (setInstruction) {
        setInstruction('按空格或点击"开始"进入下一关');
      }

      updateHud();
    }

    function nextLevel() {
      if (currentLevel + 1 < LEVELS.length) {
        loadLevel(currentLevel + 1);
        if (running && !paused) {
          startTimer();
        }
      } else {
        gameOver = true;
        if (setStatus) {
          setStatus('恭喜通关所有关卡！最终得分: ' + totalScore);
        }
      }
    }

    function startTimer() {
      if (timerInterval) clearInterval(timerInterval);

      timerInterval = setInterval(() => {
        if (!paused && running) {
          timeLeft--;
          if (timeLeft <= 0) {
            timeLeft = 0;
            // Time's up - check if passed
            const fillPercent = containerCells > 0 ? (filledCells / containerCells) * 100 : 0;
            if (fillPercent >= LEVELS[currentLevel].target) {
              completeLevel(fillPercent);
            } else {
              // Failed - retry or game over
              if (setStatus) {
                setStatus('时间到! 填充率: ' + fillPercent.toFixed(1) + '% < 目标: ' + LEVELS[currentLevel].target + '%');
              }
              if (setInstruction) {
                setInstruction('按"重开"重新挑战本关');
              }
              levelComplete = true; // Prevent further play
            }
            clearInterval(timerInterval);
          }
          updateHud();
        }
      }, 1000);
    }

    function render() {
      if (!ctx) return;

      // Clear
      ctx.fillStyle = '#0a1628';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid background
      ctx.fillStyle = '#0d1f3c';
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          if ((x + y) % 2 === 0) {
            ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
          }
        }
      }

      // Draw container outline
      ctx.strokeStyle = '#4488FF';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);

      const containers = Array.isArray(LEVELS[currentLevel].container)
        ? LEVELS[currentLevel].container
        : [LEVELS[currentLevel].container];

      for (const container of containers) {
        for (const cell of container) {
          ctx.fillStyle = 'rgba(68, 136, 255, 0.1)';
          ctx.fillRect(cell.x * CELL, cell.y * CELL, CELL, CELL);
        }
      }

      ctx.setLineDash([]);

      // Draw target line
      const targetPercent = LEVELS[currentLevel].target / 100;
      const containers2 = Array.isArray(LEVELS[currentLevel].container)
        ? LEVELS[currentLevel].container
        : [LEVELS[currentLevel].container];

      // Find container bounds for target line
      let minY = ROWS, maxY = 0;
      for (const container of containers2) {
        for (const cell of container) {
          minY = Math.min(minY, cell.y);
          maxY = Math.max(maxY, cell.y);
        }
      }

      const targetY = minY + (maxY - minY) * (1 - targetPercent);
      ctx.strokeStyle = '#44FF44';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.moveTo(0, targetY * CELL);
      ctx.lineTo(COLS * CELL, targetY * CELL);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw sand
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const colorIdx = grid[getIndex(x, y)];
          if (colorIdx > 0) {
            ctx.fillStyle = COLORS[0].value;
            ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
          }
        }
      }

      // Draw HUD on canvas
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(10, 10, 250, 90);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '14px Chakra Petch, Barlow, sans-serif';
      ctx.fillText('关卡: ' + (currentLevel + 1) + '/' + LEVELS.length, 20, 30);
      ctx.fillText('沙粒剩余: ' + sandLeft, 20, 50);
      ctx.fillText('时间: ' + timeLeft + 's', 20, 70);

      const fillPct = containerCells > 0 ? ((filledCells / containerCells) * 100).toFixed(1) : '0.0';
      ctx.fillText('填充率: ' + fillPct + '% / ' + LEVELS[currentLevel].target + '%', 20, 90);

      if (levelComplete && !gameOver) {
        ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
        ctx.fillRect(0, canvas.height / 2 - 30, canvas.width, 60);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 24px Chakra Petch, Barlow, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('关卡完成! 得分: ' + score, canvas.width / 2, canvas.height / 2 + 8);
        ctx.textAlign = 'left';
      }
    }

    function gameLoop() {
      if (!running) return;

      if (!paused) {
        updateSand();
      }

      render();
      animId = requestAnimationFrame(gameLoop);
    }

    function updateHud() {
      if (setHud) {
        setHud({
          score: totalScore,
          lives: sandLeft,
          level: currentLevel + 1,
          state: paused ? '暂停' : levelComplete ? '完成' : '游戏中'
        });
      }
    }

    function onMouseDown(e) {
      if (e.button === 0 && !levelComplete && !gameOver) {
        pourSand(e.offsetX, e.offsetY);
      }
    }

    function onMouseMove(e) {
      if (e.buttons === 1 && !levelComplete && !gameOver) {
        pourSand(e.offsetX, e.offsetY);
      }
    }

    function onKeyDown(e) {
      if (e.key === ' ' && levelComplete && !gameOver) {
        nextLevel();
      }
    }

    function mount(handlers) {
      canvas = handlers.canvas;
      ctx = canvas.getContext('2d');
      setHud = handlers.setHud;
      setStatus = handlers.setStatus;
      setInstruction = handlers.setInstruction;
      setControls = handlers.setControls;

      loadLevel(0);

      canvas.addEventListener('mousedown', onMouseDown);
      canvas.addEventListener('mousemove', onMouseMove);
      document.addEventListener('keydown', onKeyDown);

      if (setInstruction) {
        setInstruction('点击倒沙填充容器。达到目标填充率即可过关！');
      }

      render();
    }

    function start() {
      if (running) return;
      running = true;
      paused = false;
      if (setStatus) {
        setStatus(LEVELS[currentLevel].name + ' - 进行中...');
      }
      if (setControls) {
        setControls({
          startDisabled: true,
          pauseDisabled: false,
          pauseLabel: '暂停'
        });
      }
      startTimer();
      gameLoop();
    }

    function togglePause() {
      paused = !paused;
      if (setStatus) {
        setStatus(paused ? '已暂停' : LEVELS[currentLevel].name + ' - 进行中...');
      }
      if (setControls) {
        setControls({
          pauseLabel: paused ? '继续' : '暂停'
        });
      }
      updateHud();
    }

    function restart() {
      destroy();
      mount({ canvas, setHud, setStatus, setInstruction, setControls });
      loadLevel(0);
      start();
    }

    function destroy() {
      running = false;
      paused = false;
      if (animId) {
        cancelAnimationFrame(animId);
        animId = null;
      }
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }

      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('keydown', onKeyDown);

      initGrid();
      totalScore = 0;
      gameOver = false;
    }

    return {
      mount,
      start,
      togglePause,
      restart,
      destroy
    };
  }

  global.SandArcade = global.SandArcade || {};
  global.SandArcade.createSandV2 = create;
})(window);
