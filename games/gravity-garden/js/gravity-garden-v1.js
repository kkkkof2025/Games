(function(global){
  'use strict';
  function createGravityGardenV1(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var score,seeds,gravityPoints,flowers,gameOver;

    function reset(){
      score=0;seeds=[];gravityPoints=[];flowers=[];gameOver=false;
      // Create flowers (targets)
      for(var i=0;i<5;i++)flowers.push({x:150+i*170,y:H-80,col:'#f472b6'});
      // Create initial seed
      spawnSeed();
      updateHud();draw();
    }

    function updateHud(){setHud({score:score,lives:seeds.length,level:flowers.length,state:gameOver?'游戏结束':'进行中'});}

    function spawnSeed(){
      seeds.push({x:W/2,y:50,vx:0,vy:0.5,r:8});
    }

    function updateSeeds(){
      for(var i=seeds.length-1;i>=0;i--){
        var s=seeds[i];
        // Apply gravity points
        for(var j=0;j<gravityPoints.length;j++){
          var g=gravityPoints[j];
          var dx=g.x-s.x,dy=g.y-s.y;
          var dist=Math.sqrt(dx*dx+dy*dy);
          if(dist>20){
            var force=200/(dist*dist);
            s.vx+=dx/dist*force;
            s.vy+=dy/dist*force;
          }
        }
        // Apply natural gravity
        s.vy+=0.05;
        s.x+=s.vx;s.y+=s.vy;
        // Check flower collision
        for(var k=0;k<flowers.length;k++){
          var f=flowers[k];
          var dx=s.x-f.x,dy=s.y-f.y;
          if(Math.sqrt(dx*dx+dy*dy)<30){
            score+=10;flowers.splice(k,1);
            seeds.splice(i,1);
            if(flowers.length===0){gameOver=true;var b=parseInt(localStorage.getItem('best-gravity-garden')||'0',10);if(score>b)localStorage.setItem('best-gravity-garden',String(score));}
            else{spawnSeed();}
            break;
          }
        }
        // Out of bounds
        if(s.y>H+50||s.x<0||s.x>W){
          seeds.splice(i,1);spawnSeed();
        }
      }
    }

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createLinearGradient(0,0,0,H);
      grad.addColorStop(0,'#0a1a0a');grad.addColorStop(1,'#050a05');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);

      // Ground
      ctx.fillStyle='#1a3a1a';ctx.fillRect(0,H-100,W,100);
      ctx.fillStyle='#2a5a2a';ctx.fillRect(0,H-100,W,5);

      // Flowers
      for(var i=0;i<flowers.length;i++){
        var f=flowers[i];
        ctx.fillStyle='#3a5a3a';ctx.fillRect(f.x-3,f.y,6,40);
        ctx.beginPath();ctx.arc(f.x,f.y,15,0,Math.PI*2);
        ctx.fillStyle=f.col;ctx.fill();
        ctx.beginPath();ctx.arc(f.x,f.y,6,0,Math.PI*2);
        ctx.fillStyle='#fbbf24';ctx.fill();
      }

      // Gravity points
      for(var j=0;j<gravityPoints.length;j++){
        var g=gravityPoints[j];
        ctx.beginPath();ctx.arc(g.x,g.y,15,0,Math.PI*2);
        ctx.fillStyle='rgba(244,114,182,0.3)';ctx.fill();
        ctx.strokeStyle='#f472b6';ctx.lineWidth=2;ctx.stroke();
      }

      // Seeds
      for(var k=0;k<seeds.length;k++){
        var s=seeds[k];
        ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
        ctx.fillStyle='#fbbf24';ctx.fill();
        ctx.strokeStyle='#f59e0b';ctx.lineWidth=2;ctx.stroke();
      }

      ctx.fillStyle='#e6f5ff';ctx.font='bold 20px "Barlow"';ctx.textAlign='left';
      ctx.fillText('得分:'+score+'  剩余花朵:'+flowers.length,20,30);
      ctx.fillStyle='#9db9c9';ctx.font='14px "Barlow"';
      ctx.fillText('点击放置引力点引导种子',20,50);
      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(10,26,10,0.85)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#f472b6';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('完成！',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';
      ctx.fillText('最终得分: '+score,W/2,H/2+30);
      var b=parseInt(localStorage.getItem('best-gravity-garden')||'0',10);
      if(score>b){ctx.fillStyle='#3ee58c';ctx.fillText('🏆 新纪录！',W/2,H/2+65);}
    }

    function onClick(e){
      if(!running||paused||gameOver)return;
      var rect=canvas.getBoundingClientRect();
      var sx=W/rect.width,sy=H/rect.height;
      var mx=(e.clientX-rect.left)*sx,my=(e.clientY-rect.top)*sy;
      if(my<H-100)gravityPoints.push({x:mx,y:my});
    }

    function tick(){
      if(!running||paused)return;
      updateSeeds();draw();
      animFrame=requestAnimationFrame(tick);
    }

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');reset();canvas.addEventListener('click',onClick);},
      start:function(){if(gameOver)return;running=true;paused=false;setStatus('引导种子到花朵！');setControls({startDisabled:true,pauseDisabled:false});tick();},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused)tick();setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);canvas.removeEventListener('click',onClick);running=false;}
    };
  }
  global.GravityGardenArcade=global.GravityGardenArcade||{};
  global.GravityGardenArcade.createGravityGardenV1=createGravityGardenV1;
})(window);