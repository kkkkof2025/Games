/**
 * Wind V1: 单风向漂流模式
 * 叶子随风飘动，点击提供向上的推力，收集金币躲避障碍
 */
(function registerWindV1(global) {
  var CANVAS_W = 960;
  var CANVAS_H = 540;

  function createWindV1() {
    var canvas, setHud, setStatus, setInstruction, setControls;
    var ctx;
    var state = 'idle';
    var score = 0;
    var lives = 3;
    var level = 1;
    var bestKey = 'best-wind-v1';

    // 叶子
    var leaf = { x: CANVAS_W / 2, y: CANVAS_H / 2, vx: 0, vy: 0, angle: 0, size: 22 };

    // 风
    var windAngle = Math.PI * 0.25; // 45度风向(右下)
    var windStrength = 35;

    // 游戏对象
    var coins = [];
    var obstacles = [];
    var particles = [];
    var resultFlash = null;

    var lastTime = 0;
    var animFrame = null;
    var coinTimer = 0;
    var obstacleTimer = 0;
    var windArrowAngle = 0;

    function init() {
      leaf = { x: CANVAS_W / 2, y: CANVAS_H / 2, vx: 0, vy: 0, angle: 0, size: 22 };
      coins = [];
      obstacles = [];
      particles = [];
      resultFlash = null;
      coinTimer = 0;
      obstacleTimer = 0;
      windArrowAngle = windAngle;

      // 初始撒币
      for (var i = 0; i < 5; i++) {
        spawnCoin();
      }
    }

    function spawnCoin() {
      var margin = 80;
      coins.push({
        x: margin + Math.random() * (CANVAS_W - margin * 2),
        y: margin + Math.random() * (CANVAS_H - margin * 2),
        radius: 14,
        pulse: Math.random() * Math.PI * 2,
        type: Math.random() < 0.3 ? 'gem' : 'coin'
      });
    }

    function spawnObstacle() {
      var side = Math.floor(Math.random() * 3); // 0=左 1=上 2=右
      var ox, oy, vx, vy;
      if (side === 0) { ox = -40; oy = 50 + Math.random() * (CANVAS_H - 100); vx = 1.5; vy = 0; }
      else if (side === 2) { ox = CANVAS_W + 40; oy = 50 + Math.random() * (CANVAS_H - 100); vx = -1.5; vy = 0; }
      else { ox = 50 + Math.random() * (CANVAS_W - 100); oy = -40; vx = 0; vy = 1.5; }
      obstacles.push({ x: ox, y: oy, vx: vx, vy: vy, radius: 18, type: Math.random() < 0.5 ? 'rock' : 'bird', angle: 0 });
    }

    function spawnParticle(x, y, color) {
      for (var i = 0; i < 6; i++) {
        var a = Math.random() * Math.PI * 2;
        var s = 1 + Math.random() * 3;
        particles.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color: color });
      }
    }

    function updateHUD() {
      setHud({ score: score, lives: lives, level: level, state: state === 'playing' ? '进行中' : state === 'paused' ? '已暂停' : state === 'gameover' ? '游戏结束' : '空闲' });
    }

    function endGame() {
      state = 'gameover';
      var best = parseInt(localStorage.getItem(bestKey) || '0');
      if (score > best) {
        localStorage.setItem(bestKey, String(score));
        setStatus('游戏结束！新纪录: ' + score + ' (最高:' + best + ')');
      } else {
        setStatus('游戏结束！得分: ' + score + ' (最高:' + best + ')');
      }
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
      updateHUD();
    }

    function start() {
      if (state === 'gameover') return;
      state = 'playing';
      setStatus('风向指示箭头，屏幕点击提供推力！');
      setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停' });
      lastTime = performance.now();
      animFrame = requestAnimationFrame(loop);
      updateHUD();
    }

    function togglePause() {
      if (state !== 'playing' && state !== 'paused') return;
      if (state === 'playing') {
        state = 'paused';
        setStatus('已暂停');
        setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '继续' });
        updateHUD();
      } else {
        state = 'playing';
        setStatus('风向指示箭头，屏幕点击提供推力！');
        setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停' });
        lastTime = performance.now();
        animFrame = requestAnimationFrame(loop);
        updateHUD();
      }
    }

    function restart() {
      if (animFrame) cancelAnimationFrame(animFrame);
      state = 'idle';
      score = 0;
      lives = 3;
      level = 1;
      init();
      setStatus('准备就绪');
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
      updateHUD();
      render();
    }

    function destroy() {
      if (animFrame) cancelAnimationFrame(animFrame);
    }

    function mount(opts) {
      canvas = opts.canvas;
      setHud = opts.setHud;
      setStatus = opts.setStatus;
      setInstruction = opts.setInstruction;
      setControls = opts.setControls;
      ctx = canvas.getContext('2d');
      setInstruction('屏幕点击/空格键提供向上推力，抵抗风力收集金币！避开障碍物！');

      canvas.addEventListener('click', onCanvasClick);
      canvas.addEventListener('touchstart', function(e) { e.preventDefault(); onCanvasClick(); }, { passive: false });

      init();
      render();
    }

    function onCanvasClick() {
      if (state === 'playing') {
        leaf.vy -= 180;
        leaf.vx += 10;
        spawnParticle(leaf.x, leaf.y + leaf.size, 'rgba(60,208,255,0.6)');
      }
    }

    function loop(ts) {
      var dt = Math.min((ts - lastTime) / 1000, 0.05);
      lastTime = ts;

      if (resultFlash) { resultFlash.timer -= 1; if (resultFlash.timer <= 0) resultFlash = null; }

      // 风力
      leaf.vx += Math.cos(windAngle) * windStrength * dt;
      leaf.vy += Math.sin(windAngle) * windStrength * dt;
      // 重力
      leaf.vy += 120 * dt;
      // 阻力
      leaf.vx *= 0.98;
      leaf.vy *= 0.98;

      leaf.x += leaf.vx * dt;
      leaf.y += leaf.vy * dt;
      leaf.angle = Math.atan2(leaf.vy, leaf.vx);

      // 边界弹回
      if (leaf.x < leaf.size) { leaf.x = leaf.size; leaf.vx = Math.abs(leaf.vx) * 0.5; }
      if (leaf.x > CANVAS_W - leaf.size) { leaf.x = CANVAS_W - leaf.size; leaf.vx = -Math.abs(leaf.vx) * 0.5; }
      if (leaf.y < leaf.size) { leaf.y = leaf.size; leaf.vy = Math.abs(leaf.vy) * 0.5; }
      if (leaf.y > CANVAS_H - leaf.size) {
        leaf.y = CANVAS_H - leaf.size;
        leaf.vy = -Math.abs(leaf.vy) * 0.5;
        lives -= 1;
        resultFlash = { text: '碰壁! -1', color: '#ff6f61', timer: 40 };
        if (lives <= 0) { endGame(); render(); return; }
        updateHUD();
      }

      // 收集金币
      for (var i = coins.length - 1; i >= 0; i--) {
        var c = coins[i];
        c.pulse += 3;
        var dx = leaf.x - c.x, dy = leaf.y - c.y;
        if (dx * dx + dy * dy < (leaf.size + c.radius) * (leaf.size + c.radius)) {
          var pts = c.type === 'gem' ? 15 : 10;
          score += pts;
          level = Math.floor(score / 50) + 1;
          spawnParticle(c.x, c.y, c.type === 'gem' ? '#ffc857' : '#3ee58c');
          resultFlash = { text: '+' + pts, color: c.type === 'gem' ? '#ffc857' : '#3ee58c', timer: 30 };
          coins.splice(i, 1);
          updateHUD();
        }
        if (c.x < -40) coins.splice(i, 1);
      }

      // 障碍物
      for (var i = obstacles.length - 1; i >= 0; i--) {
        var o = obstacles[i];
        o.x += o.vx * 50 * dt;
        o.y += o.vy * 50 * dt;
        o.angle += 2 * dt;
        if (o.x < -60 || o.x > CANVAS_W + 60 || o.y < -60 || o.y > CANVAS_H + 60) {
          obstacles.splice(i, 1);
          continue;
        }
        var dx = leaf.x - o.x, dy = leaf.y - o.y;
        if (dx * dx + dy * dy < (leaf.size + o.radius) * (leaf.size + o.radius)) {
          lives -= 1;
          obstacles.splice(i, 1);
          resultFlash = { text: '碰撞! -1', color: '#ff6f61', timer: 40 };
          if (lives <= 0) { endGame(); render(); return; }
          updateHUD();
        }
      }

      // 生成
      coinTimer += dt;
      if (coinTimer > 2) { coinTimer = 0; spawnCoin(); }
      obstacleTimer += dt;
      if (obstacleTimer > 3 + Math.random() * 2) {
        obstacleTimer = 0;
        spawnObstacle();
      }

      // 粒子
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.x += p.vx; p.y += p.vy;
        p.life -= dt * 2;
        if (p.life <= 0) particles.splice(i, 1);
      }

      render();
      if (state === 'playing') animFrame = requestAnimationFrame(loop);
    }

    function render() {
      if (!ctx) return;
      var w = CANVAS_W, h = CANVAS_H;
      ctx.clearRect(0, 0, w, h);

      // 背景
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#031722');
      bg.addColorStop(1, '#010c13');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 背景网格
      ctx.strokeStyle = 'rgba(60,208,255,0.06)';
      ctx.lineWidth = 1;
      for (var i = 0; i < 16; i++) {
        ctx.beginPath(); ctx.moveTo(i * 60, 0); ctx.lineTo(i * 60, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * 36); ctx.lineTo(w, i * 36); ctx.stroke();
      }

      // 风粒子
      var t = Date.now() / 1000;
      ctx.save();
      ctx.globalAlpha = 0.15;
      for (var i = 0; i < 30; i++) {
        var wx = ((i * 73 + t * windStrength * 20) % (w + 40)) - 20;
        var wy = ((i * 97 + t * 30) % (h + 40)) - 20;
        ctx.beginPath();
        ctx.strokeStyle = '#3cd0ff';
        ctx.lineWidth = 1.5;
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx - Math.cos(windAngle) * 20, wy - Math.sin(windAngle) * 20);
        ctx.stroke();
      }
      ctx.restore();

      // 风方向指示
      var indicatorX = w - 80, indicatorY = 50;
      var pulse2 = 0.7 + 0.3 * Math.sin(t * 3);
      ctx.save();
      ctx.globalAlpha = pulse2;
      // 箭头
      ctx.strokeStyle = '#3cd0ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(indicatorX, indicatorY);
      var ax = indicatorX + Math.cos(windAngle) * 40;
      var ay = indicatorY + Math.sin(windAngle) * 40;
      ctx.lineTo(ax, ay);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax - Math.cos(windAngle - 0.5) * 12, ay - Math.sin(windAngle - 0.5) * 12);
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax - Math.cos(windAngle + 0.5) * 12, ay - Math.sin(windAngle + 0.5) * 12);
      ctx.stroke();
      ctx.restore();
      ctx.font = '11px Barlow';
      ctx.fillStyle = '#3cd0ff';
      ctx.textAlign = 'center';
      ctx.fillText('风向', indicatorX, indicatorY - 22);

      // 障碍物
      for (var i = 0; i < obstacles.length; i++) {
        var o = obstacles[i];
        if (o.type === 'rock') {
          ctx.save();
          ctx.translate(o.x, o.y);
          ctx.rotate(o.angle);
          ctx.beginPath();
          ctx.moveTo(-o.radius, 0); ctx.lineTo(-o.radius * 0.3, -o.radius);
          ctx.lineTo(o.radius * 0.3, -o.radius * 0.6);
          ctx.lineTo(o.radius, 0); ctx.lineTo(o.radius * 0.5, o.radius);
          ctx.lineTo(-o.radius * 0.5, o.radius);
          ctx.closePath();
          ctx.fillStyle = '#5a4a3a';
          ctx.fill();
          ctx.strokeStyle = '#ff6f61';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
        } else {
          // 鸟
          ctx.save();
          ctx.translate(o.x, o.y);
          ctx.rotate(o.angle);
          ctx.beginPath();
          ctx.ellipse(0, 0, o.radius, o.radius * 0.5, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#6a5a4a';
          ctx.fill();
          ctx.strokeStyle = '#ff6f61';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-o.radius, 0); ctx.lineTo(-o.radius * 1.8, -8);
          ctx.moveTo(-o.radius, 0); ctx.lineTo(-o.radius * 1.8, 8);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 金币
      for (var i = 0; i < coins.length; i++) {
        var c = coins[i];
        var pulse2 = 0.85 + 0.15 * Math.sin(c.pulse * 0.05);
        var r = c.radius * pulse2;
        ctx.beginPath();
        ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
        var cg = ctx.createRadialGradient(c.x - 3, c.y - 3, 2, c.x, c.y, r);
        if (c.type === 'gem') {
          cg.addColorStop(0, '#ffe066');
          cg.addColorStop(1, '#ffc857');
          ctx.fillStyle = cg;
          ctx.strokeStyle = '#ffb700';
        } else {
          cg.addColorStop(0, '#6aff9e');
          cg.addColorStop(1, '#3ee58c');
          ctx.fillStyle = cg;
          ctx.strokeStyle = '#2ac96e';
        }
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
        // 符号
        ctx.font = 'bold 12px Chakra Petch';
        ctx.fillStyle = c.type === 'gem' ? '#a07000' : '#1a6e3e';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.type === 'gem' ? '◆' : '●', c.x, c.y);
      }

      // 粒子
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 叶子
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.angle + Math.PI * 0.25);
      // 叶面
      ctx.beginPath();
      ctx.moveTo(0, -leaf.size);
      ctx.bezierCurveTo(leaf.size * 0.8, -leaf.size * 0.5, leaf.size * 0.8, leaf.size * 0.5, 0, leaf.size);
      ctx.bezierCurveTo(-leaf.size * 0.8, leaf.size * 0.5, -leaf.size * 0.8, -leaf.size * 0.5, 0, -leaf.size);
      var lf = ctx.createRadialGradient(-4, -4, 2, 0, 0, leaf.size);
      lf.addColorStop(0, '#5cba3a');
      lf.addColorStop(1, '#2d8a1a');
      ctx.fillStyle = lf;
      ctx.fill();
      ctx.strokeStyle = '#1a5a0a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // 叶脉
      ctx.beginPath();
      ctx.moveTo(0, -leaf.size); ctx.lineTo(0, leaf.size);
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // 结果闪字
      if (resultFlash) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, resultFlash.timer / 15);
        ctx.font = 'bold 32px Chakra Petch';
        ctx.fillStyle = resultFlash.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = resultFlash.color;
        ctx.shadowBlur = 20;
        ctx.fillText(resultFlash.text, w / 2, h / 2 - 20);
        ctx.restore();
      }

      // 游戏结束
      if (state === 'gameover') {
        ctx.fillStyle = 'rgba(1,12,19,0.75)';
        ctx.fillRect(0, 0, w, h);
        ctx.font = 'bold 48px Chakra Petch';
        ctx.fillStyle = '#ffc857';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = '#ffc857';
        ctx.shadowBlur = 30;
        ctx.fillText('游戏结束', w / 2, h / 2 - 40);
        ctx.font = 'bold 32px Chakra Petch';
        ctx.fillStyle = '#e6f5ff';
        ctx.shadowBlur = 0;
        ctx.fillText('得分: ' + score, w / 2, h / 2 + 10);
        var best = parseInt(localStorage.getItem(bestKey) || '0');
        if (score >= best && score > 0) {
          ctx.font = 'bold 22px Chakra Petch';
          ctx.fillStyle = '#3ee58c';
          ctx.fillText('★ 新纪录! ★', w / 2, h / 2 + 50);
        }
      }
    }

    function create() {
      return { mount: mount, start: start, togglePause: togglePause, restart: restart, destroy: destroy };
    }

    global.WindArcade = global.WindArcade || {};
    global.WindArcade.createWindV1 = createWindV1;
  }

  global.WindArcade = global.WindArcade || {};
  global.WindArcade.createWindV1 = createWindV1;
})(window);