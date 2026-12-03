/**
 * Neon Runner V1 - Classic
 * 经典霓虹跑酷：跳跃躲避障碍，收集能量块，速度逐渐加快
 */
(function createNeonV1(global) {
  const COLORS = {
    bg: '#0a0a1a',
    ground: '#1a1a3a',
    player: '#00ffff',
    playerGlow: 'rgba(0, 255, 255, 0.5)',
    obstacle: '#ff00ff',
    obstacleGlow: 'rgba(255, 0, 255, 0.5)',
    energy: '#ffff00',
    energyGlow: 'rgba(255, 255, 0, 0.5)',
    text: '#ffffff',
    neon1: '#ff00ff',
    neon2: '#00ffff',
    neon3: '#ffff00'
  };

  function createGame() {
    let canvas, ctx;
    let width, height, groundY;
    let player, obstacles, energies, particles;
    let score, speed, level;
    let gameLoop, isRunning, isPaused;
    let setHud, setStatus;
    let frameCount;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;

      width = canvas.width;
      height = canvas.height;
      groundY = height - 60;

      reset();
      draw();
      setStatus('按"开始"开始游戏');
    }

    function reset() {
      player = {
        x: 100,
        y: groundY - 40,
        width: 30,
        height: 40,
        vy: 0,
        isJumping: false,
        color: COLORS.player
      };
      obstacles = [];
      energies = [];
      particles = [];
      score = 0;
      speed = 5;
      level = 1;
      frameCount = 0;
      isRunning = false;
      isPaused = false;
      updateHud();
    }

    function updateHud() {
      const best = parseInt(localStorage.getItem('best-neon-v1') || '0');
      setHud({ score, lives: best, level: Math.floor(speed), state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲' });
    }

    function spawnObstacle() {
      const types = ['small', 'medium', 'tall'];
      const type = types[Math.floor(Math.random() * types.length)];
      let h;
      switch (type) {
        case 'small': h = 30; break;
        case 'medium': h = 50; break;
        case 'tall': h = 70; break;
      }
      obstacles.push({
        x: width,
        y: groundY - h,
        width: 25,
        height: h,
        passed: false
      });
    }

    function spawnEnergy() {
      energies.push({
        x: width,
        y: groundY - 80 - Math.random() * 100,
        size: 15,
        collected: false
      });
    }

    function addParticle(x, y, color) {
      for (let i = 0; i < 5; i++) {
        particles.push({
          x, y,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 6,
          life: 30,
          color
        });
      }
    }

    function draw() {
      // 背景
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 霓虹网格背景
      ctx.strokeStyle = 'rgba(255, 0, 255, 0.1)';
      ctx.lineWidth = 1;
      for (let x = (frameCount * 2) % 50; x < width; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 地面
      ctx.fillStyle = COLORS.ground;
      ctx.fillRect(0, groundY, width, height - groundY);
      
      // 地面霓虹线
      ctx.strokeStyle = COLORS.neon1;
      ctx.lineWidth = 3;
      ctx.shadowColor = COLORS.neon1;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(width, groundY);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 能量块
      energies.forEach(e => {
        if (!e.collected) {
          ctx.fillStyle = COLORS.energy;
          ctx.shadowColor = COLORS.energyGlow;
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      // 障碍物
      obstacles.forEach(o => {
        ctx.fillStyle = COLORS.obstacle;
        ctx.shadowColor = COLORS.obstacleGlow;
        ctx.shadowBlur = 15;
        ctx.fillRect(o.x, o.y, o.width, o.height);
        ctx.shadowBlur = 0;
      });

      // 玩家
      ctx.fillStyle = COLORS.player;
      ctx.shadowColor = COLORS.playerGlow;
      ctx.shadowBlur = 20;
      ctx.fillRect(player.x, player.y, player.width, player.height);
      ctx.shadowBlur = 0;

      // 粒子
      particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / 30;
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
      });
      ctx.globalAlpha = 1;

      // 分数显示
      ctx.fillStyle = COLORS.text;
      ctx.font = 'bold 24px Chakra Petch';
      ctx.textAlign = 'left';
      ctx.fillText('分数: ' + score, 20, 40);
    }

    function update() {
      frameCount++;

      // 玩家物理
      if (player.isJumping) {
        player.vy += 0.8; // 重力
        player.y += player.vy;
        if (player.y >= groundY - player.height) {
          player.y = groundY - player.height;
          player.vy = 0;
          player.isJumping = false;
        }
      }

      // 生成障碍物
      if (frameCount % Math.floor(60 / (speed / 5)) === 0) {
        spawnObstacle();
      }

      // 生成能量块
      if (frameCount % 90 === 0) {
        spawnEnergy();
      }

      // 更新障碍物
      obstacles.forEach(o => {
        o.x -= speed;
      });
      obstacles = obstacles.filter(o => o.x + o.width > 0);

      // 更新能量块
      energies.forEach(e => {
        e.x -= speed;
      });
      energies = energies.filter(e => e.x + e.size > 0 && !e.collected);

      // 更新粒子
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
      });
      particles = particles.filter(p => p.life > 0);

      // 碰撞检测 - 障碍物
      for (const o of obstacles) {
        if (player.x + player.width > o.x && player.x < o.x + o.width &&
            player.y + player.height > o.y) {
          gameOver();
          return;
        }
        if (!o.passed && o.x + o.width < player.x) {
          o.passed = true;
          score += 10;
        }
      }

      // 碰撞检测 - 能量块
      for (const e of energies) {
        if (!e.collected) {
          const dx = (player.x + player.width / 2) - e.x;
          const dy = (player.y + player.height / 2) - e.y;
          if (Math.sqrt(dx * dx + dy * dy) < player.width / 2 + e.size) {
            e.collected = true;
            score += 50;
            addParticle(e.x, e.y, COLORS.energy);
          }
        }
      }

      // 速度递增
      if (frameCount % 500 === 0) {
        speed = Math.min(15, speed + 0.5);
        level++;
      }

      updateHud();
      draw();
    }

    function gameOver() {
      isRunning = false;
      cancelAnimationFrame(gameLoop);
      setStatus('游戏结束！得分：' + score);
      updateHud();
      
      const best = parseInt(localStorage.getItem('best-neon-v1') || '0');
      if (score > best) {
        localStorage.setItem('best-neon-v1', score);
      }
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      updateHud();
      setStatus('游戏中 - 空格跳跃');
      function loop() {
        if (!isPaused && isRunning) {
          update();
          gameLoop = requestAnimationFrame(loop);
        }
      }
      loop();
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      if (isPaused) {
        setStatus('已暂停');
      } else {
        setStatus('游戏中 - 空格跳跃');
        function loop() {
          if (!isPaused && isRunning) {
            update();
            gameLoop = requestAnimationFrame(loop);
          }
        }
        loop();
      }
      updateHud();
    }

    function restart() {
      cancelAnimationFrame(gameLoop);
      reset();
      draw();
      setStatus('按"开始"开始游戏');
    }

    function destroy() {
      cancelAnimationFrame(gameLoop);
      document.removeEventListener('keydown', handleKey);
    }

    function handleKey(e) {
      if (e.code === 'Space') {
        e.preventDefault();
        if (!isRunning) {
          start();
        } else if (!isPaused && !player.isJumping) {
          player.vy = -15;
          player.isJumping = true;
        }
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

  global.NeonArcade = global.NeonArcade || {};
  global.NeonArcade.createNeonV1 = createGame;
})(window);
