/**
 * Joust - Knight Battle Game
 * Canvas: 700x500, id="gameCanvas"
 * V1: Two-player battle | V2: Single vs AI (15 waves)
 */

(function() {
  'use strict';

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = 700;
  canvas.height = 500;

  // ── Constants ──────────────────────────────────────────────────
  const GRAVITY = 0.25;
  const FLAP_FORCE = -5.5;
  const MAX_VY = 8;
  const GROUND_Y = 460;
  const CEILING_Y = 20;
  const KNIGHT_W = 30, KNIGHT_H = 24;

  const GAME_DURATION = 5 * 60; // 5 minutes in seconds
  const SCORE_TO_WIN = 10;

  // ── Game State ──────────────────────────────────────────────────
  let mode = 'menu';   // menu | v1 | v2 | gameover
  let subMode = null;  // v1 battle | v2 wave

  let state = 'waiting'; // waiting | playing | ended
  let timeLeft = GAME_DURATION;
  let timerInterval = null;

  let scores = { p1: 0, p2: 0 };
  let bestV1 = parseInt(localStorage.getItem('best-joust-v1') || '0');
  let bestV2 = parseInt(localStorage.getItem('best-joust-v2') || '0');

  // V2 specific
  let lives = 3;
  let wave = 1;
  let waveMessage = '';
  let waveTimer = 0;

  // ── Knights ────────────────────────────────────────────────────
  const knight1 = {
    x: 150, y: 200, vx: 0, vy: 0,
    color: '#4a9eff', wingPhase: 0,
    facingRight: true, grounded: false,
    dead: false, respawnTimer: 0,
    score: 0, isAI: false
  };

  const knight2 = {
    x: 550, y: 200, vx: 0, vy: 0,
    color: '#ff4a4a', wingPhase: 0,
    facingRight: false, grounded: false,
    dead: false, respawnTimer: 0,
    score: 0, isAI: false
  };

  // ── Input ───────────────────────────────────────────────────────
  const keys = {};
  const justPressed = {};
  document.addEventListener('keydown', e => {
    if (!keys[e.code]) justPressed[e.code] = true;
    keys[e.code] = true;
  });
  document.addEventListener('keyup', e => { keys[e.code] = false; });

  // ── Helpers ─────────────────────────────────────────────────────
  function rectOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
           a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function respawn(k) {
    k.dead = false;
    k.x = k === knight1 ? 150 : 550;
    k.y = 100 + Math.random() * 100;
    k.vx = 0; k.vy = 0;
    k.grounded = false;
  }

  // ── Flap ────────────────────────────────────────────────────────
  function flap(k) {
    if (k.dead) return;
    k.vy = Math.max(k.vy + FLAP_FORCE, -MAX_VY);
    k.wingPhase += 0.6;
  }

  // ── Update Knight Physics ───────────────────────────────────────
  function updateKnight(k, leftKey, rightKey, upKey) {
    if (k.dead) {
      k.respawnTimer -= 1/60;
      if (k.respawnTimer <= 0) respawn(k);
      return;
    }

    // Horizontal
    if (keys[leftKey])  { k.vx = Math.max(k.vx - 0.8, -4); k.facingRight = false; }
    if (keys[rightKey]) { k.vx = Math.min(k.vx + 0.8, 4);  k.facingRight = true; }
    if (!keys[leftKey] && !keys[rightKey]) k.vx *= 0.88;

    // Flap
    if (justPressed[upKey]) flap(k);

    // Gravity
    k.vy = Math.min(k.vy + GRAVITY, MAX_VY);

    k.x += k.vx;
    k.y += k.vy;

    // Ceiling
    if (k.y < CEILING_Y) { k.y = CEILING_Y; k.vy = 0; }

    // Ground
    if (k.y + KNIGHT_H > GROUND_Y) {
      k.y = GROUND_Y - KNIGHT_H;
      k.vy = 0;
      k.grounded = true;
    } else {
      k.grounded = false;
    }

    // Walls
    if (k.x < 0) k.x = 0;
    if (k.x + KNIGHT_W > canvas.width) k.x = canvas.width - KNIGHT_W;

    k.wingPhase += 0.12;
  }

  // ── Collision Detection ─────────────────────────────────────────
  function checkCollision() {
    const k1 = knight1, k2 = knight2;
    if (k1.dead || k2.dead) return;

    const r1 = { x: k1.x, y: k1.y, w: KNIGHT_W, h: KNIGHT_H };
    const r2 = { x: k2.x, y: k2.y, w: KNIGHT_W, h: KNIGHT_H };

    if (!rectOverlap(r1, r2)) return;

    // Who is on top?
    const k1Bottom = k1.y + KNIGHT_H;
    const k2Bottom = k2.y + KNIGHT_H;
    const overlapX = Math.min(k1.x + KNIGHT_W, k2.x + KNIGHT_W) - Math.max(k1.x, k2.x);

    if (overlapX < 8) return;

    const k1Top = k1.y, k2Top = k2.y;

    // k1 coming down onto k2
    if (k1.vy > k2.vy + 1 && k1Bottom > k2Top && k1.y < k2Top) {
      // k1 stomps k2
      k1.vy = -3;
      k1.y = k2Top - KNIGHT_H - 1;
      if (subMode === 'v1') {
        k1.score += 1;
        flashEffect(k2, '#ff0000');
      } else {
        // V2: destroy enemy
        killKnight(k2);
      }
    }
    // k2 coming down onto k1
    else if (k2.vy > k1.vy + 1 && k2Bottom > k1Top && k2.y < k1Top) {
      // k2 stomps k1
      k2.vy = -3;
      k2.y = k1Top - KNIGHT_H - 1;
      if (subMode === 'v1') {
        k2.score += 1;
        flashEffect(k1, '#ff0000');
      } else {
        // V2: player gets hit
        lives--;
        flashEffect(k1, '#ff0000');
        if (lives <= 0) {
          lives = 0;
          endGame();
        }
      }
    }
    // Side collision - bounce
    else {
      const push = 3;
      if (k1.x < k2.x) {
        k1.vx = -push; k2.vx = push;
      } else {
        k1.vx = push;  k2.vx = -push;
      }
      k1.vy = -1; k2.vy = -1;
    }
  }

  // ── Visual Effects ──────────────────────────────────────────────
  const effects = [];
  function flashEffect(k, color) {
    effects.push({ x: k.x + KNIGHT_W/2, y: k.y + KNIGHT_H/2, r: 20, life: 1, color });
  }
  function addScorePopup(x, y, text, color) {
    effects.push({ type: 'text', x, y, text, color, life: 1.5, vy: -1 });
  }

  function updateEffects(dt) {
    for (let i = effects.length - 1; i >= 0; i--) {
      const e = effects[i];
      e.life -= dt;
      if (e.type === 'text') e.y += e.vy;
      if (e.life <= 0) effects.splice(i, 1);
    }
  }

  // ── AI (V2) ─────────────────────────────────────────────────────
  function updateAI() {
    const enemy = knight2;
    const player = knight1;
    if (enemy.dead || player.dead) return;

    const difficulty = Math.min(1, (wave - 1) / 10);
    const speed = 2.5 + difficulty * 2;
    const aggression = 0.4 + difficulty * 0.5;

    // Target: try to be above player and come down
    const targetX = player.x + KNIGHT_W/2 - KNIGHT_W/2 + (Math.random() - 0.5) * 60;
    const dx = targetX - enemy.x;

    if (Math.abs(dx) > 20) {
      enemy.vx += Math.sign(dx) * 0.3;
    }
    enemy.vx = Math.max(-speed, Math.min(speed, enemy.vx));

    // Try to get above player
    if (player.y < enemy.y - 30 && Math.random() < 0.6) {
      flap(enemy);
    } else if (enemy.grounded || enemy.y > 350) {
      flap(enemy);
    }

    // Occasionally boost
    if (Math.random() < aggression * 0.1) {
      flap(enemy);
    }

    enemy.facingRight = enemy.vx >= 0;
  }

  // ── Wave Enemies (V2 Extended) ────────────────────────────────────
  let enemies = [];

  function spawnWave() {
    enemies = [];
    const count = Math.min(8, 2 + (wave - 1));
    for (let i = 0; i < count; i++) {
      enemies.push({
        x: 100 + (canvas.width - 200) * (i / count) + Math.random() * 40,
        y: 50 + Math.random() * 200,
        vx: 0, vy: 0,
        color: `hsl(${(i * 37) % 360}, 70%, 55%)`,
        wingPhase: Math.random() * Math.PI * 2,
        facingRight: Math.random() > 0.5,
        dead: false, respawnTimer: 0
      });
    }
  }

  function killKnight(k) {
    k.dead = true;
    k.respawnTimer = 1.5;
    addScorePopup(k.x + KNIGHT_W/2, k.y, '+1', '#ffff00');
  }

  function updateEnemy(e) {
    if (e.dead) {
      e.respawnTimer -= 1/60;
      return;
    }
    // Simple AI: target player
    const p = knight1;
    if (!p.dead) {
      const dx = p.x - e.x;
      e.vx += Math.sign(dx) * 0.2;
      e.vx = Math.max(-3, Math.min(3, e.vx));
      if (Math.abs(dx) < 100 && e.y > p.y + 20 && Math.random() < 0.3) {
        e.vy = Math.max(e.vy - 0.4, -5);
      }
    }
    e.vy = Math.min(e.vy + GRAVITY, MAX_VY);
    e.x += e.vx;
    e.y += e.vy;
    if (e.y + KNIGHT_H > GROUND_Y) { e.y = GROUND_Y - KNIGHT_H; e.vy = 0; }
    if (e.x < 0) e.x = 0;
    if (e.x + KNIGHT_W > canvas.width) e.x = canvas.width - KNIGHT_W;
    e.wingPhase += 0.1;
    e.facingRight = e.vx >= 0;
  }

  function checkEnemiesCollision() {
    const p = knight1;
    if (p.dead) return;
    for (const e of enemies) {
      if (e.dead) continue;
      const r1 = { x: p.x, y: p.y, w: KNIGHT_W, h: KNIGHT_H };
      const r2 = { x: e.x, y: e.y, w: KNIGHT_W, h: KNIGHT_H };
      if (!rectOverlap(r1, r2)) continue;
      if (p.vy > e.vy + 1 && p.y + KNIGHT_H > e.y && p.y < e.y) {
        // Player stomps enemy
        p.vy = -3;
        p.y = e.y - KNIGHT_H - 1;
        killKnight(e);
      } else if (e.vy > p.vy + 1 && e.y + KNIGHT_H > p.y && e.y < p.y) {
        // Enemy stomps player
        lives--;
        flashEffect(p, '#ff0000');
        p.vy = -4;
        if (lives <= 0) { lives = 0; endGame(); }
      } else {
        // Side bump
        if (p.x < e.x) { p.vx = -4; e.vx = 4; }
        else { p.vx = 4; e.vx = -4; }
      }
    }
    // Check if wave cleared
    if (enemies.every(e => e.dead)) {
      wave++;
      if (wave > 15) {
        // VICTORY
        wave = 15;
        endGame(true);
      } else {
        waveMessage = `Wave ${wave} cleared!`;
        waveTimer = 2;
        spawnWave();
        respawn(p);
      }
    }
  }

  // ── Draw Knight ─────────────────────────────────────────────────
  function drawKnight(k, label) {
    const x = k.x, y = k.y;
    ctx.save();

    if (k.dead) {
      ctx.globalAlpha = 0.3;
    }
    ctx.fillStyle = k.color;
    ctx.beginPath();
    ctx.ellipse(x + KNIGHT_W/2, y + KNIGHT_H - 6, KNIGHT_W/2, KNIGHT_H/2 - 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Helmet
    ctx.fillStyle = '#ddd';
    ctx.beginPath();
    ctx.arc(x + KNIGHT_W/2, y + 8, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(x + KNIGHT_W/2 + 3, y + 8, 3, 0, Math.PI * 2);
    ctx.fill();

    // Wings
    const wp = Math.sin(k.wingPhase) * 6;
    ctx.fillStyle = '#fff';
    // Left wing
    ctx.beginPath();
    ctx.ellipse(x + 2, y + KNIGHT_H - 8 + wp, 8, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Right wing
    ctx.beginPath();
    ctx.ellipse(x + KNIGHT_W - 2, y + KNIGHT_H - 8 + wp, 8, 4, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Lance
    const dir = k.facingRight ? 1 : -1;
    ctx.strokeStyle = '#aaa';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + KNIGHT_W/2 + dir * 5, y + 10);
    ctx.lineTo(x + KNIGHT_W/2 + dir * 20, y + 5);
    ctx.stroke();

    // Label
    if (label) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, x + KNIGHT_W/2, y - 4);
    }

    ctx.restore();
  }

  // ── Draw Background ─────────────────────────────────────────────
  function drawBackground() {
    // Sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, '#1a2a4a');
    grad.addColorStop(1, '#2d4a6a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, GROUND_Y);

    // Stars
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    const starSeed = [7, 23, 41, 59, 73, 89, 101, 113, 131, 149,
                      167, 179, 193, 211, 229, 241, 257, 269, 281, 293];
    for (let i = 0; i < starSeed.length; i++) {
      const sx = (starSeed[i] * 37) % canvas.width;
      const sy = (starSeed[i] * 13) % 180;
      ctx.beginPath();
      ctx.arc(sx, sy, 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Platforms
    drawPlatform(50, 320, 140, 12);
    drawPlatform(510, 320, 140, 12);
    drawPlatform(280, 220, 140, 12);
    drawPlatform(100, 150, 100, 10);
    drawPlatform(500, 150, 100, 10);

    // Ground
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y);
    ctx.fillStyle = '#5a3a2a';
    ctx.fillRect(0, GROUND_Y, canvas.width, 8);
  }

  function drawPlatform(x, y, w, h) {
    ctx.fillStyle = '#6a4a2a';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#8a6a4a';
    ctx.fillRect(x, y, w, 4);
    ctx.strokeStyle = '#4a3a2a';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
  }

  // ── Draw HUD ────────────────────────────────────────────────────
  function drawHUD() {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, 40);

    if (subMode === 'v1') {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`P1: ${knight1.score}`, 10, 26);
      ctx.textAlign = 'right';
      ctx.fillText(`P2: ${knight2.score}`, canvas.width - 10, 26);
      ctx.textAlign = 'center';
      const mins = Math.floor(timeLeft / 60);
      const secs = Math.floor(timeLeft % 60);
      ctx.fillText(`${mins}:${secs.toString().padStart(2,'0')}`, canvas.width / 2, 26);

      ctx.fillStyle = '#aaa';
      ctx.font = '10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`Best V1: ${bestV1}`, 10, 56);
    } else {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`Wave ${wave} / 15`, canvas.width / 2, 26);
      ctx.textAlign = 'left';
      ctx.fillText(`Lives: ${'❤'.repeat(lives)}`, 10, 26);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#aaa';
      ctx.font = '10px monospace';
      ctx.fillText(`Best V2: ${bestV2}`, canvas.width - 10, 26);
    }

    // Wave message
    if (waveMessage && waveTimer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, waveTimer);
      ctx.fillStyle = '#ffff00';
      ctx.font = 'bold 24px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(waveMessage, canvas.width / 2, canvas.height / 2 - 20);
      ctx.restore();
    }
  }

  // ── Draw Effects ───────────────────────────────────────────────
  function drawEffects() {
    for (const e of effects) {
      ctx.save();
      ctx.globalAlpha = e.life;
      if (e.type === 'text') {
        ctx.fillStyle = e.color;
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(e.text, e.x, e.y);
      } else {
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * (1 - e.life), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ── Menu ───────────────────────────────────────────────────────
  function drawMenu() {
    ctx.fillStyle = '#0a1a2a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Title
    ctx.fillStyle = '#f0c040';
    ctx.font = 'bold 52px serif';
    ctx.textAlign = 'center';
    ctx.fillText('JOUST', canvas.width / 2, 120);

    ctx.fillStyle = '#aaa';
    ctx.font = '14px monospace';
    ctx.fillText('Knight Battle', canvas.width / 2, 150);

    // V1 box
    drawMenuButton(canvas.width/2 - 160, 200, 320, 60, 'V1 - Two Player Battle',
      'WASD + ↑  vs  Arrows + ↑\n5 min or first to 10 points', '#4a9eff');

    // V2 box
    drawMenuButton(canvas.width/2 - 160, 280, 320, 60, 'V2 - Solo Challenge',
      'Fight 15 waves of enemies\nWASD + ↑ to flap', '#ff4a4a');

    // Instructions
    ctx.fillStyle = '#666';
    ctx.font = '11px monospace';
    ctx.fillText('Click to select mode. Press SPACE or ENTER to start.', canvas.width/2, 370);
    ctx.fillText('Best V1: ' + bestV1 + '   Best V2: ' + bestV2, canvas.width/2, 390);
  }

  function drawMenuButton(x, y, w, h, title, sub, accent) {
    const mx = lastMouseX, my = lastMouseY;
    const hover = mx >= x && mx <= x+w && my >= y && my <= y+h;
    ctx.fillStyle = hover ? '#1a2a3a' : '#111a2a';
    ctx.strokeStyle = accent;
    ctx.lineWidth = hover ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, x + w/2, y + 24);
    ctx.fillStyle = '#888';
    ctx.font = '12px monospace';
    ctx.fillText(sub, x + w/2, y + 44);
  }

  // ── Game Over ───────────────────────────────────────────────────
  let gameOverReason = '';
  function drawGameOver() {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#f0c040';
    ctx.font = 'bold 40px serif';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width/2, 180);

    ctx.fillStyle = '#fff';
    ctx.font = '18px monospace';
    if (subMode === 'v1') {
      const winner = knight1.score > knight2.score ? 'Player 1' :
                     knight2.score > knight1.score ? 'Player 2' : 'Draw';
      ctx.fillText(`${winner} wins!`, canvas.width/2, 230);
      ctx.fillText(`P1: ${knight1.score}  -  P2: ${knight2.score}`, canvas.width/2, 260);
      ctx.fillStyle = '#aaa';
      ctx.font = '14px monospace';
      ctx.fillText(`Best: ${bestV1}`, canvas.width/2, 295);
    } else {
      ctx.fillText(`Wave ${wave}  |  ${lives > 0 ? 'VICTORY!' : 'Defeated'}`, canvas.width/2, 230);
      ctx.fillStyle = '#aaa';
      ctx.font = '14px monospace';
      ctx.fillText(`Best: Wave ${bestV2}`, canvas.width/2, 270);
    }

    ctx.fillStyle = '#666';
    ctx.font = '12px monospace';
    ctx.fillText('Press SPACE or ENTER to return to menu', canvas.width/2, 340);
  }

  // ── Mouse ───────────────────────────────────────────────────────
  let lastMouseX = 0, lastMouseY = 0;
  canvas.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    lastMouseX = (e.clientX - r.left) * (canvas.width / r.width);
    lastMouseY = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect();
    const mx = (e.clientX - r.left) * (canvas.width / r.width);
    const my = (e.clientY - r.top) * (canvas.height / r.height);

    if (mode === 'menu') {
      if (mx >= canvas.width/2 - 160 && mx <= canvas.width/2 + 160) {
        if (my >= 200 && my <= 260) { startV1(); return; }
        if (my >= 280 && my <= 340) { startV2(); return; }
      }
    }
  });

  // ── Game Init ───────────────────────────────────────────────────
  function startV1() {
    mode = 'v1'; subMode = 'v1';
    state = 'playing';
    knight1.score = 0; knight2.score = 0;
    knight1.x = 150; knight1.y = 200; knight1.vx = 0; knight1.vy = 0; knight1.dead = false;
    knight2.x = 550; knight2.y = 200; knight2.vx = 0; knight2.vy = 0; knight2.dead = false;
    knight1.isAI = false; knight2.isAI = false;
    timeLeft = GAME_DURATION;
    enemies = [];
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => { if (state === 'playing') timeLeft -= 1; }, 1000);
  }

  function startV2() {
    mode = 'v2'; subMode = 'v2';
    state = 'playing';
    lives = 3; wave = 1; waveMessage = 'Wave 1'; waveTimer = 2;
    knight1.x = 350; knight1.y = 200; knight1.vx = 0; knight1.vy = 0; knight1.dead = false;
    knight2.dead = true; knight2.respawnTimer = 0;
    spawnWave();
    if (timerInterval) clearInterval(timerInterval);
    enemies = [];
  }

  function endGame(victory) {
    state = 'ended';
    if (timerInterval) clearInterval(timerInterval);
    if (subMode === 'v1') {
      const best = Math.max(knight1.score, knight2.score);
      if (best > bestV1) { bestV1 = best; localStorage.setItem('best-joust-v1', bestV1); }
    } else {
      const maxWave = victory ? 15 : wave;
      if (maxWave > bestV2) { bestV2 = maxWave; localStorage.setItem('best-joust-v2', bestV2); }
    }
  }

  // ── Main Loop ───────────────────────────────────────────────────
  let lastTime = 0;
  function loop(ts) {
    const dt = Math.min((ts - lastTime) / 1000, 0.05);
    lastTime = ts;

    // Clear
    ctx.fillStyle = '#0a1a2a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (mode === 'menu') {
      drawMenu();
    } else {
      // ── Update ──
      if (state === 'playing') {
        if (subMode === 'v1') {
          updateKnight(knight1, 'KeyW', 'KeyD', 'ArrowUp');
          updateKnight(knight2, 'ArrowLeft', 'ArrowRight', 'KeyUp');
          checkCollision();

          if (timeLeft <= 0) {
            endGame();
          } else if (knight1.score >= SCORE_TO_WIN || knight2.score >= SCORE_TO_WIN) {
            endGame();
          }
        } else {
          updateKnight(knight1, 'KeyW', 'KeyD', 'ArrowUp');
          updateAI();
          for (const e of enemies) updateEnemy(e);
          checkEnemiesCollision();

          if (waveTimer > 0) waveTimer -= dt;
        }
      }

      // ── Draw ──
      drawBackground();

      if (subMode === 'v1') {
        drawKnight(knight1, 'P1');
        drawKnight(knight2, 'P2');
      } else {
        drawKnight(knight1, 'YOU');
        for (const e of enemies) drawKnight(e, '');
      }

      drawEffects();
      drawHUD();

      if (state === 'ended') {
        drawGameOver();
        if (justPressed['Space'] || justPressed['Enter']) {
          mode = 'menu'; state = 'waiting';
        }
      }
    }

    // Clear justPressed
    for (const k in justPressed) delete justPressed[k];

    requestAnimationFrame(loop);
  }

  // ── Boot ────────────────────────────────────────────────────────
  requestAnimationFrame(loop);

})();
