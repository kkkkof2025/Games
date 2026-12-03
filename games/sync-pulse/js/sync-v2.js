/**
 * Sync Pulse V2 - Dual Track
 */
(function createSyncV2(global) {
  const C={bg:'#1a0a2e',track:'#2a1a3e',p1:'#e040fb',p2:'#00e5ff',target:'#ffeb3b',hit:'#4caf50',miss:'#ff5722',text:'#e0c0ff'};
  function createGame(){
    let canvas,ctx,w,h,setHud,setStatus,pulses,score,combo,level,isRun,isPaused,gLoop,sTimer,tX;
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;tX=w*0.65;reset();draw();setStatus('空格=上轨，点击=下轨！');canvas.addEventListener('click',onBottom);document.addEventListener('keydown',onKey);}
    function reset(){pulses=[];score=0;combo=0;level=1;isRun=false;isPaused=false;hud();}
    function hud(){setHud({score,lives:combo,level,state:isRun?'双轨同步':'空闲'});}
    function draw(){
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      const t1Y=h*0.33,t2Y=h*0.67;
      ctx.fillStyle=C.track;ctx.fillRect(0,t1Y-25,w,50);ctx.fillRect(0,t2Y-25,w,50);
      ctx.fillStyle=C.target+'40';ctx.fillRect(tX-30,t1Y-25,60,50);ctx.fillRect(tX-30,t2Y-25,60,50);
      ctx.strokeStyle=C.target;ctx.lineWidth=2;ctx.strokeRect(tX-30,t1Y-25,60,50);ctx.strokeRect(tX-30,t2Y-25,60,50);
      pulses.forEach(p=>{const tY=p.track===0?t1Y:t2Y;ctx.fillStyle=p.hit?C.hit:(p.miss?C.miss:(p.track===0?C.p1:C.p2));ctx.beginPath();ctx.arc(p.x,tY,16,0,Math.PI*2);ctx.fill();if(p.hit){ctx.font='bold 14px Chakra Petch';ctx.fillStyle=C.hit;ctx.textAlign='center';ctx.fillText('+'+p.pts,p.x,tY-22);}if(!p.hit&&!p.miss)p.x+=2.5+level*0.3;if(p.x>w+20&&!p.hit&&!p.miss){p.miss=true;combo=0;}});
      pulses=pulses.filter(p=>p.x<w+50);
      ctx.font='bold 28px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';ctx.fillText(score,w/2,40);
      if(combo>1){ctx.font='bold 18px Chakra Petch';ctx.fillStyle=C.hit;ctx.fillText(combo+'x 连击!',w/2,68);}
      ctx.font='bold 12px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='left';ctx.fillText('空格=上轨  点击=下轨',10,h-10);
    }
    function hitTrack(track){
      if(!isRun||isPaused)return;const tY=track===0?h*0.33:h*0.67;let closest=null,cDist=Infinity;
      pulses.forEach(p=>{if(!p.hit&&!p.miss&&p.track===track){const d=Math.abs(p.x-tX);if(d<cDist){cDist=d;closest=p;}}});
      if(closest&&cDist<50){closest.hit=true;combo++;const pts=cDist<15?30:(cDist<30?20:10);closest.pts=pts*Math.max(1,Math.floor(combo/3));score+=closest.pts;if(score>level*120)level++;const b=parseInt(localStorage.getItem('best-sync-v2')||0);if(score>b)localStorage.setItem('best-sync-v2',score);}else{combo=0;}hud();draw();
    }
    function onBottom(e){hitTrack(1);}
    function onKey(e){if(e.key===' '){e.preventDefault();hitTrack(0);}}
    function spawnP(){if(!isRun||isPaused)return;pulses.push({x:-20,track:Math.random()<0.5?0:1,hit:false,miss:false,pts:0});}
    function start(){reset();isRun=true;gLoop=setInterval(()=>{if(isRun&&!isPaused)draw();},30);sTimer=setInterval(spawnP,Math.max(350,1000-level*70));hud();draw();setStatus('双轨同步开始！');}
    function togglePause(){isPaused=!isPaused;hud();}
    function restart(){clearInterval(gLoop);clearInterval(sTimer);reset();draw();setStatus('点击开始！');}
    function destroy(){clearInterval(gLoop);clearInterval(sTimer);canvas.removeEventListener('click',onBottom);document.removeEventListener('keydown',onKey);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.SyncArcade=global.SyncArcade||{};global.SyncArcade.createV2=createGame;
})(window);