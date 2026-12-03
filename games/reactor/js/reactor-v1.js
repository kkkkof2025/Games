(function(global){
  'use strict';
  function createReactorV1(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var score,lives,orbs,spawnTimer,gameOver;
    var colors=['#ff6b6b','#fbbf24','#3ee58c','#00e5ff','#a78bfa','#ff6baa'];

    function reset(){
      score=0;lives=5;orbs=[];spawnTimer=0;gameOver=false;
      updateHud();draw();
    }

    function updateHud(){setHud({score:score,lives:lives,level:1,state:gameOver?'游戏结束':'进行中'});}

    function spawnOrb(){
      orbs.push({
        x:100+Math.random()*(W-200),y:100+Math.random()*(H-250),
        r:20+Math.random()*20,lifetime:3000+Math.random()*2000,
        age:0,color:colors[Math.floor(Math.random()*colors.length)]
      });
    }

    function updateOrbs(dt){
      spawnTimer+=dt;
      if(spawnTimer>0.8){spawnOrb();spawnTimer=0;}
      for(var i=orbs.length-1;i>=0;i--){
        orbs[i].age+=dt*1000;
        if(orbs[i].age>=orbs[i].lifetime){orbs.splice(i,1);lives--;if(lives<=0){gameOver=true;var b=parseInt(localStorage.getItem('best-reactor')||'0',10);if(score>b)localStorage.setItem('best-reactor',String(score));}}
      }
    }

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*0.7);
      grad.addColorStop(0,'#1a0a2e');grad.addColorStop(1,'#0a0518');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);

      for(var i=0;i<orbs.length;i++){
        var o=orbs[i];
        var progress=o.age/o.lifetime;
        // Outer ring (countdown)
        ctx.beginPath();ctx.arc(o.x,o.y,o.r+10,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-progress));
        ctx.strokeStyle=o.color;ctx.lineWidth=3;ctx.stroke();
        // Core
        ctx.beginPath();ctx.arc(o.x,o.y,o.r*(1-progress*0.3),0,Math.PI*2);
        ctx.fillStyle=o.color;ctx.fill();
        // Glow
        ctx.beginPath();ctx.arc(o.x,o.y,o.r+5,0,Math.PI*2);
        ctx.fillStyle=o.color+'33';ctx.fill();
      }

      ctx.fillStyle='#e6f5ff';ctx.font='bold 20px "Barlow"';ctx.textAlign='left';
      ctx.fillText('得分:'+score+'  生命:'+lives,20,30);
      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(26,10,46,0.85)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#00e5ff';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('游戏结束',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';
      ctx.fillText('最终得分: '+score,W/2,H/2+30);
      var b=parseInt(localStorage.getItem('best-reactor')||'0',10);
      if(score>b){ctx.fillStyle='#3ee58c';ctx.fillText('🏆 新纪录！',W/2,H/2+65);}
    }

    function onClick(e){
      if(!running||paused||gameOver)return;
      var rect=canvas.getBoundingClientRect();
      var sx=W/rect.width,sy=H/rect.height;
      var mx=(e.clientX-rect.left)*sx,my=(e.clientY-rect.top)*sy;
      for(var i=orbs.length-1;i>=0;i--){
        var o=orbs[i];
        var dx=mx-o.x,dy=my-o.y;
        if(Math.sqrt(dx*dx+dy*dy)<o.r){score+=Math.floor(10*(1-o.age/o.lifetime)*10);orbs.splice(i,1);break;}
      }
    }

    function tick(ts){
      if(!running||paused)return;
      var dt=1/60;
      updateOrbs(dt);draw();
      animFrame=requestAnimationFrame(tick);
    }

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');reset();canvas.addEventListener('click',onClick);},
      start:function(){if(gameOver)return;running=true;paused=false;setStatus('点击能量球！');setControls({startDisabled:true,pauseDisabled:false});tick();},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused)tick();setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);canvas.removeEventListener('click',onClick);running=false;}
    };
  }
  global.ReactorArcade=global.ReactorArcade||{};
  global.ReactorArcade.createReactorV1=createReactorV1;
})(window);