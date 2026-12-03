/**
 * Data Stream V1 - Classic Mode
 * 经典模式：4车道，过滤数据包，接受绿色+10，拒绝红色+10，错误-1生命
 */
(function createStreamV1(global) {
  const CANVAS_WIDTH = 960;
  const CANVAS_HEIGHT = 540;
  const LANE_COUNT = 4;
  const LANE_HEIGHT = CANVAS_HEIGHT / LANE_COUNT;
  const PACKET_WIDTH = 60;
  const PACKET_HEIGHT = 40;
  const PACKET_SPEED_INIT = 2;
  const PACKET_SPAWN_INTERVAL_INIT = 120; // frames
  
  const COLORS = {
    bg: '#0a0a0a',
    lane: '#0d1f0d',
    laneBorder: '#00ff41',
    packet: {
      red: '#ef4444',    // malware
      green: '#22c55e',  // safe
      blue: '#3b82f6'    // unknown
    },
    gate: '#00ff41',
    text: '#00ff41',
    textDim: '#00cc33'
  };
  
  const POINTS = {
    correctAccept: 10,   // accept green
    correctReject: 10,   // reject red
    wrong: -1,           // wrong action
    miss: -1             // let packet pass without action
  };
  
  const LEVEL_UP_SCORE = 100;

  function createGame() {
    let canvas, ctx;
    let packets, gateLane, score, lives, level, speed;
    let packetSpawnTimer, packetSpawnInterval;
    let gameLoop, isRunning, isPaused;
    let setHud, setStatus, setInstruction;
    let frameCount;
    let bestScore = 0;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;
      setInstruction = options.setInstruction;

      bestScore = parseInt(localStorage.getItem('best-data-stream') || '0', 10);
      
      reset();
      draw();
      setStatus('按"开始"开始游戏');
      setInstruction('↑↓ 移动滤网 | 空格 接受 | X 拒绝');
    }

    function reset() {
      packets = [];
      gateLane = 0;
      score = 0;
      lives = 3;
      level = 1;
      speed = PACKET_SPEED_INIT;
      packetSpawnTimer = 0;
      packetSpawnInterval = PACKET_SPAWN_INTERVAL_INIT;
      frameCount = 0;
      isRunning = false;
      isPaused = false;
      updateHud();
    }

    function spawnPacket() {
      const lane = Math.floor(Math.random() * LANE_COUNT);
      const types = ['red', 'green', 'blue'];
      const type = types[Math.floor(Math.random() * types.length)];
      
      packets.push({
        x: CANVAS_WIDTH,
        y: lane * LANE_HEIGHT + (LANE_HEIGHT - PACKET_HEIGHT) / 2,
        lane: lane,
        type: type,
        width: PACKET_WIDTH,
        height: PACKET_HEIGHT,
        processed: false
      });
    }

    function updateHud() {
      setHud({ 
        score, 
        lives, 
        level,
        state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲'
      });
    }

    function draw() {
      // 背景
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // 车道
      for (let i = 0; i < LANE_COUNT; i++) {
        const y = i * LANE_HEIGHT;
        
        // 车道背景
        ctx.fillStyle = COLORS.lane;
        ctx.fillRect(0, y, CANVAS_WIDTH, LANE_HEIGHT);
        
        // 车道边框
        ctx.strokeStyle = COLORS.laneBorder;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // 数据包
      packets.forEach(packet => {
        ctx.fillStyle = COLORS.packet[packet.type];
        ctx.fillRect(packet.x, packet.y, packet.width, packet.height);
        
        // 数据包边框
        ctx.strokeStyle = COLORS.text;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.5;
        ctx.strokeRect(packet.x, packet.y, packet.width, packet.height);
        ctx.globalAlpha = 1;
        
        // 类型标签
        ctx.fillStyle = COLORS.text;
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        const label = packet.type === 'red' ? 'M' : packet.type === 'green' ? 'S' : '?';
        ctx.fillText(label, packet.x + packet.width / 2, packet.y + packet.height / 2 + 3);
      });

      // 滤网（当前车道）
      const gateX = 50;
      const gateY = gateLane * LANE_HEIGHT;
      ctx.strokeStyle = COLORS.gate;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(gateX, gateY);
      ctx.lineTo(gateX, gateY + LANE_HEIGHT);
      ctx.stroke();
      
      // 滤网箭头
      ctx.fillStyle = COLORS.gate;
      ctx.beginPath();
      ctx.moveTo(gateX - 10, gateY + LANE_HEIGHT / 2);
      ctx.lineTo(gateX + 5, gateY + LANE_HEIGHT / 2 - 10);
      ctx.lineTo(gateX + 5, gateY + LANE_HEIGHT / 2 + 10);
      ctx.fill();

      // 分数和生命
      ctx.fillStyle = COLORS.text;
      ctx.font = '14px monospace';
      ctx.textAlign = 'right';
      ctx.fillText('分数: ' + score, CANVAS_WIDTH - 20, 25);
      ctx.fillText('生命: ' + '♥'.repeat(lives), CANVAS_WIDTH - 20, 45);
      ctx.fillText('关卡: ' + level, CANVAS_WIDTH - 20, 65);
      ctx.fillText('最高: ' + bestScore, CANVAS_WIDTH - 20, 85);

      // 操作提示
      ctx.textAlign = 'left';
      ctx.fillStyle = COLORS.textDim;
      ctx.font = '12px monospace';
      ctx.fillText('↑↓ 移动  空格=接受  X=拒绝', 20, CANVAS_HEIGHT - 20);
    }

    function update() {
      frameCount++;
      
      // 生成数据包
      packetSpawnTimer++;
      if (packetSpawnTimer >= packetSpawnInterval) {
        spawnPacket();
        packetSpawnTimer = 0;
      }

      // 移动数据包
      for (let i = packets.length - 1; i >= 0; i--) {
        packets[i].x -= speed;
        
        // 检查是否通过滤网
        if (!packets[i].processed && packets[i].x <= 70 && packets[i].x >= 30) {
          // 在当前滤网位置，等待玩家操作
          continue;
        }
        
        // 数据包离开屏幕
        if (packets[i].x + packets[i].width < 0) {
          if (!packets[i].processed) {
            // 未处理的数据包通过
            score = Math.max(0, score + POINTS.miss);
            setStatus('未处理的数据包通过！-1');
          }
          packets.splice(i, 1);
        }
      }

      // 检查关卡升级
      if (score >= level * LEVEL_UP_SCORE && score > 0) {
        level++;
        speed += 0.5;
        packetSpawnInterval = Math.max(40, packetSpawnInterval - 10);
        setStatus('关卡 ' + level + '！速度提升！');
        updateHud();
      }

      draw();
    }

    function acceptPacket() {
      const packetAtGate = packets.find(p => 
        !p.processed && 
        p.lane === gateLane && 
        p.x <= 150 && 
        p.x >= 0
      );

      if (packetAtGate) {
        packetAtGate.processed = true;
        
        if (packetAtGate.type === 'green') {
          score += POINTS.correctAccept;
          setStatus('✓ 正确接受安全数据包！+10');
        } else {
          score = Math.max(0, score + POINTS.wrong);
          setStatus('✗ 错误！');
          if (packetAtGate.type === 'red') {
            setStatus('✗ 接受了恶意软件！-1');
          } else {
            setStatus('✗ 接受了未知数据包！-1');
          }
        }
        
        updateHud();
      }
    }

    function rejectPacket() {
      const packetAtGate = packets.find(p => 
        !p.processed && 
        p.lane === gateLane && 
        p.x <= 150 && 
        p.x >= 0
      );

      if (packetAtGate) {
        packetAtGate.processed = true;
        
        if (packetAtGate.type === 'red') {
          score += POINTS.correctReject;
          setStatus('✓ 正确拒绝恶意软件！+10');
        } else {
          score = Math.max(0, score + POINTS.wrong);
          if (packetAtGate.type === 'green') {
            setStatus('✗ 拒绝了安全数据包！-1');
          } else {
            setStatus('✗ 拒绝了未知数据包！-1');
          }
        }
        
        updateHud();
      }
    }

    function gameOver() {
      isRunning = false;
      clearInterval(gameLoop);
      setStatus('游戏结束！得分：' + score);
      updateHud();
      
      if (score > bestScore) {
        bestScore = score;
        localStorage.setItem('best-data-stream', String(bestScore));
        setStatus('游戏结束！新纪录：' + score + '！');
      }
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      updateHud();
      setStatus('游戏中 - 过滤数据流！');
      gameLoop = setInterval(update, 1000 / 60);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      if (isPaused) {
        clearInterval(gameLoop);
        setStatus('已暂停');
      } else {
        gameLoop = setInterval(update, 1000 / 60);
        setStatus('游戏中 - 过滤数据流！');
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
      if (!isRunning || isPaused) return;
      
      switch (e.code) {
        case 'ArrowUp':
          gateLane = Math.max(0, gateLane - 1);
          e.preventDefault();
          break;
        case 'ArrowDown':
          gateLane = Math.min(LANE_COUNT - 1, gateLane + 1);
          e.preventDefault();
          break;
        case 'Space':
          acceptPacket();
          e.preventDefault();
          break;
        case 'KeyX':
          rejectPacket();
          e.preventDefault();
          break;
      }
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

  global.DataStreamArcade = global.DataStreamArcade || {};
  global.DataStreamArcade.createStreamV1 = createGame;
})(window);
