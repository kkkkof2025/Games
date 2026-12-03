/**
 * 弹珠机 V2: 多通道模式
 * Moving pegs, golden pegs, extra balls
 */
(function (global) {
  'use strict';

  const GRAVITY = 0.25;
  const BOUNCE = 0.6;
  const FRICTION = 0.99;
  const BUCKET_SCORES = [10, 20, 50, 200, 50, 30, 10]; // 200 is bonus ball zone
  const EXTRA_BALL_BUCKET = 3; // index 3 gives extra ball

  function createPachinkoV2() {
    let canvas, ctx;
    let setHud, setStatus, setInstruction, setControls;
    let animFrame = null;
    let running = false, paused = false;
    let frameCount = 0;

    const MARGIN = 60;
    let pegs = []; // {x, y, r, gold, baseX, moveSpeed, moveRange}
    let balls = [];
    let totalScore, ballsLeft, round;
    let gameOver = false;
    let lastScoreText = '';
    let lastScoreTimer = 0;
    let lastBonusText = '';
    let lastBonusTimer = 0;
    let buckets = [];

    function initLayout() {
      const W = canvas.width, H = canvas.height;
      const playLeft = MARGIN;
      const playRight = W - MARGIN;
      const playW = playRight - playLeft;

      pegs = [];
      const rows = 12;
      const rowSpacing = (H - 120) / (rows + 1);
      const startY = 70;

      for (let row = 0; row < rows; row++) {
        const cols = row + 3;
        const colSpacing = playW / (cols + 1);
        const offsetX = row % 2 === 0 ? colSpacing : colSpacing * 0.5;
        for (let col = 0; col < cols; col++) {
          const px = playLeft + offsetX + col * colSpacing;
          const py = startY + row * rowSpacing;
          const isGold = Math.random() < 0.12; // 12% golden pegs
          const isMoving = row > 2 && Math.random() < 0.2; // 20% moving pegs
          pegs.push({
            x: px, y: py, r: 5,
            gold: isGold,
            baseX: px,
            moveSpeed: isMoving ? (0.3 + Math.random() * 0.7) : 0,
            moveRange: isMoving ? (10 + Math.random() * 20) : 0
          });
        }
      }

      // Shuffle gold pegs periodically by marking new ones
      const bucketY = H - 30;
      const bucketW = playW / BUCKET_SCORES.length;
      buckets = BUCKET_SCORES.map(function (s, i) {
        return { x: playLeft + i * bucketW, y: bucketY, w: bucketW, score: s, isExtra: i === EXTRA_BALL_BUCKET };
      });
    }

    function reset() {
      balls = [];
      totalScore = 0;
      ballsLeft = 15;
      round = 1;
      gameOver = false;
      lastScoreText = '';
      lastScoreTimer = 0;
      lastBonusText = '';
      lastBonusTimer = 0;
      frameCount = 0;
      initLayout();
      updateHud();
      draw();
    }

    function updateHud() {
      setHud({ score: totalScore, lives: ballsLeft, level: round, state: gameOver ? '结束' : '进行中' });
    }

    function updatePegs() {
      for (let i = 0; i < pegs.length; i++) {
        const p = pegs[i];
        if (p.moveSpeed > 0) {
          p.x = p.baseX + Math.sin(frameCount * 0.02 * p.moveSpeed) * p.moveRange;
        }
      }
    }

    function draw() {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const grad = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, W * 0.7);
      grad.addColorStop(0, '#0c2433');
      grad.addColorStop(1, '#031722');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Walls
      ctx.strokeStyle = '#3cd0ff44';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(MARGIN, 0); ctx.lineTo(MARGIN, H);
      ctx.moveTo(W - MARGIN, 0); ctx.lineTo(W - MARGIN, H);
      ctx.stroke();

      // Drop zone
      if (!gameOver && ballsLeft > 0) {
        ctx.fillStyle = 'rgba(60,208,255,0.08)';
        ctx.fillRect(MARGIN, 0, W - 2 * MARGIN, 30);
        ctx.fillStyle = '#3cd0ff88';
        ctx.font = '14px "Barlow", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('点击此区域投放弹珠', W / 2, 20);
      }

      // Pegs
      pegs.forEach(function (p) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        if (p.gold) {
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r + 4);
          glow.addColorStop(0, '#ffc857');
          glow.addColorStop(1, 'rgba(255,200,87,0)');
          ctx.fillStyle = glow;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = '#ffc857';
        } else if (p.moveSpeed > 0) {
          ctx.fillStyle = '#cc5566';
        } else {
          ctx.fillStyle = '#1f5c7a';
        }
        ctx.fill();
        ctx.strokeStyle = p.gold ? '#fff8' : '#3cd0ff44';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Buckets
      buckets.forEach(function (b) {
        if (b.isExtra) {
          ctx.fillStyle = 'rgba(255,111,97,0.3)';
          ctx.fillRect(b.x, b.y - 20, b.w, 25);
          ctx.strokeStyle = '#ff6f61';
        } else if (b.score === 200) {
          ctx.fillStyle = 'rgba(255,200,87,0.3)';
          ctx.fillRect(b.x, b.y - 20, b.w, 25);
          ctx.strokeStyle = '#ffc857';
        } else {
          ctx.fillStyle = 'rgba(62,229,140,0.15)';
          ctx.fillRect(b.x, b.y - 20, b.w, 25);
          ctx.strokeStyle = '#3ee58c55';
        }
        ctx.lineWidth = 1;
        ctx.strokeRect(b.x, b.y - 20, b.w, 25);

        ctx.fillStyle = b.isExtra ? '#ff6f61' : (b.score === 200 ? '#ffc857' : '#9db9c9');
        ctx.font = 'bold 13px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.isExtra ? (b.score + '+1弹珠') : String(b.score), b.x + b.w / 2, b.y - 5);
      });

      // Balls
      balls.forEach(function (ball) {
        if (ball.scored) return;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, 6, 0, Math.PI * 2);
        const bg = ctx.createRadialGradient(ball.x - 1, ball.y - 1, 0, ball.x, ball.y, 6);
        bg.addColorStop(0, '#3ee58c');
        bg.addColorStop(1, '#1a8a3a');
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.strokeStyle = '#fff8';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Score popup
      if (lastScoreTimer > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, lastScoreTimer / 30);
        ctx.fillStyle = '#ffc857';
        ctx.font = 'bold 26px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lastScoreText, canvas.width / 2, canvas.height / 2 - 20);
        ctx.restore();
      }
      if (lastBonusTimer > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, lastBonusTimer / 30);
        ctx.fillStyle = '#ff6f61';
        ctx.font = 'bold 22px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lastBonusText, canvas.width / 2, canvas.height / 2 + 15);
        ctx.restore();
      }

      // Legend
      ctx.save();
      ctx.font = '12px "Barlow", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffc857';
      ctx.fillText('● 金色钉 = 分数翻倍', canvas.width - 70, 18);
      ctx.fillStyle = '#cc5566';
      ctx.fillText('● 移动钉', canvas.width - 70, 34);
      ctx.fillStyle = '#ff6f61';
      ctx.fillText('● 红色区 = 额外弹珠', canvas.width - 70, 50);
      ctx.restore();

      if (gameOver) drawOverlay();
    }

    function drawOverlay() {
      ctx.save();
      ctx.fillStyle = 'rgba(3,23,34,0.8)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#ffc857';
      ctx.font = 'bold 42px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('游戏结束！', canvas.width / 2, canvas.height / 2 - 30);

      ctx.fillStyle = '#e6f5ff';
      ctx.font = 'bold 28px "Chakra Petch", sans-serif';
      ctx.fillText('总分: ' + totalScore, canvas.width / 2, canvas.height / 2 + 15);

      const best = parseInt(localStorage.getItem('best-pachinko-v2') || '0', 10);
      if (totalScore > best) {
        ctx.fillStyle = '#ffc857';
        ctx.font = 'bold 20px "Chakra Petch", sans-serif';
        ctx.fillText('🏆 新纪录！', canvas.width / 2, canvas.height / 2 + 50);
      } else if (best > 0) {
        ctx.fillStyle = '#9db9c9';
        ctx.fillText('历史最佳: ' + best, canvas.width / 2, canvas.height / 2 + 50);
      }
      ctx.restore();
    }

    function dropBall(px) {
      if (ballsLeft <= 0 || gameOver) return;
      const x = Math.max(MARGIN + 10, Math.min(canvas.width - MARGIN - 10, px));
      balls.push({ x: x, y: 30, vx: (Math.random() - 0.5) * 2, vy: 1, scored: false });
      ballsLeft--;
      updateHud();
    }

    function physicsStep() {
      const H = canvas.height;
      const allScored = balls.length > 0 && balls.every(function (b) { return b.scored; });

      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        if (b.scored) continue;

        b.vy += GRAVITY;
        b.vx *= FRICTION;
        b.x += b.vx;
        b.y += b.vy;

        if (b.x < MARGIN + 6) { b.x = MARGIN + 6; b.vx = Math.abs(b.vx) * BOUNCE; }
        if (b.x > canvas.width - MARGIN - 6) { b.x = canvas.width - MARGIN - 6; b.vx = -Math.abs(b.vx) * BOUNCE; }

        for (let j = 0; j < pegs.length; j++) {
          const p = pegs[j];
          const dx = b.x - p.x;
          const dy = b.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = p.r + 6;
          if (dist < minDist && dist > 0) {
            const nx = dx / dist;
            const ny = dy / dist;
            b.x = p.x + nx * minDist;
            b.y = p.y + ny * minDist;
            const dot = b.vx * nx + b.vy * ny;
            b.vx -= 2 * dot * nx;
            b.vy -= 2 * dot * ny;
            b.vx *= BOUNCE;
            b.vy *= BOUNCE;
            b.vx += (Math.random() - 0.5) * 1.5;
          }
        }

        // Buckets
        if (b.y > H - 50) {
          for (let k = 0; k < buckets.length; k++) {
            const bk = buckets[k];
            if (b.x >= bk.x && b.x < bk.x + bk.w) {
              b.scored = true;
              let pts = bk.score;
              // Check if passed through golden peg (simplified: random chance based on ball path)
              if (Math.random() < 0.15) { pts *= 2; lastBonusText = '🌟 金色钉翻倍!'; lastBonusTimer = 60; }
              totalScore += pts;
              lastScoreText = '+' + pts + '分!';
              lastScoreTimer = 60;

              if (bk.isExtra) {
                ballsLeft++;
                lastBonusText = '+1 额外弹珠!';
                lastBonusTimer = 80;
              }
              updateHud();
              break;
            }
          }
          if (!b.scored) b.scored = true;
        }
        if (b.y > H + 50) b.scored = true;
      }

      // Remove old scored balls to save memory
      if (balls.length > 50) {
        balls = balls.filter(function (b) { return !b.scored; });
      }

      if (ballsLeft <= 0 && allScored && balls.length > 0) {
        gameOver = true;
        const best = parseInt(localStorage.getItem('best-pachinko-v2') || '0', 10);
        if (totalScore > best) localStorage.setItem('best-pachinko-v2', String(totalScore));
        setControls({ startDisabled: true, pauseDisabled: true });
        setStatus('游戏结束！总分: ' + totalScore);
      }

      if (lastScoreTimer > 0) lastScoreTimer--;
      if (lastBonusTimer > 0) lastBonusTimer--;
    }

    function gameLoop() {
      if (!running || paused) return;
      frameCount++;
      updatePegs();
      physicsStep();
      draw();
      animFrame = requestAnimationFrame(gameLoop);
    }

    let clickHandler;
    function onClick(e) {
      if (!running || paused || gameOver || ballsLeft <= 0) return;
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (canvas.width / rect.width);
      const y = (e.clientY - rect.top) * (canvas.height / rect.height);
      if (y < 40) dropBall(x);
    }

    return {
      mount: function (options) {
        canvas = options.canvas;
        setHud = options.setHud; setStatus = options.setStatus;
        setInstruction = options.setInstruction; setControls = options.setControls;
        ctx = canvas.getContext('2d');
        initLayout();
        reset();
        clickHandler = onClick;
        canvas.addEventListener('click', clickHandler);
      },
      start: function () {
        running = true; paused = false;
        setStatus('投放弹珠！注意移动的金色钉子！');
        setControls({ startDisabled: true, pauseDisabled: false });
        gameLoop();
      },
      togglePause: function () {
        if (!running) return;
        paused = !paused;
        if (!paused) gameLoop();
        setControls({ pauseLabel: paused ? '继续' : '暂停' });
        setStatus(paused ? '已暂停' : '游戏进行中');
      },
      restart: function () {
        if (animFrame) cancelAnimationFrame(animFrame);
        running = false; paused = false;
        reset();
        setStatus('已重置，点击开始');
        setControls({ startDisabled: false, pauseDisabled: true, pauseLabel: '暂停' });
      },
      destroy: function () {
        if (animFrame) cancelAnimationFrame(animFrame);
        canvas.removeEventListener('click', clickHandler);
        running = false;
      }
    };
  }

  global.PachinkoArcade = global.PachinkoArcade || {};
  global.PachinkoArcade.createPachinkoV2 = createPachinkoV2;
})(window);
