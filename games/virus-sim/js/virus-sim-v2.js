/**
 * Virus Sim V2 - Vaccine Strategy
 * You deploy vaccines (click) to stop the spread. Keep healthy > 60% to win.
 */
(function createVirusSimV2(global) {
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let grid, cols, rows, cs, isRun, paused, raf, tick, score, vaccines, level, wave;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      reset(); draw(); setStatus('点击放置疫苗，阻止病毒传播！');
      canvas.addEventListener('click', onClick);
    }
    function reset() {
      cs = 8; cols = Math.floor(w/cs); rows = Math.floor(h/cs);
      grid = []; for (let i=0;i<cols*rows;i++) grid.push({s:0,t:0}); // 0=healthy,1=infected,2=vaccinated,3=recovered,4=dead
      tick = 0; score = 0; vaccines = 15; level = 1; wave = 0; isRun = false; paused = false; if(raf)cancelAnimationFrame(raf);
      hud();
    }
    function hud() {
      const healthy=grid.filter(c=>c.s===0).length, inf=grid.filter(c=>c.s===1).length, vac=grid.filter(c=>c.s===2).length;
      setHud({score:inf,lives:vaccines,level:wave,state:paused?'暂停':isRun?'传播中':'空闲'});
    }
    function draw() {
      for (let r=0;r<rows;r++) for (let c=0;c<cols;c++) {
        const cell=grid[r*cols+c];
        if(cell.s===0) ctx.fillStyle='#1a3a1a';
        else if(cell.s===1){const a=Math.min(cell.t/200,1);ctx.fillStyle=`rgb(${200+55*a|0},${80-60*a|0},0)`;}
        else if(cell.s===2) ctx.fillStyle='#1565c0';
        else if(cell.s===3) ctx.fillStyle='#2a5a2a';
        else ctx.fillStyle='#333';
        ctx.fillRect(c*cs,r*cs,cs-1,cs-1);
      }
      // HUD overlay
      ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(w-160,5,155,50);
      ctx.font='bold 13px Chakra Petch'; ctx.fillStyle='#64b5f6'; ctx.textAlign='left';
      ctx.fillText('疫苗: '+vaccines,w-150,22);
      ctx.fillStyle='#ef5350'; ctx.fillText('感染: '+grid.filter(c=>c.s===1).length,w-150,42);
    }
    function update() {
      if(!isRun||paused) return;
      tick++;
      // Auto-spawn infection waves
      if(tick%180===0) {
        wave++;
        for(let i=0;i<3+wave;i++){
          const r=Math.floor(Math.random()*rows),c=Math.floor(Math.random()*cols);
          if(grid[r*cols+c].s===0) grid[r*cols+c]={s:1,t:0};
        }
        vaccines=Math.min(vaccines+2,25);
      }
      const newGrid=grid.map(c=>({...c}));
      for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
        const idx=r*cols+c;
        if(grid[idx].s===1){
          newGrid[idx].t++;
          const dirs=[[0,1],[0,-1],[1,0],[-1,0]];
          for(const[dr,dc]of dirs){
            const nr=r+dr,nc=c+dc;
            if(nr>=0&&nr<rows&&nc>=0&&nc<cols&&grid[nr*cols+nc].s===0){
              if(Math.random()<0.12) newGrid[nr*cols+nc]={s:1,t:0};
            }
          }
          if(newGrid[idx].t>180){newGrid[idx].s=Math.random()<0.8?3:4;}
        }
      }
      grid=newGrid;
      const inf=grid.filter(c=>c.s===1).length;
      const healthy=grid.filter(c=>c.s===0).length;
      const total=cols*rows;
      score=inf;
      if(tick%20===0) hud();
      // Win condition: survive 10 waves
      if(wave>=10&&inf===0){
        isRun=false;
        const hp=Math.round(healthy/total*100);
        const b=parseInt(localStorage.getItem('best-virus-v2')||0);if(hp>b)localStorage.setItem('best-virus-v2',hp);
        setStatus('胜利！存活率:'+hp+'%');hud();draw();return;
      }
      // Lose: too many infected
      if(inf>total*0.6){isRun=false;setStatus('失败！感染超过60%');hud();}
      draw();
      if(isRun) raf=requestAnimationFrame(update);
    }
    function onClick(e) {
      if(!isRun) {
        // First click to place vaccine and start
        const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;
        const mx=(e.clientX-rect.left)*sx,my=(e.clientY-rect.top)*sy;
        const c=Math.floor(mx/cs),r=Math.floor(my/cs);
        if(r>=0&&r<rows&&c>=0&&c<cols&&grid[r*cols+c].s===0&&vaccines>0){
          placeVaccine(r,c); isRun=true; setStatus('传播开始！点击放疫苗'); raf=requestAnimationFrame(update);
        }
        return;
      }
      if(vaccines<=0) return;
      const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;
      const mx=(e.clientX-rect.left)*sx,my=(e.clientY-rect.top)*sy;
      const c=Math.floor(mx/cs),r=Math.floor(my/cs);
      if(r>=0&&r<rows&&c>=0&&c<cols) placeVaccine(r,c);
      hud(); draw();
    }
    function placeVaccine(r,c) {
      if(vaccines<=0) return;
      // Vaccinate 3x3 area
      for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){
        const nr=r+dr,nc=c+dc;
        if(nr>=0&&nr<rows&&nc>=0&&nc<cols){
          if(grid[nr*cols+nc].s===0) grid[nr*cols+nc]={s:2,t:0};
          else if(grid[nr*cols+nc].s===1) grid[nr*cols+nc]={s:3,t:0}; // Cure infected
        }
      }
      vaccines--;
    }
    function start(){reset();draw();setStatus('点击放疫苗并开始！');}
    function togglePause(){paused=!paused;if(!paused&&isRun)raf=requestAnimationFrame(update);hud();}
    function restart(){reset();draw();setStatus('新策略！');}
    function destroy(){if(raf)cancelAnimationFrame(raf);canvas.removeEventListener('click',onClick);}
    return{mount,start,togglePause,restart,destroy};
  }
  global.TTTArcade=global.TTTArcade||{}; global.TTTArcade.createVirusSimV2=createGame;
})(window);
