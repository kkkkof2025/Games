/**
 * Shell Game V2 - 困难5杯模式
 */
(function registerShellV2(global) {
  function createShellV2() {
    var canvas, ctx;
    var setHud, setStatus, setInstruction, setControls;
    var animId = null;
    var destroyed = false;

    var cups = [];
    var ballIndex = 0;
    var bonusBalls = []; // for bonus rounds, indices of extra balls
    var isBonusRound = false;
    var score = 0;
    var lives = 2;
    var round = 1;
    var phase = 'idle';
    var shuffleMoves = [];
    var shuffleStep = 0;
    var revealTimer = 0;
    var resultTimer = 0;
    var pickedCup = -1;

    var CUP_W = 100;
    var CUP_H = 120;
    var BALL_R = 14;
    var GAP = 50;

    function init() {
      score = 0;
      lives = 2;
      round = 1;
      isBonusRound = false;
      bonusBalls = [];
      phase = 'idle';
      cups = [];
      var startX = (960 - 5 * CUP_W - 4 * GAP) / 2;
      for (var i = 0; i < 5; i++) {
        cups.push({ x: startX + i * (CUP_W + GAP), y: 310, targetX: startX + i * (CUP_W + GAP) });
      }
      ballIndex = Math.floor(Math.random() * 5);
      updateHud();
      setStatus('点击开始按钮开始游戏');
      setInstruction('5杯困难模式！追踪更难，偶尔有奖励轮（2个球）');
    }

    function initPositions() {
      var startX = (960 - 5 * CUP_W - 4 * GAP) / 2;
      for (var i = 0; i < cups.length; i++) {
        cups[i].x = startX + i * (CUP_W + GAP);
        cups[i].y = 310;
        cups[i].targetX = cups[i].x;
      }
      ballIndex = Math.floor(Math.random() * 5);
      // Bonus round every 3rd round starting from round 3
      isBonusRound = (round >= 3 && round % 3 === 0);
      if (isBonusRound) {
        bonusBalls = [ballIndex];
        var extra = Math.floor(Math.random() * 5);
        while (extra === ballIndex) extra = Math.floor(Math.random() * 5);
        bonusBalls.push(extra);
        ballIndex = bonusBalls[0]; // primary ball for display
      } else {
        bonusBalls = [];
      }
    }

    function updateHud() {
      setHud({ score: score, lives: lives, level: round, state: phase === 'idle' ? '空闲' : phase === 'shuffle' ? '洗牌中' : phase === 'guess' ? '请选择' : phase === 'result' ? '结果' : '展示' });
    }

    function startReveal() {
      phase = 'reveal';
      revealTimer = 50;
      updateHud();
      var msg = isBonusRound ? '⭐ 奁励轮！找到任意一个球即可得分！' : '注意观察小球位置！';
      setStatus(msg);
      setControls({ startDisabled: true, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
    }

    function startShuffle() {
      phase = 'shuffle';
      var numSwaps = 5 + Math.floor(round * 1.5);
      shuffleMoves = [];
      for (var i = 0; i < numSwaps; i++) {
        var a = Math.floor(Math.random() * 5);
        var b = Math.floor(Math.random() * 5);
        while (b === a) b = Math.floor(Math.random() * 5);
        shuffleMoves.push([a, b]);
      }
      shuffleStep = 0;
      updateHud();
      setStatus('杯子正在洗牌...');
    }

    function doShuffleSwap() {
      if (shuffleStep >= shuffleMoves.length) {
        phase = 'guess';
        updateHud();
        setStatus('点击你认为藏有小球的杯子！');
        return;
      }
      var pair = shuffleMoves[shuffleStep];
      var a = pair[0], b = pair[1];
      cups[a].targetX = cups[b].x;
      cups[b].targetX = cups[a].x;
      // Update ball tracking for all balls
      for (var bi = 0; bi < bonusBalls.length; bi++) {
        if (bonusBalls[bi] === a) bonusBalls[bi] = b;
        else if (bonusBalls[bi] === b) bonusBalls[bi] = a;
      }
      if (!isBonusRound) {
        if (ballIndex === a) ballIndex = b;
        else if (ballIndex === b) ballIndex = a;
      }
      shuffleStep++;
    }

    function onCupClick(mx, my) {
      if (phase !== 'guess') return;
      for (var i = 0; i < cups.length; i++) {
        if (mx >= cups[i].x && mx <= cups[i].x + CUP_W && my >= cups[i].y && my <= cups[i].y + CUP_H) {
          pickedCup = i;
          phase = 'result';
          resultTimer = 80;
          var correct = false;
          if (isBonusRound) {
            correct = bonusBalls.indexOf(i) >= 0;
          } else {
            correct = i === ballIndex;
          }
          if (correct) {
            var pts = isBonusRound ? round * 2 : round;
            score += pts;
            setStatus('✓ 正确！+' + pts + '分' + (isBonusRound ? ' (奖励轮×2!)' : ''));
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
        var best = localStorage.getItem('best-shell-v2') || 0;
        if (score > best) localStorage.setItem('best-shell-v2', score);
        return;
      }
      round++;
      initPositions();
      startReveal();
    }

    function draw() {
      ctx.clearRect(0, 0, 960, 540);

      // Round info
      ctx.fillStyle = '#e6f5ff';
      ctx.font = '700 20px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('第 ' + round + ' 轮' + (isBonusRound ? ' ⭐奖励轮⭐' : ''), 960 / 2, 60);

      var best = localStorage.getItem('best-shell-v2') || 0;
      ctx.fillStyle = '#9db9c9';
      ctx.font = '400 14px "Barlow", sans-serif';
      ctx.fillText('最高纪录：' + best, 960 / 2, 90);

      for (var i = 0; i < cups.length; i++) {
        var c = cups[i];
        var lifted = (phase === 'result' && i === pickedCup) || (phase === 'reveal');

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(c.x + CUP_W / 2, c.y + CUP_H + 5, CUP_W / 2 + 4, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        if (lifted) {
          // Show balls under this cup if it has one
          var hasBall = false;
          if (isBonusRound) {
            hasBall = bonusBalls.indexOf(i) >= 0;
          } else {
            hasBall = i === ballIndex;
          }
          if (phase === 'reveal' || (phase === 'result' && hasBall)) {
            ctx.fillStyle = '#ffc857';
            ctx.shadowColor = '#ffc857';
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.arc(c.x + CUP_W / 2, c.y + 12, BALL_R, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          }
          drawCup(c.x, c.y - 45, '#0f2f43', '#ffc857');
        } else {
          drawCup(c.x, c.y, '#0c2433', '#1f5c7a');
        }
      }

      if (phase === 'guess') {
        ctx.fillStyle = '#ffc857';
        ctx.font = '700 22px "Chakra Petch", sans-serif';
        ctx.fillText('⬇ 点击杯子 ⬇', 960 / 2, 210);
      }
    }

    function drawCup(x, y, bodyColor, rimColor) {
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(x + 10, y);
      ctx.lineTo(x + CUP_W - 10, y);
      ctx.lineTo(x + CUP_W, y + CUP_H);
      ctx.lineTo(x, y + CUP_H);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 10, y); ctx.lineTo(x + CUP_W - 10, y);
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 10, y); ctx.lineTo(x, y + CUP_H);
      ctx.moveTo(x + CUP_W - 10, y); ctx.lineTo(x + CUP_W, y + CUP_H);
      ctx.stroke();

      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 6, y + CUP_H * 0.4);
      ctx.lineTo(x + CUP_W - 6, y + CUP_H * 0.4);
      ctx.stroke();
    }

    function tick() {
      if (destroyed) return;

      if (phase === 'reveal') {
        revealTimer--;
        if (revealTimer <= 0) startShuffle();
      }

      if (phase === 'shuffle') {
        var allDone = true;
        for (var i = 0; i < cups.length; i++) {
          var dx = cups[i].targetX - cups[i].x;
          if (Math.abs(dx) > 1) {
            cups[i].x += dx * 0.12;
            allDone = false;
          } else {
            cups[i].x = cups[i].targetX;
          }
        }
        if (allDone && shuffleStep < shuffleMoves.length) doShuffleSwap();
        if (allDone && shuffleStep >= shuffleMoves.length) {
          phase = 'guess';
          updateHud();
          setStatus('点击你认为藏有小球的杯子！');
        }
      }

      if (phase === 'result') {
        resultTimer--;
        if (resultTimer <= 0) afterResult();
      }

      draw();
      animId = requestAnimationFrame(tick);
    }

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
          initPositions();
          startReveal();
        }
      },

      togglePause: function togglePause() {},
      restart: function restart() { init(); },
      destroy: function destroy() {
        destroyed = true;
        if (animId) cancelAnimationFrame(animId);
      }
    };

    return game;
  }

  global.ShellArcade = global.ShellArcade || {};
  global.ShellArcade.createShellV2 = createShellV2;
})(window);