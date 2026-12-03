/**
 * Qix V2 - Double Qix Mode
 * 双Qix模式：两个Qix敌人移动更快，需要占领80%以上领土
 * 更小的占领区域获得更多分数
 */
(function createQixV2(global) {
  const COLORS = {
    bg: '#0f172a',
    claimed: '#312e81',
    unclaimed: '#1e1b4b',
    border: '#8b5cf6',
    player: '#22c55e',
    playerTrail: '#4ade80',
    qix1: '#ef4444',
    qix1Inner: '#fca5a5',
    qix2: '#f59e0b',
    qix2Inner: '#fde68a',
    text: '#e2e8f0',
    grid: '#312e81'
  };

  const PLAYER_SPEED = 3;
  const QIX_SPEED = 3; // 比V1快
  const REQUIRED_PERCENTAGE = 80; // 比V1高
  const INITIAL_LIVES = 3;

  function createGame() {
    let canvas, ctx;
    let width, height;
    let gridSize, cols, rows;
    let territory; // 2D array: 0=unclaimed, 1=claimed
    let player, qixes;
    let isDrawing, drawStart, currentLine;
    let score, lives, level;
    let gameLoop, isRunning, isPaused;
    let setHud, setStatus, setInstruction;
    let animationId;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;
      setInstruction = options.setInstruction;

      width = canvas.width;
      height = canvas.height;
      gridSize = 20;
      cols = Math.floor(width / gridSize);
      rows = Math.floor(height / gridSize);

      reset();
      draw();
      setStatus('按"开始"开始游戏');
      setInstruction('⚠️ 双Qix模式！方向键移动，空格键画线');
    }

    function reset() {
      // 初始化领土：边界已占领，内部未占领
      territory = [];
      for (let y = 0; y < rows; y++) {
        territory[y] = [];
        for (let x = 0; x < cols; x++) {
          territory[y][x] = (y === 0 || y === rows - 1 || x === 0 || x === cols - 1) ? 1 : 0;
        }
      }

      // 玩家初始位置在边界上
      player = {
        x: 0,
        y: Math.floor(rows / 2),
        dir: 'right',
        pixelX: 0,
        pixelY: Math.floor(rows / 2) * gridSize
      };

      // 两个Qix敌人
      qixes = [
        {
          x: Math.floor(cols / 3),
          y: Math.floor(rows / 3),
          dx: Math.random() > 0.5 ? 1 : -1,
          dy: Math.random() > 0.5 ? 1 : -1,
          pixelX: Math.floor(cols / 3) * gridSize,
          pixelY: Math.floor(rows / 3) * gridSize,
          color: COLORS.qix1,
          innerColor: COLORS.qix1Inner
        },
        {
          x: Math.floor(cols * 2 / 3),
          y: Math.floor(rows * 2 / 3),
          dx: Math.random() > 0.5 ? 1 : -1,
          dy: Math.random() > 0.5 ? 1 : -1,
          pixelX: Math.floor(cols * 2 / 3) * gridSize,
          pixelY: Math.floor(rows * 2 / 3) * gridSize,
          color: COLORS.qix2,
          innerColor: COLORS.qix2Inner
        }
      ];

      isDrawing = false;
      drawStart = null;
      currentLine = [];
      score = 0;
      lives = INITIAL_LIVES;
      level = 1;
      isRunning = false;
      isPaused = false;

      updateHud();
    }

    function updateHud() {
      setHud({
        score,
        lives,
        level,
        state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲'
      });
    }

    function draw() {
      // 清空画布
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 绘制网格
      drawGrid();

      // 绘制领土
      drawTerritory();

      // 绘制Qixes
      qixes.forEach(drawQix);

      // 绘制玩家
      drawPlayer();

      // 绘制画线
      if (isDrawing && currentLine.length > 0) {
        drawCurrentLine();
      }

      // 显示占领百分比
      drawPercentage();
    }

    function drawGrid() {
      ctx.strokeStyle = COLORS.grid;
      ctx.lineWidth = 0.5;
      ctx.globalAlpha = 0.3;

      for (let x = 0; x <= cols; x++) {
        ctx.beginPath();
        ctx.moveTo(x * gridSize, 0);
        ctx.lineTo(x * gridSize, height);
        ctx.stroke();
      }
      for (let y = 0; y <= rows; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * gridSize);
        ctx.lineTo(width, y * gridSize);
        ctx.stroke();
      }

      ctx.globalAlpha = 1.0;
    }

    function drawTerritory() {
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (territory[y][x] === 1) {
            ctx.fillStyle = COLORS.claimed;
            ctx.fillRect(x * gridSize, y * gridSize, gridSize, gridSize);
          } else {
            ctx.fillStyle = COLORS.unclaimed;
            ctx.fillRect(x * gridSize, y * gridSize, gridSize, gridSize);
          }
        }
      }

      // 绘制边界线
      ctx.strokeStyle = COLORS.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, width, height);
    }

    function drawQix(qix) {
      const x = qix.pixelX;
      const y = qix.pixelY;

      // Qix主体（菱形）
      ctx.fillStyle = qix.color;
      ctx.beginPath();
      ctx.moveTo(x + gridSize / 2, y);
      ctx.lineTo(x + gridSize, y + gridSize / 2);
      ctx.lineTo(x + gridSize / 2, y + gridSize);
      ctx.lineTo(x, y + gridSize / 2);
      ctx.closePath();
      ctx.fill();

      // 内部
      ctx.fillStyle = qix.innerColor;
      ctx.beginPath();
      ctx.moveTo(x + gridSize / 2, y + 2);
      ctx.lineTo(x + gridSize - 2, y + gridSize / 2);
      ctx.lineTo(x + gridSize / 2, y + gridSize - 2);
      ctx.lineTo(x + 2, y + gridSize / 2);
      ctx.closePath();
      ctx.fill();
    }

    function drawPlayer() {
      const x = player.pixelX;
      const y = player.pixelY;

      ctx.fillStyle = COLORS.player;
      ctx.beginPath();
      ctx.arc(x + gridSize / 2, y + gridSize / 2, gridSize / 2 - 2, 0, Math.PI * 2);
      ctx.fill();

      // 眼睛
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x + gridSize / 2 + 3, y + gridSize / 2 - 3, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawCurrentLine() {
      if (currentLine.length < 2) return;

      ctx.strokeStyle = COLORS.playerTrail;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(currentLine[0].x, currentLine[0].y);

      for (let i = 1; i < currentLine.length; i++) {
        ctx.lineTo(currentLine[i].x, currentLine[i].y);
      }

      // 连接到当前玩家位置
      ctx.lineTo(player.pixelX + gridSize / 2, player.pixelY + gridSize / 2);
      ctx.stroke();
    }

    function drawPercentage() {
      const percentage = calculatePercentage();
      ctx.fillStyle = COLORS.text;
      ctx.font = 'bold 16px "Chakra Petch", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('占领: ' + percentage.toFixed(1) + '%', 10, 25);
      ctx.fillText('目标: ' + REQUIRED_PERCENTAGE + '%', 10, 45);
      ctx.fillText('⚠️ 双Qix!', 10, 65);
    }

    function calculatePercentage() {
      let claimed = 0;
      let total = 0;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (y > 0 && y < rows - 1 && x > 0 && x < cols - 1) {
            total++;
            if (territory[y][x] === 1) {
              claimed++;
            }
          }
        }
      }

      return total > 0 ? (claimed / total) * 100 : 0;
    }

    function movePlayer() {
      if (!isRunning || isPaused) return;

      const moveKeys = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };

      if (!moveKeys[player.dir]) return;

      const delta = moveKeys[player.dir];
      let newGridX = player.x + delta.x;
      let newGridY = player.y + delta.y;

      // 检查是否在已占领的领土边界上
      if (isDrawing) {
        if (isValidDrawMove(newGridX, newGridY)) {
          player.x = newGridX;
          player.y = newGridY;
          player.pixelX = player.x * gridSize;
          player.pixelY = player.y * gridSize;

          currentLine.push({
            x: player.pixelX + gridSize / 2,
            y: player.pixelY + gridSize / 2
          });

          if (isOnClaimedTerritory(player.x, player.y)) {
            completeClaim();
          }
        }
      } else {
        if (isValidMove(newGridX, newGridY)) {
          player.x = newGridX;
          player.y = newGridY;
          player.pixelX = player.x * gridSize;
          player.pixelY = player.y * gridSize;
        }
      }

      // 检查Qix碰撞
      checkQixCollision();

      draw();
    }

    function isValidMove(gx, gy) {
      if (gx < 0 || gx >= cols || gy < 0 || gy >= rows) return false;
      return territory[gy][gx] === 1;
    }

    function isValidDrawMove(gx, gy) {
      if (gx < 0 || gx >= cols || gy < 0 || gy >= rows) return false;
      return true;
    }

    function isOnClaimedTerritory(gx, gy) {
      return territory[gy][gx] === 1;
    }

    function startDrawing() {
      if (!isRunning || isPaused) return;
      if (isDrawing) {
        cancelDrawing();
        return;
      }

      if (territory[player.y][player.x] === 1) {
        isDrawing = true;
        drawStart = { x: player.x, y: player.y };
        currentLine = [{
          x: player.pixelX + gridSize / 2,
          y: player.pixelY + gridSize / 2
        }];
        setStatus('画线中 - ⚠️ 小心两个Qix！');
      }
    }

    function completeClaim() {
      if (!isDrawing || currentLine.length < 2) return;

      const claimedCells = fillClaimedArea();

      isDrawing = false;
      drawStart = null;
      currentLine = [];

      // V2: 更小的占领区域获得更多分数
      const percentage = calculatePercentage();
      const bonus = Math.max(10, 100 - claimedCells); // 占领越少格子，奖励越多
      score += Math.floor(percentage * 10) + bonus;
      updateHud();

      if (percentage >= REQUIRED_PERCENTAGE) {
        levelUp();
      } else {
        setStatus('继续占领！当前: ' + percentage.toFixed(1) + '% (奖励: ' + bonus + ')');
      }

      draw();
    }

    function cancelDrawing() {
      isDrawing = false;
      drawStart = null;
      currentLine = [];
      setStatus('画线取消');
      draw();
    }

    function fillClaimedArea() {
      const stack = [];
      const visited = new Set();
      let claimedCount = 0;

      stack.push(drawStart || { x: player.x, y: player.y });

      while (stack.length > 0) {
        const current = stack.pop();
        const key = current.x + ',' + current.y;

        if (visited.has(key)) continue;
        if (current.x < 0 || current.x >= cols || current.y < 0 || current.y >= rows) continue;
        if (territory[current.y][current.x] === 1) continue;

        visited.add(key);
        territory[current.y][current.x] = 1;
        claimedCount++;

        stack.push({ x: current.x + 1, y: current.y });
        stack.push({ x: current.x - 1, y: current.y });
        stack.push({ x: current.x, y: current.y + 1 });
        stack.push({ x: current.x, y: current.y - 1 });
      }

      return claimedCount;
    }

    function moveQixes() {
      if (!isRunning || isPaused) return;

      qixes.forEach(qix => {
        // Qix随机移动（比V1更频繁改变方向）
        if (Math.random() < 0.15) { // V1是0.1，V2是0.15
          const directions = [
            { dx: 0, dy: -1 },
            { dx: 0, dy: 1 },
            { dx: -1, dy: 0 },
            { dx: 1, dy: 0 }
          ];
          const newDir = directions[Math.floor(Math.random() * directions.length)];
          qix.dx = newDir.dx;
          qix.dy = newDir.dy;
        }

        let newX = qix.x + qix.dx;
        let newY = qix.y + qix.dy;

        // 边界反弹
        if (newX < 1 || newX >= cols - 1) {
          qix.dx = -qix.dx;
          newX = qix.x + qix.dx;
        }
        if (newY < 1 || newY >= rows - 1) {
          qix.dy = -qix.dy;
          newY = qix.y + qix.dy;
        }

        qix.x = newX;
        qix.y = newY;
        qix.pixelX = qix.x * gridSize;
        qix.pixelY = qix.y * gridSize;
      });

      // 检查是否碰到玩家的线
      checkQixLineCollision();

      draw();
    }

    function checkQixCollision() {
      for (let qix of qixes) {
        if (qix.x === player.x && qix.y === player.y) {
          playerHit();
          break;
        }
      }
    }

    function checkQixLineCollision() {
      if (!isDrawing || currentLine.length < 2) return;

      for (let qix of qixes) {
        const qixCX = qix.pixelX + gridSize / 2;
        const qixCY = qix.pixelY + gridSize / 2;

        for (let i = 0; i < currentLine.length - 1; i++) {
          const x1 = currentLine[i].x;
          const y1 = currentLine[i].y;
          const x2 = currentLine[i + 1].x;
          const y2 = currentLine[i + 1].y;

          if (isPointOnLineSegment(qixCX, qixCY, x1, y1, x2, y2)) {
            playerHit();
            return;
          }
        }
      }
    }

    function isPointOnLineSegment(px, py, x1, y1, x2, y2) {
      const dist = pointToLineDistance(px, py, x1, y1, x2, y2);
      return dist < gridSize / 2;
    }

    function pointToLineDistance(px, py, x1, y1, x2, y2) {
      const A = px - x1;
      const B = py - y1;
      const C = x2 - x1;
      const D = y2 - y1;

      const dot = A * C + B * D;
      const lenSq = C * C + D * D;

      if (lenSq === 0) return Math.sqrt(A * A + B * B);

      let param = dot / lenSq;
      param = Math.max(0, Math.min(1, param));

      const xx = x1 + param * C;
      const yy = y1 + param * D;

      return Math.sqrt((px - xx) * (px - xx) + (py - yy) * (py - yy));
    }

    function playerHit() {
      lives--;
      updateHud();

      if (lives <= 0) {
        gameOver();
      } else {
        setStatus('被Qix碰到！剩余生命: ' + lives);
        player.x = 0;
        player.y = Math.floor(rows / 2);
        player.pixelX = 0;
        player.pixelY = player.y * gridSize;
        isDrawing = false;
        currentLine = [];
      }

      draw();
    }

    function levelUp() {
      level++;
      setStatus('恭喜过关！进入第 ' + level + ' 关 - ⚠️ 双Qix加速！');
      updateHud();
      reset();
    }

    function gameOver() {
      isRunning = false;
      isPaused = false;
      cancelAnimationFrame(animationId);

      setStatus('游戏结束！最终得分: ' + score);
      updateHud();

      const best = parseInt(localStorage.getItem('best-qix') || '0', 10);
      if (score > best) {
        localStorage.setItem('best-qix', score.toString());
        setStatus('新纪录！最终得分: ' + score);
      }
    }

    function start() {
      if (isRunning) return;

      reset();
      isRunning = true;
      isPaused = false;
      updateHud();
      setStatus('游戏中 - ⚠️ 双Qix模式！方向键移动，空格画线');

      function gameLoop() {
        if (!isRunning) return;

        movePlayer();
        moveQixes();

        animationId = requestAnimationFrame(gameLoop);
      }

      gameLoop();
    }

    function togglePause() {
      if (!isRunning) return;

      isPaused = !isPaused;

      if (isPaused) {
        cancelAnimationFrame(animationId);
        setStatus('已暂停');
      } else {
        setStatus('游戏中 - ⚠️ 双Qix模式！');
        function gameLoop() {
          if (!isRunning) return;

          movePlayer();
          moveQixes();

          animationId = requestAnimationFrame(gameLoop);
        }

        gameLoop();
      }

      updateHud();
    }

    function restart() {
      cancelAnimationFrame(animationId);
      reset();
      draw();
      setStatus('按"开始"开始游戏');
    }

    function destroy() {
      cancelAnimationFrame(animationId);
      document.removeEventListener('keydown', handleKey);
    }

    function handleKey(e) {
      if (!isRunning || isPaused) {
        if (e.code === 'Space' || e.code === 'Enter') {
          if (!isRunning) {
            start();
          }
          e.preventDefault();
        }
        return;
      }

      switch (e.code) {
        case 'ArrowUp':
        case 'KeyW':
          player.dir = 'up';
          e.preventDefault();
          break;
        case 'ArrowDown':
        case 'KeyS':
          player.dir = 'down';
          e.preventDefault();
          break;
        case 'ArrowLeft':
        case 'KeyA':
          player.dir = 'left';
          e.preventDefault();
          break;
        case 'ArrowRight':
        case 'KeyD':
          player.dir = 'right';
          e.preventDefault();
          break;
        case 'Space':
          startDrawing();
          e.preventDefault();
          break;
      }
    }

    document.addEventListener('keydown', handleKey);

    return {
      mount,
      start,
      togglePause,
      restart,
      destroy
    };
  }

  global.QixArcade = global.QixArcade || {};
  global.QixArcade.createQixV2 = createGame;
})(window);
