// 色彩位移 - chromatic-shift
// 玩家下落，颜色匹配穿越

const canvas = document.getElementById('gc');
const ctx = canvas.getContext('2d');

let version = 1;
let running = false;
let gameOver = false;
let score = 0;
let lives = 3;
let speed = 2;
let frame = 0;

// player
let player = {
  x: 185, y: 480,
  w: 30, h: 30,
  colorIdx: 0,
  vx: 0, vy: 0
};

// barriers
let barriers = [];

// V1 mirror
let reflectTimer = 0; // 3秒内可反射

// V2 rainbow
let autoSwitchTimer = 0;
const AUTO_SWITCH_INTERVAL = 120; // 2秒×60fps

const COLORS = ['#ff4444', '#4488ff', '#44ff88'];
const COLOR_NAMES = ['red', 'blue', 'green'];
const COLOR_CODES = [0, 1, 2];

function getColorName(idx) { return COLOR_NAMES[idx]; }

function switchVer(v) {
  version = v;
  document.getElementById('btn-v1').classList.toggle('active', v === 1);
  document.getElementById('btn-v2').classList.toggle('active', v === 2);
  bestEl.textContent = localStorage.getItem('best-chromatic-v' + v) || 0;
}

function loadBest() {
  bestEl.textContent = localStorage.getItem('best-chromatic-v' + version) || 0;
}

const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const bestEl = document.getElementById('best');

function updateUI() {
  scoreEl.textContent = score;
  livesEl.textContent = lives;
}

function reset() {
  player = { x: 185, y: 480, w: 30, h: 30, colorIdx: 0, vx: 0, vy: 0 };
  barriers = [];
  speed = 2;
  frame = 0;
  reflectTimer = 0;
  autoSwitchTimer = 0;
  score = 0;
  lives = 3;
  gameOver = false;
  updateUI();
}

// input
const keys = {};
document.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Space' && running) {
    e.preventDefault();
    player.colorIdx = (player.colorIdx + 1) % 3;
    if (version === 1) reflectTimer = 180; // 3秒反射窗口
  }
  if (e.code === 'Enter') {
    if (!running || gameOver) {
      running = true;
      gameOver = false;
      reset();
      document.getElementById('overlay').classList.add('hidden');
    }
  }
});
document.addEventListener('keyup', e => { keys[e.code] = false; });

function spawnBarrier() {
  const colors = ['red', 'blue', 'green'];
  const colorIdx = Math.floor(Math.random() * 3);
  const x = Math.random() * (canvas.width - 60);
  barriers.push({
    x, y: -20,
    w: 60, h: 12,
    colorIdx,
    alive: true
  });
}

function checkCollision(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
         a.y < b.y + b.h && a.y + a.h > b.y;
}

function update() {
  if (!running || gameOver) return;

  frame++;

  // auto color switch for V2
  if (version === 2) {
    autoSwitchTimer++;
    if (autoSwitchTimer >= AUTO_SWITCH_INTERVAL) {
      autoSwitchTimer = 0;
      player.colorIdx = (player.colorIdx + 1) % 3;
    }
  }

  // reflect timer
  if (reflectTimer > 0) reflectTimer--;

  // gravity
  player.vy += 0.4;
  player.y += player.vy;
  if (player.y > 570) player.y = 570;

  // left-right move
  if (keys['ArrowLeft']) player.x -= 4;
  if (keys['ArrowRight']) player.x += 4;
  player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));

  // spawn barriers
  if (frame % 30 === 0) spawnBarrier();

  // update barriers
  for (let i = barriers.length - 1; i >= 0; i--) {
    const b = barriers[i];
    b.y += speed;

    if (checkCollision(player, b)) {
      const match = b.colorIdx === player.colorIdx;
      const canReflect = version === 1 && reflectTimer > 0;
      const mirrorMatch = version === 1 && reflectTimer > 0 &&
        b.colorIdx === (player.colorIdx + 1) % 3;

      if (match || mirrorMatch) {
        score += version === 2 ? 20 : 10;
      } else {
        lives--;
        updateUI();
        if (lives <= 0) {
          running = false;
          gameOver = true;
          const key = 'best-chromatic-v' + version;
          const prev = parseInt(localStorage.getItem(key) || 0);
          if (score > prev) localStorage.setItem(key, score);
          showOverlay('游戏结束\n得分: ' + score);
          return;
        }
      }
      barriers.splice(i, 1);
      continue;
    }

    if (b.y > canvas.height) {
      score += 5;
      barriers.splice(i, 1);
    }
  }

  // speed increase every 50 points
  speed = 2 + Math.floor(score / 50) * 0.2;

  updateUI();
}

function showOverlay(msg) {
  const overlay = document.getElementById('overlay');
  overlay.innerHTML = '<h1>🌈 色彩位移</h1><p style="color:#ffd700;margin-top:8px">' + msg + '</p><p style="color:#aaa;margin-top:8px">Enter 重新开始</p>';
  overlay.classList.remove('hidden');
}

function draw() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // trails
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // barriers
  for (const b of barriers) {
    const col = COLORS[b.colorIdx];
    ctx.save();
    ctx.shadowBlur = 15;
    ctx.shadowColor = col;
    ctx.fillStyle = col;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.restore();
  }

  // player
  const col = COLORS[player.colorIdx];
  ctx.save();
  ctx.shadowBlur = 20;
  ctx.shadowColor = col;
  ctx.fillStyle = col;
  ctx.fillRect(player.x, player.y, player.w, player.h);

  // color indicator text
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 10px Microsoft YaHei';
  ctx.textAlign = 'center';
  ctx.fillText(COLOR_NAMES[player.colorIdx].toUpperCase(), player.x + player.w / 2, player.y + player.h / 2 + 4);

  // reflect indicator
  if (version === 1 && reflectTimer > 0) {
    ctx.fillStyle = 'rgba(255,255,0,0.6)';
    ctx.font = '10px Microsoft YaHei';
    ctx.fillText('↔', player.x + player.w / 2, player.y - 8);
  }
  ctx.restore();

  // V2 auto-switch indicator
  if (version === 2) {
    const ratio = autoSwitchTimer / AUTO_SWITCH_INTERVAL;
    ctx.fillStyle = '#333';
    ctx.fillRect(10, 10, 80, 6);
    ctx.fillStyle = COLORS[(Math.floor(frame / AUTO_SWITCH_INTERVAL) + 1) % 3];
    ctx.fillRect(10, 10, 80 * (1 - ratio), 6);
    ctx.fillStyle = '#aaa';
    ctx.font = '10px Microsoft YaHei';
    ctx.fillText('色彩节奏', 50, 26);
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loadBest();
loop();
