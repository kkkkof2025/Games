/**
 * 迷宫 V2: 迷雾迷宫
 * Fog of war maze - only see area around player, memorize the path
 */
(function (global) {
  'use strict';

  global.LabyrinthArcade = global.LabyrinthArcade || {};

  global.LabyrinthArcade.createLabyrinthV2 = function createLabyrinthV2() {
    let canvas, ctx;
    let setHud, setStatus, setInstruction, setControls;
    let animFrame = null;
    let running = false, paused = false;
    let keyListener = null;

    let maze, mazeW, mazeH;
    let playerX, playerY;
    let exitX, exitY;
    let explored = [];
    let currentLevel, totalScore, levelStartTime, pausedTime;
    let gameOver, allComplete;
    let viewRadius = 2;

    const LEVELS = [12, 14, 16];
    const BASE_SCORE = 1000;
    const TIME_PENALTY = 3;

    function generateMaze(w, h) {
      const cols = w, rows = h;
      const gw = cols * 2 + 1, gh = rows * 2 + 1;
      const grid = [];
      for (let y = 0; y < gh; y++) {
        grid[y] = [];
        for (let x = 0; x < gw; x++) grid[y][x] = 1;
      }
      const visited = [];
      for (let y = 0; y < rows; y++) { visited[y] = []; for (let x = 0; x < cols; x++) visited[y][x] = false; }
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
        if (neighbors.length === 0) { stack.pop(); }
        else {
          const next = neighbors[Math.floor(Math.random() * neighbors.length)];
          visited[next.y][next.x] = true;
          grid[next.wy][next.wx] = 0;
          grid[next.y * 2 + 1][next.x * 2 + 1] = 0;
          stack.push({x: next.x, y: next.y});
        }
      }
      return {grid, gw, gh};
    }

    function initLevel(levelIdx) {
      const size = LEVELS[levelIdx];
      const result = generateMaze(size, size);
      maze = result.grid;
      mazeW = result.gw;
      mazeH = result.gh;
      playerX = 1; playerY = 1;
      exitX = mazeW - 2; exitY = mazeH - 2;
      explored = [];
      for (let y = 0; y < mazeH; y++) { explored[y] = []; for (let x = 0; x < mazeW; x++) explored[y][x] = false; }
      viewRadius = 2 + levelIdx;
      updateExplored();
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

    function updateExplored() {
      for (let dy = -viewRadius; dy <= viewRadius; dy++) {
        for (let dx = -viewRadius; dx <= viewRadius; dx++) {
          if (dx * dx + dy * dy <= viewRadius * viewRadius) {
            const nx = playerX + dx, ny = playerY + dy;
            if (nx >= 0 && nx < mazeW && ny >= 0 && ny < mazeH) explored[ny][nx] = true;
          }
        }
      }
    }

    function updateHud() {
      setHud({
        score: totalScore,
        lives: viewRadius,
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
      updateExplored();
      if (nx === exitX && ny === exitY) {
        const elapsed = Math.floor((Date.now() - levelStartTime - pausedTime) / 1000);
        const levelScore = Math.max(BASE_SCORE - elapsed * TIME_PENALTY, 100);
        totalScore += levelScore;
        setStatus('迷宫 ' + (currentLevel + 1) + ' 完成! 用时 ' + elapsed + '秒 得 ' + levelScore);
        if (currentLevel < LEVELS.length - 1) {
          currentLevel++;
          initLevel(currentLevel);
          setStatus('进入迷宫 ' + (currentLevel + 1) + '!');
        } else {
          allComplete = true;
          gameOver = true;
          saveBestScore();
          setStatus('全部通关! 总分 ' + totalScore);
          setControls({startDisabled: true, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停'});
        }
      }
      updateHud();
      draw();
    }

    function saveBestScore() {
      const prev = parseInt(localStorage.getItem('best-labyrinth-v2') || '0', 10);
      if (totalScore > prev) localStorage.setItem('best-labyrinth-v2', String(totalScore));
    }

    function draw() {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);

      const cellSize = Math.min(Math.floor((W - 40) / mazeW), Math.floor((H - 60) / mazeH));
      const offsetX = Math.floor((W - mazeW * cellSize) / 2);
      const offsetY = Math.floor((H - mazeH * cellSize) / 2) + 20;

      for (let y = 0; y < mazeH; y++) {
        for (let x = 0; x < mazeW; x++) {
          const px = offsetX + x * cellSize, py = offsetY + y * cellSize;
          if (!explored[y][x]) continue;
          if (maze[y][x] === 1) {
            ctx.fillStyle = '#1a3a5c';
            ctx.fillRect(px, py, cellSize, cellSize);
          } else {
            ctx.fillStyle = '#0a1520';
            ctx.fillRect(px, py, cellSize, cellSize);
          }
        }
      }

      // Exit
      if (explored[exitY][exitX]) {
        const epx = offsetX + exitX * cellSize, epy = offsetY + exitY * cellSize;
        ctx.fillStyle = '#3ee58c';
        ctx.fillRect(epx + 2, epy + 2, cellSize - 4, cellSize - 4);
        ctx.fillStyle = '#031722';
        ctx.font = 'bold ' + Math.max(Math.floor(cellSize * 0.4), 10) + 'px Chakra Petch';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('出', epx + cellSize / 2, epy + cellSize / 2);
      }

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

      // Fog overlay (dim explored cells slightly)
      for (let y = 0; y < mazeH; y++) {
        for (let x = 0; x < mazeW; x++) {
          const dx = x - playerX, dy = y - playerY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (explored[y][x] && dist > viewRadius) {
            const px = offsetX + x * cellSize, py = offsetY + y * cellSize;
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fillRect(px, py, cellSize, cellSize);
          }
        }
      }

      // HUD
      if (running && !allComplete) {
        const now = Math.floor((Date.now() - levelStartTime - pausedTime) / 1000);
        ctx.fillStyle = '#e6f5ff';
        ctx.font = '16px Chakra Petch';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText('时间: ' + now + '秒 | 迷宫: ' + (currentLevel + 1) + '/' + LEVELS.length + ' | 视野: ' + viewRadius, 8, 4);
      }
      const best = parseInt(localStorage.getItem('best-labyrinth-v2') || '0', 10);
      ctx.fillStyle = '#ffc857';
      ctx.font = '14px Chakra Petch';
      ctx.textAlign = 'right';
      ctx.fillText('最佳 ' + best, W - 8, 4);

      if (allComplete) {
        ctx.fillStyle = 'rgba(0,0,0,0.85)';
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
        ctx.fillText('历史最佳 ' + Math.max(best, totalScore), W / 2, H / 2 + 50);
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
        setInstruction('WASD或方向键移动，迷雾中探索迷宫路径，收集全部钥匙打开出口！');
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
        setStatus('开始探索迷雾迷宫！');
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
          setStatus('已暂停');
          updateHud();
        } else {
          pausedTime += Date.now() - pauseStart;
          setControls({pauseLabel: '暂停'});
          setStatus('继续探索');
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
