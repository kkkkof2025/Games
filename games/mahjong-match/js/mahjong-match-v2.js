/**
 * Mahjong Match V2 - Time Attack
 */
(function createMahjongV2(global) {
  const TILES = ['🀇','🀈','🀉','🀊','🀋','🀌','🀍','🀎','🀏','🀙','🀚','🀛','🀜','🀝','🀞','🀟','🀠','🀡','🀀','🀁','🀂','🀃'];
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let tiles, sel, cols, rows, tw, th, ox, oy, score, timeLeft, isRun, raf, lastTime;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      reset(); draw(); setStatus('限时挑战 - 60秒内尽可能多消除！');
      canvas.addEventListener('click', onClick);
    }
    function reset() {
      cols = 10; rows = 5; tw = 52; th = 62;
      ox = (w - cols * tw) / 2; oy = (h - rows * th) / 2 - 10;
      sel = null; score = 0; timeLeft = 60; isRun = false; if(raf)cancelAnimationFrame(raf);
      generateTiles(); hud();
    }
    function generateTiles() {
      const total = cols * rows;
      const numPairs = total / 2;
      const pool = [];
      for (let i = 0; i < numPairs; i++) { const t = TILES[i % TILES.length]; pool.push(t, t); }
      shuffle(pool);
      tiles = [];
      for (let i = 0; i < total; i++) tiles.push({ id: i, type: pool[i], removed: false });
    }
    function shuffle(a) { for (let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} }
    function hud() { setHud({ score: score, lives: Math.ceil(timeLeft), level: tiles.filter(t=>!t.removed).length, state: isRun?'进行中':(timeLeft<=0?'结束':'空闲') }); }
    function draw() {
      ctx.fillStyle='#1a1a2e'; ctx.fillRect(0,0,w,h);
      // Timer bar
      const barW = w - 40, barH = 12;
      ctx.fillStyle='#333'; ctx.fillRect(20,10,barW,barH);
      ctx.fillStyle = timeLeft > 10 ? '#4caf50' : '#e53935';
      ctx.fillRect(20,10,barW*(timeLeft/60),barH);
      ctx.font='bold 14px Chakra Petch'; ctx.fillStyle='#fff'; ctx.textAlign='center';
      ctx.fillText(Math.ceil(timeLeft)+'秒', w/2, 36);
      for (const t of tiles) {
        if (t.removed) continue;
        const col = t.id % cols, row = Math.floor(t.id / cols);
        const x = ox + col * tw, y = oy + row * th;
        ctx.fillStyle = sel && sel.id === t.id ? '#4a6a4a' : '#f5f0e0';
        ctx.strokeStyle = sel && sel.id === t.id ? '#8bc34a' : '#8a7a5a';
        ctx.lineWidth = 2;
        roundRect(ctx, x+2, y+2, tw-4, th-4, 5);
        ctx.fill(); ctx.stroke();
        ctx.font = '24px serif'; ctx.fillStyle = '#2a1a0a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(t.type, x + tw/2, y + th/2);
      }
      ctx.textBaseline = 'alphabetic';
    }
    function roundRect(ctx, x, y, w2, h2, r) {
      ctx.beginPath(); ctx.moveTo(x+r,y); ctx.lineTo(x+w2-r,y); ctx.arcTo(x+w2,y,x+w2,y+r,r);
      ctx.lineTo(x+w2,y+h2-r); ctx.arcTo(x+w2,y+h2,x+w2-r,y+h2,r); ctx.lineTo(x+r,y+h2);
      ctx.arcTo(x,y+h2,x,y+h2-r,r); ctx.lineTo(x,y+r); ctx.arcTo(x,y,x+r,y,r); ctx.closePath();
    }
    function update() {
      if (!isRun) return;
      const now = Date.now();
      if (lastTime) { const dt = (now - lastTime) / 1000; timeLeft -= dt; }
      lastTime = now;
      if (timeLeft <= 0) {
        timeLeft = 0; isRun = false;
        const b = parseInt(localStorage.getItem('best-mahjong-v2') || 0);
        if (score > b) localStorage.setItem('best-mahjong-v2', score);
        setStatus('时间到！得分:' + score);
        hud(); draw(); return;
      }
      hud(); draw(); raf = requestAnimationFrame(update);
    }
    function onClick(e) {
      if (!isRun) return;
      const rect = canvas.getBoundingClientRect(), sx = canvas.width/rect.width, sy = canvas.height/rect.height;
      const mx = (e.clientX-rect.left)*sx, my = (e.clientY-rect.top)*sy;
      const col = Math.floor((mx-ox)/tw), row = Math.floor((my-oy)/th);
      if (col < 0 || col >= cols || row < 0 || row >= rows) return;
      const t = tiles[row * cols + col];
      if (t.removed) return;
      if (!sel) { sel = t; draw(); return; }
      if (sel.id === t.id) { sel = null; draw(); return; }
      if (sel.type === t.type) {
        sel.removed = true; t.removed = true; score += 10 + Math.floor(timeLeft / 3);
        setStatus('配对！+' + (10 + Math.floor(timeLeft / 3)));
      } else { setStatus('不匹配'); }
      sel = null; hud(); draw();
    }
    function start() { reset(); isRun = true; lastTime = null; setStatus('限时挑战开始！'); raf = requestAnimationFrame(update); }
    function togglePause() { isRun = !isRun; if (isRun) { lastTime = null; raf = requestAnimationFrame(update); } }
    function restart() { reset(); draw(); setStatus('准备就绪'); }
    function destroy() { if(raf)cancelAnimationFrame(raf); canvas.removeEventListener('click', onClick); }
    return { mount, start, togglePause, restart, destroy };
  }
  global.TTTArcade = global.TTTArcade || {}; global.TTTArcade.createMahjongV2 = createGame;
})(window);
