/**
 * Vortex Spin V1 - Classic Mode
 * 经典模式：中心漩涡旋转，匹配彩色粒子颜色
 */
(function createVortexV1(global) {
  const VORTEX_RADIUS = 80;
  const VORTEX_INNER_RADIUS = 50;
  const SEGMENT_COUNT = 4;
  const PARTICLE_RADIUS = 10;
  const PARTICLE_SPEED = 2;
  const SPAWN_INTERVAL = 60; // frames

  const COLORS = {
    bg: '#050510',
    vortex: ['#ff00ff', '#00ffff', '#ffff00', '#ff8800'], // neon colors
    particle: ['#ff00ff', '#00ffff', '#ffff00', '#ff8800'],
    text: '#e0e0ff'
  };

  function createGame() {
    let canvas, ctx;
    let width, height, centerX, centerY;
    let vortexAngle = 0;
    let vortexRotationSpeed = 0;
    let particles = [];
    let score, lives, level, speed;
    let frameCount;
    let gameLoop, isRunning, isPaused;
    let setHud, setStatus;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;

      width = canvas.width;
      height = canvas.height;
      centerX = width / 2;
      centerY = height / 2;

      reset();
      draw();
      setStatus('按"开始"开始游戏');
    }

    function reset() {
      vortexAngle = 0;
      vortexRotationSpeed = 0;
      particles = [];
      score = 0;
      lives = 3;
      level = 1;
      speed = PARTICLE_SPEED;
      frameCount = 0;
      isRunning = false;
      isPaused = false;
      updateHud();
    }

    function spawnParticle() {
      const colorIndex = Math.floor(Math.random() * COLORS.particle.length);
      const side = Math.floor(Math.random() * 4); // 0: top, 1: right, 2: bottom, 3: left
      let x, y, vx, vy;

      switch (side) {
        case 0: // top
          x = Math.random() * width;
          y = -PARTICLE_RADIUS;
          vx = (centerX - x) * 0.01;
          vy = speed;
          break;
        case 1: // right
          x = width + PARTICLE_RADIUS;
          y = Math.random() * height;
          vx = -speed;
          vy = (centerY - y) * 0.01;
          break;
        case 2: // bottom
          x = Math.random() * width;
          y = height + PARTICLE_RADIUS;
          vx = (centerX - x) * 0.01;
          vy = -speed;
          break;
        case 3: // left
          x = -PARTICLE_RADIUS;
          y = Math.random() * height;
          vx = speed;
          vy = (centerY - y) * 0.01;
          break;
      }

      // Normalize velocity towards center
      const dx = centerX - x;
      const dy = centerY - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      vx = (dx / dist) * speed;
      vy = (dy / dist) * speed;

      particles.push({
        x, y, vx, vy, colorIndex, radius: PARTICLE_RADIUS
      });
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
      // 背景
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 绘制星空背景
      drawStars();

      // 绘制漩涡
      drawVortex();

      // 绘制粒子
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.particle[p.colorIndex];
        ctx.fill();
        
        // 发光效果
        ctx.shadowBlur = 15;
        ctx.shadowColor = COLORS.particle[p.colorIndex];
        ctx.fill();
        ctx.shadowBlur = 0;
      });
    }

    function drawStars() {
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 100; i++) {
        const x = (i * 137.508) % width;
        const y = (i * 89.233) % height;
        const size = (i % 3 === 0) ? 2 : 1;
        ctx.fillRect(x, y, size, size);
      }
    }

    function drawVortex() {
      const segmentAngle = (Math.PI * 2) / SEGMENT_COUNT;

      for (let i = 0; i < SEGMENT_COUNT; i++) {
        const startAngle = vortexAngle + i * segmentAngle;
        const endAngle = startAngle + segmentAngle;

        // 绘制漩涡段
        ctx.beginPath();
        ctx.arc(centerX, centerY, VORTEX_RADIUS, startAngle, endAngle);
        ctx.arc(centerX, centerY, VORTEX_INNER_RADIUS, endAngle, startAngle, true);
        ctx.closePath();

        ctx.fillStyle = COLORS.vortex[i];
        ctx.globalAlpha = 0.6;
        ctx.fill();
        ctx.globalAlpha = 1.0;

        // 发光边框
        ctx.strokeStyle = COLORS.vortex[i];
        ctx.lineWidth = 3;
        ctx.shadowBlur = 20;
        ctx.shadowColor = COLORS.vortex[i];
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // 中心圆
      ctx.beginPath();
      ctx.arc(centerX, centerY, VORTEX_INNER_RADIUS - 5, 0, Math.PI * 2);
      ctx.fillStyle = '#050510';
      ctx.fill();
      ctx.strokeStyle = '#333355';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    function update() {
      frameCount++;

      // 生成粒子
      if (frameCount % Math.max(10, SPAWN_INTERVAL - level * 2) === 0) {
        spawnParticle();
      }

      // 更新粒子位置
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
      });

      // 检测碰撞
      particles = particles.filter(p => {
        const dx = p.x - centerX;
        const dy = p.y - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < VORTEX_INNER_RADIUS) {
          // 粒子到达中心，检查颜色匹配
          const particleAngle = Math.atan2(dy, dx) + Math.PI;
          const normalizedAngle = ((particleAngle - vortexAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          const segmentIndex = Math.floor(normalizedAngle / (Math.PI * 2 / SEGMENT_COUNT));

          if (segmentIndex === p.colorIndex) {
            // 匹配成功
            score += 10;
            if (score % 100 === 0) {
              speed += 0.5;
            }
            if (score % 50 === 0) {
              level++;
            }
            updateHud();
            return false; // 移除粒子
          } else {
            // 匹配失败
            lives--;
            updateHud();
            if (lives <= 0) {
              gameOver();
            }
            return false; // 移除粒子
          }
        }

        // 移除超出画布的粒子
        if (p.x < -PARTICLE_RADIUS * 2 || p.x > width + PARTICLE_RADIUS * 2 ||
            p.y < -PARTICLE_RADIUS * 2 || p.y > height + PARTICLE_RADIUS * 2) {
          return false;
        }

        return true;
      });

      draw();
    }

    function gameOver() {
      isRunning = false;
      clearInterval(gameLoop);
      setStatus('游戏结束！得分：' + score);
      updateHud();
      
      // 保存最高分
      const best = localStorage.getItem('best-vortex-spin') || 0;
      if (score > best) {
        localStorage.setItem('best-vortex-spin', score);
        setStatus('游戏结束！新纪录：' + score);
      }
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      updateHud();
      setStatus('游戏中 - 使用左右方向键旋转漩涡');
      gameLoop = setInterval(update, 1000 / 60);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      if (isPaused) {
        clearInterval(gameLoop);
        setStatus('已暂停');
      } else {
        gameLoop = setInterval(update, 1000 / 60);
        setStatus('游戏中 - 使用左右方向键旋转漩涡');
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
      
      if (e.code === 'ArrowLeft') {
        vortexAngle -= 0.1;
        e.preventDefault();
      } else if (e.code === 'ArrowRight') {
        vortexAngle += 0.1;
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

  global.VortexSpinArcade = global.VortexSpinArcade || {};
  global.VortexSpinArcade.createVortexV1 = createGame;
})(window);
