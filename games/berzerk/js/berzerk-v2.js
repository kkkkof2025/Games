/**
 * Berzerk V2 - Fast Mode
 * 极速模式：更快的机器人，邪恶奥托更早出现，更多机器人，更高分数倍率
 */
(function createBerzerkV2(global) {
  const CELL_SIZE = 30;
  const COLORS = {
    bg: '#1a0a0a',
    wall: '#8a4a4a',
    wallHighlight: '#aa6a6a',
    player: '#00ff88',
    playerShot: '#00ff88',
    robot: '#ff2222',
    robotShot: '#ff6666',
    evilOtto: '#ffaa00',
    door: '#00ffff',
    text: '#ffffff',
    grid: '#3a1a1a'
  };

  const DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  function createGame() {
    let canvas, ctx;
    let width, height, cols, rows;
    let player, robots, playerShots, robotShots;
    let evilOtto, evilOttoActive, evilOttoTimer;
    let walls, doors;
    let score, lives, level;
    let gameLoop, isRunning, isPaused;
    let setHud, setStatus, setInstruction, setControls;
    let lastShotTime, lastRobotMoveTime, lastRobotShootTime;
    let shootCooldown, robotMoveInterval, robotShootInterval;
    let keysPressed;
    const SCORE_MULTIPLIER = 2; // 2x score multiplier

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;
      setInstruction = options.setInstruction;
      setControls = options.setControls;

      width = canvas.width;
      height = canvas.height;
      cols = Math.floor(width / CELL_SIZE);
      rows = Math.floor(height / CELL_SIZE);

      setupInput();
      reset();
      draw();
      setStatus('按"开始"开始游戏 (极速模式)');
      setInstruction('极速模式 - 机器人更快更智能，邪恶奥托出现更早，分数x2！');
    }

    function setupInput() {
      keysPressed = {};
      
      document.addEventListener('keydown', function(e) {
        keysPressed[e.key] = true;
        
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
          e.preventDefault();
        }
        
        if (e.key === ' ' && isRunning && !isPaused) {
          shoot();
        }
      });

      document.addEventListener('keyup', function(e) {
        keysPressed[e.key] = false;
      });
    }

    function reset() {
      score = 0;
      lives = 3;
      level = 1;
      isRunning = false;
      isPaused = false;
      evilOttoActive = false;
      evilOttoTimer = 0;
      playerShots = [];
      robotShots = [];
      shootCooldown = 0;
      robotMoveInterval = 500; // Faster than V1 (800ms)
      robotShootInterval = 1000; // Faster than V1 (1500ms)
      lastRobotMoveTime = 0;
      lastRobotShootTime = 0;
      
      generateLevel();
      updateHud();
    }

    function generateLevel() {
      // Initialize empty maze
      walls = [];
      doors = [];
      robots = [];

      // Create border walls
      for (let x = 0; x < cols; x++) {
        walls.push({ x, y: 0 });
        walls.push({ x, y: rows - 1 });
      }
      for (let y = 0; y < rows; y++) {
        walls.push({ x: 0, y });
        walls.push({ x: cols - 1, y });
      }

      // Create random interior walls based on level (fewer walls for more open space)
      const numWalls = 10 + level * 2;
      for (let i = 0; i < numWalls; i++) {
        const x = Math.floor(Math.random() * (cols - 2)) + 1;
        const y = Math.floor(Math.random() * (rows - 2)) + 1;
        
        if (x === 2 && y === Math.floor(rows / 2)) continue;
        if (x === 3 && y === Math.floor(rows / 2)) continue;
        
        walls.push({ x, y });
      }

      // Create doors
      doors.push({ x: 0, y: Math.floor(rows / 2), leads: 'left' });
      doors.push({ x: cols - 1, y: Math.floor(rows / 2), leads: 'right' });
      walls = walls.filter(w => 
        !(w.x === 0 && w.y === Math.floor(rows / 2)) &&
        !(w.x === cols - 1 && w.y === Math.floor(rows / 2))
      );

      // Create player
      player = {
        x: 2,
        y: Math.floor(rows / 2),
        direction: 'right'
      };

      // Create more robots (V2 has more enemies)
      const numRobots = 5 + Math.min(level * 2, 10);
      for (let i = 0; i < numRobots; i++) {
        let rx, ry;
        do {
          rx = Math.floor(Math.random() * (cols - 4)) + 2;
          ry = Math.floor(Math.random() * (rows - 4)) + 2;
        } while (
          (rx === player.x && ry === player.y) ||
          walls.some(w => w.x === rx && w.y === ry) ||
          robots.some(r => r.x === rx && r.y === ry)
        );

        robots.push({
          x: rx,
          y: ry,
          lastMoveTime: Date.now() + Math.random() * 500
        });
      }

      evilOtto = null;
    }

    function updateHud() {
      setHud({ 
        score, 
        lives, 
        level,
        state: isRunning ? (isPaused ? '暂停' : '游戏中 (极速)') : '空闲' 
      });
    }

    function draw() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // Grid
      ctx.strokeStyle = COLORS.grid;
      ctx.lineWidth = 0.3;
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

      // Draw walls
      walls.forEach(w => {
        ctx.fillStyle = COLORS.wall;
        ctx.fillRect(w.x * CELL_SIZE, w.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        ctx.fillStyle = COLORS.wallHighlight;
        ctx.fillRect(w.x * CELL_SIZE, w.y * CELL_SIZE, CELL_SIZE, 2);
        ctx.fillRect(w.x * CELL_SIZE, w.y * CELL_SIZE, 2, CELL_SIZE);
      });

      // Draw doors
      doors.forEach(d => {
        ctx.fillStyle = COLORS.door;
        ctx.fillRect(d.x * CELL_SIZE + 2, d.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(d.x * CELL_SIZE + 2, d.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
      });

      // Draw robots
      robots.forEach(r => {
        ctx.fillStyle = COLORS.robot;
        ctx.fillRect(r.x * CELL_SIZE + 3, r.y * CELL_SIZE + 3, CELL_SIZE - 6, CELL_SIZE - 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(r.x * CELL_SIZE + 8, r.y * CELL_SIZE + 8, 4, 4);
        ctx.fillRect(r.x * CELL_SIZE + 18, r.y * CELL_SIZE + 8, 4, 4);
        // Angry eyebrows for V2
        ctx.fillStyle = '#000000';
        ctx.fillRect(r.x * CELL_SIZE + 7, r.y * CELL_SIZE + 7, 6, 2);
        ctx.fillRect(r.x * CELL_SIZE + 17, r.y * CELL_SIZE + 7, 6, 2);
      });

      // Draw Evil Otto
      if (evilOttoActive && evilOtto) {
        ctx.fillStyle = COLORS.evilOtto;
        ctx.beginPath();
        ctx.arc(
          evilOtto.x * CELL_SIZE + CELL_SIZE / 2,
          evilOtto.y * CELL_SIZE + CELL_SIZE / 2,
          CELL_SIZE / 2 - 2,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(evilOtto.x * CELL_SIZE + CELL_SIZE / 2 - 5, evilOtto.y * CELL_SIZE + CELL_SIZE / 2 - 5, 3, 0, Math.PI * 2);
        ctx.arc(evilOtto.x * CELL_SIZE + CELL_SIZE / 2 + 5, evilOtto.y * CELL_SIZE + CELL_SIZE / 2 - 5, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(evilOtto.x * CELL_SIZE + CELL_SIZE / 2, evilOtto.y * CELL_SIZE + CELL_SIZE / 2 + 2, 6, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }

      // Draw player
      if (player) {
        ctx.fillStyle = COLORS.player;
        ctx.fillRect(player.x * CELL_SIZE + 2, player.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
        ctx.fillStyle = '#ffffff';
        switch(player.direction) {
          case 'up':
            ctx.fillRect(player.x * CELL_SIZE + 8, player.y * CELL_SIZE + 6, 4, 4);
            ctx.fillRect(player.x * CELL_SIZE + 18, player.y * CELL_SIZE + 6, 4, 4);
            break;
          case 'down':
            ctx.fillRect(player.x * CELL_SIZE + 8, player.y * CELL_SIZE + 20, 4, 4);
            ctx.fillRect(player.x * CELL_SIZE + 18, player.y * CELL_SIZE + 20, 4, 4);
            break;
          case 'left':
            ctx.fillRect(player.x * CELL_SIZE + 6, player.y * CELL_SIZE + 10, 4, 4);
            ctx.fillRect(player.x * CELL_SIZE + 6, player.y * CELL_SIZE + 18, 4, 4);
            break;
          case 'right':
            ctx.fillRect(player.x * CELL_SIZE + 20, player.y * CELL_SIZE + 10, 4, 4);
            ctx.fillRect(player.x * CELL_SIZE + 20, player.y * CELL_SIZE + 18, 4, 4);
            break;
        }
      }

      // Draw player shots
      playerShots.forEach(s => {
        ctx.fillStyle = COLORS.playerShot;
        ctx.beginPath();
        ctx.arc(s.x * CELL_SIZE + CELL_SIZE / 2, s.y * CELL_SIZE + CELL_SIZE / 2, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw robot shots
      robotShots.forEach(s => {
        ctx.fillStyle = COLORS.robotShot;
        ctx.beginPath();
        ctx.arc(s.x * CELL_SIZE + CELL_SIZE / 2, s.y * CELL_SIZE + CELL_SIZE / 2, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw HUD info
      ctx.fillStyle = COLORS.text;
      ctx.font = '14px "Chakra Petch", sans-serif';
      ctx.fillText('最高分: ' + (localStorage.getItem('best-berzerk') || 0), 10, 20);
      ctx.fillText('倍率: x' + SCORE_MULTIPLIER, 10, 40);
    }

    function shoot() {
      if (shootCooldown > 0) return;
      
      const now = Date.now();
      if (now - lastShotTime < 200) return; // Faster shooting in V2
      
      const dir = DIRECTIONS[player.direction];
      playerShots.push({
        x: player.x,
        y: player.y,
        dx: dir.x,
        dy: dir.y
      });
      
      lastShotTime = now;
      shootCooldown = 8; // Faster cooldown
    }

    function update() {
      if (!isRunning || isPaused) return;

      const now = Date.now();

      handlePlayerMovement();

      if (shootCooldown > 0) shootCooldown--;

      // Move player shots (faster in V2)
      playerShots = playerShots.filter(s => {
        s.x += s.dx * 2;
        s.y += s.dy * 2;
        
        if (walls.some(w => w.x === s.x && w.y === s.y)) return false;
        
        const robotIndex = robots.findIndex(r => r.x === s.x && r.y === s.y);
        if (robotIndex !== -1) {
          robots.splice(robotIndex, 1);
          score += 100 * SCORE_MULTIPLIER;
          updateHud();
          saveBestScore();
          return false;
        }
        
        if (s.x < 0 || s.x >= cols || s.y < 0 || s.y >= rows) return false;
        
        return true;
      });

      // Move robots (smarter AI in V2)
      if (now - lastRobotMoveTime > robotMoveInterval) {
        robots.forEach(r => {
          // Smarter AI: move towards player sometimes
          let dx = player.x - r.x;
          let dy = player.y - r.y;
          let moveX = 0, moveY = 0;
          
          if (Math.abs(dx) > Math.abs(dy)) {
            moveX = dx > 0 ? 1 : -1;
          } else {
            moveY = dy > 0 ? 1 : -1;
          }
          
          // 40% chance to move towards player, 60% random
          if (Math.random() < 0.4) {
            const newX = r.x + moveX;
            const newY = r.y + moveY;
            if (!walls.some(w => w.x === newX && w.y === newY) &&
                !(newX === player.x && newY === player.y) &&
                newX >= 0 && newX < cols && newY >= 0 && newY < rows) {
              r.x = newX;
              r.y = newY;
              return;
            }
          }
          
          // Random movement fallback
          const dirs = ['up', 'down', 'left', 'right'];
          const randomDir = dirs[Math.floor(Math.random() * dirs.length)];
          const dir = DIRECTIONS[randomDir];
          const newX = r.x + dir.x;
          const newY = r.y + dir.y;
          
          if (!walls.some(w => w.x === newX && w.y === newY) &&
              !(newX === player.x && newY === player.y) &&
              newX >= 0 && newX < cols && newY >= 0 && newY < rows) {
            r.x = newX;
            r.y = newY;
          }
        });
        lastRobotMoveTime = now;
      }

      // Robots shoot more in V2
      if (now - lastRobotShootTime > robotShootInterval) {
        robots.forEach(r => {
          if (Math.random() < 0.5) { // 50% chance (vs 30% in V1)
            const dirs = ['up', 'down', 'left', 'right'];
            const randomDir = dirs[Math.floor(Math.random() * dirs.length)];
            const dir = DIRECTIONS[randomDir];
            robotShots.push({
              x: r.x,
              y: r.y,
              dx: dir.x,
              dy: dir.y
            });
          }
        });
        lastRobotShootTime = now;
      }

      // Move robot shots (faster in V2)
      robotShots = robotShots.filter(s => {
        s.x += s.dx * 2;
        s.y += s.dy * 2;
        
        if (walls.some(w => w.x === s.x && w.y === s.y)) return false;
        
        if (s.x === player.x && s.y === player.y) {
          playerHit();
          return false;
        }
        
        if (s.x < 0 || s.x >= cols || s.y < 0 || s.y >= rows) return false;
        
        return true;
      });

      // Evil Otto appears sooner in V2 (10 seconds vs 20)
      evilOttoTimer += 16;
      if (!evilOttoActive && evilOttoTimer > 10000) { // 10 seconds
        evilOttoActive = true;
        evilOtto = { x: 1, y: Math.floor(rows / 2) };
        setStatus('⚠️ 邪恶奥托出现了！快逃！(极速模式)');
      }

      if (evilOttoActive && evilOtto) {
        // Evil Otto moves faster towards player
        const dx = player.x - evilOtto.x;
        const dy = player.y - evilOtto.y;
        
        let moveX = 0, moveY = 0;
        if (Math.abs(dx) > Math.abs(dy)) {
          moveX = dx > 0 ? 1 : -1;
        } else {
          moveY = dy > 0 ? 1 : -1;
        }
        
        const newX = evilOtto.x + moveX;
        const newY = evilOtto.y + moveY;
        
        if (!walls.some(w => w.x === newX && w.y === newY)) {
          evilOtto.x = newX;
          evilOtto.y = newY;
        }
        
        if (evilOtto.x === player.x && evilOtto.y === player.y) {
          playerHit();
        }
      }

      // Check if player reached door
      doors.forEach(d => {
        if (player.x === d.x && player.y === d.y) {
          nextLevel();
        }
      });

      if (robots.length === 0) {
        score += 500 * SCORE_MULTIPLIER;
        nextLevel();
      }

      draw();
    }

    function handlePlayerMovement() {
      let dx = 0, dy = 0;
      
      if (keysPressed['ArrowUp'] || keysPressed['w'] || keysPressed['W']) {
        dy = -1;
        player.direction = 'up';
      } else if (keysPressed['ArrowDown'] || keysPressed['s'] || keysPressed['S']) {
        dy = 1;
        player.direction = 'down';
      } else if (keysPressed['ArrowLeft'] || keysPressed['a'] || keysPressed['A']) {
        dx = -1;
        player.direction = 'left';
      } else if (keysPressed['ArrowRight'] || keysPressed['d'] || keysPressed['D']) {
        dx = 1;
        player.direction = 'right';
      }

      if (dx !== 0 || dy !== 0) {
        const newX = player.x + dx;
        const newY = player.y + dy;
        
        if (!walls.some(w => w.x === newX && w.y === newY)) {
          player.x = newX;
          player.y = newY;
        }
      }
    }

    function playerHit() {
      lives--;
      updateHud();
      
      if (lives <= 0) {
        gameOver();
      } else {
        player.x = 2;
        player.y = Math.floor(rows / 2);
        setStatus('被击中！剩余生命：' + lives + ' (极速模式)');
      }
    }

    function nextLevel() {
      level++;
      evilOttoTimer = 0;
      evilOttoActive = false;
      evilOtto = null;
      playerShots = [];
      robotShots = [];
      generateLevel();
      setStatus('进入房间 ' + level + ' (极速模式)');
      updateHud();
    }

    function gameOver() {
      isRunning = false;
      clearInterval(gameLoop);
      setStatus('游戏结束！最终得分：' + score + ' (极速模式)');
      updateHud();
      saveBestScore();
      setControls({
        startDisabled: false,
        pauseDisabled: true,
        restartDisabled: false,
        pauseLabel: '暂停'
      });
    }

    function saveBestScore() {
      const best = parseInt(localStorage.getItem('best-berzerk') || '0');
      if (score > best) {
        localStorage.setItem('best-berzerk', score);
      }
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      updateHud();
      setStatus('游戏中 (极速模式) - 方向键移动，空格射击');
      setControls({
        startDisabled: true,
        pauseDisabled: false,
        restartDisabled: false,
        pauseLabel: '暂停'
      });
      
      gameLoop = setInterval(update, 16);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      
      if (isPaused) {
        clearInterval(gameLoop);
        setStatus('已暂停 (极速模式)');
        setControls({
          pauseLabel: '继续'
        });
      } else {
        gameLoop = setInterval(update, 16);
        setStatus('游戏中 (极速模式) - 方向键移动，空格射击');
        setControls({
          pauseLabel: '暂停'
        });
      }
      updateHud();
    }

    function restart() {
      clearInterval(gameLoop);
      reset();
      draw();
      setStatus('按"开始"开始游戏 (极速模式)');
      setControls({
        startDisabled: false,
        pauseDisabled: true,
        restartDisabled: false,
        pauseLabel: '暂停'
      });
    }

    function destroy() {
      clearInterval(gameLoop);
      document.removeEventListener('keydown', keysPressed);
      document.removeEventListener('keyup', keysPressed);
    }

    return {
      mount,
      start,
      togglePause,
      restart,
      destroy
    };
  }

  global.BerzerkArcade = global.BerzerkArcade || {};
  global.BerzerkArcade.createBerzerkV2 = createGame;
})(window);
