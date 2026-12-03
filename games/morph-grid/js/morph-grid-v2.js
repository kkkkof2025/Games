/**
 * Morph Grid V2 - Chain Reaction Mode
 */
(function createMorphV2(global){
  const COLORS=['#ff6b6b','#51cf66','#4dabf7','#fcc419','#cc5de8'];
  const C=8,S=50;
  const COLORS_bg='#0f172a';

  function createGame(){
    let canvas,ctx,w,h;let grid,score,level,combo;let isRunning,isPaused;let setHud,setStatus;
    const CW=C,CH=Math.floor(500/S);

    function mount(o){
      canvas=o.canvas;ctx=canvas.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;
      canvas.width=960;canvas.height=540;w=960;h=540;
      setup();canvas.addEventListener('click',onClick);
      setStatus('连锁消除模式·一次点击可引发连环消除');
    }

    function setup(){grid=Array(CH).fill().map(()=>Array(CW).fill().map(()=>Math.floor(Math.random()*5)));score=0;level=1;combo=0;isRunning=false;isPaused=false;updateHud();}
    function updateHud(){setHud({score,level,state:isRunning?(isPaused?'暂停':'连击'+combo):'空闲'});}

    function draw(){
      ctx.fillStyle=COLORS_bg;ctx.fillRect(0,0,w,h);
      const ox=w/2-(CW*S)/2,oy=15;
      for(let r=0;r<CH;r++)for(let c=0;c<CW;c++){
        ctx.fillStyle=COLORS[grid[r][c]%5];ctx.fillRect(ox+c*S,oy+r*S,S-1,S-1);
        ctx.strokeStyle='#1e293b';ctx.lineWidth=0.5;ctx.strokeRect(ox+c*S,oy+r*S,S-1,S-1);
      }
      ctx.fillStyle='#94a3b8';ctx.font='13px "Barlow",sans-serif';ctx.textAlign='center';
      ctx.fillText('连锁消除 · 得分:'+score+' 连击:'+combo, w/2, h-15);
    }

    function getConnected(r,c,color,visited){if(r<0||r>=CH||c<0||c>=CW||visited[r][c]||grid[r][c]!==color)return[];visited[r][c]=true;let cells=[{r,c}];for(const[dr,dc] of[[0,1],[0,-1],[1,0],[-1,0]])cells=cells.concat(getConnected(r+dr,c+dc,color,visited));return cells;}

    function gravity(){
      for(let c=0;c<CW;c++){let wr=CH-1;for(let r=CH-1;r>=0;r--){if(grid[r][c]>=0){grid[wr][c]=grid[r][c];if(wr!==r)grid[r][c]=-1;wr--;}}for(let r=wr;r>=0;r--)grid[r][c]=Math.floor(Math.random()*5);}
    }

    function onClick(e){
      if(!isRunning||isPaused)return;
      const rect=canvas.getBoundingClientRect();const scaleX=w/rect.width,scaleY=h/rect.height;
      const mx=(e.clientX-rect.left)*scaleX,my=(e.clientY-rect.top)*scaleY;
      const ox=w/2-(CW*S)/2,oy=15;
      const c=Math.floor((mx-ox)/S),r=Math.floor((my-oy)/S);
      if(r<0||r>=CH||c<0||c>=CW)return;
      grid[r][c]=(grid[r][c]+1)%5;
      combo=0;let chain=0;
      while(true){
        const visited=Array(CH).fill().map(()=>Array(CW).fill(false));const toClear=[];
        for(let rr=0;rr<CH;rr++)for(let cc=0;cc<CW;cc++){
          if(grid[rr][cc]<0)continue;
          const connected=getConnected(rr,cc,grid[rr][cc],visited);
          if(connected.length>=3)toClear.push(...connected);
        }
        if(toClear.length===0)break;
        chain++;combo++;
        const unique=[...new Map(toClear.map(c=>[c.r+','+c.c,c])).values()];
        score+=unique.length*10*chain;
        for(const cell of unique)grid[cell.r][cell.c]=-1;
        gravity();
      }
      if(chain>0){
        const b=parseInt(localStorage.getItem('best-morph-grid-v2')||'0');
        if(score>b)localStorage.setItem('best-morph-grid-v2',score);
        level=Math.floor(score/250)+1;setStatus('连锁x'+combo+'!');
        updateHud();
      }
      draw();
    }

    function start(){if(isRunning)return;setup();isRunning=true;setStatus('点击格子引发连锁消除');}
    function togglePause(){if(!isRunning)return;isPaused=!isPaused;setStatus(isPaused?'暂停':'继续');}
    function restart(){isRunning=false;setup();draw();setStatus('按"开始"');}
    function destroy(){canvas.removeEventListener('click',onClick);}
    return{mount,start,togglePause,restart,destroy};
  }
  global.GameArcade=global.GameArcade||{};global.GameArcade.createMorphV2=createGame;
})(window);
