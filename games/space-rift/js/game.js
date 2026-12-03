// 时空裂隙
window.loadGame = function(container, version) {
  let W, H, GW = 40, player = {}, obstacles = [], riftA = {}, riftB = {}, score = 0, lives = 3, ver = version, playing = false, keys = {}, riftTimer = 0, phaseShift = 0;
  let canvas, ctx;
  function init() {
    const ms = Math.min(container.clientWidth, 480);
    container.innerHTML = '';
    canvas = document.createElement('canvas'); canvas.width = ms; canvas.height = ms;
    container.appendChild(canvas); ctx = canvas.getContext('2d');
    W = ms; H = ms;
    player = { x: 60, y: H / 2, r: 15, vy: 0, onGround: false };
    obstacles = []; score = 0; lives = 3; playing = true; phaseShift = 0;
    spawnObstacle(400); spawnObstacle(700); spawnObstacle(1000);
    draw();
    document.addEventListener('keydown', e => { keys[e.code] = true; });
    document.addEventListener('keyup', e => { keys[e.code] = false; });
  }
  function spawnObstacle(x) { let h = 80 + Math.random() * 80; obstacles.push({ x: x, y: H - h, w: 30, h: h, color: '#333', type: 'wall' }); }
  function draw() {
    ctx.fillStyle = '#050510'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 50; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.5})`; ctx.fillRect(Math.random() * W, Math.random() * H, 1, 1); }
    ctx.fillStyle = phaseShift > 0 ? 'rgba(102,126,234,0.5)' : 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2); ctx.fill();
    obstacles.forEach(o => { ctx.fillStyle = o.color; ctx.fillRect(o.x, o.y, o.w, o.h); });
  }
  function update() {
    if (!playing) return;
    let gravity = 0.5, jump = -10, speed = 5;
    if (keys['ArrowLeft']) player.x -= speed;
    if (keys['ArrowRight']) player.x += speed;
    if ((keys['Space'] || keys['ArrowUp']) && player.onGround) { player.vy = jump; player.onGround = false; }
    player.vy += gravity; player.y += player.vy;
    if (player.y + player.r > H) { player.y = H - player.r; player.vy = 0; player.onGround = true; }
    player.x = Math.max(player.r, Math.min(W - player.r, player.x));
    obstacles.forEach(o => { o.x -= 2; });
    obstacles = obstacles.filter(o => o.x + o.w > 0);
    if (obstacles.length > 0 && obstacles[obstacles.length - 1].x < W - 200) spawnObstacle(obstacles[obstacles.length - 1].x + 300);
    score++; draw(); requestAnimationFrame(update);
  }
  init(); setTimeout(update, 16);
};