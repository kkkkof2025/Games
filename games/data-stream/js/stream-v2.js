/**
 * Data Stream V2 - Flood Mode
 * 洪流模式：6车道，更快的数据包，数据包会变色，蓝色需要扫描
 */
(function createStreamV2(global) {
  const CANVAS_WIDTH = 960;
  const CANVAS_HEIGHT = 540;
  const LANE_COUNT = 6;
  const LANE_HEIGHT = CANVAS_HEIGHT / LANE_COUNT;
  const PACKET_WIDTH = 50;
  const PACKET_HEIGHT = 35;
  const PACKET_SPEED_INIT = 3;
  const PACKET_SPAWN_INTERVAL_INIT = 80; // frames
  const SCAN_TIME = 500; // 0.5 seconds in ms
  
  const COLORS = {
    bg: '#0a0a0a',
    lane: '#0d1f0d',
    laneBorder: '#00ff41',
    packet: {
      red: '#ef4444',    // malware
      green: '#22c55e',  // safe
      blue: '#3b82f6'    // unknown - needs scan
    },
    packetBlink: '#ff00ff', // blinking color
    gate: '#00ff41',
    scanBar: '#3b82f6',
    text: '#00ff41',
    textDim: '#00cc33'
  };
  
  const POINTS = {
    correctAccept: 15,   // accept green
    correctReject: 15,   // reject red
    correctScanAccept: 20, // scan blue then accept
    correctScanReject: 20, // scan blue then reject
    wrong: -1,
    miss: -1
  };
  
  const LEVEL_UP_SCORE = 150;

  function createGame() {
    let canvas, ctx;
    let gateLane, score, lives, level, speed;
    let packetSpawnTimer, packetSpawnInterval;
    let gameLoop, isRunning, isPaused;
    let setHud, setStatus, setInstruction;
    let frameCount;
    let bestScore = 0;
    let scanning = false;
    let scanStartTime = 0;
    let scanPacket = null;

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
      setInstruction('↑↓ 移动滤网 | 空格 接受/扫描 | X 拒绝');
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
      scanning = false;
      scanStartTime = 0;
      scanPacket = null;
      updateHud();
    }

    function spawnPacket() {
      const lane = Math.floor(Math.random() * LANE_COUNT);
      const types = ['red', 'green', 'blue'];
      const type = types[Math.floor(Math.random() * types.length)];
      const willBlink = Math.random() < 0.3; // 30% chance to blink
      
      packets.push({
        x: CANVAS_WIDTH,
        y: lane * LANE_HEIGHT + (LANE_HEIGHT - PACKET_HEIGHT) / 2,
        lane: lane,
        type: type,
        originalType: type,
        width: PACKET_WIDTH,
        height: PACKET_HEIGHT,
        processed: false,
        blink: willBlink,
        blinkState: false,
        blinkTimer: 0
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
        
        ctx.fillStyle = COLORS.lane;
        ctx.fillRect(0, y, CANVAS_WIDTH, LANE_HEIGHT);
        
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
        let color = COLORS.packet[packet.type];
        
        // 闪烁效果
        if (packet.blink && packet.type !== 'blue') {
          color = packet.blinkState ? COLORS.packetBlink : COLORS.packet[packet.type];
        }
        
        ctx.fillStyle = color;
        ctx.fillRect(packet.x, packet.y, packet.width, packet.height);
        
        ctx.strokeStyle = COLORS.text;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.5;
        ctx.strokeRect(packet.x, packet.y, packet.width, packet.height);
        ctx.globalAlpha = 1;
        
        // 类型标签
        ctx.fillStyle = COLORS.text;
        ctx.font = '9px monospace';
        ctx.textAlign = 'center';
        const label = packet.type === 'red' ? 'M' : packet.type === 'green' ? 'S' : '?';
        ctx.fillText(label, packet.x + packet.width / 2, packet.y + packet.height / 2 + 3);
      });

      // 扫描进度条
      if (scanning && scanPacket) {
        const progress = Math.min(1, (Date.now() - scanStartTime) / SCAN_TIME);
        const barWidth = 100;
        const barHeight = 8;
        const barX = 10;
        const barY = CANVAS_HEIGHT - 40;
        
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        ctx.fillStyle = COLORS.scanBar;
        ctx.fillRect(barX, barY, barWidth * progress, barHeight);
        
        ctx.strokeStyle = COLORS.text;
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
        
        ctx.fillStyle = COLORS.text;
        ctx.font = '10px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('扫描中...', barX, barY - 5);
      }

      // 滤网
      const gateX = 50;
      const gateY = gateLane * LANE_HEIGHT;
      ctx.strokeStyle = COLORS.gate;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(gateX, gateY);
      ctx.lineTo(gateX, gateY + LANE_HEIGHT);
      ctx.stroke();
      
      ctx.fillStyle = COLORS.gate;
      ctx.beginPath();
      ctx.moveTo(gateX - 10, gateY + LANE_HEIGHT / 2);
      ctx.lineTo(gateX + 5, gateY + LANE_HEIGHT / 2 - 10);
      ctx.lineTo(gateX + 5, gateY + LANE_HEIGHT / 2 + 10);
      ctx.fill();

      // HUD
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
      ctx.font = '11px monospace';
      ctx.fillText('↑↓ 移动  空格=接受/扫描  X=拒绝', 20, CANVAS_HEIGHT - 20);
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
        
        // 闪烁更新
        if (packets[i].blink) {
          packets[i].blinkTimer++;
          if (packets[i].blinkTimer >= 15) { // 每15帧切换
            packets[i].blinkState = !packets[i].blinkState;
            packets[i].blinkTimer = 0;
          }
        }
        
        // 检查是否通过滤网
        if (!packets[i].processed && packets[i].x <= 70 && packets[i].x >= 30) {
          continue;
        }
        
        // 数据包离开屏幕
        if (packets[i].x + packets[i].width < 0) {
          if (!packets[i].processed) {
            score = Math.max(0, score + POINTS.miss);
            setStatus('未处理的数据包通过！-1');
          }
          packets.splice(i, 1);
        }
      }

      // 检查关卡升级
      if (score >= level * LEVEL_UP_SCORE && score > 0) {
        level++;
        speed += 0.8;
        packetSpawnInterval = Math.max(30, packetSpawnInterval - 8);
        setStatus('关卡 ' + level + '！速度提升！');
        updateHud();
      }

      // 扫描检测
      if (scanning) {
        if (Date.now() - scanStartTime >= SCAN_TIME) {
          scanning = false;
          if (scanPacket) {
            scanPacket.type = scanPacket.originalType; // 扫描完成，显示真实类型
          }
          setStatus('扫描完成！现在可以选择接受或拒绝');
        }
      }

      draw();
    }

    function acceptPacket() {
      if (scanning) return; // 正在扫描中
      
      const packetAtGate = packets.find(p => 
        !p.processed && 
        p.lane === gateLane && 
        p.x <= 150 && 
        p.x >= 0
      );

      if (packetAtGate) {
        packetAtGate.processed = true;
        
        if (packetAtGate.type === 'blue') {
          // 蓝色数据包需要先扫描
          setStatus('蓝色数据包需要先扫描！按住空格0.5秒');
          return;
        }
        
        if (packetAtGate.type === 'green') {
          score += POINTS.correctAccept;
          setStatus('✓ 正确接受安全数据包！+15');
        } else {
          score = Math.max(0, score + POINTS.wrong);
          setStatus('✗ 错误操作！-1');
        }
        
        updateHud();
      }
    }

    function rejectPacket() {
      if (scanning) return;
      
      const packetAtGate = packets.find(p => 
        !p.processed && 
        p.lane === gateLane && 
        p.x <= 150 && 
        p.x >= 0
      );

      if (packetAtGate) {
        packetAtGate.processed = true;
        
        if (packetAtGate.type === 'blue') {
          setStatus('蓝色数据包需要先扫描！按住空格0.5秒');
          return;
        }
        
        if (packetAtGate.type === 'red') {
          score += POINTS.correctReject;
          setStatus('✓ 正确拒绝恶意软件！+15');
        } else {
          score = Math.max(0, score + POINTS.wrong);
          setStatus('✗ 错误操作！-1');
        }
        
        updateHud();
      }
    }

    function startScan() {
      if (scanning) return;
      
      const packetAtGate = packets.find(p => 
        !p.processed && 
        p.lane === gateLane && 
        p.x <= 150 && 
        p.x >= 0
      );

      if (packetAtGate && packetAtGate.type === 'blue') {
        scanning = true;
        scanStartTime = Date.now();
        scanPacket = packetAtGate;
        setStatus('正在扫描蓝色数据包...');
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
      setStatus('游戏中 - 洪流模式！');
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
        setStatus('游戏中 - 洪流模式！');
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
          if (scanning) return;
          const packet = packets.find(p => 
            !p.processed && 
            p.lane === gateLane && 
            p.x <= 150 && 
            p.x >= 0
          );
          if (packet && packet.type === 'blue') {
            startScan();
          } else {
            acceptPacket();
          }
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
  global.DataStreamArcade.createStreamV2 = createGame;
})(window);
