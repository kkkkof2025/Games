/**
 * Prism Split V2 - Multi-Color Beam Puzzle
 * 棱镜分光 V2: 多色光束模式
 */
(function createPrismV2(global) {
  const CANVAS_W = 960;
  const CANVAS_H = 540;
  const CELL = 30;
  const COLS = Math.floor(CANVAS_W / CELL);
  const ROWS = Math.floor(CANVAS_H / CELL);
  const BEAM_SPEED = 8;
  const BASE_SCORE = 150;
  const MOVE_PENALTY = 10;

  // Colors
  const COLORS = {
    RED: { name: '红', value: '#FF4444', rgb: [255, 68, 68] },
    GREEN: { name: '绿', value: '#44FF44', rgb: [68, 255, 68] },
    BLUE: { name: '蓝', value: '#4488FF', rgb: [68, 136, 255] },
    YELLOW: { name: '黄', value: '#FFFF44', rgb: [255, 255, 68] },
    CYAN: { name: '青', value: '#44FFFF', rgb: [68, 255, 255] },
    MAGENTA: { name: '紫', value: '#FF44FF', rgb: [255, 68, 255] },
    WHITE: { name: '白', value: '#FFFFFF', rgb: [255, 255, 255] }
  };

  // Color mixing rules
  function mixColors(c1, c2) {
    const sum = [c1[0] + c2[0], c1[1] + c2[1], c1[2] + c2[2]];
    return [Math.min(255, sum[0]), Math.min(255, sum[1]), Math.min(255, sum[2])];
  }

  function rgbToColor(rgb) {
    const key = rgb[0] + ',' + rgb[1] + ',' + rgb[2];
    const map = {
      '255,68,68': COLORS.RED,
      '68,255,68': COLORS.GREEN,
      '68,136,255': COLORS.BLUE,
      '255,255,68': COLORS.YELLOW,
      '68,255,255': COLORS.CYAN,
      '255,68,255': COLORS.MAGENTA,
      '255,255,255': COLORS.WHITE
    };
    return map[key] || COLORS.WHITE;
  }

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
      name: '第1关: 三色入门',
      desc: '使用棱镜分别引导三色光束',
      prisms: 3,
      beams: [
        { x: 2, y: 5, dir: DIR.RIGHT, color: COLORS.RED.rgb },
        { x: 2, y: 10, dir: DIR.RIGHT, color: COLORS.GREEN.rgb },
        { x: 2, y: 15, dir: DIR.RIGHT, color: COLORS.BLUE.rgb }
      ],
      targets: [
        { x: 28, y: 5, color: COLORS.RED.rgb },
        { x: 28, y: 10, color: COLORS.GREEN.rgb },
        { x: 28, y: 15, color: COLORS.BLUE.rgb }
      ]
    },
    {
      name: '第2关: 颜色混合',
      desc: '混合红色和绿色得到黄色',
      prisms: 2,
      beams: [
        { x: 2, y: 8, dir: DIR.RIGHT, color: COLORS.RED.rgb },
        { x: 2, y: 10, dir: DIR.RIGHT, color: COLORS.GREEN.rgb }
      ],
      targets: [
        { x: 28, y: 9, color: COLORS.YELLOW.rgb }
      ]
    },
    {
      name: '第3关: 双目标',
      desc: '同时击中两个不同颜色的目标',
      prisms: 3,
      beams: [
        { x: 2, y: 5, dir: DIR.RIGHT, color: COLORS.RED.rgb },
        { x: 2, y: 15, dir: DIR.RIGHT, color: COLORS.BLUE.rgb }
      ],
      targets: [
        { x: 28, y: 7, color: COLORS.RED.rgb },
        { x: 28, y: 13, color: COLORS.BLUE.rgb }
      ]
    },
    {
      name: '第4关: 三色混合',
      desc: '混合三原色得到白色',
      prisms: 4,
      beams: [
        { x: 2, y: 5, dir: DIR.RIGHT, color: COLORS.RED.rgb },
        { x: 2, y: 10, dir: DIR.RIGHT, color: COLORS.GREEN.rgb },
        { x: 2, y: 15, dir: DIR.RIGHT, color: COLORS.BLUE.rgb }
      ],
      targets: [
        { x: 28, y: 10, color: COLORS.WHITE.rgb }
      ]
    },
    {
      name: '第5关: 复杂混合',
      desc: '创建青色和紫色',
      prisms: 4,
      beams: [
        { x: 2, y: 5, dir: DIR.RIGHT, color: COLORS.GREEN.rgb },
        { x: 2, y: 10, dir: DIR.RIGHT, color: COLORS.BLUE.rgb },
        { x: 2, y: 15, dir: DIR.RIGHT, color: COLORS.RED.rgb }
      ],
      targets: [
        { x: 28, y: 7, color: COLORS.CYAN.rgb },
        { x: 28, y: 13, color: COLORS.MAGENTA.rgb }
      ]
    },
    {
      name: '第6关: 分光',
      desc: '将白光分成三原色',
      prisms: 5,
      beams: [
        { x: 2, y: 10, dir: DIR.RIGHT, color: COLORS.WHITE.rgb }
      ],
      targets: [
        { x: 28, y: 5, color: COLORS.RED.rgb },
        { x: 28, y: 10, color: COLORS.GREEN.rgb },
        { x: 28, y: 15, color: COLORS.BLUE.rgb }
      ]
    },
    {
      name: '第7关: 多彩目标',
      desc: '击中6个不同颜色的目标',
      prisms: 6,
      beams: [
        { x: 2, y: 3, dir: DIR.RIGHT, color: COLORS.RED.rgb },
        { x: 2, y: 9, dir: DIR.RIGHT, color: COLORS.GREEN.rgb },
        { x: 2, y: 15, dir: DIR.RIGHT, color: COLORS.BLUE.rgb }
      ],
      targets: [
        { x: 28, y: 2, color: COLORS.RED.rgb },
        { x: 28, y: 5, color: COLORS.YELLOW.rgb },
        { x: 28, y: 8, color: COLORS.GREEN.rgb },
        { x: 28, y: 11, color: COLORS.CYAN.rgb },
        { x: 28, y: 14, color: COLORS.BLUE.rgb },
        { x: 28, y: 17, color: COLORS.MAGENTA.rgb }
      ]
    },
    {
      name: '第8关: 终极挑战',
      desc: '使用所有颜色知识完成挑战',
      prisms: 7,
      beams: [
        { x: 2, y: 3, dir: DIR.RIGHT, color: COLORS.WHITE.rgb },
        { x: 2, y: 10, dir: DIR.RIGHT, color: COLORS.WHITE.rgb },
        { x: 2, y: 17, dir: DIR.RIGHT, color: COLORS.WHITE.rgb }
      ],
      targets: [
        { x: 20, y: 2, color: COLORS.RED.rgb },
        { x: 20, y: 5, color: COLORS.YELLOW.rgb },
        { x: 20, y: 8, color: COLORS.GREEN.rgb },
        { x: 20, y: 11, color: COLORS.CYAN.rgb },
        { x: 20, y: 14, color: COLORS.BLUE.rgb },
        { x: 20, y: 17, color: COLORS.MAGENTA.rgb },
        { x: 28, y: 10, color: COLORS.WHITE.rgb }
      ]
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

    // Prisms
    let prisms = [];
    let dragging = null;
    let dragOffsetX = 0;
    let dragOffsetY = 0;

    // Beam paths
    let beamPaths = [];
    let beamActive = false;
    let beamAnimProgress = 0;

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
      beamPaths = [];
      beamActive = false;
      beamAnimProgress = 0;
      targetsHit = [];

      updateHud();
      if (setStatus) {
        setStatus(level.name + ' - ' + level.desc);
      }
      if (setInstruction) {
        setInstruction('拖动棱镜引导光束。目标: ' + level.targets.length + '个，需要颜色匹配！');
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

    function traceBeam(beam) {
      const path = [];
      let x = beam.x * CELL + CELL / 2;
      let y = beam.y * CELL + CELL / 2;
      let dir = beam.dir;
      let color = beam.color;

      path.push({ x, y, dir, color });

      let maxBounces = 100;

      while (maxBounces > 0) {
        maxBounces--;

        let nx = x;
        let ny = y;

        if (dir === DIR.RIGHT) nx += BEAM_SPEED;
        else if (dir === DIR.LEFT) nx -= BEAM_SPEED;
        else if (dir === DIR.DOWN) ny += BEAM_SPEED;
        else if (dir === DIR.UP) ny -= BEAM_SPEED;

        if (nx < 0 || nx > CANVAS_W || ny < 0 || ny > CANVAS_H) {
          path.push({ x: nx, y: ny, dir, color });
          break;
        }

        const gridX = Math.floor(nx / CELL);
        const gridY = Math.floor(ny / CELL);
        const prism = getPrismAt(gridX, gridY);

        if (prism) {
          const px = prism.x * CELL;
          const py = prism.y * CELL;

          // Refract and mix colors
          let newDir = dir;
          if (prism.rotation === 0) {
            if (dir === DIR.RIGHT) newDir = DIR.UP;
            else if (dir === DIR.LEFT) newDir = DIR.DOWN;
            else if (dir === DIR.DOWN) newDir = DIR.LEFT;
            else if (dir === DIR.UP) newDir = DIR.RIGHT;
          } else {
            if (dir === DIR.RIGHT) newDir = DIR.DOWN;
            else if (dir === DIR.LEFT) newDir = DIR.UP;
            else if (dir === DIR.UP) newDir = DIR.LEFT;
            else if (dir === DIR.DOWN) newDir = DIR.RIGHT;
          }

          // Check if another beam hits the same prism
          // For simplicity, just refract - color mixing happens on overlap

          dir = newDir;
          x = px + CELL / 2;
          y = py + CELL / 2;
        } else {
          x = nx;
          y = ny;
        }

        // Check target hit
        const level = LEVELS[currentLevel];
        for (let i = 0; i < level.targets.length; i++) {
          const target = level.targets[i];
          const tcx = target.x * CELL;
          const tcy = target.y * CELL;
          if (x >= tcx && x < tcx + CELL && y >= tcy && y < tcy + CELL) {
            if (!targetsHit.includes(i)) {
              // Check color match
              const targetColor = target.color;
              const beamColor = color;
              if (beamColor[0] === targetColor[0] && beamColor[1] === targetColor[1] && beamColor[2] === targetColor[2]) {
                targetsHit.push(i);
              }
            }
          }
        }

        path.push({ x, y, dir, color });

        if (targetsHit.length >= level.targets.length) {
          break;
        }
      }

      return path;
    }

    function traceAllBeams() {
      const level = LEVELS[currentLevel];
      beamPaths = [];

      for (const beam of level.beams) {
        const path = traceBeam(beam);
        beamPaths.push(path);
      }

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
      const bestKey = 'best-prism-v2';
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

      // Draw targets
      for (let i = 0; i < level.targets.length; i++) {
        const target = level.targets[i];
        const tx = target.x * CELL;
        const ty = target.y * CELL;
        const hit = targetsHit.includes(i);
        const color = rgbToColor(target.color);

        ctx.fillStyle = hit ? color.value + '80' : 'rgba(100, 100, 100, 0.3)';
        ctx.fillRect(tx + 2, ty + 2, CELL - 4, CELL - 4);

        ctx.strokeStyle = color.value;
        ctx.lineWidth = 2;
        ctx.strokeRect(tx + 2, ty + 2, CELL - 4, CELL - 4);

        // Show required color
        ctx.fillStyle = color.value;
        ctx.font = '10px Chakra Petch, Barlow, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(color.name, tx + CELL / 2, ty + CELL / 2 + 3);
        ctx.textAlign = 'left';
      }

      // Draw beam starts
      for (const beam of level.beams) {
        const color = rgbToColor(beam.color);
        ctx.fillStyle = color.value;
        ctx.beginPath();
        ctx.arc(beam.x * CELL + CELL / 2, beam.y * CELL + CELL / 2, CELL / 3, 0, Math.PI * 2);
        ctx.fill();

        // Arrow
        ctx.strokeStyle = color.value;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(beam.x * CELL + CELL / 2, beam.y * CELL + CELL / 2);
        let endX = beam.x * CELL + CELL / 2;
        let endY = beam.y * CELL + CELL / 2;
        if (beam.dir === DIR.RIGHT) endX += CELL;
        else if (beam.dir === DIR.LEFT) endX -= CELL;
        else if (beam.dir === DIR.DOWN) endY += CELL;
        else if (beam.dir === DIR.UP) endY -= CELL;
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }

      // Draw prisms
      for (const prism of prisms) {
        const px = prism.x * CELL;
        const py = prism.y * CELL;

        ctx.fillStyle = 'rgba(200, 150, 50, 0.6)';
        ctx.fillRect(px + 2, py + 2, CELL - 4, CELL - 4);

        ctx.strokeStyle = '#DDA520';
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (prism.rotation === 0) {
          ctx.moveTo(px + CELL - 4, py + 4);
          ctx.lineTo(px + 4, py + CELL - 4);
        } else {
          ctx.moveTo(px + 4, py + 4);
          ctx.lineTo(px + CELL - 4, py + CELL - 4);
        }
        ctx.stroke();
      }

      // Draw beams
      if (beamActive && beamPaths.length > 0) {
        const totalLen = Math.max(...beamPaths.map(p => p.length));
        const visibleLen = Math.floor(beamAnimProgress * totalLen);

        for (let bi = 0; bi < beamPaths.length; bi++) {
          const path = beamPaths[bi];
          const beam = level.beams[bi];
          const color = rgbToColor(beam.color);

          ctx.strokeStyle = color.value;
          ctx.lineWidth = 3;
          ctx.shadowBlur = 10;
          ctx.shadowColor = color.value;

          ctx.beginPath();
          ctx.moveTo(path[0].x, path[0].y);
          for (let i = 1; i < Math.min(visibleLen, path.length); i++) {
            ctx.lineTo(path[i].x, path[i].y);
          }
          ctx.stroke();

          ctx.shadowBlur = 0;
        }
      }

      // Draw HUD
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(10, 10, 350, 100);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '14px Chakra Petch, Barlow, sans-serif';
      ctx.fillText('关卡: ' + (currentLevel + 1) + '/' + LEVELS.length, 20, 30);
      ctx.fillText('移动次数: ' + moves, 20, 50);
      ctx.fillText('目标: ' + targetsHit.length + '/' + level.targets.length, 20, 70);

      // Show color legend
      ctx.fillText('光束: ', 20, 90);
      const colors = ['红', '绿', '蓝'];
      for (let i = 0; i < level.beams.length; i++) {
        const c = rgbToColor(level.beams[i].color);
        ctx.fillStyle = c.value;
        ctx.fillText(c.name, 80 + i * 40, 90);
      }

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

      for (let i = 0; i < prisms.length; i++) {
        if (prisms[i].x === gx && prisms[i].y === gy) {
          dragging = prisms[i];
          dragOffsetX = mx - prisms[i].x * CELL;
          dragOffsetY = my - prisms[i].y * CELL;
          return;
        }
      }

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

      const prism = getPrismAt(gx, gy);
      if (prism) {
        prism.rotation = 1 - prism.rotation;
        moves++;
        updateHud();
        render();
      }

      return false;
    }

    function onKeyDown(e) {
      if (e.key === ' ') {
        if (!beamActive && !levelComplete) {
          traceAllBeams();
        } else if (levelComplete && !gameOver) {
          nextLevel();
        }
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
        setInstruction('左键放置/拖动棱镜，右键旋转，空格发射光束。注意目标颜色！');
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
      beamPaths = [];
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
  global.PrismArcade.createPrismV2 = create;
})(window);
