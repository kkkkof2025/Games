/**
 * Vortex Spin V2 - Dual Vortex Mode
 * 双漩涡模式：两个漩涡，A/D控制左漩涡，方向键控制右漩涡
 */
(function createVortexV2(global) {
  const VORTEX_RADIUS = 60;
  const VORTEX_INNER_RADIUS = 35;
  const SEGMENT_COUNT = 4;
  const PARTICLE_RADIUS = 8;
  const PARTICLE_SPEED = 2.5;
  const SPAWN_INTERVAL = 45; // frames, more frequent than V1

  const COLORS = {
    bg: '#050510',
    vortex1: ['#ff00ff', '#00ffff', '#ffff00', '#ff8800'], // left vortex
    vortex2: ['#ff0088', '#00ff88', '#88ffff', '#ffaa00'], // right vortex
    particle: ['#ff00ff', '#00ffff', '#ffff00', '#ff8800', '#ff0088', '#00ff88', '#88ffff', '#ffaa00'],
    text: '#e0e0ff'
  };

  function createGame() {
    let canvas, ctx;
    let width, height;
    let leftVortexX, leftVortexY, rightVortexX, rightVortexY;
    let leftVortexAngle = 0, rightVortexAngle = 0;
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
      leftVortexX = width * 0.3;
      leftVortexY = height / 2;
      rightVortexX = width * 0.7;
      rightVortexY = height / 2;

      reset();
      draw();
      setStatus('按"开始"开始游戏');
    }

    function reset() {
      leftVortexAngle = 0;
      rightVortexAngle = 0;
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
      const side = Math.floor(Math.random() * 4);
      let x, y, vx, vy;
      let targetX, targetY;

      // Randomly choose which vortex this particle targets
      if (Math.random() < 0.5) {
        targetX = leftVortexX;
        targetY = leftVortexY;
      } else {
        targetX = rightVortexX;
        targetY = rightVortexY;
      }

      switch (side) {
        case 0: // top
          x = Math.random() * width;
          y = -PARTICLE_RADIUS;
          break;
        case 1: // right
          x = width + PARTICLE_RADIUS;
          y = Math.random() * height;
          break;
        case 2: // bottom
          x = Math.random() * width;
          y = height + PARTICLE_RADIUS;
          break;
        case 3: // left
          x = -PARTICLE_RADIUS;
          y = Math.random() * height;
          break;
      }

      // Calculate velocity towards target vortex
      const dx = targetX - x;
      const dy = targetY - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      vx = (dx / dist) * speed;
      vy = (dy / dist) * speed;

      particles.push({
        x, y, vx, vy, colorIndex, radius: PARTICLE_RADIUS,
        targetX, targetY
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

      // 绘制左漩涡
      drawVortex(leftVortexX, leftVortexY, leftVortexAngle, COLORS.vortex1, '左');

      // 绘制右漩涡
      drawVortex(rightVortexX, rightVortexY, rightVortexAngle, COLORS.vortex2, '右');

      // 绘制粒子
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.particle[p.colorIndex];
        ctx.fill();
        
        // 发光效果
        ctx.shadowBlur = 12;
        ctx.shadowColor = COLORS.particle[p.colorIndex];
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // 绘制控制提示
      ctx.fillStyle = '#666688';
      ctx.font = '14px "Barlow", sans-serif';
      ctx.fillText('A/D: 左漩涡', 10, height - 30);
      ctx.fillText('←→: 右漩涡', 10, height - 10);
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

    function drawVortex(x, y, angle, colors, label) {
      const segmentAngle = (Math.PI * 2) / SEGMENT_COUNT;

      for (let i = 0; i < SEGMENT_COUNT; i++) {
        const startAngle = angle + i * segmentAngle;
        const endAngle = startAngle + segmentAngle;

        // 绘制漩涡段
        ctx.beginPath();
        ctx.arc(x, y, VORTEX_RADIUS, startAngle, endAngle);
        ctx.arc(x, y, VORTEX_INNER_RADIUS, endAngle, startAngle, true);
        ctx.closePath();

        ctx.fillStyle = colors[i % colors.length];
        ctx.globalAlpha = 0.6;
        ctx.fill();
        ctx.globalAlpha = 1.0;

        // 发光边框
        ctx.strokeStyle = colors[i];
        ctx.lineWidth = 3;
        ctx.shadowBlur = 20;
        ctx.shadowColor = colors[i];
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // 中心圆
      ctx.beginPath();
      ctx.arc(x, y, VORTEX_INNER_RADIUS - 5, 0, Math.PI * 2);
      ctx.fillStyle = '#050510';
      ctx.fill();
      ctx.strokeStyle = '#333355';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 标签
      ctx.fillStyle = '#8888aa';
      ctx.font = '12px "Barlow", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, x, y + VORTEX_RADIUS + 20);
      ctx.textAlign = 'left';
    }

    function update() {
      frameCount++;

      // 生成粒子（比V1更频繁）
      if (frameCount % Math.max(8, SPAWN_INTERVAL - level * 2) === 0) {
        spawnParticle();
      }

      // 更新粒子位置
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
      });

      // 检测碰撞
      particles = particles.filter(p => {
        // 检查是否到达左漩涡
        const dx1 = p.x - leftVortexX;
        const dy1 = p.y - leftVortexY;
        const dist1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);

        if (dist1 < VORTEX_INNER_RADIUS) {
          return checkCollision(p, leftVortexAngle, COLORS.vortex1, 15);
        }

        // 检查是否到达右漩涡
        const dx2 = p.x - rightVortexX;
        const dy2 = p.y - rightVortexY;
        const dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

        if (dist2 < VORTEX_INNER_RADIUS) {
          return checkCollision(p, rightVortexAngle, COLORS.vortex2, 15);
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

    function checkCollision(particle, vortexAngle, vortexColors, scoreValue) {
      const dx = particle.x - (particle.targetX || leftVortexX);
      const dy = particle.y - (particle.targetY || leftVortexY);
      const particleAngle = Math.atan2(dy, dx) + Math.PI;
      const normalizedAngle = ((particleAngle - vortexAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const segmentIndex = Math.floor(normalizedAngle / (Math.PI * 2 / SEGMENT_COUNT));

      // 简化：只检查颜色索引匹配（取模）
      const expectedColorIndex = segmentIndex % COLORS.particle.length;
      
      if (particle.colorIndex % vortexColors.length === segmentIndex % vortexColors.length) {
        // 匹配成功（V2得分更高）
        score += scoreValue;
        if (score % 120 === 0) {
          speed += 0.3;
        }
        if (score % 60 === 0) {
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

    function gameOver() {
      isRunning = false;
      clearInterval(gameLoop);
      setStatus('游戏结束！得分：' + score);
      updateHud();
      
      // 保存最高分
      const best = localStorage.getItem('best-vortex-spin-v2') || 0;
      if (score > best) {
        localStorage.setItem('best-vortex-spin-v2', score);
        setStatus('游戏结束！新纪录：' + score);
      }
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      updateHud();
      setStatus('游戏中 - A/D控制左漩涡，方向键控制右漩涡');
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
        setStatus('游戏中 - A/D控制左漩涡，方向键控制右漩涡');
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
      
      // 左漩涡：A/D键
      if (e.code === 'KeyA') {
        leftVortexAngle -= 0.1;
        e.preventDefault();
      } else if (e.code === 'KeyD') {
        leftVortexAngle += 0.1;
        e.preventDefault();
      }
      
      // 右漩涡：方向键
      if (e.code === 'ArrowLeft') {
        rightVortexAngle -= 0.1;
        e.preventDefault();
      } else if (e.code === 'ArrowRight') {
        rightVortexAngle += 0.1;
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
  global.VortexSpinArcade.createVortexV2 = createGame;
})(window);
