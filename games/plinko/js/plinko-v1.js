(function(global){
  'use strict';
  function createPlinkoV1(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var pegs=[],balls=[],score,ballsLeft,gameOver;
    var zones=[1,2,5,10,25,10,5,2,1];
    var zoneColors=['#3ee58c','#22c55e','#fbbf24','#ff6b6b','#ff00aa','#ff6b6b','#fbbf24','#22c55e','#3ee58c'];
    var GRAVITY=0.15,BOUNCE=0.7,PEG_R=6;
    var resultTimer=0,lastResult=0;

    function init(){
      W=canvas.width;H=canvas.height;
      // Create peg grid
      pegs=[];
      var rows=10,cols=9;
      var startX=120,endX=W-120;
      var startY=80,endY=H-100;
      for(var r=0;r<rows;r++){
        var c=r%2===0?cols:cols-1;
        var rowW=endX-startX;
        for(var i=0;i<c;i++){
          var x=startX+rowW*(i/(c-1));
          if(r%2===1) x+=rowW/(c-1)/2;
          var y=startY+(endY-startY)*(r/(rows-1));
          pegs.push({x:x,y:y});
        }
      }
    }

    function reset(){
      score=0;ballsLeft=10;gameOver=false;balls=[];resultTimer=0;lastResult=0;
      updateHud();draw();
    }

    function updateHud(){
      setHud({score:score,lives:ballsLeft,level:1,state:gameOver?'游戏结束':'进行中'});
    }

    function dropBall(mx){
      if(ballsLeft<=0||gameOver)return;
      ballsLeft--;
      var bx=mx||W/2+(Math.random()-0.5)*60;
      balls.push({x:bx,y:20,vx:(Math.random()-0.5)*2,vy:0,r:8,active:true});
      updateHud();
    }

    function updateBalls(){
      for(var i=balls.length-1;i>=0;i--){
        var b=balls[i];
        if(!b.active)continue;
        b.vy+=GRAVITY;
        b.x+=b.vx;
        b.y+=b.vy;
        // Peg collision
        for(var j=0;j<pegs.length;j++){
          var p=pegs[j];
          var dx=b.x-p.x,dy=b.y-p.y;
          var dist=Math.sqrt(dx*dx+dy*dy);
          if(dist<b.r+PEG_R){
            var nx=dx/dist,ny=dy/dist;
            b.x=p.x+nx*(b.r+PEG_R);
            b.y=p.y+ny*(b.r+PEG_R);
            var dot=b.vx*nx+b.vy*ny;
            b.vx-=2*dot*nx;b.vy-=2*dot*ny;
            b.vx*=BOUNCE;b.vy*=BOUNCE;
            b.vx+=(Math.random()-0.5)*1.5;
          }
        }
        // Walls
        if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)*BOUNCE;}
        if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx)*BOUNCE;}
        // Bottom zones
        if(b.y>H-60){
          var zoneW=W/zones.length;
          var zi=Math.min(zones.length-1,Math.max(0,Math.floor(b.x/zoneW)));
          var pts=zones[zi];
          score+=pts;
          lastResult=pts;
          resultTimer=60;
          b.active=false;
          if(ballsLeft<=0&&balls.filter(function(x){return x.active;}).length===0){
            gameOver=true;
            setStatus('游戏结束！得分: '+score);
            setControls({startDisabled:true,pauseDisabled:true});
            var best=parseInt(localStorage.getItem('best-plinko')||'0',10);
            if(score>best)localStorage.setItem('best-plinko',String(score));
          }
          updateHud();
        }
        // Remove off-screen
        if(b.y>H+50)b.active=false;
      }
      // Clean inactive
      balls=balls.filter(function(b){return b.active||b.y<H+50;});
    }

    function draw(){
      ctx.clearRect(0,0,W,H);
      // BG
      var grad=ctx.createLinearGradient(0,0,0,H);
      grad.addColorStop(0,'#0a1628');grad.addColorStop(1,'#050d18');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);

      // Zones
      var zoneW=W/zones.length;
      for(var i=0;i<zones.length;i++){
        ctx.fillStyle=zoneColors[i]+'33';
        ctx.fillRect(i*zoneW,H-60,zoneW,60);
        ctx.strokeStyle=zoneColors[i];ctx.lineWidth=1;
        ctx.strokeRect(i*zoneW,H-60,zoneW,60);
        ctx.fillStyle=zoneColors[i];
        ctx.font='bold 20px "Chakra Petch"';ctx.textAlign='center';
        ctx.fillText(zones[i]+'x',i*zoneW+zoneW/2,H-30);
      }

      // Pegs
      for(var j=0;j<pegs.length;j++){
        ctx.beginPath();ctx.arc(pegs[j].x,pegs[j].y,PEG_R,0,Math.PI*2);
        ctx.fillStyle='#4a90d9';ctx.fill();
        ctx.strokeStyle='#6ab0f9';ctx.lineWidth=1;ctx.stroke();
      }

      // Balls
      for(var k=0;k<balls.length;k++){
        var b=balls[k];
        ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);
        ctx.fillStyle='#ffc857';ctx.fill();
        ctx.strokeStyle='#ffa726';ctx.lineWidth=2;ctx.stroke();
        // Glow
        ctx.beginPath();ctx.arc(b.x,b.y,b.r+4,0,Math.PI*2);
        ctx.strokeStyle='rgba(255,200,87,0.3)';ctx.lineWidth=2;ctx.stroke();
      }

      // Score
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';ctx.textAlign='left';
      ctx.fillText('得分: '+score,20,40);

      if(resultTimer>0){
        ctx.fillStyle='#ffc857';ctx.font='bold 32px "Chakra Petch"';ctx.textAlign='center';
        ctx.fillText('+'+lastResult,W/2,H/2);
        resultTimer--;
      }

      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(10,22,40,0.8)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#ffc857';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('游戏结束',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';
      ctx.fillText('最终得分: '+score,W/2,H/2+30);
      var best=parseInt(localStorage.getItem('best-plinko')||'0',10);
      if(score>best){ctx.fillStyle='#3ee58c';ctx.fillText('🏆 新纪录！',W/2,H/2+65);}
      else if(best>0){ctx.fillStyle='#9db9c9';ctx.fillText('最佳: '+best,W/2,H/2+65);}
    }

    function onClick(e){
      if(!running||paused||gameOver)return;
      var rect=canvas.getBoundingClientRect();
      var sx=W/rect.width;
      var mx=(e.clientX-rect.left)*sx;
      dropBall(mx);
    }

    function tick(){
      if(!running||paused)return;
      updateBalls();draw();
      animFrame=requestAnimationFrame(tick);
    }

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');init();reset();canvas.addEventListener('click',onClick);},
      start:function(){if(gameOver)return;running=true;paused=false;setStatus('点击顶部释放弹珠！');setControls({startDisabled:true,pauseDisabled:false});tick();},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused)tick();setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});setStatus(paused?'已暂停':'进行中');},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);canvas.removeEventListener('click',onClick);running=false;}
    };
  }
  global.PlinkoArcade=global.PlinkoArcade||{};
  global.PlinkoArcade.createPlinkoV1=createPlinkoV1;
})(window);
