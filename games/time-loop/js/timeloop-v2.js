/**
 * Time Loop V2 - Multi-Loop Mode
 * 多层循环、时间倒流、传送门
 */
(function createTimeLoopV2(global) {
  const CELL_SIZE = 20;
  const COLORS = {
    bg: '#060c14',
    grid: '#0d2233',
    player: '#00e5ff',
    playerGlow: 'rgba(0, 229, 255, 0.35)',
    shard: '#ff00ff',
    shardGlow: 'rgba(255, 0, 255, 0.4)',
    portal: '#9b59b6',
    portalGlow: 'rgba(155, 89, 182, 0.5)',
    exit: '#ffd700',
    exitGlow: 'rgba(255, 215, 0, 0.5)',
    wall: '#1a3a4a',
    wallBorder: '#2d5a6a',
    energy: '#ff8c00',
    energyGlow: 'rgba(255, 140, 0, 0.4)',
    timeWarp: '#4169e1',
    text: '#e2e8f0',
    hud: '#b0f0ff'
  };

  const STORAGE_KEY = 'best-timeloop-v2';
  const MAX_ENERGY = 100;
  const ENERGY_COST = 25; // 时间倒流消耗

  function createGame() {
    let canvas, ctx;
    let width, height, cols, rows;
    let player, walls, shards, exit;
    let portals, direction, nextDirection;
    let score, level, loopCount;
    let totalShards, collectedShards;
    let energy, maxEnergy;
    let gameLoop, isRunning, isPaused;
    let loopTrail;
    let timeWarpActive, timeWarpCount;
    let setHud, setStatus;
    let speed;
    let animFrame;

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
      setStatus('按"开始"开始游戏');
    }

    function reset() {
      player = {
        x: Math.floor(cols * 0.3),
        y: Math.floor(rows / 2)
      };
      direction = 'right';
      nextDirection = 'right';
      score = 0;
      level = 1;
      loopCount = 0;
      energy = MAX_ENERGY;
      maxEnergy = MAX_ENERGY;
      speed = 150;
      loopTrail = [];
      isRunning = false;
      isPaused = false;
      timeWarpActive = false;
      timeWarpCount = 0;
      portals = [];

      generateLevel();
      updateHud();
    }

    function generateLevel() {
      walls = [];
      shards = [];
      portals = [];
      loopTrail = [];
      collectedShards = 0;

      const difficulty = level;

      // 生成墙壁
      const wallCount = 5 + level * 3;
      for (let i = 0; i < wallCount; i++) {
        const wallLength = 2 + Math.floor(Math.random() * 5);
        const horizontal = Math.random() > 0.5;
        const startX = Math.floor(Math.random() * (cols - wallLength - 4)) + 2;
        const startY = Math.floor(Math.random() * (rows - 4)) + 2;

        for (let j = 0; j < wallLength; j++) {
          const wx = horizontal ? startX + j : startX;
          const wy = horizontal ? startY : startY + j;
          if (Math.abs(wx - player.x) < 3 && Math.abs(wy - player.y) < 3) continue;
          if (!walls.some(w => w.x === wx && w.y === wy)) {
            walls.push({ x: wx, y: wy });
          }
        }
      }

      // 时间碎片
      totalShards = 4 + level;
      for (let i = 0; i < totalShards; i++) {
        spawnShard();
      }

      // 传送门（2个配对）
      const portalCount = 2 + Math.floor(level / 2);
      for (let i = 0; i < portalCount; i++) {
        spawnPortal();
      }

      // 出口
      placeExit();

      // 重置玩家位置
      player.x = Math.floor(cols * 0.3);
      player.y = Math.floor(rows / 2);
      loopCount++;
      updateHud();
    }

    function spawnShard() {
      let pos;
      let attempts = 0;
      do {
        pos = {
          x: Math.floor(Math.random() * (cols - 4)) + 2,
          y: Math.floor(Math.random() * (rows - 4)) + 2
        };
        attempts++;
      } while (
        (walls.some(w => w.x === pos.x && w.y === pos.y) ||
         shards.some(s => s.x === pos.x && s.y === pos.y) ||
         (Math.abs(pos.x - player.x) < 4 && Math.abs(pos.y - player.y) < 4) ||
         portals.some(p => p.x === pos.x && p.y === pos.y) ||
         (exit && pos.x === exit.x && pos.y === exit.y)) &&
        attempts < 200
      );
      shards.push({ x: pos.x, y: pos.y });
    }

    function spawnPortal() {
      let pos;
      let attempts = 0;
      do {
        pos = {
          x: Math.floor(Math.random() * (cols - 4)) + 2,
          y: Math.floor(Math.random() * (rows - 4)) + 2
        };
        attempts++;
      } while (
        (walls.some(w => w.x === pos.x && w.y === pos.y) ||
         shards.some(s => s.x === pos.x && s.y === pos.y) ||
         portals.some(p => p.x === pos.x && p.y === pos.y) ||
         (Math.abs(pos.x - player.x) < 5 && Math.abs(pos.y - player.y) < 5) ||
         (exit && pos.x === exit.x && pos.y === exit.y)) &&
        attempts < 200
      );
      portals.push({ x: pos.x, y: pos.y });
    }

    function placeExit() {
      let pos;
      let attempts = 0;
      do {
        pos = {
          x: Math.floor(Math.random() * (cols - 6)) + cols - 5,
          y: Math.floor(Math.random() * (rows - 4)) + 2
        };
        attempts++;
      } while (
        walls.some(w => w.x === pos.x && w.y === pos.y) &&
        attempts < 200
      );
      exit = { x: pos.x, y: pos.y, active: false };
    }

    function updateHud() {
      setHud({
        score: score,
        lives: loopCount,
        level: level,
        state: isRunning ? (isPaused ? '暂停' : '能量' + Math.floor(energy) + '%') : '空闲'
      });
    }

    function draw() {
      // 深色背景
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

      // 循环轨迹
      ctx.fillStyle = 'rgba(0, 229, 255, 0.06)';
      loopTrail.forEach(p => {
        ctx.fillRect(p.x * CELL_SIZE + 4, p.y * CELL_SIZE + 4, CELL_SIZE - 8, CELL_SIZE - 8);
      });

      // 墙壁
      ctx.fillStyle = COLORS.wall;
      ctx.strokeStyle = COLORS.wallBorder;
      ctx.lineWidth = 1;
      walls.forEach(w => {
        ctx.fillRect(w.x * CELL_SIZE + 1, w.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        ctx.strokeRect(w.x * CELL_SIZE + 1, w.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
      });

      // 传送门
      portals.forEach((p, i) => {
        drawPortal(p.x, p.y, i);
      });

      // 时间碎片
      shards.forEach((s, i) => {
        drawShard(s.x, s.y, i * 0.5);
      });

      // 出口
      if (exit) {
        drawExit();
      }

      // 玩家
      drawPlayer();

      // 时间倒流效果
      if (timeWarpActive) {
        drawTimeWarpEffect();
      }

      // 能量条
      drawEnergyBar();
    }

    function drawShard(x, y, phase) {
      const cx = x * CELL_SIZE + CELL_SIZE / 2;
      const cy = y * CELL_SIZE + CELL_SIZE / 2;
      const pulse = 0.8 + Math.sin(Date.now() / 300 + phase) * 0.2;

      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, CELL_SIZE * 0.9 * pulse);
      gradient.addColorStop(0, COLORS.shardGlow);
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, CELL_SIZE * 0.9 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = COLORS.shard;
      ctx.beginPath();
      const r = (CELL_SIZE / 2 - 3) * pulse;
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.6, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.6, cy);
      ctx.closePath();
      ctx.fill();
    }

    function drawPortal(x, y, idx) {
      const cx = x * CELL_SIZE + CELL_SIZE / 2;
      const cy = y * CELL_SIZE + CELL_SIZE / 2;
      const pulse = 0.8 + Math.sin(Date.now() / 200 + idx * 1.2) * 0.2;

      // 外圈光环
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, CELL_SIZE * pulse);
      gradient.addColorStop(0, 'rgba(155, 89, 182, 0.7)');
      gradient.addColorStop(0.5, COLORS.portalGlow);
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, CELL_SIZE * pulse, 0, Math.PI * 2);
      ctx.fill();

      // 传送门主体 - 椭圆
      ctx.fillStyle = COLORS.portal;
      ctx.beginPath();
      ctx.ellipse(cx, cy, CELL_SIZE / 2 - 2, CELL_SIZE / 2 - 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // 内部旋转效果
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Date.now() / 400 + idx * 2);
      ctx.strokeStyle = '#d4a6e8';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(0, 0, 4, angle, angle + 0.8);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawExit() {
      const cx = exit.x * CELL_SIZE + CELL_SIZE / 2;
      const cy = exit.y * CELL_SIZE + CELL_SIZE / 2;
      const pulse = 0.85 + Math.sin(Date.now() / 400) * 0.15;

      if (exit.active) {
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, CELL_SIZE * pulse);
        gradient.addColorStop(0, 'rgba(255, 215, 0, 0.6)');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(cx, cy, CELL_SIZE * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = COLORS.exit;
      } else {
        ctx.fillStyle = '#555';
      }

      ctx.beginPath();
      ctx.roundRect(
        exit.x * CELL_SIZE + 2,
        exit.y * CELL_SIZE + 2,
        CELL_SIZE - 4,
        CELL_SIZE - 4,
        3
      );
      ctx.fill();

      if (exit.active) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Date.now() / 600);
        ctx.strokeStyle = COLORS.exit;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const angle = (i / 3) * Math.PI * 2;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(angle) * 6, Math.sin(angle) * 6);
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    function drawPlayer() {
      const cx = player.x * CELL_SIZE + CELL_SIZE / 2;
      const cy = player.y * CELL_SIZE + CELL_SIZE / 2;

      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, CELL_SIZE * 0.9);
      gradient.addColorStop(0, COLORS.playerGlow);
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, CELL_SIZE * 0.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = COLORS.player;
      ctx.beginPath();
      ctx.arc(cx, cy, CELL_SIZE / 2 - 2, 0, Math.PI * 2);
      ctx.fill();

      const dirOffsets = {
        up: [0, -1], down: [0, 1],
        left: [-1, 0], right: [1, 0]
      };
      const offset = dirOffsets[direction] || [0, 0];
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx + offset[0] * 4, cy + offset[1] * 4, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawTimeWarpEffect() {
      // 屏幕闪蓝效果
      ctx.fillStyle = 'rgba(65, 105, 225, 0.15)';
      ctx.fillRect(0, 0, width, height);

      // 粒子效果
      const t = Date.now();
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2 + t / 300;
        const r = 30 + Math.sin(t / 200 + i) * 10;
        const px = player.x * CELL_SIZE + CELL_SIZE / 2 + Math.cos(angle) * r;
        const py = player.y * CELL_SIZE + CELL_SIZE / 2 + Math.sin(angle) * r;
        ctx.fillStyle = COLORS.timeWarp;
        ctx.globalAlpha = 0.5 + Math.sin(t / 100 + i) * 0.3;
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function drawEnergyBar() {
      // 能量条显示在画布顶部
      const barWidth = 160;
      const barHeight = 6;
      const barX = 10;
      const barY = 10;
      const pct = energy / maxEnergy;

      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(barX, barY, barWidth, barHeight);

      const energyColor = pct > 0.3 ? COLORS.energy : COLORS.danger || '#ff4444';
      ctx.fillStyle = energyColor;
      ctx.fillRect(barX, barY, barWidth * pct, barHeight);

      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barWidth, barHeight);

      ctx.fillStyle = '#fff';
      ctx.font = '10px "Chakra Petch", monospace';
      ctx.fillText('能量: ' + Math.floor(energy) + '%', barX, barY + barHeight + 12);
    }

    function move() {
      if (timeWarpActive) return;

      direction = nextDirection;
      const newPos = { x: player.x, y: player.y };

      switch (direction) {
        case 'up': newPos.y--; break;
        case 'down': newPos.y++; break;
        case 'left': newPos.x--; break;
        case 'right': newPos.x++; break;
      }

      // 撞墙
      if (walls.some(w => w.x === newPos.x && w.y === newPos.y)) {
        triggerLoop();
        return;
      }

      // 边界
      if (newPos.x < 0 || newPos.x >= cols || newPos.y < 0 || newPos.y >= rows) {
        triggerLoop();
        return;
      }

      // 记录轨迹
      loopTrail.push({ x: player.x, y: player.y });
      if (loopTrail.length > 80) loopTrail.shift();

      player.x = newPos.x;
      player.y = newPos.y;

      // 传送门传送
      const portalIdx = portals.findIndex(p => p.x === player.x && p.y === player.y);
      if (portalIdx !== -1) {
        teleportPlayer(portalIdx);
        return;
      }

      // 收集碎片
      const shardIdx = shards.findIndex(s => s.x === player.x && s.y === player.y);
      if (shardIdx !== -1) {
        shards.splice(shardIdx, 1);
        collectedShards++;
        score += 100 + level * 25;
        energy = Math.min(maxEnergy, energy + 10); // 收集碎片恢复能量
        setStatus('时间碎片！(' + collectedShards + '/' + totalShards + ') 能量+' + 10);
        updateHud();

        if (collectedShards >= totalShards && exit) {
          exit.active = true;
          setStatus('出口已激活！');
        }
      }

      // 进入出口
      if (exit && exit.active && player.x === exit.x && player.y === exit.y) {
        levelUp();
        return;
      }

      // 逐渐恢复能量
      energy = Math.min(maxEnergy, energy + 0.3);

      draw();
    }

    function teleportPlayer(portalIdx) {
      // 找到配对的传送门
      const otherIdx = (portalIdx + 1) % portals.length;
      const target = portals[otherIdx];
      player.x = target.x;
      player.y = target.y;

      // 方向朝向传送门出口方向
      const dirs = ['up', 'down', 'left', 'right'];
      direction = dirs[Math.floor(Math.random() * 4)];
      nextDirection = direction;

      setStatus('传送门已穿越！');
      draw();
      flashEffect(COLORS.portal);
    }

    function triggerLoop() {
      loopCount++;
      player.x = Math.floor(cols * 0.3);
      player.y = Math.floor(rows / 2);
      loopTrail = [];
      energy = Math.max(0, energy - 10);
      setStatus('撞墙！时间回溯... 能量-' + 10);
      updateHud();
      draw();
      flashEffect('#ff00ff');
    }

    function activateTimeWarp() {
      if (energy < ENERGY_COST || timeWarpActive) return;

      energy -= ENERGY_COST;
      timeWarpActive = true;
      timeWarpCount++;
      score += 50;

      setStatus('时间倒流！');
      updateHud();

      // 时间倒流视觉效果
      let warpTime = 0;
      const warpDuration = 800;
      const warpInterval = setInterval(() => {
        warpTime += 50;
        draw();

        if (warpTime >= warpDuration) {
          clearInterval(warpInterval);
          timeWarpActive = false;
          // 传送回一段距离
          const stepsBack = Math.min(loopTrail.length, 5);
          if (stepsBack > 0) {
            const target = loopTrail[loopTrail.length - stepsBack];
            player.x = target.x;
            player.y = target.y;
            loopTrail.splice(loopTrail.length - stepsBack, stepsBack);
          }
          draw();
        }
      }, 50);
    }

    function levelUp() {
      level++;
      score += 500 + level * 150;
      energy = Math.min(maxEnergy, energy + 30);
      speed = Math.max(70, speed - 5);

      const best = localStorage.getItem(STORAGE_KEY) || 0;
      if (score > best) {
        localStorage.setItem(STORAGE_KEY, score);
        setStatus('恭喜过关！关卡 ' + level + '，新纪录：' + score + '！');
      } else {
        setStatus('恭喜过关！关卡 ' + level + '，得分：' + score);
      }
      updateHud();

      generateLevel();
      draw();
    }

    function flashEffect(color) {
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.3;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }

    function start() {
      if (isRunning) return;
      isRunning = true;
      isPaused = false;
      updateHud();
      setStatus('时间循环开始！Space使用时间倒流，收集碎片后进入出口！');
      gameLoop = setInterval(move, speed);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      if (isPaused) {
        clearInterval(gameLoop);
        setStatus('已暂停');
      } else {
        gameLoop = setInterval(move, speed);
        setStatus('继续游戏');
      }
      updateHud();
    }

    function restart() {
      clearInterval(gameLoop);
      reset();
      draw();
      setStatus('按"开始"开始游戏');
    }

    function destroy() {
      clearInterval(gameLoop);
      if (animFrame) cancelAnimationFrame(animFrame);
      document.removeEventListener('keydown', handleKey);
    }

    function handleKey(e) {
      if (e.code === 'Space') {
        e.preventDefault();
        activateTimeWarp();
        return;
      }

      if (!isRunning || isPaused) return;

      const keyMap = {
        'ArrowUp': 'up', 'KeyW': 'up',
        'ArrowDown': 'down', 'KeyS': 'down',
        'ArrowLeft': 'left', 'KeyA': 'left',
        'ArrowRight': 'right', 'KeyD': 'right'
      };

      const newDir = keyMap[e.code];
      if (!newDir) return;

      const opposites = { up: 'down', down: 'up', left: 'right', right: 'left' };
      if (opposites[newDir] !== direction) {
        nextDirection = newDir;
      }
      e.preventDefault();
    }

    document.addEventListener('keydown', handleKey);

    return {
      mount,
      start,
      togglePause,
      restart,
      destroy
    };
  }

  global.TimeLoop = global.TimeLoop || {};
  global.TimeLoop.createTimeLoopV2 = createGame;
})(window);
