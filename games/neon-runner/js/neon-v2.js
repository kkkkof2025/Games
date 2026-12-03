/**
 * Neon Runner V2 - Multi Track
 * 多轨道霓虹跑酷：3条轨道，左右切换，跳跃躲避
 */
(function createNeonV2(global) {
  const COLORS = {
    bg: '#0a0a1a',
    track: '#1a1a3a',
    player: '#00ffff',
    obstacle: '#ff00ff',
    energy: '#ffff00',
    boost: '#00ff00',
    text: '#ffffff',
    neon1: '#ff00ff',
    neon2: '#00ffff',
    neon3: '#ffff00'
  };

  function createGame() {
    let canvas, ctx;
    let width, height;
    let player, obstacles, energies, boosts, particles;
    let score, speed, level, trackHeight;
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
      trackHeight = height / 3;

      reset();
      draw();
      setStatus('按"开始"开始游戏');
    }

    function reset() {
      player = {
        track: 1, // 0, 1, 2 (上中下)
        x: 100,
        width: 30,
        height: 40,
        jumping: false,
        jumpY: 0,
        vy: 0
      };
      obstacles = [];
      energies = [];
      boosts = [];
      particles = [];
      score = 0;
      speed = 6;
      level = 1;
      frameCount = 0;
      isRunning = false;
      isPaused = false;
      updateHud();
    }

    function getTrackY(track) {
      return track * trackHeight + trackHeight / 2;
    }

    function updateHud() {
      const best = parseInt(localStorage.getItem('best-neon-v2') || '0');
      setHud({ score, lives: best, level: Math.floor(speed), state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲' });
    }

    function spawnObstacle() {
      const track = Math.floor(Math.random() * 3);
      const isDouble = Math.random() > 0.7;
      obstacles.push({
        track,
        x: width,
        width: 30,
        height: 50,
        isDouble
      });
      if (isDouble) {
        obstacles.push({
          track: (track + 1) % 3,
          x: width,
          width: 30,
          height: 50,
          isDouble: false
        });
      }
    }

    function spawnEnergy() {
      energies.push({
        track: Math.floor(Math.random() * 3),
        x: width,
        size: 15,
        collected: false
      });
    }

    function spawnBoost() {
      boosts.push({
        track: Math.floor(Math.random() * 3),
        x: width,
        size: 20,
        collected: false
      });
    }

    function addParticle(x, y, color) {
      for (let i = 0; i < 8; i++) {
        particles.push({
          x, y,
          vx: (Math.random() - 0.5) * 8,
          vy: (Math.random() - 0.5) * 8,
          life: 25,
          color
        });
      }
    }

    function draw() {
      // 背景
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 轨道
      for (let i = 0; i < 3; i++) {
        const y = i * trackHeight;
        ctx.fillStyle = COLORS.track;
        ctx.fillRect(0, y, width, trackHeight);
        
        // 轨道分隔线
        ctx.strokeStyle = COLORS.neon1;
        ctx.lineWidth = 2;
        ctx.shadowColor = COLORS.neon1;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // 能量块
      energies.forEach(e => {
        if (!e.collected) {
          const y = getTrackY(e.track);
          ctx.fillStyle = COLORS.energy;
          ctx.shadowColor = COLORS.energy;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(e.x, y, e.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      // 加速道具
      boosts.forEach(b => {
        if (!b.collected) {
          const y = getTrackY(b.track);
          ctx.fillStyle = COLORS.boost;
          ctx.shadowColor = COLORS.boost;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(b.x, y - b.size);
          ctx.lineTo(b.x + b.size, y);
          ctx.lineTo(b.x, y + b.size);
          ctx.lineTo(b.x - b.size, y);
          ctx.closePath();
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      // 障碍物
      obstacles.forEach(o => {
        const y = getTrackY(o.track);
        ctx.fillStyle = COLORS.obstacle;
        ctx.shadowColor = COLORS.obstacle;
        ctx.shadowBlur = 15;
        ctx.fillRect(o.x - o.width / 2, y - o.height / 2, o.width, o.height);
        ctx.shadowBlur = 0;
      });

      // 玩家
      const playerY = getTrackY(player.track) - player.jumpY;
      ctx.fillStyle = COLORS.player;
      ctx.shadowColor = COLORS.player;
      ctx.shadowBlur = 20;
      ctx.fillRect(player.x - player.width / 2, playerY - player.height / 2, player.width, player.height);
      ctx.shadowBlur = 0;

      // 粒子
      particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / 25;
        ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
      });
      ctx.globalAlpha = 1;

      // 分数
      ctx.fillStyle = COLORS.text;
      ctx.font = 'bold 24px Chakra Petch';
      ctx.textAlign = 'left';
      ctx.fillText('分数: ' + score, 20, 40);
      
      // 轨道指示
      ctx.font = '16px Barlow';
      ctx.fillText('轨道: ' + (player.track + 1), 20, 70);
    }

    function update() {
      frameCount++;

      // 跳跃物理
      if (player.jumping) {
        player.vy -= 1;
        player.jumpY += player.vy;
        if (player.jumpY <= 0) {
          player.jumpY = 0;
          player.jumping = false;
          player.vy = 0;
        }
      }

      // 生成
      if (frameCount % Math.floor(50 / (speed / 6)) === 0) {
        spawnObstacle();
      }
      if (frameCount % 80 === 0) {
        spawnEnergy();
      }
      if (frameCount % 200 === 0) {
        spawnBoost();
      }

      // 更新障碍物
      obstacles.forEach(o => o.x -= speed);
      obstacles = obstacles.filter(o => o.x + o.width > 0);

      // 更新能量
      energies.forEach(e => e.x -= speed);
      energies = energies.filter(e => e.x + e.size > 0 && !e.collected);

      // 更新加速
      boosts.forEach(b => b.x -= speed);
      boosts = boosts.filter(b => b.x + b.size > 0 && !b.collected);

      // 更新粒子
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
      });
      particles = particles.filter(p => p.life > 0);

      const playerY = getTrackY(player.track) - player.jumpY;

      // 碰撞检测 - 障碍物
      for (const o of obstacles) {
        const oY = getTrackY(o.track);
        if (o.track === player.track &&
            Math.abs(player.x - o.x) < (player.width + o.width) / 2 &&
            Math.abs(playerY - oY) < (player.height + o.height) / 2) {
          gameOver();
          return;
        }
        if (o.x + o.width / 2 < player.x - player.width / 2 && !o.passed) {
          o.passed = true;
          score += 10;
        }
      }

      // 碰撞检测 - 能量
      for (const e of energies) {
        if (!e.collected && e.track === player.track) {
          const eY = getTrackY(e.track);
          if (Math.abs(player.x - e.x) < player.width / 2 + e.size &&
              Math.abs(playerY - eY) < player.height / 2 + e.size) {
            e.collected = true;
            score += 50;
            addParticle(e.x, eY, COLORS.energy);
          }
        }
      }

      // 碰撞检测 - 加速
      for (const b of boosts) {
        if (!b.collected && b.track === player.track) {
          const bY = getTrackY(b.track);
          if (Math.abs(player.x - b.x) < player.width / 2 + b.size &&
              Math.abs(playerY - bY) < player.height / 2 + b.size) {
            b.collected = true;
            speed = Math.min(15, speed + 1);
            addParticle(b.x, bY, COLORS.boost);
          }
        }
      }

      // 速度递增
      if (frameCount % 400 === 0) {
        speed = Math.min(15, speed + 0.3);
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
      
      const best = parseInt(localStorage.getItem('best-neon-v2') || '0');
      if (score > best) {
        localStorage.setItem('best-neon-v2', score);
      }
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      updateHud();
      setStatus('游戏中 - 左右切换轨道，空格跳跃');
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
        setStatus('游戏中 - 左右切换轨道，空格跳跃');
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
      if (!isRunning || isPaused) return;
      
      if (e.code === 'Space') {
        e.preventDefault();
        if (!player.jumping) {
          player.jumping = true;
          player.vy = 12;
        }
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (player.track > 0) player.track--;
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        if (player.track < 2) player.track++;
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
  global.NeonArcade.createNeonV2 = createGame;
})(window);
