/**
 * Yahtzee V1 - Classic
 * 经典快艇骰子
 */
(function createYahtzeeV1(global) {
  const COLORS = { bg:'#0a1628', dice:'#e2e8f0', diceHold:'#fbbf24', text:'#e2e8f0', btn:'#1e3a5f', btnText:'#3b82f6' };

  function createGame() {
    let canvas, ctx, w, h;
    let dice, held, rollsLeft, categories, usedCategories, score, round;
    let isRunning, isPaused, phase;
    let setHud, setStatus;

    const DICE_SIZE = 70, DICE_GAP = 12;
    const DOTS = {0:[],1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[-1,1],[1,-1],[1,1]],5:[[-1,-1],[-1,1],[0,0],[1,-1],[1,1]],6:[[-1,-1],[-1,1],[1,-1],[1,1],[1,0],[-1,0]]};

    function mount(o) {
      canvas = o.canvas; ctx = canvas.getContext('2d');
      setHud = o.setHud; setStatus = o.setStatus;
      canvas.width = 960; canvas.height = 540;
      w = 960; h = 540;
      reset();
      canvas.addEventListener('click', onClick);
      setStatus('点击"开始"掷骰子');
    }

    function reset() {
      dice = [1,1,1,1,1]; held = [false,false,false,false,false];
      rollsLeft = 3; categories = [
        {id:'ones',name:'一点',calc:d=>d.filter(v=>v===1).length,scored:false,val:0},
        {id:'twos',name:'二点',calc:d=>d.filter(v=>v===2).length*2,scored:false,val:0},
        {id:'threes',name:'三点',calc:d=>d.filter(v=>v===3).length*3,scored:false,val:0},
        {id:'fours',name:'四点',calc:d=>d.filter(v=>v===4).length*4,scored:false,val:0},
        {id:'fives',name:'五点',calc:d=>d.filter(v=>v===5).length*5,scored:false,val:0},
        {id:'sixes',name:'六点',calc:d=>d.filter(v=>v===6).length*6,scored:false,val:0},
        {id:'threeKind',name:'三条',calc:d=>{for(let i=1;i<=6;i++)if(d.filter(v=>v===i).length>=3)return d.reduce((a,b)=>a+b,0);return 0;},scored:false,val:0},
        {id:'fourKind',name:'四条',calc:d=>{for(let i=1;i<=6;i++)if(d.filter(v=>v===i).length>=4)return d.reduce((a,b)=>a+b,0);return 0;},scored:false,val:0},
        {id:'fullHouse',name:'葫芦',calc:d=>{let cnt={};d.forEach(v=>cnt[v]=(cnt[v]||0)+1);let vals=Object.values(cnt);if(vals.includes(2)&&vals.includes(3))return 25;return 0;},scored:false,val:0},
        {id:'smallStraight',name:'小顺',calc:d=>{let u=[...new Set(d)].sort();return u.join('').includes('1234')||u.join('').includes('2345')||u.join('').includes('3456')?30:0;},scored:false,val:0},
        {id:'largeStraight',name:'大顺',calc:d=>{let u=[...new Set(d)].sort();return u.join('')==='12345'||u.join('')==='23456'?40:0;},scored:false,val:0},
        {id:'yahtzee',name:'快艇',calc:d=>d.every(v=>v===d[0])?50:0,scored:false,val:0},
        {id:'chance',name:'机会',calc:d=>d.reduce((a,b)=>a+b,0),scored:false,val:0}
      ];
      usedCategories = []; score = 0; round = 1; phase = 'roll'; isRunning = false; isPaused = false;
      updateHud();
    }

    function updateHud() { setHud({score,level:round,state:isRunning?(isPaused?'暂停':phase==='roll'?'掷骰':'选分'):'空闲'}); }

    function rollDice() {
      if (rollsLeft <= 0) return;
      for (let i = 0; i < 5; i++) if (!held[i]) dice[i] = Math.floor(Math.random()*6)+1;
      rollsLeft--;
      if (rollsLeft === 0) phase = 'select';
      draw(); updateHud();
      setStatus('第'+(3-rollsLeft)+'次掷骰'+(rollsLeft>0?'，点击"开始"再掷':'，选择计分类别'));
    }

    function draw() {
      ctx.fillStyle = COLORS.bg; ctx.fillRect(0,0,w,h);
      ctx.fillStyle = COLORS.text; ctx.font = 'bold 22px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('快艇骰子 - 第'+round+'轮', w/2, 30);

      // Dice
      const startX = w/2 - (5*DICE_SIZE + 4*DICE_GAP)/2;
      for (let i = 0; i < 5; i++) {
        const dx = startX + i*(DICE_SIZE+DICE_GAP), dy = 50;
        ctx.fillStyle = held[i] ? '#fbbf24' : '#e2e8f0';
        ctx.shadowColor = held[i] ? '#f59e0b' : 'rgba(0,0,0,0.3)';
        ctx.shadowBlur = held[i] ? 12 : 4;
        ctx.beginPath(); ctx.roundRect(dx, dy, DICE_SIZE, DICE_SIZE, 8); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#0a1628';
        DOTS[dice[i]].forEach(d => {
          ctx.beginPath();
          ctx.arc(dx + DICE_SIZE/2 + d[0]*12, dy + DICE_SIZE/2 + d[1]*12, 5, 0, Math.PI*2);
          ctx.fill();
        });
        if (held[i]) {
          ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2;
          ctx.strokeRect(dx, dy, DICE_SIZE, DICE_SIZE);
          ctx.fillStyle = '#92400e'; ctx.font = '12px "Barlow",sans-serif';
          ctx.textAlign = 'center'; ctx.fillText('锁定', dx+DICE_SIZE/2, dy+DICE_SIZE+14);
        }
      }

      // Roll count
      ctx.fillStyle = '#94a3b8'; ctx.font = '14px "Barlow",sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('剩余掷骰: '+rollsLeft+' 次  ·  点击骰子切换锁定', w/2, 135);

      // Categories
      const cy = 155;
      categories.forEach((cat, i) => {
        const col = Math.floor(i / 7);
        const row = i % 7;
        const cx = 20 + col * 210;
        const cy2 = cy + row * 38;
        ctx.fillStyle = cat.scored ? '#1e293b' : (phase === 'select' && !cat.scored ? '#1a3a5f' : '#132238');
        ctx.fillRect(cx, cy2, 200, 34);
        ctx.strokeStyle = cat.scored ? '#334155' : '#3b82f6'; ctx.lineWidth = 1; ctx.strokeRect(cx, cy2, 200, 34);
        ctx.fillStyle = cat.scored ? '#64748b' : '#e2e8f0';
        ctx.textAlign = 'left'; ctx.font = '14px "Barlow",sans-serif';
        ctx.fillText(cat.name, cx+8, cy2+22);
        ctx.textAlign = 'right';
        if (cat.scored) ctx.fillText(String(cat.val), cx+192, cy2+22);
        else if (phase === 'select') {
          const val = cat.calc(dice);
          ctx.fillStyle = '#fbbf24'; ctx.fillText(String(val), cx+192, cy2+22);
        }
      });
    }

    function onClick(e) {
      if (!isRunning || isPaused) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = w/rect.width, scaleY = h/rect.height;
      const mx = (e.clientX-rect.left)*scaleX, my = (e.clientY-rect.top)*scaleY;

      // Check dice clicks (toggle hold)
      const startX = w/2 - (5*DICE_SIZE + 4*DICE_GAP)/2;
      if (my >= 50 && my <= 50 + DICE_SIZE && phase === 'roll' && rollsLeft > 0) {
        for (let i = 0; i < 5; i++) {
          const dx = startX + i*(DICE_SIZE+DICE_GAP);
          if (mx >= dx && mx <= dx + DICE_SIZE) { held[i] = !held[i]; draw(); return; }
        }
      }

      // Check category clicks
      if (phase === 'select') {
        const cy = 155;
        for (let i = 0; i < categories.length; i++) {
          const col = Math.floor(i/7), row = i%7;
          const cx = 20 + col*210, cy2 = cy + row*38;
          if (!categories[i].scored && mx >= cx && mx <= cx+200 && my >= cy2 && my <= cy2+34) {
            const val = categories[i].calc(dice);
            categories[i].scored = true; categories[i].val = val; score += val;
            usedCategories.push(categories[i].id);
            const best = parseInt(localStorage.getItem('best-yahtzee-v1')||'0');
            if (score > best) localStorage.setItem('best-yahtzee-v1', score);
            if (usedCategories.length === 13) {
              isRunning = false; setStatus('游戏结束！总分：'+score); updateHud(); draw(); return;
            }
            round++; rollsLeft = 3; held = [false,false,false,false,false]; phase = 'roll';
            updateHud(); draw();
            setStatus('第'+round+'轮 - 点击"开始"掷骰');
            return;
          }
        }
      }
    }

    function start() { if(isRunning) return; isRunning=true; if(phase==='roll' && rollsLeft>0) rollDice(); setStatus('掷骰中'); draw(); }
    function togglePause() { if(!isRunning) return; isPaused=!isPaused; setStatus(isPaused?'已暂停':'继续'); }
    function restart() { isRunning=false; reset(); draw(); setStatus('按"开始"开始'); }
    function destroy() { canvas.removeEventListener('click', onClick); }
    return { mount, start, togglePause, restart, destroy };
  }
  global.GameArcade = global.GameArcade || {};
  global.GameArcade.createYahtzeeV1 = createGame;
})(window);
