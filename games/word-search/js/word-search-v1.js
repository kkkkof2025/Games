/**
 * Word Search V1 - 6x6 Grid
 * 6×6简单模式
 */
(function createWSV1(global) {
  const WORDS = ['CAT','DOG','SUN','BED','HAT','LEG'];
  const GRID_SIZE = 6;
  const COLORS = { bg: '#0a1628', grid: '#1e293b', selected: '#fbbf24', found: '#22c55e', text: '#e2e8f0' };

  function createGame() {
    let canvas, ctx, width, height;
    let grid, wordList, foundWords, selectedCells;
    let isRunning, isPaused, score, level, dragging;
    let setHud, setStatus;
    const CELL_SIZE = 70;

    function mount(options) {
      canvas = options.canvas; ctx = canvas.getContext('2d');
      setHud = options.setHud; setStatus = options.setStatus;
      canvas.width = 960; canvas.height = 540;
      width = 960; height = 540;
      setupGame();
      canvas.addEventListener('mousedown', onDown);
      canvas.addEventListener('mousemove', onMove);
      canvas.addEventListener('mouseup', onUp);
      setStatus('拖拽选择字母拼出单词');
    }

    function setupGame() {
      wordList = WORDS.map(w => ({ word: w, found: false }));
      foundWords = []; selectedCells = []; score = 0; level = 1; dragging = false;
      generateGrid();
      updateHud(); draw();
    }

    function generateGrid() {
      grid = Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(''));
      // Place words
      const placed = [];
      for (const w of wordList) {
        const word = w.word;
        let placed2 = false;
        for (let attempt = 0; attempt < 50 && !placed2; attempt++) {
          const dir = Math.floor(Math.random() * 4);
          const dr = [0,1,0,-1][dir], dc = [1,0,-1,0][dir];
          const r = Math.floor(Math.random() * GRID_SIZE);
          const c = Math.floor(Math.random() * GRID_SIZE);
          let ok = true;
          for (let i = 0; i < word.length; i++) {
            const nr = r + i*dr, nc = c + i*dc;
            if (nr < 0 || nr >= GRID_SIZE || nc < 0 || nc >= GRID_SIZE || (grid[nr][nc] !== '' && grid[nr][nc] !== word[i])) {
              ok = false; break;
            }
          }
          if (ok) {
            for (let i = 0; i < word.length; i++) grid[r + i*dr][c + i*dc] = word[i];
            placed2 = true;
          }
        }
      }
      // Fill rest
      for (let r = 0; r < GRID_SIZE; r++)
        for (let c = 0; c < GRID_SIZE; c++)
          if (grid[r][c] === '') grid[r][c] = String.fromCharCode(65 + Math.floor(Math.random() * 26));
    }

    function updateHud() { setHud({ score, level, state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲' }); }

    function draw() {
      ctx.fillStyle = COLORS.bg; ctx.fillRect(0,0,width,height);
      ctx.fillStyle = COLORS.text; ctx.font = 'bold 22px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('单词搜索', width/2, 30);

      const ox = width/2 - (GRID_SIZE * CELL_SIZE)/2;
      const oy = 55;

      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const x = ox + c*CELL_SIZE, y = oy + r*CELL_SIZE;
          let bg = '#132238';
          if (selectedCells.some(s => s.r === r && s.c === c)) bg = '#3b82f6';
          if (foundWords.some(fw => { const idx = fw.path.findIndex(p => p.r === r && p.c === c); return idx >= 0; })) bg = '#166534';
          ctx.fillStyle = bg; ctx.fillRect(x+1, y+1, CELL_SIZE-2, CELL_SIZE-2);
          ctx.strokeStyle = COLORS.grid; ctx.lineWidth = 1; ctx.strokeRect(x, y, CELL_SIZE, CELL_SIZE);
          ctx.fillStyle = COLORS.text; ctx.font = 'bold 20px "Barlow", sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(grid[r][c], x + CELL_SIZE/2, y + CELL_SIZE/2);
        }
      }

      // Word list
      ctx.textAlign = 'left'; ctx.font = '15px "Barlow", sans-serif';
      let wy = oy;
      for (const w of wordList) {
        ctx.fillStyle = w.found ? '#22c55e' : '#94a3b8';
        ctx.fillText((w.found ? '✓ ' : '□ ') + w.word, 20, wy);
        wy += 25;
      }
    }

    function onDown(e) {
      if (!isRunning || isPaused) return;
      dragging = true; selectedCells = [];
      const rect = canvas.getBoundingClientRect();
      const scaleX = width / rect.width;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleX;
      const ox = width/2 - (GRID_SIZE * CELL_SIZE)/2, oy = 55;
      const c = Math.floor((mx - ox) / CELL_SIZE), r = Math.floor((my - oy) / CELL_SIZE);
      if (r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE) {
        selectedCells.push({r,c}); draw();
      }
    }

    function onMove(e) {
      if (!dragging || !isRunning) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = width / rect.width;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleX;
      const ox = width/2 - (GRID_SIZE * CELL_SIZE)/2, oy = 55;
      const c = Math.floor((mx - ox) / CELL_SIZE), r = Math.floor((my - oy) / CELL_SIZE);
      if (r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE && !selectedCells.some(s => s.r === r && s.c === c)) {
        selectedCells.push({r,c}); draw();
      }
    }

    function onUp() {
      if (!dragging) return;
      dragging = false;
      const word = selectedCells.map(s => grid[s.r][s.c]).join('');
      const found = wordList.find(w => !w.found && w.word === word);
      if (found) {
        found.found = true; foundWords.push({ word, path: [...selectedCells] });
        score += 100; updateHud(); setStatus('找到单词：' + word + '！');
      }
      selectedCells = [];
      if (wordList.every(w => w.found)) {
        level++; setupGame(); setStatus('全部找到！进入第' + level + '关');
        const best = parseInt(localStorage.getItem('best-word-search-v1') || '0');
        if (score > best) localStorage.setItem('best-word-search-v1', score);
      }
      draw();
    }

    function start() { if (isRunning) return; isRunning = true; setupGame(); setStatus('拖拽选择字母拼出单词'); }
    function togglePause() { if (!isRunning) return; isPaused = !isPaused; setStatus(isPaused ? '已暂停' : '游戏中'); }
    function restart() { isRunning = false; setupGame(); setStatus('按"开始"开始游戏'); }
    function destroy() {
      canvas.removeEventListener('mousedown', onDown);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseup', onUp);
    }
    return { mount, start, togglePause, restart, destroy };
  }
  global.GameArcade = global.GameArcade || {};
  global.GameArcade.createWSV1 = createGame;
})(window);
