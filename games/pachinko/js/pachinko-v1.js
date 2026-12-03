/**
 * 弹珠机 V1: 经典模式
 * Classic Plinko/Pachinko - 10 balls, peg grid, scoring buckets
 */
(function (global) {
  'use strict';

  const GRAVITY = 0.25;
  const BOUNCE = 0.6;
  const FRICTION = 0.99;
  const BUCKET_SCORES = [10, 20, 50, 100, 50, 20, 10];

  function createPachinkoV1() {
    let canvas, ctx;
    let setHud, setStatus, setInstruction, setControls;
    let animFrame = null;
    let running = false, paused = false;

    // Layout
    const MARGIN = 60;
    let pegs = []; // {x, y}
    let balls = []; // {x, y, vx, vy, scored, bucket}
    let totalScore, ballsLeft, round;
    let gameOver = false;
    let lastScoreText = '';
    let lastScoreTimer = 0;

    // Bucket regions
    let buckets = []; // {x, y, w, score}

    function initLayout() {
      const W = canvas.width, H = canvas.height;
      const playLeft = MARGIN;
      const playRight = W - MARGIN;
      const playW = playRight - playLeft;

      // Generate triangle peg grid
      pegs = [];
      const rows = 12;
      const pegR = 5;
      const rowSpacing = (H - 120) / (rows + 1);
      const startY = 70;

      for (let row = 0; row < rows; row++) {
        const cols = row + 3;
        const colSpacing = playW / (cols + 1);
        const offsetX = row % 2 === 0 ? colSpacing : colSpacing * 0.5;
        for (let col = 0; col < cols; col++) {
          pegs.push({
            x: playLeft + offsetX + col * colSpacing,
            y: startY + row * rowSpacing,
            r: pegR
          });
        }
      }

      // Buckets
      const bucketY = H - 30;
      const bucketW = playW / BUCKET_SCORES.length;
      buckets = BUCKET_SCORES.map(function (s, i) {
        return { x: playLeft + i * bucketW, y: bucketY, w: bucketW, score: s };
      });
    }

    function reset() {
      balls = [];
      totalScore = 0;
      ballsLeft = 10;
      round = 1;
      gameOver = false;
      lastScoreText = '';
      lastScoreTimer = 0;
      updateHud();
      draw();
    }

    function updateHud() {
      setHud({ score: totalScore, lives: ballsLeft, level: round, state: gameOver ? '结束' : '进行中' });
    }

    function draw() {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Background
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

      // Drop zone indicator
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
        ctx.fillStyle = '#1f5c7a';
        ctx.fill();
        ctx.strokeStyle = '#3cd0ff66';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Buckets
      buckets.forEach(function (b) {
        ctx.fillStyle = b.score === 100 ? 'rgba(255,200,87,0.3)' : 'rgba(62,229,140,0.15)';
        ctx.fillRect(b.x, b.y - 20, b.w, 25);
        ctx.strokeStyle = b.score === 100 ? '#ffc857' : '#3ee58c55';
        ctx.lineWidth = 1;
        ctx.strokeRect(b.x, b.y - 20, b.w, 25);

        ctx.fillStyle = b.score === 100 ? '#ffc857' : '#9db9c9';
        ctx.font = 'bold 14px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(b.score), b.x + b.w / 2, b.y - 5);
      });

      // Balls
      balls.forEach(function (ball) {
        if (ball.scored) return;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, 6, 0, Math.PI * 2);
        const ballGrad = ctx.createRadialGradient(ball.x - 1, ball.y - 1, 0, ball.x, ball.y, 6);
        ballGrad.addColorStop(0, '#ffc857');
        ballGrad.addColorStop(1, '#cc8800');
        ctx.fillStyle = ballGrad;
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
        ctx.font = 'bold 24px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lastScoreText, canvas.width / 2, canvas.height / 2);
        ctx.restore();
      }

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

      const best = parseInt(localStorage.getItem('best-pachinko-v1') || '0', 10);
      if (totalScore > best) {
        ctx.fillStyle = '#ffc857';
        ctx.font = 'bold 20px "Chakra Petch", sans-serif';
        ctx.fillText('🏆 新纪录！', canvas.width / 2, canvas.height / 2 + 50);
      } else if (best > 0) {
        ctx.fillStyle = '#9db9c9';
        ctx.font = '18px "Barlow", sans-serif';
        ctx.fillText('历史最佳: ' + best, canvas.width / 2, canvas.height / 2 + 50);
      }
      ctx.restore();
    }

    function dropBall(px) {
      if (ballsLeft <= 0 || gameOver) return;
      // Clamp to play area
      const x = Math.max(MARGIN + 10, Math.min(canvas.width - MARGIN - 10, px));
      balls.push({
        x: x, y: 30,
        vx: (Math.random() - 0.5) * 2,
        vy: 1,
        scored: false
      });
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

        // Wall bounce
        if (b.x < MARGIN + 6) { b.x = MARGIN + 6; b.vx = Math.abs(b.vx) * BOUNCE; }
        if (b.x > canvas.width - MARGIN - 6) { b.x = canvas.width - MARGIN - 6; b.vx = -Math.abs(b.vx) * BOUNCE; }

        // Peg collision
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
            // Add slight randomness
            b.vx += (Math.random() - 0.5) * 1.5;
          }
        }

        // Check buckets
        if (b.y > H - 50) {
          for (let k = 0; k < buckets.length; k++) {
            const bk = buckets[k];
            if (b.x >= bk.x && b.x < bk.x + bk.w) {
              b.scored = true;
              totalScore += bk.score;
              lastScoreText = '+' + bk.score + '分!';
              lastScoreTimer = 60;
              updateHud();
              break;
            }
          }
          if (!b.scored) { b.scored = true; } // off screen
        }

        // Off screen safety
        if (b.y > H + 50) b.scored = true;
      }

      // Check game over
      if (ballsLeft <= 0 && allScored && balls.length > 0) {
        gameOver = true;
        const best = parseInt(localStorage.getItem('best-pachinko-v1') || '0', 10);
        if (totalScore > best) localStorage.setItem('best-pachinko-v1', String(totalScore));
        setControls({ startDisabled: true, pauseDisabled: true });
        setStatus('游戏结束！总分: ' + totalScore);
      }

      if (lastScoreTimer > 0) lastScoreTimer--;
    }

    function gameLoop() {
      if (!running || paused) return;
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
        setStatus('点击顶部投放弹珠！剩余 ' + ballsLeft + ' 颗');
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
        initLayout(); reset();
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
  global.PachinkoArcade.createPachinkoV1 = createPachinkoV1;
})(window);
