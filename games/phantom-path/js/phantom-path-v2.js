/**
 * Phantom Path V2 - Multiple Phantom
 * 多重幻影：多个光点同时闪烁不同路径
 */
(function createPhantomV2(global) {
  const COLORS = { bg:'#0f172a', grid:'#1e293b', text:'#e2e8f0' };
  const G_SIZE=4, S=90;

  function createGame() {
    let canvas, ctx, w, h;
    let paths, currentInput, showing, score, level, showingIdx, currentPathIdx;
    let isRunning, isPaused;
    let setHud, setStatus;

    function mount(o){
      canvas=o.canvas;ctx=canvas.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;
      canvas.width=960;canvas.height=540;w=960;h=540;
      setup();canvas.addEventListener('click',onClick);
      setStatus('多重幻影 - 记住多个路径！');
    }

    function setup(){
      paths=[];currentInput=[];showing=true;score=0;level=1;showingIdx=0;currentPathIdx=0;
      generatePaths();isRunning=false;isPaused=false;updateHud();
    }

    function generatePaths(){
      paths=[];const pathCount=1+Math.floor(level/2);
      const dirs=[[0,1],[0,-1],[1,0],[-1,0]];
      for(let p=0;p<Math.min(pathCount,3);p++){
        const len=2+Math.floor(level/2);
        let x=Math.floor(Math.random()*G_SIZE),y=Math.floor(Math.random()*G_SIZE);
        const seg=[{x,y}];
        for(let i=1;i<len;i++){
          const valid=[];
          for(const[dr,dc] of dirs){
            const nx=x+dr,ny=y+dc;
            if(nx>=0&&nx<G_SIZE&&ny>=0&&ny<G_SIZE&&!seg.some(s=>s.x===nx&&s.y===ny))valid.push({x:nx,y:ny});
          }
          if(valid.length===0)break;
          const next=valid[Math.floor(Math.random()*valid.length)];
          seg.push(next);x=next.x;y=next.y;
        }
        paths.push(seg);
      }
      showing=true;showingIdx=0;currentPathIdx=0;currentInput=[];
    }

    function updateHud(){setHud({score,level,state:isRunning?(isPaused?'暂停':showing?'观察中':'输入'):'空闲'});}

    function draw(){
      ctx.fillStyle=COLORS.bg;ctx.fillRect(0,0,w,h);
      const ox=w/2-(G_SIZE*S)/2,oy=30;
      const pathColors=['#22c55e','#f59e0b','#a78bfa'];
      ctx.fillStyle=COLORS.text;ctx.font='bold 20px "Chakra Petch",sans-serif';ctx.textAlign='center';
      ctx.fillText('多重幻影 - 第'+level+'关 ('+paths.length+'条路径)',w/2,20);

      for(let r=0;r<G_SIZE;r++)for(let c=0;c<G_SIZE;c++){
        const x=ox+c*S,y=oy+r*S;
        let color='#132238';
        for(let p=0;p<paths.length;p++){
          if(paths[p].some(s=>s.x===c&&s.y===r))color=pathColors[p%3]+'30';
        }
        ctx.fillStyle=color;ctx.fillRect(x+2,y+2,S-4,S-4);
        ctx.strokeStyle='#334155';ctx.lineWidth=1;ctx.strokeRect(x,y,S,S);
      }

      // Path indicators
      ctx.textAlign='left';ctx.font='12px "Barlow",sans-serif';
      for(let p=0;p<paths.length;p++){
        ctx.fillStyle=pathColors[p%3];
        ctx.fillText('● 路径'+(p+1)+': '+paths[p].length+'步', ox+G_SIZE*S+10, 40+p*30);
      }
    }

    function startShowing(){
      showing=true;showingIdx=0;currentPathIdx=0;currentInput=[];
      const colors=['#22c55e','#f59e0b','#a78bfa'];
      function showNext(){
        if(!isRunning||!showing)return;
        draw();
        if(showingIdx<paths[currentPathIdx].length){
          const pos=paths[currentPathIdx][showingIdx];
          // Flash this position
          const ox=w/2-(G_SIZE*S)/2,oy=30;
          ctx.fillStyle=colors[currentPathIdx%3];
          ctx.fillRect(ox+pos.x*S+2,oy+pos.y*S+2,S-4,S-4);
          showingIdx++;
          setTimeout(showNext,500);
        }else{
          currentPathIdx++;showingIdx=0;
          if(currentPathIdx>=paths.length){
            setTimeout(()=>{showing=false;currentInput=[];setStatus('现在还原！按顺序点击路径');draw();},400);
          }else{
            setTimeout(showNext,300);
          }
        }
      }
      setTimeout(showNext,400);
    }

    function onClick(e){
      if(!isRunning||isPaused||showing)return;
      const rect=canvas.getBoundingClientRect();const scaleX=w/rect.width,scaleY=h/rect.height;
      const mx=(e.clientX-rect.left)*scaleX,my=(e.clientY-rect.top)*scaleY;
      const ox=w/2-(G_SIZE*S)/2,oy=30;
      const c=Math.floor((mx-ox)/S),r=Math.floor((my-oy)/S);
      if(r<0||r>=G_SIZE||c<0||c>=G_SIZE)return;
      
      // Determine which path we are on
      let totalSteps=0;
      for(let p=0;p<paths.length;p++){
        if(currentInput.length<totalSteps+paths[p].length){
          const expected=paths[p][currentInput.length-totalSteps];
          if(c===expected.x&&r===expected.y){currentInput.push({x:c,y:r});draw();
            // Check if this path is complete
            if(currentInput.length===paths.reduce((a,b)=>a+b.length,0)){
              score+=200*level;
              const b=parseInt(localStorage.getItem('best-phantom-path-v2')||'0');
              if(score>b)localStorage.setItem('best-phantom-path-v2',score);
              level++;setStatus('全部正确！第'+level+'关');updateHud();setTimeout(()=>{generatePaths();draw();setTimeout(startShowing,500);},500);
            }else setStatus('继续...');
          }else{setStatus('错误！重新开始');currentInput=[];draw();setTimeout(startShowing,500);}
          return;
        }
        totalSteps+=paths[p].length;
      }
    }

    function start(){if(isRunning)return;setup();isRunning=true;setStatus('观察所有路径');draw();setTimeout(startShowing,500);}
    function togglePause(){if(!isRunning)return;isPaused=!isPaused;setStatus(isPaused?'暂停':'继续');}
    function restart(){isRunning=false;setup();draw();setStatus('按"开始"');}
    function destroy(){canvas.removeEventListener('click',onClick);}
    return{mount,start,togglePause,restart,destroy};
  }
  global.GameArcade=global.GameArcade||{};global.GameArcade.createPhantomV2=createGame;
})(window);
