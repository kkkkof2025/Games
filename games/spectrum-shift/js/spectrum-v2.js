/**
 * Spectrum V2: 光谱链式
 * Chain reactions: same color enemies multiply each other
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
  var MAX_WAVES = 10;

  function createSpectrumV2() {
    var canvas, ctx;
    var setHudFn, setStatusFn, setInstructionFn, setControlsFn;
    var animationId = null;
    var paused = false;

    // game state
    var score = 0;
    var wave = 1;
    var enemies = [];
    var locked = false;
    var lockTimer = 0;
    var lockDuration = 3000;
    var gameRunning = false;
    var lastTime = 0;
    var waveColorIdx = 0;
    var spawnTimer = 0;
    var spawnInterval = 1200;
    var enemiesSpawned = 0;
    var enemiesToSpawn = 0;
    var lockedColorIdx = 0;
    var waveAllSameColor = true;
    var particles = [];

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
      wave = 1;
      enemies = [];
      particles = [];
      locked = false;
      lockTimer = 0;
      enemiesSpawned = 0;
      enemiesToSpawn = getEnemiesForWave(wave);
      waveColorIdx = Math.floor(Math.random() * COLORS.length);
      lockedColorIdx = waveColorIdx;
      waveAllSameColor = true;
      spawnTimer = 0;
      spawnInterval = 1200;
      lastTime = performance.now();

      setHudFn({ score: score, lives: wave, level: wave, state: '进行中' });
      setStatusFn('第 ' + wave + ' 波开始！');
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
      wave = 1;
      enemies = [];
      particles = [];
      locked = false;
      lockTimer = 0;
      drawIdle();
      setHudFn({ score: score, lives: wave, level: wave, state: '空闲' });
      setStatusFn('准备就绪');
      setInstructionFn('点击敌人消灭，分裂后按空格锁定颜色3秒！');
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
      // lock timer
      if (locked) {
        lockTimer -= dt;
        if (lockTimer <= 0) {
          locked = false;
          setStatusFn('颜色锁定已解除');
        }
      }

      // spawn enemies
      if (enemiesSpawned < enemiesToSpawn) {
        spawnTimer += dt;
        if (spawnTimer >= spawnInterval) {
          spawnTimer = 0;
          spawnEnemy(waveColorIdx);
          enemiesSpawned++;
        }
      }

      // move enemies
      for (var i = enemies.length - 1; i >= 0; i--) {
        var e = enemies[i];
        e.y += e.vy * (dt / 1000);
        e.x += e.vx * (dt / 1000);
        // slight drift toward center
        e.vx += (CANVAS_W / 2 - e.x) * 0.001;

        if (e.x < e.radius) { e.x = e.radius; e.vx = Math.abs(e.vx) * 0.8; }
        if (e.x > CANVAS_W - e.radius) { e.x = CANVAS_W - e.radius; e.vx = -Math.abs(e.vx) * 0.8; }
        if (e.y < e.radius) { e.y = e.radius; e.vy = Math.abs(e.vy) * 0.8; }
        if (e.y > CANVAS_H - e.radius) { e.y = CANVAS_H - e.radius; e.vy = -Math.abs(e.vy) * 0.8; }

        // color shift
        if (!locked) {
          e.hueShift += e.shiftSpeed * (dt / 1000);
          e.hueShift = e.hueShift % COLORS.length;
          e.colorIdx = Math.floor(e.hueShift) % COLORS.length;
          if (e.colorIdx !== waveColorIdx) {
            waveAllSameColor = false;
          }
        }
      }

      // particles
      for (var pi = particles.length - 1; pi >= 0; pi--) {
        var p = particles[pi];
        p.x += p.vx * (dt / 1000);
        p.y += p.vy * (dt / 1000);
        p.life -= dt;
        p.alpha = Math.max(0, p.life / p.maxLife);
        if (p.life <= 0) {
          particles.splice(pi, 1);
        }
      }

      // check wave complete
      if (enemiesSpawned >= enemiesToSpawn && enemies.length === 0) {
        completeWave();
      }
    }

    function spawnEnemy(colorIdx, x, y, radius) {
      var r = radius || (22 + Math.random() * 10);
      var ex = x !== undefined ? x : r + Math.random() * (CANVAS_W - r * 2);
      var ey = y !== undefined ? y : r + Math.random() * (CANVAS_H * 0.6);
      enemies.push({
        x: ex,
        y: ey,
        vx: (Math.random() - 0.5) * 30,
        vy: (Math.random() - 0.5) * 20,
        colorIdx: colorIdx,
        hueShift: colorIdx,
        shiftSpeed: 0.2 + Math.random() * 0.4,
        radius: r
      });
    }

    function completeWave() {
      var waveBonus = wave * 100;
      var chainBonus = waveAllSameColor ? wave * 200 : 0;
      score += waveBonus + chainBonus;

      var msg = '第 ' + wave + ' 波完成！得分: +' + (waveBonus + chainBonus);
      if (chainBonus > 0) {
        msg += ' (同色连锁+' + chainBonus + ')';
      }
      setStatusFn(msg);

      wave++;
      if (wave > MAX_WAVES) {
        victory();
        return;
      }

      enemies = [];
      particles = [];
      enemiesSpawned = 0;
      enemiesToSpawn = getEnemiesForWave(wave);
      waveColorIdx = Math.floor(Math.random() * COLORS.length);
      lockedColorIdx = waveColorIdx;
      waveAllSameColor = true;
      spawnInterval = Math.max(500, spawnInterval - 80);
      spawnTimer = 0;
      setHudFn({ score: score, level: wave });
      setStatusFn('第 ' + wave + ' 波开始！');
    }

    function victory() {
      cancelAnimationFrame(animationId);
      gameRunning = false;
      var best = localStorage.getItem('best-spectrum-v2') || 0;
      if (score > best) {
        localStorage.setItem('best-spectrum-v2', score);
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
      var best = localStorage.getItem('best-spectrum-v2') || 0;
      if (score > best) {
        localStorage.setItem('best-spectrum-v2', score);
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
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = '#020d18';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      var grad = ctx.createRadialGradient(CANVAS_W / 2, 0, 0, CANVAS_W / 2, 0, CANVAS_H);
      grad.addColorStop(0, 'rgba(22, 58, 78, 0.3)');
      grad.addColorStop(1, 'rgba(4, 16, 24, 0.9)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // wave info
      ctx.fillStyle = '#3cd0ff';
      ctx.font = 'bold 16px Chakra Petch, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('第 ' + wave + ' / ' + MAX_WAVES + ' 波', 20, 30);
      ctx.fillStyle = '#9db9c9';
      ctx.font = '14px Chakra Petch, sans-serif';
      ctx.fillText('出现: ' + enemiesSpawned + ' / ' + enemiesToSpawn, 20, 50);

      // lock status
      if (locked) {
        var lockSec = Math.ceil(lockTimer / 1000);
        ctx.fillStyle = '#ffc857';
        ctx.font = 'bold 16px Chakra Petch, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🔒 颜色锁定: ' + lockSec + '秒', CANVAS_W / 2, 30);
      } else {
        ctx.fillStyle = 'rgba(255,200,87,0.5)';
        ctx.font = '13px Chakra Petch, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('按空格锁定颜色', CANVAS_W / 2, 30);
      }
      ctx.textAlign = 'left';

      // same-color bonus indicator
      if (waveAllSameColor && enemies.length > 0) {
        ctx.fillStyle = '#ffc857';
        ctx.font = 'bold 14px Chakra Petch, sans-serif';
        ctx.fillText('同色连锁激活中！', CANVAS_W - 160, 30);
      }

      // draw particles
      for (var pi = 0; pi < particles.length; pi++) {
        var p = particles[pi];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.alpha, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(p.alpha * 255).toString(16).padStart(2, '0');
        ctx.fill();
      }

      // draw enemies
      for (var ei = 0; ei < enemies.length; ei++) {
        var enemy = enemies[ei];
        var enemyColor = COLORS[enemy.colorIdx];
        var pulse = 1 + 0.06 * Math.sin(performance.now() / 250 + ei);

        // glow
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, enemy.radius * pulse * 1.5, 0, Math.PI * 2);
        var glow = ctx.createRadialGradient(enemy.x, enemy.y, 0, enemy.x, enemy.y, enemy.radius * pulse * 1.5);
        glow.addColorStop(0, enemyColor.hex + '55');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.fill();

        // body
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, enemy.radius * pulse, 0, Math.PI * 2);
        ctx.fillStyle = enemyColor.hex;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // inner
        ctx.beginPath();
        ctx.arc(enemy.x - enemy.radius * 0.3, enemy.y - enemy.radius * 0.3, enemy.radius * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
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

      ctx.fillStyle = '#a855f7';
      ctx.font = 'bold 32px Chakra Petch, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('光谱链式 V2', CANVAS_W / 2, CANVAS_H / 2 - 50);
      ctx.fillStyle = '#9db9c9';
      ctx.font = '18px Chakra Petch, sans-serif';
      ctx.fillText('点击敌人消灭，触发链式分裂', CANVAS_W / 2, CANVAS_H / 2);
      ctx.fillText('按空格锁定颜色3秒，防止漂移', CANVAS_W / 2, CANVAS_H / 2 + 30);
      ctx.fillStyle = '#ffc857';
      ctx.font = '16px Chakra Petch, sans-serif';
      ctx.fillText('同色连锁 = 超高加成！', CANVAS_W / 2, CANVAS_H / 2 + 65);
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
      var best = localStorage.getItem('best-spectrum-v2') || 0;
      ctx.fillStyle = '#ffc857';
      ctx.font = '20px Chakra Petch, sans-serif';
      ctx.fillText('最高: ' + best, CANVAS_W / 2, CANVAS_H / 2 + 50);
      ctx.textAlign = 'left';
    }

    function getEnemiesForWave(w) {
      return 3 + w * 2;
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
      if (e.code === 'Space') {
        e.preventDefault();
        if (!gameRunning || paused) return;
        if (!locked) {
          locked = true;
          lockTimer = lockDuration;
          lockedColorIdx = waveColorIdx;
          setStatusFn('颜色已锁定！3秒内不变');
        }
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
          var colorName = COLORS[enemy.colorIdx].name;
          var colorHex = COLORS[enemy.colorIdx].hex;

          // particles burst
          for (var p = 0; p < 8; p++) {
            var angle = (Math.PI * 2 / 8) * p;
            particles.push({
              x: enemy.x,
              y: enemy.y,
              vx: Math.cos(angle) * 80,
              vy: Math.sin(angle) * 80,
              r: enemy.radius * 0.4,
              color: colorHex,
              life: 400,
              maxLife: 400,
              alpha: 1
            });
          }

          // split into 2 smaller enemies with random color
          var newR = enemy.radius * 0.65;
          var newColor = Math.floor(Math.random() * COLORS.length);
          if (enemy.radius > 10) {
            spawnEnemy(newColor, enemy.x - newR, enemy.y - newR, newR);
            spawnEnemy(newColor, enemy.x + newR, enemy.y + newR, newR);
          }

          enemies.splice(i, 1);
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
    global.SpectrumArcade.createSpectrumV2 = function () { return instance; };
  }

  createSpectrumV2();
})(window);