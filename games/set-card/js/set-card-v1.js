/**
 * SET Card V1 - Classic Mode
 */
(function createSetV1(global) {
  const COLORS = { bg:'#0a1628', card:'#1e293b', cardHover:'#1e3a5f', text:'#e2e8f0', found:'#22c55e' };

  function createGame() {
    let canvas, ctx, w, h;
    let deck, board, selected, found, score, isRunning, isPaused, setHud, setStatus;
    const CW=90, CH=120, COLS=4, ROWS=3;

    const SHAPES = ['circle','square','diamond'], COLORS2 = ['#ef4444','#22c55e','#3b82f6'], FILLS = ['solid','outline','striped'];
    
    function createCard() {
      const count = Math.floor(Math.random()*3)+1;
      return {
        count, shape: SHAPES[Math.floor(Math.random()*3)],
        color: COLORS2[Math.floor(Math.random()*3)],
        fill: FILLS[Math.floor(Math.random()*3)]
      };
    }

    function isSet(c1,c2,c3) {
      const attrs = ['count','shape','color','fill'];
      for (const a of attrs) {
        const v = [c1[a], c2[a], c3[a]];
        if (v[0]===v[1]&&v[1]===v[2]) continue;
        if (v[0]!==v[1]&&v[1]!==v[2]&&v[0]!==v[2]) continue;
        return false;
      }
      return true;
    }

    function mount(o) {
      canvas=o.canvas; ctx=canvas.getContext('2d');
      setHud=o.setHud; setStatus=o.setStatus;
      canvas.width=960; canvas.height=540; w=960; h=540;
      setup();
      canvas.addEventListener('click',onClick);
      setStatus('找出3张SET匹配卡');
    }

    function setup() {
      // Generate 12 random cards and ensure at least one SET exists
      board = []; selected = []; found = []; score = 0;
      do {
        board = Array(12).fill().map(() => createCard());
      } while (!findSet());
      isRunning = false; isPaused = false;
      updateHud();
    }

    function findSet() {
      for (let i=0; i<board.length; i++) for (let j=i+1; j<board.length; j++) for (let k=j+1; k<board.length; k++)
        if (isSet(board[i],board[j],board[k])) return true;
      return false;
    }

    function updateHud() { setHud({score,level:board.length,state:isRunning?(isPaused?'暂停':'游戏中'):'空闲'}); }

    function drawCard(card,x,y,w2,h2,sel) {
      ctx.fillStyle = sel ? '#1e3a5f' : '#1e293b';
      ctx.beginPath(); ctx.roundRect(x,y,w2,h2,8); ctx.fill();
      ctx.strokeStyle = sel ? '#fbbf24' : '#334155'; ctx.lineWidth = sel?2:1;
      ctx.strokeRect(x,y,w2,h2);
      
      const shapes = [];
      for (let i = 0; i < card.count; i++) {
        const cx = x + w2/2, cy = y + 20 + i*(h2-40)/card.count + (h2-40)/(card.count*2);
        ctx.fillStyle = card.color;
        ctx.strokeStyle = card.color;
        ctx.lineWidth = 2;
        
        if (card.shape === 'circle') {
          ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI*2);
          if (card.fill === 'solid') ctx.fill(); else if (card.fill === 'outline') ctx.stroke();
          else { ctx.fill(); ctx.fillStyle = card.color+'40'; ctx.fill(); }
        } else if (card.shape === 'square') {
          if (card.fill === 'solid') ctx.fillRect(cx-12,cy-12,24,24);
          else if (card.fill === 'outline') ctx.strokeRect(cx-12,cy-12,24,24);
          else { ctx.fill(); ctx.strokeRect(cx-12,cy-12,24,24); }
        } else {
          ctx.beginPath(); ctx.moveTo(cx,cy-12); ctx.lineTo(cx+12,cy); ctx.lineTo(cx,cy+12); ctx.lineTo(cx-12,cy); ctx.closePath();
          if (card.fill === 'solid') ctx.fill(); else if (card.fill === 'outline') ctx.stroke();
          else { ctx.fill(); ctx.stroke(); }
        }
      }
    }

    function draw() {
      ctx.fillStyle=COLORS.bg; ctx.fillRect(0,0,w,h);
      ctx.fillStyle=COLORS.text; ctx.font='bold 22px "Chakra Petch", sans-serif';
      ctx.textAlign='center'; ctx.fillText('SET图形匹配',w/2,28);

      const ox = w/2 - (COLS*(CW+8))/2, oy = 50;
      for (let i=0;i<board.length;i++) {
        const col = i%COLS, row = Math.floor(i/COLS);
        const x = ox+col*(CW+8), y = oy+row*(CH+8);
        const isSel = selected.includes(i);
        drawCard(board[i],x,y,CW,CH,isSel);
      }

      ctx.fillStyle='#94a3b8'; ctx.font='14px "Barlow",sans-serif';
      ctx.textAlign='center'; ctx.fillText('点击3张卡组成SET  |  得分: '+score+'  |  剩余: '+board.length+'张', w/2, h-20);
    }

    function onClick(e) {
      if(!isRunning||isPaused) return;
      const rect=canvas.getBoundingClientRect();
      const scaleX=w/rect.width, scaleY=h/rect.height;
      const mx=(e.clientX-rect.left)*scaleX, my=(e.clientY-rect.top)*scaleY;
      const ox=w/2-(COLS*(CW+8))/2, oy=50;
      for(let i=0;i<board.length;i++){
        const col=i%COLS, row=Math.floor(i/COLS);
        const x=ox+col*(CW+8), y=oy+row*(CH+8);
        if(mx>=x&&mx<=x+CW&&my>=y&&my<=y+CH){
          if(selected.includes(i)){selected=selected.filter(s=>s!==i);draw();return;}
          if(selected.length>=3){selected=[];draw();return;}
          selected.push(i); draw();
          if(selected.length===3){
            const s=selected.map(idx=>board[idx]);
            if(isSet(s[0],s[1],s[2])){
              score+=100;
              // Remove set cards and add 3 new
              selected.sort((a,b)=>b-a);
              for(const idx of selected) board.splice(idx,1);
              for(let j=0;j<3;j++) board.push(createCard());
              if(!findSet()) do { board[board.length-1]=createCard(); } while(!findSet());
              selected=[];
              const best=parseInt(localStorage.getItem('best-set-card-v1')||'0');
              if(score>best)localStorage.setItem('best-set-card-v1',score);
              setStatus('SET! +100分');
              updateHud(); draw();
            } else {
              setStatus('不是SET，再试试'); selected=[]; draw();
            }
          }
          return;
        }
      }
    }

    function start(){if(isRunning)return;isRunning=true;setup();setStatus('找出SET');}
    function togglePause(){if(!isRunning)return;isPaused=!isPaused;setStatus(isPaused?'已暂停':'游戏中');}
    function restart(){isRunning=false;setup();draw();setStatus('按"开始"开始');}
    function destroy(){canvas.removeEventListener('click',onClick);}
    return { mount, start, togglePause, restart, destroy };
  }
  global.GameArcade = global.GameArcade || {};
  global.GameArcade.createSetV1 = createGame;
})(window);
