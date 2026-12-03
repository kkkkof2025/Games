(function(){
'use strict';
const canvas = document.getElementById('gc');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayText = document.getElementById('overlayText');
const overlayBtn = document.getElementById('overlayBtn');

let W, H;
let version = 1;
let running = false;
let playerScore = 0, aiScore = 0;
const WIN_SCORE = 11;

// Paddle config
const PADDLE_W = 12, PADDLE_H = 90;
const PADDLE_MARGIN = 20;

// Ball
let ball, ballSpeed;
const BALL_R = 8;

// Paddles
let playerPaddle, aiPaddle;
let mouseY = 0;

// Particles
let particles = [];
// Teleport flash
let teleportFlash = 0;
// Black hole visual
let blackHoleAngle = 0;

// Stars background
let stars = [];

function resize(){
  const maxW = Math.min(window.innerWidth - 20, 800);
  const maxH = Math.min(window.innerHeight - 180, 500);
  W = canvas.width = maxW;
  H = canvas.height = maxH;
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  generateStars();
}

function generateStars(){
  stars = [];
  for(let i = 0; i < 80; i++){
    stars.push({x:Math.random()*W, y:Math.random()*H, r:Math.random()*1.5+0.5, a:Math.random()});
  }
}

function initPaddles(){
  playerPaddle = {x: PADDLE_MARGIN, y: H/2 - PADDLE_H/2, w: PADDLE_W, h: PADDLE_H};
  aiPaddle = {x: W - PADDLE_MARGIN - PADDLE_W, y: H/2 - PADDLE_H/2, w: PADDLE_W, h: PADDLE_H};
}

function resetBall(dir){
  const speed = 4 + Math.max(playerScore + aiScore, 0) * 0.15;
  ballSpeed = speed;
  const angle = (Math.random() * 0.8 - 0.4);
  ball = {
    x: W/2, y: H/2,
    vx: speed * Math.cos(angle) * dir,
    vy: speed * Math.sin(angle),
    r: BALL_R,
    trail: []
  };
}

function resetGame(){
  playerScore = 0; aiScore = 0;
  particles = [];
  teleportFlash = 0;
  updateScoreUI();
  initPaddles();
  resetBall(1);
}

function updateScoreUI(){
  document.getElementById('pScore').textContent = playerScore;
  document.getElementById('aScore').textContent = aiScore;
}

function updateBestUI(){
  const key = version === 1 ? 'best-void-v1' : 'best-void-v2';
  const best = localStorage.getItem(key);
  const el = document.getElementById('pBest');
  el.textContent = best ? '最佳: ' + best : '';
  document.getElementById('aBest').textContent = '';
}

// --- V1: Teleport ---
function handleTeleport(){
  const b = ball;
  // Top/Bottom: teleport to opposite side with random x shift
  if(b.y - b.r < 0){
    b.y = H - b.r - 2;
    b.x = W - b.x; // mirror x
    teleportFlash = 15;
    spawnParticles(b.x, b.r + 5, '#a855f7', 10);
    spawnParticles(W - b.x, H - b.r - 5, '#a855f7', 10);
  } else if(b.y + b.r > H){
    b.y = b.r + 2;
    b.x = W - b.x;
    teleportFlash = 15;
    spawnParticles(b.x, H - b.r - 5, '#a855f7', 10);
    spawnParticles(W - b.x, b.r + 5, '#a855f7', 10);
  }
}

// --- V2: Black Hole ---
function applyBlackHole(){
  const b = ball;
  const cx = W/2, cy = H/2;
  const dx = cx - b.x, dy = cy - b.y;
  const dist = Math.sqrt(dx*dx + dy*dy);
  const gravityRadius = Math.min(W, H) * 0.4;
  if(dist < gravityRadius && dist > 5){
    const force = 0.8 / (dist * 0.02 + 1);
    b.vx += (dx / dist) * force;
    b.vy += (dy / dist) * force;
    // Clamp speed to prevent infinity loop
    const spd = Math.sqrt(b.vx*b.vx + b.vy*b.vy);
    const maxSpd = 10;
    if(spd > maxSpd){
      b.vx = (b.vx/spd)*maxSpd;
      b.vy = (b.vy/spd)*maxSpd;
    }
  }
  // If ball falls into black hole center, reset it
  if(dist < 15){
    const who = b.vx > 0 ? 'ai' : 'player';
    score(who === 'player' ? 'ai' : 'player');
    return;
  }
}

function spawnParticles(x, y, color, count){
  for(let i = 0; i < count; i++){
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 3 + 1;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      color,
      r: Math.random() * 3 + 1
    });
  }
}

