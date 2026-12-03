(function (global) {
  'use strict';

  var CABIN_COUNT = 8;
  var CABIN_SIZE = 18;

  function createFerrisWheelV1() {
    var canvas, ctx, setHud, setStatus, setInstruction, setControls;
    var animFrame = null, running = false, paused = false;
    var cx, cy, wheelR;

    // state
    var angle, speed, score, lives, round, passengers;
    var platforms, gameOver, stopped, stopAnim;
    var feedback = '';
    var feedbackTimer = 0;
    var comboCount = 0;

    function init() {
      cx = canvas.width / 2;
      cy = canvas.height / 2 + 20;
      wheelR = Math.min(canvas.width, canvas.height) * 0.32;
    }

    function reset() {
      angle = 0; speed = 0.012; score = 0; lives = 5; round = 1;
      passengers = CABIN_COUNT;
      platforms = [{ x: cx, y: cy - wheelR - 40 }];
      gameOver = false; stopped = false; stopAnim = 0;
      feedback = ''; feedbackTimer = 0; comboCount = 0;
      updateHud();
      draw();
    }

    function updateHud() {
      setHud({ score: score, lives: lives, level: round, state: gameOver ? '游戏结束' : '进行中' });
    }

    function getCabinPos(i) {
      var a = angle + (Math.PI * 2 / CABIN_COUNT) * i;
      return { x: cx + Math.cos(a) * wheelR, y: cy + Math.sin(a) * wheelR };
    }

    function drawWheel() {
      // Stand
      ctx.save();
      ctx.fillStyle = '#3a3a5a';
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy);
      ctx.lineTo(cx + 8, cy);
      ctx.lineTo(cx + 30, canvas.height);
      ctx.lineTo(cx - 30, canvas.height);
      ctx.closePath();
      ctx.fill();

      // Outer ring
      ctx.strokeStyle = '#4a90d9';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, wheelR, 0, Math.PI * 2);
      ctx.stroke();

      // Spokes
      for (var i = 0; i < CABIN_COUNT; i++) {
        var pos = getCabinPos(i);
        ctx.strokeStyle = 'rgba(74,144,217,0.5)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      }

      // Center hub
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#5c6bc0';
      ctx.fill();
      ctx.strokeStyle = '#7986cb';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Cabins
      for (var j = 0; j < CABIN_COUNT; j++) {
        var p = getCabinPos(j);
        var hasPassenger = j < passengers;
        ctx.fillStyle = hasPassenger ? '#ffc857' : '#3a3a5a';
        ctx.strokeStyle = hasPassenger ? '#ffa726' : '#555';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, CABIN_SIZE, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (hasPassenger) {
          ctx.fillStyle = '#333';
          ctx.font = 'bold 14px "Chakra Petch", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🧑', p.x, p.y);
        }
      }

      // Platform
      platforms.forEach(function(plat) {
        ctx.fillStyle = '#3ee58c';
        ctx.fillRect(plat.x - 35, plat.y - 4, 70, 8);
        ctx.fillStyle = '#2bbd6e';
        ctx.fillRect(plat.x - 25, plat.y + 4, 50, 12);
        ctx.fillStyle = '#e6f5ff';
        ctx.font = '12px "Barlow", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('着陆区', plat.x, plat.y + 28);
      });

      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // BG
      var grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, canvas.width * 0.7);
      grad.addColorStop(0, '#1a1a3e');
      grad.addColorStop(1, '#0a0a1a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Stars
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      for (var s = 0; s < 30; s++) {
        var sx = (Math.sin(s * 137.5) * 0.5 + 0.5) * canvas.width;
        var sy = (Math.cos(s * 87.3) * 0.5 + 0.5) * canvas.height * 0.5;
        ctx.beginPath();
        ctx.arc(sx, sy, 1, 0, Math.PI * 2);
        ctx.fill();
      }

      drawWheel();

      // Feedback
      if (feedback) {
        ctx.save();
        ctx.fillStyle = feedbackTimer > 0 ? '#ffc857' : '#ff6f61';
        ctx.font = 'bold 28px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(feedback, cx, canvas.height - 60);
        ctx.restore();
      }

      if (gameOver) drawOverlay();
    }

    function drawOverlay() {
      ctx.save();
      ctx.fillStyle = 'rgba(10,10,26,0.75)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ffc857';
      ctx.font = 'bold 48px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('游戏结束', cx, cy - 20);
      ctx.fillStyle = '#e6f5ff';
      ctx.font = 'bold 24px "Chakra Petch", sans-serif';
      ctx.fillText('最终得分: ' + score, cx, cy + 30);
      var best = parseInt(localStorage.getItem('best-ferris-wheel') || '0', 10);
      if (score > best) {
        localStorage.setItem('best-ferris-wheel', String(score));
        ctx.fillStyle = '#3ee58c';
        ctx.fillText('🏆 新纪录！', cx, cy + 65);
      } else if (best > 0) {
        ctx.fillStyle = '#9db9c9';
        ctx.fillText('最佳: ' + best, cx, cy + 65);
      }
      ctx.restore();
    }

    function stopWheel() {
      if (stopped || gameOver) return;
      stopped = true;
      stopAnim = 0;

      // Find topmost cabin
      var topCabinIdx = -1, topY = Infinity;
      for (var i = 0; i < CABIN_COUNT; i++) {
        var pos = getCabinPos(i);
        if (pos.y < topY && i < passengers) {
          topY = pos.y;
          topCabinIdx = i;
        }
      }

      var platform = platforms[0];
      var cabinPos = getCabinPos(topCabinIdx >= 0 ? topCabinIdx : 0);
      var dist = Math.abs(cabinPos.y - platform.y) + Math.abs(cabinPos.x - platform.x);

      var points = 0;
      if (dist < 25) { points = 100; feedback = '完美着陆！+100'; comboCount++; }
      else if (dist < 50) { points = 60; feedback = '不错！+60'; comboCount++; }
      else if (dist < 80) { points = 30; feedback = '还行 +30'; comboCount = 0; }
      else { points = 0; feedback = '失误！未着陆'; lives--; comboCount = 0; }

      if (comboCount >= 3) points += comboCount * 10;
      score += points;
      passengers = Math.max(0, passengers - 1);

      if (lives <= 0) {
        gameOver = true;
        setStatus('游戏结束！得分: ' + score);
        setControls({ startDisabled: true, pauseDisabled: true });
      } else if (passengers <= 0) {
        round++;
        passengers = CABIN_COUNT;
        speed += 0.003;
        feedback = '第 ' + round + ' 轮！速度提升！';
      }

      feedbackTimer = 90;
      updateHud();
    }

    function onClick() {
      if (!running || paused || gameOver) return;
      if (stopped) {
        stopped = false;
        return;
      }
      stopWheel();
    }

    function tick() {
      if (!running || paused) return;
      if (!stopped) angle += speed;
      if (feedbackTimer > 0) feedbackTimer--;
      if (feedbackTimer <= 0 && feedback) feedback = '';
      draw();
      animFrame = requestAnimationFrame(tick);
    }

    return {
      mount: function(opts) {
        canvas = opts.canvas; setHud = opts.setHud; setStatus = opts.setStatus;
        setInstruction = opts.setInstruction; setControls = opts.setControls;
        ctx = canvas.getContext('2d');
        init(); reset();
        canvas.addEventListener('click', onClick);
      },
      start: function() {
        if (gameOver) return;
        running = true; paused = false;
        setStatus('点击停靠摩天轮！');
        setControls({ startDisabled: true, pauseDisabled: false });
        tick();
      },
      togglePause: function() {
        if (!running) return;
        paused = !paused;
        if (!paused) tick();
        setControls({ pauseLabel: paused ? '继续' : '暂停', pauseDisabled: false });
        setStatus(paused ? '已暂停' : '点击停靠摩天轮！');
      },
      restart: function() {
        if (animFrame) cancelAnimationFrame(animFrame);
        running = false; paused = false; reset();
        setStatus('已重置');
        setControls({ startDisabled: false, pauseDisabled: true, pauseLabel: '暂停' });
      },
      destroy: function() {
        if (animFrame) cancelAnimationFrame(animFrame);
        canvas.removeEventListener('click', onClick);
        running = false;
      }
    };
  }

  global.FerrisWheelArcade = global.FerrisWheelArcade || {};
  global.FerrisWheelArcade.createFerrisWheelV1 = createFerrisWheelV1;
})(window);
