/**
 * 老虎机 V2: 钻石5轴
 * 5-reel slot with wilds and free spins
 */
(function (global) {
  'use strict';

  const SYMBOLS = ['💎', '🍒', '🍋', '🍊', '🍇', '🔔', '⭐', '🃏'];
  const SYMBOL_VALUES = {
    '💎': 200,
    '🍒': 20,
    '🍋': 30,
    '🍊': 40,
    '🍇': 50,
    '🔔': 60,
    '⭐': 80,
    '🃏': 0 // wild, no direct value
  };
  const REEL_COUNT = 5;
  const ROWS = 3;
  const REEL_WIDTH = 100;
  const SYMBOL_HEIGHT = 80;

  function createSlotV2() {
    let canvas, ctx;
    let setHud, setStatus, setInstruction, setControls;
    let animFrame = null;
    let running = false, paused = false;

    let coins = 2000;
    let bet = 20;
    let bestWin = 0;
    let reels = [];
    let reelOffsets = [];
    let spinning = false;
    let spinSpeeds = [];
    let stopTimers = [];
    let targetSymbols = [];
    let gameOver = false;
    let lastWin = 0;
    let winAnimation = 0;
    let freeSpins = 0;
    let multiplier = 1;
    let scatterCount = 0;

    function init() {
      for (let r = 0; r < REEL_COUNT; r++) {
        reels[r] = [];
        for (let row = 0; row < ROWS; row++) {
          reels[r][row] = Math.floor(Math.random() * SYMBOLS.length);
        }
        reelOffsets[r] = 0;
        spinSpeeds[r] = 0;
        stopTimers[r] = 0;
        targetSymbols[r] = [];
        for (let row = 0; row < ROWS; row++) {
          targetSymbols[r][row] = Math.floor(Math.random() * SYMBOLS.length);
        }
      }
      const best = parseInt(localStorage.getItem('best-slot-v2') || '0', 10);
      bestWin = best;
      updateHud();
      draw();
    }

    function reset() {
      coins = 2000;
      bet = 20;
      freeSpins = 0;
      multiplier = 1;
      lastWin = 0;
      winAnimation = 0;
      gameOver = false;
      for (let r = 0; r < REEL_COUNT; r++) {
        for (let row = 0; row < ROWS; row++) {
          reels[r][row] = Math.floor(Math.random() * SYMBOLS.length);
          targetSymbols[r][row] = Math.floor(Math.random() * SYMBOLS.length);
        }
        reelOffsets[r] = 0;
        spinSpeeds[r] = 0;
        stopTimers[r] = 0;
      }
      updateHud();
      draw();
    }

    function updateHud() {
      setHud({
        score: coins,
        lives: bet,
        level: bestWin,
        state: gameOver ? '破产' : (spinning ? '转动中' : (freeSpins > 0 ? '免费旋转 ' + freeSpins : '等待'))
      });
    }

    function drawBackground() {
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, '#1a0030');
      grad.addColorStop(0.5, '#2a0050');
      grad.addColorStop(1, '#1a0030');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.fillStyle = 'rgba(200, 180, 255, 0.15)';
      for (let i = 0; i < 60; i++) {
        const x = (i * 137 + 50) % canvas.width;
        const y = (i * 89 + 30) % canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, 1 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawMachine() {
      const frameX = 80;
      const frameY = 60;
      const frameW = 800;
      const frameH = 320;

      // Outer frame
      ctx.fillStyle = '#6B3FA0';
      ctx.fillRect(frameX - 15, frameY - 15, frameW + 30, frameH + 30);

      // Gold trim
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 3;
      ctx.strokeRect(frameX - 10, frameY - 10, frameW + 20, frameH + 20);

      // Inner machine
      const mg = ctx.createLinearGradient(frameX, frameY, frameX, frameY + frameH);
      mg.addColorStop(0, '#2a0050');
      mg.addColorStop(0.5, '#150030');
      mg.addColorStop(1, '#2a0050');
      ctx.fillStyle = mg;
      ctx.fillRect(frameX, frameY, frameW, frameH);

      // Title
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 24px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💎 钻石老虎机 💎', canvas.width / 2, frameY - 25);
    }

    function drawReels() {
      const baseX = 100;
      const baseY = 100;
      const totalW = REEL_COUNT * REEL_WIDTH;

      for (let r = 0; r < REEL_COUNT; r++) {
        const x = baseX + r * REEL_WIDTH;

        // Reel background
        ctx.save();
        ctx.fillStyle = '#0d0d1a';
        ctx.fillRect(x + 2, baseY, REEL_WIDTH - 4, ROWS * SYMBOL_HEIGHT);

        ctx.beginPath();
        ctx.rect(x + 2, baseY, REEL_WIDTH - 4, ROWS * SYMBOL_HEIGHT);
        ctx.clip();

        // Animate spinning
        const offset = reelOffsets[r];
        const symbolIdx = Math.floor(offset / SYMBOL_HEIGHT);
        const symbolOff = offset % SYMBOL_HEIGHT;

        for (let i = -1; i <= ROWS; i++) {
          const idx = (symbolIdx + i + SYMBOLS.length * 100) % SYMBOLS.length;
          const sym = SYMBOLS[idx];
          const y = baseY + i * SYMBOL_HEIGHT - symbolOff + SYMBOL_HEIGHT / 2;

          // Wild glow
          if (sym === '🃏') {
            ctx.save();
            ctx.shadowColor = '#FFD700';
            ctx.shadowBlur = 15;
            ctx.font = '50px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(sym, x + REEL_WIDTH / 2, y + SYMBOL_HEIGHT / 2);
            ctx.restore();
          } else {
            ctx.font = '50px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(sym, x + REEL_WIDTH / 2, y + SYMBOL_HEIGHT / 2);
          }
        }
        ctx.restore();

        // Border
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 2, baseY, REEL_WIDTH - 4, ROWS * SYMBOL_HEIGHT);
      }

      // Center pay line
      ctx.strokeStyle = '#ff6f61';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(baseX - 5, baseY + SYMBOL_HEIGHT);
      ctx.lineTo(baseX + totalW + 5, baseY + SYMBOL_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    function drawUI() {
      ctx.save();
      ctx.fillStyle = '#e6f5ff';
      ctx.font = 'bold 22px "Chakra Petch", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('💰 金币: ' + coins, 30, 450);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = '#3cd0ff';
      ctx.font = 'bold 22px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('下注: ' + bet, canvas.width / 2, 450);
      ctx.restore();

      if (multiplier > 1) {
        ctx.save();
        ctx.fillStyle = '#ffc857';
        ctx.font = 'bold 22px "Chakra Petch", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('×' + multiplier + ' 加倍!', 30, 485);
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = '#ffc857';
      ctx.font = '20px "Barlow", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('🏆 最高中奖: ' + bestWin, canvas.width - 30, 450);
      ctx.restore();

      if (freeSpins > 0) {
        ctx.save();
        ctx.fillStyle = '#00ff88';
        ctx.font = 'bold 20px "Chakra Petch", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('⭐ 免费旋转: ' + freeSpins, canvas.width - 30, 485);
        ctx.restore();
      }

      if (lastWin > 0 && winAnimation > 0) {
        ctx.save();
        const alpha = Math.min(1, winAnimation / 30);
        ctx.fillStyle = `rgba(255, 215, 0, ${alpha})`;
        ctx.font = 'bold 32px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🎉 赢得 ' + lastWin + ' 金币！', canvas.width / 2, 520);
        ctx.restore();
      }

      // Paytable
      ctx.save();
      ctx.fillStyle = '#9db9c9';
      ctx.font = '14px "Barlow", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('百搭🃏替代任意符号 | 3个⭐=5次免费旋转', 30, 510);
      ctx.restore();
    }

    function drawGameOver() {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ff6f61';
      ctx.font = 'bold 48px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💸 破产了！', canvas.width / 2, canvas.height / 2 - 40);
      ctx.fillStyle = '#e6f5ff';
      ctx.font = '28px "Chakra Petch", sans-serif';
      ctx.fillText('最高中奖: ' + bestWin, canvas.width / 2, canvas.height / 2 + 20);
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBackground();
      drawMachine();
      drawReels();
      drawUI();
      if (gameOver) drawGameOver();
    }

    function spin() {
      if (spinning || gameOver) return;
      if (freeSpins > 0) {
        freeSpins--;
      } else {
        if (coins < bet) return;
        coins -= bet;
      }

      spinning = true;
      lastWin = 0;
      multiplier = freeSpins > 0 ? 2 : 1;

      for (let r = 0; r < REEL_COUNT; r++) {
        spinSpeeds[r] = 30;
        stopTimers[r] = 40 + r * 25;
        for (let row = 0; row < ROWS; row++) {
          targetSymbols[r][row] = Math.floor(Math.random() * SYMBOLS.length);
        }
      }

      updateHud();
      setStatus('转动中...');
    }

    function updateSpin() {
      if (!spinning) return;

      let allStopped = true;
      scatterCount = 0;

      for (let r = 0; r < REEL_COUNT; r++) {
        if (stopTimers[r] > 0) {
          stopTimers[r]--;
          reelOffsets[r] += spinSpeeds[r];
          if (stopTimers[r] < 20) {
            spinSpeeds[r] = Math.max(4, spinSpeeds[r] - 1.5);
          }
          allStopped = false;
        } else {
          reelOffsets[r] = 0;
        }
      }

      if (allStopped) {
        spinning = false;
        for (let r = 0; r < REEL_COUNT; r++) {
          for (let row = 0; row < ROWS; row++) {
            reels[r][row] = targetSymbols[r][row];
          }
        }
        checkWin();
      }
    }

    function countScatter() {
      let count = 0;
      for (let r = 0; r < REEL_COUNT; r++) {
        for (let row = 0; row < ROWS; row++) {
          if (reels[r][row] === SYMBOLS.indexOf('⭐')) count++;
        }
      }
      return count;
    }

    function checkWin() {
      let totalWin = 0;
      const midRow = 1;

      // Check paylines: rows and diagonals
      const lines = [
        [0, 1, 2, 3, 4],  // middle
        [0, 1, 2, 3, 4],  // top
        [0, 1, 2, 3, 4],  // bottom
        // diagonals would need careful impl
      ];

      for (let r = 0; r < REEL_COUNT; r++) {
        if (reels[r][midRow] === SYMBOLS.indexOf('🃏') || reels[r][midRow] === SYMBOLS.indexOf('⭐')) {
          scatterCount++;
        }
      }

      // Simple win: 3+ consecutive matching in middle row
      let matchLen = 1;
      let lastSym = reels[0][midRow];
      let maxMatch = 1;
      let maxSym = lastSym;
      for (let r = 1; r < REEL_COUNT; r++) {
        const curr = reels[r][midRow];
        if (curr === lastSym || curr === SYMBOLS.indexOf('🃏')) {
          matchLen++;
        } else {
          if (matchLen > maxMatch) {
            maxMatch = matchLen;
            maxSym = lastSym;
          }
          matchLen = 1;
          lastSym = curr;
        }
      }
      if (matchLen > maxMatch) {
        maxMatch = matchLen;
        maxSym = lastSym;
      }

      if (maxMatch >= 3) {
        const symName = SYMBOLS[maxSym];
        let baseWin = SYMBOL_VALUES[symName] || 50;
        if (maxMatch === 5) baseWin *= 5;
        else if (maxMatch === 4) baseWin *= 2;
        totalWin = bet * baseWin / 10 * multiplier;

        // Jackpot
        if (symName === '💎' && maxMatch >= 3) {
          totalWin *= 3;
          setStatus('💎💎 钻石连线！赢得 ' + Math.floor(totalWin) + ' 金币！');
        } else {
          setStatus('🎉 ' + symName.repeat(maxMatch) + ' 赢得 ' + Math.floor(totalWin) + ' 金币！');
        }
      }

      // Scatter: 3+ stars = free spins
      const sc = countScatter();
      if (sc >= 3) {
        freeSpins += 5;
        setStatus((totalWin > 0 ? '再加 ' : '') + '⭐⭐⭐ 触发5次免费旋转！');
      }

      if (totalWin > 0) {
        coins += Math.floor(totalWin);
        lastWin = Math.floor(totalWin);
        winAnimation = 60;
        if (Math.floor(totalWin) > bestWin) {
          bestWin = Math.floor(totalWin);
          localStorage.setItem('best-slot-v2', String(bestWin));
        }
      } else if (sc < 3) {
        setStatus('没中奖，免费旋转: ' + freeSpins + ' 次');
      }

      if (coins <= 0 && freeSpins <= 0) {
        coins = 0;
        gameOver = true;
        setStatus('💸 破产！点击重开');
        setControls({ startDisabled: true, pauseDisabled: true });
      }

      updateHud();
    }

    function tick() {
      if (!running || paused) return;
      if (spinning) updateSpin();
      if (winAnimation > 0) winAnimation--;
      draw();
      animFrame = requestAnimationFrame(tick);
    }

    let clickHandler;
    function onClick(e) {
      if (!running || paused || spinning || gameOver) return;
      if (coins < bet && freeSpins <= 0) return;
      spin();
    }

    function onKeyDown(e) {
      if (!running || paused || gameOver) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        spin();
      } else if (e.key === '1') changeBet(20);
      else if (e.key === '2') changeBet(100);
      else if (e.key === '3') changeBet(200);
    }

    function changeBet(newBet) {
      if (spinning || gameOver) return;
      if ([20, 100, 200].includes(newBet) && coins >= newBet) {
        bet = newBet;
        updateHud();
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
        setInstruction('点击画布或按空格键转动！按1/2/3调整下注(20/100/200)。3个⭐触发免费旋转。');
      },
      start() {
        if (gameOver) return;
        running = true;
        paused = false;
        setStatus('点击画布转动！');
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
  global.SlotArcade.createSlotV2 = createSlotV2;
})(window);
