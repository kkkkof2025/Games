/**
 * Rift Jump V2 - Speed Mode
 */
(function createRiftV2(global) {
  const COLORS = { bg:'#050510', platform:'#dc2626', player:'#fbbf24', rift:'#ef4444', text:'#e2e8f0' };

  function createGame() {
    let canvas, ctx, w, h;
    let playerX, playerY, playerVX, playerVY, onGround;
    let platforms, rifts, score, gameOver, speed, scrollY;
    let isRunning, isPaused, level;
    let setHud, setStatus, animId, lastTime;
    let keys={};

    function mount(o){
      canvas=o.canvas;ctx=canvas.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;
      canvas.width=960;canvas.height=540;w=960;h=540;
      setup();document.addEventListener('keydown',onKey);document.addEventListener('keyup',e=>keys[e.code]=false);
      setStatus('速度越来越快！←→移动 空格跳跃');
    }

    function setup(){
      playerX=w/2;playerY=400;playerVX=0;playerVY=0;onGround=false;
      platforms=[];rifts=[];score=0;gameOver=false;scrollY=0;speed=2;level=1;
      for(let i=0;i<10;i++)platforms.push({x:Math.random()*800,y:100+i*50,w:80+Math.random()*100});
      for(let i=0;i<5;i++)rifts.push({x:Math.random()*800,y:50+i*80});
      isRunning=false;isPaused=false;updateHud();
    }

    function updateHud(){setHud({score,level:Math.floor(score/50)+1,state:isRunning?(isPaused?'暂停':speed.toFixed(1)+'x'):'空闲'});}

    function update(dt){
      if(!isRunning||isPaused||gameOver)return;
      const f=dt*0.05;
      if(keys['ArrowLeft']||keys['KeyA'])playerVX-=0.8*f;
      if(keys['ArrowRight']||keys['KeyD'])playerVX+=0.8*f;
      playerVX*=0.8;playerX+=playerVX*f;
      if(playerX<10){playerX=10;playerVX=0;}if(playerX>w-10){playerX=w-10;playerVX=0;}
      playerVY+=0.8*f;playerY+=playerVY*f;onGround=false;
      for(const p of platforms){if(playerY>p.y&&playerY<p.y+8&&playerVY>0&&playerX>p.x&&playerX<p.x+p.w){playerY=p.y;playerVY=0;onGround=true;}}

      // Scroll faster
      scrollY+=speed*f;speed+=0.002;
      for(const p of platforms){p.y+=speed*f;if(p.y>h+50){p.y=-50;p.x=Math.random()*800;p.w=80+Math.random()*100;}}
      for(const r of rifts){r.y+=speed*f;if(r.y>h+50){r.y=-50;r.x=Math.random()*800;score+=30;}}

      for(let i=rifts.length-1;i>=0;i--){
        const r=rifts[i];
        if(Math.abs(playerX-r.x)<20&&Math.abs(playerY-r.y)<20){score+=30;rifts.splice(i,1);const b=parseInt(localStorage.getItem('best-rift-jump-v2')||'0');if(score>b)localStorage.setItem('best-rift-jump-v2',score);setStatus('+30!');updateHud();}
      }

      if(playerY>h+50){gameOver=true;isRunning=false;const b=parseInt(localStorage.getItem('best-rift-jump-v2')||'0');if(score>b)localStorage.setItem('best-rift-jump-v2',score);setStatus('结束！得分:'+Math.floor(score));updateHud();}
    }

    function draw(){
      ctx.fillStyle=COLORS.bg;ctx.fillRect(0,0,w,h);
      ctx.fillStyle='rgba(255,255,255,0.15)';for(let i=0;i=30;i++)if(i<30){ctx.beginPath();ctx.arc((i*157+70)%w,(i*107+40)%h,0.5,0,Math.PI*2);ctx.fill();}
      for(const r of rifts){ctx.fillStyle=COLORS.rift;ctx.shadowColor=COLORS.rift;ctx.shadowBlur=12;ctx.beginPath();ctx.ellipse(r.x,r.y,12,6,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
      for(const p of platforms){ctx.fillStyle=COLORS.platform;ctx.beginPath();ctx.roundRect(p.x,p.y,p.w,6,4);ctx.fill();}
      ctx.fillStyle=COLORS.player;ctx.shadowColor=COLORS.player;ctx.shadowBlur=10;ctx.beginPath();ctx.arc(playerX,playerY,7,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      ctx.fillStyle='#94a3b8';ctx.font='13px "Barlow",sans-serif';ctx.textAlign='center';ctx.fillText('得分:'+Math.floor(score)+'  '+speed.toFixed(1)+'x',w/2,h-15);
      if(gameOver){ctx.fillStyle='rgba(0,0,0,0.6)';ctx.fillRect(0,0,w,h);ctx.fillStyle='#fbbf24';ctx.font='bold 36px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText('游戏结束',w/2,h/2);ctx.fillStyle='#94a3b8';ctx.font='18px "Barlow",sans-serif';ctx.fillText('得分:'+Math.floor(score),w/2,h/2+40);}
    }

    function onKey(e){
      keys[e.code]=true;
      if((e.code==='Space'||e.code==='ArrowUp')&&onGround){playerVY=-12;onGround=false;e.preventDefault();}
    }

    function loop(time){if(!lastTime)lastTime=time;const dt=Math.min(time-lastTime,50);lastTime=time;update(dt);draw();animId=requestAnimationFrame(loop);}
    function start(){if(isRunning)return;setup();isRunning=true;lastTime=0;if(!animId)animId=requestAnimationFrame(loop);setStatus('GO!');}
    function togglePause(){if(!isRunning)return;isPaused=!isPaused;setStatus(isPaused?'暂停':'继续');}
    function restart(){isRunning=false;setup();setStatus('按"开始"');}
    function destroy(){if(animId)cancelAnimationFrame(animId);animId=null;document.removeEventListener('keydown',onKey);document.removeEventListener('keyup',()=>{});}
    lastTime=0;if(!animId)animId=requestAnimationFrame(loop);
    return{mount,start,togglePause,restart,destroy};
  }
  global.GameArcade=global.GameArcade||{};global.GameArcade.createRiftV2=createGame;
})(window);