function score(who){
  if(who === 'player') playerScore++; else aiScore++;
  updateScoreUI();
  // Speed up
  ballSpeed = 4 + Math.max(playerScore + aiScore, 0) * 0.15;
  if(playerScore >= WIN_SCORE || aiScore >= WIN_SCORE){
    endGame();
    return;
  }
  const dir = who === 'player' ? 1 : -1;
  setTimeout(() => resetBall(dir), 500);
  ball = null; // pause ball
}

function endGame(){
  running = false;
  const won = playerScore >= WIN_SCORE;
  overlayTitle.textContent = won ? '🎉 你赢了!' : '💀 你输了';
  overlayText.textContent = `最终比分 ${playerScore} : ${aiScore}`;
  if(won){
    const key = version === 1 ? 'best-void-v1' : 'best-void-v2';
    const prev = parseInt(localStorage.getItem(key) || '0');
    const diff = aiScore;
    if(diff > prev){
      localStorage.setItem(key, diff);
      overlayText.textContent += '\n新纪录!';
    }
    updateBestUI();
  }
  overlayBtn.textContent = '再来一局';
  overlay.classList.remove('hidden');
}

function rectCollide(ball, paddle){
  return ball.x + ball.r > paddle.x &&
         ball.x - ball.r < paddle.x + paddle.w &&
         ball.y + ball.r > paddle.y &&
         ball.y - ball.r < paddle.y + paddle.h;
}

function updateAI(){
  const a = aiPaddle;
  const centerY = a.y + a.h / 2;
  const targetY = ball ? ball.y : H/2;
  const diff = targetY - centerY;
  const aiSpeed = 3.5 + ballSpeed * 0.15;
  if(Math.abs(diff) > 10){
    a.y += Math.sign(diff) * Math.min(Math.abs(diff), aiSpeed);
  }
  a.y = Math.max(0, Math.min(H - a.h, a.y));
}

function update(){
  if(!running) return;
  const b = ball;
  if(!b) return;

  // Trail
  b.trail.push({x: b.x, y: b.y});
  if(b.trail.length > 12) b.trail.shift();

  b.x += b.vx;
  b.y += b.vy;

  // Version-specific mechanics
  if(version === 1){
    handleTeleport();
    // Left/Right scoring
    if(b.x - b.r < 0) score('ai');
    else if(b.x + b.r > W) score('player');
  } else {
    applyBlackHole();
    if(!ball) return;
    // Top/Bottom bounce
    if(b.y - b.r < 0){ b.y = b.r; b.vy = Math.abs(b.vy); }
    if(b.y + b.r > H){ b.y = H - b.r; b.vy = -Math.abs(b.vy); }
    // Left/Right scoring
    if(b.x - b.r < 0) score('ai');
    else if(b.x + b.r > W) score('player');
  }

  // Paddle collision - player
  if(rectCollide(b, playerPaddle) && b.vx < 0){
    b.vx = Math.abs(b.vx) * 1.05;
    const hitPos = (b.y - (playerPaddle.y + playerPaddle.h/2)) / (playerPaddle.h/2);
    b.vy += hitPos * 2;
    b.x = playerPaddle.x + playerPaddle.w + b.r;
    spawnParticles(b.x, b.y, '#00f0ff', 6);
  }
  // Paddle collision - AI
  if(rectCollide(b, aiPaddle) && b.vx > 0){
    b.vx = -Math.abs(b.vx) * 1.05;
    const hitPos = (b.y - (aiPaddle.y + aiPaddle.h/2)) / (aiPaddle.h/2);
    b.vy += hitPos * 2;
    b.x = aiPaddle.x - b.r;
    spawnParticles(b.x, b.y, '#ff4466', 6);
  }

  // Clamp speed
  const spd = Math.sqrt(b.vx*b.vx + b.vy*b.vy);
  if(spd > 12){
    b.vx = (b.vx/spd)*12;
    b.vy = (b.vy/spd)*12;
  }

  // Player paddle
  playerPaddle.y = mouseY - playerPaddle.h/2;
  playerPaddle.y = Math.max(0, Math.min(H - playerPaddle.h, playerPaddle.y));

  updateAI();

  // Particles
  for(let i = particles.length - 1; i >= 0; i--){
    const p = particles[i];
    p.x += p.vx; p.y += p.vy;
    p.life -= 0.03;
    if(p.life <= 0) particles.splice(i, 1);
  }

  if(teleportFlash > 0) teleportFlash--;
  blackHoleAngle += 0.02;
}

