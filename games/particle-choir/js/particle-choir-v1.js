(function(global){
  'use strict';
  function createParticleChoirV1(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var score,particles,attractors,targets,gameOver;

    function reset(){
      score=0;particles=[];attractors=[];targets=[];gameOver=false;
      // Create targets
      for(var i=0;i<5;i++)targets.push({x:150+i*170,y:H/2,r:25,col:'#ff4081'});
      // Create particles
      for(var j=0;j<15;j++)particles.push({x:Math.random()*W,y:Math.random()*H,vx:0,vy:0,col:'#ff4081'});
      updateHud();draw();
    }

    function updateHud(){setHud({score:score,lives:particles.length,level:targets.length,state:gameOver?'完成':'进行中'});}

    function updateParticles(){
      for(var i=particles.length-1;i>=0;i--){
        var p=particles[i];
        // Apply attractors
        for(var j=0;j<attractors.length;j++){
          var a=attractors[j];
          var dx=a.x-p.x,dy=a.y-p.y;
          var dist=Math.sqrt(dx*dx+dy*dy);
          if(dist>5){var force=50/(dist*dist);p.vx+=dx/dist*force;p.vy+=dy/dist*force;}
        }
        p.x+=p.vx;p.y+=p.vy;p.vx*=0.98;p.vy*=0.98;
        // Check targets
        for(var k=targets.length-1;k>=0;k--){
          var t=targets[k];
          var dx=p.x-t.x,dy=p.y-t.y;
          if(Math.sqrt(dx*dx+dy*dy)<t.r){
            score+=10;targets.splice(k,1);particles.splice(i,1);
            if(targets.length===0){gameOver=true;var b=parseInt(localStorage.getItem('best-particle-choir')||'0',10);if(score>b)localStorage.setItem('best-particle-choir',String(score));}
            break;
          }
        }
      }
    }

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*0.7);
      grad.addColorStop(0,'#0a0a1a');grad.addColorStop(1,'#050508');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);

      // Targets
      for(var i=0;i<targets.length;i++){
        var t=targets[i];
        ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,Math.PI*2);
        ctx.fillStyle=t.col+'33';ctx.fill();
        ctx.strokeStyle=t.col;ctx.lineWidth=2;ctx.stroke();
        ctx.beginPath();ctx.arc(t.x,t.y,5,0,Math.PI*2);
        ctx.fillStyle='#fff';ctx.fill();
      }

      // Attractors
      for(var j=0;j<attractors.length;j++){
        var a=attractors[j];
        ctx.beginPath();ctx.arc(a.x,a.y,10,0,Math.PI*2);
        ctx.fillStyle='rgba(255,64,129,0.3)';ctx.fill();
        ctx.strokeStyle='#ff4081';ctx.lineWidth=2;ctx.stroke();
      }

      // Particles
      for(var k=0;k<particles.length;k++){
        var p=particles[k];
        ctx.beginPath();ctx.arc(p.x,p.y,6,0,Math.PI*2);
        ctx.fillStyle=p.col;ctx.fill();
      }

      ctx.fillStyle='#e6f5ff';ctx.font='bold 20px "Barlow"';ctx.textAlign='left';
      ctx.fillText('得分:'+score+'  剩余目标:'+targets.length,20,30);
      ctx.fillStyle='#9db9c9';ctx.font='14px "Barlow"';
      ctx.fillText('点击创建吸引点引导粒子到目标',20,50);
      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(10,10,26,0.85)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#ff4081';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('和谐完成！',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';
      ctx.fillText('最终得分: '+score,W/2,H/2+30);
    }

    function onClick(e){
      if(!running||paused||gameOver)return;
      var rect=canvas.getBoundingClientRect();
      var sx=W/rect.width,sy=H/rect.height;
      attractors.push({x:(e.clientX-rect.left)*sx,y:(e.clientY-rect.top)*sy});
    }

    function tick(){
      if(!running||paused)return;
      updateParticles();draw();
      animFrame=requestAnimationFrame(tick);
    }

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');reset();canvas.addEventListener('click',onClick);},
      start:function(){if(gameOver)return;running=true;paused=false;setStatus('引导粒子！');setControls({startDisabled:true,pauseDisabled:false});tick();},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused)tick();setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);canvas.removeEventListener('click',onClick);running=false;}
    };
  }
  global.ParticleChoirArcade=global.ParticleChoirArcade||{};
  global.ParticleChoirArcade.createParticleChoirV1=createParticleChoirV1;
})(window);