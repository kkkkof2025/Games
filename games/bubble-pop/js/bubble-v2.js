/**
 * Bubble Pop V2 - Chain Reaction
 * 连锁反应模式：特殊气泡，连锁爆炸
 */
(function createBubbleV2(global) {
  const COLORS = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#6c5ce7', '#a29bfe'];
  const BG_COLOR = '#0f0f1a';

  function createGame() {
    let canvas, ctx;
    let width, height;
    let bubbles, cols, rows, bubbleSize;
    let score, level, combo;
    let isRunning, isPaused;
    let setHud, setStatus;
    let animating, particles;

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
      particles = [];

      reset();
      setStatus('按"开始"开始游戏');
    }

    function reset() {
      bubbles = [];
      for (let r = 0; r < rows; r++) {
        bubbles[r] = [];
        for (let c = 0; c < cols; c++) {
          const rand = Math.random();
          let type = 'normal';
          if (rand > 0.95) type = 'bomb';
          else if (rand > 0.9) type = 'rainbow';
          
          bubbles[r][c] = {
            color: Math.floor(Math.random() * COLORS.length),
            x: c * bubbleSize + bubbleSize / 2,
            y: r * bubbleSize + bubbleSize / 2,
            scale: 1,
            removing: false,
            type
          };
        }
      }
      score = 0;
      level = 1;
      combo = 0;
      isRunning = false;
      isPaused = false;
      animating = false;
      particles = [];
      updateHud();
      draw();
    }

    function updateHud() {
      const best = parseInt(localStorage.getItem('best-bubble-v2') || '0');
      setHud({ score, lives: best, level, state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲' });
    }

    function addParticles(x, y, color) {
      for (let i = 0; i < 10; i++) {
        particles.push({
          x, y,
          vx: (Math.random() - 0.5) * 10,
          vy: (Math.random() - 0.5) * 10,
          life: 30,
          color,
          size: Math.random() * 6 + 2
        });
      }
    }

    function draw() {
      ctx.fillStyle = BG_COLOR;
      ctx.fillRect(0, 0, width, height);

      // 气泡
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const b = bubbles[r][c];
          if (b && !b.removing) {
            const radius = (bubbleSize / 2 - 2) * b.scale;
            
            // 彩虹气泡
            if (b.type === 'rainbow') {
              const gradient = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, radius);
              gradient.addColorStop(0, '#ffffff');
              gradient.addColorStop(0.5, '#ff00ff');
              gradient.addColorStop(1, '#00ffff');
              ctx.fillStyle = gradient;
            } else if (b.type === 'bomb') {
              ctx.fillStyle = '#1a1a1a';
            } else {
              ctx.fillStyle = COLORS[b.color];
            }
            
            ctx.beginPath();
            ctx.arc(b.x, b.y, radius, 0, Math.PI * 2);
            ctx.fill();
            
            // 炸弹标记
            if (b.type === 'bomb') {
              ctx.fillStyle = '#ff0000';
              ctx.font = 'bold ' + (radius) + 'px Arial';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('💣', b.x, b.y);
            }
            
            // 高光
            if (b.type !== 'bomb') {
              ctx.fillStyle = 'rgba(255,255,255,0.3)';
              ctx.beginPath();
              ctx.arc(b.x - radius * 0.3, b.y - radius * 0.3, radius * 0.25, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // 粒子
      particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / 30;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // UI
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px Chakra Petch';
      ctx.textAlign = 'left';
      ctx.fillText('分数: ' + score, 20, 30);
      if (combo > 1) {
        ctx.fillStyle = '#ffff00';
        ctx.fillText('连击: x' + combo, 150, 30);
      }
    }

    function findGroup(r, c, color, visited, includeRainbow = false) {
      if (r < 0 || r >= rows || c < 0 || c >= cols) return [];
      if (visited.has(`${r},${c}`)) return [];
      const b = bubbles[r][c];
      if (!b || b.removing) return [];
      
      // 彩虹气泡匹配任何颜色
      if (b.type === 'rainbow' && includeRainbow) {
        visited.add(`${r},${c}`);
        let group = [{ r, c }];
        group = group.concat(findGroup(r - 1, c, color, visited, true));
        group = group.concat(findGroup(r + 1, c, color, visited, true));
        group = group.concat(findGroup(r, c - 1, color, visited, true));
        group = group.concat(findGroup(r, c + 1, color, visited, true));
        return group;
      }
      
      if (b.color !== color) return [];
      
      visited.add(`${r},${c}`);
      let group = [{ r, c }];
      group = group.concat(findGroup(r - 1, c, color, visited, true));
      group = group.concat(findGroup(r + 1, c, color, visited, true));
      group = group.concat(findGroup(r, c - 1, color, visited, true));
      group = group.concat(findGroup(r, c + 1, color, visited, true));
      return group;
    }

    function explodeBomb(r, c) {
      const affected = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && bubbles[nr][nc]) {
            affected.push({ r: nr, c: nc });
          }
        }
      }
      return affected;
    }

    function removeGroup(group) {
      if (group.length < 2) return false;
      
      animating = true;
      combo++;
      
      // 检查炸弹
      const bombs = group.filter(({ r, c }) => bubbles[r][c].type === 'bomb');
      if (bombs.length > 0) {
        bombs.forEach(({ r, c }) => {
          const affected = explodeBomb(r, c);
          affected.forEach(pos => {
            if (!group.some(g => g.r === pos.r && g.c === pos.c)) {
              group.push(pos);
            }
          });
        });
      }
      
      group.forEach(({ r, c }) => {
        if (bubbles[r][c]) {
          addParticles(bubbles[r][c].x, bubbles[r][c].y, 
            bubbles[r][c].type === 'rainbow' ? '#ffffff' : COLORS[bubbles[r][c].color]);
          bubbles[r][c].removing = true;
        }
      });
      
      const points = group.length * (group.length - 1) * combo;
      score += points;
      
      let frame = 0;
      function animate() {
        frame++;
        group.forEach(({ r, c }) => {
          if (bubbles[r][c]) bubbles[r][c].scale = Math.max(0, 1 - frame / 8);
        });
        
        // 更新粒子
        particles.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.3;
          p.life--;
        });
        particles = particles.filter(p => p.life > 0);
        
        draw();
        if (frame < 8) {
          requestAnimationFrame(animate);
        } else {
          group.forEach(({ r, c }) => {
            bubbles[r][c] = null;
          });
          applyGravity();
          animating = false;
          setTimeout(() => {
            combo = 0;
            checkLevelComplete();
          }, 300);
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
            const group = findGroup(r, c, bubbles[r][c].color, new Set(), true);
            if (group.length >= 2) hasGroup = true;
          }
        }
      }
      
      if (!hasGroup) {
        let remaining = 0;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (bubbles[r][c]) remaining++;
          }
        }
        if (remaining === 0) {
          score += 1000;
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
        const group = findGroup(r, c, color, new Set(), true);
        if (group.length >= 2) {
          removeGroup(group);
        }
      }
    }

    function gameOver() {
      isRunning = false;
      updateHud();
      const best = parseInt(localStorage.getItem('best-bubble-v2') || '0');
      if (score > best) {
        localStorage.setItem('best-bubble-v2', score);
      }
    }

    function start() {
      if (isRunning) return;
      isRunning = true;
      updateHud();
      setStatus('点击消除相邻气泡 | 💣炸弹 | 🌈彩虹匹配任意色');
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      setStatus(isPaused ? '已暂停' : '点击消除相邻气泡');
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
  global.BubbleArcade.createBubbleV2 = createGame;
})(window);
