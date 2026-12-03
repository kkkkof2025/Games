// 引力弹球
window.loadGame = function(container, version) {
  let W, H, balls = [], paddle = {}, ver = version, score = 0, energy = 100, playing = false, keys = {}, blackhole = { x: 0, y: 0, r: 0, active: false };
  let canvas, ctx;
  function init() {
    const ms = Math.min(container.clientWidth, 500);
    container.innerHTML = '';
    canvas = document.createElement('canvas'); canvas.width = ms; canvas.height = ms * 1.2;
    container.appendChild(canvas); ctx = canvas.getContext('2d');
    W = canvas.width; H = canvas.height;
    paddle = { x: W / 2, y: H - 40, w: 80, h: 12 };
    balls = [{ x: W / 2, y: H / 2, vx: 2, vy: -3, r: 8, hue: 280 }];
    energy = 100; score = 0; playing = true; draw();
    document.addEventListener('keydown', e => { keys[e.code] = true; });
    document.addEventListener('keyup', e => { keys[e.code] = false; });
  }
  function draw() {
    ctx.fillStyle = '#0a0015'; ctx.fillRect(0, 0, W, H);
    balls.forEach(b => {
      ctx.fillStyle = `hsl(${b.hue},80%,60%)`; ctx.shadowColor = `hsl(${b.hue},80%,60%)`; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#a855f7'; ctx.beginPath(); ctx.roundRect(paddle.x - paddle.w / 2, paddle.y, paddle.w, paddle.h, 4); ctx.fill();
  }
  function update() {
    if (!playing) return;
    if (keys['ArrowLeft']) paddle.x = Math.max(paddle.w / 2, paddle.x - 6);
    if (keys['ArrowRight']) paddle.x = Math.min(W - paddle.w / 2, paddle.x + 6);
    balls.forEach(b => {
      b.x += b.vx; b.y += b.vy;
      if (b.x - b.r < 0 || b.x + b.r > W) b.vx *= -1;
      if (b.y + b.r > paddle.y && b.y - b.r < paddle.y + paddle.h && b.x > paddle.x - paddle.w / 2 && b.x < paddle.x + paddle.w / 2) {
        let hit = (b.x - paddle.x) / paddle.w; b.vy = -Math.abs(b.vy); b.vx = 7 * hit; score++;
      }
      draw(); requestAnimationFrame(update);
    });
  }
  init(); setTimeout(update, 16);
};