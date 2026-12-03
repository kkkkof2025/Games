/**
 * Sliding Puzzle V1 - Three Kingdoms Huarong Path
 * 三国华容道：经典滑块益智游戏
 */
(function createSlidingPuzzleV1(global) {
  const COLORS = { bg: '#2a1a1a', board: '#8B4513', tile: '#D2691E', tileText: '#FFF', empty: '#1a0a0a', highlight: '#FFD700' };

  function createGame() {
    let canvas, ctx, width, height, cellSize, offsetX, offsetY;
    let board = [], tiles = [], emptyPos = { r: 3, c: 2 };
    let moves = 0, level = 1, isRunning = false, isPaused = false;
    let gameLoop = null, setHud, setStatus, setControls;

    // Classic Huarong Path layout
    const huarongLayout = [
      [1, 1, 2, 2, 2],
      [1, 1, 2, 2, 2],
      [3, 3, 4, 4, 5],
      [3, 3, 4, 4, 5],
      [6, 6, 0, 7, 7],
      [6, 6, 7, 7, 7]
    ];
    const tileNames = { 0: '', 1: '曹操', 2: '关羽', 3: '张飞', 4: '赵云', 5: '马超', 6: '黄忠', 7: '兵' };

    function mount(options) {
      canvas = options.canvas; ctx = canvas.getContext('2d');
      setHud = options.setHud; setStatus = options.setStatus; setControls = options.setControls;
      width = canvas.width; height = canvas.height;
      reset();
      draw();
      setStatus('按"开始"开始游戏，使用鼠标点击滑块移动');
      canvas.addEventListener('click', handleClick);
    }

    function reset() {
      board = JSON.parse(JSON.stringify(huarongLayout));
      for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) if (board[r][c] === 0) emptyPos = { r, c };
      moves = 0; isRunning = false; isPaused = false;
      setHud({ score: 0, moves: 0, level: 1, state: '空闲' });
    }

    function shuffle() {
      for (let i = 0; i < 100; i++) {
        const neighbors = getNeighbors(emptyPos.r, emptyPos.c);
        const next = neighbors[Math.floor(Math.random() * neighbors.length)];
        swap(emptyPos.r, emptyPos.c, next.r, next.c);
      }
    }

    function getNeighbors(r, c) {
      const n = [];
      if (r > 0) n.push({ r: r - 1, c });
      if (r < 5) n.push({ r: r + 1, c });
      if (c > 0) n.push({ r, c: c - 1 });
      if (c < 4) n.push({ r, c: c + 1 });
      return n;
    }

    function swap(r1, c1, r2, c2) {
      const temp = board[r1][c1];
      board[r1][c1] = board[r2][c2];
      board[r2][c2] = temp;
      if (board[r1][c1] === 0) emptyPos = { r: r1, c: c1 };
      if (board[r2][c2] === 0) emptyPos = { r: r2, c: c2 };
    }

    function draw() {
      const boardW = Math.min(width * 0.9, 400);
      const boardH = boardW * 1.2;
      cellSize = boardW / 5;
      offsetX = (width - boardW) / 2;
      offsetY = (height - boardH) / 2;

      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = COLORS.board;
      ctx.fillRect(offsetX, offsetY, boardW, boardH);

      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 5; c++) {
          const tile = board[r][c];
          if (tile === 0) continue;
          const x = offsetX + c * cellSize;
          const y = offsetY + r * cellSize;
          const w = tile === 1 || tile === 7 ? cellSize : cellSize;
          const h = tile === 1 ? cellSize * 2 : (tile === 7 ? cellSize : cellSize);
          
          ctx.fillStyle = tile === 7 ? '#654321' : COLORS.tile;
          if (tile === 1) ctx.fillStyle = '#DC143C';
          if (tile === 2) ctx.fillStyle = '#228B22';
          
          const drawW = tile === 1 ? cellSize * 2 : cellSize;
          const drawH = tile === 1 ? cellSize * 2 : (tile === 7 ? cellSize : cellSize);
          const drawX = tile === 1 ? x : x;
          const drawY = tile === 1 ? y : y;
          
          ctx.fillRect(drawX + 2, drawY + 2, drawW - 4, drawH - 4);
          ctx.fillStyle = COLORS.tileText;
          ctx.font = `bold ${Math.floor(cellSize * 0.35)}px "Microsoft YaHei", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tileNames[tile], drawX + drawW / 2, drawY + drawH / 2);
        }
      }
    }

    function handleClick(e) {
      if (!isRunning || isPaused) return;
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (width / rect.width);
      const y = (e.clientY - rect.top) * (height / rect.height);
      const c = Math.floor((x - offsetX) / cellSize);
      const r = Math.floor((y - offsetY) / cellSize);
      if (r < 0 || r > 5 || c < 0 || c > 4) return;
      
      const neighbors = getNeighbors(emptyPos.r, emptyPos.c);
      if (neighbors.some(n => n.r === r && n.c === c)) {
        swap(emptyPos.r, emptyPos.c, r, c);
        moves++;
        draw();
        checkWin();
      }
    }

    function checkWin() {
      const solved = JSON.stringify(board) === JSON.stringify(huarongLayout);
      if (solved) {
        isRunning = false;
        const timeBonus = Math.max(0, 300 - moves);
        const score = 1000 + timeBonus;
        setHud({ score, moves, state: '完成' });
        setStatus(`🎉 恭喜过关！得分: ${score}，步数: ${moves}`);
        const bestKey = 'best-sliding-v1';
        const best = parseInt(localStorage.getItem(bestKey) || '0');
        if (score > best) {
          localStorage.setItem(bestKey, score);
          setStatus(`🏆 新纪录！得分: ${score}`);
        }
        setControls({ startDisabled: false, pauseDisabled: true, pauseLabel: '暂停' });
      }
    }

    function start() {
      if (isRunning) return;
      reset();
      shuffle();
      isRunning = true;
      setControls({ startDisabled: true, pauseDisabled: false, pauseLabel: '暂停' });
      setStatus('游戏进行中...');
      draw();
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      setControls({ startDisabled: true, pauseDisabled: false, pauseLabel: isPaused ? '继续' : '暂停' });
      setStatus(isPaused ? '游戏暂停' : '游戏进行中...');
    }

    function restart() {
      isRunning = false;
      reset();
      draw();
      setStatus('按"开始"开始游戏');
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
    }

    function destroy() {
      canvas.removeEventListener('click', handleClick);
    }

    return { mount, start, togglePause, restart, destroy };
  }

  global.createSlidingPuzzleV1 = createGame;
})(window);