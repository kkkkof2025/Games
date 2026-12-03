/**
 * 引力画师 V2: 多重力画笔
 * Place multiple gravity wells, paint complex patterns with chain bonuses.
 */
(function (global) {
  'use strict';

  global.GravityPainterArcade = global.GravityPainterArcade || {};

  global.GravityPainterArcade.createGravityPainterV2 = function createGravityPainterV2() {
    var W = 960, H = 540;
    var G = 5500;                 // gravitational constant
    var BLOB_SPEED = 400;
    var BLOB_RADIUS = 6;
    var TARGET_RADIUS = 40;
    var WELL_RADIUS = 16;
    var MAX_BLOBS = 8;
    var TOTAL_LEVELS = 5;
    var SCORE_PER_TARGET = 150;
    var CHAIN_MULTIPLIER = 1.5;  // ×1.5 per extra target hit by same blob
    var MAX_WELLS = 3;
    var STORAGE_KEY = 'best-gravity-painter-v2';

    var PALETTE = [
      '#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff',
      '#ff922b', '#cc5de8', '#20c997', '#f06595'
    ];

    var TARGET_COLORS = [
      { fill: 'rgba(255,107,107,0.15)', stroke: '#ff6b6b', label: '红' },
      { fill: 'rgba(255,217,61,0.15)',  stroke: '#ffd93d', label: '黄' },
      { fill: 'rgba(107,203,119,0.15)', stroke: '#6bcb77', label: '绿' },
      { fill: 'rgba(77,150,255,0.15)',  stroke: '#4d96ff', label: '蓝' },
      { fill: 'rgba(255,146,43,0.15)',  stroke: '#ff922b', label: '橙' }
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
    var gravityWells = [];
    var wellMode = true;   // true = placing wells, false = launch mode
    var lastTime = 0;
    var gameOver = false;

    // ---- helpers ----
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

    function generateTargets(lvl) {
      var count = 3 + lvl;  // 4..8 targets
      var positions = [];
      var margin = 60;
      var minDist = 90;
      var maxAttempts = 400;

      for (var i = 0; i < count; i++) {
        var placed = false;
        for (var attempt = 0; attempt < maxAttempts; attempt++) {
          var tx = margin + Math.random() * (W - 2 * margin);
          var ty = margin + Math.random() * (H - 2 * margin - 100);
          // must not overlap wells
          var ok = true;
          for (var w = 0; w < gravityWells.length; w++) {
            if (Math.hypot(tx - gravityWells[w].x, ty - gravityWells[w].y) < 100) {
              ok = false; break;
            }
          }
          if (!ok) continue;
          // must not overlap other targets
          for (var p = 0; p < positions.length; p++) {
            if (Math.hypot(tx - positions[p].x, ty - positions[p].y) < minDist) {
              ok = false; break;
            }
          }
          if (!ok) continue;
          positions.push({ x: tx, y: ty });
          placed = true;
          break;
        }
        if (!placed) {
          // fallback grid placement
          var col = i % 4, row = Math.floor(i / 4);
          positions.push({
            x: 120 + col * 220,
            y: 100 + row * 130
          });
        }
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
      // Start with one default well in center; let player add more
      gravityWells = [{ x: W / 2, y: H / 2 }];
      targets = generateTargets(level);
      wellMode = true;
      setHud({ score: score, lives: blobsLeft, level: level, state: '放置引力源' });
      setStatus('第 ' + level + ' 关 — 点击画布放置引力源（最多 ' + MAX_WELLS + ' 个），右键移除');
      setInstruction('放置完引力源后点击底部发射区，或按 H 切换发射模式。');
    }

    function startLevelTransition() {
      setStatus('太棒了！进入第 ' + (level + 1) + ' 关');
      setTimeout(function() { level++; initLevel(); }, 1400);
    }

    function failLevelTransition() {
      setStatus('颜料用完了！进入第 ' + (level + 1) + ' 关');
      setTimeout(function() { level++; initLevel(); }, 1400);
    }

    function checkLevelEnd() {
      var allDead = blobs.every(function(b) { return !b.alive && b.trail.length === 0; });
      if (!allDead || blobs.length === 0) return;
      if (blobsLeft > 0) return;

      var allPainted = targets.every(function(t) { return t.painted; });
      if (allPainted) {
        if (level >= TOTAL_LEVELS) { endGame(); return; }
        startLevelTransition();
      } else {
        if (level >= TOTAL_LEVELS) { endGame(); return; }
        failLevelTransition();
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
      // update blobs
      for (var i = blobs.length - 1; i >= 0; i--) {
        var b = blobs[i];
        if (!b.alive) continue;

        // accumulate gravity from all wells
        var ax = 0, ay = 0;
        for (var w = 0; w < gravityWells.length; w++) {
          var well = gravityWells[w];
          var dx = well.x - b.x;
          var dy = well.y - b.y;
          var distSq = dx * dx + dy * dy;
          var dist = Math.sqrt(distSq);
          if (dist < WELL_RADIUS) { b.alive = false; break; }
          var force = G / Math.max(distSq, 300);
          ax += (dx / dist) * force;
          ay += (dy / dist) * force;
        }

        b.vx += ax * dt;
        b.vy += ay * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;

        // trail
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 55) b.trail.shift();

        // target collisions — chain detection
        var hitsThisFrame = 0;
        for (var j = 0; j < targets.length; j++) {
          var t = targets[j];
          if (t.painted || b.hitTargets['t' + j]) continue;
          var td = Math.hypot(b.x - t.x, b.y - t.y);
          if (td < t.radius + b.radius) {
            b.hitTargets['t' + j] = true;
            t.painted = true;
            t.paintColor = b.color;
            hitsThisFrame++;
          }
        }

        if (hitsThisFrame > 0) {
          var hitKeys = Object.keys(b.hitTargets).length;
          var chainMult = 1;
          if (hitKeys > 1) {
            chainMult = Math.pow(CHAIN_MULTIPLIER, hitKeys - 1);
          }
          var pts = Math.floor(SCORE_PER_TARGET * hitKeys * chainMult);
          score += pts;
          setHud({ score: score });
          setStatus('连锁 ' + hitKeys + ' 个目标！+' + pts + ' 分（×' + chainMult.toFixed(1) + '）');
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
          tg.paintProgress = Math.min(1, tg.paintProgress + dt * 3.5);
        }
      }

      // remove dead blobs whose trails have faded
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
      var sy = H - 18;
      var dx = targetX - sx;
      var dy = targetY - sy;
      var dist = Math.hypot(dx, dy) || 1;
      var vx = (dx / dist) * BLOB_SPEED;
      var vy = (dy / dist) * BLOB_SPEED;

      var ci = (MAX_BLOBS - blobsLeft - 1) % PALETTE.length;
      blobs.push({
        x: sx, y: sy, vx: vx, vy: vy,
        radius: BLOB_RADIUS,
        color: PALETTE[ci],
        alive: true,
        hitTargets: {},
        trail: []
      });

      setHud({ lives: blobsLeft });
      setStatus('发射！剩余颜料：' + blobsLeft);
    }

    // ---- rendering ----
    function draw() {
      ctx.clearRect(0, 0, W, H);

      // background
      var bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#0c1829');
      bgGrad.addColorStop(1, '#1a0a2e');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // grid
      ctx.strokeStyle = 'rgba(60,208,255,0.05)';
      ctx.lineWidth = 1;
      for (var gx = 0; gx < W; gx += 50) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (var gy = 0; gy < H; gy += 50) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }

      // gravity well field rings + wells
      for (var wi = 0; wi < gravityWells.length; wi++) {
        var well = gravityWells[wi];
        for (var r = 5; r >= 1; r--) {
          var ringR = WELL_RADIUS + r * 16;
          ctx.beginPath();
          ctx.arc(well.x, well.y, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255,200,87,' + (0.03 * (6 - r)) + ')';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        var wGrad = ctx.createRadialGradient(well.x, well.y, 0, well.x, well.y, WELL_RADIUS);
        wGrad.addColorStop(0, '#ffc857');
        wGrad.addColorStop(0.5, '#ff922b');
        wGrad.addColorStop(1, 'rgba(255,146,43,0.25)');
        ctx.beginPath();
        ctx.arc(well.x, well.y, WELL_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = wGrad;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,200,87,0.6)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 9px Chakra Petch, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('W' + (wi + 1), well.x, well.y);
      }

      // targets
      for (var ti = 0; ti < targets.length; ti++) {
        var t = targets[ti];
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
        if (t.painted) {
          ctx.fillStyle = t.color.stroke;
          ctx.globalAlpha = 0.25 * t.paintProgress;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = t.paintColor || t.color.stroke;
          ctx.lineWidth = 3;
          ctx.stroke();
          if (t.paintProgress > 0.5) {
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 18px sans-serif';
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
          ctx.font = '11px Chakra Petch, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(t.color.label, t.x, t.y);
        }
      }

      // mode indicator at bottom
      if (wellMode && gravityWells.length < MAX_WELLS) {
        ctx.fillStyle = 'rgba(255,200,87,0.12)';
        ctx.fillRect(W / 2 - 80, H - 38, 160, 28);
        ctx.strokeStyle = 'rgba(255,200,87,0.4)';
        ctx.lineWidth = 1;
        ctx.strokeRect(W / 2 - 80, H - 38, 160, 28);
        ctx.fillStyle = '#ffc857';
        ctx.font = '12px Chakra Petch, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('放置模式（' + gravityWells.length + '/' + MAX_WELLS + '）— 点击画布放置', W / 2, H - 24);
      } else if (!wellMode) {
        ctx.fillStyle = 'rgba(60,208,255,0.1)';
        ctx.fillRect(W / 2 - 50, H - 28, 100, 20);
        ctx.fillStyle = 'rgba(60,208,255,0.6)';
        ctx.font = '10px Chakra Petch, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('▲ 发射点', W / 2, H - 18);
      }

      // launch zone bar
      ctx.fillStyle = 'rgba(60,208,255,0.08)';
      ctx.fillRect(0, H - 8, W, 8);

      // blobs + trails
      for (var bi = 0; bi < blobs.length; bi++) {
        var b = blobs[bi];
        // trail
        if (b.trail.length > 1) {
          for (var tti = 1; tti < b.trail.length; tti++) {
            var alpha = (tti / b.trail.length) * 0.55;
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

      // HUD overlay on canvas
      ctx.fillStyle = 'rgba(255,200,87,0.7)';
      ctx.font = '13px Chakra Petch, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText('关卡: ' + level + '/' + TOTAL_LEVELS + '　引力源: ' + gravityWells.length + '/' + MAX_WELLS, W - 10, 8);
    }

    function drawIdle() {
      ctx.clearRect(0, 0, W, H);
      var bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#0c1829');
      bgGrad.addColorStop(1, '#1a0a2e');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#3cd0ff';
      ctx.font = 'bold 28px Chakra Petch, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('引力画师 V2：多重力', W / 2, H / 2 - 30);

      ctx.font = '15px Barlow, sans-serif';
      ctx.fillStyle = 'rgba(230,245,255,0.45)';
      ctx.fillText('放置多个引力源，创造复杂轨迹，连锁击中目标！', W / 2, H / 2 + 10);

      var best = parseInt(localStorage.getItem(STORAGE_KEY), 10) || 0;
      if (best > 0) {
        ctx.fillStyle = 'rgba(255,200,87,0.65)';
        ctx.font = '14px Barlow, sans-serif';
        ctx.fillText('历史最佳：' + best, W / 2, H / 2 + 45);
      }

      ctx.fillStyle = 'rgba(255,200,87,0.35)';
      ctx.font = '12px Barlow, sans-serif';
      ctx.fillText('点击"开始"启动游戏', W / 2, H / 2 + 75);
    }

    // ---- input ----
    function onClick(e) {
      if (!running || paused || gameOver) return;
      var rect = canvas.getBoundingClientRect();
      var mx = (e.clientX - rect.left) * (W / rect.width);
      var my = (e.clientY - rect.top) * (H / rect.height);

      if (wellMode && gravityWells.length < MAX_WELLS && my < H - 50) {
        // place a well
        gravityWells.push({ x: mx, y: my });
        if (gravityWells.length >= MAX_WELLS) {
          wellMode = false;
          setStatus('引力源已放满！点击底部发射区发射颜料球。');
        } else {
          setStatus('已放置 ' + gravityWells.length + '/' + MAX_WELLS + ' 个引力源，继续点击或按 H 切换到发射。');
        }
      } else if (!wellMode) {
        // launch mode: click = aim & launch from bottom center
        launchBlob(mx, my);
      } else if (wellMode && my >= H - 50) {
        // clicked bottom zone while in well mode → switch to launch
        wellMode = false;
        setStatus('切换到发射模式。点击画布发射颜料球。');
      }
    }

    function onRightClick(e) {
      e.preventDefault();
      if (!running || paused || gameOver) return;
      if (gravityWells.length > 1) {
        gravityWells.pop();
        wellMode = true;
        setStatus('移除一个引力源。当前 ' + gravityWells.length + '/' + MAX_WELLS);
      }
    }

    function onKeyDown(e) {
      if (!running || gameOver) return;
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        wellMode = !wellMode;
        setStatus(wellMode ? '模式：放置引力源（点击画布）' : '模式：发射颜料（点击画布）');
      }
    }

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
        gravityWells = [{ x: W / 2, y: H / 2 }];
        initLevel();
        drawIdle();

        clickHandler = onClick;
        rightHandler = onRightClick;
        canvas.addEventListener('click', clickHandler);
        canvas.addEventListener('contextmenu', rightHandler);
        document.addEventListener('keydown', onKeyDown);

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
          canvas.removeEventListener('contextmenu', rightHandler);
        }
        document.removeEventListener('keydown', onKeyDown);
        blobs = [];
        targets = [];
        gravityWells = [];
      }
    };
  };
})(window);
