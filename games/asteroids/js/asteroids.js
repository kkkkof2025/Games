/**
 * Asteroids Game
 */
(function() {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  let gameLoop = null;
  let isPlaying = false;
  let currentVersion = 1;

  let ship = { x: W/2, y: H/2, angle: -Math.PI/2, vx: 0, vy: 0, radius: 15 };
  let bullets = [];
  let asteroids = [];
  let score = 0;
  let lives = 3;
  let shield = 100;

  function init() {
    ship = { x: W/2, y: H/2, angle: -Math.PI/2, vx: 0, vy: 0, radius: 15 };
    bullets = [];
    asteroids = [];
    score = 0;
    lives = 3;
    shield = 100;
    document.getElementById('score').textContent = 0;
    document.getElementById('lives').textContent = 3;
    createAsteroids(5);
  }

  function createAsteroids(count) {
    for (let i = 0; i < count; i++) {
      let x, y;
      do {
        x = Math.random() * W;
        y = Math.random() * H;
      } while (Math.hypot(x - ship.x, y - ship.y) < 100);
      
      asteroids.push({
        x, y,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        radius: 30 + Math.random() * 20,
        vertices: createAsteroidShape()
      });
    }
  }

  function createAsteroidShape() {
    const vertices = [];
    const points = 8 + Math.floor(Math.random() * 5);
    for (let i = 0; i < points; i++) {
      const angle = (i / points) * Math.PI * 2;
      const radius = 0.7 + Math.random() * 0.3;
      vertices.push({ angle, radius });
    }
    return vertices;
  }

  function update() {
    // 移动飞船
    ship.x += ship.vx;
    ship.y += ship.vy;
    ship.vx *= 0.99;
    ship.vy *= 0.99;

    // 穿墙
    if (ship.x < 0) ship.x = W;
    if (ship.x > W) ship.x = 0;
    if (ship.y < 0) ship.y = H;
    if (ship.y > H) ship.y = 0;

    // 移动子弹
    bullets = bullets.filter(b => {
      b.x += b.vx;
      b.y += b.vy;
      return b.x >= 0 && b.x <= W && b.y >= 0 && b.y <= H;
    });

    // 移动小行星
    for (const a of asteroids) {
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < -50) a.x = W + 50;
      if (a.x > W + 50) a.x = -50;
      if (a.y < -50) a.y = H + 50;
      if (a.y > H + 50) a.y = -50;
    }

    // 碰撞检测
    for (const a of asteroids) {
      const dist = Math.hypot(ship.x - a.x, ship.y - a.y);
      if (dist < ship.radius + a.radius) {
        if (currentVersion === 2 && shield > 0) {
          shield -= 20;
          a.x = -100;
        } else {
          lives--;
          document.getElementById('lives').textContent = lives;
          if (lives <= 0) gameOver();
          else {
            ship.x = W/2;
            ship.y = H/2;
            ship.vx = ship.vy = 0;
          }
        }
      }
    }

    // 子弹击中小行星
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      for (let j = asteroids.length - 1; j >= 0; j--) {
        const a = asteroids[j];
        if (Math.hypot(b.x - a.x, b.y - a.y) < a.radius) {
          bullets.splice(i, 1);
          asteroids.splice(j, 1);
          score += 100;
          document.getElementById('score').textContent = score;
          if (a.radius > 25) {
            for (let k = 0; k < 2; k++) {
              asteroids.push({
                x: a.x, y: a.y,
                vx: (Math.random() - 0.5) * 3,
                vy: (Math.random() - 0.5) * 3,
                radius: a.radius * 0.5,
                vertices: createAsteroidShape()
              });
            }
          }
          break;
        }
      }
    }

    // 生成新小行星
    if (asteroids.length < 3) createAsteroids(3);
  }

  function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    // 飞船
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-15, -12);
    ctx.lineTo(-10, 0);
    ctx.lineTo(-15, 12);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // V2护盾
    if (currentVersion === 2 && shield > 0) {
      ctx.strokeStyle = `rgba(0, 200, 255, ${shield/100})`;
      ctx.beginPath();
      ctx.arc(ship.x, ship.y, 25, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 子弹
    ctx.fillStyle = '#fff';
    for (const b of bullets) ctx.fillRect(b.x - 2, b.y - 2, 4, 4);

    // 小行星
    ctx.strokeStyle = '#888';
    ctx.lineWidth = 2;
    for (const a of asteroids) {
      ctx.beginPath();
      a.vertices.forEach((v, i) => {
        const x = a.x + Math.cos(v.angle) * a.radius * v.radius;
        const y = a.y + Math.sin(v.angle) * a.radius * v.radius;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.stroke();
    }
  }

  function gameOver() {
    isPlaying = false;
    cancelAnimationFrame(gameLoop);
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', W/2, H/2);
    ctx.fillText('Score: ' + score, W/2, H/2 + 40);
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
    resetGame();
  };

  const keys = {};
  document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space') {
      e.preventDefault();
      if (isPlaying && bullets.length < 5) {
        bullets.push({
          x: ship.x + Math.cos(ship.angle) * 20,
          y: ship.y + Math.sin(ship.angle) * 20,
          vx: Math.cos(ship.angle) * 8,
          vy: Math.sin(ship.angle) * 8
        });
      }
    }
  });
  document.addEventListener('keyup', (e) => keys[e.code] = false);

  setInterval(() => {
    if (!isPlaying) return;
    if (keys['ArrowUp']) {
      ship.vx += Math.cos(ship.angle) * 0.15;
      ship.vy += Math.sin(ship.angle) * 0.15;
    }
    if (keys['ArrowLeft']) ship.angle -= 0.08;
    if (keys['ArrowRight']) ship.angle += 0.08;
  }, 16);

  init();
  draw();
})();
