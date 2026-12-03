/**
 * Whack-a-Mole V2 - Lightning Mode
 * 闪电模式：地鼠会快速出现消失，还有金地鼠双倍得分
 */
(function createWhackV2(global) {
  const ROWS = 3, COLS = 4;
  const COLORS = {
    bg: '#3a2815',
    hole: '#1a0a00',
    holeBorder: '#5b3413',
    mole: '#8B4513',
    moleDark: '#5D2E0C',
    goldenMole: '#FFD700',
    goldenDark: '#B8860B',
    moleEyes: '#fff',
    hit: '#7cb342',
    miss: '#e53935',
    text: '#f5e6d3'
  };

  function createGame() {
    let canvas, ctx, width, height, holeSize, holes;
    let score, hits, combo, level, timeLeft;
    let gameLoop, timerLoop, isRunning, isPaused;
    let setHud, setStatus;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;
      width = canvas.width;
      height = canvas.height;
      holeSize = Math.min(width / 5, height / 4);
      initHoles();
      reset();
      draw();
      setStatus('闪电模式 - 连击加成！金地鼠双倍得分！');
      canvas.addEventListener('click', handleClick);
    }

    function initHoles() {
      holes = [];
      const startX = (width - COLS * holeSize * 1.15) / 2 + holeSize * 0.5;
      const startY = (height - ROWS * holeSize * 1.2) / 2 + holeSize * 0.5;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          holes.push({
            x: startX + c * holeSize * 1.15,
            y: startY + r * holeSize * 1.2,
            hasMole: false,
            isGolden: false,
            hitTime: 0
          });
        }
      }
    }

    function reset() {
      score = 0; hits = 0; combo = 0; level = 1; timeLeft = 45;
      isRunning = false; isPaused = false;
      holes.forEach(h => { h.hasMole = false; h.isGolden = false; h.hitTime = 0; });
      updateHud();
    }

    function updateHud() {
      setHud({ score, lives: combo, level, state: isRunning ? (isPaused ? '暂停' : timeLeft + '秒') : '空闲' });
    }

    function draw() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 闪电效果背景
      if (combo >= 5) {
        ctx.fillStyle = `rgba(255, 215, 0, ${(combo - 5) * 0.02})`;
        ctx.fillRect(0, 0, width, height);
      }

      holes.forEach(hole => {
        // 洞
        ctx.beginPath();
        ctx.ellipse(hole.x, hole.y, holeSize / 2.2, holeSize / 3.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.hole;
        ctx.fill();
        ctx.strokeStyle = COLORS.holeBorder;
        ctx.lineWidth = 2;
        ctx.stroke();

        // 地鼠
        if (hole.hasMole) {
          const moleY = hole.y - holeSize * 0.22;
          const isGold = hole.isGolden;
          
          // 身体发光效果
          if (isGold) {
            ctx.shadowColor = COLORS.goldenMole;
            ctx.shadowBlur = 15;
          }
          
          ctx.beginPath();
          ctx.ellipse(hole.x, moleY, holeSize * 0.28, holeSize * 0.32, 0, 0, Math.PI * 2);
          ctx.fillStyle = isGold ? COLORS.goldenMole : COLORS.mole;
          ctx.fill();
          ctx.shadowBlur = 0;
          
          // 脸
          ctx.beginPath();
          ctx.ellipse(hole.x, moleY - holeSize * 0.08, holeSize * 0.18, holeSize * 0.16, 0, 0, Math.PI * 2);
          ctx.fillStyle = isGold ? COLORS.goldenDark : COLORS.moleDark;
          ctx.fill();
          
          // 眼睛
          ctx.fillStyle = COLORS.moleEyes;
          ctx.beginPath();
          ctx.arc(hole.x - holeSize * 0.07, moleY - holeSize * 0.1, 3, 0, Math.PI * 2);
          ctx.arc(hole.x + holeSize * 0.07, moleY - holeSize * 0.1, 3, 0, Math.PI * 2);
          ctx.fill();
          
          // 金地鼠王冠
          if (isGold) {
            ctx.fillStyle = '#FF4500';
            ctx.beginPath();
            ctx.moveTo(hole.x - 8, moleY - holeSize * 0.22);
            ctx.lineTo(hole.x - 4, moleY - holeSize * 0.32);
            ctx.lineTo(hole.x, moleY - holeSize * 0.22);
            ctx.lineTo(hole.x + 4, moleY - holeSize * 0.32);
            ctx.lineTo(hole.x + 8, moleY - holeSize * 0.22);
            ctx.fill();
          }
        }

        // 击中效果
        if (hole.hitTime > 0) {
          ctx.globalAlpha = hole.hitTime / 8;
          ctx.font = 'bold 20px Chakra Petch';
          ctx.textAlign = 'center';
          ctx.fillStyle = hole.hitType === 'golden' ? COLORS.goldenMole : (hole.hitType === 'hit' ? COLORS.hit : COLORS.miss);
          ctx.fillText(hole.scoreText || '+10', hole.x, hole.y - holeSize * 0.55);
          ctx.globalAlpha = 1;
        }
      });

      // 连击显示
      if (combo >= 3) {
        ctx.font = 'bold 28px Chakra Petch';
        ctx.fillStyle = COLORS.goldenMole;
        ctx.textAlign = 'center';
        ctx.fillText('连击 x' + combo + '!', width / 2, 50);
      }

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
      hole.isGolden = Math.random() < 0.15; // 15% 金地鼠
      
      const stayTime = Math.max(250, 800 - level * 60);
      setTimeout(() => {
        if (hole.hasMole) {
          hole.hasMole = false;
          combo = 0; // 漏打重置连击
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
          const dy = y - (hole.y - holeSize * 0.22);
          if (Math.sqrt(dx * dx + dy * dy) < holeSize * 0.32) {
            hole.hasMole = false;
            hole.hitTime = 8;
            
            combo++;
            let points = 10 * (1 + Math.floor(combo / 3) * 0.5); // 连击加成
            if (hole.isGolden) points *= 2;
            points = Math.floor(points);
            
            hole.hitType = hole.isGolden ? 'golden' : 'hit';
            hole.scoreText = '+' + points;
            
            hits++;
            score += points;
            hitAny = true;
            
            if (hits % 8 === 0) level++;
            updateHud();
          }
        }
      });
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
      setStatus('闪电模式开始！');
      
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
        if (!isPaused) {
          spawnMole();
          if (level >= 3) setTimeout(spawnMole, 200); // 高等级同时出多个
        }
      }, Math.max(200, 600 - level * 40));
    }

    function gameOver() {
      isRunning = false;
      clearInterval(gameLoop);
      clearInterval(timerLoop);
      setStatus('游戏结束！得分：' + score);
      updateHud();
      const best = parseInt(localStorage.getItem('best-whack-v2') || 0);
      if (score > best) localStorage.setItem('best-whack-v2', score);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      setStatus(isPaused ? '已暂停' : '闪电模式！');
      updateHud();
    }

    function restart() {
      clearInterval(gameLoop);
      clearInterval(timerLoop);
      reset();
      draw();
      setStatus('闪电模式 - 连击加成！');
    }

    function destroy() {
      clearInterval(gameLoop);
      clearInterval(timerLoop);
      canvas.removeEventListener('click', handleClick);
    }

    return { mount, start, togglePause, restart, destroy };
  }

  global.WhackArcade = global.WhackArcade || {};
  global.WhackArcade.createWhackV2 = createGame;
})(window);
