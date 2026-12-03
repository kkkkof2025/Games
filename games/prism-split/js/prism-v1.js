/**
 * Prism Split V1 - Single Color Beam Puzzle
 * 棱镜分光 V1: 单色光束模式
 */
(function createPrismV1(global) {
  const CANVAS_W = 960;
  const CANVAS_H = 540;
  const CELL = 30; // Grid cell size for prism placement
  const COLS = Math.floor(CANVAS_W / CELL);
  const ROWS = Math.floor(CANVAS_H / CELL);
  const BEAM_SPEED = 8;
  const BASE_SCORE = 100;
  const MOVE_PENALTY = 10;

  // Beam direction constants
  const DIR = {
    RIGHT: 0,
    DOWN: 1,
    LEFT: 2,
    UP: 3
  };

  // Level definitions
  const LEVELS = [
    {
      name: '第1关: 入门',
      desc: '使用1个棱镜将光束导向目标',
      prisms: 1,
      targets: [{ x: 28, y: 8 }],
      beamStart: { x: 2, y: 8, dir: DIR.RIGHT }
    },
    {
      name: '第2关: 转角',
      desc: '使用2个棱镜将光束转两次弯',
      prisms: 2,
      targets: [{ x: 28, y: 14 }],
      beamStart: { x: 2, y: 2, dir: DIR.RIGHT }
    },
    {
      name: '第3关: 分叉',
      desc: '使用2个棱镜同时击中2个目标',
      prisms: 2,
      targets: [{ x: 28, y: 5 }, { x: 28, y: 14 }],
      beamStart: { x: 2, y: 10, dir: DIR.RIGHT }
    },
    {
      name: '第4关: 反射',
      desc: '使用3个棱镜让光束反弹',
      prisms: 3,
      targets: [{ x: 2, y: 16 }],
      beamStart: { x: 2, y: 2, dir: DIR.RIGHT }
    },
    {
      name: '第5关: 穿越',
      desc: '使用3个棱镜穿过障碍',
      prisms: 3,
      targets: [{ x: 28, y: 10 }],
      beamStart: { x: 2, y: 10, dir: DIR.RIGHT },
      obstacles: [{ x: 10, y: 8, w: 10, h: 5 }]
    },
    {
      name: '第6关: 多目标',
      desc: '使用4个棱镜击中4个目标',
      prisms: 4,
      targets: [{ x: 28, y: 3 }, { x: 28, y: 8 }, { x: 28, y: 13 }, { x: 28, y: 17 }],
      beamStart: { x: 2, y: 10, dir: DIR.RIGHT }
    },
    {
      name: '第7关: 复杂路径',
      desc: '使用4个棱镜规划复杂路径',
      prisms: 4,
      targets: [{ x: 15, y: 17 }],
      beamStart: { x: 2, y: 2, dir: DIR.RIGHT }
    },
    {
      name: '第8关: 终极挑战',
      desc: '使用5个棱镜完成最终挑战',
      prisms: 5,
      targets: [{ x: 28, y: 5 }, { x: 15, y: 17 }, { x: 28, y: 15 }],
      beamStart: { x: 2, y: 10, dir: DIR.RIGHT }
    }
  ];

  function create() {
    let canvas = null;
    let ctx = null;
    let setHud = null;
    let setStatus = null;
    let setInstruction = null;
    let setControls = null;
    let animId = null;
    let running = false;
    let paused = false;

    // Game state
    let currentLevel = 0;
    let score = 0;
    let totalScore = 0;
    let moves = 0;
    let levelComplete = false;
    let gameOver = false;

    // Prisms: array of { x, y, rotation } (rotation: 0=/, 1=\)  
    let prisms = [];
    // Dragging state
    let dragging = null;
    let dragOffsetX = 0;
    let dragOffsetY = 0;

    // Beam path for visualization
    let beamPath = [];
    let beamAnimProgress = 0;
    let beamActive = false;

    // Targets hit
    let targetsHit = [];

    function loadLevel(levelIdx) {
      if (levelIdx >= LEVELS.length) {
        gameOver = true;
        if (setStatus) {
          setStatus('恭喜通关所有关卡！最终得分: ' + totalScore);
        }
        return;
      }

      currentLevel = levelIdx;
      const level = LEVELS[levelIdx];

      prisms = [];
      moves = 0;
      levelComplete = false;
      beamPath = [];
      beamActive = false;
      beamAnimProgress = 0;
      targetsHit = [];

      updateHud();
      if (setStatus) {
        setStatus(level.name + ' - ' + level.desc);
      }
      if (setInstruction) {
        setInstruction('拖动棱镜到合适位置，按空格发射光束。目标: ' + level.targets.length + '个');
      }
    }

    function getPrismAt(gx, gy) {
      for (let i = 0; i < prisms.length; i++) {
        if (prisms[i].x === gx && prisms[i].y === gy) {
          return prisms[i];
        }
      }
      return null;
    }

    function traceBeam() {
      const level = LEVELS[currentLevel];
      const start = level.beamStart;

      beamPath = [];
      targetsHit = [];

      let x = start.x * CELL + CELL / 2;
      let y = start.y * CELL + CELL / 2;
      let dir = start.dir;

      beamPath.push({ x, y, dir });

      let maxBounces = 100;
      let hitTarget = false;

      while (maxBounces > 0) {
        maxBounces--;

        // Move forward
        let nx = x;
        let ny = y;

        if (dir === DIR.RIGHT) nx += BEAM_SPEED;
        else if (dir === DIR.LEFT) nx -= BEAM_SPEED;
        else if (dir === DIR.DOWN) ny += BEAM_SPEED;
        else if (dir === DIR.UP) ny -= BEAM_SPEED;

        // Check bounds
        if (nx < 0 || nx > CANVAS_W || ny < 0 || ny > CANVAS_H) {
          beamPath.push({ x: nx, y: ny, dir });
          break;
        }

        // Check prism collision
        const gridX = Math.floor(nx / CELL);
        const gridY = Math.floor(ny / CELL);
        const prism = getPrismAt(gridX, gridY);

        if (prism) {
          // Calculate entry point
          const px = prism.x * CELL;
          const py = prism.y * CELL;

          // Refract based on prism orientation
          if (prism.rotation === 0) { // /
            if (dir === DIR.RIGHT) dir = DIR.UP;
            else if (dir === DIR.LEFT) dir = DIR.DOWN;
            else if (dir === DIR.DOWN) dir = DIR.LEFT;
            else if (dir === DIR.UP) dir = DIR.RIGHT;
          } else { // \
            if (dir === DIR.RIGHT) dir = DIR.DOWN;
            else if (dir === DIR.LEFT) dir = DIR.UP;
            else if (dir === DIR.UP) dir = DIR.LEFT;
            else if (dir === DIR.DOWN) dir = DIR.RIGHT;
          }

          x = px + CELL / 2;
          y = py + CELL / 2;
        } else {
          x = nx;
          y = ny;
        }

        // Check target hit
        for (const target of level.targets) {
          const tcx = target.x * CELL;
          const tcy = target.y * CELL;
          if (x >= tcx && x < tcx + CELL && y >= tcy && y < tcy + CELL) {
            if (!targetsHit.includes(target)) {
              targetsHit.push(target);
            }
          }
        }

        beamPath.push({ x, y, dir });

        // Check if all targets hit
        if (targetsHit.length >= level.targets.length) {
          hitTarget = true;
          break;
        }
      }

      // Check completion
      if (targetsHit.length >= level.targets.length && !levelComplete) {
        completeLevel();
      }

      beamActive = true;
      beamAnimProgress = 0;
    }

    function completeLevel() {
      levelComplete = true;

      const level = LEVELS[currentLevel];
      const timeBonus = Math.max(0, 500 - moves * MOVE_PENALTY);
      const levelScore = BASE_SCORE + timeBonus;

      score = levelScore;
      totalScore += levelScore;

      // Save best score
      const bestKey = 'best-prism-v1';
      const best = parseInt(localStorage.getItem(bestKey) || '0', 10);
      if (totalScore > best) {
        localStorage.setItem(bestKey, String(totalScore));
      }

      if (setStatus) {
        setStatus('关卡完成! 得分: ' + levelScore + ' (基础:' + BASE_SCORE + ' + 奖励:' + timeBonus + ')');
      }
      if (setInstruction) {
        setInstruction('按空格或点击"开始"进入下一关');
      }

      updateHud();
    }

    function nextLevel() {
      if (currentLevel + 1 < LEVELS.length) {
        loadLevel(currentLevel + 1);
        if (setStatus) {
          setStatus(LEVELS[currentLevel].name + ' - 准备就绪');
        }
      } else {
        gameOver = true;
        if (setStatus) {
          setStatus('恭喜通关所有关卡！最终得分: ' + totalScore);
        }
      }
    }

    function render() {
      if (!ctx) return;

      // Clear
      ctx.fillStyle = '#0a0a1a';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Draw grid
      ctx.strokeStyle = 'rgba(100, 100, 200, 0.15)';
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL, 0);
        ctx.lineTo(x * CELL, CANVAS_H);
        ctx.stroke();
      }
      for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL);
        ctx.lineTo(CANVAS_W, y * CELL);
        ctx.stroke();
      }

      const level = LEVELS[currentLevel];

      // Draw obstacles
      if (level.obstacles) {
        ctx.fillStyle = 'rgba(100, 100, 100, 0.5)';
        for (const obs of level.obstacles) {
          ctx.fillRect(obs.x * CELL, obs.y * CELL, obs.w * CELL, obs.h * CELL);
        }
      }

      // Draw targets
      for (const target of level.targets) {
        const tx = target.x * CELL;
        const ty = target.y * CELL;
        const hit = targetsHit.includes(target);

        ctx.fillStyle = hit ? 'rgba(0, 255, 0, 0.5)' : 'rgba(255, 0, 0, 0.3)';
        ctx.fillRect(tx + 2, ty + 2, CELL - 4, CELL - 4);

        ctx.strokeStyle = hit ? '#00FF00' : '#FF0000';
        ctx.lineWidth = 2;
        ctx.strokeRect(tx + 2, ty + 2, CELL - 4, CELL - 4);

        // Target icon
        ctx.fillStyle = hit ? '#00FF00' : '#FF0000';
        ctx.beginPath();
        ctx.arc(tx + CELL / 2, ty + CELL / 2, CELL / 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw beam start
      const bs = level.beamStart;
      ctx.fillStyle = '#4488FF';
      ctx.beginPath();
      ctx.arc(bs.x * CELL + CELL / 2, bs.y * CELL + CELL / 2, CELL / 3, 0, Math.PI * 2);
      ctx.fill();

      // Draw arrow indicating direction
      ctx.strokeStyle = '#4488FF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bs.x * CELL + CELL / 2, bs.y * CELL + CELL / 2);
      let endX = bs.x * CELL + CELL / 2;
      let endY = bs.y * CELL + CELL / 2;
      if (bs.dir === DIR.RIGHT) endX += CELL;
      else if (bs.dir === DIR.LEFT) endX -= CELL;
      else if (bs.dir === DIR.DOWN) endY += CELL;
      else if (bs.dir === DIR.UP) endY -= CELL;
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // Draw prisms
      for (const prism of prisms) {
        const px = prism.x * CELL;
        const py = prism.y * CELL;

        ctx.fillStyle = 'rgba(200, 150, 50, 0.6)';
        ctx.fillRect(px + 2, py + 2, CELL - 4, CELL - 4);

        ctx.strokeStyle = '#DDA520';
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (prism.rotation === 0) { // /
          ctx.moveTo(px + CELL - 4, py + 4);
          ctx.lineTo(px + 4, py + CELL - 4);
        } else { // \
          ctx.moveTo(px + 4, py + 4);
          ctx.lineTo(px + CELL - 4, py + CELL - 4);
        }
        ctx.stroke();
      }

      // Draw beam
      if (beamActive && beamPath.length > 1) {
        const totalLen = beamPath.length;
        const visibleLen = Math.floor(beamAnimProgress * totalLen);

        ctx.strokeStyle = '#4488FF';
        ctx.lineWidth = 3;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#4488FF';

        ctx.beginPath();
        ctx.moveTo(beamPath[0].x, beamPath[0].y);
        for (let i = 1; i < Math.min(visibleLen, totalLen); i++) {
          ctx.lineTo(beamPath[i].x, beamPath[i].y);
        }
        ctx.stroke();

        ctx.shadowBlur = 0;

        // Glow at beam tip
        if (visibleLen < totalLen) {
          const tip = beamPath[visibleLen];
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(tip.x, tip.y, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw HUD
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(10, 10, 300, 80);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '14px Chakra Petch, Barlow, sans-serif';
      ctx.fillText('关卡: ' + (currentLevel + 1) + '/' + LEVELS.length, 20, 30);
      ctx.fillText('移动次数: ' + moves, 20, 50);
      ctx.fillText('目标: ' + targetsHit.length + '/' + level.targets.length, 20, 70);

      if (levelComplete && !gameOver) {
        ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
        ctx.fillRect(0, CANVAS_H / 2 - 30, CANVAS_W, 60);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 24px Chakra Petch, Barlow, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('关卡完成! 得分: ' + score, CANVAS_W / 2, CANVAS_H / 2 + 8);
        ctx.textAlign = 'left';
      }
    }

    function gameLoop() {
      if (!running) return;

      if (!paused) {
        if (beamActive && beamAnimProgress < 1) {
          beamAnimProgress += 0.02;
          if (beamAnimProgress > 1) beamAnimProgress = 1;
        }
      }

      render();
      animId = requestAnimationFrame(gameLoop);
    }

    function updateHud() {
      if (setHud) {
        setHud({
          score: totalScore,
          lives: moves,
          level: currentLevel + 1,
          state: paused ? '暂停' : levelComplete ? '完成' : '放置中'
        });
      }
    }

    function onMouseDown(e) {
      if (levelComplete || gameOver) return;

      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      const gx = Math.floor(mx / CELL);
      const gy = Math.floor(my / CELL);

      // Check if clicking on existing prism
      for (let i = 0; i < prisms.length; i++) {
        if (prisms[i].x === gx && prisms[i].y === gy) {
          dragging = prisms[i];
          dragOffsetX = mx - prisms[i].x * CELL;
          dragOffsetY = my - prisms[i].y * CELL;
          return;
        }
      }

      // Place new prism if under limit
      const level = LEVELS[currentLevel];
      if (prisms.length < level.prisms && gx >= 0 && gx < COLS && gy >= 0 && gy < ROWS) {
        if (!getPrismAt(gx, gy)) {
          prisms.push({ x: gx, y: gy, rotation: 0 });
          moves++;
          updateHud();
          render();
        }
      }
    }

    function onMouseMove(e) {
      if (!dragging || levelComplete || gameOver) return;

      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      const gx = Math.floor((mx - dragOffsetX) / CELL);
      const gy = Math.floor((my - dragOffsetY) / CELL);

      if (gx >= 0 && gx < COLS && gy >= 0 && gy < ROWS) {
        // Check no other prism at this position
        let conflict = false;
        for (const p of prisms) {
          if (p !== dragging && p.x === gx && p.y === gy) {
            conflict = true;
            break;
          }
        }
        if (!conflict) {
          dragging.x = gx;
          dragging.y = gy;
          moves++;
          updateHud();
          render();
        }
      }
    }

    function onMouseUp(e) {
      dragging = null;
    }

    function onRightClick(e) {
      e.preventDefault();

      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      const gx = Math.floor(mx / CELL);
      const gy = Math.floor(my / CELL);

      // Rotate or remove prism
      const prism = getPrismAt(gx, gy);
      if (prism) {
        prism.rotation = 1 - prism.rotation; // Toggle 0 and 1
        moves++;
        updateHud();
        render();
      }

      return false;
    }

    function onKeyDown(e) {
      if (e.key === ' ') {
        if (!beamActive && !levelComplete) {
          traceBeam();
        } else if (levelComplete && !gameOver) {
          nextLevel();
        }
      }
      if (e.key === 'r' || e.key === 'R') {
        // Rotate selected prism (if any)
        // Simple: rotate all prisms
        for (const p of prisms) {
          p.rotation = 1 - p.rotation;
        }
        moves++;
        updateHud();
        render();
      }
    }

    function mount(handlers) {
      canvas = handlers.canvas;
      ctx = canvas.getContext('2d');
      setHud = handlers.setHud;
      setStatus = handlers.setStatus;
      setInstruction = handlers.setInstruction;
      setControls = handlers.setControls;

      loadLevel(0);

      canvas.addEventListener('mousedown', onMouseDown);
      canvas.addEventListener('mousemove', onMouseMove);
      canvas.addEventListener('mouseup', onMouseUp);
      canvas.addEventListener('mouseleave', onMouseUp);
      canvas.addEventListener('contextmenu', onRightClick);
      document.addEventListener('keydown', onKeyDown);

      if (setInstruction) {
        setInstruction('左键放置/拖动棱镜，右键旋转，空格发射光束。');
      }

      render();
    }

    function start() {
      if (running) return;
      running = true;
      paused = false;
      if (setStatus) {
        setStatus(LEVELS[currentLevel].name + ' - 进行中...');
      }
      if (setControls) {
        setControls({
          startDisabled: true,
          pauseDisabled: false,
          pauseLabel: '暂停'
        });
      }
      gameLoop();
    }

    function togglePause() {
      paused = !paused;
      if (setStatus) {
        setStatus(paused ? '已暂停' : LEVELS[currentLevel].name + ' - 进行中...');
      }
      if (setControls) {
        setControls({
          pauseLabel: paused ? '继续' : '暂停'
        });
      }
      updateHud();
    }

    function restart() {
      destroy();
      mount({ canvas, setHud, setStatus, setInstruction, setControls });
      loadLevel(currentLevel);
      start();
    }

    function destroy() {
      running = false;
      paused = false;
      if (animId) {
        cancelAnimationFrame(animId);
        animId = null;
      }

      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('mouseleave', onMouseUp);
      canvas.removeEventListener('contextmenu', onRightClick);
      document.removeEventListener('keydown', onKeyDown);

      prisms = [];
      beamPath = [];
      beamActive = false;
      gameOver = false;
    }

    return {
      mount,
      start,
      togglePause,
      restart,
      destroy
    };
  }

  global.PrismArcade = global.PrismArcade || {};
  global.PrismArcade.createPrismV1 = create;
})(window);
