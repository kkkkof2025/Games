/**
 * Snake V2 - Wrap Around
 * 穿墙版贪吃蛇：可以从边界穿到对面，增加障碍物关卡
 */
(function createSnakeV2(global) {
  const CELL_SIZE = 20;
  const COLORS = {
    bg: '#0f172a',
    grid: '#1e293b',
    snake: '#8b5cf6',
    snakeHead: '#a78bfa',
    food: '#f59e0b',
    obstacle: '#64748b',
    text: '#e2e8f0'
  };

  function createGame() {
    let canvas, ctx;
    let width, height, cols, rows;
    let snake, food, direction, nextDirection;
    let obstacles, score, level, speed;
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
      speed = 140;
      isRunning = false;
      isPaused = false;
      generateObstacles();
      spawnFood();
      updateHud();
    }

    function generateObstacles() {
      obstacles = [];
      // 根据关卡生成障碍物
      const count = level * 3;
      for (let i = 0; i < count; i++) {
        let obs;
        do {
          obs = {
            x: Math.floor(Math.random() * cols),
            y: Math.floor(Math.random() * rows)
          };
        } while (
          snake.some(s => s.x === obs.x && s.y === obs.y) ||
          obstacles.some(o => o.x === obs.x && o.y === obs.y) ||
          (Math.abs(obs.x - snake[0].x) < 5 && Math.abs(obs.y - snake[0].y) < 5)
        );
        obstacles.push(obs);
      }
    }

    function spawnFood() {
      let newFood;
      do {
        newFood = {
          x: Math.floor(Math.random() * cols),
          y: Math.floor(Math.random() * rows)
        };
      } while (
        snake.some(seg => seg.x === newFood.x && seg.y === newFood.y) ||
        obstacles.some(o => o.x === newFood.x && o.y === newFood.y)
      );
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

      // 障碍物
      ctx.fillStyle = COLORS.obstacle;
      obstacles.forEach(obs => {
        ctx.fillRect(
          obs.x * CELL_SIZE + 2,
          obs.y * CELL_SIZE + 2,
          CELL_SIZE - 4,
          CELL_SIZE - 4
        );
      });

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
        ctx.beginPath();
        ctx.roundRect(
          seg.x * CELL_SIZE + 1,
          seg.y * CELL_SIZE + 1,
          CELL_SIZE - 2,
          CELL_SIZE - 2,
          4
        );
        ctx.fill();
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

      // 穿墙
      if (head.x < 0) head.x = cols - 1;
      if (head.x >= cols) head.x = 0;
      if (head.y < 0) head.y = rows - 1;
      if (head.y >= rows) head.y = 0;

      // 撞障碍物检测
      if (obstacles.some(o => o.x === head.x && o.y === head.y)) {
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
        score += 15;
        if (score % 60 === 0) {
          level++;
          speed = Math.max(60, speed - 10);
          generateObstacles();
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
      
      const best = localStorage.getItem('best-snake-v2') || 0;
      if (score > best) {
        localStorage.setItem('best-snake-v2', score);
      }
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      updateHud();
      setStatus('游戏中 - 可穿墙，注意障碍物！');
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
        setStatus('游戏中 - 可穿墙，注意障碍物！');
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
  global.SnakeArcade.createSnakeV2 = createGame;
})(window);
