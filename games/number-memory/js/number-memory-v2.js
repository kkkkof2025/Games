(function(global){
  'use strict';
  function createNumberMemoryV2(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var score,level,lives,sequence,playerSeq,phase,timer,showIdx,gameOver;

    function reset(){
      score=0;level=1;lives=3;sequence=[];playerSeq=[];phase='show';timer=0;showIdx=0;gameOver=false;
      generateSequence();
      updateHud();draw();
    }

    function generateSequence(){
      sequence=[];playerSeq=[];
      var len=3+Math.floor(level/2);
      for(var i=0;i<len;i++)sequence.push(Math.floor(Math.random()*10));
      phase='show';showIdx=0;timer=800;
    }

    function updateHud(){setHud({score:score,lives:lives,level:level,state:phase==='show'?'记忆中...':'输入'});}

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*0.7);
      grad.addColorStop(0,'#0a0a2e');grad.addColorStop(1,'#050510');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);

      if(phase==='show'){
        ctx.fillStyle='#00e5ff';ctx.font='bold 120px "Chakra Petch"';ctx.textAlign='center';
        ctx.fillText(sequence[showIdx]||'',W/2,H/2);
        ctx.fillStyle='#9db9c9';ctx.font='18px "Barlow"';
        ctx.fillText('记住序列！ '+(showIdx+1)+'/'+sequence.length,W/2,H/2+80);
      }else{
        ctx.fillStyle='rgba(0,229,255,0.1)';ctx.fillRect(W/2-200,H/2-40,400,80);
        ctx.strokeStyle='#00e5ff';ctx.lineWidth=2;ctx.strokeRect(W/2-200,H/2-40,400,80);
        ctx.fillStyle='#00e5ff';ctx.font='bold 32px "Chakra Petch"';ctx.textAlign='center';
        var disp=playerSeq.length>0?playerSeq.join(' '):'按数字键输入';
        ctx.fillText(disp,W/2,H/2+10);
        ctx.fillStyle='#9db9c9';ctx.font='18px "Barlow"';
        ctx.fillText(playerSeq.length+'/'+sequence.length,W/2,H/2+70);
      }

      ctx.fillStyle='#e6f5ff';ctx.font='bold 20px "Barlow"';ctx.textAlign='left';
      ctx.fillText('得分:'+score+'  关卡:'+level+'  生命:'+lives,20,30);
      if(gameOver)drawOverlay();
    }

    function onKey(e){
      if(!running||paused||gameOver)return;
      if(phase!=='input')return;
      if(e.key.length===1&&/[0-9]/.test(e.key)){
        playerSeq.push(parseInt(e.key));
        if(playerSeq.length===sequence.length){
          var correct=true;
          for(var i=0;i<sequence.length;i++){if(playerSeq[i]!==sequence[i]){correct=false;break;}}
          if(correct){score+=level*15;level++;generateSequence();}
          else{lives--;playerSeq=[];if(lives<=0){gameOver=true;var b=parseInt(localStorage.getItem('best-number-memory')||'0',10);if(level>b)localStorage.setItem('best-number-memory',String(level));}}
        }
      }
      else if(e.key==='Backspace'){playerSeq.pop();}
    }

    function tick(){
      if(!running||paused)return;
      if(phase==='show'){
        timer-=16;
        if(timer<=0){
          showIdx++;
          if(showIdx>=sequence.length){phase='input';}
          else{timer=600;}
        }
      }
      updateHud();draw();
      animFrame=requestAnimationFrame(tick);
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(10,10,46,0.85)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#00e5ff';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('游戏结束',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';
      ctx.fillText('最终关卡: '+level,W/2,H/2+30);
      var b=parseInt(localStorage.getItem('best-number-memory')||'0',10);
      if(level>b){ctx.fillStyle='#3ee58c';ctx.fillText('🏆 新纪录！',W/2,H/2+65);}
    }

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');reset();window.addEventListener('keydown',onKey);},
      start:function(){if(gameOver)return;running=true;paused=false;setStatus('记住序列！');setControls({startDisabled:true,pauseDisabled:false});tick();},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused)tick();setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);window.removeEventListener('keydown',onKey);running=false;}
    };
  }
  global.NumberMemoryArcade=global.NumberMemoryArcade||{};
  global.NumberMemoryArcade.createNumberMemoryV2=createNumberMemoryV2;
})(window);