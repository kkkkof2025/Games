(function(){
var cv=document.getElementById('gc')||document.getElementById('gameCanvas');
var x=cv.getContext('2d');
cv.width=500;cv.height=500;
var W=cv.width,H=cv.height;
var scoreEl=document.getElementById('score');
var bestEl=document.getElementById('best');
var mode=1,score=0,run=false,player={x:W/2,y:H-50},layer=0,timer=0,obstacles=[];
var KC={};
function switchV(v){mode=v;startGame();}
window.switchV=switchV;
function startGame(){
  score=0;run=true;player={x:W/2,y:H-50};layer=0;timer=0;obstacles=[];
  scoreEl.textContent=0;bestEl.textContent=localStorage.getItem('best-quantum-v'+mode)||'0';
  loop();
}
function loop(){if(!run)return;up();dr();requestAnimationFrame(loop);}
function spawnObs(){
  if(Math.random()<0.03){
    obstacles.push({x:Math.random()*W,y:0,w:30+Math.random()*40,h:15});
  }
}
function up(){
  if(KC['ArrowLeft']||KC['a'])player.x-=4;
  if(KC['ArrowRight']||KC['d'])player.x+=4;
  player.x=Math.max(10,Math.min(W-10,player.x));
  spawnObs();
  timer++;
  if(mode===1&&timer%180===0)layer=1-layer;
  if(KC['Shift']&&mode===2&&timer%60===0)layer=1-layer;
  for(var i=obstacles.length-1;i>=0;i--){
    var o=obstacles[i];o.y+=2;
    if(o.y>H)obstacles.splice(i,1);
    if(player.x+10>o.x&&player.x-10<o.x+o.w&&player.y+10>o.y&&player.y-10<o.y+o.h){
      score-=50;scoreEl.textContent=score;obstacles.splice(i,1);
      if(score<-100){run=false;saveScore();}
    }
  }
  score+=1;scoreEl.textContent=score;
}
function saveScore(){var k='best-quantum-v'+mode;var best=parseInt(localStorage.getItem(k)||'0');if(score>best){localStorage.setItem(k,score);bestEl.textContent=score;}}
function dr(){
  x.fillStyle=layer===0?'#0a1a2a':'#1a0a2a';x.fillRect(0,0,W,H);
  x.fillStyle=layer===0?'rgba(52,152,219,0.1)':'';
  x.fillStyle='#fff';x.fillRect(player.x-10,player.y-10,20,20);
  x.fillStyle=layer===0?'#3498db':'#9b59b6';x.fillRect(player.x-10,player.y-10,20,20);
  x.fillStyle='#e74c3c';
  for(var o of obstacles)x.fillRect(o.x,o.y,o.w,o.h);
  x.fillStyle='rgba(0,0,0,0.5)';x.fillRect(0,0,W,30);
  x.fillStyle='#fff';x.font='12px sans-serif';x.textAlign='left';x.fillText('层:'+(layer+1)+' 分数:'+score+' ['+(mode===1?'自动':'手动')+'切换]',5,18);
  if(!run){x.fillStyle='rgba(0,0,0,0.7)';x.fillRect(0,0,W,H);x.fillStyle='#e74c3c';x.font='bold 20px sans-serif';x.textAlign='center';x.fillText('游戏结束',W/2,H/2-20);x.fillStyle='#fff';x.fillText('分数:'+score,W/2,H/2+10);}
}
document.addEventListener('keydown',function(e){KC[e.key]=true;});
document.addEventListener('keyup',function(e){delete KC[e.key];});
startGame();
})();