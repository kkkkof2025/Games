/**
 * Drift Racer V1 - Classic Track
 * Top-down racing. Arrow keys to steer, Space to drift. Collect checkpoints.
 */
(function createDriftRacerV1(global) {
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let car, track, checkpoints, score, lap, isRun, paused, raf, keys;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      reset(); draw(); setStatus('方向键操控，空格漂移！');
      keys = {};
      document.addEventListener('keydown', onKeyDown);
      document.addEventListener('keyup', onKeyUp);
    }
    function reset() {
      car = {x:w/2,y:h*0.75,angle:-Math.PI/2,speed:0,drift:false,trail:[]};
      track = generateTrack(); checkpoints = [{x:w/2,y:h*0.15,r:40,c:false},{x:w*0.2,y:h*0.5,r:40,c:false},{x:w*0.8,y:h*0.5,r:40,c:false}];
      score = 0; lap = 0; isRun = false; paused = false; if(raf)cancelAnimationFrame(raf);
      hud();
    }
    function generateTrack() {
      // Oval track
      const cx=w/2,cy=h/2,rx=w*0.38,ry=h*0.38;
      const pts=[];
      for(let a=0;a<Math.PI*2;a+=0.05) pts.push({x:cx+Math.cos(a)*rx,y:cy+Math.sin(a)*ry});
      return pts;
    }
    function hud() { setHud({score:score,lives:lap,level:checkpoints.filter(c=>c.c).length+1,state:paused?'暂停':isRun?'竞速':'空闲'}); }
    function draw() {
      ctx.fillStyle='#2a3a2a'; ctx.fillRect(0,0,w,h);
      // Track
      ctx.strokeStyle='#555'; ctx.lineWidth=60; ctx.beginPath();
      for(let i=0;i<track.length;i++){const p=track[i];if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}
      ctx.closePath(); ctx.stroke();
      ctx.strokeStyle='#3a3a3a'; ctx.lineWidth=54; ctx.beginPath();
      for(let i=0;i<track.length;i++){const p=track[i];if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}
      ctx.closePath(); ctx.stroke();
      // Center line
      ctx.setLineDash([10,10]); ctx.strokeStyle='#ff0'; ctx.lineWidth=2; ctx.beginPath();
      for(let i=0;i<track.length;i++){const p=track[i];if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}
      ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
      // Checkpoints
      for(const cp of checkpoints){
        ctx.beginPath();ctx.arc(cp.x,cp.y,cp.r,0,Math.PI*2);
        ctx.fillStyle=cp.c?'#4caf5040':'#ff980040';ctx.fill();
        ctx.strokeStyle=cp.c?'#4caf50':'#ff9800';ctx.lineWidth=2;ctx.stroke();
        ctx.font='bold 12px Chakra Petch';ctx.fillStyle=cp.c?'#4caf50':'#ff9800';ctx.textAlign='center';
        ctx.fillText(cp.c?'✓':'◉',cp.x,cp.y+4);
      }
      // Trail
      ctx.strokeStyle=car.drift?'#ff444480':'#ff980040'; ctx.lineWidth=3;
      for(let i=1;i<car.trail.length;i++){
        ctx.beginPath();ctx.moveTo(car.trail[i-1].x,car.trail[i-1].y);ctx.lineTo(car.trail[i].x,car.trail[i].y);ctx.stroke();
      }
      // Car
      ctx.save(); ctx.translate(car.x,car.y); ctx.rotate(car.angle+Math.PI/2);
      ctx.fillStyle=car.drift?'#ff5722':'#2196f3';
      ctx.fillRect(-8,-14,16,28);
      ctx.fillStyle='#fff'; ctx.fillRect(-6,-12,12,4);
      ctx.restore();
    }
    function update() {
      if(!isRun||paused) return;
      // Steering
      const turnSpeed=car.drift?0.06:0.04;
      if(keys['ArrowLeft']||keys['KeyA']) car.angle-=turnSpeed*(car.speed/5);
      if(keys['ArrowRight']||keys['KeyD']) car.angle+=turnSpeed*(car.speed/5);
      // Acceleration
      if(keys['ArrowUp']||keys['KeyW']) car.speed=Math.min(car.speed+0.15,7);
      else if(keys['ArrowDown']||keys['KeyS']) car.speed=Math.max(car.speed-0.2,0);
      else car.speed*=0.98;
      // Drift
      car.drift=!!keys['Space'];
      const driftFactor=car.drift?0.92:0.97;
      car.x+=Math.cos(car.angle)*car.speed*driftFactor;
      car.y+=Math.sin(car.angle)*car.speed*driftFactor;
      // Trail
      if(car.speed>1){car.trail.push({x:car.x,y:car.y});if(car.trail.length>80)car.trail.shift();}
      // Boundaries
      car.x=Math.max(20,Math.min(w-20,car.x));
      car.y=Math.max(20,Math.min(h-20,car.y));
      // Checkpoints
      for(const cp of checkpoints){
        if(!cp.c&&Math.hypot(car.x-cp.x,car.y-cp.y)<cp.r){cp.c=true;score+=100;setStatus('检查点！+100');}
      }
      // Lap complete
      if(checkpoints.every(c=>c.c)){
        lap++;score+=500;checkpoints.forEach(c=>c.c=false);
        const b=parseInt(localStorage.getItem('best-drift-v1')||0);if(score>b)localStorage.setItem('best-drift-v1',score);
        setStatus('完成一圈！+500');
      }
      score+=1;
      hud();draw();
      if(isRun) raf=requestAnimationFrame(update);
    }
    function onKeyDown(e){keys[e.code]=true;if(e.code==='Space')e.preventDefault();}
    function onKeyUp(e){keys[e.code]=false;}
    function start(){reset();isRun=true;setStatus('出发！');raf=requestAnimationFrame(update);}
    function togglePause(){paused=!paused;if(!paused&&isRun)raf=requestAnimationFrame(update);hud();}
    function restart(){reset();draw();setStatus('准备！');}
    function destroy(){if(raf)cancelAnimationFrame(raf);document.removeEventListener('keydown',onKeyDown);document.removeEventListener('keyup',onKeyUp);}
    return{mount,start,togglePause,restart,destroy};
  }
  global.TTTArcade=global.TTTArcade||{}; global.TTTArcade.createDriftRacerV1=createGame;
})(window);
