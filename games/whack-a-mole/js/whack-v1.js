/**
 * Whack-a-Mole V1 - Classic
 * 经典打地鼠：点击冒出的地鼠得分，限时挑战
 */
(function createWhackV1(global) {
  const ROWS = 3, COLS = 3;
  const COLORS = {
    bg: '#4a3520',
    hole: '#2a1a0a',
    holeBorder: '#6b4423',
    mole: '#8B4513',
    moleDark: '#5D2E0C',
    moleEyes: '#fff',
    hit: '#7cb342',
    miss: '#e53935',
    text: '#f5e6d3'
  };

  function createGame() {
    let canvas, ctx, width, height, holeSize, holes;
    let score, hits, misses, level, timeLeft;
    let gameLoop, timerLoop, isRunning, isPaused;
    let setHud, setStatus;
    let activeMole, moleTimer;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;
      width = canvas.width;
      height = canvas.height;
      holeSize = Math.min(width, height) / 5;
      initHoles();
      reset();
      draw();
      setStatus('按"开始"开始游戏 - 点击地鼠得分！');
      canvas.addEventListener('click', handleClick);
    }

    function initHoles() {
      holes = [];
      const startX = (width - COLS * holeSize * 1.2) / 2 + holeSize * 0.6;
      const startY = (height - ROWS * holeSize * 1.2) / 2 + holeSize * 0.6;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          holes.push({
            x: startX + c * holeSize * 1.2,
            y: startY + r * holeSize * 1.2,
            hasMole: false,
            hitTime: 0
          });
        }
      }
    }

    function reset() {
      score = 0; hits = 0; misses = 0; level = 1; timeLeft = 60;
      isRunning = false; isPaused = false; activeMole = null;
      holes.forEach(h => { h.hasMole = false; h.hitTime = 0; });
      updateHud();
    }

    function updateHud() {
      setHud({ score, lives: hits, level, state: isRunning ? (isPaused ? '暂停' : timeLeft + '秒') : '空闲' });
    }

    function draw() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      holes.forEach((hole, i) => {
        // 洞
        ctx.beginPath();
        ctx.ellipse(hole.x, hole.y, holeSize / 2, holeSize / 3, 0, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.hole;
        ctx.fill();
        ctx.strokeStyle = COLORS.holeBorder;
        ctx.lineWidth = 3;
        ctx.stroke();

        // 地鼠
        if (hole.hasMole) {
          const moleY = hole.y - holeSize * 0.25;
          // 身体
          ctx.beginPath();
          ctx.ellipse(hole.x, moleY, holeSize * 0.3, holeSize * 0.35, 0, 0, Math.PI * 2);
          ctx.fillStyle = COLORS.mole;
          ctx.fill();
          // 脸
          ctx.beginPath();
          ctx.ellipse(hole.x, moleY - holeSize * 0.1, holeSize * 0.2, holeSize * 0.18, 0, 0, Math.PI * 2);
          ctx.fillStyle = COLORS.moleDark;
          ctx.fill();
          // 眼睛
          ctx.fillStyle = COLORS.moleEyes;
          ctx.beginPath();
          ctx.arc(hole.x - holeSize * 0.08, moleY - holeSize * 0.12, 4, 0, Math.PI * 2);
          ctx.arc(hole.x + holeSize * 0.08, moleY - holeSize * 0.12, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        // 击中效果
        if (hole.hitTime > 0) {
          ctx.globalAlpha = hole.hitTime / 10;
          ctx.font = 'bold 24px Chakra Petch';
          ctx.fillStyle = hole.hitType === 'hit' ? COLORS.hit : COLORS.miss;
          ctx.textAlign = 'center';
          ctx.fillText(hole.hitType === 'hit' ? '+10' : '-5', hole.x, hole.y - holeSize * 0.6);
          ctx.globalAlpha = 1;
        }
      });

      // 倒计时
      ctx.font = 'bold 32px Chakra Petch';
      ctx.fillStyle = COLORS.text;
      ctx.textAlign = 'right';
      ctx.fillText('时间: ' + timeLeft, width - 20, 40);
    }

    function spawnMole() {
      if (!isRunning || isPaused) return;
      
      const available = holes.filter(h => !h.hasMole);
      if (available.length === 0) return;
      
      const hole = available[Math.floor(Math.random() * available.length)];
      hole.hasMole = true;
      
      const stayTime = Math.max(400, 1200 - level * 100);
      setTimeout(() => {
        if (hole.hasMole) {
          hole.hasMole = false;
          misses++;
          score = Math.max(0, score - 5);
          updateHud();
        }
      }, stayTime);
    }

    function handleClick(e) {
      if (!isRunning || isPaused) return;
      
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;

      let hitAny = false;
      holes.forEach(hole => {
        if (hole.hasMole) {
          const dx = x - hole.x;
          const dy = y - (hole.y - holeSize * 0.25);
          if (Math.sqrt(dx * dx + dy * dy) < holeSize * 0.35) {
            hole.hasMole = false;
            hole.hitTime = 10;
            hole.hitType = 'hit';
            hits++;
            score += 10;
            hitAny = true;
            
            if (hits % 10 === 0) level++;
            updateHud();
          }
        }
      });

      if (!hitAny) {
        // 点击空白处
        const nearestHole = holes.reduce((a, b) => {
          const da = Math.hypot(x - a.x, y - a.y);
          const db = Math.hypot(x - b.x, y - b.y);
          return da < db ? a : b;
        });
        nearestHole.hitTime = 10;
        nearestHole.hitType = 'miss';
      }
    }

    function gameStep() {
      holes.forEach(h => { if (h.hitTime > 0) h.hitTime--; });
      draw();
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      updateHud();
      setStatus('游戏中 - 点击地鼠！');
      
      gameLoop = setInterval(gameStep, 50);
      timerLoop = setInterval(() => {
        if (!isPaused) {
          timeLeft--;
          updateHud();
          if (timeLeft <= 0) gameOver();
        }
      }, 1000);

      const spawnLoop = setInterval(() => {
        if (!isRunning) { clearInterval(spawnLoop); return; }
        if (!isPaused) spawnMole();
      }, Math.max(300, 800 - level * 50));
    }

    function gameOver() {
      isRunning = false;
      clearInterval(gameLoop);
      clearInterval(timerLoop);
      setStatus('游戏结束！得分：' + score + '，命中：' + hits);
      updateHud();
      const best = parseInt(localStorage.getItem('best-whack-v1') || 0);
      if (score > best) localStorage.setItem('best-whack-v1', score);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      setStatus(isPaused ? '已暂停' : '游戏中 - 点击地鼠！');
      updateHud();
    }

    function restart() {
      clearInterval(gameLoop);
      clearInterval(timerLoop);
      reset();
      draw();
      setStatus('按"开始"开始游戏');
    }

    function destroy() {
      clearInterval(gameLoop);
      clearInterval(timerLoop);
      canvas.removeEventListener('click', handleClick);
    }

    return { mount, start, togglePause, restart, destroy };
  }

  global.WhackArcade = global.WhackArcade || {};
  global.WhackArcade.createWhackV1 = createGame;
})(window);
