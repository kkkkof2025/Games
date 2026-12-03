/**
 * Space Invaders Game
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
  let lives = 3;

  // 玩家
  const player = { x: W/2 - 25, y: H - 50, width: 50, height: 20, speed: 5 };
  let bullets = [];
  let aliens = [];
  let alienBullets = [];
  let alienDir = 1;
  let alienSpeed = 1;
  let shields = [];

  function init() {
    player.x = W/2 - 25;
    bullets = [];
    alienBullets = [];
    score = 0;
    lives = 3;
    document.getElementById('score').textContent = 0;
    document.getElementById('lives').textContent = 3;
    createAliens();
    if (currentVersion === 2) createShields();
    else shields = [];
    alienSpeed = currentVersion === 1 ? 1 : 2;
  }

  function createAliens() {
    aliens = [];
    const rows = 4, cols = 8;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        aliens.push({
          x: 60 + c * 55,
          y: 40 + r * 40,
          width: 40,
          height: 25,
          alive: true
        });
      }
    }
  }

  function createShields() {
    shields = [];
    for (let i = 0; i < 4; i++) {
      shields.push({ x: 80 + i * 140, y: H - 120, width: 60, height: 40, health: 3 });
    }
  }

  function update() {
    // 移动外星人
    let moveDown = false;
    for (const alien of aliens) {
      if (!alien.alive) continue;
      if ((alien.x + alien.width > W - 10 && alienDir > 0) || (alien.x < 10 && alienDir < 0)) {
        moveDown = true;
        break;
      }
    }
    if (moveDown) {
      alienDir *= -1;
      for (const alien of aliens) {
        if (alien.alive) alien.y += 20;
      }
    }
    for (const alien of aliens) {
      if (alien.alive) alien.x += alienSpeed * alienDir;
    }

    // 外星人射击
    if (Math.random() < 0.02) {
      const shooters = aliens.filter(a => a.alive);
      if (shooters.length > 0) {
        const shooter = shooters[Math.floor(Math.random() * shooters.length)];
        alienBullets.push({ x: shooter.x + shooter.width/2, y: shooter.y + shooter.height, dy: 4 });
      }
    }

    // 移动子弹
    bullets = bullets.filter(b => {
      b.y -= 8;
      return b.y > 0;
    });
    alienBullets = alienBullets.filter(b => {
      b.y += b.dy;
      return b.y < H;
    });

    // 碰撞检测 - 子弹击中外星人
    for (const bullet of bullets) {
      for (const alien of aliens) {
        if (!alien.alive) continue;
        if (bullet.x > alien.x && bullet.x < alien.x + alien.width &&
            bullet.y > alien.y && bullet.y < alien.y + alien.height) {
          alien.alive = false;
          bullets = bullets.filter(b => b !== bullet);
          score += 10;
          document.getElementById('score').textContent = score;
        }
      }
    }

    // 碰撞检测 - 外星人子弹击中玩家
    for (const bullet of alienBullets) {
      if (bullet.x > player.x && bullet.x < player.x + player.width &&
          bullet.y > player.y && bullet.y < player.y + player.height) {
        lives--;
        document.getElementById('lives').textContent = lives;
        alienBullets = alienBullets.filter(b => b !== bullet);
        if (lives <= 0) gameOver();
      }
    }

    // V2: 护盾
    for (const bullet of [...bullets, ...alienBullets]) {
      for (const shield of shields) {
        if (bullet.x > shield.x && bullet.x < shield.x + shield.width &&
            bullet.y > shield.y && bullet.y < shield.y + shield.height) {
          shield.health--;
          bullets = bullets.filter(b => b !== bullet);
          alienBullets = alienBullets.filter(b => b !== bullet);
        }
      }
    }
    shields = shields.filter(s => s.health > 0);

    // 检查胜利
    if (aliens.every(a => !a.alive)) {
      score += 100;
      createAliens();
      alienSpeed += 0.5;
    }
  }

  function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    // 玩家
    ctx.fillStyle = '#0f0';
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // 外星人
    ctx.fillStyle = '#f0f';
    for (const alien of aliens) {
      if (alien.alive) {
        ctx.fillRect(alien.x, alien.y, alien.width, alien.height);
        // 眼睛
        ctx.fillStyle = '#000';
        ctx.fillRect(alien.x + 8, alien.y + 8, 6, 6);
        ctx.fillRect(alien.x + 26, alien.y + 8, 6, 6);
        ctx.fillStyle = '#f0f';
      }
    }

    // 子弹
    ctx.fillStyle = '#ff0';
    for (const b of bullets) ctx.fillRect(b.x - 2, b.y, 4, 12);
    ctx.fillStyle = '#f00';
    for (const b of alienBullets) ctx.fillRect(b.x - 2, b.y, 4, 12);

    // 护盾
    ctx.fillStyle = '#0ff';
    for (const s of shields) ctx.fillRect(s.x, s.y, s.width, s.height);
  }

  function gameOver() {
    isPlaying = false;
    cancelAnimationFrame(gameLoop);
    const best = localStorage.getItem('best-invaders') || 0;
    if (score > best) localStorage.setItem('best-invaders', score);
    document.getElementById('best').textContent = Math.max(score, best);
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f00';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', W/2, H/2);
    ctx.fillStyle = '#0f0';
    ctx.font = '20px monospace';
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
    const best = localStorage.getItem('best-invaders') || 0;
    document.getElementById('best').textContent = best;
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
      if (isPlaying && bullets.length < 3) {
        bullets.push({ x: player.x + player.width/2, y: player.y });
      }
    }
  });
  document.addEventListener('keyup', (e) => keys[e.code] = false);

  setInterval(() => {
    if (!isPlaying) return;
    if (keys['ArrowLeft'] && player.x > 0) player.x -= player.speed;
    if (keys['ArrowRight'] && player.x < W - player.width) player.x += player.speed;
  }, 16);

  init();
  draw();
})();
