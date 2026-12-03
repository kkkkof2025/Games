/**
 * Roulette V1: 经典轮盘
 * European roulette with 37 numbers (0-36)
 */
(function registerRouletteV1(global) {
  const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
  const BLACK_NUMBERS = [2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35];
  const WHEEL_ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];

  function isRed(num) {
    return RED_NUMBERS.indexOf(num) !== -1;
  }

  function isBlack(num) {
    return BLACK_NUMBERS.indexOf(num) !== -1;
  }

  function getNumberColor(num) {
    if (num === 0) return '#00aa44';
    return isRed(num) ? '#cc0000' : '#1a1a1a';
  }

  function createRouletteV1() {
    let canvas = null;
    let ctx = null;
    let setHud = null;
    let setStatus = null;
    let setInstruction = null;
    let setControls = null;

    let chips = 1000;
    let bestChips = parseInt(localStorage.getItem('best-roulette-v1') || '1000', 10);
    let bets = [];
    let totalBet = 0;
    let gameState = 'betting'; // betting, spinning, result, gameover
    let spinAngle = 0;
    let ballAngle = 0;
    let spinSpeed = 0;
    let ballSpeed = 0;
    let winningNumber = -1;
    let animationId = null;
    let betAmount = 50;
    let roundNumber = 0;
    let resultMessage = '';
    let showResultTimer = 0;

    // Betting board areas
    let betAreas = [];
    let hoveredBet = null;

    function mount(opts) {
      canvas = opts.canvas;
      ctx = canvas.getContext('2d');
      setHud = opts.setHud;
      setStatus = opts.setStatus;
      setInstruction = opts.setInstruction;
      setControls = opts.setControls;

      setHud({ score: chips, lives: totalBet, level: roundNumber, state: '下注阶段' });
      setStatus('点击下注区域进行下注，每次50筹码');
      setInstruction('选择下注区域，点击开始旋转');
      setControls({
        startDisabled: false,
        pauseDisabled: true,
        restartDisabled: false
      });

      buildBetAreas();
      canvas.addEventListener('click', onClick);
      canvas.addEventListener('mousemove', onMouseMove);
      draw();
    }

    function buildBetAreas() {
      betAreas = [];
      const w = canvas.width;
      const h = canvas.height;

      // Number grid (0 at top, then rows of 3)
      // 0 is separate, then 1-36 in 12 rows of 3 columns
      const gridX = 20;
      const gridY = 60;
      const cellW = 70;
      const cellH = 32;

      // 0
      betAreas.push({
        id: 'num-0',
        type: 'number',
        number: 0,
        x: gridX,
        y: gridY,
        w: cellW,
        h: cellH * 3,
        label: '0',
        color: '#00aa44'
      });

      // Numbers 1-36 in 12 rows, 3 columns
      const numbers = [
        [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36],
        [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35],
        [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34]
      ];

      for (let row = 0; row < 12; row++) {
        for (let col = 0; col < 3; col++) {
          const num = numbers[col][row];
          betAreas.push({
            id: 'num-' + num,
            type: 'number',
            number: num,
            x: gridX + cellW + col * cellW,
            y: gridY + row * cellH,
            w: cellW,
            h: cellH,
            label: String(num),
            color: getNumberColor(num)
          });
        }
      }

      // Outside bets
      const outsideY = gridY + 12 * cellH + 10;
      const outsideW = (cellW * 4) / 2 - 5;

      // Red/Black
      betAreas.push({
        id: 'red',
        type: 'red',
        x: gridX + cellW,
        y: outsideY,
        w: outsideW,
        h: 40,
        label: '红',
        color: '#cc0000'
      });

      betAreas.push({
        id: 'black',
        type: 'black',
        x: gridX + cellW + outsideW + 5,
        y: outsideY,
        w: outsideW,
        h: 40,
        label: '黑',
        color: '#1a1a1a'
      });

      // Odd/Even
      betAreas.push({
        id: 'even',
        type: 'even',
        x: gridX + cellW,
        y: outsideY + 45,
        w: outsideW,
        h: 40,
        label: '偶',
        color: '#555555'
      });

      betAreas.push({
        id: 'odd',
        type: 'odd',
        x: gridX + cellW + outsideW + 5,
        y: outsideY + 45,
        w: outsideW,
        h: 40,
        label: '奇',
        color: '#555555'
      });

      // 1-18 / 19-36
      betAreas.push({
        id: 'low',
        type: 'low',
        x: gridX + cellW,
        y: outsideY + 90,
        w: outsideW,
        h: 40,
        label: '1-18',
        color: '#444444'
      });

      betAreas.push({
        id: 'high',
        type: 'high',
        x: gridX + cellW + outsideW + 5,
        y: outsideY + 90,
        w: outsideW,
        h: 40,
        label: '19-36',
        color: '#444444'
      });

      // Dozens
      const dozenY = outsideY + 140;
      betAreas.push({
        id: 'dozen1',
        type: 'dozen',
        dozen: 1,
        x: gridX + cellW,
        y: dozenY,
        w: (outsideW * 2 + 5) / 3 - 3,
        h: 35,
        label: '1-12',
        color: '#555566'
      });

      betAreas.push({
        id: 'dozen2',
        type: 'dozen',
        dozen: 2,
        x: gridX + cellW + (outsideW * 2 + 5) / 3,
        y: dozenY,
        w: (outsideW * 2 + 5) / 3 - 3,
        h: 35,
        label: '13-24',
        color: '#555566'
      });

      betAreas.push({
        id: 'dozen3',
        type: 'dozen',
        dozen: 3,
        x: gridX + cellW + 2 * (outsideW * 2 + 5) / 3 + 3,
        y: dozenY,
        w: (outsideW * 2 + 5) / 3 - 3,
        h: 35,
        label: '25-36',
        color: '#555566'
      });
    }

    function getMousePos(evt) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: (evt.clientX - rect.left) * scaleX,
        y: (evt.clientY - rect.top) * scaleY
      };
    }

    function onClick(evt) {
      if (gameState !== 'betting') return;
      const pos = getMousePos(evt);

      for (let i = 0; i < betAreas.length; i++) {
        const area = betAreas[i];
        if (pos.x >= area.x && pos.x <= area.x + area.w &&
            pos.y >= area.y && pos.y <= area.y + area.h) {
          placeBet(area);
          return;
        }
      }
    }

    function onMouseMove(evt) {
      const pos = getMousePos(evt);
      hoveredBet = null;

      for (let i = 0; i < betAreas.length; i++) {
        const area = betAreas[i];
        if (pos.x >= area.x && pos.x <= area.x + area.w &&
            pos.y >= area.y && pos.y <= area.y + area.h) {
          hoveredBet = area;
          break;
        }
      }

      canvas.style.cursor = hoveredBet ? 'pointer' : 'default';
    }

    function placeBet(area) {
      if (chips < betAmount) {
        setStatus('筹码不足！');
        return;
      }

      chips -= betAmount;
      totalBet += betAmount;
      bets.push({
        area: area,
        amount: betAmount
      });

      setHud({ score: chips, lives: totalBet, level: roundNumber });
      setStatus('下注: ' + area.label + ' (' + betAmount + '筹码)');
      draw();
    }

    function start() {
      if (gameState === 'betting') {
        if (bets.length === 0) {
          setStatus('请先下注！');
          return;
        }
        gameState = 'spinning';
        roundNumber++;
        spinWheel();
        setHud({ score: chips, lives: totalBet, level: roundNumber, state: '旋转中' });
        setControls({ startDisabled: true, pauseDisabled: true });
        setStatus('轮盘旋转中...');
      } else if (gameState === 'result') {
        // Clear bets and continue
        bets = [];
        totalBet = 0;
        gameState = 'betting';
        setHud({ score: chips, lives: totalBet, level: roundNumber, state: '下注阶段' });
        setControls({ startDisabled: false, pauseDisabled: true });
        setStatus('点击下注区域进行下注，每次50筹码');
        draw();
      }
    }

    function spinWheel() {
      spinSpeed = 8 + Math.random() * 4;
      ballSpeed = -12 - Math.random() * 5;

      // Determine winning number
      winningNumber = Math.floor(Math.random() * 37);

      function animate() {
        spinAngle += spinSpeed;
        ballAngle += ballSpeed;

        // Deceleration
        spinSpeed *= 0.992;
        ballSpeed *= 0.991;

        if (Math.abs(spinSpeed) < 0.02 && Math.abs(ballSpeed) < 0.05) {
          spinSpeed = 0;
          ballSpeed = 0;
          showResult();
          return;
        }

        draw();
        animationId = requestAnimationFrame(animate);
      }

      animate();
    }

    function showResult() {
      gameState = 'result';
      let totalWin = 0;
      let resultParts = [];

      for (let i = 0; i < bets.length; i++) {
        const bet = bets[i];
        const win = calculateWin(bet, winningNumber);
        if (win > 0) {
          totalWin += win;
          resultParts.push(bet.area.label + ' +' + win);
        }
      }

      chips += totalWin;

      if (chips > bestChips) {
        bestChips = chips;
        localStorage.setItem('best-roulette-v1', String(bestChips));
      }

      if (chips <= 0) {
        gameState = 'gameover';
        setStatus('游戏结束！最高筹码: ' + bestChips);
        setControls({ startDisabled: true, restartDisabled: false });
      } else {
        resultMessage = '开出: ' + winningNumber + ' (' + (isRed(winningNumber) ? '红' : isBlack(winningNumber) ? '黑' : '绿') + ')';
        if (totalWin > 0) {
          resultMessage += ' 赢得: ' + totalWin;
        } else {
          resultMessage += ' 未中奖';
        }
        setStatus(resultMessage);
        setControls({ startDisabled: false, pauseDisabled: true });
      }

      setHud({ score: chips, lives: 0, level: roundNumber, state: gameState === 'gameover' ? '结束' : '结果' });
      draw();
    }

    function calculateWin(bet, number) {
      const area = bet.area;
      const amount = bet.amount;

      if (area.type === 'number' && area.number === number) {
        return amount * 36; // 35:1 payout
      }

      if (area.type === 'red' && isRed(number)) {
        return amount * 2; // 1:1
      }

      if (area.type === 'black' && isBlack(number)) {
        return amount * 2; // 1:1
      }

      if (area.type === 'odd' && number > 0 && number % 2 === 1) {
        return amount * 2;
      }

      if (area.type === 'even' && number > 0 && number % 2 === 0) {
        return amount * 2;
      }

      if (area.type === 'low' && number >= 1 && number <= 18) {
        return amount * 2;
      }

      if (area.type === 'high' && number >= 19 && number <= 36) {
        return amount * 2;
      }

      if (area.type === 'dozen') {
        if (area.dozen === 1 && number >= 1 && number <= 12) return amount * 3; // 2:1
        if (area.dozen === 2 && number >= 13 && number <= 24) return amount * 3;
        if (area.dozen === 3 && number >= 25 && number <= 36) return amount * 3;
      }

      return 0;
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, '#0a3a2a');
      gradient.addColorStop(1, '#062a1a');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw roulette wheel (right side)
      drawWheel();

      // Draw betting board (left side)
      drawBettingBoard();

      // Draw chips display
      drawChipsDisplay();

      // Draw result if game is over or showing result
      if (gameState === 'result' || gameState === 'gameover') {
        drawResult();
      }
    }

    function drawWheel() {
      const cx = canvas.width - 200;
      const cy = canvas.height / 2;
      const radius = 160;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(spinAngle * Math.PI / 180);

      // Draw wheel segments
      const anglePerSegment = (2 * Math.PI) / 37;
      for (let i = 0; i < 37; i++) {
        const num = WHEEL_ORDER[i];
        const startAngle = i * anglePerSegment - Math.PI / 2;
        const endAngle = startAngle + anglePerSegment;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, startAngle, endAngle);
        ctx.closePath();

        ctx.fillStyle = getNumberColor(num);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Draw number
        ctx.save();
        const midAngle = startAngle + anglePerSegment / 2;
        const textRadius = radius * 0.85;
        ctx.translate(Math.cos(midAngle) * textRadius, Math.sin(midAngle) * textRadius);
        ctx.rotate(midAngle + Math.PI / 2);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(num), 0, 0);
        ctx.restore();
      }

      ctx.restore();

      // Draw ball
      if (gameState === 'spinning') {
        ctx.save();
        ctx.translate(cx, cy);
        const ballRadius = 8;
        const ballOrbit = radius - 20;
        const bx = Math.cos(ballAngle * Math.PI / 180) * ballOrbit;
        const by = Math.sin(ballAngle * Math.PI / 180) * ballOrbit;
        ctx.beginPath();
        ctx.arc(bx, by, ballRadius, 0, 2 * Math.PI);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Draw center
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, 2 * Math.PI);
      ctx.fillStyle = '#333333';
      ctx.fill();
      ctx.strokeStyle = '#888888';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw pointer
      ctx.beginPath();
      ctx.moveTo(cx + radius + 10, cy);
      ctx.lineTo(cx + radius + 25, cy - 10);
      ctx.lineTo(cx + radius + 25, cy + 10);
      ctx.closePath();
      ctx.fillStyle = '#ffcc00';
      ctx.fill();
    }

    function drawBettingBoard() {
      // Draw bet areas
      for (let i = 0; i < betAreas.length; i++) {
        const area = betAreas[i];
        ctx.fillStyle = area.color;

        if (area === hoveredBet && gameState === 'betting') {
          ctx.fillStyle = lightenColor(area.color, 30);
        }

        ctx.fillRect(area.x, area.y, area.w, area.h);

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(area.x, area.y, area.w, area.h);

        // Draw label
        ctx.fillStyle = getContrastColor(area.color);
        ctx.font = 'bold ' + (area.h > 35 ? '14px' : '12px') + ' Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(area.label, area.x + area.w / 2, area.y + area.h / 2);

        // Draw bet indicator
        const betOnThis = getBetsOnArea(area);
        if (betOnThis > 0) {
          ctx.fillStyle = '#ffcc00';
          ctx.font = 'bold 11px Arial';
          ctx.fillText('+' + betOnThis, area.x + area.w / 2, area.y + area.h - 8);
        }
      }
    }

    function getBetsOnArea(area) {
      let total = 0;
      for (let i = 0; i < bets.length; i++) {
        if (bets[i].area.id === area.id) {
          total += bets[i].amount;
        }
      }
      return total;
    }

    function drawChipsDisplay() {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(canvas.width - 280, 10, 270, 80);

      ctx.strokeStyle = '#ffcc00';
      ctx.lineWidth = 2;
      ctx.strokeRect(canvas.width - 280, 10, 270, 80);

      ctx.fillStyle = '#ffcc00';
      ctx.font = 'bold 20px Chakra Petch, Arial';
      ctx.textAlign = 'left';
      ctx.fillText('筹码: ' + chips, canvas.width - 270, 35);

      ctx.fillStyle = '#ffffff';
      ctx.font = '16px Arial';
      ctx.fillText('下注: ' + totalBet, canvas.width - 270, 58);

      ctx.fillStyle = '#88ff88';
      ctx.fillText('最高: ' + bestChips, canvas.width - 270, 78);
    }

    function drawResult() {
      if (winningNumber < 0) return;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.fillRect(canvas.width / 2 - 200, canvas.height / 2 - 60, 400, 120);

      ctx.strokeStyle = '#ffcc00';
      ctx.lineWidth = 3;
      ctx.strokeRect(canvas.width / 2 - 200, canvas.height / 2 - 60, 400, 120);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('开奖号码: ' + winningNumber, canvas.width / 2, canvas.height / 2 - 20);

      ctx.font = 'bold 20px Arial';
      ctx.fillStyle = getNumberColor(winningNumber);
      ctx.fillText('(' + (isRed(winningNumber) ? '红色' : isBlack(winningNumber) ? '黑色' : '绿色') + ')', canvas.width / 2, canvas.height / 2 + 15);

      if (gameState === 'gameover') {
        ctx.fillStyle = '#ff6666';
        ctx.font = 'bold 24px Arial';
        ctx.fillText('游戏结束！', canvas.width / 2, canvas.height / 2 + 50);
      }
    }

    function lightenColor(color, percent) {
      const num = parseInt(color.replace('#', ''), 16);
      const amt = Math.round(2.55 * percent);
      const R = Math.min(255, (num >> 16) + amt);
      const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
      const B = Math.min(255, (num & 0x0000FF) + amt);
      return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
    }

    function getContrastColor(hexColor) {
      const r = parseInt(hexColor.slice(1, 3), 16);
      const g = parseInt(hexColor.slice(3, 5), 16);
      const b = parseInt(hexColor.slice(5, 7), 16);
      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      return brightness > 128 ? '#000000' : '#ffffff';
    }

    function togglePause() {
      // Not implemented for this game
    }

    function restart() {
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }

      chips = 1000;
      bets = [];
      totalBet = 0;
      gameState = 'betting';
      spinAngle = 0;
      ballAngle = 0;
      winningNumber = -1;
      roundNumber = 0;
      resultMessage = '';

      setHud({ score: chips, lives: totalBet, level: roundNumber, state: '下注阶段' });
      setStatus('点击下注区域进行下注，每次50筹码');
      setInstruction('选择下注区域，点击开始旋转');
      setControls({
        startDisabled: false,
        pauseDisabled: true,
        restartDisabled: false
      });

      draw();
    }

    function destroy() {
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
      if (canvas) {
        canvas.removeEventListener('click', onClick);
        canvas.removeEventListener('mousemove', onMouseMove);
      }
    }

    return {
      mount: mount,
      start: start,
      togglePause: togglePause,
      restart: restart,
      destroy: destroy
    };
  }

  global.RouletteArcade = global.RouletteArcade || {};
  global.RouletteArcade.createRouletteV1 = createRouletteV1;
})(window);
