/**
 * SET Card V2 - Speed Mode (Matches increase speed)
 */
(function createSetV2(global) {
  const COLORS = { bg:'#0f172a', card:'#1e293b', cardHover:'#312e81', text:'#e2e8f0', found:'#22c55e' };

  function createGame() {
    let canvas, ctx, w, h;
    let board, selected, score, timeLeft, combo;
    let isRunning, isPaused, timerInterval;
    let setHud, setStatus;
    const CW=85, CH=115, COLS=4, ROWS=3;

    const SHAPES=['circle','square','diamond'], COLORS2=['#ef4444','#22c55e','#8b5cf6'], FILLS=['solid','outline','striped'];

    function createCard(){
      const count=Math.floor(Math.random()*3)+1;
      return{count,shape:SHAPES[Math.floor(Math.random()*3)],color:COLORS2[Math.floor(Math.random()*3)],fill:FILLS[Math.floor(Math.random()*3)]};
    }

    function isSet(c1,c2,c3){
      const attrs=['count','shape','color','fill'];
      for(const a of attrs){const v=[c1[a],c2[a],c3[a]];if(v[0]===v[1]&&v[1]===v[2])continue;if(v[0]!==v[1]&&v[1]!==v[2]&&v[0]!==v[2])continue;return false;}
      return true;
    }

    function mount(o){
      canvas=o.canvas;ctx=canvas.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;
      canvas.width=960;canvas.height=540;w=960;h=540;
      setup();canvas.addEventListener('click',onClick);
      setStatus('按"开始"开始极速模式');
    }

    function setup(){
      board=[];selected=[];score=0;timeLeft=60;combo=0;
      do{board=Array(12).fill().map(()=>createCard());}while(!findSet());
      isRunning=false;isPaused=false;
      if(timerInterval)clearInterval(timerInterval);
      updateHud();
    }

    function findSet(){for(let i=0;i<board.length;i++)for(let j=i+1;j<board.length;j++)for(let k=j+1;k<board.length;k++)if(isSet(board[i],board[j],board[k]))return true;return false;}

    function updateHud(){setHud({score,level:combo,state:isRunning?(isPaused?'暂停':timeLeft+'s'):'空闲'});}

    function drawCard(card,x,y,w2,h2,sel){
      ctx.fillStyle=sel?'#312e81':'#1e293b';ctx.beginPath();ctx.roundRect(x,y,w2,h2,8);ctx.fill();
      ctx.strokeStyle=sel?'#a78bfa':'#334155';ctx.lineWidth=sel?2:1;ctx.strokeRect(x,y,w2,h2);
      for(let i=0;i<card.count;i++){
        const cx=x+w2/2,cy=y+15+i*(h2-30)/card.count+(h2-30)/(card.count*2);
        ctx.fillStyle=card.color;ctx.strokeStyle=card.color;ctx.lineWidth=2;
        if(card.shape==='circle'){ctx.beginPath();ctx.arc(cx,cy,10,0,Math.PI*2);card.fill==='solid'?ctx.fill():card.fill==='outline'?ctx.stroke():()=>{ctx.fill();ctx.stroke();}();}
        else if(card.shape==='square'){card.fill==='solid'?ctx.fillRect(cx-10,cy-10,20,20):card.fill==='outline'?ctx.strokeRect(cx-10,cy-10,20,20):(()=>{ctx.fill();ctx.strokeRect(cx-10,cy-10,20,20);})();}
        else{ctx.beginPath();ctx.moveTo(cx,cy-10);ctx.lineTo(cx+10,cy);ctx.lineTo(cx,cy+10);ctx.lineTo(cx-10,cy);ctx.closePath();card.fill==='solid'?ctx.fill():card.fill==='outline'?ctx.stroke():(()=>{ctx.fill();ctx.stroke();})();}
      }
      ctx.fillStyle=sel?'#a78bfa':'transparent';ctx.font='10px "Barlow",sans-serif';
    }

    function draw(){
      ctx.fillStyle=COLORS.bg;ctx.fillRect(0,0,w,h);
      ctx.fillStyle=COLORS.text;ctx.font='bold 20px "Chakra Petch",sans-serif';ctx.textAlign='center';
      ctx.fillText('SET极速模式 ['+timeLeft+'s]',w/2,25);
      const ox=w/2-(COLS*(CW+8))/2,oy=40;
      for(let i=0;i<board.length;i++){const col=i%COLS,row=Math.floor(i/COLS);drawCard(board[i],ox+col*(CW+8),oy+row*(CH+8),CW,CH,selected.includes(i));}
      ctx.fillStyle='#94a3b8';ctx.font='13px "Barlow",sans-serif';ctx.textAlign='center';
      ctx.fillText('得分:'+score+'  连击:'+combo, w/2, h-15);
    }

    function tick(){if(!isRunning||isPaused)return;timeLeft--;updateHud();if(timeLeft<=0){clearInterval(timerInterval);isRunning=false;const b=parseInt(localStorage.getItem('best-set-card-v2')||'0');if(score>b)localStorage.setItem('best-set-card-v2',score);setStatus('时间到！得分:'+score);}draw();}

    function onClick(e){
      if(!isRunning||isPaused)return;
      const rect=canvas.getBoundingClientRect();const scaleX=w/rect.width,scaleY=h/rect.height;
      const mx=(e.clientX-rect.left)*scaleX,my=(e.clientY-rect.top)*scaleY;
      const ox=w/2-(COLS*(CW+8))/2,oy=40;
      for(let i=0;i<board.length;i++){
        const col=i%COLS,row=Math.floor(i/COLS),x=ox+col*(CW+8),y=oy+row*(CH+8);
        if(mx>=x&&mx<=x+CW&&my>=y&&my<=y+CH){
          if(selected.includes(i)){selected=selected.filter(s=>s!==i);draw();return;}
          if(selected.length>=3){selected=[];draw();return;}
          selected.push(i);draw();
          if(selected.length===3){
            const s=selected.map(idx=>board[idx]);
            if(isSet(s[0],s[1],s[2])){
              score+=100+combo*10;combo++;selected.sort((a,b)=>b-a);for(const idx of selected)board.splice(idx,1);
              for(let j=0;j<3;j++)board.push(createCard());
              if(!findSet())do{board[board.length-1]=createCard();}while(!findSet());
              selected=[];setStatus('SET! 连击x'+combo);const b=parseInt(localStorage.getItem('best-set-card-v2')||'0');if(score>b)localStorage.setItem('best-set-card-v2',score);
              updateHud();draw();
            }else{combo=0;setStatus('不是SET');selected=[];draw();}
          }
          return;
        }
      }
    }

    function start(){if(isRunning)return;setup();isRunning=true;timerInterval=setInterval(tick,1000);setStatus('GO!');}
    function togglePause(){if(!isRunning)return;isPaused=!isPaused;setStatus(isPaused?'暂停':'继续');}
    function restart(){if(timerInterval)clearInterval(timerInterval);isRunning=false;setup();draw();setStatus('按"开始"');}
    function destroy(){canvas.removeEventListener('click',onClick);if(timerInterval)clearInterval(timerInterval);}
    return{mount,start,togglePause,restart,destroy};
  }
  global.GameArcade=global.GameArcade||{};global.GameArcade.createSetV2=createGame;
})(window);
