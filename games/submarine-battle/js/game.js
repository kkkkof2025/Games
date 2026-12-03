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

var version=1,score=0,level=1,lives=3,state='menu',bestKey='best-submarine-battle';
var player,torpedoes=[],enemies=[],particles=[];
var keys={};
var fireTimer=0,spawnTimer=0,combo=0;
var lastV=1;

function startGame(v){
  lastV=v;version=v;score=0;level=1;lives=3;combo=0;
  torpedoes=[];enemies=[];particles=[];fireTimer=0;spawnTimer=0;
  player={x:W/2-20,y:H-80,w:40,h:25,speed:5};
  state='playing';
  menuEl.style.display='none';goEl.style.display='none';
  updateUI();
}

function showMenu(){state='menu';menuEl.style.display='flex';goEl.style.display='none'}

function updateUI(){
  livesEl.textContent=lives>0?('❤️'.repeat(lives)):'💔';
  levelEl.textContent='关卡 '+level;
  scoreEl.textContent=score;
}

function spawnEnemy(){
  var spd=1.5+level*0.3+(version===2?1.2:0);
  if(Math.random()<0.35){
    enemies.push({x:Math.random()*(W-40),y:18,w:42,h:22,vx:spd*(Math.random()>0.5?1:-1),vy:0,type:'ship'});
  }else{
    enemies.push({x:Math.random()*(W-40),y:-30,w:36,h:26,vx:0,vy:spd,type:'ship'});
  }
  if(version===2 && Math.random()<0.25){
    enemies.push({x:Math.random()*(W-24),y:-20,w:22,h:22,vx:(Math.random()-0.5)*3,vy:(Math.random()-0.5)*2,type:'jelly',phase:Math.random()*Math.PI*2});
  }
}

function addPart(x,y,col,c){
  for(var i=0;i<(c||8);i++)particles.push({x:x,y:y,vx:(Math.random()-0.5)*7,vy:(Math.random()-0.5)*7,life:35,col:col});
}

function update(){
  if(state!=='playing')return;
  if(keys['ArrowLeft']||keys['a'])player.x-=player.speed;
  if(keys['ArrowRight']||keys['d'])player.x+=player.speed;
  player.x=Math.max(0,Math.min(W-player.w,player.x));

  fireTimer++;
  if(fireTimer>=(version===2?7:14)){fireTimer=0;torpedoes.push({x:player.x+player.w/2-3,y:player.y-8,w:6,h:14,vy:-9});}

  for(var i=torpedoes.length-1;i>=0;i--){
    torpedoes[i].y+=torpedoes[i].vy;
    if(torpedoes[i].y<-20){torpedoes.splice(i,1);combo=0;}
  }

  spawnTimer++;
  var spawnRate=Math.max(25,80-level*4);
  if(version===2)spawnRate=Math.max(12,50-level*3);
  if(spawnTimer>=spawnRate){spawnTimer=0;spawnEnemy();}

  for(var i=enemies.length-1;i>=0;i--){
    var e=enemies[i];
    if(e.type==='jelly'){
      e.x+=e.vx;e.y+=e.vy;e.phase+=0.06;
      e.x=Math.max(0,Math.min(W-e.w,e.x));e.y=Math.max(0,Math.min(H-e.h,e.y));
    }else{
      e.x+=e.vx;e.y+=e.vy;
      if(e.x<=0||e.x>=W-e.w)e.vx*=-1;
    }
    if(e.y>H){enemies.splice(i,1);lives--;combo=0;updateUI();if(lives<=0){gameOver();}continue;}
    for(var j=torpedoes.length-1;j>=0;j--){
      var t=torpedoes[j];
      if(t.x<e.x+e.w&&t.x+t.w>e.x&&t.y<e.y+e.h&&t.y+t.h>e.y){
        addPart(e.x+e.w/2,e.y+e.h/2,e.type==='jelly'?'#cc44ff':'#ffd700');
        enemies.splice(i,1);torpedoes.splice(j,1);
        combo++;score+=10*combo;
        if(combo>1)score+=combo*3;
        level=Math.floor(score/200)+1;
        updateUI();break;
      }
    }
  }
  for(var i=particles.length-1;i>=0;i--){
    var p=particles[i];p.x+=p.vx;p.y+=p.vy;p.life--;
    if(p.life<=0)particles.splice(i,1);
  }
}

function drawSub(x,y,w,h){
  ctx.fillStyle='#4fc3f7';
  ctx.beginPath();ctx.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#2d8bc9';ctx.fillRect(x+w/2-9,y-12,18,16);
  ctx.fillStyle='#1a6a9a';ctx.fillRect(x+w/2-2,y-22,4,12);
  ctx.fillStyle='#ffd700';ctx.fillRect(x-7,y+h/2-5,9,10);
  ctx.fillStyle='#001828';ctx.beginPath();ctx.arc(x+w/2+8,y+h/2,5,0,Math.PI*2);ctx.fill();
}

function drawEnemy(e){
  if(e.type==='jelly'){
    ctx.globalAlpha=0.75;
    ctx.fillStyle='#aa33ff';
    ctx.beginPath();ctx.arc(e.x+e.w/2,e.y+e.h/2+e.h/3+Math.sin(e.phase)*3,e.w/2,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#dd88ff';
    ctx.beginPath();ctx.arc(e.x+e.w/2,e.y+e.h/2,Math.max(4,e.w/4),0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=1;
  }else{
    ctx.fillStyle='#6B3E0A';
    ctx.fillRect(e.x,e.y+e.h/2,e.w,e.h/2);
    ctx.fillStyle='#8B5A2B';
    ctx.beginPath();ctx.moveTo(e.x,e.y+e.h/2);ctx.lineTo(e.x+e.w/2,e.y);ctx.lineTo(e.x+e.w,e.y+e.h/2);ctx.fill();
    ctx.fillStyle='#4a3000';ctx.fillRect(e.x+e.w/2-2,e.y-12,4,14);
  }
}

function render(){
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#071020';ctx.fillRect(0,0,W,H);
  var t=Date.now()/1000;
  ctx.fillStyle='rgba(79,195,247,0.07)';
  for(var i=0;i<18;i++){
    ctx.beginPath();ctx.arc((i*73+t*20)%W,(i*47+t*12)%H,3+i%4,0,Math.PI*2);ctx.fill();
  }
  if(state==='menu')return;
  for(var i=0;i<torpedoes.length;i++){
    var t2=torpedoes[i];
    ctx.fillStyle='#ffd700';ctx.fillRect(t2.x,t2.y,t2.w,t2.h);
    ctx.fillStyle='#ff6600';ctx.fillRect(t2.x+1,t2.y-4,t2.w-2,5);
  }
  enemies.forEach(drawEnemy);
  drawSub(player.x,player.y,player.w,player.h);
  particles.forEach(function(p){
    ctx.globalAlpha=p.life/35;ctx.fillStyle=p.col;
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

function loop(){
  resize();
  update();
  render();
  requestAnimationFrame(loop);
}

window.startGame=startGame;
window.showMenu=showMenu;
window.lastV=1;
var _sg=startGame;
window.startGame=function(v){window.lastV=v;_sg(v);};

document.addEventListener('keydown',function(e){keys[e.key]=true;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].indexOf(e.key)>=0)e.preventDefault();});
document.addEventListener('keyup',function(e){keys[e.key]=false;});

resize();
requestAnimationFrame(loop);
})();
