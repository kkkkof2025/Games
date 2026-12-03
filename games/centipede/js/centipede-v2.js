/**
 * Centipede V2 - Double Centipede Mode
 * 双蜈蚣模式：两条蜈蚣从顶部下降，蘑菇更多，蜘蛛更快
 */
(function createCentipedeV2(global) {
  const CANVAS_WIDTH = 960;
  const CANVAS_HEIGHT = 540;
  const CELL_SIZE = 20;
  const COLS = CANVAS_WIDTH / CELL_SIZE;
  const ROWS = CANVAS_HEIGHT / CELL_SIZE;
  
  const PLAYER_SPEED = 6;
  const BULLET_SPEED = 10;
  const CENTIPEDE_SPEED = 3;
  const SPIDER_SPEED = 3.5;
  
  const COLORS = {
    bg: '#0a0618',
    grid: '#1a1030',
    player: '#00ff88',
    playerShot: '#00ff88',
    centipede1: '#ff00ff',
    centipede1Head: '#ff40ff',
    centipede2: '#00ffff',
    centipede2Head: '#40ffff',
    mushroom: '#00ff00',
    spider: '#ff8800',
    bullet: '#ffffff'
  };

  function createGame() {
    let canvas, ctx;
    let player, bullets, centipedes, mushrooms, spider;
    let score, lives, level, gameLoop;
    let isRunning, isPaused;
    let setHud, setStatus, setInstruction, setControls;
    let mouseX = CANVAS_WIDTH / 2;
    let keys = {};

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;
      setInstruction = options.setInstruction;
      setControls = options.setControls;

      canvas.width = CANVAS_WIDTH;
      canvas.height = CANVAS_HEIGHT;

      reset();
      draw();
      setStatus('按"开始"开始游戏');
      setInstruction('使用鼠标或方向键移动，点击或按空格键射击 - 双蜈蚣模式！');
    }

    function reset() {
      player = {
        x: CANVAS_WIDTH / 2,
        y: CANVAS_HEIGHT - 40,
        width: 30,
        height: 20
      };
      
      bullets = [];
      mushrooms = [];
      centipedes = [
        createCentipede(10, 40, COLORS.centipede1, COLORS.centipede1Head),
        createCentipede(10, 60 + 10 * CELL_SIZE, COLORS.centipede2, COLORS.centipede2Head)
      ];
      spider = createSpider();
      
      score = 0;
      lives = 3;
      level = 1;
      isRunning = false;
      isPaused = false;
      
      generateMushrooms(35);
      updateHud();
    }

    function createCentipede(length, startY, color, headColor) {
      const segments = [];
      for (let i = 0; i < length; i++) {
        segments.push({
          x: 40 + i * CELL_SIZE,
          y: startY,
          dir: 1,
          alive: true
        });
      }
      return {
        segments: segments,
        speed: CENTIPEDE_SPEED,
        moveCounter: 0,
        color: color,
        headColor: headColor
      };
    }

    function createSpider() {
      return {
        x: Math.random() * (CANVAS_WIDTH - 40) + 20,
        y: CANVAS_HEIGHT - 100,
        dx: (Math.random() > 0.5 ? 1 : -1) * SPIDER_SPEED,
        dy: (Math.random() > 0.5 ? 1 : -1) * SPIDER_SPEED * 0.5,
        alive: true,
        moveCounter: 0
      };
    }

    function generateMushrooms(count) {
      for (let i = 0; i < count; i++) {
        let x, y;
        do {
          x = Math.floor(Math.random() * (COLS - 2)) * CELL_SIZE + CELL_SIZE;
          y = Math.floor(Math.random() * (ROWS - 6)) * CELL_SIZE + CELL_SIZE;
        } while (isMushroomAt(x, y) || isPlayerArea(y));
        
        mushrooms.push({ x: x, y: y, hits: 3 });
      }
    }

    function isMushroomAt(x, y) {
      return mushrooms.some(m => m.x === x && m.y === y);
    }

    function isPlayerArea(y) {
      return y > CANVAS_HEIGHT - 80;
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

      // 网格
      ctx.strokeStyle = COLORS.grid;
      ctx.lineWidth = 0.3;
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL_SIZE, 0);
        ctx.lineTo(x * CELL_SIZE, CANVAS_HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL_SIZE);
        ctx.lineTo(CANVAS_WIDTH, y * CELL_SIZE);
        ctx.stroke();
      }

      // 蘑菇
      mushrooms.forEach(m => {
        ctx.fillStyle = COLORS.mushroom;
        ctx.globalAlpha = m.hits / 3;
        ctx.fillRect(m.x - CELL_SIZE/2, m.y - CELL_SIZE/2, CELL_SIZE, CELL_SIZE);
        ctx.globalAlpha = 1;
      });

      // 蜈蚣（两条）
      centipedes.forEach(cent => {
        cent.segments.forEach((seg, i) => {
          if (!seg.alive) return;
          ctx.fillStyle = i === 0 ? cent.headColor : cent.color;
          ctx.fillRect(seg.x - CELL_SIZE/2, seg.y - CELL_SIZE/2, CELL_SIZE, CELL_SIZE);
        });
      });

      // 蜘蛛
      if (spider.alive) {
        ctx.fillStyle = COLORS.spider;
        ctx.beginPath();
        ctx.arc(spider.x, spider.y, 12, 0, Math.PI * 2);
        ctx.fill();
      }

      // 玩家
      ctx.fillStyle = COLORS.player;
      ctx.fillRect(player.x - player.width/2, player.y - player.height/2, player.width, player.height);
      
      // 炮管
      ctx.fillStyle = COLORS.playerShot;
      ctx.fillRect(player.x - 3, player.y - player.height, 6, player.height);

      // 子弹
      ctx.fillStyle = COLORS.bullet;
      bullets.forEach(b => {
        ctx.fillRect(b.x - 2, b.y - 4, 4, 8);
      });
    }

    function update() {
      // 移动玩家
      if (keys['ArrowLeft'] || keys['KeyA']) {
        player.x = Math.max(player.width/2, player.x - PLAYER_SPEED);
      }
      if (keys['ArrowRight'] || keys['KeyD']) {
        player.x = Math.min(CANVAS_WIDTH - player.width/2, player.x + PLAYER_SPEED);
      }
      if (keys['ArrowUp'] || keys['KeyW']) {
        player.y = Math.max(60, player.y - PLAYER_SPEED);
      }
      if (keys['ArrowDown'] || keys['KeyS']) {
        player.y = Math.min(CANVAS_HEIGHT - player.height/2, player.y + PLAYER_SPEED);
      }

      // 鼠标控制
      if (mouseX !== undefined) {
        player.x = Math.max(player.width/2, Math.min(CANVAS_WIDTH - player.width/2, mouseX));
      }

      // 移动子弹
      bullets = bullets.filter(b => {
        b.y -= BULLET_SPEED;
        return b.y > 0;
      });

      // 移动蜈蚣（两条）
      centipedes.forEach(cent => {
        cent.moveCounter++;
        if (cent.moveCounter >= Math.max(1, 8 - level)) {
          cent.moveCounter = 0;
          moveCentipede(cent);
        }
      });

      // 移动蜘蛛
      spider.moveCounter++;
      if (spider.moveCounter >= 4) {
        spider.moveCounter = 0;
        moveSpider();
      }

      // 碰撞检测
      checkCollisions();

      // 检查关卡完成
      const allDead = centipedes.every(cent => cent.segments.every(s => !s.alive));
      if (allDead) {
        level++;
        centipedes = [
          createCentipede(10 + level * 2, 40, COLORS.centipede1, COLORS.centipede1Head),
          createCentipede(10 + level * 2, 60 + 10 * CELL_SIZE, COLORS.centipede2, COLORS.centipede2Head)
        ];
        generateMushrooms(15);
        spider = createSpider();
        setStatus('关卡 ' + level + ' - 双蜈蚣更强了！');
      }

      draw();
      updateHud();
    }

    function moveCentipede(cent) {
      cent.segments.forEach(seg => {
        if (!seg.alive) return;

        seg.x += seg.dir * CELL_SIZE;

        // 碰墙
        if (seg.x < CELL_SIZE || seg.x >= CANVAS_WIDTH - CELL_SIZE) {
          seg.dir *= -1;
          seg.y += CELL_SIZE;
          
          // 如果到底部，游戏结束
          if (seg.y >= CANVAS_HEIGHT - 60) {
            gameOver();
            return;
          }
        }

        // 碰蘑菇
        if (isMushroomAt(seg.x, seg.y + CELL_SIZE)) {
          seg.dir *= -1;
          seg.y += CELL_SIZE;
        }
      });
    }

    function moveSpider() {
      if (!spider.alive) return;

      spider.x += spider.dx;
      spider.y += spider.dy;

      // 边界反弹
      if (spider.x < 20 || spider.x > CANVAS_WIDTH - 20) {
        spider.dx *= -1;
      }
      if (spider.y < CANVAS_HEIGHT - 150 || spider.y > CANVAS_HEIGHT - 60) {
        spider.dy *= -1;
      }
    }

    function checkCollisions() {
      // 子弹击中蜈蚣
      bullets.forEach((b, bi) => {
        centipedes.forEach(cent => {
          cent.segments.forEach((seg, si) => {
            if (!seg.alive) return;
            
            if (Math.abs(b.x - seg.x) < CELL_SIZE/2 && Math.abs(b.y - seg.y) < CELL_SIZE/2) {
              // 击中
              seg.alive = false;
              bullets.splice(bi, 1);
              score += 100;
              
              // 创建蘑菇
              mushrooms.push({ x: seg.x, y: seg.y, hits: 3 });
            }
          });
        });
      });

      // 子弹击中蜘蛛
      bullets.forEach((b, bi) => {
        if (!spider.alive) return;
        
        if (Math.abs(b.x - spider.x) < 15 && Math.abs(b.y - spider.y) < 15) {
          spider.alive = false;
          bullets.splice(bi, 1);
          score += 500;
          setTimeout(() => {
            spider = createSpider();
          }, 1500);
        }
      });

      // 子弹击中蘑菇
      bullets.forEach((b, bi) => {
        mushrooms.forEach((m, mi) => {
          if (Math.abs(b.x - m.x) < CELL_SIZE/2 && Math.abs(b.y - m.y) < CELL_SIZE/2) {
            m.hits--;
            bullets.splice(bi, 1);
            if (m.hits <= 0) {
              mushrooms.splice(mi, 1);
              score += 10;
            }
          }
        });
      });

      // 蜈蚣碰到玩家
      centipedes.forEach(cent => {
        cent.segments.forEach(seg => {
          if (!seg.alive) return;
          
          if (Math.abs(seg.x - player.x) < 20 && Math.abs(seg.y - player.y) < 20) {
            loseLife();
          }
        });
      });

      // 蜘蛛碰到玩家
      if (spider.alive) {
        if (Math.abs(spider.x - player.x) < 20 && Math.abs(spider.y - player.y) < 20) {
          loseLife();
        }
      }
    }

    function loseLife() {
      lives--;
      if (lives <= 0) {
        gameOver();
      } else {
        player.x = CANVAS_WIDTH / 2;
        player.y = CANVAS_HEIGHT - 40;
        setStatus('失去一条生命！剩余：' + lives);
      }
    }

    function shoot() {
      bullets.push({
        x: player.x,
        y: player.y - player.height
      });
    }

    function gameOver() {
      isRunning = false;
      clearInterval(gameLoop);
      setStatus('游戏结束！得分：' + score);
      updateHud();
      
      // 保存最高分
      const best = parseInt(localStorage.getItem('best-centipede') || '0');
      if (score > best) {
        localStorage.setItem('best-centipede', score);
        setStatus('游戏结束！新纪录：' + score);
      }
    }

    function start() {
      if (isRunning) return;
      isRunning = true;
      isPaused = false;
      updateHud();
      setStatus('游戏中 - 双蜈蚣模式！');
      setControls({
        startDisabled: true,
        pauseDisabled: false,
        restartDisabled: false,
        pauseLabel: '暂停'
      });
      gameLoop = setInterval(update, 1000 / 60);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      
      if (isPaused) {
        clearInterval(gameLoop);
        setStatus('已暂停');
        setControls({ pauseLabel: '继续' });
      } else {
        gameLoop = setInterval(update, 1000 / 60);
        setStatus('游戏中 - 双蜈蚣模式！');
        setControls({ pauseLabel: '暂停' });
      }
      updateHud();
    }

    function restart() {
      clearInterval(gameLoop);
      reset();
      draw();
      setStatus('按"开始"开始游戏');
      setControls({
        startDisabled: false,
        pauseDisabled: true,
        restartDisabled: false,
        pauseLabel: '暂停'
      });
    }

    function destroy() {
      clearInterval(gameLoop);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleShoot);
    }

    function handleKeyDown(e) {
      keys[e.code] = true;
      e.preventDefault();
    }

    function handleKeyUp(e) {
      keys[e.code] = false;
    }

    function handleMouseMove(e) {
      const rect = canvas.getBoundingClientRect();
      mouseX = (e.clientX - rect.left) * (CANVAS_WIDTH / rect.width);
    }

    function handleClick(e) {
      if (isRunning && !isPaused) {
        shoot();
      }
    }

    function handleShoot(e) {
      if (e.code === 'Space' && isRunning && !isPaused) {
        shoot();
        e.preventDefault();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleShoot);

    return {
      mount,
      start,
      togglePause,
      restart,
      destroy
    };
  }

  global.CentipedeArcade = global.CentipedeArcade || {};
  global.CentipedeArcade.createCentipedeV2 = createGame;
})(window);
