(function(global){
  'use strict';
  var IDIOMS=['一帆风顺','二龙腾飞','三阳开泰','四季平安','五福临门','六六大顺','七星高照','八方来财','九九同心','十全十美','百事可乐','千军万马','万象更新','心想事成','万事如意','龙马精神','风调雨顺','国泰民安','花好月圆','金玉满堂','鹏程万里','前程似锦','马到成功','步步高升'];
  function createTypeRushV2(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var score,lives,combo,idioms,timeLeft,lastTime,gameOver;
    var input='';

    function reset(){
      score=0;lives=5;combo=0;idioms=[];timeLeft=60;lastTime=0;gameOver=false;input='';
      updateHud();draw();
    }

    function updateHud(){setHud({score:score,lives:lives,level:1,state:gameOver?'游戏结束':timeLeft+'秒'});}

    function spawnIdiom(){
      var w=IDIOMS[Math.floor(Math.random()*IDIOMS.length)];
      idioms.push({text:w,x:Math.random()*(W-200)+100,y:-30,vy:0.4,score:50});
    }

    function updateIdioms(dt){
      if(Math.random()<0.02)spawnIdiom();
      for(var i=idioms.length-1;i>=0;i--){
        idioms[i].y+=idioms[i].vy;
        if(idioms[i].y>H-20){idioms.splice(i,1);lives--;if(lives<=0){gameOver=true;var b=parseInt(localStorage.getItem('best-type-rush')||'0',10);if(score>b)localStorage.setItem('best-type-rush',String(score));}}
      }
    }

    function checkInput(){
      for(var i=0;i<idioms.length;i++){
        if(idioms[i].text===input){score+=idioms[i].score+combo*10;combo++;idioms.splice(i,1);input='';return;}
      }
    }

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createLinearGradient(0,0,0,H);
      grad.addColorStop(0,'#1a0a2e');grad.addColorStop(1,'#0a0518');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
      for(var i=0;i<idioms.length;i++){
        ctx.fillStyle='#ff6baa';ctx.font='bold 24px "Chakra Petch"';ctx.textAlign='center';
        ctx.fillText(idioms[i].text,idioms[i].x,idioms[i].y);
      }
      ctx.fillStyle='rgba(255,107,170,0.1)';ctx.fillRect(W/2-180,H-70,360,40);
      ctx.strokeStyle='#ff6baa';ctx.lineWidth=2;ctx.strokeRect(W/2-180,H-70,360,40);
      ctx.fillStyle='#ff6baa';ctx.font='bold 20px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText(input||'输入成语...',W/2,H-45);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 18px "Barlow"';ctx.textAlign='left';
      ctx.fillText('得分:'+score+'  连击:'+combo+'  生命:'+lives,20,30);
      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(26,10,46,0.85)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#ff6baa';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('游戏结束',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';ctx.fillText('最终得分: '+score,W/2,H/2+30);
      var b=parseInt(localStorage.getItem('best-type-rush')||'0',10);
      if(score>b){ctx.fillStyle='#3ee58c';ctx.fillText('🏆 新纪录！',W/2,H/2+65);}
    }

    function onKey(e){
      if(!running||paused||gameOver)return;
      if(e.key==='Enter'){checkInput();input='';}
      else if(e.key==='Backspace'){input=input.slice(0,-1);}
      else if(e.key.length===1){input+=e.key;}
    }

    function tick(ts){
      if(!running||paused)return;
      if(lastTime>0){var dt=(ts-lastTime)/1000;timeLeft-=dt;updateIdioms(dt);if(timeLeft<=0){gameOver=true;var b=parseInt(localStorage.getItem('best-type-rush')||'0',10);if(score>b)localStorage.setItem('best-type-rush',String(score));}}
      lastTime=ts;updateHud();draw();
      animFrame=requestAnimationFrame(tick);
    }

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');reset();window.addEventListener('keydown',onKey);},
      start:function(){if(gameOver)return;running=true;paused=false;lastTime=0;setStatus('输入成语！');setControls({startDisabled:true,pauseDisabled:false});tick(performance.now());},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused){lastTime=0;tick(performance.now());}setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);window.removeEventListener('keydown',onKey);running=false;}
    };
  }
  global.TypeRushArcade=global.TypeRushArcade||{};
  global.TypeRushArcade.createTypeRushV2=createTypeRushV2;
})(window);