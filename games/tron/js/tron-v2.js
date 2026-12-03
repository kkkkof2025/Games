/**
 * Tron V2 - Player vs AI
 * 人机对战：玩家用方向键，AI使用策略，五局三胜
 */
(function createTronV2(global) {
  const CELL_SIZE = 20;
  const COLORS = {
    bg: '#0a0e1a',
    grid: '#1a1f2e',
    player: '#00ffff',
    playerTrail: '#00cccc',
    ai: '#ff4444',
    aiTrail: '#cc2222',
    text: '#e2e8f0'
  };

  function createGame() {
    let canvas, ctx;
    let width, height, cols, rows;
    let player, ai;
    let gameLoop, isRunning, isPaused;
    let round, playerScore, aiScore, maxRounds, aiLevel;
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
      setInstruction('玩家: 方向键 | 五局三胜 | AI难度随关卡提升');
    }

    function resetMatch() {
      round = 1;
      playerScore = 0;
      aiScore = 0;
      maxRounds = 5;
      aiLevel = 1;
      resetRound();
    }

    function resetRound() {
      const centerY = Math.floor(rows / 2);

      player = {
        x: Math.floor(cols * 0.25),
        y: centerY,
        direction: 'right',
        nextDirection: 'right',
        trail: [],
        alive: true,
        color: COLORS.player,
        trailColor: COLORS.playerTrail
      };

      ai = {
        x: Math.floor(cols * 0.75),
        y: centerY,
        direction: 'left',
        nextDirection: 'left',
        trail: [],
        alive: true,
        color: COLORS.ai,
        trailColor: COLORS.aiTrail,
        level: aiLevel
      };

      isRunning = false;
      isPaused = false;
      updateHud();
    }

    function updateHud() {
      setHud({
        score: playerScore,
        lives: aiScore,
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

      // 绘制玩家的轨迹
      ctx.fillStyle = player.trailColor;
      player.trail.forEach(cell => {
        ctx.fillRect(
          cell.x * CELL_SIZE + 2,
          cell.y * CELL_SIZE + 2,
          CELL_SIZE - 4,
          CELL_SIZE - 4
        );
      });

      // 绘制AI的轨迹
      ctx.fillStyle = ai.trailColor;
      ai.trail.forEach(cell => {
        ctx.fillRect(
          cell.x * CELL_SIZE + 2,
          cell.y * CELL_SIZE + 2,
          CELL_SIZE - 4,
          CELL_SIZE - 4
        );
      });

      // 绘制玩家
      if (player.alive) {
        ctx.fillStyle = player.color;
        ctx.beginPath();
        ctx.arc(
          player.x * CELL_SIZE + CELL_SIZE / 2,
          player.y * CELL_SIZE + CELL_SIZE / 2,
          CELL_SIZE / 2 - 2,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      // 绘制AI
      if (ai.alive) {
        ctx.fillStyle = ai.color;
        ctx.beginPath();
        ctx.arc(
          ai.x * CELL_SIZE + CELL_SIZE / 2,
          ai.y * CELL_SIZE + CELL_SIZE / 2,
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
      ctx.fillText('玩家: ' + playerScore, 10, 25);
      ctx.textAlign = 'right';
      ctx.fillText('AI: ' + aiScore, width - 10, 25);
      ctx.textAlign = 'center';
      ctx.fillText('回合 ' + round + '/' + maxRounds + ' | 关卡 ' + aiLevel, width / 2, 25);
    }

    function move() {
      // 更新玩家
      if (player.alive) {
        player.direction = player.nextDirection;
        const newX = player.x + (player.direction === 'right' ? 1 : player.direction === 'left' ? -1 : 0);
        const newY = player.y + (player.direction === 'down' ? 1 : player.direction === 'up' ? -1 : 0);

        if (checkCollision(newX, newY, 'player')) {
          player.alive = false;
        } else {
          player.trail.push({ x: player.x, y: player.y });
          player.x = newX;
          player.y = newY;
        }
      }

      // 更新AI
      if (ai.alive) {
        ai.direction = ai.nextDirection;
        const newX = ai.x + (ai.direction === 'right' ? 1 : ai.direction === 'left' ? -1 : 0);
        const newY = ai.y + (ai.direction === 'down' ? 1 : ai.direction === 'up' ? -1 : 0);

        if (checkCollision(newX, newY, 'ai')) {
          ai.alive = false;
        } else {
          ai.trail.push({ x: ai.x, y: ai.y });
          ai.x = newX;
          ai.y = newY;
        }
      }

      // AI决策
      if (ai.alive) {
        aiDecide();
      }

      // 检查回合结束
      if (!player.alive || !ai.alive) {
        endRound();
        return;
      }

      draw();
    }

    function checkCollision(x, y, who) {
      // 撞墙
      if (x < 0 || x >= cols || y < 0 || y >= rows) {
        return true;
      }

      // 撞玩家的轨迹
      if (player.trail.some(cell => cell.x === x && cell.y === y)) {
        return true;
      }

      // 撞AI的轨迹
      if (ai.trail.some(cell => cell.x === x && cell.y === y)) {
        return true;
      }

      // 撞对方当前位置
      const other = who === 'player' ? ai : player;
      if (other.alive && other.x === x && other.y === y) {
        return true;
      }

      return false;
    }

    function aiDecide() {
      const directions = ['up', 'down', 'left', 'right'];
      const opposites = { up: 'down', down: 'up', left: 'right', right: 'left' };
      
      // 计算每个方向的安全距离
      let bestDir = ai.direction;
      let bestSafety = -1;

      directions.forEach(dir => {
        if (dir === opposites[ai.direction]) return; // 不能掉头

        let steps = 0;
        let x = ai.x;
        let y = ai.y;

        while (steps < 10 + aiLevel * 2) { // AI视野随等级增加
          switch (dir) {
            case 'up': y--; break;
            case 'down': y++; break;
            case 'left': x--; break;
            case 'right': x++; break;
          }

          if (checkCollision(x, y, 'ai')) break;
          steps++;
        }

        // 评估该方向的安全性
        let safety = steps;

        // 倾向于截断玩家
        const distToPlayer = Math.abs(x - player.x) + Math.abs(y - player.y);
        if (distToPlayer < 5) {
          safety += 5;
        }

        // 避免死胡同
        if (steps < 3) {
          safety -= 20;
        }

        if (safety > bestSafety) {
          bestSafety = safety;
          bestDir = dir;
        }
      });

      ai.nextDirection = bestDir;
    }

    function endRound() {
      isRunning = false;
      clearInterval(gameLoop);

      let roundWinner = 0;
      if (!player.alive && !ai.alive) {
        setStatus('回合 ' + round + ' 平局！');
      } else if (!player.alive) {
        aiScore++;
        roundWinner = 2;
        setStatus('回合 ' + round + '：AI得分！');
      } else if (!ai.alive) {
        playerScore++;
        roundWinner = 1;
        setStatus('回合 ' + round + '：玩家得分！');
        
        // 玩家胜利，增加AI等级
        if (playerScore > aiScore) {
          aiLevel = Math.min(aiLevel + 1, 5);
        }
      }

      updateHud();
      draw();

      // 检查比赛是否结束
      if (playerScore >= 3 || aiScore >= 3 || round >= maxRounds) {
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
      if (playerScore > aiScore) {
        result += '玩家获胜！';
      } else if (aiScore > playerScore) {
        result += 'AI获胜！';
      } else {
        result += '平局！';
      }
      setStatus(result);
      updateHud();

      // 保存最高分
      const best = localStorage.getItem('best-tron') || 0;
      const totalScore = Math.max(playerScore, aiScore);
      if (totalScore > best) {
        localStorage.setItem('best-tron', totalScore);
      }
    }

    function start() {
      if (isRunning) return;
      
      // 如果比赛已结束，重新开始
      if (playerScore >= 3 || aiScore >= 3 || round > maxRounds) {
        resetMatch();
      }
      
      isRunning = true;
      updateHud();
      setStatus('对战中 - 使用方向键控制 | AI等级: ' + aiLevel);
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
        setStatus('对战中 - 使用方向键控制 | AI等级: ' + aiLevel);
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

      // 玩家: 方向键
      if (e.code === 'ArrowUp' && player.direction !== 'down') {
        player.nextDirection = 'up';
        e.preventDefault();
      } else if (e.code === 'ArrowDown' && player.direction !== 'up') {
        player.nextDirection = 'down';
        e.preventDefault();
      } else if (e.code === 'ArrowLeft' && player.direction !== 'right') {
        player.nextDirection = 'left';
        e.preventDefault();
      } else if (e.code === 'ArrowRight' && player.direction !== 'left') {
        player.nextDirection = 'right';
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
  global.TronArcade.createTronV2 = createGame;
})(window);
