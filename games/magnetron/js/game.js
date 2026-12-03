// magnetron/js/game.js - 磁力陷阱
const C = document.getElementById('gameCanvas');
const ctx = C.getContext('2d');
const W = C.width, H = C.height;

let mode = 0, score = 0, running = false, animId = null;
let bestV1 = parseInt(localStorage.getItem('best-magnetron-v1')) || 0;

let magnet = { x: W / 2, y: H - 80, polarity: 1 }; // 1=attract, -1=repel
let balls = [], targetZone = {}, dangerZone = {};
let lives = 3, waveNum = 1, collected = 0, totalBalls = 0;

function show(id) { document.getElementById(id).style.display = ''; }
function hide(id) { document.getElementById(id).style.display = 'none'; }

document.getElementById('bestDisplay').textContent = '最高分: ' + bestV1;

function startGame(m) {
  mode = m;
  score = 0;
  running = true;
  lives = 3;
  waveNum = 1;
  magnet.x = W / 2;
  magnet.polarity = 1;
  spawnWave();

  document.getElementById('modeDisplay').textContent = mode === 1 ? '收集' : '排斥';
  document.getElementById('topDisplay').textContent = bestV1;
  updateHUD();
  hide('startScreen');
  hide('endScreen');
  show('gameScreen');
  if (animId) cancelAnimationFrame(animId);
  loop();
}

function backToMenu() {
  running = false;
  if (animId) cancelAnimationFrame(animId);
  hide('gameScreen');
  hide('endScreen');
  show('startScreen');
  document.getElementById('bestDisplay').textContent = '最高分: ' + bestV1;
}

function updateHUD() {
  document.getElementById('scoreDisplay').textContent = score;
  document.getElementById('levelDisplay').textContent = waveNum;
}

function endGame() {
  running = false;
  if (mode === 1 && score > bestV1) {
    bestV1 = score;
    localStorage.setItem('best-magnetron-v1', bestV1);
  }
  document.getElementById('finalScore').textContent = score;
  document.getElementById('finalBest').textContent = bestV1;
  document.getElementById('endTitle').textContent = '游戏结束';
  hide('gameScreen');
  show('endScreen');
}

function spawnWave() {
  balls = [];
  const count = 3 + waveNum * 2;
  totalBalls = count;
  collected = 0;

  targetZone = { x: W / 2 - 60, y: 60, w: 120, h: 60 };
  dangerZone = { x: W / 2 - 50, y: H / 2, w: 100, h: 100 };

  for (let i = 0; i < count; i++) {
    balls.push({
      x: 30 + Math.random() * (W - 60),
      y: 100 + Math.random() * (H - 250),
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      r: 8 + Math.random() * 6,
      polarity: Math.random() > 0.5 ? 1 : -1,
      inTarget: false
    });
  }
}

function update() {
  // Magnet movement
  const speed = 5;
  if (keys['ArrowLeft'] || keys['a']) magnet.x -= speed;
  if (keys['ArrowRight'] || keys['d']) magnet.x += speed;
  if (keys['ArrowUp'] || keys['w']) magnet.y -= speed;
  if (keys['ArrowDown'] || keys['s']) magnet.y += speed;
  magnet.x = Math.max(20, Math.min(W - 20, magnet.x));
  magnet.y = Math.max(20, Math.min(H - 20, magnet.y));

  for (let b of balls) {
    const dx = magnet.x - b.x;
    const dy = magnet.y - b.y;
    const dist = Math.max(30, Math.sqrt(dx * dx + dy * dy));

    // Force: same polarity = repel, opposite = attract
    const interaction = magnet.polarity * b.polarity;
    const force = (interaction === 1 ? -1 : 1) * 800 / (dist * dist);
    b.vx += (dx / dist) * force;
    b.vy += (dy / dist) * force;

    // Damping
    b.vx *= 0.98;
    b.vy *= 0.98;
    b.x += b.vx;
    b.y += b.vy;

    // Bounce
    if (b.x < b.r) { b.x = b.r; b.vx *= -0.7; }
    if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -0.7; }
    if (b.y < b.r) { b.y = b.r; b.vy *= -0.7; }
    if (b.y > H - b.r) { b.y = H - b.r; b.vy *= -0.7; }

    // Check if ball in target zone (V1)
    if (mode === 1) {
      b.inTarget = b.x > targetZone.x && b.x < targetZone.x + targetZone.w &&
                   b.y > targetZone.y && b.y < targetZone.y + targetZone.h;
    }

    // Check if ball in danger zone (V2)
    if (mode === 2) {
      const inDanger = b.x > dangerZone.x && b.x < dangerZone.x + dangerZone.w &&
                       b.y > dangerZone.y && b.y < dangerZone.y + dangerZone.h;
      if (inDanger) {
        lives--;
        b.x = 30 + Math.random() * (W - 60);
        b.y = 100 + Math.random() * (H - 250);
        b.vx = (Math.random() - 0.5) * 2;
        b.vy = (Math.random() - 0.5) * 2;
        if (lives <= 0) { endGame(); return; }
      }
    }
  }

  // V1: check all collected
  if (mode === 1) {
    const allIn = balls.every(b => b.inTarget);
    if (allIn) {
      score += 100 + waveNum * 20;
      waveNum++;
      updateHUD();
      spawnWave();
    }
  }

  // V2: survival scoring
  if (mode === 2) {
    score += 1;
    if (score > bestV1) {
      bestV1 = score;
      localStorage.setItem('best-magnetron-v1', bestV1);
    }
    updateHUD();
  }
}

