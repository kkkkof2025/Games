// 霓虹网格
window.loadGame = function(container, version) {
  let GW = 20, GH = 20, grid = [], player = {}, enemies = [], score = 0, lvl = 1, ver = version, playing = false;
  let cols, rows, TS, keys = {}, lastMove = 0, moveDelay = 120;
  let canvas, ctx;
  function init() {
    const ms = Math.min(container.clientWidth, 420);
    container.innerHTML = '';
    canvas = document.createElement('canvas'); canvas.width = ms; canvas.height = ms;
    container.appendChild(canvas); ctx = canvas.getContext('2d');
    cols = Math.floor(ms / GW); rows = Math.floor(ms / GH); TS = GW;
    grid = []; for (let r = 0; r < rows; r++) { let row = []; for (let c = 0; c < cols; c++) row.push(0); grid.push(row); }
    player = { x: 1, y: 1, trail: [] };
    enemies = []; spawnEnemy();
    score = 0; playing = true; draw();
    document.addEventListener('keydown', e => { keys[e.code] = true; });
    document.addEventListener('keyup', e => keys[e.code] = false);
  }
  function spawnEnemy() { let ex = Math.floor(Math.random() * (cols - 2)) + 1, ey = Math.floor(Math.random() * (rows - 2)) + 1; enemies.push({ x: ex, y: ey, dir: 0, spd: 0 }); }
  function draw() {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 1) { ctx.fillStyle = '#0ff3'; ctx.beginPath(); ctx.arc(c * TS + TS / 2, r * TS + TS / 2, TS / 4, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.fillStyle = '#0ff'; ctx.fillRect(player.x * TS + 2, player.y * TS + 2, TS - 4, TS - 4);
    enemies.forEach(e => { ctx.fillStyle = '#f0f'; ctx.beginPath(); ctx.arc(e.x * TS + TS / 2, e.y * TS + TS / 2, TS / 3, 0, Math.PI * 2); ctx.fill(); });
  }
  function update() {
    if (!playing) return;
    let now = Date.now();
    let dx = 0, dy = 0;
    if (keys['ArrowLeft']) dx = -1; if (keys['ArrowRight']) dx = 1;
    if (keys['ArrowUp']) dy = -1; if (keys['ArrowDown']) dy = 1;
    if ((dx !== 0 || dy !== 0) && now - lastMove > moveDelay) {
      let nx = player.x + dx, ny = player.y + dy;
      if (nx >= 0 && nx < cols && ny >= 0 && ny < rows && grid[ny][nx] !== 2) {
        player.x = nx; player.y = ny;
        if (grid[player.y][player.x] === 1) { grid[player.y][player.x] = 0; score += 10; }
        lastMove = now;
      }
    }
    enemies.forEach(e => {
      let pdx = player.x - e.x, pdy = player.y - e.y;
      e.dir = Math.abs(pdx) > Math.abs(pdy) ? (pdx > 0 ? 1 : 3) : (pdy > 0 ? 2 : 0);
    });
    draw(); requestAnimationFrame(update);
  }
  init(); setTimeout(update, 16);
};