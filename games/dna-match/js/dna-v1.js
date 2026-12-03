/**
 * Dna V1: 经典配对模式
 * DNA双螺旋缺口配对，点击选择正确的互补碱基
 */
(function registerDnaV1(global) {
  // 碱基互补规则: A-T, T-A, G-C, C-G
  var PAIRS = { A: 'T', T: 'A', G: 'C', C: 'G' };
  var BASES = ['A', 'T', 'G', 'C'];
  var CANVAS_W = 960;
  var CANVAS_H = 540;
  var BASE_SIZE = 44;
  var HELIX_OFFSET_X = 120;
  var STEP_H = 48;
  var LEFT_STRAND_X = 300;
  var RIGHT_STRAND_X = 660;

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function createDnaV1() {
    var canvas, setHud, setStatus, setInstruction, setControls;
    var ctx;
    var state = 'idle'; // idle, playing, paused, gameover
    var score = 0;
    var lives = 3;
    var wrongCount = 0;
    var correctCount = 0;
    var level = 1;
    var currentBase = null;
    var gapIndex = 0;
    var helixBases = []; // [{left:'A',right:'T',gap:false},...]
    var helixOffsetY = 0;
    var selectedBtn = null;
    var resultFlash = null; // {text, color, timer}
    var animFrame = null;
    var lastTime = 0;
    var baseInterval = 0;
    var timerAccum = 0;

    function initHelix() {
      helixBases = [];
      for (var i = 0; i < 8; i++) {
        var left = BASES[Math.floor(Math.random() * 4)];
        helixBases.push({ left: left, right: PAIRS[left], gap: false });
      }
      gapIndex = 2 + Math.floor(Math.random() * 3);
      helixBases[gapIndex].gap = true;
      helixBases[gapIndex].right = null;
      currentBase = helixBases[gapIndex].left;
    }

    function pickNewGap() {
      gapIndex = Math.min(gapIndex + 1, helixBases.length - 1);
      if (gapIndex >= helixBases.length) {
        helixBases.push({ left: null, right: null, gap: true });
        gapIndex = helixBases.length - 1;
      }
      var left = BASES[Math.floor(Math.random() * 4)];
      helixBases[gapIndex].left = left;
      helixBases[gapIndex].right = PAIRS[left];
      helixBases[gapIndex].gap = true;
      helixBases[gapIndex].right = null;
      currentBase = left;
    }

    function onBaseClick(base) {
      if (state !== 'playing') return;
      var correct = PAIRS[currentBase] === base;
      if (correct) {
        helixBases[gapIndex].right = PAIRS[currentBase];
        helixBases[gapIndex].gap = false;
        score += 10;
        correctCount += 1;
        wrongCount = 0;
        resultFlash = { text: '✓ +10', color: '#3ee58c', timer: 40 };
        if (correctCount % 10 === 0) {
          level = Math.floor(correctCount / 10) + 1;
          resultFlash = { text: '第 ' + level + ' 关!', color: '#ffc857', timer: 60 };
        }
        setTimeout(function() {
          pickNewGap();
          updateHUD();
        }, 300);
      } else {
        score = Math.max(0, score - 5);
        wrongCount += 1;
        resultFlash = { text: '✗ -5', color: '#ff6f61', timer: 40 };
        if (wrongCount >= 3) {
          lives -= 1;
          wrongCount = 0;
          resultFlash = { text: '生命 -1', color: '#ff6f61', timer: 60 };
          if (lives <= 0) {
            endGame();
            return;
          }
        }
      }
      updateHUD();
    }

    function updateHUD() {
      setHud({ score: score, lives: lives, level: level, state: state === 'playing' ? '进行中' : state === 'paused' ? '已暂停' : state === 'gameover' ? '游戏结束' : '空闲' });
    }

    function endGame() {
      state = 'gameover';
      setStatus('游戏结束！最终得分: ' + score);
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
      updateHUD();
    }

    function start() {
      if (state === 'gameover') return;
      state = 'playing';
      setStatus('配对正确碱基！');
      setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停' });
      lastTime = performance.now();
      timerAccum = 0;
      animFrame = requestAnimationFrame(loop);
      updateHUD();
    }

    function togglePause() {
      if (state !== 'playing' && state !== 'paused') return;
      if (state === 'playing') {
        state = 'paused';
        setStatus('已暂停');
        setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '继续' });
        updateHUD();
      } else {
        state = 'playing';
        setStatus('配对正确碱基！');
        setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停' });
        lastTime = performance.now();
        animFrame = requestAnimationFrame(loop);
        updateHUD();
      }
    }

    function restart() {
      if (animFrame) cancelAnimationFrame(animFrame);
      state = 'idle';
      score = 0;
      lives = 3;
      wrongCount = 0;
      correctCount = 0;
      level = 1;
      resultFlash = null;
      initHelix();
      setStatus('准备就绪');
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
      updateHUD();
      render();
    }

    function destroy() {
      if (animFrame) cancelAnimationFrame(animFrame);
    }

    function mount(opts) {
      canvas = opts.canvas;
      setHud = opts.setHud;
      setStatus = opts.setStatus;
      setInstruction = opts.setInstruction;
      setControls = opts.setControls;
      ctx = canvas.getContext('2d');
      setInstruction('点击下方 A/T/G/C 按钮，选择与左侧碱基互补的正确碱基！');
      initHelix();
      render();
      // 给canvas画布上的按钮用div覆盖层实现点击
      drawClickZones();
    }

    // 画布上不画按钮，在画布下方画div按钮
    function drawClickZones() {
      // 移除旧覆盖层
      var old = document.getElementById('dna-v1-overlay');
      if (old) old.remove();
    }

    function loop(ts) {
      var dt = Math.min((ts - lastTime) / 1000, 0.1);
      lastTime = ts;
      if (resultFlash) {
        resultFlash.timer -= 1;
        if (resultFlash.timer <= 0) resultFlash = null;
      }
      helixOffsetY = (helixOffsetY + dt * (10 + level * 4)) % STEP_H;
      render();
      if (state === 'playing') {
        animFrame = requestAnimationFrame(loop);
      }
    }

    function render() {
      if (!ctx) return;
      var w = CANVAS_W;
      var h = CANVAS_H;
      ctx.clearRect(0, 0, w, h);

      // 背景
      var grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#031722');
      grad.addColorStop(1, '#010c13');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // DNA双螺旋绘制
      var totalH = helixBases.length * STEP_H;
      var startY = (h - totalH) / 2 - helixOffsetY;

      for (var i = 0; i < helixBases.length; i++) {
        var cy = startY + i * STEP_H;
        if (cy < -STEP_H || cy > h + STEP_H) continue;
        var entry = helixBases[i];

        // 横档 (氢键)
        ctx.beginPath();
        ctx.strokeStyle = entry.gap ? 'rgba(255,107,97,0.4)' : 'rgba(60,208,255,0.55)';
        ctx.lineWidth = entry.gap ? 3 : 2;
        ctx.setLineDash(entry.gap ? [6, 5] : []);
        ctx.moveTo(LEFT_STRAND_X, cy);
        ctx.lineTo(RIGHT_STRAND_X, cy);
        ctx.stroke();
        ctx.setLineDash([]);

        // 碱基圆
        drawBase(LEFT_STRAND_X, cy, entry.left, true);
        if (entry.right) {
          drawBase(RIGHT_STRAND_X, cy, entry.right, false);
        } else if (entry.gap) {
          // 缺口闪烁提示
          var pulse = 0.5 + 0.5 * Math.sin(Date.now() / 200);
          ctx.beginPath();
          ctx.arc(RIGHT_STRAND_X, cy, BASE_SIZE / 2 + 2, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255,107,97,' + (0.4 + pulse * 0.5) + ')';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.font = 'bold 24px Chakra Petch';
          ctx.fillStyle = 'rgba(255,107,97,0.7)';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('?', RIGHT_STRAND_X, cy);
        }

        // 缺口提示当前碱基
        if (entry.gap) {
          ctx.font = 'bold 14px Barlow';
          ctx.fillStyle = 'rgba(255,200,87,0.9)';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText('需配对', RIGHT_STRAND_X, cy + BASE_SIZE / 2 + 4);
        }
      }

      // 连接线（双螺旋弧线）
      for (var i = 0; i < helixBases.length - 1; i++) {
        var cy1 = startY + i * STEP_H;
        var cy2 = startY + (i + 1) * STEP_H;
        if (cy1 < -STEP_H || cy2 > h + STEP_H) continue;
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(60,208,255,0.2)';
        ctx.lineWidth = 2;
        var mx1 = LEFT_STRAND_X + 120;
        var mx2 = LEFT_STRAND_X + 120;
        ctx.moveTo(mx1, cy1);
        ctx.bezierCurveTo(mx1, (cy1 + cy2) / 2, mx2, (cy1 + cy2) / 2, mx2, cy2);
        ctx.stroke();
        ctx.beginPath();
        var mx3 = RIGHT_STRAND_X - 120;
        var mx4 = RIGHT_STRAND_X - 120;
        ctx.moveTo(mx3, cy1);
        ctx.bezierCurveTo(mx3, (cy1 + cy2) / 2, mx4, (cy1 + cy2) / 2, mx4, cy2);
        ctx.stroke();
      }

      // 当前待配对碱基提示
      if (state !== 'gameover') {
        ctx.font = 'bold 16px Barlow';
        ctx.fillStyle = 'rgba(255,200,87,0.9)';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText('当前碱基: ' + (currentBase || '-'), 20, 20);
        ctx.fillText('目标互补: ' + (currentBase ? PAIRS[currentBase] : '-'), 20, 44);
      }

      // 结果闪字
      if (resultFlash) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, resultFlash.timer / 15);
        ctx.font = 'bold 36px Chakra Petch';
        ctx.fillStyle = resultFlash.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = resultFlash.color;
        ctx.shadowBlur = 20;
        ctx.fillText(resultFlash.text, w / 2, h / 2);
        ctx.restore();
      }

      // 游戏结束
      if (state === 'gameover') {
        ctx.fillStyle = 'rgba(1,12,19,0.7)';
        ctx.fillRect(0, 0, w, h);
        ctx.font = 'bold 48px Chakra Petch';
        ctx.fillStyle = '#ffc857';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = '#ffc857';
        ctx.shadowBlur = 30;
        ctx.fillText('游戏结束', w / 2, h / 2 - 30);
        ctx.font = 'bold 28px Chakra Petch';
        ctx.fillStyle = '#e6f5ff';
        ctx.shadowBlur = 0;
        ctx.fillText('得分: ' + score, w / 2, h / 2 + 20);
        ctx.font = '18px Barlow';
        ctx.fillStyle = '#9db9c9';
        ctx.fillText('点击 重开 再次挑战', w / 2, h / 2 + 60);
      }
    }

    function drawBase(x, y, base, isLeft) {
      var colors = { A: '#ff6f61', T: '#3cd0ff', G: '#3ee58c', C: '#ffc857' };
      var color = colors[base] || '#9db9c9';
      var r = BASE_SIZE / 2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      var grad = ctx.createRadialGradient(x - 5, y - 5, 2, x, y, r);
      grad.addColorStop(0, color);
      grad.addColorStop(1, shadeColor(color, -40));
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = 'bold 24px Chakra Petch';
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(base, x, y);
    }

    function shadeColor(color, percent) {
      var num = parseInt(color.replace('#', ''), 16);
      var amt = Math.round(2.55 * percent);
      var R = Math.max(0, Math.min(255, (num >> 16) + amt));
      var G = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amt));
      var B = Math.max(0, Math.min(255, (num & 0x0000FF) + amt));
      return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
    }

    function create() {
      return { mount: mount, start: start, togglePause: togglePause, restart: restart, destroy: destroy };
    }

    global.DnaArcade = global.DnaArcade || {};
    global.DnaArcade.createDnaV1 = create;
  }

  global.DnaArcade = global.DnaArcade || {};
  global.DnaArcade.createDnaV1 = createDnaV1;
})(window);