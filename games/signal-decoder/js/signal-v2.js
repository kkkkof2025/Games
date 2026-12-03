/**
 * Signal Decoder V2 - Interference Mode
 * 干扰模式：信号显示时出现干扰闪烁，需识别正确序列
 */
(function createSignalV2(global) {
  const COLORS = {
    bg: '#0a0a1a',
    grid: '#1a1628',
    text: '#e2e8f0',
    btnColors: ['#ef4444','#22c55e','#3b82f6','#fbbf24'],
    active: '#ffffff',
    interference: '#ff00ff'
  };
  const BTN_SIZE = 50;

  function createGame() {
    let canvas, ctx, width, height;
    let score, level, lives, combo;
    let isRunning, isPaused, gameLoop;
    let sequence, inputIdx, phase; // phase: 'show' | 'input'
    let showIdx, showTimer, showSpeed;
    let interferenceOn;
    let setHud, setStatus, setInstruction;
    let animFrame;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;
      setInstruction = options.setInstruction;
      width = canvas.width;
      height = canvas.height;
      reset();
      draw();
      setStatus('按"开始"开始解码（干扰模式）');
      setInstruction('观察信号闪烁，忽略干扰（紫色闪烁），按正确顺序点击！数字键1-4或点击按钮');
    }

    function reset() {
      score = 0; level = 1; lives = 3; combo = 0;
      isRunning = false; isPaused = false;
      sequence = []; inputIdx = 0; phase = 'idle';
      showIdx = 0; showTimer = 0; showSpeed = 500;
      interferenceOn = false;
      updateHud();
    }

    function updateHud() {
      setHud({ score, lives, level, state: isRunning ? (isPaused ? '暂停' : (phase === 'show' ? '观察中' : '输入中')) : '空闲' });
    }

    function genSequence() {
      const len = Math.min(3 + Math.floor(level / 2), 10);
      const seq = [];
      for (let i = 0; i < len; i++) seq.push(Math.floor(Math.random() * 4));
      return seq;
    }

    function getBtnRect(i) {
      const gap = 20;
      const total = 4 * BTN_SIZE + 3 * gap;
      const startX = (width - total) / 2;
      return { x: startX + i * (BTN_SIZE + gap), y: height - 90, w: BTN_SIZE, h: BTN_SIZE };
    }

    function draw() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // grid
      ctx.strokeStyle = COLORS.grid;
      ctx.lineWidth = 0.5;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }

      // Title area
      ctx.fillStyle = COLORS.text;
      ctx.font = 'bold 36px Chakra Petch, sans-serif';
      ctx.textAlign = 'center';
      if (phase === 'show') {
        ctx.fillText('观察信号' + (interferenceOn ? ' [干扰中!]' : ''), width/2, 80);
      } else if (phase === 'input') {
        ctx.fillText('输入序列 (' + inputIdx + '/' + sequence.length + ')', width/2, 80);
      } else if (isRunning) {
        ctx.fillText('准备...', width/2, 80);
      }

      // Combo
      ctx.font = '20px Barlow, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('连击: ' + combo, 20, 30);
      ctx.fillText('分数: ' + score, 20, 60);

      // Draw sequence display circles in middle area
      const circleR = 18;
      const circleGap = 14;
      const totalCircleW = sequence.length * (circleR*2 + circleGap) - circleGap;
      const circleStartX = (width - totalCircleW) / 2;
      for (let i = 0; i < sequence.length; i++) {
        const cx = circleStartX + i * (circleR*2 + circleGap) + circleR;
        const cy = 180;
        if (phase === 'input' && i < inputIdx) {
          ctx.fillStyle = COLORS.btnColors[sequence[i]];
        } else if (phase === 'show' && i <= showIdx) {
          ctx.fillStyle = COLORS.btnColors[sequence[i]];
        } else {
          ctx.fillStyle = '#333';
        }
        ctx.beginPath();
        ctx.arc(cx, cy, circleR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#555';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Buttons
      for (let i = 0; i < 4; i++) {
        const r = getBtnRect(i);
        const isActive = phase === 'show' && showIdx >= 0 && sequence[showIdx] === i;
        ctx.fillStyle = isActive ? COLORS.active : COLORS.btnColors[i];
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeStyle = COLORS.text;
        ctx.lineWidth = 2;
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        ctx.fillStyle = '#000';
        ctx.font = 'bold 22px Chakra Petch';
        ctx.textAlign = 'center';
        ctx.fillText(i + 1, r.x + r.w/2, r.y + r.h/2 + 8);
      }
    }

    function startNewRound() {
      sequence = genSequence();
      inputIdx = 0;
      phase = 'show';
      showIdx = -1;
      showSpeed = Math.max(250, 500 - level * 20);
      showTimer = 0;
      updateHud();
      setStatus('观察信号！');
    }

    function showTick() {
      if (!isRunning || isPaused || phase !== 'show') return;
      showTimer += 50;

      // interference toggle (random purple flash)
      interferenceOn = Math.random() < 0.15 + level * 0.02;

      if (showTimer >= showSpeed) {
        showTimer = 0;
        showIdx++;
        if (showIdx >= sequence.length) {
          phase = 'input';
          interferenceOn = false;
          updateHud();
          setStatus('现在输入序列！');
        }
      }
      draw();
    }

    function handleInput(btnId) {
      if (!isRunning || isPaused || phase !== 'input') return;
      if (btnId === sequence[inputIdx]) {
        inputIdx++;
        if (inputIdx >= sequence.length) {
          combo++;
          score += (100 + level * 20) * combo;
          setStatus('解码成功！连击 x' + combo);
          if (score >= level * 600) {
            level++;
            setStatus('升级！关卡 ' + level);
          }
          updateHud();
          setTimeout(() => { if (isRunning && !isPaused) startNewRound(); }, 1200);
        }
        draw();
      } else {
        combo = 0;
        lives--;
        updateHud();
        if (lives <= 0) {
          gameOver();
        } else {
          setStatus('错误！剩余 ' + lives + ' 条命');
          setTimeout(() => { if (isRunning && !isPaused) startNewRound(); }, 1000);
        }
      }
    }

    function gameOver() {
      isRunning = false;
      clearInterval(gameLoop);
      cancelAnimationFrame(animFrame);
      phase = 'idle';
      setStatus('游戏结束！得分: ' + score);
      updateHud();
      draw();
      const best = parseInt(localStorage.getItem('best-signal-decoder') || '0', 10);
      if (score > best) localStorage.setItem('best-signal-decoder', score);
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      updateHud();
      startNewRound();
      gameLoop = setInterval(showTick, 50);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      setStatus(isPaused ? '已暂停' : '继续...');
      updateHud();
    }

    function restart() {
      clearInterval(gameLoop);
      cancelAnimationFrame(animFrame);
      reset();
      draw();
      setStatus('按"开始"开始游戏');
    }

    function destroy() {
      clearInterval(gameLoop);
      cancelAnimationFrame(animFrame);
      canvas.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKey);
    }

    function handleClick(e) {
      const rect = canvas.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
      const my = (e.clientY - rect.top) * (canvas.height / rect.height);
      for (let i = 0; i < 4; i++) {
        const r = getBtnRect(i);
        if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
          handleInput(i);
          return;
        }
      }
    }

    function handleKey(e) {
      if (!isRunning || isPaused) return;
      const map = { 'Digit1': 0, 'Digit2': 1, 'Digit3': 2, 'Digit4': 3, 'Numpad1': 0, 'Numpad2': 1, 'Numpad3': 2, 'Numpad4': 3 };
      if (map[e.code] !== undefined) {
        handleInput(map[e.code]);
        e.preventDefault();
      }
    }

    canvas.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKey);

    return { mount, start, togglePause, restart, destroy };
  }

  global.SignalDecoderArcade = global.SignalDecoderArcade || {};
  global.SignalDecoderArcade.createSignalV2 = createGame;
})(window);
