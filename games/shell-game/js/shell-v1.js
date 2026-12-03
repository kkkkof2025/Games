/**
 * Shell Game V1 - 经典3杯模式
 */
(function registerShellV1(global) {
  function createShellV1() {
    var canvas, ctx;
    var setHud, setStatus, setInstruction, setControls;
    var animId = null;
    var destroyed = false;

    // Game state
    var cups = [];
    var ballIndex = 0;
    var score = 0;
    var lives = 3;
    var round = 1;
    var phase = 'idle'; // idle, reveal, shuffle, guess, result
    var shuffleMoves = [];
    var shuffleStep = 0;
    var shuffleSpeed = 300;
    var revealTimer = 0;
    var resultTimer = 0;
    var pickedCup = -1;

    var CUP_W = 120;
    var CUP_H = 140;
    var BALL_R = 18;
    var GAP = 80;

    function init() {
      score = 0;
      lives = 3;
      round = 1;
      shuffleSpeed = 300;
      phase = 'idle';
      cups = [];
      var startX = (960 - 3 * CUP_W - 2 * GAP) / 2;
      for (var i = 0; i < 3; i++) {
        cups.push({ x: startX + i * (CUP_W + GAP), y: 300, targetX: startX + i * (CUP_W + GAP) });
      }
      ballIndex = Math.floor(Math.random() * 3);
      updateHud();
      setStatus('点击开始按钮开始游戏');
      setInstruction('观察小球位置，追踪杯子的移动，猜出小球藏在哪！');
    }

    function updateHud() {
      setHud({ score: score, lives: lives, level: round, state: phase === 'idle' ? '空闲' : phase === 'shuffle' ? '洗牌中' : phase === 'guess' ? '请选择' : phase === 'result' ? '结果' : '展示' });
    }

    function startReveal() {
      phase = 'reveal';
      revealTimer = 60; // ~1 second at 60fps
      updateHud();
      setStatus('注意观察！小球藏在红色标记的杯子下');
      setControls({ startDisabled: true, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
    }

    function startShuffle() {
      phase = 'shuffle';
      var numSwaps = 3 + Math.floor(round / 2);
      shuffleMoves = [];
      for (var i = 0; i < numSwaps; i++) {
        var a = Math.floor(Math.random() * 3);
        var b = Math.floor(Math.random() * 3);
        while (b === a) b = Math.floor(Math.random() * 3);
        shuffleMoves.push([a, b]);
      }
      shuffleStep = 0;
      shuffleSpeed = Math.max(80, 300 - round * 20);
      updateHud();
      setStatus('杯子正在洗牌...');
      setInstruction('仔细追踪杯子位置！');
    }

    function doShuffleSwap() {
      if (shuffleStep >= shuffleMoves.length) {
        phase = 'guess';
        updateHud();
        setStatus('点击你认为藏有小球的杯子！');
        setInstruction('仔细选择！');
        return;
      }
      var pair = shuffleMoves[shuffleStep];
      var a = pair[0], b = pair[1];
      // Set target positions
      cups[a].targetX = cups[b].x;
      cups[b].targetX = cups[a].x;
      // Swap in array to track ball
      if (ballIndex === a) ballIndex = b;
      else if (ballIndex === b) ballIndex = a;
      shuffleStep++;
    }

    function onCupClick(mx, my) {
      if (phase !== 'guess') return;
      for (var i = 0; i < cups.length; i++) {
        var cx = cups[i].x, cy = cups[i].y;
        if (mx >= cx && mx <= cx + CUP_W && my >= cy && my <= cy + CUP_H) {
          pickedCup = i;
          phase = 'result';
          resultTimer = 80;
          if (i === ballIndex) {
            score += round;
            setStatus('✓ 正确！+' + round + '分');
          } else {
            lives--;
            setStatus('✗ 错误！剩余 ' + lives + ' 条命');
          }
          updateHud();
          return;
        }
      }
    }

    function afterResult() {
      if (lives <= 0) {
        phase = 'idle';
        updateHud();
        setStatus('游戏结束！最终得分：' + score);
        setInstruction('点击重开按钮重新挑战');
        setControls({ startDisabled: true, pauseDisabled: true, restartDisabled: false });
        var best = localStorage.getItem('best-shell-v1') || 0;
        if (score > best) localStorage.setItem('best-shell-v1', score);
        return;
      }
      round++;
      initPositions();
      startReveal();
    }

    function initPositions() {
      var startX = (960 - 3 * CUP_W - 2 * GAP) / 2;
      for (var i = 0; i < cups.length; i++) {
        cups[i].x = startX + i * (CUP_W + GAP);
        cups[i].y = 300;
        cups[i].targetX = cups[i].x;
      }
      ballIndex = Math.floor(Math.random() * 3);
    }

    function draw() {
      ctx.clearRect(0, 0, 960, 540);

      // Draw cups
      for (var i = 0; i < cups.length; i++) {
        var c = cups[i];
        var lifted = (phase === 'result' && i === pickedCup) || (phase === 'reveal' && i === ballIndex);

        // Cup shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(c.x + CUP_W / 2, c.y + CUP_H + 5, CUP_W / 2 + 4, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        if (lifted) {
          // Draw ball under lifted cup
          var bx = c.x + CUP_W / 2;
          var by = c.y + 15;
          ctx.fillStyle = '#ffc857';
          ctx.shadowColor = '#ffc857';
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(bx, by, BALL_R, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;

          // Draw lifted cup (shifted up)
          drawCup(c.x, c.y - 50, '#0f2f43', '#3cd0ff');
        } else {
          drawCup(c.x, c.y, '#0c2433', '#1f5c7a');
        }
      }

      // Round info
      ctx.fillStyle = '#e6f5ff';
      ctx.font = '700 20px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('第 ' + round + ' 轮', 960 / 2, 80);

      // Best score
      var best = localStorage.getItem('best-shell-v1') || 0;
      ctx.fillStyle = '#9db9c9';
      ctx.font = '400 14px "Barlow", sans-serif';
      ctx.fillText('最高纪录：' + best, 960 / 2, 110);

      if (phase === 'guess') {
        ctx.fillStyle = '#ffc857';
        ctx.font = '700 24px "Chakra Petch", sans-serif';
        ctx.fillText('⬇ 点击杯子 ⬇', 960 / 2, 200);
      }
    }

    function drawCup(x, y, bodyColor, rimColor) {
      // Cup body - trapezoid shape
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(x + 15, y);
      ctx.lineTo(x + CUP_W - 15, y);
      ctx.lineTo(x + CUP_W, y + CUP_H);
      ctx.lineTo(x, y + CUP_H);
      ctx.closePath();
      ctx.fill();

      // Cup rim
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 15, y);
      ctx.lineTo(x + CUP_W - 15, y);
      ctx.stroke();

      // Cup side lines
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 15, y); ctx.lineTo(x, y + CUP_H);
      ctx.moveTo(x + CUP_W - 15, y); ctx.lineTo(x + CUP_W, y + CUP_H);
      ctx.stroke();

      // Decorative line
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + CUP_H * 0.4);
      ctx.lineTo(x + CUP_W - 8, y + CUP_H * 0.4);
      ctx.stroke();

      // Number label
      ctx.fillStyle = '#3cd0ff';
      ctx.font = '700 18px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      var idx = cups.findIndex(function(c) { return c.x === x || c.targetX === x; });
      // skip number for simplicity
    }

    function tick() {
      if (destroyed) return;

      if (phase === 'reveal') {
        revealTimer--;
        if (revealTimer <= 0) {
          startShuffle();
        }
      }

      if (phase === 'shuffle') {
        // Animate cups toward targets
        var allDone = true;
        for (var i = 0; i < cups.length; i++) {
          var dx = cups[i].targetX - cups[i].x;
          if (Math.abs(dx) > 1) {
            cups[i].x += dx * 0.15;
            allDone = false;
          } else {
            cups[i].x = cups[i].targetX;
          }
        }
        if (allDone && shuffleStep < shuffleMoves.length) {
          doShuffleSwap();
        }
        if (allDone && shuffleStep >= shuffleMoves.length) {
          phase = 'guess';
          updateHud();
          setStatus('点击你认为藏有小球的杯子！');
        }
      }

      if (phase === 'result') {
        resultTimer--;
        if (resultTimer <= 0) {
          afterResult();
        }
      }

      draw();
      animId = requestAnimationFrame(tick);
    }

    // ---- Public interface ----
    var game = {
      mount: function mount(opts) {
        canvas = opts.canvas;
        ctx = canvas.getContext('2d');
        setHud = opts.setHud;
        setStatus = opts.setStatus;
        setInstruction = opts.setInstruction;
        setControls = opts.setControls;

        canvas.addEventListener('click', function(e) {
          var rect = canvas.getBoundingClientRect();
          var scaleX = 960 / rect.width;
          var scaleY = 540 / rect.height;
          onCupClick((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
        });

        init();
        animId = requestAnimationFrame(tick);
      },

      start: function start() {
        if (phase === 'idle') {
          init();
          startReveal();
        }
      },

      togglePause: function togglePause() {
        // Shell game doesn't really pause mid-action, but we can freeze
      },

      restart: function restart() {
        init();
      },

      destroy: function destroy() {
        destroyed = true;
        if (animId) cancelAnimationFrame(animId);
      }
    };

    return game;
  }

  global.ShellArcade = global.ShellArcade || {};
  global.ShellArcade.createShellV1 = createShellV1;
})(window);