/**
 * Swirl Dodge V1 - Single Swirl
 */
(function createSwirlV1(global) {
  const COLORS = { bg:'#0a0a1a', arm:'#ff00aa', armGlow:'#ff00aa40', player:'#00e5ff', text:'#e2e8f0' };

  function createGame() {
    let canvas, ctx, w, h;
    let angle, speed, radius, playerY, playerVY, score, gameOver;
    let isRunning, isPaused;
    let setHud, setStatus, animId, lastTime;

    function mount(o){
      canvas=o.canvas; ctx=canvas.getContext('2d');
      setHud=o.setHud; setStatus=o.setStatus;
      canvas.width=960; canvas.height=540; w=960; h=540;
      reset();
      document.addEventListener('keydown', onKey);
      setStatus('空格/点击跳跃，躲避旋转杆');
    }

    function reset(){
      angle=0; speed=2; radius=150; playerY=h/2; playerVY=0;
      score=0; gameOver=false; isRunning=false; isPaused=false;
      updateHud();
    }

    function updateHud(){setHud({score,level:Math.floor(score/10)+1,state:isRunning?(isPaused?'暂停':'游戏中'):'空闲'});}

    function update(dt){
      if(!isRunning||isPaused||gameOver) return;
      angle+=speed*dt*0.05;
      playerY+=playerVY; playerVY+=0.6;
      if(playerY<10){playerY=10;playerVY=0;}
      if(playerY>h-10){playerY=h-10;playerVY=0;}
      speed+=0.003;
      
      // Collision: arm endpoint hits player
      const ax = w/2 + Math.cos(angle)*radius;
      const ay = h/2 + Math.sin(angle)*radius;
      const dist = Math.hypot(ax-w/2, ay-playerY);
      if(dist<20){
        gameOver=true; isRunning=false;
        const b=parseInt(localStorage.getItem('best-swirl-dodge-v1')||'0');
        if(score>b)localStorage.setItem('best-swirl-dodge-v1',score);
        setStatus('游戏结束！得分：'+Math.floor(score));
        updateHud();
      }
      
      score+=0.1;
      updateHud();
    }

    function draw(){
      ctx.fillStyle=COLORS.bg; ctx.fillRect(0,0,w,h);
      
      // Circular track
      ctx.strokeStyle='rgba(255,255,255,0.05)'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.arc(w/2, h/2, radius, 0, Math.PI*2); ctx.stroke();
      
      // Swirl arm
      const ax = w/2 + Math.cos(angle)*radius;
      const ay = h/2 + Math.sin(angle)*radius;
      
      // Glow
      ctx.strokeStyle=COLORS.armGlow; ctx.lineWidth=8;
      ctx.beginPath(); ctx.moveTo(w/2, h/2); ctx.lineTo(ax, ay); ctx.stroke();
      
      ctx.strokeStyle=COLORS.arm; ctx.lineWidth=3;
      ctx.beginPath(); ctx.moveTo(w/2, h/2); ctx.lineTo(ax, ay); ctx.stroke();
      
      // End ball
      ctx.fillStyle=COLORS.arm; ctx.shadowColor=COLORS.arm; ctx.shadowBlur=15;
      ctx.beginPath(); ctx.arc(ax, ay, 8, 0, Math.PI*2); ctx.fill();
      ctx.shadowBlur=0;
      
      // Player
      ctx.fillStyle=COLORS.player; ctx.shadowColor=COLORS.player; ctx.shadowBlur=10;
      ctx.beginPath(); ctx.arc(w/2, playerY, 10, 0, Math.PI*2); ctx.fill();
      ctx.shadowBlur=0;
      
      // Score
      ctx.fillStyle='#94a3b8'; ctx.font='14px "Barlow",sans-serif'; ctx.textAlign='center';
      ctx.fillText('得分: '+Math.floor(score)+'  速度: '+(speed*10).toFixed(0), w/2, h-20);
      
      if(gameOver){
        ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(0,0,w,h);
        ctx.fillStyle='#ff00aa'; ctx.font='bold 36px "Chakra Petch",sans-serif'; ctx.textAlign='center';
        ctx.fillText('游戏结束', w/2, h/2);
        ctx.fillStyle='#94a3b8'; ctx.font='18px "Barlow",sans-serif';
        ctx.fillText('得分: '+Math.floor(score), w/2, h/2+40);
      }
    }

    function loop(time){
      if(!lastTime)lastTime=time;
      const dt=time-lastTime; lastTime=time;
      if(dt<100){update(dt);draw();}
      animId=requestAnimationFrame(loop);
    }

    function onKey(e){
      if(e.code==='Space'||e.code==='ArrowUp'){
        e.preventDefault();
        if(!isRunning||isPaused||gameOver) return;
        playerVY=-10;
      }
    }

    function start(){if(isRunning)return;reset();isRunning=true;lastTime=0;setStatus('躲开旋转的杆子！');if(!animId)animId=requestAnimationFrame(loop);}
    function togglePause(){if(!isRunning)return;isPaused=!isPaused;setStatus(isPaused?'已暂停':'游戏中');}
    function restart(){isRunning=false;reset();setStatus('按"开始"开始');}
    function destroy(){if(animId)cancelAnimationFrame(animId);animId=null;document.removeEventListener('keydown',onKey);}

    // Start rendering immediately
    lastTime=0; if(!animId)animId=requestAnimationFrame(loop);

    return{mount,start,togglePause,restart,destroy};
  }
  global.GameArcade=global.GameArcade||{};global.GameArcade.createSwirlV1=createGame;
})(window);
