/**
 * Yahtzee V2 - Speed Round (60s)
 * 60秒限时快艇骰子
 */
(function createYahtzeeV2(global) {
  const COLORS = { bg:'#0f172a', dice:'#e2e8f0', diceHold:'#a78bfa', text:'#e2e8f0', btn:'#1e3a5f' };
  const DOTS = {0:[],1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[-1,1],[1,-1],[1,1]],5:[[-1,-1],[-1,1],[0,0],[1,-1],[1,1]],6:[[-1,-1],[-1,1],[1,-1],[1,1],[1,0],[-1,0]]};

  function createGame() {
    let canvas, ctx, w, h;
    let dice, held, rollsLeft, categories, score, round, timeLeft;
    let isRunning, isPaused, phase, timerInterval, rollDisabled;
    let setHud, setStatus;

    const DICE_SIZE = 60, DICE_GAP = 10;

    function mount(o) {
      canvas = o.canvas; ctx = canvas.getContext('2d');
      setHud = o.setHud; setStatus = o.setStatus;
      canvas.width = 960; canvas.height = 540;
      w = 960; h = 540;
      reset(); canvas.addEventListener('click', onClick);
      setStatus('按"开始"开始（限时60秒）');
    }

    function reset() {
      dice = [1,1,1,1,1]; held = [false,false,false,false,false];
      rollsLeft = 3; timeLeft = 60; rollDisabled = false;
      categories = [
        {id:'ones',name:'一点',calc:d=>d.filter(v=>v===1).length,scored:false,val:0},
        {id:'twos',name:'二点',calc:d=>d.filter(v=>v===2).length*2,scored:false,val:0},
        {id:'threes',name:'三点',calc:d=>d.filter(v=>v===3).length*3,scored:false,val:0},
        {id:'fours',name:'四点',calc:d=>d.filter(v=>v===4).length*4,scored:false,val:0},
        {id:'fives',name:'五点',calc:d=>d.filter(v=>v===5).length*5,scored:false,val:0},
        {id:'sixes',name:'六点',calc:d=>d.filter(v=>v===6).length*6,scored:false,val:0},
        {id:'threeKind',name:'三条',calc:d=>{for(let i=1;i<=6;i++)if(d.filter(v=>v===i).length>=3)return d.reduce((a,b)=>a+b,0);return 0;},scored:false,val:0},
        {id:'fourKind',name:'四条',calc:d=>{for(let i=1;i<=6;i++)if(d.filter(v=>v===i).length>=4)return d.reduce((a,b)=>a+b,0);return 0;},scored:false,val:0},
        {id:'fullHouse',name:'葫芦',calc:d=>{let cnt={};d.forEach(v=>cnt[v]=(cnt[v]||0)+1);let vals=Object.values(cnt);return vals.includes(2)&&vals.includes(3)?25:0;},scored:false,val:0},
        {id:'smStraight',name:'小顺',calc:d=>{let u=[...new Set(d)].sort();return u.join('').includes('1234')||u.join('').includes('2345')||u.join('').includes('3456')?30:0;},scored:false,val:0},
        {id:'lgStraight',name:'大顺',calc:d=>{let u=[...new Set(d)].sort();return u.join('')==='12345'||u.join('')==='23456'?40:0;},scored:false,val:0},
        {id:'yahtzee',name:'快艇',calc:d=>d.every(v=>v===d[0])?50:0,scored:false,val:0},
        {id:'chance',name:'机会',calc:d=>d.reduce((a,b)=>a+b,0),scored:false,val:0}
      ];
      score = 0; round = 1; phase = 'roll'; isRunning = false; isPaused = false;
      if(timerInterval)clearInterval(timerInterval);
      updateHud();
    }

    function updateHud() { setHud({score,level:round,state:isRunning?(isPaused?'暂停':timeLeft+'s'):'空闲'}); }

    function rollDice() {
      if (rollsLeft <= 0) return;
      for (let i = 0; i < 5; i++) if (!held[i]) dice[i] = Math.floor(Math.random()*6)+1;
      rollsLeft--;
      if (rollsLeft === 0) phase = 'select';
      draw(); updateHud();
    }

    function tick() { if(!isRunning||isPaused) return; timeLeft--; updateHud(); if(timeLeft<=0){clearInterval(timerInterval);isRunning=false;const b=parseInt(localStorage.getItem('best-yahtzee-v2')||'0');if(score>b)localStorage.setItem('best-yahtzee-v2',score);setStatus('时间到！得分：'+score);}draw(); }

    function autoRoll() { if(!isRunning||isPaused||rollDisabled) return; if(phase==='roll'&&rollsLeft>0){rollDice();rollDisabled=true;setTimeout(()=>{rollDisabled=false;if(isRunning)draw();},300);} }

    function draw() {
      ctx.fillStyle = COLORS.bg; ctx.fillRect(0,0,w,h);
      ctx.fillStyle = COLORS.text; ctx.font = 'bold 20px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('快艇骰子 60秒 ['+timeLeft+'s]', w/2, 25);
      const sx = w/2-(5*DICE_SIZE+4*DICE_GAP)/2;
      for(let i=0;i<5;i++){
        const dx=sx+i*(DICE_SIZE+DICE_GAP), dy=40;
        ctx.fillStyle=held[i]?'#a78bfa':'#e2e8f0'; ctx.shadowColor=held[i]?'#8b5cf6':'rgba(0,0,0,0.3)'; ctx.shadowBlur=held[i]?8:3;
        ctx.beginPath(); ctx.roundRect(dx,dy,DICE_SIZE,DICE_SIZE,7); ctx.fill(); ctx.shadowBlur=0;
        ctx.fillStyle='#0f172a';
        DOTS[dice[i]].forEach(d=>{ctx.beginPath();ctx.arc(dx+DICE_SIZE/2+d[0]*10,dy+DICE_SIZE/2+d[1]*10,4,0,Math.PI*2);ctx.fill();});
        if(held[i]){ctx.strokeStyle='#7c3aed';ctx.lineWidth=2;ctx.strokeRect(dx,dy,DICE_SIZE,DICE_SIZE);}
      }
      ctx.fillStyle='#94a3b8'; ctx.font='13px "Barlow",sans-serif'; ctx.textAlign='center';
      ctx.fillText('掷骰:'+rollsLeft+' | 点击骰子锁定', w/2, 118);
      const cy=130;
      categories.forEach((cat,i)=>{
        const col=Math.floor(i/7), row=i%7;
        const cx=15+col*210, cy2=cy+row*36;
        ctx.fillStyle=cat.scored?'#1e293b':(phase==='select'&&!cat.scored?'#1a3a5f':'#132238');
        ctx.fillRect(cx,cy2,200,32); ctx.strokeStyle=cat.scored?'#334155':'#8b5cf6'; ctx.lineWidth=1; ctx.strokeRect(cx,cy2,200,32);
        ctx.fillStyle=cat.scored?'#64748b':'#e2e8f0'; ctx.textAlign='left'; ctx.font='13px "Barlow",sans-serif';
        ctx.fillText(cat.name,cx+6,cy2+21); ctx.textAlign='right';
        if(cat.scored) ctx.fillText(String(cat.val),cx+192,cy2+21);
        else if(phase==='select'){ctx.fillStyle='#a78bfa'; ctx.fillText(String(cat.calc(dice)),cx+192,cy2+21);}
      });
    }

    function onClick(e) {
      if(!isRunning||isPaused||timeLeft<=0) return;
      const rect=canvas.getBoundingClientRect();
      const scaleX=w/rect.width, scaleY=h/rect.height;
      const mx=(e.clientX-rect.left)*scaleX, my=(e.clientY-rect.top)*scaleY;
      const sx=w/2-(5*DICE_SIZE+4*DICE_GAP)/2;
      if(my>=40&&my<=40+DICE_SIZE&&phase==='roll'&&rollsLeft>0){
        for(let i=0;i<5;i++){const dx=sx+i*(DICE_SIZE+DICE_GAP);if(mx>=dx&&mx<=dx+DICE_SIZE){held[i]=!held[i];draw();return;}}
      }
      if(phase==='select'){
        const cy=130;
        for(let i=0;i<categories.length;i++){
          const col=Math.floor(i/7),row=i%7;
          const cx=15+col*210, cy2=cy+row*36;
          if(!categories[i].scored&&mx>=cx&&mx<=cx+200&&my>=cy2&&my<=cy2+32){
            const val=categories[i].calc(dice);
            categories[i].scored=true; categories[i].val=val; score+=val;
            round++; rollsLeft=3; held=[false,false,false,false,false]; phase='roll';
            if(timeLeft>0) autoRoll();
            updateHud(); draw(); return;
          }
        }
      }
    }

    function start() { if(isRunning)return; reset(); isRunning=true; timerInterval=setInterval(tick,1000); autoRoll(); setStatus('开始！'); }
    function togglePause() { if(!isRunning)return; isPaused=!isPaused; setStatus(isPaused?'暂停':'继续'); }
    function restart() { if(timerInterval)clearInterval(timerInterval); isRunning=false; reset(); draw(); setStatus('按"开始"'); }
    function destroy() { canvas.removeEventListener('click',onClick); if(timerInterval)clearInterval(timerInterval); }
    return { mount, start, togglePause, restart, destroy };
  }
  global.GameArcade = global.GameArcade || {};
  global.GameArcade.createYahtzeeV2 = createGame;
})(window);
