/**
 * Magnet Maze V2 - Multi Pole
 * 多磁极模式：电磁铁、可变强度
 */
(function createMagnetV2(global) {
  const COLORS = {
    bg: '#0a0a1a',
    wall: '#2a2a4a',
    ball: '#00ffff',
    target: '#00ff00',
    magnetN: '#ff4444',
    magnetS: '#4444ff',
    electromagnet: '#ffff00'
  };

  function createGame() {
    let canvas, ctx, width, height;
    let balls, target, magnets, walls;
    let score, level, magnetsLeft;
    let isRunning, isPaused, placing;
    let setHud, setStatus;
    let gameLoop;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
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
      balls = [];
      
      // 多个小球
      const ballCount = Math.min(3, lvl);
      for (let i = 0; i < ballCount; i++) {
        balls.push({
          x: 80,
          y: height / 2 - 50 + i * 50,
          vx: 0, vy: 0,
          radius: 12,
          reached: false
        });
      }
      
      target = { x: width - 80, y: height / 2, radius: 30 };
      magnetsLeft = 5;
      score = 0;
      isRunning = false;
      isPaused = false;
      placing = 'N';
      
      // 障碍
      if (lvl >= 2) {
        walls.push({ x: width / 3, y: 0, w: 20, h: height / 2 - 50 });
        walls.push({ x: width / 3, y: height / 2 + 50, w: 20, h: height / 2 - 50 });
      }
      if (lvl >= 3) {
        walls.push({ x: width * 2 / 3, y: height / 4, w: 20, h: height / 2 });
      }
      
      updateHud();
      draw();
    }

    function updateHud() {
      const best = parseInt(localStorage.getItem('best-magnet-v2') || '0');
      setHud({ score, lives: magnetsLeft, level, state: isRunning ? (isPaused ? '暂停' : '模拟中') : '放置中' });
    }

    function draw() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 磁力场
      magnets.forEach(m => {
        const gradient = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 80 * m.strength);
        const color = m.type === 'electro' ? 'rgba(255, 255, 0, 0.15)' :
          (m.pole === 'N' ? 'rgba(255, 100, 100, 0.15)' : 'rgba(100, 100, 255, 0.15)');
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 80 * m.strength, 0, Math.PI * 2);
        ctx.fill();
      });

      // 墙壁
      ctx.fillStyle = COLORS.wall;
      walls.forEach(w => ctx.fillRect(w.x, w.y, w.w, w.h));

      // 目标
      ctx.fillStyle = COLORS.target;
      ctx.shadowColor = COLORS.target;
      ctx.shadowBlur = 25;
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 磁铁
      magnets.forEach(m => {
        ctx.fillStyle = m.type === 'electro' ? COLORS.electromagnet :
          (m.pole === 'N' ? COLORS.magnetN : COLORS.magnetS);
        ctx.beginPath();
        ctx.arc(m.x, m.y, 15 * m.strength, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(m.type === 'electro' ? '⚡' : m.pole, m.x, m.y);
      });

      // 小球
      balls.forEach(b => {
        if (!b.reached) {
          ctx.fillStyle = COLORS.ball;
          ctx.shadowColor = COLORS.ball;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      // UI
      ctx.fillStyle = '#ffffff';
      ctx.font = '14px Barlow';
      ctx.textAlign = 'left';
      ctx.fillText('R切换极性 | E电磁铁 | 滚轮调整强度', 20, 25);
      ctx.fillText('剩余磁铁: ' + magnetsLeft, 20, 45);
    }

    function update() {
      balls.forEach(ball => {
        if (ball.reached) return;
        
        let fx = 0, fy = 0;
        magnets.forEach(m => {
          const dx = m.x - ball.x;
          const dy = m.y - ball.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 10) {
            const force = (400 * m.strength) / (dist * dist);
            const sign = m.pole === 'N' ? 1 : -1;
            fx += sign * force * dx / dist;
            fy += sign * force * dy / dist;
          }
        });

        ball.vx += fx * 0.08;
        ball.vy += fy * 0.08;
        ball.vx *= 0.99;
        ball.vy *= 0.99;
        ball.x += ball.vx;
        ball.y += ball.vy;

        // 边界
        if (ball.x < ball.radius) { ball.x = ball.radius; ball.vx *= -0.7; }
        if (ball.x > width - ball.radius) { ball.x = width - ball.radius; ball.vx *= -0.7; }
        if (ball.y < ball.radius) { ball.y = ball.radius; ball.vy *= -0.7; }
        if (ball.y > height - ball.radius) { ball.y = height - ball.radius; ball.vy *= -0.7; }

        // 墙壁
        walls.forEach(w => {
          if (ball.x + ball.radius > w.x && ball.x - ball.radius < w.x + w.w &&
              ball.y + ball.radius > w.y && ball.y - ball.radius < w.y + w.h) {
            const cx = w.x + w.w / 2, cy = w.y + w.h / 2;
            if (Math.abs(ball.x - cx) > Math.abs(ball.y - cy)) {
              ball.vx *= -0.7;
              ball.x = ball.x < cx ? w.x - ball.radius : w.x + w.w + ball.radius;
            } else {
              ball.vy *= -0.7;
              ball.y = ball.y < cy ? w.y - ball.radius : w.y + w.h + ball.radius;
            }
          }
        });

        // 目标检测
        const dx = ball.x - target.x;
        const dy = ball.y - target.y;
        if (Math.sqrt(dx * dx + dy * dy) < target.radius) {
          ball.reached = true;
          score += 100;
        }
      });

      // 检查所有球到达
      if (balls.every(b => b.reached)) {
        score += 200 * level;
        level++;
        if (level > 5) {
          setStatus('恭喜通关！总分：' + score);
          gameOver();
          return;
        }
        setStatus('过关！进入第 ' + level + ' 关');
        setTimeout(() => loadLevel(level), 1500);
        return;
      }

      draw();
      gameLoop = requestAnimationFrame(update);
    }

    function gameOver() {
      isRunning = false;
      cancelAnimationFrame(gameLoop);
      updateHud();
      const best = parseInt(localStorage.getItem('best-magnet-v2') || '0');
      if (score > best) localStorage.setItem('best-magnet-v2', score);
    }

    function handleClick(e) {
      if (isRunning || magnetsLeft <= 0) return;
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (canvas.width / rect.width);
      const y = (e.clientY - rect.top) * (canvas.height / rect.height);
      
      magnets.push({ x, y, pole: placing, strength: 1, type: 'normal' });
      magnetsLeft--;
      updateHud();
      draw();
    }

    function handleKey(e) {
      if (e.code === 'KeyR') {
        placing = placing === 'N' ? 'S' : 'N';
        draw();
      } else if (e.code === 'KeyE' && magnetsLeft > 0 && !isRunning) {
        // 放置电磁铁
        const x = width / 2, y = height / 2;
        magnets.push({ x, y, pole: 'N', strength: 1.5, type: 'electro' });
        magnetsLeft--;
        updateHud();
        draw();
      }
    }

    function handleWheel(e) {
      if (magnets.length === 0) return;
      const last = magnets[magnets.length - 1];
      last.strength = Math.max(0.5, Math.min(2, last.strength - e.deltaY / 500));
      draw();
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
      canvas.removeEventListener('wheel', handleWheel);
      document.removeEventListener('keydown', handleKey);
    }

    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('wheel', handleWheel);
    document.addEventListener('keydown', handleKey);

    return { mount, start, togglePause, restart, destroy };
  }

  global.MagnetArcade = global.MagnetArcade || {};
  global.MagnetArcade.createMagnetV2 = createGame;
})(window);
