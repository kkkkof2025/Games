/**
 * Maze V2 - Fog of War
 */
(function createMazeV2(global) {
  const C={bg:'#050d05',wall:'#2a4a2a',path:'#0a1a0a',player:'#00e676',goal:'#ffab00',fog:'#050d05',text:'#c0f0c0'};
  const R=15,CO=20,VIS=3;
  function createGame(){
    let canvas,ctx,w,h,cw,ch,maze,pR,pC,gR,gC,score,level,steps,isRun,setHud,setStatus;
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;cw=w/CO;ch=h/R;reset();draw();setStatus('迷雾模式 - 只能看到周围区域！');document.addEventListener('keydown',onKey);}
    function reset(){maze=null;pR=1;pC=1;score=0;level=1;steps=0;isRun=false;hud();}
    function genMaze(){
      maze=Array.from({length:R},()=>Array(CO).fill(1));
      function carve(r,c){maze[r][c]=0;const dirs=[[0,2],[0,-2],[2,0],[-2,0]].sort(()=>Math.random()-0.5);for(const[dr,dc]of dirs){const nr=r+dr,nc=c+dc;if(nr>0&&nr<R-1&&nc>0&&nc<CO-1&&maze[nr][nc]===1){maze[r+dr/2][c+dc/2]=0;carve(nr,nc);}}}
      carve(1,1);pR=1;pC=1;gR=R-2;gC=CO-2;maze[gR][gC]=0;steps=0;
    }
    function hud(){setHud({score,lives:steps,level,state:isRun?'探索中':'空闲'});}
    function draw(){
      if(!maze){ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);ctx.font='bold 28px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';ctx.fillText('迷雾迷宫 - 点击开始',w/2,h/2);return;}
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      for(let r=0;r<R;r++)for(let c=0;c<CO;c++){const dist=Math.sqrt((r-pR)**2+(c-pC)**2);
        if(dist<=VIS){ctx.fillStyle=maze[r][c]===1?C.wall:C.path;ctx.fillRect(c*cw,r*ch,cw,ch);if(r===gR&&c===gC){ctx.fillStyle=C.goal;ctx.fillRect(c*cw+2,r*ch+2,cw-4,ch-4);}}
        else{ctx.fillStyle=C.fog;ctx.fillRect(c*cw,r*ch,cw,ch);}
      }
      const grd=ctx.createRadialGradient(pC*cw+cw/2,pR*ch+ch/2,cw*VIS*0.6,pC*cw+cw/2,pR*ch+ch/2,cw*VIS*1.2);grd.addColorStop(0,'rgba(5,13,5,0)');grd.addColorStop(1,'rgba(5,13,5,1)');ctx.fillStyle=grd;ctx.fillRect(0,0,w,h);
      ctx.fillStyle=C.player;ctx.beginPath();ctx.arc(pC*cw+cw/2,pR*ch+ch/2,Math.min(cw,ch)/3,0,Math.PI*2);ctx.fill();
      ctx.font='bold 16px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='left';ctx.fillText('步数: '+steps+'  视野: '+VIS,10,20);
    }
    function onKey(e){
      if(!isRun)return;let dr=0,dc=0;
      if(e.key==='ArrowUp'||e.key==='w'||e.key==='W')dr=-1;else if(e.key==='ArrowDown'||e.key==='s'||e.key==='S')dr=1;else if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A')dc=-1;else if(e.key==='ArrowRight'||e.key==='d'||e.key==='D')dc=1;else return;
      e.preventDefault();const nr=pR+dr,nc=pC+dc;
      if(nr>=0&&nr<R&&nc>=0&&nc<CO&&maze[nr][nc]===0){pR=nr;pC=nc;steps++;
        if(pR===gR&&pC===gC){score+=Math.max(15,150-steps);level++;const b=parseInt(localStorage.getItem('best-maze-v2')||0);if(score>b)localStorage.setItem('best-maze-v2',score);genMaze();}
        hud();draw();}
    }
    function start(){reset();genMaze();isRun=true;hud();draw();setStatus('迷雾中找到出口！');}
    function togglePause(){}
    function restart(){reset();draw();setStatus('点击开始！');}
    function destroy(){document.removeEventListener('keydown',onKey);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.MazeArcade=global.MazeArcade||{};global.MazeArcade.createV2=createGame;
})(window);