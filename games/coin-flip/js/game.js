// 硬币翻转游戏 - game.js
(function() {
  'use strict';

  // ==================== 常量 ====================
  const BEST_KEY = 'best-coin-flip';
  const V1_CLASSIC = 'classic';
  const V2_BET = 'bet';

  // ==================== Canvas 初始化 ====================
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');

  // 响应式Canvas尺寸
  function resizeCanvas() {
    const size = Math.min(window.innerWidth * 0.9, window.innerHeight * 0.6, 400);
    canvas.width = size;
    canvas.height = size;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // ==================== 游戏状态 ====================
  let mode = V1_CLASSIC; // 当前模式
  let score = 0; // 分数
  let streak = 0; // 连胜
  let best = 0; // 最高分
  let chips = 100; // 筹码（V2模式）
  let bet = 10; // 下注额（V2模式）
  let isFlipping = false; // 是否正在翻转
  let gameOver = false; // 游戏是否结束

  // 硬币状态
  const coin = {
    x: 0,
    y: 0,
    radius: 0,
    rotation: 0, // 旋转角度（弧度）
    flipProgress: 0, // 翻转进度 0-1
    flipSpeed: 0.05,
    result: null, // 'heads' 或 'tails'
    isShowingHeads: true // 当前显示正面还是反面
  };

  // 动画状态
  let animFrame = 0;
  let message = ''; // 显示消息
  let messageTimer = 0;

  // ==================== DOM 元素 ====================
  const scoreEl = document.getElementById('score');
  const streakEl = document.getElementById('streak');
  const bestEl = document.getElementById('best');
  const chipsEl = document.getElementById('chips');
  const chipsTextEl = document.getElementById('chips-text');
  const modeBtn = document.getElementById('mode-btn');
  const resetBtn = document.getElementById('reset-btn');
  const headsBtn = document.getElementById('heads-btn');
  const tailsBtn = document.getElementById('tails-btn');
  const betSection = document.getElementById('bet-section');
  const betInput = document.getElementById('bet-input');

  // ==================== 初始化 ====================
  function init() {
    // 读取最高分
    const savedBest = localStorage.getItem(BEST_KEY);
    if (savedBest) {
      best = parseInt(savedBest, 10) || 0;
    }

    // 初始化硬币位置
    updateCoinPosition();

    // 更新UI
    updateUI();

    // 开始游戏循环
    requestAnimationFrame(gameLoop);
  }

  function updateCoinPosition() {
    coin.x = canvas.width / 2;
    coin.y = canvas.height / 2;
    coin.radius = Math.min(canvas.width, canvas.height) * 0.3;
  }

  // ==================== 游戏逻辑 ====================
  function guess(userGuess) {
    if (isFlipping || gameOver) return;

    if (mode === V2_BET) {
      // V2模式：检查下注
      bet = parseInt(betInput.value, 10) || 10;
      if (bet > chips) {
        showMessage('下注不能超过筹码！');
        return;
      }
      if (bet <= 0) {
        showMessage('下注必须大于0！');
        return;
      }
    }

    // 开始翻转
    isFlipping = true;
    coin.flipProgress = 0;
    coin.rotation = 0;

    // 随机决定结果
    coin.result = Math.random() < 0.5 ? 'heads' : 'tails';

    // 翻转动画
    animateFlip(userGuess);
  }

  function animateFlip(userGuess) {
    const flipInterval = setInterval(() => {
      coin.flipProgress += coin.flipSpeed;
      coin.rotation += 0.3;

      if (coin.flipProgress >= 1) {
        clearInterval(flipInterval);
        coin.flipProgress = 1;
        isFlipping = false;

        // 确定结果
        const isHeads = coin.result === 'heads';
        coin.isShowingHeads = isHeads;

        // 检查猜测
        const correct = (userGuess === 'heads' && isHeads) || (userGuess === 'tails' && !isHeads);

        // 处理得分
        processResult(correct, userGuess);
      }
    }, 16); // ~60fps
  }

  function processResult(correct) {
    if (mode === V1_CLASSIC) {
      // V1经典模式
      if (correct) {
        streak++;
        const comboBonus = Math.min(streak, 5) * 10; // combo加成
        score += 10 + comboBonus;
        showMessage(`猜对了！+${10 + comboBonus}分 (连胜x${streak})`);
      } else {
        streak = 0;
        score = Math.max(0, score - 5);
        showMessage('猜错了！-5分');
      }

      // 更新最高分
      if (score > best) {
        best = score;
        localStorage.setItem(BEST_KEY, best.toString());
        showMessage(`新纪录！最高分: ${best}`);
      }
    } else {
      // V2赌注模式
      bet = parseInt(betInput.value, 10) || 10;

      if (correct) {
        chips += bet; // 猜对翻倍（赢回下注+等额奖励）
        showMessage(`猜对了！赢得${bet}筹码`);
      } else {
        chips -= bet; // 猜错输掉下注
        showMessage(`猜错了！失去${bet}筹码`);
      }

      // 检查是否破产
      if (chips <= 0) {
        chips = 0;
        gameOver = true;
        showMessage('破产了！游戏结束');
      }

      // 更新最高分（用筹码数）
      if (chips > best) {
        best = chips;
        localStorage.setItem(BEST_KEY, best.toString());
      }
    }

    updateUI();
  }

  function showMessage(msg) {
    message = msg;
    messageTimer = 120; // 2秒（60fps * 2）
  }

  // ==================== 模式切换 ====================
  function toggleMode() {
    if (isFlipping) return;

    if (mode === V1_CLASSIC) {
      mode = V2_BET;
      modeBtn.textContent = '经典模式';
      document.body.classList.add('mode-v2');
      betSection.style.display = 'flex';
      chipsEl.style.display = 'inline';
      scoreEl.style.display = 'none';
    } else {
      mode = V1_CLASSIC;
      modeBtn.textContent = '赌注模式';
      document.body.classList.remove('mode-v2');
      betSection.style.display = 'none';
      chipsEl.style.display = 'none';
      scoreEl.style.display = 'inline';
    }

    resetGame();
  }

  // ==================== 重置游戏 ====================
  function resetGame() {
    if (mode === V1_CLASSIC) {
      score = 0;
      streak = 0;
    } else {
      chips = 100;
      bet = 10;
      betInput.value = '10';
    }
    gameOver = false;
    isFlipping = false;
    coin.flipProgress = 0;
    coin.isShowingHeads = true;
    message = '';
    updateUI();
  }

  // ==================== 更新UI ====================
  function updateUI() {
    if (mode === V1_CLASSIC) {
      scoreEl.textContent = `得分: ${score}`;
      streakEl.textContent = `连胜: ${streak}`;
    } else {
      chipsTextEl.textContent = chips;
      chipsEl.textContent = `筹码: ${chips}`;
      streakEl.textContent = `筹码: ${chips}`;
    }
    bestEl.textContent = `最高: ${best}`;
  }

  // ==================== 绘制函数 ====================
  function draw() {
    // 清空画布
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制硬币
    drawCoin();

    // 绘制消息
    if (messageTimer > 0) {
      messageTimer--;
      drawMessage();
    }

    // 绘制游戏结束遮罩
    if (gameOver) {
      drawGameOver();
    }
  }

  function drawCoin() {
    const x = coin.x;
    const y = coin.y;
    const r = coin.radius;

    // 计算椭圆压缩（模拟3D翻转）
    const scaleX = Math.abs(Math.cos(coin.rotation));
    const currentRadiusX = r * scaleX;
    const currentRadiusY = r;

    // 绘制硬币阴影
    ctx.beginPath();
    ctx.ellipse(x + 5, y + 5, currentRadiusX, currentRadiusY, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fill();

    // 绘制硬币主体
    const gradient = ctx.createRadialGradient(x - r/3, y - r/3, 0, x, y, r);
    gradient.addColorStop(0, coin.isShowingHeads ? '#ffd700' : '#c0c0c0');
    gradient.addColorStop(1, coin.isShowingHeads ? '#daa520' : '#808080');

    ctx.beginPath();
    if (currentRadiusX > 0) {
      ctx.ellipse(x, y, currentRadiusX, currentRadiusY, 0, 0, Math.PI * 2);
    } else {
      // 翻转过程中，硬币边缘不可见时绘制线
      ctx.moveTo(x, y - r);
      ctx.lineTo(x, y + r);
    }
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 绘制硬币图案
    if (currentRadiusX > r * 0.3) {
      ctx.fillStyle = '#000';
      ctx.font = `bold ${r * 0.5}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(coin.isShowingHeads ? '正' : '反', x, y);
    }

    // 绘制旋转高光
    if (isFlipping) {
      const highlightX = x + Math.cos(coin.rotation) * r * 0.3;
      const highlightY = y + Math.sin(coin.rotation) * r * 0.3;
      ctx.beginPath();
      ctx.arc(highlightX, highlightY, r * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.fill();
    }
  }

  function drawMessage() {
    const alpha = Math.min(1, messageTimer / 30);
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(message, canvas.width / 2, canvas.height - 50);
  }

  function drawGameOver() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 30);

    ctx.font = '24px Arial';
    ctx.fillText(`最终${mode === V1_CLASSIC ? '得分' : '筹码'}: ${mode === V1_CLASSIC ? score : chips}`, canvas.width / 2, canvas.height / 2 + 20);

    ctx.font = '18px Arial';
    ctx.fillText('点击重置按钮重新开始', canvas.width / 2, canvas.height / 2 + 60);
  }

  // ==================== 游戏循环 ====================
  function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
  }

  function update() {
    // 更新硬币旋转（如果没有在翻转动画中）
    if (!isFlipping && coin.flipProgress === 0) {
      coin.rotation += 0.02; // 缓慢旋转
    }

    animFrame++;
  }

  // ==================== 事件监听 ====================
  modeBtn.addEventListener('click', toggleMode);

  resetBtn.addEventListener('click', () => {
    resetGame();
  });

  headsBtn.addEventListener('click', () => {
    guess('heads');
  });

  tailsBtn.addEventListener('click', () => {
    guess('tails');
  });

  betInput.addEventListener('change', () => {
    bet = parseInt(betInput.value, 10) || 10;
    if (bet < 1) bet = 1;
    if (bet > chips && mode === V2_BET) bet = chips;
    betInput.value = bet;
  });

  // 键盘快捷键
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'h') {
      guess('heads');
    } else if (e.key === 'ArrowRight' || e.key === 't') {
      guess('tails');
    } else if (e.key === ' ') {
      toggleMode();
    } else if (e.key === 'r') {
      resetGame();
    }
  });

  // ==================== 启动游戏 ====================
  init();
  updateCoinPosition();

})();
