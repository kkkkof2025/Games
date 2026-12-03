/**
 * Boggle V1 - 3x3 Classic
 * 3×3字母网格，60秒，相邻字母组成单词，最少2个字母
 */
(function createBoggleV1Module(global) {
  const W = 960, H = 540;
  const GRID = 3, CELL = 80;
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
    let hasVowel = false;
    for (let r = 0; r < GRID; r++)
      for (let c = 0; c < GRID; c++)
        if (VOWELS.includes(grid[r][c])) hasVowel = true;
    if (!hasVowel) {
      const r = Math.floor(Math.random() * GRID);
      const c = Math.floor(Math.random() * GRID);
      grid[r][c] = VOWELS[Math.floor(Math.random() * VOWELS.length)];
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
      setStatus('按"开始"开始游戏（60秒）');
      setInstruction('输入相邻字母组成的单词，按回车提交。最少2个字母。');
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
      timeLeft = 60;
      isRunning = false;
      isPaused = false;
      if (timerInterval) clearInterval(timerInterval);
      gridOffsetX = (W - GRID * CELL) / 2;
      gridOffsetY = 100;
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
      if (len === 2) return 1;
      if (len === 3) return 2;
      if (len === 4) return 4;
      return 8;
    }

    function dfs(words, visited, r, c, curr) {
      if (r < 0 || r >= GRID || c < 0 || c >= GRID || visited[r][c]) return;
      curr += grid[r][c];
      if (curr.length >= 2 && !words.includes(curr) && !foundWords.includes(curr.toUpperCase())) words.push(curr);
      visited[r][c] = true;
      const dirs = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
      for (const [dr, dc] of dirs) dfs(words, visited, r+dr, c+dc, curr);
      visited[r][c] = false;
    }

    function findAllWords() {
      const result = [];
      for (let r = 0; r < GRID; r++)
        for (let c = 0; c < GRID; c++) {
          const visited = Array.from({length: GRID}, () => new Array(GRID).fill(false));
          dfs(result, visited, r, c, "");
        }
      return result;
    }

    function draw() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = COLORS.accent;
      ctx.font = "bold 18px Chakra Petch";
      ctx.textAlign = "left";
      ctx.fillText("Boggle V1 - 3×3", 20, 30);

      ctx.fillStyle = timeLeft <= 10 ? "#ef4444" : COLORS.muted;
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

          ctx.fillStyle = VOWELS.includes(grid[r][c]) ? COLORS.vowel : COLORS.letter;
          ctx.font = "bold 28px Chakra Petch";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(grid[r][c], x + cellSize / 2, y + cellSize / 2);
        }
      }

      ctx.fillStyle = COLORS.accent;
      ctx.font = "bold 22px Chakra Petch";
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(currentWord || "_", W / 2, gridOffsetY + GRID * cellSize + 45);

      drawWordList();
    }

    function drawWordList() {
      const lx = W - 280, ly = 70, lw = 260, lh = H - 140;
      ctx.fillStyle = COLORS.wordList;
      ctx.fillRect(lx, ly, lw, lh);
      ctx.strokeStyle = COLORS.gridLine;
      ctx.lineWidth = 1;
      ctx.strokeRect(lx, ly, lw, lh);

      ctx.fillStyle = COLORS.accent;
      ctx.font = "bold 14px Chakra Petch";
      ctx.textAlign = "left";
      ctx.fillText("已找到 (" + foundWords.length + ")", lx + 8, ly + 20);

      ctx.font = "13px Barlow";
      let yPos = ly + 40;
      const sorted = [...foundWords].sort((a, b) => b.length - a.length || a.localeCompare(b));
      for (let i = 0; i < Math.min(sorted.length, 30); i++) {
        const w = sorted[i];
        const s = wordScore(w.length);
        ctx.fillStyle = COLORS.found;
        ctx.fillText(w + " (" + s + ")", lx + 8, yPos);
        yPos += 18;
      }
      if (foundWords.length > 30) {
        ctx.fillStyle = COLORS.muted;
        ctx.fillText("+" + (foundWords.length - 30) + " 更多...", lx + 8, yPos);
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
      if (word.length < 2) {
        setStatus("单词太短！最少2个字母");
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

      const allWords = findAllWords();
      if (allWords.map(w => w.toUpperCase()).includes(word)) {
        foundWords.push(word);
        score += wordScore(word.length);
        setStatus("找到单词: " + word + " (+" + wordScore(word.length) + "分)");
      } else {
        setStatus("无效单词: " + word);
      }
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
      setStatus('游戏中 - 输入字母或点击格子组成单词，按回车提交');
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
      const best = parseInt(localStorage.getItem("best-boggle-v1") || "0");
      if (score > best) localStorage.setItem("best-boggle-v1", String(score));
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
      setStatus('按"开始"开始游戏（60秒）');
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
  global.BoggleArcade.createBoggleV1 = createGame;
})(window);
