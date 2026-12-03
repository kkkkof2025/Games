/**
 * Word Search V2 - 8x8 Grid
 * 8×8困难模式
 */
(function createWSV2(global) {
  const WORDS = ['TREE','FISH','BIRD','STAR','MOON','LAKE','CAVE','FIRE'];
  const GRID_SIZE = 8;
  const COLORS = { bg: '#0f172a', grid: '#1e293b', selected: '#8b5cf6', found: '#16a34a', text: '#e2e8f0' };
  const CELL_SIZE = 55;

  function createGame() {
    let canvas, ctx, width, height;
    let grid, wordList, foundWords, selectedCells;
    let isRunning, isPaused, score, level, dragging, timeLeft;
    let setHud, setStatus, timerInterval;

    function mount(options) {
      canvas = options.canvas; ctx = canvas.getContext('2d');
      setHud = options.setHud; setStatus = options.setStatus;
      canvas.width = 960; canvas.height = 540;
      width = 960; height = 540;
      setupGame();
      canvas.addEventListener('mousedown', onDown);
      canvas.addEventListener('mousemove', onMove);
      canvas.addEventListener('mouseup', onUp);
      setStatus('拖拽选择字母拼出单词（限时90秒）');
    }

    function setupGame() {
      wordList = WORDS.map(w => ({ word: w, found: false }));
      foundWords = []; selectedCells = []; score = 0; level = 1; dragging = false; timeLeft = 90;
      grid = Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(''));
      for (const w of wordList) {
        const word = w.word; let placed = false;
        for (let a = 0; a < 100 && !placed; a++) {
          const dir = Math.floor(Math.random()*4);
          const dr = [0,1,0,-1][dir], dc = [1,0,-1,0][dir];
          const r = Math.floor(Math.random()*GRID_SIZE), c = Math.floor(Math.random()*GRID_SIZE);
          let ok = true;
          for (let i = 0; i < word.length; i++) {
            const nr = r + i*dr, nc = c + i*dc;
            if (nr < 0 || nr >= GRID_SIZE || nc < 0 || nc >= GRID_SIZE || (grid[nr][nc] !== '' && grid[nr][nc] !== word[i])) { ok = false; break; }
          }
          if (ok) { for (let i = 0; i < word.length; i++) grid[r + i*dr][c + i*dc] = word[i]; placed = true; }
        }
      }
      for (let r = 0; r < GRID_SIZE; r++) for (let c = 0; c < GRID_SIZE; c++) if (grid[r][c] === '') grid[r][c] = String.fromCharCode(65 + Math.floor(Math.random()*26));
      updateHud(); draw();
    }

    function updateHud() { setHud({ score, level, state: isRunning ? (isPaused ? '暂停' : timeLeft + 's') : '空闲' }); }

    function draw() {
      ctx.fillStyle = COLORS.bg; ctx.fillRect(0,0,width,height);
      ctx.fillStyle = COLORS.text; ctx.font = 'bold 20px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('单词搜索 V2 [' + timeLeft + 's]', width/2, 25);

      const ox = 30; const oy = 45;
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const x = ox + c*CELL_SIZE, y = oy + r*CELL_SIZE;
          let bg = '#1e293b';
          if (selectedCells.some(s => s.r === r && s.c === c)) bg = '#8b5cf6';
          if (foundWords.some(fw => fw.path.some(p => p.r === r && p.c === c))) bg = '#166534';
          ctx.fillStyle = bg; ctx.fillRect(x+1, y+1, CELL_SIZE-2, CELL_SIZE-2);
          ctx.strokeStyle = COLORS.grid; ctx.lineWidth = 1; ctx.strokeRect(x, y, CELL_SIZE, CELL_SIZE);
          ctx.fillStyle = COLORS.text; ctx.font = 'bold 16px "Barlow", sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(grid[r][c], x + CELL_SIZE/2, y + CELL_SIZE/2);
        }
      }

      const lx = ox + GRID_SIZE * CELL_SIZE + 15; let ly = 45;
      ctx.textAlign = 'left'; ctx.font = '14px "Barlow", sans-serif';
      for (const w of wordList) {
        ctx.fillStyle = w.found ? '#22c55e' : '#94a3b8';
        ctx.fillText((w.found ? '✓ ' : '□ ') + w.word, lx, ly); ly += 22;
      }
    }

    function onDown(e) {
      if (!isRunning || isPaused) return;
      dragging = true; selectedCells = [];
      const rect = canvas.getBoundingClientRect(); const scaleX = width/rect.width;
      const mx = (e.clientX - rect.left)*scaleX, my = (e.clientY - rect.top)*scaleX;
      const ox = 30, oy = 45;
      const c = Math.floor((mx-ox)/CELL_SIZE), r = Math.floor((my-oy)/CELL_SIZE);
      if (r >=0 && r<GRID_SIZE && c>=0 && c<GRID_SIZE) { selectedCells.push({r,c}); draw(); }
    }
    function onMove(e) {
      if (!dragging || !isRunning) return;
      const rect = canvas.getBoundingClientRect(); const scaleX = width/rect.width;
      const mx = (e.clientX - rect.left)*scaleX, my = (e.clientY - rect.top)*scaleX;
      const ox = 30, oy = 45;
      const c = Math.floor((mx-ox)/CELL_SIZE), r = Math.floor((my-oy)/CELL_SIZE);
      if (r >=0 && r<GRID_SIZE && c>=0 && c<GRID_SIZE && !selectedCells.some(s => s.r===r && s.c===c)) { selectedCells.push({r,c}); draw(); }
    }
    function onUp() {
      if (!dragging) return; dragging = false;
      const word = selectedCells.map(s => grid[s.r][s.c]).join('');
      const found = wordList.find(w => !w.found && w.word === word);
      if (found) { found.found = true; foundWords.push({word,path:[...selectedCells]}); score += 100; updateHud(); setStatus('找到：'+word); }
      selectedCells = [];
      if (wordList.every(w => w.found)) { level++; setupGame(); setStatus('找到全部！'); }
      draw();
    }
    function updateTimer() { if (!isRunning || isPaused) return; timeLeft--; updateHud(); if (timeLeft <= 0) { clearInterval(timerInterval); isRunning = false; const b=parseInt(localStorage.getItem('best-word-search-v2')||'0'); if(score>b)localStorage.setItem('best-word-search-v2',score); setStatus('时间到！得分：'+score); } draw(); }
    function start() { if(isRunning) return; setupGame(); isRunning=true; if(timerInterval)clearInterval(timerInterval); timerInterval=setInterval(updateTimer,1000); setStatus('拖拽选择字母'); }
    function togglePause() { if(!isRunning) return; isPaused=!isPaused; setStatus(isPaused?'已暂停':'游戏中'); }
    function restart() { if(timerInterval)clearInterval(timerInterval); isRunning=false; setupGame(); setStatus('按"开始"开始游戏'); }
    function destroy() { canvas.removeEventListener('mousedown',onDown); canvas.removeEventListener('mousemove',onMove); canvas.removeEventListener('mouseup',onUp); if(timerInterval)clearInterval(timerInterval); }
    return { mount, start, togglePause, restart, destroy };
  }
  global.GameArcade = global.GameArcade || {};
  global.GameArcade.createWSV2 = createGame;
})(window);
