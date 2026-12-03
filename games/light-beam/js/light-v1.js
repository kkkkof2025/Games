/**
 * Light Beam V1 - Mirror Reflection
 * 光线反射：通过放置镜子反射光线到达目标
 */
(function createLightV1(global) {
  const COLORS = {
    bg: '#0a0f1a',
    grid: '#1a2535',
    wall: '#2d3f55',
    mirror: '#4fc3f7',
    mirrorActive: '#29b6f6',
    laser: '#ff1744',
    laserGlow: 'rgba(255, 23, 68, 0.4)',
    target: '#4caf50',
    targetHit: '#8bc34a',
    text: '#e2e8f0',
    obstacle: '#37474f'
  };

  const CELL_SIZE = 40;

  function createGame() {
    let canvas, ctx;
    let width, height, cols, rows;
    let grid, mirrors, laser, targets;
    let score, level, isRunning, isPaused;
    let setHud, setStatus;
    let selectedMirror, gameLoop;
    let laserPath;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;

      width = canvas.width;
      height = canvas.height;
      cols = Math.floor(width / CELL_SIZE);
      rows = Math.floor(height / CELL_SIZE);

      reset();
      draw();
      setStatus('点击镜子旋转角度，让光线到达绿色目标');
    }

    function reset() {
      score = 0;
      level = 1;
      isRunning = false;
      isPaused = false;
      selectedMirror = null;
      loadLevel(level);
      updateHud();
    }

    function loadLevel(lvl) {
      // 初始化网格
      grid = [];
      for (let y = 0; y < rows; y++) {
        grid[y] = [];
        for (let x = 0; x < cols; x++) {
          grid[y][x] = { type: 'empty' };
        }
      }

      // 根据关卡设置
      mirrors = [];
      targets = [];

      if (lvl === 1) {
        // 简单关卡：一个镜子
        laser = { x: 0, y: Math.floor(rows / 2), dir: 'right' };
        targets.push({ x: cols - 1, y: Math.floor(rows / 2) - 2, hit: false });
        mirrors.push({ x: Math.floor(cols / 2), y: Math.floor(rows / 2), angle: 135 });
      } else if (lvl === 2) {
        // 两个镜子
        laser = { x: 0, y: 2, dir: 'right' };
        targets.push({ x: cols - 1, y: rows - 3, hit: false });
        mirrors.push({ x: 5, y: 2, angle: 135 });
        mirrors.push({ x: 5, y: rows - 4, angle: 45 });
      } else if (lvl === 3) {
        // 三个镜子
        laser = { x: 2, y: 0, dir: 'down' };
        targets.push({ x: cols - 2, y: rows - 1, hit: false });
        mirrors.push({ x: 2, y: 5, angle: 45 });
        mirrors.push({ x: cols - 4, y: 5, angle: 135 });
        mirrors.push({ x: cols - 4, y: rows - 3, angle: 45 });
      } else {
        // 随机生成关卡
        generateRandomLevel(lvl);
      }

      calculateLaserPath();
    }

    function generateRandomLevel(lvl) {
      const mirrorCount = Math.min(2 + Math.floor(lvl / 2), 6);
      
      // 随机激光起点
      const side = Math.floor(Math.random() * 4);
      if (side === 0) {
        laser = { x: 0, y: 2 + Math.floor(Math.random() * (rows - 4)), dir: 'right' };
      } else if (side === 1) {
        laser = { x: cols - 1, y: 2 + Math.floor(Math.random() * (rows - 4)), dir: 'left' };
      } else if (side === 2) {
        laser = { x: 2 + Math.floor(Math.random() * (cols - 4)), y: 0, dir: 'down' };
      } else {
        laser = { x: 2 + Math.floor(Math.random() * (cols - 4)), y: rows - 1, dir: 'up' };
      }

      // 随机目标
      let tx, ty;
      do {
        tx = 2 + Math.floor(Math.random() * (cols - 4));
        ty = 2 + Math.floor(Math.random() * (rows - 4));
      } while (Math.abs(tx - laser.x) < 3 && Math.abs(ty - laser.y) < 3);
      targets.push({ x: tx, y: ty, hit: false });

      // 随机镜子
      for (let i = 0; i < mirrorCount; i++) {
        let mx, my;
        let attempts = 0;
        do {
          mx = 2 + Math.floor(Math.random() * (cols - 4));
          my = 2 + Math.floor(Math.random() * (rows - 4));
          attempts++;
        } while (
          attempts < 50 &&
          (mirrors.some(m => m.x === mx && m.y === my) ||
           (mx === tx && my === ty) ||
           (mx === laser.x && my === laser.y))
        );
        
        if (attempts < 50) {
          mirrors.push({ x: mx, y: my, angle: 45 + Math.floor(Math.random() * 4) * 45 });
        }
      }
    }

    function calculateLaserPath() {
      laserPath = [];
      let x = laser.x;
      let y = laser.y;
      let dir = laser.dir;
      let steps = 0;
      const maxSteps = cols * rows * 2;

      while (steps < maxSteps) {
        laserPath.push({ x, y, dir });

        // 检查是否到达目标
        for (const target of targets) {
          if (target.x === x && target.y === y) {
            target.hit = true;
          }
        }

        // 检查是否碰到镜子
        const mirror = mirrors.find(m => m.x === x && m.y === y);
        if (mirror) {
          dir = reflect(dir, mirror.angle);
        }

        // 移动
        if (dir === 'right') x++;
        else if (dir === 'left') x--;
        else if (dir === 'down') y++;
        else if (dir === 'up') y--;

        // 检查边界
        if (x < 0 || x >= cols || y < 0 || y >= rows) break;

        steps++;
      }
    }

    function reflect(dir, mirrorAngle) {
      // 镜子反射逻辑
      // 45度镜子：right<->down, left<->up
      // 135度镜子：right<->up, left<->down
      // 225度镜子：同45度
      // 315度镜子：同135度
      
      const normalizedAngle = mirrorAngle % 180;
      
      if (normalizedAngle === 45) {
        if (dir === 'right') return 'down';
        if (dir === 'left') return 'up';
        if (dir === 'down') return 'right';
        if (dir === 'up') return 'left';
      } else if (normalizedAngle === 135) {
        if (dir === 'right') return 'up';
        if (dir === 'left') return 'down';
        if (dir === 'down') return 'left';
        if (dir === 'up') return 'right';
      } else if (normalizedAngle === 90) {
        // 垂直镜子：right<->left
        if (dir === 'right') return 'left';
        if (dir === 'left') return 'right';
        return dir;
      } else if (normalizedAngle === 0) {
        // 水平镜子：up<->down
        if (dir === 'up') return 'down';
        if (dir === 'down') return 'up';
        return dir;
      }
      
      return dir;
    }

    function updateHud() {
      const allHit = targets.every(t => t.hit);
      setHud({ 
        score, 
        level, 
        state: isRunning ? (isPaused ? '暂停' : (allHit ? '完成!' : '游戏中')) : '空闲' 
      });
    }

    function draw() {
      // 背景
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 网格
      ctx.strokeStyle = COLORS.grid;
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= cols; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL_SIZE, 0);
        ctx.lineTo(x * CELL_SIZE, height);
        ctx.stroke();
      }
      for (let y = 0; y <= rows; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL_SIZE);
        ctx.lineTo(width, y * CELL_SIZE);
        ctx.stroke();
      }

      // 目标
      for (const target of targets) {
        ctx.fillStyle = target.hit ? COLORS.targetHit : COLORS.target;
        ctx.beginPath();
        ctx.arc(
          target.x * CELL_SIZE + CELL_SIZE / 2,
          target.y * CELL_SIZE + CELL_SIZE / 2,
          CELL_SIZE / 3,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      // 镜子
      for (const mirror of mirrors) {
        const cx = mirror.x * CELL_SIZE + CELL_SIZE / 2;
        const cy = mirror.y * CELL_SIZE + CELL_SIZE / 2;
        const len = CELL_SIZE * 0.4;
        const rad = (mirror.angle * Math.PI) / 180;

        ctx.strokeStyle = mirror === selectedMirror ? COLORS.mirrorActive : COLORS.mirror;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(rad) * len, cy - Math.sin(rad) * len);
        ctx.lineTo(cx + Math.cos(rad) * len, cy + Math.sin(rad) * len);
        ctx.stroke();
      }

      // 激光路径
      if (laserPath.length > 1) {
        ctx.strokeStyle = COLORS.laser;
        ctx.lineWidth = 3;
        ctx.shadowColor = COLORS.laserGlow;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(
          laserPath[0].x * CELL_SIZE + CELL_SIZE / 2,
          laserPath[0].y * CELL_SIZE + CELL_SIZE / 2
        );
        for (let i = 1; i < laserPath.length; i++) {
          ctx.lineTo(
            laserPath[i].x * CELL_SIZE + CELL_SIZE / 2,
            laserPath[i].y * CELL_SIZE + CELL_SIZE / 2
          );
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // 激光发射器
      const laserX = laser.x * CELL_SIZE + CELL_SIZE / 2;
      const laserY = laser.y * CELL_SIZE + CELL_SIZE / 2;
      ctx.fillStyle = COLORS.laser;
      ctx.beginPath();
      ctx.arc(laserX, laserY, CELL_SIZE / 4, 0, Math.PI * 2);
      ctx.fill();
    }

    function handleClick(e) {
      if (!isRunning || isPaused) return;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = Math.floor((e.clientX - rect.left) * scaleX / CELL_SIZE);
      const y = Math.floor((e.clientY - rect.top) * scaleY / CELL_SIZE);

      // 检查是否点击了镜子
      const mirror = mirrors.find(m => m.x === x && m.y === y);
      if (mirror) {
        mirror.angle = (mirror.angle + 45) % 360;
        selectedMirror = mirror;
        
        // 重置目标状态
        for (const target of targets) {
          target.hit = false;
        }
        
        calculateLaserPath();
        draw();
        
        // 检查是否所有目标都被击中
        if (targets.every(t => t.hit)) {
          score += level * 100;
          level++;
          setTimeout(() => {
            loadLevel(level);
            draw();
            setStatus('关卡 ' + level + ' - 让光线到达目标');
          }, 1000);
        }
        
        updateHud();
      }
    }

    function start() {
      if (isRunning) return;
      isRunning = true;
      updateHud();
      setStatus('点击镜子旋转角度');
      canvas.addEventListener('click', handleClick);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      setStatus(isPaused ? '已暂停' : '点击镜子旋转角度');
      updateHud();
    }

    function restart() {
      reset();
      draw();
      setStatus('点击镜子旋转角度，让光线到达绿色目标');
    }

    function destroy() {
      canvas.removeEventListener('click', handleClick);
    }

    return {
      mount,
      start,
      togglePause,
      restart,
      destroy
    };
  }

  global.LightBeamArcade = global.LightBeamArcade || {};
  global.LightBeamArcade.createLightV1 = createGame;
})(window);
