/**
 * Pixel Ecology V2 - Disaster Mode
 * 灾难模式：相同机制但每20秒随机灾难，生存180秒，1.5倍分数
 */
(function createEcologyV2(global) {
  const COLS = 20;
  const ROWS = 12;
  const CELL_SIZE = 48;
  const TICK_MS = 500;
  const SURVIVAL_TIME = 180000; // 180 seconds
  const DISASTER_INTERVAL = 20000; // 20 seconds
  const SCORE_MULTIPLIER = 1.5;

  const COLORS = {
    bg: '#1a2e1a',
    grid: '#2d4a2d',
    grass: '#22c55e',
    rabbit: '#ffffff',
    fox: '#ef4444',
    text: '#e2e8f0',
    disaster: '#ff6b6b'
  };

  const CellType = {
    EMPTY: 0,
    GRASS: 1,
    RABBIT: 2,
    FOX: 3
  };

  const DisasterType = {
    DROUGHT: 'drought',
    PLAGUE: 'plague',
    FLOOD: 'flood'
  };

  function createGame() {
    let canvas, ctx;
    let grid, nextGrid;
    let score, startTime, elapsedTime;
    let gameLoop, isRunning, isPaused;
    let setHud, setStatus, setInstruction;
    let mouseX, mouseY, selectedType;
    let rabbitFeedCount, foxFeedCount;
    let rabbitReproduceTimer, foxReproduceTimer;
    let lastDisasterTime, currentDisaster;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;
      setInstruction = options.setInstruction;

      canvas.width = COLS * CELL_SIZE;
      canvas.height = ROWS * CELL_SIZE;

      mouseX = -1;
      mouseY = -1;
      selectedType = CellType.GRASS;

      canvas.addEventListener('mousemove', handleMouseMove);
      canvas.addEventListener('click', handleClick);
      canvas.addEventListener('contextmenu', handleRightClick);

      reset();
      draw();
      setStatus('点击网格放置生物，按"开始"在灾难中生存180秒');
      setInstruction('左键循环：草→兔→狐→清除 | 右键：移除 | 每20秒随机灾难！');
    }

    function reset() {
      grid = Array(ROWS).fill(0).map(() => Array(COLS).fill(CellType.EMPTY));
      nextGrid = Array(ROWS).fill(0).map(() => Array(COLS).fill(CellType.EMPTY));
      score = 0;
      elapsedTime = 0;
      lastDisasterTime = 0;
      currentDisaster = null;
      isRunning = false;
      isPaused = false;
      rabbitFeedCount = {};
      foxFeedCount = {};
      rabbitReproduceTimer = {};
      foxReproduceTimer = {};
      updateHud();
    }

    function getCount(type) {
      let count = 0;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (grid[r][c] === type) count++;
        }
      }
      return count;
    }

    function updateHud() {
      const grass = getCount(CellType.GRASS);
      const rabbit = getCount(CellType.RABBIT);
      const fox = getCount(CellType.FOX);
      const baseScore = (grass + rabbit + fox) * Math.floor(elapsedTime / 1000);
      score = Math.floor(baseScore * SCORE_MULTIPLIER);
      setHud({
        score: Math.floor(score),
        grass: grass,
        rabbit: rabbit,
        fox: fox
      });
    }

    function draw() {
      // 背景
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 灾难警告
      if (currentDisaster) {
        ctx.fillStyle = COLORS.disaster;
        ctx.font = 'bold 24px Chakra Petch, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(getDisasterText(currentDisaster), canvas.width / 2, 30);
        ctx.textAlign = 'left';
      }

      // 网格
      ctx.strokeStyle = COLORS.grid;
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL_SIZE, 0);
        ctx.lineTo(x * CELL_SIZE, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL_SIZE);
        ctx.lineTo(canvas.width, y * CELL_SIZE);
        ctx.stroke();
      }

      // 绘制细胞
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = grid[r][c];
          if (cell === CellType.EMPTY) continue;

          const x = c * CELL_SIZE;
          const y = r * CELL_SIZE;

          switch (cell) {
            case CellType.GRASS:
              ctx.fillStyle = COLORS.grass;
              ctx.fillRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);
              break;
            case CellType.RABBIT:
              ctx.fillStyle = COLORS.rabbit;
              ctx.beginPath();
              ctx.arc(x + CELL_SIZE / 2, y + CELL_SIZE / 2, CELL_SIZE / 3, 0, Math.PI * 2);
              ctx.fill();
              break;
            case CellType.FOX:
              ctx.fillStyle = COLORS.fox;
              ctx.beginPath();
              ctx.moveTo(x + CELL_SIZE / 2, y + 4);
              ctx.lineTo(x + CELL_SIZE - 4, y + CELL_SIZE - 4);
              ctx.lineTo(x + 4, y + CELL_SIZE - 4);
              ctx.closePath();
              ctx.fill();
              break;
          }
        }
      }

      // 绘制鼠标悬停提示
      if (mouseX >= 0 && mouseY >= 0 && !isRunning) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(mouseX * CELL_SIZE, mouseY * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      }
    }

    function getDisasterText(disaster) {
      switch (disaster) {
        case DisasterType.DROUGHT: return '☀ 干旱！40%的草死亡';
        case DisasterType.PLAGUE: return '☣ 瘟疫！30%的生物死亡';
        case DisasterType.FLOOD: return '🌊 洪水！所有生物随机位移';
        default: return '';
      }
    }

    function triggerDisaster() {
      const disasters = [DisasterType.DROUGHT, DisasterType.PLAGUE, DisasterType.FLOOD];
      const disaster = disasters[Math.floor(Math.random() * disasters.length)];
      currentDisaster = disaster;

      setTimeout(() => {
        currentDisaster = null;
      }, 3000);

      switch (disaster) {
        case DisasterType.DROUGHT:
          // 40% 草死亡
          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              if (grid[r][c] === CellType.GRASS && Math.random() < 0.4) {
                grid[r][c] = CellType.EMPTY;
              }
            }
          }
          break;

        case DisasterType.PLAGUE:
          // 30% 随机物种死亡
          const allCreatures = [];
          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              if (grid[r][c] !== CellType.EMPTY) {
                allCreatures.push([r, c]);
              }
            }
          }
          const killCount = Math.floor(allCreatures.length * 0.3);
          for (let i = 0; i < killCount; i++) {
            if (allCreatures.length === 0) break;
            const idx = Math.floor(Math.random() * allCreatures.length);
            const [r, c] = allCreatures.splice(idx, 1)[0];
            grid[r][c] = CellType.EMPTY;
          }
          break;

        case DisasterType.FLOOD:
          // 所有生物随机移动1格
          const creatures = [];
          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              if (grid[r][c] !== CellType.EMPTY) {
                creatures.push({ type: grid[r][c], row: r, col: c });
                grid[r][c] = CellType.EMPTY;
              }
            }
          }
          for (const creature of creatures) {
            let newR, newC;
            let attempts = 0;
            do {
              const dr = Math.floor(Math.random() * 3) - 1;
              const dc = Math.floor(Math.random() * 3) - 1;
              newR = creature.row + dr;
              newC = creature.col + dc;
              attempts++;
              if (attempts > 50) {
                newR = creature.row;
                newC = creature.col;
                break;
              }
            } while (
              newR < 0 || newR >= ROWS || 
              newC < 0 || newC >= COLS || 
              grid[newR][newC] !== CellType.EMPTY
            );
            grid[newR][newC] = creature.type;
          }
          break;
      }

      draw();
    }

    function tick() {
      // 检查灾难
      if (elapsedTime - lastDisasterTime >= DISASTER_INTERVAL) {
        triggerDisaster();
        lastDisasterTime = elapsedTime;
      }

      // 复制当前网格
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          nextGrid[r][c] = grid[r][c];
        }
      }

      // 草生长：每个草有概率在相邻空格生长
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (grid[r][c] === CellType.GRASS) {
            const neighbors = getEmptyNeighbors(r, c);
            if (neighbors.length > 0 && Math.random() < 0.3) {
              const idx = Math.floor(Math.random() * neighbors.length);
              const [nr, nc] = neighbors[idx];
              nextGrid[nr][nc] = CellType.GRASS;
            }
          }
        }
      }

      // 兔子：吃相邻草，3tick后繁殖
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (grid[r][c] === CellType.RABBIT) {
            const key = r + ',' + c;
            
            // 吃草
            const grassNeighbors = getNeighborsOfType(r, c, CellType.GRASS);
            if (grassNeighbors.length > 0) {
              const [nr, nc] = grassNeighbors[Math.floor(Math.random() * grassNeighbors.length)];
              nextGrid[nr][nc] = CellType.EMPTY;
              rabbitFeedCount[key] = (rabbitFeedCount[key] || 0) + 1;
            }

            // 繁殖计时
            rabbitReproduceTimer[key] = (rabbitReproduceTimer[key] || 0) + 1;
            if (rabbitReproduceTimer[key] >= 3 && rabbitFeedCount[key] >= 1) {
              const emptyNeighbors = getEmptyNeighbors(r, c);
              if (emptyNeighbors.length > 0) {
                const idx = Math.floor(Math.random() * emptyNeighbors.length);
                const [nr, nc] = emptyNeighbors[idx];
                nextGrid[nr][nc] = CellType.RABBIT;
                rabbitReproduceTimer[key] = 0;
                rabbitFeedCount[key] = 0;
              }
            }
          }
        }
      }

      // 狐狸：吃相邻兔子，4tick后繁殖
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (grid[r][c] === CellType.FOX) {
            const key = r + ',' + c;
            
            // 吃兔子
            const rabbitNeighbors = getNeighborsOfType(r, c, CellType.RABBIT);
            if (rabbitNeighbors.length > 0) {
              const [nr, nc] = rabbitNeighbors[Math.floor(Math.random() * rabbitNeighbors.length)];
              nextGrid[nr][nc] = CellType.EMPTY;
              foxFeedCount[key] = (foxFeedCount[key] || 0) + 1;
            }

            // 繁殖计时
            foxReproduceTimer[key] = (foxReproduceTimer[key] || 0) + 1;
            if (foxReproduceTimer[key] >= 4 && foxFeedCount[key] >= 1) {
              const emptyNeighbors = getEmptyNeighbors(r, c);
              if (emptyNeighbors.length > 0) {
                const idx = Math.floor(Math.random() * emptyNeighbors.length);
                const [nr, nc] = emptyNeighbors[idx];
                nextGrid[nr][nc] = CellType.FOX;
                foxReproduceTimer[key] = 0;
                foxFeedCount[key] = 0;
              }
            }
          }
        }
      }

      // 交换网格
      const temp = grid;
      grid = nextGrid;
      nextGrid = temp;

      // 检查灭绝
      const grass = getCount(CellType.GRASS);
      const rabbit = getCount(CellType.RABBIT);
      const fox = getCount(CellType.FOX);

      if (grass === 0 || rabbit === 0 || fox === 0) {
        gameOver('物种灭绝！');
        return;
      }

      // 更新时间
      elapsedTime += TICK_MS;
      if (elapsedTime >= SURVIVAL_TIME) {
        victory();
        return;
      }

      updateHud();
      draw();
    }

    function getEmptyNeighbors(row, col) {
      const neighbors = [];
      const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (const [dr, dc] of dirs) {
        const nr = row + dr;
        const nc = col + dc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && grid[nr][nc] === CellType.EMPTY) {
          neighbors.push([nr, nc]);
        }
      }
      return neighbors;
    }

    function getNeighborsOfType(row, col, type) {
      const neighbors = [];
      const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (const [dr, dc] of dirs) {
        const nr = row + dr;
        const nc = col + dc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && grid[nr][nc] === type) {
          neighbors.push([nr, nc]);
        }
      }
      return neighbors;
    }

    function gameOver(reason) {
      isRunning = false;
      clearInterval(gameLoop);
      setStatus('游戏结束！' + reason + ' 得分：' + Math.floor(score));
      updateHud();
      
      const best = localStorage.getItem('best-pixel-ecology') || 0;
      if (score > best) {
        localStorage.setItem('best-pixel-ecology', Math.floor(score));
        setStatus('新纪录！' + reason + ' 得分：' + Math.floor(score));
      }
    }

    function victory() {
      isRunning = false;
      clearInterval(gameLoop);
      const grass = getCount(CellType.GRASS);
      const rabbit = getCount(CellType.RABBIT);
      const fox = getCount(CellType.FOX);
      score = Math.floor((grass + rabbit + fox) * 180 * SCORE_MULTIPLIER);
      setStatus('胜利！成功在灾难中生存180秒！得分：' + Math.floor(score));
      updateHud();
      
      const best = localStorage.getItem('best-pixel-ecology') || 0;
      if (score > best) {
        localStorage.setItem('best-pixel-ecology', Math.floor(score));
        setStatus('新纪录！胜利！得分：' + Math.floor(score));
      }
    }

    function start() {
      if (isRunning) return;
      
      const grass = getCount(CellType.GRASS);
      const rabbit = getCount(CellType.RABBIT);
      const fox = getCount(CellType.FOX);
      
      if (grass === 0 || rabbit === 0 || fox === 0) {
        setStatus('请至少放置每种生物各一个');
        return;
      }
      
      isRunning = true;
      elapsedTime = 0;
      lastDisasterTime = 0;
      updateHud();
      setStatus('游戏中 - 灾难即将来临！');
      gameLoop = setInterval(tick, TICK_MS);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      if (isPaused) {
        clearInterval(gameLoop);
        setStatus('已暂停');
      } else {
        gameLoop = setInterval(tick, TICK_MS);
        setStatus('游戏中 - 灾难即将来临！');
      }
      updateHud();
    }

    function restart() {
      clearInterval(gameLoop);
      reset();
      draw();
      setStatus('点击网格放置生物，按"开始"在灾难中生存180秒');
    }

    function destroy() {
      clearInterval(gameLoop);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('click', handleClick);
      canvas.removeEventListener('contextmenu', handleRightClick);
    }

    function handleMouseMove(e) {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      mouseX = Math.floor(x / CELL_SIZE);
      mouseY = Math.floor(y / CELL_SIZE);
      if (!isRunning) draw();
    }

    function handleClick(e) {
      if (isRunning) return;
      e.preventDefault();
      
      if (mouseX >= 0 && mouseX < COLS && mouseY >= 0 && mouseY < ROWS) {
        switch (selectedType) {
          case CellType.GRASS:
            grid[mouseY][mouseX] = CellType.GRASS;
            selectedType = CellType.RABBIT;
            break;
          case CellType.RABBIT:
            grid[mouseY][mouseX] = CellType.RABBIT;
            selectedType = CellType.FOX;
            break;
          case CellType.FOX:
            grid[mouseY][mouseX] = CellType.FOX;
            selectedType = CellType.EMPTY;
            break;
          case CellType.EMPTY:
            grid[mouseY][mouseX] = CellType.EMPTY;
            selectedType = CellType.GRASS;
            break;
        }
        updateHud();
        draw();
      }
    }

    function handleRightClick(e) {
      if (isRunning) return;
      e.preventDefault();
      
      if (mouseX >= 0 && mouseX < COLS && mouseY >= 0 && mouseY < ROWS) {
        grid[mouseY][mouseX] = CellType.EMPTY;
        updateHud();
        draw();
      }
    }

    return {
      mount,
      start,
      togglePause,
      restart,
      destroy
    };
  }

  global.PixelEcologyArcade = global.PixelEcologyArcade || {};
  global.PixelEcologyArcade.createEcologyV2 = createGame;
})(window);
