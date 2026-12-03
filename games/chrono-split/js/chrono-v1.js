/**
 * Chrono Split V1: 时空分裂 (Time Dilation)
 * Top-down maze with time dilation zones
 */
(function createChronoV1(global) {
  function createChronoV1() {
    const CELL_SIZE = 30;
    const COLS = 32;
    const ROWS = 18;
    const CANVAS_WIDTH = 960;
    const CANVAS_HEIGHT = 540;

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
    let bestScore = parseInt(localStorage.getItem('best-chrono-v1') || '0', 10);
    let lives = 3;
    let levelStartTime = 0;
    let levelTime = 0;
    let animFrame = null;

    // Player
    let player = { x: 1, y: 1 };

    // Orbs
    let orbs = [];
    let collectedOrbs = 0;
    let totalOrbs = 5;

    // Time dilation zones
    let timeZones = [];

    // Exit
    let exit = { x: 0, y: 0 };
    let exitUnlocked = false;

    // Maze walls
    let walls = [];

    // Keys
    let keys = [];

    // Level definitions
    const levels = [
      {
        player: { x: 1, y: 1 },
        exit: { x: 30, y: 16 },
        orbs: [{ x: 5, y: 5 }, { x: 10, y: 8 }, { x: 15, y: 12 }, { x: 20, y: 6 }, { x: 25, y: 14 }],
        timeZones: [{ x: 12, y: 9, radius: 3 }],
        walls: generateWalls(1),
        keys: []
      },
      {
        player: { x: 1, y: 1 },
        exit: { x: 30, y: 16 },
        orbs: [{ x: 8, y: 3 }, { x: 15, y: 7 }, { x: 22, y: 10 }, { x: 18, y: 14 }, { x: 28, y: 5 }],
        timeZones: [{ x: 15, y: 9, radius: 3 }, { x: 25, y: 12, radius: 2.5 }],
        walls: generateWalls(2),
        keys: [{ x: 5, y: 8 }]
      },
      {
        player: { x: 1, y: 1 },
        exit: { x: 30, y: 16 },
        orbs: [{ x: 10, y: 4 }, { x: 20, y: 8 }, { x: 15, y: 13 }, { x: 25, y: 10 }, { x: 28, y: 15 }],
        timeZones: [{ x: 15, y: 9, radius: 3 }, { x: 22, y: 6, radius: 2.5 }, { x: 8, y: 12, radius: 2 }],
        walls: generateWalls(3),
        keys: [{ x: 7, y: 6 }, { x: 12, y: 11 }]
      },
      {
        player: { x: 1, y: 1 },
        exit: { x: 30, y: 16 },
        orbs: [{ x: 5, y: 3 }, { x: 14, y: 7 }, { x: 20, y: 12 }, { x: 26, y: 9 }, { x: 29, y: 16 }],
        timeZones: [{ x: 10, y: 5, radius: 3 }, { x: 20, y: 10, radius: 3 }, { x: 25, y: 14, radius: 2.5 }, { x: 15, y: 15, radius: 2 }],
        walls: generateWalls(4),
        keys: [{ x: 6, y: 8 }, { x: 11, y: 4 }, { x: 18, y: 14 }]
      },
      {
        player: { x: 1, y: 1 },
        exit: { x: 30, y: 16 },
        orbs: [{ x: 8, y: 2 }, { x: 16, y: 6 }, { x: 24, y: 10 }, { x: 12, y: 14 }, { x: 28, y: 8 }],
        timeZones: [{ x: 12, y: 4, radius: 3 }, { x: 20, y: 8, radius: 3 }, { x: 8, y: 12, radius: 2.5 }, { x: 25, y: 13, radius: 2.5 }, { x: 18, y: 16, radius: 2 }],
        walls: generateWalls(5),
        keys: [{ x: 5, y: 5 }, { x: 10, y: 9 }, { x: 15, y: 13 }, { x: 22, y: 7 }]
      }
    ];

    function generateWalls(level) {
      const w = [];
      // Border walls
      for (let x = 0; x < COLS; x++) {
        w.push({ x, y: 0 });
        w.push({ x, y: ROWS - 1 });
      }
      for (let y = 0; y < ROWS; y++) {
        w.push({ x: 0, y });
        w.push({ x: COLS - 1, y });
      }

      // Add internal walls based on level
      if (level >= 1) {
        // Horizontal walls
        for (let x = 5; x < 10; x++) w.push({ x, y: 5 });
        for (let x = 15; x < 20; x++) w.push({ x, y: 10 });
        for (let x = 22; x < 28; x++) w.push({ x, y: 7 });
      }
      if (level >= 2) {
        for (let x = 3; x < 8; x++) w.push({ x, y: 12 });
        for (let x = 18; x < 25; x++) w.push({ x, y: 3 });
      }
      if (level >= 3) {
        for (let x = 10; x < 15; x++) w.push({ x, y: 8 });
        for (let y = 6; y < 12; y++) w.push({ x: 20, y });
      }
      if (level >= 4) {
        for (let y = 2; y < 8; y++) w.push({ x: 12, y });
        for (let x = 24; x < 30; x++) w.push({ x, y: 14 });
      }
      if (level >= 5) {
        for (let x = 6; x < 12; x++) w.push({ x, y: 15 });
        for (let y = 10; y < 16; y++) w.push({ x: 26, y });
      }

      return w;
    }

    function isWall(x, y) {
      return walls.some(w => w.x === x && w.y === y);
    }

    function isTimeZone(x, y) {
      for (const zone of timeZones) {
        const dx = x - zone.x;
        const dy = y - zone.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= zone.radius) return true;
      }
      return false;
    }

    function isInTimeZone(x, y) {
      const cellX = x / CELL_SIZE;
      const cellY = y / CELL_SIZE;
      for (const zone of timeZones) {
        const dx = cellX - zone.x;
        const dy = cellY - zone.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= zone.radius) return true;
      }
      return false;
    }

    function hasKey(x, y) {
      return keys.some(k => k.x === x && k.y === y);
    }

    function collectKey(x, y) {
      const index = keys.findIndex(k => k.x === x && k.y === y);
      if (index !== -1) {
        keys.splice(index, 1);
        return true;
      }
      return false;
    }

    function loadLevel(levelNum) {
      if (levelNum < 1 || levelNum > 5) return;

      const level = levels[levelNum - 1];
      player = { ...level.player };
      exit = { ...level.exit };
      orbs = level.orbs.map(o => ({ ...o, collected: false }));
      timeZones = level.timeZones.map(z => ({ ...z }));
      walls = generateWalls(levelNum);
      keys = level.keys.map(k => ({ ...k }));
      collectedOrbs = 0;
      exitUnlocked = false;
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
        lives: lives,
        level: currentLevel,
        state: '进行中'
      });
    }

    function render() {
      if (!ctx) return;

      // Clear canvas
      ctx.fillStyle = '#0a0a1a';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw grid (subtle)
      ctx.strokeStyle = 'rgba(100, 150, 255, 0.1)';
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL_SIZE, 0);
        ctx.lineTo(x * CELL_SIZE, CANVAS_HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL_SIZE);
        ctx.lineTo(CANVAS_WIDTH, y * CELL_SIZE);
        ctx.stroke();
      }

      // Draw time dilation zones
      for (const zone of timeZones) {
        const cx = zone.x * CELL_SIZE + CELL_SIZE / 2;
        const cy = zone.y * CELL_SIZE + CELL_SIZE / 2;
        const radius = zone.radius * CELL_SIZE;

        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        gradient.addColorStop(0, 'rgba(100, 200, 255, 0.3)');
        gradient.addColorStop(0.5, 'rgba(100, 200, 255, 0.15)');
        gradient.addColorStop(1, 'rgba(100, 200, 255, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();

        // Pulsing border
        ctx.strokeStyle = 'rgba(100, 200, 255, 0.6)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw walls
      ctx.fillStyle = '#2a4a6a';
      for (const wall of walls) {
        ctx.fillRect(wall.x * CELL_SIZE, wall.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      }

      // Draw exit
      if (exitUnlocked) {
        ctx.fillStyle = '#3ee58c';
        ctx.shadowColor = '#3ee58c';
        ctx.shadowBlur = 20;
      } else {
        ctx.fillStyle = '#ff6f61';
        ctx.shadowColor = '#ff6f61';
        ctx.shadowBlur = 10;
      }
      ctx.fillRect(exit.x * CELL_SIZE + 2, exit.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
      ctx.shadowBlur = 0;

      // Draw orbs
      for (const orb of orbs) {
        if (orb.collected) continue;
        const cx = orb.x * CELL_SIZE + CELL_SIZE / 2;
        const cy = orb.y * CELL_SIZE + CELL_SIZE / 2;

        ctx.fillStyle = '#ffc857';
        ctx.shadowColor = '#ffc857';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(cx, cy, CELL_SIZE / 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Draw keys
      for (const key of keys) {
        const cx = key.x * CELL_SIZE + CELL_SIZE / 2;
        const cy = key.y * CELL_SIZE + CELL_SIZE / 2;

        ctx.fillStyle = '#ffc857';
        ctx.beginPath();
        ctx.arc(cx, cy, CELL_SIZE / 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw player
      const px = player.x * CELL_SIZE + CELL_SIZE / 2;
      const py = player.y * CELL_SIZE + CELL_SIZE / 2;
      ctx.fillStyle = '#3cd0ff';
      ctx.shadowColor = '#3cd0ff';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(px, py, CELL_SIZE / 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Draw HUD overlay
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(10, 10, 200, 30);
      ctx.fillStyle = '#e6f5ff';
      ctx.font = '14px Barlow';
      ctx.fillText('时间: ' + Math.floor(levelTime) + 's', 20, 30);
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

    function movePlayer(dx, dy) {
      if (gameState !== 'playing') return;

      const newX = player.x + dx;
      const newY = player.y + dy;

      // Check wall collision
      if (isWall(newX, newY)) return;

      // Check bounds
      if (newX < 0 || newX >= COLS || newY < 0 || newY >= ROWS) return;

      player.x = newX;
      player.y = newY;

      // Check orb collection
      for (const orb of orbs) {
        if (!orb.collected && orb.x === player.x && orb.y === player.y) {
          orb.collected = true;
          collectedOrbs++;
          setStatus('收集到时空碎片 ' + collectedOrbs + '/5');

          if (collectedOrbs >= totalOrbs) {
            exitUnlocked = true;
            setStatus('出口已解锁！前往出口！');
          }
          break;
        }
      }

      // Check key collection
      collectKey(player.x, player.y);

      // Check exit
      if (exitUnlocked && player.x === exit.x && player.y === exit.y) {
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
          localStorage.setItem('best-chrono-v1', String(bestScore));
          setStatus('新纪录！总分: ' + totalScore);
        }
        setHud({ score: totalScore, state: '胜利' });
        setControls({ startDisabled: true, pauseDisabled: true });
        return;
      }

      gameState = 'levelComplete';
      setHud({ score: totalScore, state: '关卡完成' });
      setControls({ startDisabled: false, pauseDisabled: true });
    }

    function loseLife() {
      lives--;
      if (lives <= 0) {
        gameState = 'gameOver';
        setStatus('游戏结束！总分: ' + totalScore);
        if (totalScore > bestScore) {
          bestScore = totalScore;
          localStorage.setItem('best-chrono-v1', String(bestScore));
        }
        setHud({ lives: 0, state: '失败' });
        setControls({ startDisabled: true, pauseDisabled: true });
      } else {
        setStatus('失去一条生命！剩余: ' + lives);
        // Reset player position
        loadLevel(currentLevel);
        setHud({ lives: lives });
      }
    }

    function handleKeyDown(e) {
      if (gameState !== 'playing') return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          movePlayer(0, -1);
          e.preventDefault();
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          movePlayer(0, 1);
          e.preventDefault();
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          movePlayer(-1, 0);
          e.preventDefault();
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          movePlayer(1, 0);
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

        setInstruction('WASD或方向键移动。进入时间膨胀区域可减缓时间流速。收集5个时空碎片解锁出口。');

        document.addEventListener('keydown', handleKeyDown);
      },

      start: function() {
        if (gameState === 'idle' || gameState === 'levelComplete') {
          gameState = 'playing';
          if (gameState === 'idle') {
            currentLevel = 1;
            totalScore = 0;
            lives = 3;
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
        lives = 3;
        if (animFrame) {
          cancelAnimationFrame(animFrame);
          animFrame = null;
        }
        setHud({ score: 0, lives: 3, level: 1, state: '空闲' });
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
  global.ChronoSplit.createChronoV1 = createChronoV1;
})(window);
