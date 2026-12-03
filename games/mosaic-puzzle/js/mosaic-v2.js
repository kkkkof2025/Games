/**
 * mosaic-v2.js — 光谱马赛克 V2
 * Pattern matching: place hexes to match the target pattern.
 */
(function mosaicV2Export(global) {
  'use strict';

  const PALETTE = [
    '#ff4757', // red
    '#2ed573', // green
    '#1e90ff', // blue
    '#ffa502', // orange
    '#a55eea'  // purple
  ];

  // ─── Level configs ──────────────────────────────────────────────────────

  const LEVELS = [
    { gridCols: 3, gridRows: 3, moves: 9,  label: '第1关' },
    { gridCols: 3, gridRows: 4, moves: 12, label: '第2关' },
    { gridCols: 4, gridRows: 3, moves: 12, label: '第3关' },
    { gridCols: 4, gridRows: 4, moves: 16, label: '第4关' },
    { gridCols: 4, gridRows: 5, moves: 20, label: '第5关' },
    { gridCols: 5, gridRows: 4, moves: 20, label: '第6关' },
    { gridCols: 5, gridRows: 5, moves: 25, label: '第7关' },
    { gridCols: 6, gridRows: 5, moves: 30, label: '第8关' }
  ];

  // ─── Pre-defined target patterns per level ──────────────────────────────

  function generateTarget(levelIdx) {
    const cfg = LEVELS[levelIdx];
    const target = [];
    for (let r = 0; r < cfg.gridRows; r++) {
      const row = [];
      for (let c = 0; c < cfg.gridCols; c++) {
        // Create visually interesting patterns
        const pattern = levelIdx % 4;
        let colorIdx;
        if (pattern === 0) {
          // Diagonal stripes
          colorIdx = (c + r) % PALETTE.length;
        } else if (pattern === 1) {
          // Border vs center
          const isBorder = c === 0 || c === cfg.gridCols - 1 || r === 0 || r === cfg.gridRows - 1;
          colorIdx = isBorder ? 0 : (c + r) % (PALETTE.length - 1) + 1;
        } else if (pattern === 2) {
          // Checkerboard
          colorIdx = (c + r) % 2 === 0 ? 0 : 2;
        } else {
          // Radial from center
          const dc = c - Math.floor(cfg.gridCols / 2);
          const dr = r - Math.floor(cfg.gridRows / 2);
          const dist = Math.sqrt(dc * dc + dr * dr);
          colorIdx = Math.floor(dist) % PALETTE.length;
        }
        row.push(colorIdx);
      }
      target.push(row);
    }
    return target;
  }

  // ─── Hex drawing ────────────────────────────────────────────────────────

  function drawHexShape(ctx, cx, cy, r, fill, stroke) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 6;
      const px = cx + r * Math.cos(angle);
      const py = cy + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  // ─── Game instance factory ──────────────────────────────────────────────

  function createMosaicV2() {
    let canvas, ctx;
    let setHud, setStatus, setInstruction, setControls;
    let rafId = null;
    let state = 'idle'; // idle|running|paused|gameover|win
    let animTime = 0;
    let lastTime = 0;

    let level = 0; // 0-indexed
    let movesLeft = 0;
    let currentColor = 0;
    let playerGrid = []; // [row][col] = colorIdx | -1
    let targetGrid = [];
    let gridCfg = null;
    let accuracy = 0;
    let totalScore = 0;
    let levelScore = 0;
    let showResult = 0; // 0-1 anim progress
    let placedCells = []; // [{col,row}] for anim

    // Layout
    const PLAYER_HEX_R = 36;
    const TARGET_HEX_R = 16;
    const PLAYER_OX = 80;
    const PLAYER_OY = 80;
    const TARGET_OX_OFFSET = 560;
    const TARGET_OY = 60;

    function playerHexCenter(col, row) {
      const w = PLAYER_HEX_R * Math.sqrt(3);
      const h = PLAYER_HEX_R * 2;
      const x = PLAYER_OX + col * w + (row & 1) * (w / 2);
      const y = PLAYER_OY + row * (h * 0.75);
      return { x, y };
    }

    function targetHexCenter(col, row, ox, oy) {
      const w = TARGET_HEX_R * Math.sqrt(3);
      const h = TARGET_HEX_R * 2;
      const x = ox + col * w + (row & 1) * (w / 2);
      const y = oy + row * (h * 0.75);
      return { x, y };
    }

    function initLevel(lvlIdx) {
      level = lvlIdx;
      gridCfg = LEVELS[lvlIdx];
      movesLeft = gridCfg.moves;
      currentColor = 0;
      targetGrid = generateTarget(lvlIdx);
      playerGrid = [];
      for (let r = 0; r < gridCfg.gridRows; r++) {
        playerGrid[r] = [];
        for (let c = 0; c < gridCfg.gridCols; c++) {
          playerGrid[r][c] = -1;
        }
      }
      accuracy = 0;
      levelScore = 0;
      showResult = 0;
      placedCells = [];
    }

    function calcAccuracy() {
      let match = 0, total = 0;
      for (let r = 0; r < gridCfg.gridRows; r++) {
        for (let c = 0; c < gridCfg.gridCols; c++) {
          total++;
          if (playerGrid[r][c] === targetGrid[r][c]) match++;
        }
      }
      return total > 0 ? match / total : 0;
    }

    function calcLevelScore() {
      const acc = calcAccuracy();
      const base = Math.round(acc * 200 * (level + 1));
      return base;
    }

    // ─── Render ──────────────────────────────────────────────────────────

    function render() {
      ctx.fillStyle = '#020c14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Background gradient
      const grad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 60,
        canvas.width / 2, canvas.height / 2, 500
      );
      grad.addColorStop(0, 'rgba(25,60,95,0.3)');
      grad.addColorStop(1, 'rgba(2,12,20,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // ── Player grid ──
      drawPlayerGrid();

      // ── Target pattern ──
      drawTargetPanel();

      // ── Current hex ──
      drawCurrentHexPanel();

      // ── Result overlay ──
      if (state === 'win') {
        drawWinOverlay();
      } else if (state === 'gameover') {
        drawGameOverOverlay();
      } else if (state === 'idle') {
        drawIdleOverlay();
      }

      // Level label top-left
      if (state !== 'idle') {
        ctx.font = 'bold 18px "Chakra Petch", sans-serif';
        ctx.fillStyle = '#3cd0ff';
        ctx.textAlign = 'left';
        ctx.fillText(gridCfg.label, 12, 28);
        ctx.textAlign = 'left';
      }
    }

    function drawPlayerGrid() {
      // Section label
      ctx.font = '14px "Barlow", sans-serif';
      ctx.fillStyle = '#9db9c9';
      ctx.fillText('你的布局', PLAYER_OX, PLAYER_OY - 20);

      for (let r = 0; r < gridCfg.gridRows; r++) {
        for (let c = 0; c < gridCfg.gridCols; c++) {
          const { x, y } = playerHexCenter(c, r);
          const ci = playerGrid[r][c];
          const isPlaced = ci >= 0;
          const color = isPlaced ? PALETTE[ci] : '#0c2433';
          const stroke = isPlaced ? 'rgba(0,0,0,0.5)' : '#1f5c7a';
          drawHexShape(ctx, x, y, PLAYER_HEX_R, color, stroke);
        }
      }

      // Moves remaining
      ctx.font = 'bold 22px "Chakra Petch", sans-serif';
      ctx.fillStyle = movesLeft <= 3 ? '#ff6f61' : '#ffc857';
      ctx.textAlign = 'center';
      ctx.fillText('剩余 ' + movesLeft + ' 步', PLAYER_OX + (gridCfg.gridCols * PLAYER_HEX_R * Math.sqrt(3)) / 2, PLAYER_OY + gridCfg.gridRows * (PLAYER_HEX_R * 2 * 0.75) + 30);
      ctx.textAlign = 'left';
    }

    function drawTargetPanel() {
      const ox = canvas.width - 340;
      const oy = 50;

      // Panel bg
      ctx.fillStyle = 'rgba(12,36,51,0.7)';
      ctx.strokeStyle = 'rgba(60,208,255,0.25)';
      ctx.lineWidth = 1;
      const panelW = 300, panelH = canvas.height - 80;
      ctx.beginPath();
      roundRect(ctx, ox - 10, oy - 30, panelW, panelH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.font = '14px "Barlow", sans-serif';
      ctx.fillStyle = '#3cd0ff';
      ctx.fillText('目标图案', ox, oy - 8);

      // Draw mini hex target
      const miniCols = gridCfg.gridCols;
      const miniRows = gridCfg.gridRows;
      const targetOx = ox + (panelW - miniCols * TARGET_HEX_R * Math.sqrt(3)) / 2;
      const targetOy = oy + 20;

      for (let r = 0; r < miniRows; r++) {
        for (let c = 0; c < miniCols; c++) {
          const { x, y } = targetHexCenter(c, r, targetOx, targetOy);
          const ci = targetGrid[r][c];
          drawHexShape(ctx, x, y, TARGET_HEX_R, PALETTE[ci], '#0a1a25');
        }
      }

      // Accuracy meter
      const acc = calcAccuracy();
      const meterY = targetOy + miniRows * (TARGET_HEX_R * 2 * 0.75) + 40;
      ctx.fillStyle = '#0c2433';
      ctx.fillRect(ox + 10, meterY, panelW - 20, 12);
      const accColor = acc > 0.7 ? '#3ee58c' : acc > 0.4 ? '#ffc857' : '#ff6f61';
      ctx.fillStyle = accColor;
      ctx.fillRect(ox + 10, meterY, (panelW - 20) * acc, 12);
      ctx.font = '13px "Barlow", sans-serif';
      ctx.fillStyle = '#9db9c9';
      ctx.fillText('匹配度：' + Math.round(acc * 100) + '%', ox + 10, meterY + 26);
    }

    function drawCurrentHexPanel() {
      const cx = 560;
      const cy = canvas.height - 90;

      ctx.font = '14px "Barlow", sans-serif';
      ctx.fillStyle = '#9db9c9';
      ctx.fillText('当前颜色（点击切换）', cx - 40, cy - 55);

      // Arrow hint
      ctx.font = '12px "Barlow", sans-serif';
      ctx.fillStyle = '#9db9c9';
      ctx.fillText('→ 点击网格放置', cx - 40, cy + 55);

      // Current hex preview (bigger)
      drawHexShape(ctx, cx, cy, 30, PALETTE[currentColor], '#ffffff');

      // Color label
      const colorNames = ['红', '绿', '蓝', '橙', '紫'];
      ctx.font = '13px "Barlow", sans-serif';
      ctx.fillStyle = '#e6f5ff';
      ctx.textAlign = 'center';
      ctx.fillText(colorNames[currentColor], cx, cy + 48);
      ctx.textAlign = 'left';

      // Draw color cycle dots
      for (let i = 0; i < PALETTE.length; i++) {
        const dx = cx + (i - 2) * 22;
        const dy = cy + 65;
        ctx.beginPath();
        ctx.arc(dx, dy, 6, 0, Math.PI * 2);
        ctx.fillStyle = PALETTE[i];
        ctx.fill();
        if (i === currentColor) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    }

    function roundRect(ctx, x, y, w, h, r) {
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function drawWinOverlay() {
      const fade = Math.min(showResult, 0.6);
      ctx.fillStyle = 'rgba(2,12,20,' + fade + ')';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (showResult > 0.3) {
        const progress = Math.min((showResult - 0.3) / 0.7, 1);
        ctx.globalAlpha = progress;

        ctx.font = 'bold 44px "Chakra Petch", sans-serif';
        ctx.fillStyle = '#3ee58c';
        ctx.textAlign = 'center';
        ctx.fillText('关卡通过！', canvas.width / 2, canvas.height / 2 - 60);

        const acc = calcAccuracy();
        ctx.font = '24px "Barlow", sans-serif';
        ctx.fillStyle = '#ffc857';
        ctx.fillText('匹配度：' + Math.round(acc * 100) + '%', canvas.width / 2, canvas.height / 2 - 15);

        ctx.font = '28px "Chakra Petch", sans-serif';
        ctx.fillStyle = '#e6f5ff';
        ctx.fillText('本关得分：' + levelScore, canvas.width / 2, canvas.height / 2 + 25);

        if (level < LEVELS.length - 1) {
          ctx.font = '18px "Barlow", sans-serif';
          ctx.fillStyle = '#3cd0ff';
          ctx.fillText('点击「开始」进入下一关', canvas.width / 2, canvas.height / 2 + 65);
        } else {
          ctx.font = 'bold 32px "Chakra Petch", sans-serif';
          ctx.fillStyle = '#ffc857';
          ctx.fillText('🎉 全部通关！总得分：' + totalScore, canvas.width / 2, canvas.height / 2 + 65);
        }

        ctx.textAlign = 'left';
        ctx.globalAlpha = 1;
      }
    }

    function drawGameOverOverlay() {
      ctx.fillStyle = 'rgba(2,12,20,0.75)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = 'bold 48px "Chakra Petch", sans-serif';
      ctx.fillStyle = '#ff6f61';
      ctx.textAlign = 'center';
      ctx.fillText('完成！', canvas.width / 2, canvas.height / 2 - 50);

      const acc = calcAccuracy();
      ctx.font = '22px "Barlow", sans-serif';
      ctx.fillStyle = '#e6f5ff';
      ctx.fillText('最终匹配度：' + Math.round(acc * 100) + '%', canvas.width / 2, canvas.height / 2);
      ctx.fillText('总得分：' + totalScore, canvas.width / 2, canvas.height / 2 + 35);

      const best = parseInt(localStorage.getItem('best-mosaic-v2') || '0', 10);
      ctx.fillStyle = '#9db9c9';
      ctx.font = '16px "Barlow", sans-serif';
      ctx.fillText('最高记录：' + best, canvas.width / 2, canvas.height / 2 + 70);
      ctx.textAlign = 'left';
    }

    function drawIdleOverlay() {
      ctx.font = 'bold 36px "Chakra Petch", sans-serif';
      ctx.fillStyle = '#3cd0ff';
      ctx.textAlign = 'center';
      ctx.fillText('光谱马赛克', canvas.width / 2, canvas.height / 2 - 20);
      ctx.font = '18px "Barlow", sans-serif';
      ctx.fillStyle = '#9db9c9';
      ctx.fillText('按照右侧目标图案放置六边形！', canvas.width / 2, canvas.height / 2 + 15);
      ctx.fillText('点击「开始」开始游戏', canvas.width / 2, canvas.height / 2 + 42);
      ctx.textAlign = 'left';
    }

    // ─── Game loop ────────────────────────────────────────────────────────

    function gameLoop(timestamp) {
      const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
      lastTime = timestamp;
      animTime += dt;

      if (state === 'win') {
        showResult = Math.min(showResult + dt * 0.8, 1);
      }

      render();
      if (state === 'running' || state === 'win' || state === 'idle') {
        rafId = requestAnimationFrame(gameLoop);
      }
    }

    // ─── Input ────────────────────────────────────────────────────────────

    function handleClick(e) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;

      if (state === 'win' || state === 'gameover') {
        return;
      }

      if (state === 'idle') {
        return;
      }

      // Check current hex click (color cycle)
      const hexCX = 560, hexCY = canvas.height - 90;
      const dist = Math.sqrt((mx - hexCX) ** 2 + (my - hexCY) ** 2);
      if (dist <= 30) {
        currentColor = (currentColor + 1) % PALETTE.length;
        setStatus('颜色切换为：' + ['红', '绿', '蓝', '橙', '紫'][currentColor]);
        return;
      }

      // Color dot clicks
      for (let i = 0; i < PALETTE.length; i++) {
        const dx = hexCX + (i - 2) * 22;
        const dy = hexCY + 65;
        const d = Math.sqrt((mx - dx) ** 2 + (my - dy) ** 2);
        if (d <= 8) {
          currentColor = i;
          return;
        }
      }

      // Check player grid click
      for (let r = 0; r < gridCfg.gridRows; r++) {
        for (let c = 0; c < gridCfg.gridCols; c++) {
          const { x, y } = playerHexCenter(c, r);
          const cos30 = Math.cos(Math.PI / 6);
          const sin30 = Math.sin(Math.PI / 6);
          const dx = mx - x, dy = my - y;
          const qx = Math.abs(dx * cos30 + dy * sin30);
          const qy = Math.abs(-dx * sin30 + dy * cos30);
          if (qx <= PLAYER_HEX_R * cos30 && qy <= PLAYER_HEX_R * sin30 * 2 - qx / cos30 * sin30) {
            // Place hex here
            if (playerGrid[r][c] < 0 && movesLeft > 0) {
              playerGrid[r][c] = currentColor;
              movesLeft--;
              accuracy = calcAccuracy();
              setHud({
                score: totalScore + Math.round(accuracy * 200 * (level + 1)),
                lives: movesLeft,
                level: level + 1,
                state: '进行中'
              });
              setStatus('剩余 ' + movesLeft + ' 步 | 匹配度：' + Math.round(accuracy * 100) + '%');

              if (movesLeft === 0) {
                finishLevel();
              }
            } else if (movesLeft === 0) {
              setStatus('本关步数已用完！');
            }
            return;
          }
        }
      }
    }

    function finishLevel() {
      levelScore = calcLevelScore();
      totalScore += levelScore;

      const acc = calcAccuracy();
      if (acc >= 1.0) {
        state = 'win';
        showResult = 0;
        const best = parseInt(localStorage.getItem('best-mosaic-v2') || '0', 10);
        if (totalScore > best) {
          localStorage.setItem('best-mosaic-v2', String(totalScore));
          setStatus('🎉 新纪录！总得分：' + totalScore);
        } else {
          setStatus('关卡通过！得分：' + levelScore + '，总：' + totalScore);
        }
        setHud({ score: totalScore, lives: 0, level: level + 1, state: '通过' });
        setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false });
      } else {
        // Not perfect — can retry
        state = 'gameover';
        const best = parseInt(localStorage.getItem('best-mosaic-v2') || '0', 10);
        if (totalScore > best) {
          localStorage.setItem('best-mosaic-v2', String(totalScore));
        }
        setHud({ score: totalScore, lives: 0, level: level + 1, state: '结束' });
        setStatus('匹配度：' + Math.round(acc * 100) + '% | 总得分：' + totalScore + ' | 最高：' + best);
        setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false });
      }
    }

    // ─── Public API ───────────────────────────────────────────────────────

    function mount(opts) {
      canvas = opts.canvas;
      ctx = canvas.getContext('2d');
      setHud = opts.setHud;
      setStatus = opts.setStatus;
      setInstruction = opts.setInstruction;
      setControls = opts.setControls;

      canvas.addEventListener('click', handleClick);

      initLevel(0);
      state = 'idle';
      render();
    }

    function start() {
      if (state === 'idle' || state === 'gameover') {
        // Fresh start
        totalScore = 0;
        level = 0;
        initLevel(0);
        state = 'running';
        lastTime = performance.now();
        setHud({ score: 0, lives: gridCfg.moves, level: level + 1, state: '进行中' });
        setStatus('开始：匹配目标图案！');
        setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false });
        rafId = requestAnimationFrame(gameLoop);
      } else if (state === 'win') {
        // Next level
        if (level < LEVELS.length - 1) {
          level++;
          initLevel(level);
          state = 'running';
          lastTime = performance.now();
          setHud({ score: totalScore, lives: gridCfg.moves, level: level + 1, state: '进行中' });
          setStatus(LEVELS[level].label + ' 开始！');
          setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false });
          rafId = requestAnimationFrame(gameLoop);
        } else {
          // All done
          state = 'idle';
          initLevel(0);
          render();
        }
      } else if (state === 'paused') {
        state = 'running';
        lastTime = performance.now();
        setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false });
        setStatus('继续…');
        rafId = requestAnimationFrame(gameLoop);
      }
    }

    function togglePause() {
      if (state === 'running') {
        state = 'paused';
        if (rafId) cancelAnimationFrame(rafId);
        setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '继续' });
        setStatus('暂停');
      } else if (state === 'paused') {
        state = 'running';
        lastTime = performance.now();
        setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停' });
        setStatus('继续…');
        rafId = requestAnimationFrame(gameLoop);
      }
    }

    function restart() {
      if (rafId) cancelAnimationFrame(rafId);
      totalScore = 0;
      initLevel(0);
      state = 'idle';
      setHud({ score: 0, lives: gridCfg.moves, level: 1, state: '空闲' });
      setStatus('重新开始');
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false });
      render();
    }

    function destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      if (canvas) canvas.removeEventListener('click', handleClick);
    }

    return { mount, start, togglePause, restart, destroy };
  }

  global.createMosaicV2 = createMosaicV2;
})(window);
