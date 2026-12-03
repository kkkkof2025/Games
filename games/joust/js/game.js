(function(){
var canvas=document.getElementById('game');
var ctx=canvas.getContext('2d');
var W,H;
var p1El=document.getElementById('p1');
var p2El=document.getElementById('p2');
var timerEl=document.getElementById('timer');
var menuEl=document.getElementById('menu');
var goEl=document.getElementById('gameover');
var scoreDisp=document.getElementById('score-display');
var bestDisp=document.getElementById('best-score');
var overTitle=document.getElementById('over-title');

function resize(){var r=canvas.parentElement;W=canvas.width=r.offsetWidth;H=canvas.height=r.offsetHeight}
window.addEventListener('resize',resize);

var version=1,score1=0,score2=0,state='menu',bestKey='best-joust-v2';
var p1,p2;
var keys={};
var timer=0,gameTimer=0,roundWinner=null;
var lastV=1;

function startGame(v){
  lastV=v;version=v;score1=0;score2=0;timer=version===2?60:0;gameTimer=0;
  p1={x:W*0.3,y:H*0.3,vx:0,vy:0,w:30,h:25,score:0,dir:1,lanceDir:1,speed:0.25,boost:false,alive:true};
  p2={x:W*0.7,y:H*0.3,vx:0,vy:0,w:30,h:25,score:0,dir:-1,lanceDir:-1,speed:0.25,boost:false,alive:true};
  state='playing';
  menuEl.style.display='none';goEl.style.display='none';
  updateUI();
}

function showMenu(){state='menu';menuEl.style.display='flex';goEl.style.display='none'}

function updateUI(){
  if(version===1){
    p1El.textContent='P1: '+score1;p2El.textContent='P2: '+score2;timerEl.textContent='先到3分';
  }else{
    p1El.textContent='得分: '+score1;p2El.textContent='';timerEl.textContent='剩余: '+Math.max(0,Math.ceil(timer-gameTimer))+'s';
  }
}

function resetRound(){
  p1.x=W*0.3;p1.y=H*0.3;p1.vx=0;p1.vy=0;p1.alive=true;
  p2.x=W*0.7;p2.y=H*0.3;p2.vx=0;p2.vy=0;p2.alive=true;
}

function update(){
  if(state!=='playing')return;
  // V2 timer
  if(version===2){
    gameTimer+=1/60;
    var rem=Math.max(0,Math.ceil(timer-gameTimer));
    timerEl.textContent='剩余: '+rem+'s';
    if(gameTimer>=timer){gameOver();return;}
  }

  var g=0.4; // gravity

  // P1 input (WASD + Space)
  if(keys['a']||keys['ArrowLeft'])p1.vx-=p1.speed;
  if(keys['d']||keys['ArrowRight'])p1.vx+=p1.speed;
  if(keys['w']||keys['ArrowUp']){p1.vy-=1.5;p1.boost=true;}else{p1.boost=false;}
  p1.vx*=0.92;p1.vy+=g;
  p1.vy=Math.min(p1.vy,10);
  p1.x+=p1.vx;p1.y+=p1.vy;
  if(p1.vx>0.5)p1.dir=1;else if(p1.vx<-0.5)p1.dir=-1;
  p1.lanceDir=p1.dir;
  // bounds
  if(p1.x<0)p1.x=0;if(p1.x>W-p1.w)p1.x=W-p1.w;
  if(p1.y>H-p1.h){p1.y=H-p1.h;p1.vy=0;}
  if(p1.y<0){p1.y=0;p1.vy=2;}

  // P2 input (arrows) or AI
  if(version===1){
    if(keys['ArrowLeft'])p2.vx-=p2.speed;
    if(keys['ArrowRight'])p2.vx+=p2.speed;
    if(keys['ArrowUp']){p2.vy-=1.5;p2.boost=true;}else{p2.boost=false;}
  }else{
    // AI
    var dx=p1.x-p2.x,dy=p1.y-p2.y;
    var dist=Math.sqrt(dx*dx+dy*dy);
    if(dist>30){
      if(Math.abs(dx)>10)p2.vx+=dx>0?0.15:-0.15;
      if(dy<-20)p2.vy-=0.8;
      else if(dy>20&&p2.y>H-80)p2.vy-=1.2;
    }else{
      if(Math.random()<0.05)p2.vy-=1.5;
    }
    if(Math.random()<0.02&&p2.y>H-100)p2.vy-=2;
  }
  p2.vx*=0.92;p2.vy+=g;
  p2.vy=Math.min(p2.vy,10);
  p2.x+=p2.vx;p2.y+=p2.vy;
  if(p2.vx>0.5)p2.dir=1;else if(p2.vx<-0.5)p2.dir=-1;
  p2.lanceDir=p2.dir;
  if(p2.x<0)p2.x=0;if(p2.x>W-p2.w)p2.x=W-p2.w;
  if(p2.y>H-p2.h){p2.y=H-p2.h;p2.vy=0;}
  if(p2.y<0){p2.y=0;p2.vy=2;}

  // lance collision
  var lanceLen=28;
  var p1Lance={x:p1.x+p1.w/2+p1.lanceDir*lanceLen,y:p1.y+p1.h/2};
  var p2Lance={x:p2.x+p2.w/2+p2.lanceDir*lanceLen,y:p2.y+p2.h/2};
  var p1Center={x:p1.x+p1.w/2,y:p1.y+p1.h/2};
  var p2Center={x:p2.x+p2.w/2,y:p2.y+p2.h/2};

  var dist1=Math.sqrt(Math.pow(p1Lance.x-p2Center.x,2)+Math.pow(p1Lance.y-p2Center.y,2));
  var dist2=Math.sqrt(Math.pow(p2Lance.x-p1Center.x,2)+Math.pow(p2Lance.y-p1Center.y,2));
  var bodyDist=Math.sqrt(Math.pow(p1Center.x-p2Center.x,2)+Math.pow(p1Center.y-p2Center.y,2));

  if(dist1<18||dist2<18||bodyDist<30){
    if(dist1<dist2&&dist1<20){
      score1++;p2.vy=-5;p2.vx=(Math.random()-0.5)*8;
    }else if(dist2<dist1&&dist2<20){
      score2++;p1.vy=-5;p1.vx=(Math.random()-0.5)*8;
    }else if(bodyDist<30){
      var avgVx=(p1.vx+p2.vx)/2;
      p1.vx=avgVx+2;p2.vx=avgVx-2;
    }
    resetRound();
    if(version===1&&(score1>=3||score2>=3)){gameOver();return;}
    updateUI();
  }
}

function drawKnight(p,col,isAI){
  var x=p.x,y=p.y,w=p.w,h=p.h;
  // body
  ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x+w/2,y+h/2,h/3,w/2.5,0,0,Math.PI*2);ctx.fill();
  // head
  ctx.fillStyle='#888';ctx.beginPath();ctx.arc(x+w/2+p.dir*3,y,8,0,Math.PI*2);ctx.fill();
  // lance
  ctx.strokeStyle='#aaa';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(x+w/2,y+h/2);
  ctx.lineTo(x+w/2+p.lanceDir*28,y+h/2-3);ctx.stroke();
  ctx.strokeStyle='#666';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(x+w/2+p.lanceDir*22,y+h/2-3);ctx.lineTo(x+w/2+p.lanceDir*28,y+h/2-6);ctx.lineTo(x+w/2+p.lanceDir*28,y+h/2);ctx.stroke();
  // boost effect
  if(p.boost){
    ctx.fillStyle='rgba(255,200,0,0.3)';
    ctx.beginPath();ctx.arc(x+w/2,y+h/2,20,0,Math.PI*2);ctx.fill();
  }
}

function render(){
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#1a0a00';ctx.fillRect(0,0,W,H);
  // arena floor
  ctx.fillStyle='#2a1a0a';ctx.fillRect(0,H-40,W,40);
  ctx.strokeStyle='#ffd70044';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(0,H-40);ctx.lineTo(W,H-40);ctx.stroke();
  if(state==='menu')return;
  // label
  ctx.fillStyle='#ffd700';ctx.font='14px Microsoft YaHei';ctx.fillText('P1',p1.x+p1.w/2-8,H-50);
  ctx.fillText(version===1?'P2':'CPU',p2.x+p2.w/2-10,H-50);
  drawKnight(p1,'#c0392b',false);
  drawKnight(p2,version===1?'#2980b9':'#27ae60',version===2);
}

function gameOver(){
  state='over';
  var best=parseInt(localStorage.getItem(bestKey)||'0');
  var finalScore=version===1?(score1+'-'+score2):score1;
  var msg='';
  if(version===1){
    if(score1>=3)msg='P1 获胜！';else if(score2>=3)msg='P2/CPU 获胜！';else msg='平局！';
  }else{
    msg='存活 '+score1+' 秒！';
    if(score1>best){localStorage.setItem(bestKey,score1);best=score1;}
  }
  overTitle.textContent=msg;
  scoreDisp.textContent=finalScore;
  bestDisp.textContent='最高分: '+best;
  goEl.style.display='flex';
}

document.addEventListener('keydown',function(e){keys[e.key]=true;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].indexOf(e.key)>=0)e.preventDefault();});
document.addEventListener('keyup',function(e){keys[e.key]=false;});

window.startGame=startGame;
window.showMenu=showMenu;
window.lastV=1;
var _sg=startGame;
window.startGame=function(v){window.lastV=v;_sg(v);};

function loop(){resize();update();render();requestAnimationFrame(loop);}
resize();requestAnimationFrame(loop);
})();
