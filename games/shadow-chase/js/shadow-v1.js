/**
 * Shadow Chase V1 - Chase Mode
 * 追逐模式：控制角色追逐影子，收集光点得分
 */
(function createShadowV1(global) {
  const COLORS = {
    bg: '#0a0f1a',
    player: '#4fc3f7',
    playerGlow: 'rgba(79, 195, 247, 0.4)',
    shadow: '#263238',
    shadowGlow: 'rgba(38, 50, 56, 0.6)',
    light: '#ffeb3b',
    lightGlow: 'rgba(255, 235, 59, 0.5)',
    obstacle: '#37474f',
    text: '#e2e8f0'
  };

  function createGame() {
    let canvas, ctx;
    let width, height;
    let player, shadow, lights, obstacles;
    let score, lives, level, speed;
    let isRunning, isPaused, lastTime, gameLoop;
    let setHud, setStatus;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;
      width = canvas.width;
      height = canvas.height;
      reset();
      draw();
      setStatus('方向键移动，追逐影子收集光点！');
    }

    function reset() {
      player = { x: width / 2, y: height / 2, vx: 0, vy: 0, radius: 20 };
      shadow = { x: 100, y: 100, vx: 2, vy: 1.5, radius: 25 };
      lights = [];
      obstacles = [];
      score = 0;
      lives = 3;
      level = 1;
      speed = 1;
      isRunning = false;
      isPaused = false;
      generateLevel();
      updateHud();
    }

    function generateLevel() {
      lights = [];
      obstacles = [];
      const lightCount = 5 + level * 2;
      for (let i = 0; i < lightCount; i++) {
        lights.push({
          x: 50 + Math.random() * (width - 100),
          y: 50 + Math.random() * (height - 100),
          radius: 8,
          collected: false
        });
      }
      const obstacleCount = level;
      for (let i = 0; i < obstacleCount; i++) {
        obstacles.push({
          x: 100 + Math.random() * (width - 200),
          y: 100 + Math.random() * (height - 200),
          width: 40 + Math.random() * 60,
          height: 40 + Math.random() * 60
        });
      }
    }

    function updateHud() {
      setHud({ score, lives, level, state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲' });
    }

    function update(deltaTime) {
      if (isPaused) return;
      const dt = deltaTime / 16;

      // 更新玩家位置
      player.x += player.vx * dt;
      player.y += player.vy * dt;
      player.x = Math.max(player.radius, Math.min(width - player.radius, player.x));
      player.y = Math.max(player.radius, Math.min(height - player.radius, player.y));

      // 更新影子位置（追踪玩家但有延迟）
      const dx = player.x - shadow.x;
      const dy = player.y - shadow.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const shadowSpeed = 2 + level * 0.3;
      shadow.vx += (dx / dist) * 0.1 * dt;
      shadow.vy += (dy / dist) * 0.1 * dt;
      shadow.vx = Math.max(-shadowSpeed, Math.min(shadowSpeed, shadow.vx));
      shadow.vy = Math.max(-shadowSpeed, Math.min(shadowSpeed, shadow.vy));
      shadow.x += shadow.vx * dt;
      shadow.y += shadow.vy * dt;
      shadow.x = Math.max(shadow.radius, Math.min(width - shadow.radius, shadow.x));
      shadow.y = Math.max(shadow.radius, Math.min(height - shadow.radius, shadow.y));

      // 检查玩家与影子碰撞
      if (dist < player.radius + shadow.radius) {
        lives--;
        if (lives <= 0) {
          gameOver();
          return;
        }
        // 重置位置
        player.x = width / 2;
        player.y = height / 2;
        shadow.x = 100;
        shadow.y = 100;
        updateHud();
      }

      // 检查收集光点
      for (const light of lights) {
        if (!light.collected) {
          const ldx = player.x - light.x;
          const ldy = player.y - light.y;
          if (Math.sqrt(ldx * ldx + ldy * ldy) < player.radius + light.radius) {
            light.collected = true;
            score += 10 * level;
            updateHud();
          }
        }
      }

      // 检查是否收集完所有光点
      if (lights.every(l => l.collected)) {
        level++;
        generateLevel();
        player.x = width / 2;
        player.y = height / 2;
        shadow.x = 100;
        shadow.y = 100;
        updateHud();
      }
    }

    function draw() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 障碍物
      ctx.fillStyle = COLORS.obstacle;
      for (const obs of obstacles) {
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      }

      // 光点
      for (const light of lights) {
        if (!light.collected) {
          ctx.fillStyle = COLORS.light;
          ctx.shadowColor = COLORS.lightGlow;
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(light.x, light.y, light.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      // 影子
      ctx.fillStyle = COLORS.shadow;
      ctx.shadowColor = COLORS.shadowGlow;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(shadow.x, shadow.y, shadow.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 玩家
      ctx.fillStyle = COLORS.player;
      ctx.shadowColor = COLORS.playerGlow;
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    function gameOver() {
      isRunning = false;
      cancelAnimationFrame(gameLoop);
      setStatus('游戏结束！得分：' + score);
      const best = localStorage.getItem('best-shadow-v1') || 0;
      if (score > best) localStorage.setItem('best-shadow-v1', score);
      updateHud();
    }

    function gameLoopFn(timestamp) {
      if (!lastTime) lastTime = timestamp;
      const deltaTime = Math.min(timestamp - lastTime, 50);
      lastTime = timestamp;
      update(deltaTime);
      draw();
      if (isRunning) gameLoop = requestAnimationFrame(gameLoopFn);
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      lastTime = 0;
      updateHud();
      setStatus('追逐影子，收集光点！');
      gameLoop = requestAnimationFrame(gameLoopFn);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      setStatus(isPaused ? '已暂停' : '追逐影子，收集光点！');
      updateHud();
    }

    function restart() {
      cancelAnimationFrame(gameLoop);
      reset();
      draw();
      setStatus('方向键移动，追逐影子！');
    }

    function destroy() {
      cancelAnimationFrame(gameLoop);
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('keyup', handleKeyUp);
    }

    const keys = {};
    function handleKey(e) {
      keys[e.code] = true;
      const speed = 5;
      player.vx = 0;
      player.vy = 0;
      if (keys['ArrowLeft'] || keys['KeyA']) player.vx = -speed;
      if (keys['ArrowRight'] || keys['KeyD']) player.vx = speed;
      if (keys['ArrowUp'] || keys['KeyW']) player.vy = -speed;
      if (keys['ArrowDown'] || keys['KeyS']) player.vy = speed;
      e.preventDefault();
    }
    function handleKeyUp(e) {
      keys[e.code] = false;
      const speed = 5;
      player.vx = 0;
      player.vy = 0;
      if (keys['ArrowLeft'] || keys['KeyA']) player.vx = -speed;
      if (keys['ArrowRight'] || keys['KeyD']) player.vx = speed;
      if (keys['ArrowUp'] || keys['KeyW']) player.vy = -speed;
      if (keys['ArrowDown'] || keys['KeyS']) player.vy = speed;
    }

    document.addEventListener('keydown', handleKey);
    document.addEventListener('keyup', handleKeyUp);

    return { mount, start, togglePause, restart, destroy };
  }

  global.ShadowArcade = global.ShadowArcade || {};
  global.ShadowArcade.createShadowV1 = createGame;
})(window);
