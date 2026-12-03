// 颜色洪流
window.loadGame = function(container, version) {
  const COLORS = ['#e53e3e','#3b82f6','#22c55e','#eab308','#8b5cf6','#ec4899'];
  let W, H, SZ = 14, G = [][], startColor, score = 0, lvl = 1, ver = version, playing = false;
  let canvas, ctx;
  function init() {
    const ms = Math.min(container.clientWidth, 420);
    container.innerHTML = '';
    canvas = document.createElement('canvas'); canvas.width = ms; canvas.height = ms;
    container.appendChild(canvas); ctx = canvas.getContext('2d');
    W = canvas.width; H = canvas.height;
    let cols = Math.floor(W / SZ), rows = Math.floor(H / SZ);
    G = []; for (let r = 0; r < rows; r++) { let row = []; for (let c = 0; c < cols; c++) row.push(Math.floor(Math.random() * COLORS.length)); G.push(row); }
    startColor = G[0][0]; score = 0; playing = true; draw();
  }
  function getRegion(color) {
    let visited = new Set(), stack = [[0, 0]], rows = G.length, cols = G[0].length;
    while (stack.length) { let [r, c] = stack.pop(); let key = r + ',' + c; if (visited.has(key) || r < 0 || r >= rows || c < 0 || c >= cols || G[r][c] !== color) continue; visited.add(key); stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]); }
    return [...visited];
  }
  function flood(newColor) {
    if (newColor === startColor) return;
    let region = getRegion(startColor);
    region.forEach(([r, c]) => G[r][c] = newColor);
    startColor = newColor; score++; draw();
  }
  function draw() {
    let rows = G.length, cols = G[0].length, SZc = canvas.width / cols;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { ctx.fillStyle = COLORS[G[r][c]]; ctx.fillRect(c * SZc, r * SZc, SZc, SZc); }
  }
  init();
};