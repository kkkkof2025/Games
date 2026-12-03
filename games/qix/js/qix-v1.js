/**
 * Qix V1 - Classic Mode
 * 经典画线占地：沿边界移动，按空格开始画线占领领土，避开Qix敌人
 * 占领75%以上领土即可进入下一关
 */
(function createQixV1(global) {
  const COLORS = {
    bg: '#0a1628',
    claimed: '#1e3a5f',
    unclaimed: '#0d2137',
    border: '#3b82f6',
    player: '#22c55e',
    playerTrail: '#4ade80',
    qix: '#ef4444',
    qixInner: '#fca5a5',
    text: '#e2e8f0',
    grid: '#1e293b'
  };

  const PLAYER_SPEED = 3;
  const QIX_SPEED = 2;
  const REQUIRED_PERCENTAGE = 75;
  const INITIAL_LIVES = 3;

  function createGame() {
    let canvas, ctx;
    let width, height;
    let gridSize, cols, rows;
    let territory; // 2D array: 0=unclaimed, 1=claimed
    let player, qix;
    let isDrawing, drawStart, currentLine;
    let score, lives, level;
    let mainLoop, isRunning, isPaused;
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
      setInstruction('方向键移动，空格键开始/结束画线');
    }

    function reset() {
      // 初始化领土：边界已占领，内部未占领
      territory = [];
      for (let y = 0; y < rows; y++) {
        territory[y] = [];
        for (let x = 0; x < cols; x++) {
          // 边界初始为已占领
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

      // Qix敌人
      qix = {
        x: Math.floor(cols / 2),
        y: Math.floor(rows / 2),
        dx: Math.random() > 0.5 ? 1 : -1,
        dy: Math.random() > 0.5 ? 1 : -1,
        pixelX: Math.floor(cols / 2) * gridSize,
        pixelY: Math.floor(rows / 2) * gridSize
      };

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

      // 绘制Qix
      drawQix();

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

    function drawQix() {
      const x = qix.pixelX;
      const y = qix.pixelY;

      // Qix主体（菱形）
      ctx.fillStyle = COLORS.qix;
      ctx.beginPath();
      ctx.moveTo(x + gridSize / 2, y);
      ctx.lineTo(x + gridSize, y + gridSize / 2);
      ctx.lineTo(x + gridSize / 2, y + gridSize);
      ctx.lineTo(x, y + gridSize / 2);
      ctx.closePath();
      ctx.fill();

      // 内部
      ctx.fillStyle = COLORS.qixInner;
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
    }

    function calculatePercentage() {
      let claimed = 0;
      let total = 0;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          // 只考虑内部区域（不包括边界）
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
        // 画线时只能沿当前线或在已占领领土上移动
        if (isValidDrawMove(newGridX, newGridY)) {
          player.x = newGridX;
          player.y = newGridY;
          player.pixelX = player.x * gridSize;
          player.pixelY = player.y * gridSize;

          // 记录画线点
          currentLine.push({
            x: player.pixelX + gridSize / 2,
            y: player.pixelY + gridSize / 2
          });

          // 检查是否连接到边界或已占领区域
          if (isOnClaimedTerritory(player.x, player.y)) {
            completeClaim();
          }
        }
      } else {
        // 不在画线时，沿边界或已占领领土移动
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
      // 在边界或已占领领土上
      if (gx < 0 || gx >= cols || gy < 0 || gy >= rows) return false;
      return territory[gy][gx] === 1;
    }

    function isValidDrawMove(gx, gy) {
      // 画线时可以移动到未占领区域，但不能穿过已占领区域
      if (gx < 0 || gx >= cols || gy < 0 || gy >= rows) return false;

      // 如果目标位置是已占领的，可以
      if (territory[gy][gx] === 1) return true;

      // 如果目标位置未占领，检查是否相邻于当前线
      return true; // 简化：允许移动到任何相邻格子
    }

    function isOnClaimedTerritory(gx, gy) {
      // 检查是否连接到已占领领土或边界
      return territory[gy][gx] === 1;
    }

    function startDrawing() {
      if (!isRunning || isPaused) return;
      if (isDrawing) {
        // 第二次按空格：完成画线
        cancelDrawing();
        return;
      }

      // 只能在已占领领土上开始画线
      if (territory[player.y][player.x] === 1) {
        isDrawing = true;
        drawStart = { x: player.x, y: player.y };
        currentLine = [{
          x: player.pixelX + gridSize / 2,
          y: player.pixelY + gridSize / 2
        }];
        setStatus('画线中 - 连接到边界完成占领');
      }
    }

    function completeClaim() {
      if (!isDrawing || currentLine.length < 2) return;

      // 使用扫描线算法填充封闭区域
      fillClaimedArea();

      isDrawing = false;
      drawStart = null;
      currentLine = [];

      // 计算得分
      const percentage = calculatePercentage();
      score += Math.floor(percentage * 10);
      updateHud();

      // 检查是否过关
      if (percentage >= REQUIRED_PERCENTAGE) {
        levelUp();
      } else {
        setStatus('继续占领领土！当前: ' + percentage.toFixed(1) + '%');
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
      // 简化版：将玩家当前位置到起始位置之间的区域标记为已占领
      // 实际应该使用更复杂的算法来确定封闭区域

      // 简单处理：标记当前线经过的格子
      for (let i = 0; i < currentLine.length; i++) {
        const px = Math.floor(currentLine[i].x / gridSize);
        const py = Math.floor(currentLine[i].y / gridSize);
        if (px >= 0 && px < cols && py >= 0 && py < rows) {
          territory[py][px] = 1;
        }
      }

      // 使用泛洪算法填充封闭区域（简化版）
      // 找到线的一侧并填充
      floodFill(player.x, player.y);
    }

    function floodFill(startX, startY) {
      // 简化版泛洪填充：从起始点填充相连的未占领区域
      const stack = [];
      const visited = new Set();

      // 从drawStart开始
      stack.push(drawStart || { x: player.x, y: player.y });

      while (stack.length > 0) {
        const current = stack.pop();
        const key = current.x + ',' + current.y;

        if (visited.has(key)) continue;
        if (current.x < 0 || current.x >= cols || current.y < 0 || current.y >= rows) continue;
        if (territory[current.y][current.x] === 1) continue;

        visited.add(key);
        territory[current.y][current.x] = 1;

        // 检查相邻格子
        stack.push({ x: current.x + 1, y: current.y });
        stack.push({ x: current.x - 1, y: current.y });
        stack.push({ x: current.x, y: current.y + 1 });
        stack.push({ x: current.x, y: current.y - 1 });
      }
    }

    function moveQix() {
      if (!isRunning || isPaused) return;

      // Qix随机移动
      const directions = [
        { dx: 0, dy: -1 },
        { dx: 0, dy: 1 },
        { dx: -1, dy: 0 },
        { dx: 1, dy: 0 }
      ];

      // 10%几率改变方向
      if (Math.random() < 0.1) {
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

      // 检查是否碰到玩家的线
      checkQixLineCollision();

      draw();
    }

    function checkQixCollision() {
      // 检查Qix是否碰到玩家
      if (qix.x === player.x && qix.y === player.y) {
        playerHit();
      }
    }

    function checkQixLineCollision() {
      if (!isDrawing || currentLine.length < 2) return;

      // 检查Qix是否碰到当前画线
      const qixCX = qix.pixelX + gridSize / 2;
      const qixCY = qix.pixelY + gridSize / 2;

      for (let i = 0; i < currentLine.length - 1; i++) {
        const x1 = currentLine[i].x;
        const y1 = currentLine[i].y;
        const x2 = currentLine[i + 1].x;
        const y2 = currentLine[i + 1].y;

        if (isPointOnLineSegment(qixCX, qixCY, x1, y1, x2, y2)) {
          playerHit();
          break;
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
        // 重置位置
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
      setStatus('恭喜过关！进入第 ' + level + ' 关');
      updateHud();

      // 重置领土但保留部分
      reset();
      // 增加难度：Qix速度加快
      // 这里可以调整QIX_SPEED
    }

    function gameOver() {
      isRunning = false;
      isPaused = false;
      cancelAnimationFrame(animationId);

      setStatus('游戏结束！最终得分: ' + score);
      updateHud();

      // 保存最高分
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
      setStatus('游戏中 - 方向键移动，空格画线');

      // 游戏主循环
      function gameLoopA() {
        if (!isRunning) return;

        movePlayer();
        moveQix();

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
        setStatus('游戏中 - 方向键移动，空格画线');
        function gameLoopB() {
          if (!isRunning) return;

          movePlayer();
          moveQix();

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
        // 允许在非游戏状态按开始键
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

    // 简化移动：使用定时器而不是逐像素
    let lastMoveTime = 0;
    function gameLoop(timestamp) {
      if (!isRunning) return;

      if (timestamp - lastMoveTime > 100) { // 每100ms移动一次
        movePlayer();
        moveQix();
        lastMoveTime = timestamp;
      }

      if (isRunning) {
        animationId = requestAnimationFrame(gameLoop);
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
  global.QixArcade.createQixV1 = createGame;
})(window);
