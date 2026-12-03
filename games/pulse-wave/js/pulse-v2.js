/**
 * Pulse Wave V2 - Multi-Wave
 * 多波形模式：支持圆形/方形/三角形脉冲，障碍物反射，连击奖励
 */
(function createPulseV2(global) {
  // --- Config ---
  var PULSE_SPEED   = 6;
  var PULSE_MAX_R   = 300;
  var PULSE_COOLDOWN= 350;
  var TARGET_COUNT_BASE = 10;
  var LEVEL_TARGET_INC  = 5;
  var OBSTACLE_COUNT_BASE= 3;

  // Wave types
  var WAVE_CIRCLE  = 'circle';
  var WAVE_SQUARE  = 'square';
  var WAVE_TRIANGLE= 'triangle';

  // --- Palette ---
  var C = {
    bg:         '#060f1c',
    grid:       '#0f2840',
    target:     '#ff6b6b',
    targetGlow: 'rgba(255,107,107,0.35)',
    waveCircle:  '#3cd0ff',   // cyan
    waveSquare:  '#c084fc',   // purple
    waveTriangle:'#fb923c',   // orange
    obstacle:    '#475569',
    obstacleEdge:'#94a3b8',
    combo:       '#ffc857',
    comboGlow:   'rgba(255,200,87,0.4)',
    reflectFlash:'rgba(251,191,36,0.6)',
    text:        '#e6f5ff',
    muted:       '#9db9c9',
    ok:          '#3ee58c'
  };

  function createGame() {
    var canvas, ctx;
    var W, H;
    var targets   = [];
    var pulses    = [];
    var obstacles = [];
    var score     = 0;
    var level     = 1;
    var combo     = 0;
    var waveType  = WAVE_CIRCLE;
    var reflectMode = true;  // true = bounce off walls, false = pass through
    var lastShot  = 0;
    var isRunning = false;
    var isPaused  = false;
    var animId;
    var setHudFn, setStatusFn;
    var sourceX = 0, sourceY = 0;
    var comboTimers = []; // floating "+pts" popups

    // ── mount ──────────────────────────────────────────────────────────
    function mount(opts) {
      canvas     = opts.canvas;
      ctx        = canvas.getContext('2d');
      setHudFn   = opts.setHud;
      setStatusFn= opts.setStatus;

      W = canvas.width;
      H = canvas.height;
      sourceX = W / 2;
      sourceY = H - 60;

      canvas.addEventListener('mousemove', onMouseMove);
      canvas.addEventListener('click',    onClick);
      canvas.addEventListener('touchstart', onTouch, { passive: false });
      document.addEventListener('keydown',  onKey);

      reset();
      draw();
      setStatusFn('按"开始"开始游戏\n[1]圆形 [2]方形 [3]三角形 [空格]切换反射模式');
    }

    function reset() {
      stopLoop();
      targets   = [];
      pulses    = [];
      obstacles = [];
      score     = 0;
      level     = 1;
      combo     = 0;
      waveType  = WAVE_CIRCLE;
      reflectMode = true;
      isRunning = false;
      isPaused  = false;
      comboTimers = [];
      generateObstacles();
      spawnTargets();
      updateHud();
    }

    function generateObstacles() {
      obstacles = [];
      var count = OBSTACLE_COUNT_BASE + (level - 1) * 2;
      var margin = 60;
      for (var i = 0; i < count; i++) {
        var w = 50 + Math.random() * 80;
        var h = 20 + Math.random() * 40;
        var x, y, ok;
        var attempts = 0;
        do {
          x = margin + Math.random() * (W - margin * 2 - w);
          y = margin + Math.random() * (H - margin * 2 - h);
          ok = true;
          // keep away from center spawn area
          var cx = W / 2, cy = H / 2;
          if (Math.abs(x + w/2 - cx) < 120 && Math.abs(y + h/2 - cy) < 120) ok = false;
          // keep away from edges
          if (x < 20 || x + w > W - 20 || y < 20 || y + h > H - 20) ok = false;
          attempts++;
        } while (!ok && attempts < 50);
        obstacles.push({ x: x, y: y, w: w, h: h });
      }
    }

    function spawnTargets() {
      targets = [];
      var count = TARGET_COUNT_BASE + (level - 1) * LEVEL_TARGET_INC;
      var margin = 50;
      for (var i = 0; i < count; i++) {
        var tx, ty, ok;
        var tries = 0;
        do {
          tx = margin + Math.random() * (W - margin * 2);
          ty = margin + Math.random() * (H - margin * 2 - 60);
          ok = true;
          // not inside obstacle
          for (var oi = 0; oi < obstacles.length; oi++) {
            var ob = obstacles[oi];
            if (tx > ob.x - 15 && tx < ob.x + ob.w + 15 &&
                ty > ob.y - 15 && ty < ob.y + ob.h + 15) {
              ok = false; break;
            }
          }
          tries++;
        } while (!ok && tries < 50);
        targets.push({ x: tx, y: ty, r: 10, alive: true, alpha: 1 });
      }
    }

    function updateHud() {
      var waveLabel = waveType === WAVE_CIRCLE ? '圆形' :
                      waveType === WAVE_SQUARE  ? '方形' : '三角形';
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
      sourceX = (e.clientX - rect.left) * (W / rect.width);
      sourceY = (e.clientY - rect.top)  * (H / rect.height);
    }

    function onClick(e) {
      if (!isRunning || isPaused) return;
      var rect = canvas.getBoundingClientRect();
      fire((e.clientX - rect.left) * (W / rect.width),
           (e.clientY - rect.top)  * (H / rect.height));
    }

    function onTouch(e) {
      e.preventDefault();
      if (!isRunning || isPaused) return;
      var rect = canvas.getBoundingClientRect();
      var t = e.touches[0];
      fire((t.clientX - rect.left) * (W / rect.width),
           (t.clientY - rect.top)  * (H / rect.height));
    }

    function onKey(e) {
      if (e.code === 'Digit1' || e.code === 'Numpad1') { waveType = WAVE_CIRCLE;   setStatusFn('波形：圆形  ' + (reflectMode ? '反射模式' : '穿透模式')); updateHud(); draw(); }
      if (e.code === 'Digit2' || e.code === 'Numpad2') { waveType = WAVE_SQUARE;   setStatusFn('波形：方形  ' + (reflectMode ? '反射模式' : '穿透模式')); updateHud(); draw(); }
      if (e.code === 'Digit3' || e.code === 'Numpad3') { waveType = WAVE_TRIANGLE; setStatusFn('波形：三角形  ' + (reflectMode ? '反射模式' : '穿透模式')); updateHud(); draw(); }
      if (e.code === 'Space') {
        e.preventDefault();
        reflectMode = !reflectMode;
        var modeLabel = reflectMode ? '反射模式' : '穿透模式';
        setStatusFn('波形：' + waveLabel() + '  ' + modeLabel);
      }
    }

    function waveLabel() {
      return waveType === WAVE_CIRCLE ? '圆形' :
             waveType === WAVE_SQUARE  ? '方形' : '三角形';
    }

    function fire(cx, cy) {
      var now = performance.now();
      if (now - lastShot < PULSE_COOLDOWN) return;
      lastShot = now;
      pulses.push({
        x: cx, y: cy,
        r: 0,
        type: waveType,
        alive: true,
        bounced: false
      });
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

        // wall bounce (square/triangle only in reflect mode)
        if (reflectMode && p.type !== WAVE_CIRCLE) {
          if (p.x - p.r < 0 || p.x + p.r > W) p.bounced = !p.bounced;
          if (p.y - p.r < 0 || p.y + p.r > H) p.bounced = !p.bounced;
        }

        if (p.r > PULSE_MAX_R) p.alive = false;
      }

      // obstacle hit detection for square wave
      if (reflectMode) {
        for (var pi = 0; pi < pulses.length; pi++) {
          var pulse = pulses[pi];
          if (!pulse.alive) continue;
          if (pulse.type === WAVE_SQUARE || pulse.type === WAVE_TRIANGLE) {
            for (var oi = 0; oi < obstacles.length; oi++) {
              var ob = obstacles[oi];
              // square/triangle pulse hits obstacle edge -> reflect/bounce
              if (pulse.x + pulse.r > ob.x && pulse.x - pulse.r < ob.x + ob.w &&
                  pulse.y + pulse.r > ob.y && pulse.y - pulse.r < ob.y + ob.h) {
                pulse.bounced = !pulse.bounced;
                pulse.alive = false; // consume pulse on obstacle hit
                spawnReflectParticles(ob.x + ob.w/2, ob.y + ob.h/2);
              }
            }
          }
        }
      }

      // hit detection: pulse ring vs targets
      for (var j = 0; j < targets.length; j++) {
        var t = targets[j];
        if (!t.alive) continue;
        for (var k = 0; k < pulses.length; k++) {
          var p2 = pulses[k];
          if (!p2.alive) continue;

          var dist = Math.hypot(t.x - p2.x, t.y - p2.y);
          var ringWidth = p2.type === WAVE_CIRCLE ? 16 :
                          p2.type === WAVE_SQUARE ? 20 : 18;

          if (Math.abs(dist - p2.r) < ringWidth) {
            t.alive = false;
            combo++;
            var basePts = p2.type === WAVE_CIRCLE   ? 10 :
                          p2.type === WAVE_SQUARE   ? 15 : 20;
            var pts = basePts * combo;
            score += pts;
            // floating popup
            comboTimers.push({
              x: t.x, y: t.y,
              text: '+' + pts,
              alpha: 1,
              vy: -1.5
            });
            updateHud();
          }
        }
      }

      // fade dead targets & floating popups
      for (var m = 0; m < targets.length; m++) {
        if (!targets[m].alive && targets[m].alpha > 0) {
          targets[m].alpha -= 0.06;
        }
      }
      for (var ci = comboTimers.length - 1; ci >= 0; ci--) {
        var ct = comboTimers[ci];
        ct.y += ct.vy;
        ct.alpha -= 0.025;
        if (ct.alpha <= 0) comboTimers.splice(ci, 1);
      }

      // level up
      if (targets.every(function(t) { return !t.alive; })) {
        levelUp();
      }
    }

    // Reflect particles pool
    var reflectParticles = [];
    function spawnReflectParticles(x, y) {
      for (var i = 0; i < 12; i++) {
        var angle = Math.random() * Math.PI * 2;
        var speed = 2 + Math.random() * 4;
        reflectParticles.push({
          x: x, y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          r: 3 + Math.random() * 3
        });
      }
    }

    function levelUp() {
      level++;
      generateObstacles();
      spawnTargets();
      setStatusFn('第 ' + level + ' 关！');
      updateHud();
    }

    // ── Draw ──────────────────────────────────────────────────────────
    function draw() {
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);

      // vignette
      var vig = ctx.createRadialGradient(W/2, H/2, H*0.15, W/2, H/2, H*0.85);
      vig.addColorStop(0, 'rgba(13,34,54,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.55)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      // grid dots
      var gs = 40;
      ctx.fillStyle = C.grid;
      for (var gx = gs; gx < W; gx += gs) {
        for (var gy = gs; gy < H; gy += gs) {
          ctx.beginPath();
          ctx.arc(gx, gy, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // obstacles
      for (var oi = 0; oi < obstacles.length; oi++) {
        var ob = obstacles[oi];
        // shadow
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillRect(ob.x + 4, ob.y + 4, ob.w, ob.h);
        // body
        ctx.fillStyle = C.obstacle;
        ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
        // top highlight
        ctx.fillStyle = C.obstacleEdge;
        ctx.fillRect(ob.x, ob.y, ob.w, 3);
        // left highlight
        ctx.fillRect(ob.x, ob.y, 3, ob.h);
      }

      // reflect particles
      for (var rp = reflectParticles.length - 1; rp >= 0; rp--) {
        var part = reflectParticles[rp];
        part.x += part.vx;
        part.y += part.vy;
        part.alpha -= 0.04;
        if (part.alpha <= 0) { reflectParticles.splice(rp, 1); continue; }
        ctx.beginPath();
        ctx.arc(part.x, part.y, part.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(251,191,36,' + part.alpha + ')';
        ctx.fill();
      }

      // pulses
      for (var pi = 0; pi < pulses.length; pi++) {
        var p = pulses[pi];
        if (!p.alive) continue;
        var t = Math.min(p.r / PULSE_MAX_R, 1);
        var alpha = 1 - t;

        var color = p.type === WAVE_CIRCLE   ? C.waveCircle  :
                    p.type === WAVE_SQUARE    ? C.waveSquare  : C.waveTriangle;
        var colorRgba = hexToRgba(color, alpha);

        if (p.type === WAVE_CIRCLE) {
          drawCirclePulse(p.x, p.y, p.r, colorRgba, alpha, p.bounced);
        } else if (p.type === WAVE_SQUARE) {
          drawSquarePulse(p.x, p.y, p.r, colorRgba, alpha, p.bounced);
        } else {
          drawTrianglePulse(p.x, p.y, p.r, colorRgba, alpha, p.bounced);
        }
      }

      // cleanup dead pulses
      for (var pj = pulses.length - 1; pj >= 0; pj--) {
        if (!pulses[pj].alive) pulses.splice(pj, 1);
      }

      // targets
      for (var ti = 0; ti < targets.length; ti++) {
        var target = targets[ti];
        if (target.alpha <= 0) continue;
        var a = target.alpha;
        // glow
        ctx.beginPath();
        ctx.arc(target.x, target.y, target.r + 10, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,107,107,' + (a * 0.25) + ')';
        ctx.fill();
        // body
        ctx.beginPath();
        ctx.arc(target.x, target.y, target.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,107,107,' + a + ')';
        ctx.fill();
        // inner
        ctx.beginPath();
        ctx.arc(target.x - 3, target.y - 3, target.r * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + (a * 0.35) + ')';
        ctx.fill();
      }

      // floating score popups
      for (var ci = 0; ci < comboTimers.length; ci++) {
        var popup = comboTimers[ci];
        ctx.font = 'bold 16px "Chakra Petch", "Barlow", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,200,87,' + popup.alpha + ')';
        ctx.fillText(popup.text, popup.x, popup.y);
      }

      // wave type indicator (top-left HUD strip)
      var waveColors = {
        circle:   C.waveCircle,
        square:   C.waveSquare,
        triangle: C.waveTriangle
      };
      var waveLabels = { circle: '● 圆形', square: '■ 方形', triangle: '▲ 三角形' };
      var wLabel = waveLabels[waveType];
      var wColor = waveColors[waveType];
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(14, 14, 120, 26);
      ctx.fillStyle = wColor;
      ctx.font = 'bold 13px "Chakra Petch", "Barlow", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(wLabel + (reflectMode ? ' ↩ 反射' : ' ↝ 穿透'), 20, 32);

      // combo badge
      if (combo > 1 && isRunning) {
        var cx2 = W / 2;
        var cy2 = 30;
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        roundRect(ctx, cx2 - 52, cy2 - 14, 104, 28, 8);
        ctx.fill();
        ctx.fillStyle = C.combo;
        ctx.font = 'bold 18px "Chakra Petch", "Barlow", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('x' + combo + ' 连击!', cx2, cy2 + 6);
      }

      // level / score bottom-right
      ctx.font = '14px "Chakra Petch", "Barlow", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = C.muted;
      ctx.fillText('关卡 ' + level + '  |  最高分 ' + getBest(), W - 16, H - 16);

      // crosshair
      if (isRunning && !isPaused) {
        ctx.save();
        ctx.strokeStyle = hexToRgba(waveColors[waveType], 0.8);
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(sourceX, sourceY, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(sourceX - 20, sourceY); ctx.lineTo(sourceX - 6, sourceY);
        ctx.moveTo(sourceX + 6,  sourceX < sourceX ? sourceX : sourceX); ctx.lineTo(sourceX + 20, sourceY);
        ctx.moveTo(sourceX, sourceY - 20); ctx.lineTo(sourceX, sourceY - 6);
        ctx.moveTo(sourceX, sourceY + 6);  ctx.lineTo(sourceX, sourceY + 20);
        ctx.stroke();
        ctx.restore();
      }
    }

    // ── Pulse shape draw helpers ─────────────────────────────────────
    function drawCirclePulse(x, y, r, colorRgba, alpha, bounced) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = colorRgba.replace(/[\d.]+\)$/, (0.15 * alpha) + ')');
      ctx.lineWidth = 14; ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = colorRgba;
      ctx.lineWidth = 5; ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * alpha) + ')';
      ctx.lineWidth = 1.5; ctx.stroke();
    }

    function drawSquarePulse(x, y, r, colorRgba, alpha, bounced) {
      var half = r;
      ctx.save();
      ctx.translate(x, y);
      if (bounced) ctx.rotate(Math.PI / 4); // diagonal when bounced
      ctx.translate(-x, -y);

      // glow
      ctx.strokeStyle = colorRgba.replace(/[\d.]+\)$/, (0.15 * alpha) + ')');
      ctx.lineWidth = 14;
      ctx.strokeRect(x - half, y - half, half * 2, half * 2);

      // mid
      ctx.strokeStyle = colorRgba;
      ctx.lineWidth = 5;
      ctx.strokeRect(x - half, y - half, half * 2, half * 2);

      // inner bright
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * alpha) + ')';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - half, y - half, half * 2, half * 2);
      ctx.restore();
    }

    function drawTrianglePulse(x, y, r, colorRgba, alpha, bounced) {
      var rotOffset = bounced ? Math.PI / 3 : 0;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotOffset);
      ctx.translate(-x, -y);

      ctx.beginPath();
      var i, angle, px, py;
      for (i = 0; i < 3; i++) {
        angle = (i / 3) * Math.PI * 2 - Math.PI / 2;
        px = x + Math.cos(angle) * r;
        py = y + Math.sin(angle) * r;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();

      // glow
      ctx.strokeStyle = colorRgba.replace(/[\d.]+\)$/, (0.2 * alpha) + ')');
      ctx.lineWidth = 14; ctx.stroke();

      ctx.beginPath();
      for (i = 0; i < 3; i++) {
        angle = (i / 3) * Math.PI * 2 - Math.PI / 2;
        px = x + Math.cos(angle) * r;
        py = y + Math.sin(angle) * r;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = colorRgba;
      ctx.lineWidth = 5; ctx.stroke();

      ctx.beginPath();
      for (i = 0; i < 3; i++) {
        angle = (i / 3) * Math.PI * 2 - Math.PI / 2;
        px = x + Math.cos(angle) * r;
        py = y + Math.sin(angle) * r;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * alpha) + ')';
      ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }

    // ── Helpers ────────────────────────────────────────────────────────
    function hexToRgba(hex, alpha) {
      var r = parseInt(hex.slice(1, 3), 16);
      var g = parseInt(hex.slice(3, 5), 16);
      var b = parseInt(hex.slice(5, 7), 16);
      return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
    }

    function roundRect(ctx, x, y, w, h, rad) {
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
    }

    function getBest() {
      return parseInt(localStorage.getItem('best-pulse-v2') || '0', 10);
    }

    function saveBest() {
      var best = getBest();
      if (score > best) localStorage.setItem('best-pulse-v2', score);
    }

    // ── Public controls ───────────────────────────────────────────────
    function start() {
      if (isRunning) return;
      isRunning = true;
      isPaused  = false;
      updateHud();
      setStatusFn('点击画布发射脉冲波！[1]圆形 [2]方形 [3]三角形 [空格]切换模式');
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
      saveBest();
      reset();
      draw();
      setStatusFn('按"开始"开始游戏\n[1]圆形 [2]方形 [3]三角形 [空格]切换反射模式');
    }

    function destroy() {
      stopLoop();
      saveBest();
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click',     onClick);
      canvas.removeEventListener('touchstart', onTouch);
      document.removeEventListener('keydown',  onKey);
    }

    return { mount, start, togglePause, restart, destroy };
  }

  global.PulseArcade = global.PulseArcade || {};
  global.PulseArcade.createPulseV2 = createGame;
})(window);
