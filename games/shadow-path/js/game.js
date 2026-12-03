(function(){
var cv=document.getElementById('gc');
var x=cv.getContext('2d');
cv.width=400;cv.height=600;
var W=cv.width,H=cv.height;
var scoreEl=document.getElementById('score');
var livesEl=document.getElementById('lives');
var bestEl=document.getElementById('best');
var mode=1,score=0,lives=3,run=false,player={x:W/2,y:H-80,w:24,h:24,vx:0},obstacles=[],scrollY=0,speed=2,flashTimer=0,flashSide='left';
var KC={};
function switchVer(v){mode=v;startGame();}
window.switchVer=switchVer;
function startGame(){
  score=0;lives=3;scrollY=0;speed=2;obstacles=[];
  player={x:W/2,y:H-80,w:24,h:24,vx:0};
  scoreEl.textContent=0;livesEl.textContent=3;
  bestEl.textContent=localStorage.getItem('best-shadow-v'+mode)||'0';
  run=true;loop();
}
function loop(){if(!run)return;update();draw();requestAnimationFrame(loop);}
function spawnObs(){
  if(Math.random()<0.03*speed){
    var lane=Math.floor(Math.random()*5);
    var ow=30+Math.random()*40;
    obstacles.push({x:lane*80,y:-20,w:ow,h:20,speed:2+speed*0.5});
  }
}
function update(){
  speed=2+score*0.005;
  if(KC['ArrowLeft']||KC['a'])player.vx=-4;
  else if(KC['ArrowRight']||KC['d'])player.vx=4;
  else player.vx*=0.8;
  player.x+=player.vx;
  player.x=Math.max(0,Math.min(W-player.w,player.x));
  spawnObs();
  for(var i=obstacles.length-1;i>=0;i--){
    var o=obstacles[i];
    o.y+=o.speed+speed;
    if(o.y>H+50)obstacles.splice(i,1);
  }
  // flash for V2
  if(mode===2){
    flashTimer++;
    if(flashTimer>180){flashTimer=0;flashSide=flashSide==='left'?'right':'left';}
  }
  // collision
  for(var o of obstacles){
    if(player.x+player.w>o.x&&player.x<o.x+o.w&&player.y+player.h>o.y&&player.y<o.y+o.h){
      lives--;livesEl.textContent=lives;obstacles.splice(obstacles.indexOf(o),1);
      if(lives<=0){run=false;saveScore();return;}
    }
  }
  score++;scoreEl.textContent=score;
}
function saveScore(){
  var k='best-shadow-v'+mode;
  var best=parseInt(localStorage.getItem(k)||'0');
  if(score>best){localStorage.setItem(k,score);bestEl.textContent=score;}
}
function draw(){
  x.fillStyle='#000';x.fillRect(0,0,W,H);
  if(mode===1){
    // dark with player glow
    x.save();
    x.beginPath();
    x.arc(player.x+player.w/2,player.y+player.h/2,60,0,Math.PI*2);
    x.clip();
    x.fillStyle='#111';x.fillRect(0,0,W,H);
    x.fillStyle='#8b5cf6';x.fillRect(player.x,player.y,player.w,player.h);
    x.fillStyle='#aaa';x.font='10px sans-serif';x.textAlign='center';
    x.fillText('@',player.x+player.w/2,player.y+player.h/2+4);
    x.restore();
  } else {
    // alternating light zones
    var lightW=W/2;
    if(flashSide==='left'){
      x.fillStyle='rgba(255,255,255,0.1)';x.fillRect(0,0,lightW,H);
    } else {
      x.fillStyle='rgba(255,255,255,0.1)';x.fillRect(lightW,0,lightW,H);
    }
    x.fillStyle='#8b5cf6';x.fillRect(player.x,player.y,player.w,player.h);
    x.fillStyle='#aaa';x.font='10px sans-serif';x.textAlign='center';
    x.fillText('@',player.x+player.w/2,player.y+player.h/2+4);
  }
  // obstacles
  x.fillStyle='#c0392b';
  for(var o of obstacles)x.fillRect(o.x,o.y,o.w,o.h);
  // score
  x.fillStyle='#fff';x.font='12px sans-serif';x.textAlign='left';
  x.fillText('分数:'+score+' 生命:'+lives,W/2-50,14);
  if(!run){x.fillStyle='rgba(0,0,0,0.7)';x.fillRect(0,0,W,H);x.fillStyle='#e74c3c';x.font='bold 20px sans-serif';x.textAlign='center';x.fillText('游戏结束',W/2,H/2-20);x.fillStyle='#fff';x.font='14px sans-serif';x.fillText('分数:'+score,W/2,H/2+10);x.fillText('按空格重新开始',W/2,H/2+35);}
}
document.addEventListener('keydown',function(e){KC[e.key]=true;if(e.key===' '&&!run)startGame();});
document.addEventListener('keyup',function(e){delete KC[e.key];});
startGame();
})();