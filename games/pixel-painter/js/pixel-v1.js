/**
 * Pixel Painter V1 - Free Draw
 */
(function createPixelV1(global) {
  const C={bg:'#1a1a2e',grid:'#2a2a4a',text:'#e0e0f0'};
  const PAL=['#e040fb','#00e5ff','#ff5722','#4caf50','#ffeb3b','#7c4dff','#ff4081','#00bfa5','#ffffff','#607d8b'];
  const GS=16;
  function createGame(){
    let canvas,ctx,w,h,cs,ox,oy,grid,curCol,isRun,setHud,setStatus,isDraw=false;
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;cs=Math.floor(Math.min(w*0.7,h*0.8)/GS);ox=(w-GS*cs)/2;oy=(h-GS*cs)/2;reset();draw();setStatus('选择颜色，点击或拖拽绘制！');canvas.addEventListener('mousedown',onMD);canvas.addEventListener('mousemove',onMM);canvas.addEventListener('click',onClick);document.addEventListener('mouseup',()=>{isDraw=false;});}
    function reset(){grid=Array.from({length:GS},()=>Array(GS).fill(null));curCol=PAL[0];isRun=true;hud();}
    function hud(){setHud({score:0,lives:PAL.length,level:1,state:'绘制中'});}
    function paint(e){const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;const x=(e.clientX-rect.left)*sx,y=(e.clientY-rect.top)*sy;const c=Math.floor((x-ox)/cs),r=Math.floor((y-oy)/cs);if(r>=0&&r<GS&&c>=0&&c<GS){grid[r][c]=curCol;draw();}}
    function onMD(e){isDraw=true;paint(e);}
    function onMM(e){if(isDraw)paint(e);}
    function onClick(e){
      const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;const x=(e.clientX-rect.left)*sx,y=(e.clientY-rect.top)*sy;
      const palY=oy+GS*cs+20;
      for(let i=0;i<PAL.length;i++){const px=ox+i*36;if(x>=px&&x<=px+30&&y>=palY&&y<=palY+30){curCol=PAL[i];draw();return;}}
      if(x>=ox+GS*cs-80&&x<=ox+GS*cs&&y>=20&&y<=50){grid=Array.from({length:GS},()=>Array(GS).fill(null));draw();}
    }
    function draw(){
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      for(let r=0;r<GS;r++)for(let c=0;c<GS;c++){const tx=ox+c*cs,ty=oy+r*cs;ctx.fillStyle=grid[r][c]||'#1a1a2e';ctx.fillRect(tx,ty,cs,cs);ctx.strokeStyle=C.grid;ctx.lineWidth=0.5;ctx.strokeRect(tx,ty,cs,cs);}
      const palY=oy+GS*cs+20;
      for(let i=0;i<PAL.length;i++){const px=ox+i*36;ctx.fillStyle=PAL[i];ctx.beginPath();ctx.roundRect(px,palY,30,30,4);ctx.fill();if(PAL[i]===curCol){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();}}
      ctx.fillStyle='#ff5722';ctx.beginPath();ctx.roundRect(ox+GS*cs-80,20,80,30,6);ctx.fill();ctx.font='bold 14px Chakra Petch';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText('清空',ox+GS*cs-40,40);
      ctx.font='bold 14px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='left';ctx.fillText('当前颜色',ox,palY+55);ctx.fillStyle=curCol;ctx.fillRect(ox+80,palY+42,20,20);
    }
    function start(){reset();draw();setStatus('开始绘制！');}
    function togglePause(){}
    function restart(){reset();draw();setStatus('画布已清空！');}
    function destroy(){canvas.removeEventListener('mousedown',onMD);canvas.removeEventListener('mousemove',onMM);canvas.removeEventListener('click',onClick);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.PixelArcade=global.PixelArcade||{};global.PixelArcade.createV1=createGame;
})(window);