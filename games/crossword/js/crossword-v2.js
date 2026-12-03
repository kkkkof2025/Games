/**
 * Crossword V2: 极速填字
 * 120-second timed mode: type the Chinese word shown with a hint.
 * Score: +10 × length (correct), -5 (wrong), -2 (skip).
 */
(function registerCrosswordV2(global) {

  var TOTAL_TIME = 120; // seconds

  var WORDS = [
    '日月', '山水', '风云', '天地', '春秋', '花鸟', '星辰', '江河',
    '雷电', '光影', '时光', '梦想', '勇气', '智慧', '力量', '希望',
    '自由', '和平', '友谊', '快乐', '月光', '海洋', '彩虹', '森林',
    '阳光', '微笑', '星空', '大地', '青春', '未来'
  ];

  // Pinyin hint mapping (first letter or abbreviation)
  var HINTS = {
    '日月': 'RY',  '山水': 'SS',  '风云': 'FY',  '天地': 'TD',
    '春秋': 'CQ',  '花鸟': 'HN',  '星辰': 'XC',  '江河': 'JH',
    '雷电': 'LD',  '光影': 'GY',  '时光': 'SG',  '梦想': 'MX',
    '勇气': 'YQ',  '智慧': 'ZH',  '力量': 'LL',  '希望': 'XW',
    '自由': 'ZY',  '和平': 'HP',  '友谊': 'YY',  '快乐': 'KL',
    '月光': 'YG',  '海洋': 'HY',  '彩虹': 'CH',  '森林': 'SL',
    '阳光': 'YG',  '微笑': 'WX',  '星空': 'XK',  '大地': 'DD',
    '青春': 'QC',  '未来': 'WL'
  };

  function createCrosswordV2() {
    var canvas, ctx;
    var setHud, setStatus, setInstruction, setControls;

    var score        = 0;
    var bestScore    = 0;
    var timeLeft     = TOTAL_TIME;
    var isPaused     = false;
    var isStarted    = false;
    var rafId        = null;
    var timerInterval = null;

    var currentWord  = '';
    var currentHint  = '';
    var userInput    = '';
    var streak       = 0;
    var wordsAnswered = 0;
    var lastResult   = '';   // 'correct' | 'wrong' | 'skip'
    var resultTimer  = 0;    // frames to show result flash
    var wordsPool    = [];

    // ─── Helpers ─────────────────────────────────────────────────────────────
    function shuffle(arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
      }
      return a;
    }

    function nextWord() {
      if (wordsPool.length === 0) {
        wordsPool = shuffle(WORDS.slice());
      }
      currentWord = wordsPool.pop();
      currentHint = HINTS[currentWord] || '??';
      userInput   = '';
      lastResult  = '';
      resultTimer = 0;
    }

    function formatTime(secs) {
      var m = Math.floor(secs / 60);
      var s = secs % 60;
      return String(m) + ':' + (s < 10 ? '0' : '') + String(s);
    }

    // ─── Drawing ─────────────────────────────────────────────────────────────
    function drawTimerBar() {
      var barW  = 340;
      var barH  = 14;
      var barX  = (960 - barW) / 2;
      var barY  = 32;
      var ratio = Math.max(0, timeLeft / TOTAL_TIME);

      // Background track
      ctx.fillStyle = 'rgba(14, 47, 67, 0.9)';
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 7);
      ctx.fill();

      // Fill
      var fillColor;
      if (ratio > 0.5)      fillColor = '#3ee58c';
      else if (ratio > 0.25) fillColor = '#ffc857';
      else                  fillColor = '#ff6f61';

      ctx.fillStyle = fillColor;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW * ratio, barH, 7);
      ctx.fill();

      // Label
      ctx.font = 'bold 13px "Barlow", sans-serif';
      ctx.fillStyle = '#9db9c9';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('剩余 ' + formatTime(timeLeft), 960 / 2, barY + barH + 4);
    }

    function drawResultFlash() {
      if (resultTimer <= 0) return;
      var alpha = Math.min(1, resultTimer / 30);
      var txt, color;
      if (lastResult === 'correct') {
        txt   = '✓ 正确！+' + (10 * currentWord.length + Math.max(0, streak - 1) * 5);
        color = '#3ee58c';
      } else if (lastResult === 'wrong') {
        txt   = '✗ 错误！-5';
        color = '#ff6f61';
      } else if (lastResult === 'skip') {
        txt   = '→ 跳过 -2';
        color = '#ffc857';
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 26px "Chakra Petch", "Barlow", sans-serif';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, 480, 295);
      ctx.restore();
    }

    function drawIdle() {
      ctx.clearRect(0, 0, 960, 540);

      // Decorative header
      ctx.font = 'bold 42px "Chakra Petch", "Barlow", sans-serif';
      ctx.fillStyle = '#3cd0ff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('极速填字', 480, 200);

      ctx.font = '20px "Barlow", sans-serif';
      ctx.fillStyle = '#9db9c9';
      ctx.fillText('120秒内尽可能答对更多词语！', 480, 250);
      ctx.fillText('输入汉字后按 Enter 提交答案', 480, 280);
      ctx.fillText('跳过（输入空值）扣2分，连续答对有加成', 480, 310);

      // Best score
      if (bestScore > 0) {
        ctx.font = 'bold 18px "Barlow", sans-serif';
        ctx.fillStyle = '#ffc857';
        ctx.fillText('最高纪录: ' + bestScore, 480, 360);
      }

      ctx.font = '16px "Barlow", sans-serif';
      ctx.fillStyle = 'rgba(157, 185, 201, 0.6)';
      ctx.fillText('按「开始」按钮启动', 480, 400);
    }

    function drawGame() {
      ctx.clearRect(0, 0, 960, 540);

      // Header
      ctx.font = 'bold 22px "Chakra Petch", "Barlow", sans-serif';
      ctx.fillStyle = '#ffc857';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('极速填字 · 120秒挑战', 480, 8);

      drawTimerBar();

      // Score panel — left
      var panelY = 70;
      ctx.font = '13px "Barlow", sans-serif';
      ctx.fillStyle = '#9db9c9';
      ctx.textAlign = 'left';
      ctx.fillText('分数', 40, panelY);
      ctx.font = 'bold 36px "Chakra Petch", "Barlow", sans-serif';
      ctx.fillStyle = '#3ee58c';
      ctx.fillText(score, 40, panelY + 18);

      ctx.font = '13px "Barlow", sans-serif';
      ctx.fillStyle = '#9db9c9';
      ctx.textAlign = 'left';
      ctx.fillText('已答', 40, panelY + 62);
      ctx.font = 'bold 22px "Chakra Petch", "Barlow", sans-serif';
      ctx.fillStyle = '#e6f5ff';
      ctx.fillText(wordsAnswered, 40, panelY + 80);

      // Streak — right
      ctx.textAlign = 'right';
      ctx.font = '13px "Barlow", sans-serif';
      ctx.fillStyle = '#9db9c9';
      ctx.fillText('连击', 920, panelY);
      if (streak >= 3) {
        ctx.font = 'bold 36px "Chakra Petch", "Barlow", sans-serif';
        ctx.fillStyle = '#ffc857';
      } else {
        ctx.font = 'bold 36px "Chakra Petch", "Barlow", sans-serif';
        ctx.fillStyle = '#e6f5ff';
      }
      ctx.fillText('x' + streak, 920, panelY + 18);

      // Best score — right bottom
      ctx.font = '13px "Barlow", sans-serif';
      ctx.fillStyle = 'rgba(157, 185, 201, 0.7)';
      ctx.textAlign = 'right';
      ctx.fillText('最高: ' + bestScore, 920, panelY + 62);

      // Word card
      var cardW = 420, cardH = 260;
      var cardX = (960 - cardW) / 2;
      var cardY = 145;

      // Card background
      ctx.fillStyle = 'rgba(12, 36, 51, 0.95)';
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 16);
      ctx.fill();

      // Card border
      ctx.strokeStyle = 'rgba(60, 208, 255, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Hint
      ctx.font = '16px "Barlow", sans-serif';
      ctx.fillStyle = '#9db9c9';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('提示', cardX + cardW / 2, cardY + 20);

      ctx.font = 'bold 28px "Chakra Petch", "Barlow", sans-serif';
      ctx.fillStyle = '#ffc857';
      ctx.fillText('拼音首字母: ' + currentHint, cardX + cardW / 2, cardY + 44);

      // Word length indicator
      var lenLabel = '? 个汉字';
      if (currentWord) lenLabel = currentWord.length + ' 个汉字';
      ctx.font = '15px "Barlow", sans-serif';
      ctx.fillStyle = 'rgba(157, 185, 201, 0.7)';
      ctx.fillText('（' + lenLabel + '）', cardX + cardW / 2, cardY + 82);

      // Divider
      ctx.strokeStyle = 'rgba(116, 188, 224, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cardX + 24, cardY + 110);
      ctx.lineTo(cardX + cardW - 24, cardY + 110);
      ctx.stroke();

      // Input field label
      ctx.font = '16px "Barlow", sans-serif';
      ctx.fillStyle = '#9db9c9';
      ctx.fillText('输入答案', cardX + cardW / 2, cardY + 122);

      // Input display
      ctx.font = 'bold 42px "Chakra Petch", "Barlow", sans-serif';
      ctx.fillStyle = userInput ? '#e6f5ff' : 'rgba(157, 185, 201, 0.4)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(userInput || '请输入…', cardX + cardW / 2, cardY + 178);

      // Input caret
      if (userInput.length < 6) {
        var tw = ctx.measureText(userInput || '请输入…').width;
        var caretX = cardX + cardW / 2 + tw / 2 + 2;
        var caretY = cardY + 158;
        ctx.fillStyle = '#3cd0ff';
        ctx.fillRect(caretX, caretY, 2, 40);
      }

      // Bottom hint
      ctx.font = '13px "Barlow", sans-serif';
      ctx.fillStyle = 'rgba(157, 185, 201, 0.55)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('按 Enter 提交  ·  空格键跳过', cardX + cardW / 2, cardY + cardH - 12);

      drawResultFlash();
    }

    function drawOverlay(title, sub, color) {
      ctx.fillStyle = 'rgba(1, 10, 15, 0.88)';
      ctx.fillRect(0, 0, 960, 540);
      ctx.font = 'bold 52px "Chakra Petch", "Barlow", sans-serif';
      ctx.fillStyle = color || '#3ee58c';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 480, 230);
      if (sub) {
        ctx.font = '22px "Barlow", sans-serif';
        ctx.fillStyle = '#9db9c9';
        ctx.fillText(sub, 480, 285);
      }
    }

    // ─── Input ────────────────────────────────────────────────────────────────
    function onKeyDown(e) {
      if (!isStarted || isPaused) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        if (userInput === '') {
          // Skip
          score -= 2;
          if (score < 0) score = 0;
          streak = 0;
          lastResult = 'skip';
          resultTimer = 60;
          wordsAnswered++;
          setHud({ score: score });
          nextWord();
          drawGame();
        } else if (userInput === currentWord) {
          // Correct
          var points = 10 * currentWord.length;
          var streakBonus = Math.max(0, (streak - 1) * 5);
          score += points + streakBonus;
          streak++;
          wordsAnswered++;
          lastResult = 'correct';
          resultTimer = 60;
          if (score > bestScore) {
            bestScore = score;
            try { localStorage.setItem('best-crossword-v2', String(bestScore)); } catch (e) {}
          }
          setHud({ score: score });
          nextWord();
          drawGame();
        } else {
          // Wrong
          score -= 5;
          if (score < 0) score = 0;
          streak = 0;
          lastResult = 'wrong';
          resultTimer = 60;
          wordsAnswered++;
          setHud({ score: score });
          nextWord();
          drawGame();
        }
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        // Skip current word
        score -= 2;
        if (score < 0) score = 0;
        streak = 0;
        lastResult = 'skip';
        resultTimer = 60;
        wordsAnswered++;
        setHud({ score: score });
        nextWord();
        drawGame();
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        userInput = userInput.slice(0, -1);
        drawGame();
        return;
      }

      // Chinese character or regular letter
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (userInput.length < 8) {
          userInput += e.key;
          drawGame();
        }
      }
    }

    // ─── Timer ────────────────────────────────────────────────────────────────
    function startTimer() {
      timerInterval = setInterval(function() {
        if (isPaused) return;
        timeLeft--;
        resultTimer = Math.max(0, resultTimer - 1);

        if (timeLeft <= 0) {
          endGame();
        } else {
          drawGame();
        }
      }, 1000);
    }

    function endGame() {
      isStarted = false;
      if (timerInterval) clearInterval(timerInterval);
      if (rafId) cancelAnimationFrame(rafId);

      var newBest = '';
      if (score > 0 && score >= bestScore) {
        newBest = '  刷新最高纪录！';
      }

      drawOverlay(
        '时间到！',
        '得分: ' + score + '  |  已答: ' + wordsAnswered + ' 题  |  最高: ' + bestScore + newBest,
        score >= bestScore && score > 0 ? '#ffc857' : '#3ee58c'
      );

      setHud({ state: '已完成' });
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false });
    }

    // ─── Lifecycle ────────────────────────────────────────────────────────────
    function start() {
      if (isStarted) return;
      isStarted    = true;
      isPaused     = false;
      score        = 0;
      timeLeft     = TOTAL_TIME;
      streak       = 0;
      wordsAnswered = 0;
      userInput    = '';
      lastResult   = '';
      resultTimer  = 0;
      wordsPool    = shuffle(WORDS.slice());

      bestScore = 0;
      try { bestScore = parseInt(localStorage.getItem('best-crossword-v2')) || 0; } catch (e) {}

      nextWord();

      setHud({ score: 0, lives: '-', level: 1, state: '进行中' });
      setStatus('120秒极速挑战！');
      setInstruction('输入汉字，按 Enter 提交；空格键跳过。');
      setControls({ startDisabled: true, pauseDisabled: false, restartDisabled: false, pauseLabel: '暂停' });

      canvas.addEventListener('keydown', onKeyDown);
      canvas.setAttribute('tabindex', '0');
      canvas.focus();

      drawGame();
      startTimer();
    }

    function togglePause() {
      if (!isStarted) return;
      isPaused = !isPaused;
      if (isPaused) {
        setStatus('已暂停');
        setControls({ pauseLabel: '继续' });
      } else {
        setStatus('继续中...');
        setControls({ pauseLabel: '暂停' });
      }
    }

    function restart() {
      if (timerInterval) clearInterval(timerInterval);
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('keydown', onKeyDown);

      isStarted   = false;
      isPaused    = false;
      score       = 0;
      timeLeft    = TOTAL_TIME;
      streak      = 0;
      wordsAnswered = 0;
      userInput   = '';

      bestScore = 0;
      try { bestScore = parseInt(localStorage.getItem('best-crossword-v2')) || 0; } catch (e) {}

      setHud({ score: 0, level: 1, state: '空闲' });
      setStatus('准备就绪');
      setInstruction('按「开始」启动120秒挑战');
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });

      drawIdle();
    }

    function destroy() {
      if (timerInterval) clearInterval(timerInterval);
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('keydown', onKeyDown);
    }

    function mount(opts) {
      canvas         = opts.canvas;
      ctx            = canvas.getContext('2d');
      setHud         = opts.setHud;
      setStatus      = opts.setStatus;
      setInstruction = opts.setInstruction;
      setControls    = opts.setControls;

      bestScore = 0;
      try { bestScore = parseInt(localStorage.getItem('best-crossword-v2')) || 0; } catch (e) {}

      setHud({ score: 0, lives: '-', level: 1, state: '空闲' });
      setStatus('准备就绪');
      setInstruction('按「开始」启动120秒挑战');
      setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });

      drawIdle();
    }

    return { mount: mount, start: start, togglePause: togglePause, restart: restart, destroy: destroy };
  }

  global.createCrosswordV2 = createCrosswordV2;

})(window);
