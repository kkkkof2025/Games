/**
 * Q*bert V1 - Classic Mode
 * 经典Q*bert：跳跃改变方块颜色，避开敌人
 */
window.createQbertV1=(function createQbertV1(global) {
  const CANVAS_WIDTH = 960;
  const CANVAS_HEIGHT = 540;
  
  // 金字塔配置
  const PYRAMID_ROWS = 7;
  const CUBE_SIZE = 60; // 立方体大小
  
  // 颜色配置
  const BASE_COLOR = '#8B4513';
  const TARGET_COLOR = '#00FF00';
  const INTERIM_COLOR = '#FFD700';
  
  // 游戏状态
  let canvas, ctx;
  let cubes, qbert;
  let enemies, score, lives, level;
  let gameLoop, isRunning, isPaused;
  let setHud, setStatus, setInstruction;
  let lastTime;
  
  // 方向常量
  const DIR = {
    UP_LEFT: 'up-left',
    UP_RIGHT: 'up-right',
    DOWN_LEFT: 'down-left',
    DOWN_RIGHT: 'down-right'
  };
  
  // 立方体类
  class Cube {
    constructor(row, col) {
      this.row = row;
      this.col = col;
      this.color = BASE_COLOR;
      this.isChanged = false;
      this.calculatePosition();
    }
    
    calculatePosition() {
      // 等距投影计算
      const offsetX = (CANVAS_WIDTH - PYRAMID_ROWS * CUBE_SIZE) / 2;
      const offsetY = 100;
      
      this.x = offsetX + (this.row * CUBE_SIZE) / 2 + (this.col * CUBE_SIZE) / 2;
      this.y = offsetY + this.row * (CUBE_SIZE * 0.6);
    }
    
    draw() {
      // 绘制3D立方体（等距视图）
      const x = this.x;
      const y = this.y;
      const size = CUBE_SIZE;
      const height = size * 0.3;
      
      // 顶面
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.moveTo(x + size / 2, y);
      ctx.lineTo(x + size, y + height);
      ctx.lineTo(x + size / 2, y + height * 2);
      ctx.lineTo(x, y + height);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#333';
      ctx.stroke();
      
      // 左面
      ctx.fillStyle = darkenColor(this.color, 0.7);
      ctx.beginPath();
      ctx.moveTo(x, y + height);
      ctx.lineTo(x + size / 2, y + height * 2);
      ctx.lineTo(x + size / 2, y + height * 2 + height);
      ctx.lineTo(x, y + height + height);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      
      // 右面
      ctx.fillStyle = lightenColor(this.color, 1.2);
      ctx.beginPath();
      ctx.moveTo(x + size, y + height);
      ctx.lineTo(x + size / 2, y + height * 2);
      ctx.lineTo(x + size / 2, y + height * 2 + height);
      ctx.lineTo(x + size, y + height + height);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    
    changeColor() {
      if (this.color === BASE_COLOR) {
        this.color = INTERIM_COLOR;
        return false;
      } else if (this.color === INTERIM_COLOR) {
        this.color = TARGET_COLOR;
        this.isChanged = true;
        return true;
      }
      return false;
    }
  }
  
  // Q*bert类
  class Qbert {
    constructor() {
      this.row = PYRAMID_ROWS - 1;
      this.col = Math.floor(PYRAMID_ROWS / 2);
      this.x = 0;
      this.y = 0;
      this.isJumping = false;
      this.jumpProgress = 0;
      this.jumpTarget = null;
      this.calculatePosition();
    }
    
    calculatePosition() {
      const cube = cubes.find(c => c.row === this.row && c.col === this.col);
      if (cube) {
        this.x = cube.x + CUBE_SIZE / 2;
        this.y = cube.y - 15;
      }
    }
    
    draw() {
      const x = this.x;
      const y = this.y;
      
      // 跳跃动画
      let drawY = y;
      if (this.isJumping) {
        const jumpHeight = 25;
        drawY = y - Math.sin(this.jumpProgress * Math.PI) * jumpHeight;
      }
      
      // 身体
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
    
    jump(direction) {
      if (this.isJumping) return false;
      
      let newRow = this.row;
      let newCol = this.col;
      
      switch (direction) {
        case DIR.UP_LEFT:
          newRow--;
          newCol--;
          break;
        case DIR.UP_RIGHT:
          newRow--;
          break;
        case DIR.DOWN_LEFT:
          newRow++;
          break;
        case DIR.DOWN_RIGHT:
          newRow++;
          newCol++;
          break;
      }
      
      // 检查边界
      if (newRow < 0 || newRow >= PYRAMID_ROWS || newCol < 0 || newCol > newRow) {
        return 'fall'; // 掉出边界
      }
      
      this.isJumping = true;
      this.jumpTarget = { row: newRow, col: newCol };
      this.jumpProgress = 0;
      
      return 'jumping';
    }
    
    update() {
      if (this.isJumping) {
        this.jumpProgress += 0.08;
        
        if (this.jumpProgress >= 1) {
          this.isJumping = false;
          this.row = this.jumpTarget.row;
          this.col = this.jumpTarget.col;
          this.jumpProgress = 0;
          this.calculatePosition();
          
          // 改变方块颜色
          const cube = cubes.find(c => c.row === this.row && c.col === this.col);
          if (cube) {
            const completed = cube.changeColor();
            score += completed ? 25 : 10;
            updateHud();
            
            // 检查关卡完成
            if (checkLevelComplete()) {
              levelComplete();
            }
          }
          
          return 'landed';
        } else {
          // 更新跳跃中的位置
          const startCube = cubes.find(c => c.row === this.row && c.col === this.col);
          const endCube = cubes.find(c => c.row === this.jumpTarget.row && c.col === this.jumpTarget.col);
          
          if (startCube && endCube) {
            const startX = startCube.x + CUBE_SIZE / 2;
            const startY = startCube.y - 15;
            const endX = endCube.x + CUBE_SIZE / 2;
            const endY = endCube.y - 15;
            
            this.x = startX + (endX - startX) * this.jumpProgress;
            this.y = startY + (endY - startY) * this.jumpProgress;
          }
        }
      }
      
      return 'jumping';
    }
  }
  
  // 敌人类
  class Enemy {
    constructor(type, row, col) {
      this.type = type;
      this.row = row;
      this.col = col;
      this.x = 0;
      this.y = 0;
      this.isActive = true;
      this.moveTimer = 0;
      this.moveDelay = type === 'coily' ? 1000 : 800;
      this.calculatePosition();
    }
    
    calculatePosition() {
      const cube = cubes.find(c => c.row === this.row && c.col === this.col);
      if (cube) {
        this.x = cube.x + CUBE_SIZE / 2;
        this.y = cube.y - 10;
      }
    }
    
    draw() {
      const x = this.x;
      const y = this.y;
      
      switch (this.type) {
        case 'coily':
          // Coily蛇
          ctx.fillStyle = '#9B59B6';
          ctx.beginPath();
          ctx.arc(x, y, 10, 0, Math.PI * 2);
          ctx.fill();
          // 眼睛
          ctx.fillStyle = '#FFF';
          ctx.beginPath();
          ctx.arc(x - 3, y - 2, 2, 0, Math.PI * 2);
          ctx.arc(x + 3, y - 2, 2, 0, Math.PI * 2);
          ctx.fill();
          break;
          
        case 'redball':
          // 红球
          ctx.fillStyle = '#E74C3C';
          ctx.beginPath();
          ctx.arc(x, y, 8, 0, Math.PI * 2);
          ctx.fill();
          break;
      }
    }
    
    update(deltaTime) {
      this.moveTimer += deltaTime;
      
      if (this.moveTimer >= this.moveDelay) {
        this.moveTimer = 0;
        
        // 简单AI
        let newRow = this.row;
        let newCol = this.col;
        
        if (this.type === 'coily') {
          // Coily追逐Q*bert
          if (qbert.row > this.row) {
            newRow++;
          } else if (qbert.row < this.row) {
            newRow--;
            newCol--;
          }
          
          if (qbert.col > this.col) {
            newCol++;
          }
        } else {
          // 红球随机滚动
          const dir = Math.random();
          if (dir < 0.33) {
            newRow++;
          } else if (dir < 0.66) {
            newRow++;
            newCol++;
          } else {
            newRow--;
            newCol--;
          }
        }
        
        // 检查边界
        if (newRow >= 0 && newRow < PYRAMID_ROWS && newCol >= 0 && newCol <= newRow) {
          this.row = newRow;
          this.col = newCol;
          this.calculatePosition();
          
          // 检查是否抓到Q*bert
          if (this.row === qbert.row && this.col === qbert.col) {
            loseLife();
          }
        } else {
          // 掉出边界
          this.isActive = false;
        }
      }
    }
  }
  
  // 颜色辅助函数
  function darkenColor(color, factor) {
    const r = Math.floor(parseInt(color.slice(1, 3), 16) * factor);
    const g = Math.floor(parseInt(color.slice(3, 5), 16) * factor);
    const b = Math.floor(parseInt(color.slice(5, 7), 16) * factor);
    return `rgb(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)})`;
  }
  
  function lightenColor(color, factor) {
    const r = Math.min(255, Math.floor(parseInt(color.slice(1, 3), 16) * factor));
    const g = Math.min(255, Math.floor(parseInt(color.slice(3, 5), 16) * factor));
    const b = Math.min(255, Math.floor(parseInt(color.slice(5, 7), 16) * factor));
    return `rgb(${r}, ${g}, ${b})`;
  }
  
  // 初始化立方体
  function initCubes() {
    cubes = [];
    for (let row = 0; row < PYRAMID_ROWS; row++) {
      for (let col = 0; col <= row; col++) {
        cubes.push(new Cube(row, col));
      }
    }
  }
  
  // 检查关卡完成
  function checkLevelComplete() {
    return cubes.every(c => c.isChanged);
  }
  
  // 关卡完成
  function levelComplete() {
    score += 100 * level;
    level++;
    setStatus('关卡完成！进入第' + level + '关');
    updateHud();
    
    // 重置立方体
    initCubes();
    qbert = new Qbert();
    spawnEnemies();
  }
  
  // 失去生命
  function loseLife() {
    lives--;
    updateHud();
    
    if (lives <= 0) {
      gameOver();
    } else {
      qbert = new Qbert();
      setStatus('失去一条生命！剩余：' + lives);
    }
  }
  
  // 游戏结束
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
  
  // 生成敌人
  function spawnEnemies() {
    enemies = [];
    
    // V1只有Coily和红球
    const numCoily = Math.min(Math.floor(level / 2), 2);
    const numRedBalls = Math.min(level, 3);
    
    for (let i = 0; i < numCoily; i++) {
      enemies.push(new Enemy('coily', 0, Math.floor(Math.random() * 2)));
    }
    
    for (let i = 0; i < numRedBalls; i++) {
      enemies.push(new Enemy('redball', 0, Math.floor(Math.random() * 2)));
    }
  }
  
  // 更新HUD
  function updateHud() {
    setHud({ 
      score, 
      lives, 
      level, 
      state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲' 
    });
  }
  
  // 绘制游戏
  function draw() {
    // 清空画布
    ctx.fillStyle = '#1a0a2e';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // 绘制背景网格
    ctx.strokeStyle = 'rgba(100, 50, 150, 0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < CANVAS_WIDTH; i += 50) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let i = 0; i < CANVAS_HEIGHT; i += 50) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(CANVAS_WIDTH, i);
      ctx.stroke();
    }
    
    // 绘制所有立方体
    cubes.forEach(cube => cube.draw());
    
    // 绘制敌人
    enemies.forEach(enemy => {
      if (enemy.isActive) {
        enemy.draw();
      }
    });
    
    // 绘制Q*bert
    qbert.draw();
    
    // 绘制HUD
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = 'bold 18px "Chakra Petch", sans-serif';
    ctx.fillText('分数: ' + score, 20, 30);
    ctx.fillText('生命: ' + lives, 20, 60);
    ctx.fillText('关卡: ' + level, 20, 90);
    
    // 绘制进度
    const changedCount = cubes.filter(c => c.isChanged).length;
    const totalCubes = cubes.length;
    ctx.fillText('进度: ' + changedCount + '/' + totalCubes, CANVAS_WIDTH - 220, 30);
  }
  
  // 更新游戏
  function update(deltaTime) {
    if (!isRunning || isPaused) return;
    
    // 更新Q*bert
    if (qbert.isJumping) {
      qbert.update();
    }
    
    // 更新敌人
    enemies.forEach(enemy => {
      if (enemy.isActive) {
        enemy.update(deltaTime);
      }
    });
    
    // 移除不活跃的敌人
    enemies = enemies.filter(e => e.isActive);
    
    // 补充敌人
    if (enemies.length < 2 + Math.floor(level / 3)) {
      if (Math.random() < 0.01) {
        const type = Math.random() < 0.5 ? 'coily' : 'redball';
        enemies.push(new Enemy(type, 0, Math.floor(Math.random() * 2)));
      }
    }
    
    draw();
  }
  
  // 挂载游戏
  function mount(options) {
    canvas = options.canvas;
    ctx = canvas.getContext('2d');
    setHud = options.setHud;
    setStatus = options.setStatus;
    setInstruction = options.setInstruction;
    
    initCubes();
    qbert = new Qbert();
    spawnEnemies();
    
    score = 0;
    lives = 3;
    level = 1;
    isRunning = false;
    isPaused = false;
    
    updateHud();
    draw();
    setStatus('按"开始"开始游戏');
    setInstruction('使用方向键控制Q*bert跳跃，改变所有方块颜色！');
  }
  
  // 开始游戏
  function start() {
    if (isRunning) return;
    
    isRunning = true;
    isPaused = false;
    updateHud();
    setStatus('游戏中 - 使用方向键控制Q*bert');
    
    lastTime = Date.now();
    gameLoop = setInterval(() => {
      const currentTime = Date.now();
      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;
      
      update(deltaTime);
    }, 50);
  }
  
  // 暂停/继续
  function togglePause() {
    if (!isRunning) return;
    
    isPaused = !isPaused;
    
    if (isPaused) {
      clearInterval(gameLoop);
      setStatus('已暂停');
    } else {
      lastTime = Date.now();
      gameLoop = setInterval(() => {
        const currentTime = Date.now();
        const deltaTime = currentTime - lastTime;
        lastTime = currentTime;
        
        update(deltaTime);
      }, 50);
      setStatus('游戏中 - 使用方向键控制Q*bert');
    }
    
    updateHud();
  }
  
  // 重新开始
  function restart() {
    clearInterval(gameLoop);
    initCubes();
    qbert = new Qbert();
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
  
  // 销毁游戏
  function destroy() {
    clearInterval(gameLoop);
    document.removeEventListener('keydown', handleKey);
  }
  
  // 键盘控制
  function handleKey(e) {
    if (!isRunning || isPaused) return;
    if (qbert.isJumping) return;
    
    let direction = null;
    
    // 方向键映射
    switch (e.code) {
      case 'ArrowUp':
        // 根据位置决定方向
        if (qbert.col > 0) {
          direction = DIR.UP_LEFT;
        } else {
          direction = DIR.UP_RIGHT;
        }
        break;
      case 'ArrowDown':
        if (qbert.col < qbert.row) {
          direction = DIR.DOWN_RIGHT;
        } else {
          direction = DIR.DOWN_LEFT;
        }
        break;
      case 'ArrowLeft':
        direction = DIR.UP_LEFT;
        break;
      case 'ArrowRight':
        direction = DIR.UP_RIGHT;
        break;
    }
    
    if (direction) {
      const result = qbert.jump(direction);
      if (result === 'fall') {
        loseLife();
      }
      e.preventDefault();
    }
  }
  
  document.addEventListener('keydown', handleKey);
  
  // 返回游戏接口
  return {
    mount,
    start,
    togglePause,
    restart,
    destroy
  };
})(window);
