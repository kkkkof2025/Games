/**
 * Q*bert V2 - Two-Color Mode
 * 双色模式：方块需要跳跃两次才能完全改变颜色，更多敌人
 */
window.createQbertV2=(function createQbertV2(global) {
  const CANVAS_WIDTH = 960;
  const CANVAS_HEIGHT = 540;
  
  // 金字塔配置
  const PYRAMID_ROWS = 7;
  const CUBE_WIDTH = 64;
  const CUBE_HEIGHT = 32;
  const CUBE_DEPTH = 20;
  
  // 颜色阶段（V2需要2次跳跃）
  const COLOR_STAGES = ['#8B4513', '#FFA500', '#00FF00'];
  const TARGET_COLOR = COLOR_STAGES[COLOR_STAGES.length - 1];
  
  // 敌人类型
  const ENEMY_COILY = 'coily';
  const ENEMY_SLICK = 'slick';
  const ENEMY_SAM = 'sam';
  const ENEMY_REDBALL = 'redball';
  
  // 游戏状态
  let canvas, ctx;
  let cubes, qbert;
  let enemies, score, lives, level;
  let gameLoop, isRunning, isPaused;
  let setHud, setStatus;
  
  // 立方体数据
  function createCube(row, col) {
    return {
      row: row,
      col: col,
      colorStage: 0,
      x: 0,
      y: 0,
      isChanged: false
    };
  }
  
  // 计算等距视图中的位置
  function calculateCubePosition(row, col) {
    const totalWidth = (PYRAMID_ROWS - 1) * (CUBE_WIDTH / 2);
    const startX = (CANVAS_WIDTH - totalWidth) / 2;
    const startY = 80;
    
    const x = startX + row * (CUBE_WIDTH / 2) + col * (CUBE_WIDTH / 2);
    const y = startY + row * (CUBE_HEIGHT / 2);
    
    return { x, y };
  }
  
  // 绘制等距立方体
  function drawCube(cube) {
    const pos = calculateCubePosition(cube.row, cube.col);
    const x = pos.x;
    const y = pos.y;
    
    const color = COLOR_STAGES[cube.colorStage];
    const darkerColor = darkenColor(color, 0.7);
    const lighterColor = lightenColor(color, 1.3);
    
    // 顶面
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + CUBE_WIDTH / 2, y - CUBE_HEIGHT / 2);
    ctx.lineTo(x + CUBE_WIDTH, y);
    ctx.lineTo(x + CUBE_WIDTH / 2, y + CUBE_HEIGHT / 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // 左面
    ctx.fillStyle = darkerColor;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + CUBE_WIDTH / 2, y + CUBE_HEIGHT / 2);
    ctx.lineTo(x + CUBE_WIDTH / 2, y + CUBE_HEIGHT / 2 + CUBE_DEPTH);
    ctx.lineTo(x, y + CUBE_DEPTH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // 右面
    ctx.fillStyle = lighterColor;
    ctx.beginPath();
    ctx.moveTo(x + CUBE_WIDTH, y);
    ctx.lineTo(x + CUBE_WIDTH / 2, y + CUBE_HEIGHT / 2);
    ctx.lineTo(x + CUBE_WIDTH / 2, y + CUBE_HEIGHT / 2 + CUBE_DEPTH);
    ctx.lineTo(x + CUBE_WIDTH, y + CUBE_DEPTH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  
  // 颜色辅助函数
  function darkenColor(color, factor) {
    const r = Math.floor(parseInt(color.slice(1, 3), 16) * factor);
    const g = Math.floor(parseInt(color.slice(3, 5), 16) * factor);
    const b = Math.floor(parseInt(color.slice(5, 7), 16) * factor);
    return `rgb(${r}, ${g}, ${b})`;
  }
  
  function lightenColor(color, factor) {
    const r = Math.min(255, Math.floor(parseInt(color.slice(1, 3), 16) * factor));
    const g = Math.min(255, Math.floor(parseInt(color.slice(3, 5), 16) * factor));
    const b = Math.min(255, Math.floor(parseInt(color.slice(5, 7), 16) * factor));
    return `rgb(${r}, ${g}, ${b})`;
  }
  
  // Q*bert角色
  function createQbert() {
    return {
      row: PYRAMID_ROWS - 1,
      col: Math.floor(PYRAMID_ROWS / 2),
      x: 0,
      y: 0,
      isJumping: false,
      jumpTarget: null,
      jumpProgress: 0
    };
  }
  
  function drawQbert(q) {
    const pos = calculateCubePosition(q.row, q.col);
    const x = pos.x + CUBE_WIDTH / 2;
    const y = pos.y - 10;
    
    // 跳跃动画
    let drawY = y;
    if (q.isJumping) {
      const jumpHeight = 30;
      drawY = y - Math.sin(q.jumpProgress * Math.PI) * jumpHeight;
    }
    
    // 绘制Q*bert
    ctx.fillStyle = '#FF6B9D';
    ctx.beginPath();
    ctx.arc(x, drawY, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // 眼睛
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(x - 4, drawY - 3, 3, 0, Math.PI * 2);
    ctx.arc(x + 4, drawY - 3, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // 嘴巴
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, drawY + 2, 4, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  
  // 敌人
  function createEnemy(type, row, col) {
    return {
      type: type,
      row: row,
      col: col,
      x: 0,
      y: 0,
      isActive: true,
      moveTimer: 0,
      moveDelay: type === ENEMY_COILY ? 700 : (type === ENEMY_REDBALL ? 500 : 600)
    };
  }
  
  function drawEnemy(enemy) {
    const pos = calculateCubePosition(enemy.row, enemy.col);
    const x = pos.x + CUBE_WIDTH / 2;
    const y = pos.y - 10;
    
    switch (enemy.type) {
      case ENEMY_COILY:
        // Coily - 紫色蛇
        ctx.fillStyle = '#9B59B6';
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();
        break;
        
      case ENEMY_SLICK:
        // Slick - 绿色
        ctx.fillStyle = '#2ECC71';
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        break;
        
      case ENEMY_SAM:
        // Sam - 橙色
        ctx.fillStyle = '#E67E22';
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        break;
        
      case ENEMY_REDBALL:
        // 红球
        ctx.fillStyle = '#E74C3C';
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
        break;
    }
  }
  
  function updateEnemy(enemy, deltaTime) {
    enemy.moveTimer += deltaTime;
    
    if (enemy.moveTimer >= enemy.moveDelay) {
      enemy.moveTimer = 0;
      
      let newRow = enemy.row;
      let newCol = enemy.col;
      
      // 不同敌人有不同行为
      switch (enemy.type) {
        case ENEMY_COILY:
          // Coily追逐Q*bert
          const dRow = qbert.row - enemy.row;
          const dCol = qbert.col - enemy.col;
          if (Math.abs(dRow) > Math.abs(dCol)) {
            newRow += dRow > 0 ? 1 : -1;
          } else {
            newCol += dCol > 0 ? 1 : -1;
          }
          break;
          
        case ENEMY_SLICK:
        case ENEMY_SAM:
          // Slick和Sam随机移动
          const directions = ['up-left', 'up-right', 'down-left', 'down-right'];
          const dir = directions[Math.floor(Math.random() * directions.length)];
          switch (dir) {
            case 'up-left': newRow--; newCol--; break;
            case 'up-right': newRow--; break;
            case 'down-left': newRow++; break;
            case 'down-right': newRow++; newCol++; break;
          }
          break;
          
        case ENEMY_REDBALL:
          // 红球向下滚动
          newRow++;
          break;
      }
      
      // 检查边界
      if (newRow >= 0 && newRow < PYRAMID_ROWS && newCol >= 0 && newCol <= newRow) {
        enemy.row = newRow;
        enemy.col = newCol;
        
        // 检查是否撞到Q*bert
        if (enemy.row === qbert.row && enemy.col === qbert.col) {
          loseLife();
        }
      } else {
        // 掉出边界
        enemy.isActive = false;
      }
    }
  }
  
  function spawnEnemies() {
    enemies = [];
    
    // V2有更多敌人
    const numCoily = Math.min(1 + Math.floor(level / 2), 3);
    const numSlick = Math.min(Math.floor(level / 2), 2);
    const numSam = Math.min(Math.floor(level / 3), 2);
    const numRedBalls = Math.min(level, 5);
    
    for (let i = 0; i < numCoily; i++) {
      enemies.push(createEnemy(ENEMY_COILY, 0, 0));
    }
    
    for (let i = 0; i < numSlick; i++) {
      enemies.push(createEnemy(ENEMY_SLICK, 0, Math.floor(Math.random() * 2)));
    }
    
    for (let i = 0; i < numSam; i++) {
      enemies.push(createEnemy(ENEMY_SAM, 0, Math.floor(Math.random() * 2)));
    }
    
    for (let i = 0; i < numRedBalls; i++) {
      enemies.push(createEnemy(ENEMY_REDBALL, 0, Math.floor(Math.random() * (i + 1))));
    }
  }
  
  function loseLife() {
    lives--;
    updateHud();
    
    if (lives <= 0) {
      gameOver();
    } else {
      qbert.row = PYRAMID_ROWS - 1;
      qbert.col = Math.floor(PYRAMID_ROWS / 2);
      qbert.isJumping = false;
      setStatus('失去一条生命！剩余：' + lives);
    }
  }
  
  function initCubes() {
    cubes = [];
    for (let row = 0; row < PYRAMID_ROWS; row++) {
      for (let col = 0; col <= row; col++) {
        cubes.push(createCube(row, col));
      }
    }
  }
  
  function mount(options) {
    canvas = options.canvas;
    ctx = canvas.getContext('2d');
    setHud = options.setHud;
    setStatus = options.setStatus;
    
    initCubes();
    qbert = createQbert();
    spawnEnemies();
    
    score = 0;
    lives = 3;
    level = 1;
    isRunning = false;
    isPaused = false;
    
    updateHud();
    draw();
    setStatus('按"开始"开始游戏');
    setInstruction('V2双色模式：方块需要跳跃2次才能完全变色！');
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
    // 清空画布
    ctx.fillStyle = '#1a0a2e';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // 绘制背景
    ctx.strokeStyle = 'rgba(100, 50, 150, 0.2)';
    ctx.lineWidth = 1;
    for (let i = 0; i < CANVAS_WIDTH; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let i = 0; i < CANVAS_HEIGHT; i += 40) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(CANVAS_WIDTH, i);
      ctx.stroke();
    }
    
    // 绘制所有立方体
    cubes.forEach(cube => drawCube(cube));
    
    // 绘制敌人
    enemies.forEach(enemy => {
      if (enemy.isActive) {
        drawEnemy(enemy);
      }
    });
    
    // 绘制Q*bert
    drawQbert(qbert);
    
    // 绘制HUD
    ctx.fillStyle = '#FFF';
    ctx.font = '20px "Chakra Petch", sans-serif';
    ctx.fillText('分数: ' + score, 20, 30);
    ctx.fillText('生命: ' + lives, 20, 60);
    ctx.fillText('关卡: ' + level, 20, 90);
    
    // 绘制进度
    const changedCount = cubes.filter(c => c.isChanged).length;
    const totalCubes = cubes.length;
    ctx.fillText('进度: ' + changedCount + '/' + totalCubes, CANVAS_WIDTH - 200, 30);
  }
  
  function update(deltaTime) {
    if (!isRunning || isPaused) return;
    
    // 更新敌人
    enemies.forEach(enemy => {
      if (enemy.isActive) {
        updateEnemy(enemy, deltaTime);
      }
    });
    
    // 移除不活跃的敌人
    enemies = enemies.filter(e => e.isActive);
    
    // 补充敌人（V2更频繁）
    if (enemies.length < 3 + Math.floor(level / 2)) {
      if (Math.random() < 0.03) {
        const types = [ENEMY_COILY, ENEMY_SLICK, ENEMY_SAM, ENEMY_REDBALL];
        const type = types[Math.floor(Math.random() * types.length)];
        enemies.push(createEnemy(type, 0, Math.floor(Math.random() * 2)));
      }
    }
    
    // 检查关卡完成
    const allChanged = cubes.every(c => c.isChanged);
    if (allChanged) {
      levelComplete();
    }
    
    draw();
  }
  
  function levelComplete() {
    score += 150 * level; // V2奖励更多分数
    level++;
    setStatus('关卡完成！进入第' + level + '关');
    updateHud();
    
    // 重置立方体
    initCubes();
    qbert.row = PYRAMID_ROWS - 1;
    qbert.col = Math.floor(PYRAMID_ROWS / 2);
    spawnEnemies();
  }
  
  function gameOver() {
    isRunning = false;
    clearInterval(gameLoop);
    setStatus('游戏结束！最终得分：' + score);
    updateHud();
    
    // 保存最高分
    const best = localStorage.getItem('best-qbert') || 0;
    if (score > best) {
      localStorage.setItem('best-qbert', score);
      setStatus('游戏结束！新纪录：' + score);
    }
  }
  
  function jumpQbert(direction) {
    if (!isRunning || isPaused || qbert.isJumping) return;
    
    let newRow = qbert.row;
    let newCol = qbert.col;
    
    // 根据方向计算新位置
    switch (direction) {
      case 'up-left':
        newRow--;
        newCol--;
        break;
      case 'up-right':
        newRow--;
        break;
      case 'down-left':
        newRow++;
        break;
      case 'down-right':
        newRow++;
        newCol++;
        break;
    }
    
    // 检查边界
    if (newRow < 0 || newRow >= PYRAMID_ROWS || newCol < 0 || newCol > newRow) {
      loseLife();
      return;
    }
    
    // 执行跳跃
    qbert.isJumping = true;
    qbert.jumpTarget = { row: newRow, col: newCol };
    
    // 跳跃动画
    const jumpInterval = setInterval(() => {
      qbert.jumpProgress += 0.1;
      
      if (qbert.jumpProgress >= 1) {
        clearInterval(jumpInterval);
        qbert.row = newRow;
        qbert.col = newCol;
        qbert.isJumping = false;
        qbert.jumpProgress = 0;
        
        // 改变方块颜色（V2需要2次）
        const cube = cubes.find(c => c.row === qbert.row && c.col === qbert.col);
        if (cube && !cube.isChanged) {
          cube.colorStage++;
          score += 15; // V2每次跳跃得分更多
          
          if (cube.colorStage >= COLOR_STAGES.length - 1) {
            cube.isChanged = true;
            score += 75; // V2完成奖励更多
          }
          
          updateHud();
        }
        
        draw();
      }
    }, 20);
  }
  
  function start() {
    if (isRunning) return;
    
    isRunning = true;
    isPaused = false;
    updateHud();
    setStatus('游戏中 - V2双色模式，更多敌人！');
    
    let lastTime = Date.now();
    gameLoop = setInterval(() => {
      const currentTime = Date.now();
      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;
      
      update(deltaTime);
    }, 50);
  }
  
  function togglePause() {
    if (!isRunning) return;
    
    isPaused = !isPaused;
    
    if (isPaused) {
      clearInterval(gameLoop);
      setStatus('已暂停');
    } else {
      let lastTime = Date.now();
      gameLoop = setInterval(() => {
        const currentTime = Date.now();
        const deltaTime = currentTime - lastTime;
        lastTime = currentTime;
        
        update(deltaTime);
      }, 50);
      setStatus('游戏中 - V2双色模式，更多敌人！');
    }
    
    updateHud();
  }
  
  function restart() {
    clearInterval(gameLoop);
    initCubes();
    qbert = createQbert();
    spawnEnemies();
    score = 0;
    lives = 3;
    level = 1;
    isRunning = false;
    isPaused = false;
    updateHud();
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
        if (qbert.col > 0) {
          jumpQbert('up-left');
        } else {
          jumpQbert('up-right');
        }
        break;
      case 'ArrowDown':
        if (qbert.col < qbert.row) {
          jumpQbert('down-right');
        } else {
          jumpQbert('down-left');
        }
        break;
      case 'ArrowLeft':
        jumpQbert('up-left');
        break;
      case 'ArrowRight':
        jumpQbert('up-right');
        break;
    }
    
    e.preventDefault();
  }
  
  document.addEventListener('keydown', handleKey);
  
  function setInstruction(text) {
    // 指令通过status显示
  }
  
  return {
    mount,
    start,
    togglePause,
    restart,
    destroy
  };
})(window);
