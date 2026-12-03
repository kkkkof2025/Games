/**
 * Dna V2: 限时配对模式
 * DNA链从右向左滚动，点击选择正确碱基，60秒限时，combo连击
 */
(function registerDnaV2(global) {
  var PAIRS = { A: 'T', T: 'A', G: 'C', C: 'G' };
  var BASES = ['A', 'T', 'G', 'C'];
  var CANVAS_W = 960;
  var CANVAS_H = 540;
  var BASE_SIZE = 38;
  var STRAND_SPACING = 52;
  var STRAND_Y_BASE = CANVAS_H / 2;
  var STRAND_X_START = CANVAS_W + 40;
  var STRAND_SPEED_BASE = 120; // px/s

  function createDnaV2() {
    var canvas, setHud, setStatus, setInstruction, setControls;
    var ctx;
    var state = 'idle';
    var score = 0;
    var combo = 1;
    var timeLeft = 60;
    var gapQueue = []; // [{x, base, answered, correct}]
    var nextGapX = STRAND_X_START;
    var lastTime = 0;
    var animFrame = null;
    var speed = STRAND_SPEED_BASE;
    var resultFlash = null;
    var comboFlash = null;
    var bestKey = 'best-dna-v2';

    function init() {
      gapQueue = [];
      combo = 1;
      timeLeft = 60;
      speed = STRAND_SPEED_BASE;
      nextGapX = STRAND_X_START;
      // 初始化一个缺口在中间偏右
      pushGap(CANVAS_W * 0.55);
    }

    function pushGap(x) {
      var base = BASES[Math.floor(Math.random() * 4)];
      gapQueue.push({ x: x, base: base, answered: false, correct: null });
    }

    function onBaseClick(base) {
      if (state !== 'playing') return;
      var activeGap = null;
      for (var i = 0; i < gapQueue.length; i++) {
        var g = gapQueue[i];
        if (!g.answered && g.x < CANVAS_W * 0.72) {
          activeGap = g;
          break;
        }
      }
      if (!activeGap) return;
      var isCorrect = PAIRS[activeGap.base] === base;
      activeGap.answered = true;
      activeGap.correct = isCorrect;
      if (isCorrect) {
        score += 10 * combo;
        combo = Math.min(combo + 1, 5);
        resultFlash = { text: '+' + (10 * combo) + ' x' + combo, color: '#3ee58c', timer: 40 };
        if (combo >= 2) {
          comboFlash = { text: combo + ' 连击!', color: '#ffc857', timer: 50 };
        }
        pushGap(nextGapX);
      } else {
        combo = 1;
        resultFlash = { text: '✗ reset', color: '#ff6f61', timer: 40 };
      }
      updateHUD();
    }

    function updateHUD() {
      var best = parseInt(localStorage.getItem(bestKey) || '0');
      setHud({ score: score, lives: Math.floor(timeLeft), level: combo, state: state === 'playing' ? '进行中' : state === 'paused' ? '已暂停' : state === 'gameover' ? '游戏结束' : '空闲' });
    }

    function endGame() {
      state = 'gameover';
      var best = parseInt(localStorage.getItem(bestKey) || '0');
      if (score > best) {
        localStorage.setItem(bestKey, String(score));
        setStatus('游戏结束！新纪录: ' + score + ' (最高:' + best + ')');
      } else {
        setStatus('游戏结束！得分: ' + score + ' (最高:' + best + ')');
      }
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
      updateHUD();
    }

    function start() {
      if (state === 'gameover') return;
      state = 'playing';
      setStatus('60秒限时配对！combo连击加分！');
      setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停' });
      lastTime = performance.now();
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
        setStatus('60秒限时配对！');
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
      combo = 1;
      resultFlash = null;
      comboFlash = null;
      init();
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
      setInstruction('碱基链从右向左移动，点击下方按钮填入正确互补碱基！连击越高分数越多！');
      init();
      render();
      drawClickZones();
    }

    function drawClickZones() {}

    function loop(ts) {
      var dt = Math.min((ts - lastTime) / 1000, 0.1);
      lastTime = ts;

      if (resultFlash) {
        resultFlash.timer -= 1;
        if (resultFlash.timer <= 0) resultFlash = null;
      }
      if (comboFlash) {
        comboFlash.timer -= 1;
        if (comboFlash.timer <= 0) comboFlash = null;
      }

      timeLeft -= dt;
      if (timeLeft <= 0) {
        timeLeft = 0;
        endGame();
        render();
        return;
      }

      var moveSpeed = speed + Math.floor(score / 50) * 10;
      // 移动缺口
      for (var i = gapQueue.length - 1; i >= 0; i--) {
        gapQueue[i].x -= moveSpeed * dt;
        if (gapQueue[i].x < -60) {
          gapQueue.splice(i, 1);
        }
      }
      // 生成新缺口
      nextGapX -= moveSpeed * dt;
      if (nextGapX < CANVAS_W * 0.85) {
        pushGap(nextGapX);
        nextGapX += STRAND_SPACING * 2.5 + Math.random() * STRAND_SPACING;
      }

      updateHUD();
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

      // 背景DNA网格
      ctx.strokeStyle = 'rgba(60,208,255,0.07)';
      ctx.lineWidth = 1;
      for (var i = 0; i < 12; i++) {
        var gx = (i * 80) % w;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, (i * 45) % h);
        ctx.lineTo(w, (i * 45) % h);
        ctx.stroke();
      }

      var y1 = STRAND_Y_BASE - 25;
      var y2 = STRAND_Y_BASE + 25;

      // 绘制碱基链
      for (var i = 0; i < gapQueue.length; i++) {
        var g = gapQueue[i];
        var x = g.x;
        if (x < -60 || x > w + 60) continue;

        // 横档
        if (!g.answered) {
          var pulse = 0.5 + 0.5 * Math.sin(Date.now() / 200);
          ctx.strokeStyle = 'rgba(255,107,97,' + (0.3 + pulse * 0.5) + ')';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(x, y1);
          ctx.lineTo(x, y2);
          ctx.stroke();
          ctx.setLineDash([]);

          // 问号
          ctx.font = 'bold 22px Chakra Petch';
          ctx.fillStyle = 'rgba(255,107,97,0.9)';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('?', x, STRAND_Y_BASE);
        } else {
          // 已回答
          ctx.strokeStyle = g.correct ? 'rgba(62,229,140,0.5)' : 'rgba(255,107,97,0.5)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y1);
          ctx.lineTo(x, y2);
          ctx.stroke();
        }

        // 上链碱基
        drawBase(x, y1, g.base, true);
        // 下链碱基
        var comp = PAIRS[g.base];
        if (g.answered) {
          drawBase(x, y2, comp, false);
        }
      }

      // 上链碱基序列（头部连接线）
      var headX = -50;
      for (var i = gapQueue.length - 1; i >= 0; i--) {
        var g = gapQueue[i];
        if (g.x > headX + 10 && g.x < w) {
          headX = g.x;
        }
      }
      // 背景头部
      ctx.fillStyle = 'rgba(3,23,34,0.9)';
      ctx.fillRect(w - 100, y1 - 25, 100, 50);
      ctx.font = 'bold 14px Chakra Petch';
      ctx.fillStyle = '#9db9c9';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('→', w - 50, y1);
      ctx.fillText('→', w - 50, y2);

      // 计时条
      var barW = w - 40;
      var barH = 8;
      var barX = 20;
      var barY = h - 30;
      ctx.fillStyle = 'rgba(8,26,37,0.8)';
      ctx.fillRect(barX, barY, barW, barH);
      var pct = Math.max(0, timeLeft / 60);
      var barColor = pct > 0.5 ? '#3ee58c' : pct > 0.25 ? '#ffc857' : '#ff6f61';
      ctx.fillStyle = barColor;
      ctx.fillRect(barX, barY, barW * pct, barH);
      ctx.strokeStyle = 'rgba(60,208,255,0.3)';
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barW, barH);
      ctx.font = 'bold 14px Chakra Petch';
      ctx.fillStyle = '#e6f5ff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('剩余 ' + Math.ceil(timeLeft) + 's', barX, barY - 20);

      // 分数 & combo
      ctx.font = 'bold 18px Chakra Petch';
      ctx.fillStyle = '#e6f5ff';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText('分数: ' + score, w - 20, 16);
      if (combo > 1) {
        ctx.font = 'bold 20px Chakra Petch';
        ctx.fillStyle = '#ffc857';
        ctx.fillText('x' + combo, w - 20, 40);
      }

      // 当前活跃缺口碱基提示
      var activeGap = null;
      for (var i = 0; i < gapQueue.length; i++) {
        var g = gapQueue[i];
        if (!g.answered) { activeGap = g; break; }
      }
      if (activeGap) {
        ctx.font = 'bold 15px Barlow';
        ctx.fillStyle = 'rgba(255,200,87,0.9)';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText('当前: ' + activeGap.base + ' → 需 ' + PAIRS[activeGap.base], 20, 18);
      }

      // 结果闪字
      if (resultFlash) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, resultFlash.timer / 15);
        ctx.font = 'bold 32px Chakra Petch';
        ctx.fillStyle = resultFlash.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = resultFlash.color;
        ctx.shadowBlur = 20;
        ctx.fillText(resultFlash.text, w / 2, h / 2 - 20);
        ctx.restore();
      }
      if (comboFlash) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, comboFlash.timer / 20);
        ctx.font = 'bold 26px Chakra Petch';
        ctx.fillStyle = comboFlash.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = comboFlash.color;
        ctx.shadowBlur = 20;
        ctx.fillText(comboFlash.text, w / 2, h / 2 + 20);
        ctx.restore();
      }

      // 游戏结束
      if (state === 'gameover') {
        ctx.fillStyle = 'rgba(1,12,19,0.75)';
        ctx.fillRect(0, 0, w, h);
        ctx.font = 'bold 48px Chakra Petch';
        ctx.fillStyle = '#ffc857';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = '#ffc857';
        ctx.shadowBlur = 30;
        ctx.fillText('时间到!', w / 2, h / 2 - 40);
        ctx.font = 'bold 32px Chakra Petch';
        ctx.fillStyle = '#e6f5ff';
        ctx.shadowBlur = 0;
        ctx.fillText('得分: ' + score, w / 2, h / 2 + 10);
        var best = parseInt(localStorage.getItem(bestKey) || '0');
        if (score >= best && score > 0) {
          ctx.font = 'bold 22px Chakra Petch';
          ctx.fillStyle = '#3ee58c';
          ctx.fillText('★ 新纪录! ★', w / 2, h / 2 + 50);
        }
      }
    }

    function drawBase(x, y, base, isLeft) {
      var colors = { A: '#ff6f61', T: '#3cd0ff', G: '#3ee58c', C: '#ffc857' };
      var color = colors[base] || '#9db9c9';
      var r = BASE_SIZE / 2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      var grad = ctx.createRadialGradient(x - 4, y - 4, 2, x, y, r);
      grad.addColorStop(0, color);
      grad.addColorStop(1, shadeColor(color, -40));
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = 'bold 20px Chakra Petch';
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
    global.DnaArcade.createDnaV2 = createDnaV2;
  }

  global.DnaArcade = global.DnaArcade || {};
  global.DnaArcade.createDnaV2 = createDnaV2;
})(window);