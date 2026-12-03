/**
 * Phase Shift V1 - Dual Phase
 * Player auto-runs right. Obstacles are blue or orange. Space to switch phase.
 * Same-phase obstacles are solid; opposite-phase obstacles are passable.
 */
(function createPhaseShiftV1(global) {
  const PHASE_COLORS = ['#2196f3', '#ff9800'];
  const BG_COLORS = ['#0a1929', '#1a1200'];
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let player, phase, obstacles, score, speed, isRun, paused, raf, spawnTimer;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      reset(); draw(); setStatus('空格切换相位，穿越障碍！');
      document.addEventListener('keydown', onKey);
      canvas.addEventListener('touchstart', onTouch);
    }
    function reset() {
      player = { x: 120, y: h / 2, vy: 0, size: 24 };
      phase = 0; obstacles = []; score = 0; speed = 3; isRun = false; paused = false; spawnTimer = 0; if(raf)cancelAnimationFrame(raf);
      hud();
    }
    function hud() { setHud({ score: score, lives: phase===0?1:2, level: Math.floor(score/500)+1, state: paused?'暂停':isRun?'进行中':'空闲' }); }
    function draw() {
      // Background based on current phase
      ctx.fillStyle = BG_COLORS[phase]; ctx.fillRect(0, 0, w, h);
      // Grid lines
      ctx.strokeStyle = phase === 0 ? 'rgba(33,150,243,0.1)' : 'rgba(255,152,0,0.1)'; ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      // Obstacles
      for (const ob of obstacles) {
        const samePhase = ob.phase === phase;
        ctx.fillStyle = samePhase ? PHASE_COLORS[ob.phase] : PHASE_COLORS[ob.phase] + '40';
        ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
        if (samePhase) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(ob.x, ob.y, ob.w, ob.h); }
      }
      // Player
      ctx.fillStyle = PHASE_COLORS[phase];
      ctx.beginPath(); ctx.arc(player.x, player.y, player.size, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      // Phase indicator
      ctx.font = 'bold 14px Chakra Petch'; ctx.fillStyle = PHASE_COLORS[phase]; ctx.textAlign = 'left';
      ctx.fillText('相位: ' + (phase === 0 ? '蓝' : '橙'), 10, 20);
    }
    function update() {
      if (!isRun || paused) return;
      score += 1; speed = 3 + score / 500;
      // Gravity on player
      player.vy += 0.4; player.y += player.vy;
      if (player.y > h - player.size) { player.y = h - player.size; player.vy = -8; }
      if (player.y < player.size) { player.y = player.size; player.vy = 0; }
      // Spawn obstacles
      spawnTimer++;
      if (spawnTimer > Math.max(40, 80 - score / 50)) {
        spawnTimer = 0;
        const ph = Math.random() < 0.5 ? 0 : 1;
        const oh = 40 + Math.random() * 80;
        const oy = Math.random() * (h - oh);
        obstacles.push({ x: w + 20, y: oy, w: 30 + Math.random() * 20, h: oh, phase: ph });
      }
      // Move obstacles
      for (const ob of obstacles) ob.x -= speed;
      obstacles = obstacles.filter(ob => ob.x + ob.w > -10);
      // Collision (only with same-phase obstacles)
      for (const ob of obstacles) {
        if (ob.phase !== phase) continue;
        if (player.x + player.size > ob.x && player.x - player.size < ob.x + ob.w &&
            player.y + player.size > ob.y && player.y - player.size < ob.y + ob.h) {
          isRun = false;
          const b = parseInt(localStorage.getItem('best-phase-v1') || 0);
          if (score > b) localStorage.setItem('best-phase-v1', score);
          setStatus('碰撞！得分:' + score);
          hud(); draw(); return;
        }
      }
      hud(); draw();
      if (isRun) raf = requestAnimationFrame(update);
    }
    function onKey(e) {
      if (e.code === 'Space') { e.preventDefault(); phase = 1 - phase; draw(); }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { player.vy = -7; }
    }
    function onTouch(e) { e.preventDefault(); phase = 1 - phase; player.vy = -5; draw(); }
    function start() { reset(); isRun = true; setStatus('切换相位！'); raf = requestAnimationFrame(update); }
    function togglePause() { paused = !paused; if (!paused && isRun) raf = requestAnimationFrame(update); hud(); }
    function restart() { reset(); draw(); setStatus('准备！'); }
    function destroy() { if(raf)cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey); canvas.removeEventListener('touchstart', onTouch); }
    return { mount, start, togglePause, restart, destroy };
  }
  global.TTTArcade = global.TTTArcade || {}; global.TTTArcade.createPhaseShiftV1 = createGame;
})(window);
