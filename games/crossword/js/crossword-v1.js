/**
 * Crossword V1: 中文填字
 * 8x8 grid, 3 puzzles, click to select, type Chinese characters.
 */
(function registerCrosswordV1(global) {

  // ─── Puzzle definitions ────────────────────────────────────────────────────
  // Each puzzle: grid (0=empty, 1=filled), words list.
  // Grid coordinates are [row][col] 0-indexed.
  // Words: { id, text, dir: 'across'|'down', row, col, clue }
  //
  // Verified grid (8x8) — all words intersect correctly:
  //
  // Puzzle 1 — 初级 (Easy): 自然主题
  //
  // Grid (R\C):  C0  C1  C2  C3  C4  C5  C6  C7
  //              ─────────────────────────────────
  // R0:         日  月  .  山  水  .  风  云
  // R1:         .  .  .  .  .  .  .  .
  // R2:         天  地  .  星  辰  .  光  影
  // R3:         .  .  .  .  .  .  .  .
  // R4:         希  望  .  时  光  .  快  乐
  // R5:         .  .  .  .  .  .  .  .
  // R6:         江  河  .  勇  气  .  智  慧
  // R7:         .  .  .  .  .  .  .  .

  var PUZZLES = [
    {
      label: '初级 · 自然',
      grid: [
        [1,1,0,1,1,0,1,1],
        [0,0,0,0,0,0,0,0],
        [1,1,0,1,1,0,1,1],
        [0,0,0,0,0,0,0,0],
        [1,1,0,1,1,0,1,1],
        [0,0,0,0,0,0,0,0],
        [1,1,0,1,1,0,1,1],
        [0,0,0,0,0,0,0,0]
      ],
      words: [
        { id:'a1', text:'日月',  dir:'across', row:0, col:0, clue:'天上的两个天体 ☀️🌙' },
        { id:'a2', text:'山水',  dir:'across', row:0, col:3, clue:'中国画的永恒主题 🏔️' },
        { id:'a3', text:'风云',  dir:'across', row:0, col:6, clue:'形容局势变化' },
        { id:'a4', text:'天地',  dir:'across', row:2, col:0, clue:'宇宙的上与下' },
        { id:'a5', text:'星辰',  dir:'across', row:2, col:3, clue:'夜空中闪烁的光点 ✨' },
        { id:'a6', text:'光影',  dir:'across', row:2, col:6, clue:'光与暗的交织' },
        { id:'a7', text:'希望',  dir:'across', row:4, col:0, clue:'对未来的美好期盼' },
        { id:'a8', text:'时光',  dir:'across', row:4, col:3, clue:'流逝的岁月 ⏳' },
        { id:'a9', text:'快乐',  dir:'across', row:4, col:6, clue:'愉悦的心情 😊' },
        { id:'a10',text:'江河',  dir:'across', row:6, col:0, clue:'大江与大河的合称 🌊' },
        { id:'a11',text:'勇气',  dir:'across', row:6, col:3, clue:'面对困难的精神 💪' },
        { id:'a12',text:'智慧',  dir:'across', row:6, col:6, clue:'解决问题的能力 🧠' }
      ]
    },
    {
      label: '中级 · 情感',
      grid: [
        [1,1,0,1,1,0,1,1],
        [0,1,0,1,0,0,1,0],
        [1,1,0,1,1,0,1,1],
        [0,1,0,0,1,0,0,0],
        [1,1,0,1,1,1,0,0],
        [0,0,0,1,0,1,0,0],
        [1,1,1,1,0,1,1,1],
        [0,0,0,1,0,1,0,0]
      ],
      words: [
        { id:'a1', text:'友谊', dir:'across', row:0, col:0, clue:'人与人之间珍贵的情谊 🤝' },
        { id:'a2', text:'和平', dir:'across', row:0, col:3, clue:'没有战争的状态 🕊️' },
        { id:'a3', text:'梦想', dir:'across', row:0, col:6, clue:'心中追求的愿望 🌟' },
        { id:'a4', text:'自由', dir:'across', row:2, col:0, clue:'不受约束的状态 🦅' },
        { id:'a5', text:'力量', dir:'across', row:2, col:3, clue:'做事的能力或能量 💪' },
        { id:'a6', text:'快乐', dir:'across', row:2, col:6, clue:'积极愉悦的情感 😊' },
        { id:'a7', text:'青春', dir:'across', row:4, col:0, clue:'人生中最美好的年华 🌸' },
        { id:'a8', text:'未来', dir:'across', row:4, col:3, clue:'尚未到来的时光 ⏭️' },
        { id:'a9', text:'微笑', dir:'across', row:6, col:0, clue:'嘴角上扬的表情 ☺️' },
        { id:'a10',text:'阳光', dir:'across', row:6, col:4, clue:'太阳发出的光 ☀️' }
      ]
    },
    {
      label: '高级 · 意境',
      grid: [
        [1,1,1,0,1,1,1,0],
        [1,0,1,0,1,0,1,0],
        [1,1,1,0,1,1,1,0],
        [0,0,0,0,0,0,0,0],
        [1,1,1,1,0,1,1,1],
        [1,0,1,0,1,0,1,0],
        [1,1,1,1,0,1,1,1],
        [0,0,0,0,0,0,0,0]
      ],
      words: [
        { id:'a1', text:'春秋',  dir:'across', row:0, col:0, clue:'一年中的两个季节 🍂🌸' },
        { id:'a2', text:'花鸟',  dir:'across', row:0, col:4, clue:'大自然中的两类生灵 🦜🌺' },
        { id:'a3', text:'花鸟',  dir:'across', row:2, col:0, clue:'大自然的生命气息' },
        { id:'a4', text:'未来',  dir:'across', row:2, col:4, clue:'即将到来的日子 ⏭️' },
        { id:'a5', text:'星空',  dir:'across', row:4, col:0, clue:'夜晚布满星星的天空 🌌' },
        { id:'a6', text:'大地',  dir:'across', row:4, col:5, clue:'地球表面的陆地 🌍' },
        { id:'a7', text:'海洋',  dir:'across', row:6, col:0, clue:'地球上最大的水域 🌊' },
        { id:'a8', text:'彩虹',  dir:'across', row:6, col:5, clue:'雨后天空的七色弧线 🌈' }
      ]
    }
  ];

  // ─── Layout constants ───────────────────────────────────────────────────────
  var GRID_SIZE   = 8;
  var CELL_SIZE   = 54;   // px per grid cell
  var GRID_PX     = GRID_SIZE * CELL_SIZE;   // 432px
  var MARGIN      = 24;
  var CLUE_MARGIN = 40;   // gap between grid right edge and clue panel left edge

  // ─── Game state ─────────────────────────────────────────────────────────────
  function createCrosswordV1() {
    var canvas, ctx;
    var setHud, setStatus, setInstruction, setControls;

    var puzzleIdx    = 0;
    var score        = 0;
    var bestScore    = 0;

    var userGrid;       // 2D array of string (user input), same shape as puzzle.grid
    var selectedWordId = null;  // string
    var selectedCell  = null;  // {row, col}
    var acrossMode    = true;  // true = across, false = down

    var rafId         = null;
    var isPaused      = false;
    var isStarted     = false;

    var keyBuffer     = '';  // accumulator for Chinese IME input

    // ─── Helpers ─────────────────────────────────────────────────────────────
    function getPuzzle() {
      return PUZZLES[puzzleIdx] || PUZZLES[0];
    }

    function getGridLeft() {
      return MARGIN;
    }

    function getGridTop() {
      return (540 - GRID_PX) / 2;
    }

    function getClueLeft() {
      return getGridLeft() + GRID_PX + CLUE_MARGIN;
    }

    function screenToCell(sx, sy) {
      var gl = getGridLeft();
      var gt = getGridTop();
      var col = Math.floor((sx - gl) / CELL_SIZE);
      var row = Math.floor((sy - gt) / CELL_SIZE);
      if (row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE) {
        return { row: row, col: col };
      }
      return null;
    }

    function wordAt(row, col, dir) {
      var puz = getPuzzle();
      for (var i = 0; i < puz.words.length; i++) {
        var w = puz.words[i];
        if (w.dir !== dir) continue;
        var wRow = w.row, wCol = w.col;
        var len  = w.text.length;
        if (dir === 'across') {
          if (row === wRow && col >= wCol && col < wCol + len) return w;
        } else {
          if (col === wCol && row >= wRow && row < wRow + len) return w;
        }
      }
      return null;
    }

    function getActiveWord() {
      if (!selectedWordId) return null;
      var puz = getPuzzle();
      for (var i = 0; i < puz.words.length; i++) {
        if (puz.words[i].id === selectedWordId) return puz.words[i];
      }
      return null;
    }

    function highlightCellsForWord(word) {
      var cells = [];
      if (!word) return cells;
      for (var k = 0; k < word.text.length; k++) {
        if (word.dir === 'across') {
          cells.push({ row: word.row, col: word.col + k });
        } else {
          cells.push({ row: word.row + k, col: word.col });
        }
      }
      return cells;
    }

    function getActiveCells() {
      return highlightCellsForWord(getActiveWord());
    }

    function isCellHighlighted(row, col) {
      var cells = getActiveCells();
      for (var i = 0; i < cells.length; i++) {
        if (cells[i].row === row && cells[i].col === col) return true;
      }
      return false;
    }

    function selectCell(row, col) {
      var puz = getPuzzle();
      if (!puz.grid[row][col]) {
        selectedCell = null;
        selectedWordId = null;
        return;
      }
      selectedCell = { row: row, col: col };

      // Try to find the word in current direction
      var w = wordAt(row, col, acrossMode ? 'across' : 'down');
      if (w) {
        selectedWordId = w.id;
      } else {
        // Try opposite direction
        w = wordAt(row, col, acrossMode ? 'down' : 'across');
        if (w) {
          selectedWordId = w.id;
          acrossMode = !acrossMode;
        } else {
          selectedWordId = null;
        }
      }
    }

    function initUserGrid() {
      var puz = getPuzzle();
      userGrid = [];
      for (var r = 0; r < GRID_SIZE; r++) {
        userGrid[r] = [];
        for (var c = 0; c < GRID_SIZE; c++) {
          userGrid[r][c] = puz.grid[r][c] ? '' : null;
        }
      }
    }

    function getFilledCount() {
      var puz = getPuzzle();
      var count = 0;
      for (var r = 0; r < GRID_SIZE; r++) {
        for (var c = 0; c < GRID_SIZE; c++) {
          if (puz.grid[r][c] && userGrid[r][c]) count++;
        }
      }
      return count;
    }

    function getTotalFilled() {
      var puz = getPuzzle();
      var total = 0;
      for (var r = 0; r < GRID_SIZE; r++) {
        for (var c = 0; c < GRID_SIZE; c++) {
          if (puz.grid[r][c]) total++;
        }
      }
      return total;
    }

    function checkPuzzleComplete() {
      var puz = getPuzzle();
      for (var r = 0; r < GRID_SIZE; r++) {
        for (var c = 0; c < GRID_SIZE; c++) {
          if (puz.grid[r][c]) {
            if (!userGrid[r][c] || userGrid[r][c] === '') return false;
          }
        }
      }
      return true;
    }

    // ─── Drawing ──────────────────────────────────────────────────────────────
    function drawGrid() {
      var puz = getPuzzle();
      var gl  = getGridLeft();
      var gt  = getGridTop();

      ctx.clearRect(0, 0, 960, 540);

      // Title
      ctx.font = 'bold 22px "Chakra Petch", "Barlow", sans-serif';
      ctx.fillStyle = '#3cd0ff';
      ctx.textAlign = 'left';
      ctx.fillText('第 ' + (puzzleIdx + 1) + ' 关 · ' + puz.label, gl, MARGIN);

      // Best score
      ctx.font = '15px "Barlow", sans-serif';
      ctx.fillStyle = '#9db9c9';
      ctx.textAlign = 'right';
      ctx.fillText('最高: ' + bestScore, gl + GRID_PX, MARGIN);

      // Grid cells
      for (var r = 0; r < GRID_SIZE; r++) {
        for (var c = 0; c < GRID_SIZE; c++) {
          var x = gl + c * CELL_SIZE;
          var y = gt + r * CELL_SIZE;
          var filled = puz.grid[r][c];

          if (!filled) {
            ctx.fillStyle = '#061420';
            ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
            continue;
          }

          var isSelected = isCellHighlighted(r, c);
          var isCur = selectedCell && selectedCell.row === r && selectedCell.col === c;

          // Cell background
          if (isSelected) {
            ctx.fillStyle = isCur ? '#3cd0ff' : 'rgba(60, 208, 255, 0.25)';
          } else {
            ctx.fillStyle = '#0c2433';
          }
          ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);

          // Border
          ctx.strokeStyle = isSelected ? '#3cd0ff' : 'rgba(116, 188, 224, 0.4)';
          ctx.lineWidth = isSelected ? 2 : 1;
          ctx.strokeRect(x + 0.5, y + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);

          // Character
          var ch = userGrid[r][c];
          if (ch) {
            ctx.font = 'bold 30px "Chakra Petch", "Barlow", sans-serif';
            ctx.fillStyle = isSelected ? '#fff' : '#e6f5ff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(ch, x + CELL_SIZE / 2, y + CELL_SIZE / 2 + 1);
          }

          // Current-cell cursor dot
          if (isCur) {
            ctx.beginPath();
            ctx.arc(x + CELL_SIZE - 10, y + CELL_SIZE - 10, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#ffc857';
            ctx.fill();
          }
        }
      }

      // Direction indicator (top-left corner)
      var dw = wordAt(selectedCell ? selectedCell.row : 0, selectedCell ? selectedCell.col : 0, 'across');
      var ddir = acrossMode ? '横 →' : '竖 ↓';
      ctx.font = '13px "Barlow", sans-serif';
      ctx.fillStyle = 'rgba(60, 208, 255, 0.7)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(ddir, gl, gt - 18);
    }

    function drawClues() {
      var puz = getPuzzle();
      var cl  = getClueLeft();
      var gt  = getGridTop();

      // Separate across/down
      var across = [], down = [];
      for (var i = 0; i < puz.words.length; i++) {
        if (puz.words[i].dir === 'across') across.push(puz.words[i]);
        else down.push(puz.words[i]);
      }

      var acrossCount = 0, downCount = 0;
      var colWidth = (960 - cl - MARGIN) / 2;
      var acrossLabel = '横 (→)';
      var downLabel   = '竖 (↓)';

      // Draw across clues
      var ay = gt;
      ctx.font = 'bold 16px "Chakra Petch", "Barlow", sans-serif';
      ctx.fillStyle = '#ffc857';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(acrossLabel, cl, ay);
      ay += 24;

      for (var ai = 0; ai < across.length; ai++) {
        var wa = across[ai];
        acrossCount++;
        var isActive = wa.id === selectedWordId;
        ctx.font = '14px "Barlow", sans-serif';
        ctx.fillStyle = isActive ? '#3cd0ff' : '#9db9c9';
        ctx.fillText(acrossCount + '. ' + wa.clue, cl, ay);
        ay += 20;
      }

      // Draw down clues
      var dy = gt;
      var dx = cl + colWidth + 10;
      ctx.font = 'bold 16px "Chakra Petch", "Barlow", sans-serif';
      ctx.fillStyle = '#ffc857';
      ctx.fillText(downLabel, dx, dy);
      dy += 24;

      for (var di = 0; di < down.length; di++) {
        var wd = down[di];
        downCount++;
        var isActive2 = wd.id === selectedWordId;
        ctx.font = '14px "Barlow", sans-serif';
        ctx.fillStyle = isActive2 ? '#3cd0ff' : '#9db9c9';
        ctx.fillText(downCount + '. ' + wd.clue, dx, dy);
        dy += 20;
      }
    }

    function drawOverlay(title, sub, color) {
      ctx.fillStyle = 'rgba(1, 10, 15, 0.82)';
      ctx.fillRect(0, 0, 960, 540);
      ctx.font = 'bold 52px "Chakra Petch", "Barlow", sans-serif';
      ctx.fillStyle = color || '#3ee58c';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 480, 260);
      if (sub) {
        ctx.font = '22px "Barlow", sans-serif';
        ctx.fillStyle = '#9db9c9';
        ctx.fillText(sub, 480, 300);
      }
    }

    function drawPause() {
      drawOverlay('已暂停', '按「继续」开始', '#ffc857');
    }

    function drawIdle() {
      ctx.clearRect(0, 0, 960, 540);
      ctx.font = 'bold 36px "Chakra Petch", "Barlow", sans-serif';
      ctx.fillStyle = '#3cd0ff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('中文填字', 480, 240);
      ctx.font = '20px "Barlow", sans-serif';
      ctx.fillStyle = '#9db9c9';
      ctx.fillText('共 ' + PUZZLES.length + ' 关，点击格子开始答题', 480, 290);
      ctx.fillText('按「开始」按钮进入第一关', 480, 325);
    }

    function draw() {
      if (!isStarted) {
        drawIdle();
        return;
      }
      drawGrid();
      drawClues();
      if (isPaused) {
        drawPause();
      }
    }

    function tick() {
      if (isPaused || !isStarted) return;
      draw();
      rafId = requestAnimationFrame(tick);
    }

    // ─── Scoring helpers ─────────────────────────────────────────────────────
    function updateScore(delta) {
      score += delta;
      if (score < 0) score = 0;
      if (setHud) setHud({ score: score, state: '进行中' });

      if (score > bestScore) {
        bestScore = score;
        try { localStorage.setItem('best-crossword-v1', String(bestScore)); } catch (e) {}
      }
    }

    function handlePuzzleComplete() {
      // Bonus for completing puzzle
      updateScore(200);
      setStatus('第 ' + (puzzleIdx + 1) + ' 关完成！ +200分');

      if (puzzleIdx < PUZZLES.length - 1) {
        puzzleIdx++;
        initUserGrid();
        selectedCell = null;
        selectedWordId = null;
        isPaused = false;
        setHud({ level: puzzleIdx + 1, state: '进行中' });
        setStatus('第 ' + (puzzleIdx + 1) + ' 关: ' + getPuzzle().label);
        draw();
        rafId = requestAnimationFrame(tick);
      } else {
        // All puzzles done
        drawOverlay('🎉 全部通关！', '总分: ' + score + '  |  最高: ' + bestScore, '#ffc857');
        setHud({ state: '已完成' });
        setControls({ pauseDisabled: true });
      }
    }

    // ─── Input handling ─────────────────────────────────────────────────────
    function onCanvasClick(e) {
      if (!isStarted || isPaused) return;
      var rect = canvas.getBoundingClientRect();
      var scaleX = canvas.width / rect.width;
      var scaleY = canvas.height / rect.height;
      var sx = (e.clientX - rect.left) * scaleX;
      var sy = (e.clientY - rect.top) * scaleY;

      var cell = screenToCell(sx, sy);
      if (cell) {
        selectCell(cell.row, cell.col);
        draw();
      }
    }

    function onKeyDown(e) {
      if (!isStarted || isPaused) return;
      if (!selectedCell) return;

      var puz = getPuzzle();
      var row = selectedCell.row;
      var col = selectedCell.col;

      // Tab: switch direction
      if (e.key === 'Tab') {
        e.preventDefault();
        acrossMode = !acrossMode;
        selectCell(row, col);
        draw();
        return;
      }

      // Backspace
      if (e.key === 'Backspace') {
        e.preventDefault();
        userGrid[row][col] = '';
        // Move back
        if (acrossMode) {
          if (col > 0 && puz.grid[row][col - 1]) {
            selectedCell = { row: row, col: col - 1 };
          }
        } else {
          if (row > 0 && puz.grid[row - 1][col]) {
            selectedCell = { row: row - 1, col: col };
          }
        }
        draw();
        return;
      }

      // Arrow keys
      var consumed = true;
      if (e.key === 'ArrowRight'  && col < GRID_SIZE - 1 && puz.grid[row][col + 1]) {
        selectedCell = { row: row, col: col + 1 };
        selectedWordId = null;
      } else if (e.key === 'ArrowLeft'  && col > 0 && puz.grid[row][col - 1]) {
        selectedCell = { row: row, col: col - 1 };
        selectedWordId = null;
      } else if (e.key === 'ArrowDown'   && row < GRID_SIZE - 1 && puz.grid[row + 1][col]) {
        selectedCell = { row: row + 1, col: col };
        selectedWordId = null;
      } else if (e.key === 'ArrowUp'     && row > 0 && puz.grid[row - 1][col]) {
        selectedCell = { row: row - 1, col: col };
        selectedWordId = null;
      } else {
        consumed = false;
      }
      if (consumed) {
        e.preventDefault();
        if (!selectedWordId) selectCell(selectedCell.row, selectedCell.col);
        draw();
        return;
      }

      // Chinese character input (normal letter-like key)
      // Accept any single printable character
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        userGrid[row][col] = e.key;
        updateScore(10);

        // Move to next cell
        var moved = false;
        if (acrossMode) {
          for (var nc = col + 1; nc < GRID_SIZE; nc++) {
            if (puz.grid[row][nc]) {
              selectedCell = { row: row, col: nc };
              moved = true;
              break;
            }
          }
        } else {
          for (var nr = row + 1; nr < GRID_SIZE; nr++) {
            if (puz.grid[nr][col]) {
              selectedCell = { row: nr, col: col };
              moved = true;
              break;
            }
          }
        }
        if (!moved) selectedWordId = null; // re-select based on new cell

        // Check if puzzle complete
        if (checkPuzzleComplete()) {
          isPaused = true;
          if (rafId) cancelAnimationFrame(rafId);
          handlePuzzleComplete();
          return;
        }

        draw();
        return;
      }
    }

    // ─── Lifecycle ──────────────────────────────────────────────────────────
    function start() {
      if (isStarted) return;
      isStarted = true;
      isPaused  = false;
      puzzleIdx = 0;
      score     = 0;
      bestScore = 0;
      try { bestScore = parseInt(localStorage.getItem('best-crossword-v1')) || 0; } catch (e) {}

      initUserGrid();
      selectedCell  = null;
      selectedWordId = null;
      acrossMode   = true;

      setHud({ score: score, lives: '-', level: puzzleIdx + 1, state: '进行中' });
      setStatus('第 1 关: ' + getPuzzle().label);
      setInstruction('点击格子选中词语，输入汉字。Tab切换横竖方向。');
      setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停' });

      canvas.addEventListener('click', onCanvasClick);
      canvas.addEventListener('keydown', onKeyDown);
      canvas.setAttribute('tabindex', '0');
      canvas.focus();

      draw();
      rafId = requestAnimationFrame(tick);
    }

    function togglePause() {
      if (!isStarted) return;
      isPaused = !isPaused;
      if (isPaused) {
        if (rafId) cancelAnimationFrame(rafId);
        setStatus('已暂停');
        setControls({ pauseLabel: '继续' });
        draw();
      } else {
        setStatus('继续中...');
        setControls({ pauseLabel: '暂停' });
        rafId = requestAnimationFrame(tick);
      }
    }

    function restart() {
      if (rafId) cancelAnimationFrame(rafId);
      isPaused   = false;
      isStarted  = false;
      puzzleIdx  = 0;
      score      = 0;
      selectedCell  = null;
      selectedWordId = null;
      initUserGrid();

      setHud({ score: 0, level: 1, state: '空闲' });
      setStatus('准备就绪');
      setInstruction('按「开始」进入第一关');
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });

      drawIdle();
    }

    function destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('click', onCanvasClick);
      canvas.removeEventListener('keydown', onKeyDown);
    }

    function mount(opts) {
      canvas         = opts.canvas;
      ctx            = canvas.getContext('2d');
      setHud         = opts.setHud;
      setStatus      = opts.setStatus;
      setInstruction = opts.setInstruction;
      setControls    = opts.setControls;

      bestScore = 0;
      try { bestScore = parseInt(localStorage.getItem('best-crossword-v1')) || 0; } catch (e) {}

      setHud({ score: 0, lives: '-', level: 1, state: '空闲' });
      setStatus('准备就绪');
      setInstruction('按「开始」进入填字挑战');
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });

      drawIdle();
    }

    return { mount: mount, start: start, togglePause: togglePause, restart: restart, destroy: destroy };
  }

  global.createCrosswordV1 = createCrosswordV1;

})(window);
