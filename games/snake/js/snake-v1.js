/**
 * Snake V1 - Classic
 * 经典贪吃蛇：方向键控制，吃食物增长，撞墙或撞自己游戏结束
 */
(function createSnakeV1(global) {
  const CELL_SIZE = 20;
  const COLORS = {
    bg: '#0a1628',
    grid: '#132238',
    snake: '#22c55e',
    snakeHead: '#16a34a',
    food: '#ef4444',
    text: '#e2e8f0'
  };

  function createGame() {
    let canvas, ctx;
    let width, height, cols, rows;
    let snake, food, direction, nextDirection;
    let score, level, speed;
    let gameLoop, isRunning, isPaused;
    let setHud, setStatus;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;

      width = canvas.width;
      height = canvas.height;
      cols = Math.floor(width / CELL_SIZE);
      rows = Math.floor(height / CELL_SIZE);

      reset();
      draw();
      setStatus('按"开始"开始游戏');
    }

    function reset() {
      const startX = Math.floor(cols / 2);
      const startY = Math.floor(rows / 2);
      snake = [
        { x: startX, y: startY },
        { x: startX - 1, y: startY },
        { x: startX - 2, y: startY }
      ];
      direction = 'right';
      nextDirection = 'right';
      score = 0;
      level = 1;
      speed = 150;
      isRunning = false;
      isPaused = false;
      spawnFood();
      updateHud();
    }

    function spawnFood() {
      let newFood;
      do {
        newFood = {
          x: Math.floor(Math.random() * cols),
          y: Math.floor(Math.random() * rows)
        };
      } while (snake.some(seg => seg.x === newFood.x && seg.y === newFood.y));
      food = newFood;
    }

    function updateHud() {
      setHud({ score, level, state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲' });
    }

    function draw() {
      // 背景
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 网格
      ctx.strokeStyle = COLORS.grid;
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= cols; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL_SIZE, 0);
        ctx.lineTo(x * CELL_SIZE, height);
        ctx.stroke();
      }
      for (let y = 0; y <= rows; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL_SIZE);
        ctx.lineTo(width, y * CELL_SIZE);
        ctx.stroke();
      }

      // 食物
      ctx.fillStyle = COLORS.food;
      ctx.beginPath();
      ctx.arc(
        food.x * CELL_SIZE + CELL_SIZE / 2,
        food.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 2 - 2,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // 蛇
      snake.forEach((seg, i) => {
        ctx.fillStyle = i === 0 ? COLORS.snakeHead : COLORS.snake;
        ctx.fillRect(
          seg.x * CELL_SIZE + 1,
          seg.y * CELL_SIZE + 1,
          CELL_SIZE - 2,
          CELL_SIZE - 2
        );
      });
    }

    function move() {
      direction = nextDirection;
      const head = { ...snake[0] };

      switch (direction) {
        case 'up': head.y--; break;
        case 'down': head.y++; break;
        case 'left': head.x--; break;
        case 'right': head.x++; break;
      }

      // 撞墙检测
      if (head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows) {
        gameOver();
        return;
      }

      // 撞自己检测
      if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
        gameOver();
        return;
      }

      snake.unshift(head);

      // 吃食物
      if (head.x === food.x && head.y === food.y) {
        score += 10;
        if (score % 50 === 0) {
          level++;
          speed = Math.max(50, speed - 10);
        }
        spawnFood();
        updateHud();
      } else {
        snake.pop();
      }

      draw();
    }

    function gameOver() {
      isRunning = false;
      clearInterval(gameLoop);
      setStatus('游戏结束！得分：' + score);
      updateHud();
      
      // 保存最高分
      const best = localStorage.getItem('best-snake-v1') || 0;
      if (score > best) {
        localStorage.setItem('best-snake-v1', score);
      }
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      updateHud();
      setStatus('游戏中 - 使用方向键控制');
      gameLoop = setInterval(move, speed);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      if (isPaused) {
        clearInterval(gameLoop);
        setStatus('已暂停');
      } else {
        gameLoop = setInterval(move, speed);
        setStatus('游戏中 - 使用方向键控制');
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
      document.removeEventListener('keydown', handleKey);
    }

    function handleKey(e) {
      if (!isRunning || isPaused) return;
      
      const keyMap = {
        'ArrowUp': 'up', 'KeyW': 'up',
        'ArrowDown': 'down', 'KeyS': 'down',
        'ArrowLeft': 'left', 'KeyA': 'left',
        'ArrowRight': 'right', 'KeyD': 'right'
      };

      const newDir = keyMap[e.code];
      if (!newDir) return;

      const opposites = { up: 'down', down: 'up', left: 'right', right: 'left' };
      if (opposites[newDir] !== direction) {
        nextDirection = newDir;
      }
      e.preventDefault();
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

  global.SnakeArcade = global.SnakeArcade || {};
  global.SnakeArcade.createSnakeV1 = createGame;
})(window);
