/**
 * Pulse Wave V1 - Classic
 * 经典模式：点击画布发射圆形脉冲波，消灭目标点。波纹会扩散并反弹。
 */
(function createPulseV1(global) {
  // --- Config ---
  var CELL = 40;          // virtual grid cell (logical spacing)
  var TARGET_COUNT_BASE = 8;
  var PULSE_SPEED = 5;    // px per frame
  var PULSE_MAX_R = 320;  // max radius before fade
  var PULSE_COOLDOWN = 400; // ms between shots
  var LEVEL_TARGET_INC = 4;

  // --- Palette ---
  var C = {
    bg:        '#060f1c',
    bgGrad:    '#0d2236',
    grid:      '#0f2840',
    target:    '#ff6b6b',
    targetGlow:'rgba(255,107,107,0.35)',
    pulse:     '#3cd0ff',
    pulseGlow: 'rgba(60,208,255,0.5)',
    pulseFade: 'rgba(60,208,255,0)',
    combo:     '#ffc857',
    comboGlow: 'rgba(255,200,87,0.4)',
    text:      '#e6f5ff',
    muted:     '#9db9c9',
    ok:        '#3ee58c',
    danger:    '#ff6f61'
  };

  function createGame() {
    var canvas, ctx;
    var W, H;
    var targets  = [];
    var pulses  = [];
    var score   = 0;
    var level   = 1;
    var combo   = 0;
    var lastShot= 0;
    var isRunning = false;
    var isPaused  = false;
    var animId;
    var setHudFn, setStatusFn;

    // mouse-follower source (optional visual)
    var sourceX = 0, sourceY = 0;
    var mouseOnCanvas = false;

    // ── mount ──────────────────────────────────────────────────────────
    function mount(opts) {
      canvas    = opts.canvas;
      ctx       = canvas.getContext('2d');
      setHudFn  = opts.setHud;
      setStatusFn = opts.setStatus;

      W = canvas.width;
      H = canvas.height;
      sourceX = W / 2;
      sourceY = H - 60;

      // mouse tracking
      canvas.addEventListener('mousemove', onMouseMove);
      canvas.addEventListener('click',     onClick);
      canvas.addEventListener('touchstart', onTouch, { passive: false });

      reset();
      draw();
      setStatusFn('按"开始"开始游戏');
    }

    function reset() {
      stopLoop();
      targets  = [];
      pulses   = [];
      score    = 0;
      level    = 1;
      combo    = 0;
      isRunning = false;
      isPaused  = false;
      spawnTargets();
      updateHud();
    }

    function spawnTargets() {
      targets = [];
      var count = TARGET_COUNT_BASE + (level - 1) * LEVEL_TARGET_INC;
      var margin = 50;
      for (var i = 0; i < count; i++) {
        targets.push({
          x: margin + Math.random() * (W - margin * 2),
          y: margin + Math.random() * (H - margin * 2 - 60),
          r: 10,
          alive: true,
          alpha: 1
        });
      }
    }

    function updateHud() {
      setHudFn({
        score: score,
        lives: '-',
        level: level,
        state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲'
      });
    }

    // ── Input ─────────────────────────────────────────────────────────
    function onMouseMove(e) {
      var rect = canvas.getBoundingClientRect();
      var scaleX = W / rect.width;
      var scaleY = H / rect.height;
      sourceX = (e.clientX - rect.left) * scaleX;
      sourceY = (e.clientY - rect.top)  * scaleY;
      mouseOnCanvas = true;
    }

    function onClick(e) {
      if (!isRunning || isPaused) return;
      var rect = canvas.getBoundingClientRect();
      var scaleX = W / rect.width;
      var scaleY = H / rect.height;
      var cx = (e.clientX - rect.left) * scaleX;
      var cy = (e.clientY - rect.top)  * scaleY;
      fire(cx, cy);
    }

    function onTouch(e) {
      e.preventDefault();
      if (!isRunning || isPaused) return;
      var rect = canvas.getBoundingClientRect();
      var scaleX = W / rect.width;
      var scaleY = H / rect.height;
      var t = e.touches[0];
      fire((t.clientX - rect.left) * scaleX, (t.clientY - rect.top) * scaleY);
    }

    function fire(cx, cy) {
      var now = performance.now();
      if (now - lastShot < PULSE_COOLDOWN) return;
      lastShot = now;
      pulses.push({ x: cx, y: cy, r: 0, alive: true });
    }

    // ── Game loop ─────────────────────────────────────────────────────
    function loop() {
      if (!isRunning || isPaused) return;
      update();
      draw();
      animId = requestAnimationFrame(loop);
    }

    function stopLoop() {
      if (animId) { cancelAnimationFrame(animId); animId = null; }
    }

    function update() {
      // advance pulses
      for (var i = 0; i < pulses.length; i++) {
        var p = pulses[i];
        p.r += PULSE_SPEED;
        if (p.r > PULSE_MAX_R) {
          p.alive = false;
          combo = 0; // reset combo when pulse fully dissipates
        }
      }

      // hit detection: pulse ring vs targets
      for (var j = 0; j < targets.length; j++) {
        var t = targets[j];
        if (!t.alive) continue;
        for (var k = 0; k < pulses.length; k++) {
          var p = pulses[k];
          if (!p.alive) continue;
          // ring thickness: pulse ring is from r-3 to r+3
          var dist = Math.hypot(t.x - p.x, t.y - p.y);
          if (Math.abs(dist - p.r) < 16) {
            t.alive = false;
            combo++;
            var pts = 10 * combo;
            score += pts;
            updateHud();
          }
        }
      }

      // fade dead targets
      for (var m = 0; m < targets.length; m++) {
        if (!targets[m].alive && targets[m].alpha > 0) {
          targets[m].alpha -= 0.06;
        }
      }

      // level up when all targets gone
      if (targets.every(function(t) { return !t.alive; })) {
        levelUp();
      }
    }

    function levelUp() {
      level++;
      spawnTargets();
      setStatusFn('第 ' + level + ' 关开始！');
      updateHud();
    }

    // ── Draw ──────────────────────────────────────────────────────────
    function draw() {
      // background
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);

      // subtle radial vignette
      var vignette = ctx.createRadialGradient(W/2, H/2, H*0.2, W/2, H/2, H*0.8);
      vignette.addColorStop(0, 'rgba(13,34,54,0)');
      vignette.addColorStop(1, 'rgba(0,0,0,0.5)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, W, H);

      // grid dots
      ctx.fillStyle = C.grid;
      var gs = 40;
      for (var gx = gs; gx < W; gx += gs) {
        for (var gy = gs; gy < H; gy += gs) {
          ctx.beginPath();
          ctx.arc(gx, gy, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // pulses (draw from oldest to newest so newer pulses render on top)
      for (var pi = 0; pi < pulses.length; pi++) {
        var p = pulses[pi];
        if (!p.alive) continue;
        var t = Math.min(p.r / PULSE_MAX_R, 1);
        var alpha = 1 - t;

        // outer glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(60,208,255,' + (alpha * 0.25) + ')';
        ctx.lineWidth = 14;
        ctx.stroke();

        // mid ring
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(60,208,255,' + (alpha * 0.6) + ')';
        ctx.lineWidth = 5;
        ctx.stroke();

        // inner bright ring
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(180,240,255,' + (alpha * 0.9) + ')';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // dead pulses cleanup
      for (var pj = pulses.length - 1; pj >= 0; pj--) {
        if (!pulses[pj].alive) { pulses.splice(pj, 1); }
      }

      // targets
      for (var ti = 0; ti < targets.length; ti++) {
        var target = targets[ti];
        if (target.alpha <= 0) continue;
        var a = target.alpha;

        // glow
        ctx.beginPath();
        ctx.arc(target.x, target.y, target.r + 8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,107,107,' + (a * 0.3) + ')';
        ctx.fill();

        // body
        ctx.beginPath();
        ctx.arc(target.x, target.y, target.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,107,107,' + a + ')';
        ctx.fill();

        // inner highlight
        ctx.beginPath();
        ctx.arc(target.x - 3, target.y - 3, target.r * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + (a * 0.4) + ')';
        ctx.fill();
      }

      // source crosshair (shows where next pulse fires)
      if (isRunning && !isPaused) {
        ctx.save();
        ctx.strokeStyle = 'rgba(60,208,255,0.7)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        // outer ring
        ctx.beginPath();
        ctx.arc(sourceX, sourceY, 14, 0, Math.PI * 2);
        ctx.stroke();
        // crosshair lines
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(sourceX - 20, sourceY); ctx.lineTo(sourceX - 6, sourceY);
        ctx.moveTo(sourceX + 6,  sourceY); ctx.lineTo(sourceX + 20, sourceY);
        ctx.moveTo(sourceX, sourceY - 20); ctx.lineTo(sourceX, sourceY - 6);
        ctx.moveTo(sourceX, sourceY + 6);  ctx.lineTo(sourceX, sourceY + 20);
        ctx.stroke();
        ctx.restore();
      }

      // combo badge
      if (combo > 1) {
        var cx2 = sourceX;
        var cy2 = sourceY - 50;
        ctx.font = 'bold 18px "Chakra Petch", "Barlow", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = C.comboGlow;
        ctx.fillRect(cx2 - 40, cy2 - 14, 80, 28);
        ctx.fillStyle = C.combo;
        ctx.fillText('x' + combo + ' 连击!', cx2, cy2 + 6);
      }

      // level indicator bottom-right
      ctx.font = '14px "Chakra Petch", "Barlow", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = C.muted;
      ctx.fillText('关卡 ' + level, W - 16, H - 16);
    }

    // ── Public controls ───────────────────────────────────────────────
    function start() {
      if (isRunning) return;
      isRunning = true;
      isPaused  = false;
      updateHud();
      setStatusFn('点击画布发射脉冲波！');
      loop();
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      if (isPaused) {
        stopLoop();
        setStatusFn('已暂停');
      } else {
        setStatusFn('继续游戏中...');
        loop();
      }
      updateHud();
    }

    function restart() {
      stopLoop();
      reset();
      draw();
      setStatusFn('按"开始"开始游戏');
    }

    function destroy() {
      stopLoop();
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click',     onClick);
      canvas.removeEventListener('touchstart', onTouch);
    }

    return { mount, start, togglePause, restart, destroy };
  }

  global.PulseArcade = global.PulseArcade || {};
  global.PulseArcade.createPulseV1 = createGame;
})(window);
