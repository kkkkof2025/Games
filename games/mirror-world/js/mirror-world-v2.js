(function(global){
  'use strict';
  function createMirrorWorldV2(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var score,level,player,mirrorPlayer,goal,obstacles,warpZone,gameOver;

    function reset(){
      score=0;level=1;gameOver=false;
      newLevel();
      updateHud();draw();
    }

    function newLevel(){
      player={x:80,y:H/2,r:12,vx:0,vy:0};
      mirrorPlayer={x:W-80,y:H/2,r:12,vx:0,vy:0};
      goal={x:W/2,y:80,r:20};
      obstacles=[];
      for(var i=0;i<4+level;i++)obstacles.push({x:100+Math.random()*(W-200),y:80+Math.random()*(H-160),w:50+Math.random()*30,h:20+Math.random()*20});
      // Warp zone - where mirror behavior changes
      warpZone={x:W/2-60,y:H/2-60,w:120,h:120};
    }

    function updateHud(){setHud({score:score,lives:3,level:level,state:gameOver?'完成':'非对称'});}

    function inWarp(x,y){
      return x>warpZone.x&&x<warpZone.x+warpZone.w&&y>warpZone.y&&y<warpZone.y+warpZone.h;
    }

    function updatePlayer(){
      player.x+=player.vx;player.y+=player.vy;
      // Check if mirror is in warp zone - reverse controls
      var mirrorInWarp=inWarp(mirrorPlayer.x,mirrorPlayer.y);
      if(mirrorInWarp){
        mirrorPlayer.x+=player.vx;mirrorPlayer.y-=player.vy; // Different!
      }else{
        mirrorPlayer.x-=player.vx;mirrorPlayer.y+=player.vy;
      }
      player.vx*=0.9;player.vy*=0.9;
      player.x=Math.max(player.r,Math.min(W-player.r,player.x));
      player.y=Math.max(player.r,Math.min(H-player.r,player.y));
      mirrorPlayer.x=Math.max(mirrorPlayer.r,Math.min(W-mirrorPlayer.r,mirrorPlayer.x));
      mirrorPlayer.y=Math.max(mirrorPlayer.r,Math.min(H-mirrorPlayer.r,mirrorPlayer.y));
      if(Math.sqrt((player.x-goal.x)*(player.x-goal.x)+(player.y-goal.y)*(player.y-goal.y))<player.r+goal.r){
        score+=level*15;level++;
        if(level>10){gameOver=true;var b=parseInt(localStorage.getItem('best-mirror-world')||'0',10);if(score>b)localStorage.setItem('best-mirror-world',String(score));}
        else{newLevel();}
      }
    }

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createLinearGradient(0,0,W,0);
      grad.addColorStop(0,'#1a0a1e');grad.addColorStop(0.5,'#1a1a3a');grad.addColorStop(1,'#1a0a1e');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);

      // Warp zone
      ctx.fillStyle='rgba(167,139,250,0.15)';ctx.fillRect(warpZone.x,warpZone.y,warpZone.w,warpZone.h);
      ctx.strokeStyle='#a78bfa';ctx.setLineDash([3,3]);ctx.strokeRect(warpZone.x,warpZone.y,warpZone.w,warpZone.h);ctx.setLineDash([]);
      ctx.fillStyle='#a78bfa';ctx.font='12px "Barlow"';ctx.textAlign='center';
      ctx.fillText('扭曲区',warpZone.x+warpZone.w/2,warpZone.y+warpZone.h/2+4);

      ctx.beginPath();ctx.arc(goal.x,goal.y,goal.r,0,Math.PI*2);
      ctx.fillStyle='#3ee58c33';ctx.fill();ctx.strokeStyle='#3ee58c';ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle='#1a3a5a';for(var i=0;i<obstacles.length;i++)ctx.fillRect(obstacles[i].x,obstacles[i].y,obstacles[i].w,obstacles[i].h);
      ctx.beginPath();ctx.arc(player.x,player.y,player.r,0,Math.PI*2);ctx.fillStyle='#38bdf8';ctx.fill();
      ctx.beginPath();ctx.arc(mirrorPlayer.x,mirrorPlayer.y,mirrorPlayer.r,0,Math.PI*2);ctx.fillStyle='#ff6baa';ctx.fill();

      ctx.fillStyle='#e6f5ff';ctx.font='bold 20px "Barlow"';ctx.textAlign='left';
      ctx.fillText('得分:'+score+'  关卡:'+level,20,30);
      ctx.fillStyle='#a78bfa';ctx.font='14px "Barlow"';
      ctx.fillText('扭曲区内镜像行为改变！',20,50);
      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(26,10,30,0.85)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#a78bfa';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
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
      start:function(){if(gameOver)return;running=true;paused=false;setStatus('非对称镜像！');setControls({startDisabled:true,pauseDisabled:false});tick();},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused)tick();setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);window.removeEventListener('keydown',onKey);running=false;}
    };
  }
  global.MirrorWorldArcade=global.MirrorWorldArcade||{};
  global.MirrorWorldArcade.createMirrorWorldV2=createMirrorWorldV2;
})(window);