/**
 * 老虎机 V1: 经典3轴
 * Classic 3-reel slot machine with traditional symbols
 */
(function (global) {
  'use strict';

  const SYMBOLS = ['🍒', '🍋', '🍊', '🍇', '🔔', '⭐', '7️⃣'];
  const SYMBOL_VALUES = {
    '🍒': 10,
    '🍋': 15,
    '🍊': 20,
    '🍇': 25,
    '🔔': 30,
    '⭐': 50,
    '7️⃣': 100
  };

  function createSlotV1() {
    let canvas, ctx;
    let setHud, setStatus, setInstruction, setControls;
    let animFrame = null;
    let running = false, paused = false;

    // Game state
    let coins = 1000;
    let bet = 10;
    let bestCoins = 1000;
    let reels = [0, 0, 0];
    let spinning = false;
    let spinSpeeds = [0, 0, 0];
    let stopTimers = [0, 0, 0];
    let gameOver = false;
    let lastWin = 0;
    let winAnimation = 0;

    // Visual state
    let reelOffsets = [0, 0, 0];
    let targetSymbols = [0, 0, 0];

    // Dimensions
    let reelX = [200, 400, 600];
    let reelWidth = 120;
    let reelHeight = 300;
    let symbolHeight = 100;

    function init() {
      const best = parseInt(localStorage.getItem('best-slot-v1') || '1000', 10);
      bestCoins = best;
      updateHud();
      draw();
    }

    function reset() {
      coins = 1000;
      bet = 10;
      reels = [0, 0, 0];
      spinning = false;
      gameOver = false;
      lastWin = 0;
      winAnimation = 0;
      reelOffsets = [0, 0, 0];
      updateHud();
      draw();
    }

    function updateHud() {
      setHud({ 
        score: coins, 
        lives: bet, 
        level: bestCoins, 
        state: gameOver ? '破产' : (spinning ? '转动中' : '等待') 
      });
    }

    function drawBackground() {
      // Casino-themed gradient
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, '#1a0a2e');
      grad.addColorStop(0.5, '#2d1b4e');
      grad.addColorStop(1, '#1a0a2e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Decorative stars
      ctx.save();
      ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
      for (let i = 0; i < 50; i++) {
        const x = (i * 137) % canvas.width;
        const y = (i * 89) % canvas.height;
        const size = 1 + (i % 3);
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Machine frame
      ctx.save();
      const frameX = 150;
      const frameY = 80;
      const frameW = 660;
      const frameH = 340;

      // Outer frame
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(frameX - 20, frameY - 20, frameW + 40, frameH + 40);
      
      // Gold trim
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 4;
      ctx.strokeRect(frameX - 15, frameY - 15, frameW + 30, frameH + 30);

      // Inner machine
      const machineGrad = ctx.createLinearGradient(frameX, frameY, frameX, frameY + frameH);
      machineGrad.addColorStop(0, '#4a0080');
      machineGrad.addColorStop(0.5, '#2a0050');
      machineGrad.addColorStop(1, '#4a0080');
      ctx.fillStyle = machineGrad;
      ctx.fillRect(frameX, frameY, frameW, frameH);

      ctx.restore();
    }

    function drawReels() {
      const baseY = 120;
      
      for (let r = 0; r < 3; r++) {
        const x = reelX[r];
        
        // Reel background
        ctx.save();
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(x - reelWidth/2, baseY, reelWidth, reelHeight);
        
        // Visible window
        ctx.beginPath();
        ctx.rect(x - reelWidth/2, baseY, reelWidth, reelHeight);
        ctx.clip();

        // Draw symbols
        const offset = reelOffsets[r];
        const symbolIndex = Math.floor(offset / symbolHeight);
        const symbolOffset = offset % symbolHeight;

        for (let i = -1; i <= 3; i++) {
          const idx = (symbolIndex + i + SYMBOLS.length * 100) % SYMBOLS.length;
          const symbol = SYMBOLS[idx];
          const y = baseY + (i * symbolHeight) - symbolOffset + symbolHeight/2;
          
          ctx.font = '60px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(symbol, x, y + symbolHeight/2);
        }

        ctx.restore();

        // Reel border
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        ctx.strokeRect(x - reelWidth/2, baseY, reelWidth, reelHeight);

        // Center line indicator
        ctx.strokeStyle = '#ff6f61';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(x - reelWidth/2 - 10, baseY + reelHeight/2);
        ctx.lineTo(x + reelWidth/2 + 10, baseY + reelHeight/2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    function drawUI() {
      // Title
      ctx.save();
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 36px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🎰 经典老虎机 🎰', canvas.width / 2, 50);
      ctx.restore();

      // Coins display
      ctx.save();
      ctx.fillStyle = '#e6f5ff';
      ctx.font = 'bold 28px "Chakra Petch", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('💰 金币: ' + coins, 30, 480);
      ctx.restore();

      // Bet display
      ctx.save();
      ctx.fillStyle = '#3cd0ff';
      ctx.font = 'bold 24px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('下注: ' + bet, canvas.width / 2, 480);
      ctx.restore();

      // Best record
      ctx.save();
      ctx.fillStyle = '#ffc857';
      ctx.font = '20px "Barlow", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('🏆 最高: ' + bestCoins, canvas.width - 30, 480);
      ctx.restore();

      // Last win
      if (lastWin > 0 && winAnimation > 0) {
        ctx.save();
        const alpha = Math.min(1, winAnimation / 30);
        ctx.fillStyle = `rgba(62, 229, 140, ${alpha})`;
        ctx.font = 'bold 32px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🎉 赢得 ' + lastWin + ' 金币！', canvas.width / 2, 520);
        ctx.restore();
      }

      // Bet buttons (drawn on canvas for interaction)
      if (!spinning && !gameOver) {
        const btnY = 500;
        const btnW = 60;
        const btnH = 30;
        
        // Bet buttons
        ctx.font = '14px "Barlow", sans-serif';
        ctx.fillStyle = '#9db9c9';
        ctx.textAlign = 'center';
        ctx.fillText('调整下注:', canvas.width / 2, btnY - 15);
      }
    }

    function drawGameOver() {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#ff6f61';
      ctx.font = 'bold 48px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💸 破产了！', canvas.width / 2, canvas.height / 2 - 40);

      ctx.fillStyle = '#e6f5ff';
      ctx.font = '28px "Chakra Petch", sans-serif';
      ctx.fillText('最高金币: ' + bestCoins, canvas.width / 2, canvas.height / 2 + 20);

      ctx.fillStyle = '#3cd0ff';
      ctx.font = '20px "Barlow", sans-serif';
      ctx.fillText('点击"重开"按钮重新开始', canvas.width / 2, canvas.height / 2 + 60);
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBackground();
      drawReels();
      drawUI();
      if (gameOver) drawGameOver();
    }

    function spin() {
      if (spinning || gameOver || coins < bet) return;

      spinning = true;
      coins -= bet;
      lastWin = 0;
      winAnimation = 0;

      // Update best if needed
      if (coins > bestCoins) {
        bestCoins = coins;
        localStorage.setItem('best-slot-v1', String(bestCoins));
      }

      // Random target symbols
      for (let i = 0; i < 3; i++) {
        targetSymbols[i] = Math.floor(Math.random() * SYMBOLS.length);
      }

      // Initialize spin speeds
      spinSpeeds = [25, 25, 25];
      stopTimers = [60, 90, 120]; // Frames until stop

      updateHud();
      setStatus('转动中...');
    }

    function updateSpin() {
      if (!spinning) return;

      let allStopped = true;

      for (let i = 0; i < 3; i++) {
        if (stopTimers[i] > 0) {
          stopTimers[i]--;
          reelOffsets[i] += spinSpeeds[i];
          
          // Slow down near end
          if (stopTimers[i] < 20) {
            spinSpeeds[i] = Math.max(5, spinSpeeds[i] - 1);
          }

          allStopped = false;
        } else {
          // Snap to final position
          const targetOffset = targetSymbols[i] * symbolHeight;
          reelOffsets[i] = targetOffset;
        }
      }

      if (allStopped) {
        spinning = false;
        checkWin();
      }
    }

    function checkWin() {
      const s0 = targetSymbols[0];
      const s1 = targetSymbols[1];
      const s2 = targetSymbols[2];

      const sym0 = SYMBOLS[s0];
      const sym1 = SYMBOLS[s1];
      const sym2 = SYMBOLS[s2];

      let win = 0;

      // Three of a kind
      if (s0 === s1 && s1 === s2) {
        if (sym0 === '7️⃣') {
          win = bet * 100; // Jackpot!
          setStatus('🎉🎉🎉 大奖！7️⃣7️⃣7️⃣ 赢得 ' + win + ' 金币！');
        } else {
          win = bet * SYMBOL_VALUES[sym0];
          setStatus('🎉 三连！' + sym0 + sym1 + sym2 + ' 赢得 ' + win + ' 金币！');
        }
      }
      // Two of a kind
      else if (s0 === s1 || s1 === s2 || s0 === s2) {
        let matchSym;
        if (s0 === s1) matchSym = sym0;
        else if (s1 === s2) matchSym = sym1;
        else matchSym = sym0;
        
        win = Math.floor(bet * SYMBOL_VALUES[matchSym] * 0.5);
        setStatus('👍 两连！' + matchSym + ' 赢得 ' + win + ' 金币！');
      }
      // Cherry bonuses
      else if (sym0 === '🍒' || sym1 === '🍒' || sym2 === '🍒') {
        let cherryCount = 0;
        if (sym0 === '🍒') cherryCount++;
        if (sym1 === '🍒') cherryCount++;
        if (sym2 === '🍒') cherryCount++;
        win = bet * cherryCount;
        setStatus('🍒 樱桃奖励！赢得 ' + win + ' 金币！');
      }
      else {
        setStatus('没中奖，再试试！');
      }

      if (win > 0) {
        coins += win;
        lastWin = win;
        winAnimation = 60;

        if (coins > bestCoins) {
          bestCoins = coins;
          localStorage.setItem('best-slot-v1', String(bestCoins));
        }
      }

      // Check for game over
      if (coins <= 0) {
        coins = 0;
        gameOver = true;
        setStatus('💸 破产了！点击"重开"重新开始。');
        setControls({ startDisabled: true, pauseDisabled: true });
      }

      updateHud();
    }

    function changeBet(newBet) {
      if (spinning || gameOver) return;
      if ([10, 50, 100].includes(newBet) && coins >= newBet) {
        bet = newBet;
        updateHud();
        setStatus('下注已改为 ' + bet + ' 金币');
      }
    }

    function tick() {
      if (!running || paused) return;

      if (spinning) {
        updateSpin();
      }

      if (winAnimation > 0) {
        winAnimation--;
      }

      draw();
      animFrame = requestAnimationFrame(tick);
    }

    // Click handling for bet buttons
    let clickHandler;
    function onClick(e) {
      if (!running || paused || spinning || gameOver) return;

      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (canvas.width / rect.width);
      const y = (e.clientY - rect.top) * (canvas.height / rect.height);

      // Check bet button clicks (simplified - using keyboard for now)
      // Click on canvas to spin
      if (y < 450 && y > 80) {
        spin();
      }
    }

    function onKeyDown(e) {
      if (!running || paused || gameOver) return;
      
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        spin();
      } else if (e.key === '1') {
        changeBet(10);
      } else if (e.key === '2') {
        changeBet(50);
      } else if (e.key === '3') {
        changeBet(100);
      }
    }

    return {
      mount(options) {
        canvas = options.canvas;
        setHud = options.setHud;
        setStatus = options.setStatus;
        setInstruction = options.setInstruction;
        setControls = options.setControls;
        ctx = canvas.getContext('2d');
        init();

        clickHandler = onClick;
        canvas.addEventListener('click', clickHandler);
        document.addEventListener('keydown', onKeyDown);
        setInstruction('点击画布或按空格键转动！按1/2/3调整下注(10/50/100)。');
      },
      start() {
        if (gameOver) return;
        running = true;
        paused = false;
        setStatus('点击画布或按空格键转动！');
        setControls({ startDisabled: true, pauseDisabled: false });
        tick();
      },
      togglePause() {
        if (!running) return;
        paused = !paused;
        if (!paused) tick();
        setControls({ pauseLabel: paused ? '继续' : '暂停', pauseDisabled: false });
        setStatus(paused ? '已暂停' : '继续游戏');
      },
      restart() {
        if (animFrame) cancelAnimationFrame(animFrame);
        running = false;
        paused = false;
        reset();
        setStatus('已重置，点击开始');
        setControls({ startDisabled: false, pauseDisabled: true, pauseLabel: '暂停' });
      },
      destroy() {
        if (animFrame) cancelAnimationFrame(animFrame);
        canvas.removeEventListener('click', clickHandler);
        document.removeEventListener('keydown', onKeyDown);
        running = false;
      }
    };
  }

  global.SlotArcade = global.SlotArcade || {};
  global.SlotArcade.createSlotV1 = createSlotV1;
})(window);
