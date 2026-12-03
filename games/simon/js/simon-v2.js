/**
 * Simon V2 - Reverse Mode
 * 反向模式：需要按相反顺序输入序列
 */
(function createSimonV2(global) {
  const COLORS = {
    bg: '#0a0a1e',
    buttons: [
      { normal: '#00aa55', active: '#00ff88', name: '绿' },
      { normal: '#aa0055', active: '#ff0088', name: '红' },
      { normal: '#aaaa00', active: '#ffff00', name: '黄' },
      { normal: '#0055aa', active: '#0088ff', name: '蓝' }
    ],
    text: '#e8e8f0',
    reverse: '#ff6b9d'
  };

  function createGame() {
    let canvas, ctx, width, height, centerX, centerY, buttonRadius;
    let sequence, playerIndex, score, level, isPlaying, isShowingSequence;
    let setHud, setStatus;
    let flashIndex;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;
      width = canvas.width;
      height = canvas.height;
      centerX = width / 2;
      centerY = height / 2;
      buttonRadius = Math.min(width, height) / 4;
      reset();
      draw();
      setStatus('反向模式 - 按相反顺序输入！');
      canvas.addEventListener('click', handleClick);
    }

    function reset() {
      sequence = [];
      playerIndex = 0;
      score = 0;
      level = 1;
      isPlaying = false;
      isShowingSequence = false;
      flashIndex = -1;
      updateHud();
    }

    function updateHud() {
      setHud({ score, lives: level, level: parseInt(localStorage.getItem('best-simon-v2') || 0), state: isPlaying ? (isShowingSequence ? '观察' : '反向!') : '空闲' });
    }

    function draw() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 绘制四个彩色按钮（排列为圆形）
      const positions = [
        { x: centerX, y: centerY - buttonRadius * 0.8 },
        { x: centerX + buttonRadius * 0.8, y: centerY },
        { x: centerX, y: centerY + buttonRadius * 0.8 },
        { x: centerX - buttonRadius * 0.8, y: centerY }
      ];

      positions.forEach((pos, i) => {
        const isActive = flashIndex === i;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, buttonRadius * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = isActive ? COLORS.buttons[i].active : COLORS.buttons[i].normal;
        ctx.fill();
        
        if (isActive) {
          ctx.shadowColor = COLORS.buttons[i].active;
          ctx.shadowBlur = 25;
          ctx.strokeStyle = COLORS.buttons[i].active;
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      });

      // 中心显示 - 反向提示
      ctx.font = 'bold 20px Chakra Petch';
      ctx.fillStyle = COLORS.reverse;
      ctx.textAlign = 'center';
      ctx.fillText(isShowingSequence ? '记住顺序...' : '← 反向输入 →', centerX, centerY);

      // 反向箭头装饰
      if (!isShowingSequence && isPlaying) {
        ctx.font = '32px Chakra Petch';
        ctx.fillText('↺', centerX - 60, centerY);
        ctx.fillText('↺', centerX + 60, centerY);
      }

      ctx.font = 'bold 18px Chakra Petch';
      ctx.fillStyle = COLORS.text;
      ctx.fillText('关卡: ' + level + '  序列长度: ' + sequence.length, centerX, height - 30);
    }

    function addToSequence() {
      sequence.push(Math.floor(Math.random() * 4));
    }

    function showSequence() {
      isShowingSequence = true;
      flashIndex = -1;
      updateHud();
      draw();

      let index = 0;
      const showNext = () => {
        if (index >= sequence.length) {
          isShowingSequence = false;
          flashIndex = -1;
          playerIndex = 0;
          updateHud();
          draw();
          setStatus('现在按相反顺序输入！');
          return;
        }

        flashIndex = sequence[index];
        draw();
        
        setTimeout(() => {
          flashIndex = -1;
          draw();
          index++;
          setTimeout(showNext, 150);
        }, 350);
      };

      setTimeout(showNext, 500);
    }

    function handleClick(e) {
      if (!isPlaying || isShowingSequence) return;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;

      const positions = [
        { x: centerX, y: centerY - buttonRadius * 0.8 },
        { x: centerX + buttonRadius * 0.8, y: centerY },
        { x: centerX, y: centerY + buttonRadius * 0.8 },
        { x: centerX - buttonRadius * 0.8, y: centerY }
      ];

      for (let i = 0; i < positions.length; i++) {
        const dx = x - positions[i].x;
        const dy = y - positions[i].y;
        if (Math.sqrt(dx * dx + dy * dy) < buttonRadius * 0.4) {
          // V2: 检查反向序列
          const reverseIndex = sequence.length - 1 - playerIndex;
          if (i === sequence[reverseIndex]) {
            checkInput(i);
          } else {
            gameOver();
          }
          break;
        }
      }
    }

    function checkInput(buttonIndex) {
      flashIndex = buttonIndex;
      draw();
      setTimeout(() => {
        flashIndex = -1;
        draw();
      }, 150);

      playerIndex++;
      score += 15; // 反向模式更高分

      if (playerIndex >= sequence.length) {
        level++;
        updateHud();
        setStatus('完美！下一关...');
        setTimeout(() => {
          addToSequence();
          showSequence();
        }, 1000);
      }
    }

    function start() {
      if (isPlaying) return;
      reset();
      isPlaying = true;
      addToSequence();
      showSequence();
      updateHud();
    }

    function gameOver() {
      isPlaying = false;
      flashIndex = -1;
      draw();
      setStatus('游戏结束！到达第 ' + level + ' 关，得分：' + score);
      
      const best = parseInt(localStorage.getItem('best-simon-v2') || 0);
      if (level > best) {
        localStorage.setItem('best-simon-v2', level);
        updateHud();
      }
    }

    function togglePause() {
      if (!isPlaying) return;
      setStatus('暂停中...');
    }

    function restart() {
      reset();
      draw();
      setStatus('反向模式 - 按相反顺序输入！');
    }

    function destroy() {
      canvas.removeEventListener('click', handleClick);
    }

    return { mount, start, togglePause, restart, destroy };
  }

  global.SimonArcade = global.SimonArcade || {};
  global.SimonArcade.createSimonV2 = createGame;
})(window);
