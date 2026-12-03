/**
 * 飞镖 V2: 自由投掷模式
 * 60秒限时，尽可能得高分
 */
(function (global) {
  'use strict';

  const SEGMENT_ORDER = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
  const SEG_ANGLE = Math.PI * 2 / 20;

  function createDartsV2() {
    let canvas, ctx;
    let setHud, setStatus, setInstruction, setControls;
    let animFrame = null;
    let running = false, paused = false;

    let cx, cy, R;
    const R_BULL = 0.1, R_BULLSEYE = 0.04;

    let totalScore, timeLeft, dartsThrown, bullStreak;
    let lastHitText = '';
    let gameOver = false;
    let darts = [];
    let timerInterval = null;
    let startTime = 0;
    let pauseTime = 0;
    let pauseAccum = 0;

    function init() {
      cx = canvas.width / 2;
      cy = canvas.height / 2;
      R = Math.min(canvas.width, canvas.height) * 0.42;
    }

    function reset() {
      totalScore = 0;
      timeLeft = 60;
      dartsThrown = 0;
      bullStreak = 0;
      lastHitText = '';
      gameOver = false;
      darts = [];
      pauseAccum = 0;
      updateHud();
      draw();
    }

    function updateHud() {
      setHud({ score: totalScore, lives: dartsThrown, level: bullStreak, state: gameOver ? '结束' : (timeLeft + '秒') });
    }

    function drawBoard() {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.08, 0, Math.PI * 2);
      ctx.fillStyle = '#0a1a12';
      ctx.fill();
      ctx.strokeStyle = '#3cd0ff33';
      ctx.lineWidth = 2;
      ctx.stroke();

      for (let i = 0; i < 20; i++) {
        const a1 = -Math.PI/2 + i * SEG_ANGLE - SEG_ANGLE/2;
        const a2 = a1 + SEG_ANGLE;
        const darkCol = i % 2 === 0 ? '#1a1a2e' : '#f5deb3';
        const ringCol = i % 2 === 0 ? '#cc2233' : '#1a8a3a';

        drawSector(cx, cy, R * 0.92, R * 1.0, a1, a2, ringCol);
        drawSector(cx, cy, R * 0.65, R * 0.92, a1, a2, darkCol);
        drawSector(cx, cy, R * 0.58, R * 0.65, a1, a2, ringCol);
        drawSector(cx, cy, R * 0.1, R * 0.58, a1, a2, darkCol);
      }

      ctx.beginPath();
      ctx.arc(cx, cy, R * R_BULL, 0, Math.PI * 2);
      ctx.fillStyle = '#1a8a3a';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, R * R_BULLSEYE, 0, Math.PI * 2);
      ctx.fillStyle = '#cc2233';
      ctx.fill();

      ctx.fillStyle = '#e6f5ff';
      ctx.font = `bold ${Math.round(R*0.075)}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < 20; i++) {
        const a = -Math.PI/2 + i * SEG_ANGLE;
        ctx.fillText(String(SEGMENT_ORDER[i]), cx + Math.cos(a)*R*1.05, cy + Math.sin(a)*R*1.05);
      }

      ctx.strokeStyle = 'rgba(200,200,200,0.3)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < 20; i++) {
        const a = -Math.PI/2 + i * SEG_ANGLE - SEG_ANGLE/2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a)*R*0.1, cy + Math.sin(a)*R*0.1);
        ctx.lineTo(cx + Math.cos(a)*R*1.0, cy + Math.sin(a)*R*1.0);
        ctx.stroke();
      }
      [R_BULL, R_BULLSEYE, 0.58, 0.65, 0.92, 1.0].forEach(r => {
        ctx.beginPath();
        ctx.arc(cx, cy, R*r, 0, Math.PI*2);
        ctx.stroke();
      });
      ctx.restore();
    }

    function drawSector(x, y, r1, r2, a1, a2, color) {
      ctx.beginPath();
      ctx.arc(x, y, r2, a1, a2);
      ctx.arc(x, y, r1, a2, a1, true);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }

    function calcScore(px, py) {
      const dx = px - cx, dy = py - cy;
      const dist = Math.sqrt(dx*dx + dy*dy) / R;
      let angle = Math.atan2(dy, dx) + Math.PI/2;
      if (angle < 0) angle += Math.PI * 2;
      const segIdx = Math.floor((angle + SEG_ANGLE/2) / SEG_ANGLE) % 20;
      const val = SEGMENT_ORDER[segIdx];

      if (dist <= R_BULLSEYE) return { score: 50, text: '靶心 50', bull: true };
      if (dist <= R_BULL) return { score: 25, text: '靶环 25', bull: true };
      if (dist <= 0.58) return { score: val, text: val + '', bull: false };
      if (dist <= 0.65) return { score: val * 3, text: 'T' + val + ' (' + (val*3) + ')', bull: false };
      if (dist <= 0.92) return { score: val, text: val + '', bull: false };
      if (dist <= 1.0) return { score: val * 2, text: 'D' + val + ' (' + (val*2) + ')', bull: false };
      return { score: 0, text: '脱靶 0', bull: false };
    }

    function drawDarts() {
      // Only show last 20 darts to avoid clutter
      const show = darts.slice(-20);
      show.forEach((d, i) => {
        const isLatest = (i === show.length - 1) && (darts.length > 0);
        ctx.save();
        ctx.beginPath();
        ctx.arc(d.x, d.y, isLatest ? 6 : 4, 0, Math.PI * 2);
        ctx.fillStyle = isLatest ? '#ffc857' : (d.bull ? '#ff6f61' : '#3ee58c');
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        if (isLatest) {
          ctx.save();
          ctx.fillStyle = '#ffc857';
          ctx.font = 'bold 14px "Chakra Petch", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(d.text, d.x, d.y - 12);
          ctx.restore();
        }
      });
    }

    function drawTimer() {
      // Timer bar
      const barW = canvas.width - 40;
      const barH = 6;
      const barX = 20;
      const barY = canvas.height - 20;
      const pct = Math.max(0, timeLeft / 60);

      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(barX, barY, barW, barH);

      const color = timeLeft > 20 ? '#3ee58c' : timeLeft > 10 ? '#ffc857' : '#ff6f61';
      ctx.fillStyle = color;
      ctx.fillRect(barX, barY, barW * pct, barH);
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, canvas.width * 0.7);
      grad.addColorStop(0, '#0c2433');
      grad.addColorStop(1, '#031722');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawBoard();
      drawDarts();
      drawTimer();

      // Score
      ctx.save();
      ctx.fillStyle = '#e6f5ff';
      ctx.font = 'bold 32px "Chakra Petch", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('得分: ' + totalScore, 20, 40);

      ctx.fillStyle = timeLeft > 20 ? '#3ee58c' : timeLeft > 10 ? '#ffc857' : '#ff6f61';
      ctx.font = 'bold 24px "Chakra Petch", sans-serif';
      ctx.fillText('⏱ ' + Math.ceil(timeLeft) + '秒', 20, 72);

      if (bullStreak > 1) {
        ctx.fillStyle = '#ff6f61';
        ctx.font = 'bold 20px "Chakra Petch", sans-serif';
        ctx.fillText('🔥 靶心连击 x' + bullStreak + '!', 20, 104);
      }

      if (lastHitText && !gameOver) {
        ctx.fillStyle = '#ffc857';
        ctx.font = 'bold 18px "Chakra Petch", sans-serif';
        ctx.fillText(lastHitText, 20, 136);
      }
      ctx.restore();

      if (gameOver) drawOverlay();
    }

    function drawOverlay() {
      ctx.save();
      ctx.fillStyle = 'rgba(3,23,34,0.8)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#ffc857';
      ctx.font = 'bold 48px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⏰ 时间到！', cx, cy - 30);

      ctx.fillStyle = '#e6f5ff';
      ctx.font = 'bold 28px "Chakra Petch", sans-serif';
      ctx.fillText('最终得分: ' + totalScore, cx, cy + 20);
      ctx.font = '20px "Barlow", sans-serif';
      ctx.fillText('投掷次数: ' + dartsThrown, cx, cy + 55);

      const best = parseInt(localStorage.getItem('best-darts-v2') || '0', 10);
      if (totalScore > best) {
        ctx.fillStyle = '#ffc857';
        ctx.font = 'bold 22px "Chakra Petch", sans-serif';
        ctx.fillText('🏆 新纪录！', cx, cy + 90);
      } else if (best > 0) {
        ctx.fillStyle = '#9db9c9';
        ctx.font = '20px "Barlow", sans-serif';
        ctx.fillText('历史最佳: ' + best, cx, cy + 90);
      }
      ctx.restore();
    }

    function throwDart(px, py) {
      if (gameOver) return;
      const hit = calcScore(px, py);
      const jitter = R * 0.03;
      const fx = px + (Math.random() - 0.5) * jitter * 2;
      const fy = py + (Math.random() - 0.5) * jitter * 2;

      // Recalculate with jitter
      const finalHit = calcScore(fx, fy);
      let pts = finalHit.score;

      if (finalHit.bull) {
        bullStreak++;
        if (bullStreak >= 2) {
          pts = Math.round(pts * (1 + bullStreak * 0.5));
          lastHitText = finalHit.text + ' → 连击x' + bullStreak + ' = ' + pts + '分!';
        } else {
          lastHitText = finalHit.text;
        }
      } else {
        bullStreak = 0;
        lastHitText = finalHit.text + (pts > 0 ? ' (+' + pts + ')' : '');
      }

      totalScore += pts;
      dartsThrown++;
      darts.push({ x: fx, y: fy, score: pts, text: finalHit.text, bull: finalHit.bull });
      updateHud();
    }

    function getCanvasPos(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height)
      };
    }

    let clickHandler;
    function onClick(e) {
      if (!running || paused || gameOver) return;
      throwDart(getCanvasPos(e).x, getCanvasPos(e).y);
    }

    function gameLoop() {
      if (!running || paused) return;
      const now = performance.now();
      timeLeft = 60 - (now - startTime - pauseAccum) / 1000;
      if (timeLeft <= 0) {
        timeLeft = 0;
        gameOver = true;
        const best = parseInt(localStorage.getItem('best-darts-v2') || '0', 10);
        if (totalScore > best) localStorage.setItem('best-darts-v2', String(totalScore));
        setControls({ startDisabled: true, pauseDisabled: true });
        setStatus('时间到！最终得分: ' + totalScore);
      }
      updateHud();
      draw();
      animFrame = requestAnimationFrame(gameLoop);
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
        reset();
        clickHandler = onClick;
        canvas.addEventListener('click', clickHandler);
      },
      start() {
        if (gameOver) return;
        running = true;
        paused = false;
        startTime = performance.now();
        pauseAccum = 0;
        setStatus('疯狂投掷！60秒倒计时！');
        setControls({ startDisabled: true, pauseDisabled: false });
        gameLoop();
      },
      togglePause() {
        if (!running || gameOver) return;
        paused = !paused;
        if (paused) {
          pauseTime = performance.now();
          setStatus('已暂停');
        } else {
          pauseAccum += performance.now() - pauseTime;
          setStatus('继续投掷！');
          gameLoop();
        }
        setControls({ pauseLabel: paused ? '继续' : '暂停' });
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
        running = false;
      }
    };
  }

  global.DartsArcade = global.DartsArcade || {};
  global.DartsArcade.createDartsV2 = createDartsV2;
})(window);
