(function(){
var canvas=document.getElementById('game');
var ctx=canvas.getContext('2d');
var W,H;
var levelEl=document.getElementById('level');
var scoreEl=document.getElementById('score');
var arrowsEl=document.getElementById('arrows');
var menuEl=document.getElementById('menu');
var goEl=document.getElementById('gameover');
var scoreDisp=document.getElementById('score-display');
var bestDisp=document.getElementById('best-score');

function resize(){var r=canvas.parentElement;W=canvas.width=r.offsetWidth;H=canvas.height=r.offsetHeight}
window.addEventListener('resize',resize);

var version=1,score=0,level=1,state='menu',bestKey='best-monkey-archer';
var arrows=[],targets=[],particles=[];
var slingshot={x:80,y:0,aimX:0,aimY:0,aiming:false,dragX:0,dragY:0};
var totalArrows=999,gameTimer=0,maxTime=0;
var lastV=1;

function startGame(v){
  lastV=v;version=v;score=0;level=1;
  arrows=[];targets=[];particles=[];
  slingshot.aiming=false;
  if(v===1){totalArrows=999;maxTime=0;}
  else{totalArrows=999;maxTime=60;gameTimer=0;}
  state='playing';
  menuEl.style.display='none';goEl.style.display='none';
  spawnTargets(3+level);
  updateUI();
}

function showMenu(){state='menu';menuEl.style.display='flex';goEl.style.display='none'}

function spawnTargets(n){
  for(var i=0;i<n;i++){
    var sz=Math.max(20,40-level*2+(version===2?-5:0));
    targets.push({
      x:150+Math.random()*(W-200),
      y:H-150-Math.random()*200,
      r:sz,
      vx:(Math.random()-0.5)*1.5,
      hit:false,
      color:'hsl('+(Math.random()*360)+',70%,50%)'
    });
  }
}

function updateUI(){
  levelEl.textContent='关卡 '+level;
  scoreEl.textContent=score;
  arrowsEl.textContent='箭: '+(totalArrows>999?'∞':totalArrows);
}

function addPart(x,y,col,c){
  for(var i=0;i<(c||6);i++)particles.push({x:x,y:y,vx:(Math.random()-0.5)*6,vy:(Math.random()-0.5)*6,life:25,col:col});
}

function update(){
  if(state!=='playing')return;
  if(maxTime>0){
    gameTimer+=1/60;
    var rem=Math.max(0,Math.ceil(maxTime-gameTimer));
    arrowsEl.textContent='时间: '+rem+'s';
    if(gameTimer>=maxTime){gameOver();return;}
  }
  for(var i=arrows.length-1;i>=0;i--){
    var a=arrows[i];
    a.x+=a.vx;a.y+=a.vy;a.vy+=0.25;
    if(a.x<0||a.x>W||a.y>H){arrows.splice(i,1);continue;}
    for(var j=0;j<targets.length;j++){
      var t=targets[j];
      if(t.hit)continue;
      var dx=a.x-t.x,dy=a.y-t.y,dist=Math.sqrt(dx*dx+dy*dy);
      if(dist<t.r){
        t.hit=true;
        var pts=dist<8?50:(dist<t.r*0.6?30:10);
        score+=pts;
        addPart(t.x,t.y,t.color,10);
        arrows.splice(i,1);
        if(t.hit)level=Math.floor(score/150)+1;
        updateUI();break;
      }
    }
  }
  targets.forEach(function(t){if(!t.hit){t.x+=t.vx;if(t.x<t.r||t.x>W-t.r)t.vx*=-1;}});
  var alive=targets.filter(function(t){return !t.hit;}).length;
  if(alive===0){spawnTargets(3+level);updateUI();}
  for(var i=particles.length-1;i>=0;i--){var p=particles[i];p.x+=p.vx;p.y+=p.vy;p.life--;if(p.life<=0)particles.splice(i,1);}
}

function drawSlingshot(x,y,aimX,aimY){
  // posts
  ctx.fillStyle='#5a3a1a';ctx.fillRect(x-5,y,8,60);ctx.fillRect(x+30,5,8,65);
  // rubber band
  if(aiming){
    ctx.strokeStyle='#8B4513';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(x,y+5);ctx.lineTo(slingshot.aimX,slingshot.aimY);ctx.lineTo(x+33,y+10);ctx.stroke();
    // arrow preview
    ctx.fillStyle='#ffd700';
    var ang=Math.atan2(slingshot.aimY-(y+5),slingshot.aimX-x);
    ctx.save();ctx.translate(slingshot.aimX,slingshot.aimY);ctx.rotate(ang);
    ctx.fillRect(-20,0,25,3);ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-3,-5);ctx.lineTo(-3,5);ctx.fill();
    ctx.restore();
  }else{
    ctx.strokeStyle='#8B4513';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(x,y+5);ctx.quadraticCurveTo(x+16,y+25,x+33,y+10);ctx.stroke();
  }
}

function aiming(){return slingshot.aiming}

function render(){
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#1a3010';ctx.fillRect(0,0,W,H);
  // grass
  ctx.fillStyle='#2d5016';ctx.fillRect(0,H-60,W,60);
  if(state==='menu')return;
  slingshot.y=H-80;
  drawSlingshot(slingshot.x,slingshot.y,slingshot.aimX,slingshot.aimY);
  // draw targets
  targets.forEach(function(t){
    if(t.hit)return;
    ctx.fillStyle='#ddd';ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#cc3333';ctx.beginPath();ctx.arc(t.x,t.y,t.r*0.65,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#dddd33';ctx.beginPath();ctx.arc(t.x,t.y,t.r*0.3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#222';ctx.beginPath();ctx.arc(t.x,t.y,3,0,Math.PI*2);ctx.fill();
  });
  // draw arrows in flight
  arrows.forEach(function(a){
    ctx.fillStyle='#ffd700';
    var ang=Math.atan2(a.vy,a.vx);
    ctx.save();ctx.translate(a.x,a.y);ctx.rotate(ang);
    ctx.fillRect(-20,0,25,3);ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-3,-5);ctx.lineTo(-3,5);ctx.fill();
    ctx.restore();
  });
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

function getPos(e){
  var r=canvas.getBoundingClientRect();
  var t=e.touches?e.touches[0]:e;
  return {x:(t.clientX-r.left)*(W/r.width),y:(t.clientY-r.top)*(H/r.height)};
}

canvas.addEventListener('mousedown',function(e){
  if(state!=='playing')return;
  var p=getPos(e);
  slingshot.aiming=true;slingshot.aimX=p.x;slingshot.aimY=p.y;slingshot.dragX=p.x;slingshot.dragY=p.y;
});
canvas.addEventListener('mousemove',function(e){
  if(!slingshot.aiming)return;
  var p=getPos(e);slingshot.aimX=p.x;slingshot.aimY=p.y;
});
canvas.addEventListener('mouseup',function(e){
  if(!slingshot.aiming)return;
  var p=getPos(e);
  var sx=slingshot.x,sx2=sx+16,sy=H-75;
  var ang=Math.atan2(sy-slingshot.aimY,sx2-slingshot.aimX);
  var pow=Math.min(22,Math.sqrt(Math.pow(sx2-slingshot.aimX,2)+Math.pow(sy-slingshot.aimY,2))*0.18);
  if(pow>3){
    arrows.push({x:sx2,y:sy,vx:Math.cos(ang)*pow,vy:Math.sin(ang)*pow});
  }
  slingshot.aiming=false;
});
canvas.addEventListener('touchstart',function(e){e.preventDefault();if(state!=='playing')return;var p=getPos(e);slingshot.aiming=true;slingshot.aimX=p.x;slingshot.aimY=p.y;slingshot.dragX=p.x;slingshot.dragY=p.y;},{passive:false});
canvas.addEventListener('touchmove',function(e){e.preventDefault();if(!slingshot.aiming)return;var p=getPos(e);slingshot.aimX=p.x;slingshot.aimY=p.y;},{passive:false});
canvas.addEventListener('touchend',function(e){e.preventDefault();if(!slingshot.aiming)return;var sx=slingshot.x+16,sy=H-75;var ang=Math.atan2(sy-slingshot.aimY,sx-slingshot.aimX);var pow=Math.min(22,Math.sqrt(Math.pow(sx-slingshot.aimX,2)+Math.pow(sy-slingshot.aimY,2))*0.18);if(pow>3){arrows.push({x:sx,y:sy,vx:Math.cos(ang)*pow,vy:Math.sin(ang)*pow});}slingshot.aiming=false;},{passive:false});

window.startGame=startGame;
window.showMenu=showMenu;
window.lastV=1;
var _sg=startGame;
window.startGame=function(v){window.lastV=v;_sg(v);};

function loop(){
  resize();update();render();requestAnimationFrame(loop);
}
resize();
requestAnimationFrame(loop);
})();
