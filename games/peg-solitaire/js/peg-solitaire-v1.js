/**
 * Peg Solitaire V1 - Classic Cross
 * 经典孔明棋
 */
(function createPSV1(global) {
  const S = 60, O = 330, C = 7;
  const COLORS = { bg: '#0a1628', peg: '#f59e0b', empty: '#1e293b', selected: '#3b82f6', legal: '#22c55e', text: '#e2e8f0' };

  function createGame() {
    let canvas, ctx, width, height;
    let board, selected, score;
    let isRunning, isPaused;
    let setHud, setStatus;

    function mount(o) {
      canvas = o.canvas; ctx = canvas.getContext('2d');
      setHud = o.setHud; setStatus = o.setStatus;
      canvas.width = 960; canvas.height = 540;
      width = 960; height = 540;
      reset();
      canvas.addEventListener('click', onClick);
      setStatus('点击选中棋子，再点击空位跳跃');
    }

    function reset() {
      board = Array(C).fill().map(() => Array(C).fill(0));
      selected = null; score = 0; isRunning = false; isPaused = false;
      // Classic cross pattern
      for (let r = 0; r < C; r++) for (let c = 0; c < C; c++) {
        if (r < 2 && (c < 2 || c > 4)) continue;
        if (r > 4 && (c < 2 || c > 4)) continue;
        board[r][c] = 1;
      }
      board[3][3] = 0; // Center empty
      updateHud();
    }

    function updateHud() {
      const remaining = board.flat().filter(v => v === 1).length;
      setHud({ score, level: remaining, state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲' });
    }

    function draw() {
      ctx.fillStyle = COLORS.bg; ctx.fillRect(0,0,width,height);
      ctx.fillStyle = COLORS.text; ctx.font = 'bold 22px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('孔明棋 - 剩余 ' + board.flat().filter(v=>v===1).length + ' 颗', width/2, 30);

      for (let r = 0; r < C; r++) for (let c = 0; c < C; c++) {
        if (r < 2 && (c < 2 || c > 4)) continue;
        if (r > 4 && (c < 2 || c > 4)) continue;
        const x = O + c*S, y = 60 + r*S;
        if (board[r][c] === 1) {
          // Check if selected
          const isSel = selected && selected.r === r && selected.c === c;
          ctx.beginPath();
          ctx.arc(x+S/2, y+S/2, S/2-5, 0, Math.PI*2);
          ctx.fillStyle = isSel ? '#3b82f6' : '#f59e0b';
          ctx.fill();
          ctx.strokeStyle = isSel ? '#60a5fa' : '#b45309';
          ctx.lineWidth = 2; ctx.stroke();
          // Highlight
          ctx.beginPath(); ctx.arc(x+S/2-6, y+S/2-6, 6, 0, Math.PI*2);
          ctx.fillStyle = '#fde68a'; ctx.fill();
        } else if (board[r][c] === 0) {
          const isLegal = selected && canJump(selected.r, selected.c, r, c);
          ctx.fillStyle = isLegal ? '#22c55e' : '#1e293b';
          ctx.beginPath();
          ctx.arc(x+S/2, y+S/2, S/2-8, 0, Math.PI*2);
          ctx.fill();
        }
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 1;
        ctx.strokeRect(x, y, S, S);
      }
    }

    function canJump(sr, sc, tr, tc) {
      const dr = tr - sr, dc = tc - sc;
      if (Math.abs(dr) === 2 && dc === 0) {
        return board[sr+dr/2][sc] === 1 && board[tr][tc] === 0;
      }
      if (dr === 0 && Math.abs(dc) === 2) {
        return board[sr][sc+dc/2] === 1 && board[tr][tc] === 0;
      }
      return false;
    }

    function onClick(e) {
      if (!isRunning || isPaused) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = width/rect.width;
      const mx = (e.clientX-rect.left)*scaleX, my = (e.clientY-rect.top)*scaleX;
      const c = Math.floor((mx-O)/S), r = Math.floor((my-60)/S);
      if (r < 0 || r >= C || c < 0 || c >= C) return;
      if (r < 2 && (c < 2 || c > 4)) return;
      if (r > 4 && (c < 2 || c > 4)) return;

      if (selected) {
        if (canJump(selected.r, selected.c, r, c)) {
          board[selected.r][selected.c] = 0;
          board[(selected.r+r)/2][(selected.c+c)/2] = 0;
          board[r][c] = 1;
          score += 10;
          const rem = board.flat().filter(v => v === 1).length;
          updateHud(); draw();
          if (rem === 1) {
            const best = parseInt(localStorage.getItem('best-peg-solitaire-v1')||'0');
            if (score > best) localStorage.setItem('best-peg-solitaire-v1', score);
            setStatus('🎉 通关！只剩一颗！得分：'+score);
          } else {
            setStatus('跳跃成功！');
          }
          selected = null; draw(); return;
        }
        selected = null; draw();
      }

      if (board[r][c] === 1) {
        let canMove = false;
        for (let dr = -2; dr <= 2; dr+=2) for (let dc = -2; dc <= 2; dc+=2) {
          if (dr === 0 && dc === 0) continue;
          const nr = r+dr, nc = c+dc;
          if (nr >= 0 && nr < C && nc >= 0 && nc < C) {
            if (r < 2 && (nc < 2 || nc > 4)) continue;
            if (r > 4 && (nc < 2 || nc > 4)) continue;
            if (nr < 2 && (nc < 2 || nc > 4)) continue;
            if (nr > 4 && (nc < 2 || nc > 4)) continue;
            if (canJump(r,c,nr,nc)) { canMove = true; break; }
          }
        }
        if (canMove) { selected = {r,c}; setStatus('选中棋子，点击空位跳跃'); } else setStatus('该棋子无法移动');
        draw();
      }
    }

    function start() { if(isRunning) return; reset(); isRunning=true; updateHud(); draw(); setStatus('点击选中棋子'); }
    function togglePause() { if(!isRunning) return; isPaused=!isPaused; setStatus(isPaused?'已暂停':'游戏中'); }
    function restart() { reset(); draw(); isRunning=false; setStatus('按"开始"开始游戏'); }
    function destroy() { canvas.removeEventListener('click', onClick); }
    return { mount, start, togglePause, restart, destroy };
  }
  global.GameArcade = global.GameArcade || {};
  global.GameArcade.createPSV1 = createGame;
})(window);
