/**
 * 飞镖 V1: 经典301模式
 * Darts 301 - double out
 */
(function (global) {
  'use strict';

  const SEGMENT_ORDER = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
  const SEG_ANGLE = Math.PI * 2 / 20;

  function createDartsV1() {
    let canvas, ctx;
    let setHud, setStatus, setInstruction, setControls;
    let animFrame = null;
    let running = false, paused = false;

    // Board geometry
    let cx, cy, R;
    const R_DOUBLE = 1.0, R_TRIPLE = 0.65, R_BULL = 0.1, R_BULLSEYE = 0.04;

    // Game state
    let score, dartsThrown, dartsInRound, round;
    let aimAngle, aimSpeed;
    let darts = []; // {x, y, score, text}
    let lastHitText = '';
    let gameOver = false, won = false;
    let throwAnim = null; // animation state for dart throw

    function init() {
      cx = canvas.width / 2;
      cy = canvas.height / 2;
      R = Math.min(canvas.width, canvas.height) * 0.42;
      aimAngle = 0;
      aimSpeed = 0.025;
    }

    function reset() {
      score = 301;
      dartsThrown = 0;
      dartsInRound = 0;
      round = 1;
      darts = [];
      lastHitText = '';
      gameOver = false;
      won = false;
      throwAnim = null;
      aimAngle = 0;
      aimSpeed = 0.025;
      updateHud();
      draw();
    }

    function updateHud() {
      setHud({ score: score, lives: dartsThrown, level: round, state: gameOver ? (won ? '胜利!' : '游戏结束') : '进行中' });
    }

    // Draw the dartboard
    function drawBoard() {
      ctx.save();

      // Outer black ring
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

        // Colors: alternate black/cream for segments, red/green for rings
        const darkCol = i % 2 === 0 ? '#1a1a2e' : '#f5deb3';
        const ringCol = i % 2 === 0 ? '#cc2233' : '#1a8a3a';

        // Double ring (outer)
        drawSector(cx, cy, R * 0.92, R * 1.0, a1, a2, ringCol);
        // Outer single
        drawSector(cx, cy, R * 0.65, R * 0.92, a1, a2, darkCol);
        // Triple ring
        drawSector(cx, cy, R * 0.58, R * 0.65, a1, a2, ringCol);
        // Inner single
        drawSector(cx, cy, R * 0.1, R * 0.58, a1, a2, darkCol);
      }

      // Bull (outer bull)
      ctx.beginPath();
      ctx.arc(cx, cy, R * R_BULL, 0, Math.PI * 2);
      ctx.fillStyle = '#1a8a3a';
      ctx.fill();

      // Bullseye
      ctx.beginPath();
      ctx.arc(cx, cy, R * R_BULLSEYE, 0, Math.PI * 2);
      ctx.fillStyle = '#cc2233';
      ctx.fill();

      // Numbers
      ctx.fillStyle = '#e6f5ff';
      ctx.font = `bold ${Math.round(R*0.075)}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < 20; i++) {
        const a = -Math.PI/2 + i * SEG_ANGLE;
        const nx = cx + Math.cos(a) * R * 1.05;
        const ny = cy + Math.sin(a) * R * 1.05;
        ctx.fillText(String(SEGMENT_ORDER[i]), nx, ny);
      }

      // Wire lines
      ctx.strokeStyle = 'rgba(200,200,200,0.3)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < 20; i++) {
        const a = -Math.PI/2 + i * SEG_ANGLE - SEG_ANGLE/2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * R * 0.1, cy + Math.sin(a) * R * 0.1);
        ctx.lineTo(cx + Math.cos(a) * R * 1.0, cy + Math.sin(a) * R * 1.0);
        ctx.stroke();
      }

      // Wire circles
      [R_BULL, R_BULLSEYE, 0.58, 0.65, 0.92, 1.0].forEach(r => {
        ctx.beginPath();
        ctx.arc(cx, cy, R * r, 0, Math.PI * 2);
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

    // Calculate score for a hit at pixel (px, py)
    function calcScore(px, py) {
      const dx = px - cx, dy = py - cy;
      const dist = Math.sqrt(dx*dx + dy*dy) / R;
      let angle = Math.atan2(dy, dx) + Math.PI/2;
      if (angle < 0) angle += Math.PI * 2;
      const segIdx = Math.floor((angle + SEG_ANGLE/2) / SEG_ANGLE) % 20;
      const val = SEGMENT_ORDER[segIdx];

      if (dist <= R_BULLSEYE) return { score: 50, text: '靶心 50' };
      if (dist <= R_BULL) return { score: 25, text: '靶环 25' };
      if (dist <= 0.58) return { score: val, text: val + '' };
      if (dist <= 0.65) return { score: val * 3, text: 'T' + val + ' (' + (val*3) + ')' };
      if (dist <= 0.92) return { score: val, text: val + '' };
      if (dist <= 1.0) return { score: val * 2, text: 'D' + val + ' (' + (val*2) + ')' };
      return { score: 0, text: '脱靶 0' };
    }

    // Aim indicator - oscillating crosshair
    function drawAim() {
      if (gameOver) return;
      const aimR = R * 0.75;
      const ax = cx + Math.cos(aimAngle) * aimR;
      const ay = cy + Math.sin(aimAngle) * aimR;

      ctx.save();
      ctx.strokeStyle = '#3cd0ff';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);

      // Crosshair
      ctx.beginPath();
      ctx.moveTo(ax - 12, ay); ctx.lineTo(ax + 12, ay);
      ctx.moveTo(ax, ay - 12); ctx.lineTo(ax, ay + 12);
      ctx.stroke();

      // Circle
      ctx.beginPath();
      ctx.arc(ax, ay, 8, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }

    function drawDarts() {
      darts.forEach((d, i) => {
        // Dart marker
        ctx.save();
        ctx.beginPath();
        ctx.arc(d.x, d.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = i === darts.length - 1 ? '#ffc857' : '#3ee58c';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        // Score label
        ctx.save();
        ctx.fillStyle = '#ffc857';
        ctx.font = 'bold 12px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.text, d.x, d.y - 10);
        ctx.restore();
      });
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, canvas.width * 0.7);
      grad.addColorStop(0, '#0c2433');
      grad.addColorStop(1, '#031722');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawBoard();
      drawDarts();
      drawAim();

      // Score display
      ctx.save();
      ctx.fillStyle = '#e6f5ff';
      ctx.font = 'bold 28px "Chakra Petch", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('剩余: ' + score, 20, 40);

      if (lastHitText) {
        ctx.fillStyle = '#ffc857';
        ctx.font = 'bold 20px "Chakra Petch", sans-serif';
        ctx.fillText(lastHitText, 20, 70);
      }

      // Darts in round indicator
      ctx.fillStyle = '#9db9c9';
      ctx.font = '16px "Barlow", sans-serif';
      ctx.fillText('本轮: ' + dartsInRound + '/3', 20, 100);

      ctx.restore();

      if (gameOver) {
        drawOverlay();
      }
    }

    function drawOverlay() {
      ctx.save();
      ctx.fillStyle = 'rgba(3,23,34,0.75)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = won ? '#3ee58c' : '#ff6f61';
      ctx.font = 'bold 48px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(won ? '🎉 恭喜清零！' : '游戏结束', cx, cy - 20);

      ctx.fillStyle = '#e6f5ff';
      ctx.font = 'bold 24px "Chakra Petch", sans-serif';
      ctx.fillText('投掷次数: ' + dartsThrown, cx, cy + 30);

      const best = parseInt(localStorage.getItem('best-darts-v1') || '9999', 10);
      if (dartsThrown < best) {
        ctx.fillStyle = '#ffc857';
        ctx.fillText('🏆 新纪录！', cx, cy + 65);
      } else if (best < 9999) {
        ctx.fillStyle = '#9db9c9';
        ctx.fillText('最佳: ' + best + ' 镖', cx, cy + 65);
      }

      ctx.restore();
    }

    function throwDart(px, py) {
      const hit = calcScore(px, py);
      const newScore = score - hit.score;

      // Bust if below 0 or exactly 1 (can't double out from 1)
      if (newScore < 0 || newScore === 1) {
        lastHitText = hit.text + ' → 爆分！本轮作废';
        // Remove darts from this round
        while (dartsInRound > 0) {
          darts.pop();
          dartsInRound--;
          dartsThrown--;
        }
        updateHud();
        draw();
        return;
      }

      // Check double-out: must finish on a double or bullseye
      if (newScore === 0) {
        const isDouble = hit.text.startsWith('D') || hit.score === 50;
        if (!isDouble) {
          lastHitText = hit.text + ' → 需要双倍清零！本轮作废';
          while (dartsInRound > 0) {
            darts.pop();
            dartsInRound--;
            dartsThrown--;
          }
          updateHud();
          draw();
          return;
        }
      }

      darts.push({ x: px, y: py, score: hit.score, text: hit.text });
      dartsThrown++;
      dartsInRound++;
      score = newScore;
      lastHitText = hit.text;

      if (score === 0) {
        gameOver = true;
        won = true;
        setStatus('恭喜！用 ' + dartsThrown + ' 镖清零！');
        const best = parseInt(localStorage.getItem('best-darts-v1') || '9999', 10);
        if (dartsThrown < best) {
          localStorage.setItem('best-darts-v1', String(dartsThrown));
        }
        setControls({ startDisabled: true, pauseDisabled: true });
      } else if (dartsInRound >= 3) {
        dartsInRound = 0;
        round++;
      }

      updateHud();
      draw();
    }

    function getCanvasPos(e) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      };
    }

    function onClick(e) {
      if (!running || paused || gameOver) return;
      const pos = getCanvasPos(e);
      // Add slight randomness to aim position
      const jitter = R * 0.04;
      const fx = pos.x + (Math.random() - 0.5) * jitter * 2;
      const fy = pos.y + (Math.random() - 0.5) * jitter * 2;
      throwDart(fx, fy);
    }

    function tick() {
      if (!running || paused) return;
      aimAngle += aimSpeed;
      draw();
      animFrame = requestAnimationFrame(tick);
    }

    // Public API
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
        canvas.addEventListener('click', onClick);
      },
      start() {
        if (gameOver) return;
        running = true;
        paused = false;
        setStatus('游戏进行中 - 点击投掷！');
        setControls({ startDisabled: true, pauseDisabled: false });
        tick();
      },
      togglePause() {
        if (!running) return;
        paused = !paused;
        if (!paused) tick();
        setControls({ pauseLabel: paused ? '继续' : '暂停', pauseDisabled: false });
        setStatus(paused ? '已暂停' : '游戏进行中');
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
        canvas.removeEventListener('click', onClick);
        running = false;
      }
    };
  }

  global.DartsArcade = global.DartsArcade || {};
  global.DartsArcade.createDartsV1 = createDartsV1;
})(window);
