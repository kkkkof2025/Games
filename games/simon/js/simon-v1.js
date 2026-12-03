/**
 * Simon V1 - Classic
 * 经典西蒙记忆：记住颜色序列并重复
 */
(function createSimonV1(global) {
  const COLORS = {
    bg: '#1a1a2e',
    buttons: [
      { normal: '#00aa55', active: '#00ff88', name: '绿' },
      { normal: '#aa0055', active: '#ff0088', name: '红' },
      { normal: '#aaaa00', active: '#ffff00', name: '黄' },
      { normal: '#0055aa', active: '#0088ff', name: '蓝' }
    ],
    text: '#e8e8f0',
    wrong: '#ff4757'
  };

  function createGame() {
    let canvas, ctx, width, height, centerX, centerY, buttonRadius;
    let sequence, playerIndex, score, level, isPlaying, isShowingSequence;
    let setHud, setStatus;
    let flashIndex, flashTimer;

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
      setStatus('按"开始"开始游戏 - 记住颜色序列！');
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
      setHud({ score, lives: level, level: parseInt(localStorage.getItem('best-simon-v1') || 0), state: isPlaying ? (isShowingSequence ? '观察' : '输入') : '空闲' });
    }

    function draw() {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 绘制四个彩色按钮
      const positions = [
        { x: centerX, y: centerY - buttonRadius * 0.7 }, // 上
        { x: centerX + buttonRadius * 0.7, y: centerY }, // 右
        { x: centerX, y: centerY + buttonRadius * 0.7 }, // 下
        { x: centerX - buttonRadius * 0.7, y: centerY }  // 左
      ];

      positions.forEach((pos, i) => {
        const isActive = flashIndex === i;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, buttonRadius * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = isActive ? COLORS.buttons[i].active : COLORS.buttons[i].normal;
        ctx.fill();
        
        // 边框发光效果
        if (isActive) {
          ctx.shadowColor = COLORS.buttons[i].active;
          ctx.shadowBlur = 20;
          ctx.strokeStyle = COLORS.buttons[i].active;
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      });

      // 中心显示
      ctx.font = 'bold 24px Chakra Petch';
      ctx.fillStyle = COLORS.text;
      ctx.textAlign = 'center';
      ctx.fillText(isShowingSequence ? '观察...' : (isPlaying ? '轮到你了' : '西蒙记忆'), centerX, centerY);

      // 分数
      ctx.font = 'bold 18px Chakra Petch';
      ctx.fillText('关卡: ' + level + '  分数: ' + score, centerX, height - 30);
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
          setStatus('轮到你了！重复序列');
          return;
        }

        flashIndex = sequence[index];
        draw();
        
        setTimeout(() => {
          flashIndex = -1;
          draw();
          index++;
          setTimeout(showNext, 200);
        }, 400);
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
        { x: centerX, y: centerY - buttonRadius * 0.7 },
        { x: centerX + buttonRadius * 0.7, y: centerY },
        { x: centerX, y: centerY + buttonRadius * 0.7 },
        { x: centerX - buttonRadius * 0.7, y: centerY }
      ];

      for (let i = 0; i < positions.length; i++) {
        const dx = x - positions[i].x;
        const dy = y - positions[i].y;
        if (Math.sqrt(dx * dx + dy * dy) < buttonRadius * 0.45) {
          checkInput(i);
          break;
        }
      }
    }

    function checkInput(buttonIndex) {
      if (buttonIndex === sequence[playerIndex]) {
        // 正确
        flashIndex = buttonIndex;
        draw();
        setTimeout(() => {
          flashIndex = -1;
          draw();
        }, 150);

        playerIndex++;
        score += 10;

        if (playerIndex >= sequence.length) {
          // 完成本关
          level++;
          updateHud();
          setStatus('正确！下一关...');
          setTimeout(() => {
            addToSequence();
            showSequence();
          }, 1000);
        }
      } else {
        // 错误
        gameOver();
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
      
      const best = parseInt(localStorage.getItem('best-simon-v1') || 0);
      if (level > best) {
        localStorage.setItem('best-simon-v1', level);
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
      setStatus('按"开始"开始游戏');
    }

    function destroy() {
      canvas.removeEventListener('click', handleClick);
    }

    return { mount, start, togglePause, restart, destroy };
  }

  global.SimonArcade = global.SimonArcade || {};
  global.SimonArcade.createSimonV1 = createGame;
})(window);
