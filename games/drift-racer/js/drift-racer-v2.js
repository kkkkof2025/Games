/**
 * Drift Racer V2 - Ice Track
 * Slippery ice physics. Car slides much more. Survive as long as possible.
 */
(function createDriftRacerV2(global) {
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let car, obstacles, score, isRun, paused, raf, keys, spawnTimer;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      reset(); draw(); setStatus('冰面赛道！方向键操控，空格漂移');
      keys = {};
      document.addEventListener('keydown', onKeyDown);
      document.addEventListener('keyup', onKeyUp);
    }
    function reset() {
      car = {x:w/2,y:h*0.8,angle:-Math.PI/2,speed:0,vx:0,vy:0,drift:false,trail:[]};
      obstacles = []; score = 0; isRun = false; paused = false; spawnTimer = 0; if(raf)cancelAnimationFrame(raf);
      hud();
    }
    function hud() { setHud({score:score,lives:0,level:Math.floor(score/500)+1,state:paused?'暂停':isRun?'竞速':'空闲'}); }
    function draw() {
      // Ice background
      ctx.fillStyle='#1a2a3a'; ctx.fillRect(0,0,w,h);
      // Ice cracks
      ctx.strokeStyle='#2a4a5a20'; ctx.lineWidth=1;
      for(let i=0;i<20;i++){
        const sx=i*50+10,sy=Math.sin(i)*200+200;
        ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+30,sy+50);ctx.stroke();
      }
      // Road markers
      ctx.strokeStyle='#3a5a6a'; ctx.lineWidth=2; ctx.setLineDash([15,15]);
      for(let x=0;x<w;x+=60) { ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+30,0);ctx.stroke(); }
      ctx.setLineDash([]);
      // Obstacles (ice blocks)
      for(const ob of obstacles){
        ctx.fillStyle='#4fc3f780'; ctx.fillRect(ob.x,ob.y,ob.w,ob.h);
        ctx.strokeStyle='#81d4fa'; ctx.lineWidth=1; ctx.strokeRect(ob.x,ob.y,ob.w,ob.h);
      }
      // Trail
      for(let i=1;i<car.trail.length;i++){
        const a=i/car.trail.length;
        ctx.strokeStyle=`rgba(255,152,0,${a*0.5})`; ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(car.trail[i-1].x,car.trail[i-1].y);ctx.lineTo(car.trail[i].x,car.trail[i].y);ctx.stroke();
      }
      // Car
      ctx.save();ctx.translate(car.x,car.y);ctx.rotate(car.angle+Math.PI/2);
      ctx.fillStyle=car.drift?'#ff5722':'#00bcd4';
      ctx.fillRect(-8,-14,16,28);
      ctx.fillStyle='#fff';ctx.fillRect(-6,-12,12,4);
      ctx.restore();
      // Speed display
      ctx.font='bold 16px Chakra Petch';ctx.fillStyle='#fff';ctx.textAlign='left';
      ctx.fillText('速度: '+Math.round(car.speed*20)+'km/h',10,h-15);
    }
    function update() {
      if(!isRun||paused) return;
      score++;
      const turnSpeed=0.035;
      if(keys['ArrowLeft']||keys['KeyA']) car.angle-=turnSpeed*(car.speed/4);
      if(keys['ArrowRight']||keys['KeyD']) car.angle+=turnSpeed*(car.speed/4);
      if(keys['ArrowUp']||keys['KeyW']) car.speed=Math.min(car.speed+0.08,8);
      else if(keys['ArrowDown']||keys['KeyS']) car.speed=Math.max(car.speed-0.15,-2);
      else car.speed*=0.995;
      car.drift=!!keys['Space'];
      // Ice physics - very low friction
      const ice=car.drift?0.96:0.985;
      car.vx=car.vx*ice+Math.cos(car.angle)*car.speed*0.02;
      car.vy=car.vy*ice+Math.sin(car.angle)*car.speed*0.02;
      car.x+=car.vx; car.y+=car.vy;
      car.x=Math.max(15,Math.min(w-15,car.x));
      car.y=Math.max(15,Math.min(h-15,car.y));
      if(car.speed>1){car.trail.push({x:car.x,y:car.y});if(car.trail.length>100)car.trail.shift();}
      // Scroll obstacles down (car moves up effect)
      for(const ob of obstacles) ob.y+=2+score/1000;
      obstacles=obstacles.filter(ob=>ob.y<h+50);
      // Spawn obstacles
      spawnTimer++;
      if(spawnTimer>Math.max(30,60-score/200)){
        spawnTimer=0;
        const ow=30+Math.random()*40, oh=20+Math.random()*30;
        obstacles.push({x:Math.random()*(w-ow),y:-oh,w:ow,h:oh});
      }
      // Collision
      for(const ob of obstacles){
        if(car.x+8>ob.x&&car.x-8<ob.x+ob.w&&car.y+14>ob.y&&car.y-14<ob.y+ob.h){
          isRun=false;const b=parseInt(localStorage.getItem('best-drift-v2')||0);if(score>b)localStorage.setItem('best-drift-v2',score);
          setStatus('碰撞！得分:'+score);hud();draw();return;
        }
      }
      hud();draw();
      if(isRun) raf=requestAnimationFrame(update);
    }
    function onKeyDown(e){keys[e.code]=true;if(e.code==='Space')e.preventDefault();}
    function onKeyUp(e){keys[e.code]=false;}
    function start(){reset();isRun=true;setStatus('冰面出发！');raf=requestAnimationFrame(update);}
    function togglePause(){paused=!paused;if(!paused&&isRun)raf=requestAnimationFrame(update);hud();}
    function restart(){reset();draw();setStatus('准备！');}
    function destroy(){if(raf)cancelAnimationFrame(raf);document.removeEventListener('keydown',onKeyDown);document.removeEventListener('keyup',onKeyUp);}
    return{mount,start,togglePause,restart,destroy};
  }
  global.TTTArcade=global.TTTArcade||{}; global.TTTArcade.createDriftRacerV2=createGame;
})(window);
