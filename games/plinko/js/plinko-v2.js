(function(global){
  'use strict';
  function createPlinkoV2(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var pegs=[],balls=[],score,round,totalRounds,gameOver;
    var zones=[1,2,5,10,25,10,5,2,1];
    var zoneColors=['#3ee58c','#22c55e','#fbbf24','#ff6b6b','#ff00aa','#ff6b6b','#fbbf24','#22c55e','#3ee58c'];
    var GRAVITY=0.15,BOUNCE=0.7,PEG_R=6;
    var timeLeft,lastTime;

    function shuffleZones(){
      var shuffled=zones.slice().sort(function(){return Math.random()-0.5;});
      zones.length=0;
      for(var i=0;i<shuffled.length;i++)zones.push(shuffled[i]);
    }

    function init(){
      W=canvas.width;H=canvas.height;
      pegs=[];
      var rows=10,cols=9;
      var startX=120,endX=W-120;
      var startY=80,endY=H-100;
      for(var r=0;r<rows;r++){
        var c=r%2===0?cols:cols-1;
        var rowW=endX-startX;
        for(var i=0;i<c;i++){
          var x=startX+rowW*(i/(c-1));
          if(r%2===1)x+=rowW/(c-1)/2;
          var y=startY+(endY-startY)*(r/(rows-1));
          pegs.push({x:x,y:y});
        }
      }
    }

    function reset(){
      score=0;round=1;totalRounds=5;balls=[];gameOver=false;timeLeft=0;lastTime=0;
      shuffleZones();
      updateHud();draw();
    }

    function updateHud(){
      setHud({score:score,lives:3-(round-1),level:round,state:gameOver?'游戏结束':'第'+round+'轮'});
    }

    function dropMultiBalls(){
      if(gameOver)return;
      for(var i=0;i<3;i++){
        var bx=W/2-40+i*40+(Math.random()-0.5)*20;
        balls.push({x:bx,y:20+(i*10),vx:(Math.random()-0.5)*3,vy:0,r:8,active:true});
      }
    }

    function updateBalls(dt){
      var activeCount=0;
      for(var i=balls.length-1;i>=0;i--){
        var b=balls[i];
        if(!b.active)continue;
        activeCount++;
        b.vy+=GRAVITY;
        b.x+=b.vx;
        b.y+=b.vy;
        for(var j=0;j<pegs.length;j++){
          var p=pegs[j];
          var dx=b.x-p.x,dy=b.y-p.y;
          var dist=Math.sqrt(dx*dx+dy*dy);
          if(dist<b.r+PEG_R){
            var nx=dx/dist,ny=dy/dist;
            b.x=p.x+nx*(b.r+PEG_R);
            b.y=p.y+ny*(b.r+PEG_R);
            var dot=b.vx*nx+b.vy*ny;
            b.vx-=2*dot*nx;b.vy-=2*dot*ny;
            b.vx*=BOUNCE;b.vy*=BOUNCE;
            b.vx+=(Math.random()-0.5)*2;
          }
        }
        if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)*BOUNCE;}
        if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx)*BOUNCE;}
        if(b.y>H-60){
          var zoneW=W/zones.length;
          var zi=Math.min(zones.length-1,Math.max(0,Math.floor(b.x/zoneW)));
          score+=zones[zi];
          b.active=false;
        }
        if(b.y>H+50)b.active=false;
      }
      balls=balls.filter(function(b){return b.active||b.y<H+50;});
      activeCount=balls.filter(function(b){return b.active;}).length;
      if(activeCount===0&&balls.length===0){
        // Round done
        if(round>=totalRounds){
          gameOver=true;
          setStatus('完成！得分: '+score);
          setControls({startDisabled:true,pauseDisabled:true});
          var best=parseInt(localStorage.getItem('best-plinko')||'0',10);
          if(score>best)localStorage.setItem('best-plinko',String(score));
        }else{
          round++;
          shuffleZones();
          setStatus('第'+round+'轮！点击释放3球！');
          updateHud();
        }
      }
      updateHud();
    }

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createLinearGradient(0,0,0,H);
      grad.addColorStop(0,'#1a0a2e');grad.addColorStop(1,'#0a0518');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);

      var zoneW=W/zones.length;
      for(var i=0;i<zones.length;i++){
        ctx.fillStyle=zoneColors[i]+'33';
        ctx.fillRect(i*zoneW,H-60,zoneW,60);
        ctx.strokeStyle=zoneColors[i];ctx.lineWidth=1;
        ctx.strokeRect(i*zoneW,H-60,zoneW,60);
        ctx.fillStyle=zoneColors[i];
        ctx.font='bold 20px "Chakra Petch"';ctx.textAlign='center';
        ctx.fillText(zones[i]+'x',i*zoneW+zoneW/2,H-30);
      }

      for(var j=0;j<pegs.length;j++){
        ctx.beginPath();ctx.arc(pegs[j].x,pegs[j].y,PEG_R,0,Math.PI*2);
        ctx.fillStyle='#ff6baa';ctx.fill();
        ctx.strokeStyle='#ff8ec4';ctx.lineWidth=1;ctx.stroke();
      }

      for(var k=0;k<balls.length;k++){
        var b=balls[k];
        ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);
        ctx.fillStyle='#00e5ff';ctx.fill();
        ctx.strokeStyle='#00b8d4';ctx.lineWidth=2;ctx.stroke();
      }

      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';ctx.textAlign='left';
      ctx.fillText('得分: '+score+'  轮次: '+round+'/'+totalRounds,20,40);

      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(26,10,46,0.8)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#ff6baa';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('全部完成！',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';
      ctx.fillText('最终得分: '+score,W/2,H/2+30);
      var best=parseInt(localStorage.getItem('best-plinko')||'0',10);
      if(score>best){ctx.fillStyle='#3ee58c';ctx.fillText('🏆 新纪录！',W/2,H/2+65);}
      else if(best>0){ctx.fillStyle='#9db9c9';ctx.fillText('最佳: '+best,W/2,H/2+65);}
    }

    function onClick(e){
      if(!running||paused||gameOver)return;
      dropMultiBalls();
    }

    function tick(ts){
      if(!running||paused)return;
      if(lastTime>0){var dt=(ts-lastTime)/1000;timeLeft-=dt;}
      lastTime=ts;
      updateBalls();draw();
      animFrame=requestAnimationFrame(tick);
    }

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');init();reset();canvas.addEventListener('click',onClick);},
      start:function(){if(gameOver)return;running=true;paused=false;lastTime=0;setStatus('点击释放3球！');setControls({startDisabled:true,pauseDisabled:false});tick(performance.now());},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused){lastTime=0;tick(performance.now());}setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});setStatus(paused?'已暂停':'进行中');},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);canvas.removeEventListener('click',onClick);running=false;}
    };
  }
  global.PlinkoArcade=global.PlinkoArcade||{};
  global.PlinkoArcade.createPlinkoV2=createPlinkoV2;
})(window);
