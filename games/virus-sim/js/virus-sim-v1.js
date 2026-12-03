/**
 * Virus Sim V1 - Spread Simulation
 * Click to infect, watch the virus spread. Goal: infect 100% of the population.
 */
(function createVirusSimV1(global) {
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let grid, cols, rows, cs, isRun, paused, raf, tick, score, infected, total, level;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      reset(); draw(); setStatus('点击放置初始感染点，观察传播！');
      canvas.addEventListener('click', onClick);
    }
    function reset() {
      cs = 8; cols = Math.floor(w / cs); rows = Math.floor(h / cs);
      grid = []; for (let i = 0; i < cols * rows; i++) grid.push({ s: 0, t: 0 }); // 0=healthy,1=infected,2=recovered,3=dead
      tick = 0; score = 0; infected = 0; total = cols * rows; level = 1; isRun = false; paused = false; if(raf)cancelAnimationFrame(raf);
      hud();
    }
    function hud() {
      const healthy = grid.filter(c=>c.s===0).length, inf = grid.filter(c=>c.s===1).length, rec = grid.filter(c=>c.s===2).length, dead = grid.filter(c=>c.s===3).length;
      setHud({ score: inf+rec+dead, lives: healthy, level: level, state: paused?'暂停':isRun?'传播中':'空闲' });
    }
    function draw() {
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const cell = grid[r*cols+c];
        if (cell.s === 0) ctx.fillStyle = '#1a3a1a';
        else if (cell.s === 1) { const age = Math.min(cell.t / 200, 1); ctx.fillStyle = `rgb(${200+55*age|0},${80-60*age|0},0)`; }
        else if (cell.s === 2) ctx.fillStyle = '#2a5a2a';
        else ctx.fillStyle = '#333';
        ctx.fillRect(c * cs, r * cs, cs - 1, cs - 1);
      }
    }
    function update() {
      if (!isRun || paused) return;
      tick++;
      const newGrid = grid.map(c => ({...c}));
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        if (grid[idx].s === 1) {
          newGrid[idx].t++;
          // Try to spread
          const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
          for (const [dr, dc] of dirs) {
            const nr = r+dr, nc = c+dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr*cols+nc].s === 0) {
              if (Math.random() < 0.15) newGrid[nr*cols+nc] = { s: 1, t: 0 };
            }
          }
          // Recover or die
          if (newGrid[idx].t > 150) {
            newGrid[idx].s = Math.random() < 0.85 ? 2 : 3;
          }
        }
      }
      grid = newGrid;
      infected = grid.filter(c => c.s === 1).length;
      score = grid.filter(c => c.s !== 0).length;
      if (tick % 30 === 0) hud();
      if (infected === 0 && isRun) {
        isRun = false;
        const pct = Math.round(score / total * 100);
        const b = parseInt(localStorage.getItem('best-virus-v1') || 0);
        if (pct > b) localStorage.setItem('best-virus-v1', pct);
        setStatus('传播结束！感染率:' + pct + '%');
        hud();
      }
      draw();
      if (isRun) raf = requestAnimationFrame(update);
    }
    function onClick(e) {
      const rect = canvas.getBoundingClientRect(), sx = canvas.width/rect.width, sy = canvas.height/rect.height;
      const mx = (e.clientX-rect.left)*sx, my = (e.clientY-rect.top)*sy;
      const c = Math.floor(mx/cs), r = Math.floor(my/cs);
      if (r >= 0 && r < rows && c >= 0 && c < cols && grid[r*cols+c].s === 0) {
        grid[r*cols+c] = { s: 1, t: 0 };
        if (!isRun) { isRun = true; setStatus('传播开始！'); raf = requestAnimationFrame(update); }
        draw();
      }
    }
    function start() { reset(); draw(); setStatus('点击放置感染点！'); }
    function togglePause() { paused = !paused; if (!paused && isRun) raf = requestAnimationFrame(update); hud(); }
    function restart() { reset(); draw(); setStatus('新模拟！'); }
    function destroy() { if(raf)cancelAnimationFrame(raf); canvas.removeEventListener('click', onClick); }
    return { mount, start, togglePause, restart, destroy };
  }
  global.TTTArcade = global.TTTArcade || {}; global.TTTArcade.createVirusSimV1 = createGame;
})(window);
