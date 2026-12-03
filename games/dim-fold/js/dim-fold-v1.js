(function(global){
  'use strict';
  function createDimFoldV1(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var score,level,moves,grid,targetColor,gameOver;

    function reset(){
      score=0;level=1;moves=0;gameOver=false;
      newPuzzle();
      updateHud();draw();
    }

    function newPuzzle(){
      grid=[];
      var size=4+Math.floor(level/3);
      targetColor='#3ee58c';
      var colors=[targetColor,'#ff6b6b','#fbbf24','#3cd0ff'];
      for(var i=0;i<size;i++){
        grid[i]=[];
        for(var j=0;j<size;j++){
          grid[i][j]=colors[Math.floor(Math.random()*colors.length)];
        }
      }
      moves=0;
    }

    function updateHud(){setHud({score:score,lives:moves,level:level,state:gameOver?'完成':'折叠'});}

    function foldRow(row){
      var newRow=grid[row].reverse();
      grid[row]=newRow;
      moves++;
      checkWin();
    }

    function foldCol(col){
      var newCol=[];
      for(var i=grid.length-1;i>=0;i--)newCol.push(grid[i][col]);
      for(var j=0;j<grid.length;j++)grid[j][col]=newCol[j];
      moves++;
      checkWin();
    }

    function checkWin(){
      var allMatch=true;
      for(var i=0;i<grid.length;i++){
        for(var j=0;j<grid[i].length;j++){
          if(grid[i][j]!==targetColor)allMatch=false;
        }
      }
      if(allMatch){
        score+=100-moves*5;
        level++;
        if(level>10){gameOver=true;var b=parseInt(localStorage.getItem('best-dim-fold')||'0',10);if(score>b)localStorage.setItem('best-dim-fold',String(score));}
        else{newPuzzle();}
      }
    }

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*0.7);
      grad.addColorStop(0,'#0a0a2e');grad.addColorStop(1,'#050510');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);

      var size=grid.length;
      var cellW=60,cellH=60;
      var startX=W/2-size*cellW/2;
      var startY=H/2-size*cellH/2;

      for(var i=0;i<size;i++){
        for(var j=0;j<size;j++){
          ctx.fillStyle=grid[i][j];
          ctx.fillRect(startX+j*cellW+2,startY+i*cellH+2,cellW-4,cellH-4);
        }
      }

      // Fold buttons
      ctx.fillStyle='#9db9c9';ctx.font='14px "Barlow"';ctx.textAlign='center';
      for(var r=0;r<size;r++){
        ctx.fillText('↔',startX-20,startY+r*cellH+cellH/2+5);
        ctx.fillText('↔',startX+size*cellW+20,startY+r*cellH+cellH/2+5);
      }
      for(var c=0;c<size;c++){
        ctx.fillText('↕',startX+c*cellW+cellW/2,startY-15);
        ctx.fillText('↕',startX+c*cellW+cellW/2,startY+size*cellH+25);
      }

      ctx.fillStyle='#e6f5ff';ctx.font='bold 20px "Barlow"';ctx.textAlign='left';
      ctx.fillText('得分:'+score+'  关卡:'+level+'  步数:'+moves,20,30);
      ctx.fillStyle='#9db9c9';ctx.font='14px "Barlow"';
      ctx.fillText('点击边缘折叠行/列，使所有格变为绿色',20,55);

      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(10,10,46,0.85)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#a78bfa';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('完成全部关卡！',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';
      ctx.fillText('最终得分: '+score,W/2,H/2+30);
    }

    function onClick(e){
      if(!running||paused||gameOver)return;
      var rect=canvas.getBoundingClientRect();
      var sx=W/rect.width,sy=H/rect.height;
      var mx=(e.clientX-rect.left)*sx,my=(e.clientY-rect.top)*sy;

      var size=grid.length;
      var cellW=60,cellH=60;
      var startX=W/2-size*cellW/2;
      var startY=H/2-size*cellH/2;

      // Check row buttons
      for(var r=0;r<size;r++){
        if(my>startY+r*cellH&&my<startY+(r+1)*cellH){
          if(mx<startX||mx>startX+size*cellW){foldRow(r);return;}
        }
      }
      // Check col buttons
      for(var c=0;c<size;c++){
        if(mx>startX+c*cellW&&mx<startX+(c+1)*cellW){
          if(my<startY||my>startY+size*cellH){foldCol(c);return;}
        }
      }
    }

    function tick(){
      if(!running||paused)return;
      draw();
      animFrame=requestAnimationFrame(tick);
    }

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');reset();canvas.addEventListener('click',onClick);},
      start:function(){if(gameOver)return;running=true;paused=false;setStatus('折叠网格！');setControls({startDisabled:true,pauseDisabled:false});tick();},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused)tick();setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);canvas.removeEventListener('click',onClick);running=false;}
    };
  }
  global.DimFoldArcade=global.DimFoldArcade||{};
  global.DimFoldArcade.createDimFoldV1=createDimFoldV1;
})(window);