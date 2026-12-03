// 蚂蚁消灭游戏 - Ant Crusher
// V1 经典模式 / V2 困难模式

(function() {
  'use strict';
  
  // ==================== 常量定义 ====================
  const BEST_KEY = 'best-ant-crush';
  const MODE_V1 = 'v1';
  const MODE_V2 = 'v2';
  
  // V1模式配置
  const CONFIG_V1 = {
    gameDuration: 30,
    antSpeed: 1.5,
    spawnInterval: 800,
    antSize: { w: 30, h: 20 },
    hasRedAnt: false
  };
  
  // V2模式配置
  const CONFIG_V2 = {
    gameDuration: 60,
    antSpeed: 2.5,
    spawnInterval: 400,
    antSize: { w: 25, h: 18 },
    hasRedAnt: true,
    redAntRatio: 0.25
  };
  
  // ==================== DOM元素 ====================
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const timeEl = document.getElementById('time');
  const bestEl = document.getElementById('best');
  const modeBtn = document.getElementById('mode-btn');
  const resetBtn = document.getElementById('reset-btn');
  const gameOverEl = document.getElementById('game-over');
  const finalScoreEl = document.getElementById('final-score');
  const recordTextEl = document.getElementById('record-text');
  const startHint = document.getElementById('start-hint');
  
  // ==================== 游戏状态 ====================
  let gameMode = MODE_V1;
  let config = CONFIG_V1;
  let score = 0;
  let timeLeft = 0;
  let bestScore = 0;
  let isPlaying = false;
  let isStarted = false;
  let ants = [];
  let splashes = [];
  let lastSpawnTime = 0;
  let lastTime = 0;
  let animationId = null;
  let timerInterval = null;
  
  // ==================== 初始化 ====================
  function init() {
    resizeCanvas();
    loadBestScore();
    updateUI();
    
    window.addEventListener('resize', resizeCanvas);
    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('touchstart', handleTouch, { passive: false });
    modeBtn.addEventListener('click', toggleMode);
    resetBtn.addEventListener('click', resetBestScore);
    
    // 初始绘制
    draw();
  }
  
  function resizeCanvas() {
    const maxSize = Math.min(500, window.innerWidth - 40);
    canvas.width = maxSize;
    canvas.height = maxSize * 0.8;
    if (!isPlaying) draw();
  }
  
  function loadBestScore() {
    const saved = localStorage.getItem(BEST_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      bestScore = data[gameMode] || 0;
    }
  }
  
  function saveBestScore() {
    const saved = localStorage.getItem(BEST_KEY);
    const data = saved ? JSON.parse(saved) : {};
    data[gameMode] = bestScore;
    localStorage.setItem(BEST_KEY, JSON.stringify(data));
  }
  
  // ==================== 游戏控制 ====================
  function startGame() {
    score = 0;
    timeLeft = config.gameDuration;
    ants = [];
    splashes = [];
    isPlaying = true;
    isStarted = true;
    lastSpawnTime = 0;
    lastTime = performance.now();
    
    startHint.style.display = 'none';
    gameOverEl.style.display = 'none';
    updateUI();
    
    // 启动计时器
    timerInterval = setInterval(() => {
      timeLeft--;
      timeEl.textContent = timeLeft;
      if (timeLeft <= 0) {
        endGame();
      }
    }, 1000);
    
    // 启动游戏循环
    gameLoop();
  }
  
  function endGame() {
    isPlaying = false;
    clearInterval(timerInterval);
    
    let isNewRecord = false;
    if (score > bestScore) {
      bestScore = score;
      saveBestScore();
      isNewRecord = true;
    }
    
    finalScoreEl.textContent = score;
    if (isNewRecord) {
      recordTextEl.innerHTML = '<span class="new-record">🎉 新纪录!</span>';
    } else {
      recordTextEl.textContent = `最高分: ${bestScore}`;
    }
    
    gameOverEl.style.display = 'block';
    updateUI();
  }
  
  function toggleMode() {
    if (isPlaying) return;
    
    gameMode = gameMode === MODE_V1 ? MODE_V2 : MODE_V1;
    config = gameMode === MODE_V1 ? CONFIG_V1 : CONFIG_V2;
    
    modeBtn.textContent = gameMode === MODE_V1 ? 'V1 经典模式' : 'V2 困难模式';
    modeBtn.classList.toggle('v2', gameMode === MODE_V2);
    
    loadBestScore();
    updateUI();
    draw();
  }
  
  function resetBestScore() {
    if (confirm('确定要重置最高分吗?')) {
      bestScore = 0;
      const saved = localStorage.getItem(BEST_KEY);
      const data = saved ? JSON.parse(saved) : {};
      delete data[gameMode];
      localStorage.setItem(BEST_KEY, JSON.stringify(data));
      updateUI();
    }
  }
  
  // ==================== 蚂蚁类 ====================
  class Ant {
    constructor() {
      this.size = { ...config.antSize };
      this.isRed = config.hasRedAnt && Math.random() < config.redAntRatio;
      this.speed = config.antSpeed * (0.8 + Math.random() * 0.4);
      
      // 从边缘随机位置生成
      const side = Math.floor(Math.random() * 4);
      const canvasW = canvas.width;
      const canvasH = canvas.height;
      
      switch(side) {
        case 0: // 上
          this.x = Math.random() * canvasW;
          this.y = -this.size.h;
          break;
        case 1: // 右
          this.x = canvasW + this.size.w;
          this.y = Math.random() * canvasH;
          break;
        case 2: // 下
          this.x = Math.random() * canvasW;
          this.y = canvasH + this.size.h;
          break;
        case 3: // 左
          this.x = -this.size.w;
          this.y = Math.random() * canvasH;
          break;
      }
      
      // 目标是中心区域
      const centerX = canvasW / 2 + (Math.random() - 0.5) * 100;
      const centerY = canvasH / 2 + (Math.random() - 0.5) * 100;
      
      const dx = centerX - this.x;
      const dy = centerY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      this.vx = (dx / dist) * this.speed;
      this.vy = (dy / dist) * this.speed;
      this.angle = Math.atan2(dy, dx);
      
      // 爬行动画
      this.walkPhase = Math.random() * Math.PI * 2;
      this.legSpeed = 0.3;
    }
    
    update(dt) {
      this.x += this.vx;
      this.y += this.vy;
      this.walkPhase += this.legSpeed;
      
      // 稍微随机偏移
      this.vx += (Math.random() - 0.5) * 0.1;
      this.vy += (Math.random() - 0.5) * 0.1;
      
      // 限制速度
      const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      if (speed > this.speed * 1.2) {
        this.vx = (this.vx / speed) * this.speed;
        this.vy = (this.vy / speed) * this.speed;
      }
      
      // 更新角度
      this.angle = Math.atan2(this.vy, this.vx);
    }
    
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      
      const w = this.size.w;
      const h = this.size.h;
      
      // 蚂蚁颜色
      const bodyColor = this.isRed ? '#dc2626' : '#1f2937';
      const darkColor = this.isRed ? '#991b1b' : '#111827';
      
      // 腿的动画
      const legOffset = Math.sin(this.walkPhase) * 5;
      
      // 绘制腿
      ctx.strokeStyle = darkColor;
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const legX = -w/4 + i * w/4;
        const phase = this.walkPhase + i * Math.PI / 2;
        
        // 上腿
        ctx.beginPath();
        ctx.moveTo(legX, 0);
        ctx.lineTo(legX - 5, -h/2 - 5 + Math.sin(phase) * 3);
        ctx.stroke();
        
        // 下腿
        ctx.beginPath();
        ctx.moveTo(legX, 0);
        ctx.lineTo(legX - 5, h/2 + 5 - Math.sin(phase) * 3);
        ctx.stroke();
      }
      
      // 身体 - 三个椭圆
      // 头部
      ctx.fillStyle = darkColor;
      ctx.beginPath();
      ctx.ellipse(w/2.5, 0, w/5, h/3, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // 胸部
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, w/4, h/2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // 腹部
      ctx.fillStyle = darkColor;
      ctx.beginPath();
      ctx.ellipse(-w/3, 0, w/3, h/2, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // 触角
      ctx.strokeStyle = darkColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w/2.5, -h/4);
      ctx.quadraticCurveTo(w/2 + 8, -h/2 - 5, w/2 + 5, -h/2 - 10);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(w/2.5, h/4);
      ctx.quadraticCurveTo(w/2 + 8, h/2 + 5, w/2 + 5, h/2 + 10);
      ctx.stroke();
      
      // 眼睛
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(w/3, -h/6, 2, 0, Math.PI * 2);
      ctx.arc(w/3, h/6, 2, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
    }
    
    isClicked(mx, my) {
      const dx = mx - this.x;
      const dy = my - this.y;
      return Math.sqrt(dx * dx + dy * dy) < this.size.w;
    }
    
    isOutOfBounds() {
      const margin = 50;
      return this.x < -margin || this.x > canvas.width + margin ||
             this.y < -margin || this.y > canvas.height + margin;
    }
  }
  
  // ==================== 特效类 ====================
  class Splash {
    constructor(x, y, isRed) {
      this.x = x;
      this.y = y;
      this.particles = [];
      this.life = 1;
      
      const color = isRed ? '#ef4444' : '#4ade80';
      const count = 12;
      
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 / count) * i;
        const speed = 3 + Math.random() * 4;
        this.particles.push({
          x: 0,
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3 + Math.random() * 4,
          color: color
        });
      }
    }
    
    update() {
      this.life -= 0.05;
      this.particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2; // 重力
        p.size *= 0.95;
      });
    }
    
    draw() {
      ctx.save();
      ctx.globalAlpha = this.life;
      ctx.translate(this.x, this.y);
      
      this.particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      
      ctx.restore();
    }
    
    isDead() {
      return this.life <= 0;
    }
  }
  
  // ==================== 游戏循环 ====================
  function gameLoop(currentTime) {
    if (!isPlaying) return;
    
    const dt = currentTime - lastTime;
    lastTime = currentTime;
    
    update(dt, currentTime);
    draw();
    
    animationId = requestAnimationFrame(gameLoop);
  }
  
  function update(dt, currentTime) {
    // 生成蚂蚁
    if (currentTime - lastSpawnTime > config.spawnInterval) {
      ants.push(new Ant());
      lastSpawnTime = currentTime;
    }
    
    // 更新蚂蚁
    ants.forEach(ant => ant.update(dt));
    ants = ants.filter(ant => !ant.isOutOfBounds());
    
    // 更新特效
    splashes.forEach(s => s.update());
    splashes = splashes.filter(s => !s.isDead());
  }
  
  function draw() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制背景纹理
    drawBackground();
    
    // 绘制蚂蚁
    ants.forEach(ant => ant.draw());
    
    // 绘制特效
    splashes.forEach(s => s.draw());
  }
  
  function drawBackground() {
    // 草地纹理
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 2, y - 10 - Math.random() * 10);
      ctx.lineTo(x + 4, y);
      ctx.fill();
    }
  }
  
  // ==================== 事件处理 ====================
  function handleClick(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    handleInput(x, y);
  }
  
  function handleTouch(e) {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    handleInput(x, y);
  }
  
  function handleInput(x, y) {
    if (!isPlaying) {
      if (isStarted && timeLeft > 0) return;
      startGame();
      return;
    }
    
    // 检查是否点击到蚂蚁
    for (let i = ants.length - 1; i >= 0; i--) {
      if (ants[i].isClicked(x, y)) {
        const ant = ants[i];
        
        // 创建特效
        splashes.push(new Splash(ant.x, ant.y, ant.isRed));
        
        // 计分
        if (ant.isRed) {
          score = Math.max(0, score - 5); // 红蚂蚁扣分
        } else {
          score += 1;
        }
        
        // 移除蚂蚁
        ants.splice(i, 1);
        updateUI();
        
        // 只处理第一个点击到的蚂蚁
        break;
      }
    }
  }
  
  // ==================== UI更新 ====================
  function updateUI() {
    scoreEl.textContent = score;
    timeEl.textContent = timeLeft || config.gameDuration;
    bestEl.textContent = bestScore;
  }
  
  // ==================== 启动 ====================
  init();
})();
