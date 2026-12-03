/**
 * Color Match V2 - Time Attack Mode
 * 限时挑战模式：增加时间限制、颜色渐变、连击奖励
 */
(function createColorV2(global) {
  // 颜色池（HSL 确保视觉差异大）
  const BASE_COLORS = [
    '#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6',
    '#1abc9c', '#e91e63', '#ff5722', '#00bcd4', '#8bc34a',
    '#673ab7', '#009688', '#ff9800', '#03a9f4', '#cddc39'
  ];

  const COLORS = {
    bg: '#0a1628',
    cardBg: '#0f2d44',
    cardBorder: '#1f5c7a',
    text: '#e6f5ff',
    muted: '#9db9c9',
    accent: '#3cd0ff',
    ok: '#3ee58c',
    danger: '#ff6f61',
    gold: '#ffc857',
    timeBar: '#3cd0ff',
    timeBarLow: '#ff6f61',
    overlay: 'rgba(3, 15, 26, 0.72)'
  };

  // 时间条高度
  const TIME_BAR_H = 14;

  function createGame() {
    let canvas, ctx;
    let width, height;
    let score, lives, level, round;
    let targetColor, options;
    let isRunning, isPaused;
    let timerInterval, timeLeft, maxTime;
    let roundStartTime;
    let setHud, setStatus, setControls;
    let cardW, cardH, cardGap, cols;
    let cards = []; // { x, y, w, h, color, hit }
    let combo, lastCorrect;
    let difficulty; // 'easy' | 'medium' | 'hard'
    let timeBarAnimId;

    function mount(options_) {
      canvas = options_.canvas;
      ctx = canvas.getContext('2d');
      setHud = options_.setHud;
      setStatus = options_.setStatus;
      setControls = options_.setControls;

      width = canvas.width;
      height = canvas.height;

      cols = 3;
      cardGap = 16;
      const totalGapW = cardGap * (cols - 1);
      cardW = Math.floor((width - 80 - totalGapW) / cols);
      cardH = Math.floor(cardW * 0.75);

      setupEvents();
      reset();
      drawIdle();
      setStatus('按"开始"开始游戏');
    }

    function reset() {
      score = 0;
      lives = 3;
      level = 1;
      round = 0;
      combo = 0;
      lastCorrect = false;
      isRunning = false;
      isPaused = false;
      timeLeft = 0;
      maxTime = 0;
      difficulty = 'easy';
      cards = [];
      clearInterval(timerInterval);
      cancelAnimationFrame(timeBarAnimId);
      updateHud();
    }

    function updateHud() {
      setHud({
        score,
        lives,
        level,
        state: isRunning
          ? (isPaused ? '暂停' : '进行中')
          : '空闲'
      });
    }

    function getDifficultyParams() {
      // 根据关卡调整参数
      if (level <= 3) {
        return { optionCount: 4, maxTime: 6000, colorShift: 20,  difficulty: 'easy' };
      } else if (level <= 6) {
        return { optionCount: 5, maxTime: 5000, colorShift: 35, difficulty: 'medium' };
      } else {
        return { optionCount: 6, maxTime: 4000, colorShift: 50, difficulty: 'hard' };
      }
    }

    function getComposedColor(baseHex, shift) {
      // 对颜色做轻微偏移，模拟渐变/干扰色
      const r = parseInt(baseHex.slice(1, 3), 16);
      const g = parseInt(baseHex.slice(3, 5), 16);
      const b = parseInt(baseHex.slice(5, 7), 16);

      const sign = Math.random() > 0.5 ? 1 : -1;
      const nr = Math.max(0, Math.min(255, r + sign * Math.floor(Math.random() * shift)));
      const ng = Math.max(0, Math.min(255, g + sign * Math.floor(Math.random() * shift)));
      const nb = Math.max(0, Math.min(255, b + sign * Math.floor(Math.random() * shift)));

      return '#' + [nr, ng, nb].map(v => v.toString(16).padStart(2, '0')).join('');
    }

    function pickColors(optionCount, colorShift) {
      // 选一个基准色，然后生成渐变变体
      const baseIdx = Math.floor(Math.random() * BASE_COLORS.length);
      const baseColor = BASE_COLORS[baseIdx];
      targetColor = baseColor;

      const colors = [baseColor];
      while (colors.length < optionCount) {
        const candidate = getComposedColor(baseColor, colorShift);
        // 避免重复
        if (!colors.includes(candidate)) {
          colors.push(candidate);
        }
      }

      // 洗牌
      return colors.sort(() => Math.random() - 0.5);
    }

    function buildCards(colorOptions) {
      cards = [];
      const topAreaH = Math.floor(height * 0.42);
      const targetBlockH = Math.floor(topAreaH * 0.55);
      const targetY = Math.floor((topAreaH - targetBlockH) / 2);

      cards.push({
        x: Math.floor((width - cardW) / 2),
        y: targetY,
        w: cardW,
        h: targetBlockH,
        color: targetColor,
        isTarget: true,
        hit: false
      });

      const optionsY = topAreaH + 12;
      const totalOptionW = colorOptions.length * cardW + (colorOptions.length - 1) * cardGap;
      let optionX = Math.floor((width - totalOptionW) / 2);

      colorOptions.forEach(function (color) {
        cards.push({
          x: optionX,
          y: optionsY,
          w: cardW,
          h: cardH,
          color: color,
          isTarget: false,
          hit: false
        });
        optionX += cardW + cardGap;
      });
    }

    function nextRound() {
      if (!isRunning || isPaused) return;
      round++;
      level = Math.floor((round - 1) / 4) + 1;
      const params = getDifficultyParams();
      const colorOptions = pickColors(params.optionCount, params.colorShift);
      buildCards(colorOptions);
      timeLeft = params.maxTime;
      maxTime = params.maxTime;
      roundStartTime = Date.now();
      updateHud();
      draw();
      startTimer();
    }

    function startTimer() {
      clearInterval(timerInterval);
      const tickMs = 50;
      timerInterval = setInterval(function () {
        if (isPaused || !isRunning) return;
        timeLeft -= tickMs;
        if (timeLeft <= 0) {
          timeLeft = 0;
          clearInterval(timerInterval);
          // 时间耗尽：扣命并继续
          lives--;
          combo = 0;
          drawFeedback('时间到!', COLORS.danger);
          updateHud();
          if (lives <= 0) {
            setTimeout(gameOver, 600);
          } else {
            setTimeout(function () {
              if (isRunning) nextRound();
            }, 700);
          }
        }
      }, tickMs);
    }

    function draw() {
      // 背景
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 时间条背景
      ctx.fillStyle = 'rgba(31,92,122,0.5)';
      ctx.fillRect(40, 14, width - 80, TIME_BAR_H);

      // 时间条填充
      const pct = maxTime > 0 ? timeLeft / maxTime : 0;
      const barColor = pct > 0.3 ? COLORS.timeBar : COLORS.timeBarLow;
      const barW = Math.max(0, (width - 80) * pct);
      if (barW > 0) {
        const grad = ctx.createLinearGradient(40, 0, 40 + barW, 0);
        grad.addColorStop(0, barColor);
        grad.addColorStop(1, pct > 0.3 ? '#6ee7ff' : '#ff9a8e');
        ctx.fillStyle = grad;
        ctx.fillRect(40, 14, barW, TIME_BAR_H);
      }

      // 时间条边框
      ctx.strokeStyle = COLORS.cardBorder;
      ctx.lineWidth = 1;
      ctx.strokeRect(40, 14, width - 80, TIME_BAR_H);

      // 回合/关卡信息
      ctx.fillStyle = COLORS.muted;
      ctx.font = '600 14px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        '第 ' + round + ' 轮  ·  关卡 ' + level + '  ·  ' + (combo > 1 ? '×' + combo + ' 连击' : '无连击'),
        width / 2, 48
      );

      // 得分（右上角）
      ctx.fillStyle = COLORS.gold;
      ctx.font = '700 18px "Chakra Petch", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(score + ' 分', width - 40, 48);

      if (!isRunning) {
        drawIdle();
        return;
      }

      // 目标颜色标题
      ctx.fillStyle = COLORS.accent;
      ctx.font = '700 15px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('找出这个颜色', width / 2, Math.floor(height * 0.42) + 4);

      // 绘制所有卡片
      cards.forEach(function (card) {
        if (card.hit) return;

        // 卡片底色
        ctx.fillStyle = card.color;
        ctx.beginPath();
        roundRect(ctx, card.x, card.y, card.w, card.h, 12);
        ctx.fill();

        // 高光
        const grad = ctx.createLinearGradient(card.x, card.y, card.x, card.y + card.h);
        grad.addColorStop(0, 'rgba(255,255,255,0.2)');
        grad.addColorStop(1, 'rgba(0,0,0,0.18)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        roundRect(ctx, card.x, card.y, card.w, card.h, 12);
        ctx.fill();

        if (!card.isTarget) {
          // 干扰色加暗角
          ctx.fillStyle = 'rgba(0,0,0,0.2)';
          ctx.beginPath();
          roundRect(ctx, card.x + 2, card.y + 2, card.w - 4, card.h - 4, 10);
          ctx.fill();
        }
      });

      // 连击指示
      if (combo > 1) {
        ctx.fillStyle = COLORS.gold;
        ctx.font = '700 20px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('×' + combo + ' 连击!', width / 2, height - 30);
      }

      drawLivesIndicator();
    }

    function drawIdle() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = COLORS.accent;
      ctx.font = '700 32px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('色彩匹配', width / 2, height / 2 - 70);

      ctx.fillStyle = COLORS.gold;
      ctx.font = '600 18px "Chakra Petch", sans-serif';
      ctx.fillText('V2 限时挑战', width / 2, height / 2 - 30);

      ctx.fillStyle = COLORS.muted;
      ctx.font = '400 15px "Barlow", sans-serif';
      ctx.fillText('颜色渐变干扰 · 连击奖励 · 倒计时压力', width / 2, height / 2 + 6);

      // 颜色预览
      const previewSize = 32;
      const previewGap = 12;
      const totalW = BASE_COLORS.length * previewSize + (BASE_COLORS.length - 1) * previewGap;
      let px = (width - totalW) / 2;
      const py = height / 2 + 42;
      BASE_COLORS.forEach(function (c) {
        ctx.fillStyle = c;
        ctx.beginPath();
        roundRect(ctx, px, py, previewSize, previewSize, 6);
        ctx.fill();
        px += previewSize + previewGap;
      });

      const best = localStorage.getItem('best-color-v2') || 0;
      if (best > 0) {
        ctx.fillStyle = COLORS.gold;
        ctx.font = '600 14px "Chakra Petch", sans-serif';
        ctx.fillText('最高分 ' + best, width / 2, height / 2 + 100);
      }
    }

    function drawLivesIndicator() {
      const dotR = 9;
      const dotGap = 8;
      const totalW = 3 * dotR * 2 + 2 * dotGap;
      const startX = (width - totalW) / 2 + dotR;
      const y = height - 40;

      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(startX + i * (dotR * 2 + dotGap), y, dotR, 0, Math.PI * 2);
        ctx.fillStyle = i < lives ? (i < 1 ? COLORS.danger : COLORS.ok) : 'rgba(117,189,222,0.2)';
        ctx.fill();
      }
    }

    function drawFeedback(text, color) {
      ctx.fillStyle = COLORS.overlay;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = color;
      ctx.font = '700 44px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(text, width / 2, height / 2 + 16);
    }

    function getCardAt(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (clientX - rect.left) * scaleX;
      const y = (clientY - rect.top) * scaleY;

      for (let i = cards.length - 1; i >= 0; i--) {
        const c = cards[i];
        if (!c.hit && x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) {
          return c;
        }
      }
      return null;
    }

    function handleClick(e) {
      if (!isRunning || isPaused) return;
      const card = getCardAt(e.clientX, e.clientY);
      if (!card || card.isTarget) return;
      processClick(card);
    }

    function handleTouch(e) {
      e.preventDefault();
      if (!isRunning || isPaused) return;
      const touch = e.touches[0];
      const card = getCardAt(touch.clientX, touch.clientY);
      if (!card || card.isTarget) return;
      processClick(card);
    }

    function processClick(card) {
      card.hit = true;
      clearInterval(timerInterval);

      if (card.color === targetColor) {
        // 正确
        combo++;
        const comboBonus = Math.max(0, combo - 1) * 5;
        const baseScore = 15 + (maxTime > 0 ? Math.floor((timeLeft / maxTime) * 10) : 0);
        const gained = baseScore + comboBonus;
        score += gained;

        const feedbackText = combo > 1
          ? '+' + gained + ' (×' + combo + '!)'
          : '+' + gained + '!';
        drawFeedback(feedbackText, COLORS.ok);

        setTimeout(function () {
          if (isRunning) {
            draw();
            nextRound();
          }
        }, 500);
      } else {
        // 错误
        lives--;
        combo = 0;
        drawFeedback('错误!', COLORS.danger);
        updateHud();
        if (lives <= 0) {
          setTimeout(gameOver, 600);
        } else {
          setTimeout(function () {
            if (isRunning) nextRound();
          }, 600);
        }
      }
      updateHud();
    }

    function gameOver() {
      isRunning = false;
      clearInterval(timerInterval);
      drawFeedback('游戏结束!', COLORS.danger);
      setTimeout(function () {
        drawScoreScreen();
      }, 800);
      setStatus('游戏结束！得分：' + score);
      updateHud();

      const best = parseInt(localStorage.getItem('best-color-v2') || '0', 10);
      if (score > best) {
        localStorage.setItem('best-color-v2', score);
      }
    }

    function drawScoreScreen() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = COLORS.danger;
      ctx.font = '700 36px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('游戏结束', width / 2, height / 2 - 80);

      ctx.fillStyle = COLORS.gold;
      ctx.font = '700 28px "Chakra Petch", sans-serif';
      ctx.fillText('得分: ' + score, width / 2, height / 2 - 30);

      const best = parseInt(localStorage.getItem('best-color-v2') || '0', 10);
      const isNew = score > 0 && score >= best;
      ctx.fillStyle = isNew ? COLORS.gold : COLORS.muted;
      ctx.font = '600 16px "Chakra Petch", sans-serif';
      ctx.fillText(
        '最高分: ' + best + (isNew ? '  新纪录!' : ''),
        width / 2,
        height / 2 + 12
      );

      ctx.fillStyle = COLORS.accent;
      ctx.font = '600 16px "Chakra Petch", sans-serif';
      ctx.fillText('完成 ' + round + ' 轮', width / 2, height / 2 + 44);

      ctx.fillStyle = COLORS.muted;
      ctx.font = '400 14px "Barlow", sans-serif';
      ctx.fillText('点击"重开"再来一局', width / 2, height / 2 + 80);
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      isPaused = false;
      updateHud();
      setStatus('限时挑战开始！');
      setControls({
        startDisabled: true,
        pauseDisabled: false,
        restartDisabled: false,
        pauseLabel: '暂停'
      });
      nextRound();
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      if (isPaused) {
        setStatus('已暂停');
        drawFeedback('暂停', COLORS.accent);
      } else {
        setStatus('继续挑战！');
        draw();
        startTimer();
      }
      updateHud();
    }

    function restart() {
      clearInterval(timerInterval);
      reset();
      drawIdle();
      setStatus('按"开始"开始游戏');
      setControls({
        startDisabled: false,
        pauseDisabled: true,
        restartDisabled: false,
        pauseLabel: '暂停'
      });
    }

    function destroy() {
      clearInterval(timerInterval);
      cancelAnimationFrame(timeBarAnimId);
      canvas.removeEventListener('click', handleClick);
      canvas.removeEventListener('touchstart', handleTouch, { passive: false });
    }

    function setupEvents() {
      canvas.addEventListener('click', handleClick);
      canvas.addEventListener('touchstart', handleTouch, { passive: false });
    }

    function roundRect(ctx, x, y, w, h, r) {
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    return {
      mount,
      start,
      togglePause,
      restart,
      destroy
    };
  }

  global.ColorArcade = global.ColorArcade || {};
  global.ColorArcade.createColorV2 = createGame;
})(window);
