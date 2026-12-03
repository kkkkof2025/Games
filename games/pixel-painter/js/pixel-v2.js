/**
 * Pixel Painter V2 - Timed Copy
 */
(function createPixelV2(global) {
  const C={bg:'#1a1a2e',grid:'#2a2a4a',text:'#e0e0f0',correct:'#4caf50',wrong:'#ff5722'};
  const PAL=['#e040fb','#00e5ff','#ff5722','#4caf50','#ffeb3b','#7c4dff'];
  const GS=8;
  function createGame(){
    let canvas,ctx,w,h,cs,ox,oy,target,grid,curCol,score,level,timeLeft,isRun,tLoop,setHud,setStatus;
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;cs=Math.floor(Math.min(w*0.35,h*0.6)/GS);ox=w*0.05;oy=(h-GS*cs)/2;reset();draw();setStatus('限时复制目标图案！');canvas.addEventListener('click',onClick);}
    function genTarget(){target=Array.from({length:GS},()=>Array.from({length:GS},()=>Math.random()<0.4?PAL[Math.floor(Math.random()*PAL.length)]:null));}
    function reset(){grid=Array.from({length:GS},()=>Array(GS).fill(null));curCol=PAL[0];score=0;level=1;timeLeft=30;isRun=false;genTarget();hud();}
    function hud(){setHud({score,lives:timeLeft,level,state:isRun?timeLeft+'秒':'空闲'});}
    function checkMatch(){let c=0,t=0;for(let r=0;r<GS;r++)for(let i=0;i<GS;i++){if(target[r][i]){t++;if(grid[r][i]===target[r][i])c++;}}return{correct:c,total:t};}
    function draw(){
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      ctx.font='bold 18px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';ctx.fillText('目标图案',ox+GS*cs/2,oy-15);
      for(let r=0;r<GS;r++)for(let c=0;c<GS;c++){const tx=ox+c*cs,ty=oy+r*cs;ctx.fillStyle=target[r][c]||'#1a1a2e';ctx.fillRect(tx,ty,cs,cs);ctx.strokeStyle=C.grid;ctx.lineWidth=0.5;ctx.strokeRect(tx,ty,cs,cs);}
      const g2X=ox+GS*cs+60;ctx.fillText('你的画作',g2X+GS*cs/2,oy-15);
      for(let r=0;r<GS;r++)for(let c=0;c<GS;c++){const tx=g2X+c*cs,ty=oy+r*cs;ctx.fillStyle=grid[r][c]||'#1a1a2e';ctx.fillRect(tx,ty,cs,cs);if(target[r][c]&&grid[r][c]){ctx.strokeStyle=grid[r][c]===target[r][c]?C.correct:C.wrong;ctx.lineWidth=2;ctx.strokeRect(tx,ty,cs,cs);}else{ctx.strokeStyle=C.grid;ctx.lineWidth=0.5;ctx.strokeRect(tx,ty,cs,cs);}}
      const palY=oy+GS*cs+20;
      for(let i=0;i<PAL.length;i++){const px=g2X+i*36;ctx.fillStyle=PAL[i];ctx.beginPath();ctx.roundRect(px,palY,30,30,4);ctx.fill();if(PAL[i]===curCol){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();}}
      ctx.fillStyle='#607d8b';ctx.beginPath();ctx.roundRect(g2X+PAL.length*36,palY,30,30,4);ctx.fill();ctx.font='bold 12px Chakra Petch';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText('擦',g2X+PAL.length*36+15,palY+20);
      const m=checkMatch();ctx.font='bold 16px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';ctx.fillText('匹配: '+m.correct+'/'+m.total,w/2,oy+GS*cs+60);
    }
    function onClick(e){
      const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;const x=(e.clientX-rect.left)*sx,y=(e.clientY-rect.top)*sy;
      const g2X=ox+GS*cs+60;const c=Math.floor((x-g2X)/cs),r=Math.floor((y-oy)/cs);
      if(r>=0&&r<GS&&c>=0&&c<GS){grid[r][c]=curCol==='eraser'?null:curCol;draw();const m=checkMatch();if(m.correct===m.total&&m.total>0){score+=m.total*10+timeLeft*5;level++;const b=parseInt(localStorage.getItem('best-pixel-v2')||0);if(score>b)localStorage.setItem('best-pixel-v2',score);setStatus('完美匹配！');setTimeout(()=>{grid=Array.from({length:GS},()=>Array(GS).fill(null));genTarget();timeLeft=30;draw();},1500);}return;}
      const palY=oy+GS*cs+20;
      for(let i=0;i<PAL.length;i++){const px=g2X+i*36;if(x>=px&&x<=px+30&&y>=palY&&y<=palY+30){curCol=PAL[i];draw();return;}}
      if(x>=g2X+PAL.length*36&&x<=g2X+PAL.length*36+30&&y>=palY&&y<=palY+30){curCol='eraser';draw();}
    }
    function start(){reset();isRun=true;tLoop=setInterval(()=>{if(isRun){timeLeft--;hud();if(timeLeft<=0){isRun=false;clearInterval(tLoop);setStatus('时间到！得分: '+score);}}},1000);hud();draw();setStatus('限时挑战开始！');}
    function togglePause(){}
    function restart(){clearInterval(tLoop);reset();draw();setStatus('点击开始！');}
    function destroy(){clearInterval(tLoop);canvas.removeEventListener('click',onClick);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.PixelArcade=global.PixelArcade||{};global.PixelArcade.createV2=createGame;
})(window);