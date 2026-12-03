/**
 * Pong Game - V1 双人对战 / V2 人机对战
 */
(function() {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  let gameLoop = null;
  let isPaused = false;
  let currentVersion = 1;

  // 游戏对象
  const paddleWidth = 12;
  const paddleHeight = 100;
  const ballSize = 12;

  let paddle1, paddle2, ball;
  let score1 = 0, score2 = 0;
  let aiSpeed = 4;

  function init() {
    paddle1 = { x: 20, y: H/2 - paddleHeight/2, dy: 0 };
    paddle2 = { x: W - 20 - paddleWidth, y: H/2 - paddleHeight/2, dy: 0 };
    resetBall();
  }

  function resetBall() {
    ball = {
      x: W/2,
      y: H/2,
      dx: (Math.random() > 0.5 ? 1 : -1) * 5,
      dy: (Math.random() - 0.5) * 6,
      speed: 5
    };
  }

  function update() {
    if (isPaused) return;

    // 移动球拍
    paddle1.y += paddle1.dy;
    paddle2.y += paddle2.dy;

    // 边界限制
    paddle1.y = Math.max(0, Math.min(H - paddleHeight, paddle1.y));
    paddle2.y = Math.max(0, Math.min(H - paddleHeight, paddle2.y));

    // AI控制 (V2)
    if (currentVersion === 2 && ball.dx > 0) {
      const targetY = ball.y - paddleHeight/2;
      const diff = targetY - paddle2.y;
      paddle2.y += Math.sign(diff) * Math.min(Math.abs(diff), aiSpeed);
    }

    // 移动球
    ball.x += ball.dx;
    ball.y += ball.dy;

    // 上下边界反弹
    if (ball.y <= 0 || ball.y >= H - ballSize) {
      ball.dy *= -1;
      ball.y = ball.y <= 0 ? 0 : H - ballSize;
    }

    // 球拍碰撞
    if (ball.x <= paddle1.x + paddleWidth && 
        ball.y + ballSize >= paddle1.y && 
        ball.y <= paddle1.y + paddleHeight &&
        ball.dx < 0) {
      ball.dx *= -1.05;
      ball.dy += (ball.y - paddle1.y - paddleHeight/2) * 0.1;
      ball.x = paddle1.x + paddleWidth;
    }

    if (ball.x + ballSize >= paddle2.x && 
        ball.y + ballSize >= paddle2.y && 
        ball.y <= paddle2.y + paddleHeight &&
        ball.dx > 0) {
      ball.dx *= -1.05;
      ball.dy += (ball.y - paddle2.y - paddleHeight/2) * 0.1;
      ball.x = paddle2.x - ballSize;
    }

    // 速度限制
    ball.dx = Math.max(-15, Math.min(15, ball.dx));
    ball.dy = Math.max(-10, Math.min(10, ball.dy));

    // 得分
    if (ball.x < 0) {
      score2++;
      document.getElementById('score2').textContent = score2;
      resetBall();
    }
    if (ball.x > W) {
      score1++;
      document.getElementById('score1').textContent = score1;
      resetBall();
    }
  }

  function draw() {
    // 背景
    ctx.fillStyle = '#0a1628';
    ctx.fillRect(0, 0, W, H);

    // 中线
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(W/2, 0);
    ctx.lineTo(W/2, H);
    ctx.stroke();
    ctx.setLineDash([]);

    // 球拍
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(paddle1.x, paddle1.y, paddleWidth, paddleHeight);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(paddle2.x, paddle2.y, paddleWidth, paddleHeight);

    // 球
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(ball.x + ballSize/2, ball.y + ballSize/2, ballSize/2, 0, Math.PI * 2);
    ctx.fill();
  }

  function gameLoopFn() {
    update();
    draw();
  }

  window.startGame = function() {
    if (gameLoop) return;
    init();
    isPaused = false;
    gameLoop = setInterval(gameLoopFn, 1000/60);
  };

  window.pauseGame = function() {
    isPaused = !isPaused;
  };

  window.resetGame = function() {
    clearInterval(gameLoop);
    gameLoop = null;
    score1 = 0;
    score2 = 0;
    document.getElementById('score1').textContent = '0';
    document.getElementById('score2').textContent = '0';
    init();
    draw();
  };

  window.loadVersion = function(v) {
    currentVersion = v;
    document.querySelectorAll('.version-btn').forEach((btn, i) => {
      btn.classList.toggle('active', i === v - 1);
    });
    if (v === 1) {
      document.getElementById('instructions').textContent = 'V1: 玩家1用W/S键，玩家2用↑/↓键';
      aiSpeed = 0;
    } else {
      document.getElementById('instructions').textContent = 'V2: 用↑/↓键控制，与AI对战';
      aiSpeed = 4;
    }
    resetGame();
  };

  // 键盘控制
  const keys = {};
  document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'KeyW') paddle1.dy = -8;
    if (e.code === 'KeyS') paddle1.dy = 8;
    if (e.code === 'ArrowUp') { paddle2.dy = -8; e.preventDefault(); }
    if (e.code === 'ArrowDown') { paddle2.dy = 8; e.preventDefault(); }
  });

  document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'KeyW' || e.code === 'KeyS') paddle1.dy = 0;
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown') paddle2.dy = 0;
  });

  init();
  draw();
})();
