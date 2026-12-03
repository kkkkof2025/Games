/**
 * Fractal Zoom V2 - Julia Set Explorer
 * Click to set Julia parameter c, explore infinite Julia sets! Find beautiful patterns for score.
 */
(function createFractalZoomV2(global) {
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let jcx, jcy, zoom, maxIter, cx, cy, isRun, score, challenges, foundCh;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      reset(); setStatus('点击右侧面板选Julia参数，探索分形！');
      canvas.addEventListener('click', onClick);
      canvas.addEventListener('wheel', onWheel, {passive:false});
    }
    function reset() {
      jcx = -0.7; jcy = 0.27015; cx = 0; cy = 0; zoom = 1; maxIter = 80; isRun = false; score = 0;
      challenges = [
        {cx:-0.7,cy:0.27015,label:'经典螺旋',found:false},
        {cx:0.355,cy:0.355,label:'对称花',found:false},
        {cx:-0.8,cy:0.156,label:'兔子',found:false},
        {cx:-0.4,cy:0.6,label:'星尘',found:false},
        {cx:0.285,cy:0.01,label:'闪电',found:false}
      ];
      foundCh = 0;
      hud(); render();
    }
    function hud() { setHud({score:score,lives:foundCh,level:challenges.length-foundCh,state:isRun?'探索':'空闲'}); }
    function julia(px, py) {
      let x = (px - w/2) / (w/4 * zoom) + cx;
      let y = (py - h/2) / (h/4 * zoom) + cy;
      let iter = 0;
      while (x*x + y*y <= 4 && iter < maxIter) {
        const xt = x*x - y*y + jcx;
        y = 2*x*y + jcy; x = xt; iter++;
      }
      return iter;
    }
    function render() {
      const imgData = ctx.createImageData(w, h);
      const step = 2;
      for (let py = 0; py < h; py += step) {
        for (let px = 0; px < w; px += step) {
          const iter = julia(px, py);
          const [r,g,b] = iterToColor(iter);
          for (let dy = 0; dy < step && py+dy < h; dy++) {
            for (let dx = 0; dx < step && px+dx < w; dx++) {
              const idx = ((py+dy)*w+(px+dx))*4;
              imgData.data[idx]=r; imgData.data[idx+1]=g; imgData.data[idx+2]=b; imgData.data[idx+3]=255;
            }
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
      // Challenge panel
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(w - 150, 0, 150, challenges.length * 40 + 30);
      ctx.font = 'bold 12px Chakra Petch'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
      ctx.fillText('Julia参数:', w - 140, 18);
      for (let i = 0; i < challenges.length; i++) {
        const ch = challenges[i];
        ctx.fillStyle = ch.found ? '#4caf50' : '#ff9800';
        ctx.fillText((ch.found ? '✓ ' : '◉ ') + ch.label, w - 140, 38 + i * 40);
      }
      // Info
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, 250, 30);
      ctx.font = '11px Barlow'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
      ctx.fillText('c = ' + jcx.toFixed(4) + ' + ' + jcy.toFixed(4) + 'i  缩放:' + zoom.toFixed(1) + 'x', 10, 18);
    }
    function iterToColor(iter) {
      if (iter >= maxIter) return [0, 0, 0];
      const t = iter / maxIter;
      const r = (Math.sin(t * 6.28 + 0) * 127 + 128) | 0;
      const g = (Math.sin(t * 6.28 + 2.09) * 127 + 128) | 0;
      const b = (Math.sin(t * 6.28 + 4.19) * 127 + 128) | 0;
      return [r, g, b];
    }
    function onClick(e) {
      const rect = canvas.getBoundingClientRect(), sx = canvas.width/rect.width, sy = canvas.height/rect.height;
      const mx = (e.clientX-rect.left)*sx, my = (e.clientY-rect.top)*sy;
      // Check challenge buttons
      if (mx > w - 150) {
        const idx = Math.floor((my - 25) / 40);
        if (idx >= 0 && idx < challenges.length) {
          jcx = challenges[idx].cx; jcy = challenges[idx].cy;
          zoom = 1; cx = 0; cy = 0;
          if (!challenges[idx].found) {
            challenges[idx].found = true; foundCh++; score += 200;
            const b = parseInt(localStorage.getItem('best-fractal-v2') || 0);
            if (score > b) localStorage.setItem('best-fractal-v2', score);
            setStatus('发现 ' + challenges[idx].label + '！+200');
          }
          isRun = true; hud(); render(); return;
        }
      }
      // Zoom in
      cx += (mx - w/2) / (w/4 * zoom);
      cy += (my - h/2) / (h/4 * zoom);
      zoom *= 2; maxIter = Math.min(200, maxIter + 10);
      hud(); render();
    }
    function onWheel(e) {
      e.preventDefault();
      if (e.deltaY < 0) { zoom *= 1.5; maxIter = Math.min(200, maxIter + 5); }
      else { zoom = Math.max(0.5, zoom / 1.5); maxIter = Math.max(50, maxIter - 5); }
      hud(); render();
    }
    function start() { reset(); setStatus('选择Julia参数开始！'); }
    function togglePause() {}
    function restart() { reset(); setStatus('重新开始！'); }
    function destroy() { canvas.removeEventListener('click', onClick); canvas.removeEventListener('wheel', onWheel); }
    return { mount, start, togglePause, restart, destroy };
  }
  global.TTTArcade = global.TTTArcade || {}; global.TTTArcade.createFractalZoomV2 = createGame;
})(window);
