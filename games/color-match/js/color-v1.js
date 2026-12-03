/**
 * Color Match V1 - Classic Mode
 * 屏幕显示目标颜色，玩家点击匹配的颜色方块
 * 正确得分，错误扣生命
 */
(function createColorV1(global) {
  // 预定义颜色池（HSL 确保视觉差异大）
  const BASE_COLORS = [
    '#e74c3c', // 红
    '#3498db', // 蓝
    '#2ecc71', // 绿
    '#f39c12', // 黄橙
    '#9b59b6', // 紫
    '#1abc9c', // 青
    '#e91e63', // 粉
    '#ff5722', // 橙
    '#00bcd4', // 亮青
    '#8bc34a', // 亮绿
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
    overlay: 'rgba(3, 15, 26, 0.72)'
  };

  function createGame() {
    let canvas, ctx;
    let width, height;
    let score, lives, level, round;
    let targetColor, options;
    let isRunning, isPaused;
    let animationId, timerInterval;
    let roundStartTime;
    let setHud, setStatus, setControls;
    let cardPadding, cardGap, cols, cardW, cardH;
    let cards = []; // { x, y, w, h, color, hit }

    function mount(options_) {
      canvas = options_.canvas;
      ctx = canvas.getContext('2d');
      setHud = options_.setHud;
      setStatus = options_.setStatus;
      setControls = options_.setControls;

      width = canvas.width;
      height = canvas.height;

      // 3列颜色选项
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
      isRunning = false;
      isPaused = false;
      cards = [];
      updateHud();
    }

    function updateHud() {
      setHud({
        score,
        lives,
        level,
        state: isRunning
          ? (isPaused ? '暂停' : '游戏中')
          : '空闲'
      });
    }

    function getLevelOptionCount() {
      // 随关卡增加选项数量，最多 6 个
      return Math.min(3 + Math.floor((level - 1) / 2), 6);
    }

    function pickColors(optionCount) {
      const shuffled = [...BASE_COLORS].sort(() => Math.random() - 0.5);
      const picked = shuffled.slice(0, optionCount);
      const targetIdx = Math.floor(Math.random() * picked.length);
      targetColor = picked[targetIdx];

      // 洗牌使目标位置随机
      const shuffledOptions = [...picked].sort(() => Math.random() - 0.5);
      return shuffledOptions;
    }

    function buildCards(colorOptions) {
      cards = [];
      const topAreaH = Math.floor(height * 0.38);
      const targetBlockH = Math.floor(topAreaH * 0.58);
      const targetY = Math.floor((topAreaH - targetBlockH) / 2);

      // 目标色块
      cards.push({
        x: Math.floor((width - cardW) / 2),
        y: targetY,
        w: cardW,
        h: targetBlockH,
        color: targetColor,
        isTarget: true,
        hit: false
      });

      // 选项区域
      const optionsY = topAreaH + 10;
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
      // 每 5 轮升一级
      level = Math.floor((round - 1) / 5) + 1;
      const optionCount = getLevelOptionCount();
      const colorOptions = pickColors(optionCount);
      buildCards(colorOptions);
      roundStartTime = Date.now();
      updateHud();
      draw();
    }

    function draw() {
      // 背景
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 顶部分数/生命 HUD 装饰线
      ctx.strokeStyle = COLORS.cardBorder;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(40, 20);
      ctx.lineTo(width - 40, 20);
      ctx.stroke();

      // 关卡提示
      ctx.fillStyle = COLORS.muted;
      ctx.font = '600 14px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('第 ' + round + ' 轮  ·  关卡 ' + level, width / 2, 38);

      if (!isRunning) {
        drawIdle();
        return;
      }

      // 目标颜色区标题
      ctx.fillStyle = COLORS.accent;
      ctx.font = '700 15px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('找出这个颜色', width / 2, Math.floor(height * 0.38) + 4);

      // 绘制所有卡片
      cards.forEach(function (card) {
        if (card.hit) return;

        ctx.fillStyle = card.color;
        ctx.beginPath();
        roundRect(ctx, card.x, card.y, card.w, card.h, 12);
        ctx.fill();

        // 高光
        const grad = ctx.createLinearGradient(card.x, card.y, card.x, card.y + card.h);
        grad.addColorStop(0, 'rgba(255,255,255,0.18)');
        grad.addColorStop(1, 'rgba(0,0,0,0.15)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        roundRect(ctx, card.x, card.y, card.w, card.h, 12);
        ctx.fill();

        if (!card.isTarget) {
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.beginPath();
          roundRect(ctx, card.x + 2, card.y + 2, card.w - 4, card.h - 4, 10);
          ctx.fill();
        }
      });

      // 生命指示（底部）
      drawLivesIndicator();
    }

    function drawIdle() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 欢迎信息
      ctx.fillStyle = COLORS.accent;
      ctx.font = '700 32px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('色彩匹配', width / 2, height / 2 - 50);

      ctx.fillStyle = COLORS.muted;
      ctx.font = '400 16px "Barlow", sans-serif';
      ctx.fillText('V1 经典模式', width / 2, height / 2 - 12);
      ctx.fillText('观察目标颜色，点击匹配方块', width / 2, height / 2 + 14);

      // 预览颜色方块
      const previewSize = 36;
      const previewGap = 14;
      const totalW = BASE_COLORS.length * previewSize + (BASE_COLORS.length - 1) * previewGap;
      let px = (width - totalW) / 2;
      const py = height / 2 + 48;
      BASE_COLORS.forEach(function (c) {
        ctx.fillStyle = c;
        ctx.beginPath();
        roundRect(ctx, px, py, previewSize, previewSize, 8);
        ctx.fill();
        px += previewSize + previewGap;
      });

      // 最高分
      const best = localStorage.getItem('best-color-v1') || 0;
      if (best > 0) {
        ctx.fillStyle = COLORS.gold;
        ctx.font = '600 14px "Chakra Petch", sans-serif';
        ctx.fillText('最高分 ' + best, width / 2, height / 2 + 110);
      }
    }

    function drawLivesIndicator() {
      const dotR = 10;
      const dotGap = 8;
      const totalW = 3 * dotR * 2 + 2 * dotGap;
      const startX = (width - totalW) / 2 + dotR;
      const y = height - 40;

      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(startX + i * (dotR * 2 + dotGap), y, dotR, 0, Math.PI * 2);
        if (i < lives) {
          ctx.fillStyle = i < 1 ? COLORS.danger : COLORS.ok;
        } else {
          ctx.fillStyle = 'rgba(117,189,222,0.2)';
        }
        ctx.fill();
      }
    }

    function drawFeedback(text, color) {
      ctx.fillStyle = COLORS.overlay;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = color;
      ctx.font = '700 48px "Chakra Petch", sans-serif';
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
      draw();

      if (card.color === targetColor) {
        // 正确
        const bonus = Math.max(10, 20 - (round - 1) * 1);
        score += bonus;
        drawFeedback('+' + bonus + '!', COLORS.ok);
        setTimeout(function () {
          if (isRunning) {
            draw();
            nextRound();
          }
        }, 500);
      } else {
        // 错误
        lives--;
        drawFeedback('错误!', COLORS.danger);
        updateHud();
        if (lives <= 0) {
          setTimeout(gameOver, 600);
        } else {
          setTimeout(function () {
            if (isRunning) {
              draw();
              nextRound();
            }
          }, 500);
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

      const best = parseInt(localStorage.getItem('best-color-v1') || '0', 10);
      if (score > best) {
        localStorage.setItem('best-color-v1', score);
      }
    }

    function drawScoreScreen() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = COLORS.danger;
      ctx.font = '700 36px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('游戏结束', width / 2, height / 2 - 60);

      ctx.fillStyle = COLORS.text;
      ctx.font = '600 22px "Chakra Petch", sans-serif';
      ctx.fillText('得分: ' + score, width / 2, height / 2 - 16);

      const best = parseInt(localStorage.getItem('best-color-v1') || '0', 10);
      const isNew = score > 0 && score >= best;
      ctx.fillStyle = isNew ? COLORS.gold : COLORS.muted;
      ctx.font = '600 16px "Chakra Petch", sans-serif';
      ctx.fillText(
        '最高分: ' + best + (isNew ? '  新纪录!' : ''),
        width / 2,
        height / 2 + 20
      );

      ctx.fillStyle = COLORS.muted;
      ctx.font = '400 14px "Barlow", sans-serif';
      ctx.fillText('点击"重开"再来一局', width / 2, height / 2 + 60);
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      isPaused = false;
      updateHud();
      setStatus('点击匹配的目标颜色！');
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
        setStatus('继续游戏！');
        draw();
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
  global.ColorArcade.createColorV1 = createGame;
})(window);
