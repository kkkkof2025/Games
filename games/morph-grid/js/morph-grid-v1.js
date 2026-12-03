/**
 * Morph Grid V1 - Classic Mode
 */
(function createMorphV1(global) {
  const COLORS = ['#ef4444','#22c55e','#3b82f6','#f59e0b','#8b5cf6'];
  const C = 8, S = 55;
  const COLORS_bg = '#0a1628';

  function createGame() {
    let canvas, ctx, w, h;
    let grid, score, level;
    let isRunning, isPaused;
    let setHud, setStatus;
    const CW = C, CH = Math.floor(540/S)-2;

    function mount(o){
      canvas=o.canvas; ctx=canvas.getContext('2d');
      setHud=o.setHud; setStatus=o.setStatus;
      canvas.width=960; canvas.height=540; w=960; h=540;
      setup(); canvas.addEventListener('click', onClick);
      setStatus('点击格子改变颜色，连通3个消除');
    }

    function setup(){
      grid=Array(CH).fill().map(()=>Array(CW).fill().map(()=>Math.floor(Math.random()*5)));
      score=0; level=1; isRunning=false; isPaused=false;
      updateHud();
    }

    function updateHud(){setHud({score,level,state:isRunning?(isPaused?'暂停':'游戏中'):'空闲'});}

    function draw(){
      ctx.fillStyle=COLORS_bg; ctx.fillRect(0,0,w,h);
      const ox=w/2-(CW*S)/2, oy=20;
      for(let r=0;r<CH;r++)for(let c=0;c<CW;c++){
        ctx.fillStyle=COLORS[grid[r][c]]; ctx.fillRect(ox+c*S,oy+r*S,S-1,S-1);
        ctx.strokeStyle='#1e293b'; ctx.lineWidth=0.5; ctx.strokeRect(ox+c*S,oy+r*S,S-1,S-1);
      }
      ctx.fillStyle='#94a3b8'; ctx.font='14px "Barlow",sans-serif'; ctx.textAlign='center';
      ctx.fillText('点击格子变色·连通3个以上消除  |  得分: '+score, w/2, h-15);
    }

    function getConnected(r,c,color,visited){
      if(r<0||r>=CH||c<0||c>=CW||visited[r][c]||grid[r][c]!==color)return[];
      visited[r][c]=true;
      let cells=[{r,c}];
      for(const[dr,dc] of[[0,1],[0,-1],[1,0],[-1,0]])cells=cells.concat(getConnected(r+dr,c+dc,color,visited));
      return cells;
    }

    function gravity(){
      for(let c=0;c<CW;c++){
        let writeRow=CH-1;
        for(let r=CH-1;r>=0;r--){if(grid[r][c]>=0){grid[writeRow][c]=grid[r][c];if(writeRow!==r)grid[r][c]=-1;writeRow--;}}
        for(let r=writeRow;r>=0;r--)grid[r][c]=Math.floor(Math.random()*5);
      }
    }

    function onClick(e){
      if(!isRunning||isPaused)return;
      const rect=canvas.getBoundingClientRect();
      const scaleX=w/rect.width, scaleY=h/rect.height;
      const mx=(e.clientX-rect.left)*scaleX, my=(e.clientY-rect.top)*scaleY;
      const ox=w/2-(CW*S)/2, oy=20;
      const c=Math.floor((mx-ox)/S), r=Math.floor((my-oy)/S);
      if(r<0||r>=CH||c<0||c>=CW)return;

      // Cycle color
      grid[r][c]=(grid[r][c]+1)%5;
      
      // Check for connected 3+
      let totalCleared=0;
      for(let attempt=0;attempt<5;attempt++){
        const visited=Array(CH).fill().map(()=>Array(CW).fill(false));
        let clearedThisPass=0;
        const toClear=[];
        for(let rr=0;rr<CH;rr++)for(let cc=0;cc<CW;cc++){
          if(grid[rr][cc]<0)continue;
          const connected=getConnected(rr,cc,grid[rr][cc],visited);
          if(connected.length>=3)toClear.push(...connected);
        }
        if(toClear.length===0)break;
        const uniqueCells=[...new Map(toClear.map(c=>[c.r+','+c.c,c])).values()];
        score+=uniqueCells.length*10;
        totalCleared+=uniqueCells.length;
        for(const cell of uniqueCells)grid[cell.r][cell.c]=-1;
        gravity();
      }

      if(totalCleared>0){
        const b=parseInt(localStorage.getItem('best-morph-grid-v1')||'0');
        if(score>b)localStorage.setItem('best-morph-grid-v1',score);
        level=Math.floor(score/200)+1;
        updateHud();
      }
      draw();
    }

    function start(){if(isRunning)return;setup();isRunning=true;setStatus('点击格子消除');}
    function togglePause(){if(!isRunning)return;isPaused=!isPaused;setStatus(isPaused?'暂停':'继续');}
    function restart(){isRunning=false;setup();draw();setStatus('按"开始"');}
    function destroy(){canvas.removeEventListener('click',onClick);}
    return{mount,start,togglePause,restart,destroy};
  }
  global.GameArcade=global.GameArcade||{};global.GameArcade.createMorphV1=createGame;
})(window);
