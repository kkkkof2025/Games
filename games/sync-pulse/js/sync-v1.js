/**
 * Sync Pulse V1 - Single Track
 */
(function createSyncV1(global) {
  const C={bg:'#1a0a2e',track:'#2a1a3e',pulse:'#e040fb',target:'#00e5ff',hit:'#4caf50',miss:'#ff5722',text:'#e0c0ff'};
  function createGame(){
    let canvas,ctx,w,h,setHud,setStatus,pulses,score,combo,level,isRun,isPaused,gLoop,sTimer,tX;
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;tX=w*0.65;reset();draw();setStatus('脉冲到达目标区域时点击！');canvas.addEventListener('click',onClick);}
    function reset(){pulses=[];score=0;combo=0;level=1;isRun=false;isPaused=false;hud();}
    function hud(){setHud({score,lives:combo,level,state:isRun?'同步中':'空闲'});}
    function draw(){
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);const tY=h/2;
      ctx.fillStyle=C.track;ctx.fillRect(0,tY-30,w,60);
      ctx.fillStyle=C.target+'40';ctx.fillRect(tX-30,tY-30,60,60);ctx.strokeStyle=C.target;ctx.lineWidth=2;ctx.strokeRect(tX-30,tY-30,60,60);
      pulses.forEach(p=>{ctx.fillStyle=p.hit?C.hit:(p.miss?C.miss:C.pulse);ctx.beginPath();ctx.arc(p.x,tY,18,0,Math.PI*2);ctx.fill();if(p.hit){ctx.font='bold 14px Chakra Petch';ctx.fillStyle=C.hit;ctx.textAlign='center';ctx.fillText('+'+p.pts,p.x,tY-25);}if(!p.hit&&!p.miss)p.x+=2+level*0.3;if(p.x>w+20&&!p.hit&&!p.miss){p.miss=true;combo=0;}});
      pulses=pulses.filter(p=>p.x<w+50);
      ctx.font='bold 28px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';ctx.fillText(score,w/2,40);
      if(combo>1){ctx.font='bold 18px Chakra Petch';ctx.fillStyle=C.hit;ctx.fillText(combo+'x 连击!',w/2,68);}
    }
    function onClick(e){
      if(!isRun||isPaused)return;let closest=null,cDist=Infinity;
      pulses.forEach(p=>{if(!p.hit&&!p.miss){const d=Math.abs(p.x-tX);if(d<cDist){cDist=d;closest=p;}}});
      if(closest&&cDist<50){closest.hit=true;combo++;const pts=cDist<15?30:(cDist<30?20:10);closest.pts=pts*Math.max(1,Math.floor(combo/3));score+=closest.pts;if(score>level*100)level++;const b=parseInt(localStorage.getItem('best-sync-v1')||0);if(score>b)localStorage.setItem('best-sync-v1',score);}else{combo=0;}
      hud();draw();
    }
    function spawnP(){if(!isRun||isPaused)return;pulses.push({x:-20,hit:false,miss:false,pts:0});}
    function start(){reset();isRun=true;gLoop=setInterval(()=>{if(isRun&&!isPaused)draw();},30);sTimer=setInterval(spawnP,Math.max(400,1200-level*80));hud();draw();setStatus('同步开始！');}
    function togglePause(){isPaused=!isPaused;hud();}
    function restart(){clearInterval(gLoop);clearInterval(sTimer);reset();draw();setStatus('点击开始！');}
    function destroy(){clearInterval(gLoop);clearInterval(sTimer);canvas.removeEventListener('click',onClick);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.SyncArcade=global.SyncArcade||{};global.SyncArcade.createV1=createGame;
})(window);