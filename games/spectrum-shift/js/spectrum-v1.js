/**
 * Spectrum V1: 光谱漂移
 * Enemies cycle through color spectrum, only match your current color to destroy them
 */
(function (global) {
  var COLORS = [
    { name: '红', hex: '#ff4757' },
    { name: '蓝', hex: '#3cd0ff' },
    { name: '绿', hex: '#3ee58c' },
    { name: '黄', hex: '#ffc857' },
    { name: '紫', hex: '#a855f7' }
  ];

  var CANVAS_W = 960;
  var CANVAS_H = 540;
  var ENEMY_RADIUS = 28;
  var MAX_LEVEL = 5;

  function createSpectrumV1() {
    var canvas, ctx;
    var setHudFn, setStatusFn, setInstructionFn, setControlsFn;
    var animationId = null;
    var paused = false;

    // game state
    var playerColorIdx = 0;
    var score = 0;
    var lives = 3;
    var level = 1;
    var enemies = [];
    var combo = 0;
    var gameRunning = false;
    var lastTime = 0;
    var enemiesKilled = 0;
    var enemiesToKill = 0;
    var spawnTimer = 0;
    var spawnInterval = 2000;
    var speedMultiplier = 1.0;

    function mount(opts) {
      canvas = opts.canvas;
      ctx = canvas.getContext('2d');
      setHudFn = opts.setHud;
      setStatusFn = opts.setStatus;
      setInstructionFn = opts.setInstruction;
      setControlsFn = opts.setControls;
      bindInput();
      drawIdle();
    }

    function start() {
      if (gameRunning) return;
      gameRunning = true;
      paused = false;
      score = 0;
      lives = 3;
      level = 1;
      combo = 0;
      enemies = [];
      enemiesKilled = 0;
      enemiesToKill = getEnemiesForLevel(level);
      spawnTimer = 0;
      lastTime = performance.now();

      setHudFn({ score: score, lives: lives, level: level, state: '进行中' });
      setStatusFn('第 ' + level + ' 关开始！');
      setControlsFn({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停' });
      loop();
    }

    function togglePause() {
      if (!gameRunning) return;
      paused = !paused;
      if (paused) {
        cancelAnimationFrame(animationId);
        setStatusFn('已暂停');
        setControlsFn({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '继续' });
      } else {
        lastTime = performance.now();
        setStatusFn('继续游戏中...');
        setControlsFn({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停' });
        loop();
      }
    }

    function restart() {
      cancelAnimationFrame(animationId);
      gameRunning = false;
      paused = false;
      score = 0;
      lives = 3;
      level = 1;
      combo = 0;
      enemies = [];
      enemiesKilled = 0;
      enemiesToKill = getEnemiesForLevel(level);
      drawIdle();
      setHudFn({ score: score, lives: lives, level: level, state: '空闲' });
      setStatusFn('准备就绪');
      setInstructionFn('按1-5键切换颜色，点击匹配的敌人消灭它们。');
      setControlsFn({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
    }

    function destroy() {
      cancelAnimationFrame(animationId);
      gameRunning = false;
      unbindInput();
    }

    function loop() {
      if (paused) return;
      var now = performance.now();
      var dt = Math.min(now - lastTime, 50);
      lastTime = now;
      update(dt);
      render();
      animationId = requestAnimationFrame(loop);
    }

    function update(dt) {
      spawnTimer += dt;
      if (spawnTimer >= spawnInterval) {
        spawnTimer = 0;
        spawnEnemy();
      }

      for (var i = enemies.length - 1; i >= 0; i--) {
        var e = enemies[i];
        e.y += e.vy * (dt / 1000);
        e.x += e.vx * (dt / 1000);
        e.hueShift += e.shiftSpeed * (dt / 1000);
        e.hueShift = e.hueShift % COLORS.length;
        e.colorIdx = Math.floor(e.hueShift) % COLORS.length;
        e.huePhase = (e.hueShift * Math.PI * 2) % (Math.PI * 2);

        // bounce off sides
        if (e.x < ENEMY_RADIUS) { e.x = ENEMY_RADIUS; e.vx = Math.abs(e.vx); }
        if (e.x > CANVAS_W - ENEMY_RADIUS) { e.x = CANVAS_W - ENEMY_RADIUS; e.vx = -Math.abs(e.vx); }

        // enemy reaches bottom
        if (e.y > CANVAS_H + ENEMY_RADIUS) {
          enemies.splice(i, 1);
          lives--;
          combo = 0;
          setHudFn({ lives: lives });
          if (lives <= 0) {
            gameOver();
            return;
          }
        }
      }
    }

    function spawnEnemy() {
      var total = enemiesToKill;
      if (enemiesKilled >= total && total > 0) {
        advanceLevel();
        return;
      }
      var col = Math.floor(Math.random() * COLORS.length);
      var hueStart = Math.floor(Math.random() * COLORS.length);
      enemies.push({
        x: ENEMY_RADIUS + Math.random() * (CANVAS_W - ENEMY_RADIUS * 2),
        y: -ENEMY_RADIUS,
        vx: (Math.random() - 0.5) * 40 * speedMultiplier,
        vy: (50 + Math.random() * 30) * speedMultiplier,
        colorIdx: col,
        hueShift: hueStart,
        shiftSpeed: 0.3 + Math.random() * 0.5,
        huePhase: 0,
        radius: ENEMY_RADIUS
      });
    }

    function advanceLevel() {
      level++;
      if (level > MAX_LEVEL) {
        level = MAX_LEVEL;
        victory();
        return;
      }
      enemies = [];
      enemiesKilled = 0;
      enemiesToKill = getEnemiesForLevel(level);
      spawnInterval = Math.max(400, spawnInterval - 200);
      speedMultiplier = 1.0 + (level - 1) * 0.25;
      setHudFn({ level: level });
      setStatusFn('第 ' + level + ' 关开始！');
    }

    function victory() {
      cancelAnimationFrame(animationId);
      gameRunning = false;
      var best = localStorage.getItem('best-spectrum-v1') || 0;
      if (score > best) {
        localStorage.setItem('best-spectrum-v1', score);
        setStatusFn('恭喜通关！新纪录：' + score + ' 分！');
      } else {
        setStatusFn('恭喜通关！得分：' + score + '，最高：' + best);
      }
      setHudFn({ state: '胜利' });
      setControlsFn({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
      drawGameOver(true);
    }

    function gameOver() {
      cancelAnimationFrame(animationId);
      gameRunning = false;
      var best = localStorage.getItem('best-spectrum-v1') || 0;
      if (score > best) {
        localStorage.setItem('best-spectrum-v1', score);
        setStatusFn('游戏结束！新纪录：' + score + ' 分！');
      } else {
        setStatusFn('游戏结束！得分：' + score + '，最高：' + best);
      }
      setHudFn({ state: '失败' });
      setControlsFn({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
      drawGameOver(false);
    }

    function render() {
      if (!ctx) return;
      // background
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = '#020d18';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // gradient overlay
      var grad = ctx.createRadialGradient(CANVAS_W / 2, 0, 0, CANVAS_W / 2, 0, CANVAS_H);
      grad.addColorStop(0, 'rgba(22, 58, 78, 0.3)');
      grad.addColorStop(1, 'rgba(4, 16, 24, 0.9)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // bottom danger line
      ctx.strokeStyle = 'rgba(255, 71, 87, 0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(0, CANVAS_H - 30);
      ctx.lineTo(CANVAS_W, CANVAS_H - 30);
      ctx.stroke();
      ctx.setLineDash([]);

      // player color bar
      var curColor = COLORS[playerColorIdx];
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, CANVAS_H - 55, 160, 50);
      ctx.fillStyle = curColor.hex;
      ctx.fillRect(0, CANVAS_H - 55, 12, 50);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px Chakra Petch, sans-serif';
      ctx.fillText('当前: ' + curColor.name, 20, CANVAS_H - 22);
      ctx.fillText('生命: ' + lives, 20, CANVAS_H - 38);

      // color palette indicator
      for (var ci = 0; ci < COLORS.length; ci++) {
        var cx = 180 + ci * 44;
        var cy = CANVAS_H - 30;
        ctx.beginPath();
        ctx.arc(cx, cy, 16, 0, Math.PI * 2);
        ctx.fillStyle = COLORS[ci].hex;
        ctx.fill();
        ctx.strokeStyle = ci === playerColorIdx ? '#fff' : 'rgba(255,255,255,0.3)';
        ctx.lineWidth = ci === playerColorIdx ? 3 : 1;
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Chakra Petch, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(ci + 1), cx, cy + 4);
      }
      ctx.textAlign = 'left';

      // combo display
      if (combo >= 2) {
        ctx.fillStyle = '#ffc857';
        ctx.font = 'bold 20px Chakra Petch, sans-serif';
        ctx.fillText('连击 x' + combo, CANVAS_W / 2 - 40, 40);
      }

      // level display
      ctx.fillStyle = '#3cd0ff';
      ctx.font = 'bold 16px Chakra Petch, sans-serif';
      ctx.fillText('第 ' + level + ' / ' + MAX_LEVEL + ' 关', CANVAS_W - 140, 30);
      ctx.fillStyle = '#9db9c9';
      ctx.font = '14px Chakra Petch, sans-serif';
      ctx.fillText('消灭: ' + enemiesKilled + ' / ' + enemiesToKill, CANVAS_W - 140, 50);

      // draw enemies
      for (var ei = 0; ei < enemies.length; ei++) {
        var enemy = enemies[ei];
        var enemyColor = COLORS[enemy.colorIdx];
        var pulse = 1 + 0.05 * Math.sin(performance.now() / 300 + ei);

        // glow
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, enemy.radius * pulse * 1.4, 0, Math.PI * 2);
        var glow = ctx.createRadialGradient(enemy.x, enemy.y, 0, enemy.x, enemy.y, enemy.radius * pulse * 1.4);
        glow.addColorStop(0, enemyColor.hex + '44');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.fill();

        // body
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, enemy.radius * pulse, 0, Math.PI * 2);
        ctx.fillStyle = enemyColor.hex;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // inner highlight
        ctx.beginPath();
        ctx.arc(enemy.x - enemy.radius * 0.3, enemy.y - enemy.radius * 0.3, enemy.radius * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fill();
      }
    }

    function drawIdle() {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = '#020d18';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      var grad = ctx.createRadialGradient(CANVAS_W / 2, CANVAS_H / 2, 0, CANVAS_W / 2, CANVAS_H / 2, 300);
      grad.addColorStop(0, 'rgba(22, 58, 78, 0.4)');
      grad.addColorStop(1, 'rgba(4, 16, 24, 0.9)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.fillStyle = '#3cd0ff';
      ctx.font = 'bold 32px Chakra Petch, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('光谱漂移 V1', CANVAS_W / 2, CANVAS_H / 2 - 40);
      ctx.fillStyle = '#9db9c9';
      ctx.font = '18px Chakra Petch, sans-serif';
      ctx.fillText('按 1-5 切换颜色，点击匹配的敌人', CANVAS_W / 2, CANVAS_H / 2 + 10);
      ctx.fillText('连续击杀获得连击加成', CANVAS_W / 2, CANVAS_H / 2 + 36);

      // color palette demo
      for (var di = 0; di < COLORS.length; di++) {
        var dx = CANVAS_W / 2 - (COLORS.length * 36) + di * 72;
        ctx.beginPath();
        ctx.arc(dx, CANVAS_H / 2 + 90, 22, 0, Math.PI * 2);
        ctx.fillStyle = COLORS[di].hex;
        ctx.fill();
      }
      ctx.textAlign = 'left';
    }

    function drawGameOver(victory) {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = '#020d18';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      var grad = ctx.createRadialGradient(CANVAS_W / 2, CANVAS_H / 2, 0, CANVAS_W / 2, CANVAS_H / 2, 300);
      grad.addColorStop(0, victory ? 'rgba(62, 229, 140, 0.2)' : 'rgba(255, 71, 87, 0.2)');
      grad.addColorStop(1, 'rgba(4, 16, 24, 0.9)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.fillStyle = victory ? '#3ee58c' : '#ff4757';
      ctx.font = 'bold 40px Chakra Petch, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(victory ? '恭喜通关！' : '游戏结束', CANVAS_W / 2, CANVAS_H / 2 - 50);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 28px Chakra Petch, sans-serif';
      ctx.fillText('得分: ' + score, CANVAS_W / 2, CANVAS_H / 2 + 10);
      var best = localStorage.getItem('best-spectrum-v1') || 0;
      ctx.fillStyle = '#ffc857';
      ctx.font = '20px Chakra Petch, sans-serif';
      ctx.fillText('最高: ' + best, CANVAS_W / 2, CANVAS_H / 2 + 50);
      ctx.textAlign = 'left';
    }

    function getEnemiesForLevel(lvl) {
      return 6 + (lvl - 1) * 4;
    }

    function bindInput() {
      document.addEventListener('keydown', onKeyDown);
      canvas.addEventListener('click', onCanvasClick);
    }

    function unbindInput() {
      document.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('click', onCanvasClick);
    }

    function onKeyDown(e) {
      if (!gameRunning || paused) return;
      var key = e.key;
      if (key >= '1' && key <= '5') {
        playerColorIdx = parseInt(key) - 1;
      }
    }

    function onCanvasClick(e) {
      if (!gameRunning || paused) return;
      var rect = canvas.getBoundingClientRect();
      var scaleX = CANVAS_W / rect.width;
      var scaleY = CANVAS_H / rect.height;
      var mx = (e.clientX - rect.left) * scaleX;
      var my = (e.clientY - rect.top) * scaleY;

      for (var i = enemies.length - 1; i >= 0; i--) {
        var enemy = enemies[i];
        var dx = mx - enemy.x;
        var dy = my - enemy.y;
        if (Math.sqrt(dx * dx + dy * dy) <= enemy.radius + 4) {
          if (enemy.colorIdx === playerColorIdx) {
            // correct!
            combo++;
            var comboBonus = combo >= 3 ? (combo - 2) * 20 : 0;
            score += 100 + comboBonus;
            enemiesKilled++;
            enemies.splice(i, 1);
            setHudFn({ score: score });
            if (enemiesKilled >= enemiesToKill && level < MAX_LEVEL) {
              advanceLevel();
            } else if (enemiesKilled >= enemiesToKill && level >= MAX_LEVEL) {
              victory();
            }
          } else {
            // wrong color - bounce back faster
            enemy.vy = Math.abs(enemy.vy) * 2;
            enemy.vx = (Math.random() - 0.5) * 80;
            combo = 0;
          }
          return;
        }
      }
    }

    var instance = {
      mount: mount,
      start: start,
      togglePause: togglePause,
      restart: restart,
      destroy: destroy
    };

    global.SpectrumArcade = global.SpectrumArcade || {};
    global.SpectrumArcade.createSpectrumV1 = function () { return instance; };
  }

  createSpectrumV1();
})(window);