(function (global) {
  'use strict';

  var CABIN_COUNT = 8;
  var CABIN_SIZE = 18;

  function createFerrisWheelV2() {
    var canvas, ctx, setHud, setStatus, setInstruction, setControls;
    var animFrame = null, running = false, paused = false;
    var cx, cy, wheelR;

    var angle, baseSpeed, score, lives, round, passengers;
    var platforms, gameOver, stopped;
    var feedback = '', feedbackTimer = 0;
    var comboCount = 0;
    var totalTime = 90;
    var timeLeft = 90;
    var lastTime = 0;

    function init() {
      cx = canvas.width / 2;
      cy = canvas.height / 2 + 20;
      wheelR = Math.min(canvas.width, canvas.height) * 0.32;
    }

    function reset() {
      angle = 0; baseSpeed = 0.02; score = 0; lives = 3; round = 1;
      passengers = CABIN_COUNT;
      platforms = [{ x: cx, y: cy - wheelR - 40 }];
      gameOver = false; stopped = false;
      feedback = ''; feedbackTimer = 0; comboCount = 0;
      timeLeft = totalTime; lastTime = 0;
      updateHud(); draw();
    }

    function updateHud() {
      setHud({ score: score, lives: lives, level: round, state: gameOver ? '游戏结束' : (timeLeft + '秒') });
    }

    function getCabinPos(i) {
      var a = angle + (Math.PI * 2 / CABIN_COUNT) * i;
      return { x: cx + Math.cos(a) * wheelR, y: cy + Math.sin(a) * wheelR };
    }

    function drawWheel() {
      ctx.save();
      ctx.fillStyle = '#3a3a5a';
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy); ctx.lineTo(cx + 8, cy);
      ctx.lineTo(cx + 30, canvas.height); ctx.lineTo(cx - 30, canvas.height);
      ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#ff6baa';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, wheelR, 0, Math.PI * 2); ctx.stroke();

      for (var i = 0; i < CABIN_COUNT; i++) {
        var pos = getCabinPos(i);
        ctx.strokeStyle = 'rgba(255,107,170,0.5)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(pos.x, pos.y); ctx.stroke();
      }

      ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#c0508a'; ctx.fill();
      ctx.strokeStyle = '#ff6baa'; ctx.lineWidth = 2; ctx.stroke();

      for (var j = 0; j < CABIN_COUNT; j++) {
        var p = getCabinPos(j);
        var hasP = j < passengers;
        ctx.fillStyle = hasP ? '#ff6baa' : '#3a3a5a';
        ctx.strokeStyle = hasP ? '#ff8ec4' : '#555'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x, p.y, CABIN_SIZE, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (hasP) {
          ctx.fillStyle = '#fff'; ctx.font = 'bold 14px "Chakra Petch"';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🧑', p.x, p.y);
        }
      }

      platforms.forEach(function(plat) {
        ctx.fillStyle = '#3ee58c';
        ctx.fillRect(plat.x - 35, plat.y - 4, 70, 8);
        ctx.fillStyle = '#2bbd6e';
        ctx.fillRect(plat.x - 25, plat.y + 4, 50, 12);
      });
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, canvas.width * 0.7);
      grad.addColorStop(0, '#2a0a2e'); grad.addColorStop(1, '#0a0a1a');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Speed indicator
      ctx.save();
      ctx.fillStyle = '#9db9c9'; ctx.font = '14px "Barlow"'; ctx.textAlign = 'left';
      ctx.fillText('速度: ' + (baseSpeed * 1000).toFixed(1), 20, 30);
      ctx.fillText('连击: ' + comboCount, 20, 50);
      ctx.restore();

      drawWheel();

      if (feedback) {
        ctx.save();
        ctx.fillStyle = comboCount >= 3 ? '#3ee58c' : '#ffc857';
        ctx.font = 'bold 28px "Chakra Petch"'; ctx.textAlign = 'center';
        ctx.fillText(feedback, cx, canvas.height - 60);
        ctx.restore();
      }

      if (gameOver) drawOverlay();
    }

    function drawOverlay() {
      ctx.save();
      ctx.fillStyle = 'rgba(10,10,26,0.75)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ff6baa'; ctx.font = 'bold 48px "Chakra Petch"'; ctx.textAlign = 'center';
      ctx.fillText('时间到！', cx, cy - 20);
      ctx.fillStyle = '#e6f5ff'; ctx.font = 'bold 24px "Chakra Petch"';
      ctx.fillText('最终得分: ' + score, cx, cy + 30);
      var best = parseInt(localStorage.getItem('best-ferris-wheel') || '0', 10);
      if (score > best) {
        localStorage.setItem('best-ferris-wheel', String(score));
        ctx.fillStyle = '#3ee58c'; ctx.fillText('🏆 新纪录！', cx, cy + 65);
      } else if (best > 0) {
        ctx.fillStyle = '#9db9c9'; ctx.fillText('最佳: ' + best, cx, cy + 65);
      }
      ctx.restore();
    }

    function stopWheel() {
      if (stopped || gameOver) return;
      stopped = true;
      var topIdx = -1, topY = Infinity;
      for (var i = 0; i < CABIN_COUNT; i++) {
        var pos = getCabinPos(i);
        if (pos.y < topY && i < passengers) { topY = pos.y; topIdx = i; }
      }
      var plat = platforms[0];
      var cabin = getCabinPos(topIdx >= 0 ? topIdx : 0);
      var dist = Math.abs(cabin.y - plat.y) + Math.abs(cabin.x - plat.x);

      var points = 0;
      if (dist < 25) { points = 150; feedback = '完美！+150'; comboCount++; }
      else if (dist < 50) { points = 80; feedback = '不错！+80'; comboCount++; }
      else if (dist < 80) { points = 40; feedback = '还行 +40'; comboCount = 0; }
      else { points = 0; feedback = '失误！'; lives = Math.max(0, lives - 1); comboCount = 0; }

      if (comboCount >= 2) points += comboCount * 20;
      score += points;
      passengers = Math.max(0, passengers - 1);
      if (passengers <= 0) { round++; passengers = CABIN_COUNT; baseSpeed += 0.005; }

      feedbackTimer = 60;
      updateHud();
    }

    function onClick() {
      if (!running || paused || gameOver) return;
      if (stopped) { stopped = false; return; }
      stopWheel();
    }

    function tick(ts) {
      if (!running || paused) return;
      if (lastTime > 0) { var dt = (ts - lastTime) / 1000; timeLeft -= dt; }
      lastTime = ts;
      if (timeLeft <= 0) {
        gameOver = true;
        setStatus('时间到！得分: ' + score);
        setControls({ startDisabled: true, pauseDisabled: true });
      }
      if (!stopped) angle += baseSpeed;
      if (feedbackTimer > 0) feedbackTimer--;
      if (feedbackTimer <= 0 && feedback) feedback = '';
      updateHud(); draw();
      animFrame = requestAnimationFrame(tick);
    }

    return {
      mount: function(opts) {
        canvas = opts.canvas; setHud = opts.setHud; setStatus = opts.setStatus;
        setInstruction = opts.setInstruction; setControls = opts.setControls;
        ctx = canvas.getContext('2d'); init(); reset();
        canvas.addEventListener('click', onClick);
      },
      start: function() {
        if (gameOver) return;
        running = true; paused = false; lastTime = 0;
        setStatus('极速模式！90秒！');
        setControls({ startDisabled: true, pauseDisabled: false });
        tick(performance.now());
      },
      togglePause: function() {
        if (!running) return;
        paused = !paused;
        if (!paused) { lastTime = 0; tick(performance.now()); }
        setControls({ pauseLabel: paused ? '继续' : '暂停', pauseDisabled: false });
        setStatus(paused ? '已暂停' : '极速模式！');
      },
      restart: function() {
        if (animFrame) cancelAnimationFrame(animFrame);
        running = false; paused = false; reset();
        setStatus('已重置');
        setControls({ startDisabled: false, pauseDisabled: true, pauseLabel: '暂停' });
      },
      destroy: function() {
        if (animFrame) cancelAnimationFrame(animFrame);
        canvas.removeEventListener('click', onClick); running = false;
      }
    };
  }

  global.FerrisWheelArcade = global.FerrisWheelArcade || {};
  global.FerrisWheelArcade.createFerrisWheelV2 = createFerrisWheelV2;
})(window);
