/**
 * Light Beam V2 - Prism Split
 * 棱镜分光：使用棱镜将光线分成多色光束
 */
(function createLightV2(global) {
  const COLORS = {
    bg: '#0a0f1a',
    grid: '#1a2535',
    mirror: '#4fc3f7',
    prism: '#e0e0e0',
    laser: '#ff1744',
    red: '#f44336',
    green: '#4caf50',
    blue: '#2196f3',
    target: '#ffeb3b',
    targetHit: '#76ff03',
    text: '#e2e8f0'
  };

  const CELL_SIZE = 40;
  const BEAM_COLORS = ['red', 'green', 'blue'];

  function createGame() {
    let canvas, ctx;
    let width, height, cols, rows;
    let mirrors, prisms, laser, targets;
    let score, level, isRunning, isPaused;
    let setHud, setStatus;
    let selectedElement, beams;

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
      setStatus('V2: 使用棱镜分光，匹配彩色目标');
    }

    function reset() {
      score = 0;
      level = 1;
      isRunning = false;
      isPaused = false;
      selectedElement = null;
      loadLevel(level);
      updateHud();
    }

    function loadLevel(lvl) {
      mirrors = [];
      prisms = [];
      targets = [];
      beams = [];

      if (lvl === 1) {
        // 简单：一个棱镜，三个目标
        laser = { x: 0, y: Math.floor(rows / 2), dir: 'right', color: 'white' };
        prisms.push({ x: 4, y: Math.floor(rows / 2) });
        targets.push({ x: cols - 2, y: Math.floor(rows / 2) - 3, color: 'red', hit: false });
        targets.push({ x: cols - 2, y: Math.floor(rows / 2), color: 'green', hit: false });
        targets.push({ x: cols - 2, y: Math.floor(rows / 2) + 3, color: 'blue', hit: false });
        mirrors.push({ x: 8, y: Math.floor(rows / 2) - 3, angle: 135 });
        mirrors.push({ x: 8, y: Math.floor(rows / 2) + 3, angle: 45 });
      } else if (lvl === 2) {
        // 两个棱镜
        laser = { x: 2, y: 2, dir: 'right', color: 'white' };
        prisms.push({ x: 5, y: 2 });
        prisms.push({ x: 10, y: 5 });
        targets.push({ x: cols - 2, y: 1, color: 'red', hit: false });
        targets.push({ x: cols - 2, y: 5, color: 'green', hit: false });
        targets.push({ x: cols - 2, y: 9, color: 'blue', hit: false });
        mirrors.push({ x: 7, y: 1, angle: 135 });
        mirrors.push({ x: 7, y: 5, angle: 90 });
        mirrors.push({ x: 12, y: 5, angle: 45 });
      } else {
        generateRandomLevel(lvl);
      }

      calculateBeams();
    }

    function generateRandomLevel(lvl) {
      const prismCount = Math.min(1 + Math.floor(lvl / 3), 3);
      const mirrorCount = Math.min(2 + lvl, 8);

      laser = { x: 0, y: Math.floor(rows / 2), dir: 'right', color: 'white' };

      // 添加棱镜
      for (let i = 0; i < prismCount; i++) {
        prisms.push({ 
          x: 3 + i * 5 + Math.floor(Math.random() * 3), 
          y: Math.floor(rows / 2) + Math.floor(Math.random() * 4) - 2 
        });
      }

      // 添加目标
      const targetColors = ['red', 'green', 'blue'];
      for (let i = 0; i < 3; i++) {
        targets.push({
          x: cols - 2,
          y: 2 + i * 4,
          color: targetColors[i],
          hit: false
        });
      }

      // 添加镜子
      for (let i = 0; i < mirrorCount; i++) {
        mirrors.push({
          x: 5 + Math.floor(Math.random() * (cols - 10)),
          y: 2 + Math.floor(Math.random() * (rows - 4)),
          angle: 45 + Math.floor(Math.random() * 4) * 45
        });
      }
    }

    function calculateBeams() {
      beams = [];
      
      // 从激光源开始追踪
      const initialBeam = {
        x: laser.x,
        y: laser.y,
        dir: laser.dir,
        color: laser.color,
        path: [{ x: laser.x, y: laser.y }]
      };
      
      traceBeam(initialBeam);
    }

    function traceBeam(beam) {
      let x = beam.x;
      let y = beam.y;
      let dir = beam.dir;
      let color = beam.color;
      let path = [{ x, y }];
      let steps = 0;
      const maxSteps = cols * rows * 2;

      while (steps < maxSteps) {
        // 移动
        if (dir === 'right') x++;
        else if (dir === 'left') x--;
        else if (dir === 'down') y++;
        else if (dir === 'up') y--;

        // 检查边界
        if (x < 0 || x >= cols || y < 0 || y >= rows) {
          path.push({ x: Math.max(0, Math.min(cols - 1, x)), y: Math.max(0, Math.min(rows - 1, y)) });
          break;
        }

        path.push({ x, y });

        // 检查目标
        for (const target of targets) {
          if (target.x === x && target.y === y && target.color === color) {
            target.hit = true;
          }
        }

        // 检查棱镜（分光）
        const prism = prisms.find(p => p.x === x && p.y === y);
        if (prism && color === 'white') {
          // 分成三色光
          const splits = [
            { dir: 'up', color: 'red' },
            { dir: 'right', color: 'green' },
            { dir: 'down', color: 'blue' }
          ];
          for (const split of splits) {
            const newBeam = {
              x, y,
              dir: split.dir,
              color: split.color,
              path: [{ x, y }]
            };
            traceBeam(newBeam);
          }
          break;
        }

        // 检查镜子
        const mirror = mirrors.find(m => m.x === x && m.y === y);
        if (mirror) {
          dir = reflect(dir, mirror.angle);
        }

        steps++;
      }

      if (path.length > 1) {
        beams.push({ color, path });
      }
    }

    function reflect(dir, mirrorAngle) {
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
        if (dir === 'right') return 'left';
        if (dir === 'left') return 'right';
        return dir;
      } else if (normalizedAngle === 0) {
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
        const cx = target.x * CELL_SIZE + CELL_SIZE / 2;
        const cy = target.y * CELL_SIZE + CELL_SIZE / 2;
        
        ctx.fillStyle = target.hit ? COLORS.targetHit : COLORS[target.color];
        ctx.beginPath();
        ctx.arc(cx, cy, CELL_SIZE / 3, 0, Math.PI * 2);
        ctx.fill();
        
        // 外圈
        ctx.strokeStyle = target.hit ? COLORS.targetHit : COLORS[target.color];
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, CELL_SIZE / 2.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 棱镜
      for (const prism of prisms) {
        const cx = prism.x * CELL_SIZE + CELL_SIZE / 2;
        const cy = prism.y * CELL_SIZE + CELL_SIZE / 2;
        
        ctx.fillStyle = COLORS.prism;
        ctx.beginPath();
        ctx.moveTo(cx, cy - CELL_SIZE / 3);
        ctx.lineTo(cx + CELL_SIZE / 3, cy + CELL_SIZE / 4);
        ctx.lineTo(cx - CELL_SIZE / 3, cy + CELL_SIZE / 4);
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = '#90caf9';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 镜子
      for (const mirror of mirrors) {
        const cx = mirror.x * CELL_SIZE + CELL_SIZE / 2;
        const cy = mirror.y * CELL_SIZE + CELL_SIZE / 2;
        const len = CELL_SIZE * 0.4;
        const rad = (mirror.angle * Math.PI) / 180;

        ctx.strokeStyle = mirror === selectedElement ? '#29b6f6' : COLORS.mirror;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(rad) * len, cy - Math.sin(rad) * len);
        ctx.lineTo(cx + Math.cos(rad) * len, cy + Math.sin(rad) * len);
        ctx.stroke();
      }

      // 光束
      for (const beam of beams) {
        const beamColor = beam.color === 'white' ? COLORS.laser : COLORS[beam.color];
        
        ctx.strokeStyle = beamColor;
        ctx.lineWidth = 3;
        ctx.shadowColor = beamColor;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(
          beam.path[0].x * CELL_SIZE + CELL_SIZE / 2,
          beam.path[0].y * CELL_SIZE + CELL_SIZE / 2
        );
        for (let i = 1; i < beam.path.length; i++) {
          ctx.lineTo(
            beam.path[i].x * CELL_SIZE + CELL_SIZE / 2,
            beam.path[i].y * CELL_SIZE + CELL_SIZE / 2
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

      const mirror = mirrors.find(m => m.x === x && m.y === y);
      if (mirror) {
        mirror.angle = (mirror.angle + 45) % 360;
        selectedElement = mirror;
        
        for (const target of targets) target.hit = false;
        calculateBeams();
        draw();
        
        if (targets.every(t => t.hit)) {
          score += level * 150;
          level++;
          setTimeout(() => {
            loadLevel(level);
            draw();
            setStatus('关卡 ' + level + ' - 分光匹配目标');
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
      setStatus('V2: 使用棱镜分光，匹配彩色目标');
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
  global.LightBeamArcade.createLightV2 = createGame;
})(window);
