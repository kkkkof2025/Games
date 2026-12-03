/**
 * Chrono Split V2: 双线时空 (Dual Timeline)
 * Split screen with two characters controlled simultaneously
 */
(function createChronoV2(global) {
  function createChronoV2() {
    const CELL_SIZE = 20;
    const COLS_A = 24;
    const ROWS_A = 18;
    const COLS_B = 24;
    const ROWS_B = 18;
    const CANVAS_WIDTH = 960;
    const CANVAS_HEIGHT = 540;
    const HALF_WIDTH = CANVAS_WIDTH / 2;

    let canvas = null;
    let ctx = null;
    let setHud = null;
    let setStatus = null;
    let setInstruction = null;
    let setControls = null;

    let gameState = 'idle'; // idle, playing, paused, levelComplete, gameOver, won
    let currentLevel = 1;
    let score = 0;
    let totalScore = 0;
    let bestScore = parseInt(localStorage.getItem('best-chrono-v2') || '0', 10);
    let levelStartTime = 0;
    let levelTime = 0;
    let animFrame = null;

    // Players
    let playerA = { x: 1, y: 1 };
    let playerB = { x: 1, y: 1 };

    // Exits
    let exitA = { x: 0, y: 0 };
    let exitB = { x: 0, y: 0 };

    // Completed flags
    let completedA = false;
    let completedB = false;

    // Walls
    let wallsA = [];
    let wallsB = [];

    // Level definitions
    const levels = [
      {
        playerA: { x: 1, y: 1 },
        playerB: { x: 1, y: 1 },
        exitA: { x: 22, y: 16 },
        exitB: { x: 22, y: 16 },
        wallsA: generateWallsA(1),
        wallsB: generateWallsB(1)
      },
      {
        playerA: { x: 1, y: 1 },
        playerB: { x: 1, y: 1 },
        exitA: { x: 22, y: 16 },
        exitB: { x: 22, y: 16 },
        wallsA: generateWallsA(2),
        wallsB: generateWallsB(2)
      },
      {
        playerA: { x: 1, y: 1 },
        playerB: { x: 1, y: 1 },
        exitA: { x: 22, y: 16 },
        exitB: { x: 22, y: 16 },
        wallsA: generateWallsA(3),
        wallsB: generateWallsB(3)
      },
      {
        playerA: { x: 1, y: 1 },
        playerB: { x: 1, y: 1 },
        exitA: { x: 22, y: 16 },
        exitB: { x: 22, y: 16 },
        wallsA: generateWallsA(4),
        wallsB: generateWallsB(4)
      },
      {
        playerA: { x: 1, y: 1 },
        playerB: { x: 1, y: 1 },
        exitA: { x: 22, y: 16 },
        exitB: { x: 22, y: 16 },
        wallsA: generateWallsA(5),
        wallsB: generateWallsB(5)
      }
    ];

    function generateWallsA(level) {
      const w = [];
      // Border walls for A
      for (let x = 0; x < COLS_A; x++) {
        w.push({ x, y: 0 });
        w.push({ x, y: ROWS_A - 1 });
      }
      for (let y = 0; y < ROWS_A; y++) {
        w.push({ x: 0, y });
        w.push({ x: COLS_A - 1, y });
      }

      // Internal walls for A
      if (level >= 1) {
        for (let x = 5; x < 10; x++) w.push({ x, y: 5 });
        for (let x = 15; x < 20; x++) w.push({ x, y: 10 });
      }
      if (level >= 2) {
        for (let y = 3; y < 8; y++) w.push({ x: 8, y });
        for (let x = 12; x < 18; x++) w.push({ x, y: 12 });
      }
      if (level >= 3) {
        for (let x = 3; x < 8; x++) w.push({ x, y: 8 });
        for (let y = 5; y < 12; y++) w.push({ x: 15, y });
      }
      if (level >= 4) {
        for (let y = 2; y < 10; y++) w.push({ x: 12, y });
        for (let x = 18; x < 23; x++) w.push({ x, y: 14 });
      }
      if (level >= 5) {
        for (let x = 6; x < 14; x++) w.push({ x, y: 15 });
        for (let y = 8; y < 16; y++) w.push({ x: 20, y });
      }

      return w;
    }

    function generateWallsB(level) {
      const w = [];
      // Border walls for B
      for (let x = 0; x < COLS_B; x++) {
        w.push({ x, y: 0 });
        w.push({ x, y: ROWS_B - 1 });
      }
      for (let y = 0; y < ROWS_B; y++) {
        w.push({ x: 0, y });
        w.push({ x: COLS_B - 1, y });
      }

      // Internal walls for B (different pattern)
      if (level >= 1) {
        for (let x = 3; x < 8; x++) w.push({ x, y: 8 });
        for (let x = 12; x < 18; x++) w.push({ x, y: 12 });
      }
      if (level >= 2) {
        for (let y = 5; y < 10; y++) w.push({ x: 10, y });
        for (let x = 14; x < 20; x++) w.push({ x, y: 6 });
      }
      if (level >= 3) {
        for (let x = 6; x < 12; x++) w.push({ x, y: 6 });
        for (let y = 8; y < 14; y++) w.push({ x: 18, y });
      }
      if (level >= 4) {
        for (let y = 4; y < 12; y++) w.push({ x: 14, y });
        for (let x = 16; x < 22; x++) w.push({ x, y: 10 });
      }
      if (level >= 5) {
        for (let x = 4; x < 12; x++) w.push({ x, y: 13 });
        for (let y = 6; y < 14; y++) w.push({ x: 22, y });
      }

      return w;
    }

    function isWallA(x, y) {
      return wallsA.some(w => w.x === x && w.y === y);
    }

    function isWallB(x, y) {
      return wallsB.some(w => w.x === x && w.y === y);
    }

    function loadLevel(levelNum) {
      if (levelNum < 1 || levelNum > 5) return;

      const level = levels[levelNum - 1];
      playerA = { ...level.playerA };
      playerB = { ...level.playerB };
      exitA = { ...level.exitA };
      exitB = { ...level.exitB };
      wallsA = generateWallsA(levelNum);
      wallsB = generateWallsB(levelNum);
      completedA = false;
      completedB = false;
      levelTime = 0;
      levelStartTime = Date.now();
    }

    function update(dt) {
      if (gameState !== 'playing') return;

      levelTime = (Date.now() - levelStartTime) / 1000;

      // Update HUD
      const currentScore = Math.max(0, 500 - Math.floor(levelTime * 10));
      setHud({
        score: totalScore + currentScore,
        lives: 2,
        level: currentLevel,
        state: '进行中'
      });
    }

    function render() {
      if (!ctx) return;

      // Clear canvas
      ctx.fillStyle = '#0a0a1a';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw divider
      ctx.strokeStyle = 'rgba(100, 150, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 5]);
      ctx.beginPath();
      ctx.moveTo(HALF_WIDTH, 0);
      ctx.lineTo(HALF_WIDTH, CANVAS_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw timeline labels
      ctx.fillStyle = 'rgba(60, 208, 255, 0.8)';
      ctx.font = '16px Chakra Petch';
      ctx.textAlign = 'center';
      ctx.fillText('时空 A', HALF_WIDTH / 2, 25);
      ctx.fillText('时空 B', HALF_WIDTH + HALF_WIDTH / 2, 25);
      ctx.textAlign = 'left';

      // Draw grid for A
      ctx.strokeStyle = 'rgba(100, 150, 255, 0.1)';
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= COLS_A; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL_SIZE, 30);
        ctx.lineTo(x * CELL_SIZE, CANVAS_HEIGHT / 2 + 30);
        ctx.stroke();
      }
      for (let y = 0; y <= ROWS_A; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL_SIZE + 30);
        ctx.lineTo(COLS_A * CELL_SIZE, y * CELL_SIZE + 30);
        ctx.stroke();
      }

      // Draw grid for B
      const offsetY = CANVAS_HEIGHT / 2 + 30;
      for (let x = 0; x <= COLS_B; x++) {
        ctx.beginPath();
        ctx.moveTo(HALF_WIDTH + x * CELL_SIZE, offsetY);
        ctx.lineTo(HALF_WIDTH + x * CELL_SIZE, CANVAS_HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y <= ROWS_B; y++) {
        ctx.beginPath();
        ctx.moveTo(HALF_WIDTH, offsetY + y * CELL_SIZE);
        ctx.lineTo(CANVAS_WIDTH, offsetY + y * CELL_SIZE);
        ctx.stroke();
      }

      // Draw walls for A
      ctx.fillStyle = '#2a4a6a';
      for (const wall of wallsA) {
        ctx.fillRect(wall.x * CELL_SIZE, wall.y * CELL_SIZE + 30, CELL_SIZE, CELL_SIZE);
      }

      // Draw walls for B
      for (const wall of wallsB) {
        ctx.fillRect(HALF_WIDTH + wall.x * CELL_SIZE, offsetY + wall.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      }

      // Draw exit for A
      ctx.fillStyle = completedA ? '#3ee58c' : '#ff6f61';
      ctx.shadowColor = completedA ? '#3ee58c' : '#ff6f61';
      ctx.shadowBlur = completedA ? 20 : 10;
      ctx.fillRect(exitA.x * CELL_SIZE + 2, exitA.y * CELL_SIZE + 30 + 2, CELL_SIZE - 4, CELL_SIZE - 4);
      ctx.shadowBlur = 0;

      // Draw exit for B
      ctx.fillStyle = completedB ? '#3ee58c' : '#ff6f61';
      ctx.shadowColor = completedB ? '#3ee58c' : '#ff6f61';
      ctx.shadowBlur = completedB ? 20 : 10;
      ctx.fillRect(HALF_WIDTH + exitB.x * CELL_SIZE + 2, offsetY + exitB.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
      ctx.shadowBlur = 0;

      // Draw player A
      const pxA = playerA.x * CELL_SIZE + CELL_SIZE / 2;
      const pyA = playerA.y * CELL_SIZE + 30 + CELL_SIZE / 2;
      ctx.fillStyle = '#3cd0ff';
      ctx.shadowColor = '#3cd0ff';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(pxA, pyA, CELL_SIZE / 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Draw player B
      const pxB = HALF_WIDTH + playerB.x * CELL_SIZE + CELL_SIZE / 2;
      const pyB = offsetY + playerB.y * CELL_SIZE + CELL_SIZE / 2;
      ctx.fillStyle = '#ff6f61';
      ctx.shadowColor = '#ff6f61';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(pxB, pyB, CELL_SIZE / 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Draw HUD overlay
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(10, 40, 200, 30);
      ctx.fillStyle = '#e6f5ff';
      ctx.font = '14px Barlow';
      ctx.fillText('时间: ' + Math.floor(levelTime) + 's', 20, 60);
    }

    function gameLoop() {
      if (gameState === 'playing') {
        update(16);
        render();
      } else if (gameState === 'paused') {
        render();
        // Draw pause overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.fillStyle = '#e6f5ff';
        ctx.font = '48px Chakra Petch';
        ctx.textAlign = 'center';
        ctx.fillText('暂停', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        ctx.textAlign = 'left';
      }

      if (gameState !== 'idle' && gameState !== 'won' && gameState !== 'gameOver') {
        animFrame = requestAnimationFrame(gameLoop);
      }
    }

    function movePlayers(dx, dy) {
      if (gameState !== 'playing') return;

      // Move player A
      const newXA = playerA.x + dx;
      const newYA = playerA.y + dy;
      if (!isWallA(newXA, newYA) && newXA >= 0 && newXA < COLS_A && newYA >= 0 && newYA < ROWS_A) {
        playerA.x = newXA;
        playerA.y = newYA;

        // Check exit A
        if (!completedA && playerA.x === exitA.x && playerA.y === exitA.y) {
          completedA = true;
          setStatus('角色A到达出口！');
        }
      }

      // Move player B
      const newXB = playerB.x + dx;
      const newYB = playerB.y + dy;
      if (!isWallB(newXB, newYB) && newXB >= 0 && newXB < COLS_B && newYB >= 0 && newYB < ROWS_B) {
        playerB.x = newXB;
        playerB.y = newYB;

        // Check exit B
        if (!completedB && playerB.x === exitB.x && playerB.y === exitB.y) {
          completedB = true;
          setStatus('角色B到达出口！');
        }
      }

      // Check if both completed
      if (completedA && completedB) {
        completeLevel();
      }
    }

    function completeLevel() {
      const levelScore = Math.max(0, 500 - Math.floor(levelTime * 10));
      totalScore += levelScore;
      setStatus('关卡 ' + currentLevel + ' 完成！得分: ' + levelScore);

      if (currentLevel >= 5) {
        gameState = 'won';
        setStatus('恭喜！你完成了所有关卡！总分: ' + totalScore);
        if (totalScore > bestScore) {
          bestScore = totalScore;
          localStorage.setItem('best-chrono-v2', String(bestScore));
          setStatus('新纪录！总分: ' + totalScore);
        }
        setHud({ score: totalScore, state: '胜利' });
        setControls({ startDisabled: true, pauseDisabled: true });
        return;
      }

      gameState = 'levelComplete';
      currentLevel++;
      setHud({ score: totalScore, state: '关卡完成' });
      setControls({ startDisabled: false, pauseDisabled: true });
    }

    function handleKeyDown(e) {
      if (gameState !== 'playing') return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          movePlayers(0, -1);
          e.preventDefault();
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          movePlayers(0, 1);
          e.preventDefault();
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          movePlayers(-1, 0);
          e.preventDefault();
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          movePlayers(1, 0);
          e.preventDefault();
          break;
      }
    }

    const api = {
      mount: function(options) {
        canvas = options.canvas;
        ctx = canvas.getContext('2d');
        setHud = options.setHud;
        setStatus = options.setStatus;
        setInstruction = options.setInstruction;
        setControls = options.setControls;

        setInstruction('WASD或方向键同时控制两个时空的角色。让两个角色同时到达出口！');

        document.addEventListener('keydown', handleKeyDown);
      },

      start: function() {
        if (gameState === 'idle' || gameState === 'levelComplete') {
          gameState = 'playing';
          if (gameState === 'idle') {
            currentLevel = 1;
            totalScore = 0;
          }
          loadLevel(currentLevel);
          setControls({ startDisabled: true, pauseDisabled: false });
          setStatus('关卡 ' + currentLevel + ' 开始！');
          gameLoop();
        }
      },

      togglePause: function() {
        if (gameState === 'playing') {
          gameState = 'paused';
          setControls({ pauseLabel: '继续' });
          setStatus('游戏暂停');
        } else if (gameState === 'paused') {
          gameState = 'playing';
          setControls({ pauseLabel: '暂停' });
          setStatus('继续游戏');
          levelStartTime = Date.now() - levelTime * 1000;
          gameLoop();
        }
      },

      restart: function() {
        gameState = 'idle';
        currentLevel = 1;
        totalScore = 0;
        if (animFrame) {
          cancelAnimationFrame(animFrame);
          animFrame = null;
        }
        setHud({ score: 0, lives: 2, level: 1, state: '空闲' });
        setStatus('准备就绪');
        setControls({ startDisabled: false, pauseDisabled: true, pauseLabel: '暂停' });
        render();
      },

      destroy: function() {
        if (animFrame) {
          cancelAnimationFrame(animFrame);
          animFrame = null;
        }
        document.removeEventListener('keydown', handleKeyDown);
        gameState = 'idle';
      }
    };

    return api;
  }

  global.ChronoSplit = global.ChronoSplit || {};
  global.ChronoSplit.createChronoV2 = createChronoV2;
})(window);
