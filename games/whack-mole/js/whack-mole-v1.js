/**
 * Whack-a-Mole V1 - Classic Mode
 * 经典打地鼠：地鼠随机出现，点击得分
 */
(function createWhackMoleV1(global) {
  const COLS = 4;
  const ROWS = 3;
  const COLORS = {
    bg: '#1a472a',
    hole: '#2d1b0e',
    mole: '#8B4513',
    moleHit: '#ff4444',
    cursor: '#ffcc00',
    text: '#ffffff'
  };

  function createGame() {
    let canvas, ctx;
    let width, height, cellW, cellH;
    let holes = [];
    let score, level, lives, timeLeft;
    let gameLoop, isRunning, isPaused;
    let activeMole = null;
    let moleTimer = 0;
    let moleVisible = false;
    let setHud, setStatus, setControls;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;
      setControls = options.setControls;
      width = canvas.width;
      height = canvas.height;
      cellW = width / COLS;
      cellH = height / ROWS;
      reset();
      draw();
      setStatus('按"开始"开始游戏');
      
      canvas.addEventListener('click', handleClick);
      canvas.addEventListener('mousemove', handleMouseMove);
    }

    function reset() {
      holes = [];
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          holes.push({ r, c, x: c * cellW, y: r * cellH, hasMole: false });
        }
      }
      score = 0;
      level = 1;
      lives = 3;
      timeLeft = 60;
      activeMole = null;
      moleTimer = 0;
      moleVisible = false;
      isRunning = false;
      isPaused = false;
      setHud({ score, lives, level, state: '空闲' });
    }

    function draw() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);
      
      // Draw holes
      holes.forEach(hole => {
        const cx = hole.x + cellW / 2;
        const cy = hole.y + cellH / 2;
        const r = Math.min(cellW, cellH) * 0.35;
        
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.hole;
        ctx.fill();
        
        if (hole.hasMole) {
          ctx.beginPath();
          ctx.arc(cx, cy - 5, r * 0.8, 0, Math.PI * 2);
          ctx.fillStyle = COLORS.mole;
          ctx.fill();
          
          // Eyes
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(cx - 10, cy - 10, 5, 0, Math.PI * 2);
          ctx.arc(cx + 10, cy - 10, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#000';
          ctx.beginPath();
          ctx.arc(cx - 10, cy - 10, 2, 0, Math.PI * 2);
          ctx.arc(cx + 10, cy - 10, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      
      // Draw time bar
      const barW = width * 0.8;
      const barH = 20;
      const barX = (width - barW) / 2;
      const barY = height - 40;
      ctx.fillStyle = '#333';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = timeLeft > 10 ? '#4ade80' : '#ef4444';
      ctx.fillRect(barX, barY, barW * (timeLeft / 60), barH);
      ctx.strokeStyle = '#fff';
      ctx.strokeRect(barX, barY, barW, barH);
      
      ctx.fillStyle = COLORS.text;
      ctx.font = 'bold 16px Barlow';
      ctx.textAlign = 'center';
      ctx.fillText(`剩余时间: ${timeLeft}秒`, width / 2, barY - 10);
    }

    function handleClick(e) {
      if (!isRunning || isPaused) return;
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (width / rect.width);
      const y = (e.clientY - rect.top) * (height / rect.height);
      
      const c = Math.floor(x / cellW);
      const r = Math.floor(y / cellH);
      
      const hole = holes.find(h => h.r === r && h.c === c);
      if (hole && hole.hasMole) {
        hole.hasMole = false;
        score += 10 * level;
        moleVisible = false;
        setHud({ score, level, state: '游戏中' });
        checkLevel();
      }
    }

    let mouseX = 0, mouseY = 0;
    function handleMouseMove(e) {
      const rect = canvas.getBoundingClientRect();
      mouseX = (e.clientX - rect.left) * (width / rect.width);
      mouseY = (e.clientY - rect.top) * (height / rect.height);
      
      // Draw cursor preview
      if (isRunning && !isPaused) {
        draw();
      }
    }

    function update(dt) {
      if (!isRunning || isPaused) return;
      
      moleTimer += dt;
      const moleInterval = Math.max(800, 1500 - level * 100);
      
      if (moleTimer > moleInterval && !moleVisible) {
        const availableHoles = holes.filter(h => !h.hasMole);
        if (availableHoles.length > 0) {
          const idx = Math.floor(Math.random() * availableHoles.length);
          availableHoles[idx].hasMole = true;
          activeMole = availableHoles[idx];
          moleVisible = true;
          moleTimer = 0;
        }
      }
      
      if (moleVisible && moleTimer > 1200) {
        if (activeMole) activeMole.hasMole = false;
        moleVisible = false;
        lives--;
        setHud({ lives, state: '游戏中' });
        if (lives <= 0) {
          gameOver();
        }
      }
      
      timeLeft -= dt / 1000;
      if (timeLeft <= 0) {
        timeLeft = 0;
        gameOver();
      }
      setHud({ state: '游戏中' });
    }

    function checkLevel() {
      if (score >= level * 100) {
        level++;
        timeLeft += 30;
      }
    }

    function gameOver() {
      isRunning = false;
      clearInterval(gameLoop);
      setStatus(`游戏结束！最终得分: ${score}`);
      setControls({ startDisabled: false, pauseDisabled: true, pauseLabel: '暂停' });
      
      const bestKey = 'best-whack-mole-v1';
      const best = localStorage.getItem(bestKey) || 0;
      if (score > best) {
        localStorage.setItem(bestKey, score);
        setStatus(`🎉 新纪录！得分: ${score}`);
      }
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      isPaused = false;
      setControls({ startDisabled: true, pauseDisabled: false, pauseLabel: '暂停' });
      setStatus('游戏进行中...');
      
      let lastTime = Date.now();
      gameLoop = setInterval(() => {
        const now = Date.now();
        const dt = now - lastTime;
        lastTime = now;
        update(dt);
        draw();
      }, 16);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      setControls({ startDisabled: true, pauseDisabled: false, pauseLabel: isPaused ? '继续' : '暂停' });
      setStatus(isPaused ? '游戏暂停' : '游戏进行中...');
    }

    function restart() {
      clearInterval(gameLoop);
      reset();
      draw();
      setStatus('按"开始"开始游戏');
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
    }

    function destroy() {
      clearInterval(gameLoop);
      canvas.removeEventListener('click', handleClick);
      canvas.removeEventListener('mousemove', handleMouseMove);
    }

    return { mount, start, togglePause, restart, destroy };
  }

  global.createWhackMoleV1 = createGame;
})(window);