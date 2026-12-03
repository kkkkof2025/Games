/**
 * Lunar Lander V1 - Classic
 */
(function createLunarV1(global) {
  const C={bg:'#0a0a1a',ground:'#3a3a3a',pad:'#4caf50',ship:'#e0e0e0',flame:'#ff6600',text:'#c0c0e0',star:'#ffffff'};
  function createGame(){
    let canvas,ctx,w,h,setHud,setStatus,sX,sY,vX,vY,fuel,score,level,isRun,isPaused,gLoop,sLoop,padX,padW,stars,terrain,keys={};
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;genTerrain();reset();draw();setStatus('方向键控制，安全降落在绿色平台！');document.addEventListener('keydown',onKD);document.addEventListener('keyup',onKU);}
    function genTerrain(){stars=Array.from({length:50},()=>({x:Math.random()*960,y:Math.random()*300,s:Math.random()*2+1}));terrain=[];padW=80;padX=200+Math.random()*480;const gY=h-60;for(let x=0;x<=w;x+=20){if(x>=padX&&x<=padX+padW)terrain.push({x,y:gY});else terrain.push({x,y:gY-Math.random()*30});}}
    function reset(){sX=w/2;sY=50;vX=0;vY=0;fuel=100;score=0;level=1;isRun=false;isPaused=false;hud();}
    function hud(){setHud({score,lives:Math.round(fuel),level,state:isRun?(isPaused?'暂停':'飞行'):'空闲'});}
    function onKD(e){keys[e.key]=true;} function onKU(e){keys[e.key]=false;}
    function draw(){
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      stars.forEach(s=>{ctx.fillStyle=C.star;ctx.globalAlpha=0.5+Math.random()*0.5;ctx.fillRect(s.x,s.y,s.s,s.s);});ctx.globalAlpha=1;
      ctx.fillStyle=C.ground;ctx.beginPath();ctx.moveTo(0,h);terrain.forEach(p=>ctx.lineTo(p.x,p.y));ctx.lineTo(w,h);ctx.fill();
      ctx.fillStyle=C.pad;ctx.fillRect(padX,h-62,padW,4);
      ctx.fillStyle=C.ship;ctx.beginPath();ctx.moveTo(sX,sY-15);ctx.lineTo(sX-10,sY+10);ctx.lineTo(sX+10,sY+10);ctx.closePath();ctx.fill();
      if(isRun&&!isPaused&&keys['ArrowUp']&&fuel>0){ctx.fillStyle=C.flame;ctx.beginPath();ctx.moveTo(sX-5,sY+10);ctx.lineTo(sX,sY+10+10+Math.random()*8);ctx.lineTo(sX+5,sY+10);ctx.fill();}
      ctx.font='bold 16px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='left';ctx.fillText('高度: '+Math.round(h-60-sY)+'  速度: '+vY.toFixed(1)+'  燃料: '+Math.round(fuel)+'%',10,24);
    }
    function step(){
      if(!isRun||isPaused)return;
      if(keys['ArrowUp']&&fuel>0){vY-=0.15;fuel-=0.3;}if(keys['ArrowLeft'])vX-=0.08;if(keys['ArrowRight'])vX+=0.08;
      vY+=0.05;vX*=0.99;sX+=vX;sY+=vY;if(sX<10)sX=10;if(sX>w-10)sX=w-10;
      if(sY>=h-70){sY=h-70;if(sX>=padX&&sX<=padX+padW&&Math.abs(vY)<2&&Math.abs(vX)<1.5){score+=Math.round(fuel*10+(2-Math.abs(vY))*50);level++;const b=parseInt(localStorage.getItem('best-lunar-v1')||0);if(score>b)localStorage.setItem('best-lunar-v1',score);setStatus('安全着陆！');setTimeout(()=>{genTerrain();sX=w/2;sY=50;vX=0;vY=0;fuel=Math.max(30,100-level*5);draw();},2000);}else{isRun=false;setStatus('坠毁！速度过快或未在平台上');const b=parseInt(localStorage.getItem('best-lunar-v1')||0);if(score>b)localStorage.setItem('best-lunar-v1',score);}hud();}
      if(fuel<0)fuel=0;hud();draw();
    }
    function start(){reset();genTerrain();isRun=true;gLoop=setInterval(step,30);hud();draw();setStatus('着陆开始！');}
    function togglePause(){isPaused=!isPaused;hud();}
    function restart(){clearInterval(gLoop);reset();genTerrain();draw();setStatus('点击开始！');}
    function destroy(){clearInterval(gLoop);document.removeEventListener('keydown',onKD);document.removeEventListener('keyup',onKU);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.LunarArcade=global.LunarArcade||{};global.LunarArcade.createV1=createGame;
})(window);