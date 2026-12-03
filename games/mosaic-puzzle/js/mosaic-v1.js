/**
 * mosaic-v1.js — 马赛克拼图 V1
 * Hexagonal tile puzzle: click to cycle color, match 3+ to clear.
 */
(function mosaicV1Export(global) {
  'use strict';

  // ─── Hex utilities (pointy-top) ───────────────────────────────────────────

  const HEX_R = 42; // hexagon radius
  const HEX_W = HEX_R * Math.sqrt(3);
  const HEX_H = HEX_R * 2;
  const GRID_COLS = 9;
  const GRID_ROWS = 8;

  /** Hex pixel center for row/col (odd-r offset). */
  function hexCenter(col, row, ox, oy) {
    const x = ox + col * HEX_W + (row & 1) * (HEX_W / 2);
    const y = oy + row * (HEX_H * 0.75);
    return { x, y };
  }

  /** Get the 6 neighbor indices for odd-r layout. */
  function hexNeighbors(col, row) {
    const isOdd = row & 1;
    if (isOdd) {
      return [
        [col, row - 1], [col + 1, row - 1],
        [col - 1, row], [col + 1, row],
        [col, row + 1], [col + 1, row + 1]
      ];
    } else {
      return [
        [col - 1, row - 1], [col, row - 1],
        [col - 1, row], [col + 1, row],
        [col - 1, row + 1], [col, row + 1]
      ];
    }
  }

  function drawHex(ctx, cx, cy, color, strokeColor) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 6;
      const px = cx + HEX_R * Math.cos(angle);
      const py = cy + HEX_R * Math.sin(angle);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // ─── Colors per level ──────────────────────────────────────────────────────

  const PALETTE = [
    '#ff4757', // red
    '#2ed573', // green
    '#1e90ff', // blue
    '#ffa502', // orange
    '#a55eea'  // purple (level 5)
  ];

  function colorsForLevel(level) {
    return PALETTE.slice(0, 3 + level); // 4→5 colors
  }

  // ─── Game instance factory ─────────────────────────────────────────────────

  function createMosaicV1() {
    let canvas, ctx;
    let setHud, setStatus, setInstruction, setControls;
    let rafId = null;
    let state = 'idle'; // idle|running|paused|gameover
    let animTime = 0;
    let lastTime = 0;

    // Grid: grid[col][row] = colorIndex | -1 (empty)
    let grid = [];
    let score = 0;
    let lives = 3;
    let level = 1;
    let dropTimer = 0;
    let dropInterval = 1.2; // seconds between drops
    let matchedCells = []; // [{col,row}] currently matched for animation
    let matchAnim = 0; // 0→1 flash animation

    // Particle effects
    let particles = [];

    // ─── Init ───────────────────────────────────────────────────────────────

    function initGrid() {
      grid = [];
      for (let c = 0; c < GRID_COLS; c++) {
        grid[c] = [];
        for (let r = 0; r < GRID_ROWS; r++) {
          grid[c][r] = -1;
        }
      }
    }

    function randomColor(level) {
      const colors = colorsForLevel(level);
      return Math.floor(Math.random() * colors.length);
    }

    function fillRandom(col, row) {
      grid[col][row] = randomColor(level);
    }

    // Pre-fill bottom rows so grid is playable at start
    function seedGrid() {
      for (let r = GRID_ROWS - 4; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          fillRandom(c, r);
        }
      }
    }

    // ─── Match detection ────────────────────────────────────────────────────

    function floodFind(startCol, startRow, colorIdx, visited) {
      const key = (c, r) => c + ',' + r;
      const stack = [[startCol, startRow]];
      const group = [];
      while (stack.length > 0) {
        const [c, r] = stack.pop();
        const k = key(c, r);
        if (visited.has(k)) continue;
        if (c < 0 || c >= GRID_COLS || r < 0 || r >= GRID_ROWS) continue;
        if (grid[c][r] !== colorIdx) continue;
        visited.add(k);
        group.push({ col: c, row: r });
        const neighbors = hexNeighbors(c, r);
        for (const [nc, nr] of neighbors) {
          if (!visited.has(key(nc, nr))) stack.push([nc, nr]);
        }
      }
      return group;
    }

    function findAllMatches() {
      const visited = new Set();
      const all = [];
      for (let c = 0; c < GRID_COLS; c++) {
        for (let r = 0; r < GRID_ROWS; r++) {
          if (grid[c][r] >= 0 && !visited.has(c + ',' + r)) {
            const group = floodFind(c, r, grid[c][r], visited);
            if (group.length >= 3) all.push(group);
          }
        }
      }
      return all;
    }

    function hasValidMoves() {
      // If any cell exists, player can click it
      for (let c = 0; c < GRID_COLS; c++) {
        for (let r = 0; r < GRID_ROWS; r++) {
          if (grid[c][r] >= 0) return true;
        }
      }
      return false;
    }

    function isGridFull() {
      for (let c = 0; c < GRID_COLS; c++) {
        for (let r = 0; r < GRID_ROWS; r++) {
          if (grid[c][r] < 0) return false;
        }
      }
      return true;
    }

    // ─── Particles ──────────────────────────────────────────────────────────

    function spawnParticles(cx, cy, color) {
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 / 8) * i + Math.random() * 0.5;
        const speed = 60 + Math.random() * 80;
        particles.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1.0,
          color: color,
          size: 3 + Math.random() * 4
        });
      }
    }

    function updateParticles(dt) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 200 * dt; // gravity
        p.life -= dt * 2;
        if (p.life <= 0) particles.splice(i, 1);
      }
    }

    function drawParticles() {
      for (const p of particles) {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // ─── Render ─────────────────────────────────────────────────────────────

    function getOxOy() {
      // Center the grid on canvas
      const gridW = GRID_COLS * HEX_W + HEX_W / 2;
      const gridH = GRID_ROWS * (HEX_H * 0.75) + HEX_H * 0.25;
      const ox = (canvas.width - gridW) / 2 + HEX_W / 2;
      const oy = (canvas.height - gridH) / 2 + HEX_R;
      return { ox, oy };
    }

    function render() {
      // Background
      ctx.fillStyle = '#020c14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle grid bg gradient
      const { ox, oy } = getOxOy();
      const grad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 80,
        canvas.width / 2, canvas.height / 2, 420
      );
      grad.addColorStop(0, 'rgba(30,70,100,0.35)');
      grad.addColorStop(1, 'rgba(2,12,20,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw hexes
      const colors = colorsForLevel(level);
      const isMatched = new Set(matchedCells.map(m => m.col + ',' + m.row));

      for (let c = 0; c < GRID_COLS; c++) {
        for (let r = 0; r < GRID_ROWS; r++) {
          const ci = grid[c][r];
          if (ci < 0) continue;
          const { x, y } = hexCenter(c, r, ox, oy);
          const k = c + ',' + r;
          let color = colors[ci];
          let stroke = 'rgba(0,0,0,0.5)';

          if (isMatched.has(k)) {
            // Flash effect
            const flash = Math.abs(Math.sin(matchAnim * Math.PI * 4));
            color = flash > 0.5 ? '#ffffff' : colors[ci];
            stroke = '#ffffff';
          }

          drawHex(ctx, x, y, color, stroke);
        }
      }

      // Particles
      drawParticles();

      // Level complete banner
      if (state === 'levelup') {
        ctx.fillStyle = 'rgba(2,12,20,0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = 'bold 48px "Chakra Petch", sans-serif';
        ctx.fillStyle = '#ffc857';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('第 ' + level + ' 关！', canvas.width / 2, canvas.height / 2 - 30);
        ctx.font = '24px "Barlow", sans-serif';
        ctx.fillStyle = '#e6f5ff';
        ctx.fillText('点击继续…', canvas.width / 2, canvas.height / 2 + 20);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }

      // Game over
      if (state === 'gameover') {
        ctx.fillStyle = 'rgba(2,12,20,0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = 'bold 52px "Chakra Petch", sans-serif';
        ctx.fillStyle = '#ff6f61';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 40);
        ctx.font = '28px "Barlow", sans-serif';
        ctx.fillStyle = '#ffc857';
        ctx.fillText('最终得分：' + score, canvas.width / 2, canvas.height / 2 + 10);
        const best = parseInt(localStorage.getItem('best-mosaic-v1') || '0', 10);
        ctx.fillStyle = '#9db9c9';
        ctx.font = '20px "Barlow", sans-serif';
        ctx.fillText('最高记录：' + best, canvas.width / 2, canvas.height / 2 + 50);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }

      // Idle / paused overlay
      if (state === 'idle') {
        ctx.fillStyle = 'rgba(2,12,20,0.6)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = 'bold 36px "Chakra Petch", sans-serif';
        ctx.fillStyle = '#3cd0ff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('点击「开始」启动游戏', canvas.width / 2, canvas.height / 2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }
    }

    // ─── Game logic ─────────────────────────────────────────────────────────

    function checkMatches() {
      const groups = findAllMatches();
      if (groups.length === 0) return false;

      // Mark matched cells
      matchedCells = [];
      for (const group of groups) {
        for (const { col, row } of group) {
          matchedCells.push({ col, row });
          const { x, y } = hexCenter(col, row, getOxOy().ox, getOxOy().oy);
          const colorIdx = grid[col][row];
          const colors = colorsForLevel(level);
          spawnParticles(x, y, colors[colorIdx]);
        }
        // Score per group
        const pts = group.length * 50 * level;
        score += pts;
      }
      matchAnim = 0;

      // After brief flash, clear them
      setTimeout(() => {
        for (const { col, row } of matchedCells) {
          grid[col][row] = -1;
        }
        matchedCells = [];
        applyGravity();
        // Check for chain reactions
        setTimeout(() => {
          if (state === 'running') checkMatches();
        }, 200);
      }, 300);

      return true;
    }

    function applyGravity() {
      // For each column, shift cells down to fill empty spaces
      for (let c = 0; c < GRID_COLS; c++) {
        const col = grid[c];
        // Collect non-empty values from bottom to top
        const filled = [];
        for (let r = GRID_ROWS - 1; r >= 0; r--) {
          if (col[r] >= 0) filled.push(col[r]);
        }
        // Clear column
        for (let r = 0; r < GRID_ROWS; r++) col[r] = -1;
        // Re-place from bottom
        for (let i = 0; i < filled.length; i++) {
          col[GRID_ROWS - 1 - i] = filled[i];
        }
      }
    }

    function dropNewHex() {
      // Find topmost empty row for each column (prefer middle columns)
      const cols = [];
      for (let c = 0; c < GRID_COLS; c++) {
        // Find first empty from top
        let targetRow = -1;
        for (let r = 0; r < GRID_ROWS; r++) {
          if (grid[c][r] < 0) { targetRow = r; break; }
        }
        if (targetRow >= 0) cols.push({ c, r: targetRow });
      }

      if (cols.length === 0) {
        // Grid full - lose a life
        lives--;
        setHud({ score, lives, level, state: '进行中' });
        if (lives <= 0) {
          endGame();
        } else {
          setStatus('生命 -1！剩余 ' + lives + ' 条命');
        }
        return;
      }

      // Drop 1 hex in a random column
      const pick = cols[Math.floor(Math.random() * cols.length)];
      grid[pick.c][pick.r] = randomColor(level);

      // Check if grid is now full with no moves
      if (isGridFull() && findAllMatches().length === 0) {
        lives--;
        setHud({ score, lives, level, state: '进行中' });
        if (lives <= 0) {
          endGame();
        } else {
          // Clear some random cells to give moves
          clearRandomCells(3);
          setStatus('生命 -1！剩余 ' + lives + ' 条命');
        }
      }

      setHud({ score, lives, level, state: '进行中' });
    }

    function clearRandomCells(count) {
      const empty = [];
      for (let c = 0; c < GRID_COLS; c++) {
        for (let r = 0; r < GRID_ROWS; r++) {
          if (grid[c][r] >= 0) empty.push({ c, r });
        }
      }
      for (let i = 0; i < Math.min(count, empty.length); i++) {
        const idx = Math.floor(Math.random() * empty.length);
        const { c, r } = empty.splice(idx, 1)[0];
        grid[c][r] = -1;
      }
    }

    function advanceLevel() {
      level++;
      if (level > 5) {
        // Max level reached - game continues with all colors
        level = 5;
        setStatus('已达到最高关卡！继续挑战！');
      } else {
        state = 'levelup';
        setStatus('恭喜通过第 ' + (level - 1) + ' 关！进入第 ' + level + ' 关！');
        setControls({
          startDisabled: false,
          pauseDisabled: true,
          restartDisabled: false
        });
        dropInterval = Math.max(0.5, dropInterval - 0.15);
      }
    }

    function endGame() {
      state = 'gameover';
      const best = parseInt(localStorage.getItem('best-mosaic-v1') || '0', 10);
      if (score > best) {
        localStorage.setItem('best-mosaic-v1', String(score));
        setStatus('🎉 新纪录！得分：' + score);
      } else {
        setStatus('游戏结束！得分：' + score + '，最高：' + best);
      }
      setHud({ score, lives, level, state: '结束' });
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false });
    }

    // ─── Main loop ─────────────────────────────────────────────────────────

    function gameLoop(timestamp) {
      if (state !== 'running') {
        render();
        return;
      }

      const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
      lastTime = timestamp;
      animTime += dt;

      // Match flash animation
      if (matchedCells.length > 0) {
        matchAnim += dt * 3;
        if (matchAnim >= 1) matchAnim = 0;
      }

      updateParticles(dt);

      // Drop timer
      dropTimer += dt;
      if (dropTimer >= dropInterval) {
        dropTimer = 0;
        dropNewHex();
        // After dropping, check for matches
        setTimeout(() => {
          if (state === 'running' && !checkMatches()) {
            // No matches — check level advance
            // Level advance: clear threshold based on score
            const thresholds = [0, 1000, 2500, 4500, 7000];
            if (level < 5 && score >= thresholds[level]) {
              advanceLevel();
            }
          }
        }, 100);
      }

      render();
      rafId = requestAnimationFrame(gameLoop);
    }

    // ─── Input ─────────────────────────────────────────────────────────────

    function handleClick(e) {
      if (state === 'levelup') {
        state = 'running';
        setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false });
        setStatus('第 ' + level + ' 关进行中…');
        return;
      }
      if (state !== 'running') return;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;
      const { ox, oy } = getOxOy();

      // Find clicked hex
      for (let c = 0; c < GRID_COLS; c++) {
        for (let r = 0; r < GRID_ROWS; r++) {
          if (grid[c][r] < 0) continue;
          const { x, y } = hexCenter(c, r, ox, oy);
          const dx = mx - x, dy = my - y;
          // Pointy-top hex: project into hex coords
          const cos30 = Math.cos(Math.PI / 6);
          const sin30 = Math.sin(Math.PI / 6);
          const qx = Math.abs(dx * cos30 + dy * sin30);
          const qy = Math.abs(-dx * sin30 + dy * cos30);
          if (qx <= HEX_R * cos30 && qy <= HEX_R * sin30 * 2 - qx / cos30 * sin30) {
            // Clicked this hex — cycle color
            const colors = colorsForLevel(level);
            grid[c][r] = (grid[c][r] + 1) % colors.length;
            setHud({ score, lives, level, state: '进行中' });
            // Check for matches after cycle
            setTimeout(() => {
              if (state === 'running') {
                if (!checkMatches()) {
                  // Level advance check
                  const thresholds = [0, 1000, 2500, 4500, 7000];
                  if (level < 5 && score >= thresholds[level]) {
                    advanceLevel();
                  }
                }
              }
            }, 50);
            return;
          }
        }
      }
    }

    // ─── Public API ────────────────────────────────────────────────────────

    function mount(opts) {
      canvas = opts.canvas;
      ctx = canvas.getContext('2d');
      setHud = opts.setHud;
      setStatus = opts.setStatus;
      setInstruction = opts.setInstruction;
      setControls = opts.setControls;

      canvas.addEventListener('click', handleClick);

      initGrid();
      seedGrid();
      state = 'idle';
      render();
    }

    function start() {
      if (state === 'idle' || state === 'gameover') {
        score = 0;
        lives = 3;
        level = 1;
        dropTimer = 0;
        dropInterval = 1.2;
        matchedCells = [];
        particles = [];
        animTime = 0;
        initGrid();
        seedGrid();
        setHud({ score, lives, level, state: '进行中' });
        setStatus('第 1 关进行中…');
        setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false });
        state = 'running';
        lastTime = performance.now();
        rafId = requestAnimationFrame(gameLoop);
      } else if (state === 'paused') {
        state = 'running';
        lastTime = performance.now();
        setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false });
        setStatus('继续游戏…');
        rafId = requestAnimationFrame(gameLoop);
      }
    }

    function togglePause() {
      if (state === 'running') {
        state = 'paused';
        if (rafId) cancelAnimationFrame(rafId);
        setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '继续' });
        setStatus('游戏暂停');
      } else if (state === 'paused') {
        state = 'running';
        lastTime = performance.now();
        setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停' });
        setStatus('继续游戏…');
        rafId = requestAnimationFrame(gameLoop);
      }
    }

    function restart() {
      if (rafId) cancelAnimationFrame(rafId);
      score = 0;
      lives = 3;
      level = 1;
      dropTimer = 0;
      dropInterval = 1.2;
      matchedCells = [];
      particles = [];
      animTime = 0;
      initGrid();
      seedGrid();
      setHud({ score, lives, level, state: '进行中' });
      setStatus('第 1 关重新开始…');
      setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false });
      state = 'running';
      lastTime = performance.now();
      rafId = requestAnimationFrame(gameLoop);
    }

    function destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      if (canvas) canvas.removeEventListener('click', handleClick);
    }

    return { mount, start, togglePause, restart, destroy };
  }

  global.createMosaicV1 = createMosaicV1;
})(window);
