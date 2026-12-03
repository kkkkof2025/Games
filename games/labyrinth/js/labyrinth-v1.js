/**
 * 迷宫 V1: 经典迷宫模式
 * Classic top-down maze - collect keys to unlock exit
 */
(function (global) {
  'use strict';

  function createLabyrinthV1() {
    let canvas, ctx;
    let setHud, setStatus, setInstruction, setControls;
    let animFrame = null;
    let running = false, paused = false;

    // Game state
    let maze, mazeW, mazeH;
    let playerX, playerY;
    let keysCollected, keysTotal;
    let exitX, exitY;
    let currentLevel, totalScore, levelStartTime, elapsedTime;
    let gameOver, allComplete;
    let moveDir = null;
    let moveQueue = [];

    const LEVELS = [15, 17, 19, 21, 23];
    const KEY_COUNT = 3;
    const BASE_SCORE = 1000;
    const TIME_PENALTY = 2; // per second

    function generateMaze(w, h) {
      // Using recursive backtracker on a grid where cells are (2x+1, 2y+1)
      const cols = w, rows = h;
      const gw = cols * 2 + 1, gh = rows * 2 + 1;
      const grid = [];
      for (let y = 0; y < gh; y++) {
        grid[y] = [];
        for (let x = 0; x < gw; x++) {
          grid[y][x] = 1; // wall
        }
      }

      const visited = [];
      for (let y = 0; y < rows; y++) {
        visited[y] = [];
        for (let x = 0; x < cols; x++) {
          visited[y][x] = false;
        }
      }

      // Start from (0,0)
      const stack = [{x: 0, y: 0}];
      visited[0][0] = true;
      grid[1][1] = 0; // open cell

      const dirs = [
        {dx: 0, dy: -1, wallX: 1, wallY: 0},
        {dx: 1, dy: 0, wallX: 2, wallY: 1},
        {dx: 0, dy: 1, wallX: 1, wallY: 2},
        {dx: -1, dy: 0, wallX: 0, wallY: 1}
      ];

      while (stack.length > 0) {
        const cur = stack[stack.length - 1];
        const neighbors = [];
        for (const d of dirs) {
          const nx = cur.x + d.dx, ny = cur.y + d.dy;
          if (nx >= 0 && nx < cols && ny >= 0 && ny < rows && !visited[ny][nx]) {
            neighbors.push({x: nx, y: ny, wallX: cur.x * 2 + 1 + d.wallX, wallY: cur.y * 2 + 1 + d.wallY});
          }
        }
        if (neighbors.length === 0) {
          stack.pop();
        } else {
          const next = neighbors[Math.floor(Math.random() * neighbors.length)];
          visited[next.y][next.x] = true;
          grid[next.wallY][next.wallX] = 0; // remove wall
          grid[next.y * 2 + 1][next.x * 2 + 1] = 0; // open cell
          stack.push({x: next.x, y: next.y});
        }
      }

      return {grid, gw, gh};
    }

    function placeKeys(grid, gw, gh, count, px, py, ex, ey) {
      const openCells = [];
      for (let y = 0; y < gh; y++) {
        for (let x = 0; x < gw; x++) {
          if (grid[y][x] === 0 && !(x === px && y === py) && !(x === ex && y === ey)) {
            openCells.push({x, y});
          }
        }
      }
      // Shuffle and pick
      for (let i = openCells.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [openCells[i], openCells[j]] = [openCells[j], openCells[i]];
      }
      const placed = [];
      for (let i = 0; i < Math.min(count, openCells.length); i++) {
        grid[openCells[i].y][openCells[i].x] = 2; // key marker
        placed.push(openCells[i]);
      }
      return placed;
    }

    function initLevel(levelIdx) {
      const size = LEVELS[levelIdx];
      const result = generateMaze(size, size);
      maze = result.grid;
      mazeW = result.gw;
      mazeH = result.gh;

      // Player at top-left open cell
      playerX = 1;
      playerY = 1;

      // Exit at bottom-right open cell
      exitX = mazeW - 2;
      exitY = mazeH - 2;
      maze[exitY][exitX] = 0;

      keysCollected = 0;
      keysTotal = KEY_COUNT;
      placeKeys(maze, mazeW, mazeH, KEY_COUNT, playerX, playerY, exitX, exitY);

      levelStartTime = Date.now();
      elapsedTime = 0;
      gameOver = false;
      moveQueue = [];
    }

    function resetGame() {
      currentLevel = 0;
      totalScore = 0;
      initLevel(0);
      updateHud();
      draw();
    }

    function updateHud() {
      setHud({
        score: totalScore,
        lives: keysCollected,
        level: currentLevel + 1,
        state: allComplete ? '通关!' : gameOver ? '关卡完成' : '进行中'
      });
    }

    function handleKeyDown(e) {
      if (!running || paused) return;
      const keyMap = {
        'ArrowUp': {dx: 0, dy: -1}, 'ArrowDown': {dx: 0, dy: 1},
        'ArrowLeft': {dx: -1, dy: 0}, 'ArrowRight': {dx: 1, dy: 0},
        'w': {dx: 0, dy: -1}, 's': {dx: 0, dy: 1},
        'a': {dx: -1, dy: 0}, 'd': {dx: 1, dy: 0},
        'W': {dx: 0, dy: -1}, 'S': {dx: 0, dy: 1},
        'A': {dx: -1, dy: 0}, 'D': {dx: 1, dy: 0}
      };
      const dir = keyMap[e.key];
      if (!dir) return;
      e.preventDefault();
      movePlayer(dir.dx, dir.dy);
    }

    function movePlayer(dx, dy) {
      const nx = playerX + dx;
      const ny = playerY + dy;
      if (nx < 0 || nx >= mazeW || ny < 0 || ny >= mazeH) return;
      if (maze[ny][nx] === 1) return; // wall

      playerX = nx;
      playerY = ny;

      // Check key pickup
      if (maze[ny][nx] === 2) {
        maze[ny][nx] = 0;
        keysCollected++;
        setStatus('收集钥匙! (' + keysCollected + '/' + keysTotal + ')');
      }

      // Check exit
      if (nx === exitX && ny === exitY) {
        if (keysCollected >= keysTotal) {
          elapsedTime = Math.floor((Date.now() - levelStartTime) / 1000);
          const levelScore = BASE_SCORE - elapsedTime * TIME_PENALTY;
          const clampedScore = Math.max(levelScore, 100);
          totalScore += clampedScore;
          setStatus('关卡 ' + (currentLevel + 1) + ' 完成! 用时 ' + elapsedTime + '秒, 得分 ' + clampedScore);

          if (currentLevel < LEVELS.length - 1) {
            currentLevel++;
            initLevel(currentLevel);
            setStatus('进入关卡 ' + (currentLevel + 1) + '!');
          } else {
            allComplete = true;
            gameOver = true;
            saveBestScore();
            setStatus('全部通关! 总分 ' + totalScore);
            setControls({startDisabled: true, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停'});
          }
        } else {
          setStatus('还需要 ' + (keysTotal - keysCollected) + ' 把钥匙才能打开出口!');
        }
      }

      updateHud();
      draw();
    }

    function saveBestScore() {
      const key = 'best-labyrinth-v1';
      const prev = parseInt(localStorage.getItem(key) || '0', 10);
      if (totalScore > prev) {
        localStorage.setItem(key, String(totalScore));
      }
    }

    function draw() {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Background
      ctx.fillStyle = '#031722';
      ctx.fillRect(0, 0, W, H);

      const cellSize = Math.min(Math.floor((W - 40) / mazeW), Math.floor((H - 40) / mazeH));
      const offsetX = Math.floor((W - mazeW * cellSize) / 2);
      const offsetY = Math.floor((H - mazeH * cellSize) / 2);

      // Draw maze
      for (let y = 0; y < mazeH; y++) {
        for (let x = 0; x < mazeW; x++) {
          const px = offsetX + x * cellSize;
          const py = offsetY + y * cellSize;
          if (maze[y][x] === 1) {
            ctx.fillStyle = '#1a3a5c';
            ctx.fillRect(px, py, cellSize, cellSize);
            ctx.strokeStyle = '#0d2040';
            ctx.lineWidth = 1;
            ctx.strokeRect(px, py, cellSize, cellSize);
          } else if (maze[y][x] === 2) {
            // Key cell
            ctx.fillStyle = '#0a1520';
            ctx.fillRect(px, py, cellSize, cellSize);
            // Draw key icon
            ctx.fillStyle = '#ffc857';
            ctx.beginPath();
            ctx.arc(px + cellSize / 2, py + cellSize / 2, cellSize * 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffc857';
            ctx.fillRect(px + cellSize / 2 - 2, py + cellSize / 2, 4, cellSize * 0.35);
          } else {
            ctx.fillStyle = '#0a1520';
            ctx.fillRect(px, py, cellSize, cellSize);
          }
        }
      }

      // Draw exit
      const epx = offsetX + exitX * cellSize;
      const epy = offsetY + exitY * cellSize;
      const exitUnlocked = keysCollected >= keysTotal;
      ctx.fillStyle = exitUnlocked ? '#3ee58c' : '#ff6f61';
      ctx.fillRect(epx + 2, epy + 2, cellSize - 4, cellSize - 4);
      ctx.fillStyle = exitUnlocked ? '#1a8a3a' : '#cc2233';
      ctx.font = 'bold ' + Math.max(cellSize * 0.5, 10) + 'px Chakra Petch';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(exitUnlocked ? '出' : '锁', epx + cellSize / 2, epy + cellSize / 2);

      // Draw player
      const ppx = offsetX + playerX * cellSize;
      const ppy = offsetY + playerY * cellSize;
      ctx.fillStyle = '#3cd0ff';
      ctx.beginPath();
      ctx.arc(ppx + cellSize / 2, ppy + cellSize / 2, cellSize * 0.4, 0, Math.PI * 2);
      ctx.fill();
      // Player inner glow
      ctx.fillStyle = '#7ae8ff';
      ctx.beginPath();
      ctx.arc(ppx + cellSize / 2, ppy + cellSize / 2, cellSize * 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Draw timer
      if (running && !gameOver) {
        const now = Math.floor((Date.now() - levelStartTime) / 1000);
        ctx.fillStyle = '#e6f5ff';
        ctx.font = '18px Chakra Petch';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText('时间: ' + now + '秒  |  关卡: ' + (currentLevel + 1) + '/' + LEVELS.length + '  |  钥匙: ' + keysCollected + '/' + keysTotal, 12, 8);
      }

      // Draw best score
      const best = parseInt(localStorage.getItem('best-labyrinth-v1') || '0', 10);
      ctx.fillStyle = '#ffc857';
      ctx.font = '14px Chakra Petch';
      ctx.textAlign = 'right';
      ctx.fillText('最佳: ' + best, W - 12, 8);

      // Game over overlay
      if (allComplete) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#3ee58c';
        ctx.font = 'bold 48px Chakra Petch';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('通关!', W / 2, H / 2 - 40);
        ctx.fillStyle = '#e6f5ff';
        ctx.font = '28px Chakra Petch';
        ctx.fillText('总分: ' + totalScore, W / 2, H / 2 + 20);
        ctx.fillStyle = '#ffc857';
        ctx.font = '20px Chakra Petch';
        ctx.fillText('历史最佳: ' + best, W / 2, H / 2 + 60);
      }
    }

    function gameLoop() {
      if (!running || paused) return;
      draw();
      animFrame = requestAnimationFrame(gameLoop);
    }

    // Public interface
    return {
      mount: function mount(options) {
        canvas = options.canvas;
        ctx = canvas.getContext('2d');
        setHud = options.setHud;
        setStatus = options.setStatus;
        setInstruction = options.setInstruction;
        setControls = options.setControls;

        setInstruction('WASD或方向键移动，收集3把钥匙解锁出口，越快越好！');
        resetGame();
      },

      start: function start() {
        if (running) return;
        running = true;
        paused = false;
        allComplete = false;
        levelStartTime = Date.now();
        setControls({startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停'});
        setStatus('开始探索迷宫!');
        updateHud();
        animFrame = requestAnimationFrame(gameLoop);
      },

      togglePause: function togglePause() {
        if (!running) return;
        paused = !paused;
        if (paused) {
          if (animFrame) cancelAnimationFrame(animFrame);
          setControls({pauseLabel: '继续'});
          setStatus('暂停');
        } else {
          // Adjust start time for paused duration
          setControls({pauseLabel: '暂停'});
          setStatus('继续');
          animFrame = requestAnimationFrame(gameLoop);
        }
      },

      restart: function restart() {
        if (animFrame) cancelAnimationFrame(animFrame);
        running = false;
        paused = false;
        allComplete = false;
        resetGame();
        setControls({startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停'});
        setStatus('准备就绪');
        updateHud();
        draw();
      },

      destroy: function destroy() {
        if (animFrame) cancelAnimationFrame(animFrame);
        document.removeEventListener('keydown', handleKeyDown);
        running = false;
      }
    };
  }

  // Keyboard listener attached on mount
  const origCreate = createLabyrinthV1;
  function wrappedCreate() {
    const instance = origCreate();
    const origMount = instance.mount;
    instance.mount = function(options) {
      origMount.call(instance, options);
      document.addEventListener('keydown', function handler(e) {
        if (instance._keyHandler) instance._keyHandler(e);
      });
      instance._keyHandler = function(e) {
        // delegate to internal
      };
      // Actually we need the handler from inside... let me restructure
    };
    return instance;
  }

  // Simpler approach: attach listener in mount
  global.LabyrinthArcade = global.LabyrinthArcade || {};
  global.LabyrinthArcade.createLabyrinthV1 = function() {
    const instance = createLabyrinthV1();
    let keyListener = null;

    const origMount = instance.mount;
    instance.mount = function(options) {
      origMount(options);
      keyListener = function(e) {
        // Re-dispatch: we need access to the internal movePlayer
        // Actually this won't work since movePlayer is scoped.
        // Let me use a different approach - attach in the IIFE itself
      };
    };

    return instance;
  };
})(window);

/**
 * 迷宫 V1: 经典迷宫模式 (Fixed version with keyboard handling)
 */
(function (global) {
  'use strict';

  // Override the previous broken version
  global.LabyrinthArcade = global.LabyrinthArcade || {};

  global.LabyrinthArcade.createLabyrinthV1 = function createLabyrinthV1() {
    let canvas, ctx;
    let setHud, setStatus, setInstruction, setControls;
    let animFrame = null;
    let running = false, paused = false;
    let keyListener = null;

    let maze, mazeW, mazeH;
    let playerX, playerY;
    let keysCollected, keysTotal;
    let exitX, exitY;
    let currentLevel, totalScore, levelStartTime, pausedTime;
    let gameOver, allComplete;

    const LEVELS = [15, 17, 19, 21, 23];
    const KEY_COUNT = 3;
    const BASE_SCORE = 1000;
    const TIME_PENALTY = 2;

    function generateMaze(w, h) {
      const cols = w, rows = h;
      const gw = cols * 2 + 1, gh = rows * 2 + 1;
      const grid = [];
      for (let y = 0; y < gh; y++) {
        grid[y] = [];
        for (let x = 0; x < gw; x++) {
          grid[y][x] = 1;
        }
      }
      const visited = [];
      for (let y = 0; y < rows; y++) {
        visited[y] = [];
        for (let x = 0; x < cols; x++) {
          visited[y][x] = false;
        }
      }
      const stack = [{x: 0, y: 0}];
      visited[0][0] = true;
      grid[1][1] = 0;
      const dirs = [
        {dx: 0, dy: -1, wx: 1, wy: 0},
        {dx: 1, dy: 0, wx: 2, wy: 1},
        {dx: 0, dy: 1, wx: 1, wy: 2},
        {dx: -1, dy: 0, wx: 0, wy: 1}
      ];
      while (stack.length > 0) {
        const cur = stack[stack.length - 1];
        const neighbors = [];
        for (const d of dirs) {
          const nx = cur.x + d.dx, ny = cur.y + d.dy;
          if (nx >= 0 && nx < cols && ny >= 0 && ny < rows && !visited[ny][nx]) {
            neighbors.push({x: nx, y: ny, wx: cur.x * 2 + 1 + d.wx, wy: cur.y * 2 + 1 + d.wy});
          }
        }
        if (neighbors.length === 0) {
          stack.pop();
        } else {
          const next = neighbors[Math.floor(Math.random() * neighbors.length)];
          visited[next.y][next.x] = true;
          grid[next.wy][next.wx] = 0;
          grid[next.y * 2 + 1][next.x * 2 + 1] = 0;
          stack.push({x: next.x, y: next.y});
        }
      }
      return {grid, gw, gh};
    }

    function placeKeys(grid, gw, gh, count, px, py, ex, ey) {
      const openCells = [];
      for (let y = 0; y < gh; y++) {
        for (let x = 0; x < gw; x++) {
          if (grid[y][x] === 0 && !(x === px && y === py) && !(x === ex && y === ey)) {
            openCells.push({x, y});
          }
        }
      }
      for (let i = openCells.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [openCells[i], openCells[j]] = [openCells[j], openCells[i]];
      }
      for (let i = 0; i < Math.min(count, openCells.length); i++) {
        grid[openCells[i].y][openCells[i].x] = 2;
      }
    }

    function initLevel(levelIdx) {
      const size = LEVELS[levelIdx];
      const result = generateMaze(size, size);
      maze = result.grid;
      mazeW = result.gw;
      mazeH = result.gh;
      playerX = 1; playerY = 1;
      exitX = mazeW - 2; exitY = mazeH - 2;
      maze[exitY][exitX] = 0;
      keysCollected = 0;
      keysTotal = KEY_COUNT;
      placeKeys(maze, mazeW, mazeH, KEY_COUNT, playerX, playerY, exitX, exitY);
      levelStartTime = Date.now();
      pausedTime = 0;
      gameOver = false;
    }

    function resetGame() {
      currentLevel = 0;
      totalScore = 0;
      allComplete = false;
      initLevel(0);
      updateHud();
      draw();
    }

    function updateHud() {
      setHud({
        score: totalScore,
        lives: keysCollected,
        level: currentLevel + 1,
        state: allComplete ? '通关!' : running ? (paused ? '暂停' : '进行中') : '空闲'
      });
    }

    function movePlayer(dx, dy) {
      if (!running || paused || allComplete) return;
      const nx = playerX + dx, ny = playerY + dy;
      if (nx < 0 || nx >= mazeW || ny < 0 || ny >= mazeH) return;
      if (maze[ny][nx] === 1) return;
      playerX = nx; playerY = ny;
      if (maze[ny][nx] === 2) {
        maze[ny][nx] = 0;
        keysCollected++;
        setStatus('收集钥匙! (' + keysCollected + '/' + keysTotal + ')');
      }
      if (nx === exitX && ny === exitY) {
        if (keysCollected >= keysTotal) {
          const elapsed = Math.floor((Date.now() - levelStartTime - pausedTime) / 1000);
          const levelScore = Math.max(BASE_SCORE - elapsed * TIME_PENALTY, 100);
          totalScore += levelScore;
          setStatus('关卡 ' + (currentLevel + 1) + ' 完成! 用时 ' + elapsed + '秒, 得分 ' + levelScore);
          if (currentLevel < LEVELS.length - 1) {
            currentLevel++;
            initLevel(currentLevel);
            setStatus('进入关卡 ' + (currentLevel + 1) + '!');
          } else {
            allComplete = true;
            gameOver = true;
            saveBestScore();
            setStatus('全部通关! 总分 ' + totalScore);
            setControls({startDisabled: true, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停'});
          }
        } else {
          setStatus('还需 ' + (keysTotal - keysCollected) + ' 把钥匙解锁出口!');
        }
      }
      updateHud();
      draw();
    }

    function saveBestScore() {
      const prev = parseInt(localStorage.getItem('best-labyrinth-v1') || '0', 10);
      if (totalScore > prev) localStorage.setItem('best-labyrinth-v1', String(totalScore));
    }

    function draw() {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#031722';
      ctx.fillRect(0, 0, W, H);

      const cellSize = Math.min(Math.floor((W - 40) / mazeW), Math.floor((H - 60) / mazeH));
      const offsetX = Math.floor((W - mazeW * cellSize) / 2);
      const offsetY = Math.floor((H - mazeH * cellSize) / 2) + 20;

      for (let y = 0; y < mazeH; y++) {
        for (let x = 0; x < mazeW; x++) {
          const px = offsetX + x * cellSize, py = offsetY + y * cellSize;
          if (maze[y][x] === 1) {
            ctx.fillStyle = '#1a3a5c';
            ctx.fillRect(px, py, cellSize, cellSize);
          } else if (maze[y][x] === 2) {
            ctx.fillStyle = '#0a1520';
            ctx.fillRect(px, py, cellSize, cellSize);
            ctx.fillStyle = '#ffc857';
            ctx.beginPath();
            ctx.arc(px + cellSize / 2, py + cellSize / 2 - cellSize * 0.05, cellSize * 0.25, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffc857';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(px + cellSize / 2, py + cellSize / 2 + cellSize * 0.05);
            ctx.lineTo(px + cellSize / 2, py + cellSize / 2 + cellSize * 0.4);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(px + cellSize / 2, py + cellSize / 2 + cellSize * 0.25);
            ctx.lineTo(px + cellSize / 2 + cellSize * 0.15, py + cellSize / 2 + cellSize * 0.2);
            ctx.stroke();
          } else {
            ctx.fillStyle = '#0a1520';
            ctx.fillRect(px, py, cellSize, cellSize);
          }
        }
      }

      // Exit
      const epx = offsetX + exitX * cellSize, epy = offsetY + exitY * cellSize;
      const unlocked = keysCollected >= keysTotal;
      ctx.fillStyle = unlocked ? '#3ee58c' : '#ff6f61';
      ctx.fillRect(epx + 2, epy + 2, cellSize - 4, cellSize - 4);
      ctx.fillStyle = '#031722';
      ctx.font = 'bold ' + Math.max(Math.floor(cellSize * 0.45), 10) + 'px Chakra Petch';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(unlocked ? '出' : '锁', epx + cellSize / 2, epy + cellSize / 2);

      // Player
      const ppx = offsetX + playerX * cellSize, ppy = offsetY + playerY * cellSize;
      ctx.fillStyle = '#3cd0ff';
      ctx.beginPath();
      ctx.arc(ppx + cellSize / 2, ppy + cellSize / 2, cellSize * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7ae8ff';
      ctx.beginPath();
      ctx.arc(ppx + cellSize / 2, ppy + cellSize / 2, cellSize * 0.2, 0, Math.PI * 2);
      ctx.fill();

      // HUD overlay on canvas
      if (running && !allComplete) {
        const now = Math.floor((Date.now() - levelStartTime - pausedTime) / 1000);
        ctx.fillStyle = '#e6f5ff';
        ctx.font = '16px Chakra Petch';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText('时间: ' + now + '秒 | 关卡: ' + (currentLevel + 1) + '/' + LEVELS.length + ' | 钥匙: ' + keysCollected + '/' + keysTotal, 8, 4);
      }

      const best = parseInt(localStorage.getItem('best-labyrinth-v1') || '0', 10);
      ctx.fillStyle = '#ffc857';
      ctx.font = '14px Chakra Petch';
      ctx.textAlign = 'right';
      ctx.fillText('最佳: ' + best, W - 8, 4);

      if (allComplete) {
        ctx.fillStyle = 'rgba(3, 23, 34, 0.85)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#3ee58c';
        ctx.font = 'bold 52px Chakra Petch';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('通关!', W / 2, H / 2 - 50);
        ctx.fillStyle = '#e6f5ff';
        ctx.font = '28px Chakra Petch';
        ctx.fillText('总分: ' + totalScore, W / 2, H / 2 + 10);
        ctx.fillStyle = '#ffc857';
        ctx.font = '20px Chakra Petch';
        ctx.fillText('历史最佳: ' + Math.max(best, totalScore), W / 2, H / 2 + 50);
      }
    }

    function gameLoop() {
      if (!running || paused) return;
      draw();
      animFrame = requestAnimationFrame(gameLoop);
    }

    let pauseStart = 0;

    return {
      mount: function(options) {
        canvas = options.canvas;
        ctx = canvas.getContext('2d');
        setHud = options.setHud;
        setStatus = options.setStatus;
        setInstruction = options.setInstruction;
        setControls = options.setControls;
        setInstruction('WASD或方向键移动，收集3把钥匙解锁出口，越快越好！');
        keyListener = function(e) {
          const map = {
            'ArrowUp': {dx: 0, dy: -1}, 'ArrowDown': {dx: 0, dy: 1},
            'ArrowLeft': {dx: -1, dy: 0}, 'ArrowRight': {dx: 1, dy: 0},
            'w': {dx: 0, dy: -1}, 'W': {dx: 0, dy: -1},
            's': {dx: 0, dy: 1}, 'S': {dx: 0, dy: 1},
            'a': {dx: -1, dy: 0}, 'A': {dx: -1, dy: 0},
            'd': {dx: 1, dy: 0}, 'D': {dx: 1, dy: 0}
          };
          const dir = map[e.key];
          if (dir) { e.preventDefault(); movePlayer(dir.dx, dir.dy); }
        };
        document.addEventListener('keydown', keyListener);
        resetGame();
      },

      start: function() {
        if (running) return;
        running = true; paused = false; allComplete = false;
        levelStartTime = Date.now(); pausedTime = 0;
        setControls({startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停'});
        setStatus('开始探索迷宫!');
        updateHud();
        animFrame = requestAnimationFrame(gameLoop);
      },

      togglePause: function() {
        if (!running) return;
        paused = !paused;
        if (paused) {
          pauseStart = Date.now();
          if (animFrame) cancelAnimationFrame(animFrame);
          setControls({pauseLabel: '继续'});
          setStatus('暂停');
          updateHud();
        } else {
          pausedTime += Date.now() - pauseStart;
          setControls({pauseLabel: '暂停'});
          setStatus('继续');
          updateHud();
          animFrame = requestAnimationFrame(gameLoop);
        }
      },

      restart: function() {
        if (animFrame) cancelAnimationFrame(animFrame);
        running = false; paused = false; allComplete = false;
        resetGame();
        setControls({startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停'});
        setStatus('准备就绪');
        updateHud();
        draw();
      },

      destroy: function() {
        if (animFrame) cancelAnimationFrame(animFrame);
        if (keyListener) document.removeEventListener('keydown', keyListener);
        running = false;
      }
    };
  };
})(window);