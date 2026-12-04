/**
 * Magnet Maze V1 - Classic
 * 放置磁铁引导小球到达终点
 */
(function createMagnetV1(global) {
  const COLORS = {
    bg: '#0a0a1a',
    wall: '#2a2a4a',
    ball: '#00ffff',
    target: '#00ff00',
    magnetN: '#ff4444',
    magnetS: '#4444ff',
    fieldN: 'rgba(255, 100, 100, 0.2)',
    fieldS: 'rgba(100, 100, 255, 0.2)'
  };

  function createGame() {
    let canvas, ctx, width, height;
    let ball, target, magnets, walls;
    let score, level, magnetsLeft;
    let isRunning, isPaused, placing;
    let setHud, setStatus;
    let gameLoop;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      if(typeof handleClick==='function')canvas.addEventListener('click',handleClick);
      setHud = options.setHud;
      setStatus = options.setStatus;
      width = canvas.width;
      height = canvas.height;
      reset();
      setStatus('按"开始"开始游戏');
    }

    function reset() {
      level = 1;
      loadLevel(level);
    }

    function loadLevel(lvl) {
      magnets = [];
      walls = [];
      
      // 基硎布局
      ball = { x: 80, y: height / 2, vx: 0, vy: 0, radius: 15 };
      target = { x: width - 80, y: height / 2, radius: 25 };
      magnetsLeft = 3;
      score = 0;
      isRunning = false;
      isPaused = false;
      placing = 'N'; // N or S
      
      // 根据关卡添加障碍
      if (lvl >= 2) {
        walls.push({ x: width / 2, y: height / 2 - 100, w: 20, h: 200 });
      }
      if (lvl >= 3) {
        walls.push({ x: width / 3, y: height / 4, w: 150, h: 20 });
        walls.push({ x: width / 3, y: height * 3 / 4 - 20, w: 150, h: 20 });
      }
      
      updateHud();
      draw();
    }

    function updateHud() {
      const best = parseInt(localStorage.getItem('best-magnet-v1') || '0');
      setHud({ score, lives: magnetsLeft, level, state: isRunning ? (isPaused ? '暂停' : '模拟中') : '放置中' });
    }

    function draw() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 磁力场可视化
      magnets.forEach(m => {
        const gradient = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 100);
        gradient.addColorStop(0, m.pole === 'N' ? COLORS.fieldN : COLORS.fieldS);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 100, 0, Math.PI * 2);
        ctx.fill();
      });

      // 墙壁
      ctx.fillStyle = COLORS.wall;
      walls.forEach(w => ctx.fillRect(w.x, w.y, w.w, w.h));

      // 目标
      ctx.fillStyle = COLORS.target;
      ctx.shadowColor = COLORS.target;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 磁铁
      magnets.forEach(m => {
        ctx.fillStyle = m.pole === 'N' ? COLORS.magnetN : COLORS.magnetS;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(m.pole, m.x, m.y);
      });

      // 小球
      ctx.fillStyle = COLORS.ball;
      ctx.shadowColor = COLORS.ball;
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 提示
      ctx.fillStyle = '#ffffff';
      ctx.font = '16px Barlow';
      ctx.textAlign = 'left';
      ctx.fillText('点击放置' + (placing === 'N' ? 'N极(红-吸引)' : 'S极(蓝-排斥)') + ' | R键切换', 20, 30);
    }

    function update() {
      // 计算磁力
      let fx = 0, fy = 0;
      magnets.forEach(m => {
        const dx = m.x - ball.x;
        const dy = m.y - ball.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 10) {
          const force = 500 / (dist * dist);
          const sign = m.pole === 'N' ? 1 : -1;
          fx += sign * force * dx / dist;
          fy += sign * force * dy / dist;
        }
      });

      // 更新速度和位置
      ball.vx += fx * 0.1;
      ball.vy += fy * 0.1;
      ball.vx *= 0.99; // 阻尼
      ball.vy *= 0.99;
      ball.x += ball.vx;
      ball.y += ball.vy;

      // 边界碰撞
      if (ball.x < ball.radius) { ball.x = ball.radius; ball.vx *= -0.8; }
      if (ball.x > width - ball.radius) { ball.x = width - ball.radius; ball.vx *= -0.8; }
      if (ball.y < ball.radius) { ball.y = ball.radius; ball.vy *= -0.8; }
      if (ball.y > height - ball.radius) { ball.y = height - ball.radius; ball.vy *= -0.8; }

      // 墙壁碰撞
      walls.forEach(w => {
        if (ball.x + ball.radius > w.x && ball.x - ball.radius < w.x + w.w &&
            ball.y + ball.radius > w.y && ball.y - ball.radius < w.y + w.h) {
          // 简单推出
          const cx = w.x + w.w / 2;
          const cy = w.y + w.h / 2;
          if (Math.abs(ball.x - cx) > Math.abs(ball.y - cy)) {
            ball.vx *= -0.8;
            ball.x = ball.x < cx ? w.x - ball.radius : w.x + w.w + ball.radius;
          } else {
            ball.vy *= -0.8;
            ball.y = ball.y < cy ? w.y - ball.radius : w.y + w.h + ball.radius;
          }
        }
      });

      // 检查到达目标
      const dx = ball.x - target.x;
      const dy = ball.y - target.y;
      if (Math.sqrt(dx * dx + dy * dy) < target.radius) {
        score += 100 * level;
        level++;
        if (level > 5) {
          setStatus('恭喜通关！总分：' + score);
          gameOver();
        } else {
          setStatus('过关！进入第 ' + level + ' 关');
          setTimeout(() => loadLevel(level), 1500);
        }
        return;
      }

      draw();
      gameLoop = requestAnimationFrame(update);
    }

    function gameOver() {
      isRunning = false;
      cancelAnimationFrame(gameLoop);
      updateHud();
      const best = parseInt(localStorage.getItem('best-magnet-v1') || '0');
      if (score > best) localStorage.setItem('best-magnet-v1', score);
    }

    function handleClick(e) {
      if (isRunning || magnetsLeft <= 0) return;
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (canvas.width / rect.width);
      const y = (e.clientY - rect.top) * (canvas.height / rect.height);
      
      magnets.push({ x, y, pole: placing });
      magnetsLeft--;
      updateHud();
      draw();
    }

    function handleKey(e) {
      if (e.code === 'KeyR') {
        placing = placing === 'N' ? 'S' : 'N';
        draw();
      }
    }

    function start() {
      if (isRunning) return;
      if (magnets.length === 0) {
        setStatus('请先放置至少一个磁铁！');
        return;
      }
      isRunning = true;
      updateHud();
      setStatus('模拟运行中...');
      gameLoop = requestAnimationFrame(update);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      if (isPaused) {
        cancelAnimationFrame(gameLoop);
        setStatus('已暂停');
      } else {
        gameLoop = requestAnimationFrame(update);
        setStatus('模拟运行中...');
      }
      updateHud();
    }

    function restart() {
      cancelAnimationFrame(gameLoop);
      loadLevel(level);
      setStatus('按"开始"开始游戏');
    }

    function destroy() {
      cancelAnimationFrame(gameLoop);
      canvas.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKey);
    }

    document.addEventListener('keydown', handleKey);

    return { mount, start, togglePause, restart, destroy };
  }

  global.MagnetArcade = global.MagnetArcade || {};
  global.MagnetArcade.createMagnetV1 = createGame;
})(window);
