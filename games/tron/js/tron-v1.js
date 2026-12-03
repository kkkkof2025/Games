/**
 * Tron V1 - Two Player Duel
 * 双人对战：WASD vs 方向键，留下方格轨迹，撞墙或轨迹失败
 */
(function createTronV1(global) {
  const CELL_SIZE = 20;
  const COLORS = {
    bg: '#0a0e1a',
    grid: '#1a1f2e',
    player1: '#00ffff',
    player1Trail: '#00cccc',
    player2: '#ff8c00',
    player2Trail: '#cc7000',
    text: '#e2e8f0'
  };

  function createGame() {
    let canvas, ctx;
    let width, height, cols, rows;
    let player1, player2;
    let gameLoop, isRunning, isPaused;
    let round, score1, score2, maxRounds;
    let setHud, setStatus, setInstruction;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;
      setInstruction = options.setInstruction;

      width = canvas.width;
      height = canvas.height;
      cols = Math.floor(width / CELL_SIZE);
      rows = Math.floor(height / CELL_SIZE);

      resetMatch();
      draw();
      setStatus('按"开始"开始对战');
      setInstruction('玩家1: WASD | 玩家2: 方向键 | 三局两胜');
    }

    function resetMatch() {
      round = 1;
      score1 = 0;
      score2 = 0;
      maxRounds = 3;
      resetRound();
    }

    function resetRound() {
      const centerX = Math.floor(cols / 2);
      const centerY = Math.floor(rows / 2);

      player1 = {
        x: Math.floor(cols * 0.25),
        y: centerY,
        direction: 'right',
        nextDirection: 'right',
        trail: [],
        alive: true,
        color: COLORS.player1,
        trailColor: COLORS.player1Trail
      };

      player2 = {
        x: Math.floor(cols * 0.75),
        y: centerY,
        direction: 'left',
        nextDirection: 'left',
        trail: [],
        alive: true,
        color: COLORS.player2,
        trailColor: COLORS.player2Trail
      };

      isRunning = false;
      isPaused = false;
      updateHud();
    }

    function updateHud() {
      setHud({
        score: score1,
        lives: score2,
        level: round,
        state: isRunning ? (isPaused ? '暂停' : '对战中') : '空闲'
      });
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

      // 绘制玩家1的轨迹
      ctx.fillStyle = player1.trailColor;
      player1.trail.forEach(cell => {
        ctx.fillRect(
          cell.x * CELL_SIZE + 2,
          cell.y * CELL_SIZE + 2,
          CELL_SIZE - 4,
          CELL_SIZE - 4
        );
      });

      // 绘制玩家2的轨迹
      ctx.fillStyle = player2.trailColor;
      player2.trail.forEach(cell => {
        ctx.fillRect(
          cell.x * CELL_SIZE + 2,
          cell.y * CELL_SIZE + 2,
          CELL_SIZE - 4,
          CELL_SIZE - 4
        );
      });

      // 绘制玩家1
      if (player1.alive) {
        ctx.fillStyle = player1.color;
        ctx.beginPath();
        ctx.arc(
          player1.x * CELL_SIZE + CELL_SIZE / 2,
          player1.y * CELL_SIZE + CELL_SIZE / 2,
          CELL_SIZE / 2 - 2,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      // 绘制玩家2
      if (player2.alive) {
        ctx.fillStyle = player2.color;
        ctx.beginPath();
        ctx.arc(
          player2.x * CELL_SIZE + CELL_SIZE / 2,
          player2.y * CELL_SIZE + CELL_SIZE / 2,
          CELL_SIZE / 2 - 2,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      // 绘制分数
      ctx.fillStyle = COLORS.text;
      ctx.font = 'bold 16px "Chakra Petch", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('P1: ' + score1, 10, 25);
      ctx.textAlign = 'right';
      ctx.fillText('P2: ' + score2, width - 10, 25);
      ctx.textAlign = 'center';
      ctx.fillText('回合 ' + round + '/' + maxRounds, width / 2, 25);
    }

    function move() {
      // 更新玩家1
      if (player1.alive) {
        player1.direction = player1.nextDirection;
        const newX1 = player1.x + (player1.direction === 'right' ? 1 : player1.direction === 'left' ? -1 : 0);
        const newY1 = player1.y + (player1.direction === 'down' ? 1 : player1.direction === 'up' ? -1 : 0);

        if (checkCollision(newX1, newY1, 1)) {
          player1.alive = false;
        } else {
          player1.trail.push({ x: player1.x, y: player1.y });
          player1.x = newX1;
          player1.y = newY1;
        }
      }

      // 更新玩家2
      if (player2.alive) {
        player2.direction = player2.nextDirection;
        const newX2 = player2.x + (player2.direction === 'right' ? 1 : player2.direction === 'left' ? -1 : 0);
        const newY2 = player2.y + (player2.direction === 'down' ? 1 : player2.direction === 'up' ? -1 : 0);

        if (checkCollision(newX2, newY2, 2)) {
          player2.alive = false;
        } else {
          player2.trail.push({ x: player2.x, y: player2.y });
          player2.x = newX2;
          player2.y = newY2;
        }
      }

      // 检查回合结束
      if (!player1.alive || !player2.alive) {
        endRound();
        return;
      }

      draw();
    }

    function checkCollision(x, y, playerNum) {
      // 撞墙
      if (x < 0 || x >= cols || y < 0 || y >= rows) {
        return true;
      }

      // 撞玩家1的轨迹
      if (player1.trail.some(cell => cell.x === x && cell.y === y)) {
        return true;
      }

      // 撞玩家2的轨迹
      if (player2.trail.some(cell => cell.x === x && cell.y === y)) {
        return true;
      }

      // 撞对方当前位置
      const other = playerNum === 1 ? player2 : player1;
      if (other.alive && other.x === x && other.y === y) {
        return true;
      }

      return false;
    }

    function endRound() {
      isRunning = false;
      clearInterval(gameLoop);

      let roundWinner = 0;
      if (!player1.alive && !player2.alive) {
        setStatus('回合 ' + round + ' 平局！');
      } else if (!player1.alive) {
        score2++;
        roundWinner = 2;
        setStatus('回合 ' + round + '：玩家2得分！');
      } else if (!player2.alive) {
        score1++;
        roundWinner = 1;
        setStatus('回合 ' + round + '：玩家1得分！');
      }

      updateHud();
      draw();

      // 检查比赛是否结束
      if (score1 >= 2 || score2 >= 2 || round >= maxRounds) {
        setTimeout(() => {
          endMatch();
        }, 1500);
      } else {
        setTimeout(() => {
          round++;
          resetRound();
          draw();
          setStatus('按"开始"开始下一回合');
        }, 1500);
      }
    }

    function endMatch() {
      let result = '比赛结束！';
      if (score1 > score2) {
        result += '玩家1获胜！';
      } else if (score2 > score1) {
        result += '玩家2获胜！';
      } else {
        result += '平局！';
      }
      setStatus(result);
      updateHud();

      // 保存最高分
      const best = localStorage.getItem('best-tron') || 0;
      const totalScore = Math.max(score1, score2);
      if (totalScore > best) {
        localStorage.setItem('best-tron', totalScore);
      }
    }

    function start() {
      if (isRunning) return;
      
      // 如果比赛已结束，重新开始
      if (score1 >= 2 || score2 >= 2 || round > maxRounds) {
        resetMatch();
      }
      
      isRunning = true;
      updateHud();
      setStatus('对战中 - 玩家1: WASD | 玩家2: 方向键');
      gameLoop = setInterval(move, 100);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      if (isPaused) {
        clearInterval(gameLoop);
        setStatus('已暂停');
      } else {
        gameLoop = setInterval(move, 100);
        setStatus('对战中 - 玩家1: WASD | 玩家2: 方向键');
      }
      updateHud();
    }

    function restart() {
      clearInterval(gameLoop);
      resetMatch();
      draw();
      setStatus('按"开始"开始对战');
    }

    function destroy() {
      clearInterval(gameLoop);
      document.removeEventListener('keydown', handleKey);
    }

    function handleKey(e) {
      if (!isRunning || isPaused) return;

      // 玩家1: WASD
      if (e.code === 'KeyW' && player1.direction !== 'down') {
        player1.nextDirection = 'up';
        e.preventDefault();
      } else if (e.code === 'KeyS' && player1.direction !== 'up') {
        player1.nextDirection = 'down';
        e.preventDefault();
      } else if (e.code === 'KeyA' && player1.direction !== 'right') {
        player1.nextDirection = 'left';
        e.preventDefault();
      } else if (e.code === 'KeyD' && player1.direction !== 'left') {
        player1.nextDirection = 'right';
        e.preventDefault();
      }

      // 玩家2: 方向键
      if (e.code === 'ArrowUp' && player2.direction !== 'down') {
        player2.nextDirection = 'up';
        e.preventDefault();
      } else if (e.code === 'ArrowDown' && player2.direction !== 'up') {
        player2.nextDirection = 'down';
        e.preventDefault();
      } else if (e.code === 'ArrowLeft' && player2.direction !== 'right') {
        player2.nextDirection = 'left';
        e.preventDefault();
      } else if (e.code === 'ArrowRight' && player2.direction !== 'left') {
        player2.nextDirection = 'right';
        e.preventDefault();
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

  global.TronArcade = global.TronArcade || {};
  global.TronArcade.createTronV1 = createGame;
})(window);
