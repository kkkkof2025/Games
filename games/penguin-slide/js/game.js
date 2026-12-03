(function(){
var canvas=document.getElementById('game');
var ctx=canvas.getContext('2d');
var W,H;
var livesEl=document.getElementById('lives');
var levelEl=document.getElementById('level');
var scoreEl=document.getElementById('score');
var menuEl=document.getElementById('menu');
var goEl=document.getElementById('gameover');
var scoreDisp=document.getElementById('score-display');
var bestDisp=document.getElementById('best-score');

function resize(){var r=canvas.parentElement;W=canvas.width=r.offsetWidth;H=canvas.height=r.offsetHeight}
window.addEventListener('resize',resize);

var version=1,score=0,level=1,lives=3,state='menu',bestKey='best-penguin-slide';
var penguin,fish=[],holes=[],powerups=[],particles=[];
var keys={};
var timeLeft=0,gameTimer=0,lastV=1;

function startGame(v){
  lastV=v;version=v;score=0;level=1;lives=3;
  fish=[];holes=[];powerups=[];particles=[];
  penguin={x:W/2-15,y:H/2,w:30,h:35,vx:2.5,vy:0,dir:1};
  if(v===1){timeLeft=60;gameTimer=0;}else{timeLeft=0;gameTimer=0;}
  state='playing';
  menuEl.style.display='none';goEl.style.display='none';
  for(var i=0;i<5;i++)spawnFish();
  for(var i=0;i<3;i++)spawnHole();
  updateUI();
}

function showMenu(){state='menu';menuEl.style.display='flex';goEl.style.display='none'}

function updateUI(){
  livesEl.textContent=lives>0?('❤️'.repeat(lives)):'💔';
  levelEl.textContent='难度 '+level;
  scoreEl.textContent=score;
}

function spawnFish(){
  fish.push({x:Math.random()*(W-40)+20,y:Math.random()*(H-100)+20,w:18,h:12,vy:(Math.random()-0.5)*0.8,vx:(Math.random()-0.5)*0.5,type:'normal'});
  if(version===2&&Math.random()<0.3){
    fish[fish.length-1].type='speed';
  }
}

function spawnHole(){
  holes.push({x:Math.random()*(W-60)+30,y:Math.random()*(H-120)+30,r:Math.random()*10+15,x:0,y:0});
}

function addPart(x,y,col,c){
  for(var i=0;i<(c||6);i++)particles.push({x:x,y:y,vx:(Math.random()-0.5)*5,vy:(Math.random()-0.5)*5,life:25,col:col});
}

function update(){
  if(state!=='playing')return;
  if(timeLeft>0){
    gameTimer+=1/60;
    var rem=Math.max(0,Math.ceil(timeLeft-gameTimer));
    livesEl.textContent='⏱ '+rem+'s';
    if(gameTimer>=timeLeft){gameOver();return;}
  }
  // penguin physics
  if(keys['ArrowLeft']||keys['a'])penguin.vx-=0.3;
  if(keys['ArrowRight']||keys['d'])penguin.vx+=0.3;
  penguin.vx*=0.985; // ice friction
  penguin.vx=Math.max(-6,Math.min(6,penguin.vx));
  penguin.x+=penguin.vx;
  penguin.dir=penguin.vx>=0?1:-1;
  if(penguin.x<0){penguin.x=0;penguin.vx=0;}
  if(penguin.x>W-penguin.w){penguin.x=W-penguin.w;penguin.vx=0;}

  // fish
  for(var i=fish.length-1;i>=0;i--){
    var f=fish[i];f.x+=f.vx;f.y+=f.vy;
    if(f.x<0||f.x>W-f.w)f.vx*=-1;
    if(f.y<0||f.y>H-f.h)f.vy*=-1;
    // collect
    if(penguin.x<f.x+f.w&&penguin.x+penguin.w>f.x&&penguin.y<f.y+f.h&&penguin.y+penguin.h>f.y){
      score+=f.type==='speed'?30:10;
      addPart(f.x+f.w/2,f.y+f.h/2,f.type==='speed'?'#ff6600':'#ffd700');
      fish.splice(i,1);spawnFish();
      if(score/100>=level)level=Math.min(10,level+1);
      updateUI();continue;
    }
  }
  // holes
  for(var i=holes.length-1;i>=0;i--){
    var h=holes[i];
    h.y+=0.5;if(h.y>H+20){holes.splice(i,1);spawnHole();continue;}
    var dx=penguin.x+penguin.w/2-h.x,dy=penguin.y+penguin.h/2-h.y,dist=Math.sqrt(dx*dx+dy*dy);
    if(dist<h.r+penguin.w/3){
      addPart(penguin.x+penguin.w/2,penguin.y+penguin.h/2,'#aaddff',12);
      lives--;updateUI();
      penguin.x=W/2-15;penguin.vx=2.5;
      if(lives<=0){gameOver();return;}
    }
  }
  // particles
  for(var i=particles.length-1;i>=0;i--){var p=particles[i];p.x+=p.vx;p.y+=p.vy;p.life--;if(p.life<=0)particles.splice(i,1);}
}

function render(){
  ctx.clearRect(0,0,W,H);
  // ice background
  ctx.fillStyle='#1a3a5c';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(200,230,255,0.1)';
  for(var i=0;i<30;i++){
    var cx=(i*97+Date.now()/80)%W,cy=(i*73+Date.now()/120)%H;
    ctx.beginPath();ctx.arc(cx,cy,2+i%5,0,Math.PI*2);ctx.fill();
  }
  if(state==='menu')return;
  // fish
  fish.forEach(function(f){
    ctx.fillStyle=f.type==='speed'?'#ff6600':'#ffd700';
    ctx.beginPath();ctx.ellipse(f.x+f.w/2,f.y+f.h/2,f.w/2,f.h/2,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#ff3300';
    ctx.beginPath();ctx.moveTo(f.x+f.w,f.y+f.h/2);ctx.lineTo(f.x+f.w+6,f.y);ctx.lineTo(f.x+f.w+6,f.y+f.h);ctx.fill();
  });
  // holes
  holes.forEach(function(h){
    ctx.fillStyle='#050a15';
    ctx.beginPath();ctx.arc(h.x,h.y,h.r,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#3a6080';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(h.x,h.y,h.r,0,Math.PI*2);ctx.stroke();
  });
  // penguin
  var p=penguin;
  ctx.fillStyle='#222';
  ctx.beginPath();ctx.ellipse(p.x+p.w/2,p.y+p.h/2+4,p.w/2+2,p.h/2+2,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fff';
  ctx.beginPath();ctx.ellipse(p.x+p.w/2,p.y+p.h/2,p.w/2,p.h/2,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ff8800';ctx.beginPath();ctx.ellipse(p.x+p.w/2,p.y+p.h*0.6,p.w/4,p.h/5,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#222';
  ctx.beginPath();ctx.arc(p.x+p.w/2+p.dir*3,p.y+p.h*0.3,3,0,Math.PI*2);ctx.fill();
  // particles
  particles.forEach(function(p){
    ctx.globalAlpha=p.life/25;ctx.fillStyle=p.col;
    ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();
  });
  ctx.globalAlpha=1;
}

function gameOver(){
  state='over';
  var best=parseInt(localStorage.getItem(bestKey)||'0');
  if(score>best)localStorage.setItem(bestKey,score);
  scoreDisp.textContent=score;
  bestDisp.textContent='最高分: '+(score>best?score:best);
  goEl.style.display='flex';
}

document.addEventListener('keydown',function(e){keys[e.key]=true;if(['ArrowLeft','ArrowRight',' '].indexOf(e.key)>=0)e.preventDefault();});
document.addEventListener('keyup',function(e){keys[e.key]=false;});

window.startGame=startGame;
window.showMenu=showMenu;
window.lastV=1;
var _sg=startGame;
window.startGame=function(v){window.lastV=v;_sg(v);};

function loop(){resize();update();render();requestAnimationFrame(loop);}
resize();requestAnimationFrame(loop);
})();
