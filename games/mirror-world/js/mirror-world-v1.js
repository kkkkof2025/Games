(function(global){
  'use strict';
  function createMirrorWorldV1(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var score,level,player,mirrorPlayer,goal,obstacles,gameOver;

    function reset(){
      score=0;level=1;gameOver=false;
      newLevel();
      updateHud();draw();
    }

    function newLevel(){
      player={x:80,y:H/2,r:12,vx:0,vy:0};
      mirrorPlayer={x:W-80,y:H/2,r:12,vx:0,vy:0};
      goal={x:W/2,y:H/2-150,r:20};
      obstacles=[];
      for(var i=0;i<3+level;i++){
        obstacles.push({x:150+Math.random()*(W-300),y:100+Math.random()*(H-200),w:60,h:20});
      }
    }

    function updateHud(){setHud({score:score,lives:3,level:level,state:gameOver?'完成':'对称'});}

    function updatePlayer(){
      player.x+=player.vx;player.y+=player.vy;
      mirrorPlayer.x-=player.vx;mirrorPlayer.y+=player.vy;
      player.vx*=0.9;player.vy*=0.9;
      // Boundaries
      player.x=Math.max(player.r,Math.min(W-player.r,player.x));
      player.y=Math.max(player.r,Math.min(H-player.r,player.y));
      mirrorPlayer.x=Math.max(mirrorPlayer.r,Math.min(W-mirrorPlayer.r,mirrorPlayer.x));
      mirrorPlayer.y=Math.max(mirrorPlayer.r,Math.min(H-mirrorPlayer.r,mirrorPlayer.y));
      // Goal check
      if(Math.sqrt((player.x-goal.x)*(player.x-goal.x)+(player.y-goal.y)*(player.y-goal.y))<player.r+goal.r){
        score+=level*10;level++;
        if(level>8){gameOver=true;var b=parseInt(localStorage.getItem('best-mirror-world')||'0',10);if(score>b)localStorage.setItem('best-mirror-world',String(score));}
        else{newLevel();}
      }
    }

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createLinearGradient(0,0,W,0);
      grad.addColorStop(0,'#0a0a1a');grad.addColorStop(0.5,'#0a1a2a');grad.addColorStop(1,'#0a0a1a');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
      // Center line
      ctx.strokeStyle='rgba(56,189,248,0.3)';ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(W/2,0);ctx.lineTo(W/2,H);ctx.stroke();ctx.setLineDash([]);

      // Goal
      ctx.beginPath();ctx.arc(goal.x,goal.y,goal.r,0,Math.PI*2);
      ctx.fillStyle='#3ee58c33';ctx.fill();ctx.strokeStyle='#3ee58c';ctx.lineWidth=2;ctx.stroke();

      // Obstacles
      ctx.fillStyle='#1a3a5a';for(var i=0;i<obstacles.length;i++){ctx.fillRect(obstacles[i].x,obstacles[i].y,obstacles[i].w,obstacles[i].h);}

      // Player
      ctx.beginPath();ctx.arc(player.x,player.y,player.r,0,Math.PI*2);
      ctx.fillStyle='#38bdf8';ctx.fill();
      // Mirror
      ctx.beginPath();ctx.arc(mirrorPlayer.x,mirrorPlayer.y,mirrorPlayer.r,0,Math.PI*2);
      ctx.fillStyle='#a78bfa';ctx.fill();

      ctx.fillStyle='#e6f5ff';ctx.font='bold 20px "Barlow"';ctx.textAlign='left';
      ctx.fillText('得分:'+score+'  关卡:'+level,20,30);
      ctx.fillStyle='#9db9c9';ctx.font='14px "Barlow"';
      ctx.fillText('方向键移动，镜像同步',20,50);
      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(10,10,26,0.85)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#38bdf8';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('全部完成！',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';
      ctx.fillText('最终得分: '+score,W/2,H/2+30);
    }

    function onKey(e){
      if(!running||paused||gameOver)return;
      var spd=3;
      if(e.key==='ArrowLeft')player.vx=-spd;
      else if(e.key==='ArrowRight')player.vx=spd;
      else if(e.key==='ArrowUp')player.vy=-spd;
      else if(e.key==='ArrowDown')player.vy=spd;
    }

    function tick(){
      if(!running||paused)return;
      updatePlayer();draw();
      animFrame=requestAnimationFrame(tick);
    }

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');reset();window.addEventListener('keydown',onKey);},
      start:function(){if(gameOver)return;running=true;paused=false;setStatus('镜像同步！');setControls({startDisabled:true,pauseDisabled:false});tick();},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused)tick();setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);window.removeEventListener('keydown',onKey);running=false;}
    };
  }
  global.MirrorWorldArcade=global.MirrorWorldArcade||{};
  global.MirrorWorldArcade.createMirrorWorldV1=createMirrorWorldV1;
})(window);