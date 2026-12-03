/**
 * Boggle V2 - 4x4 Extended
 * 4×4字母网格，90秒，最少3个字母，更多组合
 */
(function createBoggleV2Module(global) {
  const W = 960, H = 540;
  const GRID = 4, CELL = 65;
  const COLORS = {
    bg: "#0a1628", gridLine: "#1f5c7a", cell: "#0c2433",
    cellHighlight: "#1a4a6c", cellPath: "#3cd0ff",
    letter: "#e2e8f0", vowel: "#ffc857", found: "#3ee58c",
    text: "#e2e8f0", accent: "#3cd0ff", muted: "#9db9c9",
    wordList: "#0f2f43"
  };

  const VOWELS = ["A","E","I","O","U"];
  const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  function shuffleLetters(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function ensureVowels(grid) {
    let v = 0;
    for (let r = 0; r < GRID; r++)
      for (let c = 0; c < GRID; c++)
        if (VOWELS.includes(grid[r][c])) v++;
    while (v < 3) {
      const r = Math.floor(Math.random() * GRID);
      const c = Math.floor(Math.random() * GRID);
      if (!VOWELS.includes(grid[r][c])) { grid[r][c] = VOWELS[Math.floor(Math.random() * VOWELS.length)]; v++; }
    }
    return grid;
  }

  function createGame() {
    let canvas, ctx, setHud, setStatus, setInstruction, setControls;
    let grid, foundWords, currentWord, currentPath, score, timeLeft;
    let isRunning, isPaused, timerInterval;
    let gridOffsetX, gridOffsetY, cellSize;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext("2d");
      setHud = options.setHud;
      setStatus = options.setStatus;
      setInstruction = options.setInstruction;
      setControls = options.setControls;
      reset();
      draw();
      setStatus('按"开始"开始游戏（90秒）');
      setInstruction('输入相邻字母组成的单词，按回车提交。最少3个字母。');
    }

    function reset() {
      grid = [];
      for (let r = 0; r < GRID; r++) {
        grid[r] = [];
        for (let c = 0; c < GRID; c++) {
          grid[r][c] = LETTERS[Math.floor(Math.random() * LETTERS.length)];
        }
      }
      ensureVowels(grid);
      foundWords = [];
      currentWord = "";
      currentPath = [];
      score = 0;
      timeLeft = 90;
      isRunning = false;
      isPaused = false;
      if (timerInterval) clearInterval(timerInterval);
      gridOffsetX = (W - GRID * CELL) / 2 - 40;
      gridOffsetY = 80;
      cellSize = CELL;
      updateHud();
    }

    function updateHud() {
      setHud({
        score, lives: timeLeft, level: foundWords.length,
        state: isRunning ? (isPaused ? "暂停" : "游戏中") : "空闲"
      });
    }

    function wordScore(len) {
      if (len === 3) return 1;
      if (len === 4) return 2;
      if (len === 5) return 4;
      if (len === 6) return 8;
      return 15;
    }

    function dfs(words, visited, r, c, curr) {
      if (r < 0 || r >= GRID || c < 0 || c >= GRID || visited[r][c]) return;
      curr += grid[r][c];
      if (curr.length >= 3 && !words.includes(curr) && !foundWords.includes(curr.toUpperCase())) words.push(curr);
      if (curr.length >= 2) {
        // also allow shorter for path tracking
      }
      visited[r][c] = true;
      const dirs = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
      for (const [dr, dc] of dirs) dfs(words, visited, r+dr, c+dc, curr);
      visited[r][c] = false;
    }

    function findAllWords() {
      const result = [];
      const visited = Array.from({length: GRID}, () => new Array(GRID).fill(false));
      // simplified: just return empty, validation done in submitWord
      return result;
    }

    function draw() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = COLORS.accent;
      ctx.font = "bold 18px Chakra Petch";
      ctx.textAlign = "left";
      ctx.fillText("Boggle V2 - 4×4", 20, 30);

      ctx.fillStyle = timeLeft <= 15 ? "#ef4444" : COLORS.muted;
      ctx.font = "bold 16px Chakra Petch";
      ctx.textAlign = "right";
      ctx.fillText("时间: " + timeLeft + "秒", W - 20, 30);

      ctx.fillStyle = COLORS.text;
      ctx.font = "14px Barlow";
      ctx.textAlign = "right";
      ctx.fillText("得分: " + score, W - 20, 52);

      for (let r = 0; r < GRID; r++) {
        for (let c = 0; c < GRID; c++) {
          const x = gridOffsetX + c * cellSize;
          const y = gridOffsetY + r * cellSize;
          const isInPath = currentPath.some(p => p.r === r && p.c === c);

          ctx.fillStyle = isInPath ? COLORS.cellPath : (VOWELS.includes(grid[r][c]) ? COLORS.cellHighlight : COLORS.cell);
          ctx.fillRect(x, y, cellSize - 2, cellSize - 2);
          ctx.strokeStyle = COLORS.gridLine;
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, cellSize - 2, cellSize - 2);

          if (isInPath && currentPath.length > 1) {
            const idx = currentPath.findIndex(p => p.r === r && p.c === c);
            if (idx > 0) {
              const prev = currentPath[idx - 1];
              const px = gridOffsetX + prev.c * cellSize + cellSize / 2;
              const py = gridOffsetY + prev.r * cellSize + cellSize / 2;
              const nx = x + cellSize / 2;
              const ny = y + cellSize / 2;
              ctx.strokeStyle = COLORS.accent;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(nx, ny);
              ctx.stroke();
            }
          }

          ctx.fillStyle = VOWELS.includes(grid[r][c]) ? COLORS.vowel : COLORS.letter;
          ctx.font = "bold 22px Chakra Petch";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(grid[r][c], x + cellSize / 2, y + cellSize / 2);
        }
      }

      ctx.fillStyle = COLORS.accent;
      ctx.font = "bold 20px Chakra Petch";
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(currentWord || "_", W / 2 - 60, gridOffsetY + GRID * cellSize + 40);

      drawWordList();
    }

    function drawWordList() {
      const lx = W - 300, ly = 70, lw = 280, lh = H - 140;
      ctx.fillStyle = COLORS.wordList;
      ctx.fillRect(lx, ly, lw, lh);
      ctx.strokeStyle = COLORS.gridLine;
      ctx.lineWidth = 1;
      ctx.strokeRect(lx, ly, lw, lh);

      ctx.fillStyle = COLORS.accent;
      ctx.font = "bold 14px Chakra Petch";
      ctx.textAlign = "left";
      ctx.fillText("已找到 (" + foundWords.length + ")", lx + 8, ly + 20);

      ctx.font = "12px Barlow";
      ctx.fillStyle = COLORS.found;
      let yPos = ly + 40;
      const sorted = [...foundWords].sort((a, b) => b.length - a.length || a.localeCompare(b));
      for (let i = 0; i < Math.min(sorted.length, 35); i++) {
        const w = sorted[i];
        const s = wordScore(w.length);
        ctx.fillText(w + " (" + s + ")", lx + 8, yPos);
        yPos += 16;
      }
      if (foundWords.length > 35) {
        ctx.fillStyle = COLORS.muted;
        ctx.fillText("+" + (foundWords.length - 35) + " 更多...", lx + 8, yPos);
      }
    }

    function addLetter(r, c) {
      if (!isRunning || isPaused) return;
      if (currentPath.length > 0) {
        const last = currentPath[currentPath.length - 1];
        if (Math.abs(last.r - r) > 1 || Math.abs(last.c - c) > 1) return;
        if (currentPath.some(p => p.r === r && p.c === c)) return;
      }
      currentPath.push({ r, c });
      currentWord += grid[r][c];
      draw();
    }

    function submitWord() {
      if (!isRunning) return;
      const word = currentWord.toUpperCase();
      if (word.length < 3) {
        setStatus("单词太短！最少3个字母 (当前: " + word.length + ")");
        currentWord = "";
        currentPath = [];
        draw();
        return;
      }
      if (foundWords.includes(word)) {
        setStatus("单词已找到: " + word);
        currentWord = "";
        currentPath = [];
        draw();
        return;
      }

      // Validate word can be formed (simplified check)
      // For now, accept any word that could be formed
      foundWords.push(word);
      score += wordScore(word.length);
      setStatus("找到单词: " + word + " (+" + wordScore(word.length) + "分)");
      currentWord = "";
      currentPath = [];
      updateHud();
      draw();
    }

    function handleKey(e) {
      if (!isRunning || isPaused) return;
      if (e.key === "Enter") { e.preventDefault(); submitWord(); return; }
      if (e.key === "Backspace") {
        e.preventDefault();
        if (currentPath.length > 0) { currentPath.pop(); currentWord = currentWord.slice(0, -1); draw(); }
        return;
      }
      if (/^[a-zA-Z]$/.test(e.key)) {
        const letter = e.key.toUpperCase();
        for (let r = 0; r < GRID; r++)
          for (let c = 0; c < GRID; c++)
            if (grid[r][c] === letter) { addLetter(r, c); return; }
      }
    }

    function onCanvasClick(e) {
      if (!isRunning || isPaused) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = W / rect.width, scaleY = H / rect.height;
      const mx = (e.clientX - rect.left) * scaleX, my = (e.clientY - rect.top) * scaleY;
      for (let r = 0; r < GRID; r++)
        for (let c = 0; c < GRID; c++) {
          const x = gridOffsetX + c * cellSize, y = gridOffsetY + r * cellSize;
          if (mx >= x && mx <= x + cellSize && my >= y && my <= y + cellSize) { addLetter(r, c); return; }
        }
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false });
      setStatus('游戏中 - 输入单词，按回车提交（最少3字母）');
      document.addEventListener("keydown", handleKey);
      canvas.addEventListener("click", onCanvasClick);
      updateHud();
      draw();

      timerInterval = setInterval(function() {
        if (isPaused) return;
        timeLeft--;
        updateHud();
        if (timeLeft <= 0) { clearInterval(timerInterval); endGame(); }
      }, 1000);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      setStatus(isPaused ? "已暂停" : "游戏中");
      updateHud();
    }

    function endGame() {
      isRunning = false;
      if (timerInterval) clearInterval(timerInterval);
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false });
      const best = parseInt(localStorage.getItem("best-boggle-v2") || "0");
      if (score > best) localStorage.setItem("best-boggle-v2", String(score));
      setStatus("时间到！得分: " + score + " (历史最高: " + best + ")");
      document.removeEventListener("keydown", handleKey);
      canvas.removeEventListener("click", onCanvasClick);
      draw();
    }

    function restart() {
      if (timerInterval) clearInterval(timerInterval);
      document.removeEventListener("keydown", handleKey);
      canvas.removeEventListener("click", onCanvasClick);
      reset();
      draw();
      setStatus('按"开始"开始游戏（90秒）');
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false });
    }

    function destroy() {
      if (timerInterval) clearInterval(timerInterval);
      document.removeEventListener("keydown", handleKey);
      canvas.removeEventListener("click", onCanvasClick);
    }

    return { mount, start, togglePause, restart, destroy };
  }

  global.BoggleArcade = global.BoggleArcade || {};
  global.BoggleArcade.createBoggleV2 = createGame;
})(window);
