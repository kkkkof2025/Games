/**
 * Whack-a-Mole V2 - Speed Mode
 * 极速打地鼠：地鼠出现更快，多个地鼠同时出现
 */
(function createWhackMoleV2(global) {
  const COLS = 5;
  const ROWS = 4;
  const COLORS = {
    bg: '#1a1a2e',
    hole: '#16213e',
    mole: '#e94560',
    moleHit: '#ff6b6b',
    cursor: '#00d9ff',
    text: '#ffffff'
  };

  function createGame() {
    let canvas, ctx;
    let width, height, cellW, cellH;
    let holes = [];
    let score, level, lives, timeLeft;
    let gameLoop, isRunning, isPaused;
    let activeMoles = [];
    let moleTimer = 0;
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
          holes.push({ r, c, x: c * cellW, y: r * cellH, hasMole: false, moleType: 0 });
        }
      }
      score = 0;
      level = 1;
      lives = 3;
      timeLeft = 45;
      activeMoles = [];
      moleTimer = 0;
      isRunning = false;
      isPaused = false;
      setHud({ score, lives, level, state: '空闲' });
    }

    function draw() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);
      
      holes.forEach(hole => {
        const cx = hole.x + cellW / 2;
        const cy = hole.y + cellH / 2;
        const r = Math.min(cellW, cellH) * 0.35;
        
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.hole;
        ctx.fill();
        
        if (hole.hasMole) {
          const colors = ['#e94560', '#00d9ff', '#ffd700', '#7fff00'];
          ctx.beginPath();
          ctx.arc(cx, cy - 5, r * 0.8, 0, Math.PI * 2);
          ctx.fillStyle = colors[hole.moleType % colors.length];
          ctx.fill();
          
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(cx - 8, cy - 8, 4, 0, Math.PI * 2);
          ctx.arc(cx + 8, cy - 8, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#000';
          ctx.beginPath();
          ctx.arc(cx - 8, cy - 8, 2, 0, Math.PI * 2);
          ctx.arc(cx + 8, cy - 8, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      
      const barW = width * 0.8;
      const barH = 20;
      const barX = (width - barW) / 2;
      const barY = height - 40;
      ctx.fillStyle = '#333';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = timeLeft > 10 ? '#00d9ff' : '#e94560';
      ctx.fillRect(barX, barY, barW * (timeLeft / 45), barH);
      ctx.strokeStyle = '#fff';
      ctx.strokeRect(barX, barY, barW, barH);
      
      ctx.fillStyle = COLORS.text;
      ctx.font = 'bold 16px Barlow';
      ctx.textAlign = 'center';
      ctx.fillText(`剩余时间: ${timeLeft.toFixed(1)}秒`, width / 2, barY - 10);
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
        const points = [10, 20, 30, 50][hole.moleType];
        score += points * level;
        activeMoles = activeMoles.filter(m => m !== hole);
        setHud({ score, level, state: '游戏中' });
        checkLevel();
      }
    }

    let mouseX = 0, mouseY = 0;
    function handleMouseMove(e) {
      const rect = canvas.getBoundingClientRect();
      mouseX = (e.clientX - rect.left) * (width / rect.width);
      mouseY = (e.clientY - rect.top) * (height / rect.height);
    }

    function update(dt) {
      if (!isRunning || isPaused) return;
      
      moleTimer += dt;
      const moleInterval = Math.max(400, 1000 - level * 80);
      const maxMoles = Math.min(3, 1 + Math.floor(level / 2));
      
      const currentMoles = holes.filter(h => h.hasMole).length;
      
      if (moleTimer > moleInterval && currentMoles < maxMoles) {
        const availableHoles = holes.filter(h => !h.hasMole);
        if (availableHoles.length > 0) {
          const idx = Math.floor(Math.random() * availableHoles.length);
          availableHoles[idx].hasMole = true;
          availableHoles[idx].moleType = Math.floor(Math.random() * 4);
          activeMoles.push(availableHoles[idx]);
          moleTimer = 0;
        }
      }
      
      // Check for missed moles
      activeMoles.forEach(mole => {
        if (mole.hasMole && moleTimer > 800) {
          mole.hasMole = false;
          lives--;
          setHud({ lives, state: '游戏中' });
          activeMoles = activeMoles.filter(m => m !== mole);
          if (lives <= 0) {
            gameOver();
          }
        }
      });
      
      timeLeft -= dt / 1000;
      if (timeLeft <= 0) {
        timeLeft = 0;
        gameOver();
      }
      setHud({ state: '游戏中' });
    }

    function checkLevel() {
      if (score >= level * 150) {
        level++;
        timeLeft += 15;
      }
    }

    function gameOver() {
      isRunning = false;
      clearInterval(gameLoop);
      setStatus(`游戏结束！最终得分: ${score}`);
      setControls({ startDisabled: false, pauseDisabled: true, pauseLabel: '暂停' });
      
      const bestKey = 'best-whack-mole-v2';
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

  global.createWhackMoleV2 = createGame;
})(window);