/**
 * Nim V1 - Classic Single Heap
 * 经典尼姆博弈：单堆取子，每次取1-3颗，取走最后一颗者胜
 */
(function createNimV1(global) {
  const COLORS = { bg: '#0a1628', heap: '#f59e0b', heapShadow: '#b45309', text: '#e2e8f0', ai: '#ef4444', player: '#22c55e', highlight: '#fbbf24' };

  function createGame() {
    let canvas, ctx, width, height;
    let stones, maxTake, currentPlayer, gameOver;
    let isRunning, isPaused, score, round;
    let setHud, setStatus, animFrame, selectedTake;

    const CANVAS_W = 960, CANVAS_H = 540;

    function mount(options) {
      canvas = options.canvas; ctx = canvas.getContext('2d');
      setHud = options.setHud; setStatus = options.setStatus;
      canvas.width = CANVAS_W; canvas.height = CANVAS_H;
      width = CANVAS_W; height = CANVAS_H;
      reset();
      draw();
      canvas.addEventListener('click', handleClick);
      setStatus('点击数字按钮选择取子数量');
    }

    function reset() {
      stones = 16; maxTake = 3; currentPlayer = 'player'; gameOver = false;
      score = 0; round = 1; selectedTake = 0; isRunning = false; isPaused = false;
      updateHud();
    }

    function updateHud() {
      setHud({ score, level: round, state: gameOver ? '结束' : (currentPlayer === 'player' ? '你的回合' : 'AI思考') });
    }

    function draw() {
      ctx.fillStyle = COLORS.bg; ctx.fillRect(0, 0, width, height);
      
      // Title
      ctx.fillStyle = COLORS.text; ctx.font = 'bold 24px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('尼姆博弈 - 剩余 ' + stones + ' 颗', width/2, 40);

      // Draw stones
      const cols = Math.min(stones, 8);
      const rows = Math.ceil(stones / cols);
      const stoneSize = 28;
      const startX = width/2 - (cols * (stoneSize + 8)) / 2 + stoneSize/2;
      const startY = 180;
      
      for (let i = 0; i < stones; i++) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const x = startX + c * (stoneSize + 8);
        const y = startY + r * (stoneSize + 8);
        ctx.fillStyle = COLORS.heapShadow;
        ctx.beginPath(); ctx.arc(x+2, y+2, stoneSize/2, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = COLORS.heap;
        ctx.beginPath(); ctx.arc(x, y, stoneSize/2, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath(); ctx.arc(x-3, y-3, stoneSize/4, 0, Math.PI*2); ctx.fill();
      }

      // Player indicator
      const py = 320;
      ctx.fillStyle = currentPlayer === 'player' ? COLORS.player : COLORS.ai;
      ctx.font = 'bold 18px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(currentPlayer === 'player' ? '👤 你的回合' : '🤖 AI思考中...', width/2, py);

      // Buttons
      if (currentPlayer === 'player' && !gameOver) {
        for (let i = 1; i <= maxTake; i++) {
          const bx = width/2 - 100 + (i-1) * 100;
          const by = 370, bw = 70, bh = 50;
          ctx.fillStyle = selectedTake === i ? '#fbbf24' : '#1e3a5f';
          ctx.fillRect(bx, by, bw, bh);
          ctx.strokeStyle = selectedTake === i ? '#f59e0b' : '#3b82f6';
          ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh);
          ctx.fillStyle = selectedTake === i ? '#0a1628' : '#e2e8f0';
          ctx.font = 'bold 22px "Chakra Petch", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('取 ' + i, bx + bw/2, by + bh/2 + 8);
        }
      }

      // Info
      ctx.fillStyle = '#94a3b8'; ctx.font = '15px "Barlow", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('第 ' + round + ' 轮 | 得分: ' + score, width/2, 460);

      if (gameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 36px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(score > 0 ? '🎉 你赢了！' : '💀 AI赢了', width/2, height/2);
        ctx.fillStyle = '#94a3b8'; ctx.font = '18px "Barlow", sans-serif';
        ctx.fillText('按"重开"再来一局', width/2, height/2 + 40);
      }
    }

    function handleClick(e) {
      if (gameOver || currentPlayer !== 'player' || !isRunning) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = width / rect.width;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleX;

      for (let i = 1; i <= maxTake; i++) {
        const bx = width/2 - 100 + (i-1) * 100, by = 370, bw = 70, bh = 50;
        if (mx >= bx && mx <= bx + bw && my >= by && my <= by + bh) {
          playerMove(i);
          return;
        }
      }
    }

    function playerMove(take) {
      stones -= take;
      score += take;
      if (stones <= 0) {
        gameOver = true; isRunning = false;
        const best = parseInt(localStorage.getItem('best-nim-v1') || '0');
        if (score > best) localStorage.setItem('best-nim-v1', score);
        setStatus('你赢了！得分：' + score);
        updateHud(); draw(); return;
      }
      currentPlayer = 'ai'; updateHud(); draw();
      setTimeout(aiMove, 600);
    }

    function aiMove() {
      // Simple optimal strategy: take to leave a multiple of (maxTake+1) = 4
      let take = stones % (maxTake + 1);
      if (take === 0) take = 1;
      stones -= take;
      round++;
      if (stones <= 0) {
        gameOver = true; isRunning = false;
        setStatus('AI赢了！得分：' + score);
        updateHud(); draw(); return;
      }
      currentPlayer = 'player'; updateHud(); draw();
      setStatus(stones + ' 颗剩余，选择取子数量');
    }

    function start() {
      if (isRunning) return;
      reset(); isRunning = true;
      setStatus('剩余 ' + stones + ' 颗，请选择取子数量');
      updateHud(); draw();
    }

    function togglePause() {
      if (!isRunning || gameOver) return;
      isPaused = !isPaused;
      setStatus(isPaused ? '已暂停' : '游戏中');
    }

    function restart() { reset(); draw(); isRunning = false; setStatus('按"开始"开始游戏'); }

    function destroy() { canvas.removeEventListener('click', handleClick); }

    return { mount, start, togglePause, restart, destroy };
  }
  global.GameArcade = global.GameArcade || {};
  global.GameArcade.createNimV1 = createGame;
})(window);
