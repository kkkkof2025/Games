/**
 * Shadow Chase V2 - Dodge Mode
 * 躲避模式：躲避多个影子，生存时间越长分数越高
 */
(function createShadowV2(global) {
  const COLORS = {
    bg: '#0a0f1a',
    player: '#4fc3f7',
    shadow: '#263238',
    powerUp: '#76ff03',
    danger: '#f44336',
    text: '#e2e8f0'
  };

  function createGame() {
    let canvas, ctx;
    let width, height;
    let player, shadows, powerUps;
    let score, lives, level, survivalTime;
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
      setStatus('躲避影子，收集绿色能量块！');
    }

    function reset() {
      player = { x: width / 2, y: height / 2, vx: 0, vy: 0, radius: 18, invincible: 0 };
      shadows = [];
      powerUps = [];
      score = 0;
      lives = 3;
      level = 1;
      survivalTime = 0;
      isRunning = false;
      isPaused = false;
      for (let i = 0; i < 3; i++) spawnShadow();
      updateHud();
    }

    function spawnShadow() {
      const side = Math.floor(Math.random() * 4);
      let x, y;
      if (side === 0) { x = 0; y = Math.random() * height; }
      else if (side === 1) { x = width; y = Math.random() * height; }
      else if (side === 2) { x = Math.random() * width; y = 0; }
      else { x = Math.random() * width; y = height; }
      shadows.push({
        x, y,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        radius: 20 + Math.random() * 15
      });
    }

    function spawnPowerUp() {
      powerUps.push({
        x: 50 + Math.random() * (width - 100),
        y: 50 + Math.random() * (height - 100),
        radius: 12,
        type: Math.random() < 0.7 ? 'life' : 'invincible'
      });
    }

    function updateHud() {
      setHud({ score, lives, level, state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲' });
    }

    function update(deltaTime) {
      if (isPaused) return;
      const dt = deltaTime / 16;
      survivalTime += deltaTime;

      // 更新玩家
      player.x += player.vx * dt;
      player.y += player.vy * dt;
      player.x = Math.max(player.radius, Math.min(width - player.radius, player.x));
      player.y = Math.max(player.radius, Math.min(height - player.radius, player.y));
      if (player.invincible > 0) player.invincible -= deltaTime;

      // 更新影子
      for (const shadow of shadows) {
        const dx = player.x - shadow.x;
        const dy = player.y - shadow.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const speed = 1.5 + level * 0.2;
        shadow.vx += (dx / dist) * 0.05 * dt;
        shadow.vy += (dy / dist) * 0.05 * dt;
        shadow.vx = Math.max(-speed, Math.min(speed, shadow.vx));
        shadow.vy = Math.max(-speed, Math.min(speed, shadow.vy));
        shadow.x += shadow.vx * dt;
        shadow.y += shadow.vy * dt;
      }

      // 检查碰撞
      if (player.invincible <= 0) {
        for (const shadow of shadows) {
          const dx = player.x - shadow.x;
          const dy = player.y - shadow.y;
          if (Math.sqrt(dx * dx + dy * dy) < player.radius + shadow.radius) {
            lives--;
            if (lives <= 0) {
              gameOver();
              return;
            }
            player.invincible = 2000;
            updateHud();
            break;
          }
        }
      }

      // 收集能量
      for (let i = powerUps.length - 1; i >= 0; i--) {
        const pu = powerUps[i];
        const dx = player.x - pu.x;
        const dy = player.y - pu.y;
        if (Math.sqrt(dx * dx + dy * dy) < player.radius + pu.radius) {
          if (pu.type === 'life') lives = Math.min(5, lives + 1);
          else player.invincible = 5000;
          powerUps.splice(i, 1);
          score += 50;
          updateHud();
        }
      }

      // 生成新影子
      if (survivalTime > level * 10000) {
        level++;
        spawnShadow();
        updateHud();
      }

      // 生成能量
      if (Math.random() < 0.002) spawnPowerUp();

      score += Math.floor(deltaTime / 100);
    }

    function draw() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 能量
      for (const pu of powerUps) {
        ctx.fillStyle = pu.type === 'life' ? COLORS.powerUp : '#ffeb3b';
        ctx.beginPath();
        ctx.arc(pu.x, pu.y, pu.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 影子
      for (const shadow of shadows) {
        ctx.fillStyle = COLORS.shadow;
        ctx.beginPath();
        ctx.arc(shadow.x, shadow.y, shadow.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 玩家
      ctx.fillStyle = player.invincible > 0 ? '#ffeb3b' : COLORS.player;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    function gameOver() {
      isRunning = false;
      cancelAnimationFrame(gameLoop);
      setStatus('游戏结束！得分：' + score);
      const best = localStorage.getItem('best-shadow-v2') || 0;
      if (score > best) localStorage.setItem('best-shadow-v2', score);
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
      setStatus('躲避影子！');
      gameLoop = requestAnimationFrame(gameLoopFn);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      setStatus(isPaused ? '已暂停' : '躲避影子！');
      updateHud();
    }

    function restart() {
      cancelAnimationFrame(gameLoop);
      reset();
      draw();
      setStatus('躲避影子！');
    }

    function destroy() {
      cancelAnimationFrame(gameLoop);
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('keyup', handleKeyUp);
    }

    const keys = {};
    function handleKey(e) {
      keys[e.code] = true;
      const speed = 6;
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
      const speed = 6;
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
  global.ShadowArcade.createShadowV2 = createGame;
})(window);
