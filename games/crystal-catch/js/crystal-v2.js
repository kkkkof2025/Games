/**
 * Crystal Catch V2 - Chase Mode (with enemies)
 */
(function createCrystalV2(global) {
  const C={bg:'#0a1a2e',player:'#00bcd4',crystal:'#ff9800',enemy:'#ff1744',wall:'#1a2a3e',text:'#c0e0ff'};
  const R=15,CO=20;
  function createGame(){
    let canvas,ctx,w,h,cw,ch,maze,pR,pC,crystals,enemies,score,level,lives,isRun,isPaused,gLoop,eLoop,setHud,setStatus;
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;cw=w/CO;ch=h/R;reset();draw();setStatus('方向键移动，收集水晶，躲避红色敌人！');document.addEventListener('keydown',onKey);}
    function reset(){maze=null;pR=1;pC=1;crystals=[];enemies=[];score=0;level=1;lives=3;isRun=false;isPaused=false;hud();}
    function genLevel(){
      maze=Array.from({length:R},()=>Array(CO).fill(1));
      function carve(r,c){maze[r][c]=0;const dirs=[[0,2],[0,-2],[2,0],[-2,0]].sort(()=>Math.random()-0.5);for(const[dr,dc]of dirs){const nr=r+dr,nc=c+dc;if(nr>0&&nr<R-1&&nc>0&&nc<CO-1&&maze[nr][nc]===1){maze[r+dr/2][c+dc/2]=0;carve(nr,nc);}}}
      carve(1,1);pR=1;pC=1;
      const spots=[];for(let r=1;r<R-1;r++)for(let c=1;c<CO-1;c++)if(maze[r][c]===0&&!(r===1&&c===1))spots.push({r,c});
      spots.sort(()=>Math.random()-0.5);
      crystals=[];const cc=Math.min(5+level,Math.floor(spots.length*0.5));for(let i=0;i<cc;i++)crystals.push({r:spots[i].r,c:spots[i].c,got:false});
      enemies=[];const ec=Math.min(1+Math.floor(level/2),3);for(let i=0;i<ec;i++){const s=spots[cc+i];if(s)enemies.push({r:s.r,c:s.c});}
    }
    function hud(){const left=crystals.filter(c=>!c.got).length;setHud({score,lives,level,state:isRun?(isPaused?'暂停':'追逐中'):'空闲'});}
    function draw(){
      if(!maze){ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);ctx.font='bold 28px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';ctx.fillText('追逐模式 - 点击开始',w/2,h/2);return;}
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      for(let r=0;r<R;r++)for(let c=0;c<CO;c++){ctx.fillStyle=maze[r][c]===1?C.wall:C.bg;ctx.fillRect(c*cw,r*ch,cw,ch);}
      crystals.forEach(cr=>{if(!cr.got){ctx.fillStyle=C.crystal;const cx=cr.c*cw+cw/2,cy=cr.r*ch+ch/2;ctx.beginPath();ctx.moveTo(cx,cy-ch*0.3);ctx.lineTo(cx+cw*0.2,cy);ctx.lineTo(cx,cy+ch*0.3);ctx.lineTo(cx-cw*0.2,cy);ctx.closePath();ctx.fill();}});
      enemies.forEach(en=>{ctx.fillStyle=C.enemy;ctx.beginPath();ctx.arc(en.c*cw+cw/2,en.r*ch+ch/2,Math.min(cw,ch)/3,0,Math.PI*2);ctx.fill();});
      ctx.fillStyle=C.player;ctx.beginPath();ctx.arc(pC*cw+cw/2,pR*ch+ch/2,Math.min(cw,ch)/3,0,Math.PI*2);ctx.fill();
      const left=crystals.filter(c=>!c.got).length;ctx.font='bold 16px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='left';ctx.fillText('水晶: '+left+'  生命: '+lives+'  分数: '+score,10,20);
    }
    function moveEnemies(){
      enemies.forEach(en=>{const dirs=[[0,1],[0,-1],[1,0],[-1,0]].sort(()=>Math.random()-0.5);
        for(const[dr,dc]of dirs){const nr=en.r+dr,nc=en.c+dc;if(nr>=0&&nr<R&&nc>=0&&nc<CO&&maze[nr][nc]===0){
          const distN=Math.abs(nr-pR)+Math.abs(nc-pC);const distC=Math.abs(en.r-pR)+Math.abs(en.c-pC);
          if(distN<=distC||Math.random()<0.3){en.r=nr;en.c=nc;}break;}}
        if(en.r===pR&&en.c===pC){lives--;if(lives<=0){isRun=false;clearInterval(gLoop);clearInterval(eLoop);const b=parseInt(localStorage.getItem('best-crystal-v2')||0);if(score>b)localStorage.setItem('best-crystal-v2',score);setStatus('被抓住！得分: '+score);}else{pR=1;pC=1;}hud();}
      });
      draw();
    }
    function onKey(e){
      if(!isRun||isPaused)return;let dr=0,dc=0;
      if(e.key==='ArrowUp'||e.key==='w'||e.key==='W')dr=-1;else if(e.key==='ArrowDown'||e.key==='s'||e.key==='S')dr=1;else if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A')dc=-1;else if(e.key==='ArrowRight'||e.key==='d'||e.key==='D')dc=1;else return;
      e.preventDefault();const nr=pR+dr,nc=pC+dc;
      if(nr>=0&&nr<R&&nc>=0&&nc<CO&&maze[nr][nc]===0){pR=nr;pC=nc;
        crystals.forEach(cr=>{if(!cr.got&&cr.r===pR&&cr.c===pC){cr.got=true;score+=15;}});
        enemies.forEach(en=>{if(en.r===pR&&en.c===pC){lives--;if(lives<=0){isRun=false;clearInterval(gLoop);clearInterval(eLoop);const b=parseInt(localStorage.getItem('best-crystal-v2')||0);if(score>b)localStorage.setItem('best-crystal-v2',score);setStatus('被抓住！得分: '+score);}else{pR=1;pC=1;}}});
        const left=crystals.filter(c=>!c.got).length;
        if(left===0&&lives>0){level++;score+=80;const b=parseInt(localStorage.getItem('best-crystal-v2')||0);if(score>b)localStorage.setItem('best-crystal-v2',score);setStatus('关卡'+level+'完成！');setTimeout(()=>{genLevel();hud();draw();},1000);}
        hud();draw();}
    }
    function start(){reset();genLevel();isRun=true;gLoop=setInterval(()=>{if(isRun&&!isPaused)draw();},50);eLoop=setInterval(()=>{if(isRun&&!isPaused)moveEnemies();},500);hud();draw();setStatus('追逐模式开始！');}
    function togglePause(){isPaused=!isPaused;hud();}
    function restart(){clearInterval(gLoop);clearInterval(eLoop);reset();draw();setStatus('点击开始！');}
    function destroy(){clearInterval(gLoop);clearInterval(eLoop);document.removeEventListener('keydown',onKey);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.CrystalArcade=global.CrystalArcade||{};global.CrystalArcade.createV2=createGame;
})(window);