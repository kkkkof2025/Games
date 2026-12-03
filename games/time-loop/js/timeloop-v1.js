/**
 * Time Loop V1 - Classic Mode
 * 玩家控制角色收集时间碎片，每次收集会重置位置但保留进度
 * 需要在循环中找到出口
 */
(function createTimeLoopV1(global) {
  const CELL_SIZE = 20;
  const COLORS = {
    bg: '#08061a',
    grid: '#1a1040',
    player: '#00e5ff',
    playerGlow: 'rgba(0, 229, 255, 0.35)',
    shard: '#ff00ff',
    shardGlow: 'rgba(255, 0, 255, 0.4)',
    exit: '#ffd700',
    exitGlow: 'rgba(255, 215, 0, 0.5)',
    wall: '#2d1b69',
    wallBorder: '#4c2d99',
    loopTrail: 'rgba(0, 229, 255, 0.08)',
    text: '#e2e8f0',
    hud: '#b0f0ff'
  };

  const STORAGE_KEY = 'best-timeloop-v1';

  function createGame() {
    let canvas, ctx;
    let width, height, cols, rows;
    let player, walls, shards, exit;
    let direction, nextDirection;
    let score, level, loopCount;
    let totalShards, collectedShards;
    let gameLoop, isRunning, isPaused;
    let loopTrail;
    let setHud, setStatus;
    let speed;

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
      // 玩家初始位置（中心偏左）
      player = {
        x: Math.floor(cols * 0.3),
        y: Math.floor(rows / 2)
      };
      direction = 'right';
      nextDirection = 'right';
      score = 0;
      level = 1;
      loopCount = 0;
      speed = 160;
      loopTrail = [];
      isRunning = false;
      isPaused = false;

      generateLevel();
      updateHud();
    }

    function generateLevel() {
      walls = [];
      shards = [];
      loopTrail = [];
      collectedShards = 0;

      // 关卡布局生成
      const difficulty = level;

      // 生成墙壁 - 关卡越高墙壁越多
      const wallCount = 4 + level * 2;
      for (let i = 0; i < wallCount; i++) {
        const wallLength = 2 + Math.floor(Math.random() * 4);
        const horizontal = Math.random() > 0.5;
        const startX = Math.floor(Math.random() * (cols - wallLength - 4)) + 2;
        const startY = Math.floor(Math.random() * (rows - 4)) + 2;

        for (let j = 0; j < wallLength; j++) {
          const wx = horizontal ? startX + j : startX;
          const wy = horizontal ? startY : startY + j;
          // 避免堵住玩家出生点
          if (Math.abs(wx - player.x) < 3 && Math.abs(wy - player.y) < 3) continue;
          if (!walls.some(w => w.x === wx && w.y === wy)) {
            walls.push({ x: wx, y: wy });
          }
        }
      }

      // 生成时间碎片 - 关卡越高需求越多
      totalShards = 3 + level;
      for (let i = 0; i < totalShards; i++) {
        spawnShard();
      }

      // 生成出口（需要在收集完所有碎片后激活）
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
         (exit && pos.x === exit.x && pos.y === exit.y)) &&
        attempts < 200
      );
      shards.push({ x: pos.x, y: pos.y });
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
      const best = localStorage.getItem(STORAGE_KEY) || 0;
      setHud({
        score: score,
        lives: loopCount,
        level: level,
        state: isRunning ? (isPaused ? '暂停' : '循环' + loopCount) : '空闲'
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
      ctx.fillStyle = COLORS.loopTrail;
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
    }

    function drawShard(x, y, phase) {
      const cx = x * CELL_SIZE + CELL_SIZE / 2;
      const cy = y * CELL_SIZE + CELL_SIZE / 2;
      const pulse = 0.8 + Math.sin(Date.now() / 300 + phase) * 0.2;

      // 发光效果
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, CELL_SIZE * 0.9 * pulse);
      gradient.addColorStop(0, COLORS.shardGlow);
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, CELL_SIZE * 0.9 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // 菱形碎片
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

    function drawExit() {
      const cx = exit.x * CELL_SIZE + CELL_SIZE / 2;
      const cy = exit.y * CELL_SIZE + CELL_SIZE / 2;
      const pulse = 0.85 + Math.sin(Date.now() / 400) * 0.15;

      if (exit.active) {
        // 激活状态 - 金色旋转光环
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, CELL_SIZE * pulse);
        gradient.addColorStop(0, 'rgba(255, 215, 0, 0.6)');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(cx, cy, CELL_SIZE * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = COLORS.exit;
      } else {
        // 未激活 - 灰色
        ctx.fillStyle = '#555';
      }

      // 门框形状
      ctx.beginPath();
      ctx.roundRect(
        exit.x * CELL_SIZE + 2,
        exit.y * CELL_SIZE + 2,
        CELL_SIZE - 4,
        CELL_SIZE - 4,
        3
      );
      ctx.fill();

      // 内部漩涡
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

      // 玩家发光
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, CELL_SIZE * 0.9);
      gradient.addColorStop(0, COLORS.playerGlow);
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, CELL_SIZE * 0.9, 0, Math.PI * 2);
      ctx.fill();

      // 玩家主体
      ctx.fillStyle = COLORS.player;
      ctx.beginPath();
      ctx.arc(cx, cy, CELL_SIZE / 2 - 2, 0, Math.PI * 2);
      ctx.fill();

      // 方向指示
      const dirOffsets = {
        up: [0, -1],
        down: [0, 1],
        left: [-1, 0],
        right: [1, 0]
      };
      const offset = dirOffsets[direction] || [0, 0];
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx + offset[0] * 4, cy + offset[1] * 4, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    function move() {
      direction = nextDirection;
      const newPos = { ...player };

      switch (direction) {
        case 'up': newPos.y--; break;
        case 'down': newPos.y++; break;
        case 'left': newPos.x--; break;
        case 'right': newPos.x++; break;
      }

      // 撞墙检测
      if (walls.some(w => w.x === newPos.x && w.y === newPos.y)) {
        // 撞墙触发时间回溯
        triggerLoop();
        return;
      }

      // 边界检测
      if (newPos.x < 0 || newPos.x >= cols || newPos.y < 0 || newPos.y >= rows) {
        triggerLoop();
        return;
      }

      // 记录轨迹
      loopTrail.push({ x: player.x, y: player.y });
      if (loopTrail.length > 60) loopTrail.shift();

      player.x = newPos.x;
      player.y = newPos.y;

      // 收集时间碎片
      const shardIdx = shards.findIndex(s => s.x === player.x && s.y === player.y);
      if (shardIdx !== -1) {
        shards.splice(shardIdx, 1);
        collectedShards++;
        score += 100 + level * 20;
        setStatus('时间碎片收集！(' + collectedShards + '/' + totalShards + ') 位置已重置！');
        updateHud();

        // 所有碎片收集完毕，激活出口
        if (collectedShards >= totalShards && exit) {
          exit.active = true;
          setStatus('出口已激活！前往金色传送门！');
        }
      }

      // 进入出口
      if (exit && exit.active && player.x === exit.x && player.y === exit.y) {
        levelUp();
        return;
      }

      draw();
    }

    function triggerLoop() {
      // 时间回溯 - 回到初始位置，保留分数和碎片
      loopCount++;
      player.x = Math.floor(cols * 0.3);
      player.y = Math.floor(rows / 2);
      loopTrail = [];
      setStatus('撞墙！时间回溯... 循环次数: ' + loopCount);
      updateHud();
      draw();

      // 视觉效果
      flashEffect('#ff00ff');
    }

    function levelUp() {
      level++;
      score += 500 + level * 100;
      speed = Math.max(80, speed - 5);

      const best = localStorage.getItem(STORAGE_KEY) || 0;
      if (score > best) {
        localStorage.setItem(STORAGE_KEY, score);
        setStatus('恭喜过关！新关卡 ' + level + '，新纪录：' + score + '！');
      } else {
        setStatus('恭喜过关！新关卡 ' + level + '，得分：' + score);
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
      if (!isRunning && !isPaused) {
        // 全新开始
      } else {
        reset();
      }
      isRunning = true;
      isPaused = false;
      updateHud();
      setStatus('时间循环开始！收集所有碎片后进入出口。');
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
      document.removeEventListener('keydown', handleKey);
    }

    function handleKey(e) {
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
  global.TimeLoop.createTimeLoopV1 = createGame;
})(window);
