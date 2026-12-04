/**
 * Bubble Pop V1 - Classic
 * 经典气泡消除：点击消除相同颜色的相邻气泡群
 */
(function createBubbleV1(global) {
  const COLORS = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#6c5ce7', '#a29bfe'];
  const BG_COLOR = '#1a1a2e';

  function createGame() {
    let canvas, ctx;
    let width, height;
    let bubbles, cols, rows, bubbleSize;
    let score, level, moves;
    let isRunning, isPaused;
    let setHud, setStatus;
    let animating;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      if(typeof handleClick==='function')canvas.addEventListener('click',handleClick);
      setHud = options.setHud;
      setStatus = options.setStatus;

      width = canvas.width;
      height = canvas.height;
      cols = 15;
      rows = 10;
      bubbleSize = Math.min(width / cols, height / rows);

      reset();
      setStatus('按"开始"开始游戏');
    }

    function reset() {
      bubbles = [];
      for (let r = 0; r < rows; r++) {
        bubbles[r] = [];
        for (let c = 0; c < cols; c++) {
          bubbles[r][c] = {
            color: Math.floor(Math.random() * COLORS.length),
            x: c * bubbleSize + bubbleSize / 2,
            y: r * bubbleSize + bubbleSize / 2,
            scale: 1,
            removing: false
          };
        }
      }
      score = 0;
      level = 1;
      moves = 0;
      isRunning = false;
      isPaused = false;
      animating = false;
      updateHud();
      draw();
    }

    function updateHud() {
      const best = parseInt(localStorage.getItem('best-bubble-v1') || '0');
      setHud({ score, lives: best, level, state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲' });
    }

    function draw() {
      ctx.fillStyle = BG_COLOR;
      ctx.fillRect(0, 0, width, height);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const b = bubbles[r][c];
          if (b && !b.removing) {
            const radius = (bubbleSize / 2 - 2) * b.scale;
            ctx.fillStyle = COLORS[b.color];
            ctx.beginPath();
            ctx.arc(b.x, b.y, radius, 0, Math.PI * 2);
            ctx.fill();
            
            // 高光
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            ctx.beginPath();
            ctx.arc(b.x - radius * 0.3, b.y - radius * 0.3, radius * 0.3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 分数
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px Chakra Petch';
      ctx.textAlign = 'left';
      ctx.fillText('分数: ' + score, 20, 30);
      ctx.fillText('步数: ' + moves, 20, 55);
    }

    function findGroup(r, c, color, visited) {
      if (r < 0 || r >= rows || c < 0 || c >= cols) return [];
      if (visited.has(`${r},${c}`)) return [];
      const b = bubbles[r][c];
      if (!b || b.removing || b.color !== color) return [];
      
      visited.add(`${r},${c}`);
      let group = [{ r, c }];
      group = group.concat(findGroup(r - 1, c, color, visited));
      group = group.concat(findGroup(r + 1, c, color, visited));
      group = group.concat(findGroup(r, c - 1, color, visited));
      group = group.concat(findGroup(r, c + 1, color, visited));
      return group;
    }

    function removeGroup(group) {
      if (group.length < 2) return false;
      
      animating = true;
      group.forEach(({ r, c }) => {
        bubbles[r][c].removing = true;
      });
      
      const points = group.length * (group.length - 1);
      score += points;
      moves++;
      
      // 动画
      let frame = 0;
      function animate() {
        frame++;
        group.forEach(({ r, c }) => {
          bubbles[r][c].scale = Math.max(0, 1 - frame / 10);
        });
        draw();
        if (frame < 10) {
          requestAnimationFrame(animate);
        } else {
          // 移除并下落
          group.forEach(({ r, c }) => {
            bubbles[r][c] = null;
          });
          applyGravity();
          animating = false;
          checkLevelComplete();
        }
      }
      animate();
      return true;
    }

    function applyGravity() {
      for (let c = 0; c < cols; c++) {
        let writeRow = rows - 1;
        for (let r = rows - 1; r >= 0; r--) {
          if (bubbles[r][c]) {
            if (r !== writeRow) {
              bubbles[writeRow][c] = bubbles[r][c];
              bubbles[r][c] = null;
              bubbles[writeRow][c].y = writeRow * bubbleSize + bubbleSize / 2;
            }
            writeRow--;
          }
        }
      }
      draw();
    }

    function checkLevelComplete() {
      let hasGroup = false;
      for (let r = 0; r < rows && !hasGroup; r++) {
        for (let c = 0; c < cols && !hasGroup; c++) {
          if (bubbles[r][c] && !bubbles[r][c].removing) {
            const group = findGroup(r, c, bubbles[r][c].color, new Set());
            if (group.length >= 2) hasGroup = true;
          }
        }
      }
      
      if (!hasGroup) {
        // 计算剩余惩罚
        let remaining = 0;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (bubbles[r][c]) remaining++;
          }
        }
        if (remaining === 0) {
          score += 1000; // 清空奖励
          level++;
          setStatus('恭喜过关！进入第 ' + level + ' 关');
          setTimeout(() => {
            reset();
            isRunning = true;
            updateHud();
          }, 1500);
        } else {
          score -= remaining * 10;
          setStatus('游戏结束！剩余 ' + remaining + ' 个气泡');
          gameOver();
        }
      }
      updateHud();
    }

    function handleClick(e) {
      if (!isRunning || isPaused || animating) return;
      
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (canvas.width / rect.width);
      const y = (e.clientY - rect.top) * (canvas.height / rect.height);
      
      const c = Math.floor(x / bubbleSize);
      const r = Math.floor(y / bubbleSize);
      
      if (r >= 0 && r < rows && c >= 0 && c < cols && bubbles[r][c]) {
        const color = bubbles[r][c].color;
        const group = findGroup(r, c, color, new Set());
        if (group.length >= 2) {
          removeGroup(group);
        }
      }
    }

    function gameOver() {
      isRunning = false;
      updateHud();
      const best = parseInt(localStorage.getItem('best-bubble-v1') || '0');
      if (score > best) {
        localStorage.setItem('best-bubble-v1', score);
      }
    }

    function start() {
      if (isRunning) return;
      isRunning = true;
      updateHud();
      setStatus('点击消除相邻的同色气泡（至少2个）');
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      setStatus(isPaused ? '已暂停' : '点击消除相邻的同色气泡');
      updateHud();
    }

    function restart() {
      reset();
      setStatus('按"开始"开始游戏');
    }

    function destroy() {
      canvas.removeEventListener('click', handleClick);
    }

    return { mount, start, togglePause, restart, destroy };
  }

  global.BubbleArcade = global.BubbleArcade || {};
  global.BubbleArcade.createBubbleV1 = createGame;
})(window);
