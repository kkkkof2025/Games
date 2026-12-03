/**
 * 神经链接 V2: 神经脉冲
 * Neural Link V2 - Fire pulses along connections before nodes time out
 */
(function (global) {
  'use strict';

  const NODE_RADIUS = 20;
  const TIMER_BAR_HEIGHT = 6;
  const PULSE_RADIUS = 8;
  const SPAWN_INTERVAL_BASE = 3500; // ms between new node spawns
  const SPAWN_INTERVAL_MIN = 1200;
  const INITIAL_TIME = 4000; // ms initial timer
  const TIME_DECAY = 200; // ms reduction per level
  const LEVEL_DURATION = 30000; // ms per level
  const PULSE_SCORE = 10;

  // Node colors for visual distinction
  const NODE_COLORS = [
    '#3cd0ff', '#ff6f61', '#ffc857', '#3ee58c',
    '#a78bfa', '#f472b6', '#34d399', '#fb923c'
  ];

  function createNeuralV2() {
    let canvas, ctx;
    let setHud, setStatus, setInstruction, setControls;
    let animFrame = null;
    let running = false, paused = false;

    // Game state
    let nodes = []; // {id, x, y, timer, maxTimer, color, connections: [{nodeId, weight}]}
    let connections = []; // {a, b} node ids
    let activePulses = []; // {x, y, targetX, targetY, progress, fromNode, toNode}
    let score = 0;
    let level = 1;
    let gameTime = 0;
    let lastTimestamp = 0;
    let spawnTimer = 0;
    let gameOver = false;
    let nodeIdCounter = 0;

    // Selection state for firing
    let selectedNode = null;
    let hoveredNode = -1;

    function init() {
      nodes = [];
      connections = [];
      activePulses = [];
      score = 0;
      level = 1;
      gameTime = 0;
      spawnTimer = 0;
      gameOver = false;
      nodeIdCounter = 0;
      selectedNode = null;

      // Spawn initial nodes
      spawnInitialNodes();
      updateHud();
    }

    function reset() {
      if (animFrame) cancelAnimationFrame(animFrame);
      init();
      draw();
    }

    function spawnInitialNodes() {
      // Spawn 5-7 initial nodes
      const count = 5 + Math.floor(Math.random() * 3);
      const placed = [];
      for (let i = 0; i < count; i++) {
        let x, y, attempts = 0;
        do {
          x = NODE_RADIUS * 3 + Math.random() * (canvas.width - NODE_RADIUS * 6);
          y = NODE_RADIUS * 3 + Math.random() * (canvas.height - NODE_RADIUS * 6);
          attempts++;
        } while (attempts < 20 && placed.some(p => {
          const dx = p.x - x, dy = p.y - y;
          return dx * dx + dy * dy < (NODE_RADIUS * 5) * (NODE_RADIUS * 5);
        }));
        placed.push({ x, y });

        const node = {
          id: nodeIdCounter++,
          x: x,
          y: y,
          timer: getInitialTimer(),
          maxTimer: getInitialTimer(),
          color: NODE_COLORS[i % NODE_COLORS.length],
          connections: []
        };
        nodes.push(node);
      }

      // Create initial connections (some nodes connect to others)
      // Build a roughly connected graph
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 280 && Math.random() < 0.45) {
            addConnection(nodes[i].id, nodes[j].id);
          }
        }
      }

      // Ensure graph is connected
      ensureConnected();
    }

    function getInitialTimer() {
      return Math.max(2000, INITIAL_TIME - (level - 1) * TIME_DECAY);
    }

    function ensureConnected() {
      // Simple BFS to check connectivity
      if (nodes.length === 0) return;
      const visited = new Set();
      const queue = [nodes[0].id];
      visited.add(nodes[0].id);

      while (queue.length > 0) {
        const id = queue.shift();
        const node = nodes.find(n => n.id === id);
        if (!node) continue;
        for (const conn of node.connections) {
          if (!visited.has(conn.nodeId)) {
            visited.add(conn.nodeId);
            queue.push(conn.nodeId);
          }
        }
      }

      // Find unvisited nodes and connect them to visited ones
      for (const node of nodes) {
        if (!visited.has(node.id)) {
          // Find nearest visited node
          let best = null, bestDist = Infinity;
          for (const nid of visited) {
            const other = nodes.find(n => n.id === nid);
            const dx = node.x - other.x, dy = node.y - other.y;
            const d = dx * dx + dy * dy;
            if (d < bestDist) { bestDist = d; best = other; }
          }
          if (best) {
            addConnection(node.id, best.id);
            visited.add(node.id);
          }
        }
      }
    }

    function addConnection(idA, idB) {
      if (idA === idB) return;
      const aNode = nodes.find(n => n.id === idA);
      const bNode = nodes.find(n => n.id === idB);
      if (!aNode || !bNode) return;
      // Check if connection already exists
      const exists = aNode.connections.some(c => c.nodeId === idB);
      if (exists) return;
      aNode.connections.push({ nodeId: idB });
      bNode.connections.push({ nodeId: idA });
      connections.push({ a: idA, b: idB });
    }

    function spawnNewNode() {
      // Pick a location near existing nodes but with some separation
      let x, y, attempts = 0;
      const margin = NODE_RADIUS * 4;
      do {
        x = margin + Math.random() * (canvas.width - margin * 2);
        y = margin + Math.random() * (canvas.height - margin * 2);
        attempts++;
      } while (attempts < 30 && nodes.some(n => {
        const dx = n.x - x, dy = n.y - y;
        return dx * dx + dy * dy < (NODE_RADIUS * 4) * (NODE_RADIUS * 4);
      }));

      const node = {
        id: nodeIdCounter++,
        x: x,
        y: y,
        timer: getInitialTimer(),
        maxTimer: getInitialTimer(),
        color: NODE_COLORS[Math.floor(Math.random() * NODE_COLORS.length)],
        connections: []
      };
      nodes.push(node);

      // Connect to 1-2 nearby existing nodes
      const nearby = nodes
        .filter(n => n.id !== node.id)
        .map(n => ({ node: n, dist: Math.sqrt((n.x - x) ** 2 + (n.y - y) ** 2) }))
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 3 + Math.floor(Math.random() * 2));

      for (const nb of nearby) {
        if (nb.dist < 320) {
          addConnection(node.id, nb.node.id);
        }
      }

      // If node ends up with no connections, force connect to nearest
      if (node.connections.length === 0 && nodes.length > 1) {
        const nearest = nodes
          .filter(n => n.id !== node.id)
          .reduce((best, n) => {
            const d = Math.sqrt((n.x - x) ** 2 + (n.y - y) ** 2);
            return d < best.dist ? { node: n, dist: d } : best;
          }, { node: null, dist: Infinity });
        if (nearest.node) addConnection(node.id, nearest.node.id);
      }
    }

    function updateHud() {
      setHud({
        score: score,
        lives: nodes.length,
        level: level,
        state: gameOver ? '游戏结束' : '进行中'
      });
    }

    function nodeAtPosition(x, y) {
      for (let i = nodes.length - 1; i >= 0; i--) {
        const n = nodes[i];
        const dx = x - n.x, dy = y - n.y;
        if (dx * dx + dy * dy <= (NODE_RADIUS + 10) * (NODE_RADIUS + 10)) {
          return i;
        }
      }
      return -1;
    }

    function areConnected(idA, idB) {
      const node = nodes.find(n => n.id === idA);
      return node && node.connections.some(c => c.nodeId === idB);
    }

    function firePulse(idA, idB) {
      const nodeA = nodes.find(n => n.id === idA);
      const nodeB = nodes.find(n => n.id === idB);
      if (!nodeA || !nodeB) return;

      // Create pulse animation
      activePulses.push({
        x: nodeA.x,
        y: nodeA.y,
        targetX: nodeB.x,
        targetY: nodeB.y,
        progress: 0,
        speed: 0.015 + Math.random() * 0.005,
        color: nodeA.color,
        fromId: idA,
        toId: idB
      });

      // Reset timers on both nodes
      nodeA.timer = nodeA.maxTimer;
      nodeB.timer = nodeB.maxTimer;

      score += PULSE_SCORE;
      updateHud();
    }

    function onNodeClick(nodeIndex) {
      const node = nodes[nodeIndex];
      if (selectedNode === null) {
        selectedNode = nodeIndex;
        draw();
      } else if (selectedNode === nodeIndex) {
        selectedNode = null;
        draw();
      } else {
        const selNode = nodes[selectedNode];
        if (areConnected(selNode.id, node.id)) {
          firePulse(selNode.id, node.id);
        } else {
          // Not connected - switch selection
          selectedNode = nodeIndex;
          draw();
          return;
        }
        selectedNode = null;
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

      // Grid lines for neural feel
      ctx.save();
      ctx.strokeStyle = 'rgba(60, 208, 255, 0.04)';
      ctx.lineWidth = 1;
      const step = 40;
      for (let x = step; x < canvas.width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = step; y < canvas.height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawConnections() {
      connections.forEach(conn => {
        const a = nodes.find(n => n.id === conn.a);
        const b = nodes.find(n => n.id === conn.b);
        if (!a || !b) return;

        // Animated pulse line glow
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = 'rgba(60, 208, 255, 0.18)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      });
    }

    function drawActivePulses() {
      activePulses.forEach(p => {
        const currentX = p.x + (p.targetX - p.x) * p.progress;
        const currentY = p.y + (p.targetY - p.y) * p.progress;

        // Glow
        ctx.save();
        const glow = ctx.createRadialGradient(currentX, currentY, 0, currentX, currentY, PULSE_RADIUS * 2.5);
        glow.addColorStop(0, p.color);
        glow.addColorStop(0.4, p.color + '88');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(currentX, currentY, PULSE_RADIUS * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Core
        ctx.save();
        ctx.beginPath();
        ctx.arc(currentX, currentY, PULSE_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(currentX, currentY, PULSE_RADIUS * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.restore();
      });
    }

    function drawNodes() {
      nodes.forEach((node, i) => {
        const isSelected = i === selectedNode;
        const isHovered = i === hoveredNode;

        // Timer bar background
        const barW = NODE_RADIUS * 2.2;
        const barH = TIMER_BAR_HEIGHT;
        const barX = node.x - barW / 2;
        const barY = node.y - NODE_RADIUS - barH - 3;
        const timerRatio = Math.max(0, node.timer / node.maxTimer);

        ctx.save();
        // Bar background
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(barX, barY, barW, barH);
        // Timer fill
        let barColor = '#3ee58c';
        if (timerRatio < 0.5) barColor = '#ffc857';
        if (timerRatio < 0.25) barColor = '#ff6f61';
        ctx.fillStyle = barColor;
        ctx.fillRect(barX, barY, barW * timerRatio, barH);
        ctx.restore();

        // Node body
        const r = isSelected ? NODE_RADIUS + 6 : (isHovered ? NODE_RADIUS + 3 : NODE_RADIUS);

        if (isSelected) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(node.x, node.y, r + 10, 0, Math.PI * 2);
          const glow = ctx.createRadialGradient(node.x, node.y, r, node.x, node.y, r + 14);
          glow.addColorStop(0, node.color + 'aa');
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.fill();
          ctx.restore();
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fillStyle = node.color + 'cc';
        ctx.fill();
        ctx.strokeStyle = isSelected ? '#fff' : node.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner core
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
      });
    }

    function drawInfo() {
      ctx.save();
      ctx.fillStyle = '#e6f5ff';
      ctx.font = 'bold 16px "Chakra Petch", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('等级: ' + level, 16, 28);
      ctx.fillStyle = '#ffc857';
      ctx.font = '14px "Barlow", sans-serif';
      ctx.fillText('点击两个相连的节点发射脉冲', 16, 50);
      if (selectedNode !== null) {
        ctx.fillStyle = '#3cd0ff';
        ctx.fillText('已选节点 #' + nodes[selectedNode].id + '，再点击相连节点', 16, 72);
      }
      ctx.restore();
    }

    function drawGameOver() {
      ctx.save();
      ctx.fillStyle = 'rgba(3,23,34,0.82)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ff6f61';
      ctx.font = 'bold 48px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠️ 信号中断', canvas.width / 2, canvas.height / 2 - 30);
      ctx.fillStyle = '#e6f5ff';
      ctx.font = 'bold 28px "Chakra Petch", sans-serif';
      ctx.fillText('最终得分: ' + score, canvas.width / 2, canvas.height / 2 + 20);
      ctx.fillStyle = '#ffc857';
      ctx.font = '20px "Barlow", sans-serif';
      ctx.fillText('最高纪录: ' + localStorage.getItem('best-neural-v2') + ' | 等级: ' + level, canvas.width / 2, canvas.height / 2 + 55);
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBackground();
      drawConnections();
      drawActivePulses();
      drawNodes();
      drawInfo();
      if (gameOver) {
        drawGameOver();
      }
    }

    function update(dt) {
      if (paused || gameOver) return;

      gameTime += dt;

      // Level progression
      const newLevel = Math.floor(gameTime / LEVEL_DURATION) + 1;
      if (newLevel > level) {
        level = newLevel;
        setStatus('等级提升至 ' + level + '！节点Timer缩短！');
      }

      // Spawn new nodes
      const spawnInterval = Math.max(SPAWN_INTERVAL_MIN, SPAWN_INTERVAL_BASE - (level - 1) * 300);
      spawnTimer += dt;
      if (spawnTimer >= spawnInterval) {
        spawnTimer = 0;
        if (nodes.length < 18) {
          spawnNewNode();
        }
      }

      // Update node timers (dt and timer both in ms)
      for (const node of nodes) {
        node.timer -= dt;
        if (node.timer <= 0) {
          gameOver = true;
          setStatus('⚠️ 节点 #' + node.id + ' 超时！游戏结束');
          // Save best
          const best = parseInt(localStorage.getItem('best-neural-v2') || '0', 10);
          if (score > best) {
            localStorage.setItem('best-neural-v2', String(score));
            setStatus('🎉 新纪录: ' + score + ' 分！');
          }
          setControls({ startDisabled: true, pauseDisabled: true });
          draw();
          return;
        }
      }

      // Update active pulses
      for (let i = activePulses.length - 1; i >= 0; i--) {
        const p = activePulses[i];
        p.progress += p.speed;
        if (p.progress >= 1) {
          activePulses.splice(i, 1);
        }
      }

      updateHud();
      draw();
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

    function onClick(e) {
      if (!running || paused || gameOver) return;
      const pos = getCanvasPos(e);
      const idx = nodeAtPosition(pos.x, pos.y);
      if (idx >= 0) {
        onNodeClick(idx);
      }
    }

    function onMouseMove(e) {
      const pos = getCanvasPos(e);
      const prev = hoveredNode;
      hoveredNode = nodeAtPosition(pos.x, pos.y);
      if (prev !== hoveredNode) draw();
    }

    function onMouseLeave() {
      if (hoveredNode !== -1) {
        hoveredNode = -1;
        draw();
      }
    }

    function tick(timestamp) {
      if (!running) return;
      if (!paused) {
        const dt = lastTimestamp ? timestamp - lastTimestamp : 16;
        lastTimestamp = timestamp;
        update(dt);
      }
      animFrame = requestAnimationFrame(tick);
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
        if (gameOver) return;
        running = true;
        paused = false;
        lastTimestamp = 0;
        setStatus('点击两个相连的节点发射脉冲！');
        setControls({ startDisabled: true, pauseDisabled: false });
        animFrame = requestAnimationFrame(tick);
      },
      togglePause() {
        if (!running) return;
        paused = !paused;
        setControls({ pauseLabel: paused ? '继续' : '暂停', pauseDisabled: false });
        setStatus(paused ? '已暂停' : '点击两个相连的节点发射脉冲！');
        if (!paused) lastTimestamp = 0;
      },
      restart() {
        if (animFrame) cancelAnimationFrame(animFrame);
        running = false;
        paused = false;
        gameOver = false;
        init();
        setStatus('点击开始');
        setControls({ startDisabled: false, pauseDisabled: true, pauseLabel: '暂停' });
        draw();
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
  global.NeuralArcade.createNeuralV2 = createNeuralV2;
})(window);