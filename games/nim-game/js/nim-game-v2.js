/**
 * Nim V2 - Multi-Heap
 * 多堆尼姆：3堆取子，从任意一堆取任意数量，取走最后一颗者胜
 */
(function createNimV2(global) {
  const COLORS = { bg: '#0f172a', text: '#e2e8f0', piles: ['#ef4444','#22c55e','#3b82f6'] };

  function createGame() {
    let canvas, ctx, width, height;
    let piles, currentPlayer, gameOver, selectedPile;
    let isRunning, isPaused, score, round;
    let setHud, setStatus;

    const CANVAS_W = 960, CANVAS_H = 540;

    function mount(options) {
      canvas = options.canvas; ctx = canvas.getContext('2d');
      setHud = options.setHud; setStatus = options.setStatus;
      canvas.width = CANVAS_W; canvas.height = CANVAS_H;
      width = CANVAS_W; height = CANVAS_H;
      reset();
      canvas.addEventListener('click', handleClick);
      canvas.addEventListener('mousemove', handleMove);
      setStatus('点击选择一堆，再用滚轮或点击取子');
    }

    let hoverPile = -1, hoverTake = 0;

    function reset() {
      piles = [5, 5, 5]; currentPlayer = 'player'; gameOver = false;
      selectedPile = -1; score = 0; round = 1;
      isRunning = false; isPaused = false; hoverPile = -1; hoverTake = 0;
      updateHud();
    }

    function updateHud() {
      setHud({ score, level: round, state: gameOver ? '结束' : (currentPlayer === 'player' ? '你的回合' : 'AI思考') });
    }

    function draw() {
      ctx.fillStyle = COLORS.bg; ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = COLORS.text; ctx.font = 'bold 24px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('多堆尼姆博弈', width/2, 40);

      // Draw piles as columns
      const pileW = 120, maxH = 300;
      for (let p = 0; p < 3; p++) {
        const px = width/2 - 200 + p * 200;
        const ph = piles[p] * (maxH / 7);
        const py = height/2 + 60 - ph;

        // Base
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(px - pileW/2, height/2 + 60, pileW, 8);

        // Pile column
        ctx.fillStyle = COLORS.piles[p];
        ctx.fillRect(px - pileW/2 + 10, py, pileW - 20, ph);

        // Highlight selected
        if (p === selectedPile) {
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
          ctx.strokeRect(px - pileW/2 + 8, py - 2, pileW - 16, ph + 4);
        }

        // Stone count
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 28px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(piles[p], px, height/2 + 60 - 10);

        // Label
        ctx.fillStyle = '#94a3b8'; ctx.font = '14px "Barlow", sans-serif';
        ctx.fillText('第' + (p+1) + '堆', px, height/2 + 60 + 30);
      }

      if (currentPlayer === 'player' && !gameOver && isRunning) {
        ctx.fillStyle = '#22c55e'; ctx.font = '18px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('点击一堆选择，再点击取走棋子', width/2, 510);
      }

      if (gameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 36px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(score > 0 ? '🎉 你赢了！' : '💀 AI赢了', width/2, height/2);
      }
    }

    function handleMove(e) {
      if (!isRunning || gameOver || currentPlayer !== 'player') return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = width / rect.width;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleX;
      
      let newHover = -1;
      for (let p = 0; p < 3; p++) {
        const px = width/2 - 200 + p * 200;
        if (mx >= px - 60 && mx <= px + 60) { newHover = p; break; }
      }
      if (newHover !== hoverPile) { hoverPile = newHover; draw(); }
    }

    function handleClick(e) {
      if (!isRunning || gameOver || currentPlayer !== 'player') return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = width / rect.width;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleX;

      if (selectedPile === -1) {
        for (let p = 0; p < 3; p++) {
          const px = width/2 - 200 + p * 200;
          if (mx >= px - 60 && mx <= px + 60) {
            selectedPile = p; draw(); return;
          }
        }
      } else {
        // Click on same pile to take all or partial
        const px = width/2 - 200 + selectedPile * 200;
        if (mx >= px - 60 && mx <= px + 60) {
          // Take 1 stone
          if (piles[selectedPile] > 0) {
            playerMove(selectedPile, 1);
          }
        } else {
          selectedPile = -1; draw();
        }
      }
    }

    function playerMove(pile, take) {
      piles[pile] -= take;
      score += take;
      if (piles.every(p => p === 0)) {
        gameOver = true; isRunning = false;
        const best = parseInt(localStorage.getItem('best-nim-v2') || '0');
        if (score > best) localStorage.setItem('best-nim-v2', score);
        setStatus('你赢了！');
        updateHud(); draw(); return;
      }
      selectedPile = -1;
      currentPlayer = 'ai'; updateHud(); draw();
      setTimeout(aiMove, 500);
    }

    function aiMove() {
      // Simple: take from largest pile
      let maxIdx = 0;
      for (let i = 1; i < 3; i++) if (piles[i] > piles[maxIdx]) maxIdx = i;
      if (piles[maxIdx] > 0) piles[maxIdx]--;
      round++;
      if (piles.every(p => p === 0)) {
        gameOver = true; isRunning = false;
        setStatus('AI赢了！');
        updateHud(); draw(); return;
      }
      currentPlayer = 'player'; updateHud(); draw();
      setStatus('点击选择要取子的堆');
    }

    function start() { if (isRunning) return; reset(); isRunning = true; updateHud(); draw(); setStatus('点击选择要取子的堆'); }
    function togglePause() { if (!isRunning || gameOver) return; isPaused = !isPaused; setStatus(isPaused ? '已暂停' : '游戏中'); }
    function restart() { reset(); draw(); isRunning = false; setStatus('按"开始"开始游戏'); }
    function destroy() { canvas.removeEventListener('click', handleClick); canvas.removeEventListener('mousemove', handleMove); }

    return { mount, start, togglePause, restart, destroy };
  }
  global.GameArcade = global.GameArcade || {};
  global.GameArcade.createNimV2 = createGame;
})(window);
