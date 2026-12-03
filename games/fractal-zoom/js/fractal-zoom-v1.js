/**
 * Fractal Zoom V1 - Mandelbrot Set
 * Click to zoom in, scroll to zoom, drag to pan. Find hidden waypoints for score!
 */
(function createFractalZoomV1(global) {
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let cx, cy, zoom, maxIter, isRun, raf, rendering, imgData, targets, found, score;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      reset(); setStatus('点击缩放，寻找隐藏目标点！');
      canvas.addEventListener('click', onClick);
      canvas.addEventListener('wheel', onWheel, {passive:false});
    }
    function reset() {
      cx = -0.5; cy = 0; zoom = 1; maxIter = 80; isRun = false; if(raf)cancelAnimationFrame(raf);
      rendering = false; score = 0; found = 0;
      generateTargets();
      hud(); render();
    }
    function generateTargets() {
      targets = [
        {x:-0.75,y:0.1,found:false,label:'海马谷'},
        {x:-0.16,y:1.035,found:false,label:'螺旋岛'},
        {x:-1.25,y:0.02,found:false,label:'迷你集'},
        {x:0.28,y:0.008,found:false,label:'象鼻'},
        {x:-0.1,y:0.65,found:false,label:'花冠'}
      ];
    }
    function hud() { setHud({score:score,lives:found,level:targets.length-found,state:isRun?'探索':'空闲'}); }
    function mandelbrot(px, py) {
      const x0 = (px - w/2) / (w/4 * zoom) + cx;
      const y0 = (py - h/2) / (h/4 * zoom) + cy;
      let x = 0, y = 0, iter = 0;
      while (x*x + y*y <= 4 && iter < maxIter) {
        const xt = x*x - y*y + x0;
        y = 2*x*y + y0; x = xt; iter++;
      }
      return iter;
    }
    function render() {
      imgData = ctx.createImageData(w, h);
      const step = rendering ? 4 : 2;
      for (let py = 0; py < h; py += step) {
        for (let px = 0; px < w; px += step) {
          const iter = mandelbrot(px, py);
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
      // Draw targets
      for (const t of targets) {
        const sx = (t.x - cx) * w/4 * zoom + w/2;
        const sy = (t.y - cy) * h/4 * zoom + h/2;
        if (sx > 0 && sx < w && sy > 0 && sy < h) {
          ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI*2);
          ctx.fillStyle = t.found ? '#4caf5080' : '#ff980060';
          ctx.fill();
          ctx.strokeStyle = t.found ? '#4caf50' : '#ff9800';
          ctx.lineWidth = 2; ctx.stroke();
        }
      }
      // Info
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, 200, 40);
      ctx.font = '12px Barlow'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
      ctx.fillText('缩放: ' + zoom.toExponential(2) + 'x  迭代: ' + maxIter, 10, 15);
      ctx.fillText('中心: ' + cx.toFixed(6) + ', ' + cy.toFixed(6), 10, 32);
    }
    function iterToColor(iter) {
      if (iter >= maxIter) return [0, 0, 0];
      const t = iter / maxIter;
      return [(t * 9 * 255) % 255 | 0, (t * 3 * 255) % 255 | 0, (t * 7 * 255) % 255 | 0];
    }
    function onClick(e) {
      const rect = canvas.getBoundingClientRect(), sx = canvas.width/rect.width, sy = canvas.height/rect.height;
      const mx = (e.clientX-rect.left)*sx, my = (e.clientY-rect.top)*sy;
      // Check targets
      for (const t of targets) {
        if (t.found) continue;
        const tsx = (t.x - cx) * w/4 * zoom + w/2;
        const tsy = (t.y - cy) * h/4 * zoom + h/2;
        if (Math.hypot(mx-tsx, my-tsy) < 15) {
          t.found = true; found++; score += 100 * Math.round(zoom);
          const b = parseInt(localStorage.getItem('best-fractal-v1') || 0);
          if (score > b) localStorage.setItem('best-fractal-v1', score);
          setStatus('发现 ' + t.label + '！+' + (100*Math.round(zoom)));
        }
      }
      // Zoom in at click point
      cx += (mx - w/2) / (w/4 * zoom);
      cy += (my - h/2) / (h/4 * zoom);
      zoom *= 2; maxIter = Math.min(200, maxIter + 10);
      isRun = true; hud(); render();
    }
    function onWheel(e) {
      e.preventDefault();
      if (e.deltaY < 0) { zoom *= 1.5; maxIter = Math.min(200, maxIter + 5); }
      else { zoom = Math.max(0.5, zoom / 1.5); maxIter = Math.max(50, maxIter - 5); }
      hud(); render();
    }
    function start() { reset(); setStatus('开始探索分形！'); }
    function togglePause() {}
    function restart() { reset(); setStatus('重新开始！'); }
    function destroy() { if(raf)cancelAnimationFrame(raf); canvas.removeEventListener('click',onClick); canvas.removeEventListener('wheel',onWheel); }
    return { mount, start, togglePause, restart, destroy };
  }
  global.TTTArcade = global.TTTArcade || {}; global.TTTArcade.createFractalZoomV1 = createGame;
})(window);
