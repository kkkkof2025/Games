// 空气曲棍球
window.loadGame = function(container, version) {
  let W, H, R = 18, ball = {}, p1 = {}, p2 = {}, ver = version, score1 = 0, score2 = 0, playing = false, keys = {}, aiY = 0;
  let canvas, ctx;
  function init() {
    const ms = Math.min(container.clientWidth, 450);
    container.innerHTML = '';
    canvas = document.createElement('canvas'); canvas.width = ms; canvas.height = ms * 1.4;
    container.appendChild(canvas); ctx = canvas.getContext('2d');
    W = canvas.width; H = canvas.height;
    ball = { x: W / 2, y: H / 2, vx: (Math.random() < 0.5 ? 1 : -1) * 3, vy: (Math.random() - 0.5) * 3, r: R };
    p1 = { x: W / 2, y: H - 60, w: 60, h: 16 }; p2 = { x: W / 2, y: 40, w: 60, h: 16 };
    score1 = 0; score2 = 0; playing = true; draw();
    document.addEventListener('keydown', e => keys[e.code] = true);
    document.addEventListener('keyup', e => keys[e.code] = false);
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0a1520'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#00e5ff33'; ctx.lineWidth = 2; ctx.strokeRect(2, 2, W - 4, H - 4);
    ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
    ctx.fillStyle = '#ff4444'; ctx.beginPath(); ctx.roundRect(p1.x - p1.w / 2, p1.y, p1.w, p1.h, 6); ctx.fill();
    ctx.fillStyle = '#4488ff'; ctx.beginPath(); ctx.roundRect(p2.x - p2.w / 2, p2.y, p2.w, p2.h, 6); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  }
  function update() {
    if (keys['ArrowLeft']) p1.x = Math.max(p1.w / 2, p1.x - 5);
    if (keys['ArrowRight']) p1.x = Math.min(W - p1.w / 2, p1.x + 5);
    if (ver === 2) {
      if (ball.vx > 0) { p2.x += (ball.x - p2.x) * 0.07; }
      p2.x = Math.max(p2.w / 2, Math.min(W - p2.w / 2, p2.x));
    }
    ball.x += ball.vx; ball.y += ball.vy;
    if (ball.x - ball.r < 0 || ball.x + ball.r > W) ball.vx *= -1;
    if (ball.y + ball.r > p1.y && ball.y - ball.r < p1.y + p1.h && ball.x > p1.x - p1.w / 2 && ball.x < p1.x + p1.w / 2) {
      let hit = (ball.x - p1.x) / p1.w; ball.vy = -Math.abs(ball.vy); ball.vx = 7 * hit;
    }
    draw(); requestAnimationFrame(update);
  }
  init(); setTimeout(update, 16);
};