function draw(){
  ctx.fillStyle = '#0a0a0f';
  ctx.fillRect(0, 0, W, H);

  // Stars
  for(const s of stars){
    ctx.globalAlpha = 0.3 + Math.sin(Date.now()*0.001 + s.a*10) * 0.2;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Center line
  ctx.setLineDash([6, 8]);
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W/2, 0);
  ctx.lineTo(W/2, H);
  ctx.stroke();
  ctx.setLineDash([]);

  // V2: Black hole
  if(version === 2){
    const cx = W/2, cy = H/2;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W,H)*0.35);
    grad.addColorStop(0, 'rgba(100,0,200,0.3)');
    grad.addColorStop(0.3, 'rgba(60,0,120,0.15)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // Swirl
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(blackHoleAngle);
    for(let i = 0; i < 3; i++){
      ctx.rotate(Math.PI*2/3);
      ctx.beginPath();
      ctx.strokeStyle = `rgba(168,85,247,${0.15 - i*0.04})`;
      ctx.lineWidth = 2;
      for(let t = 0; t < Math.PI*4; t += 0.1){
        const r = 10 + t * 8;
        const x = Math.cos(t + blackHoleAngle*2) * r;
        const y = Math.sin(t + blackHoleAngle*2) * r;
        t === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    // Core
    const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 15);
    coreGrad.addColorStop(0, '#000');
    coreGrad.addColorStop(0.7, '#1a0033');
    coreGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI*2);
    ctx.fill();
  }

  // Teleport flash
  if(teleportFlash > 0){
    ctx.fillStyle = `rgba(168,85,247,${teleportFlash/30})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Ball trail
  if(ball && ball.trail){
    for(let i = 0; i < ball.trail.length; i++){
      const t = ball.trail[i];
      const alpha = (i / ball.trail.length) * 0.3;
      ctx.fillStyle = version === 1 ? `rgba(168,85,247,${alpha})` : `rgba(100,0,200,${alpha})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, ball.r * (i/ball.trail.length), 0, Math.PI*2);
      ctx.fill();
    }
  }

  // Ball
  if(ball){
    const ballGrad = ctx.createRadialGradient(ball.x, ball.y, 0, ball.x, ball.y, ball.r);
    ballGrad.addColorStop(0, '#fff');
    ballGrad.addColorStop(0.5, version === 1 ? '#00f0ff' : '#a855f7');
    ballGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = ballGrad;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r * 1.5, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = version === 1 ? '#00f0ff' : '#a855f7';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI*2);
    ctx.fill();
  }

  // Paddles
  drawPaddle(playerPaddle, '#00f0ff');
  drawPaddle(aiPaddle, '#ff4466');

  // Particles
  for(const p of particles){
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPaddle(p, color){
  const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  grad.addColorStop(0, color);
  grad.addColorStop(0.5, color + '88');
  grad.addColorStop(1, color);
  ctx.fillStyle = grad;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, p.h, 6);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function loop(){
  update();
  draw();
  requestAnimationFrame(loop);
}

// --- Controls ---
canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  mouseY = (e.clientY - rect.top) * (H / rect.height);
});
canvas.addEventListener('touchmove', e => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  mouseY = (e.touches[0].clientY - rect.top) * (H / rect.height);
}, {passive: false});
canvas.addEventListener('touchstart', e => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  mouseY = (e.touches[0].clientY - rect.top) * (H / rect.height);
}, {passive: false});

// --- Public API ---
window.switchVersion = function(v){
  version = v;
  document.getElementById('btn-v1').classList.toggle('active', v===1);
  document.getElementById('btn-v2').classList.toggle('active', v===2);
  running = false;
  updateBestUI();
  overlayTitle.textContent = v === 1 ? 'V1 时空扭曲' : 'V2 黑洞引力';
  overlayText.textContent = v === 1
    ? '球碰到上下边缘会随机传送到另一侧\n鼠标/触摸控制左侧挡板'
    : '中心黑洞会吸引球改变轨迹\n鼠标/触摸控制左侧挡板';
  overlayBtn.textContent = '开始游戏';
  overlay.classList.remove('hidden');
  resetGame();
};

window.startGame = function(){
  resetGame();
  running = true;
  overlay.classList.add('hidden');
};

window.addEventListener('resize', resize);
resize();
updateBestUI();
resetGame();
loop();
})();
