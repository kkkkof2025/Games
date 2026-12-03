(function(global){
  'use strict';
  function createNumberMemoryV1(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var score,level,lives,currentNumber,phase,timer,gameOver;
    var input='';
    var displayTime=2000;

    function reset(){
      score=0;level=1;lives=3;currentNumber='';phase='show';timer=0;gameOver=false;input='';
      generateNumber();
      updateHud();draw();
    }

    function generateNumber(){
      currentNumber='';
      var len=2+level;
      for(var i=0;i<len;i++)currentNumber+=Math.floor(Math.random()*10);
      phase='show';timer=displayTime-level*100;
    }

    function updateHud(){setHud({score:score,lives:lives,level:level,state:phase==='show'?'记忆中...':'输入'});}

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*0.7);
      grad.addColorStop(0,'#0f172a');grad.addColorStop(1,'#050d18');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);

      if(phase==='show'){
        ctx.fillStyle='#a78bfa';ctx.font='bold 80px "Chakra Petch"';ctx.textAlign='center';
        ctx.fillText(currentNumber,W/2,H/2);
        ctx.fillStyle='#9db9c9';ctx.font='18px "Barlow"';
        ctx.fillText('记住这个数字！',W/2,H/2+60);
      }else{
        ctx.fillStyle='rgba(167,139,250,0.1)';ctx.fillRect(W/2-150,H/2-30,300,60);
        ctx.strokeStyle='#a78bfa';ctx.lineWidth=2;ctx.strokeRect(W/2-150,H/2-30,300,60);
        ctx.fillStyle='#a78bfa';ctx.font='bold 40px "Chakra Petch"';ctx.textAlign='center';
        ctx.fillText(input||'?',W/2,H/2+10);
        ctx.fillStyle='#9db9c9';ctx.font='18px "Barlow"';
        ctx.fillText('输入数字后按回车确认',W/2,H/2+70);
      }

      ctx.fillStyle='#e6f5ff';ctx.font='bold 20px "Barlow"';ctx.textAlign='left';
      ctx.fillText('得分:'+score+'  关卡:'+level+'  生命:'+lives,20,30);
      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(15,23,42,0.85)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#a78bfa';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('游戏结束',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';
      ctx.fillText('最终关卡: '+level,W/2,H/2+30);
      var b=parseInt(localStorage.getItem('best-number-memory')||'0',10);
      if(level>b){localStorage.setItem('best-number-memory',String(level));ctx.fillStyle='#3ee58c';ctx.fillText('🏆 新纪录！',W/2,H/2+65);}
    }

    function onKey(e){
      if(!running||paused||gameOver)return;
      if(phase!=='input')return;
      if(e.key==='Enter'){
        if(input===currentNumber){score+=level*10;level++;generateNumber();}
        else{lives--;if(lives<=0){gameOver=true;var b=parseInt(localStorage.getItem('best-number-memory')||'0',10);if(level>b)localStorage.setItem('best-number-memory',String(level));}}
        input='';
      }
      else if(e.key==='Backspace'){input=input.slice(0,-1);}
      else if(e.key.length===1&&/[0-9]/.test(e.key)){input+=e.key;}
    }

    function tick(){
      if(!running||paused)return;
      if(phase==='show'){
        timer-=16;
        if(timer<=0){phase='input';updateHud();}
      }
      draw();
      animFrame=requestAnimationFrame(tick);
    }

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');reset();window.addEventListener('keydown',onKey);},
      start:function(){if(gameOver)return;running=true;paused=false;setStatus('记住数字！');setControls({startDisabled:true,pauseDisabled:false});tick();},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused)tick();setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);window.removeEventListener('keydown',onKey);running=false;}
    };
  }
  global.NumberMemoryArcade=global.NumberMemoryArcade||{};
  global.NumberMemoryArcade.createNumberMemoryV1=createNumberMemoryV1;
})(window);