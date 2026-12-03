/**
 * Bowling V1 - Classic 10-Frame
 * 经典10帧保龄球：标准计分，全中/补中奖励，满分300
 */
(function createBowlingV1Module(global) {
  const W = 960, H = 540;
  const LANE_L = 280, LANE_R = 680, LANE_T = 40, LANE_B = 460;
  const LC = (LANE_L + LANE_R) / 2;
  const PIN_Y = 110, PIN_GAP_X = 30, PIN_GAP_Y = 38, PIN_R = 10, BALL_R = 15, BALL_START_Y = LANE_B - 35;
  const COLORS = {
    bg:'#0a1628',lane:'#1a3a5c',gutter:'#0f2840',
    pin:'#e2e8f0',pinDown:'#664422',aim:'#ffc857',
    ball:'#3cd0ff',text:'#e2e8f0',accent:'#3cd0ff',
    sbg:'#0c2433',sline:'#1f5c7a',muted:'#9db9c9',danger:'#ff6f61'
  };

  function pinPos(i) {
    const rows = [[0],[-1,1],[-2,0,2],[-3,-1,1,3]];
    let idx = 0;
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < rows[r].length; c++) {
        if (idx === i) return { x: LC + rows[r][c] * PIN_GAP_X / 2, y: PIN_Y + r * PIN_GAP_Y };
        idx++;
      }
    }
    return { x: LC, y: PIN_Y };
  }

  function createGame() {
    let canvas, ctx, setHud, setStatus, setInstruction, setControls;
    let rolls, frame, rollInFrame, pins, score, isRun, isPaused, isRolling, isAiming;
    let ball, aimA, aimP, dragStart, animId;

    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d');
      setHud = opts.setHud; setStatus = opts.setStatus;
      setInstruction = opts.setInstruction; setControls = opts.setControls;
      reset(); draw();
      setStatus('按"开始"开始游戏');
      setInstruction('点击拖拽瞄准方向，松开投球。每帧最多两次投球。');
    }

    function reset() {
      rolls = []; frame = 0; rollInFrame = 0; score = 0;
      pins = new Array(10).fill(false);
      isRun = false; isPaused = false; isRolling = false; isAiming = false;
      aimA = 0; aimP = 0.7;
      ball = { x: LC, y: BALL_START_Y, vx: 0, vy: 0, active: false };
      if (animId) cancelAnimationFrame(animId);
      updateHud();
    }

    function updateHud() {
      setHud({ score, lives: rollInFrame + 1, level: frame + 1,
        state: isRun ? (isPaused ? '暂停' : (isAiming ? '瞄准' : isRolling ? '投球' : '游戏中')) : '空闲' });
    }

    function draw() {
      ctx.fillStyle = COLORS.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = COLORS.lane; ctx.fillRect(LANE_L, LANE_T, LANE_R - LANE_L, LANE_B - LANE_T);
      ctx.fillStyle = COLORS.gutter; ctx.fillRect(LANE_L - 18, LANE_T, 18, LANE_B - LANE_T);
      ctx.fillRect(LANE_R, LANE_T, 18, LANE_B - LANE_T);
      ctx.strokeStyle = COLORS.danger; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(LANE_L, BALL_START_Y - 12); ctx.lineTo(LANE_R, BALL_START_Y - 12); ctx.stroke();
      for (let i = 0; i < 10; i++) {
        const p = pinPos(i);
        ctx.beginPath(); ctx.arc(p.x, p.y, PIN_R, 0, Math.PI * 2);
        if (pins[i]) {
          ctx.fillStyle = COLORS.pinDown; ctx.fill();
          ctx.strokeStyle = COLORS.bg; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(p.x - 5, p.y - 5); ctx.lineTo(p.x + 5, p.y + 5);
          ctx.moveTo(p.x + 5, p.y - 5); ctx.lineTo(p.x - 5, p.y + 5); ctx.stroke();
        } else {
          ctx.fillStyle = COLORS.pin; ctx.fill();
          ctx.strokeStyle = COLORS.accent; ctx.lineWidth = 1; ctx.stroke();
        }
      }
      if (isAiming && !isRolling) {
        const len = 80 + aimP * 120;
        ctx.strokeStyle = COLORS.aim; ctx.lineWidth = 3; ctx.setLineDash([6,4]);
        ctx.beginPath(); ctx.moveTo(ball.x, ball.y);
        ctx.lineTo(ball.x + Math.sin(aimA) * len, ball.y - Math.cos(aimA) * len);
        ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = COLORS.aim; ctx.font = '13px Chakra Petch'; ctx.textAlign = 'center';
        ctx.fillText('力度 ' + Math.round(aimP * 100) + '%', ball.x, ball.y + 24);
      }
      if (ball.active || isAiming || !isRolling) {
        ctx.beginPath(); ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.ball; ctx.fill();
        ctx.strokeStyle = COLORS.accent; ctx.lineWidth = 2; ctx.stroke();
      }
      drawScoreCard();
    }

    function drawScoreCard() {
      const sx = 10, sy = 30, sw = 280, rowH = 28;
      ctx.fillStyle = COLORS.sbg; ctx.fillRect(sx, sy, sw, 10 * rowH + 20);
      ctx.strokeStyle = COLORS.sline; ctx.lineWidth = 1; ctx.strokeRect(sx, sy, sw, 10 * rowH + 20);
      ctx.fillStyle = COLORS.accent; ctx.font = 'bold 13px Chakra Petch'; ctx.textAlign = 'center';
      ctx.fillText('计分板', sx + sw / 2, sy + 16);
      let cum = 0;
      const fScores = [];
      for (let f = 0; f < 10; f++) {
        const r1 = f * 2, r2 = f * 2 + 1, r3 = f * 2 + 2;
        let fs = null;
        if (f < 9) {
          if (rolls[r1] === 10) {
            if (rolls[r1+1] !== undefined && rolls[r1+2] !== undefined) fs = 10 + rolls[r1+1] + rolls[r1+2];
          } else if (rolls[r2] !== undefined) {
            if (rolls[r1] + rolls[r2] === 10 && rolls[r1+2] !== undefined) fs = 10 + rolls[r1+2];
            else if (rolls[r1] + rolls[r2] < 10) fs = rolls[r1] + rolls[r2];
          }
        } else {
          if (rolls.length >= 3) fs = (rolls[r1]||0) + (rolls[r2]||0) + (rolls[r3]||0);
          else if (rolls.length === 2 && (rolls[r1]||0) + (rolls[r2]||0) < 10) fs = (rolls[r1]||0) + (rolls[r2]||0);
        }
        if (fs !== null) cum += fs;
        fScores.push({ score: fs, cum: fs !== null ? cum : null });
      }
      for (let f = 0; f < 10; f++) {
        const fy = sy + 20 + (f + 1) * rowH;
        ctx.fillStyle = f === frame && isRun ? COLORS.aim : COLORS.muted;
        ctx.font = '11px Barlow'; ctx.textAlign = 'left';
        ctx.fillText('' + (f + 1), sx + 4, fy - 6);
        const b1x = sx + 40, b2x = sx + 80;
        ctx.strokeStyle = COLORS.sline; ctx.lineWidth = 1;
        ctx.strokeRect(b1x, fy - 18, 36, rowH - 2);
        ctx.strokeRect(b2x, fy - 18, 36, rowH - 2);
        const r1 = f * 2, r2 = f * 2 + 1;
        if (rolls[r1] !== undefined) {
          let t1 = String(rolls[r1]);
          if (rolls[r1] === 10) t1 = 'X';
          ctx.fillStyle = t1 === 'X' ? COLORS.aim : COLORS.text;
          ctx.font = 'bold 14px Chakra Petch'; ctx.textAlign = 'center';
          ctx.fillText(t1, b1x + 18, fy - 4);
        }
        if (rolls[r2] !== undefined && f < 9) {
          let t2 = String(rolls[r2]);
          if (rolls[r1] !== 10 && rolls[r1] + rolls[r2] === 10) t2 = '/';
          ctx.fillStyle = t2 === '/' ? COLORS.aim : COLORS.text;
          ctx.font = 'bold 14px Chakra Petch'; ctx.textAlign = 'center';
          ctx.fillText(t2, b2x + 18, fy - 4);
        }
        if (fScores[f].cum !== null) {
          ctx.fillStyle = COLORS.text; ctx.font = 'bold 13px Chakra Petch'; ctx.textAlign = 'right';
          ctx.fillText(String(fScores[f].cum), sx + sw - 6, fy - 4);
        }
      }
    }

    function startAim() {
      isAiming = true; draw();
      setStatus('帧 ' + (frame + 1) + ' - 第' + (rollInFrame + 1) + '球 - 拖拽瞄准后松开');
    }

    function throwBall() {
      isAiming = false; isRolling = true;
      const spd = 5 + aimP * 7;
      ball = { x: LC, y: BALL_START_Y, vx: Math.sin(aimA) * spd, vy: -Math.cos(aimA) * spd, active: true };
      updateHud(); animId = requestAnimationFrame(rollLoop);
    }

    function rollLoop() {
      if (!ball.active) return;
      ball.x += ball.vx; ball.y += ball.vy;
      if (ball.x < LANE_L + BALL_R || ball.x > LANE_R - BALL_R) { ball.active = false; finishRoll(0); return; }
      for (let i = 0; i < 10; i++) {
        if (pins[i]) continue;
        const p = pinPos(i);
        if (Math.hypot(ball.x - p.x, ball.y - p.y) < BALL_R + PIN_R) { pins[i] = true; }
      }
      if (ball.y < LANE_T) { ball.active = false; finishRoll(0); return; }
      const down = pins.filter(Boolean).length;
      if (down === 10) { ball.active = false; finishRoll(10); return; }
      draw(); animId = requestAnimationFrame(rollLoop);
    }

    function finishRoll(pinsThisRoll) {
      const totalDown = pins.filter(Boolean).length;
      // Record the number of pins knocked DOWN this roll
      let thisPins;
      if (rollInFrame === 0) {
        thisPins = totalDown;
      } else {
        // Need to figure out how many were knocked on 1st roll
        // Track pinsBefore as a snapshot - simplified: store raw count
        thisPins = totalDown; // cumulative - will fix in recalc
      }
      // Actually, let's just store the pin count for this roll directly
      // Re-fetch: we need to track pins before this roll
      // Simpler: store number of pins knocked in this roll
      if (rollInFrame === 0) {
        rolls.push(totalDown);
      } else {
        // Pins knocked this roll = totalDown - pinsKnockedInRoll1
        const r1 = rolls[frame * 2];
        rolls.push(totalDown - r1);
      }

      const isStrike = (rollInFrame === 0 && totalDown === 10);

      if (isStrike) {
        rollInFrame = 0; frame++;
        if (frame < 10) { resetPins(); resetBall(); isRolling = false; startAim(); }
        else endGame();
        return;
      }

      if (rollInFrame === 1 || frame === 9) {
        if (frame === 9) {
          const r1v = rolls[18], r2v = rolls[19];
          if (r1v === 10 || (r1v !== undefined && r2v !== undefined && r1v + r2v === 10)) {
            if (rolls.length < 3) { rollInFrame = 2; resetBall(); isRolling = false; startAim(); return; }
          }
          endGame(); return;
        }
        rollInFrame = 0; frame++;
        if (frame < 10) { resetPins(); resetBall(); isRolling = false; startAim(); }
        else endGame();
        return;
      }

      rollInFrame = 1;
      resetBall(); isRolling = false; startAim();
    }

    function resetPins() { pins = new Array(10).fill(false); }
    function resetBall() { ball = { x: LC, y: BALL_START_Y, vx: 0, vy: 0, active: false }; }

    function calcScore() {
      let cum = 0;
      for (let f = 0; f < 9; f++) {
        const r1 = f*2, r2 = f*2+1;
        if (rolls[r1] === 10 && rolls[r1+1] !== undefined && rolls[r1+2] !== undefined) cum += 10 + rolls[r1+1] + rolls[r1+2];
        else if (rolls[r2] !== undefined) {
          if (rolls[r1] + rolls[r2] === 10 && rolls[r1+2] !== undefined) cum += 10 + rolls[r1+2];
          else if (rolls[r1] + rolls[r2] < 10) cum += rolls[r1] + rolls[r2];
        }
      }
      // 10th
      const r1 = 18, r2 = 19, r3 = 20;
      if (rolls[r1] !== undefined) {
        if (rolls.length >= 3) cum += (rolls[r1]||0) + (rolls[r2]||0) + (rolls[r3]||0);
        else if (rolls.length === 2) cum += (rolls[r1]||0) + (rolls[r2]||0);
      }
      score = cum;
      updateHud();
    }

    function endGame() {
      isRun = false; calcScore();
      if (animId) cancelAnimationFrame(animId);
      setStatus('游戏结束！总分：' + score);
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false });
      const best = parseInt(localStorage.getItem('best-bowling-v1') || '0');
      if (score > best) localStorage.setItem('best-bowling-v1', String(score));
      canvas.onmousedown = null; canvas.onmousemove = null; canvas.onmouseup = null;
      draw();
    }

    function onDown(e) {
      if (!isRun || isPaused || isRolling) return;
      const rect = canvas.getBoundingClientRect();
      const sx2 = W / rect.width, sy2 = H / rect.height;
      dragStart = { x: (e.clientX - rect.left) * sx2, y: (e.clientY - rect.top) * sy2 };
      isAiming = true;
    }
    function onMove(e) {
      if (!isAiming || isRolling) return;
      const rect = canvas.getBoundingClientRect();
      const sx2 = W / rect.width, sy2 = H / rect.height;
      const mx = (e.clientX - rect.left) * sx2, my = (e.clientY - rect.top) * sy2;
      aimA = Math.atan2(mx - ball.x, ball.y - my);
      aimA = Math.max(-0.45, Math.min(0.45, aimA));
      const dist = Math.hypot(mx - dragStart.x, my - dragStart.y);
      aimP = Math.max(0.3, Math.min(1.0, 0.3 + dist / 180));
      draw();
    }
    function onUp(e) { if (isAiming && !isRolling) throwBall(); }

    function start() {
      if (isRun) return;
      reset(); isRun = true;
      setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false });
      canvas.onmousedown = onDown; canvas.onmousemove = onMove; canvas.onmouseup = onUp;
      updateHud(); startAim();
    }

    function togglePause() {
      if (!isRun) return;
      isPaused = !isPaused;
      if (isPaused) { if (animId) cancelAnimationFrame(animId); setStatus('已暂停'); }
      else { if (ball.active) animId = requestAnimationFrame(rollLoop); setStatus('继续'); }
      updateHud();
    }

    function restart() {
      if (animId) cancelAnimationFrame(animId);
      canvas.onmousedown = null; canvas.onmousemove = null; canvas.onmouseup = null;
      reset(); draw(); setStatus('按"开始"开始游戏');
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false });
    }

    function destroy() {
      if (animId) cancelAnimationFrame(animId);
      canvas.onmousedown = null; canvas.onmousemove = null; canvas.onmouseup = null;
    }

    return { mount, start, togglePause, restart, destroy };
  }

  global.BowlingArcade = global.BowlingArcade || {};
  global.BowlingArcade.createBowlingV1 = createGame;
})(window);
