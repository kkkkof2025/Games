/**
 * Roulette V2: 极速轮盘
 * Fast mode: 60 seconds, quick betting on red/black, streak bonuses
 */
(function registerRouletteV2(global) {
  const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

  function isRed(num) {
    return RED_NUMBERS.indexOf(num) !== -1;
  }

  function isBlack(num) {
    return num > 0 && !isRed(num);
  }

  function createRouletteV2() {
    let canvas = null;
    let ctx = null;
    let setHud = null;
    let setStatus = null;
    let setInstruction = null;
    let setControls = null;

    let gameState = 'idle'; // idle, betting, spinning, result, finished
    let timeLeft = 60;
    let timerInterval = null;
    let chips = 1000;
    let initialChips = 1000;
    let bestProfit = parseInt(localStorage.getItem('best-roulette-v2') || '0', 10);
    let currentBet = 0; // 0 = no bet, 1 = red, 2 = black
    let betAmount = 100;
    let streak = 0;
    let spinAngle = 0;
    let ballAngle = 0;
    let spinSpeed = 0;
    let ballSpeed = 0;
    let winningNumber = -1;
    let animationId = null;
    let resultTimer = 0;
    let wins = 0;
    let losses = 0;

    // Bet buttons
    let redButton = { x: 0, y: 0, w: 0, h: 0 };
    let blackButton = { x: 0, y: 0, w: 0, h: 0 };
    let spinButton = { x: 0, y: 0, w: 0, h: 0 };

    function mount(opts) {
      canvas = opts.canvas;
      ctx = canvas.getContext('2d');
      setHud = opts.setHud;
      setStatus = opts.setStatus;
      setInstruction = opts.setInstruction;
      setControls = opts.setControls;

      setHud({ score: 0, lives: 0, level: timeLeft, state: '准备' });
      setStatus('极速轮盘 - 60秒内尽可能赢取更多筹码！');
      setInstruction('下注100筹码在红或黑，连续获胜有加成！');
      setControls({
        startDisabled: false,
        pauseDisabled: true,
        restartDisabled: false
      });

      setupBetButtons();
      canvas.addEventListener('click', onClick);
      draw();
    }

    function setupBetButtons() {
      const w = canvas.width;
      const h = canvas.height;

      redButton = { x: w / 2 - 260, y: h - 120, w: 240, h: 80 };
      blackButton = { x: w / 2 + 20, y: h - 120, w: 240, h: 80 };
      spinButton = { x: w - 200, y: h - 120, w: 180, h: 80 };
    }

    function getMousePos(evt) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: (evt.clientX - rect.left) * scaleX,
        y: (evt.clientY - rect.top) * scaleY
      };
    }

    function onClick(evt) {
      if (gameState === 'finished') {
        return;
      }

      const pos = getMousePos(evt);

      if (gameState === 'idle' || gameState === 'result') {
        // Check red button
        if (pos.x >= redButton.x && pos.x <= redButton.x + redButton.w &&
            pos.y >= redButton.y && pos.y <= redButton.y + redButton.h) {
          placeBet(1);
          return;
        }

        // Check black button
        if (pos.x >= blackButton.x && pos.x <= blackButton.x + blackButton.w &&
            pos.y >= blackButton.y && pos.y <= blackButton.y + blackButton.h) {
          placeBet(2);
          return;
        }

        // Check spin button
        if (pos.x >= spinButton.x && pos.x <= spinButton.x + spinButton.w &&
            pos.y >= spinButton.y && pos.y <= spinButton.y + spinButton.h) {
          if (currentBet > 0) {
            spin();
          }
          return;
        }
      }
    }

    function placeBet(betType) {
      if (gameState === 'finished') return;
      if (chips < betAmount) {
        setStatus('筹码不足！');
        return;
      }

      currentBet = betType;
      setStatus('已下注 ' + betAmount + ' 筹码在' + (betType === 1 ? '红' : '黑') + '色');
      draw();
    }

    function start() {
      if (gameState === 'idle') {
        gameState = 'betting';
        timeLeft = 60;
        chips = 1000;
        initialChips = 1000;
        currentBet = 0;
        streak = 0;
        wins = 0;
        losses = 0;

        setHud({ score: 0, lives: 0, level: timeLeft, state: '进行中' });
        setControls({ startDisabled: true, pauseDisabled: true });
        setStatus('游戏开始！60秒内赢取尽可能多的筹码！');

        timerInterval = setInterval(function() {
          timeLeft--;
          setHud({ score: chips - initialChips, lives: currentBet > 0 ? betAmount : 0, level: timeLeft, state: '进行中' });

          if (timeLeft <= 0) {
            finishGame();
          }
        }, 1000);

        gameState = 'betting';
        draw();
      } else if (gameState === 'result') {
        currentBet = 0;
        gameState = 'betting';
        setStatus('下注红或黑，然后点击旋转！');
        draw();
      }
    }

    function spin() {
      if (currentBet === 0) return;

      gameState = 'spinning';
      setStatus('旋转中...');

      // Deduct bet
      chips -= betAmount;

      // Determine result
      winningNumber = Math.floor(Math.random() * 37);

      // Fast spin animation
      spinSpeed = 15 + Math.random() * 5;
      ballSpeed = -20 - Math.random() * 8;

      function animate() {
        spinAngle += spinSpeed;
        ballAngle += ballSpeed;

        spinSpeed *= 0.985;
        ballSpeed *= 0.982;

        if (Math.abs(spinSpeed) < 0.1 && Math.abs(ballSpeed) < 0.1) {
          spinSpeed = 0;
          ballSpeed = 0;
          showSpinResult();
          return;
        }

        draw();
        animationId = requestAnimationFrame(animate);
      }

      animate();
    }

    function showSpinResult() {
      gameState = 'result';

      const won = (currentBet === 1 && isRed(winningNumber)) ||
                   (currentBet === 2 && isBlack(winningNumber));

      let winAmount = 0;

      if (won) {
        wins++;
        streak++;

        // Calculate payout with streak bonus
        let multiplier = 2; // 1:1 payout
        if (streak >= 3) multiplier = 2 + Math.floor(streak / 3);
        if (multiplier > 5) multiplier = 5; // Cap at 5x

        winAmount = betAmount * multiplier;
        chips += winAmount;

        setStatus('开奖: ' + winningNumber + ' (' + (isRed(winningNumber) ? '红' : isBlack(winningNumber) ? '黑' : '绿') + ') 获胜! +' + winAmount + ' (连胜: ' + streak + ')');
      } else {
        losses++;
        streak = 0;
        setStatus('开奖: ' + winningNumber + ' (' + (isRed(winningNumber) ? '红' : isBlack(winningNumber) ? '黑' : '绿') + ') 失败! -' + betAmount);
      }

      const profit = chips - initialChips;
      if (profit > bestProfit) {
        bestProfit = profit;
        localStorage.setItem('best-roulette-v2', String(bestProfit));
      }

      setHud({ score: profit, lives: 0, level: timeLeft, state: '结果' });
      currentBet = 0;

      draw();

      // Auto-continue after delay
      setTimeout(function() {
        if (gameState === 'result' && timeLeft > 0 && chips > 0) {
          gameState = 'betting';
          setStatus('继续下注！筹码: ' + chips);
          draw();
        }
      }, 1500);
    }

    function finishGame() {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }

      gameState = 'finished';

      const profit = chips - initialChips;
      if (profit > bestProfit) {
        bestProfit = profit;
        localStorage.setItem('best-roulette-v2', String(bestProfit));
      }

      setHud({ score: profit, lives: 0, level: 0, state: '结束' });
      setStatus('时间到! 利润: ' + profit + ' | 最高: ' + bestProfit);
      setControls({ startDisabled: true, restartDisabled: false });

      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, '#1a0a2a');
      gradient.addColorStop(1, '#0a1a2a');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw timer
      drawTimer();

      // Draw wheel (smaller, right side)
      drawWheel();

      // Draw chips display
      drawChipsDisplay();

      // Draw bet buttons
      drawBetButtons();

      // Draw result display
      if (gameState === 'result' || gameState === 'finished') {
        drawResult();
      }

      // Draw streak indicator
      if (streak > 0) {
        drawStreak();
      }
    }

    function drawTimer() {
      const x = 30;
      const y = 30;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(x, y, 200, 60);

      ctx.strokeStyle = timeLeft <= 10 ? '#ff4444' : '#ffcc00';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 200, 60);

      ctx.fillStyle = timeLeft <= 10 ? '#ff4444' : '#ffcc00';
      ctx.font = 'bold 32px Chakra Petch, Arial';
      ctx.textAlign = 'left';
      ctx.fillText(timeLeft + 's', x + 15, y + 45);

      ctx.fillStyle = '#ffffff';
      ctx.font = '14px Arial';
      ctx.fillText('时间', x + 80, y + 30);
      ctx.fillText('剩余', x + 80, y + 50);
    }

    function drawWheel() {
      const cx = canvas.width - 180;
      const cy = canvas.height / 2 - 40;
      const radius = 130;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(spinAngle * Math.PI / 180);

      // Simplified wheel - just red/black/green sections
      const sections = [
        { color: '#00aa44', label: '0' }
      ];

      for (let i = 1; i <= 36; i++) {
        sections.push({
          color: isRed(i) ? '#cc0000' : '#1a1a1a',
          label: String(i)
        });
      }

      const anglePerSegment = (2 * Math.PI) / 37;
      for (let i = 0; i < 37; i++) {
        const startAngle = i * anglePerSegment - Math.PI / 2;
        const endAngle = startAngle + anglePerSegment;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, startAngle, endAngle);
        ctx.closePath();

        ctx.fillStyle = sections[i].color;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      ctx.restore();

      // Draw ball
      if (gameState === 'spinning') {
        ctx.save();
        ctx.translate(cx, cy);
        const ballRadius = 6;
        const ballOrbit = radius - 15;
        const bx = Math.cos(ballAngle * Math.PI / 180) * ballOrbit;
        const by = Math.sin(ballAngle * Math.PI / 180) * ballOrbit;
        ctx.beginPath();
        ctx.arc(bx, by, ballRadius, 0, 2 * Math.PI);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Draw center
      ctx.beginPath();
      ctx.arc(cx, cy, 15, 0, 2 * Math.PI);
      ctx.fillStyle = '#333333';
      ctx.fill();
      ctx.strokeStyle = '#888888';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw pointer
      ctx.beginPath();
      ctx.moveTo(cx + radius + 8, cy);
      ctx.lineTo(cx + radius + 20, cy - 8);
      ctx.lineTo(cx + radius + 20, cy + 8);
      ctx.closePath();
      ctx.fillStyle = '#ffcc00';
      ctx.fill();
    }

    function drawChipsDisplay() {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(canvas.width - 280, 10, 270, 100);

      ctx.strokeStyle = '#ffcc00';
      ctx.lineWidth = 2;
      ctx.strokeRect(canvas.width - 280, 10, 270, 100);

      ctx.fillStyle = '#ffcc00';
      ctx.font = 'bold 18px Chakra Petch, Arial';
      ctx.textAlign = 'left';
      ctx.fillText('筹码: ' + chips, canvas.width - 270, 35);

      const profit = chips - initialChips;
      ctx.fillStyle = profit >= 0 ? '#88ff88' : '#ff8888';
      ctx.font = 'bold 16px Arial';
      ctx.fillText('利润: ' + (profit >= 0 ? '+' : '') + profit, canvas.width - 270, 58);

      ctx.fillStyle = '#ffffff';
      ctx.font = '14px Arial';
      ctx.fillText('胜: ' + wins + ' | 负: ' + losses, canvas.width - 270, 80);

      ctx.fillStyle = '#88aaff';
      ctx.fillText('最高: ' + bestProfit, canvas.width - 270, 100);
    }

    function drawBetButtons() {
      if (gameState === 'finished') return;

      // Red button
      ctx.fillStyle = currentBet === 1 ? '#ff4444' : '#cc0000';
      ctx.fillRect(redButton.x, redButton.y, redButton.w, redButton.h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(redButton.x, redButton.y, redButton.w, redButton.h);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('红', redButton.x + redButton.w / 2, redButton.y + redButton.h / 2 - 10);
      ctx.font = '14px Arial';
      ctx.fillText('下注100', redButton.x + redButton.w / 2, redButton.y + redButton.h / 2 + 15);

      // Black button
      ctx.fillStyle = currentBet === 2 ? '#444444' : '#1a1a1a';
      ctx.fillRect(blackButton.x, blackButton.y, blackButton.w, blackButton.h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(blackButton.x, blackButton.y, blackButton.w, blackButton.h);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px Arial';
      ctx.fillText('黑', blackButton.x + blackButton.w / 2, blackButton.y + blackButton.h / 2 - 10);
      ctx.font = '14px Arial';
      ctx.fillText('下注100', blackButton.x + blackButton.w / 2, blackButton.y + blackButton.h / 2 + 15);

      // Spin button
      if (currentBet > 0 && gameState === 'betting') {
        ctx.fillStyle = '#00aa44';
        ctx.fillRect(spinButton.x, spinButton.y, spinButton.w, spinButton.h);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(spinButton.x, spinButton.y, spinButton.w, spinButton.h);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px Arial';
        ctx.fillText('旋转', spinButton.x + spinButton.w / 2, spinButton.y + spinButton.h / 2);
      }
    }

    function drawResult() {
      if (winningNumber < 0) return;

      const alpha = gameState === 'finished' ? 0.95 : 0.9;
      ctx.fillStyle = 'rgba(0, 0, 0, ' + alpha + ')';
      ctx.fillRect(canvas.width / 2 - 180, canvas.height / 2 - 80, 360, 160);

      ctx.strokeStyle = '#ffcc00';
      ctx.lineWidth = 3;
      ctx.strokeRect(canvas.width / 2 - 180, canvas.height / 2 - 80, 360, 160);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('开奖: ' + winningNumber, canvas.width / 2, canvas.height / 2 - 30);

      ctx.font = 'bold 18px Arial';
      const numColor = isRed(winningNumber) ? '#ff4444' : isBlack(winningNumber) ? '#ffffff' : '#00aa44';
      ctx.fillStyle = numColor;
      ctx.fillText('(' + (isRed(winningNumber) ? '红色' : isBlack(winningNumber) ? '黑色' : '绿色') + ')', canvas.width / 2, canvas.height / 2 + 5);

      if (gameState === 'finished') {
        const profit = chips - initialChips;
        ctx.fillStyle = profit >= 0 ? '#88ff88' : '#ff8888';
        ctx.font = 'bold 20px Arial';
        ctx.fillText('最终利润: ' + (profit >= 0 ? '+' : '') + profit, canvas.width / 2, canvas.height / 2 + 40);

        ctx.fillStyle = '#ffcc00';
        ctx.fillText('最高纪录: ' + bestProfit, canvas.width / 2, canvas.height / 2 + 70);
      }
    }

    function drawStreak() {
      ctx.fillStyle = 'rgba(255, 100, 0, 0.9)';
      ctx.fillRect(canvas.width / 2 - 100, 20, 200, 50);

      ctx.strokeStyle = '#ffcc00';
      ctx.lineWidth = 2;
      ctx.strokeRect(canvas.width / 2 - 100, 20, 200, 50);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('连胜: ' + streak, canvas.width / 2, 42);

      const multiplier = 2 + Math.floor(streak / 3);
      if (multiplier > 2) {
        ctx.font = '14px Arial';
        ctx.fillText('加成: ' + Math.min(multiplier, 5) + 'x', canvas.width / 2, 60);
      }
    }

    function togglePause() {
      // Not implemented
    }

    function restart() {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }

      gameState = 'idle';
      timeLeft = 60;
      chips = 1000;
      initialChips = 1000;
      currentBet = 0;
      streak = 0;
      spinAngle = 0;
      ballAngle = 0;
      winningNumber = -1;
      wins = 0;
      losses = 0;

      setHud({ score: 0, lives: 0, level: timeLeft, state: '准备' });
      setStatus('极速轮盘 - 60秒内尽可能赢取更多筹码！');
      setInstruction('下注100筹码在红或黑，连续获胜有加成！');
      setControls({
        startDisabled: false,
        pauseDisabled: true,
        restartDisabled: false
      });

      draw();
    }

    function destroy() {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
      if (canvas) {
        canvas.removeEventListener('click', onClick);
      }
    }

    return {
      mount: mount,
      start: start,
      togglePause: togglePause,
      restart: restart,
      destroy: destroy
    };
  }

  global.RouletteArcade = global.RouletteArcade || {};
  global.RouletteArcade.createRouletteV2 = createRouletteV2;
})(window);
