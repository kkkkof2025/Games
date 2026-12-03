(function(global){
  'use strict';
  function createReactorV2(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var score,combo,orbs,particles,spawnTimer,timeLeft,lastTime,gameOver;
    var colors=['#ff6b6b','#fbbf24','#3ee58c','#00e5ff','#a78bfa','#ff6baa'];

    function reset(){
      score=0;combo=0;orbs=[];particles=[];spawnTimer=0;timeLeft=60;lastTime=0;gameOver=false;
      updateHud();draw();
    }

    function updateHud(){setHud({score:score,lives:combo,level:1,state:gameOver?'游戏结束':timeLeft+'秒'});}

    function spawnOrb(){
      orbs.push({
        x:100+Math.random()*(W-200),y:100+Math.random()*(H-250),
        r:25+Math.random()*15,lifetime:2500,
        age:0,color:colors[Math.floor(Math.random()*colors.length)]
      });
    }

    function explode(ox,oy,or,oc){
      // Create particles
      for(var i=0;i<20;i++){
        var ang=Math.random()*Math.PI*2,spd=3+Math.random()*5;
        particles.push({x:ox,y:oy,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,r:3+Math.random()*4,color:oc,life:30});
      }
      // Chain reaction
      for(var j=orbs.length-1;j>=0;j--){
        var o=orbs[j];
        var dx=o.x-ox,dy=o.y-oy;
        if(Math.sqrt(dx*dx+dy*dy)<or+80){
          score+=15;combo++;
          explode(o.x,o.y,o.r,o.color);
          orbs.splice(j,1);
        }
      }
    }

    function updateOrbs(dt){
      spawnTimer+=dt;
      if(spawnTimer>0.6){spawnOrb();spawnTimer=0;}
      for(var i=orbs.length-1;i>=0;i--){
        orbs[i].age+=dt*1000;
        if(orbs[i].age>=orbs[i].lifetime){orbs.splice(i,1);}
      }
      // Update particles
      for(var j=particles.length-1;j>=0;j--){
        var p=particles[j];
        p.x+=p.vx;p.y+=p.vy;p.vy+=0.1;p.life--;
        if(p.life<=0)particles.splice(j,1);
      }
    }

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*0.7);
      grad.addColorStop(0,'#1a0a2e');grad.addColorStop(1,'#0a0518');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);

      // Particles
      for(var j=0;j<particles.length;j++){
        var p=particles[j];
        ctx.beginPath();ctx.arc(p.x,p.y,p.r*(p.life/30),0,Math.PI*2);
        ctx.fillStyle=p.color;ctx.fill();
      }

      // Orbs
      for(var i=0;i<orbs.length;i++){
        var o=orbs[i];
        var progress=o.age/o.lifetime;
        ctx.beginPath();ctx.arc(o.x,o.y,o.r+12,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-progress));
        ctx.strokeStyle=o.color;ctx.lineWidth=3;ctx.stroke();
        ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,Math.PI*2);
        ctx.fillStyle=o.color;ctx.fill();
        ctx.beginPath();ctx.arc(o.x,o.y,o.r+8,0,Math.PI*2);
        ctx.fillStyle=o.color+'22';ctx.fill();
      }

      ctx.fillStyle='#e6f5ff';ctx.font='bold 20px "Barlow"';ctx.textAlign='left';
      ctx.fillText('得分:'+score+'  连击:'+combo,20,30);
      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(26,10,46,0.85)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#ff6baa';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('时间到！',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';
      ctx.fillText('最终得分: '+score,W/2,H/2+30);
      var b=parseInt(localStorage.getItem('best-reactor')||'0',10);
      if(score>b){localStorage.setItem('best-reactor',String(score));ctx.fillStyle='#3ee58c';ctx.fillText('🏆 新纪录！',W/2,H/2+65);}
    }

    function onClick(e){
      if(!running||paused||gameOver)return;
      var rect=canvas.getBoundingClientRect();
      var sx=W/rect.width,sy=H/rect.height;
      var mx=(e.clientX-rect.left)*sx,my=(e.clientY-rect.top)*sy;
      for(var i=orbs.length-1;i>=0;i--){
        var o=orbs[i];
        var dx=mx-o.x,dy=my-o.y;
        if(Math.sqrt(dx*dx+dy*dy)<o.r){
          score+=10;combo++;
          explode(o.x,o.y,o.r,o.color);
          orbs.splice(i,1);
          break;
        }
      }
    }

    function tick(ts){
      if(!running||paused)return;
      if(lastTime>0){var dt=(ts-lastTime)/1000;timeLeft-=dt;if(timeLeft<=0){gameOver=true;var b=parseInt(localStorage.getItem('best-reactor')||'0',10);if(score>b)localStorage.setItem('best-reactor',String(score));}}
      lastTime=ts;
      updateOrbs(1/60);draw();
      animFrame=requestAnimationFrame(tick);
    }

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');reset();canvas.addEventListener('click',onClick);},
      start:function(){if(gameOver)return;running=true;paused=false;lastTime=0;setStatus('点击触发连锁！');setControls({startDisabled:true,pauseDisabled:false});tick(performance.now());},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused){lastTime=0;tick(performance.now());}setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);canvas.removeEventListener('click',onClick);running=false;}
    };
  }
  global.ReactorArcade=global.ReactorArcade||{};
  global.ReactorArcade.createReactorV2=createReactorV2;
})(window);