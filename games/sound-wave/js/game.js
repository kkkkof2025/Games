(function(){
var cv=document.getElementById('gc')||document.getElementById('gameCanvas');
var x=cv.getContext('2d');
cv.width=480;cv.height=600;
var W=cv.width,H=cv.height;
var scoreEl=document.getElementById('score');
var bestEl=document.getElementById('best');
var mode=1,score=0,run=false,particles=[],time=0;
function switchV(v){mode=v;startGame();}
window.switchV=switchV;
function startGame(){
  score=0;run=true;particles=[];time=0;
  scoreEl.textContent=0;bestEl.textContent=localStorage.getItem('best-sound-v'+mode)||'0';
  for(var i=0;i<30;i++)particles.push({x:Math.random()*W,y:Math.random()*H,r:2+Math.random()*3,phase:Math.random()*Math.PI*2,vx:(Math.random()-0.5)*2,vy:0,color:'hsl('+(180+Math.random()*60)+',70%,60%)'});
  loop();
}
function loop(){if(!run)return;up();dr();requestAnimationFrame(loop);}
function up(){
  time+=0.02;
  for(var p of particles){
    p.x+=p.vx;
    p.y+=Math.sin(time+p.phase)*2;
    if(mode===2&&Math.random()<0.01)p.vx=(Math.random()-0.5)*4;
    if(p.x<0)p.x=W;if(p.x>W)p.x=0;
  }
  score++;scoreEl.textContent=score;
  if(score>parseInt(localStorage.getItem('best-sound-v'+mode)||'0'))localStorage.setItem('best-sound-v'+mode,score);
}
function dr(){
  x.fillStyle='#050510';x.fillRect(0,0,W,H);
  x.strokeStyle='rgba(255,255,255,0.05)';
  for(var xi=0;xi<W;xi+=20){x.beginPath();x.moveTo(xi,0);x.lineTo(xi,H);x.stroke();}
  for(var yi=0;yi<H;yi+=20){x.beginPath();x.moveTo(0,yi);x.lineTo(W,yi);x.stroke();}
  // wave
  x.strokeStyle='#3498db';x.lineWidth=2;
  x.beginPath();
  for(var xi=0;xi<W;xi++){
    var y=H/2+Math.sin(xi*0.02+time*3)*40+Math.sin(xi*0.05+time*2)*20;
    if(xi===0)x.moveTo(xi,y);else x.lineTo(xi,y);
  }
  x.stroke();
  for(var p of particles){
    x.fillStyle=p.color;x.beginPath();x.arc(p.x,p.y,p.r,0,Math.PI*2);x.fill();
  }
}
document.addEventListener('keydown',function(e){if(e.key===' ')startGame();});
startGame();
})();