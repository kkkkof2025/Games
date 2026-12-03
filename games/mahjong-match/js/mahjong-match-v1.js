/**
 * Mahjong Match V1 - Classic
 */
(function createMahjongV1(global) {
  const TILES = ['🀇','🀈','🀉','🀊','🀋','🀌','🀍','🀎','🀏','🀙','🀚','🀛','🀜','🀝','🀞','🀟','🀠','🀡','🀀','🀁','🀂','🀃'];
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let tiles, sel, cols, rows, tw, th, ox, oy, score, pairs, isRun;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      reset(); draw(); setStatus('麻将配对 - 点击两张相同牌消除');
      canvas.addEventListener('click', onClick);
    }
    function reset() {
      cols = 8; rows = 4; tw = 60; th = 70;
      ox = (w - cols * tw) / 2; oy = (h - rows * th) / 2;
      sel = null; score = 0; pairs = 0; isRun = false;
      generateTiles(); hud();
    }
    function generateTiles() {
      const total = cols * rows;
      const numPairs = total / 2;
      const pool = [];
      for (let i = 0; i < numPairs; i++) {
        const t = TILES[i % TILES.length];
        pool.push(t, t);
      }
      shuffle(pool);
      tiles = [];
      for (let i = 0; i < total; i++) {
        tiles.push({ id: i, type: pool[i], removed: false, row: Math.floor(i/cols), col: i%cols });
      }
    }
    function shuffle(a) { for (let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} }
    function canConnect(a, b) {
      // Simple: same type and both visible
      if (a.type !== b.type) return false;
      return true; // In simplified version, any two matching tiles can connect
    }
    function hud() { setHud({ score: score, lives: tiles.filter(t=>!t.removed).length, level: 1, state: isRun?'进行中':'空闲' }); }
    function draw() {
      ctx.fillStyle='#1a2a1a'; ctx.fillRect(0,0,w,h);
      for (const t of tiles) {
        if (t.removed) continue;
        const x = ox + t.col * tw, y = oy + t.row * th;
        // Card background
        ctx.fillStyle = sel && sel.id === t.id ? '#4a6a4a' : '#f5f0e0';
        ctx.strokeStyle = sel && sel.id === t.id ? '#8bc34a' : '#8a7a5a';
        ctx.lineWidth = 2;
        roundRect(ctx, x+2, y+2, tw-4, th-4, 6);
        ctx.fill(); ctx.stroke();
        // Tile character
        ctx.font = '28px serif'; ctx.fillStyle = '#2a1a0a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(t.type, x + tw/2, y + th/2);
      }
      ctx.textBaseline = 'alphabetic';
    }
    function roundRect(ctx, x, y, w2, h2, r) {
      ctx.beginPath(); ctx.moveTo(x+r,y); ctx.lineTo(x+w2-r,y); ctx.arcTo(x+w2,y,x+w2,y+r,r);
      ctx.lineTo(x+w2,y+h2-r); ctx.arcTo(x+w2,y+h2,x+w2-r,y+h2,r); ctx.lineTo(x+r,y+h2);
      ctx.arcTo(x,y+h2,x,y+h2-r,r); ctx.lineTo(x,y+r); ctx.arcTo(x,y,x+r,y,r); ctx.closePath();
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
      if (canConnect(sel, t)) {
        sel.removed = true; t.removed = true; score += 10; pairs++;
        const b = parseInt(localStorage.getItem('best-mahjong-v1') || 0);
        if (score > b) localStorage.setItem('best-mahjong-v1', score);
        if (tiles.every(t2 => t2.removed)) { isRun = false; setStatus('全部消除！得分:' + score); }
        else setStatus('配对成功！+10');
      } else { setStatus('不匹配！'); }
      sel = null; hud(); draw();
    }
    function start() { reset(); isRun = true; draw(); setStatus('开始配对！'); }
    function togglePause() {}
    function restart() { reset(); draw(); setStatus('新局！'); }
    function destroy() { canvas.removeEventListener('click', onClick); }
    return { mount, start, togglePause, restart, destroy };
  }
  global.TTTArcade = global.TTTArcade || {}; global.TTTArcade.createMahjongV1 = createGame;
})(window);
