/**
 * Flappy Bird Game
 */
(function() {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  let gameLoop = null;
  let isPlaying = false;
  let currentVersion = 1;
  let score = 0;
  let best = localStorage.getItem('best-flappy') || 0;
  document.getElementById('best').textContent = best;

  // 游戏对象
  const bird = { x: 80, y: H/2, vy: 0, size: 24 };
  const gravity = 0.4;
  const jumpForce = -8;
  const pipeWidth = 60;
  const pipeGap = 160;
  let pipes = [];
  let pipeSpeed = 3;
  let frameCount = 0;

  const colors = {
    day: { sky: '#87CEEB', ground: '#8B4513', pipe: '#228B22', bird: '#FFD700' },
    night: { sky: '#1a1a2e', ground: '#16213e', pipe: '#0f3460', bird: '#e94560' }
  };

  function getColors() {
    return currentVersion === 1 ? colors.day : colors.night;
  }

  function init() {
    bird.y = H/2;
    bird.vy = 0;
    pipes = [];
    score = 0;
    frameCount = 0;
    document.getElementById('score').textContent = 0;
  }

  function addPipe() {
    const gapY = 100 + Math.random() * (H - 250);
    pipes.push({
      x: W,
      gapY: gapY,
      passed: false
    });
  }

  function update() {
    // 重力
    bird.vy += gravity;
    bird.y += bird.vy;

    // 边界
    if (bird.y < 0) bird.y = 0;
    if (bird.y > H - bird.size) {
      gameOver();
      return;
    }

    // 管道
    frameCount++;
    if (frameCount % 100 === 0) addPipe();

    for (let i = pipes.length - 1; i >= 0; i--) {
      pipes[i].x -= pipeSpeed;

      // 碰撞检测
      if (bird.x + bird.size > pipes[i].x && bird.x < pipes[i].x + pipeWidth) {
        if (bird.y < pipes[i].gapY || bird.y + bird.size > pipes[i].gapY + pipeGap) {
          gameOver();
          return;
        }
      }

      // 得分
      if (!pipes[i].passed && pipes[i].x + pipeWidth < bird.x) {
        pipes[i].passed = true;
        score++;
        document.getElementById('score').textContent = score;
      }

      // 移除屏幕外的管道
      if (pipes[i].x < -pipeWidth) pipes.splice(i, 1);
    }
  }

  function draw() {
    const c = getColors();

    // 背景
    ctx.fillStyle = c.sky;
    ctx.fillRect(0, 0, W, H);

    // 管道
    ctx.fillStyle = c.pipe;
    for (const pipe of pipes) {
      ctx.fillRect(pipe.x, 0, pipeWidth, pipe.gapY);
      ctx.fillRect(pipe.x, pipe.gapY + pipeGap, pipeWidth, H - pipe.gapY - pipeGap);
    }

    // 鸟
    ctx.fillStyle = c.bird;
    ctx.beginPath();
    ctx.arc(bird.x + bird.size/2, bird.y + bird.size/2, bird.size/2, 0, Math.PI * 2);
    ctx.fill();

    // 眼睛
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(bird.x + bird.size * 0.65, bird.y + bird.size * 0.35, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function jump() {
    if (!isPlaying) return;
    bird.vy = jumpForce;
  }

  function gameOver() {
    isPlaying = false;
    cancelAnimationFrame(gameLoop);
    if (score > best) {
      best = score;
      localStorage.setItem('best-flappy', best);
      document.getElementById('best').textContent = best;
    }
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.font = '32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', W/2, H/2);
    ctx.font = '20px sans-serif';
    ctx.fillText('得分: ' + score, W/2, H/2 + 40);
  }

  function gameLoopFn() {
    update();
    draw();
    if (isPlaying) gameLoop = requestAnimationFrame(gameLoopFn);
  }

  window.startGame = function() {
    if (isPlaying) return;
    init();
    isPlaying = true;
    gameLoopFn();
  };

  window.resetGame = function() {
    isPlaying = false;
    cancelAnimationFrame(gameLoop);
    init();
    draw();
  };

  window.loadVersion = function(v) {
    currentVersion = v;
    document.querySelectorAll('.version-btn').forEach((btn, i) => btn.classList.toggle('active', i === v - 1));
    best = localStorage.getItem('best-flappy-v' + v) || 0;
    document.getElementById('best').textContent = best;
    resetGame();
  };

  // 控制
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); jump(); }
  });
  canvas.addEventListener('click', jump);

  init();
  draw();
})();
