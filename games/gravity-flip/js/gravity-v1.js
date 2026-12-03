/**
 * Gravity V1 - Classic Mode
 * 经典重力翻转：控制方块，空格翻转重力方向，躲避障碍，收集星星
 */
(function createGravityV1(global) {
  const PLAYER_SIZE = 30;
  const STAR_SIZE = 20;
  const OBSTACLE_SIZE = 40;
  const GRAVITY = 0.5;
  const JUMP_FORCE = 12;
  const MOVE_SPEED = 5;
  const COLORS = {
    bg: '#0a1628',
    grid: '#132238',
    player: '#22c55e',
    playerOutline: '#16a34a',
    star: '#fbbf24',
    starGlow: 'rgba(251, 191, 36, 0.3)',
    obstacle: '#64748b',
    obstacleOutline: '#475569',
    text: '#e2e8f0',
    ceiling: '#ef4444',
    floor: '#3b82f6'
  };

  function createGame() {
    let canvas, ctx;
    let width, height;
    let player, stars, obstacles;
    let score, level, lives, speedMultiplier;
    let gameLoop, isRunning, isPaused;
    let setHud, setStatus;
    let gravityDirection; // 1 = down, -1 = up
    let animationFrame;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;

      width = canvas.width;
      height = canvas.height;

      reset();
      draw();
      setStatus('按"开始"开始游戏');
    }

    function reset() {
      player = {
        x: width / 4,
        y: height / 2,
        vx: 0,
        vy: 0,
        width: PLAYER_SIZE,
        height: PLAYER_SIZE,
        onGround: false
      };
      gravityDirection = 1; // 初始向下
      stars = [];
      obstacles = [];
      score = 0;
      level = 1;
      lives = 3;
      speedMultiplier = 1;
      isRunning = false;
      isPaused = false;
      generateObstacles();
      generateStars();
      updateHud();
    }

    function generateObstacles() {
      obstacles = [];
      const count = level + 2;
      for (let i = 0; i < count; i++) {
        obstacles.push({
          x: 200 + Math.random() * (width - 300),
          y: Math.random() * (height - 100) + 50,
          width: OBSTACLE_SIZE + Math.random() * 20,
          height: OBSTACLE_SIZE + Math.random() * 20
        });
      }
    }

    function generateStars() {
      stars = [];
      const count = level + 2;
      for (let i = 0; i < count; i++) {
        let star;
        let attempts = 0;
        do {
          star = {
            x: 100 + Math.random() * (width - 200),
            y: 50 + Math.random() * (height - 100),
            collected: false,
            pulsePhase: Math.random() * Math.PI * 2
          };
          attempts++;
        } while (
          attempts < 50 &&
          (obstacles.some(o => isColliding(star, o, STAR_SIZE)) ||
          stars.some(s => Math.hypot(s.x - star.x, s.y - star.y) < 50))
        );
        stars.push(star);
      }
    }

    function isColliding(a, b, sizeA) {
      return a.x < b.x + b.width &&
             a.x + sizeA > b.x &&
             a.y < b.y + b.height &&
             a.y + sizeA > b.y;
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

      // 网格
      ctx.strokeStyle = COLORS.grid;
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 顶部和底部边界（根据重力方向变色）
      ctx.fillStyle = gravityDirection === 1 ? COLORS.ceiling : COLORS.floor;
      ctx.fillRect(0, 0, width, 5);
      ctx.fillStyle = gravityDirection === 1 ? COLORS.floor : COLORS.ceiling;
      ctx.fillRect(0, height - 5, width, 5);

      // 障碍物
      obstacles.forEach(obs => {
        ctx.fillStyle = COLORS.obstacle;
        ctx.strokeStyle = COLORS.obstacleOutline;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 8);
        ctx.fill();
        ctx.stroke();
      });

      // 星星（带脉冲效果）
      const time = Date.now() / 1000;
      stars.forEach(star => {
        if (star.collected) return;
        const pulse = Math.sin(time * 3 + star.pulsePhase) * 0.3 + 1;
        const size = STAR_SIZE * pulse;

        // 发光效果
        ctx.fillStyle = COLORS.starGlow;
        ctx.beginPath();
        ctx.arc(star.x, star.y, size * 1.5, 0, Math.PI * 2);
        ctx.fill();

        // 星星本体
        ctx.fillStyle = COLORS.star;
        drawStar(star.x, star.y, size);
      });

      // 玩家
      ctx.fillStyle = COLORS.player;
      ctx.strokeStyle = COLORS.playerOutline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(
        player.x - player.width / 2,
        player.y - player.height / 2,
        player.width,
        player.height,
        6
      );
      ctx.fill();
      ctx.stroke();

      // 玩家眼睛（指示重力方向）
      ctx.fillStyle = COLORS.playerOutline;
      const eyeY = player.y + gravityDirection * 5;
      ctx.beginPath();
      ctx.arc(player.x - 6, eyeY, 4, 0, Math.PI * 2);
      ctx.arc(player.x + 6, eyeY, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawStar(cx, cy, size) {
      const spikes = 5;
      const outerRadius = size;
      const innerRadius = size / 2;

      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const radius = i % 2 === 0 ? outerRadius : innerRadius;
        const angle = (i * Math.PI) / spikes - Math.PI / 2;
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
      ctx.fill();
    }

    function update() {
      if (!isRunning || isPaused) return;

      // 应用重力
      player.vy += GRAVITY * gravityDirection * speedMultiplier;

      // 应用水平移动
      player.x += player.vx * speedMultiplier;
      player.y += player.vy * speedMultiplier;

      // 边界检测
      if (player.x < player.width / 2) {
        player.x = player.width / 2;
      }
      if (player.x > width - player.width / 2) {
        player.x = width - player.width / 2;
      }

      // 地面/天花板检测
      if (gravityDirection === 1) {
        if (player.y >= height - player.height / 2 - 5) {
          player.y = height - player.height / 2 - 5;
          player.vy = 0;
          player.onGround = true;
        } else {
          player.onGround = false;
        }
        if (player.y <= player.height / 2 + 5) {
          hitObstacle();
          return;
        }
      } else {
        if (player.y <= player.height / 2 + 5) {
          player.y = player.height / 2 + 5;
          player.vy = 0;
          player.onGround = true;
        } else {
          player.onGround = false;
        }
        if (player.y >= height - player.height / 2 - 5) {
          hitObstacle();
          return;
        }
      }

      // 障碍物碰撞检测
      for (const obs of obstacles) {
        if (isColliding(
          { x: player.x - player.width / 2, y: player.y - player.height / 2, width: player.width, height: player.height },
          obs
        )) {
          hitObstacle();
          return;
        }
      }

      // 星星收集
      stars.forEach(star => {
        if (star.collected) return;
        const dist = Math.hypot(player.x - star.x, player.y - star.y);
        if (dist < player.width / 2 + STAR_SIZE) {
          star.collected = true;
          score += 10;
          updateHud();
        }
      });

      // 检查是否收集完所有星星
      if (stars.every(s => s.collected)) {
        levelUp();
      }

      draw();
      animationFrame = requestAnimationFrame(update);
    }

    function hitObstacle() {
      lives--;
      updateHud();

      if (lives <= 0) {
        gameOver();
      } else {
        // 重置玩家位置
        player.x = width / 4;
        player.y = height / 2;
        player.vx = 0;
        player.vy = 0;
        gravityDirection = 1;
        setStatus('剩余生命: ' + lives);
        draw();
      }
    }

    function levelUp() {
      level++;
      speedMultiplier += 0.1;
      generateObstacles();
      generateStars();
      updateHud();
      setStatus('关卡 ' + level + ' - 加速中...');
    }

    function gameOver() {
      isRunning = false;
      cancelAnimationFrame(animationFrame);
      setStatus('游戏结束！得分：' + score);

      // 保存最高分
      const best = parseInt(localStorage.getItem('best-gravity-v1') || '0', 10);
      if (score > best) {
        localStorage.setItem('best-gravity-v1', String(score));
        setStatus('新纪录！得分：' + score);
      }

      updateHud();
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      updateHud();
      setStatus('游戏中 - 空格键翻转重力');
      animationFrame = requestAnimationFrame(update);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      if (isPaused) {
        cancelAnimationFrame(animationFrame);
        setStatus('已暂停');
      } else {
        setStatus('游戏中 - 空格键翻转重力');
        animationFrame = requestAnimationFrame(update);
      }
      updateHud();
    }

    function restart() {
      cancelAnimationFrame(animationFrame);
      reset();
      draw();
      setStatus('按"开始"开始游戏');
    }

    function destroy() {
      cancelAnimationFrame(animationFrame);
      document.removeEventListener('keydown', handleKey);
    }

    function handleKey(e) {
      // 方向键/WASD控制
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        player.vx = -MOVE_SPEED;
        e.preventDefault();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        player.vx = MOVE_SPEED;
        e.preventDefault();
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (player.onGround) {
          player.vy = -JUMP_FORCE * gravityDirection;
          player.onGround = false;
        }
        e.preventDefault();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        // 下键可以快速下落
        player.vy += GRAVITY * 2 * gravityDirection;
        e.preventDefault();
      }

      // 空格键翻转重力
      if (e.code === 'Space') {
        flipGravity();
        e.preventDefault();
      }
    }

    function flipGravity() {
      if (!isRunning || isPaused) return;
      gravityDirection *= -1;
      player.vy = 0; // 重置垂直速度
      setStatus('重力翻转！');
    }

    function handleKeyUp(e) {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowRight' || e.code === 'KeyD') {
        player.vx = 0;
      }
    }

    document.addEventListener('keydown', handleKey);
    document.addEventListener('keyup', handleKeyUp);

    return {
      mount,
      start,
      togglePause,
      restart,
      destroy
    };
  }

  global.GravityArcade = global.GravityArcade || {};
  global.GravityArcade.createGravityV1 = createGame;
})(window);
