/**
 * Phase Shift V2 - Triple Phase
 * Three phases: Red, Green, Blue. Press 1/2/3 or click to switch.
 * Only same-phase obstacles are solid. RGB mixing rules apply.
 */
(function createPhaseShiftV2(global) {
  const PHASE_COLORS = ['#e53935', '#43a047', '#1e88e5'];
  const PHASE_BG = ['#1a0a0a', '#0a1a0a', '#0a0a1a'];
  const PHASE_NAMES = ['红', '绿', '蓝'];
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let player, phase, obstacles, score, speed, isRun, paused, raf, spawnTimer;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      reset(); draw(); setStatus('按1/2/3切换三相，穿越障碍！');
      document.addEventListener('keydown', onKey);
      canvas.addEventListener('click', onClick);
    }
    function reset() {
      player = {x:100,y:h/2,vy:0,size:20}; phase=0; obstacles=[]; score=0; speed=3.5; isRun=false; paused=false; spawnTimer=0; if(raf)cancelAnimationFrame(raf);
      hud();
    }
    function hud() { setHud({score:score,lives:phase+1,level:Math.floor(score/400)+1,state:paused?'暂停':isRun?'进行中':'空闲'}); }
    function draw() {
      ctx.fillStyle=PHASE_BG[phase]; ctx.fillRect(0,0,w,h);
      // Phase grid
      ctx.strokeStyle=PHASE_COLORS[phase]+'20'; ctx.lineWidth=1;
      for(let x=0;x<w;x+=50){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
      for(let y=0;y<h;y+=50){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
      // Obstacles
      for(const ob of obstacles){
        const same=ob.phase===phase;
        ctx.fillStyle=same?PHASE_COLORS[ob.phase]:PHASE_COLORS[ob.phase]+'30';
        ctx.fillRect(ob.x,ob.y,ob.w,ob.h);
        if(same){ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(ob.x,ob.y,ob.w,ob.h);}
      }
      // Player
      ctx.fillStyle=PHASE_COLORS[phase];
      ctx.beginPath();ctx.arc(player.x,player.y,player.size,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
      // Inner glow
      ctx.beginPath();ctx.arc(player.x,player.y,player.size*0.5,0,Math.PI*2);ctx.fillStyle='#fff40';ctx.fill();
      // Phase indicator
      ctx.font='bold 14px Chakra Petch'; ctx.textAlign='left';
      for(let i=0;i<3;i++){ctx.fillStyle=i===phase?PHASE_COLORS[i]:PHASE_COLORS[i]+'60';ctx.fillText('['+(i+1)+']'+PHASE_NAMES[i],10+i*70,20);}
    }
    function update() {
      if(!isRun||paused) return;
      score++; speed=3.5+score/400;
      player.vy+=0.35; player.y+=player.vy;
      if(player.y>h-player.size){player.y=h-player.size;player.vy=-8;}
      if(player.y<player.size){player.y=player.size;player.vy=0;}
      spawnTimer++;
      if(spawnTimer>Math.max(30,70-score/60)){
        spawnTimer=0;
        const ph=Math.floor(Math.random()*3);
        const oh=30+Math.random()*100;const oy=Math.random()*(h-oh);
        obstacles.push({x:w+20,y:oy,w:25+Math.random()*25,h:oh,phase:ph});
        // Sometimes spawn a second obstacle
        if(Math.random()<0.3+score/2000){
          const ph2=(ph+1+Math.floor(Math.random()*2))%3;
          const oh2=30+Math.random()*60;const oy2=Math.random()*(h-oh2);
          obstacles.push({x:w+80,y:oy2,w:20+Math.random()*15,h:oh2,phase:ph2});
        }
      }
      for(const ob of obstacles) ob.x-=speed;
      obstacles=obstacles.filter(ob=>ob.x+ob.w>-10);
      for(const ob of obstacles){
        if(ob.phase!==phase) continue;
        if(player.x+player.size>ob.x&&player.x-player.size<ob.x+ob.w&&player.y+player.size>ob.y&&player.y-player.size<ob.y+ob.h){
          isRun=false;const b=parseInt(localStorage.getItem('best-phase-v2')||0);if(score>b)localStorage.setItem('best-phase-v2',score);
          setStatus('碰撞！得分:'+score);hud();draw();return;
        }
      }
      hud();draw();
      if(isRun) raf=requestAnimationFrame(update);
    }
    function onKey(e){
      if(e.key==='1'){phase=0;draw();}
      else if(e.key==='2'){phase=1;draw();}
      else if(e.key==='3'){phase=2;draw();}
      else if(e.code==='ArrowUp'||e.code==='KeyW'){player.vy=-7;}
      else if(e.code==='Space'){e.preventDefault();phase=(phase+1)%3;draw();}
    }
    function onClick(){phase=(phase+1)%3;player.vy=-5;draw();}
    function start(){reset();isRun=true;setStatus('三相模式！');raf=requestAnimationFrame(update);}
    function togglePause(){paused=!paused;if(!paused&&isRun)raf=requestAnimationFrame(update);hud();}
    function restart(){reset();draw();setStatus('准备！');}
    function destroy(){if(raf)cancelAnimationFrame(raf);document.removeEventListener('keydown',onKey);canvas.removeEventListener('click',onClick);}
    return{mount,start,togglePause,restart,destroy};
  }
  global.TTTArcade=global.TTTArcade||{}; global.TTTArcade.createPhaseShiftV2=createGame;
})(window);
