// 灭灯游戏
window.loadGame = function(container, version) {
  const SZ = version === 2 ? 4 : 3;
  let G = [], TS, step = 0;
  let canvas, ctx;
  function init() {
    const ms = Math.min(container.clientWidth, container.clientHeight, 400);
    container.innerHTML = '';
    canvas = document.createElement('canvas'); canvas.width = ms; canvas.height = ms;
    container.appendChild(canvas); ctx = canvas.getContext('2d');
    TS = ms / SZ;
    G = []; for (let i = 0; i < SZ * SZ; i++) G.push(Math.random() < 0.45);
    let on = G.filter(v => v).length;
    if (on < 2 || on > SZ * SZ - 2) return init();
    step = 0; draw();
    canvas.onclick = e => {
      let r = Math.floor(e.offsetY / TS), c = Math.floor(e.offsetX / TS);
      if (r < 0 || r >= SZ || c < 0 || c >= SZ) return;
      let i = r * SZ + c;
      G[i] = !G[i]; if (r > 0) G[i - 1] = !G[i - 1];
      if (r < SZ - 1) G[i + 1] = !G[i + 1];
      if (c > 0) G[i - SZ] = !G[i - SZ];
      if (c < SZ - 1) G[i + SZ] = !G[i + SZ];
      step++; draw();
      if (G.every(v => !v)) { step = 0; init(); }
    };
  }
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    G.forEach((v, i) => {
      let x = (i % SZ) * TS, y = Math.floor(i / SZ) * TS;
      ctx.fillStyle = v ? '#00ffcc' : '#1a3a2a';
      ctx.shadowColor = v ? '#00ffcc' : 'transparent';
      ctx.shadowBlur = v ? 15 : 0;
      ctx.beginPath(); ctx.roundRect(x + 2, y + 2, TS - 4, TS - 4, 4); ctx.fill();
    });
  }
  init();
};