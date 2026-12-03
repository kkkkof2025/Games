(function(global){
  'use strict';
  var WORDS=['apple','banana','cherry','dragon','elephant','flower','guitar','horizon','island','jungle','kitchen','lemon','mountain','network','orange','planet','quality','rainbow','sunset','thunder','universe','village','waterfall','yellow','zebra','computer','diamond','energy','freedom','galaxy','harmony','infinite','journey','kingdom','library','mystery','nature','ocean','paradise','quantum','revolution','symphony','technology','universe','victory','wisdom','xylophone','yesterday','zenith'];
  function createTypeRushV1(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var score,lives,combo,words,timeLeft,lastTime,gameOver;
    var input='';
    var spawnTimer=0;

    function reset(){
      score=0;lives=5;combo=0;words=[];timeLeft=60;lastTime=0;gameOver=false;input='';spawnTimer=0;
      updateHud();draw();
    }

    function updateHud(){
      setHud({score:score,lives:lives,level:1,state:gameOver?'游戏结束':timeLeft+'秒'});
    }

    function spawnWord(){
      var w=WORDS[Math.floor(Math.random()*WORDS.length)];
      words.push({text:w,x:Math.random()*(W-200)+100,y:-30,vy:0.3+Math.random()*0.2,score:w.length*10});
    }

    function updateWords(dt){
      spawnTimer+=dt;
      if(spawnTimer>1.5-spawnTimer*0.01){
        spawnWord();
        spawnTimer=0;
      }
      for(var i=words.length-1;i>=0;i--){
        words[i].y+=words[i].vy*(1+spawnTimer*0.1);
        if(words[i].y>H-20){
          words.splice(i,1);lives--;combo=0;
          if(lives<=0){gameOver=true;setStatus('游戏结束！得分:'+score);setControls({startDisabled:true,pauseDisabled:true});var b=parseInt(localStorage.getItem('best-type-rush')||'0',10);if(score>b)localStorage.setItem('best-type-rush',String(score));}
        }
      }
    }

    function checkInput(){
      for(var i=0;i<words.length;i++){
        if(words[i].text.toLowerCase()===input.toLowerCase()){
          var bonus=combo>0?combo*5:0;
          score+=words[i].score+bonus;combo++;
          words.splice(i,1);input='';
          return;
        }
      }
    }

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createLinearGradient(0,0,0,H);
      grad.addColorStop(0,'#0d1a0d');grad.addColorStop(1,'#050a05');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);

      for(var i=0;i<words.length;i++){
        ctx.fillStyle='#44ff44';ctx.font='bold 22px "Chakra Petch"';ctx.textAlign='center';
        ctx.fillText(words[i].text,words[i].x,words[i].y);
      }

      // Input area
      ctx.fillStyle='rgba(68,255,68,0.1)';ctx.fillRect(W/2-150,H-70,300,40);
      ctx.strokeStyle='#44ff44';ctx.lineWidth=2;ctx.strokeRect(W/2-150,H-70,300,40);
      ctx.fillStyle='#44ff44';ctx.font='bold 20px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText(input||'输入单词...',W/2,H-45);

      ctx.fillStyle='#e6f5ff';ctx.font='bold 18px "Barlow"';ctx.textAlign='left';
      ctx.fillText('得分:'+score+'  连击:'+combo+'  生命:'+lives,20,30);

      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(5,10,5,0.85)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#44ff44';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('游戏结束',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';
      ctx.fillText('最终得分: '+score,W/2,H/2+30);
      var b=parseInt(localStorage.getItem('best-type-rush')||'0',10);
      if(score>b){ctx.fillStyle='#3ee58c';ctx.fillText('🏆 新纪录！',W/2,H/2+65);}
    }

    function onKey(e){
      if(!running||paused||gameOver)return;
      if(e.key==='Enter'){checkInput();input='';}
      else if(e.key==='Backspace'){input=input.slice(0,-1);}
      else if(e.key.length===1&&/[a-zA-Z]/.test(e.key)){input+=e.key.toLowerCase();}
    }

    function tick(ts){
      if(!running||paused)return;
      if(lastTime>0){var dt=(ts-lastTime)/1000;timeLeft-=dt;updateWords(dt);if(timeLeft<=0){gameOver=true;var b=parseInt(localStorage.getItem('best-type-rush')||'0',10);if(score>b)localStorage.setItem('best-type-rush',String(score));}}
      lastTime=ts;updateHud();draw();
      animFrame=requestAnimationFrame(tick);
    }

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');reset();window.addEventListener('keydown',onKey);},
      start:function(){if(gameOver)return;running=true;paused=false;lastTime=0;setStatus('输入下落单词！');setControls({startDisabled:true,pauseDisabled:false});tick(performance.now());},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused){lastTime=0;tick(performance.now());}setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);window.removeEventListener('keydown',onKey);running=false;}
    };
  }
  global.TypeRushArcade=global.TypeRushArcade||{};
  global.TypeRushArcade.createTypeRushV1=createTypeRushV1;
})(window);