/**
 * Sand Fall V1 - Free Sand Simulation
 * 沙粒下落 V1: 自由模拟模式
 */
(function createSandV1(global) {
  const COLS = 120;
  const ROWS = 67;
  const CELL = 8;
  const COLORS = [
    { name: '黄色', value: '#FFD700' },
    { name: '红色', value: '#FF4444' },
    { name: '蓝色', value: '#4488FF' },
    { name: '绿色', value: '#44FF44' },
    { name: '白色', value: '#FFFFFF' }
  ];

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

    // Grid: 0 = empty, otherwise color index + 1 (1-5)
    let grid = [];
    // Walls: true = wall present
    let walls = [];
    let particles = 0;
    let currentColor = 0;
    let isDrawing = false;
    let isErasing = false;
    let wallMode = false;
    let mouseX = 0;
    let mouseY = 0;

    function initGrid() {
      grid = new Array(COLS * ROWS).fill(0);
      walls = new Array(COLS * ROWS).fill(false);
    }

    function getIndex(x, y) {
      return y * COLS + x;
    }

    function isValid(x, y) {
      return x >= 0 && x < COLS && y >= 0 && y < ROWS;
    }

    function isEmpty(x, y) {
      return isValid(x, y) && grid[getIndex(x, y)] === 0 && !walls[getIndex(x, y)];
    }

    function pourSand(cx, cy) {
      const col = Math.floor(cx / CELL);
      const row = Math.floor(cy / CELL);

      // Pour in a small radius
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = col + dx;
          const ny = row + dy;
          if (isEmpty(nx, ny) && Math.random() < 0.5) {
            grid[getIndex(nx, ny)] = currentColor + 1;
            particles++;
          }
        }
      }

      updateHud();
    }

    function updateSand() {
      // Update from bottom to top for proper falling
      for (let y = ROWS - 2; y >= 0; y--) {
        // Randomize order within row for more natural look
        const indices = [];
        for (let x = 0; x < COLS; x++) {
          if (grid[getIndex(x, y)] > 0) {
            indices.push(x);
          }
        }

        // Shuffle for natural movement
        for (let i = indices.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [indices[i], indices[j]] = [indices[j], indices[i]];
        }

        for (const x of indices) {
          const idx = getIndex(x, y);
          const color = grid[idx];
          grid[idx] = 0;

          // Try to fall straight down
          if (isEmpty(x, y + 1)) {
            grid[getIndex(x, y + 1)] = color;
          }
          // Try to slide left-down
          else if (isEmpty(x - 1, y + 1)) {
            grid[getIndex(x - 1, y + 1)] = color;
          }
          // Try to slide right-down
          else if (isEmpty(x + 1, y + 1)) {
            grid[getIndex(x + 1, y + 1)] = color;
          }
          // Can't move, stay in place
          else {
            grid[idx] = color;
          }
        }
      }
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

      // Draw walls
      ctx.fillStyle = '#8899aa';
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          if (walls[getIndex(x, y)]) {
            ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
            // Add wall texture
            ctx.fillStyle = '#667788';
            ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
            ctx.fillStyle = '#8899aa';
          }
        }
      }

      // Draw sand
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const colorIdx = grid[getIndex(x, y)];
          if (colorIdx > 0) {
            const color = COLORS[colorIdx - 1].value;
            ctx.fillStyle = color;
            ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);

            // Add shine effect
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.fillRect(x * CELL + 1, y * CELL + 1, 2, 2);
          }
        }
      }

      // Draw current color indicator
      ctx.fillStyle = COLORS[currentColor].value;
      ctx.fillRect(10, canvas.height - 30, 20, 20);
      ctx.fillStyle = '#ffffff';
      ctx.font = '14px Chakra Petch, Barlow, sans-serif';
      ctx.fillText('当前颜色: ' + COLORS[currentColor].name, 40, canvas.height - 15);

      // Draw wall mode indicator
      if (wallMode) {
        ctx.fillStyle = '#FFAA00';
        ctx.fillText('[W] 墙壁模式: 开启', 250, canvas.height - 15);
      }

      // Draw instructions
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.font = '12px Chakra Petch, Barlow, sans-serif';
      ctx.fillText('左键: 倒沙 | 右键/ W+左键: 放墙 | C: 清除 | 点击: 换色', 10, 20);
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
          score: particles,
          lives: 0,
          level: 1,
          state: paused ? '暂停' : '游戏中'
        });
      }
    }

    function mount(handlers) {
      canvas = handlers.canvas;
      ctx = canvas.getContext('2d');
      setHud = handlers.setHud;
      setStatus = handlers.setStatus;
      setInstruction = handlers.setInstruction;
      setControls = handlers.setControls;

      initGrid();

      // Event listeners
      canvas.addEventListener('mousedown', onMouseDown);
      canvas.addEventListener('mousemove', onMouseMove);
      canvas.addEventListener('mouseup', onMouseUp);
      canvas.addEventListener('mouseleave', onMouseUp);
      canvas.addEventListener('contextmenu', onRightClick);
      document.addEventListener('keydown', onKeyDown);
      document.addEventListener('keyup', onKeyUp);

      if (setInstruction) {
        setInstruction('点击倒沙，按W切换墙壁模式，C清除所有沙粒。点击切换颜色。');
      }
      if (setStatus) {
        setStatus('自由沙粒模拟 - 点击开始');
      }

      updateHud();
      render();
    }

    function onMouseDown(e) {
      if (e.button === 0) { // Left click
        if (wallMode) {
          isErasing = true;
          placeWall(e);
        } else {
          isDrawing = true;
          pourSand(e.offsetX, e.offsetY);
        }
      }
    }

    function onMouseMove(e) {
      mouseX = e.offsetX;
      mouseY = e.offsetY;

      if (isDrawing) {
        pourSand(mouseX, mouseY);
      } else if (isErasing) {
        placeWall(e);
      }
    }

    function onMouseUp(e) {
      if (e.button === 0) {
        isDrawing = false;
        isErasing = false;
      }
    }

    function onRightClick(e) {
      e.preventDefault();
      placeWall(e);
      return false;
    }

    function placeWall(e) {
      const col = Math.floor(e.offsetX / CELL);
      const row = Math.floor(e.offsetY / CELL);

      if (isValid(col, row)) {
        walls[getIndex(col, row)] = !walls[getIndex(col, row)];
        // Clear sand on wall
        if (walls[getIndex(col, row)]) {
          grid[getIndex(col, row)] = 0;
        }
        render();
      }
    }

    function onKeyDown(e) {
      if (e.key === 'w' || e.key === 'W') {
        wallMode = true;
        render();
      }
      if (e.key === 'c' || e.key === 'C') {
        // Clear all sand
        initGrid();
        particles = 0;
        updateHud();
        render();
        if (setStatus) {
          setStatus('已清除所有沙粒');
        }
      }
      if (e.key === ' ') {
        if (running) {
          togglePause();
        }
      }
    }

    function onKeyUp(e) {
      if (e.key === 'w' || e.key === 'W') {
        wallMode = false;
        render();
      }
    }

    function onClick() {
      // Cycle through colors on click (when not drawing)
      if (!isDrawing) {
        currentColor = (currentColor + 1) % COLORS.length;
        render();
      }
    }

    function start() {
      if (running) return;
      running = true;
      paused = false;
      if (setStatus) {
        setStatus('沙粒模拟中...');
      }
      if (setControls) {
        setControls({
          startDisabled: true,
          pauseDisabled: false,
          pauseLabel: '暂停'
        });
      }
      gameLoop();
    }

    function togglePause() {
      paused = !paused;
      if (setStatus) {
        setStatus(paused ? '已暂停' : '沙粒模拟中...');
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
      start();
    }

    function destroy() {
      running = false;
      paused = false;
      if (animId) {
        cancelAnimationFrame(animId);
        animId = null;
      }

      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('mouseleave', onMouseUp);
      canvas.removeEventListener('contextmenu', onRightClick);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);

      initGrid();
      particles = 0;
      currentColor = 0;
    }

    // Handle clicks for color cycling
    if (canvas) {
      canvas.addEventListener('click', onClick);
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
  global.SandArcade.createSandV1 = create;
})(window);