function draw() {
  // Background - V1 blue, V2 purple
  ctx.fillStyle = mode === 1 ? '#0a0a2a' : '#1a0a2a';
  ctx.fillRect(0, 0, W, H);

  // Target zone (V1)
  if (mode === 1) {
    ctx.strokeStyle = '#44ff88';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(targetZone.x, targetZone.y, targetZone.w, targetZone.h);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(68, 255, 136, 0.1)';
    ctx.fillRect(targetZone.x, targetZone.y, targetZone.w, targetZone.h);
    ctx.fillStyle = '#44ff88';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    const inCount = balls.filter(b => b.inTarget).length;
    ctx.fillText(`${inCount}/${totalBalls}`, targetZone.x + targetZone.w / 2, targetZone.y - 8);
  }

  // Danger zone (V2)
  if (mode === 2) {
    ctx.fillStyle = 'rgba(255, 50, 50, 0.15)';
    ctx.fillRect(dangerZone.x, dangerZone.y, dangerZone.w, dangerZone.h);
    ctx.strokeStyle = '#ff3333';
    ctx.lineWidth = 2;
    ctx.strokeRect(dangerZone.x, dangerZone.y, dangerZone.w, dangerZone.h);
    ctx.fillStyle = '#ff3333';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DANGER', dangerZone.x + dangerZone.w / 2, dangerZone.y + dangerZone.h / 2 + 5);
  }

  // Balls
  for (let b of balls) {
    ctx.fillStyle = b.polarity === 1 ? '#ff4444' : '#4444ff';
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = b.polarity === 1 ? '#ff8888' : '#8888ff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Polarity label
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.polarity === 1 ? '+' : '-', b.x, b.y);
    ctx.textBaseline = 'alphabetic';
  }

  // Magnet
  const mColor = magnet.polarity === 1 ? '#00ccff' : '#ff8800';
  ctx.fillStyle = mColor;
  ctx.beginPath();
  ctx.arc(magnet.x, magnet.y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(magnet.polarity === 1 ? 'N' : 'S', magnet.x, magnet.y + 5);

  // Magnetic field lines
  ctx.strokeStyle = `${mColor}44`;
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Date.now() / 1000;
    ctx.beginPath();
    ctx.arc(magnet.x, magnet.y, 30 + Math.sin(Date.now() / 300 + i) * 5, a, a + 0.5);
    ctx.stroke();
  }

  // HUD
  ctx.fillStyle = '#fff';
  ctx.font = '14px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`磁极: ${magnet.polarity === 1 ? '吸引(N)' : '排斥(S)'}`, 10, 20);
  if (mode === 2) {
    ctx.fillText(`生命: ${'❤️'.repeat(lives)}`, 10, 40);
  }
}

let keys = {};
document.addEventListener('keydown', (e) => {
  keys[e.key] = true;
  if (e.key === ' ' || e.code === 'Space') {
    e.preventDefault();
    if (running) {
      magnet.polarity *= -1;
    }
  }
  if (e.code === 'KeyR' && running) startGame(mode);
});
document.addEventListener('keyup', (e) => { keys[e.key] = false; });

function loop() {
  if (!running) return;
  update();
  draw();
  animId = requestAnimationFrame(loop);
}
