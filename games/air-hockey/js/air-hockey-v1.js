/**
 * Air Hockey V1 - Two Player
 */
(function createAirHockeyV1(global) {
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let puck, p1, p2, score, isRun, paused, goalW, paddleR, puckR, raf;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      goalW = w * 0.3; paddleR = 28; puckR = 14;
      reset(); draw(); setStatus('双人曲棍球 - 鼠标控制己方');
      canvas.addEventListener('mousemove', onMouse);
      canvas.addEventListener('touchmove', onTouch, {passive:false});
    }
    function reset() {
      score = [0,0]; isRun = false; paused = false; if(raf)cancelAnimationFrame(raf);
      resetPositions();
    }
    function resetPositions() {
      puck = {x:w/2,y:h/2,vx:0,vy:0};
      p1 = {x:w/2,y:h*0.8,vx:0,vy:0,prevX:w/2,prevY:h*0.8};
      p2 = {x:w/2,y:h*0.2,vx:0,vy:0,prevX:w/2,prevY:h*0.2};
    }
    function hud() { setHud({score:score[0],lives:score[1],level:1,state:paused?'暂停':isRun?'进行中':'空闲'}); }
    function draw() {
      ctx.fillStyle='#1a3a2a'; ctx.fillRect(0,0,w,h);
      // Center line
      ctx.strokeStyle='#2a5a3a'; ctx.lineWidth=2; ctx.setLineDash([8,8]);
      ctx.beginPath(); ctx.moveTo(0,h/2); ctx.lineTo(w,h/2); ctx.stroke(); ctx.setLineDash([]);
      // Center circle
      ctx.beginPath(); ctx.arc(w/2,h/2,50,0,Math.PI*2); ctx.strokeStyle='#2a5a3a'; ctx.stroke();
      // Goals
      const gx=(w-goalW)/2;
      ctx.fillStyle='#0a2a1a'; ctx.fillRect(gx,0,goalW,8); ctx.fillRect(gx,h-8,goalW,8);
      ctx.strokeStyle='#4caf50'; ctx.lineWidth=2; ctx.strokeRect(gx,0,goalW,8); ctx.strokeRect(gx,h-8,goalW,8);
      // Paddle 1 (green, bottom)
      ctx.beginPath(); ctx.arc(p1.x,p1.y,paddleR,0,Math.PI*2); ctx.fillStyle='#4caf50'; ctx.fill(); ctx.strokeStyle='#81c784'; ctx.lineWidth=3; ctx.stroke();
      // Paddle 2 (red, top)
      ctx.beginPath(); ctx.arc(p2.x,p2.y,paddleR,0,Math.PI*2); ctx.fillStyle='#e53935'; ctx.fill(); ctx.strokeStyle='#ef9a9a'; ctx.lineWidth=3; ctx.stroke();
      // Puck
      ctx.beginPath(); ctx.arc(puck.x,puck.y,puckR,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill(); ctx.strokeStyle='#ccc'; ctx.lineWidth=2; ctx.stroke();
      // Score
      ctx.font='bold 36px Chakra Petch'; ctx.textAlign='center'; ctx.fillStyle='#4caf50'; ctx.fillText(score[0],60,h*0.7);
      ctx.fillStyle='#e53935'; ctx.fillText(score[1],60,h*0.3);
    }
    function update() {
      if(!isRun||paused) return;
      // Move puck
      puck.x+=puck.vx; puck.y+=puck.vy;
      puck.vx*=0.998; puck.vy*=0.998;
      // Wall bounce
      if(puck.x-puckR<0){puck.x=puckR;puck.vx*=-0.9;}
      if(puck.x+puckR>w){puck.x=w-puckR;puck.vx*=-0.9;}
      // Top/bottom
      const gx=(w-goalW)/2;
      if(puck.y-puckR<0){
        if(puck.x>gx&&puck.x<gx+goalW){score[0]++;checkWin();resetPositions();hud();draw();return;}
        puck.y=puckR;puck.vy*=-0.9;
      }
      if(puck.y+puckR>h){
        if(puck.x>gx&&puck.x<gx+goalW){score[1]++;checkWin();resetPositions();hud();draw();return;}
        puck.y=h-puckR;puck.vy*=-0.9;
      }
      // Paddle collision
      hitPaddle(p1); hitPaddle(p2);
      // Speed cap
      const spd=Math.hypot(puck.vx,puck.vy);
      if(spd>12){puck.vx*=12/spd;puck.vy*=12/spd;}
      hud(); draw(); raf=requestAnimationFrame(update);
    }
    function hitPaddle(p) {
      const dx=puck.x-p.x, dy=puck.y-p.y, dist=Math.hypot(dx,dy);
      if(dist<paddleR+puckR) {
        const nx=dx/dist, ny=dy/dist;
        puck.x=p.x+nx*(paddleR+puckR); puck.y=p.y+ny*(paddleR+puckR);
        puck.vx=nx*6+p.vx*0.3; puck.vy=ny*6+p.vy*0.3;
      }
    }
    function checkWin() {
      const win=7;
      if(score[0]>=win||score[1]>=win) {
        isRun=false; const w2=score[0]>=win?0:1;
        const b=parseInt(localStorage.getItem('best-air-hockey-v1')||0);if(score[w2]>b)localStorage.setItem('best-air-hockey-v1',score[w2]);
        setStatus((w2===0?'P1':'P2')+'获胜！');
      }
    }
    function onMouse(e) {
      if(!isRun||paused)return;
      const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;
      const mx=(e.clientX-rect.left)*sx, my=(e.clientY-rect.top)*sy;
      // P1 follows mouse in bottom half
      p1.prevX=p1.x; p1.prevY=p1.y;
      p1.x=Math.max(paddleR,Math.min(w-paddleR,mx));
      p1.y=Math.max(h/2+paddleR,Math.min(h-paddleR,my));
      p1.vx=p1.x-p1.prevX; p1.vy=p1.y-p1.prevY;
      // P2 follows mouse in top half (same mouse for simplicity - WASD or second mouse)
      // For V1 two player, P2 uses same mouse position mirrored
    }
    function onTouch(e) {
      e.preventDefault();
      const t=e.touches[0]; const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;
      const mx=(t.clientX-rect.left)*sx, my=(t.clientY-rect.top)*sy;
      p1.prevX=p1.x; p1.prevY=p1.y;
      p1.x=Math.max(paddleR,Math.min(w-paddleR,mx));
      p1.y=Math.max(h/2+paddleR,Math.min(h-paddleR,my));
      p1.vx=p1.x-p1.prevX; p1.vy=p1.y-p1.prevY;
    }
    function start() { reset(); isRun=true; puck.vx=(Math.random()-0.5)*4; puck.vy=(Math.random()<0.5?3:-3); setStatus('比赛中！'); hud(); raf=requestAnimationFrame(update); }
    function togglePause() { paused=!paused; if(!paused&&isRun)raf=requestAnimationFrame(update); hud(); }
    function restart() { reset(); draw(); setStatus('准备就绪'); }
    function destroy() { if(raf)cancelAnimationFrame(raf); canvas.removeEventListener('mousemove',onMouse); canvas.removeEventListener('touchmove',onTouch); }
    return {mount,start,togglePause,restart,destroy};
  }
  global.TTTArcade=global.TTTArcade||{}; global.TTTArcade.createAirHockeyV1=createGame;
})(window);
