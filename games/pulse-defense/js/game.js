// 脉冲塔防
window.loadGame = function(container, version) {
  let W, H, GRID = 40, towers = [], enemies = [], pulses = [], wave = 1, score = 0, ver = version, playing = false, money = 100;
  let canvas, ctx;
  function init() {
    const ms = Math.min(container.clientWidth, 480);
    container.innerHTML = '';
    canvas = document.createElement('canvas'); canvas.width = ms; canvas.height = ms;
    container.appendChild(canvas); ctx = canvas.getContext('2d');
    W = ms; H = ms; towers = []; enemies = []; pulses = []; wave = 1; score = 0; money = 100; playing = true; draw();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H);
    towers.forEach(t => { ctx.fillStyle = '#f97316'; ctx.fillRect(t.x - GRID / 2 + 4, t.y - GRID / 2 + 4, GRID - 8, GRID - 8); });
    enemies.forEach(e => { ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill(); });
    pulses.forEach(p => { ctx.strokeStyle = p.color; ctx.globalAlpha = p.life / 30; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; });
  }
  function update() {
    towers.forEach(t => { if (t.cool > 0) t.cool--; });
    draw(); requestAnimationFrame(update);
  }
  init(); setTimeout(update, 16);
};