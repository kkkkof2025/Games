/**
 * Phantom Path V1 - Classic Mode
 * 幻影路径：记住光点闪烁的路径并还原
 */
(function createPhantomV1(global) {
  const COLORS = { bg:'#0a0a1a', grid:'#1e293b', path:'#22c55e', player:'#fbbf24', text:'#e2e8f0' };
  const G_SIZE=5, S=80;

  function createGame() {
    let canvas, ctx, w, h;
    let path, currentStep, showing, playerPath, score, level, showingIndex;
    let isRunning, isPaused;
    let setHud, setStatus, animId;

    function mount(o){
      canvas=o.canvas;ctx=canvas.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;
      canvas.width=960;canvas.height=540;w=960;h=540;
      setup();canvas.addEventListener('click',onClick);
      setStatus('观察光点路径并还原');
    }

    function setup(){
      path=[];currentStep=0;showing=true;playerPath=[];score=0;level=1;showingIndex=0;
      generatePath();isRunning=false;isPaused=false;
      updateHud();
    }

    function generatePath(){
      path=[];const len=3+level;
      let x=Math.floor(Math.random()*G_SIZE),y=Math.floor(Math.random()*G_SIZE);
      path.push({x,y});
      const dirs=[[0,1],[0,-1],[1,0],[-1,0]];
      for(let i=1;i<len;i++){
        const valid=[];
        for(const[dr,dc] of dirs){
          const nx=x+dr,ny=y+dc;
          if(nx>=0&&nx<G_SIZE&&ny>=0&&ny<G_SIZE&&!path.some(p=>p.x===nx&&p.y===ny))valid.push({x:nx,y:ny});
        }
        if(valid.length===0)break;
        const next=valid[Math.floor(Math.random()*valid.length)];
        path.push(next);x=next.x;y=next.y;
      }
      showing=true;showingIndex=0;playerPath=[];
    }

    function updateHud(){setHud({score,level,state:isRunning?(isPaused?'暂停':showing?'观察中':'输入中'):'空闲'});}

    function draw(){
      ctx.fillStyle=COLORS.bg;ctx.fillRect(0,0,w,h);
      const ox=w/2-(G_SIZE*S)/2,oy=40;
      ctx.fillStyle=COLORS.text;ctx.font='bold 20px "Chakra Petch",sans-serif';ctx.textAlign='center';
      ctx.fillText('幻影路径 V1 - 第'+level+'关',w/2,25);

      for(let r=0;r<G_SIZE;r++)for(let c=0;c<G_SIZE;c++){
        const x=ox+c*S,y=oy+r*S;
        const isPath=path.some(p=>p.x===c&&p.y===r);
        const isPlayer=playerPath.some(p=>p.x===c&&p.y===r);
        const isShowing=showing&&showingIndex<path.length&&path[showingIndex].x===c&&path[showingIndex].y===r;
        
        if(isShowing) ctx.fillStyle='#22c55e';
        else if(isPlayer) ctx.fillStyle='#fbbf24';
        else if(isPath) ctx.fillStyle='#1a3a2e';
        else ctx.fillStyle='#132238';
        
        ctx.fillRect(x+2,y+2,S-4,S-4);
        ctx.strokeStyle='#334155';ctx.lineWidth=1;ctx.strokeRect(x,y,S,S);
        
        if(isPath){
          const idx=path.findIndex(p=>p.x===c&&p.y===r);
          ctx.fillStyle='#64748b';ctx.font='bold 16px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
          ctx.fillText(String(idx+1),x+S/2,y+S/2);
        }
      }
    }

    function startShowing(){
      showing=true;showingIndex=0;
      function showStep(){
        if(!isRunning||!showing)return;
        draw();
        if(showingIndex<path.length-1){showingIndex++;setTimeout(showStep,600+300*showingIndex);}
        else{setTimeout(()=>{showing=false;playerPath=[];setStatus('现在点击格子还原路径！');updateHud();draw();},400);}
      }
      setTimeout(showStep,500);
    }

    function onClick(e){
      if(!isRunning||isPaused||showing)return;
      const rect=canvas.getBoundingClientRect();const scaleX=w/rect.width,scaleY=h/rect.height;
      const mx=(e.clientX-rect.left)*scaleX,my=(e.clientY-rect.top)*scaleY;
      const ox=w/2-(G_SIZE*S)/2,oy=40;
      const c=Math.floor((mx-ox)/S),r=Math.floor((my-oy)/S);
      if(r<0||r>=G_SIZE||c<0||c>=G_SIZE)return;
      const next=path[playerPath.length];
      if(c===next.x&&r===next.y){
        playerPath.push({x:c,y:r});draw();
        if(playerPath.length===path.length){
          score+=100*level;
          const b=parseInt(localStorage.getItem('best-phantom-path-v1')||'0');
          if(score>b)localStorage.setItem('best-phantom-path-v1',score);
          level++;generatePath();setStatus('正确！进入第'+level+'关');updateHud();draw();setTimeout(startShowing,500);
        }
      }else{
        setStatus('错误！重新观察...');
        setTimeout(()=>{playerPath=[];generatePath();setTimeout(startShowing,500);},500);
      }
    }

    function start(){if(isRunning)return;setup();isRunning=true;setStatus('观察光点路径');updateHud();draw();setTimeout(startShowing,500);}
    function togglePause(){if(!isRunning)return;isPaused=!isPaused;setStatus(isPaused?'暂停':'继续');}
    function restart(){isRunning=false;setup();draw();setStatus('按"开始"');}
    function destroy(){canvas.removeEventListener('click',onClick);}
    return{mount,start,togglePause,restart,destroy};
  }
  global.GameArcade=global.GameArcade||{};global.GameArcade.createPhantomV1=createGame;
})(window);
