/**
 * Peg Solitaire V2 - Timed Challenge
 * 计时挑战
 */
(function createPSV2(global) {
  const S = 55, O = 340, C = 7;
  const COLORS = { bg: '#0f172a', peg: '#8b5cf6', empty: '#1e293b', selected: '#a78bfa', legal: '#22c55e', text: '#e2e8f0' };

  function createGame() {
    let canvas, ctx, width, height;
    let board, selected, score, timeLeft;
    let isRunning, isPaused, timerInterval;
    let setHud, setStatus;

    function mount(o) {
      canvas = o.canvas; ctx = canvas.getContext('2d');
      setHud = o.setHud; setStatus = o.setStatus;
      canvas.width = 960; canvas.height = 540; width = 960; height = 540;
      reset(); canvas.addEventListener('click', onClick);
      setStatus('点击选中棋子，再点击空位跳跃（限时60秒）');
    }

    function reset() {
      board = Array(C).fill().map(() => Array(C).fill(0));
      selected = null; score = 0; timeLeft = 60; isRunning = false; isPaused = false;
      for (let r = 0; r < C; r++) for (let c = 0; c < C; c++) {
        if (r < 2 && (c < 2 || c > 4)) continue;
        if (r > 4 && (c < 2 || c > 4)) continue;
        board[r][c] = 1;
      }
      board[3][3] = 0;
      updateHud();
    }

    function updateHud() {
      setHud({ score, level: board.flat().filter(v=>v===1).length, state: isRunning?(isPaused?'暂停':timeLeft+'s'):'空闲' });
    }

    function draw() {
      ctx.fillStyle = COLORS.bg; ctx.fillRect(0,0,width,height);
      ctx.fillStyle = COLORS.text; ctx.font = 'bold 20px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('孔明棋计时赛 ['+timeLeft+'s] 剩余'+board.flat().filter(v=>v===1).length+'颗', width/2, 28);
      for (let r = 0; r < C; r++) for (let c = 0; c < C; c++) {
        if (r < 2 && (c < 2 || c > 4)) continue;
        if (r > 4 && (c < 2 || c > 4)) continue;
        const x = O + c*S, y = 45 + r*S;
        if (board[r][c] === 1) {
          const isSel = selected && selected.r === r && selected.c === c;
          ctx.beginPath(); ctx.arc(x+S/2,y+S/2,S/2-5,0,Math.PI*2);
          ctx.fillStyle = isSel ? '#3b82f6' : '#8b5cf6'; ctx.fill();
          ctx.strokeStyle = isSel ? '#60a5fa' : '#7c3aed'; ctx.lineWidth=2; ctx.stroke();
          ctx.beginPath(); ctx.arc(x+S/2-5,y+S/2-5,5,0,Math.PI*2);
          ctx.fillStyle = '#ddd6fe'; ctx.fill();
        } else if (board[r][c] === 0) {
          ctx.fillStyle = selected && canJump(selected.r,selected.c,r,c) ? '#22c55e' : '#1e293b';
          ctx.beginPath(); ctx.arc(x+S/2,y+S/2,S/2-8,0,Math.PI*2); ctx.fill();
        }
        ctx.strokeStyle='#334155'; ctx.lineWidth=1; ctx.strokeRect(x,y,S,S);
      }
    }

    function canJump(sr,sc,tr,tc) {
      const dr = tr - sr, dc = tc - sc;
      if (Math.abs(dr) === 2 && dc === 0) return board[sr+dr/2][sc] === 1 && board[tr][tc] === 0;
      if (dr === 0 && Math.abs(dc) === 2) return board[sr][sc+dc/2] === 1 && board[tr][tc] === 0;
      return false;
    }

    function onClick(e) {
      if (!isRunning || isPaused) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = width/rect.width;
      const mx = (e.clientX-rect.left)*scaleX, my = (e.clientY-rect.top)*scaleX;
      const c = Math.floor((mx-O)/S), r = Math.floor((my-45)/S);
      if (r<0||r>=C||c<0||c>=C) return;
      if (r<2&&(c<2||c>4)) return; if (r>4&&(c<2||c>4)) return;
      if (selected) {
        if (canJump(selected.r,selected.c,r,c)) {
          board[selected.r][selected.c]=0; board[(selected.r+r)/2][(selected.c+c)/2]=0; board[r][c]=1;
          score+=10; selected=null;
          const best=parseInt(localStorage.getItem('best-peg-solitaire-v2')||'0');
          if(score>best)localStorage.setItem('best-peg-solitaire-v2',score);
          updateHud(); draw(); setStatus('得分：'+score); return;
        }
        selected=null; draw();
      }
      if (board[r][c]===1) {
        for (let dr=-2;dr<=2;dr+=2) for (let dc=-2;dc<=2;dc+=2) {
          if(dr===0&&dc===0)continue; const nr=r+dr,nc=c+dc;
          if(nr>=0&&nr<C&&nc>=0&&nc<C&&canJump(r,c,nr,nc)){selected={r,c};draw();setStatus('选中');return;}
        }
        setStatus('无法移动');
      }
    }

    function tick() { if(!isRunning||isPaused)return; timeLeft--; updateHud(); if(timeLeft<=0){clearInterval(timerInterval);isRunning=false;const b=parseInt(localStorage.getItem('best-peg-solitaire-v2')||'0');if(score>b)localStorage.setItem('best-peg-solitaire-v2',score);setStatus('时间到！得分：'+score);}draw(); }
    function start() { if(isRunning)return; reset(); isRunning=true; if(timerInterval)clearInterval(timerInterval); timerInterval=setInterval(tick,1000); updateHud(); draw(); setStatus('GO!'); }
    function togglePause() { if(!isRunning)return; isPaused=!isPaused; setStatus(isPaused?'暂停':'继续'); }
    function restart() { if(timerInterval)clearInterval(timerInterval); isRunning=false; reset(); draw(); setStatus('按"开始"开始'); }
    function destroy() { canvas.removeEventListener('click',onClick); if(timerInterval)clearInterval(timerInterval); }
    return { mount, start, togglePause, restart, destroy };
  }
  global.GameArcade = global.GameArcade || {};
  global.GameArcade.createPSV2 = createGame;
})(window);
