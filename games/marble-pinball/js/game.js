// 弹珠台
window.loadGame = function(container, version) {
  let W, H, BW, BH, bricks = [], balls = [], pad = {}, ver = version, score = 0, keys = {};
  let canvas, ctx;
  function init() {
    const ms = Math.min(container.clientWidth, 500);
    container.innerHTML = '';
    canvas = document.createElement('canvas');
    canvas.width = ms; canvas.height = ms * 1.2;
    container.appendChild(canvas); ctx = canvas.getContext('2d');
    W = canvas.width; H = canvas.height; BH = 20;
    bricks = []; let cols = 8, rows = ver === 1 ? 5 : 7;
    BW = W / cols;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      bricks.push({ x: c * BW + 2, y: r * BH + 10, w: BW - 4, h: BH - 4, color: `hsl(${40 + r * 15},80%,${55 - r * 5}%)`, hits: ver === 1 ? 1 : 2 });
    }
    pad = { w: W / 5, h: 14, x: W / 2 - W / 10, y: H - 30 };
    balls = [{ x: W / 2, y: H / 2, vx: 3, vy: -4, r: 8 }];
    score = 0; draw();
    document.addEventListener('keydown', e => { keys[e.code] = true; });
    document.addEventListener('keyup', e => keys[e.code] = false);
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H);
    bricks.forEach(b => { ctx.fillStyle = b.color; ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 3); ctx.fill(); });
    ctx.fillStyle = '#ffd700'; ctx.beginPath(); ctx.roundRect(pad.x, pad.y, pad.w, pad.h, 4); ctx.fill();
    balls.forEach(b => { ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); });
    ctx.shadowBlur = 0;
  }
  function update() {
    if (keys['ArrowLeft']) pad.x = Math.max(0, pad.x - 6);
    if (keys['ArrowRight']) pad.x = Math.min(W - pad.w, pad.x + 6);
    balls.forEach((b, bi) => {
      b.x += b.vx; b.y += b.vy;
      if (b.x - b.r < 0 || b.x + b.r > W) b.vx *= -1;
      if (b.y - b.r < 0) b.vy *= -1;
      if (b.y + b.r > pad.y && b.y - b.r < pad.y + pad.h && b.x > pad.x && b.x < pad.x + pad.w) {
        let hit = (b.x - pad.x) / pad.w; b.vy = -Math.abs(b.vy); b.vx = 8 * (hit - 0.5);
      }
      bricks.forEach((br, ri) => {
        if (b.x + b.r > br.x && b.x - b.r < br.x + br.w && b.y + b.r > br.y && b.y - b.r < br.y + br.h) {
          b.vy *= -1; br.hits--;
          if (br.hits <= 0) { bricks.splice(ri, 1); score += 10 + ver * 5; }
        }
      });
      if (b.y > H + 20) balls.splice(bi, 1);
    });
    document.getElementById('sc').textContent = score;
    if (bricks.length === 0) { draw(); return; }
    draw(); requestAnimationFrame(update);
  }
  init(); setTimeout(update, 16);
};