// 堆叠大师
window.loadGame = function(container, version) {
  let W = 7, H = 12, BW, BH, blocks = [], cur = {}, ver = version, playing = false, dir = 1, speed = 300;
  let canvas, ctx;
  function init() {
    const ms = Math.min(container.clientWidth, container.clientHeight, 380);
    container.innerHTML = '';
    canvas = document.createElement('canvas'); canvas.width = ms; canvas.height = ms;
    container.appendChild(canvas); ctx = canvas.getContext('2d');
    BW = ms / W; BH = ms / H;
    blocks = []; for (let r = 0; r < H; r++) { let row = []; for (let c = 0; c < W; c++) row.push(0); blocks.push(row); }
    cur = { r: 0, w: 3, pos: 0, dir: 1 };
    playing = true; dir = 1; speed = ver === 1 ? 300 : 150;
    draw();
    canvas.onclick = drop;
  }
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (blocks[r][c]) {
        ctx.fillStyle = `hsl(${330 - blocks[r][c] * 15},80%,${50 - blocks[r][c] * 2}%)`;
        ctx.shadowColor = '#ff6b6b'; ctx.shadowBlur = 5;
        ctx.fillRect(c * BW + 1, r * BH + 1, BW - 2, BH - 2);
      }
    }
    if (playing && cur.r < H) {
      ctx.fillStyle = '#ff6b6b'; ctx.shadowColor = '#ff6b6b'; ctx.shadowBlur = 10;
      ctx.fillRect(cur.pos * BW + 1, cur.r * BH + 1, cur.w * BW - 2, BH - 2);
    }
    ctx.shadowBlur = 0;
  }
  function update() {
    if (!playing) return;
    cur.pos += dir;
    if (cur.pos + cur.w > W || cur.pos < 0) { dir *= -1; cur.pos = Math.max(0, Math.min(W - cur.w, cur.pos)); }
    draw();
  }
  function drop() {
    let prev = cur.pos; cur.r++;
    if (cur.r >= H) { playing = false; draw(); return; }
    speed = Math.max(50, speed - (ver === 1 ? 15 : 25));
    let overhangL = Math.min(prev, cur.pos), overhangR = Math.max(prev + cur.w, cur.pos + cur.w);
    let newW = overhangR - overhangL;
    if (newW < 1) { playing = false; draw(); return; }
    cur.pos = overhangL; cur.w = newW;
    for (let cc = cur.pos; cc < cur.pos + cur.w; cc++) blocks[cur.r - 1][cc] = cur.r;
    dir = Math.random() < 0.5 ? 1 : -1; draw();
    setTimeout(update, speed);
  }
  init();
  setInterval(update, speed);
};