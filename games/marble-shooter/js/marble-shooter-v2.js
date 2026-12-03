(function(){
var cv=document.getElementById('game-canvas');
var x=cv.getContext('2d');
cv.width=960;cv.height=540;
var W=cv.width,H=cv.height;
var TILE=36,COLS=10,ROWS=12;
var board=[],shooter={angle:Math.PI/2},balls=[],score=0,run=false;
var colors=['#e74c3c','#3498db','#2ecc71','#f1c40f','#9b59b6','#e67e22','#1abc9c'];
function initBoard(){board=[];for(var r=0;r<ROWS;r++){board[r]=[];for(var c=0;c<COLS;c++){if(r<7&&Math.random()>0.15)board[r][c]={color:colors[Math.floor(Math.random()*colors.length)],r:1};else board[r][c]=null;}}}
function start(){initBoard();score=0;balls=[];run=true;loop();}
function loop(){if(!run)return;dr();requestAnimationFrame(loop);}
function dr(){
  x.fillStyle='#1a1a2e';x.fillRect(0,0,W,H);
  for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){var b=board[r][c];if(b){x.fillStyle=b.color;x.beginPath();x.arc(c*TILE+TILE/2,r*TILE+TILE/2,TILE/2-2,0,Math.PI*2);x.fill();x.strokeStyle='rgba(0,0,0,0.3)';x.stroke();}}
  x.fillStyle='#7f8c8d';x.beginPath();x.arc(W/2,H-20,20,0,Math.PI*2);x.fill();
  x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.moveTo(W/2,H-20);x.lineTo(W/2+Math.cos(shooter.angle)*30,H-20+Math.sin(shooter.angle)*30);x.stroke();
  for(var b of balls){x.fillStyle=b.color||'#fff';x.beginPath();x.arc(b.x,b.y,b.r,0,Math.PI*2);x.fill();}
  document.getElementById('score-value').textContent=score;
}
cv.addEventListener('mousemove',function(e){var r=cv.getBoundingClientRect();var mx=e.clientX-r.left,my=e.clientY-r.top;shooter.angle=Math.atan2(my-(H-20),mx-W/2);});
cv.addEventListener('click',function(){
  var nb={x:W/2,y:H-40,r:12,vx:Math.cos(shooter.angle)*8,vy:Math.sin(shooter.angle)*8,color:colors[Math.floor(Math.random()*colors.length)]};
  balls.push(nb);moveBall(nb);
});
function moveBall(b){
  if(!run)return;
  b.x+=b.vx;b.y+=b.vy;
  if(b.x<b.r||b.x>W-b.r)b.vx*=-1;
  if(b.y<b.r)b.vy*=-1;
  var bc=Math.floor(b.x/TILE),br=Math.floor(b.y/TILE);
  if(br>=0&&br<ROWS&&bc>=0&&bc<COLS&&board[br][bc]){board[br][bc]=null;score+=15;document.getElementById('score-value').textContent=score;b.vy*=-1;}
  if(b.y>H-40){balls.splice(balls.indexOf(b),1);}
  dr();
  if(b.y<H)setTimeout(function(){moveBall(b);},16);
}
document.getElementById('start-btn').addEventListener('click',function(){start();});
start();
})();