(function(global){
  'use strict';
  function createDimFoldV2(){
    var canvas,ctx,setHud,setStatus,setInstruction,setControls;
    var animFrame=null,running=false,paused=false;
    var W=960,H=540;
    var score,level,moves,grid,targetColor,gameOver,chaosRules;

    function reset(){
      score=0;level=1;moves=0;gameOver=false;chaosRules=[];
      newPuzzle();
      updateHud();draw();
    }

    function newPuzzle(){
      grid=[];
      var size=4+Math.floor(level/4);
      targetColor='#3ee58c';
      var colors=[targetColor,'#ff6b6b','#fbbf24','#3cd0ff','#a78bfa'];
      for(var i=0;i<size;i++){
        grid[i]=[];
        for(var j=0;j<size;j++){
          grid[i][j]=colors[Math.floor(Math.random()*colors.length)];
        }
      }
      // Chaos rules: some folds rotate instead of mirror
      chaosRules=[];
      for(var r=0;r<size;r++)chaosRules.push(Math.random()<0.3?'rotate':'mirror');
      moves=0;
    }

    function updateHud(){setHud({score:score,lives:moves,level:level,state:'混沌'});}

    function foldRow(row){
      if(chaosRules[row]==='rotate'){
        var first=grid[row].shift();
        grid[row].push(first);
      }else{
        grid[row].reverse();
      }
      moves++;checkWin();
    }

    function foldCol(col){
      var colArr=[];
      for(var i=0;i<grid.length;i++)colArr.push(grid[i][col]);
      if(chaosRules[col%chaosRules.length]==='rotate'){
        var first=colArr.shift();colArr.push(first);
      }else{
        colArr.reverse();
      }
      for(var j=0;j<grid.length;j++)grid[j][col]=colArr[j];
      moves++;checkWin();
    }

    function checkWin(){
      var allMatch=true;
      for(var i=0;i<grid.length;i++)for(var j=0;j<grid[i].length;j++)if(grid[i][j]!==targetColor)allMatch=false;
      if(allMatch){
        score+=100-moves*3;
        level++;
        if(level>8){gameOver=true;var b=parseInt(localStorage.getItem('best-dim-fold')||'0',10);if(score>b)localStorage.setItem('best-dim-fold',String(score));}
        else{newPuzzle();}
      }
    }

    function draw(){
      ctx.clearRect(0,0,W,H);
      var grad=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*0.7);
      grad.addColorStop(0,'#1a0a2e');grad.addColorStop(1,'#0a0518');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);

      var size=grid.length;
      var cellW=55,cellH=55;
      var startX=W/2-size*cellW/2;
      var startY=H/2-size*cellH/2;

      for(var i=0;i<size;i++){
        for(var j=0;j<size;j++){
          ctx.fillStyle=grid[i][j];
          ctx.fillRect(startX+j*cellW+2,startY+i*cellH+2,cellW-4,cellH-4);
        }
      }

      ctx.fillStyle='#ff6baa';ctx.font='14px "Barlow"';ctx.textAlign='center';
      for(var r=0;r<size;r++){
        var sym=chaosRules[r]==='rotate'?'↻':'↔';
        ctx.fillText(sym,startX-20,startY+r*cellH+cellH/2+5);
        ctx.fillText(sym,startX+size*cellW+20,startY+r*cellH+cellH/2+5);
      }
      for(var c=0;c<size;c++){
        var sym=chaosRules[c%chaosRules.length]==='rotate'?'↻':'↕';
        ctx.fillText(sym,startX+c*cellW+cellW/2,startY-15);
        ctx.fillText(sym,startX+c*cellW+cellW/2,startY+size*cellH+25);
      }

      ctx.fillStyle='#e6f5ff';ctx.font='bold 20px "Barlow"';ctx.textAlign='left';
      ctx.fillText('得分:'+score+'  关卡:'+level+'  步数:'+moves,20,30);
      ctx.fillStyle='#ff6baa';ctx.font='14px "Barlow"';
      ctx.fillText('混沌模式！↻=旋转 ↕/↔=镜像',20,55);

      if(gameOver)drawOverlay();
    }

    function drawOverlay(){
      ctx.fillStyle='rgba(26,10,46,0.85)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#ff6baa';ctx.font='bold 48px "Chakra Petch"';ctx.textAlign='center';
      ctx.fillText('全部完成！',W/2,H/2-20);
      ctx.fillStyle='#e6f5ff';ctx.font='bold 24px "Chakra Petch"';
      ctx.fillText('最终得分: '+score,W/2,H/2+30);
    }

    function onClick(e){
      if(!running||paused||gameOver)return;
      var rect=canvas.getBoundingClientRect();
      var sx=W/rect.width,sy=H/rect.height;
      var mx=(e.clientX-rect.left)*sx,my=(e.clientY-rect.top)*sy;
      var size=grid.length,cellW=55,cellH=55;
      var startX=W/2-size*cellW/2,startY=H/2-size*cellH/2;
      for(var r=0;r<size;r++)if(my>startY+r*cellH&&my<startY+(r+1)*cellH&&(mx<startX||mx>startX+size*cellW)){foldRow(r);return;}
      for(var c=0;c<size;c++)if(mx>startX+c*cellW&&mx<startX+(c+1)*cellW&&(my<startY||my>startY+size*cellH)){foldCol(c);return;}
    }

    function tick(){if(!running||paused)return;draw();animFrame=requestAnimationFrame(tick);}

    return {
      mount:function(o){canvas=o.canvas;setHud=o.setHud;setStatus=o.setStatus;setInstruction=o.setInstruction;setControls=o.setControls;ctx=canvas.getContext('2d');reset();canvas.addEventListener('click',onClick);},
      start:function(){if(gameOver)return;running=true;paused=false;setStatus('混沌折叠！');setControls({startDisabled:true,pauseDisabled:false});tick();},
      togglePause:function(){if(!running)return;paused=!paused;if(!paused)tick();setControls({pauseLabel:paused?'继续':'暂停',pauseDisabled:false});},
      restart:function(){if(animFrame)cancelAnimationFrame(animFrame);running=false;paused=false;reset();setStatus('已重置');setControls({startDisabled:false,pauseDisabled:true,pauseLabel:'暂停'});},
      destroy:function(){if(animFrame)cancelAnimationFrame(animFrame);canvas.removeEventListener('click',onClick);running=false;}
    };
  }
  global.DimFoldArcade=global.DimFoldArcade||{};
  global.DimFoldArcade.createDimFoldV2=createDimFoldV2;
})(window);