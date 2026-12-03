/**
 * Gravity V2 - Multi Obstacle Mode
 * 多障碍版：增加移动障碍物、加速带和多星星连击系统
 */
(function createGravityV2(global) {
  const PLAYER_SIZE = 30;
  const STAR_SIZE = 20;
  const OBSTACLE_SIZE = 40;
  const GRAVITY = 0.5;
  const JUMP_FORCE = 12;
  const MOVE_SPEED = 5;
  const COLORS = {
    bg: '#0f172a',
    grid: '#1e293b',
    player: '#8b5cf6',
    playerOutline: '#a78bfa',
    star: '#f59e0b',
    starGlow: 'rgba(245, 158, 11, 0.3)',
    obstacle: '#64748b',
    obstacleOutline: '#475569',
    movingObstacle: '#ef4444',
    movingObstacleOutline: '#dc2626',
    speedBoost: '#06b6d4',
    speedBoostGlow: 'rgba(6, 182, 212, 0.4)',
    text: '#e2e8f0',
    ceiling: '#ef4444',
    floor: '#3b82f6',
    combo: '#fbbf24'
  };

  function createGame() {
    let canvas, ctx;
    let width, height;
    let player, stars, obstacles, movingObstacles, speedBoosts;
    let score, level, lives, speedMultiplier;
    let gameLoop, isRunning, isPaused;
    let setHud, setStatus;
    let gravityDirection;
    let animationFrame;
    let comboCount, comboTimer, lastStarTime;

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
        onGround: false,
        speedBoostActive: false
      };
      gravityDirection = 1;
      stars = [];
      obstacles = [];
      movingObstacles = [];
      speedBoosts = [];
      score = 0;
      level = 1;
      lives = 3;
      speedMultiplier = 1;
      comboCount = 0;
      comboTimer = 0;
      lastStarTime = 0;
      isRunning = false;
      isPaused = false;

      generateLevel();
      updateHud();
    }

    function generateLevel() {
      generateObstacles();
      generateMovingObstacles();
      generateSpeedBoosts();
      generateStars();
    }

    function generateObstacles() {
      obstacles = [];
      const count = level + 1;
      for (let i = 0; i < count; i++) {
        obstacles.push({
          x: 200 + Math.random() * (width - 400),
          y: 80 + Math.random() * (height - 160),
          width: OBSTACLE_SIZE + Math.random() * 30,
          height: OBSTACLE_SIZE + Math.random() * 30
        });
      }
    }

    function generateMovingObstacles() {
      movingObstacles = [];
      const count = Math.floor(level / 2) + 1;
      for (let i = 0; i < count; i++) {
        movingObstacles.push({
          x: 200 + Math.random() * (width - 300),
          y: 80 + Math.random() * (height - 160),
          width: 35,
          height: 35,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          direction: Math.random() * Math.PI * 2
        });
      }
    }

    function generateSpeedBoosts() {
      speedBoosts = [];
      const count = Math.min(level, 3);
      for (let i = 0; i < count; i++) {
        speedBoosts.push({
          x: 150 + Math.random() * (width - 300),
          y: 80 + Math.random() * (height - 160),
          width: 60,
          height: 20,
          active: true,
          pulsePhase: Math.random() * Math.PI * 2
        });
      }
    }

    function generateStars() {
      stars = [];
      const count = level + 3;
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
          (obstacles.some(o => isColliding({ x: star.x - STAR_SIZE, y: star.y - STAR_SIZE, width: STAR_SIZE * 2, height: STAR_SIZE * 2 }, o)) ||
          movingObstacles.some(o => isColliding({ x: star.x - STAR_SIZE, y: star.y - STAR_SIZE, width: STAR_SIZE * 2, height: STAR_SIZE * 2 }, o)) ||
          stars.some(s => Math.hypot(s.x - star.x, s.y - star.y) < 60))
        );
        stars.push(star);
      }
    }

    function isColliding(a, b) {
      return a.x < b.x + b.width &&
             a.x + a.width > b.x &&
             a.y < b.y + b.height &&
             a.y + a.height > b.y;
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

      // 顶部和底部边界
      ctx.fillStyle = gravityDirection === 1 ? COLORS.ceiling : COLORS.floor;
      ctx.fillRect(0, 0, width, 5);
      ctx.fillStyle = gravityDirection === 1 ? COLORS.floor : COLORS.ceiling;
      ctx.fillRect(0, height - 5, width, 5);

      // 加速带
      const time = Date.now() / 1000;
      speedBoosts.forEach(boost => {
        if (!boost.active) return;
        const pulse = Math.sin(time * 4 + boost.pulsePhase) * 0.3 + 1;

        // 发光效果
        ctx.fillStyle = COLORS.speedBoostGlow;
        ctx.fillRect(
          boost.x - 10,
          boost.y - 10,
          boost.width + 20,
          boost.height + 20
        );

        // 加速带本体
        ctx.fillStyle = COLORS.speedBoost;
        ctx.globalAlpha = 0.7 * pulse;
        ctx.fillRect(boost.x, boost.y, boost.width, boost.height);
        ctx.globalAlpha = 1;

        // 箭头指示
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('>>>', boost.x + boost.width / 2, boost.y + boost.height / 2 + 4);
      });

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

      // 移动障碍物
      movingObstacles.forEach(obs => {
        ctx.fillStyle = COLORS.movingObstacle;
        ctx.strokeStyle = COLORS.movingObstacleOutline;
        ctx.lineWidth = 2;

        // 发光效果
        ctx.shadowColor = COLORS.movingObstacle;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 6);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
      });

      // 星星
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

        // 连击计数显示
        if (comboCount > 1) {
          ctx.fillStyle = COLORS.combo;
          ctx.font = 'bold 14px Chakra Petch';
          ctx.textAlign = 'center';
          ctx.fillText('x' + comboCount, star.x, star.y - 25);
        }
      });

      // 玩家
      ctx.fillStyle = player.speedBoostActive ? COLORS.speedBoost : COLORS.player;
      ctx.strokeStyle = COLORS.playerOutline;
      ctx.lineWidth = 3;

      if (player.speedBoostActive) {
        ctx.shadowColor = COLORS.speedBoost;
        ctx.shadowBlur = 15;
      }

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
      ctx.shadowBlur = 0;

      // 玩家眼睛（指示重力方向）
      ctx.fillStyle = COLORS.playerOutline;
      const eyeY = player.y + gravityDirection * 5;
      ctx.beginPath();
      ctx.arc(player.x - 6, eyeY, 4, 0, Math.PI * 2);
      ctx.arc(player.x + 6, eyeY, 4, 0, Math.PI * 2);
      ctx.fill();

      // 连击条
      if (comboCount > 0 && comboTimer > 0) {
        const comboProgress = Math.min(comboTimer / 2000, 1);
        ctx.fillStyle = COLORS.combo;
        ctx.globalAlpha = comboProgress;
        ctx.fillRect(10, height - 15, (width - 20) * comboProgress, 5);
        ctx.globalAlpha = 1;
      }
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

      const dt = 1 / 60;

      // 更新连击计时器
      if (comboTimer > 0) {
        comboTimer -= dt * 1000;
        if (comboTimer <= 0) {
          comboCount = 0;
        }
      }

      // 更新移动障碍物
      movingObstacles.forEach(obs => {
        obs.x += obs.vx;
        obs.y += obs.vy;

        // 边界反弹
        if (obs.x <= 0 || obs.x + obs.width >= width) {
          obs.vx *= -1;
        }
        if (obs.y <= 50 || obs.y + obs.height >= height - 50) {
          obs.vy *= -1;
        }

        obs.x = Math.max(0, Math.min(width - obs.width, obs.x));
        obs.y = Math.max(50, Math.min(height - 50 - obs.height, obs.y));
      });

      // 应用重力
      player.vy += GRAVITY * gravityDirection * speedMultiplier;

      // 应用水平移动
      const currentSpeed = player.speedBoostActive ? MOVE_SPEED * 1.5 : MOVE_SPEED;
      player.x += player.vx * speedMultiplier;
      player.y += player.vy * speedMultiplier;

      // 边界检测
      player.x = Math.max(player.width / 2, Math.min(width - player.width / 2, player.x));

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

      // 玩家碰撞盒
      const playerBox = {
        x: player.x - player.width / 2,
        y: player.y - player.height / 2,
        width: player.width,
        height: player.height
      };

      // 障碍物碰撞检测
      for (const obs of obstacles) {
        if (isColliding(playerBox, obs)) {
          hitObstacle();
          return;
        }
      }

      // 移动障碍物碰撞检测
      for (const obs of movingObstacles) {
        if (isColliding(playerBox, obs)) {
          hitObstacle();
          return;
        }
      }

      // 加速带检测
      speedBoosts.forEach(boost => {
        if (boost.active && isColliding(playerBox, boost)) {
          boost.active = false;
          player.speedBoostActive = true;
          speedMultiplier = 1.5;
          setTimeout(() => {
            player.speedBoostActive = false;
            speedMultiplier = 1;
          }, 3000);
        }
      });

      // 星星收集
      const now = Date.now();
      stars.forEach(star => {
        if (star.collected) return;
        const dist = Math.hypot(player.x - star.x, player.y - star.y);
        if (dist < player.width / 2 + STAR_SIZE) {
          star.collected = true;

          // 连击系统
          if (now - lastStarTime < 2000) {
            comboCount++;
            comboTimer = 2000;
          } else {
            comboCount = 1;
            comboTimer = 2000;
          }
          lastStarTime = now;

          // 分数计算（包含连击加成）
          const comboBonus = Math.floor(comboCount / 2);
          score += 10 + comboBonus * 5;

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
      comboCount = 0;
      comboTimer = 0;
      updateHud();

      if (lives <= 0) {
        gameOver();
      } else {
        player.x = width / 4;
        player.y = height / 2;
        player.vx = 0;
        player.vy = 0;
        player.speedBoostActive = false;
        speedMultiplier = 1;
        gravityDirection = 1;
        setStatus('剩余生命: ' + lives);
        draw();
      }
    }

    function levelUp() {
      level++;
      speedMultiplier = 1;
      player.speedBoostActive = false;
      generateLevel();
      updateHud();
      setStatus('关卡 ' + level + ' - 新的挑战！');
    }

    function gameOver() {
      isRunning = false;
      cancelAnimationFrame(animationFrame);
      setStatus('游戏结束！得分：' + score);

      const best = parseInt(localStorage.getItem('best-gravity-v2') || '0', 10);
      if (score > best) {
        localStorage.setItem('best-gravity-v2', String(score));
        setStatus('新纪录！得分：' + score);
      }

      updateHud();
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      updateHud();
      setStatus('游戏中 - 注意移动障碍物！');
      animationFrame = requestAnimationFrame(update);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      if (isPaused) {
        cancelAnimationFrame(animationFrame);
        setStatus('已暂停');
      } else {
        setStatus('游戏中 - 注意移动障碍物！');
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
      document.removeEventListener('keyup', handleKeyUp);
    }

    function handleKey(e) {
      if (!isRunning || isPaused) return;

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
        player.vy += GRAVITY * 3 * gravityDirection;
        e.preventDefault();
      } else if (e.code === 'Space') {
        flipGravity();
        e.preventDefault();
      }
    }

    function handleKeyUp(e) {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowRight' || e.code === 'KeyD') {
        player.vx = 0;
      }
    }

    function flipGravity() {
      if (!isRunning || isPaused) return;
      gravityDirection *= -1;
      player.vy = 0;
      setStatus('重力翻转！');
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
  global.GravityArcade.createGravityV2 = createGame;
})(window);
