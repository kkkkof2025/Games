/**
 * Crystal Catch V1 - Collection Mode
 */
(function createCrystalV1(global) {
  const C={bg:'#0a1a2e',player:'#00bcd4',crystal:'#ff9800',wall:'#1a2a3e',text:'#c0e0ff',collected:'#4caf50'};
  const R=15,CO=20;
  function createGame(){
    let canvas,ctx,w,h,cw,ch,maze,pR,pC,crystals,score,level,isRun,setHud,setStatus;
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;cw=w/CO;ch=h/R;reset();draw();setStatus('方向键/WASD移动，收集所有水晶！');document.addEventListener('keydown',onKey);}
    function reset(){maze=null;pR=1;pC=1;crystals=[];score=0;level=1;isRun=false;hud();}
    function genLevel(){
      maze=Array.from({length:R},()=>Array(CO).fill(1));
      function carve(r,c){maze[r][c]=0;const dirs=[[0,2],[0,-2],[2,0],[-2,0]].sort(()=>Math.random()-0.5);for(const[dr,dc]of dirs){const nr=r+dr,nc=c+dc;if(nr>0&&nr<R-1&&nc>0&&nc<CO-1&&maze[nr][nc]===1){maze[r+dr/2][c+dc/2]=0;carve(nr,nc);}}}
      carve(1,1);pR=1;pC=1;
      crystals=[];const spots=[];for(let r=1;r<R-1;r++)for(let c=1;c<CO-1;c++)if(maze[r][c]===0&&!(r===1&&c===1))spots.push({r,c});
      spots.sort(()=>Math.random()-0.5);const cnt=Math.min(5+level,spots.length);for(let i=0;i<cnt;i++)crystals.push({r:spots[i].r,c:spots[i].c,got:false});
    }
    function hud(){const left=crystals.filter(c=>!c.got).length;setHud({score,lives:left,level,state:isRun?'收集中':'空闲'});}
    function draw(){
      if(!maze){ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);ctx.font='bold 28px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';ctx.fillText('点击开始收集水晶',w/2,h/2);return;}
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      for(let r=0;r<R;r++)for(let c=0;c<CO;c++){ctx.fillStyle=maze[r][c]===1?C.wall:C.bg;ctx.fillRect(c*cw,r*ch,cw,ch);}
      crystals.forEach(cr=>{if(!cr.got){ctx.fillStyle=C.crystal;const cx=cr.c*cw+cw/2,cy=cr.r*ch+ch/2;ctx.beginPath();ctx.moveTo(cx,cy-ch*0.3);ctx.lineTo(cx+cw*0.2,cy);ctx.lineTo(cx,cy+ch*0.3);ctx.lineTo(cx-cw*0.2,cy);ctx.closePath();ctx.fill();}});
      ctx.fillStyle=C.player;ctx.beginPath();ctx.arc(pC*cw+cw/2,pR*ch+ch/2,Math.min(cw,ch)/3,0,Math.PI*2);ctx.fill();
      const left=crystals.filter(c=>!c.got).length;ctx.font='bold 16px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='left';ctx.fillText('水晶: '+left+'  分数: '+score,10,20);
    }
    function onKey(e){
      if(!isRun)return;let dr=0,dc=0;
      if(e.key==='ArrowUp'||e.key==='w'||e.key==='W')dr=-1;else if(e.key==='ArrowDown'||e.key==='s'||e.key==='S')dr=1;else if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A')dc=-1;else if(e.key==='ArrowRight'||e.key==='d'||e.key==='D')dc=1;else return;
      e.preventDefault();const nr=pR+dr,nc=pC+dc;
      if(nr>=0&&nr<R&&nc>=0&&nc<CO&&maze[nr][nc]===0){pR=nr;pC=nc;
        crystals.forEach(cr=>{if(!cr.got&&cr.r===pR&&cr.c===pC){cr.got=true;score+=10;}});
        const left=crystals.filter(c=>!c.got).length;
        if(left===0){level++;score+=50;const b=parseInt(localStorage.getItem('best-crystal-v1')||0);if(score>b)localStorage.setItem('best-crystal-v1',score);setStatus('关卡'+level+'完成！');setTimeout(()=>{genLevel();hud();draw();},1000);}
        hud();draw();}
    }
    function start(){reset();genLevel();isRun=true;hud();draw();setStatus('收集开始！');}
    function togglePause(){}
    function restart(){reset();draw();setStatus('点击开始！');}
    function destroy(){document.removeEventListener('keydown',onKey);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.CrystalArcade=global.CrystalArcade||{};global.CrystalArcade.createV1=createGame;
})(window);