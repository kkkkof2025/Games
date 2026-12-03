/**
 * 神经链接 V1: 网络构建
 * Neural Link V1 - Connect matching nodes without crossing lines
 */
(function (global) {
  'use strict';

  // Color palette for nodes
  const COLORS = [
    '#3cd0ff', // cyan
    '#ff6f61', // coral
    '#ffc857', // gold
    '#3ee58c', // green
    '#a78bfa', // purple
    '#f472b6', // pink
  ];

  // Level configuration: [numColors, nodesPerColor, gridCols, gridRows]
  const LEVELS = [
    { numColors: 3, nodesPerColor: 4, cols: 5, rows: 4 },
    { numColors: 3, nodesPerColor: 4, cols: 6, rows: 4 },
    { numColors: 4, nodesPerColor: 4, cols: 6, rows: 5 },
    { numColors: 5, nodesPerColor: 4, cols: 7, rows: 5 },
    { numColors: 6, nodesPerColor: 4, cols: 8, rows: 5 },
  ];

  const NODE_RADIUS = 22;
  const SELECTED_RADIUS = 30;
  const CONNECTION_WIDTH = 3;

  function createNeuralV1() {
    let canvas, ctx;
    let setHud, setStatus, setInstruction, setControls;
    let animFrame = null;
    let running = false, paused = false;

    // Game state
    let nodes = [];
    let connections = []; // [{a, b, colorIndex}]
    let selectedNode = null; // index in nodes
    let level = 0; // 0-indexed
    let score = 0;
    let crossings = 0;
    let totalConnections = 0;
    let gameOver = false;
    let levelComplete = false;
    let levelCompleteTimer = 0;
    let hoverNode = -1;

    // Level transition overlay
    let overlayAlpha = 0;
    let showOverlay = false;
    let overlayText = '';

    // Anim
    let pulseTime = 0;

    function init() {
      buildLevel(level);
    }

    function buildLevel(lvl) {
      const cfg = LEVELS[Math.min(lvl, LEVELS.length - 1)];
      const totalNodes = cfg.numColors * cfg.nodesPerColor;

      // Build node positions in a grid with some jitter
      const marginX = 80;
      const marginY = 80;
      const availW = canvas.width - marginX * 2;
      const availH = canvas.height - marginY * 2;
      const cellW = availW / cfg.cols;
      const cellH = availH / cfg.rows;

      // Generate all node positions as grid points
      const positions = [];
      for (let c = 0; c < cfg.cols; c++) {
        for (let r = 0; r < cfg.rows; r++) {
          const x = marginX + c * cellW + cellW / 2 + (Math.random() - 0.5) * cellW * 0.4;
          const y = marginY + r * cellH + cellH / 2 + (Math.random() - 0.5) * cellH * 0.4;
          positions.push({ x, y });
        }
      }

      // Shuffle positions
      shuffleArray(positions);

      // Create nodes: for each color, take nodesPerColor positions
      nodes = [];
      for (let c = 0; c < cfg.numColors; c++) {
        for (let n = 0; n < cfg.nodesPerColor; n++) {
          const pos = positions.pop();
          nodes.push({
            x: pos.x,
            y: pos.y,
            colorIndex: c,
            color: COLORS[c % COLORS.length],
            paired: false,
            pairIndex: -1, // index of matched node
          });
        }
      }

      // Establish pair indices (same color nodes are pairs)
      // After buildLevel, pair each color's nodes
      // For each color, first node pairs with second, etc.
      for (let c = 0; c < cfg.numColors; c++) {
        const colorNodes = nodes.filter(n => n.colorIndex === c);
        // Pair them sequentially
        for (let n = 0; n < colorNodes.length; n += 2) {
          if (n + 1 < colorNodes.length) {
            colorNodes[n].pairIndex = nodes.indexOf(colorNodes[n + 1]);
            colorNodes[n + 1].pairIndex = nodes.indexOf(colorNodes[n]);
          }
        }
      }

      connections = [];
      selectedNode = null;
      crossings = 0;
      totalConnections = 0;
      levelComplete = false;
      levelCompleteTimer = 0;
      showOverlay = false;
      overlayAlpha = 0;

      const expectedPairs = cfg.numColors * (cfg.nodesPerColor / 2);
      setStatus('第 ' + (lvl + 1) + ' 关 | 需连接 ' + expectedPairs + ' 对 | 颜色：' + cfg.numColors);
      updateHud();
      draw();
    }

    function shuffleArray(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    }

    function reset() {
      score = 0;
      level = 0;
      gameOver = false;
      buildLevel(level);
    }

    function updateHud() {
      const cfg = LEVELS[Math.min(level, LEVELS.length - 1)];
      const expectedPairs = cfg ? cfg.numColors * (cfg.nodesPerColor / 2) : 0;
      setHud({
        score: score,
        lives: totalConnections + '/' + expectedPairs,
        level: level + 1,
        state: gameOver ? '游戏结束' : levelComplete ? '关卡完成！' : '进行中'
      });
    }

    // Line intersection test: segment (x1,y1)-(x2,y2) vs (x3,y3)-(x4,y4)
    function segmentsIntersect(x1, y1, x2, y2, x3, y3, x4, y4) {
      const denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
      if (Math.abs(denom) < 1e-9) return false; // parallel
      const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denom;
      const ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / denom;
      return ua > 0.02 && ua < 0.98 && ub > 0.02 && ub < 0.98;
    }

    function countCrossings(newConn) {
      let count = 0;
      for (let i = 0; i < connections.length; i++) {
        const c = connections[i];
        const nA = nodes[c.a], nB = nodes[c.b];
        const newA = nodes[newConn.a], newB = nodes[newConn.b];
        if (segmentsIntersect(nA.x, nA.y, nB.x, nB.y, newA.x, newA.y, newB.x, newB.y)) {
          count++;
        }
      }
      return count;
    }

    function onNodeClick(nodeIndex) {
      const node = nodes[nodeIndex];
      if (node.paired) return;

      if (selectedNode === null) {
        // First selection
        selectedNode = nodeIndex;
        draw();
      } else if (selectedNode === nodeIndex) {
        // Deselect
        selectedNode = null;
        draw();
      } else {
        // Second selection - check if same color and same pair group
        const first = nodes[selectedNode];
        if (first.colorIndex !== node.colorIndex) {
          // Wrong color - switch selection
          selectedNode = nodeIndex;
          draw();
          return;
        }
        // Check if these two are already connected (to same node)
        const alreadyConn = connections.find(c =>
          (c.a === selectedNode && c.b === nodeIndex) ||
          (c.b === selectedNode && c.a === nodeIndex)
        );
        if (alreadyConn) {
          // Already connected - deselect
          selectedNode = null;
          draw();
          return;
        }

        // Check crossings
        const newConn = { a: selectedNode, b: nodeIndex, colorIndex: first.colorIndex };
        const crossCount = countCrossings(newConn);

        // Make connection
        connections.push(newConn);
        totalConnections++;
        score += 100;
        if (crossCount > 0) {
          score -= 20 * crossCount;
          crossings += crossCount;
        }
        node.paired = true;
        first.paired = true;
        selectedNode = null;

        // Check if level complete
        const cfg = LEVELS[Math.min(level, LEVELS.length - 1)];
        const expectedPairs = cfg.numColors * (cfg.nodesPerColor / 2);
        if (totalConnections >= expectedPairs) {
          levelComplete = true;
          levelCompleteTimer = 120; // frames to show overlay
          showOverlay = true;
          overlayAlpha = 0;
          overlayText = '🎉 第 ' + (level + 1) + ' 关完成！';
          // Level complete bonus
          score += 200 - crossings * 10;
          if (score < 0) score = 0;

          setStatus('恭喜通关！交叉：' + crossings + ' 次 | 得分：' + score);
          setControls({ startDisabled: true, pauseDisabled: true });

          // Save best score for this level
          const bestKey = 'best-neural-v1-level' + level;
          const prev = parseInt(localStorage.getItem(bestKey) || '0', 10);
          if (score > prev) localStorage.setItem(bestKey, String(score));

          // Save total best
          const totalBest = parseInt(localStorage.getItem('best-neural-v1') || '0', 10);
          if (score > totalBest) localStorage.setItem('best-neural-v1', String(score));
        }

        updateHud();
        draw();
      }
    }

    function drawBackground() {
      const grad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.7
      );
      grad.addColorStop(0, '#0c2433');
      grad.addColorStop(1, '#031722');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    function drawConnections() {
      connections.forEach(conn => {
        const a = nodes[conn.a], b = nodes[conn.b];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = a.color;
        ctx.lineWidth = CONNECTION_WIDTH;
        ctx.globalAlpha = 0.7;
        ctx.stroke();
        ctx.globalAlpha = 1;
      });
    }

    function drawNodes() {
      nodes.forEach((node, i) => {
        const isSelected = i === selectedNode;
        const isHovered = i === hoverNode && !node.paired;
        const r = isSelected ? SELECTED_RADIUS : (isHovered ? NODE_RADIUS + 4 : NODE_RADIUS);

        // Glow effect for selected
        if (isSelected) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(node.x, node.y, r + 8, 0, Math.PI * 2);
          const glow = ctx.createRadialGradient(node.x, node.y, r, node.x, node.y, r + 12);
          glow.addColorStop(0, node.color + 'aa');
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.fill();
          ctx.restore();
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fillStyle = node.paired ? node.color + '55' : node.color;
        ctx.fill();
        ctx.strokeStyle = node.paired ? node.color + '88' : '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner dot
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = node.paired ? node.color : '#fff';
        ctx.fill();
      });
    }

    function drawLevelInfo() {
      const cfg = LEVELS[Math.min(level, LEVELS.length - 1)];
      ctx.save();
      ctx.fillStyle = '#e6f5ff';
      ctx.font = 'bold 16px "Chakra Petch", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('第 ' + (level + 1) + ' 关 / 共 ' + LEVELS.length + ' 关', 16, 30);
      ctx.fillStyle = '#ffc857';
      ctx.fillText('交叉: ' + crossings + ' 次', 16, 52);
      if (gameOver) {
        ctx.fillStyle = '#ff6f61';
        ctx.fillText('游戏结束', 16, 74);
      }
      ctx.restore();
    }

    function drawOverlay() {
      if (!showOverlay) return;
      ctx.save();
      ctx.globalAlpha = overlayAlpha;
      ctx.fillStyle = 'rgba(3,23,34,0.82)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = Math.min(overlayAlpha, 0.95);
      ctx.fillStyle = '#3ee58c';
      ctx.font = 'bold 36px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(overlayText, canvas.width / 2, canvas.height / 2 - 20);
      ctx.fillStyle = '#e6f5ff';
      ctx.font = 'bold 20px "Chakra Petch", sans-serif';
      ctx.fillText('得分: ' + score, canvas.width / 2, canvas.height / 2 + 20);
      ctx.fillStyle = '#9db9c9';
      ctx.font = '16px "Barlow", sans-serif';
      ctx.fillText('3秒后进入下一关...', canvas.width / 2, canvas.height / 2 + 50);
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBackground();
      drawConnections();
      drawNodes();
      drawLevelInfo();
      drawOverlay();
    }

    function tick() {
      if (!running || paused) return;
      pulseTime += 0.05;

      if (showOverlay && levelCompleteTimer > 0) {
        levelCompleteTimer--;
        overlayAlpha = Math.min(overlayAlpha + 0.04, 0.92);
        if (levelCompleteTimer <= 0 && level < LEVELS.length - 1) {
          // Advance to next level
          level++;
          levelComplete = false;
          showOverlay = false;
          overlayAlpha = 0;
          buildLevel(level);
        } else if (levelCompleteTimer <= 0 && level >= LEVELS.length - 1) {
          // All levels complete
          gameOver = true;
          showOverlay = false;
          const best = parseInt(localStorage.getItem('best-neural-v1') || '0', 10);
          overlayText = '🏆 全部通关！总分：' + score + (score >= best ? ' (新纪录！)' : '');
          showOverlay = true;
          overlayAlpha = 0;
          levelCompleteTimer = 9999;
        }
      }

      draw();
      animFrame = requestAnimationFrame(tick);
    }

    function getCanvasPos(e) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      };
    }

    function nodeAtPosition(x, y) {
      for (let i = nodes.length - 1; i >= 0; i--) {
        const node = nodes[i];
        const dx = x - node.x, dy = y - node.y;
        if (dx * dx + dy * dy <= (NODE_RADIUS + 8) * (NODE_RADIUS + 8)) {
          return i;
        }
      }
      return -1;
    }

    function onClick(e) {
      if (!running || paused) return;
      if (showOverlay && levelCompleteTimer > 0) return;
      const pos = getCanvasPos(e);
      const idx = nodeAtPosition(pos.x, pos.y);
      if (idx >= 0 && !nodes[idx].paired) {
        onNodeClick(idx);
      }
    }

    function onMouseMove(e) {
      const pos = getCanvasPos(e);
      const prev = hoverNode;
      hoverNode = nodeAtPosition(pos.x, pos.y);
      if (hoverNode >= 0 && nodes[hoverNode].paired) hoverNode = -1;
      if (prev !== hoverNode) draw();
    }

    function onMouseLeave() {
      if (hoverNode !== -1) {
        hoverNode = -1;
        draw();
      }
    }

    function tickOverlayWhenPaused() {
      if (running && !paused && showOverlay && levelCompleteTimer > 0) {
        // handled in tick
      }
    }

    // Public API
    return {
      mount(options) {
        canvas = options.canvas;
        setHud = options.setHud;
        setStatus = options.setStatus;
        setInstruction = options.setInstruction;
        setControls = options.setControls;
        ctx = canvas.getContext('2d');
        init();
        canvas.addEventListener('click', onClick);
        canvas.addEventListener('mousemove', onMouseMove);
        canvas.addEventListener('mouseleave', onMouseLeave);
      },
      start() {
        if (gameOver && levelCompleteTimer <= 0 && level >= LEVELS.length - 1) return;
        running = true;
        paused = false;
        setStatus('点击两个相同颜色的节点进行连接');
        setControls({ startDisabled: true, pauseDisabled: false });
        tick();
      },
      togglePause() {
        if (!running) return;
        paused = !paused;
        setControls({ pauseLabel: paused ? '继续' : '暂停', pauseDisabled: false });
        setStatus(paused ? '已暂停' : '点击两个相同颜色的节点进行连接');
        if (!paused) tick();
      },
      restart() {
        if (animFrame) cancelAnimationFrame(animFrame);
        running = false;
        paused = false;
        gameOver = false;
        levelComplete = false;
        selectedNode = null;
        reset();
        setStatus('点击开始');
        setControls({ startDisabled: false, pauseDisabled: true, pauseLabel: '暂停' });
      },
      destroy() {
        if (animFrame) cancelAnimationFrame(animFrame);
        canvas.removeEventListener('click', onClick);
        canvas.removeEventListener('mousemove', onMouseMove);
        canvas.removeEventListener('mouseleave', onMouseLeave);
        running = false;
      }
    };
  }

  global.NeuralArcade = global.NeuralArcade || {};
  global.NeuralArcade.createNeuralV1 = createNeuralV1;
})(window);