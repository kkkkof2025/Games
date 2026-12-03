(function(){
var canvas=document.getElementById('game');
var ctx=canvas.getContext('2d');
var W,H;
var levelEl=document.getElementById('level');
var windEl=document.getElementById('wind');
var scoreEl=document.getElementById('score');
var menuEl=document.getElementById('menu');
var goEl=document.getElementById('gameover');
var scoreDisp=document.getElementById('score-display');
var bestDisp=document.getElementById('best-score');

function resize(){var r=canvas.parentElement;W=canvas.width=r.offsetWidth;H=canvas.height=r.offsetHeight}
window.addEventListener('resize',resize);

var version=1,score=0,level=1,state='menu',bestKey='best-pirate-cannon';
var cannon={x:60,y:0,angle:-Math.PI/4};
var cannonballs=[],ships=[],particles=[];
var aiming=false,aimX=0,aimY=0;
var wind=0;
var fireTimer=0,spawnTimer=0;
var lastV=1;

function startGame(v){
  lastV=v;version=v;score=0;level=1;
  cannonballs=[];ships=[];particles=[];
  cannon={x:60,y:H-60,angle:-Math.PI/4};
  aiming=false;fireTimer=0;spawnTimer=0;
  wind=(Math.random()-0.5)*4;
  state='playing';
  menuEl.style.display='none';goEl.style.display='none';
  updateUI();
}

function showMenu(){state='menu';menuEl.style.display='flex';goEl.style.display='none'}

function updateUI(){
  levelEl.textContent='波次 '+level;
  var dir=wind>=0?'→':'←';
  windEl.textContent='风力: '+dir+Math.abs(wind).toFixed(1);
  scoreEl.textContent=score;
}

function spawnShip(){
  var y=H-80-Math.random()*150;
  ships.push({x:W+20,y:y,w:50,h:30,vx:-(1+level*0.3+(version===2?1:0)),hp:1+Math.floor(level/3)});
}

function addPart(x,y,col,c){
  for(var i=0;i<(c||8);i++)particles.push({x:x,y:y,vx:(Math.random()-0.5)*7,vy:(Math.random()-0.5)*7,life:30,col:col});
}

function update(){
  if(state!=='playing')return;
  fireTimer++;
  spawnTimer++;
  var spawnRate=Math.max(40,120-level*8);
  if(version===2)spawnRate=Math.max(20,70-level*5);
  if(spawnTimer>=spawnRate){spawnTimer=0;spawnShip();if(level>3)spawnShip();}

  for(var i=cannonballs.length-1;i>=0;i--){
    var b=cannonballs[i];
    b.x+=b.vx;b.y+=b.vy;b.vy+=0.18;
    b.vx+=wind*0.003;
    if(b.x<0||b.x>W||b.y>H){cannonballs.splice(i,1);continue;}
    for(var j=ships.length-1;j>=0;j--){
      var s=ships[j];
      if(b.x>s.x&&b.x<s.x+s.w&&b.y>s.y&&b.y<s.y+s.h){
        s.hp--;
        addPart(b.x,b.y,'#ff6600',6);
        cannonballs.splice(i,1);
        if(s.hp<=0){
          addPart(s.x+s.w/2,s.y+s.h/2,'#ffd700',15);
          ships.splice(j,1);
          score+=20+level*5;
          if(score/300>=level)level=Math.min(10,level+1);
          wind=(Math.random()-0.5)*4;
          updateUI();
        }
        break;
      }
    }
  }
  for(var i=ships.length-1;i>=0;i--){
    ships[i].x+=ships[i].vx;
    if(ships[i].x<-60){ships.splice(i,1);score-=5;updateUI();}
  }
  for(var i=particles.length-1;i>=0;i--){var p=particles[i];p.x+=p.vx;p.y+=p.vy;p.life--;if(p.life<=0)particles.splice(i,1);}
}

function drawCannon(x,y,angle){
  ctx.fillStyle='#4a3000';
  ctx.beginPath();ctx.arc(x,y,22,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#6B4E0A';
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.fillRect(0,-7,40,14);
  ctx.fillStyle='#333';ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fill();
  ctx.restore();
}

function render(){
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#0a2040';ctx.fillRect(0,0,W,H);
  // ocean
  ctx.fillStyle='#0a3050';ctx.fillRect(0,H-80,W,80);
  var t=Date.now()/1000;
  ctx.fillStyle='rgba(100,180,220,0.1)';
  for(var i=0;i<8;i++){ctx.beginPath();ctx.arc(W/2+(i-4)*80,H-40+Math.sin(t+i)*5,20,0,Math.PI*2);ctx.fill();}
  if(state==='menu')return;

  // wind indicator
  ctx.fillStyle='#ffd70088';ctx.fillRect(W/2-60,10,120,16);
  ctx.fillStyle='#ffd700';ctx.fillRect(W/2-50,14,100*Math.abs(wind)/4,8);
  var wx=W/2-50+100*Math.abs(wind)/4;
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(wx+(wind>=0?4:-4),18);ctx.lineTo(wx+(wind>=0?10:-10),18-wind*2);ctx.lineTo(wx+(wind>=0?4:-4),18-wind*4);ctx.fill();

  // trajectory preview
  if(aiming){
    var sx=cannon.x,sy=cannon.y;
    var ang=Math.atan2(sy-aimY,sx-aimX);
    var pow=Math.min(20,Math.sqrt(Math.pow(sx-aimX,2)+Math.pow(sy-aimY,2))*0.12);
    var px=sx,py=sy,pvx=Math.cos(ang)*pow,pvy=Math.sin(ang)*pow;
    ctx.strokeStyle='rgba(255,215,0,0.3)';ctx.lineWidth=2;ctx.setLineDash([5,5]);
    ctx.beginPath();ctx.moveTo(px,py);
    for(var st=0;st<40;st++){px+=pvx;py+=pvy;pvx+=wind*0.003;pvx*=1;pvy+=0.18;ctx.lineTo(px,py);if(px<0||px>W||py>H)break;}
    ctx.stroke();ctx.setLineDash([]);
  }

  drawCannon(cannon.x,cannon.y,cannon.angle);

  // ships
  ships.forEach(function(s){
    ctx.fillStyle='#5a3a00';ctx.fillRect(s.x,s.y+s.h/2,s.w,s.h/2);
    ctx.fillStyle='#7a5a2a';ctx.beginPath();ctx.moveTo(s.x,s.y+s.h/2);ctx.lineTo(s.x+s.w/2,s.y);ctx.lineTo(s.x+s.w,s.y+s.h/2);ctx.fill();
    ctx.fillStyle='#333';ctx.fillRect(s.x+s.w/2-2,s.y-15,4,18);
  });

  // cannonballs
  cannonballs.forEach(function(b){
    ctx.fillStyle='#333';ctx.beginPath();ctx.arc(b.x,b.y,6,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#ff6600';ctx.beginPath();ctx.arc(b.x-2,b.y-2,3,0,Math.PI*2);ctx.fill();
  });

  particles.forEach(function(p){
    ctx.globalAlpha=p.life/30;ctx.fillStyle=p.col;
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

canvas.addEventListener('mousedown',function(e){if(state!=='playing')return;var p=getPos(e);aiming=true;aimX=p.x;aimY=p.y;});
canvas.addEventListener('mousemove',function(e){if(!aiming)return;var p=getPos(e);aimX=p.x;aimY=p.y;});
canvas.addEventListener('mouseup',function(e){if(!aiming)return;var ang=Math.atan2(cannon.y-aimY,cannon.x-aimX);var pow=Math.min(20,Math.sqrt(Math.pow(cannon.x-aimX,2)+Math.pow(cannon.y-aimY,2))*0.12);if(pow>4)cannonballs.push({x:cannon.x+Math.cos(ang)*40,y:cannon.y+Math.sin(ang)*40,vx:Math.cos(ang)*pow,vy:Math.sin(ang)*pow});aiming=false;});
canvas.addEventListener('touchstart',function(e){e.preventDefault();if(state!=='playing')return;var p=getPos(e);aiming=true;aimX=p.x;aimY=p.y;},{passive:false});
canvas.addEventListener('touchmove',function(e){e.preventDefault();if(!aiming)return;var p=getPos(e);aimX=p.x;aimY=p.y;},{passive:false});
canvas.addEventListener('touchend',function(e){e.preventDefault();if(!aiming)return;var ang=Math.atan2(cannon.y-aimY,cannon.x-aimX);var pow=Math.min(20,Math.sqrt(Math.pow(cannon.x-aimX,2)+Math.pow(cannon.y-aimY,2))*0.12);if(pow>4)cannonballs.push({x:cannon.x+Math.cos(ang)*40,y:cannon.y+Math.sin(ang)*40,vx:Math.cos(ang)*pow,vy:Math.sin(ang)*pow});aiming=false;},{passive:false});

window.startGame=startGame;
window.showMenu=showMenu;
window.lastV=1;
var _sg=startGame;
window.startGame=function(v){window.lastV=v;_sg(v);};

function loop(){resize();update();render();requestAnimationFrame(loop);}
resize();requestAnimationFrame(loop);
})();
