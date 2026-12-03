(function(){
var canvas=document.getElementById('game');
var ctx=canvas.getContext('2d');
var W,H,cx,cy;
var livesEl=document.getElementById('lives');
var orbitEl=document.getElementById('orbit');
var scoreEl=document.getElementById('score');
var menuEl=document.getElementById('menu');
var goEl=document.getElementById('gameover');
var scoreDisp=document.getElementById('score-display');
var bestDisp=document.getElementById('best-score');

function resize(){var r=canvas.parentElement;W=canvas.width=r.offsetWidth;H=canvas.height=r.offsetHeight;cx=W/2;cy=H/2;}
window.addEventListener('resize',resize);

var version=1,score=0,lives=3,orbitLevel=1,state='menu',bestKey='best-orbit-climb';
var ball={angle:0,radius:80,dir:1,orbits:[],obstacles:[],speed:0.03};
var lastV=1;

function startGame(v){
  lastV=v;version=v;score=0;lives=3;orbitLevel=1;
  ball.dir=1;ball.speed=0.03+level*0.003;
  var maxOrb=version===1?4:6;
  ball.orbits=[];
  for(var i=0;i<maxOrb;i++){
    ball.orbits.push({r:60+i*50,obs:[]});
  }
  ball.radius=60;
  ball.obstacles=[];
  for(var i=0;i<maxOrb;i++){
    var orb=ball.orbits[i];
    for(var j=0;j<(i<2?1:i<4?2:3);j++){
      orb.obs.push({angle:Math.random()*Math.PI*2,span:0.3+Math.random()*0.4});
    }
  }
  state='playing';
  menuEl.style.display='none';goEl.style.display='none';
  updateUI();
}

function showMenu(){state='menu';menuEl.style.display='flex';goEl.style.display='none'}

function updateUI(){
  livesEl.textContent=lives>0?('❤️'.repeat(lives)):'💔';
  orbitEl.textContent='轨道 '+orbitLevel;
  scoreEl.textContent=score;
}

function update(){
  if(state!=='playing')return;
  ball.angle+=ball.speed*ball.dir;
  ball.radius+=0;
  var currentOrb=ball.orbits[Math.min(orbitLevel-1,ball.orbits.length-1)];
  if(!currentOrb)return;
  var bx=cx+Math.cos(ball.angle)*ball.radius;
  var by=cy+Math.sin(ball.angle)*ball.radius;

  // check collision with obstacles on current orbit
  for(var i=0;i<currentOrb.obs.length;i++){
    var obs=currentOrb.obs[i];
    var diff=((ball.angle-obs.angle)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
    if(diff<obs.span||diff>(Math.PI*2-obs.span)){
      lives--;updateUI();shiftOrbit();
      if(lives<=0){gameOver();return;}
      break;
    }
  }

  // advance level
  if(ball.angle%(Math.PI*2)<0.02){
    score+=orbitLevel*10;
    orbitLevel=Math.min(ball.orbits.length,Math.floor(score/100)+1);
    updateUI();
  }
}

function shiftOrbit(){
  ball.radius=ball.orbits[Math.min(orbitLevel-1,ball.orbits.length-1)].r;
  ball.angle+=Math.PI;
}

function render(){
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#050510';ctx.fillRect(0,0,W,H);
  if(state==='menu')return;

  // orbits
  for(var i=0;i<ball.orbits.length;i++){
    var orb=ball.orbits[i];
    var active=i===orbitLevel-1;
    ctx.strokeStyle=active?'rgba(255,215,0,0.5)':'rgba(255,215,0,0.15)';
    ctx.lineWidth=active?3:1;
    ctx.beginPath();ctx.arc(cx,cy,orb.r,0,Math.PI*2);ctx.stroke();

    // obstacles
    orb.obs.forEach(function(obs){
      ctx.fillStyle='rgba(255,68,68,0.6)';
      var a1=obs.angle-obs.span/2,a2=obs.angle+obs.span/2;
      ctx.beginPath();ctx.arc(cx,cy,orb.r,a1,a2);ctx.lineTo(cx,cy);ctx.closePath();ctx.fill();
    });
  }

  // ball
  var bx=cx+Math.cos(ball.angle)*ball.radius;
  var by=cy+Math.sin(ball.angle)*ball.radius;
  ctx.shadowColor='#ffd700';ctx.shadowBlur=15;
  ctx.fillStyle='#ffd700';
  ctx.beginPath();ctx.arc(bx,by,10,0,Math.PI*2);ctx.fill();
  ctx.shadowBlur=0;

  // center
  ctx.fillStyle='#333';
  ctx.beginPath();ctx.arc(cx,cy,8,0,Math.PI*2);ctx.fill();

  // orbit labels
  for(var i=0;i<ball.orbits.length;i++){
    ctx.fillStyle=i===orbitLevel-1?'#ffd700':'#666';
    ctx.font='11px Microsoft YaHei';ctx.textAlign='center';
    ctx.fillText('轨道'+(i+1),cx,cy-ball.orbits[i].r-5);
  }
  ctx.textAlign='left';
}

function gameOver(){
  state='over';
  var best=parseInt(localStorage.getItem(bestKey)||'0');
  if(score>best)localStorage.setItem(bestKey,score);
  scoreDisp.textContent=score;
  bestDisp.textContent='最高分: '+(score>best?score:best);
  goEl.style.display='flex';
}

function getPos(e){
  var r=canvas.getBoundingClientRect();
  var t=e.touches?e.touches[0]:e;
  return {x:(t.clientX-r.left)*(W/r.width),y:(t.clientY-r.top)*(H/r.height)};
}

canvas.addEventListener('click',function(e){
  if(state!=='playing')return;
  var p=getPos(e);
  var dx=p.x-cx,dy=p.y-cy;
  var clickR=Math.sqrt(dx*dx+dy*dy);
  // find which orbit was clicked
  for(var i=0;i<ball.orbits.length;i++){
    if(Math.abs(clickR-ball.orbits[i].r)<25){
      ball.radius=ball.orbits[i].r;
      orbitLevel=i+1;
      updateUI();
      break;
    }
  }
});

function shiftUp(){
  if(state!=='playing')return;
  if(orbitLevel<ball.orbits.length){
    orbitLevel++;
    ball.radius=ball.orbits[orbitLevel-1].r;
    updateUI();
  }
}
function shiftDown(){
  if(state!=='playing')return;
  if(orbitLevel>1){
    orbitLevel--;
    ball.radius=ball.orbits[orbitLevel-1].r;
    updateUI();
  }
}

document.addEventListener('keydown',function(e){
  if(e.key==='ArrowUp')shiftUp();
  if(e.key==='ArrowDown')shiftDown();
  if(e.key===' ')shiftUp();
});

window.startGame=startGame;
window.showMenu=showMenu;
window.lastV=1;
var _sg=startGame;
window.startGame=function(v){window.lastV=v;_sg(v);};

function loop(){resize();update();render();requestAnimationFrame(loop);}
resize();requestAnimationFrame(loop);
})();
