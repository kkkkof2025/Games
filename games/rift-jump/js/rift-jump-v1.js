/**
 * Rift Jump V1 - Classic Mode
 */
(function createRiftV1(global) {
  const COLORS = { bg:'#050510', platform:'#7c3aed', player:'#22d3ee', rift:'#a855f7', text:'#e2e8f0' };

  function createGame() {
    let canvas, ctx, w, h;
    let playerX, playerY, playerVX, playerVY, onGround;
    let platforms, rifts, score, gameOver, scrollY;
    let isRunning, isPaused, level;
    let setHud, setStatus, animId, lastTime;

    function mount(o){
      canvas=o.canvas; ctx=canvas.getContext('2d');
      setHud=o.setHud; setStatus=o.setStatus;
      canvas.width=960; canvas.height=540; w=960; h=540;
      setup();
      document.addEventListener('keydown', onKey);
      document.addEventListener('keyup', onKeyUp);
      setStatus('←→移动 空格跳跃 穿过裂隙收集能量');
    }

    function setup(){
      playerX=w/2; playerY=400; playerVX=0; playerVY=0; onGround=false;
      platforms=[]; rifts=[]; score=0; gameOver=false; scrollY=0; level=1;
      for(let i=0;i<8;i++)platforms.push({x:100+Math.random()*700,y:100+i*60,w:120+Math.random()*80});
      for(let i=0;i<5;i++)rifts.push({x:150+Math.random()*600,y:50+i*100});
      isRunning=false; isPaused=false;
      updateHud();
    }

    let keys={};

    function updateHud(){setHud({score,level:Math.floor(score/100)+1,state:isRunning?(isPaused?'暂停':'游戏中'):'空闲'});}

    function update(dt){
      if(!isRunning||isPaused||gameOver)return;
      const f=dt*0.06;
      if(keys['ArrowLeft']||keys['KeyA']) playerVX-=0.5*f;
      if(keys['ArrowRight']||keys['KeyD']) playerVX+=0.5*f;
      playerVX*=0.85;
      playerX+=playerVX*f;
      if(playerX<10){playerX=10;playerVX=0;}if(playerX>w-10){playerX=w-10;playerVX=0;}
      
      playerVY+=0.8*f;
      playerY+=playerVY*f;
      onGround=false;
      
      for(const p of platforms){
        if(playerY>p.y&&playerY<p.y+10&&playerVY>0&&playerX>p.x&&playerX<p.x+p.w){
          playerY=p.y; playerVY=0; onGround=true;
        }
      }

      // Rift collect
      for(let i=rifts.length-1;i>=0;i--){
        const r=rifts[i];
        if(Math.abs(playerX-r.x)<20&&Math.abs(playerY-r.y)<20){
          score+=50; rifts.splice(i,1);
          const newR={x:150+Math.random()*600,y:playerY-200};
          if(newR.y>50)rifts.push(newR);
        }
      }

      // Fall off
      if(playerY>h+50){gameOver=true;isRunning=false;const b=parseInt(localStorage.getItem('best-rift-jump-v1')||'0');if(score>b)localStorage.setItem('best-rift-jump-v1',score);setStatus('游戏结束！得分:'+Math.floor(score));updateHud();}
      else if(playerY<h/2){
        scrollY+=h/2-playerY; playerY=h/2;
        // Scroll platforms
        for(const p of platforms){p.y+=h/2-h/2;if(p.y>h+50){p.y=-50;p.x=100+Math.random()*700;}}
        for(const r of rifts){r.y+=h/2-h/2;}
        score+=1; updateHud();
      }
    }

    function draw(){
      ctx.fillStyle=COLORS.bg; ctx.fillRect(0,0,w,h);
      
      // Stars
      ctx.fillStyle='rgba(255,255,255,0.3)';
      for(let i=0;i<50;i++){ctx.beginPath();ctx.arc((i*137+50)%w,(i*97+30)%h,1,0,Math.PI*2);ctx.fill();}

      // Rifts
      for(const r of rifts){
        ctx.fillStyle=COLORS.rift; ctx.shadowColor=COLORS.rift; ctx.shadowBlur=15;
        ctx.beginPath(); ctx.ellipse(r.x,r.y,15,8,0,0,Math.PI*2); ctx.fill();
        ctx.shadowBlur=0;
      }

      // Platforms
      for(const p of platforms){
        ctx.fillStyle=COLORS.platform; ctx.beginPath(); ctx.roundRect(p.x,p.y,p.w,8,4); ctx.fill();
        ctx.fillStyle='#a78bfa'; ctx.fillRect(p.x,p.y+2,Math.min(30+score%70,p.w-10),4);
      }

      // Player
      ctx.fillStyle=COLORS.player; ctx.shadowColor=COLORS.player; ctx.shadowBlur=10;
      ctx.beginPath(); ctx.arc(playerX,playerY,8,0,Math.PI*2); ctx.fill();
      ctx.shadowBlur=0;

      ctx.fillStyle='#94a3b8'; ctx.font='14px "Barlow",sans-serif'; ctx.textAlign='center';
      ctx.fillText('穿过裂隙·得分:'+Math.floor(score), w/2, h-15);
    }

    function onKey(e){
      keys[e.code]=true;
      if((e.code==='Space'||e.code==='ArrowUp')&&onGround){playerVY=-12;onGround=false;e.preventDefault();}
    }
    function onKeyUp(e){keys[e.code]=false;}

    function loop(time){
      if(!lastTime)lastTime=time;const dt=Math.min(time-lastTime,50);lastTime=time;
      update(dt);draw();
      animId=requestAnimationFrame(loop);
    }

    function start(){if(isRunning)return;setup();isRunning=true;lastTime=0;if(!animId)animId=requestAnimationFrame(loop);setStatus('GO!');}
    function togglePause(){if(!isRunning)return;isPaused=!isPaused;setStatus(isPaused?'暂停':'继续');}
    function restart(){isRunning=false;setup();setStatus('按"开始"');}
    function destroy(){if(animId)cancelAnimationFrame(animId);animId=null;document.removeEventListener('keydown',onKey);document.removeEventListener('keyup',onKeyUp);}
    lastTime=0;if(!animId)animId=requestAnimationFrame(loop);
    return{mount,start,togglePause,restart,destroy};
  }
  global.GameArcade=global.GameArcade||{};global.GameArcade.createRiftV1=createGame;
})(window);
