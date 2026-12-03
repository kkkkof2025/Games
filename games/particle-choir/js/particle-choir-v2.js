(function(global){
  'use strict';
  function createParticleChoirV2(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var score,particles,attractors,targets,timeLeft,lastTime,gameOver;

    function reset(){
      score=0;particles=[];attractors=[];targets=[];timeLeft=30;lastTime=0;gameOver=false;
      for(var i=0;i<7;i++)targets.push({x:100+i*120,y:H/2,r:20,col:'#ff4081'});
      for(var j=0;j<25;j++)particles.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-0.5)*4,vy:(Math.random()-0.5)*4,col:'#ff4081'});
      updateHud();draw();
    }

    function updateHud(){setHud({score:score,lives:particles.length,level:targets.length,state:gameOver?'结束':timeLeft.toFixed(1)+'秒'});}

    function updateParticles(dt){
      for(var i=particles.length-1;i>=0;i--){
        var p=particles[i];
        // Chaos motion
        p.vx+=(Math.random()-0.5)*0.3;p.vy+=(Math.random()-0.5)*0.3;
        // Attractors
        for(var j=0;j<attractors.length;j++){
          var a=attractors[j];
          var dx=a.x-p.x,dy=a.y-p.y;
          var dist=Math.sqrt(dx*dx+dy*dy);
          if(dist>5){var force=40/(dist*dist);p.vx+=dx/dist*force;p.vy+=dy/dist*force;}
        }
        p.x+=p.vx;p.y+=p.vy;p.vx*=0.97;p.vy*=0.97;
        // Boundaries
        if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
        p.x=Math.max(0,Math.min(W,p.x));p.y=Math.max(0,Math.min(H,p.y));
        // Targets
        for(var k=targets.length-1;k>=0;k--){
          var t=targets[k];
          if(Math.sqrt((p.x-t.x)*(p.x-t.x)+(p.y-t.y)*(p.y-t.y))<t.r){
            score+=15;targets.splice(k,1);particles.splice(i,1);
            if(targets.length===0){gameOver=true;var b=parseInt(localStorage.getItem('best-particle-choir')||'0',10);if(score>b)localStorage.setItem('best-particle-choir',String(score));}
            break;
          }
        }
      }
    }

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*0.7);
      grad.addColorStop(0,'#1a0a1e');grad.addColorStop(1,'#0a050c');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);

      for(var i=0;i<targets.length;i++){
        var t=targets[i];
        ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,Math.PI*2);
        ctx.fillStyle='#ff408133';ctx.fill();ctx.strokeStyle='#ff4081';ctx.lineWidth=2;ctx.stroke();
        ctx.beginPath();ctx.arc(t.x,t.y,5,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();
      }
      for(var j=0;j<attractors.length;j++){
        var a=attractors[j];
        ctx.beginPath();ctx.arc(a.x,a.y,12,0,Math.PI*2);
        ctx.fillStyle='rgba(255,64,129,0.2)';ctx.fill();ctx.strokeStyle='#ff4081';ctx.stroke();
      }
      for(var k=0;k<particles.length;k++){
        var p=particles[k];
        ctx.beginPath();ctx.arc(p.x,p.y,5,0,Math.PI*2);ctx.fillStyle='#ff4081';ctx.fill();
      }

      ctx.fillStyle='#e6f5ff';ctx.font='bold 20px "Barlow"';ctx.textAlign='left';
      ctx.fillText('得分:'+score+'  目标:'+targets.length+'  时间:'+timeLeft.toFixed(1),20,30);
      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(26,10,30,0.85)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#ff4081';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('时间到！',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';
      ctx.fillText('最终得分: '+score,W/2,H/2+30);
    }

    function onClick(e){
      if(!running||paused||gameOver)return;
      var rect=canvas.getBoundingClientRect();
      var sx=W/rect.width,sy=H/rect.height;
      attractors.push({x:(e.clientX-rect.left)*sx,y:(e.clientY-rect.top)*sy});
    }

    function tick(ts){
      if(!running||paused)return;
      if(lastTime>0){var dt=(ts-lastTime)/1000;timeLeft-=dt;if(timeLeft<=0){gameOver=true;var b=parseInt(localStorage.getItem('best-particle-choir')||'0',10);if(score>b)localStorage.setItem('best-particle-choir',String(score));}}
      lastTime=ts;updateParticles(dt);updateHud();draw();
      animFrame=requestAnimationFrame(tick);
    }

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');reset();canvas.addEventListener('click',onClick);},
      start:function(){if(gameOver)return;running=true;paused=false;lastTime=0;setStatus('混乱模式！');setControls({startDisabled:true,pauseDisabled:false});tick(performance.now());},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused){lastTime=0;tick(performance.now());}setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);canvas.removeEventListener('click',onClick);running=false;}
    };
  }
  global.ParticleChoirArcade=global.ParticleChoirArcade||{};
  global.ParticleChoirArcade.createParticleChoirV2=createParticleChoirV2;
})(window);