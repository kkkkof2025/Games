/**
 * 引力画师 V1: 引力画笔
 * Shoot paint blobs affected by a central gravity well, paint all target zones.
 */
(function (global) {
  'use strict';

  global.GravityPainterArcade = global.GravityPainterArcade || {};

  global.GravityPainterArcade.createGravityPainterV1 = function createGravityPainterV1() {
    var W = 960, H = 540;
    var G = 7800;             // gravitational constant
    var WELL_MASS = 100;
    var BLOB_SPEED = 370;
    var BLOB_RADIUS = 6;
    var TARGET_RADIUS = 38;
    var WELL_RADIUS = 18;
    var MAX_BLOBS = 10;
    var TOTAL_LEVELS = 5;
    var SCORE_PER_TARGET = 100;
    var STORAGE_KEY = 'best-gravity-painter-v1';

    var PALETTE = [
      '#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff922b',
      '#cc5de8', '#20c997', '#339af0', '#f06595', '#a9e34b'
    ];

    var TARGET_COLORS = [
      { fill: 'rgba(255,107,107,0.15)', stroke: '#ff6b6b', label: '红' },
      { fill: 'rgba(77,150,255,0.15)', stroke: '#4d96ff', label: '蓝' },
      { fill: 'rgba(107,203,119,0.15)', stroke: '#6bcb77', label: '绿' }
    ];

    // ---- state ----
    var ctx, canvas, setHud, setStatus, setInstruction, setControls;
    var animId = null;
    var paused = false;
    var running = false;
    var level = 1;
    var score = 0;
    var blobsLeft = 0;
    var blobs = [];
    var targets = [];
    var gravityWell = { x: 0, y: 0 };
    var lastTime = 0;
    var gameOver = false;

    // ---- target generation ----
    function generateTargets() {
      var positions = [];
      var margin = 65;
      var minDist = 100;
      var maxAttempts = 300;

      while (positions.length < 3 && maxAttempts > 0) {
        maxAttempts--;
        var tx = margin + Math.random() * (W - 2 * margin);
        var ty = margin + Math.random() * (H - 2 * margin - 90);

        // keep away from gravity well
        var dw = Math.hypot(tx - gravityWell.x, ty - gravityWell.y);
        if (dw < 110) continue;

        var tooClose = false;
        for (var i = 0; i < positions.length; i++) {
          if (Math.hypot(tx - positions[i].x, ty - positions[i].y) < minDist) {
            tooClose = true;
            break;
          }
        }
        if (!tooClose) positions.push({ x: tx, y: ty });
      }

      // fallback if we ran out of attempts
      while (positions.length < 3) {
        positions.push({
          x: 120 + positions.length * 240,
          y: 160 + (positions.length % 2) * 140
        });
      }

      return positions.map(function(pos, idx) {
        var cd = TARGET_COLORS[idx % TARGET_COLORS.length];
        return {
          x: pos.x,
          y: pos.y,
          radius: TARGET_RADIUS,
          painted: false,
          paintProgress: 0,
          colorIdx: idx % TARGET_COLORS.length,
          color: cd,
          paintColor: null
        };
      });
    }

    // ---- level / game flow ----
    function initLevel() {
      blobsLeft = MAX_BLOBS;
      blobs = [];
      gravityWell = { x: W / 2, y: H / 2 };
      targets = generateTargets();
      setHud({ score: score, lives: blobsLeft, level: level, state: '进行中' });
      setStatus('第 ' + level + ' 关 — 点击画布发射颜料球！');
      setInstruction('点击任意位置发射。引力会将颜料球拉向中心，利用弯曲轨迹覆盖所有目标区域。');
    }

    function checkLevelEnd() {
      var allDead = blobs.every(function(b) { return !b.alive && b.trail.length === 0; });
      if (!allDead || blobs.length === 0) return;
      if (blobsLeft > 0) return;

      var allPainted = targets.every(function(t) { return t.painted; });
      if (allPainted) {
        if (level >= TOTAL_LEVELS) { endGame(); return; }
        setStatus('太棒了！全部涂色完成！进入第 ' + (level + 1) + ' 关');
        level++;
        setTimeout(initLevel, 1300);
      } else {
        if (level >= TOTAL_LEVELS) { endGame(); return; }
        setStatus('颜料用完了！进入第 ' + (level + 1) + ' 关');
        level++;
        setTimeout(initLevel, 1300);
      }
    }

    function endGame() {
      gameOver = true;
      running = false;
      if (animId) { cancelAnimationFrame(animId); animId = null; }

      var best = parseInt(localStorage.getItem(STORAGE_KEY), 10) || 0;
      if (score > best) {
        localStorage.setItem(STORAGE_KEY, String(score));
        setStatus('🎉 新纪录！总分：' + score + '（历史最佳：' + score + '）');
      } else {
        setStatus('游戏结束！总分：' + score + '（历史最佳：' + best + '）');
      }
      setHud({ state: '结束' });
      setControls({ startDisabled: true, pauseDisabled: true, restartDisabled: false });
      setInstruction('点击"重开"再来一次。');
    }

    // ---- physics ----
    function updatePhysics(dt) {
      for (var i = blobs.length - 1; i >= 0; i--) {
        var b = blobs[i];
        if (!b.alive) continue;

        // gravity from well
        var dx = gravityWell.x - b.x;
        var dy = gravityWell.y - b.y;
        var distSq = dx * dx + dy * dy;
        var dist = Math.sqrt(distSq);
        if (dist < WELL_RADIUS) { b.alive = false; continue; }

        var force = G * WELL_MASS / Math.max(distSq, 350);
        var ax = (dx / dist) * force;
        var ay = (dy / dist) * force;

        b.vx += ax * dt;
        b.vy += ay * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;

        // trail
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 45) b.trail.shift();

        // target hits
        for (var j = 0; j < targets.length; j++) {
          var t = targets[j];
          if (t.painted || b.hitTargets['t' + j]) continue;
          var td = Math.hypot(b.x - t.x, b.y - t.y);
          if (td < t.radius + b.radius) {
            b.hitTargets['t' + j] = true;
            t.painted = true;
            t.paintColor = b.color;
            score += SCORE_PER_TARGET;
            setHud({ score: score });
            setStatus('命中目标！+' + SCORE_PER_TARGET + ' 分');
          }
        }

        // out of bounds
        if (b.x < -60 || b.x > W + 60 || b.y < -60 || b.y > H + 60) {
          b.alive = false;
        }
      }

      // paint progress animation
      for (var k = 0; k < targets.length; k++) {
        var tg = targets[k];
        if (tg.painted && tg.paintProgress < 1) {
          tg.paintProgress = Math.min(1, tg.paintProgress + dt * 3.2);
        }
      }

      // remove dead blobs after trail fades
      for (var m = blobs.length - 1; m >= 0; m--) {
        if (!blobs[m].alive && blobs[m].trail.length <= 2) {
          blobs.splice(m, 1);
        } else if (!blobs[m].alive) {
          blobs[m].trail.splice(0, 2);
        }
      }

      checkLevelEnd();
    }

    // ---- launching ----
    function launchBlob(targetX, targetY) {
      if (blobsLeft <= 0 || gameOver) return;
      blobsLeft--;

      var sx = W / 2;
      var sy = H - 20;
      var dx = targetX - sx;
      var dy = targetY - sy;
      var dist = Math.hypot(dx, dy) || 1;
      var vx = (dx / dist) * BLOB_SPEED;
      var vy = (dy / dist) * BLOB_SPEED;

      var ci = (MAX_BLOBS - blobsLeft - 1) % PALETTE.length;
      blobs.push({
        x: sx, y: sy,
        vx: vx, vy: vy,
        radius: BLOB_RADIUS,
        color: PALETTE[ci],
        alive: true,
        hitTargets: {},
        trail: []
      });

      setHud({ lives: blobsLeft });
      if (blobsLeft > 0) {
        setStatus('颜料球已发射！剩余：' + blobsLeft);
      } else {
        setStatus('最后一颗颜料球！');
      }
    }

    // ---- rendering ----
    function draw() {
      ctx.clearRect(0, 0, W, H);

      // background
      var bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#0a1628');
      bgGrad.addColorStop(1, '#061220');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // grid
      ctx.strokeStyle = 'rgba(60,208,255,0.05)';
      ctx.lineWidth = 1;
      for (var gx = 0; gx < W; gx += 45) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (var gy = 0; gy < H; gy += 45) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }

      // gravity well gravitational field rings
      for (var r = 6; r >= 1; r--) {
        var ringR = WELL_RADIUS + r * 17;
        ctx.beginPath();
        ctx.arc(gravityWell.x, gravityWell.y, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,200,87,' + (0.035 * (7 - r)) + ')';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // gravity well core
      var wellGrad = ctx.createRadialGradient(
        gravityWell.x, gravityWell.y, 0,
        gravityWell.x, gravityWell.y, WELL_RADIUS
      );
      wellGrad.addColorStop(0, '#ffc857');
      wellGrad.addColorStop(0.55, '#ff922b');
      wellGrad.addColorStop(1, 'rgba(255,146,43,0.2)');
      ctx.beginPath();
      ctx.arc(gravityWell.x, gravityWell.y, WELL_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = wellGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,200,87,0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px Chakra Petch, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('引力源', gravityWell.x, gravityWell.y - 3);
      ctx.font = '8px Chakra Petch, sans-serif';
      ctx.fillText('WELL', gravityWell.x, gravityWell.y + 8);

      // targets
      for (var ti = 0; ti < targets.length; ti++) {
        var t = targets[ti];
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
        if (t.painted) {
          ctx.fillStyle = t.color.stroke;
          ctx.globalAlpha = 0.28 * t.paintProgress;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = t.paintColor || t.color.stroke;
          ctx.lineWidth = 3;
          ctx.stroke();
          if (t.paintProgress > 0.5) {
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 20px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('✓', t.x, t.y);
          }
        } else {
          ctx.fillStyle = t.color.fill;
          ctx.fill();
          ctx.strokeStyle = t.color.stroke;
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = t.color.stroke;
          ctx.font = '12px Chakra Petch, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(t.color.label, t.x, t.y);
        }
      }

      // launch zone indicator
      ctx.fillStyle = 'rgba(60,208,255,0.1)';
      ctx.fillRect(W / 2 - 35, H - 18, 70, 16);
      ctx.strokeStyle = 'rgba(60,208,255,0.3)';
      ctx.lineWidth = 1;
      ctx.strokeRect(W / 2 - 35, H - 18, 70, 16);
      ctx.fillStyle = 'rgba(60,208,255,0.6)';
      ctx.font = '10px Chakra Petch, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('▲ 发射点', W / 2, H - 10);

      // blobs + trails
      for (var bi = 0; bi < blobs.length; bi++) {
        var b = blobs[bi];
        // trail
        if (b.trail.length > 1) {
          for (var tti = 1; tti < b.trail.length; tti++) {
            var alpha = (tti / b.trail.length) * 0.58;
            ctx.beginPath();
            ctx.moveTo(b.trail[tti - 1].x, b.trail[tti - 1].y);
            ctx.lineTo(b.trail[tti].x, b.trail[tti].y);
            ctx.strokeStyle = b.color;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = Math.max(1, b.radius * 0.55 * (tti / b.trail.length));
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
        // blob body
        if (b.alive) {
          var bGrad = ctx.createRadialGradient(b.x - 1, b.y - 1, 0, b.x, b.y, b.radius);
          bGrad.addColorStop(0, '#ffffff');
          bGrad.addColorStop(0.35, b.color);
          bGrad.addColorStop(1, b.color);
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
          ctx.fillStyle = bGrad;
          ctx.fill();
        }
      }

      // canvas HUD
      ctx.fillStyle = 'rgba(255,200,87,0.65)';
      ctx.font = '13px Chakra Petch, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText('关卡: ' + level + '/' + TOTAL_LEVELS, W - 10, 8);
    }

    function drawIdle() {
      ctx.clearRect(0, 0, W, H);
      var bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#0a1628');
      bgGrad.addColorStop(1, '#061220');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#3cd0ff';
      ctx.font = 'bold 28px Chakra Petch, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('引力画师 V1：引力画笔', W / 2, H / 2 - 25);

      ctx.font = '15px Barlow, sans-serif';
      ctx.fillStyle = 'rgba(230,245,255,0.45)';
      ctx.fillText('利用中心引力场弯曲颜料轨迹，覆盖所有目标区域！', W / 2, H / 2 + 12);

      var best = parseInt(localStorage.getItem(STORAGE_KEY), 10) || 0;
      if (best > 0) {
        ctx.fillStyle = 'rgba(255,200,87,0.65)';
        ctx.font = '14px Barlow, sans-serif';
        ctx.fillText('历史最佳：' + best, W / 2, H / 2 + 48);
      }

      ctx.fillStyle = 'rgba(60,208,255,0.35)';
      ctx.font = '12px Barlow, sans-serif';
      ctx.fillText('点击"开始"启动游戏', W / 2, H / 2 + 78);
    }

    // ---- input ----
    var clickHandler;
    function onClick(e) {
      if (!running || paused || gameOver) return;
      var rect = canvas.getBoundingClientRect();
      var mx = (e.clientX - rect.left) * (W / rect.width);
      var my = (e.clientY - rect.top) * (H / rect.height);
      launchBlob(mx, my);
    }

    function onContext(e) { e.preventDefault(); }

    // ---- game loop ----
    function gameLoop(timestamp) {
      if (!running) return;
      animId = requestAnimationFrame(gameLoop);
      if (paused) { lastTime = timestamp; return; }
      var dt = Math.min((timestamp - lastTime) / 1000, 0.05);
      lastTime = timestamp;
      updatePhysics(dt);
      draw();
    }

    // ---- public API ----
    return {
      mount: function mount(options) {
        canvas = options.canvas;
        ctx = canvas.getContext('2d');
        setHud = options.setHud;
        setStatus = options.setStatus;
        setInstruction = options.setInstruction;
        setControls = options.setControls;

        canvas.width = W;
        canvas.height = H;
        score = 0; level = 1; gameOver = false;
        drawIdle();

        clickHandler = onClick;
        canvas.addEventListener('click', clickHandler);
        canvas.addEventListener('contextmenu', onContext);

        setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
      },

      start: function start() {
        if (running && !paused) return;
        if (paused) {
          paused = false;
          lastTime = performance.now();
          setHud({ state: '进行中' });
          setStatus('继续游戏');
          setControls({ pauseDisabled: false, pauseLabel: '暂停', startDisabled: true });
          return;
        }
        score = 0;
        level = 1;
        gameOver = false;
        running = true;
        paused = false;
        lastTime = performance.now();
        initLevel();
        setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停' });
        if (animId) cancelAnimationFrame(animId);
        animId = requestAnimationFrame(gameLoop);
      },

      togglePause: function togglePause() {
        if (!running || gameOver) return;
        paused = !paused;
        if (paused) {
          setHud({ state: '暂停' });
          setStatus('游戏已暂停');
          setControls({ pauseLabel: '继续' });
        } else {
          setHud({ state: '进行中' });
          setStatus('继续游戏');
          setControls({ pauseLabel: '暂停' });
          lastTime = performance.now();
        }
      },

      restart: function restart() {
        destroy();
        start();
      },

      destroy: function destroy() {
        running = false;
        paused = false;
        gameOver = false;
        if (animId) { cancelAnimationFrame(animId); animId = null; }
        if (canvas) {
          canvas.removeEventListener('click', clickHandler);
          canvas.removeEventListener('contextmenu', onContext);
        }
        blobs = [];
        targets = [];
      }
    };
  };
})(window);
