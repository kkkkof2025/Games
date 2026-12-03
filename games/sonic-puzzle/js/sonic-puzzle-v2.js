(function(global){
  'use strict';
  function createSonicPuzzleV2(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var score,level,lives,targetFreqs,playerFreq,gameOver,phase;

    function reset(){
      score=0;level=1;lives=3;gameOver=false;phase='mix';
      newPuzzle();
      updateHud();draw();
    }

    function newPuzzle(){
      targetFreqs=[];
      for(var i=0;i<3;i++)targetFreqs.push(100+Math.floor(Math.random()*4)*100);
      playerFreq=300;
    }

    function updateHud(){setHud({score:score,lives:lives,level:level,state:'识别混音'});}

    function drawWave(freq,y,col,alpha){
      ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=2;ctx.globalAlpha=alpha||1;
      for(var x=0;x<W;x+=2){var amp=25*Math.sin(x*freq*0.0001);ctx.lineTo(x,y+amp);}
      ctx.stroke();ctx.globalAlpha=1;
    }

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createLinearGradient(0,0,0,H);
      grad.addColorStop(0,'#0a0a2e');grad.addColorStop(1,'#050510');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);

      // Mixed wave
      ctx.fillStyle='#9db9c9';ctx.font='16px "Barlow"';ctx.textAlign='left';
      ctx.fillText('混合波形',20,H/2-60);
      for(var i=0;i<targetFreqs.length;i++){
        drawWave(targetFreqs[i],H/2-40,'#3cd0ff',0.5);
      }
      // Resultant
      ctx.beginPath();ctx.strokeStyle='#3cd0ff';ctx.lineWidth=3;
      for(var x=0;x<W;x+=2){
        var amp=0;
        for(var j=0;j<targetFreqs.length;j++)amp+=25*Math.sin(x*targetFreqs[j]*0.0001);
        amp/=targetFreqs.length;
        ctx.lineTo(x,H/2-40+amp);
      }
      ctx.stroke();

      ctx.fillText('你的选择: '+playerFreq+'Hz',20,H/2+60);
      drawWave(playerFreq,H/2+80,'#ff6baa');

      ctx.fillStyle='#e6f5ff';ctx.font='bold 20px "Barlow"';
      ctx.fillText('得分:'+score+'  关卡:'+level+'  生命:'+lives,20,30);
      ctx.fillText('← → 调整  Enter确认  找出主要频率',20,55);

      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(10,10,46,0.85)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#3cd0ff';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('游戏结束',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';
      ctx.fillText('最终得分: '+score,W/2,H/2+30);
    }

    function onKey(e){
      if(!running||paused||gameOver)return;
      if(e.key==='ArrowLeft')playerFreq=Math.max(50,playerFreq-50);
      else if(e.key==='ArrowRight')playerFreq=Math.min(500,playerFreq+50);
      else if(e.key==='Enter'){
        var found=false;
        for(var i=0;i<targetFreqs.length;i++){
          if(Math.abs(targetFreqs[i]-playerFreq)<=25){found=true;break;}
        }
        if(found){score+=30+level*10;level++;newPuzzle();}
        else{lives--;if(lives<=0){gameOver=true;var b=parseInt(localStorage.getItem('best-sonic-puzzle')||'0',10);if(score>b)localStorage.setItem('best-sonic-puzzle',String(score));}}
      }
    }

    function tick(){
      if(!running||paused)return;
      draw();
      animFrame=requestAnimationFrame(tick);
    }

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');reset();window.addEventListener('keydown',onKey);},
      start:function(){if(gameOver)return;running=true;paused=false;setStatus('识别混音中的频率！');setControls({startDisabled:true,pauseDisabled:false});tick();},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused)tick();setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);window.removeEventListener('keydown',onKey);running=false;}
    };
  }
  global.SonicPuzzleArcade=global.SonicPuzzleArcade||{};
  global.SonicPuzzleArcade.createSonicPuzzleV2=createSonicPuzzleV2;
})(window);